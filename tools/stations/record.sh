#!/bin/bash
# Records the stations' sentences, questions, answers and stories (station-lines-<c>.js) with the game's voices, into audio-sent/. What is there is kept.
# bash tools/stations/record.sh [de|he]
cd "$(dirname "$0")/../.." || exit 1; T=$(mktemp -d)
for c in ${1:-de he}; do
  node -e "const D=require('./station-lines-$c.js'),o=[];D.S.forEach(x=>o.push(x[0]));D.Q.forEach(x=>o.push(x[1],x[4].replace(/[\[\]]/g,'')));D.T.forEach(t=>o.push(t.t[0],t.q[0],...t.s.map(x=>x[0])));require('fs').writeFileSync(process.argv[1],JSON.stringify([...new Set(o)]))" "$(cygpath -m "$T" 2>/dev/null || echo "$T")/$c.json"
  if [ "$c" = de ]; then python tools/sent_rec.py "$T/de.json" --voice de-DE-KatjaNeural --prefix ""; else python tools/sent_rec.py "$T/he.json" --voice he-IL-HilaNeural --prefix he-; fi
done
rm -rf "$T"
