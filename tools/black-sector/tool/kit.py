# our own things made of soft-edged boxes, tubes and lofts, every one with its own small painted picture
import numpy as np,math
from PIL import Image,ImageDraw,ImageFont,ImageFilter
from pic import *
F_='/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
def font(s):
    try:return ImageFont.truetype(F_,s)
    except Exception:return ImageFont.load_default()
SS=2
class K:
    def __init__(s,n,sz=256):
        s.n=n;s.sz=sz;s.V=[];s.N=[];s.U=[];s.T=[];s.o=0;s.M=[np.eye(4)];s.im=Image.new('RGBA',(sz*SS,sz*SS),(90,90,90,255));s.d=ImageDraw.Draw(s.im);s.rm=np.zeros((sz,sz,3),np.float32);s.rm[...,1]=.7;s.R={};s.sw={};s.sx=0;s.sy=sz-16;s.seed=abs(hash(n))%9999 if 0 else sum(map(ord,n))
    # a region of the picture. f(draw, w, h) paints it. rg = roughness, mt = metal, gl = glow (kept in rm red)
    def reg(s,k,x,y,w,h,f=None,c='#888888',rg=.7,mt=0,gl=0,noise=.10,grad=.12):
        im=Image.new('RGBA',(w*SS,h*SS),tuple((hx(c)*255).astype(int))+(255,));dr=ImageDraw.Draw(im)
        if f:f(dr,w*SS,h*SS)
        a=np.asarray(im,np.float32)/255;H,W=a.shape[:2];nz=vnoise(H,W,max(6,min(H,W)/5),s.seed+x+y*7)[...,None]-.5;a=a.copy()
        if not gl:a[...,:3]=np.clip(a[...,:3]*(1+nz*noise*2)*(1-grad*np.linspace(0,1,H)[:,None,None]),0,1)
        s.im.paste(Image.fromarray((a*255).astype('u1')),(x*SS,y*SS));s.R[k]=(x/s.sz,y/s.sz,w/s.sz,h/s.sz);s.rm[y:y+h,x:x+w]=(gl,rg,mt);return s
    def col(s,c,rg=.7,mt=0,gl=0):# a plain colour
        k=(c,rg,mt,gl)
        if k in s.sw:return s.sw[k]
        n='_s%d'%len(s.sw);s.reg(n,s.sx,s.sy,16,16,None,c,rg,mt,gl,.06,0);s.sx+=16
        if s.sx>s.sz-16:s.sx=0;s.sy-=16
        s.sw[k]=n;return n
    def push(s,x=0,y=0,z=0,ry=0,rx=0,rz=0,sc=1):
        cy,sy,cx,sx,cz,sz=math.cos(ry),math.sin(ry),math.cos(rx),math.sin(rx),math.cos(rz),math.sin(rz);Y=np.array([[cy,0,sy],[0,1,0],[-sy,0,cy]]);X=np.array([[1,0,0],[0,cx,-sx],[0,sx,cx]]);Z=np.array([[cz,-sz,0],[sz,cz,0],[0,0,1]]);m=np.eye(4);m[:3,:3]=Y@X@Z*sc;m[:3,3]=[x,y,z];s.M.append(s.M[-1]@m);return s
    def pop(s):s.M.pop();return s
    def mesh(s,V,N,U,T):
        m=s.M[-1];V=np.asarray(V,float)@m[:3,:3].T+m[:3,3];N=np.asarray(N,float)@np.linalg.inv(m[:3,:3]);N/=np.linalg.norm(N,axis=1,keepdims=True)+1e-9;s.V.append(V);s.N.append(N);s.U.append(np.asarray(U,float));s.T.append(np.asarray(T,int)+s.o);s.o+=len(V);return s
    def uv(s,r,u,v):x,y,w,h=s.R[r];e=.6/s.sz;return np.stack([x+e+np.clip(u,0,1)*(w-2*e),y+e+np.clip(1-v,0,1)*(h-2*e)],-1)
    # box: c = middle of the bottom, d = size; r = region or dict per side (f b l r t d); bv = soft edge
    def box(s,c,d,r,bv=.012,**o):
        c=np.array(c,float);d=np.array(d,float);h=d/2;bv=min(bv,h.min()*.9);C=c+[0,h[1],0];g=lambda k:r if isinstance(r,str) else r.get(k,r.get('*'))
        V=[];N=[];U=[];T=[]
        for k,ax,sg in(('r',0,1),('l',0,-1),('t',1,1),('d',1,-1),('f',2,1),('b',2,-1)):
            if g(k) is None:continue
            a,b=[(2,1),(0,2),(0,1)][ax];o0=len(V)
            for i,j in((-1,-1),(1,-1),(1,1),(-1,1)):
                p=np.zeros(3);p[ax]=sg*h[ax];p[a]=i*(h[a]-bv);p[b]=j*(h[b]-bv);n=np.zeros(3);n[ax]=sg;V.append(C+p);N.append(n);u=(i*(h[a]-bv)/h[a]+1)/2;v=(j*(h[b]-bv)/h[b]+1)/2
                if (ax==0 and sg>0) or (ax==2 and sg<0):u=1-u
                if ax==1:v=1-v if sg>0 else v
                U.append(s.uv(g(k),np.array(u),np.array(v)))
            q=[(o0,o0+1,o0+2),(o0,o0+2,o0+3)];fl=np.dot(np.cross(np.array(V[o0+1])-V[o0],np.array(V[o0+2])-V[o0]),N[o0])<0;T+=[t[::-1] if fl else t for t in q]
        if bv>.004:# edges
            for ax in range(3):
                a,b=[(1,2),(0,2),(0,1)][ax];nm={0:'rl',1:'td',2:'fb'}
                for i in(1,-1):
                    for j in(1,-1):
                        rg=g(nm[a][0 if i>0 else 1]) or g(nm[b][0 if j>0 else 1])
                        if rg is None:continue
                        o0=len(V);n=np.zeros(3);n[a]=i;n[b]=j;n/=2**.5
                        for q,w in((-1,0),(1,0),(1,1),(-1,1)):
                            p=np.zeros(3);p[ax]=q*(h[ax]-bv);p[a]=i*(h[a]-(bv if w else 0));p[b]=j*(h[b]-(0 if w else bv));V.append(C+p);n2=n.copy();N.append(n2);U.append(s.uv(rg,np.array(.5+q*.45),np.array(.985)))
                        fl=np.dot(np.cross(np.array(V[o0+1])-V[o0],np.array(V[o0+2])-V[o0]),n)<0;T+=[t[::-1] if fl else t for t in((o0,o0+1,o0+2),(o0,o0+2,o0+3))]
        return s.mesh(V,N,U,T)
    # tube along y (or a -> b)
    def cyl(s,c,r,h,rg,n=12,r2=None,top=None,ax='y',bv=0,cap=1,half=None):
        r2=r if r2 is None else r2;top=top or rg;V=[];N=[];U=[];T=[];pr=[(r,0)]+([(r2,h-bv),(r2-bv,h)] if bv else [(r2,h)])
        for q,(ra,y) in enumerate(pr):
            for i in range(n+1):
                a=i/n*2*math.pi;V.append([ra*math.sin(a),y,ra*math.cos(a)]);sl=(r-r2)/max(h,1e-6);nn=[math.sin(a),sl if q<2 or not bv else .8,math.cos(a)];N.append(nn);U.append(s.uv(rg,np.array(i/n),np.array(y/max(h,1e-6))))
        for q in range(len(pr)-1):
            for i in range(n):a=q*(n+1)+i;T+=[(a,a+1,a+n+2),(a,a+n+2,a+n+1)]
        if cap:
            for y,ra,sg in((h,pr[-1][0],1),(0,r,-1)):
                if sg<0 and cap<2:continue
                o=len(V);V.append([0,y,0]);N.append([0,sg,0]);U.append(s.uv(top,np.array(.5),np.array(.5)))
                for i in range(n+1):a=i/n*2*math.pi;V.append([ra*math.sin(a),y,ra*math.cos(a)]);N.append([0,sg,0]);U.append(s.uv(top,np.array(.5+.5*math.sin(a)),np.array(.5-.5*math.cos(a))))
                for i in range(n):T.append((o,o+1+i,o+2+i) if sg>0 else (o,o+2+i,o+1+i))
        V=np.array(V);N=np.array(N,float)
        if ax=='x':V=V[:,[1,2,0]];N=N[:,[1,2,0]]
        if ax=='z':V=V[:,[2,0,1]];N=N[:,[2,0,1]]
        return s.mesh(V+np.array(c,float),N,U,T)
    # skin over rings: P[k][i] = points; regions by a function (k,i) -> (region, u, v) or one region
    def loft(s,P,rg,close=False,flip=False,uvf=None,smooth=1):
        P=np.array(P,float);a,b=P.shape[:2];V=P.reshape(-1,3);T=[]
        for k in range(a-1):
            for i in range(b if close else b-1):j=(i+1)%b;q=(k*b+i,k*b+j,(k+1)*b+j,(k+1)*b+i);T+=[(q[0],q[1],q[2]),(q[0],q[2],q[3])]
        T=np.array(T);T=T[:,::-1] if flip else T;fn=np.cross(V[T[:,1]]-V[T[:,0]],V[T[:,2]]-V[T[:,0]]);N=np.zeros_like(V);[np.add.at(N,T[:,q],fn) for q in range(3)];N/=np.linalg.norm(N,axis=1,keepdims=True)+1e-12
        if uvf is None:k,i=np.meshgrid(np.arange(a)/(a-1),np.arange(b)/max(1,b-1),indexing='ij');U=s.uv(rg,i.ravel(),k.ravel())
        else:U=np.array([s.uv(*[q if n==0 else np.array(q) for n,q in enumerate(uvf(k,i))]) for k in range(a) for i in range(b)])
        if not smooth:
            V2=V[T].reshape(-1,3);n2=np.repeat(fn/(np.linalg.norm(fn,axis=1,keepdims=True)+1e-12),3,0);return s.mesh(V2,n2,U[T].reshape(-1,2),np.arange(len(V2)).reshape(-1,3))
        return s.mesh(V,N,U,T)
    def done(s,d):
        a=np.asarray(s.im.resize((s.sz,s.sz),Image.LANCZOS),np.float32)/255;g=s.rm[...,:1]>.01;p=paint(a,2,.6,1.05,1.03);a=np.where(g,a,p);V=np.concatenate(s.V);N=np.concatenate(s.N);U=np.concatenate(s.U);T=np.concatenate(s.T);np.savez(f'{d}/{s.n}.raw.npz',V=V,N=N,U=U,T=T,col=a.astype(np.float32),rm=s.rm,mask=False);T.astype('<u4').tofile(f'{d}/{s.n}.idx');print(s.n,len(T),np.round(V.min(0),2),np.round(V.max(0),2),flush=True)
