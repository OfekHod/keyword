// Makes the game's station files from the spine, short.txt and content/: node tools/stations/build.js
//   stations-<c>.js (the path's lines), station-lines-<c>.js (their sentences, questions and stories), stationpics.js (their pictures)
const fs = require('fs'), path = require('path'), C = require('./content.js'), K = require('./talks.js'), X = require('./stage.js').scenes(), root = path.join(__dirname, '../..'), S = {};
fs.readFileSync(path.join(__dirname, 'short.txt'), 'utf8').split(/\r?\n/).filter(Boolean).forEach(l => { const p = l.split('|'); S[p[0]] = { short: p[1], icon: p[2] }; });
const miss = C.SPINE.filter(s => !S[s.id] || !fs.existsSync(path.join(root, 'pics', /\//.test(S[s.id].icon) ? S[s.id].icon + '.webp' : 's/' + S[s.id].icon + '.webp'))).map(s => s.id + ' ' + (S[s.id] || {}).icon); if (miss.length) { console.log('no short name or icon: ' + miss.join(', ')); process.exit(1); }
// (the owner) the first stations are made of a talk (talks.txt): its sentences and questions are theirs; the sentences written for them
// before stay in the game, at no station
const have = new Set(C.files()), J = JSON.stringify, pic = {}, solo = {}, TALK = (id, c) => K.of(c).some(s => s.id === id);   // (a talk of A1 and A2, talks-2.txt, is not in every course)
for (const c of ['de', 'he', 'es']) {
  const L = {}, name = { de: 'German', he: 'Hebrew', es: 'Spanish' }[c], out = { S: [], Q: [], T: [] }, NM = {}, TK = K.cards(c, (c, t, names) => { const m = {}; Object.values(names).forEach(n => { m[n] = ''; }); return C.tag(c, t, m); });
  const said = new Set(TK.S.map(x => x[0]).concat(TK.Q.map(x => x[1])));   // (what a talk says: only its own station's, with its own scene)
  C.SPINE.filter(s => s[c].length).forEach(s => {
    (L[s.line] = L[s.line] || []).push('      ' + J({ id: s.id, name: S[s.id].short, goal: s.name, ids: s[c] }));
    const own = TALK(s.id, c), gap = a => a.replace(/\[([^\]]+)\]/g, (m, w) => w.split(' ').map(y => '[' + y + ']').join(' '));
    if (own) { TK.S.filter(x => x[3] === s.id).forEach(x => out.S.push(x)); TK.Q.filter(x => x[7] === s.id).forEach(x => out.Q.push([...x.slice(0, 4), gap(x[4]), ...x.slice(5)])); }
    if (c === 'es') {   // (its other stations: lines-es.txt, every card a living scene: scenes-es.js, made by tools/live/build.js)
      const x = X.find(y => y.id === s.id + (own ? '-x' : '')); if (!x) return; const at = own ? '' : s.id;
      x.cards.forEach((l, i) => { const p = 't-es-' + x.id + '-' + i; if (own && said.has(l.t)) return; if (l.q) out.Q.push([s.line[1] === '1' && s.line[0] === 'A' ? 1 : 2, l.t, l.en, l.ids, gap(l.a), l.aen, l.aids, at, p]); else out.S.push([l.t, l.en, l.ids, at, p]); });
      if (x.z && !own) solo[s.id] = [0, x.cards.length - 1];   // (B1 and B2: no drawn picture, so its card and its hall show these scenes)
      return;
    }
    if (!have.has(s.id)) return;
    const lvl = s.line[1] === '1' ? 1 : 2, x = C.of(s.id, c), at = i => own ? ['', 's-' + s.id + '-' + i] : [s.id, i], mine = new Set(own ? TK.S.map(y => y[0]).concat(TK.Q.map(y => y[1])) : []); if (!own) pic[s.id] = 1;
    x.sent.forEach(l => { if (!mine.has(l.t) && !said.has(l.t)) out.S.push([l.t, l.en, l.ids, ...at(l.i)]); });
    x.qa.forEach(l => { if (!mine.has(l.q) && !said.has(l.q)) out.Q.push([lvl, l.q, l.qen, l.qids, gap(l.a), l.aen, l.aids, ...at(l.i)]); });
    if (x.story) { const t = x.story, o = { id: t.id, lvl, st: s.id, t: t.t, s: t.s, q: t.q, a: t.a, ae: t.ae }; if (t.k) o.k = t.k; if (Object.keys(t.m).length) o.m = t.m; out.T.push(o); }
  });
  fs.writeFileSync(path.join(root, 'stations-' + c + '.js'), `// KeyWord: the ${name} path (the owner): ${c === 'es' ? 'eight lines, A1.1 to B2.2' : 'four lines, A1.1 A1.2 A2.1 A2.2'}, each station one thing the player can do afterwards (goal),
// every word of those levels once. Made by tools/stations/build.js from tools/stations/spine1.txt to spine4.txt: change those, not this.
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
// then station, picture; T: one story a station (stories.js). Pictures: pics/st/s-<station>-<picture, s0.., q>.webp, or a full name (a talk's
// living scene t-<c>-<station>-<n>, live.js; or a sentence at no station). course.js puts them in the game's lists.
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
${C.SPINE.map(s => '    ' + J(s.id) + ': ' + J(S[s.id].icon + (solo[s.id] ? ' t' : K.st.some(x => x.id === s.id) ? (x => x.two && x.cs.length < 3 && (s.de.length || s.he.length) ? ' t:' + x.cs.join() : ' t')(K.st.find(x => x.id === s.id)) : pic[s.id] ? '' : ' .'))).join(',\n')}
  };
  const N = ${J(Object.fromEntries(K.st.map(s => [s.id, s.cards.map((x, i) => x.k === 'T' ? -1 : i).filter(i => i >= 0).filter((x, i, a) => !i || i === a.length - 1)]).concat(Object.entries(solo))))};   // the first and last card of a talk, or of a Spanish station of living scenes
  // is it a talk in this course? (t:de,es : in those alone; in the others the station's drawn pictures)
  const talk = function (id, c) { const k = P[id].split(' ')[1] || ''; return k === 't' || k.indexOf('t:') === 0 && k.slice(2).split(',').indexOf(c || 'de') >= 0; }, kind = function (id) { return P[id].split(' ')[1] === '.'; };
  const src = function (f) { return 'pics/' + (/\\//.test(f) || /^[bcd]\\d\\d_/.test(f) ? '' : 's/') + f + '.webp'; };
  // c: the course; a station with a talk has that course's own street and people in its pictures
  const of = function (id, c) { if (!P[id]) return []; const p = P[id].split(' '); if (talk(id, c)) return [src(p[0]), src('st/t-' + (c || 'de') + '-' + id + '-' + N[id][0]), src('st/t-' + (c || 'de') + '-' + id + '-' + N[id][1])]; return kind(id) ? [src(p[0]), src(p[0]), src(p[0])] : [src(p[0]), src('st/s-' + id + '-0'), src('st/s-' + id + '-s1')]; };
  // the hall's three windows, all alive (alive.js): the station's own scenes, the main one in the middle; a talk's: its first, last and middle card
  const hall = function (id, c) { if (!P[id]) return []; if (talk(id, c)) return [N[id][0], N[id][1], (N[id][0] + N[id][1]) >> 1].map(function (n) { return src('st/t-' + (c || 'de') + '-' + id + '-' + n); }); return kind(id) ? of(id, c) : ['0', 's1', 's2'].map(function (n) { return src('st/s-' + id + '-' + n); }); };
  // a Spanish living scene's still picture (scenes-es.js), for a phone that cannot draw: the station's own
  const still = function (id) { const p = P[id].split(' '); return talk(id, 'es') || kind(id) ? src(talk(id, 'es') ? 'st/t-es-' + id + '-' + N[id][0] : p[0]) : src('st/s-' + id + '-0'); };
  const api = { of: of, hall: hall, still: still, ids: Object.keys(P), src: src };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.KW_STATION_PICS = api;
})(typeof self !== 'undefined' ? self : this);
`);
