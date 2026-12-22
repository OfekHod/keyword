# A sheet of finished station pictures to look over: python tools/stations/look.py out.jpg <station ...>
import glob, os, sys
from PIL import Image, ImageDraw
P = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'pics', 'st')
fs = [f for s in sys.argv[2:] for f in sorted(glob.glob(os.path.join(P, 's-' + s + '-*.webp'))) if os.path.basename(f)[2 + len(s) + 1:-5].lstrip('s').isdigit() or f.endswith('-q.webp')]
c, w, h = 7, 280, 200; im = Image.new('RGB', (c * w, h * -(-len(fs) // c)), 'white'); d = ImageDraw.Draw(im)
for i, f in enumerate(fs):
    im.paste(Image.open(f).convert('RGB').resize((w - 4, 184)), (i % c * w, i // c * h)); d.text((i % c * w + 4, i // c * h + 186), os.path.basename(f)[2:-5], fill='black')
im.save(sys.argv[1], quality=80); print(len(fs))
