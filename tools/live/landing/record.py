# The voices of the landing (texts.json): python3 tools/live/landing/record.py de|he|es [line ...] [--ca FILE]
#   audio-land/<c>-<line>.mp3 and voice.json (word times and loudness, for the mouths). M the one on the left, F on the right. Hebrew and
#   English are said by the game's own voices (the owner). Pauses are kept short. Then: node tools/live/build.js
import asyncio,json,subprocess,sys,os,tempfile,numpy as np
HERE=os.path.dirname(os.path.abspath(__file__));ROOT=os.path.join(HERE,'..','..','..')
a=sys.argv[1:]
if '--ca' in a:
    i=a.index('--ca');import certifi;ca=a[i+1];certifi.where=lambda:ca;del a[i:i+2]
import edge_tts   # (after the certificates are set)
c=a[0];X=json.load(open(HERE+'/texts.json'));L=X['lines'][c];V=X['voices'][c];ids=a[1:] or list(L);R=24000;D=tempfile.mkdtemp();sem=asyncio.Semaphore(4)
VF=HERE+'/voice.json';out=json.load(open(VF)) if os.path.exists(VF) else {};out.setdefault(c,{})
async def one(i):
  async with sem:
    who,t=L[i];v,rate,pitch=V[who]
    for n in range(5):
      try:
        w=[];b=b''
        async for x in edge_tts.Communicate(t,v,rate=rate,pitch=pitch,boundary='WordBoundary').stream():
            if x['type']=='audio':b+=x['data']
            elif x['type']=='WordBoundary':w.append([round(x['offset']/1e7,3),round((x['offset']+x['duration'])/1e7,3),x['text']])
        assert b and w;open(f'{D}/{i}.mp3','wb').write(b);return i,w
      except Exception as e:
        if n==4:print('FAIL',i,str(e)[:160]);return i,None
        await asyncio.sleep(2)
async def main():return await asyncio.gather(*[one(i) for i in ids])
for i,w in asyncio.run(main()):
    if not w:continue
    x=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f'{D}/{i}.mp3','-ac','1','-ar',str(R),'-f','s16le','-'],capture_output=True).stdout,np.int16).astype(np.float32)
    hop=R//50;rm=np.array([np.sqrt(np.mean(x[j:j+hop]**2)+1) for j in range(0,len(x)-hop,hop)]);parts=[];pos=0;shift=0;nw=[]
    for k,(s,e,u) in enumerate(w):
        if k and s-w[k-1][1]>.5:
            q=[f for f in range(int(w[k-1][1]*50),int(s*50)+4) if f<len(rm) and rm[f]<350]
            if q and q[-1]/50-q[0]/50>.34:c0=q[0]/50+.17;c1=q[-1]/50-.13;parts.append(x[int(pos*R):int(c0*R)]);pos=c1;shift+=c1-c0
        nw.append([round(s-shift,3),round(e-shift,3),u])
    loud=[f for f in range(len(rm)) if rm[f]>300];end=min(len(x)/R,(loud[-1]+1)/50+.12);parts.append(x[int(pos*R):int(end*R)]);y=np.concatenate(parts);y*=min(3,26000/np.abs(y).max());n=int(.02*R);y[-n:]*=np.linspace(1,0,n)
    os.makedirs(ROOT+'/audio-land',exist_ok=True);subprocess.run(['ffmpeg','-v','error','-y','-f','s16le','-ar',str(R),'-ac','1','-i','-','-b:a','64k',f'{ROOT}/audio-land/{c}-{i}.mp3'],input=y.astype(np.int16).tobytes(),check=True)
    rm=np.array([np.sqrt(np.mean(y[j:j+hop]**2)+1) for j in range(0,len(y),hop)]);en=np.clip(rm/np.percentile(rm,95),0,1)**.7
    out[c][i]={'d':round(len(y)/R,3),'e':''.join(chr(48+int(v*40)) for v in en),'w':nw}
json.dump(out,open(VF,'w'),ensure_ascii=False,separators=(',',':'));print(c,len(out[c]),'of',len(L),round(sum(v['d'] for v in out[c].values()),1),'s')
