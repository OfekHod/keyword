// node tools/gloss-check.js [talks] [de|es|he ...]: the words of the game's sentences, questions, talks and stories that show no meaning when
// tapped (gloss.js); talks: the English words of the talks that show no word of the language (align-more.js). Opens the game itself, in a browser
// (needs playwright and a server of this folder: python3 -m http.server 8890).
const { chromium } = require('playwright'), a = process.argv.slice(2), talks = a.includes('talks'), cs = a.filter(x => x !== 'talks');
(async () => { const b = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
  for (const c of cs.length ? cs : ['de', 'es', 'he']) {
    const p = await (await b.newContext()).newPage(); await p.addInitScript(c => { localStorage.setItem('kwFresh', '1'); localStorage.setItem('keyword.course', c); localStorage.setItem('keyword.reset', '9'); localStorage.setItem('keyword.intro.' + c, '1'); }, c);
    await p.goto('http://localhost:8890/index.html', { waitUntil: 'domcontentloaded' }); await p.waitForFunction(() => window.kwMean && window.KW_LIVE && window.KW_LIVE.host); await p.waitForTimeout(4000);
    const o = await p.evaluate(([c, talks]) => { const H = {}, T = ((KW_TALKS[c] || {}).talks || []), put = (w, t) => { (H[w] = H[w] || [0, t])[0]++; };
      if (talks) T.forEach(t => t.lines.forEach(l => [[l.en, false], [l.cue, true]].forEach(([e, cue]) => { if (!e) return; const r = KW_LIVE.host.english(e, l.t, cue); e.split(' ').forEach((w, i) => { if (!r[i] && !/^(Say|Ask|and|who|Show|Offer|Wish|Invite|Give|Leave|Count)$/.test(w)) put(w, l.t + ' = ' + e); }); })));
      else { const add = (t, ids, en) => String(t).replace(/[[\]]/g, '').split(/[\s–—]+/).forEach(w => { const k = w.replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}׳'’]+$/gu, ''); if (k && !/^[\d.,:]+$/.test(k) && !kwMean(k, (ids || []).filter(x => typeof x === 'string'))) put(k, t + ' = ' + en); });
        const L = window[{ de: 'SENTENCES', he: 'SENTENCES_HE', es: 'SENTENCES_ES' }[c]] || SENTENCES; Object.values(L).forEach(x => add(x[0], x[2], x[1])); KW_QA.LIST.forEach(x => { add(x[1], x[3], x[2]); add(x[4], x[6], x[5]); }); T.forEach(t => t.lines.forEach(l => add(l.t, [], l.en))); (KW_STORIES[c] || []).forEach(s => s.s.forEach(l => add(l[0], Object.values(s.m || {}), l[1]))); }
      return H; }, [c, talks]);
    console.log(c, Object.keys(o).length, 'missing'); Object.keys(o).forEach(w => console.log('  ' + w + ' ' + o[w][0] + ' | ' + o[w][1])); await p.close(); }
  await b.close(); })().catch(e => { console.error(e.message); process.exit(1); });
