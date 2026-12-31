(async()=>{DBG_MAN=1;const D=DBG,G=D.GM,o=[],w=ms=>new Promise(r=>setTimeout(r,ms));
const play=async(max)=>{let t=0;while(D.mode==='play'&&t<max){D.run(.5,1/60);t+=.5;await w(0)}for(let i=0;i<40&&D.mode==='play';i++){D.run(.2);await w(12)}return D.mode};
window.NOR=1;
for(const n of (window.LVS||[0,5,12])){await G.start({k:'lv',n});D.auto(.9);G.W.o.god=1;const m=await play(150);o.push(['lv'+n,m,D.UI.pg,D.save.st[n],G.W.fin,G.W.dn])}
await shot('a');await G.start({k:'race'});const T=[];D.run(4.2);D.auto(.6);await play(170);o.push(['race',D.mode,D.UI.pg,G.riv.map(r=>[r.n,Math.round(r.p.x),!!r.fin].join())]);await shot('b');
await G.start({k:'day'});D.auto(.5);await play(150);o.push(['day',D.mode,D.UI.pg,D.save.dsc]);await shot('c');
await G.menu();o.push([D.mode,D.UI.pg,PR.coins]);await shot('d');return JSON.stringify(o)+Object.keys(D.MISS)})()
