// node tools/listen/poster.js <folder> <second> [top]: the story's poster, comprehensible-input/<folder>.webp, from its own scene (needs playwright)
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), [, , id, at, top] = process.argv, D = path.join(__dirname, '../../comprehensible-input/');
(async () => { const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2.25 }); await p.goto('file://' + D + id + '/index.html'); await p.waitForTimeout(400);
  const u = await p.evaluate(([t, y]) => { window.__at([t]); const v = document.querySelector('#cv'), o = document.createElement('canvas'), k = v.width / 780; o.width = 860; o.height = 930; o.getContext('2d').drawImage(v, 0, y * k, v.width, 780 * k * 930 / 860, 0, 0, 860, 930); return o.toDataURL('image/webp', .86); }, [+at, +(top || 420)]);
  fs.writeFileSync(D + id + '.webp', Buffer.from(u.split(',')[1], 'base64')); await b.close(); })();
