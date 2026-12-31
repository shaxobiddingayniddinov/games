// ================= CARD ART: every face is drawn once into one big sheet =================
// colours: red, yellow, green, blue. [deep, main, light, glow]
const SU=[['#a3151b','#dc2a2e','#ff6d66','#ff4a40'],['#c98a00','#f4b81a','#ffd75e','#ffc526'],['#0f6a34','#2a9d4e','#5fd085','#35d06c'],['#0f4a94','#1f6fd0','#62a6f6','#2a9df4']],GOLD='#f2c14e',CREAM='#ffffff',INK='#10161d',PAPER='#ffffff',DARK=['#2a3038','#181c22'];
const mixc=(a,b,t)=>'#'+[1,3,5].map(i=>Math.round(parseInt(a.substr(i,2),16)*(1-t)+parseInt(b.substr(i,2),16)*t).toString(16).padStart(2,'0')).join('');
const PA=s=>new Path2D(s),star8=(r,a,k)=>{const p=new Path2D();for(let i=0;i<16;i++){const q=i/16*TAU+(a||0),l=i%2?r*(k||.7654):r;p[i?'lineTo':'moveTo'](cos(q)*l,sin(q)*l)}p.closePath();return p},rrP=(x,y,w,h,r)=>{const p=new Path2D();p.roundRect(x,y,w,h,r);return p},circ=(x,y,r)=>{const p=new Path2D();p.arc(x,y,r,0,TAU);return p};
// a small plain sign for each colour, for people who mix colours up: circle, diamond, triangle, square
const ISVG=['M0,-40A40,40 0 1 0 .1,-40Z','M0,-50L50,0L0,50L-50,0Z','M0,-46L48,40H-48Z','M-37,-37H37V37H-37Z'],ICP=ISVG.map(s=>PA(s));
// one stroke of the pen goes to the picture and to the shine mask (m = how much it shines)
function pen(a,b){const q={g(x,y,s,r,f){for(const c of[a,b]){c.save();c.translate(x,y);if(r)c.rotate(r);c.scale(s,s)}f(q);a.restore();b.restore()},f(p,col,m,al){a.globalAlpha=al==null?1:al;a.fillStyle=col;a.fill(p,'evenodd');a.globalAlpha=1;b.globalAlpha=al==null?1:al;b.fillStyle=`rgb(${(m||0)*255|0},0,0)`;b.fill(p,'evenodd');b.globalAlpha=1},s(p,col,lw,m,al){for(const[c,k]of[[a,col],[b,`rgb(${(m||0)*255|0},0,0)`]]){c.globalAlpha=al==null?1:al;c.strokeStyle=k;c.lineWidth=lw;c.lineJoin='round';c.lineCap='round';c.stroke(p);c.globalAlpha=1}},
 // numbers: always in the middle of (x, y), whatever the letter shapes are. ol = [colour, width] of a line around them
 t(s,x,y,sz,col,m,ol){for(const[c,k]of[[a,col],[b,`rgb(${(m||0)*255|0},0,0)`]]){c.font=`800 ${sz}px ZNum,Tektur,sans-serif`;c.textAlign='left';c.textBaseline='alphabetic';const z=c.measureText(s),X=x-(z.actualBoundingBoxRight-z.actualBoundingBoxLeft)/2,Y=y+sz*.35;if(ol&&c===a){c.strokeStyle=ol[0];c.lineWidth=ol[1];c.lineJoin='round';c.strokeText(s,X,Y);c.shadowColor='transparent'}c.fillStyle=k;c.fillText(s,X,Y)}},
 // a soft shadow for everything that is drawn inside
 sh(n,al,f){const k=a.getTransform().d;a.shadowColor=`rgba(0,0,0,${al})`;a.shadowOffsetY=n*k;a.shadowBlur=n*1.6*k;f();a.shadowColor='transparent';a.shadowBlur=a.shadowOffsetY=0},
 lg(x0,y0,x1,y1,...st){const g=a.createLinearGradient(x0,y0,x1,y1);st.forEach((c,i)=>g.addColorStop(i/(st.length-1),c));return g},rg(x,y,r0,r1,...st){const g=a.createRadialGradient(x,y,r0,x,y,r1);st.forEach((c,i)=>g.addColorStop(i/(st.length-1),c));return g},a,b};return q}
// four small cards in the four colours, laid like a fan: the sign of the cards that fit on any colour
const FAN4=(q,s)=>{for(let i=0;i<4;i++){const k=i-1.5;q.g(k*21*s,abs(k)*abs(k)*4*s,s,k*.22,()=>{q.f(rrP(-27,-41,54,82,9),W,.1);q.f(rrP(-22,-36,44,72,6),SU[i][1],.1)})}},
// the same four colours as four tiles
TILE=(q,r,gap)=>{const w=r-gap/2;for(let i=0;i<4;i++)q.f(rrP([-r,gap/2,gap/2,-r][i],[-r,-r,gap/2,gap/2][i],w,w,r*.2),SU[i][1],.12)};
// pictures of the action cards in a box -50..50: one white shape, d = the colour of the card for the cuts
const W='#ffffff';
const ACT={
 stop(q){q.s(circ(0,0,37),W,13,.1);q.s(PA('M-25,25L25,-25'),W,13,.1)},
 duel(q,d){for(const k of[1,-1])q.g(0,0,1,0,()=>{q.a.scale(k,1);q.b.scale(k,1);const p=PA('M-46,-46L-30,-43L23,10L10,23L-43,-30Z'),g=PA('M29,3L35,9L28,16L45,33A8.5,8.5 0 0 1 33,45L16,28L9,35L3,29Z');if(k<0&&d){q.a.shadowColor='transparent';q.s(p,d,9,0)}q.f(p,W,.1);q.f(g,W,.1)})},
 bomb(q,d){q.f(circ(-6,12,34),W,.1);q.g(17,-11,1,PI/4,()=>q.f(rrP(-11,-13,22,16,4),W,.1));q.s(PA('M26,-22C30,-32 38,-34 43,-28'),W,6,.1);q.a.shadowColor='transparent';q.s(PA('M-27,8A21,21 0 0 1 -10,-9'),d,6,0,.55)},
 gift(q,d){q.f(rrP(-35,-4,70,48,7),W,.1);q.f(rrP(-42,-20,84,20,6),W,.1);q.s(PA('M0,-21C-30,-22 -29,-46 -15,-43C-5,-41 0,-29 0,-21C0,-29 5,-41 15,-43C29,-46 30,-22 0,-21Z'),W,7,.1);q.a.shadowColor='transparent';q.f(rrP(-7,-20,14,64,0),d,0);q.f(rrP(-42,-2.5,84,5,0),d,0)},
 bolt(q){q.s(PA('M10,-44L-26,7H-2L-10,44L28,-9H4Z'),W,8,.1);q.f(PA('M10,-44L-26,7H-2L-10,44L28,-9H4Z'),W,.1)},
 clear(q,d){q.g(2,0,1,.6,()=>{q.s(PA('M0,-46V-6'),W,8,.1);q.f(PA('M-15,-10H15A5,5 0 0 1 20,-5V4H-20V-5A5,5 0 0 1 -15,-10ZM-21,9H21L29,45C10,39 -10,39 -29,45Z'),W,.1);q.a.shadowColor='transparent';q.s(PA('M-8,20L-11,38M8,20L11,38'),d,4,0,.6)});for(const[x,y,r]of[[-36,-20,5],[-40,2,3.4],[-22,-36,3.4]])q.f(circ(x,y,r),W,.1)},
 mirror(q,d){q.s(PA('M0,20V46'),W,12,.1);q.f(circ(0,-10,35),W,.1);q.a.shadowColor='transparent';q.f(circ(0,-10,27),'#8fc8f0',.5);q.s(PA('M-12,-3L5,-20M-1,4L14,-11'),W,5,.6)},
 storm(q){const w=[42,33,23,13,5],p=new Path2D();w.forEach((l,i)=>{const y=-36+i*18,x=[0,-4,3,-2,4][i];p.moveTo(x-l,y);p.lineTo(x+l,y)});q.s(p,W,10,.1)}};
ACT.turn=q=>{for(const r of[0,PI])q.g(0,0,1,r,()=>q.f(PA('M8,34V-14H-4L20,-44L44,-14H32V34A12,12 0 0 1 20,46A12,12 0 0 1 8,34Z'),W,.1))};
const LBL={two:'+2',four:'+4',six:'+6',ten:'+10'},EDGE=13;
// white edge + one plain colour
function cardBase(q,c0,c1){const a=q.a;q.f(rrP(0,0,256,384,0),PAPER,.06);const p=rrP(EDGE,EDGE,256-EDGE*2,384-EDGE*2,20);q.f(p,c1?q.lg(0,0,0,384,c0,c1):c0,.05);return p}
function drawFace(a,b,c){const q=pen(a,b),wild=c.s<0,S=wild?null:SU[c.s],k=c.k,lab=LBL[k],D=wild?DARK[1]:S[1],o1=wild?'#0b0e12':mixc(S[0],'#000000',.25);
 cardBase(q,wild?DARK[0]:S[1],wild?DARK[1]:mixc(S[1],S[0],.28));
 // the middle: a leaning frame with the number or the picture in it
 if(k==='any'){q.g(128,192,1,PI/4,()=>q.sh(5,.4,()=>TILE(q,70,8)))}
 else{q.g(128,192,1,.2,()=>{q.f(rrP(-80,-122,160,244,58),wild?'#ffffff':mixc(S[1],S[0],.55),.03,wild?.08:.5);q.s(rrP(-80,-122,160,244,58),W,7,.08)});
  q.sh(4,.3,()=>{if(k==='num')q.t(String(c.v),128,192,176,W,.08,[o1,12]);
   else if(lab){if(wild)q.g(128,140,.78,0,()=>FAN4(q,1));q.t(lab,128,wild?236:192,wild?(k==='ten'?74:88):124,W,.08,[o1,11])}
   else q.g(128,192,1.42,0,()=>ACT[k](q,D))});
  if(k==='num'&&(c.v===6||c.v===9))q.f(rrP(100,266,56,9,4.5),W,.08);if(ACT[k])q.g(128,192,1.42,0,()=>ACT[k](q,D))}
 // corners: what it is, large enough for a fan of cards, and the sign of the colour
 for(const r of[0,PI])q.g(r?256:0,r?384:0,1,r,()=>{const x=46;if(k==='num')q.t(String(c.v),x,52,56,W,.05,[o1,6]);else if(lab)q.t(lab,k==='ten'?60:55,48,k==='ten'?34:42,W,.05,[o1,6]);else if(k==='any')q.g(x,50,1,PI/4,()=>TILE(q,16,2));else q.g(x,50,.5,0,()=>ACT[k](q,k==='duel'?null:D));if(!wild)q.g(x,96,.19,0,()=>q.f(ICP[c.s],W,.05,.9))})}
// ---- backs of the cards: [colour, second, light, pattern]. The names are old: they stand in the saves
const BACKS={ikat:['#b3202a','#c63a42','#ffffff',0],girih:['#1d4f91','#2f66ad','#ffffff',0],suzani:['#5c1a24','#702a35','#e9d9b8',1],tiger:['#c4571a','#d76c2e','#ffffff',2],galaxy:['#16243f','#22365a','#ffffff',3],gold:['#a87a24','#bd9038','#fff4d6',1],jade:['#1c6040','#2a7450','#ffffff',0],ember:['#1c1f24','#2b3037','#d8383a',4],ice:['#5f8fb4','#74a2c4','#ffffff',2],carpet:['#7c2230','#8d3441','#ffffff',4],neon:['#111417','#20252b','#ffffff',1],royal:['#14305e','#1f4075','#e5c66a',4]};
function drawBack(a,b,n){const q=pen(a,b),[c0,c1,c2,k]=BACKS[n]||BACKS.ikat,P=cardBase(q,c0);for(const c of[a,b]){c.save();c.clip(P)}
 if(k===0)for(let y=-1;y<13;y++)for(let x=-1;x<9;x++)q.f(PA(`M${x*36+18+(y%2?18:0)},${y*32}l15,16l-15,16l-15,-16Z`),c1,.08);
 if(k===1){const p=new Path2D();for(let i=-12;i<20;i++){p.moveTo(i*28,0);p.lineTo(i*28+384,384);p.moveTo(i*28,384);p.lineTo(i*28+384,0)}q.s(p,c1,3,.08)}
 if(k===2){const p=new Path2D();for(let i=-14;i<12;i++){p.moveTo(i*34,0);p.lineTo(i*34+384,384)}q.s(p,c1,15,.08)}
 if(k===3)for(let y=0;y<15;y++)for(let x=0;x<10;x++)q.f(circ(x*30+(y%2?15:0),y*27,4),c1,.1);
 a.restore();b.restore();
 q.s(rrP(28,28,200,328,10),c2,3,.3,.85);if(k===4)q.s(rrP(38,38,180,308,5),c2,1.6,.3,.6);
 // the sign of the game: two cards, the same upside down
 q.g(128,192,1,0,()=>{q.f(circ(0,0,54),c0,.05);q.s(circ(0,0,54),c2,3,.3);q.g(-11,1,1,-.3,()=>q.s(rrP(-17,-27,34,54,7),c2,4,.3));q.g(9,0,1,.14,()=>{q.f(rrP(-23,-33,46,66,10),c0,.05);const f=rrP(-19,-29,38,58,7);f.addPath(circ(0,0,9));q.f(f,c2,.3)})})}
// what goes on the sheet for a mode
function cellsOf(){const L=[];for(let s=0;s<4;s++){for(let v=0;v<10;v++)L.push({k:'num',s,v});for(const k of['stop','turn','two','duel','bomb','gift','bolt','clear'])L.push({k,s,v:-1})}for(const k of['any','four','mirror','storm','six','ten'])L.push({k,s:-1,v:-1});return L}
const CELLS=cellsOf(),CIX={};CELLS.forEach((c,i)=>CIX[c.k+(c.s<0?'':c.s)+(c.k==='num'?'_'+c.v:'')]=i);const faceCell=c=>CIX[c[1]+(['any','four','mirror','storm','six','ten'].includes(c[1])?'':c[2])+(c[1]==='num'?'_'+c[3]:'')];
const BKN=Object.keys(BACKS),bkCell=n=>CELLS.length+Math.max(0,BKN.indexOf(n));
