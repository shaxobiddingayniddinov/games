const[a,b]=P;await a.evaluate(()=>{DBG.save.un='Aziz';DBG.save.sht=1;DBG.friends()});await a.waitForTimeout(400);await shot(0,'_fr');
await a.evaluate(()=>DBG.netJoin('',1));await a.waitForFunction('DBG.RM.room');const code=await a.evaluate('DBG.RM.code');console.log('code',code);await a.waitForTimeout(700);await shot(0,'_lb1');
await b.evaluate(c=>{DBG.save.un='Malika';DBG.save.side=1;DBG.netJoin(c)},code);await b.waitForFunction('DBG.RM.room');await b.waitForTimeout(500);await b.click('[data-s="6"]');await b.waitForTimeout(700);await shot(1,'_lb2');await shot(0,'_lb3');
await a.click('#rA');await a.waitForFunction('DBG.mode==="play"');await a.waitForTimeout(1800);await shot(0,'_p0');await shot(1,'_p1');
for(let k=0;k<3;k++){await a.waitForTimeout(7000);console.log(await Promise.all(P.map(p=>p.evaluate(()=>({ph:DBG.S.ph,pt:DBG.S.pt.toFixed(1),n:DBG.NET.n,D:DBG.NET.D.toFixed(1),J:DBG.NET.J.toFixed(1),err:DBG.NET.err.toFixed(3),snap:DBG.NET.snap,Q:DBG.NET.Q.length,late:DBG.NET.late.toFixed(1),ping:DBG.RM.ping|0,fps:DBG.fps()[0]})))))}
await shot(0,'_a0');await shot(1,'_a1');
