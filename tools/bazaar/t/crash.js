// my car on the pavement, through bins, boxes, a hydrant, into a parked car; slides
(async()=>{const D=DBG,Q=new URLSearchParams(location.search),o=[];window.DBG_MAN=1;await D.play();const s=D.ST;s.gd=9;s.G.c0=1;s.h=11;D.sky(11);const c=D.mkCar(+(Q.get('m')||12),77,.1,{dirt:0,ru:[],dn:[],fil:[],col:'#c31f1a',id:501});s.cars.push(c);c.slot=0;await D.WD.models([c.m]);const v=D.WD.car(c);
const go=(x,z,a)=>{if(D.ME.car){D.ME.car.x=x;D.ME.car.z=z;D.ME.car.a=a;D.ME.car.s=0;D.ME.car.lat=0}else{v.put(x,z,a);v.hide=0;D.sit(c,1)}D.CM.y=a;D.CM.snap();D.PKC.snap()};
const pk=D.KNK.L.filter(p=>p.x>0&&p.x<9&&p.s===0&&p.z>10&&p.z<55).map(p=>p.k+'@'+p.x.toFixed(1)+','+p.z.toFixed(0));o.push(pk.join(' '));
D.IN.y=0;const step=(n,sh)=>{for(let i=0;i<n;i++)D.tick(1/60);if(sh){D.rf()}};
go(136.6,118,0);D.run(1);D.IN.y=1;let k=0;while(D.ME.car.z<146&&k++<400)step(1);o.push('in '+D.ME.car.s.toFixed(1));for(k=0;k<3;k++){step(16,1);await shot(''+k);o.push('v '+D.ME.car.s.toFixed(1)+' z '+D.ME.car.z.toFixed(1))}
D.IN.y=0;const N=D.KNK.L.filter(p=>p.k==='news'&&p.s===0&&p.x>0&&p.z>200)[0]||D.KNK.L.find(p=>p.k==='news');const H=D.KNK.L.filter(p=>p.k==='hyd'&&p.x>0)[1];
for(const[p,n]of[[N,'n'],[H,'h']]){const a=Math.PI/2;go(p.x-4.9,p.z,a);D.ME.car.s=9;D.IN.y=.4;k=0;while(p.s===0&&k++<200)step(1);step(14,1);await shot(n+'0');D.IN.y=-.6;step(45,1);await shot(n+'1');o.push(n+' v '+D.ME.car.s.toFixed(1)+' moving '+D.KNK.mv.size+' jets '+D.KNK.jets.length)}
// a parked car
D.IN.y=0;go(3,18,0);step(60);const pv=D.PKC.V.filter(v=>!v.hide&&Math.abs(v.root.position.x-4.28)<.4).sort((a,b)=>Math.abs(a.root.position.z-36)-Math.abs(b.root.position.z-36))[0];if(pv){const z0=pv.root.position.z;D.ME.car.x=3.6;D.ME.car.z=z0-14;D.ME.car.a=0;D.CM.y=0;D.CM.snap();D.ME.car.s=12;D.IN.y=.6;k=0;while(!(pv.al>0)&&k++<200)step(1);step(14,1);await shot('p');step(90);o.push('parked moved '+(pv.root.position.z-z0).toFixed(2)+' my v '+D.ME.car.s.toFixed(1)+' alarm '+(pv.al||0).toFixed(1))}
// a slide
go(140,120,0);D.IN.y=1;D.IN.x=0;step(260);o.push('v '+D.ME.car.s.toFixed(1));D.IN.x=1;D.IN.y=-.6;let mx=0;for(let i=0;i<50;i++){D.tick(1/60);mx=Math.max(mx,Math.abs(D.ME.car.lat))}D.rf();await shot('s');o.push('slip max '+mx.toFixed(1)+' v '+D.ME.car.s.toFixed(1)+' a '+D.ME.car.a.toFixed(2));D.IN.x=0;D.IN.y=0;step(90,1);await shot('t');o.push('lat after '+D.ME.car.lat.toFixed(2)+' v '+D.ME.car.s.toFixed(1));
D.IN.y=0;o.push('moving '+D.KNK.mv.size+' PED '+D.PED.N.length+' PKC '+D.PKC.V.map(v=>v.hide?0:1).join(''));return o.join('\n')})()
