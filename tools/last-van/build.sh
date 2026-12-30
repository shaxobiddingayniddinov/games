# joins the parts -> last-van/index.html
S=$(cd "$(dirname "$0")" && pwd); O=$(cd "$S/../.." && pwd)/last-van/index.html
P="10_base 20_gfx 30_people 31_person 34_gear_a 32_ath 33_moves 34_gear 36_trip 40_road 42_phys 44_crew 45_event 46_dress 50_fx 52_land 53_marks 54_van 56_items 57_beasts 60_view 70_lang 72_sound 76_hud 80_input 90_main 87_town 88_net 95_boot"
{ cat $S/src/00_head.html; for p in $P; do cat $S/src/$p.js; echo; done; } > $O
sed -n '/^(()=>{/,/^})();<\/script>/p' $O | sed 's#</script></body></html>##' > $S/t/page.js; R=$(node --check $S/t/page.js 2>&1); [ -z "$R" ] || { echo "$R" | cut -c1-400 | head -12; exit 1; }
