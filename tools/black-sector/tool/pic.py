# picture helpers: oil-paint filter, noise, colour maths
import numpy as np
from numba import njit,prange
from PIL import Image
@njit(parallel=True,cache=True)
def kuw(a,r):
    h,w,c=a.shape;o=np.empty_like(a)
    for y in prange(h):
        for x in range(w):
            bv=1e9;bm=(0.,0.,0.)
            for q in range(4):
                sx=0 if q&1 else -r;sy=0 if q&2 else -r;n=0;s0=0.;s1=0.;s2=0.;q0=0.;q1=0.;q2=0.
                for j in range(r+1):
                    for i in range(r+1):
                        Y=(y+sy+j);X=(x+sx+i);Y=0 if Y<0 else h-1 if Y>=h else Y;X=0 if X<0 else w-1 if X>=w else X
                        u=a[Y,X,0];v=a[Y,X,1];t=a[Y,X,2];s0+=u;s1+=v;s2+=t;q0+=u*u;q1+=v*v;q2+=t*t;n+=1
                v_=(q0-s0*s0/n)+(q1-s1*s1/n)+(q2-s2*s2/n)
                if v_<bv:bv=v_;bm=(s0/n,s1/n,s2/n)
            o[y,x,0]=bm[0];o[y,x,1]=bm[1];o[y,x,2]=bm[2]
    return o
@njit(parallel=True,cache=True)
def kuwt(a,r):# the same for pictures that repeat
    h,w,c=a.shape;o=np.empty_like(a)
    for y in prange(h):
        for x in range(w):
            bv=1e9;m0=0.;m1=0.;m2=0.
            for q in range(4):
                sx=0 if q&1 else -r;sy=0 if q&2 else -r;n=0;s0=0.;s1=0.;s2=0.;q0=0.;q1=0.;q2=0.
                for j in range(r+1):
                    for i in range(r+1):
                        Y=(y+sy+j)%h;X=(x+sx+i)%w;u=a[Y,X,0];v=a[Y,X,1];t=a[Y,X,2];s0+=u;s1+=v;s2+=t;q0+=u*u;q1+=v*v;q2+=t*t;n+=1
                v_=(q0-s0*s0/n)+(q1-s1*s1/n)+(q2-s2*s2/n)
                if v_<bv:bv=v_;m0=s0/n;m1=s1/n;m2=s2/n
            o[y,x,0]=m0;o[y,x,1]=m1;o[y,x,2]=m2
    return o
def load(p,sz=None,mode='RGB'):
    i=Image.open(p).convert(mode)
    if sz:i=i.resize(sz if isinstance(sz,tuple) else (sz,sz),Image.LANCZOS)
    return np.asarray(i,np.float32)/255
def save(a,p,**k):Image.fromarray((np.clip(a,0,1)*255+.5).astype('u1')).save(p,**k)
def paint(a,r=3,mix=.8,sat=1.12,con=1.08):# photo -> oil paint
    k=kuw(a[...,:3].astype(np.float32),r);b=a[...,:3]*(1-mix)+k*mix;l=b@np.array([.3,.59,.11],np.float32);b=l[...,None]+(b-l[...,None])*sat;m=b.mean();b=m+(b-m)*con;o=a.copy();o[...,:3]=np.clip(b,0,1);return o
def hx(c):c=c.lstrip('#');return np.array([int(c[i:i+2],16) for i in(0,2,4)],np.float32)/255
def vnoise(h,w,cell,seed=0,oct=4,wrap=False):# soft noise 0..1
    R=np.random.default_rng(seed);o=np.zeros((h,w),np.float32);a=1.;t=0
    for k in range(oct):
        gy=max(2,int(round(h/cell)));gx=max(2,int(round(w/cell)));g=R.random((gy,gx)).astype(np.float32)
        y=np.arange(h)/h*gy;x=np.arange(w)/w*gx;yi=y.astype(int);xi=x.astype(int);fy=(y-yi);fx=(x-xi);fy=(fy*fy*(3-2*fy))[:,None];fx=(fx*fx*(3-2*fx))[None];y1=(yi+1)%gy;x1=(xi+1)%gx
        o+=a*((g[yi][:,xi]*(1-fx)+g[yi][:,x1]*fx)*(1-fy)+(g[y1][:,xi]*(1-fx)+g[y1][:,x1]*fx)*fy);t+=a;a*=.5;cell=max(1.5,cell/2)
    return o/t
