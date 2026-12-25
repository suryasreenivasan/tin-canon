/* Input, animation clock, menus and saving. The rules live in logic.js, the pictures in draw.js. */
(function () {
  'use strict';
  const T = TinLogic, A = TinAudio, D = TinDraw, LEVELS = TinLevels, $ = id => document.getElementById(id);
  const cv = $('game'), c = cv.getContext('2d'), calmQ = matchMedia('(prefers-reduced-motion: reduce)');
  const BEAT = 0.15, AUTO = 0.45;

  const save = { solved: {}, at: 0, muted: false };
  try { Object.assign(save, JSON.parse(localStorage.getItem('tin-canon') || '{}')); } catch (e) { /* private mode: play without saving */ }
  const store = () => { try { localStorage.setItem('tin-canon', JSON.stringify(save)); } catch (e) { /* same */ } };
  // Progress is kept by level name. Saves from the 12-level version used positions: translate them once.
  const FIRST = ['Wind Up', 'Hold the Door', 'Two Doors', 'Chord', 'Errand', 'Lever', 'Paper Floor', 'Trio', 'Knock', 'Convoy', 'Shadow Walk', 'Full Canon'];
  if (typeof save.at === 'number') {
    save.solved = Object.fromEntries(Object.entries(save.solved).map(([k, v]) => [FIRST[k] || k, v]));
    save.at = FIRST[save.at] || FIRST[0];
  }
  const solved = i => save.solved[LEVELS[i].name];
  const unlocked = i => i <= LEVELS.reduce((far, _, k) => solved(k) !== undefined ? k + 2 : far, 0);   // two past the furthest one solved

  let index, g, anim, face, lay, W = 0, H = 0, dpr = 1;
  let shown, runs, beat, speed;     // what is on screen: a list of states, and a position in it that glides
  let after = null, queue = [], autoAt = 0, won = -1, wonDone = false, shake = 0, nudge = 0, nudgeDir = 0, bits = [], hintT = 0, time = 0, last = 0;

  function show(text, warn) { $('hint').textContent = text; $('hint').classList.toggle('warn', !!warn); hintT = warn ? 2.6 : 0; }
  function restHint() { show(LEVELS[index].hint || ''); }

  function sync() { shown = g.states.slice(); runs = g.runs.map(r => r.slice()); beat = g.live.length; }
  function load(i) {
    index = Math.max(0, Math.min(LEVELS.length - 1, i)); g = new T.Session(LEVELS[index]);
    save.at = LEVELS[index].name; store(); sync(); after = null; queue = []; autoAt = 0; won = -1; wonDone = false; bits = []; shake = nudge = 0;
    face = g.level.cells.map(() => 1).slice(0, 4); anim = g.level.cells.map((_, q) => target(q, g.state));
    $('num').textContent = index + 1; $('name').textContent = LEVELS[index].name; document.title = LEVELS[index].name + ' · Tin Canon';
    restHint(); buttons(); resize();
    // Echoes are new on the first level that has one, so explain them there, once.
    if (LEVELS[index].echoes && !save.met && solved(index) === undefined && !document.querySelector('dialog[open]')) { $('echo').showModal(); $('b-echo').focus(); }
  }
  function target(i, s) {
    const ch = g.level.cells[i];
    if ('ABCGOL'.includes(ch)) return T.isOpen(g.level, s, i) || s.pos.includes(i) ? 0 : 1;
    if (ch === 't') return s.flipped ? 1 : 0;
    if (ch === '~') return s.holes.includes(i) ? 0 : 1;
    return 0;
  }
  function buttons() {
    const busy = won >= 0;
    $('b-undo').disabled = busy || (!g.live.length && g.runs.length < 2);
    $('b-retry').disabled = busy || !g.live.length;
    $('b-clear').disabled = busy || g.runs.length < 2;
    $('b-verse').disabled = busy || !g.canRecord;
    $('b-clear').hidden = $('b-verse').hidden = g.level.echoes === 0;
    cv.setAttribute('aria-label', `Level ${index + 1}, ${LEVELS[index].name}. Beat ${g.live.length} of ${g.level.beats}. ${g.runs.length - 1} of ${g.level.echoes} echoes recorded.`);
  }

  /* Glide the picture to a beat, then run fn (used to swap in the new verse once the rewind lands). */
  function glide(to, secs, fn) { after = { to, fn }; speed = calmQ.matches ? Infinity : Math.max(1, Math.abs(beat - to)) / secs; if (calmQ.matches) settle(); }
  function settle() { if (!after) return; beat = after.to; const f = after.fn; after = null; if (f) f(); }

  function act(kind, dir) {
    if (won >= 0 || document.querySelector('dialog[open]')) return;
    if (after) { if (kind === 'move') { if (queue.length < 2) queue.push(dir); return; } settle(); queue = []; }
    if (autoAt && kind === 'move') return;
    autoAt = 0;
    if (kind === 'move') return move(dir);
    if (kind === 'undo') {
      const u = g.undo(); if (!u) return;
      A.play('rest');
      if (u === 'move') glide(g.live.length, BEAT * .7, sync); else { sync(); show('Back to the last verse.', true); }
    } else if (kind === 'retry') { if (g.restartVerse()) { A.play('rewind'); glide(0, .4, sync); } }
    else if (kind === 'clear') { if (g.clear()) { A.play('rewind'); glide(0, .4, sync); } }
    else if (kind === 'verse') verse();
    buttons();
  }
  function verse() {
    if (!g.nextVerse()) return;
    A.play('rewind'); glide(0, .55, () => { sync(); face = face.map(() => 1); }); buttons();
  }
  function move(dir) {
    const n = g.runs.length, r = g.move(dir), t = g.live.length - 1;
    if (!r.ok) {
      if (r.why === 'time') { shake = 1; A.play('late'); show('The verse is over. Undo, or retry it.', true); }
      else { nudge = 1; nudgeDir = dir; A.play('wall'); }
      return;
    }
    const wasOpen = openDoors(shown[shown.length - 1]);
    shown = g.states.slice(); runs = g.runs.map(q => q.slice());
    const stuck = new Set(r.events.filter(e => e.type === 'knock' || e.type === 'wall').map(e => e.bird));
    runs.forEach((q, b) => {
      const d = q[t] || 0; if (d === T.LEFT) face[b] = -1; if (d === T.RIGHT) face[b] = 1;
      if (!stuck.has(b)) A.note(t, d, n - 1 - b);
    });
    if (!dir) A.play('rest');
    new Set(r.events.map(e => e.type)).forEach(k => { if (k !== 'wall') A.play(k); });
    if (openDoors(g.state) !== wasOpen) A.play('door');
    if (r.knocked && navigator.vibrate && (!navigator.userActivation || navigator.userActivation.hasBeenActive)) navigator.vibrate(12);
    glide(t + 1, BEAT, g.state.solved ? win : null);
    if (!g.state.solved && g.beatsLeft === 0) {
      if (g.canRecord) autoAt = time + BEAT + AUTO;
      else { shake = 1; A.play('late'); show('The verse is over. Undo, or retry it.', true); }
    }
    buttons();
  }
  const openDoors = s => g.level.cells.map((ch, i) => 'ABC'.includes(ch) && T.isOpen(g.level, s, i) ? 1 : 0).join('');

  function win() {
    won = 0; queue = []; const beats = g.runs.reduce((a, r) => a + r.length, 0), best = solved(index);
    save.solved[LEVELS[index].name] = best === undefined ? beats : Math.min(best, beats); store(); A.song(g.runs); buttons(); show('');
    if (!calmQ.matches) for (const p of g.level.perches) for (let i = 0; i < 16; i++) {
      const a = -Math.PI / 2 + (Math.random() - .5) * 2.2, v = 3 + Math.random() * 4;
      bits.push({ x: p % g.level.w + .5, y: (p / g.level.w | 0) + .3, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: 0, vr: (Math.random() - .5) * 8, life: 1.2 + Math.random() * .8, c: D.colours[i % 5] });
    }
    const all = LEVELS.every((_, i) => solved(i) !== undefined), lastOne = index === LEVELS.length - 1;
    $('wt').textContent = lastOne ? 'The whole canon sings' : ['In tune', 'Lovely', 'Encore', 'In harmony'][index % 4];
    $('wp').textContent = `${beats} beats in ${g.runs.length} ${g.runs.length > 1 ? 'verses' : 'verse'}` + (best !== undefined && best < beats ? `. Your best is ${best}.` : '.') + (lastOne && all ? ` All ${LEVELS.length} tunes solved. Thank you for playing.` : '');
    $('b-next').textContent = lastOne ? 'All tunes' : 'Next tune';
  }

  function menu() {
    const grid = $('grid'); grid.textContent = '';
    LEVELS.forEach((def, i) => {
      const b = document.createElement('button'), t = document.createElement('canvas'), s = document.createElement('span'), done = solved(i) !== undefined;
      D.thumb(t, def); s.textContent = `${i + 1}. ${def.name}${done ? '\u00a0✓' : ''}`; b.append(t, s);
      b.disabled = !unlocked(i); if (done) b.classList.add('done'); if (i === index) b.setAttribute('aria-current', 'true');
      if (b.disabled) b.setAttribute('aria-label', s.textContent + ', locked');
      b.onclick = () => { $('levels').close(); load(i); }; grid.append(b);
    });
    $('levels').showModal(); const cur = grid.querySelector('[aria-current]'); if (cur) cur.focus();
  }
  function mute(m) { A.muted = save.muted = m; store(); document.body.classList.toggle('muted', m); $('b-mute').setAttribute('aria-pressed', String(!m)); }

  function resize() {
    const r = cv.getBoundingClientRect(); W = r.width; H = r.height; dpr = Math.min(devicePixelRatio || 1, 3);
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); if (g) lay = D.layout(g.level, W, H);
  }
  function tick(dt) {
    time += dt; const calm = calmQ.matches;
    if (after) { const d = after.to - beat, s = speed * dt; if (Math.abs(d) <= s) settle(); else beat += Math.sign(d) * s; }
    if (!after && queue.length && !autoAt && won < 0) move(queue.shift());
    if (autoAt && time >= autoAt && !after) { autoAt = 0; queue = []; verse(); }
    if (won >= 0) { won += dt; if (won > (calm ? .5 : 1.9) && !wonDone) { wonDone = true; $('won').showModal(); $('b-next').focus(); } }
    shake = Math.max(0, shake - dt * 3); nudge = Math.max(0, nudge - dt * 7);
    if (hintT && (hintT -= dt) <= 0) restHint();
    const near = shown[Math.round(beat)];
    anim = anim.map((v, i) => { const t = target(i, near); return calm ? t : v + (t - v) * Math.min(1, dt * 16); });
    bits = bits.filter(b => (b.life -= dt) > 0); bits.forEach(b => { b.vy += 9 * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.r += b.vr * dt; });
  }
  function draw() {
    c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, W, H);
    const i = Math.min(Math.floor(beat + 1e-6), shown.length - 1), j = Math.min(i + 1, shown.length - 1), calm = calmQ.matches;
    const v = { level: g.level, lay, runs, beat, a: shown[i], b: shown[j], p: j === i ? 0 : Math.max(0, beat - i), dirs: runs.map(r => r[i] || 0), anim, face, time, won, calm, shake: calm ? 0 : shake, nudge: calm ? 0 : nudge, nudgeDir, bits };
    D.drawRoll(c, v); D.drawBoard(c, v);
  }
  function frame(now) { let dt = Math.min(.5, (now - last) / 1000 || 0); last = now; for (; dt > 0; dt -= 1 / 30) tick(Math.min(dt, 1 / 30)); draw(); requestAnimationFrame(frame); }

  // --- input
  const KEYS = { ArrowUp: 1, ArrowRight: 2, ArrowDown: 3, ArrowLeft: 4, KeyW: 1, KeyD: 2, KeyS: 3, KeyA: 4, Space: 0, Period: 0 };
  addEventListener('keydown', e => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.code === 'KeyM') return mute(!A.muted);
    if (document.querySelector('dialog[open]')) return;
    const onButton = document.activeElement && document.activeElement.tagName === 'BUTTON';
    if (onButton && (e.code === 'Space' || e.code === 'Enter')) return;   // let the focused button work
    if (e.code in KEYS) { e.preventDefault(); act('move', KEYS[e.code]); }
    else if (e.repeat && e.code !== 'KeyZ') return;
    else if (e.code === 'KeyZ' || e.code === 'Backspace') { e.preventDefault(); act('undo'); }
    else if (e.code === 'Enter') { e.preventDefault(); act('verse'); }
    else if (e.code === 'KeyR') act('retry');
    else if (e.code === 'KeyC') act('clear');
    else if (e.code === 'KeyL' || e.code === 'Escape') { e.preventDefault(); menu(); }
  });
  const click = (el, fn) => el.addEventListener('click', e => { fn(); if (e.detail) el.blur(); });   // keep Space free after a mouse click
  click($('b-undo'), () => act('undo')); click($('b-retry'), () => act('retry')); click($('b-clear'), () => act('clear')); click($('b-verse'), () => act('verse'));
  click($('b-levels'), menu); click($('b-mute'), () => mute(!A.muted)); $('b-close').onclick = () => $('levels').close();
  document.querySelectorAll('.pad button').forEach(b => click(b, () => act('move', +b.dataset.dir)));
  $('b-echo').onclick = () => $('echo').close();
  $('echo').addEventListener('close', () => { save.met = true; store(); });
  $('b-again').onclick = () => { $('won').close(); load(index); };
  $('b-next').onclick = () => { $('won').close(); if (index === LEVELS.length - 1) menu(); else load(index + 1); };
  $('won').addEventListener('cancel', e => { e.preventDefault(); $('b-again').click(); });
  // swipe to move (keep dragging to keep moving), or tap a side of the bird; tap the bird to rest
  let from = null;
  const axis = (x, y) => Math.abs(x) > Math.abs(y) ? (x > 0 ? 2 : 4) : (y > 0 ? 3 : 1);
  cv.addEventListener('pointerdown', e => { from = { x: e.offsetX, y: e.offsetY, moved: false }; cv.setPointerCapture(e.pointerId); });
  cv.addEventListener('pointermove', e => {
    if (!from) return; const x = e.offsetX - from.x, y = e.offsetY - from.y;
    if (Math.max(Math.abs(x), Math.abs(y)) > (from.moved ? 44 : 26)) { act('move', axis(x, y)); from = { x: e.offsetX, y: e.offsetY, moved: true }; }
  });
  cv.addEventListener('pointerup', e => {
    if (from && !from.moved) {
      const q = g.state.pos[g.runs.length - 1], x = e.offsetX - (lay.bx + (q % g.level.w + .5) * lay.s), y = e.offsetY - (lay.by + ((q / g.level.w | 0) + .5) * lay.s);
      act('move', Math.max(Math.abs(x), Math.abs(y)) < lay.s * .5 ? 0 : axis(x, y));
    } from = null;
  });
  cv.addEventListener('pointercancel', () => { from = null; });
  new ResizeObserver(resize).observe(cv);

  // hooks for dev/ (screenshots and tests)
  window.TinCanon = { load, act, tick, draw, get session() { return g; }, get busy() { return !!after || !!autoAt; } };
  mute(!!save.muted); load(LEVELS.findIndex(l => l.name === save.at)); requestAnimationFrame(frame);
})();
