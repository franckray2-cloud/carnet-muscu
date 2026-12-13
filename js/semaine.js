/* Moteur « Ma semaine à Lyon » : jours d'arrivée et de départ, repas à couvrir, sessions cuisine,
   congélateur, plan jour par jour et liste de courses la moins chère qui tient les objectifs.
   Aucun affichage ici : app-courses.js s'en charge. */
'use strict';

function recipeByKey(k) { return RECIPES.find(r => r.key === k) || null; }
function dow(k) { return parseDateKey(k).getDay(); }
const DOW_SHORT = ['dim.', 'lun.', 'mar.', 'mer.', 'jeu.', 'ven.', 'sam.'];
function dayShort(k) { return DOW_SHORT[dow(k)] + ' ' + fmtShort(k); }
function dayLong(k) { return cap1(DAY_NAMES[dow(k)]) + ' ' + parseDateKey(k).getDate(); }

/* Quantité lisible : « 3 oignons », « 1,4 kg », « 250 ml ». */
function fmtQty(id, g) {
  const it = itemById(id);
  if (!it || !g) return '';
  if (it.unit) {
    if (it.unit[1] === 'L') return g >= 1000 ? fmtNum(g / 1000, 2) + ' L' : fmtNum(Math.round(g / 10) * 10, 0) + ' ml';
    const n = Math.max(0.5, Math.round(g / it.unit[0] * 2) / 2);
    return fmtNum(n, 1) + ' ' + (n > 1 ? it.unit[2] : it.unit[1]);
  }
  const u = it.ml ? ' ml' : ' g';
  if (g >= 1000) return fmtNum(g / 1000, 2) + (it.ml ? ' L' : ' kg');
  return fmtNum(g < 50 ? Math.round(g) : Math.round(g / 5) * 5, 0) + u;
}

/* « 4 tranches », « 200 ml de lait », « 80 g de flocons d’avoine ». */
function qtyName(id, g) {
  const it = itemById(id); if (!it) return '';
  const q = fmtQty(id, g);
  if (it.unit && it.unit[1] !== 'L') return q;
  const name = it.n.replace(/\s*\(.*\)$/, '').toLowerCase();
  return q + (/^[aeiouyhéèœ]/i.test(name) ? ' d’' : ' de ') + name;
}
function addItems(to, from, mult) {
  Object.entries(from || {}).forEach(([id, g]) => { to[id] = (to[id] || 0) + g * (mult == null ? 1 : mult); });
  return to;
}
function macrosOfItems(items) {
  const t = { k: 0, p: 0, c: 0, f: 0 };
  Object.entries(items || {}).forEach(([id, g]) => {
    const it = itemById(id); if (!it || !it.m || !g) return;
    const r = g / 100; t.k += it.m[0] * r; t.p += it.m[1] * r; t.c += it.m[2] * r; t.f += it.m[3] * r;
  });
  return t;
}
function addMacros(a, b) { return { k: a.k + b.k, p: a.p + b.p, c: a.c + b.c, f: a.f + b.f }; }

const Recipes = {
  /* parts : 'cook' (ce qui se cuisine en session), 'serve' (ajouté au moment), 'side' (féculent), 'all' */
  items(r, parts) {
    const o = {}, want = p => parts === 'all' || parts.includes(p);
    r.ing.forEach(([id, g, fl]) => { if (want(fl === 'serve' ? 'serve' : 'cook')) o[id] = (o[id] || 0) + g; });
    if (r.side && want('side')) o[r.side[0]] = (o[r.side[0]] || 0) + r.side[1];
    return o;
  },
  burritoItems(r) { const o = this.items(r, ['cook', 'serve']); BURRITO.add.forEach(([id, g]) => { o[id] = (o[id] || 0) + g; }); return o; },
  macros(r) { return macrosOfItems(this.items(r, 'all')); },
  /* Coût d'une portion (au prorata des paquets, avec Mes produits). */
  cost(S, r) {
    let c = 0;
    Object.entries(this.items(r, 'all')).forEach(([id, g]) => {
      const rid = Swaps.resolve(S, id), it = itemById(rid);
      if (!it || !it.pack || !g) return;
      c += Swaps.convert(g, itemById(id), it) / it.pack * Prices.get(S, rid);
    });
    return c;
  },
  /* Recette impossible : un ingrédient exclu (« Je n'aime pas ») sans remplacement. */
  excluded(S, r) { return r.ing.some(([id]) => S.courses.exclude[id] && Swaps.resolve(S, id) === id); },
  list(S, tag) { return RECIPES.filter(r => r.tags.includes(tag) && !this.excluded(S, r)); }
};

/* ---------- Le séjour : arrivée, départ, réglages de la semaine ---------- */
const Stay = {
  ensure(S, w) {
    const C = S.courses;
    if (!C.stays[w.id]) C.stays[w.id] = { arrive: 'dim', leave: 'ven', skipWed: false, busy: false, noCrous: {}, s1: '', s2: '', done: {} };
    const st = C.stays[w.id];
    if (!st.noCrous) st.noCrous = {};
    if (!st.done) st.done = {};
    return st;
  },
  dates(S, w) {
    const st = S.courses.stays[w.id] || {};
    const arrive = st.arrive === 'sam' ? 'sam' : 'dim', leave = st.leave === 'sam' ? 'sam' : 'ven';
    let from = addDays(w.start, -1);
    for (let i = 0; i < 7 && dow(from) !== (arrive === 'sam' ? 6 : 0); i++) from = addDays(from, -1);
    let to = w.end;
    for (let i = 0; i < 7 && dow(to) !== (leave === 'sam' ? 6 : 5); i++) to = addDays(to, 1);
    return { from, to, arrive, leave };
  },
  /* Séjour qui contient ce jour (du jour d'arrivée au départ). */
  around(S, k) {
    return Planning.weeks(S).find(w => { const d = this.dates(S, w); return d.from <= k && k <= d.to; }) || null;
  },
  /* Séjour en cours, sinon le prochain. */
  currentOrNext(S, k) {
    k = k || todayKey();
    return Planning.weeks(S).find(w => this.dates(S, w).to >= k) || null;
  },
  prev(S, w) { const l = Planning.weeks(S); const i = l.findIndex(x => x.id === w.id); return i > 0 ? l[i - 1] : null; },
  next(S, w) { const l = Planning.weeks(S); const i = l.findIndex(x => x.id === w.id); return i >= 0 && i < l.length - 1 ? l[i + 1] : null; }
};

/* ---------- Choix des plats : les moins chers, jamais le même menu deux semaines de suite ---------- */
const Menus = {
  pick(S, w) {
    const st = Stay.ensure(S, w);
    const prev = Stay.prev(S, w), ps = prev ? S.courses.stays[prev.id] || {} : {};
    const avoid = [ps.s1, ps.s2].filter(Boolean);
    const ok = (k, tag) => { const r = recipeByKey(k); return r && r.tags.includes(tag) && !Recipes.excluded(S, r); };
    const ranked = tag => Recipes.list(S, tag).map(r => ({ r, c: Recipes.cost(S, r) })).sort((a, b) => a.c - b.c).map(x => x.r);
    let changed = false;
    if (!ok(st.s1, 's1')) {
      const l = ranked('s1');
      st.s1 = (l.find(r => !avoid.includes(r.key)) || l[0] || {}).key || '';
      changed = true;
    }
    if (!ok(st.s2, 's2') || st.s2 === st.s1) {
      const r1 = recipeByKey(st.s1), l = ranked('s2').filter(r => r.key !== st.s1);
      st.s2 = (l.find(r => !avoid.includes(r.key) && (!r1 || r.cui !== r1.cui)) || l.find(r => !avoid.includes(r.key)) || l[0] || {}).key || '';
      changed = true;
    }
    return changed;
  }
};

/* ---------- Congélateur ---------- */
const Freezer = {
  active(S) { return S.courses.freezer.filter(b => !b.eaten); },
  expiry(b) { return addDays(b.frozen, b.days || 60); },
  label(b) { return b.name + (b.portions > 1 ? ' ×' + b.portions : ''); },
  free(S) { return Math.max(0, S.courses.freezerSlots - this.active(S).length); }
};

/* ---------- Le plan de la semaine ---------- */
const WeekPlan = {
  build(S, w, opts) {
    const C = S.courses, T = S.targets, st = Stay.ensure(S, w);
    Menus.pick(S, w);
    const { from, to } = Stay.dates(S, w);
    // Semaine chargée : pas de session cuisine, repas de 10 min maximum (le congélateur reste utilisé).
    const busy = !!st.busy && !(opts && opts.normal);
    const r1 = busy ? null : recipeByKey(st.s1), r2 = busy ? null : recipeByKey(st.s2);
    const nw = Stay.next(S, w), nextFrom = nw ? Stay.dates(S, nw).from : addDays(to, 60);
    const days = []; for (let d = from; d <= to; d = addDays(d, 1)) days.push(d);
    const school = d => d >= w.start && d <= w.end && dow(d) >= 1 && dow(d) <= 5 && !st.noCrous[d];
    const W = Math.max(0, C.wheyDoses);

    // 1. Squelette des repas
    const meals = [];
    const add = (date, meal, kind, extra) => { const m = Object.assign({ date, meal, kind, items: {}, buy: {}, src: '', label: '', notes: [] }, extra || {}); meals.push(m); return m; };
    days.forEach(d => {
      if (d === from) { add(d, 'trajet', 'kit'); add(d, 'midi', 'plat', { arrival: true }); add(d, 'collation', 'collation'); add(d, 'diner', 'plat'); add(d, 'soir', 'soir'); return; }
      add(d, 'pdj', 'pdj');
      if (d === to && st.leave === 'sam') { add(d, 'midi', 'vide'); add(d, 'train', 'train'); return; }
      add(d, 'midi', school(d) ? 'crous' : 'plat');
      if (d === to) { add(d, 'train', 'train'); return; }
      add(d, 'collation', 'collation'); add(d, 'diner', 'plat'); add(d, 'soir', 'soir');
    });

    // 2. Congélateur au début du séjour (les boîtes faites pendant le séjour sont des sorties du plan)
    const startBoxes = C.freezer.filter(b => b.frozen < from && (!b.eaten || b.eaten >= from)).sort((a, b) => (a.frozen > b.frozen ? 1 : -1));
    const pool = startBoxes.map(b => ({ b, left: b.portions || 1, must: Freezer.expiry(b) < nextFrom }));
    let s2Date = null;
    for (let d = addDays(from, 2); d < to; d = addDays(d, 1)) if (dow(d) === 3) { s2Date = d; break; }

    const takeBox = prefer => {
      const cand = pool.filter(p => p.left > 0);
      const p = (prefer === 'arrival' && cand.find(x => x.b.arrival)) || cand.find(x => x.must) || cand[0];
      if (!p) return null;
      p.left--; return p.b;
    };
    const express = busy
      ? Recipes.list(S, 'rapide').sort((a, b) => Recipes.cost(S, a) / Math.max(1, Recipes.macros(a).k) - Recipes.cost(S, b) / Math.max(1, Recipes.macros(b).k))
      : ['pates_thon', 'omelette_pdt', 'quesadillas', 'semoule_pc'].map(recipeByKey).filter(r => r && !Recipes.excluded(S, r));
    let exI = 0;
    const setExpress = (m, why) => { const r = express[exI++ % Math.max(1, express.length)]; if (!r) return; Object.assign(m, { src: busy ? 'rapide' : 'express', recipe: r.key, label: r.n, why }); };
    const setBox = (m, b) => Object.assign(m, { src: 'congel', box: b, label: b.name, recipe: b.recipe || '' });

    // 3. Repas d'arrivée
    meals.filter(m => m.arrival).forEach(m => { const b = takeBox('arrival'); if (b) { setBox(m, b); m.why = 'Repas d’arrivée'; } else setExpress(m, 'Congélateur vide : plat express du placard'); });
    const occAfterArrival = pool.filter(p => p.left > 0).length;

    // 4. Les autres plats
    const s1Max = addDays(from, 3);
    meals.filter(m => m.kind === 'plat' && !m.arrival).forEach(m => {
      const phase2 = s2Date && (m.date > s2Date || (m.date === s2Date && m.meal === 'diner'));
      if (!phase2) {
        if (r1 && m.date <= s1Max) Object.assign(m, { src: 'frigo', session: 's1', recipe: r1.key, label: r1.n, limit: s1Max });
        else { const b = takeBox(); if (b) setBox(m, b); else setExpress(m); }
        return;
      }
      if (busy) { const b = takeBox(); if (b) setBox(m, b); else setExpress(m); return; }
      if (st.skipWed) { const b = takeBox(); if (b) { setBox(m, b); m.why = 'Session du mercredi sautée'; } else setExpress(m, 'Session du mercredi sautée'); return; }
      const must = pool.find(p => p.left > 0 && p.must);
      if (must) { must.left--; setBox(m, must.b); m.why = 'À finir avant sa date limite'; return; }
      if (r2 && m.date <= addDays(s2Date, 3)) Object.assign(m, { src: 'frigo', session: 's2', recipe: r2.key, label: r2.n, limit: addDays(s2Date, 3) });
      else { const b = takeBox(); if (b) setBox(m, b); else setExpress(m); }
    });
    // Le premier plat de chaque session se mange tout juste cuit
    ['s1', 's2'].forEach(s => { const f = meals.find(m => m.session === s); if (f) f.src = 'session'; });

    // 5. Ce qui part au congélateur : session 1 « cuisine double » pour remplir les places libres (2 boîtes max),
    //    et une portion de la session 2 si sinon il ne restait rien pour ton repas d'arrivée.
    const free1 = Math.max(0, C.freezerSlots - occAfterArrival);
    const per1 = r1 && r1.form === 'burritos' ? BURRITO.perSlot : 1;
    const s1Boxes = r1 && r1.fr ? Math.min(free1, 2) : 0;
    const leftEnd = pool.filter(p => p.left > 0).length;
    const s2Used = meals.some(m => m.session === 's2');
    const s2Boxes = !st.skipWed && r2 && r2.fr && s2Used && leftEnd + s1Boxes === 0 && C.freezerSlots - leftEnd - s1Boxes > 0 ? 1 : 0;
    const per2 = r2 && r2.form === 'burritos' ? BURRITO.perSlot : 1;
    const s1 = { date: from, r: r1, fresh: meals.filter(m => m.session === 's1').length, boxes: s1Boxes, per: per1 };
    const s2 = { date: s2Date, r: r2, fresh: meals.filter(m => m.session === 's2').length, boxes: s2Boxes, per: per2, skipped: !!st.skipWed };
    [s1, s2].forEach(s => { s.frozenPortions = s.boxes * s.per; s.total = s.fresh + s.frozenPortions; });

    // 6. Contenu de chaque repas (items = pour les calories ; buy = à acheter pour ce repas)
    const oats = Recipes.items(recipeByKey('oats'), 'all');
    if (W < 1) delete oats.whey;
    meals.forEach(m => {
      if (m.kind === 'pdj') { Object.assign(m, { src: 'veille', label: 'Overnight oats (préparés la veille)', recipe: 'oats' }); m.items = Object.assign({}, oats); m.buy = Object.assign({}, oats); }
      else if (m.kind === 'collation') { Object.assign(m, { src: 'maison', label: 'Tartines au beurre de cacahuète', recipe: 'tartines_pb' }); m.items = Recipes.items(recipeByKey('tartines_pb'), 'all'); m.buy = Object.assign({}, m.items); }
      else if (m.kind === 'soir' && busy) { Object.assign(m, { src: 'maison', label: 'Shake du soir (lait, whey, avoine, banane)', recipe: 'shake' }); m.items = { lait: 300, avoine: 40, banane: 120 }; if (W >= 2) m.items.whey = S.whey.doseG; m.buy = Object.assign({}, m.items); }
      else if (m.kind === 'soir') { Object.assign(m, { src: 'maison', label: 'Fromage blanc et miel', recipe: 'fb_miel' }); m.items = Recipes.items(recipeByKey('fb_miel'), 'all'); m.buy = Object.assign({}, m.items); }
      else if (m.kind === 'train') { Object.assign(m, { src: 'trajet', label: 'Kit trajet du retour (+ vide-frigo)', recipe: 'tartines_pb' }); m.items = {}; m.buy = {}; }
      else if (m.kind === 'kit') { Object.assign(m, { src: 'paris', label: 'Kit trajet (à acheter et emporter de Paris)' }); m.items = {}; m.buy = {}; }
      else if (m.kind === 'vide') { const r = recipeByKey('videfrigo'); Object.assign(m, { src: 'vide', label: r.n, recipe: r.key }); m.items = Recipes.items(r, 'all'); m.buy = Object.assign({}, m.items); }
      else if (m.kind === 'crous') {
        Object.assign(m, { src: 'crous', label: 'CROUS' });
        m.base = Object.assign({}, C.crous.normal);
        if (W >= 2 && !busy) { m.items.whey = S.whey.doseG; m.buy.whey = S.whey.doseG; m.carry = ['shaker de whey']; }
      } else if (m.kind === 'plat') {
        const r = recipeByKey(m.recipe);
        if (m.src === 'express' || m.src === 'rapide') { m.items = Recipes.items(r, 'all'); m.buy = Object.assign({}, m.items); }
        else if (m.src === 'congel') {
          const b = m.box;
          if (r && b.form === 'burritos') { m.items = Recipes.burritoItems(r); m.buy = {}; }
          else if (r) { m.items = Recipes.items(r, 'all'); m.buy = Recipes.items(r, ['serve', 'side']); }
          else { m.base = { k: 650, p: 35, c: 40, f: 30 }; m.items = { riz: 110 }; m.buy = { riz: 110 }; }
        } else if (r) { m.items = Recipes.items(r, 'all'); m.buy = Recipes.items(r, ['serve', 'side']); }
      }
    });

    // 7. Ajustement par jour complet : on complète les protéines (fromage blanc le soir, puis skyr au CROUS)
    //    et les calories (tartines), avec les produits les moins chers ; on allège si on dépasse.
    const dayTot = d => meals.filter(m => m.date === d).reduce((t, m) => addMacros(addMacros(t, macrosOfItems(m.items)), m.base || { k: 0, p: 0, c: 0, f: 0 }), { k: 0, p: 0, c: 0, f: 0 });
    const bump = (m, id, g) => { m.items[id] = (m.items[id] || 0) + g; m.buy[id] = (m.buy[id] || 0) + g; };
    days.filter(d => d !== from && d !== to).forEach(d => {
      const soir = meals.find(m => m.date === d && m.kind === 'soir'), coll = meals.find(m => m.date === d && m.kind === 'collation');
      const crous = meals.find(m => m.date === d && m.kind === 'crous');
      for (let g = 0; g < 12; g++) {
        const t = dayTot(d);
        if (t.p < T.prot - 6) {
          if (soir && (soir.items.fb || 0) < (busy ? 300 : 500)) { bump(soir, 'fb', 100); continue; }
          if (crous && !crous.items.skyr) { bump(crous, 'skyr', 150); crous.carry = (crous.carry || []).concat('pot de skyr'); continue; }
        }
        if (t.k < T.kcal - 150 && coll) {
          if ((coll.items.pain || 0) < 175 && (coll.items.pain || 0) / 35 <= (coll.items.pb || 0) / 10) { bump(coll, 'pain', 35); continue; }
          if ((coll.items.pb || 0) < 50) { bump(coll, 'pb', 10); continue; }
        }
        if (t.k > T.kcal + (busy ? 150 : 250) && coll && (coll.items.pain || 0) > (busy ? 35 : 70)) { bump(coll, 'pain', -35); continue; }
        if (busy && t.k > T.kcal + 150 && coll && (coll.items.pb || 0) > 15) { bump(coll, 'pb', -15); continue; }
        break;
      }
    });

    // 7 bis. Kit trajet : jour d'arrivée (acheté à Paris) et jour du départ (acheté à Lyon), pour atteindre l'objectif.
    //    Shaker : poudre sèche, eau ajoutée au moment de boire (rien de périssable hors du frigo).
    const kitFill = (m, d) => {
      const isParis = m.kind === 'kit';
      if (S.gainer.have) { const g = S.gainer, h = 0.5; m.base = { k: g.k * h, p: g.p * h, c: g.c * h, f: g.f * h }; m.shaker = '½ dose de gainer (' + Math.round(g.doseG / 2) + ' g)'; }
      else if (W >= 1 || isParis) { m.items.whey = S.whey.doseG; m.shaker = '1 dose de whey (' + Math.round(S.whey.doseG) + ' g)'; }
      const steps = [['banane', 120, 120], ['pain', 70, 70], ['pb', 20, 20], ['banane', 120, 240], ['pain', 70, 140], ['pb', 20, 40], ['pain', 70, 210], ['pb', 20, 60]];
      for (const [id, g, max] of steps) {
        if (dayTot(d).k >= T.kcal - 120) break;
        if ((m.items[id] || 0) + g <= max) m.items[id] = (m.items[id] || 0) + g;
      }
      if (!isParis) m.buy = Object.assign({}, m.items);
      else m.parisBuy = Object.fromEntries(Object.entries(m.items).filter(([id]) => !itemById(id).owned));
    };
    meals.filter(m => m.kind === 'kit' || m.kind === 'train').forEach(m => kitFill(m, m.date));

    // 8. Liste de courses
    const need = {}, uses = {};
    const use = (items, date, s2flag) => Object.entries(items).forEach(([id, g]) => {
      if (g < 0) return;
      need[id] = (need[id] || 0) + g;
      const u = uses[id] = uses[id] || { last: date, s2: false };
      if (date > u.last) u.last = date;
      if (s2flag) u.s2 = true;
    });
    meals.forEach(m => use(m.buy, m.date, false));
    if (s1.r && s1.total) {
      use(Recipes.items(s1.r, ['cook']), s1.date, false, s1.total);
      Object.entries(Recipes.items(s1.r, ['cook'])).forEach(([id, g]) => { need[id] += g * (s1.total - 1); });
      if (s1.r.form === 'burritos' && s1.frozenPortions) use(Object.fromEntries(BURRITO.add.map(([id, g]) => [id, g * s1.frozenPortions])), s1.date);
    }
    if (s2.r && s2.total && s2.date) {
      use(Recipes.items(s2.r, ['cook']), s2.date, true);
      Object.entries(Recipes.items(s2.r, ['cook'])).forEach(([id, g]) => { need[id] += g * (s2.total - 1); });
      if (s2.r.form === 'burritos' && s2.frozenPortions) use(Object.fromEntries(BURRITO.add.map(([id, g]) => [id, g * s2.frozenPortions])), s2.date, true);
    }
    // Kit acheté à Paris : ce qui reste du paquet part avec toi à Lyon (déduit de la liste de Lyon)
    const parisNeed = {};
    meals.filter(m => m.parisBuy).forEach(m => addItems(parisNeed, m.parisBuy));
    const carry = {};
    const parisLines = Object.entries(parisNeed).map(([id, g]) => {
      const it = itemById(id), packs = Math.max(1, Math.ceil(g / it.pack - 0.08)), price = Prices.get(S, id);
      const rest = Math.max(0, packs * it.pack - g);
      if (rest > 0) { carry[id] = rest; if (need[id] != null) need[id] = Math.max(0, need[id] - rest); }
      return { id, it, g, packs, price, cost: packs * price, rest };
    });
    // Plan B du placard (si tu sautes une session) : pâtes + thon toujours à Lyon
    const planB = {};
    ['pates', 'thon'].forEach(id => { if (!need[id]) { planB[id] = true; need[id] = 0; uses[id] = uses[id] || { last: from, s2: false }; } });

    const spices = new Set();
    [s1.r, s2.r].concat(meals.filter(m => m.src === 'express' || m.src === 'rapide').map(m => recipeByKey(m.recipe))).forEach(r => { if (r && r.spices) r.spices.forEach(x => spices.add(x)); });
    if (spices.size) { need.epices = 0; uses.epices = { last: from, s2: false }; }

    // Mes produits : remplacements
    const tot = {}, baseOf = {};
    Object.keys(need).forEach(id => {
      const to2 = Swaps.resolve(S, id);
      const g = to2 === id ? need[id] : Swaps.convert(need[id], itemById(id), itemById(to2));
      tot[to2] = (tot[to2] || 0) + g;
      if (to2 !== id) { baseOf[to2] = id; uses[to2] = uses[id]; }
      if (planB[id]) planB[to2] = true;
    });
    const lines = [];
    Object.keys(tot).forEach(id => {
      const it = itemById(id); if (!it) return;
      const g = tot[id], u = uses[id] || { last: from };
      const l = { id, it, base: baseOf[id] || it.alt || id, need: g, have: !!C.stock[id], price: Prices.get(S, id), notes: [], planB: !!planB[id] };
      if (it.owned) { l.packs = 0; l.cost = 0; l.consumed = 0; lines.push(l); return; }
      if (!it.pack || !it.m) { l.packs = l.have ? 0 : 1; l.presence = true; }
      else if (it.kind === 'frais') { l.packs = g > 0 ? Math.max(1, Math.ceil(g / it.pack - 0.08)) : 0; }
      else if (carry[id] && g <= it.pack * 0.15) { l.packs = 0; l.have = true; l.notes.push('Le pot apporté de Paris suffit (à ' + fmtQty(id, g) + ' près : force un peu moins sur les tartines)'); }
      else { l.packs = l.have ? 0 : Math.ceil(Math.max(g, 1) / it.pack); }
      l.cost = l.packs * l.price;
      l.consumed = it.kind === 'frais' ? l.cost : (it.pack ? g / it.pack * l.price : 0);
      l.leftover = it.kind === 'frais' && it.pack ? Math.max(0, l.packs * it.pack - g) : 0;
      if (id === 'epices') l.spices = Array.from(spices);
      if (l.planB) l.notes.push('Plan B du placard (si tu sautes une session)');
      if (carry[id]) l.notes.push('🎒 ' + fmtQty(id, carry[id]) + ' apporté de Paris (reste du kit trajet), déjà déduit');
      const span = daysBetween(from, u.last);
      if (it.cat === 'viande' && u.s2) l.notes.push(it.longDlc ? '📅 Vérifie que la date limite est après mercredi' : '🧊 À congeler en rentrant (prend 1 place) si la date limite est avant mercredi');
      if (it.frozen && span > 0) l.notes.push('🧊 Garde-le au congélateur jusqu’au ' + dayShort(u.last) + ' (prend 1 place)');
      if (it.life && !it.frozen) {
        if (span > it.life) l.notes.push('⚠️ Ne tiendra pas jusqu’à ' + dayShort(u.last) + ' : achète-en moins ou remplace-le');
        else if (span >= it.life - 1 && span > 0) l.notes.push('👀 Prends la date la plus lointaine (ou des fruits pas trop mûrs) : il doit tenir jusqu’à ' + dayShort(u.last));
      }
      lines.push(l);
    });
    lines.sort((a, b) => AISLES.indexOf(a.it.aisle) - AISLES.indexOf(b.it.aisle) || (a.it.n > b.it.n ? 1 : -1));

    // 9. Paquets arrondis au-dessus : on répartit le surplus sur la semaine (fromage blanc le soir, lait le matin,
    //    pain à la collation) ; ce qui reste encore va au vide-frigo du dernier jour.
    const SPREAD = { fb: ['soir', 150], lait: ['pdj', 150], pain: ['collation', 35], skyr: ['soir', 150] };
    lines.forEach(l => {
      const sp = SPREAD[l.id]; if (!sp || !(l.leftover > 0)) return;
      const ms = meals.filter(m => m.kind === sp[0]);
      if (!ms.length) return;
      const per = Math.min(sp[1], Math.floor(l.leftover / ms.length / 10) * 10);
      if (per <= 0) return;
      ms.forEach(m => { m.items[l.id] = (m.items[l.id] || 0) + per; });
      l.leftover -= per * ms.length;
    });
    // Restes de frais → vide-frigo du dernier jour
    const last = meals.filter(m => m.date === to && (m.kind === 'train' || m.kind === 'vide')).pop();
    const leftovers = lines.filter(l => l.leftover > 0 && l.it.m && l.it.cat !== 'viande').map(l => ({ id: l.id, g: l.leftover, it: l.it }));
    if (last) {
      last.leftovers = leftovers;
      const eat = {};
      leftovers.forEach(x => { if (['fb', 'skyr', 'pain', 'banane', 'pommes', 'fromage', 'lait', 'oeufs', 'wraps'].includes(x.id)) eat[x.id] = Math.min(x.g, x.id === 'lait' ? 500 : x.id === 'fb' ? 400 : 250); });
      addItems(last.items, eat);
    }

    // 10. Conseils CROUS (2 accompagnements max) et totaux
    meals.filter(m => m.kind === 'crous').forEach(m => {
      const others = meals.filter(x => x.date === m.date && x !== m).reduce((t, x) => addMacros(addMacros(t, macrosOfItems(x.items)), x.base || { k: 0, p: 0, c: 0, f: 0 }), { k: 0, p: 0, c: 0, f: 0 });
      const extra = macrosOfItems(m.items);
      const after = addMacros(addMacros(others, extra), m.base);
      const protShort = T.prot - after.p, kcalShort = T.kcal - after.k;
      m.tip = protShort > 0 ? 'Plat viande ou poisson + fromage + laitage (yaourt, fromage blanc) : ta journée manque de protéines.'
        : kcalShort > 200 ? 'Plat viande ou poisson avec beaucoup de féculents + fromage + dessert (gâteau, riz au lait).'
        : 'Plat viande ou poisson + fromage + fruit. Évite l’entrée crudités : elle cale sans nourrir.';
    });
    const byDay = days.map(d => {
      const ms = meals.filter(m => m.date === d);
      const t = ms.reduce((a, m) => addMacros(addMacros(a, macrosOfItems(m.items)), m.base || { k: 0, p: 0, c: 0, f: 0 }), { k: 0, p: 0, c: 0, f: 0 });
      return { date: d, meals: ms, tot: t, full: d !== from && d !== to };
    });
    const full = byDay.filter(x => x.full);
    const avg = full.length ? full.reduce((a, x) => addMacros(a, x.tot), { k: 0, p: 0, c: 0, f: 0 }) : null;
    if (avg) ['k', 'p', 'c', 'f'].forEach(k => { avg[k] /= full.length; });

    // 11. Congélateur à la fin du séjour (et repas d'arrivée de la semaine suivante)
    const endBoxes = pool.filter(p => p.left > 0).map(p => ({ name: Freezer.label(p.b), date: p.b.frozen, b: p.b }));
    const mkName = (r, s) => (r.form === 'burritos' ? BURRITO.name + ' ' + r.n.toLowerCase() : r.n);
    for (let i = 0; i < s1.boxes; i++) endBoxes.push({ name: mkName(r1) + (s1.per > 1 ? ' ×' + s1.per : ''), date: from, made: true });
    for (let i = 0; i < s2.boxes; i++) endBoxes.push({ name: mkName(r2) + (s2.per > 1 ? ' ×' + s2.per : ''), date: s2Date, made: true });

    const checkout = lines.reduce((a, l) => a + l.cost, 0);
    const consumed = lines.reduce((a, l) => a + l.consumed, 0);
    const nCrous = meals.filter(m => m.kind === 'crous').length;
    const count = k => meals.filter(m => m.kind === k).length;
    // Surcoût d'une semaine chargée par rapport à la même semaine normale
    let extra = null;
    if (busy) { const n = WeekPlan.build(S, w, { normal: true }); extra = { consumed: consumed - n.consumed, checkout: checkout - n.checkout }; }
    return {
      busy, extra,
      w, st, from, to, days, meals, byDay, avg, s1, s2, s2Date, lines, leftovers, parisLines, parisTotal: parisLines.reduce((a, l) => a + l.cost, 0),
      startBoxes, endBoxes, checkout, consumed, perDay: consumed / days.length, nCrous,
      counts: { pdj: count('pdj'), crous: nCrous, diner: meals.filter(m => m.meal === 'diner').length, weekend: meals.filter(m => m.kind === 'plat' && m.meal === 'midi').length, collation: count('collation') + count('soir') + count('train') },
      riceAhead: [s1, s2].some(s => s.r && s.r.form === 'burritos' && s.frozenPortions)
    };
  },

  /* Étiquette d'une boîte. */
  boxLabel(r, cooked, place, until) {
    return r.n + ' · cuit le ' + dayShort(cooked) + ' · ' + (place === 'frigo' ? 'FRIGO · à manger au plus tard le ' + dayShort(until) : 'CONGÉLATEUR · à manger avant le ' + fmtShort(until));
  }
};

/* ---------- Mode « Session cuisine » : étapes, minuteurs, boîtes, étiquettes ---------- */
const CookSteps = {
  build(S, plan, which) {
    const s = plan[which], r = s.r;
    if (!r) return [];
    const N = s.total, cook = Recipes.items(r, ['cook']);
    const tot = {}; Object.entries(cook).forEach(([id, g]) => { tot[id] = g * N; });
    const fill = txt => txt.replace(/\{(\w+)\}/g, (m0, id) => {
      const it = itemById(Swaps.resolve(S, id));
      const g = tot[id] != null ? tot[id] : ((r.ing.find(x => x[0] === id) || [])[1] || 0) * N;
      const name = it ? it.n.replace(/\s*\(.*\)$/, '').toLowerCase() : id;
      if (!g) return name;
      const q = fmtQty(Swaps.resolve(S, id), Swaps.convert(g, itemById(id), it));
      if (it && it.unit && it.unit[1] !== 'L') return q;
      return q + (/^[aeiouyhéèœ]/i.test(name) ? ' d’' : ' de ') + name;
    });
    const steps = [];
    const freshBoxes = Math.max(0, s.fresh - 1);
    steps.push({ t: 'Prépare ton plan de travail', body: 'Sors tout : ' + Object.entries(tot).filter(([, g]) => g > 0).map(([id, g]) => { const rid = Swaps.resolve(S, id); return qtyName(rid, Swaps.convert(g, itemById(id), itemById(rid))); }).join(', ') + '.' +
      (r.spices ? ' Épices : ' + r.spices.join(', ') + '.' : '') + ' Lave et sèche ' + (freshBoxes + s.boxes) + ' boîte' + (freshBoxes + s.boxes > 1 ? 's' : '') + '.' + (S.courses.gear.have.faitout ? '' : ' Pas de faitout ? Cuisine en 2 fois dans ta plus grande poêle.') });
    r.steps.forEach(([t, min], i) => steps.push({ t: 'Étape ' + (i + 1) + ' / ' + r.steps.length, body: fill(t), min: min || 0, tl: (fill(t).split(/[:.]/)[0] || '').slice(0, 40) }));
    if (s.boxes && r.form === 'burritos') {
      steps.push({ t: 'Burritos pour le congélateur', body: 'Fais cuire ' + fmtQty('riz', 60 * s.frozenPortions) + ' de riz (12-15 min) et étale-le dans une assiette pour qu’il refroidisse vite. ' + RICE_WARNING, min: 13, warn: true });
      steps.push({ t: 'Roule les burritos', body: 'Pour ' + (s.frozenPortions * 2) + ' burritos : sur chaque tortilla, 2-3 c. à s. de chili refroidi, du riz, ' + fmtQty('fromage', 15) + ' de fromage. Replie les côtés, roule serré, emballe chacun dans du papier alu. Couchés à plat : ' + s.per + ' portions par place. 1 mois au congélateur, 3-4 min au micro-ondes (sans l’alu).' });
    }
    const until = addDays(s.date, 3);
    const labels = [];
    for (let i = 0; i < freshBoxes; i++) labels.push(WeekPlan.boxLabel(r, s.date, 'frigo', until));
    for (let i = 0; i < s.boxes; i++) labels.push((r.form === 'burritos' ? BURRITO.name + ' ' + r.n.toLowerCase() + ' ×' + s.per : r.n) + ' · congelé le ' + dayShort(s.date) + ' · CONGÉLATEUR · à manger avant le ' + fmtShort(addDays(s.date, r.form === 'burritos' ? BURRITO.days : 60)));
    steps.push({ t: 'Remplis les boîtes', body: '1 portion pour ce soir, ' + (freshBoxes ? freshBoxes + ' boîte' + (freshBoxes > 1 ? 's' : '') + ' pour le frigo' : 'aucune pour le frigo') + (s.boxes ? ', ' + s.boxes + ' pour le congélateur' : '') + '. Boîtes peu profondes (ça refroidit plus vite). Écris l’étiquette sur chaque boîte (marqueur sur un bout de scotch) :', labels });
    steps.push({ t: 'Au froid dans les 2 heures', body: 'Ferme les boîtes dès que la vapeur s’arrête et range-les au plus tard 2 h après la fin de la cuisson. Frigo : à manger dans les 3 jours (aujourd’hui = jour 0). Congélateur : décongélation au frigo la veille ou directement au micro-ondes, et jamais recongeler un plat décongelé.' + (r.side ? ' Le ' + SIDES[r.side[0]].n + ' se cuit au moment de manger (' + SIDES[r.side[0]].how + ').' : '') });
    return steps;
  }
};
