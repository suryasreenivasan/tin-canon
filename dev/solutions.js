/* One recorded solution per level: a list of verses. U R D L = move, . = rest. */
(function (root) {
  const S = [
    ['RRDDRRD'],
    ['UURR', '..RRRRR'],
    ['UULLRRRR', '..DRR..RRR'],
    ['UURLLLL', '..RR..R'],
    ['LLLRRRDDD', '.......RRRR'],
    ['...U', 'RRRRRR'],
    ['...RRRRUU', 'UUDDRRR.RRRR'],
    ['LLRUUL', '.RR.RR', '.....DDD'],
    ['.RRRRR', 'LL.RRDDD'],
    ['...RRRRUU', '...RRRRDD', 'UUDDRRR.RRRR'],
    ['URUURRRRRRLDDDR', '......L.......RDDR'],
    ['..DDRRRRRD....DR', 'DD.....L.......L', 'DDDDRLLRUURRRDDD']
  ];
  if (typeof module !== 'undefined' && module.exports) module.exports = S; else root.TinSolutions = S;
})(typeof self !== 'undefined' ? self : this);
