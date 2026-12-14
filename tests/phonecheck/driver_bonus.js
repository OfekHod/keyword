// The bonus card and the Lazy Lagoon round of the lazy list: the A1 warm-up, then regular cards until the bonus card comes
// (logged with how many were answered), a skip check, then the round played (one in five swiped wrong) to its summary.
// Headless Edge barely runs requestAnimationFrame: the game's frames run on timers here (window.lazyFrame).
window.KW_STARTER_GAP=3;var SHOT=/shot=1/.test(location.search),after=0,firstSeen=0;window.lazyTest=true;window.lazyFrame=function(fn){return setTimeout(fn,16);};
var P=document.createElement('pre');P.id='OUT';P.style.display='none';document.body.appendChild(P);var n=0,log=[],phase=0,last,lastS,free=0,bonusSeen=0,skipped=0,swipes=0,ended=0;
window.addEventListener('error',function(e){log.push('ERR '+e.message+' @'+e.lineno)});
function go(){document.getElementById('gkGo').dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}));}
function type(v){var a=document.getElementById('answer');a.value=v;a.dispatchEvent(new Event('input',{bubbles:true}));}
function out(){P.textContent=log.join('\n');}
function fitLog(tag){if(window.kwFit){var r=kwFit(tag);log.push(r||'ok '+tag);}}
function tick(){n++;out();if(n>4000){log.push('stop');return out();}
 if(phase===0){var sk=document.querySelector('.kw-intro-full .kw-skip');if(sk){sk.click();phase=1;}return setTimeout(tick,400);}
 if(phase===1){var lv=document.querySelectorAll('.kw-level button.kw-lv');if(lv.length){lv[1].click();phase=2;}return setTimeout(tick,400);}
 var nm=document.querySelector('.kw-level input.kw-name');if(nm){nm.value='Lina';document.querySelector('.kw-level .re-row button').click();return setTimeout(tick,400);}
 var end=document.querySelector('.kwg-end');
 if(end){if(!ended){ended=1;setTimeout(function(){var z=kwLazy();log.push('ORDER '+(window.kwLazyOrder?kwLazyOrder():'')); log.push('SUMMARY after '+swipes+' swipes: "'+end.innerText.replace(/\n+/g,' | ')+'"');log.push('  list '+z.list.length+' · joined from the lagoon: '+Object.keys(z.from).join(',')+' · owed first cards: '+Object.keys(z.first).length+' · next bonus in '+z.due+' cards');var b=document.querySelector('.kwg-lzl');if(b){var pr=document.querySelector('.kwg-panel').getBoundingClientRect();log.push('  panel '+Math.round(pr.top)+'..'+Math.round(pr.bottom)+' of '+innerHeight+(pr.top<0||pr.bottom>innerHeight?' OUT OF SCREEN':''));}if(SHOT){log.push('DONE');return out();}end.querySelector('.kwg-again').click();ended=2;setTimeout(tick,600);},1500);}if(ended===1)return;}
 if(window.lazyGame&&document.querySelector('.kwg .lazy-wrap')){var s=lazyGame.state();if(!s.busy&&s.card){swipes++;lazyGame.choose(swipes%5===0?!s.up:s.up);}return setTimeout(tick,120);}
 var o=document.querySelector('.round-end');if(o){if(o!==lastS){lastS=o;log.push('SCREEN '+o.querySelector('h2').textContent);}o.querySelector('button').click();return setTimeout(tick,500);}
 var c=kwCur(),cur=kwCurObj(),g=kwVerb().group;
 if(c.mode==='bonus'&&ended===2){log.push('BONUS again after '+after+' cards: skipped (Esc)');document.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',bubbles:true}));return setTimeout(tick,500);}
 if(c.mode==='bonus'){
  if(!bonusSeen){bonusSeen=1;log.push('BONUS CARD after '+kwLazy().bn+' regular cards ('+free+' free cards shown): "'+document.getElementById('prompt').textContent+'" / "'+document.getElementById('sub').textContent+'" / button "'+document.querySelector('#groupCard .gc-go').textContent+'" / go key "'+document.getElementById('gkGo').textContent+'" · list '+kwLazyList().length);fitLog('bonus');
   // skipped once with Escape: nothing lost, it comes again after 10 to 30 cards; here it is called back at once to play it
   document.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',bubbles:true}));setTimeout(function(){log.push('  Esc: mode '+kwCur().mode+', next bonus in '+kwLazy().due+' cards (count '+kwLazy().bn+')');skipped=1;kwLazy().bn=kwLazy().due;go();setTimeout(tick,600);},400);return;}
  var L=kwLazyList();
  log.push('BONUS again, Go · first words '+L.slice(0,6).join(', '));document.querySelector('#groupCard .gc-go').click();return setTimeout(tick,800);}
 if(cur!==last&&c.id){last=cur;if(!(g&&/^starter/.test(g.id)))free++;if(ended===2){after++;if(after>150){log.push('no first written card of a lagoon word in 150 cards');log.push('DONE');return out();}}}
 if(ended===2&&c.mode==='question'&&c.dir==='e2d'&&kwLazy().first[c.id]&&cur!==firstSeen){firstSeen=cur;var id=c.id;log.push('FIRST written card of '+id+' (from the lagoon) after '+after+' cards: typed right');setTimeout(function(){type(c.de);go();},700);setTimeout(function(){log.push('  still owed: '+!!kwLazy().first[id]+' · e2d '+Math.round(kwLazyCard(id)*100)+'%');log.push('DONE');out();},1400);return;}
 if(c.mode==='question'&&c.id){type(c.dir==='e2d'?c.de:String(c.en).replace(/\s*\([^)]*\)/g,'').split(/[,;]/)[0]);go();return setTimeout(tick,250);}
 if(c.mode==='intro'&&c.stage==='guess'){type(String(c.en).replace(/\s*\([^)]*\)/g,'').split(/[,;]/)[0]);go();return setTimeout(tick,250);}
 if(c.mode==='intro'||c.mode==='copy'){type(c.de||'');go();return setTimeout(tick,250);}
 if(c.mode==='pic'){document.dispatchEvent(new KeyboardEvent('keydown',{key:'ArrowRight',bubbles:true}));return setTimeout(tick,300);}
 go();setTimeout(tick,250);}
setTimeout(tick,1500);
