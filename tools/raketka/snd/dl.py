import sys,json,subprocess,time,os
from concurrent.futures import ThreadPoolExecutor
def cu(*a):return subprocess.run(['curl','-s','-A','game-asset-fetch/1.0',*a],capture_output=True,text=True).stdout
def g(i):
    if os.path.exists(f'raw/{i}.json'):j=json.load(open(f'raw/{i}.json'))
    else:
        for k in range(4):
            r=cu('-m','20',f'https://freesound.org/apiv2/sounds/{i}/?fields=id,name,username,license,duration,previews')
            try:j=json.loads(r);j['license'];break
            except Exception:time.sleep(1.5);j=None
        if not j:return (i,'FAILED',r[:100])
        json.dump(j,open(f'raw/{i}.json','w'))
    if 'publicdomain/zero' not in j['license']:return (i,'NOT CC0',j['license'])
    if not os.path.exists(f'raw/{i}.mp3'):cu('-m','50','-o',f'raw/{i}.mp3',j['previews']['preview-hq-mp3'])
    return (i,j['username'],j['name'],round(j['duration'],1),os.path.getsize(f'raw/{i}.mp3'))
with ThreadPoolExecutor(3) as e:
    for r in e.map(g,sys.argv[1:]):print(*r,sep=' | ')
