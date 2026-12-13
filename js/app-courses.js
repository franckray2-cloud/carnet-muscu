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
  const tip = crousTipOf(ui.mealDate);
  if (tip) h += '<p class="small" style="margin-bottom:0">💡 <b>Aujourd’hui :</b> ' + esc(tip.tip) + (tip.carry ? ' À emporter : ' + esc(tip.carry.join(', ')) + '.' : '') + '</p>';
  else if (!compact) h += '<p class="small" style="margin-bottom:0">💡 ' + esc(CROUS_TIP) + '</p>';
  h += '<p class="muted small" style="margin-bottom:0">Ajouté en un clic, puis touche le repas dans la liste pour corriger les valeurs. Valeurs par défaut modifiables dans Programme → Courses.</p>';
  return h + '</div>';
}
/* Conseil CROUS du jour, tiré du plan de la semaine (2 accompagnements à choisir, complément à emporter). */
function crousTipOf(k) {
  try {
    const w = Stay.around(S, k); if (!w) return null;
    const m = WeekPlan.build(S, w).meals.find(x => x.date === k && x.kind === 'crous');
    return m ? { tip: m.tip, carry: m.carry } : null;
  } catch (e) { return null; }
}
function addCrous(v) {
  const c = S.courses.crous[v];
  const rec = { id: uid(), date: ui.mealDate, time: nowHM(), name: 'Repas CROUS (' + c.label.toLowerCase() + ')', k: c.k, p: c.p, c: c.c, f: c.f, source: 'crous', advice: CROUS_TIP };
  S.meals.push(rec); save(); render(); toast('Ajouté : ' + rec.name + '. Touche-le pour modifier.');
}

/* ---------- Onglet Courses : ma semaine à Lyon ---------- */
const SRC = {
  crous: ['🍽️', 'CROUS'], frigo: ['🥡', 'Frigo'], session: ['🔥', 'Tout juste cuisiné'], congel: ['🧊', 'Congélateur'],
  express: ['⚡', 'Express'], veille: ['🌙', 'Préparé la veille'], maison: ['🏠', 'Maison'], vide: ['🧹', 'Vide-frigo'],
  trajet: ['🎒', 'Kit trajet'], paris: ['🎒', 'De Paris'], rapide: ['⏱️', '10 min']
};
const MEAL_NAMES = { pdj: 'Petit-déj', midi: 'Midi', collation: 'Collation', diner: 'Dîner', soir: 'Le soir', train: 'Trajet du retour', trajet: 'Trajet' };

function lyonWeeks() {
  const t = todayKey();
  return Planning.weeks(S).filter(w => Stay.dates(S, w).to >= t);
}
function lyonWeek() {
  const list = lyonWeeks();
  return list.find(x => x.id === ui.coursesWeek) || list[0] || null;
}
function stayLabel(w) { const d = Stay.dates(S, w); return dayShort(d.from) + ' → ' + dayShort(d.to); }
/* Plan de la semaine choisie (les plats choisis la première fois sont enregistrés). */
function lyonPlan(w) {
  const before = JSON.stringify(S.courses.stays[w.id] || null);
  const plan = WeekPlan.build(S, w);
  if (JSON.stringify(S.courses.stays[w.id]) !== before) save();
  return plan;
}

function renderCourses() {
  if (ui.cview === 'cook' && S.courses.cooking) return renderCookView();
  if (ui.cview === 'plan') return renderPlanView();
  if (ui.cview === 'inv') return renderInventoryView();
  const t = todayKey(), p = Planning.placeOn(S, t);
  let h = upcomingBanner();
  const cw = Planning.weekOf(S, t);
  h += '<div class="card mode ' + p + '"><div class="row"><div><div class="muted small">Cette semaine</div><h2 style="margin:2px 0">' + (p === 'lyon' ? '🏙️ Lyon' : '🏠 Paris') + '</h2>' +
    '<div class="small">Salle : ' + esc(Planning.gym(S, p)) + '</div>' +
    '<div class="muted small">' + (p === 'lyon' ? 'Un seul plein de courses en arrivant, 2 sessions cuisine, CROUS à 1 € le midi.' : 'Repas chez tes parents.') +
    (cw ? ' Semaine IAE : ' + Planning.fmtWeek(cw) + (cw.note ? ' (' + esc(cw.note) + ')' : '') + '.' : '') + '</div></div>' +
    '<button class="btn small ghost shrink" data-act="where">Changer</button></div></div>';
  if (S.courses.cooking) h += '<div class="banner warn row"><span>👨‍🍳 <b>Session cuisine en cours</b> (étape ' + (S.courses.cooking.step + 1) + ').</span><button class="btn small shrink" data-act="cook-resume">Reprendre</button></div>';
  if (p === 'paris') h += renderParisCard();
  if (!S.courses.gear.asked) h += gearCardHtml();

  const w = lyonWeek();
  if (!w) return h + '<div class="card"><h2>Ma semaine à Lyon</h2><p class="small">Aucune semaine à Lyon à venir. Ajoute-en dans Programme → Planning Lyon / Paris.</p></div>';
  const plan = lyonPlan(w), st = plan.st;
  if (S.courses.boughtWeek !== w.id) { S.courses.bought = {}; S.courses.boughtWeek = w.id; save(); }
  if (t >= addDays(plan.to, -1) && t <= plan.to && !st.inventory) {
    h += '<div class="banner warn row"><span>📦 <b>Tu repars ' + (t === plan.to ? 'aujourd’hui' : 'demain') + '</b> : fais l’inventaire du placard et du congélateur.</span><button class="btn small shrink" data-act="inv-open">Inventaire</button></div>';
  }
  h += weekCardHtml(plan);
  h += freezerCardHtml(plan);
  h += parisKitCardHtml(plan) + shoppingCardHtml(plan);
  if (plan.avg) {
    h += '<div class="card"><h2>Ce que tu manges, par jour</h2><p class="muted small" style="margin-top:-6px">Moyenne des jours complets à Lyon (sans le jour d’arrivée ni celui du départ, où une partie des repas se prend à Paris).</p>' +
      bar('Calories', plan.avg.k, S.targets.kcal, 'kcal', 'kcal') + bar('Protéines', plan.avg.p, S.targets.prot, 'g', 'prot') +
      bar('Glucides', plan.avg.c, S.targets.carb, 'g', 'carb') + bar('Lipides', plan.avg.f, S.targets.fat, 'g', 'fat') + '</div>';
  }
  h += '<div class="card"><div class="add-grid">' +
    '<button class="btn ghost" data-act="recipes"><span class="ico">🍳</span>Recettes</button>' +
    '<button class="btn ghost" data-act="prot-rank"><span class="ico">🥇</span>Protéines par prix</button>' +
    '<button class="btn ghost" data-act="inv-open"><span class="ico">📦</span>Inventaire de départ</button>' +
    '<button class="btn ghost" data-act="my-products"><span class="ico">🔁</span>Mes produits</button>' +
    '<button class="btn ghost" data-act="receipt"><span class="ico">🧾</span>Photo du ticket</button>' +
    '<button class="btn ghost" data-act="price-list"><span class="ico">🏷️</span>Prix</button></div>' +
    '<div class="spacer"></div><div class="grid2"><button class="btn ghost small" data-act="gear-open">🧰 Matériel</button><button class="btn ghost small" data-act="price-barcode">🔍 Code-barres</button></div></div>';
  return h;
}

function weekCardHtml(plan) {
  const w = plan.w, st = plan.st, list = lyonWeeks();
  const sam = addDays(plan.from, st.arrive === 'sam' ? 0 : -1), dim = addDays(sam, 1);
  const c = plan.counts;
  let h = '<div class="card"><h2>🗓️ Ma semaine à Lyon</h2>' +
    (list.length > 1 ? '<label class="field">Semaine<select data-change="courses-week">' + list.map(x => '<option value="' + x.id + '"' + (x.id === w.id ? ' selected' : '') + '>' + stayLabel(x) + (x.note ? ' · ' + esc(x.note) : '') + '</option>').join('') + '</select></label>' : '') +
    '<div class="muted small" style="margin:0 0 6px">J’arrive</div><div class="seg">' +
    '<button data-act="stay-set" data-k="arrive" data-v="sam" class="' + (st.arrive === 'sam' ? 'on' : '') + '">Samedi ' + parseDateKey(sam).getDate() + '</button>' +
    '<button data-act="stay-set" data-k="arrive" data-v="dim" class="' + (st.arrive !== 'sam' ? 'on' : '') + '">Dimanche ' + parseDateKey(dim).getDate() + '</button></div>' +
    '<div class="muted small" style="margin:0 0 6px">Je repars</div><div class="seg">' +
    '<button data-act="stay-set" data-k="leave" data-v="ven" class="' + (st.leave !== 'sam' ? 'on' : '') + '">Vendredi soir</button>' +
    '<button data-act="stay-set" data-k="leave" data-v="sam" class="' + (st.leave === 'sam' ? 'on' : '') + '">Samedi</button></div>' +
    '<p class="small" style="margin:0 0 8px"><b>' + dayLong(plan.from) + ' → ' + dayLong(plan.to) + '</b> · ' + plan.days.length + ' jours à couvrir :</p>' +
    '<div class="chips">' + [[c.pdj, 'petit-déj'], [c.crous, 'midi' + (c.crous > 1 ? 's' : '') + ' CROUS'], [c.diner, 'dîner' + (c.diner > 1 ? 's' : '')], [c.weekend, 'repas maison le midi'], [c.collation, 'collations']]
      .filter(x => x[0]).map(x => '<span class="chip">' + x[0] + ' ' + x[1] + '</span>').join('') + '</div>';
  h += '<label class="check"><input type="checkbox" data-change="stay-busy"' + (st.busy ? ' checked' : '') + '><span class="lbl">⏱️ Semaine chargée (partiels, pas le temps)<br><span class="muted small">aucune session cuisine, chaque repas en 10 min maximum</span></span></label>';
  if (plan.busy) {
    h += '<div class="banner info">⏱️ <b>Semaine chargée</b> : pas de session cuisine. Dîners et repas du week-end en 10 min maximum (micro-ondes, conserves, plats tout prêts, sandwichs). Overnight oats préparés la veille, shake le soir. ' +
      (plan.startBoxes.length ? 'Les boîtes du congélateur passent en premier. ' : '') +
      (plan.extra ? 'Surcoût par rapport à une semaine normale : <b>' + (plan.extra.consumed >= 0 ? '+' : '') + eur(plan.extra.consumed) + '</b> sur ce que tu manges (' + (plan.extra.checkout >= 0 ? '+' : '') + eur(plan.extra.checkout) + ' à la caisse).' : '') + '</div>';
    h += '<div class="grid2" style="margin-top:8px"><button class="btn" data-act="plan-open">📅 Plan jour par jour</button><button class="btn ghost" data-act="recipes" data-t="rapide">⏱️ Repas 10 min</button></div></div>';
    return h;
  }
  h += sessionRowHtml(plan, 's1') + sessionRowHtml(plan, 's2');
  h += '<label class="check"><input type="checkbox" data-change="stay-skipwed"' + (st.skipWed ? ' checked' : '') + '><span class="lbl">Je saute la session du mercredi<br><span class="muted small">le plan bascule sur le congélateur, puis sur des repas express du placard</span></span></label>';
  h += '<div class="grid2" style="margin-top:8px"><button class="btn" data-act="plan-open">📅 Plan jour par jour</button><button class="btn ghost" data-act="cook-pick">👨‍🍳 Session cuisine</button></div></div>';
  return h;
}
function sessionRowHtml(plan, which) {
  const s = plan[which];
  if (which === 's2' && !plan.s2Date) return '';
  const title = which === 's1' ? '🔥 Session 1 · ' + dayShort(s.date) + ' · 1 h 30 - 2 h' : '🔥 Session 2 · ' + dayShort(s.date) + ' · 30-40 min';
  if (!s.r) return '<div class="sess"><div class="muted small">' + title + '</div><div class="small">Aucune recette possible (vérifie « Mes produits »).</div></div>';
  const done = plan.st.done[which];
  const parts = [];
  if (s.fresh) parts.push('1 tout de suite');
  if (s.fresh > 1) parts.push((s.fresh - 1) + ' au frigo');
  if (s.boxes) parts.push(s.boxes + ' au congélateur' + (s.per > 1 ? ' (' + s.frozenPortions + ' portions en burritos)' : ''));
  return '<div class="sess' + (s.skipped ? ' off' : '') + '"><div class="row"><div class="grow"><div class="muted small">' + title + (done ? ' · ✅ faite' : '') + '</div>' +
    '<div><b>' + esc(s.r.n) + '</b> ' + (s.skipped ? '<span class="muted small">(sautée)</span>' : '× ' + s.total) + '</div>' +
    '<div class="muted small">' + (s.skipped ? 'Remplacée par le congélateur et des repas express.' : parts.join(' · ') + ' · ' + eur(Recipes.cost(S, s.r)) + ' la portion · ' + esc(CUISINES[s.r.cui])) + '</div></div>' +
    '<button class="btn small ghost shrink" data-act="menu-change" data-w="' + which + '">Changer</button></div></div>';
}

/* ---------- Congélateur ---------- */
function freezerCardHtml(plan) {
  const C = S.courses, act = Freezer.active(S);
  let h = '<div class="card"><div class="row"><h2 style="margin:0">🧊 Congélateur</h2><span class="muted small shrink">' + act.length + ' / ' + C.freezerSlots + ' places</span></div>' +
    '<div class="row" style="margin:8px 0"><span class="small grow">Places pour des boîtes repas</span><button class="icon-btn shrink" data-act="fz-slots" data-d="-1">−</button><b class="shrink" style="min-width:24px;text-align:center">' + C.freezerSlots + '</b><button class="icon-btn shrink" data-act="fz-slots" data-d="1">+</button></div>';
  if (!act.length) h += '<p class="muted small">Vide pour l’instant. La session 1 remplit les places libres (« cuisine double »).</p>';
  act.slice().sort((a, b) => (a.frozen > b.frozen ? 1 : -1)).forEach(b => {
    const exp = Freezer.expiry(b), late = exp < todayKey();
    h += '<div class="list-item"><div class="main"><div class="t">' + esc(Freezer.label(b)) + (b.arrival ? ' <span class="chip small">repas d’arrivée</span>' : '') + '</div>' +
      '<div class="s' + (late ? ' bad-t' : '') + '">congelé le ' + fmtShort(b.frozen) + ' · à manger avant le ' + fmtShort(exp) + (late ? ' (dépassé)' : '') + '</div></div>' +
      '<button class="btn small ghost shrink" data-act="fz-eat" data-id="' + b.id + '">Mangé</button></div>';
  });
  if (plan && plan.endBoxes) {
    h += '<p class="small" style="margin:8px 0 0">En repartant le ' + dayShort(plan.to) + ' : ' + (plan.endBoxes.length ? plan.endBoxes.map(b => esc(b.name)).join(', ') + '. La plus ancienne sera ton <b>repas d’arrivée</b> la prochaine fois.' : '<span class="bad-t">rien</span>. Pas de repas d’arrivée : ce sera un plat express du placard.') + '</p>';
  }
  h += '<div class="spacer"></div><button class="btn ghost block small" data-act="fz-add"' + (act.length >= C.freezerSlots ? ' disabled' : '') + '>+ Ajouter une boîte</button></div>';
  return h;
}
function openFreezerAdd() {
  const opts = RECIPES.filter(r => r.fr);
  openSheet('<h2>🧊 Ajouter une boîte</h2>' +
    '<label class="field">Contenu<select id="fz-r"><option value="">Autre (écris le nom)</option>' + opts.map(r => '<option value="' + r.key + '">' + esc(r.n) + '</option>').join('') + (opts.filter(r => r.form === 'burritos').map(r => '<option value="' + r.key + '|b">Burritos ' + esc(r.n.toLowerCase()) + '</option>').join('')) + '</select></label>' +
    '<label class="field">Nom (si « Autre »)<input id="fz-n" placeholder="ex. Lasagnes"></label>' +
    '<div class="grid2"><label class="field">Portions<select id="fz-p"><option>1</option><option>2</option></select></label><label class="field">Congelé le<input type="date" id="fz-d" value="' + todayKey() + '"></label></div>' +
    '<div class="sheet-actions"><button class="btn ghost" data-act="close-sheet">Annuler</button><button class="btn good" data-act="fz-add-save">Ajouter</button></div>');
}
function addFreezerBox(box) {
  if (Freezer.free(S) <= 0) { toast('Congélateur plein (' + S.courses.freezerSlots + ' places).'); return false; }
  S.courses.freezer.push(Object.assign({ id: uid(), portions: 1, days: 60, eaten: null, arrival: false }, box));
  return true;
}

/* ---------- Liste de courses ---------- */
function shoppingCardHtml(plan) {
  const C = S.courses;
  let h = '<div class="card"><h2>🛒 Liste de courses</h2>' +
    '<div class="seg">' + Object.keys(STORES).map(k => '<button data-act="courses-store" data-s="' + k + '" class="' + (k === C.store ? 'on' : '') + '">' + STORES[k] + '</button>').join('') + '</div>' +
    '<p class="muted small" style="margin-top:-4px">Un seul plein le ' + dayShort(plan.from) + '. Les produits secs restent au placard pour la fois suivante, le frais est calculé pour être fini avant de partir.</p>';
  const toBuy = plan.lines.filter(l => l.packs > 0);
  AISLES.forEach(a => {
    const ls = plan.lines.filter(l => l.it.aisle === a && !l.it.owned);
    if (!ls.length) return;
    h += '<div class="aisle">' + esc(a) + '</div>';
    ls.forEach(l => {
      const why = l.presence ? (l.spices ? 'Épices de la semaine : ' + l.spices.join(', ') : 'un peu pour les recettes') : 'pour la semaine : ' + fmtQty(l.id, l.need);
      const notes = l.notes.map(n => '<div class="gnote">' + esc(n) + '</div>').join('');
      if (l.packs === 0) {
        h += '<div class="gline have"><span class="gbox">✓</span><div class="main"><div>' + esc(l.it.n) + '</div><div class="muted small">déjà au placard' + (l.presence ? (l.spices ? ' · vérifie : ' + esc(l.spices.join(', ')) : '') : ' · il t’en faut ' + fmtQty(l.id, l.need)) + '</div>' + notes + '</div><span class="price muted">0 €</span></div>';
        return;
      }
      h += '<label class="gline' + (C.bought[l.id] ? ' got' : '') + '"><input type="checkbox" data-change="bought" data-id="' + l.id + '"' + (C.bought[l.id] ? ' checked' : '') + '>' +
        '<div class="main"><div><b>' + l.packs + ' ×</b> ' + esc(l.it.n) + ' <span class="muted small">(' + esc(l.it.packLabel) + ')</span></div>' +
        '<div class="muted small">' + esc(why) + ' · ' + eur(l.price) + (Prices.isCustom(S, l.id) ? ' ✎' : '') + '</div>' + notes + '</div>' +
        '<span class="price">' + eur(l.cost) + '</span></label>';
    });
  });
  const whey = plan.lines.find(l => l.id === 'whey');
  if (whey && whey.need) h += '<p class="small muted">Whey : ' + Math.round(whey.need / 30) + ' doses cette semaine (déjà chez toi).</p>';
  const got = toBuy.filter(l => C.bought[l.id]).reduce((a, l) => a + l.cost, 0);
  h += '<div class="total-box"><div class="row"><div><div class="muted small">À la caisse · ' + STORES[C.store] + '</div><div class="big-num">' + eur(plan.checkout) + '</div></div>' +
    '<div class="right small">Mangé cette semaine : <b>' + eur(plan.consumed) + '</b><br>soit <b>' + eur(plan.perDay) + ' par jour</b>' + (plan.nCrous ? '<br>+ CROUS : ' + plan.nCrous + ' × 1 €' : '') + (plan.extra ? '<br>semaine chargée : <b>' + (plan.extra.consumed >= 0 ? '+' : '') + eur(plan.extra.consumed) + '</b>' : '') + '<br><span class="muted">dans le panier : ' + eur(got) + '</span></div></div>' +
    '<p class="muted small" style="margin:6px 0 0">La différence entre la caisse et ce que tu manges, ce sont les produits secs qui restent au placard. Prix estimés' + (C.store === 'lidl' || C.store === 'aldi' ? ' (base Lidl)' : ' (base Lidl × ' + fmtNum(Prices.coef(S, C.store), 2) + ')') + ', à corriger avec tes tickets.</p></div>';
  const stockItems = PRICE_ITEMS.filter(it => it.kind === 'stock' && !it.owned).filter(it => !it.alt || plan.lines.some(l => l.id === it.id));
  h += '<details class="stock-box"' + (C.lyonOpen.stock ? ' open' : '') + '><summary><b>Mon placard à Lyon</b> <span class="muted small">(coche ce que tu as déjà)</span></summary>' +
    '<div class="stock-grid">' + stockItems.map(it => '<label class="chip-check"><input type="checkbox" data-change="stock" data-id="' + it.id + '"' + (C.stock[it.id] ? ' checked' : '') + '><span>' + esc(it.n) + '</span></label>').join('') + '</div></details>';
  return h + '</div>';
}

/* Kit trajet du jour d'arrivée : à acheter à Paris avant de partir. */
function parisKitCardHtml(plan) {
  if (!plan.parisLines || !plan.parisLines.length) return '';
  const kit = plan.meals.find(m => m.kind === 'kit');
  let h = '<div class="card"><h2>🎒 À acheter à Paris avant de partir</h2><p class="muted small" style="margin-top:-4px">Ton kit trajet du ' + dayShort(plan.from) + ' : ' +
    esc(Object.entries(kit.items).filter(([, g]) => g > 0).map(([id, g]) => qtyName(id, g)).join(' · ')) + '.</p>';
  plan.parisLines.forEach(l => {
    h += '<div class="gline"><span class="gbox">•</span><div class="main"><div><b>' + l.packs + ' ×</b> ' + esc(l.it.n) + ' <span class="muted small">(' + esc(l.it.packLabel) + ')</span></div>' +
      (l.rest > 0 ? '<div class="muted small">le reste (' + esc(fmtQty(l.id, l.rest)) + ') part avec toi à Lyon : déjà déduit de la liste de Lyon</div>' : '') + '</div><span class="price">' + eur(l.cost) + '</span></div>';
  });
  h += '<p class="small" style="margin-bottom:0">Total : <b>' + eur(plan.parisTotal) + '</b>' + (kit.shaker ? ' · prends aussi ' + esc(kit.shaker) + ' dans ton shaker' : '') + '.</p></div>';
  return h;
}

/* ---------- Matériel conseillé (une seule fois) ---------- */
const GEAR = [
  ['faitout', 'Faitout de 5 L', 'indispensable pour 4 à 6 portions d’un coup', 18],
  ['poele', 'Poêle ou sauteuse', 'pour dorer et pour les plats express', 12],
  ['boites', '6 boîtes en verre, peu profondes', 'vont au micro-ondes et au congélateur ; peu profondes = refroidissent vite', 15],
  ['alu', 'Papier aluminium', 'pour emballer les burritos', 1.5],
  ['marqueur', 'Marqueur + ruban de masquage', 'pour écrire l’étiquette de chaque boîte', 3],
  ['sacs', 'Sacs de congélation (facultatif)', 'pour congeler à plat et gagner de la place', 1.5]
];
function gearCardHtml() {
  const hv = S.courses.gear.have;
  const miss = GEAR.filter(g => !hv[g[0]] && g[0] !== 'sacs');
  return '<div class="card"><h2>🧰 Ce qu’il te faut pour le batch cooking</h2><p class="muted small" style="margin-top:-6px">Coche ce que tu as déjà à Lyon (une seule fois).</p>' +
    GEAR.map(g => '<label class="check"><input type="checkbox" data-change="gear" data-k="' + g[0] + '"' + (hv[g[0]] ? ' checked' : '') + '><span class="lbl">' + esc(g[1]) + ' <span class="muted small">≈ ' + eur(g[3]) + '</span><br><span class="muted small">' + esc(g[2]) + '</span></span></label>').join('') +
    (miss.length ? '<div class="banner warn" style="margin-top:8px">À acheter une fois : ' + miss.map(g => esc(g[1].charAt(0).toLowerCase() + g[1].slice(1))).join(', ') + ' (≈ ' + eur(miss.reduce((a, g) => a + g[3], 0)) + ').' + (!hv.faitout ? ' Sans faitout, les plats de session se font en 2 fois dans la poêle.' : '') + '</div>' : '<div class="banner good" style="margin-top:8px">Tu as tout ce qu’il faut 👌</div>') +
    '<button class="btn block" data-act="gear-done">C’est noté</button></div>';
}

/* ---------- Plan jour par jour ---------- */
function renderPlanView() {
  const w = lyonWeek(); if (!w) { ui.cview = null; return renderCourses(); }
  const plan = lyonPlan(w);
  let h = '<div class="row" style="margin-bottom:10px"><button class="btn small ghost shrink" data-act="cview" data-v="">← Retour</button><h2 class="grow" style="margin:0 0 0 8px">📅 Plan · ' + dayShort(plan.from) + ' → ' + dayShort(plan.to) + '</h2></div>';
  h += '<div class="card"><h3 style="margin-top:0">🧊 Congélateur</h3><p class="small" style="margin:0">En arrivant : ' + (plan.startBoxes.length ? plan.startBoxes.map(b => esc(Freezer.label(b))).join(', ') : 'vide') + '.<br>En repartant : ' + (plan.endBoxes.length ? plan.endBoxes.map(b => esc(b.name)).join(', ') : 'vide') + '.</p></div>';
  if (plan.riceAhead) h += '<div class="banner warn">🍚 ' + esc(RICE_WARNING) + '</div>';
  plan.byDay.forEach(d => {
    const tag = d.date === plan.from ? (plan.busy ? ' · arrivée et courses' : ' · arrivée, courses et session 1') : d.date === plan.to ? ' · départ' : d.date === plan.s2Date ? (plan.st.skipWed ? ' · session 2 sautée' : ' · session 2') : '';
    h += '<div class="card day"><h2>' + dayLong(d.date) + '<span class="muted small">' + tag + '</span></h2>';
    d.meals.forEach(m => { h += mealRowHtml(plan, m); });
    h += '<div class="day-tot small"><b>' + fmtNum(d.tot.k, 0) + '</b> kcal · <b>' + fmtNum(d.tot.p, 0) + '</b> g de protéines' + (d.full ? '' : ' <span class="muted">(avec le kit trajet ; objectif ' + fmtNum(S.targets.kcal, 0) + ' kcal)</span>') + '</div></div>';
  });
  h += '<div class="card"><h3 style="margin-top:0">Les règles du plan</h3><ul class="tips small"><li>Plat maison : au frigo, à manger dans les 3 jours (jour de cuisson = jour 0). Au froid moins de 2 h après la cuisson.</li><li>Congélateur : 2-3 mois (burritos 1 mois). Décongèle au frigo la veille ou au micro-ondes. Jamais recongeler.</li><li>Riz, pâtes, semoule, pommes de terre : cuits au moment de manger.</li><li>Pas le même menu deux semaines de suite : les plats changent automatiquement.</li></ul></div>';
  return h;
}
function mealRowHtml(plan, m) {
  const s = SRC[m.src] || ['•', ''];
  const r = recipeByKey(m.recipe);
  const sub = [];
  if (m.why) sub.push(esc(m.why));
  if (m.src === 'frigo') sub.push('cuit le ' + dayShort(plan[m.session].date) + ' · à manger au plus tard le <b>' + dayShort(m.limit) + '</b>');
  if (m.src === 'congel') sub.push('sors-le du congélateur la veille (frigo) ou décongèle au micro-ondes · ne recongèle pas');
  if ((m.src === 'frigo' || m.src === 'session' || (m.src === 'congel' && m.box && m.box.form !== 'burritos')) && r && r.side) sub.push('+ ' + fmtQty(r.side[0], r.side[1]) + ' de ' + SIDES[r.side[0]].n + ' cuits au moment (' + SIDES[r.side[0]].how + ')');
  if (m.src === 'congel' && m.box && m.box.form === 'burritos') sub.push('3-4 min au micro-ondes, sans l’alu');
  if (m.kind === 'crous') { sub.push('💡 ' + esc(m.tip)); if (m.carry) sub.push('À emporter : ' + esc(m.carry.join(', '))); }
  if ((m.kind === 'collation' || m.kind === 'soir' || m.kind === 'pdj') && m.items) {
    sub.push(esc(Object.entries(m.items).filter(([, g]) => g > 0).map(([id, g]) => qtyName(id, g)).join(' · ')));
  }
  if (m.kind === 'kit' || m.kind === 'train') {
    if (m.kind === 'kit') sub.push('À acheter à Paris avant de partir (liste dans Courses) et à manger dans le train ou avant de partir.');
    else sub.push('Acheté avec tes courses de Lyon. Prépare-le avant de fermer la porte.');
    if (m.shaker) sub.push('🥤 Shaker : ' + esc(m.shaker) + ', poudre sèche ; ajoute l’eau au moment de boire.');
  }
  if (m.kind === 'kit' || m.kind === 'train' || m.kind === 'vide') sub.push(esc(Object.entries(m.items).filter(([, g]) => g > 0).map(([id, g]) => qtyName(id, g)).join(' · ')));
  if (m.leftovers && m.leftovers.length) sub.push('🧹 Restes à finir : ' + esc(m.leftovers.map(x => qtyName(x.id, x.g)).join(', ')));
  const mm = addMacros(macrosOfItems(m.items), m.base || { k: 0, p: 0, c: 0, f: 0 });
  let btn = '';
  if (m.kind === 'crous') btn = '<button class="btn small ghost shrink" data-act="crous-toggle" data-d="' + m.date + '">Pas de CROUS</button>';
  else if (m.meal === 'midi' && plan.st.noCrous[m.date]) btn = '<button class="btn small ghost shrink" data-act="crous-toggle" data-d="' + m.date + '">CROUS</button>';
  if (r && (m.src === 'express' || m.src === 'rapide')) btn = '<button class="btn small ghost shrink" data-act="recipe-show" data-k="' + r.key + '">Recette</button>' + btn;
  return '<div class="meal-row"><div class="mr-ico">' + s[0] + '</div><div class="main"><div><span class="muted small">' + MEAL_NAMES[m.meal] + '</span> · <b>' + esc(m.label) + '</b> <span class="src src-' + m.src + '">' + s[1] + '</span></div>' +
    (sub.length ? '<div class="small mr-sub">' + sub.join('<br>') + '</div>' : '') +
    '<div class="muted small">' + fmtNum(mm.k, 0) + ' kcal · ' + fmtNum(mm.p, 0) + ' g prot.</div></div>' + btn + '</div>';
}

/* ---------- Mode « Session cuisine » ---------- */
function openCookPick() {
  const w = lyonWeek(); if (!w) return;
  const plan = lyonPlan(w);
  const b = which => {
    const s = plan[which];
    if (!s.r || (which === 's2' && (!plan.s2Date || s.skipped))) return '';
    return '<button class="btn block big" data-act="cook-start" data-w="' + which + '" style="margin-bottom:8px">' + (which === 's1' ? 'Session 1' : 'Session 2') + ' · ' + esc(s.r.n) + ' ×' + s.total + (plan.st.done[which] ? ' ✅' : '') + '</button>';
  };
  openSheet('<h2>👨‍🍳 Session cuisine</h2><p class="muted small" style="margin-top:-6px">Écran étape par étape, gros boutons, minuteurs. L’écran reste allumé pendant la session (si ton iPhone le permet).</p>' + b('s1') + b('s2') +
    '<div class="sheet-actions"><button class="btn ghost" data-act="close-sheet">Fermer</button></div>');
}
let cookWake = null, cookIv = null;
function cookKeepAwake(on) {
  try {
    if (on && !cookWake && navigator.wakeLock) navigator.wakeLock.request('screen').then(l => { cookWake = l; }).catch(() => {});
    if (!on && cookWake) { cookWake.release(); cookWake = null; }
  } catch (e) { /* pas grave */ }
}
function cookTick() {
  const ck = S.courses.cooking;
  if (!ck || !ck.timers.length) { clearInterval(cookIv); cookIv = null; return; }
  let ended = false;
  ck.timers.forEach(tm => {
    const rem = Math.ceil((tm.end - Date.now()) / 1000);
    const el = document.querySelector('.ck-timer[data-id="' + tm.id + '"] b');
    if (el) el.textContent = rem > 0 ? Math.floor(rem / 60) + ':' + pad2(rem % 60) : 'Terminé !';
    if (rem <= 0 && !tm.rang) { tm.rang = true; ended = true; toast('⏰ ' + tm.label + ' : c’est prêt'); }
  });
  if (ended) { Timer.unlockAudio(); Timer.beep(); if (navigator.vibrate) navigator.vibrate([300, 150, 300]); save(); if (ui.tab === 'courses' && ui.cview === 'cook') render(); }
}
function renderCookView() {
  const ck = S.courses.cooking, w = Planning.weeks(S).find(x => x.id === ck.wid);
  if (!w) { S.courses.cooking = null; save(); ui.cview = null; return renderCourses(); }
  const plan = WeekPlan.build(S, w), steps = CookSteps.build(S, plan, ck.which);
  if (!steps.length) { S.courses.cooking = null; save(); ui.cview = null; return renderCourses(); }
  ck.step = clamp(ck.step, 0, steps.length - 1);
  const st = steps[ck.step], s = plan[ck.which], last = ck.step === steps.length - 1;
  cookKeepAwake(true);
  if (ck.timers.length && !cookIv) cookIv = setInterval(cookTick, 1000);
  let h = '<div class="cook"><div class="row"><button class="btn small ghost shrink" data-act="cook-quit">✕ Quitter</button><div class="grow center small"><b>' + (ck.which === 's1' ? 'Session 1' : 'Session 2') + ' · ' + esc(s.r.n) + ' ×' + s.total + '</b></div></div>' +
    '<div class="ck-prog"><div style="width:' + Math.round(100 * (ck.step + 1) / steps.length) + '%"></div></div><div class="muted small center">' + (ck.step + 1) + ' / ' + steps.length + '</div>';
  if (ck.timers.length) h += '<div class="ck-timers">' + ck.timers.map(tm => '<div class="ck-timer' + (tm.rang ? ' done' : '') + '" data-id="' + tm.id + '"><span>⏱️ ' + esc(tm.label) + '</span><b>…</b><button class="icon-btn shrink" data-act="cook-timer-del" data-id="' + tm.id + '">✕</button></div>').join('') + '</div>';
  h += '<div class="card ck-step"><h2>' + esc(st.t) + '</h2><p class="ck-body">' + esc(st.body) + '</p>' +
    (st.labels ? '<div class="ck-labels">' + st.labels.map(l => '<div class="ck-label">🏷️ ' + esc(l) + '</div>').join('') + '</div>' : '') +
    (st.min ? '<button class="btn block big good" data-act="cook-timer" data-min="' + st.min + '" data-l="' + esc(st.tl || st.t) + '">⏱️ Lancer ' + st.min + ' min</button>' : '') + '</div>';
  h += '<div class="ck-nav"><button class="btn big ghost" data-act="cook-step" data-d="-1"' + (ck.step ? '' : ' disabled') + '>◀ Avant</button>' +
    (last ? '<button class="btn big good" data-act="cook-done">✅ Terminé</button>' : '<button class="btn big" data-act="cook-step" data-d="1">Suivant ▶</button>') + '</div>';
  if (last && s.boxes) h += '<p class="muted small center">« Terminé » range ' + s.boxes + ' boîte' + (s.boxes > 1 ? 's' : '') + ' dans ton congélateur.</p>';
  setTimeout(cookTick, 0);
  return h + '</div>';
}
function finishCooking() {
  const ck = S.courses.cooking, w = Planning.weeks(S).find(x => x.id === ck.wid);
  if (w) {
    const plan = WeekPlan.build(S, w), s = plan[ck.which], st = Stay.ensure(S, w);
    let n = 0;
    for (let i = 0; i < s.boxes; i++) {
      const bur = s.r.form === 'burritos';
      if (addFreezerBox({ name: bur ? BURRITO.name + ' ' + s.r.n.toLowerCase() : s.r.n, recipe: s.r.key, form: bur ? 'burritos' : '', portions: s.per, frozen: todayKey(), days: bur ? BURRITO.days : 60, wid: w.id })) n++;
    }
    st.done[ck.which] = todayKey();
    toast('Bravo 👏 ' + (n ? n + ' boîte' + (n > 1 ? 's' : '') + ' au congélateur.' : 'Session terminée.'));
  }
  S.courses.cooking = null; save(); cookKeepAwake(false); ui.cview = null; render();
}

/* ---------- Inventaire de départ ---------- */
function renderInventoryView() {
  const w = Stay.around(S, todayKey()) || lyonWeek();
  if (!w) { ui.cview = null; return renderCourses(); }
  const plan = lyonPlan(w), C = S.courses;
  let h = '<div class="row" style="margin-bottom:10px"><button class="btn small ghost shrink" data-act="cview" data-v="">← Retour</button><h2 class="grow" style="margin:0 0 0 8px">📦 Inventaire de départ</h2></div>' +
    '<p class="muted small">Avant de repartir le ' + dayShort(plan.to) + ' : coche ce qui reste. La liste de la semaine suivante en tient compte.</p>';
  h += '<div class="card"><h2>a) Au placard</h2><div class="stock-grid">' + PRICE_ITEMS.filter(it => it.kind === 'stock' && !it.owned).map(it => '<label class="chip-check"><input type="checkbox" class="inv-stock" data-id="' + it.id + '"' + (C.stock[it.id] ? ' checked' : '') + '><span>' + esc(it.n) + '</span></label>').join('') + '</div></div>';
  const act = Freezer.active(S);
  h += '<div class="card"><h2>b) Au congélateur</h2>' + (act.length ? act.map(b => '<div class="list-item"><label class="grow" style="display:flex;gap:8px;align-items:center"><input type="checkbox" class="inv-fz" data-id="' + b.id + '" checked style="width:auto;min-height:0"><span>' + esc(Freezer.label(b)) + '<br><span class="muted small">congelé le ' + fmtShort(b.frozen) + ' · avant le ' + fmtShort(Freezer.expiry(b)) + '</span></span></label>' +
    '<label class="small shrink"><input type="radio" name="inv-arr" value="' + b.id + '"' + (b.arrival ? ' checked' : '') + ' style="width:auto;min-height:0"> repas d’arrivée</label></div>').join('') + '<p class="muted small">Décoche ce que tu as mangé. Choisis la boîte de ton <b>repas d’arrivée</b> : l’appli la garde pour ton premier repas la prochaine fois.</p>'
    : '<p class="small">Vide. 💡 Si tu peux, laisse 1-2 portions de ton dernier plat au congélateur pour ton repas d’arrivée (ajoute-les ici avec « + Ajouter une boîte »).</p><button class="btn ghost small" data-act="fz-add">+ Ajouter une boîte</button>') + '</div>';
  const fresh = plan.lines.filter(l => l.it.kind === 'frais' && l.packs > 0 && l.it.m);
  h += '<div class="card"><h2>c) Frais au frigo</h2><p class="muted small" style="margin-top:-6px">Coche ce qu’il reste : il faut le finir avant de partir (rien ne tient jusqu’à ton retour).</p>' +
    fresh.map(l => '<label class="chip-check"><input type="checkbox" class="inv-fresh" data-n="' + esc(l.it.n) + '"><span>' + esc(l.it.n) + '</span></label>').join('') +
    (plan.leftovers.length ? '<div class="banner warn" style="margin-top:8px">D’après le plan, il devrait rester : ' + esc(plan.leftovers.map(x => qtyName(x.id, x.g)).join(', ')) + '. Mange-le au vide-frigo du ' + dayShort(plan.to) + '.</div>' : '') + '</div>';
  h += '<button class="btn block big good" data-act="inv-save" data-w="' + w.id + '">✅ Enregistrer l’inventaire</button>';
  return h;
}
function saveInventory(wid) {
  const C = S.courses;
  document.querySelectorAll('.inv-stock').forEach(el => { if (el.checked) C.stock[el.dataset.id] = true; else delete C.stock[el.dataset.id]; });
  const arr = document.querySelector('input[name="inv-arr"]:checked');
  document.querySelectorAll('.inv-fz').forEach(el => {
    const b = C.freezer.find(x => x.id === el.dataset.id); if (!b) return;
    if (!el.checked) b.eaten = todayKey();
    b.arrival = !!(arr && arr.value === b.id && el.checked);
  });
  const left = Array.from(document.querySelectorAll('.inv-fresh:checked')).map(el => el.dataset.n.toLowerCase());
  const w = Planning.weeks(S).find(x => x.id === wid);
  if (w) Stay.ensure(S, w).inventory = todayKey();
  C.freezer = C.freezer.filter(b => !b.eaten || daysBetween(b.eaten, todayKey()) < 120);
  save(); ui.cview = null; render();
  if (left.length) openSheet('<h2>⚠️ Du frais à finir</h2><p>Il reste : <b>' + esc(left.join(', ')) + '</b>.</p><p class="small">Ça ne tiendra pas jusqu’à ton retour : mange-le avant de partir (omelette, tartines, shake, fromage blanc dans le train) ou donne-le à un coloc.</p><div class="sheet-actions"><button class="btn" data-act="close-sheet">OK</button></div>');
  else toast('Inventaire enregistré 👍');
}

/* ---------- Changer de plat ---------- */
function openMenuChange(which) {
  const w = lyonWeek(); if (!w) return;
  const st = Stay.ensure(S, w), tag = which === 's1' ? 's1' : 's2';
  const prev = Stay.prev(S, w), ps = prev ? S.courses.stays[prev.id] || {} : {};
  const list = Recipes.list(S, tag).map(r => ({ r, c: Recipes.cost(S, r), m: Recipes.macros(r) })).sort((a, b) => a.c - b.c);
  openSheet('<h2>' + (which === 's1' ? 'Plat de la session 1' : 'Plat de la session 2') + '</h2><p class="muted small" style="margin-top:-6px">' + (which === 's1' ? 'Jour d’arrivée : plats mijotés qui se congèlent.' : 'Mercredi soir, 30-40 min : protéines qui se gardent jusque-là (légumineuses, œufs, saucisses fumées).') + ' Rangés du moins cher au plus cher, par portion avec le féculent.</p>' +
    list.map(x => '<button class="pick-row' + (st[which] === x.r.key ? ' on' : '') + '" data-act="menu-pick" data-w="' + which + '" data-k="' + x.r.key + '"><div class="main"><div><b>' + esc(x.r.n) + '</b>' + ([ps.s1, ps.s2].includes(x.r.key) ? ' <span class="muted small">(semaine dernière)</span>' : '') + '</div>' +
      '<div class="muted small">' + esc(CUISINES[x.r.cui]) + ' · ' + esc(x.r.time) + (x.r.form === 'burritos' ? ' · burritos possibles' : '') + '</div><div class="small">' + fmtNum(x.m.k, 0) + ' kcal · ' + fmtNum(x.m.p, 0) + ' g prot.</div></div><b class="shrink">' + eur(x.c) + '</b></button>').join('') +
    '<div class="sheet-actions"><button class="btn ghost" data-act="close-sheet">Fermer</button></div>');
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

/* ---------- Classement protéines (prix pour 100 g de protéines) ---------- */
function protRanking() {
  return PRICE_ITEMS.filter(it => it.m && it.m[1] >= 5 && it.pack && !['pain', 'pates', 'riz', 'semoule', 'avoine', 'baguette', 'wraps', 'petitspois'].includes(it.id) && !S.courses.exclude[it.id])
    .map(it => ({ it, cost: Prices.get(S, it.id) / (it.pack * it.m[1] / 100) * 100, grams: 100 / (it.m[1] / 100) }))
    .sort((a, b) => a.cost - b.cost);
}
function openRanking() {
  const rk = protRanking();
  openSheet('<h2>🥇 Protéines par prix</h2><p class="muted small" style="margin-top:-6px">Prix pour <b>100 g de protéines</b>, avec tes prix ' + STORES[S.courses.store] + '. L’appli choisit les plats et les compléments les moins chers d’abord. Les cuisses de poulet passent devant les filets : moins chères et meilleures en mijoté.</p>' +
    rk.map((x, i) => '<div class="list-item"><div class="main"><div class="t">' + (i + 1) + '. ' + esc(x.it.n) + (x.it.owned ? ' <span class="muted small">(tu en as)</span>' : '') + '</div>' +
      '<div class="s">≈ ' + fmtQty(x.it.id, x.grams) + (x.it.id === 'cuisses' ? ' (avec les os)' : '') + ' pour 100 g de protéines · ' + fmtNum(x.grams / 100 * x.it.m[0], 0) + ' kcal' + (x.it.m[3] > 25 ? ' · beaucoup de gras' : '') + '</div></div>' +
      '<b class="shrink">' + eur(x.cost) + '</b></div>').join('') +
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
    ['aldi', 'carrefour', 'superu', 'franprix'].map(k => '<label class="field">' + STORES[k] + n('coef-' + k, C.coefs[k]) + '</label>').join('') + '</div>' +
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
    ['aldi', 'carrefour', 'superu', 'franprix'].forEach(k => { const v = num('coef-' + k); if (v > 0 && v < 3) C.coefs[k] = v; });
    const wd = Math.round(num('whey-doses')); if (wd >= 0 && wd <= 4) C.wheyDoses = wd;
    ['leger', 'normal', 'copieux'].forEach(k => ['k', 'p', 'c', 'f'].forEach(f => { const v = num('cr-' + k + '-' + f); if (v >= 0) C.crous[k][f] = v; }));
    save(); render(); toast('Réglages des courses enregistrés');
  }
};
const DEFAULT_GYMS = defaultPlanning().gyms;

const COURSES_CHANGE = {
  'courses-week': el => { ui.coursesWeek = el.value; render(); },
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
function recipeDetailHtml(r) {
  const m = Recipes.macros(r), c = Recipes.cost(S, r);
  const ing = r.ing.map(([id, g, fl]) => { const it = itemById(id); return '<li>' + (g ? fmtQty(id, g) + ' ' + (it.unit ? '' : esc(it.n.toLowerCase())) : esc(it.n)) + (fl === 'serve' ? ' <span class="muted">(au moment de manger)</span>' : '') + '</li>'; }).join('') +
    (r.side ? '<li>' + fmtQty(r.side[0], r.side[1]) + ' de ' + SIDES[r.side[0]].n + ' <span class="muted">(poids sec, cuit au moment : ' + SIDES[r.side[0]].how + ')</span></li>' : '');
  return '<div class="small"><div class="chips">' + r.tags.map(t => '<span class="chip">' + RECIPE_TAGS[t] + '</span>').join('') + '<span class="chip">' + (r.fr ? '❄️ se congèle' : 'ne se congèle pas') + '</span><span class="chip">' + esc(CUISINES[r.cui]) + '</span><span class="chip">⏱️ ' + esc(r.time) + '</span></div>' +
    '<p style="margin:6px 0">Par portion : ' + macroLine(m) + ' · <b>' + eur(c) + '</b></p>' +
    (r.tip ? '<p class="muted">💡 ' + esc(r.tip) + '</p>' : '') +
    '<b>Ingrédients (1 portion)</b><ul class="tips">' + ing + '</ul>' + (r.spices ? '<p class="muted">Épices : ' + esc(r.spices.join(', ')) + '</p>' : '') +
    '<b>Étapes</b> <span class="muted">(quantités pour 1 portion ; la session cuisine les calcule pour toute la semaine)</span><ol>' + r.steps.map(([t]) => '<li>' + esc(t.replace(/\{(\w+)\}/g, (a, id) => { const x = r.ing.find(i => i[0] === id); const it = itemById(id); return x && x[1] ? fmtQty(id, x[1]) + (it.unit ? '' : ' de ' + it.n.replace(/\s*\(.*\)$/, '').toLowerCase()) : (it ? it.n.replace(/\s*\(.*\)$/, '').toLowerCase() : id); })) + '</li>').join('') + '</ol>' +
    (r.form === 'burritos' ? '<p class="muted">🌯 Se transforme en burritos pour le congélateur (2 par portion, 1 mois, 3-4 min au micro-ondes). ' + esc(RICE_WARNING) + '</p>' : '') + '</div>';
}
function openRecipes(tag) {
  tag = tag || ui.recTag || 's1'; ui.recTag = tag;
  const list = RECIPES.filter(r => (tag === 'all' || r.tags.includes(tag)) && !Recipes.excluded(S, r));
  let h = '<h2>🍳 Recettes</h2><p class="muted small" style="margin-top:-6px">' + RECIPES.length + ' recettes plaque 3 feux + micro-ondes, caloriques et pas chères. Calories et coûts calculés avec tes prix.</p>' +
    '<div class="seg">' + [['s1', 'Session 1'], ['s2', 'Session 2'], ['express', 'Express'], ['rapide', '10 min'], ['pdj', 'Petit-déj'], ['collation', 'Collations'], ['all', 'Toutes']].map(([k, l]) => '<button data-act="recipes" data-t="' + k + '" class="' + (k === tag ? 'on' : '') + '">' + l + '</button>').join('') + '</div>';
  list.forEach(r => {
    const m = Recipes.macros(r);
    h += '<details class="recipe"><summary><b>' + esc(r.n) + '</b> <span class="muted small">· ' + (r.fr ? '❄️ · ' : '') + eur(Recipes.cost(S, r)) + '</span><div class="macros">' + fmtNum(m.k, 0) + ' kcal · ' + fmtNum(m.p, 0) + ' g prot. · ' + esc(CUISINES[r.cui]) + '</div></summary>' +
      recipeDetailHtml(r) + '<button class="btn small block" data-act="recipe-eat" data-k="' + r.key + '">+ Ajouter à mes repas du jour</button></details>';
  });
  h += '<div class="sheet-actions"><button class="btn" data-act="close-sheet">Fermer</button></div>';
  openSheet(h);
}
function openRecipe(key) {
  const r = recipeByKey(key); if (!r) return;
  openSheet('<h2>' + esc(r.n) + '</h2>' + recipeDetailHtml(r) + '<div class="sheet-actions"><button class="btn ghost" data-act="close-sheet">Fermer</button><button class="btn" data-act="recipe-eat" data-k="' + r.key + '">+ À mes repas</button></div>');
}

Object.assign(COURSES_ACT, {
  'my-products': () => openMyProducts(),
  'exclude': el => { const C = S.courses, id = el.dataset.id; if (C.exclude[id]) delete C.exclude[id]; else C.exclude[id] = true; save(); render(); openMyProducts(); },
  'recipes': el => openRecipes(el.dataset.t),
  'recipe-show': el => openRecipe(el.dataset.k),
  'recipe-eat': el => { const r = recipeByKey(el.dataset.k); if (!r) return; const m = Recipes.macros(r); ui.mealDate = todayKey(); openMealForm({ name: r.n, k: Math.round(m.k), p: Math.round(m.p), c: Math.round(m.c), f: Math.round(m.f), source: 'recette' }); },
  'cview': el => { ui.cview = el.dataset.v || null; if (!ui.cview) cookKeepAwake(false); render(); window.scrollTo(0, 0); },
  'plan-open': () => { ui.cview = 'plan'; render(); window.scrollTo(0, 0); },
  'inv-open': () => { closeSheet(); ui.cview = 'inv'; if (ui.tab !== 'courses') setTab('courses'); else { render(); window.scrollTo(0, 0); } },
  'inv-save': el => saveInventory(el.dataset.w),
  'stay-set': el => { const w = lyonWeek(); if (!w) return; Stay.ensure(S, w)[el.dataset.k] = el.dataset.v; save(); render(); },
  'crous-toggle': el => { const w = lyonWeek(); if (!w) return; const st = Stay.ensure(S, w), d = el.dataset.d; if (st.noCrous[d]) delete st.noCrous[d]; else st.noCrous[d] = true; save(); render(); },
  'menu-change': el => openMenuChange(el.dataset.w),
  'menu-pick': el => { const w = lyonWeek(); if (!w) return; Stay.ensure(S, w)[el.dataset.w] = el.dataset.k; save(); closeSheet(); render(); toast('Plat changé : ' + recipeByKey(el.dataset.k).n); },
  'fz-slots': el => { S.courses.freezerSlots = clamp(S.courses.freezerSlots + (+el.dataset.d), 1, 8); save(); render(); },
  'fz-eat': el => { const b = S.courses.freezer.find(x => x.id === el.dataset.id); if (!b) return; b.eaten = todayKey(); b.arrival = false; save(); render(); toast('Boîte retirée du congélateur'); },
  'fz-add': () => openFreezerAdd(),
  'fz-add-save': () => {
    const v = $('#fz-r').value, [key, b] = v.split('|'), r = recipeByKey(key);
    const name = r ? (b ? BURRITO.name + ' ' + r.n.toLowerCase() : r.n) : $('#fz-n').value.trim();
    if (!name) { toast('Écris le nom du plat.'); return; }
    const d = $('#fz-d').value || todayKey();
    if (addFreezerBox({ name, recipe: r ? r.key : '', form: b ? 'burritos' : '', portions: +$('#fz-p').value || 1, frozen: d, days: b ? BURRITO.days : 60 })) { save(); closeSheet(); render(); toast('Ajouté au congélateur'); }
  },
  'gear-done': () => { S.courses.gear.asked = true; save(); closeSheet(); render(); },
  'gear-open': () => openSheet(gearCardHtml().replace('<div class="card">', '<div>') + '<div class="sheet-actions"><button class="btn ghost" data-act="close-sheet">Fermer</button></div>'),
  'cook-pick': () => { const w = lyonWeek(); if (w && Stay.ensure(S, w).busy) { toast('Semaine chargée : pas de session cuisine cette semaine.'); return; } openCookPick(); },
  'cook-start': el => { const w = lyonWeek(); if (!w) return; Timer.unlockAudio(); S.courses.cooking = { wid: w.id, which: el.dataset.w, step: 0, timers: [] }; save(); closeSheet(); ui.cview = 'cook'; render(); window.scrollTo(0, 0); },
  'cook-resume': () => { ui.cview = 'cook'; render(); window.scrollTo(0, 0); },
  'cook-step': el => { S.courses.cooking.step += +el.dataset.d; save(); render(); window.scrollTo(0, 0); },
  'cook-timer': el => { Timer.unlockAudio(); const ck = S.courses.cooking; ck.timers.push({ id: uid(), label: el.dataset.l, end: Date.now() + (+el.dataset.min) * 60000 }); save(); render(); },
  'cook-timer-del': el => { const ck = S.courses.cooking; ck.timers = ck.timers.filter(t => t.id !== el.dataset.id); save(); render(); },
  'cook-done': () => finishCooking(),
  'cook-quit': () => { if (!confirm('Quitter la session cuisine ? (tu pourras la reprendre)')) return; ui.cview = null; cookKeepAwake(false); render(); }
});
Object.assign(COURSES_CHANGE, {
  'swap': el => { const C = S.courses; if (el.dataset.id === el.dataset.base) delete C.swap[el.dataset.base]; else C.swap[el.dataset.base] = el.dataset.id; save(); render(); openMyProducts(); },
  'stay-busy': el => { const w = lyonWeek(); if (!w) return; Stay.ensure(S, w).busy = el.checked; save(); render(); },
  'stay-skipwed': el => { const w = lyonWeek(); if (!w) return; Stay.ensure(S, w).skipWed = el.checked; save(); render(); },
  'gear': el => { S.courses.gear.have[el.dataset.k] = el.checked; save(); if ($('#backdrop').hidden) render(); else ACT['gear-open'](); },
  'lyon-open': el => { S.courses.lyonOpen[el.dataset.k] = el.open; save(); }
});
