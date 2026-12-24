// ==== B1 and B2: stronger feelings, and the gestures of a real talk
Object.assign(MOOD, {
  sad: { smile: .0, pout: .62, worry: 1, brow: .15, lid: .16, pitch: .13, roll: .08, lean: -.06 }, annoyed: { smile: .0, pout: .42, frown: 1.05, brow: -.55, lean: .16, pitch: .05 },
  shy: { smile: .6, joy: .16, worry: .55, brow: .3, pitch: .13, roll: .11, blush: 1, away: .22, shrug: .25 }, proud: { smile: 1, joy: .34, brow: .3, pitch: -.12, roll: -.05, lean: -.05 },
  shocked: { smile: .1, pout: .1, brow: 1.45, wide: 1.5, pitch: -.05, lean: -.14, gape: .34 }
});
FACE.blush = 60;
Object.assign(REACT, { sad: 'worried', annoyed: 'worried', shy: 'warm', proud: 'happy', shocked: 'shocked', calm: 'listen' });
Object.assign(DO, {
  shrug: { L: h(-214, 262, .35, 'offer', { u: .8 }), R: h(214, 262, .35, 'offer', { u: .8 }), more: { shrug: 1.25, roll: .07 } }, stop: { R: h(158, 186, .02, 'stop', { u: .74 }) },
  think: { R: h(58, 192, -.3, 'hold', { el: -1 }) },
  fist: { R: h(172, 156, .0, 'fist', { u: .74, pump: 1 }) }, palm: { R: h(64, -34, -.55, 'stop', { u: .98 }), more: { pitch: .10, lid: .55 } },
  paper: { R: h(190, 246, -.05, 'hold', { prop: 'paper', u: .82 }) }, keys: { R: h(186, 176, .1, 'hold', { prop: 'keys', u: .78 }) }
});
['think', 'stop', 'fist', 'palm', 'paper', 'keys'].forEach(k => { const f = DO[k].R; DO[k + '~'] = Object.assign({}, DO[k], { R: undefined, L: Object.assign({}, f, { x: -f.x }) }); });
// a phone at the ear, held all through the call (the outer hand; the other one talks): for each place, who holds one
const CALL = { L: h(-124, 44, .35, 'ear', { u: 1 }), R: h(124, 44, .35, 'ear', { u: 1 }) }, HOLDS = { phone: [1, 1], phone2: [0, 1] };
