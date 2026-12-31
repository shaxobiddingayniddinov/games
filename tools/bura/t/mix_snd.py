# bura/sfx.mp3 = zarb/sfx.mp3 + goats; bura/amb.mp3 = five quiet loops. All CC0 (freesound.org). python3 -I mix_snd.py <dir with the downloads> <repo>
import subprocess,sys,json,numpy as np
from scipy import signal as S
SR=44100;D,R=sys.argv[1:3]
rd=lambda p:np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',p,'-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout,np.float32).astype(float)
def wr(a,p,q):subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','1','-i','-']+q+[p],input=a.astype(np.float32).tobytes(),check=True)
fl=lambda x,f,t:S.sosfilt(S.butter(2,f,t,fs=SR,output='sos'),x)
def trim(a,th=.06):
    m=abs(a).max();k=np.where(abs(a)>m*th)[0];return a[max(0,k[0]-200):k[-1]+400]
def lev(a,g):
    w=int(.06*SR);p=np.sqrt(np.convolve(a*a,np.ones(w)/w,'same').max());a=a*(.23/p)*g;return np.tanh(a*1.1)/np.tanh(1.1)
base=rd(R+'/zarb/sfx.mp3');at=len(base)/SR;out=[base];spr={}
for n,f in(('goat0','581240_2247456'),('goat1','683259_14040168'),('goat2','691476_14040168')):
    a=trim(fl(rd(f'{D}/{f}.mp3'),120,'high'))
    if n=='goat0': # two calls: only the first one
        e=np.convolve(abs(a),np.ones(4410)/4410,'same');q=np.where((e<e.max()*.05)&(np.arange(len(a))>.5*SR))[0]
        if len(q):a=a[:q[0]+2000]
    a=a[:int(1.6*SR)];k=int(.08*SR);a[-k:]*=np.linspace(1,0,k);a=lev(a,1);out+=[a,np.zeros(int(.05*SR))];spr[n]=[round(at,4),round(len(a)/SR,4)];at+=len(a)/SR+.05
wr(np.concatenate(out),R+'/bura/sfx.mp3',['-b:a','96k']);print(json.dumps(spr))
# loops: the end is mixed into the beginning, then a little more is added on both sides (mp3 moves the sound by some ms)
L=9.0;X=1.4;P=.3;o=[];t=0;am={}
def loop(f,st,lo,hi,g):
    a=fl(fl(rd(f'{D}/{f}.mp3'),hi,'low'),lo,'high');n=int(L*SR);x=int(X*SR);a=a[int(st*SR):int(st*SR)+n+x];r=np.sqrt(S.fftconvolve(a*a,np.ones(SR)/SR,'same')+1e-9);a=a/(r**.6*np.sqrt(np.mean(a*a))**.4) # even loudness
    w=np.linspace(0,1,x);y=a[:n].copy();y[:x]=a[:x]*np.sqrt(w)+a[n:n+x]*np.sqrt(1-w);y*=g*.11/np.sqrt(np.mean(y*y));return np.tanh(y*1.2)/1.2
S_={'train':[('525058_3562198',12,40,2600,1)],'porch':[('746365_11069322',4,200,9000,.55)],'barn':[('724213_1287465',20,150,7000,.7)],'boat':[('758858_2309965',30,60,4500,.8)],'hall':[('766655_3324065',20,120,2200,.7),('211192_770707',10,300,7000,.3)]}
for k,v in S_.items():
    y=sum(loop(*q) for q in v);p=int(P*SR);y=np.concatenate([y[-p:],y,y[:p]]);am[k]=round(t+P,3);t+=len(y)/SR;o.append(y);print(k,'peak',round(abs(y).max(),2))
wr(np.concatenate(o),R+'/bura/amb.mp3',['-b:a','64k','-ar','32000']);print(json.dumps(am))
