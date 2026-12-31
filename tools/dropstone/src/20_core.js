// ================= THE RULES (no pictures, no sound: runs in node too) =================
const BW=10,BH=18,BT=22;
// pieces as cells around the point they turn about (x right, y up). 0-6 the seven classic shapes, then our own
const SHP=[
 {n:'I',c:[[-1.5,.5],[-.5,.5],[.5,.5],[1.5,.5]]},{n:'O',c:[[-.5,-.5],[.5,-.5],[-.5,.5],[.5,.5]]},{n:'T',c:[[-1,0],[0,0],[1,0],[0,1]]},{n:'S',c:[[-1,0],[0,0],[0,1],[1,1]]},{n:'Z',c:[[0,0],[1,0],[-1,1],[0,1]]},{n:'J',c:[[-1,0],[0,0],[1,0],[-1,1]]},{n:'L',c:[[-1,0],[0,0],[1,0],[1,1]]},
 {n:'1',c:[[0,0]]},{n:'2',c:[[-.5,.5],[.5,.5]]},{n:'3',c:[[-1,0],[0,0],[1,0]]},{n:'V',c:[[0,0],[1,0],[0,1]]},{n:'U',c:[[-1,0],[0,0],[1,0],[-1,1],[1,1]]},{n:'+',c:[[-1,0],[0,0],[1,0],[0,1],[0,-1]]},{n:'P',c:[[-1,0],[0,0],[-1,1],[0,1],[1,0]]}];
const HAMMER=20;
for(const s of SHP){s.r=[s.c];for(let i=1;i<4;i++)s.r.push(s.r[i-1].map(([x,y])=>[y,-x]));s.h=Math.abs(s.c[0][0]%1)===.5?.5:0;s.w=Math.max(...s.c.map(c=>c[0]))-Math.min(...s.c.map(c=>c[0]))+1}
// where a turned piece may slide to when it does not fit
const KJ={'01':[[0,0],[-1,0],[-1,1],[0,-2],[-1,-2]],'10':[[0,0],[1,0],[1,-1],[0,2],[1,2]],'12':[[0,0],[1,0],[1,-1],[0,2],[1,2]],'21':[[0,0],[-1,0],[-1,1],[0,-2],[-1,-2]],'23':[[0,0],[1,0],[1,1],[0,-2],[1,-2]],'32':[[0,0],[-1,0],[-1,-1],[0,2],[-1,2]],'30':[[0,0],[-1,0],[-1,-1],[0,2],[-1,2]],'03':[[0,0],[1,0],[1,1],[0,-2],[1,-2]]},
 KI={'01':[[0,0],[-2,0],[1,0],[-2,-1],[1,2]],'10':[[0,0],[2,0],[-1,0],[2,1],[-1,-2]],'12':[[0,0],[-1,0],[2,0],[-1,2],[2,-1]],'21':[[0,0],[1,0],[-2,0],[1,-2],[-2,1]],'23':[[0,0],[2,0],[-1,0],[2,1],[-1,-2]],'32':[[0,0],[-2,0],[1,0],[-2,-1],[1,2]],'30':[[0,0],[1,0],[-2,0],[1,-2],[-2,1]],'03':[[0,0],[-1,0],[2,0],[-1,2],[2,-1]]};
const T_LOCK=.5,T_DAS=.155,T_ARR=.034,T_SOFT=.034,T_CLR=.34;
// seconds for one row at a speed level
const grav=l=>{l=Math.min(l,20);return Math.pow(.8-(l-1)*.007,l-1)};
const ATK=[0,0,1,2,4],ATT=[0,2,4,6],COMB=[0,0,1,1,2,2,3,3,4,4,5];
// cell: k colour 0-6 piece, 7 old stone | t 0 plain, 1 gem, 2 iron, 3 bomb, 4 spark | m which neighbours belong to the same stone (1 right 2 up 4 left 8 down) | s look seed | x,y,r place inside its stone
class Well{
 constructor(o){this.o=o=Object.assign({mode:'classic',seed:1,lv:1,bag:0,pow:-1},o);this.R=rng(o.seed);this.Rg=rng(o.seed*7+13);this.g=Array.from({length:BT},()=>new Array(BW).fill(null));this.q=[];this.bagq=[];this.hold=null;this.held=0;this.ev=[];this.inp={l:0,r:0,d:0};this.das=0;this.dir=0;this.t=0;this.score=0;this.lines=0;this.lv=o.lv;this.combo=-1;this.b2b=0;this.n=0;this.in=[];this.wait=.35;this.clr=null;this.p=null;this.dead=0;this.ch=0;this.slow=0;this.gems=0;this.quads=0;this.tw=0;this.maxc=0;this.perf=0;this.sent=0;this.cas=0;this.fill(6)}
 em(k,o){this.ev.push(Object.assign({k},o))}
 next(){if(!this.bagq.length){const b=[0,1,2,3,4,5,6];if(this.o.extra)for(const e of this.o.extra)b.push(e);for(let i=b.length-1;i>0;i--){const j=this.R()*(i+1)|0;[b[i],b[j]]=[b[j],b[i]]}if(this.first==null){this.first=1;/* the first stone always lies well */const i=b.findIndex(v=>v!==3&&v!==4&&v<7);[b[0],b[i]]=[b[i],b[0]]}this.bagq=b}const s=this.bagq.shift(),q={s,sd:this.R(),sp:-1};this.cn=(this.cn||0)+1;if(this.o.pow>=0&&s<7&&this.cn%4===2)q.sp=this.R()*SHP[s].c.length|0;return q}
 fill(n){while(this.q.length<n)this.q.push(this.next())}
 free(x,y){return x>=0&&x<BW&&y>=0&&(y>=BT||!this.g[y][x])}
 cells(p,r,x,y){p=p||this.p;r=r==null?p.r:r;x=x==null?p.x:x;y=y==null?p.y:y;if(p.s===HAMMER)return[[x,y]];return SHP[p.s].r[r].map(c=>[Math.round(x+c[0]),Math.round(y+c[1])])}
 ok(p,r,x,y){for(const c of this.cells(p,r,x,y))if(!this.free(c[0],c[1]))return false;return true}
 spawn(q){this.ho=q?1:0;q=q||this.q.shift();this.fill(6);const S=SHP[q.s],p={s:q.s,sd:q.sd,sp:q.sp,r:0,x:4+S.h,y:BH-1+S.h,ly:0,rs:0,lt:0,ac:0,rot:0,age:0};const lo=Math.min(...S.c.map(c=>c[1]));p.y=BH-1-lo;/* one row in sight, the rest above the edge */
  if(!this.ok(p)){p.y++;if(!this.ok(p)){this.p=p;this.die('top');return}}this.p=p;p.low=p.y;this.em('spawn',{p});if(this.dir)this.das=Math.min(this.das,T_DAS*.45);if(this.o.max&&this.n>=this.o.max&&!this.won){this.p=null;this.die('max')}}
 die(why){if(this.dead)return;this.dead=1;this.em('dead',{why})}
 // ---- hands
 shift(d){const p=this.p;if(!p||this.dead)return false;if(!this.ok(p,p.r,p.x+d,p.y)){this.em('wall',{d});return false}p.x+=d;p.rot=0;this.touch();this.em('move',{d});return true}
 touch(){const p=this.p;if(p.lt>0&&p.rs<15){p.lt=0;p.rs++}}
 turn(d){const p=this.p;if(!p||this.dead||p.s===HAMMER)return false;if(SHP[p.s].n==='O'||SHP[p.s].n==='1'||SHP[p.s].n==='+'){this.em('turn',{d,o:1});return true}const r=(p.r+d+4)%4,K=(p.s===0?KI:KJ)[''+p.r+r];for(let i=0;i<K.length;i++){const[x,y]=K[i];if(this.ok(p,r,p.x+x,p.y+y)){p.x+=x;p.y+=y;p.r=r;p.rot=i+1;this.touch();this.em('turn',{d,i,x,y});return true}}this.em('stuck');return false}
 ghost(){const p=this.p;if(!p)return 0;let y=p.y;while(this.ok(p,p.r,p.x,y-1))y--;return y}
 hard(){const p=this.p;if(!p||this.dead)return;const y=this.ghost(),n=Math.round(p.y-y);this.score+=n*2;if(n)p.rot=0;p.y=y;this.em('hard',{n,p});this.lock(1)}
 swap(){const p=this.p;if(!p||this.dead||this.held||p.s===HAMMER){if(p)this.em('nohold');return}const h=this.hold;this.hold={s:p.s,sd:p.sd,sp:p.sp};this.p=null;this.em('hold');this.spawn(h||null);this.held=1}
 // ---- powers: 0 hammer, 1 quake, 2 sand, 3 hourglass
 power(){if(this.ch<1||!this.p||this.dead||this.o.pow<0)return false;const k=this.o.pow;if(k===2&&this.p.s===HAMMER)return false;this.ch=0;this.used=(this.used||0)+1;this.em('power',{i:k});if(k===0){const p=this.p;this.q.unshift({s:p.s,sd:p.sd,sp:p.sp});this.p={s:HAMMER,sd:0,sp:-1,r:0,x:clamp(Math.round(p.x),1,BW-2),y:Math.min(BH-1,Math.round(p.y)+1),rs:0,lt:0,ac:0,rot:0,age:0,low:99};if(!this.ok(this.p))this.p.y=BH}
  else if(k===1){this.settle();this.after(1)}else if(k===2){const p=this.p,c=this.cells().sort((a,b)=>a[1]-b[1]),L=this.meta(p);this.p=null;const out=[];for(const q of c){let y=BT-1;const m=L.find(z=>z.x===q[0]&&z.y===q[1]);/* every grain falls into the lowest gap of its column */let best=-1;for(let j=0;j<BT;j++)if(!this.g[j][q[0]]){best=j;break}y=best<0?y:best;m.c.m=0;this.g[y][q[0]]=m.c;out.push({x:q[0],y,f:q[1]})}this.em('sand',{c:out});this.n++;this.after(0)}else this.slow=11;return true}
 settle(){const mv=[];for(let x=0;x<BW;x++){let w=0;for(let y=0;y<BT;y++){const c=this.g[y][x];if(c){c.m=0;if(y!==w){this.g[w][x]=c;this.g[y][x]=null;mv.push({x,y:w,f:y})}w++}}}this.em('quake',{c:mv})}
 smash(x,y){const o=[];for(let j=y;j>y-5;j--)for(let i=x-1;i<=x+1;i++)if(j>=0&&i>=0&&i<BW&&j<BT&&this.g[j][i]&&!(j===y-4&&i!==x)){const c=this.g[j][i];o.push({x:i,y:j,c});this.gone(c);this.g[j][i]=null}this.cut(o);this.em('smash',{x,y,c:o});this.score+=o.length*10}
 gone(c){if(c.t===1){this.gems++;this.em('gem',{left:this.left(1)-1})}if(c.t===4)this.charge(.25)}
 left(t){let n=0;for(const r of this.g)for(const c of r)if(c&&c.t===t)n++;return n}
 charge(v){if(this.o.pow<0)return;const a=this.ch;this.ch=Math.min(1,this.ch+v);if(a<1&&this.ch>=1)this.em('charged')}
 // the neighbours of what is gone are no longer grown together with it
 cut(l){for(const q of l)for(const[b,dx,dy,o]of[[1,1,0,4],[2,0,1,8],[4,-1,0,1],[8,0,-1,2]]){const r=this.g[q.y+dy],c=r&&r[q.x+dx];if(c)c.m&=~o}}
 meta(p){const S=SHP[p.s],R=this.cells(p),o=[];R.forEach((c,i)=>{let m=0;R.forEach((d,j)=>{if(i===j)return;const x=d[0]-c[0],y=d[1]-c[1];if(x===1&&!y)m|=1;if(x===-1&&!y)m|=4;if(y===1&&!x)m|=2;if(y===-1&&!x)m|=8});o.push({x:c[0],y:c[1],c:{k:p.s%7,t:p.sp===i?4:0,m,s:p.sd,x:S.c[i][0],y:S.c[i][1],r:p.r}})});return o}
 lock(h){const p=this.p;this.p=null;this.held=0;if(p.s===HAMMER){this.em('lock',{h,c:[],ham:1});this.smash(p.x,Math.round(p.y)-1);this.after(0,1);return}
  let tw=0;if(p.s===2&&p.rot){let n=0;for(const[x,y]of[[-1,-1],[1,-1],[-1,1],[1,1]])if(!this.free(p.x+x,p.y+y))n++;tw=n>=3?1:0}
  const M=this.meta(p);let top=1;for(const q of M){if(q.y<BT)this.g[q.y][q.x]=q.c;if(q.y<BH)top=0}this.n++;this.em('lock',{h,c:M,s:p.s,tw});if(top){this.die('top');return}this.after(0,0,tw)}
 // full rows?
 after(cas,ham,tw){const F=[];for(let y=0;y<BT;y++)if(this.g[y].every(Boolean))F.push(y);if(cas)this.cas++;else this.cas=0;const n=F.length;
  if(!n){if(!cas&&!ham){this.combo=-1;if(tw){this.score+=100*this.lv;this.em('call',{n:0,tw:1})}}this.take();this.wait=ham?.22:.05;return}
  this.combo++;this.maxc=Math.max(this.maxc,this.combo);const big=n>=4||tw,b=big&&this.b2b,m=Math.min(n,4);let pt=(tw?[0,800,1200,1600,2000][m]:[0,100,300,500,800][m])*this.lv*(b?1.5:1)+this.combo*50*this.lv;
  let a=(tw?ATT[Math.min(m,3)]:ATK[m])+(b?1:0)+COMB[Math.min(Math.max(this.combo,0),10)]+(this.cas?1:0);this.b2b=big?1:0;if(n>=4)this.quads++;if(tw)this.tw++;
  // what goes: the rows themselves, bombs take their neighbours, iron only cracks
  const out=[],iron=[],seen={},boom=[],kill=(x,y,d)=>{const k=x+'_'+y;if(seen[k]||x<0||x>=BW||y<0||y>=BT)return;const c=this.g[y][x];if(!c)return;seen[k]=1;if(c.t===2){iron.push({x,y,c});return}out.push({x,y,c,d});if(c.t===3){boom.push({x,y});for(let i=-1;i<2;i++)for(let j=-1;j<2;j++)if(i||j)kill(x+i,y+j,(d||0)+1)}};for(const y of F)for(let x=0;x<BW;x++)kill(x,y,0);
  for(const q of iron){q.c.t=0;q.c.k=7;q.c.m=0}for(const q of out){this.gone(q.c);this.g[q.y][q.x]=null}this.cut(out);pt+=boom.length*200*this.lv;
  const rows=F.filter(y=>this.g[y].every(c=>!c)),emp=this.g.every(r=>r.every(c=>!c));if(emp){pt+=2000*this.lv;a+=6;this.perf++}
  pt=Math.round(pt);this.score+=pt;this.lines+=n;this.charge(n*.045);const lv=this.lv;if(this.o.spd!==0)this.lv=Math.max(this.lv,this.o.lv+(this.lines/(this.o.step||10)|0));
  this.clr={t:0,T:T_CLR+(n>=4?.16:0)+(boom.length?.1:0),rows};this.em('clear',{n,F,rows,c:out,iron,boom,tw,b,combo:this.combo,pt,a,emp,cas:this.cas});if(this.lv>lv)this.em('level',{lv:this.lv});this.atk(a)}
 atk(a){if(!a)return;while(a&&this.in.length){const q=this.in[0],u=Math.min(q.n,a);q.n-=u;a-=u;if(!q.n)this.in.shift()}if(a){this.sent+=a;this.em('atk',{n:a})}}
 // stones pushed in from below. hole<0: a new place
 take(){let n=0;while(this.in.length&&n<8){const q=this.in[0];const u=Math.min(q.n,8-n);this.rise(u,q.hole);q.n-=u;n+=u;if(!q.n)this.in.shift()}if(n)this.em('rise',{n})}
 rise(n,hole,o){o=o||{};for(let i=0;i<n;i++){if(this.g[BT-1].some(Boolean)){this.die('top');return}if(hole==null||hole<0||this.Rg()<(o.ch||.25))hole=this.Rg()*BW|0;const r=[];for(let x=0;x<BW;x++)r.push(x===hole?null:this.old(o.iron&&this.Rg()<o.iron?2:o.bomb&&this.Rg()<o.bomb?3:0));this.join(r);this.g.pop();this.g.unshift(r)}if(this.p&&!this.ok(this.p))while(this.p.y<BT+2&&!this.ok(this.p))this.p.y++;this.shiftd=(this.shiftd||0)+n}
 old(t){return{k:7,t:t||0,m:0,s:this.Rg(),x:0,y:0,r:0}}
 // old stones grow together in twos and threes, so that a row does not look like a net
 join(r){for(let x=0;x<BW-1;x++){const a=r[x],b=r[x+1];if(a&&b&&!a.t&&!b.t&&!(a.m&4&&this.Rg()<.7)&&this.Rg()<.6){a.m|=1;b.m|=4;b.s=a.s;b.x=a.x+1;b.r=0}}}
 // ---- time
 step(dt){this.age=(this.age||0)+dt;if(this.dead)return;if(this.clr){const c=this.clr;c.t+=dt;if(c.t<c.T)return;this.clr=null;const R=c.rows.slice().sort((a,b)=>b-a);for(const y of R){this.g.splice(y,1);this.g.push(new Array(BW).fill(null))}if(R.length)this.em('fall',{rows:R});if(this.cas||this.quake2()){this.after(1);return}this.wait=.06;return}
  this.t+=dt;if(this.slow>0){this.slow-=dt;if(this.slow<=0)this.em('slowoff')}
  if(!this.p){this.das+=this.dir?dt:0;this.dirs(dt,1);if((this.wait-=dt)<=0)this.spawn();return}
  this.dirs(dt);const p=this.p;if(!p)return;p.age+=dt;let g=(this.o.g0||grav(this.lv))*(this.slow>0?3.2:1);if(p.s===HAMMER)g=.9;const soft=this.inp.d;if(soft)g=Math.min(g,T_SOFT);
  if(this.ok(p,p.r,p.x,p.y-1)){p.lt=0;p.ac+=dt;while(p.ac>=g&&this.ok(p,p.r,p.x,p.y-1)){p.ac-=g;p.y--;p.rot=0;if(soft){this.score++;this.em('soft')}if(p.y<p.low){p.low=p.y;p.rs=0}}if(!this.ok(p,p.r,p.x,p.y-1)){p.ac=0;this.em('land')}}
  else{p.ac=0;p.lt+=dt*(this.slow>0?.4:1);if(p.lt>=T_LOCK||p.rs>=15&&p.lt>.12)this.lock(0)}}
 quake2(){return false}
 dirs(dt,idle){const d=this.inp.r&&this.inp.l?this.last||1:this.inp.r?1:this.inp.l?-1:0;if(d!==this.dir){this.dir=d;this.das=0;if(d&&!idle)this.shift(d);else if(d)this.pre=d;return}if(!d||idle)return;if(this.pre){this.pre=0;this.shift(d)}this.das+=dt;while(this.das>=T_DAS+T_ARR){this.das-=T_ARR;if(!this.shift(d)){this.das=T_DAS;break}}}
}
// ================= A THINKING PLAYER =================
// looks at every place for the stone in hand (and the held one), weighs the well afterwards
const AIW={h:-.51,l:.76,o:-.86,b:-.18,w:-.12,c:-.30};
class Brain{
 constructor(W,o){this.W=W;this.o=Object.assign({sp:.25,no:0,mis:0},o);this.t=0;this.plan=null;this.pp=null}
 cols(){const g=this.W.g,h=new Array(BW).fill(0);let holes=0,cov=0;for(let x=0;x<BW;x++){let f=0,n=0;for(let y=BT-1;y>=0;y--){if(g[y][x]){if(!f)f=y+1;n++}else if(f){holes++;cov+=Math.min(n,4)}}h[x]=f}return{h,holes,cov}}
 rate(c){const g=this.W.g;const set=[];for(const[x,y]of c){if(y>=BT)return-99;if(!g[y][x]){g[y][x]=1;set.push([x,y])}}let lines=0,extra=0;const full=[];for(const y of new Set(c.map(q=>q[1])))if(g[y].every(Boolean)){lines++;full.push(y);if(this.o.goal)for(const q of g[y])if(q&&q.t===1)extra+=1.6;else if(q&&q.t===3)extra+=.5;else if(q&&q.t===4)extra+=.25}
  const s=this.cols();let ah=0,bu=0,we=0;const cut=y=>full.filter(f=>f<y).length;for(let x=0;x<BW;x++){const h=s.h[x]-cut(s.h[x]);s.h[x]=h;ah+=h}for(let x=0;x<BW;x++){if(x)bu+=Math.abs(s.h[x]-s.h[x-1]);const a=x?s.h[x-1]:99,b=x<BW-1?s.h[x+1]:99,d=Math.min(a,b)-s.h[x];if(d>2)we+=d-2}
  for(const[x,y]of set)g[y][x]=null;const mh=Math.max(...s.h);return AIW.h*ah+AIW.l*lines*(this.o.greed&&lines<3&&mh<9?-.6:lines>=4?1.7:1)*1.9+AIW.o*s.holes+AIW.c*s.cov*.35+AIW.b*bu+AIW.w*we+extra-(mh>13?(mh-13)*1.5:0)}
 think(){const W=this.W,p=W.p;let best=null;const tryP=(q,h)=>{if(q.s===HAMMER){let b=null;for(let x=1;x<BW-1;x++){let y=BT;while(y>0&&!W.g[y-1][x])y--;let v=y*.6;for(let j=y-1;j>y-6;j--)for(let i=x-1;i<=x+1;i++)if(j>=0&&W.g[j]&&W.g[j][i]&&W.g[j][i].t===1)v+=3;if(!b||v>b.v)b={v,x,r:0,h:0}}best=b;return}
   const seen=new Set();for(let r=0;r<4;r++){const S=SHP[q.s].r[r],mn=Math.min(...S.map(c=>c[0])),mx=Math.max(...S.map(c=>c[0]));for(let x=-mn;x<=BW-1-mx;x++){let y=p.y+1;const z={s:q.s};if(!W.ok(z,r,x,y)){y=BH;if(!W.ok(z,r,x,y))continue}while(W.ok(z,r,x,y-1))y--;const c=W.cells(z,r,x,y),k=c.map(a=>a.join()).sort().join('|');if(seen.has(k))continue;seen.add(k);let v=this.rate(c)+(this.o.no?(rnd()-.5)*this.o.no:0)-(h?.15:0);if(!best||v>best.v)best={v,x,r,h,y}}}};
  tryP(p,0);if(!W.held&&p.s!==HAMMER){const h=W.hold||W.q[0];if(h&&!this.o.nh)tryP(h,1)}if(this.o.mis&&best&&rnd()<this.o.mis){best.x+=rnd()<.5?1:-1}this.plan=best;this.pp=p;this.k=0}
 // sp: seconds between two moves of the hand
 step(dt){const W=this.W,p=W.p;if(!p||W.dead){return}if(this.pp!==p){this.think();this.t=(this.o.th==null?this.o.sp:this.o.th)*(.7+rnd()*.6)}this.t-=dt;let g=0;while(this.t<=0&&W.p===p&&g++<30){const b=this.plan;if(!b){W.hard();return}if(b.h){b.h=0;W.swap();this.pp=W.p;this.t+=this.o.sp;if(!W.p)return;return}this.k++;const dr=(b.r-p.r+4)%4,dx=b.x-p.x;let done=0;if(this.k>26)done=1;else if(dr)W.turn(dr===3?-1:1)||(done=1);else if(Math.abs(dx)>.4)W.shift(Math.sign(dx))||(done=1);else done=1;if(done){if(this.o.pw!==0&&W.ch>=1&&W.o.pow>=0&&(this.cols().h.reduce((a,c)=>a+c,0)>50||this.cols().holes>5)){W.power();this.pp=null;return}W.hard();return}this.t+=this.o.sp*(.6+rnd()*.8)}}
}
