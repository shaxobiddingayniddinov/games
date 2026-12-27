import sys,json,subprocess,urllib.parse
def q(s,d):
    u='https://freesound.org/apiv2/search/text/?'+urllib.parse.urlencode({'query':s,'filter':'license:"Creative Commons 0" duration:[%s]'%d,'fields':'id,name,duration,previews,avg_rating,num_downloads,username','page_size':12,'sort':'downloads_desc'})
    r=subprocess.run(['curl','-s','-m','25','-A','game-asset-fetch/1.0',u],capture_output=True,text=True).stdout
    try:j=json.loads(r)
    except Exception:print('BAD',s,r[:200]);return
    print('##',s,j.get('count'))
    for x in j.get('results',[]):print(x['id'],round(x['duration'],1),x['num_downloads'],x['username'],'|',x['name'][:70])
for a in sys.argv[1:]:
    s,d=a.split('@');q(s,d)
