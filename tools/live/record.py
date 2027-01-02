# The voices of the stations' talks (tools/stations/talks.txt, talks-2.txt; Spanish: the other stations' sentences too, stage.js): python3 tools/live/record.py de|he|es [--raw DIR] [--ca FILE]
#   audio-sent/t-<c>-<fnv1a of the text>.mp3, its .json (word times, as sent_times.py's) and tools/live/voice-<c>.json (word times and
#   loudness, for the mouths). Every person has a voice of their own; the pauses are kept short. --raw: what the service sent, kept, so
#   only new texts are asked for. Then: node tools/live/build.js
import re,asyncio,json,subprocess,sys,os,numpy as np,hashlib
HERE=os.path.dirname(os.path.abspath(__file__));ROOT=os.path.join(HERE,'..','..')
def opt(n,d):return sys.argv[sys.argv.index(n)+1] if n in sys.argv else d
if opt('--ca',''):
    import certifi;certifi.where=lambda:opt('--ca','')
import edge_tts   # (after the certificates are set)
c=sys.argv[1];RAW=opt('--raw',os.path.join(HERE,'raw'));os.makedirs(RAW,exist_ok=True)
L=json.loads(subprocess.run(['node','-e','const K=require("./tools/stations/talks.js"),o=[],h={};K.of("'+c+'").forEach(s=>s.cards.forEach(x=>[x,x.a].forEach(y=>{if(!y)return;const t=y.t["'+c+'"].text;if(h[t]&&h[t]!==y.who)throw Error("same text, two voices: "+t);if(!h[t])o.push([y.who,t,s.only==="es"?(s.line[1]==="1"?1:2):0]);h[t]=y.who})));o.push(...require("./tools/stations/scenes.js").voices("'+c+'"));console.log(JSON.stringify(o))'],cwd=ROOT,capture_output=True,text=True,check=True).stdout)
def key(t):
    h=0x811c9dc5
    for u in np.frombuffer(t.encode('utf-16-le'),np.uint16):h=((h^int(u))*0x01000193)&0xffffffff
    return '%08x'%h
V={'de':{'A':('de-DE-SeraphinaMultilingualNeural','+0Hz'),'B':('de-DE-ConradNeural','+0Hz'),'C':('de-DE-KatjaNeural','+0Hz'),'D':('de-DE-FlorianMultilingualNeural','+0Hz')},
 'he':{k:('he-IL-HilaNeural',p) for k,p in zip('ABCD',['+12Hz','-18Hz','+0Hz','-28Hz'])},   # the game's own Hebrew voice; only its pitch, so two people sound like two (the owner)
 'es':{'A':('es-ES-ElviraNeural','+0Hz'),'B':('es-ES-AlvaroNeural','+0Hz'),'C':('es-ES-XimenaNeural','+0Hz'),'D':('es-ES-AlvaroNeural','+0Hz'),'E':('es-ES-AlvaroNeural','-16Hz'),'F':('es-ES-ElviraNeural','-22Hz')}}[c]
# said to a man or to a woman: the same letters, another sound
SAY={'אני פה כי יפה פה.':'אני פֹּה כי יָפֶה פֹּה.','מה שלומך?':'מה שְׁלוֹמֵךְ?','מה השם שלך?':'מה השם שֶׁלָּךְ?','זה עוזר לך.':'זה עוזר לָךְ.','זה בשבילך!':'זה בִּשְׁבִילֵךְ!','אני חולה.':'אני חוֹלָה.','הבנת?':'הֵבַנְתְּ?','המלון פה.':'הַמָּלוֹן פה.',
 # (A1 and A2: talks-2.txt)
 'זה המספר החדש שלך?':'זה המספר החדש שֶׁלָּךְ?','להתקשר אלייך אחר כך?':'להתקשר אֵלַיִךְ אחר כך?','תראי, פרפר!':'תראי, פַּרְפַּר!','מה זה "פרפר"?':'מה זה פַּרְפַּר?','בטח: פרפר!':'בטח: פַּרְפַּר!','מעולה! עכשיו יש לך אלף שקלים!':'מעולה! עכשיו יש לָךְ אֶלֶף שקלים!','כן! יש לך מיליון!':'כן! יש לָךְ מיליון!','את רוצה את האלף או את המיליון?':'אַתְּ רוֹצָה את הָאֶלֶף או את המיליון?','מה שם המשפחה שלך?':'מה שם המשפחה שֶׁלָּךְ?','האות הראשונה היא ל׳.':'האות הראשונה היא לָמֶד.','מתי יום ההולדת שלך?':'מתי יום ההולדת שֶׁלָּךְ?','ושלך? ביוני?':'וְשֶׁלָּךְ? ביוני?','את אוהבת את הקיץ?':'אַתְּ אוהבת את הקיץ?','ואת? כמה פעמים בשבוע?':'וְאַתְּ? כמה פעמים בשבוע?','את תמיד נוסעת באוטובוס?':'אַתְּ תמיד נוסעת באוטובוס?','מה את עושה הערב?':'מה אַתְּ עושה הערב?','ואת רואה טלוויזיה?':'וְאַתְּ רואה טלוויזיה?','רוצה לאכול איתי ארוחת ערב?':'רוֹצָה לאכול איתי ארוחת ערב?','אני רוצה להכיר את סבתא שלך!':'אני רוֹצָה להכיר את סבתא שֶׁלָּךְ!','בואי בשבת, אני אציג אותך!':'בואי בשבת, אני אציג אוֹתָךְ!','את מכירה פה הרבה אנשים?':'אַתְּ מכירה פה הרבה אנשים?','לא, רק אותך!':'לא, רק אוֹתָךְ!','את מכירה אותם טוב?':'אַתְּ מכירה אותם טוב?','את נשואה?':'אַתְּ נשואה?','רוצה לרקוד?':'רוֹצָה לרקוד?','ארבעה עשר שקלים, ושקל אחד בשבילך!':'ארבעה עשר שקלים, ושקל אחד בִּשְׁבִילֵךְ!','את צריכה חופש!':'אַתְּ צריכה חופש!','את! אני מנקה את המטבח.':'אַתְּ! אני מנקה את המטבח.','את יכולה לטעום את המרק?':'אַתְּ יכולה לטעום את המרק?','את רעבה?':'אַתְּ רעבה?','רוצה עוד מנה?':'רוֹצָה עוד מנה?','שלום! משהו מתוק בשבילך?':'שלום! משהו מתוק בִּשְׁבִילֵךְ?','באיזה מקום מקס?':'באיזה מקום מַקְס?','קדימה, מקס! מהר!':'קדימה, מַקְס! מהר!','מקום ראשון! כל הכבוד, מקס!':'מקום ראשון! כל הכבוד, מַקְס!'}
if c=='he':SAY={**json.loads(subprocess.run(['node',os.path.join(HERE,'say-he.js')],capture_output=True).stdout),**SAY}   # (its scenes: say-he.js; the talks' own lines above come first)
if c=='he':
    sys.path.insert(0,os.path.join(HERE,'..'));import he_say;he_say.SAY={**he_say.SAY,**{t:t for _,t,_ in L},**SAY};SAY={t:he_say.say(t) for _,t,_ in L}   # (then to the right person: he_say.py)
RATES=['+0%' if c=='he' else '-8%','-4%','+0%']   # (B1 a little slow, B2 as people speak)
RATE={t:RATES[z] for _,t,z in L};L=[(w,t) for w,t,z in L]
VF=os.path.join(HERE,f'voice-{c}.json');OLD={} if '--all' in sys.argv or not os.path.exists(VF) else json.load(open(VF))
ALL=[t for _,t in L];L=[(w,t) for w,t in L if t not in OLD or not os.path.exists(os.path.join(ROOT,'audio-sent','t-'+c+'-'+key(t)+'.mp3'))]   # what is recorded stays as it is (--all: every text again)
sem=asyncio.Semaphore(5);R=24000
def f(who,t):return RAW+'/'+c+hashlib.md5((''.join(V[who])+RATE[t]+SAY.get(t,t)).encode()).hexdigest()[:10]
async def one(who,t):
  async with sem:
    p=f(who,t)
    if os.path.exists(p+'.json'):return
    for a in range(5):
      try:
        w=[];s=edge_tts.Communicate(SAY.get(t,t),V[who][0],rate=RATE[t],pitch=V[who][1],boundary='WordBoundary');b=b''
        async for x in s.stream():
            if x['type']=='audio':b+=x['data']
            elif x['type']=='WordBoundary':w.append([round(x['offset']/1e7,3),round((x['offset']+x['duration'])/1e7,3),re.sub('[\u0591-\u05c7]','',x['text'])])
        assert b and w
        if c=='he':w=[[x[0],x[1],o] for x,o in zip(w,he_say.own([x[2] for x in w],t))]
        open(p+'.mp3','wb').write(b);json.dump(w,open(p+'.json','w'),ensure_ascii=False);return
      except Exception as e:
        if a==4:print('FAIL',c,t,str(e)[:160])
        await asyncio.sleep(2)
async def main():await asyncio.gather(*[one(w,t) for w,t in L])
asyncio.run(main());out={}
def cut(x0):
    who,t=x0;p=f(who,t)
    if not os.path.exists(p+'.json'):return
    w=json.load(open(p+'.json'));x=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',p+'.mp3','-ac','1','-ar',str(R),'-f','s16le','-'],capture_output=True).stdout,np.int16).astype(np.float32)
    hop=R//50;rm=np.array([np.sqrt(np.mean(x[j:j+hop]**2)+1) for j in range(0,len(x)-hop,hop)])
    parts=[];pos=0;shift=0;nw=[]
    for a,(s,e,u) in enumerate(w):
        if a and s-w[a-1][1]>.5:
            f0=int(w[a-1][1]*50);f1=int(s*50);q=[k for k in range(f0,f1+4) if k<len(rm) and rm[k]<350]
            if q and q[-1]/50-q[0]/50>.34:c0=q[0]/50+.17;c1=q[-1]/50-.13;parts.append(x[int(pos*R):int(c0*R)]);pos=c1;shift+=c1-c0
        nw.append([round(s-shift,3),round(e-shift,3),u])
    loud=[k for k in range(len(rm)) if rm[k]>300];end=min(len(x)/R,(loud[-1]+1)/50+.12);parts.append(x[int(pos*R):int(end*R)]);y=np.concatenate(parts);y*=min(3,26000/np.abs(y).max());n=int(.02*R);y[-n:]*=np.linspace(1,0,n)
    o=os.path.join(ROOT,'audio-sent','t-'+c+'-'+key(t))
    subprocess.run(['ffmpeg','-v','error','-y','-f','s16le','-ar',str(R),'-ac','1','-i','-','-b:a','48k',o+'.mp3'],input=y.astype(np.int16).tobytes(),check=True)
    json.dump({'d':round(len(y)/R*1000),'w':[[round(a*1000),round(b*1000),u] for a,b,u in nw]},open(o+'.json','w'),ensure_ascii=False,separators=(',',':'))
    rm=np.array([np.sqrt(np.mean(y[j:j+hop]**2)+1) for j in range(0,len(y),hop)]);en=np.clip(rm/np.percentile(rm,95),0,1)**.7
    out[t]={'w':nw,'d':round(len(y)/R,3),'e':''.join(chr(48+int(v*40)) for v in en)}
from concurrent.futures import ThreadPoolExecutor
list(ThreadPoolExecutor(6).map(cut,L))
out={t:out.get(t) or OLD[t] for t in ALL if t in out or t in OLD}
json.dump(out,open(VF,'w'),ensure_ascii=False,indent=0,separators=(',',':'));print(c,len(L),len(out),round(sum(v['d'] for v in out.values()),1),'s')
