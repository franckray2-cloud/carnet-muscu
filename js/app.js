/* Carnet muscu — interface. */
'use strict';

const APP_VERSION = '10';
let S = Store.load();
applyWhey(S);
const ui = {
  tab: localStorage.getItem('cm-tab') || 'seance',
  chosenSession: null,
  mealDate: todayKey(),
  progSession: 'push',
  chartFull: false,
  exChart: null,
  histOpen: {},
  models: [],
  photoB64: null,
  qtyFood: null,
  editEx: null
};
const TITLES = { seance: 'Séance', repas: 'Repas', progres: 'Progrès', programme: 'Programme et réglages', courses: 'Courses & semaine' };

function save() { applyWhey(S); Store.save(S); }
function $(sel, root) { return (root || document).querySelector(sel); }
function nowHM() { const d = new Date(); return pad2(d.getHours()) + ':' + pad2(d.getMinutes()); }
function clamp(x, a, b) { return Math.max(a, Math.min(b, x)); }

function toast(msg, ms) {
  const t = $('#toast');
  t.textContent = msg; t.classList.add('show');
  clearTimeout(toast._t); toast._t = setTimeout(() => t.classList.remove('show'), ms || 2600);
}

/* ---------- Feuille modale ---------- */
function openSheet(html) {
  $('#sheet').innerHTML = '<div class="sheet-handle"></div>' + html;
  $('#backdrop').hidden = false;
  document.body.classList.add('noscroll');
  $('#sheet').scrollTop = 0;
}
function closeSheet() {
  Scanner.stop();
  const wasCoach = $('#sheet').classList.contains('tall');
  $('#sheet').classList.remove('tall');
  if (wasCoach) setTimeout(render, 0);
  $('#backdrop').hidden = true;
  $('#sheet').innerHTML = '';
  document.body.classList.remove('noscroll');
}

/* ---------- Rendu général ---------- */
function render() {
  const y = window.scrollY;
  $('#title').textContent = TITLES[ui.tab];
  document.querySelectorAll('#tabs button').forEach(b => b.classList.toggle('on', b.dataset.tab === ui.tab));
  const fn = { seance: renderSeance, repas: renderRepas, progres: renderProgres, programme: renderProgramme, courses: renderCourses }[ui.tab] || renderSeance;
  renderWhere();
  $('#view').innerHTML = fn();
  if (ui.tab === 'progres') { drawWeightChart(); drawExChart(); }
  window.scrollTo(0, y);
}
function setTab(t) {
  ui.tab = t; localStorage.setItem('cm-tab', t);
  render(); window.scrollTo(0, 0);
}

/* =========================================================
   ONGLET 1 — SÉANCE
   ========================================================= */
function fmtRest(sec) {
  if (!sec) return 'enchaîne';
  if (sec < 60) return sec + ' s';
  const m = Math.floor(sec / 60), s = sec % 60;
  return m + ' min' + (s ? ' ' + pad2(s) : '');
}
function loadUnit(type) { return type === 'assisted' ? 'kg assist.' : type === 'bodyweight' ? 'kg lest' : 'kg'; }
function loadHead(type) { return type === 'assisted' ? 'Assist. kg' : type === 'bodyweight' ? 'Lest kg' : 'kg'; }
function setsText(sets, type) {
  if (!sets || !sets.length) return '–';
  const same = sets.every(s => s.load === sets[0].load);
  if (same) {
    const l = type === 'bodyweight' && !sets[0].load ? 'poids du corps' : fmtNum(sets[0].load) + ' ' + loadUnit(type);
    return l + ' × ' + sets.map(s => s.reps).join(', ');
  }
  return sets.map(s => fmtNum(s.load) + '×' + s.reps).join(', ') + ' (' + loadUnit(type) + ')';
}
function sessionOrder() {
  const rot = S.program.rotation.filter(k => S.program.sessions[k]);
  Object.keys(S.program.sessions).forEach(k => { if (!rot.includes(k)) rot.push(k); });
  return rot;
}
/* Séances proposées dans l'onglet Séance (sans les séances facultatives). */
function pickableSessions() { const opt = S.program.optional || []; return sessionOrder().filter(k => !opt.includes(k)); }
/* Lundi de la semaine en cours. */
function weekStart(k) { const d = parseDateKey(k || todayKey()); return addDays(dateKey(d), -((d.getDay() + 6) % 7)); }
/* Les 4 séances de la rotation sont faites cette semaine (lundi → dimanche) ? */
function rotationDoneThisWeek() {
  const from = weekStart(), rot = S.program.rotation.filter(k => S.program.sessions[k]);
  const done = new Set(S.workouts.filter(w => w.date >= from).map(w => w.sessionKey));
  return rot.length > 0 && rot.every(k => done.has(k));
}
/* Exercices d'une séance selon la version (A ou B). */
function sessionExercises(key, version) {
  if (version === 'B' && S.program.b && S.program.b[key]) return S.program.b[key];
  return S.program.sessions[key] ? S.program.sessions[key].exercises : [];
}

function renderSeance() {
  const ph = Coach.phase(S);
  const banner = '<div class="banner ' + (ph.early ? 'warn' : 'info') + '">💡 ' + esc(ph.text) + '</div>';
  if (S.currentWorkout) return renderWorkout(S.currentWorkout, banner);
  const place = Planning.placeOn(S, todayKey());

  const next = Coach.nextSessionKey(S);
  const sel = S.program.sessions[ui.chosenSession] ? ui.chosenSession : next;
  const sess = S.program.sessions[sel];
  let h = upcomingBanner() + kcalReminderBanner() + '<div class="card"><h2>Prochaine séance : ' + esc(S.program.sessions[next].name) + '</h2>' +
    '<p class="small" style="margin:-6px 0 6px">📍 ' + esc(Planning.gym(S, place)) + '</p>';
  h += '<p class="muted small" style="margin-top:-4px">Rotation Push → Pull → Legs → Upper. Tu peux en choisir une autre :</p>';
  h += '<div class="seg">' + pickableSessions().map(k =>
    '<button data-act="pick-session" data-key="' + k + '" class="' + (k === sel ? 'on' : '') + '">' + esc(S.program.sessions[k].name) +
    (k === next ? '<span class="dot"></span>' : '') + '</button>').join('') + '</div>';
  h += sess.exercises.map((e, i) => {
    const vr = e.variants[0];
    const sug = Coach.suggest(S, e, vr);
    const sets = e.sets;
    const info = ExLib.info(vr.name, e);
    return '<div class="list-item"><div class="main" data-act="ex-info" data-name="' + esc(vr.name) + '">' +
      '<div class="t">' + (i + 1) + '. ' + esc(vr.name) + ' <span class="muted small">ⓘ</span></div>' +
      (info.prim.length ? '<div class="s">' + info.prim.map(m => MUSCLE_LABELS[m]).join(', ') + '</div>' : '') +
      '<div class="s">' + sets + ' × ' + e.repMin + (e.repMax !== e.repMin ? '-' + e.repMax : '') + ' · ' + fmtRest(e.rest) +
      (sug.load != null ? ' · <b style="color:var(--text)">' + fmtNum(sug.load) + ' ' + loadUnit(vr.type) + '</b>' : '') + '</div></div></div>';
  }).join('');
  h += '<div class="spacer"></div><button class="btn big block good" data-act="start-workout" data-key="' + sel + '">Commencer ' + esc(sess.name) + '</button>' +
    '<div class="add-grid" style="margin-top:8px"><button class="btn ghost" data-act="crowd" data-key="' + sel + '"><span class="ico">👥</span>Salle bondée</button>' +
    (S.program.b && S.program.b[sel] ? '<button class="btn ghost" data-act="version-b" data-key="' + sel + '"><span class="ico">🔀</span>Envie de changer</button>' : '') + '</div></div>';
  const bonus = (S.program.optional || []).filter(k => S.program.sessions[k] && S.program.sessions[k].exercises.length);
  if (bonus.length) {
    const doneRot = rotationDoneThisWeek();
    bonus.forEach(k => {
      const bs = S.program.sessions[k];
      h += '<div class="card bonus"><h2>🎁 Séance facultative : ' + esc(bs.name) + '</h2>' +
        (doneRot ? '<p class="small" style="margin-top:-4px">Tes 4 séances de la semaine sont faites. Si tu as l’énergie, cette séance ajoute du volume sur les épaules et les bras. Sinon, repose-toi : c’est aussi du progrès.</p>'
          : '<p class="small" style="margin-top:-4px">Conseillée après tes 4 séances de la semaine. Elle ne décale pas la rotation.</p>') +
        '<p class="muted small">' + bs.exercises.map(e => esc(e.variants[0].name)).join(' · ') + '</p>' +
        '<button class="btn block" data-act="start-workout" data-key="' + k + '">Commencer ' + esc(bs.name) + '</button></div>';
    });
  }
  h += banner;
  h += '<div class="card"><h2>Échauffement (10 min)</h2><p class="small" style="margin:0">5 min de cardio léger (vélo, rameur, tapis). Ensuite l’appli te donne, sur chaque gros exercice, 2 à 3 séries d’approche (≈ 50 %, 70 %, 85 % de ta charge) : en très lourd, ne les saute pas. Touche un exercice pour voir les muscles, les photos et les conseils.</p></div>';
  const last = S.workouts.slice().sort((a, b) => (a.endedAt > b.endedAt ? -1 : 1))[0];
  if (last) h += '<p class="muted small center">Dernière séance : ' + esc(last.sessionName) + ', ' + fmtDate(last.date) + '</p>';
  return h;
}

function defaultLoad(e, j) {
  for (let k = j - 1; k >= 0; k--) if (e.sets[k].done) return e.sets[k].load;
  for (let k = 0; k < e.sets.length; k++) if (e.sets[k].done) return e.sets[k].load;
  const vr = e.def.variants[e.vi];
  const sug = Coach.suggest(S, e.def, vr);
  if (sug.load != null) return sug.load;
  return vr.type === 'bodyweight' ? 0 : null;
}

function renderWorkout(cw, banner) {
  const doneSets = cw.exercises.reduce((a, e) => a + e.sets.filter(s => s.done).length, 0);
  let h = '<div class="card"><div class="row"><div><h2 style="margin:0">' + esc(cw.sessionName) + '</h2>' +
    '<div class="muted small">⏱ <b id="elapsed">' + elapsedText(cw.startedAt) + '</b> · ' + doneSets + ' séries validées</div></div></div></div>';
  h += banner;
  h += '<details class="card"><summary>Échauffement : 5 min de cardio léger + séries d’approche (🔥) sur les gros exercices</summary>' +
    '<p class="small">Sur chaque gros exercice, fais les séries d’approche indiquées sous le nom (repos court, ~1 min). Elles ne se notent pas.</p></details>';
  cw.exercises.forEach((e, i) => { h += renderExercise(e, i); });
  h += '<div class="card"><button class="btn big block good" data-act="finish-workout">Terminer la séance</button>' +
    '<div class="spacer"></div><button class="btn block danger" data-act="abort-workout">Abandonner (rien n’est enregistré)</button></div>';
  return h;
}

function renderExercise(e, i) {
  const d = e.def, vr = d.variants[e.vi];
  const hist = Coach.history(S, vr.name);
  const sug = Coach.suggest(S, d, vr);
  const info = ExLib.info(vr.name, d);
  const allDone = e.sets.length && e.sets.every(s => s.done);
  let h = '<div class="card ex' + (allDone ? ' complete' : '') + '" id="ex-' + i + '">';
  h += '<div class="ex-head">' +
    (info.imgs.length ? '<img class="ex-thumb" src="' + info.imgs[1] + '" alt="" loading="lazy" data-act="ex-info" data-name="' + esc(vr.name) + '" onerror="this.remove()">' : '') +
    '<div class="grow" data-act="ex-info" data-name="' + esc(vr.name) + '"><div class="ex-title">' + (i + 1) + '. ' + esc(vr.name) +
    (e.vi > 0 ? '<span class="tag">remplacement</span>' : '') + ' <span class="muted small">ⓘ</span></div>' +
    '<div class="ex-meta">' + e.sets.length + ' × ' + d.repMin + (d.repMax !== d.repMin ? '-' + d.repMax : '') + ' reps · repos ' + fmtRest(d.rest) + '</div>' +
    '<div class="ex-meta">' + (info.prim.length ? musclesText(info) : esc(d.muscles)) + '</div></div>';
  h += '<button class="btn small ghost shrink" data-act="swap" data-i="' + i + '">↻ Changer</button></div>';
  if (d.note) h += '<div class="ex-meta">ℹ️ ' + esc(d.note) + '</div>';
  h += '<div class="ex-last">' + (hist[0] ? '<span class="muted">Dernière fois (' + fmtShort(hist[0].date) + ') :</span> ' + esc(setsText(hist[0].sets, vr.type)) : '<span class="muted">Jamais fait</span>') + '</div>';
  const allDoneNow = e.sets.length && e.sets.every(s => s.done);
  if (allDoneNow) h += nextCardHtml(Coach.suggest(S, d, vr, null, liveEntry(e)), 'Prochaine fois');
  else h += nextCardHtml(sug, 'Aujourd’hui');
  h += '<div class="ex-meta effort">🎯 ' + esc(Coach.effort(S, vr.name, d)) + '</div>';
  const wu = warmupSets(e, info);
  if (wu) h += '<div class="warmup">🔥 Approche : ' + wu + '</div>';
  h += '<div class="sets"><div class="set-row head"><span class="center">#</span><span class="center">' + loadHead(vr.type) + '</span><span class="center">Reps</span><span></span></div>';
  e.sets.forEach((s, j) => {
    const dl = defaultLoad(e, j);
    h += '<div class="set-row' + (s.done ? ' done' : '') + '"><span class="n">' + (j + 1) + '</span>' +
      '<input inputmode="decimal" data-input="set-kg" data-i="' + i + '" data-j="' + j + '" value="' + esc(s.kg) + '" placeholder="' + (dl != null ? fmtNum(dl) : loadHead(vr.type)) + '"' + (s.done ? ' readonly' : '') + '>' +
      '<input inputmode="numeric" data-input="set-reps" data-i="' + i + '" data-j="' + j + '" value="' + esc(s.reps) + '" placeholder="' + d.repMin + (d.repMax !== d.repMin ? '-' + d.repMax : '') + '"' + (s.done ? ' readonly' : '') + '>' +
      '<button class="ok" data-act="' + (s.done ? 'undo-set' : 'done-set') + '" data-i="' + i + '" data-j="' + j + '" aria-label="Valider la série">' + (s.done ? '✓' : '✔︎') + '</button></div>';
    if (s.done) {
      h += '<div class="rir-row"><span class="muted small">Il t’en restait :</span>' + [0, 1, 2, 3].map(r =>
        '<button class="rir' + (s.rir === r ? ' on' : '') + '" data-act="set-rir" data-i="' + i + '" data-j="' + j + '" data-r="' + r + '">' + (r === 3 ? '3+' : r) + '</button>').join('') + '</div>';
    }
  });
  h += '</div><div class="ex-actions"><button class="btn small ghost" data-act="add-set" data-i="' + i + '">+ série</button>' +
    (e.sets.length > 1 ? '<button class="btn small ghost" data-act="del-set" data-i="' + i + '">− série</button>' : '') +
    (vr.type === 'weight' && ExLib.usesBar(vr.name) ? '<button class="btn small ghost" data-act="plates" data-i="' + i + '">🏋️ Disques</button>' : '') + '</div>';
  return h + '</div>';
}

/* Séance en cours vue comme « la dernière fois » (pour calculer la prochaine). */
function liveEntry(e) {
  const vr = e.def.variants[e.vi];
  return { date: todayKey(), endedAt: new Date().toISOString(), type: vr.type, repMin: e.def.repMin, repMax: e.def.repMax,
    sets: e.sets.filter(s => s.done).map(s => (s.rir != null ? { load: s.load, reps: s.repsN, rir: s.rir } : { load: s.load, reps: s.repsN })) };
}
const VERDICT = { up: '⬆️ MONTER', keep: '➡️ GARDER', down: '⬇️ BAISSER', new: '★ PREMIÈRE FOIS' };
function nextCardHtml(sug, title) {
  if (!sug) return '';
  return '<div class="next-card ' + sug.kind + '"><div class="nc-top"><span class="nc-title">' + esc(title) + '</span><span class="verdict ' + sug.kind + '">' + VERDICT[sug.kind] + '</span></div>' +
    '<div class="nc-target">' + esc(sug.target || '') + '</div>' +
    (sug.rangeChanged ? '<div class="nc-flag">🔄 Nouvelle fourchette : charge recalculée</div>' : '') +
    '<div class="nc-why">' + esc(sug.reason || sug.text || '') + '</div></div>';
}

/* Séries d'approche avant la charge lourde (gros exercices, ou premier exercice d'un muscle). */
function warmupSets(e, info) {
  const vr = e.def.variants[e.vi];
  if (vr.type !== 'weight' || e.sets.some(s => s.done)) return '';
  if (!info.compound) return '';
  const W = defaultLoad(e, 0);
  if (!W || W < 10) return '';
  const step = vr.step || 2.5;
  const r = x => Math.max(step, Coach.roundStep(x, step));
  const plan = W >= 40 ? [[0.5, 8], [0.7, 4], [0.85, 2]] : [[0.5, 8], [0.75, 3]];
  return plan.map(([p, n]) => fmtNum(r(W * p)) + ' kg × ' + n).join(' · ');
}

function elapsedText(start) {
  const sec = Math.max(0, Math.floor((Date.now() - start) / 1000)), m = Math.floor(sec / 60);
  return (m >= 60 ? Math.floor(m / 60) + ':' + pad2(m % 60) : m) + ':' + pad2(sec % 60);
}

function newRows(def) {
  const n = def.sets;
  return Array.from({ length: n }, () => ({ kg: '', reps: '', done: false }));
}

function startWorkout(key, opts) {
  opts = opts || {};
  const sess = S.program.sessions[key];
  const list = sessionExercises(key, opts.version);
  if (!sess || !list.length) { toast('Cette séance est vide : ajoute des exercices dans Programme.'); return; }
  S.currentWorkout = {
    id: uid(), sessionKey: key, sessionName: sess.name + (opts.version === 'B' ? ' (version B)' : ''), version: opts.version === 'B' ? 'B' : 'A',
    date: todayKey(), startedAt: Date.now(),
    exercises: list.map((e, i) => {
      const def = deepCopy(e); let vi = 0;
      const pick = opts.picks && opts.picks[i];
      if (pick) {
        vi = def.variants.findIndex(x => x.name === pick);
        if (vi < 0) { def.variants.push(lv(pick)); vi = def.variants.length - 1; }
      }
      return { def, vi, sets: newRows(e) };
    })
  };
  ui.chosenSession = null;
  save(); render(); window.scrollTo(0, 0);
}

function validateSet(i, j) {
  const cw = S.currentWorkout, e = cw.exercises[i], s = e.sets[j];
  const vr = e.def.variants[e.vi];
  let load = parseNum(s.kg);
  if (isNaN(load)) {
    const dl = defaultLoad(e, j);
    if (dl == null) { toast(vr.type === 'assisted' ? 'Indique l’assistance en kg.' : 'Indique le poids en kg.'); return; }
    load = dl;
  }
  if (load < 0 || load > 2000) { toast('Poids invalide.'); return; }
  const reps = Math.round(parseNum(s.reps));
  if (isNaN(reps) || reps <= 0 || reps > 100) { toast(reps === 0 ? '0 rep : indique combien de reps tu as faites.' : 'Indique le nombre de reps.'); return; }
  const issues = setIssues(e, j, load, reps);
  if (issues.length) { openCheckSheet(i, j, load, reps, issues); return; }
  commitSet(i, j, load, reps);
}

function commitSet(i, j, load, reps) {
  const cw = S.currentWorkout, e = cw.exercises[i], s = e.sets[j];
  s.load = load; s.repsN = reps; s.kg = String(load).replace('.', ','); s.reps = String(reps); s.done = true;
  save();
  if (e.def.rest > 0) Timer.start(e.def.rest);
  else if (cw.exercises[i + 1]) toast('Superset : enchaîne avec ' + cw.exercises[i + 1].def.variants[cw.exercises[i + 1].vi].name);
  render();
}

function finishWorkout() {
  const cw = S.currentWorkout;
  const pending = cw.exercises.some(e => e.sets.some(s => !s.done && (s.kg !== '' || s.reps !== '')));
  if (pending && !confirm('Certaines séries remplies ne sont pas validées (✔︎). Elles ne seront pas comptées. Terminer quand même ?')) return;
  const exs = cw.exercises.map(e => {
    const d = e.def, vr = d.variants[e.vi];
    return {
      exId: d.id, name: vr.name, type: vr.type, step: vr.step, repMin: d.repMin, repMax: d.repMax,
      setsTarget: d.sets, rest: d.rest, sets: e.sets.filter(s => s.done).map(s => (s.rir != null ? { load: s.load, reps: s.repsN, rir: s.rir } : { load: s.load, reps: s.repsN }))
    };
  }).filter(x => x.sets.length);
  if (!exs.length) {
    if (confirm('Aucune série validée. Abandonner la séance ?')) { S.currentWorkout = null; Timer.stop(); save(); render(); }
    return;
  }
  const w = {
    id: cw.id, date: cw.date, startedAt: cw.startedAt, endedAt: new Date().toISOString(),
    sessionKey: cw.sessionKey, sessionName: cw.sessionName, version: cw.version || 'A', exercises: exs
  };
  const prevs = exs.map(x => Coach.history(S, x.name)[0]);
  S.workouts.push(w);
  if (!S.firstWorkoutDate || w.date < S.firstWorkoutDate) S.firstWorkoutDate = w.date;
  w.summary = exs.map((x, k) => {
    const prev = prevs[k];
    const g = Coach.suggest(S, { repMin: x.repMin, repMax: x.repMax, sets: x.setsTarget }, { name: x.name, type: x.type, step: x.step });
    return {
      name: x.name, type: x.type, sets: x.sets, prevSets: prev ? prev.sets : null,
      status: Coach.compare(x.sets, prev ? prev.sets : null, x.type),
      nextSug: { kind: g.kind, target: g.target, reason: g.reason, rangeChanged: !!g.rangeChanged },
      next: g.target + ' — ' + g.reason
    };
  });
  S.currentWorkout = null;
  Timer.stop();
  save(); render();
  showSummary(w);
}

const ST_LABEL = { up: '▲ Progrès', same: '= Identique', down: '▼ En baisse', new: '★ Première fois' };

function summaryHtml(w) {
  return (w.summary || []).map(it =>
    '<div class="sum-item"><div class="row"><b>' + esc(it.name) + '</b><span class="st ' + it.status + ' shrink">' + ST_LABEL[it.status] + '</span></div>' +
    '<div class="small">' + esc(setsText(it.sets, it.type)) + (it.prevSets ? ' <span class="muted">(avant : ' + esc(setsText(it.prevSets, it.type)) + ')</span>' : '') + '</div>' +
    (it.nextSug ? nextCardHtml(it.nextSug, 'Prochaine fois') : '<div class="small" style="margin-top:3px">➡️ ' + esc(it.next) + '</div>') + '</div>').join('');
}

function summaryText(w) {
  return 'Séance ' + w.sessionName + ' du ' + w.date + '\n' + (w.summary || []).map(it =>
    '- ' + it.name + ' : ' + setsText(it.sets, it.type) + (it.prevSets ? ' (séance précédente : ' + setsText(it.prevSets, it.type) + ')' : ' (première fois)') +
    ' → ' + ST_LABEL[it.status] + '. Consigne : ' + it.next).join('\n');
}

function showSummary(w) {
  const dur = w.startedAt ? Math.round((new Date(w.endedAt) - w.startedAt) / 60000) : null;
  const counts = { up: 0, same: 0, down: 0, new: 0 };
  (w.summary || []).forEach(it => counts[it.status]++);
  openSheet('<h2>Séance terminée 💪</h2>' +
    '<p class="muted small" style="margin-top:-6px">' + esc(w.sessionName) + ' · ' + fmtDate(w.date) + (dur ? ' · ' + dur + ' min' : '') +
    ' · ' + counts.up + ' en progrès, ' + counts.same + ' identiques, ' + counts.down + ' en baisse</p>' +
    summaryHtml(w) +
    '<div id="ai-review"></div>' +
    '<div class="sheet-actions"><button class="btn ghost" data-act="gemini-review" data-id="' + w.id + '">✨ Bilan par Gemini</button>' +
    '<button class="btn" data-act="close-sheet">Fermer</button></div>');
}

/* ---------- Minuteur de repos ---------- */
const Timer = {
  end: 0, total: 0, iv: null, audio: null,
  start(sec) {
    this.total = sec; this.end = Date.now() + sec * 1000;
    if (S.currentWorkout) { S.currentWorkout.timerEnd = this.end; S.currentWorkout.timerTotal = sec; save(); }
    this.unlockAudio(); this.show();
  },
  resume() {
    const cw = S.currentWorkout;
    if (cw && cw.timerEnd && cw.timerEnd > Date.now()) { this.end = cw.timerEnd; this.total = cw.timerTotal || 90; this.show(); }
  },
  show() {
    $('#timer').hidden = false; $('#timer').classList.remove('end'); document.body.classList.add('timer-on');
    clearInterval(this.iv); this.iv = setInterval(() => this.tick(), 250); this.tick();
  },
  add(sec) { this.end += sec * 1000; this.total += sec; if (S.currentWorkout) { S.currentWorkout.timerEnd = this.end; save(); } this.tick(); },
  stop() {
    clearInterval(this.iv); this.iv = null; $('#timer').hidden = true; document.body.classList.remove('timer-on');
    if (S.currentWorkout && S.currentWorkout.timerEnd) { S.currentWorkout.timerEnd = 0; save(); }
  },
  tick() {
    const rem = Math.ceil((this.end - Date.now()) / 1000);
    if (rem <= 0) {
      clearInterval(this.iv); this.iv = null;
      $('#timer-time').textContent = 'C’est reparti !'; $('#timer-fill').style.width = '100%'; $('#timer').classList.add('end');
      this.beep();
      if (navigator.vibrate) navigator.vibrate([300, 150, 300, 150, 300]);
      setTimeout(() => { if (!this.iv) this.stop(); }, 6000);
      return;
    }
    $('#timer-time').textContent = Math.floor(rem / 60) + ':' + pad2(rem % 60);
    $('#timer-fill').style.width = (100 * (1 - rem / this.total)) + '%';
  },
  unlockAudio() {
    try {
      if (!this.audio) this.audio = new (window.AudioContext || window.webkitAudioContext)();
      if (this.audio.state === 'suspended') this.audio.resume();
    } catch (e) { /* pas de son */ }
  },
  beep() {
    const a = this.audio; if (!a) return;
    try {
      [0, 0.35, 0.7].forEach(t => {
        const o = a.createOscillator(), g = a.createGain();
        o.frequency.value = 880; o.connect(g); g.connect(a.destination);
        g.gain.setValueAtTime(0.0001, a.currentTime + t);
        g.gain.exponentialRampToValueAtTime(0.4, a.currentTime + t + 0.02);
        g.gain.exponentialRampToValueAtTime(0.0001, a.currentTime + t + 0.25);
        o.start(a.currentTime + t); o.stop(a.currentTime + t + 0.3);
      });
    } catch (e) { /* ignore */ }
  }
};

/* =========================================================
   ONGLET 2 — REPAS
   ========================================================= */
function dayMeals(k) { return S.meals.filter(m => m.date === k).sort((a, b) => (a.time > b.time ? 1 : -1)); }
function totals(list) { return list.reduce((t, m) => ({ k: t.k + (+m.k || 0), p: t.p + (+m.p || 0), c: t.c + (+m.c || 0), f: t.f + (+m.f || 0) }), { k: 0, p: 0, c: 0, f: 0 }); }
function macroLine(m) { return '<b>' + fmtNum(m.k, 0) + '</b> kcal · P <b>' + fmtNum(m.p, 0) + '</b> · G <b>' + fmtNum(m.c, 0) + '</b> · L <b>' + fmtNum(m.f, 0) + '</b>'; }

function bar(label, val, target, unit, cls) {
  const pct = target ? 100 * val / target : 0;
  const rest = target - val;
  return '<div class="bar"><div class="bar-top"><span>' + label + '</span><span><b>' + fmtNum(val, 0) + '</b> / ' + fmtNum(target, 0) + ' ' + unit + '</span></div>' +
    '<div class="track"><div class="fill ' + cls + '" style="width:' + clamp(pct, 0, 100) + '%"></div></div>' +
    '<div class="bar-sub">' + (rest > 0 ? 'reste ' + fmtNum(rest, 0) + ' ' + unit + ' · ' + fmtNum(pct, 0) + ' %' : 'objectif atteint ✓ (' + fmtNum(pct, 0) + ' %)') + '</div></div>';
}

function supp(k) { return S.supplements[k] || {}; }
function streak(name) {
  const today = todayKey();
  let d = supp(today)[name] ? today : addDays(today, -1);
  let n = 0;
  while (supp(d)[name]) { n++; d = addDays(d, -1); }
  return n;
}

function renderRepas() {
  const k = ui.mealDate, isToday = k === todayKey(), t = S.targets;
  const meals = dayMeals(k), tot = totals(meals);
  const lyonDay = Planning.placeOn(S, k) === 'lyon' && isWeekday(k);
  let h = upcomingBanner() + (isToday ? kcalReminderBanner() : '') + '<div class="row" style="margin-bottom:12px"><button class="icon-btn shrink" data-act="day" data-d="-1">◀</button>' +
    '<div class="center"><b>' + (isToday ? 'Aujourd’hui' : fmtDate(k)) + '</b></div>' +
    '<button class="icon-btn shrink" data-act="day" data-d="1"' + (isToday ? ' disabled style="opacity:.3"' : '') + '>▶</button></div>';
  h += '<div class="card">' + bar('Calories', tot.k, t.kcal, 'kcal', 'kcal') + bar('Protéines', tot.p, t.prot, 'g', 'prot') +
    bar('Glucides', tot.c, t.carb, 'g', 'carb') + bar('Lipides', tot.f, t.fat, 'g', 'fat') + '</div>';

  h += '<div class="card"><h2>Ajouter un repas</h2><div class="add-grid">' +
    '<button class="btn" data-act="meal-photo"><span class="ico">📷</span>Photo (Gemini)</button>' +
    '<button class="btn ghost" data-act="meal-barcode"><span class="ico">🔍</span>Code-barres</button>' +
    '<button class="btn ghost" data-act="meal-foods"><span class="ico">📋</span>Liste d’aliments</button>' +
    '<button class="btn ghost" data-act="meal-manual"><span class="ico">✏️</span>Saisie manuelle</button></div>' +
    (lyonDay ? '' : '<div class="spacer"></div><button class="btn ghost block" data-act="meal-crous">🍽️ Repas CROUS</button>') + '</div>';
  if (lyonDay) h += crousCardHtml(false);

  h += suppCardHtml(k, isToday);

  if (isToday) h += renderSuggestions(tot);

  h += '<div class="card"><h2>Repas ' + (isToday ? 'du jour' : 'du ' + fmtShort(k)) + '</h2>';
  if (!meals.length) h += '<p class="muted small">Rien pour l’instant.</p>';
  meals.forEach(m => {
    h += '<div class="list-item"><div class="main" data-act="edit-meal" data-id="' + m.id + '"><div class="t">' + esc(m.name) + ' <span class="muted small">' + esc(m.time) + '</span></div>' +
      '<div class="macros">' + macroLine(m) + '</div></div><button class="icon-btn shrink" data-act="del-meal" data-id="' + m.id + '" aria-label="Supprimer">✕</button></div>';
  });
  return h + '</div>';
}

function remaining(tot) {
  const t = S.targets;
  return { k: t.kcal - tot.k, p: t.prot - tot.p, c: t.carb - tot.c, f: t.fat - tot.f };
}

function pickSnacks(rem, h) {
  const meal = (h >= 11.5 && h < 14.5) || (h >= 18.5 && h < 21.5);
  const ids = [];
  const add = id => { if (!ids.includes(id)) ids.push(id); };
  if (rem.k >= 800 && h < 21.5) add('shake');
  if (rem.c >= 50 && meal) add('feculents');
  if (rem.p >= 30) add(rem.k < 500 ? 'whey-eau' : 'whey-lait');
  if (rem.k >= 400 && rem.k < 900 && h < 21) add('tartines');
  if (rem.p >= 15 && meal) add('thon');
  if (rem.k >= 250 && h >= 19) add('fb-granola');
  if (rem.p >= 15) add('skyr');
  if (rem.f >= 15) add('amandes');
  if (rem.f >= 10 && meal) add('huile');
  if (rem.c >= 25 && rem.k >= 200) add('banane-pb');
  if (rem.k >= 250) add('fb-granola');
  if (rem.p >= 15 && rem.k >= 200) add('oeufs');
  return ids.slice(0, 4).map(id => SNACKS.find(s => s.id === id));
}

function renderSuggestions(tot) {
  const rem = remaining(tot);
  const d = new Date(), h = d.getHours() + d.getMinutes() / 60;
  let html = '<div class="card"><h2>Suggestions</h2>';
  if (rem.k <= 100 && rem.p <= 10) return html + '<p class="small">Objectifs du jour atteints 👍</p></div>';
  const frac = clamp((h - 7) / 15, 0, 1);
  const expected = S.targets.kcal * frac;
  html += '<p class="small" style="margin-top:-4px">Il te reste <b>' + fmtNum(Math.max(0, rem.k), 0) + ' kcal</b>, ' + fmtNum(Math.max(0, rem.p), 0) + ' g de protéines, ' +
    fmtNum(Math.max(0, rem.c), 0) + ' g de glucides et ' + fmtNum(Math.max(0, rem.f), 0) + ' g de lipides.';
  if (expected - tot.k > 300) html += ' À ' + d.getHours() + ' h, tu devrais être vers ' + fmtNum(Math.round(expected / 50) * 50, 0) + ' kcal : rattrape avec une collation.';
  html += '</p>';
  pickSnacks(rem, h).forEach(s => {
    html += '<div class="sugg"><div class="main"><div><b>' + esc(s.name) + '</b></div><div class="muted small">' + esc(s.detail) + '</div><div class="macros">' + macroLine(s) + '</div></div>' +
      '<button class="btn small shrink" data-act="add-snack" data-id="' + s.id + '">+</button></div>';
  });
  html += '<button class="btn ghost block small" data-act="gemini-ideas">✨ Idées par Gemini</button></div>';
  return html;
}

/* --- Confirmation d'un repas (commun à toutes les méthodes) --- */
function openMealForm(m) {
  m = m || {};
  ui.mealEdit = m;
  const val = x => (x == null || x === '' || isNaN(x)) ? '' : String(Math.round(x * 10) / 10).replace('.', ',');
  openSheet('<h2>' + (m.id ? 'Modifier le repas' : 'Vérifier et valider') + '</h2>' +
    (m.advice ? '<div class="banner info">💡 ' + esc(m.advice) + '</div>' : '') +
    mealItemsHtml(m) +
    '<label class="field">Nom<input id="mf-name" value="' + esc(m.name || '') + '" placeholder="ex. Poulet riz"></label>' +
    '<div class="grid2"><label class="field">Calories (kcal)<input id="mf-k" inputmode="decimal" value="' + val(m.k) + '"></label>' +
    '<label class="field">Protéines (g)<input id="mf-p" inputmode="decimal" value="' + val(m.p) + '"></label>' +
    '<label class="field">Glucides (g)<input id="mf-c" inputmode="decimal" value="' + val(m.c) + '"></label>' +
    '<label class="field">Lipides (g)<input id="mf-f" inputmode="decimal" value="' + val(m.f) + '"></label></div>' +
    '<p class="muted small" id="mf-check"></p>' +
    '<div class="sheet-actions">' + (m.id ? '<button class="btn danger" data-act="del-meal" data-id="' + m.id + '">Supprimer</button>' : '<button class="btn ghost" data-act="close-sheet">Annuler</button>') +
    '<button class="btn good" data-act="save-meal">Valider</button></div>');
  updateMealCheck();
}
function updateMealCheck() {
  const p = parseNum($('#mf-p').value) || 0, c = parseNum($('#mf-c').value) || 0, f = parseNum($('#mf-f').value) || 0;
  const el = $('#mf-check');
  if (el) el.textContent = (p || c || f) ? 'Calories calculées depuis les macros : ≈ ' + fmtNum(p * 4 + c * 4 + f * 9, 0) + ' kcal (laisse les calories vides pour utiliser ce calcul).' : '';
}
function saveMeal() {
  const m = ui.mealEdit || {};
  const name = $('#mf-name').value.trim() || 'Repas';
  let k = parseNum($('#mf-k').value);
  const p = parseNum($('#mf-p').value) || 0, c = parseNum($('#mf-c').value) || 0, f = parseNum($('#mf-f').value) || 0;
  if (isNaN(k)) k = p * 4 + c * 4 + f * 9;
  if (!k && !p && !c && !f) { toast('Indique au moins les calories ou les macros.'); return; }
  const rec = { id: m.id || uid(), date: m.date || ui.mealDate, time: m.time || nowHM(), name, k: Math.round(k), p, c, f, source: m.source || 'manuel', advice: m.advice || '' };
  if (m.items && m.items.length) rec.items = m.items;
  const idx = S.meals.findIndex(x => x.id === rec.id);
  if (idx >= 0) S.meals[idx] = rec; else S.meals.push(rec);
  if (/whey/i.test(name) && rec.date === todayKey()) { S.supplements[rec.date] = Object.assign({}, supp(rec.date), { whey: true }); }
  save(); closeSheet(); render(); toast('Ajouté : ' + name);
}

/* --- Photo + Gemini --- */
function openPhotoSheet() {
  ui.photoB64 = null;
  if (!S.settings.geminiKey) {
    openSheet('<h2>Photo analysée par Gemini</h2><p>Pour utiliser l’analyse photo, colle d’abord ta clé Gemini gratuite dans l’onglet <b>Programme → Réglages</b>.</p>' +
      '<p class="muted small">En attendant, tu peux utiliser le code-barres, la liste d’aliments ou la saisie manuelle.</p>' +
      '<div class="sheet-actions"><button class="btn ghost" data-act="close-sheet">Fermer</button><button class="btn" data-act="goto-settings">Aller aux réglages</button></div>');
    return;
  }
  openSheet('<h2>Photo analysée par Gemini</h2>' +
    '<label class="btn block big">📷 Prendre ou choisir une photo<input type="file" accept="image/*" id="photo-in" data-change="photo" hidden></label>' +
    '<img id="photo-prev" class="preview" hidden alt="">' +
    '<label class="field" style="margin-top:10px">Description (facultatif, mais améliore l’estimation)<textarea id="photo-desc" placeholder="ex. 250 g de riz cuit, 1 escalope de poulet, 1 c. à s. d’huile"></textarea></label>' +
    '<div id="photo-status" class="small"></div>' +
    '<div class="sheet-actions"><button class="btn ghost" data-act="close-sheet">Annuler</button><button class="btn" data-act="analyze-photo">Analyser</button></div>');
}
async function analyzePhoto(btn) {
  const desc = $('#photo-desc').value.trim();
  if (!ui.photoB64 && !desc) { toast('Ajoute une photo ou une description.'); return; }
  btn.disabled = true;
  $('#photo-status').innerHTML = '<span class="spin"></span> Analyse en cours…';
  try {
    const r = await Gemini.analyzeMeal(S, ui.photoB64, desc);
    openMealForm({ name: r.nom, k: +r.kcal, p: +r.proteines, c: +r.glucides, f: +r.lipides, advice: r.conseil, source: 'gemini' });
  } catch (e) {
    $('#photo-status').innerHTML = '<span style="color:var(--bad)">' + esc(e.message) + '</span>';
    btn.disabled = false;
  }
}

/* --- Quantité (liste d'aliments et Open Food Facts) --- */
function qtyHtml(food) {
  const g = food.unit ? food.unit[0] : (food.serving || 100);
  let chips = [50, 100, 150, 200, 250, 300].map(x => '<button class="btn small ghost" data-act="qty-set" data-g="' + x + '">' + x + ' g</button>').join('');
  if (food.unit) chips = [1, 2, 3].map(n => '<button class="btn small ghost" data-act="qty-set" data-g="' + (food.unit[0] * n) + '">' + n + ' ' + esc(food.unit[1]) + (n > 1 && !/[sx]$/.test(food.unit[1]) && food.unit[1].indexOf(' ') < 0 ? 's' : '') + '</button>').join('') + chips;
  return '<h2>' + esc(food.n) + '</h2>' +
    '<p class="muted small" style="margin-top:-6px">Pour 100 g : ' + fmtNum(food.k, 0) + ' kcal · P ' + fmtNum(food.p) + ' · G ' + fmtNum(food.c) + ' · L ' + fmtNum(food.f) + '</p>' +
    '<label class="field">Quantité en grammes<input id="qty-g" inputmode="decimal" data-input="qty" value="' + g + '"></label>' +
    '<div class="chips">' + chips + '</div>' +
    '<div class="card" style="margin:8px 0 0" id="qty-out"></div>' +
    '<div class="sheet-actions"><button class="btn ghost" data-act="close-sheet">Annuler</button><button class="btn" data-act="qty-ok">Continuer</button></div>';
}
function qtyValues() {
  const f = ui.qtyFood, g = parseNum($('#qty-g').value) || 0, r = g / 100;
  return { g, k: f.k * r, p: f.p * r, c: f.c * r, f: f.f * r };
}
function updateQty() { const v = qtyValues(); $('#qty-out').innerHTML = '<div class="macros">' + fmtNum(v.g, 0) + ' g → ' + macroLine(v) + '</div>'; }
function showQty(food) { ui.qtyFood = food; openSheet(qtyHtml(food)); updateQty(); }

function openFoodsSheet() {
  openSheet('<h2>Liste d’aliments</h2><input id="food-q" data-input="food-search" placeholder="Rechercher (poulet, riz, skyr…)" autocomplete="off">' +
    '<div class="food-list" id="food-list">' + foodListHtml('') + '</div>');
}
function norm(s) { return s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, ''); }
function foodListHtml(q) {
  const nq = norm(q);
  const items = FOODS.map((f, i) => [f, i]).filter(([f]) => !nq || norm(f.n).includes(nq));
  if (!items.length) return '<p class="muted small">Aucun aliment. Utilise la saisie manuelle.</p>';
  return items.map(([f, i]) => '<div class="food" data-act="pick-food" data-idx="' + i + '"><b>' + esc(f.n) + '</b><div class="macros">100 g : ' + macroLine(f) + '</div></div>').join('');
}

/* --- Code-barres + Open Food Facts --- */
const Scanner = {
  stream: null, reader: null, timer: null, active: false, handler: null,
  async start() {
    const st = $('#bc-status'), video = $('#bc-video');
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) { st.textContent = 'Caméra indisponible ici : tape le code-barres à la main.'; return; }
    this.active = true;
    try {
      if ('BarcodeDetector' in window) {
        const det = new window.BarcodeDetector({ formats: ['ean_13', 'ean_8', 'upc_a', 'upc_e'] });
        this.stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' }, audio: false });
        if (!this.active) { this.stop(); return; }
        video.srcObject = this.stream; await video.play();
        st.textContent = 'Vise le code-barres…';
        const loop = async () => {
          if (!this.active) return;
          try {
            const codes = await det.detect(video);
            if (codes.length) { const c = codes[0].rawValue; this.stop(); (this.handler || onBarcode)(c); return; }
          } catch (e) { /* image pas prête */ }
          this.timer = setTimeout(loop, 250);
        };
        loop();
      } else {
        st.innerHTML = '<span class="spin"></span> Chargement du lecteur…';
        await loadScript('https://unpkg.com/@zxing/library@0.21.3/umd/index.min.js');
        if (!this.active) return;
        this.reader = new window.ZXing.BrowserMultiFormatReader();
        st.textContent = 'Vise le code-barres…';
        this.reader.decodeFromVideoDevice(undefined, video, (result) => {
          if (result && this.active) { const c = result.getText(); this.stop(); (this.handler || onBarcode)(c); }
        });
      }
    } catch (e) {
      console.error(e);
      st.textContent = 'Caméra impossible (autorisation refusée ou hors ligne). Tape le code-barres à la main.';
    }
  },
  stop() {
    this.active = false;
    clearTimeout(this.timer);
    if (this.reader) { try { this.reader.reset(); } catch (e) { /* ignore */ } this.reader = null; }
    if (this.stream) { this.stream.getTracks().forEach(t => t.stop()); this.stream = null; }
  }
};
function loadScript(src) {
  return new Promise((res, rej) => {
    if (document.querySelector('script[src="' + src + '"]')) { res(); return; }
    const s = document.createElement('script'); s.src = src; s.onload = res; s.onerror = () => rej(new Error('Script non chargé'));
    document.head.appendChild(s);
  });
}
function openBarcodeSheet() {
  openSheet('<h2>Scanner un code-barres</h2>' +
    '<video id="bc-video" playsinline muted autoplay></video>' +
    '<p id="bc-status" class="small muted">Démarrage de la caméra…</p>' +
    '<div class="row"><input id="bc-code" inputmode="numeric" placeholder="ou tape le code (ex. 3017620422003)"><button class="btn shrink" data-act="bc-lookup">Chercher</button></div>' +
    '<div class="sheet-actions"><button class="btn ghost" data-act="close-sheet">Annuler</button></div>');
  Scanner.handler = onBarcode;
  Scanner.start();
}
async function onBarcode(code) {
  code = String(code).replace(/\D/g, '');
  const st = $('#bc-status');
  if (!code) { toast('Code invalide.'); return; }
  if ($('#bc-code')) $('#bc-code').value = code;
  if (st) st.innerHTML = '<span class="spin"></span> Recherche du produit ' + esc(code) + '…';
  try {
    const res = await fetch('https://world.openfoodfacts.org/api/v2/product/' + code + '.json?fields=product_name,product_name_fr,brands,nutriments,serving_quantity');
    const data = await res.json();
    if (data.status !== 1 || !data.product) throw new Error('nf');
    const p = data.product, n = p.nutriments || {};
    let k = n['energy-kcal_100g'];
    if (k == null && n.energy_100g != null) k = n.energy_100g / 4.184;
    if (k == null) throw new Error('nonut');
    const name = (p.product_name_fr || p.product_name || 'Produit') + (p.brands ? ' (' + p.brands.split(',')[0] + ')' : '');
    showQty({ n: name, k: +k, p: +(n.proteins_100g || 0), c: +(n.carbohydrates_100g || 0), f: +(n.fat_100g || 0), serving: Math.round(+p.serving_quantity) || 100, src: 'off' });
  } catch (e) {
    const msg = e.message === 'nf' ? 'Produit introuvable sur Open Food Facts.' : e.message === 'nonut' ? 'Produit trouvé mais sans valeurs nutritionnelles.' : 'Recherche impossible (pas de connexion ?).';
    if ($('#bc-status')) $('#bc-status').innerHTML = '<span style="color:var(--bad)">' + msg + '</span> Essaie la liste d’aliments ou la saisie manuelle.';
    else toast(msg);
  }
}

/* --- Idées Gemini --- */
async function geminiIdeas() {
  const rem = remaining(totals(dayMeals(todayKey())));
  openSheet('<h2>Idées par Gemini</h2><div id="ideas" class="small"><span class="spin"></span> Gemini réfléchit…</div><div class="sheet-actions"><button class="btn" data-act="close-sheet">Fermer</button></div>');
  try {
    const txt = await Gemini.mealIdeas(S, { k: Math.max(0, rem.k), p: Math.max(0, rem.p), c: Math.max(0, rem.c), f: Math.max(0, rem.f) }, new Date().getHours());
    $('#ideas').innerHTML = '<div class="ai-out">' + esc(txt.replace(/\*\*/g, '').replace(/^#+\s*/gm, '')) + '</div>';
  } catch (e) { $('#ideas').innerHTML = '<span style="color:var(--bad)">' + esc(e.message) + '</span>'; }
}

/* =========================================================
   ONGLET 3 — PROGRÈS
   ========================================================= */
function exerciseNames() {
  const seen = new Map();
  S.workouts.slice().sort((a, b) => (a.endedAt > b.endedAt ? -1 : 1)).forEach(w => w.exercises.forEach(e => { if (!seen.has(e.name)) seen.set(e.name, e.type); }));
  return seen;
}

function renderProgres() {
  const t = S.targets;
  let h = '<div class="card"><h2>Pesée</h2><div class="row"><input type="date" id="w-date" value="' + todayKey() + '" max="' + todayKey() + '">' +
    '<input id="w-kg" inputmode="decimal" placeholder="kg" style="max-width:90px"><button class="btn shrink" data-act="add-weight">Ajouter</button></div>' +
    '<p class="muted small" style="margin-bottom:0">Le matin, à jeun, après les toilettes, 3-4 fois par semaine.</p></div>';

  const st = WeightCoach.status(S);
  h += '<div class="card"><h2>Poids : ' + fmtNum(t.startWeight) + ' → ' + fmtNum(t.targetWeight) + ' kg</h2>';
  if (st) {
    h += '<div class="banner ' + st.cls + '"><b>' + st.label + '</b> · moyenne 7 j : <b>' + fmtNum(st.avg, 1) + ' kg</b> · plan : ' + fmtNum(st.plan, 1) + ' kg (' + (st.diff >= 0 ? '+' : '') + fmtNum(st.diff, 1) + ')</div>';
    const nextM = (t.milestones || []).find(m => m > st.avg);
    if (nextM) {
      const total = t.months * 30.4375, dd = Math.round(total * (nextM - t.startWeight) / (t.targetWeight - t.startWeight));
      h += '<p class="small" style="margin-top:0">Prochain repère : <b>' + nextM + ' kg</b>, prévu vers le ' + fmtDate(addDays(t.startDate, dd)) + '</p>';
    }
  } else h += '<p class="muted small">Ajoute ta première pesée pour voir la courbe.</p>';
  h += '<canvas class="chart" id="wchart"></canvas>' +
    '<div class="legend"><span><i style="background:#4f8cff"></i>moyenne 7 j</span><span><i style="background:#9aa1ad;height:6px;width:6px;border-radius:50%"></i>pesées</span><span><i style="background:#34c77b"></i>plan</span><span><i style="background:#f0a630"></i>repères ' + (t.milestones || []).join(' / ') + '</span></div>' +
    '<div class="spacer"></div><button class="btn small ghost block" data-act="chart-full">' + (ui.chartFull ? 'Zoom sur les dernières semaines' : 'Voir tout le plan (' + t.months + ' mois)') + '</button>' +
    '<p class="muted small">ℹ️ La créatine peut ajouter 1-2 kg d’eau les premières semaines : c’est normal et ce n’est pas du gras.</p></div>';

  const adj = WeightCoach.adjustment(S);
  h += '<div class="card"><h2>Ajustement des calories</h2><p class="small" style="margin-top:0">' + esc(adj.text) + '</p>';
  if (adj.ready && adj.delta) h += '<button class="btn block" data-act="apply-adjust" data-delta="' + adj.delta + '">' + (adj.delta > 0 ? 'Augmenter' : 'Baisser') + ' de 200 kcal (→ ' + fmtNum(t.kcal + adj.delta, 0) + ' kcal, glucides ' + (adj.delta > 0 ? '+' : '−') + '50 g)</button>';
  h += '<p class="muted small" style="margin-bottom:0">Cible actuelle : ' + fmtNum(t.kcal, 0) + ' kcal · P ' + t.prot + ' · G ' + t.carb + ' · L ' + t.fat + '</p></div>';

  const ws = WeightCoach.sorted(S).reverse();
  if (ws.length) {
    h += '<details class="card"><summary>Pesées (' + ws.length + ')</summary>' + ws.map(w =>
      '<div class="list-item"><div class="main">' + fmtDate(w.date) + ' — <b>' + fmtNum(w.kg, 1) + ' kg</b></div><button class="icon-btn shrink" data-act="del-weight" data-date="' + w.date + '">✕</button></div>').join('') + '</details>';
  }

  const names = exerciseNames();
  h += '<div class="card"><h2>Progrès par exercice</h2>';
  if (!names.size) h += '<p class="muted small">Termine une séance pour voir tes courbes.</p>';
  else {
    if (!ui.exChart || !names.has(ui.exChart)) ui.exChart = names.keys().next().value;
    h += '<select data-change="ex-chart">' + Array.from(names.keys()).map(n => '<option' + (n === ui.exChart ? ' selected' : '') + '>' + esc(n) + '</option>').join('') + '</select>' +
      '<p class="muted small" id="ex-label">' + esc(Coach.metricLabel(names.get(ui.exChart))) + '</p><canvas class="chart" id="exchart"></canvas><p class="small" id="ex-info"></p>';
  }
  h += '</div>';

  const wk = S.workouts.slice().sort((a, b) => (a.endedAt > b.endedAt ? -1 : 1));
  h += '<div class="card"><h2>Historique des séances (' + wk.length + ')</h2>';
  if (!wk.length) h += '<p class="muted small">Aucune séance pour l’instant.</p>';
  wk.forEach(w => {
    const open = ui.histOpen[w.id];
    const dur = w.startedAt ? Math.round((new Date(w.endedAt) - w.startedAt) / 60000) : null;
    h += '<div class="list-item" style="flex-wrap:wrap"><div class="main" data-act="hist-toggle" data-id="' + w.id + '"><div class="t">' + esc(w.sessionName) + ' <span class="muted small">' + fmtDate(w.date) + '</span></div>' +
      '<div class="s">' + w.exercises.length + ' exercices' + (dur ? ' · ' + dur + ' min' : '') + ' · ' + (open ? 'masquer ▲' : 'détails ▼') + '</div></div>' +
      '<button class="icon-btn shrink" data-act="del-workout" data-id="' + w.id + '" aria-label="Supprimer">🗑</button>';
    if (open) {
      h += '<div style="width:100%">' + (w.summary ? summaryHtml(w) : w.exercises.map(e => '<div class="sum-item"><b>' + esc(e.name) + '</b><div class="small">' + esc(setsText(e.sets, e.type)) + '</div></div>').join('')) + '</div>';
    }
    h += '</div>';
  });
  return h + '</div>';
}

function cssVar(n) { return getComputedStyle(document.documentElement).getPropertyValue(n).trim(); }

function niceStep(range, target) {
  const raw = range / (target || 5);
  const steps = [0.5, 1, 2, 2.5, 5, 10, 20, 25, 50, 100, 200];
  return steps.find(s => s >= raw) || raw;
}

function drawChart(cv, cfg) {
  const dpr = window.devicePixelRatio || 1, W = cv.clientWidth, H = cv.clientHeight || 230;
  if (!W) return;
  cv.width = W * dpr; cv.height = H * dpr;
  const g = cv.getContext('2d'); g.scale(dpr, dpr);
  const pl = 38, pr = 30, pt = 10, pb = 24;
  let { xMin, xMax, yMin, yMax } = cfg;
  if (xMax - xMin < 86400000) { xMin -= 86400000 * 3; xMax += 86400000 * 3; }
  if (yMax - yMin < 1) { yMin -= 0.5; yMax += 0.5; }
  const X = x => pl + (x - xMin) / (xMax - xMin) * (W - pl - pr);
  const Y = y => pt + (1 - (y - yMin) / (yMax - yMin)) * (H - pt - pb);
  g.font = '11px -apple-system, sans-serif'; g.fillStyle = cssVar('--muted'); g.strokeStyle = cssVar('--line'); g.lineWidth = 1;
  const step = niceStep(yMax - yMin, 5);
  for (let v = Math.ceil(yMin / step) * step; v <= yMax + 1e-9; v += step) {
    const y = Y(v); g.beginPath(); g.moveTo(pl, y); g.lineTo(W - pr, y); g.stroke();
    g.textAlign = 'right'; g.textBaseline = 'middle'; g.fillText(fmtNum(v, 1), pl - 5, y);
  }
  const days = (xMax - xMin) / 86400000, nT = Math.min(5, Math.max(2, Math.floor(W / 80)));
  g.textAlign = 'center'; g.textBaseline = 'top';
  for (let i = 0; i <= nT; i++) {
    const x = xMin + (xMax - xMin) * i / nT;
    const d = new Date(x);
    g.fillText(days > 120 ? d.toLocaleDateString('fr-FR', { month: 'short' }) : pad2(d.getDate()) + '/' + pad2(d.getMonth() + 1), X(x), H - pb + 6);
  }
  g.save(); g.beginPath(); g.rect(pl, pt - 4, W - pl - pr, H - pt - pb + 8); g.clip();
  (cfg.hlines || []).forEach(l => {
    if (l.y < yMin || l.y > yMax) return;
    g.setLineDash([5, 4]); g.strokeStyle = l.color; g.beginPath(); g.moveTo(pl, Y(l.y)); g.lineTo(W - pr, Y(l.y)); g.stroke(); g.setLineDash([]);
  });
  (cfg.series || []).forEach(s => {
    const pts = s.points; if (!pts.length) return;
    g.strokeStyle = s.color; g.fillStyle = s.color; g.lineWidth = s.width || 2;
    if (s.dash) g.setLineDash(s.dash);
    if (s.line !== false && pts.length > 1) {
      g.beginPath(); pts.forEach((p, i) => { i ? g.lineTo(X(p.x), Y(p.y)) : g.moveTo(X(p.x), Y(p.y)); }); g.stroke();
    }
    g.setLineDash([]);
    if (s.dots) pts.forEach(p => { g.beginPath(); g.arc(X(p.x), Y(p.y), s.dots, 0, Math.PI * 2); g.fill(); });
  });
  g.restore();
  (cfg.hlines || []).forEach(l => {
    if (l.y < yMin || l.y > yMax) return;
    g.fillStyle = l.color; g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillText(l.label, W - pr + 3, Y(l.y));
  });
}

function drawWeightChart() {
  const cv = $('#wchart'); if (!cv) return;
  const t = S.targets, ws = WeightCoach.sorted(S), av = WeightCoach.avg7(S);
  const ms = k => parseDateKey(k).getTime();
  const start = ws.length && ws[0].date < t.startDate ? ws[0].date : t.startDate;
  const end = WeightCoach.planEnd(S);
  const lastData = ws.length ? ws[ws.length - 1].date : todayKey();
  let xEndKey = ui.chartFull ? end : addDays(lastData > todayKey() ? lastData : todayKey(), 14);
  if (!ui.chartFull && daysBetween(start, xEndKey) < 42) xEndKey = addDays(start, 42);
  const xStartKey = ui.chartFull ? start : (daysBetween(start, xEndKey) > 120 ? addDays(xEndKey, -120) : start);
  const planPts = [{ x: ms(t.startDate), y: t.startWeight }, { x: ms(end), y: t.targetWeight }];
  const ys = ws.map(w => w.kg).concat([WeightCoach.planAt(S, xStartKey), WeightCoach.planAt(S, xEndKey)]);
  const yMin = Math.floor(Math.min(...ys) - 1), yMax = Math.ceil(Math.max(...ys) + 1);
  drawChart(cv, {
    xMin: ms(xStartKey), xMax: ms(xEndKey), yMin, yMax: ui.chartFull ? Math.max(yMax, t.targetWeight + 1) : yMax,
    hlines: (t.milestones || []).map(m => ({ y: m, label: String(m), color: cssVar('--warn') })),
    series: [
      { points: planPts, color: cssVar('--good'), width: 2, dash: [6, 4] },
      { points: ws.map(w => ({ x: ms(w.date), y: w.kg })), color: cssVar('--muted'), line: false, dots: 2.5 },
      { points: av.map(w => ({ x: ms(w.date), y: w.kg })), color: cssVar('--accent'), width: 2.5 }
    ]
  });
}

function drawExChart() {
  const cv = $('#exchart'); if (!cv || !ui.exChart) return;
  const hist = Coach.history(S, ui.exChart).reverse();
  if (!hist.length) return;
  const type = hist[hist.length - 1].type;
  const pts = hist.map(h => ({ x: parseDateKey(h.date).getTime(), y: Coach.metric(h.sets, h.type) }));
  const ys = pts.map(p => p.y);
  const pad = Math.max(1, (Math.max(...ys) - Math.min(...ys)) * 0.15);
  drawChart(cv, {
    xMin: pts[0].x, xMax: pts[pts.length - 1].x, yMin: Math.max(0, Math.min(...ys) - pad), yMax: Math.max(...ys) + pad,
    series: [{ points: pts, color: cssVar('--accent'), width: 2.5, dots: 3.5 }]
  });
  const best = type === 'assisted' ? Math.min(...ys) : Math.max(...ys);
  const last = hist[hist.length - 1];
  $('#ex-info').innerHTML = hist.length + ' séance(s) · meilleur : <b>' + fmtNum(best, 1) + '</b> · dernière : ' + esc(setsText(last.sets, last.type)) + ' (' + fmtShort(last.date) + ')';
}

/* =========================================================
   ONGLET 4 — PROGRAMME ET RÉGLAGES
   ========================================================= */
/* Page « Crédits des images » : source, auteur, licence et lien pour chaque photo, et la chaîne de chaque vidéo. */
function creditsHtml() {
  const c = IMG_CREDITS;
  const names = Object.keys(EX_LIB).sort((a, b) => a.localeCompare(b, 'fr'));
  let h = '<h2>📜 Crédits des images et vidéos</h2>' +
    '<p class="small"><b>Photos</b> : ' + esc(c.source) + ' · auteur : ' + esc(c.author) + ' · licence : ' + esc(c.license) + ' · <a href="' + c.url + '" target="_blank" rel="noopener">lien</a>. Copiées dans l’appli et réduites (aucune autre modification).</p>' +
    '<p class="small">Pas de photo libre exacte pour 3 exercices (élévations latérales poulie et machine, pompes piquées) : la fiche montre seulement la vidéo.</p>' +
    '<p class="small"><b>Vidéos</b> : hébergées par YouTube (lecteur youtube-nocookie), propriété de leurs chaînes. L’appli ne les copie pas.</p><ul class="credits small">';
  names.forEach(n => {
    const e = EX_LIB[n], v = typeof EX_VIDEOS !== 'undefined' ? EX_VIDEOS[n] : null;
    h += '<li><b>' + esc(n) + '</b><br>' +
      (e.img ? '📷 <a href="' + c.url + '/tree/main/exercises/' + encodeURIComponent(e.img) + '" target="_blank" rel="noopener">' + esc(e.img) + '</a> (' + esc(c.license) + ')' : '📷 pas de photo') +
      (v ? '<br>🎬 <a href="https://www.youtube.com/watch?v=' + encodeURIComponent(v.id) + '" target="_blank" rel="noopener">' + esc(v.ch) + '</a> · ' + esc(v.t) : '') + '</li>';
  });
  return h + '</ul>';
}
function renderProgramme() {
  const t = S.targets, st = S.settings;
  if (!S.program.sessions[ui.progSession]) ui.progSession = sessionOrder()[0];
  const sess = S.program.sessions[ui.progSession];
  let h = '<div class="card"><h2>Programme</h2><div class="seg">' + sessionOrder().map(k =>
    '<button data-act="prog-session" data-key="' + k + '" class="' + (k === ui.progSession ? 'on' : '') + '">' + esc(S.program.sessions[k].name) + '</button>').join('') + '</div>';
  sess.exercises.forEach((e, i) => {
    const vr = e.variants[0];
    h += '<div class="prog-item"><div class="main" data-act="edit-ex" data-idx="' + i + '"><div class="t"><b>' + (i + 1) + '. ' + esc(vr.name) + '</b></div>' +
      '<div class="muted small">' + e.sets + ' × ' + e.repMin + '-' + e.repMax + ' · ' + fmtRest(e.rest) + ' · ' + TYPE_LABELS[vr.type] + ' · palier ' + fmtNum(vr.step) + ' kg' +
      (e.variants.length > 1 ? ' · alt. : ' + esc(e.variants.slice(1).map(x => x.name).join(' / ')) : '') + '</div></div>' +
      '<button class="icon-btn shrink" data-act="ex-up" data-idx="' + i + '"' + (i === 0 ? ' disabled style="opacity:.3"' : '') + '>↑</button>' +
      '<button class="icon-btn shrink" data-act="ex-down" data-idx="' + i + '"' + (i === sess.exercises.length - 1 ? ' disabled style="opacity:.3"' : '') + '>↓</button>' +
      '<button class="icon-btn shrink" data-act="ex-del" data-idx="' + i + '">✕</button></div>';
  });
  h += '<div class="spacer"></div><button class="btn ghost block" data-act="edit-ex" data-idx="-1">+ Ajouter un exercice</button>' +
    '<p class="muted small">Touche un exercice pour modifier séries, reps, repos, palier et alternatives.</p></div>';

  h += '<div class="card"><h2>Objectifs</h2><div class="grid2">' +
    numField('t-kcal', 'Calories (kcal)', t.kcal) + numField('t-prot', 'Protéines (g)', t.prot) +
    numField('t-carb', 'Glucides (g)', t.carb) + numField('t-fat', 'Lipides (g)', t.fat) + '</div>' +
    '<p class="muted small" id="t-check" style="margin-top:0"></p><div class="grid2">' +
    numField('t-start', 'Poids de départ (kg)', t.startWeight) + numField('t-target', 'Poids cible (kg)', t.targetWeight) +
    '<label class="field">Date de départ<input type="date" id="t-date" value="' + t.startDate + '"></label>' +
    numField('t-months', 'Durée (mois)', t.months) + '</div>' +
    '<label class="field">Repères (kg, séparés par des virgules)<input id="t-miles" value="' + (t.milestones || []).join(', ') + '"></label>' +
    '<button class="btn block" data-act="save-targets">Enregistrer les objectifs</button></div>';

  h += ideasCardHtml() + planningSettingsHtml() + coursesSettingsHtml() + gainerSettingsHtml() + reminderSettingsHtml();

  const models = Array.from(new Set(GEMINI_MODELS.concat(ui.models, [st.geminiModel]).filter(Boolean)));
  h += '<div class="card"><h2>Gemini (IA)</h2>' +
    '<label class="field">Clé API Google AI Studio<div class="row" style="margin-top:4px"><input id="g-key" type="password" autocomplete="off" value="' + esc(st.geminiKey) + '" placeholder="AIza…"><button class="btn small ghost shrink" data-act="toggle-key">👁</button></div></label>' +
    '<label class="field">Modèle<select id="g-model">' + models.map(m => '<option' + (m === st.geminiModel ? ' selected' : '') + '>' + esc(m) + '</option>').join('') + '</select></label>' +
    '<div class="row"><button class="btn" data-act="save-gemini">Enregistrer</button><button class="btn ghost" data-act="list-models">Lister les modèles</button></div>' +
    '<p class="muted small" id="g-status">La clé reste uniquement sur ce téléphone (elle n’est pas incluse dans l’export).</p></div>';

  h += '<div class="card"><h2>Sauvegarde</h2><p class="small" style="margin-top:0">Tes données sont uniquement sur ce téléphone. Exporte une sauvegarde de temps en temps (Fichiers / Drive / mail).</p>' +
    '<div class="row"><button class="btn" data-act="export">⬇️ Exporter</button><label class="btn ghost">⬆️ Importer<input type="file" accept="application/json,.json" data-change="import" hidden></label></div></div>';

  h += '<div class="card"><h2>Crédits des images et vidéos</h2><p class="small" style="margin-top:0">D’où viennent les photos et les vidéos des fiches exercices.</p><button class="btn ghost block" data-act="credits">📜 Voir les crédits</button></div>';

  h += '<div class="card"><h2>Réinitialiser</h2><button class="btn ghost block" data-act="reset-program">Revenir au programme de départ</button><div class="spacer"></div>' +
    '<button class="btn danger block" data-act="reset-all">Tout effacer (séances, repas, pesées…)</button></div>' +
    '<p class="muted small center">Carnet muscu · version ' + APP_VERSION + ' · fonctionne hors ligne · données stockées sur l’appareil</p>';
  return h;
}
function numField(id, label, v) { return '<label class="field">' + label + '<input id="' + id + '" inputmode="decimal" value="' + esc(String(v).replace('.', ',')) + '" data-input="targets"></label>'; }
function updateTargetCheck() {
  const p = parseNum($('#t-prot').value) || 0, c = parseNum($('#t-carb').value) || 0, f = parseNum($('#t-fat').value) || 0;
  const el = $('#t-check'); if (el) el.textContent = 'Les macros donnent ≈ ' + fmtNum(p * 4 + c * 4 + f * 9, 0) + ' kcal.';
}

/* --- Édition d'un exercice --- */
function openExEditor(idx) {
  const sess = S.program.sessions[ui.progSession];
  const data = idx >= 0 ? deepCopy(sess.exercises[idx]) : ex(ui.progSession + '-' + uid(), 3, 8, 12, 90, '', [v('')]);
  ui.editEx = { idx, data };
  renderExEditor();
}
function renderExEditor() {
  const d = ui.editEx.data, main = d.variants[0];
  const typeSel = (val, attrs) => '<select ' + attrs + '>' + Object.keys(TYPE_LABELS).map(k => '<option value="' + k + '"' + (k === val ? ' selected' : '') + '>' + TYPE_LABELS[k] + '</option>').join('') + '</select>';
  let h = '<h2>' + (ui.editEx.idx >= 0 ? 'Modifier l’exercice' : 'Nouvel exercice') + '</h2>' +
    '<label class="field">Nom<input data-input="ed" data-f="name" value="' + esc(main.name) + '"></label>' +
    '<div class="grid2"><label class="field">Type' + typeSel(main.type, 'data-input="ed" data-f="type"') + '</label>' +
    '<label class="field">Palier (kg)<input inputmode="decimal" data-input="ed" data-f="step" value="' + fmtNum(main.step) + '"></label></div>' +
    '<div class="grid4"><label class="field">Séries<input inputmode="numeric" data-input="ed" data-f="sets" value="' + d.sets + '"></label>' +
    '<label class="field">Reps min<input inputmode="numeric" data-input="ed" data-f="repMin" value="' + d.repMin + '"></label>' +
    '<label class="field">Reps max<input inputmode="numeric" data-input="ed" data-f="repMax" value="' + d.repMax + '"></label>' +
    '<label class="field">Repos (s)<input inputmode="numeric" data-input="ed" data-f="rest" value="' + d.rest + '"></label></div>' +
    '<label class="field">Muscles<input data-input="ed" data-f="muscles" value="' + esc(d.muscles) + '"></label>' +
    '<label class="field">Note (facultatif)<input data-input="ed" data-f="note" value="' + esc(d.note || '') + '"></label>' +
    '<h3>Alternatives (bouton « Machine prise »)</h3>';
  d.variants.slice(1).forEach((a, k) => {
    h += '<div class="alt-row"><input data-input="ed-alt" data-k="' + (k + 1) + '" data-f="name" value="' + esc(a.name) + '" placeholder="Nom">' +
      typeSel(a.type, 'data-input="ed-alt" data-k="' + (k + 1) + '" data-f="type"') +
      '<input inputmode="decimal" data-input="ed-alt" data-k="' + (k + 1) + '" data-f="step" value="' + fmtNum(a.step) + '" title="Palier">' +
      '<button class="icon-btn" data-act="alt-del" data-k="' + (k + 1) + '">✕</button></div>';
  });
  h += '<button class="btn small ghost" data-act="alt-add">+ alternative</button>' +
    '<p class="muted small">Type « Assisté » : on note l’assistance (elle baisse quand tu progresses). « Poids du corps » : lest facultatif. Repos 0 = superset (enchaîne avec l’exercice suivant).</p>' +
    '<div class="sheet-actions"><button class="btn ghost" data-act="close-sheet">Annuler</button><button class="btn good" data-act="save-ex">Enregistrer</button></div>';
  openSheet(h);
}
function saveEx() {
  const d = ui.editEx.data;
  d.variants = d.variants.filter((a, k) => k === 0 || a.name.trim());
  d.variants.forEach(a => { a.name = a.name.trim(); a.step = parseNum(a.step) > 0 ? parseNum(a.step) : 2.5; });
  if (!d.variants[0].name) { toast('Donne un nom à l’exercice.'); return; }
  d.sets = Math.max(1, Math.round(parseNum(d.sets)) || 3);
  d.repMin = Math.max(1, Math.round(parseNum(d.repMin)) || 8);
  d.repMax = Math.max(d.repMin, Math.round(parseNum(d.repMax)) || d.repMin);
  d.rest = Math.max(0, Math.round(parseNum(d.rest)) || 0);
  const list = S.program.sessions[ui.progSession].exercises;
  if (ui.editEx.idx >= 0) list[ui.editEx.idx] = d; else list.push(d);
  save(); closeSheet(); render(); toast('Programme enregistré');
}

/* =========================================================
   ACTIONS (délégation d'événements)
   ========================================================= */
const ACT = {
  'close-sheet': () => closeSheet(),
  credits: () => openSheet(creditsHtml() + '<div class="sheet-actions"><button class="btn" data-act="close-sheet">Fermer</button></div>'),
  'timer-add': () => Timer.add(30),
  'timer-sub': () => Timer.add(-15),
  'timer-stop': () => Timer.stop(),
  'pick-session': el => { ui.chosenSession = el.dataset.key; render(); },
  'start-workout': el => startWorkout(el.dataset.key),
  'done-set': el => validateSet(+el.dataset.i, +el.dataset.j),
  'undo-set': el => { const s = S.currentWorkout.exercises[+el.dataset.i].sets[+el.dataset.j]; s.done = false; save(); render(); },
  'add-set': el => { S.currentWorkout.exercises[+el.dataset.i].sets.push({ kg: '', reps: '', done: false }); save(); render(); },
  'del-set': el => {
    const e = S.currentWorkout.exercises[+el.dataset.i], last = e.sets[e.sets.length - 1];
    if (last.done && !confirm('Supprimer la dernière série (déjà validée) ?')) return;
    e.sets.pop(); save(); render();
  },
  'finish-workout': () => finishWorkout(),
  'abort-workout': () => { if (confirm('Abandonner la séance ? Rien ne sera enregistré.')) { S.currentWorkout = null; Timer.stop(); save(); render(); } },
  'gemini-review': async el => {
    const w = S.workouts.find(x => x.id === el.dataset.id); if (!w) return;
    const box = $('#ai-review'); el.disabled = true;
    box.innerHTML = '<p class="small"><span class="spin"></span> Gemini analyse ta séance…</p>';
    try { const txt = await Gemini.workoutReview(S, summaryText(w)); box.innerHTML = '<div class="ai-out">' + esc(txt.replace(/\*\*/g, '')) + '</div>'; }
    catch (e) { box.innerHTML = '<p class="small" style="color:var(--bad)">' + esc(e.message) + '</p>'; el.disabled = false; }
  },

  'day': el => { const n = addDays(ui.mealDate, +el.dataset.d); if (n <= todayKey()) { ui.mealDate = n; render(); } },
  'meal-photo': () => openPhotoSheet(),
  'meal-barcode': () => openBarcodeSheet(),
  'meal-foods': () => openFoodsSheet(),
  'meal-manual': () => openMealForm({}),
  'analyze-photo': el => analyzePhoto(el),
  'goto-settings': () => { closeSheet(); setTab('programme'); },
  'pick-food': el => showQty(FOODS[+el.dataset.idx]),
  'qty-set': el => { $('#qty-g').value = el.dataset.g; updateQty(); },
  'qty-ok': () => {
    const v = qtyValues();
    if (!v.g) { toast('Indique une quantité.'); return; }
    openMealForm({ name: ui.qtyFood.n + ' ' + fmtNum(v.g, 0) + ' g', k: v.k, p: v.p, c: v.c, f: v.f, source: ui.qtyFood.src || 'liste' });
  },
  'bc-lookup': () => { Scanner.stop(); onBarcode($('#bc-code').value); },
  'save-meal': () => saveMeal(),
  'edit-meal': el => { const m = S.meals.find(x => x.id === el.dataset.id); if (m) openMealForm(deepCopy(m)); },
  'del-meal': el => {
    if (!confirm('Supprimer ce repas ?')) return;
    S.meals = S.meals.filter(x => x.id !== el.dataset.id); save(); closeSheet(); render();
  },
  'add-snack': el => { const s = SNACKS.find(x => x.id === el.dataset.id); openMealForm({ name: s.name, k: s.k, p: s.p, c: s.c, f: s.f, source: 'suggestion' }); },
  'gemini-ideas': () => geminiIdeas(),

  'add-weight': () => {
    const kg = parseNum($('#w-kg').value), date = $('#w-date').value || todayKey();
    if (isNaN(kg) || kg < 30 || kg > 250) { toast('Indique ton poids en kg.'); return; }
    S.weights = S.weights.filter(w => w.date !== date); S.weights.push({ date, kg });
    save(); render(); toast('Pesée enregistrée : ' + fmtNum(kg, 1) + ' kg');
  },
  'del-weight': el => { if (confirm('Supprimer cette pesée ?')) { S.weights = S.weights.filter(w => w.date !== el.dataset.date); save(); render(); } },
  'chart-full': () => { ui.chartFull = !ui.chartFull; render(); },
  'apply-adjust': el => {
    const d = +el.dataset.delta;
    S.targets.kcal += d; S.targets.carb = Math.max(0, S.targets.carb + d / 4); S.lastAdjust = todayKey();
    save(); render(); toast('Nouvelle cible : ' + S.targets.kcal + ' kcal');
  },
  'hist-toggle': el => { ui.histOpen[el.dataset.id] = !ui.histOpen[el.dataset.id]; render(); },
  'del-workout': el => {
    if (!confirm('Supprimer définitivement cette séance de l’historique ?')) return;
    S.workouts = S.workouts.filter(w => w.id !== el.dataset.id);
    if (!S.workouts.length) S.firstWorkoutDate = null;
    else S.firstWorkoutDate = S.workouts.map(w => w.date).sort()[0];
    save(); render();
  },

  'prog-session': el => { ui.progSession = el.dataset.key; render(); },
  'edit-ex': el => openExEditor(+el.dataset.idx),
  'ex-up': el => moveEx(+el.dataset.idx, -1),
  'ex-down': el => moveEx(+el.dataset.idx, 1),
  'ex-del': el => {
    const list = S.program.sessions[ui.progSession].exercises, i = +el.dataset.idx;
    if (!confirm('Supprimer « ' + list[i].variants[0].name + ' » du programme ?')) return;
    list.splice(i, 1); save(); render();
  },
  'alt-add': () => { ui.editEx.data.variants.push(v('')); renderExEditor(); },
  'alt-del': el => { ui.editEx.data.variants.splice(+el.dataset.k, 1); renderExEditor(); },
  'save-ex': () => saveEx(),
  'save-targets': () => {
    const n = id => parseNum($('#' + id).value);
    const t = S.targets;
    const vals = { kcal: n('t-kcal'), prot: n('t-prot'), carb: n('t-carb'), fat: n('t-fat'), startWeight: n('t-start'), targetWeight: n('t-target'), months: n('t-months') };
    if (Object.values(vals).some(x => isNaN(x) || x <= 0)) { toast('Vérifie les valeurs (nombres positifs).'); return; }
    Object.assign(t, vals);
    t.startDate = $('#t-date').value || t.startDate;
    const miles = $('#t-miles').value.split(/[;,\s]+/).map(parseNum).filter(x => !isNaN(x) && x > 0);
    if (miles.length) t.milestones = miles;
    save(); render(); toast('Objectifs enregistrés');
  },
  'toggle-key': () => { const i = $('#g-key'); i.type = i.type === 'password' ? 'text' : 'password'; },
  'save-gemini': () => {
    S.settings.geminiKey = $('#g-key').value.trim(); S.settings.geminiModel = $('#g-model').value;
    save(); toast('Réglages Gemini enregistrés');
  },
  'list-models': async () => {
    const key = $('#g-key').value.trim(), stEl = $('#g-status');
    stEl.innerHTML = '<span class="spin"></span> Connexion à Gemini…';
    try {
      const list = await Gemini.listModels(key);
      S.settings.geminiKey = key; save();
      ui.models = list;
      const cur = $('#g-model').value;
      render();
      if (list.length && !list.includes(cur)) $('#g-model').value = list[0];
      $('#g-status').innerHTML = '✅ Clé valide. ' + list.length + ' modèles Flash trouvés. Choisis-en un puis « Enregistrer ».';
    } catch (e) { stEl.innerHTML = '<span style="color:var(--bad)">' + esc(e.message) + '</span>'; }
  },
  'export': () => {
    const blob = new Blob([Store.exportJSON(S)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = 'carnet-muscu-' + todayKey() + '.json';
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
    toast('Sauvegarde exportée');
  },
  'reset-program': () => {
    if (!confirm('Remplacer ton programme par le programme de départ ? Ton historique est conservé.')) return;
    S.program = buildDefaultProgram(); save(); render(); toast('Programme de départ restauré');
  },
  'reset-all': () => {
    if (!confirm('Tout effacer sur ce téléphone ? Exporte d’abord une sauvegarde si besoin.')) return;
    if (!confirm('Dernière confirmation : effacer toutes les données ?')) return;
    const key = S.settings.geminiKey, model = S.settings.geminiModel;
    S = defaultState(); S.settings.geminiKey = key; S.settings.geminiModel = model;
    Timer.stop(); save(); render(); toast('Données effacées');
  }
};

function moveEx(i, d) {
  const list = S.program.sessions[ui.progSession].exercises, j = i + d;
  if (j < 0 || j >= list.length) return;
  [list[i], list[j]] = [list[j], list[i]]; save(); render();
}

const INPUT = {
  'set-kg': el => { S.currentWorkout.exercises[+el.dataset.i].sets[+el.dataset.j].kg = el.value; save(); },
  'set-reps': el => { S.currentWorkout.exercises[+el.dataset.i].sets[+el.dataset.j].reps = el.value; save(); },
  'food-search': el => { $('#food-list').innerHTML = foodListHtml(el.value); },
  'qty': () => updateQty(),
  'targets': () => updateTargetCheck(),
  'ed': el => {
    const d = ui.editEx.data, f = el.dataset.f;
    if (['name', 'type', 'step'].includes(f)) d.variants[0][f] = el.value; else d[f] = el.value;
  },
  'ed-alt': el => { ui.editEx.data.variants[+el.dataset.k][el.dataset.f] = el.value; }
};

const CHANGE = {
  'supp': el => {
    const k = ui.mealDate;
    S.supplements[k] = Object.assign({}, supp(k), { [el.dataset.name]: el.checked });
    save(); render();
  },
  'photo': async el => {
    const file = el.files && el.files[0]; if (!file) return;
    try {
      ui.photoB64 = await imageFileToBase64(file);
      const img = $('#photo-prev'); img.src = 'data:image/jpeg;base64,' + ui.photoB64; img.hidden = false;
    } catch (e) { toast(e.message); }
  },
  'ex-chart': el => { ui.exChart = el.value; render(); },
  'import': el => {
    const file = el.files && el.files[0]; if (!file) return;
    const r = new FileReader();
    r.onload = () => {
      try {
        const ns = Store.parseImport(r.result);
        if (!confirm('Remplacer toutes les données de ce téléphone par cette sauvegarde (' + ns.workouts.length + ' séances, ' + ns.meals.length + ' repas, ' + ns.weights.length + ' pesées) ?')) return;
        ns.settings.geminiKey = S.settings.geminiKey || ns.settings.geminiKey;
        S = ns; save(); render(); toast('Sauvegarde importée');
      } catch (e) { alert('Import impossible : ' + e.message); }
    };
    r.readAsText(file);
    el.value = '';
  }
};

Object.assign(ACT, COURSES_ACT, SEANCE_ACT, MEAL_ACT, COACH_ACT);
Object.assign(INPUT, SEANCE_INPUT, MEAL_INPUT, COACH_INPUT);
Object.assign(CHANGE, COURSES_CHANGE, SEANCE_CHANGE);

document.addEventListener('click', e => {
  const tabBtn = e.target.closest('#tabs button');
  if (tabBtn) { setTab(tabBtn.dataset.tab); return; }
  if (e.target.id === 'backdrop') { closeSheet(); return; }
  const el = e.target.closest('[data-act]');
  if (el && !el.disabled && ACT[el.dataset.act]) ACT[el.dataset.act](el, e);
});
document.addEventListener('input', e => {
  const el = e.target.closest('[data-input]');
  if (el && INPUT[el.dataset.input]) INPUT[el.dataset.input](el, e);
  if (e.target.closest('#mf-p, #mf-c, #mf-f')) updateMealCheck();
});
document.addEventListener('change', e => {
  const el = e.target.closest('[data-change]');
  if (el && CHANGE[el.dataset.change]) CHANGE[el.dataset.change](el, e);
});

/* ---------- Démarrage ---------- */
function updateNet() { $('#net').hidden = navigator.onLine; }
window.addEventListener('online', updateNet);
window.addEventListener('offline', updateNet);
setInterval(() => {
  const el = $('#elapsed'); if (el && S.currentWorkout) el.textContent = elapsedText(S.currentWorkout.startedAt);
}, 1000);
let resizeT;
window.addEventListener('resize', () => { clearTimeout(resizeT); resizeT = setTimeout(() => { if (ui.tab === 'progres') { drawWeightChart(); drawExChart(); } }, 200); });
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible') {
    if (Timer.iv) Timer.tick();
    if (!$('#backdrop').hidden) return;
    if (ui.tab !== 'seance') render();
  }
});

updateNet();
render();
Timer.resume();
/* Mise à jour automatique : dès qu'une nouvelle version est en ligne, l'appli se recharge toute seule. */
if ('serviceWorker' in navigator && location.protocol !== 'file:') {
  const hadController = !!navigator.serviceWorker.controller;
  let reloading = false;
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (!hadController || reloading || S.currentWorkout && Timer.iv) return; // pas pendant un repos en cours
    reloading = true; location.reload();
  });
  navigator.serviceWorker.register('sw.js').then(reg => {
    const check = () => reg.update().catch(() => {});
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') check(); });
    setInterval(check, 30 * 60000);
  }).catch(e => console.warn('SW', e));
}
if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
