/* All drawing. Takes a snapshot of "where in the verse are we" and paints it; never changes the rules. */
(function (root) {
  'use strict';
  const T = root.TinLogic;
  const INK = '#12343b', CREAM = '#f8eed6', BRASS = '#f0b740', BRASS_D = '#b37f1c', RED = '#d63d2c';
  // each colour also has its own shape, so nothing depends on colour alone
  const CH = {
    a: ['#2f6fc4', '#1d4a8a', 'circle'], b: ['#2f8f57', '#1c5e38', 'diamond'], c: ['#b8458f', '#7c2a60', 'triangle'],
    t: ['#e07b28', '#994c0f', 'square']
  };
  // echoes: 1st = one crest feather, 2nd = two; hollow and dashed so they never look like the live bird
  const ECHO = [['#a9d6ea', '#1f5a78'], ['#ddb9e0', '#6a3472'], ['#c9dda0', '#4c651d']];
  const lerp = (a, b, t) => a + (b - a) * t, ease = t => t < .5 ? 2 * t * t : 1 - (2 - 2 * t) ** 2 / 2;

  function shape(c, kind, x, y, r) {
    c.beginPath();
    if (kind === 'circle') c.arc(x, y, r, 0, 7);
    else if (kind === 'square') c.rect(x - r * .85, y - r * .85, r * 1.7, r * 1.7);
    else if (kind === 'diamond') { c.moveTo(x, y - r * 1.15); c.lineTo(x + r * 1.15, y); c.lineTo(x, y + r * 1.15); c.lineTo(x - r * 1.15, y); c.closePath(); }
    else { c.moveTo(x, y - r * 1.05); c.lineTo(x + r * 1.15, y + r * .85); c.lineTo(x - r * 1.15, y + r * .85); c.closePath(); }
  }
  function rr(c, x, y, w, h, r) { c.beginPath(); c.roundRect(x, y, w, h, r); }

  function keyShape(c, x, y, s, fill) {
    c.save(); c.translate(x, y); c.strokeStyle = fill; c.fillStyle = fill; c.lineWidth = s * .075;
    c.beginPath(); c.arc(-s * .13, 0, s * .1, 0, 7); c.stroke();
    c.fillRect(-s * .03, -s * .037, s * .3, s * .075); c.fillRect(s * .13, 0, s * .06, s * .12); c.fillRect(s * .21, 0, s * .06, s * .12);
    c.restore();
  }

  /* kind: 0 = live, 1.. = echo number. Drawn facing right, centred on its feet. */
  function bird(c, x, y, s, kind, o) {
    const live = kind === 0, fill = live ? RED : ECHO[(kind - 1) % 3][0], line = live ? INK : ECHO[(kind - 1) % 3][1];
    c.save();
    c.translate(x, y); if (o.shadow !== false) { c.fillStyle = 'rgba(18,52,59,.22)'; c.beginPath(); c.ellipse(0, s * .02, s * .26, s * .08, 0, 0, 7); c.fill(); }
    c.translate(0, -(o.lift || 0) * s); c.scale((o.face || 1) * (1 + (o.squash || 0)), 1 - (o.squash || 0));
    c.lineWidth = Math.max(1.5, s * .045); c.strokeStyle = line; c.lineJoin = c.lineCap = 'round';
    // legs
    c.beginPath(); c.moveTo(-s * .05, -s * .1); c.lineTo(-s * .05, 0); c.moveTo(s * .07, -s * .1); c.lineTo(s * .07, 0); c.stroke();
    // winding key (live bird only)
    if (live) {
      c.save(); c.translate(-s * .27, -s * .33); c.scale(1, Math.cos(o.wind || 0)); c.fillStyle = BRASS;
      c.beginPath(); c.ellipse(-s * .06, -s * .08, s * .055, s * .085, 0, 0, 7); c.ellipse(-s * .06, s * .08, s * .055, s * .085, 0, 0, 7); c.fill(); c.stroke(); c.restore();
      c.beginPath(); c.moveTo(-s * .32, -s * .33); c.lineTo(-s * .2, -s * .33); c.stroke();
    }
    // crest: number of feathers = which echo
    for (let i = 0; i < kind; i++) {
      const a = -.25 - (i - (kind - 1) / 2) * .75;
      c.beginPath(); c.moveTo(s * .08, -s * .5); c.lineTo(s * .08 + Math.sin(a) * s * .2, -s * .5 - Math.cos(a) * s * .2); c.stroke();
      c.fillStyle = line; c.beginPath(); c.arc(s * .08 + Math.sin(a) * s * .2, -s * .5 - Math.cos(a) * s * .2, s * .042, 0, 7); c.fill();
    }
    if (!live) c.setLineDash([s * .085, s * .07]);
    // body
    c.fillStyle = fill; c.beginPath();
    c.moveTo(-s * .33, -s * .42);
    c.quadraticCurveTo(-s * .12, -s * .36, -s * .06, -s * .46);
    c.bezierCurveTo(s * .02, -s * .6, s * .27, -s * .57, s * .26, -s * .36);
    c.bezierCurveTo(s * .26, -s * .14, s * .08, -s * .07, -s * .04, -s * .08);
    c.bezierCurveTo(-s * .2, -s * .1, -s * .27, -s * .25, -s * .33, -s * .42); c.closePath(); c.fill(); c.stroke();
    c.setLineDash([]);
    if (live) { c.fillStyle = CREAM; c.beginPath(); c.ellipse(s * .1, -s * .2, s * .1, s * .075, -.5, 0, 7); c.fill(); }
    c.beginPath(); c.arc(-s * .06, -s * .27, s * .11, .2, 2.5); c.stroke();
    // beak
    const open = o.sing ? s * .05 : 0; c.fillStyle = live ? BRASS : CREAM;
    c.beginPath(); c.moveTo(s * .245, -s * .43 - open * .3); c.lineTo(s * .38, -s * .39 - open); c.lineTo(s * .26, -s * .36); c.lineTo(s * .36, -s * .35 + open); c.lineTo(s * .25, -s * .32); c.closePath(); c.fill(); c.lineWidth *= .7; c.stroke();
    c.fillStyle = live ? '#fff' : line; c.beginPath(); c.arc(s * .13, -s * .41, s * .05, 0, 7); c.fill();
    if (live) { c.fillStyle = INK; c.beginPath(); c.arc(s * .142, -s * .41, s * .027, 0, 7); c.fill(); }
    if (o.key) keyShape(c, s * .4, -s * .3, s * .85, BRASS_D);
    c.restore();
  }

  function layout(level, W, H) {
    const rows = level.echoes + 1, wide = Math.min(W - 24, 640), rowH = H < 330 ? 17 : 24, rollH = rows * rowH + 12;
    const s = Math.floor(Math.min((W - 44) / level.w, (H - rollH - 58) / (level.h + .3), 88));
    const bx = Math.round((W - s * level.w) / 2), by = Math.round(rollH + 14 + (H - rollH - 14 - s * level.h) / 2);
    return { s, bx, by, roll: { x: (W - wide) / 2, y: 10, w: wide, h: rollH, rowH } };
  }

  /* The paper roll: one row per voice, one column per beat, so you can read what each echo will do. */
  function drawRoll(c, v) {
    const { x, y, w, h, rowH } = v.lay.roll, L = v.level, lab = rowH + 12, cw = (w - lab - 10) / L.beats, rows = L.echoes + 1;
    c.save(); c.translate(v.shake * 5 * Math.sin(v.time * 60), 0);
    c.fillStyle = BRASS; rr(c, x - 6, y - 4, w + 12, h + 8, 10); c.fill();
    c.fillStyle = CREAM; c.fillRect(x, y, w, h);
    const px = x + lab + v.beat * cw;
    c.fillStyle = 'rgba(240,183,64,.35)'; c.fillRect(x + lab, y, v.beat * cw, h);
    for (let t = 0; t <= L.beats; t++) { c.fillStyle = t % 4 ? 'rgba(18,52,59,.12)' : 'rgba(18,52,59,.34)'; c.fillRect(x + lab + t * cw - .5, y + 3, 1, h - 6); }
    for (let r = 0; r < rows; r++) {
      const cy = y + 6 + rowH * (r + .5), live = r === v.runs.length - 1, run = v.runs[r];
      if (r) { c.fillStyle = 'rgba(18,52,59,.12)'; c.fillRect(x, cy - rowH / 2, w, 1); }
      if (!run) { c.strokeStyle = 'rgba(18,52,59,.35)'; c.lineWidth = 1.5; c.setLineDash([3, 3]); c.beginPath(); c.arc(x + lab / 2, cy, rowH * .27, 0, 7); c.stroke(); c.setLineDash([]); continue; }
      bird(c, x + lab / 2, cy + rowH * .42, rowH * 1.35, live ? 0 : r + 1, { shadow: false });
      c.fillStyle = live ? RED : ECHO[r % 3][1];
      run.forEach((d, t) => {
        const mx = x + lab + (t + .5) * cw, k = Math.min(cw, rowH) * .3, past = t < v.beat - .01;
        c.globalAlpha = past || live ? 1 : .55;
        if (!d) { c.beginPath(); c.arc(mx, cy, k * .35, 0, 7); c.fill(); return; }
        c.save(); c.translate(mx, cy); c.rotate((d - 1) * Math.PI / 2);
        c.beginPath(); c.moveTo(0, -k); c.lineTo(k * .9, k * .75); c.lineTo(-k * .9, k * .75); c.closePath(); c.fill(); c.restore();
      });
      c.globalAlpha = 1;
    }
    c.fillStyle = INK; c.fillRect(px - 1.5, y - 6, 3, h + 12); c.beginPath(); c.moveTo(px - 7, y - 8); c.lineTo(px + 7, y - 8); c.lineTo(px, y + 2); c.closePath(); c.fill();
    c.restore();
  }

  function block(c, x, y, s, up, top, side, face) {   // a raised slab that sinks flush when open
    const h = s * .17 * up, m = s * .06, w = s - m * 2;
    if (up > .02) { c.fillStyle = side; rr(c, x + m, y + m - h, w, w + h, s * .12); c.fill(); }
    c.save(); c.globalAlpha = .25 + .75 * up; c.fillStyle = top; rr(c, x + m, y + m - h, w, w, s * .12); c.fill(); c.restore();
    if (up < .98) { c.strokeStyle = top; c.lineWidth = s * .05; c.setLineDash([s * .1, s * .08]); rr(c, x + m * 1.5, y + m * 1.5, w - m, w - m, s * .1); c.stroke(); c.setLineDash([]); }
    face(x + s / 2, y + s / 2 - h);
  }

  function drawBoard(c, v) {
    const { s, bx, by } = v.lay, L = v.level, A = v.a, B = v.b, p = v.p, near = p < .5 ? A : B;
    const pad = Math.max(10, s * .2), W = s * L.w, H = s * L.h;
    c.fillStyle = 'rgba(8,28,33,.35)'; rr(c, bx - pad, by - pad + 8, W + pad * 2, H + pad * 2, 18); c.fill();
    c.fillStyle = BRASS; rr(c, bx - pad, by - pad, W + pad * 2, H + pad * 2, 18); c.fill();
    c.fillStyle = INK; rr(c, bx - pad + 6, by - pad + 6, W + pad * 2 - 12, H + pad * 2 - 12, 13); c.fill();

    const birds = near.pos.map((_, i) => i), live = near.pos.length - 1;
    const wave = i => {  // ripple out from the perches when solved
      if (v.won < 0 || v.calm) return 0;
      const d = Math.min(...L.perches.map(q => Math.hypot(q % L.w - i % L.w, (q / L.w | 0) - (i / L.w | 0)))), t = v.won * 5 - d * .8;
      return t > 0 && t < 1 ? Math.sin(t * Math.PI) * .22 : 0;
    };
    for (let i = 0; i < L.cells.length; i++) {
      const ch = L.cells[i]; if (ch === ' ') continue;
      const x = bx + (i % L.w) * s, y = by + (i / L.w | 0) * s - wave(i) * s, cx = x + s / 2, cy = y + s / 2, g = s * .025;
      const held = near.pos.includes(i);
      if (ch === '~') {
        const k = v.anim[i];  // 1 whole, 0 torn
        if (k < .98) { c.strokeStyle = '#5d8085'; c.lineWidth = 1.5; c.setLineDash([4, 5]); rr(c, x + s * .1, y + s * .1, s * .8, s * .8, 4); c.stroke(); c.setLineDash([]); }
        if (k > .02) {
          c.save(); c.translate(cx, cy + (1 - k) * s * .2); c.scale(k, k); c.rotate((1 - k) * .7); c.globalAlpha = k;
          c.fillStyle = '#fff'; c.beginPath();
          const r = s * .47, z = 6; c.moveTo(-r, -r);
          for (let q = 0; q < z; q++) { c.lineTo(-r + (q + .5) / z * 2 * r, -r + s * .06); c.lineTo(-r + (q + 1) / z * 2 * r, -r); }
          c.lineTo(r, r); for (let q = z; q > 0; q--) { c.lineTo(-r + (q - .5) / z * 2 * r, r - s * .06); c.lineTo(-r + (q - 1) / z * 2 * r, r); }
          c.closePath(); c.fill(); c.strokeStyle = '#9fb3b5'; c.lineWidth = Math.max(1, s * .025);
          c.beginPath(); c.moveTo(-r * .7, -r * .3); c.lineTo(-r * .1, 0); c.lineTo(r * .3, -r * .4); c.moveTo(-r * .1, 0); c.lineTo(r * .1, r * .5); c.moveTo(r * .75, r * .3); c.lineTo(r * .4, r * .1); c.stroke();
          c.restore();
        }
        continue;
      }
      c.fillStyle = '#cdbb8e'; rr(c, x + g, y + g + s * .05, s - g * 2, s - g * 2, s * .1); c.fill();
      c.fillStyle = CREAM; rr(c, x + g, y + g, s - g * 2, s - g * 2 - s * .03, s * .1); c.fill();
      if (CH[ch] && ch !== 't') {
        const [f, d, k] = CH[ch];
        c.fillStyle = d; c.beginPath(); c.arc(cx, cy + s * .03, s * .37, 0, 7); c.fill();
        c.fillStyle = f; c.beginPath(); c.arc(cx, cy + (held ? s * .03 : -s * .03), s * .37, 0, 7); c.fill();
        c.fillStyle = held ? '#fff' : CREAM; shape(c, k, cx, cy + (held ? s * .03 : -s * .03), s * .17); c.fill();
      } else if (ch === '*') {
        c.lineWidth = s * .07; c.strokeStyle = held ? BRASS : BRASS_D; c.fillStyle = held ? '#fffbe8' : '#f6dc9b';
        c.beginPath(); c.arc(cx, cy, s * .36, 0, 7); c.fill(); c.stroke();
        c.fillStyle = held ? BRASS : BRASS_D; c.beginPath();  // a note
        c.ellipse(cx - s * .05, cy + s * .12, s * .085, s * .065, -.4, 0, 7); c.fill();
        c.fillRect(cx + s * .005, cy - s * .2, s * .035, s * .32);
        c.beginPath(); c.moveTo(cx + s * .005, cy - s * .2); c.quadraticCurveTo(cx + s * .16, cy - s * .15, cx + s * .13, cy - s * .01); c.quadraticCurveTo(cx + s * .1, cy - s * .09, cx + s * .005, cy - s * .1); c.fill();
      } else if (ch === 'k') {
        c.strokeStyle = '#d9c79b'; c.lineWidth = 2; c.beginPath(); c.arc(cx, cy, s * .3, 0, 7); c.stroke();
        if (near.keys.includes(i)) keyShape(c, cx, cy + (v.calm ? 0 : Math.sin(v.time * 2.5) * s * .025), s * 1.3, BRASS_D);
      } else if (ch === 't') {
        const [f, d] = CH.t; c.fillStyle = d; shape(c, 'square', cx, cy + s * .03, s * .36); c.fill(); c.fillStyle = f; shape(c, 'square', cx, cy, s * .36); c.fill();
        const a = lerp(-.7, .7, v.anim[i]);
        c.strokeStyle = CREAM; c.lineCap = 'round'; c.lineWidth = s * .07; c.beginPath(); c.moveTo(cx, cy + s * .1); c.lineTo(cx + Math.sin(a) * s * .26, cy + s * .1 - Math.cos(a) * s * .26); c.stroke();
        c.fillStyle = CREAM; c.beginPath(); c.arc(cx + Math.sin(a) * s * .26, cy + s * .1 - Math.cos(a) * s * .26, s * .075, 0, 7); c.fill();
      }
    }

    // where each bird is right now, sharing a tile politely
    const at = birds.map(b => {
      const q = A.pos[b], r = B.pos[b], e = ease(p), d = v.dirs[b] || 0, stuck = q === r;
      let x = lerp(q % L.w, r % L.w, e), y = lerp(q / L.w | 0, r / L.w | 0, e), lift = stuck ? 0 : Math.sin(p * Math.PI) * .2;
      if (stuck && d) { const n = Math.sin(p * Math.PI) * .2; x += T.DX[d] * n; y += T.DY[d] * n; }
      if (b === live && v.nudge > 0) { const n = Math.sin(v.nudge * Math.PI) * .1; x += T.DX[v.nudgeDir] * n; y += T.DY[v.nudgeDir] * n; }
      return { b, x, y, lift, spread: 0 };
    });
    at.forEach(o => { const g = at.filter(q => Math.abs(q.x - o.x) + Math.abs(q.y - o.y) < .3); if (g.length > 1) o.spread = (g.indexOf(o) - (g.length - 1) / 2) * .26; });

    for (let row = 0; row < L.h; row++) {     // doors and birds back to front
      for (let col = 0; col < L.w; col++) {
        const i = row * L.w + col, ch = L.cells[i], x = bx + col * s, y = by + row * s - wave(i) * s, up = v.anim[i];
        if ('ABC'.includes(ch)) { const [f, d, k] = CH[ch.toLowerCase()]; block(c, x, y, s, up, f, d, (cx, cy) => { c.fillStyle = up > .5 ? CREAM : f; shape(c, k, cx, cy, s * .19); c.fill(); }); }
        else if (ch === 'G' || ch === 'O') { const [f, d] = CH.t; block(c, x, y, s, up, f, d, (cx, cy) => { c.fillStyle = up > .5 ? CREAM : f; for (const q of [-1, 0, 1]) c.fillRect(cx + q * s * .17 - s * .035, cy - s * .22, s * .07, s * .44); }); }
        else if (ch === 'L') block(c, x, y, s, up, BRASS, BRASS_D, (cx, cy) => { c.fillStyle = up > .5 ? INK : BRASS_D; c.beginPath(); c.arc(cx, cy - s * .06, s * .1, 0, 7); c.fill(); c.beginPath(); c.moveTo(cx - s * .04, cy - s * .04); c.lineTo(cx + s * .04, cy - s * .04); c.lineTo(cx + s * .08, cy + s * .2); c.lineTo(cx - s * .08, cy + s * .2); c.fill(); });
      }
      at.filter(o => Math.round(o.y) === row).forEach(o => {
        const kind = o.b === live ? 0 : o.b + 1, hop = v.won >= 0 && !v.calm ? Math.abs(Math.sin(v.won * 9 + o.b)) * .16 * Math.max(0, 1 - v.won / 2.2) : 0;
        const breath = v.calm ? 0 : Math.sin(v.time * 3 + o.b) * .012;
        bird(c, bx + (o.x + .5 + o.spread) * s, by + (o.y + .8) * s, s * .98, kind,
          { face: v.face[o.b], lift: o.lift + hop, squash: breath, wind: v.beat * 1.6 + v.time * (v.calm ? 0 : .8), key: near.carry[o.b], sing: v.won >= 0 && v.won < 2 });
      });
    }
    for (const f of v.bits) {   // confetti of notes
      c.save(); c.translate(bx + f.x * s, by + f.y * s); c.rotate(f.r); c.globalAlpha = Math.max(0, Math.min(1, f.life)); c.fillStyle = f.c;
      c.beginPath(); c.ellipse(0, 0, s * .08, s * .06, -.4, 0, 7); c.fill(); c.fillRect(s * .05, -s * .24, s * .03, s * .24); c.restore();
    }
  }

  function thumb(cv, def) {
    const L = T.parse(def), c = cv.getContext('2d'), W = cv.width = 220, H = cv.height = 104, s = Math.min(W / L.w, H / L.h, 24), x0 = (W - L.w * s) / 2, y0 = (H - L.h * s) / 2;
    L.cells.forEach((ch, i) => {
      if (ch === ' ') return; const x = x0 + i % L.w * s, y = y0 + (i / L.w | 0) * s, k = CH[ch.toLowerCase()];
      c.fillStyle = ch === '@' ? RED : ch === '*' ? '#fff' : ch === '~' ? '#7fa3a6' : k ? k[0] : 'GO'.includes(ch) ? CH.t[0] : 'kL'.includes(ch) ? BRASS_D : INK;
      c.beginPath(); c.roundRect(x + 1, y + 1, s - 2, s - 2, 'abct*@k'.includes(ch) ? s : 3); c.fill();
      if (ch === '*') { c.strokeStyle = INK; c.lineWidth = 3; c.stroke(); }
    });
  }
  root.TinDraw = { layout, drawRoll, drawBoard, thumb, colours: [RED, BRASS, '#fff', '#a9d6ea', '#ddb9e0'] };
})(self);
