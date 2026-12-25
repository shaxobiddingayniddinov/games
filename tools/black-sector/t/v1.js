// the new sticks with real fingers: small push aims, over the ring shoots; then the button way
const c=await p.context().newCDPSession(p);const T={};const send=t=>c.send('Input.dispatchTouchEvent',{type:t,touchPoints:Object.entries(T).map(([id,q])=>({x:q[0],y:q[1],id:+id}))}).then(()=>p.waitForTimeout(60));
const dn=async(id,x,y)=>{T[id]=[x,y];await send('touchStart')},mv=async(id,x,y)=>{T[id]=[x,y];await send('touchMove')},up=async id=>{delete T[id];await send('touchEnd')};
const B1=process.env.SHT==='1';await p.evaluate(async b=>{DBG.save.lv=0;DBG.save.sht=b?1:0;DBG.save.side=1;DBG_MAN=1;await DBG.play();DBG.run(.6)},B1);await p.waitForTimeout(900);
const G=await p.evaluate(()=>({JL:DBG.JL,JR:DBG.JR,b:['bRl','bCr','bNd','bGd','bAc','bFr','bF2'].map(i=>{const r=document.getElementById(i).getBoundingClientRect();return[i,Math.round(r.x+r.width/2),Math.round(r.y+r.height/2),r.width]})}));console.log(JSON.stringify(G));
const st=n=>p.evaluate(()=>{const S=DBG.S,q=S.p[0];return JSON.stringify({ph:S.ph,v:+q.spd.toFixed(2),a:+q.a.toFixed(2),aim:q.in.aim,fire:DBG.IN.fire,mag:q.mag[0]})}).then(s=>console.log(n,s));
const run=s=>p.evaluate(s=>DBG.run(s,1/60),s);await run(2);await st('still');
for(const k of[.2,.35,.5,.7,.95]){await dn(1,G.JL.x,G.JL.y);await mv(1,G.JL.x+G.JL.r*k,G.JL.y);await run(.7);await st('walk '+k);await up(1);await run(.3)}
const R=G.JR.r;if(!B1){await dn(2,G.JR.x,G.JR.y);for(const k of[.4,.8,.98,1.1,.95,.8]){await mv(2,G.JR.x-R*k*.7,G.JR.y-R*k*.7);await run(.35);await st('right '+k);if(k===.8||k===1.1)await shot('_'+k)}await up(2)}
else{await dn(2,G.JR.x,G.JR.y);await mv(2,G.JR.x-R*1.1,G.JR.y);await run(.35);await st('right 1.1');await up(2);await run(.3);await st('held');const f=G.b.find(b=>b[0]==='bFr');await dn(3,f[1],f[2]);await run(.3);await st('button');await shot('_b');await mv(3,f[1]+5,f[2]-30);await run(.4);await st('button up');await up(3);await run(.2);await st('off');const g=G.b.find(b=>b[0]==='bF2');await dn(4,g[1],g[2]);await run(.3);await st('left button');await up(4)}
await run(1);await st('end');
