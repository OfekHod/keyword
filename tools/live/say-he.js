// How the Hebrew scenes' texts are given to the voice, where the letters alone would be said wrongly (record.py): node tools/live/say-he.js [-l]
//   "to you", "your" as said to a woman; a verb or adjective that a woman says of herself with the same letters as a man; words of the same letters (by the word
//   the game has there: he-points.js). HAND: whole lines, or a word's sound in one line. Prints {text: what to say}; -l: a list to read through.
const Y = require('../stations/scenes.js'), P = require('../../he-points.js'), S = require('../../stations-he.js'), D = require('../../station-lines-he.js');
const F = { 'רוצה': 'רוֹצָה', 'שותה': 'שׁוֹתָה', 'עושה': 'עוֹשָׂה', 'רואה': 'רוֹאָה', 'קונה': 'קוֹנָה', 'מחכה': 'מְחַכָּה', 'בוכה': 'בּוֹכָה', 'עולה': 'עוֹלָה', 'מקווה': 'מְקַוָּה', 'מנקה': 'מְנַקָּה', 'תולה': 'תּוֹלָה', 'חולה': 'חוֹלָה', 'מנסה': 'מְנַסָּה', 'יפה': 'יָפָה', 'קשה': 'קָשָׁה', 'מודה': 'מוֹדָה', 'מאיפה': '', 'שנה': '' };
const M = { 'רוצה': 'רוֹצֶה', 'שותה': 'שׁוֹתֶה', 'עושה': 'עוֹשֶׂה', 'רואה': 'רוֹאֶה', 'קונה': 'קוֹנֶה', 'מחכה': 'מְחַכֶּה', 'בוכה': 'בּוֹכֶה', 'עולה': 'עוֹלֶה', 'מנקה': 'מְנַקֶּה', 'תולה': 'תּוֹלֶה', 'חולה': 'חוֹלֶה', 'יפה': 'יָפֶה', 'קשה': 'קָשֶׁה' };
const YOU = { 'ושלך': 'וְשֶׁלָּךְ', 'איתך': 'אִתָּךְ', 'לך': 'לָךְ', 'שלך': 'שֶׁלָּךְ', 'אותך': 'אוֹתָךְ', 'בשבילך': 'בִּשְׁבִילֵךְ', 'אלייך': 'אֵלַיִךְ', 'לידך': 'לְיָדֵךְ' };
const HAND = require('./say-he-hand.js'), all = {}; S.forEach(l => l.stations.forEach(s => s.ids.forEach(w => { const b = w.split('~')[0]; (all[b] = all[b] || []).push(w); })));
const ids = {}; D.S.forEach(x => { ids[x[0]] = x[2]; }); D.Q.forEach(x => { ids[x[1]] = x[3]; ids[x[4].replace(/[[\]]/g, '')] = x[6]; });
const SAME = new Set(Object.keys(all).filter(b => all[b].length > 1).concat(['ספר', 'עם', 'אם', 'שבעה', 'מלון', 'חום', 'זקן', 'שמן', 'פה', 'חברה', 'מורה', 'שמי', 'שלט']));
const WOMAN = /(^|[ ,!?.])ו?(אני|את|היא|נועה|מיה|מאיה|לנה|תמר|שירה|סבתא|אמא|אחותי|הבת|הדודה|אישה|האישה|הילדה|המורה)(?=[ ,!?.]|$)/, MAN = /(^|[ ,!?.])ו?ש?(הוא|אתה|תום|בן|מקס|סבא|אבא|דניאל|זה|הילד|אחי|ילד|מי|כמה|גבר|איש|אחד)(?=[ ,!?.]|$)/;
const talks = []; require('../stations/talks.js').of('he').forEach(x => x.cards.forEach(y => [y, y.a].forEach(z => { if (z) talks.push([z.who, z.t.he.text]); })));
const voices = Y.voices('he').concat(talks), out = {}, list = [];
voices.forEach(([, t]) => {
  if (HAND.line[t]) { out[t] = HAND.line[t]; return; } const h = HAND.word[t] || {}, w = WOMAN.test(t), m = MAN.test(t), odd = [], I = ids[t] || [];
  const s = t.replace(/[א-ת׳]+/g, x => {
    if (h[x]) return h[x]; if (YOU[x] && !/אתה|אדוני|מקס!/.test(t)) return YOU[x]; const pre = /^[והבלמשכ]/.test(x) && x.length > 3 ? x[0] : '', y = pre ? x.slice(1) : x;
    for (const [a, b] of pre ? [['', x], [pre, y]] : [['', x]]) { if (F[b]) { const f = w && !m || (w && /(^|[ ,])ו?(אני|את) /.test(t) && !/הוא/.test(t)); if (f || m) return a + (f ? F : M)[b]; odd.push(x); return x; } if (SAME.has(b)) { const c = I.find(i => i.split('~')[0] === b); if (c && P[c]) return a + P[c]; odd.push(x); return x; } }
    return x; });
  if (s !== t) out[t] = s; if (s !== t || odd.length) list.push((odd.length ? '? ' + odd.join(' ') + ' | ' : '') + s); });
if (process.argv[2] === '-l') console.log(list.join('\n')); else console.log(JSON.stringify(out));
