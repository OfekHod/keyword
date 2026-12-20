// Market Pier: a mini-game of the Arcade Isles. A stall on the pier at night; customers walk up and ask for things.
// The stock is 8 of the player's own words with their pictures (host.words), shown as pictures only. A customer's order
// is a word, or a number word and a word ("vier · der Apfel"), said with the game's own recordings (host.say): tap the
// picture that many times (they gather on the counter as a little pile), then Give: the pile flies in an arc into the
// customer's bag, they catch it, smile, pay and walk off. Wrong: the goods go to them and come back, they huff for a
// moment (a frown, a slow shake of the head) and say it again. 90 seconds, stars by customers served; or, as the break
// between the cards (host.opts.customers), a round of that many customers. The numbers are the course's own (host.shop.nums).
// All motion is transform and opacity (CSS or the browser's own animations); what the game does next runs on timers, never
// on an animation's end, so it goes on the same when animations are off or not drawn.
(function () {
  'use strict';
  const ROUND_MS = 90000;
  const STARS = [3, 6, 10];          // customers served for 1, 2, 3 stars
  const MAX_N = 5;                   // the most of one thing a customer asks for
  const HINT_MS = 5000, HINT_EVERY = 2000;   // no tap for 5 s: the next thing they want glows, again every 2 s
  const FRONT = 66, BACK = 90, GONE = -35, IN = 130;   // where customers stand, come from and go to (% of the stall)
  const GIVE_MS = 540;               // the goods' arc from the counter into the customer's bag
  const HUFF_MS = 1150;              // a wrong give: how long the customer stays cross before saying it again
  const PILE = 5;                    // the most pictures one pile on the counter shows
  const T = window.KW_T || function (s, v) { return v ? String(s).replace(/\{(\w+)\}/g, function (m, k) { return k in v ? v[k] : m; }) : s; };
  const reduced = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  const CSS = `
.mp{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;font-family:system-ui,-apple-system,"Segoe UI",sans-serif;color:#fff;-webkit-user-select:none;user-select:none;-webkit-tap-highlight-color:transparent;touch-action:manipulation}
.mp-in{position:relative;display:flex;flex-direction:column;width:100%;max-width:560px;height:100%;padding:0 8px max(8px,env(safe-area-inset-bottom));box-sizing:border-box}
.mp-hud{flex:none;display:flex;gap:6px;align-items:center;height:56px;padding:max(8px,env(safe-area-inset-top)) 54px 0 2px;box-sizing:content-box}
.mp-pill{display:flex;align-items:center;gap:5px;height:36px;padding:0 11px;border-radius:14px;background:rgba(255,255,255,.07);border:2px solid rgba(52,231,255,.3);font-weight:800;font-size:18px;white-space:nowrap}
.mp-pill b{color:#ffd34d;font-variant-numeric:tabular-nums}
.mp-pill.mp-warm{border-color:#ff4fd8;animation:mpPulse .5s ease-in-out infinite alternate}
.mp-pill.mp-warm b{color:#ff8ae6}
.mp-coinic{width:20px;height:20px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#fff6b0,#ffd34d 45%,#c98a10);box-shadow:0 0 8px rgba(255,211,77,.6)}
.mp-combo{border-color:#ff4fd8;color:#ff9ce9;opacity:0;transform:scale(.6);transition:opacity .2s,transform .3s cubic-bezier(.2,1.8,.4,1)}
.mp-combo.on{opacity:1;transform:scale(1)}
.mp-bump{animation:mpBump .32s ease-out}
.mp-scene{position:relative;flex:1 1 auto;min-height:190px;overflow:hidden;border-radius:22px 22px 0 0;background:linear-gradient(#170a3d 0%,#2b1061 55%,#3b1572 100%);box-shadow:inset 0 0 0 2px rgba(255,79,216,.25)}
.mp-moon{position:absolute;right:9%;top:24%;width:34px;height:34px;border-radius:50%;background:#fff3c8;box-shadow:0 0 24px 6px rgba(255,243,200,.3)}
.mp-star{position:absolute;width:3px;height:3px;border-radius:50%;background:#fff;animation:mpTw 3s ease-in-out infinite}
.mp-sea{position:absolute;left:0;right:0;bottom:0;height:46%;background:linear-gradient(#1b2f7a,#0e1440);overflow:hidden}
.mp-sea i{position:absolute;height:2px;border-radius:2px;background:rgba(52,231,255,.4);animation:mpWave 5s ease-in-out infinite alternate}
.mp-rail{position:absolute;left:0;right:0;bottom:44%;height:16px;border-top:4px solid #7a4a2e;background:repeating-linear-gradient(90deg,#7a4a2e 0 6px,transparent 6px 46px)}
.mp-awn{position:absolute;left:0;right:0;top:0;height:40px;z-index:4;background:repeating-linear-gradient(90deg,#ff4fd8 0 30px,#fff0fb 30px 60px);-webkit-mask:radial-gradient(15px 11px at 15px 100%,#0000 98%,#000) 0 0/30px 100% repeat-x;mask:radial-gradient(15px 11px at 15px 100%,#0000 98%,#000) 0 0/30px 100% repeat-x;filter:drop-shadow(0 4px 0 rgba(0,0,0,.25))}
.mp-bulbs{position:absolute;left:0;right:0;top:40px;height:22px;z-index:4;display:flex;justify-content:space-around;pointer-events:none}
.mp-bulbs::before{content:"";position:absolute;left:0;right:0;top:2px;height:12px;border-bottom:2px solid rgba(0,0,0,.45);border-radius:0 0 50% 50%}
.mp-bulbs i{position:relative;top:10px;width:8px;height:10px;border-radius:50% 50% 45% 45%;background:#ffd34d;box-shadow:0 0 10px 2px rgba(255,211,77,.6);animation:mpBulb 3.2s ease-in-out infinite}
.mp-bulbs i:nth-child(3n+1){background:#34e7ff;box-shadow:0 0 10px 2px rgba(52,231,255,.6)}
.mp-bulbs i:nth-child(3n+2){background:#ff4fd8;box-shadow:0 0 10px 2px rgba(255,79,216,.6)}
.mp-sign{position:absolute;z-index:5;left:50%;top:5px;transform:translateX(-50%);max-width:70%;padding:2px 10px;border-radius:10px;background:rgba(20,8,48,.75);border:2px solid #ffd34d;color:#ffd34d;font-weight:800;font-size:13px;line-height:1.3;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;box-shadow:0 0 12px rgba(255,211,77,.35)}
.mp-people{position:absolute;inset:0;z-index:1}
.mp-cust{position:absolute;left:0;bottom:17%;height:54%;aspect-ratio:100/150;--skin:#f6d2b4}
.mp-body{position:absolute;inset:0;transform-origin:50% 100%;transition:transform .8s cubic-bezier(.45,.05,.35,1),filter .8s ease}
.mp-cust svg{position:absolute;inset:0;display:block;width:100%;height:100%;overflow:visible;transform-origin:50% 100%}
.mp-wait .mp-body{transform:scale(.84);filter:brightness(.72) saturate(.8)}
.mp-leave .mp-body{transform:scaleX(.9) rotate(-2deg);transition-duration:.35s}
.mp-idle svg{animation:mpBreath 2.8s ease-in-out infinite}
.mp-walk svg{animation:mpWalk .34s ease-in-out infinite alternate}
.mp-catch svg{animation:mpCatch .62s cubic-bezier(.3,1.4,.5,1)}
.mp-hd{transform-origin:50px 84px}
.mp-huff .mp-hd{animation:mpNo 1s ease-in-out}
.mp-cust .m0,.mp-cust .m1,.mp-cust .m2,.mp-cust .m3,.mp-cust .eh,.mp-cust .eyes,.mp-cust .brow,.mp-cust .sweat{transition:opacity .22s ease,transform .3s ease}
.mp-cust .m1,.mp-cust .m2,.mp-cust .m3,.mp-cust .eh,.mp-cust .brow,.mp-cust .sweat{opacity:0}
.mp-talk .m0{opacity:0}.mp-talk .m3{opacity:1;animation:mpTalk .16s steps(2) infinite}
.mp-cross .brow,.mp-cross .sweat{opacity:1}
.mp-huff .m0,.mp-huff .m3,.mp-sad .m0,.mp-sad .m3{opacity:0}
.mp-huff .m2,.mp-sad .m2,.mp-huff .brow,.mp-sad .brow{opacity:1}
.mp-huff .brow{transform:translateY(1.6px)}
.mp-happy .m0,.mp-happy .m2,.mp-happy .m3,.mp-happy .eyes,.mp-happy .brow,.mp-happy .sweat{opacity:0}
.mp-happy .m1,.mp-happy .eh{opacity:1}
.mp-cust .eyes{transform-origin:50px 53px;animation:mpBlink 4.2s infinite}
.mp-mark{position:absolute;left:72%;top:-4%;font-size:22px;line-height:1;pointer-events:none;opacity:0;animation:mpMark 1.1s ease-out forwards}
.mp-puff{position:absolute;left:62%;top:40%;width:16px;height:12px;border-radius:50%;background:rgba(235,240,255,.75);box-shadow:7px -3px 0 -1px rgba(235,240,255,.6),13px -1px 0 -3px rgba(235,240,255,.45);pointer-events:none;opacity:0;animation:mpPuff 1s ease-out .15s forwards}
.mp-bag{position:absolute;left:28%;width:44%;top:56%;height:24%;border-radius:4px 4px 9px 9px;background:linear-gradient(#e2b072,#c98d52);box-shadow:inset 0 3px 0 rgba(255,255,255,.25),0 3px 6px rgba(0,0,0,.35);transform-origin:50% 90%;opacity:0;transform:scale(.4)}
.mp-bag.on{opacity:1;transform:none;transition:transform .34s cubic-bezier(.2,1.6,.4,1),opacity .12s}
.mp-bag::before,.mp-bag::after{content:"";position:absolute;top:22%;width:20%;aspect-ratio:1;border-radius:50%;background:var(--skin);box-shadow:0 1px 2px rgba(0,0,0,.3);z-index:2}
.mp-bag::before{left:-9%}.mp-bag::after{right:-9%}
.mp-bag img{position:absolute;bottom:62%;width:46%;aspect-ratio:1;border-radius:6px;object-fit:cover;background:#fff;box-shadow:0 1px 3px rgba(0,0,0,.35);opacity:0;transform:translateY(40%) scale(.6);transition:opacity .15s,transform .3s cubic-bezier(.2,1.5,.4,1)}
.mp-bag img.on{opacity:1;transform:rotate(var(--r,0deg))}
.mp-bag img:nth-child(1){left:4%}.mp-bag img:nth-child(2){left:28%;bottom:70%}.mp-bag img:nth-child(3){left:52%}
.mp-bubble{position:absolute;z-index:5;right:calc(34% + 34px);bottom:calc(24% + 30px);max-width:calc(66% - 44px);box-sizing:border-box;padding:7px 12px 9px;border-radius:18px;background:#fff;color:#22163a;text-align:center;box-shadow:0 0 0 3px rgba(52,231,255,.45),0 0 18px rgba(52,231,255,.3),0 6px 0 rgba(0,0,0,.25);transform:translate(8px,6px) scale(.5);transform-origin:100% 85%;opacity:0;transition:transform .32s cubic-bezier(.2,1.5,.4,1),opacity .18s;pointer-events:none;cursor:pointer}
.mp-bubble.on{transform:none;opacity:1;pointer-events:auto}
.mp-bubble::after{content:"";position:absolute;right:-12px;bottom:12px;border:9px solid transparent;border-right:0;border-left:14px solid #fff}
.mp-line{display:flex;flex-wrap:wrap;align-items:baseline;justify-content:center;column-gap:6px;font-size:clamp(16px,4.8vw,24px);font-weight:800;line-height:1.15;transition:color .3s}
.mp-line span{white-space:nowrap}
.mp-line+.mp-line{margin-top:1px}
.mp-q{color:#c2189b}
.mp-w.g-der{color:#1f63d6}.mp-w.g-die{color:#d6246b}.mp-w.g-das{color:#14935a}
.mp-line.mp-miss{color:#e5533d;animation:mpSway .7s ease-in-out}
.mp-ear{font-size:18px;font-weight:800;color:#5b2bb0}
.mp-ear small{display:block;font-size:13px;font-weight:600;opacity:.6}
.mp-pat{height:6px;border-radius:3px;margin-top:6px;background:#ece6f7;overflow:hidden}
.mp-pat i{display:block;height:100%;width:100%;border-radius:3px;background:#3fd17a;transform-origin:0 50%}
.mp-counter{position:absolute;left:0;right:0;bottom:0;height:24%;min-height:58px;z-index:3;background:linear-gradient(#c98a4e 0 12%,#8a5532 12% 100%);box-shadow:0 -3px 0 rgba(0,0,0,.25),inset 0 -6px 0 rgba(0,0,0,.18)}
.mp-counter::before{content:"";position:absolute;left:0;right:0;top:12%;bottom:0;background:repeating-linear-gradient(90deg,transparent 0 58px,rgba(0,0,0,.12) 58px 60px)}
.mp-tray{position:absolute;left:8px;right:8px;top:16%;bottom:6px;display:flex;flex-wrap:wrap;gap:10px;align-items:center;justify-content:center;align-content:center}
.mp-hint{font-size:14px;font-weight:600;color:#ffe2bf;opacity:.8;animation:mpFade .4s ease-out}
.mp-chip{position:relative;display:flex;align-items:center;gap:6px;height:46px;padding:0 10px 0 4px;border:0;border-radius:13px;background:rgba(255,246,228,.16);color:#fff6e4;font:800 18px system-ui,sans-serif;cursor:pointer;transition:opacity .15s}
.mp-chip.mp-away{opacity:0;transition:none}
.mp-ct{display:flex;flex-direction:column;align-items:flex-start;line-height:1.05}
.mp-en{font-size:11.5px;font-weight:700;opacity:.88;max-width:96px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;margin-top:2px}
.mp-en:empty{display:none}
.mp-pile{position:relative;display:block;height:38px}
.mp-pile img{position:absolute;left:0;bottom:0;width:34px;height:34px;border-radius:9px;object-fit:cover;background:#fff;box-shadow:0 2px 0 rgba(0,0,0,.28),0 0 0 2px #fff6e4}
.mp-pile img.mp-hide{opacity:0}
.mp-chip.mp-bad{background:rgba(229,83,61,.45)}
.mp-shelf{flex:none;display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px;padding:10px 10px 8px;background:linear-gradient(#5a3820,#4a2d18);box-shadow:inset 0 5px 0 rgba(0,0,0,.25)}
.mp-it{position:relative;aspect-ratio:1;max-height:15vh;justify-self:center;width:100%;padding:0;border:0;border-radius:16px;background:#fff6e4;box-shadow:0 5px 0 #b98c5c,0 0 0 2px rgba(255,255,255,.15);cursor:pointer}
.mp-it img{position:absolute;inset:6%;width:88%;height:88%;border-radius:11px;object-fit:cover;pointer-events:none}
.mp-it .mp-n{position:absolute;right:-5px;top:-7px;min-width:24px;height:24px;padding:0 5px;box-sizing:border-box;border-radius:12px;background:#ff4fd8;color:#fff;font:800 15px/24px system-ui,sans-serif;box-shadow:0 0 8px rgba(255,79,216,.6);transform:scale(0);transition:transform .2s cubic-bezier(.2,1.8,.4,1),background-color .25s}
.mp-it .mp-n.on{transform:scale(1)}
.mp-it .mp-n.over{background:#f08a24;box-shadow:0 0 8px rgba(240,138,36,.7)}
.mp-it kbd{position:absolute;left:7px;top:4px;z-index:1;font:700 11px system-ui;color:#3a2516;opacity:.45}
.mp-it.mp-glow{animation:mpHelp 1s ease-in-out}
.mp-give.mp-glow,.mp-clear.mp-glow{animation:mpReady 1s ease-in-out}
.mp-it.mp-wrong{background:#ff9d8f;box-shadow:0 5px 0 #b5473a,0 0 0 3px #e5533d}
.mp-it.mp-wrong img{opacity:.75}
@media (hover:none){.mp-it kbd{display:none}}
.mp-acts{flex:none;display:flex;gap:8px;padding:0 10px 10px;background:#4a2d18;border-radius:0 0 22px 22px}
.mp-acts button{height:54px;border-radius:16px;border:0;font:800 19px system-ui,sans-serif;cursor:pointer}
.mp-clear{flex:1;background:rgba(255,255,255,.12);color:#ffe2bf}
.mp-hear{flex:1;background:rgba(255,255,255,.12);color:#fff}
.mp-give{flex:2.6;background:linear-gradient(90deg,#ffd34d,#ff9f2e);color:#3a1a05;box-shadow:0 5px 0 #a35a0c,0 0 14px rgba(255,211,77,.25)}
.mp-give.mp-ready{animation:mpReady 1s ease-in-out infinite}
.mp-acts button:focus-visible,.mp-it:focus-visible{outline:3px solid #34e7ff;outline-offset:2px}
.mp-fly{position:fixed;left:0;top:0;z-index:70;pointer-events:none;width:34px;height:34px;border-radius:9px;object-fit:cover;background:#fff;box-shadow:0 4px 10px rgba(0,0,0,.4);will-change:transform}
.mp-coin{position:fixed;left:0;top:0;z-index:70;pointer-events:none;width:22px;height:22px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#fff6b0,#ffd34d 45%,#c98a10);box-shadow:0 0 10px rgba(255,211,77,.7);will-change:transform}
.mp-float{position:absolute;z-index:6;font-weight:900;font-size:22px;color:#ffd34d;text-shadow:0 0 10px rgba(255,211,77,.6),0 2px 0 #7a3aa8;pointer-events:none;white-space:nowrap;animation:mpFloat 1.2s ease-out forwards}
.mp-float.mp-thanks{color:#fff;font-size:19px;text-shadow:0 0 12px rgba(52,231,255,.7),0 2px 0 #5b2bb0}
.mp-spark{position:absolute;z-index:6;width:7px;height:7px;border-radius:2px;pointer-events:none;animation:mpSpark .9s cubic-bezier(.15,.7,.4,1) forwards}
.mp-heart{position:absolute;z-index:6;font-size:20px;pointer-events:none;animation:mpHeart 1.1s ease-out forwards}
.mp-msg{position:absolute;left:20px;right:20px;top:40%;text-align:center;color:#b9a8e8;font-size:17px}
.mp-banner{position:absolute;z-index:7;left:50%;top:42%;transform:translate(-50%,-50%);font-size:38px;font-weight:900;color:#34e7ff;text-shadow:0 0 16px rgba(52,231,255,.7),0 3px 0 #5b2bb0;white-space:nowrap;pointer-events:none;animation:mpBanner 1.3s ease-out forwards}
@keyframes mpBump{40%{transform:scale(1.22)}}
@keyframes mpFade{from{opacity:0}}
@keyframes mpPulse{to{transform:scale(1.06)}}
@keyframes mpTw{50%{opacity:.25}}
@keyframes mpWave{to{transform:translateX(18px)}}
@keyframes mpBulb{50%{opacity:.6}}
@keyframes mpWalk{from{transform:translateY(0) rotate(-1.5deg)}to{transform:translateY(-4%) rotate(1.5deg)}}
@keyframes mpBreath{50%{transform:scale(1.012,.988)}}
@keyframes mpCatch{0%{transform:none}22%{transform:scale(1.05,.93)}55%{transform:translateY(-9%) scale(.97,1.04)}80%{transform:translateY(0) scale(1.02,.98)}100%{transform:none}}
@keyframes mpNo{0%,100%{transform:none}22%{transform:rotate(-7deg)}50%{transform:rotate(6deg)}76%{transform:rotate(-3deg)}}
@keyframes mpMark{0%{opacity:0;transform:scale(.3) rotate(-20deg)}18%{opacity:1;transform:scale(1.1) rotate(4deg)}30%{transform:scale(1)}75%{opacity:1}100%{opacity:0;transform:translateY(-8px) scale(.9)}}
@keyframes mpPuff{0%{opacity:0;transform:translate(0,0) scale(.4)}25%{opacity:1}100%{opacity:0;transform:translate(16px,-14px) scale(1.25)}}
@keyframes mpTalk{50%{transform:scaleY(.35)}}
@keyframes mpBlink{0%,93%,100%{transform:scaleY(1)}96%{transform:scaleY(.1)}}
@keyframes mpFloat{from{transform:translate(-50%,0) scale(.6);opacity:0}20%{transform:translate(-50%,-14px) scale(1.1);opacity:1}70%{opacity:1}to{transform:translate(-50%,-56px) scale(1);opacity:0}}
@keyframes mpSpark{from{transform:translate(0,0) rotate(0);opacity:1}to{transform:translate(var(--dx),var(--dy)) rotate(var(--r));opacity:0}}
@keyframes mpHeart{from{transform:translate(0,0) scale(.4);opacity:0}25%{opacity:1;transform:translate(calc(var(--dx)*.3),-20px) scale(1.1)}to{transform:translate(var(--dx),-76px) scale(.8);opacity:0}}
@keyframes mpHelp{50%{box-shadow:0 5px 0 #b98c5c,0 0 0 4px #34e7ff,0 0 22px #34e7ff}}
@keyframes mpReady{50%{box-shadow:0 5px 0 #a35a0c,0 0 26px rgba(255,211,77,.9)}}
@keyframes mpBanner{from{transform:translate(-50%,-50%) scale(.4);opacity:0}25%{transform:translate(-50%,-50%) scale(1.1);opacity:1}75%{opacity:1}to{transform:translate(-50%,-70%) scale(1);opacity:0}}
@keyframes mpSway{0%,100%{transform:none}30%{transform:translateX(-4px)}65%{transform:translateX(4px)}}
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
  // A short animation of the browser's own (transform and opacity only); none when motion is reduced
  function anim(node, frames, o) { if (reduced || !node || !node.animate) return null; try { return node.animate(frames, o); } catch (e) { return null; } }
  // An animation class taken off without a jump: where it is now eases back to rest
  function settle(node, cls, ms) {
    if (!node.classList.contains(cls)) return;
    const svg = node.querySelector('svg'), m = !reduced && svg ? getComputedStyle(svg).transform : 'none';
    node.classList.remove(cls);
    if (m && m !== 'none') anim(svg, [{ transform: m }, { transform: 'none' }], { duration: ms || 180, easing: 'ease-out' });
  }

  // ---- people: drawn from a few parts, so every customer looks a little different. The head (.mp-hd) turns on its own
  // (a slow shake of the head); the face's parts cross-fade: m0 calm, m1 a smile, m2 a small frown, m3 talking, eh happy eyes
  const SKIN = ['#f6d2b4', '#eab68e', '#cf9266', '#a46a44', '#734729', '#f3c9a1'];
  const HAIR = ['#2a1d15', '#5b3a22', '#e0b65c', '#b5482a', '#a3a3a3', '#161616', '#7a3fb0'];
  const SHIRT = ['#3e7cc9', '#e2574c', '#3fae74', '#f0a73a', '#8a5bd1', '#24a7a0', '#e06aa4', '#4a5568', '#ff7a45'];
  function person() {
    const skin = pick(SKIN), hair = pick(HAIR), shirt = pick(SHIRT), style = pick(['short', 'long', 'bun', 'curly', 'bald', 'short', 'long']);
    const glasses = Math.random() < .28, hat = Math.random() < .18 ? pick(['#3a2b5c', '#b33a3a', '#2d5f3a', '#ffd34d']) : '';
    let h = '';
    if (style === 'long') h += '<g class="mp-hd"><path d="M20 52 Q20 14 50 14 Q80 14 80 52 L82 106 L18 106Z" fill="' + hair + '"/></g>';
    h += '<path d="M8 150 Q8 92 50 92 Q92 92 92 150Z" fill="' + shirt + '"/><path d="M8 150 Q8 92 50 92 Q30 100 26 150Z" fill="rgba(0,0,0,.12)"/>';
    h += '<rect x="43" y="78" width="14" height="18" rx="4" fill="' + skin + '"/><path d="M40 92 L50 106 L60 92" fill="' + skin + '"/>';
    h += '<g class="mp-hd">';
    h += '<circle cx="50" cy="52" r="28" fill="' + skin + '"/><circle cx="22" cy="55" r="5" fill="' + skin + '"/><circle cx="78" cy="55" r="5" fill="' + skin + '"/>';
    if (style === 'short' || style === 'long') h += '<path d="M22 52 Q19 19 50 19 Q81 19 78 52 Q73 31 50 32 Q31 32 22 52Z" fill="' + hair + '"/>';
    if (style === 'bun') h += '<circle cx="50" cy="16" r="11" fill="' + hair + '"/><path d="M22 50 Q20 21 50 21 Q80 21 78 50 Q70 33 50 33 Q30 33 22 50Z" fill="' + hair + '"/>';
    if (style === 'curly') for (let a = 0; a < 9; a++) { const t = Math.PI * (1 + a / 8); h += '<circle cx="' + (50 + 29 * Math.cos(t)).toFixed(1) + '" cy="' + (49 + 29 * Math.sin(t)).toFixed(1) + '" r="9.5" fill="' + hair + '"/>'; }
    if (style === 'bald') h += '<path d="M23 54 Q22 46 26 42 L28 56Z M77 54 Q78 46 74 42 L72 56Z" fill="' + hair + '"/>';
    h += '<circle cx="37" cy="63" r="5" fill="#ff7a7a" opacity=".3"/><circle cx="63" cy="63" r="5" fill="#ff7a7a" opacity=".3"/>';
    h += '<g class="brow" stroke="#2a1d15" stroke-width="2.6" stroke-linecap="round"><path d="M35 44 L46 47.5"/><path d="M65 44 L54 47.5"/></g>';
    h += '<g class="eyes"><circle cx="41" cy="53" r="3.4" fill="#231a14"/><circle cx="59" cy="53" r="3.4" fill="#231a14"/><circle cx="42.2" cy="51.8" r="1.1" fill="#fff"/><circle cx="60.2" cy="51.8" r="1.1" fill="#fff"/></g>';
    h += '<g class="eh" fill="none" stroke="#231a14" stroke-width="2.6" stroke-linecap="round"><path d="M36.5 54.5 Q41 48.5 45.5 54.5"/><path d="M54.5 54.5 Q59 48.5 63.5 54.5"/></g>';
    if (glasses) h += '<g fill="rgba(255,255,255,.12)" stroke="#1d1d1d" stroke-width="2.4"><circle cx="41" cy="53" r="8"/><circle cx="59" cy="53" r="8"/><path d="M49 53 L51 53" fill="none"/></g>';
    h += '<g fill="none" stroke="#6b2b22" stroke-width="3" stroke-linecap="round"><path class="m0" d="M43 68 Q50 71 57 68"/><path class="m1" d="M39 65 Q50 79 61 65"/><path class="m2" d="M43.5 71.5 Q50 66.5 56.5 71.5"/></g>';
    h += '<ellipse class="m3" cx="50" cy="69" rx="5.5" ry="4.5" fill="#6b2b22" style="transform-origin:50px 69px"/>';
    h += '<path class="sweat" d="M76 34 Q80 42 76 45 Q72 42 76 34Z" fill="#7fd3ff"/>';
    if (hat) h += '<path d="M27 33 L73 33 L68 9 L32 9Z" fill="' + hat + '"/><rect x="15" y="30" width="70" height="7" rx="3.5" fill="' + hat + '"/><rect x="29" y="25" width="42" height="5" fill="rgba(0,0,0,.2)"/>';
    h += '</g>';
    const node = el('div', 'mp-cust'), body = el('div', 'mp-body');
    body.innerHTML = '<svg viewBox="0 0 100 150" aria-hidden="true">' + h + '</svg>';
    node.appendChild(body);
    node.style.setProperty('--skin', skin);
    node.querySelector('.eyes').style.animationDelay = (-Math.random() * 4).toFixed(2) + 's';
    return node;
  }

  function start(host) {
    addCss();
    const root = host.root;
    root.innerHTML = '';
    const opts = host.opts || {};
    // a round of so many customers (the break between the cards) instead of the clock; 0: the 90 seconds
    const LIMIT = Math.max(0, Math.min(30, Math.floor(+opts.customers || 0)));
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
    const timeP = el('div', 'mp-pill', LIMIT ? '🙂 <b>0/' + LIMIT + '</b>' : '⏱ <b>1:30</b>'), coinP = el('div', 'mp-pill', '<i class="mp-coinic"></i><b>0</b>'), comboP = el('div', 'mp-pill mp-combo', '🔥 <b>×1</b>');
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
    const G = { on: false, t0: 0, coins: 0, shown: 0, combo: 0, served: 0, done: 0, queue: [], tray: [], order: [], spawned: 0, last: 0 };
    let raf = 0, timers = [], gone = [];
    const later = function (ms, fn) { const t = setTimeout(function () { timers = timers.filter(function (x) { return x !== t; }); if (!host.closed) fn(); }, ms); timers.push(t); return t; };
    const alive = function () { return !host.closed && root.isConnected; };
    const frame = function (fn) { return (window.shopFrame || requestAnimationFrame)(fn); };   // (tests: frames on timers)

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
      c.node.classList.toggle('mp-cross', f < .3 && !c.gone);
    }

    // ---- the stall's own little sounds, soft and short, on the same audio clock as the voice (host.shop.sound: the app's
    // sound switch; a host without it: its own effects)
    const own = !(host.shop && host.shop.webAudio === false);   // false (a phone): the host's sounds and voice, not this page's Web Audio
    const sfxOn = function () { return own && host.shop && typeof host.shop.sound === 'function' ? !!host.shop.sound() : (own ? null : (host.shop.sound && !host.shop.sound() ? false : null)); };
    function tones(list, type, vol, filter) {
      const a = audio();
      if (!a || !window.KW_SND || !window.KW_SND.live()) return;   // (sound.js: now or not at all, never kept for a burst later)
      try {
        const t = a.currentTime + 0.01, out = a.createGain();
        out.gain.value = vol;
        if (filter) { const f = a.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = filter; out.connect(f); f.connect(window.KW_SND.out(a)); } else out.connect(window.KW_SND.out(a));
        list.forEach(function (n) {   // [hz, at, length, to-hz, level]
          const o = a.createOscillator(), g = a.createGain(), at = t + n[1], len = n[2];
          o.type = type;
          o.frequency.setValueAtTime(n[0], at);
          if (n[3]) o.frequency.exponentialRampToValueAtTime(n[3], at + len * .8);
          g.gain.setValueAtTime(0.0001, at);
          g.gain.exponentialRampToValueAtTime(n[4] || 1, at + Math.min(0.03, len / 4));
          g.gain.exponentialRampToValueAtTime(0.0001, at + len);
          o.connect(g); g.connect(out); o.start(at); o.stop(at + len + 0.02);
        });
      } catch (e) { /* no sound */ }
    }
    // a tap: a soft pop, a little higher with each one of that thing (n), lower when it is more than they asked for
    function popFx(n, over) {
      const on = sfxOn();
      if (on === null) { host.sfx('pop', true); return; }
      if (!on) return;
      const f = over ? 392 : 523.25 * Math.pow(2, [0, 2, 4, 7, 9, 12][Math.min(5, n - 1)] / 12);
      tones([[f * 1.5, 0, 0.11, f, 1], [f * 3, 0, 0.05, f * 2, 0.25]], 'sine', 0.13);
    }
    // a coin into the purse: a bright little clink (k: which coin, a touch higher each)
    function clinkFx(k) {
      const on = sfxOn();
      if (on === null) { host.sfx('pop', true); return; }
      if (!on) return;
      const f = 2093 * Math.pow(2, (k % 4) / 24);
      tones([[f, 0, 0.16, 0, 1], [f * 1.5, 0.012, 0.12, 0, 0.5], [f * 2.7, 0, 0.05, 0, 0.25]], 'sine', 0.05);
    }
    // a wrong give: a soft, low "hm-mm", never harsh
    function hmmFx() {
      const on = sfxOn();
      if (on === null) { host.sfx('wrong', true); return; }
      if (!on) return;
      tones([[233, 0, 0.2, 220, 1], [208, 0.2, 0.34, 185, 0.9]], 'triangle', 0.09, 900);
    }
    // the goods caught: a warm rising pair of notes
    function thanksFx() {
      const on = sfxOn();
      if (on === null) { host.sfx('right', true, 4); return; }
      if (!on) return;
      tones([[659.25, 0, 0.22, 0, 1], [987.77, 0.09, 0.3, 0, 0.9], [1318.5, 0.18, 0.34, 0, 0.5]], 'sine', 0.1);
    }

    // ---- the voice: the words' own recordings, loaded once, their silence cut off, played back to back on the browser's
    // own audio clock, so "vier · der Tisch" comes as one quick phrase. A word with no recording (or no Web Audio): host.say.
    let actx = null, playing = [];
    const bufs = {};
    function audio() {
      if (!own) return null;
      actx = window.KW_SND ? window.KW_SND.ctx() : actx;   // (sound.js: the one engine; a fresh one if it made one anew)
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
          src.buffer = b.buf; src.playbackRate.value = rate; src.connect(window.KW_SND ? window.KW_SND.out(a) : a.destination);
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

    // ---- walking: a customer's place is a transform of their own (never `left`), eased from where they are now to where
    // they go, so nothing is laid out again while they walk; the steps bob on the drawing inside
    const tx = function (x) { return 'translate3d(' + x.toFixed(1) + 'px,0,0)'; };
    function xOf(c, pct) { return people.clientWidth * pct / 100 - c.node.offsetWidth / 2; }
    function nowX(c) {   // where a walking customer is just now (their walk may be cut short by a new one)
      const m = getComputedStyle(c.node).transform, v = m && /matrix(3d)?\((.+)\)/.exec(m);
      if (!v) return c.x;
      const p = v[2].split(',');
      return parseFloat(v[1] ? p[12] : p[4]);
    }
    function place(c) {
      if (c.anim) { c.anim.cancel(); c.anim = null; }
      c.x = xOf(c, c.pct);
      c.node.style.transform = tx(c.x);
    }
    function move(c, pct, then) {
      const from = c.anim ? nowX(c) : c.x, to = xOf(c, pct), w = people.clientWidth || 1;
      if (c.anim) { c.anim.cancel(); c.anim = null; }
      c.pct = pct; c.x = to;
      c.node.style.transform = tx(to);
      const ms = reduced ? 30 : Math.round(Math.max(650, Math.min(1250, Math.abs(to - from) / w * 1500)));
      if (!reduced) {
        c.node.classList.remove('mp-idle');
        c.node.classList.add('mp-walk');
        c.anim = anim(c.node, [{ transform: tx(from) }, { transform: tx(to) }], { duration: ms, easing: 'cubic-bezier(.45,.05,.35,1)' });
      }
      clearTimeout(c.mt);
      c.mt = setTimeout(function () {
        c.anim = null;
        settle(c.node, 'mp-walk', 220);
        if (!c.gone) c.node.classList.add('mp-idle');
        if (then && alive()) then();
      }, ms);
    }
    function spawn() {
      if (!G.on || G.queue.length >= 2 || (LIMIT && G.spawned >= LIMIT)) return;
      const c = { node: person(), id: ++G.spawned, pct: IN };
      people.appendChild(c.node);
      place(c);
      G.queue.push(c);
      if (G.queue.length === 1) toFront(c);
      else { c.node.classList.add('mp-wait'); move(c, BACK); }
    }
    function toFront(c) {
      c.node.classList.remove('mp-wait');   // (they grow to full size and light up as they walk: a transition of their own)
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
    // a customer done (served, or out of patience): a moment with their face on, then they turn and walk off while the
    // next one steps up to the counter
    function leave(c, mood) {
      c.ready = false; c.gone = true; c.busy = false;
      bubble.classList.remove('on');
      c.node.classList.remove('mp-talk', 'mp-cross', 'mp-huff');
      c.node.classList.add(mood === 'happy' ? 'mp-happy' : 'mp-sad');
      G.queue.shift();
      gone.push(c); if (gone.length > 3) gone.shift();   // (still drawn while they walk off)
      G.done++;
      drawCount();
      clearHelp();
      later(mood === 'happy' ? 700 : 850, function () {
        c.node.classList.add('mp-leave');
        move(c, GONE, function () { c.node.remove(); });
        const nx = G.queue[0];
        if (nx) later(reduced ? 0 : 160, function () { if (!nx.gone) toFront(nx); });
        if (LIMIT && G.done >= LIMIT) { later(reduced ? 300 : 1000, end); return; }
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
    // two seconds after the counter holds exactly what the customer asked for, Give glows (until the next tap), so it is clear it must be pressed
    let readyTok = 0;
    function tapped() {
      const c = G.queue[0]; if (c && c.ready) c.hintAt = performance.now() + HINT_MS; clearHelp();
      const tok = ++readyTok;
      later(2000, function () { const c2 = G.queue[0]; if (tok === readyTok && c2 && !c2.busy && G.tray.length && matches(c2)) giveB.classList.add('mp-ready'); });
    }

    // ---- the counter: each thing a neat little pile of its pictures (up to PILE), its count beside it
    function counts() { const m = {}; G.tray.forEach(function (i) { m[i] = (m[i] || 0) + 1; }); return m; }
    function drawBadges() {
      const m = counts(), c = G.queue[0], want = c && c.order ? c.order.want : {};
      tiles.forEach(function (t, i) {
        const b = t.querySelector('.mp-n');
        b.textContent = m[i] || '';
        b.classList.toggle('on', !!m[i]);
        b.classList.toggle('over', !!m[i] && (i in want) && m[i] > want[i]);   // more than they asked for: it turns amber
      });
    }
    // The counter drawn again; the chips that stay slide to their new places (no jump). addI: a thing just tapped: its new
    // picture waits hidden on top of its pile (returned) until the flying one lands there.
    function drawTray(addI) {
      const m = counts(), keys = G.order.filter(function (i) { return m[i]; });
      drawBadges();
      if (!keys.length) {
        if (!tray.querySelector('.mp-hint')) tray.innerHTML = '<span class="mp-hint">' + esc(T('Tap the pictures to put them here')) + '</span>';
        return null;
      }
      const before = {};
      tray.querySelectorAll('.mp-chip').forEach(function (ch) { before[ch.dataset.i] = ch.getBoundingClientRect().left; });
      tray.querySelectorAll('.mp-hint').forEach(function (h) { h.remove(); });
      const have = {};
      tray.querySelectorAll('.mp-chip').forEach(function (ch) { const i = +ch.dataset.i; if (!m[i]) ch.remove(); else have[i] = ch; });
      let fresh = null;
      keys.forEach(function (i) {
        let ch = have[i];
        if (!ch) {
          ch = el('button', 'mp-chip', '<span class="mp-pile"></span><span class="mp-ct"><span>×<b></b></span><small class="mp-en" dir="auto"></small></span>');
          ch.type = 'button'; ch.dataset.i = i;
          ch.setAttribute('aria-label', T('Take one back'));
          tray.appendChild(ch);
          anim(ch, [{ opacity: 0, transform: 'scale(.7)' }, { opacity: 1, transform: 'none' }], { duration: 220, easing: 'cubic-bezier(.2,1.4,.4,1)' });
        }
        ch.classList.remove('mp-bad');
        ch.querySelector('b').textContent = m[i];
        const en = ch.querySelector('.mp-en'); if (en && !en.textContent) en.textContent = String(stock[i].en || '');   // what it means, not only its picture
        const pile = ch.querySelector('.mp-pile'), n = Math.min(PILE, m[i]);
        while (pile.children.length > n) pile.lastChild.remove();
        while (pile.children.length < n) {
          const k = pile.children.length, im = el('img');
          im.src = stock[i].pic; im.alt = ''; im.draggable = false;
          im.style.transform = 'translate(' + (k * 5) + 'px,' + (-k * 3) + 'px) rotate(' + (k % 2 ? 4 : -3) + 'deg)';
          pile.appendChild(im);
          if (+addI === i) fresh = im;
        }
        pile.style.width = (34 + 5 * (n - 1)) + 'px';
      });
      if (fresh) fresh.classList.add('mp-hide');
      tray.querySelectorAll('.mp-chip').forEach(function (ch) {   // the others slide over to make room
        const was = before[ch.dataset.i];
        if (was == null) return;
        const dx = was - ch.getBoundingClientRect().left;
        if (Math.abs(dx) > 0.5) anim(ch, [{ transform: 'translateX(' + dx.toFixed(1) + 'px)' }, { transform: 'none' }], { duration: 240, easing: 'cubic-bezier(.3,.7,.3,1)' });
      });
      return fresh;
    }
    function center(node) { const r = node.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }
    // where the customer holds their bag (in the page)
    // (from where they stand, not from where their walk is drawn just now: a step still being eased in does not move it)
    function bagAt(c) { const r = c.node.getBoundingClientRect(), pr = people.getBoundingClientRect(); return [pr.left + c.x + r.width * .5, r.top + r.height * .64]; }
    // A thing thrown in an arc from a node to a point: a curve sampled into the browser's own animation (transform only),
    // eased (slow off the hand, fast in the air, soft landing). back: it goes most of the way, then comes back (a give they
    // do not take). The promise ends on a timer, not on the animation, so the game goes on when animations do not run.
    const easeIO = function (u) { return u < .5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; };
    function arc(fromNode, to, make, ms, delay, size, endScale, back) {
      return new Promise(function (res) {
        const pt0 = Array.isArray(fromNode);   // (a node, or a point in the page)
        if (reduced || (!pt0 && !fromNode.isConnected)) { res(); return; }
        const a = pt0 ? fromNode : center(fromNode), h = size / 2, s = make(), rot = rnd(-18, 18);
        s.style.width = s.style.height = size + 'px';
        s.style.transform = 'translate(-999px,-999px)';
        wrap.appendChild(s);   // (in the game's own box: the app hides everything else on the page while a game is open)
        const lift = 30 + Math.abs(a[0] - to[0]) * .25, cx = (a[0] + to[0]) / 2, cy = Math.min(a[1], to[1]) - lift;
        const pt = function (u) { const v = 1 - u; return [v * v * a[0] + 2 * v * u * cx + u * u * to[0], v * v * a[1] + 2 * v * u * cy + u * u * to[1]]; };
        const at = function (u, e, off, sc) { const p = pt(u); return { transform: 'translate(' + (p[0] - h).toFixed(1) + 'px,' + (p[1] - h).toFixed(1) + 'px) rotate(' + (rot * e).toFixed(1) + 'deg) scale(' + sc.toFixed(3) + ')', offset: off }; };
        const N = 14, fr = [];
        if (!back) for (let k = 0; k <= N; k++) { const e = easeIO(k / N); fr.push(at(e, e, k / N, 1 + (endScale - 1) * e)); }
        else {   // out to 70% of the way (a little nudge back as they refuse), then home again
          for (let k = 0; k <= N; k++) { const e = easeIO(k / N); fr.push(at(e * .7, e, k / N * .42, 1 + (endScale - 1) * e)); }
          fr.push(at(.66, 1, .56, endScale));
          for (let k = 1; k <= N; k++) { const e = easeIO(k / N); fr.push(at(.66 * (1 - e), 1 - e, .56 + k / N * .44, endScale + (1 - endScale) * e)); }
        }
        anim(s, fr, { duration: ms, delay: delay || 0, easing: 'linear', fill: 'both' });
        setTimeout(function () { if (s.isConnected) s.remove(); res(); }, (delay || 0) + ms + 20);
      });
    }
    const picFly = function (i) { return function () { const m = el('img', 'mp-fly'); m.src = stock[i].pic; m.alt = ''; return m; }; };
    // the pictures on the counter, as many as fly (all of each pile, 8 at most)
    function pileFlights() {
      const out = [];
      tray.querySelectorAll('.mp-chip').forEach(function (ch) { ch.querySelectorAll('.mp-pile img').forEach(function (im) { if (out.length < 8) out.push({ img: im, i: +ch.dataset.i }); }); });
      return out;
    }
    // a press that gives a little: down, up past rest, settle (a spring)
    function press(node) { anim(node, [{ transform: 'none' }, { transform: 'translateY(3px) scale(.9)', offset: .28 }, { transform: 'scale(1.04)', offset: .64 }, { transform: 'none' }], { duration: 320, easing: 'ease-out' }); }

    function add(i) {
      if (!G.on || !alive()) return;
      const c = G.queue[0];
      press(tiles[i]);
      if (!c || !c.ready || c.busy) return;   // nobody asking yet (or the goods are on their way)
      tapped();
      if (!(i in c.order.want)) {   // not what they asked for: it sways red and stays on the shelf
        again(tiles[i], 'mp-wrong');
        anim(tiles[i], [{ transform: 'none' }, { transform: 'translateX(-5px) rotate(-3deg)', offset: .25 }, { transform: 'translateX(5px) rotate(3deg)', offset: .6 }, { transform: 'none' }], { duration: 420, easing: 'ease-in-out' });
        setTimeout(function () { tiles[i].classList.remove('mp-wrong'); }, 450);
        host.sfx('wrong', true);
        c.pat = Math.max(1500, c.pat - 1500);
        return;
      }
      G.tray.push(i);
      if (G.order.indexOf(i) < 0) G.order.push(i);
      const n = counts()[i], over = n > c.order.want[i];
      popFx(n, over);
      const b = tiles[i].querySelector('.mp-n');
      anim(b, [{ transform: 'scale(.5)' }, { transform: 'scale(1.4)', offset: .4 }, { transform: 'scale(1)' }], { duration: 300, easing: 'ease-out' });
      const img = drawTray(i), ch = tray.querySelector('.mp-chip[data-i="' + i + '"]');
      if (img) {   // a copy flies from the shelf onto the pile; the pile's new top shows as it lands, with a little squash
        arc(tiles[i], center(img), picFly(i), 300, 0, 34, 1);
        later(reduced ? 0 : 300, function () {
          img.classList.remove('mp-hide');
          anim(img, [{ transform: img.style.transform + ' scale(1.18,.86)' }, { transform: img.style.transform }], { duration: 200, easing: 'cubic-bezier(.2,1.6,.4,1)' });
        });
      } else if (ch) anim(ch, [{ transform: 'scale(1.12)' }, { transform: 'none' }], { duration: 220, easing: 'ease-out' });   // a full pile: its count bumps
      // the first customer: once the counter holds what they want, Give glows
      if (G.served === 0 && !tutorialDone) giveB.classList.toggle('mp-ready', matches(c));
    }
    function sub(i) {
      const c = G.queue[0];
      if (c && c.busy) return;
      const k = G.tray.lastIndexOf(i);
      if (k < 0) return;
      G.tray.splice(k, 1);
      if (!counts()[i]) G.order.splice(G.order.indexOf(i), 1);
      tapped();
      host.sfx('tick');
      drawTray();
    }
    function clearTray() {
      const c = G.queue[0];
      if (!G.tray.length || (c && c.busy)) return;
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
      if (!G.on || !c || !c.ready || c.busy) return;
      press(giveB);
      if (!G.tray.length) { again(giveB, 'mp-bump'); host.sfx('tick'); return; }
      if (matches(c)) served(c); else missed(c);
    }
    // Right: the piles fly in an arc into the customer's bag; they catch it (a squash, a little hop), smile with their eyes
    // shut, a soft "thanks" and sparkles, the coins fly to the purse one clink each; then they turn and walk off.
    function served(c) {
      tutorialDone = true;
      G.items = (G.items || 0) + (c.order.units || 0);   // the things handed over, all customers together
      clearHelp();
      const frac = Math.max(0, c.pat / c.patMax), mult = 1 + .25 * Math.min(G.combo, 4);
      const base = c.order.units * 5 + c.order.lines.length * 5, tip = Math.round(12 * frac);
      const gain = Math.round((base + tip) * mult);
      G.combo++; G.served++; G.coins += gain;
      c.ready = false; c.busy = true;
      c.says++; hush();   // stop the order being said
      bubble.classList.remove('on');
      c.order.lines.forEach(function (l) { host.credit(stock[l[0]].id, true); });
      const bag = el('div', 'mp-bag');
      c.order.lines.slice(0, 3).forEach(function (l) { const m = el('img'); m.src = stock[l[0]].pic; m.alt = ''; m.style.setProperty('--r', rnd(-12, 12) + 'deg'); bag.appendChild(m); });
      c.node.querySelector('.mp-body').appendChild(bag);
      const to = bagAt(c), fl = pileFlights(), STAG = 55;
      fl.forEach(function (f, k) {
        later(k * STAG, function () { f.img.classList.add('mp-hide'); });
        arc(f.img, to, picFly(f.i), GIVE_MS, k * STAG, 34, .6);
      });
      const land = reduced ? 0 : GIVE_MS + Math.max(0, fl.length - 1) * STAG;
      G.tray = []; G.order = [];
      drawBadges();
      later(reduced ? 0 : GIVE_MS, function () {   // the first of it lands: they catch it
        bag.classList.add('on');
        bag.querySelectorAll('img').forEach(function (m, k) { later(reduced ? 0 : 60 + k * 70, function () { m.classList.add('on'); }); });
        c.node.classList.remove('mp-talk', 'mp-cross');
        c.node.classList.add('mp-happy');
        settle(c.node, 'mp-idle', 1);
        again(c.node, 'mp-catch');
        later(640, function () { c.node.classList.remove('mp-catch'); if (!c.gone || c.node.isConnected) c.node.classList.add('mp-idle'); });
        thanksFx();
      });
      later(land + 40, function () {
        drawTray();
        burst(c.node, 10);
        hearts(c.node);
        floatText(c.node, T('Thanks!'), 'mp-thanks', 34);
        later(reduced ? 0 : 260, function () { floatText(c.node, '+' + gain); });
        coins(bagAt(c), Math.min(8, 2 + Math.round(gain / 12)));
        drawHud();
        if (G.combo === 3 || G.combo === 5 || G.combo === 8) banner(T('Combo ×{n}!', { n: G.combo }));
      });
      later(land + 160, function () { leave(c, 'happy'); });
    }
    // Wrong: the goods go to them and come back to the counter; they look cross for about a second (brows down, a small
    // frown, a puff of a sigh and a 💢, a slow shake of the head, twice), a soft low "hm-mm", then calm again and say it again.
    function missed(c) {
      G.combo = 0;
      drawHud();
      c.pat = Math.max(2500, c.pat - 3500);
      drawPat(c);
      c.busy = true;
      c.says++; hush();
      const to = bagAt(c), fl = pileFlights(), STAG = 40, OUT = 900;
      const chips = Array.prototype.slice.call(tray.querySelectorAll('.mp-chip'));
      if (!reduced) chips.forEach(function (ch) { ch.classList.add('mp-away'); });
      fl.forEach(function (f, k) { arc(f.img, to, picFly(f.i), OUT, k * STAG, 34, .8, true); });
      const back = reduced ? 0 : OUT + Math.max(0, fl.length - 1) * STAG;
      later(reduced ? 0 : 360, function () {   // the goods reach them: they will not take it
        if (c.gone) return;
        c.node.classList.remove('mp-talk', 'mp-cross');
        c.node.classList.add('mp-huff');
        const body = c.node.querySelector('.mp-body'), mark = el('span', 'mp-mark', '💢'), puff = el('i', 'mp-puff');
        body.appendChild(mark); body.appendChild(puff);
        later(1300, function () { mark.remove(); puff.remove(); });
        hmmFx();
        const m = counts();
        c.order.lines.forEach(function (l, k) { if ((m[l[0]] || 0) !== l[1]) { const ln = bubble.querySelector('.mp-line[data-k="' + k + '"]'); if (ln) again(ln, 'mp-miss'); } });
      });
      later(back + 20, function () {   // home on the counter: the piles show again, the wrong ones tinted
        const m = counts();
        chips.forEach(function (ch) {
          ch.classList.remove('mp-away');
          anim(ch, [{ transform: 'scale(.92)' }, { transform: 'none' }], { duration: 200, easing: 'cubic-bezier(.2,1.5,.4,1)' });
          const i = +ch.dataset.i;
          if ((c.order.want[i] || 0) !== m[i]) ch.classList.add('mp-bad');
        });
      });
      later(reduced ? 450 : 360 + HUFF_MS, function () {   // calm again, and they say it again (slowly)
        if (c.gone) return;
        c.node.classList.remove('mp-huff');
        c.busy = false;
        if (c.order.ear && !c.peek) { c.peek = true; bubble.innerHTML = bubbleHtml(c); drawPat(c); }   // a wrong one: now it is written too
        if (c.ready) sayOrder(c, true);
      });
    }
    function timeout(c) {
      G.combo = 0;
      drawHud();
      hmmFx();
      c.says++; hush();
      floatText(c.node, '😤');
      leave(c, 'sad');
    }

    // ---- little joys
    function local(node) {   // a customer's head in the scene (from where they stand)
      const r = node.getBoundingClientRect(), s = scene.getBoundingClientRect(), c = G.queue.concat(gone).filter(function (x) { return x.node === node; })[0];
      return [(c ? people.getBoundingClientRect().left + c.x : r.left) - s.left + r.width / 2, r.top - s.top + r.height * .35];
    }
    function burst(node, n) {
      if (reduced) return;
      const p = local(node), cols = ['#ff4fd8', '#34e7ff', '#b6ff3c', '#ffd34d', '#fff'];
      for (let i = 0; i < n; i++) {
        const s = el('i', 'mp-spark'), a = Math.random() * Math.PI * 2, d = 40 + Math.random() * 60;
        s.style.left = p[0] + 'px'; s.style.top = p[1] + 'px';
        s.style.background = cols[i % cols.length]; s.style.boxShadow = '0 0 6px ' + cols[i % cols.length];
        s.style.setProperty('--dx', Math.round(Math.cos(a) * d) + 'px'); s.style.setProperty('--dy', Math.round(Math.sin(a) * d) + 'px'); s.style.setProperty('--r', rnd(90, 540) + 'deg');
        scene.appendChild(s);
        setTimeout(function () { s.remove(); }, 950);
      }
    }
    function hearts(node) {
      if (reduced) return;
      const p = local(node);
      for (let i = 0; i < 3; i++) {
        const h = el('span', 'mp-heart', pick(['💖', '💛', '✨', '✨']));
        h.style.left = (p[0] - 10) + 'px'; h.style.top = (p[1] - 20) + 'px';
        h.style.setProperty('--dx', rnd(-40, 40) + 'px'); h.style.animationDelay = (i * .12) + 's';
        scene.appendChild(h);
        setTimeout(function () { h.remove(); }, 1500);
      }
    }
    function floatText(node, text, cls, up) {
      const p = local(node), f = el('div', 'mp-float' + (cls ? ' ' + cls : ''));
      f.textContent = text; f.style.left = p[0] + 'px'; f.style.top = (p[1] - 40 - (up || 0)) + 'px';
      scene.appendChild(f);
      setTimeout(function () { f.remove(); }, 1250);
    }
    function banner(text) {
      if (reduced) return;
      const b = el('div', 'mp-banner'); b.textContent = text;
      scene.appendChild(b);
      setTimeout(function () { b.remove(); }, 1350);
    }
    // the coins fly from the customer's bag (a point) to the purse, a clink each as it lands, the count going up with them
    function coins(from, n) {
      const target = coinP.querySelector('.mp-coinic'), to = center(target), make = function () { return el('i', 'mp-coin'); };
      for (let i = 0; i < n; i++) {
        const d = 120 + i * 85;
        arc(from, to, make, 560, d, 22, .8);
        later(reduced ? 0 : d + 560, function () {
          if (!alive()) return;
          clinkFx(i);
          G.shown = Math.min(G.coins, G.shown + Math.ceil((G.coins - G.shown) / Math.max(1, n - i)));
          drawCoins(true);
        });
      }
      later(reduced ? 10 : 120 + n * 85 + 700, function () { G.shown = G.coins; drawCoins(false); });
    }
    function drawCoins(bump) { coinP.querySelector('b').textContent = G.shown; if (bump) again(coinP, 'mp-bump'); }
    function drawCount() { if (LIMIT) { timeP.querySelector('b').textContent = Math.min(G.done, LIMIT) + '/' + LIMIT; again(timeP, 'mp-bump'); } }
    function drawHud() {
      const on = G.combo >= 2;
      comboP.classList.toggle('on', on);
      if (on) { comboP.querySelector('b').textContent = '×' + (1 + .25 * Math.min(G.combo, 4)); again(comboP, 'mp-bump'); }
    }

    // ---- the clock (a round of so many customers: none)
    let lastSec = -1;
    function loop(t) {
      if (!alive()) { stop(); return; }
      if (!G.on) return;
      const dt = Math.min(100, t - (G.last || t)); G.last = t;
      const left = LIMIT ? 1 : Math.max(0, ROUND_MS - (t - G.t0)), sec = Math.ceil(left / 1000);
      if (!LIMIT && sec !== lastSec) {
        lastSec = sec;
        timeP.querySelector('b').textContent = Math.floor(sec / 60) + ':' + String(sec % 60).padStart(2, '0');
        timeP.classList.toggle('mp-warm', sec <= 10);
        if (sec <= 5 && sec > 0) host.sfx('tick');
      }
      const c = G.queue[0];
      if (c && c.ready) {
        c.pat -= dt;
        drawPat(c);
        if (t >= c.hintAt && !c.busy) { c.hintAt = t + HINT_EVERY; hint(c); }
        if (c.pat <= 0) timeout(c);
      }
      if (left <= 0) { end(); return; }
      raf = frame(loop);
    }
    function stop() {
      G.on = false;
      cancelAnimationFrame(raf); clearTimeout(raf);
      timers.forEach(clearTimeout); timers = [];
      hush();
      actx = null;   // (the one shared engine: never closed here, or every made sound in the game after the market was gone)
      if (keyBox) keyBox.removeEventListener('keydown', onKey);
      window.removeEventListener('resize', onResize);
    }
    function end() {
      if (!G.on) return;
      G.on = false;
      cancelAnimationFrame(raf); clearTimeout(raf);
      bubble.classList.remove('on');
      clearHelp();
      hush();
      G.queue.forEach(function (c) { c.ready = false; c.gone = true; c.says = (c.says || 0) + 1; c.node.classList.remove('mp-talk', 'mp-huff'); c.node.classList.add('mp-leave'); move(c, GONE); });
      banner(T('Closing time!'));
      const stars = LIMIT ? (G.served >= LIMIT ? 3 : G.served >= LIMIT - 2 ? 2 : G.served >= 1 ? 1 : 0)
        : G.served >= STARS[2] ? 3 : G.served >= STARS[1] ? 2 : G.served >= STARS[0] ? 1 : 0;
      later(1500, function () { stop(); host.end({ score: G.coins, stars: stars, items: G.items || 0 }); });
    }

    // ---- input
    shelf.addEventListener('contextmenu', function (e) { e.preventDefault(); });
    tray.addEventListener('click', function (e) { const ch = e.target.closest('.mp-chip'); if (ch) sub(+ch.dataset.i); });
    giveB.addEventListener('click', give);
    clearB.addEventListener('click', clearTray);
    const replay = function () { const c = G.queue[0]; if (c && c.ready && !c.busy) sayOrder(c, true); };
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
    // a new size: the customers stand where they stand (in % of the stall), the bubble at the mouth
    function onResize() { G.queue.forEach(function (c) { if (!c.anim) place(c); }); placeBubble(); }
    window.addEventListener('resize', onResize);

    // ---- go: the stall's words and the numbers loaded now, so the first customer already speaks without a wait
    if (!muted()) { stock.forEach(function (w) { load(w.id); }); nums.forEach(function (x) { if (x) load(x.id); }); }
    drawTray();
    G.on = true;
    G.t0 = performance.now();
    raf = frame(loop);
    later(500, spawn);
    later(4200, spawn);

    if (window.shopTest) window.shopGame = {   // for tests
      state: function () {
        const c = G.queue[0], cls = c ? c.node.className : '';
        return { on: G.on, served: G.served, done: G.done, limit: LIMIT, coins: G.coins, combo: G.combo, ready: !!(c && c.ready), busy: !!(c && c.busy),
          want: c && c.ready ? c.order.want : null, ear: !!(c && c.order && c.order.ear), tray: counts(), topic: stall && stall.topic || null,
          stock: stock.map(function (w) { return w.id; }), face: /mp-happy/.test(cls) ? 'happy' : /mp-huff/.test(cls) ? 'huff' : /mp-cross/.test(cls) ? 'cross' : 'calm' };
      },
      add: add, give: give, clear: clearTray,
      serve: function () { const c = G.queue[0]; if (!c || !c.ready || c.busy) return false; G.tray = []; G.order = []; drawTray(); Object.keys(c.order.want).forEach(function (i) { for (let n = 0; n < c.order.want[i]; n++) add(+i); }); give(); return true; },
      // every animation now at its end (headless browsers do not run them)
      finish: function () { document.getAnimations().forEach(function (a) { try { if (a.effect && a.effect.getTiming().iterations !== Infinity) a.finish(); } catch (e) { /* endless */ } }); },
      skip: function (ms) { G.t0 -= ms; }
    };
  }

  (window.KW_GAMES = window.KW_GAMES || {}).shop = { name: T('Market Pier'), icon: '🛍️', start: start };
})();
