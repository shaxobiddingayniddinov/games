cd /tmp/claude-0/s/174674653635/scratchpad/lv
P="10_base 20_gfx 30_people 31_person 34_gear_a 32_ath 33_moves 34_gear 40_road 42_phys 44_crew 46_dress 50_fx 52_land 54_van 56_items 60_view"
{ for p in $P; do cat src/$p.js; echo; done; cat t/dev.js; } > t/view_b.js
R=$(node --check t/view_b.js 2>&1); [ -z "$R" ] || { echo "$R" | cut -c1-400 | head -12; exit 1; }
