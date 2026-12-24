// finds the empty hands with a short arm, in every picture; writes tools/pics/hands.json
import fs from 'fs';import os from 'os';import path from 'path';import{spawn}from'child_process';import{createRequire}from'module';
const R=path.join(import.meta.dirname,'../..').replace(/\\/g,'/')+'/',J=R+'tools/pics/hands.json';fs.writeFileSync(J,'{}');const require=createRequire(import.meta.url),{PIC,K,svg}=require(R+'tools/pics/own.js'),C=require(R+'tools/stations/content.js'),LV=require(R+'tools/pics/lv.js');
for(const id of C.files())for(const l of ['de','he'])if(C.LINE[id][l].length)Object.assign(PIC,C.of(id,l,K).pics);
LV.on=1;const port=9700,dir=fs.mkdtempSync(path.join(os.tmpdir(),'kwh'));
const br=spawn('C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',['--headless=new','--remote-debugging-port='+port,'--user-data-dir='+dir,'about:blank'],{stdio:'ignore'});
let t;for(let i=0;i<60&&!t;i++){await new Promise(r=>setTimeout(r,300));t=await fetch(`http://127.0.0.1:${port}/json/new?about:blank`,{method:'PUT'}).then(r=>r.json()).catch(()=>0)}
const ws=new WebSocket(t.webSocketDebuggerUrl);await new Promise(r=>ws.onopen=r);let k=0;const cb={};ws.onmessage=m=>{const d=JSON.parse(m.data);if(d.id)cb[d.id](d.result||d)};
const ev=e=>new Promise(r=>{cb[++k]=r;ws.send(JSON.stringify({id:k,method:'Runtime.evaluate',params:{expression:e,returnByValue:true}}))});
const keyOf=e=>{const r=e.getBoundingClientRect();return e.tagName+[r.left,r.top,r.width,r.height].map(v=>Math.round(v)).join()+(e.getAttribute('fill')||'').replace(/\d+/g,'')};
function count(text,n){const host=document.getElementById('d');host.innerHTML=text;const seen=new Set();for(const e of host.querySelectorAll('path,rect,ellipse,circle')){if(e.closest('defs,clipPath,[data-lv=bd],[data-lv=hd]'))continue;seen.add(keyOf(e))}for(const q of seen){(window.CN[q]=window.CN[q]||new Set()).add(n)}return seen.size}
function find(text){
  const host=document.getElementById('d');host.innerHTML=text;const S=host.firstChild,out={},why={};
  const els=[...S.querySelectorAll('path,rect,ellipse,circle,text')].filter(e=>!e.closest('defs,clipPath')).map(e=>{const r=e.getBoundingClientRect(),m=e.closest('[data-lv]');return{e,r,k:m?m.dataset.lv:'',g:m&&m.parentNode,big:r.width>170||r.height>170,op:+(e.getAttribute('opacity')||1),bg:!(m&&/^(hb|bd|hd|aL|aR|tp)$/.test(m.dataset.lv))&&(window.CN[keyOf(e)]||{size:0}).size>=8,inv:e.getScreenCTM().inverse()}});
  const hit=(o,x,y)=>{if(x<o.r.left-14||x>o.r.right+14||y<o.r.top-14||y>o.r.bottom+14)return false;if(o.e.tagName==='text')return x>=o.r.left&&x<=o.r.right&&y>=o.r.top&&y<=o.r.bottom;const p=new DOMPoint(x,y).matrixTransform(o.inv);return o.e.getAttribute('fill')!=='none'&&o.e.isPointInFill(p)||o.e.getAttribute('stroke')&&o.e.isPointInStroke(p)};
  const ring=(m,x,y,r)=>{const c=[[x,y]];for(let a=0;a<12;a++)for(const q of [r*.55,r])c.push([x+Math.cos(a*Math.PI/6)*q,y+Math.sin(a*Math.PI/6)*q]);return c.map(([a,b])=>{const p=new DOMPoint(a,b).matrixTransform(m);return[p.x,p.y]})};
  for(const A of S.querySelectorAll('[data-lv=aL],[data-lv=aR]')){
    if(A.closest('clipPath,defs')||!A.children.length)continue;const o=JSON.parse(A.dataset.o),sd=A.dataset.lv[1],sg=sd==='L'?-1:1,sx=50*sg,[hx,hy]=o.h,dx=hx-sx,dy=hy+8,d=Math.hypot(dx,dy),m=A.getScreenCTM(),G=A.parentNode,ks=Math.hypot(m.a,m.b);
    const low=hy>4,want=low?84:hy>-30?76:70;if(d>=want-6||d<6||dx*sg<(low?4:12))continue;
    const own=q=>q.g===G&&/^(hb|bd|hd|ld|aL|aR)$/.test(q.k),soft=q=>/^(cl|sn|tr)$/.test(q.k)||q.op<.5||q.bg,after=q=>A.compareDocumentPosition(q.e)&4;
    const body=G.querySelector('[data-lv=bd]').firstElementChild,all=els.filter(q=>q.e!==body&&!own(q)&&!soft(q));
    let n=[hx,hy];const at=ring(m,hx,hy,37);
    const near=q=>{if(!q.e.getTotalLength||q.e.getAttribute('fill')!=='none')return false;const M=q.e.getScreenCTM(),T=q.e.getTotalLength(),R=30*Math.max(ks,.7);if(at[0][0]<q.r.left-R||at[0][0]>q.r.right+R||at[0][1]<q.r.top-R||at[0][1]>q.r.bottom+R)return false;for(let z=0;z<=T;z+=4){const b=q.e.getPointAtLength(z).matrixTransform(M);if(Math.hypot(b.x-at[0][0],b.y-at[0][1])<R)return true}return false};
    if(all.some(q=>near(q)||(!q.big||q.r.width<270&&q.r.height<330)&&at.some(p=>hit(q,...p)))){why[o.i+sd]='held';continue}
    if(all.some(q=>q.big&&after(q)&&hit(q,...at[0]))){why[o.i+sd]='covered';continue}
    let ux=dx/d,uy=dy/d;if(low){const L=Math.hypot(ux*.8,uy);ux=ux*.8/L;uy/=L}
    let done=0;for(const [w,t] of [[want,0],[want,.3],[want,-.3],[want,.6],[want,-.6],[(want*2+d)/3,0],[(want*2+d)/3,.4],[(want*2+d)/3,-.4],[(want+d)/2,0]]){if(w<d+6)continue;const vx=ux*Math.cos(t)-uy*Math.sin(t),vy=ux*Math.sin(t)+uy*Math.cos(t);if(vx*sg<.1||low&&vy<.3)continue;n=[Math.round(sx+vx*w),Math.round(-8+vy*w)];const p=ring(m,n[0],n[1],21).concat(ring(m,(hx+n[0])/2,(hy+n[1])/2,14));
      if(p.some(([x,y])=>x<4||x>764||y<4||y>508)||all.some(q=>(!q.big||after(q))&&p.some(c=>hit(q,...c))))continue;done=1;break}
    if(done)out[o.i+sd]=hx+','+hy+'>'+n.join();else why[o.i+sd]='no room'}
  return{out,why}}
await ev(`document.body.innerHTML='<div id=d style="position:absolute;left:0;top:0"></div>';window.CN={};window.keyOf=${keyOf.toString()};window.count=${count.toString()};window.find=${find.toString()};0`);
for(const n in PIC){let s;try{s=svg(n)}catch(x){continue}await ev('count('+JSON.stringify(s)+','+JSON.stringify(n.replace(/^(s-.+)-\w+$/,'$1'))+')')}
const H={},W={};let c=0,e=0;for(const n in PIC){let s;try{s=svg(n)}catch(x){continue}if(!/data-lv="a[LR]"/.test(s))continue;const r=await ev('find('+JSON.stringify(s)+')'),v=r.result&&r.result.value;if(!v){e++;if(e<3)console.log(n,JSON.stringify(r).slice(0,300));continue}
if(Object.keys(v.out).length){H[n]=v.out;c+=Object.keys(v.out).length}for(const q in v.why)W[v.why[q]]=(W[v.why[q]]||0)+1}
fs.writeFileSync(J,'{\n'+Object.keys(H).sort().map(n=>JSON.stringify(n)+': '+JSON.stringify(H[n])).join(',\n')+'\n}\n');console.log(c,'hands in',Object.keys(H).length,'pictures; left:',W,'errors',e,H['s-cafe-0']);ws.close();br.kill();process.exit(0);
