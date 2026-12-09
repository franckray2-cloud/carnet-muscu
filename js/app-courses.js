/* Interface « Courses & semaine » : lieu de la semaine, CROUS, liste de courses, prix, plan cuisine, réglages du planning.
   Chargé avant app.js : ses actions sont ajoutées aux tables ACT / INPUT / CHANGE par app.js. */
'use strict';

function cap1(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
function eur(x) { return fmtNum(x, 2).replace(/,(\d)$/, ',$10') + ' €'; }
function placeLabel(p) { return p === 'lyon' ? 'Lyon' : 'Paris'; }
function gymShort(S, p) { return Planning.gym(S, p).replace(/^Fitness Park\s*/i, '').replace(/^Lyon\s+/i, '') || placeLabel(p); }

/* ---------- En-tête : où je suis ---------- */
function renderWhere() {
  const el = $('#where'); if (!el) return;
  const t = todayKey(), p = Planning.placeOn(S, t);
  el.textContent = '📍 ' + placeLabel(p) + ' · ' + gymShort(S, p) + (Planning.forced(S, t) ? ' •' : '');
  el.className = 'pill where ' + p;
}

function openWhereSheet() {
  const t = todayKey(), p = Planning.placeOn(S, t), f = Planning.forced(S, t);
  const w = Planning.weekOf(S, t);
  openSheet('<h2>Où es-tu aujourd’hui ?</h2>' +
    '<p class="small" style="margin-top:-6px">' + cap1(fmtDate(t)) + ' : <b>' + placeLabel(p) + '</b> · ' + esc(Planning.gym(S, p)) +
    '<br><span class="muted">' + (f ? 'Forcé à la main.' : w ? 'Semaine IAE à Lyon (' + Planning.fmtWeek(w) + ').' : 'D’après le planning : semaine à Paris.') + '</span></p>' +
    '<div class="grid2"><button class="btn' + (p === 'lyon' ? '' : ' ghost') + '" data-act="force-today" data-p="lyon">Je suis à Lyon</button>' +
    '<button class="btn' + (p === 'paris' ? '' : ' ghost') + '" data-act="force-today" data-p="paris">Je suis à Paris</button></div>' +
    (f ? '<div class="spacer"></div><button class="btn ghost block" data-act="force-today" data-p="">Revenir au planning automatique</button>' : '') +
    '<p class="muted small">Pour un autre jour ou pour modifier tes semaines à Lyon : onglet Programme, carte « Planning Lyon / Paris ».</p>' +
    '<div class="sheet-actions"><button class="btn ghost" data-act="goto-planning">Modifier le planning</button><button class="btn" data-act="close-sheet">Fermer</button></div>');
}

/* Bandeau du week-end avant Lyon (affiché en haut des onglets). */
function upcomingBanner() {
  const u = Planning.upcoming(S);
  if (!u) return '';
  return '<div class="banner warn row"><span>🧳 <b>' + cap1(u.inDays === 1 && dayName(u.date) !== 'lundi' ? 'demain' : dayName(u.date)) + ' tu es à Lyon</b> : prépare ta liste de courses.</span>' +
    (ui.tab !== 'courses' ? '<button class="btn small shrink" data-act="goto-courses">Courses</button>' : '') + '</div>';
}

/* ---------- Repas CROUS ---------- */
function crousCardHtml(compact) {
  const c = S.courses.crous;
  const already = dayMeals(ui.mealDate).some(m => m.source === 'crous');
  let h = '<div class="card crous"><h2>🍽️ Repas CROUS' + (already ? ' <span class="muted small">(déjà ajouté)</span>' : '') + '</h2>' +
    '<div class="grid3">' + ['leger', 'normal', 'copieux'].map(k =>
      '<button class="btn ' + (k === 'normal' ? '' : 'ghost') + '" data-act="crous-add" data-v="' + k + '"><span><b>' + esc(c[k].label) + '</b><br><span class="small">' + fmtNum(c[k].k, 0) + ' kcal<br>' + fmtNum(c[k].p, 0) + ' g prot.</span></span></button>').join('') + '</div>';
  if (!compact) h += '<p class="small" style="margin-bottom:0">💡 ' + esc(CROUS_TIP) + '</p>';
  h += '<p class="muted small" style="margin-bottom:0">Ajouté en un clic, puis touche le repas dans la liste pour corriger les valeurs. Valeurs par défaut modifiables dans Programme → Courses.</p>';
  return h + '</div>';
}
function addCrous(v) {
  const c = S.courses.crous[v];
  const rec = { id: uid(), date: ui.mealDate, time: nowHM(), name: 'Repas CROUS (' + c.label.toLowerCase() + ')', k: c.k, p: c.p, c: c.c, f: c.f, source: 'crous', advice: CROUS_TIP };
  S.meals.push(rec); save(); render(); toast('Ajouté : ' + rec.name + '. Touche-le pour modifier.');
}

/* ---------- Onglet Courses ---------- */
function coursesWeek() {
  const t = todayKey();
  const list = Planning.weeks(S).filter(w => w.end >= t);
  let w = list.find(x => x.id === ui.coursesWeek) || list[0] || null;
  return { w, list };
}
function weekParams(w) {
  const t = todayKey();
  const days = Planning.lyonDays(S, w, w.start <= t ? t : null);
  const defDays = days.length || 1, defCrous = days.filter(isWeekday).length;
  const d = S.courses.days[w.id], c = S.courses.crousDays[w.id];
  const nDays = d != null ? d : defDays;
  return { days: nDays, crousDays: Math.min(nDays, c != null ? c : defCrous), defDays, defCrous, list: days };
}
function coursesResult(w) {
  const pr = weekParams(w);
  const normal = Groceries.build(S, { days: pr.days, crousDays: pr.crousDays, eco: false });
  const eco = Groceries.build(S, { days: pr.days, crousDays: pr.crousDays, eco: true });
  const budget = S.courses.budget;
  let chosen = S.courses.eco ? eco : normal;
  let trimmedFrom = null;
  if (S.courses.eco && eco.cost > budget) {
    trimmedFrom = eco.cost;
    chosen = Groceries.trimToBudget(S, Groceries.build(S, { days: pr.days, crousDays: pr.crousDays, eco: true }), budget);
  }
  return { pr, normal, eco, chosen, budget, trimmedFrom };
}

function renderCourses() {
  const t = todayKey(), p = Planning.placeOn(S, t);
  let h = upcomingBanner();
  const cw = Planning.weekOf(S, t);
  h += '<div class="card mode ' + p + '"><div class="row"><div><div class="muted small">Cette semaine</div><h2 style="margin:2px 0">' + (p === 'lyon' ? '🏙️ Lyon' : '🏠 Paris') + '</h2>' +
    '<div class="small">Salle : ' + esc(Planning.gym(S, p)) + '</div>' +
    '<div class="muted small">' + (p === 'lyon' ? 'Courses toi-même, plaque + micro-ondes, CROUS à 1 € le midi.' : 'Repas chez tes parents.') +
    (cw ? ' Semaine IAE : ' + Planning.fmtWeek(cw) + (cw.note ? ' (' + esc(cw.note) + ')' : '') + '.' : '') + '</div></div>' +
    '<button class="btn small ghost shrink" data-act="where">Changer</button></div></div>';

  if (p === 'paris') h += renderParisCard();

  const { w, list } = coursesWeek();
  if (!w) {
    return h + '<div class="card"><h2>Liste de courses</h2><p class="small">Aucune semaine à Lyon à venir. Ajoute-en dans Programme → Planning Lyon / Paris.</p></div>';
  }
  if (S.courses.boughtWeek !== w.id) { S.courses.bought = {}; S.courses.boughtWeek = w.id; save(); }
  const r = coursesResult(w), C = S.courses, res = r.chosen;

  h += '<div class="card"><h2>🛒 Courses pour Lyon</h2>' +
    '<label class="field">Semaine<select data-change="courses-week">' + list.map(x => '<option value="' + x.id + '"' + (x.id === w.id ? ' selected' : '') + '>' + Planning.fmtWeek(x) + (x.note ? ' · ' + esc(x.note) : '') + '</option>').join('') + '</select></label>' +
    '<div class="muted small" style="margin:-2px 0 6px">Magasin</div><div class="seg">' + Object.keys(STORES).map(k => '<button data-act="courses-store" data-s="' + k + '" class="' + (k === C.store ? 'on' : '') + '">' + STORES[k] + '</button>').join('') + '</div>' +
    '<div class="muted small" style="margin:-2px 0 6px">Budget de la semaine</div><div class="row budget">' + [20, 30, 40].map(b => '<button class="btn small ' + (C.budget === b ? '' : 'ghost') + '" data-act="courses-budget" data-b="' + b + '">' + b + ' €</button>').join('') +
    '<input inputmode="decimal" placeholder="autre" data-change="budget-free" value="' + ([20, 30, 40].includes(C.budget) ? '' : fmtNum(C.budget, 2)) + '"></div>' +
    '<div class="grid2" style="margin-top:10px">' + stepper('Jours à Lyon', 'days', r.pr.days) + stepper('Midis au CROUS', 'crous', r.pr.crousDays) + '</div>' +
    '<p class="muted small" style="margin:0">Calcul : tes cibles (' + fmtNum(S.targets.kcal, 0) + ' kcal, ' + S.targets.prot + ' g P, ' + S.targets.carb + ' g G, ' + S.targets.fat + ' g L par jour) − midis CROUS (' + fmtNum(C.crous.normal.k, 0) + ' kcal) − ' + C.wheyDoses + ' dose' + (C.wheyDoses > 1 ? 's' : '') + ' de whey par jour (déjà chez toi).</p>' +
    '<label class="check"><input type="checkbox" data-change="courses-eco"' + (C.eco ? ' checked' : '') + '><span class="lbl">Version économique<br><span class="muted small">protéines les moins chères : lentilles, œufs, lait, fromage blanc, avoine</span></span></label></div>';

  h += budgetBanner(r);

  // a) Stock de Lyon
  const stockItems = PRICE_ITEMS.filter(it => it.kind === 'stock' && !it.owned && !it.alt).map(it => itemById(Swaps.resolve(S, it.id))).filter(it => it.kind === 'stock');
  h += '<div class="card"><h2>a) Stock de Lyon</h2><p class="muted small" style="margin-top:-6px">Produits secs qui restent sur place. Coche ce que tu as déjà : l’appli n’ajoute que ce qui manque.</p>' +
    '<div class="stock-grid">' + stockItems.map(it => '<label class="chip-check"><input type="checkbox" data-change="stock" data-id="' + it.id + '"' + (C.stock[it.id] ? ' checked' : '') + '><span>' + esc(it.n) + '</span></label>').join('') + '</div>';
  h += linesHtml(res, 'stock') + '</div>';

  // b) Frais
  h += '<div class="card"><h2>b) Frais pour ' + res.N + ' jour' + (res.N > 1 ? 's' : '') + '</h2><p class="muted small" style="margin-top:-6px">Quantités arrondies aux paquets puis réparties sur tes ' + res.N + ' jours : tout est fini avant de repartir, rien ne reste pendant ton mois à Paris.</p>' +
    linesHtml(res, 'frais') + '</div>';

  const toBuy = res.lines.filter(l => l.packs > 0);
  const boughtCost = toBuy.filter(l => C.bought[l.id]).reduce((a, l) => a + l.cost, 0);
  h += '<div class="card total"><div class="row"><div><div class="muted small">Total estimé · ' + STORES[C.store] + '</div><div class="big-num">' + eur(res.cost) + '</div></div>' +
    '<div class="right small">Budget ' + eur(r.budget) + '<br>' + (res.cost <= r.budget + 0.001 ? '<span class="ok-t">reste ' + eur(r.budget - res.cost) + '</span>' : '<span class="bad-t">dépasse de ' + eur(res.cost - r.budget) + '</span>') +
    '<br><span class="muted">dans le panier : ' + eur(boughtCost) + '</span></div></div>' +
    '<p class="muted small" style="margin-bottom:0">Prix estimés' + (C.store === 'lidl' || C.store === 'aldi' ? ' (base Lidl)' : ' (base Lidl × ' + fmtNum(Prices.coef(S, C.store), 2) + ')') + ', à corriger avec tes tickets.</p></div>';

  h += '<div class="card"><h2>Avec cette liste, par jour</h2><p class="muted small" style="margin-top:-6px">Courses + CROUS + whey, en moyenne sur ' + res.N + ' jours.</p>' +
    bar('Calories', res.day.k, S.targets.kcal, 'kcal', 'kcal') + bar('Protéines', res.day.p, S.targets.prot, 'g', 'prot') +
    bar('Glucides', res.day.c, S.targets.carb, 'g', 'carb') + bar('Lipides', res.day.f, S.targets.fat, 'g', 'fat') + '</div>';

  h += '<div class="card"><div class="add-grid">' +
    '<button class="btn" data-act="cook-plan"><span class="ico">👨‍🍳</span>Plan cuisine</button>' +
    '<button class="btn ghost" data-act="prot-rank"><span class="ico">🥇</span>Protéines les moins chères</button>' +
    '<button class="btn ghost" data-act="receipt"><span class="ico">🧾</span>Photo du ticket</button>' +
    '<button class="btn ghost" data-act="price-list"><span class="ico">🏷️</span>Prix</button>' +
    '<button class="btn ghost" data-act="my-products"><span class="ico">🔁</span>Mes produits</button>' +
    '<button class="btn ghost" data-act="recipes"><span class="ico">🍳</span>Recettes</button></div>' +
    '<div class="spacer"></div><button class="btn ghost block small" data-act="price-barcode">🔍 Prix par code-barres (Open Prices)</button></div>';
  return h;
}

function stepper(label, key, val) {
  return '<div class="stepper"><div class="muted small">' + label + '</div><div class="row"><button class="icon-btn shrink" data-act="step" data-k="' + key + '" data-d="-1">−</button>' +
    '<b class="center">' + val + '</b><button class="icon-btn shrink" data-act="step" data-k="' + key + '" data-d="1">+</button></div></div>';
}

function budgetBanner(r) {
  const b = r.budget, n = r.normal, e = r.eco;
  if (!S.courses.eco) {
    if (n.cost <= b + 0.001) {
      return '<div class="banner good">✅ Dans le budget : <b>' + eur(n.cost) + '</b> sur ' + eur(b) + '.' + (e.cost < n.cost - 1 ? ' (La version économique coûterait ' + eur(e.cost) + '.)' : '') + '</div>';
    }
    const removed = n.lines.filter(l => l.packs > 0 && !e.lines.some(x => x.id === l.id && x.packs > 0)).map(l => l.it.n.toLowerCase());
    const added = e.lines.filter(l => l.packs > 0 && (!n.lines.some(x => x.id === l.id && x.packs > 0) || l.packs > (n.lines.find(x => x.id === l.id) || {}).packs)).map(l => l.it.n.toLowerCase());
    let h = '<div class="banner bad"><b>⚠️ Budget insuffisant pour atteindre tes cibles.</b> Cette liste coûte ' + eur(n.cost) + ' pour un budget de ' + eur(b) + ' : il manque <b>' + eur(n.cost - b) + '</b>.<br>';
    h += 'Remplacements les moins chers : ' + (removed.length ? esc(removed.join(', ')) + ' → ' : '') + esc((added.length ? added : ['lentilles', 'œufs', 'lait', 'fromage blanc', 'avoine']).join(', ')) + '. ';
    h += e.cost <= b + 0.001 ? 'La version économique coûte <b>' + eur(e.cost) + '</b> et atteint quand même tes cibles.' : 'Même la version économique coûte ' + eur(e.cost) + '.';
    return h + '<div class="spacer"></div><button class="btn small block" data-act="courses-eco-on">Passer en version économique</button></div>';
  }
  if (r.trimmedFrom != null) {
    const d = r.chosen.day, T = S.targets;
    return '<div class="banner bad"><b>⚠️ Même en version économique, il faut ' + eur(r.trimmedFrom) + '</b> pour atteindre tes cibles (budget ' + eur(b) + ', il manque ' + eur(r.trimmedFrom - b) + ').<br>' +
      'Liste réduite à ton budget : tu serais vers <b>' + fmtNum(d.k, 0) + ' kcal</b> et <b>' + fmtNum(d.p, 0) + ' g de protéines</b> par jour (au lieu de ' + fmtNum(T.kcal, 0) + ' kcal / ' + T.prot + ' g). ' +
      'Augmente le budget (' + eur(Math.ceil(r.trimmedFrom)) + ') si tu peux, ou complète avec le CROUS copieux.</div>';
  }
  return '<div class="banner ' + (e.cost <= b + 0.001 ? 'good' : 'warn') + '">💸 Version économique : <b>' + eur(e.cost) + '</b> sur ' + eur(b) + '. Version normale : ' + eur(n.cost) + '.</div>';
}

function linesHtml(res, kind) {
  const C = S.courses;
  const lines = res.lines.filter(l => l.it.kind === kind);
  if (!lines.length) return '<p class="muted small">Rien à acheter.</p>';
  let h = '';
  AISLES.forEach(a => {
    const ls = lines.filter(l => l.it.aisle === a);
    if (!ls.length) return;
    h += '<div class="aisle">' + esc(a) + '</div>';
    ls.forEach(l => {
      const per = l.it.m && l.it.kind === 'frais' ? ' · ≈ ' + Groceries.qtyText(l, l.use / res.N) + ' par jour' : '';
      if (l.packs === 0) {
        h += '<div class="gline have"><span class="gbox">✓</span><div class="main"><div>' + esc(l.it.n) + '</div><div class="muted small">déjà à Lyon' + (l.it.m ? ' · prévois ' + Groceries.qtyText(l, l.use) + ' cette semaine' : '') + '</div></div><span class="price muted">0 €</span></div>';
        return;
      }
      h += '<label class="gline' + (C.bought[l.id] ? ' got' : '') + '"><input type="checkbox" data-change="bought" data-id="' + l.id + '"' + (C.bought[l.id] ? ' checked' : '') + '>' +
        '<div class="main"><div><b>' + l.packs + ' ×</b> ' + esc(l.it.n) + ' <span class="muted small">(' + esc(l.it.packLabel) + ')</span></div>' +
        '<div class="muted small">' + (l.it.m ? 'besoin : ' + Groceries.qtyText(l, l.need) + per : 'pour assaisonner') + ' · ' + eur(l.price) + ' le paquet' + (Prices.isCustom(S, l.id) ? ' ✎' : '') + '</div></div>' +
        '<span class="price">' + eur(l.cost) + '</span></label>';
    });
  });
  return h;
}

function renderParisCard() {
  const C = S.courses;
  let h = '<div class="card"><h2>🍝 Manger assez chez mes parents</h2><ul class="tips">' + PARIS_TIPS.map(t => '<li>' + esc(t) + '</li>').join('') + '</ul>' +
    '<h3>Petits extras à acheter (budget 5-10 €)</h3>';
  let tot = 0;
  PARIS_EXTRAS.forEach(x => {
    const it = itemById(x.id), q = x.qty || 1, price = Prices.get(S, x.id) * q;
    if (!x.optional) tot += price;
    h += '<label class="gline' + (C.parisBought[x.id] ? ' got' : '') + '"><input type="checkbox" data-change="paris-bought" data-id="' + x.id + '"' + (C.parisBought[x.id] ? ' checked' : '') + '>' +
      '<div class="main"><div>' + (q > 1 ? q + ' × ' : '') + esc(it.n) + ' <span class="muted small">(' + esc(it.packLabel) + ')</span></div><div class="muted small">' + esc(x.why) + '</div></div><span class="price' + (x.optional ? ' muted' : '') + '">' + eur(price) + '</span></label>';
  });
  h += '<p class="small" style="margin-bottom:0">Total des extras : <b>' + eur(tot) + '</b> (sans la whey). Prix estimés ' + STORES[C.store] + '.</p>' +
    '<button class="btn small ghost" style="margin-top:8px" data-act="paris-reset">Décocher tout</button></div>';
  return h;
}

/* ---------- Classement protéines ---------- */
function openRanking() {
  const rk = Prices.ranking(S);
  openSheet('<h2>🥇 Protéines les moins chères</h2><p class="muted small" style="margin-top:-6px">Coût pour 20 g de protéines, avec tes prix ' + STORES[S.courses.store] + '.</p>' +
    rk.map((x, i) => '<div class="list-item"><div class="main"><div class="t">' + (i + 1) + '. ' + esc(x.it.n) + (x.it.owned ? ' <span class="muted small">(tu en as)</span>' : '') + '</div>' +
      '<div class="s">≈ ' + fmtNum(Math.round(x.grams / 5) * 5, 0) + (x.it.id === 'lait' ? ' ml' : ' g') + (x.it.id === 'lentilles' || x.it.id === 'pates' || x.it.id === 'avoine' ? ' (poids sec)' : '') + ' · ' + fmtNum(x.grams / 100 * x.it.m[0], 0) + ' kcal · paquet ' + eur(Prices.get(S, x.it.id)) + (x.it.id === 'pb' ? ' · surtout du gras' : x.it.id === 'pates' || x.it.id === 'avoine' ? ' · surtout des glucides' : '') + '</div></div>' +
      '<b class="shrink">' + eur(x.cost) + '</b></div>').join('') +
    '<p class="muted small">Les céréales (avoine, pâtes) apportent des protéines moins complètes : combine-les avec lait, œufs ou fromage blanc.</p>' +
    '<div class="sheet-actions"><button class="btn" data-act="close-sheet">Fermer</button></div>');
}

/* ---------- Liste des prix ---------- */
function openPriceList() {
  const st = ui.priceStore || S.courses.store;
  ui.priceStore = st;
  openSheet('<h2>🏷️ Prix</h2>' +
    '<div class="seg">' + Object.keys(STORES).map(k => '<button data-act="price-store" data-s="' + k + '" class="' + (k === st ? 'on' : '') + '">' + STORES[k] + '</button>').join('') + '</div>' +
    '<p class="muted small" style="margin-top:-4px">Estimations : prix Lidl approximatifs' + (st === 'lidl' ? '' : ' × ' + fmtNum(Prices.coef(S, st), 2) + ' pour ' + STORES[st] + ' (coefficient modifiable dans Programme → Courses)') + '. Corrige un prix et il est retenu pour ce magasin.</p>' +
    PRICE_ITEMS.map(it => {
      const custom = Prices.isCustom(S, it.id, st), d = Prices.date(S, it.id, st);
      return '<div class="price-row"><div class="main"><div>' + esc(it.n) + '</div><div class="muted small">' + esc(it.packLabel) + ' · ' + (custom ? 'ton prix' + (d ? ' du ' + fmtShort(d) : '') : 'estimation') + '</div></div>' +
        '<input inputmode="decimal" data-change="price-set" data-id="' + it.id + '" value="' + fmtNum(Prices.get(S, it.id, st), 2) + '"><span class="muted">€</span></div>';
    }).join('') +
    '<div class="sheet-actions"><button class="btn danger" data-act="price-reset">Remettre les estimations</button><button class="btn" data-act="close-sheet">OK</button></div>');
}

/* ---------- Ticket de caisse (Gemini) ---------- */
function openReceipt() {
  if (!S.settings.geminiKey) {
    openSheet('<h2>🧾 Photo du ticket</h2><p>Colle d’abord ta clé Gemini dans <b>Programme → Gemini</b>.</p><div class="sheet-actions"><button class="btn ghost" data-act="close-sheet">Fermer</button><button class="btn" data-act="goto-settings">Aller aux réglages</button></div>');
    return;
  }
  ui.receipt = { b64: null, store: S.courses.store, items: null };
  openSheet('<h2>🧾 Photo du ticket</h2>' +
    '<label class="field">Magasin<select id="rc-store">' + Object.keys(STORES).map(k => '<option value="' + k + '"' + (k === S.courses.store ? ' selected' : '') + '>' + STORES[k] + '</option>').join('') + '</select></label>' +
    '<label class="btn block big">📷 Prendre le ticket en photo<input type="file" accept="image/*" data-change="receipt-photo" hidden></label>' +
    '<img id="rc-prev" class="preview" hidden alt="">' +
    '<div id="rc-status" class="small muted">Photo bien à plat, tout le ticket visible.</div><div id="rc-out"></div>' +
    '<div class="sheet-actions"><button class="btn ghost" data-act="close-sheet">Annuler</button><button class="btn" data-act="receipt-analyze">Analyser</button></div>');
}
async function analyzeReceipt(btn) {
  const r = ui.receipt;
  if (!r || !r.b64) { toast('Prends d’abord le ticket en photo.'); return; }
  r.store = $('#rc-store').value;
  btn.disabled = true;
  $('#rc-status').innerHTML = '<span class="spin"></span> Gemini lit le ticket…';
  try {
    const out = await Gemini.analyzeReceipt(S, r.b64, STORES[r.store]);
    r.items = (out.articles || []).map(a => Object.assign({}, a, { ok: !!itemById(a.id) && a.prix_paquet > 0 && itemById(a.id).pack > 0 || (a.id === 'epices' && a.prix_paquet > 0) }));
    $('#rc-status').textContent = r.items.length + ' lignes lues. Vérifie puis valide les prix à mettre à jour.';
    $('#rc-out').innerHTML = receiptHtml(r);
    btn.remove();
  } catch (e) {
    $('#rc-status').innerHTML = '<span style="color:var(--bad)">' + esc(e.message) + '</span>';
    btn.disabled = false;
  }
}
function receiptHtml(r) {
  const rec = r.items.filter(a => a.ok), other = r.items.filter(a => !a.ok);
  let h = '';
  if (rec.length) {
    h += '<h3>Articles reconnus</h3>' + rec.map(a => {
      const i = r.items.indexOf(a), it = itemById(a.id);
      return '<div class="price-row"><input type="checkbox" class="rc-ck" data-i="' + i + '" checked style="width:24px;min-height:0;flex:0 0 auto">' +
        '<div class="main"><div>' + esc(it.n) + ' <span class="muted small">(' + esc(it.packLabel) + ')</span></div><div class="muted small">« ' + esc(a.libelle) + ' » ' + eur(a.prix) + ' · avant : ' + eur(Prices.get(S, it.id, r.store)) + '</div></div>' +
        '<input inputmode="decimal" class="rc-p" data-i="' + i + '" value="' + fmtNum(a.prix_paquet, 2) + '"><span class="muted">€</span></div>';
    }).join('') + '<div class="spacer"></div><button class="btn good block" data-act="receipt-apply">Mettre à jour ces prix (' + STORES[r.store] + ')</button>';
  } else h += '<p class="small">Aucun article de ta liste reconnu.</p>';
  if (other.length) h += '<details style="margin-top:10px"><summary>Autres lignes (' + other.length + ')</summary>' + other.map(a => '<div class="small muted">' + esc(a.libelle) + ' · ' + eur(a.prix) + '</div>').join('') + '</details>';
  return h;
}
function applyReceipt() {
  const r = ui.receipt; let n = 0;
  document.querySelectorAll('.rc-ck').forEach(ck => {
    if (!ck.checked) return;
    const a = r.items[+ck.dataset.i], v = parseNum($('.rc-p[data-i="' + ck.dataset.i + '"]').value);
    if (v > 0 && v < 200) { Prices.set(S, a.id, r.store, Math.round(v * 100) / 100); n++; }
  });
  save(); closeSheet(); render(); toast(n + ' prix mis à jour pour ' + STORES[r.store]);
}

/* ---------- Prix par code-barres (Open Prices) ---------- */
function openPriceBarcode() {
  openSheet('<h2>🔍 Prix par code-barres</h2>' +
    '<p class="muted small" style="margin-top:-6px">Cherche les prix relevés par les utilisateurs d’Open Prices (Open Food Facts).</p>' +
    '<video id="bc-video" playsinline muted autoplay></video>' +
    '<p id="bc-status" class="small muted">Démarrage de la caméra…</p>' +
    '<div class="row"><input id="bc-code" inputmode="numeric" placeholder="ou tape le code-barres"><button class="btn shrink" data-act="price-bc-lookup">Chercher</button></div>' +
    '<div id="op-out"></div>' +
    '<div class="sheet-actions"><button class="btn ghost" data-act="close-sheet">Fermer</button></div>');
  Scanner.handler = onPriceBarcode;
  Scanner.start();
}
async function onPriceBarcode(code) {
  code = String(code).replace(/\D/g, '');
  if (!code) { toast('Code invalide.'); return; }
  if ($('#bc-code')) $('#bc-code').value = code;
  const out = $('#op-out'), st = $('#bc-status');
  if (st) st.innerHTML = '<span class="spin"></span> Recherche des prix pour ' + esc(code) + '…';
  try {
    const [prod, prices] = await Promise.all([
      fetch('https://world.openfoodfacts.org/api/v2/product/' + code + '.json?fields=product_name,product_name_fr,brands,quantity').then(r => r.json()).catch(() => ({})),
      fetch('https://prices.openfoodfacts.org/api/v1/prices?product_code=' + code + '&currency=EUR&order_by=-date&size=8').then(r => r.json())
    ]);
    const p = prod && prod.product;
    const name = p ? (p.product_name_fr || p.product_name || 'Produit') + (p.brands ? ' (' + p.brands.split(',')[0] + ')' : '') + (p.quantity ? ' · ' + p.quantity : '') : 'Produit ' + code;
    const items = (prices.items || []).filter(x => x.price > 0);
    if (st) st.textContent = '';
    if (!items.length) { out.innerHTML = '<p class="small"><b>' + esc(name) + '</b><br>Aucun prix relevé récemment pour ce produit.</p>'; return; }
    ui.opPrice = items[0].price;
    out.innerHTML = '<p class="small"><b>' + esc(name) + '</b></p>' +
      '<div class="banner info">Prix relevé récemment : <b>' + eur(items[0].price) + '</b> le ' + fmtShort(items[0].date) + '/' + items[0].date.slice(0, 4) + (items[0].location ? ' · ' + esc(items[0].location.osm_name || '') + (items[0].location.osm_address_city ? ' (' + esc(items[0].location.osm_address_city) + ')' : '') : '') + '</div>' +
      (items.length > 1 ? '<details><summary>Autres relevés (' + (items.length - 1) + ')</summary>' + items.slice(1).map(x => '<div class="small">' + eur(x.price) + ' · ' + fmtShort(x.date) + '/' + x.date.slice(2, 4) + (x.location ? ' · ' + esc(x.location.osm_name || '') : '') + '</div>').join('') + '</details>' : '') +
      '<label class="field" style="margin-top:10px">Utiliser ce prix pour (magasin ' + STORES[S.courses.store] + ')<select id="op-item"><option value="">— ne pas utiliser —</option>' + PRICE_ITEMS.map(it => '<option value="' + it.id + '">' + esc(it.n) + ' (' + esc(it.packLabel) + ')</option>').join('') + '</select></label>' +
      '<div class="row"><input id="op-price" inputmode="decimal" value="' + fmtNum(items[0].price, 2) + '"><button class="btn shrink" data-act="op-apply">Enregistrer</button></div>' +
      '<p class="muted small">Vérifie que la taille du paquet correspond à celle de ta liste.</p>';
  } catch (e) {
    if (st) st.innerHTML = '<span style="color:var(--bad)">Recherche impossible (pas de connexion ?).</span>';
  }
}

/* ---------- Plan cuisine ---------- */
function openCookPlan() {
  const { w } = coursesWeek();
  if (!w) return;
  const res = coursesResult(w).chosen, cp = CookPlan.build(res);
  const b = cp.breakfast, sn = cp.snack, ev = cp.evening, bx = cp.box;
  let h = '<h2>👨‍🍳 Plan cuisine du dimanche</h2><p class="muted small" style="margin-top:-6px">Semaine ' + Planning.fmtWeek(w) + ' · ' + cp.N + ' jours · plaque + micro-ondes uniquement. Matériel : 1 grande casserole, 1 poêle, ' + cp.boxes + ' boîtes, ' + cp.N + ' bocaux ou petites boîtes pour le petit-déj.</p>';
  h += '<h3>🥣 Petit-déj (préparé la veille)</h3><p class="small"><b>Overnight oats :</b> ' + b.avoine + ' g de flocons + ' + b.lait + ' ml de lait' + (b.whey ? ' + 1 dose de whey' : '') + ', mélangés dans un bocal, une nuit au frigo. Le matin, ajoute ' + (b.banane >= 1 ? '1 banane en rondelles' : 'un fruit') + '.</p>';
  if (cp.eggsTotal >= 3) h += '<p class="small"><b>Ou omelette</b> (' + Math.floor(cp.eggsTotal / 3) + ' matin' + (cp.eggsTotal >= 6 ? 's' : '') + ' avec tes ' + cp.eggsTotal + ' œufs) : 3 œufs à la poêle, 2-3 min' + (b.pain ? ', avec du pain' : '') + '. Ces jours-là, garde les flocons pour la collation.</p>';
  h += '<h3>🍽️ Midi</h3><p class="small">CROUS (' + res.nCrous + ' midi' + (res.nCrous > 1 ? 's' : '') + ') : ' + esc(CROUS_TIP) + (cp.boxes > cp.N ? ' Les jours sans CROUS, prends une boîte en plus.' : '') + '</p>';
  h += '<h3>🥤 Collation</h3><p class="small">' + [sn.whey ? '1 dose de whey dans ' + (sn.lait || 250) + ' ml de lait' : (sn.lait ? sn.lait + ' ml de lait' : ''),
    sn.pain && sn.pb ? sn.pain + ' tranche' + (sn.pain > 1 ? 's' : '') + ' de pain + ' + fmtNum(sn.pb, 1) + ' c. à s. de beurre de cacahuète' : (sn.pb ? fmtNum(sn.pb, 1) + ' c. à s. de beurre de cacahuète' : ''),
    sn.banane >= 0.5 ? 'une 2ᵉ banane' : ''].filter(Boolean).join(' · ') + '</p>';
  h += '<h3>📦 Dîners en boîtes (×' + cp.boxes + ')</h3><p class="small">Chaque boîte : <b>' + bx.fecu + ' g de riz ou de pâtes</b> (poids sec, ≈ ' + fmtNum(Math.round(bx.fecu * 2.5 / 10) * 10, 0) + ' g cuits) + ' +
    '<b>' + bx.leg + ' g de légumes surgelés</b>' + (bx.huile ? ' + ' + bx.huile + ' g d’huile (1 c. à s. ≈ 10 g)' : '') + ' + la protéine :</p><ul class="tips">' +
    bx.prot.map(p => '<li>' + (p.extra ? '' : p.n + ' boîte' + (p.n > 1 ? 's' : '') + ' : ') + '<b>' + p.g + ' g de ' + esc(p.label) + '</b>' + (p.extra ? ' dans chaque boîte' : '') + '</li>').join('') + '</ul>';
  if (ev.fb || ev.skyr) h += '<h3>🌙 Le soir</h3><p class="small">' + [ev.fb ? ev.fb + ' g de fromage blanc' : '', ev.skyr ? ev.skyr + ' g de skyr' : ''].filter(Boolean).join(' + ') + ' (avec un peu de flocons ou de banane si tu as encore faim).</p>';
  cp.sessions.forEach((s, i) => {
    const from = i === 0 ? 1 : cp.sessions[0].n + 1;
    h += '<h3>' + (i === 0 ? '🔥 Session 1 · dimanche soir (ou lundi soir en arrivant)' : '🔥 Session 2 · mercredi soir') + ' : boîtes ' + from + ' à ' + (from + s.n - 1) + '</h3><ul class="tips">' + s.items.map(x => '<li>' + esc(x) + '</li>').join('') + '</ul>' +
      '<ol class="small steps"><li>Grande casserole d’eau salée : riz 12-15 min ou pâtes 10-12 min, puis égoutte.' + (s.items.some(x => /lentilles/.test(x)) ? ' Ensuite, lentilles : 20-25 min dans l’eau (sans sel au début).' : '') + '</li>' +
      (s.items.some(x => /poulet|haché/.test(x)) ? '<li>Pendant ce temps, poêle bien chaude + 1 c. à s. d’huile : ' + [s.items.some(x => /poulet/.test(x)) ? 'poulet en dés 8-10 min (plus de rose au centre)' : '', s.items.some(x => /haché/.test(x)) ? 'steaks hachés 3-4 min par face, puis coupés en morceaux' : ''].filter(Boolean).join(', ') + '. Épices à la fin.</li>' : '<li>Assaisonne les lentilles égouttées : 1 c. à s. d’huile, sel, épices (curry ou paprika).</li>') +
      '<li>Répartis dans les boîtes : féculent, protéine, puis les légumes surgelés crus par-dessus (ils cuisent au réchauffage).</li>' +
      '<li>Laisse tiédir 30 min maximum, puis frigo.</li></ol>';
  });
  h += '<p class="small"><b>Réchauffer :</b> 3-4 min au micro-ondes, couvercle entrouvert, mélange à mi-temps.<br><b>Pourquoi 2 sessions :</b> la viande cuite se garde 3 jours au frigo.</p>' +
    '<h3>✅ Avant de repartir à Paris</h3><p class="small">Frigo vide : finis le lait, le fromage blanc, les œufs et les bananes le vendredi (shake ou omelette). Seuls les produits secs restent à Lyon : mets à jour la liste « Stock de Lyon ».</p>' +
    '<div class="sheet-actions"><button class="btn" data-act="close-sheet">Fermer</button></div>';
  openSheet(h);
}

/* ---------- Réglages (onglet Programme) ---------- */
function planningSettingsHtml() {
  const P = S.planning, t = todayKey();
  let h = '<div class="card" id="planning-card"><h2>Planning Lyon / Paris</h2><p class="muted small" style="margin-top:-6px">Semaines IAE à Lyon. Toutes les autres semaines = Paris.</p>';
  Planning.weeks(S).forEach(w => {
    h += '<div class="prog-item' + (w.end < t ? ' past' : '') + '"><div class="main" data-act="week-edit" data-id="' + w.id + '"><b>' + Planning.fmtWeek(w) + '</b>' + (w.note ? ' <span class="muted small">· ' + esc(w.note) + '</span>' : '') + '</div>' +
      '<button class="icon-btn shrink" data-act="week-edit" data-id="' + w.id + '">✎</button><button class="icon-btn shrink" data-act="week-del" data-id="' + w.id + '">✕</button></div>';
  });
  h += '<div class="spacer"></div><button class="btn ghost block" data-act="week-edit" data-id="">+ Ajouter une semaine</button>';
  h += '<h3>Forcer un jour</h3><div class="row"><input type="date" id="ov-date" value="' + t + '"><select id="ov-place" style="max-width:110px"><option value="lyon">Lyon</option><option value="paris">Paris</option></select><button class="btn shrink" data-act="ov-add">OK</button></div>';
  const ov = Object.keys(P.overrides).sort();
  if (ov.length) h += ov.map(k => '<div class="list-item"><div class="main small">' + cap1(fmtDate(k)) + ' → <b>' + placeLabel(P.overrides[k]) + '</b></div><button class="icon-btn shrink" data-act="ov-del" data-k="' + k + '">✕</button></div>').join('');
  h += '<h3>Salles</h3><label class="field">À Lyon<input id="gym-lyon" value="' + esc(P.gyms.lyon) + '"></label><label class="field">À Paris<input id="gym-paris" value="' + esc(P.gyms.paris) + '"></label>' +
    '<div class="row"><button class="btn ghost" data-act="gyms-save">Enregistrer les salles</button><button class="btn ghost" data-act="planning-reset">Planning de départ</button></div></div>';
  return h;
}
function coursesSettingsHtml() {
  const C = S.courses;
  const n = (id, v) => '<input id="' + id + '" inputmode="decimal" value="' + fmtNum(v, 2) + '">';
  let h = '<div class="card"><h2>Courses</h2><h3 style="margin-top:0">Coefficients de prix (par rapport à Lidl)</h3><div class="grid3">' +
    ['aldi', 'superu', 'franprix'].map(k => '<label class="field">' + STORES[k] + n('coef-' + k, C.coefs[k]) + '</label>').join('') + '</div>' +
    '<label class="field">Doses de whey par jour (déjà chez toi)<input id="whey-doses" inputmode="numeric" value="' + C.wheyDoses + '"></label>' +
    '<h3>Repas CROUS (kcal · protéines · glucides · lipides)</h3>';
  ['leger', 'normal', 'copieux'].forEach(k => {
    const c = C.crous[k];
    h += '<div class="muted small">' + c.label + '</div><div class="grid4">' + ['k', 'p', 'c', 'f'].map(f => '<input id="cr-' + k + '-' + f + '" inputmode="decimal" value="' + fmtNum(c[f], 1) + '">').join('') + '</div><div class="spacer"></div>';
  });
  h += '<button class="btn block" data-act="courses-settings-save">Enregistrer</button></div>';
  return h;
}
function openWeekEditor(id) {
  const w = S.planning.weeks.find(x => x.id === id) || { id: '', start: todayKey(), end: addDays(todayKey(), 4), note: '' };
  openSheet('<h2>' + (id ? 'Modifier la semaine' : 'Nouvelle semaine à Lyon') + '</h2>' +
    '<div class="grid2"><label class="field">Premier jour<input type="date" id="wk-start" value="' + w.start + '"></label><label class="field">Dernier jour<input type="date" id="wk-end" value="' + w.end + '"></label></div>' +
    '<label class="field">Note (facultatif)<input id="wk-note" value="' + esc(w.note || '') + '" placeholder="ex. partiels"></label>' +
    '<div class="sheet-actions"><button class="btn ghost" data-act="close-sheet">Annuler</button><button class="btn good" data-act="week-save" data-id="' + esc(w.id) + '">Enregistrer</button></div>');
}

/* ---------- Actions ---------- */
const COURSES_ACT = {
  'where': () => openWhereSheet(),
  'force-today': el => {
    const t = todayKey(), p = el.dataset.p;
    if (p) S.planning.overrides[t] = p; else delete S.planning.overrides[t];
    save(); closeSheet(); render(); toast(p ? 'Aujourd’hui : ' + placeLabel(p) : 'Planning automatique');
  },
  'goto-planning': () => { closeSheet(); setTab('programme'); setTimeout(() => { const c = $('#planning-card'); if (c) c.scrollIntoView({ block: 'start' }); }, 50); },
  'goto-courses': () => setTab('courses'),
  'meal-crous': () => openSheet(crousCardHtml(false).replace('class="card crous"', 'class="crous"') + '<div class="sheet-actions"><button class="btn ghost" data-act="close-sheet">Fermer</button></div>'),
  'crous-add': el => { closeSheet(); addCrous(el.dataset.v); },
  'courses-store': el => { S.courses.store = el.dataset.s; save(); render(); },
  'courses-budget': el => { S.courses.budget = +el.dataset.b; save(); render(); },
  'courses-eco-on': () => { S.courses.eco = true; save(); render(); },
  'step': el => {
    const { w } = coursesWeek(); if (!w) return;
    const pr = weekParams(w), d = +el.dataset.d;
    if (el.dataset.k === 'days') {
      const v = clamp(pr.days + d, 1, 7); S.courses.days[w.id] = v;
      if (pr.crousDays > v) S.courses.crousDays[w.id] = v;
    } else S.courses.crousDays[w.id] = clamp(pr.crousDays + d, 0, pr.days);
    save(); render();
  },
  'cook-plan': () => openCookPlan(),
  'prot-rank': () => openRanking(),
  'price-list': () => { ui.priceStore = S.courses.store; openPriceList(); },
  'price-store': el => { ui.priceStore = el.dataset.s; openPriceList(); },
  'price-reset': () => {
    const st = ui.priceStore || S.courses.store;
    if (!confirm('Remettre les prix estimés pour ' + STORES[st] + ' ?')) return;
    S.courses.prices[st] = {}; S.courses.priceDates[st] = {}; save(); openPriceList(); render();
  },
  'receipt': () => openReceipt(),
  'receipt-analyze': el => analyzeReceipt(el),
  'receipt-apply': () => applyReceipt(),
  'price-barcode': () => openPriceBarcode(),
  'price-bc-lookup': () => { Scanner.stop(); onPriceBarcode($('#bc-code').value); },
  'op-apply': () => {
    const id = $('#op-item').value, v = parseNum($('#op-price').value);
    if (!id) { toast('Choisis l’article de ta liste.'); return; }
    if (!(v > 0)) { toast('Prix invalide.'); return; }
    Prices.set(S, id, S.courses.store, Math.round(v * 100) / 100); save(); render(); toast('Prix enregistré : ' + itemById(id).n);
  },
  'paris-reset': () => { S.courses.parisBought = {}; save(); render(); },
  'week-edit': el => openWeekEditor(el.dataset.id),
  'week-save': el => {
    const start = $('#wk-start').value, end = $('#wk-end').value, note = $('#wk-note').value.trim();
    if (!start || !end || end < start) { toast('Vérifie les dates (le dernier jour après le premier).'); return; }
    if (daysBetween(start, end) > 13) { toast('Une semaine fait au plus 14 jours.'); return; }
    const id = el.dataset.id;
    if (id) Object.assign(S.planning.weeks.find(x => x.id === id), { start, end, note });
    else S.planning.weeks.push({ id: 'w' + uid(), start, end, note });
    save(); closeSheet(); render(); toast('Planning enregistré');
  },
  'week-del': el => {
    const w = S.planning.weeks.find(x => x.id === el.dataset.id);
    if (!w || !confirm('Supprimer la semaine du ' + Planning.fmtWeek(w) + ' ?')) return;
    S.planning.weeks = S.planning.weeks.filter(x => x.id !== w.id); save(); render();
  },
  'ov-add': () => {
    const k = $('#ov-date').value, p = $('#ov-place').value;
    if (!k) { toast('Choisis une date.'); return; }
    S.planning.overrides[k] = p; save(); render(); toast(cap1(fmtDate(k)) + ' : ' + placeLabel(p));
  },
  'ov-del': el => { delete S.planning.overrides[el.dataset.k]; save(); render(); },
  'gyms-save': () => {
    S.planning.gyms.lyon = $('#gym-lyon').value.trim() || DEFAULT_GYMS.lyon;
    S.planning.gyms.paris = $('#gym-paris').value.trim() || DEFAULT_GYMS.paris;
    save(); render(); toast('Salles enregistrées');
  },
  'planning-reset': () => {
    if (!confirm('Remettre le planning de départ (semaines IAE 2026-2027) ? Les jours forcés sont aussi effacés.')) return;
    const g = S.planning.gyms; S.planning = defaultPlanning(); S.planning.gyms = g; save(); render(); toast('Planning de départ restauré');
  },
  'courses-settings-save': () => {
    const C = S.courses, num = id => parseNum($('#' + id).value);
    ['aldi', 'superu', 'franprix'].forEach(k => { const v = num('coef-' + k); if (v > 0 && v < 3) C.coefs[k] = v; });
    const wd = Math.round(num('whey-doses')); if (wd >= 0 && wd <= 4) C.wheyDoses = wd;
    ['leger', 'normal', 'copieux'].forEach(k => ['k', 'p', 'c', 'f'].forEach(f => { const v = num('cr-' + k + '-' + f); if (v >= 0) C.crous[k][f] = v; }));
    save(); render(); toast('Réglages des courses enregistrés');
  }
};
const DEFAULT_GYMS = defaultPlanning().gyms;

const COURSES_CHANGE = {
  'courses-week': el => { ui.coursesWeek = el.value; render(); },
  'budget-free': el => { const v = parseNum(el.value); if (v > 0) { S.courses.budget = Math.round(v * 100) / 100; save(); render(); } },
  'courses-eco': el => { S.courses.eco = el.checked; save(); render(); },
  'stock': el => { if (el.checked) S.courses.stock[el.dataset.id] = true; else delete S.courses.stock[el.dataset.id]; save(); render(); },
  'bought': el => { if (el.checked) S.courses.bought[el.dataset.id] = true; else delete S.courses.bought[el.dataset.id]; save(); render(); },
  'paris-bought': el => { if (el.checked) S.courses.parisBought[el.dataset.id] = true; else delete S.courses.parisBought[el.dataset.id]; save(); render(); },
  'price-set': el => {
    const v = parseNum(el.value), st = ui.priceStore || S.courses.store;
    if (!(v > 0)) { toast('Prix invalide.'); return; }
    Prices.set(S, el.dataset.id, st, Math.round(v * 100) / 100); save(); render();
    const y = $('#sheet').scrollTop; openPriceList(); $('#sheet').scrollTop = y;
    toast('Prix enregistré (' + STORES[st] + ')');
  },
  'receipt-photo': async el => {
    const file = el.files && el.files[0]; if (!file) return;
    try {
      ui.receipt.b64 = await imageFileToBase64(file, 1600);
      const img = $('#rc-prev'); img.src = 'data:image/jpeg;base64,' + ui.receipt.b64; img.hidden = false;
    } catch (e) { toast(e.message); }
  }
};


/* ---------- Mes produits (remplacements, je n'aime pas) ---------- */
function openMyProducts() {
  const C = S.courses;
  let h = '<h2>🔁 Mes produits</h2><p class="muted small" style="margin-top:-6px">Choisis ce que tu préfères acheter. L’appli recalcule les quantités pour garder les mêmes protéines (ou glucides). « Je n’aime pas » retire un produit de toutes les listes.</p>';
  Swaps.bases().forEach(b => {
    const cur = Swaps.resolve(S, b.id);
    const opts = [b].concat(Swaps.altsOf(b.id));
    h += '<div class="recipe"><div class="muted small">À la place de : ' + esc(b.n) + '</div>' + opts.map(it =>
      '<div class="item-row"><label class="grow" style="display:flex;gap:8px;align-items:center"><input type="radio" name="sw-' + b.id + '" data-change="swap" data-base="' + b.id + '" data-id="' + it.id + '"' + (cur === it.id ? ' checked' : '') + (C.exclude[it.id] ? ' disabled' : '') + ' style="width:auto;min-height:0">' +
      '<span class="' + (C.exclude[it.id] ? 'excl' : '') + '">' + esc(it.n) + '<br><span class="muted small">' + esc(it.packLabel) + ' · ' + eur(Prices.get(S, it.id)) + (it.m && it.m[1] >= 5 ? ' · ' + eur(Prices.per20(S, it.id)) + ' / 20 g prot.' : '') + '</span></span></label>' +
      '<button class="btn small ' + (C.exclude[it.id] ? '' : 'ghost') + '" data-act="exclude" data-id="' + it.id + '">' + (C.exclude[it.id] ? 'Exclu ✕' : 'Je n’aime pas') + '</button></div>').join('') + '</div>';
  });
  h += '<div class="sheet-actions"><button class="btn" data-act="close-sheet">Terminé</button></div>';
  const y = $('#sheet').scrollTop;
  openSheet(h);
  $('#sheet').scrollTop = y;
}

/* ---------- Recettes ---------- */
function recipeAvailable(r, res) {
  const C = S.courses;
  const have = id => (res && res.lines.some(l => l.id === id || l.base === id)) || C.stock[id] || (itemById(id) && itemById(id).owned) || Swaps.resolve(S, id) !== id && C.stock[Swaps.resolve(S, id)];
  return r.needs.every(id => id === 'epices' || id === 'huile' ? true : have(id));
}
function openRecipes(all) {
  const { w } = coursesWeek();
  const res = w ? coursesResult(w).chosen : null;
  const excluded = r => r.needs.some(id => S.courses.exclude[id]);
  let list = RECIPES.filter(r => !excluded(r));
  const ok = list.filter(r => recipeAvailable(r, res));
  if (!all) list = ok.length ? ok : list;
  let h = '<h2>🍳 Recettes plaque + micro-ondes</h2><div class="seg"><button data-act="recipes" class="' + (all ? '' : 'on') + '">Avec ma liste (' + ok.length + ')</button><button data-act="recipes" data-all="1" class="' + (all ? 'on' : '') + '">Toutes (' + RECIPES.filter(r => !excluded(r)).length + ')</button></div>';
  list.forEach((r, k) => {
    const idx = RECIPES.indexOf(r);
    h += '<details class="recipe"><summary><b>' + esc(r.n) + '</b> <span class="muted small">· ' + esc(r.t) + '</span><div class="macros">' + macroLine(r) + '</div></summary>' +
      '<div class="small"><b>Ingrédients (1 portion)</b><ul class="tips">' + r.ing.map(x => '<li>' + esc(x) + '</li>').join('') + '</ul><b>Étapes</b><ol>' + r.steps.map(x => '<li>' + esc(x) + '</li>').join('') + '</ol></div>' +
      '<button class="btn small block" data-act="recipe-eat" data-i="' + idx + '">+ Ajouter à mes repas du jour</button></details>';
  });
  h += '<div class="sheet-actions"><button class="btn" data-act="close-sheet">Fermer</button></div>';
  openSheet(h);
}

Object.assign(COURSES_ACT, {
  'my-products': () => openMyProducts(),
  'exclude': el => { const C = S.courses, id = el.dataset.id; if (C.exclude[id]) delete C.exclude[id]; else C.exclude[id] = true; save(); render(); openMyProducts(); },
  'recipes': el => openRecipes(!!el.dataset.all),
  'recipe-eat': el => { const r = RECIPES[+el.dataset.i]; ui.mealDate = todayKey(); openMealForm({ name: r.n, k: r.k, p: r.p, c: r.c, f: r.f, source: 'recette' }); }
});
Object.assign(COURSES_CHANGE, {
  'swap': el => { const C = S.courses; if (el.dataset.id === el.dataset.base) delete C.swap[el.dataset.base]; else C.swap[el.dataset.base] = el.dataset.id; save(); render(); openMyProducts(); }
});
