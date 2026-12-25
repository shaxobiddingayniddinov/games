import sys,numpy as np
from PIL import Image,ImageDraw,ImageFont,ImageFilter
from paint import paint
O,D=sys.argv[1],sys.argv[2]
import os;os.makedirs(D+'/img',exist_ok=True)
if 'por' in sys.argv[3]:
    for k in 'temur lochin bolga shifo nur zanjir tuman ilon sirena niqob'.split():
        im=paint(Image.open(O+'/port_%s.png'%k),6).resize((240,320),3);im=im.filter(ImageFilter.UnsharpMask(1.2,60,2));im.save(D+'/p/%sp.webp'%k,quality=82,method=6)
if 'gun' in sys.argv[3]:
    S=Image.new('RGBA',(192,288))
    for i,g in enumerate(['rifle','smg','shot','pist']):
        a=np.asarray(Image.open(O+'/port_g%s0.png'%g).convert('RGB')).astype(float)/255;b=np.asarray(Image.open(O+'/port_g%s1.png'%g).convert('RGB')).astype(float)/255
        al=np.clip(1-(b-a).mean(2),0,1);al[al<.04]=0;c=np.clip(a/np.maximum(al,.05)[...,None],0,1);c=np.clip(c*1.25+.03,0,1);im=Image.fromarray((np.dstack([c,al])*255+.5).astype(np.uint8),'RGBA')
        bb=im.getbbox();im=im.crop(bb);k=min(180/im.width,62/im.height);im=im.resize((int(im.width*k),int(im.height*k)),3);S.paste(im,((192-im.width)//2,i*72+(72-im.height)//2))
    S.save(D+'/p/ui.webp',quality=88,method=6);S2=Image.new('RGB',S.size,(40,44,50));S2.paste(S,(0,0),S);S2.save(O+'/ui.png')
if 'key' in sys.argv[3]:
    im=Image.open(O+'/key_p.png').convert('RGB');k=im.resize((1280,720),3).filter(ImageFilter.UnsharpMask(1.2,50,2));k.save(D+'/img/key.webp',quality=78,method=6);k.save(O+'/key_s.png')
