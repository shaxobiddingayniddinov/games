(async()=>{const D=DBG;D.HOLD;const log=[];window.DBG_MAN=1;
D.run(.6);await shot('1');
const S=D.ST;{const p=D.WD.lot[0].v.root.position;D.ME.x=p.x-1.9;D.ME.z=p.z+1.2}D.run(.5);log.push(D.mode+' '+D.WD.lot.length+' '+D.ME.x+' '+D.ME.z);log.push(D.CX&&D.CX.t);D.act();D.run(1.2);await shot('2');
const A=D.ACT;A.find('fil');A.start();D.run(3);await shot('3');D.run(3);log.push('found '+A.f);
D.startDeal(A.q,A.f);D.run(1.2);await shot('4');
let k=0;const dl=D.ACT;dl.arg('fil');for(let i=0;i<4;i++){D.run(4,1/60,()=>Math.abs(dl.D.x-dl.D.zc)<.04&&dl.lk<=0);dl.tap()}D.run(.25);await shot('5');log.push(JSON.stringify([dl.D.p,dl.D.lim,dl.D.pat]));dl.end(1);D.run(.6);await shot('6');
return log.join('\n')+' '+JSON.stringify(D.info())+[...D.MISS].length})()
