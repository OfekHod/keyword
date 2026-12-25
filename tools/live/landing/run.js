// ==== the landing, played. KW_LANDING.open(host): host = what the game gives (intro.js):
//   first() the first word { art, w }, answer(know) the next one, or null: the check is over; level() the level it found;
//   top the course's highest level; mute, quiet: the voices, the sounds off; end(level) the first train is boarded.
let T = 1; const heb = w => sound(w, CO), motes = Array.from({ length: 16 }, (_, i) => ({ x: (i * 197) % 780, y: (i * 331) % 700, r: 1.6 + (i % 5) * .8, v: 6 + (i % 7) * 2, f: i * 1.7 }));
const isHeb = s => /[א-ת]/.test(s);
const FOREIGN = /^(Hallo|Willkommen|in|Berlin|Los|geht's|Kommst|du|Gute|Reise|Super|Sehr|gut|Klasse|Kein|Problem|Macht|nichts|Perfekt|Wunderbar|Wahnsinn)[!?.,]*$/;
const MEANS = { de: { w1: 'Hi! Welcome to Berlin!', w3: 'Los geht\'s = let\'s go', e1: 'Kommst du? = are you coming?', e2: 'Have a good trip!', l0: 'Perfekt = perfect', l1: 'Wunderbar = wonderful', l2: 'Wahnsinn = amazing', r1: 'great!', r2: 'very good!', r3: 'super!', n1: 'no problem!', n2: "it's fine!" },
  he: { w1: 'Hi! Welcome to Tel Aviv!', w4: "Let's go!", e2: 'Have a good trip!', k0: 'perfect!', k1: 'excellent!', k2: 'wow!', r1: 'excellent!', r2: 'well done!', r3: 'great!', n1: 'no problem!', n2: "it's fine!" },
  es: { w1: 'Hi! Welcome to Madrid!', w4: "Come on, let's go!", e2: 'Have a good trip!', k0: 'perfect!', k1: 'fantastic!', k2: 'incredible!', k3: 'impressive!', k4: 'wow!', r1: 'great!', r2: 'very good!', r3: 'wonderful!', n1: 'no problem!', n2: 'it doesn\'t matter!' } };
const said = (city, id, toks, i) => city === 'es' ? !!MEANS.es[id] : city === 'de' ? FOREIGN.test(toks[i]) && (/^(in|Berlin)/.test(toks[i]) ? toks[0] === 'Hallo!' : true) : false;   // a word of the language learned (Hebrew: by its letters)
const LAND = { on: false, q: 1 };
(function () {
  const $ = s => root.querySelector(s); let HOST = null, bg = null, root = null, cv = null, A = null, G = null, speaking = null, raf = 0, lastT = 0, seq = 0, slowL = 0, bad = 0;
  const HTML = '<canvas></canvas><div class="ld-t"></div><button class="ld-skip" type="button">Skip</button><div class="ld-pop"></div><div class="ld-deck"></div><div class="ld-say"><p></p><small></small></div><div class="ld-lv"></div><button class="ld-go" type="button"></button><div class="ld-door"><i></i><i></i></div><div class="ld-wash"></div>';
  // ---- small sounds, made here
  function snd(f) { if (HOST && HOST.quiet) return; const S = window.KW_SND, a = S && S.live ? S.live() : null; if (!a) return; try { f(a, S.out(a), a.currentTime + .01); } catch (e) { /* silent */ } }
  const tone = (f, d, v, at, type) => snd((a, out, t) => { const o = a.createOscillator(), g = a.createGain(); o.type = type || 'sine'; o.frequency.value = f; t += at || 0; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .012); g.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(g); g.connect(out); o.start(t); o.stop(t + d + .05); });
  let nz = null; const noise = (f0, f1, d, v, at, q) => snd((a, out, t) => { if (!nz || nz.sampleRate !== a.sampleRate) { nz = a.createBuffer(1, a.sampleRate, a.sampleRate); const x = nz.getChannelData(0); for (let i = 0; i < x.length; i++) x[i] = Math.random() * 2 - 1; } const s = a.createBufferSource(), b = a.createBiquadFilter(), g = a.createGain(); s.buffer = nz; s.loop = true; b.type = 'bandpass'; b.Q.value = q || .8; t += at || 0; b.frequency.setValueAtTime(f0, t); b.frequency.exponentialRampToValueAtTime(f1, t + d); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(v, t + d * .35); g.gain.exponentialRampToValueAtTime(.0001, t + d); s.connect(b); b.connect(g); g.connect(out); s.start(t); s.stop(t + d + .05); });
  const flaps = n => { for (let i = 0; i < (n || 16); i++) noise(2600, 1500, .035, .05, i * .045, 2); }, chime = () => { [659, 523, 784].forEach((f, i) => tone(f, 1.1, .07, i * .26)); };
  const yes = () => { tone(660, .16, .07); tone(990, .26, .07, .07); }, no = () => { tone(440, .2, .05); tone(392, .24, .045, .08); };

  function open(host) {
    close(); HOST = host; const city = CO, C = CITY[city]; seq++;
    root = document.createElement('div'); root.id = 'land'; root.innerHTML = HTML; bg = document.createElement('div'); bg.id = 'land-bg'; bg.append(root); document.body.appendChild(bg); cv = $('canvas');
    G = { city, C, V: LANDV, X: LANDT, loud: false, B: Board(C), t0: T, shot: 'sky', cam: { x: 0, y: 0, z: 1, vx: 0, vy: 0, vz: 0 }, to: { x: 0, y: 0, z: 1 }, train: 0, trainTo: 0, door: 0, doorTo: 0, sparks: [], part: 0, warm: 0, puffs: [], lv: 1, ans: { new: null } };
    size(); window.addEventListener('resize', size); LAND.on = true; lastT = performance.now(); raf = requestAnimationFrame(frame); unlock(); ['touchend', 'click'].forEach(k => root.addEventListener(k, unlock, true)); ['pointerdown', 'pointerup', 'touchstart', 'touchend', 'click'].forEach(k => bg.addEventListener(k, e => e.stopPropagation())); window.addEventListener('keydown', keys, true); $('.ld-skip').onclick = e => { e.stopPropagation(); skip(); }; root.addEventListener('click', e => { if (!e.target.closest('button,.ld-deck,.ld-lv')) tap(); });
    play(seq).catch(e => { if (e === 'gone') return; console.error(e); const h = HOST; close(); h.fail(); });
  }
  // a phone lets a page speak only after a tap (a page opened anew has had none): asked for at once, and again at every tap until it may
  // (a tenth of a second of silence, with samples in it: Safari refuses an empty recording. Only "not allowed" means locked.)
  const SILENT = 'data:audio/wav;base64,' + btoa('RIFF\x44\x03\0\0WAVEfmt \x10\0\0\0\x01\0\x01\0\x40\x1f\0\0\x40\x1f\0\0\x01\0\x08\0data\x20\x03\0\0' + '\x80'.repeat(800));
  function unlock() { if (!G || G.loud || speaking) return; const g = G; if (window.KW_TAP_SOUND) { A = window.KW_TAP_SOUND; window.KW_TAP_SOUND = null; } if (!A) A = new Audio(); A.muted = false; A.src = SILENT; const p = A.play(); if (p && p.then) p.then(() => { g.loud = true; }, e => { if (e && e.name !== 'NotAllowedError' && e.name !== 'AbortError') g.loud = true; }); else g.loud = true; }
  function keys(e) {
    if (!root || e.metaKey || e.ctrlKey || e.altKey) return; e.stopPropagation(); if (e.repeat) return; const D = $('.ld-deck'), b = $('.ld-go');
    if (D.classList.contains('go') && /^Arrow(Left|Right)$/.test(e.key)) { e.preventDefault(); LAND.answer(e.key === 'ArrowRight'); } else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); unlock(); if (b.classList.contains('on')) b.click(); else tap(); }
  }
  // the recordings, fetched while the plane comes down; a line waits for its own a little, and goes on without it
  const files = {}; const file = id => files[id] || (files[id] = fetch('audio-land/' + CO + '-' + id + '.mp3?v=' + (window.KW_V || '')).then(r => { if (!r.ok) throw 0; return r.blob(); }).then(b => URL.createObjectURL(b)).catch(() => { delete files[id]; return ''; }));
  const fileSoon = id => Promise.race([file(id), new Promise(r => setTimeout(() => r(''), 2500))]);
  function close() { seq++; LAND.on = false; if (A) { A.onended = null; try { A.pause(); } catch (e) { /* silent */ } } speaking = null; cancelAnimationFrame(raf); window.removeEventListener('resize', size); window.removeEventListener('keydown', keys, true); if (bg) bg.remove(); bg = root = null; G = null; }
  function size() {
    const w = root.clientWidth, h = root.clientHeight, S = w / 780, H = h / S, k = Math.min(2, window.devicePixelRatio || 1); Object.assign(G, { w, h, S, H, k }); G.top = clamp(H * .065, 98, 140); const q = clamp(H / 1500, .74, 1.06); G.hy = Math.max(H * .455, G.top + 256 + 150 * q); G.q = q;
    G.hall = null; const old = G.people; G.people = G.C.hosts.map((n, i) => { const a = Actor(n, i ? 572 : 208, .98 * q, i ? -.3 : .3); a.y = G.hy + (i ? 14 : 0); a.tx = a.x; a.mood = 'warm'; return a; }); if (old) G.people.forEach((a, i) => { a.x = old[i].x; a.tx = old[i].tx; a.scale = .98 * q; });
    for (let i = 0; i < 60; i++) G.people.forEach(a => a.step(.016, T)); G.skyp = null; if (G.shot === 'hall') G.hall = hall(G.city, H, S * k);
  }
  // ---- waiting: every wait ends early with a tap or Skip
  let wake = null; const alive = me => { if (me !== seq) throw 'gone'; };
  const wait = (s, me, firm) => new Promise((r, j) => { let id = 0; const f = () => { clearTimeout(id); if (wake === f) wake = null; me === seq ? r() : j('gone'); }; id = setTimeout(f, s * 1000); if (!firm) wake = f; });
  const tap = () => { if (speaking) speaking.stop(); else if (wake) wake(); };
  function skip() { if (!G) return; G.skip = true; tap(); }
  const passed = () => G.skip;   // Skip: everything up to the next thing to do
  // ---- a line said: the mouth, the bubble (its words come as they are said), the cues
  function say(id, me, o) {
    o = o || {}; const v = G.V[id], x = G.X[id]; if (!v || !x || passed()) return Promise.resolve(); const who = x[0] === 'M' ? 0 : 1, a = G.people[who], b = G.people[1 - who];
    const box = $('.ld-say'), P = box.querySelector('p'), sm = box.querySelector('small'), toks = x[1].split(' '); let spans = [], run = null; P.textContent = '';
    toks.forEach((w, i) => { const f = isHeb(w); if (f && !run) { run = document.createElement('bdi'); run.dir = 'rtl'; P.append(run); } if (!f && run) { run = null; P.append(' '); } const s = document.createElement('span'); s.textContent = w; if (f || said(G.city, id, toks, i)) s.className = 'f'; (run || P).append(s, run && !isHeb(toks[i + 1] || '') ? '' : ' '); spans.push(s); });
    toks.forEach((w, i) => { if (/^[AB]$/.test(w) && /^[12]/.test(toks[i + 1] || '')) { spans[i].textContent = w + toks[i + 1]; spans[i + 1].remove(); if (spans[i].nextSibling) spans[i].nextSibling.textContent = ''; } });
    sm.textContent = (MEANS[G.city][id] || ''); sm.dir = 'ltr'; box.className = 'ld-say on ' + (who ? 'r' : 'l'); if (!sm.textContent) box.classList.add('no');
    file(id); a.say = { clock: () => 0, env: [...v.e].map(q => (q.charCodeAt(0) - 48) / 40), track: trackOf(v.w.map(w => [w[0], w[1], heb(w[2])])), beats: v.w.filter(w => w[2].length > 2 || v.w.length < 4).map(w => ({ t: w[0] + .02, w: Math.min(1.1, .4 + w[2].length * .08) })) };
    a.look = who ? -.06 : .06; b.look = who ? .34 : -.34; b.go('rest', 'listen', T); setTimeout(() => { if (G && me === seq && speaking === J) b.look = who ? .05 : -.05; }, 1500); a.go((o.act || [])[0] || 'rest', o.mood || 'warm', T); Object.assign(G.to, { x: (390 - a.x) * (G.trainTo ? .03 : .11), y: 0, z: 1.03 });
    let J; const cues = (o.cues || []).map(q => [v.w[q[0]] ? v.w[q[0]][0] : 0, q[1]]);
    return fileSoon(id).then(url => new Promise((r, j) => {
      if (me !== seq) return j('gone'); if (passed() || o.off && o.off()) { a.say = null; box.classList.remove('on'); return r(); }
      let ended = false, guard = 0; const fin = () => { if (ended) return; ended = true; clearInterval(iv); clearTimeout(guard); A.onended = null; try { A.pause(); } catch (e) { /* silent */ } if (me !== seq) return j('gone'); cues.forEach(q => { if (q[1]) { q[1](); q[1] = null; } }); spans.forEach(s => s.classList.add('on')); a.say = null; speaking = null; b.v.pitch += 1.1; a.go('rest', o.then || 'warm', T); Object.assign(G.to, { x: 0, y: 0, z: 1 }); r(); };
      let t0 = performance.now(), mute = !url || HOST.mute; const clk = () => mute ? (performance.now() - t0) / 1000 : A.currentTime > .01 ? A.currentTime : 0; a.say.clock = clk;   // (no sound: the words and the mouth go on by themselves)
      const iv = setInterval(() => { const q = clk(); spans.forEach((s, i) => { if (v.w[i] && q >= v.w[i][0] - .06) s.classList.add('on'); }); cues.forEach(c => { if (c[1] && q >= c[0] - .05) { c[1](); c[1] = null; } }); if ((o.act || [])[1] && q > v.d * .5) { a.go(o.act[1], null, T); o.act = [o.act[0]]; } if (performance.now() - t0 > v.d * 1000 + 4000) fin(); }, 40);
      J = speaking = { stop: fin }; const silent = () => { if (ended || guard) return; mute = true; t0 = performance.now(); A.onended = null; guard = setTimeout(fin, v.d * 1000); };
      if (mute) silent(); else { A.src = url; A.onended = fin; const p = A.play(); if (p && p.catch) p.catch(silent); setTimeout(() => { if (speaking === J && A.currentTime < .01) silent(); }, 2500); }   // (always tried; it does not come: on without it)
    })).then(() => passed() ? null : wait(o.gap == null ? .35 : o.gap, me));
  }
  const hush = () => { const b = $('.ld-say'); if (b) b.classList.remove('on'); };
  // a short word over a host's head, while the cards go on
  function pop(id) { const v = G.V[id], x = G.X[id]; if (!v || speaking) return; const who = x[0] === 'M' ? 0 : 1, a = G.people[who], p = $('.ld-pop'), g = G; p.innerHTML = '<b></b><small></small>'; p.firstChild.textContent = x[1]; p.lastChild.textContent = MEANS[G.city][id]; p.className = 'ld-pop'; p.style.left = a.x * G.S + 'px'; p.style.top = (G.hy - 168 * G.q) * G.S + 'px'; void p.offsetWidth; p.classList.add('on');
    a.say = { clock: () => A.currentTime, env: [...v.e].map(q => (q.charCodeAt(0) - 48) / 40), track: trackOf(v.w.map(w => [w[0], w[1], heb(w[2])])), beats: [{ t: .1, w: .9 }] }; if (!HOST.mute) file(id).then(url => { if (!url || G !== g || speaking) return; A.src = url; A.onended = () => { a.say = null; }; const q = A.play(); if (q && q.catch) q.catch(() => {}); }); clearTimeout(g.pt); g.pt = setTimeout(() => { p.classList.remove('on'); if (a.say) a.say = null; }, 1500); }
  function button(txt, me) { const b = $('.ld-go'); b.textContent = txt; b.className = 'ld-go on'; const id = setTimeout(() => b.classList.add('call'), 3000); return new Promise((r, j) => { b.onclick = e => { e.stopPropagation(); clearTimeout(id); b.className = 'ld-go'; b.onclick = null; tone(784, .14, .06); me === seq ? r() : j('gone'); }; }); }

  // ---- the story
  async function play(me) {
    Object.keys(LANDT).forEach((id, i) => setTimeout(() => { if (me === seq) file(id); }, i * 40)); const { C, B } = G, [M, F] = G.people, R = () => { alive(me); };
    title(C.sign); noise(180, 420, 4.6, .13, 0, .5); noise(900, 300, 1.1, .16, 3.55, .6); await wait(.05, me, true); hallSoon(me);
    await wait(4.7, me); await doors(true, me); if (!G.loud && !HOST.mute) { await button('Welcome! Come in', me); G.loud = true; } if (!G.hall) G.hall = hall(G.city, G.H, G.S * G.k); G.shot = 'hall'; Object.assign(G.cam, { z: 1.16, vz: 0 }); title(''); await wait(.35, me, true); chime(); doors(false, me);
    await wait(.35, me, true); B.text(...C.board); flaps(26); M.go('wave', 'happy', T); setTimeout(() => { if (me === seq) G.people[1].go('waveR', 'laugh', T); }, 260); burst2(18, G.H * .5);
    await wait(.7, me); R(); await say('w1', me, { act: ['wave'], mood: 'happy', then: 'happy' }); await say('w2', me, { act: ['chest', 'offer'], mood: 'happy' }); await say('w3', me, { act: ['both'], mood: 'laugh', then: 'happy' }); await say('w4', me, { act: ['wave'], mood: 'laugh', then: 'happy' });
    // the words
    G.skip = false; B.show('deck'); deckIn(); root.classList.add('intro'); await say('d1', me, { act: ['offer'], mood: 'ask', gap: 0, cues: [[7, () => hint(1)], [15, () => hint(-1)]] }); G.skip = false; hush(); root.classList.remove('intro'); await deck(me); await wait(.45, me, true);
    let lv = HOST.level(); G.lv = lv; const lvs = LV.slice(0, HOST.top + 1); const nm = l => l ? LV[l] : 'BEGINNER', show = l => { B.text(nm(l), 'YOUR LEVEL', 1); flaps(20); };
    show(lv); $('.ld-deck').classList.remove('on'); setTimeout(() => { if (me === seq) { burst2(40, G.top + 260); [523, 659, 784, 1047].forEach((f, i) => tone(f, .5, .06, i * .09)); } }, 620); M.go('wave', 'laugh', T); await wait(.75, me, true);
    const chips = $('.ld-lv'); chips.innerHTML = '<span>Not your level? Tap yours</span><div></div>'; chips.classList.toggle('many', lvs.length > 3); lvs.forEach((t, i) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = t; b.setAttribute('aria-pressed', i === lv); b.onclick = () => { if (G.lv === i) return; G.lv = i; show(i); chips.querySelectorAll('button').forEach((q, z) => q.setAttribute('aria-pressed', z === i)); burst2(14, G.top + 260); told = tell(); }; chips.lastChild.append(b); });
    // (another level tapped: she says that one)
    let told = null, nth = 0; const tell = () => { const n = ++nth, off = () => G.cont || n !== nth; if (speaking) speaking.stop(); return say(n === 1 ? 'k' + lv : '', me, { act: ['chest'], mood: 'laugh', then: 'happy', gap: .1 }).then(() => off() ? null : say('l' + G.lv, me, { act: ['both'], mood: 'laugh', then: 'happy', gap: 0, off })); }; told = tell(); chips.classList.add('on'); G.skipOff = true; $('.ld-skip').hidden = true; await button('Continue', me); G.cont = true; if (speaking) speaking.stop(); await told; chips.classList.remove('on'); $('.ld-skip').hidden = false; G.skip = false;
    // the trains, the friends, the goal
    B.cue = []; B.show('map'); await say('t1', me, { act: ['offer'], mood: 'warm', gap: .5, cues: [[13, () => cue(0)], [16, () => cue(1)], [19, () => cue(2)]] });
    B.word = G.ans.new || G.ans.first; B.fr = 0; B.show('friend'); await say('t2', me, { act: ['chest', 'both'], mood: 'warm', then: 'laugh', gap: .7, cues: [[16, () => { B.fr = T; yes(); tone(1319, .5, .05, .16); burst2(16, G.top + 200); }]] });
    B.goal = []; B.show('goal'); await say('g1', me, { act: ['offer'], mood: 'happy', then: 'laugh', gap: .4, cues: [[2, () => goal(0)], [3, () => goal(1)], [4, () => goal(2)]] });
    // the first train (the owner: nothing to tap: it comes, its doors open, and off it goes with you)
    G.skip = false; B.text(C.board[0], C.rail); flaps(20); M.tx = 150; F.tx = 632; G.trainTo = 1; noise(240, 700, 2.2, .14, 0, .5); noise(1500, 500, .8, .05, 1.9, 1); setTimeout(() => { if (me === seq && G) { G.doorTo = 1; tone(880, .3, .05); tone(660, .4, .05, .16); } }, 2050); M.look = .5; await wait(.5, me, true);
    const told2 = say('e1', me, { act: ['offer'], mood: 'happy', then: 'happy', gap: .2 }); await wait(2.4, me, true); await told2; $('.ld-skip').hidden = true; M.go('wave', 'laugh', T); F.go('waveR', 'laugh', T);
    await say('e2', me, { act: ['waveR'], mood: 'laugh', then: 'laugh', gap: 0 }); hush(); G.board = T; noise(300, 900, 1.3, .1, 0, .6); await wait(.75, me, true); $('.ld-wash').classList.add('on'); await wait(.6, me, true); const e = HOST.end; e(G.lv); setTimeout(() => { if (me === seq) { bg.classList.add('off'); setTimeout(() => { if (me === seq) close(); }, 420); } }, 60);
  }
  const cue = i => { if (!G) return; G.B.cue[i] = T; tone([523, 659, 784][i], .4, .06); }, goal = i => { if (!G) return; G.B.goal[i] = T; tone([523, 659, 880][i], .4, .07); burst2(6, G.top + 200); };
  const title = s => { const t = $('.ld-t'); t.textContent = s; t.classList.toggle('on', !!s); };
  const doors = (shut, me) => { const d = $('.ld-door'), I = d.children; I[0].textContent = G.C.door; I[1].textContent = 'Arrivals'; d.classList.toggle('shut', shut); noise(shut ? 500 : 380, shut ? 260 : 700, .5, .07, 0, .8); return wait(.62, me, true); };
  const hallSoon = me => setTimeout(() => { if (me === seq && G && !G.hall) G.hall = hall(G.city, G.H, G.S * G.k); }, 900);
  function burst2(n, y) { if (!G || reduced) return; const K = ['255,214,110', '255,150,130', '140,215,255', '170,235,170', '255,255,255']; for (let i = 0; i < n; i++) G.sparks.push({ x: 390 + (Math.random() - .5) * 620, y: y + (Math.random() - .5) * 120, vx: (Math.random() - .5) * 260, vy: -120 - Math.random() * 300, r: 7 + Math.random() * 9, l: 1.1 + Math.random() * .8, t: 0, a: Math.random() * 6, w: (Math.random() - .5) * 9, c: K[i % 5] }); }

  // ---- the ten cards
  function card(w) { const d = document.createElement('div'); d.className = 'ld-c'; d.innerHTML = '<em class="k">KNOW</em><em class="n">NEW</em><b></b>'; const b = d.lastChild; if (w.art) { const a = document.createElement('i'); a.textContent = w.art + ' '; b.append(a); } b.append(w.w); const len = Array.from(w.art + ' ' + w.w).length; if (len > 12) b.style.fontSize = Math.max(17, Math.round(34 * 12.5 / len)) + 'px'; b.dir = G.C.rtl ? 'rtl' : 'ltr'; d.w = w; return d; }
  const nameOf = w => (w.art + ' ' + w.w).trim();
  function deckIn() { const D = $('.ld-deck'); D.innerHTML = '<div class="st"></div><button type="button" class="lf">New to me</button><button type="button" class="rt">I know it</button>'; G.B.got = []; const w0 = HOST.first(); G.ans.first = nameOf(w0); const st = D.firstChild; st.append(card(w0)); D.classList.add('on'); }
  function hint(s) { const c = $('.ld-deck .ld-c'); if (!c || c.drag || !c.animate) return; const e = c.querySelector(s > 0 ? '.k' : '.n'), o = { duration: 1000, easing: 'cubic-bezier(.4,0,.3,1)' }; c.animate([{ transform: 'none' }, { transform: `translateX(${s * 74}px) rotate(${s * 8}deg)`, offset: .45 }, { transform: `translateX(${s * 74}px) rotate(${s * 8}deg)`, offset: .62 }, { transform: 'none' }], o); e.animate([{ opacity: 0 }, { opacity: 1, offset: .4 }, { opacity: 1, offset: .65 }, { opacity: 0 }], o); }
  function deck(me) {
    return new Promise((res, rej) => {
      const D = $('.ld-deck'), st = D.firstChild; let c = st.firstChild, busy = false, streak = 0; D.classList.add('go'); $('.ld-skip').hidden = true;
      const put = x => { if (!c) return; c.x = x; c.style.transform = `translate(${x}px,${Math.abs(x) * .04}px) rotate(${x * .055}deg)`; c.children[0].style.opacity = clamp(x / 70); c.children[1].style.opacity = clamp(-x / 70); };
      const arm = () => { let x0 = null, id = null, v = 0, lx = 0, lt = 0; const d = c; d.onpointerdown = e => { if (busy) return; x0 = e.clientX; id = e.pointerId; try { d.setPointerCapture(id); } catch (q) { /* fine */ } d.drag = 1; d.getAnimations && d.getAnimations({ subtree: true }).forEach(q => q.cancel()); d.style.transition = 'none'; lx = x0; lt = performance.now(); v = 0; }; d.onpointermove = e => { if (x0 == null) return; const n = performance.now(); v = v * .6 + (e.clientX - lx) / Math.max(1, n - lt) * .4; lx = e.clientX; lt = n; put(e.clientX - x0); }; d.onpointerup = d.onpointercancel = e => { if (x0 == null) return; const x = e.clientX - x0; x0 = null; d.drag = 0; if (e.type === 'pointerup' && (Math.abs(x) > 78 || Math.abs(v) > .45 && Math.abs(x) > 24)) answer(x > 0); else { d.style.transition = 'transform .3s cubic-bezier(.3,1.5,.5,1)'; put(0); } }; };
      function answer(know) {
        if (busy) return; busy = true; const d = c; if (!know && !G.ans.new) G.ans.new = nameOf(d.w); d.style.transition = 'transform .34s cubic-bezier(.4,.1,.8,.6),opacity .34s'; put(know ? 1 : -1); d.children[know ? 0 : 1].style.opacity = 1; d.style.transform = `translate(${(know ? 1 : -1) * G.w * .95}px,-60px) rotate(${know ? 22 : -22}deg)`; d.style.opacity = 0;
        know ? yes() : no(); G.B.got.push({ k: know, t: T }); const nx = HOST.answer(know), n = G.B.got.length, a = G.people[know ? 1 : 0]; a.v.pitch += 1.6; a.go(null, know ? 'happy' : 'warm', T); streak = know ? streak + 1 : 0;
        if (know && (n === 1 || streak === 3 || streak === 6)) pop(['r1', 'r2', 'r3'][streak === 3 ? 1 : streak === 6 ? 2 : 0]); else if (!know && (G.ans.no = (G.ans.no || 0) + 1) % 3 === 1 && G.ans.no < 6) pop(G.ans.no === 1 ? 'n1' : 'n2'); if (know && streak % 3 === 0) { a.go('waveR', 'laugh', T); }
        setTimeout(() => { d.remove(); if (me !== seq) return rej('gone'); if (!nx) { D.classList.remove('go', 'on'); $('.ld-skip').hidden = false; return res(); } c = card(nx); c.classList.add('in'); st.append(c); void c.offsetWidth; c.classList.remove('in'); arm(); busy = false; }, 250);
      }
      arm(); D.querySelector('.lf').onclick = () => answer(false); D.querySelector('.rt').onclick = () => answer(true); LAND.answer = answer;
    });
  }

  // ---- drawing
  function skyShot(c, t) {   // the plane comes down over the city
    const { H, C, city } = G, q = clamp((t) / 4.9), B = H * .66, k = Math.min(2, G.S * G.k); if (!G.skyp) G.skyp = { far: paint(1100, 760, k * .8, 1.2, d => { d.translate(160, 0); skyline(d, city, 620); }), cl: paint(300, 130, k * .8, 2, d => { [[70, 84, 38], [116, 60, 48], [170, 54, 44], [218, 82, 38], [150, 88, 42]].forEach(([x, y, r]) => { d.fillStyle = grad(d, 0, y - r, 0, y + r, ['#fff', '#fff', '#dcebf7']); d.beginPath(); d.arc(x, y, r, 0, TAU); d.fill(); }); }) };
    sky(c, city, H * .8); glow(c, city === 'he' ? 160 : 640, H * .2, 330, '255,246,205', 1); const z = 1.0 + smooth(q) * .12, pan = -120 + q * 150, rise = (1 - smooth(q / .8)) * 170;
    const cloud = (x, y, s, v, a) => { c.globalAlpha = a; c.drawImage(G.skyp.cl, ((x + t * v + 400) % 1300) - 400, y, 300 * s, 130 * s); c.globalAlpha = 1; }; cloud(40, H * .12, .9, 30, .9); cloud(620, H * .25, .7, 24, .8); cloud(330, H * .36, .55, 20, .7);
    c.save(); c.translate(390, B + rise * .55); c.scale(z, z); c.drawImage(G.skyp.far, -550 + pan * .5, -620, 1100, 760); c.restore();
    const gy = B + rise * .55 + 6; c.fillStyle = grad(c, 0, gy, 0, H, city === 'de' ? ['#a9d18a', '#7fb870', '#5a9a5c'] : ['#e8d49a', '#c9c47c', '#8db36a']); c.fillRect(-20, gy, 820, H - gy + 40); const ry = gy + 86; c.fillStyle = grad(c, 0, ry, 0, ry + 200, ['#8b95a3', '#727d8c', '#5f6a79']); c.fillRect(-20, ry, 820, 196); c.fillStyle = 'rgba(255,255,255,.9)'; const sp = 900 * (1 - smooth((q - .82) / .4) * .75); G.roll = (G.roll || 0) + sp * G.dt; for (let i = -1; i < 7; i++) c.fillRect((i * 170 + G.roll % 170), ry + 92, 92, 9); c.fillRect(-20, ry + 8, 820, 5); c.fillRect(-20, ry + 182, 820, 5); for (let i = -1; i < 9; i++) { const x = (i * 120 + G.roll % 120); c.fillStyle = '#ffd873'; c.beginPath(); c.arc(x, ry - 6, 5, 0, TAU); c.fill(); }
    const dn = smooth(q / .78), px = lerp(900, 420, smooth(q / .7)) - Math.max(0, q - .8) * 420, py = lerp(H * .17, ry + 66, dn) + Math.sin(t * 2.2) * 5 * (1 - dn), tilt = lerp(-.16, .07, smooth((q - .3) / .42)) * (1 - smooth((q - .78) / .1)); c.fillStyle = 'rgba(25,30,50,.24)'; c.beginPath(); c.ellipse(px, ry + 124, 210 * (.4 + dn * .6), 13, 0, 0, TAU); c.globalAlpha = dn; c.fill(); c.globalAlpha = 1;
    if (q > .77 && !G.hit) { G.hit = 1; for (let i = 0; i < 14; i++) G.puffs.push({ x: px + 40 + (i % 2) * 40, y: ry + 116, r: 8 + i * 2, t: -i * .02, v: 160 + i * 22 }); } G.puffs.forEach(p => { p.t += G.dt; if (p.t > 0 && p.t < 1) blob(c, p.x + p.v * p.t, p.y - p.t * 34, p.r + p.t * 46, 'rgba(255,255,255,A)', (1 - p.t) * .8); });
    c.fillStyle = '#4d5a68'; if (q > .55) { const g = smooth((q - .55) / .1); [[-86, 0], [30, 0], [52, 0]].forEach(([x]) => { c.fillRect(px + x * 1.6, py + 24, 6, 26 * g); c.beginPath(); c.arc(px + x * 1.6 + 3, py + 24 + 27 * g, 9, 0, TAU); c.fill(); }); } plane(c, px, py, 1.7, C, tilt);
  }
  const WALK = [['#5b7bb0', '#3f2c28', '#e6684f', 1], ['#d98a6b', '#6b4a34', '#4f8f86', -1], ['#7a6aa8', '#2c2322', '#efb64a', 1]];
  function walker(c, w, t, y) { const s = w[3], x = s > 0 ? ((t * 44 + WALK.indexOf(w) * 420) % 1100) - 160 : 940 - ((t * 38 + 300) % 1100), b = Math.abs(Math.sin(t * 5 + x * .01)) * 4; c.save(); c.translate(x, y - b); c.scale(s, 1); c.fillStyle = 'rgba(50,40,60,.18)'; c.beginPath(); c.ellipse(0, b + 2, 40, 7, 0, 0, TAU); c.fill(); const st = Math.sin(t * 5 + x * .01) * 13; c.strokeStyle = '#3d4658'; c.lineWidth = 13; c.lineCap = 'round'; c.beginPath(); c.moveTo(0, -56); c.lineTo(st, -4); c.moveTo(0, -56); c.lineTo(-st, -4); c.stroke(); c.fillStyle = w[0]; c.beginPath(); c.roundRect(-20, -128, 40, 78, 17); c.fill(); c.strokeStyle = w[0]; c.lineWidth = 11; c.beginPath(); c.moveTo(-8, -114); c.lineTo(-32, -66); c.stroke(); c.fillStyle = w[2]; c.beginPath(); c.roundRect(-62, -56, 34, 52, 7); c.fill(); c.strokeStyle = '#7a8494'; c.lineWidth = 4; c.beginPath(); c.moveTo(-45, -56); c.lineTo(-38, -72); c.stroke(); c.fillStyle = '#f7c9a5'; c.beginPath(); c.arc(4, -148, 17, 0, TAU); c.fill(); c.fillStyle = w[1]; c.beginPath(); c.arc(0, -153, 18, Math.PI * .85, Math.PI * 1.95); c.fill(); c.restore(); }
  function hallShot(c, t) {
    const { H, C } = G, P = G.hall, sw = reduced ? 0 : 1, dx = G.cam.x + Math.sin(t * .37) * 4 * sw, dy = G.cam.y + Math.sin(t * .29 + 1) * 2.5 * sw; if (!P) return; const gone = G.board && !reduced ? smooth((T - G.board) / 1.35) : 0, dX = 390, dY = P.fl - 60, z = G.cam.z * (1 + gone * gone * 5); const cy = H * .42;
    c.save(); c.translate(390, lerp(cy, dY, gone)); c.scale(z, z); c.translate(-lerp(390, dX, gone), -lerp(cy, dY, gone));
    c.drawImage(P.out, -P.M + dx * .25, -P.M + dy * .25, P.W + P.M * 2, H + P.M * 2); [[60, .13, .8, 9], [520, .2, .6, 6]].forEach(([x, y, s, v]) => { c.globalAlpha = .9; c.drawImage(P.cl, ((x + t * v) % 1100) - 260, H * y + 40, 300 * s, 130 * s); c.globalAlpha = 1; });
    const pt = (t * .075) % 1; if (pt < .5) plane(c, 900 - pt * 2100, H * .30 - pt * 190, .52, C, .13); c.drawImage(P.inn, -P.M + dx * .5, -P.M + dy * .5, P.W + P.M * 2, H + P.M * 2);
    c.save(); c.translate(dx * .6, dy * .6); if (G.train < .02) WALK.forEach(w => walker(c, w, t, P.fl + 34)); if (G.train > .001) { const x = lerp(980, -43, G.train); drawTrain(c, x, P.fl + 74, 330, C, t, G.door); } c.restore();
    c.save(); c.translate(dx * .55, dy * .55); drawBoard(c, G.B, C, G.top, t); c.restore();
    c.save(); c.globalAlpha = 1 - clamp(gone * 2.2); G.people.forEach(a => { c.save(); c.translate(a.x + dx + (a.x < 390 ? -1 : 1) * gone * 380, a.y + dy); c.scale(a.scale, a.scale); drawPerson(c, a.name, a.s, t); c.restore(); }); c.restore();
    c.save(); c.globalCompositeOperation = 'screen'; motes.forEach(q => { const x = ((q.x + Math.sin(t * .3 + q.f) * 40 + t * q.v * .4) % 860) - 40, y = H * .85 - ((q.y * 1.4 + t * q.v) % (H * .8)); blob(c, x + dx * 1.3, y, q.r * 3.2, 'rgba(255,240,200,A)', (.5 + .5 * Math.sin(t * 1.1 + q.f)) * .45); }); c.restore();
    G.sparks.forEach(p => { const a = 1 - Math.pow(p.t / p.l, 3); c.save(); c.translate(p.x, p.y); c.rotate(p.a); c.scale(1, Math.cos(p.t * 7 + p.a)); c.fillStyle = `rgba(${p.c},${a})`; c.beginPath(); c.roundRect(-p.r * .7, -p.r * .45, p.r * 1.4, p.r * .9, 3); c.fill(); c.restore(); }); c.restore();
    c.fillStyle = grad(c, 0, H * .70, 0, H, ['rgba(24,22,44,0)', 'rgba(24,22,44,.42)', 'rgba(24,22,44,.72)']); c.fillRect(-10, H * .68, 800, H * .4);
  }
  function frame(now) {
    if (!LAND.on || !G) return; raf = requestAnimationFrame(frame); let dt = Math.min(.05, (now - lastT) / 1000); lastT = now; if (dt <= 0 || document.hidden) return; slowL += ((dt > .026 ? 1 : 0) - slowL) * .02; if (slowL > .6 && LAND.q > .55) { LAND.q *= .8; slowL = 0; }
    G.dt = dt; const n = Math.ceil(dt / .009); for (let i = 0; i < n; i++) { const d = dt / n; T += d; if (G.shot === 'hall') { G.people.forEach(a => { a.x += (a.tx - a.x) * Math.min(1, d * 2.6); a.step(d, T); }); [['x', 11], ['y', 11], ['z', 7]].forEach(([k, st]) => { const v = 'v' + k; G.cam[v] += ((G.to[k] - G.cam[k]) * st - G.cam[v] * 2 * Math.sqrt(st)) * d; G.cam[k] += G.cam[v] * d; }); } }
    if (G.trainTo) { G.tr = clamp((G.tr || 0) + dt / 2.1); G.train = 1 - Math.pow(1 - G.tr, 3); } G.dr = clamp((G.dr || 0) + (G.doorTo ? dt / .7 : 0)); G.door = smooth(G.dr); G.sparks = G.sparks.filter(p => (p.t += dt) < p.l); G.sparks.forEach(p => { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 520 * dt; p.vx *= .985; p.a += p.w * dt; });
    const dpr = Math.min(2.5, window.devicePixelRatio || 1) * LAND.q, cw = Math.round(G.w * dpr), ch = Math.round(G.h * dpr); if (cv.width !== cw || cv.height !== ch) { cv.width = cw; cv.height = ch; } const c = cv.getContext('2d'); c.setTransform(G.S * dpr, 0, 0, G.S * dpr, 0, 0);
    try { if (G.shot === 'sky') skyShot(c, T - G.t0); else hallShot(c, T); bad = 0; } catch (e) { if (++bad < 5) return; console.error(e); const h = HOST; close(); h.fail(); }   // (it cannot be drawn: the old pages)
  }
  LAND.open = open; LAND.close = close; LAND.state = () => G; window.KW_LANDING = LAND;
})();
