#!/bin/bash
# The quick phone check (a few minutes): each course in parallel, one phone size, the A1 warm-up level, a short budget.
# usage: QUICK_DIR=<scratch dir> [CS="de he eh"] [SIZE=390,664] [LVS="1"] [BUDGET=30000] [PORT0=8830] quick.sh
# Prints the "== " lines and any problem (LAYOUT/MOVED/NO OUT/ERR); ends with "quick: N runs, M problems".
# The full check (every level, more sizes): phonecheck.sh.
H=$(cd "$(dirname "$0")" && pwd); D=${QUICK_DIR:?set QUICK_DIR}; P=${PORT0:-8830}; pids=""; srv=""
for c in ${CS:-de he eh}; do
  P=$((P+1)); W="$D/q_$c"; mkdir -p "$W"
  (cd "$W" && exec python -m http.server $P >/dev/null 2>&1) & srv="$srv $!"
  ( sleep 1; W=$W PORT=$P CS=$c SIZES="${SIZE:-390,664}" LVS="${LVS:-1}" BUDGET=${BUDGET:-30000} KEEP_PICS=1 bash "$H/phonecheck.sh" 2>&1 | grep -v "same file" > "$D/q_$c.log" ) & pids="$pids $!"
done
wait $pids; kill $srv 2>/dev/null
cat "$D"/q_*.log
n=$(cat "$D"/q_*.log | grep -c "^== "); b=$(cat "$D"/q_*.log | grep -cE "LAYOUT|MOVED|NO OUT|ERR")
echo "quick: $n runs, $b problems"
