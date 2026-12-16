// A story played through: the level chosen (A1), then kwStoryGo(id) (default a1-jonas), Start, a word tapped (its meaning
// and where it went), every sentence, every question answered (an option clicked, or the typed answer given),
// and the card after it (no end card: the game goes straight on). TIER=strong|struggling in the query sets the ladder's tier first (its questions differ).
// shot=read|pick|typed stops there for a screenshot (read: sentence 4 with a word's bubble).
// usage: seed.js (localStorage), cp driver_story.js $W/driver.js; [QS=?story=a1-jonas&tier=strong] run.sh 60000
// At phone sizes (every screen checked with kwFit, layout.js): cat layout.js driver_story.js > $W/driver.js, then
// URL=http://localhost:PORT/phone.html QS="?w=390&h=664&q=phone%3D1%26story%3Db7%26tier%3Dstrong" COARSE=1 NOANIM=1 run.sh
var P=document.createElement('pre');P.id='OUT';P.style.display='none';document.body.appendChild(P);var log=[],phase=0,n=0;
var SHOT=(location.search.match(/shot=(\w+)/)||[])[1]||'';
var ID=(location.search.match(/story=([\w-]+)/)||[])[1]||'',TIER=(location.search.match(/tier=(\w+)/)||[])[1]||'';
window.addEventListener('error',function(e){log.push('ERR '+e.message+' @'+e.lineno)});
function out(){P.textContent=log.join('\n');}
function key(k){var e=new KeyboardEvent('keydown',{key:k,bubbles:true,cancelable:true});document.dispatchEvent(e);}
function txt(s){var e=document.querySelector(s);return e?e.innerText.replace(/\s+/g,' ').trim():'';}
function st(){return window.kwStory?kwStory():null;}
function fit(tag){if(!window.kwFit)return;var f=kwFit(tag);if(f)log.push(f);}
function tick(){n++;out();if(n>300){log.push('stop');return out();}
 if(phase===0){var lv=document.querySelectorAll('.kw-level button.kw-lv');if(lv.length){lv[1].click();phase=1;}else if(n>6&&window.kwStoryGo)phase=1;var sk=document.querySelector('.kw-intro-full .kw-skip, .kw-intro .kw-skip');if(sk)sk.click();return setTimeout(tick,400);}
 var o=(document.querySelector('.round-end')||(window.kwNoteEl&&kwNoteEl()));if(o&&phase<3){o.querySelector('button').click();return setTimeout(tick,400);}
 var sk2=document.querySelector('.kw-skip');if(sk2){sk2.click();return setTimeout(tick,300);}
 if(phase===1){if(TIER)kwLad().tier=TIER;var got=kwStoryGo(ID);log.push('story: '+got+' · '+JSON.stringify(st()));fit('intro');log.push('INTRO label="'+txt('#label')+'" prompt="'+txt('#prompt')+'" sub="'+txt('#sub')+'" go="'+txt('#touchGo')+'"');phase=2;key('Enter');return setTimeout(tick,300);}
 var s=st();
 if(phase===2&&!s){fit('after');log.push('AFTER mode='+(window.kwCur?kwCur().mode:'?')+' label="'+txt('#label')+'"');return out();}
 if(phase===2&&s){
  if(s.phase==='read'){
   fit('read '+(s.at+1));log.push('READ '+(s.at+1)+' label="'+txt('#label')+'" line="'+txt('#verbSort .st-cur')+'" before='+document.querySelectorAll('#verbSort .st-past').length+' scroll '+(function(l){return l?l.scrollTop+'/'+(l.scrollHeight-l.clientHeight):'-';})(document.querySelector('#verbSort .st-story')));
   if(s.at===0||s.at===3){var toks=document.querySelectorAll('#verbSort .st-cur button.st-tok');var b=toks[Math.min(toks.length-1,s.at===0?1:3)];b.click();fit('tap '+(s.at+1));if(SHOT==='read'&&s.at===3){log.push('SHOT ready');return out();}log.push('  tap "'+b.textContent+'" → tip "'+txt('#verbSort .ord-tip')+'" tapped='+b.classList.contains('st-tapped')+' wanted='+JSON.stringify(kwLad().wanted));}
   if(s.at===1){document.querySelector('#verbSort .st-en-btn').click();fit('meaning shown');log.push('  meaning: "'+txt('#verbSort .st-en')+'"');}
   key('Enter');return setTimeout(tick,250);}
  if(s.phase==='q'){
   fit('q '+(s.qi+1)+' '+s.qs[s.qi]);if((SHOT==='typed'&&/typed/.test(s.qs[s.qi]))||(SHOT==='pick'&&/pick/.test(s.qs[s.qi]))){log.push('SHOT ready');return out();}var q=s.qs[s.qi],opts=document.querySelectorAll('#verbSort .st-opt');
   log.push('Q '+(s.qi+1)+' '+q+' label="'+txt('#label')+'" sub="'+txt('#sub')+'" line="'+txt('#verbSort .st-line')+'" options=['+Array.from(opts).map(function(x){return x.textContent}).join(' | ')+'] box='+!document.querySelector('#answerArea').hidden+' placeholder="'+document.querySelector('#answer').placeholder+'"');
   if(opts.length){opts[s.qi%2?0:opts.length-1].click();}
   else{document.querySelector('#answer').value=s.qi===0?'xyz':'icy';key('Enter');}
   fit('q '+(s.qi+1)+' answered');log.push('  → sub "'+txt('#sub')+'"');key('Enter');return setTimeout(tick,250);}
  if(s.phase==='done'){fit('done');if(SHOT==='done'){log.push('SHOT ready');return out();}log.push('DONE label="'+txt('#label')+'" sub="'+txt('#sub')+'" rows: '+Array.from(document.querySelectorAll('#verbSort .st-row')).map(function(r){return r.innerText.replace(/\s+/g,' ')}).join(' ; '));phase=3;key('Enter');return setTimeout(tick,400);}
 }
 if(phase===3){log.push('AFTER mode='+(window.kwCur?kwCur().mode:'?')+' label="'+txt('#label')+'" story read: '+JSON.stringify((JSON.parse(localStorage.getItem('keyword.v1')||'{}').story||{}).read||{}));return out();}
 return setTimeout(tick,300);}
setTimeout(tick,800);
