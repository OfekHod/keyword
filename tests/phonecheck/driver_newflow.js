// A new A1 game, as a player meets it: the level question (A1), the warm-up played right, then free play (4 of 5 answers
// right, the 5th empty). Every card is logged once in order: the warm-up's cards (in short), note cards (the group's end,
// round ends, with the words they name), the bonus card (skipped with Esc), group cards (taken: grp=1, else skipped),
// miss=N: every Nth free answer left empty (default 5: 80% right; 10: 90%). Sentence and question rounds (their kind and form; played by Go), regular cards. cards=N: stop after N cards (default 60).
window.KW_STARTER_GAP=3;var MAX=+((location.search.match(/cards=(\d+)/)||[])[1]||60),MISS=+((location.search.match(/miss=(\d+)/)||[])[1]||5),GRP=/grp=1/.test(location.search);
var P=document.createElement('pre');P.id='OUT';P.style.display='none';document.body.appendChild(P);var n=0,log=[],phase=0,last=null,k=0,num=0,t0=0,celebrated={},twice=[];
window.addEventListener('error',function(e){log.push('ERR '+e.message+' @'+e.lineno)});
function go(){document.getElementById('gkGo').dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}));}
function type(v){var a=document.getElementById('answer'),pf=document.getElementById('hintPrefix'),px=pf?pf.textContent:'';if(px&&v&&v.toLowerCase().indexOf(px.toLowerCase())===0)v=v.slice(px.length);a.value=v;a.dispatchEvent(new Event('input',{bubbles:true}));}
function out(){P.textContent=log.join('\n');}
function txt(id){return document.getElementById(id).textContent;}
function st(){var z=window.kwLazy?kwLazy():{},s=kwSentData(),q=s.qa||{};var gr=window.kwGrow?kwGrow():{};return 'bonus '+z.bn+'/'+z.due+' · sent '+(s.cool||0)+'/'+s.need+(s.pending?'!':'')+' · qa '+(q.cool||0)+'/'+q.need+(q.pending?'!':'')+' · pool '+gr.pool+' unf '+gr.unfinished+(gr.blocked?'(cap)':'')+' avg '+gr.avg+'/'+gr.need+' mom '+gr.mom+' hold '+gr.hold;}
function seen(cur,what){if(cur===last||!cur)return false;last=cur;num++;var m=((performance.now()-t0)/60000).toFixed(1);log.push(('  '+num).slice(-3)+'. ['+m+'m] '+what+'   · '+st());return true;}
function tick(){n++;out();if(n>8000){log.push('stop');return out();}
 if(num>=MAX){log.push('DONE');if(twice.length)log.push('CELEBRATED TWICE: '+twice.join(', '));else log.push('each friend celebrated once (no round note names a word an earlier note named)');return out();}
 if(phase<2&&window.kwCur&&n>12&&!document.querySelector(".kw-intro-full .kw-skip, .kw-level button.kw-lv"))phase=2;
 if(phase===0){var sk=document.querySelector('.kw-intro-full .kw-skip');if(sk){sk.click();}if(sk||document.querySelector('.kw-level button.kw-lv'))phase=1;return setTimeout(tick,400);}
 if(phase===1){var lv=document.querySelectorAll('.kw-level button.kw-lv');if(lv.length){lv[1].click();phase=2;t0=performance.now();}return setTimeout(tick,400);}
 var nm=document.querySelector('.kw-level input.kw-name');if(nm){nm.value='Lina';document.querySelector('.kw-level .re-row button').click();return setTimeout(tick,400);}
 var o=document.querySelector('.round-end');if(o){seen(o,'SCREEN '+o.querySelector('h2').textContent);o.querySelector('button').click();return setTimeout(tick,500);}
 var c=kwCur(),cur=kwCurObj(),g=kwVerb().group;
 if(c.mode==='note'&&cur&&cur.note){var nt=cur.note;if(seen(cur,'NOTE   '+nt.label+' / '+nt.title+(nt.ids&&nt.ids.length?' · '+nt.ids.join(', '):''))){
   if(nt.kind==='round'||/done!$/.test(nt.title))(nt.ids||[]).forEach(function(id){if(celebrated[id]&&nt.kind==='round')twice.push(id+' ('+celebrated[id]+' / '+nt.title+')');else if(!celebrated[id])celebrated[id]=nt.title;});}
  document.querySelector('#groupCard .gc-go').click();return setTimeout(tick,500);}
 if(c.mode==='bonus'){seen(cur,'BONUS  '+txt('label')+' / '+txt('prompt'));document.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',bubbles:true}));return setTimeout(tick,500);}
 if(c.mode==='group'){seen(cur,'GROUP  '+txt('label')+' / '+txt('prompt')+(GRP?' (taken)':' (skipped)'));if(GRP)document.querySelector('#groupCard .gc-go').click();else document.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',bubbles:true}));return setTimeout(tick,500);}
 var tag=g?'  in '+g.id+': ':'';
 if(cur&&(cur.qa||cur.sent)&&cur.sort&&cur.sort.order&&c.mode==='sort'){   // an ordering card (a sentence, a question's answer): its tiles tapped in order
  if(cur.qa)seen(cur,'QA     '+txt('label')+' · '+cur.qa.kind+' · '+cur.qa.p.q);else seen(cur,'SENT   '+txt('label')+' · order'+(cur.sent.ear?' (heard)':' (seen)')+' · '+cur.sent.de);
  var so=cur.sort,o=so.en||so;
  if(so.en&&so.en.choice){var rb=[].slice.call(so.en.tiles.querySelectorAll('.en-opt')).find(function(b){return b.dataset.right});if(rb)rb.click();return setTimeout(tick,400);}
  var pk=o.items.find(function(x){return !x.placed&&x.text===o.words[o.placed.length]});
  if(pk){pk.node.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,pointerId:1}));pk.node.dispatchEvent(new PointerEvent('pointerup',{bubbles:true,pointerId:1}));}else go();
  return setTimeout(tick,250);}
 if(cur&&cur.qa){seen(cur,'QA     '+txt('label')+' · '+cur.qa.kind+' · '+cur.qa.p.q);go();return setTimeout(tick,400);}
 if(cur&&cur.sent){seen(cur,'SENT   '+txt('label')+' · '+(cur.sort&&cur.sort.order?'order'+(cur.sent.ear?' (heard)':' (seen)'):cur.sent.kind)+' · '+cur.sent.de);if(c.mode==='question'){if(!cur.kwTyped){cur.kwTyped=1;type(cur.dir==='e2d'?cur.sent.de:cur.sent.en);}go();}else go();return setTimeout(tick,400);}   // a typed sentence: answered right
 if(c.mode==='pic'&&cur&&cur.pic){seen(cur,tag+(cur.pic.round?'PICS   ':'pic    ')+txt('label'));if(!cur.pic.done){var ch=cur.pic.chips.filter(function(x){return x.ok&&!x.found;})[0];if(ch)ch.node.click();}return setTimeout(tick,500);}
 if(c.mode==='question'&&c.id&&!(cur&&(cur.gram||cur.ss))){
  if(seen(cur,tag+(cur.gram?'gram   ':'word   ')+txt('label')+' · '+c.de+' ('+c.dir+')')&&!g)k++;
  if(g||cur.practice||k%MISS){type(c.dir==='e2d'?c.de:String(c.en).replace(/\s*\([^)]*\)/g,'').split(/[,;]/)[0]);}else type('');
  go();return setTimeout(tick,250);}
 if(c.mode==='intro'){if(c.stage==='guess'){seen(cur,tag+'new    '+txt('label')+' · '+c.de);type(String(c.en).replace(/\s*\([^)]*\)/g,'').split(/[,;]/)[0]);}else type(c.de||'');go();return setTimeout(tick,250);}
 if(c.mode==='copy'){type(c.de||'');go();return setTimeout(tick,250);}
 if(cur&&/question|article|grammar|sort|tiles/.test(c.mode))seen(cur,tag+'other  '+c.mode+' '+txt('label'));
 if(c.mode==='article'){var b=document.querySelector('#artPick button:not([disabled])');if(b)b.click();return setTimeout(tick,300);}
 go();setTimeout(tick,250);}
setTimeout(tick,1500);
