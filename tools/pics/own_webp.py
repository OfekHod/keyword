# own.js's PNGs -> pics/o/*.webp (768x512; a face, <name>-f, 256x256), only those ownpics.js uses. usage: python3 tools/pics/own_webp.py <png folder>   (from the repo root)
import json, os, subprocess, sys
from concurrent.futures import ProcessPoolExecutor
from PIL import Image
src, out = sys.argv[1], 'pics/o'
def one(n):
    im = Image.open(os.path.join(src, n + '.png')).convert('RGB')
    if n.endswith('-f'): im = im.resize((256, 256), Image.LANCZOS)
    im.save(os.path.join(out, n + '.webp'), quality=84, method=6)
    return os.path.getsize(os.path.join(out, n + '.webp'))
if __name__ == '__main__':
    os.makedirs(out, exist_ok=True)
    names = json.loads(subprocess.check_output(['node', '-e', "const O=require('./ownpics.js'),s=new Set();O.names.forEach(n=>[O.src(n),O.face(n)].forEach(f=>s.add(f.slice(7,-5))));console.log(JSON.stringify([...s]))"]))
    with ProcessPoolExecutor() as ex: z = list(ex.map(one, names))
    print(len(names), 'files', sum(z) // 1024, 'KB, largest', max(z) // 1024, 'KB')
