# Records the stories (stories.js): every title, sentence and question, with the voice of the game's other recorded
# sentences (edge-tts), into audio-sent/<course>-<fnv1a>.mp3 (German: no prefix), the file the game asks for (app.js storySay).
# python tools/story_audio.py [course ...]   (default: every course). Files that exist are kept.
import asyncio, json, os, subprocess, sys
import edge_tts

REPO = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
OUT = os.path.join(REPO, 'audio-sent')
VOICE = {'de': 'de-DE-KatjaNeural', 'he': 'he-IL-HilaNeural', 'es': 'es-ES-ElviraNeural', 'el': 'el-GR-AthinaNeural', 'ru': 'ru-RU-SvetlanaNeural',
         'pl': 'pl-PL-ZofiaNeural', 'en': 'en-US-AriaNeural'}
import he_say   # Hebrew said to the right person
NODE = r"""
const S = require('./stories.js'), out = [];
const key = function (t) { let h = 0x811c9dc5; for (let i = 0; i < t.length; i++) { h ^= t.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; } return ('0000000' + h.toString(16)).slice(-8); };
Object.keys(S).forEach(function (c) {
  const lang = c === 'eh' ? 'en' : c;   // the English course for Hebrew speakers reads English
  S[c].forEach(function (st) { [st.t[0], st.q[0]].concat(st.s.map(function (x) { return x[0]; })).forEach(function (t) {
    out.push({ c: c, lang: lang, file: (lang === 'de' ? '' : lang + '-') + key(t) + '.mp3', text: t }); }); });
});
process.stdout.write(JSON.stringify(out));
"""

async def one(x, sem):
    path = os.path.join(OUT, x['file'])
    if os.path.exists(path): return 0
    async with sem:
        for attempt in range(4):
            try:
                await edge_tts.Communicate(he_say.say(x['text']) if x['lang'] == 'he' else x['text'], VOICE[x['lang']]).save(path + '.part')
                os.replace(path + '.part', path)
                return 1
            except Exception as e:
                if attempt == 3: print('FAIL', x['file'], x['text'], e)
                await asyncio.sleep(2 + attempt * 3)
    return 0

async def main():
    want = sys.argv[1:]
    items = json.loads(subprocess.run(['node', '-e', NODE], cwd=REPO, capture_output=True, check=True).stdout)
    seen, todo = set(), []
    for x in items:
        if want and x['c'] not in want: continue
        if x['file'] in seen: continue
        seen.add(x['file']); todo.append(x)
    sem = asyncio.Semaphore(2)
    made = sum(await asyncio.gather(*[one(x, sem) for x in todo]))
    print('%d clips, %d recorded now' % (len(todo), made))

asyncio.run(main())
