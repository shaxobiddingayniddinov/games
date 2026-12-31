#!/bin/bash
# lands.sh <WxH> "<levels>" <seconds> : a bot plays, one picture of every level -> lj/la_<size>.jpg
D=$(cd "$(dirname "$0")" && pwd); S=/tmp/claude-0/s/174674653635/scratchpad/lj; L=($2); n=${#L[@]}; k=$(((n+2)/3))
for j in 0 1 2; do P=${L[@]:$((j*k)):$k}; [ -z "$P" ] || timeout 110 node $D/run.js $S/l$1_ $1x1 "&np$4" "DBG_MAN=1;const D=DBG;D.save.shk=0;for(const n of '$P'.split(' ').map(Number)){await D.GM.start({k:'lv',n});D.auto(.85);D.W.o.god=1;D.run($3);const W=D.W;await new Promise(r=>setTimeout(r,650));document.getElementById('big').className='';await shot(n)}return Object.keys(D.MISS).join()" | grep -v "Scripts\|ready\|^$" & done; wait
python3 - $S $1 ${L[@]} <<'P'
import sys;from PIL import Image
S,s,*L=sys.argv[1:];w,h=map(int,s.split('x'));n=len(L);c=min(n,6 if h>w else 2 if n<9 else 3);k=min(1,(2000/c)/w);W,H=int(w*k),int(h*k)
o=Image.new('RGB',(W*c,H*((n+c-1)//c)))
for i in range(n):o.paste(Image.open(f'{S}/l{s}_{L[i]}.jpg').resize((W,H)),((i%c)*W,(i//c)*H))
o.save(f'{S}/la_{s}.jpg',quality=86)
P
