# only the movements this game needs, cut from podium/p/moves.bin (CMU motion capture)
import gzip,json,struct,sys,numpy as np
sys.path.insert(0,'tool')
from heroes import Pk
b=gzip.open(sys.argv[1]).read();n=struct.unpack('<I',b[:4])[0];h=json.loads(b[4:4+n]);o=4+n;k=Pk();C={}
for c in ['walk','run','slip','dive']:
    q=np.frombuffer(b,'<i2',h['a'][c+'.q'][1],o+h['a'][c+'.q'][0]).reshape(-1,34*4);p=np.frombuffer(b,'<i2',h['a'][c+'.p'][1],o+h['a'][c+'.p'][0]).reshape(-1,3)
    k.add(c+'q',np.round(q/4).astype('i2'),1).add(c+'p',p,1);C[c]=dict(n=len(q),l=h['clips'][c]['l'],v=h['clips'][c]['v'])
print(C,k.save(sys.argv[2],dict(clips=C)))
