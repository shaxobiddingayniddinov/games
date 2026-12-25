await p.evaluate(async()=>{DBG.save.lv=0;DBG_MAN=1;await DBG.play();DBG.run(21)});await p.waitForTimeout(900);
const go=async(x,y,n)=>{await p.evaluate(([x,y])=>{const q=DBG.S.p[0];DBG.S.p.forEach((f,i)=>{if(i){f.x=30+i;f.y=20}});q.x=x;q.y=y;q.hp=100;DBG.run(1.2,1/30,(S)=>{q.x=x;q.y=y;q.hp=100})},[x,y]);await shot(n)};
await go(2,3,'_1');await go(54,36,'_2');await go(28,38.5,'_3');await go(54.5,20,'_4');
