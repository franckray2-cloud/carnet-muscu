/* Coach IA : conversation avec Gemini, qui connaît tes séances, tes repas et ton programme.
   Il peut proposer des modifications (tu valides d'un clic) et noter tes idées de mise à jour pour Claude. */
'use strict';

const COACH_QUICK = [
  'Analyse mes dernières séances : où je progresse, où je stagne ?',
  'Qu’est-ce que je devrais manger ce soir pour finir ma journée ?',
  'J’ai une gêne à l’épaule sur le développé, que faire ?',
  'Note une idée de mise à jour pour l’appli'
];

function coachContext() {
  const t = S.targets, ws = WeightCoach.sorted(S);
  const kg = ws.length ? ws[ws.length - 1].kg : t.startWeight;
  const prog = sessionOrder().map(k => {
    const s = S.program.sessions[k];
    return '[' + k + '] ' + s.name + ' : ' + s.exercises.map(e => e.id + ' = ' + e.variants[0].name + ' (' + e.sets + '×' + e.repMin + '-' + e.repMax + ', repos ' + e.rest + ' s)').join(' ; ');
  }).join('\n');
  const lib = Object.keys(EX_GROUPS).map(g => EX_GROUPS[g].label + ' : ' + Object.values(EX_LIB).filter(e => e.g === g).map(e => e.name).join(', ')).join('\n');
  const wk = S.workouts.slice().sort((a, b) => (a.endedAt > b.endedAt ? -1 : 1)).slice(0, 10).map(w =>
    w.date + ' ' + w.sessionName + ' : ' + w.exercises.map(e => e.name + ' ' + e.sets.map(s => fmtNum(s.load) + '×' + s.reps + (s.rir != null ? '(RIR ' + s.rir + ')' : '')).join(' ')).join(' ; ')).join('\n');
  const days = [];
  for (let i = 0; i < 7; i++) {
    const d = addDays(todayKey(), -i), tt = totals(dayMeals(d));
    if (tt.k) days.push(d + ' : ' + Math.round(tt.k) + ' kcal, P ' + Math.round(tt.p) + ' g');
  }
  const today = totals(dayMeals(todayKey()));
  const place = Planning.placeOn(S, todayKey());
  const st = WeightCoach.status(S), adj = WeightCoach.adjustment(S);
  return 'Tu es le coach de musculation et de nutrition intégré à l’appli « Carnet muscu » de Franck. Tu lui parles en français simple, comme un coach sympa et direct, en le tutoyant. ' +
    'Réponses courtes (4 à 10 lignes), concrètes, sans titres markdown ni astérisques. Tu peux utiliser des tirets.\n\n' +
    'PROFIL : 20 ans, 196 cm, ' + fmtNum(kg, 1) + ' kg aujourd’hui (départ ' + t.startWeight + ' kg), objectif ' + t.targetWeight + ' kg (prise de masse maximale, surtout le haut du corps). Débutant. ' +
    'Étudiant (Licence à l’IAE Lyon). Semaines à Lyon : CROUS le midi, cuisine plaque + micro-ondes, salle ' + S.planning.gyms.lyon + '. Sinon à Paris chez ses parents, salle ' + S.planning.gyms.paris + '. Aujourd’hui : ' + (place === 'lyon' ? 'Lyon' : 'Paris') + '.\n' +
    'MÉTHODE (validée par Franck, tirée de la recherche, à respecter) : 3 séries par exercice. Reps : gros exercices poly-articulaires 6-10 ; machines poly-articulaires 6-10 ou 8-12 ; isolation 8-12 (curls, triceps, leg curl, écartés) ou 10-15 (élévations latérales, face pull, oiseau, mollets, abdos, leg extension). ' +
    'Repos : 2 min 30 à 3 min (150-180 s) sur les gros exercices, 1 min 30 (90 s) sur l’isolation. Effort : 1-2 reps en réserve à la barre et aux haltères lourds, échec autorisé sur la dernière série aux machines et poulies ; 2 reps en réserve partout pendant les 3 premières semaines. ' +
    'Priorité : milieu d’épaule, 12 à 16 séries par semaine. Pas plus de 10-11 séries par muscle dans une séance. Jambes en entretien (ne pas augmenter). Séance de 1 h 15 - 1 h 30. Préférer les exercices qui étirent le muscle sous charge. ' +
    '4 séances par semaine en rotation Push → Pull → Legs → Upper, plus une séance bonus facultative « Bras & Épaules » [bras] quand les 4 sont faites dans la semaine. Chaque séance a une version B (« Envie de changer ») à utiliser au maximum une fois sur trois.\n' +
    'COMPLÉMENTS : créatine tous les jours, whey ' + S.whey.name + ' (' + S.whey.doseG + ' g = ' + S.whey.k + ' kcal, ' + S.whey.p + ' g de protéines), gainer ' + S.gainer.name + ' (dose complète ' + S.gainer.doseG + ' g = ' + S.gainer.k + ' kcal).\n' +
    'OBJECTIFS JOUR : ' + t.kcal + ' kcal, ' + t.prot + ' g protéines, ' + t.carb + ' g glucides, ' + t.fat + ' g lipides. Aujourd’hui déjà : ' + Math.round(today.k) + ' kcal, ' + Math.round(today.p) + ' g de protéines. Heure : ' + nowHM() + '.\n' +
    '7 DERNIERS JOURS : ' + (days.join(' | ') || 'aucun repas noté') + '\n' +
    'POIDS : ' + (st ? 'moyenne 7 j ' + fmtNum(st.avg, 1) + ' kg, plan ' + fmtNum(st.plan, 1) + ' kg (' + st.label + ')' : 'pas de pesée') + '. ' + adj.text + '\n' +
    'PROGRAMME (identifiant de séance entre crochets, puis id = exercice) :\n' + prog + '\n' +
    '10 DERNIÈRES SÉANCES (charge×reps, RIR = reps en réserve) :\n' + (wk || 'aucune séance terminée') + '\n' +
    'EXERCICES DISPONIBLES DANS L’APPLI (utilise ces noms exacts pour remplacer ou ajouter) :\n' + lib + '\n\n' +
    'ACTIONS : quand Franck demande de changer son programme ou ses objectifs (ou quand c’est clairement utile), propose des actions dans « actions » : il les valide d’un clic. ' +
    'remplacer_exercice (seance, exercice_id, nom), modifier_exercice (seance, exercice_id, et séries/reps/repos), ajouter_exercice (seance, nom, séries, reps_min, reps_max, repos_s, muscles ; reps et repos selon la méthode), supprimer_exercice (seance, exercice_id), modifier_objectifs (kcal, proteines, glucides, lipides). ' +
    'Quand Franck veut une nouvelle fonction ou une amélioration de l’appli que tu ne peux pas faire toi-même, ajoute une action idee_claude avec « texte » = la demande décrite clairement et précisément pour le développeur (Claude), puis dis-lui que c’est noté. ' +
    'Chaque action a un « pourquoi » d’une phrase. Si aucune action n’est utile, actions = liste vide.\n' +
    'SÉCURITÉ : en cas de douleur articulaire qui persiste, conseille de voir un médecin ou un kiné. Jamais de produits dopants ni de régime extrême.';
}

function coachMsgHtml(m, idx) {
  const txt = esc(String(m.text || '').replace(/\*\*/g, '').replace(/^#+\s*/gm, '')).replace(/\n/g, '<br>');
  let h = '<div class="msg ' + (m.role === 'user' ? 'me' : 'bot') + '">' + txt + '</div>';
  (m.actions || []).forEach((a, k) => {
    const done = (m.applied || [])[k];
    h += '<div class="act-card"><div class="small"><b>' + esc(actionLabel(a)) + '</b>' + (a.pourquoi ? '<br><span class="muted">' + esc(a.pourquoi) + '</span>' : '') + '</div>' +
      (a.type === 'idee_claude' ? '<div class="small good-txt">✓ Noté dans « Demandes pour Claude »</div>'
        : done ? '<div class="small good-txt">✓ ' + (done === 'no' ? 'Refusé' : 'Appliqué') + '</div>'
        : '<div class="row" style="gap:6px;margin-top:6px"><button class="btn small good" data-act="coach-apply" data-m="' + idx + '" data-k="' + k + '">Appliquer</button><button class="btn small ghost" data-act="coach-refuse" data-m="' + idx + '" data-k="' + k + '">Non merci</button></div>') + '</div>';
  });
  return h;
}

function exLabel(sk, id, a) {
  if (a && a._old) return a._old;
  const s = S.program.sessions[sk]; const e = s && s.exercises.find(x => x.id === id);
  return e ? e.variants[0].name : id;
}
function actionLabel(a) {
  const sn = a.seance && S.program.sessions[a.seance] ? S.program.sessions[a.seance].name : a.seance || '';
  switch (a.type) {
    case 'remplacer_exercice': return sn + ' : remplacer « ' + exLabel(a.seance, a.exercice_id, a) + ' » par « ' + a.nom + ' »';
    case 'modifier_exercice': return sn + ' : « ' + exLabel(a.seance, a.exercice_id, a) + ' » → ' + [a.series ? a.series + ' séries' : '', a.reps_min ? a.reps_min + '-' + (a.reps_max || a.reps_min) + ' reps' : '', a.repos_s ? 'repos ' + fmtRest(a.repos_s) : ''].filter(Boolean).join(', ');
    case 'ajouter_exercice': return sn + ' : ajouter « ' + a.nom + ' » (' + (a.series || 3) + ' × ' + (a.reps_min || 6) + '-' + (a.reps_max || 10) + ')';
    case 'supprimer_exercice': return sn + ' : retirer « ' + exLabel(a.seance, a.exercice_id, a) + ' »';
    case 'modifier_objectifs': return 'Objectifs : ' + [a.kcal ? a.kcal + ' kcal' : '', a.proteines ? 'P ' + a.proteines + ' g' : '', a.glucides ? 'G ' + a.glucides + ' g' : '', a.lipides ? 'L ' + a.lipides + ' g' : ''].filter(Boolean).join(', ');
    case 'idee_claude': return 'Idée pour Claude : ' + (a.texte || '');
    default: return a.type;
  }
}

function applyCoachAction(a) {
  const sess = S.program.sessions[a.seance];
  const find = () => sess && sess.exercises.find(x => x.id === a.exercice_id);
  const lib = a.nom ? ExLib.get(a.nom) : null;
  switch (a.type) {
    case 'remplacer_exercice': {
      const e = find(); if (!e || !a.nom) throw new Error('Exercice introuvable dans le programme.');
      const old = e.variants.find(x => x.name === a.nom);
      const nv = old || v(a.nom, lib ? lib.type : 'weight', lib ? lib.step : 2.5);
      e.variants = [nv].concat(e.variants.filter(x => x.name !== a.nom));
      return;
    }
    case 'modifier_exercice': {
      const e = find(); if (!e) throw new Error('Exercice introuvable dans le programme.');
      if (a.series > 0) e.sets = Math.round(a.series);
      if (a.reps_min > 0) e.repMin = Math.round(a.reps_min);
      if (a.reps_max > 0) e.repMax = Math.max(e.repMin, Math.round(a.reps_max));
      if (a.repos_s >= 0 && a.repos_s != null) e.rest = Math.round(a.repos_s);
      return;
    }
    case 'ajouter_exercice': {
      if (!sess || !a.nom) throw new Error('Séance introuvable.');
      const d = ex(a.seance + '-' + uid(), a.series > 0 ? Math.round(a.series) : 3, a.reps_min > 0 ? Math.round(a.reps_min) : 6, a.reps_max > 0 ? Math.round(a.reps_max) : 10, 150, a.muscles || '', [v(a.nom, lib ? lib.type : 'weight', lib ? lib.step : 2.5)]);
      d.rest = a.repos_s > 0 ? Math.round(a.repos_s) : ExLib.restFor(d);
      sess.exercises.push(d);
      return;
    }
    case 'supprimer_exercice': {
      if (!find()) throw new Error('Exercice introuvable dans le programme.');
      sess.exercises = sess.exercises.filter(x => x.id !== a.exercice_id);
      return;
    }
    case 'modifier_objectifs': {
      const t = S.targets;
      if (a.kcal > 0) t.kcal = Math.round(a.kcal);
      if (a.proteines > 0) t.prot = Math.round(a.proteines);
      if (a.glucides > 0) t.carb = Math.round(a.glucides);
      if (a.lipides > 0) t.fat = Math.round(a.lipides);
      return;
    }
  }
}

function renderCoachMsgs() {
  const box = $('#chat'); if (!box) return;
  box.innerHTML = S.chat.length ? S.chat.map(coachMsgHtml).join('')
    : '<div class="msg bot">Salut Franck 💪 Je connais ton programme, tes séances, tes repas et ton poids. Pose-moi une question, demande-moi de changer un exercice, ou donne-moi une idée pour améliorer l’appli : je la note pour Claude.</div>';
  box.scrollTop = box.scrollHeight;
}

function openCoach() {
  if (!S.settings.geminiKey) {
    openSheet('<h2>💬 Coach</h2><p>Le coach utilise Gemini (gratuit). Colle d’abord ta clé dans <b>Programme → Gemini</b>.</p><div class="sheet-actions"><button class="btn ghost" data-act="close-sheet">Fermer</button><button class="btn" data-act="goto-settings">Aller aux réglages</button></div>');
    return;
  }
  openSheet('<div class="row"><h2 style="margin:0">💬 Coach</h2>' + (S.chat.length ? '<button class="btn small ghost shrink" data-act="coach-clear">Effacer</button>' : '') + '</div>' +
    '<div id="chat" class="chat"></div>' +
    '<div class="chips" id="coach-quick">' + COACH_QUICK.map((q, k) => '<button class="btn small ghost" data-act="coach-quick" data-k="' + k + '">' + esc(q) + '</button>').join('') + '</div>' +
    '<div class="chat-in"><textarea id="coach-in" rows="2" placeholder="Écris ou dicte (micro du clavier)…"></textarea><button class="btn" data-act="coach-send">➤</button></div>' +
    '<div id="coach-status" class="small muted"></div>');
  $('#sheet').classList.add('tall');
  renderCoachMsgs();
}

async function coachSend(text) {
  text = (text || '').trim();
  if (!text) return;
  S.chat.push({ role: 'user', text, at: Date.now() });
  if (S.chat.length > 60) S.chat = S.chat.slice(-60);
  save(); renderCoachMsgs();
  $('#coach-in').value = '';
  const st = $('#coach-status'), btn = $('[data-act="coach-send"]');
  st.innerHTML = '<span class="spin"></span> Le coach réfléchit…'; btn.disabled = true;
  try {
    let hist = S.chat.slice(-20).map(m => ({ role: m.role, text: m.text + (m.actions && m.actions.length ? '\n[actions proposées : ' + m.actions.map(actionLabel).join(' ; ') + ']' : '') }));
    while (hist.length && hist[0].role !== 'user') hist.shift();
    const r = await Gemini.coachChat(S, coachContext(), hist);
    const actions = (r.actions || []).filter(a => a && a.type);
    actions.forEach(a => { if (a.exercice_id && a.seance) a._old = exLabel(a.seance, a.exercice_id); });
    actions.forEach(a => { if (a.type === 'idee_claude' && a.texte) S.ideas.push({ id: uid(), date: todayKey(), text: a.texte }); });
    S.chat.push({ role: 'model', text: r.reponse || '…', actions, applied: [], at: Date.now() });
    save(); st.textContent = '';
  } catch (e) {
    st.innerHTML = '<span style="color:var(--bad)">' + esc(e.message) + '</span>';
  }
  btn.disabled = false;
  renderCoachMsgs();
}

/* ---------- Demandes pour Claude ---------- */
function ideasText() {
  return 'Demandes de mise à jour pour le Carnet muscu :\n' + S.ideas.map((x, k) => (k + 1) + '. ' + x.text + ' (' + fmtShort(x.date) + ')').join('\n');
}
function ideasCardHtml() {
  let h = '<div class="card" id="ideas-card"><h2>📝 Demandes pour Claude (' + S.ideas.length + ')</h2>' +
    '<p class="small" style="margin-top:0">Le coach note ici tes idées d’amélioration. Quand tu veux une mise à jour, copie la liste et colle-la-moi.</p>';
  if (!S.ideas.length) h += '<p class="muted small">Rien pour l’instant. Dis au coach : « note une idée : … »</p>';
  S.ideas.forEach(x => {
    h += '<div class="list-item"><div class="main small">' + esc(x.text) + ' <span class="muted">(' + fmtShort(x.date) + ')</span></div><button class="icon-btn shrink" data-act="idea-del" data-id="' + x.id + '">✕</button></div>';
  });
  h += '<div class="row" style="margin-top:8px"><input id="idea-new" placeholder="Ajouter une idée à la main"><button class="btn shrink" data-act="idea-add">+</button></div>';
  if (S.ideas.length) h += '<div class="row" style="margin-top:8px"><button class="btn" data-act="ideas-copy">📋 Copier la liste</button>' + (navigator.share ? '<button class="btn ghost" data-act="ideas-share">Partager</button>' : '') + '</div>';
  return h + '</div>';
}

const COACH_ACT = {
  'coach-open': () => openCoach(),
  'coach-send': () => coachSend($('#coach-in').value),
  'coach-quick': el => {
    const q = COACH_QUICK[+el.dataset.k];
    if (/idée/.test(q)) { $('#coach-in').value = 'Note une idée pour Claude : '; $('#coach-in').focus(); return; }
    coachSend(q);
  },
  'coach-clear': () => { if (confirm('Effacer la conversation ?')) { S.chat = []; save(); openCoach(); } },
  'coach-apply': el => {
    const m = S.chat[+el.dataset.m], k = +el.dataset.k;
    try {
      applyCoachAction(m.actions[k]);
      m.applied = m.applied || []; m.applied[k] = 'yes';
      save(); renderCoachMsgs(); toast('Modification appliquée');
    } catch (e) { toast(e.message); }
  },
  'coach-refuse': el => { const m = S.chat[+el.dataset.m]; m.applied = m.applied || []; m.applied[+el.dataset.k] = 'no'; save(); renderCoachMsgs(); },
  'idea-del': el => { S.ideas = S.ideas.filter(x => x.id !== el.dataset.id); save(); render(); },
  'idea-add': () => { const t = $('#idea-new').value.trim(); if (!t) return; S.ideas.push({ id: uid(), date: todayKey(), text: t }); save(); render(); },
  'ideas-copy': async () => {
    try { await navigator.clipboard.writeText(ideasText()); toast('Liste copiée : colle-la à Claude'); }
    catch (e) { prompt('Copie ce texte :', ideasText()); }
  },
  'ideas-share': () => { navigator.share({ title: 'Demandes Carnet muscu', text: ideasText() }).catch(() => {}); }
};
const COACH_INPUT = {};
