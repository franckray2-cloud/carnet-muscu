/* Séance : fiche exercice (photos, muscles, conseils), alternatives, disques, ressenti. */
'use strict';

/* ---------- Fiche d'un exercice : un vrai coach ---------- */
function eqBadge(name) { const q = ExLib.eq(name); return '<span class="eq-badge eq-' + q + '">' + EQ_ICONS[q] + ' ' + EQ_LABELS[q] + '</span>'; }
function stretchTag(name) { return ExLib.stretch(name) >= 2 ? '<span class="tag stretch">🧲 étire bien le muscle</span>' : ''; }

function exInfoHtml(name, def) {
  const info = ExLib.info(name, def), G = info.guide;
  let h = '<h2>' + esc(name) + '</h2><div class="badges">' + eqBadge(name) + stretchTag(name) + '</div>';
  if (info.group) h += '<p class="muted small">' + esc(info.group.label) + (info.compound ? ' · gros exercice (repos 2 min 30 à 3 min)' : ' · exercice d’isolation (repos 1 min 30)') + '</p>';
  h += '<div class="exinfo-map">' + bodyMapSvg(info.prim, info.sec, 190) +
    '<div class="small">' + (info.prim.length ? musclesText(info) : '<span class="muted">Muscles non renseignés.</span>') +
    '<div class="legend" style="margin-top:6px"><span><i style="background:var(--mp)"></i>principal</span><span><i style="background:var(--ms)"></i>secondaire</span></div></div></div>';
  if (G) {
    h += '<div class="guide">' + (G.mu ? '<h3>💪 Ce qui travaille</h3><p class="small">' + esc(G.mu) + '</p>' : '') +
      '<h3>⚙️ Réglages</h3><p class="small">' + esc(G.r) + '</p>' +
      '<h3>🧍 Placement</h3><p class="small">' + esc(G.pl) + '</p>' +
      (G.arms ? '<h3>🦾 Coudes et bras</h3><p class="small">' + esc(G.arms) + '</p>' : '') +
      '<h3>▶️ Le mouvement</h3><ol class="tips">' + G.mv.map(t => '<li>' + esc(t) + '</li>').join('') + '</ol>' +
      (G.sense ? '<div class="sense small">✅ ' + esc(G.sense) + '</div>' : '') +
      (G.wrong && G.wrong.length ? '<h3>🩹 Si ça tire ailleurs</h3><ul class="errs">' + G.wrong.map(x => '<li><span class="bad-t">Ça tire dans : ' + esc(x[0]) + '</span><br>Cause probable : ' + esc(x[1]) + '<br><span class="ok-t">→ corrige : ' + esc(x[2]) + '</span></li>').join('') + '</ul>' : '') +
      (G.er && G.er.length ? '<h3>⚠️ Erreurs fréquentes</h3><ul class="errs">' + G.er.map(x => '<li><span class="bad-t">✗ ' + esc(x[0]) + '</span><br><span class="ok-t">✓ ' + esc(x[1]) + '</span></li>').join('') + '</ul>' : '') + '</div>';
  } else if (info.tips.length) h += '<h3>Bien l’exécuter</h3><ul class="tips">' + info.tips.map(t => '<li>' + esc(t) + '</li>').join('') + '</ul>';
  if (info.imgs.length) {
    h += '<div class="ex-photos">' + info.imgs.map((u, k) =>
      '<figure><img src="' + u + '" alt="" loading="lazy" onerror="this.parentNode.classList.add(\'noimg\')"><figcaption>' + (k ? 'Arrivée' : 'Départ') + '</figcaption></figure>').join('') + '</div>' +
      '<p class="muted small" style="margin-top:2px">Photos d’illustration (base libre « free-exercise-db ») : la machine de ta salle peut être un peu différente.</p>';
  }
  h += exVideoHtml(name);
  const range = def ? def.repMin + '-' + def.repMax : null;
  h += '<h3>🎯 Dans ton programme</h3><ul class="tips">' +
    (range ? '<li>' + (def.sets || 3) + ' séries de ' + range + ' reps, repos ' + fmtRest(def.rest) + '. Quand tu fais ' + def.repMax + ' reps sur toutes les séries, l’appli te dit de monter.</li>' : '') +
    '<li>' + esc(Coach.effort(S, name, def)) + '</li><li>Descente contrôlée (2 secondes), montée franche. La technique ne casse jamais.</li></ul>';
  h += '<a class="btn ghost block" href="' + ExLib.ytUrl(name) + '" target="_blank" rel="noopener">🔎 Chercher d’autres vidéos (YouTube)</a>';
  const hist = Coach.history(S, name);
  if (hist.length) {
    const best = hist.reduce((b, x) => { const m = Coach.metric(x.sets, x.type); return m > b.m ? { m, x } : b; }, { m: -1, x: null });
    h += '<p class="small">Déjà fait ' + hist.length + ' fois · dernière : ' + esc(setsText(hist[0].sets, hist[0].type)) + (hist[0].type === 'weight' ? ' · record (1RM estimé) : <b>' + fmtNum(best.m, 1) + ' kg</b>' : '') + '</p>';
  }
  return h;
}
/* Vidéo de la fiche : lecteur YouTube intégré (youtube-nocookie). Hors connexion : message clair. */
function exVideoHtml(name) {
  const v = typeof EX_VIDEOS !== 'undefined' ? EX_VIDEOS[name] : null;
  if (!v) return '';
  const head = '<h3>🎬 La vidéo</h3>';
  if (!navigator.onLine) return head + '<div class="video-off small">📴 Tu es hors connexion : la vidéo s’affichera quand tu auras internet. Les photos et la fiche marchent sans réseau.</div>';
  return head + '<div class="video-box"><iframe src="https://www.youtube-nocookie.com/embed/' + encodeURIComponent(v.id) + '?rel=0&playsinline=1" title="' + esc(v.t) + '" loading="lazy" allow="encrypted-media; picture-in-picture; fullscreen" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe></div>' +
    '<p class="muted small" style="margin-top:2px">' + esc(v.ch) + ' · « ' + esc(v.t) + ' » (en anglais, regarde surtout les gestes).</p>';
}
function openExInfo(name, def) {
  openSheet(exInfoHtml(name, def) + '<div class="sheet-actions"><button class="btn" data-act="close-sheet">Fermer</button></div>');
}

/* ---------- Alternatives rangées par matériel (celles qui étirent le mieux en premier) ---------- */
const EQ_ORDER = ['machine', 'poulie', 'halteres', 'barre', 'pdc'];
function groupedAlternatives(def, current) {
  const names = ExLib.alternatives(def).filter(n => n !== current);
  const groups = {};
  names.forEach(n => { const q = ExLib.eq(n); (groups[q] = groups[q] || []).push(n); });
  const keys = Object.keys(groups);
  keys.forEach(q => groups[q].sort((a, b) => ExLib.stretch(b) - ExLib.stretch(a) || names.indexOf(a) - names.indexOf(b)));
  keys.sort((a, b) => ExLib.stretch(groups[b][0]) - ExLib.stretch(groups[a][0]) || EQ_ORDER.indexOf(a) - EQ_ORDER.indexOf(b));
  return keys.map(q => ({ eq: q, names: groups[q] }));
}
function altItemHtml(n, def, i, on) {
  const info = ExLib.info(n, def), last = Coach.history(S, n)[0];
  return '<div class="alt-item' + (on ? ' on' : '') + '">' +
    (info.imgs.length ? '<img src="' + info.imgs[1] + '" alt="" loading="lazy" onerror="this.style.visibility=\'hidden\'">' : '<div class="noimg-box">' + EQ_ICONS[info.eq] + '</div>') +
    '<div class="grow"><b>' + esc(n) + '</b>' + (on ? ' <span class="tag">actuel</span>' : '') + (ExLib.stretch(n) >= 2 ? ' <span class="tag stretch">🧲 étire</span>' : '') +
    '<div class="muted small">' + (last ? 'dernière fois : ' + esc(setsText(last.sets, last.type)) : 'jamais fait') + '</div>' +
    (on ? '' : '<div class="row" style="margin-top:6px;gap:6px"><button class="btn small" data-act="pick-alt" data-i="' + i + '" data-name="' + esc(n) + '">Aujourd’hui</button>' +
      '<button class="btn small ghost" data-act="pick-alt" data-i="' + i + '" data-name="' + esc(n) + '" data-forever="1">Pour toujours</button>' +
      '<button class="btn small ghost" data-act="ex-info" data-name="' + esc(n) + '">ⓘ</button></div>') + '</div></div>';
}
function openSwapSheet(i) {
  const e = S.currentWorkout.exercises[i];
  const cur = e.def.variants[e.vi].name;
  let h = '<h2>Changer d’exercice</h2><p class="muted small" style="margin-top:-6px">Même muscle, même mouvement, rangé par matériel. 🧲 = étire bien le muscle sous charge (meilleur pour la masse). Chaque exercice garde son propre historique.</p>';
  h += altItemHtml(cur, e.def, i, true);
  groupedAlternatives(e.def, cur).forEach(g => {
    h += '<h3 class="eq-head">' + EQ_ICONS[g.eq] + ' ' + EQ_LABELS[g.eq] + '</h3>' + g.names.map(n => altItemHtml(n, e.def, i, false)).join('');
  });
  h += '<p class="muted small">« Pour toujours » remplace l’exercice dans ton programme (l’ancien reste en alternative).</p>' +
    '<div class="sheet-actions"><button class="btn ghost" data-act="close-sheet">Fermer</button></div>';
  openSheet(h);
}

function programListFor(cw) {
  if (cw.version === 'B' && S.program.b && S.program.b[cw.sessionKey]) return S.program.b[cw.sessionKey];
  const sess = S.program.sessions[cw.sessionKey]; return sess ? sess.exercises : null;
}
function pickAlt(i, name, forever) {
  const cw = S.currentWorkout, e = cw.exercises[i];
  if (e.sets.some(s => s.done) && !confirm('Changer d’exercice ? Les séries déjà validées pour celui-ci seront effacées.')) return;
  let idx = e.def.variants.findIndex(x => x.name === name);
  if (idx < 0) { e.def.variants.push(lv(name)); idx = e.def.variants.length - 1; }
  e.vi = idx;
  e.sets = e.sets.map(() => ({ kg: '', reps: '', done: false }));
  if (forever) {
    const list = programListFor(cw);
    const pe = list && list.find(x => x.id === e.def.id);
    if (pe) {
      const chosen = e.def.variants[idx];
      pe.variants = [deepCopy(chosen)].concat(pe.variants.filter(x => x.name !== name));
      e.def.variants = deepCopy(pe.variants); e.vi = 0;
    }
  }
  save(); closeSheet(); render();
  toast((forever ? 'Programme modifié : ' : 'Aujourd’hui : ') + name);
}

/* ---------- Vérification d'une série avant de l'enregistrer ---------- */
function setIssues(e, j, load, reps) {
  const d = e.def, vr = d.variants[e.vi], step = vr.step || 2.5, out = [];
  const hist = Coach.history(S, vr.name), L = hist[0] ? Coach.workingLoad(hist[0].sets, vr.type) : null;
  if (vr.type === 'weight' && load === 0) out.push({ msg: 'Charge à 0 kg sur un exercice avec poids : tu as oublié de la noter ?' });
  else if (vr.type !== 'bodyweight' && L > 0 && load > 0 && Math.abs(load - L) / L > 0.3) {
    out.push({ msg: load >= L * 5 ? fmtNum(load) + ' kg alors que tu étais à ' + fmtNum(L) + ' kg : un zéro en trop ? (faute de frappe)'
      : fmtNum(load) + ' kg, c’est très différent de la dernière fois (' + fmtNum(L) + ' kg, plus de 30 % d’écart) : c’est voulu ?' });
  } else if (!L && vr.type === 'weight' && load > (/presse|hack/i.test(vr.name) ? 400 : 200)) {
    out.push({ msg: fmtNum(load) + ' kg, ça paraît énorme pour cet exercice : faute de frappe ?' });
  }
  const lighter = vr.type === 'assisted' ? Coach.roundStep(load + step, step) : Math.max(0, Coach.roundStep(Math.min(load * 0.9, load - step), step));
  const heavier = vr.type === 'assisted' ? Math.max(0, Coach.roundStep(load - step, step)) : Coach.roundStep(load + step, step);
  if (reps >= d.repMax + 3) out.push({ msg: reps + ' reps alors que la fourchette est ' + d.repMin + '-' + d.repMax + ' : la charge est trop légère. Monte dès la série suivante.', next: heavier });
  else if (reps <= Math.max(3, d.repMin - 3)) out.push({ msg: 'Seulement ' + reps + ' rep' + (reps > 1 ? 's' : '') + ' pour une fourchette ' + d.repMin + '-' + d.repMax + ' : c’est trop lourd. Allège la série suivante.', next: lighter });
  for (let k = j - 1; k >= 0; k--) {
    const p = e.sets[k];
    if (!p.done) continue;
    if (p.load === load && (p.repsN - reps >= 3 || reps <= p.repsN * 0.7)) out.push({ msg: 'Grosse chute de reps (' + p.repsN + ' → ' + reps + ') à la même charge : repos trop court ou charge trop lourde ? Prends ton repos complet.' });
    break;
  }
  return out;
}
function openCheckSheet(i, j, load, reps, issues) {
  const next = (issues.find(x => x.next != null) || {}).next;
  ui.check = { i, j, load, reps, next };
  const vr = S.currentWorkout.exercises[i].def.variants[S.currentWorkout.exercises[i].vi];
  openSheet('<h2>🤔 On vérifie ?</h2><p class="small muted" style="margin-top:-6px">Série ' + (j + 1) + ' · ' + esc(vr.name) + ' · ' + fmtNum(load) + ' ' + loadUnit(vr.type) + ' × ' + reps + '</p>' +
    issues.map(x => '<div class="banner warn">' + esc(x.msg) + '</div>').join('') +
    '<div class="check-actions">' +
    (next != null && S.currentWorkout.exercises[i].sets[j + 1] ? '<button class="btn big block good" data-act="check-ok" data-next="1">Oui c’est bon, et ' + fmtNum(next) + ' kg à la série suivante</button>' : '') +
    '<button class="btn big block' + (next != null ? ' ghost' : ' good') + '" data-act="check-ok">Oui c’est bon</button>' +
    '<button class="btn big block ghost" data-act="check-fix">Corriger</button></div>');
}

/* ---------- Salle bondée : matériel qui se libère facilement (haltères, poulies) ---------- */
function crowdAlt(def) {
  const cur = def.variants[0].name;
  if (['halteres', 'poulie'].includes(ExLib.eq(cur))) return null;
  const c = ExLib.alternatives(def).filter(n => n !== cur && ['halteres', 'poulie'].includes(ExLib.eq(n)));
  c.sort((a, b) => ExLib.stretch(b) - ExLib.stretch(a) || c.indexOf(a) - c.indexOf(b));
  return c[0] || null;
}
function openCrowdSheet(key) {
  const list = sessionExercises(key);
  ui.crowd = { key, picks: {} };
  let h = '<h2>👥 Salle bondée</h2><p class="small muted" style="margin-top:-6px">Pour chaque exercice, une version avec du matériel qui se libère vite (haltères, poulies). Décoche ce que tu veux garder tel quel. Tes charges restent rangées par exercice réel.</p>';
  list.forEach((e, i) => {
    const cur = e.variants[0].name, alt = crowdAlt(e);
    if (alt) ui.crowd.picks[i] = alt;
    h += '<label class="crowd-row' + (alt ? '' : ' same') + '">' + (alt ? '<input type="checkbox" data-change="crowd-pick" data-i="' + i + '" checked>' : '<span class="crowd-ok">✓</span>') +
      '<span class="grow"><span class="muted small">' + esc(cur) + '</span><br><b>' + (alt ? '→ ' + esc(alt) + ' ' : 'déjà facile à trouver') + '</b>' + (alt ? ' <span class="muted small">' + EQ_LABELS[ExLib.eq(alt)] + '</span>' : '') + '</span></label>';
  });
  h += '<div class="sheet-actions"><button class="btn ghost" data-act="close-sheet">Annuler</button><button class="btn good" data-act="crowd-start">Commencer</button></div>';
  openSheet(h);
}

/* ---------- Version B : « Envie de changer » ---------- */
function openVersionB(key) {
  const sess = S.program.sessions[key], list = sessionExercises(key, 'B');
  const last2 = S.workouts.filter(w => w.sessionKey === key).sort((a, b) => (a.endedAt > b.endedAt ? -1 : 1)).slice(0, 2);
  const tooOften = last2.some(w => w.version === 'B');
  let h = '<h2>🔀 ' + esc(sess.name) + ' : version B</h2><p class="small muted" style="margin-top:-6px">Mêmes muscles, autres exercices. Pour changer de temps en temps.</p>';
  if (tooOften) h += '<div class="banner warn">Attention : tu as déjà fait la version B récemment. Tu progresses en <b>répétant les mêmes exercices</b> pour pouvoir ajouter des reps ou des kilos d’une fois sur l’autre. Garde la version B pour une fois sur trois au maximum.</div>';
  h += list.map((e, i) => '<div class="list-item"><div class="main" data-act="ex-info" data-name="' + esc(e.variants[0].name) + '"><div class="t">' + (i + 1) + '. ' + esc(e.variants[0].name) + ' <span class="muted small">ⓘ</span></div>' +
    '<div class="s">' + e.sets + ' × ' + e.repMin + '-' + e.repMax + ' · ' + fmtRest(e.rest) + ' · ' + EQ_LABELS[ExLib.eq(e.variants[0].name)] + '</div></div></div>').join('');
  h += '<div class="sheet-actions"><button class="btn ghost" data-act="close-sheet">Annuler</button><button class="btn good" data-act="start-b" data-key="' + key + '">Commencer la version B</button></div>';
  openSheet(h);
}

/* ---------- Calcul des disques ---------- */
const PLATES = [25, 20, 15, 10, 5, 2.5, 1.25];
function platesFor(total, bar) {
  let side = (total - bar) / 2;
  if (side < 0) return null;
  const out = [];
  PLATES.forEach(p => { while (side >= p - 1e-9) { out.push(p); side -= p; } });
  return { plates: out, rest: Math.round(side * 2 * 100) / 100 };
}
function platesHtml() {
  const kg = parseNum($('#pl-kg') ? $('#pl-kg').value : ui.platesKg), bar = parseNum($('#pl-bar') ? $('#pl-bar').value : S.settings.barKg || 20);
  if (isNaN(kg) || isNaN(bar)) return '<p class="muted small">Indique la charge totale.</p>';
  const r = platesFor(kg, bar);
  if (!r) return '<p class="small">La charge est plus légère que la barre seule (' + fmtNum(bar) + ' kg).</p>';
  if (!r.plates.length) return '<p class="small">Barre seule.</p>';
  return '<p class="small" style="margin:6px 0">De <b>chaque côté</b> :</p><div class="plates">' +
    r.plates.map(p => '<span class="plate p' + String(p).replace('.', '_') + '">' + fmtNum(p) + '</span>').join('') + '</div>' +
    (r.rest ? '<p class="small muted">Impossible pile avec ces disques : il manque ' + fmtNum(r.rest) + ' kg.</p>' : '');
}
function openPlates(i) {
  const e = S.currentWorkout.exercises[i], vr = e.def.variants[e.vi];
  const filled = e.sets.find(s => !s.done && s.kg !== '');
  ui.platesKg = filled ? filled.kg : String(defaultLoad(e, e.sets.findIndex(s => !s.done)) || '');
  const smith = /smith/i.test(vr.name);
  openSheet('<h2>Disques à mettre</h2>' +
    '<div class="grid2"><label class="field">Charge totale (kg)<input id="pl-kg" inputmode="decimal" data-input="plates" value="' + esc(String(ui.platesKg).replace('.', ',')) + '"></label>' +
    '<label class="field">Poids de la barre (kg)<input id="pl-bar" inputmode="decimal" data-input="plates" value="' + fmtNum(smith ? (S.settings.smithKg != null ? S.settings.smithKg : 10) : (S.settings.barKg || 20)) + '"></label></div>' +
    '<div id="pl-out">' + '</div>' +
    '<p class="muted small">Barre olympique = 20 kg. Barre EZ ≈ 7-10 kg. Barre de Smith : souvent allégée (5 à 15 kg), regarde l’étiquette sur la machine.</p>' +
    '<div class="sheet-actions"><button class="btn" data-act="close-sheet">Fermer</button></div>');
  $('#pl-out').innerHTML = platesHtml();
}

const SEANCE_ACT = {
  'ex-info': el => {
    const name = el.dataset.name;
    let def = null;
    if (S.currentWorkout) { const e = S.currentWorkout.exercises.find(x => x.def.variants.some(vv => vv.name === name)); if (e) def = e.def; }
    if (!def) {
      const all = Object.values(S.program.sessions).flatMap(x => x.exercises).concat(Object.values(S.program.b || {}).flat());
      def = all.find(x => x.variants[0].name === name) || all.find(x => x.variants.some(vv => vv.name === name)) || null;
    }
    openExInfo(name, def);
  },
  'swap': el => openSwapSheet(+el.dataset.i),
  'pick-alt': el => pickAlt(+el.dataset.i, el.dataset.name, !!el.dataset.forever),
  'set-rir': el => {
    const i = +el.dataset.i, j = +el.dataset.j, e = S.currentWorkout.exercises[i], s = e.sets[j], r = +el.dataset.r;
    if (s.rir === r) { s.rir = undefined; save(); render(); return; }
    if (r === 3 && s.repsN < e.def.repMin) {
      ui.rirCheck = { i, j, r };
      openSheet('<h2>🤔 On vérifie ?</h2><div class="banner warn">Tu as noté 3 reps ou plus en réserve, mais tu n’as fait que ' + s.repsN + ' reps (minimum ' + e.def.repMin + '). C’est contradictoire : soit la charge était trop lourde (alors 0 ou 1 en réserve), soit tu pouvais continuer.</div>' +
        '<div class="check-actions"><button class="btn big block good" data-act="rir-ok">Oui c’est bon (je me suis arrêté tôt)</button><button class="btn big block ghost" data-act="close-sheet">Corriger</button></div>');
      return;
    }
    s.rir = r; save(); render();
  },
  'rir-ok': () => { const c = ui.rirCheck; if (c) { S.currentWorkout.exercises[c.i].sets[c.j].rir = c.r; save(); } closeSheet(); render(); },
  'check-ok': el => {
    const c = ui.check; if (!c || !S.currentWorkout) { closeSheet(); return; }
    closeSheet();
    if (el.dataset.next && c.next != null) {
      const nx = S.currentWorkout.exercises[c.i].sets[c.j + 1];
      if (nx && !nx.done) nx.kg = String(c.next).replace('.', ',');
    }
    commitSet(c.i, c.j, c.load, c.reps);
  },
  'check-fix': () => {
    const c = ui.check; closeSheet();
    if (c) { const inp = document.querySelector('[data-input="set-kg"][data-i="' + c.i + '"][data-j="' + c.j + '"]'); if (inp) { inp.focus(); inp.select && inp.select(); } }
  },
  'crowd': el => openCrowdSheet(el.dataset.key),
  'crowd-start': () => { const c = ui.crowd; closeSheet(); startWorkout(c.key, { picks: c.picks }); },
  'version-b': el => openVersionB(el.dataset.key),
  'start-b': el => { closeSheet(); startWorkout(el.dataset.key, { version: 'B' }); },
  'plates': el => openPlates(+el.dataset.i)
};
const SEANCE_INPUT = {
  'plates': () => { $('#pl-out').innerHTML = platesHtml(); }
};
const SEANCE_CHANGE = {
  'crowd-pick': el => {
    const i = +el.dataset.i, e = sessionExercises(ui.crowd.key)[i];
    if (el.checked) ui.crowd.picks[i] = crowdAlt(e); else delete ui.crowd.picks[i];
  }
};
