// Lazy Lagoon: one word at a time, flick it into its picture. Nearly no thinking.
// All motion is drawn by one small animation loop that only changes transform and opacity, so it stays smooth on a phone;
// the bursts of a right answer run on the browser's own animations (they keep going even while the next card is built).
(function () {
  const ROUND_MS = 30000;   // a round lasts 30 seconds: as many swipes as fit in it
  const WARM_MS = 10000;    // the last seconds: the timer turns warm and pulses
  const STARS_3 = 25, STARS_2 = 16, STARS_1 = 8;   // right swipes for 3, 2, 1 stars
  // The Swipe break (opened from the bonus card, host.bonus): no clock, a round of SWIPES swipes; the bar fills with them.
  // The arcade's Lazy Lagoon keeps its 30 seconds (its stars, and the best ones saved, are counted that way).
  const SWIPES = 10;
  const COUNT_3 = 9, COUNT_2 = 7, COUNT_1 = 5;   // right swipes of the 10 for 3, 2, 1 stars
  const TWO_AT = 4;         // a combo of 4: two real words on the card (the right one and a look-alike or a word of its topic), until a miss
  const FOUR_AT = 8;        // a combo of 8: 4-way cards (one word, four pictures) and two-word cards take turns, until a miss
  const TALK_TAIL = 500;    // the next card comes when the word being said has at most this much left (ms) ...
  const TALK_CAP = 2500;
  const SAID_CAP = 4500;    // a grammar card's word, said after the answer, is waited for to its very end, but never longer than this    // ... but never waits longer than this (counted from the end of the swipe's own animation)
  // Heard cards (listening): about a quarter of the round's cards, of words seen before (lazyvocab.js earWanted / earOk).
  // A right one by ear: EAR_BONUS more points; a miss by ear takes nothing off the word's lagoon confidence (it may well be
  // known by sight: a heard card asks more), but the combo goes as with any miss.
  const EAR_BONUS = 5;
  const CARDS = 10;         // words asked of the host for a round without the lazy list (the dev page)
  const T = window.KW_T || function (s, v) { return v ? String(s).replace(/\{(\w+)\}/g, function (m, k) { return k in v ? v[k] : m; }) : s; };   // the player's language (ui-de.js)
  // The grammar cards' targets: the doors, the timeline, the persons (a hand: who; one figure or a group)
  const DOORS = ['der', 'die', 'das'];
  const G = 'pics/g/';   // the grammar cards' own pictures
  const TIMES = [['⏪', 'gestern', G + 't_gestern.webp'], ['⏺', 'jetzt', G + 't_jetzt.webp'], ['⏩', 'morgen', G + 't_morgen.webp']];
  const PERS = ['ich', 'du', 'er', 'wir', 'ihr', 'sie'];
  // The persons: [picture, German, English]. He / she / it share one place (one form), one of them at random per card;
  // they and the polite Sie too.
  const WHO = [[['p_ich', 'ich', 'I']], [['p_du', 'du', 'you']], [['p_er', 'er', 'he'], ['p_sie', 'sie', 'she'], ['p_es', 'es', 'it']],
    [['p_wir', 'wir', 'we']], [['p_ihr', 'ihr', 'you all']], [['p_sie_pl', 'sie', 'they'], ['p_formal', 'Sie', 'you (polite)']]];

  // The look: the game's own card (index.html :root colours, light and dark): the page ground, plain tiles, a calm bar
  const CSS = `
  .lazy-wrap { position: absolute; inset: 0; display: flex; flex-direction: column; overflow: hidden;
    font-family: system-ui, -apple-system, "Segoe UI", Roboto, sans-serif; color: var(--ink); user-select: none; -webkit-user-select: none;
    touch-action: none; -webkit-touch-callout: none; background: var(--bg); }
  .lazy-hud { position: relative; z-index: 3; flex: none; height: 48px; display: flex; align-items: center; gap: 10px; padding: 0 60px 0 14px; }
  .lazy-count { font-weight: 600; font-size: 14px; color: var(--muted); min-width: 34px; text-align: right; font-variant-numeric: tabular-nums; transition: color .4s; }
  .lazy-bar { position: relative; flex: 1; height: 6px; border-radius: 3px; background: var(--line); }
  .lazy-clip { position: absolute; inset: 0; border-radius: 3px; overflow: hidden; }
  .lazy-fill { height: 100%; width: 100%; border-radius: 3px; background: var(--accent);
    transform-origin: 0 50%; transform: scaleX(1); will-change: transform; transition: background .6s; }
  .lazy-hud.warm .lazy-fill { background: var(--warn); }
  .lazy-hud.by-count .lazy-fill { transform: scaleX(0); transition: transform .35s cubic-bezier(.2, .8, .2, 1), background .6s; }
  .lazy-hud.by-count .lazy-count { min-width: 44px; }
  .lazy-hud.warm .lazy-count { color: var(--warn); }
  .lazy-mid.lazy-two { flex-direction: column; align-items: center; gap: 8px; }
  .lazy-two .lazy-card { padding: 8px 18px; min-width: 52vw; }
  .lazy-two .lazy-word { font-size: 26px; }
  .lazy-card.lazy-fake { cursor: not-allowed; }
  .lazy-toasts { position: absolute; left: 0; right: 0; top: 54px; z-index: 6; display: flex; justify-content: center; pointer-events: none; }
  .lazy-toast { padding: 4px 12px; border-radius: 999px; font-weight: 600; font-size: 14px; color: var(--muted);
    background: var(--card); border: 1px solid var(--line); box-shadow: 0 2px 8px -2px rgba(0,0,0,.25); white-space: nowrap; will-change: transform, opacity; }
  .lazy-combo { font-weight: 600; font-size: 13px; color: var(--muted); white-space: nowrap; opacity: 0; transition: opacity .2s, color .3s; }
  .lazy-combo.on { opacity: 1; }
  /* (the owner) the first card's guide: a hand swipes from the word to its picture (the word stays), a caption by it */
  .lazy-hand { position: absolute; z-index: 7; width: 0; height: 0; pointer-events: none; }
  .lazy-hand i { position: absolute; left: -6px; top: -4px; font-size: 46px; line-height: 1; font-style: normal; filter: drop-shadow(0 3px 6px rgba(0,0,0,.45)); }
  .lazy-guide-tx { position: absolute; z-index: 7; left: 50%; transform: translate(-50%, -50%); max-width: 94%; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; padding: 5px 12px; border-radius: 999px; box-sizing: border-box;
    background: var(--accent); color: #fff; font-weight: 600; font-size: 14px; text-align: center; pointer-events: none; box-shadow: 0 4px 14px -4px rgba(0,0,0,.45); }
  .lazy-combo.good { color: var(--good); }
  .lazy-stage { position: relative; flex: 1; min-height: 0; }
  .lazy-set { position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: space-evenly;
    padding: 4px 0 12px; will-change: transform, opacity; pointer-events: none; }
  .lazy-set.live { pointer-events: auto; }
  .lazy-row { flex: none; display: flex; justify-content: center; gap: 14px; }
  .lazy-pic { position: relative; flex: none; width: min(29vh, 62vw, 250px); height: min(29vh, 62vw, 250px); cursor: pointer;
    will-change: transform, opacity; }
  /* the 4-way cards: four pictures, two above and two below the word */
  .lazy-grid { --q: min(calc((100vh - var(--kw-head, 0px) - 200px) / 2), calc(50vw - 24px), 210px); }
  @supports (height: 100dvh) { .lazy-grid { --q: min(calc((100dvh - var(--kw-head, 0px) - 200px) / 2), calc(50vw - 24px), 210px); } }
  .lazy-grid .lazy-pic { width: var(--q); height: var(--q); }
  .lazy-grid .lazy-tag { font-size: 13px; padding: 3px 8px; max-width: calc(var(--q) + 10px); }
  /* a picture: a plain rounded tile */
  .lazy-frame { position: absolute; inset: 0; border-radius: 12px; overflow: hidden; background: var(--bg); border: 2px solid var(--line); box-sizing: border-box; }
  .lazy-frame img { width: 100%; height: 100%; object-fit: cover; display: block; pointer-events: none; -webkit-user-drag: none; }
  /* a target's edges: aimed at (accent), right (green), wrong (red); only their opacity changes */
  .lazy-halo { position: absolute; inset: 0; border-radius: 12px; opacity: 0; pointer-events: none; will-change: opacity; z-index: 2; }
  .lazy-halo.aim { box-shadow: inset 0 0 0 3px var(--accent); }
  .lazy-halo.gold { box-shadow: inset 0 0 0 3px var(--good); background: color-mix(in srgb, var(--good-bg) 45%, transparent); }
  .lazy-halo.bad { box-shadow: inset 0 0 0 3px var(--bad); }
  .lazy-door .lazy-halo.gold { background: none; }   /* a door's word stays clear: its green edge only */
  .lazy-tag { position: absolute; left: 50%; bottom: -12px; z-index: 5; transform: translate(-50%, 4px); opacity: 0; white-space: nowrap; pointer-events: none;
    padding: 4px 10px; border-radius: 8px; font-weight: 600; font-size: 15px; line-height: 1.2; color: var(--good); background: var(--good-bg);
    border: 1px solid color-mix(in srgb, var(--good) 45%, var(--line)); box-shadow: 0 2px 6px -2px rgba(0,0,0,.3);
    transition: opacity .2s ease, transform .25s ease; max-width: 92vw; overflow: hidden; text-overflow: ellipsis; }
  .lazy-tag.bad { color: var(--bad); background: var(--bad-bg); border-color: color-mix(in srgb, var(--bad) 45%, var(--line)); }
  .lazy-tag.top { bottom: auto; top: 8px; }   /* a lower picture: its label at its top, where it is seen */
  .lazy-tag.on { opacity: 1; transform: translate(-50%, 0); }
  .lazy-tag b { font-weight: 700; } .lazy-tag i { font-style: normal; font-weight: 500; opacity: .8; }
  /* a word check: English words in place of the pictures, as plain tiles */
  .lazy-pic.lazy-wt { height: min(13vh, 92px); width: min(66vw, 270px); }
  .lazy-grid .lazy-pic.lazy-wt { height: min(15vh, 96px); width: min(calc(50vw - 24px), 200px); }
  .lazy-tag.lazy-wtag { position: absolute; inset: 0; top: 0; bottom: 0; transform: none; opacity: 1; display: flex; align-items: center; justify-content: center;
    padding: 6px 12px; border-radius: 12px; font-size: 22px; font-weight: 600; white-space: normal; text-align: center; max-width: none; box-sizing: border-box;
    color: var(--ink); background: var(--card); border: 2px solid var(--line); box-shadow: none; }
  .lazy-tag.lazy-wtag b { font-weight: 600; }
  .lazy-grid .lazy-tag.lazy-wtag { font-size: 18px; padding: 4px 8px; max-width: none; overflow-wrap: anywhere; }
  .lazy-tag.lazy-wtag.on { transform: none; }
  /* a target's tint (as the word comes near, a flash when it takes it) and its short red tint (a miss): only their opacity changes */
  .lazy-lit, .lazy-red { position: absolute; inset: 0; z-index: 4; border-radius: 12px; pointer-events: none; opacity: .004; will-change: opacity; }   /* (never quite 0: drawn once as the card is built, not on the first touch) */
  .lazy-lit { background: color-mix(in srgb, var(--accent) 14%, transparent); }
  .lazy-red { background: color-mix(in srgb, var(--bad-bg) 55%, transparent); }
  /* the word card lifted by the finger: a deeper shadow (its opacity only) */
  .lazy-lift { position: absolute; inset: -2px; border-radius: 12px; pointer-events: none; opacity: 0; will-change: opacity;
    box-shadow: 0 14px 26px -8px rgba(0,0,0,.45); }
  .lazy-mid { position: relative; flex: none; width: 100%; display: flex; justify-content: center; z-index: 2; }
  .lazy-card { position: relative; max-width: 88vw; min-width: 58vw; box-sizing: border-box; padding: 14px 22px; border-radius: 12px; text-align: center;
    background: var(--card); border: 2px solid var(--line); box-shadow: 0 6px 16px -8px rgba(0,0,0,.35); cursor: grab; will-change: transform, opacity; }
  .lazy-grid .lazy-card { min-width: 48vw; padding: 10px 20px; }
  .lazy-no { position: absolute; inset: -2px; border-radius: 12px; border: 2px solid var(--bad); opacity: 0; pointer-events: none; will-change: opacity; }
  .lazy-word { font-weight: 600; font-size: 30px; line-height: 1.15; white-space: nowrap; color: var(--ink); }
  .lazy-grid .lazy-word { font-size: 28px; }
  .lazy-ear .lazy-word { font-size: 34px; }
  .lazy-card.lazy-ear { border-color: var(--accent); }
  .lazy-word.g-der { color: var(--g-der); } .lazy-word.g-die { color: var(--g-die); } .lazy-word.g-das { color: var(--g-das); }
  .lazy-hint { position: absolute; left: 50%; width: 22px; margin-left: -11px; text-align: center; font-size: 14px; color: var(--muted); opacity: .6; line-height: 1; pointer-events: none; }
  .lazy-hint.up { top: -1px; } .lazy-hint.dn { bottom: 0; }
  .lazy-fx { position: absolute; left: 0; top: 0; pointer-events: none; z-index: 5; will-change: transform, opacity; }
  .lazy-spark { width: 6px; height: 6px; margin: -3px 0 0 -3px; border-radius: 50%; opacity: 0; }
  .lazy-ring { width: 120px; height: 120px; margin: -60px 0 0 -60px; border-radius: 50%; border: 2px solid var(--good); box-sizing: border-box; opacity: 0; }
  .lazy-gring { width: 120px; height: 120px; margin: -60px 0 0 -60px; border-radius: 50%; opacity: 0; box-shadow: 0 0 0 2px color-mix(in srgb, var(--good) 70%, transparent); }
  .lazy-trail { width: 40px; height: 40px; margin: -20px 0 0 -20px; border-radius: 50%; opacity: 0; z-index: 1; background: radial-gradient(circle, color-mix(in srgb, var(--accent) 30%, transparent) 0%, transparent 70%); }
  .lazy-plus { z-index: 6; font-weight: 700; font-size: 17px; color: var(--good); white-space: nowrap; opacity: 0; }
  /* the grammar cards: der / die / das, a pile (many), a timeline (yesterday / now / tomorrow), persons: plain tiles */
  .lazy-gsp { flex: none; height: 0; }
  .lazy-g .lazy-row { gap: 10px; }
  .lazy-door { --d: min(26vw, 100px); width: var(--d); height: calc(var(--d) * 1.3); }
  .lazy-face { position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; box-sizing: border-box; text-align: center; line-height: 1.1; }
  .lazy-door .lazy-face { border-radius: 12px; border: 2px solid color-mix(in srgb, currentColor 55%, var(--line)); background: var(--card); font-weight: 600; font-size: 26px; }
  .lazy-door.d-der { color: var(--g-der); } .lazy-door.d-die { color: var(--g-die); } .lazy-door.d-das { color: var(--g-das); }
  .lazy-door .lazy-tag, .lazy-door .lazy-cap { color: var(--good); }
  .lazy-door .lazy-tag.bad { color: var(--bad); }
  .lazy-card.lazy-gcard { min-width: 0; padding: 8px 8px 6px; }
  .lazy-gcard img { display: block; width: min(22vh, 40vw, 160px); height: min(22vh, 40vw, 160px); object-fit: cover; border-radius: 8px; background: var(--bg); pointer-events: none; -webkit-user-drag: none; }
  .lazy-gcard .lazy-word { font-size: 24px; margin-top: 4px; }
  .lazy-pile { background: var(--bg); }
  .lazy-pile img { position: absolute; width: 64%; height: 64%; object-fit: cover; border-radius: 10px; border: 2px solid var(--card); box-shadow: 0 2px 6px rgba(0,0,0,.25); }
  .lazy-pile img:nth-child(1) { left: 4%; top: 6%; transform: rotate(-8deg); }
  .lazy-pile img:nth-child(2) { right: 4%; top: 10%; transform: rotate(7deg); }
  .lazy-pile img:nth-child(3) { left: 18%; bottom: 4%; transform: rotate(-2deg); }
  .lazy-g-gtense .lazy-row { gap: 4px; }
  .lazy-face img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; pointer-events: none; -webkit-user-drag: none; }
  .lazy-cap { position: absolute; left: 0; right: 0; bottom: 0; padding: 2px 4px 3px; font-weight: 600; font-size: 15px; line-height: 1.15; color: var(--ink); white-space: nowrap;
    overflow: hidden; text-overflow: ellipsis; background: color-mix(in srgb, var(--card) 88%, transparent); }
  .lazy-cap b { font-weight: 700; } .lazy-cap i { font-style: normal; font-weight: 500; font-size: 12px; color: var(--muted); }
  .lazy-seg { width: min(29vw, 118px); height: min(15vh, 96px); }
  @media (max-width: 360px) { .lazy-seg .lazy-em { display: none; } }
  .lazy-seg .lazy-face, .lazy-who .lazy-face { overflow: hidden; border: 2px solid var(--line); background: var(--bg); }
  .lazy-seg.t0 .lazy-face { border-radius: 12px 4px 4px 12px; border-color: color-mix(in srgb, var(--new) 60%, var(--line)); }
  .lazy-seg.t1 .lazy-face { border-radius: 4px; border-color: color-mix(in srgb, var(--accent) 60%, var(--line)); }
  .lazy-seg.t2 .lazy-face { border-radius: 4px 12px 12px 4px; border-color: color-mix(in srgb, var(--warn) 60%, var(--line)); }
  .lazy-who { width: min(29vw, 110px); height: min(15vh, 100px); }
  .lazy-who .lazy-face { border-radius: 12px; }
  .lazy-g .lazy-tag { font-size: 14px; }
  /* fewer choices (a weak item): bigger persons and times */
  .lazy-wn2 .lazy-who { width: min(46vw, 176px); height: min(23vh, 150px); }
  .lazy-wn3 .lazy-who, .lazy-wn4 .lazy-who { width: min(40vw, 150px); height: min(19vh, 128px); }
  .lazy-g-gtense .lazy-row.lazy-few { gap: 10px; }
  .lazy-few .lazy-seg { width: min(40vw, 150px); height: min(17vh, 110px); }
  /* two choices only: one above the word, one below, as a word card (the earlier time on top) */
  .lazy-duo .lazy-seg { width: min(62vw, 250px); height: min(21vh, 150px); }
  .lazy-duo .lazy-gcard img { width: min(17vh, 40vw, 150px); height: min(17vh, 40vw, 150px); }
  .lazy-duo > .lazy-seg:first-child .lazy-face { border-radius: 12px 12px 4px 4px; }
  .lazy-duo > .lazy-seg:last-child .lazy-face { border-radius: 4px 4px 12px 12px; }
  /* three: two above the word, one below */
  .lazy-trio .lazy-seg { width: min(42vw, 170px); height: min(19vh, 125px); }
  .lazy-trio .lazy-seg .lazy-face { border-radius: 12px; }
  .lazy-trio .lazy-row { gap: 12px; }
  .lazy-trio .lazy-gcard img { width: min(19vh, 40vw, 150px); height: min(19vh, 40vw, 150px); }
  /* after every swipe, right or wrong: the word (with its article, in its colour) big and its meaning under it, where the
     card was; it glides in (transform and opacity only) and leaves with its set. A zero-high strip centres it on the card. */
  .lazy-rvbox { position: absolute; left: 0; right: 0; top: 50%; height: 0; z-index: 7; display: flex; justify-content: center; align-items: center; pointer-events: none; }
  .lazy-rv { flex: none; width: max-content; max-width: min(90vw, 560px); box-sizing: border-box; padding: 10px 22px 11px; border-radius: 14px; text-align: center;
    background: var(--card); border: 2px solid var(--line); box-shadow: 0 10px 24px -10px rgba(0,0,0,.5); opacity: 0; will-change: transform, opacity; }
  .lazy-rv.ok { border-color: color-mix(in srgb, var(--good) 55%, var(--line)); box-shadow: 0 0 0 4px color-mix(in srgb, var(--good) 13%, transparent), 0 10px 24px -10px rgba(0,0,0,.5); }
  .lazy-rv-w { font-weight: 700; font-size: 34px; line-height: 1.15; white-space: nowrap; color: var(--ink); }
  .lazy-rv-w.g-der { color: var(--g-der); } .lazy-rv-w.g-die { color: var(--g-die); } .lazy-rv-w.g-das { color: var(--g-das); }
  .lazy-rv-m { margin-top: 3px; font-weight: 500; font-size: 22px; line-height: 1.2; color: var(--ink); opacity: .82; overflow-wrap: anywhere; }
  .lazy-rv-x { margin-top: 4px; font-weight: 500; font-size: 14px; line-height: 1.2; color: var(--muted); }
  .lazy-rv-m:empty, .lazy-rv-x:empty { display: none; }
  .lazy-wide .lazy-rv-w { font-size: 40px; } .lazy-wide .lazy-rv-m { font-size: 24px; }
  /* a right answer's motes, drifting up to the combo (or the count) by the bar */
  .lazy-mote { width: 9px; height: 9px; margin: -4.5px 0 0 -4.5px; border-radius: 50%; opacity: 0; z-index: 8;
    background: radial-gradient(circle, color-mix(in srgb, var(--good) 70%, #fff) 0%, var(--good) 45%, color-mix(in srgb, var(--good) 0%, transparent) 72%); }
  /* a PC: the focus ring (Tab), the edge under the mouse, the key hint of the first round */
  .lazy-halo.kf { inset: -5px; border-radius: 15px; box-shadow: 0 0 0 3px var(--accent); transition: opacity .12s ease; }
  .lazy-halo.kf.on { opacity: 1; }
  .lazy-halo.hov { box-shadow: inset 0 0 0 2px color-mix(in srgb, var(--accent) 70%, transparent); transition: opacity .15s ease; }
  @media (hover: hover) and (pointer: fine) { .lazy-wrap:not(.lazy-dragging) .lazy-set.live .lazy-pic:hover > .lazy-halo.hov { opacity: 1; } }
  .lazy-kring { position: absolute; inset: -6px; border-radius: 16px; pointer-events: none; opacity: 0; transition: opacity .12s ease; box-shadow: 0 0 0 3px var(--accent); }
  .lazy-kring.on { opacity: 1; }
  .lazy-keys { position: absolute; left: 50%; bottom: 10px; z-index: 4; transform: translateX(-50%); padding: 6px 14px; border-radius: 10px; white-space: nowrap;
    font-size: 13px; font-weight: 500; color: var(--muted); background: var(--card); border: 1px solid var(--line); pointer-events: none; transition: opacity .4s ease; }
  .lazy-keys kbd { display: inline-block; min-width: 1.3em; padding: 1px 6px; margin: 0 2px; border-radius: 6px; font: inherit; color: var(--ink); text-align: center;
    background: var(--bg); border: 1px solid var(--line); border-bottom-width: 2px; }
  /* a wide screen with a mouse: the word in the middle, bigger pictures around it (a phone never gets this) */
  .lazy-set.lazy-wide { padding: 8px 24px 44px; }
  .lazy-wide > .lazy-mid { width: auto; }
  .lazy-wide .lazy-card:not(.lazy-gcard) { min-width: min(240px, 26vw); max-width: 32vw; }
  .lazy-wide .lazy-two .lazy-card { min-width: min(240px, 26vw); }
  .lazy-wide .lazy-mid.lazy-two { gap: 16px; }
  .lazy-wide .lazy-word { font-size: 36px; }
  .lazy-wide .lazy-two .lazy-word { font-size: 30px; }
  .lazy-wide .lazy-tag { font-size: 17px; }
  .lazy-wide .lazy-cap { font-size: 18px; } .lazy-wide .lazy-cap i { font-size: 14px; }
  /* two targets: one left, one right */
  .lazy-wide.lazy-round:not(.lazy-grid):not(.lazy-g-gart) { --P: min(58vh, 28vw, 420px); flex-direction: row; justify-content: center; gap: clamp(20px, 4vw, 64px); }
  .lazy-wide.lazy-round:not(.lazy-grid):not(.lazy-g-gart) > .lazy-pic:not(.lazy-wt) { width: var(--P); height: var(--P); }
  .lazy-wide .lazy-pic.lazy-wt { width: min(24vw, 320px); height: 120px; }
  .lazy-wide .lazy-tag.lazy-wtag { font-size: 26px; }
  .lazy-wide.lazy-round .lazy-hint.up { top: 50%; left: 4px; margin: -8px 0 0; transform: rotate(-90deg); }
  .lazy-wide.lazy-round .lazy-hint.dn { top: 50%; bottom: auto; left: auto; right: 4px; margin: -8px 0 0; transform: rotate(-90deg); }
  /* four targets: above, right, below and left of the word */
  .lazy-grid.lazy-wide { --q: min(calc((100vh - var(--kw-head, 0px) - 160px) / 3), 17vw, 240px); display: grid; grid-template-columns: 1fr auto 1fr; grid-template-rows: auto auto auto;
    grid-template-areas: ". a ." "d m b" ". c ."; align-content: center; align-items: center; justify-items: center; gap: 22px clamp(20px, 3.5vw, 56px); }
  .lazy-grid.lazy-wide > .lazy-row, .lazy-g-gart.lazy-wide > .lazy-row { display: contents; }
  .lazy-grid.lazy-wide > .lazy-row:first-child > :nth-child(1) { grid-area: a; }
  .lazy-grid.lazy-wide > .lazy-row:first-child > :nth-child(2) { grid-area: b; justify-self: start; }
  .lazy-grid.lazy-wide > .lazy-row:last-child > :nth-child(1) { grid-area: d; justify-self: end; }
  .lazy-grid.lazy-wide > .lazy-row:last-child > :nth-child(2) { grid-area: c; }
  .lazy-grid.lazy-wide > .lazy-mid, .lazy-g-gart.lazy-wide > .lazy-mid { grid-area: m; }
  .lazy-grid.lazy-wide .lazy-pic.lazy-wt { width: min(20vw, 260px); height: 104px; }
  .lazy-grid.lazy-wide .lazy-tag.lazy-wtag { font-size: 21px; }
  /* der / die / das: der left, die above, das right */
  .lazy-g-gart.lazy-wide { display: grid; grid-template-columns: 1fr auto 1fr; grid-template-rows: auto auto; grid-template-areas: ". t ." "l m r";
    align-content: center; align-items: center; justify-items: center; gap: 18px clamp(24px, 4vw, 64px); }
  .lazy-g-gart.lazy-wide > .lazy-gsp { display: none; }
  .lazy-g-gart.lazy-wide .lazy-door:nth-child(1) { grid-area: l; justify-self: end; }
  .lazy-g-gart.lazy-wide .lazy-door:nth-child(2) { grid-area: t; }
  .lazy-g-gart.lazy-wide .lazy-door:nth-child(3), .lazy-g-gart.lazy-wide .lazy-door:nth-child(2):last-child { grid-area: r; justify-self: start; }
  .lazy-g-gart.lazy-wide .lazy-door:only-child { grid-area: t; justify-self: center; }
  .lazy-wide .lazy-door { --d: min(20vh, 150px); }
  .lazy-wide .lazy-door .lazy-face { font-size: 32px; }
  .lazy-wide .lazy-gcard img { width: min(30vh, 220px); height: min(30vh, 220px); }
  .lazy-wide .lazy-gcard .lazy-word { font-size: 28px; }
  /* the timeline and the persons: their rows, bigger */
  .lazy-wide.lazy-g .lazy-row { gap: 18px; }
  .lazy-wide.lazy-g-gtense .lazy-row { gap: 6px; }
  .lazy-wide .lazy-seg, .lazy-wide .lazy-few .lazy-seg { width: min(19vw, 240px); height: min(22vh, 170px); }
  .lazy-wide .lazy-who { width: min(15vw, 190px); height: min(22vh, 160px); }
  .lazy-wide.lazy-wn2 .lazy-who { width: min(22vw, 270px); height: min(30vh, 220px); }
  .lazy-wide.lazy-wn3 .lazy-who, .lazy-wide.lazy-wn4 .lazy-who { width: min(18vw, 220px); height: min(26vh, 180px); }
  /* two choices only: left and right of the word, as a word card's two pictures (yesterday on the left) */
  .lazy-wide.lazy-duo > .lazy-seg:first-child .lazy-face { border-radius: 12px 4px 4px 12px; }
  .lazy-wide.lazy-duo > .lazy-seg:last-child .lazy-face { border-radius: 4px 12px 12px 4px; }
  .lazy-g-gart.lazy-wide.lazy-duo { grid-template-rows: auto; grid-template-areas: "l m r"; }
  @media (prefers-reduced-motion: reduce) {
    .lazy-fx { display: none; }
  }
  .lazy-hud .lazy-count, .lazy-hud .lazy-combo { will-change: transform; }`;

  function addCss() {
    if (document.getElementById('lazy-css')) return;
    const st = document.createElement('style');
    st.id = 'lazy-css';
    st.textContent = CSS;
    document.head.appendChild(st);
  }

  function el(tag, cls, parent) {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (parent) parent.appendChild(n);
    return n;
  }

  function shuffle(a) {
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); const t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }
  function clamp(x, a, b) { return Math.max(a, Math.min(b, x)); }

  // Easing curves, the same maths as CSS cubic-bezier().
  function bezier(x1, y1, x2, y2) {
    function b(u, a, c) { return 3 * a * u * (1 - u) * (1 - u) + 3 * c * u * u * (1 - u) + u * u * u; }
    return function (t) {
      if (t <= 0) return 0;
      if (t >= 1) return 1;
      let lo = 0, hi = 1, u = t;
      for (let i = 0; i < 22; i++) { u = (lo + hi) / 2; if (b(u, x1, x2) < t) lo = u; else hi = u; }
      return b(u, y1, y2);
    };
  }
  const EASE = {
    line: function (t) { return t; },
    out: bezier(0.22, 1, 0.36, 1),        // fast start, soft landing
    inOut: bezier(0.55, 0, 0.45, 1),
    spring: bezier(0.34, 1.56, 0.64, 1),  // a little overshoot, then settles
    rise: bezier(0.2, 0.9, 0.25, 1),      // the next card rising in: quick, then a long soft landing (no overshoot)
    glide: bezier(0.16, 1, 0.3, 1)        // the reveal gliding in
  };
  function mix(a, b, p) { return a + (b - a) * p; }
  function sstep(a, b, x) { x = clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); }   // 0 below a, 1 above b, smooth between
  // A soft spring back to 0: where a thing let go at x0 with speed v0 (px/ms) is t ms later (it settles in about SPRING_MS,
  // with one small overshoot of a few %, never a wobble)
  const SPRING_MS = 440;
  function springAt(x0, v0, t) {
    const w = 17, z = 0.72, wd = w * Math.sqrt(1 - z * z), s = t / 1000;
    return Math.exp(-z * w * s) * (x0 * Math.cos(wd * s) + ((v0 * 1000 + z * w * x0) / wd) * Math.sin(wd * s));
  }
  // A critically damped spring to 0 (the fastest way in with no overshoot): x0 moving at v0 (px/ms), t ms later. w: its stiffness (1/s)
  function critAt(x0, v0, t, w) { const s = t / 1000; return (x0 + (v0 * 1000 + w * x0) * s) * Math.exp(-w * s); }
  // From p0 at speed v0 to p1 at speed v1 (px/ms) in T ms: where it is at u (0..1)
  function hermite(p0, v0, p1, v1, T, u) {
    const u2 = u * u, u3 = u2 * u;
    return (2 * u3 - 3 * u2 + 1) * p0 + (u3 - 2 * u2 + u) * v0 * T + (3 * u2 - 2 * u3) * p1 + (u3 - u2) * v1 * T;
  }
  const FLY_MS = 280;    // a right swipe: the card flies on into its picture (it is swallowed about halfway)
  const GULP_MS = 300;   // the picture's gulp: one squash, one overshoot, settled
  const RISE_MS = 300;   // the next card rising in (the player may swipe it from its first frame)
  // After every swipe the word and its meaning are shown (the reveal) this long before the next card (ms; a who / timeline
  // phrase a little longer; a miss longer still: the right side is looked at too). The word was said as the card came in.
  const READ_OK = 1000, READ_PHRASE = 1400, READ_MISS = 1700;

  // The cards (CARDS): each a word plus a wrong picture from another word; the right picture goes up or down at random.
  // Three more pictures for the 4-way cards.
  function makeDeck(words) {
    const deck = [];
    let bag = [];
    let last = null;
    while (deck.length < CARDS) {
      if (!bag.length) bag = shuffle(words.slice());
      let w = bag.pop();
      if (last && w.id === last.id && words.length > 1) { bag.unshift(w); w = bag.pop(); }
      const others = shuffle(words.filter(function (o) { return o.id !== w.id && o.pic !== w.pic; }));
      deck.push({ w: w, wrong: others[0], four: others.slice(0, 3), up: Math.random() < 0.5 });
      last = w;
    }
    return deck;
  }

  // What a card is, by the combo: 'check' (a word check), 'four' (one word, four pictures), 'two' (two words), 'one';
  // A heard card (c.listen: the word only heard, a speaker; written after the swipe): 'listen' (two pictures) or 'listen4'
  // (a heard 4-way card: four pictures, where the combo has a 4-way card). Where the combo has a two-word card, a heard
  // card has two pictures: two written words are a reading task (which spelling is the word?), so heard it is the word's
  // picture and its look-alike's picture when the lagoon has one (Lied / Leid: which did you hear?), set in cardAt.
  // From a combo of 8 the 4-way and two-word cards take turns (even combos 4-way); a word with no other word: 4-way.
  // A grammar card (host.lazy: item.gram) is what its grammar says, whatever the combo: 'gart' (doors), 'gpl' (one or many),
  // 'gplear' (one or many, only heard), 'gtense' (timeline), 'gperson' (who). A word check is never heard.
  function kindOf(c, streak) {
    if (c.gram) return c.gram.kind === 'pl' ? (c.gram.listen ? 'gplear' : 'gpl') : 'g' + c.gram.kind;
    if (c.check) return 'check';
    const four = !!c.four && c.four.length >= 3, two = !!c.w.decoy;
    if (streak >= FOUR_AT && four && (streak % 2 === 0 || !two)) return c.listen ? 'listen4' : 'four';
    if (streak >= TWO_AT && two) return c.listen ? 'listen' : 'two';
    return c.listen ? 'listen' : 'one';
  }
  function heard(kind) { return kind === 'listen' || kind === 'listen4' || kind === 'gplear'; }
  // A grammar card with only two choices (a weak item: "gestern / morgen", two doors, two persons) is laid out as a word
  // card: one choice above the word, one below (a wide screen: left and right), the same up / down swipe and keys.
  // show: the choices shown, in their usual order (the earlier time, the first door, the first person goes on top).
  function duoOf(kind, show) {
    return (kind === 'gart' || kind === 'gtense' || kind === 'gperson') && !!show && show.length === 2;
  }
  // The timeline and the doors with all three choices (a phone): two above the word and one below, as three persons, so
  // every choice is a swipe up or down (gestern and jetzt up, morgen down; der and die up, das down). No show: all three.
  // (A wide screen keeps its own: the timeline in a row below the word, the doors round it.)
  function trioOf(kind, show) {
    return (kind === 'gart' || kind === 'gtense') && (!show || show.length === 3);
  }

  // The keyboard (a PC). The target an arrow points to: vecs are the targets' places from the word ({ x, y }, y down),
  // key 'up' 'down' 'left' 'right'; from: the target with the focus ring (then its neighbour that way), or -1 (from the word).
  // The nearest one that way wins (straight ahead before a slant); nothing that way from the ring: from the word; none: -1.
  const DIRS = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
  function pickDir(vecs, key, from) {
    const d = DIRS[key];
    if (!d || !vecs || !vecs.length) return -1;
    const o = from >= 0 && vecs[from] ? vecs[from] : null;
    let best = -1, bs = Infinity;
    vecs.forEach(function (v, i) {
      if (i === from) return;
      const x = v.x - (o ? o.x : 0), y = v.y - (o ? o.y : 0), along = x * d[0] + y * d[1], side = Math.abs(x * d[1] - y * d[0]);
      if (along < 8 || along < 0.3 * Math.hypot(x, y)) return;   // not that way (more than about 70° off)
      const sc = along + 2 * side;
      if (sc < bs - 0.5) { bs = sc; best = i; }
    });
    return best < 0 && o ? pickDir(vecs, key, -1) : best;
  }
  // The order Tab goes through the targets: line by line, left to right; ring: round the word, clockwise from the left
  function tabOrder(vecs, ring) {
    const ix = vecs.map(function (v, i) { return i; });
    const ang = function (v) { let a = Math.atan2(v.y, v.x) - Math.PI + 0.35; while (a < 0) a += 2 * Math.PI; return a; };   // from just below the left
    return ix.sort(function (a, b) {
      const p = vecs[a], q = vecs[b];
      if (ring) return ang(p) - ang(q) || a - b;
      return Math.abs(p.y - q.y) > 20 ? p.y - q.y : p.x - q.x || a - b;
    });
  }

  function start(host) {
    addCss();
    const root = host.root;
    // host.lazy (the app's lazy list): its own words one by one (feed.next()), as many as fit in the minute; every swipe counts, right or wrong
    const feed = host.lazy && typeof host.lazy.next === 'function' ? host.lazy : null;
    const words = ((feed ? feed.pool() : host.words(CARDS, { pic: true, level: true })) || []).filter(function (w) { return w && w.pic; });
    const wrap = el('div', 'lazy-wrap', root);
    if (words.length < 2) {
      wrap.innerHTML = '<div style="margin:auto;padding:24px;text-align:center;font-size:18px">' + T('Meet a few more words first, then come back.') + '</div>';
      return;
    }
    const imgs = {};   // picture address -> its image, loaded and decoded ahead (put straight into the card that needs it)
    function image(src) {
      if (!imgs[src]) {
        const im = new Image();
        im.decoding = 'async';
        im.src = src;
        imgs[src] = { im: im, ok: im.decode ? im.decode().catch(function () {}) : new Promise(function (r) { im.onload = im.onerror = r; }) };
      }
      return imgs[src];
    }
    words.slice(0, 8).forEach(function (w) { image(w.pic); });   // warm the first pictures

    // Layout: a slim bar on top, then the stage with one "set" (pictures and the word) per card.
        const hud = el('div', 'lazy-hud', wrap);
    const fill = el('div', 'lazy-fill', el('div', 'lazy-clip', el('div', 'lazy-bar', hud)));
    const count = el('div', 'lazy-count', hud);   // seconds left (the Swipe break: swipes made of the round)
    const LIMIT = host.bonus ? (host.opts && host.opts.swipes) || SWIPES : 0;   // a round of LIMIT swipes, no clock (0: the arcade's 30 seconds)
    if (LIMIT) hud.classList.add('by-count');
    const combo = el('div', 'lazy-combo', hud);
    const stage = el('div', 'lazy-stage', wrap);
    const toasts = el('div', 'lazy-toasts', wrap);

    const still = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    // A PC: a mouse (its glow over a target), and on a wide screen the wide layout (tests: window.lazyWide). A phone: neither.
    const MOUSE = !!(window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches);
    const WIDE = typeof window.lazyWide === 'boolean' ? window.lazyWide : !!(window.matchMedia && window.matchMedia('(min-width: 700px) and (pointer: fine)').matches);
    let keyHint = null;   // the keys, shown on the first round on a PC only
    if (WIDE) {
      let seen = false;
      try { seen = localStorage.getItem('kw.lazyKeys') === '1'; localStorage.setItem('kw.lazyKeys', '1'); } catch (e) { /* storage unavailable */ }
      if (!seen) {
        keyHint = el('div', 'lazy-keys', wrap);
        const kbd = function (t) { el('kbd', '', keyHint).textContent = t; };
        const txt = function (t) { keyHint.appendChild(document.createTextNode(t)); };
        kbd('←'); kbd('↑'); kbd('↓'); kbd('→'); txt(' ' + T('or drag') + ' · '); kbd('Tab'); txt(' + '); kbd('Enter'); txt(' · '); kbd(T('Space')); txt(' 🔊 · '); kbd('Esc'); txt(' ✕');
      }
    }
    const clock = window.lazyClock || function () { return performance.now(); };   // tests may step time by hand
    const nextFrame = window.lazyFrame || function (fn) { return requestAnimationFrame(fn); };
    let deck = feed ? [] : makeDeck(words);
    // the round's heard cards (the lazy list only: lazyvocab.js keeps the share); tests: window.lazyListen sets the share
    const LZV = window.KW_LAZY && typeof window.KW_LAZY.earWanted === 'function' ? window.KW_LAZY : null;
    const ears = feed && LZV ? LZV.earTally() : null;
    const earShare = typeof window.lazyListen === 'number' ? window.lazyListen : undefined;
    function earDone(h) { if (ears) { LZV.earCount(ears, h); note('ear', ears.n - 1, h ? 1 : 0); } }
    // a card of the lazy list is made when it is first needed (the word asked next depends on the swipes before it); none left: null
    function cardAt(i) {
      if (!feed) { while (i >= deck.length) deck = deck.concat(makeDeck(words)); return deck[i]; }   // no list: the deck goes on and on
      if (i in deck) return deck[i] || null;
      // the card after this one: two-word or 4-way if this swipe is right (a word the player already knows)
      const s1 = streak + 1, four = s1 >= FOUR_AT && s1 % 2 === 0;
      // a heard card due (the round behind its quarter): the word asked as a known one, a better-known one more likely
      const ear = !!ears && LZV.earWanted(ears, Math.random(), earShare);
      const w = feed.next({ known: s1 >= TWO_AT || ear, four: four });
      if (w && w.gram) { deck[i] = { w: w, gram: w.gram, up: Math.random() < 0.5 }; earDone(w.gram.kind === 'pl' && !!w.gram.listen); return deck[i]; }   // a grammar card (lazygram.js)
      if (!w || !w.pic) { deck[i] = null; return null; }
      if (w.check) { deck[i] = { w: w, check: w.check, up: Math.random() < 0.5 }; earDone(false); return deck[i]; }   // a word check: English words
      // the wrong pictures never show the word (none of its meanings in them: a scene shows many things); another topic if there is one
      // (the pool: the swipe bank and the words in play); not the pictures of the last 3 cards' words when there are others
      const fits0 = words.filter(function (o) { return o.id !== w.id && o.pic !== w.pic && !(o.shows || []).some(function (t) { return (w.means || []).indexOf(t) >= 0; }); });
      const lately = {};
      for (let j = Math.max(0, i - 3); j < i; j++) { const d = deck[j]; if (d && d.w && !d.gram) { lately[d.w.id] = true; lately[d.w.pic] = true; } }
      const fresh = fits0.filter(function (o) { return !lately[o.id] && !lately[o.pic]; });
      const fits = fresh.length ? fresh : fits0;
      const away = fits.filter(function (o) { return !w.topic || o.topic !== w.topic; });
      const others = away.length ? away : fits;
      if (!others.length) { deck[i] = null; return null; }
      const c = { w: w, wrong: others[Math.floor(Math.random() * others.length)], up: Math.random() < 0.5 };
      // heard only a word seen before (a lagoon confidence); its look-alike's picture as the wrong one when the lagoon has it
      c.listen = ear && LZV.earOk(w.conf, w.check);
      if (c.listen && w.decoy && w.decoy.kind === 'look') {
        const alike = fits0.filter(function (o) { return o.id === w.decoy.id; })[0];
        if (alike) { c.wrong = alike; c.alike = true; }
      }
      earDone(c.listen);
      if (four) {   // the 4-way card's other three: the host's look-alikes and topic words, topped up from the other pictures
        const f = (w.four || []).filter(function (o) { return o && o.pic && o.pic !== w.pic; }).slice(0, 3);
        shuffle(others.slice()).forEach(function (o) { if (f.length < 3 && !f.some(function (x) { return x.pic === o.pic || x.id === o.id; })) f.push(o); });
        c.four = f;
      }
      deck[i] = c;
      return c;
    }
    let at = -1, right = 0, streak = 0, best = 0, score = 0, played = 0;
    // the minute: it starts once the first card has settled, and stands still while the page is hidden
    let left = ROUND_MS, ticking = false, timeUp = false, lastT = 0, shownSec = -1;
    let cur = null, busy = true, alive = true, keyBox = window, pre = null;
    let kf = -1, kc = 0, kb = false, over = false;   // the keys: the target with the focus ring, the word chosen on a two-word card (0: the upper one), keys used, the round over
    let talk = Promise.resolve(), talkDone = true;   // the word being said (the next card and the end screen wait for it)
    const tlog = window.lazyTest ? [] : null;   // tests: when each card was shown, said and ready
    function note(ev, i, x) { if (tlog) tlog.push({ ev: ev, i: i, t: Math.round(performance.now()), x: x }); }
    const decoded = {};             // card index -> promise that its pictures are ready

    function gone() {
      if (alive && !document.body.contains(root)) { alive = false; keyBox.removeEventListener('keydown', onKey); }
      return !alive;
    }
    function speak(id) {
      const p = talk = Promise.resolve(host.say(id)).catch(function () {});
      talkDone = false;
      p.then(function () { if (talk === p) talkDone = true; });
    }
    // A card's word is said the moment the card comes in: not after an earlier word (a newer word goes first), never again on its swipe
    function say(id, idx) {
      if (gone() || idx !== at) return;
      note('say', idx);
      speak(id);
    }
    // A text said (grammar cards): a verb form with its person (verb) or a plural; the host's own say() without sayText
    function speakText(text, verb, id) {
      const p = talk = Promise.resolve(typeof host.sayText === 'function' ? host.sayText(text, verb) : host.say(id)).catch(function () {});
      talkDone = false;
      p.then(function () { if (talk === p) talkDone = true; });
    }
    // A card coming in: its word said (a two-word card stays silent: that would give the answer). Grammar cards: only one
    // or many says its word now; the doors, the timeline and the persons say theirs after the answer.
    function sayCard(c, kind, idx) {
      if (kind === 'two') return;
      if (c.gram) {
        if ((kind === 'gpl' || kind === 'gplear') && !gone() && idx === at) { note('say', idx); speakText(c.gram.text, false, c.w.id); }
        return;
      }
      say(c.w.id, idx);
    }
    // How much of the word being said is left (ms): the host knows from the recording's own clock
    function talkLeft() {
      if (typeof host.sayLeft === 'function') return +host.sayLeft() || 0;
      return talkDone ? 0 : TALK_CAP;
    }
    // After at least ms, fn: once the word being said is nearly over (its last half second), so the next word never cuts it off;
    // never more than TALK_CAP after the swipe. The minute keeps running meanwhile.
    // full: the word was said after the answer (a grammar card): it is let finish to its end (the next card's word would
    // cut its last part off), up to SAID_CAP
    function afterTalk(ms, fn, full) {
      const t0 = clock();
      wait(ms, function check() {
        if (gone()) return;
        const waited = clock() - t0;
        if ((full ? talkDone : talkLeft() <= TALK_TAIL) || waited >= Math.max(ms, full ? SAID_CAP : TALK_CAP)) { if (waited > ms + 20) note('talkwait', at, Math.round(waited - ms)); fn(); } else wait(40, check);
      });
    }

    // ---- The animation loop: tweens run on requestAnimationFrame and write only transform / opacity. ----
    const tweens = [];
    let raf = 0;
    function kick() { if (!raf && alive) raf = nextFrame(frame); }
    function tween(ms, fn, done, ease) {
      const t = { t0: clock(), ms: Math.max(1, ms), fn: fn, done: done, ease: ease || EASE.line };
      if (fn) fn(t.ease(0), 0);   // the first frame is drawn right away: no stale frame
      tweens.push(t);
      kick();
      return t;
    }
    function wait(ms, done) { return tween(ms, null, done); }
    function stop(t) { const i = tweens.indexOf(t); if (i >= 0) tweens.splice(i, 1); }
    function frame() {
      raf = 0;
      if (gone()) return;
      const now = clock();
      if (ticking) tick(now);
      const list = tweens.slice();
      for (let i = 0; i < list.length; i++) {
        const t = list[i];
        if (tweens.indexOf(t) < 0) continue;
        const p = Math.min(1, Math.max(0, (now - t.t0) / t.ms));
        if (t.fn) t.fn(t.ease(p), p);
        if (p >= 1) { stop(t); if (t.done) t.done(); }
      }
      if (drag && drag.dirty) { drag.dirty = false; dragPaint(); }   // the finger's last place, drawn once per frame
      if (tweens.length || ticking) kick();
    }
    // The timer: a bar that drains (only its transform changes) and the seconds left; warm in the last ten seconds.
    function showTime() {
      if (LIMIT) { fill.style.transform = 'scaleX(' + (Math.min(played, LIMIT) / LIMIT).toFixed(4) + ')'; count.textContent = Math.min(played, LIMIT) + ' / ' + LIMIT; return; }
      fill.style.transform = 'scaleX(' + (left / ROUND_MS).toFixed(4) + ')';
      const sec = Math.ceil(left / 1000);
      if (sec !== shownSec) { shownSec = sec; count.textContent = sec + 's'; hud.classList.toggle('warm', left <= WARM_MS && left > 0); }
    }
    function tick(now) {
      const dt = now - lastT;
      lastT = now;
      if (!document.hidden) left = Math.max(0, left - Math.min(dt, 250));   // a long gap (the page was away): not counted
      showTime();
      if (left <= 0) { ticking = false; timeUp = true; hud.classList.remove('warm'); if (!busy && cur && !gone()) toast(T('Last swipe!')); }   // the card on screen still gets its swipe; the round ends after it
    }
    function onVisible() { lastT = clock(); if (ticking) kick(); }
    document.addEventListener('visibilitychange', onVisible);
    // Time is up: the card on screen is still swiped (flow ends the round then); a card that only arrives after the time is up ends it.
    function endNow() {
      if (!timeUp || busy || drag || !cur || gone()) return;
      busy = true;
      const old = cur;
      tween(still ? 180 : 340, function (p) { old.el.m.o = 1 - p; paint(old.el); }, function () { old.el.remove(); finish(); }, EASE.inOut);
    }
    // Every moving thing keeps its own x, y, scale, rotation and opacity.
    function mover(node) { node.m = { x: 0, y: 0, s: 1, r: 0, o: 1 }; return node; }
    function paint(node) {
      const m = node.m;
      const q = m.q || 0;   // a jelly squash: wider and flatter (or narrower and taller), the same size
      node.style.transform = 'translate3d(' + m.x.toFixed(2) + 'px,' + m.y.toFixed(2) + 'px,0) rotate(' + m.r.toFixed(2) + 'deg) scale(' + (m.s * (1 + q)).toFixed(4) + ',' + (m.s * (1 - q)).toFixed(4) + ')';
      node.style.opacity = clamp(m.o, 0, 1).toFixed(3);
    }
    function fade(node, o) { node.style.opacity = clamp(o, 0, 1).toFixed(3); }
    // A short one-off animation run by the browser itself (WAAPI): smooth even while the page is busy. No WAAPI: skipped.
    function anim(node, frames, ms, ease, done, delay) {
      if (!node.animate) { if (done) done(); return null; }
      const a = node.animate(frames, { duration: ms, easing: ease || 'ease-out', fill: 'forwards', delay: delay || 0 });
      if (done) a.onfinish = done;
      return a;
    }

    function showCombo(bump) {
      if (true) { combo.classList.remove('on'); return; }   // (the owner) no "N in a row" in the swipes any more
      // a small line by the bar: "5 in a row" (green from 5)
      if (streak >= 2) combo.textContent = T('{n} in a row', { n: streak });
      combo.classList.toggle('on', streak >= 2);
      combo.classList.toggle('good', streak >= 5);
      if (bump && streak >= 2 && !still) { const a = anim(combo, [{ transform: 'scale(1)' }, { transform: 'scale(1.08)', offset: 0.35 }, { transform: 'scale(1)' }], 260, 'ease-out'); if (a) a.onfinish = function () { a.cancel(); }; }
    }

    // The next card's pictures are loaded and decoded before it slides in, so nothing pops in late.
    function picsOf(c) {
      if (c.gram) {
        const k = c.gram.kind;
        if (k === 'person') { c.who = c.who || (c.gram.who || WHO).map(function (o) { return o[Math.floor(Math.random() * o.length)]; }); return c.who.map(function (o) { return G + o[0] + '.webp'; }); }   // another course: its own persons (lazygram.js)
        if (k === 'tense') return TIMES.map(function (t) { return t[2]; });
        return [c.w.pic].concat(c.gram.manyPic ? [c.gram.manyPic] : []).filter(Boolean);
      } return c.check ? [] : [c.w.pic, c.wrong.pic].concat((c.four || []).map(function (o) { return o.pic; })); }
    function preload(i) {
      if (decoded[i]) return decoded[i];
      const c = cardAt(i);
      if (!c) return Promise.resolve();
      decoded[i] = Promise.all(picsOf(c).map(function (src) { return image(src).ok; }));
      return decoded[i];
    }
    function ready(i, ms) {   // waits for the pictures, but never longer than ms
      return Promise.race([preload(i), new Promise(function (r) { setTimeout(r, ms); })]);
    }

    // A target's glows: aimed at (a drag), right (gold), the focus ring (Tab) and the mouse over it
    function halos(p) {
      p.aim = el('div', 'lazy-halo aim', p);
      p.gold = el('div', 'lazy-halo gold', p);
      p.bad = el('div', 'lazy-halo bad', p);
      p.kf = el('div', 'lazy-halo kf', p);
      p.hov = el('div', 'lazy-halo hov', p);
      p.lit = el('div', 'lazy-lit', p);
      p.red = el('div', 'lazy-red', p);
      return p;
    }
    function makePic(parent, w, low) {
      const p = mover(el('div', 'lazy-pic', parent));
      const frame = el('div', 'lazy-frame' + (w.pile ? ' lazy-pile' : ''), p);
      for (let n = 0; n < (w.pile ? 3 : 1); n++) {   // many: the same picture three times, a little pile
        const ready = image(w.pic).im;
        const img = ready.parentNode ? new Image() : ready;   // the decoded picture itself (a copy if another card still shows it)
        img.alt = ''; img.draggable = false;
        if (img !== ready) img.src = w.pic;
        frame.appendChild(img);
      }
      // After the answer: what this picture is, in the player's own language
      p.tag = el('div', 'lazy-tag' + (low ? ' top' : ''), p);
      el('b', '', p.tag).textContent = w.en || w.text;   // only its meaning: the word itself was just on the card
      return halos(p);
    }
    // A word check's target: an English word where a picture would be
    function makeWord(parent, text) {
      const p = mover(el('div', 'lazy-pic lazy-wt', parent));
      p.tag = el('div', 'lazy-tag lazy-wtag', p);
      el('b', '', p.tag).textContent = text;
      return halos(p);
    }
    // One word chip on the middle card (its long words shrink until they fit)
    function chip(mid, text, w, cls) {
      const card = mover(el('div', 'lazy-card' + (cls ? ' ' + cls : ''), mid));
      el('div', 'lazy-no', card);
      card.lift = el('div', 'lazy-lift', card);
      const word = el('div', 'lazy-word' + (w.cls ? ' ' + w.cls : ''), card);
      word.textContent = text;
      let fs = parseInt(getComputedStyle(word).fontSize, 10) || 36;
      while (fs > 16 && word.scrollWidth > card.clientWidth - 30) { fs -= 2; word.style.fontSize = fs + 'px'; }
      return card;
    }
    // One set: the targets (a picture above and below; four in a 2x2 for a 4-way card or a word check with four words) and
    // the word card. A two-word card (combo 4): two chips in the middle, the word and another real word (a look-alike or
    // one of its topic); only the right one goes to its picture. Built ahead, unseen, while the card before is still on.
    // A grammar card's target: a door, a piece of the timeline or a person (face: its look; tag: shown after the answer)
    function makeTarget(parent, cls, low, tagText) {
      const p = mover(el('div', 'lazy-pic ' + cls, parent));
      p.face = el('div', 'lazy-face', p);
      p.tag = el('div', 'lazy-tag' + (low ? ' top' : ''), p);
      if (tagText) el('b', '', p.tag).textContent = tagText;
      return halos(p);
    }
    // A decoded picture put into a box (a copy when another card still shows it)
    function picIn(box, src) {
      const ready = image(src).im, img = ready.parentNode ? new Image() : ready;
      img.alt = ''; img.draggable = false;
      if (img !== ready) img.src = src;
      box.appendChild(img);
      return img;
    }
    // One grammar set (lazygram.js cards). oks: every right target (a verb form of two persons: both).
    // - doors: three doors on top (der blue, die red, das green, always in that order), the picture with its word below
    // - one or many: as a one-word card, the single picture and a pile of it above and below (listening: a speaker)
    // - timeline: the verb form, the strip yesterday / now / tomorrow below it
    // - who: I, you, he/she on top, we, you all, they below, the verb form between them
    // - two choices only (a weak item): as a word card, one above and one below the word (duoOf)
    // One door, piece of the timeline or person (k: its index) for a grammar card
    function gramTarget(parent, kind, k, low, c) {
      const g = c.gram;
      if (kind === 'gart') {   // another course: its own doors (el / la), coloured as der / die / das
        const a = (g.doors || DOORS)[k], d = makeTarget(parent, 'lazy-door d-' + (g.doorCls ? g.doorCls[k] : a), low, a === g.art ? g.full : '');
        d.face.textContent = a;
        return d;
      }
      if (kind === 'gtense') {
        const t = TIMES[k], s = makeTarget(parent, 'lazy-seg t' + k, low, (g.forms || [])[k] || '');
        picIn(s.face, t[2]);
        const cap = el('div', 'lazy-cap', s.face);
        el('span', 'lazy-em', cap).textContent = t[0] + ' ';
        cap.appendChild(document.createTextNode(g.times ? g.times[k] : t[1]));   // the course's own word (ayer, אתמול)
        if (g.rtl) { cap.dir = 'auto'; s.tag.dir = 'auto'; }
        return s;
      }
      const o = (c.who || (g.who || WHO).map(function (x) { return x[0]; }))[k], forms = g.forms || [];
      const s = makeTarget(parent, 'lazy-who', low, forms[k] ? o[1] + ' ' + forms[k] : '');
      picIn(s.face, G + o[0] + '.webp');
      const cap = el('div', 'lazy-cap', s.face);
      el('b', '', cap).textContent = o[1];
      el('i', '', cap).textContent = ' ' + o[2];
      if (g.rtl || /[\u0590-\u05ff]/.test(o[2])) { cap.dir = 'auto'; s.tag.dir = 'auto'; }   // Hebrew: right to left
      return s;
    }
    // A grammar card's word card: the doors, the picture with its word; else the verb form
    function gramCard(m, kind, c) {
      if (kind !== 'gart') { const ch = chip(m, c.gram.form, {}, ''); if (c.gram.rtl) ch.querySelector('.lazy-word').dir = 'rtl'; return ch; }
      const card = mover(el('div', 'lazy-card lazy-gcard', m));
      el('div', 'lazy-no', card);
      card.lift = el('div', 'lazy-lift', card);
      const ready = image(c.w.pic).im, img = ready.parentNode ? new Image() : ready;
      img.alt = ''; img.draggable = false;
      if (img !== ready) img.src = c.w.pic;
      card.appendChild(img);
      el('div', 'lazy-word', card).textContent = c.gram.bare;
      return card;
    }
    function makeGram(i, c, kind) {
      const g = c.gram, duo = duoOf(kind, g.show), trio = !WIDE && trioOf(kind, g.show);
      const set = mover(el('div', 'lazy-set lazy-g lazy-g-' + kind + (duo ? ' lazy-duo' : '') + wideCls(kind, duo), stage));
      set.m.o = 0; paint(set);
      const ts = [], ix = [];   // ix: what each target is (a person 0-5, a time 0-2, a door 0-2): fewer are shown while the item is weak
      let card, ans = 0, oks, grid = true, midEl = null;
      const mid = function () { midEl = el('div', 'lazy-mid', set); return midEl; };
      if (duo) {   // one above the word, one below: the same up / down swipe as a word card
        grid = false;
        if (kind === 'gperson') set.classList.add('lazy-wn2');
        g.show.forEach(function (k, q) {
          if (q === 1) card = gramCard(mid(), kind, c);
          ts.push(gramTarget(set, kind, k, q === 1, c)); ix.push(k);
        });
        el('div', 'lazy-hint up', card).textContent = '⌃'; el('div', 'lazy-hint dn', card).textContent = '⌄';
        ans = ix.indexOf(kind === 'gart' ? (g.doors || DOORS).indexOf(g.art) : kind === 'gtense' ? g.ans : g.p);
      } else if (trio) {   // three: two above the word, one below (as three persons): the earlier time, the first doors on top
        set.classList.add('lazy-trio');
        const top = el('div', 'lazy-row', set), m = mid(), low = el('div', 'lazy-row', set);
        g.show.forEach(function (k, q) { ts.push(gramTarget(q < 2 ? top : low, kind, k, q >= 2, c)); ix.push(k); });
        card = gramCard(m, kind, c);
        ans = ix.indexOf(kind === 'gart' ? (g.doors || DOORS).indexOf(g.art) : g.ans);
      } else if (kind === 'gpl' || kind === 'gplear') {
        grid = false;
        const one = { pic: c.w.pic, en: g.one }, many = g.manyPic ? { pic: g.manyPic, en: g.many } : { pic: c.w.pic, en: g.many, pile: true }, right = g.isMany ? many : one, other = g.isMany ? one : many;
        ans = c.up ? 0 : 1;
        ts[0] = makePic(set, c.up ? right : other, false);
        const m = mid();
        ts[1] = makePic(set, c.up ? other : right, true);
        card = kind === 'gplear' ? chip(m, '🔊', {}, 'lazy-ear') : chip(m, g.text, {}, '');
        el('div', 'lazy-hint up', card).textContent = '⌃'; el('div', 'lazy-hint dn', card).textContent = '⌄';
      } else if (kind === 'gart') {
        const row = el('div', 'lazy-row', set);
        (g.show || [0, 1, 2]).forEach(function (k) { ts.push(gramTarget(row, kind, k, false, c)); ix.push(k); });
        ans = ix.indexOf((g.doors || DOORS).indexOf(g.art));
        card = gramCard(mid(), kind, c);
        el('div', 'lazy-gsp', set);
      } else if (kind === 'gtense') {
        el('div', 'lazy-gsp', set);
        card = gramCard(mid(), kind, c);
        const show = g.show || [0, 1, 2];
        const row = el('div', 'lazy-row' + (show.length < 3 ? ' lazy-few' : ''), set);
        show.forEach(function (k) { ts.push(gramTarget(row, kind, k, true, c)); ix.push(k); });
        ans = ix.indexOf(g.ans);
      } else {   // gperson: 3 (two above), 4 (two and two) or all 6 (three and three); 2: duo, above
        const show = g.show || [0, 1, 2, 3, 4, 5], n = show.length, up = Math.ceil(n / 2);
        set.classList.add('lazy-wn' + n);
        const top = el('div', 'lazy-row', set), m = mid(), low = el('div', 'lazy-row', set);
        show.forEach(function (k, q) { ts.push(gramTarget(q < up ? top : low, kind, k, q >= up, c)); ix.push(k); });
        card = gramCard(m, kind, c);
        ans = ix.indexOf(g.p);
      }
      if (kind === 'gperson') {   // every right person (spielt: er and ihr)
        oks = [];
        ix.forEach(function (k, q) { if ((g.oks || [g.p]).indexOf(k) >= 0) oks.push(q); });
      }
      if (!oks) oks = [ans];
      return { el: set, ts: ts, ix: ix, ans: ans, oks: oks, grid: grid, kind: kind, pu: ts[0], pd: ts[1], card: card, fake: null, no: card.firstChild, c: c, i: i, spell: false, sayEl: revealBox(midEl || set) };
    }
    let kindWas = '', gramWas = '';
    // A wide screen: the set laid out wide; round the word (ring) but for the timeline and the persons, which keep their rows
    // (with two choices only they are round the word too: left and right, as a word card's two pictures)
    function wideCls(kind, duo) { return WIDE ? ' lazy-wide' + ((kind === 'gtense' || kind === 'gperson') && !duo ? '' : ' lazy-round') : ''; }
    function makeSet(i, kind) {
      const c = cardAt(i);
      if (c.gram) return makeGram(i, c, kind);
      let opts, ok;
      if (kind === 'check') {
        const ws = (c.check.wrongs && c.check.wrongs.length ? c.check.wrongs : [c.check.wrong]).slice(0, 3);
        opts = ws.length >= 3 ? shuffle([c.check.right].concat(ws)) : c.up ? [c.check.right, ws[0]] : [ws[0], c.check.right];
        ok = opts.indexOf(c.check.right);
      } else if (kind === 'four' || kind === 'listen4') {
        opts = shuffle([c.w].concat(c.four.slice(0, 3)));
        ok = opts.indexOf(c.w);
      } else {
        opts = c.up ? [c.w, c.wrong] : [c.wrong, c.w];
        ok = c.up ? 0 : 1;
      }
      const grid = opts.length === 4;
      const set = mover(el('div', 'lazy-set' + (grid ? ' lazy-grid' : '') + wideCls(kind), stage));
      set.m.o = 0; paint(set);
      const ts = [];
      const add = function (row, k) { ts[k] = kind === 'check' ? makeWord(row, opts[k]) : makePic(row, opts[k], k >= opts.length / 2); };
      const top = grid ? el('div', 'lazy-row', set) : set;
      add(top, 0); if (grid) add(top, 1);
      const mid = el('div', 'lazy-mid' + (kind === 'two' ? ' lazy-two' : ''), set);
      const low = grid ? el('div', 'lazy-row', set) : set;
      add(low, grid ? 2 : 1); if (grid) add(low, 3);
      let card, fake = null, chips = null;
      if (kind === 'two') {
        const first = Math.random() < 0.5;   // the right word above or below the other one
        if (!first) fake = chip(mid, c.w.decoy.text, c.w.decoy, 'lazy-fake');
        card = chip(mid, c.w.text, c.w, '');
        if (first) fake = chip(mid, c.w.decoy.text, c.w.decoy, 'lazy-fake');
        chips = first ? [card, fake] : [fake, card];   // in their order on the card (Tab goes from the upper one)
      } else if (kind === 'listen' || kind === 'listen4') {   // only heard: a speaker (a tap says it again); the word is written once it is swiped
        card = chip(mid, '🔊', {}, 'lazy-ear');
        if (!grid) { el('div', 'lazy-hint up', card).textContent = '⌃'; el('div', 'lazy-hint dn', card).textContent = '⌄'; }
      } else {
        card = chip(mid, c.w.text, c.w, '');
        if (!grid) { el('div', 'lazy-hint up', card).textContent = '⌃'; el('div', 'lazy-hint dn', card).textContent = '⌄'; }
      }
      return { el: set, ts: ts, ans: ok, grid: grid, kind: kind, pu: ts[0], pd: ts[1], card: card, fake: fake, chips: chips, no: card.firstChild, c: c, i: i, spell: kind === 'two', sayEl: revealBox(mid) };
    }
    // The reveal of a set (filled after the swipe, see showReveal): in the middle, over where the word card is
    function revealBox(mid) {
      const box = mover(el('div', 'lazy-rv', el('div', 'lazy-rvbox', mid)));
      box.w = el('div', 'lazy-rv-w', box); box.mean = el('div', 'lazy-rv-m', box); box.x = el('div', 'lazy-rv-x', box);
      box.w.dir = box.mean.dir = box.x.dir = 'auto';   // Hebrew (the word or its meaning) reads from the right
      box.m.o = 0; paint(box);
      return box;
    }
    // The set is on: a toast when a new kind of card begins
    const GRAM_TOAST = { gart: 'der · die · das', gpl: T('One or many?'), gplear: T('One or many?'), gtense: T('When?'), gperson: T('Who?') };
    function greet(s) {
      if (s.c.gram) {   // a grammar card: a toast when its kind changes (the word cards' own toasts go on as they were)
        const gk = s.kind === 'gplear' ? 'gpl' : s.kind;
        if (gk !== gramWas) toast(s.kind === 'gart' && s.c.gram.doors ? s.c.gram.doors.join(' · ') : GRAM_TOAST[s.kind]);   // the course's own doors
        gramWas = gk;
        return;
      }
      const k = s.kind === 'listen4' ? 'four' : s.kind;   // a heard 4-way card: as a 4-way card
      if (k === 'check') toast(T('Word check'));
      else if (k === 'two' && kindWas !== 'two' && kindWas !== 'four') toast(T('Look closely!'));
      else if (k === 'four' && kindWas !== 'four' && kindWas !== 'two') toast(T('Four pictures!'));
      else if (k === 'four' && kindWas === 'two' && streak === FOUR_AT) toast(T('Four pictures!'));
      if (k !== 'check' && k !== 'listen') kindWas = k;   // a heard card between keeps the combo's run of kinds
    }
    // Where each target is from the word card's home (read once, as the set comes in: never while dragging). The set may
    // still be rising (only moved, never scaled): its own offset is taken off.
    function measure(s) {
      const cr = s.card.getBoundingClientRect(), wr = wrap.getBoundingClientRect();
      const cx = cr.left + cr.width / 2 - s.card.m.x, cy = cr.top + cr.height / 2 - s.card.m.y;
      s.home = { x: cx - wr.left - s.el.m.x, y: cy - wr.top - s.el.m.y };
      s.vecs = s.ts.map(function (t) {
        const r = t.getBoundingClientRect(), x = r.left + r.width / 2 - cx, y = r.top + r.height / 2 - cy;
        return { x: x, y: y, len: Math.max(1, Math.hypot(x, y)), w: r.width, h: r.height };
      });
      s.free = Math.max.apply(null, s.vecs.map(function (v) { return v.len; }).concat([FREE])) + 10;   // the card follows the finger 1:1 this far
    }
    // The other word touched: it shakes red and stays, and the combo is lost (the next card has one word again);
    // the card waits for the right word, whose right swipe still counts (without a combo bonus)
    function fakeNo() {
      const f = cur.fake, no = f.firstChild;
      if (f.shaking) return;
      f.shaking = true;
      host.sfx('wrong', true);
      if (streak) { streak = 0; showCombo(); }
      tween(still ? 200 : 480, function (p, lin) { f.m.x = still ? 0 : 10 * Math.sin(lin * Math.PI * 4) * (1 - lin); paint(f); fade(no, Math.sin(Math.PI * lin)); }, function () { f.shaking = false; }, EASE.line);
    }
    // A short word on top (the two-word cards begin): it pops in, stays a moment and fades
    function toast(text) {
      Array.prototype.slice.call(toasts.children).forEach(function (o) { o.remove(); });   // a newer one takes its place
      const n = mover(el('div', 'lazy-toast', toasts));
      n.textContent = text;
      n.m.s = 0.6; n.m.o = 0; paint(n);
      tween(still ? 1 : 320, function (p) { n.m.s = mix(0.6, 1, p); n.m.o = p; paint(n); }, function () {
        wait(1100, function () { tween(380, function (p) { n.m.o = 1 - p; n.m.y = -10 * p; paint(n); }, function () { n.remove(); }, EASE.inOut); });
      }, still ? EASE.out : EASE.spring);
    }

    // The new set is in view: the player may swipe at once, while it still rises into place (its word started when it came in).
    function settle() {
      if (gone()) return;
      measure(cur);
      kf = -1; kc = 0;   // a new card: no focus ring yet; a two-word card starts on its upper word
      rings();
      busy = false;
      note('ready', at);
      if (!LIMIT && !ticking && !timeUp) { ticking = true; lastT = clock(); kick(); }   // the minute starts with the first card in view (a count round: no clock)
      if (LIMIT && at === LIMIT - 1 && at > 0) toast(T('Last swipe!'));
      preload(at + 1);
      if (!played && !guided.t) guided.t = setTimeout(guide, handSeen() ? GUIDE_IDLE : 900);   // (the owner) the first card: a hand shows the swipe (at once the very first time, else after a while with no swipe)
    }
    // (the owner) the swipe shown in the game itself, no card before it: on the first card, after GUIDE_IDLE ms without a swipe
    // (or at once on a tap on the word) the word glides most of the way to its picture, which lights, and springs back; again
    // every GUIDE_IDLE ms until the first swipe
    const GUIDE_IDLE = 5000, guided = { t: null, run: null, hand: null, tx: null };
    const HAND_KEY = 'kw.swipeHand';   // a first swipe ever made (the guide then waits GUIDE_IDLE; never made: it comes at once)
    function handSeen() { try { return !!localStorage.getItem(HAND_KEY); } catch (e) { return true; } }
    function guideOff() {
      if (guided.hand) { guided.hand.remove(); guided.hand = null; }
      if (guided.tx) { guided.tx.remove(); guided.tx = null; }
    }
    function guideStop() { if (guided.t) { clearTimeout(guided.t); guided.t = null; } if (guided.run) { stop(guided.run); guided.run = null; } guideOff(); }
    function guide() {
      guided.t = null;
      if (gone() || played || busy || drag || !cur || !cur.vecs || !cur.vecs[cur.ans] || !cur.home || guided.run) return;
      const v = cur.vecs[cur.ans], t = cur.ts[cur.ans], me = cur;
      guideOff();
      // the hand, its fingertip on the word's middle; it slides to the picture and back, twice (the word stays where it is)
      const hand = guided.hand = el('div', 'lazy-hand', wrap), fx0 = cur.home.x + cur.el.m.x, fy0 = cur.home.y + cur.el.m.y + 6;
      el('i', '', hand).textContent = '👆';
      hand.style.left = fx0 + 'px'; hand.style.top = fy0 + 'px';
      if (!guided.tx) {   // the caption, under the word (over it when the picture is below)
        const tx = guided.tx = el('div', 'lazy-guide-tx', wrap);
        tx.textContent = T('Swipe the word to its picture');
        tx.dir = 'auto';
        const ch = cur.card.offsetHeight || 60, down = v.y > 20 && Math.abs(v.y) > Math.abs(v.x);   // in the gap by the word, on the side away from the picture
        tx.style.top = (cur.home.y + cur.el.m.y + (down ? -(ch / 2 + 22) : ch / 2 + 22)) + 'px';
      }
      const go = 0.78, dx = v.x * go, dy = v.y * go, T1 = still ? 400 : 1300;
      guided.run = tween(T1, function (p) {
        if (cur !== me) return;
        const q = p < 0.12 ? 0 : p > 0.62 ? 1 : (p - 0.12) / 0.5, e = q * q * (3 - 2 * q);   // a press, the swipe, a moment held
        hand.style.transform = 'translate(' + (dx * e).toFixed(1) + 'px,' + (dy * e).toFixed(1) + 'px) scale(' + (p < 0.12 ? 1.08 - 0.08 * p / 0.12 : 1) + ')';
        hand.style.opacity = p > 0.82 ? ((1 - p) / 0.18).toFixed(3) : '1';
        if (t) { t.m.s = 1 + 0.07 * e; paint(t); fade(t.aim, e); fade(t.lit, e * 0.8); }
      }, function () {
        guided.run = wait(still ? 300 : 350, function () {
          guided.run = null;
          if (t) { t.on = 0; fade(t.aim, 0); fade(t.lit, 0); t.m.s = 1; paint(t); }
          if (cur !== me || drag || played) { guideOff(); return; }
          hand.style.transform = ''; hand.style.opacity = '0';
          if (!played && !guided.t) { guided.n = (guided.n || 0) + 1; guided.t = setTimeout(guide, guided.n < 2 ? 600 : GUIDE_IDLE); }   // (twice in a row, then every GUIDE_IDLE ms)
        });
      }, EASE.line);
    }
    // ... and it has landed: a card that came after the minute ran out ends the round (unless it is already being swiped)
    function landed() { if (!gone() && timeUp) endNow(); }

    // The next set, built while nobody looks (the word card measured, its pictures in place): the card change has nothing to do
    function prebuild() {
      if (gone() || timeUp || pre || (LIMIT && played >= LIMIT) || !cardAt(at + 1)) return;
      pre = { i: at + 1, set: makeSet(at + 1, kindOf(cardAt(at + 1), streak)) };
    }
    // The whole set flows on: the old one drifts a little out in the swipe direction and fades, while the next one rises in
    // from just below with a soft spring (RISE_MS). It is live from its first frame: no waiting for it to land.
    // dir: -1 = up, 1 = down; ax 'x': sideways (a wide screen's left and right pictures), -1 = left.
    function flow(dir, ax) {
      const old = cur;
      at++;
      const A = ax === 'x' ? 'x' : 'y';
      const D = still ? 0 : (A === 'x' ? stage.clientWidth : stage.clientHeight) * 0.06, UP = still ? 0 : 28;
      const OUT = still ? 160 : 220, IN = still ? 200 : RISE_MS, GAP = still ? 0 : 100;   // the old one (with its reveal) half gone before the new one shows: no double image
      function smooth(x) { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); }
      if (timeUp || (LIMIT && played >= LIMIT) || !cardAt(at)) {   // the minute is over (the swipe was let finish), the round's last swipe landed, or no word is left
        if (pre) { pre.set.el.remove(); pre = null; }
        tween(OUT, function (p) { old.el.m[A] = dir * D * p; old.el.m.o = 1 - p; paint(old.el); }, function () { old.el.remove(); finish(); }, EASE.inOut);
        return;
      }
      let built = pre && pre.i === at ? pre.set : null;
      if (pre && !built) pre.set.el.remove();
      pre = null;
      const kind = built ? built.kind : kindOf(cardAt(at), streak);
      note('show', at, kind);
      sayCard(cardAt(at), kind, at);   // its word now, while the card flows in (a two-word card stays silent: saying it would give the answer)
      ready(at, 400).then(function () {
        if (gone()) return;
        const nxt = built || makeSet(at, kind);
        nxt.el.m.y = UP; nxt.el.m.o = 0; paint(nxt.el);
        old.el.classList.remove('live');   // a touch now is for the new one
        tween(OUT, function (p, lin) {
          old.el.m[A] = dir * D * p;
          old.el.m.o = 1 - p;   // hands over to the new set: one fades as the other appears, never an empty frame
          paint(old.el);
        }, function () { old.el.remove(); }, EASE.inOut);
        wait(GAP, function () {
          if (gone()) return;
          cur = nxt;
          nxt.el.classList.add('live');
          greet(nxt);
          tween(IN, function (p, lin) {
            nxt.el.m.y = UP * (1 - p);
            nxt.el.m.o = still ? lin : smooth(lin / 0.55);
            paint(nxt.el);
          }, landed, still ? EASE.out : EASE.rise);
          settle();   // live now: measured where it will land
        });
      });
    }

    // A right answer lands: a soft glow ring opening round the picture (w: its width), the points won rising gently, and a few
    // soft motes that drift from the point of impact up to the combo by the bar (the count while there is no combo yet),
    // which swells a little as they arrive. All run by the browser (no work for the page); one shot each.
    // Reduced motion: none of it, the combo only shows its number.
    function burst(x, y, pts, w, ix, iy) {
      if (still || !wrap.animate) { showCombo(); return; }
      const at0 = 'translate3d(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px,0) ', k = clamp((w || 120) / 120, 0.6, 2.4);
      const ring = el('div', 'lazy-fx lazy-gring', wrap);
      anim(ring, [{ transform: at0 + 'scale(' + (k * 0.84).toFixed(3) + ')', opacity: 0.9 }, { transform: at0 + 'scale(' + (k * 1.18).toFixed(3) + ')', opacity: 0 }], 560, 'cubic-bezier(.2,.8,.3,1)', function () { ring.remove(); });
      // where the motes go: the combo once it shows (from 2 in a row), else the count; read once, here
      const goal = streak >= 2 ? combo : count, gr = goal.getBoundingClientRect(), wr = wrap.getBoundingClientRect();
      const tx = gr.left + gr.width / 2 - wr.left, ty = gr.top + gr.height / 2 - wr.top;
      const sx = ix === undefined ? x : ix, sy = iy === undefined ? y : iy, n = 5;
      let last = 0;
      for (let i = 0; i < n; i++) {
        const s = el('div', 'lazy-fx lazy-mote', wrap);
        // a gentle arc: out a little from the impact, then curving up to the goal
        const a = (i / n) * Math.PI * 2 + Math.random() * 0.6, r0 = 18 + Math.random() * 16;
        const x1 = sx + Math.cos(a) * r0, y1 = sy + Math.sin(a) * r0;
        const cx = mix(x1, tx, 0.35) + (i - (n - 1) / 2) * 26, cy = Math.min(y1, ty) - 30 - Math.random() * 40;
        const q = function (t) { const u = 1 - t; return [u * u * x1 + 2 * u * t * cx + t * t * tx, u * u * y1 + 2 * u * t * cy + t * t * ty]; };
        const ms = 640 + i * 55, delay = 60 + i * 40;
        last = Math.max(last, ms + delay);
        const kf = [{ transform: 'translate3d(' + sx.toFixed(1) + 'px,' + sy.toFixed(1) + 'px,0) scale(.4)', opacity: 0, offset: 0 }];
        kf.push({ transform: 'translate3d(' + x1.toFixed(1) + 'px,' + y1.toFixed(1) + 'px,0) scale(1.15)', opacity: 1, offset: 0.16 });
        [0.25, 0.5, 0.75].forEach(function (t, m) { const p = q(t); kf.push({ transform: 'translate3d(' + p[0].toFixed(1) + 'px,' + p[1].toFixed(1) + 'px,0) scale(' + (1 - t * 0.35).toFixed(2) + ')', opacity: 1, offset: 0.16 + (m + 1) * 0.84 / 4 }); });
        kf.push({ transform: 'translate3d(' + tx.toFixed(1) + 'px,' + ty.toFixed(1) + 'px,0) scale(.45)', opacity: 0.15, offset: 1 });
        anim(s, kf, ms, 'cubic-bezier(.45,.05,.35,1)', function () { s.remove(); }, delay);
      }
      // the goal swells softly as the motes arrive (and the combo takes its new number then)
      wait(last - 120, function () {
        if (gone()) return;
        showCombo();
        const g = streak >= 2 ? combo : count;
        const a = anim(g, [{ transform: 'scale(1)' }, { transform: 'scale(1.14)', offset: 0.4 }, { transform: 'scale(1)' }], 380, 'ease-out');
        if (a) a.onfinish = function () { a.cancel(); };
      });
      const plus = el('div', 'lazy-fx lazy-plus', wrap);
      plus.textContent = '+' + pts;
      const pp = function (dy, sc) { return 'translate3d(' + x.toFixed(1) + 'px,' + (y - 18 + dy).toFixed(1) + 'px,0) translateX(-50%) scale(' + sc + ')'; };   // centred without measuring it
      anim(plus, [{ transform: pp(0, 0.7), opacity: 0 }, { transform: pp(-26, 1), opacity: 1, offset: 0.3 }, { transform: pp(-48, 1), opacity: 0 }], 900, 'cubic-bezier(.2,.8,.3,1)', function () { plus.remove(); });
    }

    // A word check passed (the word joins the player's words): fireworks over the card, three bursts one after another
    function fireworks(x, y) {
      if (still || !wrap.animate) return;
      const colors = [['var(--good)', 'var(--accent)'], ['var(--accent)', 'var(--new)'], ['var(--new)', 'var(--good)']];
      for (let b = 0; b < 5; b++) {   // five bursts over about 1.2 s, with the celebration's sound
        const bx = x + ((b % 3) - 1) * 80 + (Math.random() - 0.5) * 40, by = y - 60 - Math.random() * 90, delay = b * 280, n = 18;
        const flash = el('div', 'lazy-fx lazy-ring', wrap);
        flash.style.borderColor = colors[b % 3][0];
        const f0 = 'translate3d(' + bx.toFixed(1) + 'px,' + by.toFixed(1) + 'px,0) ';
        anim(flash, [{ transform: f0 + 'scale(.1)', opacity: 1 }, { transform: f0 + 'scale(1.3)', opacity: 0 }], 600, 'cubic-bezier(.2,.8,.3,1)', function () { flash.remove(); }, delay);
        for (let i = 0; i < n; i++) {
          const s = el('div', 'lazy-fx lazy-spark', wrap);
          const a = (i / n) * Math.PI * 2 + Math.random() * 0.3, d = 60 + Math.random() * 45;
          const dx = Math.cos(a) * d, dy = Math.sin(a) * d;
          s.style.background = colors[b % 3][i % 2];
          const pos = function (k, fall) { return 'translate3d(' + (bx + dx * k).toFixed(1) + 'px,' + (by + dy * k + fall).toFixed(1) + 'px,0) '; };
          anim(s, [
            { transform: pos(0, 0) + 'scale(1.2)', opacity: 1 },
            { transform: pos(0.85, 8) + 'scale(1)', opacity: 1, offset: 0.4 },
            { transform: pos(1, 40) + 'scale(.3)', opacity: 0 }
          ], 900 + Math.random() * 250, 'cubic-bezier(.12,.8,.3,1)', function () { s.remove(); }, delay);
        }
      }
    }

    // A listening card swiped: its word written on the card and on its picture's label (with the meaning), to see how it is spelled
    function reveal(s) {
      const word = s.card.querySelector('.lazy-word');
      word.textContent = s.c.w.text;
      word.className = 'lazy-word' + (s.c.w.cls ? ' ' + s.c.w.cls : '');
      s.card.classList.remove('lazy-ear');
      if (s.c.gram) return;   // one or many: its pictures' labels already say "der Apfel" / "die Äpfel"
      const tag = s.ts[s.ans].tag;
      tag.textContent = '';
      el('b', '', tag).textContent = s.c.w.text;
      el('i', '', tag).textContent = ' · ' + (s.c.w.en || '');
    }

    // Pictures go back to rest (after a short swipe).
    function picsRest(ms) {
      cur.ts.forEach(function (p) {
        const s0 = p.m.s, o0 = p.m.o, a0 = +p.aim.style.opacity || 0, l0 = +p.lit.style.opacity || 0;
        tween(ms, function (q) { p.m.s = mix(s0, 1, q); p.m.o = mix(o0, 1, q); paint(p); fade(p.aim, mix(a0, 0, q)); fade(p.lit, mix(l0, 0, q)); }, null, EASE.out);
      });
    }
    // The card set down: its lifted shadow fades
    function unlift(card) {
      if (!card.lift) return;
      const l0 = +card.lift.style.opacity || 0;
      if (l0) tween(180, function (p) { fade(card.lift, l0 * (1 - p)); }, null, EASE.out);
    }
    // The word card springs home from where it was let go, at the speed it had (one small overshoot, no wobble)
    function springHome(card, v) {
      const x0 = card.m.x, y0 = card.m.y, s0 = card.m.s, r0 = card.m.r, vx = v ? v.x : 0, vy = v ? v.y : 0;
      if (still) return tween(160, function (p) { card.m.x = mix(x0, 0, p); card.m.y = mix(y0, 0, p); card.m.s = mix(s0, 1, p); card.m.r = mix(r0, 0, p); paint(card); }, null, EASE.out);
      return tween(SPRING_MS, function (p, lin) {
        const t = lin * SPRING_MS, end = lin >= 1;
        card.m.x = end ? 0 : springAt(x0, vx, t);
        card.m.y = end ? 0 : springAt(y0, vy, t);
        card.m.s = end ? 1 : 1 + critAt(s0 - 1, 0, t, 22);
        card.m.r = end ? 0 : critAt(r0, 0, t, 18);
        paint(card);
      }, null, EASE.line);
    }
    // The picture swallows the word: one quick squash, a single overshoot, settled in GULP_MS; its light flashes with it.
    // (q squashes it wider and flatter as it shrinks, taller as it overshoots.)
    function gulp(pic) {
      if (still) return;
      const s0 = pic.m.s, l0 = +pic.lit.style.opacity || 0;
      tween(GULP_MS, function (p, lin) {
        let s;
        if (lin < 0.22) s = mix(s0, 0.93, EASE.out(lin / 0.22));
        else if (lin < 0.58) s = mix(0.93, 1.035, EASE.inOut((lin - 0.22) / 0.36));
        else s = mix(1.035, 1, EASE.inOut((lin - 0.58) / 0.42));
        pic.m.s = s; pic.m.q = clamp((1 - s) * 0.7, -0.03, 0.05);
        paint(pic);
        fade(pic.lit, lin < 0.15 ? mix(l0, 1, lin / 0.15) : 1 - sstep(0.15, 1, lin));
      }, function () { pic.m.s = 1; pic.m.q = 0; paint(pic); fade(pic.lit, 0); }, EASE.line);
    }
    // A miss: the picture shakes a little and blushes red for a moment
    function blush(pic) {
      tween(still ? 360 : 420, function (p, lin) {
        const o = lin < 0.15 ? lin / 0.15 : 1 - sstep(0.15, 1, lin);
        fade(pic.red, o); fade(pic.bad, o);
        if (!still) { pic.m.x = 6 * Math.sin(lin * Math.PI * 3) * Math.pow(1 - lin, 1.5); paint(pic); }
      }, function () { pic.m.x = 0; paint(pic); fade(pic.red, 0); fade(pic.bad, 0); }, EASE.line);
    }

    // What the reveal says after a swipe on target k (ok: it was right): { w: the word, cls: its der / die / das colour,
    // m: its meaning, x: a small line more }. The word cards: the word with its article and its meaning; the doors: the
    // word with its article; one or many: the form asked and its English, both forms under it; who and timeline: the
    // phrase and its English ("er trinkt · he drinks", lazygram.js; "trinkt = er · ihr" when the form fits more persons).
    // A miss shows the right answer.
    function revealOf(s, k, ok) {
      const c = s.c, g = c.gram, LG = window.KW_LAZYGRAM, mean = c.w.en || '';
      const split = function (line, x) { const cut = line.indexOf(' · '); return { w: cut > 0 ? line.slice(0, cut) : line, cls: '', m: cut > 0 ? line.slice(cut + 3) : '', x: x || '' }; };
      if (!g) return { w: c.w.text, cls: c.w.cls || '', m: c.check && c.check.right ? c.check.right : mean, x: '' };
      if (g.kind === 'art') {
        const d = (g.doors || DOORS).indexOf(g.art), dc = g.doorCls ? g.doorCls[d] : g.art;
        return { w: g.full, cls: DOORS.indexOf(dc) >= 0 ? 'g-' + dc : '', m: mean, x: '' };
      }
      if (g.kind === 'pl') {
        const art = String(g.one).split(' ')[0];
        return { w: g.isMany ? g.many : g.one, cls: !g.isMany && DOORS.indexOf(art) >= 0 ? 'g-' + art : '', m: g.isMany ? manyEn(mean) : mean, x: g.one + ' → ' + g.many };
      }
      if (LG && g.kind === 'person') {
        const p = ok ? s.ix[k] : g.p, o = c.who ? c.who[p] : (g.who || WHO)[p][0];
        return split(LG.whoLine(g, p, o[1], o[2]), LG.whoAll(g));
      }
      if (LG && g.kind === 'tense') return split(LG.timeLine(g));
      return { w: c.w.text || g.form || '', cls: '', m: mean, x: '' };
    }
    // An English noun's plural, for one or many ("apple" → "apples"); a meaning of more words, or one it cannot be sure
    // of: the meaning with "(many)"
    function manyEn(en) {
      const w = String(en || '').trim();
      if (!w) return '';
      const IRR = { man: 'men', woman: 'women', child: 'children', person: 'people', foot: 'feet', tooth: 'teeth', mouse: 'mice', knife: 'knives',
        wife: 'wives', leaf: 'leaves', fish: 'fish', sheep: 'sheep', life: 'lives', shelf: 'shelves', glasses: 'glasses', trousers: 'trousers', jeans: 'jeans' };
      const m = w.match(/^((?:the|a|an) )?([a-z]+)$/i);
      if (!m) return w + ' (many)';
      const n = m[2], lo = n.toLowerCase();
      if (IRR[lo]) return IRR[lo];
      if (/(s|x|z|ch|sh)$/.test(lo)) return n + 'es';
      if (/[^aeiou]y$/.test(lo)) return n.slice(0, -1) + 'ies';
      return n + 's';
    }
    // The reveal is filled as the choice is made (long words shrink until they fit: read once, before anything moves) ...
    function fillReveal(s, k, ok) {
      const box = s.sayEl, r = revealOf(s, k, ok);
      if (!box || !r.w) return '';
      box.w.textContent = r.w;
      box.w.className = 'lazy-rv-w' + (r.cls ? ' ' + r.cls : '');
      box.mean.textContent = r.m;
      box.x.textContent = r.x;
      box.classList.toggle('ok', !!ok);
      box.w.style.fontSize = '';
      let fs = parseInt(getComputedStyle(box.w).fontSize, 10) || 34;
      while (fs > 18 && box.w.scrollWidth > box.w.clientWidth + 1) { fs -= 2; box.w.style.fontSize = fs + 'px'; }
      const text = r.w + (r.m ? ' · ' + r.m : '') + (r.x ? ' | ' + r.x : '');
      box.said = text;
      note('reveal', at, (ok ? 'right ' : 'miss ') + text);
      return text;
    }
    // ... and glides in where the card was when it is let go (a right one: as the card hits its picture; a miss: as the card
    // comes back): up a little and to full size, transform and opacity only (reduced motion: it only fades in)
    function showReveal(s) {
      const box = s.sayEl;
      if (!box || !box.said || box.shown) return;
      box.shown = true;
      box.m.y = still ? 0 : 14; box.m.s = still ? 1 : 0.94; box.m.o = 0; paint(box);
      tween(still ? 200 : 380, function (p, lin) {
        box.m.y = still ? 0 : 14 * (1 - p); box.m.s = still ? 1 : mix(0.94, 1, p); box.m.o = still ? lin : Math.min(1, lin * 2.2); paint(box);
      }, null, still ? EASE.line : EASE.glide);
    }
    // The player chose target k (0 = the upper one; a 4-way card: 0 1 above, 2 3 below). v: the flick's speed (px/ms).
    function choose(k, v) {
      guideStop();
      if (busy || gone() || !cur || !cur.ts[k]) return;
      busy = true;
      if (cur.snap) { stop(cur.snap); cur.snap = null; }
      const c = cur.c, card = cur.card, s = cur, pic = s.ts[k], g = c.gram;
      const isOk = function (j) { return s.oks ? s.oks.indexOf(j) >= 0 : j === s.ans; };
      // a grammar card: its own item's confidence moves (never the word's); its word said after the answer
      const credit = function (ok) { return g ? host.lazy.gram(g.key, ok) : host.credit(c.w.id, ok); };
      const sayAfter = function (j) {
        if (!g) return;
        if (g.kind === 'art') speak(c.w.id);   // "der Hund"
        else if (g.kind === 'tense') speakText(g.say, true, c.w.id);   // "er hat gespielt"
        else if (g.kind === 'person') { const p = isOk(j) ? s.ix[j] : g.p; speakText((c.who ? c.who[p][1] : PERS[p]) + ' ' + g.form, true, c.w.id); }   // "sie spielen" (the person chosen, when right)
      };
      played++;
      if (played === 1) { guideStop(); try { localStorage.setItem(HAND_KEY, '1'); } catch (e) { /* storage unavailable */ } }
      if (LIMIT) showTime();   // the bar fills with the swipe
      const m0 = { x: card.m.x, y: card.m.y, s: card.m.s, r: card.m.r };
      const a0 = s.ts.map(function (t) { return { s: t.m.s, o: t.m.o, a: +t.aim.style.opacity || 0 }; });
      const dirOf = function (j) { return s.vecs[j].y < 0 ? -1 : 1; };
      const axOf = function (j) { const t = s.vecs[j]; return WIDE && Math.abs(t.x) > Math.abs(t.y) ? 'x' : 'y'; };   // a picture beside the word: the set flows sideways
      const flowTo = function (j) { const ax = axOf(j); flow(ax === 'x' ? (s.vecs[j].x < 0 ? -1 : 1) : dirOf(j), ax); };
      kf = -1; rings(true);   // the choice is made: no focus ring
      if (heard(s.kind)) reveal(s);
      if (s.fake) { const f = s.fake; tween(260, function (p) { f.m.o = 1 - 0.7 * p; paint(f); }, null, EASE.out); }   // the other word steps back
      fillReveal(s, k, isOk(k));   // what is shown after it: the word and its meaning (see showReveal)
      if (isOk(k)) {
        right++; streak++; best = Math.max(best, streak);
        const pts = 10 + 2 * Math.min(streak - 1, 10) + (heard(s.kind) ? EAR_BONUS : 0);   // by ear: a few more
        score += pts;
        const r = credit(true);
        const joined = s.kind === 'check' && !!(r && (r.passed || r.joined));   // a word check passed: the word joins the player's words
        if (s.kind === 'two') setTimeout(function () { if (!gone()) speak(c.w.id); }, 280);   // a two-word card: its word only now, after the right pick
        sayAfter(k);
        // the combo's new number (and its little bump) comes when the motes reach it (burst)
        const said = !!g && (g.kind === 'person' || g.kind === 'tense');   // a who or timeline card: a phrase to read
        // the word and its meaning big where the card was (showReveal, at the impact); the picture's own label stays off.
        s.ts.forEach(function (t, j) { if (j !== k && isOk(j) && t.tag.textContent) t.tag.classList.add('on'); });   // the other right persons (spielt: er and ihr)
        // The card flies on into its picture with the flick's own speed: a critically damped spring (an ease-out that keeps
        // the momentum, never past the picture, no wobble), shrinking and fading as if swallowed. About halfway in it hits:
        // the chime (it climbs with the combo), the picture's one gulp, a soft ring and a few sparks.
        // Reduced motion: the card only fades where it is and the picture glows.
        const to = s.vecs[k], W = 20;
        const ex = m0.x - to.x, ey = m0.y - to.y, rem = Math.max(1, Math.hypot(ex, ey));
        let vx = v ? v.x : 0, vy = v ? v.y : 0;
        const sp = Math.hypot(vx, vy), cap = Math.max(0.6, W * rem / 1000);   // any faster and the spring would carry it past the picture
        if (sp > cap) { vx *= cap / sp; vy *= cap / sp; }
        let hit = false;
        const impact = function () {
          if (hit || gone()) return;
          hit = true;
          host.sfx(joined ? 'joined' : 'right', true, streak - 1);
          burst(s.home.x + to.x, s.home.y + to.y, pts, to.w, s.home.x + card.m.x, s.home.y + card.m.y);
          gulp(pic);
          showReveal(s);
          if (s.fake) { const f = s.fake, f0 = f.m.o; tween(220, function (p) { f.m.o = f0 * (1 - p); paint(f); }, null, EASE.out); }   // the other word goes
          if (joined) { note('joined', at); fireworks(s.home.x, s.home.y); toast(T('In your words now!')); }
          if (joined && r && r.sticker && window.KW_STICKERS && window.KW_STICKERS.fly) window.KW_STICKERS.fly(wrap, r.sticker, s.home.x, s.home.y, { still: still });   // after the fireworks: its sticker to the corner book
        };
        if (still) impact();
        const FLY = still ? 160 : FLY_MS;
        tween(FLY, function (p, lin) {
          const t = lin * FLY;
          if (still) card.m.o = 1 - lin;
          else {
            card.m.x = lin >= 1 ? to.x : to.x + critAt(ex, vx, t, W);
            card.m.y = lin >= 1 ? to.y : to.y + critAt(ey, vy, t, W);
            const got = 1 - Math.hypot(card.m.x - to.x, card.m.y - to.y) / rem;   // how far in (0..1)
            card.m.s = m0.s * mix(1, 0.2, sstep(0.15, 1, got));
            card.m.r = m0.r * clamp(1 - got, 0, 1);
            card.m.o = lin >= 1 ? 0 : 1 - sstep(0.5, 0.96, got);
            if (!hit && (got > 0.7 || lin > 0.6)) impact();
          }
          paint(card);
          s.ts.forEach(function (t, j) {
            if (j === k) { if (!hit) { t.m.s = mix(a0[j].s, 1.06, p); fade(t.lit, Math.max(+t.lit.style.opacity || 0, p)); } t.m.o = mix(a0[j].o, 1, p); fade(t.aim, mix(a0[j].a, 0, p)); fade(t.gold, p); }   // the right one: its green edge
            else if (isOk(j)) { t.m.s = mix(a0[j].s, 1.03, p); t.m.o = mix(a0[j].o, 1, p); fade(t.aim, mix(a0[j].a, 0, p)); fade(t.gold, p); fade(t.lit, 0); }   // right too: it glows
            else { t.m.s = mix(a0[j].s, 0.96, p); t.m.o = mix(a0[j].o, 0.55, p); fade(t.aim, mix(a0[j].a, 0, p)); fade(t.lit, 0); }
            if (j !== k || !hit) paint(t);
          });
        }, function () {
          impact();
          card.m.o = 0; paint(card);
          // the set flows on once the word is (nearly) said: a moment to read the word and its meaning
          wait(30, prebuild);
          afterTalk(joined ? 1900 : said ? READ_PHRASE : READ_OK, function () { flowTo(k); }, !!g);   // a phrase: a moment longer to read it; fireworks: their main burst first
        }, EASE.line);
      } else {
        streak = 0;
        showCombo();
        if (feed && (g || !heard(s.kind))) credit(false);   // the lazy list: a miss takes a little off too (a word by ear: nothing, see EAR_BONUS)
        sayAfter(k);
        if (pic.tag.textContent) pic.tag.classList.add('on', 'bad');   // what the picture chosen is (the right one glows; the reveal names it)
        // The card carries on to the picture's edge, bounces off it and springs back to the middle; the picture shakes a
        // little and blushes red; the right picture glows. Reduced motion: no bounce, only the red and the glow.
        const to = s.vecs[k], ux = to.x / to.len, uy = to.y / to.len;
        const reach = Math.max(0, to.len - Math.min(to.w, to.h || to.w) * 0.5 - 8);   // the card's centre where it meets the picture
        const along = m0.x * ux + m0.y * uy, gap = still ? 0 : Math.max(0, reach - along);
        const px = m0.x + ux * gap, py = m0.y + uy * gap;
        let vx = v ? v.x : 0, vy = v ? v.y : 0;
        const sp = Math.hypot(vx, vy);
        if (sp > 2.5) { vx *= 2.5 / sp; vy *= 2.5 / sp; }
        const vin = Math.max(0.8, Math.min(sp, 2.5));   // its speed as it meets the picture
        const HIT = gap ? clamp(50 + gap * 0.7, 70, 150) : 0;
        const contact = function () {
          if (gone()) return;
          host.sfx('wrong', true);
          blush(pic);
          springHome(card, still ? null : { x: -ux * vin * 0.35, y: -uy * vin * 0.35 });   // bounced back toward the middle
          // ... and as it settles it gives way to the reveal: the right word and its meaning, calmly, where it was
          const fk = s.fake, f0 = fk ? fk.m.o : 0;
          tween(still ? 160 : 280, function (p) { card.m.o = 1 - p; paint(card); if (fk) { fk.m.o = f0 * (1 - p); paint(fk); } }, null, EASE.inOut);
          wait(still ? 0 : 90, function () { if (!gone()) showReveal(s); });
          const no = s.no;
          tween(still ? 160 : 260, function (p) {
            fade(no, p);
            s.ts.forEach(function (t, j) {
              if (isOk(j)) { t.m.s = mix(a0[j].s, 1.06, p); t.m.o = mix(a0[j].o, 1, p); fade(t.gold, p); }
              else if (j === k) { t.m.s = mix(a0[j].s, 0.95, p); t.m.o = mix(a0[j].o, 0.8, p); }
              else { t.m.s = mix(a0[j].s, 0.95, p); t.m.o = mix(a0[j].o, 0.6, p); }
              fade(t.aim, mix(a0[j].a, 0, p)); fade(t.lit, mix(+t.lit.style.opacity || 0, 0, p));
              paint(t);
            });
          }, null, EASE.out);
        };
        if (HIT) tween(HIT, function (p, lin) {
          card.m.x = hermite(m0.x, vx, px, ux * vin, HIT, lin);
          card.m.y = hermite(m0.y, vy, py, uy * vin, HIT, lin);
          card.m.r = m0.r * (1 - lin);
          paint(card);
        }, contact, EASE.line);
        else contact();
        wait(still ? 300 : 700, prebuild);
        afterTalk(READ_MISS, function () { flowTo(s.ans); }, !!g);   // time to read the word, its meaning and see the right side
      }
    }

    function finish() {
      busy = true;
      over = true;   // the keys go to the end screen now
      cur = null;
      if (keyHint) keyHint.style.opacity = '0';
      ticking = false;
      document.removeEventListener('visibilitychange', onVisible);
      const stars = LIMIT ? (right >= COUNT_3 ? 3 : right >= COUNT_2 ? 2 : right >= COUNT_1 ? 1 : 0)
        : right >= STARS_3 ? 3 : right >= STARS_2 ? 2 : right >= STARS_1 ? 1 : 0;
      if (host.tally) host.tally({ score: score, right: right, swipes: played });   // its numbers at once (the end itself waits for the last word to be said)
      wait(250, function () { talk.then(function () { if (!gone()) host.end({ score: score, stars: stars, right: right, swipes: played, run: best }); }); });
    }

    // ---- Drag: the card follows the finger 1:1 (only held back softly past the farthest picture), lifted a little (scale
    // 1.03, a deeper shadow) and tilted by the way it moves; the aimed picture grows and brightens as the card comes near.
    // The finger is read in pointermove, the card drawn once per animation frame. Let go: a flick or a long enough pull
    // chooses, else it springs home.
    // Which picture a pull or flick goes to is judged as it always was (judge: up/down cards by their up/down pull, the
    // sideways pull counted at 0.18), so the card moving freely never changes what is chosen.
    let drag = null;
    const FREE = 190, REACH = 90;   // judging: px of free travel, then a soft stretch of up to REACH more
    function stretch(d, free, reach) {
      const a = Math.abs(d), f = free || FREE, r = reach || REACH;
      if (a <= f) return d;
      return Math.sign(d) * (f + r * (1 - Math.exp(-(a - f) / r)));
    }
    // Two targets left and right of the word (a wide screen): judged by the sideways pull
    function sideways() { return !cur.grid && WIDE && !!cur.vecs && cur.vecs.length === 2 && Math.abs(cur.vecs[0].x) > Math.abs(cur.vecs[0].y); }
    function judge(dx, dy) {   // the finger's offset as the choice sees it
      if (sideways()) return { x: stretch(dx), y: dy * 0.18 };
      if (!cur.grid) return { x: dx * 0.18, y: stretch(dy) };
      const d = Math.hypot(dx, dy);
      if (!d) return { x: 0, y: 0 };
      const k = stretch(d) / d;
      return { x: dx * k, y: dy * k };
    }
    function place(dx, dy) {   // where the card is drawn: under the finger
      const d = Math.hypot(dx, dy);
      if (!d) return { x: 0, y: 0 };
      const k = stretch(d, cur.free, 60) / d;
      return { x: dx * k, y: dy * k };
    }
    // The target the card points at, and how far it is on its way there (0..1)
    function aimAt(x, y) {
      const d = Math.hypot(x, y);
      if (d < 6 || !cur.vecs) return { i: -1, k: 0 };
      let bi = -1, bc = -2;
      cur.vecs.forEach(function (v, i) { const c = (x * v.x + y * v.y) / (d * v.len); if (c > bc) { bc = c; bi = i; } });
      if (bc < 0.55) return { i: -1, k: 0 };
      return { i: bi, k: clamp(d * bc / (cur.vecs[bi].len * 0.55), 0, 1) };
    }
    function dragPaint() {
      const j = judge(drag.dx, drag.dy), p = place(drag.dx, drag.dy), a = aimAt(j.x, j.y), card = cur.card;
      drag.aim = a;
      card.m.x = p.x; card.m.y = p.y; card.m.o = 1;
      // the tilt: a little by how far it is off to the side, a little by its sideways speed (eased, so it never jitters)
      const tilt = clamp(p.x * 0.03 + clamp(drag.vx, -2, 2) * 2.2, -8, 8);
      drag.r += (tilt - drag.r) * 0.35;
      card.m.r = drag.r;
      const k = sstep(0, 1, a.k);
      card.m.s = drag.lift * (1 - k * 0.05);   // lifted; a touch smaller as it nears its picture
      paint(card);
      fade(card.lift, (drag.lift - 1) / 0.03);
      trail(card);
      cur.ts.forEach(function (t, i) {
        const on = i === a.i ? k : 0, off = i === a.i ? 0 : k;
        t.m.s = 1 + on * 0.07 - off * 0.02; t.m.o = 1 - off * 0.3; paint(t);
        if (t.on !== on) { t.on = on; fade(t.aim, on); fade(t.lit, on * 0.8); }   // brighter as the word comes near
      });
    }
    // A fast drag leaves a faint trail behind the card
    let trailAt = 0, trails = 0;
    function trail(card) {
      if (still || !wrap.animate || !cur.home || trails >= 14) return;
      const pts = drag.pts, a = pts[0], b = pts[pts.length - 1], now = clock();
      if (pts.length < 2 || b.t - a.t < 8 || now - trailAt < 28) return;
      if (Math.hypot(b.x - a.x, b.y - a.y) / (b.t - a.t) < 0.45) return;   // only a quick move
      trailAt = now; trails++;
      const d = el('div', 'lazy-fx lazy-trail', wrap);
      const at0 = 'translate3d(' + (cur.home.x + card.m.x).toFixed(1) + 'px,' + (cur.home.y + card.m.y).toFixed(1) + 'px,0) ';
      anim(d, [{ transform: at0 + 'scale(1)', opacity: 0.5 }, { transform: at0 + 'scale(.35)', opacity: 0 }], 420, 'ease-out', function () { d.remove(); trails--; });
    }
    function onDown(e) {
      if (busy || !cur || drag || (e.button !== undefined && e.button > 0)) return;
      if (cur.fake && cur.fake.contains(e.target)) { fakeNo(); return; }   // the other word does not move
      if (cur.snap) { stop(cur.snap); cur.snap = null; }
      guideStop();   // the finger takes the word: the guide stops (back when it is let go, if no swipe)
      const now = clock(), card = cur.card;
      // Grabbing a card that is still springing back starts from where it is (the pictures' places were read as it came in).
      const back = { x: card.m.x, y: card.m.y };
      drag = { x0: e.clientX - back.x, y0: e.clientY - back.y, sx: e.clientX, sy: e.clientY, dx: back.x, dy: back.y, moved: 0, target: e.target,
        pts: [{ t: now, x: e.clientX, y: e.clientY }], id: e.pointerId, vx: 0, r: card.m.r, lift: Math.max(1, card.m.s), dirty: true };
      const me = drag, l0 = drag.lift;
      drag.up = tween(still ? 1 : 140, function (p) { if (drag !== me) return; me.lift = mix(l0, 1.03, p); me.dirty = true; }, null, EASE.out);   // picked up
      try { stage.setPointerCapture(e.pointerId); } catch (err) { /* fine */ }
      if (MOUSE) wrap.classList.add('lazy-dragging');   // no mouse glow while dragging (the aimed one lights up)
      window.addEventListener('pointermove', onMove);
      window.addEventListener('pointerup', onUp);
      window.addEventListener('pointercancel', onUp);
    }
    function onMove(e) {
      if (!drag || busy || (drag.id !== undefined && e.pointerId !== drag.id)) return;
      const now = clock();
      drag.dx = e.clientX - drag.x0; drag.dy = e.clientY - drag.y0;
      drag.moved = Math.max(drag.moved, Math.abs(e.clientY - drag.sy) + Math.abs(e.clientX - drag.sx));
      const pts = drag.pts;
      pts.push({ t: now, x: e.clientX, y: e.clientY });
      while (pts.length > 2 && now - pts[0].t > 100) pts.shift();   // the last 100 ms: the flick's speed
      const a = pts[0], b = pts[pts.length - 1];
      drag.vx = b.t - a.t >= 8 ? (b.x - a.x) / (b.t - a.t) : drag.vx;
      drag.dirty = true;   // drawn on the next frame (only numbers here: nothing is measured or drawn in pointermove)
      kick();
    }
    // The finger's speed at the end (px/ms); a finger that stopped before letting go: none
    function flick(now) {
      const pts = drag.pts, a = pts[0], b = pts[pts.length - 1];
      if (pts.length < 2 || now - b.t > 80 || b.t - a.t < 8) return { x: 0, y: 0 };
      return { x: (b.x - a.x) / (b.t - a.t), y: (b.y - a.y) / (b.t - a.t) };
    }
    function onUp(e) {
      if (drag && e && drag.id !== undefined && e.pointerId !== drag.id) return;
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
      const d = drag;
      if (MOUSE) wrap.classList.remove('lazy-dragging');
      if (!d) return;
      const v = cur ? flick(clock()) : { x: 0, y: 0 };
      if (d.up) stop(d.up);
      if (cur && !busy && d.dirty) dragPaint();   // its very last place, before it flies or springs back
      drag = null;
      if (busy || !cur) return;
      const card = cur.card;
      unlift(card);
      if (d.moved < 10) {   // a tap: on a target chooses it
        for (let i = 0; i < cur.ts.length; i++) if (cur.ts[i].contains(d.target)) return choose(i, null);
        if (!played && cur.card.contains(d.target)) { guideStop(); guide(); return; }   // (the owner) the first word tapped: it shows the swipe
        if ((cur.kind === 'listen' || cur.kind === 'listen4') && cur.card.contains(d.target)) { note('replay', at); speak(cur.c.w.id); }   // the speaker tapped: once more
        if (cur.kind === 'gplear' && cur.card.contains(d.target)) { note('replay', at); speakText(cur.c.gram.text, false, cur.c.w.id); }
      }
      // judged as always: where the flick would carry it; that target, if the pull was long enough or the flick quick enough
      const j = judge(d.dx, d.dy), jv = judge(v.x, v.y), dist = Math.hypot(j.x, j.y), sp = Math.hypot(jv.x, jv.y);
      const a = aimAt(j.x + jv.x * 110, j.y + jv.y * 110);
      if (a.i >= 0 && e && e.type !== 'pointercancel' && (dist > 70 || (sp > 0.5 && dist > 20))) return choose(a.i, v);   // the card flies on at the finger's own speed
      // Too short: the card springs home.
      cur.snap = springHome(card, v);
      if (!played && !guided.t) guided.t = setTimeout(guide, GUIDE_IDLE);
      picsRest(still ? 160 : 300);
      cur.ts.forEach(function (t) { t.on = 0; });
    }
    // ---- The keys (a PC): an arrow sends the word to the target that way (the same glide as a swipe); Tab moves a focus ring
    // over the targets and Enter chooses it; a two-word card: Tab picks one of its two words, the arrows send that one.
    // Space says the word again. (Esc closes the game: the host.) ----
    const ARROWS = { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right' };
    // The focus ring on the target kf, or on the chosen word of a two-word card (once keys are used, or on a wide screen); off: none
    function rings(off) {
      if (!cur) return;
      cur.ts.forEach(function (t, j) { t.kf.classList.toggle('on', !off && j === kf); });
      if (cur.chips) cur.chips.forEach(function (ch, j) {
        const on = !off && j === kc && (kb || WIDE);
        if (on && !ch.kr) ch.kr = el('div', 'lazy-kring', ch);
        if (ch.kr) ch.kr.classList.toggle('on', on);
      });
    }
    // The word sent to target j by a key: the glide of a swipe, with a little speed toward it
    function keyTo(j) {
      const t = cur.vecs && cur.vecs[j];
      const v = t ? { x: t.x / t.len * 1.1, y: t.y / t.len * 1.1 } : null;
      note('key', at, j);
      choose(j, v);
    }
    // Space: the word once more, as the card said it (a two-word card, the doors, the timeline and the persons say theirs only after the answer)
    function replay() {
      const k = cur.kind;
      if (k === 'two' || k === 'gart' || k === 'gtense' || k === 'gperson') return;
      note('replay', at);
      if (k === 'gpl' || k === 'gplear') speakText(cur.c.gram.text, false, cur.c.w.id); else speak(cur.c.w.id);
    }
    function onKey(e) {
      if (gone() || over) return;
      const key = e.key, dir = ARROWS[key];
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (!dir && key !== 'Tab' && key !== 'Enter' && key !== ' ' && !/^[1-6]$/.test(key)) return;
      e.preventDefault();   // the page never scrolls and Tab never leaves the game
      kb = true;
      if (!cur || busy || (e.repeat && key !== 'Tab')) return;
      const n = cur.ts.length;
      if (cur.chips) {   // a two-word card: Tab switches the word; the other word, sent or chosen: it shakes, as when touched
        const mine = cur.chips[kc];
        if (key === 'Tab') { kc = 1 - kc; rings(); return; }
        if (!(mine.kr && mine.kr.classList.contains('on'))) { rings(); return; }   // its ring not seen yet: first shown, nothing sent
        if (key === ' ') return;
        if ((dir || key === 'Enter') && mine === cur.fake) { rings(); fakeNo(); return; }
        if (dir) { const j = pickDir(cur.vecs, dir, -1); if (j >= 0) keyTo(j); else rings(); }
        else if (/^[1-6]$/.test(key) && +key <= n) keyTo(+key - 1);
        else rings();
        return;
      }
      if (key === 'Tab') {
        const order = cur.order || (cur.order = tabOrder(cur.vecs || [], cur.el.classList.contains('lazy-round')));
        const at0 = order.indexOf(kf);
        kf = order[e.shiftKey ? (at0 <= 0 ? order.length - 1 : at0 - 1) : (at0 + 1) % order.length];
        rings();
      } else if (key === 'Enter') { if (kf >= 0) keyTo(kf); }
      else if (key === ' ') replay();
      else if (dir) { const j = pickDir(cur.vecs, dir, kf); if (j >= 0) keyTo(j); }
      else if (+key <= n) keyTo(+key - 1);
    }
    stage.addEventListener('pointerdown', onDown);
    // in the app the game's box keeps keys to itself (they never reach window): listen there too, once
    keyBox = root.parentNode && root.parentNode !== document.body ? root.parentNode : window;
    keyBox.addEventListener('keydown', onKey);
    if (window.lazyTest) {
      window.lazyGame = {
        choose: function (up) {   // 2 targets: up / down; more: true = the right one, false = a wrong one
          if (!cur) return;
          if (cur.ts.length === 2) { choose(up ? 0 : 1); return; }
          let k = cur.ans;
          if (!up) for (k = 0; k < cur.ts.length; k++) if ((cur.oks || [cur.ans]).indexOf(k) < 0) break;
          choose(k);
        },
        pick: function (k) { choose(k); },
        times: function () { return tlog; },
        fake: function () { if (cur && cur.fake && !busy) fakeNo(); return !!(cur && cur.fake); },
        state: function () {
          return { word: cur ? cur.card.querySelector('.lazy-word').textContent : '', id: cur ? cur.c.w.id : '', kind: cur ? cur.kind : '', ans: cur ? cur.ans : -1, gram: cur && cur.c.gram ? cur.c.gram : null, oks: cur && cur.oks ? cur.oks : null, ix: cur && cur.ix ? cur.ix : null, phrase: cur && cur.sayEl && cur.sayEl.said && (cur.kind === 'gperson' || cur.kind === 'gtense') ? cur.sayEl.said : '', reveal: cur && cur.sayEl ? cur.sayEl.said || '' : '', n: cur ? cur.ts.length : 0, check: cur && cur.c.check ? cur.c.check : null, spell: !!(cur && cur.spell),
            two: cur && cur.spell ? cur.c.w.decoy : null, fake: cur && cur.fake, streak: streak, at: at, busy: busy, up: cur ? (cur.ts.length === 2 ? cur.ans === 0 : true) : null,
            card: cur && cur.card, kf: kf, kc: kc, wide: WIDE, vecs: cur && cur.vecs ? cur.vecs : null, chips: cur && cur.chips ? cur.chips.map(function (x) { return x === cur.fake ? 'fake' : 'word'; }) : null, left: left, ticking: ticking, timeUp: timeUp, right: right, played: played, score: score,
            ears: ears ? { n: ears.n, heard: ears.heard } : null, alike: !!(cur && cur.c.alike), conf: cur && cur.c.w ? cur.c.w.conf : null };
        }
      };
    }

    // The first card rises softly into place (live from its first frame, as every card after it).
    showCombo();
    at = 0;
    showTime();
    if (cardAt(0)) { note('show', 0, kindOf(cardAt(0), 0)); sayCard(cardAt(0), kindOf(cardAt(0), 0), 0); }   // the first word at once
    ready(0, 500).then(function () {
      if (gone()) return;
      if (!cardAt(0)) { finish(); return; }
      const first = cur = makeSet(0, kindOf(cardAt(0), 0)), UP = still ? 0 : 34;
      first.el.classList.add('live');
      greet(first);
      tween(still ? 200 : RISE_MS + 60, function (p, lin) {
        first.el.m.y = UP * (1 - p); first.el.m.o = Math.min(1, lin * 1.6); paint(first.el);
      }, landed, still ? EASE.out : EASE.rise);
      settle();
    });
  }

  (window.KW_GAMES = window.KW_GAMES || {}).lazy = { name: T('Speed Dating'), icon: '💘', start: start, kindOf: kindOf, heard: heard, duoOf: duoOf, trioOf: trioOf, EAR_BONUS: EAR_BONUS, pickDir: pickDir, tabOrder: tabOrder, TWO_AT: TWO_AT, FOUR_AT: FOUR_AT, DOORS: DOORS, PERS: PERS };
})();
