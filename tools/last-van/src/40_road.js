// ================= THE ROAD: measured by z. x = R(z) is its middle, H(z) its height, the land goes on from its edges =================
// a road is a row of pieces. L length, g climb, cv how much it bends, w half width, bl br = the land at the left and right (+ up, - down), ml mr = how high that goes,
// ru bumps, wb washboard, na = hills of the land around, sf floor: 0 gravel, 1 sand, 2 steppe, 3 mud
const PC={
 pass:{L:150,g:-.10,cv:.42,cl:46,w:4.1,bl:1.5,br:-1.1,ml:34,mr:26,ru:.30,wb:0,na:5,sf:0},
 foot:{L:110,g:-.045,cv:.36,cl:60,w:4.4,bl:.45,br:-.25,ml:12,mr:6,ru:.34,wb:0,na:3,sf:0},
 steppe:{L:170,g:0,cv:.34,cl:80,w:4.8,bl:.05,br:.04,ml:3,mr:3,ru:.30,wb:0,na:1.5,sf:2},
 wash:{L:100,g:0,cv:.16,cl:70,w:4.6,bl:.12,br:.03,ml:4,mr:3,ru:.45,wb:1,na:1.6,sf:1},
 ford:{L:80,g:0,cv:.10,cl:70,w:5.4,bl:.10,br:.06,ml:3,mr:3,ru:.35,wb:0,na:1.2,sf:3},
 gap:{L:110,g:0,cv:.03,cl:90,w:4.2,bl:.06,br:.06,ml:4,mr:4,ru:.20,wb:0,na:1.5,sf:0},
 climb:{L:150,g:.095,cv:.36,cl:56,w:4.2,bl:.9,br:-.5,ml:16,mr:10,ru:.36,wb:0,na:4,sf:0},
 dunes:{L:160,g:0,cv:.40,cl:66,w:4.8,bl:.16,br:.12,ml:7,mr:6,ru:.22,wb:0,na:4,sf:1},
 mud:{L:70,g:0,cv:.15,cl:70,w:5,bl:.06,br:.05,ml:3,mr:3,ru:.8,wb:0,na:1.2,sf:3},
 serp:{L:140,g:0,cv:.74,cl:30,w:4.5,bl:.7,br:-.35,ml:12,mr:7,ru:.30,wb:0,na:4,sf:0},
 gorge:{L:120,g:.01,cv:.34,cl:52,w:4.0,bl:1.9,br:1.7,ml:30,mr:27,ru:.42,wb:0,na:3,sf:0},
 mesa:{L:130,g:.03,cv:.42,cl:50,w:4.3,bl:.9,br:-.8,ml:20,mr:14,ru:.26,wb:0,na:4,sf:0},
 oasis:{L:110,g:-.01,cv:.22,cl:70,w:5.2,bl:.03,br:.03,ml:2,mr:2,ru:.25,wb:0,na:.8,sf:2},
 wood:{L:150,g:0,cv:.44,cl:50,w:4.4,bl:.16,br:.10,ml:7,mr:5,ru:.55,wb:0,na:2.6,sf:2},
 drift:{L:120,g:.01,cv:.30,cl:60,w:4.8,bl:.30,br:.10,ml:8,mr:5,ru:.42,wb:0,na:3,sf:1},
 ice:{L:110,g:-.02,cv:.26,cl:64,w:5.4,bl:.12,br:.06,ml:5,mr:4,ru:.05,wb:0,na:1.8,sf:3},
 ridge:{L:110,g:.015,cv:.30,cl:58,w:4.2,bl:-.9,br:-1.0,ml:22,mr:26,ru:.30,wb:0,na:3,sf:0},
 flat:{L:190,g:0,cv:.18,cl:90,w:7.0,bl:0,br:0,ml:1,mr:1,ru:.10,wb:.25,na:.18,sf:0},
 brine:{L:90,g:0,cv:.20,cl:70,w:6.0,bl:.01,br:.01,ml:1,mr:1,ru:.30,wb:0,na:.2,sf:3},
 coast:{L:160,g:.004,cv:.46,cl:54,w:4.4,bl:1.0,br:-1.5,ml:22,mr:40,ru:.30,wb:0,na:3.5,sf:0},
 beach:{L:140,g:-.006,cv:.30,cl:60,w:5.4,bl:.35,br:-.07,ml:10,mr:12,ru:.24,wb:0,na:1.4,sf:1},
 town:{L:130,g:.004,cv:.06,cl:80,w:6,bl:.02,br:.02,ml:2,mr:2,ru:.12,wb:0,na:.6,sf:0}};
const RKEY=['g','cv','w','bl','br','ml','mr','ru','wb','na'];
class Road{constructor(plan,seed,ld){this.seed=seed;this.sea=ld&&ld.sea?1:0;this.mu=ld?ld.mu:LANDS_[0].mu;this.dr=ld?ld.dr:LANDS_[0].dr;const pcs=[{...PC[plan[0]],k:plan[0],L:60,lead:1},...plan.map(k=>({...PC[k],k}))];this.pcs=pcs;let z=-60;for(const q of pcs){q.z0=z;q.z1=z+=q.L}const N=this.N=Math.ceil(z+240),O=this.O=60;this.len=z;const n=N+O+1;this.n=n;
 const a=this.a={};for(const k of RKEY)a[k]=new Float32Array(n);this.sf=[0,1,2,3].map(()=>new Float32Array(n));
 for(let i=0;i<n;i++){const zz=i-O,q=pcs.find(q=>zz<q.z1)||pcs[pcs.length-1];for(const k of RKEY)a[k][i]=q[k];this.sf[q.sf][i]=1}
 const blur=(A,r)=>{for(let p=0;p<2;p++){const B=A.slice();let s=0;for(let i=-r;i<=r;i++)s+=B[clamp(i,0,n-1)];for(let i=0;i<n;i++){A[i]=s/(2*r+1);s+=B[clamp(i+r+1,0,n-1)]-B[clamp(i-r,0,n-1)]}}};
 for(const k of RKEY)blur(a[k],k==='wb'?4:13);for(const s of this.sf)blur(s,7);
 // where the road goes and how high
 const R=this.R=new Float32Array(n),H=this.H=new Float32Array(n),S=this.S=new Float32Array(n);let ph=0;for(let i=0;i<n;i++){const q=pcs.find(q=>i-O<q.z1)||pcs[pcs.length-1];ph+=1/q.cl;const go=sst(-10,40,i-O)*(1-sst(this.len-110,this.len-60,i-O));S[i]=clamp((noise(ph*2.1+seed*3.7,seed)*1.5+noise(ph*4.7,seed+9)*.45)*a.cv[i]*2.0,-.72,.72)*go}blur(S,5);
 for(let i=1;i<n;i++){R[i]=R[i-1]+S[i];H[i]=H[i-1]+a.g[i]+noise(i*.021,seed+3)*.035*(1-sst(this.len-130,this.len-90,i-O))}
 // water across the road and holes in a bridge
 this.wat=[];this.gap=[];for(const q of pcs){if(q.k==='ford'){const c=(q.z0+q.z1)/2,i0=c+O|0,h0=Math.min(H[i0-26],H[i0+26]);for(let i=-34;i<=34;i++){const t=1-sst(13,33,abs(i));H[i0+i]=lerp(H[i0+i],h0-1.02-.10*Math.cos(i*.3),t)}this.wat.push({z:c,y:h0-.45,r:27})}
  if(q.k==='gap'){const c=(q.z0+q.z1)/2;const i0=c+O|0,h0=H[i0-22];for(let i=-30;i<=34;i++){const u=i<0?((i+26)/22)**2*1.35:0,t=sst(-30,-24,i)*(1-sst(24,34,i));H[i0+i]=lerp(H[i0+i],h0+(i<-26?0:i<=-3?u:0)-(i>-3?.35:0),t)}this.gap.push({z:c,a:c-3.6,b:c+3.2,A:c-8.5,B:c+8.5,y:h0-9})}}
 // the sea at the right side: a little under the lowest place of the road
 if(this.sea){let m=1e9;for(let i=O;i<O+z;i++)m=Math.min(m,H[i]);this.sy=m-3.2;for(const w of this.wat)this.sy=Math.min(this.sy,w.y-2)}
 }
 i(z){return clamp(z+this.O,1,this.n-3)}
 // soft value between metres
 v(A,z){const f=this.i(z),i=f|0,t=f-i,p=A[i-1],q=A[i],r=A[i+1],s=A[i+2];return q+.5*t*(r-p+t*(2*p-5*q+4*r-s+t*(3*(q-r)+s-p)))}
 l(A,z){const f=this.i(z),i=f|0;return A[i]+(A[i+1]-A[i])*(f-i)}
 rx(z){return this.v(this.R,z)}ry(z){return this.v(this.H,z)}
 // way of the road at z: turn to the left is +
 yaw(z){return Math.atan(this.l(this.S,z))}
 side(x,z){const s=this.l(this.S,z);return(x-this.rx(z))/Math.sqrt(1+s*s)}
 // the hole of the canyon: 0 = floor of the land, 1 = deep down
 hole(z,x){for(const g of this.gap)if(z>g.A-14&&z<g.B+14){const w=noise(x*.05,g.z)*4*sst(6,20,abs(x-this.rx(z))),q=z-w;if(q>g.A&&q<g.B)return Math.min(sst(g.A,g.A+1.8,q),1-sst(g.B-1.8,g.B,q))}return 0}
 // height of the ground. o.b=1: without small bumps
 gh(x,z,b){const a=this.a,s=this.l(this.S,z),d=(x-this.rx(z))/Math.sqrt(1+s*s),A=abs(d),W=this.l(a.w,z);let h=this.ry(z)-A*A*.0035*(A<W?1:W*W/(A*A));const o=A-W;
  if(o>0){const sl=d>0?this.l(a.bl,z):this.l(a.br,z),m=d>0?this.l(a.ml,z):this.l(a.mr,z),t=o*o/(o+5),r=abs(sl)*t,na=this.l(a.na,z);h+=sgn(sl)*m*(1-Math.exp(-r/m));h+=.16*Math.exp(-((o-.9)*(o-.9))*1.6);h+=fbm(x*.035+3,z*.035,3)*na*sst(1,22,o)+fbm(x*.16,z*.16,2)*.35*sst(0,5,o)*Math.min(1,na*.4);if(this.sea&&d<0){const f=sst(5,34,o);h=lerp(h,Math.min(h,this.sy-1.2-o*.05),f)}else if(o>60){const f=sst(60,170,o);h+=f*(14+fbm(x*.011+7,z*.011,3)*46)*Math.min(1,na*.35)}}
  let dk=0;for(const g of this.gap)if(z>g.A-14&&z<g.B+14){const k=this.hole(z,x);if(k>0){if(A<2.7&&(z<g.a||z>g.b))dk=1;else{const f=lerp(h,g.y+fbm(x*.2,z*.2,2)*1.2,k);h=f}}}
  if(b)return h;const k=A<W+2?1:.6;if(dk)return h+Math.abs(Math.sin(z*5.2))*.012;
  const ru=this.l(a.ru,z)*k,wb=this.l(a.wb,z);h+=noise(x*.9,z*.8)*.10*ru+noise(x*2.3+9,z*2.1)*.035*ru;if(wb>.02&&A<W)h+=Math.sin(z*3.3+noise(x*.4,z*.1)*1.5)*.045*wb;
  h-=.045*(Math.exp(-((A-.86)*(A-.86))*9))*(1-sst(0,1,ru));return h}
 // way straight up from the ground
 nor(x,z,o){const e=.22,a=this.gh(x-e,z),b=this.gh(x+e,z),c=this.gh(x,z-e),d=this.gh(x,z+e);o.x=(a-b)/(2*e);o.y=1;o.z=(c-d)/(2*e);const l=1/Math.sqrt(o.x*o.x+1+o.z*o.z);o.x*=l;o.y*=l;o.z*=l;return o}
 water(z,x){if(this.sea&&x!=null&&this.side(x,z)<-9)return this.sy;for(const w of this.wat)if(abs(z-w.z)<w.r)return w.y;return-1e9}
 // what the floor is made of
 kind(z){const f=this.i(z)|0;let b=0,k=0;for(let j=0;j<4;j++)if(this.sf[j][f]>b){b=this.sf[j][f];k=j}return k}}


