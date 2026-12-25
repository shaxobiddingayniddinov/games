// light baker: a small path tracer. bake <in> <out>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <math.h>
#include <omp.h>
typedef struct{float x,y,z;}V;
static inline V v3(float a,float b,float c){V r={a,b,c};return r;}static inline V ad(V a,V b){return v3(a.x+b.x,a.y+b.y,a.z+b.z);}static inline V sb(V a,V b){return v3(a.x-b.x,a.y-b.y,a.z-b.z);}static inline V ml(V a,float k){return v3(a.x*k,a.y*k,a.z*k);}static inline V mm(V a,V b){return v3(a.x*b.x,a.y*b.y,a.z*b.z);}static inline float dt(V a,V b){return a.x*b.x+a.y*b.y+a.z*b.z;}static inline V cr(V a,V b){return v3(a.y*b.z-a.z*b.y,a.z*b.x-a.x*b.z,a.x*b.y-a.y*b.x);}static inline V nm(V a){float l=sqrtf(dt(a,a))+1e-20f;return ml(a,1/l);}
typedef struct{V a,e1,e2,n,c;int leaf;}Tri;typedef struct{float lo[3],hi[3];int l,n;}Nd;// n>0 leaf: first=l
typedef struct{float x,y,z,w,d,r,g,b;int room,kind;}Lamp;// kind 0 = panel that looks down, 1 = ball
static Tri*T;static int*IX,NT;static Nd*B;static int NB;static int W,H;static float*GA;static int GW,GH,GQ;static Lamp*L;static int NL;static int NR;static float*RM_;static V SD,SC,SK,SK2;static float CH=3.0f;
typedef unsigned long long u64;typedef struct{u64 s;}R;static inline float rnd(R*r){r->s^=r->s<<13;r->s^=r->s>>7;r->s^=r->s<<17;return (float)((r->s>>40)&0xffffff)/16777216.f;}
static float*cen;static int cmpax;
static void build(int k,int a,int b){Nd*N=&B[k];for(int i=0;i<3;i++){N->lo[i]=1e9;N->hi[i]=-1e9;}float cl[3]={1e9,1e9,1e9},ch[3]={-1e9,-1e9,-1e9};
 for(int i=a;i<b;i++){Tri*t=&T[IX[i]];V p[3]={t->a,ad(t->a,t->e1),ad(t->a,t->e2)};for(int q=0;q<3;q++){float*f=&p[q].x;for(int j=0;j<3;j++){if(f[j]<N->lo[j])N->lo[j]=f[j];if(f[j]>N->hi[j])N->hi[j]=f[j];}}for(int j=0;j<3;j++){float c=cen[IX[i]*3+j];if(c<cl[j])cl[j]=c;if(c>ch[j])ch[j]=c;}}
 int n=b-a;if(n<=4){N->l=a;N->n=n;return;}
 int bx=-1;float bs=0,bc=1e30;for(int j=0;j<3;j++){float e=ch[j]-cl[j];if(e<1e-6)continue;enum{K=12};int cn[K]={0};float bl[K][3],bh[K][3];for(int q=0;q<K;q++)for(int w=0;w<3;w++){bl[q][w]=1e9;bh[q][w]=-1e9;}
  for(int i=a;i<b;i++){int q=(int)((cen[IX[i]*3+j]-cl[j])/e*K);if(q>=K)q=K-1;cn[q]++;Tri*t=&T[IX[i]];V p[3]={t->a,ad(t->a,t->e1),ad(t->a,t->e2)};for(int z=0;z<3;z++){float*f=&p[z].x;for(int w=0;w<3;w++){if(f[w]<bl[q][w])bl[q][w]=f[w];if(f[w]>bh[q][w])bh[q][w]=f[w];}}}
  float ra[K];int rc[K];float lo[3]={1e9,1e9,1e9},hi[3]={-1e9,-1e9,-1e9};int c=0;for(int q=K-1;q>0;q--){c+=cn[q];for(int w=0;w<3;w++){if(bl[q][w]<lo[w])lo[w]=bl[q][w];if(bh[q][w]>hi[w])hi[w]=bh[q][w];}float x=hi[0]-lo[0],y=hi[1]-lo[1],z=hi[2]-lo[2];ra[q]=c?x*y+y*z+z*x:0;rc[q]=c;}
  for(int w=0;w<3;w++){lo[w]=1e9;hi[w]=-1e9;}c=0;for(int q=0;q<K-1;q++){c+=cn[q];for(int w=0;w<3;w++){if(bl[q][w]<lo[w])lo[w]=bl[q][w];if(bh[q][w]>hi[w])hi[w]=bh[q][w];}float x=hi[0]-lo[0],y=hi[1]-lo[1],z=hi[2]-lo[2];float s=(c?x*y+y*z+z*x:0)*c+ra[q+1]*rc[q+1];if(c&&rc[q+1]&&s<bc){bc=s;bx=j;bs=cl[j]+e*(q+1)/K;}}}
 int m;if(bx<0)m=(a+b)/2;else{int i=a,j=b-1;while(i<=j){if(cen[IX[i]*3+bx]<bs)i++;else{int t=IX[i];IX[i]=IX[j];IX[j]=t;j--;}}m=i;if(m==a||m==b)m=(a+b)/2;}
 int l=NB;NB+=2;N->l=l;N->n=0;build(l,a,m);build(l+1,m,b);}
typedef struct{float t;V n,c;int k;}Hit;// k: -1 sky, 0 ground, 1 ceiling, 2 thing
static inline int inside(float x,float z){return x>10&&x<50&&z>6&&z<34;}
static int trace(V o,V d,float mx,Hit*h,R*r,int any){float bt=mx;int bk=-1;Tri*bT=0;V id=v3(1/(fabsf(d.x)<1e-9f?1e-9f:d.x),1/(fabsf(d.y)<1e-9f?1e-9f:d.y),1/(fabsf(d.z)<1e-9f?1e-9f:d.z));
 if(d.y<0&&o.y>0){float t=-o.y*id.y;if(t<bt){bt=t;bk=0;if(any)return 1;}}
 {float t=(CH-o.y)*id.y;if(t>1e-4f&&t<bt){float x=o.x+d.x*t,z=o.z+d.z*t;if(inside(x,z)){bt=t;bk=1;if(any)return 1;}}}
 int st[64],sp=0;st[sp++]=0;const float*O=&o.x,*I=&id.x;while(sp){Nd*N=&B[st[--sp]];float a=1e-4f,b=bt;for(int j=0;j<3;j++){float p=(N->lo[j]-O[j])*I[j],q=(N->hi[j]-O[j])*I[j];if(p>q){float w=p;p=q;q=w;}if(p>a)a=p;if(q<b)b=q;}if(a>b)continue;
  if(N->n){for(int i=N->l;i<N->l+N->n;i++){Tri*t=&T[IX[i]];V p=cr(d,t->e2);float det=dt(t->e1,p);if(fabsf(det)<1e-12f)continue;float iv=1/det;V s=sb(o,t->a);float u=dt(s,p)*iv;if(u<0||u>1)continue;V q=cr(s,t->e1);float v=dt(d,q)*iv;if(v<0||u+v>1)continue;float w=dt(t->e2,q)*iv;if(w<1e-4f||w>=bt)continue;if(t->leaf&&rnd(r)<.42f)continue;if(any)return 1;bt=w;bk=2;bT=t;}}
  else{st[sp++]=N->l;st[sp++]=N->l+1;}}
 if(any)return 0;h->t=bt;h->k=bk;if(bk==0){h->n=v3(0,1,0);float x=o.x+d.x*bt,z=o.z+d.z*bt;int i=(int)(x*GQ),j=(int)(z*GQ);if(i<0)i=0;if(j<0)j=0;if(i>=GW)i=GW-1;if(j>=GH)j=GH-1;float*g=GA+(j*GW+i)*3;h->c=v3(g[0],g[1],g[2]);}else if(bk==1){h->n=v3(0,o.y<CH?-1:1,0);h->c=v3(.72,.70,.66);}else if(bk==2){h->n=dt(bT->n,d)>0?ml(bT->n,-1):bT->n;h->c=bT->c;}return bk>=0;}
static int roomOf(float x,float z){for(int i=0;i<NR;i++){float*r=RM_+i*4;if(x>=r[0]&&x<r[0]+r[2]&&z>=r[1]&&z<r[1]+r[3])return i;}return -1;}
static V hemi(V n,R*r){float a=rnd(r)*6.2831853f,u=rnd(r),s=sqrtf(u);V t=nm(fabsf(n.y)<.9f?cr(n,v3(0,1,0)):cr(n,v3(1,0,0))),b=cr(n,t);return nm(ad(ad(ml(t,s*cosf(a)),ml(b,s*sinf(a))),ml(n,sqrtf(1-u))));}
static V lampOne(Lamp*l,V p,V n,R*r,int sph,V*dir){V q=v3(l->x+(l->kind?(rnd(r)-.5f)*.16f:(rnd(r)-.5f)*l->w),l->y+(l->kind?(rnd(r)-.5f)*.16f:0),l->z+(l->kind?(rnd(r)-.5f)*.16f:(rnd(r)-.5f)*l->d)),d=sb(q,p);float d2=dt(d,d),dd=sqrtf(d2);d=ml(d,1/dd);float c=sph?.5f:dt(n,d);if(c<=0)return v3(0,0,0);float e=l->kind?1:d.y;if(e<=0)return v3(0,0,0);if(trace(ad(p,ml(sph?d:n,.012f)),d,dd-.03f,0,r,1))return v3(0,0,0);float k=c*e/(d2+.05f);*dir=d;return v3(l->r*k,l->g*k,l->b*k);}
static float lw(Lamp*l,V p){float a=l->x-p.x,b=l->y-p.y,c=l->z-p.z;return (l->r+l->g+l->b)/(a*a+b*b+c*c+.3f);}
static V lampPick(V p,V n,R*r){int rm=roomOf(p.x,p.z);float w[64];int id[64],m=0;float s=0;for(int i=0;i<NL&&m<64;i++)if(L[i].room==rm){w[m]=lw(L+i,p);s+=w[m];id[m++]=i;}if(!m||s<=0)return v3(0,0,0);float u=rnd(r)*s;int k=0;while(k<m-1&&u>w[k]){u-=w[k];k++;}V dd;return ml(lampOne(L+id[k],p,n,r,0,&dd),s/w[k]);}
static V sun1(V p,V n,R*r,int sph){V d=nm(ad(SD,v3((rnd(r)-.5f)*.034f,(rnd(r)-.5f)*.034f,(rnd(r)-.5f)*.034f)));float c=sph?.5f:dt(n,d);if(c<=0)return v3(0,0,0);if(trace(ad(p,ml(sph?d:n,.012f)),d,120,0,r,1))return v3(0,0,0);return ml(SC,c);}
static V sky(V d){float k=d.y;if(k<0)k=0;V c=ad(ml(SK,1-k),ml(SK2,k));float s=dt(d,SD);if(s>0)c=ad(c,ml(SC,.05f*powf(s,6)));return c;}
// what light comes along a ray: two parts, S = sun and sky, A = lamps
static void path(V o,V d,R*r,V*S,V*A){V th=v3(1,1,1);*S=v3(0,0,0);*A=v3(0,0,0);int in=roomOf(o.x,o.z);for(int b=0;b<4;b++){Hit h;if(!trace(o,d,200,&h,r,0)){V k=sky(d);*S=ad(*S,mm(th,k));return;}V p=ad(o,ml(d,h.t));p=ad(p,ml(h.n,.012f));th=mm(th,h.c);V s=sun1(p,h.n,r,0),a=lampPick(p,h.n,r);*S=ad(*S,mm(th,ml(s,.31831f)));if(roomOf(p.x,p.z)<0)*S=ad(*S,mm(th,ml(a,.31831f)));else *A=ad(*A,mm(th,ml(a,.31831f)));float m=fmaxf(th.x,fmaxf(th.y,th.z));if(b>0){if(rnd(r)>m)return;th=ml(th,1/m);}d=hemi(h.n,r);o=p;}(void)in;}
static void add3(float*o,V a){o[0]+=a.x;o[1]+=a.y;o[2]+=a.z;}
// light on a point: nd = samples of direct light, ni = of the bounced light; sph = from all sides
static void recv(V p,V n,int nd,int ni,int sph,R*r,float*S,float*A,V*dir){V dd=v3(0,0,0);int rm=roomOf(p.x,p.z);
 if(nd){for(int i=0;i<nd/2+1;i++){V s=ml(sun1(p,n,r,sph),1.f/(nd/2+1));add3(S,s);if(dir)dd=ad(dd,ml(SD,s.x+s.y+s.z));}
  for(int i=0;i<NL;i++)if(L[i].room==rm){float q=lw(L+i,p);if(q<.01f)continue;int k=q>.5f?nd:nd/2+1;V a=v3(0,0,0);for(int j=0;j<k;j++){V d;V c=lampOne(L+i,p,n,r,sph,&d);a=ad(a,c);if(dir&&c.x+c.y+c.z>0)dd=ad(dd,ml(d,(c.x+c.y+c.z)/k));}a=ml(a,1.f/k);add3(rm<0?S:A,a);}}
 if(ni){V s=v3(0,0,0),a=v3(0,0,0);for(int i=0;i<ni;i++){V d;if(sph){float z=rnd(r)*2-1,f=rnd(r)*6.2831853f,q=sqrtf(1-z*z);d=v3(q*cosf(f),z,q*sinf(f));}else d=hemi(n,r);V x,y;path(ad(p,ml(sph?d:n,.012f)),d,r,&x,&y);s=ad(s,x);a=ad(a,y);if(dir){float w=(x.x+x.y+x.z+y.x+y.y+y.z)*3.1416f/ni;dd=ad(dd,ml(d,w));}}add3(S,ml(s,3.14159f/ni));add3(A,ml(a,3.14159f/ni));}
 if(dir)*dir=dd;}
int main(int c,char**v){FILE*f=fopen(v[1],"rb");int hd[12];if(!f||fread(hd,4,12,f)!=12)return 1;W=hd[0];H=hd[1];NT=hd[2];GQ=hd[3];NL=hd[4];NR=hd[5];int NV=hd[6],NW=hd[7],FQ=hd[8],VQ=hd[9],q=hd[10];
 float su[12];if(fread(su,4,12,f)!=12)return 1;SD=nm(v3(su[0],su[1],su[2]));SC=v3(su[3],su[4],su[5]);SK=v3(su[6],su[7],su[8]);SK2=v3(su[9],su[10],su[11]);
 float*tp=malloc(NT*36),*tc=malloc(NT*12);int*lf=malloc(NT*4);if(!fread(tp,36,NT,f)||!fread(tc,12,NT,f)||!fread(lf,4,NT,f))return 1;GW=W*GQ;GH=H*GQ;GA=malloc(GW*GH*12);if(!fread(GA,12,GW*GH,f))return 1;L=calloc(NL,sizeof(Lamp));if(!fread(L,sizeof(Lamp),NL,f))return 1;RM_=malloc(NR*16);if(!fread(RM_,16,NR,f))return 1;
 float*vp=malloc((NV+NW)*24+24);if(!fread(vp,24,NV+NW,f))return 1;fclose(f);
 T=malloc(NT*sizeof(Tri));IX=malloc(NT*4);cen=malloc(NT*12);B=malloc(NT*2*sizeof(Nd)+64);for(int i=0;i<NT;i++){float*p=tp+i*9;Tri*t=T+i;t->a=v3(p[0],p[1],p[2]);t->e1=sb(v3(p[3],p[4],p[5]),t->a);t->e2=sb(v3(p[6],p[7],p[8]),t->a);t->n=nm(cr(t->e1,t->e2));t->c=v3(tc[i*3],tc[i*3+1],tc[i*3+2]);t->leaf=lf[i];IX[i]=i;for(int j=0;j<3;j++)cen[i*3+j]=(p[j]+p[3+j]+p[6+j])/3;}
 NB=1;build(0,0,NT);double t0=omp_get_wtime();FILE*o=fopen(v[2],"wb");
 int n=NV+NW;float*O=calloc(n,24);
 #pragma omp parallel for schedule(dynamic,256)
 for(int i=0;i<n;i++){R r={88172645463325252ULL^((u64)(i+1)*2654435761ULL*7919ULL)};for(int k=0;k<4;k++)rnd(&r);float*p=vp+i*6;recv(v3(p[0],p[1],p[2]),nm(v3(p[3],p[4],p[5])),q>1?12:4,q>1?72:14,0,&r,O+i*6,O+i*6+3,0);}
 fwrite(O,24,n,o);fprintf(stderr,"verts %.1fs\n",omp_get_wtime()-t0);t0=omp_get_wtime();
 // floor: direct light fine, bounced light coarse
 int fw=W*FQ,fh=H*FQ;float*F=calloc(fw*fh,24);
 #pragma omp parallel for schedule(dynamic,2)
 for(int j=0;j<fh;j++){R r={(u64)(j+11)*0x9E3779B97F4A7C15ULL|1};for(int k=0;k<4;k++)rnd(&r);for(int i=0;i<fw;i++){V p=v3((i+rnd(&r))/FQ,.004f,(j+rnd(&r))/FQ);recv(p,v3(0,1,0),q>1?14:4,0,0,&r,F+(j*fw+i)*6,F+(j*fw+i)*6+3,0);}}
 fwrite(F,24,fw*fh,o);fprintf(stderr,"floor1 %.1fs\n",omp_get_wtime()-t0);t0=omp_get_wtime();
 int cw=fw/2,chh=fh/2;float*F2=calloc(cw*chh,24);
 #pragma omp parallel for schedule(dynamic,2)
 for(int j=0;j<chh;j++){R r={(u64)(j+977)*0x9E3779B97F4A7C15ULL|1};for(int k=0;k<4;k++)rnd(&r);for(int i=0;i<cw;i++){V p=v3((i+.5f)*2/FQ,.004f,(j+.5f)*2/FQ);recv(p,v3(0,1,0),0,q>1?110:20,0,&r,F2+(j*cw+i)*6,F2+(j*cw+i)*6+3,0);}}
 fwrite(F2,24,cw*chh,o);fprintf(stderr,"floor2 %.1fs\n",omp_get_wtime()-t0);t0=omp_get_wtime();
 int vw=W*VQ,vh=H*VQ;float*G=calloc(vw*vh,36);
 #pragma omp parallel for schedule(dynamic,2)
 for(int j=0;j<vh;j++){R r={(u64)(j+31)*0x9E3779B97F4A7C15ULL|1};for(int k=0;k<4;k++)rnd(&r);for(int i=0;i<vw;i++){float*g=G+(j*vw+i)*9;V dd=v3(0,0,0);for(int k=0;k<2;k++){V d;recv(v3((i+.5f)/VQ,k?1.35f:.7f,(j+.5f)/VQ),v3(0,1,0),q>1?8:3,q>1?120:24,1,&r,g,g+3,&d);dd=ad(dd,d);}for(int k=0;k<6;k++)g[k]*=.5f;g[6]=dd.x;g[7]=dd.y;g[8]=dd.z;}}
 fwrite(G,36,vw*vh,o);fprintf(stderr,"air %.1fs\n",omp_get_wtime()-t0);fclose(o);return 0;}
