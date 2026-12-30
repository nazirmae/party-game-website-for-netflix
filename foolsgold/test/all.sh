#!/bin/sh
# The chapter in four parts at the same time. Needs a server on port 8123 in this folder.
O=${1:-/tmp}; U=http://localhost:8123/; cd "$(dirname "$0")"; i=0
for a in "yes 1 4" "yes 9 11" "yes 11 13" "no 11 13"; do i=$((i+1)); set -- $a; node play.cjs $1 $U $2 $3 > $O/r$i.txt 2>&1 & done; wait
for i in 1 2 3 4; do echo "== $i"; cut -c1-900 $O/r$i.txt; done
