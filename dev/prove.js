/* For every level: the recorded solution works in the real game, and an exhaustive search
 * shows it can't be done with fewer echoes (or, where knocking is the point, without knocking). */
(function () {
  const NEEDS_KNOCK = ['Knock', 'Thank You', 'Leapfrog', 'Side Step', 'Shadow Walk', 'Round Robin', 'Full Canon'], out = []; let bad = 0;
  const check = (ok, text) => { if (!ok) bad++; out.push((ok ? '  ok    ' : '  FAIL  ') + text); };
  TinLevels.forEach((def, i) => {
    out.push(`${i + 1}. ${def.name} (${def.echoes} echoes, ${def.beats} beats)`);
    const sol = TinSolutions[i], v = TinSolver.verify(def, sol);
    check(v === 'ok' && sol.length === def.echoes + 1, `solution ${sol.join(' | ')}: ${v}`);
    if (def.echoes) {
      const r = TinSolver.solve(def, def.echoes - 1);   // covers every smaller number too: an echo may simply rest
      check(r.solved === false, `no solution with ${def.echoes - 1} echoes (${r.states} positions searched)`);
    }
    if (NEEDS_KNOCK.includes(def.name)) {
      const r = TinSolver.solve(def, def.echoes, { noKnock: true });
      check(r.solved === false, `no solution without knocking (${r.states} positions searched)`);
    }
  });
  out.push('', bad ? bad + ' CHECKS FAILED' : 'ALL CHECKS PASSED');
  document.getElementById('out').textContent = out.join('\n');
})();
