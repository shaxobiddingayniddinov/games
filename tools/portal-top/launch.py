import re,html,glob,json,statistics as st
def num(s):
    m=re.match(r'([\d.]+)([KMB]?)',s);return float(m.group(1))*{'':1,'K':1e3,'M':1e6,'B':1e9}[m.group(2)]
def cards(p):
    out=[]
    for k in range(1,17):
        try:t=open(f'n/{p}_{k}.html',encoding='utf8').read()
        except:break
        for m in re.finditer(r'<a href="/games/([a-z0-9-]+)" class="group block.*?</a>',t,re.S):
            b=m.group(0);n=html.unescape(re.search(r'<h3[^>]*>(.*?)</h3>',b,re.S).group(1));d=re.search(r'<p class="mt-1[^>]*>(.*?)</p>',b,re.S);d=html.unescape(d.group(1)) if d else ''
            sp=[html.unescape(x) for x in re.findall(r'<span[^>]*>([^<]+)</span>',b)];pl=next((x for x in sp if 'plays' in x or 'votes' in x),'');po=next((x for x in sp if 'positive' in x),'')
            out.append((m.group(1),n,d,num(pl) if pl else 0,'plays' if 'plays' in pl else 'votes',po,sp[0] if sp else ''))
    s=set();o=[]
    for c in out:
        if c[0] not in s:s.add(c[0]);o.append(c)
    return o
if __name__=='__main__':
    for p in('crazygames','poki'):
        C=cards(p);print('=====',p,len(C));only=[c for c in C if c[6].strip().lower().startswith(p[:4]) and ',' not in c[6]]
        v=sorted([c[3] for c in only],reverse=True);print('only here',len(only),'median',st.median(v),'top10%',v[len(v)//10],'over100K',sum(x>=1e5 for x in v),'over 1M',sum(x>=1e6 for x in v))
        for c in sorted(only,key=lambda c:-c[3])[:46]:print(f"{int(c[3]):>9} {c[4][0]} {c[5][:3]} {c[1]} :: {c[2][:150]}")
