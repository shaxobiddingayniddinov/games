# LAST VAN music: our own tune. two layers of the same length: ride (dutar, bass, doira) and storm (big drums, strings)
import numpy as np,sys
from scipy import signal as S
SR=32000;BPM=108;B=60/BPM;E=B/2;BARS=16;N=int(BARS*4*B*SR);R=np.random.default_rng(3)
def flt(x,f,t,o=2):return S.sosfilt(S.butter(o,f,t,fs=SR,output='sos'),x)
def put(o,a,t,g=1):
    i=int(t*SR);n=len(a);k=np.arange(i,i+n)%N;np.add.at(o,k,a*g)
def ks(m,d=1.1,br=.55,dec=.996,seed=0):
    f=440*2**((m-69)/12);p=SR/f;L=int(p);r=np.random.default_rng(int(m*10)+seed);n=int(d*SR);x=np.zeros(n);x[:L]=r.uniform(-1,1,L);x[:L]=np.convolve(x[:L],np.ones(3)/3,'same')-np.roll(x[:L],int(L*.18))*.6
    fr=p-L;b=[1];a=np.zeros(L+3);a[0]=1;g=dec;c0=(1-fr)*(br);c1=(1-br)*(1-fr)+fr*br;c2=fr*(1-br);a[L]=-g*c0;a[L+1]=-g*c1;a[L+2]=-g*c2
    y=S.lfilter(b,a,x);y*=np.minimum(1,np.arange(n)/(SR*.0015));y[-int(.05*SR):]*=np.linspace(1,0,int(.05*SR));return y/np.abs(y).max()
def dut(m,d=1.,v=1):
    y=ks(m,d,.62,.995)+.7*ks(m+.06,d,.6,.995,7);t=np.arange(len(y))/SR;click=flt(R.standard_normal(len(y))*np.exp(-t*260),[1200,5000],'bandpass')*.5;y=flt(y+click,140,'high');y+=.5*flt(y,[600,1300],'bandpass')+.25*flt(y,[2200,3800],'bandpass');return y*v
def dum(v=1):t=np.arange(int(.5*SR))/SR;return(np.sin(2*np.pi*(72*t+9*(1-np.exp(-t*30))))*np.exp(-t*9)*1.2+flt(R.standard_normal(len(t)),700,'low')*np.exp(-t*60)*1.2)*v
def tek(v=1,f=1):t=np.arange(int(.16*SR))/SR;return(flt(R.standard_normal(len(t)),[900*f,4200*f],'bandpass')*np.exp(-t*48)*1.7+np.sin(2*np.pi*410*f*t)*np.exp(-t*55)*.6)*v
def jin(v=1):t=np.arange(int(.12*SR))/SR;return flt(R.standard_normal(len(t)),6500,'high')*np.exp(-t*38)*v
def bass(m,d,v=1):f=440*2**((m-69)/12);t=np.arange(int(d*SR))/SR;y=(np.sin(2*np.pi*f*t)+.45*np.sin(4*np.pi*f*t)*np.exp(-t*5)+.2*np.sin(6*np.pi*f*t)*np.exp(-t*9))*np.exp(-t*2.6)*np.minimum(1,t*220);n=int(.03*SR);y[-n:]*=np.linspace(1,0,n);return y*v
def reed(m,d,v=1,m0=None):
    n=int(d*SR);t=np.arange(n)/SR;gl=np.minimum(1,t/.07);mm=(m0+(m-m0)*gl) if m0 else np.full(n,float(m));vib=.16*np.sin(2*np.pi*5.4*t)*np.minimum(1,t/.35);f=440*2**((mm+vib-69)/12);p=2*np.pi*np.cumsum(f)/SR;y=sum(a*np.sin(p*k) for k,a in((1,1),(2,.35),(3,.42),(4,.14),(5,.16),(7,.06)));y=flt(y,2600,'low')+.05*flt(R.standard_normal(n),[1500,4000],'bandpass')*np.minimum(1,t/.05);e=np.minimum(1,t/.05)*np.minimum(1,(d-t)/.09);return y*e*v*.5
def strg(m,d,v=1):
    n=int(d*SR);t=np.arange(n)/SR;y=0
    for dt in(-.07,0,.08):f=440*2**((m+dt-69)/12);y=y+S.sawtooth(2*np.pi*f*t+dt*50)
    y=flt(y,1500,'low');return y*np.minimum(1,t/.02)*np.minimum(1,(d-t)/.03)*v*.33
A=[[62,66,67,69,67,66,63,62],[62,66,67,70,69,67,66,67],[69,69,70,69,67,66,67,66],[63,66,63,62,62,0,57,0]]
A2=[[62,66,67,69,67,66,63,62],[62,66,67,70,72,70,69,67],[69,70,69,67,66,67,66,63],[62,63,66,63,62,0,62,0]]
C=[[74,0,72,70,69,0,70,72],[70,69,67,69,70,0,69,67],[67,0,66,63,66,67,69,67],[66,63,62,63,62,0,62,0]]
C2=[[74,0,75,74,72,70,69,70],[72,70,69,67,70,69,67,66],[67,69,67,66,63,66,63,62],[62,0,62,0,62,0,0,0]]
BA=[38,38,43,38, 38,38,43,38, 43,43,39,38, 43,43,39,38]
ride=np.zeros(N);storm=np.zeros(N);mel=A+A2+C+C2
for b in range(BARS):
    t0=b*4*B;r=BA[b]
    for i,m in enumerate(mel[b]):
        if m:put(ride,dut(m,.95 if i%2==0 else .7,(.62 if i%2 else .85)*(1.1 if i==0 else 1)),t0+i*E+(0.006 if i%2 else 0),.30)
    for i in(1,3,4,6,7):                                   # strum between the notes
        for j,q in enumerate((r+12,r+19,r+24)):put(ride,dut(q,.45,.5),t0+i*E+j*.012,.10)
    for i,k in((0,0),(3,0),(4,7),(6,0),(7,-5 if r>40 else 7)):put(ride,bass(r+k,E*1.7,1 if i==0 else .75),t0+i*E,.36)
    for i,v in((0,1),(3,.75),(4,.95)):put(ride,dum(v),t0+i*E,.42)
    for i,v in((1,.6),(2,.95),(5,.6),(6,1),(7,.5)):put(ride,tek(v),t0+i*E,.17)
    if b%4==3:
        for i in range(4):put(ride,tek(.5+.12*i,1.1),t0+6*E+i*E/2,.15)
    for i in range(8):put(ride,jin(.8 if i%2 else .35),t0+i*E,.10)
    if b>=8:
        L=mel[b];i=0;pm=None
        while i<8:
            if L[i] and i%2==0:
                j=i+2 if i+1<8 else 8;put(ride,reed(L[i],min(8-i,2)*E*1.02,1,pm),t0+i*E,.13);pm=L[i]
            i+=1
    # the storm: big drums on every beat, strings that hurry
    for i in range(16):
        q=t0+i*E/2;put(storm,strg((r+12) if i%4 else (r+24),E/2*.86,1 if i%4==0 else .62),q,.24);put(storm,jin(.9 if i%4==2 else .4),q,.11)
    for i,v in((0,1.2),(2,.8),(3,1),(4,1.2),(6,.9),(7,1)):put(storm,dum(v),t0+i*E,.50);
    for i in range(8):put(storm,tek(.9 if i%2 else .5,.62),t0+i*E,.22)
    top=[74,74,75,74,74,77,75,74,79,79,75,74,79,77,75,74][b];put(storm,strg(top,4*B*.98,1),t0,.07);put(storm,strg(top-12,4*B*.98,1),t0,.08)
def room(x):
    n=int(.9*SR);ir=flt(R.standard_normal(n),[250,4200],'bandpass')*np.exp(-np.arange(n)/SR*6);ir/=np.sqrt((ir**2).sum());w=S.fftconvolve(np.tile(x,2),ir)[N:2*N];return x+w*.16
def fin(x):x=room(x);x=flt(np.tile(x,2),38,'high')[N:];x=x/np.sqrt((x**2).mean())*.12;return np.tanh(x*1.25)/1.25
ride=fin(ride);storm=fin(storm);np.save('ride.npy',ride);np.save('storm.npy',storm);print(N/SR,np.abs(ride).max(),np.abs(storm).max())
