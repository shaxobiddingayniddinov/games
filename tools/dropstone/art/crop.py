# a part of a panorama as a room picture with real blur of a lens (light disks): python3 -I crop.py sheet | make
import cv2,numpy as np,sys,os
P='/tmp/claude-0/s/174674653635/scratchpad/ph/h2/'
C={}
def pano(n):
    if n not in C:
        a=cv2.imread(P+n+'.hdr',-1).astype(np.float32);C[n]=a
    return C[n]
def crop(n,yaw,pitch,fov,W=1024,H=768,blur=9):
    a=pano(n);f=W/2/np.tan(np.radians(fov/2));x,y=np.meshgrid(np.arange(W)-W/2+.5,np.arange(H)-H/2+.5);d=np.stack([x/f,-y/f,np.ones_like(x)],-1);d/=np.linalg.norm(d,axis=-1,keepdims=True);p=np.radians(pitch);c,s=np.cos(p),np.sin(p);yy=d[...,1]*c+d[...,2]*s;zz=-d[...,1]*s+d[...,2]*c;lon=np.arctan2(d[...,0],zz)+np.radians(yaw);lat=np.arcsin(np.clip(yy,-1,1));h,w=a.shape[:2]
    u=((lon/(2*np.pi)+.5)%1*w).astype(np.float32);v=((.5-lat/np.pi)*h).astype(np.float32);o=cv2.remap(np.concatenate([a,a[:,:4]],1),u,v,cv2.INTER_LINEAR)
    if blur:
        k=np.zeros((2*blur+1,)*2,np.float32);cv2.circle(k,(blur,blur),blur,1,-1,cv2.LINE_AA);k/=k.sum();o=cv2.filter2D(np.minimum(o,np.percentile(o,99.6)*3),-1,k,borderType=cv2.BORDER_REFLECT);o=cv2.GaussianBlur(o,(0,0),blur*.22)
    return o
def tone(o,ex=1,tint=(1,1,1),sat=1,con=1,vg=.35):
    o=o/np.exp(np.log(o.mean(-1)+1e-4).mean())*.18*ex;l=o.mean(-1,keepdims=True);o=(l+(o-l)*sat)*np.array(tint[::-1],np.float32);o=np.clip(o,0,None);o=(o*(2.51*o+.03))/(o*(2.43*o+.59)+.14);o=np.clip(o,0,1)**con;h,w=o.shape[:2];y,x=np.mgrid[0:h,0:w];r=((x/w-.5)**2+(y/h-.5)**2)*2;o=o*(1-vg*r)[...,None];return (np.clip(o,0,1)**(1/2.2)*255).astype(np.uint8)
if __name__=='__main__':
    if sys.argv[1]=='sheet':
        n=sys.argv[2];S=[]
        for p in(0,18):S.append(np.concatenate([cv2.resize(tone(crop(n,y,p,70,W=480,H=360,blur=4)),(320,240)) for y in range(-180,180,60)],1))
        cv2.imwrite('/tmp/claude-0/s/174674653635/scratchpad/ph/sh_%s.jpg'%n,np.concatenate(S))
    if sys.argv[1]=='make':
        O='/home/user/games/dropstone/'
        # name: panorama, yaw, pitch, fov, exposure, tint, saturation, contrast, blur
        R={'wood':('carpentry_shop_02',-96,8,74,.50,(1.34,.90,.56),.55,1.12,9),'crystal':('hikers_cave',12,6,96,.55,(.62,.66,1.5),.25,1.25,9),'stone':('drachenfels_cellar',-120,4,100,.42,(1.5,.62,.34),.5,1.35,8),
           'marble':('old_hall',92,10,88,.75,(1.04,1.0,.94),.55,1.05,9),'lava':('small_cave',20,6,104,.42,(1.9,.46,.16),.35,1.4,9),'gold':('music_hall_01',0,9,80,.62,(1.15,.92,.62),.95,1.15,9),'neon':('neon_photostudio',6,2,74,.95,(.72,.62,1.25),1.35,1.3,10)}
        for k,(n,ya,pi,fo,ex,ti,sa,co,bl) in R.items():
            if len(sys.argv)>2 and k not in sys.argv[2:]:continue
            i=tone(crop(n,ya,pi,fo,blur=bl),ex,ti,sa,co);cv2.imwrite(O+'bg/%s.jpg'%k,i,[1,80])
            # light from around, turned so that the part behind the well is also behind it here
            a=pano(n);a=np.roll(a,int(-ya/360*a.shape[1])+a.shape[1]//4*0,1);a=cv2.resize(a,(512,256),interpolation=cv2.INTER_AREA);a=a/np.exp(np.log(a.mean(-1)+1e-4).mean())*.30;l=a.mean(-1,keepdims=True);a=(l+(a-l)*sa)*np.array(ti[::-1],np.float32);a=np.clip(a,0,60);cv2.imwrite(O+'env/%s.jpg'%k,(np.sqrt(a*1.0045/(1+a)).clip(0,1)*255).astype(np.uint8),[1,86])
