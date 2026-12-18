# Makes pics/s/<concept>.webp (512x341, at most 35 KB each) and the KW_SINGLES list in pics.js
# from the single-word pictures and their manifest.
# usage: python tools/pics/singles.py <folder with the pictures> [manifest, default <folder>/singles.json]
#        python tools/pics/singles.py --lazy <folder> [manifest, default <folder>/lazy.json]
#   --lazy: the looser pictures only the Lazy Lagoon uses: pics/s/l_<concept>.webp and the KW_LAZY_SINGLES list.
#        python tools/pics/singles.py --gram <folder> [manifest, default <folder>/gram.json]
#   --gram: the lagoon's grammar cards (persons, the timeline, piles for plurals): pics/g/<concept>.webp, no list (lazygram.js names them).
# "same_image_as": <other concept> reuses that concept's picture.
# The manifest: {"coffee": {"en": ["coffee"], "kind": "thing", "step": 2, "file": "S_coffee.jpg"}, ...}
# "file" is optional: else <concept>.jpg/.png/.webp is used, or S_<concept> / D_<concept> (in that order).
# A concept without a picture is left out (and said so).
import sys, os, io, json
from PIL import Image
args = sys.argv[1:]
lazy = args[:1] == ['--lazy']
gram = args[:1] == ['--gram']
if lazy or gram: args = args[1:]
src = args[0]
man = args[1] if len(args) > 1 else os.path.join(src, 'gram.json' if gram else 'lazy.json' if lazy else 'singles.json')
here = os.path.dirname(os.path.abspath(__file__)); repo = os.path.dirname(os.path.dirname(here))
out = os.path.join(repo, 'pics', 'g' if gram else 's'); os.makedirs(out, exist_ok=True)
data = json.load(open(man, encoding='utf-8'))
W, H = 768, 512
def find(c, e):
    if e.get('same_image_as'): c = e['same_image_as']
    names = [e['file']] if e.get('file') else [p + c + x for p in ('', 'S_', 'D_') for x in ('.jpg', '.png', '.webp', '.jpeg')]
    for n in names:
        if os.path.exists(os.path.join(src, n)): return os.path.join(src, n)
    return None
done = []
for c in sorted(data):
    e = data[c]; f = find(c, e)
    if not f: print('no picture:', c); continue
    im = Image.open(f).convert('RGB')
    w = min(im.width, round(im.height * 1.5)); h = min(im.height, round(w / 1.5))   # the middle of it, at 3:2
    x, y = (im.width - w) // 2, (im.height - h) // 2
    im = im.crop((x, y, x + w, y + h)).resize((W, H), Image.LANCZOS)
    for q in range(86, 20, -4):
        b = io.BytesIO(); im.save(b, 'WEBP', quality=q, method=6)
        if b.tell() <= 60 * 1024: break
    name = ('l_' if lazy else '') + c.replace(' ', '_')
    open(os.path.join(out, name + '.webp'), 'wb').write(b.getvalue())
    print(name, q, b.tell())
    kind = 'action' if e.get('kind') in ('action', 'verb', 'doing') else 'thing'
    en = e.get('en') or [c]
    if isinstance(en, str): en = [en]
    if gram: done.append(name); continue
    done.append("    { f: %s, en: %s, kind: '%s'%s }" % (json.dumps(name), json.dumps(en, ensure_ascii=False), kind, ", step: %d" % e['step'] if isinstance(e.get('step'), int) else ''))
if gram:
    print(len(done), 'grammar pictures in pics/g'); sys.exit(0)
p = os.path.join(repo, 'pics.js')
js = open(p, encoding='utf-8').read()
a, z = ('// <lazysingles>', '// </lazysingles>') if lazy else ('// <singles>', '// </singles>')
block = a + '\n  const ' + ('KW_LAZY_SINGLES' if lazy else 'KW_SINGLES') + ' = [\n' + ',\n'.join(done) + '\n  ];\n  ' + z
js = js[:js.index(a)] + block + js[js.index(z) + len(z):]
open(p, 'w', encoding='utf-8', newline='\n').write(js)
print(len(done), 'single pictures')
