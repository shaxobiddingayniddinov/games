await p.waitForTimeout(300);await p.evaluate(()=>{DBG_MAN=1;DBG.save.side=1;DBG.toMenu();for(let i=0;i<8;i++)DBG.tick(.05)});await p.waitForTimeout(1200);await shot('_menu');
await p.evaluate(async()=>{DBG.save.lv=0;await DBG.play();DBG.run(1.2)});await p.waitForTimeout(400);await shot('_def');await p.evaluate(()=>{DBG.run(22);const S=DBG.S,q=S.p[0];q.hp=0.5;q.ar=0;let n=0;while(q.al&&n++<100)DBG.run(.3,1/30,()=>{q.hp=Math.min(q.hp,2)});DBG.run(.6)});await p.waitForTimeout(400);await shot('_dead');
await p.evaluate(()=>{const S=DBG.S;let n=0;while(S.ph==='act'&&n++<60)DBG.run(1);DBG.run(1.8)});await p.waitForTimeout(500);await shot('_end');
console.log(JSON.stringify(await p.evaluate(()=>{const S=DBG.S;S.sc=[4,4];return [DBG.MISS.size,DBG.MISS,S.rd,S.sc,S.tm]})));
