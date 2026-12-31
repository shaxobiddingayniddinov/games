// ================= CARS: bodies made from curves, painted by code =================
// car space: +z = forward, +x = left, y = up, metres. Everything our own design.
const AW=6.8,AS=1.98,AH=AS*2+2; // picture of a car, in metres: left side, right side, top, front, back, plate
const chUV={L:(x,y,z)=>[2.4-z,AS-y],R:(x,y,z)=>[z+2.4,AS*2-y],T:(x,y,z)=>[z+2.4,AS*2+1-x],F:(x,y)=>[5.8+x,AS-y],B:(x,y)=>[5.8-x,AS*2-y],P:(x,y)=>[5.8+x,AS*2+1-y]};
const cp=(v,e)=>sgn(v)*Math.pow(abs(v),e);
// half outline of a slice (front middle -> back middle), n+1 points spread evenly
function outl(zF,zR,W,o,n){const D=200,pts=[],zc=(zF+zR)/2,L=(zF-zR)/2;let s=0;const cs=[0];for(let i=0;i<=D;i++){const a=PI*i/D,e=2/(a<PI/2?o.nF:o.nR);let z=zc+L*cp(Math.cos(a),e),x=W*cp(Math.sin(a),2/(o.m||5));if(i===D||i===0)x=0;z-=(a<PI/2?o.bF||0:-(o.bR||0))*Math.pow(x/W,2)*Math.abs(Math.cos(a))**.3;x*=o.tp?o.tp(z):1;pts.push([x,z]);if(i){s+=hyp(x-pts[i-1][0],z-pts[i-1][1]);cs.push(s)}}
 const r=[];let k=0;for(let j=0;j<=n;j++){const q=s*j/n;while(k<D-1&&cs[k+1]<q)k++;const t=clamp((q-cs[k])/(cs[k+1]-cs[k]||1),0,1);r.push([lerp(pts[k][0],pts[k+1][0],t),lerp(pts[k][1],pts[k+1][1],t)])}r[0][0]=0;r[n][0]=0;return r}
// a closed shell of slices with a lid
function shell(B,s,det,kind){const n=Math.round(s.n*det),M=Math.max(5,Math.round(s.M*Math.sqrt(det))),K=Math.max(4,Math.round((s.K||10)*det)),V=B.v,F=B.f,b0=V.length/3,F1=crv(s.f),R1=crv(s.r),W1=crv(s.w),yb=crv(s.y0),ys=crv(s.y1),yt=crv(s.top),N=2*n,TS=s.ts||[];
 const ts=[];for(let k=0;k<=M;k++)ts.push(TS.length?0:k/M);if(TS.length){for(let k=0;k<=M;k++){const u=k/M*(TS.length-1),i=Math.min(TS.length-2,u|0);ts[k]=lerp(TS[i],TS[i+1],u-i)}}
 for(let k=0;k<=M;k++){const t=ts[k],O=outl(F1(t),R1(t),W1(t),s,n);for(let j=0;j<N;j++){const h=j<=n?O[j]:O[N-j];let x=h[0]*(j<=n?1:-1),z=h[1],y=lerp(yb(z),ys(z),t);if(s.mod){const q=s.mod(abs(x),y,z,t);x=sgn(x)*q[0];y=q[1];z=q[2]}V.push(x,y,z)}}
 const id=(k,j)=>b0+k*N+((j+N)%N),top=[];for(let k=0;k<M;k++)for(let j=0;j<N;j++)F.push([id(k,j),id(k+1,j),id(k+1,j+1),id(k,j+1),kind,'w',(j<n?1:-1),kind*4096+j]);
 // lid: rungs from the left edge to the right edge
 const row=[];for(let j=0;j<=n;j++){const a=id(M,j),b=id(M,N-j),x=V[a*3],y=V[a*3+1],z=V[a*3+2],yc=Math.max(yt(z),y);const r=[];if(j===0||j===n){for(let q=0;q<=K;q++)r.push(a)}else for(let q=0;q<=K;q++){const u=1-2*q/K,uu=sgn(u)*Math.pow(abs(u),.8);if(q===0){r.push(a);continue}if(q===K){r.push(b);continue}let py=y+(yc-y)*(1-Math.pow(abs(uu),s.cr||3.2));V.push(x*uu,py,z);r.push(V.length/3-1)}row.push(r)}
 for(let j=0;j<n;j++)for(let q=0;q<K;q++){const a=row[j][q],b=row[j+1][q],c=row[j+1][q+1],d=row[j][q+1],z=(V[a*3+2]+V[c*3+2])/2,x=(V[a*3]+V[c*3])/2;const l=[a,d,c,b].filter((v,i,A)=>A.indexOf(v)===i);if(l.length>2)F.push([...(l.length===4?l:[l[0],l[1],l[2],-1]),kind,s.hood&&z>s.hood[0]&&z<s.hood[1]&&abs(x)<s.hood[2]?'h':'t',0])}
 return{N,n,M,b0,id}}
// det: 1 near, 0.5 far
function carShape(sp,det){const B={v:[],f:[]},A=sp.arch,ax=sp.ax,R=sp.R;const inA=(y,z)=>{for(const zw of ax){const d=hyp(z-zw,y-R);if(d<A.r)return[zw,d]}return null};
 const T=shell(B,Object.assign({n:128,M:15,K:12,mod(x,y,z,t){const sd=sst(.45,.8,x/(sp.W||.85));for(const zw of ax){const d=hyp(z-zw,y-R);x+=A.fl*sd*(1-sst(A.r+(A.in||.01),A.r+A.fw,d))*(y>R-.1?1:sst(R-.35,R-.1,y))}return[x,y,z]}},sp.tub),det,0),V=B.v;
 // cut the wheel arches: vertices inside the circle that touch the outside are pulled onto it
 const nV=V.length/3,ins=new Uint8Array(nV),W0=(sp.W||.85)*.55;for(let i=0;i<nV;i++)if(abs(V[i*3])>W0&&V[i*3+1]<R+A.r+.02&&inA(V[i*3+1],V[i*3+2]))ins[i]=1;
 const keep=[],mv=new Set();for(const f of B.f){const l=[f[0],f[1],f[2],f[3]].filter(i=>i>=0),c=l.reduce((a,i)=>a+ins[i],0);if(c===l.length)continue;keep.push(f);if(c)for(const i of l)if(ins[i])mv.add(i)}
 for(const i of mv){const z=V[i*3+2],y=V[i*3+1],[zw,d]=inA(y,z);const k=A.r/(d||.01);if(y-R<A.r*.3){/* low down: straight to the side, no spikes under the bumper */V[i*3+2]=zw+sgn(z-zw)*Math.sqrt(Math.max(0,A.r*A.r-(y-R)*(y-R)))}else{V[i*3+1]=R+(y-R)*k;V[i*3+2]=zw+(z-zw)*k}}B.f=keep;B.rim=[...mv];
 if(sp.cab)shell(B,Object.assign({n:92,M:12,K:8},sp.cab),det,1);
 return B}
// mesh with smooth normals, cut into picture areas. Returns arrays + map vertex -> welded vertex (needed for dents)
let carMesh=function(sp,det){const B=carShape(sp,det),V=B.v,nV=V.length/3,N=new Float32Array(nV*3),fn=[];
 const tri=[];for(const f of B.f){const a=[f[0],f[2],f[1]];tri.push([a,f]);if(f[3]>=0)tri.push([[f[0],f[3],f[2]],f])}
 for(const t of tri){const[a,b,c]=t[0];V1.set(V[b*3]-V[a*3],V[b*3+1]-V[a*3+1],V[b*3+2]-V[a*3+2]);V2.set(V[c*3]-V[a*3],V[c*3+1]-V[a*3+1],V[c*3+2]-V[a*3+2]);V1.cross(V2);for(const i of[a,b,c]){N[i*3]+=V1.x;N[i*3+1]+=V1.y;N[i*3+2]+=V1.z}t[2]=[V1.x,V1.y,V1.z]}
 for(let i=0;i<nV;i++){const l=hyp(N[i*3],N[i*3+1],N[i*3+2])||1;N[i*3]/=l;N[i*3+1]/=l;N[i*3+2]/=l}
 const parts={b:{p:[],n:[],u:[],w:[],i:[]},h:{p:[],n:[],u:[],w:[],i:[]}},maps={b:new Map(),h:new Map()};
 // a whole column of faces takes the same picture: straight edges between side and front / back
 const col=new Map();for(const[,f,nn]of tri)if(f[5]==='w'){const q=col.get(f[7])||[0,0];q[0]+=nn[0];q[1]+=nn[2];col.set(f[7],q)}
 for(const[t,f,nn]of tri){let c;const cq=f[5]==='w'?col.get(f[7]):[0,1],cn=f[4]===0&&cq[1]>0?[nn[0],nn[2]]:cq,l=hyp(cn[0],cn[1])||1,nx=cn[0]/l,nz=cn[1]/l;if(f[5]!=='w')c='T';else{const q=f[4]===1?.62:sp.cq||.74;c=abs(nx)>abs(nz)*q?(nx>0?'L':'R'):(nz>0?'F':'B');/* the edges of the wheel arches always belong to the side */if(f[4]===0&&(c==='F'||c==='B')){const m=k=>(V[t[0]*3+k]+V[t[1]*3+k]+V[t[2]*3+k])/3,xc=m(0),zc=m(2),fr=c==='F',zw=sp.ax[fr?0:1];if(abs(xc)>(sp.W||.85)*.5&&((fr?zc<zw:zc>zw)||hyp(zc-zw,m(1)-sp.R)<sp.arch.r+.065))c=xc>0?'L':'R'}}
  const k=f[5]==='h'?'h':'b',Q=parts[k],m=maps[k];for(const i of t){const key=c+i;let o=m.get(key);if(o==null){o=Q.p.length/3;m.set(key,o);const x=V[i*3],y=V[i*3+1],z=V[i*3+2],uv=chUV[c](x,y,z);Q.p.push(x,y,z);Q.n.push(N[i*3],N[i*3+1],N[i*3+2]);Q.u.push(uv[0]/AW,1-uv[1]/AH);Q.w.push(i)}Q.i.push(o)}}
 const mk=Q=>{const g=new T3.BufferGeometry();g.setAttribute('position',new T3.Float32BufferAttribute(Q.p,3));g.setAttribute('normal',new T3.Float32BufferAttribute(Q.n,3));g.setAttribute('uv',new T3.Float32BufferAttribute(Q.u,2));g.setAttribute('dm',new T3.Float32BufferAttribute(new Float32Array(Q.p.length/3),1));g.setIndex(Q.i);g.weld=Q.w;return g};
 // wheel wells: from the cut edge inwards
 const W=Geo();for(const s of[1,-1])for(const zw of sp.ax){const L=B.rim.filter(i=>sgn(V[i*3])===s&&abs(V[i*3+2]-zw)<sp.arch.r+.05).map(i=>({a:Math.atan2(V[i*3+1]-sp.R,V[i*3+2]-zw),x:V[i*3],y:V[i*3+1],z:V[i*3+2]})).map(q=>{if(q.a<-PI/2)q.a+=TAU;return q}).sort((a,b)=>a.a-b.a);
  let pr=-1;for(const q of L){const b=W.p.length/3,ny=-(q.y-sp.R)/sp.arch.r,nz=-(q.z-zw)/sp.arch.r;for(const[dx,k,c]of[[0,1,.05],[-.02,.985,.035],[-.34,.97,.008]]){W.p.push(k===.97?((sp.W||.85)*.55-.02)*s:q.x+dx*s,sp.R+(q.y-sp.R)*k,zw+(q.z-zw)*k);W.n.push(0,ny,nz);W.c.push(c,c,c);W.q.push(.8,0,0);W.u.push(0,0)}if(pr>=0)for(let e=0;e<2;e++){const a=pr+e,d=b+e;if(s<0)W.i.push(a,d,a+1,a+1,d,d+1);else W.i.push(a,a+1,d,a+1,d+1,d)}pr=b}const c0=W.p.length/3,xi=((sp.W||.85)*.55-.02)*s;W.p.push(xi,sp.R,zw);W.n.push(s,0,0);W.c.push(.004,.004,.004);W.q.push(1,0,0);W.u.push(0,0);for(let i=0;i<=16;i++){const a=PI*i/16*1.3-.15*PI;W.p.push(xi,sp.R+Math.sin(a)*sp.arch.r*1.02,zw+Math.cos(a)*sp.arch.r*1.02);W.n.push(s,0,0);W.c.push(.004,.004,.004);W.q.push(1,0,0);W.u.push(0,0);if(i)W.i.push(c0,c0+i+(s>0?1:0),c0+i+(s>0?0:1))}}
 // flat dark floor
 {const w2=(sp.W||.85)*.9,y=sp.fl||.2,zf=sp.tub.f[0][1]-.12,zr=sp.tub.r[0][1]+.12;add(W,bx(w2*1.35,.04,zf-zr),TM(0,y+.03,(zf+zr)/2),'#060606',{q:[.9,0,0]});add(W,bx(w2*1.9,.03,sp.ax[0]-sp.ax[1]-sp.arch.r*2.1),TM(0,y,(sp.ax[0]+sp.ax[1])/2),'#080808',{q:[.9,0,0]})}
 return{body:mk(parts.b),hood:parts.h.i.length?mk(parts.h):null,well:W}};
// a lip that follows the body's outline between z0 and z1 (splitters, skirts)
function lipG(G,sp,z0,z1,out,y,hh,c,q){const t=sp.tub,O=outl(crv(t.f)(0),crv(t.r)(0),crv(t.w)(0),t,90),A=O.filter(a=>a[1]>=z0&&a[1]<=z1);if(A.length<2)return;const full=O[0][1]<=z1?[...A.slice().reverse().map(a=>[-a[0],a[1]]),...A.slice(1)]:null,run=L=>{C1.set(c);const b=G.p.length/3;L.forEach((a,i)=>{const p=L[Math.max(0,i-1)],n=L[Math.min(L.length-1,i+1)];let nx=-(n[1]-p[1]),nz=n[0]-p[0];const l=hyp(nx,nz)||1;nx/=l;nz/=l;if(nx*a[0]+nz*(a[1]-(sp.ax[0]+sp.ax[1])/2)<0){nx=-nx;nz=-nz}const e=Math.min(1,Math.min(i,L.length-1-i)/3+.15);for(const[o,yy,mx,my]of[[-.06,y+hh,0,1],[out*e,y+hh,0,1],[out*e,y+hh,1,0],[out*e,y,1,0],[out*e,y,0,-1],[-.06,y,0,-1]]){G.p.push(a[0]+nx*o,yy,a[1]+nz*o);G.n.push(nx*mx,my,nz*mx);G.c.push(C1.r,C1.g,C1.b);G.q.push(...(q||[.45,.2,0]));G.u.push(0,0)}});const sw=(()=>{const a=L[0],n=L[1];return(n[0]-a[0])*a[1]-(n[1]-a[1])*a[0]>0})();for(let i=0;i<L.length-1;i++)for(const k of[0,2,4]){const a=b+i*6+k,d=a+6;if(sw)G.i.push(a,a+1,d,a+1,d+1,d);else G.i.push(a,d,a+1,a+1,d,d+1)}};if(full)run(full);else{run(A);run(A.map(a=>[-a[0],a[1]]))}}
// ---- painting: colour picture, data picture (roughness, clear coat, height), light picture (head, tail, metal)
function painter(res){const mk=(k)=>{const c=document.createElement('canvas');c.width=Math.round(AW*res*k);c.height=Math.round(AH*res*k);const x=c.getContext('2d',{willReadFrequently:false});x.scale(res*k,res*k);x.lineJoin='round';x.lineCap='round';return x};
 const C=mk(1),D=mk(1),E=mk(.5),rgb=a=>'rgb('+a.map(v=>Math.round(clamp(v,0,1)*255)).join()+')';
 const sides=ch=>ch==='S'?['L','R']:[ch],pt=(c,q)=>c==='L'||c==='R'?chUV[c](0,q[1],q[0]):c==='T'?chUV.T(q[1],0,q[0]):chUV[c](q[0],q[1]);
 const rect={L:[0,0,4.8,AS],R:[0,AS,4.8,AS],T:[0,AS*2,4.8,2],F:[4.8,0,2,AS],B:[4.8,AS,2,AS],P:[4.8,AS*2,2,2]};
 function path(x,c,s){x.beginPath();if(s.o){const p=pt(c,s.o);x.ellipse(p[0],p[1],s.R[0],s.R[1]==null?s.R[0]:s.R[1],(s.rot||0)*(c==='L'?-1:1)*(c==='B'?-1:1),0,TAU);return}
  let q=s.p.map(a=>pt(c,a));if(s.open){if(s.sm){x.moveTo(...q[0]);for(let i=1;i<q.length-1;i++){const m=i===q.length-2?q[i+1]:[(q[i][0]+q[i+1][0])/2,(q[i][1]+q[i+1][1])/2];x.quadraticCurveTo(q[i][0],q[i][1],m[0],m[1])}}else q.forEach((a,i)=>i?x.lineTo(...a):x.moveTo(...a));return}
  const r=s.rd||0,n=q.length;if(!r){q.forEach((a,i)=>i?x.lineTo(...a):x.moveTo(...a));x.closePath();return}const m=[(q[n-1][0]+q[0][0])/2,(q[n-1][1]+q[0][1])/2];x.moveTo(...m);for(let i=0;i<n;i++){const a=q[i],b=q[(i+1)%n],z=q[(i+n-1)%n];const rr=Math.min(Array.isArray(r)?r[i]:r,hyp(a[0]-b[0],a[1]-b[1])*.48,hyp(a[0]-z[0],a[1]-z[1])*.48);x.arcTo(a[0],a[1],b[0],b[1],rr)}x.closePath()}
 const clipCh=(x,c)=>{x.beginPath();x.rect(...rect[c]);x.clip()};
 const P2={C,D,E,res,rect,pt,gl:[],
  // s: p points | o centre + R, rd corner radius, c colour, d [rough, coat, height], e [head, tail, metal], ln line width, open, sm smooth, m mirror (front/back/top)
  sh(ch,s){for(const c of sides(ch))for(const mr of s.m?[1,-1]:[1]){const S=mr>0?s:Object.assign({},s,s.o?{o:c==='T'?[s.o[0],-s.o[1]]:[-s.o[0],s.o[1]],rot:-(s.rot||0)}:{p:s.p.map(a=>c==='T'?[a[0],-a[1]]:[-a[0],a[1]])});for(const[x,v]of[[C,s.c],[D,s.d&&rgb(s.d)],[E,s.e&&rgb(s.e)]]){if(v==null)continue;x.save();clipCh(x,c);if(s.a!=null&&x===C)x.globalAlpha=s.a;if(s.clip)  {path(x,c,mr>0?s.clip:Object.assign({},s.clip,{p:s.clip.p.map(a=>c==='T'?[a[0],-a[1]]:[-a[0],a[1]])}));x.clip()}path(x,c,S);if(s.ln){x.lineWidth=s.ln;x.strokeStyle=v;x.stroke()}else{x.fillStyle=v;x.fill()}x.restore()}}},
  gap(ch,p,o){P2.sh(ch,Object.assign({p,open:1,ln:.0075,c:'rgba(0,0,0,.82)',d:[.9,0,.18]},o||{}));},
  crease(ch,p,o){P2.sh(ch,Object.assign({p,open:1,sm:1,ln:.05,d:[.34,1,.62]},o||{}))},
  // text the right way round on both sides. at = [z,y] | [x,y]
  text(ch,t,at,size,o){o=o||{};for(const c of sides(ch)){const q=pt(c,at);for(const x of o.e?[C,E]:[C]){x.save();clipCh(x,c);x.translate(...q);x.rotate((o.rot||0)*(c==='L'?-1:1)+(c==='T'?(o.tr||0):0));x.font=(o.st||'900 italic')+' 100px '+(o.ff||'system-ui,Arial,sans-serif');x.scale(size/100*(o.sx||1),size/100);x.textAlign=o.al||'center';x.textBaseline='middle';if(o.ln){x.lineWidth=o.ln*100;x.strokeStyle=o.lc||'#000';x.strokeText(t,0,0)}x.fillStyle=x===E?rgb(o.e):o.c||'#fff';if(o.a!=null)x.globalAlpha=o.a;x.fillText(t,0,0);x.restore()}}},
  glass(ch,p,rd,o){o=o||{};if(P2.ins){/* seen from inside the window posts are thin */if(ch==='F'){const y=p.reduce((a,q)=>a+q[1],0)/p.length;p=p.map(q=>[q[0]+Math.sign(q[0])*(q[1]>y?.082:.018),q[1]])}else if(ch==='S'&&P2.ins===1){P2.ins=2;p=p.map((q,i)=>i<2?[q[0]+(i?.045:.036),q[1]]:q);const[a,b]=p;P2.glass('S',[[a[0]+.30,a[1]-.015],[a[0]+.03,a[1]-.015],[(a[0]+b[0])/2+.03,(a[1]+b[1])/2]],.02,{b:.02})}}if(P2.gl)P2.gl.push([ch,p,rd,o.m]);P2.sh(ch,{p,rd,ln:o.b||.034,c:'#070809',d:[.55,.25,.42],m:o.m});P2.sh(ch,{p,rd,c:o.c||'#0a0e12',d:[.03,1,.46],m:o.m})}};
 P2.fillPath=(x,ch,p,rd,m)=>{for(const c of sides(ch))for(const mr of m?[1,-1]:[1]){x.save();clipCh(x,c);path(x,c,{p:mr>0?p:p.map(a=>c==='T'?[a[0],-a[1]]:[-a[0],a[1]]),rd});x.fill();x.restore()}};
 // whole body in paint
 P2.base=(c,rough)=>{C.fillStyle=c;C.fillRect(0,0,AW,AH);D.fillStyle=rgb([rough==null?.34:rough,1,.5]);D.fillRect(0,0,AW,AH);E.fillStyle='#000';E.fillRect(0,0,AW,AH)};return P2}
// ---- light pieces that several cars share
const LGT={
 lens(P2,ch,o,R,k){k=k||{};P2.sh(ch,{o,R:[R*1.16],c:'#111416',d:[.35,.6,.3],m:1});P2.sh(ch,{o,R:[R],c:'#aeb6bd',d:[.08,1,.42],e:[k.e==null?.5:k.e,0,.6],m:1});P2.sh(ch,{o,R:[R*.72],c:'#5c656e',d:[.05,1,.3],e:[.6,0,.9],m:1});P2.sh(ch,{o,R:[R*.42],c:k.y?'#ffe9a8':'#f2f7ff',d:[.02,1,.6],e:[1,0,0],m:1})},
 grille(P2,ch,p,rd,o){o=o||{};P2.sh(ch,{p,rd,c:'#050607',d:[.8,0,.2]});const q={p,rd};let x0=9,x1=-9,y0=9,y1=-9;for(const a of p){x0=Math.min(x0,a[0]);x1=Math.max(x1,a[0]);y0=Math.min(y0,a[1]);y1=Math.max(y1,a[1])}
  if(o.h)for(let y=y0+o.h/2;y<y1;y+=o.h)P2.sh(ch,{p:[[x0,y],[x1,y]],open:1,ln:o.w||.012,c:o.c||'#2a2e33',d:[.4,.4,.6],e:[0,0,o.mt||0],clip:q});
  if(o.x)for(let x=x0-(y1-y0);x<x1+(y1-y0);x+=o.x){for(const s of[1,-1])P2.sh(ch,{p:[[x,y0],[x+s*(y1-y0),y1]],open:1,ln:o.w||.006,c:o.c||'#23272b',d:[.5,.3,.55],clip:q})}
  if(o.v)for(let x=x0+o.v/2;x<x1;x+=o.v)P2.sh(ch,{p:[[x,y0],[x,y1]],open:1,ln:o.w||.012,c:o.c||'#2a2e33',d:[.4,.4,.6],e:[0,0,o.mt||0],clip:q})},
 plate(P2,ch,at,t){const[x,y]=at,a=.26,b=.057;P2.sh(ch,{p:[[x-a-.012,y-b-.012],[x+a+.012,y-b-.012],[x+a+.012,y+b+.012],[x-a-.012,y+b+.012]],rd:.012,c:'#15181b',d:[.6,.3,.4]});P2.sh(ch,{p:[[x-a,y-b],[x+a,y-b],[x+a,y+b],[x-a,y+b]],rd:.01,c:'#eef0ee',d:[.45,.4,.58],e:[0,0,0]});P2.text(ch,t,[x,y-.003],.098,{c:'#15181c',st:'800',sx:.86})}};
const plateT=s=>{const r=rng(s*97+13),L='ABCDEFGHKLMNPRSTUVXYZ',l=()=>L[r()*L.length|0];return l()+l()+l()+' '+(1000+(r()*8999|0))};
