# Play Rush bot (Cloudflare Worker)

Bot `/start` ga rasm + tugmalar bilan javob beradi, 6 tilda (EN/RU/ES/PT/DE/FR) tavsif va buyruqlarni o'zi o'rnatadi.

## O'rnatish (bepul, ~10 daqiqa)
1. https://dash.cloudflare.com — bepul ro'yxatdan o'ting.
2. **Workers & Pages → Create → Create Worker** → nomi `playrush-bot` → **Deploy**.
3. **Edit code** → bor kodni o'chirib, `bot/worker.js` ni to'liq joylang → **Deploy**.
4. **Settings → Variables and Secrets → Add**:
   - `BOT_TOKEN` — turi **Secret**, qiymati @BotFather bergan token (hech kimga yubormang).
   - `ADMIN_ID` — (ixtiyoriy) o'zingizning Telegram ID raqamingiz → `/stats` ishlaydi.
   - `CHANNEL` — (ixtiyoriy) kanal username, masalan `PlayRushNews`.
5. (Ixtiyoriy, statistika uchun) **Storage & Databases → KV → Create** `playrush-stats` →
   Worker **Settings → Bindings → Add → KV namespace**, nomi `STATS`.
6. Brauzerda bir marta oching: `https://playrush-bot.<sizning-subdomen>.workers.dev/setup` — hammasi ✅ bo'lishi kerak.
7. Botga `/start` yozing.

## Reklama havolalari
`https://t.me/PlayRushGames_bot?start=<teg>` — masalan `?start=tiktok_us`, `?start=chan_gamesde`.
`/stats` (faqat ADMIN_ID uchun) har bir teg bo'yicha nechta yangi foydalanuvchi kelganini ko'rsatadi.
Do'st havolasi: `?start=ref_<id>` — yangi o'yinchi o'yinda +200 tanga oladi.

## Yangi o'yin chiqqanda bot hamma foydalanuvchilarga xabar yuboradi
1. KV `STATS` ulangan bo'lishi kerak (yuqoridagi 5-band) — bot foydalanuvchilar ro'yxatini shu yerda saqlaydi.
2. Cloudflare → Worker → **Settings → Variables and Secrets**: `ANNOUNCE_KEY` — turi **Secret**, o'zingiz o'ylab topgan uzun tasodifiy so'z (30+ belgi).
3. Yangi `worker.js` ni joylab **Deploy**.
4. GitHub → repo **Settings → Secrets and variables → Actions → New repository secret**:
   - `ANNOUNCE_URL` = `https://playrush-bot.<subdomen>.workers.dev`
   - `ANNOUNCE_KEY` = 2-banddagi bilan **bir xil** so'z.

Shundan keyin `announce/` papkasiga yangi fayl tushsa, bot har bir foydalanuvchiga rasm + "▶️ PLAY NOW" tugmali xabar yuboradi
(har o'yin bir marta; botni bloklaganlarga yuborilmaydi).

## Support (#support / #idea)
Botga `#support` yoki `#idea` deb yozilgan xabar `ADMIN_ID` ga keladi. Unga **reply** qilsangiz, javob o'sha odamga boradi.

## Kanal (keyinroq, ixtiyoriy)
`CHANNEL` qo'shilsa: yangi o'yin postlari kanalga ham chiqadi, izohlardagi `#support` ham ishlaydi (botni kanal va izoh guruhiga admin qiling),
`/post_support` kanalga "Support & ideas" postini chiqarib pin qiladi.
