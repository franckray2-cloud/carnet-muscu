/* Données de départ : programme, aliments, cibles. */
'use strict';

const DEFAULT_TARGETS = {
  kcal: 3600, prot: 180, fat: 110, carb: 470,
  startWeight: 81, targetWeight: 90, startDate: '2026-12-04', months: 8,
  milestones: [84, 87, 90]
};

// v(nom, type, palier) — type : 'weight' (charge), 'assisted' (assistance), 'bodyweight' (poids du corps + lest)
function v(name, type, step) { return { name, type: type || 'weight', step: step == null ? 2.5 : step }; }

function ex(id, sets, repMin, repMax, rest, muscles, variants, note) {
  return { id, sets, repMin, repMax, rest, muscles, variants, note: note || '' };
}

/* Variante tirée de la bibliothèque (type et palier réels de l'exercice). */
function lv(name) { const e = EX_LIB[name]; return v(name, e ? e.type : 'weight', e ? e.step : 2.5); }
/* Exercice : nom principal, séries, reps, repos ; les alternatives viennent de la bibliothèque (bouton « Changer »). */
function px(id, name, sets, repMin, repMax, rest, alts) {
  const e = EX_LIB[name], g = e ? EX_GROUPS[e.g] : null;
  const muscles = g ? (e.prim || g.p).map(m => MUSCLE_LABELS[m]).join(', ') : '';
  return ex(id, sets, repMin, repMax, rest, muscles, [lv(name)].concat((alts || []).map(lv)));
}

/* Programme v3 (décembre 2026), règles tirées de la recherche :
   gros exercices 6-10, machines poly-articulaires 8-12, isolation 8-12 ou 10-15 ;
   repos 2 min 30-3 min (gros) / 1 min 30 (isolation) ; épaules (faisceau latéral) en priorité ;
   jambes en entretien. */
const PROGRAM_V = 3;
function buildDefaultProgram() {
  return {
    rotation: ['push', 'pull', 'legs', 'upper'],
    optional: ['bras'],
    sessions: {
      push: { name: 'Push', exercises: [
        px('push-1', 'Développé couché barre', 3, 6, 10, 180, ['Développé couché haltères', 'Chest press machine']),
        px('push-2', 'Développé incliné haltères', 3, 6, 10, 150, ['Développé incliné Smith', 'Machine développé incliné']),
        px('push-3', 'Développé militaire haltères assis', 3, 6, 10, 150, ['Shoulder press machine', 'Développé militaire Smith']),
        px('push-4', 'Élévations latérales poulie basse', 4, 10, 15, 90, ['Élévations latérales haltères', 'Élévations latérales machine']),
        px('push-5', 'Écarté poulie vis-à-vis', 3, 8, 12, 90, ['Pec deck', 'Écarté haltères']),
        px('push-6', 'Extension triceps au-dessus de la tête poulie', 3, 8, 12, 90, ['Extension nuque haltère', 'Barre au front EZ']),
        px('push-7', 'Extension triceps corde', 3, 8, 12, 90, ['Extension triceps barre droite poulie', 'Dips machine'])
      ] },
      pull: { name: 'Pull', exercises: [
        px('pull-1', 'Tirage vertical prise large', 3, 6, 10, 150, ['Tractions assistées', 'Tirage vertical machine']),
        px('pull-2', 'Rowing poitrine appuyée machine', 3, 8, 12, 150, ['Rowing haltères banc incliné', 'Rowing T-bar appuyé']),
        px('pull-3', 'Tirage horizontal poulie prise serrée', 3, 8, 12, 150, ['Rowing haltère un bras', 'Rowing machine']),
        px('pull-8', 'Élévations latérales haltères', 3, 10, 15, 90, ['Élévations latérales poulie basse', 'Élévations latérales machine']),
        px('pull-5', 'Face pull', 3, 10, 15, 90, ['Reverse pec deck', 'Oiseau haltères']),
        px('pull-6', 'Curl incliné haltères', 3, 8, 12, 90, ['Curl bayesian poulie', 'Curl pupitre machine']),
        px('pull-7', 'Curl marteau', 3, 8, 12, 90, ['Curl corde poulie prise marteau'])
      ] },
      legs: { name: 'Legs', exercises: [
        px('legs-1', 'Presse à cuisses', 3, 6, 10, 180, ['Hack squat', 'Squat Smith', 'Goblet squat']),
        px('legs-2', 'Soulevé de terre roumain barre', 3, 6, 10, 180, ['Soulevé de terre roumain haltères', 'Extension lombaire 45° lestée']),
        px('legs-3', 'Leg curl assis', 3, 8, 12, 90, ['Leg curl allongé']),
        px('legs-4', 'Leg extension', 3, 10, 15, 90, ['Leg extension unilatéral']),
        px('legs-5', 'Mollets à la presse (pause en bas)', 3, 10, 15, 90, ['Mollets debout machine', 'Mollets Smith']),
        px('legs-6', 'Crunch poulie', 3, 10, 15, 90, ['Relevés de jambes chaise romaine', 'Machine abdos']),
        px('legs-7', 'Élévations latérales machine', 3, 10, 15, 90, ['Élévations latérales haltères', 'Élévations latérales poulie basse'])
      ] },
      upper: { name: 'Upper', exercises: [
        px('upper-1', 'Chest press machine', 3, 8, 12, 150, ['Développé couché haltères', 'Pompes lestées']),
        px('upper-2', 'Tractions assistées', 3, 6, 10, 150, ['Tirage vertical prise neutre', 'Tirage unilatéral poulie']),
        px('upper-3', 'Rowing haltère un bras', 3, 8, 12, 150, ['Rowing machine unilatéral', 'Rowing poulie unilatéral']),
        px('upper-4', 'Élévations latérales machine', 3, 10, 15, 90, ['Élévations latérales haltères', 'Élévations latérales poulie basse']),
        px('upper-5', 'Dips assistés', 3, 6, 10, 150, ['Développé couché prise serrée', 'Dips machine']),
        px('upper-6a', 'Curl bayesian poulie', 3, 8, 12, 90, ['Curl haltères debout']),
        px('upper-6b', 'Barre au front EZ', 3, 8, 12, 90, ['Extension triceps poulie haute']),
        px('upper-7', 'Reverse pec deck', 3, 10, 15, 90, ['Face pull', 'Oiseau haltères'])
      ] },
      bras: { name: 'Bras & Épaules', exercises: [
        px('bras-1', 'Élévations latérales haltères', 3, 10, 15, 90, ['Élévations latérales poulie basse', 'Élévations latérales machine']),
        px('bras-2', 'Oiseau haltères', 3, 10, 15, 90, ['Reverse pec deck', 'Oiseau poulie']),
        px('bras-3', 'Curl pupitre machine', 3, 8, 12, 90, ['Curl pupitre barre EZ']),
        px('bras-4', 'Extension nuque haltère', 3, 8, 12, 90, ['Extension triceps au-dessus de la tête poulie']),
        px('bras-5', 'Curl corde poulie prise marteau', 3, 8, 12, 90, ['Curl marteau']),
        px('bras-6', 'Extension triceps barre droite poulie', 3, 8, 12, 90, ['Extension triceps corde'])
      ] }
    },
    /* Version B (« Envie de changer ») : mêmes muscles, autres exercices. */
    b: {
      push: [
        px('pushB-1', 'Développé couché haltères', 3, 6, 10, 180),
        px('pushB-2', 'Développé incliné Smith', 3, 6, 10, 150),
        px('pushB-3', 'Shoulder press machine', 3, 8, 12, 150),
        px('pushB-4', 'Élévations latérales haltères', 4, 10, 15, 90),
        px('pushB-5', 'Pec deck', 3, 8, 12, 90),
        px('pushB-6', 'Extension nuque haltère', 3, 8, 12, 90),
        px('pushB-7', 'Extension triceps barre droite poulie', 3, 8, 12, 90)
      ],
      pull: [
        px('pullB-1', 'Tractions assistées', 3, 6, 10, 150),
        px('pullB-2', 'Rowing haltères banc incliné', 3, 8, 12, 150),
        px('pullB-3', 'Rowing machine', 3, 8, 12, 150),
        px('pullB-4', 'Élévations latérales machine', 3, 10, 15, 90),
        px('pullB-5', 'Reverse pec deck', 3, 10, 15, 90),
        px('pullB-6', 'Curl bayesian poulie', 3, 8, 12, 90),
        px('pullB-7', 'Curl corde poulie prise marteau', 3, 8, 12, 90)
      ],
      legs: [
        px('legsB-1', 'Hack squat', 3, 6, 10, 180),
        px('legsB-2', 'Soulevé de terre roumain haltères', 3, 6, 10, 180),
        px('legsB-3', 'Leg curl allongé', 3, 8, 12, 90),
        px('legsB-4', 'Leg extension unilatéral', 3, 10, 15, 90),
        px('legsB-5', 'Mollets debout machine', 3, 10, 15, 90),
        px('legsB-6', 'Relevés de jambes chaise romaine', 3, 10, 15, 90),
        px('legsB-7', 'Élévations latérales poulie basse', 3, 10, 15, 90)
      ],
      upper: [
        px('upperB-1', 'Développé Smith', 3, 6, 10, 150),
        px('upperB-2', 'Tirage vertical prise neutre', 3, 6, 10, 150),
        px('upperB-3', 'Rowing poulie unilatéral', 3, 8, 12, 150),
        px('upperB-4', 'Élévations latérales haltères', 3, 10, 15, 90),
        px('upperB-5', 'Dips machine', 3, 8, 12, 150),
        px('upperB-6', 'Curl haltères debout', 3, 8, 12, 90),
        px('upperB-7', 'Extension triceps poulie haute', 3, 8, 12, 90),
        px('upperB-8', 'Face pull', 3, 10, 15, 90)
      ]
    }
  };
}

/* Aliments : valeurs pour 100 g (kcal, prot, gluc, lip). unit = portion pratique en grammes. */
const FOODS = [
  { n: 'Blanc de poulet (cuit)', k: 165, p: 31, c: 0, f: 3.6, unit: [150, 'filet'] },
  { n: 'Blanc de poulet (cru)', k: 120, p: 23, c: 0, f: 2.5, unit: [150, 'filet'] },
  { n: 'Riz blanc (cuit)', k: 130, p: 2.7, c: 28, f: 0.3 },
  { n: 'Riz blanc (cru)', k: 350, p: 7, c: 78, f: 0.6 },
  { n: 'Pâtes (cuites)', k: 150, p: 5.5, c: 30, f: 0.9 },
  { n: 'Pâtes (crues)', k: 360, p: 12.5, c: 72, f: 1.5 },
  { n: 'Œuf entier', k: 143, p: 12.6, c: 0.7, f: 9.5, unit: [55, 'œuf'] },
  { n: "Blanc d'œuf", k: 48, p: 10.5, c: 0.7, f: 0.2, unit: [33, 'blanc'] },
  { n: 'Lait entier', k: 65, p: 3.3, c: 4.8, f: 3.6, unit: [250, 'verre 250 ml'] },
  { n: 'Lait demi-écrémé', k: 46, p: 3.3, c: 4.8, f: 1.6, unit: [250, 'verre 250 ml'] },
  { n: 'Skyr nature', k: 63, p: 11, c: 4, f: 0.2, unit: [150, 'pot'] },
  { n: 'Fromage blanc 3 %', k: 75, p: 7.5, c: 4, f: 3.2 },
  { n: 'Fromage blanc 0 %', k: 47, p: 8, c: 4, f: 0.2 },
  { n: 'Thon au naturel (égoutté)', k: 116, p: 26, c: 0, f: 1, unit: [140, 'boîte'] },
  { n: 'Steak haché 5 % (cru)', k: 125, p: 21, c: 0, f: 5, unit: [100, 'steak'] },
  { n: 'Saumon (cru)', k: 200, p: 20, c: 0, f: 13, unit: [125, 'pavé'] },
  { n: 'Jambon blanc', k: 115, p: 21, c: 1, f: 3, unit: [40, 'tranche'] },
  { n: "Flocons d'avoine", k: 370, p: 13, c: 60, f: 7 },
  { n: 'Granola', k: 450, p: 9, c: 64, f: 16 },
  { n: 'Banane', k: 90, p: 1.1, c: 20, f: 0.3, unit: [120, 'banane'] },
  { n: 'Pomme', k: 52, p: 0.3, c: 12, f: 0.2, unit: [150, 'pomme'] },
  { n: 'Pain complet', k: 240, p: 9, c: 41, f: 3, unit: [35, 'tranche'] },
  { n: 'Baguette', k: 270, p: 9, c: 55, f: 1.5, unit: [60, '1/4 baguette'] },
  { n: 'Beurre de cacahuète', k: 600, p: 25, c: 15, f: 50, unit: [16, 'c. à s.'] },
  { n: 'Amandes', k: 600, p: 21, c: 8, f: 52, unit: [30, 'poignée'] },
  { n: "Huile d'olive", k: 900, p: 0, c: 0, f: 100, unit: [10, 'c. à s.'] },
  { n: 'Beurre', k: 740, p: 0.7, c: 0.6, f: 82, unit: [10, 'noisette'] },
  { n: 'Pommes de terre (cuites)', k: 80, p: 2, c: 17, f: 0.1 },
  { n: 'Patate douce (cuite)', k: 86, p: 1.6, c: 20, f: 0.1 },
  { n: 'Lentilles (cuites)', k: 115, p: 9, c: 17, f: 0.5 },
  { n: 'Emmental râpé', k: 380, p: 28, c: 0, f: 29, unit: [20, 'poignée'] },
  { n: 'Avocat', k: 160, p: 2, c: 2, f: 15, unit: [100, '1/2 avocat'] },
  { n: 'Miel', k: 320, p: 0.4, c: 80, f: 0, unit: [20, 'c. à s.'] },
  { n: 'Whey', k: 390, p: 78, c: 7, f: 6, unit: [30, 'dose'] }
];

/* Suggestions sans IA (valeurs totales de la portion). */
const SNACKS = [
  { id: 'shake', name: 'Shake maison', detail: '500 ml de lait entier, 1 dose de whey, 80 g d’avoine, 1 banane, 1 c. à s. de beurre de cacahuète', k: 930, p: 55, c: 105, f: 34 },
  { id: 'whey-eau', name: 'Whey dans l’eau', detail: '1 dose (30 g) dans 300 ml d’eau', k: 120, p: 24, c: 2, f: 2 },
  { id: 'whey-lait', name: 'Whey dans le lait', detail: '1 dose + 300 ml de lait entier', k: 315, p: 34, c: 16, f: 13 },
  { id: 'skyr', name: 'Skyr 150 g', detail: '1 pot de skyr nature', k: 95, p: 17, c: 6, f: 0.3 },
  { id: 'thon', name: 'Boîte de thon', detail: '140 g égoutté (+ 1 c. à s. d’huile d’olive si tu veux du gras)', k: 162, p: 36, c: 0, f: 1.4 },
  { id: 'tartines', name: 'Tartines beurre de cacahuète + lait', detail: '2 tranches de pain complet, 2 c. à s. de beurre de cacahuète, 1 verre de lait entier', k: 525, p: 23, c: 46, f: 27 },
  { id: 'fb-granola', name: 'Fromage blanc + granola', detail: '200 g de fromage blanc 3 % + 40 g de granola', k: 330, p: 19, c: 34, f: 13 },
  { id: 'amandes', name: 'Poignée d’amandes', detail: '30 g', k: 180, p: 6, c: 2.5, f: 15.5 },
  { id: 'feculents', name: 'Riz ou pâtes en plus au repas', detail: '+150 g cuits', k: 210, p: 6, c: 44, f: 1 },
  { id: 'huile', name: 'Huile d’olive sur le plat', detail: '1 c. à s.', k: 90, p: 0, c: 0, f: 10 },
  { id: 'banane-pb', name: 'Banane + beurre de cacahuète', detail: '1 banane + 1 c. à s.', k: 205, p: 5, c: 26, f: 8.4 },
  { id: 'oeufs', name: '3 œufs', detail: 'durs, brouillés ou au plat', k: 235, p: 21, c: 1, f: 16 }
];

const GEMINI_MODELS = ['gemini-2.5-flash', 'gemini-2.5-flash-lite', 'gemini-3-flash-preview', 'gemini-flash-latest'];

const TYPE_LABELS = { weight: 'Charge', assisted: 'Assisté', bodyweight: 'Poids du corps' };

/* Mass gainer (valeurs de l'étiquette Mutant Mass Extreme 2500 : 1 dose = 4 mesures = 285 g, dans l'eau).
   À vérifier sur ton pot et à corriger dans Programme → Compléments. */
const DEFAULT_GAINER = { name: 'Mutant Mass Extreme 2500', doseG: 285, k: 1070, p: 30, c: 230, f: 5, milkMl: 500, have: false };
const MILK_100 = { k: 46, p: 3.3, c: 4.8, f: 1.6 }; // lait demi-écrémé
/* Whey (étiquette Optimum Nutrition Gold Standard 100% Whey vanille, pour 30 g). Modifiable dans Programme → Compléments.
   WHEY_DOSE est recalculé à partir de S.whey au démarrage (applyWhey). */
const DEFAULT_WHEY = { name: 'Optimum Nutrition Gold Standard 100% Whey (vanille)', doseG: 30, k: 113, p: 24, c: 1.7, f: 1.3, milkMl: 500 };
const WHEY_DOSE = { g: 30, k: 113, p: 24, c: 1.7, f: 1.3 };
/* Recopie les valeurs de ma whey partout où l'appli en a besoin (dose, base de prix des courses, idées de collation). */
function applyWhey(st) {
  const w = (st && st.whey) || DEFAULT_WHEY, r = 100 / (w.doseG || 30);
  Object.assign(WHEY_DOSE, { g: w.doseG, k: w.k, p: w.p, c: w.c, f: w.f });
  const it = typeof PRICE_ITEMS !== 'undefined' && PRICE_ITEMS.find(i => i.id === 'whey');
  if (it) { it.m = [w.k * r, w.p * r, w.c * r, w.f * r]; it.n = 'Whey (' + w.name + ')'; }
  const sn = id => SNACKS.find(x => x.id === id);
  const milk = 3; // 300 ml
  if (sn('whey-eau')) Object.assign(sn('whey-eau'), { k: Math.round(w.k), p: Math.round(w.p), c: Math.round(w.c), f: Math.round(w.f) });
  if (sn('whey-lait')) Object.assign(sn('whey-lait'), { k: Math.round(w.k + MILK_100.k * milk), p: Math.round(w.p + MILK_100.p * milk), c: Math.round(w.c + MILK_100.c * milk), f: Math.round(w.f + MILK_100.f * milk) });
}
