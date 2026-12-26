// node tools/listen/twins/build.js: comprehensible-input/twins/index.html, one page with everything in it (story.mp3, voice.json: audio.py)
// KW=<the repository's folder>: from anywhere else, listen.html beside this file
const fs=require('fs'),S=__dirname+'/',KW=process.env.KW?process.env.KW+'/':S+'../../../',D=KW+'tools/live/',OUT=process.env.KW?S+'listen.html':KW+'comprehensible-input/twins/index.html';let P=['people','people2','places','places2','places3','places4','act','act2'].map(f=>fs.readFileSync(D+f+'.js','utf8')).join('\n');
const rep=(a,b)=>{const n=P.split(a).length-1;if(n!==1)throw Error(n+' times: '+a);P=P.split(a).join(b)};
rep('function drawPerson(c, name, s, t) {','function drawPerson(c, name, s, t, pass) {');
rep('c.translate(s.lean * 40, s.br * 3); c.rotate(s.lean * .06);','c.translate(s.lean * 40, s.br * 3); c.rotate(s.lean * .06); const C0 = c; if (pass) c = MUTE(c);');
rep("wide = p.wide, girl = p.cut === 'long';","wide = p.wide, girl = p.cut === 'long' || p.cut === 'bun';");
rep("(p.cut === 'long' ? 27 : 33)","(p.cut === 'long' || p.cut === 'bun' ? 27 : 33)");
rep("    if (!girl) return;\n    const sw = s.hair, b = -Y * 16","    if (p.cut === 'bun') return bunBack(c, p, s, Y); if (!girl) return;\n    const sw = s.hair, b = -Y * 16");
rep("if (girl) return; const e = at(k * 1.42","if (girl && p.cut !== 'bun') return; const e = at(k * 1.42");
rep("hairFront(c, p, s, Y, PT); if (p.shades) shades(c, Y, PT); headMore(c, p, s, Y, at);","hairAll(c, p, s, Y, PT); if (p.shades) shades(c, Y, PT); headMore(c, p, s, Y, at); jewels(c, p, s, Y, at);");
rep('  wearMore(c, p, sh, girl);','  wearMore(c, p, sh, girl); neckMore(c, p, s);');
rep("(s.blush || 0) * .34) * f); });\n  c.restore();","(s.blush || 0) * .34) * f); });\n  burning(c, p, s, Y, jaw); c.restore();");
rep("    if (held && h.prop !== 'cake') drawProp(","    const own = held && OWN[h.prop]; if (own) own(c, H, ha, k, h, 0); if (held && !own && h.prop !== 'cake') drawProp(");
rep("    if (held && h.prop === 'cake') drawProp(","    if (own) own(c, H, ha, k, h, 1); if (held && h.prop === 'cake') drawProp(");
rep('  // ---- forearms and hands, over everything: they gesture\n  arms.forEach(o => {\n    const { k, h, E, H, W, an } = o,','  // ---- forearms and hands, over everything: they gesture\n  c = C0;\n  arms.forEach(o => {\n    if (pass && (pass === \'R\') !== (o.k > 0)) return;\n    const { k, h, E, H, W, an } = o,');
rep("const b = at(k * .43, -.33 - s.brow","const wo = Math.max(0, s.worry), fr = Math.max(0, s.frown), b = at(k * (.43 - wo * .035 - fr * .045), -.33 - s.brow");
rep("c.save(); c.translate(b[0], b[1]); c.scale(clamp(w, .3, 1.2) * k, 1); c.rotate(-a - .02 + s.worry * .3);","c.save(); c.translate(b[0], b[1] - wo * 3 + fr * 7); c.scale(clamp(w, .3, 1.2) * k, 1); c.rotate(-a * 1.15 - .02 + s.worry * .32);");
rep("  mouth(c, p, s, Y, at(0, .60, 1.03));","  creases(c, p, s, at); mouth(c, p, s, Y, at(0, .60, 1.03));");
const pre=`const L={},REACT={}; let TNOW = 0; function star(c, x, y, r, a) { c.beginPath(); for (let i = 0; i < 8; i++) { const q = a + i * Math.PI / 4, u = i % 2 ? r * .36 : r; c.lineTo(x + Math.cos(q) * u, y + Math.sin(q) * u); } c.closePath(); c.fill(); }
// a pen that draws nothing (for one arm alone, over something that stands before the rest of the body)
const MUTE = c => new Proxy({}, { get: (_, k) => /^create/.test(k) ? c[k].bind(c) : () => { }, set: () => true });
`;
rep('-hip * .94, 380, -hip, 1000); c.lineTo(hip, 1000);','-hip * .94, 380, -hip, 1500); c.lineTo(hip, 1500);');
rep('c.quadraticCurveTo(i * 17, 330, i * 18, 1000)','c.quadraticCurveTo(i * 17, 330, i * 18, 1500)');
rep("hand(c, p, H[0], H[1], ha, kk, h.p, girl ? .9 : 1);","hand(c, p, H[0], H[1], ha, kk, h.p, (girl ? .9 : 1) * (h.big || 1));");
const own=['cast','face','pics','sets','body'].map(f=>fs.readFileSync(S+f+'.js','utf8')).join('\n');
let js=pre+P+'\n'+own+'\nconst VOICE = '+fs.readFileSync(S+'voice.json','utf8')+';\n'+fs.readFileSync(S+'tale.js','utf8')+'\nconst SOUND = "'+fs.readFileSync(S+'story.mp3').toString('base64')+'";\n'+fs.readFileSync(S+'../more.js','utf8')+fs.readFileSync(S+'../player.js','utf8')+fs.readFileSync(S+'main.js','utf8');
js='(() => {\n'+fs.readFileSync(KW+'plane.js','utf8')+fs.readFileSync(KW+'tools/listen/play.js','utf8')+js+'\n})();';   // (closed in: the game is written into this same page, and must find none of its names taken)
if(js.includes('</script'))throw Error('script tag inside');
const out=fs.readFileSync(S+'page.html','utf8')+'<script>\n'+js+'\n</script>\n</body>\n</html>\n';fs.writeFileSync(OUT,out);console.log((out.length/1e6).toFixed(2)+' MB');
