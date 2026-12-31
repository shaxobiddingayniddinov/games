# what each raw sound looks like: length, peak place, loudness, brightness
import subprocess,numpy as np,glob,sys
for f in sorted(glob.glob('raw/*.mp3')):
    a=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-ac','1','-ar','32000','-f','f32le','-'],capture_output=True).stdout,'<f4')
    if len(a)<100:print(f,'EMPTY');continue
    m=abs(a).max();on=np.argmax(abs(a)>m*.12)/32000;e=np.sqrt(np.convolve(a*a,np.ones(640)/640,'same'));end=(len(e)-np.argmax(e[::-1]>e.max()*.04))/32000
    s=abs(np.fft.rfft(a));c=(s*np.arange(len(s))).sum()/s.sum()*16000/len(s);pk=[round(i*.05,2) for i in range(int(len(a)/1600)) if e[i*1600:(i+1)*1600].max()>e.max()*.5]
    print(f[4:-4],'len %.2f on %.2f end %.2f peak %.2f bright %d'%(len(a)/32000,on,end,m,c),'loud at',pk[:9])
