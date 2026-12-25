const lg=process.env.LANG_||'en';await p.waitForTimeout(300);await p.evaluate(()=>{DBG_MAN=1;DBG.save.xp=4200;DBG.toMenu();for(let i=0;i<8;i++)DBG.tick(.05)});await p.waitForTimeout(400);await shot('_menu');
await p.evaluate(()=>{DBG.settings();DBG.tick(.03)});await p.waitForTimeout(300);await shot('_set');
await p.evaluate(async()=>{DBG.save.lv=0;await DBG.play();DBG.run(24);DBG.pause();DBG.tick(.03)});await p.waitForTimeout(400);await shot('_pause');
await p.evaluate(()=>{DBG.resume();const S=DBG.S,q=S.p[0];let n=0;S.p.slice(5).forEach(f=>f.hp=100);while(q.al&&n++<100){q.hp=Math.min(q.hp,4);q.ar=0;q.in.mx=0;const f=S.p.filter(z=>z.sd!==q.sd&&z.al)[0];if(n>3&&f&&Math.hypot(f.x-q.x,f.y-q.y)>6){f.x=q.x+4;f.y=q.y;f.a=Math.PI}DBG.run(.3)}DBG.run(.7)});await p.waitForTimeout(400);await shot('_dead');
await p.evaluate(()=>{DBG.run(3.4)});await p.waitForTimeout(300);await shot('_spec');
await p.evaluate(()=>{const S=DBG.S;let n=0;while(S.ph==='act'&&n++<60)DBG.run(2);DBG.run(1.3)});await p.waitForTimeout(400);await shot('_end');
await p.evaluate(()=>{const S=DBG.S;let n=0;while(DBG.mode==='play'&&n++<260){DBG.run(4)}for(let i=0;i<30;i++)DBG.tick(.05)});await p.waitForTimeout(700);await shot('_over');console.log(JSON.stringify([...(await p.evaluate(()=>[...DBG.MISS]))]),await p.evaluate(()=>DBG.mode));
