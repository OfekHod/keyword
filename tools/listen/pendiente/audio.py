import certifi;certifi.where=lambda:'/root/.ccr/ca-bundle.crt'
import edge_tts,asyncio,json,subprocess,os,hashlib,numpy as np
from lines import *
import sys;sys.path.insert(0,'..')
from beat import Beat,moments,big
R=24000;V={'L':'es-ES-ElviraNeural','D':'es-ES-AlvaroNeural','T':'es-ES-AlvaroNeural','X':'es-ES-XimenaNeural'};os.makedirs('raw',exist_ok=True);rng=np.random.default_rng(7)
def f(v,t,r,p):return 'raw/'+hashlib.md5('|'.join([V[v],t,r,p]).encode()).hexdigest()[:10]
async def one(v,t,r,p,s):
  async with s:
    q=f(v,t,r,p)
    if os.path.exists(q+'.json'):return
    for a in range(4):
      try:
        W=[];b=b''
        async for x in edge_tts.Communicate(t,V[v],rate=r,pitch=p,boundary='WordBoundary').stream():
          if x['type']=='audio':b+=x['data']
          elif x['type']=='WordBoundary':W.append([x['offset']/1e7,(x['offset']+x['duration'])/1e7,x['text']])
        assert b and W;open(q+'.mp3','wb').write(b);json.dump(W,open(q+'.json','w'));return
      except Exception as e:print(t,str(e)[:90]);await asyncio.sleep(2)
CHAT=[('D','El otro día fuimos a la playa con los niños y hacía un viento terrible, pero comimos muy bien.','-8%','-20Hz'),('X','Yo creo que la sopa está un poco fría, pero el vino es estupendo, ¿no te parece?','-6%','+0Hz'),('L','Mi hermana se ha comprado un piso nuevo cerca del parque y está encantada.','-6%','-18Hz'),('D','Pues a mí me gusta más el otro sitio, el de la plaza, porque es más tranquilo.','-10%','+10Hz'),('X','Entonces le dije que no, que el sábado no podía, y se enfadó muchísimo.','-4%','+12Hz')]
CW='-12%'
async def main():
  s=asyncio.Semaphore(5);await asyncio.gather(*[one(l[1],l[2],l[5],l[6],s) for l in L],*[one(l[1],SAY[l[0]],l[5],l[6],s) for l in L if l[0] in SAY],*[one('L',w[1],CW,'+0Hz',s) for w in WORDS],*[one(*c,s) for c in CHAT])
asyncio.run(main())
def load(q):return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',q+'.mp3','-ac','1','-ar',str(R),'-f','s16le','-'],capture_output=True).stdout,np.int16).astype(np.float32)
def cut(v,t,r,p,gap,gain=1):
  q=f(v,t,r,p);W=json.load(open(q+'.json'));x=load(q);h=R//100;rm=np.array([np.sqrt(np.mean(x[j:j+h]**2)+1) for j in range(0,len(x)-h,h)]);th=230
  loud=np.where(rm>th)[0];a=max(0,loud[0]/100-.03);parts=[];pos=a;sh=a;nw=[]
  for i,(s,e,u) in enumerate(W):
    if i:
      qq=[k for k in range(int(W[i-1][0]*100)+8,min(len(rm),int(s*100)+12)) if rm[k]<th];best=(0,0);st=None
      for k in qq+[10**9]:
        if st is None:st=pr=k
        elif k==pr+1:pr=k
        else:
          if pr-st>best[1]-best[0]:best=(st,pr)
          st=pr=k
      G=(best[1]-best[0])/100
      if G>.2 and G>gap:c0=best[0]/100+gap/2;c1=best[1]/100-gap/2;parts.append(x[int(pos*R):int(c0*R)]);pos=c1;sh+=c1-c0
      if G>.12 and abs(best[1]/100-s)<.25:s=best[1]/100+.01
    else:s=loud[0]/100
    nw.append([round(s-sh,3),round(e-sh,3),u])
  end=min(len(x)/R,(loud[-1]+1)/100+.10);parts.append(x[int(pos*R):int(end*R)]);y=np.concatenate(parts)
  v_=y[np.abs(y)>300];y=y*min(3.6,4300*gain/np.sqrt(np.mean(v_**2)));y=np.clip(y,-30000,30000);n=int(.03*R);y[-n:]*=np.linspace(1,0,n);n=int(.008*R);y[:n]*=np.linspace(0,1,n);return y,nw
out=[];t=ta=.7;LL=[];BT=Beat(t);RUNS={}
for q in HOLD:RUNS.setdefault(q[0],[]).append(tuple(q[1:]))
for id,who,txt,en,pause,r,p,g in L:
  y,w=cut(who,txt,r,p,.62,g);d=len(y)/R;LL.append(dict(id=id,who=who,t=txt.replace('¡Mentiroso! ¡Lo sé todo!','«¡Mentiroso! ¡Lo sé todo!»') if id=='d4' else txt,en='“'+en+'”' if id=='d4' else en,a=round(t,3),b=round(t+d,3),w=[[round(t+a,3),round(t+b,3),u] for a,b,u in w]));y2,w2,runs=y,w,RUNS.get(id)
  if runs:
    if id in SAY:y2,w2=cut(who,SAY[id],r,p,.62,g);assert len(w2)==len(w)
    y2,w2=moments(y2,[x[:2] for x in w2],runs,R)
  out.append((ta,y2));ta=BT.line(t,ta,y,w,y2,w2,pause,runs,R);t+=d+pause
END=t;clips={};t+=.8
for id,txt in WORDS:
  y,w=cut('L',txt,CW,'+0Hz',.2);d=len(y)/R;ta=BT.A(t);clips[id]=[round(ta-.05,3),round(ta+d+.08,3)];out.append((ta,y));t+=d+.7
N=int((BT.A(t)+.4)*R);S=np.zeros(N,np.float32)
for a,y in out:i=int(a*R);S[i:i+len(y)]+=y
vo=S.copy();by={l['id']:l for l in LL}
clean=lambda u:u.strip('¿?¡!.,…:')
def at(l,w):
  for a,b,u in by[l]['w']:
    if clean(u)==w:return a
  raise SystemExit((l,w,by[l]['w']))
# ---- small sounds, all made here
def put(a,y,g=1):   # a: the tale's time
  i=int(BT.A(a)*R)
  if i<0:y=y[-i:];i=0
  y=y[:max(0,N-i)];S[i:i+len(y)]+=y*g
q_=lambda d:np.arange(int(d*R))/R
def band(y,lo,hi):F=np.fft.rfft(y);fr=np.fft.rfftfreq(len(y),1/R);F*=1/(1+(fr/hi)**6)*(1-1/(1+(fr/max(lo,1))**4));return np.fft.irfft(F,len(y))
noise=lambda d:rng.standard_normal(int(d*R))
def pop(a,k):q=q_(.16);fr=520*k*(1+.55*(1-np.exp(-q*42)));ph=2*np.pi*np.cumsum(fr)/R;put(a-.03,(np.sin(ph)+.22*np.sin(2*ph))*np.exp(-q*30)*(1-np.exp(-q*500)),1300)
def bell(a,fr,g,d=1.1,k=5):q=q_(d);put(a,sum(np.sin(2*np.pi*fr*m*q)*np.exp(-q*k*(1+i*.9))/(1+i*1.4) for i,m in enumerate([1,2.76,5.4]))*(1-np.exp(-q*900)),g)
def whoosh(a,d,g,lo=300,hi=2600):q=q_(d);y=band(noise(d),lo,hi);y*=np.sin(np.pi*np.clip(q/d,0,1))**2.2;put(a,y/np.abs(y).max(),g)
def drip(a,g,k=1):q=q_(.11);fr=(720+1500*(q/.11)**1.6)*k;put(a,np.sin(2*np.pi*np.cumsum(fr)/R)*np.exp(-q*34)*(1-np.exp(-q*900)),g)
E={}
pics=[]
for n,(l,w,p) in enumerate(PICS):a=at(l,w);pics.append([a,p,l,w]);pop(a,[1,1.12,.94,1.2][n%4])
w=lambda l,i:by[l]['w'][i][0]
# his phone, twice; the puff in which he is gone
ding=w('b2',0)-.12;bell(ding,1318,520,.7,7);bell(ding+.11,1760,520,.8,7)
whoosh(at('b3','desaparece')+.1,.55,1500,200,1500)
# rain on the street, the room behind the glass, the room
c0=w('b6',0)+1.35;STR=by['b6']['b']+.35;INN=by['c3']['b']+1.55;SPL=by['d5']['b']+1.25;E.update(street=round(STR,3),inn=round(INN,3),splash=round(SPL,3))
d=BT.A(INN)-BT.A(STR)+.9;q=q_(d);y=band(noise(d),900,7000)*.6+band(noise(d),200,900)*.5;y/=np.abs(y).max();env=np.clip(q/.9,0,1)*np.clip((d-q)/.9,0,1);put(STR-.2,y*env,560)
def murmur(a,b,g,lp,fi,fo):
  d=BT.A(b)-BT.A(a);y=np.zeros(int(d*R))
  for i,c in enumerate(CHAT):
    x=load(f(*c));x/=np.sqrt(np.mean(x**2));j=int(((i*.37)%1)*len(x));x=np.tile(np.roll(x,-j),4)[:len(y)];y[:len(x)]+=x*[1,.8,.8,.9,.7][i]
  y=band(y,130,lp);y/=np.abs(y).max();q=q_(d)[:len(y)];put(a,y*np.clip(q/fi,0,1)*np.clip((d-q)/fo,0,1),g)
LIE=w('d4',0);murmur(STR+.4,INN+.3,420,500,.8,.5);murmur(INN,LIE+.45,1150,1500,.5,.4);murmur(LIE+.6,SPL-.25,420,1100,.3,.6)
for i,m in enumerate([1568,2093]):bell(w('d1',0)-.32+i*.13,m,420,1.2,4.5)
# the heart: two soft knocks, twice
for a in [w('d1',1)+.25,w('d1',1)+1.05,w('d1',1)+1.85]:
  for o,g in [(0,1500),(.17,1000)]:q=q_(.2);put(a+o,np.sin(2*np.pi*(58-14*q/.2)*q)*np.exp(-q*22)*(1-np.exp(-q*200)),g)
def gasp(a,g):
  for i in range(5):
    d=.34+.05*i;q=q_(d);y=band(noise(d),700+i*140,2300+i*420);y*=(q/d)**1.3*np.clip((d-q)/.05,0,1);put(a+i*.028,y/np.abs(y).max(),g)
gasp(LIE+.12,650);gasp(SPL+.5,1250)
# the water: the arc, the blow, the tail, a beat of nothing, then the drip
whoosh(SPL-.32,.42,1100,500,3200)
q=q_(1.0);y=band(noise(1.0),350,6500)*np.exp(-q*8.5)+band(noise(1.0),120,900)*1.7*np.exp(-q*15);put(SPL,y/np.abs(y).max()*(1-np.exp(-q*300)),7200)
for i in range(26):a=rng.uniform(.03,.62);drip(SPL+a,rng.uniform(250,950)*(1-a*.9),rng.uniform(.55,1.7))
DR=[SPL+1.42,SPL+2.02,SPL+2.42,SPL+2.70,by['t1']['b']+.3,by['t1']['b']+.72]
for i,a in enumerate(DR):drip(a,1500 if i<4 else 900,[1,.86,1.1,.8,.95,1.05][i])
E['drips']=[round(a,3) for a in DR]
whoosh(by['e0']['a']-.10,.34,1500,400,3000)   # (the quick turn)
whoosh(at('e5','desaparecer')+.1,.4,700,200,1500)
# the little box; her yes; clapping
BOX=by['f3']['b']+.12;E['box']=round(BOX,3)
for i,m in enumerate([1047,1319,1568,2093,2637]):bell(BOX+i*.075,m,430,1.3,4)
YES=by['g1']['a'];E['yes']=round(YES,3)
for i in range(150):
  a=YES+.5+abs(rng.normal(0,1))*1.05;a=min(a,by['g3']['a']-.6);q=q_(.03);y=band(noise(.03),900,3800)*np.exp(-q*150);put(a,y/np.abs(y).max(),rng.uniform(150,520))
murmur(YES+.7,by['g3']['a']-.1,420,1500,.5,.7)
# the stop, and the sting
ST=by['g3']['a']-.42;E['stop']=round(ST,3);q=q_(.5);put(ST,(np.sin(2*np.pi*(330-420*q)*q))*np.exp(-q*9)*(1-np.exp(-q*400)),1500)
def low(a,frs,d,g):
  q=q_(d);y=0
  for fr in frs:
    for dt in (-.4,.35):y=y+sum(np.sin(2*np.pi*(fr+dt)*m*q)/m for m in (1,2,3,4,5))
  y=y*(1+.35*np.sin(2*np.pi*9*q))*np.clip(q/.05,0,1)*np.clip((d-q)/(d*.7),0,1);put(a,y/np.abs(y).max(),g)
G=by['g4']['b'];E['sting']=round(G+.35,3);low(by['g3']['a']+.1,[110],G-by['g3']['a'],560);low(G+.35,[110,130.8],.32,1900);low(G+.72,[103.8,123.5,155.6],1.7,2400)
S=np.clip(S,-32000,32000);subprocess.run(['ffmpeg','-v','error','-y','-f','s16le','-ar',str(R),'-ac','1','-i','-','-c:a','libmp3lame','-b:a','64k','-write_xing','0','story.mp3'],input=S.astype(np.int16).tobytes(),check=True)
h=R//50;rm=np.array([np.sqrt(np.mean(vo[j:j+h]**2)+1) for j in range(0,int(BT.A(END)*R),h)]);en=np.clip(rm/np.percentile(rm[rm>300],92),0,1)**.7
json.dump(dict(end=round(END,3),lines=LL,clips=clips,pics=pics,ev=E,beat=BT.out(),big=big(pics,by,[q for q in HOLD if len(q)<4]),mid=big(pics,by,[q for q in HOLD if len(q)>3]),solo=1,env=''.join(chr(48+int(v*40)) for v in en)),open('voice.json','w'),ensure_ascii=False)
print('end',round(END,2),'file',round(len(S)/R,2),os.path.getsize('story.mp3'),E)
if 0:
 for l in LL:print(l['id'],l['who'],l['a'],l['b'],' '.join(f"{u}@{a:.2f}" for a,b,u in l['w']))
