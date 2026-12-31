// can every gong / apple be reached? all angles and powers, the flight is traced
for(const n of LV.map((q,i)=>i).filter(i=>LV[i].g==='gong')){const W=mkLevel(n,{wp:'bow',dm:1,sp:1.05,dr:1,hp:100,ld:[-1,-1],hid:'band',bk:1},0),p=W.P[0],c={};for(let i=0;i<60;i++)W.step();const G0=W.G.map(g=>[g.x0,g.y0]);
 for(const g of W.G){let k=0;for(let a=-.3;a<1.5;a+=.01)for(let pw=.3;pw<=1.001;pw+=.05){const r=W.trace(p,a,pw);if(r.h&&r.h.k==='gong'&&r.h.g===g)k++}c[g.id]=k}console.log(n+1,JSON.stringify(c),'moving',LV[n].go.map(g=>g[2]||0).join())}
