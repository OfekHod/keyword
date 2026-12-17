// The answer box as lines: a half-word card at a phone size. act=type: some letters typed, the last key held (its bubble);
// act=ok: the word typed right and checked (the green wave held); act=bad: a wrong letter checked.
var P=document.createElement('pre');P.id='OUT';P.style.display='none';document.body.appendChild(P);var log=[],phase=0,n=0;
var Q=location.search,arg=function(k,d){var m=Q.match(new RegExp(k+'=([^&]+)'));return m?decodeURIComponent(m[1]):d;};
var ACT=arg('act','type'),WID=arg('wid','Tisch').replace(/^HE1$/,'\u05e9\u05d5\u05dc\u05d7\u05df'),HALF=arg('half','start').replace('none',''),DIR=arg('dir','e2d'),NTYPE=+arg('n','2');
window.addEventListener('error',function(e){log.push('ERR '+e.message+' @'+e.lineno)});
function out(){P.textContent=log.join('\n');}
function keyEl(k){return Array.prototype.find.call(document.querySelectorAll('#gkb button'),function(b){return b.offsetParent!==null&&(b.dataset.k===k||b.dataset.k===k.toLowerCase());});}
function press(k,hold){var b=keyEl(k);if(!b){log.push('no key '+k);return;}var r=b.getBoundingClientRect(),o={bubbles:true,clientX:r.left+r.width/2,clientY:r.top+r.height/2,pointerId:1};b.dispatchEvent(new PointerEvent('pointerdown',o));if(!hold)b.dispatchEvent(new PointerEvent('pointerup',o));}
function go(){document.getElementById('gkGo').dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}));}
function lines(){return Array.prototype.map.call(document.querySelectorAll('#abLines > span'),function(c){return (c.textContent||'_')+'.'+c.className.replace(/ab-c |ab-/g,'');}).join(' ');}
function tick(){n++;out();if(n>200){log.push('stop');return out();}
 if(phase===0){if(document.querySelector('.kw-level button.kw-lv'))phase=1;else if(n>4&&!document.querySelector('.kw-intro-full,.kw-intro'))phase=2;var sk=document.querySelector('.kw-intro-full .kw-skip, .kw-intro .kw-skip');if(sk){sk.click();phase=1;}return setTimeout(tick,400);}
 if(phase===1){var lv=document.querySelectorAll('.kw-level button.kw-lv');if(lv.length){lv[0].click();phase=2;}return setTimeout(tick,400);}
 var nm=document.querySelector('.kw-level input.kw-name');if(nm){nm.value='Lina';document.querySelector('.kw-level .re-row button').click();return setTimeout(tick,400);}
 if(phase===2){if(!window.kwWordGo)return setTimeout(tick,400);kwFreePlay();var ok=kwWordGo(WID,DIR,HALF);log.push('card '+WID+' '+DIR+' '+HALF+' '+ok);phase=3;return setTimeout(tick,900);}
 if(phase===3){var c=kwCurObj();var t=(c&&c.word&&c.word.de)||'';log.push('target '+t+' prefix '+document.getElementById('hintPrefix').textContent+' goRow '+document.getElementById('goRow').className+' go '+document.getElementById('gkGo').textContent+' hidden '+(getComputedStyle(document.getElementById('gkGo')).display));
   var pre=document.getElementById('hintPrefix').textContent.replace(/^(der|die|das) /,''),rest=t.replace(/^(der|die|das) /,'').slice(pre.length);log.push('typing '+rest);
   var inp=document.getElementById('answer');log.push('keys '+document.querySelectorAll('#gkb button').length);rest.split('').forEach(function(ch,k){setTimeout(function(){inp.value+=ch;inp.dispatchEvent(new Event('input',{bubbles:true}))},k*150)});phase=4;return setTimeout(tick,rest.length*150+600);}
 if(phase===4){log.push('after full: mode '+kwCur().mode+' lines '+lines());phase=5;return setTimeout(tick,4000);}
 if(phase===5){log.push('later: mode '+kwCur().mode);kwWordGo('Haus','e2d','');var g=document.querySelector('.card-ghost'),c=document.getElementById('card');if(g){var gp=g.querySelector('#prompt'),cp=c.querySelector('#prompt'),gr=g.getBoundingClientRect(),cr=c.getBoundingClientRect();log.push('ghost '+Math.round(gr.width)+'x'+Math.round(gr.height)+' card '+Math.round(cr.width)+'x'+Math.round(cr.height)+' font '+getComputedStyle(gp).fontSize+' vs '+getComputedStyle(cp).fontSize+' pad '+getComputedStyle(g).padding+' vs '+getComputedStyle(c).padding+' byId '+(document.getElementById('prompt')===cp));}else log.push('no ghost');log.push('DONE');return out();}
}
setTimeout(tick,600);
