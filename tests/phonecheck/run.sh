#!/bin/bash
# usage: run.sh [budget-ms] [screenshot.png]
# Runs the game headless in Edge with seed.js (localStorage setup) and driver.js (the test script; it writes its log into <pre id=OUT>) and prints that log.
# W: the work folder (game files are copied there; serve it with python -m http.server PORT when using phone.html). R: the game (default: this repo).
H=$(cd "$(dirname "$0")" && pwd); R=${R:-$(cd "$H/../.." && pwd)}; W=${W:-${TMPDIR:-/tmp}/kw-phonecheck}
mkdir -p "$W"; cd "$W" || exit 1; cp "$H/phone.html" "$H/layout.js" .; [ -f seed.js ] || : > seed.js; [ -f driver.js ] || cat "$H/layout.js" "$H/driver_layout.js" > driver.js
cp "$R"/*.js "$R"/*.css .; rm -rf games; cp -r "$R/games" .   # the game files (all of them: words, courses, app, the arcade games)
if [ -z "$KEEP_PICS" ] || [ ! -d pics ]; then rm -rf pics; cp -r "$R/pics" .; fi   # the picture cards' pictures
cp "$R/index.html" index.html; [ -n "$COARSE" ] && sed -i "s/  const COARSE = !!(window.matchMedia.*/  const COARSE = true;/" app.js ; if [ -n "$WRAP" ]; then for f in app.js course.js es-words.js es-groups.js; do { echo "try{"; cat $f; echo "}catch(e){(window.ERRS=window.ERRS||[]).push(\"$f \"+e.message+\" \"+String(e.stack).slice(0,300))}"; } > _t.js; mv _t.js $f; done; fi
sed -i 's#\(<script src="[a-z0-9-]*\.js\)?v=[0-9]*"#\1"#g' index.html
sed -i 's#<script src="words.js"></script>#<script src="pre.js"></script><script src="words.js"></script>#; s#<script src="engine.js"></script>#<script src="engine.js"></script><script src="seed.js"></script>#; s#</body>#<script src="driver.js"></script></body>#' index.html
[ -n "$NOANIM" ] && sed -i 's#</head>#<style>*{transition:none!important;animation:none!important}</style></head>#' index.html
P="$W/profile$RANDOM$RANDOM"
EDGE="/c/Program Files (x86)/Microsoft/Edge/Application/msedge.exe"
if [ -n "$2" ]; then
  "$EDGE" --headless --disable-gpu --user-data-dir="$(cygpath -w $P)" --window-size=${WIN:-900,1100} --screenshot="$(cygpath -w $2)" --blink-settings=preferredColorScheme=0 --virtual-time-budget=${1:-30000} "${URL:-file:///$(cygpath -m $W/index.html)}${QS}" >/dev/null 2>&1
else
  "$EDGE" --headless --disable-gpu --user-data-dir="$(cygpath -w $P)" --window-size=${WIN:-900,1100} --dump-dom --blink-settings=preferredColorScheme=0 --virtual-time-budget=${1:-60000} "${URL:-file:///$(cygpath -m $W/index.html)}${QS}" > dump.html 2>/dev/null
  PYTHONIOENCODING=utf-8 python -c "
import re,io,html
s=io.open('dump.html',encoding='utf-8').read()
m=re.search(r'<pre id=\"OUT\"[^>]*>(.*?)</pre>',s,re.S); print(html.unescape(m.group(1)) if m else 'NO OUT '+str(len(s)))"
fi
rm -rf "$P"
