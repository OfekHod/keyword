// Ordering cards played with the keys only: Tab / Shift+Tab ring a tile, Enter tries it (a wrong one first on card 1),
// then the finished sentence: the first word ringed with its meaning, Tab through the words, Enter on to the next card.
// shot=hint|ring|glide|tip|tap stops there for a screenshot (tap: the meaning shown by a click, as on a phone).
// usage (a computer, 1200 wide): seed.js with keyword.intro.<c>=1, cp driver_keys.js $W/driver.js; URL=http://localhost:PORT/index.html [QS=?shot=tip] WIN=1200,900 run.sh 60000 [shot.png]
var P=document.createElement('pre');P.id='OUT';P.style.display='none';document.body.appendChild(P);var log=[],phase=0,n=0;
var SHOT=(location.search.match(/shot=(\w+)/)||[])[1]||'';
window.addEventListener('error',function(e){log.push('ERR '+e.message+' @'+e.lineno)});
function out(){P.textContent=log.join('\n');}
function key(k,shift){var e=new KeyboardEvent('keydown',{key:k,shiftKey:!!shift,bubbles:true,cancelable:true});document.dispatchEvent(e);return e.defaultPrevented;}
function ring(){return document.querySelector('#verbSort .vs-tile.kf');}
function tipText(){var t=document.querySelector('#verbSort .ord-tip');return t?t.innerText.replace(/\n/g,' '):'(none)';}
window.kwGlideLog=[];var cards=[5,0,6],cn=0,stepBad=0;
function freeze(ms){var tg=[];document.getAnimations().forEach(function(a){if(window.CSSTransition&&a instanceof CSSTransition||window.CSSAnimation&&a instanceof CSSAnimation)return;var t=a.effect&&a.effect.target;if(!t||!t.closest('#verbSort'))return;tg.push(t.textContent);try{a.pause();a.currentTime=ms;}catch(e){}});log.push('frozen glides: '+tg.join(','));}
function stop(why){log.push('SHOT ready '+why);out();}
function tick(){n++;P.setAttribute("data-st",phase+"|"+n+"|"+(window.kwCur?kwCur().mode:""));out();if(n>400){log.push('stop');return out();}
 if(phase===0){if(document.querySelector('.kw-level button.kw-lv'))phase=1;else if(n>4&&!document.querySelector('.kw-intro-full,.kw-intro'))phase=2;var sk=document.querySelector('.kw-intro-full .kw-skip, .kw-intro .kw-skip');if(sk){sk.click();phase=1;}return setTimeout(tick,400);}
 if(phase===1){var lv=document.querySelectorAll('.kw-level button.kw-lv');if(lv.length){lv[1].click();phase=2;}return setTimeout(tick,400);}
 var nm=document.querySelector('.kw-level input.kw-name');if(nm){nm.value='Lina';document.querySelector('.kw-level .re-row button').click();return setTimeout(tick,400);}
 var o=(document.querySelector('.round-end')||(window.kwNoteEl&&kwNoteEl()));if(o){o.querySelector('button').click();return setTimeout(tick,500);}
 if(phase===2){var sk2=document.querySelector('.kw-skip');if(sk2){sk2.click();return setTimeout(tick,400);}phase=3;kwSentGo('order',cards[cn]);log.push('CARD '+cn+': '+kwCurObj().sent.de+' | hint shown: '+!!document.querySelector('#verbSort .kf-hint'));return setTimeout(tick,600);}
 var sk3=document.querySelector('.kw-skip');if(sk3){sk3.click();return setTimeout(tick,300);}if(SHOT==='hint'&&phase===3)return stop('hint');
 var cur=kwCurObj(),c=kwCur(),so=cur&&cur.sort;
 if(phase===3&&so&&so.order&&c.mode==='sort'){
  var nx=so.placed.length,want=so.words[nx],list=Array.from(document.querySelectorAll('#verbSort .ord-tiles .vs-tile')),sh=cn===1;
  if(cn===0&&nx===1&&!so.kwWrong){so.kwWrong=1;var k0=0;do{key('Tab');k0++;}while(ring()&&ring().textContent===want&&k0<20);
   var r0=ring(),m0=so.miss,p0=so.placed.length;var pd=key('Enter');
   log.push('  wrong Enter on "'+r0.textContent+'": '+(so.placed.length===p0&&so.miss===m0+1&&r0.parentNode===so.tiles?'stayed, slip counted':'LANDED or no slip')+', ring still on it: '+(ring()===r0)+', default stopped: '+pd);
   if(SHOT==='ring')return stop('ring');return setTimeout(tick,700);}
  var k=0,prevent=true,ae=document.activeElement;
  do{prevent=key('Tab',sh)&&prevent;k++;}while((!ring()||ring().textContent!==want)&&k<30);
  if(!ring()||ring().textContent!==want){log.push('  NO ring reached "'+want+'"');return out();}
  if(document.activeElement!==ae)log.push('  FOCUS moved to '+document.activeElement.tagName);
  var m1=so.miss,before=ring();
  if(SHOT==='glide'&&cn===0&&nx===3){key('Enter');before.getAnimations().forEach(function(a){if(a instanceof CSSTransition)return;a.pause();a.currentTime=110;});log.push('glide '+kwGlideLog.join(';'));return stop('glide (frozen at 110 of 300 ms)');}
  key('Enter');
  var ok=so.placed.length===nx+1&&so.placed[nx].node===before&&so.miss===m1;
  var anims=before.getAnimations().length;
  log.push('  '+(sh?'Shift+':'')+'Tab x'+k+' → "'+want+'" Enter: '+(ok?'placed':'NOT PLACED or slip')+', glides '+anims+', ring now '+(ring()?'"'+ring().textContent+'"'+(ring().parentNode===so.tiles?' (in tiles)':' (line)'):'none')+(prevent?'':' TAB NOT STOPPED'));
  log.push('    glide: '+kwGlideLog.join(' ; '));kwGlideLog.length=0;if(!ok)stepBad++;
  return setTimeout(tick,cn===2?0:400);}
 if(phase===3&&so&&so.order&&c.mode==='sorted'){
  phase=4;var tips=[];log.push('  done ('+so.miss+' slips), verdict "'+(document.querySelector('.ord-said-box')||{innerText:''}).innerText.replace(/\n/g,' | ')+'"');
  log.push('  ring on first word: '+(ring()===so.placed[0].node)+' "'+(ring()&&ring().textContent)+'" tip: '+tipText());
  if(SHOT==='tap'){so.placed[1].node.click();return stop('tap: '+tipText());}
  for(var i=1;i<so.placed.length;i++){key('Tab');tips.push(ring().textContent+' → '+tipText());}
  log.push('  Tab through: '+tips.join(' ; '));
  key('Tab');log.push('  Tab wraps to first: '+(ring()===so.placed[0].node));
  key('Tab',true);log.push('  Shift+Tab: "'+ring().textContent+'" '+tipText());
  if(SHOT==='tip'&&cn===0){key('Tab');key('Tab');key('Tab');return stop('tip "'+ring().textContent+'" '+tipText());}
  var was=cur;key('Enter');
  setTimeout(function(){log.push('  Enter → '+(kwCurObj()!==was?'next card ('+kwCur().mode+')':'STAYED'));cn++;if(cn<cards.length){phase=2;}else{log.push('KEYS done, bad steps '+stepBad);return out();}tick();},500);return;}
 return setTimeout(tick,300);}
setTimeout(tick,1500);
