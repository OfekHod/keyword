// Checks the Hebrew sentence bank (he-sentences.js), the sentences of the Hebrew course's sentence rounds and hearing cards.
// Run with: node he-sent-check.js            (errors fail; the untagged-word notes are printed, they do not fail)
//           node he-sent-check.js --jsonl FILE   (a writer's working file: one {"he","en","w"} object per line)
//           node he-sent-check.js --notes        (also list every untagged-word note)
// test.js runs the same check.
//
// A sentence: [Hebrew (everyday spelling, no nikud), English, [word ids of he-words.js]]. Every course word in it is
// tagged by its id, in whatever form it has there (אוכלת for לאכול, ילדים for ילד, הגדולה for גדול). Besides course
// words a sentence uses only the HELPERS below and the one-letter prefixes ה ו ב ל מ ש כ.
const H = require('./hebrew.js');

// Words a sentence may use that are not course words (or are forms the course has no card for).
const HELPERS = [
  'את',                                                    // the object marker (also the id את, "you (f.)")
  'אותי', 'אותך', 'אותו', 'אותה', 'אותנו', 'אתכם', 'אתכן', 'אותם', 'אותן',   // its forms
  'לי', 'לך', 'לו', 'לה', 'לנו', 'לכם', 'לכן', 'להם', 'להן',                   // to me, to you …
  'בו', 'בה', 'בהם', 'בהן', 'בי', 'בך',                                         // in it …
  'איתי', 'איתך', 'איתו', 'איתה', 'איתנו', 'איתכם', 'איתם', 'איתן',           // with me …
  'ממני', 'ממך', 'ממנו', 'ממנה', 'מהם', 'מהן',                                // from me …
  'עליו', 'עליה', 'עליי', 'עלינו', 'עליהם',                                    // on / about him …
  'אליו', 'אליה', 'אליי', 'אלינו', 'אליהם',                                    // to him …
  'שלכם', 'שלכן', 'שלהן',                                                      // your (pl.), their (f.)
  'ש', 'כש'                                                                   // that, when (as prefixes)
];
// The prefixes a word may carry (one or more, in this order of letters): and, the, in, to, from, that, as
const PREFIX = /^[והבלמשכ]/;
const CONTENT_SKIP = { 'Pronouns': 1, 'Little words': 1, 'Question words': 1 };   // not a chip of a hearing card
// Forms the stem match cannot see (irregular plurals and verbs): id -> forms
const FORMS = {
  'אישה': ['נשים'], 'איש': ['אנשים'], 'יום': ['ימים', 'יומיים'], 'עיר': ['ערים'], 'בית': ['בתים'], 'אב': ['אבות', 'אבי'],
  'בת': ['בנות'], 'בן': ['בנים'], 'אחות': ['אחיות'], 'שנה': ['שנים', 'שנתיים'], 'ראש': ['ראשים'], 'לילה': ['לילות'], 'אח': ['אחים', 'אחי'],
  'להיות': ['היה', 'הייתה', 'היו', 'הייתי', 'היית', 'היינו', 'הייתם', 'יהיה', 'תהיה', 'יהיו', 'אהיה', 'נהיה', 'תהיי', 'היי'],
  'לתת': ['נותן', 'נותנת', 'נותנים', 'נותנות', 'נתן', 'נתנה', 'נתנו', 'נתתי', 'ייתן', 'תיתן', 'אתן', 'תן', 'תני', 'תנו'],
  'ללכת': ['הולך', 'הולכת', 'הולכים', 'הולכות', 'הלך', 'הלכה', 'הלכו', 'הלכתי', 'הלכנו', 'ילך', 'תלך', 'נלך', 'אלך', 'לכו', 'לך', 'לכי', 'ילכו'],
  'לבוא': ['בא', 'באה', 'באים', 'באות', 'באתי', 'באנו', 'יבוא', 'תבוא', 'בוא', 'בואי', 'בואו', 'אבוא', 'נבוא'],
  'לקחת': ['לוקח', 'לוקחת', 'לוקחים', 'לוקחות', 'לקח', 'לקחה', 'לקחו', 'לקחתי', 'קח', 'קחי', 'קחו', 'ייקח', 'תיקח', 'אקח'],
  'לשבת': ['יושב', 'יושבת', 'יושבים', 'יושבות', 'ישב', 'ישבה', 'ישבו', 'ישבתי', 'שב', 'שבי', 'שבו', 'נשב'],
  'לצאת': ['יוצא', 'יוצאת', 'יוצאים', 'יוצאות', 'יצא', 'יצאה', 'יצאו', 'יצאתי', 'צא', 'צאי', 'צאו', 'נצא'],
  'לרדת': ['יורד', 'יורדת', 'יורדים', 'יורדות', 'ירד', 'ירדה', 'ירדו', 'רד', 'רדי'],
  'לדעת': ['יודע', 'יודעת', 'יודעים', 'יודעות', 'ידע', 'ידעה', 'ידעתי', 'ידעו'],
  'לשים': ['שם', 'שמה', 'שמים', 'שמות', 'שמתי', 'שים', 'שימי'],
  'לקום': ['קם', 'קמה', 'קמים', 'קמות', 'קמתי', 'קום', 'קומי'],
  'לגור': ['גר', 'גרה', 'גרים', 'גרות', 'גרתי', 'גרנו'],
  'לרוץ': ['רץ', 'רצה', 'רצים', 'רצות', 'רצתי'],
  'לטוס': ['טס', 'טסה', 'טסים', 'טסות', 'טסתי', 'טסנו'],
  'לשיר': ['שר', 'שרה', 'שרים', 'שרות'],
  'לנוח': ['נח', 'נחה', 'נחים', 'נחות'],
  'לעלות': ['עולה', 'עולים', 'עולות', 'עלה', 'עלתה', 'עלו'],
  'לאכול': ['אוכל', 'אוכלת', 'אוכלים', 'אוכלות', 'אכל', 'אכלה', 'אכלו', 'אכלתי', 'אכלנו', 'יאכל', 'תאכל', 'נאכל', 'תאכלי'],
  'למות': ['מת', 'מתה', 'מתים', 'מתו', 'מתי'], 'להיוולד': ['נולד', 'נולדה', 'נולדו', 'נולדתי', 'נולדנו'],
  'לומר': ['אומר', 'אומרת', 'אומרים', 'אומרות', 'אמר', 'אמרה', 'אמרו', 'אמרתי', 'אמרנו'],
  'ליפול': ['נופל', 'נופלת', 'נופלים', 'נופלות', 'נפל', 'נפלה', 'נפלו', 'נפלתי'],
  'לישון': ['ישן', 'ישנה', 'ישנים', 'ישנות', 'ישנתי', 'יישן', 'תישן', 'נישן']
};
// Words written alike as another course word or a helper: no note when they stand untagged (the text alone cannot say)
const AMBIGUOUS = { 'את': 1, 'אוכל': 1, 'שם': 1, 'פה': 1, 'ספר': 1, 'מלון': 1, 'חום': 1, 'שמן': 1, 'מורה': 1, 'זקן': 1, 'עם': 1, 'אם': 1, 'שבע': 1, 'שלט': 1,
  'חברה': 1, 'שמי': 1, 'שלך': 1, 'ישן': 1, 'שני': 1, 'מה': 1, 'לבן': 1, 'כל': 1, 'אז': 1, 'בן': 1, 'בת': 1, 'גר': 1, 'שר': 1, 'רץ': 1, 'עולה': 1, 'אחד': 1 };

function fold(s) { return H.fold(s); }
function bare(id) { return fold(String(id).replace(/~.*$/, '')); }
function isVerb(w) { return /^ל/.test(w.de) && w.en.some(function (m) { return /^to /.test(m); }); }
function skel(s) { return s.slice(0, 1) + s.slice(1).replace(/[וי]/g, ''); }   // ו and י out (a first letter stays)
// The heart of a word for the forgiving match: its letters without ו and י, a verb without its ל, a word without the ה / ת / ות it may lose
function core(w) {
  let s = bare(w.id);
  if (isVerb(w)) { s = s.replace(/^ל/, '').replace(/^הת/, 'ת').replace(/^ה(?=...)/, ''); s = s.replace(/ות$/, '').replace(/(..)ת$/, '$1'); }
  else s = s.replace(/(ות|ה|ת)$/, '');
  s = skel(s);
  return s.length >= 2 ? s : skel(bare(w.id));
}
// a word of several words in a text: in order, the second may take the article (בית הספר), the first a plural or construct (תפוחי אדמה)
function multi(id) {
  const ps = id.split(' '), p0 = ps[0], first = '(' + [p0, p0 + 'י', p0 + 'ים', p0 + 'ות', p0.replace(/ה$/, 'ת'), p0 === 'בית' ? 'בתי' : p0].join('|') + ')';
  return new RegExp('(^|\\s)[והבלמשכ]{0,3}' + first + '\\s+ה?' + ps.slice(1).join('\\s+ה?') + '\\S*');
}
function subseq(a, b) { let i = 0; for (let j = 0; j < b.length && i < a.length; j++) if (a[i] === b[j]) i++; return i === a.length; }
// The token and what it is with one, two or three prefix letters taken off
function strips(tok) {
  const out = [tok];
  let t = tok;
  for (let k = 0; k < 3 && t.length > 2 && PREFIX.test(t); k++) { t = t.slice(1); out.push(t); }
  return out;
}
function tokens(text) { return fold(text).split(/[\s,.!?:;"״׳'־-]+/).filter(Boolean); }
// Does the word w appear in the sentence (its tokens)? Exact, a known form, or the forgiving stem match.
function appears(w, toks, text) {
  const id = bare(w.id), forms = (FORMS[w.id] || []).map(fold);
  if (id.indexOf(' ') >= 0) {   // several words: in order, the second may take the article (בית הספר)
    return multi(id).test(fold(text));
  }
  const c = core(w);
  return toks.some(function (tok) {
    return strips(tok).some(function (t) {
      if (t === id || forms.indexOf(t) >= 0) return true;
      if (t.indexOf(id) === 0 && t.length <= id.length + 3) return true;   // ילדים, גדולה, אכלתי
      const k = skel(t);
      if (c.length < 2) return false;
      if (k.length > c.length + 4 || k.indexOf(c[0]) > 2) return false;
      if (subseq(c, k)) return true;
      if (c.length >= 4) for (let i = 0; i < c.length; i++) if (subseq(c.slice(0, i) + c.slice(i + 1), k)) return true;   // one letter changed by the form
      return false;
    });
  });
}

function check(sentences, words, opt) {
  opt = opt || {};
  const errors = [], notes = [], byId = {}, byForm = {}, seen = {}, helper = {};
  words.forEach(function (w) { byId[w.id] = w; });
  HELPERS.forEach(function (h) { helper[fold(h)] = true; });
  // the forms that name a course word on sight: the word, its simple plurals and its feminine
  words.forEach(function (w) {
    const b = bare(w.id);
    if (b.indexOf(' ') >= 0 || b.length < 2) return;
    const add = function (f) { (byForm[f] || (byForm[f] = [])).indexOf(w.id) < 0 && byForm[f].push(w.id); };
    add(b);
    if (!isVerb(w)) { add(b + 'ים'); add(b + 'ות'); if (/ה$/.test(b)) { add(b.slice(0, -1) + 'ות'); add(b.slice(0, -1) + 'ים'); } else add(b + 'ה'); }
    (FORMS[w.id] || []).forEach(function (f) { add(fold(f)); });
  });
  const say = function (i, s, what) { errors.push('#' + i + ' ' + (s && s[0]) + ': ' + what); };
  sentences.forEach(function (s, i) {
    if (!Array.isArray(s) || s.length !== 3 || typeof s[0] !== 'string' || typeof s[1] !== 'string' || !Array.isArray(s[2])) { say(i, s, 'not [hebrew, english, [ids]]'); return; }
    const text = s[0], en = s[1], ids = s[2];
    if (!/^[א-ת][א-ת ,'׳"־.?!-]*[א-ת]['׳"]?[.?!]$/.test(text)) say(i, s, 'only Hebrew letters (no nikud), spaces and punctuation, ending with . ? or !');
    if (/\s{2,}|\s[,.?!]/.test(text)) say(i, s, 'spacing');
    if (/[ךםןףץ][א-ת]/.test(text)) say(i, s, 'a final letter inside a word');
    if (/[כמנצ](?=[\s,.?!]|$)/.test(text)) say(i, s, 'a regular letter where a final one belongs');
    if (!en.trim() || /[^\x20-\x7E]/.test(en) || !/[.?!]$/.test(en)) say(i, s, 'the English must be plain text ending with . ? or !');
    if (seen[text]) say(i, s, 'the same sentence twice');
    seen[text] = true;
    const n = text.split(/\s+/).length;
    if (n < 2 || n > 9) say(i, s, n + ' words (2 to 9)');
    if (ids.length < 2) say(i, s, 'fewer than 2 word ids');
    const dup = {};
    ids.forEach(function (id) { if (dup[id]) say(i, s, 'id twice: ' + id); dup[id] = true; });
    const known = ids.filter(function (id) { if (!byId[id]) { say(i, s, 'no such word: ' + id); return false; } return true; });
    if (known.filter(function (id) { return !CONTENT_SKIP[byId[id].topic]; }).length < 2) say(i, s, 'fewer than 2 content words (pronouns, little words and question words aside): no hearing card');
    const toks = tokens(text);
    known.forEach(function (id) { if (!appears(byId[id], toks, text)) say(i, s, 'tagged but not found in the text: ' + id); });
    // a course word in the text that is not tagged (a note: homographs and helpers aside)
    const tagged = {};
    known.forEach(function (id) { tagged[id] = true; });
    let rest = fold(text);   // the tagged words of several words taken out first
    known.forEach(function (id) { const b = bare(id); if (b.indexOf(' ') >= 0) rest = rest.replace(multi(b), ' '); });
    tokens(rest).forEach(function (tok) {
      if (helper[tok] || AMBIGUOUS[tok]) return;
      if (known.some(function (id) { return appears(byId[id], [tok], tok); })) return;   // a form of a tagged word
      const hit = strips(tok).map(function (t) { return byForm[t]; }).filter(Boolean)[0];
      if (!hit && !strips(tok).some(function (t) { return helper[t] || AMBIGUOUS[t]; })) { notes.push('#' + i + ' ' + text + '  — ' + tok + ' is neither a form of a tagged word nor a helper'); return; }
      if (!hit || hit.some(function (id) { return tagged[id]; })) return;
      const t0 = strips(tok).filter(function (t) { return byForm[t]; })[0];
      if (helper[t0] || AMBIGUOUS[t0]) return;
      notes.push('#' + i + ' ' + text + '  — ' + tok + ' looks like ' + hit.join(' / ') + ', not tagged');
    });
  });
  return { errors: errors, notes: notes };
}

if (require.main === module) {
  const fs = require('fs');
  const words = require('./he-words.js');
  const a = process.argv.slice(2);
  let sents;
  const j = a.indexOf('--jsonl');
  if (j >= 0) {
    sents = fs.readFileSync(a[j + 1], 'utf8').split(/\r?\n/).filter(function (l) { return l.trim(); }).map(function (l, k) {
      try { const o = JSON.parse(l); return [o.he, o.en, o.w]; } catch (e) { return ['(line ' + (k + 1) + ' does not parse)', '', []]; }
    });
  } else sents = require('./he-sentences.js');
  const r = check(sents, words);
  r.errors.forEach(function (e) { console.log('ERROR ' + e); });
  if (a.indexOf('--notes') >= 0) r.notes.forEach(function (e) { console.log('note  ' + e); });
  console.log(sents.length + ' sentences, ' + r.errors.length + ' errors, ' + r.notes.length + ' notes (untagged or unknown words)' + (a.indexOf('--notes') >= 0 ? '' : ' (--notes lists them)'));
  process.exit(r.errors.length ? 1 : 0);
}
module.exports = { check: check, HELPERS: HELPERS, FORMS: FORMS, appears: appears };
