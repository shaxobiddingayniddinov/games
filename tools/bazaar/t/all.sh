#!/bin/bash
# every check, three at a time: t/all.sh "c1 c2 ..." WxH "&q=1"
cd "$(dirname "$0")/.."; for f in $1; do while [ $(jobs -rp | wc -l) -ge 3 ]; do sleep .4; done; (o=$(NB=1 T=${T:-110} ./go.sh a_$f ${2:-844x390} "${3:-&q=1}" t/$f.js 2>&1 | grep -v "warn\|^$" | cut -c1-${W:-420} | tail -${N:-7}); echo "== $f"; echo "$o") & done; wait
