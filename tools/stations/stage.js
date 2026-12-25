// The Spanish stations' sentences as living scenes: stage-es.txt says who stands where and who says each line of lines-es.txt; how it is acted
// (gesture, face) comes from what it says. scenes(): [{ id, place, L, R, z (its level), lines: [{ p, w, t, en, a, m, s }] }] (p: its card, w: 1 the
// one on the right), as talks.js talks(). node tools/stations/stage.js [station ...]: every line with its acting, to read through
const fs = require('fs'), path = require('path'), C = require('./content.js'), K = require('./talks.js');
const by = (list, d) => t => { for (const [r, v] of list) if (r.test(t)) return v; return d; };
const B = s => new RegExp('(^|[^a-záéíóúñü])(' + s + ')(?=$|[^a-záéíóúñü])', 'i');
// the face
const BAD = B('duele|enferm[oa]|fiebre|triste|murió|muere|guerra|rot[oa]s?|roban?|robar|robo|ladrón|perdido|perdemos|dolor|emergencia|incendio|herid[oa]s?|sangrando|huir|muerte|accidente|problemas?|desgracia|desafortunadamente|sequía|huracán|inundó|pesadilla|ansios[oa]|desesperado|deudas|despidieron|condenaron|refugiados|disparo|resfriado|tos|gripe|inconsciente|quemadura|contamina|sucio|peligro|peligros[oa]|crimen|qué pena|la pena es|lástima|derrota|está sola|miedo|terrible|horrible|podridos|sin aliento|golpe|mal|no funciona|vacía|cárcel|contaminación|acabarán|arruinó|derritiendo|se cayó|rechazaron|gravemente|daña|cansad[oa]|cambio climático|menos abejas|no encuentro|no imprime|no hay wifi|sin tinta|sin combustible|no quedan|no hay cobertura|retraso|surgió un problema|no puedo dormir|no puedo concentrarme|no contesta|ducha está fría|no tiene energía|se derrumbó|no tenemos tiempo|tengo prisa|al hospital, por|no me quedan bien|atracó el banco|cae|deprimente|aburrid[oa]|no podemos vivir|no doy');
const CROSS = B('odio|trampa|silencio|ruido|desorden|ilegal|prohibido|enfadad[oa]|discuten|discutir|discusión|molesto|egoísta|injusta|mintiendo|no me ignores|no me grabes|no hagas|no te rasques|no toques|no lo toques|no pises|no aceleres|impuestos|inútil|estás enfadada|se queja|anuncios|prejuicios|grosero|pegajoso|espero desde hace|tu música|cuánto tráfico|no me convence|no me vas|árbitro');
const SHOCK = B('cuidado|atención|tiburón|frena|murciélago|serpiente|lobo|crimen|robo|fantasma|venenoso|emergencia|ambulancia|escapó|atracó|criatura|qué caro|muy cara|qué alquiler');
const LAUGH = B('chocolate en la mejilla|max|el gato|teclado|tomate|se comió|cien veces|barro|truco|chiste|disfraz|gracios[oa]|divertid[oa]|reímos|rio|canta en la ducha|helado|la cabeza|el perro|falafel|¡bailamos|fiesta|brindar|uno es azul|qué bueno|baila|vive al lado|canal|unas tijeras');
const PROUD = B('campeones|ganamos|gana nuestro|nuestro equipo|aprobado|gradué|beca|lo hice|lo resolví|orgullo|conseguido|leal|talento|primer intento|jueza|capitán');
const LOVE = B('te quiero|te querré|casamos|casarte|enamoré|anillo|flores|encantador|felicidades|feliz|aniversario|amor|corazón|abuela te');
const SHY = B('lo siento|perdón|disculpe|olvidado|torpe|vergüenza|no lo sé|no sé|tímid[oa]|me encantaría|mal perdedor|todavía estoy|lo olvidé');
const CALM = B('tranquil[oa]|silencio|duermo|dormir|en general|poco a poco|leer|despacio|filosofía|básicamente|luna|estrellas|a la sombra');
const mood = (t, n) => {
  const q = /\?/.test(t), e = /!/.test(t);
  if (q) return /casarte/.test(t) ? 'shy' : SHOCK.test(t) ? 'shocked' : BAD.test(t) && !/^¿(qué tal|cómo) /i.test(t) ? 'worried' : /por qué|es difícil|estás enfadad|qué (es|ocurre|significa)/i.test(t) ? 'puzzled' : 'ask';
  if (SHOCK.test(t) && e) return 'shocked'; if (/^no pasa nada|sin problema|nadie resultó/i.test(t)) return 'warm';
  if (CROSS.test(t)) return e ? 'annoyed' : 'calm'; if (LOVE.test(t)) return e ? 'happy' : 'warm'; if (PROUD.test(t)) return 'proud';
  if (BAD.test(t) && (!/^no, /i.test(t) || /rot[oa]|problema|mojada/.test(t))) return /triste|murió|guerra|desgracia|lástima|muerte|está sola|derrota|deprimente|menos abejas/i.test(t) ? 'sad' : 'worried';
  if (SHY.test(t)) return 'shy'; if (LAUGH.test(t)) return n % 2 ? 'cheeky' : 'laugh'; if (/creo|quizás|depende|me pregunto|sospech|no entiendo/i.test(t)) return 'puzzled'; if (CALM.test(t)) return 'calm';
  return e ? ['happy', 'laugh'][n % 2] : ['warm', 'happy', 'warm', 'cheeky', 'calm'][n % 5];
};
// the gesture
const NUM = 'dos|tres|cuatro|seis|siete|ocho|nueve|diez|once|doce|trece|catorce|dieci\\S+|veinte|treinta|cuarenta|cincuenta|sesenta|setenta|ochenta|noventa|cien|cientos?|doscientos|mil|millón|kilo|docena|primer[oa]?|última?';
const ACT = [
  [B('emergencia|incendio|ambulancia|al hospital, por'), 'both'], [/^¡?no lo sé/i, 'shrug'], [B('no sé|depende|quizás|nadie|no veo nada|no vio nada|no entiendo|no encuentro|ningún|no hay|no tenemos|no quedan|mis llaves estarán|la llave está'), 'shrug'],
  [/^¡?(hola|adiós|hasta |buenos días|buenas noches|buen viaje|bienvenid)/i, 'wave'], [B('silencio|frena|cuidado|atención|no lo toques|no me grabes|no te acerques|hay que parar|no se puede|prohibido|momento|minuto|el taxi para'), 'stop'],
  [B('duele la cabeza|sueño|qué desorden|olvidé|olvidado|torpe|resaca|dolor de cabeza|pesadilla|desesperado'), 'palm'],
  [B('izquierda'), 'pointL'], [B('derecha|al otro lado|salida'), 'pointR'], [B('allí|ahí|allá|recto|desde aquí|enfrente|frente a'), 'pointR'],
  [B('cielo|sol|luna|estrellas|arriba|tejado|techo|torre|nube|avión|vuelo|volar|lluvia|llueve|lloviendo|nevando|águila|pájaro|cohete|globo|rascacielos|montaña|hacia arriba|segunda planta|tercera planta|ático|relámpagos'), 'waveup'],
  [B('billete|entradas|pasaporte|visado'), 'ticket'], [B('tarjeta|carné'), 'card'], [B('euros?|dinero|efectivo|moneda|monedas|paga|pagar|pagan|precio|cuotas|ahorros|préstamo|sueldo|propina'), 'money'], [B('es mi llave|mi llave'), 'keys'],
  [B('periódico|revista|carta|examen|papel|cuaderno|libro|texto|contrato|factura|recibo|calendario|horario|noticias|firma|borrador|lista|menú|formulario|receta|diccionario|página|poema|ensayo|titular|documental|mapa'), 'paper'],
  [B('cinco|cinco dedos'), 'five'], [B('un poco|solo un|pequeñ[oa]|casi|apenas|corto|una gota|leve|un momento|poco'), 'few'], [B(NUM), 'count'],
  [B('gan[aóo]|ganamos|campeones|fuerte|fuertes|vamos|bravo|equipo|bien hecho|aprobado|conseguido|victoria|deporte|corro|músculos|lo hice'), 'fist'],
  [B('creo|pienso|piensas|opinión|idea|me pregunto|recordar|acuerdas|difícil|filosofía|en general|básicamente|según|sospechoso|entiendo|sabes si'), 'think'],
  [/^(¡?sí\b.*)?\b(yo|mi|mis|me|soy|estoy|tengo|tuve|quiero|prefiero|trabajo|vivo|necesito|llevo|siento)\b/i, 'chest'], [/^¡?no[, ]/i, 'no']];
const QACT = [[/^¿(dónde|adónde)/i, 'both'], [/^¿(cuánt|qué hora|cuándo)/i, 'think'], [/^¿por qué/i, 'shrug'], [/^¿(tienes|tiene|quieres|quiere|puedes|puede|me )/i, 'offer']];
function scenes() {
  const T = new Set(K.of('es').map(s => s.id)), L = C.spanish(), out = [], had = {};
  fs.readFileSync(path.join(__dirname, 'stage-es.txt'), 'utf8').split('\n').forEach(l => {
    if (!l.trim() || l[0] === '#') return; const [id, place, a, b, says] = l.split('|').map(x => x.trim()), s = L[id], er = t => { throw Error('stage-es.txt: ' + id + ': ' + t); };
    if (!s || had[id]) er('no such station, or twice'); had[id] = 1; if (says.length !== s.l.length || /[^lr]/.test(says)) er(says.length + ' says, ' + s.l.length + ' lines');
    const cast = x => { const [r, o] = x.split('/'); return [K.CAST.es[r], o || '']; }, lines = [], was = ['', '']; let n = id.length;
    const put = (p, w, t, en) => {
      n++; const alt = ['both', 'offer', 'chest', 'offer', 'both', 'point'], phone = /^phone/.test(place); let a = /\?/.test(t) ? by(QACT, '')(t) || by(ACT.slice(3, 16), '')(t) || ['offer', 'both', 'chest'][n % 3] : by(ACT, '')(t) || alt[n % 6];
      if (a === was[w]) a = alt.find((x, i) => alt[(i + n) % 6] !== a && x !== a) ; if (phone && ['both', 'shrug'].includes(a)) a = 'offer'; was[w] = a;
      const o = { p, w, t, en, a, m: mood(t, n) }; if (/^(home|restaurant2)$/.test(place) && B('café|té|taza|desayuno').test(t)) o.s = 'cup'; if (place === 'cafe' && B('tarta|pastel|galleta').test(t)) o.s = 'cake'; else if (place === 'cafe' && B('café|té|taza').test(t)) o.s = 'cup'; if (place === 'platform' && B('tren|trenes|vagón').test(t)) o.s = 'train'; lines.push(o);
    };
    s.l.forEach((x, i) => { const w = says[i] === 'r' ? 1 : 0; put(i, w, x.t, x.en); if (x.q) put(i, 1 - w, x.a.replace(/[[\]]/g, ''), x.aen); });
    out.push({ id: T.has(id) ? id + '-x' : id, at: T.has(id) ? '' : id, place: place + '-es', L: cast(a), R: cast(b), z: /^B2/.test(C.LINE[id].line) ? 2 : /^B1/.test(C.LINE[id].line) ? 1 : 0, lines, cards: s.l });
  });
  const no = C.SPINE.filter(s => s.es.length && !T.has(s.id) && !had[s.id]); if (no.length) throw Error('stage-es.txt: no scene for ' + no.map(s => s.id).join(', '));
  const no2 = x => C.LINE[x.id.replace(/-x$/, '')].i; return out.sort((x, y) => no2(x) - no2(y));   // (-x: its station has a talk now; its sentences stay in the game, at no station)
}
// who says a text (A to F) and at which level, for record.py; the same text by two people cannot be
const ROLE = Object.fromEntries(Object.entries(K.CAST.es).map(([k, v]) => [v, k]));
const voices = () => { const h = {}, o = []; K.of('es').forEach(s => s.cards.forEach(x => [x, x.a].forEach(y => { if (y) h[y.t.es.text] = y.who; }))); scenes().forEach(s => s.lines.forEach(l => { const r = ROLE[(l.w ? s.R : s.L)[0]]; if (h[l.t] && h[l.t] !== r) throw Error('said by two people: ' + l.t + ' (' + s.id + ')'); if (!h[l.t]) o.push([r, l.t, s.z]); h[l.t] = r; })); return o; };
module.exports = { scenes, voices };
if (require.main === module) { const q = process.argv.slice(2); scenes().filter(s => !q.length || q.includes(s.id)).forEach(s => { console.log('@ ' + s.id + ' ' + s.place + ' ' + s.L[0] + ' ' + s.R[0]); s.lines.forEach(l => console.log((l.w ? ' R ' : ' L ') + l.a + ' ' + l.m + (l.s ? ' ' + l.s : '') + ' | ' + l.t)); }); console.log(voices().length + ' texts to say'); }
