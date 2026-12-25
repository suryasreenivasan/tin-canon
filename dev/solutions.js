/* One recorded solution per level: a list of verses. U R D L = move, . = rest. */
(function (root) {
  const S = [
    ['RRDDRRD'],                                                   // 1 Wind Up
    ['UURR', '..RRRRR'],                                           // 2 Hold the Door
    ['UULLRRRR', '..DRR..RRR'],                                    // 3 Two Doors
    ['UURLLLL', '..RR..R'],                                        // 4 Chord
    ['RUULRRLL', '...RRRRRRR'],                                    // 5 Dance Steps
    ['LLLRRRDDD', '.......RRRR'],                                  // 6 Errand
    ['...U', 'RRRRRR'],                                            // 7 Lever
    ['LLL.L', '.RRDD'],                                            // 8 Left and Right
    ['...RRRRUU', 'UUDDRRR.RRRR'],                                 // 9 Paper Floor
    ['.RR', 'RRRRLLLLDDD'],                                        // 10 Stand In
    ['RRRR', 'RRRRRRR'],                                           // 11 Double Flip
    ['RRRLLLDD', 'LLLRRRDDDD'],                                    // 12 Two Keys
    ['LLRUUL', '.RR.RR', '.....DDD'],                              // 13 Trio
    ['LL......L', 'RRRRRLLDD', '.....D..D'],                       // 14 Full House
    ['..RR...LLLL', '.RRR', 'RRRRRLLLLLDDDD'],                     // 15 Bridge Crew
    ['...RRRRUU', '...RRRRDD', 'UUDDRRR.RRRR'],                    // 16 Convoy
    ['.LL.....D.D', '......RRDDD', 'LLLLRRRRDDD'],                 // 17 Three Exits
    ['.RRRRR', 'LL.RRDDD'],                                        // 18 Knock
    ['L...DD', 'RRRRDD'],                                          // 19 Thank You
    ['RRRR..RR', 'L..RDD.D'],                                      // 20 Leapfrog
    ['RUURRDD', '..L....DDL'],                                     // 21 Side Step
    ['URUURRRRRRLDDDR', '......L.......RDDR'],                     // 22 Shadow Walk
    ['L.....DD', 'RRRR..RR', '...DDD.D'],                          // 23 Round Robin
    ['..DDRRRRRD....DR', 'DD.....L.......L', 'DDDDRLLRUURRRDDD']   // 24 Full Canon
  ];
  if (typeof module !== 'undefined' && module.exports) module.exports = S; else root.TinSolutions = S;
})(typeof self !== 'undefined' ? self : this);
