// The stations' content (content/<station id>.js) read and checked: node tools/stations/content.js [id ...] [-w]
// -w: every sentence with the word each of its words was taken for, to read through. GUIDE.md says how a file is written.
const fs = require('fs'), path = require('path'), { read, V } = require('./check.js');
global.self = global;
const FEM = require('./fem.js').fem, ST = require('../../story.js'), HL = require('../../he-sent-check.js');
const loHe = s => String(s).toLowerCase().replace(/[ךםןףץ]/g, x => ({ 'ך': 'כ', 'ם': 'מ', 'ן': 'נ', 'ף': 'פ', 'ץ': 'צ' }[x])), LO = { de: s => String(s).toLowerCase(), he: loHe, es: s => String(s).toLowerCase() };
require('../../verbs.js'); require('../../he-verbs.js'); require('../../es-verbs.js');
const VB = { de: self.VERBS || {}, he: self.VERBS_HE || {}, es: self.VERBS_ES || {} }, IDX = {}, BY = {};
['de', 'he', 'es'].forEach(c => { IDX[c] = ST.index(V[c], id => VB[c][id] || null, LO[c]); BY[c] = {}; V[c].forEach(w => BY[c][w.id] = w); });
// Hebrew: the forms the game's finder does not know (עייפה, גדולים): the feminine and the plurals, and he-sent-check.js's own list.
// A story keeps them as its m (build.js), so a tap in the game finds them too
const MORE = {}; V.he.forEach(w => { const b = loHe(String(w.de).split('~')[0]); if (/\s/.test(b)) return; const verb = /^ל/.test(b) && w.en.some(m => /^to /.test(m)), put = f => { if (!(f in IDX.he) && !(f in MORE)) MORE[f] = w.id; };
  if (!verb) { put(b + 'ימ'); put(b + 'ות'); if (/ה$/.test(b)) { put(b.slice(0, -1) + 'ות'); put(b.slice(0, -1) + 'ימ'); put(b.slice(0, -1) + 'ת'); } else { put(b + 'ה'); put(b + 'ת'); } if (/י$/.test(b)) { put(b + 'מ'); put(b + 'ת'); } } });
Object.keys(HL.FORMS || {}).forEach(id => HL.FORMS[id].forEach(x => { const k = loHe(x); if (!(k in IDX.he) && !(k in MORE)) MORE[k] = id; }));
const more = w => { let k = loHe(w); for (let i = 0; i < 3; i++) { if (k in MORE) return MORE[k]; if (!/^[והבלמשכ]..../.test(k)) return ''; k = k.slice(1); if (k in IDX.he) return IDX.he[k]; } return ''; };
// words of more than one part (guten Tag aside): found as they stand
const MULTI = {}; ['de', 'he', 'es'].forEach(c => { MULTI[c] = V[c].filter(w => /\s/.test(String(w.de)) && !/^sich /.test(w.de)).map(w => [w.id, LO[c](w.de).split(/\s+/)]); });
const SPINE = read(), LINE = {}; SPINE.forEach((s, i) => { s.i = i; LINE[s.id] = s; });
const NAMES = {}; ['de', 'he', 'es'].forEach(c => { NAMES[c] = {}; (require('./cast.js').NAMES[c] || []).forEach(n => { if (!/~$/.test(n)) { NAMES[c][n] = ''; if (c === 'he') ['ו', 'ל', 'ש', 'מ', 'ב', 'ה'].forEach(p => { NAMES[c][p + n] = ''; }); } }); });
const DIR = path.join(__dirname, 'content');
const files = () => fs.readdirSync(DIR).filter(f => /\.js$/.test(f)).map(f => f.slice(0, -3));
const load = (id, K) => require(path.join(DIR, id + '.js'))(K ? Object.assign(K, require('./cast.js')(K)) : new Proxy({}, { get: (t, k) => k === 'FIG' || k === 'P' ? {} : /^[A-Z]+$/.test(String(k)) ? ['#000', '#000', '#000'] : /^[a-z]/.test(String(k)) ? () => '' : undefined }));
// a text's words: [{ w, id }]; m: { form: id } where the finder is wrong ('' a name or no word of the course)
function tag(c, text, m) {
  const lo = LO[c], st = { s: [[text]], m: Object.assign({}, NAMES[c], m) }, ws = ST.words(st, IDX[c], lo, c, c), own = {}; Object.keys(st.m).forEach(k => own[lo(k)] = 1);
  const at = ws.map(x => lo(x.w)); if (c === 'he') ws.forEach(x => { if (!x.id && !x.art && !own[lo(x.w)]) { x.id = more(x.w); x.far = !!x.id; } });
  MULTI[c].forEach(([id, p]) => { for (let i = 0; i + p.length <= at.length; i++) if (p.every((x, k) => at[i + k] === x || (c === 'he' && !k && at[i].replace(/^[והבלמשכ]/, '') === x))) for (let k = 0; k < p.length; k++) if (!ws[i + k].mu) { ws[i + k].id = id; ws[i + k].mu = 1; } });
  return ws.map(x => ({ w: x.w, id: x.id || '', art: x.art, own: !!own[lo(x.w)], far: x.far || x.mu }));
}
const idsOf = ws => ws.map(x => x.id).filter((x, i, a) => x && a.indexOf(x) === i);
const HELP = new Set((HL.HELPERS || []).map(loHe));
const L2 = ['de', 'he'], EN = (x, c) => x && x.en && typeof x.en === 'object' ? x.en[c] : x && x.en;   // en: one meaning for both languages, or { de, he } where they say different things
// Hebrew: said by a woman to a woman (fem.js); the words are found in the text as it is written there
const sheSays = (t, c) => c === 'he' ? FEM(t) : t, sheIds = (t, c, ids) => sheSays(t, c) === t ? ids : ids.map(i => i === 'אתה' ? 'את' : i).filter((x, i, l) => l.indexOf(x) === i);
// the parts of a station's content in one course: { lines: [{ i, t, en, ids }], qa: [...], story }
function of(id, c, K) {
  const x = load(id, K), out = { id, sent: [], qa: [], story: null, bad: [], unknown: [], pics: {} };
  const bad = t => out.bad.push(t);
  const tg = (t, m) => { const ws = tag(c, t, m); ws.forEach(w => { if (w.id && !BY[c][w.id]) bad('no such word: ' + w.id); if (w.w && !w.id && !w.art && !w.own && !/^[\d:.,]+$/.test(w.w) && !(c === 'he' && (HELP.has(loHe(w.w)) || HELP.has(loHe(w.w).replace(/^[והבלמשכ]/, ''))))) out.unknown.push(w.w + ' («' + t + '»)'); }); return ws; };
  (x.lines || []).forEach((l, i) => {
    out.pics['s-' + id + '-' + i] = l.pic;
    if (typeof l.pic !== 'function') bad('line ' + i + ': no picture');
    if (l.q) { if (!l.q[c] && !l.a[c]) return; if (!l.q[c] || !l.a[c] || !EN(l.q, c) || !EN(l.a, c)) bad('line ' + i + ': a side is missing');
      const a = String(l.a[c]), plain = a.replace(/[[\]]/g, ''); if (!/\[/.test(a)) bad('line ' + i + ': the answer has no [key] word');
      out.qa.push({ i, q: sheSays(l.q[c], c), qen: EN(l.q, c), qids: sheIds(l.q[c], c, idsOf(tg(l.q[c], (l.m || {})[c]))), a: sheSays(a, c), aen: EN(l.a, c), aids: sheIds(a, c, idsOf(tg(plain, (l.m || {})[c]))), ws: sheSays(plain, c) }); return; }
    if (!l[c]) return; if (!EN(l, c)) bad('line ' + i + ': no English');
    const n = l[c].split(/\s+/).length; if (n > 9) bad('line ' + i + ' has ' + n + ' words (9 at most): ' + l[c]);
    out.sent.push({ i, t: sheSays(l[c], c), en: EN(l, c), ids: sheIds(l[c], c, idsOf(tg(l[c], (l.m || {})[c]))) });
  });
  const s = x.story;
  if (s && s.t[c]) {
    s.s.forEach((l, i) => { out.pics['s-' + id + '-s' + i] = l.pic; if (typeof l.pic !== 'function') bad('story ' + i + ': no picture'); if (!l[c] || !EN(l, c)) bad('story ' + i + ': a language is missing'); });
    out.pics['s-' + id + '-q'] = s.pic; if (typeof s.pic !== 'function') bad('story question: no picture');
    if (!s.q || !s.q[c] || !EN(s.q, c) || !s.a || s.a.length < 3 || s.a.some(a => !a[c] || !EN(a, c))) bad('story: the question, or 3 answers each with its English');
    const m = Object.assign({}, (s.m || {})[c]); [s.t[c], s.q[c]].concat(s.s.map(l => l[c])).join(' ').split(/[\s.,!?:;"„“]+/).forEach(w => { if (w in NAMES[c]) m[w] = ''; });
    const ids = []; s.s.forEach(l => { const ws = tg(l[c], m); ws.forEach(w => { if (w.far && w.id && !/\s/.test(w.id)) m[w.w] = w.id; }); ids.push(...idsOf(ws)); });
    tg(s.t[c], m); tg(s.q[c], m); if (s.k && s.k[c] && LO[c](s.a[0][c]).indexOf(LO[c](s.k[c])) < 0) bad('story: k is not in the right answer');
    out.story = { id: 's-' + id, t: [s.t[c], EN(s.t, c)], s: s.s.map(l => [l[c], EN(l, c)]), q: [s.q[c], EN(s.q, c)], a: s.a.map(a => a[c]), ae: EN(s.a[0], c), k: (s.k || {})[c], m, ids: ids.filter((a, i) => ids.indexOf(a) === i) };
  }
  return out;
}
// the Spanish stations' own lines (lines-es.txt): { station: [{ q, en, t, aen, a, pic }] } (q: a question; t: the text; pic: the picture's number, '' none)
const NO = ['Lucía', 'Diego', 'Carmen', 'Pablo', 'Inés', 'Mia', 'Tom', 'Lena', 'Daniel', 'Noa', 'Ben', 'Max', 'Berlín', 'Lisboa', 'Londres', 'Picasso', 'Lorca', 'Asia', 'Madrid', 'América del Sur'];   // the people of the drawings, and names: no words to learn
function spanish() {
  const out = {}; let at = null;
  fs.readFileSync(path.join(__dirname, 'lines-es.txt'), 'utf8').split('\n').forEach((l, n) => {
    if (!l.trim() || l[0] === '#') return; const er = t => { throw Error('lines-es.txt ' + (n + 1) + ': ' + t + ': ' + l); };
    if (l[0] === '@') { const id = l.slice(2).trim(); if (!LINE[id] || !LINE[id].es.length || out[id]) er('no such Spanish station, or twice'); at = out[id] = { id, l: [] }; return; }
    const p = l.split('|').map(x => x.trim()), m = /^(\S+)\s*(=?)\s*(.*)$/.exec(p[0]), num = /^\d+$/.test(m[1]), src = num ? load(at.id).lines[+m[1]] : null, one = x => x && x.en && (typeof x.en === 'object' ? x.en.de || x.en.he : x.en);
    if (num ? !src || !!m[2] !== !!m[3] : !/^[SQ]$/.test(m[1]) || !m[3]) er('no such line, or no meaning');
    const q = num ? p.length === (m[2] ? 4 : 3) : m[1] === 'Q'; if (p.length !== (q ? (num && !m[2] ? 3 : 4) : 2)) er('parts'); if (q && (!/\[/.test(p[p.length - 1]) || (num && !m[2] && !src.q))) er('no [gap], or no question there');
    const own = !num || m[2]; at.l.push(q ? { q: 1, en: own ? m[3] : one(src.q), t: p[1], aen: own ? p[2] : one(src.a), a: p[p.length - 1], pic: num ? +m[1] : '' } : { en: own ? m[3] : src.q ? one(src.q) : one(src), t: p[1], pic: num ? +m[1] : '' });
  });
  const no = {}; NO.forEach(n => n.split(' ').forEach(x => { no[x] = ''; }));
  // a form the finder does not know: by hand (talks-words.js esForms, esMore), else a feminine or a plural of a word of the course
  const F = require('./talks-words.js'), H = Object.assign({}, F.esForms, F.esMore), ids = {}; V.es.forEach(w => { ids[LO.es(w.de)] = w.id; });
  const bare = {}; V.es.forEach(w => { const k = LO.es(w.de).normalize('NFD').replace(/[\u0300\u0301]/g, ''); if (!(k in bare)) bare[k] = w.id; });
  const form = w => { const k = w.toLowerCase(); if (k in H) { if (H[k] && !BY.es[H[k]]) throw Error('esForms: ' + k + ' ' + H[k]); return H[k]; } for (const [r, t] of [[/s$/, ''], [/a$/, 'o'], [/as$/, 'o'], [/a$/, ''], [/es$/, ''], [/as$/, ''], [/ces$/, 'z']]) if (r.test(k)) { const q = k.replace(r, t); if (q.length > 2 && (ids[q] || bare[q])) return ids[q] || bare[q]; } return ''; };
  const lost = spanish.lost = {}, found = spanish.found = {};
  spanish.tag = t => { const ws = tag('es', t.replace(/[[\]]/g, ''), no); ws.forEach(x => { if (!x.id && !x.art && !x.own) x.id = form(x.w); }); return ws; };   // (mix.js: the sentences of new-es.txt)
  const tg = t => { const ws = tag('es', t.replace(/[[\]]/g, ''), no); ws.forEach(x => { if (x.id || x.art || x.own) return; x.id = form(x.w); (x.id ? found : lost)[x.w.toLowerCase()] = x.id; }); return idsOf(ws); };
  Object.values(out).forEach(s => s.l.forEach(x => { x.ids = tg(x.t); if (x.q) x.aids = tg(x.a); }));
  return out;
}
module.exports = { SPINE, LINE, files, load, of, tag, idsOf, BY, V, LO, spanish };
if (require.main === module) {
  const args = process.argv.slice(2), all = args.includes('-w'), ids = args.filter(a => a[0] !== '-'); let bad = 0, n = 0;
  (ids.length ? ids : files()).forEach(id => { const sp = LINE[id]; if (!sp) { console.log('FAIL', id, 'no such station'); bad++; return; }
    L2.filter(c => sp[c].length).forEach(c => {
      let o; try { o = of(id, c); } catch (e) { console.log('FAIL', id, c, e.message); bad++; return; } n++;
      const use = new Set(); o.sent.forEach(s => s.ids.forEach(i => use.add(i))); o.qa.forEach(s => s.qids.concat(s.aids).forEach(i => use.add(i))); (o.story ? o.story.ids : []).forEach(i => use.add(i));
      const miss = sp[c].filter(i => !use.has(i)), later = [...use].filter(i => { const at = SPINE.find(s => s[c].includes(i)); return at && at.i > sp.i; }), want = /^numbers|^months$/.test(id) ? sp[c].length / 2 : 0;
      const p = o.bad.slice(); if (!o.story) p.push('no story'); else if (o.story.s.length < 5) p.push('a story of ' + o.story.s.length + ' sentences (5 or 6)'); if (o.sent.length + o.qa.length < 5) p.push('only ' + (o.sent.length + o.qa.length) + ' lines (5 at least)'); if (o.qa.length < 2) p.push('fewer than 2 questions');
      if (miss.length > want) p.push('station words in no sentence: ' + miss.join(', ')); if (o.unknown.length) p.push('not words of the course: ' + [...new Set(o.unknown)].join(', '));
      const lim = [6, 9, 12, 16][['A1.1', 'A1.2', 'A2.1', 'A2.2'].indexOf(sp.line)];
      if (later.length > lim) p.push(later.length + ' words from later stations (' + lim + ' at most): ' + later.join(', '));
      console.log((p.length ? 'FAIL ' : 'ok   ') + id + ' ' + c + (p.length ? '\n   ' + p.join('\n   ') : '') + (later.length && later.length <= lim ? '   (later words: ' + later.join(', ') + ')' : '')); if (p.length) bad++;
      if (all) { const sh = t => tag(c, t, {}).map(x => x.w + (x.id && LO[c](x.id) !== LO[c](x.w) ? '→' + x.id : x.id ? '' : '[–]')).join(' '); o.sent.forEach(s => console.log('     ', s.en, '|', sh(s.t))); o.qa.forEach(s => console.log('     ', s.qen, '|', sh(s.q), '|', sh(s.ws))); if (o.story) o.story.s.forEach(s => console.log('     ', s[1], '|', sh(s[0]))); }
    }); });
  console.log(bad ? bad + ' of ' + n + ' with problems' : 'all ' + n + ' fine'); process.exitCode = bad ? 1 : 0;
}
