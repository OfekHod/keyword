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
    card.querySelectorAll('*').forEach(function(e){if(!vis(e)||e.closest('.vs-tile.lifted')||(e.closest('.bd-map')&&e.closest('.bd-map')!==e))return;   /* the blended card's small map: its world is clipped by the panel (the panel itself is checked) */var r=e.getBoundingClientRect();
      if(r.bottom>c.bottom+1||r.right>c.right+1||r.left<c.left-1)bad.push('out of card '+name(e)+' b'+Math.round(r.bottom)+'/'+Math.round(c.bottom)+' r'+Math.round(r.right)+'/'+Math.round(c.right));});
    /* a matching board's boxes clip what overflows them (so vis() skips it): each word chip and meaning must sit whole inside its box */
    card.querySelectorAll('.vs-bins.match .vs-bin').forEach(function(b){var br=b.getBoundingClientRect();if(!(br.height>0))return;b.querySelectorAll('.vs-name, .vs-in .vs-tile:not(.kw-ghost)').forEach(function(e){if(e.getAnimations&&e.getAnimations().some(function(a){return a.playState==='running';}))return;   /* a chip still gliding in */var r=e.getBoundingClientRect();
      if(r.height>0&&(r.bottom>br.bottom-1||r.top<br.top+1))bad.push('cut in its box '+name(e)+' b'+Math.round(r.bottom)+'/'+Math.round(br.bottom)+' t'+Math.round(r.top)+'/'+Math.round(br.top));});});
    var kb=document.querySelector('.gkb');if(kb&&vis(kb)){var k=kb.getBoundingClientRect();if(k.bottom>vh+1)bad.push('keyboard below screen');}
    bad=bad.concat(kwStage(card,vis,name));}
  var seen={};bad=bad.filter(function(b){var k=b.slice(0,40);if(seen[k])return false;seen[k]=1;return true;});
  return bad.length?'LAYOUT '+tag+' @'+vw+'x'+vh+': '+bad.slice(0,4).join(' ; ')+(bad.length>4?' (+'+(bad.length-4)+')':''):'';
};
// One stage at a time. Per card type: the parts of the card (its direct children, by id or class) that may be visible.
// Anything else visible on that card is a failure (e.g. the tense chooser's "Practice present" button under a sorting board).
window.KW_STAGES={
  // a letter tiles card (a lagoon word's first English → German card): as a board, with the word's small picture
  letters:{when:function(cl){return cl.contains('is-letters');},ok:['label','prompt','sub','verbSort','goRow','wordIcon']},
  // a case's cover (app.js suspectStart): its title, the case file and its steps in the board, and "Open the case"
  cover:{when:function(cl){return cl.contains('is-cover');},ok:['label','prompt','verbSort','goRow','touch-row']},
  // the matching board's intro (app.js matchIntro): the Swipe card's parts, its own demo, and "Got it"
  mintro:{when:function(cl){return cl.contains('is-mintro');},ok:['groupCard','sw-label','sw-slogan','sw-demo','sw-steps','sw-gap','sw-go','goRow','touch-row']},
  // the Swipe card (app.js showBonusCard): its parts stand in the card's column (#groupCard is display: contents), with its start button
  swipe:{when:function(cl){return cl.contains('is-swipe');},ok:['groupCard','sw-label','sw-slogan','sw-meta','sw-line','sw-demo','sw-steps','sw-gap','sw-go','sw-skip','goRow','touch-row']},
  // the sorting / matching board: label, verb, meaning, tiles and boxes; the Continue button only once it is sorted
  sort:{when:function(cl,m){return cl.contains('is-sort');},ok:['label','prompt','sub','verbSort','goRow'],
    noGo:function(m){return m==='sort';}},
  // a picture card: the picture and its word chips, with Skip (Continue once all are found)
  pic:{when:function(cl){return cl.contains('is-pic');},ok:['label','sub','picCard','goRow']},
  // the tense / group chooser: its chips and its practice button, with Skip
  group:{when:function(cl){return cl.contains('is-group');},ok:['label','prompt','sub','groupCard','goRow']},
  // a story (story.js): its sentence or question in the board, the options or the answer box, and the go button
  story:{when:function(cl){return cl.contains('is-story');},ok:['label','prompt','sub','verbSort','answerArea','goRow','touch-row']},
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
  if(type!=='group'&&type!=='swipe'&&type!=='mintro'){var gc=card.querySelector('.gc-go');if(gc&&vis(gc))bad.push('stage '+type+' shows the chooser button '+name(gc));}
  return bad;
};
// A drag board holds still while it is played: the boxes, the line and the tile area keep their place and size (±1 px)
// from before the first drop to the last. kwBoardSnap() takes them; kwBoardMoved(snap) lists what moved since.
// Places are taken inside the card (a card that slides in moves as a whole: that is not the board moving). A card still
// arriving (its 'slide' animation: it rises in a little smaller) is put in its place first: this browser runs no animations.
window.kwCardRest=function(){document.querySelectorAll('.card-ghost').forEach(function(g){g.remove();});var c=document.getElementById('card');if(c.getAnimations)c.getAnimations().forEach(function(a){if(a.id==='slide')try{a.finish();}catch(e){a.cancel();}});};
window.kwBoardSnap=function(){kwCardRest();var c=document.getElementById('card').getBoundingClientRect();return Array.prototype.map.call(document.querySelectorAll('#verbSort .vs-bin, #verbSort .vs-tiles, #verbSort .ss-line'),function(e){var r=e.getBoundingClientRect();return {e:e,r:[r.left-c.left,r.top-c.top,r.width,r.height]};});};
window.kwBoardMoved=function(snap){var bad=[];kwCardRest();snap.forEach(function(s){if(!s.e.isConnected){bad.push('gone '+s.e.className);return;}var c=document.getElementById('card').getBoundingClientRect(),r=s.e.getBoundingClientRect(),q=[r.left-c.left,r.top-c.top,r.width,r.height],k=['x','y','w','h'];
  for(var i=0;i<4;i++)if(Math.abs(q[i]-s.r[i])>1){bad.push(s.e.className.split(' ').slice(0,2).join('.')+' "'+s.e.textContent.slice(0,12)+'" '+k[i]+' '+Math.round(s.r[i])+'>'+Math.round(q[i]));break;}});return bad;};
