// Makes the game's station files from the spine, short.txt and content/: node tools/stations/build.js
//   stations-<c>.js (the path's lines), station-lines-<c>.js (their sentences, questions and stories), stationpics.js (their pictures)
const fs = require('fs'), path = require('path'), C = require('./content.js'), root = path.join(__dirname, '../..'), S = {};
fs.readFileSync(path.join(__dirname, 'short.txt'), 'utf8').split(/\r?\n/).filter(Boolean).forEach(l => { const p = l.split('|'); S[p[0]] = { short: p[1], icon: p[2] }; });
const miss = C.SPINE.filter(s => !S[s.id] || !fs.existsSync(path.join(root, 'pics', /\//.test(S[s.id].icon) ? S[s.id].icon + '.webp' : 's/' + S[s.id].icon + '.webp'))).map(s => s.id + ' ' + (S[s.id] || {}).icon); if (miss.length) { console.log('no short name or icon: ' + miss.join(', ')); process.exit(1); }
const have = new Set(C.files()), J = JSON.stringify, pic = {};
for (const c of ['de', 'he']) {
  const L = {}, name = { de: 'German', he: 'Hebrew' }[c], out = { S: [], Q: [], T: [] };
  C.SPINE.filter(s => s[c].length).forEach(s => {
    (L[s.line] = L[s.line] || []).push('      ' + J({ id: s.id, name: S[s.id].short, goal: s.name, ids: s[c] }));
    if (!have.has(s.id)) return;
    const lvl = s.line[1] === '1' ? 1 : 2, x = C.of(s.id, c); pic[s.id] = 1;
    x.sent.forEach(l => out.S.push([l.t, l.en, l.ids, s.id, l.i]));
    x.qa.forEach(l => out.Q.push([lvl, l.q, l.qen, l.qids, l.a.replace(/\[([^\]]+)\]/g, (m, w) => w.split(' ').map(y => '[' + y + ']').join(' ')), l.aen, l.aids, s.id, l.i]));
    if (x.story) { const t = x.story, o = { id: t.id, lvl, st: s.id, t: t.t, s: t.s, q: t.q, a: t.a, ae: t.ae }; if (t.k) o.k = t.k; if (Object.keys(t.m).length) o.m = t.m; out.T.push(o); }
  });
  fs.writeFileSync(path.join(root, 'stations-' + c + '.js'), `// KeyWord: the ${name} path (the owner): four lines, A1.1 A1.2 A2.1 A2.2, each station one thing the player can do afterwards (goal),
// every A1 and A2 word once. Made by tools/stations/build.js from tools/stations/spine1.txt and spine2.txt: change those, not this.
(function (root) {
  const LINES = [
${Object.keys(L).map(k => `    { id: '${k.toLowerCase()}', name: '${k}', lvl: '${k.slice(0, 2)}', stations: [\n${L[k].join(',\n')}\n    ] }`).join(',\n')}
  ];
  if (typeof module !== 'undefined' && module.exports) module.exports = LINES;
  else root.KW_STATIONS = root.KW_STATIONS || {}, root.KW_STATIONS.${c} = LINES;
})(typeof self !== 'undefined' ? self : this);
`);
  fs.writeFileSync(path.join(root, 'station-lines-' + c + '.js'), `// KeyWord: what the ${name} stations are practised with (the owner), written and drawn for the game; made by tools/stations/build.js from
// tools/stations/content/: change those, not this. S: sentences [text, meaning, word ids, station, picture]; Q: questions as in qa.js,
// then station, picture; T: one story a station (stories.js). Pictures: pics/st/s-<station>-<picture, s0.., q>.webp. course.js puts them in the game's lists.
(function (root) {
  const D = {
  S: [
${out.S.map(x => '    ' + J(x)).join(',\n')}
  ],
  Q: [
${out.Q.map(x => '    ' + J(x)).join(',\n')}
  ],
  T: [
${out.T.map(x => '    ' + J(x)).join(',\n')}
  ] };
  if (typeof module !== 'undefined' && module.exports) module.exports = D;
  else root.KW_LINES = root.KW_LINES || {}, root.KW_LINES.${c} = D;
})(typeof self !== 'undefined' ? self : this);
`);
  console.log(c, Object.keys(L).map(k => k + ' ' + L[k].length).join(', '), '|', out.S.length, 'sentences', out.Q.length, 'questions', out.T.length, 'stories');
}
fs.writeFileSync(path.join(root, 'stationpics.js'), `// KeyWord: what each station of the path looks like (the owner: a station looks like its topic). Its icon on the map, then two of its own
// scenes for the station hall's windows behind the train. Made by tools/stations/build.js from tools/stations/short.txt. A course with no path:
// the drawings of the ride's own words (rides.js hallPics).
(function (root) {
  const P = {
${C.SPINE.map(s => '    ' + J(s.id) + ': ' + J(S[s.id].icon + (pic[s.id] ? '' : ' .'))).join(',\n')}
  };
  const src = function (f) { return 'pics/' + (/\\//.test(f) || /^[bcd]\\d\\d_/.test(f) ? '' : 's/') + f + '.webp'; };
  const of = function (id) { if (!P[id]) return []; const p = P[id].split(' '); return p[1] ? [src(p[0]), src(p[0]), src(p[0])] : [src(p[0]), src('st/s-' + id + '-0'), src('st/s-' + id + '-s1')]; };
  const api = { of: of, ids: Object.keys(P), src: src };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.KW_STATION_PICS = api;
})(typeof self !== 'undefined' ? self : this);
`);
