// lv=g: a grammar gap card (kwGramGo, gi=N: the Nth sentence of the course's list) checked with kwFit (layout.js) when asked,
// with its rule board open, after a wrong answer (second try) and after the answer. SHOT=ask|hint|fb stops there for a screenshot.
var P=document.createElement('pre');P.id='OUT';P.style.display='none';document.body.appendChild(P);
var log=[],t=0,st=0,SHOT=(location.search.match(/shot=(\w+)/)||[])[1]||'',GI=+((location.search.match(/gi=(\d+)/)||[])[1]||0);
window.addEventListener('error',function(e){log.push('ERR '+e.message+' @'+e.lineno)});
function $(x){return document.getElementById(x);}
function go(){$('gkGo').dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}));}
function type(v){var a=$('answer');a.value=v;a.dispatchEvent(new Event('input',{bubbles:true}));}
function fit(tag){var r=kwFit(tag);if(r)log.push(r);}
function out(){P.textContent=log.join('\n')+'\nEND';}
function txt(){return '  label: '+$('label').textContent+' | prompt: '+$('prompt').textContent+' | sub: '+$('sub').textContent;}
var iv=setInterval(function(){
  t++;if(t>120){log.push('TIMEOUT at '+st);clearInterval(iv);out();return;}
  if(st===0){if(!window.kwGramGo||!window.kwFit)return;var sk=document.querySelector('.kw-intro-full .kw-skip');if(sk){sk.click();return;}var o=document.querySelector('.round-end');if(o&&o.querySelector('button')){o.querySelector('button').click();return;}
    if(!kwGramGo(GI)){log.push('no grammar item '+GI);clearInterval(iv);out();return;}st=1;return;}
  if(st===1){log.push('ask'+txt());fit('gram ask');if(SHOT==='ask'){clearInterval(iv);out();return;}
    $('openHint').click();st=2;return;}
  if(st===2){var b=$('hintBoard');log.push('hint open: '+b.classList.contains('open')+' · '+$('hintIn').textContent.slice(0,60));fit('gram hint');
    if(SHOT==='hint'){clearInterval(iv);out();return;}b.click();st=3;return;}
  if(st===3){type('xyz');go();st=4;return;}
  if(st===4){log.push('second try'+txt());fit('gram retry');type('qqq');go();st=5;return;}
  if(st===5){log.push('answer'+txt()+' | correct: '+$('correctRow').textContent+' | notes: '+$('notes').textContent.slice(0,120));fit('gram answer');clearInterval(iv);out();}
},700);
