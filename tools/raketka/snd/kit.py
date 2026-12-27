import numpy as np,subprocess,json,sys
sys.path.insert(0,'/tmp/claude-0/s/174674653635/scratchpad/rk/snd')
from on import ld,SR
from scipy.signal import butter,sosfilt
def cut(i,t,l,pre=.004,fo=.05,g=.9,hp=0,lp=0,r=1.0):
    x=ld(i);a=max(0,int((t-pre)*SR));s=x[a:a+int(l*SR)].copy()
    if r!=1:s=np.interp(np.arange(0,len(s)-1,r),np.arange(len(s)),s).astype('f4')
    if hp:s=sosfilt(butter(2,hp,'hp',fs=SR,output='sos'),s)
    if lp:s=sosfilt(butter(2,lp,'lp',fs=SR,output='sos'),s)
    n=int(.0015*SR);s[:n]*=np.linspace(0,1,n);m=min(len(s),int(fo*SR));s[-m:]*=np.linspace(1,0,m)**1.5
    return (s/abs(s).max()*g).astype('f4')
def loop(i,t,l,x=1.2,g=.5):
    q=ld(i);a=int(t*SR);n=int(l*SR);m=int(x*SR);s=q[a:a+n+m].copy();k=np.linspace(0,1,m);s[:m]=s[:m]*np.sqrt(k)+s[n:n+m]*np.sqrt(1-k);s=s[:n];return s/abs(s).max()*g
K={
'tp1':cut(269718,.083,.12,hp=300),'tp2':cut(610681,1.724,.13,hp=400),'tp3':cut(610681,4.377,.13,hp=400),'tp4':cut(414458,2.165,.12,hp=500),
'tb1':cut(628637,1.344,.12,hp=400),'tb2':cut(628637,3.499,.12,hp=400),'tb3':cut(628637,5.551,.12,hp=400),'tb4':cut(628637,8.175,.12,hp=400),
'nh1':cut(338122,4.049,.32,g=.95),'nh2':cut(338122,7.851,.30,g=.95),'nh3':cut(338122,11.735,.32,g=.95),'ns1':cut(662256,.097,.22),'ns2':cut(662256,.766,.22),'ns3':cut(662263,2.782,.22),'nx':cut(412863,.0,.7,pre=0,fo=.3,g=.98),
'nb1':cut(788265,2.007,.20,lp=2600),'nb2':cut(788265,3.527,.20,lp=2600),'nb3':cut(788265,.656,.20,lp=2600),'nn':cut(788265,.193,.24,lp=3500),
'bh1':cut(418533,.72,.16),'bh2':cut(497962,1.068,.18),'bh3':cut(497962,5.477,.16),'bh4':cut(497962,7.718,.16),'bx':cut(324244,.118,.40,fo=.2,g=.98),'bs':cut(379325,3.334,.12),
'sw1':cut(651857,1.81-.06,.30,fo=.12),'sw2':cut(651857,4.756-.06,.30,fo=.12),'sw3':cut(651857,11.935-.06,.30,fo=.12),
'sq1':cut(88502,2.09,.14),'sq2':cut(88502,4.641,.14),'sq3':cut(88502,6.975,.16),'sq4':cut(71224,8.609,.10),'sq5':cut(88502,3.408,.14),
'chr':cut(182571,.15,4.6,fo=1.8,g=.8),'ch2':cut(333405,.05,4.6,fo=1.6,g=.8),'apl':cut(462362,.05,4.2,fo=1.4,g=.7),'ohh':cut(619007,.2,3.0,fo=1.2,g=.8),'gsp':cut(264376,.3,2.2,fo=.9,g=.8),'ooh':cut(870652,.1,2.6,fo=1.0,g=.8),
'ck':cut(878237,.0,.19,pre=0),'hv':cut(878240,0,.26,pre=0),'bed':loop(360703,8,9.0)}
out=[];T={};p=.05
for k,s in K.items():
    T[k]=[round(p,3),round(len(s)/SR,3)];out.append((p,s));p+=len(s)/SR+.06
X=np.zeros(int((p+.2)*SR),'f4')
for q,s in out:a=int(round(q*SR));X[a:a+len(s)]+=s
X.astype('<f4').tofile('w/k.f32');subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','1','-i','w/k.f32','-c:a','libmp3lame','-b:a','96k','w/sfx.mp3'])
print(json.dumps(T).replace('"','').replace(' ',''),round(p,1))
