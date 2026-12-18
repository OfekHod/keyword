// Blending in (app.js blendOffer / the strip / blendedView). A new A1 game, the level picked, then by shot=:
// offer: the offer for a word of a group (g=fruit, word=Apfel; two of its words met first), its faces popped out;
// spin: "Blend in" pressed, frozen mid-spin (the timers held, the animations set to 1.1 s);
// round: the group round with the strip over the cards, half of its words at home, one growing (a right answer's sparks);
// warm: the A1 warm-up with the same strip, part way;
// blended: "You blended in!" with its animations finished (the map zoomed in); mapmid: the map caught mid-zoom (the continent);
// play (default): the whole flow logged: the offer, Blend in, the round (its words then done), the blended card, the badge, the sounds.
// Run: W=<folder> URL=http://localhost:PORT/phone.html QS="?w=390&h=844&q=phone%3D1%26shot%3Doffer" bash run.sh 30000 shot.png
window.KW_STARTER_GAP=3;window.KW_BLEND_LOG=[];
var Q=location.search,SHOT=(Q.match(/shot=(\w+)/)||[])[1]||'play',GID=(Q.match(/[?&]g=([\w:]+)/)||[])[1]||'fruit',WID=decodeURIComponent((Q.match(/word=([^&]+)/)||[])[1]||'Apfel');
var P=document.createElement('pre');P.id='OUT';P.style.display='none';document.body.appendChild(P);var n=0,log=[],phase=0,stage=0;
window.addEventListener('error',function(e){log.push('ERR '+e.message+' @'+e.lineno)});
function out(){P.textContent=log.join('\n');}
function done(){log.push('DONE');out();}
function txt(id){return document.getElementById(id).textContent;}
function finishAll(){document.getAnimations().forEach(function(a){try{a.finish()}catch(e){}});}
function at(ms,t){document.getAnimations().forEach(function(a){try{a.pause();a.currentTime=ms;}catch(e){}});}
function strip(){var s=kwStrip();return 'STRIP '+(s.shown?'shown':'hidden')+' "'+s.name+'" "'+s.count+'" · '+s.faces.map(function(f){return f.id+(f.home?' home':' '+f.off)+(f.pic?'':' (no pic)')}).join(', ');}
function snd(){return (KW_BLEND_LOG||[]).filter(function(x){return x.snd}).map(function(x){return x.snd+(x.speaking?' (over a word!)':'')}).join(', ');}
// the round's words: at home (each side asked and at the light level), part way, or not yet
function homeWords(ids,k){var S=kwLad(),g=kwVerb().group;ids.forEach(function(id,i){['d2e','e2d'].forEach(function(d){var it=S.items[id+'|'+d];if(!it)return;if(i<k){it.step=Math.max(it.step,2);if(S.group)S.group.asks[id+'|'+d]=1;if(g&&g.asks)g.asks[id+'|'+d]=1;}else if(i===k&&d==='d2e'){it.step=Math.max(it.step,2);if(S.group)S.group.asks[id+'|'+d]=1;if(g&&g.asks)g.asks[id+'|'+d]=1;}});});}
function words(gid){return (kwTopicGroups()[gid])||null;}
function tick(){n++;out();if(n>600){log.push('stop');return out();}
 if(phase===0){var sk=document.querySelector('.kw-intro-full .kw-skip');if(sk)sk.click();var lv=document.querySelectorAll('.kw-level button.kw-lv');if(lv.length){lv[1].click();phase=1;}return setTimeout(tick,400);}
 var nm=document.querySelector('.kw-level input.kw-name');if(nm){nm.value='Lina';document.querySelector('.kw-level .re-row button').click();return setTimeout(tick,400);}
 if(!window.kwCur)return setTimeout(tick,300);
 if(phase===1){phase=2;
  if(SHOT==='warm'){setTimeout(function(){var g=kwVerb().group;log.push('warm-up group '+(g&&g.id)+' mode '+kwCur().mode);
    if(g&&!g.matched){g.matched=true;g.wave=0;}kwNext();setTimeout(function(){var g2=kwVerb().group,ids=kwStrip().faces.map(function(f){return f.id});homeWords(ids,2);kwNext();setTimeout(function(){log.push(strip());log.push('card '+kwCur().mode+' '+(kwCur().form||'')+' '+(kwCur().de||''));finishAll();done();},1200);},800);},1500);return;}
  kwFreePlay();
  if(SHOT==='offer'||SHOT==='spin'||SHOT==='play'){
   var mates=[];setTimeout(function(){var gw=null;try{gw=null}catch(e){}
    log.push('group of '+WID+': '+kwBlendGroupOf(WID));
    // two of its words met first (in the player's words): the orange rings
    var gw=kwBlendWords(kwBlendGroupOf(WID)).filter(function(x){return x!==WID});var all=gw.slice(0,2);all.forEach(function(id){if(window.kwLettersGo)kwLettersGo(id);});
    var ok=kwBlendOffer(WID,true);var nt=kwNote();log.push('offer '+ok+' · note '+(nt&&nt.kind)+' · '+txt('label')+' / '+txt('prompt')+' / '+txt('sub'));
    log.push('  pals '+document.querySelectorAll('.bl-pal').length+' met '+document.querySelectorAll('.bl-pal.met').length+' · legend "'+txt('groupCard').replace(/\s+/g,' ').slice(0,200)+'"');
    log.push('  buttons: '+[].map.call(document.querySelectorAll('#groupCard button'),function(b){return b.textContent+' .'+b.className}).join(' | '));
    var st=document.querySelector('.bl-stage').getBoundingClientRect(),hub=document.querySelector('.bl-hub').getBoundingClientRect();log.push('  stage '+Math.round(st.width)+'x'+Math.round(st.height)+' hub '+Math.round(hub.width)+' · pals at '+[].map.call(document.querySelectorAll('.bl-pal'),function(p){var r=p.getBoundingClientRect();return Math.round(r.left-st.left)+','+Math.round(r.top-st.top)}).join(' '));
    var fit=window.kwFit?kwFit('offer'):'';if(fit)log.push(fit);
    if(SHOT==='offer'){setTimeout(function(){log.push('sounds: '+snd());finishAll();done();},2600);return;}
    if(SHOT==='spin'){var st0=window.setTimeout;window.setTimeout=function(){return 0;};document.querySelector('#groupCard .gc-go').click();window.setTimeout=st0;
      st0(function(){log.push('spinning: stage '+document.querySelector('.bl-stage').className);at(1100);done();},300);return;}
    // play: Blend in, the round, its end
    document.querySelector('#groupCard .gc-go').click();var t0=Date.now();
    setTimeout(function(){log.push('after Blend in ('+(Date.now()-t0)+'ms): group '+JSON.stringify(kwVerb().group&&kwVerb().group.id)+' mode '+kwCur().mode+' · joined shown '+!!document.querySelector('.bl-stage.done'));log.push(strip());
      var g=kwVerb().group;if(g&&!g.matched){g.matched=true;g.wave=0;}kwNext();
      setTimeout(function(){log.push('round card: '+kwCur().mode+' '+(kwCur().card||'')+' '+(kwCur().form||'')+' '+(kwCur().de||''));log.push(strip());
        var sp=[];var ks=window.KW_SPARKS;window.KW_SPARKS=function(t,s,o){sp.push((t.className&&t.className.baseVal!==undefined?t.className.baseVal:t.className)+(t.dataset&&t.dataset.id?'#'+t.dataset.id:'')+' from '+(o&&o.from?o.from.id||o.from.className:'?'));return ks(t,s,o);};
        var ids=kwStrip().faces.map(function(f){return f.id});homeWords(ids,1);kwStripHit(ids[1]);log.push('  a right answer of '+ids[1]+': sparks into '+sp.join(', '));
        setTimeout(function(){log.push(strip());homeWords(ids,ids.length);var S=kwLad();ids.forEach(function(id){['d2e','e2d'].forEach(function(d){var it=S.items[id+'|'+d];if(it)it.step=5;});});kwNext();
          setTimeout(function(){var nt=kwNote()||{};log.push('END NOTE '+nt.kind+' · '+txt('label')+' / '+txt('prompt')+' · '+txt('groupCard').replace(/\s+/g,' ').slice(0,160));
            log.push('  faces '+document.querySelectorAll('.bd-f').length+' · map '+!!document.querySelector('.bd-map svg')+' · buttons: '+[].map.call(document.querySelectorAll('#groupCard button'),function(b){return b.textContent}).join(' | '));
            log.push('  map: '+JSON.stringify((KW_BLEND_LOG||[]).filter(function(x){return x.map})[0]||null));
            setTimeout(function(){log.push('  badge "'+((document.querySelector('#mapBtn .map-plus')||{}).textContent||'')+'" · strip '+(kwStrip().shown?'shown':'hidden')+' · groupDone '+JSON.stringify(Object.keys(kwLad()?{}:{})));log.push('sounds: '+snd());var fit=window.kwFit?kwFit('blended'):'';if(fit)log.push(fit);done();},5500);},800);},1500);},800);},3600);
   },1200);return;}
  if(SHOT==='round'){setTimeout(function(){for(var i=0;i<6&&kwCur().mode==='note';i++){var b=document.querySelector('#card #groupCard .gc-go');if(b)b.click();else break;}window.kwGroupGo(GID);var g=kwVerb().group;if(g){g.matched=true;g.wave=0;}kwNext();
    setTimeout(function(){var ids=kwStrip().faces.map(function(f){return f.id});homeWords(ids,Math.floor(ids.length/2));kwNext();
      setTimeout(function(){for(var i=0;i<6&&kwCur().mode==='note';i++){var b=document.querySelector('#card #groupCard .gc-go');if(b)b.click();else break;}},600);
      setTimeout(function(){log.push(strip());log.push('card '+kwCur().mode+' '+(kwCur().card||'')+' '+(kwCur().form||'')+' '+(kwCur().de||''));var fit=window.kwFit?kwFit('round'):'';if(fit)log.push(fit);finishAll();done();},1800);},800);},1200);return;}
  if(SHOT==='blended'||SHOT==='mapmid'){setTimeout(function(){var ids=kwBlendWords(GID).slice(0,3);ids.forEach(function(id){if(window.kwLettersGo)kwLettersGo(id);});var S=kwLad();ids.forEach(function(id){['d2e','e2d'].forEach(function(d){var it=S.items[id+'|'+d];if(it)it.step=5;});});
    kwBlended(GID);var nt=kwNote()||{};log.push('NOTE '+nt.kind+' · '+txt('label')+' / '+txt('prompt'));
    setTimeout(function(){log.push('  map: '+JSON.stringify((KW_BLEND_LOG||[]).filter(function(x){return x.map})[0]||null));
      if(SHOT==='mapmid'){var sv=document.querySelector('.bd-world');log.push('  zoom anims '+(sv?sv.getAnimations().length:0));at(2500+720);done();return;}
      log.push('  badge "'+((document.querySelector('#mapBtn .map-plus')||{}).textContent||'')+'"');log.push('sounds: '+snd());finishAll();var fit=window.kwFit?kwFit('blended'):'';if(fit)log.push(fit);done();},6000);},1200);return;}
 }
}
setTimeout(tick,600);
