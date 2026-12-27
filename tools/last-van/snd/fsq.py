import json,sys,subprocess,urllib.parse,concurrent.futures as cf
Q=json.load(open(sys.argv[1]));out=sys.argv[2]
def s(kv):
    k,(q,lo,hi)=kv
    u='https://freesound.org/apiv2/search/text/?'+urllib.parse.urlencode({'query':q,'filter':'license:"Creative Commons 0" duration:[%s TO %s]'%(lo,hi),'sort':'rating_desc' if hi>25 else 'score','fields':'id,name,username,duration,previews,license,avg_rating,num_downloads,tags','page_size':'14'})
    r=subprocess.run(['curl','-sS','-m','14','--retry','2','--retry-all-errors',u],capture_output=True,text=True);e=r.stderr;r=r.stdout or e
    try:return k,json.loads(r)['results']
    except Exception as e:return k,[{'id':0,'name':'ERR '+r[:120],'duration':0,'username':''}]
with cf.ThreadPoolExecutor(3) as ex:R=dict(ex.map(s,Q.items()))
json.dump(R,open(out,'w'))
for k,l in R.items():print(k,'|',' ; '.join('%d %s %.1fs %s'%(x['id'],x['name'][:38],x['duration'],x.get('num_downloads','')) for x in l[:9]))
