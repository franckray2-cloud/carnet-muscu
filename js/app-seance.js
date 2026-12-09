/* Séance : fiche exercice (photos, muscles, conseils), alternatives, disques, ressenti. */
'use strict';

/* ---------- Fiche d'un exercice ---------- */
function exInfoHtml(name, def) {
  const info = ExLib.info(name, def);
  let h = '<h2>' + esc(name) + '</h2>';
  if (info.group) h += '<p class="muted small" style="margin-top:-6px">' + esc(info.group.label) + (info.compound ? ' · gros exercice (repos 3 min 30)' : ' · exercice d’isolation (repos 2 min 30)') + '</p>';
  h += '<div class="exinfo-map">' + bodyMapSvg(info.prim, info.sec, 190) +
    '<div class="small">' + (info.prim.length ? musclesText(info) : '<span class="muted">Muscles non renseignés.</span>') +
    '<div class="legend" style="margin-top:6px"><span><i style="background:var(--mp)"></i>principal</span><span><i style="background:var(--ms)"></i>secondaire</span></div></div></div>';
  if (info.imgs.length) {
    h += '<div class="ex-photos">' + info.imgs.map((u, k) =>
      '<figure><img src="' + u + '" alt="" loading="lazy" onerror="this.parentNode.classList.add(\'noimg\')"><figcaption>' + (k ? 'Arrivée' : 'Départ') + '</figcaption></figure>').join('') + '</div>' +
      '<p class="muted small" style="margin-top:2px">Photos d’illustration (base libre « free-exercise-db ») : la machine de ta salle peut être un peu différente. Elles demandent internet la première fois.</p>';
  }
  if (info.tips.length) h += '<h3>Bien l’exécuter</h3><ul class="tips">' + info.tips.map(t => '<li>' + esc(t) + '</li>').join('') + '</ul>';
  h += '<h3>Pour ta méthode (3 × 6-10 lourd)</h3><ul class="tips"><li>Choisis une charge où tu fais au moins 6 reps propres. Quand tu fais 10 reps sur les 3 séries, monte la charge.</li>' +
    '<li>Descente contrôlée (2 secondes), montée explosive.</li><li>La dernière rep doit être dure, mais la technique ne casse jamais.</li></ul>';
  h += '<a class="btn ghost block" href="' + ExLib.ytUrl(name) + '" target="_blank" rel="noopener">▶️ Voir des vidéos d’exécution (YouTube)</a>';
  const hist = Coach.history(S, name);
  if (hist.length) {
    const best = hist.reduce((b, x) => { const m = Coach.metric(x.sets, x.type); return m > b.m ? { m, x } : b; }, { m: -1, x: null });
    h += '<p class="small">Déjà fait ' + hist.length + ' fois · dernière : ' + esc(setsText(hist[0].sets, hist[0].type)) + (hist[0].type === 'weight' ? ' · record (1RM estimé) : <b>' + fmtNum(best.m, 1) + ' kg</b>' : '') + '</p>';
  }
  return h;
}
function openExInfo(name, def) {
  openSheet(exInfoHtml(name, def) + '<div class="sheet-actions"><button class="btn" data-act="close-sheet">Fermer</button></div>');
}

/* ---------- Changer d'exercice ---------- */
function openSwapSheet(i) {
  const e = S.currentWorkout.exercises[i];
  const cur = e.def.variants[e.vi].name;
  const names = ExLib.alternatives(e.def);
  let h = '<h2>Changer d’exercice</h2><p class="muted small" style="margin-top:-6px">Même muscle, même mouvement. Chaque variante garde son propre historique de charges.</p>';
  names.forEach(n => {
    const info = ExLib.info(n, e.def), last = Coach.history(S, n)[0];
    const on = n === cur;
    h += '<div class="alt-item' + (on ? ' on' : '') + '">' +
      (info.imgs.length ? '<img src="' + info.imgs[1] + '" alt="" loading="lazy" onerror="this.style.visibility=\'hidden\'">' : '<div class="noimg-box">🏋️</div>') +
      '<div class="grow"><b>' + esc(n) + '</b>' + (on ? ' <span class="tag">actuel</span>' : '') +
      '<div class="muted small">' + (last ? 'dernière fois : ' + esc(setsText(last.sets, last.type)) : 'jamais fait') + '</div>' +
      (on ? '' : '<div class="row" style="margin-top:6px;gap:6px"><button class="btn small" data-act="pick-alt" data-i="' + i + '" data-name="' + esc(n) + '">Aujourd’hui</button>' +
        '<button class="btn small ghost" data-act="pick-alt" data-i="' + i + '" data-name="' + esc(n) + '" data-forever="1">Pour toujours</button>' +
        '<button class="btn small ghost" data-act="ex-info" data-name="' + esc(n) + '">ⓘ</button></div>') + '</div></div>';
  });
  h += '<p class="muted small">« Pour toujours » remplace l’exercice dans ton programme (l’ancien reste en alternative).</p>' +
    '<div class="sheet-actions"><button class="btn ghost" data-act="close-sheet">Fermer</button></div>';
  openSheet(h);
}

function pickAlt(i, name, forever) {
  const cw = S.currentWorkout, e = cw.exercises[i];
  if (e.sets.some(s => s.done) && !confirm('Changer d’exercice ? Les séries déjà validées pour celui-ci seront effacées.')) return;
  let idx = e.def.variants.findIndex(x => x.name === name);
  if (idx < 0) {
    const lib = ExLib.get(name);
    e.def.variants.push(v(name, lib ? lib.type : 'weight', lib ? lib.step : 2.5));
    idx = e.def.variants.length - 1;
  }
  e.vi = idx;
  e.sets = e.sets.map(() => ({ kg: '', reps: '', done: false }));
  if (forever) {
    const sess = S.program.sessions[cw.sessionKey];
    const pe = sess && sess.exercises.find(x => x.id === e.def.id);
    if (pe) {
      const chosen = e.def.variants[idx];
      pe.variants = [deepCopy(chosen)].concat(pe.variants.filter(x => x.name !== name));
      e.def.variants = deepCopy(pe.variants); e.vi = 0;
    }
  }
  save(); closeSheet(); render();
  toast((forever ? 'Programme modifié : ' : 'Aujourd’hui : ') + name);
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
    openExInfo(name, def);
  },
  'swap': el => openSwapSheet(+el.dataset.i),
  'pick-alt': el => pickAlt(+el.dataset.i, el.dataset.name, !!el.dataset.forever),
  'set-rir': el => {
    const s = S.currentWorkout.exercises[+el.dataset.i].sets[+el.dataset.j], r = +el.dataset.r;
    s.rir = s.rir === r ? undefined : r; save(); render();
  },
  'plates': el => openPlates(+el.dataset.i)
};
const SEANCE_INPUT = {
  'plates': () => { $('#pl-out').innerHTML = platesHtml(); }
};
