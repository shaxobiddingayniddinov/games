# a painted look: anisotropic brush strokes (Kuwahara along the shapes), then a little contrast
import sys,numpy as np
from PIL import Image
from scipy import ndimage as N
from numba import njit,prange
@njit(parallel=True,fastmath=True)
def kuw(I,tx,ty,A,R):
    h,w,_=I.shape;O=np.zeros_like(I);S=8
    for y in prange(h):
        for x in range(w):
            c,s=tx[y,x],ty[y,x];a=1+A[y,x]*1.6;m=np.zeros((S,3));v=np.zeros((S,3));k=np.zeros(S);r=int(R*a+1)
            for j in range(-r,r+1):
                for i in range(-r,r+1):
                    u=(i*c+j*s)/a;q=(-i*s+j*c)*(.55+.45*a) if a>1 else -i*s+j*c;d=u*u+q*q
                    if d>R*R:continue
                    yy=min(max(y+j,0),h-1);xx=min(max(x+i,0),w-1);g=np.exp(-d/(R*R)*2.);an=(np.arctan2(q,u)+np.pi)/(2*np.pi)*S
                    for z in range(-1,2):
                        n=int(an+z+S)%S;f=an-(int(an)+z+.5);wt=g*np.exp(-f*f*2.2)
                        k[n]+=wt
                        for t in range(3):
                            p=I[yy,xx,t];m[n,t]+=wt*p;v[n,t]+=wt*p*p
            W=0.
            for n in range(S):
                if k[n]<=0:continue
                e=0.
                for t in range(3):
                    mm=m[n,t]/k[n];e+=abs(v[n,t]/k[n]-mm*mm)
                b=1./(1.+(e*1200.)**3.);W+=b
                for t in range(3):O[y,x,t]+=b*m[n,t]/k[n]
            for t in range(3):O[y,x,t]/=max(W,1e-9)
    return O
def paint(im,R=5,mix=.85,con=1.06):
    a=np.asarray(im.convert('RGB')).astype(np.float64)/255;g=a.mean(2);gx=N.sobel(g,1);gy=N.sobel(g,0);E,F,G=[N.gaussian_filter(q,2.4) for q in(gx*gx,gx*gy,gy*gy)]
    D=np.sqrt((E-G)**2+4*F*F);l1=(E+G+D)/2;l2=(E+G-D)/2;th=.5*np.arctan2(2*F,E-G)+np.pi/2;A=np.where(l1+l2>1e-6,(l1-l2)/(l1+l2+1e-9),0)
    o=kuw(a,np.cos(th),np.sin(th),A,R);sh=o+(o-N.gaussian_filter(o,(1.6,1.6,0)))*.9;o=sh*mix+a*(1-mix);r=np.random.default_rng(3).standard_normal(g.shape);r=N.gaussian_filter(r,1.1);o+=(r/r.std()*.010)[...,None]
    L=o.mean(2,keepdims=True);o=L+(o-L)*1.06;o=.5+(o-.5)*con;return Image.fromarray((np.clip(o,0,1)*255+.5).astype(np.uint8))
if __name__=='__main__':paint(Image.open(sys.argv[1]),int(sys.argv[3]) if len(sys.argv)>3 else 5).save(sys.argv[2])
