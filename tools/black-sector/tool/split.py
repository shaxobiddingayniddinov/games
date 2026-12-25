# take one plant (one thing) out of a set, then make it light: python3 split.py <dir> <tool>
import sys,json,numpy as np
D=sys.argv[1]
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import connected_components
def clusters(V,gap):
    o=np.argsort(V[:,0]);x=V[o,0];c=np.concatenate([[0],np.cumsum(np.diff(x)>gap)]);r=np.empty(len(V),int);r[o]=c;return r
W={'palm':('plantB','big',1900,.05),'cal1':('cala','big',620,.05),'hyd1':('hydr',0,420,.05),'plantC':('plantA',0,1300,9),'palmS':('plantB','big',900,.05)}
jobs=[];buf=b''
for n,(s,k,nt,gap) in W.items():
    z=np.load(f'{D}/{s}.raw.npz');V,N,U,T=z['V'],z['N'],z['U'],z['T'];c=clusters(V,gap);m=c.max()+1
    print(n,s,[(i,(c==i).sum(),np.round(np.ptp(V[c==i],0),2)) for i in range(m)])
    q=max(range(m),key=lambda i:np.ptp(V[c==i][:,1])) if k=='big' else k;keep=c==q;T=T[keep[T].all(1)];u,inv=np.unique(T,return_inverse=True);V,N,U=V[u],N[u],U[u];T=inv.reshape(-1,3);V=V-[(V[:,0].min()+V[:,0].max())/2,V[:,1].min(),(V[:,2].min()+V[:,2].max())/2]
    np.savez(f'{D}/{n}.raw.npz',V=V,N=N,U=U,T=T,col=z['col'],rm=z['rm'],mask=z['mask']);b=[T.astype('u4'),V.astype('f4'),np.c_[N,U].astype('f4')];jobs.append(dict(name=n,nt=len(T),nv=len(V),na=5,want=nt,o=len(buf),mask=1));buf+=b''.join(x.tobytes() for x in b)
open(D+'/s.bin','wb').write(buf);json.dump(jobs,open(D+'/s.json','w'))
