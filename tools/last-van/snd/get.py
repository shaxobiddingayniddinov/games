import json,subprocess,sys,concurrent.futures as cf
P={};[P.update({x['id']:x for l in json.load(open(f)).values() for x in l}) for f in('r1.json','r2.json')]
W=[637533,244926,412558,813328,270588,270589,784154,784157,551497,399011,667654,667655,577454,723568,66779,66778,66780,810043,159666,159662,159669,195955,867456,867464,825031,825039,234782,435415,434431,434430,696547,683417,696549,461944,615566,71778,384879,384875,384881,384886,421148,421152,421153,421140,419341,523230,395328,361823,508272,451695,481789,351370,842170,842171,350875,333405,859009,364637,675710,685231,879272,342534,828134]
def g(i):
    x=P[i];r=subprocess.run(['curl','-sS','-m','25','--retry','2','-A','game-asset-fetch/1.0','-o','raw/%d.mp3'%i,x['previews']['preview-hq-mp3']],capture_output=True,text=True);return i,x['name'],x['username'],x['license'],round(x['duration'],1),r.stderr[:80]
with cf.ThreadPoolExecutor(6) as e:R=list(e.map(g,W))
json.dump(R,open('got.json','w'))
for r in R:print(*r) if r[5] or 'zero' not in r[3] else None
print(len(R))
