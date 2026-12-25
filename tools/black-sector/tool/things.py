import sys,os,math
from kit import *
OUT=sys.argv[1];os.makedirs(OUT,exist_ok=True);D={}
def thing(f):D[f.__name__]=f;return f
C=dict(st='#7d858f',std='#454b54',dk='#22252b',bk='#131519',or_='#f08a1c',wd='#8a5a34',wdd='#5a3820',wl='#c08a55',mar='#d9d3c7',mard='#8f8a80',wh='#dfe3e6',gr='#5d666f',brs='#c79a4a',grn='#2f5a45',red='#a5342a',blu='#2d5a86',scr='#0b1a26')
def grid(nx,ny,c1,c2,key=1,line=.06):
    def f(d,w,h):
        cw,ch=w/nx,h/ny
        for i in range(nx):
            for j in range(ny):
                x,y=i*cw,j*ch;m=min(cw,ch)*line;d.rectangle([x+m,y+m,x+cw-m,y+ch-m],fill=c1);d.line([x+m,y+m,x+cw-m,y+m],fill='#ffffff55',width=2);d.line([x+m,y+ch-m,x+cw-m,y+ch-m],fill='#00000088',width=2)
                if key:r=min(cw,ch)*.10;d.ellipse([x+cw*.72-r,y+ch*.5-r,x+cw*.72+r,y+ch*.5+r],fill=c2);d.rectangle([x+cw*.16,y+ch*.3,x+cw*.45,y+ch*.55],fill=c2)
    return f
def marble(c,v,seed):
    def f(d,w,h):
        R=np.random.default_rng(seed);
        for k in range(7):
            x,y=R.random()*w,R.random()*h;a=R.random()*.8+.4;p=[(x,y)]
            for _ in range(14):x+=math.cos(a)*w*.09;y+=math.sin(a)*h*.09;a+=(R.random()-.5)*1.1;p.append((x,y))
            d.line(p,fill=v,width=int(1+R.random()*4))
    return f
def wood(c,v,n=9):
    def f(d,w,h):
        R=np.random.default_rng(n)
        for i in range(n*3):y=R.random()*h;d.line([(0,y),(w,y+(R.random()-.5)*h*.04)],fill=v,width=int(1+R.random()*3))
    return f
@thing
def lockers(s):
    s.reg('f',0,0,256,200,grid(10,7,'#8b8f94','#c79a4a'),'#2b2f35',.42,.7);k=s.col('#3a3f47',.5,.6);t=s.col('#565d67',.5,.5);s.box((0,0,0),(2.4,1.66,.5),{'f':'f','b':'f','l':k,'r':k,'t':t,'d':None},.015)
def bars(s,nx,nz,y,g,W,L,d,step=(.32,.11)):
    for i in range(nx):
        for j in range(nz):
            x=(i-(nx-1)/2)*step[0];z=(j-(nz-1)/2)*step[1];a,b,h=W/2,L/2,d;P=[[-a,y,-b],[a,y,-b],[a,y,b],[-a,y,b]];q=.78;Q=[[-a*q,y+h,-b*q],[a*q,y+h,-b*q],[a*q,y+h,b*q],[-a*q,y+h,b*q]];s.loft(np.array([P,Q])+[x,0,z],g,True,True,None,0);s.mesh(np.array(Q)+[x,0,z],[[0,1,0]]*4,s.uv(g,np.array([.1,.9,.9,.1]),np.array([.1,.1,.9,.9])),[(0,2,1),(0,3,2)])
@thing
def gold(s):
    s.reg('g',0,0,128,64,lambda d,w,h:[d.rectangle([w*.1,h*.2,w*.9,h*.8],outline='#fff0a0',width=5),d.text((w*.32,h*.3),'999.9',font=font(30),fill='#8a5d12')],'#e0a92e',.28,.95,0,.2);s.reg('w',0,64,128,40,wood('',"#4a3018"),'#8a6238',.9);s.reg('gl',128,0,128,64,grid(10,3,'#d8a02a','#a87614',0,.12),'#7a5210',.3,.9);p='w'
    for z in(-.42,0,.42):s.box((0,0,z),(1.2,.10,.1),p,.006)
    for i in range(6):s.box(((i-2.5)*.2,.10,0),(.17,.03,1.0),p,.004)
    s.box((0,.13,0),(1.02,.44,.86),{'*':'gl','d':None},.01);bars(s,3,7,.57,'g',.29,.10,.07,(.33,.118))
    for a,b in((-.17,-.12),(.16,-.12),(0,.14),(.16,.16)):s.push(a,.645,b,.2*a*9);bars(s,1,1,0,'g',.29,.10,.07);s.pop()
@thing
def cash(s):
    def bund(d,w,h):
        for i in range(6):
            for j in range(4):x,y=i*w/6,j*h/4;d.rectangle([x+3,y+3,x+w/6-3,y+h/4-3],fill=['#9db59a','#8aa58a','#a8bfa2'][(i+j)%3]);d.rectangle([x+w/6*.4,y+3,x+w/6*.6,y+h/4-3],fill='#e8dcc0');d.ellipse([x+w/6*.14,y+h/16,x+w/6*.32,y+h/4*.75],outline='#5f7a60',width=2)
    s.reg('m',0,0,192,128,bund,'#40523f',.85);k=s.col('#5b636d',.4,.8);dk=s.col('#1c1e22',.8);o=s.col(C['or_'],.5)
    s.box((0,.16,0),(1.3,.04,.8),k,.008).box((0,.94,-.0),(.0,.0,.0),k,.0) if 0 else s.box((0,.16,0),(1.3,.04,.8),k,.008)
    for x in(-.62,.62):
        for z in(-.36,.36):s.box((x,.16,z),(.035,.8,.035),k,.006);s.cyl((x*.92-.02,.07,z*.9),.07,.04,dk,10,ax='x')
        s.box((x,.93,0),(.035,.035,.74),o,.006)
    s.box((-.02,.20,0),(1.14,.42,.70),{'*':'m','d':None},.01).box((-.22,.62,-.05),(.66,.2,.52),{'*':'m','d':None},.01).box((.34,.62,.08),(.34,.12,.42),{'*':'m','d':None},.008);s.push(.36,.74,.1,.4);s.box((0,0,0),(.24,.09,.13),'m',.006);s.pop()
@thing
def vtable(s):
    s.reg('t',0,0,160,80,lambda d,w,h:[d.line([(0,h*q),(w,h*q)],fill='#ffffff30',width=2) for q in(.2,.5,.8)],'#9aa2ab',.3,.85);k=s.col('#4a5058',.45,.7);s.reg('m',0,80,128,64,lambda d,w,h:[d.rectangle([i*w/4+4,4,i*w/4+w/4-4,h-4],fill='#9db59a') or d.rectangle([i*w/4+w/10,4,i*w/4+w/7,h-4],fill='#eadfc4') for i in range(4)],'#40523f',.85);g=s.col('#d8a02a',.3,.9);d_=s.col('#24272d',.6);l=s.col('#7fe0a0',.5,0,.9)
    s.box((0,.90,0),(2.4,.05,1.1),{'*':'t'},.012).box((0,.18,0),(2.2,.03,.92),k,.006)
    for x in(-1.1,1.1):
        for z in(-.48,.48):s.box((x,0,z),(.07,.9,.07),k,.01)
    for x,z,n in((-.86,-.2,3),(-.50,-.25,2),(.12,-.30,2),(.45,.24,1)):s.box((x,.95,z),(.32,.08*n,.24),{'*':'m','d':None},.006)
    s.push(.95,.95,-.1,-.3);s.box((0,0,0),(.30,.24,.28),d_,.03).box((0,.15,.10),(.2,.05,.1),l,.004).box((0,.24,0),(.22,.02,.14),'m',.004);s.pop();s.push(-.1,.95,.28,.15);bars(s,2,2,0,'t',.28,.10,.06);s.pop();bars(s,1,3,.95,g,.28,.10,.06,(.3,.12))
@thing
def safe(s):
    s.reg('f',0,0,128,192,lambda d,w,h:[d.rectangle([w*.08,h*.05,w*.92,h*.95],outline='#0f1f1a',width=8),d.ellipse([w*.32,h*.36,w*.68,h*.60],outline='#d8b25a',width=9),d.line([w*.5,h*.33,w*.5,h*.63],fill='#d8b25a',width=9),d.line([w*.29,h*.48,w*.71,h*.48],fill='#d8b25a',width=9),d.ellipse([w*.44,h*.2,w*.56,h*.28],fill='#d8b25a')],'#2c4a40',.45,.4);k=s.col('#223a33',.5,.4);s.box((0,.06,0),(.9,1.46,.8),{'f':'f','*':k},.03);b=s.col('#c79a4a',.3,.9);s.cyl((0,.80,.40),.13,.05,b,14,ax='z');s.box((0,0,0),(.8,.06,.7),s.col('#111'+'111' if 0 else '#111111',.9),.0)
    for y in(.3,1.2):s.cyl((-.43,y,.38),.03,.16,b,8)
@thing
def vdoor(s):
    def face(d,w,h):
        for r,c in((.49,'#5c646e'),(.43,'#8e97a1'),(.36,'#666e78'),(.24,'#a2abb5'),(.12,'#c79a4a')):d.ellipse([w*(.5-r),h*(.5-r),w*(.5+r),h*(.5+r)],fill=c,outline='#20242a',width=3)
        for i in range(24):a=i/24*math.tau;x,y=w*(.5+.455*math.cos(a)),h*(.5+.455*math.sin(a));d.ellipse([x-6,y-6,x+6,y+6],fill='#2b2f36')
        for i in range(8):a=i/8*math.tau;d.line([w*(.5+.25*math.cos(a)),h*(.5+.25*math.sin(a)),w*(.5+.35*math.cos(a)),h*(.5+.35*math.sin(a))],fill='#d9dee4',width=12)
    s.reg('f',0,0,192,192,face,'#5c646e',.3,.9,0,.12,.05);k=s.col('#767f8a',.28,.9);b=s.col('#c79a4a',.28,.95);d_=s.col('#2a2e34',.5,.7)
    s.push(-.20,.92,0);s.cyl((0,0,0),.90,.18,k,28,top='f',ax='x');s.cyl((.18,0,0),.78,.14,k,28,.72,top='f',ax='x');s.cyl((-.02,0,0),.90,.02,'f',28,ax='x')
    for i in range(12):a=i/12*math.tau;s.push(.08,.80*math.sin(a),.80*math.cos(a),0,-a);s.cyl((0,0,.0),.045,.17,b,8,ax='z');s.pop()
    for i in range(5):a=i/5*math.tau;s.push(-.10,0,0,0,a);s.box((0,0,0),(.05,.34,.05),b,.01).cyl((0,.34,0),.05,.06,b,8);s.pop()
    s.cyl((-.15,0,0),.10,.14,b,14,ax='x');s.pop();s.box((.05,.25,-.86),(.30,1.3,.12),d_,.02)
@thing
def teller(s):
    s.reg('m',0,0,200,90,lambda d,w,h:[marble('','#a59c8c',5)(d,w,h),d.rectangle([0,h*.86,w,h],fill='#33302c'),*[d.rectangle([w*(i/3)+10,h*.12,w*((i+1)/3)-10,h*.76],outline='#b9a988',width=5) for i in range(3)]],'#cfc7b8',.25);s.reg('t',0,92,200,50,wood('','#6b3f20',7),'#8a5633',.35);w_=s.col('#5a3820',.6);o=s.col(C['or_'],.5,0,.8);d_=s.col('#1b1e23',.5)
    s.box((0,0,.12),(2.4,1.06,.36),{'f':'m','b':w_,'l':'m','r':'m','t':'t','d':None},.012).box((0,1.06,.14),(2.44,.06,.48),{'*':'t'},.014).box((0,0,-.20),(2.36,.76,.34),{'*':w_,'t':'t'},.01).box((0,.94,.302),(2.3,.03,.012),o,.0)
    g=s.col('#8fb4c4',.1,0,.12)
    for x in(-1.16,0,1.16):s.box((x,1.12,.10),(.04,.40,.04),d_,.006)
    s.box((0,1.50,.10),(2.36,.03,.05),d_,.006)
@thing
def atm(s):
    def f(d,w,h):d.rectangle([w*.08,h*.04,w*.92,h*.15],fill='#f08a1c');d.text((w*.2,h*.055),'CASH 24',font=font(int(h*.07)),fill='#1b1d21');d.rectangle([w*.14,h*.47,w*.60,h*.60],fill='#8f979f');[d.rectangle([w*(.17+.1*i),h*(.485+.036*j),w*(.24+.1*i),h*(.51+.036*j)],fill='#30353b') for i in range(4) for j in range(3)];d.rectangle([w*.66,h*.48,w*.88,h*.52],fill='#0d0f12');d.rectangle([w*.2,h*.66,w*.8,h*.72],fill='#0d0f12')
    s.reg('f',0,0,110,200,f,'#3a4048',.4,.3);s.reg('s',112,0,90,64,lambda d,w,h:[d.rectangle([w*.08,h*.14,w*.6,h*.28],fill='#e8f7ff'),d.rectangle([w*.08,h*.4,w*.42,h*.56],fill='#f0a040'),d.rectangle([w*.54,h*.4,w*.9,h*.56],fill='#7fd0ff'),d.rectangle([w*.08,h*.68,w*.42,h*.84],fill='#7fd0ff')],'#1c5f8c',.3,0,1.);k=s.col('#2c3138',.5,.3);s.box((0,0,-.02),(.7,1.56,.52),{'f':'f','*':k},.03);s.push(0,.93,.25,0,-.25);s.box((0,0,0),(.44,.30,.02),{'f':'s','*':k},.0);s.pop();s.box((0,.72,.27),(.6,.05,.14),k,.01);o=s.col(C['or_'],.5,0,.9);s.box((0,1.56,0),(.6,.04,.4),o,.01)
@thing
def pillar(s):
    s.reg('m',0,0,128,190,marble('','#b8ad9a',11),'#e3dccf',.22);b=s.col('#b08d4a',.3,.9);c=s.col('#1a1c20',.85);s.box((0,0,0),(.9,.16,.9),'m',.02).box((0,.16,0),(.80,.03,.80),b,.006).box((0,.19,0),(.76,1.41,.76),{'*':'m','t':c,'d':None},.05)
@thing
def reception(s):
    s.reg('m',0,0,256,80,lambda d,w,h:[marble('','#b8ad9a',3)(d,w,h),d.rectangle([0,h*.88,w,h],fill='#2a2724')],'#e6dfd2',.22);s.reg('t',0,82,256,60,wood('','#4a2c18',5),'#6b4228',.3);o=s.col(C['or_'],.5,0,1.);k=s.col('#4a3020',.6);n=14;P=[];Q=[]
    for i in range(n+1):a=(i/n-.5)*1.5;P.append([math.sin(a)*2.05,0,math.cos(a)*1.0-.45]);
    P=np.array(P);P[:,0]*=1.6/P[:,0].max();up=lambda y,q=0:P+[0,y,0]+np.c_[np.sin((np.arange(n+1)/n-.5)*1.5)*q,np.zeros(n+1),np.cos((np.arange(n+1)/n-.5)*1.5)*q]
    s.loft([up(0),up(.9)],'m',False,False).loft([up(.9,.0),up(.94,.02)],o,False,False).loft([up(.94,.05),up(1.06,.05)],'t').loft([up(1.06,.05),up(1.06,-.30)],'t').loft([up(1.06,-.30),up(.75,-.30)],k).loft([up(.75,-.28),up(.75,-.72)],'t').loft([up(.75,-.72),up(0,-.72)],k)
    for sg in(0,-1):e=np.array([up(0)[sg],up(1.06,.03)[sg],up(1.06,-.3)[sg],up(.75,-.3)[sg],up(.75,-.72)[sg],up(0,-.72)[sg]]);T=[(0,1,2),(0,2,3),(0,3,4),(0,4,5)];T=T if sg else [t[::-1] for t in T];s.mesh(e,[[1 if sg else -1,0,0]]*6,s.uv('m',np.array([0,.0,.3,.3,.9,.9])*.4,np.array([0,1,1,.7,.7,0])),T)
@thing
def bench2(s):
    s.reg('l',0,0,200,60,lambda d,w,h:[d.line([(w*i/6,0),(w*i/6,h)],fill='#1c1210',width=4) for i in range(1,6)],'#5c3a2a',.45);w_=s.col('#3a2a20',.6);b=s.col('#b08d4a',.3,.9);s.box((0,.06,0),(2.1,.14,.5),w_,.01)
    for z in(-.2,.2):s.box((0,.2,z),(2.2,.24,.30),{'*':'l'},.05)
    s.box((0,.42,0),(2.16,.40,.13),{'*':'l'},.05);[s.box((x,0,0),(.06,.08,.56),b,.006) for x in(-.95,.95)]
def rackface(seed):
    def f(d,w,h):
        R=np.random.default_rng(seed);n=16
        for i in range(n):
            y=i*h/n;d.rectangle([w*.07,y+2,w*.93,y+h/n-3],fill=['#23282f','#1a1e24','#2c323a'][R.integers(3)]);k=R.integers(3)
            if k==0:[d.rectangle([w*(.12+.07*j),y+h/n*.3,w*(.16+.07*j),y+h/n*.7],fill='#0c0e11') for j in range(9)]
            if k==1:[d.line([w*(.12+.02*j),y+5,w*(.12+.02*j),y+h/n-6],fill='#0c0e11',width=2) for j in range(28)]
    return f
def leds(seed):
    def f(d,w,h):
        R=np.random.default_rng(seed)
        for i in range(16):
            for j in range(6):
                if R.random()<.62:c=['#39ff9a','#39ff9a','#4fc8ff','#ffae3a','#ff5a4a'][R.integers(5)];d.rectangle([w*(j/6)+3,i*h/16+4,w*(j/6)+9,i*h/16+10],fill=c)
    return f
@thing
def rack(s):
    s.reg('f',0,0,100,200,rackface(4),'#0e1013',.45,.5);s.reg('g',100,0,100,200,rackface(9),'#0e1013',.45,.5);s.reg('l',200,0,28,200,leds(3),'#06080a',.4,0,1.);k=s.col('#1b1e23',.5,.5);t=s.col('#262a31',.6,.3);s.box((0,0,0),(.78,1.62,1.0),{'f':'f','b':'g','t':t,'*':k},.012);s.box((.27,.05,.505),(.12,1.52,.006),{'f':'l','*':k},0).box((-.27,.05,-.505),(.12,1.52,.006),{'b':'l','*':k},0);[s.box((x,1.62,z),(.18,.012,.18),k,.0) for x in(-.18,.18) for z in(-.25,.25)]
@thing
def ups(s):
    s.reg('f',0,0,140,120,lambda d,w,h:[[d.line([w*.08,h*(.35+.035*i),w*.62,h*(.35+.035*i)],fill='#2b3036',width=4) for i in range(14)],d.rectangle([w*.7,h*.1,w*.92,h*.3],fill='#0c1a14')],'#8f979f',.5,.3);l=s.col('#46ff9c',.4,0,1.);k=s.col('#6d757e',.5,.3);y=s.col('#e0b020',.6);s.box((0,.04,0),(1.2,1.02,.8),{'f':'f','b':'f','*':k},.02).box((.38,.86,.402),(.16,.08,.006),l,0).box((0,0,0),(1.1,.04,.7),s.col('#15171a'),0).box((-.35,1.06,0),(.3,.02,.5),y,.004)
@thing
def cooler(s):
    def f(d,w,h):
        for q in(.27,.73):d.ellipse([w*(q-.2),h*.16,w*(q+.2),h*.62],fill='#30363d',outline='#aeb6be',width=5);[d.line([w*q,h*.39,w*(q+.19*math.cos(a*.785)),h*(.39+.22*math.sin(a*.785))],fill='#565e67',width=6) for a in range(8)]
        [d.line([w*.08,h*(.72+.03*i),w*.92,h*(.72+.03*i)],fill='#9aa2aa',width=4) for i in range(7)]
    s.reg('f',0,0,180,200,f,'#c9d0d6',.5);k=s.col('#b4bcc3',.5);l=s.col('#4fc8ff',.4,0,1.);s.box((0,0,0),(1.4,1.62,.7),{'f':'f','b':'f','*':k},.02).box((0,1.50,.352),(.3,.05,.006),l,0)
@thing
def ktable(s):
    s.reg('t',0,0,200,100,wood('','#a87343',8),'#c08a55',.45);k=s.col('#3a3f46',.5,.6);s.box((0,.80,0),(2.2,.05,1.0),'t',.014);[s.box((x,0,z),(.05,.8,.05),k,.008) for x in(-1.0,1.0) for z in(-.42,.42)];[s.box((x,.7,0),(.04,.05,.84),k,.006) for x in(-1.0,1.0)];p=s.col('#e8e6e0',.4);o=s.col(C['or_'],.5);b=s.col('#6b3a1c',.8);[s.cyl((x,.85,z),.12,.015,p,12) for x,z in((-.6,.2),(.45,-.2))];s.cyl((-.2,.85,-.25),.04,.10,o,10).cyl((.8,.85,.2),.04,.10,p,10).box((.1,.85,.15),(.34,.05,.26),b,.01)
@thing
def kitchen(s):
    def f(d,w,h):[d.rectangle([w*i/4+4,h*.06,w*(i+1)/4-4,h*.94],outline='#7d8389',width=4) or d.rectangle([w*i/4+w/4*.7,h*.12,w*i/4+w/4*.78,h*.4],fill='#c9ced2') for i in range(4)]
    s.reg('f',0,0,220,80,f,'#dfe2e0',.5);t=s.col('#50565c',.25,.2);k=s.col('#d5d8d6',.5);m=s.col('#aab2ba',.2,.9);dk=s.col('#22262b',.3,.5);s.box((0,.08,0),(2.4,.80,.60),{'f':'f','b':k,'*':k},.01).box((0,.88,0),(2.4,.05,.65),t,.012).box((0,0,-.02),(2.36,.08,.54),dk,0).box((-.55,.932,.0),(.62,.006,.42),m,0).box((-.55,.936,.0),(.54,.004,.34),dk,0).cyl((-.55,.93,-.22),.018,.22,m,8).box((-.55,1.13,-.15),(.03,.03,.16),m,.004);o=s.col(C['or_'],.5);w_=s.col('#e8e8e6',.4);s.cyl((.3,.93,-.1),.07,.2,w_,10).cyl((.55,.93,.05),.04,.09,o,10).box((.85,.93,0),(.36,.03,.26),s.col('#8a5a34'),.006)
@thing
def fridge(s):
    s.reg('f',0,0,100,200,lambda d,w,h:[d.line([0,h*.36,w,h*.36],fill='#5f676f',width=5),d.rectangle([w*.08,h*.1,w*.14,h*.32],fill='#5f676f'),d.rectangle([w*.08,h*.42,w*.14,h*.7],fill='#5f676f'),d.rectangle([w*.4,h*.12,w*.6,h*.2],fill='#f3d060'),d.rectangle([w*.62,h*.15,w*.82,h*.25],fill='#e8f0f4'),d.rectangle([w*.45,h*.48,w*.75,h*.6],fill='#f7f3e8')],'#c3cbd1',.35,.5);k=s.col('#aab2b9',.4,.4);s.box((0,.03,0),(.82,1.6,.72),{'f':'f','*':k},.03)
@thing
def vend(s):
    def f(d,w,h):
        R=np.random.default_rng(5);P=['#f08a1c','#d8402f','#39a86b','#3b7fd0','#f2c838','#e8e8e8']
        for j in range(6):
            for i in range(6):x,y=w*(.06+.12*i),h*(.06+.11*j);c=P[(i//2+j*2)%6];d.rounded_rectangle([x,y,x+w*.09,y+h*.085],4,fill=c);d.rectangle([x+3,y+h*.03,x+w*.09-3,y+h*.05],fill='#ffffffcc')
            d.line([w*.04,h*(.155+.11*j),w*.78,h*(.155+.11*j)],fill='#f2f6f8',width=3)
        d.rectangle([w*.82,h*.3,w*.95,h*.5],fill='#22303a');d.rectangle([w*.1,h*.8,w*.7,h*.92],fill='#0c0f12')
    s.reg('f',0,0,150,200,f,'#35586a',.3,0,.55);k=s.col('#a5342a',.45);s.box((0,.04,0),(1.1,1.6,.82),{'f':'f','*':k},.03).box((0,0,0),(1.0,.04,.7),s.col('#111111'),0)
@thing
def desk2(s):
    s.reg('t',0,0,160,80,wood('','#c7a37a',4),'#d9b98f',.5);k=s.col('#d8dbde',.5);m=s.col('#3a3f46',.4,.7);s.box((0,.72,0),(1.5,.035,.75),'t',.01);[s.box((x,0,0),(.04,.72,.68),m,.008) for x in(-.70,.70)];s.box((0,.34,-.33),(1.34,.34,.02),k,.0).box((.46,.10,.02),(.40,.60,.56),k,.01);[s.box((.46,.14+.19*i,.305),(.16,.02,.02),m,.0) for i in range(3)]
@thing
def ochair(s):
    f=s.col('#24282e',.85);f2=s.col('#2f343b',.85);m=s.col('#8b929a',.3,.9);d_=s.col('#121417',.7)
    for i in range(5):a=i/5*math.tau;s.push(0,0,0,a);s.box((0,.06,.16),(.045,.04,.30),m,.01).cyl((-.02,.035,.30),.035,.04,d_,8,ax='x');s.pop()
    s.cyl((0,.09,0),.03,.34,m,8).box((0,.43,.0),(.50,.09,.48),f,.035).push(0,.52,-.23,0,-.14);s.box((0,0,0),(.46,.56,.07),f2,.03);s.pop();[s.box((x,.52,0),(.05,.16,.05),d_,.01).box((x,.68,.02),(.07,.03,.26),d_,.01) for x in(-.29,.29)]
def scr(k):
    def f(d,w,h):
        if k==0:d.rectangle([0,0,w*.22,h],fill='#16324a');[d.rectangle([w*.28,h*(.1+.11*i),w*(.5+.4*((i*37)%10)/10),h*(.15+.11*i)],fill=['#7fd0ff','#d8f0ff','#f0a040'][i%3]) for i in range(8)]
        elif k==1:[d.rectangle([w*(i%2)*.5+6,h*(i//2)*.5+6,w*(i%2)*.5+w*.5-6,h*(i//2)*.5+h*.5-6],fill=['#3f5a66','#50606a','#2f4650','#5a6a60'][i]) or d.line([w*(i%2)*.5+16,h*(i//2)*.5+h*.4,w*(i%2)*.5+w*.44,h*(i//2)*.5+h*.2],fill='#8fb0b8',width=5) for i in range(4)]
        else:p=[(w*i/10,h*(.7-.3*abs(math.sin(i*1.3))-.02*i)) for i in range(11)];d.line(p,fill='#4fffa8',width=6);[d.line([0,h*.2*i,w,h*.2*i],fill='#1f4a5a',width=2) for i in range(1,5)]
    return f
def mon(i):
    def f(s):s.reg('s',0,0,150,90,scr(i),'#0c2233',.3,0,.95);k=s.col('#1b1e23',.4);s.cyl((0,0,0),.10,.012,k,12).box((0,.0,-.02),(.04,.16,.03),k,.004).box((0,.11,0),(.56,.35,.035),{'f':'s','*':k},.0)
    f.__name__='mon%d'%i;return thing(f)
[mon(i) for i in range(3)]
@thing
def keyb(s):
    s.reg('k',0,0,120,44,grid(14,5,'#3b4149','#59616b',0,.14),'#15181c',.6);k=s.col('#22262c',.6);s.box((0,0,0),(.42,.02,.14),{'t':'k','*':k},0);s.box((.30,0,.0),(.06,.028,.10),k,.014)
@thing
def phone(s):
    k=s.col('#1f2328',.5);g=s.col('#7fd0ff',.4,0,.8);s.box((0,0,0),(.19,.05,.21),k,.012).box((-.065,.05,0),(.05,.035,.2),k,.014).box((.03,.051,-.05),(.09,.003,.05),g,0)
@thing
def papers(s):
    s.reg('p',0,0,90,120,lambda d,w,h:[d.line([w*.12,h*(.12+.07*i),w*(.6+.28*((i*7)%5)/5),h*(.12+.07*i)],fill='#8a8f96',width=4) for i in range(11)],'#f1ede2',.9,0,0,.04);s.box((0,0,0),(.21,.03,.29),{'*':'p'},0);s.push(.18,0,.06,.5);s.box((0,0,0),(.21,.006,.29),{'*':'p'},0);s.pop()
@thing
def folder(s):
    c=s.col('#b98a3e',.8);p=s.col('#efeadd',.9);r=s.col('#8c2f28',.7);b=s.col('#2d5a86',.7);[s.box(((i%2)*.012,i*.04,0),(.26,.036,.33),[c,b,r,p][i%4],.004) for i in range(5)]
@thing
def copier(s):
    k=s.col('#cfd4d8',.5);d_=s.col('#3a4048',.5);l=s.col('#7fd0ff',.4,0,.9);p=s.col('#f4f1e8',.9);s.box((0,0,0),(.66,.74,.60),k,.02).box((0,.76,0),(.68,.10,.62),d_,.02).box((0,.88,-.02),(.62,.06,.54),k,.02).box((.22,.93,.24),(.16,.02,.08),l,0).box((-.38,.52,0),(.14,.02,.34),d_,0).box((-.38,.54,0),(.12,.03,.28),p,0);[s.box((0,.12+.2*i,.302),(.5,.13,.004),d_,0) for i in range(3)]
@thing
def guardd(s):
    s.reg('f',0,0,120,110,lambda d,w,h:[d.rectangle([w*.1,h*.1,w*.9,h*.9],outline='#b08d4a',width=5),d.polygon([(w*.5,h*.22),(w*.68,h*.32),(w*.64,h*.62),(w*.5,h*.76),(w*.36,h*.62),(w*.32,h*.32)],fill='#b08d4a')],'#3c2a1e',.5);t=s.col('#5a3820',.35);k=s.col('#33241a',.6);s.box((0,0,0),(.96,1.0,.60),{'f':'f','*':k},.02).box((0,1.0,0),(1.02,.05,.7),t,.014);l=s.col('#ff8a2a',.4,0,1.);s.box((.3,1.05,0),(.1,.05,.06),l,.01)
@thing
def archp(s):
    k=s.col('#b9c0c6',.4,.3);d_=s.col('#2a2f35',.5);l=s.col('#39ff9a',.4,0,1.);s.box((0,0,0),(.16,1.62,.74),k,.03).box((0,0,0),(.28,.04,.8),d_,.01).box((-.085,.3,0),(.006,1.0,.05),l,0).box((.085,.3,0),(.006,1.0,.05),l,0)
@thing
def dump(s):
    s.reg('f',0,0,200,110,lambda d,w,h:[[d.line([w*i/7,h*.05,w*i/7,h*.95],fill='#1c3326',width=8) for i in range(1,7)],d.rectangle([w*.36,h*.3,w*.64,h*.6],fill='#d9c24a')],'#35593f',.75,.2);k=s.col('#2d4c36',.75,.2);d_=s.col('#1d1f23',.7);n=2;s.loft([[[-.92,.14,.46],[.92,.14,.46]],[[-1.0,1.05,.56],[1.0,1.05,.56]]],'f',False,False).loft([[[.92,.14,-.46],[-.92,.14,-.46]],[[1.0,1.18,-.56],[-1.0,1.18,-.56]]],'f').loft([[[.92,.14,.46],[.92,.14,-.46]],[[1.0,1.05,.56],[1.0,1.18,-.56]]],k).loft([[[-.92,.14,-.46],[-.92,.14,.46]],[[-1.0,1.18,-.56],[-1.0,1.05,.56]]],k)
    for x in(-.5,.5):s.push(x,1.10,0,0,.11);s.box((0,0,0),(.97,.05,1.16),d_,.015);s.pop()
    [s.cyl((x-.03,.07,z),.07,.06,d_,8,ax='x') for x in(-.8,.8) for z in(-.36,.36)]
@thing
def treepot(s):
    s.reg('c',0,0,128,64,marble('','#6d6f70',4),'#8d8f8e',.85);d_=s.col('#3a2c20',.95);s.box((0,0,0),(1.0,.52,1.0),{'*':'c','d':None},.03).box((0,.50,0),(.84,.03,.84),d_,0)
@thing
def plantb(s):
    s.reg('c',0,0,200,64,lambda d,w,h:[marble('','#55585b',4)(d,w,h),d.rectangle([0,h*.80,w,h*.88],fill='#f08a1c')],'#777b7e',.8);d_=s.col('#33261b',.95);s.box((0,0,0),(2.2,.56,.6),{'*':'c','d':None},.02).box((0,.54,0),(2.08,.03,.48),d_,0)
@thing
def palletw(s):
    s.reg('w',0,0,128,40,wood('','#5a3d20'),'#a07845',.9);[s.box((0,0,z),(1.2,.10,.1),'w',.006) for z in(-.5,0,.5)];[s.box(((i-2.5)*.205,.10,0),(.16,.025,1.16),'w',.004) for i in range(6)]
@thing
def stanch(s):
    b=s.col('#c79a4a',.25,.95);k=s.col('#25282d',.5);s.cyl((0,0,0),.16,.02,k,14).cyl((0,.02,0),.025,.92,b,8).cyl((0,.94,0),.04,.05,b,8)
@thing
def belt(s):
    r=s.col('#b5372c',.7);s.box((0,.80,0),(1.0,.055,.012),r,0)
@thing
def cone(s):
    o=s.col('#e8641c',.6);w_=s.col('#f1f1ec',.6);k=s.col('#1f2125',.8);s.box((0,0,0),(.34,.03,.34),k,.006).cyl((0,.03,0),.13,.20,o,12,.085,cap=0).cyl((0,.23,0),.085,.12,w_,12,.055,cap=0).cyl((0,.35,0),.055,.12,o,12,.025)
@thing
def bollard(s):
    k=s.col('#30353c',.5,.5);o=s.col('#ffb04a',.4,0,1.);s.cyl((0,0,0),.09,.70,k,12).cyl((0,.70,0),.085,.07,o,12,cap=0).cyl((0,.77,0),.10,.05,k,12)
@thing
def board(s):
    s.reg('f',0,0,200,110,lambda d,w,h:[d.line([w*.1,h*.8,w*.3,h*.4,w*.5,h*.6,w*.8,h*.2],fill='#d8402f',width=6),d.rectangle([w*.6,h*.55,w*.85,h*.8],outline='#2d5a86',width=5),*[d.line([w*.08,h*(.12+.08*i),w*.36,h*(.12+.08*i)],fill='#3a4048',width=4) for i in range(3)]],'#eef1f2',.3,0,0,.03,.02);k=s.col('#8b929a',.4,.7);s.push(0,.62,0,0,-.08);s.box((0,0,0),(1.5,.94,.03),{'f':'f','*':k},.0);s.pop();[s.box((x,0,z),(.03,1.0,.03),k,0) for x in(-.7,.7) for z in(-.2,.14)]
@thing
def tvw(s):
    s.reg('s',0,0,220,126,lambda d,w,h:[d.rectangle([0,h*.72,w,h],fill='#d8402f'),d.rectangle([w*.04,h*.78,w*.55,h*.92],fill='#fff4e0'),d.ellipse([w*.55,h*.1,w*.9,h*.64],fill='#2d6f9a'),d.rectangle([w*.06,h*.12,w*.45,h*.28],fill='#d8f0ff')],'#14384f',.3,0,1.);k=s.col('#111317',.3);s.box((0,0,0),(1.4,.82,.05),{'f':'s','*':k},0)
@thing
def device(s):
    s.reg('t',0,0,120,60,lambda d,w,h:[d.rectangle([w*.05,h*.12,w*.95,h*.88],fill='#180806'),d.text((w*.12,h*.2),'02:00',font=font(int(h*.5)),fill='#ff4a2a')],'#180806',.3,0,1.);y=s.col('#e0a020',.5);k=s.col('#23272d',.5,.4);m=s.col('#8b929a',.3,.9);o=s.col('#ff6a1c',.4,0,1.);r=s.col('#a5342a',.6);b=s.col('#2d5a86',.6);s.box((0,0,0),(.78,.22,.48),k,.03).box((0,.02,0),(.80,.05,.50),y,.01).box((-.17,.22,.10),(.36,.10,.18),{'f':'t','t':'t','*':k},.0)
    for i in range(4):s.cyl((-.32+.0,.30,-.18+.11*i) if 0 else (-.34,.30,-.14+.10*i),.045,.30,[r,m,r,m][i],10,ax='x')
    s.cyl((.24,.22,-.08),.11,.16,m,14).cyl((.24,.38,-.08),.085,.03,o,14).cyl((.36,.22,.16),.012,.42,m,6).cyl((.36,.64,.16),.02,.03,o,6);[s.box((-.05+.09*i,.225,-.20),(.02,.09,.04),[r,b,y][i%3],0) for i in range(4)];s.box((0,.22,.22),(.3,.05,.03),m,.01)
@thing
def drone(s):
    k=s.col('#24282e',.5,.3);d_=s.col('#101215',.8);o=s.col('#ffa030',.4,0,1.);s.box((0,.05,0),(.18,.08,.26),k,.02).box((0,.13,.02),(.10,.03,.14),s.col('#f0a02a',.5),.01).box((0,.085,.132),(.08,.025,.006),o,0);[s.cyl((x-(.05 if x<0 else 0),.06,z),.06,.05,d_,10,ax='x') for x in(-.10,.10) for z in(-.09,.09)];s.cyl((.06,.13,-.09),.004,.16,k,5)
@thing
def shieldp(s):
    s.reg('f',0,0,120,110,lambda d,w,h:[d.rectangle([w*.05,h*.05,w*.95,h*.95],outline='#0d0f12',width=6),d.rectangle([w*.32,h*.10,w*.68,h*.26],fill='#5a8296'),d.rectangle([w*.1,h*.40,w*.9,h*.52],fill='#f0a02a'),[d.polygon([(w*(.1+.1*i),h*.52),(w*(.14+.1*i),h*.40),(w*(.19+.1*i),h*.40),(w*(.15+.1*i),h*.52)],fill='#15171a') for i in range(8)]],'#2a2f36',.5,.4);k=s.col('#30363e',.5,.5);s.box((0,.02,0),(.56,1.08,.05),{'f':'f','b':'f','*':k},.012);[(s.push(x*.28,0,-.0,x*.32),s.box((x*.16,.02,-.0),(.33,1.04,.045),{'*':k},.012),s.pop()) for x in(-1,1)];s.box((0,0,-.18),(.05,.05,.40),k,.01).push(0,.0,-.36,0,.33);s.box((0,0,0),(.05,.85,.04),k,.008);s.pop()
@thing
def planks(s):# barricade 1.5 wide, 1.6 high; the page stretches it to the opening
    s.reg('w',0,0,200,40,wood('','#5a3d20',6),'#a87c48',.9);s.reg('v',0,42,200,40,wood('','#4a3018',12),'#8a6238',.9);m=s.col('#8b929a',.4,.8)
    for i,(y,r,k) in enumerate(((.06,.02,'w'),(.36,-.03,'v'),(.66,.04,'w'),(.95,-.02,'v'),(1.24,.03,'w'))):
        s.push(0,y,.03*(i%2),0,0,r);s.box((0,0,0),(1.0,.25,.04),{'*':k},.006);[s.cyl((x,.12,.02),.012,.012,m,6,ax='z') for x in(-.44,.44)];s.pop()
    for x in(-.36,.34):s.push(x,0,.07,0,0,.05*x);s.box((0,.02,0),(.11,1.52,.035),'v',.006);s.pop()
@thing
def steelb(s):
    s.reg('f',0,0,200,200,lambda d,w,h:[[d.line([w*.03,h*q,w*.97,h*q],fill='#262a30',width=8) for q in(.25,.5,.75)],[d.ellipse([w*x-6,h*y-6,w*x+6,h*y+6],fill='#aab2ba') for x in(.05,.35,.65,.95) for y in(.06,.31,.44,.69,.94)],[d.polygon([(w*(.0+.12*i),h*.62),(w*(.06+.12*i),h*.52),(w*(.12+.12*i),h*.52),(w*(.06+.12*i),h*.62)],fill='#e0a020') for i in range(8)]],'#59616b',.45,.7);k=s.col('#3a4048',.5,.6);s.box((0,.02,0),(1.0,1.56,.05),{'f':'f','b':'f','*':k},.01);[(s.push(x,.0,.36,0,-.30),s.box((0,0,0),(.06,1.1,.06),k,.01),s.pop(),s.box((x,0,.2),(.07,.05,.42),k,.01)) for x in(-.3,.3)]
@thing
def charge(s):
    k=s.col('#2b3036',.6);o=s.col('#ff8a2a',.4,0,1.);y=s.col('#e0a020',.5);s.box((0,0,0),(.05,.95,.04),k,.008);[s.box((0,.12+.33*i,.02),(.14,.12,.05),y,.01) for i in range(3)];s.box((0,.5,.05),(.08,.07,.02),o,.004)
@thing
def leaf(s):# door leaf 1 wide 1.6 high, hinge at x=0
    s.reg('f',0,0,110,190,lambda d,w,h:[wood('','#4a2c18',9)(d,w,h),d.rectangle([w*.14,h*.10,w*.86,h*.44],outline='#3a2212',width=6),d.rectangle([w*.14,h*.54,w*.86,h*.90],outline='#3a2212',width=6)],'#7a4c2c',.5);e=s.col('#4a2e1a',.5);t=s.col('#2a1c12',.8);m=s.col('#d0b070',.25,.95);s.box((.5,.01,0),(1.0,1.59,.05),{'f':'f','b':'f','t':t,'*':e},.006);[s.box((.90,.86,z),(.12,.025,.025),m,.006) for z in(-.055,.055)];[s.box((.92,.80,z),(.05,.18,.012),m,0) for z in(-.03,.03)]
@thing
def leafg(s):# glass and steel leaf for the bank entrance
    s.reg('f',0,0,110,190,lambda d,w,h:[d.rectangle([0,0,w,h],fill='#39424a'),d.rectangle([w*.10,h*.06,w*.90,h*.90],fill='#86a9b8'),d.polygon([(w*.2,h*.9),(w*.5,h*.06),(w*.66,h*.06),(w*.36,h*.9)],fill='#a9c8d4'),d.rectangle([w*.1,h*.5,w*.9,h*.54],fill='#f0a02a')],'#39424a',.2,.4);e=s.col('#39424a',.35,.8);m=s.col('#d0d6dc',.2,.95);s.box((.5,.01,0),(1.0,1.59,.05),{'f':'f','b':'f','*':e},.006);[s.box((.88,.55,z),(.03,.6,.03),m,.01) for z in(-.06,.06)]
@thing
def slat(s):# one strip of the roller gate, 1 wide .2 high
    s.reg('f',0,0,128,24,lambda d,w,h:[d.line([0,h*.15,w,h*.15],fill='#c9d0d6',width=4),d.line([0,h*.85,w,h*.85],fill='#4a5058',width=6)],'#8b939b',.5,.5);s.box((0,0,0),(1.0,.195,.05),'f',.01)
@thing
def rug(s):pass
def carbody(s,body,dark,L=4.3,W=1.82,H=1.42,police=0,suv=0):
    g=s.col('#141a20',.12,.2);k=s.col('#15171a',.7);m=s.col('#9aa2aa',.25,.9);hl=s.col('#e8f2ff',.2,0,.5);tl=s.col('#c0281c',.3,0,.4);b=s.col(body,.28,.35);b2=s.col(dark,.4,.3)
    n=13;zs=np.array([-1,-.965,-.86,-.62,-.42,-.30,0,.24,.40,.62,.86,.965,1])*L/2 # rear .. front
    top=[.62,.80,.90,.93,.94,.95,.95,.95,.93,.86,.78,.70,.52] if not suv else [.80,.98,1.04,1.05,1.05,1.05,1.05,1.05,1.04,1.0,.95,.86,.66];wd=[.80,.90,.97,1,1,1,1,1,1,.99,.96,.88,.76];P=[]
    for z,t,w in zip(zs,top,wd):
        w=w*W/2;P.append([[-w*.96,.24,z],[-w,.42,z],[-w,.62*t/.95,z],[-w*.95,t*.93,z],[-w*.72,t,z],[0,t+.02,z],[w*.72,t,z],[w*.95,t*.93,z],[w,.62*t/.95,z],[w,.42,z],[w*.96,.24,z]])
    s.loft(P,b,False,True);P=np.array(P);[s.loft([q,np.tile(q.mean(0),(11,1))],b2,False,bool(e)) for q,e in((P[0],1),(P[-1],0))]
    # glass house
    zz=[-.70,-.40,.10,.50] if not suv else [-.93,-.80,.06,.46];hh=H;base=top[3];Q=[];q=W/2
    for z,y,w in((zz[0]*L/2,base-.02,.86),(zz[1]*L/2,hh-.03,.70),(zz[2]*L/2,hh,.70),(zz[3]*L/2,base-.02,.86)):Q.append((z,y,w*q))
    A=[[[-w,y,z],[w,y,z]] for z,y,w in Q];s.loft(A,g,False,True)
    for sg in(-1,1):
        T=np.array([[sg*.90*q,base-.03,Q[0][0]+.05],[sg*.90*q,base-.03,Q[3][0]-.05],[sg*Q[2][2],hh,Q[2][0]],[sg*Q[1][2],hh-.03,Q[1][0]]]);s.mesh(T,[[sg,.35,0]]*4,s.uv(g,np.zeros(4)+.5,np.zeros(4)+.5),[(0,1,2),(0,2,3)] if sg<0 else [(0,2,1),(0,3,2)]);s.push(sg*.80*q,0,0);s.box((0,base-.04,(Q[1][0]+Q[2][0])/2+.1),(.03,hh-base+.02,.06),b2,0);s.pop()
        s.box((sg*(q+.06),base-.04,Q[3][0]-.25),(.16,.12,.08),b,.03)
    y=hh+.004;s.box((0,hh-.035,(Q[1][0]+Q[2][0])/2),(1.36*q,.05,Q[2][0]-Q[1][0]-.04),b,.02)
    for z in(-.62*L/2,.63*L/2):
        for sg in(-1,1):s.cyl((sg*q*.985-(.0 if sg<0 else .22),.33,z),.33,.22,k,16,ax='x',cap=2);s.cyl((sg*(q+.004)-(.0 if sg>0 else .0),.33,z),.20,.006*sg if sg>0 else -.006,m,10,ax='x',cap=2)
    for sg in(-1,1):s.box((sg*q*.62,.58,L/2-.06),(.36,.13,.06),hl,.02).box((sg*q*.64,.66,-L/2+.05),(.34,.12,.06),tl,.02)
    s.box((0,.36,L/2-.03),(.9,.16,.05),k,.01)
    if police:
        r=s.col('#ff8a1c',.4,0,1.);u=s.col('#3b8cff',.4,0,1.);o=s.col('#f0a02a',.45);s.box((0,hh+.0,-.05),(1.0,.05,.26),k,.01).box((-.27,hh+.05,-.05),(.44,.08,.2),r,.02).box((.27,hh+.05,-.05),(.44,.08,.2),u,.02);[s.box((sg*(q+.004),.60,0),(.008,.12,L*.62),o,0) for sg in(-1,1)];s.box((0,top[8]+.022,1.35),(.5,.006,.9),o,0)
@thing
def carA(s):carbody(s,'#7d2f28','#4a1c18')
@thing
def carB(s):carbody(s,'#8f979c','#4d5357')
@thing
def carP(s):carbody(s,'#1d2025','#121417',4.7,1.88,1.62,1,1)
@thing
def van(s):
    def side(d,w,h):d.rectangle([0,h*.62,w,h*.70],fill='#c79a4a');d.rounded_rectangle([w*.36,h*.18,w*.66,h*.5],10,outline='#c79a4a',width=6);d.text((w*.40,h*.26),'KASSA',font=font(int(h*.14)),fill='#c79a4a')
    s.reg('s',0,0,220,100,side,'#3d4a44',.4,.3);s.reg('t',0,102,220,80,lambda d,w,h:[d.line([w*i/9,6,w*i/9,h-6],fill='#2d3833',width=6) for i in range(1,9)],'#45534c',.45,.3);b=s.col('#3d4a44',.4,.3);g=s.col('#141a20',.12,.2);k=s.col('#15171a',.7);m=s.col('#9aa2aa',.25,.9);hl=s.col('#e8f2ff',.2,0,.5);tl=s.col('#c0281c',.3,0,.4)
    s.push(0,0,0,math.pi/2);s.box((-.50,.36,0),(3.9,1.74,1.96),{'f':'s','b':'s','t':'t','*':b},.06);s.pop()
    # cab: towards +z
    z0=1.42;s.loft([[[-.95,.36,z0],[-.95,1.15,z0],[-.90,2.0,z0],[.90,2.0,z0],[.95,1.15,z0],[.95,.36,z0]],[[-.95,.36,2.0],[-.95,1.15,2.0],[-.84,1.96,1.78],[.84,1.96,1.78],[.95,1.15,2.0],[.95,.36,2.0]],[[-.92,.36,2.48],[-.92,1.02,2.44],[-.86,1.12,2.22],[.86,1.12,2.22],[.92,1.02,2.44],[.92,.36,2.48]]],b,False,False,None,0);s.mesh([[-.80,1.17,2.19],[.80,1.17,2.19],[.76,1.90,1.86],[-.76,1.90,1.86]],[[0,.45,.9]]*4,s.uv(g,np.zeros(4)+.5,np.zeros(4)+.5),[(0,1,2),(0,2,3)]);s.mesh([[-.92,.36,2.48],[.92,.36,2.48],[.92,1.02,2.45],[-.92,1.02,2.45]],[[0,0,1]]*4,s.uv(b,np.zeros(4)+.5,np.zeros(4)+.5),[(0,1,2),(0,2,3)])
    for sg in(-1,1):s.mesh([[sg*.945,1.2,1.52],[sg*.945,1.2,2.0],[sg*.875,1.86,1.80],[sg*.90,1.86,1.52]],[[sg,.1,0]]*4,s.uv(g,np.zeros(4)+.5,np.zeros(4)+.5),[(0,2,1),(0,3,2)] if sg>0 else [(0,1,2),(0,2,3)]);s.box((sg*.68,.62,2.46),(.3,.16,.05),hl,.02).box((sg*.80,.6,-2.46),(.16,.34,.03),tl,.01).box((sg*1.06,1.2,1.95),(.14,.24,.08),k,.03);[s.cyl((sg*.97-(.0 if sg<0 else .24),.38,z),.38,.24,k,16,ax='x',cap=2) or 1 for z in(-1.55,1.65)];[s.cyl((sg*.975,.38,z),.22,.006*sg,m,10,ax='x',cap=2) for z in(-1.55,1.65)]
    s.box((0,.38,2.47),(1.0,.16,.04),k,.01)
if __name__=='__main__':
    for n in sys.argv[2:] or D:
        if n=='rug':continue
        s=K(n);D[n](s);s.done(OUT)
