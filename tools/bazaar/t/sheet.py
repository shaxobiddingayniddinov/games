# python3 sheet.py <dir> <out.jpg> <cols> <names,comma> : one picture out of many
import sys;from PIL import Image,ImageDraw
d,o,c,n=sys.argv[1:5];c=int(c);n=n.split(',');I=[Image.open(f'{d}/{x}.jpg') for x in n];w,h=I[0].size;r=-(-len(I)//c);S=Image.new('RGB',(w*c,h*r));D=ImageDraw.Draw(S)
for i,(x,m) in enumerate(zip(n,I)):S.paste(m,(i%c*w,i//c*h));D.text((i%c*w+6,i//c*h+4),x,fill=(255,40,40))
S.save(o,quality=86)
