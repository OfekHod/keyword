// The letter tiles card (a lagoon word's first English → German card): the word given by ?w=<id> is made owed
// (data.lazy.first) and shown with kwWordGo. act=mid: two right tiles, one wrong (stops mid-card); act=done: all tiles,
// one wrong on the way (done, 40%); act=skip: Enter at once (10%); act=keys: played on the keyboard (letters typed, a
// wrong letter, Tab + Enter), three slips (10%), then the word's next English → German card (typed, half its letters written).
// Logs the board, the confidence set, the owed flag and the layout (kwFit). usage: cat layout.js driver_letters.js > $W/driver.js
// A long word (word part tiles): w=long:N picks the first word of the course whose tiles text has N letters or more.
var P=document.createElement('pre');P.id='OUT';P.style.display='none';document.body.appendChild(P);var log=[],phase=0,n=0;
var Q=new URLSearchParams(location.search),WID=Q.get('w')||'Zelt',ACT=Q.get('act')||'done';
window.addEventListener('error',function(e){log.push('ERR '+e.message+' @'+e.lineno);out();});
function out(){if(!P.isConnected)document.body.appendChild(P);P.textContent=log.join('\n');if(phase>=3)document.querySelectorAll('.round-end').forEach(function(e){e.remove();});}   // (a warm-up screen that pops up over the card: away, for the screenshots)
function key(k,shift){var e=new KeyboardEvent('keydown',{key:k,shiftKey:!!shift,bubbles:true,cancelable:true});document.dispatchEvent(e);return e.defaultPrevented;}
function fit(tag){if(window.kwFit){var r=kwFit(tag);log.push(r||'ok layout '+tag);}}
function tiles(){return Array.prototype.slice.call(document.querySelectorAll('#verbSort .lt-tiles .vs-tile:not([disabled])'));}
function want(){var L=kwLetters();return L.cells[L.at]||null;}   // the next letter, or the next word part
function rightTile(){var w=want();return tiles().find(function(b){return b.textContent===w;});}
function wrongTile(){var w=want();return tiles().find(function(b){return b.textContent!==w&&b.textContent.charAt(0).toLowerCase()!==w.charAt(0).toLowerCase();})||tiles().find(function(b){return b.textContent!==w;});}
function findLong(){var m=/^(long|two):(\d+)$/.exec(WID);if(!m)return;var N=+m[2],two=m[1]==='two',ws=window.WORDS||[];for(var r=7;r>=3;r-=2)for(var i=0;i<ws.length;i++){var t=kwLettersText(ws[i].id);if(t&&t.replace(/[^\p{L}]/gu,'').length>=N&&(!two||new RegExp('^\\S{3,} \\S{'+r+',}$').test(t))){WID=ws[i].id;return;}}}   // two:N: two words, N letters or more (the second one as long as can be)
function board(tag){var L=kwLetters(),sub=document.getElementById('sub'),gk=document.getElementById('gkb'),ic=document.getElementById('wordIcon');
  log.push(tag+': mode '+kwCur().mode+' · '+JSON.stringify(L)+' · label "'+document.getElementById('label').textContent+'" · prompt "'+document.getElementById('prompt').textContent+'" · sub "'+sub.textContent+'" · word "'+document.querySelector('#verbSort .lt-word').textContent+'" · pic '+(ic.hidden?'none':ic.getAttribute('src'))+' · keyboard '+(gk?getComputedStyle(gk).display:'-')+' · card '+document.getElementById('card').className+' · '+rows());}
// the word's lines (its cells' tops) and the cell size: a word wraps only at a space
function rows(){var tops={};document.querySelectorAll('#verbSort .lt-cell:not(.lt-wait)').forEach(function(c){tops[Math.round(c.getBoundingClientRect().top)]=1;});var l=document.querySelector('#verbSort .lt-word');return 'word lines '+Object.keys(tops).length+' · --lt '+(l&&l.style.getPropertyValue('--lt'));}
function where(){var an=document.getAnimations().filter(function(a){return a.playState!=='finished'}).length;document.getAnimations().forEach(function(a){try{if(a.effect&&a.effect.target&&!a.effect.target.classList.contains('lt-caret')&&a.playState!=='paused')a.finish()}catch(e){}});var l=document.querySelector('#verbSort .lt-word');return '(unfinished animations '+an+') line text "'+l.innerText.replace(/\n/g,' / ')+'" · aria "'+l.getAttribute('aria-label')+'" · flying '+document.querySelectorAll('.lt-fly').length+' · tiles in the line '+l.querySelectorAll('.vs-tile').length;}
function conf(){if(typeof kwLazyCard!=='function')return 'n/a';var c=kwLazyCard(WID,'e2d');return c===null?'none':Math.round(c*100)+'%';}
function tick(){n++;out();if(n>200){log.push('stop');return out();}
 if(!window.kwWordGo||!window.kwLazy||!document.getElementById('card'))return setTimeout(tick,400);   // the game still loading (a phone frame over http is slower)
 if(phase===0){var sk=document.querySelector('.kw-intro-full .kw-skip, .kw-intro .kw-skip');if(sk){sk.click();phase=1;}else if(n>12)phase=2;return setTimeout(tick,400);}
 if(phase===1){var lv=document.querySelectorAll('.kw-level button.kw-lv');if(lv.length){lv[1].click();phase=2;}return setTimeout(tick,400);}
 var nm=document.querySelector('.kw-level input.kw-name');if(nm){nm.value='Lina';document.querySelector('.kw-level .re-row button').click();return setTimeout(tick,400);}
 if(phase===2){phase=3;findLong();(kwLazy().first||{})[WID]=true;log.push('owed before: '+!!(kwLazy().first||{})[WID]+' · word '+WID+' → tiles text "'+kwLettersText(WID)+'"');if(!(window.kwLettersGo&&kwLettersGo(WID)))kwWordGo(WID,'e2d');return setTimeout(tick,700);}
 if(phase===3){phase=4;board('START');fit('letters start');
  if(ACT==='mid'){rightTile().click();rightTile().click();if(wrongTile())wrongTile().click();return setTimeout(function(){log.push(where());board('MID');fit('letters mid');log.push('DONE');out();},700);}
  if(ACT==='shot'){var L0=kwLetters(),sp=kwLettersText(WID).indexOf(' '),got='',g0=0;while(g0++<20&&!kwLetters().done){var w0=want();if(got.length>sp+1||(got.length>sp&&kwLetters().n-kwLetters().at<3))break;got+=w0;if(got.length===sp)got+=' ';rightTile().click();}
   var last=document.querySelectorAll('#verbSort .lt-cell.lt-got');last=last[last.length-1];var bad=wrongTile(),b4=kwLetters();bad.click();var a4=kwLetters();
   log.push('wrong tap "'+bad.textContent+'": at '+b4.at+' → '+a4.at+' (line unchanged: '+(b4.at===a4.at)+'), slips '+b4.slips+' → '+a4.slips+' · class '+bad.className);
   return setTimeout(function(){document.getAnimations().forEach(function(a){var t=a.effect&&a.effect.target;if(!t)return;if(t.classList.contains('lt-nope')){a.pause();a.currentTime=95;}else if(t.classList.contains('lt-caret')){a.pause();a.currentTime=0;}else a.finish();});setTimeout(function(){if(last)last.classList.add('lt-new');log.push(where());board('SHOT');fit('letters shot');log.push('DONE');out();},700);},40);}   // the newest part's glow put back for the picture (it lasts 0.6 s)
  if(ACT==='skip'){key('Enter');return setTimeout(function(){board('SKIPPED');log.push('e2d now '+conf()+' (want 10%) · owed '+!!(kwLazy().first||{})[WID]);fit('letters skipped');log.push('DONE');out();},900);}
  if(ACT==='keys'){var w=want();Array.from(w.toLowerCase()).forEach(function(c){key(c);});log.push('typed "'+w.toLowerCase()+'": at '+kwLetters().at+' slips '+kwLetters().slips);var bad=wrongTile();if(bad)key(bad.textContent.charAt(0));key('7');key('q'===want()?'x':'q');
   // Tab to the right tile, then Enter
   var rt=rightTile(),k=0;while(document.querySelector('#verbSort .vs-tile.kf')!==rt&&k++<30)key('Tab');log.push('ringed "'+(document.querySelector('#verbSort .vs-tile.kf')||{}).textContent+'" after '+k+' Tab, Enter: '+key('Enter'));
   var g=0;while(!kwLetters().done&&g++<40){var t=rightTile();if(!t)break;Array.from(t.textContent).forEach(function(c){key(c);});}
   return setTimeout(function(){board('DONE BY KEYS');log.push('e2d now '+conf()+' (slips '+kwLetters().slips+') · owed '+!!(kwLazy().first||{})[WID]);key('Enter');setTimeout(function(){log.push('after Enter: mode '+kwCur().mode+' id '+kwCur().id);kwWordGo(WID,'e2d');setTimeout(function(){var c=kwCurObj();log.push('NEXT e2d card of it: mode '+kwCur().mode+' · tiles '+(document.getElementById('verbSort').hidden?'hidden':'SHOWN')+' · halfHint '+!!c.halfHint+' · answer box '+(document.getElementById('answerArea').hidden?'hidden':'shown')+' · prefix "'+(document.getElementById('hintPrefix')||{}).textContent+'"');log.push('DONE');out();},600);},900);},900);}
  // done: all right, one wrong on the way
  var k2=0;(function step(){if(kwLetters().done||k2++>40){setTimeout(function(){board('DONE');log.push(where());log.push('e2d now '+conf()+' (slips '+kwLetters().slips+') · owed '+!!(kwLazy().first||{})[WID]);fit('letters done');log.push('DONE');out();},900);return;}
   if(k2===2&&wrongTile())wrongTile().click();rightTile().click();setTimeout(step,120);})();
  return;}
}
setTimeout(tick,600);
