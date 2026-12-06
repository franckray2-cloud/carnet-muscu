/* Données « Courses & semaine » : planning Lyon / Paris, salles, CROUS, base de prix. */
'use strict';

/* Semaines IAE à Lyon (2026-2027), du premier au dernier jour à Lyon. */
const DEFAULT_LYON_WEEKS = [
  ['2026-12-14', '2026-12-18', ''],
  ['2027-01-25', '2027-01-29', ''],
  ['2027-02-08', '2027-02-12', ''],
  ['2027-02-22', '2027-02-26', ''],
  ['2027-03-08', '2027-03-12', ''],
  ['2027-03-30', '2027-04-02', ''],
  ['2027-04-19', '2027-04-23', ''],
  ['2027-05-10', '2027-05-14', ''],
  ['2027-05-31', '2027-06-04', ''],
  ['2027-06-21', '2027-06-25', 'Soutenances (demi-journée)']
];

function defaultPlanning() {
  return {
    weeks: DEFAULT_LYON_WEEKS.map((w, i) => ({ id: 'w' + i, start: w[0], end: w[1], note: w[2] })),
    overrides: {},  // { 'AAAA-MM-JJ': 'lyon' | 'paris' }
    gyms: { lyon: 'Fitness Park Lyon Part-Dieu', paris: 'Fitness Park Malakoff' }
  };
}

/* Repas CROUS (valeurs modifiables dans les réglages). */
const DEFAULT_CROUS = {
  leger:   { label: 'Léger',   k: 650,  p: 25, c: 75,  f: 25 },
  normal:  { label: 'Normal',  k: 900,  p: 35, c: 100, f: 30 },
  copieux: { label: 'Copieux', k: 1100, p: 45, c: 125, f: 42 }
};
const CROUS_TIP = 'Prends le plat avec viande ou poisson, une grosse portion de féculents, du pain, un laitage et un dessert.';

const STORES = { lidl: 'Lidl', aldi: 'Aldi', superu: 'Super U', franprix: 'Franprix' };
const DEFAULT_COEFS = { lidl: 1, aldi: 1, superu: 1.15, franprix: 1.35 };

const AISLES = ['Fruits et légumes', 'Boulangerie', 'Crèmerie et œufs', 'Boucherie', 'Surgelés', 'Petit-déjeuner', 'Épicerie salée', 'Conserves', 'Huiles et épices', 'Nutrition sportive'];

/* Base de prix : estimations Lidl (prix à peu près les mêmes partout en France), modifiables.
   kind : 'stock' = produit sec qui reste à Lyon ; 'frais' = à finir avant vendredi.
   pack = contenu d'un paquet en grammes (ou ml), m = valeurs pour 100 g. */
const PRICE_ITEMS = [
  { id: 'avoine',    n: 'Flocons d’avoine',          kind: 'stock', aisle: 'Petit-déjeuner',  pack: 1000, packLabel: '1 kg',   price: 1.39, m: [370, 13, 60, 7] },
  { id: 'riz',       n: 'Riz long grain',            kind: 'stock', aisle: 'Épicerie salée',  pack: 1000, packLabel: '1 kg',   price: 1.69, m: [355, 7, 78, 1] },
  { id: 'pates',     n: 'Pâtes',                     kind: 'stock', aisle: 'Épicerie salée',  pack: 1000, packLabel: '1 kg',   price: 1.29, m: [360, 12.5, 72, 1.5] },
  { id: 'lentilles', n: 'Lentilles vertes',          kind: 'stock', aisle: 'Épicerie salée',  pack: 500,  packLabel: '500 g',  price: 1.29, m: [330, 24, 50, 1.5] },
  { id: 'pb',        n: 'Beurre de cacahuète',       kind: 'stock', aisle: 'Petit-déjeuner',  pack: 350,  packLabel: '350 g',  price: 2.49, m: [600, 25, 15, 50] },
  { id: 'huile',     n: 'Huile de tournesol',        kind: 'stock', aisle: 'Huiles et épices', pack: 920, packLabel: '1 L',    price: 2.19, m: [900, 0, 0, 100] },
  { id: 'epices',    n: 'Épices (curry, paprika, sel, poivre)', kind: 'stock', aisle: 'Huiles et épices', pack: 0, packLabel: '1 pot', price: 0.99, m: null },
  { id: 'thon',      n: 'Thon au naturel (lot de 3)', kind: 'stock', aisle: 'Conserves',      pack: 336,  packLabel: '3 × 112 g égoutté', price: 3.99, m: [116, 26, 0, 1] },
  { id: 'whey',      n: 'Whey',                      kind: 'stock', aisle: 'Nutrition sportive', pack: 1000, packLabel: '1 kg', price: 24.99, m: [390, 78, 7, 6], owned: true },
  { id: 'oeufs',     n: 'Œufs',                      kind: 'frais', aisle: 'Crèmerie et œufs', pack: 660, packLabel: 'boîte de 12', price: 2.99, m: [143, 12.6, 0.7, 9.5], unit: [55, 'œuf', 'œufs'] },
  { id: 'lait',      n: 'Lait entier',               kind: 'frais', aisle: 'Crèmerie et œufs', pack: 1000, packLabel: '1 L',  price: 1.15, m: [65, 3.3, 4.8, 3.6], unit: [1000, 'L', 'L'] },
  { id: 'fb',        n: 'Fromage blanc 3 %',         kind: 'frais', aisle: 'Crèmerie et œufs', pack: 1000, packLabel: '1 kg', price: 1.89, m: [75, 7.5, 4, 3.2] },
  { id: 'skyr',      n: 'Skyr nature',               kind: 'frais', aisle: 'Crèmerie et œufs', pack: 500,  packLabel: '500 g', price: 1.69, m: [63, 11, 4, 0.2] },
  { id: 'poulet',    n: 'Filets de poulet',          kind: 'frais', aisle: 'Boucherie',        pack: 500,  packLabel: '500 g', price: 5.49, m: [110, 23, 0, 1.5] },
  { id: 'hache',     n: 'Steaks hachés 5 %',         kind: 'frais', aisle: 'Boucherie',        pack: 400,  packLabel: '4 × 100 g', price: 3.99, m: [125, 21, 0, 5], unit: [100, 'steak', 'steaks'] },
  { id: 'banane',    n: 'Bananes',                   kind: 'frais', aisle: 'Fruits et légumes', pack: 120, packLabel: 'à l’unité, ≈ 1,69 € le kg', price: 0.24, m: [90, 1.1, 20, 0.3], unit: [120, 'banane', 'bananes'] },
  { id: 'legumes',   n: 'Légumes surgelés (poêlée)', kind: 'frais', aisle: 'Surgelés',         pack: 1000, packLabel: '1 kg', price: 1.89, m: [40, 2, 5, 1] },
  { id: 'pain',      n: 'Pain de mie complet',       kind: 'frais', aisle: 'Boulangerie',      pack: 500,  packLabel: '500 g (14 tranches)', price: 1.39, m: [250, 9, 43, 3.5], unit: [35, 'tranche', 'tranches'] }
];

/* Extras à acheter quand je suis à Paris (budget 5-10 € par semaine). */
const PARIS_EXTRAS = [
  { id: 'avoine', why: 'pour le shake maison' },
  { id: 'pb', why: 'tartines et shake' },
  { id: 'skyr', why: 'collation protéinée (×2 pots)', qty: 2 },
  { id: 'whey', why: 'seulement quand ton pot est presque vide (hors budget de la semaine)', optional: true }
];

const PARIS_TIPS = [
  'Sers-toi une grosse portion de féculents (pâtes, riz, pommes de terre : 2 louches) et de viande ou de poisson, et reprends-en si tu as encore faim.',
  'Garde le shake maison chaque jour : 500 ml de lait, whey, 80 g d’avoine, 1 banane, 1 c. à s. de beurre de cacahuète, soit environ 930 kcal d’un coup.',
  'Collation : fromage blanc ou skyr, ou 2 tartines au beurre de cacahuète avec un verre de lait.',
  'Pain et fromage à table, un dessert : ce sont des calories faciles.',
  'Préviens tes parents que tu es en prise de masse : plus de féculents, de la viande, des œufs.'
];
