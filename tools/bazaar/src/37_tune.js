// ================= TUNING: parts, styles, what they cost and what they bring. No pictures here =================
// everything lives in c.up: f front, s sides, b rear, w wing, h bonnet, a arches, y height, p lacquer, g film (gc its colour), n glow, l lamps, e motor 1-3, x exhaust, k brakes and gears, dy how well the motor is set
const STY=['STREET','RACE','CLASSIC','LUXURY','OFF-ROAD'],STC=['#ff3fa4','#ff4a2e','#e0a63c','#c9b8ff','#8fc24a'],STI=['neon','flag','star','gem','mount'];
// name, styles
const TPA={
 f:{n:'Front',i:'t_f',c:.020,k:150,o:[0,['Street lip',[0]],['Race splitter',[1]],['Chrome bumper',[2]],['Bright lip',[3]],['Bull bar',[4]]]},
 s:{n:'Sides',i:'t_s',c:.015,k:120,o:[0,['Street skirts',[0]],['Carbon blades',[1]],['Chrome strips',[2]],['Bright sills',[3]],['Steel steps',[4]]]},
 b:{n:'Rear',i:'t_b',c:.020,k:150,o:[0,['Twin pipes',[0]],['Race diffuser',[1]],['Chrome bumper',[2]],['Four bright pipes',[3]],['Steel bar and hook',[4]]]},
 w:{n:'Wing and roof',i:'t_w',c:.018,k:140,o:[0,['Duck tail',[0]],['Race wing',[1]],['Chrome rack',[2]],['Slim lip',[3]],['Roof rack with lamps',[4]]]},
 h:{n:'Bonnet',i:'t_h',c:.018,k:140,o:[0,['Air scoop',[0]],['Race vents',[1]],['Chrome arrow',[2]],['Bright fins',[3]],['Snorkel',[4]]]},
 a:{n:'Wheel arches',i:'t_a',c:.022,k:160,o:[0,['Smooth arches',[0]],['Bolted wide arches',[1]],['Chrome rings',[2]],['Thin bright line',[3]],['Rubber arches',[4]]]},
 y:{n:'Height',i:'t_y',c:.020,k:180,o:[0,['Low',[0,1]],['High',[4]],['Soft and calm',[2,3]]]},
 p:{n:'Lacquer',i:'gun',c:.028,k:200,o:[0,['Matt',[0,4]],['Pearl',[0,3]],['Chrome',[0]],['Candy',[2,3]],['Satin',[1,3]]]},
 g:{n:'Film',i:'t_g',c:.015,k:120,o:[0,['Twin stripes',[1,2]],['Two colours',[2,3]],['Side stripe',[0,2]],['Slashes',[0,1]],['Flames',[0,2]],['Start number',[1]],['Camouflage',[4]]]},
 n:{n:'Light under the car',i:'neon',c:.008,k:150,o:[0,['Pink',[0]],['Blue',[0]],['Green',[0]],['White',[0,3]]]},
 t:{n:'Dark glass',i:'eye',c:.006,k:80,o:[0,['Dark film',[0,1,3]]]},
 l:{n:'Lamps',i:'sun',c:.008,k:90,o:[0,['Yellow lamps',[1,2,4]],['Ice white lamps',[0,3]]]}};
const TPK=Object.keys(TPA),RSTY=[[3],[0],[3],[4],[1],[0],[2],[2],[2],[1,3],[4],[0]];// styles of the wheel rims
const TPW={e:[{n:'Chip',c:.045,k:300,p:.14},{n:'Turbo',c:.070,k:500,p:.24},{n:'Race motor',c:.100,k:800,p:.36}],x:{n:'Sport exhaust',c:.018,k:160,p:.05},k:{n:'Race brakes and gears',c:.030,k:260,p:0}};
const NEOC=['','#ff3fb0','#2f8cff','#35ff7a','#e8f2ff'];
const partP=(c,k)=>r5(PRC[c.m]*TPA[k].c+TPA[k].k),powP=(c,k)=>{const q=k==='e'?TPW.e[c.up.e|0]:TPW[k];return q?r5(PRC[c.m]*q.c+q.k):0};
// how much of each style the car carries. a part of another style takes a half away
function styOf(c){const u=c.up||{},n=[0,0,0,0,0];let all=0;for(const k of TPK){const o=u[k]&&TPA[k].o[u[k]];if(!o)continue;all++;for(const s of o[1])n[s]++}if(c.rim!=null){all++;for(const s of RSTY[c.rim]||[])n[s]++}if((u.e|0)>1){n[0]+=.5;n[1]+=1}if(u.k)n[1]+=.5;if(u.x)n[0]+=.5;let b=0;for(let i=1;i<5;i++)if(n[i]>n[b])b=i;const go=n[b],bad=Math.max(0,all-Math.ceil(go)),S=clamp((go-bad*.6)/7,0,1);return{k:go>=3&&S>=.25?b:-1,b,S,n:go,all,l:S>=.95?3:S>=.65?2:S>=.38&&go>=3?1:0}}
const STL=['No style yet','Good start','Strong style','Perfect style'];
// share of the price: the open market gives back only a part of the money, a fan of the style much more
function tunPlus(c){const u=c.up||{};let s=0;for(const k of TPK)if(u[k])s+=TPA[k].c;for(let i=0;i<(u.e|0);i++)s+=TPW.e[i].c;if(u.x)s+=TPW.x.c;if(u.k)s+=TPW.k.c;if(!s)return 0;const q=styOf(c);return s*(q.k<0?.55:.62+.45*q.S)+(u.dy||0)*.02*(u.e|0)}
const fanK=(c,s)=>{const q=styOf(c);return q.k===s?1.12+.78*q.S:q.k>=0?.72:.86};
// horse powers
const HPC={D:78,C:132,B:215,A:360,S:590},hpOf=c=>{const s=CARS[c.m],b=HPC[s.cl]*(1+((c.m*37)%11-5)*.028),u=c.up||{};let k=1;for(let i=0;i<(u.e|0);i++)k+=TPW.e[i].p;if(u.x)k+=TPW.x.p;return Math.round(b*k*(1+.06*(u.dy||0)*((u.e|0)?1:0)))},hpK=c=>{const u=c.up||{};let k=1;for(let i=0;i<(u.e|0);i++)k+=TPW.e[i].p;if(u.x)k+=TPW.x.p;return k*(1+.06*(u.dy||0))};
// only a sound car comes into the tuning shop
const tunNo=c=>c.dirt>.03?'Wash it first':c.ru.some(q=>!q.f)||c.dn.length||c.fil.length?'Dents and rust first':MPK.some(k=>!c.mo[k])?'Repair the motor first':'';
