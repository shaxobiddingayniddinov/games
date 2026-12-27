import sys
from PIL import Image
S='/tmp/claude-0/s/174674653635/scratchpad/lv/t/'
out=sys.argv[1];cols=int(sys.argv[2]);ns=sys.argv[3:]
ims=[Image.open(S+n+'.png').convert('RGB') for n in ns]
w,h=ims[0].size
W=Image.new('RGB',(w*cols,h*((len(ims)+cols-1)//cols)))
for i,m in enumerate(ims): W.paste(m.resize((w,h)),(i%cols*w,i//cols*h))
if W.size[0]>2000: W=W.resize((2000,int(W.size[1]*2000/W.size[0])))
W.save(S+out+'.png')
