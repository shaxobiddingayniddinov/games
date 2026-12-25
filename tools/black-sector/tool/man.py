# people: a real body + clothes and gear made of small painted surfaces. every surface is a grid = one piece of the picture
import numpy as np,math,json,gzip,struct,sys,os,subprocess
from numba import njit,prange
from scipy import ndimage as nd
from PIL import Image
sys.path.insert(0,os.path.dirname(__file__))
from pic import *
P0='/home/user/games/podium/p/'
def lbin(f):
    b=gzip.decompress(open(f,'rb').read());n=struct.unpack('<I',b[:4])[0];h=json.loads(b[4:4+n]);T={'u2':'<u2','i2':'<i2','u1':'u1','i1':'i1'};return h,{k:np.frombuffer(b,T[t],count=c,offset=4+n+o) for k,(o,c,t) in h['a'].items()}
BH,BB=lbin(P0+'base.bin');BN=BH['bones'];BI={n:i for i,n in enumerate(BN)};CELL=BH['cell']
nz=lambda a:a/np.maximum(np.linalg.norm(a,axis=-1,keepdims=True),1e-9)
@njit(parallel=True,cache=True)
def _cast(O,D,A,E1,E2):# the farthest hit along every ray
    n=len(O);R=np.full(n,-1.)
    for i in prange(n):
        o=O[i];d=D[i]
        for k in range(len(A)):
            e1=E1[k];e2=E2[k];px=d[1]*e2[2]-d[2]*e2[1];py=d[2]*e2[0]-d[0]*e2[2];pz=d[0]*e2[1]-d[1]*e2[0];det=e1[0]*px+e1[1]*py+e1[2]*pz
            if abs(det)<1e-12:continue
            iv=1/det;sx=o[0]-A[k,0];sy=o[1]-A[k,1];sz=o[2]-A[k,2];u=(sx*px+sy*py+sz*pz)*iv
            if u<-1e-4 or u>1.0001:continue
            qx=sy*e1[2]-sz*e1[1];qy=sz*e1[0]-sx*e1[2];qz=sx*e1[1]-sy*e1[0];v=(d[0]*qx+d[1]*qy+d[2]*qz)*iv
            if v<-1e-4 or u+v>1.0001:continue
            t=(e2[0]*qx+e2[1]*qy+e2[2]*qz)*iv
            if t>R[i]:R[i]=t
    return R
@njit(cache=True)
def _h(i,j,k,s):
    n=(i*374761393+j*668265263+k*2147483647+s*1274126177)&0xffffffff;n=((n^(n>>13))*1274126177)&0xffffffff;return ((n^(n>>16))&0xffff)/65535.
@njit(parallel=True,cache=True)
def vn3(P,s):
    n=len(P);o=np.empty(n,np.float32)
    for q in prange(n):
        x,y,z=P[q];i=int(np.floor(x));j=int(np.floor(y));k=int(np.floor(z));a=x-i;b=y-j;c=z-k;a=a*a*(3-2*a);b=b*b*(3-2*b);c=c*c*(3-2*c);r=0.
        for u in range(2):
            for v in range(2):
                for w in range(2):r+=_h(i+u,j+v,k+w,s)*(a if u else 1-a)*(b if v else 1-b)*(c if w else 1-c)
        o[q]=r
    return o
def fb(P,f,s=0,o=3):# soft noise in space, about 0..1
    r=0;a=1;t=0
    for k in range(o):r=r+a*vn3((P*f).astype(np.float64)+k*17.3,s+k);t+=a;a*=.5;f=f*2.03
    return r/t
@njit(cache=True)
def _ras(U,T,N,own):# triangles into the picture: number of the triangle and two weights
    ti=np.full((N,N),-1,np.int32);wb=np.zeros((N,N,2),np.float32);best=np.full((N,N),-1e9)
    for k in range(len(T)):
        a=U[T[k,0]]*N-.5;b=U[T[k,1]]*N-.5;c=U[T[k,2]]*N-.5;d=(b[0]-a[0])*(c[1]-a[1])-(c[0]-a[0])*(b[1]-a[1])
        if abs(d)<1e-9:continue
        x0=max(0,int(np.floor(min(a[0],b[0],c[0])-1)));x1=min(N-1,int(np.ceil(max(a[0],b[0],c[0])+1)));y0=max(0,int(np.floor(min(a[1],b[1],c[1])-1)));y1=min(N-1,int(np.ceil(max(a[1],b[1],c[1])+1)))
        for y in range(y0,y1+1):
            for x in range(x0,x1+1):
                v=((x-a[0])*(c[1]-a[1])-(c[0]-a[0])*(y-a[1]))/d;w=((b[0]-a[0])*(y-a[1])-(x-a[0])*(b[1]-a[1]))/d;u=1-v-w;m=min(u,v,w)
                e=m*np.sqrt(abs(d))
                if e>-1.1 and m>best[y,x] and (m>=0 or ti[y,x]<0 or best[y,x]<0):best[y,x]=m;ti[y,x]=k;wb[y,x,0]=v;wb[y,x,1]=w
    return ti,wb
def rot(ry=0,rx=0,rz=0):
    cy,sy,cx,sx,cz,sz=math.cos(ry),math.sin(ry),math.cos(rx),math.sin(rx),math.cos(rz),math.sin(rz);return np.array([[cy,0,sy],[0,1,0],[-sy,0,cy]])@np.array([[1,0,0],[0,cx,-sx],[0,sx,cx]])@np.array([[cz,-sz,0],[sz,cz,0],[0,0,1]])
def gsm(R,s,wrap=False):
    R=nd.gaussian_filter1d(R,s,axis=1,mode='wrap' if wrap else 'nearest');return nd.gaussian_filter1d(R,s*.7,axis=0,mode='nearest')
class Kit:# surfaces of one thing or one person
    def __init__(s):s.C=[];s.w='sp3';s.B=None
    def grid(s,P,mat,den=1,w=None,out=None,flip=0,lo=1,**k):# P[row][col][xyz]. out = a point inside (the surface looks away from it)
        P=np.asarray(P,float);h,ww=P.shape[:2];S=np.concatenate([np.zeros((h,1)),np.cumsum(np.linalg.norm(np.diff(P,axis=1),axis=2),1)],1);T=np.concatenate([np.zeros((1,ww)),np.cumsum(np.linalg.norm(np.diff(P,axis=0),axis=2),0)],0);W=max(S[:,-1].max(),.004);H=max(T[-1].max(),.004)
        S=S/np.maximum(S[:,-1:],1e-9)*W;T=T/np.maximum(T[-1:],1e-9)*H
        gx=np.gradient(P,axis=1) if ww>2 else np.repeat(P[:,1:]-P[:,:1],2,1);gy=np.gradient(P,axis=0) if h>2 else np.repeat(P[1:]-P[:1],2,0)
        if k.get('ring'):gx[:,0]=gx[:,-1]=(P[:,1]-P[:,-2])/2
        N=np.cross(gx,gy);l=np.linalg.norm(N,axis=2);bad=l<1e-10
        N=nz(N)
        if bad.any():
            i=nd.distance_transform_edt(bad,return_distances=False,return_indices=True);N=N[i[0],i[1]]
            for r in(0,h-1):
                if bad[r].all() or np.ptp(P[r],axis=0).max()<1e-6:N[r]=nz(N[r].mean(0))
        c=P.reshape(-1,3).mean(0) if out is None else np.asarray(out,float);f=(np.sum((P-c)*N,2)).sum()<0
        if flip:f=not f
        if f:N=-N
        s.C.append(dict(P=P,N=N,S=S,T=T,W=W,H=H,mat=mat,den=den,w=w or s.w,f=f,lo=lo,k=k));return s
    # a soft cushion on a surface: M = middle of its foot, R = turn (columns: right, up, out)
    def pad(s,M,R,pw,ph,d,mat,r=.008,n=3,m=3,bulge=0,taper=0,fit=None,**k):
        w=pw;h=ph;r=min(r,w*.45,h*.45);xs=np.concatenate([[-w/2,-w/2],np.linspace(-w/2+r,w/2-r,n+1),[w/2,w/2]]);ys=np.concatenate([[-h/2,-h/2],np.linspace(-h/2+r,h/2-r,m+1),[h/2,h/2]]);dx=np.array([0,d-min(r,d*.6)]+[d]*(n+1)+[d-min(r,d*.6),0]);dy=np.array([0,d-min(r,d*.6)]+[d]*(m+1)+[d-min(r,d*.6),0])
        X,Y=np.meshgrid(xs,ys);D=np.minimum(dx[None],dy[:,None]);D=D+bulge*(D>=d-1e-6)*np.clip(1-(X/(w/2))**2,0,1)*np.clip(1-(Y/(h/2))**2,0,1);X=X*(1-taper*(Y/h+.5))
        if fit is not None:D=D+fit(X,Y)
        R=np.asarray(R,float);P=np.asarray(M,float)+X[...,None]*R[:,0]+Y[...,None]*R[:,1]+D[...,None]*R[:,2];return s.grid(P,mat,out=np.asarray(M,float)-R[:,2]*.05,**k)
    def box(s,M,R,pw,ph,d,mat,r=.004,caps=(1,1),**k):# a full box: M = middle; the wall around + two ends (along up)
        w=pw;h=ph;r=min(r,w*.45,d*.45);R=np.asarray(R,float);M=np.asarray(M,float);a,b=w/2,d/2;Q=[(-a+r,b),(a-r,b),(a,b-r),(a,-b+r),(a-r,-b),(-a+r,-b),(-a,-b+r),(-a,b-r),(-a+r,b)];e=min(r,h*.4)
        pr=[(-h/2,r*.8),(-h/2+e,0),(h/2-e,0),(h/2,r*.8)];P=[]
        for y,i in pr:P.append([M+(x-np.sign(x)*i)*R[:,0]+y*R[:,1]+(z-np.sign(z)*i)*R[:,2] for x,z in Q])
        s.grid(P,mat,out=M,ring=1,cor=1,**k)
        for q,c in zip((-1,1),caps):
            if c:
                y=q*h/2;u=a-r*.8;v=b-r*.8;s.grid([[M-u*R[:,0]+y*R[:,1]-v*R[:,2],M+u*R[:,0]+y*R[:,1]-v*R[:,2]],[M-u*R[:,0]+y*R[:,1]+v*R[:,2],M+u*R[:,0]+y*R[:,1]+v*R[:,2]]],mat,out=M,**k)
        return s
    def tube(s,pts,r,mat,n=7,caps=0,**k):# along points, r = one number or a list, or (a,b) pairs
        p=np.asarray(pts,float);t=nz(np.gradient(p,axis=0));rr=np.broadcast_to(np.asarray(r,float).reshape(-1,1) if np.ndim(r)<2 else np.asarray(r,float),(len(p),1 if np.ndim(r)<2 else 2));rr=rr if rr.shape[1]==2 else np.repeat(rr,2,1);u=np.cross(t[0],[0,1,0] if abs(t[0][1])<.9 else [0,0,1]);G=[]
        for i in range(len(p)):
            u=nz(u-t[i]*np.dot(u,t[i]));v=np.cross(t[i],u);G.append([p[i]+math.cos(a)*u*rr[i,0]+math.sin(a)*v*rr[i,1] for a in np.linspace(0,2*math.pi,n+1)])
        if caps:G=[[p[0]]*(n+1)]+G+[[p[-1]]*(n+1)]
        G=np.array(G);c=dict(k);s.grid(G,mat,ring=1,**k);C=s.C[-1];# look away from the middle line
        i=1 if caps else 0;d=G[i][0]-p[0];f=np.dot(C['N'][i][0],d)<0
        if f:C['N']=-C['N'];C['f']=not C['f']
        return s
    def loft(s,st,mat,r=.004,caps=(1,1),x=0,ry=None,**k):# along z: stations (z, low, high, width[, x])
        G=[];C=[]
        for t in st:
            z,a,b,w=t[:4];cx=x+(t[4] if len(t)>4 else 0);w/=2;q=min(r,w*.7,(b-a)*.35);G.append([(cx-w+q,b,z),(cx+w-q,b,z),(cx+w,b-q,z),(cx+w,a+q,z),(cx+w-q,a,z),(cx-w+q,a,z),(cx-w,a+q,z),(cx-w,b-q,z),(cx-w+q,b,z)])
        G=np.array(G);c=G.reshape(-1,3).mean(0);s.grid(G,mat,out=c,ring=1,cor=1,**k);C=s.C[-1];mid=len(G)//2;ax=G[mid].mean(0);f=np.sum((G[mid]-ax)*C['N'][mid])<0
        if f:C['N']=-C['N'];C['f']=not C['f']
        for i,o in((0,-1),(-1,1)):
            if caps[0 if i==0 else 1]:g=G[i];s.grid([[g[7],g[2]],[g[6],g[3]]],mat,out=g.mean(0)-[0,0,o*.05],**k);
        return s
    def disc(s,M,R,r,mat,n=12,**k):
        R=np.asarray(R,float);M=np.asarray(M,float);a=np.linspace(0,2*math.pi,n+1);return s.grid([[M+q*(math.cos(x)*R[:,0]+math.sin(x)*R[:,1]) for x in a] for q in(r,r*.5,0)],mat,out=M-R[:,2],**k)
    def cyl(s,M,R,r,h,mat,n=12,cap=None,r2=None,bev=.15,ends=(0,1),**k):# along the out axis, foot in M
        R=np.asarray(R,float);M=np.asarray(M,float);a=np.linspace(0,2*math.pi,n+1);r2=r if r2 is None else r2;e=min(h*.4,r2*bev);G=[(0,r),(h-e,r2),(h,r2-e)]
        if ends[0]:G=[(0,r-e),(e,r)]+G[1:]
        s.grid([[M+z*R[:,2]+q*(math.cos(x)*R[:,0]+math.sin(x)*R[:,1]) for x in a] for z,q in G],mat,out=M+R[:,2]*h/2,ring=1,**k)
        if ends[1]:s.disc(M+R[:,2]*h,R,r2-e,cap or mat,n,**k)
        if ends[0]:s.disc(M,np.stack([R[:,0],-R[:,1],-R[:,2]],1),r-e,cap or mat,n,**k)
        return s
class Man(Kit):
    def __init__(s,id,ht):
        super().__init__();s.id=id;h,A=lbin(P0+id+'.bin');s.k=k=ht/h['h'];s.J={n:np.array(j)*k for n,j in zip(BN,h['J'])};s.parts={};s.W=ht/1.8;s.ht=ht
        for n in['head','eyes','teeth','skin_win','jacket','snowp','gloves','boots']:
            s.parts[n]=dict(P=(A[n].reshape(-1,3)/32767*1.2+[0,.95,0])*k,N=nz(A[n+'.n'].reshape(-1,3)/127.),U=BB[n+'.u'].reshape(-1,2)/65535,b=BB[n+'.b'].reshape(-1,4),w=BB[n+'.w'].reshape(-1,4)/255,I=BB[n+'.i'].reshape(-1,3).astype(int),L=BB[n+'.j'].reshape(-1,3).astype(int))
        for q in(1,-1):# ski clothes -> close fitting ones: pull towards the bones
            L_='L' if q>0 else 'R'
            for n,seg,kk in(('snowp',('thigh','shin','foot'),(.93,.87,1.04)),('jacket',('uarm','farm','hand'),(.95,.88,.92))):
                p=s.parts[n];P=p['P'];sd=P[:,0]*q>(.03 if n=='snowp' else s.J[L_+'uarm'][0]*.96)
                a,b,c=[s.J[L_+z]*q for z in seg];a,b,c=[s.J[L_+z] for z in seg];X=P[sd];d1=b-a;d2=c-b;t1=((X-a)@d1)/(d1@d1);t2=((X-b)@d2)/(d2@d2);u2=t2>np.maximum(0,1-t1)*0+0;u2=(t1>1)|((t2>0)&(t1>.92));ax=np.where(u2[:,None],b+d2*np.clip(t2,0,1.1)[:,None],a+d1*np.clip(t1,-.1,1.05)[:,None]);kq=np.where(u2,kk[1]+(kk[2]-kk[1])*np.clip(t2,0,1)**2,kk[0]+(kk[1]-kk[0])*np.clip(t1,0,1));w=np.clip(((a[1]-X[:,1]) if n=='snowp' else (X[:,0]*q-s.J[L_+'uarm'][0]*.96))/.07,0,1);kq=1-(1-kq)*w;P[sd]=ax+(X-ax)*kq[:,None]
        H=A['hair'].reshape(-1,3);s.parts['hair']=dict(P=(H/32767*1.2+[0,.95,0])*k,N=nz(A['hair.n'].reshape(-1,3)/127.),U=A['hair.u'].reshape(-1,2)/65535,b=np.tile([BI['head'],0,0,0],(len(H),1)),w=np.tile([1.,0,0,0],(len(H),1)),I=A['hair.i'].reshape(-1,3).astype(int),L=A['hair.j'].reshape(-1,3).astype(int))
        c=np.array(h['head'])*k;s.eye=s.parts['eyes']['P'].mean(0);s.hb=c;s.hc=np.array([0,s.eye[1]+.035*s.W,(c[0][2]+c[1][2])/2-.012]);s.top=s.parts['head']['P'][:,1].max()
        j=s.parts['jacket'];arm=np.array(['arm' in n or 'hand' in n or 'fg' in n for n in BN]);aw=(arm[j['b']]*j['w']).sum(1);t=j['I'][aw[j['I']].max(1)<.45];s.tors=(j['P'][t[:,0]],j['P'][t[:,1]]-j['P'][t[:,0]],j['P'][t[:,2]]-j['P'][t[:,0]]);p=s.parts['snowp'];t2=p['I'];q=(p['P'][t2[:,0]],p['P'][t2[:,1]]-p['P'][t2[:,0]],p['P'][t2[:,2]]-p['P'][t2[:,0]]);s.legs=q;s.trunk=tuple(np.concatenate([a,b]) for a,b in zip(s.tors,q));hh=[s.parts['head'],s.parts['eyes']];s.headt=tuple(np.concatenate([f(h['P'],h['I']) for h in hh]) for f in(lambda p,t:p[t[:,0]],lambda p,t:p[t[:,1]]-p[t[:,0]],lambda p,t:p[t[:,2]]-p[t[:,0]]));t=j['I'];s.jack=(j['P'][t[:,0]],j['P'][t[:,1]]-j['P'][t[:,0]],j['P'][t[:,2]]-j['P'][t[:,0]])
        s.cz=(s.J['sp2'][2]+s.J['sp3'][2])/2+.02;s.hairtop=None;s.skinw=[]
    def cast(s,O,D,m,miss=np.nan):
        O=np.asarray(O,float);sh=O.shape[:-1];D=np.broadcast_to(np.asarray(D,float),O.shape);r=_cast(O.reshape(-1,3).copy(),D.reshape(-1,3).copy(),*[np.ascontiguousarray(a) for a in m]);r=np.where(r<0,np.nan,r).reshape(sh)
        if np.isnan(r).any() and miss is not None:
            i=nd.distance_transform_edt(np.isnan(r),return_distances=False,return_indices=True);r=r[tuple(i)]
        return r
    # a belt or a vest side: angles a (0 = front, + = left side), heights y -> radius of the body there
    def rad(s,a,y,m=None,sm=1.2,cz=None):a=np.asarray(a);y=np.asarray(y);cz=s.cz if cz is None else cz;D=np.stack([np.sin(a),0*a,np.cos(a)],-1);O=np.stack([0*a,y,0*a+cz],-1);r=s.cast(O,D,m or s.trunk);return gsm(r,sm) if sm else r
    def band(s,a0,a1,y,w,off,mat,n=28,tilt=0,m=None,sm=1.6,wl='skin',cz=None,yf=None,rows=3,puff=0,**k):# a band around the body. a in degrees
        A=np.radians(np.linspace(a0,a1,n+1));v=np.linspace(-1,1,rows);cz=s.cz if cz is None else cz;Ym=y+tilt*np.sin(A)+(yf(np.degrees(A)) if yf else 0);AA=np.broadcast_to(A,(rows,n+1));Y=Ym[None]+v[:,None]*w/2;R=s.rad(AA,Y,m,sm,cz)
        R=np.maximum(R,R.mean(0,keepdims=True)-.004);R=R+off+puff*(1-v[:,None]**2);R=np.concatenate([R[:1]-off-.004,R,R[-1:]-off-.004]);Y=np.concatenate([Y[:1],Y,Y[-1:]]);AA=np.concatenate([AA[:1],AA,AA[-1:]]);P=np.stack([R*np.sin(AA),Y,cz+R*np.cos(AA)],-1);return s.grid(P,mat,w=wl,out=[0,y,cz],**k)
    def spot(s,a,y,m=None,off=0,cz=None,up=1):# a place on the body: point and turn (right, up, out)
        a=math.radians(a);cz=s.cz if cz is None else cz;e=.06;f=lambda a,y:np.array([math.sin(a),0,math.cos(a)])*float(s.cast(np.array([[0,y,cz]]),np.array([[math.sin(a),0,math.cos(a)]]),m or s.trunk)[0])+[0,y,cz];p=f(a,y);u=f(a,y+.045)-f(a,y-.045);r=f(a+.16,y)-f(a-.16,y);n=nz(np.cross(r,u));n=nz(n*[1,.35,1]);u=nz(np.array([0,1,0])-n*n[1]);r=np.cross(u,n);return p+n*off,np.stack([r,u,n],1)
    # head cover: rim = lowest angle or height for every side
    def dome(s,rim,off,mat,nu=28,nv=7,sm=2.2,th=.008,back=0,c=None,top=0,wl='head',lip=.6,m=None,a0=-180,a1=180,**k):
        C=s.hc.copy() if c is None else np.asarray(c,float);A=np.radians(np.linspace(a0,a1,nu+1));yr=np.array([rim(abs(math.degrees(a))) for a in A]);el0=np.arctan2(yr-C[1],.105*s.W);E=el0[None]+(math.pi/2-el0[None])*np.linspace(0,1,nv)[:,None]**.92;AA=np.broadcast_to(A,E.shape);D=np.stack([np.sin(AA)*np.cos(E),np.sin(E),np.cos(AA)*np.cos(E)],-1);R=s.cast(np.broadcast_to(C,D.shape),D,m or s.headt);R=np.clip(R,.06,.16*s.W);R[-1]=R[-1].mean();R=gsm(R,sm,a1-a0>=360);R=np.maximum(R,.096*s.W);R[-1]=R[-1].mean()
        o=off+back*np.clip(-np.cos(AA),0,1)*np.cos(E)+top*np.sin(E).clip(0,1);R=R+o;P=C+D*R[...,None];r1=C+D[0]*(R[0]-off*lip)[:,None];r2=P[0]-np.array([0,th,0]);P=np.concatenate([[r1-np.array([0,th*.4,0])],[r2],P]);s.grid(P,mat,w=wl,out=C,ring=a1-a0>=360,**k);s.lastdome=(C,A,R,E);return s
    def hs(s,az,y,off=0):# a place on the head (with what is already on it)
        a=math.radians(az);d=np.array([math.sin(a),0,math.cos(a)]);c=np.array([s.hc[0],y,s.hc[2]]);r=float(s.cast(c[None],d[None],s.headt)[0]);return c+d*(r+off),np.stack([[math.cos(a),0,-math.sin(a)],[0,1,0],d],1)
    def strap(s,pts,w,mat,off=.006,m=None,n=14,wl='skin',cz=None,th=.006,**k):# a strap over (angle, height) points
        p=np.array(pts,float);t=np.linspace(0,len(p)-1,n+1);a=np.radians(np.interp(t,range(len(p)),p[:,0]));y=np.interp(t,range(len(p)),p[:,1]);cz=s.cz if cz is None else cz;D=np.stack([np.sin(a),0*a,np.cos(a)],-1);r=s.cast(np.stack([0*a,y,0*a+cz],-1),D,m or s.tors);r=nd.gaussian_filter1d(r,1,mode='nearest')+off;C=np.stack([0*a,y,0*a+cz],-1)+D*r[:,None];return s.ribbon(C,D,w,mat,th,wl,**k)
    def ribbon(s,C,D,w,mat,th=.006,wl='skin',**k):
        C=np.asarray(C,float);t=nz(np.gradient(C,axis=0));D=nz(np.asarray(D,float));u=nz(np.cross(t,D));D=np.cross(u,t);G=np.stack([C-u*w/2-D*.006,C-u*w/2+D*th*.6,C-u*w*.38+D*th,C+u*w*.38+D*th,C+u*w/2+D*th*.6,C+u*w/2-D*.006]);return s.grid(G,mat,w=wl,out=C.mean(0)-D.mean(0)*.3,**k)
    # strap over the shoulder, on top of the coat: from front (x,y) to back (x,y)
    def over(s,xf,yf,xb,yb,w,mat,off=.008,n=16,th=.008,wl='skin',**k):
        yc=s.J['Luarm'][1]-.09*s.W;t=np.linspace(0,1,n+1);an=np.radians(-18+216*t);x=xf+(xb-xf)*t;D=np.stack([0*t,np.sin(an),np.cos(an)],-1);O=np.stack([x,0*t+yc,0*t+s.cz-.01],-1);r=s.cast(O,D,s.jack);r=nd.gaussian_filter1d(r,.8,mode='nearest')+off;C=O+D*r[:,None];keep=((C[:,1]>=min(yf,yb)-.02)|(np.abs(an-math.pi/2)<1.2));i=np.where(keep)[0];return s.ribbon(C[i[0]:i[-1]+1],D[i[0]:i[-1]+1],w,mat,th,wl,**k)
    # one flat plate in front or behind. returns the depth function
    def plate(s,q,y0,y1,w,d,mat,top=.72,n=8,m=9,wl=None,curve=1,**k):
        X,Y=np.meshgrid(np.linspace(-w/2,w/2,n+1),np.linspace(y0,y1,m+1));O=np.stack([X,Y,0*X+s.cz],-1);z=s.cast(O,np.array([0,0,1.*q]),s.tors);z=gsm(z,1.5);zf=z.max(1,keepdims=True)*.65+z.max()*.35-curve*(X/(w/2))**2*.035*s.W;z=np.maximum(z*.97,zf);z=gsm(z,1.);nar=1-(1-top)*np.clip((Y-(y0+(y1-y0)*.62))/((y1-y0)*.38),0,1)**1.3;X=X*nar;P=np.stack([X,Y,s.cz+q*(z+d)],-1)
        def ringd(P):# soft edge that goes back to the body
            f=P.copy();h,ww=P.shape[:2];Q=np.zeros((h+2,ww+2,3));Q[1:-1,1:-1]=P;Q[0,1:-1]=P[0];Q[-1,1:-1]=P[-1];Q[1:-1,0]=P[:,0];Q[1:-1,-1]=P[:,-1];Q[0,0]=P[0,0];Q[0,-1]=P[0,-1];Q[-1,0]=P[-1,0];Q[-1,-1]=P[-1,-1];Q[0,:,2]-=q*(d+.006);Q[-1,:,2]-=q*(d+.004);Q[:,0,2]-=q*(d+.006);Q[:,-1,2]-=q*(d+.006);Q[1:-1,1,2]-=q*.007;Q[1:-1,-2,2]-=q*.007;Q[1,1:-1,2]-=q*.007;Q[-2,1:-1,2]-=q*.007;return Q
        s.grid(ringd(P),mat,w=wl or 'plate',out=[0,(y0+y1)/2,s.cz],**k);xs=np.linspace(-w/2,w/2,n+1);ys=np.linspace(y0,y1,m+1);from scipy.interpolate import RegularGridInterpolator as RG;I=RG((ys,xs),z+d,bounds_error=False,fill_value=None)
        def at(x,y):
            f=lambda x,y:np.array([x,y,s.cz+q*float(I((y,x)))]);p=f(x,y);u=nz(f(x,y+.03)-f(x,y-.03));r=nz(f(x+.03,y)-f(x-.03,y))*q;n=nz(np.cross(r,u));return p,np.stack([np.cross(u,n),u,n],1)
        return at
# ================= joining: pieces -> picture places -> painted picture -> file =================
CL={'tf':(1.,1),'tb':(1.,1),'aL':(1.,1),'aR':(1.,1),'lL':(1.,1),'lR':(1.,1),'gl':(1.,1),'sh':(1.,1)}
def pack(sz,N,pad=3):# rectangles by rows, highest first
    o=sorted(range(len(sz)),key=lambda i:-sz[i][1]);R=[None]*len(sz);sh=[]
    for i in o:
        w,h=sz[i];w=int(math.ceil(w))+pad*2;h=int(math.ceil(h))+pad*2;b=None
        for q in sh:
            if h<=q[1] and q[2]+w<=N and (b is None or q[1]<b[1]):b=q
        if b is None:
            y=sh[-1][0]+sh[-1][1] if sh else 0
            if y+h>N or w>N:return None
            b=[y,h,0];sh.append(b)
        # a second small piece below the first one in the same row
        R[i]=(b[2]+pad,b[0]+pad,w-pad*2,h-pad*2);b[2]+=w
    return R
def mpack(sz,N,pad=2):# better: free rectangles
    F=[(0,0,N,N)];R=[None]*len(sz)
    for i in sorted(range(len(sz)),key=lambda i:-max(sz[i])*1000-min(sz[i])):
        w=int(math.ceil(sz[i][0]))+pad*2;h=int(math.ceil(sz[i][1]))+pad*2;b=None;bs=1e9
        for f in F:
            if w<=f[2] and h<=f[3]:
                sc=min(f[2]-w,f[3]-h)*1000+f[1]
                if sc<bs:bs=sc;b=f
        if b is None:return None
        x,y=b[0],b[1];R[i]=(x+pad,y+pad,w-pad*2,h-pad*2);G=[]
        for f in F:
            if x>=f[0]+f[2] or x+w<=f[0] or y>=f[1]+f[3] or y+h<=f[1]:G.append(f);continue
            if x>f[0]:G.append((f[0],f[1],x-f[0],f[3]))
            if x+w<f[0]+f[2]:G.append((x+w,f[1],f[0]+f[2]-x-w,f[3]))
            if y>f[1]:G.append((f[0],f[1],f[2],y-f[1]))
            if y+h<f[1]+f[3]:G.append((f[0],y+h,f[2],f[1]+f[3]-y-h))
        G=[g for g in G if g[2]>8 and g[3]>8];F=[g for a,g in enumerate(G) if not any(b!=a and g[0]>=q[0] and g[1]>=q[1] and g[0]+g[2]<=q[0]+q[2] and g[1]+g[3]<=q[1]+q[3] and (g!=q or b<a) for b,q in enumerate(G))]
    return R
FP=0
def nearw(M,P):# the weights of the cloth nearest to the points
    from scipy.spatial import cKDTree
    if not hasattr(M,'kd'):
        a=[M.parts[n] for n in('jacket','snowp','boots','gloves')];M.kd=cKDTree(np.concatenate([q['P'] for q in a]));M.kb=np.concatenate([q['b'] for q in a]);M.kw=np.concatenate([q['w'] for q in a])
    d,i=M.kd.query(P,k=6);k=1/(d+.012);n=len(P);W=np.zeros((n,len(BN)))
    for j in range(6):
        for q in range(4):np.add.at(W,(np.arange(n),M.kb[i[:,j],q]),M.kw[i[:,j],q]*k[:,j])
    return four(W)
def four(W):o=np.argsort(-W,1)[:,:4];w=np.take_along_axis(W,o,1);w/=w.sum(1,keepdims=True)+1e-9;return o,w
def fixed(d,n):
    W=np.zeros((n,len(BN)))
    for k,v in d.items():W[:,BI[k]]=v
    return four(W)
WS={'plate':{'sp3':.62,'sp2':.38},'belt':{'hips':.72,'sp1':.28}}
def joinall(M,N,face=400,hair=250,cloth=330,gear=430,parts=None):# -> arrays
    Q=[];kinds=[];sz=[];man=hasattr(M,'parts');out=dict(P=[],Nn=[],b=[],w=[],T=[],Lt=[],mat=[],S=[],Tt=[],W=[],H=[],ch=[]);reg={}
    if man:
        for c,(w,h) in {'tf':(.62,.70),'tb':(.62,.70),'aL':(.42,.40),'aR':(.42,.40),'lL':(.36,.78),'lR':(.36,.78),'gl':(.22,.34),'sh':(.40,.36)}.items():reg[c]=len(sz);sz.append((w*cloth,h*cloth))
        reg['face']=len(sz);sz.append((face*.62,face*1.24));reg['eyes']=len(sz);sz.append((64,64));reg['teeth']=len(sz);sz.append((24,24));reg['wrist']=len(sz);sz.append((40,40))
        if parts.get('hair') is not None:reg['hair']=len(sz);sz.append((hair,hair))
    o=len(sz);sz=np.array(sz+[(0,0)]*0,float).reshape(-1,2);gs=np.array([[c['W']*c['den'],c['H']*c['den']] for c in M.C]).reshape(-1,2);k=1.
    while 1:
        g=np.maximum(gs*gear*k,5);R=mpack(np.concatenate([sz*min(1,k**.35),g]),N)
        if R:break
        k*=.95
    M.dens=gear*k;uv=[];n0=0
    def put(P,Nn,b,w,U,T,L,mat,S,Tt,W,H,ch):
        nonlocal n0;out['P'].append(P);out['Nn'].append(Nn);out['b'].append(b);out['w'].append(w);uv.append(U);out['T'].append(T+n0);out['Lt'].append(L+n0);m=len(P);out['mat'].append(np.full(m,mat));out['S'].append(S);out['Tt'].append(Tt);out['W'].append(np.full(m,W));out['H'].append(np.full(m,H));out['ch'].append(np.full(m,ch));n0+=m
    mats=[];mi=lambda n:(mats.append(n),len(mats)-1)[1] if n not in mats else mats.index(n)
    if man:
        for n,p in parts.items():
            if p is None:continue
            U=p['U'].copy();V=np.zeros_like(U)
            if n in('head','eyes','teeth'):x,y,w,h={'head':(0,0,.5,1),'eyes':(.5,.25,.25,.25),'teeth':(.75,.25,.25,.25)}[n];r=R[reg['face' if n=='head' else n]];V=(np.stack([(U[:,0]-x)/w,1-(U[:,1]-y)/h],1).clip(0,1)*[r[2],r[3]]+[r[0],r[1]])/N
            elif n=='skin_win':r=R[reg['wrist']];V=(np.stack([U[:,0],1-U[:,1]],1)*[r[2],r[3]]+[r[0],r[1]])/N
            elif n=='hair':r=R[reg['hair']];V=(np.stack([U[:,0],1-U[:,1]],1)*[r[2],r[3]]+[r[0],r[1]])/N
            else:
                best=np.full(len(U),1e9)
                for c in CL:
                    x,y,w,h=CELL[c];r=R[reg[c]];d=np.maximum(0,np.maximum(np.maximum(x-U[:,0],U[:,0]-x-w),np.maximum(y-U[:,1],U[:,1]-y-h)));k_=d<best-1e-9;best=np.minimum(best,d);V=np.where(k_[:,None],(np.stack([(U[:,0]-x)/w,1-(U[:,1]-y)/h],1).clip(0,1)*[r[2],r[3]]+[r[0],r[1]])/N,V)
            put(p['P'],p['N'],p['b'],p['w'],V,p['I'],p['L'],mi('_'+n),U[:,0],U[:,1],1,1,-1)
    for j,c in enumerate(M.C):
        h,w=c['P'].shape[:2];r=R[o+j];P=c['P'].reshape(-1,3);U=np.stack([(c['S']/c['W']*(r[2]-1)+.5+r[0]),(c['T']/c['H']*(r[3]-1)+.5+r[1])],-1).reshape(-1,2)/N;ix=np.arange(h*w).reshape(h,w);a,b,d,e=ix[:-1,:-1],ix[:-1,1:],ix[1:,:-1],ix[1:,1:];T=np.stack([np.stack([a,b,e],-1),np.stack([a,e,d],-1)],2).reshape(-1,3)
        A=P[T];ar=np.linalg.norm(np.cross(A[:,1]-A[:,0],A[:,2]-A[:,0]),axis=1);T=T[ar>1e-9];A=P[T];fl=(np.einsum('ij,ij->i',np.cross(A[:,1]-A[:,0],A[:,2]-A[:,0]),c['N'].reshape(-1,3)[T].sum(1))).sum()<0
        if fl:T=T[:,::-1]
        W=c['w'];bw=(np.zeros((len(P),4),int),np.tile([1.,0,0,0],(len(P),1))) if not man else nearw(M,P) if W=='skin' else fixed((WS.get(W) or {W:1.}) if isinstance(W,str) else W,len(P))
        put(P,c['N'].reshape(-1,3),*bw,U,T,T if c['lo'] else T[:0],mi(c['mat']),c['S'].ravel(),c['T'].ravel(),c['W'],c['H'],j)
    o={k:np.concatenate(v) for k,v in out.items()};o['U']=np.concatenate(uv);o['mats']=mats;o['R']=R;o['reg']=reg;return o
def bake(M,o,N,painter,ns=64,flt=2,name='x',extra=None,shade=1):# the picture
    T=o['T'];ti,wb=_ras(o['U'].astype(np.float64),T,N,0);ok=ti>=0;t=T[ti[ok]];w=wb[ok];w3=np.stack([1-w[:,0]-w[:,1],w[:,0],w[:,1]],1).clip(-.4,1.4);G=lambda a:(a[t]*w3.reshape(-1,3,*([1]*(a.ndim-1)))).sum(1);P=G(o['P']);Nn=nz(G(o['Nn']));d=dict(P=P,N=Nn,S=G(o['S']),T=G(o['Tt']),W=o['W'][t[:,0]],H=o['H'][t[:,0]],ch=o['ch'][t[:,0]],mat=o['mat'][t[:,0]],px=np.argwhere(ok));n=len(P);C=np.zeros((n,3),np.float32);h=np.zeros(n,np.float32);g=np.zeros(n,np.float32);al=np.ones(n,np.float32);d['e']=np.minimum(np.minimum(d['S'],d['W']-d['S']),np.minimum(d['T'],d['H']-d['T'])).clip(0)
    d['cd']=d['e'].copy()
    for j,c in enumerate(M.C):
        if c['k'].get('cor'):
            q=d['ch']==j;f=c['S'][c['S'].shape[0]//2]/c['W'];mids=[(f[1]+f[2])/2,(f[3]+f[4])/2,(f[5]+f[6])/2,(f[7]+f[8])/2];x=d['S'][q]/c['W'];d['cd'][q]=np.minimum(np.min([np.abs(x-t) for t in mids],0)*c['W'],np.minimum(d['T'][q],c['H']-d['T'][q]))
    for i,m in enumerate(o['mats']):
        q=d['mat']==i
        if not q.any():continue
        e={k:v[q] for k,v in d.items()};e['chart']=(lambda ch:M.C[ch]);r=painter(M,m,e);C[q]=r[0];h[q]=r[1];g[q]=r[2]
        if len(r)>3:al[q]=r[3]
    # relief -> turned normals
    Hh=np.zeros((N,N),np.float32);Hh[ok]=h;Pp=np.zeros((N,N,3),np.float32);Pp[ok]=P;ix=nd.distance_transform_edt(~ok,return_distances=False,return_indices=True);Hh=Hh[ix[0],ix[1]];Pp=Pp[ix[0],ix[1]];mt=np.full((N,N),-2);mt[ok]=d['ch']*100+d['mat']
    dx=lambda a:(np.roll(a,-1,1)-np.roll(a,1,1))/2;dy=lambda a:(np.roll(a,-1,0)-np.roll(a,1,0))/2;Tx=dx(Pp)[ok];Ty=dy(Pp)[ok];hx_=dx(Hh)[ok];hy_=dy(Hh)[ok];lx=(Tx**2).sum(1)+1e-10;ly=(Ty**2).sum(1)+1e-10;lim=(lx<.02**2)&(ly<.02**2);B=(Tx*(hx_/lx)[:,None]+Ty*(hy_/ly)[:,None])*lim[:,None];B-=Nn*(B*Nn).sum(1,keepdims=True);bl=np.linalg.norm(B,axis=1,keepdims=True);B*=np.minimum(1,.9/np.maximum(bl,1e-6));Nb=nz(Nn-B)
    tri=o['P'][T if extra is None else T].reshape(-1,9).astype('<f4')
    if extra is not None:tri=np.concatenate([tri,extra.astype('<f4')])
    pid='%s/ao_%s'%('out',name);open(pid+'.in','wb').write(struct.pack('<3i',len(tri),n,ns)+tri.tobytes()+np.concatenate([P+Nn*np.maximum(h,0)[:,None],Nb],1).astype('<f4').tobytes()+struct.pack('<f',.55));subprocess.run(['tool/ao',pid+'.in',pid+'.out'],check=True);A=np.fromfile(pid+'.out','<f4').reshape(-1,4);os.remove(pid+'.in');os.remove(pid+'.out')
    sk,up,fr,ob=A.T;cool=np.array([.86,.94,1.12]);warm=np.array([1.12,1.0,.86]);L=(.34+.30*(1-ob))[:,None]*cool+(sk*.42)[:,None]*np.array([1,1,1.04])+(up*.42)[:,None]*warm+(fr*.55)[:,None]*warm;hair=np.isin(d['mat'],[i for i,m in enumerate(o['mats']) if m in('_hair',)]);L=np.where(hair[:,None],1,L);L=1+(L-1)*shade;C=C*L
    im=np.zeros((N,N,3),np.float32);im[ok]=C;im=im[ix[0],ix[1]];g2=np.zeros((N,N),np.float32);g2[ok]=g;g2=g2[ix[0],ix[1]];a2=np.ones((N,N),np.float32);a2[ok]=al
    if flt:im=np.clip(im,0,1);k=kuw(im,flt);im=im*.35+k*.65
    s=im-nd.gaussian_filter(im,(2.2,2.2,0));im=np.clip(im+s*.35,0,1);al2=np.where(a2>=.99,.5+.5*g2,a2*.999);h_=np.zeros((N,N),bool);h_[ok]=hair;al2=np.where(h_,a2,al2);return np.concatenate([im,al2[...,None]],2)
def compact(o,U16=1):# equal corners become one
    P=np.round(o['P']*8000).astype('i2');Nn=np.round(o['Nn']*127).astype('i1');U=np.round(o['U'].clip(0,1)*65535).astype('u2');b=o['b'].astype('u1');w=np.round(o['w']*255).astype('u1');K=np.concatenate([P.astype('i8'),Nn.astype('i8'),U.astype('i8'),b.astype('i8'),w.astype('i8')],1);used=np.unique(np.concatenate([o['T'].ravel(),o['Lt'].ravel()]));u,f,inv=np.unique(K[used],axis=0,return_index=True,return_inverse=True);rk=np.argsort(np.argsort(f));mp=np.full(len(P),-1);mp[used]=rk[inv.ravel()];s=used[np.sort(f)];return dict(P=P[s],N=Nn[s],U=U[s],b=b[s],w=w[s],T=mp[o['T']],L=mp[o['Lt']],s=s)
