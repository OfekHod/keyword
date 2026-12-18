// KeyWord: makes es-levels.js, the level (A1 or A2) of every Spanish word (es-words.js). Run: node tools/es-levels-make.js
// The level of a Spanish word is the level of its English meaning in en-levels.js (KW_EN_LEVELS, from the Oxford 3000/5000
// CEFR list): its first meaning as it is written, else that meaning without its note in brackets ("fish (food)": fish),
// else another of its meanings. A1 there: A1 here; anything else (A2 there, or not on the list): A2.
// Then the judgment calls below (OVERRIDES): phrases, and meanings that are not on the list or whose match is misleading.
// Prints the counts, the words placed by an override and the words that matched no English word (A2).
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..');
const WORDS = require(path.join(ROOT, 'es-words.js')), LV = require(path.join(ROOT, 'en-levels.js'));

// Judgment calls, by Spanish word id. A1: everyday words and phrases a beginner meets first whose English is not in en-levels.js
// (it holds only the English courses' words), judged by the Oxford list's level of the English. A2: a match that misleads.
const A1 = [
  // numbers, time, the clock
  'veintiuno', 'anoche', 'Navidad', 'en punto', 'y media', 'y cuarto', 'menos cuarto',
  // people, family, jobs, school
  'hijos', 'primo', 'novio', 'enfermero', 'actor', 'taxista', 'maestro', 'gramática', 'vocabulario', 'apuntes', 'matemáticas',
  // food and home, places
  'vino tinto', 'vino blanco', 'menú', 'escritorio', 'estación de tren', 'comisaría', 'oficina de turismo', 'granja', 'zona',
  // the weather and "tener" phrases (hot, cold, hungry, thirsty, afraid: A1 words)
  'hace calor', 'hace frío', 'hace sol', 'hace buen tiempo', 'hace mal tiempo',
  'tener miedo', 'tener hambre', 'tener sed', 'tener frío', 'tener calor', 'tener que',
  // free time
  'videojuego', 'dibujo', 'hacer deporte', 'hacer la compra', 'ir de compras',
  // countries and nationalities (not on the list, the first words of a traveller)
  'España', 'Francia', 'Alemania', 'Italia', 'Portugal', 'Inglaterra', 'Reino Unido', 'Estados Unidos', 'México', 'Argentina', 'China', 'Europa', 'América',
  'español', 'francés', 'alemán', 'italiano', 'portugués',
  // adjectives
  'mayor', 'falso', 'mismo', 'preferido',
  // everyday verbs (to have lunch, to go to bed, to switch on ...)
  'almorzar', 'cenar', 'estudiar', 'acostarse', 'ducharse', 'bañarse', 'caminar', 'encender', 'apagar', 'equivocarse', 'relajarse',
  // little words: places, amounts, pronouns
  'abajo', 'ahora mismo', 'en casa', 'delante de', 'cerca de', 'lejos de', 'demasiado', 'tanto', 'más de', 'centímetro', 'un', 'esos',
  'tú', 'usted', 'vosotros', 'ustedes', 'ellos', 'me', 'te', 'le', 'os', 'les', 'mí', 'ti', 'conmigo', 'contigo', 'mío', 'tuyo',
  // phrases
  'hasta luego', 'hasta mañana', 'hasta pronto', 'lo siento', 'disculpe', 'qué tal', 'cómo estás', 'cómo te llamas', 'me llamo', 'encantado',
  'feliz Navidad', 'no sé', 'no entiendo', 'creo que sí', 'me gusta', 'me gustaría', 'cuánto cuesta', 'cómo se dice', 'oye'
];
const A2 = [
  'único',      // unique (B1); matched "only" by its second meaning
  'mayoría',    // majority; matched "most" by its second meaning
  'copa'        // wine glass, trophy; matched "cup" by its second meaning
];

const low = {};
Object.keys(LV).forEach(function (k) { low[k.toLowerCase()] = LV[k]; });
const strip = function (s) { return s.replace(/\s*\([^)]*\)/g, '').trim(); };
function fromEnglish(w) {
  const first = w.en[0];
  let l = low[first.toLowerCase()] || low[strip(first).toLowerCase()];
  for (let i = 1; !l && i < w.en.length; i++) l = low[w.en[i].toLowerCase()] || low[strip(w.en[i]).toLowerCase()];
  return l || '';
}

const ids = {};
WORDS.forEach(function (w) { ids[w.id] = w; });
const over = {}, bad = [];
A1.forEach(function (id) { if (!ids[id]) bad.push(id); if (over[id]) bad.push(id + ' (twice)'); over[id] = 'A1'; });
A2.forEach(function (id) { if (!ids[id]) bad.push(id); if (over[id]) bad.push(id + ' (twice)'); over[id] = 'A2'; });
if (bad.length) { console.error('Overrides not in es-words.js: ' + bad.join(', ')); process.exit(1); }

const out = { A1: [], A2: [] }, unmatched = [];
WORDS.forEach(function (w) {
  const e = fromEnglish(w);
  if (!e && !over[w.id]) unmatched.push(w.id);
  const lv = over[w.id] || (e === 'A1' ? 'A1' : 'A2');
  out[lv].push(w.id);
});
if (out.A1.concat(out.A2).some(function (id) { return id.indexOf('|') >= 0 || id.indexOf('"') >= 0; })) { console.error('an id with | or "'); process.exit(1); }

const head = [
  '// KeyWord, Spanish course: the level of every word (es-words.js), A1 or A2 (features.js "levels"; the A1 / A2 modes in app.js).',
  '// Made by tools/es-levels-make.js (do not edit by hand: change the overrides there and run it again): a Spanish word has the',
  '// level of its English meaning in en-levels.js (KW_EN_LEVELS, the Oxford 3000/5000 CEFR levels): its first meaning, else that',
  '// meaning without its note in brackets, else another meaning. A1 there: A1; anything else (A2, or not on the list): A2.',
  '// Then a short list of judgment calls (phrases such as "me llamo", "hace frío", countries, pronouns: A1; a few misleading',
  '// matches: A2), in the script. Each word gets lvl; an A2 word also a2 and a2new (the A1 mode leaves it out), as en-words.js.',
  '// A word missing here is A2; node test.js checks that none is. Loaded after es-words.js.'
].join('\n');
const body = head + '\n' +
  '(function (root) {\n' +
  '  const node = typeof module !== \'undefined\' && module.exports;\n' +
  '  const LIST = node ? require(\'./es-words.js\') : root.WORDS_ES || [];\n' +
  '  const A1 = "' + out.A1.join('|') + '";\n' +
  '  const A2 = "' + out.A2.join('|') + '";\n' +
  '  const lv = {};\n' +
  '  A1.split(\'|\').forEach(function (id) { lv[id] = \'A1\'; });\n' +
  '  A2.split(\'|\').forEach(function (id) { lv[id] = \'A2\'; });\n' +
  '  LIST.forEach(function (w) {\n' +
  '    w.lvl = lv[w.id] || \'A2\';   // a word in neither list: A2 until it is placed (the test names it)\n' +
  '    w.lvlSet = !!lv[w.id];\n' +
  '    if (w.lvl === \'A2\') { w.a2 = true; w.a2new = true; } else { w.a2 = false; w.a2new = false; }   // an A2 word: in the A2 mode, out of the A1 mode\n' +
  '  });\n' +
  '  const api = { list: LIST, levels: lv };\n' +
  '  if (node) module.exports = api;\n' +
  '  else root.KW_LEVELS_ES = api;\n' +
  '})(typeof self !== \'undefined\' ? self : this);\n';
fs.writeFileSync(path.join(ROOT, 'es-levels.js'), body);
console.log('es-levels.js: ' + WORDS.length + ' words, A1 ' + out.A1.length + ', A2 ' + out.A2.length + '; overrides A1 ' + A1.length + ', A2 ' + A2.length);
console.log('no English match (A2): ' + unmatched.length);
