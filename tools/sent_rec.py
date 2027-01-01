# English sentences recorded with their words' times, for the en and eh courses' ordering cards:
# python tools/sent_rec.py <texts.json> [--voice en-US-AriaNeural] [--prefix en-]
# One edge-tts call gives the sound and its word boundaries together, so the times fit the recording exactly (no lining up
# as tools/sent_times.py does for the older German recordings). The silence before and after is cut (as tts_starter.py
# does) and the times moved with it. Writes audio-sent/en-<fnv1a>.mp3 and its .json in sent_times.py's format:
# {"d": length ms, "w": [[start ms, end ms, "word"], ...]}; a cut between two words goes to the quietest moment nearby.
# A sentence with both files is kept; one without its .json is made again. Work files stay in the temp folder, the mp3 and
# then the json are moved in when whole, so a stopped run starts again safely.
import asyncio, json, os, re, subprocess, sys, tempfile
import numpy as np
import edge_tts

REPO = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
args = sys.argv[1:]
VOICE = 'en-US-AriaNeural'   # the English voice of the other courses' meanings (audio-*-en/)
if '--voice' in args: i = args.index('--voice'); VOICE = args[i + 1]; del args[i:i + 2]
PREFIX = 'en-'   # (--prefix '': German, 'he-': Hebrew; tools/stations/record.sh)
if '--prefix' in args: i = args.index('--prefix'); PREFIX = args[i + 1]; del args[i:i + 2]
OUT = os.path.join(REPO, 'audio-sent')
if '--out' in args: i = args.index('--out'); OUT = args[i + 1]; del args[i:i + 2]
if PREFIX == 'he-': import he_say   # Hebrew said to the right person (he_say.py, he-say.json)
TMP = tempfile.mkdtemp(prefix='sent_rec_')
RATE, HOP = 24000, 240             # 10 ms frames
THR, PRE, POST = 10 ** (-45 / 20), 0.04, 0.12   # -45 dB; the silence kept before and after (s)
LAG = 70   # ms: the voice's word boundaries come this much before the words are heard (measured on 40 sentences: the cuts between words are quietest there)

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

def split_runs(words):
    # several words given as one: its time shared out by their letters (as sent_times.py)
    out = []
    for o, du, t in words:
        parts = t.split()
        if len(parts) < 2: out.append((o, du, t)); continue
        n, at = sum(len(x) for x in parts), o
        for x in parts:
            d = du * len(x) / n
            out.append((at, d, x)); at += d
    return out

def make(audio, words, mp3):
    x = pcm(audio)
    loud = np.nonzero(np.abs(x) > THR)[0]
    if not len(loud): raise RuntimeError('silent')
    a = max(0, loud[0] - int(PRE * RATE)); b = min(len(x), loud[-1] + 1 + int(POST * RATE))
    subprocess.run(['ffmpeg', '-hide_banner', '-loglevel', 'error', '-y', '-f', 's16le', '-ac', '1', '-ar', str(RATE), '-i', 'pipe:0',
                    '-b:a', '64k', '-f', 'mp3', mp3], input=(x[a:b] * 32768).clip(-32768, 32767).astype(np.int16).tobytes(), check=True)
    rec = pcm(path=mp3)   # the file as it will be heard
    d = len(rec) * 1000.0 / RATE
    cut = a * 1000.0 / RATE - LAG
    w = [[o / 1e4 - cut, (o + du) / 1e4 - cut, t] for o, du, t in split_runs(words)]
    n = 1 + max(0, (len(rec) - 600) // HOP)
    fr = np.pad(rec, (0, 600))[np.arange(600)[None, :] + HOP * np.arange(n)[:, None]]
    eb = np.log((fr ** 2).sum(1) + 1e-8)
    for k in range(len(w) - 1):   # a cut between two words: the quietest frame within 50 ms of it
        mid = (w[k][1] + w[k + 1][0]) / 2
        lo, hi = int(max(w[k][0] + 30, mid - 50) / 10), int(min(w[k + 1][1] - 30, mid + 50) / 10)
        lo, hi = max(0, lo), min(hi, len(eb) - 1)
        if hi > lo:
            q = (lo + int(np.argmin(eb[lo:hi + 1]))) * 10.0
            w[k][1] = w[k + 1][0] = q
    w[0][0] = 0
    w[-1][1] = d
    return round(d), [[round(max(0, s)), round(min(d, e)), t] for s, e, t in w]

async def one(sem, text, k, stats):
    async with sem:
        for attempt in range(4):
            tmp = os.path.join(TMP, k + '.mp3')
            try:
                com = edge_tts.Communicate(he_say.say(text) if PREFIX == 'he-' else text, VOICE, boundary='WordBoundary')
                audio, words = bytearray(), []
                async for ch in com.stream():
                    if ch['type'] == 'audio': audio += ch['data']
                    elif ch['type'] == 'WordBoundary': words.append((ch['offset'], ch['duration'], ch['text']))
                if PREFIX == 'he-': words = [(x[0], x[1], t) for x, t in zip(words, he_say.own([x[2] for x in words], text))]
                if len(audio) < 800 or not words: raise RuntimeError('empty')
                d, w = await asyncio.to_thread(make, bytes(audio), words, tmp)
                if os.path.getsize(tmp) < 800: raise RuntimeError('small')
                mp3, js = os.path.join(OUT, k + '.mp3'), os.path.join(OUT, k + '.json')
                if os.path.exists(js): os.remove(js)
                os.replace(tmp, mp3)
                jt = os.path.join(TMP, k + '.json')
                with open(jt, 'w', encoding='utf-8') as f: json.dump({'d': d, 'w': w}, f, ensure_ascii=False, separators=(',', ':'))
                os.replace(jt, js)
                stats['ok'] += 1
                return
            except Exception as e:
                stats['err'] = repr(e)
                if os.path.exists(tmp): os.remove(tmp)
            await asyncio.sleep(1.5 * (attempt + 1))
        stats['fail'].append(text)

async def main():
    texts = json.load(open(args[0], encoding='utf-8'))
    todo = []
    for t in dict.fromkeys(texts):
        k = PREFIX + key(t)
        if not (os.path.exists(os.path.join(OUT, k + '.mp3')) and (PREFIX == 'he-' or os.path.exists(os.path.join(OUT, k + '.json')))): todo.append((t, k))
    print(VOICE, len(texts), 'sentences,', len(todo), 'to record', flush=True)
    sem, stats = asyncio.Semaphore(8), {'ok': 0, 'fail': [], 'err': ''}
    for i in range(0, len(todo), 200):
        await asyncio.gather(*[one(sem, t, k, stats) for t, k in todo[i:i + 200]])
        print('  ', min(i + 200, len(todo)), '/', len(todo), 'ok', stats['ok'], 'failed', len(stats['fail']), stats['err'], flush=True)
    for t in stats['fail']: print('FAILED', t)
    try: os.rmdir(TMP)
    except OSError: pass

asyncio.run(main())
