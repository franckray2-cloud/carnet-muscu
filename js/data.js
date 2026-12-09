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

function buildDefaultProgram() {
  return applyHeavyScheme({
    rotation: ['push', 'pull', 'legs', 'upper'],
    sessions: {
      push: { name: 'Push', exercises: [
        ex('push-1', 4, 6, 8, 180, "pecs, triceps, avant d'épaule",
          [v('Développé couché barre'), v('Développé couché haltères', 'weight', 2), v('Chest press machine'), v('Développé Smith')]),
        ex('push-2', 3, 8, 10, 150, 'haut des pecs',
          [v('Développé incliné haltères', 'weight', 2), v('Développé incliné Smith'), v('Machine développé incliné')]),
        ex('push-3', 3, 8, 10, 120, "avant d'épaule, triceps",
          [v('Développé militaire haltères assis', 'weight', 2), v('Shoulder press machine'), v('Développé militaire Smith')]),
        ex('push-4', 4, 12, 15, 90, 'deltoïde moyen',
          [v('Élévations latérales poulie basse', 'weight', 1), v('Élévations latérales haltères', 'weight', 1), v('Élévations latérales machine')]),
        ex('push-5', 3, 12, 15, 90, 'pecs (étirement)',
          [v('Écarté poulie vis-à-vis'), v('Pec deck'), v('Écarté haltères', 'weight', 2)]),
        ex('push-6', 3, 10, 12, 90, 'triceps longue portion',
          [v('Extension triceps au-dessus de la tête poulie'), v('Extension nuque haltère', 'weight', 2), v('Barre au front EZ')]),
        ex('push-7', 3, 12, 15, 75, 'triceps',
          [v('Extension triceps corde'), v('Extension triceps barre droite poulie'), v('Dips machine')])
      ] },
      pull: { name: 'Pull', exercises: [
        ex('pull-1', 4, 8, 10, 150, 'grand dorsal',
          [v('Tirage vertical prise large'), v('Tractions assistées', 'assisted', 5), v('Tirage vertical machine')]),
        ex('pull-2', 4, 8, 10, 150, 'milieu du dos',
          [v('Rowing poitrine appuyée machine'), v('Rowing haltères banc incliné', 'weight', 2), v('Rowing T-bar appuyé')]),
        ex('pull-3', 3, 10, 12, 120, 'dorsaux, rhomboïdes',
          [v('Tirage horizontal poulie prise serrée'), v('Rowing haltère un bras', 'weight', 2), v('Rowing machine')]),
        ex('pull-4', 2, 12, 15, 90, 'grand dorsal (étirement)',
          [v('Pull-over poulie haute corde'), v('Pull-over haltère', 'weight', 2)]),
        ex('pull-5', 3, 12, 15, 90, "arrière d'épaule",
          [v('Face pull'), v('Reverse pec deck'), v('Oiseau haltères', 'weight', 1)]),
        ex('pull-6', 3, 8, 12, 90, 'biceps (étirement)',
          [v('Curl incliné haltères', 'weight', 2), v('Curl bayesian poulie'), v('Curl pupitre machine')]),
        ex('pull-7', 3, 10, 12, 75, 'brachial, avant-bras',
          [v('Curl marteau', 'weight', 2), v('Curl corde poulie prise marteau')])
      ] },
      legs: { name: 'Legs', exercises: [
        ex('legs-1', 4, 8, 10, 180, 'quadriceps, fessiers',
          [v('Presse à cuisses', 'weight', 5), v('Hack squat', 'weight', 5), v('Squat Smith'), v('Goblet squat', 'weight', 2)]),
        ex('legs-2', 3, 8, 10, 150, 'ischios, fessiers',
          [v('Soulevé de terre roumain barre'), v('Soulevé de terre roumain haltères', 'weight', 2), v('Extension lombaire 45° lestée', 'bodyweight', 2.5)]),
        ex('legs-3', 3, 10, 12, 90, 'ischios',
          [v('Leg curl assis'), v('Leg curl allongé')]),
        ex('legs-4', 3, 12, 15, 90, 'quadriceps',
          [v('Leg extension'), v('Fentes bulgares haltères', 'weight', 2)]),
        ex('legs-5', 4, 10, 15, 75, 'mollets',
          [v('Mollets à la presse (pause en bas)', 'weight', 5), v('Mollets debout machine'), v('Mollets Smith')]),
        ex('legs-6', 3, 10, 15, 60, 'abdos',
          [v('Crunch poulie'), v('Relevés de jambes suspendu', 'bodyweight', 2.5), v('Machine abdos')]),
        ex('legs-7', 3, 15, 20, 60, 'deltoïde moyen',
          [v('Élévations latérales haltères', 'weight', 1), v('Élévations latérales machine'), v('Élévations latérales poulie basse', 'weight', 1)])
      ] },
      upper: { name: 'Upper', exercises: [
        ex('upper-1', 4, 8, 10, 150, 'pecs',
          [v('Chest press machine'), v('Développé couché haltères', 'weight', 2), v('Pompes lestées', 'bodyweight', 2.5)]),
        ex('upper-2', 4, 8, 10, 150, 'dorsaux',
          [v('Tractions assistées', 'assisted', 5), v('Tirage vertical prise neutre'), v('Tirage unilatéral poulie')]),
        ex('upper-3', 3, 10, 12, 120, 'dos',
          [v('Rowing haltère un bras', 'weight', 2), v('Rowing machine unilatéral'), v('Rowing poulie unilatéral')]),
        ex('upper-4', 4, 12, 15, 90, 'deltoïde moyen',
          [v('Élévations latérales machine'), v('Élévations latérales haltères', 'weight', 1), v('Élévations latérales poulie basse', 'weight', 1)]),
        ex('upper-5', 3, 8, 12, 120, 'triceps, bas des pecs',
          [v('Dips assistés', 'assisted', 5), v('Développé couché prise serrée'), v('Dips machine')]),
        ex('upper-6a', 3, 10, 12, 0, 'biceps',
          [v('Curl bayesian poulie'), v('Curl haltères debout', 'weight', 2)],
          'Superset : enchaîne directement avec la barre au front, puis 90 s de repos.'),
        ex('upper-6b', 3, 10, 12, 90, 'triceps',
          [v('Barre au front EZ'), v('Extension triceps poulie haute')],
          'Superset avec le curl : 90 s de repos après les deux.'),
        ex('upper-7', 3, 15, 15, 75, "arrière d'épaule",
          [v('Reverse pec deck'), v('Face pull'), v('Oiseau haltères', 'weight', 1)])
      ] }
    }
  });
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
const DEFAULT_GAINER = { name: 'Mutant Mass Extreme 2500', doseG: 285, k: 1070, p: 30, c: 230, f: 5, milkMl: 500 };
const MILK_100 = { k: 46, p: 3.3, c: 4.8, f: 1.6 }; // lait demi-écrémé
const WHEY_DOSE = { g: 30, k: 117, p: 23.4, c: 2.1, f: 1.8 };
