// ================= THE WORLD IN NUMBERS: 60 steps a second, one tile = 1, y up, no pictures here =================
const ST=1/60,PH={run:7.6,acc:27,dec:36,air:21,jv:19,gu:46,gd:60,vf:19,ds:14.5,dt:15,dcd:24,w:.35,h:1.3,lo:.82};
// kinds of tiles
const TL={'#':1,X:2,B:3,'?':4,h:6,'-':7,'^':8,v:9,I:10,'>':11,'<':12,1:13,2:14,'!':15,U:16,k:17,T:18,x:19,m:20,'%':21,'*':22,A:23,'~':0,L:0},SOL=[0,1,1,1,1,1,0,0,0,0,1,1,1,1,1,1,1,1,1,1,1,1,1,1];
// enemies: w half width, h height, st can be jumped on, sp speed, rl can be rolled over
const EK={n:{w:.42,h:.8,st:1,sp:1.7,rl:1,cn:1},b:{w:.42,h:.85,st:1,sp:1.9,rl:1,ed:1,cn:2},s:{w:.45,h:.75,st:0,sp:1.3,rl:0,ed:1,cn:3},f:{w:.42,h:.7,st:1,sp:2.1,rl:1,fl:1,cn:2},u:{w:.42,h:.7,st:1,sp:0,rl:1,fl:1,cn:2},j:{w:.45,h:.8,st:1,sp:3.4,rl:1,cn:2},l:{w:.42,h:1.1,st:1,sp:0,rl:1,cn:3},z:{w:.5,h:.95,st:1,sp:4.7,rl:0,fl:1,gh:1,cn:4},p:{w:.36,h:1.5,st:0,sp:0,rl:0,fl:1,cn:3},q:{w:.36,h:.7,st:1,sp:0,rl:0,fl:1,cn:2},d:{w:.42,h:.55,st:1,sp:6,rl:1,fl:1,cn:1}};
const SPAWN='nbsfujlzpq',MACH='MVORSHGwEN';
class Sim{
 constructor(lv,o){o=o||{};this.o=o;this.lv=lv;this.w=lv.w;this.h=lv.h;this.g=lv.g.slice();this.q=lv.q;this.sd=lv.sd||1;this.t=0;this.ev=[];this.sw=0;this.swT=0;this.E=[];this.C=[];this.I=[];this.S=[];this.cr=new Map();this.bk=new Map();this.id=0;this.cn=0;this.gm=lv.G.map(()=>0);this.kl=0;this.dn=0;this.ck=-1;this.fin=0;this.boss=null;this.lock=0;this.eas=o.eas||0;
  for(const c of lv.C)this.C.push({x:c[0]+.5,y:c[1]+.5,i:this.C.length});for(const e of lv.E)this.spawn(e[0],e[1]+.5,e[2]);this.M=lv.M.map((m,i)=>this.mach(m,i));
  this.p=this.mkP(lv.P[0]+.5,lv.P[1]);this.mc=new Map();this.sf={x:this.p.x,y:this.p.y};if(lv.boss)this.boss=mkBoss(this,lv.boss)}
 rnd(){this.sd=(this.sd*16807)%2147483647;return(this.sd&0xffffff)/0x1000000}
 mkP(x,y){return{x,y,vx:0,vy:0,f:1,gr:0,gt:-99,jt:-99,wl:0,wt:-99,wd:0,wj:0,ds:0,dc:0,da:0,pd:0,hp:this.o.hp||2,mx:3,pw:this.o.pw||'',iv:0,cb:0,aj:0,gl:0,wa:0,jh:0,rd:-1,slo:0,frz:0,hic:0,bst:0,sq:0,dead:0,at:0,ea:0,sl:0,mv:0,tr:0}}
 T(x,y){if(x<0||x>=this.w)return 2;if(y<0||y>=this.h)return 0;return this.g[y*this.w+x]}set(x,y,v){this.g[y*this.w+x]=v}Q(x,y){x=Math.floor(x);y=Math.floor(y);if(x<0||x>=this.w||y>=this.h)return 0;if(y<0)y=0;return this.q[y*this.w+x]}
 sol(x,y){const k=this.T(x,y);if(k===13)return this.sw===0;if(k===14)return this.sw===1;if(k===19){const c=this.cr.get(y*this.w+x);return!(c&&this.t-c>28)}return SOL[k]===1}
 em(k,o){const e=o||{};e.k=k;this.ev.push(e)}
 spawn(k,x,y,o){const K=EK[k],e=Object.assign({id:++this.id,k,x,y,x0:x,y0:y,vx:0,vy:0,f:-1,w:K.w,h:K.h,st:0,tm:(this.id*37)%60,on:0},o);this.E.push(e);return e}
 // moving things: everything is a function of the clock
 mach(m,i){const[k,x,y,a]=m,o={k,x:x+.5,y,i,ph:(i*41)%97/97,a:a||{},w:1.5,dx:0,dy:0,px:0,py:0};if(k==='M'||k==='V'){o.r=o.a.r||3;o.T=o.a.T||(2.2+o.r*.75);o.w=o.a.w||1.5;o.y=y+.7}if(k==='O'){o.r=o.a.r||3;o.T=o.a.T||7;o.w=1.1;o.y=y+.5}if(k==='R'){o.r=o.a.r||3;o.T=o.a.T||3.4;o.y=y+.5}if(k==='S'){o.r=o.a.r||2.5;o.T=o.a.T||3;o.y=y+.35}if(k==='H'){o.s=0;o.c=0;o.y0=y;o.vy=0;let q=y-1;while(q>0&&!this.sol(x,q))q--;o.fl=q+1}if(k==='G'){o.T=o.a.T||3.2;o.r=o.a.r||3}if(k==='w'){o.r=o.a.r||6}if(k==='E'){o.r=o.a.r||4;o.T=o.a.T||4.4;o.w=1.5;o.y=y+.7}if(k==='N'){o.w=1.1;o.y=y+.7;o.s=0;o.y0=o.y}return o}
 // where the platforms of one machine are: [x of the middle, y of the top, half width]
 pads(m,t){if(m.k==='M')return[[m.x+Math.sin((t/m.T+(m.a.p||0))*TAU)*m.r,m.y,m.w]];if(m.k==='V')return[[m.x,m.y+Math.sin((t/m.T+(m.a.p||0))*TAU)*m.r,m.w]];if(m.k==='O'){const q=[];for(let i=0;i<4;i++){const a=(t/m.T*(m.a.d||1)+i/4)*TAU;q.push([m.x+Math.cos(a)*m.r,m.y+Math.sin(a)*m.r,m.w])}return q}if(m.k==='E'){const u=((t/m.T+(m.a.p||0))%1+1)%1;return[[m.x,m.y+u*(m.r*2)-m.r,m.w]]}if(m.k==='N')return[[m.x,m.y,m.w]];return[]}
 bar(m,t){const q=[],a=(t/m.T*(m.a.d||1)+m.ph)*TAU;for(let i=1;i<=m.r;i++)q.push([m.x+Math.cos(a)*i*.92,m.y+Math.sin(a)*i*.92]);return q}
 saw(m,t){return[m.x+Math.sin((t/m.T+m.ph)*TAU)*m.r,m.y]}jet(m,t){const u=((t/m.T+(m.a.p||m.ph))%1+1)%1;return u<.44?sst(0,.08,u)*(1-sst(.38,.44,u)):0}
 // ------------------------------------------------ the hero
 stepP(p,q){const t=this.t,T_=t*ST;p.at++;if(p.iv>0)p.iv--;if(p.slo>0)p.slo--;if(p.sl>0)p.sl--;if(p.dc>0)p.dc--;if(p.bst>0)p.bst--;p.sq*=.86;
  if(p.dead){p.vy-=PH.gu*ST;p.y+=p.vy*ST;p.x+=p.vx*ST;return}if(p.bub){this.bubble(p);return}if(p.frz>0){p.frz--;q={}}
  if(p.hic>0&&(p.hic--)%26===0&&p.gr){p.vy=12;p.gr=0;p.gt=-99}
  const wt=this.Q(p.x,p.y+.7)===1,r=(q.r?1:0)-(q.l?1:0),ug=p.gr?this.under(p):0,ice=ug===10,hh=()=>p.ds>0&&p.lo||p.lo?PH.lo:PH.h;if(wt&&!p.wa){this.em('spl',{x:p.x,y:p.y+.6,v:abs(p.vy)});p.pd=0;p.vy*=.4}if(!wt&&p.wa&&p.vy>0){this.em('spl',{x:p.x,y:p.y+.3,v:6});if(q.j||p.vy>4)p.vy=Math.max(p.vy,13)}p.wa=wt?1:0;
  // carried along
  let cx=0;if(p.rd>=0){const m=this.M[p.rd],a=this.pads(m,T_-ST)[p.ri],b=this.pads(m,T_)[p.ri];if(a&&b&&abs(b[1]-a[1])<1){cx=b[0]-a[0];p.y+=b[1]-a[1]}else p.rd=-1}if(ug===11)cx+=3.4*ST;if(ug===12)cx-=3.4*ST;
  if(q.jp)p.jt=t;const js=t-p.jt<=8;
  if(p.wj>0)p.wj--;let mx=PH.run*(wt?.66:1)*(p.slo>0?.5:1)*(p.bst>0?1.5:1);
  if(p.ds>0){p.ds--;p.vx=p.f*PH.ds*(p.pw==='ram'?1.12:1)*(wt?.6:1);if(!p.ds)p.vx=p.f*Math.min(mx,abs(p.vx))}
  else{const tg=p.pd?0:r*mx,A=(p.gr?r?PH.acc:PH.dec:r?PH.air:9)*(ice?.24:1)*(wt?.7:1)*(p.wj>0?.25:1);const turn=r&&sgn(p.vx)===-r&&p.gr?1.7:1;p.vx+=clamp(tg-p.vx,-A*turn*ST,A*turn*ST);if(r&&p.wj<=0)p.f=r}
  // B: roll forward, or throw an ember
  if(q.bp&&!p.pd){if(p.pw==='fire'){if(p.ea<=0&&this.S.filter(s=>s.me).length<3){p.ea=14;p.tr=t;this.S.push({k:'fire',me:1,x:p.x+p.f*.5,y:p.y+.75,vx:p.f*11+p.vx*.35,vy:2,w:.2,t:0});this.em('fire',{x:p.x})}}else if(p.dc<=0&&(p.gr||!p.da)){p.ds=p.pw==='ram'?PH.dt+8:PH.dt;p.dc=PH.dcd+p.ds;if(r)p.f=r;p.lo=p.gr?1:0;p.vy=p.gr?p.vy:Math.max(p.vy,0)*.3;if(!p.gr)p.da=1;p.vx=p.f*PH.ds;this.em('dash',{x:p.x,y:p.y})}}if(p.ea>0)p.ea--;
  if(p.lo&&p.ds<=0&&!this.hitBox(p.x,p.y,PH.w,PH.h))p.lo=0;if(p.lo&&p.ds<=0){p.vx=p.f*Math.max(4,abs(p.vx))}
  // jumps: from the floor (a little late or early counts too), from a wall, in water, second one with the feather
  if(js&&!p.pd){if(wt&&!(p.gr&&0)){p.vy=Math.min(9.4,Math.max(p.vy,0)+8.2);p.jt=-99;this.em('swim',{x:p.x,y:p.y});p.jh=0}
   else if(t-p.gt<=6){p.vy=PH.jv+Math.min(1.2,abs(p.vx)*.1)+(p.bv||0);p.jt=p.gt=-99;p.gr=0;p.rd=-1;p.jh=1;p.sq=.5;p.jv0=t;this.em('jump',{x:p.x,y:p.y});if(p.ds>0){p.ds=Math.min(p.ds,3)}if(!q.j){p.vy*=.5;p.jh=0}}
   else if(t-p.wt<=6&&!p.gr){p.vy=PH.jv*.93;p.vx=-p.wd*8.4;p.f=-p.wd;p.wj=12;p.jt=p.wt=-99;p.jh=1;p.jv0=t;p.da=0;this.em('wjump',{x:p.x+p.wd*.3,y:p.y+.5,d:p.wd})}
   else if(p.pw==='wing'&&!p.aj&&!p.gr){p.aj=1;p.vy=PH.jv*.86;p.jt=-99;p.jh=1;p.jv0=t;p.da=0;this.em('flap',{x:p.x,y:p.y})}}
  if(p.jh&&!q.j&&p.vy>0){if(t-p.jv0>3){p.vy*=.46;p.jh=0}}if(p.vy<=0)p.jh=0;
  // down in the air = slam
  if(q.dp&&!p.gr&&!wt&&!p.pd&&p.ds<=0){p.pd=9;p.vy=0;p.vx*=.3;this.em('pd0',{x:p.x,y:p.y})}
  if(p.pd>1){p.pd--;p.vy=2.2;p.vx=0}else if(p.pd===1)p.vy=-27;
  else{let G=p.vy>0?PH.gu:PH.gd;if(abs(p.vy)<3.2&&q.j)G*=.55;if(wt){G=15;p.vy=Math.max(p.vy,q.d?-9:-3.4)}if(p.ds>0&&!p.gr)G=0;const w=this.wind(p);if(w){p.vy=Math.min(p.vy+74*ST,w);G=0;p.da=0}p.vy-=G*ST;let vf=PH.vf;p.gl=0;if(p.pw==='wing'&&q.j&&p.vy<0&&!wt){vf=3;p.gl=1}if(p.wl&&r===p.wl&&p.vy<-3.6&&!wt)vf=3.6;p.vy=Math.max(p.vy,-vf)}
  const ovy=p.vy,was=p.gr;p.sli=p.wl&&r===p.wl&&p.vy<-3?1:0;
  this.moveX(p,p.vx*ST+cx,hh());this.moveY(p,p.vy*ST,hh(),q);
  if(p.gr){if(!was){p.aj=0;p.da=0;p.cb=0;this.em('land',{x:p.x,y:p.y,v:-ovy});p.sq=-clamp(-ovy/26,.1,.6);if(p.pd)this.slam(p)}p.gt=t;const sp=this.under(p);p.wd=0;if(sp!==19&&sp!==18&&p.rd<0&&this.Q(p.x,p.y)===0&&p.iv<=0&&t%6===0&&this.safe(p)){this.sf.x=p.x;this.sf.y=p.y;this.sf.f=p.f}if(sp===18){p.vy=q.j?27.5:23.5;p.gr=0;p.gt=-99;p.jh=0;p.sq=.9;p.aj=0;p.da=0;p.pd=0;this.em('spring',{x:Math.floor(p.x),y:Math.round(p.y)-1})}}
  else if(p.wl&&!wt){p.wt=t;p.wd=p.wl}
  // pits, lava, spikes
  if(this.Q(p.x,p.y+.25)===2){this.em('lava',{x:p.x,y:p.y+.4});this.fall(p)}else if(p.y<-1.5)this.fall(p);else if(p.iv<=0)this.spikes(p)}
 safe(p){const y=Math.round(p.y)-1;for(const d of[-.9,.9])if(!this.sol(Math.floor(p.x+d),y))return 0;return 1}
 under(p){const y=Math.round(p.y)-1,a=this.T(Math.floor(p.x),y);if(this.sol(Math.floor(p.x),y))return a;for(const d of[-p_w,p_w]){const x=Math.floor(p.x+d);if(this.sol(x,y))return this.T(x,y)}return a===7?7:0}
 wind(p){for(const m of this.M)if(m.k==='w'&&abs(p.x-m.x)<.95&&p.y>=m.y-.5&&p.y<m.y+m.r){return 9.5*(1-sst(m.r-1.6,m.r,p.y-m.y))+.6}return 0}
 hitBox(x,y,w,h){for(let j=Math.floor(y+.001);j<=Math.floor(y+h-.001);j++)for(let i=Math.floor(x-w+.001);i<=Math.floor(x+w-.001);i++)if(this.sol(i,j))return 1;return 0}
 moveX(p,d,h){p.wl=0;if(!d&&!p.vx){return}const n=Math.ceil(abs(d)/.3)||1;for(let k=0;k<n;k++){const nx=p.x+d/n;if(this.hitBox(nx,p.y,PH.w,h)){const s=sgn(d)||p.f,tx=Math.floor(nx+s*PH.w),c=[];for(let j=Math.floor(p.y+.001);j<=Math.floor(p.y+h-.001);j++)if(this.sol(tx,j))c.push(j);
    if(p.ds>0||p.mv){let br=0;for(const j of c)if(this.smash(tx,j,p.pw==='ram'))br=1;if(br&&!this.hitBox(nx,p.y,PH.w,h)){p.x=nx;continue}}
    // a step of a few hundredths is no wall
    if(p.gr&&c.length===1&&c[0]===Math.floor(p.y+.001)&&c[0]+1-p.y<.12&&!this.hitBox(nx,c[0]+1,PH.w,h)){p.y=c[0]+1;p.x=nx;continue}
    p.x=s>0?tx-PH.w-.0005:tx+1+PH.w+.0005;if(sgn(p.vx)===s){if(p.ds>0){p.ds=0;this.em('bonk',{x:p.x+s*.4,y:p.y+.5})}p.vx=0}p.wl=s;return}p.x=nx}
   if(!p.gr&&p.vx===0||!p.gr){const s=sgn(p.vx)||0;if(s&&this.hitBox(p.x+s*.02,p.y+.2,PH.w,h-.4))p.wl=s}p.x=clamp(p.x,(this.lock?this.lx0:0)+PH.w,(this.lock?this.lx1:this.w)-PH.w)}
 moveY(p,d,h,q){const y0=p.y;p.gr=0;if(d>0){p.rd=-1;const ny=p.y+d;if(this.hitBox(p.x,ny,PH.w,h)){const ty=Math.floor(ny+h-.001),L=Math.floor(p.x-PH.w+.001),R=Math.floor(p.x+PH.w-.001);
    // slide round a corner
    if(L!==R){if(!this.sol(L,ty)&&p.x+PH.w-R<.34&&!this.hitBox(R-PH.w-.001,ny,PH.w,h)){p.x=R-PH.w-.001;p.y=ny;return}if(!this.sol(R,ty)&&L+1-(p.x-PH.w)<.34&&!this.hitBox(L+1+PH.w+.001,ny,PH.w,h)){p.x=L+1+PH.w+.001;p.y=ny;return}}
    p.y=ty-h-.0005;p.vy=-.5;p.jh=0;let c=Math.floor(p.x);if(!this.sol(c,ty))c=this.sol(L,ty)?L:R;this.bump(c,ty,p);return}
   // a hidden box is only there for a head from below
   const ty=Math.floor(ny+h),c=Math.floor(p.x);if(this.T(c,ty)===6&&Math.floor(y0+h)<ty){this.set(c,ty,4);this.em('app',{x:c,y:ty});p.y=ty-h-.0005;p.vy=-.5;p.jh=0;this.bump(c,ty,p);return}p.y=ny;return}
  const n=Math.ceil(-d/.3)||1;for(let k=0;k<n;k++){const ny=p.y+d/n;if(p.pd===1){const L=Math.floor(p.x-PH.w+.001),R=Math.floor(p.x+PH.w-.001),ty=Math.floor(ny);let any=0;for(let i=L;i<=R;i++)if(this.sol(i,ty)){const kk=this.T(i,ty);if(kk===3||kk===21){this.smash(i,ty,0);any=1}else if(kk===4||kk===20||kk===22||kk===15){this.bump(i,ty,p,1)}}if(any){p.y=ny;continue}}
   if(this.hitBox(p.x,ny,PH.w,h)){p.y=Math.floor(ny+.001)+1;if(p.y>y0+.02)p.y=y0;p.vy=0;p.gr=1;p.rd=-1;for(let i=Math.floor(p.x-PH.w+.001);i<=Math.floor(p.x+PH.w-.001);i++)if(this.T(i,Math.round(p.y)-1)===19){const c=(Math.round(p.y)-1)*this.w+i;if(!this.cr.has(c)){this.cr.set(c,this.t);this.em('crk',{x:i,y:Math.round(p.y)-1})}}return}
   // planks and moving platforms hold only from above
   const ty=Math.floor(ny);for(let i=Math.floor(p.x-PH.w+.05);i<=Math.floor(p.x+PH.w-.05);i++)if(this.T(i,ty)===7&&p.y>=ty+1-.001&&ny<=ty+1&&!(q.d&&q.dr)){p.y=ty+1;p.vy=0;p.gr=1;p.rd=-1;return}
   for(const m of this.M){if('MVOEN'.indexOf(m.k)<0||abs(m.x-p.x)>m.w+(m.r||0)+2)continue;const P=this.pads(m,this.t*ST);for(let i=0;i<P.length;i++){const a=P[i];if(abs(p.x-a[0])<a[2]+PH.w*.6&&p.y>=a[1]-.16&&ny<=a[1]+.02&&p.vy<=.01){p.y=a[1];p.vy=0;p.gr=1;p.rd=m.i;p.ri=i;if(m.k==='N'&&!m.s){m.s=1;this.em('crk',{x:m.x-.5,y:m.y-1})}return}}}
   p.y=ny}}
 spikes(p){const y0=p.y,h=p.lo?PH.lo:PH.h;for(let j=Math.floor(y0);j<=Math.floor(y0+h);j++)for(let i=Math.floor(p.x-.24);i<=Math.floor(p.x+.24);i++){const k=this.T(i,j);if(k===8&&p.y<j+.5&&p.vy<=.1||k===9&&p.y+h>j+.5){this.hurt(p,i+.5);return}}}
 // ------------------------------------------------ blocks
 smash(x,y,ram){const k=this.T(x,y);if(k===3||k===21||ram&&(k===2&&0)){this.set(x,y,0);this.em('brk',{x,y,t:k});this.top(x,y);return 1}if(k===20||k===4||k===22||k===15){this.bump(x,y,this.p);return 0}return 0}
 bump(x,y,p,dn){const k=this.T(x,y),c=y*this.w+x;this.em('bmp',{x,y,t:k,d:dn?-1:1});if(k===3){if(!dn)this.smash(x,y);return}
  if(k===4){this.set(x,y,5);this.coin(x+.5,y+1.4,1);this.top(x,y);if(this.o.race)this.em('item',{x,y})}
  else if(k===20){const b=this.mc.get(c)||{n:0,t:this.t};b.n++;this.mc.set(c,b);this.coin(x+.5,y+1.4,1);this.top(x,y);if(b.n>=8||this.t-b.t>250){this.set(x,y,5)}}
  else if(k===22){this.set(x,y,5);this.top(x,y);const W=this.p.hp<this.p.mx&&(this.p.hp<2||this.p.pw)?'heart':this.lv.pw||'fire';this.I.push({k:W,x:x+.5,y:y+1,vy:7,t:0,y0:y+1});this.em('pow0',{x,y})}
  else if(k===15){if(this.t-this.swT>12){this.swT=this.t;this.sw^=1;this.em('sw',{x,y});const p=this.p;if(this.hitBox(p.x,p.y,PH.w,PH.h)){/* inside a block that came back: pushed up */for(let i=0;i<4&&this.hitBox(p.x,p.y,PH.w,PH.h);i++)p.y=Math.floor(p.y)+1}}}
  else this.top(x,y)}
 // who stands on a block that is hit from below flies off
 top(x,y){for(const e of this.E)if(!e.die&&!EK[e.k].fl&&abs(e.x-x-.5)<.85&&abs(e.y-y-1)<.2)this.kill(e,'bump');for(const c of this.C)if(!c.got&&Math.floor(c.x)===x&&Math.floor(c.y)===y+1)this.take(c)}
 coin(x,y,n){this.cn+=n;this.em('coin',{x,y,n,pop:1});this.c100(n)}c100(n){if(Math.floor(this.cn/100)>Math.floor((this.cn-n)/100)&&this.p.hp<this.p.mx){this.p.hp++;this.em('heart',{x:this.p.x,y:this.p.y+1.5})}}
 take(c){c.got=1;this.cn++;this.em('coin',{x:c.x,y:c.y,n:1,i:c.i});this.c100(1)}
 slam(p){p.pd=0;this.em('slam',{x:p.x,y:p.y});for(const e of this.E)if(!e.die&&!e.big&&abs(e.x-p.x)<2.1&&abs(e.y-p.y)<.7&&!EK[e.k].fl)this.kill(e,'slam');if(this.boss&&this.boss.slam)this.boss.slam(p)}
 // ------------------------------------------------ getting hurt
 hurt(p,x,n){if(p.iv>0||p.dead||p.bub||this.fin||this.o.god)return 0;if(p.bst>0)return 0;this.em('hurt',{x:p.x,y:p.y+.7});if(p.pw){this.lost=p.pw;p.pw=''}else p.hp-=n||1;p.iv=100;p.vx=(p.x<x?-1:1)*6;p.vy=9;p.gr=0;p.ds=0;p.pd=0;p.lo=0;p.gt=-99;p.wj=16;p.rd=-1;p.cb=0;if(p.hp<=0)this.die(p);return 1}
 die(p){if(p.dead)return;p.dead=1;p.hp=0;p.vx=0;p.vy=15;this.dn++;this.em('die',{x:p.x,y:p.y})}
 fall(p){if(p.dead||this.fin)return;if(this.o.god){this.bub0(p);return}p.pw='';p.hp--;this.em('fall',{x:p.x,y:p.y});if(p.hp<=0){this.die(p);p.vy=16;return}this.bub0(p)}
 // a balloon carries the hero back to the last safe floor
 bub0(p){p.bub={x:p.x,y:Math.max(p.y,-1),t:0,X:this.sf.x,Y:this.sf.y};p.vx=p.vy=0;p.ds=p.pd=p.lo=0;p.rd=-1}
 bubble(p){const b=p.bub;b.t++;const k=ease(clamp(b.t/50,0,1));p.x=lerp(b.x,b.X,k);p.y=lerp(b.y,b.Y,k)+Math.sin(k*PI)*2.2;p.f=this.sf.f||1;if(b.t>=50){p.bub=null;p.y=b.Y;p.vy=0;p.iv=80;this.em('back',{x:p.x,y:p.y})}}
 // ------------------------------------------------ enemies
 kill(e,how,f){if(e.die)return;e.die=1;e.how=how;e.vx=(f||sgn(e.x-this.p.x)||1)*(how==='stomp'?0:4+this.rnd()*2);e.vy=how==='stomp'?0:12;this.kl++;this.em('kill',{x:e.x,y:e.y+e.h/2,how,e:e.k,n:EK[e.k].cn});this.cn+=EK[e.k].cn;this.c100(EK[e.k].cn)}
 stomp(p,e,hi){p.vy=this.q_.j?17.5:12.5;p.jh=this.q_.j?1:0;p.jv0=this.t;p.gr=0;p.aj=0;p.da=0;p.pd=0;p.cb++;p.sq=.4;const b=[0,0,2,4,8,15][Math.min(5,p.cb)];if(b){this.cn+=b;this.em('combo',{x:e.x,y:e.y+1.2,n:p.cb,c:b});this.c100(b)}if(hi)return;if(e.k==='b'){if(e.st===0||e.vx&&e.st===2){e.st=1;e.tm=0;e.vx=0;e.h=.62;this.em('tin',{x:e.x,y:e.y,h:0});return}}this.kill(e,'stomp')}
 kick(e,d){e.st=2;e.vx=d*11.5;e.kt=this.t;this.em('tin',{x:e.x,y:e.y,h:1})}
 eMove(e,g){e.vy=Math.max(e.vy-g*ST,-16);let nx=e.x+e.vx*ST,hit=0;const ty=Math.floor(e.y+.1),fx=Math.floor(nx+sgn(e.vx)*e.w);if(e.vx&&(this.sol(fx,ty)||e.h>1&&this.sol(fx,ty+1))){hit=1;nx=e.x}e.x=nx;let ny=e.y+e.vy*ST;e.gr=0;if(e.vy<=0){const y=Math.floor(ny);for(const d of[-e.w*.7,0,e.w*.7]){const i=Math.floor(e.x+d),k=this.T(i,y);if(this.sol(i,y)||k===7&&e.y>=y+.98){if(e.y>=y+.85){ny=y+1;e.vy=0;e.gr=1;break}}}}else if(this.sol(Math.floor(e.x),Math.floor(ny+e.h))){e.vy=0;ny=e.y}e.y=ny;return hit}
 stepE(e){const p=this.p,K=EK[e.k],t=this.t;e.tm++;if(e.die){e.dt=(e.dt||0)+1;if(e.how!=='stomp'){e.vy-=40*ST;e.x+=e.vx*ST;e.y+=e.vy*ST}return e.dt<(e.how==='stomp'?26:70)}
  const dx=p.x-e.x,ad=abs(dx);if(!e.on){if(ad<15.5&&!p.dead){e.on=1;if(e.k!=='f')e.f=sgn(dx)||-1}else return 1}else if(ad>24&&e.k!=='b')return 1;
  const hot=this.eas>1?.82:1;switch(e.k){
   case'n':case's':if(e.gr&&K.ed){const i=Math.floor(e.x+e.f*(e.w+.1)),y=Math.round(e.y)-1;if(!this.sol(i,y)&&this.T(i,y)!==7)e.f=-e.f}e.vx=e.f*K.sp*hot;if(this.eMove(e,40))e.f=-e.f;break;
   case'b':if(e.st===0){if(e.gr){const i=Math.floor(e.x+e.f*(e.w+.1)),y=Math.round(e.y)-1;if(!this.sol(i,y)&&this.T(i,y)!==7)e.f=-e.f}e.vx=e.f*K.sp*hot;if(this.eMove(e,40))e.f=-e.f}
     else if(e.st===1){this.eMove(e,40);if(e.tm>330){e.st=0;e.h=.85}}else{if(this.eMove(e,40)){const s=sgn(e.vx),x=Math.floor(e.x+s*(e.w+.25)),y=Math.floor(e.y+.1),k=this.T(x,y);if(k===3||k===21)this.smash(x,y);else if(k===4||k===20||k===22||k===15)this.bump(x,y,p);e.vx=-e.vx;this.em('tin',{x:e.x,y:e.y,h:2})}for(const o of this.E)if(o!==e&&!o.die&&o.on&&abs(o.x-e.x)<o.w+e.w&&o.y<e.y+.8&&o.y+o.h>e.y){e.n=(e.n||0)+1;this.kill(o,'roll',sgn(e.vx));if(e.n>1){this.cn+=e.n;this.em('combo',{x:o.x,y:o.y+1.2,n:e.n,c:e.n})}}}break;
   case'f':e.x+=e.f*K.sp*hot*ST;e.y=e.y0+Math.sin(e.tm*.055)*.75;if(abs(e.x-e.x0)>5.5&&sgn(e.x-e.x0)===e.f||this.sol(Math.floor(e.x+e.f*.6),Math.floor(e.y+.3)))e.f=-e.f;break;
   case'u':e.y=e.y0+Math.sin(e.tm*.042)*2.3;e.f=sgn(dx)||1;break;
   case'j':if(e.gr){e.vx=0;if(e.tm>58/hot){e.tm=0;e.f=sgn(dx)||1;e.vx=e.f*K.sp;e.vy=14.5;e.gr=0;this.em('hop',{x:e.x})}}{const v=e.vx;if(this.eMove(e,40))e.vx=-v;if(e.gr)e.vx=0}break;
   case'l':this.eMove(e,40);e.f=sgn(dx)||1;if(e.tm>112/hot&&ad<11&&ad>1.4){e.tm=0;const T=.95,dy=p.y-e.y;this.S.push({k:'bomb',x:e.x,y:e.y+1.1,vx:clamp(dx/T,-8,8),vy:dy/T+.5*26*T*.94,w:.24,t:0});this.em('lob',{x:e.x,y:e.y+1})}break;
   case'z':if(!e.st){e.y=e.y0+Math.sin(e.tm*.03)*.12;if(hyp(dx,p.y-e.y)<5&&(abs(p.vx)>5.4||p.pd)){e.st=1;e.tm=0;this.em('wake',{x:e.x,y:e.y})}}else{const l=hyp(dx,p.y+.3-e.y)||1,v=K.sp*hot*(e.tm<28?0:1);e.vx=damp(e.vx,dx/l*v,3.2,ST);e.vy=damp(e.vy,(p.y+.3-e.y)/l*v,3.2,ST);e.x+=e.vx*ST;e.y+=e.vy*ST;if(abs(dx)>.2)e.f=sgn(dx);if(e.tm>300){const l2=hyp(e.x0-e.x,e.y0-e.y);if(l2<.3){e.st=0;e.x=e.x0}else{e.vx=(e.x0-e.x)/l2*3;e.vy=(e.y0-e.y)/l2*3}}}break;
   case'p':{const u=e.tm%200;if(u===0&&ad<1.5)e.tm--;e.up=u<30?0:u<44?(u-30)/14:u<128?1:u<142?1-(u-128)/14:0;e.f=sgn(dx)||1;break}
   case'q':{const u=e.tm%150;if(u===1)this.em('spl',{x:e.x,y:e.y0+1,v:6});const k=u/66;e.up=u<66?1:0;e.y=e.y0-1+(u<66?4*k*(1-k)*5.4:0);e.vy=u<33?1:-1;if(u===66)this.em('spl',{x:e.x,y:e.y0+1,v:6});break}
   case'd':e.x+=e.f*K.sp*ST;if(this.sol(Math.floor(e.x+e.f*.4),Math.floor(e.y+.25))||e.tm>400){this.kill(e,'wall');this.cn-=K.cn}break}
  if(e.y<-3)return 0;
  // touching the hero
  if(p.dead||p.bub||this.fin)return 1;const eh=e.k==='p'?e.h*e.up:e.h;if(e.k==='p'&&e.up<.3||e.k==='q'&&!e.up)return 1;const ph=p.lo?PH.lo:PH.h;
  if(abs(p.x-e.x)<PH.w*.86+e.w*.86&&p.y<e.y+eh*.92&&p.y+ph>e.y+.06){const nost=!K.st||e.k==='q'&&this.lv.lava;
   if(e.k==='b'&&e.st===1){if(p.vy<-1&&p.y>e.y+.3){p.vy=this.q_.j?17:11;p.gr=0;p.jh=this.q_.j?1:0;p.jv0=t}this.kick(e,sgn(e.x-p.x)||p.f);return 1}if(e.k==='b'&&e.st===2&&t-(e.kt||0)<14)return 1;
   if(p.bst>0||p.ds>0&&(p.pw==='ram'||K.rl&&!(e.k==='b'&&e.st===2))){this.kill(e,'roll',p.f);return 1}
   if(!nost&&(p.vy<-.5&&p.y>e.y+eh*.38||p.pd===1)){this.stomp(p,e);return 1}
   this.hurt(p,e.x)}return 1}
 // ------------------------------------------------ things that fly: embers, bombs, darts, gifts
 stepS(s){const p=this.p;s.t++;if(s.k==='fire'){s.vy-=42*ST;s.x+=s.vx*ST;s.y+=s.vy*ST;const x=Math.floor(s.x),y=Math.floor(s.y);if(this.sol(x,y)){if(!this.sol(x,y+1)&&s.y>y+.5&&s.vy<0){s.y=y+1.02;s.vy=8.5}else{this.em('puff',{x:s.x,y:s.y});return 0}}if(s.t>90)return 0;for(const e of this.E)if(!e.die&&e.on&&abs(e.x-s.x)<e.w+.25&&s.y>e.y-.2&&s.y<e.y+(e.k==='p'?e.h*e.up:e.h)+.2&&!(e.k==='q'&&this.lv.lava)){this.kill(e,'fire',sgn(s.vx));return 0}if(this.boss&&this.boss.fire(s))return 0;return 1}
  if(s.k==='bomb'||s.k==='rock'||s.k==='ball'){s.vy-=(s.g==null?26:s.g)*ST;s.x+=s.vx*ST;s.y+=s.vy*ST;const hit=this.sol(Math.floor(s.x),Math.floor(s.y));if(hit&&!s.th||s.t>400||s.y<-2){this.em('puff',{x:s.x,y:s.y,b:1});return 0}}
  else if(s.k==='ice'){if(s.t>(s.w8||24)){s.vy-=34*ST;s.y+=s.vy*ST;if(this.sol(Math.floor(s.x),Math.floor(s.y))||s.y<-1){this.em('icb',{x:s.x,y:s.y});return 0}if(this.boss&&this.boss.ice&&this.boss.ice(s))return 0}}
  else if(s.k==='wave'){s.x+=s.vx*ST;if(this.sol(Math.floor(s.x+sgn(s.vx)*.3),Math.floor(s.y+.3))||s.t>110)return 0}
  if(!p.dead&&!p.bub&&!this.fin){const ph=p.lo?PH.lo:PH.h,H=s.k==='wave'?.7:s.w*2,y0=s.k==='wave'?s.y:s.y-s.w;if(abs(p.x-s.x)<PH.w*.8+s.w&&p.y<y0+H&&p.y+ph>y0){if(s.k!=='wave'&&s.k!=='ice'&&(p.ds>0&&p.pw==='ram'||p.bst>0)){this.em('puff',{x:s.x,y:s.y,b:1});return 0}if(s.k==='wave'&&p.ds>0&&p.lo)return 1;if(this.hurt(p,s.x)&&s.k!=='wave')return 0}}return 1}
 stepI(i){const p=this.p;i.t++;if(i.t<26){i.vy-=16*ST;i.y+=i.vy*ST}else{const l=hyp(p.x-i.x,p.y+.6-i.y)||1,v=Math.min(16,3+(i.t-26)*.35);i.x+=(p.x-i.x)/l*v*ST;i.y+=(p.y+.6-i.y)/l*v*ST;if(l<.6&&!p.dead&&!p.bub){this.give(i.k);return 0}}return 1}
 give(k){const p=this.p;if(k==='heart'){if(p.hp<p.mx)p.hp++;else this.cn+=10}else{p.pw=k;p.dc=0}this.em('pow',{t:k,x:p.x,y:p.y});p.iv=Math.max(p.iv,30)}
 stepM(m){const p=this.p,T_=this.t*ST;if(m.k==='k'){return}const ad=abs(m.x-p.x);if(ad>18||p.dead||p.bub||this.fin&&m.k!=='N')return;const ph=p.lo?PH.lo:PH.h,cir=(x,y,r)=>hyp(clamp(x,p.x-PH.w*.8,p.x+PH.w*.8)-x,clamp(y,p.y+.05,p.y+ph)-y)<r;
  if(m.k==='R'){for(const q of this.bar(m,T_))if(cir(q[0],q[1],.24)){this.hurt(p,q[0]);break}}else if(m.k==='S'){const q=this.saw(m,T_);if(cir(q[0],q[1],.56))this.hurt(p,q[0])}else if(m.k==='G'){const j=this.jet(m,T_);if(j>.5&&abs(p.x-m.x)<PH.w*.8+.3&&p.y<m.y+m.r*j&&p.y+ph>m.y)this.hurt(p,m.x);if(j>0&&!m.j)this.em('jet',{x:m.x,y:m.y});m.j=j>0}
  else if(m.k==='H'){if(m.s===0){if(ad<2.1&&p.y<m.y0+1){m.s=1;m.c=0;this.em('thw',{x:m.x,y:m.y})}}else if(m.s===1){if(++m.c>16){m.s=2;m.vy=0}}else if(m.s===2){m.vy=Math.max(m.vy-90*ST,-30);m.y+=m.vy*ST;if(m.y<=m.fl){m.y=m.fl;m.s=3;m.c=0;this.em('thump',{x:m.x,y:m.y})}}else if(m.s===3){if(++m.c>50)m.s=4}else{m.y+=2.6*ST;if(m.y>=m.y0){m.y=m.y0;m.s=0}}
   if(abs(p.x-m.x)<PH.w*.8+.95&&p.y<m.y+1.9&&p.y+ph>m.y+.05){if(p.y>m.y+1.4&&p.vy<=0){p.y=m.y+1.9;p.vy=0;p.gr=1;p.gt=this.t}else this.hurt(p,m.x,m.s===2?1:1)}}
  else if(m.k==='N'){if(m.s){m.s++;if(m.s>30){m.y-=(m.s-30)*.006+.02;if(m.y<-3&&m.s>260){m.s=0;m.y=m.y0}}}}}
 cannon(){for(const c of this.lv.K){if(this.t%132===c[2]%132){const d=this.p.x-c[0]-.5;if(abs(d)<15&&abs(d)>2){const f=sgn(d);if(!this.sol(c[0]+f,c[1])){const e=this.spawn('d',c[0]+.5+f*.8,c[1]+.2,{f,on:1,tm:0});this.em('gun',{x:c[0]+.5+f*.7,y:c[1]+.5,f})}}}}}
 // ------------------------------------------------ one step of everything
 step(q){this.q_=q;this.t++;const p=this.p;if(!this.fin)this.stepP(p,q);else this.stepF(p);
  if(this.o.solo)return;
  for(const m of this.M)this.stepM(m);if(this.t%12===0&&this.cr.size)for(const[c,t]of this.cr)if(this.t-t>210&&!(abs(p.x-c%this.w-.5)<1&&abs(p.y-(c/this.w|0))<1.6)){this.cr.delete(c);this.em('crb',{x:c%this.w,y:c/this.w|0})}
  this.cannon();this.E=this.E.filter(e=>this.stepE(e));this.S=this.S.filter(s=>this.stepS(s));this.I=this.I.filter(i=>this.stepI(i));if(this.boss)this.boss.step();
  if(!p.dead&&!this.fin){const cy=p.y+(p.lo?.4:.65);for(const c of this.C){if(c.got)continue;const d=abs(c.x-p.x);if(d>1.2)continue;if(d<.72&&abs(c.y-cy)<.95)this.take(c)}
   this.lv.G.forEach((g,i)=>{if(!this.gm[i]&&abs(g[0]+.5-p.x)<.8&&abs(g[1]+.5-cy)<1.05){this.gm[i]=1;this.em('gem',{x:g[0]+.5,y:g[1]+.5,i})}});
   this.lv.K_.forEach((c,i)=>{if(i>this.ck&&p.x>c[0]+.2&&p.x<c[0]+4&&!p.bub){this.ck=i;if(p.hp<2)p.hp=2;this.em('chk',{x:c[0]+.5,y:c[1]})}});
   // doors: down (or up) in front of one leads to the other
   if((q.dp||q.up)&&p.gr)for(const D of this.lv.D)for(let k=0;k<2;k++){const a=D[k],b=D[1-k];if(abs(a[0]+.5-p.x)<.75&&abs(a[1]-p.y)<.6){p.x=b[0]+.5;p.y=b[1];p.vx=p.vy=0;this.sf.x=p.x;this.sf.y=p.y;this.em('door',{x:a[0]+.5,y:a[1],X:p.x,Y:p.y});this.t_d=this.t;return}}
   const F=this.lv.F;if(F&&p.x>F[0]-.1&&abs(p.x-F[0]-.5)<1.2&&p.y>=F[1]-.5)this.finish()}
  if(p.dead&&p.at>0){p.dt=(p.dt||0)+1;if(p.dt===70)this.em('dead',{})}}
 // the balloon: the higher you catch the rope, the more it pays
 finish(){if(this.fin)return;this.fin=1;this.ft=this.t;const p=this.p,F=this.lv.F,u=clamp((p.y-F[1])/6.5,0,1);this.fh=u;const c=u>.93?50:u>.7?30:u>.45?20:u>.2?10:5;this.cn+=c;this.em('fin',{x:F[0]+.5,y:p.y,u,c});p.vx=p.vy=0;p.ds=p.pd=p.lo=0;p.f=1;p.iv=0;this.fy=Math.max(p.y,F[1]+.4)}
 stepF(p){const F=this.lv.F,k=this.t-this.ft;p.at++;if(!F){p.vy=p.gr?0:Math.max(p.vy-PH.gd*ST,-19);this.moveY(p,p.vy*ST,PH.h,{});return}p.x=damp(p.x,F[0]+.5,14,ST);p.y=damp(p.y,Math.max(this.fy,F[1]+2.2),4,ST)+Math.max(0,k-46)*Math.max(0,k-46)*.00075;p.hg=1}
 // start again from the last flag: everything alive again, coins and gems stay
 respawn(){const lv=this.lv,c=this.ck>=0?lv.K_[this.ck]:lv.P,p=this.p=this.mkP(c[0]+.5,c[1]);p.iv=70;this.sf={x:p.x,y:p.y};this.E=[];this.S=[];this.I=[];for(const e of lv.E)if(!this.boss)this.spawn(e[0],e[1]+.5,e[2]);this.cr.clear();for(const m of this.M){if(m.k==='H'){m.s=0;m.y=m.y0}if(m.k==='N'){m.s=0;m.y=m.y0}}if(this.dn>=2||this.eas){p.hp=3}if(lv.boss){this.boss=mkBoss(this,lv.boss);this.lock=0}this.em('re',{x:p.x,y:p.y})}
}
const p_w=PH.w*.85;
