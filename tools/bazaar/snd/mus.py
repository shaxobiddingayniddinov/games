# BAZAAR MOTORS music: our own tune. A lazy funk walk over a bazaar: doira, bass, plucked rubab, soft brass. One loop
import numpy as np,sys,subprocess,json
from scipy import signal as S
SR=32000;BPM=98;B=60/BPM;E=B/2;BARS=16;N=int(BARS*4*B*SR);R=np.random.default_rng(5)
def flt(x,f,t,o=2):return S.sosfilt(S.butter(o,f,t,fs=SR,output='sos'),x)
def put(o,a,t,g=1):
    i=int(t*SR);k=np.arange(i,i+len(a))%N;np.add.at(o,k,a*g)
hz=lambda m:440*2**((m-69)/12)
def kick(v=1):t=np.arange(int(.32*SR))/SR;return(np.sin(2*np.pi*(48*t+7.5*(1-np.exp(-t*42))))*np.exp(-t*11)+flt(R.standard_normal(len(t)),3000,'low')*np.exp(-t*240)*.35)*v
def clap(v=1):
    t=np.arange(int(.22*SR))/SR;n=flt(R.standard_normal(len(t)),[900,6500],'bandpass');e=sum(np.exp(-np.clip(t-d,0,9)*(95 if d<.02 else 26))*(t>=d) for d in(0,.010,.021));return n*e*v*.8
def hat(v=1,d=70):t=np.arange(int(.10*SR))/SR;return flt(R.standard_normal(len(t)),7500,'high')*np.exp(-t*d)*v
def ball(m,v=1):t=np.arange(int(.09*SR))/SR;f=hz(m);return(np.sin(2*np.pi*f*t)*np.exp(-t*70)+.4*np.sin(2*np.pi*f*2.7*t)*np.exp(-t*120)+flt(R.standard_normal(len(t)),[2500,7000],'bandpass')*np.exp(-t*330)*.8)*v
def bass(m,d,v=1):
    n=int(d*SR);t=np.arange(n)/SR;f=hz(m);y=S.sawtooth(2*np.pi*f*t)*.55+np.sin(2*np.pi*f*t);c=np.linspace(0,1,n);a=flt(y,900,'low');b=flt(y,260,'low');y=a*np.exp(-t*9)+b*(1-np.exp(-t*9));return y*np.minimum(1,t*300)*np.minimum(1,(d-t)/.02)*np.exp(-t*1.6)*v
def mar(m,d=.5,v=1):t=np.arange(int(d*SR))/SR;f=hz(m);return(np.sin(2*np.pi*f*t)*np.exp(-t*7)+.35*np.sin(2*np.pi*f*3.93*t)*np.exp(-t*22)+.12*np.sin(2*np.pi*f*9.2*t)*np.exp(-t*60))*np.minimum(1,t*700)*v
def stab(ms,d,v=1):
    n=int(d*SR);t=np.arange(n)/SR;y=sum(S.sawtooth(2*np.pi*hz(m+dt)*t+i) for i,m in enumerate(ms) for dt in(-.06,.06));y=flt(y,2300,'low')*np.exp(-t*8)+flt(y,800,'low')*np.exp(-t*4)*.5;return flt(y,220,'high')*np.minimum(1,t*200)*np.minimum(1,(d-t)/.02)*v*.2

# plucked string (Karplus-Strong), a rubab-like tone
def pl(m,d=.9,v=1):
    n=int(d*SR);f=hz(m);P=int(SR/f);n2=int(n*1.1);b=flt(R.standard_normal(P+64),4200,'low')[32:32+P];b-=b.mean();x=np.zeros(n2+P);x[:P]=b
    a=S.lfilter([1],np.concatenate([[1],np.zeros(P-1),[-.4965,-.4965]]),x);a=np.interp(np.arange(n)*f*(P+.5)/SR,np.arange(len(a)),a);t=np.arange(n)/SR;a=a/np.abs(a).max();return a*np.exp(-t*2.6)*np.minimum(1,(d-t)/.03)*v
def dum(v=1):t=np.arange(int(.34*SR))/SR;return(np.sin(2*np.pi*(74*t+1.6*(1-np.exp(-t*34))))*np.exp(-t*10)+flt(R.standard_normal(len(t)),900,'low')*np.exp(-t*90)*.5)*v
def tak(v=1):t=np.arange(int(.14*SR))/SR;return(flt(R.standard_normal(len(t)),[1500,5200],'bandpass')*np.exp(-t*60)+.4*np.sin(2*np.pi*410*t)*np.exp(-t*55))*v
def jin(v=1):t=np.arange(int(.16*SR))/SR;return flt(R.standard_normal(len(t)),[6000,11000],'bandpass')*np.exp(-t*34)*v
def horn(m,d,v=1):
    n=int(d*SR);t=np.arange(n)/SR;f=hz(m)*(1+.004*np.sin(2*np.pi*5.2*t)*np.minimum(1,t*3));ph=2*np.pi*np.cumsum(f)/SR;y=sum(np.sin(ph*k)/k**1.25*np.minimum(1,t*(26/k)) for k in range(1,8));return y*np.minimum(1,t*28)*np.minimum(1,(d-t)/.06)*np.exp(-t*.7)*v
SW=.085*B
def at(b,s):return b*4*B+s*B/4+(SW if s%2 else 0)   # sixteenths with swing
# D minor walk with the raised second of the east now and then
CH=[(38,[65,69,72]),(38,[65,69,74]),(43,[65,70,74]),(45,[64,67,73]),(38,[65,69,72]),(41,[65,69,72]),(34,[65,70,74]),(45,[64,67,73]),
    (43,[62,65,70]),(43,[62,67,70]),(38,[65,69,74]),(38,[65,69,72]),(34,[62,65,70]),(36,[64,67,72]),(38,[65,69,74]),(45,[61,64,69])]
# rubab line: (bar in the half, sixteenth, note, length)
A=[(0,0,74,3),(0,3,77,1),(0,4,76,2),(0,6,74,2),(0,10,69,2),(0,12,72,2),(0,14,74,2),(1,2,74,1),(1,3,74,1),(1,4,77,2),(1,6,79,2),(1,8,81,4),(1,14,79,1),(1,15,77,1),
   (2,0,79,3),(2,3,77,1),(2,4,76,2),(2,6,74,2),(2,10,70,2),(2,12,74,2),(2,14,77,2),(3,0,76,3),(3,3,73,3),(3,6,69,2),(3,10,73,1),(3,11,76,1),(3,12,79,2),(3,14,76,2)]
C=[(0,0,82,2),(0,2,81,1),(0,3,79,3),(0,8,77,2),(0,10,79,2),(0,12,74,4),(1,2,74,1),(1,3,77,1),(1,4,79,2),(1,6,81,2),(1,8,82,2),(1,10,81,2),(1,12,79,4),
   (2,0,81,3),(2,3,79,1),(2,4,77,2),(2,6,76,2),(2,8,74,6),(3,2,69,1),(3,3,72,1),(3,4,74,2),(3,6,77,2),(3,8,76,2),(3,10,74,2),(3,12,69,3)]
HN=[(0,6,[65,69],2),(0,8,[65,69],1),(1,6,[65,69],2),(1,14,[67,72],2),(2,6,[65,70],2),(2,8,[65,70],1),(3,6,[64,69],2),(3,12,[67,73],4)]
men=np.zeros(N);pla=np.zeros(N)
for b in range(BARS):
    r,c=CH[b];f=b%4==3
    for s,v in((0,1),(7,.7),(10,.85)):put(men,dum(v),at(b,s),.40)
    for s,v in((4,1),(12,1),(15,.5))+(((13,.6),(14,.7)) if f else ()):put(men,tak(v),at(b,s),.38)
    for s in range(16):put(men,jin((.9,.35,.6,.35)[s%4]),at(b,s),.14)
    for s,k,l in((0,0,2.4),(3,0,.9),(6,12,1),(7,10,.9),(8,7,1.8),(10,0,1.6),(13,-2 if f else 7,.9),(14,-1 if f else 12,1.6)):put(men,bass(r+k,l*B/4),at(b,s),.27)
    for s in(2,5,11):put(men,stab(c,B*.22,.8),at(b,s),.27)
for k in range(4):
    for b,s,m,l in(A if k<2 else C if k==2 else A):
        t=at(k*4+b,s);put(men,pl(m,min(1.1,l*B/4+.35)),t,.50);put(men,pl(m-12,.5,.5),t,.16)
        if l>=3:put(men,pl(m,.4,.5),t+B*.5,.15)
    if k in(1,3):
        for b,s,q,l in HN:
            for m in q:put(men,horn(m,l*B/4*.95),at(k*4+b,s),.11)
def room(x):n=int(.7*SR);ir=flt(R.standard_normal(n),[300,5000],'bandpass')*np.exp(-np.arange(n)/SR*8);ir/=np.sqrt((ir**2).sum());return x+S.fftconvolve(np.tile(x,2),ir)[N:2*N]*.11
def fin(x,l):x=room(x);x=flt(np.tile(x,2),36,'high')[N:];x=x/np.sqrt((x**2).mean())*l;return np.tanh(x*1.2)/1.2
men=fin(men,.15)
X=np.concatenate([men[-int(.15*SR):],men,men[:int(.25*SR)]]).astype('<f4');X.tofile(sys.argv[1]+'/m.f32');subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','1','-i',sys.argv[1]+'/m.f32','-c:a','libmp3lame','-b:a','80k',sys.argv[1]+'/music.mp3']);print(N/SR,abs(men).max())
