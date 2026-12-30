#!/bin/bash
# mon.sh <name> n... : one picture out of several
rm -f /tmp/claude-0/s/174674653635/scratchpad/bz/m.jpg
cd /tmp/claude-0/s/174674653635/scratchpad/bz; python3 - "$@" <<'P'
import sys
from PIL import Image
n=sys.argv[1];I=[Image.open(f'{n}{i}.jpg') for i in sys.argv[2:]];w,h=I[0].size;c=2 if w>h else min(4,len(I));r=-(-len(I)//c);m=Image.new('RGB',(w*c,h*r))
for k,x in enumerate(I):m.paste(x,((k%c)*w,(k//c)*h))
m.save('m.jpg',quality=85)
P
