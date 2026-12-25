// KeyWord: a word of a line's English tapped in the talk (the owner: "a hint of a word or two can help"): the words of the line it stands for.
// Found by meaning: align(en, words, means) -> one per English word: the indexes of the line's words, [] none. words: the line's; means(i): what
// word i means, all of it. What is not found so stands by hand in align-more.js (tools/gloss-check.js talks lists what is still missing).
(function (root) {
  const SHORT = { "i'm": 'i be', "you're": 'you be', "he's": 'he be', "she's": 'she be', "it's": 'it be', "that's": 'that be', "what's": 'what be', "where's": 'where be', "who's": 'who be', "how's": 'how be', "there's": 'there be', "here's": 'here be', "let's": 'let us', "we're": 'we be', "they're": 'they be', "i've": 'i have', "you've": 'you have', "we've": 'we have', "i'll": 'i will', "you'll": 'you will', "we'll": 'we will', "it'll": 'it will', "i'd": 'i would', "you'd": 'you would', "don't": 'not', "doesn't": 'not', "didn't": 'not', "can't": 'not can', "won't": 'not will', "isn't": 'not be', "aren't": 'not be', "wasn't": 'not be', "haven't": 'not have', "hasn't": 'not have', "cannot": 'not can', "couldn't": 'not can', "shouldn't": 'not should', "wouldn't": 'not would' };
  const ODD = { am: 'be', is: 'be', are: 'be', was: 'be', were: 'be', been: 'be', being: 'be', has: 'have', had: 'have', having: 'have', does: 'do', did: 'do', done: 'do', goes: 'go', went: 'go', gone: 'go', came: 'come', got: 'get', bought: 'buy', brought: 'bring', thought: 'think', took: 'take', taken: 'take', made: 'make', said: 'say', told: 'tell', saw: 'see', seen: 'see', knew: 'know', known: 'know', gave: 'give', given: 'give', found: 'find', left: 'leave', lost: 'lose', forgot: 'forget', forgotten: 'forget', ate: 'eat', eaten: 'eat', drank: 'drink', slept: 'sleep', met: 'meet', wrote: 'write', written: 'write', broke: 'break', broken: 'break', fell: 'fall', fallen: 'fall', heard: 'hear', kept: 'keep', felt: 'feel', paid: 'pay', sold: 'sell', sat: 'sit', stood: 'stand', ran: 'run', won: 'win', children: 'child', men: 'man', women: 'woman', people: 'person', feet: 'foot', teeth: 'tooth', me: 'i', my: 'mine', your: 'yours', her: 'she', him: 'he', his: 'he', us: 'we', our: 'ours', them: 'they', their: 'theirs', an: 'a', better: 'good', best: 'good', could: 'can', "n't": 'not', movie: 'film', mom: 'mum', bigger: 'big', these: 'this', those: 'that', nobody: 'nobody', no: 'no' };
  function stem(w) { w = ODD[w] || w; if (w.length > 4) w = w.replace(/(ies|ied)$/, 'y').replace(/(sses)$/, 'ss').replace(/(ing|ed|es|er|est|ly|'s|s'|s)$/, ''); else w = w.replace(/('s|s)$/, function (m, a, i) { return i > 2 ? '' : m; }); return w.replace(/(.)\1$/, '$1').replace(/e$/, ''); }
  function clean(w) { return String(w).toLowerCase().replace(/[’‘]/g, "'").replace(/^[^a-z0-9]+|[^a-z0-9]+$/g, ''); }
  function parts(w) { const k = clean(w); return (SHORT[k] || k).split(/[\s-]+/).filter(Boolean).map(function (x) { return ODD[x] === 'be' || x === 'be' ? 'be' : stem(x); }); }
  function align(en, words, means) {
    const has = words.map(function (w, i) { const o = {}; [].concat(means(i) || []).forEach(function (m) { String(m).replace(/\([^)]*\)/g, ' ').split(/[,;/]/).forEach(function (one) { const p = one.replace(/^\s*(to|the|a|an) (?=\S)/, '').split(/\s+/).filter(Boolean); p.forEach(function (x) { parts(x).forEach(function (y) { if (p.length === 1 || !/^(a|an|th|to|of|be|do|i|you|for|at|on|in|with|it|not|m|her|he)$/.test(y)) o[y] = Math.max(o[y] || 0, 1 / p.length); }); }); }); }); return o; });
    const E = String(en).split(' ').map(function (w) { return parts(w); }), used = {};
    return E.map(function (ps, k) {
      const out = [];
      ps.forEach(function (p) {   // the best: the word that means it most plainly, not taken by the same English word before, nearest its place
        let b = -1, bs = 0; words.forEach(function (w, i) { const v = has[i][p]; if (!v || out.indexOf(i) >= 0) return; const s = v * 2 + (used[i] ? 0 : 1) - Math.abs(i / words.length - k / E.length) * 0.6; if (b < 0 || s > bs) { b = i; bs = s; } });
        if (b >= 0) { out.push(b); used[b] = true; }
      });
      return out.sort(function (a, b) { return a - b; });
    });
  }
  // by hand: rules 'english phrase=foreign phrase|another' (align-more.js), the first of them that stands in the line; then a little word with no
  // word of its own (do, the, to, of) shows what the next one shows (you understand?: verstehen), at the end what the one before shows
  const LITTLE = /^(a|an|the|to|of|do|does|did|is|are|am|was|were|be|been|will|would|shall|has|have|had|on|at|in|for|by|it|there|as|us|you|me|up|out|any|get|got|with|too|i|he|she|we|they|i'll|i'd|i've|we'll|we've|he'll|she'll|you'll|that's|it's|there's|i'm|you're|he's|she's|we're|they're)$/;
  // other(word): what a word with no partner in the line shows (app.js wordFor: the course's own word for it), null: nothing
  function hints(en, words, means, rules, other) {
    const E = String(en).split(' '), K = E.map(clean), out = align(en, words, means).map(function (l) { return l.map(function (i) { return words[i]; }).join(' '); }), hand = E.map(function () { return false; });
    const line = ' ' + words.join(' ').toLowerCase() + ' ';
    (rules || []).forEach(function (r) {
      const p = r[0].split(' ');
      for (let k = 0; k + p.length <= K.length; k++) {
        if (!p.every(function (x, j) { return K[k + j] === x && !hand[k + j]; })) continue;
        const f = r[1].filter(function (x) { return line.indexOf(' ' + x.toLowerCase() + ' ') >= 0; })[0]; if (!f) return;
        const at = line.indexOf(' ' + f.toLowerCase() + ' '), said = words.join(' ').slice(at, at + f.length); p.forEach(function (x, j) { out[k + j] = said; hand[k + j] = true; });
      }
    });
    if (other) E.forEach(function (w, k) { if (!out[k] && !LITTLE.test(K[k])) out[k] = other(w) || other(w.split('-')[0].replace(/'.*$/, '')) || ''; });
    for (let k = E.length - 1; k >= 0; k--) if (!out[k] && LITTLE.test(K[k])) out[k] = out[k + 1] || '';
    for (let k = 1; k < E.length; k++) if (!out[k] && LITTLE.test(K[k])) out[k] = out[k - 1] || '';
    if (other) E.forEach(function (w, k) { if (!out[k]) out[k] = other(w) || ''; });
    return out;
  }
  function rules(text) { return String(text || '').split(';').map(function (x) { return x.trim(); }).filter(Boolean).map(function (x) { const i = x.indexOf('='); return [x.slice(0, i), x.slice(i + 1).split('|')]; }).sort(function (a, b) { return b[0].split(' ').length - a[0].split(' ').length; }); }
  const A = { align: align, stem: stem, clean: clean, hints: hints, rules: rules };
  if (typeof module !== 'undefined' && module.exports) module.exports = A; else root.KW_ALIGN = A;
})(typeof window !== 'undefined' ? window : this);
