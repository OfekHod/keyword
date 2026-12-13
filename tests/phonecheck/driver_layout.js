window.KW_STARTER_GAP=3;
// Plays a level (lv=0 beginner, 1 A1 warm-up, 2 A2 warm-up) and checks every new screen with kwFit (layout.js).
// lv=t: the A1 warm-up, then a tense round: the chooser, who says it (present), the forms written, then the past
// (which tense? and who says it) with its forms, each stage checked.
// lv=m: the A1 warm-up, then the matching boards of the biggest word groups (6 to 10 words), each checked as it fills.
var TENSE=/lv=t/.test(location.search),tst=0,tp=0,tseen={},writes=0,lastG=null;
var MATCH=/lv=m/.test(location.search),mst=0,mq=null,mg='',mwait=0;
var PIC=/lv=[ps]/.test(location.search),SING=/lv=s/.test(location.search),pst=0,pq=null,pnow=null,SHOT=(location.search.match(/shot=(\w+)/)||[])[1]||'';
// lv=o: the A1 warm-up, then sentence ordering cards (the longest sentences and a few short ones; one put in a wrong order).
var ORDER=/lv=o/.test(location.search),ost=0,oq=null,oi=-1,on=0;
// every drag board must hold still from before the first drop to after the last one (kwBoardMoved, layout.js)
var bcur=null,bsnap=null,stillSeen={};function still(tag){var c=kwCurObj();if(c!==bcur){bcur=c;bsnap=kwBoardSnap();return true;}var m=kwBoardMoved(bsnap);if(m.length&&!stillSeen[tag]){stillSeen[tag]=1;log.push('MOVED '+tag+' @'+innerWidth+'x'+innerHeight+': '+m.slice(0,3).join(' ; ')+(m.length>3?' (+'+(m.length-3)+')':''));}return true;}
var P=document.createElement('pre');P.id='OUT';P.style.display='none';document.body.appendChild(P);var n=0,log=[],phase=0,last,lastS,types={},free=0,cnt=0;
window.addEventListener('error',function(e){log.push('ERR '+e.message+' @'+e.lineno)});
function go(){document.getElementById('gkGo').dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}));}
function type(v){var a=document.getElementById('answer');a.value=v;a.dispatchEvent(new Event('input',{bubbles:true}));}
function out(){P.textContent=log.join('\n');}
var fitSeen={};function fit(tag){if(fitSeen[tag])return;fitSeen[tag]=1;var r=kwFit(tag);if(r)r+=' [card pad '+getComputedStyle(document.getElementById('card')).paddingTop+' h'+Math.round(document.getElementById('card').getBoundingClientRect().height)+' kb'+Math.round((document.querySelector('.gkb')||{getBoundingClientRect:function(){return{height:0}}}).getBoundingClientRect().height)+' mq'+matchMedia('(max-height: 600px)').matches+']';log.push(r||'ok '+tag);}
function tick(){n++;out();if(n>2500){log.push('stop');return out();}
 if(phase===0){var sk0=document.querySelector('.kw-intro-full');if(sk0)fit('intro');var sk=document.querySelector('.kw-intro-full .kw-skip');if(sk){sk.click();phase=1;}return setTimeout(tick,400);}
 if(phase===1){var lv=document.querySelectorAll('.kw-level button.kw-lv');if(lv.length){fit('level');lv[TENSE||MATCH||PIC||ORDER?1:+(location.search.match(/lv=(\d)/)||[0,0])[1]].click();phase=2;}return setTimeout(tick,400);}
 var nm=document.querySelector('.kw-level input.kw-name');if(nm){nm.value='Lina';log.push('NAME asked');document.querySelector('.kw-level .re-row button').click();return setTimeout(tick,400);}
 var o=document.querySelector('.round-end');if(o){if(o!==lastS){lastS=o;var t=o.querySelector('h2').textContent;fit('screen:'+(/done/.test(t)?'end':'intro'));log.push('SCREEN '+t+(free?' (after '+free+' free cards)':''));free=0;if((TENSE||MATCH||PIC||ORDER)&&/Warm-up.* done/.test(t)&&!tst&&!mst&&!pst&&!ost){if(PIC)pst=1;else if(MATCH)mst=1;else if(ORDER)ost=1;else tst=1;o.querySelector('button').click();return setTimeout(tick,500);}if(/(Step 4|Warm-up).* done/.test(t)&&!TENSE&&!MATCH){log.push('types seen: '+JSON.stringify(types)+' answers '+cnt+' free '+free+' mode '+(function(){for(var i=0;i<localStorage.length;i++){var k=localStorage.key(i);if(/v1$/.test(k)){try{return JSON.parse(localStorage.getItem(k)).mode}catch(e){}}}})());return out();}}o.querySelector('button').click();return setTimeout(tick,500);}
 var c=kwCur(),cur=kwCurObj(),g=kwVerb().group;
 if(PIC&&pst){var r0=picTick(c,cur);if(r0<0)return out();if(r0)return setTimeout(tick,r0);}
 if(cur&&cur.pic&&cur.pic.single&&!pst){if(cur!==last){last=cur;fit('single-'+cur.pic.f);log.push('SINGLE '+cur.pic.f+(g?' in '+g.id:' free')+': '+cur.pic.chips.map(function(x){return x.w.id+(x.ok?'+':'')}).join(','));picTap(false);picTap(true);}return setTimeout(tick,600);}
 if(ORDER&&ost){
  if(!oq){var L=(window.SENTENCES||[]).map(function(x,i){return [i,x[0].split(/\s+/).length]});oq=L.slice().sort(function(a,b){return b[1]-a[1]}).slice(0,4).map(function(x){return x[0]}).concat([0,1,2,3]);}
  if(cur&&cur.sort&&cur.sort.order){var so=cur.sort;
   if(c.mode==='sort'){var want=so.words[so.placed.length],it=so.items.find(function(x){return !x.placed&&x.text===want});if(on%3===1)it=so.items.filter(function(x){return !x.placed}).pop();
    if(!still('order-'+oi))return setTimeout(tick,200);fit('order-'+so.words.length+'w');it.node.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,pointerId:1}));it.node.dispatchEvent(new PointerEvent('pointerup',{bubbles:true,pointerId:1}));still('order-'+oi);
    if(c.mode!=='sort'||kwCur().mode!=='sort')fit('order-said-'+(on%3===1?'bad':'ok'));return setTimeout(tick,200);}
   fit('order-said-'+(on%3===1?'bad':'ok'));}
  if(!cur||!cur.sort||!cur.sort.order||c.mode!=='sort'){if(!oq.length){log.push('ORDER done '+on+' cards');return out();}oi=oq.shift();on++;var ok=kwSentGo('order',oi);if(!ok){log.push('ORDER no sentence '+oi);return out();}return setTimeout(tick,500);}}
 if(MATCH&&mst){
  if(!mq)mq=(window.GROUPS||[]).filter(function(x){return x.words.length>=6}).sort(function(a,b){return b.words.length-a.words.length||b.words.join('').length-a.words.join('').length}).slice(0,8).map(function(x){return x.id});
  if(mst===1||(cur&&cur.sort&&cur.sort.match&&c.mode==='sorted')||(mst===2&&!(cur&&cur.sort&&cur.sort.match)&&++mwait>8)){
   if(!mq.length){log.push('MATCH done');return out();}mg=mq.shift();mwait=0;mst=2;var ws=kwGroupGo(mg);log.push('MATCH '+mg+' '+(ws?ws.length:0)+' words');return setTimeout(tick,500);}}
 if(TENSE&&tst>0){var r=tenseTick(c,cur);if(r<0)return out();if(r)return setTimeout(tick,r);}
 if(cur&&cur.sort&&cur.sort.match){var tl=Array.from(document.querySelectorAll('#verbSort .vs-tiles .vs-tile'));if(c.mode==='sort'&&tl.length){fit('match'+(mg?'-'+mg+'-':'')+tl.length);if(!still('match-'+mg))return setTimeout(tick,200);var t=tl[0],it=cur.sort.items.find(function(i){return i.node===t});t.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,pointerId:1}));t.dispatchEvent(new PointerEvent('pointerup',{bubbles:true,pointerId:1}));cur.sort.places.find(function(p){return p.key===it.text}).node.click();still('match-'+mg);if(tl.length===2)fit('match-end'+mg);return setTimeout(tick,250);}go();return setTimeout(tick,400);}
 if(cur&&cur!==last){setTimeout(function(){fit((cur.ss?'ss-'+cur.ss.part+'-'+c.mode:c.mode+(c.stage?'-'+c.stage:'')+'-'+(c.dir||'')));},60);}
 if(cur&&cur.ss){if(cur!==last){last=cur;cnt++;var k=cur.ss.part+(cur.ss.part==='listen'?(kwCur().mode==='tiles'?'-pick':'-type'):'');if(!types[k]){log.push('  first '+k+': prompt "'+document.getElementById('prompt').textContent+'" sub "'+document.getElementById('sub').textContent+'" text "'+cur.ss.text+'"');}types[k]=(types[k]||0)+1;
   if(kwCur().mode==='tiles'){if(cur.ss.part==='listen'){var b=Array.from(document.querySelectorAll('#verbSort .ss-pick')).find(function(x){return x.textContent===cur.ss.text});if(b)b.click();}
     else{var ssPlay=function(){if(!still('ss-'+cur.ss.part))return setTimeout(ssPlay,200);cur.ss.text.replace(/[¿?¡!;.,]/g,'').trim().split(/\s+/).forEach(function(x){var t=Array.from(document.querySelectorAll('#verbSort .vs-tiles .vs-tile')).find(function(y){return y.textContent===x});if(t)t.click();still('ss-'+cur.ss.part);});setTimeout(function(){if(types[k]===1)log.push('    → '+document.getElementById('sub').innerText.replace(/\n/g,' | '));go();setTimeout(tick,300);},300);};ssPlay();return;}
     setTimeout(function(){if(types[k]===1)log.push('    → '+document.getElementById('sub').innerText.replace(/\n/g,' | '));go();setTimeout(tick,300);},300);return;}
   if(kwCur().mode==='question'){type(cur.ss.part==='listen'?cur.ss.text.replace(/[.!?]/g,'').toLowerCase():cur.ss.text);setTimeout(function(){go();setTimeout(function(){if(types[k]===1)log.push('    → '+document.getElementById('sub').innerText.replace(/\n/g,' | '));go();setTimeout(tick,300);},300);},550);return;}}
   go();return setTimeout(tick,300);}
 if(cur!==last&&c.id){last=cur;cnt++;if(!(g&&/^starter/.test(g.id)))free++;}
 if(c.mode==='question'&&c.id){type(c.dir==='e2d'?c.de:String(c.en).replace(/\s*\([^)]*\)/g,'').split(/[,;]/)[0]);go();return setTimeout(tick,250);}
 if(c.mode==='intro'&&c.stage==='guess'){type(String(c.en).replace(/\s*\([^)]*\)/g,'').split(/[,;]/)[0]);go();return setTimeout(tick,250);}
 if(c.mode==='intro'||c.mode==='copy'){type(c.de||'');go();return setTimeout(tick,250);}
 go();setTimeout(tick,250);}
// one step of the tense round; returns the wait before the next tick, or 0 to let the regular play answer the card
function tenseTick(c,cur){
 if(tst===1){var id=kwTenseCard(null,0);log.push('TENSE '+id);tst=2;return 400;}
 if(tst===2&&tseen['people-p0']&&writes>=1){var id2=kwTenseCard(null,1);log.push('TENSE '+id2);tst=3;tp=1;return 400;}
 if(tst===3&&tseen['tense2-p1']&&tseen['people-p1']&&writes>=2){tst=9;log.push('TENSE done: '+JSON.stringify(tseen)+' writes '+writes+' after '+n+' ticks');out();return -1;}
 if(tst===9)return -1;
 if(n>2400){log.push('TENSE incomplete: '+JSON.stringify(tseen)+' writes '+writes);tst=9;out();return -1;}
 if(c.mode==='group'){fit('tense-chooser-p'+tp);var b=document.querySelector('#groupCard .gc-go');if(b)b.click();return 300;}
 if(cur&&cur.sort&&!cur.sort.match){var k=String(cur.sort.kind).split('.')[0]+'-p'+(/#(\d)/.exec(cur.sort.id)||[0,0])[1];
  if(c.mode==='sort'){fit('tense-'+k+'-sort');var it=cur.sort.items.find(function(i){return !i.done});if(!it)return 200;
   var pl=cur.sort.places.find(function(p){return p.many?it.ok.indexOf(p.key)>=0:p.key===it.text&&!p.taken;});if(!still('tense-'+k))return 200;
   it.node.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,pointerId:1}));it.node.dispatchEvent(new PointerEvent('pointerup',{bubbles:true,pointerId:1}));pl.node.click();still('tense-'+k);
   if(cur.sort.items.filter(function(i){return !i.done}).length===1)fit('tense-'+k+'-half');return 250;}
  if(c.mode==='sorted'){fit('tense-'+k+'-sorted');tseen[k]=(tseen[k]||0)+1;go();return 400;}}
 if(cur&&cur.gram&&cur.gram.verb){
  if(cur!==lastG&&c.mode==='question'){lastG=cur;fit('tense-write');type(cur.gram.gaps.join(' '));setTimeout(go,300);writes++;return 700;}
  fit('tense-write-checked');go();return 400;}
 return 0;}
// one step of the picture cards: a picture shown, checked; a right and a wrong chip tapped, checked; the rest found; on to the next
function picTap(ok){var cur=kwCurObj(),ch=cur&&cur.pic&&cur.pic.chips.filter(function(x){return x.ok===ok&&!x.found&&!x.tried})[0];if(ch)ch.node.click();return ch;}
function picTick(c,cur){
 if(pst===1){pq=SHOT?[SHOT]:SING?(window.KW_SINGLES||[]).map(function(x){return x.f}):['b10','b01','b28','b41','b19','b35','b05','b07','b15'];pst=2;return 2000;}   // the end screen of the warm-up is gone first
 if(pst===2){if(!pq.length){log.push('PIC done');return -1;}var nm=pq.shift(),r=SING?kwSingleGo(nm):kwPicGo(nm);if(!r){log.push('PIC '+nm+' none');return 100;}
   pnow=r.f;log.push('PIC '+r.f+' right '+r.right.join(',')+' wrong '+r.wrong.join(','));pst=3;return 600;}
 if(pst===3&&SING){fit('pic-'+pnow+'-start');var b1=picTap(false);log.push('  tapped '+(b1&&b1.w.id)+' wrong · '+document.querySelector('#picCard .pic-chip.shown .pic-en').textContent+(document.querySelector('#picCard .pic-chip.tried')?' (red)':''));pst=6;return 600;}
 if(pst===6){fit('pic-'+pnow+'-wrong');var a1=picTap(true);log.push('  tapped '+(a1&&a1.w.id)+' right, done '+kwCurObj().pic.done+' · translations: '+Array.from(document.querySelectorAll('#picCard .pic-chip.shown .pic-en')).map(function(e){return e.textContent}).join(' / '));if(SHOT){window.setTimeout=function(){};log.push('SHOT ready');pst=9;return -1;}fit('pic-'+pnow+'-done');pst=5;return 3500;}
 if(pst===3){fit('pic-'+pnow+'-start');var a=picTap(true),b=picTap(false);log.push('  tapped '+(a&&a.w.id)+' ok, '+(b&&b.w.id)+' wrong · translations: '+Array.from(document.querySelectorAll('#picCard .pic-chip.shown .pic-en')).map(function(e){return e.textContent}).join(' / '));pst=4;return 500;}
 if(pst===4){fit('pic-'+pnow+'-mid');if(SHOT){log.push('SHOT ready');pst=9;return -1;}var k=0;while(picTap(true))k++;log.push('  found the rest ('+k+'), done '+kwCurObj().pic.done+' button '+document.getElementById('gkGo').textContent);fit('pic-'+pnow+'-done');pst=5;return 3500;}
 if(pst===5){log.push('  then '+kwCur().mode+(kwCurObj()&&kwCurObj().pic?' (still the picture)':''));pst=2;return 100;}
 return -1;}
setTimeout(tick,1500);
