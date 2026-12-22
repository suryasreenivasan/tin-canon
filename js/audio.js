/* Every sound is made here with Web Audio: no files. Each move plucks a note from the
 * current chord, so any path you walk is in key, and echoes play theirs an octave away. */
(function (root) {
  'use strict';
  const CHORDS = [[60, 64, 67, 72], [57, 64, 69, 72], [53, 65, 69, 72], [55, 62, 67, 71]];
  const TONE = [0, 3, 2, 0, 1]; // direction -> chord tone: up is high, down is low
  let ctx = null, out = null, muted = false;

  function ready() {
    if (!ctx) {
      const AC = root.AudioContext || root.webkitAudioContext;
      if (!AC) return false;
      ctx = new AC();
      out = ctx.createGain(); out.gain.value = muted ? 0 : 0.5;
      const comp = ctx.createDynamicsCompressor();
      out.connect(comp); comp.connect(ctx.destination);
    }
    if (ctx.state === 'suspended') ctx.resume();
    return !muted;
  }
  function tine(freq, at, vol, len) {           // a music-box tooth: pure tone + two bright partials
    [[1, 1, len], [3.01, .22, len * .35], [6.2, .07, len * .15]].forEach(([m, v, l]) => {
      const o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime + at;
      o.frequency.value = freq * m;
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol * v, t + .004);
      g.gain.exponentialRampToValueAtTime(.0001, t + l);
      o.connect(g); g.connect(out); o.start(t); o.stop(t + l + .02);
    });
  }
  function noise(at, len, freq, vol) {
    const n = ctx.sampleRate * len | 0, b = ctx.createBuffer(1, n, ctx.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 2;
    const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    s.buffer = b; f.type = 'bandpass'; f.frequency.value = freq; g.gain.value = vol;
    s.connect(f); f.connect(g); g.connect(out); s.start(ctx.currentTime + at);
  }
  const hz = m => 440 * 2 ** ((m - 69) / 12);

  function note(beat, dir, fromLive, at = 0) {  // fromLive: 0 = live bird, 1 = newest echo, 2 = older
    if (!dir) return;
    const m = CHORDS[(beat >> 2) % 4][TONE[dir]] + [12, 0, 24][fromLive % 3];
    tine(hz(m), at, [.34, .24, .1][fromLive % 3], 1.1);
  }
  const api = {
    note(...a) { if (ready()) note(...a); },
    play(kind) {
      if (!ready()) return;
      switch (kind) {
        case 'rest': noise(0, .03, 3200, .12); break;
        case 'wall': noise(0, .05, 420, .35); break;
        case 'knock': noise(0, .06, 300, .9); noise(.09, .06, 340, .6); break;
        case 'key': tine(hz(88), 0, .16, .5); tine(hz(93), .07, .16, .7); break;
        case 'unlock': noise(0, .05, 1800, .4); [72, 79, 84].forEach((m, i) => tine(hz(m), .05 + i * .06, .18, .8)); break;
        case 'lever': noise(0, .04, 900, .7); noise(.07, .04, 1400, .5); break;
        case 'tear': noise(0, .22, 2600, .5); break;
        case 'door': noise(0, .08, 700, .25); break;
        case 'rewind': for (let i = 0; i < 9; i++) noise(i * .045, .025, 1200 + i * 220, .3); break;
        case 'late': tine(hz(55), 0, .2, .6); tine(hz(54), .12, .2, .8); break;
      }
    },
    /* The reward: the whole finished tune, all voices together, then a closing chord. */
    song(runs) {
      if (!ready()) return;
      const live = runs.length - 1, n = runs[live].length, gap = Math.min(.09, 1.3 / n);
      for (let t = 0; t < n; t++) runs.forEach((r, i) => note(t, r[t] || 0, live - i, .15 + t * gap));
      [48, 60, 67, 72, 76, 84].forEach((m, i) => tine(hz(m), .2 + n * gap + i * .035, .2, 2.4));
    },
    get muted() { return muted; },
    set muted(v) { muted = v; if (out) out.gain.value = v ? 0 : .5; }
  };
  root.TinAudio = api;
})(self);
