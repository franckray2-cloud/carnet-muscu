/* Repas : photo avec questions, détail par aliment, compléments (créatine, whey, gainer), rappel calories. */
'use strict';

/* ---------- Photo : analyse → questions → validation ---------- */
async function analyzePhotoQA(btn) {
  const desc = $('#photo-desc').value.trim();
  if (!ui.photoB64 && !desc) { toast('Ajoute une photo ou une description.'); return; }
  btn.disabled = true;
  ui.mealQA = { desc, answers: [], round: 0 };
  $('#photo-status').innerHTML = '<span class="spin"></span> Gemini regarde ton assiette…';
  try {
    const r = await Gemini.analyzeMealQA(S, ui.photoB64, desc, [], false);
    handleMealResult(r);
  } catch (e) {
    $('#photo-status').innerHTML = '<span style="color:var(--bad)">' + esc(e.message) + '</span>';
    btn.disabled = false;
  }
}

function handleMealResult(r) {
  ui.mealQA.last = r;
  const qs = (r.questions || []).filter(q => q && q.question);
  if (qs.length && ui.mealQA.round < 2) { openMealQuestions(r, qs); return; }
  openMealForm(mealFromResult(r));
}

function mealFromResult(r) {
  const items = (r.aliments || []).map(a => ({ n: a.nom, g: Math.round(+a.grammes || 0), k: +a.kcal || 0, p: +a.proteines || 0, c: +a.glucides || 0, f: +a.lipides || 0 }));
  items.forEach(it => { it.g0 = it.g; it.k0 = it.k; it.p0 = it.p; it.c0 = it.c; it.f0 = it.f; });
  const tot = items.reduce((t, x) => ({ k: t.k + x.k, p: t.p + x.p, c: t.c + x.c, f: t.f + x.f }), { k: 0, p: 0, c: 0, f: 0 });
  const conf = Math.round(+r.confiance || 0);
  return {
    name: r.nom, k: tot.k, p: tot.p, c: tot.c, f: tot.f, items, source: 'gemini',
    advice: (r.explication ? r.explication + ' ' : '') + (conf ? '(confiance ' + conf + ' %) ' : '') + (r.conseil || '')
  };
}

function openMealQuestions(r, qs) {
  ui.mealQA.qs = qs; ui.mealQA.sel = {};
  const tot = (r.aliments || []).reduce((a, x) => a + (+x.kcal || 0), 0);
  let h = '<h2>Gemini a quelques questions</h2>' +
    '<p class="small muted" style="margin-top:-6px">Première estimation : ≈ ' + fmtNum(tot, 0) + ' kcal' + (r.confiance ? ' (confiance ' + Math.round(r.confiance) + ' %)' : '') + '. Réponds pour qu’il soit plus précis.</p>';
  if (r.explication) h += '<div class="banner info">👀 ' + esc(r.explication) + '</div>';
  qs.forEach((q, k) => {
    h += '<div class="qa"><b>' + esc(q.question) + '</b><div class="chips">' +
      (q.choix || []).map((c, j) => '<button class="btn small ghost" data-act="qa-pick" data-k="' + k + '" data-j="' + j + '">' + esc(c) + '</button>').join('') +
      '<button class="btn small ghost" data-act="qa-pick" data-k="' + k + '" data-j="-1">Je ne sais pas</button></div></div>';
  });
  h += '<label class="field">Autre précision (facultatif)<textarea id="qa-free" placeholder="ex. il y avait aussi une sauce au fromage, j’ai tout mangé sauf le pain"></textarea></label>' +
    '<div id="qa-status" class="small"></div>' +
    '<div class="sheet-actions"><button class="btn ghost" data-act="qa-skip">Valider sans répondre</button><button class="btn" data-act="qa-send">Recalculer</button></div>';
  openSheet(h);
}

async function sendMealAnswers(final) {
  const qa = ui.mealQA;
  const answers = qa.qs.map((q, k) => {
    const j = qa.sel[k];
    return { q: q.question, a: j == null || j < 0 ? 'je ne sais pas, fais au plus probable' : q.choix[j] };
  });
  const free = $('#qa-free') ? $('#qa-free').value.trim() : '';
  if (free) answers.push({ q: 'Précision libre', a: free });
  qa.answers = qa.answers.concat(answers);
  qa.round++;
  if (final && !answers.some(a => !/je ne sais pas/.test(a.a))) { openMealForm(mealFromResult(qa.last)); return; }
  $('#qa-status').innerHTML = '<span class="spin"></span> Recalcul…';
  document.querySelectorAll('#sheet .sheet-actions .btn').forEach(b => { b.disabled = true; });
  try {
    const r = await Gemini.analyzeMealQA(S, ui.photoB64, qa.desc, qa.answers, final || qa.round >= 2);
    handleMealResult(r);
  } catch (e) {
    $('#qa-status').innerHTML = '<span style="color:var(--bad)">' + esc(e.message) + '</span>';
    document.querySelectorAll('#sheet .sheet-actions .btn').forEach(b => { b.disabled = false; });
  }
}

/* Détail par aliment dans le formulaire : modifier les grammes recalcule tout. */
function mealItemsHtml(m) {
  if (!m.items || !m.items.length) return '';
  return '<h3 style="margin-top:4px">Détail (modifie les grammes si besoin)</h3><div class="items">' + m.items.map((it, k) =>
    '<div class="item-row"><span class="grow">' + esc(it.n) + '<br><span class="muted small" id="it-m-' + k + '">' + fmtNum(it.k, 0) + ' kcal · P ' + fmtNum(it.p, 0) + '</span></span>' +
    '<input inputmode="decimal" data-input="mf-item" data-k="' + k + '" value="' + fmtNum(it.g, 0) + '"><span class="small">g</span>' +
    '<button class="icon-btn" data-act="mf-item-del" data-k="' + k + '" aria-label="Retirer">✕</button></div>').join('') + '</div>';
}
function recalcMealItems() {
  const m = ui.mealEdit; if (!m || !m.items) return;
  const tot = m.items.reduce((t, x) => ({ k: t.k + x.k, p: t.p + x.p, c: t.c + x.c, f: t.f + x.f }), { k: 0, p: 0, c: 0, f: 0 });
  const r1 = x => String(Math.round(x * 10) / 10).replace('.', ',');
  $('#mf-k').value = Math.round(tot.k); $('#mf-p').value = r1(tot.p); $('#mf-c').value = r1(tot.c); $('#mf-f').value = r1(tot.f);
  updateMealCheck();
}

/* ---------- Compléments ---------- */
function gainerDose(frac, milk) {
  const g = S.gainer, out = { k: g.k * frac, p: g.p * frac, c: g.c * frac, f: g.f * frac };
  if (milk) { const r = g.milkMl / 100; out.k += MILK_100.k * r; out.p += MILK_100.p * r; out.c += MILK_100.c * r; out.f += MILK_100.f * r; }
  return out;
}
function wheyDose(frac, milk) {
  const w = S.whey, out = { k: w.k * frac, p: w.p * frac, c: w.c * frac, f: w.f * frac };
  if (milk) { const r = w.milkMl / 100; out.k += MILK_100.k * r; out.p += MILK_100.p * r; out.c += MILK_100.c * r; out.f += MILK_100.f * r; }
  return out;
}
function openWheySheet() {
  const w = S.whey;
  const opt = (frac, label) => {
    const a = wheyDose(frac, false), b = wheyDose(frac, true);
    return '<div class="sugg"><div class="main"><b>' + label + '</b> <span class="muted small">(' + fmtNum(w.doseG * frac, 0) + ' g de poudre)</span>' +
      '<div class="macros">eau : ' + fmtNum(a.k, 0) + ' kcal · P ' + fmtNum(a.p, 0) + ' · G ' + fmtNum(a.c, 0) + '</div>' +
      '<div class="macros">lait ' + w.milkMl + ' ml : ' + fmtNum(b.k, 0) + ' kcal · P ' + fmtNum(b.p, 0) + ' · G ' + fmtNum(b.c, 0) + '</div></div>' +
      '<div class="col"><button class="btn small" data-act="add-whey" data-frac="' + frac + '">Eau</button><button class="btn small ghost" data-act="add-whey" data-frac="' + frac + '" data-milk="1">Lait</button></div></div>';
  };
  openSheet('<h2>Whey</h2><p class="muted small" style="margin-top:-6px">' + esc(w.name) + ' · 1 dose = ' + fmtNum(w.doseG, 0) + ' g. Valeurs modifiables dans Programme → Compléments.</p>' +
    opt(0.5, '½ dose') + opt(1, '1 dose') + opt(2, '2 doses') +
    '<p class="muted small">Le lait ajoute ses calories (calcul avec du lait demi-écrémé). Après la séance, 1 dose suffit.</p>' +
    '<div class="sheet-actions"><button class="btn ghost" data-act="close-sheet">Fermer</button></div>');
}
function suppCardHtml(k, isToday) {
  const s = supp(k), g = S.gainer;
  const takenG = S.meals.filter(m => m.date === k && m.source === 'gainer');
  const takenW = S.meals.filter(m => m.date === k && m.source === 'whey');
  let h = '<div class="card"><h2>Compléments' + (isToday ? '' : ' (' + fmtShort(k) + ')') + '</h2>' +
    '<label class="check"><input type="checkbox" data-change="supp" data-name="creatine"' + (s.creatine ? ' checked' : '') + '><span class="lbl">Créatine 3-5 g<br><span class="muted small">tous les jours, même les jours de repos</span></span><span class="streak">🔥 ' + streak('creatine') + ' j</span></label>';
  h += '<div class="supp-row"><div class="grow"><b>Whey</b> <span class="streak">🔥 ' + streak('whey') + ' j</span><div class="muted small">' +
    esc(S.whey.name) + (takenW.length ? ' · ' + takenW.length + ' prise(s) aujourd’hui' : ' · 1 dose = ' + fmtNum(S.whey.doseG, 0) + ' g ≈ ' + fmtNum(S.whey.k, 0) + ' kcal, ' + fmtNum(S.whey.p, 0) + ' g de protéines') + '</div></div>' +
    '<button class="btn small" data-act="whey-sheet">+ Prise</button></div>';
  h += '<div class="supp-row"><div class="grow"><b>Gainer</b> <span class="streak">🔥 ' + streak('gainer') + ' j</span><div class="muted small">' + esc(g.name) +
    (takenG.length ? ' · ' + takenG.length + ' prise(s) aujourd’hui' : ' · dose complète ' + g.doseG + ' g ≈ ' + fmtNum(g.k, 0) + ' kcal') + '</div></div>' +
    '<button class="btn small" data-act="gainer-sheet">+ Prise</button></div>';
  return h + '</div>';
}
function openGainerSheet() {
  const g = S.gainer;
  const opt = (frac, label) => {
    const a = gainerDose(frac, false), b = gainerDose(frac, true);
    return '<div class="sugg"><div class="main"><b>' + label + '</b> <span class="muted small">(' + fmtNum(g.doseG * frac, 0) + ' g de poudre)</span>' +
      '<div class="macros">eau : ' + fmtNum(a.k, 0) + ' kcal · P ' + fmtNum(a.p, 0) + ' · G ' + fmtNum(a.c, 0) + '</div>' +
      '<div class="macros">lait ' + g.milkMl + ' ml : ' + fmtNum(b.k, 0) + ' kcal · P ' + fmtNum(b.p, 0) + ' · G ' + fmtNum(b.c, 0) + '</div></div>' +
      '<div class="col"><button class="btn small" data-act="add-gainer" data-frac="' + frac + '">Eau</button><button class="btn small ghost" data-act="add-gainer" data-frac="' + frac + '" data-milk="1">Lait</button></div></div>';
  };
  openSheet('<h2>Prise de gainer</h2><p class="muted small" style="margin-top:-6px">' + esc(g.name) + ' · 1 dose = ' + g.doseG + ' g (≈ 4 mesures). Valeurs modifiables dans Programme → Compléments.</p>' +
    opt(0.25, '¼ dose (1 mesure)') + opt(0.5, '½ dose (2 mesures)') + opt(0.75, '¾ dose (3 mesures)') + opt(1, '1 dose complète') +
    '<div class="row"><input id="gn-g" inputmode="decimal" placeholder="ou quantité en grammes"><button class="btn shrink" data-act="add-gainer-g">Ajouter</button></div>' +
    '<p class="muted small">Conseil : commence par ½ dose par jour (collation ou après la séance). Une dose complète d’un coup peut couper l’appétit pour le repas suivant.</p>' +
    '<div class="sheet-actions"><button class="btn ghost" data-act="close-sheet">Fermer</button></div>');
}
function addSuppMeal(name, m, source) {
  const k = ui.mealDate;
  S.meals.push({ id: uid(), date: k, time: k === todayKey() ? nowHM() : '12:00', name, k: Math.round(m.k), p: Math.round(m.p * 10) / 10, c: Math.round(m.c * 10) / 10, f: Math.round(m.f * 10) / 10, source, advice: '' });
  S.supplements[k] = Object.assign({}, supp(k), { [source]: true });
  save(); closeSheet(); render(); toast('Ajouté : ' + name);
}
function gainerSettingsHtml() {
  const g = S.gainer;
  const f = (id, label, val) => '<label class="field">' + label + '<input id="' + id + '" inputmode="decimal" value="' + esc(String(val).replace('.', ',')) + '"></label>';
  const w = S.whey;
  const wf = (id, label, val) => '<label class="field">' + label + '<input id="' + id + '" inputmode="decimal" value="' + esc(String(val).replace('.', ',')) + '"></label>';
  return '<div class="card"><h2>Compléments</h2><h3 style="margin-top:0">Whey</h3><p class="small" style="margin-top:0">Valeurs de l’étiquette pour <b>1 dose</b> (poudre seule, sans le lait).</p>' +
    '<label class="field">Nom<input id="wh-name" value="' + esc(w.name) + '"></label>' +
    '<div class="grid2">' + wf('wh-dose', 'Dose (g de poudre)', w.doseG) + wf('wh-k', 'Calories (kcal)', w.k) + wf('wh-p', 'Protéines (g)', w.p) + wf('wh-c', 'Glucides (g)', w.c) + wf('wh-f', 'Lipides (g)', w.f) + wf('wh-milk', 'Lait si mélangé au lait (ml)', w.milkMl) + '</div>' +
    '<button class="btn block" data-act="save-whey">Enregistrer la whey</button>' +
    '<h3>Gainer</h3><p class="small" style="margin-top:0">Valeurs de ton gainer pour <b>1 dose complète</b> mélangée à l’eau. Vérifie l’étiquette de ton pot : selon la version, elles changent.</p>' +
    '<label class="field">Nom<input id="gn-name" value="' + esc(g.name) + '"></label>' +
    '<div class="grid2">' + f('gn-dose', 'Dose complète (g de poudre)', g.doseG) + f('gn-k', 'Calories (kcal)', g.k) + f('gn-p', 'Protéines (g)', g.p) + f('gn-c', 'Glucides (g)', g.c) + f('gn-f', 'Lipides (g)', g.f) + f('gn-milk', 'Lait si mélangé au lait (ml)', g.milkMl) + '</div>' +
    '<label class="check"><input type="checkbox" id="gn-have"' + (g.have ? ' checked' : '') + '><span class="lbl">J’ai mon gainer<br><span class="muted small">le kit trajet utilise alors ½ dose de gainer au lieu de la whey</span></span></label>' +
    '<button class="btn block" data-act="save-gainer">Enregistrer le gainer</button>' +
    '<p class="muted small" style="margin-bottom:0">Valeurs de départ : Mutant Mass Extreme 2500, 285 g = 1 070 kcal, 30 g de protéines, 230 g de glucides (étiquette revendeur). Le « 2500 » du nom correspond à 2 doses mélangées au lait entier.</p></div>';
}

/* ---------- Rappel calories (dans l'appli) ---------- */
function kcalReminderBanner() {
  const d = new Date(), h = d.getHours() + d.getMinutes() / 60;
  if (h < 17) return '';
  const tot = totals(dayMeals(todayKey())), t = S.targets;
  const expected = t.kcal * clamp((h - 7) / 15, 0, 1);
  const miss = Math.round((expected - tot.k) / 50) * 50;
  if (miss < 500) return '';
  const rem = Math.round(t.kcal - tot.k);
  return '<div class="banner warn" data-act="goto-repas">🍽️ Il te manque <b>' + fmtNum(rem, 0) + ' kcal</b> aujourd’hui (tu en es à ' + fmtNum(tot.k, 0) + '). ' +
    (rem > 900 ? 'Un shake maison ou ½ dose de gainer au lait + un vrai repas.' : 'Une collation : tartines beurre de cacahuète + lait, ou fromage blanc + avoine.') + ' <u>Voir les suggestions</u></div>';
}
function reminderSettingsHtml() {
  return '<details class="card"><summary>⏰ Rappel calories sur l’iPhone</summary>' +
    '<p class="small">Sur iPhone, une appli web ne peut pas envoyer de rappel toute seule quand elle est fermée. L’appli t’affiche donc un bandeau dès 17 h si tu es en retard sur tes calories. Pour être prévenu même sans l’ouvrir, crée une automatisation (2 minutes, une seule fois) :</p>' +
    '<ol class="small"><li>Ouvre l’app <b>Raccourcis</b> → onglet <b>Automatisation</b> → <b>+</b>.</li>' +
    '<li>Choisis <b>Heure de la journée</b> → 20:00 → tous les jours → <b>Exécuter immédiatement</b>.</li>' +
    '<li>Ajoute l’action <b>Afficher une notification</b> : « Calories du jour : vérifie le Carnet muscu ».</li>' +
    '<li>(Facultatif) Ajoute l’action <b>Ouvrir les URL</b> avec : <code>' + esc(location.href.split('#')[0]) + '</code></li></ol>' +
    '<p class="muted small" style="margin-bottom:0">Tu peux en créer un deuxième à 16 h pour la collation.</p></details>';
}

const MEAL_ACT = {
  'analyze-photo': el => analyzePhotoQA(el),
  'qa-pick': el => {
    const k = +el.dataset.k, j = +el.dataset.j;
    ui.mealQA.sel[k] = j;
    el.parentNode.querySelectorAll('button').forEach(b => b.classList.toggle('on', b === el));
  },
  'qa-send': () => sendMealAnswers(false),
  'qa-skip': () => openMealForm(mealFromResult(ui.mealQA.last)),
  'mf-item-del': el => {
    const m = ui.mealEdit; m.items.splice(+el.dataset.k, 1);
    const keep = { name: $('#mf-name').value };
    openMealForm(Object.assign(m, keep)); recalcMealItems();
  },
  'whey-sheet': () => openWheySheet(),
  'add-whey': el => {
    const frac = +(el.dataset.frac || 1), milk = !!el.dataset.milk;
    const lbl = { 0.5: '½ dose', 1: '1 dose', 2: '2 doses' }[frac] || fmtNum(frac) + ' dose';
    addSuppMeal('Whey ' + lbl + ' (' + fmtNum(S.whey.doseG * frac, 0) + ' g)' + (milk ? ' + lait ' + S.whey.milkMl + ' ml' : ''), wheyDose(frac, milk), 'whey');
  },
  'save-whey': () => {
    const n = id => parseNum($('#' + id).value);
    const vals = { doseG: n('wh-dose'), k: n('wh-k'), p: n('wh-p'), c: n('wh-c'), f: n('wh-f'), milkMl: n('wh-milk') };
    if (Object.values(vals).some(x => isNaN(x) || x < 0) || !vals.doseG) { toast('Vérifie les valeurs.'); return; }
    Object.assign(S.whey, vals, { name: $('#wh-name').value.trim() || 'Whey' });
    save(); render(); toast('Whey enregistrée');
  },
  'gainer-sheet': () => openGainerSheet(),
  'add-gainer': el => {
    const frac = +el.dataset.frac, milk = !!el.dataset.milk;
    const lbl = { 0.25: '¼ dose', 0.5: '½ dose', 0.75: '¾ dose', 1: '1 dose' }[frac] || fmtNum(frac) + ' dose';
    addSuppMeal('Gainer ' + lbl + (milk ? ' + lait' : ''), gainerDose(frac, milk), 'gainer');
  },
  'add-gainer-g': () => {
    const g = parseNum($('#gn-g').value);
    if (!(g > 0)) { toast('Indique la quantité en grammes.'); return; }
    addSuppMeal('Gainer ' + fmtNum(g, 0) + ' g', gainerDose(g / S.gainer.doseG, false), 'gainer');
  },
  'save-gainer': () => {
    const n = id => parseNum($('#' + id).value);
    const vals = { doseG: n('gn-dose'), k: n('gn-k'), p: n('gn-p'), c: n('gn-c'), f: n('gn-f'), milkMl: n('gn-milk') };
    if (Object.values(vals).some(x => isNaN(x) || x < 0) || !vals.doseG) { toast('Vérifie les valeurs.'); return; }
    Object.assign(S.gainer, vals, { name: $('#gn-name').value.trim() || 'Gainer', have: !!($('#gn-have') && $('#gn-have').checked) });
    save(); render(); toast('Gainer enregistré');
  },
  'goto-repas': () => { if (ui.tab !== 'repas') setTab('repas'); }
};

/* Saisie des grammes d'un aliment détaillé */
const MEAL_INPUT = {
  'mf-item': el => {
    const it = ui.mealEdit.items[+el.dataset.k], g = parseNum(el.value);
    if (isNaN(g) || g < 0) return;
    const r = it.g0 ? g / it.g0 : 0;
    it.g = g; it.k = it.k0 * r; it.p = it.p0 * r; it.c = it.c0 * r; it.f = it.f0 * r;
    const lab = $('#it-m-' + el.dataset.k); if (lab) lab.textContent = fmtNum(it.k, 0) + ' kcal · P ' + fmtNum(it.p, 0);
    recalcMealItems();
  }
};
