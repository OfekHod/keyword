// The talks' cards as pictures (pics/st/t-<course>-<station>-<n>.webp): each living scene's first look, for the station card, the hall's
// windows and a phone that cannot draw them. NODE_PATH=<playwright's> node tools/live/stills.js [--all: the ones there again too]
const fs = require('fs'), path = require('path'), { chromium } = require('playwright'), root = path.join(__dirname, '../..'), P = require('../../stationpics.js'), all = process.argv.includes('--all');
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROMIUM || '/opt/pw-browsers/chromium' });
  await Promise.all(['de', 'he', 'es'].map(async c => {
    const p = await b.newPage(); p.on('pageerror', e => console.log(c, e.message)); await p.setContent('<body></body>');
    await p.evaluate(x => { window.KW_COURSE = { id: x }; }, c); for (const f of ['talks.js', ...(fs.existsSync(path.join(root, 'scenes-' + c + '.js')) ? ['scenes-' + c + '.js'] : []), 'live.js']) await p.addScriptTag({ content: fs.readFileSync(path.join(root, f), 'utf8') });
    const own = new Set(P.ids.flatMap(id => P.hall(id, c))), S = (await p.evaluate(() => KW_LIVE.scenes(true))).filter(([s, talk]) => (talk || own.has(s)) && (all || !fs.existsSync(path.join(root, s)))).map(x => x[0]);   // (a scene of no talk: only where its station shows it)
    for (const s of S) fs.writeFileSync(path.join(root, s), Buffer.from((await p.evaluate(x => KW_LIVE.still(x, 390, 260, 768 / 390), s)).split(',')[1], 'base64'));
    console.log(c, S.length, 'pictures');
  }));
  await b.close();
})();
