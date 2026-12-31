# sample page: zarb/index.html + the soft heroes. python3 build.py <out.html>
import sys
s=open('/home/user/games/zarb/index.html').read();j=open(__file__.replace('build.py','soft.js')).read()
def r(a,b):
    global s
    assert s.count(a)==1,(a[:50],s.count(a));s=s.replace(a,b)
r('class Person{constructor','class PersonA{constructor')
r('// ================= THE TABLE AND SIX PLACES AROUND IT',j+"\nconst Person=QS.has('old')?PersonA:Soft;\n// ================= THE TABLE AND SIX PLACES AROUND IT")
r('window.DBG={Person,','window.DBG={ENV:()=>ENVT,SOFT,SMX,Person,')
open(sys.argv[1],'w').write(s)
