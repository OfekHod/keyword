// The letter tiles card (a lagoon word's first English → German card): the word given by ?w=<id> is made owed
// (data.lazy.first) and shown with kwWordGo. act=mid: two right tiles, one wrong (stops mid-card); act=done: all tiles,
// one wrong on the way (done, 40%); act=skip: Enter at once (10%); act=keys: played on the keyboard (letters typed, a
// wrong letter, Tab + Enter), three slips (10%), then the word's next English → German card (typed, half its letters written).
// Logs the board, the confidence set, the owed flag and the layout (kwFit). usage: cat layout.js driver_letters.js > $W/driver.js
var P=document.createElement('pre');P.id='OUT';P.style.display='none';document.body.appendChild(P);var log=[],phase=0,n=0;
var Q=new URLSearchParams(location.search),WID=Q.get('w')||'Zelt',ACT=Q.get('act')||'done';
window.addEventListener('error',function(e){log.push('ERR '+e.message+' @'+e.lineno)});
function out(){P.textContent=log.join('\n');}
function key(k,shift){var e=new KeyboardEvent('keydown',{key:k,shiftKey:!!shift,bubbles:true,cancelable:true});document.dispatchEvent(e);return e.defaultPrevented;}
function fit(tag){if(window.kwFit){var r=kwFit(tag);log.push(r||'ok layout '+tag);}}
function tiles(){return Array.prototype.slice.call(document.querySelectorAll('#verbSort .lt-tiles .vs-tile:not([disabled])'));}
function want(){var L=kwLetters();return L.want.charAt(L.at)?Array.from(L.want)[L.at]:null;}
function rightTile(){var w=want();return tiles().find(function(b){return b.textContent===w;});}
function wrongTile(){var w=want();return tiles().find(function(b){return b.textContent!==w;});}
function board(tag){var L=kwLetters(),sub=document.getElementById('sub'),gk=document.getElementById('gkb'),ic=document.getElementById('wordIcon');
  log.push(tag+': mode '+kwCur().mode+' · '+JSON.stringify(L)+' · label "'+document.getElementById('label').textContent+'" · prompt "'+document.getElementById('prompt').textContent+'" · sub "'+sub.textContent+'" · word "'+document.querySelector('#verbSort .lt-word').textContent+'" · pic '+(ic.hidden?'none':ic.getAttribute('src'))+' · keyboard '+(gk?getComputedStyle(gk).display:'-')+' · card '+document.getElementById('card').className);}
function where(){var out=[];var an=document.getAnimations().filter(function(a){return a.playState!=='finished'}).length;document.getAnimations().forEach(function(a){try{if(a.effect&&a.effect.target&&a.effect.target.closest('#verbSort'))a.finish()}catch(e){}});out.push('(unfinished glides '+an+')');document.querySelectorAll('#verbSort .lt-cell.lt-slot').forEach(function(c){var t=c.querySelector('.vs-tile');if(!t){out.push('_');return;}var a=c.getBoundingClientRect(),b=t.getBoundingClientRect();out.push(Math.abs(a.left-b.left)<2&&Math.abs(a.top-b.top)<2?'ok':'off('+Math.round(b.left-a.left)+','+Math.round(b.top-a.top)+')');});return 'tiles in their cells: '+out.join(' ');}
function conf(){var c=kwLazyCard(WID,'e2d');return c===null?'none':Math.round(c*100)+'%';}
function tick(){n++;out();if(n>200){log.push('stop');return out();}
 if(phase===0){var sk=document.querySelector('.kw-intro-full .kw-skip, .kw-intro .kw-skip');if(sk){sk.click();phase=1;}else if(n>6)phase=2;return setTimeout(tick,400);}
 if(phase===1){var lv=document.querySelectorAll('.kw-level button.kw-lv');if(lv.length){lv[1].click();phase=2;}return setTimeout(tick,400);}
 var nm=document.querySelector('.kw-level input.kw-name');if(nm){nm.value='Lina';document.querySelector('.kw-level .re-row button').click();return setTimeout(tick,400);}
 if(phase===2){phase=3;kwLazy().first[WID]=true;log.push('owed before: '+!!kwLazy().first[WID]+' · word '+WID+' → tiles text "'+kwLettersText(WID)+'"');kwWordGo(WID,'e2d');return setTimeout(tick,700);}
 if(phase===3){phase=4;board('START');fit('letters start');
  if(ACT==='mid'){rightTile().click();rightTile().click();wrongTile().click();return setTimeout(function(){log.push(where());board('MID');fit('letters mid');log.push('DONE');out();},700);}
  if(ACT==='skip'){key('Enter');return setTimeout(function(){board('SKIPPED');log.push('e2d now '+conf()+' (want 10%) · owed '+!!kwLazy().first[WID]);fit('letters skipped');log.push('DONE');out();},900);}
  if(ACT==='keys'){var w=want();log.push('typed "'+w.toLowerCase()+'": '+key(w.toLowerCase()));var bad=wrongTile();if(bad)key(bad.textContent);key('7');key('q'===want()?'x':'q');
   // Tab to the right tile, then Enter
   var rt=rightTile(),k=0;while(document.querySelector('#verbSort .vs-tile.kf')!==rt&&k++<30)key('Tab');log.push('ringed "'+(document.querySelector('#verbSort .vs-tile.kf')||{}).textContent+'" after '+k+' Tab, Enter: '+key('Enter'));
   var g=0;while(!kwLetters().done&&g++<40){var t=rightTile();if(!t)break;key(t.textContent);}
   return setTimeout(function(){board('DONE BY KEYS');log.push('e2d now '+conf()+' (slips '+kwLetters().slips+') · owed '+!!kwLazy().first[WID]);key('Enter');setTimeout(function(){log.push('after Enter: mode '+kwCur().mode+' id '+kwCur().id);kwWordGo(WID,'e2d');setTimeout(function(){var c=kwCurObj();log.push('NEXT e2d card of it: mode '+kwCur().mode+' · tiles '+(document.getElementById('verbSort').hidden?'hidden':'SHOWN')+' · halfHint '+!!c.halfHint+' · answer box '+(document.getElementById('answerArea').hidden?'hidden':'shown')+' · prefix "'+(document.getElementById('hintPrefix')||{}).textContent+'"');log.push('DONE');out();},600);},900);},900);}
  // done: all right, one wrong on the way
  var k2=0;(function step(){if(kwLetters().done||k2++>40){setTimeout(function(){board('DONE');log.push(where());log.push('e2d now '+conf()+' (slips '+kwLetters().slips+') · owed '+!!kwLazy().first[WID]);fit('letters done');log.push('DONE');out();},900);return;}
   if(k2===2&&wrongTile())wrongTile().click();rightTile().click();setTimeout(step,120);})();
  return;}
}
setTimeout(tick,600);
