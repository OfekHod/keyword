// Draws the stations' pictures (content/<id>.js, drawn with tools/pics/own.js) into pics/st/s-<id>-<n>.webp, and one sheet to look at.
// node tools/stations/draw.mjs <id ...|--all> [--sheet out.jpg] [--only s-cafe-0,s-cafe-q] [--port 9400]   (--all: only the pictures not drawn yet)
import fs from 'fs'; import path from 'path'; import os from 'os'; import { spawn } from 'child_process'; import { createRequire } from 'module';
const R = createRequire(import.meta.url), C = R('./content.js'), { PIC, K, svg } = R('../pics/own.js');
const A = process.argv.slice(2), opt = n => { const i = A.indexOf('--' + n); return i < 0 ? '' : A.splice(i, 2)[1]; };
const sheet = opt('sheet'), only = opt('only').split(',').filter(Boolean), port = +(opt('port') || 9400 + process.pid % 400), root = path.join(import.meta.dirname, '../..'), OUT = path.join(root, 'pics/st');
const all = A[0] === '--all', jobs = []; let bad = 0;
for (const id of all ? C.files() : A) { const p = {}; for (const c of ['de', 'he']) if (C.LINE[id][c].length) Object.assign(p, C.of(id, c, K).pics);
  for (const n in p) { if (only.length && !only.includes(n) || all && fs.existsSync(path.join(OUT, n + '.webp'))) continue; PIC[n] = p[n]; try { const s = svg(n); if (/undefined|NaN/.test(s)) { console.log('BAD', n, 'undefined or NaN in the drawing: ' + /.{60}(undefined|NaN).{30}/.exec(s)?.[0]); bad++; } jobs.push([n, s]); } catch (e) { console.log('BAD', n, e.message); bad++; } } }
if (!jobs.length) { console.log('nothing to draw'); process.exit(bad ? 1 : 0); }
const EDGE = process.env.CHROME || ['C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Google/Chrome/Application/chrome.exe'].find(f => fs.existsSync(f)), dir = fs.mkdtempSync(path.join(os.tmpdir(), 'kwdraw'));
const br = spawn(EDGE, ['--headless=new', '--remote-debugging-port=' + port, '--user-data-dir=' + dir, 'about:blank'], { stdio: 'ignore' });
let t; for (let i = 0; i < 60 && !t; i++) { await new Promise(r => setTimeout(r, 300)); t = await fetch(`http://127.0.0.1:${port}/json/new?about:blank`, { method: 'PUT' }).then(r => r.json()).catch(() => 0); }
const ws = new WebSocket(t.webSocketDebuggerUrl); await new Promise(r => ws.onopen = r); let k = 0; const cb = {}; ws.onmessage = m => { const d = JSON.parse(m.data); if (d.id) cb[d.id](d.result || d); };
const send = (method, params = {}) => new Promise(r => { cb[++k] = r; ws.send(JSON.stringify({ id: k, method, params })); }), ev = e => send('Runtime.evaluate', { expression: e, awaitPromise: true });
await send('Emulation.setDeviceMetricsOverride', { width: 768, height: 512, deviceScaleFactor: 1, mobile: false });
await ev(`document.body.style.margin=0;document.documentElement.style.overflow='hidden';document.head.innerHTML='<style>@font-face{font-family:Fr;font-weight:700;src:local("Segoe UI Black")}svg{display:block}</style>';document.body.innerHTML='<div id=d></div>';0`);
const shot = async (f, q, fm, clip) => { const r = await send('Page.captureScreenshot', { format: fm, quality: q, ...(clip ? { clip, captureBeyondViewport: true } : {}) }); fs.writeFileSync(f, Buffer.from(r.data, 'base64')); };
for (const [n, s] of jobs) { await ev(`document.getElementById('d').innerHTML=${JSON.stringify(s)};new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))`); await shot(path.join(OUT, n + '.webp'), 80, 'webp'); }
if (sheet) { const w = 384, h = 278, c = 4, rows = Math.ceil(jobs.length / c); await send('Emulation.setDeviceMetricsOverride', { width: w * c, height: h * rows, deviceScaleFactor: 1, mobile: false });
  const im = jobs.map(([n]) => `<figure style="margin:0;width:${w}px;height:${h}px;display:inline-block;vertical-align:top;font:13px sans-serif"><img style="width:${w - 6}px;display:block" src="data:image/webp;base64,${fs.readFileSync(path.join(OUT, n + '.webp')).toString('base64')}">${n}</figure>`).join('');
  await ev(`document.getElementById('d').innerHTML=${JSON.stringify(im)};Promise.all([...document.images].map(i=>i.decode()))`); await shot(sheet, 80, 'jpeg'); }
ws.close(); br.kill(); console.log(jobs.length + ' drawn' + (bad ? ', ' + bad + ' BAD' : '')); setTimeout(() => { try { fs.rmSync(dir, { recursive: true, force: true }); } catch (e) { } process.exit(bad ? 1 : 0); }, 400);
