// node tools/listen/tom/build.js: comprehensible-input/tom/index.html, one page with everything in it (story.mp3, voice.json: audio.py)
const fs=require('fs'),D=__dirname+'/../../live/',S=__dirname+'/';let P=['people','people2','places','places2','places3','places4','act','act2'].map(f=>fs.readFileSync(D+f+'.js','utf8')).join('\n');
const rep=(a,b)=>{const n=P.split(a).length-1;if(n!==1)throw Error(n+' times: '+a);P=P.split(a).join(b)};
rep('function drawPerson(c, name, s, t) {','function drawPerson(c, name, s, t, pass) {');
rep('c.translate(s.lean * 40, s.br * 3); c.rotate(s.lean * .06);','c.translate(s.lean * 40, s.br * 3); c.rotate(s.lean * .06); const C0 = c; if (pass) c = MUTE(c);');
rep('  wearMore(c, p, sh, girl);','  wearMore(c, p, sh, girl); if (p.scarf) scarfOn(c, p, s, sh, girl);');
rep('headMore(c, p, s, Y, at);\n}','headMore(c, p, s, Y, at); if (p.beanie) beanieOn(c, p, s, Y, PT);\n}');
rep('  // ---- forearms and hands, over everything: they gesture\n  arms.forEach(o => {\n    const { k, h, E, H, W, an } = o,','  // ---- forearms and hands, over everything: they gesture\n  c = C0;\n  arms.forEach(o => {\n    if (pass && (pass === \'R\') !== (o.k > 0)) return;\n    const { k, h, E, H, W, an } = o,');
rep("const b = at(k * .43, -.33 - s.brow","const wo = Math.max(0, s.worry), fr = Math.max(0, s.frown), b = at(k * (.43 - wo * .035 - fr * .045), -.33 - s.brow");
rep("c.save(); c.translate(b[0], b[1]); c.scale(clamp(w, .3, 1.2) * k, 1); c.rotate(-a - .02 + s.worry * .3);","c.save(); c.translate(b[0], b[1] - wo * 3 + fr * 7); c.scale(clamp(w, .3, 1.2) * k, 1); c.rotate(-a * 1.15 - .02 + s.worry * .32);");
rep("  mouth(c, p, s, Y, at(0, .60, 1.03));","  creases(c, p, s, at); mouth(c, p, s, Y, at(0, .60, 1.03));");
const pre=`const L={},REACT={};function star(c, x, y, r, a) { c.beginPath(); for (let i = 0; i < 8; i++) { const q = a + i * Math.PI / 4, u = i % 2 ? r * .36 : r; c.lineTo(x + Math.cos(q) * u, y + Math.sin(q) * u); } c.closePath(); c.fill(); }
// a pen that draws nothing (for one arm alone, over something that stands before the rest of the body)
const MUTE = c => new Proxy({}, { get: (_, k) => /^create/.test(k) ? c[k].bind(c) : () => { }, set: () => true });
`;
const own=['art','face','pics','sets','body'].map(f=>fs.readFileSync(S+f+'.js','utf8')).join('\n');
let js=pre+P+'\n'+own+'\nconst VOICE = '+fs.readFileSync(S+'voice.json','utf8')+';\n'+fs.readFileSync(S+'tale.js','utf8')+'\nconst SOUND = "'+fs.readFileSync(S+'story.mp3').toString('base64')+'";\n'+fs.readFileSync(S+'../more.js','utf8')+fs.readFileSync(S+'../player.js','utf8')+fs.readFileSync(S+'main.js','utf8');
js='(() => {\n'+fs.readFileSync(S+'../../../plane.js','utf8')+fs.readFileSync(S+'../play.js','utf8')+js+'\n})();';   // (closed in: the game is written into this same page, and must find none of its names taken)
if(js.includes('</script'))throw Error('script tag inside');
const out=fs.readFileSync(S+'page.html','utf8')+'<script>\n'+js+'\n</script>\n</body>\n</html>\n';fs.writeFileSync(S+'../../../comprehensible-input/tom/index.html',out);console.log((out.length/1e6).toFixed(2)+' MB');
