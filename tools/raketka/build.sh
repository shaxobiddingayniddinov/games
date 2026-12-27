# joins the parts -> raketka/index.html
S=$(cd "$(dirname "$0")" && pwd); O=$(cd "$S/../.." && pwd)/raketka/index.html
P="10_base 15_gfx 20_sim 28_motion 30_people 32_ath 33_moves 34_gear 36_play 40_looks 41_floors 42_places 50_view 60_sound 70_lang 76_hud 80_input 85_link 88_net 90_main 92_ui 95_boot"
{ cat $S/src/00_head.html; for p in $P; do cat $S/src/$p.js; echo; done; echo '})();</script></body></html>'; } > $O
mkdir -p ${TMPDIR:-/tmp}; T=$(mktemp -d); sed -n '/^(()=>{/,/^})();<\/script>/p' $O | sed 's#</script></body></html>##' > $T/page.js; R=$(node --check $T/page.js 2>&1); rm -r $T; [ -z "$R" ] || { echo "$R" | cut -c1-500 | head -12; exit 1; }
