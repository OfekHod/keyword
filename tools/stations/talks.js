// talks.txt -> the stations with their lines in the three languages
const fs=require('fs'),path=require('path');
const NAMES={de:{A:'Mia',B:'Tom',C:'Lena',D:'Daniel'},he:{A:'נועה',B:'מאיה',C:'תמר',D:'שירה'},es:{A:'Lucía',B:'Diego',C:'Carmen',D:'Pablo'}};
const EN={de:{A:'Mia',B:'Tom',C:'Lena',HIS:'his',HIM:'him',LANG:'German',MONEY:'euros',CITY:'Berlin',TO:'Hamburg'},he:{A:'Noa',B:'Maya',C:'Tamar',HIS:'her',HIM:'her',LANG:'Hebrew',MONEY:'shekels',CITY:'Tel Aviv',TO:'Haifa'},es:{A:'Lucía',B:'Diego',C:'Carmen',HIS:'his',HIM:'him',LANG:'Spanish',MONEY:'euros',CITY:'Madrid',TO:'Seville'}};
const CAST={de:{A:'mia',B:'tom',C:'lena',D:'daniel'},he:{A:'noa',B:'maya',C:'tamar',D:'shira'},es:{A:'lucia',B:'diego',C:'carmen',D:'pablo'}};
const fill=(s,m)=>s.replace(/\{(\w+)\}/g,(x,k)=>{if(!(k in m))throw Error(x+' '+s);return m[k]});
const st=[];let q=null;
fs.readFileSync(path.join(__dirname,'talks.txt'),'utf8').split('\n').forEach(l=>{if(!l.trim()||l[0]==='#')return;const p=l.split('|').map(x=>x.trim());
 if(l[0]==='@'){st.push({id:p[0].slice(2).trim(),place:p[1],L:p[2],R:p[3],name:p[4],goal:p[5],cards:[]});return}
 const [k,who,act,mood,set]=p[0].split(' '),o={k,who,act,mood,set:set||'',t:{}};if(p.length!==5)throw Error(l);['de','he','es'].forEach((c,i)=>{const [w0,e0]=p[2+i].split(' ^ '),t=fill(w0,NAMES[c]);o.t[c]={en:e0||fill(p[1],EN[c]),raw:t,text:t.replace(/[\[\]]/g,'')}});
 const s=st[st.length-1];if(k==='A'){s.cards[s.cards.length-1].a=o}else s.cards.push(o)});
const YOU={hello:'A',slow:'B',cafe:'A','numbers-1':'B',bill:'C',toilet:'B',name:'A',from:'B',bus:'B',sos:'A'};
const CUE={hello:['Say hi to {B}.','Yes, please!','No, thank you.','Say goodbye.'],slow:['Sorry, you don\'t understand.','Ask to go slowly.','Does she speak English?','You speak a little {LANG}.','Yes! Now you understand.'],
cafe:['Ask for a coffee.','No milk, please.','Sugar? Yes, please.','You\'d like a cake too.','Say thank you.'],'numbers-1':['Ask what it costs.','You want five.','Give her ten {MONEY}.'],bill:['Ask for the bill.','You pay together.','You pay by card.','Leave {HIM} a tip.'],
toilet:['Ask for the toilet.','Now ask for the station.','You see it! Say thanks.'],name:['Say who you are.','Ask for {HIS} name.','Nice to meet you!','No! Say who you are.'],from:['You\'re from {CITY}.','Ask where she lives.','You live here too!','You love {CITY}!'],
bus:['Does the train go to {TO}?','Ask for a ticket to {TO}.','Ask when it leaves.','Say thanks and goodbye.'],sos:['Say you need help.','Say you\'re ill.','Ask for a doctor.','Say thanks for the help.']};
const DONE={hello:'Very polite',slow:'Now you understand',cafe:'Enjoy your coffee','numbers-1':'Five, please',bill:'All paid',toilet:'You found it',name:'Nice to meet you',from:'You live here too',bus:'Have a good trip',sos:'Get well soon'};
// a station as a talk: its lines one after the other
function talks(c){return st.map((s,n)=>{let k=0;const L=[];s.cards.forEach(x=>[x,x.a].forEach(y=>{if(!y)return;const me=y.who===YOU[s.id],o={who:me?1:0,t:y.t[c].text,en:y.t[c].en,act:y.act,mood:y.mood};if(y.set)o.set=y.set;if(me){if(!CUE[s.id][k])throw Error('cue '+s.id+k);o.cue=fill(CUE[s.id][k++],{...NAMES[c],...EN[c]})}L.push(o)}));if(k!==CUE[s.id].length)throw Error('cues '+s.id);
 const who=x=>{const [r,o]=x.split('/');return [CAST[c][r],o||'']};if(s.R[0]!==YOU[s.id])throw Error('side '+s.id);return {id:s.id,n:n+1,place:s.place+'-'+c,name:s.name,goal:s.goal,done:DONE[s.id],L:who(s.L),R:who(s.R),lines:L}})}

// its cards: { S: [[text, meaning, ids, station, picture]], Q: [[level, question, meaning, ids, answer, meaning, ids, station, picture]] }, as content.js
// gives them; the picture is the scene's own (pics/st/t-<course>-<station>-<n>.webp: its first look, live.js plays it)
const FIX=require('./talks-words.js');
function cards(c,tag){const S=[],Q=[],un=[];st.forEach(s=>s.cards.forEach((x,n)=>{if(x.k==='T')return;const pic='t-'+c+'-'+s.id+'-'+n,ids=t=>{const f=(FIX[c]||{})[t.text];if(f)return f;const w=tag(c,t.text,NAMES[c]);w.filter(y=>!y.id&&!y.art&&!y.own).forEach(y=>un.push(y.w+' ('+t.text+')'));return w.map(y=>y.id).filter((y,i,a)=>y&&a.indexOf(y)===i)};
 if(x.k==='S')S.push([x.t[c].text,x.t[c].en,ids(x.t[c]),s.id,pic]);else Q.push([1,x.t[c].text,x.t[c].en,ids(x.t[c]),x.a.t[c].raw,x.a.t[c].en,ids(x.a.t[c]),s.id,pic])}));return {S,Q,un}}
module.exports={st,CAST,NAMES,talks,cards};
