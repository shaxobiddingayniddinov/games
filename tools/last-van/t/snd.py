# every name of a sound exists, every event has a sound
import re,json,glob
s=open('../src/72_sound.js').read();S=json.loads(re.search(r'const SPR=(\{.*?\});',s)[1]);B={re.sub(r'\d+$','',k) for k in S}|set(S)
print('missing',sorted({m for m in re.findall(r"\bsp\('([a-zA-Z0-9]+)'",s) if m not in B}))
F=set(re.findall(r'(?:^|[,{\n ])([a-z0-9]+)\([a-z0-9,]*\)\{',s[s.index('const SFX='):s.index('function sndEv')]))|set(re.findall(r"case'([a-z0-9]+)'",s))
E=set();[E.update(re.findall(r"say\('([a-z0-9]+)'",open(f).read())) for f in glob.glob('../src/4*.js')]
print('events without a sound',sorted(E-F))
