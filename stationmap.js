// KeyWord: the main screen, the map (the owner's pick: Fields). The train's line runs down through the stations; every station is a field of its
// own colour, darker until the train has been there; its steps are stops on the line, each to be ridden as often as wanted; beside it how
// many of its words are friends, met, and how many there are. A tap on a station: its sheet; the bar on top (in the colour of the station in
// view): the whole journey; one button for the side trips. Only the stations near the view are in the page. Drawn by rides.js pick (mapPick);
// data: app.js KW_PATHV. A station finished: pathmap.js first, its picture flies here.
(function (root) {
  const T = function (s, v) { return root.KW_T ? root.KW_T(s, v) : v ? String(s).replace(/\{(\w+)\}/g, function (m, k) { return k in v ? v[k] : m; }) : s; };
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), still = () => !!(root.matchMedia && root.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const mix = (a, b, t) => { const p = h => [1, 3, 5].map(k => parseInt(h.slice(k, k + 2), 16)), A = p(a), B = p(b); return '#' + A.map((v, k) => Math.round(v + (B[k] - v) * t).toString(16).padStart(2, '0')).join(''); };
  const FIELD = ['#2f7f5f', '#2f6c99', '#7a4f96', '#a4544f', '#86682a', '#2a7c82', '#5157ab'], DARK = '#15183a';
  const H = 640, B = 98, STOP = [198, 332, 466], GATE = 118, HEAD = 60, TAIL = 250, END = 520;   // px: a station's way to the next, its field above it, its stops, the sign of a level
  const WAVE = ['M0 30V16Q49 -8 107 12T214 14T312 8T390 18V30Z', 'M0 30V8Q70 30 137 12T260 6T390 14V30Z', 'M0 30V20Q58 2 127 6T244 20T390 6V30Z'];
  const KIT = [['tree', 'mill', 'blossom', 'farm', 'tree2'], ['house', 'row', 'church', 'autumn', 'fountain'], ['palm', 'lighthouse', 'sunshade', 'palm', 'boat'], ['pine', 'cabin', 'peak', 'snowman', 'pine']];
  const SMALL = [['tree', 'bush', 'tree2'], ['autumn', 'lamp', 'tree'], ['palm', 'sunshade', 'shell'], ['pine', 'rock', 'pine']];
  const win = (x, y, w, h, on = 1) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="1.6" fill="${on ? '#ffdf94' : '#2b3163'}"/>`;
  const sh = (w, x = 0) => `<ellipse cx="${x}" cy="0" rx="${w}" ry="${w * .24}" fill="#0a0c22" opacity=".28"/>`;
  const THINGS = {
    tree: sh(17) + `<path d="M-3 0 L-2 -18 L2 -18 L3 0Z" fill="#6b4632"/><circle cx="-9" cy="-24" r="11" fill="#2f8f62"/><circle cx="9" cy="-23" r="11" fill="#27805a"/><circle cx="0" cy="-34" r="13" fill="#3aa56d"/><circle cx="-4" cy="-38" r="7" fill="#62c587" opacity=".75"/>`,
    tree2: sh(16) + `<path d="M-2.5 0 L-2 -16 L2 -16 L2.5 0Z" fill="#6b4632"/><path d="M0 -58 C15 -50 18 -20 0 -12 C-18 -20 -15 -50 0 -58Z" fill="#2c8a66"/><path d="M-2 -54 C-13 -44 -13 -26 -6 -18 C-8 -30 -6 -44 -2 -54Z" fill="#5cc08c" opacity=".7"/>`,
    blossom: sh(17) + `<path d="M-3 0 L-2 -18 L2 -18 L3 0Z" fill="#6b4632"/><circle cx="-9" cy="-24" r="11" fill="#e07aa8"/><circle cx="9" cy="-23" r="11" fill="#cf6598"/><circle cx="0" cy="-34" r="13" fill="#f093bb"/><circle cx="-4" cy="-38" r="6" fill="#ffc4da" opacity=".8"/>`,
    autumn: sh(17) + `<path d="M-3 0 L-2 -18 L2 -18 L3 0Z" fill="#6b4632"/><circle cx="-9" cy="-24" r="11" fill="#d97a35"/><circle cx="9" cy="-23" r="11" fill="#c2612c"/><circle cx="0" cy="-34" r="13" fill="#ee9a45"/><circle cx="-4" cy="-38" r="6" fill="#ffc878" opacity=".8"/>`,
    bush: sh(12) + `<path d="M-13 0 C-16 -9 -7 -13 -4 -11 C-2 -17 7 -16 7 -10 C14 -10 15 -3 12 0Z" fill="#2f8f62"/><path d="M-9 -5 C-7 -10 -2 -10 -1 -7" stroke="#6ed095" stroke-width="2" fill="none" stroke-linecap="round"/>`,
    farm: sh(30) + `<rect x="-26" y="-26" width="34" height="26" fill="#b64a43"/><path d="M-30 -25 L-9 -44 L12 -25Z" fill="#7c2f35"/><rect x="-15" y="-15" width="12" height="15" rx="1" fill="#f4e3cf"/><path d="M-15 0L-3 -15M-3 0L-15 -15" stroke="#b64a43" stroke-width="1.5"/>${win(-12, -33, 6, 6)}<path d="M13 0V-34a8 8 0 0 1 16 0V0Z" fill="#c9cfe2"/><path d="M13 -34a8 8 0 0 1 16 0Z" fill="#8b93b5"/><path d="M13 -22H29M13 -11H29" stroke="#a4abc8" stroke-width="1.2"/>`,
    house: sh(21) + `<rect x="-17" y="-24" width="34" height="24" fill="var(--c,#f0d9b8)"/><path d="M-21 -23 L0 -42 L21 -23Z" fill="var(--r,#c25a45)"/><path d="M8 -37V-45H13V-32" fill="var(--r,#c25a45)"/><rect x="-4" y="-13" width="8" height="13" rx="1" fill="#6b4632"/>${win(-13, -17, 7, 8)}${win(6, -17, 7, 8)}`,
    mill: sh(17) + `<path d="M-10 0 L-7 -36 L7 -36 L10 0Z" fill="#f3ead8"/><path d="M3 -36 L7 -36 L10 0 L4 0Z" fill="#d6c8b2"/><path d="M-9 -35 Q0 -50 9 -35Z" fill="#a7443f"/><rect x="-3" y="-10" width="6" height="10" fill="#6b4632"/>${win(-2.5, -26, 5, 6)}`,
    row: sh(38) + ['#e8a27a', '#f0cf8d', '#a9c7d8'].map((c, i) => { const x = -36 + i * 24, h = [52, 62, 47][i]; return `<rect x="${x}" y="${-h}" width="24" height="${h}" fill="${c}"/><path d="M${x - 1} ${-h} L${x + 12} ${-h - 16} L${x + 25} ${-h}Z" fill="${['#8c3b45', '#6a3f66', '#40558c'][i]}"/>` + [0, 1, 2].map(r => win(x + 4, -h + 7 + r * 13, 6, 8, (i + r) % 3) + win(x + 14, -h + 7 + r * 13, 6, 8, (i + r + 1) % 4)).join('') + `<rect x="${x + 9}" y="-9" width="7" height="9" fill="#4d3140"/>`; }).join(''),
    church: sh(26) + `<rect x="-8" y="-28" width="32" height="28" fill="#eadfd0"/><path d="M-10 -27 L8 -42 L26 -27Z" fill="#7a4660"/><rect x="-22" y="-50" width="16" height="50" fill="#f6ecdd"/><path d="M-24 -50 L-14 -78 L-4 -50Z" fill="#8a4e6b"/><circle cx="-14" cy="-40" r="4.5" fill="#ffdf94"/><path d="M-14 -43V-40H-12" stroke="#6b4632" stroke-width="1.2" fill="none"/><path d="M4 -8a4 5 0 0 1 8 0V0H4Z" fill="#6b4632"/>${win(0, -21, 4, 8)}${win(12, -21, 4, 8)}`,
    fountain: sh(20) + `<ellipse cx="0" cy="-3" rx="20" ry="7" fill="#8d94c4"/><ellipse cx="0" cy="-5" rx="16.5" ry="5" fill="#57b4e6"/><path d="M-2 -5V-19H2V-5Z" fill="#b2b8dc"/><ellipse cx="0" cy="-19" rx="8" ry="3" fill="#b2b8dc"/><path d="M0 -20Q-9 -32 -11 -8M0 -20Q9 -32 11 -8M0 -20V-29" stroke="#c9efff" stroke-width="1.7" fill="none" stroke-linecap="round" opacity=".9"/>`,
    palm: sh(14) + `<path d="M-2 0 Q3 -18 -1 -38 L3 -38 Q8 -18 4 0Z" fill="#8a5b3c"/><g fill="#2fa07a"><path d="M1 -38 Q-15 -50 -24 -34 Q-12 -40 1 -36Z"/><path d="M1 -38 Q17 -50 26 -34 Q13 -40 1 -36Z"/><path d="M1 -38 Q-7 -58 -20 -52 Q-7 -50 0 -37Z" fill="#45bd90"/><path d="M1 -38 Q9 -58 22 -52 Q9 -50 2 -37Z" fill="#45bd90"/><path d="M0 -38 Q-8 -28 -15 -22 Q-9 -36 1 -38Z" fill="#23866a"/></g><circle cx="0" cy="-35" r="2.6" fill="#6b4632"/><circle cx="4" cy="-34" r="2.6" fill="#7c5340"/>`,
    sunshade: sh(14, 4) + `<path d="M0 0V-28" stroke="#f4ead9" stroke-width="2"/><path d="M-19 -20 Q0 -46 19 -20 Q0 -26 -19 -20Z" fill="#ff7b6b"/><path d="M-7 -23.5 Q-5 -34 0 -36 Q5 -34 7 -23.5 Q0 -25.5 -7 -23.5Z" fill="#fff3e2"/><path d="M5 -2 L22 -7" stroke="#6bd0e0" stroke-width="5" stroke-linecap="round"/>`,
    lighthouse: `<path d="M-26 2 Q-20 -9 -6 -8 Q8 -14 22 -5 Q28 0 24 4 Q0 10 -26 2Z" fill="#59627f"/><path d="M-9 -7 L-6 -58 H6 L9 -7Z" fill="#fbf4ea"/><path d="M-8 -22 L-7.2 -34 H7.2 L8 -22Z M-6.6 -46 L-6 -56 H6 L6.6 -46Z" fill="#e25c55"/><rect x="-6" y="-69" width="12" height="11" rx="1" fill="#ffe9a8"/><path d="M-8 -69 Q0 -80 8 -69Z" fill="#b13f45"/><rect x="-9" y="-59" width="18" height="2.5" fill="#303762"/>`,
    boat: `<path d="M-17 -6 H17 L11 3 H-11Z" fill="#f4ead9"/><path d="M-15 -2.5 H15" stroke="#e25c55" stroke-width="2"/><path d="M0 -8V-40" stroke="#dfd3c0" stroke-width="2"/><path d="M2 -39 Q18 -22 15 -10 H2Z" fill="#fff"/><path d="M-2 -34 Q-13 -20 -12 -10 H-2Z" fill="#ffc4a0"/><path d="M-22 6 Q-11 2 0 6 T22 6" stroke="#bfe9f7" stroke-width="1.5" fill="none" opacity=".7"/>`,
    shell: `<path d="M-6 0 Q0 -11 6 0 Q0 3 -6 0Z" fill="#ffc4b4"/><path d="M0 -7V0M-3 -5 L-1 0M3 -5 L1 0" stroke="#e08f86" stroke-width="1"/>`,
    pine: sh(15) + `<rect x="-2.5" y="-8" width="5" height="8" fill="#5d4033"/><path d="M0 -54 L11 -34 H6 L14 -20 H8 L17 -7 H-17 L-8 -20 H-14 L-6 -34 H-11Z" fill="#2b6b75" stroke="#2b6b75" stroke-width="2" stroke-linejoin="round"/><path d="M0 -55 L8 -40 Q0 -43 -8 -40Z M-12 -20.5 Q0 -27 6 -23 L14 -20 L8 -18Z" fill="#f4f8ff"/>`,
    peak: `<path d="M-60 0 L-18 -62 Q-12 -70 -6 -62 L10 -40 L20 -52 Q26 -58 32 -50 L64 0Z" fill="#5b679f"/><path d="M-12 -68 Q-9 -68 -6 -62 L10 -40 L20 -52 Q26 -58 32 -50 L64 0 H14 Q2 -30 -12 -68Z" fill="#46518a"/><path d="M-30 -44 L-18 -62 Q-12 -70 -6 -62 L4 -48 L-4 -43 L-11 -50 L-18 -42Z M14 -45 L20 -52 Q26 -58 32 -50 L40 -38 L32 -42 L25 -36Z" fill="#f6faff"/>`,
    cabin: sh(21) + `<rect x="-17" y="-20" width="34" height="20" fill="#8f5a3c"/><path d="M-17 -14H17M-17 -8H17" stroke="#734430" stroke-width="1.3"/><path d="M-22 -18 L0 -38 L22 -18Z" fill="#f4f8ff"/><path d="M-22 -18 L0 -38 L22 -18 L18 -17 L0 -32 L-18 -17Z" fill="#c9d6f2"/>${win(-12, -15, 8, 8)}<rect x="3" y="-13" width="8" height="13" rx="1" fill="#4d2f26"/><path d="M10 -31V-41H14V-27" fill="#6d6f8c"/>`,
    snowman: sh(9) + `<circle cx="0" cy="-8" r="8.5" fill="#f6faff"/><circle cx="0" cy="-20" r="6" fill="#fff"/><path d="M0 -20 L7 -18.5 L0 -17.8Z" fill="#ff922b"/><circle cx="-2" cy="-22" r=".9"/><circle cx="2" cy="-22" r=".9"/><path d="M-6 -14.5 Q0 -12 6 -14.5 L7 -9" stroke="#e25c55" stroke-width="2.6" fill="none" stroke-linecap="round"/>`,
    rock: sh(10) + `<path d="M-11 0 L-7 -9 L2 -12 L10 -5 L11 0Z" fill="#7d86b3"/><path d="M-7 -9 L2 -12 L10 -5 L0 -7Z" fill="#a9b2d8"/>`
  };
  // the side trips: a place each (their sheet)
  const PLACES = {
    detective: `<ellipse cx="48" cy="87" rx="38" ry="7" fill="#0a0c22" opacity=".3"/><rect x="12" y="16" width="52" height="40" rx="5" fill="#40558c"/><rect x="16" y="20" width="44" height="32" rx="3" fill="#e9ecf8"/><path d="M22 28H44M22 35H52M22 42H38" stroke="#9aa6cf" stroke-width="3" stroke-linecap="round"/><path d="M22 56V86M54 56V86" stroke="#2c3b66" stroke-width="4"/><path d="M66 66L82 84" stroke="#8a5b3c" stroke-width="9" stroke-linecap="round"/><circle cx="56" cy="54" r="17" fill="#bfe6f5" opacity=".88"/><circle cx="56" cy="54" r="17" fill="none" stroke="#ffd43b" stroke-width="5"/><path d="M47 49Q50 43 57 43" stroke="#fff" stroke-width="3.5" fill="none" stroke-linecap="round"/><path d="M52 62a4 4 0 1 1 5-5l5-5M59 55l2.5 2.5" stroke="#7a4660" stroke-width="2.8" fill="none" stroke-linecap="round"/>`,
    circle: `<ellipse cx="48" cy="87" rx="42" ry="8" fill="#0a0c22" opacity=".3"/><ellipse cx="48" cy="78" rx="30" ry="9" fill="#e0588f"/><ellipse cx="48" cy="75" rx="30" ry="9" fill="#ff9dbd"/><g><circle cx="20" cy="50" r="10" fill="#ffd3a8"/><path d="M10 50a10 10 0 0 1 20 0q-5-5-10-4t-10 4z" fill="#6b3f2a"/><path d="M9 78q0-17 11-17t11 17z" fill="#38c9a7"/><circle cx="76" cy="50" r="10" fill="#c98f63"/><path d="M66 49a10 10 0 0 1 20 0q-9-1-12-5-2 4-8 5z" fill="#2a1c16"/><path d="M65 78q0-17 11-17t11 17z" fill="#ffd43b"/><circle cx="48" cy="40" r="10.5" fill="#f2bd8c"/><path d="M37.5 42a10.5 10.5 0 1 1 21 0q-2-8-10-8t-11 8z" fill="#b3532e"/><path d="M36 70q0-18 12-18t12 18z" fill="#7f5ff5"/></g><path d="M44 12q4-6 8 0q4 5-4 11q-8-6-4-11z" fill="#ff6b6b"/>`,
    shuttle: `<ellipse cx="48" cy="87" rx="38" ry="7" fill="#0a0c22" opacity=".3"/><circle cx="68" cy="26" r="15" fill="#ffd43b"/><path d="M68 4v-3M68 51v-3M90 26h3M46 26h-3M84 10l2-2M52 42l-2 2M84 42l2 2M52 10l-2-2" stroke="#ffd43b" stroke-width="4" stroke-linecap="round"/><path d="M16 44H66V64Q66 82 48 82H34Q16 82 16 64Z" fill="#fff"/><path d="M52 44H66V64Q66 82 48 82H44Q54 78 54 64Z" fill="#d5dcf5"/><path d="M66 50h6a9 9 0 0 1 0 18h-7" fill="none" stroke="#fff" stroke-width="5"/><ellipse cx="41" cy="44" rx="25" ry="6" fill="#7a4a2e"/><path d="M32 34q-5-5 0-10t0-10M44 34q-5-5 0-10t0-10" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round" opacity=".8"/>`,
    swipe: `<ellipse cx="48" cy="87" rx="42" ry="8" fill="#0a0c22" opacity=".3"/><rect x="14" y="36" width="68" height="50" rx="4" fill="#ffd9e6"/><rect x="66" y="36" width="16" height="50" fill="#e8a9c2"/><path d="M8 38 Q48 12 88 38Z" fill="#e0588f"/><path d="M8 38 H88 V46 Q83 52 78 46 Q73 52 68 46 Q63 52 58 46 Q53 52 48 46 Q43 52 38 46 Q33 52 28 46 Q23 52 18 46 Q13 52 8 46Z" fill="#fff"/><path d="M18 38 H28 V46 Q23 52 18 46ZM38 38H48V46Q43 52 38 46ZM58 38H68V46Q63 52 58 46ZM78 38H88V46Q83 52 78 46Z" fill="#ff7aa8"/><rect x="22" y="57" width="24" height="18" rx="2" fill="#ffe9a8"/><circle cx="29" cy="67" r="4" fill="#7a4660"/><circle cx="39" cy="67" r="4" fill="#40558c"/><path d="M24 75Q29 69 34 75ZM34 75Q39 69 44 75Z" fill="#5b3a56"/><rect x="54" y="57" width="15" height="29" rx="2" fill="#a53a69"/><circle cx="66" cy="72" r="1.3" fill="#ffe9a8"/><path d="M48 26 C38 18 40 6 48 12 C56 6 58 18 48 26Z" fill="#ff5c93" stroke="#fff" stroke-width="2"/>`,
    market: `<ellipse cx="48" cy="87" rx="42" ry="8" fill="#0a0c22" opacity=".3"/><path d="M16 36V86M80 36V86" stroke="#8a5b3c" stroke-width="4"/><rect x="12" y="62" width="72" height="24" rx="3" fill="#b5713f"/><path d="M12 70H84" stroke="#94572d" stroke-width="2"/><g><circle cx="22" cy="58" r="6" fill="#ff6b5e"/><circle cx="33" cy="58" r="6" fill="#ff6b5e"/><circle cx="27" cy="50" r="6" fill="#ff8a7a"/><circle cx="46" cy="58" r="6" fill="#ffa43b"/><circle cx="57" cy="58" r="6" fill="#ffa43b"/><circle cx="51" cy="50" r="6" fill="#ffbf69"/><path d="M66 62 Q65 48 72 46 Q80 48 79 62Z" fill="#59c26f"/></g><path d="M12 18 H84 L92 38 H4Z" fill="#fff3e2"/><path d="M12 18H24L18 38H4ZM36 18H48V38H33ZM60 18H72L78 38H63Z" fill="#ff922b"/><path d="M4 38 Q11 47 18 38 Q26 47 33 38 Q40 47 48 38 Q56 47 63 38 Q70 47 78 38 Q85 47 92 38Z" fill="#e87f1c"/>`,
    tales: `<ellipse cx="48" cy="87" rx="44" ry="8" fill="#0a0c22" opacity=".3"/><rect x="6" y="30" width="84" height="48" rx="12" fill="#5b45b8"/><path d="M6 58H90V66Q90 78 78 78H18Q6 78 6 66Z" fill="#46349a"/><rect x="6" y="54" width="84" height="4" fill="#ffd43b"/><path d="M14 30 Q48 18 82 30Z" fill="#7a62dd"/><rect x="15" y="38" width="17" height="13" rx="3" fill="#ffe9a8"/><rect x="39.5" y="38" width="17" height="13" rx="3" fill="#ffe9a8"/><rect x="64" y="38" width="17" height="13" rx="3" fill="#ffe9a8"/><path d="M41 49 Q48 44 48 49 Q48 44 55 49V43Q48 39 48 43Q48 39 41 43Z" fill="#7a4660"/><circle cx="24" cy="80" r="7" fill="#23264f"/><circle cx="72" cy="80" r="7" fill="#23264f"/><circle cx="24" cy="80" r="2.5" fill="#aab2dd"/><circle cx="72" cy="80" r="2.5" fill="#aab2dd"/><path d="M76 4 A9 9 0 1 0 86 16 A7.5 7.5 0 0 1 76 4Z" fill="#ffe9a8"/>`,
    time: `<ellipse cx="48" cy="87" rx="30" ry="7" fill="#0a0c22" opacity=".3"/><path d="M30 86 L33 34 H63 L66 86Z" fill="#cfe9ee"/><path d="M54 34H63L66 86H56Z" fill="#9cc7d1"/><path d="M27 36 L48 6 L69 36Z" fill="#1f8aa0"/><circle cx="48" cy="47" r="13" fill="#fff"/><circle cx="48" cy="47" r="13" fill="none" stroke="#1f8aa0" stroke-width="3"/><path d="M48 39V47L54 50" stroke="#17324d" stroke-width="2.6" fill="none" stroke-linecap="round"/><path d="M42 86V74a6 6 0 0 1 12 0V86Z" fill="#17566b"/>`
  };
  const IC = {
    friends: '<path d="M8.5 11.5a3.2 3.2 0 1 0 0-6.4 3.2 3.2 0 0 0 0 6.4ZM15.5 11.5a3.2 3.2 0 1 0 0-6.4 3.2 3.2 0 0 0 0 6.4ZM2.8 19c.3-3.3 2.6-5.4 5.7-5.4 1.4 0 2.6.4 3.5 1.2.9-.8 2.1-1.2 3.5-1.2 3.1 0 5.4 2.1 5.7 5.4Z" fill="currentColor"/>',
    mystery: '<path d="M4 5h16a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-8l-5 4v-4H4a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2Z" fill="currentColor"/><path d="M6.5 9.5h11M6.5 13h7" stroke="var(--on,#5f3dc4)" stroke-width="1.9" stroke-linecap="round"/>',
    talk: '<path d="M3.5 3h10A1.5 1.5 0 0 1 15 4.5v6A1.5 1.5 0 0 1 13.5 12H8l-4 3v-3h-.5A1.5 1.5 0 0 1 2 10.5v-6A1.5 1.5 0 0 1 3.5 3Z" fill="currentColor" opacity=".75"/><path d="M10.5 9.5h10A1.5 1.5 0 0 1 22 11v6a1.5 1.5 0 0 1-1.5 1.5H20v3l-4-3h-5.5A1.5 1.5 0 0 1 9 17v-6a1.5 1.5 0 0 1 1.5-1.5Z" fill="currentColor"/>',
    tales: '<path d="M11 6.2C9 4.6 6 4 2.5 4.3v13.5c3.5-.3 6.5.3 8.5 1.9zM13 6.2c2-1.6 5-2.2 8.5-1.9v13.5c-3.5-.3-6.5.3-8.5 1.9z" fill="currentColor"/>',
    check: '<path d="M5 12.5l4.6 4.5L19 7.5" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/>',
    again: '<path d="M19 12a7 7 0 1 1-2.3-5.2" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/><path d="M19.5 3v4.8h-4.8" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>',
    go: '<path d="M9 5l7 7-7 7" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>',
    train: '<rect x="5" y="3" width="14" height="14" rx="3.5" fill="none" stroke="currentColor" stroke-width="2.3"/><path d="M8 21l2-4M16 21l-2-4M5 11h14" stroke="currentColor" stroke-width="2.3" stroke-linecap="round"/>',
    map: '<path d="M3 6.5l6-2.5 6 2.5 6-2.5v13.5l-6 2.5-6-2.5-6 2.5zM9 4v13.5M15 6.5V20" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>',
    ticket: '<path d="M3 7a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v2.6a2.4 2.4 0 0 0 0 4.8V17a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-2.6a2.4 2.4 0 0 0 0-4.8z" fill="currentColor"/><path d="M14.5 8v1.5M14.5 11.3v1.5M14.5 14.5V16" stroke="#ff922b" stroke-width="1.8" stroke-linecap="round"/>'
  };
  const ic = (k, z) => '<svg viewBox="0 0 24 24" width="' + (z || 24) + '" height="' + (z || 24) + '" aria-hidden="true">' + IC[k] + '</svg>';
  // ---- the train, from above, its nose at the right: a little steam engine and its carriages, each turning on the line by itself
  const WHEEL = x => '<rect x="' + (x - 6) + '" y="-19" width="12" height="38" rx="2.5" fill="#1b1d3d"/>';
  const LOCO = '<svg class="km-car km-loco" width="170" height="68" viewBox="-40 -34 170 68" aria-hidden="true"><path class="km-beam" d="M34 -6L126 -31Q132 0 126 31L34 6Z" fill="url(#kmBeam)"/>' +
    '<rect x="-36" y="-13" width="74" height="35" rx="12" fill="#070920" opacity=".34"/>' + [-22, -5, 11].map(WHEEL).join('') + '<rect x="-33" y="-15.5" width="61" height="31" rx="4" fill="#a92a3d"/>' +
    '<g class="km-rod" fill="none" stroke="#f1f3ff" stroke-width="2.3" stroke-linecap="round"><path d="M-22 -17H9"/><path d="M-22 17H9"/></g>' +
    '<path d="M27 -14.5L41 -6.5Q43.5 0 41 6.5L27 14.5Z" fill="#c92f45"/><path d="M30 -9.5L40 -4.2M30 9.5L40 4.2" stroke="#ffc2b8" stroke-width="1.7" stroke-linecap="round"/><rect x="24.5" y="-16.5" width="5" height="33" rx="2.5" fill="#f0546a"/><circle cx="27" cy="-12.6" r="2.4" fill="#ffe9a8"/><circle cx="27" cy="12.6" r="2.4" fill="#ffe9a8"/>' +
    '<rect x="-12" y="-11.5" width="36" height="23" rx="7" fill="url(#kmBoil)"/><path d="M14 -11.5H19Q28.5 -11 28.5 0T19 11.5H14Z" fill="url(#kmSmoke)"/>' +
    '<path d="M-6.5 -11.4Q-4.5 0 -6.5 11.4M5 -11.4Q7 0 5 11.4M14 -11.4Q16 0 14 11.4" fill="none" stroke="#ffd43b" stroke-width="2.4"/>' +
    '<circle cx="-.4" cy="0" r="4.8" fill="#b97b00"/><circle cx="-.4" cy="-.5" r="4" fill="#ffd43b"/><circle cx="-1.6" cy="-1.9" r="1.5" fill="#fffbe0"/>' +
    '<circle cx="21" cy="0" r="6.4" fill="#ffd43b"/><circle cx="21" cy="0" r="4.3" fill="#05061a"/><circle class="km-fire" cx="21" cy="0" r="2.6" fill="#ff922b"/><circle cx="35.5" cy="0" r="4" fill="#ffd43b"/><circle cx="36" cy="0" r="2.7" fill="#fffbe0"/>' +
    '<rect x="-35" y="-17" width="26" height="34" rx="6" fill="#3c2a9c"/><rect x="-33.5" y="-15.5" width="23" height="31" rx="5" fill="url(#kmRoof)"/><path d="M-33 -6H-11M-33 6H-11" stroke="#4630a8" stroke-width="1.4" opacity=".6"/><rect x="-27" y="-3.8" width="10" height="7.6" rx="2.6" fill="#ffd43b"/><rect x="-25.2" y="-2" width="6.4" height="4" rx="1.4" fill="#a86f00"/><path d="M-28 -12.6H-15" stroke="#fff" stroke-width="1.8" stroke-linecap="round" opacity=".65"/></svg>';
  const WAGON = (a, b) => '<svg class="km-car" width="80" height="68" viewBox="-40 -34 80 68" aria-hidden="true"><path d="M24 0H36" stroke="#1a1c3e" stroke-width="4.5" stroke-linecap="round"/><rect x="-27" y="-12" width="55" height="34" rx="9" fill="#070920" opacity=".34"/>' + WHEEL(-16) + WHEEL(16) +
    '<rect x="-27" y="-16.5" width="54" height="33" rx="6.5" fill="' + b + '"/>' + [-21, -10, 1, 12].map(x => '<rect x="' + x + '" y="-15" width="8" height="4.4" rx="1.6" fill="#ffeeb0"/><rect x="' + x + '" y="10.6" width="8" height="4.4" rx="1.6" fill="#ffeeb0"/>').join('') +
    '<rect x="-25.5" y="-10" width="51" height="20" rx="6" fill="' + a + '"/><rect x="-25.5" y="-10" width="51" height="20" rx="6" fill="url(#kmShade)"/><path d="M-12.5 -9.5V9.5M12.5 -9.5V9.5" stroke="' + b + '" stroke-width="1.4" opacity=".6"/><path d="M-20 -6.6H20" stroke="#fff" stroke-width="1.7" stroke-linecap="round" opacity=".7"/><rect x="-5.5" y="-3" width="11" height="6" rx="2.4" fill="' + b + '"/><rect x="-3.5" y="-1.4" width="7" height="2.8" rx="1.4" fill="#fff" opacity=".45"/></svg>';
  const DEFS = '<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs><linearGradient id="kmBeam" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stop-color="#fff3b8" stop-opacity=".62"/><stop offset="1" stop-color="#fff3b8" stop-opacity="0"/></linearGradient><linearGradient id="kmBoil" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#6a4be0"/><stop offset=".3" stop-color="#b7a3ff"/><stop offset=".55" stop-color="#8566f2"/><stop offset="1" stop-color="#4a30b5"/></linearGradient><linearGradient id="kmSmoke" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#2c3063"/><stop offset=".3" stop-color="#6a70ad"/><stop offset=".6" stop-color="#30346b"/><stop offset="1" stop-color="#15183c"/></linearGradient><linearGradient id="kmRoof" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#9a80ff"/><stop offset=".45" stop-color="#7b5bf0"/><stop offset="1" stop-color="#5a3fd0"/></linearGradient><linearGradient id="kmShade" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".3"/><stop offset=".4" stop-color="#fff" stop-opacity="0.01"/><stop offset="1" stop-color="#000" stop-opacity=".22"/></linearGradient>' +
    Object.keys(THINGS).map(k => '<symbol id="kmt-' + k + '" overflow="visible">' + THINGS[k] + '</symbol>').join('') + '</defs></svg>';
  const th = (n, s) => '<svg class="km-th" width="1" height="1" aria-hidden="true"><use href="#kmt-' + n + '" transform="scale(' + s + ')"/></svg>';

  let live = null;   // the map on the screen
  // o: { V: the path (KW_PATHV.view), P: KW_PATHV, pic(i), info(i, k): { name, hint }, trips: [{ kind, name, hint, off, isNew }], seen: { id, n } | null (the train when
  // the map was last seen), was: { id, f, m } | null (a station's numbers before the ride), focus: a station (ridden again) or -1, wait: ms before
  // anything moves, ride(i, k), trip(j), go(i), again(), later(ms, f), AU, spark(el), unlocked }
  function show(host, o) {
    if (!document.getElementById('kmCss')) { const s = document.createElement('style'); s.id = 'kmCss'; s.textContent = CSS; document.head.appendChild(s); }
    const V = o.V, ST = V.st, N = ST.length, P = o.P, AU = o.AU, CALM = still(), dir = getComputedStyle(document.body).direction;
    const box = document.createElement('div'); box.className = 'km';
    box.innerHTML = '<div class="km-sc" dir="ltr"><div class="km-world">' + DEFS + '<div class="km-bands"></div><div class="km-lines"></div><div class="km-cars">' + WAGON('#ffc078', '#d9480f') + WAGON('#8ce9cf', '#0c8569') + LOCO + '</div><div class="km-sts"></div></div></div>' +
      '<button type="button" class="km-where"></button><button type="button" class="km-find" hidden></button>' + (o.trips.length ? '<button type="button" class="km-bag">' + ic('ticket', 28) + '<span>' + esc(T('Side trips')) + '</span>' + (o.trips.some(t => t.fresh) ? '<em>' + esc(T('NEW')) + '</em>' : '') + '</button>' : '');
    host.appendChild(box);
    const $ = s => box.querySelector(s), $$ = (s, r) => Array.from((r || box).querySelectorAll(s));
    const sc = $('.km-sc'), world = $('.km-world'), bands = $('.km-bands'), lines = $('.km-lines'), sts = $('.km-sts'), cars = $$('.km-car'), order = [cars[2], cars[1], cars[0]];   // (the first is the locomotive)
    const W = sc.clientWidth || 390, A = Math.min(120, W * .235), side = i => i % 2 ? 1 : -1, first = i => !i || ST[i - 1].line !== ST[i].line;
    // ---- where things stand
    const v = []; let y0 = HEAD + B; for (let i = 0; i < N; i++) { if (first(i)) y0 += GATE; v.push(y0); y0 += H; }
    const HT = v[N - 1] + END + TAIL, hOf = i => (i < N - 1 ? v[i + 1] - v[i] : H), at = V.at;
    world.style.height = HT + 'px';
    const xAt = (i, d) => W / 2 + side(i) * A * Math.cos(Math.PI * clamp(d / hOf(i), 0, 1));
    const iOf = q => { let a = 0, b = N - 1; while (a < b) { const m = (a + b + 1) >> 1; if (v[m] <= q) a = m; else b = m - 1; } return a; };
    const spot = q => { const i = iOf(q), h = hOf(i), d = q - v[i], dx = d <= 0 ? 0 : -side(i) * A * Math.PI / h * Math.sin(Math.PI * clamp(d / h, 0, 1)); return [xAt(i, d), q, Math.atan2(1, dx), 1 / Math.hypot(1, dx)]; };
    const memo = {}, way = (i, off, a, b) => { const h = hOf(i), k = side(i) + '|' + h + '|' + off + '|' + a + '|' + b; if (memo[k]) return memo[k]; let d = ''; for (let q = 0; q <= 26; q++) { const y = a + (b - a) * q / 26, c = Math.PI * clamp(y / h, 0, 1), x = W / 2 + side(i) * A * Math.cos(c), dx = -side(i) * A * Math.PI / h * Math.sin(c), n = Math.hypot(1, dx); d += (q ? 'L' : 'M') + (x + off / n).toFixed(1) + ' ' + (y - off * dx / n).toFixed(1); } return (memo[k] = d); };
    // ---- a station: its numbers, its steps, how it stands
    const over = {};   // a station shown as it was before the ride, until its change is played: { steps: done of them, num: [friends, met], st: 'ahead' … }
    const num = i => { const p = P.prog(i), z = over[i] && over[i].num; return { f: z ? z[0] : p.fr, m: z ? z[1] : p.met - p.fr, t: p.tot }; };
    const steps = i => { const l = P.steps(i), z = over[i]; return l.map((x, k) => ({ k: x.k, done: z && z.steps != null ? k < z.steps : x.done, n: P.ridden(ST[i].id, x.k) })); };
    const next = i => steps(i).findIndex(x => !x.done);
    const state = i => (over[i] && over[i].st) || (i === at ? 'cur' : P.passed(i) ? (num(i).f >= num(i).t ? 'gold' : 'pass') : i < at ? 'skip' : 'ahead');
    const feel = i => { const c = num(i), q = c.f / Math.max(1, c.t); return q >= 1 ? T('You know every word') : q > .72 ? T('You know it well') : q > .45 ? T('Getting there') : P.passed(i) ? T('Worth another ride') : c.f + c.m || i === at ? T('Just started') : T('Not visited yet'); };
    const ringOf = i => { const c = num(i); return '--f:' + (c.f / Math.max(1, c.t) * 360).toFixed(1) + 'deg;--m:' + ((c.f + c.m) / Math.max(1, c.t) * 360).toFixed(1) + 'deg'; };
    // (the owner) met: every word met, the friends among them too, as in the game's header (c.m: met and not a friend yet)
    const counts = i => { const c = num(i); return '<span class="km-ct"><b class="f">' + c.f + '</b> ' + esc(T('friends')) + ' <b class="m">' + (c.f + c.m) + '</b> ' + esc(T('met')) + ' <b class="t">' + c.t + '</b> ' + esc(T('words')) + '</span>'; };
    const lineOf = l => ST.map((s, i) => i).filter(i => ST[i].line === l), no = i => i - ST.findIndex(s => s.line === ST[i].line) + 1;
    const level = l => lineOf(l).reduce((a, i) => { const c = num(i); return [a[0] + c.f, a[1] + c.t]; }, [0, 0]);
    const stepIc = (i, k) => (k === 'tales' && P.talk(ST[i].id) ? 'talk' : k);
    // ---- only the stations near the view are there
    const on = {};
    const top = i => (i ? v[i] - B - (first(i) ? GATE : 0) : 0), bot = i => (i < N - 1 ? top(i + 1) : HT);
    function add(i) {
      const l = ST[i].line % 4, s = side(i), x = W / 2 + s * A, nd = steps(i), end = i === N - 1 ? END - 30 : hOf(i), a0 = i ? 0 : -v[0], e = on[i] = {};
      e.band = document.createElement('div'); e.band.className = 'km-band'; e.band.style.cssText = 'top:' + top(i) + 'px;height:' + (bot(i) - top(i) + 1) + 'px;z-index:' + i;
      e.band.innerHTML = (i ? '<svg class="km-edge" viewBox="0 0 390 30" preserveAspectRatio="none"><path d="' + WAVE[i % 3] + '"/></svg>' : '') + '<i class="km-glow" style="left:' + [-18, 30, 8][i % 3] + '%;top:' + [8, 34, 52][i % 3] + '%"></i><i class="km-glow two" style="left:' + [46, -30, 52][i % 3] + '%;top:' + [58, 66, 6][i % 3] + '%"></i>';
      e.ln = document.createElement('div'); e.ln.className = 'km-ln'; e.ln.style.top = v[i] + 'px';
      e.ln.innerHTML = '<svg width="' + W + '" height="1" aria-hidden="true"><path class="bed" d="' + way(i, 0, a0, end) + '"/><path class="ties" d="' + way(i, 0, a0, end) + '"/><path class="ra" d="' + way(i, 8, a0, end) + '"/><path class="ra" d="' + way(i, -8, a0, end) + '"/><path class="lit" pathLength="100" d="' + way(i, 0, a0, end) + '"/></svg>'; e.lit = e.ln.querySelector('.lit'); e.span = [a0, end];
      e.g = document.createElement('div'); e.g.style.top = v[i] + 'px';
      const pal = [['#f0d9b8', '#c25a45'], ['#f7e6c8', '#8a4e6b'], ['#cfe0e6', '#40558c']][i % 3];
      e.g.innerHTML = '<i class="km-hero" style="left:' + (W / 2 - s * W * .3) + 'px;top:262px;--c:' + pal[0] + ';--r:' + pal[1] + '">' + th(KIT[l][i % 5], 1.12) + '</i><i class="km-hero" style="left:' + (W / 2 + s * W * .33) + 'px;top:496px">' + th(SMALL[l][i % 3], .95) + '</i>' +
        (first(i) ? '<div class="km-gate" dir="' + dir + '" style="top:' + (-B - GATE / 2 - 32) + 'px"><b>' + esc(V.lines[ST[i].line]) + '</b><small></small></div>' : '') +
        '<button type="button" class="km-disc" data-i="' + i + '" style="left:' + x + 'px" aria-label="' + esc(ST[i].name) + '">' + o.pic(i) + '</button><button type="button" class="km-lbl" dir="' + dir + '" data-i="' + i + '" tabindex="-1" style="' + (s < 0 ? 'left:' + (x + 63) + 'px;right:8px;text-align:left' : 'right:' + (W - x + 63) + 'px;left:8px;text-align:right') + '"></button>' +
        nd.map((q, k) => '<button type="button" data-i="' + i + '" data-k="' + k + '" style="left:' + xAt(i, STOP[k]) + 'px;top:' + STOP[k] + 'px" aria-label="' + esc(ST[i].name + ': ' + o.info(i, q.k).name) + '"></button>').join('');
      e.disc = e.g.querySelector('.km-disc'); e.lbl = e.g.querySelector('.km-lbl'); e.nd = $$('[data-k]', e.g);
      bands.appendChild(e.band); lines.appendChild(e.ln); sts.appendChild(e.g); draw(i); lit(i);
    }
    function draw(i) {
      const e = on[i]; if (!e) return; const st = state(i), nd = steps(i), nx = nd.findIndex(x => !x.done), nm = e.g.querySelector('.km-go');
      e.g.className = 'km-g ' + st; e.band.classList.toggle('dim', st === 'ahead'); e.band.style.setProperty('--b', st === 'ahead' ? mix(FIELD[i % 7], DARK, .45) : FIELD[i % 7]);
      const r = ringOf(i).split(';'); r.forEach(x => { const q = x.split(':'); e.disc.style.setProperty(q[0], q[1]); });
      e.lbl.innerHTML = '<b>' + esc(ST[i].name) + '</b>' + (st === 'ahead' && !num(i).f && !num(i).m ? '<small>' + esc(ST[i].goal) + '</small>' : counts(i) + '<small>' + esc(feel(i)) + '</small>');
      e.nd.forEach((b, k) => { const s = nd[k]; if (!s) return; const now = st === 'cur' && k === nx; b.className = 'km-nd ' + (s.done ? 'done' : now ? 'now' : 'no'); b.innerHTML = ic(stepIc(i, s.k), now ? 31 : 25) + (!s.done ? '' : s.n > 1 ? '<em>×' + s.n + '</em>' : '<em class="c">' + ic('check', 13) + '</em>'); });
      if (nm) nm.remove();
      if (st === 'cur' && nx >= 0 && !over[i]) {   // the next ride's name, a part of its button: one tap, as ever
        const f = o.info(i, nd[nx].k), x = xAt(i, STOP[nx]), left = x < W / 2 + (nx === 1 ? 1 : 0), b = document.createElement('button');
        b.type = 'button'; b.className = 'km-go'; b.dataset.i = i; b.dataset.k = nx; b.dir = dir; b.style.cssText = 'top:' + STOP[nx] + 'px;' + (left ? 'left:' + (x + 47) + 'px;max-width:' + (W - x - 59) + 'px' : 'right:' + (W - x + 47) + 'px;max-width:' + (x - 59) + 'px'); b.innerHTML = '<b>' + esc(f.name) + '</b><small>' + esc(f.hint) + '</small>';
        e.g.appendChild(b);
      }
      const g = e.g.querySelector('.km-gate small'); if (g) { const c = level(ST[i].line); g.textContent = c[0] ? T('{a} of {b} words are friends', { a: c[0], b: c[1] }) : T('{a} stations, {b} words', { a: lineOf(ST[i].line).length, b: c[1] }); }
    }
    function lit(i) { const e = on[i]; if (!e) return; const x = clamp((tq - v[i] - e.span[0]) / (e.span[1] - e.span[0]) * 100, 0, 100).toFixed(2); if (e.lx === x) return; e.lx = x; e.lit.setAttribute('stroke-dasharray', x + ' 200'); e.lit.style.opacity = +x ? 1 : 0; }
    function near() {
      const a = sc.scrollTop - sc.clientHeight * 1.2, b = sc.scrollTop + sc.clientHeight * 2.2;
      Object.keys(on).forEach(i => { if (bot(+i) < a - 600 || top(+i) > b + 600) { const e = on[i]; e.band.remove(); e.ln.remove(); e.g.remove(); delete on[i]; } });
      for (let i = iOf(Math.max(0, a)); i < N && top(i) < b; i++) if (!on[i]) add(i);
    }
    // ---- the train
    const L = [0, 66, 126]; let tq = 0, puffAt = 0;
    const rest = (i, k) => v[i] + (k < 0 ? END : STOP[k] - 80);
    function train(q) {
      tq = q; let c = q;
      order.forEach((e, k) => { if (k) { const d = L[k] - L[k - 1]; c -= d * spot(c - d / 2)[3]; } const p = spot(c); e.style.transform = 'translate(' + p[0].toFixed(1) + 'px,' + p[1].toFixed(1) + 'px) rotate(' + (p[2] * 57.2958).toFixed(1) + 'deg)'; });
      Object.keys(on).forEach(i => lit(+i));
    }
    function puff() { const p = spot(tq + 20), e = document.createElement('i'); e.className = 'km-puff'; e.style.left = p[0] + 'px'; e.style.top = p[1] + 'px'; world.appendChild(e); const a = (Math.random() - .5) * 46, z = 1.5 + Math.random(); e.animate([{ transform: 'translate(-50%,-50%) scale(.35)', opacity: .8 }, { transform: 'translate(calc(-50% + ' + a.toFixed(0) + 'px),calc(-50% - 34px)) scale(' + z.toFixed(2) + ')', opacity: 0 }], { duration: 1150, easing: 'cubic-bezier(.2,.6,.4,1)' }).onfinish = () => e.remove(); }
    const camTop = q => clamp(q - sc.clientHeight * .52, 0, Math.max(0, HT - sc.clientHeight));
    const ease = x => (x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
    const tween = (ms, f) => new Promise(res => { if (CALM || !ms) { f(1); return res(); } const t0 = performance.now(), g = t => { if (!box.isConnected) return; const x = clamp((t - t0) / ms, 0, 1); f(ease(x)); if (x < 1) requestAnimationFrame(g); else res(); }; requestAnimationFrame(g); });
    const wait = ms => new Promise(r => o.later(CALM ? Math.min(ms, 60) : ms, r));
    const camera = (q, ms) => { const a = sc.scrollTop, b = camTop(q); return tween(ms, e => { sc.scrollTop = a + (b - a) * e; near(); }); };
    const chuff = n => { for (let k = 0; k < n; k++) { AU.noise(.09, .05, 'bandpass', k % 2 ? 900 : 1300, 0, k * .17); if (k % 2) AU.sweep(78, 60, .06, .08, 'sine', k * .17); } };
    function run(to, ms) { const a = tq, s0 = sc.scrollTop; box.classList.add('km-run'); chuff(Math.round(ms / 175)); return tween(ms, e => { train(a + (to - a) * e); const m = Math.min(1, e * 2.5); sc.scrollTop = s0 + (camTop(tq) - s0) * m; near(); const t = performance.now(); if (!CALM && t - puffAt > 130 && e > .02 && e < .97) { puffAt = t; puff(); } }).then(() => box.classList.remove('km-run')); }
    // ---- small rewards
    const hit = e => { if (!e) return; e.classList.remove('km-hit'); void e.offsetWidth; e.classList.add('km-hit'); };
    function sparks(el, n) {
      if (CALM || !el) return; const r = el.getBoundingClientRect(), b = box.getBoundingClientRect(), C = ['#ffd43b', '#b197fc', '#fff', '#ff9ec1'];
      for (let k = 0; k < n; k++) { const e = document.createElement('i'), a = k / n * 6.283 + Math.random() * .4, d = 46 + Math.random() * 60; e.className = 'km-spk'; e.style.cssText = 'left:' + (r.left + r.width / 2 - b.left) + 'px;top:' + (r.top + r.height / 2 - b.top) + 'px;background:' + C[k % 4]; box.appendChild(e); e.animate([{ transform: 'translate(-50%,-50%) scale(1)', opacity: 1 }, { transform: 'translate(' + Math.cos(a) * d + 'px,' + (Math.sin(a) * d + 26) + 'px) scale(.3)', opacity: 0 }], { duration: 760 + Math.random() * 400, easing: 'cubic-bezier(.15,.7,.4,1)' }).onfinish = () => e.remove(); }
    }
    const chime = (vol, up) => [523.25, 659.25, 783.99, 1046.5].forEach((h, i) => { AU.tone(h * (up || 1), .5, vol, 'sine', i * .08); AU.tone(h * 2 * (up || 1), .3, vol * .3, 'triangle', i * .08 + .02); });
    // a station's numbers run up to what they are now (the owner: later, slower, smoother, so it is seen): the words met first, the friends
    // after them, each number rolling like a counter's wheel, the ring filling with them; every one that comes in has its note
    function grow(i) {
      const z = over[i] && over[i].num, e = on[i]; if (!z) return Promise.resolve();
      const p = P.prog(i), a = [z[0], z[0] + z[1]], b = [p.fr, p.met], up = [b[0] - a[0], b[1] - a[1]], big = Math.max(1, p.tot);
      const end = () => { const was = e.lbl.lastChild.textContent; if (over[i]) { delete over[i].num; if (over[i].steps == null && !over[i].st) delete over[i]; } draw(i); const sm = e.lbl.lastChild; if (!CALM && sm.textContent !== was) sm.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 500 }); };
      if (CALM || up[0] < 0 || up[1] < 0 || !up[0] && !up[1]) { end(); return Promise.resolve(); }
      const dm = up[1] ? clamp(900 + 110 * up[1], 1100, 2100) : 0, df = up[0] ? clamp(1000 + 220 * up[0], 1300, 2300) : 0, t1 = up[1] ? dm * .55 : 0, all = Math.max(dm, t1 + df);
      const roll = ['.f', '.m'].map((c, k) => {   // its wheel: the numbers from the old one to the new one, one under the other (the place it takes is the new one's from the start: nothing moves)
        const n = e.lbl.querySelector('.km-ct ' + c); if (!n || !up[k]) return null; n.classList.add('km-roll');
        n.innerHTML = '<u>' + b[k] + '</u><i>' + Array.from({ length: up[k] + 1 }, (_, q) => '<span>' + (a[k] + q) + '</span>').join('') + '</i>'; return n;
      }), seen = a.slice(), soft = x => .5 - .5 * Math.cos(Math.PI * clamp(x, 0, 1)), NOTE = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24]; let tone = 0;
      const step = (k, val) => {
        const r = roll[k]; if (!r) return; const n0 = Math.floor(val - a[k] + .5), fr = val - a[k] + .5 - n0, at = n0 - 1 + soft(fr / .45);   // (each number rests, to be read, then rolls on to the next)
        r.lastChild.style.transform = 'translateY(' + (-Math.max(0, at) / (up[k] + 1) * 100).toFixed(2) + '%)';
        const q = Math.round(val); if (q === seen[k]) return; seen[k] = q; const t = performance.now(); if (t - tone < 60) return; tone = t;
        const h = (k ? 523.25 : 783.99) * Math.pow(2, NOTE[Math.min(10, q - a[k] - 1)] / 12); AU.tone(h, k ? .22 : .45, k ? .022 : .045, 'sine'); if (!k) AU.tone(h * 2, .3, .014, 'triangle', .02);
      };
      return new Promise(res => {
        const t0 = performance.now(), g = t => {
          if (!box.isConnected) return; const ms = t - t0, m = a[1] + up[1] * (dm ? soft(ms / dm) : 0), f = a[0] + up[0] * (df ? soft((ms - t1) / df) : 0);
          if (roll[1]) roll[1].classList.toggle('on', ms < dm); if (roll[0]) roll[0].classList.toggle('on', ms > t1 && ms < t1 + df);
          step(1, m); step(0, f); e.disc.style.setProperty('--f', (f / big * 360).toFixed(1) + 'deg'); e.disc.style.setProperty('--m', (m / big * 360).toFixed(1) + 'deg');
          if (over[i]) over[i].num = [Math.round(f), Math.max(0, Math.round(m) - Math.round(f))];
          if (ms < all + 260) { requestAnimationFrame(g); return; }   // (a moment on the new numbers)
          end(); e.disc.animate([{ scale: 1 }, { scale: 1.09, offset: .35 }, { scale: 1 }], { duration: 620, easing: 'ease-in-out' }); if (up[0]) { sparks(e.disc, 14); chime(.03); } res();
        };
        requestAnimationFrame(g);
      });
    }
    // ---- the bar on top, the way back to the train
    const bar = $('.km-where'), find = $('.km-find'); let inView = -1, busy = true;
    function look() {
      const y = sc.scrollTop + sc.clientHeight * .46; let i = iOf(y); if (i < N - 1 && y >= top(i + 1)) i++;
      if (i !== inView) { inView = i; bar.style.setProperty('--b', mix(FIELD[i % 7], '#10132c', .22)); bar.innerHTML = '<span><small>' + esc(T('{s}, station {a} of {b}', { s: V.lines[ST[i].line], a: no(i), b: lineOf(ST[i].line).length })) + '</small><b>' + esc(ST[i].goal) + '</b></span>' + ic('map', 24); }
      const ty = tq - sc.scrollTop, off = ty < 60 ? -1 : ty > sc.clientHeight - 60 ? 1 : 0; find.hidden = !off || busy;
      if (off && find.dataset.d !== String(off)) { find.dataset.d = off; find.innerHTML = ic('train', 22) + '<span>' + esc(T('Back to the train')) + '</span><i style="transform:rotate(' + off * 90 + 'deg)">' + ic('go', 16) + '</i>'; }
    }
    let tick = 0; sc.addEventListener('scroll', () => { if (tick) return; tick = requestAnimationFrame(() => { tick = 0; if (box.isConnected) { near(); look(); } }); }, { passive: true });
    find.onclick = () => { pop(); AU.tone(392, .1, .05, 'triangle'); if (Math.abs(tq - sc.scrollTop) > 4000) { sc.animate([{ opacity: 1 }, { opacity: 0 }, { opacity: 1 }], { duration: 420 }); o.later(200, () => { sc.scrollTop = camTop(tq); near(); look(); }); } else camera(tq, 700).then(look); };
    bar.onclick = () => { if (!busy) journey(); };
    const bag = $('.km-bag'); if (bag) bag.onclick = () => { if (!busy) sides(); };
    // ---- taps
    let bub = null; const pop = () => { if (bub) { bub.remove(); bub = null; } };
    const tap = () => AU.tone(392, .1, .05, 'triangle');
    const sub = (i, x, k) => { const c = num(i); return x.done ? (x.k === 'friends' && c.m ? (c.m === 1 ? T('Only this station’s words. 1 of them is not a friend yet.') : T('Only this station’s words. {n} of them are not friends yet.', { n: c.m })) : x.n > 1 ? T('Ridden {n} times', { n: x.n }) : ST[i].goal) : k === next(i) && state(i) !== 'ahead' ? o.info(i, x.k).hint : state(i) === 'ahead' ? T('Coming up') + ': ' + ST[i].goal : T('Opens after the stop before it'); };
    const can = (i, x, k) => x.done || (k === next(i) && state(i) !== 'ahead');
    function bubble(i, k) {
      const x = steps(i)[k]; if (!x) return; tap(); const px = xAt(i, STOP[k]), w = Math.min(268, W - 24), l = clamp(px - w / 2, 12, W - w - 12), go = can(i, x, k), e = document.createElement('div');
      pop(); bub = e; e.className = 'km-bub ' + (x.done ? 'done' : go ? 'now' : 'no'); e.dir = dir; e.style.cssText = 'left:' + l + 'px;top:' + (v[i] + STOP[k] + 40) + 'px;width:' + w + 'px;--ar:' + clamp(px - l, 24, w - 24) + 'px';
      e.innerHTML = '<b>' + esc(o.info(i, x.k).name) + '</b><p>' + esc(sub(i, x, k)) + '</p>' + (go ? '<button type="button">' + esc(x.done ? T('Ride again') : T('Ride')) + '</button>' : ''); world.appendChild(e);
      if (go) e.querySelector('button').onclick = ev => { ev.stopPropagation(); ride(i, x.k); };
      const d = e.offsetHeight + v[i] + STOP[k] + 60 - sc.scrollTop - sc.clientHeight; if (d > 0) sc.scrollBy({ top: d, behavior: CALM ? 'auto' : 'smooth' });
    }
    function ride(i, k) { if (busy) return; busy = true; pop(); close(); o.ride(i, k); }
    world.addEventListener('click', ev => {
      if (busy) return; const b = ev.target.closest('[data-i]'); if (!b) { if (!ev.target.closest('.km-bub')) pop(); return; }
      const i = +b.dataset.i; if (b.dataset.k == null) { sheet(i); return; }
      const k = +b.dataset.k, x = steps(i)[k]; if (x && !x.done && i === at && k === next(i)) ride(i, x.k); else bubble(i, k);
    });
    // ---- sheets
    function close() { const s = $('.km-sheet:not(.out)'), w = $('.km-veil:not(.out)'); if (!s) return; s.classList.add('out'); w.classList.add('out'); setTimeout(() => { s.remove(); w.remove(); }, 260); }
    function openSheet(cls, name, html) {
      close(); pop(); tap(); const w = document.createElement('button'), el = document.createElement('div'); w.type = 'button'; w.className = 'km-veil'; w.setAttribute('aria-label', T('Close')); w.onclick = close;
      el.className = 'km-sheet ' + cls; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', name); el.innerHTML = '<i class="km-grab"></i>' + html; box.appendChild(w); box.appendChild(el);
      let y0 = null; const dy = e => e.clientY - y0;
      el.addEventListener('touchstart', e => { y0 = el.scrollTop <= 0 ? e.touches[0].clientY : null; }, { passive: true });
      el.addEventListener('touchmove', e => { if (y0 === null) return; const d = dy(e.touches[0]); if (d > 0) el.style.transform = 'translateY(' + d + 'px)'; }, { passive: true });
      el.addEventListener('touchend', e => { if (y0 === null) return; const d = dy(e.changedTouches[0]); el.style.transform = ''; if (d > 90) close(); });
      return el;
    }
    function sheet(i) {
      const c = num(i), st = state(i), nd = steps(i), been = st !== 'ahead' || nd.some(x => x.done), go = i !== at && !P.passed(i);
      const el = openSheet('', ST[i].name, '<header><span class="km-disc" style="' + ringOf(i) + '">' + o.pic(i) + '</span><div><small>' + esc(T('{s}, station {a} of {b}', { s: V.lines[ST[i].line], a: no(i), b: lineOf(ST[i].line).length })) + '</small><h2>' + esc(ST[i].goal) + '</h2><p>' + esc(feel(i)) + '</p></div></header>' +
        '<div class="km-big"><span class="f"><b>' + c.f + '</b>' + esc(T('friends')) + '</span><span class="m"><b>' + (c.f + c.m) + '</b>' + esc(T('met')) + '</span><span><b>' + (c.t - c.f - c.m) + '</b>' + esc(T('still to meet')) + '</span><span class="of">' + esc(T('of {n} words', { n: c.t })) + '</span></div>' +
        (been ? '<div class="km-rows">' + nd.map((x, k) => { const ok = can(i, x, k), f = o.info(i, x.k); return '<button type="button" class="km-rw ' + (x.done ? 'done' : ok ? 'now' : 'no') + '" data-r="' + x.k + '"' + (ok ? '' : ' disabled') + '><span class="km-nd ' + (x.done ? 'done' : ok ? 'now' : 'no') + '">' + ic(stepIc(i, x.k), 22) + '</span><span><b>' + esc(f.name) + '</b><small>' + esc(x.done ? (x.k === 'friends' && c.m ? c.m === 1 ? T('1 word met, not a friend yet') : T('{n} words met, not friends yet', { n: c.m }) : x.n > 1 ? T('Ridden {n} times', { n: x.n }) : x.n ? T('Ridden once') : T('Passed')) : ok ? f.hint : T('Opens after the stop before it')) + '</small></span><em>' + (x.done ? ic('again', 18) + esc(T('Again')) : ok ? esc(T('Ride')) : '') + '</em></button>'; }).join('') + '</div>' : '') +
        (go ? '<button type="button" class="km-here">' + ic('train', 20) + esc(T('Take the train here')) + '</button>' : '') +
        '<div class="km-ws">' + P.words(i).sort((a, b) => 'fmn'.indexOf(a.s) - 'fmn'.indexOf(b.s)).map(w => '<span class="' + w.s + '" dir="auto">' + esc(w.t) + '</span>').join('') + '</div>');
      $$('.km-rw', el).forEach(b => { b.onclick = () => ride(i, b.dataset.r); });
      const h = el.querySelector('.km-here'); if (h) h.onclick = () => { if (busy) return; busy = true; close(); chuff(4); o.later(240, () => o.go(i)); };
    }
    function journey() {
      const el = openSheet('km-all', T('The whole journey'), '<h2>' + esc(T('The whole journey')) + '</h2>' + V.lines.map((n, l) => { const c = level(l); return '<h3>' + esc(n) + '<small>' + esc(T('{a} of {b} words are friends', { a: c[0], b: c[1] })) + '</small></h3><div class="km-gr">' + lineOf(l).map(i => '<button type="button" class="' + state(i) + '" data-j="' + i + '" aria-label="' + esc(ST[i].name) + '"><span class="km-disc" style="' + ringOf(i) + '">' + o.pic(i) + '</span>' + (i === at ? '<i>' + ic('train', 15) + '</i>' : '') + '</button>').join('') + '</div>'; }).join(''));
      $$('[data-j]', el).forEach(b => { b.onclick = () => { close(); jump(+b.dataset.j); }; }); const c = el.querySelector('.cur'); if (c) el.scrollTop = Math.max(0, c.offsetTop - el.clientHeight * .45);
    }
    function jump(i) { const q = v[i] + 90; if (Math.abs(camTop(q) - sc.scrollTop) < 2600) { camera(q, 800).then(look); return; } sc.animate([{ opacity: 1 }, { opacity: 0 }, { opacity: 1 }], { duration: 460 }); o.later(210, () => { sc.scrollTop = camTop(q); near(); look(); }); }
    function sides() {
      const el = openSheet('', T('Side trips'), '<h2>' + esc(T('Side trips')) + '</h2><div class="km-sds">' + o.trips.map((t, j) => '<button type="button" data-t="' + j + '" data-id="' + esc(t.kind) + '"' + (t.off ? ' disabled' : '') + '>' + (t.isNew ? '<em>' + esc(T('NEW')) + '</em>' : '') + '<svg viewBox="0 0 96 96" width="80" height="80" aria-hidden="true">' + (PLACES[t.kind] || PLACES.tales) + '</svg><b>' + esc(t.name) + '</b><small>' + esc(t.off || t.hint) + '</small></button>').join('') + '</div>');
      $$('[data-t]', el).forEach(b => { b.onclick = () => { if (busy) return; busy = true; close(); o.trip(+b.dataset.t); }; }); const n = $('.km-bag em'); if (n) n.remove(); if (o.sidesSeen) o.sidesSeen();
    }
    // ---- first as it was left, then what the ride changed
    const S0 = o.seen, i0 = S0 ? ST.findIndex(s => s.id === S0.id) : -1, w0 = o.was ? ST.findIndex(s => s.id === o.was.id) : -1, nNow = P.steps(at).filter(x => x.done).length;
    const moved = i0 >= 0 && i0 !== at, stepped = i0 === at && S0.n < nNow, far = moved && Math.abs(i0 - at) > 3;
    if (w0 >= 0) { const p = P.prog(w0); if (p.fr !== o.was.f || p.met - p.fr !== o.was.m) over[w0] = { num: [o.was.f, o.was.m] }; }
    if (stepped) (over[at] || (over[at] = {})).steps = S0.n;
    if (moved && !far) { over[at] = Object.assign(over[at] || {}, { st: i0 < at ? 'ahead' : 'skip' }); }
    const from = moved && !far ? rest(i0, i0 < at ? -1 : 0) : moved ? rest(at, next(at)) - (i0 < at ? 620 : 300) : i0 < 0 ? rest(at, next(at)) - 300 : rest(at, stepped ? S0.n : next(at));
    train(Math.max(20, from)); const focus = o.focus >= 0 && o.focus !== at && !moved ? o.focus : -1;
    sc.scrollTop = camTop(focus >= 0 ? v[focus] + 150 : o.land && moved && !far ? v[i0] + 110 : tq);   // (o.land: a station just finished, its picture comes down on it: that one in view)
    near(); look();
    live = { host: host, disc: id => { const i = ST.findIndex(s => s.id === id); return on[i] ? on[i].disc : null; } };
    const settle = () => { Object.keys(over).forEach(i => { delete over[i]; draw(+i); }); busy = false; look(); ask(); };
    let askT = 0; const ask = () => { clearTimeout(askT); $$('.km-ask').forEach(e => e.classList.remove('km-ask')); askT = setTimeout(() => { if (box.isConnected && !busy) $$('.km-nd.now,.km-go').forEach(e => { if (e.closest('.km-g')) e.classList.add('km-ask'); }); }, 3000); };
    box.addEventListener('pointerdown', ask, true);
    (async () => {
      const to = rest(at, next(at)), a = on[i0] || {};
      if (focus < 0 && !moved && !stepped && i0 >= 0 && !over[w0]) { busy = false; look(); ask(); if (o.unlocked) o.later(500, bagNew); return; }
      await wait((o.wait || 420) + (w0 >= 0 && over[w0] && over[w0].num ? 500 : 0));   // (the owner: the numbers half a second later, once the map is taken in)
      if (w0 >= 0 && over[w0] && over[w0].num && on[w0]) await grow(w0);
      if (stepped) { const nd = on[at] && on[at].nd[nNow - 1]; delete over[at]; draw(at); hit(nd); sparks(nd, 14); chime(.045); await wait(520); await run(to, 1000); }
      else if (moved) {
        if (!far && a.disc && i0 < at) { hit(a.disc); sparks(a.disc, 18); }
        o.later(CALM ? 0 : 700, () => { delete over[at]; draw(at); for (let i = Math.min(i0, at); i < at; i++) draw(i); });
        await run(to, clamp(Math.abs(to - tq) * 2.6, 1300, 3400)); hit(on[at] && on[at].disc); sparks(on[at] && on[at].disc, 20); chime(.05, 1.06);
      } else if (i0 < 0) { await run(to, 1500); hit(on[at] && on[at].disc); chime(.045); }
      settle(); if (o.unlocked) bagNew();
    })();
    function bagNew() { if (!bag) return; hit(bag); sparks(bag, 12); o.unlocked(); }
    let rz = 0; const size = () => { if (!box.isConnected) { removeEventListener('resize', size); return; } clearTimeout(rz); rz = setTimeout(() => { if (box.isConnected && Math.abs(sc.clientWidth - W) > 2 && !busy) o.again(); else if (box.isConnected) { near(); look(); } }, 250); };
    addEventListener('resize', size);
    return live;
  }
  root.KW_STATIONMAP = { show: show, disc: function (id) { return live && live.host.isConnected ? live.disc(id) : null; } };
  const CSS = `
.km{position:absolute;inset:0;z-index:0;isolation:isolate;overflow:hidden;background:#14172f;color:#f5f3ff;font:500 15px/1.35 ui-rounded,"SF Pro Rounded",system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;-webkit-user-select:none;user-select:none;--gold:#ffd43b;--met:#a78bfa;--dim:#b9bbdc}
.km *{box-sizing:border-box}.km button{font:inherit;color:inherit;background:none;border:0;padding:0;margin:0;cursor:pointer;touch-action:manipulation;-webkit-tap-highlight-color:transparent}.km button:focus-visible{outline:3px solid #fff;outline-offset:2px}.km b{font-weight:800}.km em{font-style:normal}
.km-sc{position:absolute;inset:0;overflow:hidden auto;-webkit-overflow-scrolling:touch;scrollbar-width:none;overscroll-behavior:contain}.km-sc::-webkit-scrollbar{display:none}
.km-world{position:relative;overflow:hidden}.km-bands{position:absolute;inset:0;isolation:isolate}
.km-band{position:absolute;left:0;right:0;background:var(--b);transition:background-color .9s}.km-edge{position:absolute;left:0;top:-26px;width:100%;height:28px;display:block}.km-edge path{fill:var(--b);transition:fill .9s}
.km-glow{position:absolute;width:88%;height:36%;border-radius:50%;background:#fff;opacity:.05}.km-glow.two{width:74%;height:28%;background:#000;opacity:.06}
.km-lines,.km-cars,.km-sts{position:absolute;left:0;top:0;width:100%;height:0}.km-sts{z-index:4}.km-cars{z-index:3;pointer-events:none}.km-ln{position:absolute;left:0;width:100%;height:0;pointer-events:none}.km-ln svg{position:absolute;left:0;top:0;overflow:visible}.km-ln path{fill:none}
.km-ln .bed{stroke:#0a0c24;stroke-width:34;opacity:.2;stroke-linecap:round}.km-ln .ties{stroke:#3d2b22;stroke-width:26;stroke-dasharray:5 8.5;opacity:.85}.km-ln .ra{stroke:#dbe0fa;stroke-width:3}.km-ln .lit{stroke:#ffe27a;stroke-width:5}
.km-car{position:absolute;left:-40px;top:-34px;transform-origin:40px 34px;will-change:transform;overflow:visible}
.km-beam{opacity:.75;animation:kmBeam 2.6s ease-in-out infinite alternate}@keyframes kmBeam{to{opacity:.5}}.km-run .km-beam{opacity:1;animation:none}.km-run .km-rod{animation:kmRod .32s linear infinite}@keyframes kmRod{0%,100%{transform:translateX(-3px)}50%{transform:translateX(3px)}}.km-fire{animation:kmFire .9s ease-in-out infinite alternate}@keyframes kmFire{to{opacity:.25}}
.km-puff{position:absolute;z-index:5;width:22px;height:22px;border-radius:50%;background:radial-gradient(circle at 40% 35%,#fff,#e4e7ff 60%,#cdd2f6);pointer-events:none}
.km-g{position:absolute;left:0;width:100%;height:0}.km-hero{position:absolute;pointer-events:none}.km-th{overflow:visible;display:block;transition:opacity .8s}.km-g.ahead .km-th{opacity:.34}
.km-disc{position:relative;display:block;width:104px;height:104px;border-radius:50%;flex:none;padding:8px!important;background:radial-gradient(closest-side,var(--rim,#1a1d3d) 84%,transparent 85%),conic-gradient(var(--gold) var(--f,0deg),var(--met) 0 var(--m,0deg),#4b5088 0)!important}.km-disc img{display:block;width:100%;height:100%;border-radius:50%;object-fit:cover;pointer-events:none}
.km-g .km-disc{position:absolute;top:0;margin:-52px!important;filter:drop-shadow(0 7px 0 #0004)}.km-g.ahead .km-disc img,.km-gr .ahead img{filter:saturate(.35) brightness(.7)}.km-g.gold .km-disc{--rim:#fff3c4}.km-g.cur .km-disc{box-shadow:0 0 0 6px #fff}
.km-lbl{position:absolute;top:0;transform:translateY(-50%);min-height:44px;text-shadow:0 1px 3px #0b0d24,0 0 12px #0b0d24}.km-lbl>b{display:block;font-size:18px;line-height:1.15;margin-bottom:2px;text-wrap:balance}.km-lbl small{display:block;font-size:13px;color:#e4e5fb}.km-g.ahead .km-lbl>b{color:#d4d6f2}
.km-ct{display:block;font-size:13px;color:#e4e5fb}.km-ct b{font-size:15px;color:#fff;font-variant-numeric:tabular-nums}.km-ct b.f{color:var(--gold)}.km-ct b.m{color:#cfc0ff}.km-ct b.m,.km-ct b.t{margin-inline-start:4px}
.km-roll{position:relative;display:inline-block;text-align:center;transition:scale .3s cubic-bezier(.3,1.5,.5,1),filter .3s;-webkit-mask:linear-gradient(transparent 4%,#000 24% 76%,transparent 96%);mask:linear-gradient(transparent 4%,#000 24% 76%,transparent 96%)}.km-roll{transform-origin:85% 55%}[dir=rtl] .km-roll{transform-origin:15% 55%}.km-roll.on{scale:1.32;filter:brightness(1.15)}.km-roll u{visibility:hidden;text-decoration:none}.km-roll i{position:absolute;left:-4px;right:-4px;top:0;font-style:normal;will-change:transform}.km-roll i span{display:block}
.km-nd{position:relative;display:grid!important;place-items:center;border-radius:50%;width:54px;height:54px;color:#7378a8!important;background:#2b2f5c!important;box-shadow:0 5px 0 #1b1e40;--on:#2b2f5c;transition:background-color .3s}
.km-nd.done{color:#5b3a00!important;background:#ffd43b!important;box-shadow:0 5px 0 #cf9200;--on:#ffd43b}.km-nd.now{color:#fff!important;background:#845ef7!important;box-shadow:0 6px 0 #5a35c8,0 0 0 5px #fff;--on:#845ef7}
.km-g .km-nd{position:absolute;margin:-27px!important}.km-g .km-nd.now{width:64px;height:64px;margin:-32px!important}.km-g .km-nd::after{content:"";position:absolute;inset:-6px;border-radius:50%}.km-g .km-nd:active{filter:brightness(.9);scale:.95}.km-g.ahead .km-nd.no{background:#262a55!important;color:#8f94c6!important}
.km-nd em{position:absolute;right:-7px;top:-6px;min-width:22px;height:22px;padding:0 4px;border-radius:11px;display:grid;place-items:center;background:#fff;color:#7a4e00;font-size:12px;line-height:1;font-weight:800}.km-nd em.c{color:#2b8a3e}
.km-go{position:absolute;transform:translateY(-50%);width:max-content;padding:8px 15px 9px!important;border-radius:17px;background:#fff!important;color:#2b1d63!important;text-align:start;box-shadow:0 5px 0 #0004;animation:kmGo .45s cubic-bezier(.2,1.5,.4,1)}.km-go b{display:block;font-size:17px;line-height:1.15}.km-go small{display:block;font-size:13px;line-height:1.2;color:#574b88;margin-top:1px}.km-go:active{filter:brightness(.92)}@keyframes kmGo{from{opacity:0;scale:.6}}
.km-ask{animation:kmAsk 1.3s ease-in-out infinite}@keyframes kmAsk{50%{scale:1.07;filter:brightness(1.12)}}
.km-hit{animation:kmHit .55s cubic-bezier(.2,1.6,.4,1)}@keyframes kmHit{30%{scale:1.22}}
.km-gate{position:absolute;left:50%;margin-left:-130px;width:260px;text-align:center;padding:7px 14px 9px;border-radius:16px;background:#fff;color:#1b1e40;box-shadow:0 6px 0 #0004}.km-gate b{display:block;font-size:22px;line-height:1.2}.km-gate small{display:block;font-size:13px;color:#555a86}
.km .km-where{position:absolute;z-index:20;left:12px;right:12px;top:8px;display:flex;justify-content:space-between;align-items:center;gap:8px;text-align:start;padding:7px 14px 8px;border-radius:15px;background:var(--b);box-shadow:0 4px 0 #0005,inset 0 0 0 1.5px #ffffff26,0 8px 22px #0006;transition:background-color .35s;color:#fff}.km-where:active{transform:translateY(2px)}
.km-where small{display:block;font-size:13px;line-height:1.2;color:#ffffffd9}.km-where b{font-size:17px;line-height:1.2;display:block}.km-where svg{flex:none}
.km .km-find{position:absolute;z-index:15;left:12px;bottom:calc(env(safe-area-inset-bottom,0px) + 18px);height:50px;padding:0 16px;border-radius:25px;display:flex;gap:9px;align-items:center;background:#fff;color:#1b1e40;font-weight:800;box-shadow:0 6px 18px #0008;white-space:nowrap}.km .km-find[hidden]{display:none}.km-find i{display:grid}
.km .km-bag{position:absolute;z-index:14;right:12px;bottom:calc(env(safe-area-inset-bottom,0px) + 16px);min-width:76px;height:66px;padding:0 8px;border-radius:20px;background:#ff922b;color:#2c1600;box-shadow:0 5px 0 #c4620a,0 10px 20px #0005;display:grid;place-items:center;align-content:center;font-weight:800;font-size:12.5px;line-height:1.1}.km .km-bag:active{transform:translateY(4px);box-shadow:0 1px 0 #c4620a}
.km-bag em,.km-sds em{position:absolute;top:-8px;right:-4px;padding:3px 8px;border-radius:10px;background:#fff;color:#c2410c;font-size:11.5px;font-weight:800;line-height:1.2}
.km-bub{position:absolute;z-index:12;padding:14px 16px 16px;border-radius:18px;background:#4a4d78;box-shadow:0 8px 0 #0004;animation:kmBub .28s cubic-bezier(.2,1.5,.4,1);transform-origin:var(--ar) 0}@keyframes kmBub{from{opacity:0;scale:.6}}
.km-bub::before{content:"";position:absolute;left:var(--ar);top:-9px;margin-left:-11px;width:22px;height:22px;rotate:45deg;border-radius:5px;background:inherit}.km-bub.done{background:#e0a800;color:#2c1d00}.km-bub.now{background:#7950f2}
.km-bub b{position:relative;font-size:19px}.km-bub p{position:relative;margin:2px 0 0;font-size:15px}.km .km-bub button{display:block;width:100%;height:48px;margin-top:12px;border-radius:14px;background:#fff;color:#1b1e40;font-weight:800;font-size:17px;box-shadow:0 4px 0 #0003}.km .km-bub button:active{transform:translateY(3px);box-shadow:none}
.km .km-veil{position:absolute;inset:0;z-index:40;width:100%;background:#080a1ca8;animation:kmFd .2s}.km-veil.out{opacity:0;transition:.25s}@keyframes kmFd{from{opacity:0}}
.km-sheet{position:absolute;z-index:41;left:0;right:0;bottom:0;max-height:90%;overflow-y:auto;overscroll-behavior:contain;scrollbar-width:none;padding:10px 18px calc(env(safe-area-inset-bottom,0px) + 20px);border-radius:26px 26px 0 0;background:#1c2045;animation:kmUp .34s cubic-bezier(.2,.9,.3,1)}.km-sheet.out{translate:0 100%;transition:.26s}@keyframes kmUp{from{translate:0 100%}}
.km-grab{display:block;width:42px;height:5px;border-radius:3px;margin:0 auto 12px;background:#5a5f98}.km-sheet header{all:unset;display:flex;gap:14px;align-items:center}.km-sheet .km-disc{width:84px;height:84px;--rim:#1c2045}.km-sheet header small{color:var(--dim);font-size:13px}.km-sheet h2{margin:0;font-size:21px;line-height:1.15;font-weight:800;text-wrap:balance;color:#fff}.km-sheet header p{color:#d8c9ff;margin:2px 0 0}
.km-big{display:flex;flex-wrap:wrap;gap:4px 18px;align-items:flex-end;margin:16px 0 14px;font-size:14px;color:var(--dim)}.km-big b{display:block;font-size:30px;line-height:1;color:#fff}.km-big .f b{color:var(--gold)}.km-big .m b{color:#c4b1ff}.km-big .of{margin-inline-start:auto}
.km-rows{border-top:1px solid #343972}.km .km-rw{display:flex;width:100%;align-items:center;gap:13px;text-align:start;padding:9px 0 12px;border-bottom:1px solid #343972}.km-rw .km-nd{width:44px;height:44px;flex:none}.km-rw>span:nth-child(2){flex:1}.km-rw b{display:block;font-size:16px}.km-rw small{color:var(--dim);font-size:13.5px}
.km-rw em{font-weight:800;display:flex;gap:5px;align-items:center;color:var(--gold)}.km-rw.now em{color:#fff;background:#845ef7;padding:8px 16px;border-radius:14px}.km .km-rw.no{color:#8f93c2}
.km .km-here{display:flex;gap:9px;align-items:center;justify-content:center;width:100%;height:52px;margin:14px 0 6px;border-radius:16px;background:#845ef7;color:#fff;font-weight:800;font-size:17px;box-shadow:0 5px 0 #5a35c8}.km .km-here:active{transform:translateY(4px);box-shadow:none}
.km-ws{display:flex;flex-wrap:wrap;gap:7px;margin-top:16px}.km-ws span{padding:5px 10px;border-radius:10px;font-weight:650;font-size:14px;background:#2b2f5c;color:#a9acd4}.km-ws .f{background:#ffd43b;color:#3d2900}.km-ws .m{background:#7352e0;color:#fff}
.km-all h3{font-size:18px;margin:16px 0 8px;color:#fff}.km-all h3 small{font-size:13px;font-weight:600;color:var(--dim);margin-inline-start:8px}.km-gr{display:grid;grid-template-columns:repeat(6,1fr);gap:9px 6px}.km .km-gr button{position:relative;display:grid;place-items:center}.km-sheet .km-gr .km-disc{width:50px;height:50px;padding:4px!important}.km-gr .cur .km-disc{box-shadow:0 0 0 3px #fff}.km-gr i{position:absolute;right:-2px;top:-5px;width:23px;height:23px;border-radius:8px;display:grid;place-items:center;background:var(--gold);color:#3d2900}
.km-sds{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:14px}.km .km-sds button{position:relative;display:grid;justify-items:center;align-content:start;text-align:center;padding:12px 10px 14px;border-radius:20px;background:#2b2f5c}.km-sds button:active{transform:scale(.97)}.km-sds button[disabled]{opacity:.62;cursor:default}.km-sds button[disabled] svg{filter:saturate(.25)}.km-sds b{font-size:16px;line-height:1.2;margin-top:4px}.km-sds small{font-size:13.5px;color:#c3c6e8;line-height:1.25;margin-top:2px}.km-sds em{top:8px;right:8px;background:#ff922b;color:#2c1600}
.km-spk{position:absolute;z-index:30;width:10px;height:10px;border-radius:50%;pointer-events:none}
@media(prefers-reduced-motion:reduce){.km *{animation:none!important;transition:none!important}}
`;
})(typeof self !== 'undefined' ? self : this);
