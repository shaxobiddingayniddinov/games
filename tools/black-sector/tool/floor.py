# one big painted floor for the whole map, 48 dots a metre. out/floor.png, out/gloss.png
import json,math,sys,numpy as np
from PIL import Image,ImageDraw,ImageFilter,ImageFont
sys.path.insert(0,'tool');from pic import *
M=json.load(open('out/map.json'));PX=48;W,H=M['w']*PX,M['h']*PX;C=np.zeros((H,W,3),np.float32);G=np.zeros((H,W),np.float32);RM={r['id']:r['r'] for r in M['rooms']};rng=np.random.default_rng(7)
TX=json.load(open('ph/textures.json'))
def cut(r):x,y,w,h=r;return slice(int(round(y*PX)),int(round((y+h)*PX))),slice(int(round(x*PX)),int(round((x+w)*PX)))
def tex(n,r,sc=1,rot=0,k='d'):# real size picture laid over a rectangle
    m=TX[n]['dimensions'][0]/1000*sc;s=max(16,int(round(m*PX)));a=load(f'ph/t/{n}_{k}.jpg',s);a=np.rot90(a,rot) if rot else a;y,x=cut(r);Y=(np.arange(y.start,y.stop)%s);X=(np.arange(x.start,x.stop)%s);return a[Y][:,X]
def tint(a,c,amt=1.,chroma=.25):# take the drawing of the stone, give it our colour
    l=a@np.array([.3,.59,.11],np.float32);m=l.mean();q=(l/m)**amt;b=hx(c)[None,None]*q[...,None];ch=a/(l[...,None]+1e-4);return np.clip(b*(1-chroma+chroma*ch),0,1)
def noise(r,cell,seed=0,oct=4):y,x=cut(r);return vnoise(y.stop-y.start,x.stop-x.start,cell*PX,seed,oct)
def slabs(r,sx,sy,ox=0,oy=0,line=.018,dk=.55,var=.07,seed=0,off=0,bev=1):# joints and a slightly different tone for every slab
    y,x=cut(r);Y=(np.arange(y.start,y.stop)+.5)/PX-oy;X=(np.arange(x.start,x.stop)+.5)/PX-ox;j=np.floor(Y/sy).astype(int);XX=X[None]-(j[:,None]%2)*off*sx;i=np.floor(XX/sx).astype(int);fy=(Y/sy-j)*sy;fx=(XX/sx-i)*sx;R=np.random.default_rng(seed).random((997,));t=1+(R[(i*31+j[:,None]*57+seed)%997]-.5)*2*var
    dx=np.minimum(fx,sx-fx);dy=np.minimum(fy,sy-fy)[:,None];d=np.minimum(dx,dy);l=np.clip((line-d)/(1/PX)+.5,0,1);b=np.clip(1-(d-line)/.05,0,1)*(1-l) if bev else 0
    up=((fy[:,None]<dx)&(fy[:,None]<sy-fy[:,None]))*1.;return (t*(1-l*(1-dk))*(1+b*(.10*up-.05))).astype(np.float32)[...,None],l
def put(r,c,g=.2):y,x=cut(r);C[y,x]=np.clip(c,0,1);G[y,x]=g
SS=3
def draw(r,f):# clean lines drawn 3 times bigger, returned as colour and cover
    y,x=cut(r);h,w=y.stop-y.start,x.stop-x.start;im=Image.new('RGBA',(w*SS,h*SS),(0,0,0,0));k=PX*SS;d=ImageDraw.Draw(im);f(d,k,lambda *p:[(q-(r[0] if i%2==0 else r[1]))*k for i,q in enumerate(p)]);a=np.asarray(im.resize((w,h),Image.LANCZOS),np.float32)/255;return a[...,:3],a[...,3:]
def over(r,f,wear=.25,g=None,seed=1):
    c,a=draw(r,f);y,x=cut(r);n=noise(r,.35,seed+91,5)[...,None];a=a*np.clip(1-wear*np.clip((n-.45)*6,0,1),0,1);C[y,x]=C[y,x]*(1-a)+c*a*(.86+.28*n)
    if g is not None:G[y,x]=G[y,x]*(1-a[...,0])+g*a[...,0]
def veins(r,seed,n,col,w=2,al=.5):
    R=np.random.default_rng(seed)
    def f(d,k,q):
        for _ in range(n):
            x,y=r[0]+R.random()*r[2],r[1]+R.random()*r[3];a=R.random()*6.28;p=[]
            for _ in range(26):p+=q(x,y);x+=math.cos(a)*.13;y+=math.sin(a)*.13;a+=(R.random()-.5)*.9
            d.line(p,fill=col,width=int(1+R.random()*w*SS))
    c,a=draw(r,f);im=Image.fromarray((a[...,0]*255).astype('u1')).filter(ImageFilter.GaussianBlur(.8));a=np.asarray(im,np.float32)[...,None]/255*al;y,x=cut(r);C[y,x]=C[y,x]*(1-a)+c*a
# ---------- street ----------
A=(0,0,56,40);a=tint(tex('asphalt_04',A),'#6d6a6c',1.0,.1);b=tint(tex('asphalt_02',A),'#54555a',.8,.1);n=noise(A,5,3,5)[...,None];m=np.clip((n-.42)*7,0,1);c=a*(1-m)+b*m;c*=.80+.42*noise(A,2.2,5,5)[...,None];put(A,c*.92,.16)
# pavements round the bank, kerb stones
for r,s in(((7.9,33.9,44.3,2.3),1),((8.0,4.4,2.1,31),2),((9,4.4,42,1.75),3),((49.9,4.4,2.0,31.8),4)):
    t,l=slabs(r,.6,.6,.0,.1,.012,.62,.10,s,0);put(r,tint(tex('granite_tile_04',r),'#a49a8c',.7,.2)*t*(.86+.3*noise(r,1.6,s+20)[...,None]),.18)
def kerb(d,k,q):
    for z in((7.9,36.05,52.2,36.25),(7.85,4.2,8.05,36.2),(7.9,4.2,52,4.4),(51.9,4.2,52.1,36.2)):d.rectangle(q(*z),fill='#cfc6b6');d.line(q(z[0],z[3],z[2],z[3]) if z[2]-z[0]>z[3]-z[1] else q(z[2],z[1],z[2],z[3]),fill='#6a645c',width=6)
    for i in range(45):d.line(q(8+i,36.05,8+i,36.25),fill='#7d766c',width=4);d.line(q(8+i,4.2,8+i,4.4),fill='#7d766c',width=4)
    for i in range(32):d.line(q(7.85,4.4+i,8.05,4.4+i),fill='#7d766c',width=4);d.line(q(51.9,4.4+i,52.1,4.4+i),fill='#7d766c',width=4)
over(A,kerb,.15)
def marks(d,k,q):
    w='#d9d2c2';y_='#d9a032'
    for i in range(7):d.rectangle(q(26.2+.86*i,36.6,26.2+.86*i+.46,39.8),fill=w) # crossing
    for i in range(10):
        if not 24<i*5.6+1<32:d.rectangle(q(i*5.6+1,38.95 if 0 else 39.5,i*5.6+3.6,39.64),fill=w)
    for i in range(8):d.rectangle(q(3.95,i*4.6+1.2,4.1,i*4.6+3.4),fill=w)
    for x in(15.4,20.7):d.rectangle(q(x,36.3,x+.1,38.4),fill=w)
    for x in(37.4,42.7):d.rectangle(q(x,36.3,x+.1,38.6),fill=w)
    for i in range(6):d.line(q(41.9+.7*i,36.2,42.6+.7*i,34.2) if 0 else q(41.9+.72*i,37.6,42.5+.72*i,36.3),fill=y_,width=int(.12*k))
    d.rectangle(q(41.9,36.28,46.4,36.38),fill=y_);d.rectangle(q(41.9,37.6,46.4,37.7),fill=y_)
    for x in(51.0,):pass
    for yy in(26.0,31.0):d.rectangle(q(52.2,yy,54.6,yy+.1),fill=w)
    d.rectangle(q(33.8,.9,40.4,1.0),fill=y_);d.rectangle(q(33.8,3.8,40.4,3.9),fill=y_)
    for x in(33.8,40.3):d.rectangle(q(x,.9,x+.1,3.9),fill=y_)
over(A,marks,.9)
def cracks(d,k,q):
    R=np.random.default_rng(3)
    for _ in range(34):
        x,y=R.random()*56,R.random()*40
        if 8<x<52 and 4.4<y<36:continue
        a=R.random()*6.28;p=[]
        for _ in range(16):p+=q(x,y);x+=math.cos(a)*.22;y+=math.sin(a)*.22;a+=(R.random()-.5)*1.5
        d.line(p,fill='#2c2b2dcc',width=int(2+R.random()*3))
    for _ in range(9):# patches of new asphalt
        x,y=R.random()*50,R.choice([1.2,37.2,38.4]);w,h=1+R.random()*2.4,.7+R.random();d.rectangle(q(x,y,x+w,y+h),fill='#47474aaa',outline='#2a2a2ccc',width=5)
    for _ in range(26):# oil
        x,y=R.random()*56,R.choice([R.random()*4,36.6+R.random()*3.2]);s=.1+R.random()*.35;d.ellipse(q(x-s,y-s*.7,x+s,y+s*.7),fill='#25242655')
over(A,cracks,.5)
def drains(d,k,q):
    for x,y in((12.4,36.45),(33.4,36.45),(48.6,36.45),(7.45,12),(7.45,30),(52.4,14),(30.4,3.9)):
        d.rectangle(q(x-.3,y-.17,x+.3,y+.17),fill='#26282b',outline='#7c7d7f',width=5)
        for i in range(7):d.line(q(x-.24+.08*i,y-.12,x-.24+.08*i,y+.12),fill='#6c6e72',width=4)
over(A,drains,.1,.35)
# puddles
n=vnoise(H,W,2.6*PX,17,5);yy,xx=np.mgrid[0:H,0:W]/PX;out=~((xx>8)&(xx<52)&(yy>4.3)&(yy<36.2));p=np.clip((n-.66)*26,0,1)*out*np.clip((np.minimum.reduce([xx,56-xx,yy,40-yy])-1.6)*1.4,0,1);C*=(1-.38*p)[...,None];G[:]=G*(1-p)+.95*p
# ---------- inside: every room its own floor ----------
def marble(r,c1,seed,sx=1.,sy=1.,ox=0,oy=0,g=.82,var=.05,vein='#8c7a60'):
    n=noise(r,1.1,seed,6)[...,None];n2=noise(r,.5,seed+3,5)[...,None];w=np.abs(n-.5)*2;c=hx(c1)[None,None]*(.90+.2*n2);c=c*(1-.09*np.clip(1-w*12,0,1))+0;t,l=slabs(r,sx,sy,ox,oy,.009,.60,var,seed);d=tint(tex('marble_01',r,1.4),'#ffffff',.6,0);put(r,c*t*(.72+.30*d),g*(1-l*.7));veins(r,seed,int(r[2]*r[3]*.5),vein+'aa',1.1,.5)
r=RM['lobby'];marble(r,'#dccdb2',11)
def star(d,k,q,cx,cy,R1,cols):
    for i in range(8):
        a=i*PI/4;b=R1*(1 if i%2==0 else .72);p=lambda t,m:(cx+math.sin(t)*m,cy-math.cos(t)*m)
        for s,cc in((-1,cols[0]),(1,cols[1])):u=p(a,b);v=p(a+s*PI/8,R1*.36);d.polygon(q(cx,cy)+q(*u)+q(*v),fill=cc)
PI=math.pi
def lob(d,k,q):
    g='#2f3a34';br='#b98d43';dk='#4b3426'
    def fr(x0,y0,x1,y1,w,c):d.rectangle(q(x0,y0,x1,y1),outline=c,width=int(w*k))
    fr(20.55,20.55,37.45,33.45,.42,g);fr(20.50,20.50,37.50,33.50,.05,br);fr(20.95,20.95,37.05,33.05,.05,br)
    for x in(24.2,33.8):
        for y in(24.,30.):d.rectangle(q(x-.75,y-.75,x+.75,y+.75),fill=g,outline=br,width=int(.05*k))
    cx,cy=29,30.2
    for R1,c in((2.45,br),(2.38,g),(1.98,br),(1.92,'#d8c6a4'),(1.80,dk),(1.72,'#dccdb2')):d.ellipse(q(cx-R1,cy-R1,cx+R1,cy+R1),fill=c)
    star(d,k,q,cx,cy,1.66,('#6d4a2e','#b98d43'));d.ellipse(q(cx-.26,cy-.26,cx+.26,cy+.26),fill=g,outline=br,width=int(.05*k))
    for i in range(24):a=i*PI/12;x,y=cx+math.sin(a)*2.17,cy+math.cos(a)*2.17;d.ellipse(q(x-.06,y-.06,x+.06,y+.06),fill=br)
    d.rectangle(q(27.7,33.25,30.3,33.95),fill='#33373b');[d.line(q(27.7,33.3+.07*i,30.3,33.3+.07*i),fill='#54595f',width=4) for i in range(9)]
over(r,lob,.0,.86)
r=RM['cash'];marble(r,'#dccdb2',12,oy=0);rr=(20,14,18,3.45);cp=tint(tex('dirty_carpet',rr,.9),'#33475e',.45,.05)*(.86+.28*noise(rr,.9,31)[...,None]);put(rr,cp,.04)
def cs(d,k,q):
    d.rectangle(q(20,17.42,38,17.50),fill='#b98d43');d.rectangle(q(20.1,14.1,37.9,17.35),outline='#6d86a0',width=int(.05*k));d.rectangle(q(20.5,18.25,37.5,18.33),fill='#2f3a34')
    for x in(22.4,24.8,31.4,33.8):d.rectangle(q(x-.55,18.42,x+.55,18.62),fill='#b98d43')
over(r,cs,.05,.6)
r=RM['hall'];sp=tint(tex('terrazzo_tiles',r,1.),'#b9b2a6',1.2,.05);R=np.random.default_rng(5);y,x=cut(r);h_,w_=y.stop-y.start,x.stop-x.start;sk=np.zeros((h_,w_,3),np.float32);t,l=slabs(r,1.5,1.0,20,10,.010,.7,.03,4);put(r,sp*t*(.93+.14*noise(r,1.2,8)[...,None]),.62)
def chips(d,k,q):
    for _ in range(5200):x,y=20+R.random()*18,10+R.random()*4;s=.012+R.random()*.03;d.polygon(q(x-s,y)+q(x,y-s*.8)+q(x+s*.9,y+.2*s)+q(x+.1*s,y+s),fill=['#8a7a66','#6a6f70','#d8cfbe','#9a5a40','#4a4a48'][R.integers(5)])
over(r,chips,0)
def runner(d,k,q):
    d.rectangle(q(21,11.25,37,12.75),fill='#7a2621');d.rectangle(q(21.0,11.33,37.0,12.67),outline='#d0a050',width=int(.045*k));d.rectangle(q(21.16,11.47,36.84,12.53),outline='#4d1512',width=int(.08*k))
    for i in range(39):x=21.6+i*.4;d.polygon(q(x-.11,12)+q(x,11.83)+q(x+.11,12)+q(x,12.17),fill='#a8443a',outline='#d0a050')
c0=C[cut((21,11.25,16,1.5))].copy();over(r,runner,0,.03);rr=(21,11.25,16,1.5);y,x=cut(rr);C[y,x]*=.80+.4*tint(tex('dirty_carpet',rr,.7),'#808080',.5,0)[...,:1]*1.9*.5
r=RM['vault'];t,l=slabs(r,1.,1.,10,6,.014,.45,.09,21);put(r,tint(tex('granite_tile_03',r),'#5b626c',.9,.05)*t*(.85+.3*noise(r,1.5,9)[...,None]),.55*(1-l))
def vlt(d,k,q):
    y_='#d99a2c';b='#1d1f23';s='#8f99a5';d.rectangle(q(10.35,6.95,19.65,15.65),outline=s,width=int(.05*k))
    for a,b_ in(((12.2,8.4),(1.6,1.4)),((12.6,13.4),(1.4,1.6)),((18.3,14.4),(1.1,1.6)),((16.7,12.9),(1.6,1.1))):d.rectangle(q(a[0]-b_[0]/2,a[1]-b_[1]/2,a[0]+b_[0]/2,a[1]+b_[1]/2),outline=y_,width=int(.06*k))
    for i in range(12):# stripes at the round door
        yy=10.9+i*.2
        d.polygon(q(19.0,yy)+q(19.6,yy+.2 if 0 else yy)+q(19.6,yy+.1)+q(19.0,yy+.1),fill=y_ if i%2==0 else b)
    cx,cy=15.2,9.9
    d.ellipse(q(cx-2.0,cy-1.35,cx+2.0,cy+1.35),outline=s,width=int(.05*k));d.ellipse(q(cx-2.15,cy-1.5,cx+2.15,cy+1.5),outline=y_,width=int(.03*k))
    for x,y in((11.0,9.9),(15.2,7.3),(18.9,10.0)):d.line(q(x-.2,y,x+.2,y),fill='#c9d0d8',width=6);d.line(q(x,y-.2,x,y+.2),fill='#c9d0d8',width=6)
    f=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',int(1.1*k));d.text(q(14.1,13.9),'A',font=f,fill='#d99a2c88')
over(r,vlt,.45,.4)
r=RM['guard'];t,l=slabs(r,.5,.5,10,16,.007,.7,.05,22);put(r,tint(tex('rubber_tiles',r),'#59636c',1.2,.0)*t*(.86+.3*noise(r,.8,10)[...,None]),.22)
over(r,lambda d,k,q:(d.rectangle(q(10.4,16.9,19.3,23.2),outline='#c8842c',width=int(.08*k)),d.rectangle(q(15.2,18.0,17.2,21.5) if 0 else q(10.4,16.9,10.41,16.91),fill='#c8842c')),.6)
r=RM['lounge'];put(r,tint(tex('herringbone_parquet',r,.62),'#80583c',1.35,.12)*(.86+.28*noise(r,1.3,11)[...,None]),.46)
def rugf(x0,y0,x1,y1,a,b,c,e):
    def f(d,k,q):
        d.rectangle(q(x0,y0,x1,y1),fill=a);w,h=x1-x0,y1-y0
        for i in range(int(w/.07)):d.line(q(x0+i*.07,y0-.10,x0+i*.07,y0),fill=e,width=5);d.line(q(x0+i*.07,y1,x0+i*.07,y1+.10),fill=e,width=5)
        d.rectangle(q(x0+.14,y0+.14,x1-.14,y1-.14),outline=e,width=int(.04*k));d.rectangle(q(x0+.22,y0+.22,x1-.22,y1-.22),fill=b);d.rectangle(q(x0+.50,y0+.50,x1-.50,y1-.50),fill=a);d.rectangle(q(x0+.50,y0+.50,x1-.50,y1-.50),outline=e,width=int(.04*k))
        n=int(w/.3)
        for i in range(n):
            x=x0+.36+(w-.72)*(i+.5)/n
            for y in(y0+.36,y1-.36):d.polygon(q(x-.1,y)+q(x,y-.1)+q(x+.1,y)+q(x,y+.1),fill=c)
        n=int(h/.3)
        for i in range(n):
            y=y0+.36+(h-.72)*(i+.5)/n
            for x in(x0+.36,x1-.36):d.polygon(q(x-.1,y)+q(x,y-.1)+q(x+.1,y)+q(x,y+.1),fill=c)
        cx,cy=(x0+x1)/2,(y0+y1)/2
        for m,cc in((1.,b),(.8,e),(.74,a),(.5,c),(.42,b),(.2,e)):u,v=(w/2-.7)*m,(h/2-.7)*m;d.polygon(q(cx-u,cy)+q(cx-u*.35,cy-v*.45)+q(cx,cy-v)+q(cx+u*.35,cy-v*.45)+q(cx+u,cy)+q(cx+u*.35,cy+v*.45)+q(cx,cy+v)+q(cx-u*.35,cy+v*.45),fill=cc)
        for sx in(-1,1):
            for sy in(-1,1):x,y=cx+sx*(w/2-.85),cy+sy*(h/2-.85);d.ellipse(q(x-.16,y-.16,x+.16,y+.16),fill=c,outline=e,width=5)
    return f
def rug(r,box,*c):over(r,rugf(*box,*c),0,.02);rr=(box[0],box[1],box[2]-box[0],box[3]-box[1]);y,x=cut(rr);C[y,x]*=.82+.36*tint(tex('dirty_carpet',rr,.6),'#808080',.8,0)[...,:1]
rug(r,(11.3,26.2,15.6,30.9),'#1f4a4c','#7a2f28','#d0a050','#e0cfa8')
r=RM['office'];t,l=slabs(r,.5,.5,20,6,.004,.8,.10,23,bev=0);c=tint(tex('dirty_carpet',r,.9),'#55667a',.5,.0)*t;put(r,c,.03)
def off(d,k,q):
    for i,j in((3,1),(3,2),(4,2),(9,5),(10,5),(10,4),(15,1),(15,2),(16,6),(6,6)):d.rectangle(q(20+i*.5+.01,6+j*.5+.01,20.49+i*.5,6.49+j*.5),fill='#8c5c34')
over(r,off,.0);
r=RM['boss'];put(r,tint(tex('rectangular_parquet',r,.8,1),'#5c3d2a',1.25,.1)*(.86+.28*noise(r,1.1,13)[...,None]),.52);rug(r,(32.6,6.7,36.9,9.0) if 0 else (32.4,6.75,36.6,8.95),'#5a1f1c','#22343a','#c79a4a','#dcc9a0')
r=RM['server'];t,l=slabs(r,.6,.6,38,6,.010,.45,.05,24);put(r,hx('#a9b2b8')[None,None]*t*(.90+.2*noise(r,.9,14)[...,None])*(.75+.3*tint(tex('concrete_floor_02',r),'#ffffff',.35,0)),.50*(1-l))
def srv(d,k,q):
    for i in range(20):
        for j in range(16):
            x,y=38+i*.6,6+j*.6
            if (6.6<y<9.6 or 11.4<y<14.6) and (39.6<x<42.8 or 45.6<x<48.6) and (i+j)%2==0:
                for a in range(5):
                    for b in range(5):d.ellipse(q(x+.09+a*.1,y+.09+b*.1,x+.13+a*.1,y+.13+b*.1),fill='#2b3338')
    for pts,c,w in(([(39.2,15.6),(39.2,11.2),(41,11.2),(41,9)],'#d8702a',.05),([(39.35,15.6),(39.35,11.05),(41.9,11.05),(41.9,9)],'#2f7fae',.05),([(48.6,11.4),(48.6,12.2),(47,12.2),(47,13.4)],'#2c3036',.07),([(43.8,11.4),(43.8,14.9),(47.6,14.9)],'#2f7fae',.05),([(44.4,9.9),(44.4,9.0),(46.4,9.0)],'#d8b02a',.045)):
        p=[];[p.extend(q(*z)) for z in pts];d.line([(a+4,b+6) for a,b in zip(p[::2],p[1::2])],fill='#00000066',width=int(w*k*1.2),joint='curve');d.line(p,fill=c,width=int(w*k),joint='curve')
    y_='#d99a2c';d.rectangle(q(39.4,6.95,43.0,9.05) if 0 else q(39.75,6.9,42.65,9.1),outline=y_,width=int(.05*k));d.rectangle(q(45.55,6.9,48.45,9.1),outline=y_,width=int(.05*k))
    f=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',int(1.1*k));d.text(q(43.5,8.35),'B',font=f,fill='#2f7faeaa')
over(r,srv,.12,.3)
r=RM['kitchen'];t,l=slabs(r,.4,.4,38,16,.008,.6,.05,25);y,x=cut(r);Y=np.floor(((np.arange(y.start,y.stop)+.5)/PX-16)/.4).astype(int)[:,None];X=np.floor(((np.arange(x.start,x.stop)+.5)/PX-38)/.4).astype(int)[None];ck=((X+Y)%2)[...,None];b=tint(tex('white_plaster_02',r,1.5),'#ffffff',.5,0);put(r,(hx('#d9d5c8')*ck+hx('#54736f')*(1-ck))*t*(.62+.36*b)*(.9+.2*noise(r,.8,15)[...,None]),.6*(1-l*.8))
r=RM['garage'];b=tint(tex('concrete_floor_02',r,1.6),'#83817c',.6,.12);put(r,b*(.80+.38*noise(r,1.8,16,5)[...,None]),.24)
def gar(d,k,q):
    y_='#d9a032';R=np.random.default_rng(8)
    for x in(39.2,42.1,45.7,48.95 if 0 else 49.0):d.rectangle(q(x,26.6,x+.1,32.4),fill=y_)
    d.rectangle(q(39.2,32.3,42.2,32.4),fill=y_) if 0 else None
    for i in range(20):d.polygon(q(42.0+.2*i,33.75)+q(42.1+.2*i,33.55)+q(42.2+.2*i,33.55)+q(42.1+.2*i,33.75),fill=y_ if i%2==0 else '#1f2022')
    f=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',int(.9*k));d.text(q(43.2,28.4),'02',font=f,fill='#d9d2c299')
    for _ in range(16):
        x,y=R.choice([40.6,47.4,44])+R.normal()*.7,29+R.normal()*2;s=.1+R.random()*.4;d.ellipse(q(x-s,y-s*.8,x+s,y+s*.8),fill='#17171966')
    d.rectangle(q(43.4,24.6,45.4,24.9),fill='#2a2c2f',outline='#8a8c8e',width=5);[d.line(q(43.5+.1*i,24.63,43.5+.1*i,24.87),fill='#74777a',width=5) for i in range(19)]
over(r,gar,.55)
def tyr(d,k,q):
    for x0 in(43.0,44.6):
        p=[];[p.extend(q(x0+.15*math.sin(i*.35)+(.02*i if i>10 else 0),33.9-i*.32)) for i in range(26)];d.line(p,fill='#1f1f2166',width=int(.2*k),joint='curve')
over(r,tyr,.8)
# thresholds under the openings
def thr(d,k,q):
    for o in M['ops']:
        x0,y0,x1,y1=o['bx'];c={'door':'#6d7278','gate':'#4a4d52','win':'#8a8f94','brk':'#5a5650'}[o['k']];d.rectangle(q(x0,y0,x1,y1),fill=c)
        if o['k']=='door':
            for i in range(3):d.line(q(x0+(x1-x0)*(i+1)/4,y0,x0+(x1-x0)*(i+1)/4,y1) if o['v'] else q(x0,y0+(y1-y0)*(i+1)/4,x1,y0+(y1-y0)*(i+1)/4),fill='#a9afb5',width=4)
over(A,thr,.2,.4)
# leaves and paper
def lit(d,k,q):
    R=np.random.default_rng(12)
    for _ in range(420):
        t=[(12,37.8),(23.2,38.2),(35,38.2),(47.4,37.8),(2.4,18),(54.4,12.8)][R.integers(6)];x,y=t[0]+R.normal()*2.2,t[1]+R.normal()*1.6
        if 10<x<50 and 6<y<34:continue
        a=R.random()*6.28;s=.05+R.random()*.05;c=['#c0702a','#a8522a','#8a7a2e','#d09a3a','#6a6a2e'][R.integers(5)];d.polygon(q(x+math.cos(a)*s,y+math.sin(a)*s)+q(x+math.cos(a+1.6)*s*.5,y+math.sin(a+1.6)*s*.5)+q(x-math.cos(a)*s,y-math.sin(a)*s)+q(x+math.cos(a-1.6)*s*.5,y+math.sin(a-1.6)*s*.5),fill=c)
    for _ in range(34):
        r=[(21,14.4,15,2.4),(20.8,6.8,8,2.4),(3,1,48,3),(52.4,6,3,30),(1,5,6,32)][R.integers(5)];x,y=r[0]+R.random()*r[2],r[1]+R.random()*r[3];a=R.random()*6.28;p=[]
        for sx,sy in((-.08,-.115),(.08,-.115),(.08,.115),(-.08,.115)):p+=q(x+sx*math.cos(a)-sy*math.sin(a),y+sx*math.sin(a)+sy*math.cos(a))
        d.polygon(p,fill='#ded8c8');d.line(p[:4],fill='#a09a8c',width=3)
over(A,lit,.0)
C=paint(np.clip(C,0,1),3,.72,1.10,1.05)
G=np.clip(G+(vnoise(H,W,30,77,5)-.5)*.22*(G>.1),0,1)
save(C,'out/floor.png');save(np.repeat(G[...,None],3,2)[::2,::2],'out/gloss.png');Image.fromarray((C*255).astype('u1')).resize((1680,1200),Image.LANCZOS).save('out/floor_s.jpg',quality=88);print(C.shape)
