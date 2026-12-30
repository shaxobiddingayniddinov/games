import sys
from PIL import Image
c=int(sys.argv[1]);ims=[Image.open(n+'.png').convert('RGB') for n in sys.argv[2:]];w,h=ims[0].size
S=Image.new('RGB',(w*c,h*((len(ims)+c-1)//c)))
for i,m in enumerate(ims):S.paste(m,((i%c)*w,(i//c)*h))
if S.width>1700:S=S.resize((1700,S.height*1700//S.width))
S.save('sh.png')
