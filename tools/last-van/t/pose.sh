# pose.sh [Q] : the pose pictures, three browsers at once
S=/tmp/claude-0/s/174674653635/scratchpad/lv; bash $S/t/mkv.sh || exit 1; cd $S/t; rm -f p_*.png; O=$((RANDOM%200))
A=${1:-seat,idle,carry}; B=${2:-nut,gate,run}; C=${3:-jump,climb,thr,cool}
for v in $A $B $C; do O=$((O+1)); [ $v = - ] || V=$v timeout 60 node shot.js $O 800x500 s3.js 2>&1 | grep -v "deprec\|^land" | cut -c1-500 & done; wait
python3 $S/t/sheet.py sheet ${COLS:-3} $(echo $A,$B,$C | tr ',' '\n' | grep -v '^-$' | sed 's/^/p_/')
