# LEAPJACK sounds: CC0 recordings of freesound.org, cut and laid over each other, plus our own bells and tones. Run in the folder with raw/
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
A=lambda a:a*np.sin(np.linspace(0,np.pi,len(a)))**1.3

def glide(d,a,b,k=9,dec=6,h2=.25):q=np.arange(int(d*SR))/SR;f=b+(a-b)*np.exp(-q*k);p=2*np.pi*np.cumsum(f)/SR;return(np.sin(p)+h2*np.sin(2*p)+h2*.5*np.sin(3*p))*np.exp(-q*dec)*np.minimum(1,q/.004)*np.minimum(1,(d-q)/.03)
o['click']=add((bell(900,.10,.6,34),1,0),(noise(.05,1500,7000,80),1,0));o['buy']=add((bell(1318,.5,.5,8),1,0),(bell(1760,.6,.5,7),1,.07),(fs(337868,.4,f=.3),.4,0))
# hero: jump = a soft rising note with air, never shrill
o['jump0']=add((glide(.22,250,520,11,7),1,0),(A(noise(.16,500,3000,6)),1.1,0));o['jump1']=add((glide(.23,268,560,11,7),1,0),(A(noise(.16,520,3200,6)),1.1,0))
o['flap']=fs(389634,.5,h=120,f=.25);o['swim']=add((fs(398042,.7,st=.2,h=90,f=.4),1,0),(glide(.2,300,520,12,10),.3,.03)) if __import__('os').path.exists('raw/398042.mp3') else fs(451126,.6,f=.4)
o['spl']=add((fs(321490,1.0,f=.6),.9,0),(fs(867456,1.0,f=.6),.8,0));o['bub']=add(*[(glide(.09,380+i*90,760+i*130,20,14),.8,i*.075) for i in range(4)])
o['land0']=add((fs(421135,.25,f=.15),.7,0),(T(100,.16),.8,0));o['land1']=add((fs(421128,.25,f=.15),.7,0),(T(92,.16),.8,0))
o['sgr0']=fs(421128,.2,h=200,f=.1);o['sgr1']=fs(421130,.2,h=200,f=.1);o['swd0']=add((fs(421153,.16,f=.08),1,0),(T(190,.1,30),.5,0));o['swd1']=add((fs(421152,.16,f=.08),1,0),(T(175,.1,30),.5,0))
o['sst0']=add((fs(421148,.13,h=300,f=.08),1,0),(noise(.05,1800,7000,70),.4,0));o['sst1']=add((fs(421153,.13,h=350,rate=1.2,f=.08),1,0),(noise(.05,1600,6500,70),.4,0))
o['ssn0']=lev(A(noise(.13,900,5200,4))*(1+.8*np.sign(np.sin(np.arange(int(.13*SR))*.012))));o['ssn1']=lev(A(noise(.14,800,4700,4))*(1+.8*np.sign(np.sin(np.arange(int(.14*SR))*.011))))
o['dash']=add((A(noise(.30,300,3200,3)),2,0),(fs(59995,.25,f=.12),.5,0));o['bonk']=add((fs(655600,.1),0,0),(T(210,.18,18),.8,0),(fs(218460,.2,f=.1),.8,0)) if 0 else add((T(210,.18,18),.8,0),(fs(447922,.25,f=.15),.8,0))
o['slam']=add((fs(569498,.8,f=.5),.8,0),(fs(342534,.6,f=.3),.8,0),(T(75,.4,8),.9,0))
q=np.arange(int(.42*SR))/SR;f=210+190*q/.42+90*np.sin(2*np.pi*15*q)*np.exp(-q*7);o['spring']=lev((lambda p:np.sin(p)+.35*np.sin(2*p)+.2*np.sin(3*p))(2*np.pi*np.cumsum(f)/SR)*np.exp(-q*5)*np.minimum(1,q/.003)*np.minimum(1,(.42-q)/.05))
# blocks
o['brk0']=add((fs(569508,.7,f=.4),1,0),(fs(66779,.5,f=.3),.6,0),(T(120,.2),.5,0));o['brk1']=add((fs(569500,.7,f=.4),1,0),(fs(66780,.5,f=.3),.6,0),(T(112,.2),.5,0))
o['rock0']=add((fs(569498,.8,f=.5),1,0),(fs(843533,.3,f=.2),.6,0));o['rock1']=add((fs(569508,.8,rate=.85,f=.5),1,0),(fs(843524,.25,f=.15),.6,0))
o['bump']=add((T(170,.14,22),.9,0),(fs(667655,.18,f=.1),.7,0));o['ding']=add((bell(1568,.6,.5,7),1,0),(bell(2093,.6,.4,7),1,.06));o['bell']=add((bell(784,1.2,.6,3.4),1,0),(bell(1175,1.,.3,4),1,.01),(fs(337871,.3,f=.2),.25,0))
o['crk']=add((fs(843524,.25,f=.15),.8,0),(fs(403644,.3,f=.2),.5,.03));o['pow']=add((A(noise(.5,900,6000,2)),.8,0),(glide(.5,330,990,4,3),.8,0));o['pop']=add((glide(.1,520,260,22,18),1,0),(noise(.04,900,5000,60),.6,0))
# foes
o['stomp0']=add((fs(159662,.28,f=.15),.55,0),(glide(.16,330,120,14,12),1,0),(T(120,.18),.6,0));o['stomp1']=add((fs(159662,.28,rate=1.15,f=.15),.55,0),(glide(.16,370,135,14,12),1,0),(T(130,.18),.6,0))
o['kick']=add((T(150,.18),.9,0),(fs(667654,.2,f=.1),.8,0));o['tin0']=add((fs(784154,.5,f=.35),.8,0),(fs(337868,.35,f=.25),.5,0));o['tin1']=add((fs(682148,.45,f=.3),.8,0),(fs(337871,.35,f=.25),.5,0))
O=[i for i in(164651,863463) if __import__('os').path.exists('raw/%d.mp3'%i)];o['owl']=fs(O[0],1.1,h=150,f=.4) if O else add((glide(.22,420,380,5,3,.1),.8,0),(glide(.45,440,360,4,3,.1),1,.3))
o['gun']=add((fs(458398,.35,f=.2),.7,0),(T(105,.35,10),1,0),(fs(539972,.4,f=.3),.4,0));o['fire']=add((A(noise(.3,300,2600,3)),1.4,0),(fs(637533,.5,f=.3),.7,0));o['flame']=fs(637533,.8,st=.1,h=80,f=.4);o['steam']=fs(234782,.8,h=200,f=.4)
o['boom']=add((fs(435415,1.0,h=36,f=.6),1,0),(fs(431174,.7,f=.4),.6,0),(sine(.5,95,34,7),.8,0));o['ice']=add((fs(221531,.5,f=.3),.7,0),(fs(683180,.6,f=.4),.6,0),(bell(2093,.6,.25,7),1,0));o['thump']=add((fs(569498,.9,rate=.8,h=36,f=.5),.9,0),(fs(342534,.8,rate=.8,f=.4),.8,0),(sine(.5,85,36,7),1,0))
q=np.arange(int(.3*SR))/SR;o['hurt']=lev(np.sin(2*np.pi*np.cumsum(520*np.exp(-q*4)+40*np.sin(2*np.pi*24*q))/SR)*np.exp(-q*7)*np.minimum(1,q*300)*np.minimum(1,(.3-q)/.03)+noise(.3,300,2500,22)*.4)
o['roar']=add((fs(429083,1.4,rate=.9,h=45,f=.7),1,0),(fs(204912,1.2,st=.2,h=45,f=.6),.5,0));o['horn']=fs(71778,1.2,st=.3,rate=.8,h=100,f=.5);o['door']=add((fs(828134,.6,f=.3),.5,0),(fs(447922,.35,f=.2),.8,0),(fs(451695,.5,f=.3),.5,.05));o['cheer']=fs(393402,1.5,st=.1,h=150,f=.7)
L={}
out=[np.zeros(int(.05*SR)),np.sin(np.arange(int(.004*SR))*.9)*.9,np.zeros(int(.06*SR))];spr={};t=sum(len(a) for a in out)/SR;t0=.05
for k,a in o.items():
    spr[k]=[round(t-t0,3),round(len(a)/SR,3)];out.append(a);p=np.zeros(int(.06*SR));out.append(p);t+=(len(a)+len(p))/SR
x=np.concatenate(out);print('len',round(t,1),'n',len(o),'peak',np.abs(x).max());x=np.clip(x,-1,1)
subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','1','-i','-','-c:a','libmp3lame','-b:a','72k','/home/user/games/leapjack/sfx.mp3'],input=x.astype(np.float32).tobytes())
json.dump(spr,open('/home/user/games/tools/leapjack/snd/spr.json','w'),separators=(',',':'))
