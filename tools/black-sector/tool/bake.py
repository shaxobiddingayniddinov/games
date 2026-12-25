# python3 bake.py <quality 1|2>: collects everything for the light baker and turns the answer into pictures
import json,sys,subprocess,numpy as np
sys.path.insert(0,'tool')
from PIL import Image
from scipy import ndimage as nd
Q=int(sys.argv[1]);M=json.load(open('out/map.json'));S=np.load('out/scene.npz');Wl=np.load('out/walls.npz');RM={r['id']:(i,r['r']) for i,r in enumerate(M['rooms'])}
tri=[S['V'][S['T']].reshape(-1,9)];col=[S['cl']];leaf=[S['leaf'].astype('i4')]
def box(b,h0,h1,c):
    x0,z0,x1,z1=b;p=[(x0,h0,z0),(x1,h0,z0),(x1,h0,z1),(x0,h0,z1),(x0,h1,z0),(x1,h1,z0),(x1,h1,z1),(x0,h1,z1)];f=[(0,1,2,3),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)];t=[]
    for a,b_,c_,d in f:t+=[p[a]+p[b_]+p[c_],p[a]+p[c_]+p[d]]
    tri.append(np.array(t));col.append(np.tile(np.array(c)[None],(12,1)));leaf.append(np.zeros(12,'i4'))
# walls as picture triangles up to 1.6 m, plain above; inside of the walls stays closed by a thin box
tri.append(Wl['P'][Wl['T']].reshape(-1,9));col.append(Wl['c']);leaf.append(np.zeros(len(Wl['T']),'i4'))
for x0,y0,x1,y1,e in M['walls']:box((x0+.02,y0+.02,x1-.02,y1-.02),0,1.58,(.3,.3,.3));box((x0,y0,x1,y1),1.6,4.2 if e else 3.0,(.62,.56,.46))
for o in M['ops']:
    b=o['bx'];x0,y0,x1,y1=b;k=o['k'];e=o['e'];top=4.2 if e else 3.0
    if k=='win':box(b,2.35,top,(.6,.55,.45));continue
    if o['dbl'] and e:box(b,2.4,top,(.6,.55,.45));continue # glass entrance
    c=(.5,.45,.38) if k=='brk' else (.30,.18,.10) if k=='door' else (.35,.36,.38);t=.03;cx,cy=o['x'],o['y'];bb=(cx-t,y0,cx+t,y1) if o['v'] else (x0,cy-t,x1,cy+t);box(bb,0,top,c)
# lamps: room, x, y, w, d, colour, strength, height, kind
LK=2.7;L=[];A=lambda rm,x,y,w,d,c,k,h=2.98,kind=0:L.append((x,h,y,w,d,c[0]*k,c[1]*k,c[2]*k,RM[rm][0] if rm else -1,kind))
WW=(1.,.80,.52);NN=(1.,.93,.80);CC=(.78,.90,1.);BB=(.45,.72,1.);GG=(.90,1.,.86);OO=(1.,.58,.22)
for y in(22.0,27.0,32.0):
    for x in(24.2,33.8):A('lobby',x,y,2.4,.35,WW,5.2)
A('lobby',29,25.2,3.0,.5,NN,5.5);A('lobby',29,30.2,.5,.5,WW,5.5);A('lobby',28.3,26.2,.1,.1,BB,.5,1.0,1);A('lobby',20.95,25.4,0,0,OO,.9,1.1,1);A('lobby',20.95,26.6,0,0,OO,.9,1.1,1)
for x in(22.4,24.8,28.4,31.4,33.8,36.6):A('cash',x,18.4,.6,.3,WW,3.6)
for x in(23,28.4,34):A('cash',x,15.4,1.6,.3,NN,3.8)
for x in(22,25.2,28.4,31.6,34.8,37):A('hall',x,12,.45,.45,WW,3.2)
for x,y in((12.4,7.5),(15.2,9.9),(18,7.5),(12.6,13.2),(17.4,13.4)):A('vault',x,y,1.6,.25,CC,4.4)
A('vault',12.2,8.4,0,0,OO,.6,1.3,1);A('vault',19.4,10.4,0,0,OO,1.0,1.7,1)
for x,y in((12.4,19.4),(16.8,21.6)):A('guard',x,y,1.5,.3,NN,4.6)
A('guard',11.6,16.5,0,0,BB,.7,1.1,1)
for x,y in((13.4,28.4),(17.2,26.4),(17.2,31.4),(11.4,32.2)):A('lounge',x,y,.5,.5,WW,4.6)
A('lounge',19.35,24.9,0,0,OO,.5,1.1,1);A('lounge',10.7,27.0,0,0,WW,1.1,1.45,1)
for x in(22,25,28):A('office',x,8,1.2,.3,CC,3.8)
A('boss',32.6,8,.6,.6,WW,4.4);A('boss',36,7.6,.5,.5,WW,3.8)
A('server',41.2,10.5,2.6,.2,BB,2.6);A('server',47,10.5,2.6,.2,BB,2.6);A('server',44.2,14.4,1.6,.2,CC,2.0);A('server',44.2,7.4,1.2,.2,CC,1.8)
for x in(40.4,41.2,42,46.2,47,47.8):A('server',x,8.65,0,0,(.2,1.,.7),.16,1.0,1)
for x in(40.6,41.4,46.6,47.4):A('server',x,13.5,0,0,(.2,.8,1.),.16,1.0,1)
A('kitchen',41.6,20.2,.8,.4,WW,5.2,2.2);A('kitchen',46.6,19.4,.4,.8,WW,5.2,2.2);A('kitchen',42,17.4,1.6,.2,NN,2.8);A('kitchen',47.6,17.3,0,0,CC,1.0,1.1,1)
for x in(41,44.4,47.8):A('garage',x,27.6,.22,3.2,GG,4.2)
A('garage',44,32,2.0,.2,GG,3.0)
for x,y in((14.6,36.0),(38.8,36.0),(50.8,28),(50.8,9),(9.2,17),(26,4.9)):A(None,x,y,.6,.6,OO,3.4,4.2)
for x in(26.9,31.1):A(None,x,34.42,0,0,WW,1.3,1.9,1)
L=[l[:5]+tuple(q*LK for q in l[5:8])+l[8:] if False else (l[0],l[1],l[2],l[3],l[4],l[5]*LK,l[6]*LK,l[7]*LK,l[8],l[9]) for l in L]
LA=np.array(L,dtype=[('f','<f4',8),('i','<i4',2)]) if 0 else b''.join(np.array(l[:8],'<f4').tobytes()+np.array(l[8:],'<i4').tobytes() for l in L)
SUN=[-.62,.50,.86, 6.2,3.3,1.4, .62,.50,.60, .22,.32,.62]
GQ=2;fl=np.asarray(Image.open('out/floor.png').resize((M['w']*GQ,M['h']*GQ),Image.BOX),np.float32)/255;fl=fl**2.2
V=np.concatenate([S['V'],Wl['P']]);N=np.concatenate([S['N'],Wl['N']]);nv,nw=len(S['V']),len(Wl['P']);FQ,VQ=16,4
lf=np.zeros(nv,bool);lt=S['T'][S['leaf']];lf[lt.ravel()]=1;N=N.copy();N[:nv][lf]=N[:nv][lf]*.35+np.array([0,.8,.1]) # leaves: light from above
T=np.concatenate(tri).astype('<f4');C=np.concatenate(col).astype('<f4');Lf=np.concatenate(leaf).astype('<i4')
P=V+0;P[:,1]=np.maximum(P[:,1],.01)
with open('out/bake.in','wb') as f:f.write(np.array([M['w'],M['h'],len(T),GQ,len(L),len(M['rooms']),nv,nw,FQ,VQ,Q,0],'<i4').tobytes());f.write(np.array(SUN,'<f4').tobytes());f.write(T.tobytes());f.write(C.tobytes());f.write(Lf.tobytes());f.write(fl.astype('<f4').tobytes());f.write(LA);f.write(np.array([r['r'] for r in M['rooms']],'<f4').tobytes());f.write(np.concatenate([P,N],1).astype('<f4').tobytes())
print('triangles',len(T),'points',len(P));subprocess.run(['tool/bake','out/bake.in','out/bake.out'],check=True)
b=np.fromfile('out/bake.out','<f4');o=0;n=nv+nw;vl=b[:n*6].reshape(n,6);o=n*6;fw,fh=M['w']*FQ,M['h']*FQ;F=b[o:o+fw*fh*6].reshape(fh,fw,6);o+=fw*fh*6;cw,ch=fw//2,fh//2;F2=b[o:o+cw*ch*6].reshape(ch,cw,6);o+=cw*ch*6;vw,vh=M['w']*VQ,M['h']*VQ;G=b[o:].reshape(vh,vw,9)
# floor: clean the noise inside every room (walls stop the blur)
yy,xx=np.mgrid[0:fh,0:fw];X=(xx+.5)/FQ;Y=(yy+.5)/FQ;ok=np.ones((fh,fw),bool);rid=np.full((fh,fw),-1)
for x0,y0,x1,y1,e in M['walls']:ok&=~((X>x0-.03)&(X<x1+.03)&(Y>y0-.03)&(Y<y1+.03))
for op in M['ops']:
    x0,y0,x1,y1=op['bx'];ok&=~((X>x0-.02)&(X<x1+.02)&(Y>y0-.02)&(Y<y1+.02))
for i,r in enumerate(M['rooms']):a=r['r'];rid[(X>=a[0])&(X<a[0]+a[2])&(Y>=a[1])&(Y<a[1]+a[3])]=i
def nblur(I,ok,s):# blur that ignores closed cells, room by room
    out=np.zeros_like(I);
    for q in range(-1,len(M['rooms'])):
        m=(ok&(rid==q)) if I.shape[0]==fh else (ok&(rid[::2,::2]==q));ys,xs=np.where(m)
        if not len(ys):continue
        p=int(s*3)+1;sl=(slice(max(0,ys.min()-p),ys.max()+p+1),slice(max(0,xs.min()-p),xs.max()+p+1));w=nd.gaussian_filter(m[sl].astype('f4'),s)+1e-5
        for c in range(I.shape[2]):
            t=nd.gaussian_filter(I[sl][...,c]*m[sl],s)/w;out[sl][...,c][m[sl]]=t[m[sl]]
    return out
ok2=ok[::2,::2]&ok[1::2,1::2];B=nblur(F2,ok2,1.6);B=np.stack([np.asarray(Image.fromarray(np.where(ok2,B[...,c],0)).resize((fw,fh),Image.BILINEAR)) for c in range(6)],-1);wB=np.asarray(Image.fromarray(ok2.astype('f4')).resize((fw,fh),Image.BILINEAR))[...,None];B=B/np.maximum(wB,.05)
D=nblur(F,ok,.8);E=(D+B)/np.pi
# fill the closed cells with the nearest light
ix=nd.distance_transform_edt(~ok,return_distances=False,return_indices=True);E=E[ix[0],ix[1]]
R=4.0;enc=lambda a:(np.sqrt(np.clip(a/R,0,1))*255+.5).astype('u1')
Image.fromarray(enc(E[...,:3])).save('out/lm_s.png');Image.fromarray(enc(E[...,3:])).save('out/lm_l.png');np.save('out/vl.npy',enc(vl/np.pi))
okv=np.ones((vh,vw),bool);Yv,Xv=np.mgrid[0:vh,0:vw];Xv=(Xv+.5)/VQ;Yv=(Yv+.5)/VQ
for x0,y0,x1,y1,e in M['walls']:okv&=~((Xv>x0-.01)&(Xv<x1+.01)&(Yv>y0-.01)&(Yv<y1+.01))
ix=nd.distance_transform_edt(~okv,return_distances=False,return_indices=True);G=G[ix[0],ix[1]];Image.fromarray(enc(G[...,:3]/np.pi*2)).save('out/av_s.png');Image.fromarray(enc(G[...,3:6]/np.pi*2)).save('out/av_l.png');d=G[...,6:];d=nd.gaussian_filter(d,(.7,.7,0));d=d/(np.linalg.norm(d,axis=2,keepdims=True)+1e-6);Image.fromarray(((d*.5+.5)*255).astype('u1')).save('out/av_d.png')
al=np.asarray(Image.open('out/floor.png').resize((fw,fh),Image.LANCZOS),np.float32)/255;im=al**2.2*(E[...,:3]+E[...,3:])*1.35;im=np.clip((im*(2.51*im+.03))/(im*(2.43*im+.59)+.14),0,1)**(1/2.2);Image.fromarray((im*255).astype('u1')).resize((1680,1200)).save('out/lit.jpg',quality=90);print('mean light',E.mean((0,1)),'lamps in rooms',[round(float(E[rid==i][:,3:].mean()),2) for i in range(11)],'sun',[round(float(E[rid==i][:,:3].mean()),3) for i in range(-1,11)])
json.dump([[l[0],l[2],l[3],l[4],l[5],l[6],l[7],l[8],l[9],l[1]] for l in L],open('out/lamps.json','w'))
