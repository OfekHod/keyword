// The picture round after each cycle: the A1 warm-up played, then free play (4 of 5 answers right, the 5th empty),
// every card logged once (its label: runs "1/3", picture rounds "Picture · which word is it? · 1/3", sentences, breaks).
// cards=N: stop after N free cards (default 40). shot=1: stop on the first picture card of a cycle round (for a screenshot).
window.KW_STARTER_GAP=3;var SHOT=/shot=1/.test(location.search);var MAX=+((location.search.match(/cards=(\d+)/)||[])[1]||40);
var P=document.createElement('pre');P.id='OUT';P.style.display='none';document.body.appendChild(P);var n=0,log=[],phase=0,last=null,lastS=null,free=0,k=0;
window.addEventListener('error',function(e){log.push('ERR '+e.message+' @'+e.lineno)});
function go(){document.getElementById('gkGo').dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}));}
function type(v){var a=document.getElementById('answer'),pf=document.getElementById('hintPrefix'),px=pf?pf.textContent:'';if(px&&v&&v.toLowerCase().indexOf(px.toLowerCase())===0)v=v.slice(px.length);a.value=v;a.dispatchEvent(new Event('input',{bubbles:true}));}
function out(){P.textContent=log.join('\n');}
function txt(id){return document.getElementById(id).textContent;}
function seen(cur,c,what){if(cur===last||!cur)return false;last=cur;free++;log.push(('  '+free).slice(-3)+'. '+what+' · '+kwPicRound());return true;}
function tick(){n++;out();if(n>6000){log.push('stop');return out();}
 if(free>=MAX){log.push('DONE');return out();}
 if(phase<2&&window.kwCur&&n>12&&!document.querySelector(".kw-intro-full .kw-skip, .kw-level button.kw-lv"))phase=2;
 if(phase===0){var sk=document.querySelector('.kw-intro-full .kw-skip');if(sk){sk.click();phase=1;}return setTimeout(tick,400);}
 if(phase===1){var lv=document.querySelectorAll('.kw-level button.kw-lv');if(lv.length){lv[1].click();phase=2;}return setTimeout(tick,400);}
 var nm=document.querySelector('.kw-level input.kw-name');if(nm){nm.value='Lina';document.querySelector('.kw-level .re-row button').click();return setTimeout(tick,400);}
 var lg=document.querySelector('.kw-lagoon');if(lg){lg.querySelector('button.quiet').click();return setTimeout(tick,400);}
 var o=document.querySelector('.round-end');if(o){if(o!==lastS){lastS=o;log.push('     SCREEN '+o.querySelector('h2').textContent);}o.querySelector('button').click();return setTimeout(tick,500);}
 var c=kwCur(),cur=kwCurObj(),g=kwVerb().group,inFree=!g;
 if(!inFree){   // the warm-up (a group of the steps): played right, not logged
  if(c.mode==='pic'&&cur&&cur.pic){if(!cur.pic.done){var ch0=cur.pic.chips.filter(function(x){return x.ok&&!x.found;})[0];if(ch0)ch0.node.click();}return setTimeout(tick,400);}
  if(c.mode==='question'&&c.id&&!(cur&&(cur.gram||cur.sent||cur.ss))){type(c.dir==='e2d'?c.de:String(c.en).replace(/\s*\([^)]*\)/g,'').split(/[,;]/)[0]);go();return setTimeout(tick,250);}
  if(c.mode==='intro'&&c.stage==='guess'){type(String(c.en).replace(/\s*\([^)]*\)/g,'').split(/[,;]/)[0]);go();return setTimeout(tick,250);}
  if(c.mode==='intro'||c.mode==='copy'){type(c.de||'');go();return setTimeout(tick,250);}
  go();return setTimeout(tick,250);}
 if(c.mode==='bonus'){seen(cur||{bonus:txt('label')},c,'BONUS  '+txt('label')+' / '+txt('prompt'));document.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',bubbles:true}));return setTimeout(tick,500);}
 if(c.mode==='pic'&&cur&&cur.pic){
  if(seen(cur,c,(cur.pic.round?'PICS   ':cur.pic.single?'pic    ':'scene  ')+txt('label')+(txt('sub')?' / '+txt('sub'):'')+' · '+cur.pic.f)&&SHOT&&cur.pic.round){log.push('DONE');return out();}
  if(!cur.pic.done){var ch=cur.pic.chips.filter(function(x){return x.ok&&!x.found;})[0];if(ch)ch.node.click();}
  return setTimeout(tick,500);}
 if(cur&&cur.sent){if(cur!==last)seen(cur,c,'SENT   '+txt('label'));if(c.mode==='question'){type('');go();}else go();return setTimeout(tick,300);}
 if(c.mode==='question'&&c.id&&!(cur&&(cur.gram||cur.ss))){
  if(cur!==last){seen(cur,c,(cur.gram?'gram   ':'word   ')+txt('label')+' · '+(c.dir==='e2d'?c.de:c.de));k++;}
  if(cur.practice||k%5){type(c.dir==='e2d'?c.de:String(c.en).replace(/\s*\([^)]*\)/g,'').split(/[,;]/)[0]);}else type('');
  go();return setTimeout(tick,250);}
 if(c.mode==='intro'){if(c.stage==='guess'){seen(cur,c,'new    '+txt('label')+' · '+c.de);type(String(c.en).replace(/\s*\([^)]*\)/g,'').split(/[,;]/)[0]);}else type(c.de||'');go();return setTimeout(tick,250);}
 if(c.mode==='copy'){type(c.de||'');go();return setTimeout(tick,250);}
 if(cur&&cur!==last&&/question|article|grammar|sort/.test(c.mode))seen(cur,c,'other  '+c.mode+' '+txt('label'));
 if(c.mode==='article'){var b=document.querySelector('#artPick button:not([disabled])');if(b)b.click();return setTimeout(tick,300);}
 go();setTimeout(tick,250);}
setTimeout(tick,1500);
