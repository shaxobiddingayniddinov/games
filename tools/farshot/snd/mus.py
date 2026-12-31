# FARSHOT music: our own tunes. men = evening strings and flute, fig = quick lute and frame drum, bos = low drums and bows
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
# ---- menu: a calm evening before the fight, D dorian, harp-like strings and a flute
M=Tr(80,12);CH=[(38,[57,62,65,69]),(43,[59,62,67,71]),(36,[55,60,64,67]),(38,[57,62,65,69]),(41,[57,60,65,69]),(36,[55,60,64,67]),(43,[59,62,67,71]),(45,[57,61,64,69]),(34,[58,62,65,70]),(36,[55,60,64,67]),(38,[57,62,65,69]),(38,[57,62,65,69])]
H=[(74,3),(77,1),(76,2),(74,2),(71,5),(0,1),(72,1),(74,1),(76,3),(72,1),(67,4),(69,6),(0,2),(72,3),(69,1),(72,2),(77,2),(76,5),(74,1),(72,2),(74,3),(71,1),(67,2),(71,2),(73,6),(0,2),(74,3),(77,1),(82,2),(81,2),(79,3),(76,1),(72,4),(74,7),(0,1),(0,8)]
mel(M,lambda m,d:flu(m,d*.97),H,.5,.15)
for b in range(12):
    r,c=CH[b];t=b*4;M.put(ub(r,2.4*M.B),t,.30);M.put(pad(c[:3],4.4*M.B,200,900,.8),t-.2,.20)
    for i,k in enumerate([0,1,2,3,2,1,2,3]):M.put(plk(c[k]+(12 if i==7 else 0),1.8,.42),t+i*.5,.30 if i%4==0 else .20)
    M.put(frm(),t,.24);M.put(frm(),t+2.5,.13)
    for p in(1,3):M.put(shk(.14),t+p,.05)
# ---- fight: quick, light and brave. 6/8 feeling over 4 beats, lute + low drum + claps on wood
F=Tr(126,16);CH=[(40,[59,64,67,71]),(40,[59,64,67,71]),(36,[60,64,67,72]),(38,[57,62,66,69]),(40,[59,64,67,71]),(43,[59,62,67,71]),(45,[57,60,64,69]),(47,[59,63,66,71]),(36,[60,64,67,72]),(38,[57,62,66,69]),(40,[59,64,67,71]),(40,[59,64,67,71]),(45,[57,60,64,69]),(36,[60,64,67,72]),(38,[57,62,66,69]),(47,[59,63,66,69])]
H=[(76,2),(79,1),(78,1),(76,2),(71,2),(74,1),(76,3),(0,4),(72,2),(76,1),(74,1),(72,2),(67,2),(69,1),(74,3),(0,4),(76,2),(79,1),(81,1),(83,2),(79,2),(81,1),(79,1),(74,2),(71,4),(72,2),(76,1),(81,1),(79,2),(76,2),(78,3),(75,1),(71,4),
   (79,3),(76,1),(72,2),(76,2),(78,3),(74,1),(69,2),(74,2),(76,1),(78,1),(79,2),(76,4),(0,2),(71,1),(76,1),(79,2),(78,2),(76,3),(72,1),(69,2),(72,2),(79,3),(76,1),(72,4),(74,2),(78,2),(81,2),(78,2),(83,4),(75,4)]
mel(F,lambda m,d:plk(m,min(1.5,d+.5),.8),H,.5,.34);mel(F,lambda m,d:flu(m,d*.9)*.9,[(m if i>32 else 0,l) for i,(m,l) in enumerate(H)],.5,.085)
for b in range(16):
    r,c=CH[b];t=b*4
    for p,g in((0,.62),(1.5,.42),(2.5,.5)):F.put(frm(.4),t+p,g)
    F.put(kick(46,6,.3,13),t,.42);F.put(kick(46,5,.25,15),t+2.5,.26)
    for p,g in((1,.22),(3,.24),(3.75,.10)):F.put(rim(),t+p,g)
    for i in range(8):F.put(shk(.08),t+i*.5,.07 if i%2 else .035)
    for p in(0,.75,1.5,2,2.75,3.5):chord(F,c[:3],t+p,.115 if p in(0,2) else .075,.010,.65,.5)
    for p,m in((0,r),(1.5,r+7),(2,r),(3,r+12),(3.5,r+7)):F.put(ub(m,.5*F.B),t+p,.34)
    if b%8==7:
        for i in range(4):F.put(tom(50-i*3,.5),t+3+i*.25,.34)
# ---- boss: low drums and bows, slower and heavier
G=Tr(104,12);CH=[(40,[64,67,71]),(40,[64,67,71]),(36,[60,64,67]),(35,[59,63,66]),(40,[64,67,71]),(41,[60,65,69]),(36,[60,64,67]),(35,[59,63,69]),(45,[60,64,69]),(41,[60,65,69]),(36,[60,64,67]),(35,[59,63,66])]
H=[(64,3),(67,1),(71,4),(70,2),(71,2),(64,4),(72,3),(71,1),(67,4),(66,4),(63,4),(64,3),(67,1),(76,4),(77,4),(72,4),(76,3),(72,1),(67,4),(69,2),(66,2),(63,4),(72,3),(71,1),(69,4),(77,2),(76,2),(72,4),(76,2),(72,2),(67,2),(72,2),(71,4),(63,4)]
mel(G,lambda m,d:strg(m,d),H,.5,.19);mel(G,lambda m,d:strg(m-12,d),H,.5,.15)
for b in range(12):
    r,c=CH[b];t=b*4;G.put(sb(r-12 if r>43 else r,3.7*G.B,240),t,.28);G.put(pad([r+12]+c[:2],4.4*G.B,120,800,.3),t-.1,.24)
    for i in range(8):G.put(strg(r+12 if i%4==0 else c[i%3]-12,.30*G.B),t+i*.5,.22 if i%4==0 else .12);G.put(plk(r+12,.5,.7),t+i*.5,.16)
    for p,g in((0,.7),(.75,.4),(1.5,.5),(2.5,.6),(3.5,.35)):G.put(tom(34,.6),t+p,g)
    for p in(1,3):G.put(snare(.28,500,4500,15),t+p,.18);G.put(rim(),t+p,.16)
    for i in range(16):G.put(shk(.06),t+i*.25,.035 if i%2 else .06)
    if b%4==3:
        for i in range(6):G.put(tom(50-i*2,.4),t+2.5+i*.25,.4)
def room(x,l,g):n=int(l*SR);ir=flt(R.standard_normal(n),[250,5200],'bandpass')*np.exp(-np.arange(n)/SR*(5.5/l));ir/=np.sqrt((ir**2).sum());N=len(x);return x+S.fftconvolve(np.tile(x,2),ir)[N:2*N]*g
def fin(x,l,g=0,r=.7,lo=34):
    if g:x=room(x,r,g)
    N=len(x);x=flt(np.tile(x,2),lo,'high')[N:];x=x/np.sqrt((x**2).mean())*l;return np.tanh(x*1.2)/1.2
X={'men':fin(M.o,.12,.26,1.5),'fig':fin(F.o,.135,.13,.7),'bos':fin(G.o,.14,.18,1.1)}
T={}
for k,x in X.items():
    # own file for every tune: silence, a mark, the loop with a little of its end before and of its start after it
    h=[np.zeros(int(.05*SR)),np.ones(40)*.9,np.zeros(int(.12*SR))];p=sum(map(len,h))/SR+.05;T[k]=[round(p,4),round(len(x)/SR,4)];a=np.concatenate(h+[x[-int(.05*SR):],x,x[:int(.1*SR)]]);print(k,'peak %.2f'%abs(x).max())
    subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','1','-i','-','-c:a','libmp3lame','-b:a','72k',sys.argv[1]+'/m_'+k+'.mp3'],input=a.astype('<f4').tobytes())
print(json.dumps(T))
