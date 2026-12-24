// KeyWord: the Lazy Lagoon's helpers. Pure logic, no DOM: it runs in Node tests too.
// Which words a lagoon round plays and what a swipe does is ladder.js (lagoonRound, lagoonSwipe). Here: the word part tiles
// (tilesPlan: a word built from its parts or letters), the lagoon's two-word cards (decoys: another REAL word of the course)
// and the share of heard cards in a round (earWanted).
(function (root, factory) {
  const api = factory();
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.KW_LAZY = api;
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  // a word of more than PARTS_FROM letters (the article not counted) is tiled in word parts (partsOf), not letters;
  // more than PARTS_MAX parts: the first parts are written, PARTS_MAX tiles are left
  const PARTS_FROM = 3, PARTS_MAX = 7;   // letters for words of up to 3 letters, parts from 4

  // The lagoon's saved store (data.lazy): the grammar cards' own steps (lazygram.js) and the rounds played. An older save
  // (the lagoon's own confidences: moved onto the ladder by the app, once) keeps only what is still used.
  function clean(x) {
    const obj = function (o) { return o && typeof o === 'object' && !Array.isArray(o) ? o : {}; };
    x = obj(x);
    const gram = {};
    Object.keys(obj(x.gram)).forEach(function (k) { const g = x.gram[k]; if (g && typeof g === 'object' && typeof g.step === 'number') gram[k] = { step: Math.max(0, Math.min(4, g.step)), n: +g.n || 0 }; });
    return { gram: gram, rounds: +x.rounds || 0 };
  }

  // A word cut into parts of about 2-4 letters, for the word part tiles. German and English: by syllables (vowel groups;
  // between two of them one consonant goes to the next part, of two or more the last one, or a pair that starts a syllable:
  // tr, bl, schr ...; sch, ch, ck, ph, pf, th, qu (and sh, wh, gh in English) are never cut, nor tz alone; st / sp start a
  // part after two consonants or an h: Kunst|stoff, Früh|stück; German endings (lich, chen, keit ...) start a part; auf, aus, ein, an, ab start a German part after an s:
  // Haus|auf|ga|ben). A one-letter part joins its shorter neighbour. Hebrew (no vowels
  // written): chunks of 2-3 letters. A word of one to three letters stays whole. The parts always join back to the word.
  const VOWELS = 'aeiouäöüyàâáéèêëíìîïóòôúùûœæ';
  const DIPH = { de: ['ai', 'ei', 'au', 'eu', 'äu', 'ie', 'aa', 'ee', 'oo', 'ay', 'ey', 'oi'] };
  const ATOMS = { de: ['sch', 'ch', 'ck', 'ph', 'pf', 'tz', 'th', 'qu'], en: ['sch', 'ch', 'ck', 'ph', 'th', 'sh', 'wh', 'gh', 'qu'] };
  const ONSET2 = /^(b|d|f|g|k|p|t|sch|ph|th|sh)r$|^(b|f|g|k|p|sch|ph)l$|^schw$|^(st|sp)$/;
  const MORPH = ['auf', 'aus', 'ein', 'an', 'ab'];
  const SUFFIX = ['lich', 'chen', 'keit', 'heit', 'schaft', 'ling', 'lung', 'nis', 'bar', 'sam'];   // German endings: schäd|lich, Krank|heit   // German parts that start with a vowel: Haus|auf|ga|ben, Staats|an|ge|hö|rig|keit
  // A word's parts, at most 2 for a word of up to 10 letters, 3 up to 15, 4 beyond: the shortest neighbours join first.
  function partsOf(word, lang) {
    const parts = rawParts(word, lang), n = Array.from(String(word)).length, max = n <= 10 ? 2 : n <= 15 ? 3 : 4;
    while (parts.length > max) {
      let best = 0, bestLen = Infinity;
      for (let i = 0; i + 1 < parts.length; i++) { const l = Array.from(parts[i] + parts[i + 1]).length; if (l < bestLen) { bestLen = l; best = i; } }
      parts.splice(best, 2, parts[best] + parts[best + 1]);
    }
    return parts;
  }
  function rawParts(word, lang) {
    const w = Array.from(String(word));
    if (w.length <= 3) return [w.join('')];
    if (lang === 'he' || !w.some(function (c) { return VOWELS.indexOf(c.toLowerCase()) >= 0; })) return chunks(w);
    return syllables(w, lang === 'en' ? 'en' : 'de');
  }
  // A one-syllable word in two parts of 2+ letters: its start before the vowel (Sch|irm, schl|echt), else up to the end of
  // the vowel (Ze|lt, Bau|m), else 2-3 letter chunks (Ha|us)
  function oneSplit(word) {
    const w = Array.from(String(word)), low = w.map(function (c) { return c.toLowerCase(); }), n = w.length;
    let v = 0;
    while (v < n && VOWELS.indexOf(low[v]) < 0) v++;
    let e = v;
    while (e < n && VOWELS.indexOf(low[e]) >= 0) e++;
    if (v >= 2 && n - v >= 2) return [w.slice(0, v).join(''), w.slice(v).join('')];
    if (e >= 2 && n - e >= 2 && e < n) return [w.slice(0, e).join(''), w.slice(e).join('')];
    return chunks(w);
  }
  // The Build card's two pieces of a word, whatever the word (the owner: any word of the pool, not only ones that split
  // well): at the space nearest its middle (ins | Bett), else between its parts (Wohn|ung), else near its middle.
  // { a, b, gap: a space between them }; null: one letter only
  function twoParts(text, lang) {
    const w = Array.from(String(text)), n = w.length;
    let cut = 0;
    const near = function (at) { if (at > 0 && at < n && (!cut || Math.abs(at - n / 2) < Math.abs(cut - n / 2))) cut = at; };
    w.forEach(function (ch, i) { if (ch === ' ') near(i); });
    if (cut) return { a: w.slice(0, cut).join(''), b: w.slice(cut + 1).join(''), gap: true };
    if (n < 2) return null;
    let at = 0;
    if (n > 3) { let ps = partsOf(w.join(''), lang); if (ps.length < 2) ps = oneSplit(w.join('')); ps.forEach(function (p) { at += Array.from(p).length; near(at); }); }
    if (!cut) cut = Math.ceil(n / 2);
    return { a: w.slice(0, cut).join(''), b: w.slice(cut).join(''), gap: false };
  }
  // 2-3 letters each, the longer ones first (4: 2+2, 5: 3+2, 7: 3+2+2)
  function chunks(w) {
    const k = Math.ceil(w.length / 3), base = Math.floor(w.length / k), extra = w.length % k, out = [];
    for (let i = 0, at = 0; i < k; i++) { const n = base + (i < extra ? 1 : 0); out.push(w.slice(at, at + n).join('')); at += n; }
    return out;
  }
  function syllables(w, lang) {
    const low = w.map(function (c) { return c.toLowerCase(); }), n = low.length;
    const isV = function (i) {
      const c = low[i];
      if (c === 'y') return !(i === 0 && i + 1 < n && VOWELS.indexOf(low[i + 1]) >= 0);   // y at the start before a vowel: a consonant (yes)
      return VOWELS.indexOf(c) >= 0 && !(c === 'u' && i > 0 && low[i - 1] === 'q');      // the u of qu: not a vowel
    };
    // the vowel groups: [start, end); German cuts two vowels that are no pair (The|a|ter, Mu|se|um)
    const nuc = [];
    for (let i = 0; i < n; i++) {
      if (!isV(i)) continue;
      const last = nuc[nuc.length - 1];
      if (last && last[1] === i && (lang === 'en' || (last[1] - last[0] === 1 && DIPH.de.indexOf(low[i - 1] + low[i]) >= 0))) last[1] = i + 1;
      else nuc.push([i, i + 1]);
    }
    if (lang === 'en' && nuc.length > 1) {   // a silent e at the end (make, phone): no syllable of its own
      const z = nuc[nuc.length - 1];
      if (z[0] === n - 1 && low[n - 1] === 'e') nuc.pop();
    }
    if (nuc.length < 2) return [w.join('')];
    const cuts = [];
    for (let k = 0; k + 1 < nuc.length; k++) {
      const a = nuc[k][1], b = nuc[k + 1][0];
      // the consonants between, in atoms (sch, ch ... are one)
      const atoms = [];
      for (let i = a; i < b;) {
        const at = ATOMS[lang].find(function (x) { return low.slice(i, i + x.length).join('') === x && i + x.length <= b && (x !== 'tz' || b - a === 2); });   // tz kept only alone: Ka|tze, acht|zehn
        const len = at ? at.length : 1;
        atoms.push(low.slice(i, i + len).join(''));
        i += len;
      }
      let onset = 0;   // atoms that start the next part
      if (atoms.length === 1) onset = 1;
      else if (atoms.length >= 2) {
        const two = atoms[atoms.length - 2] + atoms[atoms.length - 1];
        const coda = atoms.slice(0, -2).join('');   // st / sp start a part after two consonants or an h: Kunst|stoff, Früh|stück (not Diens|tag)
        onset = ONSET2.test(two) && (!/^s[tp]$/.test(two) || (lang === 'en' ? atoms.length >= 3 : coda.length >= 2 || coda === 'h')) ? 2 : 1;
        if (/^s[tp]r$/.test(atoms.join(''))) onset = 3;   // Ge|spräch
      }
      const rest = low.slice(b).join(''), from = cuts.length ? cuts[cuts.length - 1] : 0;
      if (lang === 'de' && b - from >= 3 && MORPH.some(function (x) { return rest.indexOf(x) === 0 && rest.length > x.length && !isV(b + x.length); }) && atoms[atoms.length - 1] === 's') onset = 0;   // after an s (Haus, Staats)
      let cut = b;
      for (let j = 0; j < onset; j++) cut -= atoms[atoms.length - 1 - j].length;
      if (lang === 'de') {   // an ending starts its own part (cut only between atoms, never inside sch, ch ...)
        for (let q = 0, j = a; q < atoms.length; q++) {
          j += atoms[q].length;
          const tail = low.slice(j).join('');
          if (SUFFIX.some(function (x) { return tail.indexOf(x) === 0; })) { cut = j; break; }
        }
      }
      cuts.push(cut);
    }
    let parts = [];
    for (let k = 0, at = 0; k <= cuts.length; k++) { const e = k < cuts.length ? cuts[k] : n; parts.push(w.slice(at, e).join('')); at = e; }
    // a one-letter part joins its shorter neighbour (the one before when both are as long)
    for (let i = 0; i < parts.length && parts.length > 1;) {
      if (Array.from(parts[i]).length > 1) { i++; continue; }
      const L = i > 0 ? Array.from(parts[i - 1]).length : 1e9, R = i + 1 < parts.length ? Array.from(parts[i + 1]).length : 1e9;
      if (L <= R) { parts[i - 1] += parts[i]; parts.splice(i, 1); } else { parts[i + 1] = parts[i] + parts[i + 1]; parts.splice(i, 1); }
    }
    return parts;
  }

  // The letter tiles card (the first English → German card of a word that joined): the word's cells in order, each
  // { ch, fixed } (fixed: a space, a hyphen or another sign, or one of the first parts of a very long word, written already),
  // and the tiles: what to put in, shuffled, never already in order (when they can be: two different tiles or more).
  // A word of up to PARTS_FROM letters: one tile per letter; a longer one: one tile per word part (partsOf, lang: de / en / he),
  // and a cell per part (its ch the part); a long word of one part only (schlecht) keeps its letters. parts: true when tiled in parts.
  function tilesPlan(text, rng, lang) {
    rng = rng || Math.random;
    const isL = function (ch) { return /[A-Za-z\u00C0-\u024F\u0370-\u03FF\u0400-\u04FF\u05D0-\u05EA]/.test(ch); };
    const chars = Array.from(String(text));
    let byParts = chars.filter(isL).length > PARTS_FROM, cells = [];
    if (!byParts) cells = chars.map(function (ch) { return { ch: ch, fixed: !isL(ch) }; });
    else {
      let run = '';
      const flush = function () { if (run) partsOf(run, lang).forEach(function (p) { cells.push({ ch: p, fixed: false }); }); run = ''; };
      chars.forEach(function (ch) { if (isL(ch)) run += ch; else { flush(); cells.push({ ch: ch, fixed: true }); } });
      flush();
      if (cells.filter(function (c) { return !c.fixed; }).length < 2) {   // one syllable (Schirm, Zelt, schlecht): two parts all the same (Sch|irm, Ze|lt), never letters
        cells = [];
        run = '';
        const flush1 = function () { if (run) (Array.from(run).length > PARTS_FROM ? oneSplit(run) : [run]).forEach(function (p) { cells.push({ ch: p, fixed: false }); }); run = ''; };
        chars.forEach(function (ch) { if (isL(ch)) run += ch; else { flush1(); cells.push({ ch: ch, fixed: true }); } });
        flush1();
        if (cells.filter(function (c) { return !c.fixed; }).length < 2) { byParts = false; cells = chars.map(function (ch) { return { ch: ch, fixed: !isL(ch) }; }); }
      }
    }
    const open = cells.filter(function (c) { return !c.fixed; });
    const pre = byParts && open.length > PARTS_MAX ? open.length - PARTS_MAX : 0;
    for (let k = 0; k < pre; k++) { open[k].fixed = true; open[k].pre = true; }
    const want = open.slice(pre).map(function (c) { return c.ch; });
    let tiles = want.slice();
    const same = function () { return tiles.join('|') === want.join('|'); };
    for (let n = 0; n < 8 && same(); n++) {
      for (let i = tiles.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)), x = tiles[i]; tiles[i] = tiles[j]; tiles[j] = x; }
    }
    if (tiles.length > 1 && same()) tiles = tiles.slice(1).concat(tiles[0]);   // still in order: moved round by one (differs unless all tiles are one)
    return { cells: cells, tiles: tiles, pre: pre, parts: byParts };
  }
  // The tiles card's grade: no slip right, one or two almost, three or more (or skipped) wrong
  function tilesGrade(slips, skipped) { return skipped || slips >= 3 ? 'wrong' : slips > 0 ? 'almost' : 'correct'; }

  // The two-word cards (a combo of 5): the right word and ANOTHER REAL WORD of the course, never a made-up spelling.
  // Only a GOOD other word is used:
  // - a look-alike: truly close (Lied/Leid, schon/schön): at most LOOK_MAX edits (two letters next to each other swapped
  //   count as one), lengths at most LOOK_LEN apart, edits / length at most LOOK_SHARE; words shorter than LOOK_MIN are skipped.
  //   The closest ones, of the same kind when there are any.
  // - a word of the same topic and the same kind (a noun with a noun, a verb with a verb), with another meaning. A broad, mixed
  //   topic (describing words, question words, phrases ...) is weak: used only when there is no good look-alike.
  // Both good: half the time each; one good: that one; none: the card keeps one word. Never a word with one of its meanings
  // (nor a related one: Einladung / einladen).
  const LOOK_MAX = 2, LOOK_LEN = 2, LOOK_SHARE = 0.26, LOOK_MIN = 3;
  const BROAD = /describ|question|linking|little words|function|pronoun|phrases|ideas|opinion|^more |^verbs$|everyday verbs|action verbs|modal|^adjectives|adverbs|prepositions|conjunctions|quantities|character|feelings|qualities|doing things|being|thinking|talking|who & how|when & how|everyday actions|general|society|culture|personal details|want, may/i;
  function broadTopic(t) { return !t || BROAD.test(String(t).replace(/^A2 · /, '')); }
  // kindOf: 'noun' | 'verb' | '' (anything else)
  function kindOf(w) {
    if (w.art) return 'noun';
    return /^to /i.test(String((w.en || [])[0] || '')) || ((w.ml === 'de' || w.ml === 'he') && /^to /i.test(w.de)) ? 'verb' : '';
  }
  function meanings(E, w) { return (w.en || []).map(w.ml === 'de' ? E.normDe : w.ml === 'he' ? E.normHe : E.normEn).filter(Boolean); }
  function bare(w) { return String(w.de).toLowerCase().replace(/^(der|die|das|the|a|an|to|el|la|los|las|un|una|ο|η|το|οι|τα) /, ''); }
  // Edits between two words (a letter changed, added or left out; two neighbours swapped counts once)
  function edits(a, b) {
    a = Array.from(a); b = Array.from(b);
    const n = a.length, m = b.length, d = [];
    for (let i = 0; i <= n; i++) { d.push([i]); for (let j = 1; j <= m; j++) d[i].push(i ? 0 : j); }
    for (let i = 1; i <= n; i++) for (let j = 1; j <= m; j++) {
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
    }
    return d[n][m];
  }
  // How close a look-alike is (its edits), or -1 when it is not close enough
  function lookDist(a, b) {
    const la = Array.from(a).length, lb = Array.from(b).length;
    if (Math.min(la, lb) < LOOK_MIN || Math.abs(la - lb) > LOOK_LEN) return -1;
    const e = edits(a, b);
    return e >= 1 && e <= LOOK_MAX && e / Math.max(la, lb) <= LOOK_SHARE ? e : -1;
  }
  // The good candidates for word w among words (the whole course): { look: [words], topic: [words], broad: true when the
  // topic is a weak one }
  function decoys(E, w, words) {
    const out = { look: [], topic: [], broad: broadTopic(w && w.topic) };
    if (!w || w.fn) return out;
    const mine = meanings(E, w), me = bare(w), kind = kindOf(w);
    // the roots of its meanings (the first 5 letters of each longer English word): invitation / to invite share "invit",
    // so die Einladung is never the other word of einladen (the picture would fit both)
    const roots = function (ms) { const o = []; ms.forEach(function (m) { m.split(' ').forEach(function (t) { if (t.length >= 5) o.push(t.slice(0, 5)); }); }); return o; };
    const myRoots = roots(mine);
    const fit = function (x) {   // a real other word, with none of w's meanings, nor a meaning of the same root
      if (!x || x === w || x.fn || bare(x) === me) return false;
      const ms = meanings(E, x);
      return !ms.some(function (m) { return mine.indexOf(m) >= 0; }) && !roots(ms).some(function (r) { return myRoots.indexOf(r) >= 0; });
    };
    let best = LOOK_MAX + 1, near = [];
    words.forEach(function (x) {
      if (!x || x.fn) return;
      const e = lookDist(me, bare(x));
      if (e < 0 || e > best || !fit(x)) return;
      if (e < best) { best = e; near = []; }
      near.push(x);
    });
    const nearKind = near.filter(function (x) { return kindOf(x) === kind; });
    out.look = nearKind.length ? nearKind : near;
    if (w.topic) out.topic = words.filter(function (x) { return x && x.topic === w.topic && kindOf(x) === kind && fit(x); });
    return out;
  }
  // The other word of one card: { w, kind: 'look' | 'topic' } or null (then the card has one word, as usual).
  // c: the candidates from decoys()
  function decoy(c, rng) {
    rng = rng || Math.random;
    if (!c) return null;
    const look = c.look.length > 0, topic = c.topic.length > 0 && !(c.broad && look);
    if (!look && !topic) return null;
    const kind = look && topic ? (rng() < 0.5 ? 'look' : 'topic') : look ? 'look' : 'topic';
    const list = c[kind];
    return { w: list[Math.floor(rng() * list.length)], kind: kind };
  }
  // Up to n other words of one card (the 4-way cards and the 4-way word checks): look-alikes first, then words of the topic
  // (each list shuffled), every word once, only those ok(word) takes (ok sees the ones taken so far: no two alike).
  function several(c, n, ok, rng) {
    rng = rng || Math.random;
    const out = [];
    if (!c) return out;
    const mixed = function (a) { return a.map(function (x) { return [rng(), x]; }).sort(function (p, q) { return p[0] - q[0]; }).map(function (x) { return x[1]; }); };
    mixed(c.look || []).concat(mixed(c.topic || [])).forEach(function (w) {
      if (out.length < n && w && out.indexOf(w) < 0 && (!ok || ok(w, out))) out.push(w);
    });
    return out;
  }

  // The heard cards (listening): about a quarter of a round's cards, the word only heard (a speaker), the picture picked.
  // The round keeps a tally: cards so far (every card, grammar and word checks too) and heard so far. Before a card's word
  // is drawn, earWanted() says whether it should be a heard one: only while the round is behind its share (the share of
  // all cards so far plus this one, minus those heard), more surely the further behind (half way behind for half a card,
  // surely from half a card behind); never the round's first card, never more than EAR_RUN heard in a row. Then the word
  // is drawn as a known one (next() with prefer.known: a word swiped before, a better-known one weighted higher) and it is
  // heard only if earOk(): it has a lagoon confidence, so it was seen at least once (a brand-new word is never heard
  // before it was seen). Not heard: a word card as usual, and the next card tries again.
  const EAR_SHARE = 0.25, EAR_RUN = 2;
  function earTally() { return { n: 0, heard: 0, run: 0 }; }
  // r: a random number 0..1; share: another share (tests); 1 or more: every card that can be
  function earWanted(t, r, share) {
    share = typeof share === 'number' ? share : EAR_SHARE;
    if (share <= 0) return false;
    if (share >= 1) return true;
    if (!t.n || t.run >= EAR_RUN) return false;
    const want = share * (t.n + 1) - t.heard;   // how far behind the round is, this card counted
    return want > 0 && r < Math.min(1, 2 * want);
  }
  // May this word be heard: seen at least once in the lagoon (a confidence: swiped before), not a word check
  function earOk(conf, check) { return typeof conf === 'number' && !check; }
  // A card shown: counted in the tally (heard or not)
  function earCount(t, heard) { t.n++; if (heard) { t.heard++; t.run++; } else t.run = 0; }

  return { PARTS_FROM: PARTS_FROM, PARTS_MAX: PARTS_MAX, tilesPlan: tilesPlan, twoParts: twoParts, partsOf: partsOf, rawParts: rawParts, tilesGrade: tilesGrade,
    clean: clean, kindOf: kindOf, decoys: decoys, decoy: decoy, several: several, edits: edits, broadTopic: broadTopic,
    LOOK_MAX: LOOK_MAX, LOOK_LEN: LOOK_LEN, LOOK_SHARE: LOOK_SHARE, LOOK_MIN: LOOK_MIN,
    EAR_SHARE: EAR_SHARE, EAR_RUN: EAR_RUN, earTally: earTally, earWanted: earWanted, earOk: earOk, earCount: earCount };
});
