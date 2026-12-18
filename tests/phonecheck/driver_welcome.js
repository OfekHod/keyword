// Circles (rounds.js): a new A1 game: the introductions' card (pictures), the warm-up played, Circle 1's card in place of the
// warm-up's end card; then five friends made (the phone call that rings after the 4th is marked done, so it stays away) (their meaning put at step 5): each one celebrated (kwParty), the circle's
// end card (its friends, the words met) and its choice (Meet new friends: more new words today, Circle 2's card).
// stop=start|party|done: stop there (for a screenshot); intro: the introductions' card, its words frozen mid-fold (fz=ms: when); welcome:
// the welcome back card, its words all in. Without stop=welcome: Warm up is pressed and the warm-up played to its end card.
try{localStorage.setItem('kw.call.de','{"s":"done"}')}catch(e){}
var STOP=(location.search.match(/stop=(\w+)/)||[])[1]||'',cst=0,cw=0,made=[],CID=(window.KW_COURSE||{}).id||'de',t1=0,wuOn=0,wuBase=null;
// the words folded in and the words said (from the card's coming), and the light on them
function flog(){log.push('  fold: '+(window.KW_FOLD_LOG||[]).map(function(e){return e.id+' @'+(e.at-t1)}).join(', '));log.push('  said: '+(window.KW_SOUNDS||[]).map(function(e){return e.text+' @'+(e.at-t1)+' ('+e.via+')'}).join(', '));}
function cdone(){log.push('DONE');out();}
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
 if(c.mode==='note'&&cur&&cur.note&&/^circle/.test(cur.note.kind||'')){var cn=cur.note;
   if(seen(cur,'NOTE   ['+cn.kind+'] '+cn.label+' / '+cn.title+' / '+cn.sub+(cn.circle&&cn.circle.close?' · close: '+cn.circle.close.map(function(x){return x.id+' '+x.read+'/'+x.write}).join(', '):'')+(cn.circle&&cn.circle.friends?' · friends: '+cn.circle.friends.join(', ')+' · met '+cn.circle.met.length:''))){
     var dots=document.querySelectorAll('.s-friends .circ u');var S0=kwLad();log.push('  header dots '+dots.length+' lit '+document.querySelectorAll('.s-friends .circ u.on').length+' · header friends '+document.querySelector('.s-friends b').textContent+' · ladder friends '+Object.keys(S0.words).filter(function(id){var it=S0.items[id+'|d2e'];return it&&it.step>=5}).join(','));}
   if(cn.kind==='circle'&&cst===0){if(STOP==='start'){window.KW_FOLD_LOG=window.KW_FOLD_LOG||[];setTimeout(function(){log.push('  closest folded in: '+document.querySelectorAll('.cv-close .cv-row.in').length+' of '+document.querySelectorAll('.cv-close .cv-row').length);document.getAnimations().forEach(function(x){try{x.finish()}catch(e){}});cdone();},7500);return;}cst=1;document.querySelector('#groupCard .gc-go').click();return setTimeout(tick,500);}
   if(cn.kind==='circle-done'){var lim=kwLad().dayLimit;log.push('  buttons: '+[].map.call(document.querySelectorAll('#groupCard button'),function(b){return b.textContent}).join(' | '));if(STOP==='done'){var t0=Date.now(),snap=function(){var ts=[].map.call(document.querySelectorAll('.cv-friend'),function(t){var an=t.getAnimations()[0];return (t.classList.contains('in')?'in':'--')+':'+(+getComputedStyle(t).opacity).toFixed(2)+(an?'/'+an.playState+'@'+Math.round(an.currentTime):'')});
  log.push('  t+'+(Date.now()-t0)+'ms tiles '+ts.join(' ')+' · seals '+document.querySelectorAll('.cv-seal').length+' · go opacity '+(+getComputedStyle(document.querySelector('#groupCard .gc-go')).opacity).toFixed(2)+' · sub '+(+getComputedStyle(document.querySelector('#sub')).opacity).toFixed(2));};
  [300,2400,4300,5600,6600,7600].forEach(function(ms){setTimeout(snap,ms)});setTimeout(function(){var cm=document.querySelector('.cv-met');log.push('  head: '+(cm?cm.previousElementSibling.textContent:'(no words met)')+' chips in '+document.querySelectorAll('.cv-chip.in').length+'/'+document.querySelectorAll('.cv-chip').length);document.getAnimations().forEach(function(x){try{x.finish()}catch(e){}});log.push('  finished:');snap();cdone();},7800);return;}document.querySelector('#groupCard .gc-go').click();setTimeout(function(){log.push('  after Meet new friends: dayLimit '+lim+' -> '+kwLad().dayLimit+', holdNew '+!!kwLad().holdNew+', next note '+(kwNote()?kwNote().kind+' '+kwNote().label+' goal '+kwNote().circle.goal+' prev '+JSON.stringify(kwNote().circle.prev):'none'));cdone();},800);return;}
   document.querySelector('#groupCard .gc-go').click();return setTimeout(tick,500);}
 if(cst===1&&c.mode!=='note'&&!document.querySelector('.fp')&&!window.wbDone){window.wbDone=1;   // back after two hours: the welcome back card, its warm-up words folding in (each said), then the warm-up played
   var d=JSON.parse(localStorage.getItem('keyword.days.'+CID)||'null');log.push('days before '+JSON.stringify(d));
   localStorage.setItem('keyword.days.'+CID,JSON.stringify({last:new Date().toDateString(),run:3}));localStorage.setItem('keyword.active.'+CID,String(Date.now()-2*3600000));kwLad().items[Object.keys(kwLad().words)[0]+'|d2e'].step=5;kwLad().park={};KW_CIRCLE_TICK();   // (the words resting after misses: rested)
   window.KW_FOLD_LOG=[];window.KW_SOUNDS=[];t1=Date.now();kwNext();
   setTimeout(function(){var nt=kwNote()||{};log.push('WELCOME label '+txt('label')+' / '+txt('prompt')+' / '+txt('sub')+' · run '+((document.querySelector('.cv-run')||{}).textContent)+' · circle bar '+!!document.querySelector('#groupCard .cv-segs')+' · pips '+document.querySelectorAll('#groupCard .cv-bar').length+' · buttons '+[].map.call(document.querySelectorAll('#groupCard button'),function(b){return b.textContent}).join(' | ')+' · days '+localStorage.getItem('keyword.days.'+CID));
     var S2=kwLad();log.push('  warm-up words: '+[].map.call(document.querySelectorAll('.cv-warm .cv-row'),function(r){return r.querySelector('b').textContent}).join(', ')+' · (meaning steps '+((nt.circle||{}).warm||[]).map(function(id){var it=S2.items[id+'|d2e'];return id+' '+it.step+(it.due<=S2.n?' due':'')}).join(', ')+')');
     setTimeout(function(){log.push('  folded in so far: '+document.querySelectorAll('.cv-warm .cv-row.in').length+' of '+document.querySelectorAll('.cv-warm .cv-row').length+' · lit now: '+document.querySelectorAll('.cv-warm .kw-lit').length);},2400);
     if(STOP==='welcome'){setTimeout(function(){flog();document.getAnimations().forEach(function(x){try{x.finish()}catch(e){}});cdone();},7000);return;}
     setTimeout(function(){flog();var wids=(nt.circle||{}).warm||[];wuBase={};wids.forEach(function(id){wuBase[id]=S2.items[id+'|d2e'].step});document.querySelector('#groupCard .gc-go').click();wuOn=1;log.push('  Warm up pressed: group '+JSON.stringify(kwVerb().group&&kwVerb().group.id));setTimeout(tick,500);},7000);},1000);return;}
 if(cst===1&&!wuOn&&c.mode!=='note'&&!document.querySelector('.fp')){   // Circle 1 on: make a friend, the next one after its celebration
   if(made.length<5){var S=kwLad(),ids=Object.keys(S.words).filter(function(id){var it=S.items[id+'|d2e'];return it&&it.step>=1&&it.step<5&&made.indexOf(id)<0;});
     if(ids.length){var id=ids[0];made.push(id);S.items[id+'|d2e'].step=5;log.push('FRIEND '+id);cw=0;kwNext();return setTimeout(tick,1500);}}
 }
 var fp=document.querySelector('.fp');if(fp&&!fp.kwSeen){fp.kwSeen=1;fp.kwAt=Date.now();var o=kwParty();log.push('PARTY  '+(o?o.id+' '+o.made+'/'+o.goal+' circle '+o.n:'?')+' · '+fp.querySelector('.fp-kick').textContent+' / '+fp.querySelector('.fp-title').textContent+' / word '+fp.querySelector('.fp-word').textContent+' pic '+!!fp.querySelector('.fp-pic'));
   setTimeout(function(){log.push('  2.5s: count "'+fp.querySelector('.fp-count').textContent+'" left "'+fp.querySelector('.fp-left').textContent+'" segs full '+fp.querySelectorAll('.fp-seg.full').length+' · header lit '+document.querySelectorAll('.s-friends .circ u.on').length);
     if(STOP==='party'&&made.length===1)return cdone();var gone=function(){if(document.querySelector('.fp'))return setTimeout(gone,200);log.push('  party went on by itself at '+(Date.now()-fp.kwAt)+'ms');if(made.length>=3)kwNext();tick();};setTimeout(gone,200);},5100);return;}
 if(fp)return setTimeout(tick,300);
 if(wuOn&&c.mode==='note'&&cur&&cur.note&&!kwVerb().group){var we=cur.note,S3=kwLad();log.push('NOTE   '+we.label+' / '+we.title+' / '+we.sub+' · buttons '+[].map.call(document.querySelectorAll('#groupCard button'),function(b){return b.textContent+(b.offsetParent?'':' (hidden)')+' .'+b.className}).join(' | '));
   log.push('  meaning steps: '+Object.keys(wuBase).map(function(id){return id+' '+wuBase[id]+'→'+S3.items[id+'|d2e'].step}).join(', '));document.querySelector('#groupCard .gc-go').click();
   setTimeout(function(){var k2=kwCur();log.push('  then: '+k2.mode+(k2.card?' '+k2.card:'')+(k2.de?' · '+k2.de:'')+' · group '+JSON.stringify(kwVerb().group)+' · lagoon queued '+kwLad().queue.some(function(q){return q.type==='lagoon'}));cdone();},900);return;}
 if(STOP==='intro'&&c.mode==='note'&&cur&&cur.note&&document.querySelector('.nc-list li')){var ni=cur.note;t1=Date.now();window.KW_FOLD_LOG=[];window.KW_SOUNDS=[];   // a step's card, its words mid-fold: frozen after the second
   setTimeout(function(){ni.gone=true;flog();log.push('NOTE   '+ni.label+' / '+ni.title+' · folded in '+document.querySelectorAll('.nc-list li.in').length+' of '+document.querySelectorAll('.nc-list li').length+' · lit '+document.querySelectorAll('.nc-list li.kw-lit').length);document.getAnimations().forEach(function(x){try{x.finish()}catch(e){}});cdone();},+((location.search.match(/fz=(\d+)/)||[])[1]||2300));return;}
 if(c.mode==='note'&&cur&&cur.note){var nt=cur.note;if(seen(cur,'NOTE   '+nt.label+' / '+nt.title+(document.querySelector('.nc-pic')?' [pics '+document.querySelectorAll('.nc-pic').length+']':'')+(nt.ids&&nt.ids.length?' · '+nt.ids.join(', '):''))){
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
