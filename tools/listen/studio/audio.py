# python3 audio.py <story> <lang>: the one recording of a story and the times of its words (raw voices are kept in $KW_RAW, not in the repository)
import certifi;certifi.where=lambda:'/root/.ccr/ca-bundle.crt'
import edge_tts,asyncio,json,subprocess,os,sys,hashlib,re,numpy as np
H=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,H+'/..')
from beat import Beat
R=24000;ID,LANG=sys.argv[1:3];S=json.loads(subprocess.run(['node','-e',f"process.stdout.write(JSON.stringify(require('{H}/read.js')('{ID}','{LANG}')))"],capture_output=True,text=True,check=True).stdout)
RAW=os.environ.get('KW_RAW',H+'/raw')+'/';OUT=H+'/../out/'+LANG+'-'+ID+'/';os.makedirs(RAW,exist_ok=True);os.makedirs(OUT,exist_ok=True);rng=np.random.default_rng(7)
HI='he-IL-HilaNeural';KA='de-DE-KatjaNeural';CO='de-DE-ConradNeural';SE='de-DE-SeraphinaMultilingualNeural';FL='de-DE-FlorianMultilingualNeural';EL='es-ES-ElviraNeural';AL='es-ES-AlvaroNeural';XI='es-ES-XimenaNeural'
# role: voice, rate (per cent), pitch (Hz), tape (below 1: lower and longer, so its rate makes up for it). (The owner) a little slower than the game's
# sentence cards (-8), all of them alike, so that it flows; Hebrew a tenth slower than people speak
V={'de':{'N':(KA,-11,0,1),'F1':(SE,-11,4,1),'F2':(KA,-10,22,1),'M1':(CO,-11,4,1),'M2':(FL,-11,0,1),'G':(CO,-14,-22,1),'A':(KA,-14,-22,1),'K':(KA,-10,60,1),'M3':(CO,-10,26,1)},
 'es':{'N':(EL,-10,0,1),'F1':(XI,-10,4,1),'F2':(EL,-9,26,1),'M1':(AL,-10,4,1),'M2':(AL,-10,-18,1),'G':(AL,-13,-30,1),'A':(EL,-13,-30,1),'K':(XI,-8,62,1),'M3':(AL,-9,24,1)},
 'he':{'N':(HI,-10,0,1),'F1':(HI,-10,14,1),'F2':(HI,-10,26,1),'M1':(HI,5,-24,.86),'M2':(HI,10,-14,.82),'G':(HI,14,-42,.77),'A':(HI,-6,-12,.94),'K':(HI,-9,60,1),'M3':(HI,6,-6,.86)}}[LANG]
CW=(V['N'][0],-14,0,1);pc=lambda n:f'{int(n):+d}%';hz=lambda n:f'{int(n):+d}Hz'
name=lambda v,t,r,p:RAW+hashlib.md5('|'.join([v,t,pc(r),hz(p)]).encode()).hexdigest()[:12]
async def one(v,t,r,p,s):
  async with s:
    q=name(v,t,r,p)
    if os.path.exists(q+'.json'):return
    for a in range(6):
      try:
        W=[];b=b''
        async for x in edge_tts.Communicate(t,v,rate=pc(r),pitch=hz(p),boundary='WordBoundary').stream():
          if x['type']=='audio':b+=x['data']
          elif x['type']=='WordBoundary':W.append([x['offset']/1e7,(x['offset']+x['duration'])/1e7,x['text']])
        assert b and W;open(q+'.mp3','wb').write(b);json.dump(W,open(q+'.json','w'));return
      except Exception as e:print(t,str(e)[:90]);await asyncio.sleep(2)
def vo(l):v,r,p,k=V[S['cast'][l['who']]['voice']];return v,r+l.get('rate',0),p+l.get('pitch',0),k
tts=lambda l:' '.join(w['p'] for w in l['w'])
L=S['lines'];WORDS=[];seen=set()
for l in L:
  for p in l['pics']:
    if p['big']=='!' and p['say'].lower() not in seen:seen.add(p['say'].lower());WORDS.append(p)
if len(WORDS)<6:
  for l in L:
    for p in l['pics']:
      if len(WORDS)<6 and p['big']=='~' and p['say'].lower() not in seen:seen.add(p['say'].lower());WORDS.append(p)
WORDS=WORDS[:9]
async def main():
  s=asyncio.Semaphore(6);await asyncio.gather(*[one(vo(l)[0],tts(l),*vo(l)[1:3],s) for l in L],*[one(CW[0],w['p'],*CW[1:3],s) for w in WORDS])
asyncio.run(main())
def load(q):return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',q+'.mp3','-ac','1','-ar',str(R),'-f','s16le','-'],capture_output=True).stdout,np.int16).astype(np.float32)
def slow(y,k):n=int(len(y)/k);return np.interp(np.arange(n)*k,np.arange(len(y)),y)
let=lambda s:re.sub(r'[^\w]','',re.sub('[\u0591-\u05c7]','',s)).lower()
def fit(W,tok):   # the voice's own words onto ours: by their letters where the two count differently
  if len(W)==len(tok):return [w[:2] for w in W]
  n=[max(1,len(let(t))) for t in tok];m=[max(1,len(let(w[2]))) for w in W];cm=np.concatenate([[0],np.cumsum(m)])/sum(m);cn=np.concatenate([[0],np.cumsum(n)])/sum(n)
  st=[w[0] for w in W]+[W[-1][1]];print('   counted differently:',' '.join(tok),'|',' '.join(w[2] for w in W));f=lambda q:float(np.interp(q,cm,st));return [[f(cn[i]),f(cn[i+1])-.02] for i in range(len(tok))]
def cut(v,t,r,p,gap,k=1.0,tok=None):
  q=name(v,t,r,p);W=json.load(open(q+'.json'));x=load(q);h=R//100;rm=np.array([np.sqrt(np.mean(x[j:j+h]**2)+1) for j in range(0,len(x)-h,h)]);th=230
  W=fit(W,tok or t.split());loud=np.where(rm>th)[0];a=max(0,loud[0]/100-.03);parts=[];pos=a;sh=a;nw=[]
  for i,(s,e) in enumerate(W):
    if i:
      best=(0,0);st=None
      for z in [z for z in range(int(W[i-1][0]*100)+8,min(len(rm),int(s*100)+12)) if rm[z]<th]+[10**9]:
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
  for i in range(1,len(nw)):
    if nw[i][0]-nw[i-1][0]<.09:a_,b_=nw[i-1][0],max(nw[i][1],nw[i-1][1]);m=a_+(b_-a_)*.4;nw[i-1][1]=m;nw[i]=[m,b_]
  end=min(len(x)/R,(loud[-1]+1)/100+.10);parts.append(x[int(pos*R):int(end*R)]);y=np.concatenate(parts)
  if k!=1:y=slow(y,k);nw=[[a/k,b/k] for a,b in nw]
  v_=y[np.abs(y)>300];y=y*min(3.6,4300/np.sqrt(np.mean(v_**2)));y=np.clip(y,-30000,30000);m=int(.03*R);y[-m:]*=np.linspace(1,0,m);m=int(.008*R);y[:m]*=np.linspace(0,1,m);return y,nw
out=[];t=ta=S['lead'];LL=[];BT=Beat(t);G_=[]
for n,l in enumerate(L):
  v,r,p,k=vo(l);tok=[w['t'] for w in l['w']];y,w=cut(v,tts(l),r,p,.34*k,k,[x['p'] for x in l['w']]);y=y*l.get('gain',1);d=len(y)/R
  c=lambda s:re.sub(r'^[¿¡„“"(]+|[.,!?…:“”")]+$','',s)
  LL.append(dict(id=l['id'],who=l['who'],to=l['to'],t=' '.join(tok),en=l['en'],a=round(t,3),b=round(t+d,3),w=[[round(t+a,3),round(t+b,3),c(u['t']),u['g']] for (a,b),u in zip(w,l['w'])]));
  out.append((ta,y));ta=BT.line(t,ta,d,l['pause']);t+=d+l['pause']
END=t;clips={};t+=.8
for w_ in WORDS:
  y,w=cut(CW[0],w_['p'],*CW[1:3],.2);d=len(y)/R;ta=BT.A(t);clips[w_['id']+('~'+w_['say'] if w_['id'] in clips else '')]=[round(ta-.05,3),round(ta+d+.08,3),w_['say'],w_['en'],w_['id']];out.append((ta,y));t+=d+.7
N=int((BT.A(t)+.4)*R);M=np.zeros(N,np.float32)
for a,y in out:i=int(a*R);y=y[:N-i];M[i:i+len(y)]+=y
voice=M.copy();by={l['id']:l for l in LL};mk={l['id']:l['mark'] for l in L}
# ---- small sounds, all made here
def put(a,y,g=1):
  i=int(BT.A(max(0,a))*R);y=y[:max(0,N-i)];M[i:i+len(y)]+=y*g
q_=lambda d:np.arange(int(d*R))/R
def band(y,lo,hi):F=np.fft.rfft(y);fr=np.fft.rfftfreq(len(y),1/R);F*=1/(1+(fr/hi)**6)*(1-1/(1+(fr/max(lo,1))**4));return np.fft.irfft(F,len(y))
noise=lambda d:rng.standard_normal(int(d*R));sin=lambda f,q:np.sin(2*np.pi*f*q);sweep=lambda fr:np.sin(2*np.pi*np.cumsum(fr)/R)
def pop(a,k,g=1300):q=q_(.16);fr=520*k*(1+.55*(1-np.exp(-q*42)));ph=2*np.pi*np.cumsum(fr)/R;put(a-.03,(np.sin(ph)+.22*np.sin(2*ph))*np.exp(-q*30)*(1-np.exp(-q*500)),g)
def bell(a,fr,g,d=1.1,k=5):q=q_(d);put(a,sum(sin(fr*m,q)*np.exp(-q*k*(1+i*.9))/(1+i*1.4) for i,m in enumerate([1,2.76,5.4]))*(1-np.exp(-q*900)),g)
def pluck(a,fr,g,d=1.0):q=q_(d);put(a,sum(sin(fr*m,q)*np.exp(-q*(3.4+m*1.7))/m**1.5 for m in range(1,6))*(1-np.exp(-q*600)),g)
def whoosh(a,d,g,lo=300,hi=2600):q=q_(d);y=band(noise(d),lo,hi);y*=np.sin(np.pi*np.clip(q/d,0,1))**2.2;put(a,y/np.abs(y).max(),g)
def hit(a,f,g,d=.16,k=36):q=q_(d);put(a,sin(1,np.cumsum(f*(1+1.2*np.exp(-q*60)))/R)*np.exp(-q*k)+band(noise(d),200,1400)*np.exp(-q*70)*.35,g)
def crowd(a,d,g,kind):   # many people: a cheer or a murmur
  q=q_(d);y=sum(band(noise(d),f*.8,f*1.25)*(1+.6*np.sin(2*np.pi*(2.1+i*.7)*q+i)) for i,f in enumerate([420,700,1150] if kind=='murmur' else [600,950,1500,2300]));e=np.clip(q/(.25 if kind=='cheer' else .5),0,1)*np.clip((d-q)/(d*.5),0,1);put(a,y/np.abs(y).max()*e,g)
def animal(a,k,d,g,f):q=q_(d);u=q/d;fr=f(u)*(1+.015*np.sin(2*np.pi*23*q));ph=2*np.pi*np.cumsum(fr)/R;y=sum(np.sin(m*ph)*np.exp(-((m*fr-k)/(k*.8))**2) for m in range(1,10))+.2*np.sin(ph);put(a,y/np.abs(y).max()*np.clip(q/.03,0,1)*np.clip((d-q)/(d*.35),0,1),g)
def fx(n,a,g=1,d=0):
  if n=='pop':pop(a,1.1,1300*g)
  elif n=='knock':[hit(a+i*.17,170,3000*g,.12,44) for i in range(3)]
  elif n=='whoosh':whoosh(a-.1,d or .4,900*g)
  elif n=='swish':whoosh(a-.05,d or .2,1100*g,900,5200)
  elif n=='bell':bell(a,1568,700*g)
  elif n=='ding':bell(a,1760,800*g,.9,5);bell(a+.12,2349,700*g,.9,5)
  elif n=='doorbell':bell(a,988,900*g,1.2,3);bell(a+.42,784,900*g,1.4,3)
  elif n=='sparkle':[bell(a+i*.08,m,330*g,1.2,4) for i,m in enumerate([1047,1319,1568,2093,2637])]
  elif n=='sad':[pluck(a+i*.24,m,1500*g,1.2) for i,m in enumerate([392,370,349,294])]
  elif n=='tada':[pluck(a+x,m,1300*g,1.4) for x,m in [(0,523),(.13,659),(.26,784),(.42,1047),(.42,784),(.42,659)]]
  elif n=='love':[pluck(a+i*.13,m,1100*g,1.6) for i,m in enumerate([523,659,784,988,1319])]
  elif n=='tense':q=q_(d or 1.4);put(a,sum(sin(f,q) for f in (82.4,87.3,123.5))*np.clip(q/.08,0,1)*np.exp(-q*2),1000*g)
  elif n=='dun':[hit(a+x,f,5200*g,.5,9) for x,f in [(0,98),(.28,73)]]
  elif n=='thud':hit(a,90,6500*g,.3,18)
  elif n=='bang':hit(a,120,6000*g,.25,20);whoosh(a,.3,900*g,200,3000)
  elif n=='slap':q=q_(.09);put(a,band(noise(.09),900,5500)*np.exp(-q*70),2600*g)
  elif n=='crash':[bell(a+i*.05+.02*(i%3),f,520*g,.7,9) for i,f in enumerate([2100,3150,2670,3900,1870,3400,2950])];whoosh(a,.4,1400*g,1500,8000)
  elif n=='splash':whoosh(a,.55,1900*g,500,6000);[drip(a+.35+i*.12,500*g,1+i*.1) for i in range(4)]
  elif n=='drip':drip(a,1500*g,1)
  elif n=='kiss':q=q_(.07);put(a,band(noise(.07),1200,5200)*np.sin(np.pi*q/.07)**2,900*g)
  elif n=='shutter':q=q_(.05);put(a,band(noise(.05),1500,8000)*np.exp(-q*120),1500*g);put(a+.09,band(noise(.05),1000,6000)*np.exp(-q*140),1100*g)
  elif n=='phone':
    for j in range(2):q=q_(.38);put(a+j*.55,(sin(1180,q)+sin(1480,q))*(.5+.5*np.sign(np.sin(2*np.pi*22*q)))*np.clip(q/.02,0,1)*np.clip((.38-q)/.03,0,1),620*g)
  elif n=='buzz':
    for j in range(2):q=q_(.24);put(a+j*.36,np.sign(sin(140,q))*.6*np.clip(q/.02,0,1)*np.clip((.24-q)/.03,0,1)+sin(280,q)*.3,900*g)
  elif n=='alarm':[bell(a+i*.16,1976,560*g,.16,8) for i in range(d and int(d/.16) or 8)]
  elif n=='heart':[(hit(a+i*.62,62,5200*g,.2,24),hit(a+i*.62+.2,54,4000*g,.2,26)) for i in range(int((d or 1.8)/.62)+1)]
  elif n=='steps':[hit(a+i*.27,210+20*(i%2),1300*g,.07,70) for i in range(int((d or 1.1)/.27)+1)]
  elif n=='run':[hit(a+i*.15,230+30*(i%2),1300*g,.06,80) for i in range(int((d or 1.1)/.15)+1)]
  elif n=='vacuum':D=d or 1.6;q=q_(D);put(a,(band(noise(D),300,2600)*.6+.5*np.sign(np.sin(2*np.pi*(118+14*np.sin(2*np.pi*.8*q))*q))*.35)*np.sin(np.pi*q/D)**.35,1100*g)
  elif n=='slurp':q=q_(.45);put(a,band(noise(.45),900,4200)*(.5+.5*np.sin(2*np.pi*22*q))*np.sin(np.pi*q/.45),900*g)
  elif n=='growl':D=d or 1.1;q=q_(D);put(a,np.sin(2*np.pi*(62*q+3*np.sin(2*np.pi*2.6*q)))*(.6+.4*np.sin(2*np.pi*17*q))*np.sin(np.pi*q/D)*1.0+.3*band(noise(D),80,320)*np.sin(np.pi*q/D),2600*g)
  elif n=='sizzle':q=q_(d or 1.6);D=d or 1.6;put(a,band(noise(D),2500,9000)*(.6+.4*np.sin(2*np.pi*7*q))*np.clip(q/.1,0,1)*np.clip((D-q)/.5,0,1),420*g)
  elif n=='rain':D=d or 4;q=q_(D);put(a,band(noise(D),900,7000)*np.clip(q/.5,0,1)*np.clip((D-q)/.8,0,1),300*g)
  elif n=='wind':D=d or 2.5;q=q_(D);put(a,band(noise(D),200,900)*(.6+.4*np.sin(2*np.pi*.7*q))*np.sin(np.pi*q/D),900*g)
  elif n=='cash':bell(a,2093,700*g,.8,6);bell(a+.09,2637,800*g,1.0,5);whoosh(a-.1,.2,700*g,1200,6000)
  elif n=='boing':q=q_(.5);put(a,sweep(260+160*np.exp(-q*5)*np.sin(2*np.pi*11*q))*np.exp(-q*6),1800*g)
  elif n=='slide':q=q_(.55);put(a,sweep(1100*np.exp(-q*2.4)+120)*np.sin(np.pi*q/.55)**.6,900*g)
  elif n=='rise':q=q_(.5);put(a,sweep(300*np.exp(q*2.4))*np.sin(np.pi*q/.5)**.6,800*g)
  elif n=='drum':[hit(a+i*.055,190,900*g*(.4+.6*i/18),.05,60) for i in range(int((d or 1.1)/.055))]
  elif n=='horn':q=q_(.55);put(a,sum(np.sign(sin(f,q))*.4 for f in (392,494))*np.clip(q/.02,0,1)*np.clip((.55-q)/.06,0,1),1200*g)
  elif n=='train':D=d or 2.2;q=q_(D);put(a,band(noise(D),80,700)*np.sin(np.pi*q/D)**1.2,2200*g);[hit(a+.3+i*.34,110,1700*g,.1,40) for i in range(int((D-.5)/.34))]
  elif n=='beep':q=q_(.13);[put(a+i*.26,sin(1320,q)*np.clip(q/.005,0,1)*np.clip((.13-q)/.01,0,1),900*g) for i in range(d and int(d/.26) or 1)]
  elif n=='wrong':[put(a+i*.17,np.sign(sin(196-20*i,q_(.15)))*np.clip((.15-q_(.15))/.03,0,1)*.5,1500*g) for i in range(2)]
  elif n=='cheer':crowd(a,d or 1.9,1700*g,'cheer')
  elif n=='murmur':crowd(a,d or 2.4,700*g,'murmur')
  elif n=='clap':[put(a+rng.random()*(d or 1.5),band(noise(.03),900,4500)*np.exp(-q_(.03)*120),500*g) for i in range(60)]
  elif n=='laugh':crowd(a,d or 1.3,1300*g,'cheer')
  elif n=='meow':animal(a,900,.6,1000*g,lambda u:430+330*np.sin(np.pi*np.clip(u*1.05,0,1))**.8-130*u)
  elif n=='woof':[animal(a+i*.24,620,.16,1900*g,lambda u:330-170*u) for i in range(2)]
  elif n=='cry':[animal(a+i*.42,1100,.36,900*g,lambda u:620-160*u+60*np.sin(u*30)) for i in range(int((d or 1.2)/.42)+1)]
  elif n=='bark':fx('woof',a,g)
  elif n=='zip':q=q_(.3);put(a,band(noise(.3),1500,6000)*(.5+.5*np.sign(np.sin(2*np.pi*90*q))),700*g)
  elif n=='wash':D=d or 2.4;q=q_(D);put(a,band(noise(D),150,900)*(.55+.45*np.sin(2*np.pi*1.5*q))*np.sin(np.pi*q/D)**.5,1300*g)
  elif n=='tick':[hit(a+i*.5,900 if i%2 else 1200,700*g,.03,120) for i in range(int((d or 2)/.5)+1)]
  elif n=='magic':[bell(a+i*.05,1200*1.12**i,260*g,.9,5) for i in range(9)]
  else:raise SystemExit('no sound '+n)
def drip(a,g,k=1):q=q_(.11);fr=(720+1500*(q/.11)**1.6)*k;put(a,np.sin(2*np.pi*np.cumsum(fr)/R)*np.exp(-q*34)*(1-np.exp(-q*900)),g)
# ---- the times of the shots and of every cue
for i,s in enumerate(S['shots']):
  prev=LL[s['next']-1] if s['next'] else None;nx=LL[s['next']] if s['next']<len(LL) else None
  s['t']=(s['at'] if i and s['at'] is not None else -99) if not prev else prev['b']+s['at'] if s['at'] is not None else nx['a']-min(.32,(nx['a']-prev['b'])*.55)
  if i:whoosh(s['t']-.16,.34,300)
def when(c):
  if c['line'] is None:t0=max(0,S['shots'][c['shot']]['t'])
  else:
    l=by[c['line']]
    if c['a'] in 'se':t0=l['a'] if c['a']=='s' else l['b']
    elif c['a'] not in mk[c['line']]:raise SystemExit(f"{ID}.txt:{c['row']}: no ^{c['a']} in {LANG}: {l['t']}")
    else:t0=l['w'][mk[c['line']][c['a']]][0]
  return t0+c['off']
AUTO={'chat':('ding',.8),'bang':('bang',.7),'sparkle':('sparkle',.7),'confetti':('tada',.8),'flash':('shutter',1)}
for c in S['cues']:
  c['t']=round(float(when(c)),3);p=c['p']
  if p[0]=='sfx':fx(p[1],c['t'],float(p[2]) if len(p)>2 else 1,float(p[3]) if len(p)>3 else 0)
  k=p[1] if p[0]=='fx' else p[0]
  if k in AUTO and not any(q['p'][0]=='sfx' and abs(q.get('t',when(q))-c['t'])<.35 for q in S['cues']):fx(AUTO[k][0],c['t'],AUTO[k][1])
S['cues']=[c for c in S['cues'] if c['p'][0]!='sfx']
pics=[];big=[];mid=[];say={}
for l in L:
  for p in l['pics']:
    a=by[l['id']]['w'][p['i']][0];pics.append([a,p['id'],l['id']]);say[a]=p;pop(a,[1,1.12,.94,1.2][len(pics)%4],1100)
    if p['big']=='!':big.append(a)
    if p['big']=='~':mid.append(a)
pics.sort()
for i,m in enumerate([523,659,784]):pluck(.06+i*.12,m,900,.9)
for x,m in [(0,392),(.14,523),(.28,659),(.44,784)]:pluck(END-1.15+x,m,1000,1.6)
M=np.clip(M,-32000,32000);subprocess.run(['ffmpeg','-v','error','-y','-f','s16le','-ar',str(R),'-ac','1','-i','-','-c:a','libmp3lame','-b:a','56k','-write_xing','0',OUT+'story.mp3'],input=M.astype(np.int16).tobytes(),check=True)
h=R//50;rm=np.array([np.sqrt(np.mean(voice[j:j+h]**2)+1) for j in range(0,int(BT.A(END)*R),h)]);en=np.clip(rm/np.percentile(rm[rm>300],92),0,1)**.7
VC=dict(end=round(END,3),lines=LL,clips=clips,pics=pics,beat=BT.out(),big=big,mid=mid,solo=1,env=''.join(chr(48+int(v*40)) for v in en))
json.dump(dict(voice=VC,shots=S['shots'],cues=S['cues'],cards=[[a,p['side'],p['say'],p['en']] for a,p in sorted(say.items())]),open(OUT+'voice.json','w'),ensure_ascii=False)
gap=max([b[0]-a[0] for a,b in zip([[0]]+pics,pics+[[END]])]);print(LANG,ID,'tale',round(END,1),'s, sound',round(len(M)/R,1),'s,',os.path.getsize(OUT+'story.mp3')//1000,'KB,',len(pics),'pictures,',len(big),'held; longest without a picture',round(gap,1),'s')
if '-v' in sys.argv:
  for l in LL:print(l['id'],l['who'],l['a'],l['b'],' '.join(f"{x[2]}@{x[0]:.2f}" for x in l['w']))
