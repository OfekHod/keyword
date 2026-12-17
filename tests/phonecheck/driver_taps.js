// Tapping the words of a sentence card and a question card (app.js: tapText): the meaning bubble, the word to the cards,
// and a tap before a translation counts as a hint (the right answer: "Close enough").
// usage: seed.js (localStorage, course de), cp driver_taps.js $W/driver.js; run.sh 60000 [shot.png] (QS=?shot=sent|qa stops there)
var P=document.createElement('pre');P.id='OUT';P.style.display='none';document.body.appendChild(P);var log=[],phase=0,n=0;
var SHOT=(location.search.match(/shot=(\w+)/)||[])[1]||'';
window.addEventListener('error',function(e){log.push('ERR '+e.message+' @'+e.lineno)});
function out(){P.textContent=log.join('\n');}
function key(k){var e=new KeyboardEvent('keydown',{key:k,bubbles:true,cancelable:true});document.dispatchEvent(e);}
function txt(s){var e=document.querySelector(s);return e?e.innerText.replace(/\s+/g,' ').trim():'';}
function box(e){var r=e.getBoundingClientRect();return Math.round(r.left)+','+Math.round(r.top)+' '+Math.round(r.width)+'x'+Math.round(r.height);}
function tick(){n++;out();if(n>200){log.push('stop');return out();}
 if(phase===0){var lv=document.querySelectorAll('.kw-level button.kw-lv');if(lv.length){lv[1].click();phase=1;}else if(n>6&&window.kwSentGo)phase=1;var sk=document.querySelector('.kw-intro-full .kw-skip, .kw-intro .kw-skip');if(sk)sk.click();return setTimeout(tick,400);}
 var o=(document.querySelector('.round-end')||(window.kwNoteEl&&kwNoteEl()));if(o&&phase<5){o.querySelector('button').click();return setTimeout(tick,400);}
 var sk2=document.querySelector('.kw-skip');if(sk2){sk2.click();return setTimeout(tick,300);}
 if(phase===1){kwSentGo('read',3);log.push('SENT label="'+txt('#label')+'" prompt="'+txt('#prompt')+'" tokens='+document.querySelectorAll('#prompt .tap-tok').length+' plain='+document.querySelectorAll('#prompt .tap-plain').length);
  var toks=document.querySelectorAll('#prompt .tap-tok'),b=toks[Math.min(1,toks.length-1)];b.click();var tip=document.querySelector('#prompt .ord-tip');
  log.push('  tap "'+b.textContent+'" → tip "'+txt('#prompt .ord-tip')+'" tip box '+(tip?box(tip):'-')+' prompt box '+box(document.querySelector('#prompt'))+' label box '+box(document.querySelector('#label'))+' wanted='+JSON.stringify(kwLad().wanted)+' tapped='+!!kwCurObj().sent.tapped);
  if(SHOT==='sent'){log.push('SHOT ready');return out();}
  document.querySelector('#answer').value=kwCurObj().sent.en;key('Enter');phase=2;return setTimeout(tick,400);}
 if(phase===2){log.push('  answered with the right English → verdict "'+txt('#verdict')+'" · feedback prompt tokens='+document.querySelectorAll('#prompt .tap-tok').length);
  key('Enter');phase=3;return setTimeout(tick,500);}
 if(phase===3){kwSentGo('read',4);log.push('SENT 2 (no tap) prompt="'+txt('#prompt')+'"');document.querySelector('#answer').value=kwCurObj().sent.en;key('Enter');phase=4;return setTimeout(tick,400);}
 if(phase===4){log.push('  no tap → verdict "'+txt('#verdict')+'"');key('Enter');phase=5;return setTimeout(tick,500);}
 if(phase===5){var ok=kwQaGo('pick');log.push('QA '+ok+' label="'+txt('#label')+'" prompt="'+txt('#prompt')+'" tokens='+document.querySelectorAll('#prompt .tap-tok').length);
  var t2=document.querySelectorAll('#prompt .tap-tok');if(t2.length){var b2=t2[t2.length-1];b2.click();log.push('  tap "'+b2.textContent+'" → tip "'+txt('#prompt .ord-tip')+'"');}
  if(SHOT==='qa'){log.push('SHOT ready');return out();}
  return out();}
 return setTimeout(tick,300);}
setTimeout(tick,800);
