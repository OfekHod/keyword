// The German and Hebrew sentences as living scenes: those of new-<c>.txt with the acting written there, and those of content/ (stage.txt: where,
// and who says each), whose acting comes from what they mean, in English, so both languages act alike. As stage.js does for Spanish.
// scenes(c): [{ id, station, place, L, R, who, lines: [{ p, w, t, en, a, m, s }] }]; card(c): a line's picture, by its text
// node tools/stations/scenes.js <c> [station ...]: every line with who says it and how, to read through
const fs = require('fs'), path = require('path'), C = require('./content.js'), K = require('./talks.js'), M = require('./mix.js');
const B = s => new RegExp('(^|[^a-z\'])(' + s + ')(?=$|[^a-z])', 'i'), by = (list, d) => t => { for (const [r, v] of list) if (r.test(t)) return v; return d; };
// the face
const BAD = B('hurts?|sick|fever|pain|sad|broken|unfortunately|no time|cold and|cough|wet|died?|flowers die|accident|illness|flu|pregnant\\?|losing|dirty|can\'t sleep|cannot find|cannot see|can\'t see|lamp is|emergency|ambulance|hail|suffers|war|murdered|disappointed|worry|ten minutes late|not well|not so good|not good|happened|isn\'t working|not working|not online|no network|traffic|high rent|difficult|hard at the beginning|always hard|lonely|bored|stress|stressful|foggy|thirsty|hungry');
const CROSS = B('too loud|angry|complaining|not allowed|must not|no way|lying|arguing|hate|selfish|stubborn|no stopping|against|disturbing|only adverts|not yours|noisy|no way|forbids|harmful|silly|careerist');
const SHOCK = B('careful|watch out|attention|gone|oh no|ouch|shark|snake|spider|wolf|million|whole cake|ninety|so tall|hundred times|terrible|fire');
const LAUGH = B('max|the cat|sock|in the wardrobe|in the shower|on your head|jokes?|funny|tears of laughter|just dancing|lottery|on the roof|eating the shampoo|giraffe|falafel|teapot|laugh|only soup|sleeps in every|upside down|tembel');
const PROUD = B('our team|my team|i did it|well done|passed|best subject|i\'m best|my first day|proud|good grade|twenty years old|can swim|we did it|lots of experience|a hundred percent');
const LOVE = B('love you|marry|married|getting married|flowers|happy birthday|congratulations|happiness|joy|baby|my family|granny|welcome|dear|smile|romantic|beautiful|wonderful|lovely|friend|thank');
const SHY = B('sorry|excuse me|don\'t know|no idea|forgot|maybe|shy|only a little|just a little|no money|remember this word|remember the word');
const CALM = B('quiet|sleep|asleep|calm|reads?|reading|library|slowly|evening|meditating|night|autumn|please confirm|please fill|please tick');
const mood = (t, n) => {
  const q = /\?$/.test(t), e = /!$/.test(t);
  if (q) return /marry me/i.test(t) ? 'shy' : BAD.test(t) && !/^(how|what)/i.test(t) || /what happened|where does it hurt/i.test(t) ? 'worried' : /^why|what does|which of|true\?|really|strange|crazy/i.test(t) ? 'puzzled' : 'ask';
  if (SHOCK.test(t) && e) return 'shocked'; if (CROSS.test(t)) return e ? 'annoyed' : 'calm'; if (/^no, /i.test(t) && !BAD.test(t)) return n % 2 ? 'cheeky' : 'warm'; if (PROUD.test(t)) return 'proud'; if (BAD.test(t)) return /sad|died?|war|murdered|disappointed|lonely|losing|suffers/i.test(t) ? 'sad' : 'worried';
  if (LAUGH.test(t)) return n % 2 ? 'cheeky' : 'laugh'; if (LOVE.test(t)) return e ? 'happy' : 'warm'; if (SHY.test(t)) return 'shy'; if (/i think|probably|hopefully|strange|wonder/i.test(t)) return 'puzzled'; if (CALM.test(t)) return 'calm';
  return e ? ['happy', 'laugh'][n % 2] : ['warm', 'happy', 'warm', 'cheeky', 'calm'][n % 5];
};
// the gesture
const NUM = 'two|three|four|six|seven|eight|nine|ten|eleven|twelve|\\w+teen|twenty|thirty|forty|fifty|sixty|seventy|eighty|ninety|hundred|thousand|million|kilo|first|last|once|twice|third|fifth';
const ACT = [
  [/^(hello|bye|goodbye|good (day|morning|evening|night)|see you|have a (nice|good)|welcome|thank you, (and )?(goodbye|see))/i, 'wave'], [B('i don\'t know|no idea|don\'t understand|cannot find|can\'t find|nobody|don\'t mind|maybe|probably|nothing|cannot see|can\'t see|nowhere|unfortunately|never mind'), 'shrug'],
  [B('careful|watch out|attention|one moment|just a (moment|minute|second)|no way|stop|not allowed|must not|enough|quiet|nobody may|don\'t forget|hurry up|are not allowed'), 'stop'], [B('my head|i forgot|forgot|tired|so stupid|how stupid|what a pity|fever|headache|stress|stressful|sleepy|oh no'), 'palm'],
  [B('left'), 'pointL'], [B('right here|to the right|then right|turn right|over there|there is the|exit|across the street|next to the park|straight ahead|this direction'), 'pointR'],
  [B('sky|sun|moon|stars|roof|rooftop|tower|cloud|plane|flying|rain|raining|snow|snowing|mountain|bird|top one|at the top|upstairs|third floor|stars|spring|weather|tree'), 'waveup'],
  [B('tickets?|passport|visa'), 'ticket'], [B('card|id card|licence'), 'card'], [B('euros?|shekels?|money|pay|pays|price|tip|cash|salary|loan|save|cost|costs|rent|cheap|expensive|bill'), 'money'], [B('my key|the key|a key'), 'keys'],
  [B('newspaper|magazine|letter|exam|paper|book|text|contract|form|calendar|diary|timetable|news|list|menu|recipe|dictionary|page|poem|report|photo|postcard|article|exercise|write|writes|word'), 'paper'],
  [B('five'), 'five'], [B('a little|a bit|only a|small|almost|short|just a|little'), 'few'], [B(NUM), 'count'],
  [B('winning|won|strong|team|well done|let\'s|come on|sport|train|did it|passed|quick|run|jogging|yes, definitely'), 'fist'], [B('i think|idea|remember|opinion|difficult|important|question|difference|know if|which'), 'think'],
  [/^(yes, )?(i|my|i'm|we|our|me)\b/i, 'chest'], [/^no[, .]/i, 'no']];
const QACT = [[/^(where|who)/i, 'both'], [/^(how (much|many|long|often|old|far)|what time|when)/i, 'think'], [/^why/i, 'shrug'], [/^(do|are|can|would|shall|may|is|did|will)/i, 'offer'], [/^what/i, 'point']], ALT = ['both', 'offer', 'chest', 'offer', 'both', 'point'];
// who may say it: nobody says their own name as another's, nor what only a man or a woman says
const NAME = { de: { A: 'Mias?', B: 'Toms?', C: 'Lenas?', D: 'Daniels?' }, he: { A: '[ולשמבה]?נועה', B: '[ולשמבה]?מאיה', C: '[ולשמבה]?תמר', D: '[ולשמבה]?שירה' } };
const SAID = c => Object.fromEntries(Object.entries(NAME[c]).map(([r, n]) => [r, new RegExp('(^|[^A-Za-zäöüßא-ת])(' + n + ')(?=$|[^A-Za-zäöüßא-ת])')]));
const SELF = { de: [[/Ich (heiße|bin) Mia|bin Mia\.|heiße Mia/, 'A'], [/Ich (heiße|bin) Tom|heiße Tom/, 'B'], [/Mein Name ist Lena/, 'C'], [/ich heiße Daniel|Name ist Daniel/i, 'D'], [/schwanger|Ehefrau\b.*\bbin|rotes Kleid|Strumpfhose/, 'AC'], [/Ich bin (Polizist|Arzt|Student|Rentner)|war Beamter|meine Krawatte|meinen Anzug|Ich bin sein Ehemann/, 'BD']], he: [] };
// Spanish: its own stage (stage.js: lines-es.txt, stage-es.txt), and new-es.txt; z: B1 1, B2 2 (how fast they speak, record.py)
const spanish = () => {
  const ROLE = Object.fromEntries(Object.entries(K.CAST.es).map(([k, v]) => [v, k])), z = id => /^B2/.test(C.LINE[id].line) ? 2 : /^B1/.test(C.LINE[id].line) ? 1 : 0, had = {}, out = [];
  K.of('es').forEach(s => s.cards.forEach(x => { had[x.t.es.text] = 1; }));
  require('./stage.js').scenes().forEach(s => { let was = -1; const lines = s.lines.map(l => { const o = Object.assign({}, l); if (l.p !== was) { was = l.p; o.src = s.cards[l.p]; } return o; }), no = new Set(lines.filter(l => l.src && had[l.t]).map(l => l.p)); lines.forEach(l => { had[l.t] = 1; });
    out.push({ id: s.id, station: s.id.replace(/-x$/, ''), place: s.place, L: s.L, R: s.R, z: s.z, who: [ROLE[s.L[0]], ROLE[s.R[0]]], lines: lines.filter(l => !no.has(l.p)) }); });
  M.fresh('es').forEach(s => out.push({ id: s.id + '-n', station: s.id, place: s.place, L: s.L, R: s.R, who: s.who, z: z(s.id), nw: 1, lines: s.lines.map(l => { const o = Object.assign({}, l); if (!o.s) delete o.s; return o; }) }));
  return out;
};
const scenes = c => scenes['m' + c] || (scenes['m' + c] = (() => {
  if (c === 'es') return spanish(); const h = {}, out = [], N = SAID(c), had = {}, FEM = /[AC]/; K.of(c).forEach(s => s.cards.forEach(x => [x, x.a].forEach(y => { if (y) { h[y.t[c].text] = y.who; had[y.t[c].text] = 1; } })));
  M.fresh(c).forEach(s => { out.push({ id: s.id + '-x', station: s.id, place: s.place, L: s.L, R: s.R, who: s.who, nw: 1, lines: s.lines.map(l => { if (h[l.t] && h[l.t] !== s.who[l.w]) throw Error('new: said by two: ' + l.t); h[l.t] = s.who[l.w]; const o = Object.assign({}, l); if (!o.s) delete o.s; return o; }) }); s.cards.forEach(x => { had[x.t] = 1; }); });
  const at = {}; fs.readFileSync(path.join(__dirname, 'stage.txt'), 'utf8').split(/\r?\n/).forEach(l => { if (!l.trim() || l[0] === '#') return; const p = l.split('|').map(x => x.trim()); at[p[0]] = p; });
  C.SPINE.filter(s => s[c].length && C.files().includes(s.id)).forEach((s, si) => {
    const g = at[s.id]; if (!g) throw Error('stage.txt: no place for ' + s.id); const x = C.of(s.id, c), cards = x.sent.map(l => ({ i: l.i, t: l.t, en: l.en, o: l })).concat(x.qa.map(l => ({ i: l.i, q: 1, t: l.q, en: l.qen, a: l.a.replace(/[[\]]/g, ''), aen: l.aen, o: { q: 1, t: l.q, en: l.qen, ids: l.qids, a: l.a, aen: l.aen, aids: l.aids } }))).filter(l => !had[l.t]).sort((a, b) => a.i - b.i); cards.forEach(l => { had[l.t] = 1; });
    // what is wrong with this person saying this to that one
    const no = (t, r, o, own) => { let v = 0; const self = (SELF[c].find(y => y[0].test(t)) || [])[1]; if (self) v += self.includes(r) ? -1 : 9; else if (N[r].test(t)) v += 9; if (N[o].test(t) && !self) v += /!$/.test(t) || own ? 0 : 2; if (h[t] && h[t] !== r) v += 9; return v; };
    const cost = (l, w, P) => no(l.t, P[w], P[1 - w]) + (l.q ? no(l.a, P[1 - w], P[w]) : 0), PAIRS = []; 'ABCD'.split('').forEach(a => 'ABCD'.split('').forEach(b => { if (a !== b && (c === 'he' || FEM.test(a) !== FEM.test(b) || g[2])) PAIRS.push([a, b]); }));
    let left = cards, round = 0; while (left.length) { let best = null; PAIRS.forEach((z, k) => { const P = PAIRS[(k + si * 3) % PAIRS.length]; let v = 0; const put = left.map((l, n) => { const says = g[3] && g[3][l.i], alt = n % 2, c0 = cost(l, 0, P), c1 = cost(l, 1, P); let w = says ? (says === 'r' ? 1 : 0) : Math.min(c0, c1) >= Math.max(c0, c1) ? alt : c0 < c1 ? 0 : 1; const q = w ? c1 : c0; v += Math.min(q, 9); return q >= 9 ? -1 : w; }); if (!best || v < best.v) best = { v, P, put }; });
      if (best.put.every(w => w < 0)) { if (g[3]) { g[3] = ''; continue; } throw Error(c + ' ' + s.id + ': nobody can say ' + left.map(l => l.t).join(' | ')); }
      const P = best.P, sc = { id: s.id + ['-y', '-z', '-w', '-v'][round], station: s.id, place: g[1] + '-' + c, L: [K.CAST[c][P[0]], g[2] || ''], R: [K.CAST[c][P[1]], ''], who: P, lines: [] }, was = ['', '']; let n = s.id.length, p = 0;
      const say = (w, t, en, src) => { n++; const phone = g[1] === 'phone'; let a = /\?$/.test(en) ? by(QACT, 'offer')(en) : by(ACT, '')(en) || ALT[n % 6]; if (a === was[w]) a = ALT.find((y, i) => ALT[(i + n) % 6] !== a && y !== a); if (phone && ['both', 'shrug'].includes(a)) a = 'offer'; was[w] = a; const o = { p, w, t, en, a, m: mood(en, n) }; if (src) o.src = src;
        if (/^(home|restaurant2)$/.test(g[1]) && B('coffee|tea|breakfast').test(en)) o.s = 'cup'; if (g[1] === 'cafe' && B('cakes?|biscuit').test(en)) o.s = 'cake'; else if (g[1] === 'cafe' && B('coffee|tea').test(en)) o.s = 'cup'; if (g[1] === 'platform' && B('train').test(en)) o.s = 'train'; h[t] = P[w]; sc.lines.push(o); };
      left.forEach((l, k) => { const w = best.put[k]; if (w < 0) return; l.done = 1; say(w, l.t, l.en, l.o); if (l.q) say(1 - w, l.a, l.aen); p++; }); left = left.filter(l => !l.done); out.push(sc); round++; if (round > 3 && left.length) throw Error(c + ' ' + s.id + ' ' + left[0].t); }
  });
  return out;
})());
const voices = c => { const h = {}, o = []; K.of(c).forEach(s => s.cards.forEach(x => [x, x.a].forEach(y => { if (y) h[y.t[c].text] = y.who; }))); scenes(c).forEach(s => s.lines.forEach(l => { const r = s.who[l.w]; if (h[l.t] && h[l.t] !== r) throw Error('said by two people: ' + l.t); if (!h[l.t]) o.push([r, l.t, s.z || 0]); h[l.t] = r; })); return o; };
// a course of mixed stations (mix-<c>.txt): its lines, each at the station that asks it (mix.js ride), with its scene's picture
function lines(c) {
  const TK = K.cards(c, (c, t, names) => { const m = {}; Object.values(names).forEach(n => { m[n] = ''; }); return C.tag(c, t, m); }), S = TK.S.map(x => ({ t: x[0], en: x[1], ids: x[2], own: x[3], pic: x[4] })), Q = TK.Q.map(x => ({ q: 1, lvl: x[0], t: x[1], en: x[2], qids: x[3], a: x[4], aen: x[5], aids: x[6], own: x[7], pic: x[8] })), L = S.concat(Q), src = {};
  M.fresh(c).forEach(s => s.cards.forEach(x => { src[x.t] = x; }));
  scenes(c).forEach(s => { let was = -1; s.lines.forEach(l => { if (l.p === was) return; was = l.p; const x = l.src || src[l.t], o = { t: x.t, en: x.en, st: s.station, nw: s.nw, pic: 't-' + c + '-' + s.id + '-' + l.p }; if (x.q) Object.assign(o, { q: 1, lvl: (c === 'es' ? /^A1/ : /^.1/).test(C.LINE[s.station].line) ? 1 : 2, qids: x.ids, a: x.a, aen: x.aen, aids: x.aids }); else o.ids = x.ids; if (x.must) o.must = 1; L.push(o); }); });
  L.forEach(l => { if (l.q) l.ids = l.qids.concat(l.aids.filter(w => !l.qids.includes(w))); }); const at = M.ride(c, L); L.forEach(l => { l.at = at.get(l); }); return L;
}
module.exports = { scenes, lines, voices };
if (require.main === module) { const [c, ...q] = process.argv.slice(2); scenes(c).filter(s => !q.length || q.includes(s.station)).forEach(s => { console.log('@ ' + s.id + ' ' + s.place + ' ' + s.L.join('/') + ' ' + s.R.join('/')); s.lines.forEach(l => console.log((l.w ? ' R ' : ' L ') + l.a + ' ' + l.m + (l.s ? ' ' + l.s : '') + ' | ' + l.t + ' | ' + l.en)); }); console.log(scenes(c).length + ' scenes, ' + voices(c).length + ' texts to say'); }
