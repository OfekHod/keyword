// sound.js against a fake audio clock (the owner: made sounds lagging, then all at once): stalled, put away, thawed, stuck
const fs=require('fs'), path=require('path'); let now=1000; Date.now=()=>now;
const L={}, doc={hidden:false,addEventListener:(e,f)=>(L['d'+e]=f)}; let timers=[];
class Node_{connect(){} disconnect(){this.cut=1}} 
class Ctx{constructor(){this.state='running';this.t=0;this.destination={};Ctx.n=(Ctx.n||0)+1}get currentTime(){return this.t}createGain(){const g=new Node_();g.gain={value:1,cancelScheduledValues(){}};return g}createBuffer(){return{}}createBufferSource(){return{connect(){},start(){}}}resume(){this.state='running';return Promise.resolve()}suspend(){this.state='suspended';return Promise.resolve()}close(){this.state='closed'}}
const root={AudioContext:Ctx,setInterval:(f)=>timers.push(f),addEventListener:(e,f)=>(L[e]=f),document:doc};
global.document=doc; new Function('self',fs.readFileSync(path.join(__dirname,'..','sound.js'),'utf8'))(root);
const S=root.KW_SND, tick=()=>timers[0](), adv=(ms,clock=true)=>{for(let i=0;i<ms/250;i++){now+=250;if(clock)S.ctx().t+=0.25;tick()}};
let ok=0,bad=0;const chk=(n,c)=>{c?ok++:(bad++,console.log('FAIL',n))};
const a=S.ctx(); adv(1000); chk('plays',!!S.live()); const b1=S.out(a);
// clock stalls while running
adv(1000,false); chk('stalled: none',!S.live()); chk('stalled: bus cut',b1.cut===1);
adv(500); chk('moves again: plays',!!S.live()); chk('new bus',S.out(a)!==b1);
// minimised and back: held timers fire
doc.hidden=true; L.dvisibilitychange(); chk('hidden none',!S.live()); now+=60000; doc.hidden=false; L.dvisibilitychange(); tick();
chk('just back: hushed',!S.live()); adv(1000); chk('then plays',!!S.live());
// frozen page thaws without a visibility event
now+=30000; tick(); chk('thaw hushed',!S.live()); adv(1000); chk('thaw then plays',!!S.live());
// stuck for good: a tap brings a fresh context
a.suspend=()=>Promise.resolve(); adv(5000,false); L.pointerup(); adv(1000,false); const c2=S.ctx(); chk('fresh ctx',c2!==a && Ctx.n===2); adv(1000); chk('fresh plays',!!S.live());
// closed by someone: a new one
c2.close(); chk('closed replaced',S.ctx()!==c2);
module.exports={ok,bad};
