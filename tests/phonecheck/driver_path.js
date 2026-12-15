var P=document.createElement('pre');P.id='OUT';document.body.appendChild(P);var n=0,log=[],phase=0,last,lastS,types={},free=0,cnt=0;
window.addEventListener('error',function(e){log.push('ERR '+e.message+' @'+e.lineno)});
function go(){document.getElementById('gkGo').dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}));}
function type(v){var a=document.getElementById('answer'),pf=document.getElementById('hintPrefix'),px=pf?pf.textContent:'';if(px&&v&&v.toLowerCase().indexOf(px.toLowerCase())===0)v=v.slice(px.length);a.value=v;a.dispatchEvent(new Event('input',{bubbles:true}));}
function out(){P.textContent=log.join('\n');}
function tick(){n++;out();if(n>2500){log.push('stop');return out();}
 if(phase===0){var sk=document.querySelector('.kw-intro-full .kw-skip');if(sk){sk.click();phase=1;}return setTimeout(tick,400);}
 if(phase===1){var lv=document.querySelectorAll('.kw-level button.kw-lv');if(lv.length){lv[0].click();phase=2;}return setTimeout(tick,400);}
 var nm=document.querySelector('.kw-level input.kw-name');if(nm){nm.value='Lina';log.push('NAME asked');document.querySelector('.kw-level .re-row button').click();return setTimeout(tick,400);}
 var o=(document.querySelector('.round-end')||(window.kwNoteEl&&kwNoteEl()));if(o){if(o!==lastS){lastS=o;var t=o.querySelector('h2').textContent;log.push('SCREEN '+t+(free?' (after '+free+' free cards)':''));free=0;if(/Step 10 .*done/.test(t)){log.push('types seen: '+JSON.stringify(types)+' answers '+cnt);return out();}}o.querySelector('button').click();return setTimeout(tick,500);}
 var c=kwCur(),cur=kwCurObj(),g=kwVerb().group;
 if(cur&&cur.ss){if(cur!==last){last=cur;cnt++;var k=cur.ss.part+(cur.ss.part==='listen'?(kwCur().mode==='tiles'?'-pick':'-type'):'');if(!types[k]){log.push('  first '+k+': prompt "'+document.getElementById('prompt').textContent+'" sub "'+document.getElementById('sub').textContent+'" text "'+cur.ss.text+'"');}types[k]=(types[k]||0)+1;
   if(kwCur().mode==='tiles'){if(cur.ss.part==='listen'){var b=Array.from(document.querySelectorAll('#verbSort .ss-pick')).find(function(x){return x.textContent===cur.ss.text});if(b)b.click();}
     else{cur.ss.text.replace(/[¿?¡!;.,]/g,'').trim().split(/\s+/).forEach(function(x){var t=Array.from(document.querySelectorAll('#verbSort .vs-tiles .vs-tile')).find(function(y){return y.textContent===x});if(t)t.click();});}
     setTimeout(function(){if(types[k]===1)log.push('    → '+document.getElementById('sub').innerText.replace(/\n/g,' | '));go();setTimeout(tick,300);},300);return;}
   if(kwCur().mode==='question'){type(cur.ss.part==='listen'?cur.ss.text.replace(/[.!?]/g,'').toLowerCase():cur.ss.text);setTimeout(function(){go();setTimeout(function(){if(types[k]===1)log.push('    → '+document.getElementById('sub').innerText.replace(/\n/g,' | '));go();setTimeout(tick,300);},300);},550);return;}}
   go();return setTimeout(tick,300);}
 if(cur!==last&&c.id){last=cur;cnt++;if(!(g&&/^starter/.test(g.id)))free++;}
 if(c.mode==='question'&&c.id){type(c.dir==='e2d'?c.de:String(c.en).replace(/\s*\([^)]*\)/g,'').split(/[,;]/)[0]);go();return setTimeout(tick,250);}
 if(c.mode==='intro'&&c.stage==='guess'){type(String(c.en).replace(/\s*\([^)]*\)/g,'').split(/[,;]/)[0]);go();return setTimeout(tick,250);}
 if(c.mode==='intro'||c.mode==='copy'){type(c.de||'');go();return setTimeout(tick,250);}
 go();setTimeout(tick,250);}
setTimeout(tick,1500);
