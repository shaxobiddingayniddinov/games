// node mk.js -> posts/*.json + check with the real worker code (nothing is sent: fetch is a stand-in)
const fs=require('fs');process.chdir(__dirname);
const P={
'ch-last-van':{slug:'last-van',emoji:'🚚',tags:['lastvan'],
 uz:{head:"LAST VAN: yukni yoqasanmi?",tagline:"Orqada bo'ron. Olov so'nyapti, furgon sekinlayapti. Bitta yo'l qoldi: sotmoqchi bo'lgan yukingni pechga tashlash.",features:["👥 1-4 do'st bitta eski bug' furgonida","🗺 6 o'lka, 30 yo'l: cho'l, qor, dengiz","🐐 Echki yukni yeydi, qarg'a o'g'irlaydi","❓ Sen birinchi nimani yoqasan? Izohga yoz!"],foot:"Bepul, Telegram ichida"},
 ru:{head:"LAST VAN: сожжёшь свой груз?",tagline:"Позади буря. Огонь гаснет, фургон еле ползёт. Остаётся одно: бросить в печь товар, который вёз на продажу.",features:["👥 1-4 друга в одном старом паровом фургоне","🗺 6 краёв, 30 дорог: пустыня, снег, море","🐐 Козы едят груз, вороны его воруют","❓ Что сожжёшь первым? Пиши в комментариях!"],foot:"Бесплатно, прямо в Telegram"}},
'ch-raketka':{slug:'raketka',emoji:'🏓',tags:['racketrush'],
 uz:{head:"RACKET RUSH: telefoning raketka bo'ladi",tagline:"O'yinni kompyuterda och, QR kodni telefoning bilan skaner qil va telefonni raketkadek silkit.",features:["🎾 Stol tennisi, tennis, badminton","📱 Kompyuter yo'qmi? Telefonda barmoq bilan urasan","👥 Do'sting bilan onlayn 1 ga 1","❓ Qaysi sportda kuchlisan? Izohga yoz!"],foot:"Bepul, Telegram ichida"},
 ru:{head:"RACKET RUSH: твой телефон — ракетка",tagline:"Открой игру на компьютере, отсканируй QR-код телефоном и маши им, как ракеткой.",features:["🎾 Настольный теннис, теннис, бадминтон","📱 Нет компьютера? Играй свайпами на телефоне","👥 Онлайн 1 на 1 с другом","❓ В каком спорте ты сильнее? Пиши!"],foot:"Бесплатно, прямо в Telegram"}},
'ch-black-sector':{slug:'black-sector',emoji:'🎯',tags:['blacksector'],
 uz:{head:"BLACK SECTOR: eshikmi yoki chiroq?",tagline:"Bank. 5 ga 5. Raqiblar ichkarida kutyapti. Jamoang sendan buyruq kutyapti.",features:["🚪 A: eshikni buzib kiramiz","💡 B: avval chiroqni o'chiramiz","👥 Do'stlar bilan onlayn yoki botlar bilan","❓ A yoki B? Izohga yoz!"],foot:"Bepul, Telegram ichida"},
 ru:{head:"BLACK SECTOR: дверь или свет?",tagline:"Банк. 5 на 5. Соперники ждут внутри. Команда ждёт твоего приказа.",features:["🚪 A: выбиваем дверь","💡 B: сначала гасим свет","👥 Онлайн с друзьями или с ботами","❓ A или B? Пиши в комментариях!"],foot:"Бесплатно, прямо в Telegram"}},
'ch-chain-crew':{slug:'chain-crew',emoji:'⛓',tags:['chaincrew'],
 uz:{head:"CHAIN CREW: bir zanjirda to'rt do'st",tagline:"Biri sakraydi, biri ushlab turadi, biri hammani pastga tortadi. Pastdan esa lava ko'tarilyapti.",features:["👥 2-4 kishi: do'stlar yoki botlar bilan","🌋 10 dunyo, 100 bosqich, har dunyo oxirida dev","🥧 Do'stingga tort ot, shlyapasini o'g'irla","❓ Zanjirga kimni bog'laysan? Do'stingni belgila!"],foot:"Bepul, Telegram ichida"},
 ru:{head:"CHAIN CREW: четверо на одной цепи",tagline:"Один прыгает, другой держит, третий тянет всех вниз. А снизу поднимается лава.",features:["👥 2-4 игрока: с друзьями или с ботами","🌋 10 миров, 100 уровней, в конце мира — гигант","🥧 Кинь в друга торт, стащи его шляпу","❓ Кого возьмёшь на цепь? Отметь друга!"],foot:"Бесплатно, прямо в Telegram"}}};
(async()=>{fs.copyFileSync('../../bot/worker.js','/tmp/w.mjs');const w=(await import('/tmp/w.mjs')).default;let all='';
for(const[f,o]of Object.entries(P)){const a={slug:o.slug,img:f,emoji:o.emoji,v:1,only:'channel',force:true,...o.uz,tags:o.tags,tr:{uz:o.uz,ru:o.ru}};fs.writeFileSync(`posts/${f}.json`,JSON.stringify(a,null,1)+'\n');
 for(const l of[o.uz,o.ru]){if(l.tagline.length>200||l.head.length>80||l.foot.length>90||l.features.some(x=>x.length>90))console.log('TOO LONG',f)}
 const calls=[];globalThis.fetch=async(u,i)=>{calls.push([String(u).split('/').pop(),JSON.parse(i.body)]);return new Response(JSON.stringify({ok:true,result:{message_id:5}}))};
 const env={BOT_TOKEN:'1:x',ANNOUNCE_KEY:'k',CHANNEL:'PlayRushGames',STATS:{get:async()=>null,put:async()=>{},list:async()=>{throw 'USERS!'}}};
 const r=await w.fetch(new Request('https://x/announce',{method:'POST',headers:{'x-announce-key':'k','content-type':'application/json'},body:JSON.stringify(a)}),env,{waitUntil(){}});
 const c=calls[0][1],t=c.caption.replace(/<[^>]+>/g,'');console.log(f,r.status,await r.text(),calls.length,c.chat_id,t.length,t.includes('🇷🇺'),c.photo,JSON.stringify(c.reply_markup));all+=`===== ${f}\n${t}\n\n`}
fs.writeFileSync('posts/preview.txt',all)})()
