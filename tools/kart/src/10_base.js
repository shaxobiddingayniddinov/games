const TAU=Math.PI*2,PI=Math.PI,P_=window.PR||{get:(k,d)=>d,set(){},add(){},spend(){return false},coins:0,track(){},toast(){},hap(){},notify(){}},TG=(window.Telegram&&Telegram.WebApp)||null;
const QS=new URLSearchParams(location.search),DEBUG=QS.has('debug'),$=id=>document.getElementById(id);
const save=P_.get('tk',null)||{};
// st = stars of the 36 events, fl = lost in a row, tm = best times per road, bb = most crates, own = karts, ph hh th = bought paints, hats, trails, up = upgrades, hn = hints seen
for(const[k,v]of Object.entries({snd:1,nm:0,gq:0,lang:-1,kart:'brick',own:{brick:1},pnt:0,ph:{0:1,1:1,2:1,3:1},hat:'cap',hh:{none:1,cap:1},trl:0,th:{0:1},sk:0,sh:0,st:[],fl:{},tm:{},bb:{},up:[0,0,0,0],day:'',dpl:0,games:0,wins:0,hits:0,smash:0,big:0,hn:{},shk:1,ctl:0,cam:0,qt:-1,qm:'race',ql:3,qd:1,qn:7,v:1}))if(save[k]==null)save[k]=v;
const sv=()=>P_.set('tk',save),rnd=Math.random,clamp=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t,ease=t=>t*t*(3-2*t),sst=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)},hyp=Math.hypot,damp=(a,b,k,dt)=>a+(b-a)*(1-Math.exp(-k*dt)),sgn=Math.sign,abs=Math.abs;
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';'),pick=a=>a[rnd()*a.length|0],cls=(e,c,on)=>{if(e.classList.contains(c)!==!!on)e.classList.toggle(c,!!on)};
function rng(s){s=(s|0)||7;s=Math.abs(s)%2147483646+1;return()=>{s=(s*16807)%2147483647;return(s&0xfffffff)/0x10000000}}
const touchy=matchMedia('(pointer:coarse)').matches||'ontouchstart'in window,PHONE=/Mobi|Android|iPhone|iPad/i.test(navigator.userAgent)||/Mac/.test(navigator.userAgent)&&navigator.maxTouchPoints>1,PC=!PHONE;
const fmt=n=>String(Math.round(n)).replace(/\B(?=(\d{3})+$)/g,' ');
