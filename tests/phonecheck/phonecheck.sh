#!/bin/bash
# usage: [SIZES="390,664 ..."] [LVS="0 1 2 t"] [CS="es de"] [BUDGET=ms] [PORT=8799] [W=work folder] phonecheck.sh
# Serve the work folder first: cd $W && python -m http.server $PORT (never port 8765).
# The game's screens at real phone sizes (in a frame of that size): prints every element out of its card or off the screen,
# and anything visible that does not belong to the card's stage (layout.js, KW_STAGES).
# p: the A1 warm-up, then picture cards (kwPicGo), each checked at its start, with a right and a wrong chip tapped, and done. SHOT=name: stops there (mid-card) for a screenshot.
# s: the same as p with the single-word pictures (kwSingleGo): a wrong chip tapped, checked, then the right one (SHOT=concept stops with both shown).
# Levels: q questions (a round as the ladder brings it, then each form), 0 beginner (steps 1-4: words, sentences, listening, reply), 1 A1 warm-up, 2 A2 warm-up, t a tense round (chooser, who says it, which tense, writing), m the matching boards of the biggest word groups, o sentence ordering cards.
# Every drag board is also checked to hold still (MOVED lines) from before its first drop to after its last. German plays in its class mode.
H=$(cd "$(dirname "$0")" && pwd); export W=${W:-${TMPDIR:-/tmp}/kw-phonecheck}; mkdir -p "$W"
cat "$H/layout.js" "$H/driver_layout.js" > "$W/driver.js"
for c in ${CS:-es de}; do for size in ${SIZES:-320,568 360,640 375,667 390,664 430,800}; do for lv in ${LVS:-0 1 2 t m o}; do
  printf "localStorage.clear();localStorage.setItem('keyword.course','$c');localStorage.setItem('keyword.reset','9');window.KW_RIDES_AUTO=window.KW_RIDES_AUTO||true;" > "$W/seed.js"
  w=${size%,*}; h=${size#*,}
  echo "== $c ${w}x${h} level $lv"
  URL=http://localhost:${PORT:-8799}/phone.html QS="?w=$w&h=$h&q=phone%3D1%26lv%3D$lv" WIN=900,1000 COARSE=1 NOANIM=1 timeout 500 "$H/run.sh" ${BUDGET:-300000} | grep -v "^ok \|^  \|^SCREEN\|first \|→"
done; done; done
