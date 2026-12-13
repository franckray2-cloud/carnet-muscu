/* Recettes du lot Courses : plats de session (se congèlent), express (10-15 min), petit-déj, collations.
   - ing : [produit, grammes par portion, 'serve' si on l'ajoute seulement au moment de manger].
     0 g = « il en faut un peu » (ail, cube, sauce soja) : l'appli vérifie juste que tu en as.
   - side : féculent cuit AU MOMENT de manger (jamais cuit à l'avance), par portion.
   - steps : [texte, minutes du minuteur]. Dans le texte, {id} = quantité totale pour la session.
   - Les calories, protéines et coûts sont calculés à partir des ingrédients (base de prix).
   Règles de sécurité (ANSES, sante.fr, Santé Canada) : frigo 3 jours (jour de cuisson = jour 0),
   au froid moins de 2 h après la cuisson, congélateur 2-3 mois (burritos 1 mois), jamais recongeler. */
'use strict';

const CUISINES = { afro: 'Africaine / antillaise', texmex: 'Tex-mex', asia: 'Asiatique / indienne', ita: 'Italienne / française' };
const RECIPE_TAGS = { s1: 'Session 1', s2: 'Session 2', express: 'Express', rapide: 'Semaine chargée', pdj: 'Petit-déj', collation: 'Collation', vide: 'Vide-frigo' };
const SIDES = {
  riz: { n: 'riz', how: '12-15 min dans l’eau bouillante salée' },
  pates: { n: 'pâtes', how: '10 min dans l’eau bouillante salée' },
  semoule: { n: 'semoule', how: '5 min : même volume d’eau bouillante, couvercle, puis égrainer' },
  pdt: { n: 'pommes de terre', how: '8-10 min au micro-ondes, piquées et couvertes' }
};
/* Forme « burritos » pour les chilis : 2 burritos par portion, 2 portions par place au congélateur. */
const BURRITO = { name: 'Burritos', perSlot: 2, days: 30, add: [['wraps', 80], ['fromage', 30], ['riz', 60]] };
const RICE_WARNING = 'Riz cuit à l’avance : refroidis-le vite (étalé dans un plat), au frigo ou au congélateur moins de 2 h après la cuisson, mangé dans les 24 h s’il est au frigo, et réchauffé une seule fois.';

const RECIPES = [
  /* ---------- Plats de session 1 (jour d'arrivée, se congèlent) ---------- */
  { key: 'mafe', n: 'Mafé de poulet', cui: 'afro', tags: ['s1'], fr: true, time: '1 h 15 (dont 45 min de mijotage)',
    ing: [['cuisses', 350], ['pb', 30], ['oignon', 75], ['carotte', 75], ['tomconc', 100], ['concentre', 10], ['huile', 5], ['cube', 0], ['ail', 0]],
    side: ['riz', 110], spices: ['piment (facultatif)'],
    steps: [
      ['Épluche et émince {oignon}, coupe {carotte} en rondelles, écrase 2 gousses d’ail.'],
      ['Faitout, feu moyen-vif, {huile} : fais dorer {cuisses} 4-5 min de chaque côté (pas besoin de les cuire à cœur). Retire-les dans une assiette.', 10],
      ['Même faitout, feu moyen : les oignons 5 min jusqu’à ce qu’ils soient tendres, puis l’ail, {concentre} et {tomconc}. Remue 2 min.', 7],
      ['Délaie {pb} (pur) et le cube dans 2 louches d’eau chaude. Verse dans le faitout, ajoute les carottes, remets les cuisses et de l’eau juste à hauteur.'],
      ['Couvre et laisse mijoter à feu doux en remuant de temps en temps (le beurre de cacahuète accroche au fond). Pendant ce temps : lave les boîtes et prépare les overnight oats de demain.', 45],
      ['Vérifie : la chair se détache de l’os, plus de rose près de l’os. Sale, poivre. Sauce trop liquide ? 10 min sans couvercle.']
    ] },
  { key: 'yassa', n: 'Poulet yassa', cui: 'afro', tags: ['s1'], fr: true, time: '1 h 15 (marinade possible la veille)',
    ing: [['cuisses', 350], ['oignon', 200], ['citron', 50], ['moutarde', 10], ['huile', 10], ['cube', 0], ['ail', 0]],
    side: ['riz', 110], spices: ['poivre', 'piment (facultatif)'],
    steps: [
      ['Marinade : le jus de {citron}, {moutarde}, 2 gousses d’ail écrasées, sel, poivre. Enrobe {cuisses} et laisse au frigo 30 min minimum (ou depuis la veille, encore mieux).', 30],
      ['Pendant la marinade : émince finement {oignon} (c’est la base du yassa, il en faut beaucoup).'],
      ['Faitout, feu moyen-vif, la moitié de {huile} : égoutte les cuisses (garde la marinade) et fais-les dorer 4-5 min par face. Retire-les.', 10],
      ['Reste de l’huile, feu moyen : les oignons 15 min en remuant, jusqu’à ce qu’ils soient fondants et dorés.', 15],
      ['Remets les cuisses, verse la marinade, le cube émietté et 1 grand verre d’eau. Couvre, feu doux. Pendant ce temps : boîtes et overnight oats de demain.', 35],
      ['Vérifie la cuisson (plus de rose près de l’os). Goûte : ajoute du citron ou de la moutarde si besoin.']
    ] },
  { key: 'colombo', n: 'Colombo de poulet', cui: 'afro', tags: ['s1'], fr: true, time: '1 h',
    ing: [['cuisses', 350], ['oignon', 75], ['carotte', 100], ['tomconc', 50], ['huile', 5], ['ail', 0]],
    side: ['riz', 110], spices: ['poudre de colombo (2 c. à s. pour 4 portions)', 'thym'],
    steps: [
      ['Émince {oignon}, coupe {carotte} en rondelles, écrase 2 gousses d’ail.'],
      ['Faitout, feu moyen-vif, {huile} : dore {cuisses} 4-5 min par face. Retire-les.', 10],
      ['Les oignons 5 min, puis l’ail et la poudre de colombo 1 min (ça doit sentir fort, sans brûler).', 6],
      ['Remets les cuisses, ajoute les carottes, {tomconc}, du thym et de l’eau à mi-hauteur. Couvre, feu doux. Pendant ce temps : boîtes et overnight oats.', 40],
      ['Vérifie la cuisson, sale, poivre.']
    ] },
  { key: 'chili', n: 'Chili con carne', cui: 'texmex', tags: ['s1'], fr: true, form: 'burritos', time: '50 min',
    ing: [['hache15', 130], ['haricots', 125], ['oignon', 75], ['poivron', 50], ['tomconc', 120], ['concentre', 10], ['huile', 5], ['ail', 0]],
    side: ['riz', 110], spices: ['cumin', 'paprika', 'piment'],
    steps: [
      ['Émince {oignon}, coupe {poivron} en dés, écrase 2 gousses d’ail. Rince et égoutte {haricots}.'],
      ['Faitout, feu vif, {huile} : fais revenir {hache15} en l’émiettant jusqu’à ce qu’il n’y ait plus de rose.', 6],
      ['Ajoute les oignons et les poivrons 5 min, puis l’ail, {concentre}, 1 c. à s. de cumin, 1 de paprika, du piment.', 6],
      ['Ajoute {tomconc}, les haricots et 1 verre d’eau. Couvre, feu doux, en remuant de temps en temps. Pendant ce temps : boîtes et overnight oats.', 30],
      ['Goûte, sale, poivre. Le chili doit être épais.']
    ] },
  { key: 'currypc', n: 'Curry de poulet et pois chiches au lait de coco', cui: 'asia', tags: ['s1'], fr: true, time: '55 min',
    ing: [['cuisses', 250], ['poischiches', 100], ['coco', 60], ['oignon', 75], ['tomconc', 80], ['huile', 5], ['ail', 0]],
    side: ['riz', 110], spices: ['curry (2 c. à s. pour 4 portions)', 'gingembre moulu'],
    steps: [
      ['Émince {oignon}, écrase 2 gousses d’ail, rince {poischiches}.'],
      ['Faitout, feu moyen-vif, {huile} : dore {cuisses} 4-5 min par face. Retire-les.', 10],
      ['Les oignons 5 min, puis l’ail, le curry et le gingembre 1 min.', 6],
      ['Remets le poulet, ajoute {tomconc}, {coco}, les pois chiches et un peu d’eau. Couvre, feu doux. Pendant ce temps : boîtes et overnight oats.', 35],
      ['Vérifie la cuisson, sale. Tu peux retirer les os avant de mettre en boîtes (plus de place).']
    ] },
  { key: 'bolo', n: 'Bolognaise bœuf-lentilles', cui: 'ita', tags: ['s1'], fr: true, time: '50 min',
    ing: [['hache15', 100], ['lentilles', 40], ['oignon', 60], ['carotte', 50], ['tomconc', 150], ['concentre', 10], ['huile', 5], ['fromage', 20, 'serve']],
    side: ['pates', 130], spices: ['herbes de Provence'],
    steps: [
      ['Hache {oignon} et {carotte} en petits dés. Rince {lentilles} (sèches).'],
      ['Faitout, feu vif, {huile} : fais revenir {hache15} en l’émiettant, plus de rose.', 6],
      ['Ajoute oignons et carottes 5 min, puis {concentre}.', 5],
      ['Ajoute {tomconc}, les lentilles, les herbes et 2 verres d’eau. Couvre, feu doux : les lentilles doivent être tendres. Pendant ce temps : boîtes et overnight oats.', 30],
      ['Goûte, sale, poivre. Le fromage râpé se met au moment de manger, pas dans les boîtes.']
    ] },
  { key: 'hachis', n: 'Hachis parmentier', cui: 'ita', tags: ['s1'], fr: true, time: '50 min', noSide: true,
    ing: [['hache15', 130], ['oignon', 60], ['pdt', 300], ['lait', 60], ['beurre', 10], ['fromage', 25]],
    spices: ['muscade (facultatif)'],
    steps: [
      ['Épluche {pdt}, coupe-les en gros morceaux. Grande casserole (ou faitout) d’eau salée froide, porte à ébullition puis compte le minuteur.', 20],
      ['Pendant ce temps, poêle feu vif : {oignon} haché 3 min, puis {hache15} en l’émiettant, plus de rose. Sale, poivre.', 8],
      ['Égoutte les pommes de terre, écrase-les avec {beurre} et {lait} chaud jusqu’à une purée lisse. Sale.'],
      ['Dans chaque boîte : la viande au fond, la purée par-dessus, {fromage} sur le dessus. La purée se congèle bien.']
    ] },
  { key: 'basquaise', n: 'Poulet basquaise', cui: 'ita', tags: ['s1'], fr: true, time: '1 h',
    ing: [['cuisses', 350], ['poivron', 150], ['oignon', 60], ['tomconc', 120], ['huile', 5], ['ail', 0]],
    side: ['riz', 110], spices: ['paprika', 'piment d’Espelette (facultatif)', 'thym'],
    steps: [
      ['Coupe {poivron} en lanières, émince {oignon}, écrase 2 gousses d’ail.'],
      ['Faitout, feu moyen-vif, {huile} : dore {cuisses} 4-5 min par face. Retire-les.', 10],
      ['Oignons et poivrons 8 min, puis l’ail et le paprika.', 8],
      ['Remets les cuisses, ajoute {tomconc}, le thym, un demi-verre d’eau. Couvre, feu doux. Pendant ce temps : boîtes et overnight oats.', 35],
      ['Vérifie la cuisson, sale, poivre.']
    ] },
  { key: 'keema', n: 'Keema (bœuf haché, petits pois)', cui: 'asia', tags: ['s1'], fr: true, time: '40 min',
    ing: [['hache15', 130], ['petitspois', 90], ['oignon', 75], ['tomconc', 80], ['huile', 5], ['ail', 0]],
    side: ['riz', 110], spices: ['curry ou garam masala', 'cumin', 'gingembre moulu'],
    steps: [
      ['Hache {oignon}, écrase 2 gousses d’ail, égoutte {petitspois}.'],
      ['Faitout, feu moyen, {huile} : les oignons 5 min, puis l’ail et les épices 1 min.', 6],
      ['Feu vif : ajoute {hache15} en l’émiettant, plus de rose.', 6],
      ['Ajoute {tomconc} et un demi-verre d’eau, couvre, feu doux. Ajoute les petits pois les 5 dernières minutes. Pendant ce temps : boîtes et overnight oats.', 20],
      ['Goûte, sale.']
    ] },

  /* ---------- Plats de session 2 (mercredi soir, 30-40 min) : protéines qui se gardent jusque-là ---------- */
  { key: 'dahl', n: 'Dahl de lentilles corail et œufs durs', cui: 'asia', tags: ['s2'], fr: true, time: '30 min',
    ing: [['lcorail', 100], ['coco', 100], ['oignon', 50], ['tomconc', 80], ['huile', 5], ['ail', 0], ['oeufs', 110, 'serve']],
    side: ['riz', 100], spices: ['curry', 'cumin', 'gingembre moulu'],
    steps: [
      ['Feu 1 : casserole d’eau, porte à ébullition pour les œufs. Hache {oignon}, écrase 2 gousses d’ail, rince {lcorail}.'],
      ['Feu 2, faitout, {huile} : les oignons 4 min, puis l’ail et les épices 1 min.', 5],
      ['Ajoute les lentilles, {tomconc}, {coco} et 2 fois leur volume d’eau. Feu doux, en remuant souvent (ça accroche).', 20],
      ['Pendant ce temps, feu 1 : plonge les œufs du jour ({oeufs} en tout : 2 par portion) 10 min dans l’eau bouillante, puis eau froide. Les œufs durs se gardent au frigo, dans leur coquille.', 10],
      ['Dahl épais et lentilles fondues : sale. Les œufs ne vont pas au congélateur : ajoute-les au moment de manger.']
    ] },
  { key: 'colombopc', n: 'Colombo de pois chiches', cui: 'afro', tags: ['s2'], fr: true, time: '35 min',
    ing: [['poischiches', 200], ['lcorail', 50], ['coco', 50], ['oignon', 60], ['carotte', 80], ['tomconc', 60], ['huile', 5], ['ail', 0]],
    side: ['riz', 100], spices: ['poudre de colombo', 'thym'],
    steps: [
      ['Émince {oignon}, coupe {carotte} en petits dés, rince {poischiches} et {lcorail}.'],
      ['Faitout, {huile} : oignons 4 min, ail et colombo 1 min.', 5],
      ['Ajoute carottes, pois chiches, lentilles, {tomconc}, {coco} et de l’eau à hauteur. Couvre, feu doux.', 25],
      ['Sale, poivre. Les lentilles corail épaississent la sauce : c’est normal.']
    ] },
  { key: 'chilisin', n: 'Chili sin carne (lentilles, haricots rouges)', cui: 'texmex', tags: ['s2'], fr: true, form: 'burritos', time: '40 min',
    ing: [['lentilles', 70], ['haricots', 150], ['oignon', 60], ['poivron', 75], ['tomconc', 120], ['concentre', 10], ['huile', 5], ['fromage', 20, 'serve']],
    side: ['riz', 100], spices: ['cumin', 'paprika', 'piment'],
    steps: [
      ['Rince {lentilles} et mets-les à cuire dans une casserole d’eau non salée.', 20],
      ['Pendant ce temps : émince {oignon}, coupe {poivron}, égoutte {haricots}. Faitout, {huile} : oignons et poivrons 5 min, épices, {concentre}.', 6],
      ['Ajoute {tomconc}, les haricots, les lentilles égouttées et un verre d’eau. Couvre, feu doux.', 15],
      ['Goûte, sale. Fromage râpé au moment de manger.']
    ] },
  { key: 'rougail', n: 'Rougail saucisses', cui: 'afro', tags: ['s2'], fr: true, time: '35 min',
    ing: [['saucisses', 150], ['oignon', 75], ['tomconc', 150], ['huile', 5], ['ail', 0]],
    side: ['riz', 110], spices: ['gingembre moulu', 'piment', 'curcuma (facultatif)', 'thym'],
    tip: 'Les saucisses fumées ont une date limite longue : parfait pour le mercredi.',
    steps: [
      ['Coupe {saucisses} en rondelles, émince {oignon}, écrase 2 gousses d’ail.'],
      ['Faitout, {huile} : fais dorer les saucisses 5 min, ajoute les oignons 5 min.', 10],
      ['Ail, gingembre, curcuma, piment 1 min, puis {tomconc} et du thym. Couvre, feu doux.', 20],
      ['Sauce réduite et épaisse : c’est prêt.']
    ] },

  /* ---------- Semaine chargée (10 min maximum, micro-ondes ou sans cuisson) ---------- */
  { key: 'chili_mo', n: 'Chili con carne et riz minute', cui: 'texmex', tags: ['rapide'], time: '5 min',
    ing: [['chili', 400], ['rizmo', 250], ['fromage', 30]],
    steps: [['Verse la boîte de chili ({chili}) dans une assiette creuse, couvre, 2 min 30 au micro-ondes.', 3], ['Sachet de riz ({rizmo}) entrouvert, 2 min au micro-ondes.', 2], ['Mélange, fromage râpé par-dessus.']] },
  { key: 'lasagnes_mo', n: 'Lasagnes bolognaise et pain', cui: 'ita', tags: ['rapide'], time: '6 min',
    ing: [['lasagnes', 400], ['pain', 105]],
    steps: [['Barquette percée ou film entrouvert : 5-6 min au micro-ondes (suis l’étiquette), mélange à mi-cuisson.', 6], ['Avec 3 tranches de pain.']] },
  { key: 'wraps_froids', n: 'Wraps poulet rôti, fromage (sans cuisson)', cui: 'texmex', tags: ['rapide'], time: '5 min',
    ing: [['wraps', 120], ['pouletcuit', 150], ['fromage', 30], ['fb', 50]], spices: ['paprika ou curry'],
    steps: [['Mélange {fb} avec sel, poivre et paprika : c’est la sauce.'], ['Sur chaque tortilla : sauce, poulet ({pouletcuit}), fromage. Roule.'], ['Froid, ou 30 s au micro-ondes.']] },
  { key: 'semoule_thon', n: 'Semoule au thon et fromage', cui: 'afro', tags: ['rapide'], time: '7 min',
    ing: [['semoule', 120], ['thon', 112], ['fromage', 30], ['huile', 10]], spices: ['cumin ou ras el hanout'],
    steps: [['Bouilloire ou micro-ondes : même volume d’eau bouillante salée sur {semoule}, couvre 5 min.', 5], ['Égraine avec {huile}, ajoute {thon} égoutté, le fromage et les épices.']] },
  { key: 'sandwich_jambon', n: 'Sandwichs jambon-fromage-beurre (sans cuisson)', cui: 'ita', tags: ['rapide'], time: '4 min',
    ing: [['pain', 210], ['jambon', 160], ['fromage', 40], ['beurre', 15]],
    steps: [['6 tranches de pain, beurre, {jambon}, fromage : 3 sandwichs.'], ['Tels quels, ou 1 min au micro-ondes pour faire fondre le fromage.']] },
  { key: 'riz_oeufs_mo', n: 'Riz minute et œufs brouillés au micro-ondes', cui: 'asia', tags: ['rapide'], time: '5 min',
    ing: [['rizmo', 250], ['oeufs', 165], ['fromage', 30]], spices: ['sauce soja (facultatif)'],
    steps: [['Bats {oeufs} dans un bol avec sel et poivre, 1 min au micro-ondes, mélange, encore 40 s.', 2], ['Sachet de riz ({rizmo}) entrouvert, 2 min.', 2], ['Mélange tout, fromage par-dessus.']] },
  { key: 'pates_jambon', n: 'Pâtes jambon-fromage', cui: 'ita', tags: ['rapide'], time: '10 min',
    ing: [['pates', 140], ['jambon', 120], ['fromage', 40], ['beurre', 10]],
    steps: [['Pâtes fines (coquillettes) : {pates} 8 min dans l’eau bouillante salée (choisis une cuisson rapide sur le paquet).', 8], ['Égoutte, ajoute {beurre}, {jambon} en morceaux et le fromage.']] },

  /* ---------- Express (10-15 min, pas de congélation) ---------- */
  { key: 'pates_thon', n: 'Pâtes thon, tomate, fromage', cui: 'ita', tags: ['express'], time: '12 min', planB: true,
    ing: [['pates', 130], ['thon', 112], ['tomconc', 100], ['fromage', 25], ['huile', 5]],
    steps: [['Fais cuire {pates} 10 min dans l’eau bouillante salée.', 10], ['Pendant ce temps, poêle : {tomconc} 5 min avec {huile}, puis {thon} émietté.'], ['Mélange avec les pâtes égouttées, fromage râpé par-dessus.']] },
  { key: 'omelette_pdt', n: 'Omelette 4 œufs et pommes de terre', cui: 'ita', tags: ['express'], time: '12 min',
    ing: [['oeufs', 220], ['pdt', 300], ['fromage', 20], ['huile', 5]],
    steps: [['Lave {pdt}, pique-les à la fourchette, 8-10 min au micro-ondes dans un bol couvert.', 9], ['Pendant ce temps, bats {oeufs} avec sel et poivre.'], ['Poêle chaude, {huile} : les pommes de terre en rondelles 2 min, verse les œufs, le fromage, cuis 3 min.', 3]] },
  { key: 'quesadillas', n: 'Quesadillas haricots-fromage', cui: 'texmex', tags: ['express', 'rapide'], time: '10 min',
    ing: [['wraps', 120], ['haricots', 125], ['fromage', 50]], spices: ['cumin'],
    steps: [['Écrase {haricots} à la fourchette avec du cumin et du sel.'], ['Étale sur une moitié de chaque tortilla ({wraps}), fromage, replie.'], ['Poêle sans huile, 2 min par face jusqu’à ce que ce soit doré.', 4]] },
  { key: 'semoule_pc', n: 'Semoule pois chiches épicés et œufs', cui: 'afro', tags: ['express'], time: '10 min',
    ing: [['semoule', 100], ['poischiches', 200], ['oeufs', 110], ['huile', 10]], spices: ['cumin', 'ras el hanout ou paprika'],
    steps: [['Semoule : verse le même volume d’eau bouillante salée sur {semoule}, couvre 5 min.', 5], ['Pendant ce temps, poêle : {poischiches} égouttés avec {huile} et les épices 4 min, puis casse les œufs à côté, 3 min.', 7], ['Égraine la semoule à la fourchette et sers ensemble.']] },
  { key: 'saute_poulet', n: 'Sauté de poulet et légumes, sauce soja', cui: 'asia', tags: ['express'], time: '15 min',
    ing: [['poulet', 150], ['legumes', 150], ['riz', 110], ['huile', 10], ['soja', 0]],
    steps: [['Fais cuire {riz} 12 min.', 12], ['Pendant ce temps : {poulet} en lamelles, poêle très chaude avec {huile}, 6 min.', 6], ['Ajoute {legumes} 5 min, 2 c. à s. de sauce soja.', 5]] },
  { key: 'riz_oeufs', n: 'Riz sauté aux œufs (façon cantonais)', cui: 'asia', tags: ['express'], time: '15 min',
    ing: [['riz', 100], ['oeufs', 165], ['legumes', 150], ['huile', 10], ['soja', 0]],
    steps: [['Fais cuire {riz} 12 min, égoutte et étale-le sur une assiette pour qu’il sèche un peu.', 12], ['Poêle chaude avec {huile} : {legumes} 4 min, pousse sur le côté, brouille {oeufs}.', 6], ['Ajoute le riz et la sauce soja, 3 min à feu vif. Mange-le tout de suite (pas de riz cuit gardé au frigo).', 3]] },
  { key: 'steaks_pdt', n: 'Steaks hachés et pommes de terre', cui: 'ita', tags: ['express'], time: '15 min',
    ing: [['hache', 200], ['pdt', 400], ['legumes', 150]],
    steps: [['Pique {pdt}, 8-10 min au micro-ondes couvertes.', 9], ['Pendant ce temps : {hache} 3 min par face à la poêle.', 6], ['{legumes} 5 min à la poêle ou au micro-ondes.', 5]] },
  { key: 'pates_hache', n: 'Pâtes au steak haché et légumes', cui: 'ita', tags: ['express'], time: '15 min',
    ing: [['pates', 120], ['hache', 100], ['legumes', 150], ['huile', 5]],
    steps: [['Fais cuire {pates}.', 10], ['Émiette {hache} dans la poêle, 5 min, puis {legumes} 5 min.', 10], ['Mélange avec les pâtes.']] },
  { key: 'wraps_poulet', n: 'Wraps poulet', cui: 'texmex', tags: ['express'], time: '12 min',
    ing: [['wraps', 80], ['poulet', 150], ['fb', 60]], spices: ['paprika ou épices tex-mex'],
    steps: [['{poulet} en lamelles avec les épices, 6-8 min à la poêle.', 7], ['Fromage blanc sur les tortillas, le poulet, roule.']] },
  { key: 'dinde_semoule', n: 'Dinde et semoule', cui: 'ita', tags: ['express'], time: '12 min',
    ing: [['dinde', 150], ['semoule', 100], ['legumes', 150], ['huile', 5]],
    steps: [['Semoule : même volume d’eau bouillante, couvre 5 min.', 5], ['{dinde} en lamelles dorée 6 min, puis {legumes} 5 min.', 11]] },
  { key: 'bowl_poulet', n: 'Bowl poulet, riz, légumes', cui: 'asia', tags: ['express'], time: '15 min',
    ing: [['poulet', 150], ['riz', 100], ['legumes', 150], ['huile', 10]],
    steps: [['Fais cuire {riz} 12 min.', 12], ['Pendant ce temps : {poulet} en dés doré 6-8 min avec {huile}, puis {legumes} 5 min.', 12]] },
  { key: 'curry_creme', n: 'Poulet curry crémeux', cui: 'asia', tags: ['express'], time: '15 min',
    ing: [['poulet', 150], ['riz', 100], ['fb', 100], ['huile', 10]], spices: ['curry'],
    steps: [['Fais cuire {riz}.', 12], ['{poulet} en dés doré avec {huile} et le curry, 8 min.', 8], ['Hors du feu, ajoute {fb} (sinon il tranche).']] },
  { key: 'oeufs_mo', n: 'Œufs brouillés au micro-ondes', cui: 'ita', tags: ['express', 'pdj'], time: '3 min',
    ing: [['oeufs', 220]],
    steps: [['Bats {oeufs} dans un bol avec sel et poivre.'], ['1 min au micro-ondes, mélange, puis 30 s à 1 min de plus.', 2]] },
  { key: 'videfrigo', n: 'Omelette vide-frigo', cui: 'ita', tags: ['vide'], time: '10 min',
    ing: [['oeufs', 220], ['pain', 70], ['fromage', 30]],
    steps: [['Bats {oeufs}, ajoute tout ce qui reste au frigo (fromage, légumes, restes de plat).'], ['Poêle chaude, 4 min, sers avec le pain.', 4]] },

  /* ---------- Petit-déj ---------- */
  { key: 'oats', n: 'Overnight oats prise de masse', cui: 'ita', tags: ['pdj'], time: '3 min la veille',
    ing: [['avoine', 80], ['lait', 200], ['pb', 25], ['banane', 120], ['whey', 30]],
    steps: [['La veille : mélange {avoine}, {whey}, {lait} et {pb} dans une boîte.'], ['Une nuit au frigo.'], ['Le matin : ajoute la banane en rondelles. Froid ou 1 min au micro-ondes.']] },
  { key: 'oeufs_pain', n: 'Œufs et tartines', cui: 'ita', tags: ['pdj'], time: '8 min',
    ing: [['oeufs', 165], ['pain', 105], ['beurre', 10]],
    steps: [['3 œufs au plat ou brouillés, 3 min à la poêle.', 3], ['3 tartines beurrées.']] },
  { key: 'fb_flocons', n: 'Fromage blanc, flocons, miel, banane', cui: 'ita', tags: ['pdj'], time: '2 min',
    ing: [['fb', 300], ['avoine', 60], ['miel', 20], ['banane', 120]],
    steps: [['Mélange tout dans un bol.']] },

  /* ---------- Collations ---------- */
  { key: 'tartines_pb', n: 'Tartines au beurre de cacahuète', cui: 'ita', tags: ['collation'], time: '2 min',
    ing: [['pain', 105], ['pb', 30]], steps: [['3 tranches de pain, {pb}.']] },
  { key: 'fb_miel', n: 'Fromage blanc et miel', cui: 'ita', tags: ['collation'], time: '1 min',
    ing: [['fb', 300], ['miel', 15]], steps: [['Un bol de fromage blanc, une cuillère de miel.']] },
  { key: 'shake', n: 'Shake maison prise de masse', cui: 'ita', tags: ['collation'], time: '3 min',
    ing: [['lait', 500], ['whey', 30], ['avoine', 80], ['banane', 120], ['pb', 15]],
    steps: [['Sans mixeur : avoine fine et banane bien écrasée à la fourchette.'], ['Tout dans le shaker, secoue 30 s.']] },
  { key: 'fruit_noix', n: 'Fruit et cacahuètes (à emporter)', cui: 'ita', tags: ['collation'], time: '0 min',
    ing: [['banane', 120], ['cacahuetes', 30]], steps: [['Dans le sac : une banane et une poignée de cacahuètes.']] },
  { key: 'tartines_thon', n: 'Tartines au thon', cui: 'ita', tags: ['collation'], time: '5 min',
    ing: [['pain', 105], ['thon', 112], ['fb', 30]], steps: [['Mélange le thon et le fromage blanc, tartine sur le pain.']] },
  { key: 'tartines_sardines', n: 'Tartines sardines', cui: 'ita', tags: ['collation'], time: '3 min',
    ing: [['sardines', 100], ['pain', 105]], steps: [['Écrase les sardines avec un peu de leur huile, tartine.']] },
  { key: 'fb_avoine', n: 'Fromage blanc, avoine, banane', cui: 'ita', tags: ['collation'], time: '2 min',
    ing: [['fb', 250], ['avoine', 50], ['banane', 120], ['pb', 15]], steps: [['Mélange tout dans un bol. Parfait avant de dormir.']] }
];
