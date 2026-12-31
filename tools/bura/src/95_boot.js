// ================= START =================
cool_();QUAL=DEBUG?+(QS.get('q')||1):save.gq===1?0:save.gq===2?3:1;layout();
const ldb=k=>{$('ldb').style.transform=`translateX(${(k-1)*100}%)`};
requestAnimationFrame(()=>Promise.all([document.fonts.load('900 40px BC','BURA'),document.fonts.load('900 40px BC','БУРА')]).catch(()=>{}).then(()=>{ldb(.3);return loadImgs().then(()=>new Promise(r=>buildSheet(r)))}).then(()=>{ldb(.8);menuScene();for(let i=0;i<10;i++)step(.04);renderFrame();ldb(1);mainMenu();$('load').className='off';setTimeout(()=>$('load').remove(),700);requestAnimationFrame(frame);net.boot();window.READY=1}));
const drw=()=>{if(!window.NOF)renderFrame()};
if(DEBUG)window.DBG={cardPic,Person,cardAt,cardsDraw,newCard:a=>new Card(a,CELLN),TP:()=>TP,scr,HAND,G,E,FX,M,U,RD,CAM,SUN,CB,net,save,TR,L,step,renderFrame,onEmo,EV,hud,doAct,playSel,tapCard,myTurn,setQ:setQ_,startRoad,startQuick,startDaily,startLocal,roadPage,quickPage,dailyPage,shopPage,howPage,setPage,pauseOn,toMenu,mainMenu,resPanel,HERO,get C(){return CARDS},SEATS,RING,DECK,ROAD,layoutTable,Q:()=>QUAL,
 tab(t,s){TB_=t;SEL=s==null?null:s;if(s)SHOP[t].pv(s);shopPage()},
 // fast forward n seconds; auto = the bot brain plays my hand too
 run(s,dt){dt=dt||.033;for(let t=0;t<s;t+=dt){rt+=dt;step(dt)}drw()},auto(v,l){G.T.P[0].bot=v?1:0;G.T.P[0].lv=l==null?1:l},ev(k,o){push([Object.assign({k},o)],E.view(G.T,0))},
 test(n,m,x,lv){startLocal(Object.assign({place:QS.get('p')||'train',title:'TEST',o:Object.assign({mode:m||'bura',turn:25},x),seats:Array.from({length:n},(_,i)=>({id:i,name:i?HERO[HKEY[(i*5+2)%HKEY.length]].n:'Me',hero:i?HKEY[(i*5+2)%HKEY.length]:save.hero,back:i?BKN[i%BKN.length]:'red',bot:i?1:0,lv:lv==null?1:lv}))}))},
 // the brain of a bot chooses for me, but through the same doors as a finger
 pick(){const T=G.T;if(G.ask)return{t:'call',y:1};const m=E.botMove(T,0);if(m.t==='play')G.sel=m.c.map(a=>G.my.find(c=>c.a===a));hud();return m},go(m){m=m||DBG.pick();if(m.t==='play')return playSel();G.sure=1;const b=U.acts.querySelector(m.t==='open'?'[data-a=open]':G.ask?'[data-a=yes]':'[data-a=combo]');if(b){b.click();return true}return doAct(m)},
 // wait until it is my move (or the deal is over), n seconds at most
 mine(n){for(let t=0;t<(n||40);t+=.05){rt+=.05;step(.05);if(G.ld)continue;if(myTurn()&&!G.Q.length&&G.hold<=0||G.over||G.ask)break}drw();return G.over?'over':G.ask||'me'}};

})();</script></body></html>