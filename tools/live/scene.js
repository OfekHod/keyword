// The stage both the sentence cards (cards.js) and the talk (talk.js) are drawn on: a place, two people, a camera that breathes, light and dust.
const reduced = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
const CO = (window.KW_COURSE || {}).id || 'de', DATA = (window.KW_TALKS || {})[CO] || null, MORE = DATA && window.KW_SCENES || null;   // MORE: scenes with no talk of their own (scenes-es.js)
if (MORE) Object.assign(DATA.v, MORE.v);
const LIGHT = ['rgba(255,214,140,.07)', 'rgba(60,30,80,.14)'];
const REACT = { ask: 'listen', happy: 'happy', laugh: 'laugh', warm: 'warm', puzzled: 'listen', worried: 'worried', cheeky: 'laugh', aha: 'aha' };   // the other one's face, by the one who speaks
const COUNTER = { cafe: 1, market: 1, pharmacy: 1, store: 1, clinic: 1, office: 1, office2: 1, rastro: 1, airport: 1, hotel: 1, post: 1, sweets: 1, sale: 1 };   // the one on the right stands in front of it, the one on the left behind
const SEATS = { restaurant: [-26, 6], restaurant2: [-6, -6], home: [10, 10], evening: [10, 10], album: [6, 6], dinner: [-10, -10], carriage: [16, 16] };   // who sits is a little lower
const ITEMS = ['cup', 'cake', 'item', 'item2', 'item3', 'item4'];
const motes = Array.from({ length: 24 }, (_, i) => ({ x: (i * 197) % 780, y: (i * 331) % 900, r: 1.6 + (i % 5) * .8, v: 6 + (i % 7) * 2, f: i * 1.7 }));
const leaves = Array.from({ length: 7 }, (_, i) => ({ x: i * 125, y: i * 170, v: 46 + i * 5, f: i * 2.1, k: .7 + (i % 3) * .22 }));
// a place painted for a size: the last few are kept
const placed = {};
function placeOf(n, H, k) { const id = n + Math.round(H / 12) + '/' + k.toFixed(1); if (!placed[id]) { const q = Object.keys(placed); if (q.length > 3) delete placed[q[0]]; placed[id] = PLACES[n](H, k); } return placed[id]; }
function cast(D, H, fit, y) {
  const shop = !!COUNTER[D.place.split('-')[0]];
  return [[D.L, 212, shop ? .9 : .96, .4], [D.R, shop ? 590 : 582, shop ? 1 : .96, -.4]].map((p, i) => { const a = Actor(dressed(...p[0]), p[1], p[2] * fit, p[3]); a.front = shop && i === 1; a.y = y + (shop ? (i ? 22 : -14) : 0); const sit = SEATS[D.place.split('-')[0]]; if (sit) a.y += sit[i]; if ((HOLDS[D.place.split('-')[0]] || [])[i]) a.hold = i ? { R: CALL.R } : { L: CALL.L }; return a; });
}
function sceneNew(D, w, h, k, fit, y) {   // k: canvas pixels for a pixel
  const S = w / 780, H = h / S; const on = Object.assign({ cup: 0, cake: 0, item: 0, item2: 0, item3: 0, item4: 0, train: 0 }, D.set);
  return { D, S, H, w, h, place: placeOf(D.place, H, Math.min(2, S * k * 1.05)), people: cast(D, H, fit(H), y(H)), cam: { x: 0, y: 0, z: 1, vx: 0, vy: 0, vz: 0 }, to: { x: 0, y: 0, z: 1 }, st: Object.assign({ v: {} }, on), want: Object.assign({}, on), sparks: [] };
}
function sceneStep(g, dt, T) {
  g.people.forEach(a => a.step(dt, T));
  [['x', 11], ['y', 11], ['z', 9]].forEach(([k, st]) => { const v = 'v' + k; g.cam[v] += ((g.to[k] - g.cam[k]) * st - g.cam[v] * 2 * Math.sqrt(st) * .95) * dt; g.cam[k] += g.cam[v] * dt; });
  ITEMS.forEach(k => { const v = g.st.v; v[k] = v[k] || 0; v[k] += ((g.want[k] - g.st[k]) * 34 - v[k] * 8.6) * dt; g.st[k] += v[k] * dt; });
  if (g.want.train) { const d = 1 - g.st.train; g.st.train = d < .002 ? 1 : g.st.train + Math.min(.42, d * 1.5 + .004) * dt; } else g.st.train = 0;   // the train rolls in and brakes
  g.sparks = g.sparks.filter(p => (p.t += dt) < p.l); g.sparks.forEach(p => { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 60 * dt; p.vx *= 1 - dt * .8; });
}
function sceneDraw(c, g, t, k) {   // k: canvas pixels for a unit (780 across)
  const { place, people, cam, H } = g, m = reduced ? 0 : 1, P = { px: cam.x + Math.sin(t * .37) * 5 * m, py: cam.y + Math.sin(t * .29 + 1) * 3 * m }, light = place.light || LIGHT;
  c.setTransform(k, 0, 0, k, 0, 0); c.save(); c.translate(390, H * .42); c.scale(cam.z, cam.z); c.translate(-390, -H * .42);
  const who = a => { c.save(); if (place.clip) place.clip(c, people.indexOf(a), P); c.translate(a.x + P.px * (a.front ? 1.4 : 1), a.y + P.py); c.scale(a.scale, a.scale); drawPerson(c, a.name, a.s, t); c.restore(); };
  place.back(c, t, P, g.st); leaf(c, g, t, 0);
  people.filter(a => !a.front).forEach(who); place.front(c, t, P, g.st); people.filter(a => a.front).forEach(who); leaf(c, g, t, 1);
  c.save(); c.globalCompositeOperation = 'screen';
  motes.forEach(q => { const x = ((q.x + Math.sin(t * .3 + q.f) * 40 + t * q.v * .4) % 860) - 40, y = H - ((q.y + t * q.v) % (H + 40)), a = (.5 + .5 * Math.sin(t * 1.1 + q.f)) * .5; blob(c, x + P.px * 1.3, y, q.r * 3.2, `rgba(${place.dust},A)`, a); });
  g.sparks.forEach(p => { if (p.t < 0) return; const q = p.t / p.l, a = Math.sin(Math.min(1, q * 4) * Math.PI / 2) * (1 - q); c.fillStyle = `rgba(${p.c},${a})`; star(c, p.x + P.px, p.y, p.r * (1 - q * .4), t * 2 + p.x); blob(c, p.x + P.px, p.y, p.r * 3, `rgba(${p.c},A)`, a * .5); });
  c.restore(); c.restore();
  c.fillStyle = grad(c, 0, 0, 0, H, [light[0], 'rgba(0,0,0,0)', 'rgba(0,0,0,0)', light[1]]); c.fillRect(0, 0, 780, H);
}
function star(c, x, y, r, a) { c.beginPath(); for (let i = 0; i < 8; i++) { const q = a + i * Math.PI / 4, u = i % 2 ? r * .36 : r; c.lineTo(x + Math.cos(q) * u, y + Math.sin(q) * u); } c.closePath(); c.fill(); }
function leaf(c, g, t, near) { if (!g.place.leaves || reduced) return; leaves.forEach((q, i) => { if ((i % 5 === 0 ? 1 : 0) !== near) return; const y = ((q.y + t * q.v) % (g.H + 120)) - 60, x = ((q.x + t * 22 + Math.sin(t * 1.1 + q.f) * 46) % 900) - 60, k = q.k * (near ? 1.5 : 1); c.save(); c.translate(x + g.cam.x * (near ? 1.4 : .7), y); c.rotate(Math.sin(t * 1.4 + q.f) * 1.1 + q.f); c.scale(k * Math.cos(t * 2 + q.f), k); c.fillStyle = ['#f2a23e', '#e0703a', '#ffcf6b'][i % 3]; c.beginPath(); c.moveTo(0, -15); c.quadraticCurveTo(12, -4, 0, 15); c.quadraticCurveTo(-12, -4, 0, -15); c.fill(); c.restore(); }); }
function sparks(g, n, wide) { const col = g.D.place.startsWith('cafe') ? ['255,206,120', '255,160,110', '255,240,210'] : ['255,220,120', '150,215,255', '255,250,225'], z = g.H / 840; for (let i = 0; i < n; i++) g.sparks.push({ x: 390 + (Math.random() - .5) * wide, y: g.H * (.5 + Math.random() * .55), vx: (Math.random() - .5) * 90, vy: (-170 - Math.random() * 230) * z, r: 5 + Math.random() * 9, l: 1.1 + Math.random() * 1.1, t: -Math.random() * .25, c: col[i % 3] }); }
// a line's voice: how loud it is (the mouth opens), its sounds (the shapes), its strong words (the head nods)
const voiceOf = t => { const v = DATA && DATA.v[t]; return v ? { d: v[0], env: Array.from(v[1]).map(x => (x.charCodeAt(0) - 48) / 40), w: v[2] } : null; };
const speaks = (v, clock) => ({ clock, env: v.env, track: trackOf(v.w.map(w => [w[0], w[1], sound(w[2], CO)])), beats: v.w.filter(w => w[2].length > 2 || v.w.length < 4).map(w => ({ t: w[0] + .02, w: Math.min(1.2, .45 + w[2].length * .09) })) });
// the game's player (app.js): what it says now, and how far it is (a phone tells the time only now and then: counted on in between)
const L = window.KW_LIVE = { player: null, host: null, seen: 0, q: 1, talking: false }, srcText = {}, clean = document.createElement('a');
const urlOf = u => { clean.href = u; return clean.href.split('?')[0]; };
L.src = (url, text) => { srcText[urlOf(url)] = text; };   // app.js: this address says that text
const saysNow = () => { const p = L.player; return p && !p.paused && !p.ended ? srcText[urlOf(p.currentSrc || p.src)] || '' : ''; };
let ctWas = -1, ctAt = 0;
function clock() { const p = L.player, c = p.currentTime, n = performance.now(); if (c !== ctWas) { ctWas = c; ctAt = n; } return p.paused ? c : c + Math.min(.28, (n - ctAt) / 1000); }
// a text of the talks: its own recording, in the voice of the one who says it (app.js sentUrl)
L.file = text => DATA && DATA.v[text] ? 't-' + CO + '-' : '';
const dprOf = () => Math.min(2.5, window.devicePixelRatio || 1) * L.q;
let slow = 0; const slowly = dt => { slow += ((dt > .026 ? 1 : 0) - slow) * .02; if (slow > .6 && L.q > .55) { L.q *= .78; slow = 0; } };   // a slow phone gets fewer pixels, never fewer pictures
