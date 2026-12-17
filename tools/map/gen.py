# KeyWord: the world map of each course (map-<course>.js in the repo root).
# Countries are the word topics of the course, sized by their words; continents are families of topics.
# Basics (numbers, pronouns, little words ...) is home, in the middle; the other continents lie around it,
# further out the harder their words. "First steps" is a chain of small countries along a coast next to home:
# one per beginner step, then the A1 and A2 warm-ups.
# Borders: a noise-warped, weighted Voronoi split of noisy land blobs, traced to smooth SVG paths.
# Arcade Isles: the mini-games (games/<key>.js), a small island group near home, one islet per game.
# The same words give the same world (fixed seeds).
#
#   node tools/map/dump.js      (the words as the game sees them -> tools/map/words.json)
#   python tools/map/gen.py     (-> map-de.js, map-he.js ...; add a course code to make only that one)
import json, math, os, re, sys, zlib
import numpy as np
from scipy import ndimage
from scipy.cluster.vq import kmeans2

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
S = 3                   # px per grid cell
LAND_PER_WORD = 13.0    # grid cells of land per word
LEVEL_FAR = 34.0        # grid cells further from home per level of difficulty

CONTS = ['Basics', 'People', 'Food & home', 'Out & about', 'Life & society', 'Doing & describing', 'Grammar', 'Arcade Isles']
# Grammar: one country per tense of the tense rounds (present nearest home), sized as if it held this many words
TENSES = [('tense:0', 60, 1.0), ('tense:1', 66, 2.0), ('tense:2', 66, 2.5)]
NO_GRAMMAR = {'en', 'eh'}   # courses without tense rounds: no Grammar continent (the English courses)
# Arcade Isles: one islet per mini-game, sized as if it held this many words, close to home at one of these angles
GAMES = [('game:memory', 42), ('game:crush', 42), ('game:lazy', 42), ('game:lineup', 42), ('game:shop', 42)]
ARCADE_ANGLES = [118, 105, 128, 140, 95]   # tried in turn: the first where its islets are not squeezed and no name lies over them (or the least bad)
ANGLE = {'People': 205, 'Food & home': 335, 'Out & about': 150, 'Life & society': 28, 'Doing & describing': 88}   # degrees, 0 = east, 90 = south
# A topic's family: the first rule that matches its name (A2 topics of German without their "A2 · ")
RULES = [
    ('Doing & describing', r'verb|\bactions|doing things|being & changing|thinking & talking|talking & thinking|want, may|daily routine|describing things|more describing|adjective|adverb'),
    ('People', r'people|family|relatives|body|health|feeling|character|clothes|personal details'),
    ('Food & home', r'food|drink|fruit|kitchen|eating|^home|furniture|things at home|around the house|in a building'),
    ('Out & about', r'city|place|transport|travel|traffic|shopping|weather|nature|animal|countr|direction|station|hotel'),
    ('Life & society', r'school|work|study|free time|hobb|sport|media|tech|culture|society|jewish|phone|forms|ideas|plans|learning'),
    ('Basics', r'number|pronoun|question|little words|phrase|greeting|colour|^time|days|months|when|who & how|linking|function|preposition|conjunction|quantit'),
]
def family(topic):
    t = re.sub(r'^a2 · ', '', topic.lower())
    for name, rx in RULES:
        if re.search(rx, t): return name
    print('  no family for', repr(topic), '-> Basics')
    return 'Basics'

class NoLand(Exception): pass

def make(course, words, steps, attempt=0, arcade=ARCADE_ANGLES[0]):
    seed = zlib.crc32(course.encode()) % 10000 + attempt * 7919   # another try if a country came out empty
    # topics: words and average level
    T = {}
    for w in words:
        if not w['topic']: continue
        x = T.setdefault(w['topic'], [0, 0.0]); x[0] += 1; x[1] += w['lvl']
    T = {k: (v[0], v[1] / v[0]) for k, v in T.items()}
    fam = {c: [] for c in CONTS}
    for t in T: fam[family(t)].append(t)
    if course not in NO_GRAMMAR:
        for t, n, l in TENSES: T[t] = (n, l); fam['Grammar'].append(t)
    for t, n in GAMES: T[t] = (n, 0.0); fam['Arcade Isles'].append(t)
    conts = [c for c in CONTS if fam[c]]
    cw = {c: sum(T[t][0] for t in fam[c]) for c in conts}
    clvl = {c: sum(T[t][0] * T[t][1] for t in fam[c]) / cw[c] for c in conts}
    rad = {c: math.sqrt(cw[c] * LAND_PER_WORD / math.pi) * 1.18 for c in conts}
    # where the continents go (grid cells, home at 0,0)
    pos = {'Basics': np.array([0.0, 0.0])}
    rB = rad['Basics']
    # First steps: an arc of land along home's north coast
    nst = len(steps)
    hw = 8.5                                  # half its width
    seg = 15.0                                # length per country
    ra = rB * 1.30 + 14
    span = nst * seg / ra
    a0 = math.radians(270) - span / 2
    arc = np.array([[ra * math.cos(a0 + span * i / 200), ra * math.sin(a0 + span * i / 200)] for i in range(201)])
    others = [c for c in conts if c != 'Basics']
    lo = min(clvl[c] for c in others if c not in ('Grammar', 'Arcade Isles')) if others else 0
    for c in others:
        if c in ('Grammar', 'Arcade Isles'): continue
        a = math.radians(ANGLE[c])
        dist = rB + rad[c] + 26 + (clvl[c] - lo) * LEVEL_FAR
        pos[c] = np.array([math.cos(a), math.sin(a)]) * dist
    # Grammar: just beyond Doing & describing, a little to the east of it (a bridge joins them)
    if 'Grammar' in conts:
        dv = pos['Doing & describing']; u = dv / (np.hypot(*dv) or 1); r35 = math.radians(-40)
        u = np.array([u[0] * math.cos(r35) - u[1] * math.sin(r35), u[0] * math.sin(r35) + u[1] * math.cos(r35)])
        pos['Grammar'] = dv + u * (rad['Doing & describing'] + rad['Grammar'] + 64)
    # Arcade Isles: just off home's coast (easy to reach), pushed clear of the rest below
    a = math.radians(arcade)
    pos['Arcade Isles'] = np.array([math.cos(a), math.sin(a)]) * (rB + rad['Arcade Isles'] + 20)
    # push apart what overlaps (home and the arc stay put)
    obst = [(arc[i], hw + 10) for i in range(0, 201, 8)]
    for it in range(400):
        moved = False
        for i, a in enumerate(others):
            for b in ['Basics'] + others:
                if a == b: continue
                d = pos[a] - pos[b]; L = np.hypot(*d) or 1e-6; need = rad[a] + rad[b] + 30
                if L < need:
                    push = d / L * (need - L) * (0.5 if b != 'Basics' else 1.0)
                    pos[a] = pos[a] + push; moved = True
            for p, r in obst:
                d = pos[a] - p; L = np.hypot(*d) or 1e-6; need = rad[a] * 1.15 + r + 14
                if L < need: pos[a] = pos[a] + d / L * (need - L); moved = True
        if not moved: break
    # the canvas around it all
    pad = 30
    xs = [pos[c][0] - rad[c] * 1.3 for c in conts] + [pos[c][0] + rad[c] * 1.3 for c in conts] + list(arc[:, 0] - hw * 2) + list(arc[:, 0] + hw * 2)
    ys = [pos[c][1] - rad[c] * 1.3 for c in conts] + [pos[c][1] + rad[c] * 1.3 for c in conts] + list(arc[:, 1] - hw * 2) + list(arc[:, 1] + hw * 2)
    ox, oy = min(xs) - pad, min(ys) - pad
    GW, GH = int(max(xs) - ox + pad), int(max(ys) - oy + pad)
    for c in conts: pos[c] = pos[c] - [ox, oy]
    arc = arc - [ox, oy]
    yy, xx = np.mgrid[0:GH, 0:GW].astype(float)

    def noise(scale, octs, sd):
        r = np.random.default_rng(seed * 100 + sd)
        out = np.zeros((GH, GW)); amp = 1.0; tot = 0
        for o in range(octs):
            n = max(2, int(scale * 2 ** o))
            g = r.random((n + 3, n + 3))
            z = ndimage.zoom(g, ((GH + 40) / (n + 3), (GW + 40) / (n + 3)), order=3)[20:20 + GH, 20:20 + GW]
            out += z * amp; tot += amp; amp *= 0.5
        return out / tot
    # land: each continent a noisy blob sized by its words, straits of sea between them
    wsc = 75 * math.sqrt(GW * GH / (300 * 400)) ** 0.5
    wx = (noise(3, 5, 11) - 0.5) * wsc; wy = (noise(3, 5, 12) - 0.5) * wsc
    d = [np.hypot(xx + wx - pos[c][0], yy + wy - pos[c][1]) / rad[c] for c in conts]
    # the arc: distance to its middle line (warped far less, so it stays a chain), and where along it
    sx, sy = xx + wx * 0.25, yy + wy * 0.25
    best = np.full((GH, GW), 1e9); tpar = np.zeros((GH, GW))
    for i in range(len(arc)):
        dd = np.hypot(sx - arc[i, 0], sy - arc[i, 1])
        m = dd < best; best[m] = dd[m]; tpar[m] = i / (len(arc) - 1)
    d.append(best / hw)
    d = np.array(d)
    near = d.argmin(0); srt = np.sort(d, 0)
    coastn = (noise(7, 5, 13) - 0.5) * 0.95
    coastn = np.where(near == len(conts), coastn * 0.35, coastn)
    land = (srt[0] + coastn < 1.0) & (srt[1] - srt[0] > 0.16)
    land[:4] = land[-4:] = False; land[:, :4] = land[:, -4:] = False
    lab, n = ndimage.label(land)
    sz = ndimage.sum(land, lab, range(1, n + 1))
    for i, s in enumerate(sz):
        if s < 40: land[lab == i + 1] = False
    land = ndimage.binary_fill_holes(land)
    near = d.argmin(0)

    country = np.full((GH, GW), -1)
    info = []
    home = pos['Basics']
    bx = (noise(5, 5, 21) - 0.5) * 40 + (noise(14, 3, 23) - 0.5) * 10; by = (noise(5, 5, 22) - 0.5) * 40 + (noise(14, 3, 24) - 0.5) * 10
    for ci, name in enumerate(conts):
        tl = fam[name]
        m = land & (near == ci)
        P = np.argwhere(m).astype(float)
        k = len(tl)
        cx, cy = pos[name]
        if k == 1:
            a = np.zeros(len(P), int); topic_of_cell = {0: tl[0]}
        else:
            rng = np.random.default_rng(seed + ci + 3)
            cent, _ = kmeans2(P, k, seed=rng, minit='++', iter=30)
            # easiest topics on the cells nearest home (in home itself: in its middle)
            ref = (cx, cy) if name == 'Basics' else (home[0], home[1])
            order_cells = np.argsort(np.hypot(cent[:, 1] - ref[0], cent[:, 0] - ref[1]))
            order_topics = sorted(tl, key=lambda t: (T[t][1], t))
            topic_of_cell = {int(c): t for c, t in zip(order_cells, order_topics)}
            tgt = np.array([T[topic_of_cell[j]][0] for j in range(k)], float); tgt = tgt / tgt.sum() * len(P)
            wgt = np.zeros(k)
            Py, Px = P[:, 0].astype(int), P[:, 1].astype(int)
            Y = P[:, 0] + by[Py, Px]; X = P[:, 1] + bx[Py, Px]
            for it in range(80):
                dd = (Y[None] - cent[:, 0:1]) ** 2 + (X[None] - cent[:, 1:2]) ** 2 - wgt[:, None]
                a = dd.argmin(0)
                area = np.bincount(a, minlength=k)
                wgt += 0.6 * (tgt - area)
                for j in range(k):   # seeds drift to the middle of their cells
                    if area[j]: cent[j] = 0.8 * cent[j] + 0.2 * P[a == j].mean(0)
        Py, Px = P[:, 0].astype(int), P[:, 1].astype(int)
        base = len(info)
        for j in range(k):
            sel = a == j
            country[Py[sel], Px[sel]] = base + j
            info.append({'t': topic_of_cell[j], 'k': ci})
    # First steps: equal stretches of the arc
    ns = len(info)
    m = land & (near == len(conts))
    Py, Px = np.nonzero(m)
    part = np.minimum((tpar[Py, Px] * nst).astype(int), nst - 1)
    for j in range(nst):
        country[Py[part == j], Px[part == j]] = ns + j
        info.append({'id': steps[j], 'k': len(conts)})
    # one piece each: stray bits join the neighbour they touch most (or go, if they touch none)
    for _ in range(5):
        for i in range(len(info)):
            mm = country == i
            l, k = ndimage.label(mm)
            if k <= 1: continue
            s2 = ndimage.sum(mm, l, range(1, k + 1)); keep = 1 + int(np.argmax(s2))
            for j in range(1, k + 1):
                if j == keep: continue
                part_ = l == j
                ring = ndimage.binary_dilation(part_) & ~part_ & (country >= 0) & (country != i)
                if ring.any(): country[part_] = np.bincount(country[ring]).argmax()
                else: country[part_] = -1; land[part_] = False
    # Arcade Isles: a channel of sea between its countries, so each game is an islet of its own
    ai = conts.index('Arcade Isles')
    gid = [i for i, c in enumerate(info) if c['k'] == ai]
    masks = {i: country == i for i in gid}
    for i in gid:
        o = np.zeros_like(land)
        for j in gid:
            if j != i: o |= masks[j]
        cut = masks[i] & ndimage.binary_dilation(o, iterations=4)
        country[cut] = -1; land[cut] = False
        l, k = ndimage.label(country == i)   # only its biggest piece stays
        if k > 1:
            s2 = ndimage.sum(country == i, l, range(1, k + 1)); keep = 1 + int(np.argmax(s2))
            drop = (l > 0) & (l != keep); country[drop] = -1; land[drop] = False
    # the bridge: the shortest way over the sea from Doing & describing to Grammar
    bridge = None   # none without a Grammar continent
    if 'Grammar' in conts:
        gi, di = conts.index('Grammar'), conts.index('Doing & describing')
        mD = np.isin(country, [i for i, c in enumerate(info) if c['k'] == di]); mG = np.isin(country, [i for i, c in enumerate(info) if c['k'] == gi])
        dist, ind = ndimage.distance_transform_edt(~mD, return_indices=True)
        gy, gx = np.nonzero(mG); j = int(np.argmin(dist[gy, gx])); y2, x2 = gy[j], gx[j]; y1, x1 = ind[0][y2, x2], ind[1][y2, x2]
        bridge = [int(x1 * S + 1.5), int(y1 * S + 1.5), int(x2 * S + 1.5), int(y2 * S + 1.5)]
    out_c, out_s, out_t, out_g = [], [], [], []
    for i, c in enumerate(info):
        mm = country == i
        if not mm.any(): raise NoLand('%s: no land for %s' % (course, c))
        dist = ndimage.distance_transform_edt(np.pad(mm, 1))[1:-1, 1:-1]
        y, x = np.unravel_index(np.argmax(dist), dist.shape)
        rec = {'d': path(mm), 'x': round(x * S + 1.5), 'y': round(y * S + 1.5), 'r': round(float(dist.max() * S))}
        if 't' in c and c['t'].startswith('tense:'):
            out_t.append(dict({'id': c['t']}, **rec))
        elif 't' in c and c['t'].startswith('game:'):
            out_g.append(dict({'id': c['t'][5:]}, **rec))
        elif 't' in c:
            rec = dict({'t': c['t'], 'k': c['k'], 'n': T[c['t']][0], 'l': round(T[c['t']][1], 2)}, **rec)
            out_c.append(rec)
        else:
            out_s.append(dict({'id': c['id']}, **rec))
    K = []
    for ci, name in enumerate(conts + ['First steps']):
        mm = np.isin(country, [i for i, c in enumerate(info) if c['k'] == ci])
        ys_, xs_ = np.nonzero(mm)
        K.append({'name': name, 'x': round(float(xs_.mean() * S)), 'y': round(float(ys_.min() * S)), 'cy': round(float(ys_.mean() * S)), 'b': round(float(ys_.max() * S))})
    hx, hy = K[0]['x'], K[0]['cy']
    # how much the continents' names (as map.js draws them, zoomed out) lie over the Arcade Isles, or its name over other land
    ai_m = np.isin(country, gid); other = (country >= 0) & ~ai_m; clash = 0
    for ci, k in enumerate(K):
        y = (k['b'] + 26) if ci == 0 else (k['y'] - 12); hw2 = len(k['name']) * 10
        x0, x1, y0, y1 = int((k['x'] - hw2) / S), int((k['x'] + hw2) / S) + 1, int((y - 24) / S), int((y + 6) / S) + 1
        x0, y0 = max(0, x0), max(0, y0)
        clash += int((other if ci == ai else ai_m)[y0:y1, x0:x1].sum())
    room = ai_m.sum() / (cw['Arcade Isles'] * LAND_PER_WORD)   # and islets squeezed small count as bad too
    clash += int(max(0.0, 0.7 - room) * 2000)
    return {'_clash': clash, 'w': GW * S, 'h': GH * S, 'home': [hx, hy], 'coast': path(country >= 0), 'conts': K, 'countries': out_c, 'steps': out_s, 'tenses': out_t, 'games': out_g, 'bridge': bridge}

# ---- tracing a mask to a smooth path
def trace(mask):
    m = np.pad(mask, 1); nxt = {}
    ys, xs = np.nonzero(m)
    for y, x in zip(ys, xs):
        if not m[y - 1, x]: nxt.setdefault((x, y), []).append((x + 1, y))
        if not m[y, x + 1]: nxt.setdefault((x + 1, y), []).append((x + 1, y + 1))
        if not m[y + 1, x]: nxt.setdefault((x + 1, y + 1), []).append((x, y + 1))
        if not m[y, x - 1]: nxt.setdefault((x, y + 1), []).append((x, y))
    loops = []
    while nxt:
        start = next(iter(nxt)); cur = start; loop = [start]
        while True:
            outs = nxt.get(cur)
            if not outs: break
            n2 = outs.pop()
            if not outs: del nxt[cur]
            cur = n2
            if cur == start: break
            loop.append(cur)
        if len(loop) > 3: loops.append([(x - 1.0, y - 1.0) for x, y in loop])
    return loops
def simplify(p):
    out = []
    for i in range(len(p)):
        a, b, c = p[i - 1], p[i], p[(i + 1) % len(p)]
        if (b[0] - a[0]) * (c[1] - b[1]) - (b[1] - a[1]) * (c[0] - b[0]) != 0: out.append(b)
    return out or p
def chaikin(p, it=3):
    for _ in range(it):
        q = []
        for i in range(len(p)):
            a, b = p[i], p[(i + 1) % len(p)]
            q += [(0.75 * a[0] + 0.25 * b[0], 0.75 * a[1] + 0.25 * b[1]), (0.25 * a[0] + 0.75 * b[0], 0.25 * a[1] + 0.75 * b[1])]
        p = q
    return p
def rdp(p, eps):
    if len(p) < 3: return p
    a, b = np.array(p[0]), np.array(p[-1]); ab = b - a; L = np.hypot(*ab) or 1e-9
    P = np.array(p[1:-1])
    dd = np.abs(ab[0] * (a[1] - P[:, 1]) - ab[1] * (a[0] - P[:, 0])) / L
    i = int(np.argmax(dd)) + 1
    if dd[i - 1] > eps: return rdp(p[:i + 1], eps)[:-1] + rdp(p[i:], eps)
    return [p[0], p[-1]]
def path(mask, eps=0.8):
    ds = []
    for loop in trace(mask):
        # the steps of the grid smoothed away (the same along both sides of a border), then fewer points
        q = np.array(loop)
        for _ in range(3): q = (np.roll(q, 1, 0) + 2 * q + np.roll(q, -1, 0)) / 4
        p = [(x * S, y * S) for x, y in q]
        h2 = len(p) // 2
        p = rdp(p[:h2 + 1], eps)[:-1] + rdp(p[h2:] + [p[0]], eps)[:-1]
        if len(p) < 3: continue
        # relative moves, whole pixels: short to send
        pts = [(int(round(x)), int(round(y))) for x, y in p]
        s = 'M%d %d' % pts[0]; px, py = pts[0]
        for x, y in pts[1:]:
            if (x, y) == (px, py): continue
            s += 'l%d %d' % (x - px, y - py); px, py = x, y
        ds.append(s + 'z')
    return ''.join(ds).replace(' -', '-')

if __name__ == '__main__':
    src = json.load(open(os.path.join(HERE, 'words.json'), encoding='utf-8'))
    only = sys.argv[1:] or list(src['words'])
    for c in only:
        best = None
        for ang in ARCADE_ANGLES:
            for attempt in range(6):
                try: m = make(c, src['words'][c], src['steps'][c], attempt, ang); break
                except NoLand as e: print('  ' + str(e) + ', trying again')
            if best is None or m['_clash'] < best['_clash']: best = m
            if m['_clash'] == 0: break
        m = best
        print('  Arcade Isles: %d cells under names' % m.pop('_clash'))
        topics = set(w['topic'] for w in src['words'][c] if w['topic'])
        have = set(x['t'] for x in m['countries'])
        assert len(m['tenses']) == (0 if c in NO_GRAMMAR else 3), c
        assert len(m['games']) == len(GAMES), c
        assert topics == have, (c, topics ^ have)
        js = '// KeyWord: the world map of this course (made by tools/map/gen.py; do not edit by hand)\n(self.KW_MAP = self.KW_MAP || {})[%s] = %s;\n' % (json.dumps(c), json.dumps(m, ensure_ascii=False, separators=(',', ':')))
        open(os.path.join(ROOT, 'map-%s.js' % c), 'w', encoding='utf-8', newline='\n').write(js)
        print(c, '%dx%d' % (m['w'], m['h']), len(m['countries']), 'countries', len(m['steps']), 'steps', '%d KB' % (len(js.encode()) // 1024))
