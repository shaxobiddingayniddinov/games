# the ten people. python3 tool/heroes.py <N picture> <out> [ids...]
from squad import *
AM='#f0a41c';RE='#d5392c'
def base(**k):
    p=dict(rail=('hard','#23272c'),strapd=('strap','#1f2226'),strapv=('nylon','#3b4148',{'molle':0}),pouch=('nylon','#3f4643',{'molle':0}),flap=('nylon','#4a524e',{'molle':0}),vest=('nylon','#3c434a'),belt=('strap','#2b2f33'),mag=('hard','#1d2023',{'line':.3}),metal=('metal','#6d757c'),rubber=('rubber','#1b1d20',{'grip':0}),hard2=('hard','#262a2f'),lens=('glass','#5fb7e8'),acc=('hard',AM),can=('hard','#4d5a46',{'band':('#c9c4b0',.62,.72)}),kneec=('hard','#2a2f35'),knee=('hard','#363c43'),brass=('metal','#b98a3e'),shell=('hard','#9c2f28',{'band':('#c79a48',0,.3)}),leather=('leather','#4a3324'),strap=('strap','#22262b'),cable=('rubber','#c9781a'),helm=('hard','#3b444d'),shp=('hard','#39414a'),packm=('nylon','#3a4047'),roll=('roll','#58604f'),sigp=('patch','x'),sigb=('patch','x'),tank=('metal','#59636b',{'g':.6}),hose=('rubber','#2a2d30'),screen=('glass','#3bd2a0'),handle=('leather','#8a5a2c'),hammer=('metal','#565d64'),gmask=('rubber','#2c3033'),filter=('hard','#7d837f'),visor=('glass','#e08a2a'),brim=('cloth','#2b3037'),hoodm=('cloth','#33302f'),scarf=('cloth','#8a7a58',{'fr':22}),mask=('hard','#d9d3c6',{'g':.35}))
    p.update(k);return p
def cut_hair(M,keep=None):
    H=M.parts['hair']
    if keep==0:M.parts['hair']=None;return
    if keep is None:return
    v=keep(H['P']);bad=v[H['I']].any(1);H['I']=H['I'][~bad];bad=v[H['L']].any(1);H['L']=H['L'][~bad]
def under(M,m=.004):# only the hair below the rim of the cap
    def f(P):a=np.degrees(np.abs(np.arctan2(P[:,0],P[:,2]-M.hc[2])));r=np.array([M.rim(x) for x in a]);return P[:,1]>r+m
    return f
def brows(M,P):return (P[:,2]>M.eye[2]-.03)&(np.abs(P[:,1]-M.eye[1])<.035)
def shell_hair(M,off=.012,mat='hairb',nv=9,rim=None,sm=1.6,top=.012,back=.008,**k):# short full hair as one form
    W=M.W;ey=M.eye[1];M.rim=rim or (lambda a:ey+W*(.066-.026*sst(35,62,a)-.060*sst(78,110,a)-.030*sst(120,170,a)));M.dome(M.rim,off*W,mat,nu=36,nv=nv,sm=sm,top=top*W,back=back*W,th=.004,**k)
def H_temur(M):
    W=M.W;M.look=dict(top='#46525c',sleeve='#3c4650',scamo=['#2f3840','#566470'],leg='#4a5259',lcamo=['#363e45','#646e74'],acc=AM,sign='wolf|#f0a41c|#23282e',beard=('#2a1d15',.85),scar=1,glove='#2b2f34',boot='#2f2a25',neck='#2c3238')
    M.pal=base(helm=('hard','#414b55',{'mid':(AM,.10)}),sigp=('patch','wolf|#23282e|#f0a41c'),sigb=('patch',"BO'RI|#23282e|#f0a41c"),nm=('patch',"TEMUR|#e9e4d6|#23282e"),vis=('glass','#e59b34'))
    helmet(M,'helm','hard2',goggles='vis');cut_hair(M,under(M));scarf(M,'scarf2' if 0 else 'neckw',2,.040,.098) if 0 else None
    vest(M,'plate',front=[('mag3',0),('radio',.098,.175),('patch',-.045,.262,(.115,.036),'nm'),('torch',-.115,.21),('nade',-.112,.135,'can')],collar=1);belt(M,items=[('mag',62),('box',-50),('nade',98),('box',140),('box',-140)]);pack_(M,'assault');knees(M,'knee');holster(M);thighbag(M,'L')
def H_lochin(M):
    W=M.W;M.look=dict(top='#e0a22c',sleeve='#d99a26',leg='#3a424a',lcamo=['#2c3339','#4a545d'],acc='#2b3138',band=0,sign='wolf|#23282e|#e9e4d6',glove='#2b2f34',boot='#3d3128',zip='#23282e',yoke='#2f363d',hairc=('#5b1f0e','#e0742c'),stripe='#23282e')
    M.pal=base(vest=('nylon','#363d44',{'molle':0}),sigb=('patch','wolf|#f0a41c|#2b3138'),capm=('cloth','#2f363d'),brim=('cloth','#e0a22c'),hr=('hair','#a8451a',{'braid':1}),packm=('nylon','#33393f'),scarf=('cloth','#4a545c'),acc=('hard',AM))
    capn(M,'capm','brim');cut_hair(M,under(M));M.bandoff=.030;headset(M,'hard2',1);b=M.hc+[0,-.012*W,-.118*W];swept(M,'hr',[b+[0,.004,.02],b+[0,-.004,-.018*W],b+[0,-.034*W,-.052*W],b+[0,-.090*W,-.066*W],b+[0,-.150*W,-.056*W],b+[0,-.190*W,-.044*W]],[.018*W,.026*W,.030*W,.026*W,.018*W,.005*W]);scarf(M,'scarf',2,.036,.092)
    vest(M,'rig',w=.27,front=[('mag3',0),('radio',.105,.13)]);belt(M,items=[('box',70,(.085,.10,.045)),('nade',-60),('box',150),('knife',-110)]);pack_(M,'drone');knees(M,'knee',.86);holster(M)
def H_bolga(M):
    W=M.W;M.look=dict(top='#4d4a42',sleeve='#4d4a42',camo=['#3a3833','#646052'],leg='#4a4840',acc=AM,sign='wolf|#f0a41c|#23282e',beard=('#0c0908',.9),glove='#5a4630',glove2='#2c2621',boot='#2c2620',neck='#33322d')
    M.pal=base(helm=('hard','#4a4a44',{'mid':(AM,.07)}),shp=('hard','#45453f',{'steel':1,'line':.5}),sigp=('patch','wolf|#23282e|#f0a41c'),sigb=('patch','!|#23282e|#f0a41c'),vest=('nylon','#4a473d'),pouch=('nylon','#5a5545',{'molle':0}),flap=('nylon','#686250',{'molle':0}),packm=('nylon','#4b483e'),knee=('hard','#45453f'),nm=('patch',"BOLG'A|#e9e4d6|#23282e"),shield=('glass','#8fb4c4'),strapv=('nylon','#4a473d',{'molle':0}))
    helmet(M,'helm','hard2');cut_hair(M,under(M))
    # face shield turned up
    C,A,R,E=M.lastdome;a=np.radians(np.linspace(-62,62,15));G=[]
    for el,o in((14,.030),(15,.036),(30,.052),(44,.060),(52,.056),(52,.050)):
        row=[]
        for x in a:p,R_=M.on(math.degrees(x),el-6*(x/1.08)**2);row.append(p+R_[:,2]*(o*W))
        G.append(row)
    M.grid(G,'shield',w='head',out=C)
    for q in(1,-1):p,R_=M.on(72*q,20);M.cyl(p-R_[:,2]*.004,R_,.022*W,.040*W,'hard2',10,w='head')
    vest(M,'plate',w=.31,front=[('sh8',0),('box',.075,.075,(.105,.10,.05)),('box',-.075,.075,(.105,.10,.05)),('patch',0,.275,(.125,.036),'nm')],collar=1,groin=1,sh='shp');belt(M,items=[('box',62,(.11,.13,.06)),('box',-52),('box',120),('nade',-100)]);pack_(M,'tools');knees(M,'knee',1.12);holster(M);thighbag(M,'L',None,'pouch',(.13,.17,.055))
def H_shifo(M):
    W=M.W;M.look=dict(top='#8b9398',sleeve='#9aa2a6',leg='#48525a',lcamo=['#39424a','#5b666e'],acc=AM,sign='plus|#f4f1e6|#2f8f7c',glove='#e6e2d6',glove2='#c9c4b6',boot='#3a3a3a',neck='#3b444c')
    M.pal=base(helm=('hard','#dcd8cc',{'mid':('#2f8f7c',.12),'g':.45}),sigp=('patch','plus|#f4f1e6|#2f8f7c'),sigb=('patch','plus|#2f8f7c|#f4f1e6'),packm=('nylon','#c9c4b4',{'molle':0}),pouch=('nylon','#b5b1a2',{'molle':0}),flap=('nylon','#d6d1c1',{'molle':0}),vest=('nylon','#4a555e'),nm=('patch',"SHIFO|#f4f1e6|#2f8f7c"),acc=('hard','#2f8f7c'),strapv=('nylon','#4a555e',{'molle':0}),knee=('hard','#5d666c'))
    helmet(M,'helm','hard2');cut_hair(M,under(M))
    vest(M,'plate',front=[('mag3',-.034,2),('box',.085,.075,(.095,.115,.05)),('radio',.10,.185),('patch',-.040,.262,(.115,.036),'nm'),('tube',0,0)]);belt(M,items=[('box',60),('box',-55),('box',105,(.10,.12,.06)),('box',-140)]);pack_(M,'med');knees(M,'knee',.92);holster(M);thighbag(M,'L',None,'packm')
def H_nur(M):
    W=M.W;M.look=dict(top='#2f3f52',sleeve='#2f3f52',leg='#454c54',acc=AM,sign='bolt|#f0a41c|#23282e',glove='#2b2f34',boot='#33302c',yoke='#23303f',beard=('#5a3b22',.45),neck='#202a36',lstripe=AM)
    M.pal=base(cap=('cloth','#23272c',{'fr':30}),fold=('cloth',AM,{'fr':34}),vis=('glass','#3bb7e0'),sigb=('patch','bolt|#f0a41c|#23282e'),packm=('nylon','#3b4651'),vest=('nylon','#39434e'),pouch=('nylon','#46515c',{'molle':0}),flap=('nylon','#525e69',{'molle':0}))
    beanie(M,'cap','fold');cut_hair(M,under(M));M.bandoff=.034;headset(M,'hard2',1,big=1.08)
    # smart glasses
    ey=M.eye[1];z0=M.parts['eyes']['P'][:,2].max()
    for q in(1,-1):
        p,R=M.hs(20*q,ey+.001,.016*W);M.pad(p-R[:,2]*.002,R,.050*W,.034*W,.005*W,'vis',r=.006,w='head',n=3,m=2);M.tube([p+R[:,0]*q*.024*W+[0,.006*W,0],*[M.hs(a*q,ey+.006*W,.006*W)[0] for a in(48,70,88)]],[(.0030*W,.0045*W)]*4,'hard2',5,w='head')
    vest(M,'plate',front=[('mag3',-.032,2),('box',.085,.085,(.09,.13,.05)),('radio',-.105,.19),('box',.05,.245,(.11,.075,.035))]);belt(M,items=[('box',70),('box',-48),('nade',105),('box',-140)]);pack_(M,'radio');knees(M,'knee');holster(M)
def H_zanjir(M):
    W=M.W;M.look=dict(top='#5b2420',sleeve='#8a5a42',leg='#33302e',acc=RE,band=0,sign=None,beard=('#15100d',.95),glove='#3a2a20',glove2='#6e6a64',boot='#2a211c',neck='#7a2a22',leather=0,war=[(RE,-.004,.010,.0,.075)],scar=1)
    M.pal=base(vest=('hard','#55524d',{'steel':1,'wear':2,'riv':1}),sidev=('leather','#3a2a22'),pouch=('leather','#54392a'),flap=('leather','#64442f'),strapv=('leather','#3a2a22'),strapd=('leather','#2a2019'),shp=('hard','#5d5953',{'steel':1,'wear':2,'riv':1,'band':(RE,.40,.62)}),knee=('hard','#55524d',{'steel':1,'wear':2}),kneec=('hard',RE,{'steel':1,'wear':2}),chain=('chain','#b9bcc0'),belt=('leather','#2f231b'),sigb=('patch','raven|#e9e4d6|#7a1f18'),band=('cloth',RE,{'fr':26}),hairb=('hair','#241710'),packm=('leather','#3f2d22'),scarf=('cloth',RE,{'fr':24}))
    ey=M.eye[1]
    M.dome(lambda a:ey+W*(.062-.10*sst(60,140,a)),.007*W,'band',nu=30,nv=7,sm=1.8,th=.003);M.rim=lambda a:ey+W*(.058-.10*sst(60,140,a));cut_hair(M,under(M));b=M.hc+[.012*W,-.030*W,-.112*W]
    for d,l in((-.022,.10),(.020,.13)):P=[b+[d*W*.4,0,0],b+[d*W,-.02*W,-.034*W],b+[d*W*1.8,-l*.6*W,-.040*W],b+[d*W*2.4,-l*W,-.026*W]];M.ribbon(P,[[0,0,-1.]]*4,.030*W,'band',.004,'head')
    scarf(M,'scarf',2,.040,.100);vest(M,'plate','vest','sidev',w=.33,front=[('sh8',0),('box',.080,.070,(.10,.105,.05)),('box',-.080,.070,(.10,.105,.05))],sh=0);shoulders(M,'shp',3,1.18)
    # the chain across the chest and the back
    P=[];D=[]
    for i in range(30):
        t=i/29;x=(.135-.27*t);y=M.J['sp3'][1]+(.085-.235*t)*W;p,R=M.fa(x*W,y);P.append(p+R[:,2]*(.052*W*(.25+.75*math.sin(math.pi*t)**.5)));D.append(R[:,2])
    M.tube(P,.0145*W,'chain',8,w='plate',den=1.4)
    belt(M,items=[('box',55,(.12,.13,.06)),('box',-50,(.11,.12,.06)),('knife',95),('nade',-100),('box',150)]);A=np.linspace(-15,115,20);M.tube([M.spot(a,M.by-W*(.055+.045*math.sin((a+15)/130*math.pi)),off=.030*W)[0] for a in A],.0125*W,'chain',7,w='belt',den=1.4);knees(M,'knee',1.18);holster(M);p,R=M.ba(0,M.J['sp3'][1]-.03*W);M.pad(p,R,.18*W,.16*W,.008*W,'sigb',r=.004,w='plate')
def H_tuman(M):
    W=M.W;M.look=dict(top='#4b5040',sleeve='#4b5040',camo=['#3b4033','#5d624e'],leg='#3b3c36',acc=RE,sign='raven|#d5392c|#1f2120',glove='#26282a',boot='#2a2622',neck='#2c2e29')
    M.pal=base(hoodm=('cloth','#434838',{'camo':['#363a2d','#555a46']}),vest=('nylon','#33362e'),pouch=('nylon','#3f4338',{'molle':0}),flap=('nylon','#4c5043',{'molle':0}),strapv=('nylon','#33362e',{'molle':0}),tank=('metal','#a33026',{'g':.6,'band':('#d9d3c6',.55,.70)}),can=('hard','#8f9690',{'band':(RE,.55,.72)}),packm=('nylon','#33362e'),acc=('hard',RE),skirt=('cloth','#454a3a',{'camo':['#363a2d','#555a46'],'fr':9}),visor=('glass','#e0962f'))
    cut_hair(M,0);gasmask(M);hood(M,'hoodm',0,.036);vest(M,'plate',front=[('nade',-.10,.10,'can'),('nade',-.035,.10,'can'),('nade',.035,.10,'can'),('nade',.10,.10,'can'),('box',0,.235,(.15,.07,.035))]);skirt(M,'skirt',.30);belt(M,items=[('mag',60),('nade',-48),('nade',-66),('nade',100),('box',150)]);pack_(M,'tank');knees(M,'knee',.95);holster(M)
def skirt(M,mat,l=.3,op=16,wide=.05):# the lower part of a long coat, open in front
    W=M.W;y=M.J['hips'][1]+.055*W;A=np.radians(np.linspace(op,360-op,33));G=[];r0=M.rad(np.where(A>math.pi,A-2*math.pi,A)[None],np.full((1,33),y),None,1.2)[0]
    for t in np.linspace(0,1,7):
        row=[]
        for a,r in zip(A,r0):q=r+.012*W+wide*W*t*(1.2+.35*math.sin(a*7))+.02*W*t;row.append([math.sin(a)*q,y-l*W*t,M.cz+math.cos(a)*q])
        G.append(row)
    G=np.array(G);X=np.concatenate([G,G[::-1]*[.965,1,1]+[0,.002,0]]);X[7:,:,2]=(X[7:,:,2]-M.cz)*.965+M.cz
    M.grid(X,mat,w='coat',out=[0,y,M.cz])
def H_ilon(M):
    W=M.W;M.look=dict(top='#2f4a3a',sleeve='#2f4a3a',leg='#3b3f43',acc=RE,band=0,sign='snake|#d9d3c6|#1f2b24',glove='#26282a',boot='#2c2622',zip='#b9bcc0',leather=1,stripe=RE,war=[('#1c2a22',-.030,-.022,.020,.060),('#1c2a22',-.044,-.036,.026,.060)],neck='#1f2b24',hairc=('#0d0b0c','#4a4652'))
    M.pal=base(vest=('nylon','#2a2e2c',{'molle':0}),pouch=('nylon','#3a3f3b',{'molle':0}),flap=('nylon','#484e49',{'molle':0}),hr=('hair','#2a2730',{'braid':1}),hoodm=('cloth','#23382c'),band=('cloth',RE,{'fr':26}),rope=('roll','#8f8468'),packm=('nylon','#2f3431'),sigb=('patch','snake|#d9d3c6|#1f2b24'),acc=('hard',RE),lens=('glass','#e0483a'))
    b=M.hc+[0,.0*W,-.112*W];swept(M,'hr',[b+[0,.02*W,.03],b+[0,.006*W,-.014*W],b+[.012*W,-.05*W,-.040*W],b+[.028*W,-.13*W,-.050*W],b+[.040*W,-.22*W,-.052*W],b+[.044*W,-.30*W,-.050*W]],[.020*W,.026*W,.027*W,.023*W,.017*W,.006*W]);M.bandoff=.022;headset(M,'hard2',1)
    hood(M,'hoodm',1);vest(M,'rig',w=.27,front=[('mag3',0),('box',.105,.06,(.07,.10,.04))]);belt(M,items=[('box',62,(.09,.11,.05)),('knife',-62),('nade',100),('box',150)])
    f=M.ba;p,R=f(0,M.J['sp3'][1]-.02*W)
    for k in range(4):# a coil of rope on the back
        M.tube([p+R[:,2]*(.022+.010*(k%2))*W+(R[:,0]*math.cos(a)*(.098-.008*k)+R[:,1]*math.sin(a)*(.125-.008*k))*W for a in np.linspace(0,2*math.pi,25)],.0105*W,'rope',6,w='plate')
    M.pad(p+R[:,2]*.004,R,.17*W,.19*W,.022*W,'packm',r=.02,w='plate');M.pad(p+R[:,2]*.024*W,R,.10*W,.10*W,.006*W,'sigb',r=.003,w='plate',n=2,m=2);knees(M,'knee',.86);holster(M);thighbag(M,'L')
def H_sirena(M):
    W=M.W;M.look=dict(top='#b3342a',sleeve='#b3342a',leg='#2f343b',acc='#e9e4d6',band=1,sign='bolt|#e9e4d6|#7a1f18',glove='#26282a',boot='#3a3a3c',yoke='#26292e',zip='#e9e4d6',lstripe=RE,neck='#26292e',hairc=('#8a7a54','#f3e6bd'))
    M.pal=base(vest=('nylon','#2a2d32',{'molle':0}),pouch=('nylon','#393d43',{'molle':0}),flap=('nylon','#474c53',{'molle':0}),packm=('nylon','#2d3136'),acc=('hard',RE),phones=('hard','#e6e0d2',{'g':.6}),collarm=('cloth','#26292e'),screen=('glass','#ff6a4a'),sigb=('patch','raven|#d5392c|#23262b'),strapv=('nylon','#2a2d32',{'molle':0}))
    M.bandoff=.024;headset(M,'phones',1,big=1.22);vest(M,'rig',w=.27,front=[('mag3',-.034,2),('box',.085,.075,(.09,.12,.045)),('radio',-.105,.14)]);collar2(M,'collarm');belt(M,items=[('box',64),('box',-52,(.085,.10,.045)),('nade',100),('box',-140)]);pack_(M,'radio');knees(M,'knee',.86);holster(M)
def collar2(M,mat):# a high collar of a jacket
    W=M.W;c=M.J['neck']+[0,-.030*W,-.004];A=np.radians(np.linspace(22,338,27));G=[]
    for o,h in((.002,-.02),(.012,-.018),(.016,.02),(.020,.056),(.014,.062),(.006,.056),(.0,-.01)):G.append([[math.sin(a)*(.074+o)*W,c[1]+h*W*(1.12-.12*math.cos(a)),c[2]+math.cos(a)*(.080+o)*W] for a in A])
    M.grid(G,mat,w={'sp3':.6,'neck':.4},out=c)
def H_niqob(M):
    W=M.W;M.look=dict(top='#26272c',sleeve='#26272c',leg='#2c2d33',acc=RE,sign=None,glove='#1f2024',glove2='#7a1f18',boot='#1f1d1d',neck='#1c1d20',bala='#1c1d21')
    M.pal=base(hoodm=('cloth','#2a2b31'),mask=('mask0','#e2dccd'),vest=('nylon','#2a2b30'),pouch=('nylon','#35363c',{'molle':0}),flap=('nylon','#424349',{'molle':0}),strapv=('nylon','#2a2b30',{'molle':0}),packm=('nylon','#2a2b30'),skirt=('cloth','#2a2b31',{'fr':9}),lin=('cloth','#8f241c'),sigb=('patch','raven|#e2dccd|#8f241c'),acc=('hard',RE),knee=('hard','#2f3036'),kneec=('hard','#3c3d44'),scarf=('cloth','#8f241c',{'fr':22}))
    cut_hair(M,0);facegrid(M,'mask',off=.012,den=1.8);hood(M,'hoodm',0,.034);scarf(M,'scarf',2,.036,.104,-.004);vest(M,'plate',front=[('mag3',0),('radio',.10,.18),('knife2',0)]);skirt(M,'skirt',.36,20,.06);belt(M,items=[('box',58),('nade',-50),('knife',98),('box',150)]);p,R=M.ba(0,M.J['sp3'][1]-.02*W);M.pad(p,R,.20*W,.21*W,.055*W,'packm',r=.03*W,w='plate',bulge=.01);M.pad(p+R[:,2]*.060*W,R,.13*W,.13*W,.008*W,'sigb',r=.003,w='plate');knees(M,'knee',.95);holster(M)
P0_=paintm
def paintm2(M,m,e):
    if m[0]!='_' and M.pal[m][0]=='mask0':
        P=e['P'];W=M.W;x=P[:,0]/W;y=(P[:,1]-M.eye[1])/W;n=len(x);w=fb(P,60,3,3);c=np.tile(hx(M.pal[m][1]),(n,1))*(.86+.22*w)[:,None];ax=np.abs(x);h=np.zeros(n)
        ey=((ax-.033)/.021)**2+((y-.000+.10*(ax-.033))/.0105)**2;k=sst(1.25,.9,ey);c=mixc(c,hx('#0b0b0d'),k);h-=k*.006;rim=np.exp(-((ey-1.5)/.35)**2);c=c*(1-.35*rim)[:,None]
        st=(np.abs(x-.033)<.0075)*(ey>1.2);c=mixc(c,hx('#b3241a'),st*sst(.30,.42,w+.1));mo=(np.abs(y+.070)<.0028)&(ax<.028);c=mixc(c,hx('#2a2320'),mo*.8);h-=mo*.002;cr=np.abs(fb(P,34,11,2)*2-1);k=sst(.035,.0,cr)*(x<0)*(y>.012);c=mixc(c,hx('#2a2320'),k*.75);h-=k*.0015;h+=np.exp(-(ax/.010)**2)*sst(-.045,-.03,y)*sst(.02,.0,y)*.006;c=c*(1-.25*sst(.05,.075,ax))[:,None];return c,h,np.full(n,.45)
    return P0_(M,m,e)
LIST=dict(temur=('timur',1.82),lochin=('freya',1.72),bolga=('marcus',1.90),shifo=('aziza',1.71),nur=('leo',1.79),zanjir=('viktor',1.90),tuman=('diego',1.80),ilon=('yuki',1.70),sirena=('zoe',1.73),niqob=('timur',1.80))
WS['coat']=None
import man as MN
_nw=MN.nearw
def coatw(M,P):# the coat hangs from the hips and follows both legs a little
    n=len(P);t=np.clip((M.J['hips'][1]+.05*M.W-P[:,1])/(.36*M.W),0,1)*.62;s=sst(-.05,.05,P[:,0]);W=np.zeros((n,len(BN)));W[:,0]=1-t;W[:,BI['Lthigh']]=t*s;W[:,BI['Rthigh']]=t*(1-s);return four(W)
def build(id):
    b,h=LIST[id];M=Man(b,h);M.seed=sum(map(ord,id));globals()['H_'+id](M)
    for c in M.C:
        if c['w']=='coat':c['w']='skin';c['coat']=1
    return M
def finish(M,N,name,ns=64):
    o=joinall(M,N,face=int(N*.40),hair=int(N*.21),cloth=N*.31,gear=N*.42,parts=M.parts)
    for j,c in enumerate(M.C):
        if c.get('coat'):q=o['ch']==j;o['b'][q],o['w'][q]=coatw(M,o['P'][q])
    # floor under the feet
    f=np.array([[-3,0,-3,3,0,-3,3,0,3],[-3,0,-3,3,0,3,-3,0,3]],float);im=bake(M,o,N,paintm2,ns,2,name,f);return o,im
class Pk:
    def __init__(s):s.d=[];s.b=b''
    def add(s,n,a,delta=0):
        a=np.asarray(a);c=a.shape[1] if a.ndim>1 else 1;t=a.dtype.str[1:];x=a.reshape(-1,c)
        if delta:x=np.concatenate([x[:1],np.diff(x.astype('i8'),axis=0)]).astype(a.dtype)
        k=a.dtype.itemsize;by=np.frombuffer(x.T.copy().tobytes(),'u1').reshape(-1,k).T.copy().tobytes();s.d.append([n,t,c,len(x),len(s.b),delta]);s.b+=by;return s
    def save(s,p,js):j=dict(js);j['_']=s.d;t=json.dumps(j,separators=(',',':')).encode();z=gzip.compress(struct.pack('<I',len(t))+t+s.b,9);open(p,'wb').write(z);return len(z)
def simp(c,want):# fewer triangles for the view from above
    d='out/simp%d'%os.getpid();os.makedirs(d,exist_ok=True);P=c['P'].astype('<f4')/8000;A=np.concatenate([c['N']/127.,c['U']/65535.],1).astype('<f4');T=c['T'].astype('<u4');b=T.tobytes()+P.tobytes()+A.tobytes();open(d+'/s.bin','wb').write(b);json.dump([dict(name='x',o=0,nt=len(T),nv=len(P),na=5,want=int(want))],open(d+'/s.json','w'));subprocess.run(['node','tool/simp.mjs',d],check=True,stdout=subprocess.DEVNULL);return np.fromfile(d+'/x.idx','<u4').reshape(-1,3)
def export(M,o,im,out,name,q=84,far=4200):
    c=compact(o);L=simp(c,far);k=Pk();k.add('v',c['P'],1).add('n',c['N']).add('u',c['U'],1).add('b',c['b']).add('w',c['w']).add('i',c['T'].ravel().astype('u2'),1).add('j',L.ravel().astype('u2'),1);z=k.save(f'{out}/{name}.bin',dict(J=[[round(float(x),4) for x in M.J[n]] for n in BN] if hasattr(M,'J') else [],h=getattr(M,'ht',0),eye=[round(float(x),4) for x in M.eye] if hasattr(M,'eye') else 0));assert len(c['P'])<65536
    i=Image.fromarray((np.clip(im,0,1)*255+.5).astype('u1'));i.save(f'{out}/{name}.webp',quality=q,method=6,alpha_quality=70,exact=True);print(name,'verts',len(c['P']),'tris',len(c['T']),'far',len(L),'bin',z//1024,'KB pic',os.path.getsize(f'{out}/{name}.webp')//1024,'KB texel/m',round(M.dens));return c
if __name__=='__main__':
    N=int(sys.argv[1]);out=sys.argv[2];os.makedirs(out,exist_ok=True)
    for id in sys.argv[3:] or LIST:M=build(id);o,im=finish(M,N,id,64 if N>600 else 25);export(M,o,im,out,id)
