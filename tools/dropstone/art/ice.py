# our own night with northern lights over ice mountains
import numpy as np,cv2
R=np.random.default_rng(4)
def nz(w,h,fx,fy,o=5):
    a=np.zeros((h,w),np.float32);k=1
    for i in range(o):a+=cv2.resize(R.random((max(2,int(fy*2**i)),max(2,int(fx*2**i)))).astype(np.float32),(w,h),interpolation=cv2.INTER_CUBIC)*k;k*=.5
    return (a-a.min())/(a.max()-a.min())
def sky(W,H,hor,sc,seed=0):
    y,x=np.mgrid[0:H,0:W].astype(np.float32);t=np.clip(y/(H*hor),0,1)[...,None];o=(1-t)*np.array([.012,.018,.06])+t*np.array([.03,.10,.19])
    for i,(b,am,c1,c2,g) in enumerate([(.62,.10,(.10,1.0,.52),(.42,.16,.95),1.0),(.46,.14,(.08,.85,.70),(.65,.12,.75),.75),(.72,.06,(.2,1.0,.35),(.1,.5,.9),.5)]):
        base=(b+am*np.sin(x[0]/W*2*np.pi*(1+i*.6)*sc+i*2.1)+.05*np.sin(x[0]/W*2*np.pi*3.3*sc+i))*H*hor;d=(base[None]-y)/(H*hor);ray=.45+.75*nz(W,1,60*sc,2,3)[0][None]*(.6+.4*nz(W,H,14*sc,1.4,3));a=np.where(d>0,np.exp(-d*5.2),np.exp(d*38))*ray*g*(.35+.65*nz(W,1,5*sc,2,2)[0][None]);m=np.clip(d*2.6,0,1)[...,None];o=o+a[...,None]*((1-m)*np.array(c1)+m*np.array(c2))*.95
    return o
W,H=1024,768;o=sky(W,H,.80,1)
for k in range(260):
    x,y,r=R.random()*W,R.random()*H*.6,1.2+R.random()*1.5;cv2.circle(o,(int(x),int(y)),int(r+1),tuple(np.array([.8,.9,1.])*(.25+R.random()*.9)),-1,cv2.LINE_AA)
x=np.arange(W)
for j,(hh,am,c,sn) in enumerate([(.66,.17,(.045,.10,.19),(.16,.34,.52)),(.76,.13,(.03,.075,.14),(.13,.28,.44)),(.88,.10,(.02,.05,.10),(.10,.22,.36))]):
    r=1-np.abs(nz(W,1,5+j*3,2,6)[0]*2-1);top=(hh-am*r)*H;y=np.arange(H)[:,None];m=(y>top[None]).astype(np.float32);sl=np.gradient(cv2.GaussianBlur(top[None].astype(np.float32),(0,0),2)[0]);n=nz(W,H,30,24,4);lit=np.clip(.45-sl*.5+(n-.5)*1.3,0,1)[None][0]*np.clip(1-(y-top[None])/(H*.22),0,1);c3=np.array(c)+(np.array(sn)-np.array(c))*lit[...,None];o=o*(1-m[...,None])+c3*m[...,None]
o=cv2.GaussianBlur(o.astype(np.float32),(0,0),3.2);k=np.zeros((13,13),np.float32);cv2.circle(k,(6,6),6,1,-1);o=cv2.filter2D(o,-1,k/k.sum());vy,vx=np.mgrid[0:H,0:W];o*=(1-.5*(((vx/W-.5)**2+(vy/H-.5)**2)*2))[...,None];cv2.imwrite('/home/user/games/dropstone/bg/ice.jpg',(np.clip(o[...,::-1]*1.15,0,1)**(1/2.2)*255).astype(np.uint8),[1,82])
e=sky(512,256,.52,2);yy=np.arange(256)[:,None,None]/256;e=np.where(yy>.5,np.array([.16,.27,.40])*(1.1-yy*.5),e*2.4);e[20:44,180:260]+=np.array([2.2,3.0,4.0]);e=np.concatenate([e[:,256:],e[:,:256]],1);cv2.imwrite('/home/user/games/dropstone/env/ice.jpg',(np.sqrt(e*1.0045/(1+e)).clip(0,1)*255).astype(np.uint8)[...,::-1],[1,88])
