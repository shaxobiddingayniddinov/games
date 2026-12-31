// ================= LEVELS: 5 lands x 10, battles, daily range =================
// a level: g goal, d distance, h hills [place -1..1, height, half width, shape], e heights of the two bases, a my base, b their base, f rivals [weapon, skill, life], m friends at my side, w wind
const LANDS=[{n:'Green Hills',b:'Mossback'},{n:'Red Canyon',b:'Brass Wall'},{n:'Frost Ridge',b:'Old Winter'},{n:'Windy Isles',b:'Captain Boom'},{n:'Ash Mountain',b:'The Ember King'}];
const B_='bow',S_='spear',X_='axe';
const LV=[
 {g:'duel',d:27,h:[[0,2.2,6]],a:'*g _ P2',b:'*g _ C1 P2',f:[[B_,-1,40]],tr:.62},
 {g:'gong',d:32,h:[[0,3.5,7]],a:'*g _ P2 P3',go:[[-.1,5.2],[.45,1.6],[1,2.6]],n:10,tr:.4},
 {g:'duel',d:32,h:[[0,4,8]],a:'w1 C1* P2',b:'w1 E1* b _ H1 P2',f:[[B_,0,64]],tr:.3},
 {g:'apple',d:26,h:[[0,1.5,6]],a:'c1* _ P2 P1',ap:[[0,'c1*'],[.35,'c2*'],[-.3,'c1*']],n:10,tr:.3},
 {g:'duel',d:36,h:[[-.1,5,9]],a:'w2 C1* D1* P2',b:'w1 C1* E1* P3',f:[[B_,0,64],[S_,0,64]],m:1},
 {g:'raid',d:40,h:[[.1,2.5,9]],a:'w1 _ K2* P3',wv:[[1.8,0],[8.8,0],[14.0,0],[22.8,0],[25.4,0],[33.2,0],[35.9,0]]},
 {g:'duel',d:36,h:[[0,9.5,9]],a:'W1 K1* E1 P3',b:'w2 g* K2 P2',f:[[S_,0,70]]},
 {g:'gong',d:40,h:[[.2,6,8]],a:'C1* _ P3 P2',go:[[-.35,7,1.6],[.2,9,1.2],[.62,3.2],[1.05,5,2]],n:13},
 {g:'duel',d:40,h:[[-.3,4,6],[.35,5,6]],a:'W1 D1* K1* P3',b:'C1* b E2* g* P3',f:[[B_,0,50],[B_,0,50],[S_,0,50]],m:1},
 {g:'boss',d:42,h:[[0,4,9]],a:'W1 K1* _ D1* P3',b:'',gi:0,hp:430,m:1},

 {g:'duel',d:38,h:[[0,6,7,1]],a:'W1 K1* P2 P3',b:'w1 K2* P3',f:[[B_,0,76]],w:1.6},
 {g:'apple',d:32,h:[[0,2,5,1]],a:'s1* _ P2 P4',ap:[[.1,'s1*'],[.5,'s3*'],[-.3,'c1*'],[.8,'t2*']],n:12,w:-1.2},
 {g:'duel',d:42,h:[[0,-7,11,1]],e:[0,1],a:'W2 D1* C1* P3',b:'W2 E1* Q K1* P3',f:[[B_,0,76],[X_,0,80]],m:1},
 {g:'raid',d:42,h:[[.1,3,8,1]],a:'W1 _ K2* C1* P3',m:1,wv:[[2,0],[10,1],[22,0],[26,0],[37,1],[49,0]],w:.8},
 {g:'gong',d:44,h:[[-.35,8,4.5,1],[.3,10,5,1]],a:'C1* _ P2 P3 P4',go:[[0,2],[-.35,9.6],[.3,12,1.4],[.68,3.5],[1,6]],n:16,w:1},
 {g:'duel',d:42,h:[[0,7,7,1]],a:'W2 K1* P3 H1',b:'W2 A+ _ b P3 C1',f:[[S_,1,90]]},
 {g:'duel',d:44,h:[[-.2,6,6,1],[.4,3,4]],a:'W2 D2* H1 P3',b:'C2* w1 E2* P3',f:[[B_,1,72],[B_,0,72]],w:-2.6},
 {g:'apple',d:38,h:[[0,6.5,7,1]],a:'C2* _ P3 P4',ap:[[.55,'s1*'],[.75,'t2*'],[1,'s3*'],[.2,'c1*']],n:14,w:1.8},
 {g:'duel',d:46,h:[[-.32,6,5,1],[.32,6,5,1]],a:'W1 K1* D1* K2* P4',b:'W1 K1* D1* K2* P4',f:[[B_,1,76],[S_,0,80],[X_,1,80]],m:2,w:1},
 {g:'boss',d:42,h:[[0,3,8,1]],a:'W3 K1* C1* _ K2* P3',b:'',gi:1,hp:380,m:2,w:.8},

 {g:'duel',d:40,h:[[0,6,9]],a:'I1 K1* P3',b:'I2 D1* I2 P3',f:[[B_,1,88]],w:.8},
 {g:'raid',d:44,h:[[.1,4,9]],a:'I2 _ K2* C1* P3',m:1,wv:[[2,0],[6,0],[17,1],[29,0],[32,0],[45,1],[58,0],[62,0]]},
 {g:'duel',d:44,h:[[0,12,10,2]],a:'W2 K1* g* P3',b:'W2 g* I1 E2* P3',f:[[S_,1,90],[B_,1,84]],m:1},
 {g:'gong',d:46,h:[[-.2,8,7,2],[.45,6,6,2]],a:'K1* _ P3 P4',go:[[-.2,10,2.2],[.12,2],[.45,8.5,1.6],[.75,2.5],[1.05,7,2]],n:18,w:-1.6},
 {g:'duel',d:42,h:[[0,5,8]],e:[0,6],a:'W2 K1* H1 D1* P2',b:'I1 I2* b K1* P3',f:[[B_,1,88],[X_,1,92]],m:1},
 {g:'apple',d:40,h:[[0,8,8]],a:'K2* _ P4 P3',ap:[[.6,'i1*'],[.85,'i3*'],[-.2,'i1*'],[1,'t2*'],[.4,'s1*']],n:16,w:-1.8},
 {g:'duel',d:46,h:[[0,8,8]],a:'I1 E2* D1* P3',b:'W2 E2* _ I2* Q g*',f:[[B_,1,80],[B_,1,80],[S_,1,90]],m:1,w:2.4},
 {g:'duel',d:40,h:[[0,10,8]],a:'W1 K1* D1* P3',b:'A+ I2 A+',f:[[X_,1,84],[S_,1,84]],m:1,w:-1},
 {g:'duel',d:50,h:[[-.4,6,6],[.1,9,7],[.55,5,5]],a:'W2 D1* I1* K2* P4',b:'W2 D1* I1* K2* P4',f:[[B_,1,92],[S_,1,92],[B_,1,92]],m:2,w:1.6},
 {g:'boss',d:44,h:[[0,5,9]],a:'W2 K1* _ D1* K2*',b:'',gi:2,hp:700,m:2},

 {g:'duel',d:42,sea:-2.4,h:[[0,-11,15,1]],a:'W1 K1* P3',b:'H1 D2* P3',f:[[B_,1,84]],w:2},
 {g:'gong',d:46,sea:-2.4,h:[[0,-9,18,1],[0,9,4,1]],a:'C1* _ P3 P3',go:[[-.4,4,2.4],[0,8,1.5],[.35,3,2.4],[.7,5.5,1],[1,3],[1.1,8]],n:18,w:-1.6},
 {g:'duel',d:40,sea:-2.4,h:[[0,-11,14,1]],a:'W1 C2* D1* P3',b:'D3* H1 D3*',f:[[S_,1,100],[B_,1,92]],m:1,w:-2.8},
 {g:'raid',d:46,h:[[0,-1.5,9]],a:'W2 _ E2* K1* P3',m:1,wv:[[2,0],[5,0],[14,2],[27,0],[30,1],[41,0],[44,0],[54,2],[58,0]],w:1.4},
 {g:'duel',d:48,sea:-2.4,h:[[0,-12,18,1],[0,12,5,1]],a:'K1* W2 g* P3',b:'W2 K1* b D2* P3',f:[[S_,2,100],[B_,1,96]],m:1,w:1.6},
 {g:'apple',d:44,sea:-2.4,h:[[-.35,-9,7,1],[.45,-9,7,1]],a:'K1* _ P4 P3',ap:[[.05,'c1*'],[.95,'t3*'],[-.02,'s2*'],[.9,'s3*']],n:16,w:2.4},
 {g:'duel',d:50,sea:-2.4,h:[[0,-12,18,1]],e:[0,5],a:'W2 D1* K1* K2*',b:'W1 E2* b C2* g* P3',f:[[B_,1,84],[B_,1,80],[X_,1,92]],m:2,w:-2},
 {g:'duel',d:44,sea:-2.4,h:[[0,-11,15,1],[0,10,4.5,1]],a:'A+ H1 D2* P3',b:'W3 A+ H2* P3',f:[[S_,1,88],[S_,1,84]],m:1,w:1},
 {g:'duel',d:54,sea:-2.4,h:[[-.45,-10,8,1],[.45,-10,8,1],[0,4,6]],a:'W2 E2* D2* g* P4',b:'W2 E2* D2* g* P4',f:[[B_,2,104],[S_,1,104],[X_,2,104]],m:2,w:2.6},
 {g:'boss',d:46,sea:-2.4,h:[[0,-12,17,1]],a:'W3 K1* _ D1* g* P3',b:'',gi:3,hp:840,m:2,w:-1.4},

 {g:'duel',d:44,h:[[0,9,8,2]],a:'W1 K1* b D1* P3',b:'b W2 E3* Q K1* P3',f:[[B_,2,110],[S_,1,110]],m:1},
 {g:'raid',d:48,h:[[-.1,4,8,2],[.4,5,7,2]],a:'W2 _ K3* D1* C1* P3',m:2,wv:[[2,0],[4,0],[11,1],[21,2],[33,0],[36,1],[49,2],[62,0],[64,1],[76,2]],w:-1},
 {g:'gong',d:52,h:[[-.4,10,6,2],[.1,14,7,2],[.55,9,6,2]],a:'C1* _ P4 P5 P3',go:[[-.4,12,1],[-.16,4.5],[.1,16],[.34,6.5],[.55,11],[.82,4],[1.05,7,1.2]],n:26,w:2.2},
 {g:'duel',d:46,h:[[0,13,9,2]],a:'W2 K1* D1* P4',b:'W3 A+ b A+ P3',f:[[S_,2,116],[X_,2,116]],m:1,w:-2.2},
 {g:'apple',d:50,h:[[0,11,9,2]],a:'K2* _ P5 P4',ap:[[.7,'s2*'],[1,'t3*'],[.85,'s1*'],[1,'s3*'],[.95,'T*']],n:24,w:-2.6},
 {g:'duel',d:50,h:[[-.25,8,6,2],[.35,10,7,2]],e:[0,7],a:'W2 E2* D1* P4',b:'W2 E2* b K2* Q P4',f:[[B_,2,110],[B_,2,110]],m:1,w:1.4},
 {g:'duel',d:48,h:[[0,8,8,2]],a:'W3 K1* K2* D1* P4',b:'C1* b K1* b C1* W2 P4',f:[[B_,1,84],[B_,2,84],[X_,1,92]],m:2,w:3},
 {g:'duel',d:56,h:[[-.4,9,6,2],[.05,6,5],[.5,10,6,2]],a:'W2 E2* K1* P5',b:'W3 E3* b D3* P4',f:[[S_,2,112],[B_,2,104]],m:1,w:-1.6},
 {g:'duel',d:56,h:[[-.35,10,7,2],[.35,10,7,2]],a:'W3 E2* K2* D1* P4',b:'W3 E2* K2* D1* P4',f:[[B_,2,100],[S_,1,104],[X_,1,104]],m:2,w:2.2},
 {g:'boss',d:46,h:[[0,6,9,2]],a:'W3 K1* D2* W1 g* b P4',b:'',gi:4,hp:560,m:2,w:1}];
const NLV=LV.length;
// shots for 3 and 2 stars
const PAR=n=>{const q=LV[n];if(q.par)return q.par;const k=q.g==='gong'?[q.go.length*2,q.go.length*3]:q.g==='apple'?[q.ap.length+2,q.ap.length+5]:q.g==='boss'?[14+2*(n/10|0),22+3*(n/10|0)]:q.g==='raid'?[.7,.35]:[3+q.f.length*2-(q.m||0),7+q.f.length*3-(q.m||0)];return k};
const NAMES=['Reed','Flint','Wren','Boulder','Quill','Thorn','Piper','Gale','Moss','Ember','Fern','Slate'];
const PAD_={d:8.2};
// ---- builds the world of a level. ME = {wp, dm, sp, dr, hp, ld, hid, bk (strength of my blocks)}, kd = kindness after losses 0..4
function mkLevel(n,ME,kd){const q=LV[n],w=n/10|0,W=new World({seed:900+n*17+(kd||0),f:{d:q.d,h:q.h||[],e:q.e,sea:q.sea,back:q.sea!=null?4:9,rough:q.sea!=null?.5:1},wind:q.w||0,gift:q.g==='duel'||q.g==='boss'?1:0}),K=Math.pow(.86,kd||0),pw=.52+n*.0115;
 W.wl=w;W.q=q;W.lv=n;const sl=W.base(0,q.a,ME.bk||1),at=i=>sl[i]||spot(W,0);const s0=at(0);W.man({tm:0,x:s0[0],y:s0[1],wp:ME.wp,dm:ME.dm,sp:ME.sp,dr:ME.dr,hp:ME.hp,ld:ME.ld.slice(),hid:ME.hid,n:ME.n||''});
 for(let i=0;i<(q.m||0);i++){const s=at(i+1);W.man({tm:0,x:s[0],y:s[1],bot:1,sk:clamp((w>>1)+(kd>1?1:0),0,2),wp:WPK[(n+i)%3],dm:.62+n*.008,hp:88+n*1.3,ld:n>12?[n%2,(n+3)%5]:[],hid:HID_M[(n+i*3)%HID_M.length],n:NAMES[(n+i*5)%12]})}
 if(q.g==='duel'){const sr=W.base(1,q.b,1+n*.012);q.f.forEach((f,i)=>{const s=sr[i]||spot(W,1);W.man({tm:1,x:s[0],y:s[1],bot:1,sk:clamp(f[1]-((kd||0)>1?1:0),0,4),wp:f[0],hp:Math.round(f[2]*K),dm:pw*Math.pow(.9,kd||0)*(f[1]<0?.55:1),sp:1.02+q.d*.0035,ld:n>15?[(n+i)%6,-1]:[],hid:HID_E[(n*3+i*5)%HID_E.length],n:NAMES[(n*3+i+6)%12]});if(f[1]<0)W.P[W.P.length-1].b={t:3.2,n:0,st:0}})}
 if(q.g==='gong'){for(const[u,y,mv]of q.go){const x=u*q.d/2;W.gong(x,Math.max(W.hAt(x),W.sea)+y,mv||0)}W.left=q.n+(kd>1?2:kd>0?1:0)}
 if(q.g==='apple'){W.ai=-1;W.left=q.n+(kd>1?2:kd>0?1:0);nextApple(W)}
 if(q.g==='raid'){W.wv=q.wv.map(v=>v.slice());W.wn=q.wv.length;W.kl=0}
 if(q.g==='boss'){const x=W.bc[1];W.man({k:2,g:q.gi,tm:1,s:2.5,x,y:W.hAt(x)+.05,bot:1,hp:Math.round(q.hp*K),dm:pw*[.86,.5,.8,.76,.36][q.gi]*Math.pow(.88,kd||0),helm:90+w*25,shd:GIANT[q.gi].sh?1:0,shh:GIANT[q.gi].sh?220+w*30:0,wp:'spear',hid:'g'+q.gi,n:LANDS[w].b})}
 return W}
// a free place on the ground of a base for one more person
function spot(W,tm){const c=W.bc[tm],s=tm?-1:1;for(const u of[-2,-3.2,2.2,-4.4,3.4,-5.6,4.6,5.8]){const x=c+u*s;if(W.B.every(b=>b.gone||abs(b.x-x)>b.w/2+.45||b.y-b.h/2>W.hAt(x)+2.2)&&W.P.every(p=>abs(p.x-x)>1))return[x,W.hAt(x)]}return[c+(W.R()-.5)*8,W.hAt(c)+6]}
// the friend with the apple goes to the next place
function nextApple(W){const q=W.q;W.ai++;if(W.fr){W.fr.dead=1;W.fr.off=1;W.dead.push(W.fr.bd);for(const b of W.fb)if(!b.gone){b.gone=1;W.dead.push(b.bd)}}if(W.ai>=q.ap.length)return;const[u,s]=q.ap[W.ai],T=mkBase(s,W.R),x=u*q.d/2,g=W.hAt(x);W.fb=T.b.map(([m,a,y,w,h])=>{const b=W.block(m,x+a,g+y+.02,w,h,0);b.hp=b.mx=9999;return b});const p=W.fr=W.man({k:3,tm:0,f:-1,x:x+T.s[0][0],y:g+T.s[0][1]+.03,hp:100,hid:'pal'});W.apple(p);W.em('napp',{p:p.id})}
const OUCH=W=>(W.lv>20?6:W.lv>5?4:3)+(W.kd>0?1:0);
// ---- who has won? called after every step. me = number of the person who plays here
function judge(W){if(W.over||!W.q)return;const g=W.q.g,me=W.P[0],fl=W.A.some(a=>!a.st&&a.ow===0),end=(w,t)=>{W.over=1;W.win=w;W.em('end',{win:w,tm:0,why:t||''})};
 if(g==='duel'||g==='boss'){if(!W.alive(1).length)end(1);else if(!W.alive(0).length)end(0)}
 else if(g==='gong'){if(W.G.every(q=>q.hit))end(1);else if(W.shots>=W.left&&!fl&&!me.sh)end(0,'arrows')}
 else if(g==='apple'){if(!W.AP[W.AP.length-1].on){if(W.apT==null)W.apT=W.t+1.1;if(W.t>W.apT){W.apT=null;if(W.ai+1>=W.q.ap.length)end(1);else nextApple(W)}}else if(W.P.some(p=>(p.ouch||0)>0)&&W.P.reduce((s,p)=>s+(p.ouch||0),0)>=OUCH(W))end(0,'ouch');else if(W.shots>=W.left&&!fl&&!me.sh)end(0,'arrows')}
 else if(g==='raid'){while(W.wv.length&&W.t>W.wv[0][0]+1){const k=W.wv.shift()[1],n=W.lv,x=W.bc[1]-2+W.R()*3,K=Math.pow(.86,W.kd||0);W.man({k:1,tm:1,f:-1,x,y:Math.max(W.hAt(x),0)+.1,s:k===2?1.45:1,hp:Math.round((k===2?130:k===1?44:34)*(1+n*.012)*K),bot:1,rs:k===2?1.15:k===1?1.45:1.8+W.R()*.45,md:(k===2?30:15)*(1+n*.008)*K,shd:k===1?80+n*2:0,wp:'axe',hid:k===2?'brute':'rag'})}
  if(!W.wv.length&&!W.alive(1).length)end(1);else if(me.dead)end(0)}}
// ---- battles 1v1 - 3v3 on a made-up field; both sides get the same base
const QB={1:['W1 K1* H1 P3','W2 C2* b P3','E1* _ C1 P3','W1 K2* H1 P4','w2 g* K2 P3','W1 D2* P3'],2:['W2 K1* E2* H1 P3','w2 E2* K1* Q P3','W1 K2* _ D2* P3','C2* W2 g* b D1 P3','W2 A+ K2* P4'],3:['W2 K1* E2* K2* P4','W1 E2* b K1* g* P4','w2 K2* D2* g* H1 P3','W2 C2* A+ D2* P4']};
const QF=[r=>({d:38+r()*8,h:[[0,5+r()*4,8+r()*3]]}),r=>({d:42+r()*8,h:[[-.33,4+r()*3,5],[.33,4+r()*3,5]]}),r=>({d:42+r()*6,h:[[0,9+r()*3,8,1]]}),r=>({d:42+r()*6,h:[[0,-7,11,1]]}),r=>({d:44+r()*8,h:[[0,12,9,2]]}),r=>({d:46+r()*6,h:[[-.4,5,5],[0,9,6],[.4,5,5]]})],QS_=[r=>({d:42+r()*6,sea:-2.4,h:[[0,-11,15,1]]}),r=>({d:46+r()*6,sea:-2.4,h:[[0,-12,17,1],[0,10,4.5,1]]})];
// who = [{tm,wp,dm,sp,dr,hp,ld,hid,n,bot,sk}], everybody in order; o = {seed, land, size, live}
function mkBattle(o,who){const r=rng(o.seed),F=(o.land===3?pick_(QS_,r):pick_(QF,r))(r),W=new World({seed:o.seed,f:Object.assign({back:o.land===3?4:9,rough:o.land===3?.5:1},F),wind:Math.round((r()*2-1)*(r()<.35?0:3)*10)/10,gift:1,live:o.live}),b=pick_(QB[o.size],r);W.wl=o.land;W.q={g:'duel'};W.lv=-1;const s=[W.base(0,b,1),W.base(1,b,1)],c=[0,0];for(const p of who){const q=s[p.tm][c[p.tm]++]||spot(W,p.tm);W.man(Object.assign({x:q[0],y:q[1]},p))}return W}
const pick_=(a,r)=>a[r()*a.length|0];
// ---- daily range: 10 arrows, gongs far and near, the same for everybody
function mkDaily(seed,ME){const r=rng(seed),W=new World({seed,f:{d:52,h:[[-.45+r()*.2,4+r()*5,6,r()*3|0],[.25+r()*.3,6+r()*6,7,r()*3|0]]},wind:Math.round((r()*2-1)*22)/10});W.wl=seed%5;if(W.wl===3)W.wl=0;W.q={g:'daily'};W.lv=-2;W.left=10;const s=W.base(0,'s1*',1);W.man({tm:0,x:s[0][0],y:s[0][1],wp:'bow',hp:100,ld:[],hid:ME.hid});W.sc=0;W.cb=0;W.gongAdd=()=>{const u=-.45+r()*1.6,x=u*26;W.gong(x,W.hAt(x)+2+r()*8,r()<.5?1+r()*1.6:0);W.G[W.G.length-1].v=Math.round(10+abs(x+26)*.8)};for(let i=0;i<4;i++)W.gongAdd();return W}
