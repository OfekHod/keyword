// A weak regular word (not from the lagoon): both its cards set to 5% (kwAdopt), its English → German card is the word part
// tiles card. Built clean: its German card climbs to the half word (22%, 13% within a minute of the last answer); the meaning side stays typed (half word); at 60%
// plain typing. ?w=<id> (default Bahnhof). ?shot=1: stops at the start of the tiles card (for a screenshot).
// usage: cat layout.js driver_weak.js > $W/driver.js
var P=document.createElement('pre');P.id='OUT';P.style.display='none';document.body.appendChild(P);var log=[],phase=0,n=0;
var Q=new URLSearchParams(location.search),WID=Q.get('w')||'Bahnhof',SHOT=Q.get('shot');
window.addEventListener('error',function(e){log.push('ERR '+e.message+' @'+e.lineno);out();});
function out(){if(!P.isConnected)document.body.appendChild(P);P.textContent=log.join('\n');if(phase>=3)document.querySelectorAll('.round-end').forEach(function(e){e.remove();});}
function key(k){var e=new KeyboardEvent('keydown',{key:k,bubbles:true,cancelable:true});document.dispatchEvent(e);return e.defaultPrevented;}
function fit(tag){if(window.kwFit){var r=kwFit(tag);log.push(r||'ok layout '+tag);}}
function tiles(){return Array.prototype.slice.call(document.querySelectorAll('#verbSort .lt-tiles .vs-tile:not([disabled])'));}
function rightTile(){var L=kwLetters(),w=L.cells[L.at];return tiles().find(function(b){return b.textContent===w;});}
function pct(dir){var c=kwLazyCard(WID,dir);return c===null?'none':Math.round(c*100)+'%';}
function card(tag){var c=kwCurObj()||{},L=kwLetters(),vs=document.getElementById('verbSort');
  log.push(tag+': mode '+kwCur().mode+' · tiles '+(vs.hidden||!L?'no':'YES weak '+L.weak+' parts '+L.parts+' want '+JSON.stringify(L.cells))+' · halfHint '+!!c.halfHint+' · answer box '+(document.getElementById('answerArea').hidden?'hidden':'shown')+' · label "'+document.getElementById('label').textContent+'" · prompt "'+document.getElementById('prompt').textContent+'" · sub "'+document.getElementById('sub').textContent+'"');}
function lazyNote(){var z=kwLazy();return 'lagoon owed '+!!(z.first&&z.first[WID])+' · tileTries '+JSON.stringify(z.tileTries||{});}
function tick(){n++;out();if(n>200){log.push('stop');return out();}
 if(!window.kwWordGo||!window.kwLazy||!document.getElementById('card'))return setTimeout(tick,400);
 if(phase===0){var sk=document.querySelector('.kw-intro-full .kw-skip, .kw-intro .kw-skip');if(sk){sk.click();phase=1;}else if(n>12)phase=2;return setTimeout(tick,400);}
 if(phase===1){var lv=document.querySelectorAll('.kw-level button.kw-lv');if(lv.length){lv[1].click();phase=2;}return setTimeout(tick,400);}
 var nm=document.querySelector('.kw-level input.kw-name');if(nm){nm.value='Lina';document.querySelector('.kw-level .re-row button').click();return setTimeout(tick,400);}
 if(phase===2){phase=3;kwAdopt([WID],0.05);log.push('word '+WID+' · e2d '+pct('e2d')+' d2e '+pct('d2e')+' · tiles text "'+kwLettersText(WID)+'"');kwWordGo(WID,'e2d');return setTimeout(tick,700);}
 if(phase===3){phase=4;card('WEAK e2d');fit('weak tiles start');if(SHOT){log.push('DONE');return out();}
  var k=0;(function step(){if(kwLetters().done||k++>40){setTimeout(function(){card('BUILT');log.push('e2d now '+pct('e2d')+' (want 22%; 13% here: adopted under a minute ago, the quick-repeat half gain) · '+lazyNote());fit('weak tiles done');
     key('Enter');setTimeout(function(){kwWordGo(WID,'e2d');setTimeout(function(){card('NEXT e2d (13%: half word)');
       kwAdopt([WID],0.05);kwWordGo(WID,'d2e');setTimeout(function(){card('d2e at 5%');
         kwAdopt([WID],0.6);kwWordGo(WID,'e2d');setTimeout(function(){card('e2d at 60% (plain)');log.push('DONE');out();},600);},600);},600);},900);},900);return;}
   rightTile().click();setTimeout(step,120);})();
  return;}
}
setTimeout(tick,600);
