// Writes he-points.js: every Hebrew word in its everyday spelling (as typed, שולחן) with the nikud
// of its pointed form laid over it (שׁוּלְחָן), for the "Show vowel points" setting.
// The pointed letters are matched to the everyday letters; an extra ו or י of the everyday spelling
// takes over the vowel it stands for (ו after holam -> וֹ, after kubutz -> וּ, after kamatz katan -> וֹ;
// י after hiriq stays bare: בִּי). Stripping the points always gives back the everyday spelling.
// Run with: node he-points-make.js   (prints the words it could not match; those show unpointed)
const fs = require('fs');
const H = require('./hebrew.js');

const MARK = /[֑-ֽֿ-ׇ]/;
const HOLAM = 'ֹ', HOLAM_V = 'ֺ', KUBUTZ = 'ֻ', DAGESH = 'ּ', HIRIQ = 'ִ', KAMATZ = 'ָ', KAMATZ_Q = 'ׇ', HATAF_Q = 'ֳ';
const FIN = { 'ך': 'כ', 'ם': 'מ', 'ן': 'נ', 'ף': 'פ', 'ץ': 'צ', '־': ' ' };
const base = function (c) { return FIN[c] || c; };

// The pointed word as letters, each with its marks: [{ c, m }]
function clusters(s) {
  const out = [];
  Array.from(s).forEach(function (ch) {
    if (MARK.test(ch) && out.length) out[out.length - 1].m += ch;
    else out.push({ c: ch, m: '' });
  });
  return out;
}

// Matches the pointed letters P to the everyday letters D; only an extra ו or י may be added.
// Returns the everyday word with points, or null.
function point(pointed, de) {
  const P = clusters(pointed), D = Array.from(de), n = P.length, m = D.length;
  // best[i][j]: fewest added letters to match P[i..] with D[j..] (Infinity: impossible)
  const best = [];
  for (let i = n; i >= 0; i--) {
    best[i] = [];
    for (let j = m; j >= 0; j--) {
      let b = Infinity;
      if (i === n && j === m) b = 0;
      if (i < n && j < m && base(P[i].c) === base(D[j])) b = Math.min(b, best[i + 1][j + 1]);
      if (j < m && (D[j] === 'ו' || D[j] === 'י')) b = Math.min(b, 1 + best[i][j + 1]);
      best[i][j] = b;
    }
  }
  if (best[0][0] === Infinity) return null;
  const out = [];   // { c, m, added }
  let i = 0, j = 0;
  while (j < m) {
    // a match first, so the pointed letter keeps its own marks (שְׁתַּיִם -> שְׁתַּיִים)
    if (i < n && base(P[i].c) === base(D[j]) && best[i + 1][j + 1] === best[i][j]) {
      out.push({ c: P[i].c === '־' ? '־' : D[j], m: P[i].m, added: false });
      i++; j++;
    } else {
      out.push({ c: D[j], m: '', added: true });
      j++;
    }
  }
  // the vowels the added letters stand for
  const odd = [];
  out.forEach(function (x, k) {
    if (!x.added) return;
    const prev = out[k - 1];
    if (!prev || prev.c === ' ') { odd.push(x.c + ' first'); return; }
    if (prev.c === x.c) return;   // a doubled consonant (תקווה, קוקטייל): the extra letter is bare
    const has = function (v) { return prev.m.indexOf(v) >= 0; };
    const drop = function (v) { prev.m = prev.m.replace(v, ''); };
    if (x.c === 'ו') {
      if (has(HOLAM)) { drop(HOLAM); x.m = HOLAM; }
      else if (has(HOLAM_V)) { drop(HOLAM_V); x.m = HOLAM; }
      else if (has(KUBUTZ)) { drop(KUBUTZ); x.m = DAGESH; }
      else if (has(KAMATZ_Q)) { drop(KAMATZ_Q); x.m = HOLAM; }
      else if (has(HATAF_Q)) { drop(HATAF_Q); x.m = HOLAM; }
      else if (has(KAMATZ)) { drop(KAMATZ); x.m = HOLAM; }   // kamatz katan written as a plain kamatz (חָכְמָה -> חוֹכְמָה)
      else odd.push('ו after ' + prev.c + prev.m);
    } else {
      if (has(HIRIQ)) return;   // hiriq male: the yod is bare
      if (/[ֵֶ]/.test(prev.m)) return;   // tsere/segol + yod
      if (has(KAMATZ) && out[k + 1] && out[k + 1].c === 'ו') return;   // -av: עַכְשָׁיו
      odd.push('י after ' + prev.c + prev.m);
    }
  });
  const s = out.map(function (x) { return x.c + x.m; }).join('');
  return { s: s, odd: odd };
}

if (require.main === module) {
  const words = require('./he-words.js');
  const map = {}, failed = [], odd = [];
  words.forEach(function (w) {
    const r = point(w.he, w.de);
    if (!r || H.strip(r.s) !== w.de) { failed.push(w.he + ' -> ' + w.de); return; }
    if (r.odd.length) odd.push(w.he + ' -> ' + r.s + '  (' + r.odd.join(', ') + ')');
    map[w.id] = r.s;
  });
  const head = '// KeyWord, Hebrew course: each word (by id) in its everyday spelling with nikud, shown when\n' +
    '// "Show vowel points" is on. Written by machine: node he-points-make.js (from he-words.js). Do not edit by hand.\n';
  const body = '(function (root) {\n  const P = ' + JSON.stringify(map, null, 0).replace(/","/g, '",\n    "').replace(/^\{/, '{\n    ').replace(/\}$/, '\n  }') + ';\n' +
    '  if (typeof module !== \'undefined\' && module.exports) module.exports = P;\n  else root.HE_POINTS = P;\n})(typeof self !== \'undefined\' ? self : this);\n';
  fs.writeFileSync(__dirname + '/he-points.js', head + body);
  console.log(Object.keys(map).length + ' of ' + words.length + ' words pointed, ' + failed.length + ' not matched, ' + odd.length + ' with an extra letter of no clear vowel');
  failed.forEach(function (f) { console.log('NOT MATCHED ' + f); });
  odd.forEach(function (f) { console.log('ODD ' + f); });
}
module.exports = point;
