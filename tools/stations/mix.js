// The mixed stations (the owner: about 30 words each, some of its goal and the others verbs, nouns and small words its sentences and its
// talk use; goal words and others take turns, similar ones far apart; no word in two stations): mix-<c>.txt, one line a station:
//   id: *goal word, other word, ... / the rest     the words in the order they come; before the /: what the train waits for (path.js FIRST)
// A course with no such file still has the stations of spine*.txt, which stays the source of every station's name and of content/.
// new-<c>.txt: the sentences and questions written for them, each a living scene:
//   @ station [| place | left | right]     (as its talk, where it has one)
//   S l|r act mood [set] | meaning | text        Q l|r act mood act mood | meaning | question | meaning | answer with its [gap]
//   S! or Q!: always asked at its station, beside its talk
//   {word}: a word the finder misses; {a>b}: it is b and not a; {a>}: not a
// node tools/stations/mix.js <c> [station ...]: every station with its words and the lines of its ride; -w: the words found in the new lines
const fs = require('fs'), path = require('path'), C = require('./content.js'), K = require('./talks.js'), FIX = require('./talks-words.js');
const file = n => { const f = path.join(__dirname, n); return fs.existsSync(f) ? fs.readFileSync(f, 'utf8').split(/\r?\n/) : null; }, memo = {}, once = (k, f) => memo[k] || (memo[k] = f()), FIRST = 12, RIDE = 10, OTHERS = 12, SMALL = 8;
// (the owner) the first station of a level where a game can start (and of B1 and B2) has 8 words: one round of Match meets them all, so Build is only
// ever about words met. The rest of its words are a station of their own right after it: { that station: the small one before it }
const FROM = { greetings: 'hello', 'call-back': 'phone', 'relatives-2': 'relatives', stranger: 'happened', debate: 'your-view' }, HALF = id => id in FROM || Object.values(FROM).includes(id);
const stations = c => once('st' + c, () => {
  const l = file('mix-' + c + '.txt'); if (!l) return null; const out = [], at = {}; let line = '';
  l.forEach(x => { if (!x.trim()) return; if (x[0] === '#') { const m = /^# ([AB]\d\.\d|Essentials)$/.exec(x.trim()); if (m) line = m[1]; return; }
    const k = x.indexOf(':'), id = x.slice(0, k).trim(), [a, b] = x.slice(k + 1).split(' / ').map(y => (y || '').split(',').map(z => z.trim()).filter(Boolean)), all = a.concat(b || []), er = t => { throw Error('mix-' + c + '.txt: ' + id + ': ' + t); };
    if (!C.LINE[id] || !line) er('no such station'); if (out.some(s => s.id === id)) er('twice'); if (Object.values(FROM).includes(id) ? all.length !== SMALL || b : a.length !== FIRST) er(a.length + ' first words');
    const ids = all.map(z => z.replace(/^\*/, '')); ids.forEach(w => { if (!C.BY[c][w]) er('no such word: ' + w); if (at[w]) er('also at ' + at[w] + ': ' + w); at[w] = id; });
    out.push({ id, line, i: out.length, ids, goal: all.filter(z => z[0] === '*').map(z => z.slice(1)) }); });
  const E = require('../../easy.js').of(c); C.SPINE.forEach(s => s[c].forEach(w => { if (!at[w] && !E[w]) throw Error('mix-' + c + '.txt: at no station: ' + w); })); return out;
});
const name = c => { const m = {}; Object.values(K.NAMES[c]).forEach(n => { m[n] = ''; }); return m; };
function found(c, text) {   // its words, the finder's mistakes put right
  const add = [], plain = text.replace(/\{([^}]*)\}/g, (m, x) => { add.push(x); return ''; }).trim(), m = Object.assign({}, FIX.two[c], (FIX.mix || {})[c]), ws = c === 'es' ? once('es', () => { C.spanish(); return C.spanish.tag; })(plain) : C.tag(c, plain.replace(/[[\]]/g, ''), name(c));
  ws.forEach(w => { const k = w.w.toLowerCase(); if (k in m) { w.id = m[k]; if (!w.id) w.own = true; } });
  let ids = C.idsOf(ws); add.forEach(x => { const [a, b] = x.includes('>') ? x.split('>') : ['', x]; if (a) { if (!ids.includes(a)) throw Error('{' + x + '} ' + text); ids = ids.filter(y => y !== a); } if (b) { if (!C.BY[c][b]) throw Error('{' + x + '} ' + text); if (!ids.includes(b)) ids.push(b); } });
  return { t: plain, ids, ws, no: ws.filter(w => !w.id && !w.art && !w.own && !/^[\d:.,]*$/.test(w.w) && !add.length).map(w => w.w) };
}
const fresh = c => once('new' + c, () => {
  const l = file('new-' + c + '.txt'); if (!l) return []; const out = [], TK = {}; K.of(c).forEach(s => { TK[s.id] = s; });
  const cast = x => { const [r, o] = x.split('/'); return [K.CAST[c][r], o || '']; };
  l.forEach((x, n) => { if (!x.trim() || x[0] === '#') return; const p = x.split('|').map(y => y.trim()), er = t => { throw Error('new-' + c + '.txt ' + (n + 1) + ': ' + t + ': ' + x); };
    if (x[0] === '@') { const id = p[0].slice(1).trim(), t = TK[id]; if (!C.LINE[id] || out.some(s => s.id === id) || (p.length !== 4 && !(t && p.length === 1))) er('station'); const [pl, L, R] = p.length === 4 ? p.slice(1) : [t.place, t.L, t.R]; out.push({ id, place: pl + '-' + c, L: cast(L), R: cast(R), who: [L[0], R[0]], cards: [], lines: [] }); return; }
    const s = out[out.length - 1], k = p[0].split(' '), must = k[0][1] === '!'; k[0] = k[0].replace('!', ''); const q = k[0] === 'Q'; if (!/^[SQ]$/.test(k[0]) || !/^[lr]$/.test(k[1]) || p.length !== (q ? 5 : 3) || k.length < (q ? 6 : 4)) er('parts'); if (q !== /\[/.test(p[4] || '')) er('gap');
    const w = k[1] === 'r' ? 1 : 0, f = found(c, p[2]), a = q ? found(c, p[4]) : null, i = s.cards.length; if ([f, a].some(y => y && y.t.replace(/[[\]]/g, '').split(/\s+/).length > 9)) er('long');
    s.cards.push(q ? { q: 1, t: f.t, en: p[1], ids: f.ids, a: a.t, aen: p[3], aids: a.ids, no: f.no.concat(a.no), ws: f.ws.concat(a.ws) } : { t: f.t, en: p[1], ids: f.ids, no: f.no, ws: f.ws }); if (must) s.cards[i].must = 1;
    s.lines.push({ p: i, w, t: f.t, en: p[1], a: k[2], m: k[3], s: q ? '' : k[4] || '' }); if (q) s.lines.push({ p: i, w: 1 - w, t: a.t.replace(/[[\]]/g, ''), en: p[3], a: k[4], m: k[5], s: k[6] || '' }); });
  return out;
});
// who says each of them: [[role, text]] for record.py; the same text by two people cannot be
const voices = c => { const h = {}, o = []; K.of(c).forEach(s => s.cards.forEach(x => [x, x.a].forEach(y => { if (y) h[y.t[c].text] = y.who; }))); fresh(c).forEach(s => s.lines.forEach(l => { const r = s.who[l.w]; if (h[l.t] && h[l.t] !== r) throw Error('said by two people: ' + l.t + ' (' + s.id + ')'); if (!h[l.t]) o.push([r, l.t, 0]); h[l.t] = r; })); return o; };
// which station each line is asked at, of all the course's lines [{ t, ids, own (its talk's station), st (the station it was written for), nw }]: a
// line at the station that brings its last word (one of them may be a word that comes after the first 12: a new word met in a sentence; one more in a
// long one, one more in one written for this station); the talk's own always; about ten a station, up to three more where fewer than 12 of its other words are said yet; the rest at none (''):
// they come later, as every sentence whose words are met
function ride(c, L) {
  const at = {}, out = new Map(), N = stations(c); N.forEach(s => s.ids.forEach((w, k) => { at[w] = [s.i, k]; })); const by = N.map(() => []); L.forEach(l => out.set(l, ''));
  L.forEach(l => { if (l.own) { const s = N.find(x => x.id === l.own); if (!s) throw Error('a talk at no station: ' + l.own); by[s.i].push(l); out.set(l, l.own); return; }
    if (l.must) { const s = N.find(x => x.id === l.st); if (s && l.ids.filter(w => at[w] && at[w][0] > s.i).length <= 2) { l.n = l.ids.length; (s.may = s.may || []).push(l); return; } }   // (written for it and always asked there: a small word or two of a later station may come in it, as in its talk)
    let i = -1, late = 0, n = 0; l.ids.forEach(w => { const p = at[w]; if (p && p[0] > i) { i = p[0]; } }); l.ids.forEach(w => { const p = at[w]; if (p && p[0] === i) { n++; if (p[1] >= FIRST) late++; } }); if (i >= 0 && (l.must && l.st === N[i].id || late <= (l.ids.length > 4) + (l.st === N[i].id) + 1)) { l.n = n; (N[i].may = N[i].may || []).push(l); } });
  N.forEach(s => { const own = by[s.i], may = (s.may || []).sort((a, b) => (b.st === s.id) - (a.st === s.id) || !!b.nw - !!a.nw || b.n - a.n), seen = {}; delete s.may; const goes = l => { own.push(l); out.set(l, s.id); l.ids.forEach(w => { seen[w] = (seen[w] || 0) + 1; }); }; own.forEach(l => l.ids.forEach(w => { seen[w] = 1; })); for (let k = may.length - 1; k >= 0; k--) if (may[k].must && may[k].st === s.id) goes(may.splice(k, 1)[0]);
    const want = Math.max(s.ids.length > SMALL ? RIDE : SMALL, own.length, own.filter(l => l.own).length + 2), other = () => s.ids.filter(w => seen[w] && !s.goal.includes(w)).length; while (may.length && (own.length < want || own.length < want + 3 && s.ids.length > SMALL && other() < OTHERS)) { const goal = s.goal, fresh1 = l => l.ids.reduce((a, w) => a + (at[w] && at[w][0] === s.i && !seen[w] ? goal.includes(w) ? .5 : 1.5 : 0), 0), qs = own.filter(l => l.q).length, late = l => l.ids.filter(w => at[w] && at[w][0] < s.i && at[w][1] >= FIRST).length, sc = l => fresh1(l) * 4 - late(l) * 2 + (l.st === s.id ? 2 : 0) + (l.nw ? 1 : 0) + (l.q ? (qs * 3 < own.length ? 3 : -2) : 0); let b = 0; may.forEach((l, k) => { if (sc(l) > sc(may[b])) b = k; }); goes(may.splice(b, 1)[0]); }
    // still under 12: change one of them for a line that says more
    const oth = L => { const h = new Set(L.flatMap(l => l.ids)); return s.ids.filter(w => h.has(w) && !s.goal.includes(w)).length; }; for (let n = oth(own), go = 1; n < OTHERS && go;) { go = 0; let best = n, x, y; own.forEach(a => { if (a.own || a.must) return; const rest = own.filter(l => l !== a); may.forEach(b => { if (a.q && !b.q && own.filter(l => l.q).length < 4) return; const m = oth(rest.concat(b)); if (m > best) { best = m; x = a; y = b; } }); }); if (x) { own[own.indexOf(x)] = y; may[may.indexOf(y)] = x; out.set(x, ''); out.set(y, s.id); n = best; go = 1; } } });
  return out;
}
// (the owner) what a station teaches in the end: without the super easy words (easy.js), in A1 basic words of later stations in their places (moves-<c>.txt).
// The lines of a ride are still picked from mix-<c>.txt's words (ride): they do not change. Never two alike in a row; the first word stays first
// (the owner) a station sorted anew (ANEW): about half of its words are its topic (its goal words, *), the other half what people say there anyway,
// a few of them near the topic (a chair in the café). Before: a third, and every word of the topic's group counted
const ANEW = { de: /^(Essentials|A1)/, he: /^(Essentials|A1)/, es: /^(Essentials|A1)/ }, anew = (c, s) => HALF(s.id) || !!ANEW[c] && ANEW[c].test(s.line), topic = (c, s) => w => s.goal.includes(w) || !(anew(c, s)) && require('./groups.js').onTopic(c, s.id, w);
// two words that should not stand side by side: both of the topic, or of one group; sorted anew: a topic word and one near it may
const alikes = (c, s) => { const G = require('./groups.js'), T = topic(c, s), A = anew(c, s); return (a, b) => { const k = G.group(c, a); return T(a) && T(b) || !!k && k === G.group(c, b) && !(A && T(a) !== T(b)); }; };
function final(c) {
  const fs = require('fs'), E = require('../../easy.js').of(c), mv = {}, gone = {}, f = require('path').join(__dirname, 'moves-' + c + '.txt'), L = stations(c);
  if (fs.existsSync(f)) fs.readFileSync(f, 'utf8').split(/\r?\n/).filter(x => x && x[0] !== '#').forEach(x => { const [id, w] = x.split(': '); mv[id] = w.split(',').map(y => y.trim()); mv[id].forEach(y => { if (gone[y] || !L.some(s => s.ids.includes(y)) || E[y]) throw Error('moves-' + c + '.txt: ' + y); gone[y] = 1; }); });
  return L.map(s => {
    const alike = alikes(c, s);
    const own = s.ids.filter(w => !E[w] && !gone[w]); if (own[0] !== s.ids[0]) { const g = own.find(w => s.goal.includes(w)); if (g) own.unshift(...own.splice(own.indexOf(g), 1)); }   // (its first word easy: another of its goal first)
    const add = mv[s.id] || [], all = own.slice(); add.forEach((w, i) => all.splice(Math.round((i + 1) * all.length / (add.length + 1)), 0, w));
    let best = null, tries = 0; const go = (out, left) => { if (best || tries++ > 20000) return; if (!left.length) { best = out; return; } left.forEach((w, i) => { if (!best && !(out.length && alike(out[out.length - 1], w))) go(out.concat(w), left.filter((x, j) => j !== i)); }); };
    go([all[0]], all.slice(1)); if (!best) {   // (no way without two alike side by side: as few as can be)
      const cost = a => a.reduce((n, w, i) => n + (i && alike(a[i - 1], w) ? 1 : 0), 0); best = all.slice(); for (let n = cost(best), go = 1; n && go;) { go = 0; for (let i = 1; i < best.length; i++) for (let j = i + 1; j < best.length; j++) { const b = best.slice(); [b[i], b[j]] = [b[j], b[i]]; const m = cost(b); if (m < n) { n = m; best = b; go = 1; } } }
    }
    return Object.assign({}, s, { ids: best, add });
  });
}
module.exports = { FIRST, SMALL, FROM, ANEW, anew, topic, alikes, stations, final, fresh, voices, ride, found };
if (require.main === module) {
  const [c, ...q] = process.argv.slice(2);
  if (q[0] === '-w') fresh(c).forEach(s => s.cards.forEach(x => { const d = x.ws.filter(w => w.id && C.LO[c](w.id) !== C.LO[c](w.w)).map(w => w.w + '→' + w.id).join(' '); if (d || x.no.length) console.log(s.id, '|', x.t, x.a || '', '|', d, x.no.length ? '   ??? ' + x.no.join(', ') : ''); }));
  else { const D = require('../../station-lines-' + c + '.js'); stations(c).filter(s => !q.length || q.includes(s.id)).forEach(s => { console.log('\n@ ' + s.line + ' ' + s.id + ' ' + s.goal.length + ' of ' + s.ids.length + ': ' + s.ids.map((w, i) => (i === FIRST ? '/ ' : '') + (s.goal.includes(w) ? '*' : '') + w).join(', ')); D.S.filter(x => x[3] === s.id).forEach(x => console.log('   ' + x[0])); D.Q.filter(x => x[7] === s.id).forEach(x => console.log('   ' + x[1] + ' > ' + x[4])); }); }
}
