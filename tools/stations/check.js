// The stations' source (spine*.txt) against the three vocabularies: every word once. node tools/stations/check.js [left]
global.window = global; const fs = require('fs'), D = __dirname + '/';
const V = { de: require('../../a2.js'), he: (w => w.WORDS || w)(require('../../he-words.js')),
  es: (require('../../es-levels.js'), require('../../es-words.js').filter(w => w.lvl === 'A1' || w.lvl === 'A2')) };
const read = function () {
  const st = []; let line = '', cur = null;
  fs.readdirSync(D).filter(f => /^spine\d\.txt$/.test(f)).sort().forEach(f => fs.readFileSync(D + f, 'utf8').split(/\r?\n/).forEach(l => {
    if (!l.trim()) return; if (l[0] === '#') { line = l.slice(1).trim(); return; }
    const m = /^(de|he|es): (.*)$/.exec(l); if (m) { cur[m[1]] = m[2].split(',').map(x => x.trim()).filter(x => x && !/~$/.test(x)); return; }
    const p = l.split('|'); cur = { id: p[0], name: p[1], line: line, de: [], he: [], es: [] }; st.push(cur); }));
  return st;
};
if (require.main === module) {
  const st = read(), ids = {}; st.forEach(s => { if (ids[s.id]) console.log('TWICE STATION', s.id); ids[s.id] = 1; });
  ['de', 'he', 'es'].forEach(c => { const by = {}, at = {}; V[c].forEach(w => by[w.id] = w);
    st.forEach(s => s[c].forEach(i => { if (!by[i]) console.log(c, s.id, 'UNKNOWN', i); else if (at[i]) console.log(c, s.id, 'TWICE', i, at[i]); at[i] = at[i] || s.id; }));
    const left = V[c].filter(w => !at[w.id]), n = st.filter(s => s[c].length);
    console.log(c, 'stations', n.length, 'words', Object.keys(at).length, 'left', left.length, 'sizes', n.map(s => s[c].length).reduce((o, k) => (o[k] = (o[k] || 0) + 1, o), {}));
    const L = {}; st.forEach(s => { if (s[c].length) L[s.line] = (L[s.line] || 0) + 1; }); console.log(JSON.stringify(L), 'small/big:', n.filter(s => s[c].length < 7 || s[c].length > 12).map(s => s.id + s[c].length).join(' '));
    if (process.argv[2]) { const t = {}; left.forEach(w => (t[w.topic] = t[w.topic] || []).push(w.id + (c === 'he' ? '=' + w.en[0] : ''))); console.log(Object.keys(t).map(k => '[' + k + '] ' + t[k].join(', ')).join('\n')); } });
}
module.exports = { read, V };
