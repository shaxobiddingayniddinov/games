# lv.sh name WxH level "extra js" : a level played by a stand-in, pictures every 2 s
NB=1 bash $(dirname $0)/../q.sh "$1" "$2" "&menu" "$(cat <<J
const G=DBG.GM;DBG.save.st=Array(50).fill(2);DBG.save.ld=[${SP:-0,2}];await G.start({k:'${K:-lv}',n:$3});DBG.auto(${SK:-3});DBG.run(3.6);await shot('0');$4
for(let i=1;i<8;i++){DBG.run(${DT:-1.7});await shot(''+i)}return [DBG.mode,DBG.info()]
J
)"
