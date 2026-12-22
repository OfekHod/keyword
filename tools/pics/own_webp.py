# own.js's PNGs -> pics/o/*.webp (768x512; a face, <name>-f, 256x256), only those ownpics.js uses. usage: python3 tools/pics/own_webp.py <png folder>   (from the repo root)
import json, os, re, subprocess, sys
from concurrent.futures import ProcessPoolExecutor
from PIL import Image
src, out = sys.argv[1], 'pics/o'
def one(n):
    st = n.startswith('start_')   # (the first start's: pics/start, see-through where they stand in the scene)
    im = Image.open(os.path.join(src, n + '.png')).convert('RGBA' if st and n != 'start_back' else 'RGB')
    if st: im.save('pics/start/' + n[6:] + '.webp', quality=84, method=6); return os.path.getsize('pics/start/' + n[6:] + '.webp')
    if re.match(r'(b\d+|bus|kaffee|finger|[a-z]{2}-.+)-(\d+|q)$', n): im.save('pics/st/' + n + '.webp', quality=80, method=6); return os.path.getsize('pics/st/' + n + '.webp')   # (a story's scene: storypics.js)
    if n.startswith('re_'): im.save('pics/s/' + n[3:] + '.webp', quality=84, method=6); return os.path.getsize('pics/s/' + n[3:] + '.webp')   # (an older picture drawn anew)
    if n.endswith('-f'): im = im.resize((256, 256), Image.LANCZOS)
    im.save(os.path.join(out, n + '.webp'), quality=84, method=6)
    return os.path.getsize(os.path.join(out, n + '.webp'))
if __name__ == '__main__':
    os.makedirs(out, exist_ok=True); os.makedirs('pics/start', exist_ok=True); os.makedirs('pics/st', exist_ok=True)
    names = json.loads(subprocess.check_output(['node', '-e', "const O=require('./ownpics.js'),s=new Set();O.names.forEach(n=>[O.src(n),O.face(n)].forEach(f=>f.startsWith('pics/o/')&&s.add(f.slice(7,-5))));console.log(JSON.stringify([...s]))"]))
    names = [n for n in names + ['start_back', 'start_0', 'start_1', 'start_2'] + [f[:-4] for f in sorted(os.listdir(src)) if f.startswith('re_') or re.match(r'(b\d+|bus|kaffee|finger|[a-z]{2}-.+)-(\d+|q)\.png$', f)] if os.path.exists(os.path.join(src, n + '.png'))]   # (only what was drawn anew)
    with ProcessPoolExecutor() as ex: z = list(ex.map(one, names))
    print(len(names), 'files', sum(z) // 1024, 'KB, largest', max(z) // 1024, 'KB')
