# items.py <dir> : black and white picture -> clean cut-out, webp for the game
import sys,glob,os,numpy as np
from PIL import Image
D=sys.argv[1];O=os.path.dirname(os.path.abspath(__file__))+'/../../../midnight-marbles/i/'
for f in sorted(glob.glob(D+'/*_b.png')):
    a=np.asarray(Image.open(f).convert('RGB')).astype(float);b=np.asarray(Image.open(f[:-6]+'_w.png').convert('RGB')).astype(float)
    al=np.clip(1-(b-a).mean(2)/255,0,1);c=np.where(al[...,None]>.004,a/np.maximum(al[...,None],.004),0);im=Image.fromarray(np.dstack([np.clip(c,0,255),al*255]).astype(np.uint8));im=im.resize((288,240),Image.LANCZOS);im.save(O+os.path.basename(f)[:-6]+'.webp',quality=86,method=6)
