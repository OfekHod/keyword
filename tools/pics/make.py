# Makes pics/*.webp (640x427, at most 60 KB each) and pics.js from the source pictures and their tags.
# usage: python tools/pics/make.py <folder with b01_….jpg and tags.json>
import sys, os, io, json
from PIL import Image
src = sys.argv[1]
here = os.path.dirname(os.path.abspath(__file__)); repo = os.path.dirname(os.path.dirname(here))
out = os.path.join(repo, 'pics'); os.makedirs(out, exist_ok=True)
tags = json.load(open(os.path.join(src, 'tags.json'), encoding='utf-8'))
CROP_TOP = {'b10_hotel_street_taxi': 70}   # its top shows the word HOTEL
W, H = 640, 427
for name in sorted(tags):
    im = Image.open(os.path.join(src, name + '.jpg')).convert('RGB')
    top = CROP_TOP.get(name, 0)
    if top:   # cut the top, then the sides evenly, back to 3:2
        im = im.crop((0, top, im.width, im.height))
        w = round(im.height * 1.5); x = (im.width - w) // 2
        im = im.crop((x, 0, x + w, im.height))
    im = im.resize((W, H), Image.LANCZOS)
    for q in range(90, 30, -4):
        b = io.BytesIO(); im.save(b, 'WEBP', quality=q, method=6)
        if b.tell() <= 60 * 1024: break
    open(os.path.join(out, name + '.webp'), 'wb').write(b.getvalue())
    print(name, q, b.tell())
lines = ',\n'.join("    { f: '%s', tags: %s }" % (n, json.dumps(tags[n])) for n in sorted(tags))
js = open(os.path.join(repo, 'pics.js'), encoding='utf-8').read() if os.path.exists(os.path.join(repo, 'pics.js')) else ''
a, b = '// <pics>', '// </pics>'
block = a + '\n  const KW_PICS = [\n' + lines + '\n  ];\n  ' + b
if a in js: js = js[:js.index(a)] + block + js[js.index(b) + len(b):]
else: js = block + '\n'
open(os.path.join(repo, 'pics.js'), 'w', encoding='utf-8', newline='\n').write(js)
