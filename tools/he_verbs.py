# The Hebrew verbs' forms that are written alike for a man and a woman, and every "you" form (audio-verb/he-<fnv1a>.mp3), said to the right person:
#   python3 tools/he_verbs.py [--ca FILE] [--out DIR] [--part i/n]
# "You did" to a man: the last letters marked (כתַבְתָּ, רציתָה). To a woman she has no clean way of her own (she says "katavte", or the man's form): the
# voice says "את כתבתי", I did, which she always says right, and its last i is cut off: "at katavt". "את" is written אַת (he_say.py).
import asyncio, json, os, re, subprocess, sys
import numpy as np
REPO = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'); R = 24000
def opt(n, d): return sys.argv[sys.argv.index(n) + 1] if n in sys.argv else d
if opt('--ca', ''):
    import certifi; certifi.where = lambda: opt('--ca', '')
import edge_tts
OUT = opt('--out', os.path.join(REPO, 'audio-verb')); I, N = map(int, opt('--part', '0/1').split('/'))
def key(t):
    h = 0x811c9dc5
    for c in t: h = ((h ^ ord(c)) * 0x01000193) & 0xffffffff
    return '%08x' % h
def verbs():
    s = open(os.path.join(REPO, 'he-verbs.js'), encoding='utf-8').read()
    return {m[1]: json.loads('[' + m[2] + ']') for m in re.finditer(r'"([^"]+)": \[((?:"[^"]*",?\s*)+)\]', s)}
def jobs():   # {the form as the game shows it: (what the voice gets, its last vowel cut off)}
    o = {}
    for F in verbs().values():
        m, f, i = F[5].split(' '), F[6].split(' '), F[4].split(' '); x = m[0]
        y = x + 'ָה' if re.search('[יא]ת$', x) else x[:-2] + 'ַ' + x[-2] + 'ְתָּ' if x[-1] == 'ת' and len(x) > 2 else x
        o['אתה ' + F[5]] = (' '.join(['אתה', y] + m[1:]), False)
        o['את ' + F[6]] = ('אַת ' + F[4], True) if len(f) == 1 and len(i) == 1 and i[0].endswith('תי') else ('אַת ' + F[6], False)
        o['את ' + F[12]] = ('אַת ' + F[12], False)
        if F[0] == F[1]:
            a = F[0].split(' '); o['הוא ' + F[0]] = (' '.join(['הוא', a[0][:-1] + 'ֶה'] + a[1:]), False); o['היא ' + F[0]] = (' '.join(['היא', a[0][:-1] + 'ָה'] + a[1:]), False)
    o['הוא ישן'] = ('הוא יָשֵׁן', False); o['היא ישנה'] = ('היא יְשֵׁנָה', False)
    return o
def cut(x):   # …ti: up to the end of the t's breath
    h = R // 200; e = np.array([np.sqrt(np.mean(x[i:i + h] ** 2) + 1e-12) for i in range(0, len(x) - h, h)]); top = np.percentile(e, 95)
    q = np.nonzero(e > .05 * top)[0][-1] + 1; top = e[max(0, q - 40):q].max()   # (against the last i itself: after a loud word it is quiet)
    a = np.nonzero(e > .25 * top)[0][-1]
    while a > 0 and e[a] >= .13 * top: a -= 1   # back over the i, to the t before it
    v = a + 1   # where the i begins: loud, and no longer a hiss
    while v < a + 16 and not (e[v] > .3 * top and np.mean(np.diff(np.sign(x[v * h:v * h + 2 * h])) != 0) < .2): v += 1
    y = x[:v * h + int(.006 * R)].copy(); n = int(.012 * R); y[-n:] *= np.linspace(1, 0, n); return np.concatenate([y, np.zeros(int(.06 * R), np.float32)])
def pcm(b): return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', 'pipe:0', '-f', 's16le', '-ac', '1', '-ar', str(R), 'pipe:1'], input=b, capture_output=True).stdout, np.int16).astype(np.float32) / 32768
async def one(t, say, trim, sem):
    p = os.path.join(OUT, 'he-' + key(t) + '.mp3')
    async with sem:
        for k in range(6):
            try:
                b = b''
                async with asyncio.timeout(15):
                    async for c in edge_tts.Communicate(say, 'he-IL-HilaNeural').stream():
                        if c['type'] == 'audio': b += c['data']
                x = pcm(b); l = np.nonzero(np.abs(x) > .0056)[0]; x = x[max(0, l[0] - int(.04 * R)):l[-1] + int(.12 * R)]
                if trim: x = cut(x)
                subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 's16le', '-ar', str(R), '-ac', '1', '-i', 'pipe:0', '-b:a', '48k', p], input=(x * 32767).clip(-32768, 32767).astype(np.int16).tobytes(), check=True); return 1
            except Exception as e:
                if k == 5: print('FAILED', t, str(e)[:80])
                await asyncio.sleep(1 + k)
async def main():
    J = [(t, a, b) for t, (a, b) in jobs().items()][I::N]; J = [j for j in J if '--all' in sys.argv or OUT.endswith('audio-verb') or not os.path.exists(os.path.join(OUT, 'he-' + key(j[0]) + '.mp3'))]
    if opt('--only', ''): J = [j for j in J if re.search(opt('--only', ''), j[0])]
    sem = asyncio.Semaphore(4); await asyncio.gather(*[one(*j, sem) for j in J]); print('done', len(J))
if __name__ == '__main__': asyncio.run(main())
