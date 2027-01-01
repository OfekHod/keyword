// tools/listen/studio/read.js: reads a story's script (stories/<id>.txt; its form: GUIDE.md) for one language into plain data.
// A moment is written as an anchor: s (the line's start), e (its end), 1 to 9 (the word marked ^1 …), and +.3 or -.1 beside it
const fs = require('fs'), path = require('path'), DIR = path.join(__dirname, '../stories/');
const ANCH = /^(s|e|[1-9])([+-]\d*\.?\d+)?$/, num = x => { const v = parseFloat(x); if (Number.isNaN(v)) throw Error('not a number: ' + x); return v; };
const pick = (s, lang) => { const m = [...s.matchAll(/(\w\w)=(?:"([^"]*)"|(\S+))/g)].find(q => q[1] === lang); return m ? m[2] != null ? m[2] : m[3] : null; };
const split = s => { const o = []; let q = 0, b = ''; for (const ch of s) { if (ch === '"') q ^= 1; if (ch === ' ' && !q) { if (b) o.push(b); b = ''; } else b += ch; } if (b) o.push(b); return o; };
const bare = w => w.replace(/^[¿¡„“"(«…]+|[.,!?…:;“”")»]+$/g, '');
function words(txt, id) {   // "la/the *cita/date{cita!}"
  const w = [], pics = [], hold = [], mark = {};
  txt.trim().split(/\s+/).forEach(tok => {
    let m; while ((m = tok.match(/^\^([1-9])/))) { mark[m[1]] = w.length; tok = tok.slice(2); }
    let tag = null; m = tok.match(/\{([^}]*)\}/); if (m) { tag = m[1].replace(/=.*$/, x => x.replace(/_/g, ' ')); tok = tok.replace(m[0], ''); }
    let [a, g, p] = tok.split('/'); const end = ((tok.match(/[.,:;!?…»]+$/) || [''])[0]);   // (the sentence's own marks may stand after the meaning: "Bus/bus?" is said, and shown, as "Bus?")
    if (end && g != null) { if (p != null) p = p.replace(/[.,:;!?…»]+$/, '') + end; else g = g.replace(/[.,:;!?…»]+$/, ''); if (!/[.,:;!?…»]$/.test(a)) a += end; }
    w.push({ t: a, g: (g || bare(a)).replace(/_/g, ' '), p: p || a });
    if (tag != null) { const q = tag.match(/^([\w-]+)(@[LMR])?([!~])?(\d)?(?:=(.*))?$/); if (!q) throw Error(id + ': picture ' + tag); const n = +(q[4] || 1), i = w.length - n, L = (q[5] || '').split(';'); if (q[3]) hold.push([i, w.length - 1].concat(q[3] === '~' ? [1] : [])); pics.push({ i, n, id: q[1], side: q[2] ? q[2][1] : '', big: q[3] || '', say: L[0] || w.slice(i).map(x => bare(x.t)).join(' '), en: L[1] || w.slice(i).map(x => x.g).join(' '), p: L[2] || L[0] || w.slice(i).map(x => bare(x.p)).join(' ') }); }
  });
  return { w, pics, hold, mark };
}
module.exports = function read(id, lang) {
  const S = { id, lang, title: '', cast: {}, lines: [], cues: [], shots: [], js: '' }, rows = fs.readFileSync(DIR + id + '.txt', 'utf8').replace(/([¡¿]+)(\^\d)/g, '$2$1').split('\n'); let cur = null, n = 0, shot = null, inLine = false;
  const f = DIR + id + '.js'; if (fs.existsSync(f)) S.js = fs.readFileSync(f, 'utf8');
  rows.forEach((row, r) => {
    const bad = m => { throw Error(`${id}.txt:${r + 1}: ${m}\n  ${row}`); }; try {
      const q = row.replace(/(^|\s)#.*$/, ''), t = q.trim(); if (!t) return; let m;
      if ((m = t.match(/^title (.*)/))) { S.title = pick(m[1], lang); return; }
      if ((m = t.match(/^about (.*)/))) { S.about = m[1]; return; }
      if ((m = t.match(/^end (\S+)/))) { S.tail = num(m[1]); return; }   // how long the last picture lives after the last word
      if (/^poster /.test(t)) return;   // (the moment of its poster: tools/listen/poster.js)
      if ((m = t.match(/^who (\w+) (.*)/))) { S.cast[m[1]] = { look: pick(m[2], lang) || pick(m[2], 'as'), voice: (m[2].match(/voice=(\w+)/) || [, 'N'])[1] }; return; }
      if (t[0] === '@') {   // @[+.3] place who@x,y,z … [cam …] : a new place from here on; its time is the next line's start, or so long after the last one's end
        const p = split(t), o = { at: p[0].length > 1 ? num(p[0].slice(1)) : null, line: n ? S.lines[n - 1].id : null, next: n, place: p[1], act: [], set: {} };
        p.slice(2).forEach(x => { let k = x.match(/^(\+?)(\w+)@(-?\d+)(?:,(-?\d+))?(?:,([\d.]+))?$/); if (k) { if (!S.cast[k[2]]) bad('who is ' + k[2]); o.act.push({ who: k[2], x: +k[3], y: +(k[4] || 0), z: +(k[5] || 1), front: !!k[1] }); return; } k = x.match(/^(\w+)=(.+)$/); if (!k) bad('what is ' + x); if (k[1] === 'cam') { const [a, z, h] = k[2].split(':'); o.cam = [a, +(z || 1), h ? +h : 0]; } else if (k[1] === 'tint' || k[1] === 'table') o[k[1]] = k[2]; else o.set[k[1]] = +k[2]; });
        S.shots.push(o); shot = S.shots.length - 1; cur = null; inLine = false; return;
      }
      if ((m = t.match(/^(\w+)(?:>(\w+))? (\d*\.?\d+)(?: (\S+))? "(.*)"$/)) && (S.cast[m[1]])) { n++; cur = { id: 'l' + n, who: m[1], to: m[2] || '', pause: num(m[3]), en: m[5], shot }; if (m[4]) { const [a, b, g] = m[4].split(','); cur.rate = a ? +a : 0; cur.pitch = b ? +b : 0; cur.gain = g ? +g : 1; } S.lines.push(cur); inLine = true; return; }
      if ((m = t.match(/^(de|es|he|en|en\.\w\w) (.*)/)) && inLine) { if (m[1] === 'en' || m[1] === 'en.' + lang) { cur.en = m[2].replace(/^"|"$/g, ''); return; } if (m[1] === lang) Object.assign(cur, words(m[2], id + ':' + (r + 1))); return; }
      const c = split(t)[0], dec = /^\d*\.\d+$/.test(c); if (!dec && !ANCH.test(c)) bad('?'); const a = dec ? [0, 's', '+' + c] : c.match(ANCH);   // (a bare 1.4: so long after the line's start)
      t.slice(c.length).split(';').forEach(x => { const p = split(x.trim()); if (p.length) S.cues.push({ line: inLine ? cur.id : null, shot: inLine ? null : shot, a: a[1], off: a[2] ? num(a[2]) : 0, p, row: r + 1 }); });
    } catch (e) { if (/\.txt:/.test(e.message)) throw e; bad(e.message); }
  });
  // (written: the breath before a line; the sound counts the one after it)
  S.lead = Math.max(.75, S.lines[0].pause); S.lines.forEach((l, i, A) => { l.pause = i < A.length - 1 ? A[i + 1].pause : S.tail || 2.4; });
  // Hebrew said to the right person, by hand (say-he.json {story: {line: with marks}}; how to write it: ../../he_say.py): the voice's text only
  const say = lang === 'he' && JSON.parse(fs.readFileSync(path.join(__dirname, 'say-he.json'), 'utf8'))[id]; if (say) Object.keys(say).forEach(k => { const l = S.lines.find(x => x.id === k), w = say[k].split(' '); if (!l || w.length !== l.w.length) throw Error(id + ': say-he.json ' + k); w.forEach((x, i) => { l.w[i].p = x; }); });
  S.lines.forEach(l => { if (!l.w) throw Error(id + ': no ' + lang + ' for ' + l.id + ' ' + l.en); }); return S;
};
if (require.main === module) { const [, , id, lang] = process.argv, S = module.exports(id, lang); console.log(JSON.stringify(S, null, 1).slice(0, 4000)); }
