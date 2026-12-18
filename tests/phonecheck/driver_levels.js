// The level choice of a new game (run.sh; seed the course): logs which levels are offered (enabled or grayed out), then
// ?how=swipe: the level check answered "I know it" every time, its result and the level the game started at, then the old
// level question (KW_LEVEL_ASK) and its buttons; ?how=a1: A1 picked straight away (the hidden hook), the A1 warm-up played
// to its end (its words and their levels logged); ?how=shot stops on the check, ?how=askshot leaves the level question up. A course with no levels yet: only Beginner may be chosen or reached.
var P=document.createElement('pre');P.id='OUT';P.style.display='none';document.body.appendChild(P);
var log=[],n=0,phase=0,HOW=(location.search.match(/how=(\w+)/)||[0,'swipe'])[1],saw={};
window.addEventListener('error',function(e){log.push('ERR '+e.message+' @'+e.lineno)});
function out(){P.textContent=log.join('\n');}
function store(){try{return JSON.parse(localStorage.getItem(KW_COURSE.store)||'null')||{};}catch(e){return {};}}
function btns(sel){return Array.from(document.querySelectorAll(sel)).map(function(b){return b.textContent.replace(/\s+/g,' ').trim()+(b.disabled?' [off]':' [on]')+(b.disabled?' op='+getComputedStyle(b).opacity:'');}).join(' | ');}
function row(){var r=document.querySelector('.si-lvls');if(!r)return 'none';return Array.from(r.children).map(function(x){return x.textContent+(x.classList.contains('off')?' [off]':x.classList.contains('on')?' [on]':'');}).join(' | ')+' · width '+Math.round(r.getBoundingClientRect().width)+' of '+innerWidth;}
function go(){document.getElementById('gkGo').dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}));}
function type(v){var a=document.getElementById('answer'),pf=document.getElementById('hintPrefix'),px=pf?pf.textContent:'';if(px&&v&&v.toLowerCase().indexOf(px.toLowerCase())===0)v=v.slice(px.length);a.value=v;a.dispatchEvent(new Event('input',{bubbles:true}));}
function tick(){n++;out();if(n>900){log.push('stop (phase '+phase+')');return out();}
 if(phase===0){var sk=document.querySelector('.kw-intro-full .kw-skip');if(sk){log.push('course '+KW_COURSE.id+' · levels '+(KW_START&&KW_START.levels)+' · dir '+(document.documentElement.dir||'ltr'));sk.click();phase=1;}return setTimeout(tick,400);}
 if(phase===1){if(!document.querySelector('.si-sb.yes'))return setTimeout(tick,300);
  log.push('CHECK hooks: '+btns('.kw-level button.kw-lv'));log.push('CHECK row: '+row());
  if(HOW==='shot'){log.push('SHOT ready');return out();}   // ?how=shot: stops on the check (a screenshot)
  if(HOW==='a1'){var lv=document.querySelectorAll('.kw-level button.kw-lv');lv[1].click();log.push('clicked A1 hook'+(lv[1].disabled?' (disabled: nothing happens)':''));phase=lv[1].disabled?9:5;return setTimeout(tick,600);}
  phase=2;return setTimeout(tick,300);}
 if(phase===2){var y=document.querySelector('.si-sb.yes');if(y){y.click();return setTimeout(tick,450);}
  if(document.querySelector('.si-goal')){log.push('RESULT "'+document.querySelector('.kw-intro-full h2').textContent+'" row: '+row());var g=document.querySelector('.kw-intro-full .si-go');if(g)g.click();phase=3;}return setTimeout(tick,600);}
 if(phase===3){var d=store();log.push('STARTED level '+(d.lad&&d.lad.level)+' · starter lv '+(d.starter&&d.starter.lv)+' · mode '+d.mode);
  if(window.KW_LEVEL_ASK){KW_LEVEL_ASK(function(){});var ask=document.querySelector('.round-end.kw-level');log.push('ASK '+(ask?btns('.round-end.kw-level button.kw-lv'):'not shown (game under way)'));if(ask&&HOW!=='askshot')ask.remove();}
  log.push('done');return out();}
 if(phase===5){if(document.querySelector('.kw-intro-full')){return setTimeout(tick,300);}var d2=store();log.push('STARTED level '+(d2.lad&&d2.lad.level)+' · starter lv '+(d2.starter&&d2.starter.lv)+' · mode '+d2.mode);phase=6;return setTimeout(tick,600);}
 if(phase===6){var o=document.querySelector('.round-end')||(window.kwNoteEl&&kwNoteEl());
  if(o){var t=o.querySelector('h2').textContent;if(!saw[t]){saw[t]=1;log.push('SCREEN '+t);}if(/(Warm-up).* done/.test(t)){log.push('warm-up done');return out();}o.querySelector('button').click();return setTimeout(tick,500);}
  var c=kwCur(),cur=kwCurObj(),gr=kwVerb&&kwVerb().group;
  if(gr&&!saw['g'+gr.id]){saw['g'+gr.id]=1;var ws=(window.KW_STARTER&&KW_STARTER.es&&KW_STARTER.es.warm||[]).filter(function(x){return x.id===gr.id})[0];var by={};(window.WORDS||[]).forEach(function(w){by[w.id]=w});log.push('ROUND '+gr.id+(ws?': '+ws.words.map(function(id){return id+' '+(by[id]&&by[id].lvl)}).join(', '):''));}
  if(c.mode==='question'&&c.id){type(c.dir==='e2d'?c.de:String(c.en).replace(/\s*\([^)]*\)/g,'').split(/[,;]/)[0]);go();return setTimeout(tick,250);}
  if(c.mode==='intro'&&c.stage==='guess'){type(String(c.en).replace(/\s*\([^)]*\)/g,'').split(/[,;]/)[0]);go();return setTimeout(tick,250);}
  if(c.mode==='intro'||c.mode==='copy'){type(c.de||'');go();return setTimeout(tick,250);}
  go();return setTimeout(tick,250);}
 if(phase===9){log.push('still in the check: '+!!document.querySelector('.si-sb.yes'));return out();}
}
setTimeout(tick,1500);
