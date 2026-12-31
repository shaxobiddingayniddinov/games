import subprocess,json,numpy as np
from scipy import signal as S
SR=44100
def rd(p,rate=1):return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i','raw/%d.mp3'%p,'-ac','1','-ar',str(int(SR/rate)),'-f','f32le','-'],capture_output=True).stdout,np.float32).astype(float)
def flt(x,f,t):return S.sosfilt(S.butter(2,f,t,fs=SR,output='sos'),x)
def trim(a,th=.05):m=np.abs(a).max();i=int(np.argmax(np.abs(a)>m*th));a=a[max(0,i-90):];j=len(a)-int(np.argmax(np.abs(a[::-1])>m*.015));return a[:j]
def fade(a,d=None,f=.1):
    a=a.copy()
    if d:a=a[:int(d*SR)]
    n=min(len(a)//2,int(f*SR));a[-n:]*=np.linspace(1,0,n)**1.4;return a
def lev(a,g=1):
    w=int(.06*SR);p=np.sqrt(np.convolve(a*a,np.ones(w)/w,'same').max());a=a*(.23/(p+1e-9));m=np.abs(a).max()
    if m>.95:a=np.tanh(a/m*1.6)/np.tanh(1.6)*.95
    return a*g
def fs(k,d=None,st=0,rate=1,g=1,th=.05,h=45,l=0,f=.1):a=flt(rd(k,rate),h,'high');a=flt(a,l,'low') if l else a;return lev(fade(trim(a[int(st*SR):],th),d,f),g)
def add(*L):
    n=max(int(t*SR)+len(a) for a,g,t in L);o=np.zeros(n)
    for a,g,t in L:i=int(t*SR);o[i:i+len(a)]+=a*g
    return lev(o)
def loop(k,st,d,g=1,x=.8,h=30,l=0):
    a=flt(rd(k),h,'high');a=flt(a,l,'low') if l else a;i=int(st*SR);n=int(d*SR);f=int(x*SR);s=a[i:i+n+f].copy();e=s[n:n+f];s=s[:n];w=np.linspace(0,1,f);s[:f]=s[:f]*np.sqrt(w)+e*np.sqrt(1-w);return s/np.sqrt((s**2).mean())*.10*g
R=np.random.default_rng(7)
def noise(d,lo,hi,dec):q=np.arange(int(d*SR))/SR;return flt(R.standard_normal(len(q)),[lo,hi],'bandpass')*np.exp(-q*dec)
def sine(d,f0,f1,dec):q=np.arange(int(d*SR))/SR;f=f1+(f0-f1)*np.exp(-q*9);return np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-q*dec)*np.minimum(1,q/.002)
def bell(f,d,g=1,dec=5):q=np.arange(int(d*SR))/SR;return g*sum(a*np.sin(2*np.pi*f*r*q)*np.exp(-q*dec*k) for r,a,k in((1,1,1),(2.76,.45,1.7),(5.4,.22,2.6),(8.9,.1,4)))*np.minimum(1,q/.001)
def zap(d,a,b,g=1):q=np.arange(int(d*SR))/SR;f=b+(a-b)*np.exp(-q*22);x=S.square(2*np.pi*np.cumsum(f)/SR)*.4+np.sin(2*np.pi*np.cumsum(f)/SR);return flt(x,5200,'low')*np.exp(-q*14)*g
T=lambda f,d=.22,k=16:sine(d,f,f*.42,k)
o={}
# a stone touches down (3 of each), breaks (2 of each), slides one step (1 of each)
o['wood_d0']=add((fs(218461,.2,f=.1),.8,0),(fs(447922,.35,f=.2),.8,0),(T(150),.5,0));o['wood_d1']=add((fs(742356,.2,f=.1),1,0),(fs(692819,.12),.35,0),(T(140),.4,0));o['wood_d2']=add((fs(245919,.4,f=.2),.9,0),(fs(218460,.15,rate=.8),.5,0),(T(145),.4,0))
o['wood_b0']=add((fs(403644,.5,f=.25),1,0),(fs(164472,.5,f=.2),.8,.03),(fs(245919,.5,f=.3),.6,.10));o['wood_b1']=add((fs(403643,.6,f=.25),1,0),(fs(403645,.5,f=.2),.8,.05),(fs(447922,.35,rate=.85),.7,0))
o['wood_m']=fs(692828,.06,h=300,f=.04)
o['glas_d0']=add((fs(427389,.25,f=.12),.8,0),(fs(843537,.2,h=300),.4,0),(T(170,.16),.45,0),(bell(1568,.5,.10,9),1,0));o['glas_d1']=add((fs(262958,.2,f=.1),.8,0),(T(165,.16),.45,0),(bell(1760,.5,.10,9),1,0));o['glas_d2']=add((fs(868467,.2,f=.1),.9,0),(T(160,.16),.45,0),(bell(1396,.5,.10,9),1,0))
o['glas_b0']=add((fs(444135,.9,f=.5),1,0),(fs(336425,1.3,f=.8),.5,.04),(bell(2093,1.1,.12,4),1,0));o['glas_b1']=add((fs(221531,.5,f=.3),.9,0),(fs(883996,.6,f=.3),.7,.05),(fs(336425,1.2,rate=1.15,f=.8),.45,.02),(bell(2349,1.1,.12,4),1,.02))
o['glas_m']=fs(868466,.08,h=600,f=.05)
o['ston_d0']=add((fs(843529,.45,f=.25),.7,0),(fs(879272,.4,f=.2),.8,0),(T(110,.3,11),.6,0));o['ston_d1']=add((fs(569500,.4,f=.25),.8,0),(T(105,.3,11),.7,0));o['ston_d2']=add((fs(414853,.3,f=.2,rate=.75),.6,0),(fs(879272,.4,f=.2,rate=.9),.8,0),(T(100,.3,11),.5,0))
o['ston_b0']=add((fs(569508,.9,f=.5),1,0),(fs(576105,1.3,st=.3,f=.8),.7,.05),(fs(691985,.5,f=.3),.6,0),(T(90,.45,8),.6,0));o['ston_b1']=add((fs(569498,.8,f=.5),1,0),(fs(576107,1.4,f=.8),.7,.04),(fs(389618,.8,f=.4),.6,.02),(T(85,.45,8),.6,0))
o['ston_m']=fs(743246,.10,h=250,f=.06)
o['ice_d0']=add((fs(177215,.22,f=.14),.6,0),(fs(843524,.2,h=200),.6,0),(T(150,.2),.5,0));o['ice_d1']=add((fs(262635,.18,f=.1),.6,0),(fs(843533,.25),.6,0),(T(140,.2),.5,0))
o['ice_b0']=add((fs(719973,.8,f=.4),1,0),(fs(422633,.5,f=.3),.7,.02),(fs(883996,.6,f=.3),.5,.08));o['ice_b1']=add((fs(422633,.6,f=.3,rate=1.1),1,0),(fs(177215,.6,f=.3),.8,.03),(fs(336425,1.1,f=.7),.4,.05))
o['marb_d0']=add((fs(843537,.22,f=.12),.8,0),(fs(69923,.15,rate=.6),.4,0),(T(135,.22),.6,0));o['marb_d1']=add((fs(69925,.25,rate=.6,f=.1),.6,0),(fs(843533,.25),.7,0),(T(130,.22),.6,0))
o['marb_b0']=add((fs(583310,.6,f=.35),1,0),(fs(569508,.8,f=.5),.7,.03),(fs(576107,1.1,f=.7),.4,.08))
o['gold_d0']=add((fs(682148,.4,f=.3),.5,0),(fs(400115,.3,f=.2),.35,0),(T(160,.25),.6,0));o['gold_d1']=add((fs(489922,.2,h=200),.5,0),(fs(547603,.3,f=.2),.35,.01),(T(150,.25),.6,0))
o['gold_b0']=add((fs(565700,1.1,f=.6),.9,0),(fs(682151,.7,st=.3,f=.5),.6,0),(fs(547603,.3),.7,.05),(bell(1318,.9,.12,5),1,0));o['gold_b1']=add((fs(575581,.5,f=.3),.8,0),(fs(400115,.4,f=.2),.9,.04),(fs(682148,.6,f=.4),.6,0),(fs(565700,1.0,rate=1.15,f=.6),.6,.02))
o['neon_d0']=add((zap(.18,520,130),.8,0),(T(120,.2),.5,0));o['neon_d1']=add((zap(.18,640,110),.8,0),(T(110,.2),.5,0));o['neon_b0']=add((zap(.5,1900,90),.8,0),(noise(.5,1200,9000,11),1.4,0),(bell(1245,.9,.2,4),1,.03));o['neon_m']=lev(zap(.05,1500,900))
o['lava_b0']=add((fs(539972,.6,f=.35),1,0),(fs(569498,.8,f=.5),.8,0),(fs(576105,1.2,st=.3,f=.8),.5,.05),(T(80,.5,7),.6,0));o['lava_b1']=add((fs(683179,.9,f=.6),.7,0),(fs(569508,.8,f=.5),.9,.02),(T(85,.5,7),.6,0))
# everything else
o['fall']=add((fs(879272,.45,f=.25,rate=.85),1,0),(fs(569500,.5,f=.3),.4,0),(T(75,.4,8),.9,0));o['grow']=add((fs(667284,1.1,h=60,f=.5,rate=.8),1,0),(fs(719865,1.2,st=1,f=.6),.8,0),(fs(843529,.4),.5,.0))
o['boom']=add((fs(435415,1.5,h=32,f=.9),1,0),(fs(434431,1.6,h=32,f=1.),.7,0),(sine(.8,95,30,5),.9,0),(fs(576107,1.2,f=.7),.4,.15))
o['quake']=add((fs(719865,2.6,st=.8,f=1.3),1,0),(fs(576105,1.6,f=.8),.7,.1),(fs(232137,.7,f=.4),.9,.0),(fs(576107,1.6,f=1),.6,.5));o['hammer']=add((fs(653366,.4,f=.25),1,0),(fs(682148,.7,f=.5),.6,0),(fs(569498,.9,f=.5),.9,.02),(sine(.5,90,34,8),1,0))
o['sand']=fs(326301,1.5,st=.5,h=200,f=.8);o['fire']=fs(683179,1.1,f=.7);o['clank0']=fs(682148,.5,f=.35);o['clank1']=fs(682151,.6,st=.3,f=.4)
a=rd(339069);i=int(.03*SR);o['tick']=lev(fade(a[i:i+int(.25*SR)],None,.1))
o['gem']=add((fs(745014,.5,h=300,f=.4),.5,0),(bell(1760,1.0,.5,4),1,0),(bell(2637,1.0,.4,4),1,.07));o['charge']=add((bell(880,1.2,.6,3),1,0),(bell(1318,1.2,.6,3),1,.09),(bell(1760,1.4,.7,3),1,.18))
o['hold']=add((noise(.16,900,5200,18),1,0),(fs(743262,.2,h=200,f=.1),.5,.02))
o['whsh']=(lambda a:lev(a*np.sin(np.linspace(0,np.pi,len(a)))**1.5))(noise(.22,700,6000,3))
# guardians: a word when they come and strike, a cry when hit, the end
def deep(k,d,r,st=0,**q):return fs(k,d,st=st,rate=r,h=40,f=.35,**q)
o['g0_c']=add((deep(345733,1.7,.9),1,0),(fs(504070,1.7,h=80,f=.4),.6,0));o['g0_h']=add((deep(555420,.6,.75),1,0),(fs(403643,.5),.6,0))
o['g1_c']=add((deep(261150,1.1,1.45),.7,0),(bell(415,1.6,.6,2.4),1,0),(bell(440,1.6,.5,2.4),1,.05));o['g1_h']=add((deep(555419,.5,1.35),.7,0),(fs(444135,.5,f=.3),.7,0))
o['g2_c']=add((deep(614009,1.9,.72),1,0),(fs(667284,1.1,h=60,rate=.7,f=.5),.7,.1));o['g2_h']=add((deep(555420,.6,.62),1,0),(fs(569500,.5),.7,0))
o['g3_c']=add((deep(614014,1.3,1.0),1,0),(fs(177215,.5),.5,.1));o['g3_h']=add((deep(555419,.6,1.0),1,0),(fs(719973,.5),.5,0))
o['g4_c']=add((deep(345732,1.3,.95,.4),1,0),(fs(682151,.9,st=.3),.4,.05));o['g4_h']=add((deep(555420,.6,.85),1,0),(fs(583310,.5),.6,0))
o['g5_c']=add((deep(614009,2.0,.6),1,0),(fs(539972,.6),.7,.2),(fs(683179,1.2,rate=.8),.5,.1));o['g5_h']=add((deep(555419,.7,.6),1,0),(fs(539972,.5),.6,0))
L={}
out=[np.zeros(int(.05*SR)),np.sin(np.arange(int(.004*SR))*.9)*.9,np.zeros(int(.06*SR))];spr={};t=sum(len(a) for a in out)/SR;t0=.05
for k,a in o.items():
    spr[k]=[round(t-t0,3),round(len(a)/SR,3)];out.append(a);p=np.zeros(int(.06*SR));out.append(p);t+=(len(a)+len(p))/SR
x=np.concatenate(out);print('len',round(t,1),'n',len(o),'peak',np.abs(x).max());x=np.clip(x,-1,1)
subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','1','-i','-','-c:a','libmp3lame','-b:a','72k','/home/user/games/dropstone/sfx.mp3'],input=x.astype(np.float32).tobytes())
json.dump(spr,open('spr.json','w'),separators=(',',':'))
