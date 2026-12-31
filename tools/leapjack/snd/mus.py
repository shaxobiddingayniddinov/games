# LEAPJACK music: our own tunes. men = morning, run = skipping run, nit = night and castle, bos = boss
import numpy as np,sys,subprocess,json
from scipy import signal as S
SR=32000;R=np.random.default_rng(11)
def flt(x,f,t,o=2):return S.sosfilt(S.butter(o,f,t,fs=SR,output='sos'),x)
hz=lambda m:440*2**((m-69)/12)
class Tr:
    def __init__(s,bpm,bars):s.B=60/bpm;s.bars=bars;s.N=int(bars*4*s.B*SR);s.o=np.zeros(s.N)
    def put(s,a,beat,g=1):i=int(beat*s.B*SR);np.add.at(s.o,np.arange(i,i+len(a))%s.N,a*g)
ar=lambda d:np.arange(int(d*SR))/SR
def kick(f=48,v=7,d=.34,k=11):t=ar(d);return np.sin(2*np.pi*(f*t+v*(1-np.exp(-t*40))))*np.exp(-t*k)+flt(R.standard_normal(len(t)),2600,'low')*np.exp(-t*220)*.3
def snare(d=.2,lo=1200,hi=7000,k=24):t=ar(d);return flt(R.standard_normal(len(t)),[lo,hi],'bandpass')*np.exp(-t*k)+np.sin(2*np.pi*190*t)*np.exp(-t*38)*.35
def hat(d=.08,k=75,lo=7500):t=ar(d);return flt(R.standard_normal(len(t)),lo,'high')*np.exp(-t*k)
def brush(d=.16):t=ar(d);return flt(R.standard_normal(len(t)),[2500,9000],'bandpass')*np.sin(np.pi*t/d)**2
def tick(m):t=ar(.08);f=hz(m);return(np.sin(2*np.pi*f*t)+.5*np.sin(2*np.pi*f*2.4*t))*np.exp(-t*85)
def kal(m,d=.9):t=ar(d);f=hz(m);return(np.sin(2*np.pi*f*t)*np.exp(-t*4.6)+.28*np.sin(2*np.pi*f*5.8*t)*np.exp(-t*26)+.16*np.sin(2*np.pi*f*2.01*t)*np.exp(-t*9))*np.minimum(1,t*900)
def mar(m,d=.6):t=ar(d);f=hz(m);return(np.sin(2*np.pi*f*t)*np.exp(-t*8)+.3*np.sin(2*np.pi*f*3.95*t)*np.exp(-t*25))*np.minimum(1,t*700)
def bel(m,d=2.2):t=ar(d);f=hz(m);return sum(a*np.sin(2*np.pi*f*r*t)*np.exp(-t*k) for r,a,k in((1,1,2.0),(2.756,.32,3.6),(5.4,.13,7),(.5,.25,1.6)))*np.minimum(1,t*500)
def pad(ms,d,lo=250,hi=1500,at=.6):
    t=ar(d);y=sum(S.sawtooth(2*np.pi*hz(m+dt)*t+m*3+dt*90) for m in ms for dt in(-.07,.05));return flt(flt(y,hi,'low'),lo,'high')*np.minimum(1,t/at)*np.minimum(1,(d-t)/at)*.16
def ub(m,d):t=ar(d);f=hz(m);y=np.sin(2*np.pi*f*t)+.45*np.sin(4*np.pi*f*t)*np.exp(-t*7)+.2*np.sin(6*np.pi*f*t)*np.exp(-t*14);return y*np.exp(-t*2.4)*np.minimum(1,t*250)*np.minimum(1,(d-t)/.03)
def sb(m,d,c=700):t=ar(d);f=hz(m);y=S.sawtooth(2*np.pi*f*t)+S.sawtooth(2*np.pi*f*1.004*t);return(flt(y,c,'low')*.5+np.sin(2*np.pi*f*t)*.6)*np.minimum(1,t*200)*np.minimum(1,(d-t)/.02)*np.exp(-t*1.2)
def strg(m,d):t=ar(d);f=hz(m);v=1+.004*np.sin(2*np.pi*5.2*t)*np.minimum(1,t*2);y=S.sawtooth(2*np.pi*np.cumsum(f*v)/SR)+.7*S.sawtooth(2*np.pi*np.cumsum(f*.997*v)/SR);return flt(flt(y,1900,'low'),180,'high')*np.minimum(1,t*9)*np.minimum(1,(d-t)/.09)*.35
def tom(m,d=.7):t=ar(d);f=hz(m);return np.sin(2*np.pi*(f*t+3*(1-np.exp(-t*26))))*np.exp(-t*6)+flt(R.standard_normal(len(t)),900,'low')*np.exp(-t*70)*.8
def lead(m,d,q=.25):t=ar(d);f=hz(m);v=1+.005*np.sin(2*np.pi*5.5*t)*np.clip(t*3-.4,0,1);y=S.square(2*np.pi*np.cumsum(f*v)/SR,q);return flt(y,3400,'low')*np.minimum(1,t*220)*np.minimum(1,(d-t)/.02)*np.exp(-t*1.1)*.5
def sq(m,d,q=.5,k=3):t=ar(d);return S.square(2*np.pi*hz(m)*t,q)*np.minimum(1,t*600)*np.minimum(1,(d-t)/.006)*np.exp(-t*k)*.5
def tri(m,d):t=ar(d);y=S.sawtooth(2*np.pi*hz(m)*t,.5);return np.round(y*7)/7*np.minimum(1,(d-t)/.006)*.8
def noi(d,k):t=ar(d);n=np.repeat(R.standard_normal(len(t)//3+1),3)[:len(t)];return np.sign(n)*np.exp(-t*k)*.4
def mel(T,f,H,step,g,start=0):
    # H: list of (note or 0, length in steps)
    p=start
    for m,l in H:
        if m:T.put(f(m,l*step*T.B),p*step,g)
        p+=l

# plucked string (Karplus-Strong), wooden flute, frame drum
def plk(m,d=1.2,br=.5,k=.997):
    f=hz(m);w=max(.10,.5*min(1,260/f));P=SR/f;n=int(P-w);N=int(d*SR);r=(n+w)/P;L=int(N*r)+4
    b=flt(R.uniform(-1,1,n*4),[90,1400+5200*br],'bandpass')[2*n:3*n];b-=b.mean();b/=abs(b).max();y=np.zeros(L+n);y[:n]=b
    for i in range(n,L,n):
        p=y[i-n:i];q=np.roll(p,1);q[0]=y[i-n-1] if i>n else p[-1];y[i:i+n]=(k*((1-w)*p+w*q))[:len(y)-i]
    t=np.arange(N);return np.interp(t*r,np.arange(L),y[:L])*np.minimum(1,(d-t/SR)/.05)*np.minimum(1,t/12)
def flu(m,d):
    t=ar(d);f=hz(m);v=1+.006*np.sin(2*np.pi*5.1*t)*np.clip(t*3-.5,0,1);p=2*np.pi*np.cumsum(f*v)/SR;n=flt(R.standard_normal(len(t)),[min(f*1.6,9000),min(f*3+900,13000)],'bandpass')
    return((np.sin(p)+.22*np.sin(2*p)+.10*np.sin(3*p))+n*.10)*np.minimum(1,t*16)*np.minimum(1,(d-t)/.06)*(.85+.15*np.sin(2*np.pi*5.1*t))
def frm(d=.45):t=ar(d);return np.sin(2*np.pi*(72*t+1.6*(1-np.exp(-t*30))))*np.exp(-t*9)+flt(R.standard_normal(len(t)),[300,2400],'bandpass')*np.exp(-t*60)*.5
def rim(d=.12):t=ar(d);return flt(R.standard_normal(len(t)),[1400,6000],'bandpass')*np.exp(-t*55)+np.sin(2*np.pi*420*t)*np.exp(-t*60)*.4
def shk(d=.09):t=ar(d);return flt(R.standard_normal(len(t)),6000,'high')*np.sin(np.pi*t/d)**1.4
def chord(T,c,beat,g,sp=.018,br=.5,d=1.6):
    for i,m in enumerate(c):T.put(plk(m,d,br),beat+i*sp/T.B,g)

# clarinet-like reed, whistled tune, slap bass, low brass
def reed(m,d):t=ar(d);f=hz(m);v=1+.005*np.sin(2*np.pi*5.4*t)*np.clip(t*3-.6,0,1);p=2*np.pi*np.cumsum(f*v)/SR;return(np.sin(p)+.42*np.sin(3*p)+.20*np.sin(5*p)+.06*np.sin(2*p))*np.minimum(1,t*45)*np.minimum(1,(d-t)/.035)*np.exp(-t*.9)
def whi(m,d):t=ar(d);f=hz(m);v=1+.007*np.sin(2*np.pi*5.6*t)*np.clip(t*4-.5,0,1)-.03*np.exp(-t*50);p=2*np.pi*np.cumsum(f*v)/SR;return(np.sin(p)+.08*np.sin(2*p))*np.minimum(1,t*30)*np.minimum(1,(d-t)/.05)
def brs(m,d):t=ar(d);f=hz(m);y=sum(S.sawtooth(2*np.pi*f*q*t) for q in(1,1.004,.997));c=flt(y,1500,'low');return c*np.minimum(1,t*30)*np.minimum(1,(d-t)/.05)*np.exp(-t*1.4)*.3
# ---- menu: a sunny morning at the balloon. G major, 96
M=Tr(96,12);G_,A_,B_,C_,D_,E_=43,45,47,48,50,52
CH=[(43,[62,67,71]),(47,[62,66,71]),(48,[64,67,72]),(50,[62,66,69]),(43,[62,67,71]),(40,[64,67,71]),(45,[60,64,69]),(50,[60,66,69]),(48,[64,67,72]),(47,[62,67,71]),(45,[60,64,69]),(50,[62,66,72])]
H=[(74,2),(79,1),(78,1),(79,2),(83,2),(81,3),(78,1),(74,4),(76,2),(79,1),(84,1),(83,2),(79,2),(81,6),(0,2),(74,2),(79,1),(78,1),(79,2),(86,2),(83,3),(79,1),(76,4),(72,2),(76,1),(81,1),(79,2),(76,2),(74,6),(0,2),(84,2),(83,1),(79,1),(76,2),(79,2),(83,2),(81,1),(79,1),(74,4),(72,2),(76,1),(79,1),(81,2),(83,2),(78,4),(81,2),(0,2)]
mel(M,lambda m,d:whi(m,d*.95),H,.5,.13);mel(M,lambda m,d:plk(m-12,min(1.4,d+.5),.6),H,.5,.20)
for b in range(12):
    r,c=CH[b];t=b*4;M.put(ub(r,.9*M.B),t,.34);M.put(ub(r+7 if r<48 else r-5,.8*M.B),t+2,.28)
    for p in(1,1.5,3,3.5):chord(M,c,t+p,.15 if p in(1,3) else .10,.016,.55,.5)
    M.put(pad(c,4.3*M.B,250,1000,.6),t-.1,.10)
    for p in(1,3):M.put(brush(),t+p,.07)
    for i in range(8):M.put(shk(),t+i*.5,.035 if i%2 else .02)
# ---- run: a quick skipping tune. D major, 148, swing on the off beats
F=Tr(148,16);CH=[(38,[62,66,69]),(43,[62,67,71]),(38,[62,66,69]),(45,[61,64,69]),(35,[62,66,71]),(40,[64,67,71]),(45,[61,64,67]),(38,[62,66,69]),(43,[62,67,71]),(42,[61,66,69]),(40,[62,67,71]),(45,[61,64,69]),(43,[62,67,71]),(44,[62,65,71]),(45,[62,66,69]),(45,[61,64,67])]
H=[(81,1),(0,1),(78,1),(81,1),(86,2),(81,1),(78,1),(79,1),(0,1),(76,1),(79,1),(83,2),(79,2),(81,1),(78,1),(74,1),(78,1),(81,1),(83,1),(81,2),(76,3),(0,1),(73,1),(76,1),(81,2),
   (83,1),(0,1),(78,1),(83,1),(86,2),(83,2),(79,1),(83,1),(79,1),(76,1),(71,2),(76,2),(73,1),(76,1),(79,1),(81,1),(85,1),(81,1),(79,1),(76,1),(74,4),(0,2),(81,1),(82,1),
   (83,2),(79,1),(74,1),(79,2),(83,2),(81,2),(78,1),(73,1),(78,2),(81,2),(79,1),(78,1),(76,1),(79,1),(83,2),(76,2),(81,3),(79,1),(76,2),(73,2),
   (83,1),(83,1),(0,1),(79,1),(86,2),(83,2),(80,1),(80,1),(0,1),(77,1),(83,2),(80,2),(81,1),(86,1),(81,1),(78,1),(74,2),(78,2),(79,1),(76,1),(73,1),(76,1),(69,2),(0,2)]
mel(F,lambda m,d:reed(m,d*.82),H,.5,.115);mel(F,lambda m,d:mar(m,min(.6,d+.3)),[(m+12 if i%3==0 and m else 0,l) for i,(m,l) in enumerate(H)],.5,.07)
for b in range(16):
    r,c=CH[b];t=b*4
    for p,m in((0,r),(1,r+7),(2,r),(3,r+7)):F.put(ub(m if m<50 else m-12,.55*F.B),t+p,.34 if p in(0,2) else .27)
    if b%4==3:F.put(ub(r+9 if r<44 else r-1,.4*F.B),t+3.5,.26)
    for p in(.5,1.5,2.5,3.5):chord(F,c,t+p,.14,.007,.75,.32)
    F.put(kick(50,5,.2,18),t,.40);F.put(kick(50,5,.2,18),t+2,.34)
    for p in(1,3):F.put(snare(.13,1800,8000,34),t+p,.15);F.put(rim(),t+p,.13)
    for i in range(8):F.put(shk(.06),t+i*.5+(.04 if i%2 else 0),.055 if i%2 else .03)
    if b%8==7:
        for i,p in enumerate((2.5,2.75,3,3.25,3.5,3.75)):F.put(tom(57-i*2,.3),t+p,.20+i*.02)
# ---- night, works and castle: creeping, E minor, 122
N=Tr(122,16);CH=[(40,[59,64,67]),(40,[59,64,67]),(36,[60,64,67]),(35,[59,63,66]),(40,[59,64,67]),(43,[59,62,67]),(45,[60,64,69]),(47,[59,63,66]),(36,[60,64,67]),(43,[59,62,67]),(42,[60,64,69]),(47,[59,63,69]),(40,[59,64,67]),(39,[60,63,66]),(45,[60,64,67]),(47,[59,63,66])]
H=[(76,1),(0,1),(71,1),(72,1),(71,1),(0,1),(67,2),(64,1),(66,1),(67,1),(71,1),(76,2),(75,2),(72,1),(0,1),(76,1),(72,1),(67,2),(64,2),(66,1),(67,1),(66,1),(63,1),(59,4),
   (76,1),(0,1),(71,1),(72,1),(71,1),(0,1),(76,2),(79,2),(78,1),(76,1),(74,2),(71,2),(72,1),(71,1),(69,1),(72,1),(76,2),(81,2),(78,2),(75,2),(71,4),
   (79,2),(76,1),(72,1),(76,4),(74,2),(71,1),(67,1),(71,4),(72,2),(69,1),(66,1),(69,2),(72,2),(71,1),(72,1),(75,1),(78,1),(81,2),(78,2),
   (79,1),(0,1),(76,1),(79,1),(83,2),(79,2),(78,1),(0,1),(75,1),(72,1),(66,4),(76,1),(74,1),(72,1),(69,1),(72,2),(76,2),(75,2),(78,2),(71,2),(0,2)]
mel(N,lambda m,d:reed(m-12,d*.8),H,.5,.13);mel(N,lambda m,d:kal(m,.8),[(m if i%2==0 else 0,l) for i,(m,l) in enumerate(H)],.5,.10)
for b in range(16):
    r,c=CH[b];t=b*4
    for p,m in((0,r),(1.5,r+12),(2,r+7),(3.5,r+11)):N.put(ub(m if m<53 else m-12,.45*N.B),t+p,.34)
    for i in range(8):N.put(plk(c[(i*2)%3]+(12 if i%4==3 else 0),.45,.5),t+i*.5,.085 if i%2 else .13)
    N.put(pad([r+12]+c[:2],4.4*N.B,160,700,.7),t-.1,.16);N.put(kick(44,6,.3,13),t,.42);N.put(kick(44,5,.25,15),t+2.5,.24)
    for p in(1,3):N.put(rim(),t+p,.20)
    for i in range(8):N.put(tick(88 if i%4 else 93),t+i*.5,.045)
    if b%4==3:N.put(tom(45,.5),t+3,.22);N.put(tom(41,.5),t+3.5,.26)
# ---- boss: heavy steps, brass and galloping strings. C minor, 138
G=Tr(138,16);CH=[(36,[60,63,67]),(36,[60,63,67]),(44,[60,63,68]),(43,[59,62,67]),(36,[60,63,67]),(41,[60,65,68]),(44,[60,63,68]),(43,[59,62,65]),(39,[58,63,67]),(46,[58,62,65]),(41,[60,65,68]),(36,[60,63,67]),(44,[60,63,68]),(38,[60,62,68]),(43,[59,62,67]),(43,[59,62,65])]
H=[(72,2),(75,1),(72,1),(79,4),(78,2),(79,1),(75,1),(72,4),(80,2),(79,1),(77,1),(75,2),(72,2),(74,3),(71,1),(67,4),(72,2),(75,1),(72,1),(84,4),(82,1),(80,1),(77,2),(72,2),(77,2),(80,2),(84,1),(80,1),(79,2),(75,2),(77,2),(74,2),(71,4),
   (79,2),(82,1),(79,1),(75,4),(77,2),(82,1),(77,1),(74,4),(80,2),(77,1),(72,1),(77,2),(80,2),(79,6),(75,2),(80,1),(80,1),(79,1),(75,1),(72,4),(77,1),(77,1),(74,1),(68,1),(74,4),(79,2),(74,2),(77,2),(74,2),(71,4),(74,2),(71,2)]
mel(G,lambda m,d:strg(m,d),H,.5,.17);mel(G,lambda m,d:brs(m-12,d*.9),H,.5,.22)
for b in range(16):
    r,c=CH[b];t=b*4;G.put(sb(r-12 if r>40 else r,3.6*G.B,260),t,.24)
    for i in range(4):
        for p,g in((0,.20),(.5,.11),(.75,.12)):G.put(strg((r+12 if i%2==0 else c[i%3]-12),.24*G.B),t+i+p,g);G.put(plk(r+12,.3,.7),t+i+p,g*.7)
    for p,g in((0,.65),(1.5,.40),(2,.5),(3.5,.36)):G.put(tom(35,.5),t+p,g);G.put(kick(46,6,.25,14),t+p,g*.5)
    for p in(1,3):G.put(snare(.2,700,6000,20),t+p,.22)
    for i in range(8):G.put(hat(.05,90),t+i*.5,.035)
    if b%4==0:G.put(bel(r+36,1.6),t,.05)
    if b%4==3:
        for i in range(8):G.put(tom(52-i*2,.3),t+2+i*.25,.22+i*.02)
def room(x,l,g):n=int(l*SR);ir=flt(R.standard_normal(n),[250,5200],'bandpass')*np.exp(-np.arange(n)/SR*(5.5/l));ir/=np.sqrt((ir**2).sum());N=len(x);return x+S.fftconvolve(np.tile(x,2),ir)[N:2*N]*g
def fin(x,l,g=0,r=.7,lo=34):
    if g:x=room(x,r,g)
    N=len(x);x=flt(np.tile(x,2),lo,'high')[N:];x=x/np.sqrt((x**2).mean())*l;return np.tanh(x*1.2)/1.2
X={'men':fin(M.o,.12,.20,1.2),'run':fin(F.o,.13,.10,.6),'nit':fin(N.o,.13,.16,.9),'bos':fin(G.o,.14,.14,.8)}
T={}
for k,x in X.items():
    # own file for every tune: silence, a mark, the loop with a little of its end before and of its start after it
    h=[np.zeros(int(.05*SR)),np.ones(40)*.9,np.zeros(int(.12*SR))];p=sum(map(len,h))/SR+.05;T[k]=[round(p,4),round(len(x)/SR,4)];a=np.concatenate(h+[x[-int(.05*SR):],x,x[:int(.1*SR)]]);print(k,'peak %.2f'%abs(x).max())
    subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','1','-i','-','-c:a','libmp3lame','-b:a','72k',sys.argv[1]+'/m_'+k+'.mp3'],input=a.astype('<f4').tobytes())
print(json.dumps(T))
