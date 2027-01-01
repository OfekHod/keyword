// how the talk looks (the game's own light and dark)
const FRAME_CSS = '.kb-scn .kb-fr{position:absolute;inset:0;overflow:hidden;opacity:0}.kb-scn .kb-fr.on,.kb-scn-go .kb-fr{opacity:1}.kb-scn .kb-fr>img{opacity:1}.kb-scn .kb-fr>canvas{position:absolute;left:0;top:0;display:none}.kb-scn .kb-fr.live>canvas{display:block}.kb-scn .kb-fr.live>img{display:none}.kb-scn:has(.live.on)::after{background:linear-gradient(rgba(14,16,22,.3),rgba(14,16,22,0) 9%)}';
const CSS = `
.kwg.kwg-talk{background:var(--bg);color:var(--ink)}.kwg-talk::before{display:none}
.kwg-talk .kwg-x{border:0;background:rgba(128,120,140,.14);color:var(--muted);box-shadow:none;border-radius:50%;font-weight:500;font-size:17px}
.lv{--on-t:#fff;--room:var(--rooml);--hue:var(--huel);--mine:var(--minel);--on:#fff;--li:#23201f;--lm:#6d675f;--serif:ui-serif,"New York",Georgia,"Times New Roman",serif;position:absolute;inset:0;background:var(--rooml);color:var(--li);font-family:system-ui,-apple-system,"Segoe UI",Roboto,sans-serif}
@media(prefers-color-scheme:dark){.lv{--on-t:#1a151c;--room:var(--roomd);--hue:var(--hued);--mine:var(--mined);--on:#1a151c;--li:#f3eee8;--lm:#b0a8a6;background:var(--roomd)}}
.lv-in{position:relative;max-width:480px;height:100%;margin:0 auto;display:flex;flex-direction:column;padding-top:max(10px,env(safe-area-inset-top));box-sizing:border-box}
.lv button{font:inherit;border:0;padding:0;margin:0;background:none;cursor:pointer;-webkit-tap-highlight-color:transparent;touch-action:manipulation}
.lv button:focus-visible{outline:3px solid var(--hue);outline-offset:3px}
.lv-ttl{flex:none;display:flex;justify-content:center;align-items:baseline;height:26px;padding:6px 64px 0;font-size:14px;line-height:20px;color:var(--muted);white-space:nowrap}.lv-ttl:empty{display:none}.lv-ttl b{color:var(--ink,inherit);font-weight:700}.lv-ttl i{font-style:normal;white-space:pre;opacity:.6}.lv-ttl span{overflow:hidden;text-overflow:ellipsis}
.lv-dots{flex:none;display:flex;align-items:center;justify-content:center;gap:7px;height:40px;padding:0 60px}.lv-dots i{width:7px;height:7px;border-radius:9px;background:var(--hue);opacity:.22;transition:width .45s cubic-bezier(.3,1.5,.5,1),opacity .4s}.lv-dots .m{background:var(--mine)}.lv-dots .d{opacity:.85}.lv-dots .n{width:22px;opacity:1}
.lv-talk{position:relative;flex:1 1 0;min-height:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:clamp(4px,1.8vh,18px);padding:0 22px 8px}
.lv-stage{display:block;width:100%;height:min(51%,calc(100% - 436px - env(safe-area-inset-top)));min-height:240px;border-radius:32px 32px 0 0;flex:none;transform:translateY(60px);opacity:0}
.lv.up .lv-stage{transform:none;opacity:1;transition:transform .9s cubic-bezier(.16,1,.3,1),opacity .5s}
.lv-line{position:relative;display:flex;flex-direction:column;align-items:center;width:100%;max-width:380px;text-align:center;color:var(--hue);cursor:pointer;opacity:0;transform:translateY(16px) scale(.96);transition:opacity .4s,transform .6s cubic-bezier(.2,1.2,.3,1);border-radius:20px;padding:4px 0}
.lv-line.in{opacity:1;transform:none}.lv-line.mine{color:var(--mine)}.lv-line.swap .lv-wave{animation:lvOpen .55s cubic-bezier(.2,1.4,.4,1)}
@keyframes lvOpen{from{transform:scaleX(.3) scaleY(.7);opacity:0}}
.lv-wave{width:190px;height:72px;transition:width .5s cubic-bezier(.2,1,.3,1),height .5s cubic-bezier(.2,1,.3,1)}
.de1 .lv-wave,.en1 .lv-wave{width:120px;height:34px}
.lv-fold{display:grid;grid-template-rows:0fr;opacity:0;transition:grid-template-rows .45s cubic-bezier(.2,1,.3,1),opacity .35s}.lv-fold>div{overflow:hidden}
.de1 .t1,.en1 .t2,.written .wr{grid-template-rows:1fr;opacity:1}
.lv-de{margin:0;padding:4px 3px 3px;font:600 clamp(24px,7.4vw,31px)/1.2 var(--serif);color:var(--li);letter-spacing:-.005em;text-wrap:balance}
.lv-de span{transition:color .18s}.lv-line.on .lv-de span{color:color-mix(in srgb,var(--li) 42%,transparent)}.lv-line.on .lv-de .past{color:var(--li)}.lv-line.on .lv-de .now{color:var(--hue)}.lv-line.mine.on .lv-de .now{color:var(--mine)}
.lv .tw{cursor:pointer;border-radius:7px;text-decoration:underline dotted color-mix(in srgb,currentColor 34%,transparent);text-decoration-thickness:1.5px;text-underline-offset:.2em}.lv .tipped{box-shadow:0 0 0 2px var(--hue)}
.lv-tipw{position:absolute;z-index:5;width:max-content;max-width:100%;box-sizing:border-box;padding:6px 12px;border-radius:11px;background:var(--li);color:var(--on-t);font:600 16px/1.25 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;pointer-events:none;box-shadow:0 6px 18px rgba(0,0,0,.22);animation:lvTip .22s cubic-bezier(.2,1.4,.4,1)}.lv-tipw small{font-size:14px;font-weight:500;opacity:.7;margin-inline-end:7px}.lv-tipw::before{content:'';position:absolute;bottom:-5px;left:calc(var(--ar,50%) - 6px);border:6px solid transparent;border-bottom:0;border-top-color:var(--li)}@keyframes lvTip{from{opacity:0;transform:translateY(5px) scale(.94)}}
.lv-face{width:38px;height:38px;margin:-2px 2px -2px 0;border-radius:50%;background:color-mix(in srgb,var(--hue) 26%,var(--room));box-shadow:0 0 0 2px color-mix(in srgb,var(--hue) 55%,transparent)}.mine .lv-face{background:color-mix(in srgb,var(--mine) 26%,var(--room));box-shadow:0 0 0 2px color-mix(in srgb,var(--mine) 55%,transparent)}
.lv-en{margin:0;padding:1px 0 3px;font-size:17px;color:var(--lm);text-wrap:balance}
.lv-keys{display:flex;justify-content:center;gap:8px;margin-top:10px}
.lv .lv-keys button{position:relative;height:34px;min-width:44px;padding:0 14px;border-radius:17px;font-size:15px;font-weight:500;color:var(--li);background:color-mix(in srgb,var(--li) 9%,transparent);transition:background .25s,color .25s,transform .15s;display:grid;place-items:center}
.lv-keys button::before{content:'';position:absolute;inset:-6px -3px}
.lv-keys button:active{transform:scale(.94)}
.lv .lv-line .lv-keys [aria-pressed=true]{background:var(--hue);color:var(--on)}.lv .lv-line.mine .lv-keys [aria-pressed=true]{background:var(--mine)}
.lv .lv-keys .again{padding:0 10px}.again svg{width:21px;fill:currentColor;stroke:currentColor;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round}.again path+path{fill:none}
.lv .lv-line.on .again{color:var(--hue)}.lv .lv-line.mine.on .again{color:var(--mine)}
.lv-line.old .lv-wave{height:0;opacity:0;transition:height .4s,opacity .2s}.lv-line.old .lv-de{font-size:20px}.lv-line.old .lv-en{font-size:15px}.lv-line.old .lv-keys{margin-top:5px}
.lv-line.mine,.lv-turn{min-height:226px;justify-content:center}
.lv-talk .gone{opacity:0;transform:translateY(-22px) scale(.97);transition:opacity .28s,transform .4s;position:absolute;pointer-events:none}.lv-talk .lv-line.gone{position:relative}
.lv-turn{position:relative;display:flex;flex-direction:column;align-items:center;gap:8px;opacity:0;transform:translateY(20px);transition:opacity .45s,transform .7s cubic-bezier(.2,1.2,.3,1)}.lv-turn.in{opacity:1;transform:none}
.lv-cue{margin:0 0 6px;font:600 clamp(21px,6.1vw,26px)/1.2 var(--serif);text-align:center;text-wrap:balance;transition:color .3s}
.lv-tip{margin:0;font-size:14px;color:var(--lm)}.lv-tip:empty{display:none}
.lv-turn .lv-keys{margin-top:4px}.lv .lv-keys .skip{background:none;color:var(--lm)}
.wr .lv-de{font-size:clamp(22px,6.6vw,28px);color:var(--mine);text-align:center;padding-bottom:8px}.wr span{opacity:0;transition:opacity .3s}.written .wr span{opacity:1}
.written .lv-cue{font:500 16px/1.25 system-ui,-apple-system,sans-serif;color:var(--lm);margin:0}.written .lv-tip,.lv .written .write{display:none}
.lv .lv-ring{position:relative;width:92px;height:92px;border-radius:50%;color:var(--mine);display:grid;place-items:center;transition:transform .2s}
.lv-ring:active{transform:scale(.92)}
.lv-ring::before{content:'';position:absolute;inset:-26px;border-radius:50%;background:radial-gradient(closest-side,color-mix(in srgb,var(--mine) 42%,transparent),transparent);animation:lvBreath 2.8s ease-in-out infinite;pointer-events:none}
@keyframes lvBreath{0%,100%{transform:scale(.86);opacity:.45}50%{transform:scale(1.08);opacity:.95}}
.lv-ring svg{position:absolute;inset:0;fill:none;stroke:currentColor;stroke-width:3}
.lv-ring>span{position:relative;width:83%;height:83%;border-radius:50%;background:var(--mine);display:flex;align-items:center;justify-content:center;gap:5px}
.lv-ring i{width:5px;height:24px;border-radius:4px;background:var(--on);animation:lvBar 1.3s ease-in-out infinite}.lv-ring i:nth-child(1){height:14px;animation-delay:-.5s}.lv-ring i:nth-child(2){animation-delay:-.2s}.lv-ring i:nth-child(3){height:32px;animation-delay:-.9s}.lv-ring i:nth-child(4){height:18px;animation-delay:-.7s}
@keyframes lvBar{0%,100%{transform:scaleY(.6)}50%{transform:scaleY(1)}}
.lv-ring b{position:absolute;inset:0;border-radius:50%;border:3px solid currentColor;opacity:0}
.said .lv-ring b{animation:lvOut .75s cubic-bezier(.1,.7,.3,1) forwards}.said .lv-ring b+b{animation-delay:.11s}@keyframes lvOut{from{opacity:.9;transform:none}to{opacity:0;transform:scale(2.5)}}
.said .lv-ring>span{animation:lvPop .26s cubic-bezier(.4,0,.2,1) forwards}@keyframes lvPop{40%{transform:scale(1.14)}to{transform:scale(1.5,.35);opacity:0}}
.said .lv-ring svg,.said .lv-ring::before,.said .lv-cue,.said .lv-tip,.said .lv-keys,.said .wr{opacity:0;transition:opacity .2s;animation:none}.said{pointer-events:none}.quiet .lv-ring b{animation:none}
.lv-end{display:flex;flex-direction:column;align-items:center;gap:30px;opacity:0;transform:translateY(18px) scale(.95);transition:opacity .5s,transform .8s cubic-bezier(.2,1.3,.3,1)}.lv-end.in{opacity:1;transform:none}
.lv-end h2{margin:0;font:600 clamp(30px,9.4vw,40px)/1.08 var(--serif);text-align:center;letter-spacing:-.015em;text-wrap:balance}
.lv-acts{display:flex;gap:24px}.lv .lv-acts button{display:flex;flex-direction:column;align-items:center;gap:8px;font-size:15px;color:var(--lm);min-width:76px}.lv-acts span{position:relative;width:60px;height:60px;border-radius:50%;display:grid;place-items:center;background:color-mix(in srgb,var(--hue) 17%,transparent);color:var(--hue);transition:transform .2s}.lv-acts button:active span{transform:scale(.9)}.lv-acts button:last-child span{background:var(--mine);color:var(--on)}.lv-acts svg{width:28px;fill:currentColor}.lv-acts .s{fill:none;stroke:currentColor;stroke-width:2.2;stroke-linecap:round;stroke-linejoin:round}
.lv-acts .lv-go{position:absolute;inset:-6px;width:72px;height:72px;transform:rotate(-90deg);fill:none;stroke:var(--mine);stroke-width:3}.lv-go circle{stroke-dasharray:202;stroke-dashoffset:202;animation:lvGo 5.6s linear .4s forwards}@keyframes lvGo{to{stroke-dashoffset:0}}
@media(max-height:700px){.lv-stage{height:calc(100% - 372px);min-height:190px}.lv-line.mine,.lv-turn{min-height:186px}.lv-keys{margin-top:5px}.lv-turn{gap:3px}.lv-cue{margin:0 0 2px;font-size:20px}.lv-talk{gap:2px}.lv .lv-ring{width:68px;height:68px}.lv-wave{height:58px}}
@media(prefers-reduced-motion:reduce){.lv *,.lv ::before{animation-duration:.01s!important;animation-iteration-count:1!important}.lv .lv-go circle{animation:none}}`;
