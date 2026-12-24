// The station card's picture in layers (alive.js moves them): pics/live/<id>.webp (the background on top, its living parts under it) and
// <id>.json (where each part sits, what it is, the point it moves about). From the same drawing as pics/st/s-<id>-0.webp, its parts marked by tools/pics/lv.js.
// A story's picture, for the hall's windows, smaller: <id>-s1, <id>-s2.
// node tools/stations/live.mjs <id ...|id-s1|platform|--all|--hall> [--out folder] [--port 9400]
import fs from 'fs'; import path from 'path'; import os from 'os'; import { spawn } from 'child_process'; import { createRequire } from 'module';
const R = createRequire(import.meta.url), C = R('./content.js'), { PIC, K, svg } = R('../pics/own.js'), LV = R('../pics/lv.js');
const A = process.argv.slice(2), opt = n => { const i = A.indexOf('--' + n); return i < 0 ? '' : A.splice(i, 2)[1]; };
const port = +(opt('port') || 9400 + process.pid % 400), root = path.join(import.meta.dirname, '../..'), OUT = opt('out') || path.join(root, 'pics/live'); fs.mkdirSync(OUT, { recursive: true });
LV.on = 1;
const jobs = (A[0] === '--all' ? C.files().concat('platform') : A[0] === '--hall' ? C.files().flatMap(id => [id + '-s1', id + '-s2']) : A).map(id => { if (id === 'platform') { PIC.platform = R('../pics/platform.js')(K); return [id, svg('platform')]; } const m = C.LINE[id] ? null : /^(.+)-(s\d+)$/.exec(id), st = m ? m[1] : id, c = C.LINE[st].de.length ? 'de' : 'he', n = 's-' + st + '-' + (m ? m[2] : 0); PIC[n] = C.of(st, c, K).pics[n]; return [id, svg(n), m ? .8 : 1.4]; });
const EDGE = process.env.CHROME || ['C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Google/Chrome/Application/chrome.exe'].find(f => fs.existsSync(f)), dir = fs.mkdtempSync(path.join(os.tmpdir(), 'kwlive'));
const br = spawn(EDGE, ['--headless=new', '--remote-debugging-port=' + port, '--user-data-dir=' + dir, 'about:blank'], { stdio: 'ignore' });
let t; for (let i = 0; i < 60 && !t; i++) { await new Promise(r => setTimeout(r, 300)); t = await fetch(`http://127.0.0.1:${port}/json/new?about:blank`, { method: 'PUT' }).then(r => r.json()).catch(() => 0); }
const ws = new WebSocket(t.webSocketDebuggerUrl); await new Promise(r => ws.onopen = r); let k = 0; const cb = {}; ws.onmessage = m => { const d = JSON.parse(m.data); if (d.id) cb[d.id](d.result || d); };
const ev = e => new Promise(r => { cb[++k] = r; ws.send(JSON.stringify({ id: k, method: 'Runtime.evaluate', params: { expression: e, awaitPromise: true, returnByValue: true } })); });

// ---- in the page
function setup() {
  const W = 768, H = 512; let Z = 1.4;
  document.body.innerHTML = '<div id="d" style="position:absolute;left:0;top:0;width:768px;height:512px"></div>';
  const cv = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
  window.cut = async (text, z) => {
    Z = z || 1.4;
    const host = document.getElementById('d'); host.innerHTML = text; const S = host.firstChild;
    const st = document.createElementNS('http://www.w3.org/2000/svg', 'style'); st.textContent = '@font-face{font-family:Fr;font-weight:700;src:local("Segoe UI Black")}'; S.insertBefore(st, S.firstChild);
    S.setAttribute('width', W * Z); S.setAttribute('height', H * Z);   // (drawn at this size; the measures below are taken back to 768)
    const root = S.getScreenCTM().inverse(), pt = (el, x, y) => { const m = root.multiply(el.getScreenCTM()), p = new DOMPoint(x, y).matrixTransform(m); return [p.x, p.y]; };
    const box = el => { const r = el.getBoundingClientRect(), s = S.getBoundingClientRect(); return [(r.left - s.left) / Z, (r.top - s.top) / Z, (r.right - s.left) / Z, (r.bottom - s.top) / Z]; };
    const leavesOf = el => [...(el.children.length && el.tagName !== 'text' ? el.querySelectorAll('*') : [el])].filter(x => /^(path|rect|ellipse|circle|text|image)$/.test(x.tagName) && !x.closest('defs,clipPath') && (el.dataset.lv === 'ld' || !x.closest('[data-lv=ld]') || !el.dataset.lv));
    const clipOf = el => { for (let p = el.parentNode; p && p !== S; p = p.parentNode) if (p.getAttribute('clip-path')) return p; return null; };
    // the units, in the order they are painted: runs of still shapes, and the living parts between them
    const units = []; let run = null; const still = el => { if (!run) units.push(run = { s: 1, el: [] }); run.el.push(el); }, figs = [];
    const FIG = /^(hb|bd|hd|ld|aL|aR|tp|dh|tl)$/;
    const live = el => {
      const kind = el.dataset.lv, cl = clipOf(el), o = el.dataset.o ? JSON.parse(el.dataset.o) : {};
      if (cl && !/^(cl|ld)$/.test(kind)) return false;
      const p = el.dataset.p.split(',').map(Number), P = pt(el, p[0], p[1]), Q = pt(el, p[0] + 100, p[1]), u = { k: kind, el: leavesOf(el), p: P, z: Math.hypot(Q[0] - P[0], Q[1] - P[1]) / 100, o };
      if (!u.el.length) return true;
      if (FIG.test(kind)) { let f = figs.indexOf(el.parentNode); if (f < 0) f = figs.push(el.parentNode) - 1; u.f = f; }
      if (o.h) u.h = pt(el, o.h[0], o.h[1]);
      if (cl && kind === 'cl') { u.clip = box(document.querySelector(cl.getAttribute('clip-path').slice(4, -1)).firstChild); const id = cl.getAttribute('clip-path').slice(5, -1), r = document.getElementById(id).firstElementChild, m = root.multiply(cl.getScreenCTM());
        if (r.tagName !== 'rect') return false; const a = new DOMPoint(+r.getAttribute('x'), +r.getAttribute('y')).matrixTransform(m), b = new DOMPoint(+r.getAttribute('x') + +r.getAttribute('width'), +r.getAttribute('y') + +r.getAttribute('height')).matrixTransform(m); u.clip = [a.x, a.y, b.x, b.y]; u.unclip = cl; }
      run = null; units.push(u); return true;
    };
    const walk = el => {
      if (/^(defs|clipPath|style)$/.test(el.tagName)) return;
      if (el.dataset && el.dataset.lv && live(el)) return;
      if (el.tagName !== 'g' && el !== S) return still(el);
      // rain, snow and night stars: long runs of the same small shape
      const kids = [...el.children], sig = x => x.tagName === 'path' && /^M[-\d.]+ [-\d.]+l-?\d+ \d+$/.test(x.getAttribute('d')) ? 'rn' : x.tagName === 'ellipse' && x.getAttribute('fill') === '#fff' && +x.getAttribute('rx') <= 8 && x.getAttribute('rx') === x.getAttribute('ry') ? (+x.getAttribute('rx') < 3 ? 'ns' : 'sw') : '';
      for (let i = 0; i < kids.length; i++) { const s = sig(kids[i]); let j = i; if (s) while (j < kids.length && sig(kids[j]) === s) j++;
        if (j - i >= 18 && !clipOf(kids[i]) && kids[i].tagName) { run = null; units.push({ k: s, el: s === 'ns' ? kids.slice(i, j) : kids.slice(i, j), p: [0, 0], z: 1, o: {}, over: 1, dots: s === 'ns' ? kids.slice(i, j).map(x => pt(x, +x.getAttribute('cx'), +x.getAttribute('cy')).map(Math.round)) : 0 }); i = j - 1; } else walk(kids[i]); }
    };
    walk(S);
    const all = leavesOf(S); all.forEach(x => x.setAttribute('visibility', 'hidden'));
    const draw = async (els, un) => {
      els.forEach(x => x.removeAttribute('visibility')); let c = ''; if (un) { c = un.getAttribute('clip-path'); un.removeAttribute('clip-path'); }
      const url = URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(S)], { type: 'image/svg+xml' })), im = new Image(); im.src = url; await im.decode(); URL.revokeObjectURL(url);
      els.forEach(x => x.setAttribute('visibility', 'hidden')); if (un) un.setAttribute('clip-path', c);
      const o = cv(Math.round(W * Z), Math.round(H * Z)); o.getContext('2d', { willReadFrequently: true }).drawImage(im, 0, 0, o.width, o.height); return o;
    };
    // how far a living part can reach: what is still and touches none of it goes down into the background
    const reach = u => { const b = u.el.map(box).reduce((a, c) => [Math.min(a[0], c[0]), Math.min(a[1], c[1]), Math.max(a[2], c[2]), Math.max(a[3], c[3])]); const e = { cl: 0, sy: 5, bl: 12, aL: 16, aR: 16, tl: 16, tr: 8, nt: 10, zz: 12 }[u.k] ?? 7;
      if (u.k === 'cl') return u.clip ? [u.clip[0], b[1] - 2, u.clip[2], b[3] + 2] : [-200, b[1] - 2, W + 200, b[3] + 2]; return [b[0] - e, b[1] - e, b[2] + e, b[3] + e]; };
    const hit = (a, b) => a[0] < b[2] && b[0] < a[2] && a[1] < b[3] && b[1] < a[3];
    const base = [], out = [], busy = [];
    for (const u of units) {
      if (u.s) { const up = []; for (const e of u.el) { const b = box(e), g = e.closest('[filter]') ? 14 : 0, bb = [b[0] - g, b[1] - g, b[2] + g, b[3] + g]; if (busy.some(x => hit(x, bb))) { up.push(e); busy.push(bb); } else base.push(e); }
        if (up.length) { const l = out[out.length - 1]; if (l && l.k === 'is') l.el.push(...up); else out.push({ k: 'is', el: up, p: [0, 0], z: 1, o: {} }); } }
      else if (/^(sn)$/.test(u.k)) { base.push(...u.el); out.push({ ...u, over: 1 }); }
      else { out.push(u); if (!u.over) busy.push(reach(u)); }
    }
    const B = base.length ? await draw(base) : cv(Math.round(W * Z), 1), parts = [];
    for (const u of out) {
      const q = { k: u.k, p: u.p.map(v => +v.toFixed(1)), z: +u.z.toFixed(3) }; if (u.f !== undefined) q.f = u.f; if (u.o.m) q.m = u.o.m; if (u.h) q.h = u.h.map(v => Math.round(v)); if (u.clip) q.c = u.clip.map(v => Math.round(v)); if (u.dots) q.d = u.dots; if (u.o.r) q.r = u.o.r;
      parts.push(q); if (u.over || u.k === 'st') { if (u.k === 'st') q.n = 1; continue; }
      const c = await draw(u.el, u.unclip), d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let x0 = 1e9, y0 = 1e9, x1 = -1, y1 = -1;
      for (let y = 0; y < c.height; y++) for (let x = 0; x < c.width; x++) if (d[(y * c.width + x) * 4 + 3] > 3) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
      if (x1 < 0) { q.k = ''; continue; }
      q.b = [x0, y0, x1 - x0 + 1, y1 - y0 + 1]; q._ = c; q._d = d;
    }
    // a hand that holds nothing (nothing painted later stands on it) may wave
    parts.forEach((q, i) => { if (!q.h) return; const [hx, hy] = q.h, r = 13 * q.z; let free = 1; for (let j = i + 1; j < parts.length && free; j++) { const w = parts[j]; if (!w._d || w.f === q.f && w.f !== undefined) continue; for (let a = 0; a < 25 && free; a++) { const x = Math.round((hx + (a % 5 - 2) * r / 2) * Z), y = Math.round((hy + (Math.floor(a / 5) - 2) * r / 2) * Z); if (x >= 0 && y >= 0 && x < w._.width && y < w._.height && w._d[(y * w._.width + x) * 4 + 3] > 60) free = 0; } } if (free) q.w = 1; });
    // packed: the background, then rows of parts
    const list = parts.filter(q => q._).sort((a, b) => b.b[3] - a.b[3]), AW = B.width; let x = 0, y = B.height + 8, row = 0;
    list.forEach(q => { if (x + q.b[2] > AW) { x = 0; y += row + 8; row = 0; } q.a = [x, y]; x += q.b[2] + 8; row = Math.max(row, q.b[3]); });
    const AT = cv(AW, y + row), g = AT.getContext('2d'); g.drawImage(B, 0, 0); list.forEach(q => g.drawImage(q._, q.b[0], q.b[1], q.b[2], q.b[3], q.a[0], q.a[1], q.b[2], q.b[3]));
    parts.forEach(q => { delete q._; delete q._d; });
    return { img: AT.toDataURL('image/webp', .86), meta: { z: Z, w: B.width, h: B.height, day: units.some(u => u.k === 'cl' && !u.clip || u.k === 'sn') ? 1 : 0, parts: parts.filter(q => q.k) }, size: [AT.width, AT.height] };
  };
}
await ev(`(${setup.toString()})()`);
let kb = 0, bad = 0; const PAR = process.argv.includes('--quiet');
for (const [id, s, z] of jobs) {
  const r = await ev(`cut(${JSON.stringify(s)}, ${z || 1.4})`), v = r.result && r.result.value; if (!v) { console.log('BAD', id, JSON.stringify(r.exceptionDetails || r).slice(0, 400)); bad++; continue; }
  const b = Buffer.from(v.img.split(',')[1], 'base64'); fs.writeFileSync(path.join(OUT, id + '.webp'), b); fs.writeFileSync(path.join(OUT, id + '.json'), JSON.stringify(v.meta)); kb += b.length / 1024;
  if (!PAR) console.log(id, v.size.join('x'), Math.round(b.length / 1024) + ' KB', v.meta.parts.map(q => q.k + (q.w ? '~' : '')).join(' '));
}
console.log(jobs.length + ' cut, ' + Math.round(kb) + ' KB' + (bad ? ', ' + bad + ' BAD' : ''));
ws.close(); br.kill(); setTimeout(() => { try { fs.rmSync(dir, { recursive: true, force: true }); } catch (e) { } process.exit(bad ? 1 : 0); }, 400);
