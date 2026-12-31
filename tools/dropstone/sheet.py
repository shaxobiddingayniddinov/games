import sys
from PIL import Image
S='/tmp/claude-0/s/174674653635/scratchpad/ds/';H=int(sys.argv[2]);I=[Image.open(S+n+'.jpg').convert('RGB') for n in sys.argv[3:]];I=[i.resize((int(i.width*H/i.height),H)) for i in I];o=Image.new('RGB',(sum(i.width+8 for i in I),H));x=0
for i in I:o.paste(i,(x,0));x+=i.width+8
o.save(S+sys.argv[1]+'.jpg',quality=86)
