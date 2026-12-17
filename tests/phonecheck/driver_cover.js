// A story's cover (app.js storyIntro): the level chosen (A1), kwStoryGo(story), the cover; stop=cover|open|read for a screenshot
// (open: the cover swinging open, 1.2 s in; read: after the opening, the first sentence). Also the circle's end stamps: stop=stamp.
var P=document.createElement('pre');P.id='OUT';P.style.display='none';document.body.appendChild(P);var log=[];
var STOP=(location.search.match(/stop=(\w+)/)||[])[1]||'cover',ID=(location.search.match(/story=([\w-]+)/)||[])[1]||'a1-markt';
window.addEventListener('error',function(e){log.push('ERR '+e.message+' @'+e.lineno)});
function out(){P.textContent=log.join('\n');}
function q(s){return document.querySelector(s);}
setTimeout(function(){
  var sk=q('.kw-intro-full .kw-skip');if(sk)sk.click();
  setTimeout(function(){
    var lv=document.querySelectorAll('.kw-level button.kw-lv');if(lv[1])lv[1].click();
    var nm=q('.kw-level input.kw-name');if(nm){nm.value='Tester';nm.dispatchEvent(new Event('input',{bubbles:true}));}
    var go=q('.kw-level .re-row button');if(go)go.click();
    setTimeout(function(){
      var ng=q('#groupCard .gc-go');if(ng)ng.click();if(window.kwFreePlay)kwFreePlay();
      var id=kwStoryGo(ID);log.push('story '+id+' · '+JSON.stringify(kwStory()));
      setTimeout(function(){
        log.push('label: '+(q('#label')||{}).textContent+' · title: '+(q('.sc-title')||{}).textContent+' · pic '+!!q('.sc-frame img')+' · meta '+(q('.sc-meta')||{}).textContent+' · go: '+(q('#touchGo')||{}).textContent);
        var t=q('.sc-title .st-tok:last-of-type');if(t)t.click();
        setTimeout(function(){log.push('tip: '+((q('.sc-title .ord-tip')||{}).textContent||'none'));
          if(STOP==='cover'){out();return;}
          kwStoryOpen();
          setTimeout(function(){log.push('opening: book '+(q('.sc-book')||{}).className+' · '+JSON.stringify(kwStory()));if(STOP==='open'){out();return;}
            setTimeout(function(){log.push('after: '+JSON.stringify(kwStory())+' · label '+(q('#label')||{}).textContent);out();},2600);
          },1200);
        },400);
      },1500);
    },1200);
  },800);
},1500);
