/* Fiches coach : matériel, étirement, réglages, placement, mouvement, erreurs fréquentes.
   Rédigées à partir des guides techniques de référence (ExRx, NSCA, ACE, fiches des fabricants).
   Les machines varient selon les marques : les réglages restent génériques.
   st = étirement du muscle sous charge : 2 fort, 1 moyen, 0 faible. */
'use strict';

const EX_GUIDES = {};
function G(name, eq, st, r, pl, mv, er) { EX_GUIDES[name] = { eq, st, r, pl, mv, er }; }

/* ===== Pectoraux : développés ===== */
G('Développé couché barre', 'barre', 1,
  'Allonge-toi : la barre doit être au-dessus de tes yeux. Règle les sécurités (ou demande une parade) juste sous le niveau de ta poitrine.',
  'Pieds à plat au sol, fesses et épaules collées au banc. Serre les omoplates et descends-les, petit cambré naturel. Mains un peu plus larges que les épaules, poignets droits. Regarde le plafond.',
  ['Décroche la barre bras tendus et amène-la au-dessus des épaules.', 'Inspire, puis descends en 2 secondes vers le bas des pectoraux (niveau des tétons).', 'Coudes à environ 45° du corps, pas à 90°.', 'Touche légèrement la poitrine sans rebondir.', 'Pousse fort en soufflant, la barre remonte un peu vers les yeux.'],
  [['Coudes écartés à 90°', 'Rapproche-les à 45° : moins de stress pour les épaules.'], ['Fesses qui décollent du banc', 'Garde les fesses posées, pousse avec les jambes vers l’arrière.'], ['Rebond sur la poitrine', 'Marque un léger contact contrôlé.'], ['Omoplates relâchées', 'Serre-les avant de décrocher et garde-les serrées.']]);
G('Développé couché haltères', 'halteres', 2,
  'Banc plat. Prends les haltères assis, posés sur les cuisses, puis allonge-toi en les ramenant contre la poitrine avec les genoux.',
  'Pieds au sol, omoplates serrées et basses. Haltères au-dessus de la poitrine, paumes vers les pieds ou légèrement tournées l’une vers l’autre. Regarde le plafond.',
  ['Inspire et descends les haltères en 2 secondes sur les côtés de la poitrine.', 'Descends jusqu’à sentir l’étirement des pecs, coudes à environ 45°.', 'Pousse vers le haut en rapprochant un peu les haltères, sans les cogner.', 'Souffle en poussant.'],
  [['Descendre trop peu', 'Va chercher l’étirement en bas : c’est là que le muscle travaille le plus.'], ['Haltères qui partent vers la tête', 'Garde-les alignés avec le bas des pecs.'], ['Lâcher les haltères au sol bras tendus', 'Ramène-les sur les cuisses en te relevant.']]);
G('Développé couché prise neutre haltères', 'halteres', 2,
  'Banc plat, même installation que le développé couché haltères.',
  'Paumes face à face pendant tout le mouvement. Coudes près du corps (30 à 45°). Omoplates serrées, pieds au sol.',
  ['Descends les haltères en 2 secondes le long du corps.', 'Arrête-toi quand les haltères frôlent les côtés de la poitrine.', 'Pousse vers le haut en soufflant.'],
  [['Coudes qui s’écartent', 'Garde-les près du corps : c’est l’intérêt de la prise neutre.'], ['Amplitude trop courte', 'Descends jusqu’à l’étirement des pecs.']]);
G('Chest press machine', 'machine', 1,
  'Règle le siège pour que les poignées soient à hauteur du milieu de la poitrine. Si la machine a un levier de départ, utilise-le pour ne pas partir trop étiré.',
  'Dos et tête collés au dossier, pieds à plat. Omoplates serrées. Poignets droits dans l’axe des avant-bras.',
  ['Pousse les poignées devant toi en soufflant, sans verrouiller les coudes.', 'Reviens en 2 secondes jusqu’à sentir l’étirement des pecs.', 'Garde les épaules en arrière pendant toute la série.'],
  [['Siège trop bas ou trop haut', 'Poignées au milieu de la poitrine, pas au niveau du cou.'], ['Épaules qui avancent en fin de poussée', 'Reste plaqué au dossier.'], ['Laisser claquer les plaques', 'Contrôle le retour.']]);
G('Développé Smith', 'machine', 1,
  'Place le banc pour que la barre descende sur le bas des pectoraux. Règle les butées de sécurité juste au-dessus de ta poitrine.',
  'Allongé, barre au-dessus du bas des pecs. Mains un peu plus larges que les épaules, omoplates serrées, pieds au sol.',
  ['Tourne les poignets pour décrocher la barre.', 'Descends en 2 secondes jusqu’à frôler la poitrine.', 'Pousse en soufflant, sans verrouiller.', 'Raccroche en tournant les poignets.'],
  [['Banc mal placé (barre sur le cou)', 'Vérifie à vide où la barre arrive avant de charger.'], ['Coudes à 90°', 'Garde-les à 45°.'], ['Butées oubliées', 'Règle-les toujours : c’est l’intérêt du Smith quand tu es seul.']]);
G('Pompes lestées', 'pdc', 1,
  'Pose un disque sur le haut du dos (demande de l’aide) ou porte un gilet lesté. Sans lest au début.',
  'Mains un peu plus larges que les épaules, doigts vers l’avant. Corps gainé et droit de la tête aux talons. Regard vers le sol, devant les mains.',
  ['Descends en 2 secondes, coudes à 45°, jusqu’à frôler le sol avec la poitrine.', 'Garde le corps droit comme une planche.', 'Pousse le sol en soufflant jusqu’aux bras tendus.'],
  [['Bassin qui s’affaisse', 'Serre fessiers et abdos.'], ['Descente incomplète', 'Poitrine à quelques centimètres du sol.'], ['Coudes écartés à 90°', 'Rapproche-les à 45°.']]);

/* ===== Haut des pectoraux ===== */
G('Développé incliné haltères', 'halteres', 2,
  'Banc incliné à 30° environ (2e ou 3e cran). Plus haut, ce sont surtout les épaules qui travaillent.',
  'Dos et tête sur le banc, pieds au sol. Omoplates serrées. Haltères au-dessus du haut de la poitrine.',
  ['Descends les haltères en 2 secondes vers le haut des pectoraux.', 'Va jusqu’à l’étirement, coudes un peu sous les poignets.', 'Pousse vers le haut et légèrement vers l’intérieur en soufflant.'],
  [['Banc trop incliné (45° et plus)', 'Reste vers 30° pour viser le haut des pecs.'], ['Cambrure exagérée', 'Garde les fesses sur le banc.'], ['Amplitude courte', 'Descends jusqu’à l’étirement.']]);
G('Développé incliné barre', 'barre', 1,
  'Banc incliné à 30°. La barre doit être au-dessus de tes yeux quand tu es allongé. Règle les sécurités si le banc en a.',
  'Omoplates serrées, pieds au sol, mains un peu plus larges que les épaules.',
  ['Décroche la barre et place-la au-dessus du haut de la poitrine.', 'Descends en 2 secondes vers le haut des pectoraux (sous les clavicules).', 'Pousse en soufflant, la barre remonte à la verticale.'],
  [['Barre qui descend sur le cou', 'Vise sous les clavicules.'], ['Rebond', 'Contact léger et contrôlé.'], ['Seul et sans sécurités', 'Demande une parade.']]);
G('Développé incliné Smith', 'machine', 1,
  'Banc à 30°, placé pour que la barre descende sous les clavicules. Règle les butées de sécurité.',
  'Omoplates serrées, mains un peu plus larges que les épaules, pieds au sol.',
  ['Décroche la barre en tournant les poignets.', 'Descends en 2 secondes vers le haut de la poitrine.', 'Pousse en soufflant sans verrouiller les coudes.'],
  [['Banc mal placé', 'Teste à vide avant de charger.'], ['Coudes trop écartés', 'Garde-les à 45-60°.']]);
G('Machine développé incliné', 'machine', 1,
  'Règle le siège pour que les poignées partent au niveau du haut de la poitrine.',
  'Dos collé au dossier, pieds au sol, omoplates serrées.',
  ['Pousse vers le haut et l’avant en soufflant.', 'Reviens en 2 secondes jusqu’à l’étirement.', 'Ne verrouille pas les coudes en haut.'],
  [['Siège trop haut (poignées sous la poitrine)', 'Baisse-le : départ au haut des pecs.'], ['Épaules qui décollent', 'Reste plaqué au dossier.']]);
G('Développé incliné poulie', 'poulie', 2,
  'Banc incliné à 30° entre deux poulies réglées en bas. Poignées simples.',
  'Assis sur le banc, poignées au niveau du haut de la poitrine, coudes à 45°. Omoplates serrées.',
  ['Pousse les poignées vers le haut et l’intérieur en soufflant.', 'Rapproche les mains en haut sans qu’elles se touchent.', 'Reviens en 2 secondes jusqu’à l’étirement.'],
  [['Poulies trop hautes', 'Réglées tout en bas pour pousser vers le haut.'], ['Bras qui partent en arrière', 'Contrôle le retour.']]);
G('Pompes pieds surélevés', 'pdc', 1,
  'Pieds sur un banc (30 à 50 cm), mains au sol un peu plus larges que les épaules.',
  'Corps droit de la tête aux talons, abdos et fessiers serrés. Regarde le sol devant tes mains.',
  ['Descends en 2 secondes jusqu’à frôler le sol avec le haut de la poitrine.', 'Coudes à 45°.', 'Pousse en soufflant jusqu’aux bras tendus.'],
  [['Bassin qui monte ou s’affaisse', 'Reste gainé et droit.'], ['Amplitude courte', 'Va jusqu’en bas.']]);

/* ===== Développé épaules ===== */
G('Développé militaire haltères assis', 'halteres', 1,
  'Banc avec dossier presque droit (dernier cran avant la verticale).',
  'Dos collé au dossier, pieds au sol. Haltères à hauteur des oreilles, paumes vers l’avant, avant-bras verticaux. Regard devant.',
  ['Gaine les abdos et inspire.', 'Pousse les haltères au-dessus de la tête en soufflant, sans les cogner.', 'Redescends en 2 secondes jusqu’au niveau du menton ou des oreilles.'],
  [['Dos très cambré', 'Serre les abdos, garde le dos au dossier.'], ['Descendre trop peu', 'Va jusqu’au niveau des oreilles.'], ['Coudes très en arrière', 'Coudes légèrement vers l’avant.']]);
G('Shoulder press machine', 'machine', 1,
  'Règle le siège pour que les poignées soient à hauteur des épaules au départ.',
  'Dos collé au dossier, pieds au sol. Poignets droits.',
  ['Pousse vers le haut en soufflant, sans verrouiller.', 'Redescends en 2 secondes jusqu’à hauteur des épaules.', 'Garde la tête contre le dossier.'],
  [['Siège trop haut (amplitude courte)', 'Poignées à hauteur des épaules au départ.'], ['Cambrer pour pousser', 'Gaine les abdos.']]);
G('Développé militaire Smith', 'machine', 1,
  'Banc à dossier droit placé pour que la barre descende devant le visage, au niveau du menton. Règle les butées.',
  'Dos au dossier, mains un peu plus larges que les épaules, avant-bras verticaux.',
  ['Décroche la barre en tournant les poignets.', 'Descends en 2 secondes jusqu’au menton.', 'Pousse au-dessus de la tête en soufflant.'],
  [['Barre derrière la nuque', 'Toujours devant le visage.'], ['Banc trop en avant', 'Teste à vide : la barre ne doit pas toucher le nez.']]);
G('Développé militaire barre debout', 'barre', 1,
  'Barre sur un rack à hauteur du haut de la poitrine.',
  'Debout, pieds largeur de hanches. Barre posée sur le haut de la poitrine, mains juste plus larges que les épaules. Fessiers et abdos serrés.',
  ['Inspire, gaine-toi.', 'Pousse la barre au-dessus de la tête en reculant un peu le visage.', 'Avance la tête sous la barre en haut.', 'Redescends en 2 secondes sur le haut de la poitrine.'],
  [['Pencher le buste en arrière', 'Serre fessiers et abdos : corps droit comme une planche.'], ['S’aider des jambes', 'Garde les genoux tendus (sinon c’est un push press).']]);
G('Développé Arnold', 'halteres', 1,
  'Banc à dossier presque droit.',
  'Haltères devant le visage, paumes vers toi, coudes devant.',
  ['Pousse vers le haut en tournant les paumes vers l’avant.', 'Termine bras presque tendus au-dessus de la tête.', 'Redescends en 2 secondes en tournant les paumes vers toi.'],
  [['Rotation trop rapide', 'Tourne pendant toute la montée.'], ['Charge trop lourde', 'Cet exercice demande une charge plus légère que le développé classique.']]);
G('Développé épaules poulie', 'poulie', 1,
  'Banc à dossier droit entre deux poulies réglées en bas. Poignées simples.',
  'Assis, poignées à hauteur des épaules, avant-bras verticaux.',
  ['Pousse vers le haut en soufflant.', 'Rapproche un peu les mains en haut.', 'Redescends en 2 secondes à hauteur des épaules.'],
  [['Dos cambré', 'Garde le dos au dossier.'], ['Amplitude courte', 'Redescends jusqu’aux épaules.']]);
G('Pompes piquées', 'pdc', 1,
  'Au sol ou pieds sur un banc pour plus de difficulté.',
  'Mains au sol largeur d’épaules, fesses en l’air : le corps forme un V à l’envers. Tête entre les bras.',
  ['Plie les bras pour amener le haut de la tête vers le sol, devant les mains.', 'Coudes vers l’arrière, pas sur les côtés.', 'Pousse en soufflant jusqu’aux bras tendus.'],
  [['Hanches qui descendent', 'Garde le V : c’est ce qui fait travailler les épaules.'], ['Coudes écartés', 'Dirige-les vers l’arrière.']]);

/* ===== Élévations latérales (milieu d'épaule, ta priorité) ===== */
G('Élévations latérales poulie basse', 'poulie', 2,
  'Poulie réglée tout en bas, poignée simple. Un bras à la fois.',
  'Debout de profil à la poulie. Prends la poignée avec la main la plus éloignée : le câble passe devant (ou derrière) ton corps. Tiens-toi à la machine avec l’autre main. Buste droit.',
  ['Monte le bras sur le côté, coude légèrement fléchi.', 'Arrête-toi quand le bras est à l’horizontale.', 'Redescends en 2 à 3 secondes jusqu’en bas, en gardant la tension.', 'Fais toutes les reps d’un côté, puis change.'],
  [['Monter avec l’épaule (haussement)', 'Garde l’épaule basse, pense à pousser la main vers l’extérieur.'], ['Pencher le corps pour s’aider', 'Reste droit.'], ['Lâcher la descente', 'La descente lente sous tension, c’est là que le câble est utile.']]);
G('Élévations latérales haltères', 'halteres', 0,
  'Deux haltères légers. Debout ou assis.',
  'Debout, pieds largeur de hanches, buste très légèrement penché en avant. Haltères le long du corps, coudes légèrement fléchis.',
  ['Monte les bras sur les côtés : ce sont les coudes qui montent, pas les mains.', 'Arrête-toi à l’horizontale, petits doigts légèrement plus hauts que les pouces ou à égalité.', 'Redescends en 2 secondes.'],
  [['Balancer le corps', 'Prends plus léger : pas d’élan.'], ['Monter au-dessus des épaules', 'Arrête à l’horizontale.'], ['Hausser les épaules', 'Épaules basses, cou relâché.']]);
G('Élévations latérales assis', 'halteres', 0,
  'Assis au bout d’un banc, haltères légers.',
  'Dos droit, pieds au sol, haltères le long du corps, coudes légèrement fléchis.',
  ['Monte les bras sur les côtés jusqu’à l’horizontale.', 'Marque une demi-seconde en haut.', 'Redescends en 2 secondes.'],
  [['Pencher le buste', 'Reste droit : assis, tu ne peux pas tricher avec les jambes.'], ['Hausser les épaules', 'Épaules basses.']]);
G('Élévations latérales machine', 'machine', 1,
  'Règle le siège pour que tes épaules soient alignées avec l’axe de rotation de la machine (souvent marqué par un point).',
  'Assis, poitrine contre le support, coudes ou avant-bras contre les coussins.',
  ['Monte les bras sur les côtés en poussant avec les coudes.', 'Arrête-toi à l’horizontale.', 'Redescends en 2 secondes sans laisser toucher les plaques.'],
  [['Épaules pas alignées avec l’axe', 'Ajuste le siège : c’est le réglage le plus important.'], ['Hausser les épaules', 'Épaules basses.']]);
G('Élévations latérales penché sur banc', 'halteres', 2,
  'Banc incliné à 30-45°. Haltère léger.',
  'Allongé sur le côté contre le banc incliné, bras du dessus qui pend devant toi avec l’haltère.',
  ['Monte le bras sur le côté jusqu’à la verticale environ.', 'Redescends lentement jusqu’à l’étirement.', 'Fais toutes les reps puis change de côté.'],
  [['Charge trop lourde', 'Très léger : le départ étiré est dur.'], ['Rouler sur le banc', 'Reste stable contre le dossier.']]);
G('Rowing menton poulie', 'poulie', 1,
  'Poulie basse, barre droite.',
  'Debout près de la poulie, mains écartées plus large que les épaules (prise large).',
  ['Tire la barre vers le haut en montant les coudes sur les côtés.', 'Arrête quand les coudes sont à hauteur des épaules, pas plus haut.', 'Redescends en 2 secondes.'],
  [['Prise serrée', 'Prends large : plus confortable pour les épaules.'], ['Monter les coudes trop haut', 'Stop à hauteur d’épaules.']]);

/* ===== Écartés ===== */
G('Écarté poulie vis-à-vis', 'poulie', 2,
  'Les deux poulies réglées à hauteur des épaules (ou un peu au-dessus). Poignées simples.',
  'Debout au centre, un pied devant l’autre, buste légèrement penché en avant. Bras ouverts, coudes légèrement fléchis et fixes.',
  ['Ramène les mains devant ta poitrine en arc de cercle, comme pour serrer un arbre.', 'Serre les pecs une demi-seconde quand les mains se rejoignent.', 'Ouvre en 2 à 3 secondes jusqu’à l’étirement des pecs.'],
  [['Plier et tendre les coudes (ça devient un développé)', 'Garde le même angle de coude du début à la fin.'], ['Ouvrir trop loin en arrière', 'Arrête-toi à l’étirement, épaules en arrière.']]);
G('Pec deck', 'machine', 1,
  'Règle le siège pour que les poignées soient à hauteur des épaules ou un peu en dessous. Règle la position de départ pour sentir un étirement sans douleur.',
  'Dos collé au dossier, omoplates serrées, coudes légèrement fléchis.',
  ['Ramène les poignées devant toi en serrant les pecs.', 'Marque une demi-seconde.', 'Reviens en 2 secondes jusqu’à l’étirement.'],
  [['Siège trop haut', 'Poignées sous les épaules, pas au-dessus.'], ['Épaules qui avancent', 'Reste collé au dossier.']]);
G('Écarté haltères', 'halteres', 2,
  'Banc plat, haltères plus légers que pour le développé.',
  'Allongé, haltères au-dessus de la poitrine, paumes face à face, coudes légèrement fléchis.',
  ['Ouvre les bras sur les côtés en 2 à 3 secondes.', 'Arrête quand tu sens l’étirement des pecs (coudes à peu près au niveau du banc).', 'Remonte en arc de cercle en soufflant.'],
  [['Descendre trop bas avec bras tendus', 'Coudes fléchis et arrêt à l’étirement.'], ['Charge trop lourde', 'Si les coudes plient beaucoup, c’est un développé : allège.']]);
G('Écarté poulie basse vers le haut', 'poulie', 2,
  'Poulies réglées tout en bas.',
  'Debout au centre, buste droit, bras le long du corps légèrement en arrière, coudes un peu fléchis.',
  ['Monte les mains vers l’avant et le haut, jusqu’à hauteur du menton.', 'Serre le haut des pecs.', 'Redescends en 2 secondes.'],
  [['Tirer avec les biceps', 'Coudes fixes.'], ['Se pencher en avant', 'Reste droit.']]);
G('Écarté incliné haltères', 'halteres', 2,
  'Banc incliné à 30°, haltères légers.',
  'Allongé, haltères au-dessus du haut de la poitrine, paumes face à face, coudes légèrement fléchis.',
  ['Ouvre les bras en arc de cercle en 2 à 3 secondes.', 'Arrête à l’étirement.', 'Remonte en soufflant.'],
  [['Banc trop incliné', 'Reste vers 30°.'], ['Descendre trop bas', 'Arrête à l’étirement.']]);

/* ===== Triceps au-dessus de la tête (étirement de la longue portion) ===== */
G('Extension triceps au-dessus de la tête poulie', 'poulie', 2,
  'Poulie réglée en bas (ou à mi-hauteur), corde.',
  'Dos à la poulie, un pied devant l’autre, buste légèrement penché en avant. Corde derrière la tête, coudes pointés vers l’avant et le haut, près de la tête.',
  ['Tends les bras vers l’avant et le haut en soufflant.', 'Écarte un peu la corde en fin de mouvement.', 'Reviens en 2 secondes, mains loin derrière la tête, pour étirer le triceps.'],
  [['Coudes qui s’écartent', 'Garde-les serrés et fixes.'], ['Bouger les épaules', 'Seuls les avant-bras bougent.'], ['Amplitude courte', 'Va chercher l’étirement derrière la tête.']]);
G('Extension nuque haltère', 'halteres', 2,
  'Un haltère tenu à deux mains. Assis sur un banc à dossier droit (plus stable) ou debout.',
  'Haltère au-dessus de la tête, mains sous le disque du haut. Coudes près de la tête, pointés vers le haut. Abdos serrés.',
  ['Descends l’haltère derrière la tête en 2 secondes en pliant les coudes.', 'Va jusqu’à l’étirement du triceps.', 'Tends les bras en soufflant, sans claquer les coudes.'],
  [['Coudes qui partent sur les côtés', 'Serre-les vers la tête.'], ['Dos cambré', 'Gaine les abdos, ou assieds-toi contre un dossier.']]);
G('Barre au front EZ', 'barre', 2,
  'Banc plat, barre EZ (barre coudée).',
  'Allongé, barre au-dessus des épaules, bras tendus, mains sur les parties inclinées de la barre. Coudes vers le plafond.',
  ['Plie les coudes pour descendre la barre en 2 secondes derrière le front.', 'Garde les coudes pointés vers le plafond.', 'Tends les bras en soufflant.'],
  [['Coudes qui s’écartent', 'Serre-les.'], ['Bras verticaux et coudes qui bougent', 'Incline un peu les bras vers l’arrière, puis seuls les avant-bras bougent.'], ['Charge trop lourde', 'Fais-toi passer la barre si besoin.']]);
G('Extension nuque barre EZ', 'barre', 2,
  'Barre EZ. Assis sur un banc à dossier droit ou debout.',
  'Barre au-dessus de la tête, mains serrées sur la barre, coudes près de la tête.',
  ['Descends la barre derrière la tête en 2 secondes.', 'Va jusqu’à l’étirement.', 'Tends les bras en soufflant.'],
  [['Coudes écartés', 'Garde-les près de la tête.'], ['Cambrure', 'Gaine les abdos.']]);
G('Extension triceps allongé poulie', 'poulie', 2,
  'Banc plat devant une poulie basse, barre droite ou corde.',
  'Allongé, tête vers la poulie, bras tendus au-dessus du visage, légèrement inclinés vers l’arrière.',
  ['Plie les coudes pour amener la barre derrière la tête.', 'Garde les coudes fixes.', 'Tends les bras en soufflant.'],
  [['Coudes qui bougent', 'Fixe-les.'], ['Câble qui tire les épaules', 'Assure-toi d’être assez loin de la poulie.']]);
G('Machine triceps', 'machine', 1,
  'Règle le siège pour que tes coudes soient alignés avec l’axe de rotation de la machine.',
  'Coudes posés sur le coussin, dos droit.',
  ['Tends les bras en soufflant.', 'Marque une demi-seconde.', 'Reviens en 2 secondes jusqu’à l’étirement.'],
  [['Coudes pas alignés avec l’axe', 'Ajuste le siège.'], ['Coudes qui décollent', 'Garde-les sur le coussin.']]);

/* ===== Triceps : extensions et dips ===== */
G('Extension triceps corde', 'poulie', 1,
  'Poulie haute, corde.',
  'Debout face à la poulie, pieds largeur de hanches, buste légèrement penché. Coudes collés au corps.',
  ['Tends les bras vers le bas en soufflant.', 'En bas, écarte les bouts de la corde vers l’extérieur.', 'Remonte en 2 secondes jusqu’à ce que les avant-bras dépassent l’horizontale.'],
  [['Coudes qui avancent', 'Colle-les aux côtes.'], ['Pencher le corps pour pousser', 'Reste stable, prends plus léger.']]);
G('Extension triceps barre droite poulie', 'poulie', 1,
  'Poulie haute, barre droite.',
  'Debout face à la poulie, mains largeur d’épaules, paumes vers le bas. Coudes collés au corps.',
  ['Pousse la barre vers le bas jusqu’aux bras tendus.', 'Marque une demi-seconde.', 'Remonte en 2 secondes.'],
  [['Coudes qui s’écartent ou avancent', 'Fixe-les contre le corps.'], ['Poignets cassés', 'Poignets droits.']]);
G('Extension triceps poulie haute', 'poulie', 1,
  'Poulie haute, barre droite ou coudée.',
  'Debout face à la poulie, coudes collés au corps, buste légèrement penché.',
  ['Tends les bras vers le bas en soufflant.', 'Remonte en 2 secondes sans bouger les coudes.'],
  [['Utiliser les épaules', 'Seuls les avant-bras bougent.'], ['Amplitude courte', 'Tends complètement en bas.']]);
G('Extension triceps barre en V', 'poulie', 1,
  'Poulie haute, barre en V.',
  'Debout face à la poulie, prise neutre (pouces vers le haut), coudes collés au corps.',
  ['Tends les bras vers le bas.', 'Remonte en 2 secondes.'],
  [['Coudes qui bougent', 'Fixe-les.'], ['Se pencher sur la barre', 'Reste droit.']]);
G('Extension triceps prise inversée', 'poulie', 1,
  'Poulie haute, barre droite.',
  'Mains en supination (paumes vers le haut), largeur d’épaules, coudes collés au corps.',
  ['Tends les bras vers le bas.', 'Remonte lentement.'],
  [['Charge trop lourde', 'Cette prise est plus faible : allège.'], ['Poignets qui plient', 'Garde-les droits.']]);
G('Dips machine', 'machine', 1,
  'Règle le siège pour que les poignées soient à hauteur des hanches environ au départ.',
  'Assis, dos contre le dossier, coudes près du corps.',
  ['Pousse les poignées vers le bas jusqu’aux bras tendus.', 'Remonte en 2 secondes jusqu’à ce que les coudes soient à 90° environ.'],
  [['Épaules qui montent vers les oreilles', 'Garde-les basses.'], ['Coudes écartés', 'Près du corps.']]);
G('Dips assistés', 'machine', 2,
  'Machine d’assistance : choisis le poids d’assistance (plus il est élevé, plus c’est facile). Genoux sur le coussin.',
  'Mains sur les poignées, bras tendus. Buste droit pour les triceps, penché en avant pour les pecs.',
  ['Descends en 2 secondes en pliant les coudes vers l’arrière.', 'Va jusqu’à ce que les épaules soient à hauteur des coudes environ.', 'Remonte en soufflant jusqu’aux bras tendus.'],
  [['Descendre trop bas avec douleur à l’épaule', 'Arrête-toi plus haut.'], ['Épaules qui remontent vers les oreilles', 'Pousse les épaules vers le bas.'], ['Oublier que moins d’assistance = progrès', 'L’appli te fera baisser l’assistance quand tu atteins le haut de la fourchette.']]);
G('Développé couché prise serrée', 'barre', 1,
  'Banc plat, barre au-dessus des yeux. Sécurités réglées.',
  'Mains à largeur d’épaules (pas plus serré). Omoplates serrées, pieds au sol.',
  ['Descends la barre en 2 secondes vers le bas de la poitrine, coudes près du corps.', 'Touche légèrement.', 'Pousse en soufflant.'],
  [['Mains trop serrées', 'Largeur d’épaules : les poignets restent confortables.'], ['Coudes écartés', 'Le long du corps.']]);
G('Dips aux barres parallèles', 'pdc', 2,
  'Barres parallèles. Ajoute du lest avec une ceinture quand tu fais plus de 12 reps.',
  'Bras tendus, épaules basses, jambes croisées derrière. Buste droit pour les triceps.',
  ['Descends en 2 secondes, coudes vers l’arrière.', 'Arrête quand les épaules sont à hauteur des coudes.', 'Remonte en soufflant.'],
  [['Descendre trop bas', 'Stop à hauteur des coudes.'], ['Balancer les jambes', 'Reste gainé.']]);
G('Pompes serrées', 'pdc', 1,
  'Au sol. Mains plus serrées que les épaules.',
  'Mains sous les épaules ou un peu plus serrées, corps gainé, coudes le long du corps.',
  ['Descends en 2 secondes, coudes près des côtes.', 'Poitrine près du sol.', 'Pousse en soufflant.'],
  [['Coudes qui s’écartent', 'Garde-les le long du corps.'], ['Bassin qui tombe', 'Serre abdos et fessiers.']]);

/* ===== Dos : tirage vertical ===== */
G('Tirage vertical prise large', 'poulie', 1,
  'Règle le boudin pour bloquer les cuisses bien serrées. Barre large.',
  'Assis, mains plus larges que les épaules, paumes vers l’avant. Buste légèrement penché en arrière, poitrine sortie.',
  ['Abaisse d’abord les épaules.', 'Tire les coudes vers les hanches pour amener la barre en haut de la poitrine.', 'Remonte en 2 secondes jusqu’aux bras tendus, pour étirer le dos.'],
  [['Tirer derrière la nuque', 'Toujours devant, vers la poitrine.'], ['Se balancer en arrière', 'Petit angle fixe.'], ['Tirer avec les bras', 'Pense « coudes vers les poches ».']]);
G('Tirage vertical prise neutre', 'poulie', 1,
  'Poignée triangle ou barre à prise neutre. Cuisses bloquées sous le boudin.',
  'Paumes face à face, buste légèrement penché en arrière.',
  ['Abaisse les épaules.', 'Tire les coudes vers le bas le long du corps, poignée vers le haut de la poitrine.', 'Remonte lentement jusqu’aux bras tendus.'],
  [['Arrondir le dos', 'Poitrine sortie.'], ['Amplitude courte en haut', 'Laisse les bras se tendre complètement.']]);
G('Tirage vertical machine', 'machine', 1,
  'Règle le siège et le boudin pour que les cuisses soient bloquées et que les poignées soient juste atteignables bras tendus.',
  'Poitrine sortie, épaules basses.',
  ['Tire les coudes vers les hanches.', 'Serre le dos en bas.', 'Remonte en 2 secondes jusqu’à l’étirement.'],
  [['Siège trop haut', 'Tu dois pouvoir tendre les bras au départ.'], ['Tirer avec les bras', 'Pense aux coudes.']]);
G('Tirage unilatéral poulie', 'poulie', 2,
  'Poulie haute, poignée simple. Assis ou à genoux.',
  'Bras tendu au-dessus de la tête, légèrement penché vers le côté travaillé pour étirer le dos.',
  ['Tire le coude vers la hanche.', 'Serre le dos en bas.', 'Remonte en 2 secondes jusqu’à l’étirement complet.'],
  [['Tourner le buste', 'Reste face à la poulie.'], ['Amplitude courte', 'Laisse le bras monter complètement.']]);
G('Tirage vertical supination', 'poulie', 1,
  'Barre droite, cuisses bloquées.',
  'Mains largeur d’épaules, paumes vers toi.',
  ['Tire la barre vers le haut de la poitrine, coudes vers le bas.', 'Remonte lentement.'],
  [['Se balancer', 'Petit angle fixe.'], ['Tirer seulement avec les biceps', 'Coudes vers les hanches.']]);
G('Tractions assistées', 'machine', 2,
  'Machine d’assistance : choisis le poids d’assistance (plus il est élevé, plus c’est facile). Genoux ou pieds sur le support.',
  'Mains plus larges que les épaules, paumes vers l’avant. Corps droit.',
  ['Pars bras tendus, épaules basses.', 'Tire les coudes vers les hanches jusqu’à ce que le menton passe la barre.', 'Redescends en 2 secondes jusqu’aux bras tendus.'],
  [['Demi-reps', 'Bras tendus en bas à chaque rep.'], ['Balancer les jambes', 'Corps gainé.'], ['Oublier que moins d’assistance = progrès', 'Ton objectif est de baisser l’assistance.']]);
G('Tractions', 'pdc', 2,
  'Barre fixe. Ceinture lestée quand tu fais plus de 10 reps.',
  'Mains plus larges que les épaules, paumes vers l’avant, bras tendus.',
  ['Abaisse les épaules, puis tire les coudes vers les hanches.', 'Menton au-dessus de la barre.', 'Redescends en 2 secondes jusqu’aux bras tendus.'],
  [['Balancer le corps', 'Gaine-toi, jambes immobiles.'], ['Demi-amplitude', 'Bras tendus en bas.']]);

/* ===== Dos : rowing ===== */
G('Rowing poitrine appuyée machine', 'machine', 1,
  'Règle le siège et le support de poitrine pour atteindre les poignées bras tendus, épaules étirées vers l’avant.',
  'Poitrine collée au support, pieds bien posés.',
  ['Tire les coudes vers l’arrière en serrant les omoplates.', 'Marque une demi-seconde.', 'Reviens en 2 secondes en laissant les épaules s’avancer pour étirer.'],
  [['Décoller la poitrine du support', 'Reste collé : c’est ce qui protège le bas du dos.'], ['Hausser les épaules', 'Épaules basses.']]);
G('Rowing haltères banc incliné', 'halteres', 2,
  'Banc incliné à 30-45°.',
  'Allongé sur le ventre, poitrine contre le haut du banc, haltères qui pendent bras tendus.',
  ['Tire les coudes vers l’arrière et le haut.', 'Serre les omoplates en haut.', 'Redescends en 2 secondes jusqu’à l’étirement.'],
  [['Lever la tête et cambrer', 'Regarde le sol, poitrine sur le banc.'], ['Tirer avec les biceps', 'Pense aux coudes.']]);
G('Rowing T-bar appuyé', 'barre', 1,
  'Machine T-bar avec support de poitrine. Règle la hauteur du support.',
  'Poitrine sur le support, mains sur les poignées, bras tendus.',
  ['Tire les poignées vers le ventre.', 'Serre les omoplates.', 'Redescends en 2 secondes.'],
  [['Décoller du support', 'Reste collé.'], ['Amplitude courte', 'Bras tendus en bas.']]);
G('Tirage horizontal poulie prise serrée', 'poulie', 2,
  'Poignée triangle. Pieds sur les cale-pieds, genoux légèrement fléchis.',
  'Assis, dos droit, poitrine sortie.',
  ['Tire la poignée vers le nombril en ramenant les coudes en arrière.', 'Serre les omoplates.', 'Reviens en 2 secondes en laissant les épaules s’avancer, dos droit, pour étirer.'],
  [['Se balancer d’avant en arrière', 'Buste quasi fixe.'], ['Arrondir le bas du dos', 'Poitrine sortie.']]);
G('Rowing haltère un bras', 'halteres', 2,
  'Banc plat. Main et genou du même côté posés sur le banc.',
  'Dos plat parallèle au sol, autre pied au sol. Haltère bras tendu sous l’épaule.',
  ['Tire le coude vers la hanche.', 'Serre le dos en haut.', 'Redescends en 2 secondes jusqu’à l’étirement.', 'Fais toutes les reps puis change de côté.'],
  [['Tourner le buste pour lever', 'Épaules parallèles au sol.'], ['Tirer vers l’épaule', 'Vise la hanche.']]);
G('Rowing machine', 'machine', 1,
  'Règle le siège pour que les poignées soient à hauteur du bas de la poitrine.',
  'Poitrine contre le support, dos droit.',
  ['Tire les poignées vers toi en serrant les omoplates.', 'Reviens lentement jusqu’à l’étirement.'],
  [['Décoller du support', 'Reste collé.'], ['Épaules qui montent', 'Garde-les basses.']]);
G('Rowing machine unilatéral', 'machine', 2,
  'Même réglage que le rowing machine, un bras à la fois.',
  'Poitrine contre le support, main libre sur la machine.',
  ['Tire le coude vers l’arrière.', 'Reviens en laissant l’épaule s’avancer.'],
  [['Tourner le buste', 'Reste face à la machine.'], ['Amplitude courte', 'Étire bien au retour.']]);
G('Rowing poulie unilatéral', 'poulie', 2,
  'Poulie à mi-hauteur ou basse, poignée simple.',
  'Assis ou debout, bras tendu vers la poulie, dos droit.',
  ['Tire le coude vers la hanche.', 'Serre le dos.', 'Reviens en laissant l’épaule partir vers l’avant pour étirer.'],
  [['Tourner tout le buste', 'Petite rotation seulement.'], ['Tirer vers l’épaule', 'Vise la hanche.']]);
G('Rowing barre buste penché', 'barre', 1,
  'Barre au sol ou sur un rack bas.',
  'Debout, genoux fléchis, buste penché à 45° environ, dos parfaitement droit. Mains un peu plus larges que les épaules.',
  ['Tire la barre vers le bas du ventre.', 'Serre les omoplates.', 'Redescends en 2 secondes.'],
  [['Dos rond', 'Dos plat, sinon allège ou choisis le rowing appuyé.'], ['Se redresser pour tirer', 'Garde l’angle du buste.']]);
G('Rowing Smith', 'machine', 1,
  'Barre du Smith réglée à hauteur des genoux.',
  'Debout, buste penché à 45°, dos droit, mains un peu plus larges que les épaules.',
  ['Tire la barre vers le bas du ventre.', 'Redescends en 2 secondes.'],
  [['Dos rond', 'Garde le dos plat.'], ['Se redresser', 'Garde l’angle.']]);
G('Rowing inversé', 'pdc', 1,
  'Barre du Smith ou d’un rack à hauteur de hanches.',
  'Allongé sous la barre, mains un peu plus larges que les épaules, corps droit, talons au sol.',
  ['Tire la poitrine vers la barre.', 'Serre les omoplates en haut.', 'Redescends en 2 secondes.'],
  [['Bassin qui tombe', 'Corps gainé comme une planche.'], ['Amplitude courte', 'Poitrine à la barre.']]);

/* ===== Pull-over ===== */
G('Pull-over poulie haute corde', 'poulie', 2,
  'Poulie haute, corde (ou barre droite).',
  'Debout face à la poulie, un pas en arrière, buste penché en avant, bras tendus vers la poulie.',
  ['Bras presque tendus, ramène la corde jusqu’aux cuisses en arc de cercle.', 'Serre le dos en bas.', 'Remonte en 2 secondes jusqu’à l’étirement sous les bras.'],
  [['Plier les coudes (ça devient un triceps)', 'Garde les bras presque tendus.'], ['Se redresser pendant le mouvement', 'Garde le buste penché.']]);
G('Pull-over haltère', 'halteres', 2,
  'Banc plat. Un haltère tenu à deux mains sous le disque du haut.',
  'Allongé (ou en travers du banc), haltère au-dessus de la poitrine, coudes légèrement fléchis.',
  ['Descends l’haltère derrière la tête en arc de cercle.', 'Arrête à l’étirement sous les bras.', 'Ramène au-dessus de la poitrine.'],
  [['Descendre trop loin', 'Arrête à l’étirement, sans douleur à l’épaule.'], ['Cambrer', 'Garde les côtes basses.']]);
G('Tirage bras tendus barre', 'poulie', 2,
  'Poulie haute, barre droite.',
  'Debout, buste légèrement penché, bras tendus, mains largeur d’épaules.',
  ['Descends la barre jusqu’aux cuisses, bras presque tendus.', 'Remonte lentement jusqu’à l’étirement.'],
  [['Plier les coudes', 'Bras presque tendus.'], ['Utiliser le poids du corps', 'Buste fixe.']]);
G('Pull-over barre EZ', 'barre', 2,
  'Banc plat, barre EZ.',
  'Allongé, barre au-dessus de la poitrine, mains serrées, coudes légèrement fléchis.',
  ['Descends la barre derrière la tête en arc de cercle.', 'Arrête à l’étirement.', 'Ramène au-dessus de la poitrine.'],
  [['Coudes qui s’ouvrent', 'Garde-les serrés.'], ['Charge trop lourde', 'Exercice d’étirement : modéré.']]);

/* ===== Arrière d'épaule ===== */
G('Face pull', 'poulie', 1,
  'Poulie réglée à hauteur du visage (ou un peu au-dessus), corde.',
  'Debout face à la poulie, un pas en arrière, bras tendus. Prise par-dessus, pouces vers toi.',
  ['Tire la corde vers ton front en écartant les mains.', 'Les coudes restent hauts, à hauteur des épaules.', 'Termine mains à côté des oreilles, comme un « double biceps ».', 'Reviens en 2 secondes.'],
  [['Tirer vers le cou ou la poitrine', 'Vise le front.'], ['Se pencher en arrière', 'Reste droit, prends plus léger.'], ['Coudes qui descendent', 'Garde-les à hauteur d’épaules.']]);
G('Reverse pec deck', 'machine', 1,
  'Règle le siège pour que les poignées soient à hauteur des épaules. Poignées en position la plus avancée.',
  'Assis face au dossier, poitrine contre le support. Bras tendus devant, coudes légèrement fléchis.',
  ['Écarte les bras vers l’arrière en arc de cercle.', 'Arrête quand les bras sont dans l’alignement du corps.', 'Reviens en 2 secondes.'],
  [['Serrer fort les omoplates', 'Pense à écarter les mains, pas à serrer le dos.'], ['Hausser les épaules', 'Épaules basses.']]);
G('Oiseau haltères', 'halteres', 1,
  'Haltères légers. Assis au bout d’un banc, buste penché sur les cuisses, ou debout penché à 45°.',
  'Buste penché, dos droit, haltères sous la poitrine, coudes légèrement fléchis, pouces légèrement vers le bas.',
  ['Écarte les bras sur les côtés jusqu’à l’horizontale.', 'Marque une demi-seconde.', 'Redescends en 2 secondes.'],
  [['Se redresser en montant', 'Garde le buste penché.'], ['Charge trop lourde', 'C’est un petit muscle : léger et contrôlé.']]);
G('Oiseau poulie', 'poulie', 1,
  'Deux poulies à hauteur d’épaules, sans poignées (attrape les câbles) ou poignées simples. Câbles croisés.',
  'Debout au centre, main droite tient le câble gauche et inversement. Bras tendus devant.',
  ['Écarte les bras vers l’arrière jusqu’à l’alignement du corps.', 'Reviens lentement en croisant.'],
  [['Plier les coudes', 'Bras presque tendus.'], ['Se pencher en arrière', 'Reste droit.']]);
G('Oiseau allongé sur banc incliné', 'halteres', 1,
  'Banc incliné à 30-45°, haltères légers.',
  'Allongé sur le ventre, poitrine contre le banc, bras qui pendent.',
  ['Écarte les bras sur les côtés jusqu’à l’horizontale.', 'Redescends lentement.'],
  [['Décoller la poitrine', 'Reste collé au banc.'], ['Charge trop lourde', 'Léger.']]);

/* ===== Biceps ===== */
G('Curl incliné haltères', 'halteres', 2,
  'Banc incliné à 45-60°.',
  'Assis, dos collé au banc, bras qui pendent derrière le corps, paumes vers l’avant.',
  ['Plie les coudes pour monter les haltères, sans avancer les coudes.', 'Serre en haut.', 'Redescends en 2 à 3 secondes jusqu’aux bras tendus : c’est l’étirement qui fait l’intérêt de l’exercice.'],
  [['Coudes qui avancent', 'Garde les bras verticaux.'], ['Descente incomplète', 'Bras complètement tendus en bas.'], ['Charge trop lourde', 'Prends plus léger que debout.']]);
G('Curl bayesian poulie', 'poulie', 2,
  'Poulie réglée en bas, poignée simple. Un bras à la fois.',
  'Dos à la poulie, un pas en avant. Bras tiré vers l’arrière, derrière le corps, paume vers l’avant.',
  ['Plie le coude en gardant le bras en arrière.', 'Monte jusqu’à la contraction.', 'Redescends en 2 secondes jusqu’à l’étirement complet.', 'Fais toutes les reps puis change de bras.'],
  [['Avancer le coude', 'Le bras reste derrière le corps.'], ['Se pencher en avant', 'Buste droit.']]);
G('Curl pupitre machine', 'machine', 2,
  'Règle le siège pour que tes aisselles touchent le haut du pupitre et que tes coudes soient alignés avec l’axe de rotation.',
  'Bras posés à plat sur le coussin, dos droit.',
  ['Plie les coudes en soufflant.', 'Serre en haut.', 'Redescends en 2 secondes jusqu’aux bras presque tendus.'],
  [['Siège trop haut ou trop bas', 'Aisselles contre le pupitre.'], ['Décoller les bras', 'Garde-les sur le coussin.']]);
G('Curl haltères debout', 'halteres', 0,
  'Deux haltères.',
  'Debout, coudes le long du corps, paumes vers l’avant.',
  ['Monte les haltères en pliant les coudes.', 'Serre en haut.', 'Redescends en 2 secondes.'],
  [['Balancer le dos', 'Prends plus léger.'], ['Coudes qui avancent', 'Fixe-les contre le corps.']]);
G('Curl barre EZ', 'barre', 0,
  'Barre EZ (coudée), plus confortable pour les poignets.',
  'Debout, mains sur les parties inclinées, coudes le long du corps.',
  ['Monte la barre en pliant les coudes.', 'Redescends en 2 secondes jusqu’aux bras tendus.'],
  [['Balancier avec le dos', 'Reste droit.'], ['Demi-reps', 'Bras tendus en bas.']]);
G('Curl barre droite', 'barre', 0,
  'Barre droite.',
  'Debout, mains largeur d’épaules, paumes vers l’avant, coudes le long du corps.',
  ['Monte la barre.', 'Redescends lentement.'],
  [['Poignets douloureux', 'Prends la barre EZ.'], ['Tricher avec le dos', 'Allège.']]);
G('Curl poulie basse', 'poulie', 1,
  'Poulie basse, barre droite ou EZ.',
  'Debout face à la poulie, coudes le long du corps.',
  ['Monte la barre en pliant les coudes.', 'Redescends en 2 secondes.'],
  [['Coudes qui avancent', 'Fixe-les.'], ['Reculer le corps', 'Reste droit.']]);
G('Curl pupitre barre EZ', 'barre', 2,
  'Pupitre réglé pour que tes aisselles touchent le haut.',
  'Bras à plat sur le pupitre, mains sur la barre EZ.',
  ['Monte la barre.', 'Redescends en 2 à 3 secondes jusqu’aux bras presque tendus.'],
  [['Lâcher la descente', 'Contrôle : le bas est la partie la plus dure.'], ['Décoller les bras', 'Garde-les sur le pupitre.']]);
G('Curl concentré', 'halteres', 1,
  'Assis au bout d’un banc, un haltère.',
  'Coude posé contre l’intérieur de la cuisse, bras tendu.',
  ['Monte l’haltère vers l’épaule.', 'Serre en haut.', 'Redescends lentement.'],
  [['Bouger le coude', 'Il reste contre la cuisse.'], ['Se redresser', 'Buste fixe.']]);

/* ===== Curl marteau ===== */
G('Curl marteau', 'halteres', 1,
  'Deux haltères.',
  'Debout, paumes face à face (pouces vers le haut), coudes le long du corps.',
  ['Monte les haltères sans tourner les poignets.', 'Redescends en 2 secondes.'],
  [['Balancer', 'Allège.'], ['Coudes qui avancent', 'Fixe-les.']]);
G('Curl corde poulie prise marteau', 'poulie', 1,
  'Poulie basse, corde.',
  'Debout face à la poulie, pouces vers le haut, coudes le long du corps.',
  ['Monte la corde vers les épaules.', 'Redescends en 2 secondes.'],
  [['Reculer le corps', 'Reste droit.'], ['Coudes qui bougent', 'Fixe-les.']]);
G('Curl marteau incliné', 'halteres', 2,
  'Banc incliné à 45-60°.',
  'Dos au banc, bras qui pendent, pouces vers le haut.',
  ['Monte les haltères sans avancer les coudes.', 'Redescends jusqu’aux bras tendus.'],
  [['Coudes qui avancent', 'Bras verticaux.'], ['Trop lourd', 'Allège.']]);
G('Curl marteau pupitre', 'halteres', 2,
  'Pupitre, un haltère.',
  'Bras à plat sur le pupitre, pouce vers le haut.',
  ['Monte l’haltère.', 'Redescends lentement jusqu’au bras presque tendu.'],
  [['Décoller le bras', 'Garde-le sur le pupitre.'], ['Lâcher la descente', 'Contrôle.']]);
G('Curl inversé barre EZ', 'barre', 0,
  'Barre EZ.',
  'Debout, paumes vers le bas, coudes le long du corps.',
  ['Monte la barre en gardant les poignets droits.', 'Redescends lentement.'],
  [['Poignets qui plient', 'Garde-les droits.'], ['Trop lourd', 'Cette prise est plus faible.']]);

/* ===== Quadriceps : squat / presse ===== */
G('Presse à cuisses', 'machine', 2,
  'Règle le dossier pour que tes genoux arrivent près de la poitrine en bas sans que le bas du dos décolle. Ôte les sécurités seulement une fois en place.',
  'Pieds au milieu de la plateforme, largeur de hanches, pointes légèrement ouvertes. Dos et fesses collés au siège. Mains sur les poignées.',
  ['Déverrouille les sécurités.', 'Descends en 2 secondes en pliant les genoux, le plus bas possible sans décoller le bas du dos.', 'Pousse avec tout le pied en soufflant.', 'Ne verrouille pas les genoux en haut.'],
  [['Bas du dos qui décolle en bas', 'Descends un peu moins.'], ['Genoux qui rentrent', 'Pousse les genoux vers l’extérieur, dans l’axe des pieds.'], ['Genoux verrouillés en haut', 'Garde une légère flexion.']]);
G('Hack squat', 'machine', 2,
  'Épaules sous les coussins, pieds au milieu de la plateforme.',
  'Dos collé au dossier, pieds largeur de hanches, pointes légèrement ouvertes.',
  ['Déverrouille les sécurités.', 'Descends en 2 secondes le plus bas possible en gardant les talons au sol.', 'Pousse en soufflant.'],
  [['Talons qui décollent', 'Place les pieds un peu plus haut.'], ['Genoux qui rentrent', 'Dans l’axe des pieds.']]);
G('Squat Smith', 'machine', 2,
  'Barre du Smith à hauteur des épaules. Règle les butées juste sous ta position basse.',
  'Barre sur le haut du dos (trapèzes), pieds un peu en avant de la barre, largeur d’épaules.',
  ['Décroche la barre.', 'Descends en 2 secondes, dos droit, genoux dans l’axe des pieds.', 'Remonte en poussant avec tout le pied.'],
  [['Dos qui s’arrondit en bas', 'Descends moins.'], ['Pieds trop sous la barre', 'Avance-les un peu.']]);
G('Squat barre', 'barre', 2,
  'Rack réglé à hauteur des épaules, sécurités juste sous ta position basse.',
  'Barre sur les trapèzes, mains serrées sur la barre. Pieds largeur d’épaules, pointes légèrement ouvertes.',
  ['Inspire et gaine-toi.', 'Descends en poussant les fesses en arrière et les genoux vers l’extérieur.', 'Va au moins jusqu’aux cuisses parallèles au sol, dos droit.', 'Remonte en soufflant.'],
  [['Dos rond', 'Allège, gaine-toi.'], ['Genoux qui rentrent', 'Pousse-les vers l’extérieur.'], ['Talons qui décollent', 'Pousse avec tout le pied.']]);
G('Goblet squat', 'halteres', 2,
  'Un haltère tenu contre la poitrine, debout.',
  'Pieds un peu plus larges que les épaules, coudes vers le bas.',
  ['Descends entre tes jambes, buste droit.', 'Va le plus bas possible.', 'Remonte en soufflant.'],
  [['Buste qui tombe en avant', 'Garde l’haltère contre la poitrine.'], ['Genoux qui rentrent', 'Pousse-les vers l’extérieur.']]);
G('Presse à cuisses unilatérale', 'machine', 2,
  'Même réglage que la presse, charge beaucoup plus légère.',
  'Un pied au milieu de la plateforme, l’autre posé au sol ou sur le côté.',
  ['Descends en 2 secondes en gardant le genou dans l’axe du pied.', 'Pousse en soufflant.', 'Fais toutes les reps puis change de jambe.'],
  [['Bassin qui tourne', 'Reste bien à plat.'], ['Trop lourd', 'Commence avec moins de la moitié de ta charge habituelle.']]);

/* ===== Leg extension / fentes ===== */
G('Fentes bulgares haltères', 'halteres', 2,
  'Un banc derrière toi, un haltère dans chaque main.',
  'Pied arrière posé sur le banc. Pied avant assez loin devant pour que le genou reste au-dessus du pied en bas.',
  ['Descends en 2 secondes jusqu’à ce que le genou arrière frôle le sol.', 'Pousse avec le talon avant.', 'Fais toutes les reps puis change de jambe.'],
  [['Pied avant trop près', 'Avance-le.'], ['Perte d’équilibre', 'Commence sans haltères.']]);
G('Leg extension', 'machine', 1,
  'Règle le dossier pour que tes genoux soient alignés avec l’axe de rotation, et le boudin juste au-dessus des chevilles.',
  'Dos collé au dossier, mains sur les poignées.',
  ['Tends complètement les jambes en soufflant.', 'Marque une demi-seconde en haut.', 'Redescends en 2 secondes.'],
  [['Genoux pas alignés avec l’axe', 'Ajuste le dossier.'], ['Lancer la charge', 'Mouvement contrôlé.']]);
G('Leg extension unilatéral', 'machine', 1,
  'Même réglage que le leg extension, une jambe à la fois, charge plus légère.',
  'Dos collé au dossier, une jambe derrière le boudin.',
  ['Tends la jambe complètement.', 'Marque une demi-seconde.', 'Redescends lentement.', 'Change de jambe.'],
  [['Bassin qui se soulève', 'Tiens les poignées.'], ['Aller trop vite', 'Contrôle la descente.']]);

/* ===== Soulevé de terre roumain ===== */
G('Soulevé de terre roumain barre', 'barre', 2,
  'Barre sur un rack à hauteur des cuisses (plus simple que du sol).',
  'Debout, pieds largeur de hanches, mains juste à l’extérieur des cuisses. Genoux légèrement fléchis. Dos droit, regard 2 mètres devant au sol.',
  ['Pousse les fesses loin en arrière, barre collée aux cuisses.', 'Descends en 2 secondes jusqu’à sentir l’étirement des ischios (souvent sous les genoux).', 'Remonte en poussant les hanches vers l’avant.', 'Ne te cambre pas en haut.'],
  [['Dos rond', 'Arrête la descente plus haut, allège.'], ['Barre qui s’éloigne des jambes', 'Garde-la collée.'], ['Plier beaucoup les genoux (ça devient un squat)', 'Genoux légèrement fléchis et fixes.']]);
G('Soulevé de terre roumain haltères', 'halteres', 2,
  'Deux haltères.',
  'Debout, haltères devant les cuisses, genoux légèrement fléchis, dos droit.',
  ['Pousse les fesses en arrière, haltères le long des jambes.', 'Descends jusqu’à l’étirement des ischios.', 'Remonte en poussant les hanches.'],
  [['Dos rond', 'Descends moins.'], ['Haltères loin des jambes', 'Garde-les près.']]);
G('Soulevé de terre roumain Smith', 'machine', 2,
  'Barre du Smith à hauteur des cuisses.',
  'Debout près de la barre, mains largeur d’épaules, genoux légèrement fléchis.',
  ['Pousse les fesses en arrière.', 'Descends jusqu’à l’étirement.', 'Remonte.'],
  [['Pieds trop loin de la barre', 'La barre frôle les cuisses.'], ['Dos rond', 'Descends moins.']]);
G('Extension lombaire 45° lestée', 'pdc', 1,
  'Règle le coussin pour qu’il soit juste sous tes hanches (tu dois pouvoir plier au niveau des hanches). Disque contre la poitrine si besoin.',
  'Pieds calés, corps droit.',
  ['Descends en pliant aux hanches, dos droit.', 'Remonte jusqu’à l’alignement du corps, pas plus.'],
  [['Monter trop haut en cambrant', 'Arrête à l’alignement.'], ['Coussin trop haut', 'Il doit être sous les hanches.']]);
G('Hip thrust barre', 'barre', 1,
  'Banc derrière toi, barre sur les hanches avec un coussin de protection.',
  'Haut du dos contre le banc, pieds à plat, largeur de hanches.',
  ['Pousse les hanches vers le haut jusqu’à ce que le buste soit parallèle au sol.', 'Serre les fessiers en haut.', 'Redescends lentement.'],
  [['Cambrer en haut', 'Menton rentré, côtes basses.'], ['Pieds trop loin', 'Tibias verticaux en haut.']]);

/* ===== Leg curl ===== */
G('Leg curl assis', 'machine', 2,
  'Règle le dossier pour que tes genoux soient alignés avec l’axe de rotation. Boudin du bas juste au-dessus des talons, boudin du haut serré sur les cuisses.',
  'Assis, dos collé, mains sur les poignées.',
  ['Plie les genoux au maximum en soufflant.', 'Marque une demi-seconde.', 'Remonte en 2 secondes jusqu’à l’étirement.'],
  [['Boudin des cuisses desserré', 'Serre-le : tu ne dois pas bouger.'], ['Amplitude courte', 'Plie au maximum.']]);
G('Leg curl allongé', 'machine', 1,
  'Allongé sur le ventre, genoux juste après le bord du banc, boudin au-dessus des talons.',
  'Hanches collées au banc, mains sur les poignées.',
  ['Ramène les talons vers les fesses.', 'Redescends en 2 secondes.'],
  [['Hanches qui se soulèvent', 'Garde-les collées.'], ['Lancer la charge', 'Contrôle.']]);
G('Leg curl debout unilatéral', 'machine', 1,
  'Genou aligné avec l’axe de rotation, boudin au-dessus du talon.',
  'Debout, cuisse contre le coussin, mains sur les poignées.',
  ['Plie le genou au maximum.', 'Redescends lentement.', 'Change de jambe.'],
  [['Bouger le bassin', 'Reste stable.'], ['Trop vite', 'Contrôle.']]);

/* ===== Mollets ===== */
G('Mollets à la presse (pause en bas)', 'machine', 2,
  'Presse à cuisses. Garde les sécurités en place si la machine le permet.',
  'Seulement l’avant des pieds sur le bas de la plateforme, talons dans le vide. Jambes presque tendues, genoux non verrouillés.',
  ['Laisse descendre les talons au maximum et marque 1 seconde d’étirement.', 'Pousse sur la pointe des pieds le plus loin possible.', 'Redescends en 2 secondes.'],
  [['Rebondir en bas', 'Pause d’1 seconde.'], ['Plier les genoux', 'Jambes presque tendues et fixes.']]);
G('Mollets debout machine', 'machine', 2,
  'Règle les épaulières pour être en appui jambes presque tendues.',
  'Avant des pieds sur la marche, talons dans le vide.',
  ['Descends les talons au maximum, pause 1 seconde.', 'Monte le plus haut possible.', 'Redescends lentement.'],
  [['Demi-amplitude', 'Va du plus bas au plus haut.'], ['Plier les genoux', 'Jambes fixes.']]);
G('Mollets Smith', 'machine', 2,
  'Une marche ou un disque sous l’avant des pieds, barre du Smith sur les épaules.',
  'Avant des pieds sur la marche, talons dans le vide.',
  ['Descends les talons au maximum.', 'Monte sur la pointe des pieds.', 'Redescends lentement.'],
  [['Rebond', 'Pause en bas.'], ['Perte d’équilibre', 'Le Smith aide à rester stable.']]);
G('Mollets assis machine', 'machine', 2,
  'Coussin réglé juste au-dessus des genoux.',
  'Assis, avant des pieds sur la marche.',
  ['Descends les talons au maximum.', 'Monte le plus haut possible.', 'Redescends lentement.'],
  [['Rebond', 'Pause en bas.'], ['Amplitude courte', 'Du plus bas au plus haut.']]);
G('Mollets unilatéral haltère', 'halteres', 2,
  'Une marche, un haltère dans la main du côté travaillé.',
  'Avant d’un pied sur la marche, autre main contre un mur ou une machine.',
  ['Descends le talon au maximum, pause 1 seconde.', 'Monte sur la pointe.', 'Change de jambe.'],
  [['Plier le genou', 'Jambe tendue.'], ['Aller trop vite', 'Contrôle.']]);

/* ===== Abdos ===== */
G('Crunch poulie', 'poulie', 1,
  'Poulie haute, corde.',
  'À genoux face à la poulie, corde tenue de chaque côté de la tête.',
  ['Enroule le dos pour rapprocher les côtes du bassin.', 'Souffle en contractant.', 'Remonte lentement.'],
  [['Tirer avec les bras', 'Les mains restent près de la tête.'], ['Plier aux hanches', 'Enroule le dos, les hanches restent fixes.']]);
G('Relevés de jambes suspendu', 'pdc', 1,
  'Barre fixe.',
  'Suspendu, bras tendus, corps immobile.',
  ['Monte les genoux (ou les jambes tendues) en enroulant le bassin.', 'Redescends lentement sans balancer.'],
  [['Balancer', 'Contrôle la descente.'], ['Monter seulement les cuisses', 'Enroule le bassin vers le haut.']]);
G('Relevés de jambes chaise romaine', 'pdc', 1,
  'Chaise romaine (dossier avec appuis pour les avant-bras).',
  'Avant-bras sur les appuis, dos collé au dossier, jambes pendantes.',
  ['Monte les genoux vers la poitrine en enroulant le bassin.', 'Marque une demi-seconde en haut.', 'Redescends lentement sans balancer.', 'Quand c’est facile : jambes tendues ou petit haltère entre les pieds.'],
  [['Balancer les jambes', 'Descente lente.'], ['Dos qui décolle', 'Reste collé au dossier.']]);
G('Machine abdos', 'machine', 1,
  'Règle le siège pour que les poignées soient à hauteur des épaules.',
  'Dos contre le dossier, pieds calés.',
  ['Enroule le dos vers l’avant.', 'Souffle en contractant.', 'Reviens lentement.'],
  [['Tirer avec les bras', 'Ce sont les abdos qui travaillent.'], ['Trop lourd', 'Amplitude complète d’abord.']]);
G('Roue abdominale', 'pdc', 1,
  'Roue abdominale, à genoux sur un tapis.',
  'Mains sur la roue sous les épaules, dos légèrement arrondi.',
  ['Roule vers l’avant aussi loin que possible sans creuser le dos.', 'Reviens en contractant les abdos.'],
  [['Bas du dos qui se creuse', 'Va moins loin.'], ['Hanches en premier', 'Le corps avance d’un bloc.']]);
G('Crunch inversé', 'pdc', 1,
  'Allongé sur un banc ou au sol.',
  'Mains de chaque côté du banc, genoux pliés.',
  ['Ramène les genoux vers la poitrine en décollant le bassin.', 'Redescends lentement.'],
  [['Élan', 'Mouvement lent.'], ['Bassin qui reste au sol', 'Décolle-le.']]);

/* Paliers réels : machines guidées à plaques (souvent 5 kg), Smith et barres 2,5 kg, haltères 2 kg. Modifiables dans Programme. */
Object.values(EX_LIB).forEach(e => {
  if (e.type !== 'weight') return;
  const q = ExLib.eq(e.name);
  if (q === 'machine' && !/smith/i.test(e.name)) e.step = 5;
});
