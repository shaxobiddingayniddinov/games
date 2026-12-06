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

## Kanal: yangi o'yin postlari + support (#support / #idea)
1. Telegram'da kanal oching (masalan `@PlayRushNews`). Kanal sozlamalari → **Discussion** → yangi guruh ulang (izohlar uchun).
2. `@PlayRushGames_bot` ni **kanalga ham, izoh guruhiga ham admin** qiling (post yozish + xabar o'qish/pin huquqi).
3. Cloudflare → Worker → **Settings → Variables and Secrets**:
   - `CHANNEL` = kanal username (masalan `PlayRushNews`);
   - `ADMIN_ID` = sizning Telegram ID (support xabarlari sizga keladi);
   - `ANNOUNCE_KEY` — turi **Secret**, o'zingiz o'ylab topgan uzun tasodifiy so'z (30+ belgi).
4. Yangi `worker.js` ni joylab **Deploy**, keyin bir marta `/setup` ni oching.
5. GitHub → repo **Settings → Secrets and variables → Actions → New repository secret**:
   - `ANNOUNCE_URL` = `https://playrush-bot.<subdomen>.workers.dev`
   - `ANNOUNCE_KEY` = 3-banddagi bilan **bir xil** so'z.
6. Botga `/post_support` yozing — kanalga "Support & ideas" posti chiqib, pin bo'ladi.

Shundan keyin `announce/` papkasiga yangi fayl tushsa, kanalga avtomatik rasm + "▶️ PLAY NOW" tugmali post chiqadi.
Support: odamlar izohlarda yoki botda `#support` / `#idea` deb yozadi → bot javob beradi va xabarni sizga yuboradi.
Sizga kelgan xabarga **reply** qilsangiz, javobingiz o'sha odamga bot orqali boradi.
