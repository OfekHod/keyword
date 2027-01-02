// KeyWord: a player's progress kept safe (the owner, 2027: a German game of 540 words was suddenly at 36).
// 1. A second copy, in another storage of the phone (IndexedDB), of each language's save and all that belongs to it: made while
//    playing (KW_KEEP.soon, app.js saveNow). A save that is gone, empty or cannot be read comes back from it by itself when the page opens, unless it was
//    erased on purpose (kwOver.<course>: when; Start over, KW_FRESH, KW_MAJOR). A much smaller save never takes the place of a big copy: the big one
//    moves aside ("old") and can be brought back from the menu.
// 2. A backup the player keeps: all languages as one code (KW1: pressed together, KW0: as it is), saved as a file, copied, and brought back on any phone.
// Read before course.js, so it is there on the language question too. Its logic runs in Node (test.js).
(function (root) {
  'use strict';
  const C = ['de', 'he', 'es', 'en', 'eh'], STORE = { de: 'keyword.v1' }; C.forEach(function (c) { STORE[c] = STORE[c] || 'keyword.' + c + '.v1'; });
  // the keys of one language: its save and what stands beside it (the same rule as index.html's KW_OWNKEY)
  const mine = root.KW_OWNKEY || function (c, k) { return k === 'keyword.' + c + '.v1' || c === 'de' && k === 'keyword.v1' || new RegExp('^(keyword|kw)\\.(.+\\.)?' + c + '(\\.|$)').test(k); };
  const SKIP = /^keyword\.(tab|active)\./;   // (marks of this very page)
  // what a save holds: words (anything learned at all), met and friends as the bar counts them (app.js renderStats). null: cannot be read
  function count(raw) {
    let d; try { d = JSON.parse(raw); } catch (e) { return null; }
    const S = d && d.lad; if (!S || typeof S.words !== 'object' || !S.words) return null;
    const on = Object.keys(S.words).filter(function (id) { const w = S.words[id]; return w && (w.from !== 'known' || w.seen); }), it = S.items || {}, step = function (k) { return it[k] ? +it[k].step || 0 : -1; }, also = {};
    Object.keys(S.bank || S.lag || {}).filter(function (id) { return !S.bank || S.bank[id] && S.bank[id].n > 0; }).concat(S.wanted || [], Object.keys(S.held || {})).forEach(function (id) { if (!S.words[id]) also[id] = 1; });
    const fr = on.filter(function (id) { const a = step(id + '|d2e'), b = step(id + '|e2d'); return S.words[id].from !== 'known' && a >= 5 && (b < 0 || b >= 5); }).length;
    return { n: on.length, met: on.length + Object.keys(also).length, fr: fr };
  }
  function keysOf(LS) { const k = []; for (let i = 0; i < LS.length; i++) k.push(LS.key(i)); return k; }
  // one language as it is now: { at, n, met, fr, k: { key: text } }; null: nothing learned, or not readable
  function take(LS, c, now) {
    const n = count(LS.getItem(STORE[c])); if (!n || !n.n) return null;
    const o = { at: now, n: n.n, met: n.met, fr: n.fr, k: {} }; keysOf(LS).forEach(function (k) { if (mine(c, k) && !SKIP.test(k)) o.k[k] = LS.getItem(k); }); return o;
  }
  // a kept one written back, in the place of what is there. All or nothing: no room (an error) puts back what was
  function write(LS, c, o, mark) {
    const was = {}; keysOf(LS).forEach(function (k) { if (mine(c, k)) was[k] = LS.getItem(k); });
    const clear = function () { keysOf(LS).forEach(function (k) { if (mine(c, k)) LS.removeItem(k); }); };
    try { clear(); Object.keys(o.k).forEach(function (k) { if (mine(c, k) && !SKIP.test(k)) LS.setItem(k, String(o.k[k])); }); LS.removeItem('kwOver.' + c); LS.setItem('keyword.tab.' + c, mark); return true; }   // (a new mark: a page still open writes nothing over it, tabs.js)
    catch (e) { clear(); Object.keys(was).forEach(function (k) { try { LS.setItem(k, was[k]); } catch (x) { /* it fitted before */ } }); return false; }
  }
  // the copy beside a new save: 'put' (it takes its place), 'aside' (the copy is much bigger: first moved to "old")
  function step(copy, n) { return copy && copy.n >= 20 && n.n < copy.n * .6 ? 'aside' : 'put'; }
  // the page opens: does the copy come back? raw: the save there; over: when it was erased on purpose
  function back(raw, copy, over) { const n = raw === null ? null : count(raw); return !!copy && copy.n > 0 && !(over >= copy.at) && !(n && n.n > 0); }
  const LOGIC = { C: C, STORE: STORE, mine: mine, count: count, take: take, write: write, step: step, back: back };

  // ---- the code: 'KW1:' and the base64 of the pressed JSON { v, at, c: the language on, of: { course: take() } }
  const b64 = function (u) { let s = ''; for (let i = 0; i < u.length; i += 8192) s += String.fromCharCode.apply(null, u.subarray(i, i + 8192)); return btoa(s); };
  const un64 = function (s) { const b = atob(s), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return u; };
  const press = function (u, S) { return new Response(new Blob([u]).stream().pipeThrough(new S('deflate'))).arrayBuffer().then(function (b) { return new Uint8Array(b); }); };
  function pack(LS, now) {
    const of = {}; C.forEach(function (c) { const o = take(LS, c, now); if (o) of[c] = o; });
    const u = new TextEncoder().encode(JSON.stringify({ v: 1, at: now, c: LS.getItem('keyword.course') || '', of: of }));
    return typeof CompressionStream === 'undefined' ? Promise.resolve('KW0:' + b64(u)) : press(u, CompressionStream).then(function (z) { return 'KW1:' + b64(z); });
  }
  // the code read: its languages, each counted anew from its save; an error: no backup, or only a part of one
  function unpack(text) {
    return Promise.resolve().then(function () {
      const m = /KW([01]):([A-Za-z0-9+/=]+)/.exec(String(text).replace(/\s+/g, '')); if (!m) throw Error('no code');
      const u = un64(m[2]); return m[1] === '0' ? u : press(u, DecompressionStream);
    }).then(function (u) {
      const d = JSON.parse(new TextDecoder().decode(u)), of = {};
      C.forEach(function (c) { const o = d.of && d.of[c], n = o && o.k && count(o.k[STORE[c]]); if (n && n.n) of[c] = { at: +o.at || 0, n: n.n, met: n.met, fr: n.fr, k: o.k }; });
      if (!Object.keys(of).length) throw Error('nothing in it'); return { at: +d.at || 0, c: of[d.c] ? d.c : Object.keys(of)[0], of: of };
    });
  }
  LOGIC.pack = pack; LOGIC.unpack = unpack;
  if (typeof module !== 'undefined' && module.exports) { module.exports = LOGIC; return; }

  // ---- the second copy
  let LS; try { LS = root.localStorage; LS.getItem('x'); } catch (e) { return; }
  const db = new Promise(function (ok, no) { try { const r = indexedDB.open('kwKeep', 1); r.onupgradeneeded = function () { r.result.createObjectStore('c'); }; r.onsuccess = function () { ok(r.result); }; r.onerror = no; } catch (e) { no(e); } });
  db.catch(function () { /* a private window: no second copy */ });
  const get = function (k) { return db.then(function (d) { return new Promise(function (ok, no) { const r = d.transaction('c').objectStore('c').get(k); r.onsuccess = function () { ok(r.result || null); }; r.onerror = no; }); }); };
  const set = function (o) { return db.then(function (d) { return new Promise(function (ok, no) { const t = d.transaction('c', 'readwrite'), s = t.objectStore('c'); Object.keys(o).forEach(function (k) { if (o[k]) s.put(o[k], k); else s.delete(k); }); t.oncomplete = ok; t.onerror = t.onabort = no; }); }); };
  const now = function () { return Date.now(); }, mark = function () { return 'kept' + now().toString(36); };
  let busy = false, due = null, asked = false, stopped = false;
  function put(c) {
    if (busy || stopped || !STORE[c]) return Promise.resolve(); const o = take(LS, c, now()); if (!o) return Promise.resolve(); busy = true;
    return get(c).then(function (was) { const s = {}; if (step(was, o) === 'aside') s[c + ':old'] = was; s[c] = o; return set(s); }).then(function () {
      busy = false; if (!asked) { asked = true; try { if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(function () { /* as the phone likes */ }); } catch (e) { /* none */ } }   // (please do not clear it away)
    }, function () { busy = false; });
  }
  const cur = function () { return (root.KW_COURSE && !root.KW_COURSE.pending && root.KW_COURSE.id) || LS.getItem('keyword.course') || ''; };
  function soon() { if (!due) due = setTimeout(function () { due = null; put(cur()); }, 15000); }
  document.addEventListener('visibilitychange', function () { if (document.hidden && due) { clearTimeout(due); due = null; put(cur()); } });
  // the page opens: the copies erased on purpose go aside; a save that is gone comes back, and the page opens again on it
  const on = LS.getItem('keyword.course') || '', seen = {}; C.forEach(function (c) { seen[c] = LS.getItem(STORE[c]); });   // (as it was before the game wrote anything)
  Promise.all(C.map(function (c) { return get(c).then(function (o) { return [c, o]; }); })).then(function (all) {
    const aside = {}, home = [];
    all.forEach(function (x) { const c = x[0], o = x[1], over = +LS.getItem('kwOver.' + c) || 0; if (!o) return; if (over >= o.at) { aside[c + ':old'] = o; aside[c] = null; } else if (back(seen[c], o, over)) home.push([c, o]); });
    if (Object.keys(aside).length) set(aside).catch(function () { /* next time */ });
    if (!home.length || sessionStorage.getItem('kwKept')) return;   // (once a visit: never round and round)
    sessionStorage.setItem('kwKept', '1'); const ok = home.filter(function (x) { return write(LS, x[0], x[1], mark()); }); if (!ok.length) return;
    if (!on) { ok.sort(function (a, b) { return b[1].at - a[1].at; }); LS.setItem('keyword.course', ok[0][0]); LS.setItem('keyword.reset', String(root.KW_RESET || 9)); }
    if (!on || ok.some(function (x) { return x[0] === on; })) { stopped = true; location.reload(); }
  }).catch(function () { /* no second copy to be had */ });

  // ---- the page "Your progress" (the menu; the language question's "I have a backup")
  const T = function (s, v) { return root.KW_T ? root.KW_T(s, v) : v ? String(s).replace(/\{(\w+)\}/g, function (m, k) { return k in v ? v[k] : m; }) : s; };
  const NAME = { de: 'German', he: 'Hebrew', es: 'Spanish', en: 'English', eh: 'English' };
  let box = null;
  const css = '.kk{position:fixed;inset:0;z-index:2000;display:flex;align-items:flex-end;justify-content:center;background:#05070dcc;animation:kkIn .25s ease-out;font-family:inherit}' +
    '.kk>div{box-sizing:border-box;width:100%;max-width:440px;max-height:92dvh;overflow-y:auto;background:#151925;color:#eef0f6;border-radius:22px 22px 0 0;padding:22px 20px calc(20px + env(safe-area-inset-bottom));display:grid;gap:10px;animation:kkUp .32s cubic-bezier(.2,.9,.3,1)}' +
    '@media(min-width:600px){.kk{align-items:center}.kk>div{border-radius:22px}}' +
    '.kk h2{margin:0 0 4px;font-size:22px;font-weight:800}.kk p{margin:0;color:#a0a5b8;font-size:15px;line-height:1.45}' +
    '.kk .r{display:flex;align-items:center;gap:10px;background:#1d2231;border-radius:12px;padding:12px 14px;font-size:16px}.kk .r b{flex:1;font-weight:700}.kk .r span{color:#a0a5b8;font-size:14px;white-space:nowrap}.kk .r i{display:inline-block;width:8px;height:8px;border-radius:2px;margin-inline:0 5px;background:#9775fa}.kk .r i.f{background:#ffb020;margin-inline-start:8px}' +
    '.kk button{font:inherit;font-size:17px;font-weight:650;color:#eef0f6;background:#262c3e;border:0;border-radius:14px;padding:14px;cursor:pointer;transition:transform .12s,opacity .2s}.kk button:active{transform:scale(.98)}.kk button.go{background:#3b5bdb;color:#fff}.kk button.x{background:none;color:#a0a5b8}.kk button:disabled{opacity:.4}' +
    '.kk textarea{box-sizing:border-box;width:100%;height:96px;resize:none;font:14px/1.4 ui-monospace,Menlo,monospace;font-size:16px;color:#eef0f6;background:#0d1019;border:1px solid #2c3348;border-radius:12px;padding:12px}' +
    '@keyframes kkIn{from{opacity:0}}@keyframes kkUp{from{transform:translateY(40px);opacity:0}}@media(prefers-reduced-motion:reduce){.kk,.kk>div{animation:none}}';
  const el = function (t, cls, text) { const e = document.createElement(t); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; };
  const btn = function (text, fn, cls) { const b = el('button', cls, text); b.type = 'button'; b.addEventListener('click', fn); return b; };
  const day = function (t) { try { return new Date(t).toLocaleDateString(root.KW_UI_LANG || 'en', { day: 'numeric', month: 'short' }); } catch (e) { return ''; } };
  function row(c, o, t) { const r = el('div', 'r'), n = el('span'); r.appendChild(el('b', '', T(NAME[c]) + (t ? ' · ' + day(t) : ''))); n.appendChild(el('i')); n.appendChild(document.createTextNode(T('{n} met', { n: o.met }))); n.appendChild(el('i', 'f')); n.appendChild(document.createTextNode(T('{n} friends', { n: o.fr }))); r.appendChild(n); return r; }
  function shut() { if (box) box.remove(); box = null; }
  function sheet() {
    if (!document.getElementById('kkCss')) { const s = el('style'); s.id = 'kkCss'; s.textContent = css; document.head.appendChild(s); }
    shut(); box = el('div', 'kk'); box.setAttribute('role', 'dialog'); box.dir = document.documentElement.dir || (root.KW_UI_LANG === 'he' ? 'rtl' : 'ltr'); const d = box.appendChild(el('div'));
    ['pointerdown', 'pointerup', 'touchstart', 'touchmove', 'touchend', 'keydown', 'click'].forEach(function (t) { box.addEventListener(t, function (e) { e.stopPropagation(); if (t === 'click' && e.target === box) shut(); }); });
    document.body.appendChild(box); return d;
  }
  // brought back: what is there now goes aside first, then the page opens on it
  function bring(of, c) {
    const s = {}; stopped = true; if (root.KW_SAVE_NOW) root.KW_SAVE_NOW();
    Object.keys(of).forEach(function (x) { const o = take(LS, x, now()); if (o) s[x + ':old'] = o; s[x] = Object.assign({}, of[x], { at: now() }); });
    const go = function () { const bad = Object.keys(of).filter(function (x) { return !write(LS, x, of[x], mark()); }); if (bad.length) { stopped = false; return false; }
      try { Object.keys(sessionStorage).forEach(function (k) { if (/^keyword\.card\./.test(k)) sessionStorage.removeItem(k); }); } catch (e) { /* none */ }
      if (c) { LS.setItem('keyword.course', c); LS.setItem('keyword.reset', String(root.KW_RESET || 9)); } location.reload(); return true; };
    return set(s).then(go, go);
  }
  function open() {
    if (root.KW_SAVE_NOW) root.KW_SAVE_NOW();
    const d = sheet(), have = C.map(function (c) { return [c, take(LS, c, now())]; }).filter(function (x) { return x[1]; });
    d.appendChild(el('h2', '', T('Your progress'))); have.forEach(function (x) { d.appendChild(row(x[0], x[1])); });
    let code = ''; if (have.length) {
      const save = btn(T('Save a backup'), function () {
        const name = 'keyword-' + new Date().toISOString().slice(0, 10) + '.txt', f = new File([code], name, { type: 'text/plain' });
        if (navigator.canShare && navigator.canShare({ files: [f] })) { navigator.share({ files: [f] }).catch(function () { /* closed again */ }); return; }
        const a = el('a'); a.href = URL.createObjectURL(f); a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 60000);
      }, 'go'), copy = btn(T('Copy it as a code'), function () {
        const done = function () { copy.textContent = T('Copied ✓'); setTimeout(function () { copy.textContent = T('Copy it as a code'); }, 2500); };
        navigator.clipboard.writeText(code).then(done, function () { const t = el('textarea'); t.value = code; box.appendChild(t); t.select(); if (document.execCommand('copy')) done(); t.remove(); });
      });
      save.disabled = copy.disabled = true; pack(LS, now()).then(function (t) { code = t; save.disabled = copy.disabled = false; });   // (ready before the tap: a phone shares only right on it)
      d.appendChild(save); d.appendChild(copy);
    }
    d.appendChild(btn(T('Bring back a backup'), fromCode));
    Promise.all(C.map(function (c) { return get(c + ':old').then(function (o) { return [c, o]; }); })).then(function (all) {
      all.filter(function (x) { return x[1]; }).forEach(function (x) { const r = row(x[0], x[1], x[1].at), b = btn(T('Bring it back'), function () { const of = {}; of[x[0]] = x[1]; b.disabled = true; bring(of, x[0]); }); d.insertBefore(el('p', '', T('An earlier copy, kept on this phone:')), close); d.insertBefore(r, close); d.insertBefore(b, close); });
    }).catch(function () { /* none */ });
    const close = d.appendChild(btn(T('Close'), shut, 'x'));
  }
  function fromCode() {
    const d = sheet(); d.appendChild(el('h2', '', T('Bring back a backup')));
    const t = d.appendChild(el('textarea')), f = el('input'), list = el('div'), say = el('p'); t.placeholder = T('Paste the code here'); t.spellcheck = false; t.setAttribute('autocapitalize', 'off'); t.dir = 'ltr';
    f.type = 'file'; f.accept = '.txt,text/plain'; f.hidden = true; list.style.cssText = 'display:grid;gap:8px';
    const pick = btn(T('Choose the file'), function () { f.click(); }), go = btn(T('Bring it back'), function () { if (got) { go.disabled = true; bring(got.of, got.c).then(function (ok) { if (!ok) { say.textContent = T('There is no room for it on this phone.'); go.disabled = false; } }); } }, 'go');
    let got = null; go.disabled = true;
    const read = function (s) { got = null; go.disabled = true; list.textContent = ''; say.textContent = ''; if (!s.trim()) return; unpack(s).then(function (x) { if (s !== t.value) return; got = x; Object.keys(x.of).forEach(function (c) { list.appendChild(row(c, x.of[c], x.at)); }); say.textContent = T('It takes the place of what is here now.'); go.disabled = false; }, function () { if (s === t.value) say.textContent = T('This code is not whole. Copy all of it, from KW to its end.'); }); };
    t.addEventListener('input', function () { read(t.value); }); f.addEventListener('change', function () { const x = f.files[0]; if (x) x.text().then(function (s) { t.value = s; read(s); }); });
    [pick, f, list, say, go, btn(T('Close'), shut, 'x')].forEach(function (x) { d.appendChild(x); });
  }
  root.KW_KEEP = { soon: soon, put: put, open: open, fromCode: fromCode, get: get, set: set, LOGIC: LOGIC };
})(typeof self !== 'undefined' ? self : this);
