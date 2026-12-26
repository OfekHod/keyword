import certifi;certifi.where=lambda:'/root/.ccr/ca-bundle.crt'
import edge_tts,asyncio,json,subprocess,os,hashlib,numpy as np
import sys;sys.path.insert(0,'..')
from beat import Beat,moments,big
J=json.load(open('lines.json'));R=24000;V={'T':'de-DE-ConradNeural','M':'de-DE-SeraphinaMultilingualNeural'};RATE={'T':'-24%','M':'-20%'}
os.makedirs('raw',exist_ok=True)
PR={l[2]:(l[5],l[6]) for l in J['lines'] if len(l)>5 and l[1]=='T'}
def pr(w,t):return PR.get(t,(RATE[w],'+0Hz')) if w=='T' else (RATE[w],'+0Hz')
def f(w,t):return 'raw/'+hashlib.md5((V[w]+''.join(pr(w,t))+t).encode()).hexdigest()[:10]
async def one(w,t,s):
  async with s:
    p=f(w,t)
    if os.path.exists(p+'.json'):return
    for a in range(4):
      try:
        W=[];b=b''
        async for x in edge_tts.Communicate(t,V[w],rate=pr(w,t)[0],pitch=pr(w,t)[1],boundary='WordBoundary').stream():
          if x['type']=='audio':b+=x['data']
          elif x['type']=='WordBoundary':W.append([x['offset']/1e7,(x['offset']+x['duration'])/1e7,x['text']])
        assert b and W;open(p+'.mp3','wb').write(b);json.dump(W,open(p+'.json','w'));return
      except Exception as e:
        print(t,str(e)[:90]);await asyncio.sleep(2)
async def main():
  s=asyncio.Semaphore(5);await asyncio.gather(*[one(l[1],l[2],s) for l in J['lines']],*[one('T',w[1],s) for w in J['words']])
asyncio.run(main())
def cut(who,t,gap):   # trimmed; pauses inside kept to `gap`
  p=f(who,t);W=json.load(open(p+'.json'));x=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',p+'.mp3','-ac','1','-ar',str(R),'-f','s16le','-'],capture_output=True).stdout,np.int16).astype(np.float32)
  h=R//100;rm=np.array([np.sqrt(np.mean(x[j:j+h]**2)+1) for j in range(0,len(x)-h,h)]);th=260
  loud=np.where(rm>th)[0];a=max(0,loud[0]/100-.03);parts=[];pos=a;sh=a;nw=[]
  for i,(s,e,u) in enumerate(W):
    if i:
      q=[k for k in range(int(W[i-1][0]*100)+8,min(len(rm),int(s*100)+12)) if rm[k]<th]
      # the longest silent run between the two words
      best=(0,0);st=None
      for k in q+[10**9]:
        if st is None:st=pr=k
        elif k==pr+1:pr=k
        else:
          if pr-st>best[1]-best[0]:best=(st,pr)
          st=pr=k
      L=(best[1]-best[0])/100
      if L>.2 and L>gap: c0=best[0]/100+gap/2;c1=best[1]/100-gap/2;parts.append(x[int(pos*R):int(c0*R)]);pos=c1;sh+=c1-c0
      if L>.12 and abs(best[1]/100-s)<.25: s=best[1]/100+.01   # the word begins where the sound does
    else: s=loud[0]/100
    nw.append([round(s-sh,3),round(e-sh,3),u])
  end=min(len(x)/R,(loud[-1]+1)/100+.10);parts.append(x[int(pos*R):int(end*R)]);y=np.concatenate(parts)
  v=y[np.abs(y)>300];y=y*min(3.2,4300/np.sqrt(np.mean(v**2)));y=np.clip(y,-30000,30000);n=int(.03*R);y[-n:]*=np.linspace(1,0,n);n=int(.008*R);y[:n]*=np.linspace(0,1,n);return y,nw
out=[];t=ta=.75;L=[];BT=Beat(t);RUNS={}
for q in J['hold']:RUNS.setdefault(q[0],[]).append(tuple(q[1:]))
for id,who,txt,en,pause,*_ in J['lines']:
  y,w=cut(who,txt,.5);d=len(y)/R;L.append(dict(id=id,who=who,t=txt,en=en,a=round(t,3),b=round(t+d,3),w=[[round(t+a,3),round(t+b,3),u] for a,b,u in w]));y2,w2,runs=y,w,RUNS.get(id)
  if runs:y2,w2=moments(y,[x[:2] for x in w],runs,R)
  out.append((ta,y2));ta=BT.line(t,ta,y,w,y2,w2,pause,runs,R);t+=d+pause
END=t;clips={};t+=.8
for id,txt in J['words']:
  y,w=cut('T',txt,.2);d=len(y)/R;ta=BT.A(t);clips[id]=[round(ta-.05,3),round(ta+d+.08,3)];out.append((ta,y));t+=d+.7
S=np.zeros(int((BT.A(t)+.4)*R),np.float32)
for a,y in out:i=int(a*R);S[i:i+len(y)]+=y
vo=S.copy();by={l['id']:l for l in L};pics=[]
def pop(at,k):   # a soft little drop of sound under the word's start
  n=int(.16*R);q=np.arange(n)/R;fr=520*k*(1+.55*(1-np.exp(-q*42)));ph=2*np.pi*np.cumsum(fr)/R;y=(np.sin(ph)+.22*np.sin(2*ph))*np.exp(-q*30)*(1-np.exp(-q*500))*1500;i=int((BT.A(at)-.03)*R);S[i:i+n]+=y
for n,(l,i,p) in enumerate(J['pics']):
  at=by[l]['w'][i][0];pics.append([at,p,l,by[l]['w'][i][2]]);pop(at,[1,1.12,.94,1.2][n%4])
S=np.clip(S,-32000,32000);subprocess.run(['ffmpeg','-v','error','-y','-f','s16le','-ar',str(R),'-ac','1','-i','-','-c:a','libmp3lame','-b:a','64k','-write_xing','0','story.mp3'],input=S.astype(np.int16).tobytes(),check=True)
h=R//50;rm=np.array([np.sqrt(np.mean(vo[j:j+h]**2)+1) for j in range(0,int(BT.A(END)*R),h)]);en=np.clip(rm/np.percentile(rm[rm>300],92),0,1)**.7
json.dump(dict(end=round(END,3),lines=L,clips=clips,pics=pics,beat=BT.out(),big=big(pics,by,J['hold']),env=''.join(chr(48+int(v*40)) for v in en)),open('voice.json','w'),ensure_ascii=False)
print('end',round(END,2),'file',round(len(S)/R,2),os.path.getsize('story.mp3'))
for l in L:print(l['id'],l['a'],l['b'],' '.join(f"{u}@{a:.2f}" for a,b,u in l['w']))
