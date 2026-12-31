# pages.sh name WxH [lang] : every page, with some progress in the save
NB=1 bash $(dirname $0)/../q.sh "$1" "$2" "&menu" "$(cat <<J
const U=DBG.UI,s=DBG.save;s.lang=${3:-0};s.st=[3,2,3,1,3,2,3,3,1,2,3,2,1];s.fl={13:2};s.wl.bow=4;s.up=[2,1,0,0];s.own.hood=1;DBG.lang(${3:-0});await DBG.GM.menu();DBG.run(.6);await shot('0');
let i=1;for(const [p,a] of [['trip'],['lev',13],['lev',19],['qb'],['day'],['set'],['net']]){U.show(p,a);DBG.run(.1);await shot(''+i++)}
for(const t of ['wp','sp','up','he']){U.tab=t;U.show('arm');DBG.run(.7);await shot(''+i++)}
const N=DBG.NET;N.code='KX4TQ';N.you=1;N.hostId=1;N.seats=[{pid:1,name:'Alexander',team:0},{pid:2,name:'Madina',team:1},{pid:3,name:'Bek',team:1}];U.show('lobby');await shot(''+i++);
DBG.GM.o={k:'lv',n:13};U.show('over',{k:'lv',win:1,s:{sh:5,hd:2,hit:3,kl:1},st:2,cn:94,nw:3,nl:null});await shot(''+i++);U.show('over',{k:'lv',win:0,s:{sh:5,hd:0},cn:9});await shot(''+i++);DBG.W.q.g='duel';U.show('pause');await shot(''+i++);
/* what does not fit */const bad=[];for(const e of document.querySelectorAll('#ui button,#ui h1,#ui h2')){const r=e.getBoundingClientRect();if(r.width&&(r.left<-1||r.right>innerWidth+1))bad.push(e.textContent.slice(0,20))}return [bad,Object.keys(DBG.MISS)]
J
)"
