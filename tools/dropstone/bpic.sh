# all six guardians: bpic.sh WxHxD "<code>" out
S=/tmp/claude-0/s/174674653635/scratchpad/ds; D=$(cd "$(dirname "$0")" && pwd); bash $D/build.sh || exit 1; export NODE_PATH=$(npm root -g)
for b in 0 1 2 3 4 5; do (NB=1 bash $D/go.sh b_$b $1 "&b=$b" "$2;await shot('')" 2>&1 | grep -v "Scripts\|^ready\|^undefined") & [ $((b%3)) = 2 ] && wait; done; wait
python3 - $S/$3.jpg <<'P'
import sys
from PIL import Image
S='/tmp/claude-0/s/174674653635/scratchpad/ds/';I=[Image.open(S+'b_%d.jpg'%m) for m in range(6)];w,h=I[0].size
if h>w:I=[i.crop((0,0,w,int(h*.42))) for i in I];h=int(h*.42)
o=Image.new('RGB',(w*3,h*2))
for i,x in enumerate(I):o.paste(x,(i%3*w,i//3*h))
k=min(1,1900/o.width);o.resize((int(o.width*k),int(o.height*k))).save(sys.argv[1],quality=88)
P
