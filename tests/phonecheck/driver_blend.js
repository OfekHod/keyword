// Blending in (app.js the strip / blendedView; [rides] the offer is gone: a new friend opens its Blend-in ride). A new A1 game, the level picked, then by shot=:
// round (default): the group round with the strip over the cards, half of its words at home, one growing (a right answer's sparks);
// warm: the A1 warm-up with the same strip, part way;
// blended: "You blended in!" with its animations finished (the map zoomed in); mapmid: the map caught mid-zoom (the continent);
// Run: W=<folder> URL=http://localhost:PORT/phone.html QS="?w=390&h=844&q=phone%3D1%26shot%3Dround" bash run.sh 30000 shot.png
window.KW_BLEND_LOG=[];
var Q=location.search,SHOT=(Q.match(/shot=(\w+)/)||[])[1]||'round',GID=(Q.match(/[?&]g=([\w:]+)/)||[])[1]||'fruit',WID=decodeURIComponent((Q.match(/word=([^&]+)/)||[])[1]||'Apfel');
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
