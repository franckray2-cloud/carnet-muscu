/* Appels à l'API Gemini (Google AI Studio). La clé reste sur le téléphone. */
'use strict';

const GEMINI_BASE = 'https://generativelanguage.googleapis.com/v1beta/';

function profileText(state) {
  const ws = state.weights.slice().sort((a, b) => (a.date > b.date ? 1 : -1));
  const kg = ws.length ? ws[ws.length - 1].kg : state.targets.startWeight;
  return 'pratiquant débutant, ' + String(kg).replace('.', ',') + ' kg, en prise de masse (objectif ' + state.targets.targetWeight + ' kg, surtout le haut du corps)';
}

const Gemini = {
  async request(key, path, body) {
    if (!key) throw new Error('Ajoute d’abord ta clé Gemini dans l’onglet Programme → Réglages.');
    if (!navigator.onLine) throw new Error('Pas de connexion internet : utilise le code-barres, la liste d’aliments ou la saisie manuelle.');
    let res;
    try {
      res = await fetch(GEMINI_BASE + path, {
        method: body ? 'POST' : 'GET',
        headers: Object.assign({ 'x-goog-api-key': key }, body ? { 'Content-Type': 'application/json' } : {}),
        body: body ? JSON.stringify(body) : undefined
      });
    } catch (e) {
      throw new Error('Connexion à Gemini impossible. Vérifie ta connexion internet.');
    }
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      const msg = (data.error && data.error.message) || ('Erreur ' + res.status);
      if (res.status === 400 && /API key/i.test(msg)) throw new Error('Clé Gemini invalide. Vérifie-la dans les réglages.');
      if (res.status === 403) throw new Error('Clé refusée par Google (403). Vérifie-la dans les réglages.');
      if (res.status === 404) throw new Error('Modèle introuvable. Choisis-en un autre dans les réglages (bouton « Lister les modèles »).');
      if (res.status === 429) throw new Error('Quota gratuit atteint pour le moment. Réessaie plus tard ou change de modèle.');
      if (res.status === 503) throw new Error('Gemini est surchargé, réessaie dans une minute.');
      throw new Error('Gemini : ' + msg);
    }
    return data;
  },

  async generate(state, parts, opts) {
    opts = opts || {};
    const body = { contents: opts.contents || [{ role: 'user', parts }], generationConfig: { temperature: opts.temperature != null ? opts.temperature : 0.4 } };
    if (opts.system) body.systemInstruction = { parts: [{ text: opts.system }] };
    if (opts.schema) {
      body.generationConfig.responseMimeType = 'application/json';
      body.generationConfig.responseSchema = opts.schema;
    }
    const model = state.settings.geminiModel || GEMINI_MODELS[0];
    const data = await this.request(state.settings.geminiKey, 'models/' + encodeURIComponent(model) + ':generateContent', body);
    const cand = data.candidates && data.candidates[0];
    const text = cand && cand.content && cand.content.parts ? cand.content.parts.filter(p => p.text && !p.thought).map(p => p.text).join('') : '';
    if (!text) throw new Error('Gemini n’a rien répondu (contenu bloqué ?). Réessaie.');
    if (!opts.schema) return text;
    try {
      return JSON.parse(text.replace(/^```(json)?/i, '').replace(/```$/, '').trim());
    } catch (e) {
      throw new Error('Réponse de Gemini illisible. Réessaie.');
    }
  },

  async listModels(key) {
    const data = await this.request(key, 'models?pageSize=200');
    return (data.models || [])
      .filter(m => (m.supportedGenerationMethods || []).includes('generateContent') && /flash/i.test(m.name) && !/image|tts|audio|live|embedding/i.test(m.name))
      .map(m => m.name.replace(/^models\//, ''));
  },

  async analyzeMeal(state, imageB64, description) {
    const t = state.targets;
    const parts = [{ text:
      'Tu es un nutritionniste du sport. Estime les apports de ce repas (photo et/ou description) en évaluant les quantités visibles. ' +
      'Contexte : ' + profileText(state) + ' ; cibles du jour ' + t.kcal + ' kcal, ' + t.prot + ' g protéines, ' + t.carb + ' g glucides, ' + t.fat + ' g lipides. ' +
      'Réponds uniquement en JSON avec : nom (nom court en français, 2 à 5 mots), kcal, proteines, glucides, lipides (nombres, en grammes sauf kcal), ' +
      'conseil (une seule phrase en français, utile pour la prise de masse).' +
      (description ? '\nDescription donnée : ' + description : '') }];
    if (imageB64) parts.push({ inline_data: { mime_type: 'image/jpeg', data: imageB64 } });
    const schema = {
      type: 'OBJECT',
      properties: {
        nom: { type: 'STRING' }, kcal: { type: 'NUMBER' }, proteines: { type: 'NUMBER' },
        glucides: { type: 'NUMBER' }, lipides: { type: 'NUMBER' }, conseil: { type: 'STRING' }
      },
      required: ['nom', 'kcal', 'proteines', 'glucides', 'lipides', 'conseil']
    };
    return this.generate(state, parts, { schema });
  },

  async workoutReview(state, summaryText) {
    return this.generate(state, [{ text:
      'Tu es un coach de musculation bienveillant et concret. Voici la séance que je viens de terminer (' + profileText(state) + '). ' +
      'Fais un bilan court en français (5 à 8 lignes maximum, sans titres ni markdown) : ce qui est bien, un point à surveiller, et la priorité pour la prochaine séance.\n\n' + summaryText }]);
  },

  async analyzeReceipt(state, imageB64, storeName) {
    const list = PRICE_ITEMS.filter(it => it.pack).map(it => it.id + ' = ' + it.n + ' (paquet de référence : ' + it.packLabel + ')').join('\n');
    const parts = [{ text:
      'Voici la photo d’un ticket de caisse' + (storeName ? ' (' + storeName + ')' : '') + '. Lis chaque ligne d’article et son prix payé. ' +
      'Pour chaque article, trouve s’il correspond à un de ces produits de ma liste (sinon id vide) :\n' + list + '\n' +
      'prix_paquet = prix estimé pour le paquet de référence de ma liste (convertis si la taille est différente, par exemple 500 g au lieu de 1 kg, ou si plusieurs unités ont été achetées). ' +
      'Réponds uniquement en JSON.' }, { inline_data: { mime_type: 'image/jpeg', data: imageB64 } }];
    const schema = {
      type: 'OBJECT',
      properties: {
        magasin: { type: 'STRING' },
        articles: { type: 'ARRAY', items: { type: 'OBJECT', properties: {
          libelle: { type: 'STRING' }, prix: { type: 'NUMBER' }, id: { type: 'STRING' }, prix_paquet: { type: 'NUMBER' }
        }, required: ['libelle', 'prix', 'id', 'prix_paquet'] } }
      },
      required: ['articles']
    };
    return this.generate(state, parts, { schema });
  },

  async mealIdeas(state, remaining, hour) {
    return this.generate(state, [{ text:
      'Profil : ' + profileText(state) + '. Il est ' + hour + ' h. Il me reste à manger aujourd’hui : ' +
      Math.round(remaining.k) + ' kcal, ' + Math.round(remaining.p) + ' g de protéines, ' + Math.round(remaining.c) + ' g de glucides, ' + Math.round(remaining.f) + ' g de lipides. ' +
      'J’ai de la whey. Propose 3 idées simples et pas chères (aliments de supermarché français), adaptées à l’heure, avec pour chacune les quantités et les valeurs approximatives (kcal, P, G, L). ' +
      'Réponds en français, en texte simple sans markdown, une idée par paragraphe.' }]);
  }
};

/* ---------- Repas en photo, avec questions si doute ---------- */
const MEAL_SCHEMA = {
  type: 'OBJECT',
  properties: {
    nom: { type: 'STRING' },
    aliments: { type: 'ARRAY', items: { type: 'OBJECT', properties: {
      nom: { type: 'STRING' }, grammes: { type: 'NUMBER' }, kcal: { type: 'NUMBER' },
      proteines: { type: 'NUMBER' }, glucides: { type: 'NUMBER' }, lipides: { type: 'NUMBER' }
    }, required: ['nom', 'grammes', 'kcal', 'proteines', 'glucides', 'lipides'] } },
    confiance: { type: 'NUMBER' },
    questions: { type: 'ARRAY', items: { type: 'OBJECT', properties: {
      question: { type: 'STRING' }, choix: { type: 'ARRAY', items: { type: 'STRING' } }
    }, required: ['question', 'choix'] } },
    explication: { type: 'STRING' },
    conseil: { type: 'STRING' }
  },
  required: ['nom', 'aliments', 'confiance', 'questions', 'explication', 'conseil']
};

Gemini.analyzeMealQA = async function (state, imageB64, description, answers, final) {
  const t = state.targets;
  let txt = 'Tu es un nutritionniste du sport très précis. Analyse ce repas (photo et/ou description). ' +
    'Identifie chaque aliment séparément, estime son poids en grammes (cuit, tel que dans l’assiette) et ses valeurs. ' +
    'Pense aux éléments cachés qui comptent beaucoup : huile ou beurre de cuisson, sauce, fromage, sucre, taille réelle de l’assiette. ' +
    'Contexte : ' + profileText(state) + ' ; cibles du jour ' + t.kcal + ' kcal, ' + t.prot + ' g protéines. ' +
    'confiance = ta confiance de 0 à 100 sur le total des calories. ' +
    'explication = 1 à 2 phrases en français : ce que tu vois et sur quoi tu t’es basé. ' +
    'conseil = une phrase utile pour la prise de masse. nom = 2 à 5 mots en français. ';
  if (final) txt += 'Ne pose AUCUNE question (questions = liste vide) : donne ta meilleure estimation. ';
  else txt += 'Si un doute change le total de plus de 10 % (quantité, cuisson, sauce, ingrédient incertain, boisson), pose 1 à 3 questions courtes en français, chacune avec 2 à 4 choix de réponse courts et concrets (ex. « 150 g », « 250 g », « 350 g »). Sinon, questions = liste vide. ';
  if (description) txt += '\nDescription donnée : ' + description;
  if (answers && answers.length) txt += '\nRéponses à tes questions précédentes :\n' + answers.map(a => '- ' + a.q + ' → ' + a.a).join('\n') + '\nN’en pose plus sur ces points.';
  const parts = [{ text: txt }];
  if (imageB64) parts.push({ inline_data: { mime_type: 'image/jpeg', data: imageB64 } });
  return this.generate(state, parts, { schema: MEAL_SCHEMA, temperature: 0.2 });
};

/* ---------- Coach IA (conversation) ---------- */
const COACH_SCHEMA = {
  type: 'OBJECT',
  properties: {
    reponse: { type: 'STRING' },
    actions: { type: 'ARRAY', items: { type: 'OBJECT', properties: {
      type: { type: 'STRING', enum: ['remplacer_exercice', 'modifier_exercice', 'ajouter_exercice', 'supprimer_exercice', 'modifier_objectifs', 'idee_claude'] },
      seance: { type: 'STRING' }, exercice_id: { type: 'STRING' }, nom: { type: 'STRING' },
      series: { type: 'NUMBER' }, reps_min: { type: 'NUMBER' }, reps_max: { type: 'NUMBER' }, repos_s: { type: 'NUMBER' },
      muscles: { type: 'STRING' }, kcal: { type: 'NUMBER' }, proteines: { type: 'NUMBER' }, glucides: { type: 'NUMBER' }, lipides: { type: 'NUMBER' },
      texte: { type: 'STRING' }, pourquoi: { type: 'STRING' }
    }, required: ['type', 'pourquoi'] } }
  },
  required: ['reponse', 'actions']
};

Gemini.coachChat = async function (state, system, history) {
  const contents = history.map(m => ({ role: m.role === 'user' ? 'user' : 'model', parts: [{ text: m.text }] }));
  return this.generate(state, null, { contents, system, schema: COACH_SCHEMA, temperature: 0.5 });
};

/* Réduit une photo (max 1024 px) et renvoie le base64 JPEG sans préfixe. */
function imageFileToBase64(file, maxSide) {
  maxSide = maxSide || 1024;
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const scale = Math.min(1, maxSide / Math.max(img.width, img.height));
      const c = document.createElement('canvas');
      c.width = Math.round(img.width * scale); c.height = Math.round(img.height * scale);
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(url);
      resolve(c.toDataURL('image/jpeg', 0.8).split(',')[1]);
    };
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('Photo illisible.')); };
    img.src = url;
  });
}
