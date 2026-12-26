# A new word's own little moment (the owner: easier to follow when you really don't know the word), shared by every audio.py:
# a breath before it, the word itself slower, then the story holds. Which words: HOLD beside the lines, about ten a story, each
# only the first time, best at the end of a phrase. The tale keeps its own time (lines, pictures, every acting beat, as if
# nothing had been slowed); only the sound is longer, and `beat` in voice.json says which moment of the tale each moment of
# the sound is (player.js BEAT)
import numpy as np,subprocess
SLOW=.72;BREATH=.15;STAY=.95
LIGHT=(.82,.03,.28)   # the lighter one, for a story's other words (a run with a fourth item): a little slower, a little held where she stops anyway
def stretch(y,R,k):
  p=int(.3*R);z=np.concatenate([np.zeros(p),y,np.zeros(p)]);o=subprocess.run(['ffmpeg','-v','error','-f','s16le','-ar',str(R),'-ac','1','-i','-','-af',f'rubberband=tempo={k}:formant=preserved:pitchq=quality:window=short','-f','s16le','-'],input=np.clip(z,-32000,32000).astype(np.int16).tobytes(),capture_output=True,check=True).stdout
  o=np.frombuffer(o,np.int16).astype(np.float32);n=int(len(y)/k);a=int(p/k);o=o[a:a+n];return np.concatenate([o,np.zeros(n-len(o))])
def fade(y,R,i=0,o=0):
  y=np.array(y,np.float32)
  if i and len(y):n=min(len(y),int(i*R));y[:n]*=np.linspace(0,1,n)
  if o and len(y):n=min(len(y),int(o*R));y[-n:]*=np.linspace(1,0,n)
  return y
def moment(y,w,i0,i1,R,light=0):   # one line's sound and word times, the words i0 to i1 given their moment
  SL,BR,ST=LIGHT if light else (SLOW,BREATH,STAY);h=R//200;rm=np.array([np.sqrt(np.mean(y[j:j+h]**2)) for j in range(0,len(y)-h,h)]);th=.05*np.percentile(rm,95);T=lambda j:j/200
  s=w[i0][0];quiet=0
  if i0:
    a,b=int(max(0,s-.06)*200),int((s+.02)*200);j=a+int(np.argmin(rm[a:b]));s=T(j);q=j
    while q>0 and rm[q-1]<th:q-=1
    quiet=T(j-q)
  last=i1==len(w)-1;e=nx=len(y)/R
  if not last:
    n=w[i1+1][0];a,b=int((w[i1][0]+.12)*200),int((n+.05)*200);best=(0,0);st=None
    for j in range(a,b+1):
      if j<b and rm[j]<th:st=j if st is None else st
      elif st is not None:
        if j-st>best[1]-best[0]:best=(st,j)
        st=None
    if best[1]-best[0]>=10:e,nx=T(best[0]),T(best[1])
    elif light:ST=0;j=int((n-.05)*200);j+=int(np.argmin(rm[j:b]));e=nx=T(j)
    else:j=int((n-.05)*200);j+=int(np.argmin(rm[j:b]));e=nx=T(j)
  c=lambda a,b:y[int(a*R):int(b*R)];br=max(0,BR-quiet) if i0 else 0;mid=fade(stretch(c(s,e),R,SL),R,.004,.02);gap=nx-e+(0 if last else ST)
  out=np.concatenate([fade(c(0,s),R,0,.012 if i0 else 0),np.zeros(int(br*R)),mid,np.zeros(int(gap*R)),fade(c(nx,len(y)/R),R,.006)]);s2=s+br;e2=s2+(e-s)/SL
  f=lambda x:x if x<=s else s2+(min(x,e)-s)/SL if x<max(e,nx-.01) else e2+gap+(x-nx)
  nw=[[f(a) if k<i0 else s2+max(0,a-s)/SL if k<=i1 else max(e2+gap,f(max(a,nx))),f(b) if k<i0 else min(e2,s2+(b-s)/SL) if k<=i1 else f(max(b,nx+.05))] for k,(a,b) in enumerate(w)];nw[i1][1]=e2
  return out,nw,last
def moments(y,w,runs,R):   # several in one line: the last one first, so that the times before it still hold
  for r in sorted(runs,key=lambda r:-r[0]):y,w,_=moment(y,w,*r[:2],R,*r[2:])
  return y,w
class Beat:
  def __init__(s,t):s.K=[(0.,0.),(t,t)]
  def add(s,t,a):
    if t>s.K[-1][0]+.004 and a>s.K[-1][1]+.004:s.K.append((t,a))
  def line(s,t,ta,y0,w0,y,w,pause,runs,R):   # the tale's line at t (y0, w0: as it was) is the sound's line at ta; gives back when the next one starts in the sound
    d0,d=len(y0)/R,len(y)/R;s.add(t,ta);more=0
    if runs:
      ends={r[1]:r for r in runs}
      for k in range(len(w0)):
        a0,b0=w0[k][0],w0[k][1]
        if k in ends and k+1<len(w0):b0=min(b0,w0[k+1][0]-.03)
        s.add(t+a0,ta+w[k][0]);s.add(t+b0,ta+w[k][1])
      s.add(t+d0,ta+d)
      r=ends.get(len(w0)-1)
      if r:more=max(.1,.4-.4*max(0,pause-.5)) if r[2:] and r[2] else max(.3,STAY-.6*max(0,pause-.5));g=min(.6*pause,.5);s.add(t+d0+g,ta+d+g+more)
    else:s.add(t+d0,ta+d)
    s.add(t+d0+pause,ta+d+pause+more);return ta+d+pause+more
  def A(s,t):
    K=s.K
    return float(np.interp(t,[k[0] for k in K],[k[1] for k in K])) if t<K[-1][0] else t-K[-1][0]+K[-1][1]
  def out(s):   # only the corners
    K=s.K;o=[K[0]]
    for i in range(1,len(K)-1):
      a,b,c=o[-1],K[i],K[i+1]
      if abs(a[1]+(c[1]-a[1])*(b[0]-a[0])/(c[0]-a[0])-b[1])>.001:o.append(b)
    return [[round(a,3),round(b,3)] for a,b in o+[K[-1]]]
def big(pics,by,hold):   # the pictures of those words (they come bigger)
  return [p[0] for p in pics if any(q[0]==p[2] and by[p[2]]['w'][q[1]][0]-.002<=p[0]<=by[p[2]]['w'][q[2]][0]+.002 for q in hold)]
