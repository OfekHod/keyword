# A quick look at a generated map: python tools/map/preview.py he out.svg (every country grey, labels on)
import json, os, re, sys
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(os.path.dirname(HERE))
c, out = sys.argv[1], sys.argv[2]
s = open(os.path.join(ROOT, 'map-%s.js' % c), encoding='utf-8').read()
m = json.loads(s[s.index('] = ') + 4:].rstrip().rstrip(';'))
b = ['<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 %d %d" width="%d" height="%d"><rect width="100%%" height="100%%" fill="#14283d"/>' % (m['w'], m['h'], m['w'], m['h'])]
b.append('<path d="%s" fill="none" stroke="#21486e" stroke-width="14" stroke-linejoin="round"/>' % m['coast'])
b.append("<path d=\"%s\" fill=\"#11151b\"/>" % m["coast"])
for i, x in enumerate(m['countries'] + m['steps'] + m.get('tenses', []) + m.get('games', [])):
    col = '#2b313b' if 't' in x else ['#c9a74a', '#4a8f5c', '#2b313b'][min(2, i % 3)]
    b.append('<path d="%s" fill="%s" stroke="#11151b" stroke-width="1.6"/>' % (x['d'], col))
for x in m['countries'] + m['steps'] + m.get('tenses', []) + m.get('games', []):
    name = x.get('t') or x.get('id')
    fs = max(7, min(14, x['r'] * 0.36))
    b.append('<text x="%d" y="%d" font-size="%.1f" text-anchor="middle" fill="#ccc" font-family="sans-serif">%s</text>' % (x['x'], x['y'], fs, name.replace('&', '&amp;')))
for k in m['conts']:
    b.append('<text x="%d" y="%d" font-size="20" text-anchor="middle" fill="#cfd8ff" font-weight="800" font-family="sans-serif">%s</text>' % (k['x'], k['y'] - 12, k['name'].upper().replace('&', '&amp;')))
x1, y1, x2, y2 = m.get('bridge', [0, 0, 0, 0]); b.append('<line x1="%d" y1="%d" x2="%d" y2="%d" stroke="#c9a74a" stroke-width="4" stroke-dasharray="8 6"/>' % (x1, y1, x2, y2))
b.append('<circle cx="%d" cy="%d" r="6" fill="red"/></svg>' % tuple(m['home']))
open(out, 'w', encoding='utf-8').write(''.join(b))
