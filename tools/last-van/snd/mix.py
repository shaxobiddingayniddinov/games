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
o={}
o['burn0']=add((fs(637533,.9,f=.5),1,0),(fs(244926,1.1,f=.7),.8,.02),(sine(.3,130,55,12),.7,0));o['burn1']=add((fs(412558,1.1,f=.7),1,0),(fs(637533,.8,rate=1.12,f=.5),.7,.02),(sine(.3,120,50,12),.7,0))
o['turbo']=add((fs(244926,2.2,f=1.4,rate=1.1),1,0),(fs(234782,1.4,h=900,f=.8),.45,.15),(sine(.7,170,60,5),.6,0))
o['clang0']=fs(270588,.45,h=250,f=.35);o['clang1']=fs(270589,.45,h=250,f=.35);o['clang2']=fs(784154,.4,h=250,f=.3)
o['nut1']=add((fs(551497,.7,f=.2),1,0),(fs(270588,.5,h=500,f=.4),.6,.42))
o['wood0']=fs(667654,.3,f=.2);o['wood1']=fs(667655,.3,f=.2);o['wood2']=fs(577454,.35,f=.2);o['wood3']=fs(723568,.35,f=.2)
o['crate0']=fs(66779,.9,f=.5);o['crate1']=fs(66778,.9,f=.5);o['crate2']=fs(66780,.9,f=.5);o['pot0']=fs(810043,1.0,f=.5);o['pot1']=fs(810043,.9,rate=1.18,f=.5);o['squash0']=fs(159666,.6,f=.3);o['squash1']=fs(159662,.45,f=.2)
o['splash0']=add((fs(195955,.6,f=.3),1,0),(fs(867456,.9,f=.5),.7,.03));o['splash1']=fs(867464,.9,f=.5);o['fill']=add((fs(825031,.7,f=.3),1,0),(fs(867456,.6,rate=1.2,f=.4),.5,.1));o['hiss']=add((fs(234782,1.5,h=300,f=.9),1,0),(fs(195955,.5),.5,0))
o['boom']=add((fs(435415,1.9,h=32,f=1.),1,0),(fs(434431,2.2,h=32,f=1.4),.8,0),(sine(.9,95,30,4.5),1,0),(fs(842170,1.4,h=300,f=.9),.28,.12),(fs(234782,1.3,h=900,f=.9),.3,.3))
o['thunder0']=fs(683417,5.2,h=30,f=2.4,th=.1);o['thunder1']=fs(696549,5.0,h=30,f=2.4,th=.1)
o['horn']=add((fs(615566,.7,f=.12),1,0),(fs(615566,.7,rate=.84,f=.12),.7,0));o['whistle']=fs(71778,1.7,h=300,f=.7)
for i,k in enumerate((384879,384875,384881,384886)):o['step%d'%i]=fs(k,.26,h=120,f=.14)
for i,k in enumerate((421148,421152,421153,421140)):o['stepw%d'%i]=fs(k,.2,h=70,f=.1)
o['whoosh0']=fs(419341,.45,f=.25);o['whoosh1']=fs(523230,.45,f=.25);o['grab']=fs(395328,.3,f=.15)
o['gate']=add((fs(361823,.8,f=.4),.7,0),(fs(842170,.8,h=120,f=.6),.6,.03),(fs(508272,.8,f=.4),.5,0));o['latch']=add((fs(481789,.4,f=.2),1,.12),(fs(828134,.6,f=.3),.8,0))
o['crash']=add((fs(351370,1.2,f=.8),.8,0),(fs(842170,1.4,f=.9),.7,.05),(fs(342534,.6),.8,0));o['coin']=fs(350875,.3,f=.2);o['cheer']=fs(859009,4.2,f=1.6)
o['bump0']=fs(879272,.4,f=.25);o['bump1']=add((fs(342534,.5,f=.3),1,0),(fs(508272,.4,f=.3),.3,.03));o['bump2']=add((fs(879272,.4,f=.25),1,0),(fs(667655,.3),.4,.02))
# ---- the full game: goats, crows, trees, rocks, wind, sea, rain, night
o['goat0']=fs(842308,.8,h=150,f=.15);o['goat1']=fs(777755,.8,h=150,f=.15);o['goat2']=fs(689407,.75,h=150,f=.15);o['goat3']=fs(581240,1.0,h=150,f=.3,rate=1.1)
o['caw0']=fs(361470,.45,h=250,f=.12);o['caw1']=fs(813115,.6,h=250,f=.2);o['caw2']=fs(741366,.9,h=250,f=.2)
o['flap0']=fs(414671,.8,h=120,f=.3);o['flap1']=fs(240469,.5,h=120,f=.2)
def strokes(k,n,d):
    a=flt(rd(k),200,'high');w=int(.05*SR);e=np.convolve(np.abs(a),np.ones(w)/w,'same');r=[]
    while len(r)<n:
        i=int(np.argmax(e));s=max(0,i-int(d*.45*SR));r.append(lev(fade(a[s:s+int(d*SR)]*np.minimum(1,np.arange(int(d*SR))/(.03*SR)),None,.08)));e[max(0,i-int(.5*SR)):i+int(.5*SR)]=0
    return r
for i,a in enumerate(strokes(566040,3,.32)):o['saw%d'%i]=a
o['crack0']=fs(164472,.5,h=80,f=.25);o['crack1']=fs(354095,.8,h=80,f=.3)
o['tree']=add((fs(139952,2.6,h=40,f=1.2),1,0),(fs(164472,.5,h=80,f=.25),.7,0),(sine(.6,80,34,5),.7,.55))
o['slide']=fs(655368,4.6,st=1.8,h=35,f=1.8);o['rock0']=add((fs(105280,.9,h=35,f=.5),1,0),(sine(.4,90,38,9),.8,0));o['rock1']=add((fs(105281,.9,h=35,f=.5),1,0),(sine(.4,80,34,9),.8,0))
o['gust']=(lambda a:lev(a*np.sin(np.linspace(0,np.pi,len(a)))**.7))(flt(rd(726317),60,'high')[int(3.4*SR):int(7.0*SR)])
L={'Lfire':loop(813328,3,5),'Lwind':loop(675710,3,8,h=60),'Lroad':loop(685231,20,6,h=50),'Lsea':loop(829629,8,9,h=50,g=.8,x=1.6),'Lrain':loop(671409,4,5,h=80),'Lnight':loop(637083,6,6,h=200)}
out=[];spr={};t=0
for k,a in list(o.items())+list(L.items()):
    if k[0]=='L':a=np.concatenate([a[-int(.06*SR):],a,a[:int(.06*SR)]]);spr[k]=[round(t+.06,3),round(len(a)/SR-.12,3)]
    else:spr[k]=[round(t,3),round(len(a)/SR,3)]
    out.append(a);p=np.zeros(int(.07*SR));out.append(p);t+=(len(a)+len(p))/SR
x=np.concatenate(out);print('len',t,'peak',np.abs(x).max());x=np.clip(x,-1,1)
subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','1','-i','-','-c:a','libmp3lame','-b:a','64k','/home/user/games/last-van/sfx.mp3'],input=x.astype(np.float32).tobytes())
json.dump(spr,open('spr.json','w'),separators=(',',':'))
import sys
if len(sys.argv)>1:
    r=np.load('ride.npy');s=np.load('storm.npy');n=len(r);P=int(.5*32000);m=np.concatenate([r[-P:],r,r[:P],s[-P:],s,s[:P]]);print('music',n/32000,len(m)/32000)
    subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar','32000','-ac','1','-i','-','-c:a','libmp3lame','-b:a','64k','/home/user/games/last-van/music.mp3'],input=(m*.9).astype(np.float32).tobytes())
