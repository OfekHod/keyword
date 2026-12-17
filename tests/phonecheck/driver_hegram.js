window.KW_STARTER_GAP=3;
// The Hebrew course's grammar gap cards (he-grammar.js) at a phone size: after the first screens, a few items by kwGramGo
// (the longest sentence, a two-word object gap, a short one, a preposition): each checked at its start, with a wrong
// answer (second try), with its rule board open, and answered (right, then wrong twice on the next one).
// SHOT: ?shot=q|board|a&item=N (0-3) in the frame's query stops there, for a screenshot.
// Run: R=<repo> W=<work> cat layout.js driver_hegram.js > $W/driver.js; seed course 'he' (see phonecheck.sh), phone.html ?w=&h=&q=phone%3D1
var P=document.createElement('pre');P.id='OUT';P.style.display='none';document.body.appendChild(P);var log=[],n=0,phase=0,q=null,st=0,cur=-1,round=0;
window.addEventListener('error',function(e){log.push('ERR '+e.message+' @'+e.lineno)});
function out(){P.textContent=log.join('\n');}
function go(){document.getElementById('gkGo').dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}));}
function type(v){var a=document.getElementById('answer');a.value=v;a.dispatchEvent(new Event('input',{bubbles:true}));}
function fit(tag){var r=kwFit(tag);log.push(r||'ok '+tag);}
function tick(){n++;out();if(n>600){log.push('stop');return out();}
 if(phase===0){var sk=document.querySelector('.kw-intro-full .kw-skip');if(sk){sk.click();phase=1;}else if(++st>15)phase=1;return setTimeout(tick,400);}
 if(phase===1){var lv=document.querySelectorAll('.kw-level button.kw-lv');if(lv.length){lv[1].click();phase=2;st=0;}else if(++st>15){phase=2;st=0;}return setTimeout(tick,400);}
 var nm=document.querySelector('.kw-level input.kw-name');if(nm){nm.value='Lina';document.querySelector('.kw-level .re-row button').click();return setTimeout(tick,400);}
 var o=document.querySelector('.round-end')||(window.kwNoteEl&&kwNoteEl());if(o&&phase===2){o.querySelector('button').click();return setTimeout(tick,500);}
 if(phase===2){if(++st<4)return setTimeout(tick,400);phase=3;
  var G=window.GRAMMAR||[];if(!G.length){log.push('NO GRAMMAR ITEMS');return out();}
  var L=G.map(function(g,i){return [i,g[0].length]}).sort(function(a,b){return b[1]-a[1]});
  var two=G.findIndex(function(g){return g[3].length>1}),prep=G.findIndex(function(g){return g[2]==='preposition'});
  var adj=G.findIndex(function(g){return g[2]==='adjective'}),pos=G.findIndex(function(g){return g[2]==='possessive'});
  q=[L[0][0],two,L[L.length-1][0],prep,adj,pos];log.push('items '+G.length+', checking '+q.join(','));st=0;}
 if(phase===3){
  if(st===0){if(!q.length){log.push('done');return out();}cur=q.shift();round++;if(!kwGramGo(cur)){log.push('kwGramGo failed '+cur);return out();}st=1;return setTimeout(tick,500);}
  var g=GRAMMAR[cur],tag='#'+cur+' '+g[2]+' "'+g[0]+'"';
  if(st===1){fit('question '+tag);if(/shot=q/.test(location.search)&&(+(location.search.match(/item=(\d)/)||[0,0])[1])===round-1)return out();log.push('  prompt: '+document.getElementById('prompt').textContent+' | sub: '+document.getElementById('sub').textContent);type('שגוי');go();st=2;return setTimeout(tick,500);}
  if(st===2){fit('second try '+tag);var k=document.getElementById('openHint');if(k&&!document.getElementById('keyHint').hidden){k.click();st=3;return setTimeout(tick,500);}log.push('no hint key '+tag);st=4;return setTimeout(tick,100);}
  if(st===3){fit('rule board '+tag);if(/shot=board/.test(location.search)&&(+(location.search.match(/item=(\d)/)||[0,0])[1])===round-1)return out();var hb=document.getElementById('hintBoard');log.push('  board: '+(hb.classList.contains('open')?hb.innerText.replace(/\s+/g,' ').slice(0,80):'CLOSED'));document.getElementById('openHint').click();st=4;return setTimeout(tick,500);}
  if(st===4){type(round%2?g[3].join(' '):'שגוי שוב');go();st=5;return setTimeout(tick,700);}
  if(st===5){fit('answered '+tag);if(/shot=a/.test(location.search)&&(+(location.search.match(/item=(\d)/)||[0,0])[1])===round-1)return out();log.push('  verdict: '+(document.getElementById('verdict')||{}).textContent+' | correct: '+document.getElementById('correctRow').textContent+' | notes: '+document.getElementById('notes').innerText.replace(/\s+/g,' ').slice(0,90));st=0;return setTimeout(tick,300);}
 }
 setTimeout(tick,400);}
setTimeout(tick,1500);
