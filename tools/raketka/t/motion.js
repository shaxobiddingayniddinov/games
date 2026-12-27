// made-up swings of a hand -> what the reader makes of them
const fs=require('fs'),vm=require('vm');const X=vm.createContext({console,Math});vm.runInContext("const clamp=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t;"+fs.readFileSync(__dirname+'/../src/28_motion.js','utf8')+';Object.assign(globalThis,{Motion,qMul,qRot,SWG})',X);
const {qMul,Motion}=X,ax=(x,y,z,a)=>[x*Math.sin(a/2),y*Math.sin(a/2),z*Math.sin(a/2),Math.cos(a/2)],inv=q=>[-q[0],-q[1],-q[2],q[3]];
// game frame -> earth, with the room turned by R
const toEarth=(q,R)=>qMul(inv([-Math.SQRT1_2,0,0,Math.SQRT1_2]),qMul(ax(0,1,0,-R),q));
// a racket held like a handshake: head ahead (-z), face (phone +z) to the left for the right hand
const base=qMul(ax(1,0,0,-Math.PI/2),ax(0,1,0,-Math.PI/2));
const sst=t=>t<=0?0:t>=1?1:t*t*(3-2*t);
// kind: yaw angle of the racket over time (forehand: from the right back to the left), pitch, speed
function run(name,o){const m=new Motion(o.k||'tn');const R=o.R==null?1.1:o.R;let got=null;m.onSwing=w=>{got=w};const T0=1000,f=t=>{let u=(t-400)/o.T;const e=sst(u);const yaw=o.y0+(o.y1-o.y0)*e,pit=o.p0+(o.p1-o.p0)*e;const back=sst(t/350);return qMul(ax(0,1,0,yaw*back),qMul(ax(1,0,0,pit*back),qMul(base,ax(0,1,0,(o.face||0)))))};
 m.feed({t:T0-20,q:toEarth(base,R),r:0,v:[0,0,0],b:0});m.straight();for(let t=0;t<1100;t+=16.7){m.feed({t:T0+t,q:toEarth(f(t),R).map(a=>Math.round(a*1000)/1000),r:0,v:[0,0,0],b:0})}
 const s=got&&got.sh;console.log(name.padEnd(26),got?`t+${(got.t0-T0-400).toFixed(0)} of ${o.T}  pk ${got.pk.toFixed(1)} pow ${s.pow.toFixed(2)} ax ${s.ax.toFixed(2)} top ${s.top.toFixed(2)} loft ${s.loft.toFixed(2)} dep ${s.dep.toFixed(2)} ${got.kd} ang ${got.ang.toFixed(2)} path ${got.path.toFixed(2)} open ${got.open.toFixed(2)}`:'NO SWING',m.side)}
const D=Math.PI/180;
run('forehand middle',{y0:-100*D,y1:70*D,p0:-5*D,p1:10*D,T:260});run('forehand fast',{y0:-110*D,y1:90*D,p0:-5*D,p1:10*D,T:170});run('forehand soft',{y0:-60*D,y1:20*D,p0:0,p1:5*D,T:420});run('forehand up (topspin)',{y0:-90*D,y1:60*D,p0:-45*D,p1:50*D,T:240});run('forehand down (slice)',{y0:-90*D,y1:50*D,p0:35*D,p1:-30*D,T:260});
run('backhand',{y0:100*D,y1:-70*D,p0:-5*D,p1:10*D,T:260});run('backhand topspin',{y0:100*D,y1:-60*D,p0:-45*D,p1:40*D,T:240});run('overhead smash',{k:'bd',y0:-10*D,y1:0,p0:150*D,p1:-10*D,T:230});run('overhead slow',{k:'bd',y0:-10*D,y1:0,p0:110*D,p1:20*D,T:450});run('underhand lift',{k:'bd',y0:-20*D,y1:0,p0:-110*D,p1:40*D,T:260});run('fh aimed left',{y0:-75*D,y1:100*D,p0:-5*D,p1:10*D,T:260});run('fh aimed right',{y0:-125*D,y1:40*D,p0:-5*D,p1:10*D,T:260});run('back to the middle after fh',{y0:60*D,y1:0,p0:0,p1:0,T:500});run('backswing',{y0:0,y1:-100*D,p0:0,p1:0,T:400});run('just waving slowly',{y0:-30*D,y1:30*D,p0:0,p1:0,T:900});run('tt drive',{k:'tt',y0:-60*D,y1:40*D,p0:-10*D,p1:25*D,T:200});run('tt push',{k:'tt',y0:-25*D,y1:20*D,p0:15*D,p1:-10*D,T:250});
