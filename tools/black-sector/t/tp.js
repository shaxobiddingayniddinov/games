await p.evaluate(async()=>{DBG.save.lv=0;DBG_MAN=1;await DBG.play();DBG.run(1)});await p.waitForTimeout(1200);
await p.evaluate(()=>{const S=DBG.S;DBG.ev(`BSIM.choose(VW.S,VW.me,VW.S.start?0:1)&&VW.S.p.forEach((p,i)=>{VW.pv[i]={x:p.x,y:p.y,a:p.a}})`);DBG.run(1.0)});await shot('_1');
console.log(JSON.stringify(await p.evaluate(()=>{const f=DBG.ev('fOf(0)'),v=new THREE.Vector3();const o=[];f.g.traverse(q=>{if(q.isBone&&/hip|pelv|root|spine/i.test(q.name)&&o.length<4){q.getWorldPosition(v);o.push([q.name,+v.x.toFixed(2),+v.z.toFixed(2)])}});return[DBG.S.p[0].x,DBG.S.p[0].y,o,f.g.position]})));
