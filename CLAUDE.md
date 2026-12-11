# Carnet muscu : résumé complet de l'appli (à lire avant toute modification)

Ce document décrit l'état exact de l'appli au 11 décembre 2026 (version 3, cache `carnet-muscu-v5`). Je vais ensuite t'expliquer les changements que je veux. Lis tout avant de proposer quoi que ce soit.

---

## 1. Qui je suis et comment travailler avec moi

- Franck, 20 ans, 196 cm. Je suis parti de 81 kg et je vise 90 kg : prise de masse sur environ 8 mois, à partir du 4 décembre 2026. Débutant en musculation. Je veux surtout développer le haut du corps (épaules, dos, pecs, bras), mes jambes sont déjà développées.
- Étudiant en Licence à l'IAE Lyon, en alternance :
  - les semaines à Lyon : je fais mes courses, je mange le midi au CROUS, je cuisine avec une plaque et un micro-ondes, salle Fitness Park Lyon Part-Dieu ;
  - le reste du temps : chez mes parents à Paris, salle Fitness Park Malakoff.
- J'utilise un **iPhone**. L'appli est installée sur l'écran d'accueil (PWA).
- **Je ne connais rien au code.** Explique-moi tout simplement, en français, sans jargon. Pose-moi des questions quand c'est flou (avec des choix à cliquer si possible), fais des recherches quand c'est utile, puis code.
- Ma méthode d'entraînement, que l'appli doit respecter : **toujours 3 séries par exercice, 6 à 10 reps, très lourd**. Repos de 3 min 30 sur les gros exercices et de 2 min 30 sur l'isolation. 4 séances par semaine en rotation Push → Pull → Legs → Upper.
- Compléments : créatine tous les jours, whey, et bientôt le gainer **Mutant Mass Extreme 2500**.

## 2. Où est le code, comment publier

- Dépôt GitHub public : **https://github.com/franckray2-cloud/carnet-muscu** (branche `main`).
- Appli en ligne (GitHub Pages) : **https://franckray2-cloud.github.io/carnet-muscu/**. Chaque push sur `main` est en ligne en 1 à 2 minutes.
- Pas de framework, pas d'étape de build : HTML, CSS et JavaScript « vanilla », chargés directement.
- **À chaque mise à jour, il faut obligatoirement :**
  1. changer le numéro du cache dans `sw.js` (`const CACHE = 'carnet-muscu-v5'` → v6, v7…), sinon l'iPhone garde l'ancienne version ;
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
| `sw.js` | Service worker : hors ligne. Fichiers de l'appli servis depuis le cache puis mis à jour en arrière-plan ; la page elle-même passe d'abord par le réseau (2 s max). Photos d'exercices (cdn.jsdelivr.net) en cache permanent `carnet-muscu-img`. Gemini et Open Food Facts toujours en direct |
| `manifest.webmanifest` + `icons/` | Installation sur l'écran d'accueil |
| `js/exercises.js` | Bibliothèque d'exercices, schéma des muscles (SVG), méthode lourde |
| `js/data.js` | Programme par défaut, aliments, collations, cibles, gainer, whey, modèles Gemini |
| `js/courses-data.js` | Planning Lyon/Paris, CROUS, magasins, base de prix, produits de remplacement, recettes |
| `js/store.js` | État, sauvegarde `localStorage`, migration, export/import, petites fonctions dates/nombres |
| `js/coach.js` | Coach « automatique » sans IA : suggestion de charge, comparaison des séances, poids et ajustement des calories |
| `js/gemini.js` | Tous les appels à l'API Gemini |
| `js/courses.js` | Logique des courses : planning, prix, remplacements, générateur de liste, plan cuisine |
| `js/app-courses.js` | Écran Courses et réglages du planning et des courses |
| `js/app-seance.js` | Fiche exercice, bouton « Changer », calculateur de disques |
| `js/app-meals.js` | Photo de repas avec questions, détail aliment par aliment, compléments (créatine, whey, gainer), rappel calories |
| `js/app-coach.js` | Coach IA en conversation, actions applicables, « Demandes pour Claude » |
| `js/app.js` | Cœur de l'interface : rendu des onglets, séance en cours, minuteur, repas, progrès, programme, actions, démarrage, service worker |

### Conventions de code

- `'use strict'` partout. Toutes les variables sont globales et partagées entre fichiers (pas de modules).
- État global `S` (dans `app.js`), sauvegardé avec `save()`. État d'interface non sauvegardé : `ui`.
- Rendu : chaque onglet a une fonction `renderXxx()` qui renvoie du HTML sous forme de texte, puis `render()` l'injecte dans `#view`. Toujours échapper les textes avec `esc()`.
- Événements par délégation : les boutons ont `data-act="nom"`, les champs `data-input="nom"`, les listes et cases à cocher `data-change="nom"`. Les actions sont rangées dans des objets fusionnés au démarrage :
  `Object.assign(ACT, COURSES_ACT, SEANCE_ACT, MEAL_ACT, COACH_ACT)`, `Object.assign(INPUT, SEANCE_INPUT, MEAL_INPUT, COACH_INPUT)`, `Object.assign(CHANGE, COURSES_CHANGE)`.
- Feuilles modales : `openSheet(html)` et `closeSheet()`. Messages courts : `toast(texte)`.
- Nombres affichés à la française avec `fmtNum()`, saisis avec `parseNum()` (accepte la virgule). Dates au format `'AAAA-MM-JJ'` (`todayKey()`, `addDays()`, `fmtDate()`).

### Données sauvegardées (`localStorage`, clé `carnet-muscu-v1`)

```
S = {
  settings: { geminiKey, geminiModel },
  targets: { kcal 3600, prot 180, fat 110, carb 470, startWeight 81, targetWeight 90,
             startDate '2026-12-04', months 8, milestones [84, 87, 90] },
  program: { rotation ['push','pull','legs','upper'],
             sessions: { push|pull|legs|upper: { name, exercises: [
               { id, sets, repMin, repMax, rest (s), muscles, note,
                 variants: [{ name, type 'weight'|'assisted'|'bodyweight', step (kg) }] } ] } } },
  workouts: [{ id, date, startedAt, endedAt, sessionKey, sessionName,
               exercises: [{ exId, name, type, step, repMin, repMax, setsTarget, rest,
                             sets: [{ load, reps, rir? }] }], summary }],
  currentWorkout: null | séance en cours (avec timerEnd pour reprendre le minuteur),
  meals: [{ id, date, time, name, k, p, c, f, items?, advice?, source? }],
  supplements: { 'AAAA-MM-JJ': { creatine: true, ... } },
  weights: [{ date, kg }],
  firstWorkoutDate, lastAdjust,
  planning: { weeks: [{ id, start, end, note }], overrides: { date: 'lyon'|'paris' }, gyms: { lyon, paris } },
  courses: { store, budget, coefs, stock, swap, exclude, prices, priceDates, bought, boughtWeek,
             parisBought, crous {leger, normal, copieux}, wheyDoses, eco, days, crousDays },
  programV: 2, ideas: [ textes pour Claude ], chat: [ messages du coach ],
  gainer: { name, doseG 285, k 1070, p 30, c 230, f 5, milkMl 500 }
}
```

- La première variante (`variants[0]`) est l'exercice « principal ». Les autres sont les alternatives.
- `migrate()` dans `store.js` complète les anciennes sauvegardes. **Tout nouveau champ doit y être ajouté**, sinon l'appli peut planter chez moi avec mes données existantes. Pour changer le programme de tout le monde, utiliser `programV` (c'est comme ça que la méthode 3 × 6-10 a été appliquée).
- Export JSON sans la clé Gemini ; l'import vérifie le fichier puis le passe dans `migrate()`.
- **Mes données ne sont que sur mon téléphone.** Ne jamais changer la clé `carnet-muscu-v1` ni casser la compatibilité.

## 4. Ce que fait l'appli, onglet par onglet

### 🏋️ Séance

- **Avant la séance :**
  - prochaine séance de la rotation (on peut en choisir une autre) et salle du jour selon Lyon/Paris ;
  - liste des exercices avec muscles, séries × reps, repos et charge conseillée ;
  - conseils d'échauffement, bandeau « Lundi tu es à Lyon », rappel calories.
- **Pendant la séance, pour chaque exercice :**
  - photo miniature et bouton ⓘ, qui ouvre la fiche : schéma du corps avec les muscles principaux et secondaires colorés, 2 photos, conseils techniques, lien de recherche YouTube, record ;
  - bouton **↻ Changer** : choisir une alternative du même groupe de mouvement, juste pour aujourd'hui ou « pour toujours », ce qui la met en premier dans le programme ;
  - la dernière fois (date, charges × reps) et la **suggestion du coach** ;
  - **séries d'approche 🔥** (50 / 70 / 85 % de la charge) sur les gros exercices, tant qu'aucune série n'est validée ;
  - lignes kg / reps pré-remplies, bouton ✔︎ pour valider, ce qui lance le **minuteur de repos** (bip et vibration à la fin, −15 s / +30 s / Passer) ;
  - après chaque série validée, **RIR** (« Il t'en restait : 0 / 1 / 2 / 3+ ») ;
  - + série / − série, et **🏋️ Disques** pour les exercices à la barre (barre de 20 kg ; disques 25 / 20 / 15 / 10 / 5 / 2,5 / 1,25 par côté) ;
  - chrono de séance en mm:ss, nombre de séries validées.
- **Fin de séance :** résumé exercice par exercice (▲ Progrès / = Identique / ▼ En baisse / ★ Première fois), consigne pour la prochaine fois, bouton « ✨ Bilan par Gemini ». Bouton « Abandonner » qui n'enregistre rien.
- **Types d'exercice :**
  - `weight` : charge en kg ;
  - `assisted` : assistance, qui doit baisser quand je progresse (tractions et dips assistés) ;
  - `bodyweight` : poids du corps avec lest.
- **Suggestion de charge** (`Coach.suggest`, sans IA) :
  - première fois : choisir une charge qui permet 6-10 reps ;
  - toutes les séries au haut de la fourchette : on monte d'un palier ;
  - sous le minimum deux séances de suite : on baisse d'environ 10 % ;
  - RIR ≥ 3 partout : trop facile, on monte ;
  - sinon : on garde la charge et on ajoute des reps.
- **Bandeau de phase :** pendant les 3 premières semaines, garder 2 reps en réserve ; ensuite, dernière série jusqu'à l'échec.

### 🍽️ Repas

- Barres du jour : calories, protéines, glucides, lipides par rapport aux objectifs. On peut naviguer de jour en jour.
- **Ajouter un repas :**
  - **📷 Photo (Gemini)** : Gemini estime chaque aliment. S'il a un doute, il pose jusqu'à 2 séries de questions, avec des boutons de réponse et du texte libre. Ensuite on voit le détail aliment par aliment, et on peut modifier les grammes, ce qui recalcule tout ;
  - **🔍 Code-barres** : caméra, avec la base Open Food Facts ;
  - **📋 Liste d'aliments** : environ 34 aliments de base, avec portions ;
  - **✏️ Saisie manuelle** ;
  - **🍽️ Repas CROUS** (léger / normal / copieux) : carte dédiée les jours de semaine à Lyon.
- **Compléments** :
  - créatine à cocher, avec le nombre de jours d'affilée ;
  - whey « +1 dose » (30 g = 117 kcal, 23 g de protéines) ;
  - gainer « + Prise » : ¼, ½, ¾ ou 1 dose, dans l'eau ou le lait, ou en grammes. Les calories sont ajoutées comme un repas.
- **Suggestions** de collations selon ce qui reste et l'heure (12 idées sans IA), et « ✨ Idées par Gemini ».
- **Rappel calories** : à partir de 17 h, bandeau si j'ai plus de 500 kcal de retard. Dans Programme, explication pour créer un rappel avec l'automatisation Raccourcis de l'iPhone : une PWA iOS ne peut pas envoyer de notifications toute seule.

### 🛒 Courses & semaine

- Lieu de la semaine (Lyon ou Paris), salle, semaine IAE en cours. Bouton « Changer » pour forcer un jour.
- **À Paris :** carte de conseils pour manger chez mes parents, et petits extras à acheter (avoine, beurre de cacahuète, skyr, whey si le pot est vide).
- **Liste de courses pour la prochaine semaine à Lyon :**
  - choix de la semaine, du magasin (Lidl, Aldi, Super U, Franprix, avec un coefficient de prix), du budget (20, 30, 40 € ou libre), du nombre de jours à Lyon et de midis au CROUS, et d'une version économique ;
  - le calcul part de mes objectifs, enlève les midis CROUS et les doses de whey, puis remplit avec des aliments jusqu'à couvrir les besoins ;
  - a) stock de Lyon : produits secs, je coche ce que j'ai déjà ;
  - b) frais : quantités arrondies aux paquets, tout est fini avant de repartir ;
  - total estimé par rapport au budget, ce qui est déjà dans le panier, apports moyens par jour obtenus avec la liste.
- **Boutons :**
  - 👨‍🍳 Plan cuisine (quoi cuisiner quel jour) ;
  - 🥇 Protéines les moins chères ;
  - 🧾 Photo du ticket : Gemini lit le ticket et met à jour mes prix ;
  - 🏷️ Prix ;
  - 🔁 **Mes produits** : remplacer un produit de base par un autre (dinde au lieu de poulet, semoule au lieu de pâtes…), avec conversion automatique des quantités, et « Je n'aime pas » pour exclure ;
  - 🍳 **Recettes** : 16 recettes plaque + micro-ondes avec macros, ingrédients et étapes, filtrées selon ma liste, avec un bouton pour les noter comme repas ;
  - 🔍 Prix par code-barres (Open Prices).
- **Base de prix :** 18 produits de base, 17 produits de remplacement, estimations Lidl, modifiables.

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
- **Environ 115 exercices** (`EX_LIB_RAW`) : `nom → [groupe, photo, type, palier, muscles principaux, astuce]`. Les alternatives d'un exercice sont les autres exercices du même groupe.
- Photos : base libre de droits « free-exercise-db » sur jsdelivr.
- Fonctions de `ExLib` :
  - `get`, `info`, `alternatives` ;
  - `isCompound` (gros exercice ou non), `restFor` (210 s pour un gros exercice, 150 s pour l'isolation) ;
  - `ytUrl` (lien de recherche YouTube), `usesBar` (exercice à la barre).
- `bodyMapSvg()` dessine le schéma du corps, de face et de dos.
- `HEAVY = { sets 3, repMin 6, repMax 10, restBig 210, restSmall 150 }` ; `applyHeavyScheme(program)` applique la méthode à tout le programme.

### Programme par défaut (après application de la méthode lourde : 3 × 6-10)

- **Push :**
  - développé couché barre ;
  - développé incliné haltères ;
  - développé militaire haltères assis ;
  - élévations latérales poulie basse ;
  - écarté poulie vis-à-vis ;
  - extension triceps au-dessus de la tête poulie ;
  - extension triceps corde.
- **Pull :**
  - tirage vertical prise large ;
  - rowing poitrine appuyée machine ;
  - tirage horizontal poulie prise serrée ;
  - pull-over poulie haute corde ;
  - face pull ;
  - curl incliné haltères ;
  - curl marteau.
- **Legs :**
  - presse à cuisses ;
  - soulevé de terre roumain barre ;
  - leg curl assis ;
  - leg extension ;
  - mollets à la presse ;
  - crunch poulie ;
  - élévations latérales haltères.
- **Upper :**
  - chest press machine ;
  - tractions assistées ;
  - rowing haltère un bras ;
  - élévations latérales machine ;
  - dips assistés ;
  - curl bayesian poulie ;
  - barre au front EZ ;
  - reverse pec deck.

(Mon programme réel peut différer : je peux le modifier dans l'appli ou via le coach.)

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
- Autres services en ligne : Open Food Facts (code-barres des repas), Open Prices (prix par code-barres), jsdelivr (photos d'exercices). Tout le reste marche hors ligne.

## 7. Limites connues et points à surveiller

- **Pas encore testé en vrai sur mon iPhone avec ma clé Gemini :** le coach IA, les questions de la photo de repas, la caméra. Tout a été testé dans un navigateur, avec des réponses simulées.
- Les valeurs du gainer (285 g = 1070 kcal pour une dose de 4 mesures) viennent de l'étiquette trouvée en ligne. Je dois les vérifier sur mon pot quand je l'aurai acheté (Programme → Compléments).
- Les prix des courses sont des estimations Lidl, à corriger avec mes tickets.
- iPhone : pas de vraies notifications (d'où l'astuce avec Raccourcis). Le minuteur peut être mis en pause par iOS si l'écran se verrouille ; il se recale au retour dans l'appli.
- Le texte du bandeau de phase parle encore des « 3 premières semaines » : à vérifier qu'il colle toujours à ma méthode.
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

## 9. Comment je veux qu'on travaille pour la suite

- Je vais te donner ma liste de changements et d'ajouts. Avant de coder : reformule ce que tu as compris, pose-moi tes questions (avec des choix), donne ton avis honnête (surtout sur l'entraînement et la nutrition), puis code.
- Garde le même style : interface en français, tutoiement, sombre, simple à utiliser à la salle d'une main, gros boutons.
- Ne casse jamais mes données existantes (passe par `migrate()`).
- Teste dans un navigateur au format mobile avant de publier, puis publie sur `main` en changeant la version du cache dans `sw.js`.
- À la fin, explique-moi simplement ce qui a changé et comment le voir sur mon téléphone.
