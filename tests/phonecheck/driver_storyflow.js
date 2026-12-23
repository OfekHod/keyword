// A story's flow (app.js storyOpen, storyOrd, storyPicked): the cover; the opening sampled at many times of its motion (the
// first page's font sizes and places must never change: it is laid out before, under the cover); each sentence's meaning
// put in order (a wrong tile first: a slip; then right: on by itself), Meaning on one sentence (not asked), Skip on
// another; each question picked and on by itself. stop=cover|mid|page|ord|glide|settled|q stops there (glide: sentence 2's tiles coming in; settled: sentence 2, its tiles in) for a screenshot.
// usage: cat layout.js driver_storyflow.js > $W/driver.js; URL=http://localhost:PORT/phone.html QS="?w=390&h=844&q=phone%3D1%26story%3Da1-markt" run.sh 60000
var P=document.createElement('pre');P.id='OUT';P.style.display='none';document.body.appendChild(P);var log=[];
var STOP=(location.search.match(/stop=(\w+)/)||[])[1]||'',ID=(location.search.match(/story=([\w-]+)/)||[])[1]||'a1-markt';
window.addEventListener('error',function(e){log.push('ERR '+e.message+' @'+e.lineno)});
function out(){P.textContent=log.join('\n');}
function q(s){return document.querySelector(s);}
function txt(s){var e=q(s);return e?e.innerText.replace(/\s+/g,' ').trim():'';}
function fit(tag){if(!window.kwFit)return;var f=kwFit(tag);if(f)log.push(f);}
function key(k){document.dispatchEvent(new KeyboardEvent('keydown',{key:k,bubbles:true,cancelable:true}));}
function later(f,ms){setTimeout(f,ms);}
function snap(){   // the first page: each text's font size and place (rounded)
  var r=[];document.querySelectorAll('#verbSort > :not(.sc-layer) .st-tok, #verbSort > :not(.sc-layer) .st-title, #verbSort > .st-ord .vs-tile, #verbSort .st-en-btn').forEach(function(n){var b=n.getBoundingClientRect(),cs=getComputedStyle(n);r.push(cs.fontSize+'@'+Math.round(b.left)+','+Math.round(b.top)+','+Math.round(b.width)+'x'+Math.round(b.height));});return r.join(' ');}
function step0(){
  var sk=q('.kw-intro-full .kw-skip');if(sk)sk.click();
  later(function(){
    var lv=document.querySelectorAll('.kw-level button.kw-lv');if(lv[1])lv[1].click();
    var nm=q('.kw-level input.kw-name');if(nm){nm.value='Tester';nm.dispatchEvent(new Event('input',{bubbles:true}));}
    var go=q('.kw-level .re-row button');if(go)go.click();
    var tries=0;later(function go1(){if(!window.kwStoryGo||!window.kwCur){if(++tries<40)return later(go1,500);log.push('no game');return out();}var ng=q('#groupCard .gc-go');if(ng)ng.click();if(window.kwFreePlay)kwFreePlay();
      var id=kwStoryGo(ID);log.push('story '+id+' · '+JSON.stringify(kwStory()));later(cover,1500);},1200);
  },800);
}
function cover(){
  fit('cover');log.push('COVER title "'+txt('.sc-title')+'" go "'+txt('#touchGo')+'" page text "'+txt('.sc-page')+'"');
  if(STOP==='cover')return out();
  var st=window.setTimeout,held=null;
  if(STOP==='mid')window.setTimeout=function(f,ms){if(ms===880){held=f;return 0;}return st.apply(this,arguments);};
  kwStoryOpen();window.setTimeout=st;
  var an=kwStoryOpening();log.push('opening: '+(an?an.length:0)+' animations · '+JSON.stringify(kwStory())+' · label "'+txt('#label')+'"');
  if(!an)return out();
  an.forEach(function(a){a.pause();});
  var ref=null,bad=0,props={};
  an.forEach(function(a){var kf=a.effect.getKeyframes();Object.keys(kf[0]).forEach(function(k){if(!/^(offset|easing|composite|computedOffset)$/.test(k))props[k]=1;});});
  log.push('  animated properties: '+Object.keys(props).join(','));
  var total=Math.max.apply(null,an.map(function(a){var t=a.effect.getComputedTiming();return t.endTime;}));
  log.push('  length: '+total+' ms');
  for(var t=0;t<=total;t+=40){an.forEach(function(a){a.currentTime=t;});var s=snap();if(ref===null){ref=s;log.push('  page at 0 ms: '+s.split(' ').length+' texts, sizes '+s.split(' ').map(function(x){return x.split('@')[0]}).filter(function(x,i,a){return a.indexOf(x)===i}).join('/'));}else if(s!==ref){bad++;if(bad<4)log.push('  CHANGED at '+t+' ms');}
    if(t%160===0){var pg=q('#verbSort > .st-story .st-cur'),ly=q('.sc-layer'),cv=q('.sc-cover');log.push('  t='+t+' page opacity '+(pg?(+getComputedStyle(pg).opacity).toFixed(2):'-')+' · cover layer '+(ly?(+getComputedStyle(ly).opacity).toFixed(2):'-')+' · cover '+(cv?getComputedStyle(cv).transform.slice(0,40):'-'));}}
  log.push('  page sampled every 40 ms: '+(bad?bad+' CHANGES':'never changed (font sizes and places)'));
  if(STOP==='mid'){an.forEach(function(a){a.currentTime=420;});log.push('SHOT ready');return out();}
  an.forEach(function(a){a.play();});
  later(page,1200);
}
var at=-1;
function page(){
  var s=kwStory();log.push('after open: '+JSON.stringify(s)+' layer '+!!q('.sc-layer')+' · font '+getComputedStyle(q('#verbSort .st-cur')).fontSize);
  if(STOP==='page'){fit('page');log.push('SHOT ready');return out();}
  sentence();
}
function sentence(){
  var s=kwStory();if(!s)return out();
  if(s.phase!=='read'){return question();}
  var ak=window.kwStoryAsk&&kwStoryAsk();
  if(ak&&!ak.done&&ak.stage==='de'){var h=q('#answer');if(q('#answerArea').hidden)return later(sentence,300);log.push('HEARD '+(s.at+1)+' "'+ak.w+'" speaker '+!!q('#verbSort .st-cur .st-hearw'));h.value=ak.w;h.dispatchEvent(new Event('input',{bubbles:true}));return later(function(){if(kwStoryAsk().stage==='de')key('Enter');later(sentence,500);},300);}   // heard and written first (driver_storyask.js checks it)
  if(ak&&!ak.done){   // its hardest word first (storyAsk): sentence 1 typed right, 2 tapped (its answer), 3 typed wrong, then right again
    fit('ask '+(s.at+1));log.push('ASK '+(s.at+1)+' "'+ak.w+'" ('+ak.en+') marked '+!!q('#verbSort .st-cur .st-ask')+' box '+!q('#answerArea').hidden+' sub "'+txt('#sub')+'" go shown '+(q('#gkGo')&&getComputedStyle(q('#gkGo')).display!=='none'&&!q('#gkGo').hidden));
    if(s.at===1){q('#verbSort .st-cur .st-ask').click();}
    else{var a=q('#answer');a.value=s.at===2?'xyzq':ak.en;a.dispatchEvent(new Event('input',{bubbles:true}));later(function(){if(!kwStoryAsk().done)key('Enter');},300);}
    later(function(){var k2=kwStoryAsk();log.push('  answered: '+JSON.stringify(k2)+' sub "'+txt('#sub')+'" box '+!q('#answerArea').hidden);},700);
    return later(function(){var k3=kwStoryAsk();log.push('  4.5 s later: on to the ordering by itself: '+!!(k3&&k3.on)+' ord '+!!kwStoryOrd());sentence();},4500);
  }
  at=s.at;var o=kwStoryOrd();fit('read '+(at+1));
  if(at===1&&STOP==='glide'){var ia=kwStoryOrdIn()||[];ia.forEach(function(a){a.pause();a.currentTime=420;});window.setTimeout=function(){return 0;};log.push('tiles coming in: '+ia.length+' animations, held at 420 ms · SHOT ready');return out();}
  if(at===1&&STOP==='settled'){later(function(){fit('settled');log.push('settled: '+JSON.stringify(kwStoryOrd())+' SHOT ready');out();window.setTimeout=function(){return 0;};},1500);return;}
  log.push('READ '+(at+1)+' "'+txt('#verbSort .st-cur')+'" sub "'+txt('#sub')+'" go "'+txt('#touchGo')+'" order '+(o?JSON.stringify(o.words)+' tiles '+JSON.stringify(o.tiles):'none'));
  if(!o){key('Enter');return later(sentence,400);}
  if(at===1){q('#verbSort .st-en-btn').click();log.push('  Meaning: ord '+JSON.stringify(kwStoryOrd())+' meaning "'+txt('#verbSort .st-en')+'" go "'+txt('#touchGo')+'"');key('Enter');return later(sentence,400);}
  if(at===2){key('Enter');log.push('  Skip → '+JSON.stringify(kwStory()));return later(sentence,400);}
  var wrong=o.tiles.find(function(x){return x!==o.words[0];});
  if(wrong){kwStoryOrdTap(wrong);log.push('  wrong "'+wrong+'" → miss '+kwStoryOrd().miss+' placed '+kwStoryOrd().placed.length+' line no '+!!q('.st-ord-line.no'));}
  var n=STOP==='ord'?Math.ceil(o.words.length/2):o.words.length;
  for(var i=0;i<n;i++)kwStoryOrdTap(o.words[i]);
  if(STOP==='ord'){fit('ord');log.push('  placed '+JSON.stringify(kwStoryOrd().placed)+' SHOT ready');return out();}
  var d=kwStoryOrd();fit('built '+(at+1));log.push('  built: '+JSON.stringify(d)+' sub "'+txt('#sub')+'" line "'+txt('.st-ord-line')+'" go "'+txt('#touchGo')+'"');
  later(function(){log.push('  0.5 s later: '+JSON.stringify(kwStory()));},500);
  later(function(){var s2=kwStory();log.push('  3.5 s later: at '+(s2&&s2.at)+' phase '+(s2&&s2.phase)+' (on by itself: '+(s2&&(s2.at!==at||s2.phase!=='read'))+')');sentence();},3500);
}
var qn=0;
function question(){
  var s=kwStory();if(!s){log.push('AFTER mode '+(window.kwCur?kwCur().mode:'?')+' label "'+txt('#label')+'" ord record '+JSON.stringify((JSON.parse(localStorage.getItem('keyword.v1')||'{}').story||{}).ord||{}));return out();}
  if(s.phase!=='q'){log.push('phase '+s.phase);return out();}
  if(++qn>8)return out();
  var qi=s.qi,opts=document.querySelectorAll('#verbSort .st-opt');fit('q '+(qi+1));
  log.push('Q '+(qi+1)+' '+s.qs[qi]+' sub "'+txt('#sub')+'" options '+opts.length);
  if(opts.length){var pickWrong=qi%2===1,b=null;opts.forEach(function(x){if(!b&&(pickWrong?!x.classList.contains('ok'):true))b=x;});
    // the right one is not marked before: pick the first (q1) or the last (q2)
    b=pickWrong?opts[opts.length-1]:opts[0];b.click();}
  else{q('#answer').value='xyz';key('Enter');}
  if(STOP==='q'&&opts.length){later(function(){fit('q answered');log.push('  answered: sub "'+txt('#sub')+'" SHOT ready');out();window.setTimeout=function(){return 0;};},400);return;}   // (held there: no going on)
  log.push('  → sub "'+txt('#sub')+'"');
  later(function(){var s2=kwStory();log.push('  0.6 s later: '+JSON.stringify(s2&&{phase:s2.phase,qi:s2.qi}));},600);
  later(function(){var s2=kwStory();log.push('  3.5 s later: '+JSON.stringify(s2&&{phase:s2.phase,qi:s2.qi})+(opts.length?' (on by itself: '+(!s2||s2.qi!==qi)+')':''));if(s2&&s2.qi===qi&&s2.phase==='q')key('Enter');later(question,400);},3500);
}
setTimeout(step0,1500);setInterval(out,500);
