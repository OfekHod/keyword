// The ease break: the A1 warm-up played right, then every free regular card answered wrong (an empty answer) until a break comes
// (the lagoon offered, or 3 pictures in a row); logged with the cards counted. shot=1 (or 2) stops on the first (second) break (for a screenshot);
// else the break is played (lagoon skipped with Esc, pictures tapped right) and the misses go on until the second break (the other kind).
window.KW_STARTER_GAP=3;var DUMP=/dump=1/.test(location.search);var SHOT=+((location.search.match(/shot=(\d)/)||[])[1]||0);
var P=document.createElement('pre');P.id='OUT';P.style.display='none';document.body.appendChild(P);var n=0,log=[],phase=0,last=null,missed=0,breaks=0,picShown=null,lastS=null;
window.addEventListener('error',function(e){log.push('ERR '+e.message+' @'+e.lineno)});
function go(){document.getElementById('gkGo').dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}));}
function type(v){var a=document.getElementById('answer'),pf=document.getElementById('hintPrefix'),px=pf?pf.textContent:'';if(px&&v&&v.toLowerCase().indexOf(px.toLowerCase())===0)v=v.slice(px.length);a.value=v;a.dispatchEvent(new Event('input',{bubbles:true}));}
function out(){P.textContent=log.join('\n');}
function txt(id){return document.getElementById(id).textContent;}
function fitLog(tag){if(window.kwFit){var r=kwFit(tag);log.push(r||'ok '+tag);}}
function brk(kind){breaks++;log.push('BREAK '+breaks+' ('+kind+') after '+missed+' free cards missed: label "'+txt('label')+'" / prompt "'+txt('prompt')+'" / sub "'+txt('sub')+'" · '+kwEase());fitLog('ease '+kind);}
function tick(){n++;out();if(n>5000){log.push('stop');return out();}
 if(phase<2&&window.kwCur&&(/^(bonus|pic)$/.test(kwCur().mode)||(n>12&&!document.querySelector(".kw-intro-full .kw-skip, .kw-level button.kw-lv"))))phase=2;   // a saved game (seeded): straight on
 if(DUMP&&window.kwEase&&/"due":true/.test(kwEase())){log.push('LS '+JSON.stringify(Object.assign({},localStorage)));log.push('DONE');return out();}   // dump=1: the save with a break due, to seed a short run
 if(phase===0){var sk=document.querySelector('.kw-intro-full .kw-skip');if(sk){sk.click();phase=1;}return setTimeout(tick,400);}
 if(phase===1){var lv=document.querySelectorAll('.kw-level button.kw-lv');if(lv.length){lv[1].click();phase=2;}return setTimeout(tick,400);}
 var nm=document.querySelector('.kw-level input.kw-name');if(nm){nm.value='Lina';document.querySelector('.kw-level .re-row button').click();return setTimeout(tick,400);}
 var lg=document.querySelector('.kw-lagoon');if(lg){lg.querySelector('button.quiet').click();return setTimeout(tick,400);}   // the daily lagoon: not now
 var o=document.querySelector('.round-end');if(o){if(o!==lastS){lastS=o;log.push('SCREEN '+o.querySelector('h2').textContent);}o.querySelector('button').click();return setTimeout(tick,500);}
 var c=kwCur(),cur=kwCurObj(),g=kwVerb().group;
 if(c.mode==='bonus'){
  if(/breather|durchatmen|לנשום/.test(txt('label'))){brk('lagoon');if(SHOT&&breaks>=SHOT){log.push('DONE');return out();}}
  else log.push('(the regular bonus card, skipped)');
  document.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',bubbles:true}));setTimeout(function(){log.push('  Esc: mode '+kwCur().mode+' · '+kwEase());if(breaks>=2){log.push('DONE');return out();}tick();},500);return;}
 if(c.mode==='pic'&&cur&&cur.pic){
  if(/breather|durchatmen|לנשום/.test(txt('sub'))){if(cur!==picShown){picShown=cur;if(/1\/3/.test(txt('sub')))brk('pictures');else log.push('  picture '+txt('sub')+' · '+cur.pic.f);if(SHOT&&breaks>=SHOT){log.push('DONE');return out();}}
   if(!cur.pic.done){var ch=cur.pic.chips.filter(function(x){return x.ok&&!x.found;})[0];if(ch)ch.node.click();}
   if(/3\/3/.test(txt('sub'))&&breaks>=2&&cur.pic.done){log.push('DONE');return out();}
   return setTimeout(tick,500);}
  document.dispatchEvent(new KeyboardEvent('keydown',{key:'ArrowRight',bubbles:true}));return setTimeout(tick,300);}
 var free=!(g&&/^starter/.test(g.id))&&!g;
 if(c.mode==='question'&&c.id&&!c.adv&&!(cur&&(cur.gram||cur.sent||cur.ss))){
  if(free&&!cur.practice){if(cur!==last){last=cur;missed++;}type('');go();return setTimeout(tick,250);}   // free play: "I don't know"
  type(c.dir==='e2d'?c.de:String(c.en).replace(/\s*\([^)]*\)/g,'').split(/[,;]/)[0]);go();return setTimeout(tick,250);}
 if(c.mode==='intro'&&c.stage==='guess'){type(String(c.en).replace(/\s*\([^)]*\)/g,'').split(/[,;]/)[0]);go();return setTimeout(tick,250);}
 if(c.mode==='intro'||c.mode==='copy'){type(c.de||'');go();return setTimeout(tick,250);}
 if(missed>80){log.push('no break after 80 misses · '+kwEase());log.push('DONE');return out();}
 go();setTimeout(tick,250);}
setTimeout(tick,1500);
