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

/* Produits de remplacement (Mes produits) : alt = produit de base remplacé ;
   keep = ce qu'on garde identique en convertissant (p : protéines, c : glucides, k : calories, g : même poids). */
PRICE_ITEMS.push(
  { id: 'dinde',      n: 'Escalopes de dinde',              kind: 'frais', aisle: 'Boucherie',        pack: 500, packLabel: '500 g', price: 4.99, m: [105, 23, 0, 1.2], alt: 'poulet', keep: 'p' },
  { id: 'hachepb',    n: 'Viande hachée porc-bœuf',         kind: 'frais', aisle: 'Boucherie',        pack: 500, packLabel: '500 g', price: 3.49, m: [215, 18, 0, 16], alt: 'hache', keep: 'p' },
  { id: 'sardines',   n: 'Sardines à l’huile (lot de 4)',   kind: 'stock', aisle: 'Conserves',        pack: 400, packLabel: '4 × 100 g égouttées', price: 4.29, m: [210, 24, 0, 13], alt: 'thon', keep: 'p' },
  { id: 'maquereau',  n: 'Maquereaux (lot de 3)',           kind: 'stock', aisle: 'Conserves',        pack: 360, packLabel: '3 × 120 g', price: 3.49, m: [190, 18, 2, 12], alt: 'thon', keep: 'p' },
  { id: 'semoule',    n: 'Semoule de blé',                  kind: 'stock', aisle: 'Épicerie salée',   pack: 1000, packLabel: '1 kg', price: 1.19, m: [360, 12, 72, 1.5], alt: 'pates', keep: 'c' },
  { id: 'pdt',        n: 'Pommes de terre',                 kind: 'frais', aisle: 'Fruits et légumes', pack: 2000, packLabel: 'sac de 2 kg', price: 1.99, m: [77, 2, 17, 0.1], alt: 'riz', keep: 'c' },
  { id: 'patate',     n: 'Patates douces',                  kind: 'frais', aisle: 'Fruits et légumes', pack: 1000, packLabel: '1 kg', price: 2.49, m: [86, 1.6, 20, 0.1], alt: 'riz', keep: 'c' },
  { id: 'poischiches', n: 'Pois chiches (conserve)',        kind: 'stock', aisle: 'Conserves',        pack: 265, packLabel: '400 g (265 g égouttés)', price: 0.79, m: [140, 7.5, 16, 2.5], alt: 'lentilles', keep: 'p' },
  { id: 'haricots',   n: 'Haricots rouges (conserve)',      kind: 'stock', aisle: 'Conserves',        pack: 250, packLabel: '400 g (250 g égouttés)', price: 0.75, m: [115, 8, 13, 0.5], alt: 'lentilles', keep: 'p' },
  { id: 'cacahuetes', n: 'Cacahuètes grillées',             kind: 'stock', aisle: 'Petit-déjeuner',   pack: 500, packLabel: '500 g', price: 2.29, m: [600, 26, 10, 49], alt: 'pb', keep: 'k' },
  { id: 'amandes',    n: 'Amandes',                         kind: 'stock', aisle: 'Petit-déjeuner',   pack: 200, packLabel: '200 g', price: 2.79, m: [600, 21, 8, 52], alt: 'pb', keep: 'k' },
  { id: 'pommes',     n: 'Pommes',                          kind: 'frais', aisle: 'Fruits et légumes', pack: 150, packLabel: 'à l’unité, ≈ 1,49 € le kg', price: 0.22, m: [52, 0.3, 12, 0.2], unit: [150, 'pomme', 'pommes'], alt: 'banane', keep: 'c' },
  { id: 'laitdemi',   n: 'Lait demi-écrémé',                kind: 'frais', aisle: 'Crèmerie et œufs', pack: 1000, packLabel: '1 L', price: 0.99, m: [46, 3.3, 4.8, 1.6], unit: [1000, 'L', 'L'], alt: 'lait', keep: 'g' },
  { id: 'baguette',   n: 'Baguette',                        kind: 'frais', aisle: 'Boulangerie',      pack: 250, packLabel: '1 baguette', price: 0.45, m: [270, 9, 55, 1.5], alt: 'pain', keep: 'c' },
  { id: 'wraps',      n: 'Tortillas de blé (×8)',           kind: 'frais', aisle: 'Boulangerie',      pack: 320, packLabel: '8 tortillas', price: 1.29, m: [310, 8.5, 52, 7], unit: [40, 'tortilla', 'tortillas'], alt: 'pain', keep: 'c' },
  { id: 'brocolis',   n: 'Brocolis surgelés',               kind: 'frais', aisle: 'Surgelés',         pack: 1000, packLabel: '1 kg', price: 1.79, m: [30, 3, 3, 0.5], alt: 'legumes', keep: 'g' },
  { id: 'hverts',     n: 'Haricots verts surgelés',         kind: 'frais', aisle: 'Surgelés',         pack: 1000, packLabel: '1 kg', price: 1.49, m: [30, 2, 4, 0.2], alt: 'legumes', keep: 'g' }
);

/* Recettes plaque + micro-ondes. needs = produits nécessaires (id de base ou de remplacement).
   Valeurs pour 1 portion. */
const RECIPES = [
  { n: 'Bowl poulet, riz, légumes', needs: ['poulet', 'riz', 'legumes', 'huile'], k: 670, p: 45, c: 86, f: 15, t: '20 min · plaque',
    ing: ['150 g de poulet cru', '100 g de riz (sec)', '150 g de légumes surgelés', '1 c. à s. d’huile, épices'],
    steps: ['Fais cuire le riz (eau bouillante salée, 10-12 min).', 'Coupe le poulet en dés, fais-le dorer 6-8 min à la poêle avec l’huile et les épices.', 'Ajoute les légumes surgelés 5 min.', 'Mélange avec le riz. Se garde 3 jours en boîte au frigo.'] },
  { n: 'Poulet curry crémeux', needs: ['poulet', 'riz', 'fb', 'epices'], k: 745, p: 52, c: 90, f: 18, t: '20 min · plaque',
    ing: ['150 g de poulet cru', '100 g de riz (sec)', '100 g de fromage blanc', '1 c. à c. de curry, 1 c. à s. d’huile'],
    steps: ['Cuire le riz.', 'Dore le poulet en dés avec l’huile et le curry.', 'Hors du feu, ajoute le fromage blanc (sinon il tranche) et mélange.', 'Sers sur le riz.'] },
  { n: 'Pâtes au steak haché et légumes', needs: ['pates', 'hache', 'legumes'], k: 660, p: 39, c: 94, f: 13, t: '15 min · plaque',
    ing: ['120 g de pâtes (sèches)', '1 steak haché (100 g)', '150 g de légumes surgelés', '1 c. à c. d’huile'],
    steps: ['Cuire les pâtes.', 'Émiette le steak dans la poêle, fais-le cuire 5 min.', 'Ajoute les légumes 5 min, sale, poivre.', 'Mélange avec les pâtes.'] },
  { n: 'Pâtes au thon', needs: ['pates', 'thon', 'huile'], k: 650, p: 44, c: 86, f: 13, t: '12 min · plaque',
    ing: ['120 g de pâtes (sèches)', '1 boîte de thon (112 g égoutté)', '1 c. à s. d’huile', 'épices'],
    steps: ['Cuire les pâtes.', 'Égoutte, ajoute le thon émietté, l’huile et les épices.', 'Option : 1 c. à s. de fromage blanc pour la sauce.'] },
  { n: 'Omelette 4 œufs + tartines', needs: ['oeufs', 'pain'], k: 535, p: 34, c: 32, f: 29, t: '8 min · plaque',
    ing: ['4 œufs', '2 tranches de pain', '1 c. à c. d’huile'],
    steps: ['Bats les œufs avec sel et poivre.', 'Poêle chaude avec l’huile, verse, cuis 3-4 min.', 'Plie en deux, sers avec le pain.'] },
  { n: 'Œufs brouillés au micro-ondes', needs: ['oeufs'], k: 315, p: 28, c: 2, f: 21, t: '3 min · micro-ondes',
    ing: ['4 œufs', 'sel, poivre'],
    steps: ['Bats les œufs dans un bol.', '1 min au micro-ondes, mélange.', 'Encore 30 s à 1 min jusqu’à la cuisson voulue.'] },
  { n: 'Overnight oats protéinés', needs: ['avoine', 'lait', 'whey', 'banane'], k: 715, p: 45, c: 89, f: 19, t: '3 min la veille',
    ing: ['80 g de flocons d’avoine', '300 ml de lait', '1 dose de whey', '1 banane'],
    steps: ['Le soir, mélange avoine, whey et lait dans une boîte.', 'Ferme et laisse au frigo pour la nuit.', 'Le matin : ajoute la banane coupée. Froid ou 1 min au micro-ondes.'] },
  { n: 'Riz sauté aux œufs (façon cantonais)', needs: ['riz', 'oeufs', 'legumes', 'huile'], k: 740, p: 31, c: 87, f: 28, t: '15 min · plaque',
    ing: ['100 g de riz (sec), cuit la veille si possible', '3 œufs', '150 g de légumes surgelés', '1 c. à s. d’huile'],
    steps: ['Poêle chaude avec l’huile : légumes 4 min.', 'Pousse sur le côté, brouille les œufs.', 'Ajoute le riz cuit, mélange 3 min à feu vif. Sauce soja si tu en as.'] },
  { n: 'Dhal de lentilles express', needs: ['lentilles', 'riz', 'epices'], k: 630, p: 28, c: 97, f: 12, t: '25 min · plaque',
    ing: ['100 g de lentilles (sèches)', '60 g de riz', '1 c. à c. de curry', '1 c. à s. d’huile'],
    steps: ['Rince les lentilles, couvre d’eau (3 fois leur volume), cuis 20 min avec le curry.', 'Cuis le riz à côté.', 'Ajoute l’huile, sale, sers ensemble.'] },
  { n: 'Fromage blanc avoine banane', needs: ['fb', 'avoine', 'banane', 'pb'], k: 575, p: 31, c: 66, f: 20, t: '2 min · collation',
    ing: ['250 g de fromage blanc', '50 g de flocons d’avoine', '1 banane', '1 c. à s. de beurre de cacahuète'],
    steps: ['Mélange tout dans un bol.', 'Parfait le soir avant de dormir.'] },
  { n: 'Shake maison (prise de masse)', needs: ['lait', 'whey', 'avoine', 'banane', 'pb'], k: 930, p: 55, c: 105, f: 34, t: '3 min · shaker',
    ing: ['500 ml de lait entier', '1 dose de whey', '80 g de flocons d’avoine (mixés ou fins)', '1 banane écrasée', '1 c. à s. de beurre de cacahuète'],
    steps: ['Sans mixeur : avoine fine + banane bien écrasée à la fourchette.', 'Tout dans le shaker, secoue 30 s.'] },
  { n: 'Tartines au thon', needs: ['pain', 'thon', 'fb'], k: 415, p: 41, c: 46, f: 6, t: '5 min',
    ing: ['3 tranches de pain', '1 boîte de thon', '2 c. à s. de fromage blanc', 'poivre, paprika'],
    steps: ['Mélange le thon et le fromage blanc.', 'Tartine sur le pain grillé.'] },
  { n: 'Steaks hachés et pommes de terre', needs: ['hache', 'pdt', 'legumes'], k: 620, p: 53, c: 76, f: 12, t: '15 min · micro-ondes + plaque',
    ing: ['2 steaks hachés', '400 g de pommes de terre', '150 g de légumes surgelés'],
    steps: ['Pommes de terre lavées, piquées à la fourchette, 8-10 min au micro-ondes (couvertes).', 'Steaks 3 min de chaque côté à la poêle.', 'Légumes 5 min à la poêle ou au micro-ondes.'] },
  { n: 'Dinde et semoule', needs: ['dinde', 'semoule', 'legumes'], k: 640, p: 45, c: 92, f: 9, t: '12 min · plaque',
    ing: ['150 g de dinde', '100 g de semoule (sèche)', '150 g de légumes surgelés', '1 c. à c. d’huile'],
    steps: ['Semoule : même volume d’eau bouillante, couvre 5 min, égraine.', 'Dinde en lamelles dorée 6 min.', 'Ajoute les légumes 5 min et sers sur la semoule.'] },
  { n: 'Wraps poulet', needs: ['wraps', 'poulet', 'fb'], k: 620, p: 50, c: 70, f: 14, t: '12 min · plaque',
    ing: ['2 tortillas', '150 g de poulet', '60 g de fromage blanc', 'épices'],
    steps: ['Poulet en lamelles avec épices, 6-8 min à la poêle.', 'Fromage blanc sur les tortillas, poulet, roule.'] },
  { n: 'Tartines sardines', needs: ['sardines', 'pain'], k: 520, p: 33, c: 45, f: 22, t: '3 min',
    ing: ['1 boîte de sardines', '3 tranches de pain'],
    steps: ['Écrase les sardines à la fourchette avec un peu de leur huile.', 'Tartine sur le pain.'] }
];
