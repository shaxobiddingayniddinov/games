# zarb/sfx.mp3 + music.mp3: CC0 sounds (freesound.org, SFX Kit by Wyzowl), card sounds and music are our own
import subprocess,json,os,sys,numpy as np
from scipy import signal as S
SR=44100;D='fs/dl';O=sys.argv[1];R=np.random.default_rng(5);FK='../fk/fs/dl/';DR='../dr/fs/dl/'
def rd(p,rate=1):return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',p,'-ac','1','-ar',str(int(SR/rate)),'-f','f32le','-'],capture_output=True).stdout,np.float32).astype(float)
def trim(a,th=.05):
    m=np.abs(a).max();i=int(np.argmax(np.abs(a)>m*th));a=a[max(0,i-90):];j=len(a)-int(np.argmax(np.abs(a[::-1])>m*.02));return a[:j]
def fade(a,d=None,f=.08):
    a=a.copy()
    if d:a=a[:int(d*SR)]
    n=min(len(a)//3,int(f*SR));a[-n:]*=np.linspace(1,0,n)**1.4;return a
def lev(a,g=1):
    w=min(len(a),int(.06*SR));p=np.sqrt(np.convolve(a*a,np.ones(w)/w,'same').max());a=a*(.23/p);m=np.abs(a).max()
    if m>.95:a=np.tanh(a/m*1.6)/np.tanh(1.6)*.95
    return a*g
hp=lambda x,f:S.sosfilt(S.butter(2,f,'high',fs=SR,output='sos'),x)
lp=lambda x,f:S.sosfilt(S.butter(2,f,'low',fs=SR,output='sos'),x)
bp=lambda x,a,b:S.sosfilt(S.butter(2,[a,b],'bandpass',fs=SR,output='sos'),x)
def fs(p,d=None,st=0,rate=1,g=1,th=.05,h=50,f=.08):a=hp(rd(p if '/' in p else D+'/'+p+'.mp3',rate),h);a=a[int(st*SR):];return lev(fade(trim(a,th),d,f),g)
N=lambda n:R.standard_normal(n)
def T(d):return np.arange(int(d*SR))/SR
def add(*L):
    n=max(int(o*SR)+len(a) for a,o,g in L);y=np.zeros(n)
    for a,o,g in L:i=int(o*SR);y[i:i+len(a)]+=a*g
    return y
# a card: a bent sheet that snaps, the flap of air and the felt of the table
def snap(b=1,seed=0):
    r=np.random.default_rng(seed);t=T(.16);n=r.standard_normal(len(t));y=bp(n,1700*b,7500*b)*np.exp(-t/.007)*2.2+bp(n,700*b,2600*b)*np.exp(-t/.016)*1.1
    for f in(1180,1910,2740,3820):y+=np.sin(2*np.pi*f*b*(1+r.uniform(-.05,.05))*t+r.uniform(0,6))*np.exp(-t/.008)*.35
    return y
def felt(g=1,f0=150,d=.045):t=T(.2);return(np.sin(2*np.pi*(f0*t-120*t*t))*np.exp(-t/d)*1.5+lp(N(len(t)),500)*np.exp(-t/.03)*2)*g
def slide(d=.13,a=1500,b=5200):t=T(d);return bp(N(len(t)),a,b)*np.sin(np.pi*t/d)**1.5*(1+.5*np.sin(2*np.pi*70*t))
o={}
for i in range(4):o['slap%d'%i]=lev(add((slide(.07),0,.5),(snap(1+.07*i-.1,i),.05,1),(felt(1,150+12*i),.05,.8)),1)
for i in range(3):o['deal%d'%i]=lev(add((slide(.1,1800,6000),0,.7),(snap(1.25+.08*i,i+9),.075,.55),(felt(.4,190),.075,.5)),.62)
o['pick']=lev(add((slide(.06,2200,7000),0,.8),(snap(1.5,30),.03,.35)),.4)
q=[]
for i in range(26):q.append((snap(1.1+.012*i,40+i),.02+i*.0165,.45+.3*np.sin(i/26*np.pi)));
for i in range(22):q.append((snap(.95+.012*i,80+i),.53+i*.0135,.4+.4*np.sin(i/22*np.pi)))
q+=[(slide(.42,1200,4200),0,.5),(slide(.33,1500,5000),.52,.6),(felt(1),.86,.9),(snap(.8,99),.86,.8)]
o['shuf']=lev(add(*q),.8)
K=json.load(open('fs/kit.json'));b2=rd('fs/kit.mp3');i0=0
while i0<SR*.14 and abs(b2[i0])<.3:i0+=1
def kit(n,g=.8):st,d=K[n];x=b2[i0+int(st*SR):i0+int((st+d)*SR)];return x/np.abs(x).max()*g
for n in 'clk star err swh mag fail tick tic2 popb glas gls boom fw laugh gasp cheer woo whis trom spl spl2 poof boing brsh hey heart'.split():o[n]=kit(n)
# big moments
t=T(1.5);o['slam']=lev(add((np.sin(2*np.pi*(62*t+26*(1-np.exp(-t*18))/18*8))*np.exp(-t/.28),0,1.2),(snap(.7,7),0,1.2),(bp(N(len(t)),120,1400)*np.exp(-t/.07),0,1.6),(kit('boom'),0,.35)),1.1)
t=T(1.7);o['zarb']=lev(add((np.tanh(np.sin(2*np.pi*(70*t+4.5*(1-np.exp(-t*20))))*2)*np.exp(-t/.3),0,1),(kit('tada'),.05,.8),(snap(.7,8),0,.8)),1.05)
o['swrd']=fs('sw1',1.0,g=.85);o['swr2']=fs('sw2',.8,g=.8)
o['whs']=fs('wh1',g=.6);o['whs2']=fs('wh2',g=.6)
t=T(1.1);n=N(len(t));o['ice']=lev(add((bp(n,3800,9500)*np.exp(-t/.25)*(R.random(len(t))<.02)*9,0,1),(sum(np.sin(2*np.pi*f*t+f)*np.exp(-t/d) for f,d in((2210,.3),(3170,.24),(4420,.2),(5630,.14))),.0,.35),(kit('gls'),0,.6),(slide(.5,2500,8000),0,.5)),.85)
t=T(1.5);sw=np.cumsum(500+1700*np.sin(np.pi*t/1.5)**2)/SR;o['whirl']=lev((bp(N(len(t)),300,2600)*.8+np.sin(2*np.pi*sw)*.05)*np.sin(np.pi*t/1.5)**1.3*(1+.6*np.sin(2*np.pi*(3*t+3.2*t*t))),.9)
t=T(1.3);o['mirr']=lev(sum(np.sin(2*np.pi*f*t)*np.exp(-t/.4)*np.clip((t-i*.05)*200,0,1) for i,f in enumerate((1174,1480,1760,2349,2960)))+.4*np.sin(2*np.pi*(600*t+1600*t*t))*np.exp(-t/.25),.75)
t=T(1.2);n=N(len(t));o['fuse']=lev(bp(n,2600,9000)*(.6+.4*lp(N(len(t)),40)*8)*np.minimum(1,t*40)*np.minimum(1,(1.2-t)*20),.5)
o['thun']=lev(add((bp(N(int(.12*SR)),900,9000)*np.exp(-T(.12)/.02),0,2.4),(fade(rd(DR+'thun.mp3')[int(2.0*SR):],3.4,1.4),0,1.2)),1.05)
o['foil']=lev(add((kit('shm'),0,1),(kit('star'),.04,.5)),.6)
def bell(f,d=.5):t=T(d*2.2);return(np.sin(2*np.pi*f*t)+.4*np.sin(2*np.pi*f*2.76*t)*np.exp(-t/.08)+.2*np.sin(2*np.pi*f*5.4*t)*np.exp(-t/.03))*np.exp(-t/d)*np.minimum(1,t*900)
o['turn']=lev(add((bell(587,.22),0,.6),(bell(880,.35),.09,.8)),.62)
o['ding']=lev(bell(1174,.4),.6)
o['go']=lev(add((bell(1568,.3),0,1),(np.sign(np.sin(2*np.pi*1046*T(.28)))*np.exp(-T(.28)/.12)*.5,0,1)),.95)
scale=[293.66,311.13,369.99,440,466.16,587.33,739.99,880]
def ph(L,d=.3):return add(*[(bell(f,d),i,g) for f,i,g in L])
o['win']=lev(add((ph([(523.25,0,.8),(659.25,.12,.8),(783.99,.24,.9),(1046.5,.38,1.1),(1318.5,.52,.7),(1568,.66,.8)],.5),0,1),(kit('cheer'),.25,.75)),1)
o['lost']=lev(ph([(523.25,0,1),(440,.2,1),(392,.4,1),(329.63,.62,1.2)],.4),.7)
o['lvl']=lev(ph([(587,0,.7),(740,.07,.8),(880,.14,.8),(1174,.21,1),(1480,.3,.8)],.45),.8)
o['suit']=lev(add((bell(740,.3),0,.7),(kit('mag'),0,.45)),.7)
def pack(L,path,br,ch=1):
    sp={};z=lambda d:np.zeros((ch,int(d*SR)));p=[z(.04),np.tile(np.array([.9,-.9,.9,-.9,.6,-.6]*3),(ch,1)),z(.06)];t=sum(x.shape[1] for x in p)/SR
    for k,a in L.items():
        a=np.clip(np.atleast_2d(a),-1,1);t0=t-.04;n=a.shape[1]
        if k in LOOPS:g=int(.05*SR);a=np.concatenate([a[:,-g:],a,a[:,:g]],1);sp[k]=[round(t0+.05,4),round(n/SR,5)]
        else:sp[k]=[round(t0,4),round(n/SR,4)]
        gap=z(.04);p+=[a,gap];t+=(a.shape[1]+gap.shape[1])/SR
    x=np.concatenate(p,1).astype(np.float32).T.copy();subprocess.run(['ffmpeg','-y','-v','error','-f','f32le','-ar',str(SR),'-ac',str(ch),'-i','-','-ar',str(SR),'-b:a',br,'-map_metadata','-1',path],input=x.tobytes(),check=True);return sp,t
LOOPS={'fuse'}
A,ta=pack(o,O+'/sfx.mp3','80k')
json.dump(dict(SPR=A),open('../lc/snd.json','w'));print(len(A),'sounds',round(ta,1),'s',os.path.getsize(O+'/sfx.mp3')//1024,'KB')
