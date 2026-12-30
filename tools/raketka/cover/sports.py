# the three pictures of the "choose your sport" page, cut out of the cover picture b.png -> img/rk_tt|tn|bd.jpg
# tn_mask.png = the tennis player cut out (made once with OpenCV grabCut)
import os
import numpy as np
from PIL import Image,ImageFilter,ImageDraw,ImageEnhance
H=os.path.dirname(os.path.abspath(__file__));i=Image.open(H+'/b.png').convert('RGB')
def save(n,c):c=ImageEnhance.Brightness(c).enhance(1.08);c.save(H+'/../../../img/rk_'+n+'.jpg',quality=80,optimize=True,progressive=True)
for n,(x,y,w,h),el in [('tt',(470,160,392,300),(478,150,845,520)),('bd',(948,28,392,300),(960,0,1345,420))]:
    m=Image.new('L',i.size,0);ImageDraw.Draw(m).ellipse(el,fill=255);m=m.filter(ImageFilter.GaussianBlur(26))
    d=ImageEnhance.Color(ImageEnhance.Brightness(i.filter(ImageFilter.GaussianBlur(9))).enhance(.42)).enhance(.55)
    save(n,Image.composite(i,d,m).crop((x,y,x+w,y+h)).resize((640,490),3))
a=np.asarray(i).astype(int);k=np.asarray(Image.open(H+'/tn_mask.png').convert('L')).copy();red=(a[...,0]-a[...,1]>95)&(a[...,1]<72);red[:,:1046]=0;red[:280]=0;red[372:]=0;red=np.asarray(Image.fromarray((red*255).astype('uint8')).filter(ImageFilter.MaxFilter(3)).filter(ImageFilter.GaussianBlur(.7)));k=(k*(1-red/255.)).astype('uint8')
air=(a[...,2]>a[...,0]-6)&(a.sum(2)>150);air[275:]=0;air[:,862:]=0;lt=(a.min(2)>105)&(a.max(2)-a.min(2)<70);lt[:225]=0;lt[290:]=0;lt[:,868:]=0;air|=lt;air=np.asarray(Image.fromarray((air*255).astype('uint8')).filter(ImageFilter.GaussianBlur(.8)));k=(k*(1-air/255.)).astype('uint8')  # sky between the hair
k[351:480,1034:]=0;k[371:430,984:1040]=0
bg=i.crop((40,10,480,347)).resize((640,490),3).filter(ImageFilter.GaussianBlur(3));g=Image.new('L',(640,490),0);ImageDraw.Draw(g).ellipse((150,120,560,560),fill=150);bg=Image.composite(Image.new('RGB',(640,490),(214,128,92)),bg,g.filter(ImageFilter.GaussianBlur(90)))
c=(716,118,1152,628);s=1.12;z=(int((c[2]-c[0])*s),int((c[3]-c[1])*s));bg.paste(i.crop(c).resize(z,3),(64,14),Image.fromarray(k).crop(c).resize(z,3));save('tn',bg)
