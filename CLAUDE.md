# Carnet muscu : résumé complet de l'appli (à lire avant toute modification)

Ce document décrit l'état exact de l'appli au 13 décembre 2026 (version 11, cache `carnet-muscu-v14`, programme `programV` 3). Je vais ensuite t'expliquer les changements que je veux. Lis tout avant de proposer quoi que ce soit. **Mets ce fichier à jour à la fin de chaque lot.**

---

## 1. Qui je suis et comment travailler avec moi

- Franck, 20 ans, 196 cm. Je suis parti de 81 kg et je vise 90 kg : prise de masse sur environ 8 mois, à partir du 4 décembre 2026. Débutant en musculation. Je veux surtout développer le haut du corps (épaules, dos, pecs, bras), mes jambes sont déjà développées.
- Étudiant en Licence à l'IAE Lyon, en alternance :
  - les semaines à Lyon : je fais mes courses, je mange le midi au CROUS, je cuisine avec une plaque et un micro-ondes, salle Fitness Park Lyon Part-Dieu ;
  - le reste du temps : chez mes parents à Paris, salle Fitness Park Malakoff.
- J'utilise un **iPhone**. L'appli est installée sur l'écran d'accueil (PWA).
- **Je ne connais rien au code.** Explique-moi tout simplement, en français, sans jargon. Pose-moi des questions quand c'est flou (avec des choix à cliquer si possible), fais des recherches quand c'est utile, puis code.
- Mes règles d'entraînement (tirées de la recherche, validées le 11 décembre 2026), que l'appli doit respecter :
  - **3 séries** par exercice de base.
  - **Reps** :
    - gros exercices poly-articulaires : 6-10 ;
    - machines poly-articulaires : 6-10 ou 8-12 ;
    - isolation : 8-12 (curls, triceps, leg curl, écartés) ou 10-15 (élévations latérales, face pull, oiseau / reverse pec deck, mollets, abdos, leg extension).
  - **Repos** : 2 min 30 à 3 min sur les gros exercices (150-180 s), 1 min 30 sur l'isolation (90 s).
  - **Effort** :
    - 1-2 reps en réserve à la barre et aux haltères lourds (développé couché, soulevé de terre roumain, développé militaire…) ;
    - échec autorisé sur la dernière série aux machines et aux poulies ;
    - 2 reps en réserve partout pendant les 3 premières semaines (jusqu'au 24 décembre 2026).
  - **Priorité** : milieu d'épaule (faisceau latéral), 12 à 16 séries par semaine. Au maximum 10-11 séries par muscle dans une même séance.
  - **Jambes** : déjà développées, entretien seulement (ne pas augmenter leur volume).
  - **Durée** : 1 h 15 - 1 h 30 par séance, échauffement compris. Préférer les exercices qui étirent le muscle sous charge.
  - **Séances** : 4 par semaine en rotation Push → Pull → Legs → Upper, plus une 5e facultative « Bras & Épaules » quand les 4 sont faites dans la semaine (du lundi au dimanche).
- Compléments : créatine tous les jours, whey **Optimum Nutrition Gold Standard 100% Whey vanille** (30 g = 113 kcal, 24 g de protéines, 1,7 g de glucides, 1,3 g de lipides), et bientôt le gainer **Mutant Mass Extreme 2500**.

## 2. Où est le code, comment publier

- Dépôt GitHub public : **https://github.com/franckray2-cloud/carnet-muscu** (branche `main`).
- Appli en ligne (GitHub Pages) : **https://franckray2-cloud.github.io/carnet-muscu/**. Chaque push sur `main` est en ligne en 1 à 2 minutes.
- Pas de framework, pas d'étape de build : HTML, CSS et JavaScript « vanilla », chargés directement.
- **À chaque mise à jour, il faut obligatoirement :**
  1. changer le numéro du cache dans `sw.js` (aujourd'hui `const CACHE = 'carnet-muscu-v14'` → v15, v16…). Si tu ajoutes une photo dans `img/exercices/`, ajoute-la aussi à la liste `IMGS` de `sw.js`, sinon l'iPhone garde l'ancienne version ;
  2. ajouter tout nouveau fichier JS à la liste `FILES` de `sw.js` et à `index.html` ;
  3. augmenter `APP_VERSION` en haut de `js/app.js` quand la version visible change (elle est affichée tout en bas de l'onglet Programme).
- La mise à jour se fait toute seule : le service worker vérifie s'il y a une nouvelle version à chaque ouverture et toutes les 30 minutes, puis recharge l'appli. Il ne recharge pas pendant un minuteur de repos.
- Messages de commit en français.

## 3. Architecture technique

### Fichiers (chargés dans cet ordre par `index.html`)

| Fichier | Rôle |
|---|---|
| `index.html` | Barre du haut (titre, pastille « Hors ligne », lieu Lyon/Paris, bouton **💬 Coach**), zone `#view`, minuteur de repos (−15 s, +30 s, Passer), 5 onglets, feuille modale `#sheet`, toast |
| `styles.css` | Thème sombre, mobile d'abord. Variables CSS (`--mp`, `--ms`, `--mb`, `--mbody` pour les couleurs des muscles), cartes, `#sheet.tall` (86vh, pour le coach) |
| `sw.js` | Service worker : hors ligne. Fichiers de l'appli servis depuis le cache puis mis à jour en arrière-plan ; la page elle-même passe d'abord par le réseau (2 s max). Depuis la version 10, les 218 photos d'exercices (`img/exercices/`, liste `IMGS`) sont mises en cache dès l'installation (environ 4 Mo) ; l'ancien cache `carnet-muscu-img` est supprimé. Gemini, Open Food Facts et les vidéos YouTube toujours en direct |
| `manifest.webmanifest` + `icons/` | Installation sur l'écran d'accueil |
| `js/exercises.js` | Bibliothèque d'exercices, schéma des muscles (SVG), type de matériel (`ExLib.eq`), étirement (`ExLib.stretch`), `heavyFree` |
| `js/guides.js` | Fiches coach de **tous** les exercices (`EX_GUIDES`) : matériel, étirement (0-2), réglages, placement, mouvement, erreurs. Fixe aussi les paliers réels (machines guidées : 5 kg). Doit être chargé juste après `exercises.js` |
| `js/fiches.js` | Fiches approfondies des 115 exercices (versions 8-9) : `F(nom, { mu, r, pl, arms, mv, sense, wrong, er })` complète `EX_GUIDES`. `mu` = muscles expliqués simplement, `arms` = coudes et bras (angles, ce qui bouge), `sense` = « Tu dois sentir… », `wrong` = [[où ça tire, cause probable, correction]]. Réglages des machines donnés par rapport au corps, jamais en numéro de cran. Chargé juste après `guides.js` |
| `js/videos.js` | Version 10 : `EX_VIDEOS` (nom → `{ id, ch, t }`), une vidéo YouTube courte (< 5 min) par exercice, vérifiée par oEmbed le 13 décembre 2026 (existe, intégrable, titre conforme). `IMG_CREDITS` : source, auteur, licence et lien des photos. Chargé après `fiches.js`. Ne fait pas partie de la sauvegarde |
| `js/data.js` | Programme par défaut v3 (`buildDefaultProgram`, `PROGRAM_V = 3`, 4 séances + « Bras & Épaules » + versions B), aliments, collations, cibles, gainer, whey, modèles Gemini |
| `js/courses-data.js` | Planning Lyon/Paris, CROUS, magasins, base de prix (avec durée de conservation `life`, `frozen`, `cat: 'viande'`, `longDlc`), produits de remplacement |
| `js/recettes.js` | 37 recettes structurées (`RECIPES`) : plats de session 1 et 2, express, petit-déj, collations ; `CUISINES`, `SIDES` (féculents cuits au moment), `BURRITO`, `RICE_WARNING` |
| `js/store.js` | État, sauvegarde `localStorage`, migration, export/import, petites fonctions dates/nombres |
| `js/coach.js` | Coach « automatique » sans IA : suggestion de charge, comparaison des séances, poids et ajustement des calories |
| `js/gemini.js` | Tous les appels à l'API Gemini |
| `js/courses.js` | Planning Lyon/Paris, prix, remplacements (Mes produits) |
| `js/semaine.js` | Moteur « Ma semaine à Lyon » : `Stay` (arrivée/départ), `Menus` (choix et rotation des plats), `Freezer`, `WeekPlan.build` (plan jour par jour + liste de courses optimisée), `CookSteps` (étapes de la session cuisine) |
| `js/app-courses.js` | Écran Courses : ma semaine, congélateur, liste, plan jour par jour, mode session cuisine, inventaire de départ, matériel, recettes, réglages |
| `js/app-seance.js` | Fiche exercice (coach), « Changer » rangé par matériel, vérification des séries (`setIssues`), « Salle bondée », « Envie de changer » (version B), calculateur de disques |
| `js/app-meals.js` | Photo de repas avec questions, détail aliment par aliment, compléments (créatine, whey, gainer), rappel calories |
| `js/app-coach.js` | Coach IA en conversation, actions applicables, « Demandes pour Claude » |
| `js/app.js` | Cœur de l'interface : rendu des onglets, séance en cours, minuteur, repas, progrès, programme, actions, démarrage, service worker |

### Conventions de code

- `'use strict'` partout. Toutes les variables sont globales et partagées entre fichiers (pas de modules).
- État global `S` (dans `app.js`), sauvegardé avec `save()`. État d'interface non sauvegardé : `ui`.
- Rendu : chaque onglet a une fonction `renderXxx()` qui renvoie du HTML sous forme de texte, puis `render()` l'injecte dans `#view`. Toujours échapper les textes avec `esc()`.
- Événements par délégation : les boutons ont `data-act="nom"`, les champs `data-input="nom"`, les listes et cases à cocher `data-change="nom"`. Les actions sont rangées dans des objets fusionnés au démarrage :
  `Object.assign(ACT, COURSES_ACT, SEANCE_ACT, MEAL_ACT, COACH_ACT)`, `Object.assign(INPUT, SEANCE_INPUT, MEAL_INPUT, COACH_INPUT)`, `Object.assign(CHANGE, COURSES_CHANGE, SEANCE_CHANGE)`.
- Feuilles modales : `openSheet(html)` et `closeSheet()`. Messages courts : `toast(texte)`.
- Nombres affichés à la française avec `fmtNum()`, saisis avec `parseNum()` (accepte la virgule). Dates au format `'AAAA-MM-JJ'` (`todayKey()`, `addDays()`, `fmtDate()`).

### Données sauvegardées (`localStorage`, clé `carnet-muscu-v1`)

```
S = {
  settings: { geminiKey, geminiModel },
  targets: { kcal 3600, prot 180, fat 110, carb 470, startWeight 81, targetWeight 90,
             startDate '2026-12-04', months 8, milestones [84, 87, 90] },
  program: { rotation ['push','pull','legs','upper'], optional ['bras'],
             sessions: { push|pull|legs|upper|bras: { name, exercises: [
               { id, sets, repMin, repMax, rest (s), muscles, note,
                 variants: [{ name, type 'weight'|'assisted'|'bodyweight', step (kg) }] } ] } },
             b: { push|pull|legs|upper: [ exercices de la version B, même format ] } },
  workouts: [{ id, date, startedAt, endedAt, sessionKey, sessionName, version 'A'|'B',
               exercises: [{ exId, name, type, step, repMin, repMax, setsTarget, rest,
                             sets: [{ load, reps, rir? }] }],
               summary: [{ name, type, sets, prevSets, status, nextSug { kind, target, reason, rangeChanged }, next }] }],
  currentWorkout: null | séance en cours (avec timerEnd pour reprendre le minuteur),
  meals: [{ id, date, time, name, k, p, c, f, items?, advice?, source? }],
  supplements: { 'AAAA-MM-JJ': { creatine: true, ... } },
  weights: [{ date, kg }],
  firstWorkoutDate, lastAdjust,
  planning: { weeks: [{ id, start, end, note }], overrides: { date: 'lyon'|'paris' }, gyms: { lyon, paris } },
  courses: { store, coefs, stock, swap, exclude, prices, priceDates, bought, boughtWeek,
             parisBought, crous {leger, normal, copieux}, wheyDoses,
             freezerSlots 2, freezer: [{ id, name, recipe, form 'burritos'|'', portions, frozen, days, eaten, arrival }],
             stays: { idSemaine: { arrive 'sam'|'dim', leave 'ven'|'sam', skipWed, busy, noCrous {date}, s1, s2, done {s1, s2}, inventory } },
             gear: { asked, have { faitout, poele, boites, alu, marqueur, sacs } }, cooking: null | { wid, which, step, timers },
             (anciens champs gardés mais plus utilisés : budget, eco, days, crousDays) },
  programV: 3, ideas: [ textes pour Claude ], chat: [ messages du coach ],
  gainer: { name, doseG 285, k 1070, p 30, c 230, f 5, milkMl 500, have false },
  whey: { name, doseG 30, k 113, p 24, c 1.7, f 1.3, milkMl 500 }
}
```

- La première variante (`variants[0]`) est l'exercice « principal ». Les autres sont les alternatives.
- `migrate()` dans `store.js` complète les anciennes sauvegardes. **Tout nouveau champ doit y être ajouté**, sinon l'appli peut planter chez moi avec mes données existantes. Pour changer le programme de tout le monde, augmenter `PROGRAM_V` (data.js).
- Avec `programV` 3, `upgradeProgram()` remplace l'ancien programme par le nouveau. Les anciens exercices du même mouvement et de la même séance sont ajoutés en alternatives. L'historique est rangé par **nom d'exercice** : charges et records sont conservés.
- Export JSON sans la clé Gemini ; l'import vérifie le fichier puis le passe dans `migrate()`.
- **Mes données ne sont que sur mon téléphone.** Ne jamais changer la clé `carnet-muscu-v1` ni casser la compatibilité.

## 4. Ce que fait l'appli, onglet par onglet

### 🏋️ Séance

- **Avant la séance :**
  - prochaine séance de la rotation (on peut en choisir une autre parmi les 4) et salle du jour ;
  - liste des exercices avec muscles, séries × reps et repos ;
  - bouton **👥 Salle bondée** : pour chaque exercice qui n'est pas déjà aux haltères ou à la poulie, propose l'alternative aux haltères ou à la poulie qui étire le mieux. On décoche ce qu'on veut garder, puis « Commencer ». L'historique reste rangé par exercice réellement fait ;
  - bouton **🔀 Envie de changer** : version B de la séance (`program.b`), mêmes muscles, autres exercices. Si l'une des 2 dernières séances du même type était déjà en B, un message explique que la progression vient de la répétition (au maximum 1 fois sur 3). La séance est enregistrée avec `version: 'B'` ;
  - carte **🎁 Séance facultative « Bras & Épaules »** : toujours visible et lançable d'un clic. Si Push, Pull, Legs et Upper ne sont pas toutes faites dans la semaine du lundi au dimanche (`rotationDoneThisWeek`), elle affiche « Conseillée après tes 4 séances de la semaine ». Elle n'entre pas dans la rotation ;
  - bandeau de phase : jusqu'au 24 décembre, 2 reps en réserve partout ; ensuite, 1-2 reps en réserve en charge libre lourde, échec sur la dernière série aux machines et poulies.
- **Pendant la séance, pour chaque exercice :**
  - photo, ⓘ (fiche coach), **↻ Changer**, muscles, la dernière fois ;
  - carte **« Aujourd'hui »** avant les séries, puis **« Prochaine fois »** quand toutes les séries sont validées : charge × fourchette, verdict ⬆️ MONTER / ➡️ GARDER / ⬇️ BAISSER, et la raison en une phrase ;
  - ligne 🎯 d'effort (`Coach.effort`) ;
  - séries d'approche 🔥, kg / reps, ✔︎, minuteur, RIR (0 / 1 / 2 / 3+), ± série, 🏋️ Disques.
- **Vérification de chaque série** (`setIssues`) : si quelque chose cloche, l'appli affiche « 🤔 On vérifie ? » avec des gros boutons « Oui c'est bon » / « Corriger » (et « Oui, et X kg à la série suivante » quand c'est utile). Elle vérifie :
  - une charge à 0 sur un exercice avec poids ;
  - plus de ±30 % d'écart avec la dernière fois (et « un zéro en trop ? » au-delà de ×5) ;
  - une charge énorme sans historique ;
  - des reps ≥ max + 3 (trop léger : propose de monter) ou ≤ min − 3 (trop lourd : propose d'alléger) ;
  - une grosse chute de reps à la même charge ;
  - un RIR « 3+ » alors que les reps sont sous le minimum.
- **Fiche exercice (ⓘ)** :
  - depuis la version 8 : 💪 Ce qui travaille, ⚙️ Réglages, 🧍 Placement, 🦾 Coudes et bras, ▶️ Le mouvement, ✅ Tu dois sentir, 🩹 Si ça tire ailleurs (cause probable → correction), ⚠️ Erreurs fréquentes ;
  - badge du matériel (Machine guidée / Poulie / Haltères / Barre / Poids du corps) et « 🧲 étire bien le muscle » ;
  - schéma des muscles ;
  - ⚙️ Réglages, 🧍 Placement, ▶️ Le mouvement, ⚠️ Erreurs fréquentes ;
  - photos (copiées dans `img/exercices/`, marchent sans réseau) ;
  - 🎬 La vidéo : lecteur youtube-nocookie intégré ; hors connexion, message « la vidéo s'affichera quand tu auras internet » ;
  - 🎯 Dans ton programme (séries, reps, repos, effort) ;
  - bouton « 🔎 Chercher d'autres vidéos (YouTube) », record.
- **Programme → Crédits des images et vidéos** : source, auteur, licence et lien de chaque photo, chaîne et titre de chaque vidéo.
- **↻ Changer** : alternatives du même mouvement, rangées par matériel. Les groupes et les exercices qui étirent le plus passent en premier. Choix « Aujourd'hui » ou « Pour toujours » (marche aussi pour la version B).
- **Fin de séance** : résumé (▲ / = / ▼ / ★) avec la carte « Prochaine fois » de chaque exercice, et « ✨ Bilan par Gemini ».
- **Types d'exercice** :
  - `weight` : charge ;
  - `assisted` : assistance, moins = progrès ;
  - `bodyweight` : lest.
- **Suggestion de charge** (`Coach.suggest` → `suggestFrom`, double progression, palier réel de l'exercice) :
  - **fourchette changée** depuis la dernière fois : charge recalculée à partir du 1RM estimé (Epley), ramenée au milieu de la nouvelle fourchette et arrondie au palier inférieur, avec « 🔄 Nouvelle fourchette : charge recalculée ». Les séances faites avec l'ancienne fourchette ne comptent pas comme « sous le minimum » ;
  - toutes les séries au haut de la fourchette : on monte d'un palier (pour l'assistance, on baisse) ;
  - RIR ≥ 3 partout : trop facile, on monte ;
  - sous le minimum **une** fois : on garde (« ça arrive ») ;
  - sous le minimum **deux** séances de suite : on baisse d'un palier, ou d'environ 10 % si on est très en dessous ;
  - séries manquantes : on garde ;
  - sinon : on garde et on ajoute des reps.

### 🍽️ Repas

- Barres du jour : calories, protéines, glucides, lipides par rapport aux objectifs. On peut naviguer de jour en jour.
- **Ajouter un repas :**
  - **📷 Photo (Gemini)** : Gemini estime chaque aliment. S'il a un doute, il pose jusqu'à 2 séries de questions, avec des boutons de réponse et du texte libre. Ensuite on voit le détail aliment par aliment, et on peut modifier les grammes, ce qui recalcule tout ;
  - **🔍 Code-barres** : caméra, avec la base Open Food Facts ;
  - **📋 Liste d'aliments** : environ 34 aliments de base, avec portions ;
  - **✏️ Saisie manuelle** ;
  - **🍽️ Repas CROUS** (léger / normal / copieux) : carte dédiée les jours de semaine à Lyon. Depuis la version 5, elle affiche aussi le conseil du jour tiré du plan des courses (quels accompagnements prendre, quoi emporter).
- **Compléments** :
  - créatine à cocher, avec le nombre de jours d'affilée ;
  - whey « + Prise » : ½, 1 ou 2 doses, dans l'eau ou le lait (le lait ajoute ses calories, calcul avec du lait demi-écrémé, 500 ml par défaut). Valeurs de ma whey modifiables dans Programme → Compléments (`S.whey`). `applyWhey()` (data.js) recopie ces valeurs dans `WHEY_DOSE`, la base de prix des courses et les idées de collation, au démarrage et à chaque `save()`. Les repas déjà enregistrés ne changent pas ;
  - gainer « + Prise » : ¼, ½, ¾ ou 1 dose, dans l'eau ou le lait, ou en grammes. Les calories sont ajoutées comme un repas.
- **Suggestions** de collations selon ce qui reste et l'heure (12 idées sans IA), et « ✨ Idées par Gemini ».
- **Rappel calories** : à partir de 17 h, bandeau si j'ai plus de 500 kcal de retard. Dans Programme, explication pour créer un rappel avec l'automatisation Raccourcis de l'iPhone : une PWA iOS ne peut pas envoyer de notifications toute seule.

### 🛒 Courses & semaine (refait le 12 décembre 2026)

Ma vie à Lyon : j'arrive le samedi ou le dimanche, je repars le vendredi soir ou le samedi. **Un seul plein de courses en arrivant.** Les produits secs restent au placard, le frais doit être fini avant de partir. Plaque 3 feux + micro-ondes, congélateur de colocation (2 places par défaut, réglable de 1 à 8). Midi en semaine : CROUS à 1 € (plat + 2 accompagnements). 2 sessions cuisine : une grosse le jour d'arrivée (1 h 30 - 2 h), une petite le mercredi soir (30-40 min). Budget : le moins cher possible tant que 3 600 kcal et 180 g de protéines sont tenus. Matériel déclaré : poêle et 6 boîtes, pas de faitout (l'appli le conseille).

- **Lieu de la semaine** (Lyon ou Paris) et carte Paris (conseils + extras) : inchangés.
- **🧰 Matériel conseillé** (une seule fois, puis bouton « Matériel ») : faitout 5 L, poêle, boîtes en verre peu profondes, alu, marqueur, sacs de congélation. Calcule ce qui manque.
- **🗓️ Ma semaine à Lyon** : jour d'arrivée (sam/dim) et de départ (ven soir/sam) en un clic. L'appli compte les repas :
  - jour d'arrivée : midi (repas d'arrivée), collation, dîner, soir ;
  - jours suivants : petit-déj, midi (CROUS en semaine IAE, sinon plat maison), collation, dîner, soir ;
  - départ vendredi soir : petit-déj, CROUS, vide-frigo pour la route ; départ samedi : petit-déj + omelette vide-frigo.
  - Plats des 2 sessions : choisis automatiquement (les moins chers, jamais ceux de la semaine précédente, cuisine différente entre les 2). Bouton « Changer ». Case « Je saute la session du mercredi ».
- **Règles de sécurité (strictes, ANSES / sante.fr / Santé Canada)** :
  - frigo 3 jours (jour de cuisson = jour 0) : la session 1 couvre jusqu'à J+3, la session 2 (mercredi) couvre jusqu'au samedi ;
  - au froid moins de 2 h après la cuisson, boîtes peu profondes ;
  - congélateur 60 jours pour les plats (2-3 mois), 30 jours pour les burritos ; jamais recongeler ;
  - féculents toujours cuits au moment ; avertissement riz cuit à l'avance (burritos) ;
  - session 2 : légumineuses, œufs, conserves, saucisses fumées (date limite longue). Viande crue utilisée mercredi → note « vérifie la date limite » ou « à congeler en rentrant ».
- **🧊 Congélateur** : boîtes avec contenu, date, date limite ; jamais plus que le nombre de places. La session 1 « cuisine double » pour remplir les places libres (2 boîtes max). Repas d'arrivée = boîte marquée (inventaire) ou la plus ancienne ; s'il ne reste rien, la session 2 fait 1 portion de plus. Une boîte qui expirerait avant le séjour suivant est placée d'office dans le plan. « Mangé » retire une boîte. Elle reste dans l'historique (pour que le plan de la semaine reste stable) et l'inventaire de départ efface celles mangées depuis plus de 120 jours.
- **⏱️ Semaine chargée** (version 7, `stay.busy`) : interrupteur par semaine « Semaine chargée (partiels, pas le temps) ».
  - Aucune session cuisine (bouton Session cuisine bloqué). Dîners et repas du week-end : boîtes du congélateur d'abord, puis 8 recettes « 10 min » (tag `rapide`) triées par coût par calorie : chili con carne et riz minute, lasagnes et pain, wraps poulet rôti (sans cuisson), semoule au thon, sandwichs jambon-fromage (sans cuisson), riz minute et œufs au micro-ondes, pâtes jambon-fromage, quesadillas.
  - Riz en sachet micro-ondes (stérilisé en usine), jamais de riz cuit à l'avance.
  - Petit-déj overnight oats préparés la veille ; le soir, shake (300 ml de lait, whey, 40 g d'avoine, banane) au lieu du fromage blanc ; la whey du CROUS passe dans ce shake (2 doses par jour).
  - Le surcoût par rapport à la même semaine normale est affiché (`plan.extra` : ce que je mange et la caisse). Sur la semaine d'exemple : environ +3 € mangés, la caisse est même un peu moins chère (pas de viande à cuisiner).
  - 5 produits ajoutés (estimations) : riz cuit en sachet, chili con carne en boîte de 400 g, émincés de poulet rôti, jambon blanc, lasagnes en barquette de 400 g. Nouveau rayon « Traiteur ».
- **🎒 Kit trajet** (version 6) : le jour d'arrivée et le jour du départ ont un kit pour atteindre l'objectif (shaker de whey en poudre sèche, eau ajoutée au moment de boire ; bananes ; tartines pain de mie + beurre de cacahuète ; ½ dose de gainer au lieu de la whey si « J'ai mon gainer » est coché dans Programme → Compléments).
  - Arrivée : carte « 🎒 À acheter à Paris avant de partir » avec prix (`plan.parisLines`). Le reste des paquets (pain, beurre de cacahuète) part à Lyon et est déduit de la liste de Lyon.
  - Départ (vendredi soir ou samedi) : le kit est acheté avec les courses de Lyon, puis complété par le vide-frigo.
- **📅 Plan jour par jour** : chaque repas avec sa source (CROUS / frigo / tout juste cuisiné / congélateur / express / préparé la veille / vide-frigo), date limite des boîtes, féculent à cuire, conseil CROUS du jour (2 accompagnements : fromage + laitage si la journée manque de protéines, etc.) et ce qu'il faut emporter (shaker de whey si 2 doses par jour, skyr si besoin). Bouton « Pas de CROUS » pour un jour férié. Total kcal / protéines par jour.
- **Ajustement automatique** des jours complets : fromage blanc le soir puis skyr au CROUS pour les protéines, tartines pour les calories. Les paquets arrondis au-dessus sont répartis sur la semaine (fromage blanc, lait, pain), le reste va au vide-frigo.
- **👨‍🍳 Mode session cuisine** (`S.courses.cooking`, reprend après fermeture) : étapes une par une avec quantités totales, gros boutons, minuteurs multiples (bip ; la vibration ne marche pas sur iPhone), écran gardé allumé (wake lock), étiquettes à écrire sur chaque boîte (contenu + date + « FRIGO, à manger au plus tard le… » ou « CONGÉLATEUR »). « Terminé » range les boîtes au congélateur.
- **🛒 Liste de courses** par rayon : paquets, prix, notes (date limite, congélation, fruits pas trop mûrs), plan B du placard (pâtes + thon), épices de la semaine, doses de whey. Total à la caisse, ce qui est vraiment mangé et le coût par jour (+ CROUS à 1 €). « Mon placard à Lyon » : produits secs déjà là.
- **📦 Inventaire de départ** : placard, congélateur (mangé / repas d'arrivée), frais restant avec alerte. Bannière la veille et le jour du départ.
- **🍳 Recettes** : 44 recettes (37 + 7 « 10 min » de la semaine chargée, version 7) : 13 plats de session qui se congèlent (9 pour la session 1, 4 pour la session 2), 13 express, 4 petit-déj (les œufs brouillés au micro-ondes sont aussi un express), 7 collations, 1 vide-frigo. 4 cuisines : africaine/antillaise, tex-mex, asiatique/indienne, italienne/française ; filtres, cuisine, macros et coût par portion calculés depuis les ingrédients.
- **🥇 Protéines par prix** : prix pour 100 g de protéines (lentilles, fromage blanc, cuisses de poulet, œufs, thon…).
- Magasins : Lidl, Aldi, Carrefour (ajouté en version 11, coefficient 1,12 estimé), Super U, Franprix (coefficient de prix pour chacun ; les anciennes sauvegardes reçoivent le coefficient Carrefour par défaut via `migrate()`).
- Gardés : photo du ticket (Gemini), prix et coefficients des magasins, Mes produits (remplacements, « Je n'aime pas »), prix par code-barres.
- **Base de prix** (54 produits : 28 frais, 26 du placard) : 18 produits de base, 17 de remplacement, 19 ajoutés pour les recettes (cuisses de poulet, bœuf haché 15 %, saucisses fumées, oignons, carottes, poivrons, citrons, ail, emmental, beurre, lentilles corail, tomates concassées, concentré, lait de coco, petits pois, moutarde, bouillon, sauce soja, miel). Estimations Lidl, à corriger avec les tickets.
- **Repas** (seul changement hors Courses) : la carte CROUS affiche le conseil du jour tiré du plan.

### 📈 Progrès

- Saisie des pesées. Courbe : moyenne sur 7 jours, pesées, ligne du plan et repères 84 / 87 / 90 kg. Zoom sur tout le plan.
- Statut : en avance, dans le plan ou en retard (écart de plus ou moins 0,5 kg).
- **Ajustement des calories** : après 4 semaines, en ignorant les 2 premières (eau liée à la créatine), l'appli calcule le rythme de prise de poids :
  - plus de 1,5 kg par mois : −200 kcal ;
  - moins de 0,8 kg par mois : +200 kcal ;
  - au plus une fois tous les 14 jours.
- Graphique par exercice : 1RM estimé (formule d'Epley) ; assistance pour les exercices assistés ; reps totales au poids du corps.
- Historique des séances, dépliable et supprimable.
- *Cet onglet n'a pas été amélioré lors de la dernière grosse mise à jour.*

### ⚙️ Programme et réglages

- Édition du programme par séance : ordre (↑ ↓), suppression, ajout. Fiche d'édition : nom, type, palier, séries, reps, repos, muscles, note et alternatives.
- Objectifs (calories, macros, poids de départ et cible, date, durée, repères), avec une vérification de la cohérence des macros.
- **Demandes pour Claude** : les idées notées par le coach, avec des boutons pour les copier ou les partager.
- Planning Lyon/Paris (semaines modifiables, noms des salles), réglages des courses (valeurs CROUS, coefficients des magasins, doses de whey), réglages du gainer, explication du rappel calories.
- Gemini : clé API Google AI Studio (gardée uniquement sur le téléphone), choix du modèle, « Lister les modèles ».
- Sauvegarde : exporter et importer en JSON. Réinitialiser le programme, ou tout effacer.

### 💬 Coach IA (bouton en haut à droite)

- Conversation avec Gemini. À chaque message, il reçoit un long contexte (`coachContext()`) :
  - mon profil, ma méthode, les salles, le lieu du jour ;
  - mes objectifs et ce que j'ai mangé aujourd'hui et sur 7 jours, mon poids et l'ajustement ;
  - mon programme avec les identifiants des exercices, mes 10 dernières séances avec le RIR ;
  - la liste de tous les exercices de la bibliothèque.
- Boutons de questions rapides. Il garde les 20 derniers messages.
- Il peut **proposer des actions** que je valide d'un clic (Appliquer / Non merci) :
  - remplacer, modifier, ajouter ou supprimer un exercice ;
  - modifier les objectifs.
- Si je demande une nouvelle fonction qu'il ne peut pas faire lui-même, il crée une action `idee_claude`, ajoutée automatiquement à « Demandes pour Claude ».

## 5. Bibliothèque d'exercices (`js/exercises.js`)

- **19 groupes de mouvements** (`EX_GROUPS`). Chaque groupe a un libellé, indique si c'est un gros exercice ou de l'isolation, ses muscles principaux et secondaires, et 3 conseils. Les groupes :
  - développé pecs, développé incliné, développé épaules, élévations latérales, écarté ;
  - extension triceps au-dessus de la tête, triceps/dips ;
  - tirage vertical, rowing, pull-over, arrière d'épaule ;
  - curl biceps, curl marteau ;
  - squat/presse, leg extension, soulevé de terre roumain, leg curl, mollets, abdos.
- **115 exercices** (`EX_LIB_RAW`) : `nom → [groupe, photo (ou null), type, palier, muscles principaux, astuce]`. Les alternatives d'un exercice sont les autres exercices du même groupe. Le 11 décembre 2026, 9 exercices ont été ajoutés pour couvrir plus de types de matériel : pompes pieds surélevés, pompes piquées (sans photo), dips aux barres parallèles, pompes serrées, rowing inversé, pull-over barre EZ, presse à cuisses unilatérale, mollets unilatéral haltère, relevés de jambes chaise romaine.
- **Chaque exercice a une fiche dans `js/guides.js`**. Tout nouvel exercice doit en recevoir une avec `G(nom, matériel, étirement, réglages, placement, [étapes], [[erreur, correction]])`.
- Paliers : haltères 2 kg (1 kg pour les élévations et l'oiseau), barre et Smith 2,5 kg, machines guidées 5 kg, poulies 2,5 kg (modifiables dans Programme).
- Photos : base libre de droits « free-exercise-db » (The Unlicense), copiées et réduites dans `img/exercices/<id>-0.jpg` et `-1.jpg` (`EX_IMG_BASE`). Vérifiées une par une le 13 décembre 2026. Changements : tractions assistées → `Band_Assisted_Pull-Up`, dips aux barres → `Dips_-_Chest_Version`. Pas de photo pour élévations latérales poulie basse et machine (les photos libres trouvées étaient fausses ou de sites interdits) ni pour pompes piquées : la fiche montre la vidéo.
- Sources d'images autorisées, dans l'ordre : free-exercise-db, wger.de (CC-BY-SA, crédit), Everkinetic, Wikimedia Commons (CC0 / CC-BY / CC-BY-SA). **Interdit** : Google, sites de coachs (ex. Fitness Volt, même repris sur wger), banques d'images payantes, WorkoutLabs.
- Fonctions de `ExLib` :
  - `get`, `info`, `alternatives` ;
  - `isCompound` (gros exercice ou non), `restFor` (150 s pour un gros exercice, 90 s pour l'isolation) ;
  - `eq` (type de matériel), `stretch` (étirement 0-2), `heavyFree` (gros exercice à la barre ou aux haltères) ;
  - `ytUrl` (lien de recherche YouTube), `usesBar` (exercice à la barre).
- `bodyMapSvg()` dessine le schéma du corps, de face et de dos.
- `EQ_LABELS` et `EQ_ICONS` : libellés et icônes du matériel. L'ancienne méthode lourde (`HEAVY`, `applyHeavyScheme`) a été supprimée.

### Programme par défaut (v3, validé le 11 décembre 2026)

Repos : 180 s pour le développé couché barre, la presse et le soulevé de terre roumain ; 150 s pour les autres gros exercices ; 90 s pour l'isolation.

- **Push** (≈ 1 h 13) :
  - développé couché barre 3 × 6-10 ;
  - développé incliné haltères 3 × 6-10 ;
  - développé militaire haltères assis 3 × 6-10 ;
  - élévations latérales poulie basse **4** × 10-15 ;
  - écarté poulie vis-à-vis 3 × 8-12 ;
  - extension triceps au-dessus de la tête poulie 3 × 8-12 ;
  - extension triceps corde 3 × 8-12.
- **Pull** (≈ 1 h 10) :
  - tirage vertical prise large 3 × 6-10 ;
  - rowing poitrine appuyée machine 3 × 8-12 ;
  - tirage horizontal poulie prise serrée 3 × 8-12 ;
  - élévations latérales haltères 3 × 10-15 (elles remplacent le pull-over, qui reste en alternative) ;
  - face pull 3 × 10-15 ;
  - curl incliné haltères 3 × 8-12 ;
  - curl marteau 3 × 8-12.
- **Legs** (entretien, ≈ 1 h 08) :
  - presse à cuisses 3 × 6-10 ;
  - soulevé de terre roumain barre 3 × 6-10 ;
  - leg curl assis 3 × 8-12 ;
  - leg extension 3 × 10-15 ;
  - mollets à la presse 3 × 10-15 ;
  - crunch poulie 3 × 10-15 ;
  - élévations latérales machine 3 × 10-15.
- **Upper** (≈ 1 h 24) :
  - chest press machine 3 × 8-12 ;
  - tractions assistées 3 × 6-10 ;
  - rowing haltère un bras 3 × 8-12 ;
  - élévations latérales machine 3 × 10-15 ;
  - dips assistés 3 × 6-10 ;
  - curl bayesian poulie 3 × 8-12 ;
  - barre au front EZ 3 × 8-12 ;
  - reverse pec deck 3 × 10-15.
- **Bras & Épaules** (facultative, ≈ 50 min) :
  - élévations latérales haltères 3 × 10-15 ;
  - oiseau haltères 3 × 10-15 ;
  - curl pupitre machine 3 × 8-12 ;
  - extension nuque haltère 3 × 8-12 ;
  - curl corde poulie prise marteau 3 × 8-12 ;
  - extension triceps barre droite poulie 3 × 8-12.
- **Versions B** :
  - **Push B** : développé couché haltères, développé incliné Smith, shoulder press machine, élévations latérales haltères (4 séries), pec deck, extension nuque haltère, extension triceps barre droite poulie ;
  - **Pull B** : tractions assistées, rowing haltères banc incliné, rowing machine, élévations latérales machine, reverse pec deck, curl bayesian poulie, curl corde poulie prise marteau ;
  - **Legs B** : hack squat, soulevé de terre roumain haltères, leg curl allongé, leg extension unilatéral, mollets debout machine, relevés de jambes chaise romaine, élévations latérales poulie basse ;
  - **Upper B** : développé Smith, tirage vertical prise neutre, rowing poulie unilatéral, élévations latérales haltères, dips machine, curl haltères debout, extension triceps poulie haute, face pull.

**Volume par semaine** (séries directes) :

| Muscle | 4 séances | Avec la 5e |
|---|---|---|
| Milieu d'épaule | 13 | 16 |
| Pecs | 12 | 12 |
| Dos | 15 | 15 |
| Triceps | 12 | 18 |
| Biceps | 9 | 15 |
| Arrière d'épaule | 6 | 9 |
| Jambes | 6 séries par muscle | 6 séries par muscle |

Pas de supersets : chaque séance tient en moins de 1 h 30.

(Mon programme réel peut différer : je peux le modifier dans l'appli ou via le coach. Les versions B ne se modifient pas encore dans l'onglet Programme.)

## 6. Intelligence artificielle (Gemini, `js/gemini.js`)

- API `generativelanguage.googleapis.com/v1beta`. Ma propre clé gratuite Google AI Studio, saisie dans l'appli.
- Modèles proposés : `gemini-2.5-flash` (par défaut), `gemini-2.5-flash-lite`, `gemini-3-flash-preview`, `gemini-flash-latest`.
- `generate(state, parts, { schema, system, contents, temperature })` : réponse JSON forcée avec `responseSchema` quand un schéma est donné.
- Fonctions :
  - `analyzeMealQA` (photo de repas + questions, schéma `MEAL_SCHEMA`) ;
  - `analyzeMeal` (ancienne version simple) ;
  - `workoutReview` (bilan de séance) ;
  - `analyzeReceipt` (ticket de caisse) ;
  - `mealIdeas` ;
  - `coachChat` (schéma `COACH_SCHEMA` : texte + actions).
- Messages d'erreur en français et clairs : clé invalide, quota atteint, modèle introuvable, hors ligne…
- Autres services en ligne : Open Food Facts (code-barres des repas), Open Prices (prix par code-barres), YouTube (vidéos des fiches). Tout le reste marche hors ligne, photos comprises.

## 7. Limites connues et points à surveiller

- **Pas encore testé en vrai sur mon iPhone avec ma clé Gemini :** le coach IA, les questions de la photo de repas, la caméra. Tout a été testé dans un navigateur, avec des réponses simulées.
- Les valeurs du gainer (285 g = 1070 kcal pour une dose de 4 mesures) viennent de l'étiquette trouvée en ligne. Je dois les vérifier sur mon pot quand je l'aurai acheté (Programme → Compléments).
- Les prix des courses sont des estimations Lidl (cuisses de poulet ≈ 4,49 € le kg, à vérifier), à corriger avec mes tickets.
- Le plan des courses est calculé par règles (pas un vrai solveur) : il vise les objectifs à ±5 % sur les jours complets et part des produits les moins chers.
- Les valeurs du CROUS (900 kcal, 35 g de protéines par défaut) sont des estimations modifiables dans Programme → Courses.
- iPhone : pas de vibration (Safari ne la gère pas), seulement le bip. Pas de vraies notifications (d'où l'astuce avec Raccourcis). Le minuteur peut être mis en pause par iOS si l'écran se verrouille ; il se recale au retour dans l'appli.
- Les fiches coach sont génériques : les machines de Fitness Park varient selon les marques.
- Les paliers des machines (5 kg) peuvent ne pas correspondre à ta salle : corrige-les dans Programme.
- Les versions B et la séance « Bras & Épaules » ne s'éditent pas encore dans l'onglet Programme : la séance bonus s'y édite, pas les versions B.
- Les données ne sont que dans le téléphone : il faut exporter une sauvegarde régulièrement.
- Le 11 décembre 2026, un bug a été corrigé : l'appli plantait au démarrage si elle s'ouvrait sur l'onglet Programme (`APP_VERSION` était utilisée avant d'être déclarée).

## 8. Historique des versions

1. Première version : séance, repas (photo Gemini, code-barres, liste, manuel), progrès, programme, hors ligne.
2. Courses & semaine : planning Lyon/Paris, CROUS, liste de courses avec budget, prix, ticket, plan cuisine.
3. Grosse mise à jour :
   - coach IA ;
   - fiches exercices (photos, muscles, conseils, YouTube), environ 115 alternatives et le bouton « Changer » ;
   - méthode 3 × 6-10 lourd avec repos 3 min 30 / 2 min 30 ;
   - séries d'approche, RIR, calculateur de disques, chrono ;
   - gainer et compléments ;
   - questions de Gemini sur les photos de repas, modification aliment par aliment ;
   - recettes, « Mes produits », exclusions ;
   - rappel calories ;
   - mise à jour automatique de l'appli.
4. Correctif : plantage au démarrage sur l'onglet Programme.
5. Version 4 (11 décembre 2026), onglet Séance et programme :
   - nouveau programme v3 (règles de la recherche, épaules en priorité, jambes en entretien) ;
   - charge recalculée quand la fourchette change ;
   - carte « Prochaine fois » avec verdict ;
   - vérification des séries ;
   - fiches coach pour les 115 exercices, alternatives rangées par matériel, 9 nouveaux exercices ;
   - « Salle bondée », « Envie de changer » (versions B), séance bonus « Bras & Épaules » ;
   - nouvelles consignes d'effort ; coach IA mis à jour avec ces règles.
6. Version 5 (12 décembre 2026), onglet Courses :
   - ma semaine à Lyon (arrivée sam/dim, départ ven/sam), plan jour par jour, règle des 3 jours ;
   - congélateur (places réglables, repas d'arrivée), mode session cuisine avec minuteurs et étiquettes ;
   - 37 recettes, liste de courses optimisée par rayon, protéines par prix pour 100 g ;
   - inventaire de départ, matériel conseillé, conseil CROUS du jour (aussi dans Repas).
7. Version 6 (13 décembre 2026), lot 4 étape 1 : séance « Bras & Épaules » toujours visible, ma whey Gold Standard (modifiable, ½ / 1 / 2 doses, eau ou lait), kit trajet pour le jour d'arrivée et le jour du départ.
8. Version 7 (13 décembre 2026), lot 4 étape 2 : mode « Semaine chargée » dans Courses (pas de session cuisine, repas de 10 min, surcoût affiché), 8 recettes « 10 min ».
9. Version 8 (13 décembre 2026), lot 4 étape 3 (1re partie) : fiches approfondies pour les 51 exercices du programme (A, B, Bras & Épaules).
10. Version 9 (13 décembre 2026), lot 4 étape 3 terminée : fiches approfondies pour les 64 autres exercices (les 115 ont toutes les sections).
11. Version 10 (13 décembre 2026), lot 4 étape 4 : les 114 photos vérifiées à l'œil (2 remplacées, 2 retirées), copiées dans l'appli et mises en cache ; une vidéo vérifiée par exercice, jouée dans la fiche ; page Crédits.
12. Version 11 (13 décembre 2026) : Carrefour ajouté aux magasins des courses.

## 9. Comment je veux qu'on travaille pour la suite

- Je vais te donner ma liste de changements et d'ajouts. Avant de coder : reformule ce que tu as compris, pose-moi tes questions (avec des choix), donne ton avis honnête (surtout sur l'entraînement et la nutrition), puis code.
- Garde le même style : interface en français, tutoiement, sombre, simple à utiliser à la salle d'une main, gros boutons.
- Ne casse jamais mes données existantes (passe par `migrate()`).
- Teste dans un navigateur au format mobile avant de publier, puis publie sur `main` en changeant la version du cache dans `sw.js`.
- À la fin, explique-moi simplement ce qui a changé et comment le voir sur mon téléphone.

## 10. État des lots (au 13 décembre 2026)

### Lot Séance et programme (version 4, publiée le 11 décembre 2026)

- **Fait et publié** : programme v3, charge recalculée quand la fourchette change, carte « Prochaine fois » avec verdict, vérification des séries, 115 fiches coach, alternatives rangées par matériel, 9 nouveaux exercices, « Salle bondée », « Envie de changer » (versions B), séance bonus « Bras & Épaules », consignes d'effort, coach IA mis à jour.
- **Testé** : dans un navigateur au format iPhone, avec d'anciennes données. Pas encore utilisé en vrai à la salle.
- **Manque ou à moitié fait** :
  - les versions B ne se modifient pas dans l'onglet Programme (seulement via le coach IA ou en changeant le code) ;
  - l'onglet Progrès n'a pas été retravaillé (pas de suivi du volume par muscle, par exemple) ;
  - les paliers des machines (5 kg) sont génériques : à corriger exercice par exercice selon la salle.

### Lot Courses (version 5, publiée le 12 décembre 2026)

- **Fait et publié** : ma semaine à Lyon (arrivée/départ), plan jour par jour avec la règle des 3 jours, congélateur, mode session cuisine (minuteurs, étiquettes), 37 recettes, liste de courses par rayon, protéines par prix, inventaire de départ, matériel conseillé, conseil CROUS du jour (aussi dans Repas).
- **Testé** : dans un navigateur au format iPhone, avec une ancienne sauvegarde (migration), une installation neuve, les variantes arrivée samedi / départ samedi, « je saute mercredi », le congélateur et la semaine suivante. Les autres onglets s'affichent toujours, sans erreur.
- **Manque ou à moitié fait** :
  - les prix sont des estimations (aucun prix Lidl confirmé en ligne) : à corriger avec la photo du premier ticket ;
  - le plan ne prévoit rien pour les semaines à Paris (seulement la carte de conseils) ;
  - les jours complets dépassent un peu l'objectif (≈ 3 700 kcal, 200 g de protéines), parce que les paquets entamés sont répartis sur la semaine pour ne rien jeter ;
  - il n'y a pas de bouton pour dire « j'ai mangé autre chose que prévu » : le plan ne se recalcule pas d'après ce que je note dans Repas ;
  - pas encore de faitout : les étapes disent de cuisiner en 2 fois dans la poêle.

### Bugs connus et points fragiles

- « Mon placard à Lyon » ne se souvient pas s'il était ouvert ou fermé (le code pour le retenir existe mais n'est jamais déclenché). Sans conséquence sur les données.
- Le plan dépend du planning Lyon/Paris : si une semaine à Lyon manque dans le planning (Programme), elle n'apparaît pas dans Courses.
- La session du mercredi suppose que je suis à Lyon le mercredi soir. Les jours fériés sans CROUS doivent être signalés à la main (« Pas de CROUS »).
- Les valeurs du CROUS (900 kcal, 35 g de protéines) sont des estimations : si elles sont fausses, tout le plan est décalé.
- Si l'écran se verrouille ou si je quitte l'appli, iOS met les minuteurs (repos et cuisine) en pause ; ils se recalent au retour, mais le bip peut arriver en retard.
- L'écran gardé allumé (session cuisine) ne marche que sur les iPhone récents (iOS 16.4 ou plus) ; sinon l'écran s'éteint normalement.
- D'anciens champs (`budget`, `eco`, `days`, `crousDays`) restent dans la sauvegarde sans servir : ils ne gênent pas, il ne faut pas les supprimer.
- Tout est dans le téléphone : si Safari efface les données (rare pour une appli installée), tout est perdu sans export.

### Jamais testé en vrai sur iPhone

- Tout ce qui passe par Gemini avec ma vraie clé : coach IA, photo de repas avec questions, bilan de séance, idées de repas, photo du ticket de caisse.
- La caméra : code-barres des repas (Open Food Facts) et prix par code-barres (Open Prices).
- Le mode session cuisine en vrai : bip des minuteurs, écran gardé allumé.
- La mise à jour automatique et le mode hors ligne sur l'iPhone (testés seulement dans un navigateur d'ordinateur).
- L'export et l'import de la sauvegarde depuis l'iPhone.
- Le rappel calories avec l'automatisation Raccourcis.

