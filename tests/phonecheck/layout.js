// Phone layout check: anything visible that spills out of the card, or off the screen,
// and one stage at a time: per card type, only its own parts may be visible (no chooser left over a sorting board).
window.kwFit=function(tag){
  var bad=[],vw=innerWidth,vh=innerHeight,card=document.getElementById('card');
  function vis(e){var r=e.getBoundingClientRect(),s=getComputedStyle(e);if(!(r.width>0&&r.height>0)||s.visibility==='hidden'||s.display==='none'||e.closest('[hidden],.card-ghost'))return false;
    for(var a=e;a&&a!==document.body;a=a.parentElement){var cs=getComputedStyle(a);if(+cs.opacity===0)return false;if(a!==e&&cs.overflow!=='visible'){var ar=a.getBoundingClientRect();if(r.top>=ar.bottom-1||r.bottom<=ar.top+1)return false;if(r.bottom>ar.bottom+1)return false;}}return true;}
  function name(e){return e.tagName.toLowerCase()+(e.id?'#'+e.id:'')+(e.className&&typeof e.className==='string'?'.'+e.className.trim().split(/\s+/).join('.'):'')+(e.textContent?' "'+e.textContent.trim().slice(0,18)+'"':'');}
  var over=document.querySelector('.round-end,.kw-level,.kw-intro-full,.course-pick');
  if(over){over.querySelectorAll('button,h1,h2,input,p').forEach(function(e){if(!vis(e))return;var r=e.getBoundingClientRect();
      var sc=e.closest('[style*="overflow"],.re-box,.re-words');if(r.bottom>vh+1||r.right>vw+1||r.left<-1)bad.push('off screen '+name(e)+' '+Math.round(r.bottom)+'>'+vh);});}
  else if(card&&vis(card)){var c=card.getBoundingClientRect();
    if(c.bottom>vh+1)bad.push('card below screen '+Math.round(c.bottom)+'>'+vh);
    card.querySelectorAll('*').forEach(function(e){if(!vis(e)||e.closest('.vs-tile.lifted'))return;var r=e.getBoundingClientRect();
      if(r.bottom>c.bottom+1||r.right>c.right+1||r.left<c.left-1)bad.push('out of card '+name(e)+' b'+Math.round(r.bottom)+'/'+Math.round(c.bottom)+' r'+Math.round(r.right)+'/'+Math.round(c.right));});
    var kb=document.querySelector('.gkb');if(kb&&vis(kb)){var k=kb.getBoundingClientRect();if(k.bottom>vh+1)bad.push('keyboard below screen');}
    bad=bad.concat(kwStage(card,vis,name));}
  var seen={};bad=bad.filter(function(b){var k=b.slice(0,40);if(seen[k])return false;seen[k]=1;return true;});
  return bad.length?'LAYOUT '+tag+' @'+vw+'x'+vh+': '+bad.slice(0,4).join(' ; ')+(bad.length>4?' (+'+(bad.length-4)+')':''):'';
};
// One stage at a time. Per card type: the parts of the card (its direct children, by id or class) that may be visible.
// Anything else visible on that card is a failure (e.g. the tense chooser's "Practice present" button under a sorting board).
window.KW_STAGES={
  // the sorting / matching board: label, verb, meaning, tiles and boxes; the Continue button only once it is sorted
  sort:{when:function(cl,m){return cl.contains('is-sort');},ok:['label','prompt','sub','verbSort','goRow'],
    noGo:function(m){return m==='sort';}},
  // a picture card: the picture and its word chips, with Skip (Continue once all are found)
  pic:{when:function(cl){return cl.contains('is-pic');},ok:['label','sub','picCard','goRow']},
  // the tense / group chooser: its chips and its practice button, with Skip
  group:{when:function(cl){return cl.contains('is-group');},ok:['label','prompt','sub','groupCard','goRow']},
  // a tense form to write: the sentence with its gap, the answer box, the check
  write:{when:function(cl,m,cur){return cl.contains('is-sent')&&!!(cur&&cur.gram);},ok:['label','prompt','sub','answerArea','feedback','goRow','touch-row','typeInstead','voiceTap','voiceHeard']}
};
window.KW_STAGE_ALWAYS=['flag','rankTab','fastBar','groupPanel','hintBoard'];   // small marks and closed panels, on any card
window.kwStage=function(card,vis,name){
  var cl=card.classList,m=window.kwCur?kwCur().mode:'',cur=window.kwCurObj?kwCurObj():null,bad=[],type=null;
  Object.keys(KW_STAGES).forEach(function(k){if(!type&&KW_STAGES[k].when(cl,m,cur))type=k;});
  if(!type)return bad;
  var rule=KW_STAGES[type],ok=rule.ok.concat(KW_STAGE_ALWAYS);
  Array.prototype.forEach.call(card.children,function(e){if(!vis(e))return;
    var keys=[e.id].concat(typeof e.className==='string'?e.className.trim().split(/\s+/):[]);
    if(!keys.some(function(k){return k&&ok.indexOf(k)>=0;}))bad.push('stage '+type+' shows '+name(e));});
  if(rule.noGo&&rule.noGo(m)){var g=document.getElementById('gkGo');if(g&&vis(g))bad.push('stage '+type+' shows '+name(g)+' while sorting');}
  if(type!=='group'){var gc=card.querySelector('.gc-go');if(gc&&vis(gc))bad.push('stage '+type+' shows the chooser button '+name(gc));}
  return bad;
};
