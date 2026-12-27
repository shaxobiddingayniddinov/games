# five places at the same time, one picture sheet
S=/tmp/claude-0/s/174674653635/scratchpad/lv; bash $S/t/mkv.sh; cd $S/t; O=$((RANDOM%300)); i=0; for v in ${*:-a b c d e}; do i=$((i+1)); V=$v timeout 80 node shot.js $((O+i)) 960x540 s2.js 2>&1 | grep -v "deprecated\|^land" | cut -c1-${CUT:-60} & [ $((i%3)) = 0 ] && wait; done; wait
python3 -c "
from PIL import Image
import sys
a='${*:-a b c d e}'.split();S='$S/t/'
W=Image.new('RGB',(1920,540*((len(a)+1)//2)))
for i,n in enumerate(a): W.paste(Image.open(S+'b_'+n+'.png'),(i%2*960,i//2*540))
W.save(S+'sheet.png')"
