#!/bin/bash
# Every check, side by side. LUNE is the path to lune.
cd "$(dirname "$0")/.."; L=${LUNE:-lune}; T=$(mktemp -d); $L run test/check || exit 1; $L run build/build | tail -1
$L run test/bot 60 > $T/bot 2>&1 &
for i in 1 2 3; do timeout 110 $L run test/play ${DAYS:-13} $i > $T/pc$i 2>&1 & done; timeout 110 $L run test/play ${DAYS:-13} 4 "" 844 390 > $T/phone 2>&1 & wait
for f in $T/*; do echo "== $(basename $f)"; grep -v "^day" $f | cut -c1-420 | head -${LINES_MAX:-12}; grep ^day $f | tail -1; done
