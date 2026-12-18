// The phone's hint bulb: how long after the card is ready to type (or after the last key) the hint shows itself, on
// several kinds of typed card. Each line: the card, then t=ms from the moment counted (ready / last key / the miss) to
// LIT (the bulb lit: window.kwBulb) - or, on a build before the bulb, to WAKE (the old Hint button no longer asleep)
// and GLOW (its hint-glow). "never" = not within 12 s; "no hint" = the card has no hint to give.
// run: W=<folder> PORT=8822, seed course de, then URL=http://localhost:$PORT/phone.html QS="?w=390&h=664&q=phone%3D1" run.sh 400000
var P=document.createElement('pre');P.id='OUT';P.style.display='none';document.body.appendChild(P);var log=[],n=0;
window.addEventListener('error',function(e){log.push('ERR '+e.message+' @'+e.lineno)});
function out(){P.textContent=log.join('\n');}
function $(id){return document.getElementById(id);}
function go(){$('gkGo').dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}));}
function typeCh(ch){var a=$('answer');a.value+=ch;a.dispatchEvent(new Event('input',{bubbles:true}));}
function NEW(){return !!window.kwBulb;}
function cue(){   // what the player sees of the hint now
  if(NEW()){var b=kwBulb();return {has:b.bar&&b.cls.indexOf('gone')<0,lit:b.lit};}
  var b=$('gkIdk'),vis=!b.hidden&&/Hint|Tipp|רמז/.test(b.textContent);return {has:vis,wake:vis&&!b.classList.contains('asleep'),glow:b.classList.contains('hint-glow')};
}
function ready(){return !$('answerArea').hidden&&/question|intro/.test(kwCur().mode);}
var S=[
 {name:'word e2d, nothing typed',go:function(){return kwWordGo('Tisch','e2d','');}},
 {name:'word d2e, nothing typed',go:function(){return kwWordGo('Tisch','d2e','');}},
 {name:'half-word (start given)',go:function(){return kwWordGo('Tisch','e2d','start');}},
 {name:'half-word (end given)',go:function(){return kwWordGo('Fenster','e2d','end');}},
 {name:'new word guess',go:function(){return window.kwIntroGo&&kwIntroGo('Fenster');}},
 {name:'grammar gap',go:function(){return kwGramGo(0);}},
 {name:'sentence (read)',go:function(){return kwSentGo('read',0);}},
 {name:'word e2d, 2 letters at +1.0/+1.6 s',go:function(){return kwWordGo('Haus','e2d','');},keys:[[1000,'H'],[1600,'a']]},
 {name:'word e2d, second try after a miss at +1 s',go:function(){return kwWordGo('Haus','e2d','');},keys:[[600,'q'],[1000,'GO']]},
 {name:'word d2e, typing then a 3 s pause then 1 more key',go:function(){return kwWordGo('Haus','d2e','');},keys:[[500,'h'],[3500,'o']]}
];
var si=-1,cur=null,t0=0,lastKey=0,res=null,started=0;
function next(){si++;if(si>=S.length){log.push('done');return out();}
  var s=S[si];kwFreePlay();var ok=s.go();started=Date.now();cur={s:s,ok:ok,ready:0};res={};lastKey=0;
  (s.keys||[]).forEach(function(k){setTimeout(function(){if(k[1]==='GO'){go();}else typeCh(k[1]);lastKey=Date.now();},k[0]);});
  setTimeout(poll,20);}
function poll(){out();var now=Date.now();
  if(!cur.ready&&ready())cur.ready=now;
  var c=cue(),from=lastKey||cur.ready,ke=cur.s.keys?cur.s.keys[cur.s.keys.length-1][0]:0;
  if(cur.ready){
    if(NEW()){if(c.lit&&res.lit===undefined&&now-started>ke)res.lit=now-from;}
    else{if(c.wake&&res.wake===undefined&&now-started>ke)res.wake=now-from;if(c.glow&&res.glow===undefined&&now-started>ke)res.glow=now-from;}
    if(c.has)res.has=true;
  }
  var found=NEW()?res.lit!==undefined:res.glow!==undefined&&res.wake!==undefined;
  if(now-started>ke+100&&(found||now-started>ke+12000)){
    var f=function(v){return v===undefined?'never':v+' ms';};
    log.push((cur.ok?'':'(no card) ')+cur.s.name+' · ready +'+(cur.ready?cur.ready-started:'-')+' ms · '+(!res.has?'no hint':NEW()?'LIT '+f(res.lit):'WAKE '+f(res.wake)+' · GLOW '+f(res.glow))+' (mode '+kwCur().mode+(kwCurObj()&&kwCurObj().second?', second try':'')+')');
    return setTimeout(next,300);}
  setTimeout(poll,50);}
function tick(){n++;out();if(n>300){log.push('stop');return out();}
  var sk=document.querySelector('.kw-intro-full .kw-skip');if(sk){sk.click();return setTimeout(tick,400);}
  var lv=document.querySelectorAll('.kw-level button.kw-lv');if(lv.length){lv[0].click();return setTimeout(tick,400);}
  var nm=document.querySelector('.kw-level input.kw-name');if(nm){nm.value='Lina';document.querySelector('.kw-level .re-row button').click();return setTimeout(tick,400);}
  if(!window.kwWordGo||n<5)return setTimeout(tick,400);
  next();}
setTimeout(tick,600);
