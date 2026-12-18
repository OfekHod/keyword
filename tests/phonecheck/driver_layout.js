window.KW_STARTER_GAP=3;
// Plays a level (lv=0 beginner, 1 A1 warm-up, 2 A2 warm-up) and checks every new screen with kwFit (layout.js).
// lv=t: the A1 warm-up, then a tense round: the chooser, who says it (present), the forms written, then the past
// (which tense? and who says it) with its forms, each stage checked.
// lv=m: the A1 warm-up, then the matching boards of the biggest word groups (6 to 10 words), each checked as it fills.
var TENSE=/lv=t/.test(location.search),tst=0,tp=0,tseen={},writes=0,lastG=null;
var MATCH=/lv=m/.test(location.search),mst=0,mq=null,mg='',mwait=0;
var PIC=/lv=[ps]/.test(location.search),SING=/lv=s/.test(location.search),pst=0,pq=null,pnow=null,SHOT=(location.search.match(/shot=(\w+)/)||[])[1]||'';
// lv=o: the A1 warm-up, then sentence ordering cards (the longest sentences and a few short ones; one put in a wrong order).
var ORDER=/lv=o/.test(location.search),ost=0,oq=null,oi=-1,on=0,ssWrong=0,ssWrongCard=null;
// [en-qa] the English courses (en, eh): their own pairs (en-qa.js), the first words and the level-1 pairs' words made friends.
// lv=q: the A1 warm-up, then question and answer cards (kwQaGo): each form (tiles, pick, type, free) of a short and a long pair,
// checked at its start, half-way and done; one wrong tile on a pick card, one wrong typed answer. First, a round as the game
// brings it: the first words made friends (kwAdopt), a sentence round due, the questions' turn; then the next round is sentences.
// SHOT=tiles|pick|type|free|pickdone|typedone: one card (of a middle pair, or pair=N of qa.js), stopped there for a screenshot.
var QAC=/lv=q/.test(location.search),qst=0,qq=null,qcur=null,qstep=0,qnat=0,QPAIR=(location.search.match(/pair=(\d+)/)||[])[1];
// every drag board must hold still from before the first drop to after the last one (kwBoardMoved, layout.js)
var bcur=null,bsnap=null,stillSeen={};function still(tag){var c=kwCurObj();if(c!==bcur){bcur=c;bsnap=kwBoardSnap();return true;}var m=kwBoardMoved(bsnap);if(m.length&&!stillSeen[tag]){stillSeen[tag]=1;log.push('MOVED '+tag+' @'+innerWidth+'x'+innerHeight+': '+m.slice(0,3).join(' ; ')+(m.length>3?' (+'+(m.length-3)+')':''));}return true;}
var P=document.createElement('pre');P.id='OUT';P.style.display='none';document.body.appendChild(P);var n=0,log=[],phase=0,last,lastS,types={},free=0,cnt=0;
window.addEventListener('error',function(e){log.push('ERR '+e.message+' @'+e.lineno)});
function go(){document.getElementById('gkGo').dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}));}
function type(v){var a=document.getElementById('answer'),pf=document.getElementById('hintPrefix'),px=pf?pf.textContent:'';if(px&&v&&v.toLowerCase().indexOf(px.toLowerCase())===0)v=v.slice(px.length);a.value=v;a.dispatchEvent(new Event('input',{bubbles:true}));}
function out(){P.textContent=log.join('\n');}
var fitSeen={};function fit(tag){if(fitSeen[tag])return;fitSeen[tag]=1;var r=kwFit(tag);if(r)r+=' [card pad '+getComputedStyle(document.getElementById('card')).paddingTop+' h'+Math.round(document.getElementById('card').getBoundingClientRect().height)+' kb'+Math.round((document.querySelector('.gkb')||{getBoundingClientRect:function(){return{height:0}}}).getBoundingClientRect().height)+' mq'+matchMedia('(max-height: 600px)').matches+']';log.push(r||'ok '+tag);}
function tick(){n++;out();if(n>2500){log.push('stop');return out();}
 if(phase===0){var sk0=document.querySelector('.kw-intro-full');if(sk0)fit('intro');var sk=document.querySelector('.kw-intro-full .kw-skip');if(sk){sk.click();phase=1;}return setTimeout(tick,400);}
 if(phase===1){var lv=document.querySelectorAll('.kw-level button.kw-lv');if(lv.length){fit('level');var want=TENSE||MATCH||PIC||ORDER||QAC?1:+(location.search.match(/lv=(\d)/)||[0,0])[1];while(want>0&&lv[want]&&lv[want].disabled)want--;log.push('LEVELS '+Array.from(lv).map(function(x){return x.textContent+(x.disabled?' off':' on')}).join(', ')+' · picked '+lv[want].textContent);lv[want].click();phase=2;}return setTimeout(tick,400);}
 var nm=document.querySelector('.kw-level input.kw-name');if(nm){nm.value='Lina';log.push('NAME asked');document.querySelector('.kw-level .re-row button').click();return setTimeout(tick,400);}
 var o=(document.querySelector('.round-end')||(window.kwNoteEl&&kwNoteEl()));if(o){if(o!==lastS){lastS=o;var t=o.querySelector('h2').textContent;fit('screen:'+(/done|הושלם/.test(t)?'end':'intro'));log.push('SCREEN '+t+(free?' (after '+free+' free cards)':''));free=0;if((TENSE||MATCH||PIC||ORDER||QAC)&&/(Warm-up|Aufwärmen).* (done|geschafft)|חימום.* הושלם/.test(t)&&!tst&&!mst&&!pst&&!ost&&!qst){if(PIC)pst=1;else if(MATCH)mst=1;else if(ORDER)ost=1;else if(QAC)qst=1;else tst=1;o.querySelector('button').click();return setTimeout(tick,500);}if(/(Step 4|Warm-up).* done|(שלב 4|חימום).* הושלם/.test(t)&&!TENSE&&!MATCH){log.push('types seen: '+JSON.stringify(types)+' answers '+cnt+' free '+free+' mode '+(function(){for(var i=0;i<localStorage.length;i++){var k=localStorage.key(i);if(/v1$/.test(k)){try{return JSON.parse(localStorage.getItem(k)).mode}catch(e){}}}})());return out();}}o.querySelector('button').click();return setTimeout(tick,500);}
 var c=kwCur(),cur=kwCurObj(),g=kwVerb().group;
 if(QAC&&qst){var rq=qaTick(c,cur);if(rq<0)return out();if(rq)return setTimeout(tick,rq);}
 if(PIC&&pst){var r0=picTick(c,cur);if(r0<0)return out();if(r0)return setTimeout(tick,r0);}
 if(cur&&cur.pic&&cur.pic.single&&!pst){if(cur!==last){last=cur;fit('single-'+cur.pic.f);log.push('SINGLE '+cur.pic.f+(g?' in '+g.id:' free')+': '+cur.pic.chips.map(function(x){return x.w.id+(x.ok?'+':'')}).join(','));picTap(false);picTap(true);}return setTimeout(tick,600);}
 if(ORDER&&ost){
  // the cards: one with an accepted other order (followed), one with two wrong taps first, one placed by dragging, then the longest and a few short ones
  if(!oq){var S=window.SENTENCES||[],alt=-1;for(var q=0;q<S.length&&alt<0;q++){var ws=kwOrderTiles(S[q][0],S[q][1]);if(kwOrderOrders(S[q][0],ws).length>1)alt=q;}
   var L=S.map(function(x,i){return [i,x[0].split(/\s+/).length]});oq=(alt>=0?[alt]:[]).concat([5,6],L.slice().sort(function(a,b){return b[1]-a[1]}).slice(0,3).map(function(x){return x[0]}),[0,1,2]);
   if(alt<0)log.push('ORDER no sentence with another order');}
  if(cur&&cur.sort&&cur.sort.order){var so=cur.sort,plan=so.kwPlan||(so.kwPlan={alt:on===1&&so.orders.length>1,wrong:on===2?2:0,drag:on===3,taps:0});
   var o=so.en||so;if(so.en&&!plan.en){plan.en=1;bsnap=kwBoardSnap();plan.wrong=cur.sent.ear&&on===2?1:0;fit('order-en-'+o.words.length+'w');}
   if(so.en&&so.en.choice&&c.mode==='sort'){var opts=[].slice.call(so.en.tiles.querySelectorAll('.en-opt'));fit('order-en-choice');
    if(opts.length!==2)log.push('ORDER English choice: '+opts.length+' options');
    if(plan.wrong>0){plan.wrong=0;var wb=opts.find(function(b){return !b.dataset.right});if(wb){var m5=so.en.miss;wb.click();var rb=opts.find(function(b){return b.dataset.right});log.push('ORDER English wrong choice: '+(so.en.miss===m5+1&&!so.checked?'stayed, slip counted':'ENDED or no slip')+(rb&&rb.classList.contains('yes')?', the right one nods':', NO NOD'));return setTimeout(tick,500);}}
    var rb2=opts.find(function(b){return b.dataset.right});if(rb2)rb2.click();else{log.push('ORDER English choice: no right option');return out();}return setTimeout(tick,400);}
   var path=plan.alt&&o===so?so.orders[1]:o.words,nx=o.placed.length;
   if(c.mode==='sort'){if(!still('order-'+oi))return setTimeout(tick,200);fit('order-'+o.words.length+'w');
    var pick;
    if(plan.wrong>0){pick=o.items.find(function(x){return !x.placed&&!o.orders.some(function(w){return w.slice(0,nx).join(' ')===o.placed.map(function(y){return y.text}).join(' ')&&w[nx]===x.text})});plan.wrong--;
     if(pick){var b4=o.placed.length,m4=o.miss;pick.node.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,pointerId:1}));pick.node.dispatchEvent(new PointerEvent('pointerup',{bubbles:true,pointerId:1}));
      var nod=o!==so&&o.items.some(function(x){return x.node.classList.contains('yes')});log.push('ORDER '+(o!==so?'English ':'')+'wrong tap "'+pick.text+'": '+(o.placed.length===b4&&o.miss===m4+1&&pick.node.parentNode===o.tiles?'stayed, slip counted':'LANDED or no slip')+' (slips '+o.miss+')'+(o!==so?(nod?', the right one nods':', NO NOD'):''));return setTimeout(tick,500);}}
    pick=o.items.find(function(x){return !x.placed&&x.text===path[nx]});
    if(!pick){log.push('ORDER no tile for "'+path[nx]+'"');return out();}
    if(plan.drag){var r=pick.node.getBoundingClientRect(),X=r.left+5,Y=r.top+5;pick.node.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,pointerId:1,clientX:X,clientY:Y}));pick.node.dispatchEvent(new PointerEvent('pointermove',{bubbles:true,pointerId:1,clientX:X+40,clientY:Y-60}));pick.node.dispatchEvent(new PointerEvent('pointerup',{bubbles:true,pointerId:1,clientX:X+40,clientY:Y-60}));}
    else{pick.node.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,pointerId:1}));pick.node.dispatchEvent(new PointerEvent('pointerup',{bubbles:true,pointerId:1}));}
    if(!pick.placed){log.push('ORDER right '+(plan.drag?'drag':'tap')+' "'+pick.text+'" did not land');return out();}
    if(kwCur().mode==='sort'&&!(so.en&&!so.en.placed.length))still('order-'+oi);return setTimeout(tick,kwCur().mode==='sort'?200:400);}
   if(!plan.said){plan.said=1;fit('order-said');var vb=document.querySelector('.ord-said-box');log.push('ORDER card '+on+(plan.alt?' (other order)':on===2?' (2 wrong taps)':plan.drag?' (dragged)':'')+(cur.sent.ear?' heard':'')+': "'+(vb?vb.innerText.replace(/\n/g,' | '):'')+'" slips '+so.miss+' line '+so.places[0].node.className+' ladder '+JSON.stringify(kwLad().sents[cur.sent.de]||null));}}
  if(!cur||!cur.sort||!cur.sort.order||c.mode!=='sort'){if(!oq.length){log.push('ORDER done '+on+' cards');return out();}oi=oq.shift();on++;var ok=kwSentGo('order',oi,on%2===0);if(!ok){log.push('ORDER no sentence '+oi);return out();}return setTimeout(tick,500);}}
 if(MATCH&&mst){
  if(!mq)mq=(window.GROUPS||[]).filter(function(x){return x.words.length>=6}).sort(function(a,b){return b.words.length-a.words.length||b.words.join('').length-a.words.join('').length}).slice(0,8).map(function(x){return x.id});
  if(mst===1||(cur&&cur.sort&&cur.sort.match&&c.mode==='sorted')||(mst===2&&!(cur&&cur.sort&&cur.sort.match)&&++mwait>8)){
   if(!mq.length){log.push('MATCH done');return out();}mg=mq.shift();mwait=0;mst=2;var ws=kwGroupGo(mg);log.push('MATCH '+mg+' '+(ws?ws.length:0)+' words');return setTimeout(tick,500);}}
 if(TENSE&&tst>0){var r=tenseTick(c,cur);if(r<0)return out();if(r)return setTimeout(tick,r);}
 if(cur&&cur.sort&&cur.sort.match){var tl=Array.from(document.querySelectorAll('#verbSort .vs-tiles .vs-tile'));if(c.mode==='sort'&&tl.length){fit('match'+(mg?'-'+mg+'-':'')+tl.length);if(!still('match-'+mg))return setTimeout(tick,200);var t=tl[0],it=cur.sort.items.find(function(i){return i.node===t});t.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,pointerId:1}));t.dispatchEvent(new PointerEvent('pointerup',{bubbles:true,pointerId:1}));cur.sort.places.find(function(p){return p.key===it.text}).node.click();still('match-'+mg);if(tl.length===2)fit('match-end'+mg);return setTimeout(tick,250);}go();return setTimeout(tick,400);}
 if(cur&&cur!==last){setTimeout(function(){fit((cur.ss?'ss-'+cur.ss.part+'-'+c.mode:c.mode+(c.stage?'-'+c.stage:'')+'-'+(c.dir||'')));},60);}
 if(cur&&cur.ss){if(cur!==last){last=cur;cnt++;var k=cur.ss.part+(cur.ss.part==='listen'?(kwCur().mode==='tiles'?'-pick':'-type'):'');if(!types[k]){log.push('  first '+k+': prompt "'+document.getElementById('prompt').textContent+'" sub "'+document.getElementById('sub').textContent+'" text "'+cur.ss.text+'"');}types[k]=(types[k]||0)+1;
   if(kwCur().mode==='tiles'){if(cur.ss.part==='listen'){var b=Array.from(document.querySelectorAll('#verbSort .ss-pick')).find(function(x){return x.textContent===cur.ss.text});if(b)b.click();}
     else{var ssPlay=function(){if(!still('ss-'+cur.ss.part))return setTimeout(ssPlay,200);if(!ssWrong){ssWrong=1;var words0=cur.ss.text.replace(/[¿?¡!;.,]/g,'').trim().split(/\s+/),wt=Array.from(document.querySelectorAll('#verbSort .vs-tiles .vs-tile')).find(function(y){return y.textContent!==words0[0]});if(wt){wt.click();log.push('SS wrong tap "'+wt.textContent+'": '+(wt.parentNode.classList.contains('vs-tiles')?'stayed':'LANDED'));ssWrongCard=cur;}}cur.ss.text.replace(/[¿?¡!;.,]/g,'').trim().split(/\s+/).forEach(function(x){var t=Array.from(document.querySelectorAll('#verbSort .vs-tiles .vs-tile')).find(function(y){return y.textContent===x});if(t)t.click();still('ss-'+cur.ss.part);});setTimeout(function(){if(types[k]===1)log.push('    → '+document.getElementById('sub').innerText.replace(/\n/g,' | '));if(ssWrongCard===cur){ssWrongCard=null;var vv=document.querySelector('#verbSort .ord-said');log.push('SS card after 1 slip: "'+(vv?vv.innerText.replace(/\n/g,' | '):'')+'" line '+document.querySelector('#verbSort .ss-line').className);}go();setTimeout(tick,300);},300);};ssPlay();return;}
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
 if(cur&&cur.sort&&!cur.sort.match&&!cur.sort.order&&cur.sort.kind){var k=String(cur.sort.kind).split('.')[0]+'-p'+(/#(\d)/.exec(cur.sort.id)||[0,0])[1];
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
// one step of the question and answer cards; returns the wait before the next tick, -1 when done
function qaTap(n){n.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,pointerId:1}));n.dispatchEvent(new PointerEvent('pointerup',{bubbles:true,pointerId:1}));}
// a card done: in the game's own round, on to its next card (then the next round should be sentences); else the next forced card
function qaNext(){if(!qnat){qst=2;return 400;}var q0=kwLad().queue.length;go();
 if(q0){var c2=kwCurObj();qstep=0;qcur=['round',c2&&c2.qa?c2.qa.p.key:'?'];return 800;}
 qnat=0;var rk=kwRoundNow();for(var nk=0;nk<5&&kwNoteEl&&kwNoteEl();nk++)kwNoteEl().querySelector('button').click();var c3=kwCurObj();log.push('QA the round after: '+(c3&&c3.qa?'questions again (WRONG)':c3&&c3.sent?'sentences ('+document.getElementById('label').textContent+')':c3&&c3.gram?'grammar ('+document.getElementById('label').textContent+')':'none')+', turn '+rk);qst=2;return 600;}
function qaStop(){log.push('SHOT ready');window.setTimeout=function(){};qst=9;return -1;}
function qaTick(c,cur){
 if(qst===9)return -1;
 if(qst===1){var QEN=/^(en|eh)$/.test(KW_COURSE.id);var S0=[QEN?'Where is the station?':'Wo ist der Bahnhof?'].concat(KW_QA.PAIRS.slice().sort(function(a,b){return (b.q+b.a+b.aen).length-(a.q+a.a+a.aen).length;}).slice(0,2).map(function(x){return x.key;}));qq=[];
  if(SHOT)qq=[[SHOT.replace(/done$/,''),QPAIR?KW_QA.PAIRS[+QPAIR].key:QEN?'When does the course start?':'Wann beginnt der Kurs?']];else{['tiles','pick','type','free'].forEach(function(k){S0.forEach(function(x){qq.push([k,x]);});});qq.push(['type',QEN?'How old are you?':'Wie alt bist du?','wrong']);}
  if(!SHOT){var fw=QEN?KW_CORE[KW_COURSE.id].first.concat([].concat.apply([],KW_QA.PAIRS.filter(function(x){return x.lvl===1;}).map(function(x){return x.aids.concat(x.qids);}))):KW_CORE.de.first.concat(['heißen','wohnen','Uhr','Wetter','dort','Bahnhof','Toilette','links','gern','fahren','Stadt','Fahrrad']);kwAdopt(fw,5);
   kwRoundNow('qa');for(var nk=0;nk<5&&kwNoteEl&&kwNoteEl();nk++)kwNoteEl().querySelector('button').click();var c1=kwCurObj();
   log.push('QA natural round: '+(c1&&c1.qa?[JSON.parse(kwLadCard())].concat(kwLad().queue).map(function(x){return x.form+' '+x.key;}).join(' / '):'NOT QUESTIONS')+' · label "'+document.getElementById('label').textContent+'"');
   if(c1&&c1.qa){qnat=1;qcur=['round',c1.qa.p.key];qstep=0;qst=3;return 800;}}
  qst=2;return 2000;}
 if(qst===2){if(!qq.length){log.push('QA done');return -1;}qcur=qq.shift();qstep=0;if(!kwQaGo(qcur[0],qcur[1])){log.push('QA none '+qcur[1]);return 100;}qst=3;return 700;}
 var q=cur&&cur.qa;if(!q){log.push('QA lost the card ('+c.mode+')');qst=2;return 100;}
 var tag='qa-'+qcur[0]+'-p'+KW_QA.PAIRS.indexOf(q.p)+(qcur[2]?'-wrong':''),conf=function(){var r=kwLad().qas[q.p.key];return r?'step '+r.step:'-';};
 if(q.kind==='tiles'){var so=cur.sort;
  if(c.mode==='sort'){fit(tag);if(!still(tag))return 200;var nx=so.placed.length,pk=so.items.find(function(x){return !x.placed&&x.text===so.words[nx];});if(!pk){log.push('QA no tile '+so.words[nx]);qst=2;return 100;}qaTap(pk.node);if(kwCur().mode==='sort')still(tag);
   if(so.placed.length===Math.ceil(so.words.length/2)){fit(tag+'-half');if(SHOT==='tiles')return qaStop();}return 200;}
  fit(tag+'-done');var vb=document.querySelector('.ord-said-box');log.push('QA tiles "'+q.p.a+'": '+(vb?vb.innerText.replace(/\n/g,' | '):'')+' · conf '+conf());return qaNext();}
 if(q.kind==='pick'){var st=q.pick;
  if(c.mode==='sort'){fit(tag);if(!still(tag))return 200;
   if(!qstep){qstep=1;var w=st.items.find(function(x){return !x.used&&x.text.toLowerCase()!==st.gaps[st.n].w.toLowerCase();});w.node.click();log.push('QA pick wrong tile "'+w.text+'": '+(w.used?'USED':'stayed')+', slips '+st.miss);return 300;}
   var it=st.items.find(function(x){return !x.used&&x.text.toLowerCase()===st.gaps[st.n].w.toLowerCase();});it.node.click();if(kwCur().mode==='sort')still(tag);
   if(st.n===Math.ceil(st.gaps.length/2)){fit(tag+'-half');if(SHOT==='pick')return qaStop();}return 200;}
  fit(tag+'-done');var vp=document.querySelector('.ord-said-box');log.push('QA pick "'+q.p.a+'": '+(vp?vp.innerText.replace(/\n/g,' | '):'')+' · line "'+st.line.innerText.replace(/\n/g,' ')+'" · conf '+conf());if(SHOT==='pickdone')return qaStop();return qaNext();}
 if(c.mode==='question'){fit(tag);var want=q.gaps.map(function(g){return g.w;});
  if(!qstep){qstep=1;type(want.slice(0,Math.ceil(want.length/2)).join(' '));fit(tag+'-half');log.push('QA '+q.kind+' half typed: gaps "'+q.gaps.map(function(g){return g.node.textContent||'_';}).join(' ')+'"');if(SHOT===q.kind)return qaStop();return 300;}
  type(qcur[2]?'falsch falsch':want.join(' '));fit(tag+'-typed');go();return 500;}
 if(c.mode==='feedback'){fit(tag+'-checked');log.push('QA '+q.kind+(qcur[2]?' (wrong)':'')+' "'+q.p.a+'": '+(document.getElementById('card').classList.contains('is-correct')?'right':'wrong')+' · '+document.getElementById('correctRow').textContent+' · conf '+conf());if(SHOT==='typedone')return qaStop();return qaNext();}
 return 300;}
