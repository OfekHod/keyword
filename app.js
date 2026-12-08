// KeyWord interface: keyboard-driven question loop, feedback marking, voice, word lists and settings.
(function () {
  'use strict';
  const E = window.Engine, BASE = window.WORDS;
  const STORE = 'keyword.v1';
  const $ = function (id) { return document.getElementById(id); };
  let WORDS = BASE, byId = {}, prio = {}, a1Pool = {}, a2Pool = {}, literal = null;

  // Settings shown in the panel. pct: stored as 0..1, edited as a percentage.
  const FIELDS = [
    { key: 'initialWords', label: 'Words in the first pool', min: 2, max: 50, step: 1,
      hint: 'Used when progress starts from zero.' },
    { key: 'wordsPerExpansion', label: 'New words per expansion', min: 1, max: 30, step: 1 },
    { key: 'initialConfidence', label: 'Confidence of a new word', pct: true, min: 0, max: 50, step: 1 },
    { key: 'knownConfidence', label: 'Confidence of a new word you guessed right', pct: true, min: 0, max: 100, step: 1,
      hint: 'A new word is first shown without its translation. Guess the meaning and both directions start here.' },
    { key: 'expansionThreshold', label: 'Average confidence that adds new words', pct: true, min: 10, max: 100, step: 1,
      hint: 'Measured over the newest words only, in both directions.' },
    { key: 'expansionWindow', label: 'Newest words that average covers', min: 1, max: 100, step: 1 },
    { key: 'maxLearning', label: 'Most unmastered words in play', min: 0, max: 200, step: 1,
      hint: 'No new words are added while this many words in play are not mastered. 0 removes the limit.' },
    { key: 'masteredAt', label: 'Confidence that counts as mastered', pct: true, min: 10, max: 100, step: 1,
      hint: 'A word is mastered when both directions are at or above this.' },
    { key: 'curveExponent', label: 'Curve steepness', min: 0.5, max: 6, step: 0.1,
      hint: 'Chance of a card is (1 − confidence) to this power. 1 is linear; higher favours weak cards more.' },
    { key: 'minWeight', label: 'Lowest chance weight while learning', pct: true, min: 0, max: 100, step: 1,
      hint: 'A card close to mastered never drops below this weight, so it still comes up and can be finished. A new card weighs about 90%.' },
    { key: 'gain', label: 'Gain on a correct answer', pct: true, min: 1, max: 100, step: 1,
      hint: 'Share of the remaining gap to 100% that a correct answer closes.' },
    { key: 'almostFactor', label: 'Share of that gain for an “almost”', pct: true, min: 0, max: 100, step: 1 },
    { key: 'articleFactor', label: 'Confidence kept when the article is wrong or missing', pct: true, min: 0, max: 100, step: 1,
      hint: 'The word itself was right. 100% means no loss.' },
    { key: 'wrongFactor', label: 'Confidence kept after a wrong answer', pct: true, min: 0, max: 100, step: 1,
      hint: '50% halves the confidence.' },
    { key: 'cooldown', label: 'Questions before a word can return', min: 0, max: 20, step: 1 },
    { key: 'directionRun', label: 'Questions in a row in one direction', min: 0, max: 50, step: 1,
      hint: 'German → English for this many questions, then English → German, and so on. 0 mixes them freely.' },
    { key: 'reviewShare', label: 'Questions reserved for mastered cards', pct: true, min: 0, max: 100, step: 1,
      hint: 'An upper limit: while few cards are mastered, review takes only their share of the pool.' },
    { key: 'maxGroupSize', label: 'Most new words from one topic in a row', min: 1, max: 50, step: 1,
      hint: 'New words arrive topic by topic. A bigger topic is split into parts that come back later.' },
    { key: 'continuationWeight', label: 'Roll weight of an unfinished topic', min: 0, max: 10, step: 0.5,
      hint: 'Other topics weigh 1. At 2, a topic you have started is twice as likely to be rolled next.' },
    { key: 'priorityIntroBoost', label: 'New-word boost for your notes and class words', min: 1, max: 20, step: 0.5,
      hint: 'A topic holding such words is this many times more likely to be rolled, and they lead their topic.' },
    { key: 'priorityQuestionBoost', label: 'Question boost for your notes and class words', min: 1, max: 10, step: 0.1,
      hint: 'While being learned, these words are asked this many times more often than others.' },
    { key: 'similarTogether', label: 'Lookalike words brought in with a new word', min: 0, max: 5, step: 1,
      hint: 'Words one letter apart, such as Lied and Leid, arrive together. 0 switches this off.' },
    { key: 'weakBelow', label: 'Weak word: confidence below', pct: true, min: 1, max: 100, step: 1,
      hint: 'A weak word gets a pink card and a “weak word” badge when it is asked.' },
    { key: 'weakMisses', label: 'Weak word: misses in a row', min: 1, max: 10, step: 1,
      hint: 'Both conditions must hold, in the direction being asked.' },
    { key: 'weakBoost', label: 'Question boost for a weak word', min: 1, max: 20, step: 0.5,
      hint: 'A weak card is asked this many times more often, on top of what its low confidence already gives.' },
    { key: 'balanceBoost', label: 'Boost for the direction asked less often', min: 1, max: 5, step: 0.1,
      hint: 'For each question one direction of a word is behind the other, it becomes this many times more likely, up to 3 steps. 1 switches it off.' },
    { key: 'fastSeconds', label: 'Seconds that make a right answer a fast one', min: 0, max: 30, step: 0.5,
      hint: 'Counted from the moment the question appears to Enter, first try only. A fast answer gets a racing car and a bigger gain. 0 switches it off.' },
    { key: 'fastBonus', label: 'Gain of a fast answer, against a regular one', min: 1, max: 3, step: 0.1 },
    { key: 'listenShare', label: 'Listening cards among German → English reviews of mastered words', pct: true, min: 0, max: 100, step: 5,
      hint: 'The word is only heard, not shown. A mastered word comes this way every time until you got it right by ear once, then this often. 0 switches listening off.' },
    { key: 'listenWrongFactor', label: 'Confidence kept after missing a word by ear', pct: true, min: 0, max: 100, step: 1 },
    { key: 'unheardBoost', label: 'Review chance of a mastered word not yet got by ear', min: 1, max: 5, step: 0.1,
      hint: 'Against a word you already got right by ear. 1 means no difference.' },
    { key: 'burstCount', label: 'Right answers in a short time that send a card away', min: 0, max: 20, step: 1,
      hint: 'Counted per direction, practice rounds aside. Wrong answers do not count. 0 removes the rule.' },
    { key: 'burstWindow', label: 'That short time, and how long the card stays away, in minutes', min: 0, max: 120, step: 1 },
    { key: 'quickWindow', label: 'Minutes that count as "asked again right away"', min: 0, max: 60, step: 0.5,
      hint: 'A right answer this soon after the word was last asked, in either direction, earns less. 0 removes the rule.' },
    { key: 'quickFactor', label: 'Share of the gain for such a quick repeat', pct: true, min: 0, max: 100, step: 5 },
    { key: 'masterGap', label: 'Minutes a word must rest before it can be mastered', min: 0, max: 1440, step: 1,
      hint: 'On top of the confidence, mastering needs one right answer given at least this long after the word was last asked. A word waiting for that is asked first once it has rested. 0 removes the rule.' },
    { key: 'halfLifeStart', label: 'Days until an untouched word loses half its confidence', min: 0, max: 60, step: 0.5,
      hint: 'Confidence fades with time since the last answer. This is where a word starts. 0 switches fading off.' },
    { key: 'halfLifeGrowth', label: 'Growth of that time on a right answer after a break', min: 1, max: 5, step: 0.1,
      hint: 'Each right answer after a break multiplies the time by this, so proven words fade slowly. A wrong answer divides it.' },
    { key: 'halfLifeMax', label: 'Longest such time, in days', min: 1, max: 365, step: 1 },
    { key: 'gapShare', label: 'Break that counts, as a share of that time', pct: true, min: 0, max: 300, step: 5,
      hint: 'A right answer after at least this long shows the word was not forgotten: the fading is undone before the gain.' },
    { key: 'autoNext', label: 'Seconds before the next card comes by itself', min: 0, max: 60, step: 1,
      hint: 'Counted from the moment the answer is shown. Enter still moves on at once. 0 waits for Enter.' },
    { key: 'a1Total', label: 'Words in the A1 vocabulary', min: 0, max: 3000, step: 10,
      hint: 'The base of the “% to A1” figure. 0 uses every A1 word in the game.' }
  ];

  // ------------------------------------------------------------ saved data
  // Everything is kept in this browser's local storage: confidence of every
  // card, the pool, settings, the chosen voice and the class words.

  let data = load();
  rebuildWords();

  function cleanCustom(list) {
    const out = [];
    (Array.isArray(list) ? list : []).forEach(function (w) {
      if (!w || typeof w.de !== 'string' || !Array.isArray(w.en) || !w.en.length) return;
      out.push({ id: w.de, de: w.de, art: w.art || '', en: w.en.map(String), lvl: '', deAlt: [], topic: 'From class', custom: true });
    });
    return out;
  }
  function load() {
    let saved = null;
    try { saved = JSON.parse(localStorage.getItem(STORE)); } catch (e) { saved = null; }
    const out = { pv: 2, state: E.newState(), params: Object.assign({}, E.DEFAULTS), voiceURI: '', muted: false, sound: true, mode: 'a1', custom: [], classIds: {} };
    if (saved && saved.state && saved.state.cards) {
      out.custom = cleanCustom(saved.custom);
      out.classIds = saved.classIds && typeof saved.classIds === 'object' ? saved.classIds : {};
      out.state = E.reconcile(saved.state, BASE.concat(out.custom));
      FIELDS.forEach(function (f) {
        const v = saved.params && saved.params[f.key];
        if (typeof v === 'number' && isFinite(v)) out.params[f.key] = v;
      });
      if (out.params.a1Total === 650) out.params.a1Total = 0; // the earlier fixed default
      E.upgrade(out.state, out.params); // cards from before fading start their clock now
      // Version 2 starts smaller (3 words, then 3 at a time). A game that had
      // barely begun under the old sizes restarts with the new ones.
      if (saved.pv !== 2) {
        out.params.initialWords = E.DEFAULTS.initialWords;
        out.params.wordsPerExpansion = E.DEFAULTS.wordsPerExpansion;
        if ((out.state.q || 0) < 40) out.state = E.newState();
      }
      out.voiceURI = saved.voiceURI || '';
      out.muted = !!saved.muted;
      out.sound = saved.sound !== false;
      out.mode = saved.mode === 'a2' || saved.mode === 'class' ? saved.mode : (saved.classMode ? 'class' : 'a1');
    }
    return out;
  }
  function save() {
    try { localStorage.setItem(STORE, JSON.stringify(data)); } catch (e) { /* storage unavailable */ }
  }
  // Priority words: the owner's notes plus anything marked as a class word.
  function rebuildWords() {
    const taken = {};
    BASE.forEach(function (w) { taken[w.id] = true; });
    data.custom = data.custom.filter(function (w) { return !taken[w.id]; });
    WORDS = BASE.concat(data.custom);
    byId = {}; prio = {}; a1Pool = {}; a2Pool = {}; literal = null;
    WORDS.forEach(function (w) {
      byId[w.id] = w;
      w.priority = !!(w.mine || data.classIds[w.id]);
      if (w.priority) prio[w.id] = true;
      // The normal mode leaves out the words that only the A2 list brought in,
      // unless one of them was marked as a class word.
      if (!w.a2new || w.priority) a1Pool[w.id] = true;
      if (w.a2) a2Pool[w.id] = true;
    });
  }

  // ----------------------------------------------------------------- voice

  const FEMALE = /katja|hedda|amala|seraphina|elke|gisela|klarissa|louisa|maja|tanja|ingrid|leni|anna|petra|marlene|vicki|helena|google deutsch/i;
  const MALE = /stefan|conrad|killian|florian|bernd|christoph|kasper|klaus|ralf|markus|jonas|\bjan\b|hans|yannick|martin|viktor|daniel/i;
  const synth = window.speechSynthesis || null;
  let voices = [];

  function voiceScore(v) {
    let s = 0;
    if (FEMALE.test(v.name)) s += 100;
    if (MALE.test(v.name)) s -= 100;
    if (/natural|online|neural/i.test(v.name)) s += 20;
    if (/^de[-_]DE$/i.test(v.lang)) s += 10;
    return s;
  }
  function currentVoice() {
    if (!voices.length) return null;
    const picked = voices.filter(function (v) { return v.voiceURI === data.voiceURI; })[0];
    return picked || voices[0];
  }
  function loadVoices() {
    if (!synth) return;
    // Only voices marked as German, so an English voice never reads German text.
    voices = synth.getVoices().filter(function (v) { return /^de([-_]|$)/i.test(v.lang); });
    voices.sort(function (a, b) { return voiceScore(b) - voiceScore(a); });
    const select = $('voice');
    select.textContent = '';
    voices.forEach(function (v) {
      const o = document.createElement('option');
      o.value = v.voiceURI;
      o.textContent = v.name + ' (' + v.lang + ')' + (v.localService ? ' · on this PC, starts at once' : ' · online, short delay');
      select.appendChild(o);
    });
    const v = currentVoice();
    if (v) select.value = v.voiceURI;
    select.disabled = !voices.length;
    $('testVoice').disabled = !voices.length;
    $('voiceNote').textContent = voices.length ? '' :
      'No German voice was found in this browser, so words are not spoken. Adding German under Windows Settings → Time & language → Speech installs one.';
  }
  function speak(text) {
    const v = currentVoice();
    if (!synth || !v || data.muted) return;
    // Cancelling when nothing is playing only delays the next word.
    if (synth.speaking || synth.pending) synth.cancel();
    if (playing) playing.pause();
    const u = new SpeechSynthesisUtterance(text);
    u.voice = v;
    u.lang = v.lang;
    u.rate = 0.9;
    synth.speak(u);
  }

  // Recorded pronunciations (audio/*.mp3) start without the wait of the
  // browser's voice. A word without a recording, or a file that fails to
  // play, falls back to that voice.
  const AUDIO = window.AUDIO || {}, clips = {};
  let playing = null;
  function clip(word) {
    const file = AUDIO[word.id];
    if (!file) return null;
    if (!clips[file]) {
      const a = new Audio('audio/' + file + '.mp3');
      a.preload = 'auto';
      clips[file] = a;
    }
    return clips[file];
  }
  function say(word) {
    if (data.muted) return;
    const a = clip(word), text = E.display(word);
    if (!a) { speak(text); return; }
    if (synth && (synth.speaking || synth.pending)) synth.cancel();
    if (playing && playing !== a) playing.pause();
    playing = a;
    a.onerror = function () { delete AUDIO[word.id]; speak(text); };
    try { a.currentTime = 0; } catch (e) { /* not loaded yet */ }
    const p = a.play();
    if (p && p.catch) p.catch(function (err) { if (err && err.name !== 'AbortError') speak(text); });
  }

  // A short, soft two-note chime for a correct answer, made in the browser
  // (no audio file). It only ever plays for "correct".
  let audio = null;
  function chime() {
    if (!data.sound) return;
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      audio = audio || new Ctx();
      if (audio.state === 'suspended') audio.resume();
      const now = audio.currentTime;
      [[880, 0], [1318.5, 0.07]].forEach(function (note) {   // A5, then E6
        const osc = audio.createOscillator(), gain = audio.createGain();
        osc.type = 'sine';
        osc.frequency.value = note[0];
        const t = now + note[1];
        gain.gain.setValueAtTime(0.0001, t);
        gain.gain.exponentialRampToValueAtTime(0.25, t + 0.012);
        gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.32);
        osc.connect(gain);
        gain.connect(audio.destination);
        osc.start(t);
        osc.stop(t + 0.34);
      });
    } catch (e) { /* no sound available */ }
  }

  // A fast answer: a short rising whoosh with a bright ping on top.
  function zoom() {
    if (!data.sound) return;
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      audio = audio || new Ctx();
      if (audio.state === 'suspended') audio.resume();
      const now = audio.currentTime, len = 0.42;
      const buf = audio.createBuffer(1, Math.ceil(audio.sampleRate * len), audio.sampleRate), d = buf.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      const noise = audio.createBufferSource(), band = audio.createBiquadFilter(), ng = audio.createGain();
      noise.buffer = buf;
      band.type = 'bandpass'; band.Q.value = 1.4;
      band.frequency.setValueAtTime(350, now);
      band.frequency.exponentialRampToValueAtTime(4200, now + len * 0.8);
      ng.gain.setValueAtTime(0.0001, now);
      ng.gain.exponentialRampToValueAtTime(0.22, now + len * 0.55);
      ng.gain.exponentialRampToValueAtTime(0.0001, now + len);
      noise.connect(band); band.connect(ng); ng.connect(audio.destination);
      noise.start(now); noise.stop(now + len);
      [[1046.5, 0.16], [1568, 0.24], [2093, 0.32]].forEach(function (n) {   // C6, G6, C7
        const osc = audio.createOscillator(), g = audio.createGain(), t = now + n[1];
        osc.type = 'sine'; osc.frequency.value = n[0];
        g.gain.setValueAtTime(0.0001, t);
        g.gain.exponentialRampToValueAtTime(0.2, t + 0.01);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 0.3);
        osc.connect(g); g.connect(audio.destination);
        osc.start(t); osc.stop(t + 0.32);
      });
    } catch (e) { /* no sound available */ }
  }

  // And a racing car that shoots from right to left just below the card.
  function raceCar() {
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    document.querySelectorAll('.race-car').forEach(function (c) { c.remove(); });
    const r = $('card').getBoundingClientRect(), size = 72;
    const car = document.createElement('img');
    car.className = 'race-car';
    car.alt = '';
    car.src = 'icons/racing-car.png';
    car.style.cssText = 'position:fixed;pointer-events:none;z-index:4;width:' + size + 'px;height:' + size + 'px;left:' + r.right + 'px;top:' + (r.bottom + 2) + 'px;';
    car.onerror = function () { car.remove(); };
    document.body.appendChild(car);
    if (!car.animate) { setTimeout(function () { car.remove(); }, 900); return; }
    const far = -(r.width + size * 2);
    const run = car.animate([
      { transform: 'translateX(0) skewX(0deg)', opacity: 0 },
      { transform: 'translateX(' + far * 0.1 + 'px) skewX(10deg)', opacity: 1, offset: 0.12 },
      { transform: 'translateX(' + far * 0.85 + 'px) skewX(10deg)', opacity: 1, offset: 0.85 },
      { transform: 'translateX(' + far + 'px) skewX(0deg)', opacity: 0 }
    ], { duration: 850, easing: 'cubic-bezier(.3, .1, .3, 1)', fill: 'forwards' });
    run.onfinish = run.oncancel = function () { car.remove(); };
    setTimeout(function () { car.remove(); }, 1100);
  }

  // A word just became mastered: a rising arpeggio with a soft tail, about
  // 1.4 seconds, in place of the short chime.
  function fanfare() {
    if (!data.sound) return;
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      audio = audio || new Ctx();
      if (audio.state === 'suspended') audio.resume();
      const now = audio.currentTime;
      const tone = function (freq, at, peak, len, type) {
        const osc = audio.createOscillator(), gain = audio.createGain();
        osc.type = type;
        osc.frequency.value = freq;
        const t = now + at;
        gain.gain.setValueAtTime(0.0001, t);
        gain.gain.exponentialRampToValueAtTime(peak, t + 0.015);
        gain.gain.exponentialRampToValueAtTime(0.0001, t + len);
        osc.connect(gain);
        gain.connect(audio.destination);
        osc.start(t);
        osc.stop(t + len + 0.05);
      };
      // C5 E5 G5 C6 E6 going up, then a C major chord that rings out.
      [[523.25, 0], [659.25, 0.09], [783.99, 0.18], [1046.5, 0.27], [1318.5, 0.37]].forEach(function (n, i) {
        tone(n[0], n[1], 0.2, 0.55 + i * 0.05, 'sine');
        tone(n[0] * 2, n[1], 0.035, 0.3, 'triangle'); // a little sparkle on top
      });
      [523.25, 783.99, 1046.5, 1568].forEach(function (f) { tone(f, 0.5, 0.09, 0.95, 'sine'); });
    } catch (e) { /* no sound available */ }
  }

  // Confetti from both sides of the card, drawn on a throwaway canvas.
  function confetti() {
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    document.querySelectorAll('.confetti').forEach(function (c) { c.remove(); });
    const cv = document.createElement('canvas');
    cv.className = 'confetti';
    cv.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:5;';
    const dpr = window.devicePixelRatio || 1, W = window.innerWidth, H = window.innerHeight;
    cv.width = W * dpr; cv.height = H * dpr;
    document.body.appendChild(cv);
    const g = cv.getContext('2d');
    g.scale(dpr, dpr);
    const r = $('card').getBoundingClientRect();
    const colors = ['#e0b040', '#3fae6a', '#8b6fd6', '#e0708a', '#4aa3df', '#f2d675'];
    const bits = [];
    [[r.left + 20, 1], [r.right - 20, -1]].forEach(function (side) {
      for (let i = 0; i < 70; i++) {
        const angle = -Math.PI / 2 + side[1] * (0.15 + Math.random() * 0.9), speed = 7 + Math.random() * 11;
        bits.push({
          x: side[0], y: r.top + 60, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed,
          w: 6 + Math.random() * 6, h: 3 + Math.random() * 4, rot: Math.random() * 6.3, spin: (Math.random() - 0.5) * 0.5,
          sway: Math.random() * 6.3, color: colors[i % colors.length]
        });
      }
    });
    const start = performance.now(), life = 2800;
    setTimeout(function () { cv.remove(); }, life + 400); // in case frames stop coming (hidden tab)
    let last = start;
    (function frame(t) {
      const k = Math.min(3, (t - last) / 16.7), age = t - start;
      last = t;
      g.clearRect(0, 0, W, H);
      bits.forEach(function (b) {
        b.vx *= Math.pow(0.985, k); b.vy = b.vy * Math.pow(0.985, k) + 0.32 * k;
        b.sway += 0.1 * k;
        b.x += (b.vx + Math.sin(b.sway) * 0.8) * k; b.y += b.vy * k; b.rot += b.spin * k;
        g.save();
        g.globalAlpha = Math.max(0, Math.min(1, (life - age) / 600));
        g.translate(b.x, b.y);
        g.rotate(b.rot);
        g.scale(1, Math.cos(b.sway)); // flutter
        g.fillStyle = b.color;
        g.fillRect(-b.w / 2, -b.h / 2, b.w, b.h);
        g.restore();
      });
      if (age < life && cv.isConnected) requestAnimationFrame(frame); else cv.remove();
    })(start);
  }

  // After a guess the card moves on by itself: 3 seconds after a freshly
  // mastered word, otherwise after the time set in the settings. Enter moves
  // on at once. Nothing moves while a copy box or a dialog is open.
  const CELEBRATE_MS = 3000;
  let holdTimer = null;
  function endHold() { clearTimeout(holdTimer); holdTimer = null; }
  function autoNext(ms) {
    endHold();
    if (mode !== 'feedback' || !(ms > 0)) return;
    holdTimer = setTimeout(function () {
      holdTimer = null;
      if (mode === 'feedback' && !anyDialogOpen()) next();
    }, ms);
  }
  function celebrate() {
    fanfare();
    confetti();
    autoNext(CELEBRATE_MS);
  }

  // ------------------------------------------------------------ game state

  let mode = 'idle';      // 'intro' | 'question' | 'feedback' | 'idle'
  let current = null;     // { word, dir }
  let flash = '';

  function el(tag, cls, text) {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }
  function pct(x) { return Math.round(x * 100) + '%'; }
  function meanings(word) { return word.en.join(' / '); }
  function anyDialogOpen() { return $('settings').open || $('words').open; }
  function typing() { return mode === 'question' || mode === 'intro' || mode === 'copy'; }
  function germanVisible() {
    return mode === 'intro' || mode === 'feedback' || mode === 'copy' || (mode === 'question' && current.dir === 'd2e');
  }
  function focusAnswer() { if (typing() && !anyDialogOpen()) $('answer').focus(); }

  function renderStats() {
    const s = E.stats(data.state, WORDS, data.params, modeOnly());
    const a1 = s.a1Percent >= 10 ? Math.round(s.a1Percent) : Math.round(s.a1Percent * 10) / 10;
    const box = $('stats');
    box.textContent = '';
    const known = el('button', '', '');
    known.type = 'button';
    known.title = 'Open the list of words you have mastered';
    known.appendChild(el('b', '', String(s.mastered)));
    known.appendChild(document.createTextNode(s.mastered === 1 ? ' word mastered' : ' words mastered'));
    known.addEventListener('click', function () { openWords('mastered'); });
    box.appendChild(known);
    if (s.pending > 0) {
      const wait = el('span', 'pending', ' · ' + s.pending + ' resting');
      wait.title = 'Confident enough, and mastered with one right answer after a rest of ' + Math.round(data.params.masterGap) + ' minutes.';
      box.appendChild(wait);
    }
    if (s.refresh > 0) {
      const again = el('span', 'refresh', ' · ' + s.refresh + ' to refresh');
      again.title = 'Mastered before, faded with time since. One right answer after the break brings a word back.';
      box.appendChild(again);
    }
    box.appendChild(document.createTextNode(' · '));
    box.appendChild(el('b', '', a1 + '%'));
    box.appendChild(document.createTextNode(' to A1 '));
    const cnt = el('span', 'count', s.a1Mastered + '/' + s.a1Total);
    cnt.title = 'A1 words mastered out of all A1 words';
    box.appendChild(cnt);
    const only = data.mode === 'a1' ? null : modeOnly();
    if (only) {
      const what = data.mode === 'a2' ? 'A2' : 'class';
      const ids = Object.keys(only).filter(function (id) { return only[id] && byId[id]; });
      const done = ids.filter(function (id) { return E.isMastered(data.state, id, data.params); }).length;
      const share = ids.length ? 100 * done / ids.length : 0;
      box.appendChild(document.createTextNode(' · '));
      box.appendChild(el('b', '', (share >= 10 ? Math.round(share) : Math.round(share * 10) / 10) + '%'));
      box.appendChild(document.createTextNode(' of ' + what + ' '));
      const cc = el('span', 'count', done + '/' + ids.length);
      cc.title = (what === 'A2' ? 'A2' : 'Class') + ' words mastered out of all ' + what + ' words';
      box.appendChild(cc);
    }
    $('barFill').style.width = Math.min(100, s.a1Percent) + '%';

    const pool = $('pool');
    pool.textContent = '';
    if (flash) { pool.appendChild(el('span', 'flash', flash + ' ')); }
    let line = data.mode === 'class' ? 'Class mode · ' + s.pool + ' class words in play' : data.mode === 'a2' ? 'A2 mode · ' + s.pool + ' A2 words in play' : s.pool + ' words in play';
    const limit = Math.round(data.params.maxLearning);
    if (s.remaining > 0 && limit > 0 && s.unfinished >= limit) {
      line += ' · ' + s.unfinished + ' not mastered yet, new words wait until fewer than ' + limit;
    } else if (s.remaining > 0) {
      line += ' · newest words at ' + pct(s.windowAverage) + ', ' + Math.round(data.params.wordsPerExpansion) +
        ' more join at ' + pct(data.params.expansionThreshold);
    } else {
      line += data.mode === 'class' ? ' · every class word is in play' : data.mode === 'a2' ? ' · every A2 word is in play' : ' · every word of the list is in play';
    }
    pool.appendChild(document.createTextNode(line));
  }

  // Three modes share one set of cards and confidences and differ only in
  // which words they practise and bring in: A1 (the normal list), A2 (the
  // words of the Goethe A2 list) and class (the notes plus pasted words).
  const MODES = ['a1', 'a2', 'class'], MODE_NAME = { a1: 'A1', a2: 'A2', class: 'class' };
  function modeOnly() { return data.mode === 'class' ? prio : data.mode === 'a2' ? a2Pool : a1Pool; }
  function showClassMode() {
    const btn = $('toggleClassMode');
    btn.textContent = 'mode: ' + MODE_NAME[data.mode];
    btn.title = 'Switch between A1, A2 and class words';
    btn.className = data.mode !== 'a1' ? 'on' : '';
    const brand = document.querySelector('.brand');
    if (brand) { if (data.mode === 'a1') brand.removeAttribute('data-mode'); else brand.setAttribute('data-mode', MODE_NAME[data.mode] + ' mode'); }
  }
  function toggleClassMode() {
    data.mode = MODES[(MODES.indexOf(data.mode) + 1) % MODES.length];
    save();
    showClassMode();
    next();
  }

  // A gentle, damped head-shake for a wrong answer: a few swings that die
  // out over half a second.
  function shake(node) {
    if (!node || !node.animate || (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches)) return;
    node.animate([
      { transform: 'translateX(0)' }, { transform: 'translateX(-8px)', offset: 0.14 }, { transform: 'translateX(7px)', offset: 0.32 },
      { transform: 'translateX(-5px)', offset: 0.5 }, { transform: 'translateX(3px)', offset: 0.68 }, { transform: 'translateX(-1.5px)', offset: 0.84 },
      { transform: 'translateX(0)' }
    ], { duration: 520, easing: 'ease-in-out' });
  }

  function days(n) { n = Math.round(n * 10) / 10; return n + (n === 1 ? ' day' : ' days'); }
  function setCard(cls) { $('card').className = 'card' + (cls ? ' ' + cls : ''); $('wordIcon').hidden = true; $('prompt').classList.remove('listening'); }
  // The picture of a word, for the moments its answer is on screen. Call it
  // after setCard, which hides it again.
  const ICONS = window.ICONS || {};
  function showIcon(word) {
    const file = ICONS[word.id] || (window.TOPIC_ICONS || {})[word.topic] || window.DEFAULT_ICON, img = $('wordIcon');
    if (!file) return;
    img.onerror = function () { img.hidden = true; $('card').classList.remove('has-icon'); };
    img.src = 'icons/' + file + '.png';
    img.hidden = false;
    $('card').classList.add('has-icon');
  }
  function setSub(text, retry) {
    $('sub').textContent = text;
    $('sub').className = 'sub' + (retry ? ' retry' : '');
  }

  // Card change: a copy of the old card slides out to the left while the real
  // card, already holding the new content and the live text box, slides in
  // from the right. Typing is never blocked by it.
  function slideCard() {
    const card = $('card');
    if (mode === 'idle' || !card.animate || anyDialogOpen() ||
        (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches)) return;
    document.querySelectorAll('.card-ghost').forEach(function (g) { g.remove(); });
    const r = card.getBoundingClientRect();
    const ghost = card.cloneNode(true);
    ghost.removeAttribute('id');
    ghost.querySelectorAll('[id]').forEach(function (n) { n.removeAttribute('id'); });
    ghost.classList.add('card-ghost');
    ghost.setAttribute('aria-hidden', 'true');
    ghost.inert = true;
    ghost.style.cssText = 'position:fixed;margin:0;box-sizing:border-box;pointer-events:none;z-index:1;' +
      'left:' + r.left + 'px;top:' + r.top + 'px;width:' + r.width + 'px;height:' + r.height + 'px;';
    document.body.appendChild(ghost);
    const out = ghost.animate(
      [{ transform: 'translateX(0)', opacity: 1 }, { transform: 'translateX(-72px) scale(.98)', opacity: 0 }],
      { duration: 200, easing: 'cubic-bezier(.4, 0, 1, 1)', fill: 'forwards' });
    out.onfinish = out.oncancel = function () { ghost.remove(); };
    setTimeout(function () { ghost.remove(); }, 260); // in case the animation never reports back
    card.getAnimations().forEach(function (an) { if (an.id === 'slide') an.cancel(); });
    card.animate(
      [{ transform: 'translateX(72px) scale(.98)', opacity: 0 }, { transform: 'translateX(0)', opacity: 1 }],
      { duration: 300, easing: 'cubic-bezier(.16, 1, .3, 1)', id: 'slide' });
  }

  function next() {
    endHold();
    const added = E.expandIfReady(data.state, WORDS, data.params, null, modeOnly());
    flash = added.length && data.state.q > 0 ? added.length + ' new words added.' : '';
    save();
    const n = E.pick(data.state, data.params, null, prio, modeOnly());
    slideCard();
    setCard('');
    $('feedback').hidden = true;
    if (!n) {
      mode = 'idle';
      $('label').textContent = '';
      $('prompt').textContent = 'No words to practise';
      setSub('');
      $('answerArea').hidden = true;
      renderStats();
      return;
    }
    const word = byId[n.wordId];
    // A listening card needs sound: not while the voice is muted, and not for a word nothing can say.
    const canHear = !data.muted && (!!AUDIO[word.id] || !!currentVoice());
    if (n.type === 'intro') showIntro(word); else showQuestion(word, n.dir, n.listen && canHear);
    renderStats();
  }

  function showAnswerBox(german, placeholder) {
    $('answerArea').hidden = false;
    $('umlauts').hidden = !german;
    const input = $('answer');
    input.value = '';
    $('copyMsg').textContent = '';
    input.placeholder = placeholder;
    input.lang = german ? 'de' : 'en';
    input.focus();
  }

  // First look at a new word, in two steps on the same purple card. First a
  // guess at the meaning with the translation hidden; then the translation,
  // where typing the German word is optional practice and Enter moves on.
  function showIntro(word) {
    mode = 'intro';
    current = { word: word, dir: null, stage: 'guess' };
    setCard('is-new');
    $('label').textContent = 'New word · ' + (word.topic || 'General');
    $('prompt').textContent = E.display(word);
    setSub('Do you know it already? Type the English meaning, or press Enter to see it');
    showAnswerBox(false, 'Your guess');
    $('keyEnter').lastChild.textContent = ' check';
    $('keyTab').hidden = false;
    say(word);
  }

  // A right guess means the word is probably known from before, so both of
  // its cards start at a higher confidence.
  function revealIntro(known) {
    const word = current.word;
    current.stage = 'reveal';
    if (known) {
      E.DIRS.forEach(function (d) {
        const c = E.card(data.state, word.id, d);
        if (c) c.c = Math.max(E.conf(c, data.params), data.params.knownConfidence);
      });
      save();
      chime();
      setCard('is-new is-known-new');
      const label = $('label');
      label.textContent = 'New word · ';
      label.appendChild(el('span', 'knew', '✓ you know it'));
      label.appendChild(document.createTextNode(' · starts at ' + pct(data.params.knownConfidence)));
    }
    showIcon(word);
    setSub(meanings(word));
    $('sub').className = 'sub gold'; // the translation is always shown in gold
    showAnswerBox(true, 'Now type it in GERMAN · or Enter to skip');
    $('keyEnter').lastChild.textContent = ' continue';
  }

  function showQuestion(word, dir, listen) {
    mode = 'question';
    current = { word: word, dir: dir, listen: !!listen, since: performance.now() };
    const toGerman = dir === 'e2d';
    $('label').textContent = listen ? 'Listening · German → English' : toGerman ? 'English → German' : 'German → English';
    // Position inside the current run of one direction, such as "2/5".
    const runLength = Math.round(data.params.directionRun), run = data.state.run;
    if (runLength > 0 && run && run.dir === dir && run.left > 0) {
      $('label').textContent += ' · ' + (runLength - run.left + 1) + '/' + runLength;
    }
    if (E.isWeak(data.state, word.id, dir, data.params)) {
      setCard('is-weak');
      const badge = el('span', 'badge');
      badge.appendChild(el('i', '', '!'));
      badge.appendChild(document.createTextNode('weak word'));
      badge.title = 'Low confidence and missed ' + E.card(data.state, word.id, dir).miss + ' times in a row';
      $('label').appendChild(badge);
    }
    // A word that is already mastered comes back as a gold card.
    if (E.isMastered(data.state, word.id, data.params)) {
      setCard('is-known');
      $('label').appendChild(document.createTextNode(' · ★ mastered'));
    }
    $('prompt').textContent = listen ? '🔊' : toGerman ? meanings(word) : E.display(word);
    if (listen) $('prompt').classList.add('listening');
    $('prompt').title = listen ? 'Play it again' : '';
    setSub(listen ? 'Listen and type the English meaning · Space plays it again' :
      toGerman ? 'Type the German word' + (word.art ? ' with its article (der, die, das)' : '') : 'Type the English meaning');
    showAnswerBox(toGerman, '');
    $('keyEnter').lastChild.textContent = ' check';
    $('keyTab').hidden = toGerman; // hearing the word would give the answer away
    if (toGerman) clip(word); else say(word); // an English prompt only loads the sound for later
  }

  // The typed answer with wrong, extra and missing letters marked.
  function typedRow(r, showMarks) {
    const row = $('typedRow');
    row.textContent = '';
    if (r.empty) { row.appendChild(el('span', 'none', 'no answer')); return; }
    if (r.typedArticle) row.appendChild(el('span', r.articleWrong ? 'bad' : '', r.typedArticle + ' '));
    else if (r.articleMissing) row.appendChild(el('span', 'bad', '___ '));
    if (!showMarks) { row.appendChild(el('span', 'extra', r.typed)); return; }
    r.ops.forEach(function (op) {
      if (op.kind === 'sub' || op.kind === 'swap' || (op.kind === 'case' && r.caseWrong)) row.appendChild(el('span', 'bad', op.y));
      else if (op.kind === 'extra') row.appendChild(el('span', 'extra', op.y));
      else if (op.kind === 'miss') row.appendChild(el('span', 'bad', '_'));
      else row.appendChild(el('span', '', op.y));
    });
  }

  // The correct answer with the corrected letters highlighted.
  function correctRow(r, word, toGerman, showMarks) {
    const row = $('correctRow');
    row.textContent = '';
    if (toGerman && word.art) row.appendChild(el('span', r.articleWrong || r.articleMissing ? 'fix' : '', word.art + ' '));
    if (!showMarks || r.empty) { row.appendChild(el('span', '', r.target)); return; }
    r.ops.forEach(function (op) {
      if (op.kind === 'extra') return;
      if (op.kind === 'sub' || op.kind === 'swap' || op.kind === 'miss' || (op.kind === 'case' && r.caseWrong)) row.appendChild(el('span', 'fix', op.t));
      else if (op.kind === 'case' || op.kind === 'plain') row.appendChild(el('span', 'note', op.t));
      else row.appendChild(el('span', '', op.t));
    });
  }

  function submit() {
    const word = current.word, dir = current.dir, toGerman = dir === 'e2d';
    let r = E.grade(word, dir, $('answer').value, WORDS);
    // By ear, a word that sounds the same counts too (sie and Sie).
    if (current.listen && r.grade === 'wrong' && !r.empty) {
      const sound = E.display(word).toLowerCase();
      WORDS.forEach(function (w) {
        if (w.id === word.id || E.display(w).toLowerCase() !== sound || r.grade !== 'wrong') return;
        const alt = E.grade(w, dir, $('answer').value, WORDS);
        if (alt.grade === 'correct' || alt.grade === 'almost') r = alt;
      });
    }
    if (r.grade === 'retry') {
      setSub('“' + E.display(r.synonym) + '” fits the meaning too, but another word is wanted here. Try again.', true);
      $('answer').select();
      return;
    }
    // A wrong answer gets one more try before it counts. An empty box means
    // "I don't know" and goes straight to the answer.
    if (r.grade === 'wrong' && !r.empty && !current.second) {
      current.second = true;
      setSub('Not quite. One more try, or press Enter on an empty box to see the answer.', true);
      $('answer').select();
      shake($('answer'));
      return;
    }
    const secondTry = !!current.second && r.grade === 'correct';
    // Right at the first try within a couple of seconds: a fast answer.
    const fast = data.params.fastSeconds > 0 && !current.second && !current.practice && current.since &&
      performance.now() - current.since < data.params.fastSeconds * 1000;
    // A near miss in the English spelling is not what is being learned here:
    // it counts as correct, with the slip still marked on screen.
    const englishSlip = !toGerman && r.grade === 'almost';
    if (englishSlip) r.grade = 'correct';
    // Only the first answer to a card moves its confidence. Practice rounds
    // after a missed German word do not.
    let conf = 'Practice round · confidence unchanged', justMastered = false, fadeNote = '', wasFast = false;
    if (!current.practice) {
      const wasMastered = E.isMastered(data.state, word.id, data.params);
      const wasEver = !!(data.state.ever && data.state.ever[word.id]);
      // Right word but der/die/das wrong or left out: a small loss instead of a gain.
      const articleSlip = r.grade !== 'wrong' && (r.articleWrong || r.articleMissing);
      // Right only on the second try: the gain of an "almost".
      const change = E.answer(data.state, word.id, dir, articleSlip ? 'article' : secondTry ? 'almost' : r.grade, data.params, current.listen,
        fast && r.grade === 'correct' && !articleSlip ? data.params.fastBonus : 1);
      const nowMastered = E.isMastered(data.state, word.id, data.params);
      save();
      conf = 'Confidence ' + pct(change.before) + ' → ' + pct(change.after);
      justMastered = nowMastered && !wasMastered && !wasEver; // the party is for the first time only
      if (nowMastered && !wasMastered) conf += wasEver ? ' · mastered again' : ' · mastered';
      wasFast = fast && r.grade === 'correct' && !articleSlip;
      if (wasFast) conf += ' · fast answer, bigger gain';
      if (current.listen && r.grade === 'wrong') conf += ' · missed by ear only, small loss';
      if (change.quick) conf += ' · asked again within ' + (data.params.quickWindow === 1 ? 'a minute' : data.params.quickWindow + ' minutes') + ', smaller gain';
      if (change.refunded) conf += ' · remembered after a break, so the fading is undone';
      if (change.halfLife > 0) fadeNote = 'Untouched, it fades by half in ' + days(change.halfLife) + '.';
      if (wasMastered && !nowMastered) conf += ' · no longer mastered';
    }

    mode = 'feedback';
    if (toGerman) say(word); // first thing, so the voice starts with the key press
    setCard('is-' + r.grade);
    showIcon(word);
    if (wasFast && !justMastered) zoom(); else if (r.grade === 'correct' && !justMastered) chime();
    $('answerArea').hidden = true;
    $('feedback').hidden = false;
    $('verdict').textContent = secondTry ? 'Correct on the second try' : englishSlip ? 'Correct · English spelling slip, full credit' : r.grade === 'correct' ? 'Correct' : r.grade === 'almost' ? 'Almost' : (r.empty ? 'Here it is' : 'Not quite');

    const showMarks = !r.empty && (r.grade !== 'wrong' || r.cost <= Math.ceil(Array.from(r.target).length / 2));
    typedRow(r, showMarks);
    // An answer identical to the correct one is not repeated.
    const identical = r.grade === 'correct' && r.ops.every(function (op) { return op.kind === 'ok'; });
    $('typedKey').hidden = identical;
    $('typedRow').hidden = identical;
    correctRow(r, word, toGerman, showMarks);

    const notes = $('notes');
    notes.textContent = '';
    const pair = el('div');
    // The side that translates the prompt is gold: English after a German
    // prompt, German after an English one.
    pair.appendChild(el('b', toGerman ? 'gold' : '', E.display(word)));
    pair.appendChild(document.createTextNode(' — '));
    pair.appendChild(el('span', toGerman ? '' : 'gold', meanings(word)));
    notes.appendChild(pair);
    if (r.confusedWith) {
      const other = r.confusedWith;
      notes.appendChild(el('div', '', '“' + (toGerman ? E.display(other) : other.en[0]) + '” is a different word: ' +
        (toGerman ? meanings(other) : E.display(other)) + '.'));
    }
    if (r.articleWrong) notes.appendChild(el('div', '', 'The article is ' + word.art + '.'));
    if (r.articleMissing) notes.appendChild(el('div', '', 'The article is missing: ' + word.art + '.'));
    if (r.caseWrong) notes.appendChild(el('div', '', 'Check the capital letters: nouns start with a capital, other words do not.'));
    notes.appendChild(el('div', '', conf));
    if (fadeNote) notes.appendChild(el('div', '', fadeNote));
    // Mastery needs both directions, so the other one is shown while it is short.
    const otherCard = E.card(data.state, word.id, toGerman ? 'd2e' : 'e2d');
    if (otherCard && E.conf(otherCard, data.params) < data.params.masteredAt) {
      notes.appendChild(el('div', '', (toGerman ? 'German → English' : 'English → German') + ' is at ' + pct(E.conf(otherCard, data.params)) +
        ' · mastered when both reach ' + pct(data.params.masteredAt)));
    }

    $('prompt').textContent = toGerman ? meanings(word) : E.display(word);
    setSub('');
    $('keyEnter').lastChild.textContent = ' next';
    $('keyTab').hidden = false;
    renderStats();
    if (toGerman && r.grade !== 'correct') startCopy();
    // Wrong for good: the text box shakes if it is still there (the copy box
    // after a German word), otherwise the card does.
    if (r.grade === 'wrong' && !r.empty) shake($('answerArea').hidden ? $('card') : $('answer'));
    if (wasFast) raceCar(); // last, once the card has its final height
    if (justMastered) {
      $('verdict').textContent += ' · word mastered!';
      celebrate();
    } else {
      autoNext(data.params.autoNext * 1000);
    }
  }

  // After a German answer that was not fully correct: a box opens under the
  // feedback to type the word while seeing it. This step is optional.
  function startCopy() {
    mode = 'copy';
    $('card').classList.add('copying');
    showAnswerBox(true, 'Type the green word to practise, or press Enter');
    $('keyEnter').lastChild.textContent = ' try the card again';
  }

  // A copy of a word that is on screen: article, capitals and umlauts all right.
  function exactCopy(word, typed) {
    const r = E.grade(word, 'e2d', typed, WORDS);
    return r.grade === 'correct' && !r.articleWrong && r.ops.every(function (op) { return op.kind !== 'plain'; });
  }

  // Enter on a new-word card: an empty box moves on, anything typed must
  // match the word before the game continues.
  function submitIntro() {
    const input = $('answer'), word = current.word;
    if (current.stage === 'guess') {
      const g = input.value.trim() === '' ? null : E.grade(word, 'd2e', input.value, WORDS).grade;
      revealIntro(g === 'correct' || g === 'almost');
      return;
    }
    if (input.value.trim() !== '' && !exactCopy(word, input.value)) {
      $('copyMsg').textContent = 'Not identical yet. Compare it with the word above: article, capitals and umlauts, or clear the box and press Enter to skip.';
      input.select();
      return;
    }
    E.markShown(data.state, word.id, data.params);
    next();
  }

  // Enter in the copy box: empty skips the step, anything typed must match
  // the word exactly (umlauts included, capitals aside) to pass.
  function submitCopy() {
    const input = $('answer'), word = current.word;
    if (input.value.trim() === '') { startRecall(); return; }
    if (exactCopy(word, input.value)) { startRecall(); return; }
    $('copyMsg').textContent = 'Not identical yet. Compare it with the green word: article, capitals and umlauts, or clear the box and press Enter to skip.';
    input.select();
  }

  // The same card again as a fresh question, answer hidden. It repeats until
  // it is answered correctly once.
  function startRecall() {
    const word = current.word;
    slideCard();
    setCard('');
    $('feedback').hidden = true;
    showQuestion(word, 'e2d');
    current.practice = true;
    $('label').firstChild.textContent = 'English → German · practice';
    setSub('Type the German word from memory' + (word.art ? ' with its article (der, die, das)' : ''));
  }

  // -------------------------------------------------------------- keyboard

  document.addEventListener('keydown', function (e) {
    // F2 opens the class words, and closes them again.
    if (e.key === 'F2') {
      e.preventDefault();
      if ($('words').open) $('words').close();
      else if (!anyDialogOpen()) { openWords('class'); $('classText').focus(); }
      return;
    }
    if (anyDialogOpen()) return;
    if (e.key === 'F4') { e.preventDefault(); toggleClassMode(); return; }
    if (e.key === 'Escape') { e.preventDefault(); openSettings(); return; }
    const input = $('answer');
    // Space replays the German word whenever it is on screen and would not
    // be part of an answer being typed; Tab always does.
    if (e.key === 'Tab' || (e.key === ' ' && (!typing() || input.value === ''))) {
      e.preventDefault();
      if (current && germanVisible()) say(current.word);
      return;
    }
    if (e.key === 'Enter') {
      if (e.repeat) return;
      e.preventDefault();
      if (mode === 'question') submit();
      else if (mode === 'copy') submitCopy();
      else if (mode === 'intro') submitIntro();
      else if (mode === 'feedback') next();
      return;
    }
    // Any other key goes to the answer box, wherever the focus was.
    if (typing() && document.activeElement !== input && !e.ctrlKey && !e.metaKey && !e.altKey) input.focus();
  });

  // The speaker of a listening card plays the word again.
  $('prompt').addEventListener('click', function () {
    if (mode === 'question' && current && current.listen) say(current.word);
  });
  document.addEventListener('click', focusAnswer);
  window.addEventListener('focus', focusAnswer);

  $('umlauts').addEventListener('click', function (e) {
    const btn = e.target.closest('button[data-char]');
    if (!btn) return;
    const input = $('answer');
    const start = input.selectionStart, end = input.selectionEnd;
    input.value = input.value.slice(0, start) + btn.dataset.char + input.value.slice(end);
    input.focus();
    input.setSelectionRange(start + 1, start + 1);
  });

  // ------------------------------------------------------ automatic umlauts
  // Typing ae, oe or ue turns into ä, ö or ü 0.3 seconds later. Backspace
  // right after a change brings the two letters back and leaves them alone.
  // ss turns into ß only where the word on the card has one, because plenty
  // of words keep a real ss (Wasser, essen).
  const TO_UMLAUT = { ae: 'ä', oe: 'ö', ue: 'ü', ss: 'ß' };

  // Does the wanted word have its ß right where this ss was typed?
  function eszettFits(typedBefore) {
    if (!current || !current.word) return false;
    const w = current.word, typed = typedBefore + 'ß';
    const forms = [E.display(w), w.de].concat(w.deAlt || []);
    return forms.some(function (f) {
      if (f.indexOf('ß') === -1) return false;
      for (let n = Math.max(1, typed.length - 3); n <= Math.min(f.length, typed.length + 3); n++) {
        if (f[n - 1] === 'ß' && E.align(f.slice(0, n), typed).cost === 0) return true;
      }
      return false;
    });
  }
  let undone = {}, lastSwap = null, measure = null;

  function germanTyping() { return mode === 'intro' || mode === 'copy' || (mode === 'question' && current.dir === 'e2d'); }

  // Beginnings of vocabulary words that really are spelled with ae/oe/ue
  // (zuerst), so those are never turned into an umlaut.
  function literalPrefixes() {
    if (literal) return literal;
    literal = {};
    WORDS.forEach(function (w) {
      [w.de].concat(w.deAlt || []).join(' ').toLowerCase().split(' ').forEach(function (tok) {
        const re = /ae|oe|ue/g;
        let m;
        while ((m = re.exec(tok))) literal[tok.slice(0, m.index + 2)] = true;
      });
    });
    return literal;
  }

  // A coloured copy of the new letter drops onto its place in the box.
  function morph(idx, ch) {
    const input = $('answer'), cs = getComputedStyle(input);
    measure = measure || document.createElement('canvas').getContext('2d');
    measure.font = cs.fontStyle + ' ' + cs.fontWeight + ' ' + cs.fontSize + ' ' + cs.fontFamily;
    const x = input.offsetLeft + parseFloat(cs.borderLeftWidth) + parseFloat(cs.paddingLeft) +
      measure.measureText(input.value.slice(0, idx)).width - input.scrollLeft;
    const g = el('span', 'morph', ch);
    g.style.left = x + 'px';
    g.style.top = input.offsetTop + 'px';
    g.style.lineHeight = input.offsetHeight + 'px';
    $('answerArea').appendChild(g);
    g.addEventListener('animationend', function () { g.remove(); });
    const btn = document.querySelector('#umlauts button[data-char="' + ch.toLowerCase() + '"]');
    if (btn) { btn.classList.add('pulse'); setTimeout(function () { btn.classList.remove('pulse'); }, 450); }
  }

  // May the pair at position i of the text become its umlaut or ß?
  function convertible(v, i) {
    const low = v.substr(i, 2).toLowerCase();
    if (!TO_UMLAUT[low] || undone[i]) return false;
    if (low === 'ss') return eszettFits(v.slice(0, i));
    const before = i > 0 ? v[i - 1].toLowerCase() : '';
    if (low === 'ue' && (before === 'a' || before === 'e' || before === 'q')) return false; // Frauen, teuer, bequem
    return !literalPrefixes()[v.slice(0, i + 2).toLowerCase().split(' ').pop()];
  }

  // Goes over the whole box and changes every pair that qualifies, wherever
  // it is and however fast it was typed. It runs 0.3 seconds after each key.
  function sweep() {
    const input = $('answer');
    if (!germanTyping()) return;
    let v = input.value, caret = input.selectionStart;
    const done = [];
    for (let i = 0; i < v.length - 1; i++) {
      if (!convertible(v, i)) continue;
      const pair = v.substr(i, 2), low = pair.toLowerCase();
      const ch = low !== 'ss' && pair[0] === pair[0].toUpperCase() ? TO_UMLAUT[low].toUpperCase() : TO_UMLAUT[low];
      v = v.slice(0, i) + ch + v.slice(i + 2);
      if (caret >= i + 2) caret--;
      const moved = {};
      Object.keys(undone).forEach(function (k) { moved[+k > i ? +k - 1 : +k] = true; });
      undone = moved;
      done.push({ idx: i, pair: pair, ch: ch });
    }
    if (!done.length) return;
    input.value = v;
    input.setSelectionRange(caret, caret);
    lastSwap = done[done.length - 1];
    done.forEach(function (d) { morph(d.idx, d.ch); });
  }

  $('answer').addEventListener('input', function (e) {
    const input = $('answer');
    lastSwap = null;
    $('copyMsg').textContent = ''; // the "not identical" note is about the previous try
    if (input.value === '') undone = {};
    if (!germanTyping() || (e.inputType || '').indexOf('delete') === 0) return;
    setTimeout(sweep, 300);
  });

  $('answer').addEventListener('keydown', function (e) {
    const input = $('answer');
    if (e.key !== 'Backspace' || !lastSwap) return;
    const s = lastSwap;
    if (input.selectionStart !== s.idx + 1 || input.selectionEnd !== s.idx + 1 || input.value[s.idx] !== s.ch) return;
    e.preventDefault();
    input.value = input.value.slice(0, s.idx) + s.pair + input.value.slice(s.idx + 1);
    input.setSelectionRange(s.idx + 2, s.idx + 2);
    undone[s.idx] = true;
    lastSwap = null;
  });

  // ----------------------------------------------------------- class words

  // Finds the vocabulary word a pasted German word refers to: the same word
  // (capitals and umlaut spellings ignored), or a single near-spelling.
  function findExisting(de, en) {
    let exact = null, alt = null;
    const near = [];
    WORDS.forEach(function (w) {
      const cost = E.align(w.de, de).cost;
      if (cost === 0) exact = exact || w;
      else if (cost <= E.tolerance(w.de)) near.push(w);
      if ((w.deAlt || []).some(function (a) { return E.align(a, de).cost === 0; })) alt = alt || w;
    });
    if (exact || alt) return exact || alt;
    if (near.length !== 1) return null;
    if (!en.length) return near[0];
    const theirs = near[0].en.map(E.normEn);
    return en.some(function (m) { return theirs.indexOf(E.normEn(m)) !== -1; }) ? near[0] : null;
  }

  // The vocabulary word spelled exactly like this (capitals and umlaut spellings ignored).
  function findExact(tok) {
    for (let k = 0; k < WORDS.length; k++) {
      const w = WORDS[k];
      if ([w.de].concat(w.deAlt || []).some(function (c) { return E.align(c, tok).cost === 0; })) return w;
    }
    return null;
  }

  // Reads pasted text and proposes what to do with it. Nothing is saved here:
  // the proposals are shown for approval first.
  function analyseClassText(text) {
    const items = [], seen = {};
    let already = 0;
    function propose(item, key) {
      if (seen[key]) return;
      seen[key] = true;
      items.push(item);
    }
    function existing(w, from) {
      if (w.mine || data.classIds[w.id]) { if (!seen['w:' + w.id]) { seen['w:' + w.id] = true; already++; } return; }
      propose({ kind: 'mark', word: w, from: from }, 'w:' + w.id);
    }
    text.split(/\r?\n/).forEach(function (raw) {
      const line = raw.replace(/^[\s•*·\-–—]+/, '').trim();
      if (!line || /^\[.*\]?$/.test(line) || !/[a-zäöüß]/i.test(line)) return;
      const parts = line.split(/\s+[-–—=:]\s*|[-–—=:]\s+|\t+/);
      let de = parts[0].trim().replace(/\s+/g, ' '), art = '';
      const en = parts.slice(1).join(' ').split(/\s*[\/|;,]\s*/).map(function (x) { return x.trim(); }).filter(Boolean);
      const m = /^(der|die|das)\s+(.+)$/i.exec(de);
      if (m) { art = m[1].toLowerCase(); de = m[2]; }
      if (!de) return;
      const found = findExisting(de, en);
      if (found) existing(found, de);
      else if (en.length) propose({ kind: 'new', de: de, art: art, en: en }, 'n:' + de.toLowerCase());
      else if (/\s/.test(line)) {
        // A sentence or free text: pick out the words the game already has.
        line.split(/[^A-Za-zÄÖÜäöüß-]+/).forEach(function (tok) {
          if (tok.length < 2) return;
          const hit = findExact(tok);
          if (hit) existing(hit, tok);
          else propose({ kind: 'unknown', de: tok }, 'n:' + tok.toLowerCase());
        });
      } else propose({ kind: 'unknown', de: de, art: art }, 'n:' + de.toLowerCase());
    });
    return { items: items, already: already };
  }

  // Shows the proposals with a tick box each. A word the game does not know
  // can be added by typing its English meaning next to it.
  let review = null;
  function showReview(result) {
    review = result;
    const box = $('classReview');
    box.textContent = '';
    $('classResult').textContent = '';
    if (!result.items.length) {
      $('classResult').textContent = result.already ? 'Nothing new: ' + result.already + ' of these words are already prioritised.' : 'No words found in that text.';
      $('reviewActions').hidden = true;
      review = null;
      return;
    }
    const order = { 'new': 0, mark: 1, unknown: 2 };
    result.items.sort(function (x, y) { return order[x.kind] - order[y.kind]; });
    result.items.forEach(function (item) {
      const row = el('label', 'review-row');
      const tick = el('input');
      tick.type = 'checkbox';
      tick.checked = item.kind !== 'unknown';
      item.tick = tick;
      row.appendChild(tick);
      if (item.kind === 'new') {
        row.appendChild(el('span', 'tag new', 'new word'));
        row.appendChild(el('b', '', (item.art ? item.art + ' ' : '') + item.de));
        row.appendChild(el('span', 'en', item.en.join(' / ')));
      } else if (item.kind === 'mark') {
        row.appendChild(el('span', 'tag', 'in the game'));
        row.appendChild(el('b', '', E.display(item.word)));
        const same = item.from.toLowerCase() === item.word.de.toLowerCase();
        row.appendChild(el('span', 'en', meanings(item.word) + (same ? '' : ' · you wrote “' + item.from + '”')));
      } else {
        row.appendChild(el('span', 'tag unknown', 'not known'));
        row.appendChild(el('b', '', (item.art ? item.art + ' ' : '') + item.de));
        const input = el('input');
        input.type = 'text';
        input.placeholder = 'English meaning, to add it';
        input.addEventListener('input', function () { tick.checked = input.value.trim() !== ''; });
        item.input = input;
        row.appendChild(input);
      }
      box.appendChild(row);
    });
    if (result.already) box.appendChild(el('div', 'empty', result.already + ' more are already prioritised and are not listed.'));
    $('reviewActions').hidden = false;
  }

  function applyReview() {
    if (!review) return;
    let created = 0, marked = 0;
    review.items.forEach(function (item) {
      if (!item.tick.checked) return;
      if (item.kind === 'mark') { data.classIds[item.word.id] = true; marked++; return; }
      const en = item.kind === 'new' ? item.en :
        item.input.value.split(/\s*[\/|;,]\s*/).map(function (x) { return x.trim(); }).filter(Boolean);
      if (!en.length || byId[item.de]) return;
      const w = { id: item.de, de: item.de, art: item.art || '', en: en, lvl: '', deAlt: [], topic: 'From class', custom: true };
      data.custom.push(w);
      data.classIds[w.id] = true;
      byId[w.id] = w;
      created++;
    });
    rebuildWords();
    save();
    clearReview();
    const bits = [];
    if (created) bits.push(created + ' new ' + (created === 1 ? 'word' : 'words') + ' added');
    if (marked) bits.push(marked + ' existing ' + (marked === 1 ? 'word' : 'words') + ' marked as class words');
    $('classResult').textContent = bits.length ? bits.join(' · ') + '.' : 'Nothing was selected.';
    $('classText').value = '';
  }
  function clearReview() {
    review = null;
    $('classReview').textContent = '';
    $('reviewActions').hidden = true;
  }

  function removeClassWord(id) {
    delete data.classIds[id];
    data.custom = data.custom.filter(function (w) { return w.id !== id; });
    rebuildWords();
    E.reconcile(data.state, WORDS);
    save();
  }

  // ------------------------------------------------------------ word lists

  let tab = 'mastered';
  function wordStatus(w) {
    const a = E.card(data.state, w.id, 'd2e'), b = E.card(data.state, w.id, 'e2d');
    const weak = E.isWeak(data.state, w.id, 'd2e', data.params) || E.isWeak(data.state, w.id, 'e2d', data.params);
    return { started: !!(a && b), mastered: E.isMastered(data.state, w.id, data.params), weak: weak, a: a, b: b };
  }
  function renderWords() {
    const sets = {
      mastered: WORDS.filter(function (w) { return wordStatus(w).mastered; }),
      weak: WORDS.filter(function (w) { return wordStatus(w).weak; }),
      class: WORDS.filter(function (w) { return w.priority; }), // the notes plus pasted words
      play: WORDS.filter(function (w) { return wordStatus(w).started; })
    };
    const names = { mastered: 'Mastered', weak: 'Weak', class: 'Class words', play: 'In play' };
    Array.prototype.forEach.call($('tabs').children, function (b) {
      b.textContent = names[b.dataset.tab] + ' (' + sets[b.dataset.tab].length + ')';
      b.className = b.dataset.tab === tab ? 'active' : '';
    });
    $('pasteBox').hidden = tab !== 'class';
    const box = $('wordList');
    box.textContent = '';
    const list = sets[tab].slice().sort(function (x, y) { return x.de.localeCompare(y.de, 'de', { sensitivity: 'base' }); });
    if (!list.length) {
      box.appendChild(el('div', 'empty', tab === 'mastered' ? 'No mastered words yet. A word is mastered when both directions reach ' +
        pct(data.params.masteredAt) + '.' : tab === 'weak' ? 'No weak words right now.' : tab === 'class' ? 'No class words yet. Paste some above.' : 'No words in play yet.'));
      return;
    }
    list.forEach(function (w) {
      const st = wordStatus(w);
      const row = el('div', 'row');
      const dot = el('i', 'dot' + (st.mastered ? ' on' : st.weak ? ' weak' : ''));
      dot.title = st.mastered ? 'Mastered' : st.weak ? 'Weak word' : 'Not mastered yet';
      row.appendChild(dot);
      row.appendChild(el('span', '', E.display(w)));
      row.appendChild(el('span', 'en', meanings(w)));
      row.appendChild(el('span', 'conf', st.started ? 'to English ' + pct(E.conf(st.a, data.params)) + ' · to German ' + pct(E.conf(st.b, data.params)) : 'not introduced yet'));
      if (tab === 'class' && !w.mine) { // the built-in notes words cannot be removed
        const x = el('button', '', '×');
        x.type = 'button';
        x.title = w.custom ? 'Remove this word' : 'Stop prioritising this word';
        x.addEventListener('click', function () {
          removeClassWord(w.id);
          renderWords();
          renderStats();
          if (current && !byId[current.word.id]) next();
        });
        row.appendChild(x);
      } else {
        row.appendChild(el('span', '', ''));
      }
      box.appendChild(row);
    });
  }
  function openWords(which) {
    tab = which;
    clearReview();
    $('classResult').textContent = '';
    renderWords();
    $('words').showModal();
  }
  $('tabs').addEventListener('click', function (e) {
    const b = e.target.closest('button[data-tab]');
    if (!b) return;
    tab = b.dataset.tab;
    renderWords();
  });
  $('addClass').addEventListener('click', function () { showReview(analyseClassText($('classText').value)); });
  $('confirmClass').addEventListener('click', function () { applyReview(); renderWords(); renderStats(); });
  $('cancelClass').addEventListener('click', function () { clearReview(); $('classResult').textContent = 'Nothing was added.'; });
  $('openClass').addEventListener('click', function () { openWords('class'); });
  $('closeWords').addEventListener('click', function () { $('words').close(); });
  $('words').addEventListener('close', focusAnswer);

  // -------------------------------------------------------------- settings

  function buildFields() {
    const box = $('fields');
    box.textContent = '';
    FIELDS.forEach(function (f) {
      const row = el('div', 'field');
      const label = el('label', '', f.label);
      label.htmlFor = 'f_' + f.key;
      const wrap = el('div', 'unit');
      const input = el('input');
      input.type = 'number';
      input.id = 'f_' + f.key;
      input.min = f.min; input.max = f.max; input.step = f.step;
      wrap.appendChild(input);
      if (f.pct) wrap.appendChild(el('span', '', '%'));
      row.appendChild(label);
      row.appendChild(wrap);
      if (f.hint) row.appendChild(el('div', 'hint', f.hint));
      box.appendChild(row);
      input.addEventListener('change', function () {
        let v = parseFloat(input.value);
        if (!isFinite(v)) v = f.pct ? E.DEFAULTS[f.key] * 100 : E.DEFAULTS[f.key];
        v = Math.min(f.max, Math.max(f.min, v));
        data.params[f.key] = f.pct ? v / 100 : v;
        save();
        fillFields();
        renderStats();
      });
    });
  }
  function fillFields() {
    FIELDS.forEach(function (f) {
      const v = data.params[f.key];
      $('f_' + f.key).value = f.pct ? Math.round(v * 1000) / 10 : v;
    });
    $('muted').checked = data.muted;
    $('sound').checked = data.sound;
  }
  function openSettings() {
    fillFields();
    armReset(false);
    $('settings').showModal();
  }
  let resetArmed = false;
  function armReset(on) {
    resetArmed = on;
    $('reset').textContent = on ? 'Click again to erase all progress' : 'Reset progress';
  }

  $('openSettings').addEventListener('click', openSettings);
  $('close').addEventListener('click', function () { $('settings').close(); });
  $('settings').addEventListener('close', focusAnswer);
  $('defaults').addEventListener('click', function () {
    data.params = Object.assign({}, E.DEFAULTS);
    save(); fillFields(); renderStats();
  });
  $('reset').addEventListener('click', function () {
    if (!resetArmed) { armReset(true); return; }
    armReset(false);
    $('settings').close();
    startOver();
  });

  // Back to an empty pool: every confidence is erased and the game begins
  // again with the "words in the first pool" setting. Class words, settings
  // and the voice are kept.
  function startOver() {
    data.state = E.newState();
    save();
    next();
  }
  let overTimer = null;
  $('startOver').addEventListener('click', function () {
    const btn = $('startOver');
    clearTimeout(overTimer);
    if (btn.dataset.armed) {
      delete btn.dataset.armed;
      btn.textContent = 'start over';
      startOver();
      return;
    }
    btn.dataset.armed = '1';
    btn.textContent = 'click again to erase all progress';
    overTimer = setTimeout(function () { delete btn.dataset.armed; btn.textContent = 'start over'; }, 4000);
  });
  $('voice').addEventListener('change', function () { data.voiceURI = $('voice').value; save(); });
  $('muted').addEventListener('change', function () {
    data.muted = $('muted').checked;
    if (data.muted && synth) synth.cancel();
    save();
  });
  $('sound').addEventListener('change', function () {
    data.sound = $('sound').checked;
    save();
    if (data.sound) chime();
  });
  $('testVoice').addEventListener('click', function () { speak('Guten Tag! Das Wetter ist heute schön.'); });

  // ----------------------------------------------------------------- start

  $('toggleClassMode').addEventListener('click', toggleClassMode);
  showClassMode();
  buildFields();
  loadVoices();
  if (synth) synth.addEventListener('voiceschanged', loadVoices);
  next();
})();
