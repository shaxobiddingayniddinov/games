# MIDNIGHT MARBLES sounds: CC0 recordings of freesound.org, cut and laid over each other, plus our own bells and ticks. Run in the folder with raw/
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

# real glass marbles hitting each other
M=[(.91,1),(3.08,1),(5.26,1),(6.53,1),(7.99,1),(9.0,1),(10.25,1),(3.92,1)]
def mb(i,d=.16,rate=1,h=300):return lev(fade(trim(flt(rd(593486,rate),h,'high')[int((M[i][0]-.02)/rate*SR):int((M[i][0]+.30)/rate*SR)],.08),d,.08))
gl=lambda f,d=.35,k=11:bell(f,d,1,k)
for i in range(5):o['clk%d'%i]=add((mb(i,.13),1,0),(gl(2300+i*170,.12,30),.12,0))
for i in range(3):o['hit%d'%i]=add((mb(5+i,.2,.92),1,0),(T(190+i*14,.12,26),.35,0))
# a group bursts: glass splinters, a soft pop, a ringing note
for i,(a,r) in enumerate(((221531,1.25),(336425,1.35),(221531,1.4),(221531,1.55))):o['pop%d'%i]=add((fs(a,.42,rate=r,h=500,f=.32),.55,0),(mb(i,.18,1.1),.55,0),(glide(.11,480+i*40,210,22,18),.65,0),(gl(1568+i*120,.4,9),.16,.01))
o['crk']=add((fs(843524,.22,h=200,f=.14),.6,0),(fs(221531,.3,rate=1.7,h=700,f=.22),.6,.01),(mb(2),.5,0))
o['slam0']=add((mb(5,.25,.85),1,0),(mb(1,.2,1),.7,.028),(mb(3,.2,1.1),.5,.055),(T(120,.2,16),.5,0));o['slam1']=add((mb(6,.25,.8),1,0),(mb(0,.2,1),.7,.024),(mb(4,.2,1.15),.5,.050),(T(112,.2,16),.5,0))
o['pull']=lev(A(noise(.5,600,3800,1))*.5+.5*np.sin(2*np.pi*np.cumsum(np.linspace(180,520,int(.5*SR)))/SR)*np.linspace(0,1,int(.5*SR))**2*np.minimum(1,np.linspace(1,0,int(.5*SR))*12))
q=np.arange(int(1.6*SR))/SR;ro=np.zeros(len(q))
for k in range(70):
    p=R.random()*1.45*(R.random()**.4);j=int(p*SR);a=mb(int(R.integers(0,8)),.09,float(R.uniform(.85,1.2)));e=min(len(q),j+len(a));ro[j:e]+=a[:e-j]*R.uniform(.12,.4)*np.sin(np.pi*min(1,p/1.6+.05))
o['roll']=lev(ro+flt(R.standard_normal(len(q)),[140,900],'bandpass')*np.sin(np.pi*q/1.6)*.10)
o['shot0']=add((glide(.13,230,620,16,12,.35),.9,0),(A(noise(.12,700,4200,6)),.9,0),(T(150,.08,34),.6,0));o['shot1']=add((glide(.13,245,660,16,12,.35),.9,0),(A(noise(.12,700,4200,6)),.9,0),(T(158,.08,34),.6,0))
o['swap']=add((mb(4,.1,1.1),.7,0),(A(noise(.14,900,5200,4)),.6,.02),(mb(2,.1,1.25),.7,.10));o['hop']=add((glide(.24,240,640,9,6),1,0),(A(noise(.18,500,3000,5)),.9,0));o['land']=add((T(130,.16,18),1,0),(fs(218460,.15,f=.1),.7,0))
o['click']=add((noise(.03,1600,7000,120),.8,0),(gl(1900,.08,40),.6,0));o['tick']=add((noise(.03,2400,9000,170),.8,0),(sine(.05,2350,2350,110),.7,0));o['tock']=add((noise(.03,1500,6000,150),.8,0),(sine(.06,1500,1500,95),.8,0))
o['bump0']=add((T(330,.16,18),.9,0),(gl(990,.35,10),.5,0),(mb(3,.1),.5,0));o['bump1']=add((T(360,.16,18),.9,0),(gl(1110,.35,10),.5,0),(mb(1,.1),.5,0))
o['item']=add((gl(1568,.6,7),.7,0),(gl(1975,.6,7),.7,.07),(gl(2349,.8,5),.7,.14));o['iton']=add((gl(1760,.7,6),.4,0),(gl(2637,.7,6),.3,.05))
o['ready']=add((A(noise(.6,900,7000,1)),.35,0),(glide(.5,330,880,4,2),.5,0),(gl(1760,.8,5),.45,.32))
# marbles with a power
o['bomb']=add((fs(435415,1.1,h=36,f=.7),1,0),(fs(431174,.7,f=.4),.6,0),(sine(.55,95,34,7),.9,0),(fs(336425,.7,rate=1.1,h=500,f=.5),.35,.05))
o['back']=add((np.concatenate([flt(R.standard_normal(int(.045*SR)),[1200,5200],'bandpass')*np.exp(-np.arange(int(.045*SR))/SR*90) for _ in range(12)]),.8,0),(glide(.6,620,170,3,2),.7,0))
o['slow']=add((glide(.9,520,120,3,1.6,.4),.8,0),(gl(660,1.,3.5),.4,0));o['zap']=add((zap(.35,2600,190),.8,0),(noise(.3,1500,9000,14),.8,0),(fs(221531,.4,rate=1.4,h=700,f=.3),.4,.03))
o['fire']=add((A(noise(.35,300,2600,3)),1.3,0),(fs(637533,.7,f=.4),.8,0));o['frost']=add((fs(880760,1.1,h=120,f=.5),.9,0),(gl(2093,1.,4),.35,0),(gl(3136,.8,5),.25,.08)) if __import__('os').path.exists('raw/880760.mp3') else add((fs(683180,.8,f=.5),.9,0),(gl(2093,1.,4),.35,0))
o['joker']=add(*[(gl(f,.6,7),.5,i*.055) for i,f in enumerate((784,988,1175,1568,1976))]);o['paint']=add((fs(321490,.7,f=.4),.8,0),(glide(.3,300,700,8,6),.6,0))
o['stone']=add((fs(843533,.3,f=.2),1,0),(fs(569498,.5,f=.35),.6,0),(T(110,.2),.5,0));o['shell']=add((fs(843524,.25,f=.15),.8,0),(fs(576105,.5,h=120,f=.35),.5,0)) if __import__('os').path.exists('raw/576105.mp3') else fs(843524,.25,f=.15)
o['atk']=add((A(noise(.4,300,2400,2)),1,0),(glide(.35,200,420,6,4),.6,0));o['whsh']=lev(A(noise(.34,400,3600,2)))
o['gulp']=add((glide(.2,360,90,9,9),1,0),(mb(2,.1,.8),.5,0))
# the clock strikes: long bell of a tower
def tower(f,d):q=np.arange(int(d*SR))/SR;return sum(a*np.sin(2*np.pi*f*r*q+p)*np.exp(-q*k) for r,a,k,p in((.5,.7,.9,0),(1,1,1.2,1),(1.19,.55,1.6,2),(1.5,.35,2.0,0),(2.0,.7,1.9,1),(2.74,.35,3.2,2),(3.76,.2,4.8,0),(5.2,.1,7,1)))*np.minimum(1,q/.002)
o['bell']=add((fade(tower(196,2.6),f=.9),1,0),(fs(337871,.25,rate=.7,f=.2),.25,0));o['belf']=add((fade(tower(294,1.5),f=.6),1,0),(fs(337868,.2,f=.15),.2,0))
o['lost']=add((np.concatenate([mb(int(i),.10,1.1) for i in (0,3,1,4,2,5)]),.7,.1),(glide(1.0,420,70,2.2,1.4,.3),.9,0));o['win']=add(*[(gl(f,1.1,3.6),.5,i*.09) for i,f in enumerate((587,740,880,1175,1480,1760))])
# hearts and guardians
o['heart']=add((T(62,.22,14),1,0),(T(54,.24,13),.8,.20));o['open']=add((gl(880,.9,4),.5,0),(gl(1318,.9,4),.5,.09),(A(noise(.4,600,4200,2)),.6,0));o['shut']=add((T(140,.2,14),.9,0),(fs(447922,.25,f=.15),.6,0))
o['core']=add((fs(569498,.7,f=.45),.8,0),(gl(660,.8,5),.6,0),(T(70,.4,8),.9,0));o['cling']=add((fs(682148,.35,rate=1.3,f=.25),.6,0),(gl(2100,.35,10),.5,0))
o['g0']=add((glide(.17,1245,1180,5,3,.12),1,0),(glide(.30,988,940,4,3,.12),1,.24));o['g1']=fs(204912,1.0,rate=1.1,h=60,f=.5);o['g2']=add((fs(71778,.7,st=.3,rate=.55,h=80,f=.4),.8,0),(fs(403644,.2,f=.1),.8,.05),(fs(403644,.2,rate=1.2,f=.1),.8,.22));o['g3']=add((fs(683180,.8,rate=.8,f=.5),.9,0),(glide(.7,900,300,3,3,.1),.4,0));o['g4']=add((fs(828134,.6,f=.3),.8,0),(fs(429083,1.0,rate=.85,h=45,f=.5),.8,.1));o['g5']=add((fade(tower(110,1.8),f=.8),.9,0),(fs(429083,1.0,rate=.7,h=40,f=.5),.45,.05))
o['bdie']=add((fs(435415,1.3,rate=.85,h=34,f=.8),1,0),(fs(336425,1.2,rate=.9,h=300,f=.7),.5,.08),(sine(.7,90,30,5),.9,0),(fade(tower(147,1.6),f=.7),.4,.15))
L={}
out=[np.zeros(int(.05*SR)),np.sin(np.arange(int(.004*SR))*.9)*.9,np.zeros(int(.06*SR))];spr={};t=sum(len(a) for a in out)/SR;t0=.05
for k,a in o.items():
    spr[k]=[round(t-t0,3),round(len(a)/SR,3)];out.append(a);p=np.zeros(int(.06*SR));out.append(p);t+=(len(a)+len(p))/SR
x=np.concatenate(out);print('len',round(t,1),'n',len(o),'peak',np.abs(x).max());x=np.clip(x,-1,1)
subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','1','-i','-','-c:a','libmp3lame','-b:a','72k','/home/user/games/midnight-marbles/sfx.mp3'],input=x.astype(np.float32).tobytes())
json.dump(spr,open('/home/user/games/tools/midnight/snd/spr.json','w'),separators=(',',':'))
