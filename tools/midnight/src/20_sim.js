// ================= RULES: marbles in a groove. Board: x -5..5, y -7.5..7.5 (a phone held upright), s = way along the groove =================
const RB=.40,DB=.80,BX=5,BY=7.5,EPS=.03,SV=25;
// a groove: corner points with round corners; ds between samples .05. tu = covered pieces [from,to] in shares of the length
class Path{constructor(P0,o){o=o||{};const R=o.r||1.35,q=[],DS=.05;const P=P0.map(p=>[p[0],p[1],p[2]]);
  // round every corner with a piece of a circle
  const out=[P[0].slice(0,2)];for(let i=1;i<P.length-1;i++){const a=P[i-1],b=P[i],c=P[i+1],u=[a[0]-b[0],a[1]-b[1]],v=[c[0]-b[0],c[1]-b[1]],lu=hyp(...u),lv=hyp(...v);if(lu<1e-6||lv<1e-6)continue;u[0]/=lu;u[1]/=lu;v[0]/=lv;v[1]/=lv;const cs=clamp(u[0]*v[0]+u[1]*v[1],-1,1),an=Math.acos(cs);if(PI-an<.02){out.push([b[0],b[1]]);continue}
   let r=b[2]||R,t=r/Math.tan(an/2);const m=Math.min(i===1?lu*.98:lu*.5,i===P.length-2?lv*.98:lv*.5);if(t>m){t=m;r=t*Math.tan(an/2)}const p1=[b[0]+u[0]*t,b[1]+u[1]*t],p2=[b[0]+v[0]*t,b[1]+v[1]*t],bi=[u[0]+v[0],u[1]+v[1]],lb=hyp(...bi),h_=r/Math.sin(an/2),C=[b[0]+bi[0]/lb*h_,b[1]+bi[1]/lb*h_];let a1=Math.atan2(p1[1]-C[1],p1[0]-C[0]),a2=Math.atan2(p2[1]-C[1],p2[0]-C[0]),da=a2-a1;while(da>PI)da-=TAU;while(da<-PI)da+=TAU;const n=Math.max(2,Math.ceil(abs(da)*r/.06));for(let k=0;k<=n;k++)out.push([C[0]+Math.cos(a1+da*k/n)*r,C[1]+Math.sin(a1+da*k/n)*r])}
  out.push(P[P.length-1].slice(0,2));
  // even steps
  let L=0;const acc=[0];for(let i=1;i<out.length;i++){L+=hyp(out[i][0]-out[i-1][0],out[i][1]-out[i-1][1]);acc.push(L)}const n=Math.ceil(L/DS)+1;this.L=L;this.n=n;this.ds=L/(n-1);this.X=new Float32Array(n);this.Y=new Float32Array(n);this.A=new Float32Array(n);let j=1;for(let i=0;i<n;i++){const s=i*this.ds;while(j<out.length-1&&acc[j]<s)j++;const f=clamp((s-acc[j-1])/Math.max(1e-6,acc[j]-acc[j-1]),0,1);this.X[i]=lerp(out[j-1][0],out[j][0],f);this.Y[i]=lerp(out[j-1][1],out[j][1],f)}
  for(let i=0;i<n;i++){const a=Math.max(0,i-2),b=Math.min(n-1,i+2);this.A[i]=Math.atan2(this.Y[b]-this.Y[a],this.X[b]-this.X[a])}
  this.vk=clamp(L/34,.45,1.1);if(o.tu==='x'){this.tu=[];for(let i=0;i<n;i+=3)for(let j=0;j<i-60;j+=3)if(hyp(this.X[i]-this.X[j],this.Y[i]-this.Y[j])<.09){const s=i*this.ds,l=this.tu[this.tu.length-1];if(!l||s>l[1])this.tu.push([s-1.25,s+1.25])}}else this.tu=(o.tu||[]).map(t=>[t[0]*L,t[1]*L]);this.end=[this.X[n-1],this.Y[n-1]]}
 at(s,o){o=o||{};if(s<0){const c=Math.cos(this.A[0]),q=Math.sin(this.A[0]);o.x=this.X[0]+c*s;o.y=this.Y[0]+q*s;o.a=this.A[0];return o}const f=Math.min(this.n-1.001,s/this.ds),i=f|0,k=f-i;o.x=lerp(this.X[i],this.X[i+1],k);o.y=lerp(this.Y[i],this.Y[i+1],k);let a=this.A[i],d=this.A[i+1]-a;if(d>PI)d-=TAU;if(d<-PI)d+=TAU;o.a=a+d*k;return o}
 hid(s){if(s<.05)return true;for(const t of this.tu)if(s>t[0]&&s<t[1])return true;return false}}
// kinds of power inside a marble
const PWK=['bomb','back','slow','zap','fire'];
let BID=1;
// one chain on one groove. b[0] is the front (nearest to the bell)
class Chain{constructor(S,path,o){this.S=S;this.P=path;this.b=[];this.o=o;this.kick=0;this.intro=o.intro*path.L;this.i0=1;this.last=-1;this.run=0;this.sent=0}
 front(){return this.b.length?this.b[0].s:0}
 mk(){const S=this.S,o=S.o;let c;if(this.run>0){c=this.last;this.run--}else{const n=S.nc();let g=0;do c=S.R()*n|0;while(c===this.last&&++g<9);this.last=c;const r=S.R();this.run=r<o.pair?1:r<o.pair+o.tri?2:0;if(this.run===2&&o.no3)this.run=1}
  const B={id:BID++,c,s:0,w:1,pw:'',pt:0,sh:0,st:0,j:0,x:0,y:0,hx:0,hy:0,fl:1};const q=S.R();if(q<o.stone)B.st=1;else if(q<o.stone+o.shell)B.sh=1;this.sent++;return B}
 gap(i){return this.b[i].s-this.b[i+1].s-DB*(this.b[i].w+this.b[i+1].w)/2}
 segs(){const a=[],n=this.b.length;let e=n-1;while(e>=0){let s=e;while(s>0&&this.gap(s-1)<=EPS)s--;a.push([s,e]);e=s-1}return a}// from the tail to the front
 step(dt){const S=this.S,b=this.b;let v=S.speed(this);
  for(const q of b)if(q.w<1){q.w=Math.min(1,q.w+dt/.10);if(q.w>=1)q.ck=1}
  // new marbles come out of the hole
  if(S.supply(this)){if(!b.length){const q=this.mk();q.s=-.01;b.push(q);S.ev.push({k:'in',ch:this})}let g=0;while(b[b.length-1].s>=0&&++g<30&&S.supply(this)){const t=b[b.length-1],q=this.mk();q.s=Math.min(-.001,t.s-DB*(1+t.w)/2);b.push(q)}}
  if(!b.length)return;const G=this.segs();
  if(S.back>0){for(const q of b)q.s-=S.backV*dt}else{
   if(this.i0){if(this.front()>=this.intro){this.i0=0;S.ev.push({k:'ready',ch:this})}}
   else if(this.S.supply(this)&&b[G[0][0]].s<this.P.L*.22)v=Math.max(v,3.2);
   let k=this.kick;if(k){this.kick*=Math.exp(-dt*7);if(abs(this.kick)<.05)this.kick=0}
   const d=(v-k)*dt,[s0,e0]=G[0];for(let i=s0;i<=e0;i++)b[i].s+=d}
  // pushing forward from the tail
  for(let i=b.length-2;i>=0;i--){const m=b[i+1].s+DB*(b[i].w+b[i+1].w)/2;if(b[i].s<m){if(b[i].al&&b[i].w>=1&&b[i+1].w>=1){b[i].al=0;S.ev.push({k:'clack',x:b[i].x,y:b[i].y})}b[i].s=m}}
  // two sides of a hole with the same colour pull each other
  for(let gi=1;gi<G.length;gi++){const[s,e]=G[gi];if(e+1>=b.length)continue;const A=b[e],B=b[e+1],g=this.gap(e);if(g<=EPS){A.pv=undefined;continue}if(!S.same(A,B)){A.pv=undefined;b[e].al=1;continue}
   if(A.pv===undefined){A.pv=1.2;S.ev.push({k:'pull',x:A.x,y:A.y})}A.pv=Math.min(17,A.pv+30*dt);const d=Math.min(g,A.pv*dt);for(let i=s;i<=e;i++)b[i].s-=d;if(d>=g-1e-6){const pv=A.pv;A.pv=undefined;S.ev.push({k:'slam',x:A.x,y:A.y,v:clamp(pv/12,.3,1),n:e-s+1});
     // the blow goes through the rest and throws it back a little
     if(gi===1)this.kick=Math.min(9,this.kick+2.2+pv*.28+S.combo*.5);S.cx=1;if(!this.match(e,1))S.combo=0;return this.pos()}}
  for(let i=0;i<b.length;i++)if(b[i].ck){b[i].ck=0;const sh=b[i].sho;b[i].sho=0;if(!this.match(i,0)&&sh){S.combo=0;S.strk=0;S.ev.push({k:'nomatch'})}break}
  this.pos();if(this.b.length&&this.b[0].s>=this.P.L-.12&&!S.lost)S.lose(this)}
 pos(){const o={};for(const q of this.b){this.P.at(q.s,o);if(q.fl<1){q.fl=Math.min(1,q.w);const e=ease(q.fl);q.x=lerp(q.hx,o.x,e);q.y=lerp(q.hy,o.y,e)}else{q.x=o.x;q.y=o.y}q.a=o.a}}
 // three or more of one colour around i go
 match(i,pull){const S=this.S,b=this.b,q=b[i];if(!q||q.st)return false;let lo=i,hi=i;while(lo>0&&this.gap(lo-1)<=EPS&&S.same(b[lo-1],b[lo]))lo--;while(hi<b.length-1&&this.gap(hi)<=EPS&&S.same(b[hi],b[hi+1]))hi++;const n=hi-lo+1;if(n<3)return false;
  S.combo++;if(!pull)S.strk++;S.maxc=Math.max(S.maxc,S.combo);const D=[],K=[];for(let k=lo;k<=hi;k++)(b[k].sh?K:D).push(b[k]);const mid=b[(lo+hi)>>1];
  // stones beside the group break too, the crust of a neighbour falls off
  for(const k of[lo-1,hi+1]){const z=b[k];if(z&&(k<lo?this.gap(k):this.gap(hi))<=EPS){if(z.st)D.push(z);else if(z.sh)K.push(z)}}
  for(const z of K){z.sh=0;S.ev.push({k:'crack',x:z.x,y:z.y,c:z.c})}
  const pt=S.pay(D.length,mid.x,mid.y,pull);S.ev.push({k:'pop',L:D.map(z=>({x:z.x,y:z.y,c:z.c,st:z.st,id:z.id})),n:D.length,combo:S.combo,pull,pt,x:mid.x,y:mid.y,gapb:S.gapb});S.gapb=0;this.kill(D);const P=D.filter(z=>z.pw);for(const z of P)S.power(z.pw,z,this);return true}
 kill(D){const s=new Set(D);for(let i=this.b.length-1;i>=0;i--)if(s.has(this.b[i])){const z=this.b[i];if(i>0&&this.b[i-1])this.b[i-1].al=1;z.dead=1;this.b.splice(i,1)}}
 // marbles the shot can touch
 hit(x,y,r){let bi=-1,bd=r*r;for(let i=0;i<this.b.length;i++){const q=this.b[i];if(q.s<.1||this.P.hid(q.s))continue;const d=(q.x-x)**2+(q.y-y)**2;if(d<bd){bd=d;bi=i}}return bi}
 put(i,x,y,c,o){const b=this.b,q=b[i],f=(x-q.x)*Math.cos(q.a)+(y-q.y)*Math.sin(q.a)>0,s=q.s+(f?1:-1)*DB*q.w/2,B=Object.assign({id:BID++,c,s,w:.001,pw:'',pt:0,sh:0,st:0,j:0,x,y,hx:x,hy:y,fl:0,sho:1,a:q.a},o);if(q.w<1)B.s=q.s+(f?.001:-.001);b.splice(f?i:i+1,0,B);return B}}
// one table
class Sim{constructor(o){this.o=Object.assign({n:4,v:.62,goal:1000,pair:.42,tri:.10,stone:0,shell:0,pwE:9,pk:['bomb','slow'],pow:-1,seed:1,sh:[[0,-4]],bmp:[],inf:0,ease:0,prev:1},o);const q=this.o;q.intro=q.intro||.34;this.R=rng(q.seed);this.RX=rng(q.seed*7+3);this.t=0;this.ev=[];this.score=0;this.fill=0;this.combo=0;this.maxc=0;this.strk=0;this.gapb=0;this.back=0;this.slow=0;this.frz=0;this.rush=0;this.lost=0;this.won=0;this.sup=1;this.shots=[];this.cd=0;this.n=0;this.pops=0;this.acc=0;this.ch=0;this.si=0;this.fireN=0;this.jokN=0;this.pntN=0;this.pwT=q.pwE*.7;this.itT=11;this.it=null;this.its=0;this.dark=0;this.speedK=1;
  this.C=q.paths.map(p=>new Chain(this,p,{intro:q.intro}));this.boss=q.boss?new Guard(this,q.boss):null;this.cur=this.pick();this.nxt=this.pick()}
 get S0(){return this.o.sh[this.si]}
 nc(){return this.o.n}
 // same colour? a joker fits everything
 same(a,b){return!a.st&&!b.st&&(a.c===b.c||a.j||b.j)}
 supply(ch){return this.boss?this.boss.hp>0&&!this.won:this.sup===1&&!this.won}
 speed(ch){const o=this.o,L=ch.P.L;if(this.lost)return 15;if(ch.i0)return Math.max(3,Math.min(9.5,(ch.intro-ch.front())*2.6+1.2))*(o.fastIn||1);if(this.frz>0)return 0;let v=o.v*ch.P.vk*this.speedK*(1-.09*this.o.ease);const f=ch.front()/L;if(f>.72)v*=lerp(1,.55,clamp((f-.72)/.2,0,1));if(this.slow>0)v*=.35;if(this.rush>0)v*=2.4;if(!this.sup&&!this.boss)v*=1.12;return v}
 // colours that are still on the table
 cols(){const m=new Set();let vis=0;for(const c of this.C)for(const q of c.b)if(!q.st&&q.s>.1){m.add(q.c);vis++}return vis?[...m]:null}
 pick(){const m=this.cols();const R=this.RX;let c;if(!m)c=R()*this.nc()|0;else{
   // most often a colour from the front half, so nobody waits for luck
   const f=[];for(const ch of this.C){const n=Math.min(ch.b.length,34);for(let i=0;i<n;i++)if(!ch.b[i].st&&ch.b[i].s>.1)f.push(ch.b[i].c)}c=R()<.62&&f.length?f[R()*f.length|0]:m[R()*m.length|0];if(c===this.lp&&c===this.lp2&&m.length>1)c=m.filter(x=>x!==c)[R()*(m.length-1)|0]}this.lp2=this.lp;this.lp=c;return c}
 fix(){const m=this.cols();if(!m)return;if(!m.includes(this.cur)){this.cur=m[this.RX()*m.length|0];this.ev.push({k:'recol'})}if(!m.includes(this.nxt))this.nxt=m[this.RX()*m.length|0]}
 swap(){if(this.lost||this.won)return;[this.cur,this.nxt]=[this.nxt,this.cur];this.ev.push({k:'swap'})}
 hop(i){if(this.o.sh.length<2||this.lost)return;const n=i==null?(this.si+1)%this.o.sh.length:i;if(n===this.si)return;const a=this.S0;this.si=n;this.ev.push({k:'hop',a,b:this.S0})}
 busy(){return this.shots.length>2||this.cd>0||this.lost||this.won||this.C.every(c=>c.i0)}
 shoot(a){if(this.busy())return false;const[x,y]=this.S0,f=this.fireN>0,mk=(an,c)=>this.shots.push({id:BID++,x:x+Math.cos(an)*.9,y:y+Math.sin(an)*.9,vx:Math.cos(an),vy:Math.sin(an),c,t:0,j:!f&&this.jokN>0?1:0,p:!f&&this.pntN>0?1:0,f:f?1:0,ox:x,oy:y,bn:0});mk(a,this.cur);this.n++;this.cd=.17;if(f)this.fireN--;else if(this.jokN>0)this.jokN--;else if(this.pntN>0)this.pntN--;this.ev.push({k:'shot',a,c:this.cur,f});if(!f){this.cur=this.nxt;this.nxt=this.pick()}this.fix();return true}
 // powers: 0 fire, 1 joker, 2 frost, 3 paint
 cast(){const p=this.o.pow;if(p<0||this.ch<1||this.lost||this.won)return false;this.ch=0;if(p===0)this.fireN=1;else if(p===1)this.jokN=3;else if(p===2)this.frz=6;else this.pntN=1;this.ev.push({k:'cast',p});return true}
 pay(n,x,y,pull){const c=this.combo,g=this.gapb,st=!pull&&this.strk>2?Math.min(10,this.strk-2)*10:0,pt=n*10*Math.min(c,9)+(n>3?(n-3)*10:0)+g*100+st;this.score+=pt;this.pops+=n;if(this.o.pow>=0)this.ch=Math.min(1,this.ch+n/(this.o.chN||42));if(!this.boss){this.fill=Math.min(1,this.score/this.o.goal);if(this.fill>=1&&this.sup&&!this.o.inf){this.sup=0;this.ev.push({k:'full'})}}if(this.boss)this.boss.hurt(n*(1+.35*(c-1))+g*2,x,y);this.sentAtk=(this.sentAtk||0);if(this.o.duel){const a=(c>1?c-1:0)+(n>=5?1:0)+(g?1:0);if(a)this.ev.push({k:'atk',n:a})}return pt}
 // something bursts: everything within r
 blast(x,y,r,why){const D=[];for(const ch of this.C){const q=ch.b.filter(z=>z.s>.1&&!ch.P.hid(z.s)&&(z.x-x)**2+(z.y-y)**2<r*r);if(q.length){const L=q.map(z=>({x:z.x,y:z.y,c:z.c,st:z.st,id:z.id}));D.push(...L);const pw=q.filter(z=>z.pw);ch.kill(q);for(const z of pw)if(z.pw!=='bomb')this.power(z.pw,z,ch);else this.later.push([.12,()=>this.power('bomb',z,ch)])}}if(D.length){const pt=D.length*10;this.score+=pt;this.pops+=D.length;if(!this.boss){this.fill=Math.min(1,this.score/this.o.goal);if(this.fill>=1&&this.sup&&!this.o.inf){this.sup=0;this.ev.push({k:'full'})}}else this.boss.hurt(D.length*.8,x,y);if(this.o.pow>=0&&why!=='fire')this.ch=Math.min(1,this.ch+D.length/90)}this.ev.push({k:'blast',x,y,r,L:D,why});if(this.boss&&why==='bomb'&&hyp(this.boss.x-x,this.boss.y-y)<r+1)this.boss.hurt(6,x,y);return D.length}
 power(k,z,ch){this.ev.push({k:'pw',p:k,x:z.x,y:z.y,c:z.c});if(k==='bomb')this.blast(z.x,z.y,2.05+(this.o.br||0),'bomb');else if(k==='back'){this.back=1.15;this.backV=5.2}else if(k==='slow')this.slow=8;else if(k==='fire')this.fireN=1;else if(k==='zap'){const L=[];for(const c of this.C){const q=c.b.filter(b=>!b.st&&b.c===z.c&&b.s>.1&&!c.P.hid(b.s)).slice(0,14);for(const b of q)L.push({x:b.x,y:b.y,c:b.c,id:b.id});c.kill(q)}if(L.length){this.score+=L.length*10;this.pops+=L.length;if(this.boss)this.boss.hurt(L.length*.8,z.x,z.y);else{this.fill=Math.min(1,this.score/this.o.goal);if(this.fill>=1&&this.sup&&!this.o.inf){this.sup=0;this.ev.push({k:'full'})}}}this.ev.push({k:'zap',x:z.x,y:z.y,L})}}
 later=[];
 lose(ch){this.lost=1;this.lt=0;this.ev.push({k:'lost',ch})}
 // a line from the shooter: where does it end? used by the aiming line and by the stand-ins
 trace(a,from,max){let[x,y]=from||this.S0,vx=Math.cos(a),vy=Math.sin(a),pts=[[x,y]],len=0,bn=0;x+=vx*.9;y+=vy*.9;for(;len<(max||26);len+=.16){x+=vx*.16;y+=vy*.16;for(const m of this.o.bmp){const r=m[2]+RB,dx=x-m[0],dy=y-m[1],d=hyp(dx,dy);if(d<r){const nx=dx/d,ny=dy/d,dn=vx*nx+vy*ny;if(dn<0){vx-=2*dn*nx;vy-=2*dn*ny;x=m[0]+nx*r;y=m[1]+ny*r;pts.push([x,y]);if(++bn>4)return{pts}}}}if(this.boss&&this.boss.hits(x,y)){pts.push([x,y]);return{pts,boss:1}}let hit=null;for(const ch of this.C){const i=ch.hit(x,y,DB*.86);if(i>=0){hit={ch,i};break}}if(hit){pts.push([x,y]);return{pts,ch:hit.ch,i:hit.i,x,y}}if(abs(x)>BX+1.2||abs(y)>BY+1.2)break}pts.push([x,y]);return{pts}}
 fly(dt){const S=this.shots;for(let i=S.length-1;i>=0;i--){const q=S[i];const sv=this.o.sv||SV;let n=Math.ceil(sv*dt/.2),dead=0;const st=sv*dt/n;q.t+=dt;for(;n-->0&&!dead;){q.x+=q.vx*st;q.y+=q.vy*st;
    for(const m of this.o.bmp){const r=m[2]+RB,dx=q.x-m[0],dy=q.y-m[1],d=hyp(dx,dy);if(d<r){const nx=dx/d,ny=dy/d,dn=q.vx*nx+q.vy*ny;if(dn<0){q.vx-=2*dn*nx;q.vy-=2*dn*ny;q.x=m[0]+nx*r;q.y=m[1]+ny*r;q.bn++;q.ox=q.x;q.oy=q.y;m.hit=1;this.ev.push({k:'bump',x:q.x,y:q.y,m});if(q.bn>6)dead=1}}}
    const T=this.it;if(T&&hyp(q.x-T.x,q.y-T.y)<.85){this.ev.push({k:'item',x:T.x,y:T.y});this.its++;this.score+=50;this.it=null;this.itT=14+this.RX()*8}
    if(this.boss&&this.boss.hits(q.x,q.y)){this.boss.shot(q);dead=1;break}
    if(q.f){let k=0;for(const ch of this.C){let j;while((j=ch.hit(q.x,q.y,1.02))>=0&&k<9){k++;break}if(j>=0){this.blast(q.x,q.y,1.05,'fire');q.kn=(q.kn||0)+1}}}
    else for(const ch of this.C){const j=ch.hit(q.x,q.y,DB*.9);if(j>=0){this.land(q,ch,j);dead=1;break}}
    if(abs(q.x)>BX+1.6||abs(q.y)>BY+1.6){dead=1;if(!q.f){this.strk=0;this.ev.push({k:'miss',x:q.x,y:q.y})}}}
   if(dead)S.splice(i,1)}}
 // the shot went between two groups on its way
 gaps(q){let n=0;for(const ch of this.C){const P=ch.P,b=ch.b;if(b.length<2)continue;const dx=q.x-q.ox,dy=q.y-q.oy,l=hyp(dx,dy);if(l<1)continue;const ux=dx/l,uy=dy/l;let pv=null;for(let i=0;i<P.n;i+=2){const rx=P.X[i]-q.ox,ry=P.Y[i]-q.oy,al=rx*ux+ry*uy,sd=rx*uy-ry*ux;if(pv!==null&&(sd>0)!==(pv>0)&&abs(sd-pv)<1&&al>.5&&al<l-.75){const s=i*P.ds;if(!P.hid(s)&&b[0].s>s+DB*.6&&b.some(z=>z.s<s-DB*.6&&z.s>.2))n++}pv=sd}}return Math.min(n,3)}
 land(q,ch,j){this.gapb=q.p?0:this.gaps(q);if(this.gapb)this.gapS=this.gapb;const z=ch.b[j];if(q.p){let n=0;for(let i=Math.max(0,j-3);i<=Math.min(ch.b.length-1,j+3);i++){const b=ch.b[i];if(!b.st&&!b.pw){b.c=q.c;b.sh=0;n++}}this.ev.push({k:'paint',x:z.x,y:z.y,c:q.c})}
  const B=ch.put(j,q.x,q.y,q.c,{j:q.j});this.combo=0;this.ev.push({k:'hit',x:q.x,y:q.y,c:q.c,id:B.id,sid:q.id,on:z.id})}
 step(dt){if(this.done)return;this.t+=dt;if(this.cd>0)this.cd-=dt;for(const k of['slow','frz','rush','dark'])if(this[k]>0){this[k]-=dt;if(this[k]<=0){this[k]=0;this.ev.push({k:k+'0'})}}if(this.back>0)this.back-=dt;
  for(let i=this.later.length-1;i>=0;i--){const q=this.later[i];if((q[0]-=dt)<=0){this.later.splice(i,1);q[1]()}}
  this.fly(dt);for(const c of this.C)c.step(dt);
  if(this.lost){this.lt+=dt;for(const c of this.C){const e=c.P.L-.05;for(let i=c.b.length-1;i>=0;i--)if(c.b[i].s>=e){this.ev.push({k:'gulp',x:c.b[i].x,y:c.b[i].y,c:c.b[i].c,ch:c});c.b.splice(i,1)}
     // the holes close, everything runs
     for(let i=0;i<c.b.length;i++)c.b[i].s+=dt*Math.min(17,this.lt*22)}if(this.C.every(c=>!c.b.length)||this.lt>3.4)this.done=1;return}
  if(!this.won&&!this.C.some(c=>c.i0)){this.powers(dt);this.items(dt);if(this.boss)this.boss.step(dt)}
  if(this.o.up){this.speedK=1+Math.min(1.6,this.t/this.o.up)}
  if(!this.won&&!this.shots.length&&(this.boss?this.boss.hp<=0:!this.sup)&&this.C.every(c=>!c.b.length))this.win()}
 win(){this.won=1;this.wt=this.t;this.ev.push({k:'won'})}
 // powers wake up inside marbles that can be seen
 powers(dt){for(const c of this.C)for(const q of c.b)if(q.pw&&(q.pt-=dt)<=0){q.pw='';this.ev.push({k:'pwoff',x:q.x,y:q.y})}
  if((this.pwT-=dt)>0||!this.o.pk.length)return;this.pwT=this.o.pwE*(.7+this.RX()*.6);const c=this.C[this.RX()*this.C.length|0],L=c.b.filter(q=>!q.pw&&!q.st&&!q.sh&&q.s>1.5&&!c.P.hid(q.s));if(L.length<6)return;const q=L[this.RX()*L.length|0],k=this.o.pk[this.RX()*this.o.pk.length|0];q.pw=k;q.pt=15;this.ev.push({k:'pwon',x:q.x,y:q.y,p:k})}
 // a coin comes up somewhere for a few seconds
 items(dt){const I=this.o.itp;if(!I||!I.length)return;if(this.it){if((this.it.t-=dt)<=0){this.it=null;this.itT=13+this.RX()*8;this.ev.push({k:'itoff'})}return}if((this.itT-=dt)<=0){const p=I[this.RX()*I.length|0];this.it={x:p[0],y:p[1],t:8};this.ev.push({k:'iton',x:p[0],y:p[1]})}}
 // stones and other things a rival or a guardian throws in: they fall into the chain
 thr(n,o){const c=this.C.filter(q=>q.b.length>5)[0];if(!c)return;for(let i=0;i<n;i++)this.later.push([i*.16,()=>{const L=[];for(let j=0;j<c.b.length;j++)if(c.b[j].s>1&&!c.P.hid(c.b[j].s)&&c.b[j].s<c.P.L*.8)L.push(j);if(!L.length)return;const j=L[this.RX()*L.length|0],q=c.b[j],B={id:BID++,c:this.RX()*this.nc()|0,s:q.s-DB*q.w/2,w:.001,pw:'',pt:0,sh:0,st:1,j:0,x:q.x,y:q.y,hx:q.x,hy:q.y,fl:0,a:q.a};Object.assign(B,o);c.b.splice(j+1,0,B);this.ev.push({k:'stone',x:q.x,y:q.y})}])}
 danger(){let m=0;for(const c of this.C)if(c.b.length&&!c.i0)m=Math.max(m,c.front()/c.P.L);return m}}
// ================= GUARDIANS: sit on the table and throw things =================
class Guard{constructor(S,o){this.S=S;Object.assign(this,{r:1.15},o);this.hpm=this.hp;this.cd=o.cd0||9;this.i=0;this.open=0;this.ot=11;this.hitT=0}
 get next(){return this.at[this.i%this.at.length]}
 hits(x,y){return this.hp>0&&hyp(x-this.x,y-this.y)<this.r+RB*.7}
 hurt(d,x,y){if(this.hp<=0)return;this.hp=Math.max(0,this.hp-d);this.S.ev.push({k:'hurt',d,x,y,hp:this.hp});if(this.hp<=0)this.die()}
 // a marble straight into him: only the open heart feels it
 shot(q){const S=this.S;if(this.open>0){S.ev.push({k:'core',x:q.x,y:q.y});this.hurt(q.f?18:9,q.x,q.y);S.score+=100;this.open=Math.min(this.open,.25)}else{S.ev.push({k:'cling',x:q.x,y:q.y,c:q.c});if(q.f)this.hurt(6,q.x,q.y)}}
 die(){const S=this.S;S.ev.push({k:'bdie'});S.rush=0;S.dark=0;S.later.push([.9,()=>{for(const c of S.C){const L=c.b.map(z=>({x:z.x,y:z.y,c:z.c,st:z.st,id:z.id,h:z.s<.1||c.P.hid(z.s)}));c.b.length=0;S.ev.push({k:'blast',x:this.x,y:this.y,r:9,L:L.filter(z=>!z.h),why:'end'})}}])}
 step(dt){const S=this.S;if(this.hp<=0)return;const an=1-this.hp/this.hpm;if(this.open>0){this.open-=dt;if(this.open<=0){this.open=0;this.ot=8+S.RX()*4;S.ev.push({k:'shut'})}}else if((this.ot-=dt)<=0){this.open=5;S.ev.push({k:'open'})}
  this.cd-=dt;if(this.cd<=0){const a=this.next;this.i++;this.cd=(this.cdn||10)*(1-.3*an)*(1+.12*S.o.ease);S.ev.push({k:'atkb',a});if(a==='stone')S.thr(3+(an>.5?1:0),{});else if(a==='shell'){let n=0;for(const c of S.C)for(const q of c.b)if(!q.st&&!q.pw&&q.s>1&&!c.P.hid(q.s)&&S.RX()<.22&&n<14){q.sh=1;n++}}else if(a==='rush')S.rush=3.2;else if(a==='dark')S.dark=6.5;else if(a==='mix'){for(const c of S.C){const L=c.b.filter(q=>!q.st&&q.s>1);const i=S.RX()*Math.max(1,L.length-14)|0;for(const q of L.slice(i,i+12)){q.c=S.RX()*S.nc()|0;S.ev.push({k:'crack',x:q.x,y:q.y,c:q.c,q:1})}}}else if(a==='more')S.thr(6,{st:0})}}}
// ================= A STAND-IN: looks along many lines, takes the best one =================
class Brain{constructor(S,o){this.S=S;this.o=Object.assign({th:.55,er:.02,k:120,no:.15},o);this.t=.6;this.a=0}
 val(ch,i,x,y,c,j){const S=this.S,b=ch.b,q=b[i],f=(x-q.x)*Math.cos(q.a)+(y-q.y)*Math.sin(q.a)>0,k=f?i:i+1;let lo=k-1,hi=k,n=0;const eq=z=>z&&!z.st&&(z.c===c||j);while(lo>=0&&eq(b[lo])&&(lo===k-1?(f?ch.gap(lo)<=EPS||0:1):ch.gap(lo)<=EPS)){n++;lo--}while(hi<b.length&&eq(b[hi])&&(hi===k?1:ch.gap(hi-1)<=EPS)){n++;hi++}let v=n>=2?10+n*2:n*2.2;if(n>=2){for(let z=lo+1;z<hi;z++)if(b[z].pw)v+=7;const A=b[lo],B=b[hi];if(A&&B&&!A.st&&!B.st&&A.c===B.c){v+=5;let m=0,l=lo,h=hi;while(l>=0&&b[l].c===A.c&&!b[l].st){m++;l--}while(h<b.length&&b[h].c===A.c&&!b[h].st){m++;h++}if(m>=3)v+=9}v+=ch.b[i].s/ch.P.L*9}else v+=ch.b[i].s/ch.P.L*(n?1:-1);return v}
 step(dt){const S=this.S;if(S.lost||S.won)return;if((this.t-=dt)>0||S.busy())return;const o=this.o,Q=this.q||(this.q={i:0,bs:-1e9,ba:0,sw:0,of:rnd()*TAU});
  if(!Q.i&&S.o.pow>=0&&S.ch>=1&&(S.danger()>.5||rnd()<.25))S.cast();const n=o.k;for(let m=0;m<(o.per||n)&&Q.i<n;m++,Q.i++){const a=Q.of+Q.i/n*TAU,r=S.trace(a);if(r.boss){const v=S.boss.open>0?26:-9;if(v>Q.bs){Q.bs=v;Q.ba=a;Q.sw=0}continue}if(!r.ch)continue;for(const[c,q]of[[S.cur,0],[S.nxt,1]]){if(q&&rnd()<o.no)continue;const v=this.val(r.ch,r.i,r.x,r.y,c,S.jokN>0)-(q?.6:0)+rnd()*o.no*6;if(v>Q.bs){Q.bs=v;Q.ba=a;Q.sw=q}}}
  if(Q.i<n)return;this.q=null;this.t=o.th*(.75+rnd()*.5);const{bs,ba,sw}=Q;
  if(S.o.sh.length>1&&bs<8&&rnd()<.4){S.hop();this.t=.3;return}if(bs<-1e8)return;if(sw)S.swap();this.a=ba+(rnd()+rnd()-1)*o.er*2;S.shoot(this.a)}}
