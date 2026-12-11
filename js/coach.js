/* Coach automatique (règles, sans IA) + calculs de progrès. */
'use strict';

const Coach = {
  e1rm(kg, reps) { return kg * (1 + reps / 30); },

  roundStep(x, step) { return Math.round(Math.round(x / step) * step * 100) / 100; },

  /* Historique d'un exercice réellement fait (par nom), du plus récent au plus ancien. */
  history(state, name, excludeId) {
    const out = [];
    state.workouts.forEach(w => {
      if (w.id === excludeId) return;
      w.exercises.forEach(e => {
        if (e.name === name && e.sets.length) out.push({ date: w.date, endedAt: w.endedAt || w.date, workoutId: w.id, sets: e.sets, type: e.type, repMin: e.repMin, repMax: e.repMax });
      });
    });
    out.sort((a, b) => (b.endedAt > a.endedAt ? 1 : b.endedAt < a.endedAt ? -1 : 0));
    return out;
  },

  /* Charge de travail d'une séance : la plus fréquente (à égalité : la meilleure). */
  workingLoad(sets, type) {
    const count = {};
    sets.forEach(s => { count[s.load] = (count[s.load] || 0) + 1; });
    let best = null, bestN = -1;
    Object.keys(count).map(Number).forEach(l => {
      const n = count[l];
      const better = type === 'assisted' ? l < best : l > best;
      if (n > bestN || (n === bestN && better)) { best = l; bestN = n; }
    });
    return best;
  },

  floorStep(x, step) { return Math.floor(x / step + 1e-9) * step; },

  /* Suggestion (double progression). def = { repMin, repMax, sets }, variant = { name, type, step }.
     extraLast : séance en cours à traiter comme « la dernière fois » (pour la carte « Prochaine fois »). */
  suggest(state, def, variant, excludeId, extraLast) {
    let hist = this.history(state, variant.name, excludeId);
    if (extraLast) hist = [extraLast].concat(hist);
    return this.suggestFrom(hist, def, variant);
  },

  suggestFrom(hist, def, variant) {
    const type = variant.type, step = variant.step || 2.5;
    const range = def.repMin + (def.repMax !== def.repMin ? '-' + def.repMax : '');
    const unit = type === 'assisted' ? 'kg d’assistance' : type === 'bodyweight' ? 'kg de lest' : 'kg';
    const target = load => (type === 'assisted' ? 'Assistance ' + fmtNum(load) + ' kg' : type === 'bodyweight' ? (load ? 'Lest ' + fmtNum(load) + ' kg' : 'Poids du corps') : fmtNum(load) + ' kg') + ' × ' + range;
    const assistNote = type === 'assisted' ? ' Moins d’assistance = progrès.' : '';
    const out = (load, kind, reason, extra) => Object.assign({ load, kind, reason: reason + (kind === 'up' ? assistNote : ''), target: load != null ? target(load) : 'À toi de choisir × ' + range }, extra || {},
      { text: reason + (kind === 'up' ? assistNote : '') + (load != null ? ' → ' + target(load) : '') });
    if (!hist.length) {
      return out(null, 'new', type === 'assisted' ? 'Première fois : choisis une assistance qui te permet ' + range + ' reps propres.'
        : type === 'bodyweight' ? 'Première fois : commence sans lest, vise ' + range + ' reps.'
        : 'Première fois : choisis une charge qui te permet ' + range + ' reps propres, en gardant 2 reps en réserve.', type === 'bodyweight' ? { load: 0 } : null);
    }
    const last = hist[0];
    const L = this.workingLoad(last.sets, type);
    const reps = last.sets.map(s => s.reps).join('-');
    const rirs = last.sets.map(s => s.rir).filter(r => r != null);
    const rirTxt = rirs.length === last.sets.length
      ? (rirs.every(r => r === rirs[0]) ? ' avec ' + (rirs[0] === 3 ? '3 reps ou plus' : rirs[0] + ' rep' + (rirs[0] > 1 ? 's' : '')) + ' en réserve' : ' avec ' + rirs.map(r => r === 3 ? '3+' : r).join('/') + ' reps en réserve')
      : '';
    const did = 'tu as fait ' + reps + ' à ' + fmtNum(L) + ' ' + unit + rirTxt;
    const up = () => type === 'assisted' ? Math.max(0, this.roundStep(L - step, step)) : this.roundStep(L + step, step);

    // La fourchette a changé depuis la dernière fois : on recalcule à partir du 1RM estimé (Epley)
    if (last.repMin != null && last.repMax != null && (last.repMin !== def.repMin || last.repMax !== def.repMax)) {
      if (type === 'weight') {
        const best = Math.max(...last.sets.map(s => this.e1rm(s.load, s.reps)));
        const mid = (def.repMin + def.repMax) / 2;
        const n = Math.max(step, this.floorStep(best / (1 + mid / 30), step));
        const kind = n > L + 1e-9 ? 'up' : n < L - 1e-9 ? 'down' : 'keep';
        return out(n, kind, 'Nouvelle fourchette (' + range + ' au lieu de ' + last.repMin + '-' + last.repMax + ') : charge recalculée à partir de ta dernière fois (' + reps + ' à ' + fmtNum(L) + ' kg).', { rangeChanged: true });
      }
      return out(L, 'keep', 'Nouvelle fourchette (' + range + ') : garde ' + fmtNum(L) + ' ' + unit + ' et vise ' + range + ' reps.', { rangeChanged: true });
    }

    const setsL = last.sets.filter(s => s.load === L);
    const allTop = last.sets.every(s => s.reps >= def.repMax);
    const below = setsL.filter(s => s.reps < def.repMin);
    const missed = last.sets.length < (def.sets || 3);
    if (allTop && !missed) return out(up(), 'up', 'Haut de la fourchette sur toutes les séries : ' + did + '.');
    if (rirs.length === last.sets.length && rirs.every(r => r >= 3) && below.length === 0 && !missed) {
      return out(up(), 'up', 'Trop facile : ' + did + '.');
    }
    if (below.length) {
      const prev = hist[1];
      const prevBelow = prev && prev.repMin === last.repMin && prev.sets.some(s => s.load === L && s.reps < def.repMin);
      if (prevBelow) {
        const far = below.filter(s => s.reps <= def.repMin - 3).length >= Math.ceil(setsL.length / 2);
        let n;
        if (type === 'assisted') n = far ? Math.max(this.roundStep(L * 1.1, step), this.roundStep(L + step, step)) : this.roundStep(L + step, step);
        else { n = far ? Math.min(this.roundStep(L * 0.9, step), this.roundStep(L - step, step)) : this.roundStep(L - step, step); n = Math.max(0, n); }
        return out(n, 'down', 'Deux séances de suite sous ' + def.repMin + ' reps (' + did + ') : on baisse ' + (far ? 'd’environ 10 %' : 'd’un palier') + ' pour repartir propre.');
      }
      return out(L, 'keep', 'Sous ' + def.repMin + ' reps une fois (' + did + ') : ça arrive (fatigue, sommeil). On retente avant de baisser.');
    }
    if (missed) return out(L, 'keep', 'Il manquait des séries la dernière fois (' + did + ') : garde la charge et fais tes ' + (def.sets || 3) + ' séries.');
    return out(L, 'keep', did.charAt(0).toUpperCase() + did.slice(1) + ' : ajoute 1 rep par série jusqu’à ' + def.repMax + ' partout, puis on monte.');
  },

  /* Score pour comparer deux séances du même exercice : tableau comparé dans l'ordre. */
  score(sets, type) {
    const totalReps = sets.reduce((a, s) => a + s.reps, 0);
    if (type === 'assisted') return [-Math.min(...sets.map(s => s.load)), totalReps];
    if (type === 'bodyweight') return [Math.max(...sets.map(s => s.load)), totalReps];
    const best = Math.max(...sets.map(s => this.e1rm(s.load, s.reps)));
    const vol = sets.reduce((a, s) => a + s.load * s.reps, 0);
    return [Math.round(best * 10) / 10, vol];
  },

  compare(curSets, prevSets, type) {
    if (!prevSets) return 'new';
    const a = this.score(curSets, type), b = this.score(prevSets, type);
    for (let i = 0; i < a.length; i++) {
      if (a[i] > b[i] + 1e-6) return 'up';
      if (a[i] < b[i] - 1e-6) return 'down';
    }
    return 'same';
  },

  /* Valeur affichée sur le graphique d'un exercice. */
  metric(sets, type) {
    if (type === 'assisted') return Math.min(...sets.map(s => s.load));
    if (type === 'bodyweight') return sets.reduce((a, s) => a + s.reps, 0);
    return Math.max(...sets.map(s => this.e1rm(s.load, s.reps)));
  },
  metricLabel(type) {
    return type === 'assisted' ? 'Assistance (kg) — plus bas = mieux'
      : type === 'bodyweight' ? 'Reps totales' : '1RM estimé (kg)';
  },

  /* Phase : 3 premières semaines (à partir du début du plan ou de la première séance). */
  phaseStart(state) {
    const a = state.targets.startDate, b = state.firstWorkoutDate;
    return a && b ? (a < b ? a : b) : (a || b || todayKey());
  },
  phase(state) {
    const start = this.phaseStart(state);
    if (daysBetween(start, todayKey()) < 21) {
      return { early: true, text: 'Jusqu’au ' + fmtDate(addDays(start, 20)) + ' (tes 3 premières semaines) : garde 2 reps en réserve sur toutes les séries, pour apprendre la technique.' };
    }
    return { early: false, text: 'Barre et haltères lourds : garde 1-2 reps en réserve. Machines et poulies : la dernière série peut aller jusqu’à l’échec (technique propre).' };
  },
  /* Consigne d'effort pour un exercice. */
  effort(state, name, def) {
    if (this.phase(state).early) return '2 reps en réserve sur chaque série (apprentissage).';
    return ExLib.heavyFree(name, def) ? '1-2 reps en réserve, pas d’échec (exercice lourd en charge libre).' : 'Dernière série jusqu’à l’échec, technique propre.';
  },

  nextSessionKey(state) {
    const rot = state.program.rotation.filter(k => state.program.sessions[k]);
    if (!rot.length) return Object.keys(state.program.sessions)[0];
    const done = state.workouts.filter(w => rot.includes(w.sessionKey));
    if (!done.length) return rot[0];
    done.sort((a, b) => (a.endedAt > b.endedAt ? 1 : -1));
    const last = done[done.length - 1].sessionKey;
    return rot[(rot.indexOf(last) + 1) % rot.length];
  }
};

/* ---------- Poids : moyenne 7 jours, plan, ajustement ---------- */
const WeightCoach = {
  sorted(state) { return state.weights.slice().sort((a, b) => (a.date > b.date ? 1 : -1)); },

  avg7(state) {
    const ws = this.sorted(state);
    return ws.map(w => {
      const from = addDays(w.date, -6);
      const win = ws.filter(x => x.date >= from && x.date <= w.date);
      return { date: w.date, kg: win.reduce((a, x) => a + x.kg, 0) / win.length };
    });
  },

  planAt(state, k) {
    const t = state.targets;
    const total = t.months * 30.4375;
    const d = Math.max(0, Math.min(total, daysBetween(t.startDate, k)));
    return t.startWeight + (t.targetWeight - t.startWeight) * d / total;
  },

  planEnd(state) {
    const t = state.targets;
    return addDays(t.startDate, Math.round(t.months * 30.4375));
  },

  status(state) {
    const a = this.avg7(state);
    if (!a.length) return null;
    const last = a[a.length - 1];
    const plan = this.planAt(state, last.date);
    const diff = last.kg - plan;
    let label, cls;
    if (diff > 0.5) { label = 'En avance sur le plan'; cls = 'warn'; }
    else if (diff < -0.5) { label = 'En retard sur le plan'; cls = 'bad'; }
    else { label = 'Dans le plan'; cls = 'good'; }
    return { avg: last.kg, date: last.date, plan, diff, label, cls };
  },

  /* Règle d'ajustement : à partir de 4 semaines, en ignorant les 2 premières. */
  adjustment(state) {
    const t = state.targets;
    const ws = this.sorted(state);
    if (!ws.length) return { ready: false, text: 'Pèse-toi 3-4 fois par semaine, le matin à jeun, pour que l’appli puisse ajuster tes calories.' };
    const start = t.startDate < ws[0].date ? t.startDate : ws[0].date;
    const today = todayKey();
    const age = daysBetween(start, today);
    if (age < 28) {
      return { ready: false, text: 'Ajustement des calories possible à partir de 4 semaines (dans ' + (28 - age) + ' j). Les 2 premières semaines sont ignorées à cause de l’eau stockée avec la créatine.' };
    }
    const from = addDays(start, 14);
    const recentFrom = addDays(today, -28) > from ? addDays(today, -28) : from;
    const pts = ws.filter(w => w.date >= recentFrom);
    if (pts.length < 4 || daysBetween(pts[0].date, pts[pts.length - 1].date) < 10) {
      return { ready: false, text: 'Pas assez de pesées récentes pour ajuster (il en faut au moins 4 sur 10 jours ou plus).' };
    }
    const xs = pts.map(p => daysBetween(recentFrom, p.date)), ys = pts.map(p => p.kg);
    const mx = xs.reduce((a, b) => a + b, 0) / xs.length, my = ys.reduce((a, b) => a + b, 0) / ys.length;
    let num = 0, den = 0;
    xs.forEach((x, i) => { num += (x - mx) * (ys[i] - my); den += (x - mx) * (x - mx); });
    const perMonth = den ? (num / den) * 30.4375 : 0;
    const base = 'Rythme récent : ' + (perMonth >= 0 ? '+' : '') + fmtNum(perMonth, 2) + ' kg/mois (objectif 1 à 1,25).';
    if (state.lastAdjust && daysBetween(state.lastAdjust, today) < 14) {
      return { ready: true, perMonth, delta: 0, text: base + ' Calories ajustées le ' + fmtDate(state.lastAdjust) + ' : attends 2 semaines avant de rechanger.' };
    }
    if (perMonth > 1.5) return { ready: true, perMonth, delta: -200, text: base + ' Tu prends trop vite : baisse de 200 kcal.' };
    if (perMonth < 0.8) return { ready: true, perMonth, delta: 200, text: base + ' Tu prends trop lentement : augmente de 200 kcal.' };
    return { ready: true, perMonth, delta: 0, text: base + ' Parfait, ne change rien.' };
  }
};
