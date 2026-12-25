# Poly Haven furniture (CC0) -> light meshes and small painted pictures. python3 -I ph.py <models dir> <out dir> <tool dir>
import sys,os,json,struct,subprocess
sys.path.insert(0,sys.argv[3])
import numpy as np
from pic import *
SRC,OUT,TOOL=sys.argv[1:4];os.makedirs(OUT,exist_ok=True)
# name: (model, triangles, picture size, which part (x range) or None)
L={'desk':('metal_office_desk',700,256),'sofa':('sofa_02',700,256),'sofa3':('sofa_03',1100,256),'arm':('modern_arm_chair_01',800,256),'lounge':('mid_century_lounge_chair',900,256),'ctab':('modern_coffee_table_01',300,128),'cab':('drawer_cabinet',500,256),'lowcab':('modern_wooden_cabinet',500,256),'shelf':('steel_frame_shelves_01',500,128),'shelf2':('steel_frame_shelves_03',800,256),
'plantA':('potted_plant_02',2600,256),'plantB':('pachira_aquatica_01',3200,512),'cala':('calathea_orbifolia_01',1800,256),'pot4':('potted_plant_04',420,128),'carc':('covered_car',1800,256),'cart':('tool_cart',900,256),'chestS':('metal_tool_chest',400,128),'tbox':('metal_toolbox',300,128),'tyre':('old_tyre',400,128),'crateW':('wooden_crate_02',420,128),'cbox':('cardboard_box_01',160,128),'pcrate':('plastic_crate_02',500,128),
'barrier':('concrete_road_barrier_02',420,256),'binT':('metal_trash_can',900,256),'bag':('trashbag',420,128),'ac':('exterior_aircon_unit',900,256),'elbox':('utility_box_02',500,256),'pbox':('power_box_01',500,128),'cam':('security_camera_01',360,128),'till':('CashRegister_01',600,128),'laptop':('classic_laptop',360,128),'tv':('Television_01',360,128),'clock':('wall_clock',220,128),'fext':('korean_fire_extinguisher_01',420,128),'wet':('WetFloorSign_01',150,128),'manh':('water_manhole_cover',160,128),
'stove':('electric_stove',500,128),'micro':('vintage_microwave',360,128),'barch':('bar_chair_round_01',500,128),'dtable':('dining_table',420,256),'bust':('marble_bust_01',1000,128),'pic1':('hanging_picture_frame_01',60,128),'pic2':('hanging_picture_frame_02',60,128),'books':('book_encyclopedia_set_01',500,128),'lamp':('desk_lamp_arm_01',700,128),'med':('medical_box',240,128),'clip':('clipboard',120,128),'notes':('office_notepads',120,128),'stat':('stationery_supplies',240,128),'bench':('painted_wooden_bench',400,128),'vaseA':('ceramic_vase_01',260,64),'vaseB':('brass_vase_01',260,64),'gen':('portable_generator',900,256),'scart':('industrial_storage_cart',800,256),'mono':('plastic_monobloc_chair_01',500,128),'duct':('modular_airduct_circular_01',500,128),'schair':('SchoolChair_01',500,128),'hydr':('fire_hydrant',700,128),'bshelf':('wooden_bookshelf_worn',500,256)}
CT={5120:'i1',5121:'u1',5122:'<i2',5123:'<u2',5125:'<u4',5126:'<f4'};NC={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4,'MAT4':16}
def read(d,name):
    g=json.load(open(f'{d}/{name}.gltf'));B=[open(os.path.join(d,b['uri']),'rb').read() for b in g['buffers']]
    def acc(i):
        a=g['accessors'][i];v=g['bufferViews'][a['bufferView']];t=np.dtype(CT[a['componentType']]);n=NC[a['type']];o=v.get('byteOffset',0)+a.get('byteOffset',0);st=v.get('byteStride',0);b=B[v['buffer']]
        if st and st!=t.itemsize*n:return np.stack([np.frombuffer(b,t,n,o+k*st) for k in range(a['count'])]).astype(float if t.kind=='f' else int)
        return np.frombuffer(b,t,a['count']*n,o).reshape(a['count'],n).astype(np.float64 if t.kind=='f' else np.int64)
    out=[]
    def mat(n):
        if 'matrix' in n:return np.array(n['matrix']).reshape(4,4).T
        M=np.eye(4);x,y,z,w=n.get('rotation',[0,0,0,1]);R=np.array([[1-2*(y*y+z*z),2*(x*y-z*w),2*(x*z+y*w)],[2*(x*y+z*w),1-2*(x*x+z*z),2*(y*z-x*w)],[2*(x*z-y*w),2*(y*z+x*w),1-2*(x*x+y*y)]]);M[:3,:3]=R*np.array(n.get('scale',[1,1,1]));M[:3,3]=n.get('translation',[0,0,0]);return M
    def walk(i,M):
        n=g['nodes'][i];M=M@mat(n)
        if 'mesh' in n:
            for p in g['meshes'][n['mesh']]['primitives']:
                A=p['attributes'];V=acc(A['POSITION'])@M[:3,:3].T+M[:3,3];N=acc(A['NORMAL'])@np.linalg.inv(M[:3,:3]);N/=np.linalg.norm(N,axis=1,keepdims=True)+1e-9;U=acc(A['TEXCOORD_0']) if 'TEXCOORD_0' in A else np.zeros((len(V),2));out.append((V,N,U,acc(p['indices']).reshape(-1,3),p.get('material',0),n.get('name','')))
        for c in n.get('children',[]):walk(c,M)
    for r in g['scenes'][g.get('scene',0)]['nodes']:walk(r,np.eye(4))
    return g,out
def tex(g,d,m,sz):
    pb=m.get('pbrMetallicRoughness',{});f=np.array(pb.get('baseColorFactor',[1,1,1,1]),np.float32)
    def im(t):return os.path.join(d,g['images'][g['textures'][t['index']]['source']]['uri'])
    c=load(im(pb['baseColorTexture']),sz,'RGBA') if 'baseColorTexture' in pb else np.ones((sz,sz,4),np.float32);c=c*f
    if 'metallicRoughnessTexture' in pb:r=load(im(pb['metallicRoughnessTexture']),sz)
    else:r=np.stack([np.ones((sz,sz)),np.full((sz,sz),pb.get('roughnessFactor',.8)),np.full((sz,sz),pb.get('metallicFactor',0))],-1).astype(np.float32)
    return c,r
jobs=[];buf=b'';info={}
sel=sys.argv[4:] or list(L)
for n in sel:
    mod,nt,sz=L[n];d=f'{SRC}/{mod}';g,P=read(d,mod);ms=g['materials'];P=[p for p in P if not(ms[p[4]].get('alphaMode')=='BLEND' and ('glass' in ms[p[4]]['name'].lower() or '_gl' in ms[p[4]]['name'] or 'sticker' in ms[p[4]]['name'].lower()))]
    used=sorted({p[4] for p in P});k=len(used);V=[];N=[];U=[];T=[];o=0
    col=np.zeros((sz,sz,4),np.float32);rm=np.zeros((sz,sz,3),np.float32);cells={}
    if k==1:c,r=tex(g,d,ms[used[0]],sz*2);cells[used[0]]=(0,0,1,1);col=np.asarray(Image.fromarray((np.clip(paint(c,3),0,1)*255).astype('u1')).resize((sz,sz),Image.LANCZOS),np.float32)/255;rm=np.asarray(Image.fromarray((np.clip(r,0,1)*255).astype('u1')).resize((sz,sz),Image.LANCZOS),np.float32)/255
    else:
        # two pictures: side by side, the bigger surface gets more
        ar=[sum(np.linalg.norm(np.cross(p[0][p[3][:,1]]-p[0][p[3][:,0]],p[0][p[3][:,2]]-p[0][p[3][:,0]]),axis=1).sum() for p in P if p[4]==u) for u in used]
        od=np.argsort(ar)[::-1];h=sz//2;spots=[(0,0,h,sz),(h,0,h,h),(h,h,h,h)] if k>1 else [];spots=spots[:3]
        for q,z in zip(od,spots):
            c,r=tex(g,d,ms[used[q]],sz);x,y,w,hh=z;im=lambda a:np.asarray(Image.fromarray((np.clip(a,0,1)*255).astype('u1')).resize((w,hh),Image.LANCZOS),np.float32)/255
            col[y:y+hh,x:x+w]=im(paint(c,2));rm[y:y+hh,x:x+w]=im(r);cells[used[q]]=(x/sz,y/sz,w/sz,hh/sz)
    for v,nn,u,t,m,_ in P:
        if m not in cells:continue
        x,y,w,h_=cells[m];uu=u-np.floor(u) if (u.max()>1.01 or u.min()<-.01) else u;e=1.5/sz;uu=np.clip(uu,e/w,1-e/w)*[w,h_]+[x,y];V.append(v);N.append(nn);U.append(uu);T.append(t+o);o+=len(v)
    V=np.concatenate(V);N=np.concatenate(N);U=np.concatenate(U);T=np.concatenate(T)
    K=np.c_[np.round(V*20000),np.round(N*40),np.round(U*4096)].astype(np.int64);_,ix,inv=np.unique(K,axis=0,return_index=True,return_inverse=True);T=inv.ravel()[T];V,N,U=V[ix],N[ix],U[ix];T=T[(T[:,0]!=T[:,1])&(T[:,1]!=T[:,2])&(T[:,0]!=T[:,2])]
    ms_=any(ms[u].get('alphaMode') in('MASK','BLEND') for u in cells);np.savez(f'{OUT}/{n}.raw.npz',V=V,N=N,U=U,T=T,col=col,rm=rm,mask=ms_);print(n,mod,len(T),'size',np.round(V.min(0),2),np.round(V.max(0),2),'mask' if ms_ else '',flush=True)
    at=np.c_[N,U].astype('f4');b=[T.astype('u4'),V.astype('f4'),at];jobs.append(dict(name=n,nt=len(T),nv=len(V),na=5,want=nt,o=len(buf),mask=int(ms_)));buf+=b''.join(x.tobytes() for x in b)
open(OUT+'/s.bin','wb').write(buf);json.dump(jobs,open(OUT+'/s.json','w'))
