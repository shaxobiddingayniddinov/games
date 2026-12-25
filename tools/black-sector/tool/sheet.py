# pack light models into one file for the viewer: python3 sheet.py <dir> <names..>
import sys,json,numpy as np,base64,os
from PIL import Image
d=sys.argv[1];names=sys.argv[2:] or [f[:-8] for f in sorted(os.listdir(d)) if f.endswith('.raw.npz')]
o=[]
for n in names:
    z=np.load(f'{d}/{n}.raw.npz');T=np.fromfile(f'{d}/{n}.idx','<u4').reshape(-1,3) if os.path.exists(f'{d}/{n}.idx') else z['T'];u,inv=np.unique(T,return_inverse=True);V=z['V'][u];s=1
    Image.fromarray((np.clip(z['col'],0,1)*255).astype('u1')).save(f'{d}/{n}.png')
    o.append(dict(n=n,p=np.round(V,4).ravel().tolist(),nn=np.round(z['N'][u],3).ravel().tolist(),u=np.round(z['U'][u],5).ravel().tolist(),i=inv.ravel().tolist()))
json.dump(o,open(d+'/sheet.json','w'))
