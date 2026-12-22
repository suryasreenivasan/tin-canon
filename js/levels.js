/* The twelve levels. `echoes` is how many past runs may play beside you; `beats` is the length of a verse. */
(function (root) {
  'use strict';
  const LEVELS = [
    { name: 'Wind Up', echoes: 0, beats: 12, hint: 'Arrow keys or swipe. Reach the perch.',
      map: ['@..  ', '  .  ', '  ...', '    *'] },
    { name: 'Hold the Door', echoes: 1, beats: 9, hint: 'Stand on the plate, then start a new verse.',
      map: ['..a   ', '.     ', '@..A.*'] },
    { name: 'Two Doors', echoes: 1, beats: 14, hint: 'Your echo can do two jobs.',
      map: ['a...b   ', '  .     ', '  @     ', '  ..A.B*'] },
    { name: 'Chord', echoes: 1, beats: 10, hint: 'Fill every perch at once.',
      map: ['*...a  ', '   .   ', '   @.A*'] },
    { name: 'Errand', echoes: 1, beats: 14, hint: 'Walk into a lock with a key.',
      map: ['k..@..A*', '   .    ', '   L    ', '   a    '] },
    { name: 'Lever', echoes: 1, beats: 10, hint: 'Rests are part of the tune.',
      map: ['t      ', '@..O.G*'] },
    { name: 'Paper Floor', echoes: 1, beats: 15, hint: 'Paper holds until the last bird steps off.',
      map: ['k   a   ', '.   .   ', '@.~~.AL*'] },
    { name: 'Trio', echoes: 2, beats: 12, hint: 'Three voices now.',
      map: ['a.     ', ' .     ', 'b.@.B.a', '  .    ', '  A    ', '  *    '] },
    { name: 'Knock', echoes: 1, beats: 11, hint: 'Push a shut door. Your echo will remember.',
      map: ['a.@.A..b', '  .     ', '  B     ', '  *     '] },
    { name: 'Convoy', echoes: 2, beats: 16, hint: '',
      map: ['k   a   ', '.   .   ', '@.~~.AL*', '.   .   ', '.   a   '] },
    { name: 'Shadow Walk', echoes: 1, beats: 22, hint: 'What if that door had been open?',
      map: ['  ....A.k', '  . .  . ', ' .. .  . ', 'a@  .. Lb', ' B       ', ' .*      '] },
    { name: 'Full Canon', echoes: 2, beats: 20, hint: '',
      map: ['  @.A.k. ', '  ~    c ', '*B.C.. L*', '  .  t   ', ' b.a G   ', '     *   '] }
  ];
  if (typeof module !== 'undefined' && module.exports) module.exports = LEVELS; else root.TinLevels = LEVELS;
})(typeof self !== 'undefined' ? self : this);
