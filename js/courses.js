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
