// A story's 3 questions at its end (story.js plan: its own question and two "What happened in the story?"), each of 2
// options: the options, the one right, the Meaning under the gist's lines, the verdict, the sound, the direction (Hebrew).
// usage: seed.js (localStorage course, window.KW_SOUNDS = [], KW_RIDES_OFF), cp driver_storyq.js $W/driver.js;
//   URL=http://localhost:PORT/phone.html QS="?w=390&h=664&q=phone%3D1%26story%3Da1-geburtstag" COARSE=1 NOANIM=1 run.sh 60000
//   (story%3D<id>; %26course%3D<c>: set again if seed.js was missed; %26shot%3D1: stops at the first gist question, its Meaning shown, for a screenshot: run.sh 60000 out.png)
var P=document.createElement('pre');P.id='OUT';P.style.display='none';document.body.appendChild(P);var log=[],phase=0,n=0,did={};
var ID=(location.search.match(/story=([\w-]+)/)||[])[1]||'b1',SHOT=/shot=1/.test(location.search);
window.addEventListener('error',function(e){log.push('ERR '+e.message+' @'+e.lineno);out();});
function FLAG(){return (window.KW_COURSE||{}).id+(window.KW_COURSE&&KW_COURSE.pending?' (pending)':'');}
function out(){P.textContent=log.join('\n');}
function key(k){document.dispatchEvent(new KeyboardEvent('keydown',{key:k,bubbles:true,cancelable:true}));}
function txt(s){var e=document.querySelector(s);return e?e.innerText.replace(/\s+/g,' ').trim():'';}
function tick(){n++;out();if(n>400){log.push('stop');return out();}
 if(phase===0){var lv=document.querySelectorAll('.kw-level button.kw-lv');if(lv.length){lv[1].click();phase=1;}else if(n>6&&window.kwStoryGo)phase=1;var sk=document.querySelector('.kw-intro-full .kw-skip, .kw-intro .kw-skip');if(sk)sk.click();return setTimeout(tick,400);}
 var nm=document.querySelector('.kw-level input.kw-name');if(nm){nm.value='Lina';document.querySelector('.kw-level .re-row button').click();return setTimeout(tick,400);}
 var sk2=document.querySelector('.kw-skip');if(sk2){sk2.click();return setTimeout(tick,300);}
 if(phase===1){if(!window.kwStoryGo||n<25)return setTimeout(tick,300);kwFreePlay();log.push('story '+kwStoryGo(ID)+' · '+FLAG());phase=2;key('Enter');return setTimeout(tick,500);}
 var s=window.kwStory&&kwStory();if(s&&s.phase!==window.LASTPH){window.LASTPH=s.phase;log.push('phase '+s.phase+' '+JSON.stringify(s.qs||''));}
 if(!s&&!did.q0&&(did.re||0)<4){did.re=(did.re||0)+1;log.push('story gone ('+kwCur().mode+'): again '+kwStoryGo(ID));window.LASTPH='';return setTimeout(tick,800);}   // (a start screen that came after it)
 if(!s){log.push('DONE · mode '+kwCur().mode);return out();}
 if(s.phase==='q'){var q=s.qs[s.qi],opts=Array.from(document.querySelectorAll('#verbSort .st-opt'));
  if(did['q'+s.qi]){if(did['q'+s.qi]<2){did['q'+s.qi]=2;log.push('  verdict: '+txt('#sub')+' · meanings shown: '+opts.map(function(o){var m=o.querySelector('.st-opt-en');return m?getComputedStyle(m).display!=='none':'-';}).join(','));}key('Enter');return setTimeout(tick,300);}
  did['q'+s.qi]=1;
  var oks=opts.map(function(o){return o.querySelector('.st-opt-en')?o.firstChild.textContent:o.textContent;});
  log.push('Q'+(s.qi+1)+' '+q+' · '+txt('#verbSort .st-line')+' · options '+opts.length+': '+JSON.stringify(oks)+' · dir '+opts.map(function(o){return getComputedStyle(o).direction;}).join(','));
  if(/gist/.test(q)){var tg=document.querySelector('#verbSort .st-gist-en');if(tg){tg.click();log.push('  Meaning → "'+tg.textContent+'": '+JSON.stringify(opts.map(function(o){var m=o.querySelector('.st-opt-en');return m&&getComputedStyle(m).display!=='none'?m.textContent:'(hidden)';})));}
   if(SHOT&&!did.shot){did.shot=1;log.push('SHOT');if(window.kwFit){var f=kwFit('gist');if(f)log.push(f);}return out();}}
  var k0=KW_SOUNDS.length;opts[s.qi%2].click();
  log.push('  picked '+(s.qi%2)+': '+(document.querySelector('#verbSort .st-opt.bad')?'wrong':'right')+' · right marked '+document.querySelectorAll('#verbSort .st-opt.ok').length);
  setTimeout(function(){log.push('  sounds: '+JSON.stringify(KW_SOUNDS.slice(k0).map(function(x){return (x.via||'')+' '+(x.text||x.url||x.name||'');})));},2500);
  return setTimeout(tick,300);}
 key('Enter');return setTimeout(tick,300);}
var CRS=(location.search.match(/course=(\w+)/)||[])[1];
if(CRS&&(!window.KW_COURSE||KW_COURSE.pending||KW_COURSE.id!==CRS)&&!sessionStorage.getItem('sq.re')){sessionStorage.setItem('sq.re','1');localStorage.setItem('keyword.course',CRS);localStorage.setItem('keyword.reset','9');location.reload();}   // (seed.js missed: the course set, once)
else{log.push('load '+FLAG());out();setTimeout(tick,800);}
