/* Fiches approfondies (lot 4, étape 3) : complètent les fiches de guides.js.
   Pour chaque exercice : muscles expliqués simplement, réglages avec des repères par rapport à ton corps
   (les machines Fitness Park varient : jamais de numéro de cran), placement, coudes et bras, mouvement,
   ce que tu dois sentir, et quoi faire si ça tire ailleurs.
   Sources : ExRx, NSCA, ACE, StrengthLog, BarBend, guides des fabricants (Life Fitness, Technogym).
   F(nom, { mu, r, pl, arms, mv, sense, wrong: [[où ça tire, pourquoi, corrige]], er }) : remplace les champs donnés. */
'use strict';

function F(name, o) {
  const g = EX_GUIDES[name] || (EX_GUIDES[name] = { eq: ExLib.eq(name), st: 1, r: '', pl: '', mv: [], er: [] });
  Object.keys(o).forEach(k => { g[k] = o[k]; });
}

/* =================== PUSH =================== */
F('Développé couché barre', {
  mu: 'Surtout les pectoraux (le milieu et le bas), avec l’avant des épaules et les triceps qui aident à pousser.',
  r: 'Allongé, la barre est au-dessus de tes yeux (pas au-dessus du front, pas au-dessus de la bouche). Sécurités réglées 2-3 cm sous ta poitrine quand tu as le dos cambré.',
  pl: 'Pieds à plat, un peu en arrière des genoux. Fesses, haut du dos et tête sur le banc. Serre les omoplates comme pour coincer un crayon entre elles, puis tire-les vers les fesses. Petit cambré naturel du bas du dos (une main passe dessous, pas un pont).',
  arms: 'Mains 1,5 fois la largeur des épaules : en bas, tes avant-bras sont verticaux vus de face. Barre dans le creux de la paume, poignets droits (pas cassés vers l’arrière). Coudes à environ 45° du corps (une flèche, pas un T). En bas, les coudes sont juste sous la barre, un peu plus bas que le banc.',
  mv: ['Décroche la barre bras tendus et amène-la au-dessus des épaules.', 'Inspire, bloque, et descends en 2 secondes vers la ligne des tétons.', 'Touche la poitrine sans rebond.', 'Pousse en soufflant : la barre remonte en légère diagonale vers les yeux.', 'Bras tendus sans claquer les coudes, omoplates toujours serrées.'],
  sense: 'Tu dois sentir la poitrine s’étirer en bas et pousser fort, les triceps qui finissent le mouvement.',
  wrong: [['Devant de l’épaule (douleur)', 'coudes trop écartés ou omoplates relâchées', 'coudes à 45°, resserre les omoplates avant de décrocher'], ['Poignets', 'barre au bout des doigts, poignets cassés', 'barre au creux de la paume, au-dessus de l’avant-bras'], ['Bas du dos', 'pont trop grand ou fesses qui décollent', 'petit cambré seulement, fesses collées']]
});
F('Développé incliné haltères', {
  mu: 'Le haut des pectoraux (sous la clavicule) et l’avant des épaules, avec les triceps.',
  r: 'Dossier à 30° environ (2 crans au-dessus du plat sur la plupart des bancs) : au-delà de 45°, ce sont surtout les épaules qui travaillent. Siège juste assez haut pour ne pas glisser.',
  pl: 'Haltères posés sur les cuisses, allonge-toi en les ramenant avec les genoux. Omoplates serrées et basses, pieds à plat, tête sur le dossier.',
  arms: 'Haltères au-dessus du haut de la poitrine, paumes vers l’avant ou un peu tournées l’une vers l’autre. Coudes à 45-60° du corps, sous les poignets pendant toute la descente. En bas, les haltères sont au niveau des clavicules, sur les côtés.',
  mv: ['Descends en 2 secondes jusqu’à sentir l’étirement du haut des pecs.', 'Les avant-bras restent verticaux.', 'Pousse vers le haut en rapprochant un peu les haltères, sans les cogner.', 'Souffle en poussant.'],
  sense: 'Tu dois sentir le haut de la poitrine s’étirer, juste sous la clavicule.',
  wrong: [['Surtout l’avant des épaules', 'dossier trop redressé ou coudes trop écartés', 'baisse le dossier à 30°, coudes à 45-60°'], ['Coudes', 'haltères trop lourds qui partent vers l’extérieur', 'allège et garde les coudes sous les poignets']]
});
F('Développé militaire haltères assis', {
  mu: 'L’avant et le milieu des épaules, avec les triceps et le haut du dos qui stabilisent.',
  r: 'Dossier presque droit (environ 80°, un cran sous la verticale). Siège réglé pour que tes pieds soient bien à plat.',
  pl: 'Dos et tête contre le dossier, bas du dos collé, abdos serrés. Monte les haltères aux épaules avec les cuisses.',
  arms: 'Départ : haltères à hauteur des oreilles, paumes vers l’avant. Coudes un peu devant le corps (environ 30° vers l’avant, pas tirés en arrière dans l’alignement des épaules) et sous les poignets. Avant-bras verticaux.',
  mv: ['Pousse vers le haut en soufflant, les haltères se rapprochent au-dessus de la tête.', 'Bras presque tendus, sans claquer.', 'Redescends en 2 secondes jusqu’aux oreilles.'],
  sense: 'Tu dois sentir le dessus et le côté des épaules brûler, pas le bas du dos.',
  wrong: [['Bas du dos', 'tu te cambres pour pousser', 'serre les abdos, dossier plus droit, allège'], ['Avant de l’épaule qui pince', 'coudes trop en arrière', 'avance un peu les coudes (30° devant)']]
});
F('Élévations latérales poulie basse', {
  mu: 'Le milieu de l’épaule (faisceau latéral) : c’est lui qui élargit les épaules.',
  r: 'Poulie tout en bas, poignée simple. Mets-toi de côté : la poulie est à côté de ta cheville, côté opposé au bras qui travaille (le câble passe devant toi).',
  pl: 'Debout, pieds largeur de hanches, tiens la machine avec l’autre main. Buste un peu penché vers la machine (10-15°) : ça étire mieux l’épaule en bas.',
  arms: 'Coude très légèrement plié (10-20°), bloqué. Le bras monte sur le côté, un peu devant le corps (environ 20-30° vers l’avant). Le coude mène le mouvement et reste au même niveau ou un peu plus haut que la main. Paume vers le sol.',
  mv: ['Départ : main devant la hanche opposée, épaule étirée.', 'Monte jusqu’à ce que le bras soit à hauteur d’épaule (pas plus haut).', 'Pause d’une demi-seconde.', 'Redescends en 2-3 secondes.'],
  sense: 'Tu dois sentir le côté de l’épaule, au milieu, comme une brûlure qui monte au fil des reps.',
  wrong: [['Trapèzes (haut du cou)', 'tu hausses les épaules ou tu montes trop haut', 'épaule basse, loin de l’oreille, arrête à l’horizontale'], ['Avant de l’épaule', 'bras qui part trop devant', 'garde 20-30° devant, pas plus'], ['Avant-bras', 'tu plies le coude ou serres trop', 'coude fixe, main détendue']]
});
F('Écarté poulie vis-à-vis', {
  mu: 'Les pectoraux, en position étirée, sans que les triceps aident.',
  r: 'Les deux poulies à hauteur d’épaule ou un peu plus haut (repère : le haut de ta poitrine). Poignées simples.',
  pl: 'Un grand pas en avant entre les poulies, pieds décalés pour être stable. Buste légèrement penché en avant, poitrine sortie, omoplates serrées.',
  arms: 'Coudes légèrement pliés (environ 20°) et bloqués : les bras forment un grand arc comme pour serrer un arbre. Coudes à hauteur des mains, un peu au-dessus de l’horizontale. Les coudes ne se plient pas et ne se déplient pas pendant le mouvement.',
  mv: ['Départ : bras ouverts, mains un peu en arrière de la poitrine, pecs étirés.', 'Ramène les mains devant le bas de la poitrine en arc de cercle.', 'Serre une demi-seconde.', 'Repars en 2-3 secondes jusqu’à l’étirement.'],
  sense: 'Tu dois sentir la poitrine s’étirer quand les bras sont ouverts et se contracter au centre.',
  wrong: [['Devant de l’épaule', 'bras qui partent trop loin en arrière', 'arrête quand les mains sont juste derrière la poitrine'], ['Triceps', 'tu plies et déplies les coudes (ça devient un développé)', 'garde le même angle de coude du début à la fin']]
});
F('Extension triceps au-dessus de la tête poulie', {
  mu: 'Les triceps, surtout le long chef (celui de l’arrière du bras), étiré bras au-dessus de la tête.',
  r: 'Corde ou barre droite sur la poulie réglée à hauteur de la poitrine ou un peu plus bas.',
  pl: 'Dos à la machine, un grand pas en avant, pieds décalés. Buste penché en avant (30-45°), abdos serrés. Corde derrière la tête.',
  arms: 'Coudes au-dessus de la tête, devant les oreilles, écartés de la largeur des épaules (pas plus). Les bras (de l’épaule au coude) ne bougent pas : seuls les avant-bras bougent.',
  mv: ['Départ : coudes pliés, mains derrière la tête, triceps étirés.', 'Tends les bras vers l’avant et le haut en soufflant.', 'Bras tendus, serre les triceps.', 'Reviens en 2-3 secondes.'],
  sense: 'Tu dois sentir l’arrière du bras étiré au départ et dur comme du bois en haut.',
  wrong: [['Coudes (douleur)', 'coudes trop écartés ou charge trop lourde', 'coudes largeur d’épaules, allège'], ['Bas du dos', 'tu te cambres', 'serre les abdos, pied avant plus loin'], ['Épaules', 'les bras bougent', 'bras fixes, seuls les avant-bras bougent']]
});
F('Extension triceps corde', {
  mu: 'Les triceps, surtout les chefs externe et médial (le « fer à cheval »).',
  r: 'Poulie tout en haut, corde.',
  pl: 'Face à la machine, à 30 cm, pieds largeur de hanches, genoux souples. Buste très légèrement penché en avant.',
  arms: 'Coudes collés aux flancs (ou à 2-3 cm devant), immobiles du début à la fin. Avant-bras à l’horizontale au départ. En bas, écarte les deux bouts de la corde de chaque côté des cuisses, paumes face au sol.',
  mv: ['Pousse la corde vers le bas en soufflant.', 'Bras tendus, écarte la corde, serre une demi-seconde.', 'Remonte en 2 secondes jusqu’à ce que les avant-bras soient horizontaux.'],
  sense: 'Tu dois sentir l’arrière du bras se contracter fort en bas.',
  wrong: [['Épaules ou pecs', 'tu appuies avec le poids du corps, coudes qui avancent', 'coudes collés, allège'], ['Poignets', 'poignets cassés', 'poignets droits dans l’axe']]
});
F('Développé couché haltères', {
  mu: 'Les pectoraux, avec l’avant des épaules et les triceps. Les haltères permettent de descendre plus bas qu’à la barre.',
  r: 'Banc plat. Haltères sur les cuisses, allonge-toi en les ramenant avec les genoux.',
  pl: 'Pieds à plat, omoplates serrées et basses, petit cambré, tête sur le banc.',
  arms: 'Coudes à environ 45° du corps, toujours sous les poignets (avant-bras verticaux). Paumes vers les pieds ou un peu tournées l’une vers l’autre. En bas, les haltères sont au niveau du bas des pecs, sur les côtés.',
  mv: ['Descends en 2 secondes jusqu’à l’étirement des pecs.', 'Pousse en rapprochant un peu les haltères.', 'Ne les cogne pas en haut.'],
  sense: 'Tu dois sentir la poitrine s’étirer en bas.',
  wrong: [['Devant de l’épaule', 'coudes à 90° ou descente trop profonde', 'coudes à 45°, arrête-toi à l’étirement confortable'], ['Coudes', 'haltères qui partent vers l’extérieur', 'avant-bras verticaux']]
});
F('Développé incliné Smith', {
  mu: 'Le haut des pectoraux et l’avant des épaules, avec les triceps.',
  r: 'Banc à 30° placé pour que la barre descende sur le haut de la poitrine, juste sous les clavicules. Vérifie à vide. Butées juste au-dessus de ta poitrine.',
  pl: 'Omoplates serrées et basses, pieds à plat, fesses sur le banc.',
  arms: 'Mains un peu plus larges que les épaules. Coudes à 45-60°, sous la barre en bas (avant-bras verticaux).',
  mv: ['Décroche en tournant les poignets.', 'Descends en 2 secondes jusqu’à frôler le haut de la poitrine.', 'Pousse en soufflant, sans verrouiller.'],
  sense: 'Tu dois sentir le haut de la poitrine, sous la clavicule.',
  wrong: [['Épaules', 'barre qui arrive sur le cou ou dossier trop haut', 'recule le banc, dossier à 30°'], ['Poignets', 'barre au bout des doigts', 'barre au creux de la paume']]
});
F('Shoulder press machine', {
  mu: 'L’avant et le milieu des épaules, avec les triceps.',
  r: 'Siège réglé pour que les poignées soient à hauteur des épaules (ou du menton) au départ. Trop bas = ça écrase les épaules ; trop haut = amplitude perdue.',
  pl: 'Dos et tête collés au dossier, pieds à plat.',
  arms: 'Coudes un peu devant le corps, sous les poignées, pas écartés en arrière. Poignets droits.',
  mv: ['Pousse vers le haut en soufflant, presque bras tendus.', 'Redescends en 2 secondes jusqu’aux épaules.'],
  sense: 'Tu dois sentir le haut des épaules travailler.',
  wrong: [['Bas du dos', 'tu décolles le dos', 'reste plaqué, allège'], ['Devant de l’épaule qui pince', 'siège trop bas', 'monte le siège']]
});
F('Élévations latérales haltères', {
  mu: 'Le milieu de l’épaule : c’est lui qui donne la largeur.',
  r: 'Haltères légers : la technique compte plus que la charge.',
  pl: 'Debout, pieds largeur de hanches, genoux souples, buste très légèrement penché en avant (10°). Haltères le long des cuisses.',
  arms: 'Coudes un peu pliés (15-20°) et bloqués. Monte les bras sur les côtés, un peu devant le corps (20-30°). Le coude reste plus haut que le poignet ; pense « verser une carafe » sans exagérer (petits doigts au même niveau que les pouces).',
  mv: ['Monte jusqu’à l’horizontale, pas plus.', 'Pause d’une demi-seconde.', 'Redescends en 2-3 secondes.'],
  sense: 'Tu dois sentir le côté de l’épaule brûler.',
  wrong: [['Trapèzes', 'épaules qui montent vers les oreilles', 'épaules basses, arrête à l’horizontale, allège'], ['Bas du dos', 'tu balances', 'charge plus légère, mouvement lent']]
});
F('Pec deck', {
  mu: 'Les pectoraux, sans les triceps.',
  r: 'Siège réglé pour que les poignées (ou les coussins) soient à hauteur du milieu de la poitrine. Bras réglés pour que les mains soient juste derrière la poitrine au départ, pas plus.',
  pl: 'Dos collé, poitrine sortie, omoplates serrées, pieds à plat.',
  arms: 'Coudes légèrement pliés et bloqués, à la même hauteur que les mains (bras presque à l’horizontale). Si la machine a des coussins pour les avant-bras, pousse avec l’intérieur des coudes, pas avec les mains.',
  mv: ['Ramène les bras devant toi en arc de cercle.', 'Serre une demi-seconde.', 'Repars en 2-3 secondes jusqu’à l’étirement.'],
  sense: 'Tu dois sentir la poitrine s’étirer puis se serrer au centre.',
  wrong: [['Devant de l’épaule', 'départ trop ouvert', 'règle le départ plus en avant'], ['Bras', 'tu plies les coudes', 'angle fixe']]
});
F('Extension nuque haltère', {
  mu: 'Les triceps, surtout le long chef, en position très étirée.',
  r: 'Banc avec dossier droit (assis) : le dossier soutient le bas du dos.',
  pl: 'Assis, dos contre le dossier, pieds à plat. Tiens un haltère à deux mains par un disque, en « coupe » (pouces croisés autour de la barre).',
  arms: 'Haltère au-dessus de la tête. Coudes pointés vers le plafond, serrés (largeur des épaules au plus), près des oreilles. Les bras ne bougent pas : seuls les avant-bras descendent derrière la tête.',
  mv: ['Descends l’haltère derrière la tête en 2-3 secondes, jusqu’à l’étirement.', 'Remonte en soufflant jusqu’aux bras tendus.'],
  sense: 'Tu dois sentir l’arrière du bras très étiré en bas.',
  wrong: [['Coudes', 'coudes qui s’écartent ou descente trop rapide', 'coudes serrés, descente lente, allège'], ['Bas du dos', 'tu te cambres', 'dos plaqué, abdos serrés']]
});
F('Extension triceps barre droite poulie', {
  mu: 'Les triceps, surtout les chefs externe et médial.',
  r: 'Poulie tout en haut, barre droite (ou en V).',
  pl: 'Face à la machine, à 30 cm, pieds largeur de hanches, buste un peu penché.',
  arms: 'Mains largeur d’épaules, paumes vers le sol, poignets droits. Coudes collés aux flancs, immobiles. Avant-bras à l’horizontale au départ.',
  mv: ['Pousse vers le bas en soufflant jusqu’aux bras tendus.', 'Serre une demi-seconde.', 'Remonte en 2 secondes.'],
  sense: 'Tu dois sentir l’arrière du bras se contracter en bas.',
  wrong: [['Poignets', 'poignets cassés vers le haut', 'barre au creux de la paume'], ['Épaules', 'coudes qui avancent', 'coudes collés, allège']]
});
F('Extension triceps poulie haute', {
  mu: 'Les triceps.',
  r: 'Poulie tout en haut, barre ou corde.',
  pl: 'Face à la machine, pieds largeur de hanches, buste un peu penché.',
  arms: 'Coudes collés aux flancs et immobiles, avant-bras horizontaux au départ, poignets droits.',
  mv: ['Pousse vers le bas en soufflant.', 'Bras tendus, serre.', 'Remonte en 2 secondes.'],
  sense: 'Tu dois sentir l’arrière du bras.',
  wrong: [['Épaules ou dos', 'tu appuies avec le corps', 'allège, coudes fixes']]
});

/* =================== PULL =================== */
F('Tirage vertical prise large', {
  mu: 'Le grand dorsal (les « ailes » sur les côtés du dos), avec le milieu du dos et les biceps.',
  r: 'Règle le boudin des cuisses pour qu’il bloque tes cuisses (genoux à 90°, pieds à plat). Assis, tu dois attraper la barre bras tendus en te levant à peine.',
  pl: 'Cuisses bloquées, buste légèrement penché en arrière (environ 15°), poitrine sortie vers la barre.',
  arms: 'Mains 1,5 fois la largeur des épaules, pouces sous la barre ou à côté. Pense « tirer avec les coudes » : les coudes descendent vers les poches de ton pantalon, sur les côtés et un peu devant le corps. Les avant-bras restent à peu près verticaux.',
  mv: ['Départ bras tendus, épaules qui montent un peu (dos étiré).', 'Commence par descendre les épaules, puis tire la barre vers le haut de la poitrine.', 'Serre le dos une demi-seconde.', 'Remonte en 2-3 secondes jusqu’aux bras tendus.'],
  sense: 'Tu dois sentir les côtés du dos, sous les aisselles, et l’étirement en haut.',
  wrong: [['Biceps surtout', 'tu tires avec les mains', 'mains « crochets », pense coudes vers les poches'], ['Bas du dos', 'tu te jettes en arrière', 'garde 15° d’inclinaison, allège'], ['Nuque', 'barre derrière la tête', 'toujours devant, vers le haut de la poitrine']]
});
F('Rowing poitrine appuyée machine', {
  mu: 'Le milieu du dos (rhomboïdes, trapèzes) et le grand dorsal, avec l’arrière des épaules et les biceps.',
  r: 'Siège réglé pour que les poignées soient à hauteur du bas de la poitrine. Coussin de poitrine réglé pour que tu attrapes les poignées bras tendus avec les épaules étirées vers l’avant.',
  pl: 'Poitrine collée au coussin du début à la fin, pieds à plat.',
  arms: 'Prise neutre (paumes face à face) = coudes près du corps à 30-45°, plus de grand dorsal. Prise horizontale = coudes à 60-70°, plus de haut du dos. Coudes qui reculent dans l’alignement des poignées.',
  mv: ['Départ bras tendus, omoplates écartées.', 'Serre les omoplates puis tire les coudes vers l’arrière.', 'Pause d’une seconde.', 'Reviens en 2-3 secondes.'],
  sense: 'Tu dois sentir le milieu du dos serrer entre les omoplates.',
  wrong: [['Biceps', 'tu tires avec les bras', 'pense coudes vers l’arrière, mains détendues'], ['Trapèzes', 'épaules qui montent', 'épaules basses']]
});
F('Tirage horizontal poulie prise serrée', {
  mu: 'Le grand dorsal et le milieu du dos, avec les biceps.',
  r: 'Poignée triangle (prise serrée). Pieds sur les cale-pieds, genoux légèrement pliés.',
  pl: 'Assis, buste droit ou très légèrement penché en arrière en fin de mouvement (10°), poitrine sortie.',
  arms: 'Coudes collés aux flancs. La poignée arrive sur le bas du ventre (nombril). En fin de tirage, les coudes passent derrière le corps.',
  mv: ['Départ bras tendus, laisse le dos s’étirer vers l’avant sans arrondir le bas du dos.', 'Redresse-toi, tire la poignée vers le nombril.', 'Serre une seconde.', 'Repars en 2-3 secondes.'],
  sense: 'Tu dois sentir le bas et les côtés du dos.',
  wrong: [['Bas du dos', 'tu fais un mouvement de rameur avec le buste', 'buste quasi fixe, allège'], ['Biceps', 'tu tires avec les mains', 'pense coudes vers l’arrière']]
});
F('Face pull', {
  mu: 'L’arrière des épaules et les rotateurs (les petits muscles qui protègent l’épaule), avec le haut du dos.',
  r: 'Poulie à hauteur du front ou des yeux, corde.',
  pl: 'Debout, pieds largeur de hanches, un pas en arrière, buste droit.',
  arms: 'Prise par le dessus, pouces vers toi. Coudes hauts, à hauteur des épaules (bras à l’horizontale). Tire les mains vers les oreilles en écartant la corde : à la fin, tes bras font un « double biceps » (mains plus hautes que les coudes).',
  mv: ['Tire la corde vers ton visage en écartant les mains.', 'Pause d’une seconde, mains à côté des oreilles.', 'Reviens en 2 secondes.'],
  sense: 'Tu dois sentir l’arrière des épaules et entre les omoplates.',
  wrong: [['Trapèzes (cou)', 'épaules qui montent', 'épaules basses, allège'], ['Bas du dos', 'tu tires en te penchant en arrière', 'buste droit, allège']]
});
F('Curl incliné haltères', {
  mu: 'Les biceps, surtout le chef long, en position très étirée (bras derrière le corps).',
  r: 'Banc incliné à 45-60°.',
  pl: 'Assis, dos et tête collés au dossier, bras pendants vers le sol.',
  arms: 'Les bras restent verticaux (perpendiculaires au sol) ou légèrement derrière le corps : les coudes ne viennent jamais vers l’avant. Paumes vers l’avant.',
  mv: ['Départ bras tendus, biceps étirés.', 'Plie les coudes en montant les haltères vers les épaules, sans avancer les coudes.', 'Serre une demi-seconde.', 'Redescends en 3 secondes.'],
  sense: 'Tu dois sentir le biceps très étiré en bas.',
  wrong: [['Devant de l’épaule', 'dossier trop couché ou charge trop lourde', 'remonte le dossier à 60°, allège'], ['Coudes qui avancent', 'tu triches avec l’épaule', 'coudes fixes, charge plus légère']]
});
F('Curl marteau', {
  mu: 'Le brachial (sous le biceps) et le brachio-radial (le gros muscle de l’avant-bras), avec le biceps.',
  r: 'Haltères, debout ou assis.',
  pl: 'Debout, pieds largeur de hanches, buste droit, genoux souples.',
  arms: 'Paumes face à face (comme pour tenir un marteau) du début à la fin. Coudes collés aux flancs, immobiles.',
  mv: ['Monte l’haltère vers l’épaule en soufflant.', 'Serre en haut.', 'Redescends en 2-3 secondes.'],
  sense: 'Tu dois sentir le haut de l’avant-bras et le bras.',
  wrong: [['Bas du dos', 'tu balances', 'allège, buste immobile'], ['Épaules', 'coudes qui avancent', 'coudes collés']]
});
F('Tractions assistées', {
  mu: 'Le grand dorsal et le milieu du dos, avec les biceps.',
  r: 'Choisis l’assistance : plus de poids = plus d’aide. Genoux (ou pieds) sur la plateforme.',
  pl: 'Mains sur les poignées, buste légèrement penché en arrière, poitrine sortie.',
  arms: 'Mains un peu plus larges que les épaules. Les coudes descendent vers les flancs, un peu devant le corps.',
  mv: ['Départ bras tendus, épaules étirées.', 'Descends d’abord les épaules, puis tire la poitrine vers la barre.', 'Menton au-dessus de la barre.', 'Redescends en 2-3 secondes.'],
  sense: 'Tu dois sentir les côtés du dos.',
  wrong: [['Biceps surtout', 'tu tires avec les mains', 'pense coudes vers les poches'], ['Épaules', 'demi-amplitude en haut', 'descends jusqu’aux bras tendus']]
});
F('Rowing haltère un bras', {
  mu: 'Le grand dorsal et le milieu du dos, avec l’arrière de l’épaule et le biceps.',
  r: 'Banc plat, un haltère.',
  pl: 'Genou et main du même côté sur le banc, dos plat, à l’horizontale. L’autre pied au sol, un peu écarté.',
  arms: 'Bras tendu sous l’épaule au départ. Le coude tire vers la hanche, près du corps (environ 30°). L’avant-bras reste vertical.',
  mv: ['Laisse l’épaule descendre en bas (étirement).', 'Tire le coude vers la hanche en soufflant.', 'Serre une demi-seconde.', 'Redescends en 2-3 secondes.'],
  sense: 'Tu dois sentir le côté du dos, sous l’aisselle.',
  wrong: [['Biceps', 'tu tires avec la main', 'main détendue, pense coude'], ['Bas du dos', 'dos qui tourne', 'buste fixe, allège']]
});
F('Reverse pec deck', {
  mu: 'L’arrière des épaules, avec le haut du dos.',
  r: 'Face au dossier. Siège réglé pour que les poignées soient à hauteur des épaules. Poignées en position de départ réglées vers l’avant.',
  pl: 'Poitrine contre le dossier, pieds à plat.',
  arms: 'Bras presque tendus, coudes légèrement pliés et bloqués, à hauteur des épaules. Ouvre les bras en arc de cercle sur les côtés. Paumes face à face ou vers le sol.',
  mv: ['Ouvre les bras jusqu’à l’alignement avec le corps.', 'Pause d’une seconde.', 'Reviens en 2 secondes.'],
  sense: 'Tu dois sentir l’arrière des épaules.',
  wrong: [['Trapèzes', 'tu serres les omoplates et hausses les épaules', 'épaules basses, pense « bras qui s’écartent »']]
});
F('Rowing haltères banc incliné', {
  mu: 'Le milieu du dos (entre les omoplates) et le grand dorsal, avec l’arrière des épaules. Le banc soutient la poitrine : le bas du dos ne travaille pas.',
  r: 'Banc incliné à 30-45° (environ 3 crans au-dessus du plat). Plus il est couché, plus tu tires « vers le haut ».',
  pl: 'Allongé sur le ventre, le haut de la poitrine dépasse juste du haut du dossier. Pieds au sol ou sur les pointes, tête dans l’axe, regard vers le sol. Haltères qui pendent bras tendus sous les épaules.',
  arms: 'Prise neutre (paumes face à face) : coudes près du corps, à environ 30-45°, pour le grand dorsal. Prise par le dessus : coudes plus ouverts (60-70°) pour le haut du dos. Les avant-bras restent verticaux ; les coudes montent vers l’arrière, jusqu’au niveau du buste, pas plus haut.',
  mv: ['Laisse les épaules descendre vers le sol en bas (omoplates écartées).', 'Serre les omoplates, puis tire les coudes vers le plafond.', 'Pause d’une seconde, haltères au niveau des côtes.', 'Redescends en 2-3 secondes.'],
  sense: 'Tu dois sentir le milieu du dos se serrer entre les omoplates, et l’étirement en bas.',
  wrong: [['Cou ou trapèzes', 'tu lèves la tête ou hausses les épaules', 'regard vers le sol, épaules loin des oreilles'], ['Biceps', 'tu tires avec les mains', 'mains « crochets », pense coudes vers le plafond'], ['Bas du dos', 'tu décolles la poitrine du banc', 'poitrine collée, allège']]
});
F('Rowing machine', {
  mu: 'Le milieu du dos et le grand dorsal, avec l’arrière des épaules et les biceps.',
  r: 'Siège réglé pour que les poignées soient à hauteur du bas de la poitrine (la ligne des tétons ou juste dessous). Coussin de poitrine réglé pour que tu attrapes les poignées bras tendus, épaules étirées vers l’avant.',
  pl: 'Poitrine collée au coussin du début à la fin, pieds à plat, buste droit.',
  arms: 'Prise neutre (verticale) : coudes près du corps (30-45°), plus de grand dorsal. Prise horizontale : coudes à 60-70°, plus de haut du dos. Les coudes reculent dans l’axe des poignées et passent juste derrière le buste à la fin.',
  mv: ['Départ bras tendus, omoplates écartées.', 'Serre les omoplates, puis tire les coudes vers l’arrière.', 'Pause d’une seconde.', 'Reviens en 2-3 secondes jusqu’à l’étirement.'],
  sense: 'Tu dois sentir le dos se serrer, pas les bras.',
  wrong: [['Biceps', 'tu tires avec les mains', 'mains détendues, pense coudes vers l’arrière'], ['Trapèzes', 'épaules qui montent', 'épaules basses'], ['Bas du dos', 'tu te décolles du coussin', 'reste collé, allège']]
});
F('Curl bayesian poulie', {
  mu: 'Les biceps, en position très étirée (le bras passe derrière le corps) : c’est là qu’ils se développent le mieux.',
  r: 'Poulie tout en bas, poignée simple. Dos à la machine, fais un pas en avant : le câble tire ton bras légèrement derrière toi.',
  pl: 'Pieds décalés (le pied opposé au bras devant), buste droit ou très légèrement penché en avant, épaule basse et en arrière.',
  arms: 'Le coude reste fixe, quelques centimètres derrière le flanc. Paume vers l’avant. Seul l’avant-bras bouge ; le coude n’avance jamais devant le corps.',
  mv: ['Départ : bras tendu derrière toi, biceps et devant de l’épaule étirés.', 'Monte la main vers l’épaule sans avancer le coude.', 'Serre une demi-seconde (arrête avant que la tension disparaisse).', 'Redescends en 2-3 secondes jusqu’au bras tendu.'],
  sense: 'Tu dois sentir le biceps s’étirer en bas, jusqu’au pli du coude.',
  wrong: [['Devant de l’épaule', 'trop lourd ou bras trop tiré en arrière', 'allège, coude juste derrière le flanc'], ['Coude qui avance', 'tu triches avec l’épaule', 'coude fixe, charge plus légère'], ['Bas du dos', 'tu te penches pour lever', 'buste immobile']]
});
F('Barre au front EZ', {
  mu: 'Les triceps, surtout le long chef (arrière du bras), étiré quand la barre passe derrière la tête.',
  r: 'Banc plat, barre EZ (barre ondulée : plus confortable pour les poignets).',
  pl: 'Allongé, pieds au sol, tête sur le banc. Barre tenue bras tendus au-dessus des yeux.',
  arms: 'Mains largeur d’épaules sur les parties inclinées de la barre. Incline les bras de 10-15° vers ta tête : les triceps restent sous tension en haut. Coudes pointés vers le plafond, serrés (largeur des épaules, pas plus). Les bras (épaule-coude) restent fixes ; seuls les avant-bras bougent.',
  mv: ['Descends la barre en 2-3 secondes vers le haut du front ou juste derrière la tête.', 'Arrête quand les avant-bras touchent presque les biceps.', 'Remonte en soufflant jusqu’aux bras presque tendus.'],
  sense: 'Tu dois sentir l’arrière du bras s’étirer en bas et pousser fort en remontant.',
  wrong: [['Coudes (douleur)', 'coudes qui s’écartent ou descente trop rapide', 'coudes serrés, descente lente, allège'], ['Épaules', 'les bras bougent beaucoup (ça devient un développé)', 'bras fixes'], ['Poignets', 'poignets cassés', 'poignets droits sur les parties inclinées']]
});
F('Oiseau haltères', {
  mu: 'L’arrière des épaules (deltoïde postérieur), avec le haut du dos. Il équilibre les épaules et protège l’articulation.',
  r: 'Haltères légers (souvent 4-8 kg au début) : c’est un petit muscle.',
  pl: 'Assis au bord d’un banc, buste penché en avant, poitrine presque sur les cuisses, dos plat. Haltères sous les genoux, paumes face à face.',
  arms: 'Coudes légèrement pliés (15-20°) et bloqués. Ouvre les bras sur les côtés, perpendiculaires au buste, coudes à hauteur des épaules en haut. Pense « écarter les bras », pas « serrer les omoplates ».',
  mv: ['Monte les bras sur les côtés jusqu’à l’alignement avec le dos.', 'Pause d’une seconde.', 'Redescends en 2-3 secondes.'],
  sense: 'Tu dois sentir l’arrière des épaules, à l’arrière de l’aisselle.',
  wrong: [['Trapèzes (cou)', 'tu hausses les épaules ou serres les omoplates', 'épaules basses, allège'], ['Bas du dos', 'tu redresses le buste pour lever', 'buste penché et immobile']]
});
F('Curl pupitre machine', {
  mu: 'Les biceps, surtout étirés en bas. Le pupitre bloque les bras : impossible de tricher avec l’épaule.',
  r: 'Siège réglé pour que tes aisselles soient bien calées contre le haut du pupitre et que les coudes soient en face de l’axe de rotation de la machine (le gros boulon sur le côté).',
  pl: 'Assis, poitrine contre le pupitre, arrière des bras à plat sur le coussin.',
  arms: 'Coudes alignés avec l’axe de la machine, à largeur d’épaules. Poignets droits, paumes vers le haut. Les bras ne décollent pas du coussin.',
  mv: ['Plie les coudes en soufflant.', 'Serre une demi-seconde en haut.', 'Redescends en 3 secondes jusqu’au bras presque tendu, sans claquer.'],
  sense: 'Tu dois sentir le biceps, surtout en bas où il s’étire.',
  wrong: [['Coude (douleur en bas)', 'descente trop rapide ou bras complètement verrouillé', 'descente lente, garde une petite flexion'], ['Épaules', 'tu te soulèves du siège', 'aisselles calées, allège']]
});
F('Curl corde poulie prise marteau', {
  mu: 'Le brachial (le muscle sous le biceps, qui « pousse » le biceps vers le haut) et le gros muscle de l’avant-bras.',
  r: 'Poulie tout en bas, corde.',
  pl: 'Debout face à la machine, à 30 cm, pieds largeur de hanches, genoux souples.',
  arms: 'Paumes face à face (pouces vers le haut). Coudes collés aux flancs et immobiles.',
  mv: ['Monte la corde vers les épaules en soufflant.', 'Serre une demi-seconde.', 'Redescends en 2-3 secondes jusqu’aux bras tendus.'],
  sense: 'Tu dois sentir le côté du bras et le haut de l’avant-bras.',
  wrong: [['Bas du dos', 'tu balances', 'allège, buste immobile'], ['Épaules', 'coudes qui avancent', 'coudes collés']]
});
F('Curl haltères debout', {
  mu: 'Les biceps, avec le brachial.',
  r: 'Haltères.',
  pl: 'Debout, pieds largeur de hanches, genoux souples, buste droit, épaules en arrière.',
  arms: 'Coudes collés aux flancs, immobiles. Paumes vers l’avant (ou tourne la paume vers le haut en montant si tu pars prise marteau). Le coude ne monte pas.',
  mv: ['Monte l’haltère vers l’épaule en soufflant.', 'Serre une demi-seconde.', 'Redescends en 2-3 secondes jusqu’au bras tendu.'],
  sense: 'Tu dois sentir le biceps travailler sur toute la course.',
  wrong: [['Bas du dos', 'tu balances le buste', 'allège, dos contre un mur si besoin'], ['Devant de l’épaule', 'coudes qui avancent', 'coudes collés']]
});
F('Tirage vertical prise neutre', {
  mu: 'Le grand dorsal, avec les biceps. La prise neutre est souvent plus confortable pour les épaules.',
  r: 'Poignée prise neutre (deux poignées parallèles). Boudin réglé pour bloquer les cuisses.',
  pl: 'Assis, cuisses bloquées, buste légèrement penché en arrière (environ 15°), poitrine sortie.',
  arms: 'Paumes face à face. Coudes près du corps, ils descendent devant les flancs vers les hanches.',
  mv: ['Départ bras tendus, dos étiré.', 'Descends les épaules, puis tire la poignée vers le haut de la poitrine.', 'Serre une demi-seconde.', 'Remonte en 2-3 secondes.'],
  sense: 'Tu dois sentir les côtés du dos, jusqu’en bas vers la taille.',
  wrong: [['Biceps', 'tu tires avec les mains', 'pense coudes vers les hanches'], ['Bas du dos', 'tu te jettes en arrière', 'buste quasi fixe']]
});
F('Rowing poulie unilatéral', {
  mu: 'Le grand dorsal, un côté à la fois (meilleure amplitude), avec le milieu du dos.',
  r: 'Poulie à hauteur du bas de la poitrine (ou assis à la poulie basse), poignée simple.',
  pl: 'Face à la machine, un pas en arrière, pieds décalés, buste légèrement penché. Main libre sur la hanche ou la machine.',
  arms: 'Prise neutre. Le coude part près du corps et tire vers la hanche, en arc de cercle. En fin de mouvement, le coude passe juste derrière le buste.',
  mv: ['Départ bras tendu, laisse l’épaule partir vers l’avant (étirement).', 'Tire le coude vers la hanche.', 'Serre une seconde.', 'Reviens en 2-3 secondes.'],
  sense: 'Tu dois sentir le côté du dos, sous l’aisselle jusqu’à la taille.',
  wrong: [['Biceps', 'tu tires avec la main', 'pense coude'], ['Bas du dos', 'tu tournes le buste', 'buste face à la machine']]
});

/* =================== UPPER / divers haut du corps =================== */
F('Chest press machine', {
  mu: 'Les pectoraux, avec l’avant des épaules et les triceps. La machine guide le mouvement : idéal pour pousser lourd en sécurité.',
  r: 'Siège réglé pour que les poignées soient à hauteur du milieu de la poitrine (ligne des tétons). Si tes poignées sont au niveau du cou, descends le siège. Si la machine a une pédale ou un levier de départ, utilise-le pour ne pas partir trop étiré.',
  pl: 'Dos et tête collés au dossier, pieds à plat, omoplates serrées et basses.',
  arms: 'Poignées horizontales : coudes à 60-70°, un peu sous les épaules. Poignées verticales : coudes à 45°. Poignets droits dans l’axe des avant-bras. Au départ, les mains sont juste en avant de la poitrine, pas derrière.',
  mv: ['Pousse en soufflant, sans verrouiller les coudes.', 'Reviens en 2 secondes jusqu’à sentir l’étirement des pecs.', 'Garde les épaules en arrière toute la série.'],
  sense: 'Tu dois sentir la poitrine pousser, et s’étirer au retour.',
  wrong: [['Devant de l’épaule', 'siège trop bas ou départ trop en arrière', 'poignées au milieu de la poitrine'], ['Épaules qui avancent', 'tu décolles du dossier en fin de poussée', 'reste plaqué']]
});
F('Développé Smith', {
  mu: 'Les pectoraux, avec l’avant des épaules et les triceps. La barre guidée permet de pousser lourd seul.',
  r: 'Banc plat placé pour que la barre descende sur le bas des pecs (ligne des tétons). Vérifie à vide. Butées de sécurité juste au-dessus de ta poitrine.',
  pl: 'Pieds à plat, omoplates serrées et basses, petit cambré naturel.',
  arms: 'Mains un peu plus larges que les épaules : avant-bras verticaux en bas. Coudes à 45°. Barre au creux de la paume.',
  mv: ['Décroche en tournant les poignets.', 'Descends en 2 secondes jusqu’à frôler la poitrine.', 'Pousse en soufflant, sans verrouiller.', 'Raccroche en tournant les poignets.'],
  sense: 'Tu dois sentir la poitrine.',
  wrong: [['Épaules', 'barre sur le haut de la poitrine ou coudes à 90°', 'déplace le banc, coudes à 45°'], ['Poignets', 'barre au bout des doigts', 'barre au creux de la paume']]
});
F('Élévations latérales machine', {
  mu: 'Le milieu de l’épaule, avec une tension constante sur tout le mouvement.',
  r: 'Siège réglé pour que tes épaules soient à la hauteur de l’axe de rotation des bras de la machine (le boulon ou la marque près des coussins). Coussins contre l’extérieur des bras, juste au-dessus des coudes.',
  pl: 'Assis, poitrine contre le dossier (ou dos selon la machine), pieds à plat, épaules basses.',
  arms: 'Coudes un peu pliés. Pousse avec les coudes (pas avec les mains) vers l’extérieur et le haut. Les mains restent détendues sur les poignées.',
  mv: ['Monte les coudes jusqu’à l’horizontale.', 'Pause d’une demi-seconde.', 'Redescends en 2-3 secondes sans laisser les plaques se poser.'],
  sense: 'Tu dois sentir le côté des épaules brûler.',
  wrong: [['Trapèzes', 'épaules qui montent', 'épaules basses, allège'], ['Épaule qui pince', 'siège mal réglé (axe trop haut ou trop bas)', 'épaule à hauteur de l’axe']]
});
F('Dips assistés', {
  mu: 'Le bas des pectoraux et les triceps, avec l’avant des épaules.',
  r: 'Choisis l’assistance (plus de poids = plus d’aide). Genoux ou pieds sur la plateforme.',
  pl: 'Mains sur les barres, bras tendus, épaules basses (loin des oreilles), buste légèrement penché en avant (10-20°).',
  arms: 'Coudes qui reculent près du corps (pas écartés sur les côtés). Descends jusqu’à ce que les bras soient parallèles au sol (coudes à 90°), pas plus bas au début.',
  mv: ['Descends en 2-3 secondes.', 'Arrête quand les bras sont à l’horizontale.', 'Pousse en soufflant jusqu’aux bras tendus.'],
  sense: 'Tu dois sentir le bas de la poitrine et l’arrière des bras.',
  wrong: [['Devant de l’épaule (douleur)', 'descente trop profonde ou épaules qui montent', 'arrête à 90°, épaules basses'], ['Coudes', 'coudes écartés', 'coudes vers l’arrière']]
});
F('Dips machine', {
  mu: 'Les triceps et le bas des pectoraux.',
  r: 'Siège réglé pour que les poignées soient à hauteur des côtes au départ (coudes pliés à 90°).',
  pl: 'Assis, dos contre le dossier, pieds à plat, épaules basses.',
  arms: 'Coudes près du corps, qui pointent vers l’arrière. Poignets droits.',
  mv: ['Pousse vers le bas en soufflant jusqu’aux bras tendus.', 'Serre une demi-seconde.', 'Remonte en 2 secondes jusqu’à 90°.'],
  sense: 'Tu dois sentir l’arrière des bras.',
  wrong: [['Épaules', 'épaules qui montent', 'épaules basses, siège plus haut']]
});

/* =================== JAMBES (entretien) =================== */
F('Presse à cuisses', {
  mu: 'Les quadriceps (devant de la cuisse) et les fessiers, avec les ischios.',
  r: 'Dossier réglé à environ 45°. Sécurités à hauteur de ta descente la plus basse.',
  pl: 'Bas du dos et fesses collés au dossier du début à la fin. Pieds à plat au milieu de la plateforme, largeur de hanches, pointes légèrement vers l’extérieur.',
  arms: 'Mains sur les poignées sur les côtés, sans pousser dessus.',
  mv: ['Débloque les sécurités.', 'Descends en 2-3 secondes jusqu’à ce que les genoux soient à 90° ou un peu plus, sans que les fesses décollent.', 'Pousse avec tout le pied (talons compris).', 'Ne verrouille pas les genoux en haut.'],
  sense: 'Tu dois sentir le devant des cuisses et les fessiers.',
  wrong: [['Bas du dos', 'tu descends trop bas, les fesses s’enroulent', 'arrête plus haut, fesses collées'], ['Genoux', 'genoux qui rentrent vers l’intérieur', 'genoux dans l’axe des pieds']]
});
F('Hack squat', {
  mu: 'Les quadriceps surtout, avec les fessiers.',
  r: 'Épaulières réglées pour que tes épaules soient bien calées. Sécurités réglées.',
  pl: 'Dos plaqué au dossier, pieds largeur de hanches au milieu de la plateforme.',
  arms: 'Mains sur les poignées, coudes détendus.',
  mv: ['Descends en 2-3 secondes jusqu’à cuisses parallèles ou un peu plus bas.', 'Pousse avec tout le pied.', 'Ne verrouille pas en haut.'],
  sense: 'Tu dois sentir le devant des cuisses.',
  wrong: [['Genoux', 'genoux qui rentrent ou talons qui décollent', 'genoux dans l’axe, pieds un peu plus haut sur la plateforme'], ['Bas du dos', 'bassin qui s’enroule en bas', 'descends moins bas']]
});
F('Soulevé de terre roumain barre', {
  mu: 'Les ischio-jambiers (arrière des cuisses) et les fessiers, avec le bas du dos qui tient la position.',
  r: 'Barre prise sur un rack à hauteur du haut des cuisses (pas au sol).',
  pl: 'Pieds largeur de hanches, genoux légèrement pliés (15-20°) et fixes. Dos plat, poitrine sortie, regard vers le sol à 2 m.',
  arms: 'Mains juste à l’extérieur des cuisses, bras tendus et détendus : ce sont des crochets. La barre frôle les cuisses tout le long.',
  mv: ['Pousse les fesses vers l’arrière comme pour fermer une porte avec les fesses.', 'La barre descend le long des cuisses jusqu’à mi-tibias ou dès que tu sens l’arrière des cuisses très étiré.', 'Remonte en poussant les hanches vers l’avant.', 'Ne te penche pas en arrière en haut.'],
  sense: 'Tu dois sentir l’arrière des cuisses s’étirer fort en bas.',
  wrong: [['Bas du dos', 'dos qui s’arrondit ou barre loin des jambes', 'dos plat, barre collée aux cuisses, descends moins bas'], ['Genoux', 'genoux qui plient (ça devient un squat)', 'genoux fixes, pense fesses vers l’arrière']]
});
F('Leg curl assis', {
  mu: 'Les ischio-jambiers, en position étirée (hanches pliées) : la meilleure version du leg curl.',
  r: 'Dossier réglé pour que tes genoux soient alignés avec l’axe de rotation de la machine (le gros boulon sur le côté). Boudin du bas juste au-dessus des talons (sur les tendons d’Achille). Boudin du haut bien serré sur les cuisses, juste au-dessus des genoux.',
  pl: 'Dos collé au dossier, mains sur les poignées.',
  arms: 'Mains sur les poignées, sans tirer.',
  mv: ['Plie les genoux en ramenant les talons sous le siège.', 'Pause d’une seconde.', 'Remonte en 2-3 secondes jusqu’aux jambes presque tendues.'],
  sense: 'Tu dois sentir l’arrière des cuisses.',
  wrong: [['Genoux', 'genoux mal alignés avec l’axe', 'règle le dossier'], ['Mollets (crampes)', 'pieds tendus', 'ramène les orteils vers toi']]
});
F('Leg extension', {
  mu: 'Les quadriceps (devant de la cuisse).',
  r: 'Dossier réglé pour que le genou soit aligné avec l’axe de rotation de la machine (le boulon sur le côté). Boudin juste au-dessus des chevilles, là où le pied se plie.',
  pl: 'Dos collé au dossier, mains sur les poignées, fesses bien au fond du siège.',
  arms: 'Mains sur les poignées pour rester assis.',
  mv: ['Tends les jambes en soufflant.', 'Serre une seconde en haut.', 'Redescends en 2-3 secondes.'],
  sense: 'Tu dois sentir le devant des cuisses brûler.',
  wrong: [['Genou (douleur)', 'genou pas aligné avec l’axe ou boudin trop bas', 'règle le dossier et le boudin']]
});
F('Soulevé de terre roumain haltères', {
  mu: 'Les ischio-jambiers (arrière des cuisses) et les fessiers. Le bas du dos travaille seulement pour rester plat.',
  r: 'Deux haltères. Commence plus léger qu’à la barre : il faut les contrôler.',
  pl: 'Debout, pieds largeur de hanches, genoux légèrement pliés (15-20°) et fixes du début à la fin. Dos plat, poitrine sortie, épaules en arrière. Regard vers le sol, 2 m devant toi.',
  arms: 'Haltères devant les cuisses, paumes vers toi, bras tendus et détendus (ce sont des crochets, ils ne tirent pas). Les haltères frôlent les cuisses puis les tibias pendant toute la descente.',
  mv: ['Pousse les fesses vers l’arrière comme pour fermer une porte avec elles.', 'Le buste se penche, les haltères glissent le long des jambes.', 'Arrête à mi-tibias, ou dès que l’arrière des cuisses est bien étiré et avant que le dos s’arrondisse.', 'Remonte en poussant les hanches vers l’avant et en serrant les fesses.', 'En haut, reste droit : ne te penche pas en arrière.'],
  sense: 'Tu dois sentir l’arrière des cuisses s’étirer fort en bas, puis les fessiers en remontant.',
  wrong: [['Bas du dos', 'dos qui s’arrondit ou haltères loin des jambes', 'descends moins bas, haltères collés aux jambes, allège'], ['Genoux ou devant des cuisses', 'genoux qui plient de plus en plus (ça devient un squat)', 'genoux fixes, pense fesses vers l’arrière'], ['Avant-bras', 'prise qui lâche', 'serre fort les haltères ; ce n’est pas grave si les avant-bras brûlent']]
});
F('Leg curl allongé', {
  mu: 'Les ischio-jambiers (arrière des cuisses), en position moins étirée que le leg curl assis.',
  r: 'Allongé, tes genoux dépassent juste du bord du banc et sont en face de l’axe de rotation de la machine (le gros boulon sur le côté). Boudin réglé juste au-dessus des talons, sur les tendons d’Achille (pas sur les mollets).',
  pl: 'Allongé sur le ventre, hanches et bassin collés au banc du début à la fin. Mains sur les poignées devant toi, tête posée.',
  arms: 'Mains sur les poignées pour rester calé, sans tirer.',
  mv: ['Ramène les talons vers les fesses en soufflant.', 'Pause d’une seconde en haut.', 'Redescends en 2-3 secondes jusqu’aux jambes presque tendues (sans laisser la charge se poser).'],
  sense: 'Tu dois sentir l’arrière des cuisses, au milieu et près des genoux.',
  wrong: [['Bas du dos', 'tes hanches décollent du banc pour aider', 'hanches collées, allège'], ['Mollets (crampe)', 'pieds tendus comme une danseuse', 'ramène les orteils vers les tibias'], ['Genoux', 'genoux pas en face de l’axe', 'avance ou recule sur le banc']]
});
F('Leg extension unilatéral', {
  mu: 'Les quadriceps (devant de la cuisse), une jambe à la fois : utile si une jambe est plus faible.',
  r: 'Même réglage que le leg extension : dossier réglé pour que le genou soit en face de l’axe de rotation (le boulon sur le côté), boudin juste au-dessus de la cheville, là où le pied se plie.',
  pl: 'Dos collé au dossier, fesses au fond du siège, mains sur les poignées. La jambe qui ne travaille pas reste pliée sous le siège.',
  arms: 'Mains sur les poignées pour rester assis (surtout en fin de série).',
  mv: ['Tends la jambe en soufflant, jusqu’à presque verrouiller.', 'Serre le devant de la cuisse une seconde.', 'Redescends en 2-3 secondes jusqu’au genou plié à 90° ou un peu plus.', 'Fais toutes les reps d’une jambe, puis l’autre.'],
  sense: 'Tu dois sentir le devant de la cuisse brûler, surtout au-dessus du genou.',
  wrong: [['Genou (douleur devant)', 'genou pas aligné avec l’axe ou descente trop rapide', 'règle le dossier, descente lente'], ['Hanche', 'tu te soulèves du siège', 'tiens les poignées, allège']]
});
F('Mollets à la presse (pause en bas)', {
  mu: 'Les mollets (jumeaux et soléaire). La pause en bas, mollet étiré, fait plus progresser.',
  r: 'Presse à cuisses. Dossier comme pour la presse. Laisse les sécurités en place : jambes tendues, elles ne doivent pas gêner.',
  pl: 'Bas du dos collé. La plante des pieds (la partie sous les orteils) sur le bas de la plateforme, talons dans le vide, pieds largeur de hanches, pointes droites.',
  arms: 'Mains sur les poignées.',
  mv: ['Jambes tendues, genoux souples (pas verrouillés, et ils ne plient pas pendant la série).', 'Laisse descendre la plateforme vers toi : les talons vont le plus loin possible, pause de 2 secondes en bas.', 'Pousse sur la plante des pieds le plus loin possible (sur les pointes).', 'Pause d’une seconde en haut, redescends en 2 secondes.'],
  sense: 'Tu dois sentir le mollet très étiré en bas et brûler en haut.',
  wrong: [['Pieds qui glissent', 'seuls les orteils sont sur la plateforme', 'toute la plante des pieds sur le bord'], ['Genoux', 'tu plies les genoux pour aider', 'jambes tendues, allège'], ['Tendon d’Achille', 'rebond en bas', 'pause de 2 secondes, sans rebond']]
});
F('Mollets debout machine', {
  mu: 'Les mollets, surtout les jumeaux (la partie visible en haut du mollet), travaillés jambes tendues.',
  r: 'Épaulières réglées pour que tu doives te mettre sur la pointe des pieds pour décoller la charge, jambes tendues.',
  pl: 'Plante des pieds sur le bord de la marche, talons dans le vide, pieds largeur de hanches, pointes droites. Corps droit, abdos serrés.',
  arms: 'Mains sur les poignées des épaulières.',
  mv: ['Descends les talons le plus bas possible, pause de 2 secondes.', 'Monte sur les pointes le plus haut possible.', 'Pause d’une seconde, redescends en 2 secondes.'],
  sense: 'Tu dois sentir le mollet étiré en bas et contracté en haut.',
  wrong: [['Genoux', 'tu plies les genoux pour rebondir', 'jambes tendues, genoux souples'], ['Bas du dos', 'charge trop lourde qui écrase', 'allège, abdos serrés']]
});
F('Crunch poulie', {
  mu: 'Les abdominaux (le grand droit, les « tablettes »), avec une charge qu’on peut augmenter.',
  r: 'Poulie tout en haut, corde.',
  pl: 'À genoux face à la machine, à 50 cm. Corde tenue de chaque côté de la tête, mains près des oreilles. Fesses au-dessus des talons, un peu en arrière.',
  arms: 'Mains collées à la tête, coudes pointés vers le sol : les bras ne bougent pas, ils servent juste de crochets.',
  mv: ['Enroule le dos vers le bas, comme pour rapprocher le sternum du bassin. Les coudes vont vers le milieu des cuisses.', 'Souffle fort en contractant, pause d’une seconde.', 'Remonte lentement en déroulant le dos, sans laisser la charge te tirer.'],
  sense: 'Tu dois sentir le ventre se contracter et brûler, du nombril au sternum.',
  wrong: [['Bas du dos ou hanches', 'tu t’assois sur les talons (ce sont les hanches qui bougent)', 'hanches fixes, seul le dos s’enroule'], ['Bras', 'tu tires avec les bras', 'mains collées à la tête'], ['Cou', 'tu tires la tête vers le bas', 'regarde tes cuisses, menton légèrement rentré']]
});
F('Relevés de jambes chaise romaine', {
  mu: 'Les abdominaux, surtout la partie basse, avec les muscles qui plient les hanches.',
  r: 'Chaise romaine (dossier vertical avec appuis pour les avant-bras).',
  pl: 'Avant-bras à plat sur les appuis, mains sur les poignées, dos collé au dossier, épaules basses (loin des oreilles). Jambes pendantes.',
  arms: 'Avant-bras à plat, coudes sous les épaules. Pousse dans les appuis pour ne pas t’affaisser.',
  mv: ['Monte les genoux vers la poitrine.', 'En haut, enroule le bassin vers le haut : le bas du dos se décolle un peu du dossier. C’est ça qui fait travailler les abdos.', 'Pause d’une demi-seconde.', 'Redescends en 2-3 secondes sans balancer.', 'Quand c’est facile (15 reps) : jambes tendues ou petit haltère entre les pieds.'],
  sense: 'Tu dois sentir le bas du ventre, sous le nombril.',
  wrong: [['Haut des cuisses ou hanches', 'tu montes juste les genoux sans enrouler le bassin', 'enroule le bassin en haut'], ['Bas du dos', 'tu balances les jambes', 'descente lente, pause en bas'], ['Épaules', 'tu t’affaisses entre les appuis', 'pousse dans les appuis, épaules basses']]
});

/* =================== ALTERNATIVES : pectoraux, épaules, triceps =================== */
F('Développé couché prise neutre haltères', {
  mu: 'Les pectoraux et les triceps, avec l’avant des épaules. La prise neutre ménage les épaules.',
  r: 'Banc plat. Haltères posés sur les cuisses, allonge-toi en les ramenant avec les genoux.',
  pl: 'Pieds à plat, omoplates serrées et basses, petit cambré naturel, tête sur le banc.',
  arms: 'Paumes face à face du début à la fin. Coudes près du corps, à 30-45°, toujours sous les poignets (avant-bras verticaux). En bas, les haltères frôlent les côtés de la poitrine, au niveau des tétons.',
  mv: ['Descends en 2 secondes le long du corps.', 'Arrête à l’étirement des pecs.', 'Pousse vers le haut en soufflant, sans cogner les haltères.'],
  sense: 'Tu dois sentir la poitrine et l’arrière des bras.',
  wrong: [['Devant de l’épaule', 'coudes qui s’écartent', 'coudes près du corps, c’est l’intérêt de cette prise'], ['Poignets', 'haltères qui basculent', 'serre les poignées, poignets droits']]
});
F('Pompes lestées', {
  mu: 'Les pectoraux, les triceps et l’avant des épaules, avec les abdos qui gainent.',
  r: 'Sans lest au début. Ensuite : un disque posé sur le haut du dos (entre les omoplates, demande de l’aide) ou un gilet lesté.',
  pl: 'Mains au sol un peu plus larges que les épaules, doigts vers l’avant, sous la ligne des épaules. Corps droit de la tête aux talons : fesses et abdos serrés. Regard vers le sol, un peu devant les mains.',
  arms: 'Coudes à 45° du corps (une flèche, pas un T). En bas, les avant-bras sont verticaux et les coudes un peu derrière les mains.',
  mv: ['Descends en 2 secondes jusqu’à ce que la poitrine frôle le sol.', 'Pousse le sol en soufflant jusqu’aux bras tendus.', 'Le corps monte d’un bloc.'],
  sense: 'Tu dois sentir la poitrine et l’arrière des bras.',
  wrong: [['Bas du dos', 'bassin qui s’affaisse', 'serre fesses et abdos'], ['Poignets', 'mains trop en avant', 'mains sous les épaules, ou poignées de pompes'], ['Devant de l’épaule', 'coudes à 90°', 'coudes à 45°']]
});
F('Développé incliné barre', {
  mu: 'Le haut des pectoraux et l’avant des épaules, avec les triceps.',
  r: 'Banc incliné à 30° (le plus bas des crans inclinés si possible). Barre au-dessus des yeux quand tu es allongé. Sécurités ou partenaire.',
  pl: 'Fesses au fond du siège, pieds à plat, omoplates serrées et basses, petit cambré.',
  arms: 'Mains un peu plus larges que les épaules : avant-bras verticaux en bas. Coudes à 45-60°. La barre descend sur le haut de la poitrine, sous les clavicules. Barre au creux de la paume, poignets droits.',
  mv: ['Décroche bras tendus.', 'Descends en 2 secondes jusqu’à frôler le haut de la poitrine.', 'Pousse en soufflant, la barre remonte au-dessus du menton.'],
  sense: 'Tu dois sentir le haut des pecs, sous la clavicule.',
  wrong: [['Surtout les épaules', 'banc trop redressé', 'baisse à 30°'], ['Cou ou gorge', 'barre qui descend trop haut', 'vise sous les clavicules']]
});
F('Machine développé incliné', {
  mu: 'Le haut des pectoraux et l’avant des épaules, avec les triceps, en sécurité.',
  r: 'Siège réglé pour que les poignées soient au niveau du haut de la poitrine (sous les clavicules) au départ.',
  pl: 'Dos et tête collés, pieds à plat, omoplates serrées.',
  arms: 'Coudes à 45-60°, sous les poignées. Poignets droits.',
  mv: ['Pousse vers le haut et l’avant en soufflant, sans verrouiller.', 'Reviens en 2 secondes jusqu’à l’étirement.'],
  sense: 'Tu dois sentir le haut de la poitrine.',
  wrong: [['Épaules', 'siège trop bas (poignées au niveau du cou)', 'remonte le siège']]
});
F('Développé incliné poulie', {
  mu: 'Le haut des pectoraux, avec une tension constante grâce aux câbles.',
  r: 'Deux poulies basses, poignées simples. Banc incliné à 30° placé au milieu, entre les poulies.',
  pl: 'Allongé, omoplates serrées, pieds à plat.',
  arms: 'Coudes à 45-60°, avant-bras dans l’axe des câbles. Les mains se rejoignent au-dessus du haut de la poitrine.',
  mv: ['Pousse vers le haut en rapprochant les mains.', 'Serre une demi-seconde.', 'Redescends en 2-3 secondes jusqu’à l’étirement.'],
  sense: 'Tu dois sentir le haut de la poitrine.',
  wrong: [['Épaules', 'coudes trop écartés', 'coudes à 45-60°']]
});
F('Développé militaire Smith', {
  mu: 'L’avant et le milieu des épaules, avec les triceps.',
  r: 'Banc à dossier presque droit (80°) placé pour que la barre descende juste devant le visage, au niveau du menton.',
  pl: 'Dos collé au dossier, pieds à plat, abdos serrés.',
  arms: 'Mains un peu plus larges que les épaules. Coudes sous la barre, un peu devant le corps. Avant-bras verticaux.',
  mv: ['Pousse la barre vers le haut en soufflant.', 'Redescends en 2 secondes jusqu’au menton.'],
  sense: 'Tu dois sentir le dessus des épaules.',
  wrong: [['Bas du dos', 'tu te cambres', 'abdos serrés, allège'], ['Épaules qui pincent', 'barre derrière la tête', 'toujours devant']]
});
F('Développé militaire barre debout', {
  mu: 'Les épaules et les triceps, avec tout le corps qui gaine (abdos, fessiers).',
  r: 'Barre dans le rack à hauteur du haut de la poitrine.',
  pl: 'Debout, pieds largeur de hanches, fesses et abdos serrés. Barre posée sur le haut de la poitrine.',
  arms: 'Mains juste plus larges que les épaules, avant-bras verticaux, coudes un peu devant la barre.',
  mv: ['Pousse la barre droit vers le haut ; recule un peu la tête pour la laisser passer.', 'Quand elle passe le front, avance la tête sous la barre.', 'Redescends en 2 secondes.'],
  sense: 'Tu dois sentir les épaules et les triceps.',
  wrong: [['Bas du dos', 'tu te cambres en arrière', 'serre fesses et abdos, allège']]
});
F('Développé Arnold', {
  mu: 'L’avant et le milieu des épaules, avec les triceps. La rotation allonge le mouvement.',
  r: 'Banc à dossier presque droit (80°).',
  pl: 'Assis, dos collé, pieds à plat.',
  arms: 'Départ : haltères devant le visage, paumes vers toi, coudes devant. En montant, ouvre les coudes sur les côtés et tourne les paumes vers l’avant. En haut, paumes vers l’avant.',
  mv: ['Monte en tournant les poignets.', 'Bras presque tendus en haut.', 'Redescends en faisant la rotation inverse, en 2 secondes.'],
  sense: 'Tu dois sentir le devant et le côté des épaules.',
  wrong: [['Épaule qui pince', 'trop lourd', 'allège : c’est un exercice de précision']]
});
F('Développé épaules poulie', {
  mu: 'Les épaules, avec une tension constante.',
  r: 'Deux poulies basses, poignées simples. Banc droit entre les poulies.',
  pl: 'Assis, dos droit, pieds à plat.',
  arms: 'Coudes un peu devant le corps, sous les poignets. Mains à hauteur des oreilles au départ.',
  mv: ['Pousse vers le haut en soufflant.', 'Redescends en 2 secondes.'],
  sense: 'Tu dois sentir les épaules.',
  wrong: [['Bas du dos', 'tu te cambres', 'abdos serrés']]
});
F('Élévations latérales assis', {
  mu: 'Le milieu de l’épaule. Assis, tu ne peux pas tricher avec les jambes.',
  r: 'Au bout d’un banc, haltères légers.',
  pl: 'Assis, buste droit ou très légèrement penché en avant, pieds à plat.',
  arms: 'Coudes légèrement pliés et bloqués, un peu devant le corps (20-30°). Le coude mène le mouvement et reste au niveau de la main ou au-dessus.',
  mv: ['Monte jusqu’à l’horizontale.', 'Pause d’une demi-seconde.', 'Redescends en 2-3 secondes.'],
  sense: 'Tu dois sentir le côté de l’épaule.',
  wrong: [['Trapèzes', 'épaules qui montent', 'épaules basses, allège']]
});
F('Élévations latérales penché sur banc', {
  mu: 'Le milieu de l’épaule, travaillé en position étirée.',
  r: 'Banc incliné à 30-45°, un haltère.',
  pl: 'Allongé sur le côté contre le dossier, ou debout de côté, buste penché, une main sur le banc.',
  arms: 'Coude légèrement plié et bloqué. Le bras monte jusqu’à être vertical (ou à 90° du buste).',
  mv: ['Départ : haltère devant les cuisses, épaule étirée.', 'Monte en arc de cercle.', 'Redescends en 2-3 secondes.'],
  sense: 'Tu dois sentir le côté de l’épaule, étiré en bas.',
  wrong: [['Trapèzes', 'tu montes trop haut', 'arrête quand le bras est perpendiculaire au buste']]
});
F('Rowing menton poulie', {
  mu: 'Le milieu des épaules et les trapèzes.',
  r: 'Poulie basse, barre droite ou corde.',
  pl: 'Debout, pieds largeur de hanches, à 30 cm de la machine.',
  arms: 'Prise large (au moins largeur d’épaules, plus large que la barre classique). Les coudes mènent et montent sur les côtés jusqu’à hauteur d’épaule, pas plus haut. Les coudes restent au-dessus des poignets.',
  mv: ['Tire vers le haut en montant les coudes.', 'Arrête quand les coudes sont à hauteur d’épaule.', 'Redescends en 2 secondes.'],
  sense: 'Tu dois sentir le haut et le côté des épaules.',
  wrong: [['Épaule qui pince à l’avant', 'prise trop serrée ou coudes trop hauts', 'prise large, coudes à l’horizontale maximum']]
});
F('Écarté haltères', {
  mu: 'Les pectoraux, en position étirée.',
  r: 'Banc plat, haltères légers.',
  pl: 'Allongé, omoplates serrées, pieds à plat.',
  arms: 'Coudes légèrement pliés (20-30°) et bloqués. Paumes face à face. Les bras s’ouvrent en arc de cercle, coudes un peu plus bas que les épaules en bas.',
  mv: ['Ouvre les bras en 2-3 secondes jusqu’à l’étirement des pecs.', 'Referme en arc de cercle au-dessus de la poitrine.'],
  sense: 'Tu dois sentir la poitrine s’étirer.',
  wrong: [['Devant de l’épaule', 'descente trop basse', 'arrête quand les coudes sont au niveau du banc'], ['Triceps', 'tu plies et tends les bras', 'angle de coude fixe']]
});
F('Écarté poulie basse vers le haut', {
  mu: 'Le haut des pectoraux.',
  r: 'Deux poulies tout en bas, poignées simples.',
  pl: 'Debout entre les poulies, un pas en avant, buste droit.',
  arms: 'Coudes légèrement pliés et bloqués. Les mains partent près des hanches, paumes vers l’avant, et montent en arc de cercle jusqu’à la hauteur du menton.',
  mv: ['Monte les mains vers le haut et le centre.', 'Serre une demi-seconde.', 'Redescends en 2-3 secondes.'],
  sense: 'Tu dois sentir le haut de la poitrine.',
  wrong: [['Épaules', 'tu lèves les bras au-dessus de la tête', 'arrête au niveau du menton']]
});
F('Écarté incliné haltères', {
  mu: 'Le haut des pectoraux, en position étirée.',
  r: 'Banc incliné à 30°, haltères légers.',
  pl: 'Omoplates serrées, pieds à plat.',
  arms: 'Coudes légèrement pliés et bloqués, paumes face à face.',
  mv: ['Ouvre les bras en arc jusqu’à l’étirement.', 'Referme au-dessus du haut de la poitrine.'],
  sense: 'Tu dois sentir le haut de la poitrine s’étirer.',
  wrong: [['Devant de l’épaule', 'descente trop basse', 'arrête à l’étirement confortable']]
});
F('Pompes pieds surélevés', {
  mu: 'Le haut des pectoraux et les épaules, avec les triceps.',
  r: 'Pieds sur un banc (30-50 cm de haut).',
  pl: 'Mains au sol un peu plus larges que les épaules, corps droit et gainé.',
  arms: 'Coudes à 45°, avant-bras verticaux en bas.',
  mv: ['Descends jusqu’à frôler le sol avec le haut de la poitrine.', 'Pousse en soufflant.'],
  sense: 'Tu dois sentir le haut de la poitrine et les épaules.',
  wrong: [['Bas du dos', 'bassin qui tombe', 'serre fesses et abdos']]
});
F('Pompes piquées', {
  mu: 'Les épaules et les triceps (comme un développé militaire au poids du corps).',
  r: 'Au sol, ou pieds sur un banc pour plus de difficulté.',
  pl: 'Fesses hautes : le corps forme un V à l’envers. Mains un peu plus larges que les épaules.',
  arms: 'Coudes vers l’arrière, à 45°, pas écartés.',
  mv: ['Descends la tête vers le sol, devant les mains (triangle tête-mains).', 'Pousse pour remonter.'],
  sense: 'Tu dois sentir le dessus des épaules.',
  wrong: [['Cou', 'tête qui tombe entre les mains', 'tête devant les mains']]
});
F('Dips aux barres parallèles', {
  mu: 'Le bas des pectoraux et les triceps, avec l’avant des épaules.',
  r: 'Barres parallèles (largeur des épaules environ).',
  pl: 'Bras tendus, épaules basses. Buste penché en avant (20-30°) pour les pecs, plus droit pour les triceps.',
  arms: 'Coudes qui reculent près du corps. Descends jusqu’aux bras à l’horizontale.',
  mv: ['Descends en 2-3 secondes.', 'Arrête à 90° au coude.', 'Pousse en soufflant.'],
  sense: 'Tu dois sentir le bas de la poitrine et les triceps.',
  wrong: [['Devant de l’épaule', 'trop bas ou épaules qui montent', 'arrête à 90°, épaules basses']]
});
F('Pompes serrées', {
  mu: 'Les triceps, avec le centre des pectoraux.',
  r: 'Au sol (sur les genoux si c’est trop dur).',
  pl: 'Mains largeur d’épaules ou un peu moins, sous les épaules. Corps gainé.',
  arms: 'Coudes collés au corps, ils reculent le long des côtes.',
  mv: ['Descends jusqu’à frôler le sol.', 'Pousse en soufflant.'],
  sense: 'Tu dois sentir l’arrière des bras.',
  wrong: [['Poignets', 'mains trop serrées (en diamant)', 'mains largeur d’épaules']]
});
F('Extension nuque barre EZ', {
  mu: 'Les triceps, surtout le long chef, très étirés.',
  r: 'Banc à dossier droit, barre EZ.',
  pl: 'Assis, dos collé, abdos serrés.',
  arms: 'Mains serrées sur les parties inclinées. Coudes pointés vers le plafond, largeur d’épaules, près de la tête. Seuls les avant-bras bougent.',
  mv: ['Descends la barre derrière la tête en 2-3 secondes.', 'Remonte jusqu’aux bras tendus.'],
  sense: 'Tu dois sentir l’arrière du bras très étiré.',
  wrong: [['Coudes', 'coudes qui s’écartent', 'serre-les, allège'], ['Bas du dos', 'tu te cambres', 'dos collé']]
});
F('Extension triceps allongé poulie', {
  mu: 'Les triceps, avec une tension constante.',
  r: 'Banc plat devant une poulie basse, barre EZ ou corde.',
  pl: 'Allongé, tête vers la poulie.',
  arms: 'Bras inclinés vers la tête (20-30°), coudes serrés et fixes. Seuls les avant-bras bougent.',
  mv: ['Tends les bras.', 'Reviens en 2-3 secondes jusqu’à l’étirement.'],
  sense: 'Tu dois sentir l’arrière du bras.',
  wrong: [['Coudes', 'coudes qui s’écartent', 'serre-les']]
});
F('Machine triceps', {
  mu: 'Les triceps.',
  r: 'Siège réglé pour que tes coudes soient en face de l’axe de rotation de la machine.',
  pl: 'Arrière des bras à plat sur le coussin, dos droit.',
  arms: 'Coudes fixes sur le coussin, largeur d’épaules.',
  mv: ['Tends les bras en soufflant.', 'Serre.', 'Reviens en 2 secondes.'],
  sense: 'Tu dois sentir l’arrière des bras.',
  wrong: [['Coude', 'coude pas en face de l’axe', 'règle le siège']]
});
F('Extension triceps barre en V', {
  mu: 'Les triceps.',
  r: 'Poulie haute, barre en V.',
  pl: 'Face à la machine, buste un peu penché.',
  arms: 'Coudes collés aux flancs, fixes. Poignets droits.',
  mv: ['Pousse vers le bas jusqu’aux bras tendus.', 'Remonte en 2 secondes.'],
  sense: 'Tu dois sentir l’arrière des bras.',
  wrong: [['Épaules', 'coudes qui avancent', 'coudes collés, allège']]
});
F('Extension triceps prise inversée', {
  mu: 'Les triceps, surtout le chef médial.',
  r: 'Poulie haute, barre droite.',
  pl: 'Face à la machine.',
  arms: 'Paumes vers le haut, mains largeur d’épaules. Coudes collés aux flancs.',
  mv: ['Pousse vers le bas.', 'Remonte en 2 secondes.'],
  sense: 'Tu dois sentir l’arrière du bras, près du coude.',
  wrong: [['Poignets', 'trop lourd', 'allège : cette prise est plus faible']]
});
F('Développé couché prise serrée', {
  mu: 'Les triceps, avec les pectoraux.',
  r: 'Banc plat, barre. Sécurités réglées.',
  pl: 'Comme le développé couché : omoplates serrées, pieds à plat.',
  arms: 'Mains largeur d’épaules (pas plus serré). Coudes près du corps (20-30°). La barre descend sur le bas de la poitrine.',
  mv: ['Descends en 2 secondes.', 'Pousse en soufflant.'],
  sense: 'Tu dois sentir l’arrière des bras.',
  wrong: [['Poignets', 'mains trop serrées', 'largeur d’épaules']]
});

/* =================== ALTERNATIVES : dos =================== */
F('Tirage vertical machine', {
  mu: 'Le grand dorsal, avec le milieu du dos et les biceps.',
  r: 'Siège et boudin réglés pour bloquer les cuisses ; tu attrapes les poignées bras tendus.',
  pl: 'Buste droit ou légèrement penché en arrière, poitrine sortie.',
  arms: 'Coudes qui descendent vers les flancs, un peu devant le corps. Avant-bras verticaux.',
  mv: ['Descends d’abord les épaules, puis tire jusqu’au haut de la poitrine.', 'Serre une demi-seconde.', 'Remonte en 2-3 secondes jusqu’à l’étirement.'],
  sense: 'Tu dois sentir les côtés du dos.',
  wrong: [['Biceps', 'tu tires avec les mains', 'pense coudes vers les poches']]
});
F('Tirage unilatéral poulie', {
  mu: 'Le grand dorsal, un côté à la fois, avec un grand étirement.',
  r: 'Poulie haute, poignée simple. À genoux ou assis sous la poulie.',
  pl: 'Buste droit, légèrement penché vers le côté qui travaille au départ.',
  arms: 'Le coude descend le long du flanc jusqu’à la hanche. Paume vers l’avant ou face à toi.',
  mv: ['Départ bras tendu, laisse l’épaule monter (étirement).', 'Tire le coude vers la hanche.', 'Remonte en 2-3 secondes.'],
  sense: 'Tu dois sentir le côté du dos, de l’aisselle à la taille.',
  wrong: [['Biceps', 'tu tires avec la main', 'pense coude vers la hanche']]
});
F('Tirage vertical supination', {
  mu: 'Le grand dorsal et les biceps (paumes vers toi).',
  r: 'Barre droite, boudin réglé sur les cuisses.',
  pl: 'Buste légèrement penché en arrière, poitrine sortie.',
  arms: 'Mains largeur d’épaules, paumes vers toi. Coudes qui descendent devant le corps, vers les hanches.',
  mv: ['Tire la barre vers le haut de la poitrine.', 'Remonte en 2-3 secondes.'],
  sense: 'Tu dois sentir le bas du dos (les côtés) et les biceps.',
  wrong: [['Coudes ou avant-bras', 'trop lourd', 'allège, mains largeur d’épaules']]
});
F('Tractions', {
  mu: 'Le grand dorsal et le milieu du dos, avec les biceps.',
  r: 'Barre fixe. Si tu fais moins de 5 reps, utilise la version assistée.',
  pl: 'Suspendu bras tendus, jambes croisées ou droites, abdos serrés.',
  arms: 'Mains un peu plus larges que les épaules. Les coudes descendent vers les flancs.',
  mv: ['Descends d’abord les épaules.', 'Tire la poitrine vers la barre, menton au-dessus.', 'Redescends en 2-3 secondes jusqu’aux bras tendus.'],
  sense: 'Tu dois sentir les côtés du dos.',
  wrong: [['Épaules', 'tu restes à moitié en bas', 'descends jusqu’aux bras tendus'], ['Bas du dos', 'tu balances', 'abdos serrés, mouvement lent']]
});
F('Rowing T-bar appuyé', {
  mu: 'Le milieu du dos et le grand dorsal, sans charger le bas du dos.',
  r: 'Coussin de poitrine réglé pour que tes bras soient tendus vers les poignées.',
  pl: 'Poitrine collée au coussin, pieds bien calés.',
  arms: 'Prise neutre : coudes près du corps. Prise large : coudes à 60-70°.',
  mv: ['Tire les coudes vers l’arrière.', 'Serre une seconde.', 'Redescends en 2-3 secondes.'],
  sense: 'Tu dois sentir le milieu du dos.',
  wrong: [['Biceps', 'tu tires avec les mains', 'pense coudes']]
});
F('Rowing machine unilatéral', {
  mu: 'Le milieu du dos et le grand dorsal, un côté à la fois.',
  r: 'Comme le rowing machine : poignées à hauteur du bas de la poitrine.',
  pl: 'Poitrine collée au coussin.',
  arms: 'Coude près du corps, qui recule dans l’axe de la poignée.',
  mv: ['Tire un coude vers l’arrière.', 'Serre une seconde.', 'Reviens en 2-3 secondes.'],
  sense: 'Tu dois sentir le côté du dos qui travaille.',
  wrong: [['Bas du dos', 'tu tournes le buste', 'poitrine collée']]
});
F('Rowing barre buste penché', {
  mu: 'Tout le dos, avec le bas du dos qui tient la position.',
  r: 'Barre au sol ou au rack.',
  pl: 'Pieds largeur de hanches, genoux pliés, buste penché à 45° ou plus, dos plat.',
  arms: 'Mains un peu plus larges que les épaules. Tire la barre vers le nombril, coudes à 45°.',
  mv: ['Tire la barre vers le ventre.', 'Serre une seconde.', 'Redescends en 2 secondes.'],
  sense: 'Tu dois sentir le milieu du dos.',
  wrong: [['Bas du dos', 'dos qui s’arrondit ou buste qui remonte', 'allège, dos plat'], ['Biceps', 'tu tires avec les mains', 'pense coudes']]
});
F('Rowing Smith', {
  mu: 'Le milieu du dos, avec la barre guidée.',
  r: 'Barre réglée à mi-cuisse.',
  pl: 'Buste penché à 45°, dos plat, genoux pliés.',
  arms: 'Mains un peu plus larges que les épaules, coudes à 45°.',
  mv: ['Tire la barre vers le ventre.', 'Redescends en 2 secondes.'],
  sense: 'Tu dois sentir le milieu du dos.',
  wrong: [['Bas du dos', 'dos rond', 'allège, dos plat']]
});
F('Pull-over poulie haute corde', {
  mu: 'Le grand dorsal, sans les biceps.',
  r: 'Poulie haute, corde.',
  pl: 'Face à la machine, un pas en arrière, buste penché en avant (30-45°), dos plat.',
  arms: 'Bras presque tendus, coudes légèrement pliés et bloqués. Les mains descendent en arc de cercle jusqu’aux cuisses.',
  mv: ['Descends la corde vers les cuisses en arc.', 'Serre une seconde.', 'Remonte en 2-3 secondes jusqu’à l’étirement.'],
  sense: 'Tu dois sentir les côtés du dos.',
  wrong: [['Triceps', 'tu plies et tends les coudes', 'angle de coude fixe']]
});
F('Pull-over haltère', {
  mu: 'Le grand dorsal et les pectoraux, en position étirée.',
  r: 'Banc plat, un haltère tenu à deux mains.',
  pl: 'Allongé en travers ou le long du banc, pieds au sol.',
  arms: 'Coudes légèrement pliés et bloqués. L’haltère passe au-dessus de la poitrine puis derrière la tête.',
  mv: ['Descends l’haltère derrière la tête en 2-3 secondes.', 'Ramène-le au-dessus de la poitrine.'],
  sense: 'Tu dois sentir l’étirement sous les aisselles.',
  wrong: [['Épaules', 'descente trop profonde', 'arrête à l’étirement confortable']]
});
F('Tirage bras tendus barre', {
  mu: 'Le grand dorsal, sans les biceps.',
  r: 'Poulie haute, barre droite.',
  pl: 'Face à la machine, buste penché à 30°, dos plat.',
  arms: 'Bras presque tendus, mains largeur d’épaules.',
  mv: ['Descends la barre en arc jusqu’aux cuisses.', 'Remonte en 2-3 secondes.'],
  sense: 'Tu dois sentir les côtés du dos.',
  wrong: [['Triceps', 'tu plies les coudes', 'coudes fixes']]
});
F('Oiseau poulie', {
  mu: 'L’arrière des épaules, avec une tension constante.',
  r: 'Deux poulies à hauteur d’épaule, sans poignée (tiens le câble) ou poignées simples. Câbles croisés.',
  pl: 'Debout entre les poulies, au centre.',
  arms: 'Bras presque tendus à hauteur d’épaule. Ouvre les bras sur les côtés.',
  mv: ['Ouvre les bras jusqu’à l’alignement avec le corps.', 'Reviens en 2 secondes.'],
  sense: 'Tu dois sentir l’arrière des épaules.',
  wrong: [['Trapèzes', 'épaules qui montent', 'épaules basses']]
});
F('Oiseau allongé sur banc incliné', {
  mu: 'L’arrière des épaules, sans tricher avec le buste.',
  r: 'Banc incliné à 30-45°, haltères légers.',
  pl: 'Allongé sur le ventre, poitrine sur le dossier.',
  arms: 'Coudes légèrement pliés et bloqués. Ouvre les bras sur les côtés, perpendiculaires au buste.',
  mv: ['Monte jusqu’à l’alignement avec le dos.', 'Pause.', 'Redescends en 2 secondes.'],
  sense: 'Tu dois sentir l’arrière des épaules.',
  wrong: [['Trapèzes', 'tu serres les omoplates', 'pense « bras qui s’écartent »']]
});
F('Rowing inversé', {
  mu: 'Le milieu du dos et l’arrière des épaules, au poids du corps.',
  r: 'Barre de Smith ou du rack à hauteur de taille.',
  pl: 'Sous la barre, corps droit et gainé, talons au sol.',
  arms: 'Mains un peu plus larges que les épaules. Coudes à 45°.',
  mv: ['Tire la poitrine vers la barre.', 'Redescends en 2 secondes.'],
  sense: 'Tu dois sentir le milieu du dos.',
  wrong: [['Bas du dos', 'bassin qui tombe', 'serre fesses et abdos']]
});
F('Pull-over barre EZ', {
  mu: 'Le grand dorsal et les pectoraux, en position étirée.',
  r: 'Banc plat, barre EZ légère.',
  pl: 'Allongé, pieds au sol.',
  arms: 'Mains largeur d’épaules, coudes légèrement pliés et bloqués.',
  mv: ['Descends la barre derrière la tête en 2-3 secondes.', 'Ramène-la au-dessus de la poitrine.'],
  sense: 'Tu dois sentir l’étirement sous les aisselles.',
  wrong: [['Coudes', 'tu plies les coudes', 'angle fixe']]
});

/* =================== ALTERNATIVES : biceps =================== */
F('Curl barre EZ', {
  mu: 'Les biceps, avec le brachial.',
  r: 'Barre EZ (plus douce pour les poignets que la barre droite).',
  pl: 'Debout, pieds largeur de hanches, buste droit.',
  arms: 'Mains largeur d’épaules sur les parties inclinées. Coudes collés aux flancs, fixes.',
  mv: ['Monte la barre en soufflant.', 'Serre une demi-seconde.', 'Redescends en 2-3 secondes.'],
  sense: 'Tu dois sentir les biceps.',
  wrong: [['Bas du dos', 'tu balances', 'allège'], ['Épaules', 'coudes qui avancent', 'coudes collés']]
});
F('Curl barre droite', {
  mu: 'Les biceps.',
  r: 'Barre droite.',
  pl: 'Debout, buste droit.',
  arms: 'Mains largeur d’épaules, paumes vers l’avant. Coudes collés aux flancs.',
  mv: ['Monte en soufflant.', 'Redescends en 2-3 secondes.'],
  sense: 'Tu dois sentir les biceps.',
  wrong: [['Poignets', 'la barre droite tord les poignets', 'passe à la barre EZ']]
});
F('Curl poulie basse', {
  mu: 'Les biceps, avec une tension constante.',
  r: 'Poulie basse, barre droite ou EZ.',
  pl: 'Face à la machine, à 30 cm, buste droit.',
  arms: 'Coudes collés aux flancs, fixes.',
  mv: ['Monte la barre vers la poitrine.', 'Serre.', 'Redescends en 2-3 secondes.'],
  sense: 'Tu dois sentir les biceps.',
  wrong: [['Bas du dos', 'tu te penches en arrière', 'allège']]
});
F('Curl pupitre barre EZ', {
  mu: 'Les biceps, en position étirée.',
  r: 'Pupitre réglé pour que tes aisselles soient calées en haut du coussin.',
  pl: 'Assis, arrière des bras à plat sur le pupitre.',
  arms: 'Mains largeur d’épaules sur la barre EZ, coudes fixes sur le coussin.',
  mv: ['Monte en soufflant.', 'Redescends en 3 secondes sans verrouiller en bas.'],
  sense: 'Tu dois sentir le biceps, surtout en bas.',
  wrong: [['Coude', 'descente trop rapide', 'descente lente']]
});
F('Curl concentré', {
  mu: 'Les biceps, un bras à la fois.',
  r: 'Assis au bout d’un banc, un haltère.',
  pl: 'Jambes écartées, buste penché.',
  arms: 'L’arrière du bras appuyé contre l’intérieur de la cuisse. Le coude ne bouge pas.',
  mv: ['Monte l’haltère vers l’épaule.', 'Serre une seconde.', 'Redescends en 2-3 secondes.'],
  sense: 'Tu dois sentir le biceps.',
  wrong: [['Épaule', 'tu soulèves l’épaule', 'bras collé à la cuisse']]
});
F('Curl marteau incliné', {
  mu: 'Le brachial et l’avant-bras, en position étirée.',
  r: 'Banc incliné à 45-60°.',
  pl: 'Dos collé au dossier, bras qui pendent.',
  arms: 'Paumes face à face. Coudes fixes, bras verticaux.',
  mv: ['Monte les haltères.', 'Redescends en 2-3 secondes.'],
  sense: 'Tu dois sentir le côté du bras.',
  wrong: [['Devant de l’épaule', 'trop lourd', 'allège']]
});
F('Curl marteau pupitre', {
  mu: 'Le brachial et l’avant-bras.',
  r: 'Pupitre, un haltère.',
  pl: 'Aisselle calée en haut du pupitre.',
  arms: 'Paume face au côté (pouce vers le haut), bras à plat sur le coussin.',
  mv: ['Monte l’haltère.', 'Redescends en 2-3 secondes.'],
  sense: 'Tu dois sentir le côté du bras.',
  wrong: [['Coude', 'descente trop rapide', 'descente lente']]
});
F('Curl inversé barre EZ', {
  mu: 'Les avant-bras et le brachial.',
  r: 'Barre EZ, plus légère que pour un curl normal.',
  pl: 'Debout, buste droit.',
  arms: 'Paumes vers le sol, mains largeur d’épaules. Coudes collés, poignets droits.',
  mv: ['Monte la barre.', 'Redescends en 2-3 secondes.'],
  sense: 'Tu dois sentir le dessus des avant-bras.',
  wrong: [['Poignets', 'poignets qui cassent', 'allège']]
});

/* =================== ALTERNATIVES : jambes et abdos =================== */
F('Squat Smith', {
  mu: 'Les quadriceps et les fessiers.',
  r: 'Barre à hauteur des épaules. Butées réglées juste sous ta position la plus basse.',
  pl: 'Barre sur le haut du dos (pas sur la nuque). Pieds un peu en avant de la barre, largeur de hanches.',
  arms: 'Mains un peu plus larges que les épaules, coudes sous la barre.',
  mv: ['Descends en 2-3 secondes jusqu’à cuisses parallèles.', 'Pousse avec tout le pied.'],
  sense: 'Tu dois sentir les cuisses et les fessiers.',
  wrong: [['Genoux', 'genoux qui rentrent', 'genoux dans l’axe des pieds'], ['Bas du dos', 'dos qui s’arrondit en bas', 'descends moins bas']]
});
F('Squat barre', {
  mu: 'Les quadriceps, les fessiers, avec le dos qui tient.',
  r: 'Barre au rack à hauteur du haut de la poitrine. Sécurités juste sous ta position la plus basse.',
  pl: 'Barre sur le haut du dos. Pieds largeur d’épaules, pointes un peu ouvertes.',
  arms: 'Mains un peu plus larges que les épaules, coudes sous la barre.',
  mv: ['Descends en poussant les fesses en arrière et les genoux vers l’avant.', 'Cuisses parallèles.', 'Remonte en poussant le sol.'],
  sense: 'Tu dois sentir les cuisses et les fessiers.',
  wrong: [['Bas du dos', 'dos rond', 'descends moins bas, allège']]
});
F('Goblet squat', {
  mu: 'Les quadriceps et les fessiers, en apprenant la bonne position.',
  r: 'Un haltère tenu contre la poitrine.',
  pl: 'Pieds largeur d’épaules, pointes un peu ouvertes.',
  arms: 'Haltère tenu à la verticale contre le sternum, coudes vers le bas.',
  mv: ['Descends entre tes genoux, buste droit.', 'Remonte en poussant le sol.'],
  sense: 'Tu dois sentir les cuisses.',
  wrong: [['Genoux', 'genoux qui rentrent', 'pousse-les vers l’extérieur']]
});
F('Fentes bulgares haltères', {
  mu: 'Les quadriceps et les fessiers, une jambe à la fois.',
  r: 'Banc derrière toi, haltères.',
  pl: 'Pied arrière posé sur le banc, pied avant un grand pas devant.',
  arms: 'Haltères le long du corps, bras tendus.',
  mv: ['Descends le genou arrière vers le sol.', 'Remonte en poussant avec le pied avant.'],
  sense: 'Tu dois sentir la cuisse et le fessier de la jambe avant.',
  wrong: [['Genou avant', 'pied trop proche du banc', 'avance le pied']]
});
F('Soulevé de terre roumain Smith', {
  mu: 'Les ischio-jambiers et les fessiers.',
  r: 'Barre réglée à mi-cuisse.',
  pl: 'Pieds sous la barre, genoux légèrement pliés et fixes, dos plat.',
  arms: 'Mains à l’extérieur des cuisses, bras tendus.',
  mv: ['Pousse les fesses en arrière.', 'Descends jusqu’à l’étirement.', 'Remonte en poussant les hanches.'],
  sense: 'Tu dois sentir l’arrière des cuisses.',
  wrong: [['Bas du dos', 'dos rond', 'descends moins bas']]
});
F('Extension lombaire 45° lestée', {
  mu: 'Les fessiers et les ischios, avec les muscles du bas du dos.',
  r: 'Coussin réglé juste sous le haut des cuisses (au pli de la hanche).',
  pl: 'Pieds calés, corps droit.',
  arms: 'Disque ou haltère tenu contre la poitrine.',
  mv: ['Descends en pliant les hanches.', 'Remonte jusqu’à l’alignement du corps, pas plus.'],
  sense: 'Tu dois sentir les fessiers et l’arrière des cuisses.',
  wrong: [['Bas du dos', 'tu te cambres en haut', 'arrête à l’alignement']]
});
F('Hip thrust barre', {
  mu: 'Les fessiers surtout.',
  r: 'Banc derrière toi, barre avec un coussin sur les hanches.',
  pl: 'Haut du dos contre le banc, pieds à plat largeur de hanches.',
  arms: 'Mains sur la barre pour la stabiliser.',
  mv: ['Pousse les hanches vers le haut.', 'Serre les fesses une seconde.', 'Redescends.'],
  sense: 'Tu dois sentir les fessiers.',
  wrong: [['Bas du dos', 'tu te cambres en haut', 'menton rentré, bassin enroulé']]
});
F('Leg curl debout unilatéral', {
  mu: 'Les ischio-jambiers, une jambe à la fois.',
  r: 'Genou en face de l’axe de la machine, boudin juste au-dessus du talon.',
  pl: 'Debout, buste contre l’appui.',
  arms: 'Mains sur les poignées.',
  mv: ['Plie le genou.', 'Redescends en 2-3 secondes.'],
  sense: 'Tu dois sentir l’arrière de la cuisse.',
  wrong: [['Bas du dos', 'tu te cambres', 'allège']]
});
F('Mollets Smith', {
  mu: 'Les mollets.',
  r: 'Barre de Smith sur le haut du dos, une marche ou un disque sous les pointes.',
  pl: 'Pointes sur la marche, talons dans le vide.',
  arms: 'Mains sur la barre.',
  mv: ['Descends les talons, pause de 2 secondes.', 'Monte sur les pointes.'],
  sense: 'Tu dois sentir le mollet.',
  wrong: [['Genoux', 'tu plies les genoux', 'jambes tendues']]
});
F('Mollets assis machine', {
  mu: 'Les mollets, surtout le soléaire (partie basse).',
  r: 'Coussin réglé sur le bas des cuisses, juste au-dessus des genoux.',
  pl: 'Pointes sur la marche, talons dans le vide.',
  arms: 'Mains sur le levier.',
  mv: ['Descends les talons, pause de 2 secondes.', 'Monte sur les pointes.'],
  sense: 'Tu dois sentir le bas du mollet.',
  wrong: [['Pieds', 'rebond en bas', 'pause en bas']]
});
F('Presse à cuisses unilatérale', {
  mu: 'Les quadriceps et les fessiers, une jambe à la fois.',
  r: 'Comme la presse : dossier à 45°.',
  pl: 'Un pied au milieu de la plateforme, l’autre posé au sol ou sur le cadre.',
  arms: 'Mains sur les poignées.',
  mv: ['Descends en 2-3 secondes.', 'Pousse avec tout le pied.'],
  sense: 'Tu dois sentir la cuisse.',
  wrong: [['Bas du dos', 'tu descends trop bas', 'arrête plus haut']]
});
F('Mollets unilatéral haltère', {
  mu: 'Les mollets, une jambe à la fois.',
  r: 'Une marche, un haltère.',
  pl: 'Pointe d’un pied sur la marche, talon dans le vide.',
  arms: 'Haltère dans la main du même côté, l’autre main au mur.',
  mv: ['Descends le talon, pause de 2 secondes.', 'Monte sur la pointe.'],
  sense: 'Tu dois sentir le mollet.',
  wrong: [['Genou', 'tu plies le genou', 'jambe tendue']]
});
F('Relevés de jambes suspendu', {
  mu: 'Les abdos, surtout le bas, avec la prise qui travaille.',
  r: 'Barre fixe.',
  pl: 'Suspendu bras tendus, épaules engagées (pas relâchées).',
  arms: 'Mains largeur d’épaules.',
  mv: ['Monte les genoux en enroulant le bassin.', 'Redescends lentement sans balancer.'],
  sense: 'Tu dois sentir le bas du ventre.',
  wrong: [['Hanches', 'tu montes juste les cuisses', 'enroule le bassin']]
});
F('Machine abdos', {
  mu: 'Les abdominaux.',
  r: 'Siège réglé pour que les poignées soient à hauteur des épaules.',
  pl: 'Dos contre le dossier, pieds calés.',
  arms: 'Mains sur les poignées, bras fixes.',
  mv: ['Enroule le dos vers l’avant en soufflant.', 'Reviens lentement.'],
  sense: 'Tu dois sentir le ventre.',
  wrong: [['Bras', 'tu tires avec les bras', 'bras fixes']]
});
F('Roue abdominale', {
  mu: 'Les abdominaux, qui gainent.',
  r: 'Roue, à genoux sur un tapis.',
  pl: 'Mains sur la roue sous les épaules, dos légèrement arrondi.',
  arms: 'Bras tendus.',
  mv: ['Roule vers l’avant sans creuser le dos.', 'Reviens en contractant les abdos.'],
  sense: 'Tu dois sentir le ventre.',
  wrong: [['Bas du dos', 'le dos se creuse', 'va moins loin']]
});
F('Crunch inversé', {
  mu: 'Le bas des abdominaux.',
  r: 'Banc plat ou sol.',
  pl: 'Allongé, mains de chaque côté du banc.',
  arms: 'Mains qui tiennent le banc.',
  mv: ['Ramène les genoux vers la poitrine en décollant le bassin.', 'Redescends lentement.'],
  sense: 'Tu dois sentir le bas du ventre.',
  wrong: [['Bas du dos', 'élan', 'mouvement lent']]
});
