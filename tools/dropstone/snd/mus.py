# DROPSTONE music: our own tunes. wood = kalimba and brushes, crys = bells and air, ston = deep drums and strings, neon = night drive, old = a pocket game's square waves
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
# ---- wood
W=Tr(98,16);CH=[(38,[62,65,69]),(45,[61,64,69]),(34,[62,65,70]),(41,[60,65,69]),(43,[62,67,70]),(38,[62,65,69]),(45,[61,64,69]),(45,[61,64,67])]*2
A=[(81,2),(0,1),(77,1),(74,2),(76,1),(77,1), (76,3),(73,1),(69,3),(0,1), (77,2),(0,1),(74,1),(70,2),(72,1),(74,1), (72,3),(69,1),(65,3),(0,1), (70,2),(74,2),(79,2),(77,1),(76,1), (77,3),(74,1),(69,3),(0,1), (76,2),(73,2),(76,2),(79,1),(77,1), (76,3),(0,1),(73,2),(76,2)]
Bm=[(74,1),(77,1),(81,3),(79,1),(77,2), (76,1),(79,1),(82,3),(81,1),(79,2), (77,2),(74,1),(77,1),(82,2),(81,2), (81,3),(77,1),(72,3),(0,1), (79,1),(82,1),(86,2),(82,1),(79,1),(77,2), (77,3),(76,1),(74,3),(0,1), (73,1),(76,1),(79,2),(76,1),(73,1),(69,2), (74,4),(0,4)]
mel(W,lambda m,d:kal(m,min(1.4,d+.5)),A+Bm,.5,.34)
for b in range(16):
    r,c=CH[b];t=b*4
    for p,m,d in((0,r,1.4),(1.5,r+7,.5),(2,r,1),(3,r+7,.9)):W.put(ub(m,d*W.B),t+p,.42)
    for i in range(8):W.put(mar(c[(i*2)%3]-(0 if i%4 else 0),.45),t+i*.5,.10 if i%2 else .15)
    for p in(0,2):W.put(kick(50,5,.25,16),t+p,.42)
    for p in(1,3):W.put(brush(),t+p,.16);W.put(tick(86),t+p,.13)
    for p in(1.5,2.75,3.5):W.put(tick(79 if p!=2.75 else 91),t+p,.10)
    for i in range(8):W.put(hat(.05,110),t+i*.5,.035)
# ---- crystal and ice
C=Tr(84,12);CH=[(40,[64,67,71,74]),(36,[64,67,71,72]),(43,[62,67,71,74]),(38,[62,66,69,74]),(45,[64,67,69,72]),(36,[64,67,71,76])]*2
H=[(83,4),(79,2),(78,2),(76,6),(0,2),(79,3),(78,1),(74,4),(78,4),(74,2),(69,2),(72,3),(74,1),(76,4),(79,6),(0,2), (83,4),(86,2),(83,2),(79,5),(78,1),(76,2),(74,4),(79,2),(83,2),(81,5),(78,1),(74,2),(76,4),(72,2),(69,2),(71,6),(0,2)]
mel(C,lambda m,d:bel(m,2.6),H,.5,.22)
for b in range(12):
    r,c=CH[b];t=b*4;C.put(pad(c,4.6*C.B),t-.3,.34);C.put(ub(r,2.6*C.B),t,.42);C.put(ub(r+7,1.2*C.B),t+2.5,.25)
    for i in range(16):
        m=c[[0,1,2,3,2,1,3,2][i%8]]+12;a=bel(m,.8);C.put(a,t+i*.25,.050 if i%4 else .075);C.put(a,t+i*.25+.75,.020)
    C.put(kick(44,4,.4,9),t,.45);C.put(kick(44,3,.3,12),t+2.5,.25);C.put(hat(.3,16,5000),t+2,.05)
    for i in range(4):C.put(tick(96+(i%2)*3),t+i+.5,.05)
# ---- stone, lava, marble
G=Tr(92,12);CH=[(38,[62,65,69]),(38,[62,65,69]),(34,[62,65,70]),(33,[61,64,69]),(31,[62,67,70]),(38,[62,65,69]),(39,[63,67,70]),(33,[61,64,69]),(38,[62,65,69]),(36,[60,64,67]),(34,[62,65,70]),(33,[61,64,69])]
H=[(62,3),(65,1),(69,4),(68,3),(65,1),(62,4),(65,2),(70,4),(69,2),(69,4),(64,2),(61,2),(67,3),(70,1),(74,4),(73,2),(74,2),(69,4),(70,2),(75,4),(74,2),(73,4),(69,4), (74,3),(72,1),(69,4),(72,3),(67,1),(64,4),(70,2),(65,2),(74,4),(73,6),(0,2)]
mel(G,lambda m,d:strg(m,d),H,.5,.20);mel(G,lambda m,d:strg(m-12,d),H,.5,.16)
for b in range(12):
    r,c=CH[b];t=b*4;G.put(pad([r+12]+c,4.4*G.B,120,900,.4),t-.15,.30)
    for i in range(8):G.put(strg(c[i%3]-12 if i%4 else r+12,.32*G.B),t+i*.5,.20 if i%4==0 else .12)
    G.put(tom(33),t,.62);G.put(tom(33),t+1.5,.42);G.put(tom(40),t+2,.45);G.put(tom(38),t+3,.35);G.put(tom(45),t+3.5,.30);G.put(sb(r,3.6*G.B,260),t,.30)
    for p in(1,3):G.put(snare(.3,500,4000,14),t+p,.16)
    for i in range(16):G.put(hat(.05,100,5000),t+i*.25,.030 if i%2 else .05)
    if b%4==3:
        for i in range(4):G.put(tom(48-i*3),t+3+i*.25,.35)
# ---- neon and gold
E=Tr(112,16);CH=[(33,[57,60,64,67]),(29,[57,60,65,69]),(36,[55,60,64,67]),(31,[55,59,62,67])]*2+[(38,[57,62,65,69]),(33,[57,60,64,69]),(29,[57,60,65,69]),(28,[56,59,64,68])]*2
H=[(76,3),(74,1),(72,2),(74,2),(69,6),(0,2),(72,3),(74,1),(76,2),(79,2),(74,6),(0,2),(76,3),(74,1),(72,2),(74,2),(81,5),(79,1),(77,2),(76,3),(74,1),(76,2),(72,2),(71,4),(74,4), (77,3),(76,1),(74,2),(77,2),(76,5),(72,1),(69,2),(72,3),(74,1),(77,2),(81,2),(80,6),(0,2),(77,3),(79,1),(81,2),(77,2),(76,5),(72,1),(69,2),(72,2),(77,2),(76,2),(74,2),(71,2),(68,2),(71,2),(76,2)]
mel(E,lambda m,d:lead(m,d*.95),H,.5,.15)
for b in range(16):
    r,c=CH[b];t=b*4;E.put(pad(c,4.2*E.B,300,2100,.12),t,.26)
    for i in range(8):E.put(sb(r+(12 if i%2 else 0),.46*E.B,850),t+i*.5,.26)
    for p in(0,1,2,3):E.put(kick(47,8,.3,12),t+p,.60)
    for p in(1,3):E.put(snare(.26,900,7500,17),t+p,.24)
    for i in range(16):E.put(hat(.05,90),t+i*.25,.07 if i%4==2 else .035)
    for i in range(16):E.put(sq(c[[0,2,1,3][i%4]]+12,.2*E.B,.25,9),t+i*.25,.045)
# ---- pocket game
O=Tr(138,16);CH=[43,43,39,38,43,46,38,43, 36,43,41,46,36,39,38,38]
H=[(67,2),(70,1),(74,1),(72,2),(70,1),(69,1),(67,3),(62,1),(67,4),(67,1),(70,1),(75,2),(74,1),(72,1),(70,2),(69,2),(66,1),(69,1),(74,4),(67,2),(70,1),(74,1),(79,2),(77,1),(75,1),(74,3),(70,1),(65,4),(69,1),(70,1),(72,2),(69,1),(66,1),(62,2),(67,6),(0,2),
   (75,2),(72,1),(75,1),(79,2),(75,2),(74,3),(70,1),(67,4),(72,2),(69,1),(72,1),(77,2),(72,2),(70,3),(74,1),(77,4),(75,1),(74,1),(72,2),(67,1),(72,1),(75,2),(74,1),(72,1),(70,2),(67,1),(70,1),(75,2),(74,2),(66,2),(69,2),(74,2),(78,2),(74,2),(69,1),(72,1),(66,2)]
mel(O,lambda m,d:sq(m+0,d*.92,.25,1.6),H,.5,.30)
p=0
for m,l in H:
    if m:O.put(sq(m-12,min(l*.5,.5)*O.B*.9,.5,6),p*.5+.25,.09)
    p+=l
for b in range(16):
    r=CH[b];t=b*4
    for i in range(8):O.put(tri(r+(12 if i%2 else 0),.45*O.B),t+i*.5,.42)
    for q in(0,2):O.put(noi(.05,60),t+q,.25)
    for q in(1,3):O.put(noi(.12,28),t+q,.28)
    for q in(.5,1.5,2.5,3.5,3.75):O.put(noi(.025,120),t+q,.14)
def room(x,l,g):n=int(l*SR);ir=flt(R.standard_normal(n),[250,5200],'bandpass')*np.exp(-np.arange(n)/SR*(5.5/l));ir/=np.sqrt((ir**2).sum());N=len(x);return x+S.fftconvolve(np.tile(x,2),ir)[N:2*N]*g
def fin(x,l,g=0,r=.7,lo=34):
    if g:x=room(x,r,g)
    N=len(x);x=flt(np.tile(x,2),lo,'high')[N:];x=x/np.sqrt((x**2).mean())*l;return np.tanh(x*1.2)/1.2
X={'wood':fin(W.o,.13,.14,.6),'crys':fin(C.o,.12,.30,1.8),'ston':fin(G.o,.14,.20,1.3),'neon':fin(E.o,.14,.13,.9),'old':fin(flt(O.o,6500,'low'),.10,0,0,90)}
T={}
for k,x in X.items():
    # own file for every tune: silence, a mark, the loop with a little of its end before and of its start after it
    h=[np.zeros(int(.05*SR)),np.ones(40)*.9,np.zeros(int(.12*SR))];p=sum(map(len,h))/SR+.05;T[k]=[round(p,4),round(len(x)/SR,4)];a=np.concatenate(h+[x[-int(.05*SR):],x,x[:int(.1*SR)]]);print(k,'peak %.2f'%abs(x).max())
    subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','1','-i','-','-c:a','libmp3lame','-b:a','72k',sys.argv[1]+'/m_'+k+'.mp3'],input=a.astype('<f4').tobytes())
print(json.dumps(T))
