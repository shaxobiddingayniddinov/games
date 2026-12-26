globalThis.SNAPLOG=(p,h,H,dx,dy,e,S)=>console.log('SNAP',p.i,'t',S.t.toFixed(1),S.ph,'e',e.toFixed(3),'d',dx.toFixed(2),dy.toFixed(2),'len',H.length,'act',p.act&&p.act.k,'w',JSON.stringify(H.slice(0,4).map(q=>q.w.map(v=>+v.toFixed(2)))),JSON.stringify(H.slice(-3).map(q=>q.w.map(v=>+v.toFixed(2)))));
require('./net.js');
