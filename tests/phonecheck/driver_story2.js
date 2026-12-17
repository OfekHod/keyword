// A story's word bubble (a tap on the same word or anywhere else closes it), the words-met count after a tap, the
// speaker beside Meaning, and the answer's meaning shown under the question's once answered right.
// usage: seed.js (localStorage, window.KW_SOUNDS = []), cp driver_story2.js $W/driver.js;
//   URL=http://localhost:PORT/phone.html QS="?w=390&h=664&q=phone%3D1%26story%3Db1" COARSE=1 NOANIM=1 run.sh 60000
var P=document.createElement('pre');P.id='OUT';P.style.display='none';document.body.appendChild(P);var log=[],phase=0,n=0,did={};
var ID=(location.search.match(/story=([\w-]+)/)||[])[1]||'b1';
window.addEventListener('error',function(e){log.push('ERR '+e.message+' @'+e.lineno);out();});
function out(){P.textContent=log.join('\n');}
function key(k){document.dispatchEvent(new KeyboardEvent('keydown',{key:k,bubbles:true,cancelable:true}));}
function txt(s){var e=document.querySelector(s);return e?e.innerText.replace(/\s+/g,' ').trim():'';}
function met(){var b=document.querySelector('#stats .s-met b');return b?b.textContent:'?';}
function tip(){return document.querySelector('#verbSort .ord-tip')?'open "'+txt('#verbSort .ord-tip')+'"':'closed';}
function tap(b){b.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}));b.click();}
function tick(){n++;out();if(n>300){log.push('stop');return out();}
 if(phase===0){var lv=document.querySelectorAll('.kw-level button.kw-lv');if(lv.length){lv[1].click();phase=1;}else if(n>6&&window.kwStoryGo)phase=1;var sk=document.querySelector('.kw-intro-full .kw-skip, .kw-intro .kw-skip');if(sk)sk.click();return setTimeout(tick,400);}
 var nm=document.querySelector('.kw-level input.kw-name');if(nm){nm.value='Lina';document.querySelector('.kw-level .re-row button').click();return setTimeout(tick,400);}
 var sk2=document.querySelector('.kw-skip');if(sk2){sk2.click();return setTimeout(tick,300);}
 if(phase===1){if(!window.kwStoryGo)return setTimeout(tick,300);kwFreePlay();log.push('story '+kwStoryGo(ID));phase=2;key('Enter');return setTimeout(tick,500);}
 var s=window.kwStory&&kwStory();if(s&&s.phase!==window.LASTPH){window.LASTPH=s.phase;log.push('phase '+s.phase+' '+JSON.stringify(s.qs||''));}
 if(!s){log.push('no story · mode '+kwCur().mode);return out();}
 if(s.phase==='read'){
  if(s.at===0&&!did.tap){did.tap=1;
   var toks=Array.from(document.querySelectorAll('#verbSort .st-cur button.st-tok'));
   log.push('met before: '+met());
   var b=toks[1]||toks[0];tap(b);log.push('tap "'+b.textContent+'" → '+tip()+' · met '+met());
   tap(b);log.push('same word again → '+tip());
   tap(b);log.push('again → '+tip());
   tap(document.getElementById('prompt')||document.body);document.body.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}));log.push('tap elsewhere → '+tip());
   var c=toks[2]||toks[0];tap(c);log.push('tap "'+c.textContent+'" → '+tip()+' · met '+met());
   var h=document.querySelector('#verbSort .st-hear');log.push('speaker: '+(h?'"'+h.textContent+'" beside "'+h.previousSibling.textContent+'"':'none'));
   var k0=KW_SOUNDS.length;if(h)h.click();var e=KW_SOUNDS.slice(k0).map(function(x){return x.via+' '+x.text;});log.push('speaker played: '+JSON.stringify(e));
   if(window.kwFit){var f=kwFit('read');if(f)log.push(f);}
  }
  key('Enter');return setTimeout(tick,300);}
 if(s.phase==='q'){var q=s.qs[s.qi],opts=Array.from(document.querySelectorAll('#verbSort .st-opt'));
  if(did['q'+s.qi]){key('Enter');return setTimeout(tick,300);}did['q'+s.qi]=1;
  if(/story/.test(q)&&opts.length){opts[0].click();
   log.push('story question ('+(document.querySelector('#verbSort .st-opt.bad')?'wrong pick':'right pick')+'): "'+txt('#verbSort .st-line')+'" · its meaning "'+txt('#verbSort .st-en')+'" · answer meaning "'+txt('#verbSort .st-ae')+'"');if(window.kwFit){var f2=kwFit('answered');if(f2)log.push(f2);}if(/shot/.test(location.search)){log.push('SHOT');return out();}}
  else if(opts.length)opts[0].click();else{document.querySelector('#answer').value='x';key('Enter');}
  return setTimeout(tick,300);}
 if(s.phase==='done'){log.push('DONE');return out();}
 key('Enter');return setTimeout(tick,300);}
setTimeout(tick,800);
