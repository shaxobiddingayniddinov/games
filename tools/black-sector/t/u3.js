await p.evaluate(async()=>{DBG_MAN=1;await DBG.play();const S=DBG.S;BSIM.setHum(S,{i:0,off:1});DBG.run(19.5);DBG.S.p[0].hum=0;DBG.run(9,1/30)});
console.log(JSON.stringify(await p.evaluate(()=>{const S=DBG.S;const c=ev=>ev;return [S.p.map(q=>[q.i,q.hero,q.al,+q.hp.toFixed(0),DBG.VW.F[q.hero].ring.visible,+q.x.toFixed(1),+q.y.toFixed(1),+DBG.VW.op[q.i].toFixed(2)]),DBG.VW.cam,DBG.CM.X,DBG.CM.Y]})));
console.log(JSON.stringify(await p.evaluate(()=>{const S=DBG.S,M=S.G.M;return [Object.keys(M),(M.pr||M.props||M.furn||[]).filter(q=>Array.isArray(q)&&q[1]>38&&q[2]<22)]})).slice(0,3500));
