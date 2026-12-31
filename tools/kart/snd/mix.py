# TUMBLE KARTS sounds: CC0 recordings of freesound.org, cut and laid over each other, plus our own bells and tones. Run in the folder with raw/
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
o['click']=add((bell(1100,.07,.5,42),1,0),(noise(.04,1500,7000,90),1,0));o['buy']=add((fs(399011,.35,f=.2),.7,0),(bell(1318,.5,.5,8),1,.1),(bell(1976,.6,.5,7),1,.18));o['star']=add((fs(95269,.4,f=.3),.35,0),(bell(1568,.7,.6,5),1,0))
# driving
q=np.arange(int(1.6*SR))/SR;R2=np.random.default_rng(3)
def skid(d,f,seed):
    r=np.random.default_rng(seed);t=np.arange(int(d*SR))/SR;w=np.cumsum(r.standard_normal(len(t)))*.004;w=flt(w,3,'high') if 0 else w-np.linspace(w[0],w[-1],len(w));p=2*np.pi*np.cumsum(f*(1+.02*np.sin(2*np.pi*23*t)+.015*np.sin(2*np.pi*37*t)))/SR
    return flt(np.sign(np.sin(p))*.35+np.sin(p*1.51)*.3+r.standard_normal(len(t))*.5,[500,3400],'bandpass')
o['hop']=add((glide(.14,240,430,16,12),.8,0),(fs(447922,.2,f=.12),.5,0));o['land']=add((T(95,.22),1,0),(fs(508272,.5,f=.35),.5,0),(fs(879272,.4,f=.25),.5,0))
o['ch1']=add((zap(.18,500,900),.6,0),(bell(880,.3,.4,9),.8,0));o['ch2']=add((zap(.2,650,1300),.6,0),(bell(1175,.35,.5,8),.8,0));o['ch3']=add((zap(.24,800,1900),.6,0),(bell(1568,.5,.5,6),.8,0),(bell(2349,.5,.3,6),.8,.03))
o['bst1']=add((fs(244926,.7,f=.45),1,0),(A(noise(.5,300,3500,2.5)),1.2,0));o['bst2']=add((fs(539972,.8,f=.5),.9,0),(fs(244926,.8,rate=.85,f=.5),.9,0),(T(70,.3,9),.7,0));o['bst3']=add((fs(683179,1.1,f=.7),.8,0),(fs(539972,.9,f=.6),.9,0),(T(62,.5,7),1,0))
o['trick']=add((fs(507466,.35,f=.2),1,0),(glide(.3,500,1200,9,8),.35,.03));o['skd0']=lev(A(skid(.5,760,4)))
o['crash0']=add((fs(674978,.4,f=.25),.8,0),(fs(842171,.5,f=.35),.45,0),(T(110,.2),.9,0));o['crash1']=add((fs(508272,.6,f=.4),.8,0),(fs(784157,.45,f=.3),.4,0),(T(100,.2),.9,0));o['bump0']=add((fs(667654,.2,f=.1),.8,0),(T(150,.15,20),.8,0));o['bump1']=add((fs(828134,.3,f=.2),.7,0),(T(130,.15,20),.8,0))
o['tum']=add((fs(276600,.35,f=.2),.8,0),(fs(674978,.4,rate=.9,f=.25),.7,.02),(glide(.8,820,240,3,2.4,.4),.35,.05));o['spn']=add((lev(A(skid(.7,690,8))),.8,0),(fs(395359,.25,f=.15),.6,0));o['sqh']=add((fs(159666,.35,f=.2),.8,0),(T(80,.3,12),1,0),(glide(.4,420,130,8,6),.5,0));o['frz']=fs(880760,1.0,f=.5);o['ow']=add((fs(564230,.25,f=.15),.6,0),(T(120,.2),.8,0))
# things on the road
o['box']=add((fs(810043,.4,h=300,f=.25),.6,0),(bell(1319,.35,.4,9),.8,0),(bell(1976,.4,.4,8),.8,.05));o['rol']=add(*[(bell(700+90*i,.07,.5,38),.7,i*.085) for i in range(6)]);o['itm']=add((bell(1047,.5,.5,7),1,0),(bell(1568,.6,.5,6),1,.07));o['coin']=add((fs(350875,.4,f=.25),.6,0),(bell(1976,.35,.4,9),.7,0))
o['wd0']=add((fs(66778,.6,f=.35),1,0),(fs(403643,.4,f=.25),.6,0));o['wd1']=add((fs(66779,.6,f=.35),1,0),(fs(403645,.4,f=.25),.6,0));o['wd2']=add((fs(66780,.6,f=.35),1,0),(fs(245919,.5,f=.3),.5,0));o['tin']=add((fs(825031,.5,f=.35),.8,0),(fs(674978,.35,f=.2),.7,0));o['sft']=add((fs(384424,.3,f=.2),1,0),(fs(159669,.25,f=.15),.5,0))
# spells
o['fire']=add((fs(683179,.7,f=.45),1,0),(fs(244926,.5,f=.3),.5,0));o['pop']=add((fs(539972,.45,f=.3),.8,0),(T(120,.2),.8,0));o['ric']=add((fs(447922,.2,f=.1),.7,0),(bell(620,.2,.4,16),.6,0));o['thr']=add((fs(523230,.35,f=.2),1,0),(fs(419341,.3,f=.2),.5,0));o['boom']=add((fs(435415,1.2,h=34,f=.8),1,0),(fs(434430,1.,f=.6),.5,0),(sine(.6,95,32,6),1,0))
o['icec']=add((fs(683180,.7,f=.45),1,0),(bell(2093,.5,.25,7),.8,.02));o['icep']=add((fs(221531,.5,f=.3),.8,0),(fs(336425,.5,f=.35),.4,0));o['wind']=fs(364637,1.6,st=.4,h=120,f=.8);o['bolt']=add((zap(.35,2400,200),.6,0),(fs(696547,1.5,h=40,f=.9),1,.04));o['zap']=add((zap(.25,3000,300),.7,0),(fs(539972,.4,f=.25),.6,0),(noise(.2,2000,9000,16),.8,0))
o['shd']=add((bell(523,.7,.5,4),1,0),(bell(784,.7,.5,4),1,.05),(A(noise(.4,800,5000,3)),.5,0));o['shb']=add((fs(842170,.4,f=.3),.5,0),(bell(440,.6,.6,6),1,0));o['glv']=add((glide(.3,220,700,10,6),.8,0),(fs(59995,.25,f=.12),.8,0),(fs(564230,.25,f=.15),.7,.13));o['swp']=add((glide(.35,300,1500,5,5),.7,0),(glide(.35,1500,300,5,5),.7,.12),(A(noise(.5,900,6000,3)),.5,0));o['big']=add((glide(.7,110,330,4,2,.6),1,0),(fs(429083,.9,rate=1.1,h=60,f=.5),.45,.1));o['comt']=add((fs(683179,1.4,rate=.8,f=.9),1,0),(fs(431174,1.2,f=.8),.6,0),(glide(1.,200,900,2.5,1.6),.3,0))
# obstacles
o['whsh']=add((fs(507466,.6,rate=.6,f=.4),1,0),(A(noise(.6,120,900,2)),1,0));o['cann']=add((fs(458398,.35,f=.2),.7,0),(T(90,.4,9),1,0),(fs(539972,.4,f=.3),.4,0));o['thud']=add((fs(569498,.9,rate=.85,f=.6),1,0),(fs(342534,.6,f=.3),.6,0),(T(62,.5,7),1,0));o['slam']=add((fs(351370,.8,h=70,f=.6),.6,0),(fs(842171,.6,f=.4),.4,0),(T(66,.4,8),1.1,0));o['gate']=add((fs(361823,.6,f=.4),.8,0),(fs(481789,.4,f=.25),.6,.3))
o['gey']=add((fs(234782,.9,f=.5),1,0),(fs(470163,.7,f=.45),.4,0));o['lavg']=add((fs(637533,.9,f=.5),1,0),(T(60,.5,7),.9,0));o['horn']=fs(71778,1.4,st=.3,rate=.9,h=100,f=.5);o['tram']=add((bell(784,.9,.6,4),1,0),(bell(784,.9,.6,4),1,.28),(bell(1175,.5,.2,5),1,.02))
o['spla']=add((fs(321490,1.0,f=.6),.9,0),(fs(195955,1.0,f=.6),.8,0));o['fal']=lev(glide(.9,900,160,2.2,.9,.3));o['back']=add((A(noise(.3,900,5000,4)),.8,0),(glide(.25,300,700,8,8),.7,0))
# the race
o['cd']=add((bell(523,.35,.7,9),1,0),(sine(.2,523,523,14),.7,0));o['go']=add((bell(1047,.8,.7,4),1,0),(bell(1319,.8,.5,4),1,0),(sine(.4,1047,1047,7),.7,0));o['lap']=add((bell(1047,.5,.6,6),1,0),(bell(1319,.6,.6,5),1,.09),(bell(1568,.7,.6,4),1,.18));o['cheer']=fs(393402,2.2,h=150,f=1.);o['app']=fs(859009,2.6,st=1.,h=150,f=1.2);o['warn']=add((zap(.1,900,900),.6,0),(zap(.1,900,900),.6,.14))
L={}
out=[np.zeros(int(.05*SR)),np.sin(np.arange(int(.004*SR))*.9)*.9,np.zeros(int(.06*SR))];spr={};t=sum(len(a) for a in out)/SR;t0=.05
for k,a in o.items():
    spr[k]=[round(t-t0,3),round(len(a)/SR,3)];out.append(a);p=np.zeros(int(.06*SR));out.append(p);t+=(len(a)+len(p))/SR
x=np.concatenate(out);print('len',round(t,1),'n',len(o),'peak',np.abs(x).max());x=np.clip(x,-1,1)
subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','1','-i','-','-c:a','libmp3lame','-b:a','72k','/home/user/games/tumble-karts/sfx.mp3'],input=x.astype(np.float32).tobytes())
json.dump(spr,open('/home/user/games/tools/kart/snd/spr.json','w'),separators=(',',':'))
