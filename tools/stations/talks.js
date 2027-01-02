// talks.txt -> the stations with their lines in the three languages
const fs=require('fs'),path=require('path');
const NAMES={de:{A:'Mia',B:'Tom',C:'Lena',D:'Daniel'},he:{A:'נועה',B:'מאיה',C:'תמר',D:'שירה'},es:{A:'Lucía',B:'Diego',C:'Carmen',D:'Pablo',E:'Ramón',F:'Inés'}};
const EN={de:{A:'Mia',B:'Tom',C:'Lena',HIS:'his',HIM:'him',LANG:'German',MONEY:'euros',CITY:'Berlin',TO:'Hamburg'},he:{A:'Noa',B:'Maya',C:'Tamar',HIS:'her',HIM:'her',LANG:'Hebrew',MONEY:'shekels',CITY:'Tel Aviv',TO:'Haifa'},es:{A:'Lucía',B:'Diego',C:'Carmen',HIS:'his',HIM:'him',LANG:'Spanish',MONEY:'euros',CITY:'Madrid',TO:'Seville'}};
const CAST={de:{A:'mia',B:'tom',C:'lena',D:'daniel'},he:{A:'noa',B:'maya',C:'tamar',D:'shira'},es:{A:'lucia',B:'diego',C:'carmen',D:'pablo',E:'ramon',F:'ines'}};
const fill=(s,m)=>s.replace(/\{(\w+)\}/g,(x,k)=>{if(!(k in m))throw Error(x+' '+s);return m[k]});
const st=[];let q=null;
fs.readFileSync(path.join(__dirname,'talks.txt'),'utf8').split('\n').forEach(l=>{if(!l.trim()||l[0]==='#')return;const p=l.split('|').map(x=>x.trim());
 if(l[0]==='@'){st.push({id:p[0].slice(2).trim(),place:p[1],L:p[2],R:p[3],name:p[4],goal:p[5],cards:[]});return}
 const [k,who,act,mood,set]=p[0].split(' '),o={k,who,act,mood,set:set||'',t:{}};if(p.length!==5)throw Error(l);['de','he','es'].forEach((c,i)=>{const [w0,e0]=p[2+i].split(' ^ '),t=fill(w0,NAMES[c]);o.t[c]={en:e0||fill(p[1],EN[c]),raw:t,text:t.replace(/[\[\]]/g,'')}});
 const s=st[st.length-1];if(k==='A'){s.cards[s.cards.length-1].a=o}else s.cards.push(o)});
// the talks of A1 and A2 (talks-2.txt): in the languages whose line is not "-"; the player is the one on the right
const SPN={},ADD={de:{SUR:'Becker',ABC:'B',STREET:'Gartenstraße',FREE:'Sunday'},he:{SUR:'לוי',ABC:'ל',STREET:'רחוב הרצל',FREE:'Saturday'},es:{SUR:'Ramos',ABC:'R',STREET:'Calle Mayor',FREE:'Sunday'}},ADDEN={he:{SUR:'Levi',ABC:'Lamed',STREET:'Herzl Street',FREE:'Saturday'}};
['de','he','es'].forEach(c=>{Object.assign(NAMES[c],{D:NAMES[c].D});Object.assign(EN[c],{D:{de:'Daniel',he:'Shira',es:'Pablo'}[c]},ADD[c],ADDEN[c])});
{let at='',nm='';['spine1.txt','spine2.txt'].forEach(f=>fs.readFileSync(path.join(__dirname,f),'utf8').split('\n').forEach(l=>{if(l[0]==='#'){at=l.slice(1).trim().split(' ')[0];return}const p=l.split('|');if(p[1]&&p[0].trim()!==''){SPN[p[0].trim()]=[p[1].trim(),at]}}))}
let row=0;fs.readFileSync(path.join(__dirname,'talks-2.txt'),'utf8').split('\n').forEach(l=>{row++;if(!l.trim()||l[0]==='#')return;const p=l.split('|').map(x=>x.trim()),er=t=>{throw Error('talks-2.txt '+row+': '+t+': '+l)};
 if(l[0]==='@'){const id=p[0].slice(2).trim();if(!SPN[id]||p.length!==5)er('station');st.push({id,two:1,lvl:SPN[id][1][0]==='A'&&SPN[id][1][1]==='2'?2:1,line:SPN[id][1],place:p[1],L:p[2],R:p[3],name:SPN[id][0],goal:SPN[id][0],done:p[4],cards:[]});return}
 const [k,who,act,mood,set]=p[0].split(' '),s=st[st.length-1],mine=who===s.R[0],o={k,who,act,mood,set:set||'',cue:p[5],t:{}};if(p.length!==(mine?6:5)||!/^[STQA]$/.test(k)||(who!==s.L[0]&&!mine))er('parts');
 const cs=['de','he','es'].filter((c,i)=>p[2+i]!=='-');if(!s.cs)s.cs=cs;else if(s.cs.join()!==cs.join())er('languages');
 cs.forEach(c=>{const [w0,e0]=p[2+['de','he','es'].indexOf(c)].split(' ^ '),t=fill(w0,{...ADD[c],...NAMES[c]});if((k==='A')!==/\[/.test(t))er('gaps');o.t[c]={en:fill(e0||p[1],EN[c]),raw:t,text:t.replace(/[\[\]]/g,'')}});
 if(k==='A')s.cards[s.cards.length-1].a=o;else s.cards.push(o)});
// the Spanish talks of B1 and B2 (talks-es.txt): in one language; the player is the one on the right, what to say stands beside each line
const SHORT={},LINEOF={};let at='';fs.readFileSync(path.join(__dirname,'spine3.txt'),'utf8').concat('\n',fs.readFileSync(path.join(__dirname,'spine4.txt'),'utf8')).split('\n').forEach(l=>{if(l[0]==='#'){at=l.slice(1).trim().split(' ')[0];return}const p=l.split('|');if(p[1]){SHORT[p[0]]=p[1];LINEOF[p[0]]=at}});
fs.readFileSync(path.join(__dirname,'talks-es.txt'),'utf8').split('\n').forEach(l=>{if(!l.trim()||l[0]==='#')return;const p=l.split('|').map(x=>x.trim());
 if(l[0]==='@'){const id=p[0].slice(2).trim();if(!SHORT[id]||p.length!==5)throw Error(l);st.push({id,only:'es',line:LINEOF[id],place:p[1],L:p[2],R:p[3],name:SHORT[id],goal:SHORT[id],done:p[4],cards:[]});return}
 const [k,who,act,mood,set]=p[0].split(' '),s=st[st.length-1],mine=who===s.R[0],o={k,who,act,mood,set:set||'',cue:p[3],t:{es:{en:p[1],raw:p[2],text:p[2].replace(/[\[\]]/g,'')}}};if(p.length!==(mine?4:3)||!/^[STQA]$/.test(k)||(who!==s.L[0]&&!mine)||(k==='A')!==/\[/.test(p[2]))throw Error(l);
 if(k==='A')s.cards[s.cards.length-1].a=o;else s.cards.push(o)});
// the talks written for one language alone (talks-<c>.txt: A2's first ten, with the mixed stations' words): in place of talks-2.txt's
['de','he'].forEach(c=>{const f=path.join(__dirname,'talks-'+c+'.txt');if(fs.existsSync(f))fs.readFileSync(f,'utf8').split('\n').forEach(l=>{if(!l.trim()||l[0]==='#')return;const p=l.split('|').map(x=>x.trim());
 if(l[0]==='@'){const id=p[0].slice(2).trim();if(!SPN[id]||p.length!==5)throw Error(l);st.forEach(s=>{if(s.id===id&&s.two)s.cs=s.cs.filter(x=>x!==c)});st.push({id,only:c,lvl:2,line:SPN[id][1],place:p[1],L:p[2],R:p[3],name:SPN[id][0],goal:SPN[id][0],done:p[4],cards:[]});return}
 const [k,who,act,mood,set]=p[0].split(' '),s=st[st.length-1],mine=who===s.R[0],o={k,who,act,mood,set:set||'',cue:p[3],t:{[c]:{en:p[1],raw:p[2],text:p[2].replace(/[\[\]]/g,'')}}};if(p.length!==(mine?4:3)||!/^[STQA]$/.test(k)||(who!==s.L[0]&&!mine)||(k==='A')!==/\[/.test(p[2]))throw Error(l);
 if(k==='A')s.cards[s.cards.length-1].a=o;else s.cards.push(o)})});
// a course's talks, in the order of its stations (mix-<c>.txt)
const mixed={},of=c=>{const l=st.filter(s=>s.two?s.cs.includes(c):!s.only||s.only===c);if(!mixed[c]){const f=path.join(__dirname,'mix-'+c+'.txt');mixed[c]=fs.existsSync(f)?fs.readFileSync(f,'utf8').split('\n').filter(x=>x[0]!=='#'&&x.includes(':')).map(x=>x.split(':')[0]):[]}const m=mixed[c];return m.length?l.filter(s=>m.includes(s.id)).sort((a,b)=>m.indexOf(a.id)-m.indexOf(b.id)):l};
const YOU={hello:'A',greetings:'A',slow:'B',cafe:'A','numbers-1':'B',bill:'C',toilet:'B',name:'A',from:'B',bus:'B',sos:'A'};
const CUE={hello:['Say hello to {B}.','Yes, thank you!','Say goodbye.'],greetings:['Greet {B}.','Yes, please!','No, thank you.','Say goodbye.'],slow:['Sorry, you don\'t understand.','Ask to go slowly.','Does she speak English?','You speak a little {LANG}.','Yes! Now you understand.'],
cafe:['Ask for a coffee.','No milk, please.','Sugar? Yes, please.','You\'d like a cake too.','Say thank you.'],'numbers-1':['Ask what it costs.','You want five.','Give her ten {MONEY}.'],bill:['Ask for the bill.','You pay together.','You pay by card.','Leave {HIM} a tip.'],
toilet:['Ask for the toilet.','Now ask for the station.','You see it! Say thanks.'],name:['Say who you are.','Ask for {HIS} name.','Nice to meet you!','No! Say who you are.'],from:['You\'re from {CITY}.','Ask where she lives.','You live here too!','You love {CITY}!'],
bus:['Does the train go to {TO}?','Ask for a ticket to {TO}.','Ask when it leaves.','Say thanks and goodbye.'],sos:['Say you need help.','Say you\'re ill.','Ask for a doctor.','Say thanks for the help.']};
const DONE={hello:'A good start',greetings:'Very polite',slow:'Now you understand',cafe:'Enjoy your coffee','numbers-1':'Five, please',bill:'All paid',toilet:'You found it',name:'Nice to meet you',from:'You live here too',bus:'Have a good trip',sos:'Get well soon'};
// a station as a talk: its lines one after the other
function talks(c){return of(c).map((s,n)=>{let k=0;const L=[];s.cards.forEach(x=>[x,x.a].forEach(y=>{if(!y)return;const me=y.who===(s.only||s.two?s.R[0]:YOU[s.id]),o={who:me?1:0,t:y.t[c].text,en:y.t[c].en,act:y.act,mood:y.mood};if(y.set)o.set=y.set;if(me&&(s.only||s.two))o.cue=s.two?fill(y.cue,{...NAMES[c],...EN[c],HIS:c==='he'||/[AC]/.test(s.L[0])?'her':'his',HIM:c==='he'||/[AC]/.test(s.L[0])?'her':'him'}):y.cue;else if(me){if(!CUE[s.id][k])throw Error('cue '+s.id+k);o.cue=fill(CUE[s.id][k++],{...NAMES[c],...EN[c]})}L.push(o)}));if(!s.only&&!s.two&&k!==CUE[s.id].length)throw Error('cues '+s.id);
 const who=x=>{const [r,o]=x.split('/');return [CAST[c][r],o||'']};if(!s.only&&!s.two&&s.R[0]!==YOU[s.id])throw Error('side '+s.id);return {id:s.id,n:n+1,place:s.place+'-'+c,name:s.name,goal:s.goal,done:s.done||DONE[s.id],L:who(s.L),R:who(s.R),lines:L}})}

// its cards: { S: [[text, meaning, ids, station, picture]], Q: [[level, question, meaning, ids, answer, meaning, ids, station, picture]] }, as content.js
// gives them; the picture is the scene's own (pics/st/t-<course>-<station>-<n>.webp: its first look, live.js plays it)
const FIX=require('./talks-words.js');
function cards(c,tag){const S=[],Q=[],un=[];of(c).forEach(s=>s.cards.forEach((x,n)=>{if(x.k==='T')return;const pic='t-'+c+'-'+s.id+'-'+n,ids=t=>{const f=(FIX[c]||{})[t.text];if(f)return f;const w=tag(c,t.text,NAMES[c]);if(s.only&&c==='es')w.forEach(y=>{const k=y.w.toLowerCase();if(FIX.esForms[k]===''){y.id='';y.own=true}else if(FIX.esForms[k])y.id=FIX.esForms[k]});if(s.two||s.only&&c!=='es')w.forEach(y=>{const m=s.only?Object.assign({},FIX.two[c],(FIX.mix||{})[c]):FIX.two[c],k=y.w.toLowerCase(),q=c==='es'?FIX.esForms[k]:undefined,v=k in m?m[k]:q;if(v!==undefined){y.id=v;if(!v)y.own=true}});w.filter(y=>!y.id&&!y.art&&!y.own).forEach(y=>un.push(y.w+' ('+t.text+')'));return w.map(y=>y.id).filter((y,i,a)=>y&&a.indexOf(y)===i)};
 if(x.k==='S')S.push([x.t[c].text,x.t[c].en,ids(x.t[c]),s.id,pic]);else Q.push([s.only?2:s.lvl||1,x.t[c].text,x.t[c].en,ids(x.t[c]),x.a.t[c].raw,x.a.t[c].en,ids(x.a.t[c]),s.id,pic])}));return {S,Q,un}}
module.exports={st,of,CAST,NAMES,talks,cards};
