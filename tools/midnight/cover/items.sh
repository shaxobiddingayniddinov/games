D=$(cd "$(dirname "$0")" && pwd);T=/tmp/claude-0/s/174674653635/scratchpad/mm/it;mkdir -p $T;export NODE_PATH=$(npm root -g);cd $D;node items.js $T && python3 items.py $T;cd $D/../../../midnight-marbles/i;du -ch *.webp|tail -1;python3 -c "
import glob
from PIL import Image
F=sorted(glob.glob('*.webp'));I=Image.new('RGB',(5*288,3*240),(22,21,31))
for i,f in enumerate(F):
  a=Image.open(f).convert('RGBA');I.paste(a,(i%5*288,i//5*240),a)
I.save('/tmp/claude-0/s/174674653635/scratchpad/mm/items.jpg')"
