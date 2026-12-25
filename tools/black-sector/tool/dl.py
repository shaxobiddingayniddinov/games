import json,urllib.request,os,sys,glob,concurrent.futures as cf
H={'User-Agent':'game-asset-fetch/1.0'};B=sys.argv[1]
def get(u,p):
    if os.path.exists(p) and os.path.getsize(p)>0:return
    os.makedirs(os.path.dirname(p),exist_ok=True)
    for k in range(4):
        try:
            d=urllib.request.urlopen(urllib.request.Request(u,headers=H),timeout=90).read();open(p,'wb').write(d);return
        except Exception as e:err=e
    print('fail',u,err)
J=[]
for f in glob.glob(B+'/f_*.json'):
    w=os.path.basename(f)[2:-5];g=json.load(open(f))['gltf']['1k']['gltf'];J.append((g['url'],f'{B}/m/{w}/{w}.gltf'))
    for k,x in g['include'].items():
        assert '..' not in k;J.append((x['url'],f'{B}/m/{w}/{k}'))
with cf.ThreadPoolExecutor(12) as ex:list(ex.map(lambda a:get(*a),J))
print(len(J),'files')
