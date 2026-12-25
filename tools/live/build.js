// The living scenes: puts tools/live/*.js together as live.js, and the talks (tools/stations/talks.txt, talks-es.txt) with their voices' timing
// (voice-<course>.json, from record.py) as talks.js. node tools/live/build.js
const fs = require('fs'), path = require('path'), K = require('../stations/talks.js'), SP = require('../../stationpics.js'), root = path.join(__dirname, '../..'), J = JSON.stringify;
const src = f => fs.readFileSync(path.join(__dirname, f + '.js'), 'utf8').trim();
fs.writeFileSync(path.join(root, 'live.js'), `// KeyWord: the living scenes. People and places drawn in code: the station's talk (its last step), and the sentence and question
// cards' picture (app.js sceneSync). Made by tools/live/build.js from tools/live/*.js: change those.
(function () {
'use strict';
${['people', 'people2', 'places', 'places2', 'places3', 'places4', 'act', 'scene', 'act2', 'cards', 'style', 'talk'].map(src).join('\n')}
L.kit = { TAU, smooth, mix, mixHex, clamp, lerp, grad, blob, paint, glow, Actor, trackOf, sound, drawPerson, reduced };   // for the landing (landing.js)
if (DATA) { const st = document.createElement('style'); st.textContent = FRAME_CSS; document.head.append(st); }
})();
`);
const D = {}, r3 = x => Math.round(x * 1000) / 1000;
['de', 'he', 'es'].forEach(c => {
  const V = JSON.parse(fs.readFileSync(path.join(__dirname, 'voice-' + c + '.json'), 'utf8')), v = {};
  const at = {}; K.of(c).forEach(s => { const l = at[s.id] = []; s.cards.forEach((x, n) => { l.push(x.k === 'T' ? -1 : n); if (x.a) l.push(n); }); });
  const talks = K.talks(c).map(s => ({ id: s.id, place: s.place, done: s.done, L: s.L, R: s.R, lines: s.lines.map((l, i) => {
    const q = V[l.t]; if (!q) throw Error(c + ': no voice for ' + l.t); v[l.t] = [r3(q.d), q.e, q.w.map(w => [r3(w[0]), r3(w[1]), w[2]])];
    const o = { w: l.who, t: l.t, en: l.en, a: l.act, m: l.mood }; if (l.set) o.s = l.set; if (at[s.id][i] >= 0) o.p = at[s.id][i]; if (l.cue) o.cue = l.cue; return o; }) }));
  talks.forEach(s => { if (s.lines.length !== at[s.id].length) throw Error(s.id); });
  D[c] = { talks, v };
});
// the other Spanish stations' sentences as living scenes (stage.js): a file of their own, which only the Spanish course loads (course.js)
// and those of the mixed stations' courses (scenes.js)
['es', 'de', 'he'].forEach(c => {
const file = path.join(root, 'scenes-' + c + '.js'); if (c !== 'es' && !fs.existsSync(path.join(__dirname, '../stations/mix-' + c + '.txt'))) return;
const X = c === 'es' ? require('../stations/stage.js').scenes() : require('../stations/scenes.js').scenes(c), XV = {}, VE = JSON.parse(fs.readFileSync(path.join(__dirname, 'voice-' + c + '.json'), 'utf8')), lang = { de: 'German', he: 'Hebrew', es: 'Spanish' }[c];
X.forEach(s => s.lines.forEach(l => { const q = VE[l.t]; if (!q) throw Error(c + ': no voice for ' + l.t); if (!D[c].v[l.t]) XV[l.t] = [r3(q.d), q.e, q.w.map(w => [r3(w[0]), r3(w[1]), w[2]])]; }));
fs.writeFileSync(file, `// KeyWord: the ${lang} sentences and questions that are no station's talk, as living scenes: who stands where (L, R), who says each line (w 1: the one
// on the right), how it is acted (a, m, s), its card (p); still: the picture for a phone that cannot draw it. v: how the recordings go, as in talks.js.
// Made by tools/live/build.js from tools/stations/ (${c === 'es' ? 'lines-es.txt and stage-es.txt' : 'new-' + c + '.txt, stage.txt and content/'}): change those. Loaded by course.js, for ${lang} alone.
(function (root) {
  const D = { scenes: [
${X.map(s => '    ' + J({ id: s.id, place: s.place, L: s.L, R: s.R, still: SP.still((s.station || s.id).replace(/-x$/, ''), c), lines: s.lines.map(l => { const o = { w: l.w, t: l.t, a: l.a, m: l.m, p: l.p }; if (l.s) o.s = l.s; return o; }) })).join(',\n')}
  ], v: {
${Object.keys(XV).map(t => '    ' + J(t) + ': ' + J(XV[t])).join(',\n')}
  } };
  if (typeof module !== 'undefined' && module.exports) module.exports = D;
  else root.KW_SCENES = D;
})(typeof self !== 'undefined' ? self : this);
`);
});
fs.writeFileSync(path.join(root, 'talks.js'), `// KeyWord: the talk of each of the first stations (Spanish: of each level's), and how its recordings go (length, loudness, the words' times).
// Made by tools/live/build.js from tools/stations/talks.txt, talks-2.txt and talks-es.txt. lines: w 1 yours, t the words, en their meaning, a m s how it is acted, p its card, cue what to say
(function (root) {
  const D = {
${Object.keys(D).map(c => '    ' + c + ': { talks: [\n' + D[c].talks.map(t => '      ' + J(t)).join(',\n') + '\n    ], v: {\n' + Object.keys(D[c].v).map(t => '      ' + J(t) + ': ' + J(D[c].v[t])).join(',\n') + '\n    } }').join(',\n')}
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = D;
  else root.KW_TALKS = D;
})(typeof self !== 'undefined' ? self : this);
`);
// the landing (a new game's start): landing/*.js, its texts and its voices' timing. Loaded by intro.js, for a new game only
const land = f => fs.readFileSync(path.join(__dirname, 'landing', f), 'utf8').trim(), LT = JSON.parse(land('texts.json')).lines, LV = JSON.parse(land('voice.json'));
Object.keys(LT).forEach(c => Object.keys(LT[c]).forEach(i => { if (!LV[c][i]) throw Error(c + ': no voice for the landing\'s ' + i); if (!fs.existsSync(path.join(root, 'audio-land', c + '-' + i + '.mp3'))) throw Error('audio-land/' + c + '-' + i); }));
fs.writeFileSync(path.join(root, 'landing.js'), `// KeyWord: the landing, a new game's start as one scene (German: Berlin, Hebrew: Tel Aviv, Spanish: Madrid; intro.js opens it).
// Made by tools/live/build.js from tools/live/landing/: change those.
(function () {
'use strict';
const CO = (window.KW_COURSE || {}).id || 'de', { TAU, smooth, mix, mixHex, clamp, lerp, grad, blob, paint, glow, Actor, trackOf, sound, drawPerson, reduced } = window.KW_LIVE.kit;
const LANDT = ${J(LT)}[CO], LANDV = ${J(LV)}[CO];
${land('city.js')}
${land('run.js')}
const css = document.createElement('style'); css.textContent = ${J(land('style.css'))}; document.head.append(css);
})();
`);
['live.js', 'talks.js', 'scenes-es.js', 'scenes-de.js', 'scenes-he.js', 'landing.js'].filter(f => fs.existsSync(path.join(root, f))).forEach(f => console.log(f, Math.round(fs.statSync(path.join(root, f)).size / 1024) + ' KB'));
