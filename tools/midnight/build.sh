# joins the parts -> midnight-marbles/index.html
S=$(cd "$(dirname "$0")" && pwd); O=$(cd "$S/../.." && pwd)/midnight-marbles/index.html
P=$(cat $S/parts.txt)
{ cat $S/src/00_head.html; for p in $P; do cat $S/src/$p.js; echo; done; echo '})();</script></body></html>'; } > $O
T=$(mktemp -d); sed -n '/^(()=>{/,/^})();<\/script>/p' $O | sed 's#</script></body></html>##' > $T/page.js; R=$(node --check $T/page.js 2>&1); rm -r $T; [ -z "$R" ] || { echo "$R" | cut -c1-500 | head -12; exit 1; }
