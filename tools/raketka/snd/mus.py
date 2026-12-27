# RAKETKA music: our own tune. men = the menu (bass, claps, plucks, the ball as a drum), pla = quiet beat for the match
import numpy as np,sys,subprocess,json
from scipy import signal as S
SR=32000;BPM=116;B=60/BPM;E=B/2;BARS=16;N=int(BARS*4*B*SR);R=np.random.default_rng(5)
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
CH=[(45,[64,69,72]),(41,[65,69,72]),(48,[64,67,72]),(43,[62,67,71])]*2+[(38,[65,69,74]),(45,[64,69,72]),(41,[65,69,72]),(40,[64,68,71])]*2
H=[76,0,76,74,72,0,69,72, 74,0,72,69,0,69,72,0, 76,0,76,79,76,0,74,72, 74,0,71,0,67,0,71,74,
   76,0,76,74,72,0,69,72, 77,0,76,72,0,72,74,0, 79,0,76,74,76,0,72,0, 74,0,71,0,74,0,0,0,
   77,0,77,76,74,0,69,74, 76,0,72,69,0,72,76,0, 77,0,77,76,77,0,81,0, 80,0,76,0,71,0,76,0,
   77,0,77,76,74,0,81,79, 76,0,72,76,0,79,76,0, 77,76,74,72,74,0,72,0, 71,0,68,0,71,0,76,0]
men=np.zeros(N);pla=np.zeros(N)
for b in range(BARS):
    t0=b*4*B;r,c=CH[b]
    for i in range(4):
        put(men,kick(),t0+i*B,.85)
        if i%2:put(men,clap(),t0+i*B,.33)
        put(men,hat(.9,40),t0+i*B+E,.13)
    for i in range(16):put(men,hat(.5 if i%4 else .8,110),t0+i*E/2,.055)
    for i,k,l in((0,0,1.5),(1.5,0,.5),(2.5,12,.5),(3,0,1),(4.5,0,.5),(5,7,1),(6,12,.6),(7,10 if b%4==3 else 0,.9)):put(men,bass(r-12+k,l*E*.95),t0+i*E,.40)
    for i in(1,3,4.5,6.5):put(men,stab(c,E*.8,.9),t0+i*E,.32)
    for i in range(8):
        m=H[b*8+i]
        if m:put(men,mar(m,.55),t0+i*E,.30);put(men,mar(m,.4),t0+i*E+E*1.5,.09)
    # the ball jumps from side to side, faster at the end of every fourth bar
    q=[(0,81),(1,74),(2,81),(3,74)] if b%4<3 else [(0,81),(1,74),(2,81),(2.5,74),(3,81),(3.25,74),(3.5,81),(3.75,74)]
    for i,m in q:put(men,ball(m),t0+(i+.5)*B,.20)
    # match: soft
    for i in(0,2):put(pla,kick(.9),t0+i*B,.60)
    put(pla,kick(.7),t0+2.75*B,.45)
    for i in(1,3):put(pla,clap(.8),t0+i*B,.16)
    for i in range(8):put(pla,hat(.8 if i%2 else .4,80),t0+i*E,.07)
    for i,k,l in((0,0,2.4),(3,0,.8),(4.5,7,.8),(6,12 if b%2 else 0,1.6)):put(pla,bass(r-12+k,l*E),t0+i*E,.36)
    if b%2==0:
        for i,m in enumerate(c+[c[1]+12]):put(pla,mar(m+12,.7,.8),t0+(i*1.5+.5)*E,.12)
    if b%4==3:
        for i in range(4):put(pla,ball(81-7*(i%2)),t0+(3+i*.25)*B,.09)
def room(x):n=int(.7*SR);ir=flt(R.standard_normal(n),[300,5000],'bandpass')*np.exp(-np.arange(n)/SR*8);ir/=np.sqrt((ir**2).sum());return x+S.fftconvolve(np.tile(x,2),ir)[N:2*N]*.11
def fin(x,l):x=room(x);x=flt(np.tile(x,2),36,'high')[N:];x=x/np.sqrt((x**2).mean())*l;return np.tanh(x*1.2)/1.2
men=fin(men,.15);pla=fin(pla,.12);g=np.zeros(int(.12*SR));m0=np.zeros(int(.05*SR));mk=np.zeros(40);mk[:]=.9
def wrap(x):return np.concatenate([x[-int(.05*SR):],x,x[:int(.08*SR)]])
out=[];p=0
def ad(x):
    global p;out.append(x);p+=len(x)/SR
ad(m0);ad(mk);ad(g);a=p;ad(wrap(men));T={'men':[round(a+.05,4),round(N/SR,4)]};ad(g);a=p;ad(wrap(pla));T['pla']=[round(a+.05,4),round(N/SR,4)]
X=np.concatenate(out).astype('<f4');X.tofile(sys.argv[1]+'/m.f32');subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','1','-i',sys.argv[1]+'/m.f32','-c:a','libmp3lame','-b:a','80k',sys.argv[1]+'/music.mp3'])
print(json.dumps({k:[round(v[0]-.05,4),v[1]] for k,v in T.items()}),abs(men).max(),abs(pla).max(),N/SR)
