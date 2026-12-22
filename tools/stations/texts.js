// The stations' texts to read through: node tools/stations/texts.js <id ...>
const C = require('./content.js');
process.argv.slice(2).forEach(id => ['de', 'he'].filter(c => C.LINE[id][c].length).forEach(c => { const o = C.of(id, c); console.log('#' + id + ' ' + c); console.log(o.sent.map(s => s.t + (c === 'de' || !C.LINE[id].de.length ? ' = ' + s.en : '')).concat(o.qa.map(s => s.q + ' → ' + s.a + (c === 'de' ? ' = ' + s.aen : ''))).join(' | ')); console.log(' ST ' + o.story.t[0] + ': ' + o.story.s.map(x => x[0]).join(' / ') + ' ? ' + o.story.q[0] + ' ' + o.story.a.join(' ')); }));
