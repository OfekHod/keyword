// ==== after the story: into the game (the owner: "it's equivalent to pressing on a flag"). Shared by every story (tools/listen/<id>/build.js
// puts it in, after plane.js). Someone with a game in this language comes back to it, as it was. For anyone else it is the start: the landing,
// on this very tap (a phone lets a page speak only after a tap on it, and a page opened anew has had none), so the game's page is read
// beforehand and written in here, at its own address. Anything amiss: the game's link (?l=de), as a flag's.
const PLAY = (() => {
  const b = document.querySelector('#play'), c = b.dataset.course, link = '../../?l=' + c; let html = '';
  const STORE = {'de': 'keyword.v1', 'he': 'keyword.he.v1', 'es': 'keyword.es.v1'};   // (course.js COURSES)
  const saved = () => { try { return !!localStorage.getItem(STORE[c]); } catch (e) { return true; } };
  b.addEventListener('click', e => {
    e.preventDefault(); e.stopPropagation();
    if (saved() || !html || !/^http/.test(location.protocol)) { location.href = link; return; }
    window.KW_TAPPED = true; window.KW_TALE_OFF = true;   // (index.html: a newer version does not open the page again under the tap)
    try { window.KW_PLANE_ON(); } catch (x) { /* the landing's own sounds */ }
    history.replaceState(null, '', link); document.open(); document.write(html); document.close(); window.addEventListener('popstate', () => location.reload());
  });
  return { ready() { if (html || saved()) return; try { window.KW_PLANE_ON.ready(); } catch (e) { /* made at the tap */ } fetch('../../index.html').then(r => r.ok ? r.text() : '').then(t => { html = /<\/html>\s*$/.test(t) ? t : ''; }).catch(() => { /* the link */ }); } };
})();
