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
        if (e.name === name && e.sets.length) out.push({ date: w.date, endedAt: w.endedAt || w.date, workoutId: w.id, sets: e.sets, type: e.type });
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

  /* Suggestion pour la prochaine fois. def = { repMin, repMax, sets }, variant = { name, type, step } */
  suggest(state, def, variant, excludeId) {
    const hist = this.history(state, variant.name, excludeId);
    const type = variant.type, step = variant.step || 2.5;
    const unit = type === 'assisted' ? 'kg d’assistance' : type === 'bodyweight' ? 'kg de lest' : 'kg';
    if (!hist.length) {
      return {
        load: null, kind: 'new',
        text: type === 'assisted' ? 'Première fois : choisis une assistance qui te permet ' + def.repMin + '-' + def.repMax + ' reps propres.'
          : type === 'bodyweight' ? 'Première fois : commence sans lest, vise ' + def.repMin + '-' + def.repMax + ' reps.'
          : 'Première fois : choisis une charge qui te permet ' + def.repMin + '-' + def.repMax + ' reps propres, en gardant de la réserve.'
      };
    }
    const last = hist[0];
    const L = this.workingLoad(last.sets, type);
    const setsL = last.sets.filter(s => s.load === L);
    const allTop = setsL.every(s => s.reps >= def.repMax) && last.sets.every(s => s.reps >= def.repMax);
    const anyBelow = setsL.some(s => s.reps < def.repMin);
    let prevBelow = false;
    if (anyBelow && hist[1]) {
      const prevSetsL = hist[1].sets.filter(s => s.load === L);
      prevBelow = prevSetsL.length > 0 && prevSetsL.some(s => s.reps < def.repMin);
    }
    if (allTop) {
      if (type === 'assisted') {
        const n = Math.max(0, this.roundStep(L - step, step));
        return { load: n, kind: 'up', text: 'Haut de fourchette partout : baisse l’assistance à ' + fmtNum(n) + ' kg.' };
      }
      const n = this.roundStep(L + step, step);
      if (type === 'bodyweight') return { load: n, kind: 'up', text: 'Haut de fourchette partout : ajoute du lest (' + fmtNum(n) + ' kg).' };
      return { load: n, kind: 'up', text: 'Haut de fourchette partout : monte à ' + fmtNum(n) + ' kg (+' + fmtNum(step) + ').' };
    }
    if (anyBelow && prevBelow) {
      if (type === 'assisted') {
        const n = Math.max(this.roundStep(L * 1.1, step), this.roundStep(L + step, step));
        return { load: n, kind: 'down', text: 'Sous ' + def.repMin + ' reps deux fois de suite : remonte l’assistance à ' + fmtNum(n) + ' kg.' };
      }
      let n = this.roundStep(L * 0.9, step);
      if (n > L - step) n = this.roundStep(L - step, step);
      n = Math.max(0, n);
      return { load: n, kind: 'down', text: 'Sous ' + def.repMin + ' reps deux fois de suite à ' + fmtNum(L) + ' ' + unit + ' : redescends à ' + fmtNum(n) + ' ' + unit + ' (≈ −10 %).' };
    }
    const rirs = last.sets.map(s => s.rir).filter(r => r != null);
    if (rirs.length === last.sets.length && rirs.every(r => r >= 3) && setsL.every(s => s.reps >= def.repMin)) {
      if (type === 'assisted') {
        const n = Math.max(0, this.roundStep(L - step, step));
        return { load: n, kind: 'up', text: 'Il te restait 3 reps ou plus partout : trop facile, baisse l’assistance à ' + fmtNum(n) + ' kg.' };
      }
      const n = this.roundStep(L + step, step);
      return { load: n, kind: 'up', text: 'Il te restait 3 reps ou plus partout : trop facile, monte à ' + fmtNum(n) + ' ' + unit + '.' };
    }
    const lastReps = last.sets.map(s => s.reps).join('/');
    return { load: L, kind: 'keep', text: 'Garde ' + fmtNum(L) + ' ' + unit + ' et ajoute des reps (la dernière fois : ' + lastReps + ', objectif ' + def.repMax + ' partout).' };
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

  /* Phase : 3 premières semaines à partir de la première séance. */
  phase(state) {
    const first = state.firstWorkoutDate;
    if (!first || daysBetween(first, todayKey()) < 21) {
      return { early: true, text: 'Les 3 premières semaines : 3 séries, mais garde 2 reps en réserve pour apprendre le mouvement. Ensuite tu pourras aller à l’échec sur la dernière série.' };
    }
    return { early: false, text: 'Lourd : 1 rep en réserve sur les 2 premières séries, la dernière jusqu’à l’échec (sans casser la technique).' };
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
