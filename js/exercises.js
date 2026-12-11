/* Bibliothèque d'exercices : alternatives (même mouvement), photos, muscles ciblés, conseils.
   Photos : base libre de droits « free-exercise-db » (domaine public), chargées par internet puis gardées en cache. */
'use strict';

const EX_IMG_BASE = 'https://cdn.jsdelivr.net/gh/yuhonas/free-exercise-db@main/exercises/';

/* Muscles affichés sur le schéma. */
const MUSCLE_LABELS = {
  chest: 'pectoraux', chestUp: 'haut des pectoraux', deltF: 'avant d’épaule', deltS: 'milieu d’épaule', deltR: 'arrière d’épaule',
  biceps: 'biceps', triceps: 'triceps', forearms: 'avant-bras', abs: 'abdos', obliques: 'obliques',
  traps: 'trapèzes', lats: 'grand dorsal', midback: 'milieu du dos', lowback: 'lombaires',
  glutes: 'fessiers', quads: 'quadriceps', hams: 'ischios', calves: 'mollets', adductors: 'adducteurs'
};

/* Groupes de mouvements : les alternatives d'un exercice sont les autres exercices du même groupe. */
const EX_GROUPS = {
  pec:      { label: 'Développé (pectoraux)', c: true,  p: ['chest'], s: ['deltF', 'triceps'],
    tips: ['Omoplates serrées et basses, petit cambré naturel, pieds bien ancrés au sol.', 'Descends en contrôle jusqu’à frôler le bas des pectoraux, coudes à environ 45° du corps (pas à 90°).', 'Pousse fort en soufflant, sans décoller les fesses du banc.', 'En très lourd : demande quelqu’un pour assurer, ou utilise la Smith / la machine.'] },
  pecHaut:  { label: 'Développé incliné (haut des pecs)', c: true, p: ['chestUp'], s: ['deltF', 'triceps'],
    tips: ['Banc à 30° environ : plus haut, ce sont surtout les épaules qui travaillent.', 'Descends vers le haut de la poitrine, coudes un peu sous la barre.', 'Garde les omoplates serrées pendant toute la série.'] },
  epaule:   { label: 'Développé épaules', c: true, p: ['deltF'], s: ['deltS', 'triceps'],
    tips: ['Assis avec dossier droit : gaine les abdos et ne te cambre pas.', 'Descends jusqu’au niveau du menton / des oreilles, puis pousse au-dessus de la tête.', 'Avant-bras verticaux, coudes légèrement vers l’avant.'] },
  lateral:  { label: 'Élévations latérales (milieu d’épaule)', c: false, p: ['deltS'], s: ['traps'],
    tips: ['Monte les bras sur les côtés jusqu’à l’horizontale, pas plus haut.', 'Coudes légèrement fléchis, ce sont les coudes qui montent, pas les mains.', 'Pas d’élan : en lourd, triche au maximum sur la dernière rep, jamais sur les premières.', 'Descente lente (2 s) : c’est là que le muscle travaille le plus.'] },
  ecarte:   { label: 'Écarté (pectoraux)', c: false, p: ['chest'], s: ['deltF'],
    tips: ['Bras légèrement fléchis et fixes : seul l’épaule bouge.', 'Ouvre jusqu’à sentir l’étirement des pecs, sans forcer sur l’épaule.', 'Serre les pecs en fin de mouvement une demi-seconde.'] },
  triTete:  { label: 'Extension triceps au-dessus de la tête', c: false, p: ['triceps'], s: [],
    tips: ['Coudes fixes et serrés, pointés vers le haut ou l’avant.', 'Descends loin derrière la tête pour étirer la longue portion du triceps.', 'Tends complètement les bras en haut sans claquer les coudes.'] },
  tri:      { label: 'Extension triceps / dips', c: false, p: ['triceps'], s: [],
    tips: ['Coudes collés au corps, seuls les avant-bras bougent.', 'Tends complètement les bras et marque l’arrêt en bas.', 'Reste droit, sans pencher le buste pour aider.'] },
  dosV:     { label: 'Tirage vertical (largeur du dos)', c: true, p: ['lats'], s: ['biceps', 'midback', 'deltR'],
    tips: ['Commence par abaisser les épaules, puis tire les coudes vers les hanches.', 'Amène la barre en haut de la poitrine, buste légèrement penché en arrière.', 'Remonte lentement jusqu’à bras tendus pour bien étirer le dos.', 'Ne tire pas avec les bras : pense « coudes vers le bas ».'] },
  dosH:     { label: 'Rowing (épaisseur du dos)', c: true, p: ['midback', 'lats'], s: ['biceps', 'deltR', 'traps'],
    tips: ['Dos droit et gainé, poitrine sortie.', 'Tire les coudes vers l’arrière et serre les omoplates en fin de mouvement.', 'Laisse les épaules s’avancer à la descente pour étirer, sans arrondir le bas du dos.'] },
  pullover: { label: 'Pull-over (grand dorsal)', c: false, p: ['lats'], s: ['chest', 'triceps'],
    tips: ['Bras presque tendus, le mouvement part des épaules.', 'Ramène les mains jusqu’aux cuisses en serrant le dos.', 'Remonte lentement jusqu’à sentir l’étirement sous les bras.'] },
  arriere:  { label: 'Arrière d’épaule', c: false, p: ['deltR'], s: ['midback', 'traps'],
    tips: ['Charge légère à moyenne : c’est un petit muscle.', 'Écarte les bras vers l’arrière sans serrer les omoplates trop fort.', 'Pouces légèrement vers le bas, coudes un peu fléchis.'] },
  biceps:   { label: 'Curl biceps', c: false, p: ['biceps'], s: ['forearms'],
    tips: ['Coudes fixes le long du corps (ou contre le pupitre).', 'Monte en serrant, descends lentement jusqu’à bras presque tendus.', 'Pas de balancier avec le dos : si tu dois tricher, la charge est trop lourde.'] },
  marteau:  { label: 'Curl marteau (brachial, avant-bras)', c: false, p: ['biceps', 'forearms'], s: [],
    tips: ['Pouces vers le haut pendant tout le mouvement.', 'Coudes fixes, montée contrôlée.', 'Bon exercice pour épaissir le bras de profil.'] },
  quads:    { label: 'Squat / presse (quadriceps)', c: true, p: ['quads', 'glutes'], s: ['adductors', 'hams'],
    tips: ['Genoux dans l’axe des pieds, ne les laisse pas rentrer.', 'Descends le plus bas possible en gardant le bas du dos plaqué.', 'Pousse avec tout le pied, talons au sol.'] },
  legExt:   { label: 'Leg extension / fentes (quadriceps)', c: false, p: ['quads'], s: [],
    tips: ['Tends complètement les jambes et marque une demi-seconde en haut.', 'Descente lente.', 'Tiens les poignées pour rester collé au siège.'] },
  hinge:    { label: 'Soulevé de terre roumain (ischios, fessiers)', c: true, p: ['hams', 'glutes'], s: ['lowback'],
    tips: ['Jambes presque tendues, pousse les fesses loin derrière.', 'Dos parfaitement droit, barre collée aux cuisses.', 'Descends jusqu’à l’étirement des ischios (souvent mi-tibia), pas plus.'] },
  legCurl:  { label: 'Leg curl (ischios)', c: false, p: ['hams'], s: ['calves'],
    tips: ['Règle la machine : genou aligné avec l’axe de rotation.', 'Plie au maximum, descends lentement.', 'Hanches collées au siège.'] },
  mollets:  { label: 'Mollets', c: false, p: ['calves'], s: [],
    tips: ['Pause d’1 seconde en bas, talons bien étirés.', 'Monte le plus haut possible sur la pointe des pieds.', 'Pas de rebond.'] },
  abdos:    { label: 'Abdos', c: false, p: ['abs'], s: ['obliques'],
    tips: ['Enroule le dos (rapproche les côtes du bassin), ne tire pas avec les bras.', 'Souffle en contractant.', 'Contrôle la descente.'] }
};

/* nom : [groupe, photo, type, palier, muscles principaux (facultatif), astuce propre] */
const EX_LIB_RAW = {
  'Développé couché barre':                ['pec', 'Barbell_Bench_Press_-_Medium_Grip', 'weight', 2.5, null, 'Barre au-dessus des yeux au départ, descends au niveau des tétons.'],
  'Développé couché haltères':             ['pec', 'Dumbbell_Bench_Press', 'weight', 2],
  'Développé couché prise neutre haltères': ['pec', 'Dumbbell_Bench_Press_with_Neutral_Grip', 'weight', 2, null, 'Paumes face à face : plus doux pour les épaules.'],
  'Chest press machine':                   ['pec', 'Machine_Bench_Press', 'weight', 2.5, null, 'Règle le siège pour que les poignées soient au niveau du milieu de la poitrine.'],
  'Développé Smith':                       ['pec', 'Smith_Machine_Bench_Press', 'weight', 2.5, null, 'Idéal pour aller très lourd seul : les sécurités bloquent la barre.'],
  'Pompes lestées':                        ['pec', 'Pushups', 'bodyweight', 2.5],
  'Développé incliné haltères':            ['pecHaut', 'Incline_Dumbbell_Press', 'weight', 2],
  'Développé incliné barre':               ['pecHaut', 'Barbell_Incline_Bench_Press_-_Medium_Grip', 'weight', 2.5],
  'Développé incliné Smith':               ['pecHaut', 'Smith_Machine_Incline_Bench_Press', 'weight', 2.5],
  'Machine développé incliné':             ['pecHaut', 'Leverage_Incline_Chest_Press', 'weight', 2.5],
  'Développé incliné poulie':              ['pecHaut', 'Incline_Cable_Chest_Press', 'weight', 2.5],
  'Développé militaire haltères assis':    ['epaule', 'Dumbbell_Shoulder_Press', 'weight', 2],
  'Shoulder press machine':                ['epaule', 'Machine_Shoulder_Military_Press', 'weight', 2.5],
  'Développé militaire Smith':             ['epaule', 'Smith_Machine_Overhead_Shoulder_Press', 'weight', 2.5],
  'Développé militaire barre debout':      ['epaule', 'Standing_Military_Press', 'weight', 2.5, null, 'Serre fessiers et abdos : le corps doit rester droit comme une planche.'],
  'Développé Arnold':                      ['epaule', 'Arnold_Dumbbell_Press', 'weight', 2],
  'Développé épaules poulie':              ['epaule', 'Seated_Cable_Shoulder_Press', 'weight', 2.5],
  'Élévations latérales poulie basse':     ['lateral', 'Cable_Seated_Lateral_Raise', 'weight', 1, null, 'Un bras à la fois, poulie derrière toi ou devant : tension constante.'],
  'Élévations latérales haltères':         ['lateral', 'Side_Lateral_Raise', 'weight', 1],
  'Élévations latérales assis':            ['lateral', 'Seated_Side_Lateral_Raise', 'weight', 1, null, 'Assis, impossible de tricher avec les jambes.'],
  'Élévations latérales machine':          ['lateral', 'Side_Lateral_Raise', 'weight', 2.5, null, 'Épaules alignées avec l’axe de la machine.'],
  'Élévations latérales penché sur banc':  ['lateral', 'One-Arm_Incline_Lateral_Raise', 'weight', 1],
  'Rowing menton poulie':                  ['lateral', 'Upright_Cable_Row', 'weight', 2.5, ['deltS', 'traps'], 'Prise large, monte les coudes jusqu’aux épaules, pas plus haut.'],
  'Écarté poulie vis-à-vis':               ['ecarte', 'Cable_Crossover', 'weight', 2.5],
  'Pec deck':                              ['ecarte', 'Butterfly', 'weight', 2.5],
  'Écarté haltères':                       ['ecarte', 'Dumbbell_Flyes', 'weight', 2],
  'Écarté poulie basse vers le haut':      ['ecarte', 'Low_Cable_Crossover', 'weight', 2.5, ['chestUp'], 'Cible le haut des pectoraux.'],
  'Écarté incliné haltères':               ['ecarte', 'Incline_Dumbbell_Flyes', 'weight', 2, ['chestUp']],
  'Extension triceps au-dessus de la tête poulie': ['triTete', 'Cable_Rope_Overhead_Triceps_Extension', 'weight', 2.5],
  'Extension nuque haltère':               ['triTete', 'Standing_Dumbbell_Triceps_Extension', 'weight', 2],
  'Barre au front EZ':                     ['triTete', 'EZ-Bar_Skullcrusher', 'weight', 2.5, null, 'Descends la barre derrière le front, coudes vers le plafond.'],
  'Extension nuque barre EZ':              ['triTete', 'Standing_Overhead_Barbell_Triceps_Extension', 'weight', 2.5],
  'Extension triceps allongé poulie':      ['triTete', 'Cable_Lying_Triceps_Extension', 'weight', 2.5],
  'Machine triceps':                       ['triTete', 'Machine_Triceps_Extension', 'weight', 2.5],
  'Extension triceps corde':               ['tri', 'Triceps_Pushdown_-_Rope_Attachment', 'weight', 2.5, null, 'Écarte la corde en bas du mouvement.'],
  'Extension triceps barre droite poulie': ['tri', 'Triceps_Pushdown', 'weight', 2.5],
  'Extension triceps poulie haute':        ['tri', 'Triceps_Pushdown', 'weight', 2.5],
  'Extension triceps barre en V':          ['tri', 'Triceps_Pushdown_-_V-Bar_Attachment', 'weight', 2.5],
  'Extension triceps prise inversée':      ['tri', 'Reverse_Grip_Triceps_Pushdown', 'weight', 2.5],
  'Dips machine':                          ['tri', 'Dip_Machine', 'weight', 2.5, ['triceps', 'chest']],
  'Dips assistés':                         ['tri', 'Dips_-_Triceps_Version', 'assisted', 5, ['triceps', 'chest'], 'Buste droit = triceps ; buste penché = pectoraux.'],
  'Développé couché prise serrée':         ['tri', 'Close-Grip_Barbell_Bench_Press', 'weight', 2.5, ['triceps', 'chest'], 'Mains à largeur d’épaules, coudes près du corps.'],
  'Tirage vertical prise large':           ['dosV', 'Wide-Grip_Lat_Pulldown', 'weight', 2.5],
  'Tirage vertical prise neutre':          ['dosV', 'V-Bar_Pulldown', 'weight', 2.5],
  'Tirage vertical machine':               ['dosV', 'Full_Range-Of-Motion_Lat_Pulldown', 'weight', 2.5],
  'Tirage unilatéral poulie':              ['dosV', 'One_Arm_Lat_Pulldown', 'weight', 2.5],
  'Tirage vertical supination':            ['dosV', 'Underhand_Cable_Pulldowns', 'weight', 2.5, null, 'Paumes vers toi : les biceps aident davantage.'],
  'Tractions assistées':                   ['dosV', 'Pullups', 'assisted', 5],
  'Tractions':                             ['dosV', 'Pullups', 'bodyweight', 2.5],
  'Rowing poitrine appuyée machine':       ['dosH', 'Leverage_High_Row', 'weight', 2.5, null, 'Poitrine collée au support : le bas du dos est protégé, tu peux aller très lourd.'],
  'Rowing haltères banc incliné':          ['dosH', 'Dumbbell_Incline_Row', 'weight', 2],
  'Rowing T-bar appuyé':                   ['dosH', 'Lying_T-Bar_Row', 'weight', 2.5],
  'Tirage horizontal poulie prise serrée': ['dosH', 'Seated_Cable_Rows', 'weight', 2.5],
  'Rowing haltère un bras':                ['dosH', 'One-Arm_Dumbbell_Row', 'weight', 2, null, 'Genou et main sur le banc, tire le coude vers la hanche.'],
  'Rowing machine':                        ['dosH', 'Leverage_Iso_Row', 'weight', 2.5],
  'Rowing machine unilatéral':             ['dosH', 'Leverage_Iso_Row', 'weight', 2.5],
  'Rowing poulie unilatéral':              ['dosH', 'Seated_One-arm_Cable_Pulley_Rows', 'weight', 2.5],
  'Rowing barre buste penché':             ['dosH', 'Bent_Over_Barbell_Row', 'weight', 2.5, null, 'Buste penché à 45°, dos bien droit : technique exigeante en lourd.'],
  'Rowing Smith':                          ['dosH', 'Smith_Machine_Bent_Over_Row', 'weight', 2.5],
  'Pull-over poulie haute corde':          ['pullover', 'Rope_Straight-Arm_Pulldown', 'weight', 2.5],
  'Pull-over haltère':                     ['pullover', 'Straight-Arm_Dumbbell_Pullover', 'weight', 2],
  'Tirage bras tendus barre':              ['pullover', 'Straight-Arm_Pulldown', 'weight', 2.5],
  'Face pull':                             ['arriere', 'Face_Pull', 'weight', 2.5, ['deltR', 'traps'], 'Tire la corde vers le front en écartant les mains.'],
  'Reverse pec deck':                      ['arriere', 'Reverse_Machine_Flyes', 'weight', 2.5],
  'Oiseau haltères':                       ['arriere', 'Seated_Bent-Over_Rear_Delt_Raise', 'weight', 1],
  'Oiseau poulie':                         ['arriere', 'Cable_Rear_Delt_Fly', 'weight', 2.5],
  'Oiseau allongé sur banc incliné':       ['arriere', 'Dumbbell_Lying_Rear_Lateral_Raise', 'weight', 1],
  'Curl incliné haltères':                 ['biceps', 'Incline_Dumbbell_Curl', 'weight', 2, null, 'Bras pendants derrière le corps : gros étirement du biceps.'],
  'Curl bayesian poulie':                  ['biceps', 'Standing_One-Arm_Cable_Curl', 'weight', 2.5, null, 'Dos à la poulie, bras tiré vers l’arrière au départ.'],
  'Curl pupitre machine':                  ['biceps', 'Machine_Preacher_Curls', 'weight', 2.5],
  'Curl haltères debout':                  ['biceps', 'Dumbbell_Bicep_Curl', 'weight', 2],
  'Curl barre EZ':                         ['biceps', 'EZ-Bar_Curl', 'weight', 2.5],
  'Curl barre droite':                     ['biceps', 'Barbell_Curl', 'weight', 2.5],
  'Curl poulie basse':                     ['biceps', 'Standing_Biceps_Cable_Curl', 'weight', 2.5],
  'Curl pupitre barre EZ':                 ['biceps', 'Preacher_Curl', 'weight', 2.5],
  'Curl concentré':                        ['biceps', 'Concentration_Curls', 'weight', 2],
  'Curl marteau':                          ['marteau', 'Hammer_Curls', 'weight', 2],
  'Curl corde poulie prise marteau':       ['marteau', 'Cable_Hammer_Curls_-_Rope_Attachment', 'weight', 2.5],
  'Curl marteau incliné':                  ['marteau', 'Incline_Hammer_Curls', 'weight', 2],
  'Curl marteau pupitre':                  ['marteau', 'Preacher_Hammer_Dumbbell_Curl', 'weight', 2],
  'Curl inversé barre EZ':                 ['marteau', 'Reverse_Barbell_Curl', 'weight', 2.5],
  'Presse à cuisses':                      ['quads', 'Leg_Press', 'weight', 5, null, 'Ne décolle jamais le bas du dos du dossier, et ne verrouille pas les genoux en haut.'],
  'Hack squat':                            ['quads', 'Hack_Squat', 'weight', 5],
  'Squat Smith':                           ['quads', 'Smith_Machine_Squat', 'weight', 2.5],
  'Squat barre':                           ['quads', 'Barbell_Squat', 'weight', 2.5],
  'Goblet squat':                          ['quads', 'Goblet_Squat', 'weight', 2],
  'Fentes bulgares haltères':              ['legExt', 'Split_Squat_with_Dumbbells', 'weight', 2, ['quads', 'glutes']],
  'Leg extension':                         ['legExt', 'Leg_Extensions', 'weight', 2.5],
  'Leg extension unilatéral':              ['legExt', 'Single-Leg_Leg_Extension', 'weight', 2.5],
  'Soulevé de terre roumain barre':        ['hinge', 'Romanian_Deadlift', 'weight', 2.5],
  'Soulevé de terre roumain haltères':     ['hinge', 'Stiff-Legged_Dumbbell_Deadlift', 'weight', 2],
  'Soulevé de terre roumain Smith':        ['hinge', 'Smith_Machine_Stiff-Legged_Deadlift', 'weight', 2.5],
  'Extension lombaire 45° lestée':         ['hinge', 'Hyperextensions_Back_Extensions', 'bodyweight', 2.5, ['glutes', 'hams', 'lowback'], 'Dos rond légèrement pour viser les fessiers, droit pour les lombaires.'],
  'Hip thrust barre':                      ['hinge', 'Barbell_Hip_Thrust', 'weight', 2.5, ['glutes'], 'Menton rentré, monte jusqu’à ce que le buste soit parallèle au sol.'],
  'Leg curl assis':                        ['legCurl', 'Seated_Leg_Curl', 'weight', 2.5],
  'Leg curl allongé':                      ['legCurl', 'Lying_Leg_Curls', 'weight', 2.5],
  'Leg curl debout unilatéral':            ['legCurl', 'Standing_Leg_Curl', 'weight', 2.5],
  'Mollets à la presse (pause en bas)':    ['mollets', 'Calf_Press_On_The_Leg_Press_Machine', 'weight', 5],
  'Mollets debout machine':                ['mollets', 'Standing_Calf_Raises', 'weight', 2.5],
  'Mollets Smith':                         ['mollets', 'Smith_Machine_Calf_Raise', 'weight', 2.5],
  'Mollets assis machine':                 ['mollets', 'Seated_Calf_Raise', 'weight', 2.5],
  'Crunch poulie':                         ['abdos', 'Cable_Crunch', 'weight', 2.5],
  'Relevés de jambes suspendu':            ['abdos', 'Hanging_Leg_Raise', 'bodyweight', 2.5],
  'Machine abdos':                         ['abdos', 'Ab_Crunch_Machine', 'weight', 2.5],
  'Roue abdominale':                       ['abdos', 'Ab_Roller', 'bodyweight', 2.5],
  'Crunch inversé':                        ['abdos', 'Reverse_Crunch', 'bodyweight', 2.5],
  /* Ajouts : au moins une alternative par type de matériel quand c'est possible */
  'Pompes pieds surélevés':                ['pecHaut', 'Decline_Push-Up', 'bodyweight', 2.5],
  'Pompes piquées':                        ['epaule', null, 'bodyweight', 2.5],
  'Dips aux barres parallèles':            ['tri', 'Parallel_Bar_Dip', 'bodyweight', 2.5, ['triceps', 'chest']],
  'Pompes serrées':                        ['tri', 'Push-Ups_-_Close_Triceps_Position', 'bodyweight', 2.5],
  'Rowing inversé':                        ['dosH', 'Inverted_Row', 'bodyweight', 2.5],
  'Pull-over barre EZ':                    ['pullover', 'Bent-Arm_Barbell_Pullover', 'weight', 2.5],
  'Presse à cuisses unilatérale':          ['quads', 'Leg_Press', 'weight', 5],
  'Mollets unilatéral haltère':            ['mollets', 'Standing_Dumbbell_Calf_Raise', 'weight', 2],
  'Relevés de jambes chaise romaine':      ['abdos', 'Knee_Hip_Raise_On_Parallel_Bars', 'bodyweight', 2.5]
};

const EX_LIB = {};
Object.keys(EX_LIB_RAW).forEach(n => {
  const [g, img, type, step, prim, tip] = EX_LIB_RAW[n];
  EX_LIB[n] = { name: n, g, img, type, step, prim, tip };
});

const ExLib = {
  get(name) { return EX_LIB[name] || null; },
  /* Groupe d'un exercice du programme : celui du nom, sinon celui d'une de ses variantes. */
  groupOf(def) {
    for (const vr of def.variants) { const e = EX_LIB[vr.name]; if (e) return e.g; }
    return null;
  },
  info(name, def) {
    const e = EX_LIB[name];
    const gk = e ? e.g : (def ? this.groupOf(def) : null);
    const g = gk ? EX_GROUPS[gk] : null;
    return {
      name, lib: e, group: g, groupKey: gk,
      prim: (e && e.prim) || (g ? g.p : []),
      sec: g ? g.s.filter(m => !((e && e.prim) || g.p).includes(m)) : [],
      tips: (e && e.tip ? [e.tip] : []).concat(g ? g.tips : []),
      compound: g ? g.c : false,
      imgs: e && e.img ? [EX_IMG_BASE + e.img + '/0.jpg', EX_IMG_BASE + e.img + '/1.jpg'] : [],
      eq: this.eq(name), stretch: this.stretch(name), guide: (typeof EX_GUIDES !== 'undefined' && EX_GUIDES[name]) || null
    };
  },
  alternatives(def) {
    const gk = this.groupOf(def);
    const names = def.variants.map(v => v.name);
    if (gk) Object.values(EX_LIB).forEach(e => { if (e.g === gk && !names.includes(e.name)) names.push(e.name); });
    return names;
  },
  isCompound(def) { const gk = this.groupOf(def); return gk ? EX_GROUPS[gk].c : false; },
  restFor(def) { return this.isCompound(def) ? 150 : 90; },
  /* Type de matériel : machine | poulie | halteres | barre | pdc (poids du corps) */
  eq(name) {
    const g = typeof EX_GUIDES !== 'undefined' && EX_GUIDES[name];
    if (g && g.eq) return g.eq;
    const n = name.toLowerCase();
    if (/smith|machine|presse|pec deck|hack|leg curl|leg extension|assist/.test(n)) return 'machine';
    if (/poulie|face pull|tirage|crunch poulie/.test(n)) return 'poulie';
    if (/haltère|goblet/.test(n)) return 'halteres';
    if (/barre|ez|t-bar/.test(n)) return 'barre';
    return 'pdc';
  },
  /* Étirement du muscle sous charge : 2 = fort, 1 = moyen, 0 = faible */
  stretch(name) { const g = typeof EX_GUIDES !== 'undefined' && EX_GUIDES[name]; return g && g.st != null ? g.st : 1; },
  /* Gros exercice lourd en charge libre (barre, haltères) : on garde 1-2 reps en réserve */
  heavyFree(name, def) {
    const e = EX_LIB[name], gk = e ? e.g : (def ? this.groupOf(def) : null);
    return !!(gk && EX_GROUPS[gk].c && ['barre', 'halteres'].includes(this.eq(name)));
  },
  ytUrl(name) { return 'https://www.youtube.com/results?search_query=' + encodeURIComponent(name + ' exécution musculation'); },
  usesBar(name) { return /barre|smith/i.test(name) && !/poulie|EZ/i.test(name) || /barre EZ/i.test(name); }
};

/* ---------- Schéma des muscles (face + dos) ---------- */
function bodyMapSvg(prim, sec, size) {
  prim = prim || []; sec = sec || [];
  const col = m => {
    const mm = m === 'chestUp' ? 'chest' : m;
    const hasP = prim.some(x => x === m || (x === 'chestUp' && mm === 'chest'));
    const hasS = sec.some(x => x === m || (x === 'chestUp' && mm === 'chest'));
    return hasP ? 'var(--mp)' : hasS ? 'var(--ms)' : 'var(--mb)';
  };
  // le haut des pecs est dessiné à part pour pouvoir le distinguer
  const chestCol = side => {
    if (prim.includes('chest')) return 'var(--mp)';
    if (prim.includes('chestUp')) return side === 'up' ? 'var(--mp)' : 'var(--ms)';
    if (sec.includes('chest') || sec.includes('chestUp')) return 'var(--ms)';
    return 'var(--mb)';
  };
  const E = (cx, cy, rx, ry, m, rot) => '<ellipse cx="' + cx + '" cy="' + cy + '" rx="' + rx + '" ry="' + ry + '" fill="' + col(m) + '"' + (rot ? ' transform="rotate(' + rot + ' ' + cx + ' ' + cy + ')"' : '') + '/>';
  const P = (d, fill) => '<path d="' + d + '" fill="' + fill + '"/>';
  const sym = (f, cx) => f(cx, 1) + f(cx, -1);
  const base = 'var(--mbody)';
  // Silhouette commune
  const body = cx => '<circle cx="' + cx + '" cy="13" r="8.5" fill="' + base + '"/>' +
    '<rect x="' + (cx - 4) + '" y="20" width="8" height="7" fill="' + base + '"/>' +
    P('M' + (cx - 17) + ' 28 Q' + cx + ' 24 ' + (cx + 17) + ' 28 L' + (cx + 15) + ' 92 L' + (cx - 15) + ' 92 Z', base) +
    sym((c, s) => P('M' + (c + s * 15) + ' 92 L' + (c + s * 2) + ' 94 L' + (c + s * 3) + ' 186 L' + (c + s * 11) + ' 186 L' + (c + s * 15) + ' 120 Z', base), cx) +
    sym((c, s) => P('M' + (c + s * 17) + ' 29 L' + (c + s * 25) + ' 34 L' + (c + s * 29) + ' 92 L' + (c + s * 23) + ' 92 L' + (c + s * 17) + ' 50 Z', base), cx);
  const F = 50, B = 150;
  const front = body(F) +
    sym((c, s) => E(c + s * 21, 35, 5.5, 6.5, 'deltF', s * 20), F) +
    sym((c, s) => E(c + s * 25, 37, 3, 6, 'deltS', s * 10), F) +
    sym((c, s) => P('M' + (c + s * 1) + ' 33 L' + (c + s * 15) + ' 31 L' + (c + s * 16) + ' 38 L' + (c + s * 1) + ' 39 Z', chestCol('up')), F) +
    sym((c, s) => P('M' + (c + s * 1) + ' 39 L' + (c + s * 16) + ' 38 Q' + (c + s * 15) + ' 51 ' + (c + s * 8) + ' 52 L' + (c + s * 1) + ' 50 Z', chestCol('low')), F) +
    sym((c, s) => E(c + s * 24, 51, 3.4, 8, 'biceps', s * -8), F) +
    sym((c, s) => E(c + s * 26.5, 72, 3, 11, 'forearms', s * -6), F) +
    P('M' + (F - 7) + ' 54 L' + (F + 7) + ' 54 L' + (F + 6) + ' 88 L' + (F - 6) + ' 88 Z', col('abs')) +
    sym((c, s) => P('M' + (c + s * 8) + ' 56 L' + (c + s * 14) + ' 54 L' + (c + s * 13) + ' 86 L' + (c + s * 8) + ' 86 Z', col('obliques')), F) +
    sym((c, s) => E(c + s * 9, 118, 5.5, 22, 'quads', s * 4), F) +
    sym((c, s) => E(c + s * 3.5, 108, 2, 12, 'adductors'), F) +
    sym((c, s) => E(c + s * 7.5, 160, 3, 14, 'calves'), F);
  const back = body(B) +
    P('M' + (B - 13) + ' 29 L' + (B + 13) + ' 29 L' + (B + 4) + ' 52 L' + (B - 4) + ' 52 Z', col('traps')) +
    sym((c, s) => E(c + s * 21, 35, 5.5, 6, 'deltR', s * -20), B) +
    sym((c, s) => E(c + s * 25, 37, 3, 6, 'deltS', s * 10), B) +
    sym((c, s) => E(c + s * 24, 52, 3.6, 8.5, 'triceps', s * -8), B) +
    sym((c, s) => E(c + s * 26.5, 72, 3, 11, 'forearms', s * -6), B) +
    sym((c, s) => P('M' + (c + s * 5) + ' 46 L' + (c + s * 16) + ' 40 L' + (c + s * 14) + ' 64 L' + (c + s * 6) + ' 76 Z', col('lats')), B) +
    sym((c, s) => P('M' + (c + s * 1) + ' 34 L' + (c + s * 9) + ' 34 L' + (c + s * 5) + ' 50 L' + (c + s * 1) + ' 54 Z', col('midback')), B) +
    P('M' + (B - 5) + ' 64 L' + (B + 5) + ' 64 L' + (B + 5) + ' 88 L' + (B - 5) + ' 88 Z', col('lowback')) +
    sym((c, s) => E(c + s * 7, 100, 7, 8, 'glutes'), B) +
    sym((c, s) => E(c + s * 8.5, 126, 5, 17, 'hams', s * 3), B) +
    sym((c, s) => E(c + s * 7.5, 160, 4, 13, 'calves'), B);
  return '<svg class="bodymap" viewBox="0 0 200 190" width="' + (size || 180) + '" role="img" aria-label="Muscles ciblés">' +
    front + back +
    '<text x="50" y="189" text-anchor="middle" font-size="8" fill="var(--muted)">face</text>' +
    '<text x="150" y="189" text-anchor="middle" font-size="8" fill="var(--muted)">dos</text></svg>';
}

function musclesText(info) {
  const p = info.prim.map(m => MUSCLE_LABELS[m]).filter(Boolean);
  const s = info.sec.map(m => MUSCLE_LABELS[m]).filter(Boolean);
  return (p.length ? '<b>' + p.join(', ') + '</b>' : '') + (s.length ? ' <span class="muted">· aussi : ' + s.join(', ') + '</span>' : '');
}

const EQ_LABELS = { machine: 'Machine guidée', poulie: 'Poulie', halteres: 'Haltères', barre: 'Barre', pdc: 'Poids du corps' };
const EQ_ICONS = { machine: '⚙️', poulie: '🪢', halteres: '🏋️', barre: '➖', pdc: '🤸' };
