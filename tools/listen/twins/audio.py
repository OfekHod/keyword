# python3 audio.py: story.mp3 and voice.json from lines.py. One voice; each one of the family by its pitch
import certifi;certifi.where=lambda:'/root/.ccr/ca-bundle.crt'
import edge_tts,asyncio,json,subprocess,os,hashlib,numpy as np
from lines import *
import sys;sys.path.insert(0,'..')
from beat import Beat,moments,big
R=24000;VOICE='he-IL-HilaNeural';os.makedirs('raw',exist_ok=True);rng=np.random.default_rng(7);CW=('-14%','+0Hz')
f=lambda t,r,p:'raw/'+hashlib.md5('|'.join([VOICE,t,r,p]).encode()).hexdigest()[:10]
async def one(t,r,p,s):
  async with s:
    q=f(t,r,p)
    if os.path.exists(q+'.json'):return
    for a in range(5):
      try:
        W=[];b=b''
        async for x in edge_tts.Communicate(t,VOICE,rate=r,pitch=p,boundary='WordBoundary').stream():
          if x['type']=='audio':b+=x['data']
          elif x['type']=='WordBoundary':W.append([x['offset']/1e7,(x['offset']+x['duration'])/1e7,x['text']])
        assert b and W;open(q+'.mp3','wb').write(b);json.dump(W,open(q+'.json','w'));return
      except Exception as e:print(t,str(e)[:90]);await asyncio.sleep(2)
async def main():
  s=asyncio.Semaphore(5);await asyncio.gather(*[one(l[3],*VO[l[1]][:2],s) for l in L],*[one(w[2],*CW,s) for w in WORDS])
asyncio.run(main())
def load(q):return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',q+'.mp3','-ac','1','-ar',str(R),'-f','s16le','-'],capture_output=True).stdout,np.int16).astype(np.float32)
def slow(y,k):n=int(len(y)/k);return np.interp(np.arange(n)*k,np.arange(len(y)),y)   # the tape slower: lower and longer
def cut(t,r,p,gap,k=1.0,n=None):
  q=f(t,r,p);W=json.load(open(q+'.json'));x=load(q);h=R//100;rm=np.array([np.sqrt(np.mean(x[j:j+h]**2)+1) for j in range(0,len(x)-h,h)]);th=230
  if n is not None and len(W)!=n:raise SystemExit((t,n,W))
  loud=np.where(rm>th)[0];a=max(0,loud[0]/100-.03);parts=[];pos=a;sh=a;nw=[]
  for i,(s,e,u) in enumerate(W):
    if i:
      qq=[z for z in range(int(W[i-1][0]*100)+8,min(len(rm),int(s*100)+12)) if rm[z]<th];best=(0,0);st=None
      for z in qq+[10**9]:
        if st is None:st=pr=z
        elif z==pr+1:pr=z
        else:
          if pr-st>best[1]-best[0]:best=(st,pr)
          st=pr=z
      G=(best[1]-best[0])/100
      if G>.2 and G>gap:c0=best[0]/100+gap/2;c1=best[1]/100-gap/2;parts.append(x[int(pos*R):int(c0*R)]);pos=c1;sh+=c1-c0
      if G>.12 and abs(best[1]/100-s)<.25 and best[0]/100>W[i-1][0]+.06:s=best[1]/100+.01
    else:s=loud[0]/100
    nw.append([s-sh,e-sh])
  for i in range(1,len(nw)):   # (two words the voice counts as one: shared out)
    if nw[i][0]-nw[i-1][0]<.09:a_,b_=nw[i-1][0],max(nw[i][1],nw[i-1][1]);m=a_+(b_-a_)*.4;nw[i-1][1]=m;nw[i]=[m,b_]
  end=min(len(x)/R,(loud[-1]+1)/100+.10);parts.append(x[int(pos*R):int(end*R)]);y=np.concatenate(parts)
  if k!=1:y=slow(y,k);nw=[[a/k,b/k] for a,b in nw]
  v_=y[np.abs(y)>300];y=y*min(3.6,4300/np.sqrt(np.mean(v_**2)));y=np.clip(y,-30000,30000);m=int(.03*R);y[-m:]*=np.linspace(1,0,m);m=int(.008*R);y[:m]*=np.linspace(0,1,m);return y,nw
def sing(y):   # three notes from one, the last one far too high and trembling
  out=[];nw=[];t=0;v=y[int(.02*R):]
  for k,d,vib,g in [(1.0,.42,.0,.9),(1.26,.42,.0,.95),(1.68,1.55,.055,1.0)]:
    n=int(d*R);q=np.arange(n)/R;rate=k*(1+vib*np.sin(2*np.pi*6.2*q)*np.clip(q/.35,0,1));pos=np.cumsum(rate);a=int(len(v)*.34);b=int(len(v)*.62);per=b-a
    # the middle of the vowel goes round and round, to and fro, so that it has no seam
    z=np.where(pos<a,pos,0);w=pos-a;c=np.mod(w,2*per);c=np.where(c<per,c,2*per-c);z=np.where(pos<a,pos,a+c);s=np.interp(z,np.arange(len(v)),v)*np.clip((d-q)/.09,0,1)*np.clip(q/.01,0,1)*g
    out+=[s,np.zeros(int(.07*R))];nw.append([t,t+d]);t+=d+.07
  return np.concatenate(out),nw
punct='.,!?…';out=[];t=ta=.75;LL=[];BT=Beat(t);RUNS={}
for q in HOLD:RUNS.setdefault(q[0],[]).append(tuple(q[1:]))
for id,who,txt,tts,en,pause,gl in L:
  r,p,k=VO[who];tok=txt.split();y,w=cut(tts,r,p,.34*k,k,None if who=='T' else len(tok))
  if who=='T':y,w=sing(y)
  assert len(w)==len(tok)==len(gl),(id,len(w),len(tok),len(gl))
  d=len(y)/R;LL.append(dict(id=id,who=who,t=txt,en=en,a=round(t,3),b=round(t+d,3),w=[[round(t+a,3),round(t+b,3),u.strip(punct),g] for (a,b),u,g in zip(w,tok,gl)]));y2,w2,runs=y,w,RUNS.get(id)
  if runs:y2,w2=moments(y,w,runs,R)
  out.append((ta,y2));ta=BT.line(t,ta,y,w,y2,w2,pause,runs,R);t+=d+pause
END=t;clips={};t+=.8
for id,txt,tts,en in WORDS:
  y,w=cut(tts,*CW,.2);d=len(y)/R;ta=BT.A(t);clips[id]=[round(ta-.05,3),round(ta+d+.08,3),txt,en];out.append((ta,y));t+=d+.7
N=int((BT.A(t)+.4)*R);S=np.zeros(N,np.float32)
for a,y in out:i=int(a*R);S[i:i+len(y)]+=y
vo=S.copy();by={l['id']:l for l in LL}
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
def knock(a,g):q=q_(.12);y=np.sin(2*np.pi*(150-300*q)*q)*np.exp(-q*40)+band(noise(.12),300,1800)*np.exp(-q*90)*.5;put(a,y,g)
def meow(a,g,d=.62,k=1):   # a small cross one
  q=q_(d);u=q/d;fr=(430+330*np.sin(np.pi*np.clip(u*1.05,0,1))**.8-130*u)*k*(1+.012*np.sin(2*np.pi*22*q));ph=2*np.pi*np.cumsum(fr)/R;o=np.sin(np.pi*np.clip(u,0,1))**.7;y=sum(np.sin(m*ph)*np.exp(-((m*fr-(700+1000*o))/650)**2) for m in range(1,9))+.25*np.sin(ph);put(a,y/np.abs(y).max()*np.clip(q/.05,0,1)*np.clip((d-q)/.16,0,1),g)
w=lambda l,i:by[l]['w'][i][0];pics=[];E={}
for n,(l,i,p) in enumerate(PICS):a=w(l,i);pics.append([a,p,l]);pop(a,[1,1.12,.94,1.2][n%4])
B=lambda l:by[l]['b']
OPEN=B('a1')+.28;E['open']=round(OPEN,3)
for i in range(3):knock(OPEN-.02+i*.17,2600 if i<2 else 3000)
whoosh(OPEN+.50,.5,700,200,1700)
E['stare']=round(B('a4')+.12,3);q=q_(1.2);put(B('a4')+.15,sum(np.sin(2*np.pi*fr*q) for fr in (82.4,123.5))*np.clip(q/.05,0,1)*np.exp(-q*2.6),1300)   # his look
E['high']=round(w('t1',2),3);bell(w('t1',2)+.62,2349,430,1.1,6);bell(w('t1',2)+.8,2489,330,1.0,6)   # the glasses answer her
SIL=B('a6');CUTS=[SIL+.35,SIL+1.65,SIL+2.6,SIL+3.45];E.update(turn=round(CUTS[0],3),face=round(CUTS[1],3),cat=round(CUTS[2],3),lip=round(CUTS[3],3))
meow(B('d3')+.18,900)
whoosh(CUTS[0]-.12,.34,1500,400,3000)
DR=[B('m2')+.55,CUTS[0]+.85,CUTS[1]+.55,CUTS[2]+.62,CUTS[3]+.75,B('n3')+.6]
for i,a in enumerate(DR):drip(a,1500,[1,.86,1.1,.8,.95,1.05][i])
E['drips']=[round(a,3) for a in DR]
for j in range(2):   # the moustache: two small squeaks
  q=q_(.09);fr=880+500*q/.09;put(CUTS[3]+.42+j*.2,np.sin(2*np.pi*np.cumsum(fr)/R)*np.sin(np.pi*q/.09)**2,520)
SM=w('n4',2)
for i,m in enumerate([784,988,1175,1568,1976]):bell(SM+.02+i*.09,m,440,1.4,3.6)
KISS=float(w('g2',3))+.28;q=q_(.07);put(KISS,band(noise(.07),1200,5200)*np.sin(np.pi*q/.07)**2,900);E['kiss']=round(float(KISS),3)
for i,m in enumerate([659,622,587,440]):bell(B('s2')+.16+i*.13,m,430,.5,8)
SNAP=END-1.0;E['snap']=round(SNAP,3);q=q_(.05);put(SNAP,band(noise(.05),1500,8000)*np.exp(-q*120),1500);put(SNAP+.09,band(noise(.05),1000,6000)*np.exp(-q*140),1100)
S=np.clip(S,-32000,32000);subprocess.run(['ffmpeg','-v','error','-y','-f','s16le','-ar',str(R),'-ac','1','-i','-','-c:a','libmp3lame','-b:a','64k','-write_xing','0','story.mp3'],input=S.astype(np.int16).tobytes(),check=True)
h=R//50;rm=np.array([np.sqrt(np.mean(vo[j:j+h]**2)+1) for j in range(0,int(BT.A(END)*R),h)]);en=np.clip(rm/np.percentile(rm[rm>300],92),0,1)**.7
json.dump(dict(end=round(END,3),lines=LL,clips=clips,pics=pics,ev=E,beat=BT.out(),big=big(pics,by,HOLD),env=''.join(chr(48+int(v*40)) for v in en)),open('voice.json','w'),ensure_ascii=False)
print('end',round(END,2),'file',round(len(S)/R,2),os.path.getsize('story.mp3'),E)
def f0(y):
  y=y[np.abs(y)>0];best=[]
  for j in range(0,len(y)-1200,1200):
    z=y[j:j+1200]
    if np.sqrt(np.mean(z**2))<1800:continue
    z=z-z.mean();c=np.correlate(z,z,'full')[1199:];lo,hi=R//420,R//70;m=lo+np.argmax(c[lo:hi])
    if c[m]>.5*c[0]:best.append(R/m)
  return round(float(np.median(best))) if best else 0
for l,(a,y) in zip(LL,out):print(l['id'],l['who'],l['a'],l['b'],f0(y),'Hz',' '.join(f"{x[2]}@{x[0]:.2f}" for x in l['w']))
