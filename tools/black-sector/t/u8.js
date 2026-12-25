const c=await p.context().newCDPSession(p);const T={};const send=t=>c.send('Input.dispatchTouchEvent',{type:t,touchPoints:Object.entries(T).map(([id,q])=>({x:q[0],y:q[1],id:+id}))}).then(()=>p.waitForTimeout(90));
const dn=async(id,x,y)=>{T[id]=[x,y];await send('touchStart')},mv=async(id,x,y)=>{T[id]=[x,y];await send('touchMove')},up=async id=>{delete T[id];await send('touchEnd')};
await p.evaluate(async()=>{DBG.save.lv=0;DBG_MAN=1;await DBG.play();DBG.run(.6)});await p.waitForTimeout(1300);const J=await p.evaluate(()=>[DBG.JL.x,DBG.JL.y,DBG.JR.x,DBG.JR.y]);
const f=()=>p.evaluate(()=>JSON.stringify([DBG.S.dr.filter(d=>d.i==0).map(d=>({x:d.x,y:d.y,on:d.on,vx:d.vx,st:d.st})),DBG.S.p[0].in,DBG.S.p[0].x,DBG.S.p[0].y]));
console.log(await f());await dn(1,J[0],J[1]);await mv(1,J[0]+50,J[1]-6);for(let i=0;i<3;i++){await p.evaluate(()=>DBG.run(.5));console.log(await f())}await shot('_dr');
console.log(await p.evaluate(([x,y])=>{const e=document.elementFromPoint(x,y);return JSON.stringify([e.outerHTML.slice(0,160),e.parentElement.id,e.parentElement.parentElement.id,DBG.ev('[JL.id,JL.dx,IN.mx,inPlay(),mode,paused,tall()]')])},J));
