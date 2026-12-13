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

const STORES = { lidl: 'Lidl', aldi: 'Aldi', carrefour: 'Carrefour', superu: 'Super U', franprix: 'Franprix' };
const DEFAULT_COEFS = { lidl: 1, aldi: 1, carrefour: 1.12, superu: 1.15, franprix: 1.35 }; // Carrefour : estimation (hyper ou Market), à corriger avec tes tickets

const AISLES = ['Fruits et légumes', 'Boulangerie', 'Crèmerie et œufs', 'Boucherie', 'Traiteur', 'Surgelés', 'Petit-déjeuner', 'Épicerie salée', 'Conserves', 'Huiles et épices', 'Nutrition sportive'];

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
  { id: 'oeufs',     n: 'Œufs',                      kind: 'frais', aisle: 'Crèmerie et œufs', pack: 660, packLabel: 'boîte de 12', price: 2.99, m: [143, 12.6, 0.7, 9.5], unit: [55, 'œuf', 'œufs'], life: 28 },
  { id: 'lait',      n: 'Lait entier (UHT)',         kind: 'frais', aisle: 'Crèmerie et œufs', pack: 1000, packLabel: '1 L',  price: 1.15, m: [65, 3.3, 4.8, 3.6], unit: [1000, 'L', 'L'], life: 30 },
  { id: 'fb',        n: 'Fromage blanc 3 %',         kind: 'frais', aisle: 'Crèmerie et œufs', pack: 1000, packLabel: '1 kg', price: 1.89, m: [75, 7.5, 4, 3.2], life: 14 },
  { id: 'skyr',      n: 'Skyr nature',               kind: 'frais', aisle: 'Crèmerie et œufs', pack: 500,  packLabel: '500 g', price: 1.69, m: [63, 11, 4, 0.2], life: 14 },
  { id: 'poulet',    n: 'Filets de poulet',          kind: 'frais', aisle: 'Boucherie',        pack: 500,  packLabel: '500 g', price: 5.49, m: [110, 23, 0, 1.5], life: 3, cat: 'viande' },
  { id: 'hache',     n: 'Steaks hachés 5 %',         kind: 'frais', aisle: 'Boucherie',        pack: 400,  packLabel: '4 × 100 g', price: 3.99, m: [125, 21, 0, 5], unit: [100, 'steak', 'steaks'], life: 3, cat: 'viande' },
  { id: 'banane',    n: 'Bananes',                   kind: 'frais', aisle: 'Fruits et légumes', pack: 120, packLabel: 'à l’unité, ≈ 1,69 € le kg', price: 0.24, m: [90, 1.1, 20, 0.3], unit: [120, 'banane', 'bananes'], life: 6 },
  { id: 'legumes',   n: 'Légumes surgelés (poêlée)', kind: 'frais', aisle: 'Surgelés',         pack: 1000, packLabel: '1 kg', price: 1.89, m: [40, 2, 5, 1], frozen: true },
  { id: 'pain',      n: 'Pain de mie complet',       kind: 'frais', aisle: 'Boulangerie',      pack: 500,  packLabel: '500 g (14 tranches)', price: 1.39, m: [250, 9, 43, 3.5], unit: [35, 'tranche', 'tranches'], life: 10 }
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

/* Produits de remplacement (Mes produits) : alt = produit de base remplacé ;
   keep = ce qu'on garde identique en convertissant (p : protéines, c : glucides, k : calories, g : même poids). */
PRICE_ITEMS.push(
  { id: 'dinde',      n: 'Escalopes de dinde',              kind: 'frais', aisle: 'Boucherie',        pack: 500, packLabel: '500 g', price: 4.99, m: [105, 23, 0, 1.2], alt: 'poulet', keep: 'p', life: 3, cat: 'viande' },
  { id: 'hachepb',    n: 'Viande hachée porc-bœuf',         kind: 'frais', aisle: 'Boucherie',        pack: 500, packLabel: '500 g', price: 3.49, m: [215, 18, 0, 16], alt: 'hache', keep: 'p', life: 2, cat: 'viande' },
  { id: 'sardines',   n: 'Sardines à l’huile (lot de 4)',   kind: 'stock', aisle: 'Conserves',        pack: 400, packLabel: '4 × 100 g égouttées', price: 4.29, m: [210, 24, 0, 13], alt: 'thon', keep: 'p' },
  { id: 'maquereau',  n: 'Maquereaux (lot de 3)',           kind: 'stock', aisle: 'Conserves',        pack: 360, packLabel: '3 × 120 g', price: 3.49, m: [190, 18, 2, 12], alt: 'thon', keep: 'p' },
  { id: 'semoule',    n: 'Semoule de blé',                  kind: 'stock', aisle: 'Épicerie salée',   pack: 1000, packLabel: '1 kg', price: 1.19, m: [360, 12, 72, 1.5], alt: 'pates', keep: 'c' },
  { id: 'pdt',        n: 'Pommes de terre',                 kind: 'frais', aisle: 'Fruits et légumes', pack: 1000, packLabel: 'au kilo (en vrac)', price: 1.29, m: [77, 2, 17, 0.1], alt: 'riz', keep: 'c', life: 21 },
  { id: 'patate',     n: 'Patates douces',                  kind: 'frais', aisle: 'Fruits et légumes', pack: 1000, packLabel: '1 kg', price: 2.49, m: [86, 1.6, 20, 0.1], alt: 'riz', keep: 'c', life: 14 },
  { id: 'poischiches', n: 'Pois chiches (conserve)',        kind: 'stock', aisle: 'Conserves',        pack: 265, packLabel: '400 g (265 g égouttés)', price: 0.79, m: [140, 7.5, 16, 2.5], alt: 'lentilles', keep: 'p' },
  { id: 'haricots',   n: 'Haricots rouges (conserve)',      kind: 'stock', aisle: 'Conserves',        pack: 250, packLabel: '400 g (250 g égouttés)', price: 0.75, m: [115, 8, 13, 0.5], alt: 'lentilles', keep: 'p' },
  { id: 'cacahuetes', n: 'Cacahuètes grillées',             kind: 'stock', aisle: 'Petit-déjeuner',   pack: 500, packLabel: '500 g', price: 2.29, m: [600, 26, 10, 49], alt: 'pb', keep: 'k' },
  { id: 'amandes',    n: 'Amandes',                         kind: 'stock', aisle: 'Petit-déjeuner',   pack: 200, packLabel: '200 g', price: 2.79, m: [600, 21, 8, 52], alt: 'pb', keep: 'k' },
  { id: 'pommes',     n: 'Pommes',                          kind: 'frais', aisle: 'Fruits et légumes', pack: 150, packLabel: 'à l’unité, ≈ 1,49 € le kg', price: 0.22, m: [52, 0.3, 12, 0.2], unit: [150, 'pomme', 'pommes'], alt: 'banane', keep: 'c', life: 21 },
  { id: 'laitdemi',   n: 'Lait demi-écrémé',                kind: 'frais', aisle: 'Crèmerie et œufs', pack: 1000, packLabel: '1 L', price: 0.99, m: [46, 3.3, 4.8, 1.6], unit: [1000, 'L', 'L'], alt: 'lait', keep: 'g', life: 30 },
  { id: 'baguette',   n: 'Baguette',                        kind: 'frais', aisle: 'Boulangerie',      pack: 250, packLabel: '1 baguette', price: 0.45, m: [270, 9, 55, 1.5], alt: 'pain', keep: 'c', life: 1 },
  { id: 'wraps',      n: 'Tortillas de blé (×8)',           kind: 'frais', aisle: 'Boulangerie',      pack: 320, packLabel: '8 tortillas', price: 1.29, m: [310, 8.5, 52, 7], unit: [40, 'tortilla', 'tortillas'], alt: 'pain', keep: 'c', life: 21 },
  { id: 'brocolis',   n: 'Brocolis surgelés',               kind: 'frais', aisle: 'Surgelés',         pack: 1000, packLabel: '1 kg', price: 1.79, m: [30, 3, 3, 0.5], alt: 'legumes', keep: 'g', frozen: true },
  { id: 'hverts',     n: 'Haricots verts surgelés',         kind: 'frais', aisle: 'Surgelés',         pack: 1000, packLabel: '1 kg', price: 1.49, m: [30, 2, 4, 0.2], alt: 'legumes', keep: 'g', frozen: true }
);

/* Produits ajoutés pour les recettes de batch cooking (lot Courses, décembre 2026).
   Estimations Lidl (relevés 2026 : cuisses de poulet ≈ 4 € le kg chez Aldi et Carrefour), à corriger avec tes tickets.
   life = jours de conservation au frigo après l'achat ; cat 'viande' = viande crue ; longDlc = date limite longue. */
PRICE_ITEMS.push(
  { id: 'cuisses',    n: 'Cuisses de poulet',               kind: 'frais', aisle: 'Boucherie',        pack: 1000, packLabel: '≈ 1 kg (4 cuisses)', price: 4.49, m: [160, 13, 0, 11.5], life: 4, cat: 'viande' },
  { id: 'hache15',    n: 'Bœuf haché 15 %',                 kind: 'frais', aisle: 'Boucherie',        pack: 500,  packLabel: '500 g', price: 4.99, m: [215, 18.5, 0, 15.5], life: 2, cat: 'viande' },
  { id: 'saucisses',  n: 'Saucisses fumées',                kind: 'frais', aisle: 'Boucherie',        pack: 400,  packLabel: '4 saucisses (≈ 400 g)', price: 3.49, m: [290, 14, 1, 26], life: 14, cat: 'viande', longDlc: true },
  { id: 'oignon',     n: 'Oignons',                         kind: 'frais', aisle: 'Fruits et légumes', pack: 150, packLabel: 'à l’unité (≈ 1,49 € le kg)', price: 0.22, m: [40, 1.1, 8, 0.1], unit: [150, 'oignon', 'oignons'], life: 30 },
  { id: 'carotte',    n: 'Carottes',                        kind: 'frais', aisle: 'Fruits et légumes', pack: 100, packLabel: 'à l’unité (≈ 1,29 € le kg)', price: 0.13, m: [36, 0.8, 7, 0.2], unit: [100, 'carotte', 'carottes'], life: 21 },
  { id: 'poivron',    n: 'Poivrons',                        kind: 'frais', aisle: 'Fruits et légumes', pack: 150, packLabel: 'à l’unité', price: 0.69, m: [27, 1, 5, 0.2], unit: [150, 'poivron', 'poivrons'], life: 8 },
  { id: 'citron',     n: 'Citrons',                         kind: 'frais', aisle: 'Fruits et légumes', pack: 100, packLabel: 'à l’unité', price: 0.35, m: [30, 0.7, 3, 0.3], unit: [100, 'citron', 'citrons'], life: 21 },
  { id: 'ail',        n: 'Ail',                             kind: 'stock', aisle: 'Fruits et légumes', pack: 0,   packLabel: '1 tête', price: 0.49, m: null },
  { id: 'fromage',    n: 'Emmental râpé',                   kind: 'frais', aisle: 'Crèmerie et œufs', pack: 200,  packLabel: '200 g', price: 1.69, m: [380, 28, 0, 29], life: 21 },
  { id: 'beurre',     n: 'Beurre doux',                     kind: 'frais', aisle: 'Crèmerie et œufs', pack: 250,  packLabel: '250 g', price: 2.09, m: [740, 0.7, 0.7, 82], life: 30 },
  { id: 'lcorail',    n: 'Lentilles corail',                kind: 'stock', aisle: 'Épicerie salée',   pack: 500,  packLabel: '500 g', price: 1.99, m: [335, 24, 50, 2] },
  { id: 'tomconc',    n: 'Tomates concassées',              kind: 'stock', aisle: 'Conserves',        pack: 400,  packLabel: 'boîte de 400 g', price: 0.65, m: [24, 1.2, 4, 0.2] },
  { id: 'concentre',  n: 'Concentré de tomate',             kind: 'stock', aisle: 'Conserves',        pack: 140,  packLabel: '140 g', price: 0.79, m: [82, 4.3, 15, 0.5] },
  { id: 'coco',       n: 'Lait de coco',                    kind: 'stock', aisle: 'Conserves',        pack: 400,  packLabel: 'boîte de 400 ml', price: 1.29, m: [170, 1.6, 3, 17], ml: true },
  { id: 'petitspois', n: 'Petits pois (conserve)',          kind: 'stock', aisle: 'Conserves',        pack: 280,  packLabel: '400 g (280 g égouttés)', price: 0.85, m: [70, 5, 10, 0.5] },
  { id: 'moutarde',   n: 'Moutarde',                        kind: 'stock', aisle: 'Huiles et épices', pack: 370,  packLabel: 'pot de 370 g', price: 0.95, m: [150, 7, 4, 11] },
  { id: 'cube',       n: 'Bouillon de volaille (cubes)',    kind: 'stock', aisle: 'Huiles et épices', pack: 0,    packLabel: 'boîte de 10 cubes', price: 0.99, m: null },
  { id: 'soja',       n: 'Sauce soja',                      kind: 'stock', aisle: 'Huiles et épices', pack: 0,    packLabel: '250 ml', price: 1.29, m: null },
  { id: 'miel',       n: 'Miel',                            kind: 'stock', aisle: 'Petit-déjeuner',   pack: 500,  packLabel: 'pot de 500 g', price: 3.29, m: [320, 0.3, 80, 0] }
);

/* Produits « semaine chargée » (repas en 10 min, sans session cuisine). Estimations, à corriger avec tes tickets.
   Le riz en sachet micro-ondes est stérilisé en usine : rien à voir avec du riz cuit à l'avance chez soi. */
PRICE_ITEMS.push(
  { id: 'rizmo',      n: 'Riz cuit en sachet (micro-ondes)', kind: 'stock', aisle: 'Épicerie salée',   pack: 250,  packLabel: 'sachet de 250 g', price: 1.19, m: [150, 3.2, 31, 1.6] },
  { id: 'chili',      n: 'Chili con carne (conserve)',       kind: 'stock', aisle: 'Conserves',        pack: 400,  packLabel: 'boîte de 400 g', price: 1.49, m: [105, 6, 11, 3.8] },
  { id: 'pouletcuit', n: 'Émincés de poulet rôti (cuits)',   kind: 'frais', aisle: 'Traiteur',         pack: 200,  packLabel: '2 × 100 g', price: 2.79, m: [125, 24, 1, 3], life: 7 },
  { id: 'jambon',     n: 'Jambon blanc',                     kind: 'frais', aisle: 'Traiteur',         pack: 160,  packLabel: '4 tranches (160 g)', price: 1.59, m: [115, 21, 1, 3], life: 10 },
  { id: 'lasagnes',   n: 'Lasagnes bolognaise (barquette)',  kind: 'frais', aisle: 'Traiteur',         pack: 400,  packLabel: 'barquette de 400 g', price: 2.29, m: [145, 7, 14, 6.5], life: 7 }
);
