const TAU=Math.PI*2,PI=Math.PI,P_=window.PR||{get:(k,d)=>d,set(){},add(){},spend(){return false},coins:0,track(){},toast(){},hap(){},notify(){}},TG=(window.Telegram&&Telegram.WebApp)||null;
const QS=new URLSearchParams(location.search),DEBUG=QS.has('debug'),$=id=>document.getElementById(id);
const save=P_.get('fsh',null)||{};
// st = stars of the 50 levels, fl = losses in a row, hero / own = looks, wp = weapon, wl = levels of the 3 weapons, up = body upgrades, ld = two special arrows
for(const[k,v]of Object.entries({snd:1,nm:0,gq:0,lang:-1,hero:'band',own:{band:1},wp:'bow',ow:{bow:1},wl:{bow:1,spear:1,axe:1},up:[0,0,0,0],ld:[0,1],st:[],fl:{},day:'',dsc:0,dbest:0,games:0,kills:0,heads:0,far:0,hn:{},shk:1,bld:1,size:2,land:0,qs:1,qw:0,new1:1,v:1}))if(save[k]==null)save[k]=v;
const sv=()=>P_.set('fsh',save),rnd=Math.random,clamp=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t,ease=t=>t*t*(3-2*t),sst=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)},hyp=Math.hypot,damp=(a,b,k,dt)=>a+(b-a)*(1-Math.exp(-k*dt)),sgn=Math.sign,abs=Math.abs;
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';'),pick=a=>a[rnd()*a.length|0],cls=(e,c,on)=>{if(e.classList.contains(c)!==!!on)e.classList.toggle(c,!!on)};
function rng(s){s=(s|0)||7;s=Math.abs(s)%2147483646+1;return()=>{s=(s*16807)%2147483647;return(s&0xfffffff)/0x10000000}}
const touchy=matchMedia('(pointer:coarse)').matches||'ontouchstart'in window,PHONE=/Mobi|Android|iPhone|iPad/i.test(navigator.userAgent)||/Mac/.test(navigator.userAgent)&&navigator.maxTouchPoints>1,PC=!PHONE;
const fmt=n=>String(Math.round(n)).replace(/\B(?=(\d{3})+$)/g,' ');
