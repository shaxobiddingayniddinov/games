# weapons and small things in the hands. grip of the right hand = 0,0,0; z = forward, y = up. python3 tool/guns.py out
from heroes import *
from man import Kit
ZU=np.stack([[1,0,0],[0,1,0],[0,0,1]],1).astype(float)# out = z
def B(K,x,y,z,w,h,l,mat,r=.004,**k):# a box: middle, width, height, length
    K.box([x,y,z],np.stack([[1,0,0],[0,0,1],[0,1,0]],1).astype(float),w,l,h,mat,r=r,**k)
def rail(K,z0,z1,y,mat='rail',w=.021):K.loft([(z0,y-.004,y+.007,w),(z1,y-.004,y+.007,w)],mat,r=.002)
def grip(K,mat='gripm',l=.095,a=.30,w=.030,d=.044,z=0,y=.0):
    c=np.array([0,y,z]);ax=np.array([0,-math.cos(a),-math.sin(a)]);u=np.array([0,math.sin(a),-math.cos(a)])*-1;K.tube([c+ax*t*l for t in(-.02,0,.3,.7,.96,1.0)],[(w/2*q,d/2*p) for q,p in((.85,.95),(.9,1.),(.95,.92),(1,1.),(1.03,1.08),(.8,.9))],mat,9,caps=1)
def guard(K,z,y,l=.052,h=.030):K.tube([[0,y,z-l*.1],[0,y-h*.7,z+l*.05],[0,y-h,z+l*.35],[0,y-h*.95,z+l*.75],[0,y-h*.3,z+l],[0,y,z+l]],[(.0035,.0045)]*6,'dark',5);K.tube([[0,y,z+l*.42],[0,y-h*.45,z+l*.50],[0,y-h*.75,z+l*.42]],.0035,'steelm',5)
def dot(K,z,y,mat='acc'):# red dot sight
    B(K,0,y+.010,z,.030,.012,.058,'dark');K.loft([(z-.022,y+.014,y+.050,.036),(z+.024,y+.014,y+.050,.036)],'dark',r=.007,caps=(0,0));
    for d in(-.0215,.0235):K.grid([[[-.014,y+.018,z+d],[.014,y+.018,z+d]],[[-.014,y+.046,z+d],[.014,y+.046,z+d]]],'lensr',out=[0,y+.03,z])
    B(K,0,y+.053,z,.012,.006,.018,mat,r=.002)
def light(K,x,y,z):K.cyl([x,y,z],ZU,.0135,.062,'dark',9,'lamp',r2=.0165)
def rifle(K):
    K.part=0;K.loft([(-.10,.030,.082,.036),(-.06,.012,.088,.040),(.075,.010,.090,.042),(.13,.026,.090,.042)],'body',r=.006);K.loft([(.125,.030,.092,.046),(.135,.026,.094,.050),(.33,.032,.092,.048),(.345,.036,.088,.040)],'guard',r=.010);K.loft([(-.055,.020,.032,.046),(.05,.020,.032,.046)],'acc2',r=.003);rail(K,-.075,.335,.092);K.cyl([0,.062,.34],ZU,.0095,.115,'steelm',9);K.cyl([0,.062,.435],ZU,.0145,.066,'dark',9,'hole',bev=.2)
    for z in(.452,.470,.488):B(K,0,.062,z,.034,.008,.007,'steelm',r=.002)
    # stock
    K.loft([(-.09,.046,.072,.022),(-.20,.046,.072,.022)],'steelm',r=.007);K.loft([(-.19,.040,.092,.030),(-.205,.020,.094,.034),(-.285,-.022,.094,.036),(-.300,-.024,.092,.034)],'poly',r=.009);B(K,0,.035,-.304,.034,.118,.014,'rub',r=.005);K.loft([(-.275,.092,.101,.026),(-.20,.092,.101,.026)],'acc2',r=.004)
    grip(K);guard(K,.012,.012);B(K,.0225,.058,.010,.006,.018,.052,'steelm',r=.002);B(K,-.0225,.040,.045,.006,.012,.012,'steelm',r=.002);dot(K,.045,.098);K.tube([[0,.030,.255],[0,-.002,.262],[0,-.052,.250],[0,-.056,.250]],[(.013,.016),(.0135,.0165),(.012,.015),(.009,.012)],'gripm',8,caps=1);light(K,.034,.066,.275);B(K,-.030,.066,.295,.022,.018,.050,'dark');B(K,0,.106,.325,.010,.022,.010,'dark',r=.002)
    K.part=1;K.tube([[0,.022,.088],[0,-.03,.092],[0,-.085,.104],[0,-.135,.124],[0,-.142,.127]],[(.0125,.031),(.0125,.031),(.0125,.031),(.0135,.032),(.011,.028)],'magm',8,caps=1)
    K.part=2;B(K,.026,.072,-.03,.018,.010,.014,'steelm',r=.003)
def smg(K):
    K.part=0;K.loft([(-.085,.022,.072,.036),(-.06,.010,.078,.040),(.16,.012,.078,.040),(.17,.018,.074,.034)],'body',r=.009);rail(K,-.065,.165,.080);K.loft([(.165,.028,.074,.040),(.175,.024,.078,.046),(.315,.026,.076,.045),(.335,.034,.068,.030)],'guard',r=.014);K.cyl([0,.051,.33],ZU,.0105,.025,'steelm',9,'hole')
    K.loft([(-.09,.034,.062,.018),(-.19,.030,.058,.016)],'steelm',r=.005);K.loft([(-.09,.004,.012,.018),(-.19,-.028,-.018,.016)],'steelm',r=.003) if 0 else None;K.tube([[0,.05,-.185],[0,.030,-.215],[0,-.010,-.222],[0,-.045,-.215]],[(.012,.010),(.013,.012),(.013,.012),(.011,.010)],'rub',7,caps=1);K.loft([(-.055,.006,.018,.044),(.02,.006,.018,.044)],'acc2',r=.003)
    grip(K,l=.088);guard(K,.010,.010);dot(K,.02,.086);K.tube([[0,.028,.225],[0,-.004,.228],[0,-.044,.222],[0,-.048,.222]],[(.012,.017),(.013,.017),(.0125,.016),(.009,.012)],'gripm',8,caps=1);B(K,-.024,.052,.06,.008,.014,.030,'steelm',r=.002)
    K.part=1;K.tube([[0,.016,.092],[0,-.04,.092],[0,-.11,.096],[0,-.165,.102],[0,-.171,.102]],[(.0105,.017),(.0105,.017),(.0105,.017),(.0115,.018),(.009,.015)],'magm',8,caps=1)
    K.part=2;B(K,.024,.060,.115,.014,.010,.012,'steelm',r=.003)
def shot(K):
    K.part=0;K.loft([(-.075,.018,.074,.036),(-.05,.008,.082,.042),(.13,.010,.082,.042),(.145,.018,.078,.036)],'body',r=.009);K.cyl([0,.062,.14],ZU,.0138,.43,'steelm',10,'hole',bev=.12);K.cyl([0,.030,.14],ZU,.0128,.345,'dark',10,'steelm',bev=.4);K.loft([(.455,.022,.080,.036),(.480,.022,.080,.036)],'dark',r=.006);B(K,0,.081,.560,.006,.012,.010,'acc2',r=.002);rail(K,-.045,.125,.084);B(K,0,.100,-.030,.026,.018,.014,'dark');B(K,0,.076,.35,.020,.004,.40,'dark',r=.001)
    K.loft([(-.075,.022,.072,.030),(-.12,.014,.068,.032),(-.20,-.020,.062,.036),(-.305,-.058,.058,.040),(-.315,-.060,.056,.038)],'wood',r=.010);B(K,0,-.001,-.320,.038,.116,.018,'rub',r=.006);K.tube([[0,.020,-.012],[0,-.020,-.024],[0,-.066,-.050],[0,-.072,-.053]],[(.015,.022),(.0155,.021),(.016,.022),(.012,.017)],'wood',9,caps=1);guard(K,.012,.010);
    for i in range(5):K.cyl([.0265,.028,-.022+i*.026],np.stack([[1,0,0],[0,0,-1],[0,1,0]],1).astype(float),.0095,.050,'shell',7,'brass')
    B(K,.0235,.050,.030,.008,.024,.140,'dark',r=.002)
    K.part=2;K.loft([(.215,.008,.060,.042),(.225,.004,.062,.050),(.355,.004,.062,.050),(.365,.010,.060,.042)],'pump',r=.013)
    K.part=1;B(K,0,.030,.06,.006,.006,.010,'dark',r=.001)
def pist(K):
    K.part=0;K.loft([(-.040,.020,.040,.026),(.110,.020,.040,.027),(.135,.024,.040,.024)],'poly',r=.004);grip(K,l=.098,a=.22,w=.028,d=.046,y=.022,z=-.012);guard(K,.022,.022,.046,.028);light(K,0,.010,.070)
    K.part=2;K.loft([(-.055,.041,.070,.026),(-.048,.040,.074,.029),(.128,.040,.074,.029),(.136,.042,.070,.025)],'slide',r=.004);K.cyl([0,.058,.130],ZU,.0072,.014,'steelm',8,'hole');B(K,0,.077,-.042,.016,.007,.008,'dark',r=.001);B(K,0,.077,.120,.005,.007,.008,'acc2',r=.001)
    K.part=1;K.tube([[0,-.074,-.030],[0,-.086,-.033]],[(.0135,.023),(.0135,.024)],'magm',8,caps=1)
UPY=np.stack([[1,0,0],[0,0,-1],[0,1,0]],1).astype(float)
def nades(K,k):
    K.part=0
    if k=='flash':K.cyl([0,-.052,0],UPY,.024,.104,'flashm',12,'steelm',bev=.25)
    elif k=='smoke':K.cyl([0,-.058,0],UPY,.028,.112,'smokem',12,'steelm',bev=.25)
    elif k=='frag':K.tube([[0,y,0] for y in(-.044,-.038,-.02,.0,.02,.036,.042)],[.012,.024,.033,.036,.031,.020,.012],'fragm',12,caps=1)
    y=.050 if k!='frag' else .040;K.cyl([0,y,0],UPY,.011,.018,'steelm',8);K.tube([[0,y+.016,.004],[0,y+.016,.030],[0,y-.02,.040 if k!='frag' else .046],[0,y-.075,.036 if k!='frag' else .046]],[(.006,.0025)]*4,'steelm',5);K.tube([[.012+math.cos(a)*.012,y+.014+math.sin(a)*.012,0] for a in np.linspace(0,2*math.pi,10)],.0018,'acc2',4)
PAL=dict(body=('hard','#3a4047',{'wear':1.2,'g':.55}),guard=('hard','#454c54',{'vent':.034,'wear':1.2}),poly=('hard','#33393f',{'g':.35}),rail=('hard','#24282c',{'slot':.0105,'wear':.6}),dark=('hard','#22262a',{'wear':1.2}),steelm=('metal','#6a7178'),rub=('rubber','#1c1e21',{'grip':1}),gripm=('rubber','#24282c',{'grip':1}),acc2=('hard','#f0a41c'),acc=('hard','#d5392c'),magm=('hard','#4b5259',{'line':.35,'wear':1.4}),lensr=('glass','#c23a2c'),lamp=('hard','#f4f0dc',{'g':1}),hole=('rubber','#050505'),wood=('wood','#7a4526'),pump=('wood','#6b3b20'),shell=('hard','#a8322a',{'g':.6}),brass=('metal','#c0913f'),slide=('metal','#4a5158',{'g':.8}),flashm=('hard','#b9bfc2',{'band':('#3f78b5',.35,.62),'g':.6}),smokem=('hard','#77806f',{'band':('#e9e4d6',.55,.75)}),fragm=('hard','#4c5a3e',{'g':.35}))
old=paintm2
def pg(M,m,e):
    if M.pal[m][0]=='wood':
        P=e['P'];n=len(P);c=hx(M.pal[m][1]);q=fb(P*[60,60,5.],2.2,4,3);r=np.sin((q*7+P[:,1]*30)*6)*.5+.5;b=c*(.66+.5*q+.22*r)[:,None];h=np.zeros(n)
        if m=='pump':y=(P[:,2]/.0135)%1;k=(np.abs(y-.5)<.26)*(np.abs(P[:,2]-.29)<.055);b=b*(1-.45*k)[:,None];h=k*-.003
        return b,h,np.full(n,.55)
    return old(M,m,e)
if __name__=='__main__':
    out=sys.argv[1];L=[('rifle',rifle),('smg',smg),('shot',shot),('pist',pist)]+[(k,lambda K,k=k:nades(K,k)) for k in('flash','smoke','frag')];A=Kit();A.pal=PAL;A.look={};A.W=1.;A.seed=5;own=[]
    for i,(n,f) in enumerate(L):
        K=Kit();K.part=0;g0=K.grid
        def G(*a,**k):r=g0(*a,**k);K.C[-1]['part']=K.part;return r
        K.grid=G;f(K)
        for c in K.C:c['P']=c['P']+[i*3.,0,0];A.C.append(c);own.append((i,c['part']))
    o=joinall(A,512,gear=1100);own=np.array(own);im=bake(A,o,512,pg,81,1,'guns');ch=o['ch'];o['P']=o['P']-np.stack([own[ch,0]*3.,0*ch,0*ch],1);vi=own[ch,0];pa=own[ch,1];k=Pk();ml={};nv=ni=0;V=[];Nn=[];U=[];Pa=[];I=[]
    for i,(n,_) in enumerate(L):
        T=o['T'][vi[o['T'][:,0]]==i];u,inv=np.unique(T,return_inverse=True);ml[n]=[nv,len(u),ni,T.size];V.append(o['P'][u]);Nn.append(o['Nn'][u]);U.append(o['U'][u]);Pa.append(pa[u]);I.append(inv.reshape(-1));nv+=len(u);ni+=T.size;print(n,len(u),T.size//3)
    k.add('v',np.round(np.concatenate(V)*16000).astype('i2'),1).add('n',np.round(np.concatenate(Nn)*127).astype('i1')).add('u',np.round(np.concatenate(U).clip(0,1)*65535).astype('u2'),1).add('p',np.concatenate(Pa).astype('u1')).add('i',np.concatenate(I).astype('u2'),1);z=k.save(out+'/guns.bin',dict(ml=ml));Image.fromarray((np.clip(im,0,1)*255+.5).astype('u1')).save(out+'/guns.webp',quality=86,method=6,alpha_quality=70,exact=True);print('KB',z//1024,os.path.getsize(out+'/guns.webp')//1024,'texel/m',round(A.dens))
