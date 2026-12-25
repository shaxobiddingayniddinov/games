# everything of the BANK map into small files for the page
import json,sys,gzip,struct,os,numpy as np
sys.path.insert(0,'tool')
import scene as SN
from PIL import Image
from scipy import ndimage as nd
O=sys.argv[1];os.makedirs(O,exist_ok=True);J=json.load(open('out/scene.json'));MD=SN.MD;W=np.load('out/walls.npz')
class Pk:
    def __init__(s):s.d=[];s.b=b''
    def add(s,n,a,delta=0):# numbers -> differences -> bytes sorted by place, packs well
        a=np.asarray(a);c=a.shape[1] if a.ndim>1 else 1;t=a.dtype.str[1:];x=a.reshape(-1,c)
        if delta:x=np.concatenate([x[:1],np.diff(x.astype('i8'),axis=0)]).astype(a.dtype)
        k=a.dtype.itemsize;by=np.frombuffer(x.T.copy().tobytes(),'u1').reshape(-1,k).T.copy().tobytes();s.d.append([n,t,c,len(x),len(s.b),delta]);s.b+=by;return s
    def save(s,p,js):j=dict(js);j['_']=s.d;t=json.dumps(j,separators=(',',':')).encode();z=gzip.compress(struct.pack('<I',len(t))+t+s.b,9);open(p,'wb').write(z);print(p,len(z)//1024,'KB from',len(s.b)//1024)
P=Pk();ml={};ov=oi=0;Vq=[];Nq=[];Uq=[];Iq=[];USE=J['use'];masks=set(J['mask'])
for n in USE:
    m=MD[n];x,y,s=J['RC'][n];V=np.round(m['V']*4000).astype('i2');Nn=np.round(m['N']/np.maximum(np.linalg.norm(m['N'],axis=1,keepdims=True),1e-6)*127).astype('i1');U=np.clip(m['U'],.5/s,1-.5/s)*s/2048+np.array([x,y])/2048;U=np.round(U*65535).astype('u2');ml[n]=[ov,len(V),oi,len(m['T'])*3,1 if n in masks else 0,round(float(m['V'].max(0)[1]),3)];Vq.append(V);Nq.append(Nn);Uq.append(U);Iq.append(m['T'].ravel().astype('u2'));ov+=len(V);oi+=len(m['T'])*3
assert max(np.abs(MD[n]['V']).max() for n in USE)<8.1
P.add('v',np.concatenate(Vq),1).add('n',np.concatenate(Nq)).add('u',np.concatenate(Uq),1).add('i',np.concatenate(Iq),1)
IN=[[USE.index(q[0])]+[round(float(z),4) for z in q[1:]] for q in J['I']]
P.add('wv',np.round(W['P']*1000).astype('i4'),1).add('wn',np.round(W['N']*127).astype('i1')).add('wu',np.round(W['U']*65535/8).astype('i4'),1).add('wi',W['T'].ravel().astype('i4'),1)
vl=np.load('out/vl.npy');vl=np.round(vl/4).astype('u1') # 64 steps are enough for a corner
P.add('l',vl,1);L=json.load(open('out/lamps.json'));M=json.load(open('out/map.json'))
P.save(O+'/bank.bin',dict(use=USE,ml=ml,inst=IN,lamps=[[round(z,3) for z in l] for l in L],w=M['w'],h=M['h'],props=len(M['props'])))
def web(p,o,**k):i=Image.open(p) if isinstance(p,str) else p;i.save(O+'/'+o,'WEBP',method=6,**k);print(o,os.path.getsize(O+'/'+o)//1024,'KB',i.size,i.mode)
web(Image.open('out/floor.png'),'bank_f.webp',quality=80);web(Image.open('out/gloss.png').convert('L').resize((896,640),Image.LANCZOS).convert('RGB'),'bank_g.webp',quality=70);web('out/walls.png','bank_w.webp',quality=84)
a=np.asarray(Image.open('out/atlas.png')).copy();bg=a[...,3]<128;ix=nd.distance_transform_edt(bg,return_distances=False,return_indices=True);a[bg,:3]=a[ix[0],ix[1]][bg][:,:3];web(Image.fromarray(a),'atlas.webp',quality=82,alpha_quality=80);web(Image.open('out/atlas_m.png').resize((1024,1024),Image.LANCZOS),'atlas_m.webp',quality=70)
web('out/lm_s.png','bank_ls.webp',quality=90);web('out/lm_l.png','bank_ll.webp',quality=90);web(Image.fromarray(np.concatenate([np.asarray(Image.open(f'out/av_{k}.png')) for k in 'sld'],0)),'bank_a.webp',lossless=True)
print('total',sum(os.path.getsize(O+'/'+f) for f in os.listdir(O))//1024,'KB')
