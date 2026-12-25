# the ten people of BLACK SECTOR. python3 tool/squad.py out [ids]
from man import *
from PIL import ImageDraw,ImageFont
RD=np.radians
def mixc(a,b,k):k=np.asarray(k)[...,None] if np.ndim(k) else k;return a*(1-k)+b*k
def tex(f,cache={}):
    if f not in cache:cache[f]=np.asarray(Image.open(f).convert('RGBA'),np.float32)/255
    return cache[f]
def samp(a,u,v):h,w=a.shape[:2];x=(u*w-.5).clip(0,w-1.001);y=((1-v)*h-.5).clip(0,h-1.001);i=x.astype(int);j=y.astype(int);fx=(x-i)[:,None];fy=(y-j)[:,None];return (a[j,i]*(1-fx)+a[j,i+1]*fx)*(1-fy)+(a[j+1,i]*(1-fx)+a[j+1,i+1]*fx)*fy
def sst(a,b,x):t=np.clip((x-a)/(b-a),0,1);return t*t*(3-2*t)
PATCH={}
def patch(k):# small pictures: signs of the teams, words
    if k in PATCH:return PATCH[k]
    S=256;i=Image.new('RGBA',(S,S),(0,0,0,0));d=ImageDraw.Draw(i);t,c,b=(k.split('|')+['#ffffff','#20242a'])[:3];bg=tuple((hx(b)*255).astype(int));fg=tuple((hx(c)*255).astype(int));d.rectangle([0,0,S,S],fill=bg)
    if t=='wolf':d.polygon([(128,232),(60,150),(46,34),(96,86),(128,74),(160,86),(210,34),(196,150)],fill=fg);d.polygon([(84,132),(116,150),(96,160)],fill=bg);d.polygon([(172,132),(140,150),(160,160)],fill=bg);d.polygon([(128,214),(112,184),(144,184)],fill=bg)
    elif t=='raven':d.polygon([(20,120),(92,76),(150,88),(236,40),(206,110),(226,120),(190,146),(200,166),(150,176),(120,224),(112,176),(70,160),(84,132)],fill=fg);d.ellipse([88,94,104,110],fill=bg)
    elif t=='plus':d.rectangle([104,40,152,216],fill=fg);d.rectangle([40,104,216,152],fill=fg)
    elif t=='bolt':d.polygon([(150,16),(64,142),(120,142),(100,240),(196,104),(136,104)],fill=fg)
    elif t=='snake':d.line([(60,220),(60,160),(130,150),(196,130),(190,80),(120,84),(70,60),(120,30),(170,40)],fill=fg,width=26,joint='curve');d.ellipse([150,18,200,62],fill=fg)
    else:
        f=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',20)
        z=20
        while z<230 and d.textlength(t,font=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',z+4))<S*.92:z+=4
        f=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',z);im=Image.new('RGBA',(S,z+z//3),bg+(255,));ImageDraw.Draw(im).text((S/2,(z+z//3)/2),t,font=f,fill=fg,anchor='mm');i.paste(im.resize((S,int(S*.86))),(0,int(S*.07)))
    PATCH[k]=np.asarray(i,np.float32)/255;return PATCH[k]
STEEL=hx('#8d959c')
def paintm(M,m,e):
    P=e['P'];N=e['N'];n=len(P);ed=e['e'];S=e['S'];T=e['T'];L=M.look;W=M.W;sd=M.seed
    big=fb(P/W,7,sd,3)
    def cloth(c,camo=None,fold=1.,fr=13):
        c=np.broadcast_to(hx(c) if isinstance(c,str) else c,(n,3)).astype(np.float32)
        if camo:
            q=fb(P/W*[1,1.5,1],11,sd+5,3);q2=fb(P/W*[1,1.6,1],17,sd+9,3);c=mixc(c,hx(camo[0]),sst(.50,.53,q));c=mixc(c,hx(camo[1]),sst(.57,.60,q2))
            if len(camo)>2:c=mixc(c,hx(camo[2]),sst(.62,.65,fb(P/W*[1,1.3,1],14,sd+31,3)))
        r=np.abs(fb(P/W*[1,.75,1],fr,sd+3,2)*2-1);r2=np.abs(fb(P/W*[.7,1.5,.7],fr*2.1,sd+13,2)*2-1);f=(1-r)**3;f2=(1-r2)**4;w=fb(P,420,sd,1)-.5;return c*(.80+.34*big+.20*(f-.35)+.10*w)[:,None],(f*.0052+f2*.0022)*fold,np.full(n,.10)
    if m=='_head':
        a=samp(tex(P0+M.id+'.webp'),S,T)[:,:3];ey=M.eye;y=(P[:,1]-ey[1])/W;z=P[:,2]-M.hc[2];x=P[:,0]/W;fr=sst(0,.05,z);lm=a@np.array([.3,.59,.11],np.float32)
        a=np.clip((a-.5)*1.12+.47,0,1);a=mixc(a,a*np.array([1.05,.80,.72]),.55*sst(.55,.7,fb(P/W,26,sd,2))*fr*(y<-.01)*(y>-.075));a=a*(1-.28*np.exp(-((y-.004)/.016)**2)*np.exp(-((np.abs(x)-.033)/.024)**2)*fr)[:,None]
        h=np.zeros(n);g=np.full(n,.34);b=L.get('beard')
        if b:# beard: cheeks, chin, moustache
            q=np.maximum(sst(-.058,-.078,y)*sst(-.13,-.10,y),np.exp(-((y+.052)/.007)**2)*sst(.040,.028,np.abs(x))*.9)*sst(-.055,.01,z);q*=1-np.exp(-((y+.068)/.0075)**2)*sst(.030,.022,np.abs(x))*.95;q=np.maximum(q,sst(.052,.062,np.abs(x))*sst(-.03,-.05,y)*sst(-.13,-.10,y)*sst(-.04,.0,z));st=fb(P*[1,.35,1],520,sd,2);q=np.clip(q*b[1]*(.72+.7*st),0,.95);a=mixc(a,hx(b[0])*(.7+.6*st[:,None]),q);h=q*st*.003;g=g*(1-q)+.12
        for c,y0,y1,x0,x1 in L.get('war',[]):q=sst(y0-.003,y0+.003,y)*sst(y1+.003,y1-.003,y)*sst(x0-.003,x0+.003,np.abs(x))*sst(x1+.003,x1-.003,np.abs(x))*fr;a=mixc(a,hx(c),q*(.55+.5*fb(P,90,sd,2)).clip(0,.93))
        if L.get('scar'):q=np.exp(-((x-.040-.25*(y-.0))/.0022)**2)*sst(-.055,-.045,y)*sst(.045,.035,y)*fr;a=mixc(a,np.array([.86,.58,.50]),q*.85);h=h-q*.0015
        if L.get('lips') and 1:q=0
        if L.get('bala'):
            k=np.maximum(sst(.024,.030,y),sst(-.024,-.030,y));k=np.maximum(k,sst(.058,.066,np.abs(x)));k=np.maximum(k,1-fr);c=cloth(L['bala'],None,.7,20);rib=np.sin(P[:,1]/W*900)*.5+.5;a=mixc(a,c[0]*(.88+.16*rib[:,None]),k);h=c[1]*k+k*.002;g=g*(1-k)+.06*k
        nk=sst(-.135,-.150,y)
        if L.get('neck'):c=cloth(L['neck'],None,.8);a=mixc(a,c[0],nk);h=h+nk*c[1]
        return a,h,g
    if m in('_eyes','_teeth'):a=samp(tex(P0+M.id+'.webp'),S,T)[:,:3];return a*(1.12 if m=='_eyes' else .9),np.zeros(n),np.full(n,.95 if m=='_eyes' else .4)
    if m=='_skin_win':a=samp(tex(P0+M.id+'.webp'),S,T)[:,:3];return a,np.zeros(n),np.full(n,.3)
    if m=='_hair':
        a=samp(tex(P0+M.id+'h.webp'),S,T);c=a[:,:3];l=c@np.array([.3,.59,.11],np.float32)
        if L.get('hairc'):d,li=map(hx,L['hairc']);q=l/max(1e-3,np.percentile(l[a[:,3]>.5],92));c=mixc(d[None]*np.ones((n,1)),li[None],np.clip(q,0,1.15)**1.2)
        else:c=np.clip(c*1.25,0,1)
        return c,np.zeros(n),np.full(n,.4),a[:,3]
    if m=='_jacket':
        ax=np.abs(P[:,0]);ux=M.J['Luarm'][0];ue=M.J['Lfarm'];u0=M.J['Luarm'];hd=M.J['Lhand'];Q=P.copy();Q[:,0]=ax;d1=ue-u0;t1=((Q-u0)@d1)/(d1@d1);d2=hd-ue;t2=((Q-ue)@d2)/(d2@d2);arm=sst(ux*.86,ux*1.02,ax);c,h,g=cloth(L['top'],L.get('camo'),1.);s,h2,_=cloth(L.get('sleeve',L['top']),L.get('scamo',L.get('camo') if 'sleeve' not in L else None),1.25);c=mixc(c,s,arm);h=h*(1-arm)+h2*arm
        # seams of the shoulder, cuffs, elbow
        for q,w_ in((np.abs(ax-ux*.93)/W,.0022),):k=np.exp(-(q/w_)**2);c=c*(1-.45*k)[:,None];h=h-k*.002
        cu=arm*sst(.80,.82,t2);c=mixc(c,c*.62,cu);h=h+cu*.0025*(np.sin(t2*420)>0)
        el=arm*np.exp(-(((t2-.06)/.13)**2))*sst(.0,-.03,Q[:,2]-ue[2]);c=mixc(c,c*.66,sst(.35,.45,el));h=h+sst(.35,.45,el)*.003
        ac=hx(L['acc']);rg=(t1>.30)&(t1<.40)&(arm>.5)
        if L.get('band',1):c=mixc(c,ac,rg*.95);h=h+rg*.002
        side=(e['P'][:,0]>0)
        if L.get('sign'):# a patch on both upper arms
            up=nz(np.array([d1[1],-d1[0],0]));v=(t1-.47)/.24;cen=u0+d1*.6;r=Q-u0-d1*t1[:,None];u=np.arctan2(r[:,2],r@(-up if up[1]<0 else up));u=u/1.2+.5;k=(u>0)&(u<1)&(v>0)&(v<1)&(arm>.5);p=samp(patch(L['sign']),np.where(side,1-u,u).clip(0,1),(1-v).clip(0,1));c=np.where(k[:,None],mixc(c,p[:,:3]*(.86+.2*big[:,None]),p[:,3]*.96),c);h=h+k*.0016
        if L.get('zip'):k=np.exp(-(P[:,0]/W/.004)**2)*(N[:,2]>.2)*(1-arm);c=mixc(c,hx(L['zip']),k);h=h+k*.002
        if L.get('yoke'):k=(1-arm)*sst(M.J['sp3'][1]+.075*W,M.J['sp3'][1]+.080*W,P[:,1]);c=mixc(c,cloth(L['yoke'])[0],k)
        if L.get('stripe'):k=((np.abs(u0[1]+0-P[:,1])>9)|((t1>.02)&(arm>.5)&(np.abs(P[:,2]-(u0[2]+(ue[2]-u0[2])*t1))<.016*W)&(N[:,1]>0)));c=mixc(c,hx(L['stripe']),k*.95)
        return c,h,g+(.30 if L.get('leather') else 0)
    if m=='_snowp':
        c,h,g=cloth(L['leg'],L.get('lcamo',L.get('camo')),1.25,11);ax=np.abs(P[:,0]);x0=M.J['Lthigh'][0]+(M.J['Lfoot'][0]-M.J['Lthigh'][0])*np.clip((M.J['Lthigh'][1]-P[:,1])/(M.J['Lthigh'][1]-M.J['Lfoot'][1]),0,1);k=np.exp(-((P[:,2]-M.J['Lthigh'][2]-.004)/W/.0025)**2)*(ax>x0);c=c*(1-.45*k)[:,None];h=h-k*.002;ky=M.J['Lshin'][1];k=sst(.10,.085,np.abs(P[:,1]-ky-.01)/W)*sst(-.01,.012,P[:,2]-M.J['Lshin'][2]);c=mixc(c,c*.72,k);h=h+k*.002
        if L.get('lstripe'):k=(np.abs(P[:,2]-M.J['Lthigh'][2])<.014*W)&(ax>x0);c=mixc(c,hx(L['lstripe']),k*.9)
        return c,h,g
    if m=='_gloves':
        c,h,g=cloth(L.get('glove','#24272b'),None,.5,40);kn=M.J['LfgA'];Q=P.copy();Q[:,0]=np.abs(P[:,0]);k=np.exp(-(((Q-kn)**2).sum(1)/(.028*W)**2));c=mixc(c,hx(L.get('glove2','#3a3f45')),sst(.35,.5,k));h=h+sst(.35,.5,k)*.004;return c,h,g+.1
    if m=='_boots':
        c,h,g=cloth(L.get('boot','#26221e'),None,.6,24);y=P[:,1]/W;so=sst(.034,.030,y);c=mixc(c,hx('#141312'),so);h=h+so*.004*((np.sin(P[:,2]*420)>.2)*1);la=sst(.05,.07,y)*(N[:,2]>.25);k=la*(np.sin(y*330+np.abs(P[:,0]-np.sign(P[:,0])*M.J['Lfoot'][0])*160)>.55);c=mixc(c,hx('#5a5148'),k*.8);h=h+k*.002;top=np.exp(-((y-.055)/.004)**2);return c*(1-.35*top)[:,None],h,g+.22
    q=M.pal[m];kind,c=q[0],hx(q[1]);o=q[2] if len(q)>2 else {}
    if kind=='cloth':
        r=cloth(c,o.get('camo'),o.get('fold',.8),o.get('fr',16));k=np.exp(-((ed-.006)/.0016)**2)*(np.sin((S+T)*900)>-.2)*o.get('st',.6);return mixc(r[0]*(1-.18*np.exp(-(ed/.004)**2))[:,None],np.minimum(1,c*1.5+.08),k*.35),r[1]-k*.001,r[2]
    if kind=='nylon':# webbing in rows
        w=fb(P,300,sd,1)-.5;b=c*(.84+.30*big+.12*w)[:,None];h=np.zeros(n)
        if o.get('molle',1):
            y=(T/.026)%1;x=(S/.038)%1;row=sst(.18,.24,y)*sst(.82,.76,y);k=sst(.012,.018,ed);b=mixc(b,b*1.20,row*k*.8);h=h+row*k*.0022;st=(np.abs(x-.5)>.46)*row*k;b=mixc(b,b*.55,st);gap=(1-row)*k;b=b*(1-.22*gap)[:,None]
        k=np.exp(-((ed-.0055)/.0013)**2)*(np.sin((S+T)*800)>-.3);b=mixc(b,b*1.45,k*.5);b=b*(1-.3*np.exp(-(ed/.003)**2))[:,None];return b,h+sst(0,.004,ed)*.001,np.full(n,.08)
    if kind=='strap':x=(ed-.004)/.0012;k=np.exp(-x*x)*(np.sin((S+T)*900)>-.2);return mixc(c*(.85+.3*big)[:,None],np.minimum(1,c*1.6+.05),k*.45),sst(0,.004,ed)*.001,np.full(n,.12)
    if kind in('hard','metal'):# painted plate with worn edges
        w=fb(P,60,sd,3);w2=fb(P,210,sd+3,2);b=c*(.88+.22*big+.08*(w2-.5))[:,None];k=sst(.0045*o.get('wear',1)*(w*2),0,e['cd'])*sst(.42,.6,w);b=mixc(b,STEEL if kind=='metal' or o.get('steel') else np.minimum(1,c*1.55+.12),k*.8);sc=sst(.80,.84,fb(P*[1,6,1],70,sd+7,2));b=mixc(b,np.minimum(1,c*1.5+.1),sc*.5);h=np.zeros(n)
        if o.get('line'):y=(T-e['H']*o['line']);k=np.exp(-(y/.0016)**2);b=b*(1-.5*k)[:,None];h=h-k*.0015
        if o.get('mid'):k=np.abs(S/e['W']-.5)<o['mid'][1]/2;b=mixc(b,hx(o['mid'][0])*(.86+.25*big)[:,None],k*sst(.70,.58,w))
        if o.get('band'):bc,a0,a1=o['band'];k=(T/e['H']>a0)&(T/e['H']<a1);b=mixc(b,hx(bc)*(.86+.25*big)[:,None],k*sst(.72,.60,w))
        if o.get('slot'):y=(T/o['slot'])%1;k=sst(.42,.50,np.abs(y-.5)+.08)*(N[:,1]>.6);b=b*(1-.55*k)[:,None];h=h-k*.003
        if o.get('vent'):y=(P[:,2]/o['vent'])%1;k=(np.abs(y-.5)<.27)*(np.abs(N[:,0])>.75)*sst(.004,.006,e['cd']);b=b*(1-.62*k)[:,None];h=h-k*.004
        if o.get('riv'):
            q=.022;k=((np.minimum(S,e['W']-S)-.014)**2+((T/.055%1-.5)*.055)**2);k=k<.0042**2;b=mixc(b,c*1.5+.06,k);h=h+k*.003
        return b,h,np.full(n,o.get('g',.5 if kind=='hard' else .75))
    if kind=='rubber':b=c*(.85+.3*big)[:,None];h=np.zeros(n);
    if kind=='rubber':
        if o.get('grip'):k=((S*120+T*120)%1<.5)^((S*120-T*120)%1<.5);h=k*.0012;b=b*(.86+.2*k)[:,None]
        return b*(1+.35*np.exp(-(ed/.003)**2))[:,None],h,np.full(n,o.get('g',.3))
    if kind=='leather':w=fb(P,90,sd,3);cr=np.abs(fb(P/W,60,sd+2,2)*2-1);b=c*(.78+.4*big)[:,None]*(1-.25*sst(.08,.0,cr))[:,None];k=sst(.007*(w*2),0,ed)*.55;return mixc(b,np.minimum(1,c*1.7+.08),k),-sst(.08,0,cr)*.001+(1-np.abs(fb(P/W,15,sd+3,2)*2-1))**3*.004*o.get('fold',1),np.full(n,.42)
    if kind=='glass':u=S/e['W'];v=T/e['H'];b=mixc(c*.35,c,sst(.0,1.,v+.25*np.sin(u*3)));k=sst(.05,.0,np.abs((u*.8+v*.5)%.62-.22)-.05)*.55;return mixc(b[...,:3] if b.ndim>1 else np.tile(b,(n,1)),np.array([1.,.98,.92]),k),np.zeros(n),np.full(n,1.)
    if kind=='hair':u=(S if o.get('ax','T')=='T' else T);w=fb(np.stack([u*900,0*u,(T if o.get('ax','T')=='T' else S)*22],1),1,sd,2);tw=np.sin((T/.030+S/e['W']*2)*math.pi*2)*.5+.5 if o.get('braid') else .6;b=c*(.45+.95*w+.25*tw)[:,None];return b,w*.0025+tw*.006*bool(o.get('braid')),np.full(n,.5)
    if kind=='patch':a=samp(patch(q[1]) if '|' in q[1] or 1 else 0,(S/e['W']).clip(0,1),(T/e['H']).clip(0,1));return a[:,:3]*(.86+.2*big)[:,None],np.zeros(n),np.full(n,.1)
    if kind=='roll':b=cloth(c,o.get('camo'),.6,20);u=T/e['H'];return b[0]*(.8+.3*np.sin(S/e['W']*40)**2)[:,None],b[1],b[2]
    if kind=='chain':
        u=(T/.030)%1;v=S/e['W'];od=((T/.030).astype(int)%2)==0;k=np.where(od,(np.abs(u-.5)<.42)&~((np.abs(u-.5)<.20)&(np.abs((v*2)%1-.5)<.20)),np.abs((v*2)%1-.5)<.22);b=mixc(c*.16,c*(.62+.55*np.sin(v*math.pi*4+.6)[:,None]),k*1.);return b,k*.004,np.full(n,.9)
    raise Exception(kind)
hx0=hx
def hx(c):return hx0(c) if c.startswith('#') else np.zeros(3,np.float32)
# ---------- gear ----------
I3=np.eye(3)
def side(q):return np.stack([[0,0,-q],[0,1,0],[q,0,0]],1).astype(float)# looks to +x (q=1) or -x
UPR=np.stack([[1,0,0],[0,0,-1],[0,1,0]],1).astype(float)# looks up
def helmet(M,mat,cup=None,nvg=1,rail='rail',strap='strapd',goggles=None,rim=None,off=.024):
    W=M.W;ey=M.eye[1]
    def r(a):return ey+W*(.040 if a<52 else .040+(.022-.040)*sst(52,75,a) if a<100 else .022+(-.052-.022)*sst(100,150,a))
    M.rim=rim or r;M.dome(M.rim,off*W,mat,nu=32,nv=8,sm=2.4,back=.006*W,top=.002);C,A,R,E=M.lastdome
    def on(a,el,d=0):# a place on the shell
        i=np.interp(math.radians(a),A,range(len(A)));e=math.radians(el);n=np.array([math.sin(math.radians(a))*math.cos(e),math.sin(e),math.cos(math.radians(a))*math.cos(e)]);j=int(round(i));k=np.interp(e,E[:,j],R[:,j]);p=C+n*(k+d);u=nz(np.array([0,1,0])-n*n[1]) if abs(n[1])<.98 else np.array([0,0,-1.]);return p,np.stack([np.cross(u,n),u,n],1)
    M.on=on
    if rail:
        for q in(1,-1):p,R_=on(90*q,18);M.pad(p-R_[:,2]*.004,R_,.125*W,.022*W,.013*W,rail,r=.005,w='head',den=.8);p,R_=on(90*q,40);
    if nvg:p,R_=on(0,33);M.pad(p-R_[:,2]*.004,R_,.040*W,.050*W,.012*W,rail or mat,r=.006,w='head');M.pad(p+R_[:,2]*.004,R_,.024*W,.026*W,.013*W,rail or mat,r=.004,w='head')
    p,R_=on(0,86);p,R_=on(180,55);M.pad(p-R_[:,2]*.004,R_,.070*W,.052*W,.007*W,'sigp',r=.004,w='head',n=2,m=2)
    p,R_=on(180,20);M.pad(p-R_[:,2]*.004,R_,.075*W,.045*W,.018*W,'pouch',r=.008,w='head')
    if strap:# chin strap
        for q in(1,-1):
            y0=M.rim(80);P=[];
            for t in np.linspace(0,1,9):
                y=y0+.004-(y0+.004-(ey-.108*W))*t;a=q*(74-52*sst(.35,1,t));c=np.array([0,y,M.hc[2]]);d=np.array([math.sin(math.radians(a)),0,math.cos(math.radians(a))]);rr=float(M.cast(c[None],d[None],M.headt)[0]);P.append((c+d*(rr+.003),d))
            M.ribbon([p for p,_ in P],[d for _,d in P],.014*W,strap,.004,'head')
    if cup:headset(M,cup,band=0)
    if goggles:goggle(M,goggles,on)
def headset(M,mat,band=1,y=None,big=1.):
    W=M.W;y=y or M.eye[1]-.012*W
    for q in(1,-1):
        p,_=M.hs(90*q,y);R=side(q);R=R@rot(0,.0,0);M.pad(p-R[:,2]*.010*W+[0,0,-.004*W],R,.058*W*big,.074*W*big,.040*W*big,mat,r=.016*W,w='head',n=3,m=3,bulge=.004);M.pad(p+R[:,2]*.026*W*big+[0,0,-.004*W],R,.034*W*big,.046*W*big,.007*W,'acc',r=.006,w='head',n=2,m=2)
    if band:
        P=[]
        for a in np.linspace(-90,90,17):
            e=math.radians(a);d=np.array([math.sin(e),math.cos(e),0]);c=np.array([0,M.eye[1]+.01*W,M.hc[2]-.004]);r=float(M.cast(c[None],d[None],M.headt)[0]);P.append((c+d*(r+(M.bandoff if hasattr(M,'bandoff') else .016)*W),d))
        M.ribbon([p for p,_ in P],[d for _,d in P],.030*W,mat,.010,'head')
    p,_=M.hs(-86,y-.03*W);e=np.array([-.018*W,M.eye[1]-.074*W,M.parts['head']['P'][:,2].max()-.018*W]);a=p+[-.012*W,0,.012];M.tube([a,a+[.0,-.018*W,.035*W],(a+e)/2+[-.022*W,-.028*W,.028*W],e+[-.022*W,0,-.004],e],[.0032*W]*4+[.0068*W],'rubber',6,w='head',caps=1)
def goggle(M,mat,on,el=22,strap='strapd'):# on the forehead part of the helmet
    W=M.W;G=[]
    for q in(1,-1):
        p,R=on(17*q,el);M.pad(p-R[:,2]*.004,R,.072*W,.056*W,.024*W,'rubber',r=.012,w='head',n=3,m=2);M.pad(p+R[:,2]*.014*W,R,.058*W,.042*W,.010*W,mat,r=.010,w='head',n=3,m=2)
    P=[on(a,el-(8*sst(60,150,abs(a)))) for a in np.linspace(34,326,26)];P=[on(((a+180)%360)-180,el-6*sst(60,150,min(a,360-a))) for a in np.linspace(34,326,26)];M.ribbon([p for p,_ in P],[r[:,2] for _,r in P],.026*W,strap,.004,'head')
def capn(M,mat,brim='brim',back=0,off=.014):
    W=M.W;ey=M.eye[1];M.rim=lambda a:ey+W*(.050-.050*sst(60,150,a));M.dome(M.rim,off*W,mat,nu=28,nv=7,sm=2.,top=.008*W,back=.004*W);C,A,R,E=M.lastdome;q=-1 if back else 1;a=np.radians(np.linspace(-58,58,11));P=[]
    y0=M.rim(0 if not back else 180)
    for t in(0,.0,.35,.7,1,1,.7,.35,0):
        row=[]
        for k,x in enumerate(a):
            r=float(np.interp(x if not back else (x+math.pi+math.pi)%(2*math.pi)-math.pi,A,R[0]));l=.078*W*t*(1-(x/1.05)**4*.75);row.append([math.sin(x)*(r+l*.55),y0+.006-.020*W*t-.030*W*(x/1.0)**2*t,C[2]+q*(math.cos(x)*r+l)])
        P.append(row)
    P=np.array(P);P[5:,:,1]-=.004;M.grid(P,brim,w='head',out=[0,y0-.002,C[2]+q*.13*W]);p=C+[0,R[-1].mean(),0];M.pad(p-[0,.002,0],UPR,.016*W,.016*W,.005*W,mat,r=.004,w='head',n=1,m=1)
def beanie(M,mat,fold,off=.016):
    W=M.W;ey=M.eye[1];M.rim=lambda a:ey+W*(.052-.052*sst(50,140,a));M.dome(M.rim,off*W,mat,nu=28,nv=7,sm=1.8,top=.014*W,back=.012*W);C,A,R,E=M.lastdome;G=[]
    for y,o in((-.002,-.006),(-.006,.006),(.004,.011),(.030,.011),(.036,.005),(.036,-.004)):G.append([[math.sin(x)*(R[0][i]+o*W+(.004*W if y>.01 else 0)),M.rim(abs(math.degrees(x)))+y*W,C[2]+math.cos(x)*(R[0][i]+o*W+(.004*W if y>.01 else 0))] for i,x in enumerate(A)])
    M.grid(G,fold,w='head',out=[0,ey,C[2]],ring=1)
def hood(M,mat,down=0,off=.034):
    W=M.W;ey=M.eye[1];jy=M.J['neck'][1]
    if down:# lies on the shoulders behind the neck
        A=np.radians(np.linspace(-150,150,29))+math.pi;c=np.array([0,jy-.005*W,M.J['neck'][2]]);G=[]
        for t in np.linspace(0,2*math.pi,10):
            row=[]
            for a in A:
                b=.5-.5*math.cos(a);b=1-b;b=(1-math.cos(a))/2;R0=.082*W+.030*W*b;rr=.024*W+.030*W*b;row.append([math.sin(a)*(R0+math.cos(t)*rr*.9),c[1]+.018*W+math.sin(t)*rr*.72+.010*W*b,c[2]+math.cos(a)*(R0+math.cos(t)*rr*1.1)])
            G.append(row)
        M.grid(G,mat,w={'sp3':.75,'neck':.25},out=c+[0,.0,-.085*W]);return
    low=jy+.030*W;M.rim=lambda a:ey+W*(.076) if a<34 else (ey+.076*W)+(low-ey-.076*W)*sst(34,66,a);M.dome(M.rim,off*W,mat,nu=40,nv=9,sm=1.9,back=.022*W,top=.012*W,lip=.9);C,A,R,E=M.lastdome;i=np.where(np.abs(np.degrees(A))<72)[0];P=[C+np.array([math.sin(A[j])*math.cos(E[0,j]),math.sin(E[0,j]),math.cos(A[j])*math.cos(E[0,j])])*(R[0,j]-.002) for j in i];M.tube(P,[.0085*W]*len(P),mat,7,w='head',caps=1)
def scarf(M,mat,n=3,w=.045,r=.105,dy=0):
    W=M.W;c=np.array([0,M.J['neck'][1]-.018*W+dy*W,M.J['neck'][2]-.004]);R_=np.random.default_rng(M.seed)
    for k in range(n):
        A=np.linspace(0,2*math.pi,25);ph=R_.random()*6;P=[[math.sin(a)*W*(r-.013*k+.006*math.sin(3*a+ph)),c[1]+W*(.024*k-.010+.012*math.cos(a+ph*.3)-.018*(math.cos(a)>.0)*math.cos(a)),c[2]+math.cos(a)*W*(r*.98-.012*k+.006*math.cos(2*a+ph)+.012)] for a in A];P[-1]=P[0];M.tube(P,[(w*W*.55,w*W*.42)]*25,mat,8,w={'sp3':.6,'neck':.4})
def knees(M,mat,big=1.,strap='strapd'):
    W=M.W
    for q,s in((1,'L'),(-1,'R')):
        j=M.J[s+'shin'];x=j[0];y=j[1]+.012*W;z=float(M.cast(np.array([[x,y,j[2]]]),np.array([[0,0,1.]]),M.legs)[0]);f=lambda X,Y:-3.2*X*X/W-1.1*np.maximum(0,np.abs(Y)-.03)**2*6;R=rot(q*.12,0,0)
        M.pad([x,y,j[2]+z-.006],R,.118*W*big,.150*W*big,.026*W*big,mat,r=.014,w={s+'shin':.62,s+'thigh':.38},n=4,m=4,fit=f);M.pad(np.array([x,y+.004,j[2]+z+.014*W*big])+R[:,2]*0,R,.070*W*big,.082*W*big,.012*W,'kneec',r=.010,w={s+'shin':.62,s+'thigh':.38},n=3,m=2,fit=f)
        for dy in(.062,-.058):legband(M,s,y+dy*W,.022*W,strap)
def legband(M,s,y,w,mat,off=.005,n=16,thigh=None,**k):# a strap around one leg
    a0=M.J[s+'thigh'];b=M.J[s+'shin'];c=M.J[s+'foot'];p=a0+(b-a0)*np.clip((a0[1]-y)/(a0[1]-b[1]),0,1) if y>b[1] else b+(c-b)*((b[1]-y)/(b[1]-c[1]));A=np.linspace(0,2*math.pi,n+1);D=np.stack([np.sin(A),0*A,np.cos(A)],-1);lg=M.legs;O=np.tile([p[0],y,p[2]],(n+1,1));side_=np.sign(p[0]);ok=(lg[0][:,0]*side_>-.02);r=M.cast(O,D,tuple(x[ok] for x in lg));r=np.minimum(r,.125*M.W);r=nd.gaussian_filter1d(r,1.,mode='wrap')+off;r[-1]=r[0];G=[[p[0]+D[i,0]*(r[i]+o),y+dy,p[2]+D[i,2]*(r[i]+o)] for dy,o in((-w/2,-.006),(-w/2,.0),(-w*.35,.003),(w*.35,.003),(w/2,0),(w/2,-.006)) for i in range(n+1)];M.grid(np.array(G).reshape(6,n+1,3),mat,w=k.pop('wl','skin'),out=[p[0],y,p[2]],ring=1,**k)
def legspot(M,s,y,a,off=0):
    a0=M.J[s+'thigh'];b=M.J[s+'shin'];p=a0+(b-a0)*np.clip((a0[1]-y)/(a0[1]-b[1]),0,1);p=np.array([p[0],y,p[2]]);x=math.radians(a);d=np.array([math.sin(x),0,math.cos(x)]);ok=(M.legs[0][:,0]*np.sign(p[0])>-.02);r=float(M.cast(p[None],d[None],tuple(t[ok] for t in M.legs))[0]);r=min(r,.13*M.W);t=nz(b-a0);n=nz(d-t*(d@t));u=-t;return p+d*(r+off),np.stack([np.cross(u,n),u,n],1)
def holster(M,s='R',grip='gun'):
    W=M.W;q=-1 if s=='R' else 1;y=M.J[s+'thigh'][1]-.155*W;p,R=legspot(M,s,y,90*q+q*6);w=s+'thigh';M.pad(p-R[:,2]*.006,R,.105*W,.150*W,.012*W,'pouch',r=.014,w=w);M.pad(p+R[:,2]*.004+R[:,1]*-.018*W,R,.050*W,.150*W,.034*W,'hard2',r=.010,w=w,taper=.22 if 0 else 0);g=p+R[:,2]*.022*W+R[:,1]*.078*W;M.box(g+R[:,0]*q*.0,R@rot(0,0,-q*.28),.034*W,.070*W,.026*W,'rubber',r=.007,w=w)
    for dy in(.045,-.05):legband(M,s,y+dy*W,.026*W,'strapd')
def belt(M,mat='belt',items=(),y=None):
    W=M.W;y=y or M.J['hips'][1]+.050*W;M.by=y;M.band(-180,180,y,.052*W,.016*W,mat,34,wl='belt',ring=1)
    M.pad(M.spot(0,y,off=.012*W)[0],M.spot(0,y)[1],.060*W,.046*W,.016*W,'metal',r=.006,w='belt',n=1,m=1)
    for it in items:
        k,a=it[:2];p,R=M.spot(a,y-.004,off=.008*W)
        if k=='mag':
            for d in(-.024,.024):M.pad(p+R[:,0]*d*W-R[:,1]*.030*W,R,.044*W,.110*W,.036*W,'pouch',r=.008,w='belt');M.pad(p+R[:,0]*d*W+R[:,1]*.012*W+R[:,2]*.004,R,.034*W,.060*W,.026*W,'mag',r=.005,w='belt')
        elif k=='box':w_,h_,d_=[v*W for v in(it[2] if len(it)>2 else(.095,.115,.055))];M.pad(p-R[:,1]*.030*W,R,w_,h_,d_,'pouch',r=.012,w='belt',bulge=.006);M.pad(p+R[:,1]*(.030*W-.030*W+h_*.30)+R[:,2]*(d_*.55),R,w_*.98,h_*.42,d_*.55,'flap',r=.008,w='belt',n=2,m=2);M.pad(p+R[:,1]*(h_*.06)+R[:,2]*(d_*1.06),R,w_*.22,h_*.18,.006*W,'strapd',r=.002,w='belt',n=1,m=1)
        elif k=='nade':M.cyl(p-R[:,1]*.070*W+R[:,2]*.026*W,R@np.stack([[1,0,0],[0,0,-1],[0,1,0]],1),.024*W,.088*W,it[2] if len(it)>2 else 'can',9,'metal',w='belt');M.pad(p-R[:,1]*.035*W,R,.036*W,.050*W,.052*W,'pouch',r=.006,w='belt',n=2,m=2);M.tube([p+R[:,1]*.020*W+R[:,2]*.026*W,p+R[:,1]*.034*W+R[:,2]*.034*W,p+R[:,1]*.016*W+R[:,2]*.058*W,p-R[:,1]*.03*W+R[:,2]*.056*W],.0055*W,'metal',5,w='belt')
        elif k=='roll':M.tube([p-R[:,0]*.10*W+R[:,2]*.045*W,p-R[:,0]*.096*W+R[:,2]*.045*W,p+R[:,0]*.096*W+R[:,2]*.045*W,p+R[:,0]*.10*W+R[:,2]*.045*W],[.020*W,.045*W,.045*W,.020*W],'pouch',9,w='belt',caps=1)
        elif k=='knife':M.pad(p-R[:,1]*.075*W,R,.032*W,.150*W,.018*W,'leather',r=.006,w='belt');M.box(p+R[:,1]*.030*W+R[:,2]*.012*W,R,.022*W,.085*W,.018*W,'rubber',w='belt')
def vest(M,kind='plate',mat='vest',side_='vest',front=(),back=(),w=.285,collar=0,groin=0,sh=0,plate=1,name=None):
    W=M.W;J=M.J;y0=J['sp1'][1]+.055*W;y1=J['sp3'][1]+.092*W;d=.030*W if kind!='rig' else .014*W
    if kind=='rig':y1=J['sp3'][1]+.028*W;y0=J['sp1'][1]+.075*W
    f=M.plate(1,y0,y1,w*W,d,mat,wl='plate');b=M.plate(-1,y0,y1+(.0 if kind!='rig' else -.02*W),w*W*(1 if kind!='rig' else .55),d,mat,wl='plate');M.fa=f;M.ba=b
    for q in(1,-1):
        for dy in((.045,.115) if kind!='rig' else(.05,)):M.band(*(sorted((q*42,q*142))),y0+dy*W,.058*W if kind!='rig' else .032*W,.012*W,side_ if kind!='rig' else 'strapd',14,wl='skin')
        M.over(q*.088*W,y1-.02*W,q*.088*W,y1-.02*W,.052*W if kind!='rig' else .036*W,'strapv' if kind!='rig' else 'strapd',.009*W,18,.010*W if kind!='rig' else .006,'skin')
    yb=y0+.058*W
    for it in front:
        k,x=it[:2];x*=W
        if k=='mag3':
            for i in range(it[2] if len(it)>2 else 3):
                X=x+(i-1)*.068*W;p,R=f(X,yb+.010*W);M.pad(p-R[:,2]*.002,R,.062*W,.125*W,.036*W,'pouch',r=.008,w='plate');M.pad(p+R[:,1]*.050*W+R[:,2]*.008*W,R,.050*W,.070*W,.022*W,'mag',r=.004,w='plate',n=1,m=2);M.pad(p+R[:,1]*.020*W+R[:,2]*.034*W,R,.058*W,.016*W,.006*W,'strapd',r=.002,w='plate',n=1,m=1)
        elif k=='sh8':# shotgun shells in loops
            for i in range(8):p,R=f(x+(i-3.5)*.026*W,yb+.112*W);M.cyl(p+R[:,2]*.012*W-R[:,1]*.028*W,R@np.stack([[1,0,0],[0,0,-1],[0,1,0]],1),.0105*W,.056*W,'shell',7,'brass',w='plate')
            p,R=f(x,yb+.110*W);M.pad(p,R,.225*W,.030*W,.024*W,'pouch',r=.004,w='plate')
        elif k=='box':w_,h_,d_=[v*W for v in it[3]];p,R=f(x,y0+it[2]*W);M.pad(p-R[:,2]*.002,R,w_,h_,d_,'pouch',r=.009,w='plate',bulge=.004);M.pad(p+R[:,1]*h_*.27+R[:,2]*d_*.5,R,w_*.98,h_*.44,d_*.62,'flap',r=.007,w='plate',n=2,m=2)
        elif k=='radio':p,R=f(x,y0+it[2]*W);R2=R;M.pad(p-R[:,2]*.002,R,.058*W,.100*W,.036*W,'pouch',r=.008,w='plate');M.box(p+R[:,1]*.052*W+R[:,2]*.018*W,R,.046*W,.080*W,.028*W,'hard2',r=.006,w='plate');M.tube([p+R[:,1]*.09*W+R[:,2]*.018*W+R[:,0]*.012*W,p+R[:,1]*.16*W+R[:,2]*.014*W+R[:,0]*.016*W,p+R[:,1]*.30*W-R[:,2]*.03*W+R[:,0]*.022*W],[.0052*W,.0042*W,.003*W],'rubber',5,w='plate',caps=1);M.cyl(p+R[:,1]*.09*W+R[:,2]*.018*W-R[:,0]*.013*W,R@np.stack([[1,0,0],[0,0,-1],[0,1,0]],1),.0075*W,.014*W,'rubber',7,w='plate')
        elif k=='patch':p,R=f(x,y0+it[2]*W);M.pad(p-R[:,2]*.001,R,it[3][0]*W,it[3][1]*W,.006*W,it[4],r=.002,w='plate',n=2,m=2)
        elif k=='torch':p,R=f(x,y0+it[2]*W);M.cyl(p+R[:,2]*.014*W-R[:,1]*.03*W,R@np.stack([[1,0,0],[0,0,-1],[0,1,0]],1),.012*W,.075*W,'hard2',8,'lens',w='plate')
        elif k=='nade':p,R=f(x,y0+it[2]*W);M.cyl(p+R[:,2]*.024*W-R[:,1]*.045*W,R@np.stack([[1,0,0],[0,0,-1],[0,1,0]],1),.0225*W,.085*W,it[3],9,'metal',w='plate');M.pad(p,R,.040*W,.040*W,.050*W,'pouch',r=.005,w='plate',n=2,m=2)
        elif k=='tube':p,R=f(x,y0+it[2]*W);
    if collar:
        c=J['neck']+[0,-.028*W,-.008];A=np.radians(np.linspace(-138,138,23))+math.pi;G=[]
        for o,h in((.0,-.02),(.012,-.022),(.020,.0),(.014,.046),(.004,.050),(-.006,.044),(-.006,-.01)):G.append([[math.sin(a)*(.092+o)*W,c[1]+h*W*(.75+.25*-math.cos(a)),c[2]+math.cos(a)*(.090+o)*W] for a in A])
        M.grid(G,mat,w={'sp3':.8,'neck':.2},out=c+[0,0,-.09*W])
    if groin:p,R=M.spot(0,J['hips'][1]-.035*W,off=.010*W);M.pad(p,R,.155*W,.175*W,.022*W,side_,r=.014,w={'hips':.7,'Lthigh':.15,'Rthigh':.15},n=4,m=3,taper=-.15)
    if sh:shoulders(M,sh)
def shoulders(M,mat='shp',n=3,big=1.):# plates on the upper arms
    W=M.W
    for q,s in((1,'L'),(-1,'R')):
        a=M.J[s+'uarm'];b=M.J[s+'farm'];t=nz(b-a);up=nz(np.array([q*.55,.85,0])-t*(np.array([q*.55,.85,0])@t));z=np.cross(t,up);w={s+'uarm':.75,s+'clav':.25}
        for i in range(n):
            u=-.10+.24*i;c=a+(b-a)*u;G=[];R0=(.071-.005*i)*W*big
            for x,o in((-.052,-.012),(-.050,0),(-.03,.006),(.03,.004),(.050,.0),(.052,-.012)):G.append([c+t*x*W*1.15+(up*math.cos(k)+z*math.sin(k))*(R0+o*W+.004*i) for k in np.radians(np.linspace(-78,78,11))])
            M.grid(G,mat,w=w,out=c-up*.02)
def pack_(M,kind,mat='packm'):
    W=M.W;f=M.ba;J=M.J;y0=J['sp1'][1]+.055*W;ym=y0+.165*W
    p,R=f(0,ym);p=p-R[:,2]*.012*W;U=np.stack([R[:,0],nz(R[:,1]*[1,1,.5]),R[:,2]],1)
    if kind=='assault':
        M.pad(p,U,.250*W,.350*W,.115*W,mat,r=.030*W,w='plate',n=4,m=5,bulge=.018*W);q=p-U[:,1]*.045*W+U[:,2]*.108*W;M.pad(q,U,.200*W,.185*W,.052*W,mat,r=.020*W,w='plate',bulge=.008);M.pad(q+U[:,1]*.080*W+U[:,2]*.030*W,U,.196*W,.050*W,.030*W,'flap',r=.008,w='plate',n=3,m=1);M.pad(p+U[:,1]*.110*W+U[:,2]*.122*W,U,.110*W,.062*W,.007*W,'sigb',r=.003,w='plate',n=2,m=2)
        for q_ in(1,-1):M.pad(p+U[:,0]*q_*.120*W+U[:,2]*.055*W-U[:,1]*.05*W,U@rot(q_*math.pi/2,0,0),.070*W,.170*W,.040*W,'pouch',r=.014,w='plate')
        t=p+U[:,1]*.172*W+U[:,2]*.070*W;M.tube([t-U[:,0]*.135*W,t-U[:,0]*.130*W,t+U[:,0]*.130*W,t+U[:,0]*.135*W],[.02*W,.036*W,.036*W,.02*W],'roll',9,w='plate',caps=1)
        for q_ in(1,-1):M.tube([t+U[:,0]*q_*.075*W+(U[:,2]*math.cos(a)+U[:,1]*math.sin(a))*.038*W for a in np.linspace(0,2*math.pi,10)],[(.010*W,.004*W)]*10,'strapd',4,w='plate')
    elif kind=='med':
        M.pad(p,U,.270*W,.330*W,.125*W,mat,r=.026*W,w='plate',n=4,m=4,bulge=.012*W);M.pad(p+U[:,2]*.128*W+U[:,1]*.015*W,U,.150*W,.150*W,.010*W,'sigb',r=.004,w='plate',n=3,m=3)
        for q_ in(1,-1):M.pad(p+U[:,0]*q_*.130*W+U[:,2]*.060*W-U[:,1]*.03*W,U@rot(q_*math.pi/2,0,0),.085*W,.200*W,.040*W,'pouch',r=.014,w='plate')
        M.pad(p+U[:,1]*.150*W+U[:,2]*.060*W,np.stack([U[:,0],-U[:,2],U[:,1]],1),.200*W,.095*W,.030*W,'flap',r=.012,w='plate');M.tube([p+U[:,1]*.18*W+U[:,2]*.06*W+U[:,0]*x*W+U[:,1]*h*W for x,h in((-.05,0),(-.045,.03),(0,.042),(.045,.03),(.05,0))],.008*W,'strapd',6,w='plate')
    elif kind=='tools':
        M.pad(p,U,.255*W,.320*W,.100*W,mat,r=.022*W,w='plate',n=4,m=4,bulge=.010*W);c=p+U[:,2]*.125*W;a=nz(U[:,1]*.86+U[:,0]*.5);r=nz(np.cross(a,U[:,2]));M.tube([c-a*.300*W,c-a*.29*W,c+a*.17*W],[.012*W,.0165*W,.0155*W],'handle',7,w='plate',caps=1);H=np.stack([r,a,U[:,2]],1);M.box(c+a*.205*W,np.stack([a,r,U[:,2]],1),.070*W,.170*W,.070*W,'hammer',r=.012,w='plate')
        for d in(-.12,.09):M.pad(c+a*d*W-U[:,2]*.02*W,H,.075*W,.030*W,.042*W,'strapd',r=.006,w='plate',n=2,m=1)
        for q_ in(1,):b=p-U[:,0]*.095*W+U[:,2]*.110*W;M.pad(b-U[:,1]*.07*W,U,.085*W,.150*W,.045*W,'pouch',r=.012,w='plate')
        M.pad(p+U[:,0]*.085*W+U[:,2]*.106*W+U[:,1]*.085*W,U,.075*W,.075*W,.006*W,'sigb',r=.003,w='plate',n=2,m=2)
    elif kind=='radio':
        M.pad(p,U,.240*W,.300*W,.080*W,mat,r=.018*W,w='plate',n=4,m=4,bulge=.006*W);q=p+U[:,2]*.075*W+U[:,1]*.02*W;M.box(q+U[:,2]*.035*W,U,.190*W,.200*W,.070*W,'hard2',r=.012,w='plate');M.pad(q+U[:,2]*.070*W+U[:,1]*.03*W,U,.110*W,.070*W,.008*W,'screen',r=.004,w='plate',n=2,m=2)
        for i in range(4):M.cyl(q+U[:,2]*.070*W+U[:,1]*-.055*W+U[:,0]*(i-1.5)*.036*W,U,.0105*W,.014*W,'rubber' if i%2 else 'acc',8,w='plate')
        for x,l,b in((.080,.46,.05),(-.080,.34,-.04)):t=q+U[:,1]*.10*W+U[:,2]*.03*W+U[:,0]*x*W;M.cyl(t,np.stack([U[:,0],-U[:,2],U[:,1]],1),.010*W,.035*W,'rubber',7,w='plate');M.tube([t+U[:,1]*.03*W,t+U[:,1]*l*.5*W+U[:,0]*b*.3*W,t+U[:,1]*l*W+U[:,0]*b*W-U[:,2]*.02*W],[.0045*W,.0036*W,.0026*W],'rubber',5,w='plate',caps=1)
        M.tube([q-U[:,0]*.09*W-U[:,1]*.06*W+U[:,2]*.05*W,q-U[:,0]*.15*W-U[:,1]*.10*W+U[:,2]*.0*W,q-U[:,0]*.15*W-U[:,1]*.02*W-U[:,2]*.05*W],.006*W,'cable',6,w='plate')
    elif kind=='drone':
        M.pad(p,U,.220*W,.260*W,.070*W,mat,r=.020*W,w='plate',n=4,m=4,bulge=.006*W);c=p+U[:,2]*.092*W+U[:,1]*.02*W;M.pad(c-U[:,2]*.018*W,U,.110*W,.130*W,.040*W,'hard2',r=.016,w='plate',n=3,m=3);M.pad(c+U[:,2]*.020*W-U[:,1]*.02*W,U,.050*W,.030*W,.010*W,'lens',r=.006,w='plate',n=1,m=1)
        for sx in(1,-1):
            for sy in(1,-1):
                e=c+U[:,0]*sx*.115*W+U[:,1]*sy*.110*W;M.tube([c+U[:,0]*sx*.03*W+U[:,1]*sy*.04*W,e],[.010*W,.008*W],'hard2',6,w='plate');M.cyl(e-U[:,2]*.008*W,U,.013*W,.028*W,'acc',8,w='plate');M.tube([e+(U[:,0]*math.cos(a)+U[:,1]*math.sin(a))*.052*W for a in np.linspace(0,2*math.pi,14)],.0052*W,'rubber',5,w='plate')
    elif kind=='tank':# two bottles with a hose
        for q_ in(1,-1):M.cyl(p+U[:,0]*q_*.062*W+U[:,2]*.070*W-U[:,1]*.16*W,np.stack([U[:,0],-U[:,2],U[:,1]],1),.056*W,.290*W,'tank',14,'tank',bev=.55,w='plate');M.cyl(p+U[:,0]*q_*.062*W+U[:,2]*.070*W+U[:,1]*.125*W,np.stack([U[:,0],-U[:,2],U[:,1]],1),.018*W,.045*W,'brass',8,w='plate')
        for d in(-.08,.06):M.pad(p+U[:,1]*d*W+U[:,2]*.03*W,U,.240*W,.028*W,.100*W,'strapd',r=.008,w='plate',n=4,m=1)
        M.tube([p+U[:,0]*.062*W+U[:,2]*.07*W+U[:,1]*.17*W,p+U[:,0]*.10*W+U[:,2]*.05*W+U[:,1]*.21*W,p+U[:,0]*.14*W-U[:,2]*.03*W+U[:,1]*.17*W,p+U[:,0]*.15*W-U[:,2]*.10*W+U[:,1]*.06*W],.012*W,'hose',7,w='plate')
def thighbag(M,s='L',a=None,mat='pouch',sz=(.115,.150,.045)):
    W=M.W;q=1 if s=='L' else -1;p,R=legspot(M,s,M.J[s+'thigh'][1]-.20*W,(90 if a is None else a)*q);M.pad(p-R[:,2]*.006,R,sz[0]*W,sz[1]*W,sz[2]*W,mat,r=.014,w=s+'thigh',bulge=.004);M.pad(p+R[:,1]*sz[1]*.26*W+R[:,2]*sz[2]*.5*W,R,sz[0]*.98*W,sz[1]*.42*W,sz[2]*.6*W,'flap',r=.008,w=s+'thigh',n=2,m=2)
def facegrid(M,mat,w=.150,y0=-.118,y1=.075,off=.012,n=12,m=12,dep=.5,**k):# a mask in front of the face
    W=M.W;ey=M.eye[1];A=np.radians(np.linspace(-78,78,n+1));Y=np.linspace(ey+y0*W,ey+y1*W,m+1);AA,YY=np.meshgrid(A,Y);cz=M.hc[2]+.012;O=np.stack([0*AA,YY,0*AA+cz],-1);D=np.stack([np.sin(AA),0*AA,np.cos(AA)],-1);r=M.cast(O,D,M.headt);r=gsm(r,1.1);r=np.maximum(r,.052*W)+off*W;t=np.linspace(-1,1,m+1)[:,None];nar=1-.30*np.clip(-t,0,1)**2-.10*np.clip(t,0,1)**2;P=np.stack([r*np.sin(AA*nar),YY,cz+r*np.cos(AA*nar)],-1);G=np.concatenate([P[:1]*[.9,1,1]-[0,0,.012],P,P[-1:]-[0,0,.012]]);M.grid(G,mat,w='head',out=[0,ey,cz-.02],**k);return cz
def gasmask(M):
    W=M.W;ey=M.eye[1];cz=facegrid(M,'gmask',off=.016)
    for q in(1,-1):
        a=24*q;p,R=M.hs(a,ey+.002*W,.018*W);R=R@rot(0,.08,0);M.cyl(p-R[:,2]*.010*W,R,.034*W,.020*W,'rubber',14,'visor',w='head',bev=.2,ends=(0,1))
        p,R=M.hs(38*q,ey-.078*W,.014*W);R=R@rot(0,.25,0);M.cyl(p-R[:,2]*.004,R,.032*W,.044*W,'can',12,'filter',w='head')
    p,R=M.hs(0,ey-.070*W,.014*W);M.pad(p-R[:,2]*.006,R,.046*W,.044*W,.026*W,'hard2',r=.012,w='head',n=2,m=2)
def swept(M,mat,pts,r,n=8,**k):M.tube(pts,r,mat,n,w=k.pop('w','head'),caps=1,**k)
