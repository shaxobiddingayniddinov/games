# FARSHOT sounds: CC0 recordings of freesound.org, cut and laid over each other, plus our own bells and tones. Run in the folder with raw/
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
# bow: the string is pulled, the string sings, the arrow leaves
o['pull']=fs(676988,.55,h=250,f=.2);o['pull2']=fs(490556,.6,st=.2,h=120,f=.3)
tw=lambda f,d,k:(lambda q:np.sin(2*np.pi*(f*q+1.2*(1-np.exp(-q*60))))*np.exp(-q*k)*(1+.5*np.sin(2*np.pi*31*q)))(np.arange(int(d*SR))/SR)
o['bow0']=add((fs(384915,.25,f=.12),.8,0),(tw(150,.4,11),.7,0),(A(noise(.22,900,7000,6)),1.6,.01));o['bow1']=add((fs(384916,.25,f=.12),.8,0),(tw(162,.4,11),.7,0),(A(noise(.24,800,6000,6)),1.6,.01));o['bow2']=add((fs(384918,.25,f=.12),.8,0),(tw(142,.4,11),.7,0),(fs(394181,.35,f=.2),.5,.02))
o['spr0']=add((fs(59995,.25,f=.12),.9,0),(A(noise(.34,250,2600,4)),2,0));o['spr1']=add((fs(507466,.35,f=.2),.7,0),(A(noise(.34,220,2200,4)),2,0))
o['axe0']=add((A(noise(.13,400,3400,3)),2,0),(A(noise(.13,380,3200,3)),1.7,.13),(A(noise(.13,350,3000,3)),1.3,.26));o['fly']=lev(A(noise(.5,700,4200,1.5)))
# arrow in the ground, in wood, stone, hay
o['gnd0']=add((fs(384914,.2,f=.12),.5,0),(T(130,.22),.7,0),(fs(421128,.3,f=.2),.35,.02));o['gnd1']=add((fs(421929,.2,f=.1),.6,0),(T(120,.22),.6,0),(fs(421135,.3,f=.2),.35,.02))
o['wd0']=add((fs(452554,.35,f=.2),.8,0),(fs(384914,.2),.4,0),(T(170,.16),.4,0));o['wd1']=add((fs(421929,.22,f=.12),.9,0),(fs(218460,.2,f=.1),.5,0),(T(160,.16),.4,0));o['wd2']=add((fs(536736,.35,f=.2),.9,0),(fs(163453,.1),.4,0))
o['st0']=add((fs(843524,.25,f=.15),.6,0),(fs(414853,.3,f=.2),.6,0),(bell(2600,.2,.2,24),1,0));o['st1']=add((fs(843533,.3,f=.2),.7,0),(fs(569500,.35,f=.25),.5,0),(bell(2350,.2,.2,24),1,0))
o['hay']=add((fs(421129,.4,f=.25),.9,0),(T(110,.2),.7,0),(fs(421130,.35,rate=.8,f=.2),.5,.02))
# blocks break
o['bw0']=add((fs(403644,.5,f=.25),1,0),(fs(177045,.8,f=.4),.8,0),(T(110,.25),.5,0));o['bw1']=add((fs(403643,.6,f=.25),1,0),(fs(442538,.3),.8,0),(fs(447922,.35,rate=.85),.7,0))
o['bs0']=add((fs(569508,.9,f=.5),1,0),(fs(576105,1.2,st=.3,f=.7),.7,.05),(T(90,.4,8),.6,0));o['bs1']=add((fs(569498,.8,f=.5),1,0),(fs(576107,1.2,f=.7),.7,.04),(T(85,.4,8),.6,0))
o['bi']=add((fs(221531,.5,f=.3),.8,0),(fs(336425,1.1,f=.7),.7,.02))
# people
o['hit0']=add((fs(276600,.3,st=.15,f=.15),.8,0),(fs(384914,.18),.5,0),(T(140,.2),.7,0));o['hit1']=add((fs(321810,.25,f=.12),.7,0),(fs(395359,.3,f=.2),.7,0),(T(130,.2),.7,0))
o['head']=add((fs(564230,.3,st=.3,f=.2),.7,0),(fs(653366,.3,f=.2),.8,0),(bell(1245,.6,.5,7),1,0),(T(120,.3,10),.7,0))
o['step0']=fs(421128,.22,h=200,f=.12);o['step1']=fs(421130,.22,h=200,f=.12);o['land']=add((fs(421135,.35,f=.2),.7,0),(T(95,.2),.8,0));o['jump']=lev(A(noise(.16,500,3000,6)))
o['blip']=add((bell(620,.18,.5,18),1,0),(bell(930,.2,.4,16),1,.05))
q=np.arange(int(.42*SR))/SR;o['die']=lev(np.sin(2*np.pi*np.cumsum(620*np.exp(-q*3.4)+22*np.sin(2*np.pi*11*q))/SR)*np.exp(-q*3)*np.minimum(1,q*200))
# specials
o['fire']=fs(683179,1.0,f=.6);o['ice']=add((fs(880760,1.3,f=.7),.8,0),(fs(683180,.7,f=.4),.5,0),(bell(2093,.9,.3,5),1,0))
o['boom']=add((fs(435415,1.5,h=32,f=.9),1,0),(fs(434431,1.6,h=32,f=1.),.7,0),(fs(431174,.9,f=.5),.6,0),(sine(.8,95,30,5),.9,0),(fs(576107,1.2,f=.7),.4,.15))
o['quake']=add((fs(719865,2.0,st=.8,f=1.1),.9,0),(fs(539972,.6,f=.4),1,0),(fs(569498,.9,f=.5),.8,.02),(sine(.6,90,32,6),1,0),(fs(576107,1.4,f=.9),.5,.2))
o['tap']=add((noise(.14,1200,8000,16),1,0),(bell(1175,.35,.4,10),1,0));o['rope']=add((fs(676987,.5,st=1.1,h=200,f=.2),.8,0),(A(noise(.3,500,2600,3)),1,0))
# things
o['gong']=add((fs(264047,2.4,f=1.6),1,0),(fs(95269,1.2,f=.8),.25,0));o['gong2']=add((fs(369428,1.8,f=1.1),1,0),(bell(520,1.6,.3,3),1,0))
o['apple']=add((fs(348112,.28,f=.1),1,0),(fs(398755,.5,st=.35,f=.3),.7,.02),(T(200,.12),.4,0));o['bal']=add((fs(458398,.3,f=.15),1,0),(fs(415125,.3,f=.2),.6,0))
o['cl0']=add((fs(337868,.6,f=.4),.8,0),(fs(682148,.5,f=.35),.6,0));o['cl1']=add((fs(337871,.7,f=.5),.8,0),(fs(682151,.6,st=.3,f=.4),.6,0));o['brass']=add((fs(337837,1.0,st=.4,f=.6),.8,0),(fs(569498,.7,f=.5),.7,0),(fs(95269,1.,f=.7),.4,0))
o['spl']=add((fs(321490,1.1,f=.7),.9,0),(fs(470163,.7,st=.9,f=.4),.5,.05));o['cheer']=fs(393402,1.4,st=.15,h=150,f=.6)
# giants: a word before the blow, a cry at the end
o['roar']=add((fs(429083,1.7,rate=.8,h=40,f=.8),1,0),(fs(435149,1.6,st=.7,rate=.8,h=40,f=.7),.7,0));o['groan']=fs(204912,1.3,st=.2,rate=1.1,h=40,f=.6);o['cry']=add((fs(411756,1.6,st=.3,rate=.75,h=40,f=.9),1,0),(fs(719865,1.6,st=1,f=.9),.6,.1))
o['swing']=lev(A(noise(.4,150,1700,2)));o['crowd']=lev(A(noise(.1,300,2000,2)))
o['amb0']=loop(857809,3,7,1.6,1.2,200)
L={}
out=[np.zeros(int(.05*SR)),np.sin(np.arange(int(.004*SR))*.9)*.9,np.zeros(int(.06*SR))];spr={};t=sum(len(a) for a in out)/SR;t0=.05
for k,a in o.items():
    spr[k]=[round(t-t0,3),round(len(a)/SR,3)];out.append(a);p=np.zeros(int(.06*SR));out.append(p);t+=(len(a)+len(p))/SR
x=np.concatenate(out);print('len',round(t,1),'n',len(o),'peak',np.abs(x).max());x=np.clip(x,-1,1)
subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','1','-i','-','-c:a','libmp3lame','-b:a','72k','/home/user/games/farshot/sfx.mp3'],input=x.astype(np.float32).tobytes())
json.dump(spr,open('/home/user/games/tools/farshot/snd/spr.json','w'),separators=(',',':'))
