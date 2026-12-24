// The living scenes: puts tools/live/*.js together as live.js, and the talks (tools/stations/talks.txt) with their voices' timing
// (voice-<course>.json, from record.py) as talks.js. node tools/live/build.js
const fs = require('fs'), path = require('path'), K = require('../stations/talks.js'), root = path.join(__dirname, '../..'), J = JSON.stringify;
const src = f => fs.readFileSync(path.join(__dirname, f + '.js'), 'utf8').trim();
fs.writeFileSync(path.join(root, 'live.js'), `// KeyWord: the living scenes. People and places drawn in code: the station's talk (its last step), and the sentence and question
// cards' picture (app.js sceneSync). Made by tools/live/build.js from tools/live/*.js: change those.
(function () {
'use strict';
${['people', 'places', 'act', 'scene', 'cards', 'style', 'talk'].map(src).join('\n')}
if (DATA) { const st = document.createElement('style'); st.textContent = FRAME_CSS; document.head.append(st); }
})();
`);
const D = {}, r3 = x => Math.round(x * 1000) / 1000;
['de', 'he', 'es'].forEach(c => {
  const V = JSON.parse(fs.readFileSync(path.join(__dirname, 'voice-' + c + '.json'), 'utf8')), v = {};
  const at = {}; K.st.forEach(s => { const l = at[s.id] = []; s.cards.forEach((x, n) => { l.push(x.k === 'T' ? -1 : n); if (x.a) l.push(n); }); });
  const talks = K.talks(c).map(s => ({ id: s.id, place: s.place, done: s.done, L: s.L, R: s.R, lines: s.lines.map((l, i) => {
    const q = V[l.t]; if (!q) throw Error(c + ': no voice for ' + l.t); v[l.t] = [r3(q.d), q.e, q.w.map(w => [r3(w[0]), r3(w[1]), w[2]])];
    const o = { w: l.who, t: l.t, en: l.en, a: l.act, m: l.mood }; if (l.set) o.s = l.set; if (at[s.id][i] >= 0) o.p = at[s.id][i]; if (l.cue) o.cue = l.cue; return o; }) }));
  talks.forEach(s => { if (s.lines.length !== at[s.id].length) throw Error(s.id); });
  D[c] = { talks, v };
});
fs.writeFileSync(path.join(root, 'talks.js'), `// KeyWord: the talk of each of the first stations, and how its recordings go (length, loudness, the words' times).
// Made by tools/live/build.js from tools/stations/talks.txt. lines: w 1 yours, t the words, en their meaning, a m s how it is acted, p its card, cue what to say
(function (root) {
  const D = {
${Object.keys(D).map(c => '    ' + c + ': { talks: [\n' + D[c].talks.map(t => '      ' + J(t)).join(',\n') + '\n    ], v: {\n' + Object.keys(D[c].v).map(t => '      ' + J(t) + ': ' + J(D[c].v[t])).join(',\n') + '\n    } }').join(',\n')}
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = D;
  else root.KW_TALKS = D;
})(typeof self !== 'undefined' ? self : this);
`);
['live.js', 'talks.js'].forEach(f => console.log(f, Math.round(fs.statSync(path.join(root, f)).size / 1024) + ' KB'));
