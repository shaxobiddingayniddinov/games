import sys,subprocess,numpy as np
SR=44100
def ld(i):
    r=subprocess.run(['ffmpeg','-v','error','-i',f'raw/{i}.mp3','-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout
    return np.frombuffer(r,'f4').copy()
def on(x,gap=.09):
    h=64;n=len(x)//h;e=np.sqrt((x[:n*h].reshape(n,h)**2).mean(1)+1e-12)
    out=[];last=-9
    for k in range(6,n-4):
        a=e[k:k+3].max();b=np.median(e[max(0,k-30):k-1])+1e-5
        if a>b*5 and a>.02 and k*h/SR-last>gap:
            t=k*h/SR;s=x[k*h:k*h+int(.05*SR)];
            if len(s)<500:continue
            S=abs(np.fft.rfft(s*np.hanning(len(s))));f=np.fft.rfftfreq(len(s),1/SR);c=(S*f).sum()/S.sum();pk=f[S.argmax()]
            l=x[k*h:k*h+int(.4*SR)];E=np.cumsum(l**2);d=np.searchsorted(E,E[-1]*.9)/SR
            out.append((round(t,3),round(float(abs(s).max()),2),int(c),int(pk),round(d,3),round(float(b),4)));last=t
    return out
if __name__=='__main__':
    for i in sys.argv[1:]:
        x=ld(i);o=on(x);print('##',i,round(len(x)/SR,2),'peak',round(float(abs(x).max()),2),'n',len(o))
        for q in o[:18]:print('  ',*q)
