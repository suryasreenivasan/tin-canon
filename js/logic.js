/* Tin Canon: the rules. No drawing, no clock, no randomness: the same moves always give the same result.
 *
 * Time moves in beats. On each beat every bird does one thing at once, judged on how
 * the board looked at the START of the beat. So a door you can see open is a door you can enter.
 *
 * Map letters
 *   .  floor        @  start           *  perch (all perches filled at once = solved)
 *   a b c  plates   A B C  doors       (a door is open while EVERY plate of its letter is held)
 *   k  key          L  lock            (walking into a lock with a key opens it for this verse)
 *   ~  paper floor  (tears when the last bird on it steps off)
 *   t  lever        G  gate, shut until a lever flips     O  gate, open until a lever flips
 *   space  nothing to stand on
 */
(function (root) {
  'use strict';
  const REST = 0, UP = 1, RIGHT = 2, DOWN = 3, LEFT = 4;
  const DX = [0, 0, 1, 0, -1], DY = [0, -1, 0, 1, 0];

  function parse(def) {
    const w = Math.max(...def.map.map(r => r.length)), h = def.map.length;
    const cells = def.map.map(r => r.padEnd(w, ' ')).join('').split('');
    const where = ch => cells.reduce((a, c, i) => (c === ch ? (a.push(i), a) : a), []);
    return {
      def, w, h, cells, start: where('@')[0], perches: where('*'), keys: where('k'),
      plates: { A: where('a'), B: where('b'), C: where('c') },
      beats: def.beats, echoes: def.echoes
    };
  }

  function initial(level, birds) {
    return {
      beat: 0,
      pos: new Array(birds).fill(level.start),
      carry: new Array(birds).fill(false),
      keys: level.keys.slice(),   // keys still lying on the floor
      unlocked: [],               // locks opened this verse
      holes: [],                  // paper that has torn
      flipped: false,             // lever state
      solved: false
    };
  }

  function doorOpen(level, s, letter) {
    const p = level.plates[letter];
    return p.length > 0 && p.every(i => s.pos.includes(i));
  }

  function isOpen(level, s, i) {
    switch (level.cells[i]) {
      case 'A': case 'B': case 'C': return doorOpen(level, s, level.cells[i]);
      case 'L': return s.unlocked.includes(i);
      case 'G': return s.flipped;
      case 'O': return !s.flipped;
      default: return true;
    }
  }

  /* What happens if a bird tries this: 'ok', 'knock' (shut door: it costs a beat and is
   * remembered) or 'wall' (nothing there: not allowed for the live bird). */
  function look(level, s, bird, dir) {
    if (dir === REST) return 'ok';
    const from = s.pos[bird], x = from % level.w + DX[dir], y = (from / level.w | 0) + DY[dir];
    if (x < 0 || y < 0 || x >= level.w || y >= level.h) return 'wall';
    const to = y * level.w + x;
    if (level.cells[to] === ' ' || s.holes.includes(to)) return 'wall';
    if (isOpen(level, s, to) || (level.cells[to] === 'L' && s.carry[bird])) return 'ok';
    return 'knock';
  }

  /* One beat. dirs[i] is what bird i tries. Returns a new state; `events` is for sound and drawing. */
  function step(level, s, dirs, events) {
    const n = s.pos.length, pos = s.pos.slice(), carry = s.carry.slice();
    let { keys, unlocked, holes, flipped } = s;
    for (let b = 0; b < n; b++) {
      const dir = dirs[b] || REST;
      if (dir === REST) continue;
      const r = look(level, s, b, dir);
      if (r !== 'ok') { if (events) events.push({ type: r, bird: b, dir }); continue; }
      const to = s.pos[b] + DX[dir] + DY[dir] * level.w;
      pos[b] = to;
      const c = level.cells[to];
      if (c === 'L' && !unlocked.includes(to)) {
        unlocked = unlocked.concat(to); carry[b] = false;
        if (events) events.push({ type: 'unlock', bird: b, at: to });
      } else if (c === 'k' && keys.includes(to) && !carry[b]) {
        keys = keys.filter(k => k !== to); carry[b] = true;
        if (events) events.push({ type: 'key', bird: b, at: to });
      } else if (c === 't') {
        flipped = !flipped;
        if (events) events.push({ type: 'lever', bird: b, at: to });
      }
    }
    for (let b = 0; b < n; b++) {
      const was = s.pos[b];
      if (level.cells[was] === '~' && !pos.includes(was) && !holes.includes(was)) {
        holes = holes.concat(was);
        if (events) events.push({ type: 'tear', at: was });
      }
    }
    return {
      beat: s.beat + 1, pos, carry, keys, unlocked, holes, flipped,
      solved: level.perches.every(p => pos.includes(p))
    };
  }

  /* Play whole runs together. runs = [echo1, echo2, ..., live], each a list of directions.
   * Returns every state, from beat 0 on. */
  function replay(level, runs, beats) {
    const states = [initial(level, runs.length)];
    for (let t = 0; t < beats; t++) states.push(step(level, states[t], runs.map(r => r[t] || REST)));
    return states;
  }

  /* A game in progress is just the list of runs, so undo is "drop the last move". */
  class Session {
    constructor(def) { this.level = parse(def); this.runs = [[]]; this.rebuild(); }
    get live() { return this.runs[this.runs.length - 1]; }
    get state() { return this.states[this.states.length - 1]; }
    get beatsLeft() { return this.level.beats - this.live.length; }
    get canRecord() { return this.runs.length <= this.level.echoes && this.live.length > 0; }
    rebuild() { this.states = replay(this.level, this.runs, this.live.length); }
    move(dir) {
      if (this.state.solved || this.beatsLeft <= 0) return { ok: false, why: 'time' };
      const why = look(this.level, this.state, this.runs.length - 1, dir);
      if (why === 'wall') return { ok: false, why };
      const events = [];
      this.live.push(dir);
      const t = this.live.length - 1;
      this.states.push(step(this.level, this.state, this.runs.map(r => r[t] || REST), events));
      return { ok: true, events, knocked: why === 'knock' };
    }
    nextVerse() {
      if (!this.canRecord || this.state.solved) return false;
      this.runs.push([]); this.rebuild(); return true;
    }
    undo() {
      if (this.live.length) { this.live.pop(); this.states.pop(); return 'move'; }
      if (this.runs.length > 1) { this.runs.pop(); this.rebuild(); return 'verse'; }
      return null;
    }
    restartVerse() { const had = this.live.length > 0; this.live.length = 0; this.rebuild(); return had; }
    clear() { const had = this.runs.length > 1 || this.live.length > 0; this.runs = [[]]; this.rebuild(); return had; }
  }

  const api = { REST, UP, RIGHT, DOWN, LEFT, DX, DY, parse, initial, step, look, isOpen, doorOpen, replay, Session };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.TinLogic = api;
})(typeof self !== 'undefined' ? self : this);
