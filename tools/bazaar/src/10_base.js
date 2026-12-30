const TAU=Math.PI*2,PI=Math.PI,P=window.PR||{get:(k,d)=>d,set(){},add(){},spend(){return false},coins:0,track(){},toast(){},hap(){},notify(){}},TG=(window.Telegram&&Telegram.WebApp)||null;
const QS=new URLSearchParams(location.search),DEBUG=QS.has('debug'),$=id=>document.getElementById(id);
const save=P.get('bz',null)||{};
for(const[k,v]of Object.entries({snd:1,nm:0,gq:0,lang:-1,me:'timur',hn:{},st:null,kmh:1}))if(save[k]==null)save[k]=v;
const sv=()=>P.set('bz',save),rnd=Math.random,clamp=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t,ease=t=>t*t*(3-2*t),sst=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)},hyp=Math.hypot,wrap=a=>{a=(a+PI)%TAU;if(a<0)a+=TAU;return a-PI},damp=(a,b,k,dt)=>a+(b-a)*(1-Math.exp(-k*dt)),sgn=Math.sign,abs=Math.abs;
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';'),pick=a=>a[rnd()*a.length|0];
function rng(s){s=(s|0)||7;s=Math.abs(s)%2147483646+1;return()=>{s=(s*16807)%2147483647;return(s&0xfffffff)/0x10000000}}
// value noise, -1..1
const NP=(()=>{const r=rng(911),p=new Float32Array(65536);for(let i=0;i<65536;i++)p[i]=r()*2-1;return p})();
function noise(x,y){const xi=Math.floor(x),yi=Math.floor(y),u=ease(x-xi),v=ease(y-yi),g=(a,b)=>NP[((a&255)|((b&255)<<8))];return lerp(lerp(g(xi,yi),g(xi+1,yi),u),lerp(g(xi,yi+1),g(xi+1,yi+1),u),v)}
const fbm=(x,y,o)=>{let s=0,a=.5,f=1;for(let i=0;i<(o||4);i++){s+=noise(x*f+i*17.3,y*f-i*9.1)*a;a*=.5;f*=2.03}return s};


const pick2=(a,r)=>a[r()*a.length|0];
function crv(a){const n=a.length;if(n<2){const c=a[0][1];return()=>c}const d=[],m=[];for(let i=0;i<n-1;i++)d.push((a[i+1][1]-a[i][1])/(a[i+1][0]-a[i][0]));m[0]=d[0];m[n-1]=d[n-2];for(let i=1;i<n-1;i++)m[i]=d[i-1]*d[i]<=0?0:2*d[i-1]*d[i]/(d[i-1]+d[i]);
 return x=>{if(x<=a[0][0])return a[0][1];if(x>=a[n-1][0])return a[n-1][1];let i=0;while(x>a[i+1][0])i++;const h=a[i+1][0]-a[i][0],t=(x-a[i][0])/h,t2=t*t,t3=t2*t;return(2*t3-3*t2+1)*a[i][1]+(t3-2*t2+t)*h*m[i]+(3*t2-2*t3)*a[i+1][1]+(t3-t2)*h*m[i+1]}}
