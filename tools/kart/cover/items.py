# items.py <dir> : black and white picture -> clean cut-out, cropped, webp for the game
import sys,glob,os,numpy as np
from PIL import Image
D=sys.argv[1];O=os.path.dirname(os.path.abspath(__file__))+'/../../../tumble-karts/i/';os.makedirs(O,exist_ok=True)
for f in sorted(glob.glob(D+'/*_b.png')):
    a=np.asarray(Image.open(f).convert('RGB')).astype(float);b=np.asarray(Image.open(f[:-6]+'_w.png').convert('RGB')).astype(float)
    al=np.clip(1-(b-a).mean(2)/255,0,1);c=np.where(al[...,None]>.004,a/np.maximum(al[...,None],.004),0);im=Image.fromarray(np.dstack([np.clip(c,0,255),al*255]).astype(np.uint8))
    n=os.path.basename(f)[:-6];W,H=(264,176) if n[0]=='k' else (168,168);bb=im.getchannel('A').point(lambda v:255 if v>20 else 0).getbbox();im=im.crop(bb);k=min((W-6)/im.width,(H-6)/im.height);im=im.resize((max(1,round(im.width*k)),max(1,round(im.height*k))),Image.LANCZOS);o=Image.new('RGBA',(W,H));o.paste(im,((W-im.width)//2,(H-im.height)//2 if n[0]!='k' else H-im.height-3));o.save(O+n+'.webp',quality=88,method=6)
F=sorted(glob.glob(O+'*.webp'));S=Image.new('RGB',(8*180,5*180),(90,100,130))
for i,f in enumerate(F):
    a=Image.open(f).convert('RGBA');a.thumbnail((176,176));S.paste(a,(i%8*180,i//8*180),a)
S.save(D+'/sheet.jpg')
