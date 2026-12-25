import json,urllib.request,os,sys,concurrent.futures as cf
H={'User-Agent':'game-asset-fetch/1.0'};B=sys.argv[1]
def g(u):
    for k in range(4):
        try:return urllib.request.urlopen(urllib.request.Request(u,headers=H),timeout=90).read()
        except Exception as e:er=e
    print('fail',u,er);return b''
def one(n):
    if os.path.exists(f'{B}/{n}_d.jpg'):return
    j=json.loads(g('https://api.polyhaven.com/files/'+n))
    for k,s in(('Diffuse','d'),('Rough','r'),('AO','a')):
        if k in j:open(f'{B}/{n}_{s}.jpg','wb').write(g(j[k]['1k']['jpg']['url']))
with cf.ThreadPoolExecutor(10) as ex:list(ex.map(one,sys.argv[2:]))
