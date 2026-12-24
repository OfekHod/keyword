// The rides (rides.js): welcome → picker → each kind of ride → its destination → New ride, played through headless.
// RIDES: the kinds to ride, in turn (default: all); SHOT: stop on this screen for a screenshot ('pick', 'ticket', 'board',
// 'showcase', 'circleintro' (CIAT 'all': its last screen), 'bar' (BARST: the Blend-in ride's station reached), 'dest', 'night', 'welcome', 'call': Small Talk Express's call ringing; 'talk': its first sentence or
// question card, TALKT: 'sentence' or 'question'; 'tcard': a Time Traveller card, TTK: 'warm' (its board), 'twhen', 'tpick'
// or 'tense'). FASTR: the screens' timings shortened (KW_RIDES_FAST).
var P = document.createElement('pre'); P.id = 'OUT'; P.style.display = 'none'; document.body.appendChild(P);
var log = [], n = 0, ph = 0, ri = 0, cards = 0, stopped = false;
// The in-between scenes (the platform's departure, arrival, welcome; any ride screen or layer): nothing in them may cover the
// screen by mistake (a box that took a game-wide class once filled it). A box of the platform bigger than a box, or anything
// fixed inside a screen or layer, is a LAYOUT problem.
(function () { var said = {};
  setInterval(function () { try {
    var bad = [];
    document.querySelectorAll('.kr-hs-chips span').forEach(function (c) { var r = c.getBoundingClientRect(); if (r.height > 80 || r.width > innerWidth * .9) bad.push('box "' + c.textContent + '" ' + Math.round(r.width) + 'x' + Math.round(r.height)); });
    document.querySelectorAll('.kr-ov *, .kr-pop *').forEach(function (x) { if (getComputedStyle(x).position === 'fixed') bad.push('fixed ' + x.tagName.toLowerCase() + '.' + String(x.className).split(' ').join('.')); });
    // the header's buttons (menu, map) stay tappable in every scene: what a tap on them would reach
    ['menuBtn', 'mapBtn'].forEach(function (id) { var b = document.getElementById(id); if (!b || b.hidden || document.querySelector('dialog[open]')) return; var r = b.getBoundingClientRect(); if (r.width < 4) return; var t = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); if (t && t !== b && !b.contains(t)) bad.push('COVERED ' + id + ' by ' + t.tagName.toLowerCase() + '.' + String(t.className).split(' ').join('.') + ' (' + (KW_RIDES.riding() || '-') + ')'); });
    bad.forEach(function (b) { if (!said[b]) { said[b] = 1; log.push('LAYOUT scene ' + ((window.kwRideScreen && kwRideScreen()) || '-') + ': ' + b); } });
  } catch (e) {} }, 120); })();
window.addEventListener('error', function (e) { log.push('ERR ' + e.message + ' @' + e.filename + ':' + e.lineno); });
function out() { P.textContent = log.join('\n'); }
function go() { if (window.NOGO) return; if (window.kwEnter) kwEnter(); }   // Enter, as a keyboard would (NOGO: never, as on a phone: every card must go on by itself)
function type(v) { var a = document.getElementById('answer'); a.value = v; a.dispatchEvent(new Event('input', { bubbles: true })); }
var KINDS = (window.RIDES || 'stranger,friends,swipe,shuttle,circle,time,tales,market,detective,mystery').split(',');
if (window.FASTR) window.KW_RIDES_FAST = true;
if (window.SHOT === 'circleintro' && window.CIAT !== 'all') window.KW_INTRO_HOLD = true;   // the Blend-in ride's first word stays (no turning to the next) for its screenshot
window.lazyTest = true; window.lazyFrame = window.lazyFrame || function (fn) { return setTimeout(fn, 16); };   // Speed Dating's swipes played through (lazy.js window.lazyGame)
function scr() { return window.kwRideScreen ? window.kwRideScreen() : ''; }
function stop(why) { stopped = true; log.push('stop ' + why); out(); }
function popWatch() { if (window.KW_FRIEND_POP && !window.KW_FRIEND_POP.w) { var f = window.KW_FRIEND_POP; window.KW_FRIEND_POP = function (o) { window.POPS = (window.POPS || 0) + 1; return f(o); }; window.KW_FRIEND_POP.w = 1; } if (window.DBG && window.KW_APP && !KW_APP.party.w) { var pf = KW_APP.party; KW_APP.party = function (o) { log.push('party ' + o.id + ' riding=' + KW_RIDES.riding() + ' scr=' + scr()); return pf(o); }; KW_APP.party.w = 1; } if (window.DBG && window.KW_FRIEND_PARTY && !KW_FRIEND_PARTY.w) { var fpf = KW_FRIEND_PARTY; window.KW_FRIEND_PARTY = function (o) { var st = KW_RIDES.state(); log.push('FP ' + o.id + (o.pre ? ' pre' : '') + ' made=' + o.made + ' phase=' + (st.ride && st.ride.phase) + ' held=' + st.held.length + ' t=' + n); return fpf(o); }; KW_FRIEND_PARTY.w = 1; } }
function play() {
  popWatch();   // one step of a card: answer it right
  var c = kwCur();
  var fp = document.querySelector('.fp');   // a friend's full card (it goes on by itself; a tap goes on early)
  if (fp) { if (!fp.kwSeen) { fp.kwSeen = Date.now(); var rd = window.KW_RIDES && KW_RIDES.riding && KW_RIDES.riding(); window.FPS = window.FPS || { ride: 0, dest: 0 }; window.FPS[rd ? 'ride' : 'dest']++; if (window.DBG || rd) log.push('fp seen ' + (fp.kwO && fp.kwO.id) + ' riding=' + rd + ' t=' + n); } else if (Date.now() - fp.kwSeen > 700) { var g = fp.querySelector('.fp-go'); (g || fp).click(); } return; }
  if (document.querySelector('.kwg-lazy') && KW_RIDES.riding() === 'swipe') {   // Speed Dating: its swipes played, all right (lazy.js lazyGame), then Continue on its end
    var ag = document.querySelector('.kwg-lazy .kwg-end .kwg-again');
    if (ag) { if (!window.SWEND) { window.SWEND = 1; var lz = KW_APP.data().lad; log.push('swipe end: ' + ((document.querySelector('.kwg-end h2') || {}).textContent || '') + ' · ' + ((document.querySelector('.kwg-end .kwg-lzh') || {}).textContent || '') + ' · played ' + (window.SWN || 0)); } ag.click(); return; }
    var lg = window.lazyGame && lazyGame.state();
    if (lg && lg.card && !lg.busy && lg.card !== window.SWLAST) { window.SWLAST = lg.card; window.SWN = (window.SWN || 0) + 1; lazyGame.choose(lg.n > 2 ? true : lg.up); }
    return;
  }
  if (document.querySelector('.kwg-talk')) { var lr = document.querySelector('.kwg-talk .lv-turn.in:not(.said):not(.gone) .lv-ring'); if (lr) { lr.click(); window.TALKN = (window.TALKN || 0) + 1; log.push('talk: my line ' + window.TALKN); } return; }   // a station's talk (live.js): each of your lines said; it ends and closes by itself
  if (document.querySelector('.kwg')) { var x =document.querySelector('.kwg .kwg-x, .kwg [aria-label="Close"]'); if (x) x.click(); else document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })); return; }
  if (c.mode === 'note') { var b = document.querySelector('#groupCard .gc-go'); if (b) b.click(); return; }
  if (c.mode === 'bonus') { var sg = KW_RIDES.riding() === 'swipe' && document.querySelector('#groupCard .sw-go'); if (sg) { if (!window.SWGO) { window.SWGO = 1; sg.click(); } return; } kwNext(); return; }   // Speed Dating's swipe card: Start swiping (other bonus cards: skipped)
  if (c.mode === 'sort' && KW_RIDES.riding() === 'detective' && window.kwSuspect && kwSuspect()) {   // Platform Detective: each case opened and solved (its cover, the witness, the right one tapped)
    if (document.querySelector('#verbSort .cf-folder')) { if (!window.SUSOPEN || Date.now() - window.SUSOPEN > 1500) { window.SUSOPEN = Date.now(); log.push('case: ' + document.getElementById('label').textContent); kwSuspectOpen(); } return; }
    var sp = document.querySelectorAll('#verbSort .sus-p'), cs = kwSuspect();
    if (sp.length && document.querySelector('#verbSort .sus-clue.on')) sp[cs.ans].click();
    return;
  }
  if (window.kwBuild && kwBuild()) {   // the Build card: its pieces tapped in order, one step at a time
    var bs = kwBuild(), br = bs.rows[bs.act]; if (bs.done || !br) return;
    if (!bs.kwSeen) { bs.kwSeen = 1; cards++; log.push('build card ' + KW_APP.data().lad.ride.n + ' of ' + KW_APP.data().lad.ride.len + ' on ' + KW_RIDES.riding() + ': ' + bs.rows.map(function (r) { return r.want.join('|'); }).join(' ')); }
    bs.chips.filter(function (x) { return !x.found && x.t === br.want[br.n]; })[0].node.click(); return;
  }
  if (c.mode === 'tpick') { var bi = window.kwTimePick ? kwTimePick() : -1, tb = document.querySelectorAll('#timePick button'); if (tb[bi]) tb[bi].click(); else kwNext(); cards++; return; }   // Time Traveller: the right form, or the right time
  if (c.mode === 'tdone') return;   // (on by itself)
  var tin = window.kwTimeIntro && kwTimeIntro();   // Time Traveller's intro card: it reveals by itself, then its form typed (no Enter: it goes on by itself)
  if (tin) {
    var gk = document.getElementById('gkGo'), btn = [gk].concat([].slice.call(document.querySelectorAll('#goRow button'))).filter(function (b) { return b && !b.hidden && b.offsetParent && getComputedStyle(b).visibility !== 'hidden' && /Continue|Next|Weiter|המשך/.test(b.textContent); });
    if (btn.length && !window.TINBTN) { window.TINBTN = 1; log.push('TINTRO BUTTON "' + btn[0].textContent + '" in ' + tin.mode); }
    if (tin.mode === 'copy' && !document.getElementById('answerArea').hidden && document.getElementById('answer').value !== tin.form) { if (!window.TINT) window.TINT = Date.now(); type(tin.form); }
    return;
  }
  if (c.mode === 'question' && !c.id && window.kwGramSay && kwGramSay() && kwGramSay().verb) { type(kwGramSay().gaps); go(); cards++; return; }   // a tense form typed
  if (c.mode === 'sort') { if ((document.querySelector('#verbSort:not([hidden]) .vs-bins.match') || (window.kwMatchIntro && kwMatchIntro())) && window.kwEnter) kwEnter(); else kwNext(); return; }   // a group's matching: skipped (its own drivers play it)   // a verb's tense warm-up: left (its own drivers play it)
  if (c.mode === 'question' && c.id) { type(c.dir === 'e2d' ? c.de : String(c.en).replace(/\s*\([^)]*\)/g, '').split(/[,;]/)[0]); go(); cards++; return; }
  if (c.mode === 'intro' && c.stage === 'meet') return;   // a word intro card (Stranger Express): its meaning comes by itself
  if (c.mode === 'intro' && document.getElementById('card').classList.contains('kw-meet-rev') && (document.getElementById('answerArea').hidden || !(window.kwMeetSeen = (window.kwMeetSeen || 0) + 1) || window.kwMeetSeen % 4)) return;   // its reveal: a moment to look before the word is written
  if (window.KNOW && c.mode === 'intro' && c.stage === 'meaning') { var kb = document.getElementById('gkKnow'); if (kb && !kb.hidden && !kb.dataset.t) { kb.dataset.t = 1; setTimeout(function () { delete kb.dataset.t; }, 1500); log.push('I know it: ' + c.de); kb.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })); } return; }   // KNOW: every intro card answered with I know it (no practice: the next card)
  if (c.mode === 'intro' && c.stage === 'meaning') { type(String(c.en).replace(/\s*\([^)]*\)/g, '').split(/[,;]/)[0]); go(); return; }   // a word intro card: its meaning first, then the word
  if (c.mode === 'intro' && c.stage === 'guess') { type(String(c.en).replace(/\s*\([^)]*\)/g, '').split(/[,;]/)[0]); go(); cards++; return; }
  if (c.mode === 'intro' || c.mode === 'copy') { type(c.de || ''); go(); return; }
  if (c.mode === 'story' || c.mode === 'suspect' || c.mode === 'idle' && !scr()) { kwNext(); return; }
  if (c.mode === 'feedback' || c.mode === 'idle') { go(); return; }   // (NOGO: an answer shown must go on by itself)
  if (window.kwEnter) kwEnter();   // a card whose task is on it (a picture, tiles, a board, a group card): played as by its Enter
}
function callRoot() { if (window.KW_CALL && KW_CALL.open && !KW_CALL.open()) return null;   /* (a call over: its layer may still be fading out) */
  var hs = document.body.children; for (var i = 0; i < hs.length; i++) if (hs[i].shadowRoot && hs[i].shadowRoot.getElementById('phone')) return hs[i].shadowRoot; return null; }
function prep(k) {   // a ride that needs something first: its circle, its verb
  var s = KW_RIDES.state();
  if (k === 'circle') { var ws = Object.keys(KW_APP.data().lad.words), g = ''; for (var i = 0; i < ws.length && !g; i++) { var gid = kwBlendGroupOf(ws[i]); if (gid && kwBlendWords(gid).length >= 3) g = gid; } if (!g) return false; s.unlocked.circle = { at: Date.now(), arg: g }; }
  if (k === 'time') { var p = KW_APP.tenseCand(); if (!p) { var vs = Object.keys(KW_APP.data().lad.words); for (var j = 0; j < vs.length && !p; j++) p = window.kwTenseUpPart(vs[j]); } if (!p) return false; s.unlocked.time = { at: Date.now(), arg: p }; }
  if (k === 'shuttle' && KW_APP.warmPick().length < 3) return false;
  if (k === 'mystery' && !KW_APP.L.talkReady(KW_APP.data().lad, KW_APP.course())) { var S0 = KW_APP.data().lad, t0 = KW_APP.L.talkPool(S0, KW_APP.course()); log.push('talk not open: words ' + t0.words + ' sentences ' + t0.sent + ' questions ' + t0.qa); return false; }
  return true;
}
function tick() {
  n++; out();
  if (n % 40 === 0) { var cc = window.kwCur ? kwCur() : {}; log.push('· t' + n + ' ph' + ph + ' ' + cc.mode + ' ' + scr()); }
  if (stopped) return;
  if (n > (window.MAXT || 900)) { log.push('end ' + n + ' screen ' + scr()); return out(); }
  if (ph === 0) { var sk = document.querySelector('.kw-intro-full .kw-skip'); if (sk) { sk.click(); ph = 1; } return setTimeout(tick, 400); }
  if (ph === 1) { var lv = document.querySelectorAll('.kw-level button.kw-lv'); if (lv.length) { lv[window.LV || 1].click(); ph = 2; log.push('level'); } else { var sk2 = document.querySelector('.kw-intro-full .kw-skip'); if (sk2) sk2.click(); } return setTimeout(tick, 400); }
  var nm = document.querySelector('.kw-level input.kw-name'); if (nm) { nm.value = 'Lina'; document.querySelector('.kw-level .re-row button').click(); return setTimeout(tick, 400); }
  if (ph === 2) { if (document.querySelector('.kw-level, .kw-intro-full')) { play(); return setTimeout(tick, 400); } kwFreePlay(); kwNext(); ph = 3; return setTimeout(tick, 600); }
  var s = scr();
  if (s === 'goal') { var gm = document.querySelector('.kr-scr:not(.kr-out) .kr-gl-more'); if (gm && !gm.kwT) { gm.kwT = 1; log.push('goal: ' + document.querySelector('.kr-scr:not(.kr-out) .kr-gl').textContent.replace(/\s+/g, ' ')); if (window.SHOT === 'goal') return stop('goal'); gm.click(); } return setTimeout(tick, 400); }   // the day's goal, the tutorial over: its two buttons
  if (ph === 3) {   // the picker
    if (s === 'welcome' && window.SHOT !== 'welcome') { var wg = document.querySelector('.kr-scr:not(.kr-out) #kr-go'); if (wg && !wg.classList.contains('kr-press')) { log.push('welcome: ' + (document.querySelector('.kr-wb-lbl') || {}).textContent); wg.click(); } return setTimeout(tick, 300); }   // a new game's welcome first
    if (s === 'conn') {   // a connection offered after the destination (a line that opened on the ride): taken the first time, declined after
      var cn = document.querySelector('.kr-scr:not(.kr-out) .kr-cn'); if (!cn || cn.kwDone) return setTimeout(tick, 300);
      cn.kwDone = 1; window.CONN = (window.CONN || 0) + 1;
      var cjs = [].slice.call(cn.querySelectorAll('.kr-jc')), cj = cjs[0], ck = cj.dataset.id;   // (several: the new lines first, Bond Lane after Stranger Express)
      log.push('connection ' + cjs.map(function (x) { return x.dataset.id + ': ' + x.querySelector('b').textContent + ' · ' + x.querySelector('.kr-tx>span').textContent; }).join(' | ') + ' · ' + cn.querySelector('.kr-cn-dep').textContent);
      if (window.SHOT === 'conn') return setTimeout(function () { stop('conn'); }, 3200);
      if (window.CONN === 1) { log.push('connection taken: ' + ck); cj.click(); ph = 4; return setTimeout(tick, 1000); }
      var nw = cjs.map(function (x) { return x.dataset.id; }).filter(function (k) { return ['friends', 'swipe', 'stranger'].indexOf(k) < 0;   /* (the three regular rides have their own tickets: never the special) */ })[0];
      log.push('connection declined'); window.DECL = nw || ''; cn.querySelector('#kr-no').click(); return setTimeout(tick, 600);
    }
    if (s === 'pick' && window.DECL) { var spj = document.querySelector('.kr-scr:not(.kr-out) .kr-jc.kr-spec'); log.push('special after declining ' + window.DECL + ': ' + (spj ? spj.dataset.id : 'none') + ((spj && spj.dataset.id === window.DECL) || document.querySelector('.kr-scr:not(.kr-out) .kr-sides .kr-jc[data-id="' + window.DECL + '"]') ? ' (ok)' : ' (WRONG)')); window.DECL = ''; }
    if (s !== 'pick') { if (window.SHOT === 'welcome' && n > 6) { kwRideWelcome(); ph = 9; return setTimeout(tick, 400); } play(); return setTimeout(tick, 300); }
    log.push('pick: ' + [].map.call(document.querySelectorAll('.kr-jc'), function (b) { return b.dataset.id + (b.classList.contains('kr-isnew') ? '(NEW)' : '') + (b.classList.contains('kr-off') ? '(OFF)' : ''); }).join(' '));
    window.PICKS = (window.PICKS || 0) + 1;
    if (window.SHOT === 'pick' && window.PICKS >= (window.SHOTN || 1)) return stop('pick');
    while (ri < KINDS.length && !prep(KINDS[ri])) { log.push('skip ' + KINDS[ri]); ri++; }
    if (ri >= KINDS.length) { log.push('all rides done'); if (window.SHOT === 'night') { document.querySelector('.kr-jc') ; kwRideNight(); return stop('night'); } return out(); }
    var k = KINDS[ri++], btn = document.querySelector('.kr-jc[data-id="' + k + '"]:not(.kr-off)');
    if (!btn && window.SHOT === 'ticket' && window.SHOTK === k) {   // its ticket for the screenshot: the other new rides marked taken, the picker again
      var st2 = KW_RIDES.state(); Object.keys(st2.unlocked).forEach(function (u) { var tk = u + (st2.unlocked[u].arg ? ':' + st2.unlocked[u].arg : ''); if (u !== k && !st2.taken[tk]) st2.taken[tk] = 1; }); kwRidePick();
      btn = document.querySelector('.kr-scr:not(.kr-out) .kr-jc[data-id="' + k + '"]:not(.kr-off)');
      log.push('ticket for the shot: ' + (btn ? 'there' : 'not there') + ' · opened ' + Object.keys(st2.unlocked).join(' '));
    }
    if (window.WHYW) KW_APP.data().lad.p.forms.e2d[1] = 'halfStart';   // (this player cannot build a word from tiles)
    if (k === 'station') {   // [path] the station card: its next step (ALLMET: its words met and friends made first, so each of the last steps comes in turn)
      var s5 = KW_RIDES.state(); if (!window.TUT && s5.ob != null && s5.ob < 5) { s5.ob = 5; s5.tutK = KW_DAY().k; s5.tutStep = 0; kwRidePick(); }   // (the tutorial taken as done)
      var sb = document.querySelector('.kr-scr:not(.kr-out) .kr-stn'), sv = KW_PATHV.view();
      if (window.TUT) log.push('tutorial: ' + ((document.querySelector('.kr-scr:not(.kr-out) .kr-tut') || {}).textContent || 'over') + ' · tickets ' + document.querySelectorAll('.kr-scr:not(.kr-out) .kr-jc').length);   // (TUT: a new game's own first station, played as it is)
      log.push('station ' + sv.st[sv.at].id + ': ' + KW_PATHV.steps().map(function (x) { return x.k + ' ' + x.a + '/' + x.b; }).join(', ') + (window.WHYW ? ' [' + KW_STATIONS[KW_COURSE.id].reduce(function (a, l) { return a.concat(l.stations); }, [])[sv.at].ids.map(function (id) { var S1 = KW_APP.data().lad; return id + ':' + (S1.words[id] ? ['d2e', 'e2d'].map(function (d) { return (S1.items[id + '|' + d] || {}).step; }).join('/') + (S1.park && S1.park[id] ? 'P' : '') : (S1.bank || {})[id] ? 'bank' + S1.bank[id].n : '-'); }).join(' ') + ']' : '') + (sb ? ' → ' + sb.querySelector('.kr-stn-go b').textContent : ' NO STATION CARD'));
      if (sb) { btn = sb; sb.classList.remove('kr-stn-wait'); }
    }
    log.push('ride ' + k + (btn ? ' (a ticket)' : ' (kwRideGo)'));
    cards = 0;
    if (btn) { btn.click(); if (window.SHOT === 'ticket' && (!window.SHOTK || window.SHOTK === k)) return setTimeout(function () { stop('ticket'); }, 2200); setTimeout(function () { var g = document.querySelector('.kr-xp .kr-gobtn'); if (g) g.click(); if (window.SHOT === 'board') setTimeout(function () { stop('board'); }, 1300); }, 1400); }
    else kwRideGo(k);
    ph = 4; return setTimeout(tick, 1000);
  }
  if (ph === 4) {   // on the ride
    var dk = document.querySelector('.kw-train');   // Stranger Express's swipe deck: its buttons, by DECK (k: I know it, n: new to me)
    if (dk) {
      var pat = window.DECK || 'nknnkknknk', di = window.kwDeckN = (window.kwDeckN || 0), know = pat.charAt(di % pat.length) === 'k';
      var sb = dk.querySelector('.si-sb.' + (know ? 'yes' : 'no'));
      if (sb && !dk.dataset.wait && !window.DECKSTOP) { sb.click(); window.kwDeckN = di + 1; dk.dataset.wait = '1'; setTimeout(function () { if (dk) delete dk.dataset.wait; }, 350); }
      if (window.SHOT === 'deck' && di === 2) return setTimeout(function () { stop('deck'); }, 600);
      return setTimeout(tick, 420);
    }
    if (s === 'board' || s === 'ticket') return setTimeout(tick, 500);
    if (s === 'pick') { log.push('back at the picker'); ph = 3; return setTimeout(tick, 300); }
    if (s === 'showcase') { if (window.SHOT === 'showcase') return setTimeout(function () { stop('showcase'); }, 1500); var nb = document.querySelector('#kr-startR') || document.querySelector('.kr-nextb'); if (nb) nb.click(); return setTimeout(tick, 400); }
    if (s === 'circleintro') {   // the Blend-in ride's words first (rides.js circleIntro): Next through them, then Start (CIAT 'all': the shot on the last screen)
      var ci = document.querySelector('.kr-scr:not(.kr-out) .kr-ci'), st = ci && ci.querySelector('#kr-startR');
      if (ci && !window.CIL) { window.CIL = 1; log.push('circle intro: ' + ci.querySelectorAll('.kr-dots5 i').length + ' words · ' + (ci.querySelector('.kr-sc-q') || {}).textContent); }
      if (window.SHOT === 'circleintro' && (window.CIAT === 'all' ? st : ci && ci.querySelector('.kr-wd.kr-in .kr-wmean'))) return setTimeout(function () { stop('circleintro'); }, window.CIAT === 'all' ? 1800 : 1400);   // (a word's screen: held there by KW_INTRO_HOLD)
      if (st) { log.push('circle intro: all ' + ci.querySelectorAll('.kr-ci-all>span').length + ' shown, Start'); st.click(); } else { var cn2 = ci && ci.querySelector('.kr-nextb'); if (cn2 && ci.querySelector('.kr-wd')) cn2.click(); }
      return setTimeout(tick, 400);
    }
    if (KW_RIDES.riding() === 'circle' && window.kwCircleBar) { var cb = kwCircleBar(); if (cb && cb.st !== window.CBST) { window.CBST = cb.st; log.push('circle bar: station ' + cb.st + ' of ' + cb.dots + ' · strip ' + (document.getElementById('blendStrip').hidden ? 'hidden' : 'SHOWN')); } }
    if (s === 'circle') { if (window.SHOT === 'circle') return setTimeout(function () { stop('circle'); }, 4500); var cg = document.querySelector('.kr-co .kr-gobtn'); if (cg) cg.click(); return setTimeout(tick, 500); }
    var ph2 = callRoot();
    if (ph2) {   // a phone call (Small Talk Express's, at the end of its line): answered, hung up, its questions answered
      var vis = function (id) { var e = ph2.getElementById(id); return e && !e.hidden; };
      if (!window.CALLSEEN) { window.CALLSEEN = 1; log.push('call rings · ride cards ' + ((KW_APP.data().lad.ride || {}).n) + ' talk ' + ((KW_APP.data().lad.ride || {}).talk)); if (window.SHOT === 'call') return setTimeout(function () { stop('call'); }, 1200); }
      if (vis('s-ring') && !ph2.getElementById('s-ring').classList.contains('going')) window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
      else if (vis('s-call')) { if (!window.CALLAT) window.CALLAT = n; else if (n - window.CALLAT > 4) ph2.getElementById('hang').click(); }
      else if (vis('s-quiz')) { var ct = ph2.getElementById('cont'); if (ct) { if (!ct.kwDone) { ct.kwDone = n; ct.click(); log.push('call done'); } else if (n - ct.kwDone > 6) { ct.kwDone = n; log.push('call: Continue again (still open) ' + (ph2.getElementById('s-quiz').className || '') + ' cont ' + (ct.disabled ? 'disabled' : 'on')); ct.click(); } } else [].forEach.call(ph2.querySelectorAll('.opt:not(.ok)'), function (b) { b.click(); }); }
      return setTimeout(tick, 500);
    }
    if (window.SHOT === 'talk' && KW_RIDES.riding() === 'mystery') { var cc2 = kwCur(); if (cc2.card === (window.TALKT || 'sentence')) return setTimeout(function () { stop('talk ' + cc2.card + ' ' + cc2.form); }, 900); }
    if (s === 'dest') {
      var r = KW_RIDES.state();
      var sm = (r.ride && r.ride.sum) || {};
      log.push('dest ' + sm.kind + ' cards ' + sm.n + ' met ' + (sm.met || []).length + ' friends ' + (sm.friends || []).length + (sm.extra ? ' extra ' + sm.extra : '') + (sm.called ? ' called' : '') + (sm.kind === 'detective' || sm.kind === 'swipe' ? ' sign ' + ((document.querySelector('.kr-end .kr-np-board') || {}).textContent || '') + ' cases ' + sm.cases : '') + (sm.kind === 'time' ? ' tf ' + sm.tf + ' sign ' + ((document.querySelector('.kr-end .kr-np-board') || {}).textContent || '') + ' · ' + (window.TTLOG || []).join(' ') : '') + (sm.kind === 'mystery' ? ' talk ' + sm.talk + (sm.answered ? ' answered' : '') + ' sign ' + ((document.querySelector('.kr-end .kr-np-board') || {}).textContent || '') : '') + ' · pops ' + (window.POPS || 0) + ' cards mid-ride ' + ((window.FPS || {}).ride || 0) + ' before dest ' + ((window.FPS || {}).dest || 0) + ' · faces ' + document.querySelectorAll('.kr-end-w').length + ' of them its own ' + document.querySelectorAll('.kr-end-hi').length + ' · opened ' + [].map.call(document.querySelectorAll('.kr-end-new span'), function (x) { return x.textContent; }).join(', '));
      if (sm.kind === 'mystery') log.push('talk cards: ' + (window.TALKLOG || []).join(' '));
      if (window.SHOT === 'dest' && (!window.SHOTK || window.SHOTK === (r.ride && r.ride.kind))) return setTimeout(function () { stop('dest'); }, window.FASTR ? 2500 : 6500);
      kwDestGo(); ph = 3; return setTimeout(tick, 800);
    }
    if (window.SHOT === 'bar' && document.querySelector('main > .kr-jb') && cards >= (window.BARAT || 6) && (!window.SHOTK || KW_RIDES.riding() === window.SHOTK) && (!window.BARST || (window.kwCircleBar && (kwCircleBar() || {}).st >= window.BARST)) && kwCur().mode !== 'note') return setTimeout(function () { stop('bar'); }, 900);
    if (window.SHOT === 'pop' && document.querySelector('.kr-pop .kr-nf, .kr-pop .kr-sbp')) return stop('pop');
    if (KW_RIDES.riding() === 'time') { var ct = kwCur(), tk = ct.mode === 'sort' ? 'warm' : ct.card, tsig = tk + ':' + KW_APP.data().lad.ride.n; if (tk && tsig !== window.TTSIG) { window.TTSIG = tsig; (window.TTLOG = window.TTLOG || []).push(tk); if (window.SHOT === 'tcard' && tk === window.TTK) return setTimeout(function () { stop('tcard ' + tk); }, 1500); } }
    if (KW_RIDES.riding() === 'mystery') { var cu = kwCur(), sig = cu.card + ':' + cu.form + ':' + KW_APP.data().lad.ride.n; if (sig !== window.TALKSIG) { window.TALKSIG = sig; (window.TALKLOG = window.TALKLOG || []).push(cu.card + (cu.form ? '/' + cu.form : '')); } }
    play();
    return setTimeout(tick, document.querySelector('.kr-pop') ? 250 : 350);
  }
  if (ph === 9) { if (scr() === 'welcome') return setTimeout(function () { stop('welcome'); }, 3800); return setTimeout(tick, 300); }
}
setTimeout(tick, 1500);
