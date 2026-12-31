// ================= THE ROAD: one closed line with height, side ways, ramps, holes =================
// path = arrays with one sample per metre: X Y Z (middle), A (direction, 0 = +z), H (half width), S (shoulder), K (bend), T (tilt)
const DS=1;
function mkPath(P,cl,o){// P = [x,z,y,half width,shoulder]
 const n=P.length,pts=[],seg=cl?n:n-1,G=i=>cl?P[(i+n*4)%n]:P[clamp(i,0,n-1)],cr=(a,b,c,d,t)=>.5*((2*b)+(-a+c)*t+(2*a-5*b+4*c-d)*t*t+(-a+3*b-3*c+d)*t*t*t);
 // centripetal curve: no loops where points stand close
 for(let i=0;i<seg;i++){const p=[G(i-1),G(i),G(i+1),G(i+2)],al=.5,d=(a,b)=>Math.pow(Math.max(1e-3,hyp(a[0]-b[0],a[1]-b[1])),al),d1=d(p[0],p[1])||1,d2=d(p[1],p[2]),d3=d(p[2],p[3])||1;for(let k=0;k<60;k++){const t=k/60,q=[];for(let c=0;c<5;c++){const P1=p[1][c],P2=p[2][c];if(c>2){q.push(lerp(P1,P2,ease(t)));continue}let m1=(P1-p[0][c])/d1-(P2-p[0][c])/(d1+d2)+(P2-P1)/d2,m2=(P2-P1)/d2-(p[3][c]-P1)/(d2+d3)+(p[3][c]-P2)/d3;m1*=d2;m2*=d2;const t2=t*t,t3=t2*t;q.push((2*t3-3*t2+1)*P1+(t3-2*t2+t)*m1+(-2*t3+3*t2)*P2+(t3-t2)*m2)}pts.push(q)}}
 pts.push(cl?pts[0].slice():P[n-1].slice());const L=[0];for(let i=1;i<pts.length;i++)L.push(L[i-1]+hyp(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]));
 const tot=L[L.length-1],N=Math.round(tot/DS),st=tot/N,M=cl?N:N+1,p={n:M,cl,L:tot,ds:st,X:new Float32Array(M),Y:new Float32Array(M),Z:new Float32Array(M),A:new Float32Array(M),H:new Float32Array(M),S:new Float32Array(M),K:new Float32Array(M),T:new Float32Array(M),br:new Uint8Array(M),gap:new Uint8Array(M),op:new Uint8Array(M),ice:new Uint8Array(M),tn:new Uint8Array(M),rp:[],...o};let j=0;
 for(let i=0;i<M;i++){const s=i*st;while(j<L.length-2&&L[j+1]<s)j++;const t=clamp((s-L[j])/(L[j+1]-L[j]||1),0,1),a=pts[j],b=pts[j+1];p.X[i]=lerp(a[0],b[0],t);p.Z[i]=lerp(a[1],b[1],t);p.Y[i]=lerp(a[2],b[2],t);p.H[i]=lerp(a[3],b[3],t);p.S[i]=lerp(a[4],b[4],t)}
 const ix=i=>cl?(i+M*2)%M:clamp(i,0,M-1);
 // corners never tighter than 14 m
 for(let it=0;it<260;it++){let any=0;const X=p.X.slice(),Z=p.Z.slice();for(let i=0;i<M;i++){const a=ix(i-5),b=ix(i+5);if(b-a<10&&!cl)continue;const x1=X[i]-X[a],z1=Z[i]-Z[a],x2=X[b]-X[i],z2=Z[b]-Z[i],k=abs(wrap(Math.atan2(x2,z2)-Math.atan2(x1,z1)))/(5*st);if(k>1/14.5){any=1;const q=ix(i-3),r=ix(i+3);for(let e=-4;e<=4;e++){const j=ix(i+e),u=.05*(1-abs(e)/5);p.X[j]+=((X[a]+X[b])/2-X[i])*u;p.Z[j]+=((Z[a]+Z[b])/2-Z[i])*u}}}if(!any)break}
 for(let q=0;q<6;q++){const X=p.X.slice(),Z=p.Z.slice();for(let i=0;i<M;i++){const a=ix(i-1),b=ix(i+1);p.X[i]=(X[a]+X[i]*2+X[b])/4;p.Z[i]=(Z[a]+Z[i]*2+Z[b])/4}}
 {let l=0;for(let i=0;i<M-(cl?0:1);i++){const b=ix(i+1);l+=hyp(p.X[b]-p.X[i],p.Z[b]-p.Z[i])}p.ds=l/(cl?M:M-1);p.L=l}for(let q=0;q<3;q++){const Y=p.Y.slice();for(let i=0;i<M;i++){let s=0;for(let k=-6;k<=6;k++)s+=Y[ix(i+k)];p.Y[i]=s/13}}
 for(let i=0;i<M;i++){const a=ix(i-1),b=ix(i+1);p.A[i]=Math.atan2(p.X[b]-p.X[a],p.Z[b]-p.Z[a])}
 for(let i=0;i<M;i++)p.K[i]=wrap(p.A[ix(i+3)]-p.A[ix(i-3)])/((ix(i+3)-ix(i-3)+M)%M||1)/st;const K=p.K.slice();for(let i=0;i<M;i++){let s=0;for(let k=-5;k<=5;k++)s+=K[ix(i+k)];p.K[i]=s/11;p.T[i]=0}
 for(let i=0;i<M;i++){let s=0;for(let k=-8;k<=8;k++)s+=K[ix(i+k)];p.T[i]=clamp(s/17*3.2,-.13,.13)}p.ix=ix;return p}
const wrap=a=>{a%=TAU;return a>PI?a-TAU:a<-PI?a+TAU:a};
// where am I on this path: looks only near the last place. gives {i, f, d (side, + = left hand of +z.. see below), s}
function locate(p,x,z,i0,win){let b=-1,bd=1e9;const w_=win||8;for(let k=-w_;k<=w_;k++){const i=p.cl?(i0+k+p.n*2)%p.n:i0+k;if(i<0||i>=p.n)continue;const dx=x-p.X[i],dz=z-p.Z[i],d=dx*dx+dz*dz;if(d<bd){bd=d;b=i}}if(b<0)b=clamp(i0,0,p.n-1);
 const a=p.A[b],sx=Math.sin(a),sz=Math.cos(a),dx=x-p.X[b],dz=z-p.Z[b],f=clamp((dx*sx+dz*sz)/p.ds,-1,1),d=dx*sz-dz*sx;return{i:b,f,d}}
// side d > 0 = to the right hand?  right of direction (sin a, cos a) seen from above with x right, z down the screen is (cos a, -sin a)
const at=(p,i,d)=>{const j=p.ix(Math.floor(i)),k=p.ix(Math.floor(i)+1),t=i-Math.floor(i),a=p.A[j]+wrap(p.A[k]-p.A[j])*t;return[lerp(p.X[j],p.X[k],t)+Math.cos(a)*d,lerp(p.Y[j],p.Y[k],t)-d*Math.tan(lerp(p.T[j],p.T[k],t)),lerp(p.Z[j],p.Z[k],t)-Math.sin(a)*d,a]};
// height of the ground on the path at i+f, d. null = hole
function groundAt(p,i,f,d){const k=f>=0?p.ix(i+1):p.ix(i-1),t=abs(f),j=t>.5?k:i;if(p.gap[j])return null;let y=lerp(p.Y[i],p.Y[k],t)-d*Math.tan(lerp(p.T[i],p.T[k],t));const s=(i+f);for(const r of p.rp){let q=s-r.a;if(p.cl){if(q<-p.n/2)q+=p.n;if(q>p.n/2)q-=p.n}if(q<0||q>r.l||d<r.d0||d>r.d1)continue;y+=r.h*Math.pow(q/r.l,1.25)}return y}
// builds the whole course out of a plain description
function mkCourse(D){const w0=D.w||7,sh=D.sh==null?3:D.sh,pt=q=>[q[0],q[1],q[2]||0,q[3]||w0,q[4]==null?sh:q[4]],m=mkPath(D.p.map(pt),true,{id:0}),C={D:D={...D},m,P:[m],L:m.L,n:m.n,box:[],coin:[],pad:[],haz:[],brk:[],ice:[]};
 const S=q=>q<=1&&q>=0?q*m.n:q,rg=(a,f)=>{for(const[u,v]of a||[]){const x=Math.round(S(u)),y=Math.round(S(v));for(let i=x;i!==m.ix(y);i=m.ix(i+1))f(i)}};C.S=S;
 rg(D.br,i=>m.br[i]=1);rg(D.op,i=>m.op[i]=1);rg(D.ice,i=>m.ice[i]=1);rg(D.tn,i=>m.tn[i]=1);
 // jumps: [s, length of the ramp, height, hole length, d0, d1]
 D.pad=(D.pad||[]).slice();for(const j of D.j||[]){let a=Math.round(S(j[0]));const l=j[1],hl=j[3]||0;let be=1e9,ba=a;for(let e=-38;e<=38;e++){let q=0;for(let k=-6;k<l+hl+(hl?16:6);k++)q=Math.max(q,abs(m.K[m.ix(a+e+k)]));q+=abs(e)*.0002;if(q<be){be=q;ba=m.ix(a+e)}}a=ba;C.jk=Math.max(C.jk||0,be);if(hl){D.pad=D.pad.filter(q=>q[2]||abs(((S(q[0])-a+m.n*1.5)%m.n)-m.n/2)>34);D.pad.push([m.ix(a-13),0])}m.rp.push({a,l,h:j[2],d0:j[4]==null?-99:j[4],d1:j[5]==null?99:j[5]});if(hl){for(let i=0;i<hl;i++){const k=m.ix(Math.round(a+l+i));m.gap[k]=1;m.br[k]=1}}}
 // side ways: {a, b, da, db, p:[[x,z,y]..], w, k: what shuts them ('crate','fence','')}
 (D.sw||[]).forEach((q,qi)=>{const a=Math.round(S(q.a)),b=Math.round(S(q.b)),A=at(m,a,q.da),A2=at(m,a-14,q.da*.55),B=at(m,b,q.db),B2=at(m,b+14,q.db*.55),hw=q.w||4,f=(v)=>[v[0],v[2],v[1],hw,q.sh==null?.6:q.sh],pp=mkPath([f(A2),f(A),...q.p.map(v=>[v[0],v[1],v[2]||0,hw,q.sh==null?.6:q.sh]),f(B),f(B2)],false,{id:qi+1,a:m.ix(a-14),b:m.ix(b+14),q});pp.ma=a-14;pp.ml=((b+14)-(a-14)+m.n)%m.n;for(const[u,v]of q.br||[])for(let i=Math.round(u*pp.n);i<v*pp.n;i++)pp.br[i]=1;for(const j of q.j||[]){const s=j[0]*pp.n;pp.rp.push({a:s,l:j[1],h:j[2],d0:-99,d1:99});for(let i=0;i<(j[3]||0);i++){const k=pp.ix(Math.round(s+j[1]+i));pp.gap[k]=1;pp.br[k]=1}}C.P.push(pp)});
 const R=rng(D.seed||5);
 // rows of lucky blocks, coins, turbo pads, things to smash, obstacles
 for(const s of D.box||[.16,.42,.66,.88]){const i=Math.round(S(s)),hw=m.H[i],n=Math.max(3,Math.round(hw*2/3.4));for(let k=0;k<n;k++){const d=lerp(-hw+1.6,hw-1.6,n>1?k/(n-1):.5),q=at(m,i,d);C.box.push({x:q[0],y:q[1]+1.25,z:q[2],i,d,t:0})}}
 for(const c of D.coin||[]){const[s,n,d0,d1,pi]=c,p=C.P[pi||0],i0=pi?s*p.n:S(s);for(let k=0;k<n;k++){const i=i0+k*3.2,d=lerp(d0,d1==null?d0:d1,n>1?k/(n-1):0),q=at(p,i,d),g=groundAt(p,p.ix(Math.round(i)),0,d);C.coin.push({x:q[0],y:(g==null?q[1]+2.2:Math.max(g,q[1]))+.9,z:q[2],i:p.ix(Math.round(i)),pi:pi||0,d,t:0})}}
 for(const c of D.pad||[]){const[s,d,pi]=c,p=C.P[pi||0],i=pi?s*p.n:S(s),q=at(p,i,d);C.pad.push({x:q[0],y:q[1],z:q[2],a:q[3],i:p.ix(Math.round(i)),pi:pi||0,d})}
 for(const c of D.brk||[]){const[k,s,d,n,pi]=c,p=C.P[pi||0],i=pi?s*p.n:S(s);for(let q=0;q<(n||1);q++){const di=(R()-.5)*1.2,o=at(p,i+(k==='fence'?0:di+(q%2)*1.3),d+(q-((n||1)-1)/2)*(k==='fence'?2.05:1.75));C.brk.push({k,x:o[0],y:o[1],z:o[2],a:o[3]+(k==='fence'?0:(R()-.5)*.5),i:p.ix(Math.round(i)),pi:pi||0,t:0,id:C.brk.length})}}
 C.P.slice(1).forEach((p,qi)=>{const q=p.q;if(!q.k)return;const i=20,hw=p.H[i],n=Math.round(hw*2/(q.k==='fence'?2.05:1.75));for(let k=0;k<n;k++){const o=at(p,i,-hw+(k+.5)*hw*2/n);C.brk.push({k:q.k,x:o[0],y:o[1],z:o[2],a:o[3],i,pi:qi+1,t:0,id:C.brk.length});if(q.k==='crate'&&k%2===0)C.brk.push({k:'crate',up:1,x:o[0]+.4,y:o[1]+1.45,z:o[2],a:o[3]+.3,i,pi:qi+1,t:0,id:C.brk.length})}});
 for(const c of D.haz||[]){const o={...c,i:Math.round(S(c.s)),id:C.haz.length};const q=at(m,o.i,c.d||0);o.x=q[0];o.y=q[1];o.z=q[2];o.a=q[3];o.hw=m.H[o.i];C.haz.push(o)}
 // 64 m squares -> what lies there, so that nobody has to look at everything
 return C}
