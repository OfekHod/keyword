// Tuning the ladder's knobs: each variant (a set of knobs over ladder.js DEFAULTS) is played by every simulated player
// for 300 cards, and a few numbers per player group are printed in one line (today's game once, as the baseline).
// Run: node tests/sim/ladder_tune.js [seeds] ['[{"name":"a","maxLow":8}, ...]']
'use strict';
const SIM = require('./ladder_sim.js'), PL = require('./players.js');

const GROUPS = {
  strong: ['acc95', 'acc90', 'knows A1'],
  middle: ['acc80', 'acc70', 'acc60', 'improver 40→85', 'spelling-weak', 'skipper', 'realistic (by step)'],
  weak: ['acc50', 'acc40', 'acc30', 'acc20', 'acc10']
};
const COLS = [['new', 'newWords'], ['famil', 'familiar'], ['typed', 'typed'], ['helped', 'helped'], ['pics', 'pics'], ['sent+q', function (m) { return m.sent + m.qa; }],
  ['lagoon', 'lagoon'], ['max/w', 'maxAsks'], ['in20', 'stuck20'], ['chain', 'chain'], ['stuck8+', 'bottomStuck'], ['drill', 'practice']];

function line(res, sys) {
  return Object.keys(GROUPS).map(function (g) {
    const ms = GROUPS[g].map(function (n) { return res[n][sys][300]; });
    return g + ': ' + COLS.map(function (c) {
      const v = ms.reduce(function (a, m) { return a + (typeof c[1] === 'function' ? c[1](m) : m[c[1]] || 0); }, 0) / ms.length;
      return c[0] + ' ' + (Math.round(v * 10) / 10);
    }).join(', ');
  }).join('\n   ');
}

if (require.main === module) {
  const seeds = +(process.argv[2] || 3);
  const variants = process.argv[3] ? JSON.parse(process.argv[3]) : [{ name: 'defaults' }];
  const base = SIM.simulate(seeds, null, 300, PL.PROFILES);
  console.log('TODAY\n   ' + line(base, 'today'));
  variants.forEach(function (v) {
    const p = Object.assign({}, v);
    delete p.name;
    const r = SIM.simulate(seeds, p, 300, PL.PROFILES, 'ladder');
    console.log((v.name || JSON.stringify(p)) + '\n   ' + line(r, 'ladder'));
  });
}
module.exports = { GROUPS: GROUPS, line: line };
