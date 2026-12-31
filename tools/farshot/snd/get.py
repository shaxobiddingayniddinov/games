import json,subprocess,concurrent.futures as cf
W=[384915,384916,384918,384914,490556,161098,181679,59995,507466,163453,384906,395359,403643,403644,403645,435149,431174,435415,434431,569500,569498,569508,336425,221531,683179,683180,880760,
264047,369428,95269,348112,398755,250106,458398,415125,82119,452554,421929,536736,442538,177045,676987,676988,337837,337868,337871,337845,321490,470163,451126,394180,394181,274498,857809,855957,421128,421129,421130,421135,
204912,429083,411756,276600,564230,321810,353923,393402,539972,447922,218460,245919,414853,879272,576105,576107,682148,682151,843524,843533,719865,653366]
OLD={r[0]:r for r in json.load(open('got.json')) if r[1]!='NONE'}
def g(i):
    if i in OLD:return OLD[i]
    r=subprocess.run(['curl','-sS','-m','20','--retry','2','-A','game-asset-fetch/1.0',f'https://freesound.org/apiv2/sounds/{i}/?fields=id,name,username,license,duration,previews'],capture_output=True,text=True).stdout
    try:x=json.loads(r);u=x['previews']['preview-hq-mp3']
    except Exception:return i,'NONE','','',0,r[:80]
    e=subprocess.run(['curl','-sS','-m','25','--retry','2','-A','game-asset-fetch/1.0','-o','raw/%d.mp3'%i,u],capture_output=True,text=True).stderr
    return i,x['name'],x['username'],x['license'],round(x['duration'],1),e[:80]
with cf.ThreadPoolExecutor(6) as e:R=list(e.map(g,W))
json.dump(R,open('got.json','w'))
for r in R:
    if r[5] or 'zero' not in r[3]:print(*r)
print(len(R))
