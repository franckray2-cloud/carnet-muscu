/* Logique « Courses & semaine » : où je suis, prix, générateur de liste, plan cuisine. */
'use strict';

const DAY_NAMES = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'];
function dayName(k) { return DAY_NAMES[parseDateKey(k).getDay()]; }
function isWeekday(k) { const d = parseDateKey(k).getDay(); return d >= 1 && d <= 5; }

/* ---------- Planning Lyon / Paris ---------- */
const Planning = {
  weeks(S) { return S.planning.weeks.slice().sort((a, b) => (a.start > b.start ? 1 : -1)); },
  weekOf(S, k) { return this.weeks(S).find(w => w.start <= k && k <= w.end) || null; },
  placeOn(S, k) {
    const o = S.planning.overrides[k];
    if (o) return o;
    return this.weekOf(S, k) ? 'lyon' : 'paris';
  },
  forced(S, k) { return S.planning.overrides[k] || null; },
  gym(S, place) { return S.planning.gyms[place] || ''; },
  /* Semaine à Lyon en cours, sinon la prochaine. */
  currentOrNext(S, k) {
    k = k || todayKey();
    return this.weeks(S).find(w => w.end >= k) || null;
  },
  /* Jours à Lyon dans une semaine (en tenant compte des jours forcés). */
  lyonDays(S, w, fromKey) {
    const out = [];
    for (let d = w.start; d <= w.end; d = addDays(d, 1)) {
      if (fromKey && d < fromKey) continue;
      if (this.placeOn(S, d) === 'lyon') out.push(d);
    }
    return out;
  },
  /* Bandeau « Lundi tu es à Lyon » : le week-end (ou les 3 jours) avant une semaine à Lyon. */
  upcoming(S) {
    const t = todayKey();
    if (this.placeOn(S, t) === 'lyon') return null;
    for (let i = 1; i <= 3; i++) {
      const d = addDays(t, i);
      if (this.placeOn(S, d) === 'lyon') {
        const wd = parseDateKey(t).getDay();
        if (i === 1 || wd === 0 || wd === 6 || wd === 5) return { date: d, inDays: i };
        return null;
      }
    }
    return null;
  },
  fmtWeek(w) {
    const a = parseDateKey(w.start), b = parseDateKey(w.end);
    const sameMonth = a.getMonth() === b.getMonth();
    const m = d => d.toLocaleDateString('fr-FR', { month: 'short' });
    return a.getDate() + (sameMonth ? '' : ' ' + m(a)) + '-' + b.getDate() + ' ' + m(b) + ' ' + b.getFullYear();
  }
};

/* ---------- Prix ---------- */
function itemById(id) { return PRICE_ITEMS.find(x => x.id === id); }

const Prices = {
  coef(S, store) { const c = S.courses.coefs[store]; return c > 0 ? c : (DEFAULT_COEFS[store] || 1); },
  /* Prix d'un paquet dans un magasin : prix saisi pour ce magasin, sinon prix Lidl × coefficient. */
  get(S, id, store) {
    store = store || S.courses.store;
    const own = (S.courses.prices[store] || {})[id];
    if (own > 0) return own;
    const lidl = (S.courses.prices.lidl || {})[id];
    const base = lidl > 0 ? lidl : itemById(id).price;
    return Math.round(base * (store === 'lidl' ? 1 : this.coef(S, store)) * 100) / 100;
  },
  isCustom(S, id, store) { return ((S.courses.prices[store || S.courses.store] || {})[id]) > 0; },
  set(S, id, store, price) {
    S.courses.prices[store] = S.courses.prices[store] || {};
    S.courses.priceDates[store] = S.courses.priceDates[store] || {};
    if (price > 0) { S.courses.prices[store][id] = price; S.courses.priceDates[store][id] = todayKey(); }
    else { delete S.courses.prices[store][id]; delete S.courses.priceDates[store][id]; }
  },
  date(S, id, store) { return ((S.courses.priceDates[store || S.courses.store] || {})[id]) || null; },
  /* Coût pour 20 g de protéines. */
  per20(S, id, store) {
    const it = itemById(id);
    if (!it.m || !it.m[1] || !it.pack) return Infinity;
    return this.get(S, id, store) / (it.pack * it.m[1] / 100) * 20;
  },
  ranking(S) {
    const low = ['riz', 'pain', 'banane', 'legumes'];
    return PRICE_ITEMS.filter(it => it.m && it.m[1] >= 3 && !low.includes(it.id) && !low.includes(it.alt))
      .map(it => ({ it, cost: this.per20(S, it.id), grams: 20 / (it.m[1] / 100) }))
      .sort((a, b) => a.cost - b.cost);
  }
};

/* ---------- Mes produits : remplacements et exclusions ---------- */
const Swaps = {
  altsOf(base) { return PRICE_ITEMS.filter(it => it.alt === base); },
  bases() { return PRICE_ITEMS.filter(it => !it.alt && !it.owned && this.altsOf(it.id).length); },
  resolve(S, base) {
    const C = S.courses, chosen = C.swap[base];
    if (chosen && chosen !== base && !C.exclude[chosen] && itemById(chosen)) return chosen;
    if (C.exclude[base]) { const a = this.altsOf(base).find(x => !C.exclude[x.id]); if (a) return a.id; }
    return base;
  },
  convert(g, a, b) {
    if (!a.m || !b.m) return g;
    const idx = { p: 1, c: 2, k: 0 }[b.keep];
    if (idx == null || !b.m[idx]) return g;
    return g * a.m[idx] / b.m[idx];
  }
};

/* ---------- Générateur de liste de courses ---------- */
const PSEUDO = {
  feculent: { m: [357.5, 9.75, 75, 1.25], split: { riz: 0.5, pates: 0.5 } },
  viande: { m: [117.5, 22, 0, 3.25], split: { poulet: 0.5, hache: 0.5 } }
};
function macrosOf(id) { return PSEUDO[id] ? PSEUDO[id].m : itemById(id).m; }

const Groceries = {
  /* opts : { days, crousDays, eco } */
  build(S, opts) {
    const C = S.courses, T = S.targets;
    const N = Math.max(1, opts.days), nCrous = Math.min(N, Math.max(0, opts.crousDays));
    const crous = C.crous.normal;
    const W = Math.max(0, C.wheyDoses);
    const wm = itemById('whey').m, wg = W * 30 / 100;
    const whey = { k: wm[0] * wg, p: wm[1] * wg, c: wm[2] * wg, f: wm[3] * wg };
    // Besoin moyen par jour, à couvrir avec les courses
    const need = {
      k: T.kcal - whey.k - crous.k * nCrous / N,
      p: T.prot - whey.p - crous.p * nCrous / N,
      c: T.carb - whey.c - crous.c * nCrous / N,
      f: T.fat - whey.f - crous.f * nCrous / N
    };
    // Lyon sans CROUS certains jours : un repas de plus à préparer ces jours-là
    const extraLunch = (N - nCrous) / N;

    const q = { avoine: 80, lait: 300 + (W >= 2 ? 250 : 0), banane: 120, legumes: 150 * (1 + extraLunch), feculent: 125 * (1 + extraLunch), fb: 200, huile: 5 };
    const x = 1 + extraLunch;
    const caps = { avoine: 150, lait: 800, banane: 240, legumes: 300, feculent: 260 * x, fb: 400, huile: 20, pain: 140, pb: 40, oeufs: 220, viande: 250 * x, lentilles: 120 * x, skyr: 300, poulet: 250 * x };
    const steps = { oeufs: 55, banane: 120, pain: 35, viande: 25, poulet: 25 };
    let protOrder;
    if (opts.eco) {
      q.lentilles = 60 * (1 + extraLunch); q.oeufs = 110;
      protOrder = ['lentilles', 'lait', 'fb', 'oeufs', 'skyr', 'poulet'].sort((a, b) => Prices.per20(S, a) - Prices.per20(S, b));
    } else {
      q.viande = 100 * x;
      protOrder = ['viande', 'oeufs', 'fb', 'lentilles'];
    }
    const sum = () => {
      const t = { k: 0, p: 0, c: 0, f: 0 };
      Object.keys(q).forEach(id => { const m = macrosOf(id); if (!m) return; const r = q[id] / 100; t.k += m[0] * r; t.p += m[1] * r; t.c += m[2] * r; t.f += m[3] * r; });
      return t;
    };
    // order : liste de [article, plafond par jour] ; on remplit par petits pas jusqu'à combler le manque
    const fill = (order, macro, tol) => {
      for (let guard = 0; guard < 500; guard++) {
        const gap = need[macro] - sum()[macro];
        if (gap <= tol) return;
        const o = order.find(([id, cp]) => (q[id] || 0) + (steps[id] || 10) <= Math.min(cp, caps[id]) + 1e-6);
        if (!o) return;
        q[o[0]] = (q[o[0]] || 0) + (steps[o[0]] || 10);
      }
    };
    const carbs = [['avoine', 110], ['feculent', 190 * x], ['pain', 105], ['banane', 240], ['avoine', 150], ['feculent', 260 * x], ['pain', 140]];
    fill(carbs, 'c', 10);
    fill(protOrder.map(id => [id, caps[id]]), 'p', 3);
    fill([['pb', 40], ['huile', 20]], 'f', 3);
    fill(carbs, 'c', 10);
    fill([['feculent', caps.feculent], ['pain', 140], ['pb', 40]], 'k', 120);

    // Totaux de la semaine par vrai article
    const tot = {};
    Object.keys(q).forEach(id => {
      if (!q[id]) return;
      if (id === 'viande') return;
      if (PSEUDO[id]) Object.entries(PSEUDO[id].split).forEach(([r, s]) => { tot[r] = (tot[r] || 0) + q[id] * s * N; });
      else tot[id] = (tot[id] || 0) + q[id] * N;
    });
    // Viande : la combinaison de barquettes (poulet / haché) la plus proche du besoin, sans trop dépasser
    if (q.viande) {
      const need = q.viande * N, P = itemById('poulet').pack, H = itemById('hache').pack;
      let best = null;
      for (let np = 0; np <= 4; np++) for (let nh = 0; nh <= 4; nh++) {
        const g = np * P + nh * H;
        if (g < need * 0.9) continue;
        const score = g + (np && nh ? 0 : 60);
        if (!best || score < best.score) best = { np, nh, score };
      }
      if (best.np) tot.poulet = (tot.poulet || 0) + best.np * P;
      if (best.nh) tot.hache = (tot.hache || 0) + best.nh * H;
    }

    // Mes produits : remplace un produit de base par celui choisi (ou par une alternative s'il est exclu)
    const baseOf = {};
    Object.keys(tot).forEach(id => {
      const to = Swaps.resolve(S, id);
      if (to === id) return;
      const a = itemById(id), b = itemById(to);
      const g = Swaps.convert(tot[id], a, b);
      delete tot[id];
      tot[to] = (tot[to] || 0) + g;
      baseOf[to] = id;
    });

    const lines = [];
    PRICE_ITEMS.forEach(it => {
      if (it.owned) return;
      const total = it.id === 'epices' ? 1 : (tot[it.id] || 0);
      if (!total) return;
      const have = !!C.stock[it.id];
      let packs, use;
      if (it.kind === 'frais') {
        packs = Math.max(1, Math.ceil(total / it.pack - 0.15));
        use = packs * it.pack; // tout est réparti sur la semaine : rien ne reste
      } else if (it.id === 'epices') {
        packs = have ? 0 : 1; use = 0;
      } else {
        packs = have ? 0 : Math.ceil(total / it.pack);
        use = total;
      }
      const price = Prices.get(S, it.id);
      lines.push({ id: it.id, base: baseOf[it.id] || it.alt || it.id, it, need: total, packs, use, have, price, cost: packs * price });
    });

    const res = { N, nCrous, crous, whey, W, eco: !!opts.eco, lines, trimmed: [] };
    this.compensate(S, res);
    return res;
  },

  /* Les paquets de frais arrondis au-dessus apportent un peu plus : on mange moins de produits secs
     (riz, pâtes, avoine, huile, beurre de cacahuète), qui de toute façon restent à Lyon. */
  compensate(S, res) {
    const T = S.targets, N = res.N;
    const cut = (ids, macro, excess, minPerDay) => {
      ids.forEach(id => {
        const l = res.lines.find(x => x.id === id || x.base === id);
        if (!l || excess <= 0 || !l.it.m) return;
        const per = l.it.m[macro === 'c' ? 2 : 3] / 100;
        const room = Math.max(0, l.use - (minPerDay[id] || 0) * N);
        const g = Math.min(room, excess * N / per);
        l.use -= g; l.need = l.use; excess -= g * per / N;
        if (!l.have) { l.packs = Math.max(l.use > 0 ? 1 : 0, Math.ceil(l.use / l.it.pack - 1e-9)); l.cost = l.packs * l.price; }
      });
    };
    this.finish(S, res);
    cut(['riz', 'pates', 'avoine'], 'c', res.day.c - T.carb - 5, { riz: 50, pates: 50, avoine: 50 });
    this.finish(S, res);
    cut(['huile', 'pb'], 'f', res.day.f - T.fat - 2, { huile: 0, pb: 0 });
    res.lines = res.lines.filter(l => l.use > 0 || l.id === 'epices');
    this.finish(S, res);
  },

  finish(S, res) {
    res.cost = res.lines.reduce((a, l) => a + l.cost, 0);
    const t = { k: 0, p: 0, c: 0, f: 0 };
    res.lines.forEach(l => {
      const m = l.it.m; if (!m) return;
      const r = l.use / 100 / res.N;
      t.k += m[0] * r; t.p += m[1] * r; t.c += m[2] * r; t.f += m[3] * r;
    });
    const cr = res.nCrous / res.N;
    res.day = {
      k: t.k + res.whey.k + res.crous.k * cr, p: t.p + res.whey.p + res.crous.p * cr,
      c: t.c + res.whey.c + res.crous.c * cr, f: t.f + res.whey.f + res.crous.f * cr
    };
  },

  /* Si même la version économique dépasse le budget : on retire des paquets (les protéines les plus chères d'abord). */
  trimToBudget(S, res, budget) {
    const order = res.lines.filter(l => l.it.kind === 'frais' && l.packs > 0)
      .sort((a, b) => Prices.per20(S, b.id) - Prices.per20(S, a.id));
    for (const l of order) {
      while (res.cost > budget + 0.001 && l.packs > (['lait', 'banane', 'legumes'].includes(l.id) ? 1 : 0)) {
        l.packs--; l.use = l.packs * l.it.pack; l.cost = l.packs * l.price;
        res.trimmed.push(l.it.n);
        this.finish(S, res);
      }
      if (res.cost <= budget + 0.001) break;
    }
    res.lines = res.lines.filter(l => l.packs > 0 || l.it.kind === 'stock');
    this.finish(S, res);
    return res;
  },

  qtyText(l, grams) {
    const it = l.it;
    if (it.unit) {
      const n = grams / it.unit[0];
      if (it.unit[1] === 'L') return fmtNum(n, 1) + ' L';
      const r = Math.round(n * 2) / 2;
      return fmtNum(r, 1) + ' ' + (r > 1 ? it.unit[2] : it.unit[1]);
    }
    return grams >= 1000 ? fmtNum(grams / 1000, 2) + ' kg' : fmtNum(Math.round(grams / 10) * 10, 0) + ' g';
  }
};

/* ---------- Plan cuisine (plaque + micro-ondes) ---------- */
const CookPlan = {
  build(res) {
    const N = res.N, use = id => res.lines.filter(x => x.id === id || x.base === id).reduce((a, l) => a + l.use, 0);
    const per = id => use(id) / N;
    const r5 = x => Math.round(x / 5) * 5, r10 = x => Math.round(x / 10) * 10;
    const boxes = N + (N - res.nCrous); // dîners + midis sans CROUS
    const fecu = (use('riz') + use('pates')) / boxes;
    const leg = use('legumes') / boxes;
    const huile = use('huile') / boxes;
    // Protéine de chaque boîte
    const prot = [];
    const nm = id => { const l = res.lines.find(x => x.id === id || x.base === id); return l ? l.it.n.replace(/\s*\(.*\)$/, '').toLowerCase() : id; };
    const pushProt = (id, label, n) => { const g = use(id); if (g > 0 && n > 0) prot.push({ id, label, n, g: g / n }); };
    if (res.eco) {
      const nP = use('poulet') ? Math.max(1, Math.round(use('poulet') / 150)) : 0;
      pushProt('poulet', nm('poulet'), Math.min(nP, boxes));
      pushProt('lentilles', nm('lentilles') + (nm('lentilles').startsWith('lentilles') ? ' (poids sec)' : ' (égouttés)'), boxes - Math.min(nP, boxes));
    } else {
      const gP = use('poulet'), gH = use('hache');
      let nPoulet = gP + gH ? Math.round(boxes * gP / (gP + gH)) : 0;
      if (gP && !nPoulet) nPoulet = 1;
      if (gH && nPoulet === boxes && boxes > 1) nPoulet = boxes - 1;
      pushProt('poulet', nm('poulet') + ' (poids cru)', nPoulet);
      pushProt('hache', nm('hache'), boxes - nPoulet);
      if (use('lentilles')) prot.push({ id: 'lentilles', label: 'lentilles en plus (poids sec)', n: boxes, g: use('lentilles') / boxes, extra: true });
    }
    const eggsDay = use('oeufs') / 55 / N;
    const laitOats = 300, laitLeft = Math.max(0, use('lait') / N - laitOats);
    return {
      N, boxes,
      breakfast: {
        avoine: r5(per('avoine')), lait: laitOats, banane: Math.min(1, use('banane') / 120 / N), whey: res.W >= 1,
        eggs: Math.round(eggsDay * 2) / 2, pain: Math.round(per('pain') / 35)
      },
      snack: { lait: r10(laitLeft), whey: res.W >= 2, pain: Math.round(per('pain') / 35), pb: Math.round(per('pb') / 16 * 2) / 2, banane: Math.max(0, use('banane') / 120 / N - 1) },
      evening: { fb: r10(per('fb')), skyr: r10(per('skyr')) },
      box: { fecu: r5(fecu), leg: r10(leg), huile: Math.round(huile), prot: prot.map(p => Object.assign({}, p, { g: r5(p.g) })) },
      eggsTotal: Math.floor(use('oeufs') / 55),
      sessions: this.sessions(boxes, fecu, prot)
    };
  },
  /* Deux sessions : une pour les 3 premiers jours, une le mercredi soir (la viande cuite se garde 3 jours au frigo). */
  sessions(boxes, fecu, prot) {
    // Liste des boîtes dans l'ordre, protéines alternées (poulet, haché, poulet…)
    const main = prot.filter(p => !p.extra).map(p => Object.assign({}, p, { left: p.n }));
    const list = [];
    while (list.length < boxes && main.some(p => p.left > 0)) {
      main.forEach(p => { if (p.left > 0 && list.length < boxes) { list.push(p); p.left--; } });
    }
    const first = Math.min(3, boxes);
    const one = part => {
      if (!part.length) return null;
      const n = part.length, items = [fmtNum(Math.round(fecu * n / 10) * 10, 0) + ' g de riz ou de pâtes (poids sec)'];
      main.forEach(p => {
        const k = part.filter(b => b.id === p.id).length;
        if (k) items.push(fmtNum(Math.round(p.g * k / 10) * 10, 0) + ' g de ' + p.label + ' (' + k + ' boîte' + (k > 1 ? 's' : '') + ')');
      });
      prot.filter(p => p.extra).forEach(p => items.push(fmtNum(Math.round(p.g * n / 10) * 10, 0) + ' g de ' + p.label));
      return { n, items };
    };
    return [one(list.slice(0, first)), one(list.slice(first))].filter(Boolean);
  }
};
