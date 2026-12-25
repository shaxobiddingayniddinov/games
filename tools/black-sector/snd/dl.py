import json,sys,subprocess,os,glob,concurrent.futures as cf
D=sys.argv[1];A={}
for f in glob.glob(D+'/[rs]*.json'):
    for k,l in json.load(open(f)).items():
        for s in l:A[s['id']]=s
W=json.load(open(sys.argv[2]))
def g(kv):
    k,i=kv;s=A.get(i);p=D+'/dl/%s.mp3'%k
    if not s:return k,'missing %d'%i
    if os.path.exists(p) and os.path.getsize(p)>900:return k,'200 have'
    r=subprocess.run(['curl','-sS','-m','40','-o',p,'-w','%{http_code} %{size_download}',s['previews']['preview-hq-mp3']],capture_output=True,text=True);return k,r.stdout+r.stderr[:80]
with cf.ThreadPoolExecutor(6) as ex:R=list(ex.map(g,W.items()))
print(sum(r[1].startswith('200') for r in R),'ok; bad:',[r for r in R if not r[1].startswith('200')])
json.dump({k:dict(id=i,name=A[i]['name'],by=A[i]['username'],d=A[i]['duration']) for k,i in W.items() if i in A},open(D+'/meta.json','w'))
