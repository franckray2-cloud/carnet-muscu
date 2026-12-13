/* Stockage sur le téléphone (localStorage) + export / import JSON. */
'use strict';

const STORE_KEY = 'carnet-muscu-v1';

function deepCopy(o) { return JSON.parse(JSON.stringify(o)); }

function defaultState() {
  return {
    version: 1,
    settings: { geminiKey: '', geminiModel: GEMINI_MODELS[0] },
    targets: deepCopy(DEFAULT_TARGETS),
    program: buildDefaultProgram(),
    workouts: [],          // séances terminées
    currentWorkout: null,  // séance en cours
    meals: [],
    supplements: {},       // { 'AAAA-MM-JJ': { creatine: true, whey: true } }
    weights: [],           // [{ date, kg }]
    firstWorkoutDate: null,
    lastAdjust: null,
    planning: defaultPlanning(),
    courses: defaultCourses(),
    programV: PROGRAM_V,
    ideas: [],             // demandes de mise à jour notées par le coach pour Claude
    chat: [],              // conversation avec le coach IA
    gainer: deepCopy(DEFAULT_GAINER),
    whey: deepCopy(DEFAULT_WHEY)
  };
}

function defaultCourses() {
  return {
    store: 'lidl', budget: 30, coefs: deepCopy(DEFAULT_COEFS),
    stock: {},          // produits secs déjà à Lyon { id: true }
    swap: {},           // produit choisi à la place d'un produit de base { base: autre }
    exclude: {},        // produits que je n'aime pas { id: true }
    prices: {},         // prix saisis { magasin: { id: prix } }
    priceDates: {},
    bought: {}, boughtWeek: '', parisBought: {},
    crous: deepCopy(DEFAULT_CROUS),
    wheyDoses: 2, eco: false,
    days: {}, crousDays: {},  // ajustements par semaine (ancienne liste)
    // Lot Courses (déc. 2026)
    freezerSlots: 2,    // places au congélateur (boîtes repas)
    freezer: [],        // [{ id, name, recipe, form, portions, frozen, days, eaten, arrival }]
    stays: {},          // par semaine : { arrive 'sam'|'dim', leave 'ven'|'sam', skipWed, noCrous {}, s1, s2, done {}, inventory }
    gear: { asked: false, have: { faitout: false, poele: true, boites: true, alu: false, marqueur: false, sacs: false } },
    cooking: null,      // session cuisine en cours { wid, which, step, timers: [{ label, end }] }
    lyonOpen: {}        // sections dépliées
  };
}

function migrate(s) {
  const d = defaultState();
  const out = Object.assign({}, d, s);
  out.settings = Object.assign({}, d.settings, s.settings || {});
  out.targets = Object.assign({}, d.targets, s.targets || {});
  if (!out.program || !out.program.sessions) out.program = d.program;
  // v3 : nouveau programme (règles de la recherche). Il remplace l'ancien ; les anciens exercices
  // restent en alternatives (même mouvement, même séance). L'historique est rangé par nom : rien n'est perdu.
  if (!(s.programV >= PROGRAM_V)) out.program = upgradeProgram(out.program, d.program);
  if (!out.program.b) out.program.b = d.program.b;
  if (!out.program.optional) out.program.optional = d.program.optional;
  if (!out.program.sessions.bras) out.program.sessions.bras = d.program.sessions.bras;
  out.programV = PROGRAM_V;
  if (!Array.isArray(out.ideas)) out.ideas = [];
  if (!Array.isArray(out.chat)) out.chat = [];
  out.gainer = Object.assign({}, d.gainer, s.gainer || {});
  out.whey = Object.assign({}, d.whey, s.whey && typeof s.whey === 'object' ? s.whey : {});
  if (!(out.whey.doseG > 0)) out.whey.doseG = d.whey.doseG;
  ['workouts', 'meals', 'weights'].forEach(k => { if (!Array.isArray(out[k])) out[k] = []; });
  if (!out.supplements || typeof out.supplements !== 'object') out.supplements = {};
  const pl = s.planning || {};
  out.planning = {
    weeks: Array.isArray(pl.weeks) ? pl.weeks : d.planning.weeks,
    overrides: pl.overrides && typeof pl.overrides === 'object' ? pl.overrides : {},
    gyms: Object.assign({}, d.planning.gyms, pl.gyms || {})
  };
  const co = s.courses || {};
  out.courses = Object.assign({}, d.courses, co);
  out.courses.coefs = Object.assign({}, d.courses.coefs, co.coefs || {});
  out.courses.crous = Object.assign({}, d.courses.crous);
  Object.keys(d.courses.crous).forEach(k => { out.courses.crous[k] = Object.assign({}, d.courses.crous[k], (co.crous || {})[k] || {}); });
  ['stock', 'swap', 'exclude', 'prices', 'priceDates', 'bought', 'parisBought', 'days', 'crousDays', 'stays', 'lyonOpen'].forEach(k => {
    if (!out.courses[k] || typeof out.courses[k] !== 'object' || Array.isArray(out.courses[k])) out.courses[k] = {};
  });
  if (!Array.isArray(out.courses.freezer)) out.courses.freezer = [];
  out.courses.freezer = out.courses.freezer.filter(b => b && b.frozen && b.name);
  const fs = Math.round(Number(out.courses.freezerSlots));
  out.courses.freezerSlots = fs >= 1 && fs <= 8 ? fs : 2;
  const gr = co.gear || {};
  out.courses.gear = { asked: !!gr.asked, have: Object.assign({}, d.courses.gear.have, gr.have || {}) };
  if (out.courses.cooking && (typeof out.courses.cooking !== 'object' || !out.courses.cooking.wid)) out.courses.cooking = null;
  return out;
}

function upgradeProgram(oldP, newP) {
  Object.keys(newP.sessions).forEach(k => {
    const olds = oldP.sessions && oldP.sessions[k] ? oldP.sessions[k].exercises : [];
    newP.sessions[k].exercises.forEach(e => {
      const g = ExLib.groupOf(e);
      olds.filter(o => g && ExLib.groupOf(o) === g).forEach(o => o.variants.forEach(vr => {
        if (vr.name && !e.variants.some(x => x.name === vr.name)) e.variants.push(deepCopy(vr));
      }));
    });
  });
  return newP;
}

const Store = {
  load() {
    try {
      const raw = localStorage.getItem(STORE_KEY);
      if (!raw) return defaultState();
      return migrate(JSON.parse(raw));
    } catch (e) {
      console.error(e);
      return defaultState();
    }
  },
  save(state) {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(state)); return true; }
    catch (e) { console.error(e); alert('Impossible d’enregistrer : mémoire du téléphone pleine ?'); return false; }
  },
  exportJSON(state) {
    const copy = deepCopy(state);
    copy.settings.geminiKey = ''; // la clé reste sur le téléphone
    copy.exportedAt = new Date().toISOString();
    return JSON.stringify(copy, null, 1);
  },
  parseImport(text) {
    const s = JSON.parse(text);
    if (!s || typeof s !== 'object' || !s.program || !Array.isArray(s.workouts)) {
      throw new Error('Ce fichier ne ressemble pas à une sauvegarde du Carnet muscu.');
    }
    return migrate(s);
  }
};

/* ---------- utilitaires dates / nombres ---------- */
function pad2(n) { return String(n).padStart(2, '0'); }
function dateKey(d) { d = d || new Date(); return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate()); }
function todayKey() { return dateKey(new Date()); }
function parseDateKey(k) { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d); }
function addDays(k, n) { const d = parseDateKey(k); d.setDate(d.getDate() + n); return dateKey(d); }
function daysBetween(a, b) { return Math.round((parseDateKey(b) - parseDateKey(a)) / 86400000); }
function fmtDate(k) {
  const d = parseDateKey(k);
  return d.toLocaleDateString('fr-FR', { weekday: 'short', day: 'numeric', month: 'short' });
}
function fmtShort(k) { const d = parseDateKey(k); return pad2(d.getDate()) + '/' + pad2(d.getMonth() + 1); }
function parseNum(v) {
  if (v == null) return NaN;
  const s = String(v).trim().replace(',', '.');
  if (s === '') return NaN;
  return Number(s);
}
function fmtNum(n, dec) {
  if (n == null || isNaN(n)) return '–';
  const d = dec == null ? (Math.abs(n % 1) < 1e-9 ? 0 : 1) : dec;
  return Number(n).toLocaleString('fr-FR', { minimumFractionDigits: 0, maximumFractionDigits: d });
}
function uid() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 7); }
function esc(s) {
  return String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}
