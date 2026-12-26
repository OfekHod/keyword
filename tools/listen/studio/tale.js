// ==== the script as times: who feels, looks and does what, when; the shots, the camera, the small effects
Object.assign(POSE, {   // more of what hands do; those named in stage.js OVERH move by themselves
  stir: { R: P0(70, 300, -.3, 'nip'), L: P0(-70, 300, -.3, 'nip') }, wipeT: out(120, 300, -.1, 'flat', { u: .9 }), type: one(58, 316, .1, 'hug'), clap: one(30, 236, .15, 'flat'), cheer: out(196, 70, .0, 'fist', { u: .95 }), rock: { L: P0(70, 300, .15, 'hug'), R: P0(-70, 322, .15, 'hug') }, shakeH: out(214, 272, .05, 'grip', { u: .9 }), up: out(206, 96, .04, 'wide', { u: .92 }), ear1: out(116, 78, -.28, 'pinch', { u: .3 }), pray: one(18, 236, -.15, 'flat'), head: one(74, -34, -.25, 'cover', { u: .62 }), hair: out(112, 6, -.5, 'flat', { u: .4 }), belly: one(56, 372, .1, 'chest'), carry: out(118, 330, -.1, 'offer', { u: .9 }), wheel: out(118, 318, -.2, 'grip', { u: .9 }), pointy: out(222, 196, .0, 'point', { u: .94 }), low: out(196, 372, .1, 'offer', { u: .9 }), drinkup: one(56, 128, -.2, 'grip', { u: .66 }), forkup: one(62, 132, -.2, 'nip', { u: .66 }), phoneEar: out(112, 66, -.2, 'hold', { u: .3 }), push: out(196, 240, .0, 'stop', { u: .9 }), tieit: one(22, 214, -.2, 'nip', { u: .7 }), kissit: one(24, 118, -.3, 'flat', { u: .6 })
});
Object.assign(FEEL, { tearful: { smile: -.8, worry: 1.5, brow: .5, slant: 1, lid: .1, wet: .9, quiver: .5, pitch: .08, roll: .05, shrug: -.4, blush: .6, tears: .2 }, panic: { smile: -.6, worry: 1.5, brow: 1.1, wide: 1.9, gasp: .5, shrug: 1.5, burn: .3, lean: -.05 }, angry: { smile: -.8, press: .6, frown: 1.6, brow: -.6, slant: -1, burn: .55, shrug: 1.1, pitch: .06, lean: .12 }, happy: FEEL.bright, shy: FEEL.shyjoy, tired: FEEL.worn, worried: FEEL.uneasy, wink: FEEL.cheeky, bored: { smile: -.35, lid: .45, brow: -.1, roll: .08, pitch: .05, shrug: -.5 }, evil: { smile: 1, joy: .2, frown: 1, brow: -.35, slant: -.8, lid: .15, pitch: .1 } });
const LANG = TALE.lang, VOICE = TALE.voice, END = VOICE.end, CALM = matchMedia('(prefers-reduced-motion: reduce)').matches, stage = document.querySelector('#stage');
if (TALE.js) eval(TALE.js);   // a story's own people, pictures and effects (stories/<id>.js), in here with everything they need
const PACE = LANG === 'he' ? .9 : undefined;
const en = (t, a, b, i, o) => clamp((t - a) / (i || .15)) * clamp((b - t) / (o || .25)), ez = (t, a, b, i, o) => smooth(en(t, a, b, i, o));
const keyed = K => { K.forEach((k, i) => k.n = i); K.sort((a, b) => a[0] - b[0] || a.n - b.n); return t => { let r = K[0]; for (const k of K) { if (k[0] <= t) r = k; else break; } return r; }; };
const COUNT = { cafe: 1, market: 1, pharmacy: 1, store: 1, clinic: 1, office: 1, office2: 1, rastro: 1, airport: 1, hotel: 1, post: 1, sweets: 1, sale: 1 };
const BAD = [];   // what is misspelt in a script: said all at once
const D = {}, SHOTS = TALE.shots.map((s, i) => ({ t: s.t, i, tint: s.tint, table: s.table, set: s.set || {}, place: PLACES[s.place + '-' + LANG] ? s.place + '-' + LANG : s.place, act: s.act, cam: [[-999, s.cam ? s.cam[0] : 'all', s.cam ? s.cam[1] : 1, 0, s.cam && s.cam[2] || 0]], move: {}, sets: [], put: [] })), FXS = [], THINK = [], CHAT = [];
SHOTS.forEach(s => { if (!PLACES[s.place]) { BAD.push('no place ' + s.place); s.place = PLACES['evening-' + LANG] ? 'evening-' + LANG : 'evening'; } }); SHOTS.forEach((s, i) => { if (i && s.t <= SHOTS[i - 1].t) BAD.push('place ' + (i + 1) + ', ' + s.place + ', comes before the one ahead of it (@+… counts from the end of the last line)'); }); const shotAt = t => { let r = SHOTS[0]; for (const s of SHOTS) if (s.t <= t) r = s; else break; return r; };
Object.keys(TALE.cast).forEach(k => { const c = TALE.cast[k]; if (!c.look) return; const [who, o] = c.look.split('/'); D[k] = { key: k, look: PEOPLE[c.look] ? c.look : dressed(who, o), mood: [[-9, 'glad']], see: [], L: [[-9, 'rest']], R: [[-9, 'rest']], PL: [[-9, '']], PR: [[-9, '']], acts: [], as: [[-9, null]], lines: VOICE.lines.filter(l => l.who === k) }; if (!PEOPLE[D[k].look]) throw Error('no person ' + c.look); });
const secs = (x, d) => { const [a, b] = x.split('/'); return [a, b ? +b : d]; };
TALE.cues.forEach(q => {
  const t = q.t, [a, ...r] = q.p, d = D[a], sh = shotAt(t + .001), bad = m => { throw Error(TALE.id + ' row ' + q.row + ': ' + m); }, all = f => { try { f(); } catch (e) { BAD.push(e.message); } };
  all(() => { if (d) r.forEach(x => all(() => {
    let m; if ((m = x.match(/^>(\S+)$/))) return void d.see.push([t, ...secs(m[1], 0)]);
    if ((m = x.match(/^([LRB]):(\w+)(?:\/([\d.]+))?$/))) { const [, s, n, h] = m; if (!POSE[n]) bad('no pose ' + n); (s === 'B' ? ['L', 'R'] : [s]).forEach(z => { if (!POSE[n][z] && n !== 'rest') bad('pose ' + n + ' has no ' + z); d[z].push([t, n]); if (h) d[z].push([t + +h, 'rest', t]); }); return; }
    if ((m = x.match(/^([LR])=(\S+)$/))) { if (m[2] !== '-' && !THING[m[2]] && m[2] !== 'flowers' && !OWN[m[2]]) bad('no thing ' + m[2]); return void d['P' + m[1]].push([t, m[2] === '-' ? '' : m[2]]); }
    if ((m = x.match(/^!(\w+)(?:\/([\d.]+))?$/))) { return void d.acts.push([t, t + (+m[2] || 1), m[1]]); }
    if ((m = x.match(/^go:(-?\d+)(?:,(-?\d+))?(?:,([\d.]+))?(?:\/([\d.]+))?(!)?$/))) return void (sh.move[a] = sh.move[a] || []).push([t, +(m[4] || .9), +m[1], m[2] == null ? null : +m[2], m[3] == null ? null : +m[3], m[5] ? 0 : 1]);
    if ((m = x.match(/^(in|out):([LRBD])(?:\/([\d.]+))?$/))) return void (sh.move[a] = sh.move[a] || []).push([t, +(m[3] || .9), m[1], m[2]]);
    if ((m = x.match(/^as:(\S+)$/))) { const [w, o] = m[1].split('/'), k = m[1] === '-' ? null : w === '' ? dressed(D[a].look.split('/')[0], o) : dressed(w, o); return void d.as.push([t, k]); }
    const [n, s] = secs(x, .25); if (!FEEL[n]) bad('what is ' + x); d.mood.push([t, n, s]);
  }));
  else if (a === 'cam') sh.cam.push([t, r[0], +(r[1] || 1), +(r[2] || .8), +(r[3] || 0)]);
  else if (a === 'set') sh.sets.push([t, r[0], +r[1], +(r[2] || .5)]);
  else if (a === 'put') { const [x, y, z] = r[2].split(',').map(Number); if (!THING[r[1]] && !PIC[r[1]] && r[1] !== 'flowers' && r[1] !== 'cat') bad('no thing ' + r[1]); sh.put.push({ id: r[0], what: r[1], t, x, y, z: z || 1, back: r.includes('back'), soft: r.includes('soft'), K: [], end: 1e9 }); }
  else if (a === 'move' || a === 'del') { const p = sh.put.filter(p => p.id === r[0]).pop(); if (!p) bad('nothing is called ' + r[0]); if (a === 'del') p.end = r.includes('soft') ? t + .3 : t;   /* (soft: behind what takes its place) */ else { const [to, s] = secs(r[1], .6), [x, y, z] = to.split(',').map(Number), arc = (r.find(x => /^arc/.test(x)) || 'arc0').slice(3), sp = (r.find(x => /^spin/.test(x)) || 'spin0').slice(4); p.K.push([t, s, x, y, z, +arc || 0, +sp || 0]); } }
  else if (a === 'fx') FXS.push([t, r[0], r.slice(1), sh.i, q.row]);
  else if (a === 'think') { if (!D[r[0]]) bad('who thinks?'); if (!PIC[r[1]]) bad('no picture ' + r[1]); THINK.push([t, t + +(r[2] || 1.8), r[0], r[1], sh.i]); }
  else if (a === 'chat') { const g = q.p.map(x => x.match(/^(\w\w)="?([^"]*)"?$/)).find(m => m && m[1] === LANG); if (!g) bad('no text'); CHAT.push([t, t + +(r[1] || 2.4), r[0], g[2], sh.i]); }
  else bad('what is ' + a); });
});
Object.values(D).forEach(d => { d.see.sort((a, b) => a[0] - b[0]);
  // (a hand that goes back to rest by itself does so only if nothing else has been asked of it meanwhile)
  // in a new place hands are free again, unless they are given something to do there at once
  ['L', 'R', 'PL', 'PR'].forEach(z => SHOTS.forEach(s => { if (s.i && !s.set.keep && !d[z].some(k => !k[2] && k[0] > s.t - .06 && k[0] < s.t + .7)) d[z].unshift([s.t, z.length > 1 ? '' : 'rest']); }));
  ['L', 'R'].forEach(s => { d[s].sort((a, b) => a[0] - b[0]); d[s] = d[s].filter((k, i, A) => !k[2] || !A.some(q => !q[2] && q[0] > k[2] && q[0] <= k[0])); });
  // a line with no gesture of its own gets a small one, so that nobody talks with hanging arms
  const G = [['R', 'offer'], ['L', 'offer'], ['R', 'chest'], ['L', 'offer'], ['R', 'palm'], ['L', 'chest']]; d.lines.forEach((l, i) => { if (l.b - l.a < 1.1 || [...d.L, ...d.R].some(k => k[0] > l.a - .5 && k[0] < l.b)) return; const [s, n] = G[(i * 5 + d.key.length + l.w.length) % G.length], o = s === 'R' ? 'L' : 'R', side = d[s].filter(k => k[0] < l.a).pop()[1] === 'rest' ? s : d[o].filter(k => k[0] < l.a).pop()[1] === 'rest' ? o : null; if (!side) return; const w = l.w[Math.min(l.w.length - 1, l.w.length > 4 ? 1 : 0)][0]; d[side].push([w - .2, n], [Math.min(l.b + .1, w + 1.7), 'rest']); });
  d.feel = feelings(d.mood); d.l = keyed(d.L); d.r = keyed(d.R); d.pl = keyed(d.PL); d.pr = keyed(d.PR); d.asAt = keyed(d.as); });
SHOTS.forEach(s => { s.cam.sort((a, b) => a[0] - b[0]); Object.values(s.move).forEach(M => M.sort((a, b) => a[0] - b[0])); });
// ---- where somebody stands at a moment of a shot: [x, y, size, how much they are walking]
function posAt(s, k, t) {
  const b = s.act.find(q => q.who === k); if (!b) return null; let [x, y, z] = [b.x, b.y, b.z], w = 0; const M = s.move[k] || [], OFF = { L: [-260, 0], R: [1040, 0], B: [0, 900], D: [0, 900] };
  const first = M.find(m => m[2] === 'in'); if (first && t < first[0]) { const o = OFF[first[3]]; return [o[0] || x, y + o[1], z, 0]; }
  for (const m of M) { if (m[0] > t) break; const q = clamp((t - m[0]) / m[1]), e = smooth(q); if (m[2] === 'in' || m[2] === 'out') { const o = OFF[m[3]], f = [o[0] || x, y + o[1]], g = m[2] === 'in' ? 1 - Math.pow(1 - q, 2.4) : q * q, v = m[2] === 'in' ? 1 - g : g; x = lerp(x, f[0], v); y = lerp(y, f[1], v); if (q < 1 && !o[1]) w = Math.sin(q * Math.PI) * .9 + .1; } else { const X = lerp(x, m[2], e), Y = m[3] == null ? y : lerp(y, m[3], e), Z = m[4] == null ? z : lerp(z, m[4], e); if (q < 1 && m[5]) w = Math.sin(q * Math.PI); x = X; y = Y; z = Z; } }
  return [x, y, z, w];
}
// ---- the camera: what it looks at, how near. A move that comes before the last one has ended goes on from where the camera is
const camTo = (s, k, t) => { if (k[1] === 'all') return [390, 24 + k[4], k[2]]; const p = posAt(s, k[1], Math.max(t, k[0])); if (p) return [p[0], p[1] + 14 + k[4], k[2]]; const q = k[1].split(',').map(Number); if (q.some(Number.isNaN)) throw Error('camera: ' + k[1]); return [q[0], (q[1] || 0) + k[4], k[2]]; };
function camAt(s, t, i = s.cam.length - 1) { const K = s.cam; while (i > 0 && K[i][0] > t) i--; if (!i) return camTo(s, K[0], t); const b = K[i], a = camAt(s, Math.min(t, b[0]), i - 1), q = smooth(clamp((t - b[0]) / (b[3] || .001))), z = camTo(s, b, t); return a.map((v, j) => lerp(v, z[j], q)); }
// ---- the pictures: each beside the one who speaks, else by turns
const SIDE = { R: 630, L: 150, M: 390 }, CARD = {}; TALE.cards.forEach(([a, side, say, eng]) => { CARD[a] = { side, say, eng: eng.replace(/[.,:;!?…]+$/, '') }; }); let turn = 0;
const SHOWN = VOICE.pics.map(([at, id, l]) => { if (!PIC[id]) { BAD.push('no picture ' + id); id = 'phone'; } const L_ = VOICE.lines.find(x => x.id === l), s = shotAt(at), p = posAt(s, L_.who, at), c = CARD[at], z = s.act.length > 1 && p ? camAt(s, at) : 0, x = z ? 390 + (p[0] - z[0]) * z[2] : 390; const side = c.side || (x < 330 ? 'L' : x > 450 ? 'R' : ['R', 'L'][turn++ % 2]); return { at, id, side, to: at + 1.75 }; });
const popAt = (p, t) => { const a = t - p.at + .04, z = p.to - t; if (a <= 0 || z <= 0) return 0; const s = 1 - Math.exp(-a * 8.4) * (Math.cos(a * 15.5) + .34 * Math.sin(a * 15.5)); const q = clamp(z / .28); return s * (q < 1 ? q * q * (2.6 - 1.6 * q) : 1); };

