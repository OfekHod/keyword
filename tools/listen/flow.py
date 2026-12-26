# python3 tools/listen/flow.py: does the talking flow? For every story: letters a second (the game's sentence cards: German 10, Spanish 11,
# Hebrew 8), and the silences inside its spoken lines (more than .4 s: a stop the owner does not want). Exit 1 when one is over .6 s
import json,glob,os,re,sys
H=os.path.dirname(os.path.abspath(__file__));bad=0
for f in sorted(glob.glob(H+'/out/*/voice.json')+[H+'/'+d+'/voice.json' for d in ('tom','pendiente','twins')]):
  j=json.load(open(f));j=j.get('voice',j);E=[ord(c)-48 for c in j['env']];K=j['beat'];g=[];n=0;d=0
  def h(t):
    for a,b in zip(K,K[1:]):
      if t<=b[0]:return a[1]+(t-a[0])/(b[0]-a[0])*(b[1]-a[1])
    return t-K[-1][0]+K[-1][1]
  for l in j['lines']:
    a,b=h(l['a']),h(l['b']);r=0;n+=len(re.sub(r'\W','',re.sub('[\u0591-\u05c7]','',l['t'])));d+=b-a
    for x in E[int(a*50):int(b*50)]+[9]:
      if x<=3:r+=1
      else:
        if r>=7:g.append((r/50,l['id']))
        r=0
  g.sort();m=g[-1] if g else (0,'');bad+=m[0]>.6
  print(f"{f.split('/')[-2]:14} {n/d:4.1f} letters/s  stops over .4 s: {sum(x[0]>.4 for x in g)}  longest {m[0]:.2f} ({m[1]})")
sys.exit(1 if bad else 0)
