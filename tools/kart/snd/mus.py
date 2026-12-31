# TUMBLE KARTS music: our own tunes. men = garage, run = race, nit = night city and storm, bos = boss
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

# electric guitar: a pair of strings into a hot amplifier; mute = short
def gt(ms,d,mute=0,br=2600):
    t=ar(d);y=sum(S.sawtooth(2*np.pi*hz(m)*t+m)+.8*S.sawtooth(2*np.pi*hz(m)*1.005*t) for m in ms)/len(ms);e=np.exp(-t*(22 if mute else 1.3))*np.minimum(1,t*500)*np.minimum(1,(d-t)/.012)
    return flt(flt(np.tanh(y*e*3.4),br*(.55 if mute else 1),'low'),110,'high')*.5
def bs(m,d,c=900):t=ar(d);f=hz(m);y=S.sawtooth(2*np.pi*f*t)+.5*S.square(2*np.pi*f*t);return(flt(y,c,'low')*.55+np.sin(2*np.pi*f*t)*.7)*np.minimum(1,t*400)*np.minimum(1,(d-t)/.012)*np.exp(-t*2.6)
def ld(m,d,c=3600):t=ar(d);f=hz(m);v=1+.006*np.sin(2*np.pi*5.8*t)*np.clip(t*4-.6,0,1)-.02*np.exp(-t*60);p=np.cumsum(f*v)/SR;y=np.tanh((S.sawtooth(2*np.pi*p)+.6*S.square(2*np.pi*p*1.003))*1.4);return flt(flt(y,c,'low'),220,'high')*np.minimum(1,t*180)*np.minimum(1,(d-t)/.02)*np.exp(-t*.8)*.5
def org(ms,d):t=ar(d);return sum(np.sin(2*np.pi*hz(m)*t)+.5*np.sin(4*np.pi*hz(m)*t)+.3*np.sin(6*np.pi*hz(m)*t) for m in ms)/len(ms)*np.minimum(1,t*300)*np.minimum(1,(d-t)/.02)*np.exp(-t*3)
def clap(d=.18):t=ar(d);n=flt(R.standard_normal(len(t)),[900,5200],'bandpass');return n*(np.exp(-t*26)+.6*np.exp(-((t-.012)/.004)**2)+.6*np.exp(-((t-.026)/.004)**2))
def crash(d=1.6):t=ar(d);return flt(R.standard_normal(len(t)),4200,'high')*np.exp(-t*3.2)
def low8(T,b,r,g=.36,pat=(0,0,12,0,0,12,0,7),c=900):
    for i,p in enumerate(pat):T.put(bs(r+p,.46*T.B,c),b*4+i*.5,g*(1 if i%2==0 else .8))
# ---- garage: lazy funk while the kart is polished. C, 104
M=Tr(104,12);CH=[(36,[64,67,70]),(36,[64,67,70]),(41,[63,69,72]),(41,[63,69,72]),(36,[64,67,70]),(33,[61,67,69]),(38,[60,65,69]),(43,[59,65,69]),(41,[60,65,69]),(42,[60,63,69]),(36,[64,67,72]),(43,[62,65,71])]
H=[(72,1),(75,1),(76,1),(79,2),(76,1),(72,1),(70,1),(72,3),(0,1),(67,1),(70,1),(72,2),(77,1),(80,1),(81,1),(84,2),(81,1),(77,1),(75,1),(77,3),(0,3),(75,1),(74,1),(72,1),(75,1),(76,1),(79,2),(82,1),(79,1),(76,1),(81,2),(79,1),(76,1),(73,2),(69,2),(74,1),(77,1),(81,2),(84,2),(81,1),(77,1),(79,2),(77,1),(74,1),(71,4),
   (81,1),(0,1),(77,1),(81,1),(84,2),(77,2),(81,1),(0,1),(78,1),(81,1),(84,2),(87,2),(88,2),(84,1),(79,1),(76,2),(72,2),(74,1),(77,1),(79,1),(83,1),(79,2),(0,2)]
mel(M,lambda m,d:reed(m-12,d*.8),H,.5,.15);mel(M,lambda m,d:mar(m,.5),[(m if i%2==0 else 0,l) for i,(m,l) in enumerate(H)],.5,.10)
for b in range(12):
    r,c=CH[b];t=b*4
    for p,m,d in((0,r,.7),(.75,r,.2),(1.5,r+12,.3),(2,r+10 if b%2==0 else r+7,.4),(2.75,r+7,.2),(3.5,r+11 if b%4==3 else r+5,.3)):M.put(bs(m,d*M.B,700),t+p,.42)
    for p in(.5,1.75,2.5,3.25):M.put(org(c,.22*M.B),t+p,.13)
    for p in(0,1.75,2.5):M.put(kick(50,6,.24,15),t+p,.5)
    for p in(1,3):M.put(clap(),t+p,.26);M.put(snare(.12,1600,7000,36),t+p,.18)
    for i in range(16):M.put(shk(.05),t+i*.25+(.02 if i%2 else 0),.06 if i%4==2 else .03)
# ---- race: open road rock. E, 160
F=Tr(160,16);CH=[(40,1),(40,1),(38,1),(45,1),(40,1),(40,1),(43,1),(45,1),(36,1),(38,1),(40,1),(40,1),(36,1),(38,1),(35,1),(35,1)]
H=[(76,1),(0,1),(79,1),(76,1),(83,2),(81,1),(79,1),(76,2),(74,1),(76,1),(0,1),(71,1),(74,1),(76,1),(78,1),(0,1),(81,1),(78,1),(86,2),(81,2),(76,2),(73,1),(76,1),(81,4),
   (76,1),(0,1),(79,1),(76,1),(83,2),(81,1),(79,1),(76,2),(79,1),(83,1),(88,2),(83,2),(86,1),(83,1),(79,1),(83,1),(86,2),(83,2),(85,2),(81,1),(76,1),(81,4),
   (84,2),(79,1),(84,1),(88,2),(84,2),(86,2),(81,1),(86,1),(90,2),(86,2),(88,3),(83,1),(83,2),(80,2),(88,1),(86,1),(83,1),(81,1),(79,1),(81,1),(83,2),
   (84,2),(88,1),(84,1),(79,4),(86,2),(90,1),(86,1),(81,4),(83,1),(0,1),(83,1),(87,1),(90,2),(87,2),(90,1),(88,1),(87,1),(83,1),(78,2),(0,2)]
mel(F,lambda m,d:ld(m-12,d*.94),H,.5,.30);mel(F,lambda m,d:sq(m,d*.6,.25,6),H,.5,.055)
for b in range(16):
    r=CH[b][0];t=b*4;low8(F,b,r)
    for i in range(8):
        long=i in(0,3,6);F.put(gt([r+12,r+19,r+24],(.9 if long else .4)*F.B,0 if long else 1),t+i*.5,.26 if long else .20)
    for p in(0,1.5,2,2.5) if b%2 else(0,2,2.5):F.put(kick(50,6,.2,18),t+p,.55)
    for p in(1,3):F.put(snare(.2,900,7000,20),t+p,.38)
    for i in range(8):F.put(hat(.06,70),t+i*.5,.07 if i%2 else .045)
    if b%8==0:F.put(crash(),t,.13)
    if b%8==7:
        for i in range(8):F.put(tom(55-i*2,.3),t+2+i*.25,.34)
# ---- night: synth drive. A minor, 138
N=Tr(138,16);CH=[(33,[57,60,64]),(33,[57,60,64]),(29,[57,60,65]),(29,[57,60,65]),(36,[60,64,67]),(36,[60,64,67]),(31,[59,62,67]),(31,[59,62,67]),(38,[57,62,65]),(38,[57,62,65]),(33,[57,60,64]),(33,[57,60,64]),(29,[57,60,65]),(31,[59,62,67]),(28,[56,59,64]),(28,[56,62,64])]
H=[(81,3),(79,1),(76,4),(0,2),(72,1),(74,1),(76,2),(72,2),(77,3),(76,1),(72,4),(0,2),(72,1),(76,1),(77,2),(81,2),(79,3),(76,1),(72,2),(76,2),(79,2),(84,2),(83,1),(79,1),(76,2),(74,3),(76,1),(79,4),(0,2),(79,1),(81,1),(83,2),(86,2),
   (86,3),(84,1),(81,4),(77,2),(81,1),(84,1),(86,2),(81,2),(84,3),(83,1),(81,4),(76,2),(79,1),(81,1),(84,2),(81,2),(89,2),(88,1),(84,1),(81,4),(86,2),(83,1),(79,1),(83,4),(80,2),(83,1),(88,1),(86,2),(84,2),(83,2),(80,2),(76,2),(0,2)]
mel(N,lambda m,d:lead(m-12,d*.96,.32),H,.5,.36);mel(N,lambda m,d:bel(m,1.2),[(m if i%3==0 else 0,l) for i,(m,l) in enumerate(H)],.5,.05)
for b in range(16):
    r,c=CH[b];t=b*4
    for i in range(16):N.put(bs(r+(12 if i%4==2 else 0),.22*N.B,620+260*np.sin(b*.8)),t+i*.25,.30 if i%4 else .24);a=c[[0,1,2,1][i%4]]+(12 if (i//4)%2 else 0)+12;N.put(sq(a,.2*N.B,.25,9),t+i*.25,.07)
    N.put(pad([m for m in c]+[c[0]+12],4.3*N.B,250,1900,.3),t-.05,.16)
    for p in range(4):N.put(kick(48,7,.24,14),t+p,.58);N.put(hat(.07,55),t+p+.5,.09)
    for p in(1,3):N.put(clap(.22),t+p,.32);N.put(snare(.22,700,5000,16),t+p,.20)
    if b%8==0:N.put(crash(2.),t,.11)
    if b%4==3:N.put(snare(.1),t+3.5,.18);N.put(snare(.1),t+3.75,.24)
# ---- boss: heavy riff. D minor, 172
G=Tr(172,16);RF=[[0,0,12,0,0,10,0,7],[0,0,12,0,3,3,5,5]];CH=[38,38,34,36,38,38,41,33,34,34,36,36,38,38,33,33]
H=[(74,2),(77,1),(74,1),(81,4),(80,1),(81,1),(77,1),(74,1),(72,2),(74,2),(82,3),(81,1),(77,2),(74,2),(79,2),(76,1),(72,1),(76,4),(74,2),(77,1),(81,1),(86,4),(84,1),(82,1),(81,1),(77,1),(74,2),(77,2),(84,3),(81,1),(77,2),(81,2),(85,2),(81,1),(76,1),(73,4),
   (86,2),(82,1),(77,1),(82,4),(86,1),(87,1),(86,1),(82,1),(77,2),(74,2),(84,2),(79,1),(76,1),(79,4),(84,1),(86,1),(84,1),(79,1),(76,2),(72,2),(77,1),(77,1),(74,1),(77,1),(81,2),(86,2),(89,2),(86,1),(81,1),(77,2),(74,2),(85,1),(85,1),(81,1),(85,1),(88,2),(85,2),(81,1),(79,1),(76,1),(73,1),(69,2),(0,2)]
mel(G,lambda m,d:ld(m-12,d*.95,3000),H,.5,.30);mel(G,lambda m,d:brs(m-12,d*.9),H,.5,.20)
for b in range(16):
    r=CH[b];t=b*4;P=RF[1 if b%4==3 else 0]
    for i,p in enumerate(P):
        ac=i in(0,2,5);G.put(gt([r+p,r+p+7,r+p+12],.46*G.B,0 if ac else 1,2300),t+i*.5,.34 if ac else .28);G.put(bs(r+p-(12 if r+p>45 else 0),.44*G.B,600),t+i*.5,.34)
    for p in(0,.5,1.5,2,2.5,3.5) if b%2 else(0,1.5,2,2.25,2.5):G.put(kick(46,7,.18,20),t+p,.52)
    for p in(1,3):G.put(snare(.24,700,6000,17),t+p,.42);G.put(tom(43,.3),t+p,.18)
    for i in range(8):G.put(hat(.05,80),t+i*.5,.06)
    if b%4==0:G.put(crash(1.8),t,.13)
    if b%8==7:
        for i in range(8):G.put(tom(53-i*2,.3),t+2+i*.25,.40)
def room(x,l,g):n=int(l*SR);ir=flt(R.standard_normal(n),[250,5200],'bandpass')*np.exp(-np.arange(n)/SR*(5.5/l));ir/=np.sqrt((ir**2).sum());N=len(x);return x+S.fftconvolve(np.tile(x,2),ir)[N:2*N]*g
def fin(x,l,g=0,r=.7,lo=34):
    if g:x=room(x,r,g)
    N=len(x);x=flt(np.tile(x,2),lo,'high')[N:];x=x/np.sqrt((x**2).mean())*l;return np.tanh(x*1.2)/1.2
X={'men':fin(M.o,.12,.12,.8),'run':fin(F.o,.14,.08,.5),'nit':fin(N.o,.14,.14,.9),'bos':fin(G.o,.14,.08,.6)}
T={}
for k,x in X.items():
    # own file for every tune: silence, a mark, the loop with a little of its end before and of its start after it
    h=[np.zeros(int(.05*SR)),np.ones(40)*.9,np.zeros(int(.12*SR))];p=sum(map(len,h))/SR+.05;T[k]=[round(p,4),round(len(x)/SR,4)];a=np.concatenate(h+[x[-int(.05*SR):],x,x[:int(.1*SR)]]);print(k,'peak %.2f'%abs(x).max())
    subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','1','-i','-','-c:a','libmp3lame','-b:a','72k',sys.argv[1]+'/m_'+k+'.mp3'],input=a.astype('<f4').tobytes())
print(json.dumps(T))
