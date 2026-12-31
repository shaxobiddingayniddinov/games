# three pictures of every course: lands.sh <from> <to> [size]
cd "$(dirname "$0")/.."; O=/tmp/claude-0/s/174674653635/scratchpad/kart/; export NODE_PATH=$(npm root -g)
for n in $(seq $1 $2); do node t/run.js $O/l$n- ${3:-720x400} "&t=$n&np&menu" "const r=[];for(const[i,a]of[[0,[.0,0,3,16]],[1,[${P1:-.33},0,3.4,18]],[2,[${P2:-.62},0,3.4,18]],[3,[${P3:-.8},0,26,40]]]){r.push(DBG.see(...a));await shot(i)}return r"|grep -v -e warning -e ready; done
python3 -I - $1 $2 <<'P'
import sys;from PIL import Image
a,b=int(sys.argv[1]),int(sys.argv[2]);O='/tmp/claude-0/s/174674653635/scratchpad/kart/'
I=[[Image.open(f'{O}l{n}-{i}.jpg') for i in range(4)] for n in range(a,b+1)];w,h=I[0][0].size;s=Image.new('RGB',(w*4,h*len(I)))
for y,r in enumerate(I):
  for x,i in enumerate(r): s.paste(i,(x*w,y*h))
s.resize((int(s.width*.56),int(s.height*.56))).save(f'{O}lands{a}.jpg',quality=85)
P
