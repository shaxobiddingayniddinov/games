import sys
from PIL import Image
o=sys.argv[1];w=int(sys.argv[2]);I=[Image.open(f).convert('RGB') for f in sys.argv[3:] if __import__('os').path.exists(f)];n=max(1,1800//I[0].width) if w==0 else w
W=max(i.width for i in I);H=max(i.height for i in I);s=Image.new('RGB',(W*min(n,len(I)),H*((len(I)+n-1)//n)))
for k,i in enumerate(I):s.paste(i,(k%n*W,k//n*H))
if s.width>1900:s=s.resize((1900,s.height*1900//s.width))
s.save(o,quality=86)
