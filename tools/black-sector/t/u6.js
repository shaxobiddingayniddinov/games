// real fingers: two at the same time through CDP
const c=await p.context().newCDPSession(p);const T={};const send=t=>c.send('Input.dispatchTouchEvent',{type:t,touchPoints:Object.entries(T).map(([id,q])=>({x:q[0],y:q[1],id:+id}))}).then(()=>p.waitForTimeout(90));
const dn=async(id,x,y)=>{T[id]=[x,y];await send('touchStart')},mv=async(id,x,y)=>{T[id]=[x,y];await send('touchMove')},up=async id=>{delete T[id];await send('touchEnd')};
await p.evaluate(async()=>{DBG.save.lv=0;DBG_MAN=1;await DBG.play();DBG.run(.6)});await p.waitForTimeout(1300);
const G=await p.evaluate(()=>({JL:DBG.JL,JR:DBG.JR,b:['bRl','bCr','bNd','bGd','bAc','bPz','gn'].map(i=>{const r=document.getElementById(i).getBoundingClientRect();return[i,Math.round(r.x+r.width/2),Math.round(r.y+r.height/2)]})}));console.log(JSON.stringify(G.b));
const st=()=>p.evaluate(()=>{const S=DBG.S,q=S.p[0],d=S.dr.find(d=>d.i===0);return{t:+S.t.toFixed(1),x:+q.x.toFixed(2),y:+q.y.toFixed(2),a:+q.a.toFixed(2),c:q.c,w:q.w,rl:+q.rl.toFixed(2),mag:q.mag,nade:q.nade,dr:[+d.x.toFixed(1),+d.y.toFixed(1)],act:q.act&&q.act.k}});
const run=s=>p.evaluate(s=>DBG.run(s),s);
console.log('0',JSON.stringify(await st()));await dn(1,G.JL.x,G.JL.y);await mv(1,G.JL.x+50,G.JL.y-6);await run(2);console.log('drone moved',JSON.stringify(await st()));await up(1);await run(17.6);await shot('_a');
await dn(1,G.JL.x,G.JL.y);await mv(1,G.JL.x+55,G.JL.y);await run(1);console.log('walk',JSON.stringify(await st()));await dn(2,G.JR.x,G.JR.y);await mv(2,G.JR.x+30,G.JR.y);await run(.3);console.log('aim',JSON.stringify(await st()));await shot('_aim');await mv(2,G.JR.x+60,G.JR.y+10);await run(.5);console.log('fire',JSON.stringify(await st()));await shot('_fire');await up(2);await up(1);
const B=Object.fromEntries(G.b.map(b=>[b[0],[b[1],b[2]]]));const tap=async n=>{await dn(3,...B[n]);await run(.1);await up(3);await run(.25)};
await tap('bRl');console.log('reload',JSON.stringify(await st()));await tap('bCr');console.log('crouch',JSON.stringify(await st()));await run(2.5);await tap('gn');console.log('swap',JSON.stringify(await st()));await tap('bCr');
await dn(4,...B.bNd);await mv(4,B.bNd[0]-40,B.bNd[1]+10);await run(.3);await shot('_nade');await up(4);await run(.4);console.log('nade',JSON.stringify(await st()));await tap('bGd');await run(1.2);console.log('gadget',JSON.stringify(await st()));await shot('_gad');await tap('bPz');
