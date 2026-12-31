from PIL import Image,ImageDraw,ImageFont
import json
F=lambda z:ImageFont.truetype('/usr/share/fonts/opentype/inter/Inter-Bold.otf',z)
W=Image.new('RGB',(1500,1000),'#e9e7f0');d=ImageDraw.Draw(W)
for i in range(3):
    a=Image.open(f'out/avatar-{i+1}.png').convert('RGB')
    for z,x,y in[(420,40+i*490,80),(90,40+i*490,530),(45,160+i*490,552)]:
        m=Image.new('L',(z*4,z*4));ImageDraw.Draw(m).ellipse((0,0,z*4-1,z*4-1),fill=255);W.paste(a.resize((z,z),3),(x,y),m.resize((z,z),3))
    d.text((40+i*490,20),str(i+1),font=F(40),fill='#140c2b')
W.paste(Image.open('out/banner.png').convert('RGB').resize((569,320),3),(465,650));W.save('out/sheet-brand.jpg',quality=90)
P=[o['f'] for o in json.load(open('posts.json'))]
W=Image.new('RGB',(1380,1650),'#e9e7f0')
for i,f in enumerate(P):W.paste(Image.open(f'out/{f}.jpg').resize((660,516),3),(20+i%2*680,20+i//2*540))
W.save('out/sheet-posts.jpg',quality=88)
