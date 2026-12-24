// The living parts of a drawing (tools/stations/live.mjs, alive.js): lv(kind, svg, x, y, more) marks a part and the point it moves about.
// Only while L.on: a picture drawn the usual way is the same as ever, to the letter.
const L = { on: 0 };
L.lv = (kind, s, x = 0, y = 0, more) => L.on && s ? `<g data-lv="${kind}" data-p="${x},${y}"${more ? ` data-o='${JSON.stringify(more)}'` : ''}>${s}</g>` : s;
// An empty hand held too near the body gives a stub of an arm beside the other one (the owner): tools/pics/hands.json says where such a hand goes instead,
// { picture: { "<which person><L|R>": "x,y>x,y" } } (from > to; not used if the drawing says another place by now). A hand that holds or touches something is not in it.
let H = {}; try { H = require('./hands.json'); } catch (e) { }
L.n = 0; L.pic = '';
L.start = k => { L.n = 0; L.pic = k; };
L.hand = (i, side, p) => { const t = H[L.pic] && H[L.pic][i + side], m = t && t.split('>'); return m && m[0] === p.join() ? m[1].split(',').map(Number) : p; };
module.exports = L;
