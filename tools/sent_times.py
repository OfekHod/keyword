# Word timings of the recorded sentences (audio-sent/), for the ordering cards: python tools/sent_times.py de [limit] [--audio DIR]
# (another course: python tools/sent_times.py <c> <texts.json> [--audio DIR])
# The recordings themselves stay as they are. For each sentence the same voice is asked again (edge-tts, with its word
# boundaries); that fresh copy is lined up with the game's recording sound by sound (log-mel frames, dynamic time warping),
# which carries the words' times over to the recording. A cut between two words goes to the quietest moment nearby.
# Writes audio-sent/<c>-<fnv1a>.json (German: no prefix) next to the mp3: {"d": length ms, "w": [[start ms, end ms, "word"], ...]}.
# A sentence whose recording does not line up with the fresh copy gets no file (its ordering card says the words one by one).
# Files that exist are kept. --audio: the folder holding the mp3s (default: this repo's audio-sent/).
import asyncio, json, os, subprocess, sys
import numpy as np
import edge_tts

REPO = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
args = sys.argv[1:]
AUD = os.path.join(REPO, 'audio-sent')
if '--audio' in args: i = args.index('--audio'); AUD = args[i + 1]; del args[i:i + 2]
C = args[0]
LIMIT = int(args[1]) if len(args) > 1 and C == 'de' else 0
OUT = os.path.join(REPO, 'audio-sent')
VOICE = {'de': 'de-DE-KatjaNeural', 'he': 'he-IL-HilaNeural', 'es': 'es-ES-ElviraNeural', 'el': 'el-GR-AthinaNeural', 'ru': 'ru-RU-SvetlanaNeural',
         'pl': 'pl-PL-ZofiaNeural', 'en': 'en-US-AriaNeural'}[C]
RATE, HOP, WIN = 24000, 240, 600   # 10 ms frames
MAX_COST = 0.16                     # a worse match: no timings

NODE = r"""
global.self = global;
['words.js', 'a1.js', 'a2.js', 'sentences.js'].forEach(function (f) { require('./' + f); });
process.stdout.write(JSON.stringify((self.SENTENCES || []).map(function (t) { return t[0]; })));
"""

def key(t):
    h = 0x811c9dc5
    for ch in t:
        for unit in ([ord(ch)] if ord(ch) < 0x10000 else [0xD800 + ((ord(ch) - 0x10000) >> 10), 0xDC00 + ((ord(ch) - 0x10000) & 0x3FF)]):
            h ^= unit; h = (h * 0x01000193) & 0xFFFFFFFF
    return '%08x' % h

def pcm(data=None, path=None):
    cmd = ['ffmpeg', '-hide_banner', '-loglevel', 'error', '-i', path or 'pipe:0', '-f', 's16le', '-ac', '1', '-ar', str(RATE), 'pipe:1']
    r = subprocess.run(cmd, input=data, capture_output=True)
    return np.frombuffer(r.stdout, dtype=np.int16).astype(np.float32) / 32768.0

def mel_fb(n_mels=40, n_fft=1024, fmin=60, fmax=8000):
    m, im = lambda f: 2595 * np.log10(1 + f / 700), lambda v: 700 * (10 ** (v / 2595) - 1)
    bins = np.floor((n_fft + 1) * im(np.linspace(m(fmin), m(fmax), n_mels + 2)) / RATE).astype(int)
    fb = np.zeros((n_mels, n_fft // 2 + 1))
    for i in range(n_mels):
        a, b, c = bins[i], bins[i + 1], bins[i + 2]
        for k in range(a, b): fb[i, k] = (k - a) / max(1, b - a)
        for k in range(b, c): fb[i, k] = (c - k) / max(1, c - b)
    return fb
FB = mel_fb()

def feats(x):
    n = 1 + max(0, (len(x) - WIN) // HOP)
    fr = np.pad(x, (0, WIN))[np.arange(WIN)[None, :] + HOP * np.arange(n)[:, None]] * np.hanning(WIN)
    lm = np.log(np.abs(np.fft.rfft(fr, 1024)) ** 2 @ FB.T + 1e-8)
    return lm, np.log((fr ** 2).sum(1) + 1e-8)

def dtw(A, B):
    A = A - A.mean(0); B = B - B.mean(0)
    A /= np.linalg.norm(A, axis=1, keepdims=True) + 1e-9; B /= np.linalg.norm(B, axis=1, keepdims=True) + 1e-9
    D = 1 - A @ B.T
    n, m = D.shape
    Cm = np.full((n + 1, m + 1), np.inf); Cm[0, 0] = 0
    for i in range(1, n + 1):
        row, di, prev = D[i - 1] + np.minimum(Cm[i - 1, :-1], Cm[i - 1, 1:]), D[i - 1], np.inf
        out = Cm[i]
        for j in range(m):
            h = prev + di[j]
            prev = row[j] if row[j] < h else h
            out[j + 1] = prev
    i, j, path = n, m, [(n - 1, m - 1)]
    while i > 1 or j > 1:
        _, i, j = min((Cm[i - 1, j - 1], i - 1, j - 1), (Cm[i - 1, j], i - 1, j), (Cm[i, j - 1], i, j - 1))
        path.append((i - 1, j - 1))
    return path[::-1], Cm[n, m] / (n + m)

def split_runs(words):
    # the voice sometimes gives several words as one ("Frau schläft noch"): its time shared out by their letters
    # (the cuts then go to the quietest moment nearby, as every cut does)
    out = []
    for o, du, t in words:
        parts = t.split()
        if len(parts) < 2: out.append((o, du, t)); continue
        n, at = sum(len(x) for x in parts), o
        for x in parts:
            d = du * len(x) / n
            out.append((at, d, x)); at += d
    return out

def times(raw, rec, words):
    A, _ = feats(raw); B, eb = feats(rec)
    path, cost = dtw(A, B)
    to = {}
    for a, b in path: to.setdefault(a, []).append(b)
    last = max(to)
    f = lambda ms: float(np.mean(to[min(max(int(round(ms / 10)), 0), last)])) * 10   # fresh ms -> recording ms
    d = len(rec) * 1000.0 / RATE
    w = [[f(o / 1e4), f((o + du) / 1e4), t] for o, du, t in words]
    for k in range(len(w) - 1):   # a cut between two words: the quietest frame within 50 ms of it
        mid = (w[k][1] + w[k + 1][0]) / 2
        lo, hi = int(max(w[k][0] + 30, mid - 50) / 10), int(min(w[k + 1][1] - 30, mid + 50) / 10)
        if hi > lo:
            q = (lo + int(np.argmin(eb[lo:hi + 1]))) * 10.0
            w[k][1] = w[k + 1][0] = q
    w[0][0] = 0
    w[-1][1] = d
    return cost, round(d), [[round(s), round(e), t] for s, e, t in w]

async def one(sem, text, out, mp3, stats):
    async with sem:
        for attempt in range(4):
            try:
                com = edge_tts.Communicate(text, VOICE, boundary='WordBoundary')
                audio, words = bytearray(), []
                async for ch in com.stream():
                    if ch['type'] == 'audio': audio += ch['data']
                    elif ch['type'] == 'WordBoundary': words.append((ch['offset'], ch['duration'], ch['text']))
                if len(audio) < 800 or not words: raise RuntimeError('empty')
                words = split_runs(words)
                raw, rec = await asyncio.to_thread(pcm, bytes(audio)), await asyncio.to_thread(pcm, None, mp3)
                cost, d, w = await asyncio.to_thread(times, raw, rec, words)
                stats['costs'].append(cost)
                if cost > MAX_COST:
                    stats['bad'].append((os.path.basename(mp3), text, round(cost, 3))); return
                with open(out, 'w', encoding='utf-8') as f: json.dump({'d': d, 'w': w}, f, ensure_ascii=False, separators=(',', ':'))
                stats['ok'] += 1
                return
            except Exception as e:
                stats['err'] = repr(e)
            await asyncio.sleep(1.5 * (attempt + 1))
        stats['fail'].append(text)

async def main():
    texts = json.loads(subprocess.run(['node', '-e', NODE], cwd=REPO, capture_output=True, text=True, encoding='utf-8', check=True).stdout) if C == 'de' else json.load(open(args[1], encoding='utf-8'))
    if LIMIT: texts = texts[:LIMIT]
    pre = '' if C == 'de' else C + '-'
    os.makedirs(OUT, exist_ok=True)
    todo = []
    for t in dict.fromkeys(texts):
        k = pre + key(t)
        mp3, out = os.path.join(AUD, k + '.mp3'), os.path.join(OUT, k + '.json')
        if os.path.exists(mp3) and not os.path.exists(out): todo.append((t, out, mp3))
    print(C, len(texts), 'sentences,', len(todo), 'to time', flush=True)
    sem, stats = asyncio.Semaphore(10), {'ok': 0, 'bad': [], 'fail': [], 'err': '', 'costs': []}
    for i in range(0, len(todo), 200):
        await asyncio.gather(*[one(sem, t, o, m, stats) for t, o, m in todo[i:i + 200]])
        print('  ', min(i + 200, len(todo)), '/', len(todo), 'ok', stats['ok'], 'no match', len(stats['bad']), 'failed', len(stats['fail']), stats['err'], flush=True)
    if stats['costs']: print('match cost: median %.3f, 95%% %.3f, max %.3f' % tuple(np.percentile(stats['costs'], [50, 95, 100])))
    for b in stats['bad']: print('NO MATCH', *b)
    for t in stats['fail']: print('FAILED', t)

asyncio.run(main())
