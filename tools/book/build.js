// The class book -> class-he.js (the owner: the Class tab, "the hebrew book is loaded into the game").
//   node tools/book/build.js <pages.json> [lessons.json]
// pages.json: { printed page: 'the different Hebrew words that stand there, comma separated' }, lessons.json: [[number, first page, last page]].
// Both stay out of the repo, as the book itself does: what is written here is only which of the game's own words are on which page.
// Code finds each word (its forms, its little prefixes); FIX settles the few that can be read two ways. After class (S): sentences the game has
// already, with a recording, in which one word can only have the form it has: an adjective right after its noun, a verb after who does it.
const fs = require('fs'), path = require('path'), R = path.join(__dirname, '../../'), rd = f => fs.readFileSync(R + f, 'utf8');
const H = require(R + 'he-words.js'), EZ = require(R + 'easy.js').of('he'), P = JSON.parse(fs.readFileSync(process.argv[2], 'utf8')), LES = process.argv[3] ? JSON.parse(fs.readFileSync(process.argv[3], 'utf8')) : [];
const V = {}; for (const m of rd('he-verbs.js').matchAll(/"([^"]+)": \[((?:"[^"]*",?\s*)+)\]/g)) V[m[1]] = JSON.parse('[' + m[2].replace(/,\s*$/, '') + ']');
const by = {}, id = {}, multi = []; H.forEach(w => { id[w.id] = w; [w.de].concat(w.deAlt || []).forEach(d => { if (/ /.test(d)) multi.push([d, w.id]); (by[d] = by[d] || []).push(w.id); }); });
const fin = s => s.replace(/[כמנפצ]$/, c => ({ 'כ': 'ך', 'מ': 'ם', 'נ': 'ן', 'פ': 'ף', 'צ': 'ץ' })[c]), unf = s => s.replace(/[ךםןףץ]/g, c => ({ 'ך': 'כ', 'ם': 'מ', 'ן': 'נ', 'ף': 'פ', 'ץ': 'צ' })[c]);
const form = {}; for (const v in V) if (id[v]) V[v].forEach(f => f.split(' / ').forEach(x => { form[x] = form[x] || v; }));
// read two ways: the one a class book means
const one = (d, re) => (H.find(w => w.de === d && re.test(w.en.join())) || {}).id, FIX = {}, F = (s, i) => s.split(' ').forEach(x => { FIX[x] = id[i] ? i : null; });
F('חדש חדשים חדשה וחדשים החדשה חדשות', 'חדש'); F('ישן ישנה ישנים ישנות', 'ישן'); F('בתים', 'בית'); F('ערים בערים', 'עיר'); F('ספר ספרים וספרים', one('ספר', /book/)); F('מלון מלונות', one('מלון', /hotel/)); F('ההרים', 'הר'); F('שמות בשמות לשמות', one('שם', /name/));
F('הברכות ברכת', 'ברכה'); F('קונה', 'לקנות'); F('חולים', 'בית חולים'); F('אוכל', 'לאכול'); F('קלסית קלאסית', 'קלאסי'); F('וחנויות חנויות', 'חנות'); F('חנוכיות החנוכיות חנוכיות', 'חנוכייה'); F('עיניים', 'עין'); F('וואו לחולי המקורות הרבים', null); F('סנדוויצ׳ים', 'סנדוויץ׳'); F('מוזאונים מוזאון', 'מוזיאון');
// the book's own talk about grammar and exercises: no words to practise
const TALK = new Set(['עצם', 'זכר', 'נקבה', 'רבים', 'יחיד', 'דוגמה', 'משפט', 'לפי', 'טקסט', 'נכון', 'מתאים', 'לספירה', 'שם', 'שאלה', 'מספר', one('שם', /name/), 'בין', 'כל', 'כמו', 'בקשר', 'מן', 'על', 'או', 'אז']);
function look(t) {
  if (by[t]) return by[t][0]; if (form[t]) return form[t];
  for (const [e, r] of [['ים', ''], ['ים', 'ה'], ['ות', 'ה'], ['ות', ''], ['ת', ''], ['ה', ''], ['ית', 'י'], ['יות', 'ית']]) if (t.endsWith(e) && t.length > e.length + 1) for (const k of [fin, unf]) { const b = k(t.slice(0, -e.length)) + r; if (by[b]) return by[b][0]; }
  return null;
}
function find(t) { if (t in FIX) return FIX[t]; let r = look(t); for (let n = 1; !r && n < 3; n++) if (/^[ובלמהשכ]+$/.test(t.slice(0, n)) && t.length > n + 1) { const x = t.slice(n); r = x in FIX ? FIX[x] : look(x); } return r; }
// a verb's form as it stands there: its number in he-verbs.js (the owner: "it should be taught in this specific form"); -1: none of them
const slot = (v, t) => { for (let n = 0; n < 3; n++) if (!n || /^[ובלמהשכ]+$/.test(t.slice(0, n))) { const k = V[v].findIndex(f => f.split(' / ').includes(t.slice(n))); if (k >= 0) return k; } return -1; };
// ---- the pages
const pages = {}, no = {}, seen = {}; Object.keys(P).map(Number).sort((a, b) => a - b).forEach(p => {
  const s = [], put = (i, t) => { if (!i || EZ[i] || TALK.has(i) || !/../.test(id[i].de)) return; const k = V[i] && t !== id[i].de ? slot(i, t) : -1; if (!s.some(y => y.split('#')[0] === i)) s.push(k < 0 ? i : i + '#' + k); }; let t = P[p].replace(/'/g, '׳');
  t.split(/, |-/).forEach(x => { x = x.trim(); if (!x) return; const r = find(x) || find(x.replace('אטרון', 'יאטרון')); if (r) put(r, x); else if (!(x in FIX)) (no[p] = no[p] || []).push(x); });
  if (s.length) pages[p] = s; s.forEach(i => { seen[i] = (seen[i] || 0) + 1; }); });
// ---- after class
const A = []; { const q = {}, D = require(R + 'station-lines-he.js'); require(R + 'he-sentences.js').concat(D.S).forEach(x => { if (!q[x[0]]) { q[x[0]] = 1; A.push(x); } }); }
const TOP = {}; H.forEach(w => { TOP[w.id] = w.topic; }); const ADJ = /^(Adjectives|Colours|Feelings|Character)$/, NOT = /verb|Numbers|Question|Pronoun|Little|Phrases|Adjectives|Colours|Feelings|Character/, bare = x => x.replace(/^["'„“”¿¡(…–-]+|[.,!?;:)"“”…–-]+$/g, '');
const heard = {}; A.forEach(x => x[0].split(/\s+/).forEach(t => { heard[bare(t)] = 1; })); Object.values(P).forEach(s => s.split(/, |-/).forEach(t => { heard[t.trim()] = 1; }));
const adj = d => { const b = unf(d), r = /ה$/.test(d) ? [d, d.slice(0, -1) + 'ים', d.slice(0, -1) + 'ות'] : /י$/.test(d) ? [d, d + 'ת', d + 'ים', d + 'ות'] : [d, heard[b + 'ת'] && !heard[b + 'ה'] ? b + 'ת' : b + 'ה', b + 'ים', b + 'ות']; return r; };
const WHO = { 'הוא': [0, 7, 13], 'היא': [1, 8, 14], 'הם': [2], 'אני': [4, 10], 'אתה': [5, 11], 'את': [6, 12], 'אנחנו': [9, 15] }, S = [];
A.forEach(x => { const T = x[0].split(/\s+/); if (T.length < 3 || T.length > 8) return; let got = null;
  for (let i = 1; i < T.length && !got; i++) { const t = bare(T[i]), b = bare(T[i - 1]); if (!t || /[,.!?;:]$/.test(T[i - 1])) continue;
    x[2].forEach(w => { if (got || EZ[w]) return;
      if (V[w] && WHO[b]) { const now = WHO[b][0] > 3 && V[w].slice(0, 2).includes(t), k = now ? 0 : WHO[b].find(k => V[w][k] === t), bl = now ? [2, 4] : k < 4 ? [0, 4] : k < 10 ? [4, 10] : [10, 16]; if (k === undefined) return; const o = V[w].slice(...bl).filter((f, j, a) => f !== t && a.indexOf(f) === j && !/ /.test(f)); if (o.length > 1) got = [i, w, o]; }
      else if (ADJ.test(TOP[w] || '')) { const a = adj(id[w].de), k = a.indexOf(t), h = k < 0 ? a.indexOf(t.replace(/^ה/, '')) : k, pre = k < 0 ? 'ה' : ''; if (h < 0) return;
        const n = x[2].find(y => y !== w && !NOT.test(TOP[y] || 'verb') && !V[y] && (find(b) === y)); if (!n) return;
        // two things it could be said of (the door of the old house, a torah book): more than one form would be right
        if (T.slice(0, i).some(y => /^(של|שלי|שלך|שלו|שלה|שלנו)$/.test(bare(y))) || i > 1 && !/[,.!?;:]$/.test(T[i - 2]) && !/^(יש|אין|זה|זאת|זו|עם|על|ליד|כל|את|איזה|איזו)$/.test(bare(T[i - 2])) && x[2].some(y => y !== w && y !== n && !V[y] && !NOT.test(TOP[y] || 'verb') && find(bare(T[i - 2])) === y && !/^[ובלמהשכ]/.test(T[i - 1]))) return; const o = a.filter((f, j) => j !== h && heard[f] && f !== a[h]).map(f => pre + f); if (o.length > 1) got = [i, w, o]; } }); }
  if (got) S.push([x[0], got[0], got[1], got[2]]); });
if (process.argv[4] === '-v') S.forEach(s => console.log(s[2] + ' | ' + s[0] + ' | ' + s[0].split(/\s+/)[s[1]] + ' : ' + s[3].join(' ')));
const own = fs.existsSync(path.join(__dirname, 'own-he.txt')) ? fs.readFileSync(path.join(__dirname, 'own-he.txt'), 'utf8').split(/\r?\n/).filter(l => l && l[0] !== '#').map(l => { const [en, s, a, o] = l.split('|').map(y => y.trim()), T = s.split(/\s+/), i = T.findIndex(y => y.includes('___')), w = find(a); if (i < 0 || !w) throw Error('own-he.txt: ' + l); return [s.replace('___', a), i, w, o.split(',').map(y => y.trim()), en]; }) : [];
const SS = own.concat(S.filter(s => Object.keys(seen).some(k => k.split('#')[0] === s[2]) && !own.some(o => o[0] === s[0])));
// ---- written small: the words once, a page is their numbers
const W = Object.keys(seen), at = {}; W.forEach((w, i) => { at[w] = i; }); const ps = Object.keys(pages).map(Number), les = LES.length ? LES : [], full = les.length > 1 && les.every(l => ps.some(p => p >= l[1] && p <= l[2])) && ps[ps.length - 1] >= les[les.length - 1][2] - 2;   // (full: every lesson has its pages, no "so far" under the list)
const out = '// KeyWord, Hebrew: the class book (the Class tab, classbook.js): which of the game\'s words stand on which printed page, its lessons, and the sentences after\n// class. Written by tools/book/build.js; none of the book\'s own text. W: words (word#n: a verb as it stands there,\n// form n of he-verbs.js), P: page -> their numbers, L: [lesson, first page, last page], S: [sentence, which\n// of its words is asked, word id, other forms, meaning (ours only; else the sentence\'s own)]\n(function (root) {\n  const D = { name: "Hebrew from Scratch",' + (full ? ' full: 1,' : '') + ' W: ' + JSON.stringify(W) + ',\n  P: {\n' + ps.map(p => '    ' + p + ': "' + pages[p].map(i => at[i]).join(' ') + '"').join(',\n') + '\n  },\n  L: ' + JSON.stringify(les) + ',\n  S: [\n' + SS.map(s => '    ' + JSON.stringify(s)).join(',\n') + '\n  ] };\n  if (typeof module !== "undefined" && module.exports) module.exports = D; else (root.KW_CLASSDATA = root.KW_CLASSDATA || {}).he = D;\n})(typeof self !== "undefined" ? self : this);\n';
fs.writeFileSync(R + 'class-he.js', out); console.log(ps.length + ' pages (' + ps[0] + '-' + ps[ps.length - 1] + '), ' + W.length + ' words, ' + SS.length + ' sentences after class, ' + (out.length >> 10) + ' KB'); if (process.argv[4] === '-n') console.log(JSON.stringify(no));
