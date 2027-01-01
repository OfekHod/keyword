# What the Hebrew voice (edge-tts, Hila) gets in place of a text, so that she says it to the right person. Used by sent_rec.py, story_audio.py and
# live/record.py on every Hebrew text. Measured on slow recordings (the vowels at the end of a word):
# - "את" (you, to a woman) she says as "et", and with its marks (אַתְּ) as "at-te": it is written אַת. The "et" before an object stays.
# - a final ך or ת with a shva gets a vowel after it (שֶׁלָּךְ: "shelacha"): a plain כ at the end is clean (שֶׁלָּכ), and so is ט for ת.
# - "you did" to a man needs תָּ, and after an i a whole תָה (רָצִיתָה), or she says it to a woman.
# own(): the words of the text itself, for the words' times.
import json, os, re
MK = '\u0591-\u05c7'
SAY = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'he-say.json'), encoding='utf-8'))   # by hand: {text: the text with marks on the words said in two ways}
OBJ = re.compile(r'(^|[^א-ת' + MK + r'])(ו?ש?)את(?= (?!ה(?!יית|ולכת|כי |יסטוריונית)|זה|זאת|כל(?! כך)|כולם|מי |אלה|עצמ|יום|סבתא|סבא|מקס|תום[ .!?,]|נועה\.|דניאל|מספר|לוחות|מכשפת|מיה|בן[ .!?,]|לנה\.|אמא|אבא|שני|שם |מחיר|שאר|רוב|בעל|ירושלים|תל )[א-ת]|[?"!])')
def bare(t): return re.sub('[' + MK + ']', '', t)
def say(t):
    s = SAY.get(t, t)
    s = re.sub(r'אַתְּ(?![א-ת' + MK + '])', 'אַת', s); s = re.sub(r'ךְ(?![א-ת' + MK + '])', 'כ', s); s = re.sub(r'(?<=ְ)תְּ(?![א-ת' + MK + '])', 'ט', s)
    w, b = s.split(' '), bare(t).split(' ')   # "את" looked at in the plain text
    if len(w) == len(b):
        at = {m.start() for m in OBJ.finditer(bare(t))}; n = 0
        for i, x in enumerate(b):
            if any(n - 1 <= a <= n + len(x) for a in at) and re.search(r'(^|[^א-ת])ו?ש?את([^א-ת]|$)', x) and bare(w[i]) == x: w[i] = re.sub('את', 'אַת', bare(w[i]), count=1)
            n += len(x) + 1
        s = ' '.join(w)
    return s
def own(words, t):
    o = re.findall("[א-תA-Za-z0-9'׳’\"״%]+(?:[-־.:,][א-תA-Za-z0-9]+)*", bare(t)); o = [x.strip('"\'') for x in o]; o = [x for x in o if x]
    w = [bare(x) for x in words]
    return o if len(o) == len(w) else w
