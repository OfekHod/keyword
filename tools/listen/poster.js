// The story's poster, comprehensible-input/<folder>.webp, from its own scene (needs playwright; CHROME: another browser's path):
// node tools/listen/poster.js <folder> <second> [top]      one of the first stories (made on its own)
// node tools/listen/poster.js <lang>-<story> …             made in the studio: the moment its text names (poster "its English" +seconds), with no word over it
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), A = process.argv.slice(2), D = path.join(__dirname, '../../comprehensible-input/');
const moment = id => {
  const V = JSON.parse(fs.readFileSync(path.join(__dirname, 'out', id, 'voice.json'), 'utf8')).voice, m = fs.readFileSync(path.join(__dirname, 'stories', id.slice(3) + '.txt'), 'utf8').match(/^poster "(.+)" \+([\d.]+)(?: (\d+))?$/m), l = V.lines.find(l => l.en === m[1].replace('%', id.startsWith('he') ? 'Hebrew' : 'Spanish')); if (!l) throw Error(id + ': no line ' + m[1]);
  const K = V.beat, i = Math.max(1, K.findIndex(k => k[0] >= l.a)), [a, b] = [K[i - 1], K[i]]; return [b[1] - (b[0] - l.a) * (b[1] - a[1]) / (b[0] - a[0] || 1) + +m[2], +(m[3] || 400)];
};
(async () => { const b = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {}), made = /^\w\w-/.test(A[0]);
  for (const [id, at, top, w, h] of made ? A.map(id => [id, ...moment(id), 720, 936]) : [[A[0], +A[1], +(A[2] || 420), 860, 930]]) {
    const p = await b.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2.25 }); p.on('pageerror', e => console.log(id, e.message)); await p.goto('file://' + D + id + '/index.html'); await p.waitForTimeout(400);
    const u = await p.evaluate(([t, y, w, h]) => { window.__bare = true; window.__at([t]); const v = document.querySelector('#cv'), o = document.createElement('canvas'), k = v.width / 780; o.width = w; o.height = h; o.getContext('2d').drawImage(v, 0, y * k, v.width, 780 * k * h / w, 0, 0, w, h); return o.toDataURL('image/webp', .84); }, [at, top, w, h]);
    fs.writeFileSync(D + id + '.webp', Buffer.from(u.split(',')[1], 'base64')); await p.close();
  } await b.close(); })();
