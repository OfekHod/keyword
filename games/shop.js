// Market Pier: a mini-game of the Arcade Isles. A stall on the pier at night; customers walk up and ask for things.
// The stock is 8 of the player's own words with their pictures (host.words), shown as pictures only. A customer's order
// is a word, or a number word and a word ("vier · der Apfel"), said with the game's own recordings (host.say): tap the
// picture that many times, then Give. Right: they hop off with it, coins and a tip for speed; wrong: they shake their head
// and say it again. 90 seconds; stars by customers served. The numbers are the course's own number words (host.shop.nums).
// All motion is transform and opacity (CSS or the browser's own animations), so it stays smooth on a phone.
(function () {
  'use strict';
  const ROUND_MS = 90000;
  const STARS = [3, 6, 10];          // customers served for 1, 2, 3 stars
  const MAX_N = 5;                   // the most of one thing a customer asks for
  const HINT_MS = 5000, HINT_EVERY = 2000;   // no tap for 5 s: the next thing they want glows, again every 2 s
  const FRONT = 66, BACK = 90;       // where the customer at the counter and the one waiting stand (% of the stall)
  const T = window.KW_T || function (s, v) { return v ? String(s).replace(/\{(\w+)\}/g, function (m, k) { return k in v ? v[k] : m; }) : s; };
  const reduced = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  const CSS = `
.mp{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;font-family:system-ui,-apple-system,"Segoe UI",sans-serif;color:#fff;-webkit-user-select:none;user-select:none;-webkit-tap-highlight-color:transparent;touch-action:manipulation}
.mp-in{position:relative;display:flex;flex-direction:column;width:100%;max-width:560px;height:100%;padding:0 8px max(8px,env(safe-area-inset-bottom));box-sizing:border-box}
.mp-hud{flex:none;display:flex;gap:6px;align-items:center;height:56px;padding:max(8px,env(safe-area-inset-top)) 54px 0 2px;box-sizing:content-box}
.mp-pill{display:flex;align-items:center;gap:5px;height:36px;padding:0 11px;border-radius:14px;background:rgba(255,255,255,.07);border:2px solid rgba(52,231,255,.35);box-shadow:0 0 12px rgba(52,231,255,.15);font-weight:800;font-size:18px;white-space:nowrap}
.mp-pill b{color:#ffd34d;text-shadow:0 0 10px rgba(255,211,77,.5);font-variant-numeric:tabular-nums}
.mp-pill.mp-warm{border-color:#ff4fd8;animation:mpPulse .5s ease-in-out infinite alternate}
.mp-pill.mp-warm b{color:#ff8ae6}
.mp-coinic{width:20px;height:20px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#fff6b0,#ffd34d 45%,#c98a10);box-shadow:0 0 8px rgba(255,211,77,.7)}
.mp-combo{border-color:#ff4fd8;color:#ff9ce9;opacity:0;transform:scale(.6);transition:opacity .2s,transform .3s cubic-bezier(.2,1.8,.4,1)}
.mp-combo.on{opacity:1;transform:scale(1)}
.mp-bump{animation:mpBump .32s ease-out}
.mp-scene{position:relative;flex:1 1 auto;min-height:190px;overflow:hidden;border-radius:22px 22px 0 0;background:linear-gradient(#170a3d 0%,#2b1061 55%,#3b1572 100%);box-shadow:inset 0 0 0 2px rgba(255,79,216,.35)}
.mp-moon{position:absolute;right:9%;top:24%;width:34px;height:34px;border-radius:50%;background:#fff3c8;box-shadow:0 0 24px 6px rgba(255,243,200,.35)}
.mp-star{position:absolute;width:3px;height:3px;border-radius:50%;background:#fff;animation:mpTw 3s ease-in-out infinite}
.mp-sea{position:absolute;left:0;right:0;bottom:0;height:46%;background:linear-gradient(#1b2f7a,#0e1440);overflow:hidden}
.mp-sea i{position:absolute;height:2px;border-radius:2px;background:rgba(52,231,255,.45);animation:mpWave 4s ease-in-out infinite alternate}
.mp-rail{position:absolute;left:0;right:0;bottom:44%;height:16px;border-top:4px solid #7a4a2e;background:repeating-linear-gradient(90deg,#7a4a2e 0 6px,transparent 6px 46px)}
.mp-awn{position:absolute;left:0;right:0;top:0;height:40px;z-index:4;background:repeating-linear-gradient(90deg,#ff4fd8 0 30px,#fff0fb 30px 60px);-webkit-mask:radial-gradient(15px 11px at 15px 100%,#0000 98%,#000) 0 0/30px 100% repeat-x;mask:radial-gradient(15px 11px at 15px 100%,#0000 98%,#000) 0 0/30px 100% repeat-x;filter:drop-shadow(0 4px 0 rgba(0,0,0,.25))}
.mp-bulbs{position:absolute;left:0;right:0;top:40px;height:22px;z-index:4;display:flex;justify-content:space-around;pointer-events:none}
.mp-bulbs::before{content:"";position:absolute;left:0;right:0;top:2px;height:12px;border-bottom:2px solid rgba(0,0,0,.45);border-radius:0 0 50% 50%}
.mp-bulbs i{position:relative;top:10px;width:8px;height:10px;border-radius:50% 50% 45% 45%;background:#ffd34d;box-shadow:0 0 10px 2px rgba(255,211,77,.7);animation:mpBulb 2.4s ease-in-out infinite}
.mp-bulbs i:nth-child(3n+1){background:#34e7ff;box-shadow:0 0 10px 2px rgba(52,231,255,.7)}
.mp-bulbs i:nth-child(3n+2){background:#ff4fd8;box-shadow:0 0 10px 2px rgba(255,79,216,.7)}
.mp-sign{position:absolute;z-index:5;left:50%;top:5px;transform:translateX(-50%);max-width:70%;padding:2px 10px;border-radius:10px;background:rgba(20,8,48,.75);border:2px solid #ffd34d;color:#ffd34d;font-weight:800;font-size:13px;line-height:1.3;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;box-shadow:0 0 12px rgba(255,211,77,.45);text-shadow:0 0 8px rgba(255,211,77,.6)}
.mp-people{position:absolute;inset:0;z-index:1}
.mp-cust{position:absolute;bottom:17%;height:54%;aspect-ratio:100/150;transform:translateX(-50%);transition:left 1.05s cubic-bezier(.45,.05,.35,1)}
.mp-cust svg{display:block;width:100%;height:100%;overflow:visible;transform-origin:50% 100%}
.mp-cust.mp-wait{filter:brightness(.72) saturate(.8)}
.mp-cust.mp-wait svg{transform:scale(.84)}
.mp-walk svg{animation:mpWalk .3s ease-in-out infinite alternate}
.mp-wait.mp-walk svg{animation:mpWalkS .3s ease-in-out infinite alternate}
.mp-idle svg{animation:mpBreath 2.6s ease-in-out infinite}
.mp-hop svg{animation:mpHop .55s cubic-bezier(.3,1.6,.5,1)}
.mp-shake svg{animation:mpShake .45s}
.mp-cust .m1,.mp-cust .m2,.mp-cust .m3{display:none}
.mp-talk .m0{display:none}.mp-talk .m3{display:inline;animation:mpTalk .16s steps(2) infinite}
.mp-happy .m0,.mp-happy .m3,.mp-sad .m0,.mp-sad .m3{display:none}
.mp-happy .m1,.mp-sad .m2{display:inline}
.mp-cust .eyes{transform-origin:50px 53px;animation:mpBlink 4.2s infinite}
.mp-cust .sweat{opacity:0;transition:opacity .3s}
.mp-cross .sweat{opacity:1}
.mp-cross .brow{opacity:1}
.mp-cust .brow{opacity:0;transition:opacity .3s}
.mp-carry{position:absolute;left:50%;top:-12%;transform:translateX(-50%);display:flex;gap:2px;animation:mpPop .35s cubic-bezier(.2,1.8,.4,1)}
.mp-carry img{width:30px;height:30px;border-radius:8px;object-fit:cover;background:#fff;box-shadow:0 2px 6px rgba(0,0,0,.4)}
.mp-bubble{position:absolute;z-index:5;right:calc(34% + 34px);bottom:calc(24% + 30px);max-width:calc(66% - 44px);box-sizing:border-box;padding:7px 12px 9px;border-radius:18px;background:#fff;color:#22163a;text-align:center;box-shadow:0 0 0 3px rgba(52,231,255,.55),0 0 22px rgba(52,231,255,.45),0 6px 0 rgba(0,0,0,.25);transform:translate(8px,6px) scale(.5);transform-origin:100% 85%;opacity:0;transition:transform .32s cubic-bezier(.2,1.6,.4,1),opacity .18s;pointer-events:none;cursor:pointer}
.mp-bubble.on{transform:none;opacity:1;pointer-events:auto}
.mp-bubble::after{content:"";position:absolute;right:-12px;bottom:12px;border:9px solid transparent;border-right:0;border-left:14px solid #fff}
.mp-line{display:flex;flex-wrap:wrap;align-items:baseline;justify-content:center;column-gap:6px;font-size:clamp(16px,4.8vw,24px);font-weight:800;line-height:1.15}
.mp-line span{white-space:nowrap}
.mp-line+.mp-line{margin-top:1px}
.mp-q{color:#c2189b}
.mp-w.g-der{color:#1f63d6}.mp-w.g-die{color:#d6246b}.mp-w.g-das{color:#14935a}
.mp-line.mp-miss{color:#e5533d}
.mp-ear{font-size:18px;font-weight:800;color:#5b2bb0}
.mp-ear small{display:block;font-size:13px;font-weight:600;opacity:.6}
.mp-pat{height:6px;border-radius:3px;margin-top:6px;background:#ece6f7;overflow:hidden}
.mp-pat i{display:block;height:100%;width:100%;border-radius:3px;background:#3fd17a;transform-origin:0 50%}
.mp-counter{position:absolute;left:0;right:0;bottom:0;height:24%;min-height:58px;z-index:3;background:linear-gradient(#c98a4e 0 12%,#8a5532 12% 100%);box-shadow:0 -3px 0 rgba(0,0,0,.25),inset 0 -6px 0 rgba(0,0,0,.18)}
.mp-counter::before{content:"";position:absolute;left:0;right:0;top:12%;bottom:0;background:repeating-linear-gradient(90deg,transparent 0 58px,rgba(0,0,0,.12) 58px 60px)}
.mp-tray{position:absolute;left:8px;right:8px;top:16%;bottom:6px;display:flex;flex-wrap:wrap;gap:6px;align-items:center;justify-content:center;align-content:center}
.mp-hint{font-size:14px;font-weight:600;color:#ffe2bf;opacity:.8}
.mp-chip{position:relative;display:flex;align-items:center;gap:4px;height:44px;padding:3px 10px 3px 3px;border:0;border-radius:13px;background:#fff6e4;color:#3a2516;box-shadow:0 3px 0 rgba(0,0,0,.3);font:800 19px system-ui,sans-serif;cursor:pointer;animation:mpPop .3s cubic-bezier(.2,1.8,.4,1)}
.mp-chip img{width:38px;height:38px;border-radius:10px;object-fit:cover;background:#fff}
.mp-chip.mp-bad{background:#ffb3a7}
.mp-chip.mp-bump{animation:mpBump .28s ease-out}
.mp-shelf{flex:none;display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px;padding:10px 10px 8px;background:linear-gradient(#5a3820,#4a2d18);box-shadow:inset 0 5px 0 rgba(0,0,0,.25)}
.mp-it{position:relative;aspect-ratio:1;max-height:15vh;justify-self:center;width:100%;padding:0;border:0;border-radius:16px;background:#fff6e4;box-shadow:0 5px 0 #b98c5c,0 0 0 2px rgba(255,255,255,.15);cursor:pointer;transition:transform .07s,box-shadow .07s}
.mp-it img{position:absolute;inset:6%;width:88%;height:88%;border-radius:11px;object-fit:cover;pointer-events:none}
.mp-it:active,.mp-it.mp-press{transform:translateY(4px) scale(.96);box-shadow:0 1px 0 #b98c5c}
.mp-it .mp-n{position:absolute;right:-5px;top:-7px;min-width:24px;height:24px;padding:0 5px;box-sizing:border-box;border-radius:12px;background:#ff4fd8;color:#fff;font:800 15px/24px system-ui,sans-serif;box-shadow:0 0 10px rgba(255,79,216,.8);transform:scale(0);transition:transform .2s cubic-bezier(.2,1.8,.4,1)}
.mp-it .mp-n.on{transform:scale(1)}
.mp-it kbd{position:absolute;left:7px;top:4px;z-index:1;font:700 11px system-ui;color:#3a2516;opacity:.45}
.mp-it.mp-glow{animation:mpHelp 1s ease-in-out}
.mp-give.mp-glow,.mp-clear.mp-glow{animation:mpReady 1s ease-in-out}
.mp-it.mp-wrong{background:#ff9d8f;box-shadow:0 5px 0 #b5473a,0 0 0 3px #e5533d,0 0 18px rgba(229,83,61,.8);animation:mpLineShake .42s}
.mp-it.mp-wrong img{opacity:.75}
@media (hover:none){.mp-it kbd{display:none}}
.mp-acts{flex:none;display:flex;gap:8px;padding:0 10px 10px;background:#4a2d18;border-radius:0 0 22px 22px}
.mp-acts button{height:54px;border-radius:16px;border:0;font:800 19px system-ui,sans-serif;cursor:pointer}
.mp-clear{flex:1;background:rgba(255,255,255,.12);color:#ffe2bf}
.mp-hear{flex:1;background:rgba(255,255,255,.12);color:#fff}
.mp-give{flex:2.6;background:linear-gradient(90deg,#ffd34d,#ff9f2e);color:#3a1a05;box-shadow:0 5px 0 #a35a0c,0 0 18px rgba(255,211,77,.35)}
.mp-give:active{transform:translateY(4px);box-shadow:0 1px 0 #a35a0c}
.mp-give.mp-ready{animation:mpReady 1s ease-in-out infinite}
.mp-acts button:focus-visible,.mp-it:focus-visible{outline:3px solid #34e7ff;outline-offset:2px}
.mp-fly{position:fixed;left:0;top:0;z-index:70;pointer-events:none;width:44px;height:44px;border-radius:11px;object-fit:cover;background:#fff;box-shadow:0 4px 10px rgba(0,0,0,.4)}
.mp-coin{position:fixed;left:0;top:0;z-index:70;pointer-events:none;width:22px;height:22px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#fff6b0,#ffd34d 45%,#c98a10);box-shadow:0 0 10px rgba(255,211,77,.8)}
.mp-float{position:absolute;z-index:6;font-weight:900;font-size:22px;color:#ffd34d;text-shadow:0 0 10px rgba(255,211,77,.8),0 2px 0 #7a3aa8;pointer-events:none;white-space:nowrap;animation:mpFloat 1.1s ease-out forwards}
.mp-spark{position:absolute;z-index:6;width:8px;height:8px;border-radius:2px;pointer-events:none;animation:mpSpark .8s cubic-bezier(.15,.7,.4,1) forwards}
.mp-heart{position:absolute;z-index:6;font-size:22px;pointer-events:none;animation:mpHeart 1s ease-out forwards}
.mp-msg{position:absolute;left:20px;right:20px;top:40%;text-align:center;color:#b9a8e8;font-size:17px}
.mp-banner{position:absolute;z-index:7;left:50%;top:42%;transform:translate(-50%,-50%);font-size:38px;font-weight:900;color:#34e7ff;text-shadow:0 0 16px rgba(52,231,255,.8),0 3px 0 #5b2bb0;white-space:nowrap;pointer-events:none;animation:mpBanner 1.3s ease-out forwards}
@keyframes mpBump{40%{transform:scale(1.22)}}
@keyframes mpPop{from{transform:scale(.3);opacity:0}}
@keyframes mpPulse{to{transform:scale(1.06)}}
@keyframes mpTw{50%{opacity:.25}}
@keyframes mpWave{to{transform:translateX(18px)}}
@keyframes mpBulb{50%{opacity:.55}}
@keyframes mpWalk{from{transform:translateY(0) rotate(-2deg)}to{transform:translateY(-6%) rotate(2deg)}}
@keyframes mpWalkS{from{transform:scale(.84) rotate(-2deg)}to{transform:scale(.84) translateY(-6%) rotate(2deg)}}
@keyframes mpBreath{50%{transform:scale(1.012,.988)}}
@keyframes mpHop{35%{transform:translateY(-16%) scale(.96,1.05)}70%{transform:translateY(0) scale(1.06,.94)}}
@keyframes mpShake{20%,60%{transform:translateX(-6%) rotate(-4deg)}40%,80%{transform:translateX(6%) rotate(4deg)}}
@keyframes mpTalk{50%{transform:scaleY(.35)}}
@keyframes mpBlink{0%,93%,100%{transform:scaleY(1)}96%{transform:scaleY(.1)}}
@keyframes mpFloat{from{transform:translate(-50%,0) scale(.6);opacity:0}20%{transform:translate(-50%,-14px) scale(1.15);opacity:1}to{transform:translate(-50%,-60px) scale(1);opacity:0}}
@keyframes mpSpark{from{transform:translate(0,0) rotate(0);opacity:1}to{transform:translate(var(--dx),var(--dy)) rotate(var(--r));opacity:0}}
@keyframes mpHeart{from{transform:translate(0,0) scale(.4);opacity:0}25%{opacity:1;transform:translate(calc(var(--dx)*.3),-20px) scale(1.1)}to{transform:translate(var(--dx),-80px) scale(.8);opacity:0}}
@keyframes mpHelp{50%{box-shadow:0 5px 0 #b98c5c,0 0 0 4px #34e7ff,0 0 22px #34e7ff}}
@keyframes mpReady{50%{box-shadow:0 5px 0 #a35a0c,0 0 26px rgba(255,211,77,.9)}}
@keyframes mpBanner{from{transform:translate(-50%,-50%) scale(.4);opacity:0}25%{transform:translate(-50%,-50%) scale(1.1);opacity:1}75%{opacity:1}to{transform:translate(-50%,-70%) scale(1);opacity:0}}
.mp-bubble.on.mp-wob{animation:mpWobble .4s}
@keyframes mpWobble{20%,60%{transform:translateX(-7px) rotate(-2deg)}40%,80%{transform:translateX(7px) rotate(2deg)}}
.mp-line.mp-miss{animation:mpLineShake .4s}
@keyframes mpLineShake{20%,60%{transform:translateX(-6px)}40%,80%{transform:translateX(6px)}}
.mp-chip.mp-bad{animation:mpLineShake .4s}
@media (max-height:620px){.mp-hud{height:48px}.mp-it{max-height:13vh}.mp-acts button{height:48px}.mp-shelf{gap:6px;padding:8px 8px 6px}}
@media (prefers-reduced-motion:reduce){.mp *{animation:none!important;transition-duration:.01s!important}}
`;
  function addCss() {
    if (document.getElementById('mpCss')) return;
    const s = document.createElement('style'); s.id = 'mpCss'; s.textContent = CSS; document.head.appendChild(s);
  }
  function el(tag, cls, html) { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  const rnd = function (a, b) { return a + Math.floor(Math.random() * (b - a + 1)); };
  const pick = function (a) { return a[Math.floor(Math.random() * a.length)]; };
  function shuffle(a) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); const t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function again(node, cls) { node.classList.remove(cls); void node.offsetWidth; node.classList.add(cls); }

  // ---- people: drawn from a few parts, so every customer looks a little different
  const SKIN = ['#f6d2b4', '#eab68e', '#cf9266', '#a46a44', '#734729', '#f3c9a1'];
  const HAIR = ['#2a1d15', '#5b3a22', '#e0b65c', '#b5482a', '#a3a3a3', '#161616', '#7a3fb0'];
  const SHIRT = ['#3e7cc9', '#e2574c', '#3fae74', '#f0a73a', '#8a5bd1', '#24a7a0', '#e06aa4', '#4a5568', '#ff7a45'];
  function person() {
    const skin = pick(SKIN), hair = pick(HAIR), shirt = pick(SHIRT), style = pick(['short', 'long', 'bun', 'curly', 'bald', 'short', 'long']);
    const glasses = Math.random() < .28, hat = Math.random() < .18 ? pick(['#3a2b5c', '#b33a3a', '#2d5f3a', '#ffd34d']) : '';
    let h = '';
    if (style === 'long') h += '<path d="M20 52 Q20 14 50 14 Q80 14 80 52 L82 106 L18 106Z" fill="' + hair + '"/>';
    h += '<path d="M8 150 Q8 92 50 92 Q92 92 92 150Z" fill="' + shirt + '"/><path d="M8 150 Q8 92 50 92 Q30 100 26 150Z" fill="rgba(0,0,0,.12)"/>';
    h += '<rect x="43" y="78" width="14" height="18" rx="4" fill="' + skin + '"/><path d="M40 92 L50 106 L60 92" fill="' + skin + '"/>';
    h += '<circle cx="50" cy="52" r="28" fill="' + skin + '"/><circle cx="22" cy="55" r="5" fill="' + skin + '"/><circle cx="78" cy="55" r="5" fill="' + skin + '"/>';
    if (style === 'short' || style === 'long') h += '<path d="M22 52 Q19 19 50 19 Q81 19 78 52 Q73 31 50 32 Q31 32 22 52Z" fill="' + hair + '"/>';
    if (style === 'bun') h += '<circle cx="50" cy="16" r="11" fill="' + hair + '"/><path d="M22 50 Q20 21 50 21 Q80 21 78 50 Q70 33 50 33 Q30 33 22 50Z" fill="' + hair + '"/>';
    if (style === 'curly') for (let a = 0; a < 9; a++) { const t = Math.PI * (1 + a / 8); h += '<circle cx="' + (50 + 29 * Math.cos(t)).toFixed(1) + '" cy="' + (49 + 29 * Math.sin(t)).toFixed(1) + '" r="9.5" fill="' + hair + '"/>'; }
    if (style === 'bald') h += '<path d="M23 54 Q22 46 26 42 L28 56Z M77 54 Q78 46 74 42 L72 56Z" fill="' + hair + '"/>';
    h += '<circle cx="37" cy="63" r="5" fill="#ff7a7a" opacity=".3"/><circle cx="63" cy="63" r="5" fill="#ff7a7a" opacity=".3"/>';
    h += '<g class="brow" stroke="#2a1d15" stroke-width="2.6" stroke-linecap="round"><path d="M35 44 L46 47"/><path d="M65 44 L54 47"/></g>';
    h += '<g class="eyes"><circle cx="41" cy="53" r="3.4" fill="#231a14"/><circle cx="59" cy="53" r="3.4" fill="#231a14"/><circle cx="42.2" cy="51.8" r="1.1" fill="#fff"/><circle cx="60.2" cy="51.8" r="1.1" fill="#fff"/></g>';
    if (glasses) h += '<g fill="rgba(255,255,255,.12)" stroke="#1d1d1d" stroke-width="2.4"><circle cx="41" cy="53" r="8"/><circle cx="59" cy="53" r="8"/><path d="M49 53 L51 53" fill="none"/></g>';
    h += '<g fill="none" stroke="#6b2b22" stroke-width="3" stroke-linecap="round"><path class="m0" d="M43 68 Q50 71 57 68"/><path class="m1" d="M39 65 Q50 79 61 65"/><path class="m2" d="M42 73 Q50 65 58 73"/></g>';
    h += '<ellipse class="m3" cx="50" cy="69" rx="5.5" ry="4.5" fill="#6b2b22" style="transform-origin:50px 69px"/>';
    h += '<path class="sweat" d="M76 34 Q80 42 76 45 Q72 42 76 34Z" fill="#7fd3ff"/>';
    if (hat) h += '<path d="M27 33 L73 33 L68 9 L32 9Z" fill="' + hat + '"/><rect x="15" y="30" width="70" height="7" rx="3.5" fill="' + hat + '"/><rect x="29" y="25" width="42" height="5" fill="rgba(0,0,0,.2)"/>';
    const node = el('div', 'mp-cust');
    node.innerHTML = '<svg viewBox="0 0 100 150" aria-hidden="true">' + h + '</svg>';
    node.querySelector('.eyes').style.animationDelay = (-Math.random() * 4).toFixed(2) + 's';
    return node;
  }

  function start(host) {
    addCss();
    const root = host.root;
    root.innerHTML = '';
    // the stall's stock: a topic of things to buy, of the player's own words (host.shop.stock); else any words with pictures
    const stall = host.shop && host.shop.stock ? host.shop.stock(8) : null;
    const stock = ((stall && stall.words) || host.words(8, { pic: true }) || []).filter(function (w) { return w && w.pic; }).slice(0, 8);
    const numsIn = (host.shop && host.shop.nums) || [];
    const nums = [];   // nums[n]: the course's word for n (2..MAX_N), or null
    for (let n = 2; n <= MAX_N; n++) nums[n] = numsIn[n] || null;
    const most = (function () { let m = 1; for (let n = 2; n <= MAX_N; n++) { if (nums[n]) m = n; else break; } return m; })();

    const wrap = el('div', 'mp'), inner = el('div', 'mp-in');
    wrap.appendChild(inner); root.appendChild(wrap);
    if (stock.length < 3) {
      inner.appendChild(el('div', 'mp-msg', esc(T('Learn a few more words with pictures first, then come back to the market!'))));
      return;
    }

    // ---- the screen
    const hud = el('div', 'mp-hud');
    const timeP = el('div', 'mp-pill', '⏱ <b>1:30</b>'), coinP = el('div', 'mp-pill', '<i class="mp-coinic"></i><b>0</b>'), comboP = el('div', 'mp-pill mp-combo', '🔥 <b>×1</b>');
    hud.appendChild(timeP); hud.appendChild(coinP); hud.appendChild(comboP);
    const scene = el('div', 'mp-scene');
    let deco = '<div class="mp-moon"></div><div class="mp-sea">';
    for (let i = 0; i < 7; i++) deco += '<i style="left:' + rnd(0, 85) + '%;top:' + rnd(8, 90) + '%;width:' + rnd(18, 50) + 'px;animation-delay:-' + rnd(0, 40) / 10 + 's"></i>';
    deco += '</div><div class="mp-rail"></div>';
    for (let i = 0; i < 14; i++) deco += '<i class="mp-star" style="left:' + rnd(2, 98) + '%;top:' + rnd(22, 52) + '%;animation-delay:-' + rnd(0, 30) / 10 + 's"></i>';
    deco += '<div class="mp-awn"></div><div class="mp-bulbs">' + '<i></i>'.repeat(11) + '</div>';
    if (stall && stall.topic) deco += '<div class="mp-sign">' + esc(String(stall.topic).replace(/^[AB]\d\s*·\s*/, '')) + '</div>';
    scene.innerHTML = deco;
    scene.querySelectorAll('.mp-bulbs i').forEach(function (b, i) { b.style.animationDelay = (-i * 0.37).toFixed(2) + 's'; });
    const people = el('div', 'mp-people'), bubble = el('div', 'mp-bubble'), counter = el('div', 'mp-counter'), tray = el('div', 'mp-tray');
    counter.appendChild(tray);
    scene.appendChild(people); scene.appendChild(counter); scene.appendChild(bubble);
    const shelf = el('div', 'mp-shelf');
    const tiles = stock.map(function (w, i) {
      const b = el('button', 'mp-it', '<kbd>' + (i + 1) + '</kbd><img src="' + esc(w.pic) + '" alt="" draggable="false"><span class="mp-n"></span>');
      b.type = 'button';
      b.setAttribute('aria-label', w.text);
      b.addEventListener('pointerdown', function (e) { e.preventDefault(); add(i); });
      b.addEventListener('click', function (e) { if (e.detail === 0) add(i); });   // the keyboard's Enter or Space on a focused tile
      shelf.appendChild(b);
      return b;
    });
    const acts = el('div', 'mp-acts');
    const clearB = el('button', 'mp-clear', '↺'), hearB = el('button', 'mp-hear', '🔊'), giveB = el('button', 'mp-give', esc(T('Give')) + ' 🛍️');
    clearB.type = hearB.type = giveB.type = 'button';
    clearB.setAttribute('aria-label', T('Clear the counter'));
    hearB.setAttribute('aria-label', T('Hear it again'));
    acts.appendChild(clearB); acts.appendChild(hearB); acts.appendChild(giveB);
    inner.appendChild(hud); inner.appendChild(scene); inner.appendChild(shelf); inner.appendChild(acts);

    // ---- the round
    const G = { on: false, t0: 0, coins: 0, shown: 0, combo: 0, served: 0, queue: [], tray: [], order: [], spawned: 0, last: 0 };
    let raf = 0, timers = [];
    const later = function (ms, fn) { const t = setTimeout(function () { timers = timers.filter(function (x) { return x !== t; }); if (!host.closed) fn(); }, ms); timers.push(t); return t; };
    const alive = function () { return !host.closed && root.isConnected; };

    // what a customer asks for, harder as the round goes on (customers served)
    function makeOrder() {
      const s = G.served, idx = shuffle(stock.map(function (_, i) { return i; }));
      const n = function (a, b) { return Math.max(1, Math.min(most, rnd(a, b))); };
      let lines;
      if (s < 2) lines = [[idx[0], 1]];
      else if (s < 4) lines = [[idx[0], n(2, 3)]];
      else if (s < 6) lines = [[idx[0], n(2, 5)]];
      else if (s < 9) lines = [[idx[0], n(1, 3)], [idx[1], n(1, 3)]];
      else lines = Math.random() < .35 ? [[idx[0], n(1, 2)], [idx[1], n(1, 2)], [idx[2], 1]] : [[idx[0], n(2, 5)], [idx[1], n(1, 3)]];
      const want = {};
      lines.forEach(function (l) { want[l[0]] = l[1]; });
      const units = lines.reduce(function (a, l) { return a + l[1]; }, 0);
      // from the 7th customer on, now and then one only says it (tap the bubble to read it)
      return { lines: lines, want: want, units: units, ear: s >= 6 && Math.random() < .3 };
    }

    function bubbleHtml(c) {
      let h = '';
      if (c.order.ear && !c.peek) h = '<div class="mp-ear">🔊 ' + esc(T('Listen!')) + '<small>' + esc(T('tap to read')) + '</small></div>';
      else h = c.order.lines.map(function (l, k) {
        const w = stock[l[0]], q = l[1] > 1 ? '<span class="mp-q">' + esc(nums[l[1]].text) + '</span>' : '';
        return '<div class="mp-line" data-k="' + k + '">' + q + '<span class="mp-w ' + esc(w.cls || '') + '">' + esc(w.text) + '</span></div>';
      }).join('');
      return h + '<div class="mp-pat"><i></i></div>';
    }
    function showBubble(c) { bubble.innerHTML = bubbleHtml(c); placeBubble(); bubble.classList.add('on'); drawPat(c); }
    // the bubble in the sky left of the customer at the counter, its tail at their mouth (from where they really stand)
    function placeBubble() {
      const c = G.queue[0];
      if (!c || !c.order || c.gone || !scene.isConnected) return;
      const sr = scene.getBoundingClientRect(), nr = c.node.getBoundingClientRect();
      const face = sr.left + sr.width * FRONT / 100 - nr.width * .26, mouth = nr.top + nr.height * .46;
      bubble.style.right = Math.round(sr.right - face + 14) + 'px';
      bubble.style.bottom = Math.max(Math.round(sr.height * .24) + 8, Math.round(sr.bottom - mouth - 21)) + 'px';
      bubble.style.maxWidth = Math.max(140, Math.round(face - 14 - sr.left - 8)) + 'px';
    }
    function drawPat(c) {
      const i = bubble.querySelector('.mp-pat i');
      if (!i) return;
      const f = Math.max(0, c.pat / c.patMax);
      i.style.transform = 'scaleX(' + f.toFixed(3) + ')';
      i.style.background = f > .5 ? '#3fd17a' : f > .25 ? '#f0b432' : '#e5533d';
      c.node.classList.toggle('mp-cross', f < .3);
    }

    // ---- the voice: the words' own recordings, loaded once, their silence cut off, played back to back on the browser's
    // own audio clock, so "vier · der Tisch" comes as one quick phrase. A word with no recording (or no Web Audio): host.say.
    let actx = null, playing = [];
    const bufs = {};
    function audio() {
      if (!actx) { try { const C = window.AudioContext || window.webkitAudioContext; actx = C ? new C() : null; } catch (e) { actx = null; } }
      if (actx && actx.state === 'suspended') actx.resume();
      return actx;
    }
    function trim(buf) {   // from the first sound to the last (a little air on both sides)
      const d = buf.getChannelData(0), n = d.length, sr = buf.sampleRate, th = 0.02;
      let a = 0, b = n - 1;
      while (a < n && Math.abs(d[a]) < th) a++;
      while (b > a && Math.abs(d[b]) < th) b--;
      if (b <= a) return { buf: buf, off: 0, dur: buf.duration };
      const off = Math.max(0, a / sr - 0.015), end = Math.min(buf.duration, b / sr + 0.05);
      return { buf: buf, off: off, dur: end - off };
    }
    function load(id) {
      if (bufs[id]) return bufs[id];
      const url = host.shop && host.shop.clip ? host.shop.clip(id) : '', a = audio();
      if (!url || !a || !window.fetch) return (bufs[id] = Promise.resolve(null));
      return (bufs[id] = fetch(url).then(function (r) { return r.ok ? r.arrayBuffer() : null; }).then(function (ab) {
        return ab ? new Promise(function (res, rej) { a.decodeAudioData(ab, res, rej); }) : null;
      }).then(function (b) { return b ? trim(b) : null; }).catch(function () { return null; }));
    }
    function hush() { playing.forEach(function (x) { try { x.stop(); } catch (e) { /* over */ } }); playing = []; }
    const muted = function () { return !!(host.shop && host.shop.muted && host.shop.muted()); };
    // the order said: each line its number word, then the word. started(): the moment the sound starts (the bubble comes then)
    function sayOrder(c, slow, started) {
      const my = c.says = (c.says || 0) + 1, parts = [];
      c.order.lines.forEach(function (l, k) {
        if (l[1] > 1) parts.push({ id: nums[l[1]].id, gap: slow ? 0.1 : 0.035 });
        parts.push({ id: stock[l[0]].id, gap: k < c.order.lines.length - 1 ? (slow ? 0.35 : 0.22) : 0 });
      });
      const go = function () { if (started) { const f = started; started = null; f(); } };
      const live = function () { return alive() && c.says === my && !c.gone; };
      if (muted()) { go(); return Promise.resolve(); }
      return Promise.all(parts.map(function (p) { return load(p.id); })).then(function (bs) {
        if (!live()) return;
        const a = audio();
        if (!a || bs.some(function (b) { return !b; })) {   // the app's own way, one word after the other
          go();
          c.node.classList.add('mp-talk');
          let p = Promise.resolve();
          parts.forEach(function (x) { p = p.then(function () { if (live()) return host.say(x.id); }); });
          return p.then(function () { if (c.says === my) c.node.classList.remove('mp-talk'); });
        }
        hush();
        const rate = slow ? 0.9 : 1, t0 = a.currentTime + 0.04;
        let t = t0;
        bs.forEach(function (b, k) {
          const src = a.createBufferSource();
          src.buffer = b.buf; src.playbackRate.value = rate; src.connect(a.destination);
          src.start(t, b.off, b.dur);
          playing.push(src);
          t += b.dur / rate + parts[k].gap;
        });
        return new Promise(function (res) {
          setTimeout(function () { if (!live()) { res(); return; } c.node.classList.add('mp-talk'); go(); }, Math.max(0, (t0 - a.currentTime) * 1000));
          setTimeout(function () { if (c.says === my) c.node.classList.remove('mp-talk'); res(); }, Math.max(0, (t - a.currentTime) * 1000));
        });
      });
    }

    function move(c, pct, then) {
      c.node.classList.remove('mp-idle');
      c.node.classList.add('mp-walk');
      c.node.style.left = pct + '%';
      clearTimeout(c.mt);
      c.mt = setTimeout(function () { c.node.classList.remove('mp-walk'); if (!c.gone) c.node.classList.add('mp-idle'); if (then && alive()) then(); }, reduced ? 30 : 1050);
    }
    function spawn() {
      if (!G.on || G.queue.length >= 2) return;
      const c = { node: person(), id: ++G.spawned };
      c.node.style.left = '130%';
      people.appendChild(c.node);
      G.queue.push(c);
      void c.node.offsetWidth;
      if (G.queue.length === 1) toFront(c);
      else { c.node.classList.add('mp-wait'); move(c, BACK); }
    }
    function toFront(c) {
      c.node.classList.remove('mp-wait');
      c.order = makeOrder();
      move(c, FRONT);
      later(reduced ? 0 : 620, function () {
        if (!G.on || c.gone) return;
        sayOrder(c, false, function () {
          if (!G.on || c.gone) return;
          c.patMax = (G.served === 0 ? 60000 : 12000) + c.order.units * 1700 + c.order.lines.length * 2500;
          c.pat = c.patMax;
          c.ready = true;
          c.hintAt = performance.now() + (G.served === 0 && !tutorialDone ? 1800 : HINT_MS);
          showBubble(c);
        });
      });
    }
    function leave(c, mood, carry) {
      c.ready = false; c.gone = true;
      bubble.classList.remove('on');
      c.node.classList.remove('mp-talk', 'mp-cross');
      c.node.classList.add(mood === 'happy' ? 'mp-happy' : 'mp-sad');
      if (carry) c.node.appendChild(carry);
      G.queue.shift();
      clearHelp();
      later(mood === 'happy' ? 600 : 850, function () {
        move(c, -35, function () { c.node.remove(); });
        const nx = G.queue[0];
        if (nx) toFront(nx);
        if (G.on) later(nx ? rnd(900, 2000) : 350, spawn);
      });
    }

    // ---- hints: no tap for a while, and what they want next glows (a picture still short, else Give, else the counter)
    let tutorialDone = false;
    function hint(c) {
      const m = counts(), need = c.order.lines.filter(function (l) { return (m[l[0]] || 0) < l[1]; })[0];
      if (need) again(tiles[need[0]], 'mp-glow');
      else if (matches(c)) again(giveB, 'mp-glow');
      else again(clearB, 'mp-glow');
    }
    function clearHelp() { tiles.forEach(function (t) { t.classList.remove('mp-glow'); }); giveB.classList.remove('mp-ready', 'mp-glow'); clearB.classList.remove('mp-glow'); }
    function tapped() { const c = G.queue[0]; if (c && c.ready) c.hintAt = performance.now() + HINT_MS; clearHelp(); }

    // ---- the counter
    function counts() { const m = {}; G.tray.forEach(function (i) { m[i] = (m[i] || 0) + 1; }); return m; }
    function drawTray(bumpI) {
      const m = counts(), keys = G.order.filter(function (i) { return m[i]; });
      tiles.forEach(function (t, i) { const b = t.querySelector('.mp-n'); b.textContent = m[i] || ''; b.classList.toggle('on', !!m[i]); });
      if (!keys.length) { tray.innerHTML = '<span class="mp-hint">' + esc(T('Tap the pictures to put them here')) + '</span>'; return; }
      // keep the chips that are there (no flicker), add new ones, drop empty ones
      tray.querySelectorAll('.mp-hint').forEach(function (h) { h.remove(); });
      const have = {};
      tray.querySelectorAll('.mp-chip').forEach(function (ch) { const i = +ch.dataset.i; if (!m[i]) ch.remove(); else have[i] = ch; });
      keys.forEach(function (i) {
        let ch = have[i];
        if (!ch) {
          ch = el('button', 'mp-chip', '<img src="' + esc(stock[i].pic) + '" alt="" draggable="false"><span>×<b></b></span>');
          ch.type = 'button'; ch.dataset.i = i;
          ch.setAttribute('aria-label', T('Take one back'));
          tray.appendChild(ch);
        }
        ch.classList.remove('mp-bad');
        ch.querySelector('b').textContent = m[i];
        if (+bumpI === i && have[i]) again(ch, 'mp-bump');
      });
    }
    function center(node) { const r = node.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }
    function fly(fromNode, toNode, make, ms, delay, size) {
      if (reduced || !fromNode.isConnected || !toNode.isConnected) return Promise.resolve();
      const a = center(fromNode), b = center(toNode), s = make(), h = (size || 44) / 2;
      s.style.transform = 'translate(-999px,-999px)';
      document.body.appendChild(s);
      const lift = Math.min(a[1], b[1]) - 50 - Math.abs(a[0] - b[0]) * .15;
      const mid = [(a[0] + b[0]) / 2, lift];
      const anim = s.animate([
        { transform: 'translate(' + (a[0] - h) + 'px,' + (a[1] - h) + 'px) scale(.9) rotate(0deg)' },
        { transform: 'translate(' + (mid[0] - h) + 'px,' + (mid[1] - h) + 'px) scale(1.15) rotate(' + rnd(-25, 25) + 'deg)', offset: .5 },
        { transform: 'translate(' + (b[0] - h) + 'px,' + (b[1] - h) + 'px) scale(.75) rotate(0deg)' }
      ], { duration: ms, delay: delay || 0, easing: 'cubic-bezier(.4,0,.6,1)', fill: 'both' });
      return new Promise(function (res) { anim.onfinish = anim.oncancel = function () { s.remove(); res(); }; });
    }
    const picFly = function (i) { return function () { const m = el('img', 'mp-fly'); m.src = stock[i].pic; m.alt = ''; return m; }; };

    function add(i) {
      if (!G.on || !alive()) return;
      const c = G.queue[0];
      again(tiles[i], 'mp-press');
      setTimeout(function () { tiles[i].classList.remove('mp-press'); }, 110);
      if (!c || !c.ready) return;   // nobody asking yet
      tapped();
      if (!(i in c.order.want)) {   // not what they asked for: it shakes red and stays on the shelf
        again(tiles[i], 'mp-wrong');
        setTimeout(function () { tiles[i].classList.remove('mp-wrong'); }, 450);
        host.sfx('wrong', true);
        c.pat = Math.max(1500, c.pat - 1500);
        return;
      }
      G.tray.push(i);
      if (G.order.indexOf(i) < 0) G.order.push(i);
      const n = counts()[i];
      host.sfx('right', true, Math.min(n - 1, 4));   // a chime that climbs with the count; the order being said goes on
      fly(tiles[i], tray, picFly(i), 300).then(function () { if (alive()) drawTray(i); });
      if (reduced) drawTray(i);
      else { const b = tiles[i].querySelector('.mp-n'); b.textContent = n; b.classList.add('on'); }
      // the first customer: once the counter holds what they want, Give glows
      if (G.served === 0 && !tutorialDone) giveB.classList.toggle('mp-ready', matches(c));
    }
    function sub(i) {
      const k = G.tray.lastIndexOf(i);
      if (k < 0) return;
      G.tray.splice(k, 1);
      if (!counts()[i]) G.order.splice(G.order.indexOf(i), 1);
      tapped();
      host.sfx('tick');
      drawTray();
    }
    function clearTray() {
      if (!G.tray.length) return;
      G.tray = []; G.order = [];
      tapped();
      host.sfx('tick');
      drawTray();
    }
    function matches(c) {
      const m = counts(), keys = Object.keys(m).concat(Object.keys(c.order.want));
      return keys.every(function (k) { return (m[k] || 0) === (c.order.want[k] || 0); });
    }

    function give() {
      const c = G.queue[0];
      if (!G.on || !c || !c.ready) return;
      if (!G.tray.length) { again(giveB, 'mp-bump'); host.sfx('tick'); return; }
      if (matches(c)) served(c); else missed(c);
    }
    function served(c) {
      tutorialDone = true;
      clearHelp();
      const frac = Math.max(0, c.pat / c.patMax), mult = 1 + .25 * Math.min(G.combo, 4);
      const base = c.order.units * 5 + c.order.lines.length * 5, tip = Math.round(12 * frac);
      const gain = Math.round((base + tip) * mult);
      G.combo++; G.served++; G.coins += gain;
      c.ready = false;
      c.says++; hush();   // stop the order being said
      host.sfx('right', false, 4);
      c.order.lines.forEach(function (l) { host.credit(stock[l[0]].id, true); });
      // the things fly from the counter into their arms, a few of each
      const chips = Array.prototype.slice.call(tray.querySelectorAll('.mp-chip'));
      let k = 0;
      chips.forEach(function (ch) {
        const i = +ch.dataset.i, n = Math.min(3, counts()[i] || 1);
        for (let j = 0; j < n; j++) fly(ch, c.node, picFly(i), 380, (k++) * 70);
      });
      const carry = el('div', 'mp-carry');
      c.order.lines.forEach(function (l) { const m = el('img'); m.src = stock[l[0]].pic; m.alt = ''; carry.appendChild(m); });
      G.tray = []; G.order = [];
      later(Math.min(700, 380 + k * 70), function () {
        drawTray();
        again(c.node, 'mp-hop');
        burst(c.node, 14);
        hearts(c.node);
        floatText(c.node, '+' + gain);
        coins(c.node, Math.min(8, 2 + Math.round(gain / 12)));
        drawHud();
        if (G.combo === 3 || G.combo === 5 || G.combo === 8) banner(T('Combo ×{n}!', { n: G.combo }));
        leave(c, 'happy', carry);
      });
    }
    function missed(c) {
      G.combo = 0;
      drawHud();
      host.sfx('wrong');
      c.pat = Math.max(2500, c.pat - 3500);
      again(c.node, 'mp-shake');
      again(bubble, 'mp-wob');
      if (c.order.ear && !c.peek) { c.peek = true; bubble.innerHTML = bubbleHtml(c); }   // a wrong one: now it is written too
      // the wrong things on the counter go red, and the lines not met shake
      const m = counts();
      tray.querySelectorAll('.mp-chip').forEach(function (ch) { const i = +ch.dataset.i; if ((c.order.want[i] || 0) !== m[i]) again(ch, 'mp-bad'); });
      c.order.lines.forEach(function (l, k) { if ((m[l[0]] || 0) !== l[1]) { const ln = bubble.querySelector('.mp-line[data-k="' + k + '"]'); if (ln) again(ln, 'mp-miss'); } });
      drawPat(c);
      later(450, function () { if (c.ready) sayOrder(c, true); });
    }
    function timeout(c) {
      G.combo = 0;
      drawHud();
      host.sfx('wrong');
      c.says++; hush();
      floatText(c.node, '😤');
      leave(c, 'sad');
    }

    // ---- little joys
    function local(node) { const r = node.getBoundingClientRect(), s = scene.getBoundingClientRect(); return [r.left - s.left + r.width / 2, r.top - s.top + r.height * .35]; }
    function burst(node, n) {
      if (reduced) return;
      const p = local(node), cols = ['#ff4fd8', '#34e7ff', '#b6ff3c', '#ffd34d', '#fff'];
      for (let i = 0; i < n; i++) {
        const s = el('i', 'mp-spark'), a = Math.random() * Math.PI * 2, d = 40 + Math.random() * 70;
        s.style.left = p[0] + 'px'; s.style.top = p[1] + 'px';
        s.style.background = cols[i % cols.length]; s.style.boxShadow = '0 0 8px ' + cols[i % cols.length];
        s.style.setProperty('--dx', Math.round(Math.cos(a) * d) + 'px'); s.style.setProperty('--dy', Math.round(Math.sin(a) * d) + 'px'); s.style.setProperty('--r', rnd(90, 540) + 'deg');
        scene.appendChild(s);
        setTimeout(function () { s.remove(); }, 850);
      }
    }
    function hearts(node) {
      if (reduced) return;
      const p = local(node);
      for (let i = 0; i < 3; i++) {
        const h = el('span', 'mp-heart', pick(['💖', '💛', '💜', '✨']));
        h.style.left = (p[0] - 10) + 'px'; h.style.top = (p[1] - 20) + 'px';
        h.style.setProperty('--dx', rnd(-40, 40) + 'px'); h.style.animationDelay = (i * .12) + 's';
        scene.appendChild(h);
        setTimeout(function () { h.remove(); }, 1400);
      }
    }
    function floatText(node, text) {
      const p = local(node), f = el('div', 'mp-float');
      f.textContent = text; f.style.left = p[0] + 'px'; f.style.top = (p[1] - 40) + 'px';
      scene.appendChild(f);
      setTimeout(function () { f.remove(); }, 1150);
    }
    function banner(text) {
      if (reduced) return;
      const b = el('div', 'mp-banner'); b.textContent = text;
      scene.appendChild(b);
      setTimeout(function () { b.remove(); }, 1350);
    }
    function coins(node, n) {
      const target = coinP.querySelector('.mp-coinic');
      for (let i = 0; i < n; i++) {
        fly(node, target, function () { return el('i', 'mp-coin'); }, 520, 120 + i * 80, 22).then(function () {
          if (!alive()) return;
          host.sfx('pop');
          G.shown = Math.min(G.coins, G.shown + Math.ceil((G.coins - G.shown) / Math.max(1, n - i)));
          drawCoins(true);
        });
      }
      later(140 + n * 80 + 600, function () { G.shown = G.coins; drawCoins(false); });
    }
    function drawCoins(bump) { coinP.querySelector('b').textContent = G.shown; if (bump) again(coinP, 'mp-bump'); }
    function drawHud() {
      const on = G.combo >= 2;
      comboP.classList.toggle('on', on);
      if (on) { comboP.querySelector('b').textContent = '×' + (1 + .25 * Math.min(G.combo, 4)); again(comboP, 'mp-bump'); }
    }

    // ---- the clock
    let lastSec = -1;
    function loop(t) {
      if (!alive()) { stop(); return; }
      if (!G.on) return;
      const dt = Math.min(100, t - (G.last || t)); G.last = t;
      const left = Math.max(0, ROUND_MS - (t - G.t0)), sec = Math.ceil(left / 1000);
      if (sec !== lastSec) {
        lastSec = sec;
        timeP.querySelector('b').textContent = Math.floor(sec / 60) + ':' + String(sec % 60).padStart(2, '0');
        timeP.classList.toggle('mp-warm', sec <= 10);
        if (sec <= 5 && sec > 0) host.sfx('tick');
      }
      const c = G.queue[0];
      if (c && c.ready) {
        c.pat -= dt;
        drawPat(c);
        if (t >= c.hintAt) { c.hintAt = t + HINT_EVERY; hint(c); }
        if (c.pat <= 0) timeout(c);
      }
      if (left <= 0) { end(); return; }
      raf = requestAnimationFrame(loop);
    }
    function stop() {
      G.on = false;
      cancelAnimationFrame(raf);
      timers.forEach(clearTimeout); timers = [];
      hush();
      if (actx && actx.close) { try { actx.close(); } catch (e) { /* closed */ } actx = null; }
      if (keyBox) keyBox.removeEventListener('keydown', onKey);
      window.removeEventListener('resize', placeBubble);
    }
    function end() {
      G.on = false;
      cancelAnimationFrame(raf);
      bubble.classList.remove('on');
      clearHelp();
      hush();
      G.queue.forEach(function (c) { c.ready = false; c.gone = true; c.says = (c.says || 0) + 1; c.node.classList.remove('mp-talk'); move(c, -35); });
      banner(T('Closing time!'));
      const stars = G.served >= STARS[2] ? 3 : G.served >= STARS[1] ? 2 : G.served >= STARS[0] ? 1 : 0;
      later(1500, function () { stop(); host.end({ score: G.coins, stars: stars }); });
    }

    // ---- input
    shelf.addEventListener('contextmenu', function (e) { e.preventDefault(); });
    tray.addEventListener('click', function (e) { const ch = e.target.closest('.mp-chip'); if (ch) sub(+ch.dataset.i); });
    giveB.addEventListener('click', give);
    clearB.addEventListener('click', clearTray);
    const replay = function () { const c = G.queue[0]; if (c && c.ready) sayOrder(c, true); };
    hearB.addEventListener('click', replay);
    bubble.addEventListener('click', function () {
      const c = G.queue[0];
      if (!c || !c.ready) return;
      if (c.order.ear && !c.peek) { c.peek = true; bubble.innerHTML = bubbleHtml(c); drawPat(c); return; }
      replay();
    });
    function onKey(e) {
      if (!G.on || e.ctrlKey || e.metaKey || e.altKey) return;
      const k = e.key;
      if (/^[1-8]$/.test(k) && +k <= tiles.length) { e.preventDefault(); add(+k - 1); }
      else if (k === 'Enter') { e.preventDefault(); give(); }
      else if (k === ' ') { e.preventDefault(); replay(); }
      else if (k === 'Backspace') { e.preventDefault(); if (G.tray.length) sub(G.tray[G.tray.length - 1]); }
      else if (k === 'Delete') { e.preventDefault(); clearTray(); }
    }
    // in the app the game's box keeps keys to itself (they never reach window): listen there
    const keyBox = root.parentNode && root.parentNode !== document.body ? root.parentNode : window;
    keyBox.addEventListener('keydown', onKey);

    window.addEventListener('resize', placeBubble);
    // ---- go: the stall's words and the numbers loaded now, so the first customer already speaks without a wait
    if (!muted()) { stock.forEach(function (w) { load(w.id); }); nums.forEach(function (x) { if (x) load(x.id); }); }
    drawTray();
    G.on = true;
    G.t0 = performance.now();
    raf = requestAnimationFrame(loop);
    later(500, spawn);
    later(4200, spawn);

    if (window.shopTest) window.shopGame = {   // for tests
      state: function () { const c = G.queue[0]; return { on: G.on, served: G.served, coins: G.coins, combo: G.combo, ready: !!(c && c.ready), want: c && c.ready ? c.order.want : null, ear: !!(c && c.order && c.order.ear), tray: counts() }; },
      add: add, give: give, clear: clearTray,
      serve: function () { const c = G.queue[0]; if (!c || !c.ready) return false; clearTray(); Object.keys(c.order.want).forEach(function (i) { for (let n = 0; n < c.order.want[i]; n++) add(+i); }); give(); return true; },
      skip: function (ms) { G.t0 -= ms; }
    };
  }

  (window.KW_GAMES = window.KW_GAMES || {}).shop = { name: T('Market Pier'), icon: '🛍️', start: start };
})();
