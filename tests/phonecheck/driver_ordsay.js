// A sentence ordering card (Ich höre nichts.): its words placed fast, one after another; what is said is logged
// (each word on its own from the recording, then the whole sentence). seed.js: window.KW_SOUNDS = [].
var P=document.createElement('pre');P.id='OUT';P.style.display='none';document.body.appendChild(P);var log=[],n=0,ph=0,t0=0;
window.addEventListener('error',function(e){log.push('ERR '+e.message+' @'+e.lineno);out();});
function out(){P.textContent=log.join('\n');}
function tick(){n++;out();if(n>300)return;
 if(ph===0){var sk=document.querySelector('.kw-intro-full .kw-skip');if(sk){sk.click();ph=1;}return setTimeout(tick,400);}
 if(ph===1){var lv=document.querySelectorAll('.kw-level button.kw-lv');if(lv.length){lv[1].click();ph=2;}return setTimeout(tick,400);}
 var nm=document.querySelector('.kw-level input.kw-name');if(nm){nm.value='Lina';document.querySelector('.kw-level .re-row button').click();return setTimeout(tick,400);}
 if(!window.kwSentGo)return setTimeout(tick,300);
 if(ph===2){kwFreePlay();log.push('card '+kwSentGo('order',0));ph=3;return setTimeout(tick,2500);}
 if(ph===3){var tiles=Array.from(document.querySelectorAll('#verbSort .ord-tiles .vs-tile'));log.push('tiles: '+tiles.map(function(b){return b.textContent;}).join(' | '));
  var want=['ich','höre','nichts'];t0=Date.now();window.T0=t0;PLAYLOG.length=0;log.push('sounds so far '+KW_SOUNDS.length+' '+JSON.stringify(KW_SOUNDS.slice(-3).map(function(e){return e.via+' '+e.text+' '+e.result;})));
  want.forEach(function(w,i){setTimeout(function(){var b=Array.from(document.querySelectorAll('#verbSort .ord-tiles .vs-tile')).find(function(x){return x.textContent===w&&!x.disabled;});if(b){var r=b.getBoundingClientRect(),o={bubbles:true,pointerId:1,isPrimary:true,clientX:r.left+r.width/2,clientY:r.top+r.height/2,button:0};b.dispatchEvent(new PointerEvent('pointerdown',o));b.dispatchEvent(new PointerEvent('pointerup',o));window.dispatchEvent(new PointerEvent('pointerup',o));}log.push('placed "'+w+'" at '+(Date.now()-t0)+'ms'+(b?'':' (no tile)'));},i*120);});
  ph=4;return setTimeout(tick,6000);}
 KW_SOUNDS.filter(function(e){return e.at>=t0;}).forEach(function(e){log.push((e.at-t0)+'ms '+e.via+' "'+e.text+'" '+e.id+' started '+(e.started?e.started-t0:'-')+' → '+e.result);});
 PLAYLOG.forEach(function(x){log.push('  '+x);});log.push('line now: '+(document.querySelector('#verbSort .ord-line')||{}).textContent+' · mode '+kwCur().mode);log.push('DONE');out();}
setTimeout(tick,800);
