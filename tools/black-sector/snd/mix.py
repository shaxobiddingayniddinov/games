# black-sector/sfx.mp3 + music.mp3 from CC0 sounds (freesound.org) and our own synthesis
import subprocess,json,glob,os,sys,numpy as np
from scipy import signal as S
SR=44100;D=sys.argv[1];O=sys.argv[2]
def rd(p,rate=1):return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',p,'-ac','1','-ar',str(int(SR/rate)),'-f','f32le','-'],capture_output=True).stdout,np.float32).astype(float)
def trim(a,th=.05):
    m=np.abs(a).max();i=int(np.argmax(np.abs(a)>m*th));a=a[max(0,i-90):];j=len(a)-int(np.argmax(np.abs(a[::-1])>m*.015));return a[:j]
def fade(a,d=None,f=.1):
    a=a.copy()
    if d:a=a[:int(d*SR)]
    n=min(len(a)//2,int(f*SR));a[-n:]*=np.linspace(1,0,n)**1.4;return a
def lev(a,g=1):
    w=int(.06*SR);p=np.sqrt(np.convolve(a*a,np.ones(w)/w,'same').max());a=a*(.23/(p+1e-9));m=np.abs(a).max()
    if m>.95:a=np.tanh(a/m*1.6)/np.tanh(1.6)*.95
    return a*g
def flt(x,f,t):return S.sosfilt(S.butter(2,f,t,fs=SR,output='sos'),x)
def fs(k,d=None,st=0,rate=1,g=1,th=.05,h=45,l=0,f=.1):
    a=flt(rd(D+'/'+k+'.mp3',rate),h,'high');a=flt(a,l,'low') if l else a;return lev(fade(trim(a[int(st*SR):],th),d,f),g)
def add(*L):
    n=max(int(t*SR)+len(a) for a,g,t in L);o=np.zeros(n)
    for a,g,t in L:i=int(t*SR);o[i:i+len(a)]+=a*g
    return lev(o)
def loop(k,st,d,g=.5,x=.8,h=30,l=0):
    a=flt(rd(D+'/'+k+'.mp3'),h,'high');a=flt(a,l,'low') if l else a;i=int(st*SR);n=int(d*SR);f=int(x*SR);s=a[i:i+n+f].copy()
    if len(s)<n+f:s=np.concatenate([s,a[:n+f-len(s)]])
    e=s[n:n+f];s=s[:n];w=np.linspace(0,1,f);s[:f]=s[:f]*np.sqrt(w)+e*np.sqrt(1-w);return s/np.sqrt((s**2).mean())*.09*g
R=np.random.default_rng(7)
def noise(d,lo,hi,dec):q=np.arange(int(d*SR))/SR;return flt(R.standard_normal(len(q)),[lo,hi],'bandpass')*np.exp(-q*dec)
def sine(d,f0,f1,dec,at=.002):
    q=np.arange(int(d*SR))/SR;f=f1+(f0-f1)*np.exp(-q*9);return np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-q*dec)*np.minimum(1,q/at)
def bell(f,d=.5,dec=8):
    q=np.arange(int(d*SR))/SR;return sum(a*np.sin(2*np.pi*f*m*q)*np.exp(-q*dec*k) for m,a,k in((1,1,1),(2.01,.45,1.6),(3.03,.22,2.4),(4.2,.12,3.4)))*np.minimum(1,q/.002)
MEN=(float(sys.argv[4]),float(sys.argv[5]));ACT=(float(sys.argv[6]),float(sys.argv[7]))

def steps(k,n,d=.26,h=60,l=0,g=1,skip=0):
    a=flt(rd(D+'/'+k+'.mp3'),h,'high');a=flt(a,l,'low') if l else a;w=int(.01*SR);m=len(a)//w;e=np.sqrt((a[:m*w].reshape(m,w)**2).mean(1));L=[];t=e.max()*.16;i=1
    while i<m-3:
        if e[i]>t and e[i]>e[max(0,i-6):i].mean()*1.8:
            j=i+int(e[i:i+8].argmax());L.append((e[j],max(0,(i-1)*w)));i+=int(.24*SR/w)
        else:i+=1
    L=sorted(L,reverse=True)[skip:skip+n];r=[lev(fade(a[p:p+int(d*SR)],d,d*.55),g) for _,p in L];print(k,len(L),end=' ');return r
def soft(a,k=2.):m=np.abs(a).max();return np.tanh(a/m*k)/np.tanh(k)*.95
def crack(d,lo,hi,dec):return noise(d,lo,hi,dec)
def shot(*L,k=2.2):return soft(add(*L),k)
def room(a,d=.35,g=.22,lo=300,hi=3800):
    n=int(d*SR);ir=flt(R.standard_normal(n),[lo,hi],'bandpass')*np.exp(-np.arange(n)/SR*(5.5/d));ir/=np.sqrt((ir**2).sum());o=np.concatenate([a,np.zeros(n)]);w=S.fftconvolve(a,ir);o[:len(w)]+=w[:len(o)]*g;return o[:len(a)+int(n*.8)]
o={}
# guns: a crack, the body from a real recording, a deep push, the room
for i,(r,e) in enumerate(((1.,.0),(1.05,.0))):
    o['rif%d'%i]=room(shot((fs('rif',.24,rate=r,h=70,f=.12),1,0),(fs('rif2',.16,h=300),.55,0),(crack(.05,2500,12000,90),1.1,0),(sine(.16,210,52,24),1.0,0)),.30,.20)
    o['smg%d'%i]=room(shot((fs('smg',.14,rate=r,h=120,f=.08),1,0),(fs('smg3',.09,h=300,f=.05),.5,0),(crack(.035,3000,12000,130),.9,0),(sine(.10,260,75,38),.8,0),k=1.9),.22,.16)
    o['pis%d'%i]=room(shot((fs('pis',.24,rate=r,h=110,f=.14),1,0),(crack(.04,3000,12000,110),.9,0),(sine(.12,240,70,32),.8,0)),.28,.18)
    o['shg%d'%i]=room(shot((fs('shg2',.55,rate=r,h=45,f=.35),1,0),(fs('shg',.4,h=40),.8,0),(crack(.09,1500,10000,48),1.1,0),(sine(.32,150,38,11),1.2,0),k=2.6),.45,.26)
o['tail']=fade(flt(fs('rif',1.5,h=120,f=1.0),2600,'low')[int(.10*SR):],None,.9)*.8
o['pump']=add((fs('pump',.42),1,.0),(fs('pump2',.4),.5,.02));o['dry']=fs('dry',.12,h=300)*.8;o['cock']=fs('cock',.4);o['clk']=fs('clk2',.25)
o['rlr']=add((fs('rlr',1.86),1,.05),(fs('clk2',.2),.4,0));o['rlu']=add((fs('rlu',1.1,st=.05),.9,0),(fs('rlu',.75,st=1.85),1,.95));o['rlp']=fs('rlp',1.3,h=90);o['shl']=add((fs('shl',.4),1,0),(fs('clk2',.15),.3,.18))
o['cas0']=fs('cas',.4,h=1500,g=.8);o['cas1']=fs('cas2',.35,st=.8,h=1500,g=.8);o['casH']=fs('cas3',.3,h=400,g=.8)
# big blasts
o['boom']=soft(add((fs('exp4',1.9,h=32),1,0),(fs('exp',2.4,h=60,f=1.4),.75,0),(noise(1.0,400,5000,5),.35,.02),(sine(.9,95,30,4.5),1,0),(fs('wdb',1.0),.35,.25)),2.4)
o['bre']=soft(add((fs('exp3',1.6,h=32),1,0),(crack(.10,1200,11000,36),.9,0),(fs('exp4',1.2,h=40),.6,0),(fs('wdb2',1.0),.6,.10),(fs('gnd',.7),.5,.22),(noise(1.4,700,6000,3.2),.28,.15)),2.4)
o['fla']=soft(add((fs('flb',1.3,h=60,f=.9),1,0),(crack(.06,3000,14000,60),1.2,0),(sine(.2,300,60,18),.7,0)),2.2);o['ring']=add((sine(2.6,3150,3150,1.1,.05),.6,0),(sine(2.6,4720,4720,1.3,.05),.25,0))*.7
o['gas']=fade(fs('gas',2.6,h=300,f=1.6),None,1.6)
# doors, wood, glass
o['kik']=soft(add((fs('kik',.75,h=50),1,0),(fs('kik2',.6,h=45),.7,0),(sine(.22,120,45,16),.8,0)),1.8);o['wd']=add((fs('wdb',1.0),1,0),(fs('wdb2',.9),.7,.02),(fs('wdc',.4),.4,.05));o['crk0']=fs('wdc2',.45,h=70);o['crk1']=fs('wdb2',.4,h=90)
o['dop']=add((fs('dop',.75,st=.1),1,0),(fs('clk2',.15),.25,.02));o['dcl']=fs('dcl',.6,h=60);o['gls']=add((fs('gls3',.75),1,0),(fs('gls',1.0),.7,.05),(fs('gls2',.9),.5,.12));o['gl1']=fs('gls',.4,h=1200,g=.7)
o['ham']=steps('ham',2,.22,h=100)[0];o['tap']=add((fs('tap',.45),1,0),(fs('tap2',.3),.6,.30));o['gat']=fade(loop('gat',.5,2.0,1.1),None,.5);o['clg']=add((fs('clg2',.7),1,0),(fs('clg',.9,st=1.3),.45,.02))
# bullets that hit something
o['is0']=add((fs('gnd',.32,h=200),1,0),(crack(.05,1500,8000,80),.7,0));o['is1']=add((crack(.10,900,6500,50),1,0),(sine(.06,320,120,60),.4,0));o['ric']=fs('rico',.6,h=500,g=.75);o['ric2']=fs('rico2',.55,h=500,g=.75)
o['im0']=add((fs('bmt',.3,h=400),1,0),(crack(.03,2500,11000,120),.8,0),(bell(1730,.22,26),.16,0));o['im1']=add((fs('bmt3',.15,h=300),1,0),(bell(1240,.25,24),.2,0),(crack(.03,2000,9000,120),.7,0))
o['iw0']=add((fs('bwd',.25,h=120),1,0),(crack(.05,700,5000,70),.8,0));o['iw1']=add((fs('bwd2',.25,h=120),1,0),(crack(.05,900,5000,80),.7,0));o['ic']=add((noise(.12,150,900,38),1,0),(noise(.08,900,3500,60),.3,0))
o['fl0']=add((fs('fle2',.22,h=70),1,0),(fs('fle3',.16),.35,0));o['fl1']=fs('fle',.22,h=70);o['arm']=add((fs('arm2',.25,h=90),1,0),(fs('bmt3',.12),.4,0),(crack(.05,700,4000,70),.5,0));o['hd']=add((bell(1865,.32,13),.7,0),(crack(.03,3000,12000,120),.6,0),(fs('fle2',.16),.5,0));o['ht']=add((sine(.05,1500,900,60),.7,0),(crack(.025,2500,9000,130),.6,0))
o['kill']=add((sine(.30,190,62,13),1,0),(bell(932,.4,9),.35,.0),(bell(1397,.5,8),.4,.07),(crack(.05,1500,8000,80),.4,0));o['fal']=fs('fal',.7,h=45);o['fal2']=fs('fal2',.7,h=45)
o['um0']=fs('hum',.28);o['um1']=fs('hum2',.42);o['uf0']=fs('huf',.35);o['uf1']=fs('huf2',.38)
# people and floors
o['clo']=fs('clo',.5,h=120,th=.2)*.8;o['clo2']=fs('clo2',.4,h=150,th=.2)*.8;o['swi']=fs('../../../rb/snd/dl/swing',.35,h=90);o['thr']=fs('../../../rb/snd/dl/dash2',.4,h=90);o['swp']=add((fs('cock',.3),.8,.05),(fs('clo2',.3,th=.2),.5,0))
def putS(n,k,**q):
    for i,a in enumerate(steps(k,3,**q)):o[n+str(i)]=a
g=lambda a,b:add((a,1,0),(b,.5,0))
putS('sm','stk',h=90,d=.22);putS('sw','stw',h=50,d=.24);putS('sc','stc',h=50,l=2600,d=.24);putS('sk','stf',h=70,d=.22)
o['bnc']=fs('bnc2',.35,h=300);o['bnc2']=fs('pin',.4,st=.1,h=400);o['pin']=fs('clk',.25,st=.5,h=400)
# device, radio, little cars
q=np.arange(int(.12*SR))/SR;bp=lambda f,d,k=.7:lev(np.sin(2*np.pi*f*np.arange(int(d*SR))/SR)*np.minimum(1,np.arange(int(d*SR))/90)*np.minimum(1,(int(d*SR)-np.arange(int(d*SR)))/300)*k+.12*np.sign(np.sin(2*np.pi*f*np.arange(int(d*SR))/SR)))
o['bee']=add((bp(2100,.07),1,0),(bp(2100,.07),1,.12))*.8;o['tic']=add((bp(1480,.05),.8,0),(noise(.03,2000,9000,120),.5,0))*.8;o['ui']=add((sine(.06,900,620,50),.8,0),(noise(.02,2500,9000,150),.4,0))*.7
rs=fs('rdo',.4,h=300);o['fnd']=add((rs,.55,0),(bell(659,.4,9),.5,.10),(bell(988,.55,7),.5,.20));o['go']=add((fs('rdo2',.45,h=300),.45,0),(sine(.55,110,45,6),1,.05),(bell(494,.5,8),.35,.10),(fs('imp2',1.1,h=60,f=.8),.6,.0))
o['dfs']=add(*[(bell(f,.5,7),.4,i*.09) for i,f in enumerate((523,784,1047))],(fs('rdo2',.4,h=300),.35,.3));o['drb']=add((fs('gnd',.35,h=300),.8,0),(noise(.3,2500,9000,14),.5,0),(bell(410,.2,22),.4,0))
o['mot']=(lambda n:lev(S.sosfilt(S.butter(2,[90,2400],'bandpass',fs=SR,output='sos'),sum(np.sign(np.sin(2*np.pi*f*np.arange(n)/SR))*a for f,a in((110,.6),(220,.3),(331,.2)))+R.standard_normal(n)*.35))*.5)(SR)
t=np.arange(int(1.5*SR))/SR;fr=np.cumsum(118*np.exp(-t*1.9)+22)/SR;hu=sum(np.sin(2*np.pi*fr*k)*a for k,a in((1,1),(2,.55),(3,.35),(5,.18)))*np.exp(-t*1.7)
o['pwo']=add((lev(hu),1,.04),(crack(.09,900,8000,45),.9,0),(sine(.3,90,34,12),.8,0));fr=np.cumsum(60+58*np.minimum(1,t*2.2))/SR;hu=sum(np.sin(2*np.pi*fr*k)*a for k,a in((1,1),(2,.55),(3,.35),(5,.2)))*np.minimum(1,t*3)*np.exp(-np.maximum(0,t-.45)*5)
o['pwb']=add((lev(hu),.8,.10),(crack(.05,1500,9000,70),.8,0),(crack(.05,1500,9000,70),.6,.13))
# end of the round, of the match
o['win']=add((fs('imp2',2.2,h=40,f=1.2),.8,0),*[(bell(f,1.4,3.4),.30,.12+i*.10) for i,f in enumerate((392,523,659,784))]);o['lose']=add((fs('imp',2.2,st=.6,h=35,f=1.2),.8,0),*[(bell(f,1.5,3),.3,.15+i*.16) for i,f in enumerate((392,349,294))])
o['mwin']=add((fs('imp3',3.2,st=.2,h=35,f=1.6),.9,0),*[(bell(f,2.2,2.2),.32,.2+i*.13) for i,f in enumerate((392,494,587,784,988))]);o['mlo']=add((fs('imp',2.8,st=.5,h=35,f=1.6),.9,0),*[(bell(f,2.2,2),.3,.2+i*.2) for i,f in enumerate((440,392,330,262))])
o['hrt']=add((sine(.2,78,44,16),1,0),(sine(.22,68,40,16),.8,.2));o['a0']=loop('rt',20,8,.8,h=70,l=5000);o['a1']=loop('sir',6,12,.55,h=200,l=2600)
def pack(L,path,br):
    sp={};p=[np.zeros(int(.04*SR)),np.array([.9,-.9,.9,-.9,.6,-.6]*3),np.zeros(int(.06*SR))];t=sum(map(len,p));t0=.04
    for k,a in L.items():
        a=np.clip(a,-1,1);sp[k]=[round(t/SR-t0,4),round(len(a)/SR,4)];p+=[a,np.zeros(int(.05*SR))];t+=len(a)+int(.05*SR)
    x=np.concatenate(p).astype(np.float32);subprocess.run(['ffmpeg','-y','-v','error','-f','f32le','-ar',str(SR),'-ac','1','-i','-','-ar',str(SR),'-b:a',br,'-map_metadata','-1',path],input=x.tobytes(),check=True);return sp,t/SR
def mus(k,st,d,g=1,x=.05,h=30):
    a=flt(rd(D+'/'+k+'.mp3'),h,'high');i=int(st*SR);n=int(d*SR);f=int(x*SR);s=a[i:i+n+f].copy();e=s[n:n+f] if len(s)>=n+f else np.concatenate([s[n:],np.zeros(n+f-len(s))]);s=s[:n];w=np.linspace(0,1,f)
    if st>0:s[:f]=s[:f]*np.sqrt(w)+e*np.sqrt(1-w)
    s=s/np.sqrt((s**2).mean())*.15*g;m=np.abs(s).max();return np.tanh(s/.95)*.95 if m>.9 else s

A,ta=pack(o,O+'/sfx.mp3','80k');B,tb=pack(dict(men=mus('mmen',MEN[0],MEN[1],.95,x=.12),pre=mus('mprep2',0,16.0,.7),act=mus('mact',ACT[0],ACT[1],.9,x=.08)),O+'/music.mp3','88k')
json.dump(dict(SPR=A,MUL=B),open(sys.argv[3],'w'));print();print(len(A),'sounds',round(ta,1),'s; music',round(tb,1),'s',os.path.getsize(O+'/sfx.mp3')//1024,'KB',os.path.getsize(O+'/music.mp3')//1024,'KB')
