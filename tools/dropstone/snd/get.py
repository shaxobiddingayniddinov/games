import json,subprocess,concurrent.futures as cf
P={};[P.update({x['id']:x for l in json.load(open(f)).values() for x in l}) for f in('r1.json','r2.json')]
W=[218461,218460,692819,692828,742356,245919,447922,403644,403643,403645,164472,104012,
868467,868468,868466,842180,427389,262958,444135,221531,221530,883996,336425,614833,614835,745014,
414853,843524,843537,843533,843529,569500,569498,569508,691985,232137,389618,743262,700536,667284,743246,
177215,262635,422633,719973,583310,69925,69923,
565700,400115,547603,575581,682148,682151,489922,
539972,683179,378637,816051,653366,719865,326301,339069,435415,434431,446625,
345733,345732,261150,614014,614009,504070,504061,555420,555419,879272,576105,576107,758580]
def g(i):
    x=P.get(i)
    if not x:return i,'NONE','','',0,'none'
    r=subprocess.run(['curl','-sS','-m','25','--retry','2','-A','game-asset-fetch/1.0','-o','raw/%d.mp3'%i,x['previews']['preview-hq-mp3']],capture_output=True,text=True);return i,x['name'],x['username'],x['license'],round(x['duration'],1),r.stderr[:80]
with cf.ThreadPoolExecutor(6) as e:R=list(e.map(g,W))
json.dump(R,open('got.json','w'))
for r in R:print(*r) if r[5] or 'zero' not in r[3] else None
print(len(R))
