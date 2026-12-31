// KeyWord: stories. A short story read sentence by sentence (a word tapped shows its meaning in that sentence and goes to
// the player's cards), then a few questions on it: what a word means here, the word missing from its sentence, and one
// question about the story. The stories are in stories.js (one list per course). This file is the pure part, no DOM: it
// runs in Node too (test.js, story-check.js). The card itself is drawn by app.js ([story]).
//
// The rules, in short:
// - When: the ladder's S slot, its story turn (ladder.js roundKinds), when course().story(S) says one can be shown now.
// - Which: of the stories not read yet (beginner ones: once their step is done, or the story the new words lead to), at or
//   below the player's level and readable (MIN of its words met: in play or looked up), the one nearest the player's level,
//   then the highest share of words met, then the earlier one.
// - Story first: the game picks the story the new words lead to (target: not read, at or below the level, the fewest new
//   words to readable); its words come first in the order new words come in (app.js storyFront), the next one once it is read.
// - The questions: by the ladder's tier. Struggling: one word, picked of 3. Normal: two words, picked of 4. Strong: one
//   word's meaning typed, one word typed into its gap. A word just met (step 0 or 1) is always picked. Then, for every tier,
//   3 questions on the story, each picked of 2: the story's own question, and twice "What happened in the story?" (a line
//   of it against a line of another story of the course: gists).
(function (root) {
  'use strict';

  // ---- the words of a sentence
  const LEAD = /^[¿¡"„«“'(\-–—]+/, TRAIL = /[.,!?;:…"“”»'):\-–—]+$/;
  function tokens(text) {
    return String(text).split(/\s+/).filter(Boolean).map(function (t) { return { t: t, w: t.replace(LEAD, '').replace(TRAIL, '') }; });
  }
  // form → word id: each word's own form (and the other accepted ones); then its verb forms (formsOf(id): its tense
  // table, the present first), the first word of each present form, then every word of every form (gefahren, war).
  // A word of a word of several (Wiedersehen in auf Wiedersehen) is named by its story (m).
  function index(words, formsOf, lo) {
    const map = {};
    const put = function (f, id) { const k = lo(String(f).split('~')[0].replace(/\s*\([^)]*\)/g, '').trim()); if (k && !Object.prototype.hasOwnProperty.call(map, k)) map[k] = id; };   // (a hint in brackets is no part of it)
    const flat = function (f) { const out = []; (function go(x) { if (Array.isArray(x)) x.forEach(go); else if (x) out.push(String(x)); })(f); return out; };
    words.forEach(function (w) { put(w.de, w.id); (w.deAlt || []).forEach(function (a) { put(a, w.id); }); });
    if (formsOf) {
      // a verb of several words (tener miedo: tengo miedo) gives no single word: tengo is no "to be afraid" (sich freuen is one verb)
      const one = function (w) { return !/\s/.test(String(w.id).replace(/^sich\s+/, '')); };
      words.forEach(function (w) { const f = one(w) && formsOf(w.id); if (f) flat(f).slice(0, 6).forEach(function (x) { put(x.split(' ')[0], w.id); }); });
      words.forEach(function (w) { const f = one(w) && formsOf(w.id); if (f) flat(f).forEach(function (x) { x.split(' ').forEach(function (y) { put(y, w.id); }); }); });
    }
    // the words written the same (sie and Sie, este and este, present and to present): twin() picks the one a sentence means
    const tw = Object.create(null), two = function (f, w) { const x = String(f).split('~')[0].replace(/\s*\([^)]*\)/g, '').trim(), k = lo(x); if (!k || (/\s/.test(k) && !/^to \S+$/.test(k))) return; const l = tw[k] = tw[k] || []; if (!l.some(function (y) { return y.w === w && y.f === x; })) l.push({ w: w, f: x }); };
    words.forEach(function (w) { two(w.de, w); (w.deAlt || []).forEach(function (a) { two(a, w); }); const f = formsOf && !/\s/.test(String(w.id)) && formsOf(w.id); if (f) flat(f).forEach(function (x) { if (!/\s/.test(x)) two(x, w); }); });
    Object.defineProperty(map, '_tw', { value: tw });
    return map;
  }
  // (the owner: "Sie meant you, but it expected she") A word written like another one: the one whose meaning stands in the
  // sentence's translation (en). German in the middle of a sentence: the one written with the same capital (Sie: you; Essen: the food).
  function twin(id, w, idx, lo, fl, en, first) {
    const tw = idx._tw, k = lo(w);
    if (!tw || !id) return id;
    let all = tw[k] || [];
    if (fl === 'en') [EN_FORMS[k] || k, k.replace(/ies$/, 'y'), k.replace(/s$/, ''), k.replace(/es$/, '')].forEach(function (x) { all = all.concat(tw['to ' + x] || [], x !== k ? tw[x] || [] : []); });
    if (!all.some(function (x) { return x.w.id !== id; })) return id;
    const same = fl === 'de' && !first ? all.filter(function (x) { return x.f === w; }) : [], pool = same.length ? same : all;
    const own = pool.some(function (x) { return x.w.id === id; }) || !same.length, me = all.filter(function (x) { return x.w.id === id; })[0];
    if (own && (!en || (me && stands(me.w, en)))) return id;
    const fit = en ? pool.filter(function (x) { return stands(x.w, en); }) : [];
    return fit.length ? fit[0].w.id : own ? id : pool[0].w.id;
  }
  // does token i of a line start a sentence (its capital says nothing then)
  function first(toks, i) { return !i || /[.!?:…]["“”»«']*$/.test(toks[i - 1].t) || /^["“„»«'¿¡(–-]/.test(toks[i].t); }
  // The little words with no card of their own (der, la, το …): their meaning in the course's meaning language, by course
  const ARTS = {
    de: { der: 'the', die: 'the', das: 'the', den: 'the', dem: 'the', des: 'the', ein: 'a', eine: 'a', einen: 'a', einem: 'a', einer: 'a', eines: 'a' },
    es: { el: 'the', la: 'the', los: 'the', las: 'the', un: 'a', una: 'a', unos: 'some', unas: 'some', al: 'to the', del: 'of the' },
    en: { the: 'der, die, das', a: 'ein, eine', an: 'ein, eine', at: 'an, bei, in (at the station: am Bahnhof)', do: '(in einer Frage: where do you…? wo …?)', does: '(in einer Frage: where does she…? wo …?)' },
    he: { 'לי': 'to me (יש לי: I have)', 'לך': 'to you (יש לך: you have)', 'לו': 'to him (יש לו: he has)', 'לה': 'to her (יש לה: she has)', 'לנו': 'to us (יש לנו: we have)', 'להם': 'to them', 'את': 'you (f.) · or: before a known object (את העוגה)',
      'אותי': 'me (object)', 'אותו': 'him, it (object)', 'אותה': 'her, it (object)', 'אותנו': 'us (object)', 'איתי': 'with me', 'עליי': 'on me, at me', 'בשבילי': 'for me', 'משלי': 'of my own' },
    eh: { the: 'ה־', a: '', an: '', and: 'ו־', in: 'ב־', do: '(בשאלה: where do you…? איפה…?)', does: '(בשאלה: where does she…? איפה…?)', at: 'ב־, אצל', have: 'יש ל־ (I have: יש לי)', has: 'יש ל־ (he has: יש לו)' }
  };
  const ARTS_LO = {};   // ARTS of a course with its forms as lo() gives them (לך: לכ)
  function art(w, course, lo) {
    let a = ARTS_LO[course];
    if (!a || a._lo !== lo) { a = ARTS_LO[course] = {}; Object.keys(ARTS[course] || {}).forEach(function (x) { a[lo(x)] = ARTS[course][x]; }); Object.defineProperty(a, '_lo', { value: lo }); }
    const k = lo(w);
    return Object.prototype.hasOwnProperty.call(a, k) ? (a[k] || '—') : '';
  }
  const EN_FORMS = { is: 'be', am: 'be', are: 'be', was: 'be', were: 'be', has: 'have', does: 'do', goes: 'go', went: 'go', bought: 'buy', came: 'come', "i'm": 'be' };
  // A word of a story to its word id ('' for a name or a word not in the game). story.m first: the forms a story names
  // itself (a form the index cannot find, '' for a name). German: an ending on a word of the game (diesem → dieser).
  // story.m with its forms as lo() gives them (λένα: λενα), kept on the story
  function named(story, lo) {
    if (!story || !story.m) return {};
    if (story._m && story._lo === lo) return story._m;
    const out = {};
    Object.keys(story.m).forEach(function (k) { out[lo(k)] = story.m[k]; });
    Object.defineProperty(story, '_m', { value: out, configurable: true, writable: true });
    Object.defineProperty(story, '_lo', { value: lo, configurable: true, writable: true });
    return out;
  }
  // en: the sentence's translation, start: the word starts its sentence (twin: which of the words written like it)
  function match(w, idx, story, lo, fl, en, start) {
    const k = lo(w);
    if (!k) return '';
    const m = named(story, lo);
    if (Object.prototype.hasOwnProperty.call(m, k)) return m[k] || '';
    return twin(found(w, k, idx, fl), w, idx, lo, fl, en, start === undefined ? true : start);
  }
  function found(w, k, idx, fl) {
    if (Object.prototype.hasOwnProperty.call(idx, k)) return idx[k];
    if (fl === 'he') {   // a word with a letter in front: ו and, ה the, ב in, ל to, מ from, ש that, כ as (one or two of them)
      const a = k.replace(/^[והבלמשכ]/, ''), b = a.replace(/^[והבלמשכ]/, '');
      if (a !== k && Object.prototype.hasOwnProperty.call(idx, a)) return idx[a];
      if (b !== a && Object.prototype.hasOwnProperty.call(idx, b)) return idx[b];
      return '';
    }
    if (fl === 'en') {   // English: is → to be, goes → to go, tickets → ticket, costs → to cost
      const has = function (x) { return Object.prototype.hasOwnProperty.call(idx, x); };
      const base = EN_FORMS[k] || k, tries = [base, 'to ' + base];
      [k.replace(/ies$/, 'y'), k.replace(/es$/, ''), k.replace(/s$/, ''), k.replace(/ed$/, ''), k.replace(/d$/, '')].forEach(function (x) { if (x !== k) tries.push(x, 'to ' + x); });
      for (let i = 0; i < tries.length; i++) if (has(tries[i])) return idx[tries[i]];
      return '';
    }
    if (fl === 'de') {
      const stem = k.replace(/(em|en|er|es|e|n|s)$/, '');
      let id = '';
      if (stem.length >= 3) ['', 'e', 'en', 'er'].some(function (x) { const kk = stem + x; if (kk !== k && Object.prototype.hasOwnProperty.call(idx, kk)) { id = idx[kk]; return true; } return false; });
      return id;
    }
    return '';
  }
  // Every word of a story with its id: [{ si, ti, t, w, id, art }] (art: a little word's meaning, it has no id).
  // course: the course id (its little words); fl: the language of the words (en and eh: 'en').
  function words(story, idx, lo, fl, course) {
    const out = [];
    story.s.forEach(function (s, si) {
      tokens(s[0]).forEach(function (x, ti, all) {
        const at = si + ':' + lo(x.w), nm = named(story, lo);   // (a word that is another one in this sentence only: m '4:אחד')
        if (si && Object.prototype.hasOwnProperty.call(nm, at)) { out.push({ si: si, ti: ti, t: x.t, w: x.w, id: nm[at], art: '' }); return; }
        const a = art(x.w, course || fl, lo), own = Object.prototype.hasOwnProperty.call(nm, lo(x.w));
        out.push({ si: si, ti: ti, t: x.t, w: x.w, id: a && !own ? '' : match(x.w, idx, story, lo, fl, s[1], first(all, ti)), art: own ? '' : a });
      });
    });
    return out;
  }
  function idsOf(story, idx, lo, fl, course) {
    const seen = {}, out = [];
    words(story, idx, lo, fl, course).forEach(function (x) { if (x.id && !seen[x.id]) { seen[x.id] = true; out.push(x.id); } });
    return out;
  }

  // ---- which story
  // A story is readable once the player has met MIN of its running words (names and the little words not counted: idsOf).
  const MIN = 0.3;
  // list: the course's stories; o: { level (0 beginner, 1 A1, 2 A2), open(story) (a beginner story: its step done),
  // read(id), share(story) (0..1: its words the player has met), min (default MIN) }. Returns a story or null.
  function pick(list, o) {
    // only a readable story at or below the player's level; the one nearest the level, then the most words met, then the earlier one
    const lv = Math.max(0, Math.min(2, o.level || 0)), min = typeof o.min === 'number' ? o.min : MIN;
    let b = null, bs = -Infinity;
    list.forEach(function (st, i) {
      if (o.read(st.id) || (o.open && !o.open(st)) || (st.lvl || 0) > lv) return;
      const sh = o.share(st);
      if (!(sh >= min)) return;
      const s = -Math.abs((st.lvl || 0) - lv) * 1e6 + Math.round(sh * 1e4) - i * 1e-6;
      if (s > bs) { bs = s; b = st; }
    });
    return b;
  }
  // The story the new words lead to (app.js storyFront: its words come first in the order new words come in). Of the stories
  // not read, at or below o.level: the one nearest the level, then the one that needs the fewest new words to be readable
  // (a short one, or one half met), then the shorter, then the earlier. o: { level, read(id), ids(story) (its running word
  // ids), met(id), min }. Returns a story or null.
  function target(list, o) {
    const lv = Math.max(0, Math.min(2, o.level || 0)), min = typeof o.min === 'number' ? o.min : MIN;
    let b = null, bk = null;
    list.forEach(function (st, i) {
      if (o.read(st.id) || (st.lvl || 0) > lv) return;
      const ids = o.ids(st);
      if (!ids.length) return;
      const have = ids.filter(o.met).length, need = Math.max(0, Math.ceil(min * ids.length) - have);
      const k = [Math.abs((st.lvl || 0) - lv), need, ids.length, i];
      const less = !bk || k.reduce(function (r, x, j) { return r || (x < bk[j] ? -1 : x > bk[j] ? 1 : 0); }, 0) < 0;
      if (less) { b = st; bk = k; }
    });
    return b;
  }

  // ---- the questions
  // o: { tier, ws (words(): the story's words with ids), step(id) (its meaning step, 0: not met), skip(id) (a function
  // word, a name: never asked), content(id) (a word that carries meaning: asked first), rng, list (the course's stories:
  // the gist questions), seed, lo, course }. Returns [{ kind: 'mean' | 'gap' | 'story' | 'gist', form: 'pick' | 'typed',
  // n (options), id, si, ti, w (gist: si, from, fi) }].
  function plan(story, o) {
    const rng = o.rng || Math.random, tier = o.tier || 'normal';
    const seen = {}, cands = [];
    o.ws.forEach(function (x) {
      if (!x.id || seen[x.id] || o.skip(x.id)) return;
      seen[x.id] = true;
      cands.push(x);
    });
    // the words to ask: words that carry meaning (content(id): a noun, a verb, a longer word) before the little ones;
    // of them those met first (the lowest step first), then the others by chance
    const content = o.content || function () { return true; };
    cands.forEach(function (x) { x.r = rng(); x.c = content(x.id) ? 0 : 1; });
    cands.sort(function (a, b) {
      const sa = o.step(a.id), sb = o.step(b.id);
      return (a.c - b.c) || ((sa > 0 ? 0 : 1) - (sb > 0 ? 0 : 1)) || (sa - sb) || (a.r - b.r);
    });
    const out = [];
    const mean = function (x, typed, n) { out.push({ kind: 'mean', form: typed && o.step(x.id) > 1 ? 'typed' : 'pick', n: n, id: x.id, si: x.si, ti: x.ti, w: x.w }); };
    if (tier === 'struggling') { if (cands[0]) mean(cands[0], false, 3); }
    else if (tier === 'strong') {
      if (cands[0]) mean(cands[0], true, 4);
      const g = cands[1];
      if (g) {
        if (o.step(g.id) > 1) out.push({ kind: 'gap', form: 'typed', id: g.id, si: g.si, ti: g.ti, w: g.w });
        else mean(g, false, 4);
      }
    } else cands.slice(0, 2).forEach(function (x) { mean(x, false, 4); });
    // then 3 questions on the story, each picked of 2: its own question (the right answer and one wrong one), and two
    // "What happened in the story?" (gists(): a line of it against a line of another story of the course, o.list)
    if (story.q && story.a && story.a.length >= 2) out.push({ kind: 'story', form: 'pick', n: 2 });
    if (o.list) gists(story, o.list, { seed: o.seed, lo: o.lo, course: o.course }).forEach(function (g) { out.push(g); });
    return out;
  }
  // ---- "What happened in the story?": a line of the story against a line of another story of the same course
  // A seeded chance (the same story, the same seed: the same questions)
  function seeded(text) {
    let h = 2166136261;
    for (let i = 0; i < text.length; i++) { h ^= text.charCodeAt(i); h = Math.imul(h, 16777619); }
    return function () { h = (h + 0x6D2B79F5) | 0; let t = Math.imul(h ^ (h >>> 15), 1 | h); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }
  const loPlain = function (s) { return String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').normalize('NFC').replace(/[ךםןףץ]/g, function (x) { return { 'ך': 'כ', 'ם': 'מ', 'ן': 'נ', 'ף': 'פ', 'ץ': 'צ' }[x]; }); };
  // The names of a course's stories (m: '' a name, a sound; and the places), as lo gives them
  function namesOf(list, lo) {
    const out = {};
    list.forEach(function (st) { Object.keys(st.m || {}).forEach(function (k) { if (st.m[k] === '') out[lo(k)] = true; }); });
    Object.keys(PLACES).forEach(function (k) { out[lo(k)] = true; });
    return out;
  }
  function hasName(text, names, lo) {
    return tokens(text).some(function (x) {
      const k = lo(x.w), a = k.replace(/^[והבלמשכ]/, ''), b = a.replace(/^[והבלמשכ]/, '');
      return names[k] || names[a] || names[b] || names[k.replace(/'s$/, '')];
    });
  }
  // a word with a capital inside a line (Moskau, Θεσσαλονίκη, Happy Birthday): a name (German: every noun, so not there)
  function capInside(text) {
    const parts = String(text).split(/\s+/).filter(Boolean);
    return parts.some(function (p, k) {
      if (!k || /[.!?:…]["“”»']?$/.test(parts[k - 1]) || /^[„«“"'(\-–—]/.test(p)) return false;
      const w = p.replace(LEAD, '').replace(TRAIL, '');
      return w !== 'I' && !/^I'/.test(w) && w.charAt(0) !== w.charAt(0).toLowerCase();
    });
  }
  function bagOf(text, lo) { const b = {}; tokens(text).forEach(function (x) { const k = lo(x.w); if (k) b[k] = true; }); return b; }
  function alike(a, b) {   // the share of words two lines have in common (0..1)
    const ka = Object.keys(a), kb = Object.keys(b);
    if (!ka.length || !kb.length) return 0;
    const both = ka.filter(function (k) { return b[k]; }).length;
    return both / (ka.length + kb.length - both);
  }
  // Two questions: [{ kind: 'gist', form: 'pick', n: 2, si (its line), from (the other story's id), fi (its line) }].
  // Its lines: not the first, of 4 words or more (else 3 or more), two different ones. The other line: of a story of the
  // course at a level near this one's, of a length near its own, with no name in it, alike to no line of this story.
  // o: { seed (default 0), lo, course (de: no capital taken for a name) }
  function gists(story, list, o) {
    o = o || {};
    const lo = o.lo || loPlain, rng = seeded(String(story.id) + ':' + (o.seed || 0)), names = namesOf(list, lo);
    const len = function (t) { return tokens(t).length; };
    const own = story.s.map(function (s) { return bagOf(s[0], lo); });
    let mine = [];
    [4, 3, 1].some(function (min) {
      mine = story.s.map(function (s, i) { return i; }).filter(function (i) { return i > 0 && len(story.s[i][0]) >= min; });
      if (mine.length < 2 && story.s.length > 1) mine = story.s.map(function (s, i) { return i; }).filter(function (i) { return len(story.s[i][0]) >= min; });
      return mine.length >= 2;
    });
    mine = mine.map(function (i) { return [rng(), i]; }).sort(function (a, b) { return a[0] - b[0]; }).map(function (x) { return x[1]; }).slice(0, 2);
    const others = [];
    list.forEach(function (st) {
      if (st.id === story.id || Math.abs((st.lvl || 0) - (story.lvl || 0)) > 1) return;
      st.s.forEach(function (s, fi) {
        if (fi === 0 || len(s[0]) < 3 || hasName(s[0], names, lo) || (o.course !== 'de' && capInside(s[0]))) return;
        const bag = bagOf(s[0], lo);
        if (own.some(function (b) { return alike(b, bag) >= 0.5; })) return;
        if (story.s.some(function (x) { return x[0] === s[0] || x[1] === s[1]; })) return;
        others.push({ st: st, fi: fi, n: len(s[0]), lv: Math.abs((st.lvl || 0) - (story.lvl || 0)), r: rng() });
      });
    });
    const used = {}, out = [];
    mine.forEach(function (si) {
      const n = len(story.s[si][0]);
      const best = others.filter(function (x) { return !used[x.st.id + ':' + x.fi]; })
        .map(function (x) { return [x.lv * 4 + Math.abs(x.n - n) / Math.max(n, 1) * 6 + (used[x.st.id] ? 2 : 0) + x.r * 1.5, x]; })
        .sort(function (a, b) { return a[0] - b[0]; })[0];
      if (!best) return;
      used[best[1].st.id + ':' + best[1].fi] = used[best[1].st.id] = true;
      out.push({ kind: 'gist', form: 'pick', n: 2, si: si, from: best[1].st.id, fi: best[1].fi });
    });
    return out;
  }
  // A gist question's two lines: [{ t: the line, en: its meaning, ok }] (the story's line first)
  function gistLines(story, list, q) {
    const st = list.filter(function (x) { return x.id === q.from; })[0], s = st && st.s[q.fi];
    return [{ t: story.s[q.si][0], en: story.s[q.si][1], ok: true }].concat(s ? [{ t: s[0], en: s[1], ok: false }] : []);
  }
  // A word's kind, for the options of a meaning picked: 'noun' (it has an article), 'verb' (its meaning starts "to "), 'other'
  function kindOf(w) { return w.art ? 'noun' : /^to /.test(String(w.en && w.en[0] || '')) ? 'verb' : 'other'; }
  // A meaning as an option: the first one, without its hint in brackets
  function mainMeaning(w) { return String((w.en && w.en[0]) || '').replace(/\s*\([^)]*\)/g, '').trim(); }
  // What a word means in this sentence (the owner: עברנו לדירה חדשה is "to move", never "to pass"): the word with that
  // meaning first. The story's own list says it (stories.js HERE: a word, or '3:word' for one sentence); else the first of
  // its meanings that is found in the sentence's translation; else its main one, as ever.
  const IRR = { was: 'is be', were: 'are be', is: 'be', are: 'be', am: 'be', "i'm": 'be', took: 'take', taken: 'take', went: 'go', gone: 'go', said: 'say', told: 'tell', left: 'leave', came: 'come', got: 'get', bought: 'buy',
    saw: 'see', seen: 'see', sat: 'sit', ran: 'run', ate: 'eat', eaten: 'eat', drank: 'drink', drunk: 'drink', slept: 'sleep', woke: 'wake', found: 'find', had: 'have', has: 'have', made: 'make', did: 'do', does: 'do', gave: 'give',
    brought: 'bring', thought: 'think', began: 'begin', wrote: 'write', written: 'write', stood: 'stand', broke: 'break', broken: 'break', drove: 'drive', rode: 'ride', met: 'meet', knew: 'know', lost: 'lose', paid: 'pay', sang: 'sing',
    felt: 'feel', fell: 'fall', held: 'hold', heard: 'hear', spoke: 'speak', wore: 'wear', kept: 'keep', could: 'can', cannot: 'can not', rang: 'ring', lay: 'lie', lying: 'lie', swam: 'swim', threw: 'throw', understood: 'understand' };
  // a translation's words, each contraction with what it stands for (it's: it, is; I'd: I, would), a past with its verb (went: go)
  const SHORT = { s: 'is', m: 'am', re: 'are', ll: 'will', ve: 'have', d: 'would' }, KIN = { grandma: 'grandmother', grandpa: 'grandfather', grandad: 'grandfather', people: 'person', children: 'child', men: 'man', women: 'woman', feet: 'foot', teeth: 'tooth', wives: 'wife', phone: 'telephone' };
  function trWords(text) {
    const tr = [];
    String(text).toLowerCase().replace(/can['’]t\b/g, 'can not').replace(/won['’]t\b/g, 'will not').replace(/n['’]t\b/g, ' not').replace(/[^\p{L}'’]+/gu, ' ').split(' ').filter(Boolean).forEach(function (t) {
      const c = /^(.+)['’](s|m|re|ll|ve|d)$/.exec(t);
      (c ? [t, c[1], SHORT[c[2]]] : [t]).forEach(function (y) {
        tr.push(y);
        [IRR, KIN].forEach(function (o) { if (Object.prototype.hasOwnProperty.call(o, y)) o[y].split(' ').forEach(function (x) { tr.push(x); }); });
        if (/[^aeiou]ing$/.test(y) && y.length > 5) tr.push(y.slice(0, -3), y.slice(0, -3) + 'e', y.slice(0, -3).replace(/(.)\1$/, '$1'));   // (running: run, taking: take)
      });
    });
    return tr;
  }
  // a Hebrew word's bare letters, to know a verb in its forms (לראות, רואה: רא)
  function heRoot(s) { return s.replace(/[ךםןףץ]/g, function (c) { return 'כמנפצ'['ךםןףץ'.indexOf(c)]; }).replace(/^ל(?=..)/, '').replace(/^ה(?=...)/, '').replace(/[וי]/g, '').replace(/(ת|המ|ה|מ|תמ)$/, function (c, x, at) { return at > 1 ? '' : c; }); }
  // loose: a Hebrew verb in any of its forms counts too
  function inText(m, tr, loose) {
    const ws = m.toLowerCase().replace(/^to /, '').split(/\s+/).filter(Boolean);
    return ws.length > 0 && ws.every(function (y) {
      const stem = y.replace(/e$/, '').replace(/y$/, 'i');   // (live: living, angry: angrily)
      return tr.some(function (t) {
        if (/[א-ת]/.test(y)) return t === y || (y.length > 1 && t.length === y.length + 1 && /^[והבלמשכ]/.test(t) && t.slice(1) === y) || (!!loose && ws.length === 1 && heRoot(y).length > 1 && (heRoot(y) === heRoot(t) || (/^[והבלמשכ]/.test(t) && heRoot(y) === heRoot(t.slice(1)))));
        return t === y || t === y + 's' || t === y + 'es' || (y.length > 3 && (t.indexOf(stem) === 0 || t.indexOf(y) === 0) && t.length - y.length <= 4);
      });
    });
  }
  function hereMeaning(w, story, si, form, lo) {
    const all = (w.en || []).map(function (m) { return String(m).replace(/\s*\([^)]*\)/g, '').trim(); }), h = story && story.h;
    if (h) {
      const k = Object.keys(h).filter(function (x) { return lo(x) === si + ':' + lo(form); })[0] || Object.keys(h).filter(function (x) { return lo(x) === lo(form); })[0];
      if (k && all.indexOf(h[k]) >= 0) return h[k];
    }
    const s = story && story.s && story.s[si];
    if (!s || !s[1] || all.length < 2) return all[0] || '';
    const tr = trWords(s[1]);
    return all.filter(function (m) { return m !== 'את' && inText(m, tr); })[0] || all.filter(function (m) { return m !== 'את' && inText(m, tr, true); })[0] || all[0];   // (את is the Hebrew object marker, hardly ever "you")
  }
  // Does one of its meanings stand in the sentence's translation? (app.js [wask]: a word asked means there what the game says it means)
  function stands(w, text) {
    const tr = trWords(text);
    return (w.en || []).some(function (m) { return inText(String(m).replace(/\s*\([^)]*\)/g, '').replace(/^(der|die|das) /, '').trim(), tr, true); });
  }
  function wordHere(w, story, si, form, lo) {
    const m = w && w.en && w.en.length > 1 ? hereMeaning(w, story, si, form, lo) : '';
    if (!m || m === mainMeaning(w)) return w;
    const is = function (x) { return String(x).replace(/\s*\([^)]*\)/g, '').trim() === m; };
    return Object.assign({}, w, { en: w.en.filter(is).concat(w.en.filter(function (x) { return !is(x); })) });
  }
  // The options of a meaning picked: the right one and n-1 meanings of other words of its kind, the player's own first
  // (pool: words to take them from, own(id): met), none that is another meaning of the word itself.
  function options(w, pool, n, own, rng) {
    rng = rng || Math.random;
    const right = mainMeaning(w), mine = {}, k = kindOf(w);
    (w.en || []).forEach(function (m) { mine[String(m).replace(/\s*\([^)]*\)/g, '').trim().toLowerCase()] = true; });
    const fit = pool.filter(function (x) { const m = mainMeaning(x); return x.id !== w.id && m && !mine[m.toLowerCase()] && !x.fn && kindOf(x) === k; });
    const shuffle = function (a) { return a.map(function (x) { return [rng(), x]; }).sort(function (a, b) { return a[0] - b[0]; }).map(function (x) { return x[1]; }); };
    const picked = [], used = {};
    used[right.toLowerCase()] = true;
    shuffle(fit.filter(function (x) { return own(x.id); })).concat(shuffle(fit.filter(function (x) { return !own(x.id); }))).forEach(function (x) {
      const m = mainMeaning(x);
      if (picked.length < n - 1 && !used[m.toLowerCase()]) { used[m.toLowerCase()] = true; picked.push(m); }
    });
    return shuffle([right].concat(picked)).map(function (m) { return { t: m, ok: m === right }; });
  }

  // The places of the stories, with their names in the meaning languages [English, German, Hebrew] (a tap on a name:
  // a city shows its name, a person's name shows "a name"). Keys as lo() gives them; Hebrew also with ב / מ in front.
  const PLACES = {
    'köln': ['Cologne (a city)', 'Köln (eine Stadt)', 'קלן (עיר)'], 'münchen': ['Munich (a city)', 'München (eine Stadt)', 'מינכן (עיר)'],
    'hamburg': ['Hamburg (a city)', 'Hamburg (eine Stadt)', 'המבורג (עיר)'], 'berlin': ['Berlin (a city)', 'Berlin (eine Stadt)', 'ברלין (עיר)'],
    'wien': ['Vienna (a city)', 'Wien (eine Stadt)', 'וינה (עיר)'], 'vienna': ['Vienna (a city)', 'Wien (eine Stadt)', 'וינה (עיר)'],
    'viena': ['Vienna (a city)'], 'berlín': ['Berlin (a city)'],
    'βιεννη': ['Vienna (a city)'], 'βερολινο': ['Berlin (a city)'],
    'вены': ['Vienna (a city)'], 'вене': ['Vienna (a city)'], 'берлин': ['Berlin (a city)'], 'берлине': ['Berlin (a city)'],
    'wiednia': ['Vienna (a city)'], 'wiedniu': ['Vienna (a city)'], 'berlinie': ['Berlin (a city)'],
    'וינה': ['Vienna (a city)'], 'ווינה': ['Vienna (a city)'], 'ברלינ': ['Berlin (a city)']
  };
  function place(w, lo, col) {
    const k = lo(w), tries = [k, k.replace(/^[בממלו]/, ''), k.replace(/^[בממלו]{2}/, '')];
    for (let i = 0; i < tries.length; i++) {
      const p = PLACES[tries[i]];
      if (p) return p[col || 0] || p[0];
    }
    return '';
  }
  // ---- a sentence's meaning put in order (app.js storyOrd): its words as tiles, without punctuation; a word that starts
  // a sentence is written small (it would give the order away), unless the story writes it with a capital elsewhere too
  // (a name, a German noun, I)
  const LETTER = /[0-9A-Za-zÀ-ÿĀ-žΑ-ωА-я֐-׿]/, END = /[.!?:]["“”»']?$/;
  function meanCaps(st) {
    const caps = {};
    const lines = [st.t && st.t[1], st.q && st.q[1]].concat((st.s || []).map(function (s) { return s[1]; }));
    lines.forEach(function (text) {
      const parts = String(text || '').split(/\s+/).filter(Boolean);
      for (let k = 1; k < parts.length; k++) {
        const x = parts[k].replace(LEAD, '').replace(TRAIL, '');
        if (/^[A-ZÄÖÜ]/.test(x) && !END.test(parts[k - 1])) caps[x] = true;
      }
    });
    return caps;
  }
  function meanTiles(text, caps) {
    const parts = String(text || '').split(/\s+/).filter(Boolean), out = [];
    parts.forEach(function (p, k) {
      const x = p.replace(LEAD, '').replace(TRAIL, '');
      if (!LETTER.test(x)) return;
      const first = !out.length || END.test(parts[k - 1]);
      const keep = /^I(['’]|$)/.test(x) || (caps && caps[x]) || /^[A-ZÄÖÜ]{2,}$/.test(x);
      out.push(first && !keep ? x.charAt(0).toLowerCase() + x.slice(1) : x);
    });
    return out;
  }
  // (the owner) the tiles joined into at most n runs where a reader would pause: after punctuation, before a linking word,
  // never right after "a", "the", "is", "to"… (they go with the word after them); among those, runs of about one size.
  // 2 to n runs, whichever reads best. lang: the meanings' language (English and German have word lists; any other
  // language: its punctuation only). CUT_FIX: a line the rule cuts badly, its cuts by hand ("|").
  const CUT_WORDS = {
    en: { link: /^(and|but|or|then|because|so|when|if|that|who|which|where|to|in|on|at|by|with|for|from|into|after|before|today|now)$/i,
      stick: /^(a|an|the|my|your|his|her|our|their|this|that|these|those|is|am|are|was|were|be|to|of|in|on|at|by|with|for|from|into|and|but|or|very|not|no|i|we|you|he|she|it|they|can|will|would|could|should|must|has|have|had|do|does|did|don't|it's|i'm|there|some|every|each|any|many|lots|both|one|two|three|four|five|six|seven|eight|nine|ten|twenty|thirty|forty|fifty|eighty|half|all|so|just|such|only|next|first|last|same|other|another|own|little|big|new|old|young|good|best|great|nice|long|whole|huge|cheap|important|wrong|black|white|red|small|its|grey|elderly|beautiful|cheerful|several|different|main|mr|mrs|ms|dr)$/i,
      tail: /^(of|o'clock|later|ago|not|too|him|them|me|us)$/i },
    de: { link: /^(und|aber|oder|dann|weil|denn|dass|wenn|als|wo|zu|in|im|an|am|auf|mit|für|von|vom|nach|aus|bei|beim|zum|zur|heute|jetzt|auch)$/i,
      stick: /^(ein|eine|einen|einem|einer|der|die|das|den|dem|des|mein|meine|meiner|meinem|meinen|dein|deine|deiner|deinem|deinen|sein|seine|seiner|seinem|seinen|ihr|ihre|ihrer|ihrem|ihren|unser|unsere|ist|bin|bist|sind|war|zu|in|im|an|am|auf|mit|für|von|vom|nach|aus|bei|zum|zur|und|aber|oder|sehr|nicht|kein|keine|ich|du|er|sie|es|wir|ihr|kann|will|hat|habe|haben|es|so|nur|klein|kleine|neue|neuen|alte|gute|halb|jeden|jede|zwei|drei|vier|fünf|zehn|herr|frau)$/i,
      tail: /^(uhr|später|nicht|auch)$/i },
    he: { link: /^(ו[^\s]{2,}|אבל|אז|כי|כש[^\s]+|אחרי|לפני|ליד|עם|בלי|עד)$/,
      stick: /^(את|של|אף|כל|עם|על|ליד|בלי|עד|אחרי|לפני|אני|אתה|את|הוא|היא|אנחנו|הם|הן|לא|רק|גם|עוד|כבר|יש|אין|היה|הייתה|היו|יום|זה|זאת|כמה|הכי|שני|שתי|שלושה|ארבעה|חמישה|עשרה|ממש|מאוד|אחר)$/,
      tail: /^(שלו|שלה|שלי|שלך|שלנו|שלהם|שלכם|אחד|אחת|מאוד|כך|ההולדת|לו|לה|לי|לך|לנו|אותי|אותו|אותה|אותם|אותך|נכון|נכונה|אחר|אחרת|השני|השנייה|הראשון|הראשונה|חדש|חדשה|גדול|גדולה|קטן|קטנה|זקן|זקנה|הזה|הזאת)$/ }
  };
  const DE_PRON = /^(ich|du|er|sie|es|wir|ihr)$/i, CLAUSE = /^(and|but|or|because|when|if|und|aber|oder|weil|denn|dass|wenn|als|ob|כי|אבל|או|אם|כש[^\s]+)$/i;
  const CUT_TWO = /^(bus driver|ticket office|car park|job interview|sea views?|ice cream|living room|street market|holiday flat|coffee machine|birthday party|train station|bus stop|phone call|city centre)$/i;   // two words, one thing
  const CUT_FIX = {};
  ['I have four legs | and a black nose.', 'Luckily | the shop next to the hotel | is open.', 'On the way to the station | Lina looks | at the clock. | It is two o\'clock.', 'היא נרדמה, | רצה לתחנה | וראתה את הרכבת שלה יוצאת.']
    .forEach(function (t) { CUT_FIX[t.replace(/ \| /g, ' ')] = t; });
  // o.exact: exactly n runs (fewer only when there are fewer words; o.min: from o.min to n runs, whichever reads best,
  // o.lean: how much each run more is worth); o.tiles: the words as the caller has them (one per
  // word of the text: else null, and the caller cuts them its own way)
  function meanCuts(text, caps, n, lang, o) {
    o = o || {};
    const tiles = o.tiles ? o.tiles.slice() : meanTiles(text, caps);
    if (tiles.length <= n) return tiles;
    const parts = String(text || '').split(/\s+/).filter(Boolean), W = CUT_WORDS[lang] || null;
    const fix = !o.exact && CUT_FIX[String(text).trim()];
    if (fix) return fix.split(' | ').map(function (seg) { return meanTiles(seg, caps); }).reduce(function (o, seg, k, all) {
      const at = all.slice(0, k).reduce(function (m, x) { return m + x.length; }, 0); o.push(tiles.slice(at, at + seg.length).join(' ')); return o; }, []);
    // each tile's part and what follows it: the punctuation at its end, or a part with no letters (– …) after it
    const raw = []; parts.forEach(function (p) { const x = p.replace(LEAD, '').replace(TRAIL, ''); if (LETTER.test(x)) raw.push({ p: p, x: x, lead: LEAD.test(p) }); else if (raw.length) raw[raw.length - 1].p += ' ' + p; });
    if (raw.length !== tiles.length) return o.tiles ? null : tiles;
    const gap = function (i) {   // the cut between tile i and i + 1
      const a = raw[i], b = raw[i + 1];
      let s = 0;
      if (/[.?!…]["“”»']?$/.test(a.p) || / [–—…]+$/.test(a.p)) s += 5; else if (/[,:;]["“”»']?$/.test(a.p)) s += 4;
      else if ((W && W.stick.test(a.x) && !(o.exact && lang === 'de' && i > 0 && DE_PRON.test(a.x))) || (lang === 'en' && /\w['’]s$/.test(a.x))) s -= 6;   // (exact: fahre ich | mit, a German subject after its verb may end a run)   // (and the neighbour's | dog)
      else if (W && W.tail && W.tail.test(b.x)) s -= 4;   // (a piece | of bread, two | o'clock, did | not)
      if (b.lead) s += 2;
      if (W && W.link.test(b.x)) s += 2;
      if (o.exact && CLAUSE.test(b.x)) s += 3;   // (exact: a new clause starts a run: … Zeit | weil ich …)
      if (o.exact && CLAUSE.test(a.x)) s -= 6;   // (and never ends one: today because |)
      if (lang === 'en' && /^[A-Z]/.test(b.x) && b.x !== 'I' && !/[.?!:]["“”»']?$/.test(a.p)) s += 2;   // a name: often a new subject
      if (/[.?!,:;]["“”»']?$/.test(b.p) && !/[.?!,:;…]["“”»']?$/.test(a.p) && !(W && W.link.test(b.x))) s -= 3;   // a clause's last word left alone
      const open = !/[.?!,:;…–—"“”»']$/.test(a.p) && !b.lead;
      if (open && CUT_TWO.test(a.x + ' ' + b.x)) s -= 6;
      if (open && lang === 'en' && /^[A-Z]/.test(a.x) && /^[A-Z]/.test(b.x) && a.x !== 'I' && b.x !== 'I' && i > 0) s -= 6;   // a name of two words (Tel Aviv)
      if (open && lang === 'de' && /^[a-zäöüß]+(e|en|er|es|em)$/.test(a.x) && /^[A-ZÄÖÜ]/.test(b.x) && !(W.stick.test(a.x))) s -= 4;   // an adjective and its noun (eine schwarze Nase)
      return s;
    };
    let best = null;
    for (let k = o.exact ? Math.min(o.min || n, n) - 1 : Math.min(tiles.length <= 6 ? 1 : 2, n - 1); k <= n - 1; k++) {
      const mean = tiles.length / (k + 1);
      (function rec(start, picked) {
        if (picked.length === k) {
          const cuts = [-1].concat(picked, [tiles.length - 1]);
          let sc = (o.lean || 1.5) * k - (k === 1 ? 4 : 0);   // (two tiles only when three would break the sense)
          for (let j = 1; j < cuts.length; j++) { const len = cuts[j] - cuts[j - 1]; sc -= 0.6 * (len - mean) * (len - mean); if (len === 1 && !(o.exact ? /[.?!,]["“”»']?$/ : /[.?!]["“”»']?$/).test(raw[cuts[j]].p)) sc -= 2; if (len === 1 && o.exact && ((W && W.stick.test(raw[cuts[j]].x)) || CLAUSE.test(raw[cuts[j]].x))) sc -= 4; }
          picked.forEach(function (i) { sc += gap(i); });
          if (!best || sc > best.sc) best = { sc: sc, picked: picked.slice() };
          return;
        }
        for (let i = start; i < tiles.length - 1; i++) rec(i + 1, picked.concat(i));
      })(0, []);
    }
    const out = []; let a = 0;
    best.picked.concat(tiles.length - 1).forEach(function (i) { out.push(tiles.slice(a, i + 1).join(' ')); a = i + 1; });
    return out;
  }
  // ---- [orders] Another German order that is right too (app.js orderOrders): its time or place word at the front, or back after the verb.
  // "Heute wird es schnell dunkel" = "Es wird heute schnell dunkel". The words are read as what they are: that word, the verb, who does it;
  // where one of them is not surely known, there is no other order. w: the sentence's tiles (the first in small letters unless a noun or a name),
  // verbs: the tense tables (verbs.js VERBS), de: the sentence as written, for its commas. Gives [] or [the other order].
  const OSET = function (t) { const o = {}; t.split(' ').forEach(function (x) { o[x] = 1; }); return o; };
  const O_TIME = OSET('heute morgen gestern jetzt dort hier oft manchmal bald dann später zuerst danach leider sofort endlich abends morgens mittags nachts montags dienstags mittwochs donnerstags freitags samstags sonntags');
  const O_DAY = OSET('heute morgen gestern'), O_PART = OSET('Abend Nacht Mittag Nachmittag Vormittag Morgen früh');
  const O_WHO = OSET('ich du er wir man sie es ihr Sie niemand jemand das alles'), O_SURE = OSET('ich du er wir man'), O_OBJ = OSET('mich dich sich uns euch mir dir ihm ihn ihr ihnen es sie Ihnen');
  const O_DET = /^(der|die|das|(ein|kein|mein|dein|sein|ihr|unser|euer|eur)e?|diese[rs]?|alle|viele)$/;
  const O_AFTER = OSET('noch mehr wieder genug als wie und oder auch schon nur oben unten drüben vorne hinten drinnen draußen einmal ' + Object.keys(O_PART).join(' '));   // it belongs with the word before it
  const O_VERB = OSET('bin bist ist sind seid war warst waren wart habe hast hat haben habt hatte hatten werde wirst wird werden werdet wurde wurden kann kannst können könnt konnte konnten muss musst müssen müsst musste mussten will willst wollen wollt wollte wollten soll sollst sollen sollt sollte darf darfst dürfen durfte mag magst mögen möchte möchtest möchten gab fuhr fuhren trank nahm kam kamen ging gingen');
  let oForms = null;
  function orders(w, verbs, de) {
    const cut = String(de || '').split(/\s+/).filter(function (x) { return /[0-9A-Za-zÄÖÜäöüß]/.test(x); }), comma = cut.length === w.length ? cut.findIndex(function (x) { return /[,;:.!?…–-]["“”]?$/.test(x); }) : -1;   // the first part ends there
    const over = function (i) { return comma >= 0 && comma < i; };   // words up to i that go over the comma: "Ich bezahle, dann gehen wir"
    if (!oForms) { oForms = Object.assign({}, O_VERB); Object.keys(verbs || {}).forEach(function (k) { (Array.isArray(verbs[k] && verbs[k][0]) ? verbs[k][0] : []).forEach(function (f) { oForms[f] = 1; }); }); }
    const big = function (x) { return !!x && /^[A-ZÄÖÜ]/.test(x); }, verb = function (x) { return Object.prototype.hasOwnProperty.call(oForms, x || ''); };
    const time = function (i) { return !O_TIME[w[i]] ? 0 : O_DAY[w[i]] && O_PART[w[i + 1]] ? 2 : 1; };   // "heute", "heute Abend"
    // who does it, from word i: how many words (0: not surely). A pronoun, or a, the, my … with its noun
    const who = function (i) {
      if (O_DET.test(w[i] || '')) { for (let n = 1; n < 4; n++) { if (big(w[i + n])) return w[i + n] === 'Sie' ? 0 : n + 1; if (!w[i + n] || verb(w[i + n]) || O_TIME[w[i + n]] || O_OBJ[w[i + n]]) break; } }
      return O_WHO[w[i]] ? 1 : 0;
    };
    const fits = function (i, v) { return !(w[i] === 'es' && /en$|sind/.test(v)); };   // "Es kommen heute viele"
    const past = function (i) { while (O_OBJ[w[i]] || w[i] === 'das' && w[i + 1] && who(i) === 1 && !big(w[i + 2])) i++; return i; };   // "wir sehen uns | dann"
    const t = time(0);
    if (t) {   // at the front: back after the verb
      const v = w[t], n = verb(v) ? who(t + 1) : 0;
      if (!n || !fits(t + 1, v) || w[t + 1] === 'niemand') return [];   // ("Niemand war leider da" says something else)
      const r = t + 1 + n, p = past(r);
      if (over(r - 1) || /^(ist|sind|war|waren)$/.test(v) && O_DET.test(w[t + 1]) && n > 1 && (/^k?ein/.test(w[t + 1]) || n > 2 && !/^(der|die|das)$/.test(w[t + 1]))) return [];   // "Heute ist ein wichtiger Tag"
      if (over(p - 1)) return [];
      if (t === 1 && O_AFTER[w[p]] || O_TIME[w[p]] || verb(w[p]) && p < w.length - 1 && verb(w[p + 1])) return [];
      return [w.slice(t + 1, r).concat([v], w.slice(r, p), w.slice(0, t), w.slice(p))];
    }
    const n = who(0), v = w[n];
    if (!n || !verb(v) || !fits(0, v)) return [];
    const p = past(n + 1), k = time(p);
    if (over(p + k - 1) || !k || k === 1 && O_AFTER[w[p + 1]] || O_TIME[w[p + k]]) return [];
    if (!O_SURE[w[0]] && (O_SURE[w[n + 1]] || p > n + 1 && O_WHO[w[n + 1]])) return [];   // "Das macht sie jetzt": who does it stands after the verb
    return [w.slice(p, p + k).concat([v], w.slice(0, n), w.slice(n + 1, p), w.slice(p + k))];
  }
  const api = { twin: twin, first: first, orders: orders, meanCaps: meanCaps, meanTiles: meanTiles, meanCuts: meanCuts, place: place, tokens: tokens, index: index, match: match, art: art, words: words, idsOf: idsOf, pick: pick, target: target, MIN: MIN, plan: plan, gists: gists, gistLines: gistLines, options: options, wordHere: wordHere, stands: stands, mainMeaning: mainMeaning, kindOf: kindOf };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.KW_STORY = api;
})(typeof self !== 'undefined' ? self : this);
