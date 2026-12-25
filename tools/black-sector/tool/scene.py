# puts the furniture into the rooms: out/scene.npz (all triangles in the world), out/scene.json (models + places), atlas
import json,math,sys,os,numpy as np
from PIL import Image
M=json.load(open('out/map.json'));PI=math.pi
DIRS=['out/own','out/ph'];MD={}
def md(n):
    if n not in MD:
        d=next(d for d in DIRS if os.path.exists(f'{d}/{n}.raw.npz'));z=np.load(f'{d}/{n}.raw.npz');T=np.fromfile(f'{d}/{n}.idx','<u4').reshape(-1,3);u,inv=np.unique(T,return_inverse=True);V=z['V'][u].astype(float);V[:,1]=V[:,1] if n in KEEPH else np.minimum(V[:,1],1.62*1.0 if V[:,1].max()<3 else 99);MD[n]=dict(n=n,V=V,N=z['N'][u].astype(float),U=z['U'][u].astype(float),T=inv.reshape(-1,3),col=z['col'],rm=z['rm'],mask=bool(z['mask']) and n in LEAF);m=MD[n];m['lo'],m['hi']=V.min(0),V.max(0)
    return MD[n]
KEEPH={'palm','palmS','vdoor','shelf','duct'};LEAF={'palm','palmS','cal1','plantC','pot4','fext'}
I=[]# instances: model, x, y(height), z, ry, sx, sy, sz, flags
def put(n,x,y,h=0,r=0,s=1,sy=None,sz=None,rx=0):md(n);s=float(s);I.append([n,x,h,y,r,s,float(sy if sy is not None else s),float(sz if sz is not None else (s if sy is None else s)),rx])
def grp(x,y,r):# a corner of a desk etc: local (right, front) -> world
    c,s=math.cos(r),math.sin(r)
    def f(n,lx,ly,h=0,a=0,k=1,**o):put(n,x+c*lx+s*ly,y-s*lx+c*ly,h,r+a,k,**o)
    return f
def fit(n,x,y,r,w,d,h=None,turn=0,hh=0):# put a model with the size of the box it stands for
    m=md(n);a,b=m['lo'],m['hi'];sz=b-a;W,D=(d,w) if turn%2 else (w,d);sx,sz_=W/sz[0],D/sz[2];sy=(h/sz[1]) if h else (sx+sz_)/2;R=r+turn*PI/2;c=(a+b)/2;cx,cz=c[0]*sx,c[2]*sz_;co,si=math.cos(R),math.sin(R);put(n,x-(co*cx+si*cz),y-(-si*cx+co*cz),hh-a[1]*sy,R,sx,sy=sy,sz=sz_)
R_=np.random.default_rng(4)
def wallnear(x,y,dx,dy,q=1.2):# is there a wall behind?
    for a,b,c,d,e in M['walls']:
        for t in(.3,.6,.9,1.2):
            if a-.02<=x+dx*t*q/1.2<=c+.02 and b-.02<=y+dy*t*q/1.2<=d+.02:return t
    return 9
def face(x,y,r,w,d):# turn the back to the wall
    A=[0,PI] if not r&1 else [PI/2,-PI/2];D=[(math.sin(a),math.cos(a)) for a in A];s=[wallnear(x,y,-u,-v) for u,v in D];return A[0] if s[0]<=s[1] else A[1]
FL={}# hand-made turns for single things (index -> angle)
def desk(f,seat=1,mon=0,mess=1):
    f('mon%d'%mon,-.05,-.14,.757,R_.uniform(-.15,.15));f('keyb',-.08,.14,.757,R_.uniform(-.06,.06));f('phone',.52,-.12,.757,-.3)
    if mess:f('papers',-.52,.08,.757,R_.uniform(-.5,.5));(f('folder',.50,.18,.757,R_.uniform(-.4,.4)) if R_.random()<.6 else f('laptop',.42,.12,.757,PI-.3,.62))
    if seat:f('ochair',R_.uniform(-.12,.12),.50,0,PI+R_.uniform(-.5,.5))
nd=0
for i,(k,x,y,r) in enumerate(M['props']):
    w,d,h=M['PK'][k];a=FL.get(i,face(x,y,r,w,d));f=grp(x,y,a)
    if k=='desk':
        fit('desk',x,y,a,1.9,.95,.79);f('mon1',-.35,-.18,.79,.2);f('mon2',.25,-.2,.79,-.15);f('keyb',-.05,.12,.79);f('phone',.72,-.1,.79);f('papers',-.72,.1,.79,.3);f('lamp',.74,-.28,.88,.6,.62);f('ochair',.0,.62,0,PI+.25)
    elif k=='desk2':put('desk2',x,y,0,a);desk(f,1,nd%3);nd+=1
    elif k=='sofa':fit('sofa',x,y,a,w,d,h)
    elif k=='sofa3':fit('sofa3',x,y,a,w,d,.9)
    elif k=='arm':fit('arm',x,y,a,w,d,.98)
    elif k=='ctab':fit('ctab',x,y,a,w,d,h,turn=1);f('books',-.28,.0,.40,.4,.7);f('vaseA',.30,.05,.40,0,.7)
    elif k=='cab':fit('cab',x,y,a,w,d);f('folder',-.25,0,1.50 if 0 else .98,.2);
    elif k=='lowcab':fit('lowcab',x,y,a,w,d,h);f('tv',-.55,0,.70,.0,.8);f('vaseB',.7,0,.70,0,.7);f('books',.05,0,.70,0,.8)
    elif k=='shelf':fit('bshelf',x,y,a,w,d);[f('books',-.38,.0,.30+.36*q,0,.72) for q in range(3)];[f('folder',.25,0,.30+.36*q,.2,.9) for q in range(3)]
    elif k=='shelf2':
        fit('shelf2',x,y,a,w,d);f('tbox',-.7,0,.88,.1);f('cbox',-.2,0,.50,.2);f('cbox',.55,0,.88,-.2);f('gen',.55,0,.12,0,.7);f('pcrate',-.7,.0,.12,.05,1.1)
    elif k=='plant':put('treepot',x,y,0,0,.58,sy=.8,sz=.58);put('palm',x,y,.36,R_.uniform(0,6),.72)
    elif k=='plantbox':
        put('plantb',x,y,0,a,1,sy=.86,sz=1);[f('cal1',-.80+.53*q,R_.uniform(-.06,.06),.44,R_.uniform(0,6),R_.uniform(.95,1.2)) for q in range(4)]
    elif k in('lockers','gold','cash','vtable','safe','rack','ups','cooler','ktable','fridge','kitchen','vend','copier','pillar','reception'):put({'safe':'safe'}.get(k,k),x,y,0,a)
    elif k=='kiosk':put('atm',x,y,0,a)
    elif k=='bench':put('bench2',x,y,0,0 if not r&1 else a)
    elif k=='teller':
        put('teller',x,y,0,0);g=grp(x,y,PI);g('mon0',.45,.0,.76,.1,.9);g('keyb',.45,.26,.76,0,.9);g('till',-.40,.08,.76,.0,.7);g('ochair',.35,.72,0,PI+R_.uniform(-.4,.4))
    elif k=='guard':put('guardd',x,y,0,0)
    elif k=='arch':put('archp',x,y,0,0)
    elif k=='vdoor':put('vdoor',x,y,0,0)
    elif k=='car':put('carA' if x<30 or x>45 else 'carB',x,y,0,PI/2 if not r&1 else 0,1)
    elif k=='pol':put('carP',x,y,0,PI/2)
    elif k=='van':put('van',x,y,0,-PI/2 if not r&1 else (PI if x>50 else 0))
    elif k=='carc':fit('carc',x,y,0,1.8,4.4,1.41)
    elif k=='chest':fit('cart',x,y,a,w,d,.98);f('tbox',.2,0,.90,.3);f('chestS',-.3,0,.88,0,.62)
    elif k=='tyres':[put('tyre',x+q*.0,y,0,0) for q in()];[put('tyre',x+dx,y+dy,.09+.17*q,R_.uniform(0,6),.92,rx=PI/2) for dx,dy,n in((-.27,-.27,4),(.27,-.2,5),(0,.28,3)) for q in range(n)]
    elif k=='crate':[f('crateW',dx,0,.46*q,0,1.02) for dx in(-.3,.3) for q in range(2)] if i%2 else [f('crateW',dx,0,.46*q,0,1.02) for dx in(-.3,.3) for q in range(2)]
    elif k=='pallet':
        put('palletw',x,y,0,a);[f('cbox',-.36+.40*p,-.28+.5*q,.12+.35*z+.01,R_.uniform(-.1,.1),1.02) for z in range(3) for p in range(3) for q in range(2) if z<2 or R_.random()<.6]
    elif k=='barrier':fit('barrier',x,y,a,w,d,.95)
    elif k=='bin':fit('binT',x,y,a,w,d,h)
    elif k=='trash':put('dump',x,y,0,a);[put('bag',x+dx,y+dy,0,R_.uniform(0,6),R_.uniform(.8,1.1)) for dx,dy in((-1.1,.35),)]
    elif k=='elbox':fit('elbox',x,y,a,w,d,1.2)
    elif k=='ac':fit('ac',x,y,a,w,d,h)
    elif k=='tree':put('treepot',x,y,0,0,.95,sy=1,sz=.95);put('palm',x,y,.48,R_.uniform(0,6),1.35,sy=1.15,sz=1.35)
    elif k=='conf':pass
    else:print('no model for',k)
# ---- small things that only decorate
N=0;S_=PI;E=PI/2;W=-PI/2 # which way the front looks
def wall(n,x,y,h,r,k=1):put(n,x,y,h,r,k)
# lobby
wall('tvw',24.6,20.14,.62,0,.95);wall('tvw',33.4,20.14,.62,0,.95);wall('clock',29.0,20.14,1.42,0,1.2) if 0 else None
wall('pic2',22.0,20.13,1.06,0,1.1);wall('pic2',36.0,20.13,1.06,0,1.1);wall('cam',20.35,20.35,1.40,-PI*.75);wall('cam',37.65,33.6,1.40,PI*.25)
wall('fext',26.9,20.28,.0,0,.9);wall('fext',37.72,29.4,0,W,.9);put('wet',33.0,28.0,0,.5);put('stanch',27.2,31.6);put('stanch',27.2,33.0);put('stanch',30.8,31.6 if 0 else 33.0);put('belt',27.2,32.3,0,PI/2,1.4)
put('pot4',29.9,26.75,1.06,0,.9);put('mon0',28.3,26.35,.76,PI,.9);put('mon2',29.6,26.35,.76,PI,.9);put('keyb',28.3,26.12,.76,PI,.9);put('ochair',28.6,25.7,0,.3);put('ochair',29.8,25.75,0,-.4)
# cash hall
wall('clock',29.0,14.13,1.38,0,1.25);wall('pic1',25.6,14.13,1.0,0);wall('pic1',33.6,14.13,1.0,0);wall('board',26.6,14.55,0,0,.8);put('folder',20.75,17.0,0,.4);put('pcrate',29.3,14.55,0,.2);put('cbox',30.1,14.5,0,-.2);put('papers',28.8,16.4,.0,.7);put('papers',30.4,18.9,0,1.9);wall('fext',20.3,18.9,0,E,.9)
for q in(21.6,24.0,26.4,31.6,34.0,36.4):put('stanch',q,18.95)
for q in(22.8,25.2,32.8,35.2):put('belt',q,18.95,0,0,2.34)
# corridor
wall('pic2',25.8,10.13,1.05,0);wall('pic1',31.4,10.13,1.0,0);wall('pic1',36.2,10.13,1.0,0);wall('fext',37.72,10.5,0,W,.9);wall('cam',20.35,13.6,1.40,PI*.8);wall('pbox',23.2,10.18,1.1,0,1);put('wet',34.0,12.2,0,1.2)
# vault
wall('cam',10.4,6.5,1.42,-2.4);wall('clock',19.2,6.16,1.3,0);put('cbox',19.2,15.3,0,.3,.9);put('folder',15.2,9.75,.96,.4,.9);put('barch',16.4,10.7,0,.5);put('cbox',10.7,12.0,0,.1);put('pcrate',10.7,16-.55,0,0)
# guard room
wall('board',14.0,16.42,0,0,.72);wall('tvw',11.6,16.14,.7,0,.7);wall('med',13.0,23.85,1.0,PI,.8);wall('fext',19.72,20.5,0,W,.9);put('schair',13.2,18.4,0,-1.1);put('mono',15.0,18.8,0,1.4);put('micro',11.0,20.0 if 0 else 23.5,1.63,PI,.55) if 0 else None;put('laptop',12.6,21.6,.79,2.9,.62)
# lounge
wall('pic2',12.6,24.13,1.05,0,1.2);wall('pic2',17.2,24.13,1.05,0,1.2);wall('pic1',11.0,24.13,1.0,0) if 0 else None;put('vaseB',10.6,27.0,0,0,1.0);put('bust',19.35,26.6,.0,W,1);put('lounge',17.0,26.6,0,-2.3);put('books',13.7,28.6,.40,.3,.7)
# office, boss
wall('board',25.0,9.6,0,PI,.8) if 0 else None;wall('pic1',22.6,6.13,1.0,0);wall('clock',28.2,6.13,1.3,0);put('binT',0,0,0) if 0 else None;wall('pic2',32.0,6.13,1.05,0,1.1);wall('pic1',36.6,6.13,1.0,0);put('bust',30.45,8.0 if 0 else 9.6,0,E,1.1);put('lounge',34.2,8.6,0,2.4,.9);put('cbox',29.5,6.5,0,.2)
# server room
put('duct',44.0,15.62,.55,PI,.9) if 0 else None;wall('tvw',41.6,6.14,.66,0,.95);wall('pbox',48.6,6.18,.95,0,1.2);wall('fext',49.72,8.2,0,W,.9);wall('cam',49.6,6.4,1.4,2.4);put('tbox',45.4,13.6,0,.6);put('laptop',43.4,12.9 if 0 else 13.3,0,.6,.7);put('cone',43.0,15.4);put('cbox',39.0,13.3,0,.2);put('cbox',39.05,13.3,.34,.5,.8)
# kitchen
wall('clock',44.0 if 0 else 45.8,16.13,1.3,0);wall('micro',41.8,16.5,.93,0,.55);wall('pic1',49.0,16.13,1.0,0)
for x,y,r in((40.9,19.45,0),(42.3,19.45,.2),(40.9,20.95,PI),(42.4,20.95,PI-.2),(45.85,18.7,E),(45.85,20.0,E+.2),(47.35,18.8,W),(47.35,20.1,W-.3)):put('schair',x,y,0,r,.92)
put('pcrate',48.9,21.4,0,.3);put('bag',39.0,21.8,0,.4,.8)
# garage
put('tyre',43.2,24.0,.30,0,1);put('cone',42.4,33.4);put('cone',45.7,33.4);put('gen',38.7,32.9,0,E,.95);put('tbox',44.0,26.6,.93,.4);put('cbox',49.3,26.0,0,.2);put('cbox',49.25,26.6,0,-.1);put('cbox',49.3,26.3,.35,.4,.9);put('elbox',49.55,25.6,0,W,.0) if 0 else None;wall('fext',49.72,31.4,0,W,.9);wall('pbox',45.0,23.18,1.0,0,1.1) if 0 else None;put('scart',43.7,32.6 if 0 else 24.6,0,0,.0) if 0 else None
# fuse boxes on the wall (they switch the light)
for x,y,nx,ny in M['fuse']:put('pbox',x+nx*.02,y+ny*.02,.95,math.atan2(nx,ny),1.25)
# street
for x in(24.6,25.8,32.2,33.4):put('bollard',x,35.7)
for x in(41.4,46.6):put('bollard',x,34.9)
for x,y in((25.0,37.9),(27.4,38.0),(30.4,37.5),(32.9,37.3),(8.2,28.8),(6.6,14.9),(53.9,9.9)):put('cone',x,y,0,x)
put('hyd1',20.4,35.3,0,0,1);put('hyd1',50.9,30.8,0,E,1);put('bench',16.6,34.9,0,0,1.2);put('bench',38.0,34.9,0,0,1.2);put('manh',29.0,38.9,.0,.3);put('manh',4.6,30.0,.0,1.1);put('manh',53.6,24.8,0,.2);put('manh',24.6,1.6,0,.7)
put('bag',9.6,8.6,0,1);put('bag',9.5,6.2,0,2,.9);put('bag',30.0,5.3,0,.3);put('cbox',30.6,5.5,0,.4);put('tyre',52.0,20.4,.09,0,1,rx=PI/2);put('pcrate',51.0,24.0,0,.5);put('pcrate',51.05,24.0,.25,.2);put('duct',14.6,5.60,.65,0,.95) if 0 else None;put('ac',16.0,5.62,.35,PI,1.0);put('ac',40.6,5.62,.35,PI,1);put('elbox',22.6,5.6,0,PI,.9);put('mono',31.0,5.0,0,2.0);put('pbox',9.80,30.6,1.0,W,1.2);put('cam',26.8,34.25,1.42,.5);put('cam',31.2,34.25,1.42,-.5)
put('atm',21.2,34.52,0,0);put('plantb',36.9 if 0 else 39.6,34.62,0,0,.9,sy=.86,sz=.9);[put('cal1',39.6-.7+.47*q,34.62,.44,q*2.1,1.05) for q in range(4)];put('plantb',18.9,34.62,0,0,.9,sy=.86,sz=.9);[put('cal1',18.9-.7+.47*q,34.62,.44,q*1.7,1.05) for q in range(4)]
# ================= world triangles + atlas =================
USE=sorted({i[0] for i in I}|{'device','drone','shieldp','planks','steelb','charge','leaf','leafg','slat','barrier'});[md(n) for n in USE]
def mat(q):
    n,x,h,y,r,sx,sy,sz,rx=q;c,s=math.cos(r),math.sin(r);Y=np.array([[c,0,s],[0,1,0],[-s,0,c]]);cx,sx_=math.cos(rx),math.sin(rx);X=np.array([[1,0,0],[0,cx,-sx_],[0,sx_,cx]]);return Y@X@np.diag([sx,sy,sz]),np.array([x,h,y])
if __name__=='__main__':
    # atlas: squares by size, biggest first
    AW=2048;SZ={n:MD[n]['col'].shape[0] for n in USE};SMALL={'cone','stanch','belt','bollard','keyb','phone','papers','folder','charge','drone','slat','treepot','plantb','palletw','archp','ochair','bench2','guardd','copier','shieldp','lockers','gold','cash','safe','cooler','ups','fridge','kitchen','ktable','desk2','mon0','mon1','mon2','leaf','leafg','planks','steelb','device'};HI={'vdoor','reception','teller','van','vend','atm','tvw','pillar','rack','lockers','leaf','planks','carP'}
    for n in SMALL&set(USE):SZ[n]=min(SZ[n],128)
    for n in HI&set(USE):SZ[n]=256
    for n in('palm',):SZ[n]=512
    od=sorted(USE,key=lambda n:-SZ[n]);free=[(0,0,AW)];at=np.zeros((AW,AW,4),np.uint8);am=np.zeros((AW,AW,3),np.uint8);RC={};sh={}
    cell={}
    def key(n):return n
    def alloc(s):
        free.sort(key=lambda q:q[2]);q=next(q for q in free if q[2]>=s);free.remove(q);x,y,S=q
        while S>s:S//=2;free.extend([(x+S,y,S),(x,y+S,S),(x+S,y+S,S)])
        return x,y
    share={'palmS':'palm','carB':None}
    for n in od:
        s=SZ[n];x,y=alloc(s);RC[n]=(x,y,s);c=Image.fromarray((np.clip(MD[n]['col'],0,1)*255).astype('u1'))
        a=np.asarray(c.resize((s,s),Image.LANCZOS)).copy()
        if not MD[n]['mask']:a[...,3]=255
        at[y:y+s,x:x+s]=a;rq=MD[n]['rm'].copy();rq[...,0]*=1 if os.path.exists(f'out/own/{n}.raw.npz') else 0;am[y:y+s,x:x+s]=np.asarray(Image.fromarray((np.clip(rq,0,1)*255).astype('u1')).resize((s,s),Image.LANCZOS))
    if any(MD[n]['mask'] for n in USE):# colour under the holes of leaves: spread so that edges are not black
        pass
    Image.fromarray(at).save('out/atlas.png');Image.fromarray(am).save('out/atlas_m.png');print('atlas used',sum(s*s for s in SZ.values())/AW**2)
    P=[];Nn=[];mk=[];tot=0;tri=0;inst=[]
    for q in I:
        m=MD[q[0]];A,t=mat(q);V=m['V']@A.T+t;Nr=m['N']@np.linalg.inv(A);Nr/=np.linalg.norm(Nr,axis=1,keepdims=True)+1e-9;inst.append((tot,len(V)));P.append(V);Nn.append(Nr);mk.append(m['T']+tot);tot+=len(V);tri+=len(m['T'])
    V=np.concatenate(P).astype('f4');Nr=np.concatenate(Nn).astype('f4');T=np.concatenate(mk).astype('i4');cl=np.concatenate([np.tile((MD[q[0]]['col'][...,:3]**2.2).reshape(-1,3).mean(0),(len(MD[q[0]]['T']),1)) for q in I]).astype('f4');leaf=np.concatenate([np.full(len(MD[q[0]]['T']),MD[q[0]]['mask']) for q in I])
    np.savez('out/scene.npz',V=V,N=Nr,T=T,cl=cl,leaf=leaf);json.dump(dict(I=I,RC=RC,use=USE,mask=[n for n in USE if MD[n]['mask']]),open('out/scene.json','w'));print('instances',len(I),'verts',tot,'tris',tri,'models',len(USE),'model verts',sum(len(MD[n]['V']) for n in USE))
    b=np.array([V[a:a+n].max(0) for a,n in inst]);
    import collections;c=collections.Counter()
    for q in I:c[q[0]]+=len(MD[q[0]]['T'])
    print(c.most_common(16))
