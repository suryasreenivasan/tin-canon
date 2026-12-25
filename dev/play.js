/* Paste into the console (or load with a script tag) to play recorded solutions through the real
 * page: key presses or on-screen buttons, never the game object. autoplay({ touch: true }) */
window.autoplay = async function ({ touch = false, from = 0, to = TinSolutions.length - 1, gap = 40 } = {}) {
  const sleep = ms => new Promise(r => setTimeout(r, ms)), $ = s => document.querySelector(s), log = [];
  const until = async f => { for (let i = 0; i < 600; i++) { if (f()) return true; await sleep(20); } throw new Error('stuck: ' + log.join(', ')); };
  const key = code => (document.activeElement || document.body).dispatchEvent(new KeyboardEvent('keydown', { code, bubbles: true, cancelable: true }));
  $('#b-levels').click(); document.querySelectorAll('#grid button')[from].click();
  for (let i = from; i <= to; i++) {
    const verses = TinSolutions[i];
    for (let v = 0; v < verses.length; v++) {
      for (const ch of verses[v]) {
        await until(() => !TinCanon.busy); await sleep(gap);
        const d = '.URDL'.indexOf(ch);
        if (touch) $(`.pad [data-dir="${d}"]`).click(); else key(['Space', 'ArrowUp', 'ArrowRight', 'ArrowDown', 'ArrowLeft'][d]);
      }
      if (v < verses.length - 1) { await until(() => !TinCanon.busy); if (touch) $('#b-verse').click(); else key('Enter'); }
    }
    await until(() => $('#won').open);
    log.push(`${$('#num').textContent} ${$('#name').textContent}: ${$('#wp').textContent}`);
    if (i < to) $('#b-next').click();
  }
  return log;
};
