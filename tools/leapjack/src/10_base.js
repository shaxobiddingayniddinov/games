const TAU=Math.PI*2,PI=Math.PI,P_=window.PR||{get:(k,d)=>d,set(){},add(){},spend(){return false},coins:0,track(){},toast(){},hap(){},notify(){}},TG=(window.Telegram&&Telegram.WebApp)||null;
const QS=new URLSearchParams(location.search),DEBUG=QS.has('debug'),$=id=>document.getElementById(id);
const save=P_.get('lj',null)||{};
// st = stars of the 36 levels (bits: 1 through, 2 all three crystals, 4 fast), gm = crystals found (bits), tm = best times, up = upgrades, pw = power bought for the next start, bk = level to go on with
for(const[k,v]of Object.entries({snd:1,nm:0,gq:0,lang:-1,hero:'jack',own:{jack:1},st:[],gm:[],tm:[],up:[0,0,0],pw:'',fl:{},day:'',dbest:0,dsc:0,games:0,kills:0,coins:0,hn:{},shk:1,land:0,bsz:1,wr:0,v:1}))if(save[k]==null)save[k]=v;
const sv=()=>P_.set('lj',save),rnd=Math.random,clamp=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t,ease=t=>t*t*(3-2*t),sst=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)},hyp=Math.hypot,damp=(a,b,k,dt)=>a+(b-a)*(1-Math.exp(-k*dt)),sgn=Math.sign,abs=Math.abs;
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';'),pick=a=>a[rnd()*a.length|0],cls=(e,c,on)=>{if(e.classList.contains(c)!==!!on)e.classList.toggle(c,!!on)};
function rng(s){s=(s|0)||7;s=Math.abs(s)%2147483646+1;return()=>{s=(s*16807)%2147483647;return(s&0xfffffff)/0x10000000}}
const touchy=matchMedia('(pointer:coarse)').matches||'ontouchstart'in window,PHONE=/Mobi|Android|iPhone|iPad/i.test(navigator.userAgent)||/Mac/.test(navigator.userAgent)&&navigator.maxTouchPoints>1,PC=!PHONE;
const fmt=n=>String(Math.round(n)).replace(/\B(?=(\d{3})+$)/g,' ');
