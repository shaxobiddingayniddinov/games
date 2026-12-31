# pic.sh "<materials>" WxHxD "<code>" out : one sheet of several materials
S=/tmp/claude-0/s/174674653635/scratchpad/ds; D=$(cd "$(dirname "$0")" && pwd); bash $D/build.sh || exit 1; export NODE_PATH=$(npm root -g); i=0
for m in $1; do (NB=1 bash $D/go.sh p_$m $2 "&m=$m$5" "$3;await shot('')" 2>&1 | grep -v "Scripts\|^ready\|^undefined") & i=$((i+1)); [ $((i%3)) = 0 ] && wait; done; wait
python3 - "$1" $S/$4.jpg <<'P'
import sys
from PIL import Image
S='/tmp/claude-0/s/174674653635/scratchpad/ds/';I=[Image.open(S+'p_%s.jpg'%m) for m in sys.argv[1].split()];w,h=I[0].size;n=len(I);c=min(n,4 if h>w else 2);r=-(-n//c);o=Image.new('RGB',(w*c,h*r))
for i,x in enumerate(I):o.paste(x,(i%c*w,i//c*h))
k=min(1,1900/o.width);o.resize((int(o.width*k),int(o.height*k))).save(sys.argv[2],quality=88)
P
