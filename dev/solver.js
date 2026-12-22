/* Exact solver. A solution with k echoes is k+1 runs, where run i was recorded in a world
 * holding only echoes 1..i-1. So we play all k+1 worlds side by side, beat by beat, and search
 * breadth-first over what every bird does. Nothing is skipped except exact repeats, so
 * "no solution" is a proof, and the first solution found uses the fewest beats. */
(function (root) {
  'use strict';
  const T = typeof require !== 'undefined' ? require('../js/logic.js') : root.TinLogic;
  const enc = s => String.fromCharCode(...s.pos.map((p, i) => p * 2 + (s.carry[i] ? 1 : 0) + 1),
    400 + (s.flipped ? 1 : 0), ...s.keys.map(x => 500 + x), 600, ...s.unlocked.slice().sort().map(x => x + 700), 800, ...s.holes.slice().sort().map(x => x + 900));

  function solve(def, echoes, opt = {}) {
    const L = T.parse(def), worlds = echoes + 1, cap = opt.cap || 3e6;
    let layer = [{ w: Array.from({ length: worlds }, (_, i) => T.initial(L, i + 1)), prev: null, d: null }];
    const seen = new Set([layer[0].w.map(enc).join('')]);
    for (let t = 0; t < def.beats; t++) {
      const next = [];
      for (const node of layer) {
        const choices = node.w.map((s, i) => [0, 1, 2, 3, 4].filter(d => {
          const r = T.look(L, s, i, d); return r === 'ok' || (r === 'knock' && !opt.noKnock);
        }));
        const dirs = [];
        const rec = i => {
          if (i === worlds) {
            const w = node.w.map((s, j) => T.step(L, s, dirs.slice(0, j + 1)));
            // an earlier world being solved means the level was already over
            for (let j = 0; j < worlds - 1; j++) if (w[j].solved) return;
            const key = w.map(enc).join('');
            if (seen.has(key)) return;
            seen.add(key);
            const n = { w, prev: node, d: dirs.slice() };
            if (w[worlds - 1].solved) throw n;
            next.push(n); return;
          }
          for (const d of choices[i]) { dirs[i] = d; rec(i + 1); }
        };
        try { rec(0); } catch (n) {
          if (!n.w) throw n;
          const steps = []; for (let q = n; q.prev; q = q.prev) steps.unshift(q.d);
          return { solved: true, beats: t + 1, states: seen.size, runs: Array.from({ length: worlds }, (_, i) => steps.map(s => '.URDL'[s[i]]).join('')) };
        }
        if (seen.size > cap) return { solved: null, states: seen.size };
      }
      if (!next.length) break;
      layer = next;
    }
    return { solved: false, states: seen.size };
  }

  /* Play a recorded solution through the real game Session, exactly as a player would. */
  function verify(def, runs) {
    const g = new T.Session(def);
    for (let r = 0; r < runs.length; r++) {
      for (const ch of runs[r]) {
        const m = g.move('.URDL'.indexOf(ch));
        if (!m.ok) return 'run ' + (r + 1) + ' has an illegal move';
        if (g.state.solved) return r === runs.length - 1 ? 'ok' : 'solved early';
      }
      if (r < runs.length - 1 && !g.nextVerse()) return 'too many echoes';
    }
    return 'not solved';
  }
  const api = { solve, verify };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.TinSolver = api;
})(typeof self !== 'undefined' ? self : this);
