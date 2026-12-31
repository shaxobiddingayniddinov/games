const TAU=Math.PI*2,PI=Math.PI,P=window.PR||{get:(k,d)=>d,set(){},add(){},spend(){return false},coins:0,track(){},toast(){},hap(){},notify(){}},TG=(window.Telegram&&Telegram.WebApp)||null;
const QS=new URLSearchParams(location.search),DEBUG=QS.has('debug'),$=id=>document.getElementById(id);
const save=P.get('zb',null)||{};
for(const[k,v]of Object.entries({snd:1,nm:0,gq:0,lang:-1,hero:'jasur',back:'ikat',tal:'',own:{},ob:{},ot:{},op:{},plc:'',xp:0,win:0,games:0,road:{},q:{},on:{},dd:'',srt:1,hn:{},seen:{},fl:{},wr:'cup',ow:{},thr:{},tok:null,str:0,bst:0,rgt:300}))if(save[k]==null)save[k]=v;
if(!save.v2){save.v2=1;save.op.mode='classic';delete save.op.stack;if(save.on.o)save.on.o={mode:'classic'};save.nm=0}
const sv=()=>P.set('zb',save),rnd=Math.random,clamp=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t,ease=t=>t*t*(3-2*t),eOut=t=>1-Math.pow(1-t,3),eIn=t=>t*t*t,eBack=t=>{const c=1.9;return 1+(c+1)*Math.pow(t-1,3)+c*Math.pow(t-1,2)},sst=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)},hyp=Math.hypot,wrap=a=>{a=(a+PI)%TAU;if(a<0)a+=TAU;return a-PI},damp=(a,b,k,dt)=>a+(b-a)*(1-Math.exp(-k*dt)),abs=Math.abs,sin=Math.sin,cos=Math.cos;
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';'),pick=a=>a[rnd()*a.length|0];
function rng(s){s=(s|0)||7;s=Math.abs(s)%2147483646+1;return()=>{s=(s*16807)%2147483647;return(s&0xfffffff)/0x10000000}}
