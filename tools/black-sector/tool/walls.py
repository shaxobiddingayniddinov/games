# walls: picture strips (out/walls.png) and the wall mesh (out/walls.npz)
import json,sys,math,numpy as np
from PIL import Image,ImageDraw
sys.path.insert(0,'tool');from pic import *
M=json.load(open("out/map.json"));W,H=1024,1792;im=np.zeros((H,W,3),np.float32);K=128;SH=128 # 8 m wide, a strip is 1.6 m high
IDS=[r['id'] for r in M['rooms']]+['ext']
def plaster(n,c,amt=.6,seed=0):
    a=load(f'ph/t/{n}_d.jpg',512);a=np.tile(a,(1,2,1))[:SH*2,:W];l=a@np.array([.3,.59,.11],np.float32);l=l/l.mean();l=np.asarray(Image.fromarray((np.clip(l/2,0,1)*255).astype('u1')).resize((W,SH),Image.LANCZOS),np.float32)/127.5;return hx(c)[None,None]*(l[...,None]**amt)
def strip(k,c,f,tx='painted_plaster_wall',amt=.7):
    b=plaster(tx,c,amt);S=2;i=Image.new('RGBA',(W*S,SH*S),(0,0,0,0));d=ImageDraw.Draw(i)
    X=lambda m:m*K*S;Y=lambda h:(1.6-h)/1.6*SH*S # metres
    def R(x0,h0,x1,h1,c,**o):x1>x0+.02 and d.rectangle([X(x0),Y(h1),X(x1)-1,Y(h0)-1],fill=c,**o)
    f(d,R,X,Y);a=np.asarray(i.resize((W,SH),Image.LANCZOS),np.float32)/255;n=vnoise(SH,W,40,k+3,5,1)[...,None];al=a[...,3:];o=b*(1-al)+a[...,:3]*al;o*=(.90+.2*n);g=np.linspace(1.06,.80,SH)[:,None,None];im[k*SH:(k+1)*SH]=np.clip(o*g,0,1)
def panels(R,n,h0,h1,c,lt,dk):
    for i in range(n):
        w=8/n;a,b=i*w+.09,(i+1)*w-.09;R(a,h0,b,h1,dk);R(a+.02,h0,b,h1-.02,lt);R(a+.02,h0+.02,b-.02,h1-.02,c)
br='#c1954a'
def vault(d,R,X,Y):
    for i in range(8):R(i,0,i+1,1.6,['#6b747f','#646d78'][i%2]);R(i,0,i+.02,1.6,'#2a2e34');[d.ellipse([X(i+u)-5,Y(h)-5,X(i+u)+5,Y(h)+5],fill='#aab3bd') for u in(.1,.9) for h in(.3,.8,1.3)]
    R(0,1.0,8,1.03,'#2a2e34');R(0,0,8,.16,'#26292e');[d.polygon([(X(.2*i),Y(0)),(X(.2*i+.1),Y(.14)),(X(.2*i+.2),Y(.14)),(X(.2*i+.1),Y(0))],fill='#d99a2c') for i in range(40)]
def guard(d,R,X,Y):R(0,0,8,.95,'#5d6b66');R(0,.95,8,1.01,'#c8842c');R(0,0,8,.12,'#2b2f31');[R(i*2,0,i*2+.03,1.6,'#4a5450') for i in range(4)]
def lounge(d,R,X,Y):
    R(0,0,8,1.6,'#2f5558')
    for i in range(20):
        for j in range(5):x,y=X(.2+.4*i+(.2 if j%2 else 0)),Y(.38+.3*j);d.ellipse([x-13,y-22,x+13,y+22],outline='#5e8a88',width=4);d.ellipse([x-5,y-9,x+5,y+9],fill='#5e8a88')
    R(0,0,8,.62,'#5c3a24');panels(R,10,.12,.54,'#6b452b','#8a5c3a','#3a2314');R(0,.62,8,.68,'#8a5c3a');R(0,0,8,.09,'#33200f')
def office(d,R,X,Y):R(0,.0,8,.10,'#3a4450');R(0,.86,8,.98,'#4f7396');[R(i*1.6,0,i*1.6+.02,1.6,'#aab2b8') for i in range(5)]
def boss(d,R,X,Y):R(0,0,8,1.6,'#54321d');panels(R,8,.14,.86,'#643d25','#8a5936','#2e1a0d');panels(R,8,.98,1.54,'#5c3821','#80512f','#2e1a0d');R(0,.90,8,.94,br);R(0,0,8,.10,'#2a180c')
def hall(d,R,X,Y):R(0,0,8,.74,'#6f6455');panels(R,10,.14,.66,'#7b6f5f','#9a8c78','#4a4136');R(0,.74,8,.80,'#a8987f');R(0,0,8,.10,'#38322a')
def cash(d,R,X,Y):R(0,0,8,.98,'#6b4228');panels(R,10,.14,.90,'#7a4c2e','#9c6840','#3c2212');R(0,.98,8,1.04,br);R(0,0,8,.10,'#33200f')
def lobby(d,R,X,Y):
    R(0,0,8,1.08,'#cbb99a');[R(i,.18,i+.015,1.08,'#8d7c60') for i in range(8)];R(0,.62,8,.635,'#8d7c60');R(0,1.08,8,1.14,br);R(0,0,8,.18,'#2f3a34');R(0,.18,8,.20,br);rg=np.random.default_rng(3)
    for _ in range(26):
        x,h=rg.random()*8,.2+rg.random()*.8;p=[]
        for _ in range(8):p.append((X(x),Y(min(1.06,max(.2,h)))));x+=.06;h+=(rg.random()-.5)*.14
        d.line(p,fill='#a08c6caa',width=2)
def server(d,R,X,Y):[R(i,0,i+1,1.6,['#8f9da8','#98a6b0'][i%2]) for i in range(8)];[R(i,0,i+.02,1.6,'#4c5862') for i in range(8)];R(0,1.16,8,1.24,'#2f7fae');R(0,0,8,.14,'#39434c')
def kitchen(d,R,X,Y):
    R(0,0,8,1.12,'#b7b9b0')
    for j in range(10):
        for i in range(41):x=i*.2-(.1 if j%2 else 0);R(max(0,x+.006),.12+j*.1+.006,min(8,x+.194),.12+j*.1+.094,['#dcded6','#d3d6ce','#e4e5de'][(i*7+j*3)%3])
    R(0,1.12,8,1.18,'#54736f');R(0,0,8,.12,'#3f5a56')
def garage(d,R,X,Y):R(0,.0,8,.50,'#54575a');[d.polygon([(X(.4*i),Y(.52)),(X(.4*i+.2),Y(.74)),(X(.4*i+.4),Y(.74)),(X(.4*i+.2),Y(.52))],fill='#d9a032') for i in range(20)];R(0,.50,8,.52,'#222');R(0,.74,8,.76,'#222');[R(i*2,0,i*2+.02,1.6,'#4a4c4e') for i in range(4)]
def ext(d,R,X,Y):
    for j in range(4):
        for i in range(11):x=i*.8-(.4 if j%2 else 0);R(max(0,x+.012),.34+j*.32+.012,min(8,x+.788),.34+j*.32+.308,['#b59b78','#a98f6d','#bfa684','#ab9270'][(i*5+j*3)%4])
    R(0,0,8,.34,'#4c4a48');R(0,.32,8,.36,'#6d6963');[R(i*1.0,0,i+.015,.33,'#302f2e') for i in range(8)]
BASE=dict(vault='#626b76',guard='#8d9a92',lounge='#2f5558',office='#c6cbcd',boss='#54321d',hall='#d3c8b4',cash='#d8c8a8',lobby='#d8c6a2',server='#94a2ac',kitchen='#a9c4bb',garage='#8a8884',ext='#7d6a50')
for i,k in enumerate(IDS):strip(i,BASE[k],globals()[k],'painted_plaster_wall' if k not in('garage','ext','vault') else 'concrete_wall_006',.5 if k!='ext' else .4)
# caps, trims, broken wall
y0=12*SH;n=vnoise(64,W,18,5,4,1)[...,None];cap=hx('#1b1f25')[None,None]*(.8+.4*n);cap[:7]=hx('#6a727c');cap[-7:]=hx('#454c55');im[y0:y0+64]=cap
for i,c in enumerate(('#3b2f26','#59626b','#c9bda6','#d99a2c','#22262b','#b98d43','#8d99a3','#efe8d8')):im[y0+64:y0+128,i*128:(i+1)*128]=hx(c)*(.9+.2*vnoise(64,128,14,i,3)[...,None])
y1=13*SH;b=plaster('white_plaster_02','#b9ab93',.9);S=2;i=Image.new('RGBA',(W*S,SH*S),(0,0,0,0));d=ImageDraw.Draw(i);rg=np.random.default_rng(9)
for j in range(12):
    for q in range(34):
        x=q*.25-(.12 if j%2 else 0);cx=(x%2)-1.0;
        if abs(cx)+abs(j*.133-.8)*.7+rg.random()*.28<.72:d.rectangle([x*256+5,SH*S-(j+1)*21+3,(x+.25)*256-5,SH*S-j*21-3],fill=['#8f5138','#9c5c40','#7d4630'][rg.integers(3)])
for x in(1,3,5,7):
    for a in range(9):
        p=[(x*256,SH)];an=a*.7+rg.random()*.4;
        for s in range(7):p.append((p[-1][0]+math.cos(an)*26,p[-1][1]+math.sin(an)*20));an+=(rg.random()-.5)*.9
        d.line(p,fill='#3a3028',width=5)
a=np.asarray(i.resize((W,SH),Image.LANCZOS),np.float32)/255;im[y1:y1+SH]=np.clip(b*(1-a[...,3:])+a[...,:3]*a[...,3:],0,1)
o=paint(np.clip(im,0,1),2,.6,1.08,1.04);save(o,'out/walls.png')
# ---------- mesh ----------
P=[];N=[];U=[];I=[];CC=[]
def rm(x,y):
    for i,r in enumerate(M['rooms']):
        a=r['r']
        if a[0]<=x<a[0]+a[2] and a[1]<=y<a[1]+a[3]:return i
    return 11
walls=M['walls'];ST=.25;SV=(0,.12,.45,.95,1.35,1.6);VT=lambda s,h:(s*SH+2+(SH-4)*(1-h/1.6))/H
mean=[np.power(o[i*SH:(i+1)*SH],2.2).reshape(-1,3).mean(0) for i in range(13)]
def quad(p,n,uv,c):
    b=len(P);P.extend(p);N.extend([n]*4);U.extend(uv);CC.extend([c]*2);e1=np.subtract(p[1],p[0]);e2=np.subtract(p[2],p[0]);f=np.dot(np.cross(e1,e2),n)>0;I.extend([(b,b+1,b+2),(b,b+2,b+3)] if f else [(b,b+2,b+1),(b,b+3,b+2)])
def grid(ax,c,a,b,sg,strip):# a wall side: ax 'x' = plane x=c along y
    n=max(1,int(round((b-a)/ST)));b0=len(P);nr=(sg,0,0) if ax=='x' else (0,0,sg)
    for i in range(n+1):
        t=a+(b-a)*i/n
        for h in SV:P.append((c,h,t) if ax=='x' else (t,h,c));N.append(nr);U.append((t/8,VT(strip,h)))
    m=len(SV)
    for i in range(n):
        for j in range(m-1):
            q=b0+i*m+j;t=[(q,q+1,q+m+1),(q,q+m+1,q+m)];e=np.cross(np.subtract(P[q+1],P[q]),np.subtract(P[q+m+1],P[q]));I.extend(t if np.dot(e,nr)>0 else [u[::-1] for u in t]);CC.extend([mean[strip]]*2)
def inw(x,y,me):return any(k!=me and w[0]-1e-4<x<w[2]+1e-4 and w[1]-1e-4<y<w[3]+1e-4 for k,w in enumerate(walls))
CV=lambda v:(12*SH+2+60*v)/H
SW=lambda k:((k+.5)*128/W,(12*SH+96)/H)
for k,(x0,y0_,x1,y1_,e) in enumerate(walls):
    y0w,y1w=y0_,y1_
    for ax,c,a,b,sg in(('x',x0,y0w,y1w,-1),('x',x1,y0w,y1w,1),('y',y0w,x0,x1,-1),('y',y1w,x0,x1,1)):
        # cut the side where another wall touches it
        n=max(1,int(round((b-a)/.05)));run=None;segs=[]
        for i in range(n):
            t=a+(b-a)*(i+.5)/n;p=(c+sg*.02,t) if ax=='x' else (t,c+sg*.02);ok=not inw(p[0],p[1],k)
            r=rm(c+sg*.3,t) if ax=='x' else rm(t,c+sg*.3)
            if b-a<.35:r=rm((x0+x1)/2+ (sg*.3 if ax=='x' else 0),(y0w+y1w)/2+(sg*.3 if ax=='y' else 0))
            if ok and run and run[2]==r:run[1]=a+(b-a)*(i+1)/n
            elif ok:run=[a+(b-a)*i/n,a+(b-a)*(i+1)/n,r];segs.append(run)
            else:run=None
        for s in segs:grid(ax,c,s[0],s[1],sg,s[2])
    # cap
    L=x1-x0>=y1w-y0w;l=(x1-x0) if L else (y1w-y0w);nn=max(1,int(l/2));d=max(0,.0)
    for i in range(nn):
        a,b=i/nn,(i+1)/nn;p=[(x0+(x1-x0)*a,1.6,y1w),(x0+(x1-x0)*b,1.6,y1w),(x0+(x1-x0)*b,1.6,y0w),(x0+(x1-x0)*a,1.6,y0w)] if L else [(x0,1.6,y0w+(y1w-y0w)*a),(x0,1.6,y0w+(y1w-y0w)*b),(x1,1.6,y0w+(y1w-y0w)*b),(x1,1.6,y0w+(y1w-y0w)*a)]
        quad(p,(0,1,0),[(l*a/8,CV(1)),(l*b/8,CV(1)),(l*b/8,CV(0)),(l*a/8,CV(0))],mean[12])
def box(x0,y0,x1,y1,h0,h1,sw,strip=None):
    u=SW(sw);q=[u]*4;c=np.power(o[12*SH+96,int((sw+.5)*128)],2.2)
    if strip is not None:uvs=lambda a,b:[(a/8,VT(strip,h0)),(b/8,VT(strip,h0)),(b/8,VT(strip,h1)),(a/8,VT(strip,h1))]
    for ax,cc,a,b,sg in(('x',x0,y0,y1,-1),('x',x1,y0,y1,1),('y',y0,x0,x1,-1),('y',y1,x0,x1,1)):
        s=(11 if rm(*( (cc+sg*.3,(a+b)/2) if ax=='x' else ((a+b)/2,cc+sg*.3)))==11 else rm(*((cc+sg*.3,(a+b)/2) if ax=='x' else ((a+b)/2,cc+sg*.3)))) if strip is not None else 0
        m=max(1,int(round((b-a)/.5)))
        for i in range(m):
            a_,b_=a+(b-a)*i/m,a+(b-a)*(i+1)/m;p=[(cc,h0,a_),(cc,h0,b_),(cc,h1,b_),(cc,h1,a_)] if ax=='x' else [(a_,h0,cc),(b_,h0,cc),(b_,h1,cc),(a_,h1,cc)]
            quad(p,(sg,0,0) if ax=='x' else (0,0,sg),q if strip is None else [(a_/8,VT(s,h0)),(b_/8,VT(s,h0)),(b_/8,VT(s,h1)),(a_/8,VT(s,h1))],c if strip is None else mean[s])
    quad([(x0,h1,y0),(x0,h1,y1),(x1,h1,y1),(x1,h1,y0)],(0,1,0),q,c)
for op in M['ops']:
    x0,y0,x1,y1=op['bx'];v=op['v'];k=op['k'];L=op['w']
    ln=lambda a,b,e,h0,h1,sw,s=None:box(x0-e,y0+a,x1+e,y0+b,h0,h1,sw,s) if v else box(x0+a,y0-e,x0+b,y1+e,h0,h1,sw,s)
    if k=='win':
        ln(0,L,0,0,.86,2,1);ln(-.04,L+.04,.05,.86,.92,2);ln(0,.05,.0,.92,1.6,4);ln(L-.05,L,.0,.92,1.6,4);n=int(round(L))
        for i in range(1,n):ln(i*L/n-.02,i*L/n+.02,-.06,.92,1.6,4)
    elif k in('door','gate'):s={'door':5 if op['dbl'] else 0,'gate':3}[k];ln(-.02,.06,.035,0,1.6,s);ln(L-.06,L+.02,.035,0,1.6,s)
np.savez('out/walls.npz',P=np.array(P,'f4'),N=np.array(N,'f4'),U=np.array(U,'f4'),T=np.array(I,'i4'),c=np.array(CC,'f4'));print('wall verts',len(P),'tris',len(I))
