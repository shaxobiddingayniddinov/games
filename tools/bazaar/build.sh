#!/bin/bash
S=$(cd "$(dirname "$0")" && pwd); O=$(cd "$S/../.." && pwd)/bazaar-motors/index.html
P=$(cat $S/parts.txt)
{ cat $S/src/00_head.html; for p in $P; do cat $S/src/$p.js; echo; done; } > $O
mkdir -p $S/t; sed -n '/^<script>(()=>{/,/^})();<\/script>/p' $O | sed 's#^<script>##;s#</script></body></html>##' > /tmp/claude-0/s/174674653635/scratchpad/bz_page.js; R=$(node --check /tmp/claude-0/s/174674653635/scratchpad/bz_page.js 2>&1); [ -z "$R" ] || { echo "$R" | cut -c1-400 | head -12; exit 1; }
