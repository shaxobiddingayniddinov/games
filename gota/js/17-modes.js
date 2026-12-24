'use strict';
// ===== mini modes: three hero arenas (hook clash, fire ring, soul duel) and two tower defences (trail, ring) =====
// A mode runs on its own small flat field: the MOBA map is hidden, its units removed, the ground height is 0.
// Online rooms always play the classic match; the modes are against bots on this phone.

Object.assign(STR, {
  h_mode: ['Rejim', 'Режим', 'Mode'],
  mo_dota: ['Warcrown 5×5', 'Warcrown 5×5', 'Warcrown 5×5'],
  mo_hook: ['Ilmoq urushi', 'Войны крюков', 'Hook Wars'],
  mo_fire: ['Olov arenasi', 'Огненная арена', 'Fire Ring'],
  mo_soul: ['Jon dueli', 'Дуэль душ', 'Soul Duel'],
  mo_maze: ["Minora yo'li", 'Тропа башен', 'Tower Trail'],
  mo_ring: ['Yashil halqa', 'Зелёное кольцо', 'Green Ring'],
  md_dota: ["Asosiy o'yin: uch yo'lak, minoralar, buyumlar, 5 ga 5.", 'Основная игра: три линии, башни, предметы, 5 на 5.', 'The main game: three lanes, towers, items, 5 against 5.'],
  md_hook: ["Ikki jamoani daryo ajratadi. Qahramonning o'z mahorati bitta: ilmoq. Har o'ldirish va har yangi daraja ochko beradi, ochko ilmoqning zarari, uzunligi, tezligi va kengligini oshiradi. Oltinga do'kondan buyum olinadi: etik, qon tishi, tikanli zanjir, tosh devor, porox bochka va boshqalar. Ikki ilmoq bir dushmanga tegsa, u o'ladi. 50 ta o'ldirishgacha, 5 ga 5.",
    'Команды разделены рекой. У героя один свой навык: крюк. Каждое убийство и каждый новый уровень дают очко, очки усиливают урон, длину, скорость и ширину крюка. За золото в лавке покупаются предметы: сапоги, клык крови, шипастая цепь, каменная стена, пороховая бочка и другие. Два крюка в одном враге убивают его. До 50 убийств, 5 на 5.',
    'A river splits the teams. The hero has one skill of his own: the hook. Every kill and every new level gives a point; points raise the hook\'s damage, length, speed and width. Gold buys items in the shop: boots, a leech fang, a barbed chain, a stone wall, a powder keg and more. Two hooks in one foe kill him. First to 50 kills, 5 against 5.'],
  md_fire: ["Olov sharlari bilan raqibni chetga itarib lavaga tushir. Maydon asta kichrayadi. Raundda tirik qolgan jamoa ochko oladi, 3 ochko g'alaba. 4 ga 4.",
    'Огненными шарами выталкивайте врагов в лаву. Площадка постепенно сжимается. Выжившая команда берёт раунд, 3 раунда для победы. 4 на 4.',
    'Knock enemies off into the lava with fireballs. The platform keeps shrinking. The team left standing takes the round, 3 rounds to win. 4 vs 4.'],
  md_soul: ["Hammada bir xil sehr: oldinga yaqin, o'rta va uzoq masofaga portlash. Askar va qahramonlardan jon yig'sang zarbang kuchayadi. 15 ta o'ldirishgacha, 3 ga 3.",
    'У всех одинаковые умения: взрыв впереди на ближней, средней и дальней дистанции. Души от солдат и героев усиливают удар. До 15 убийств, 3 на 3.',
    'Everyone has the same blasts: near, middle and far in front of you. Souls from soldiers and heroes make your hits stronger. First to 15 kills, 3 vs 3.'],
  md_maze: ["Dushmanlar ilon izi yo'ldan yuradi. Yo'l bo'yiga minoralar qur va kuchaytir. 30 to'lqinga dosh ber, 20 ta jon bor.",
    'Враги идут по извилистой тропе. Стройте и улучшайте башни вдоль неё. Выдержите 30 волн, у вас 20 жизней.',
    'Enemies walk a winding trail. Build and upgrade towers along it. Hold out for 30 waves with 20 lives.'],
  md_ring: ["Dushmanlar halqa bo'ylab to'xtovsiz aylanadi. Maydonda 60 tadan ko'p dushman yig'ilsa yutqazasan. 40 to'lqinga dosh ber.",
    'Враги без конца бегут по кольцу. Если на поле наберётся 60 врагов, вы проиграли. Выдержите 40 волн.',
    'Enemies run round the ring without end. If 60 of them gather on the field you lose. Hold out for 40 waves.'],
  // hook clash
  k_hook: ['Ilmoq', 'Крюк', 'Hook'],
  k_hook_d: ["Zanjirli ilmoq otadi. Dushmanni urib o'zingga tortadi, do'stni esa zararsiz qaytarib oladi.", 'Бросает крюк на цепи. Врага ранит и тянет к себе, союзника возвращает без урона.', 'Throws a chained hook. An enemy is hurt and dragged to you, a friend is pulled back unharmed.'],
  k_rot: ["Zaharli bug'", 'Ядовитый пар', 'Rot Cloud'],
  k_rot_d: ['5 soniya atrofdagi dushmanlarni kuydirib sekinlashtiradi.', '5 секунд жжёт и замедляет врагов рядом.', 'For 5 seconds burns and slows enemies around you.'],
  k_hide: ['Temir teri', 'Железная кожа', 'Iron Hide'],
  k_hide_d: ["5 soniya zirh va tezlik qo'shadi.", 'На 5 секунд даёт броню и скорость.', 'Gives armor and speed for 5 seconds.'],
  k_bite: ['Changal', 'Хватка', 'Maul'],
  k_bite_d: ["Yaqindagi dushmanni ushlab, 2.4 soniya qimirlatmay yeydi va o'zini davolaydi.", 'Хватает врага рядом, 2.4 секунды держит, ранит и лечится.', 'Grabs a nearby foe, holds it for 2.4 seconds, hurts it and heals you.'],
  // fire ring
  k_ball: ['Olov shari', 'Огненный шар', 'Fireball'],
  k_ball_d: ["Tegsa raqibni kuchli itaradi.", 'При попадании сильно отталкивает врага.', 'Knocks the target back hard.'],
  k_jump: ['Sakrash', 'Прыжок', 'Leap'],
  k_jump_d: ["Ko'rsatilgan joyga sakraydi. Lavadan chiqib olish uchun.", 'Мгновенный прыжок в точку. Спасает из лавы.', 'Leaps to a spot at once. Gets you out of the lava.'],
  k_wave: ["Itarish to'lqini", 'Волна отталкивания', 'Push Wave'],
  k_wave_d: ["Atrofdagi hammani har tomonga itarib yuboradi.", 'Отбрасывает всех врагов вокруг.', 'Throws every foe around you away.'],
  k_star: ['Yulduz tushishi', 'Падение звезды', 'Falling Star'],
  k_star_d: ["Bir soniyadan keyin nuqtaga yulduz tushadi, zarar beradi va itaradi.", 'Через секунду в точку падает звезда, ранит и отбрасывает.', 'A second later a star hits the spot, hurting and knocking away.'],
  // soul duel
  k_near: ['Yaqin portlash', 'Ближний взрыв', 'Near Blast'],
  k_mid: ["O'rta portlash", 'Средний взрыв', 'Middle Blast'],
  k_far: ['Uzoq portlash', 'Дальний взрыв', 'Far Blast'],
  k_blast_d: ["Oldinda {d} qadamda portlaydi.", 'Взрыв впереди на расстоянии {d}.', 'Explodes {d} steps in front of you.'],
  k_cry: ['Jonlar faryodi', 'Крик душ', 'Soul Cry'],
  k_cry_d: ["Bir soniyadan so'ng yig'ilgan jonlar har tomonga uchadi. Jon qancha ko'p bo'lsa shuncha kuchli.", 'Через секунду души разлетаются во все стороны. Чем больше душ, тем сильнее.', 'After a second your souls fly out every way. The more souls, the harder it hits.'],
  // hook wars shop
  hs_shop: ["Do'kon", 'Лавка', 'Shop'],
  hs_hook: ['Ilmoq kuchi · ochko', 'Сила крюка · очки', 'Hook power · points'],
  hs_items: ['Buyumlar · oltin', 'Предметы · золото', 'Items · gold'],
  hs_once: ['Bir martalik', 'Разовые', 'One-use'],
  hs_hint: ["Kartani bosing. Ochko ilmoqni kuchaytiradi, oltin buyum oladi; W, E, R tugmalari sotib olingan faol buyumlar.", 'Нажмите на карточку. Очки усиливают крюк, золото покупает предметы; W, E, R — купленные активные предметы.', 'Tap a card. Points make the hook stronger, gold buys items; W, E and R are the active items you bought.'],
  hs_pts: ['{n} ochko', 'очков: {n}', '{n} points'],
  hs_pts_d: ["har o'ldirish va har yangi daraja +1 ochko", 'каждое убийство и каждый уровень дают +1 очко', 'every kill and every new level gives +1 point'],
  hs_pt_up: ['+1 ochko', '+1 очко', '+1 point'],
  hs_full: ["Oltitadan ortiq buyum olib bo'lmaydi", 'Больше шести предметов нельзя', 'No more than six items'],
  hs_none: ["Yoningizda hech kim yo'q", 'Рядом никого нет', 'Nobody next to you'],
  mi_double: ["Ikki ilmoq: o'lim!", 'Два крюка: смерть!', 'Two hooks: torn apart!'],
  mi_slip: ["Soya aldadi!", 'Тень обманула!', 'Slipped into shadow!'],
  hs_boots: ['Yengil etik', 'Лёгкие сапоги', 'Light Boots'],
  hd_boots: ["Har darajada +7% yurish tezligi.", '+7% скорости бега за уровень.', '+7% move speed per level.'],
  hs_fang: ['Qon tishi', 'Клык крови', 'Leech Fang'],
  hd_fang: ["Ilmoq bergan zararning 20% (har darajada +5%) sizga HP bo'lib qaytadi.", '20% урона крюка (+5% за уровень) возвращается вам здоровьем.', '20% of the hook\'s damage (+5% per level) comes back to you as HP.'],
  hs_barb: ['Tikanli zanjir', 'Шипастая цепь', 'Barbed Chain'],
  hd_barb: ["Sudrab kelinayotgan dushman har metr uchun zarar oladi: uzoqdan tortsangiz ko'proq.", 'Враг получает урон за каждый метр, что его тащат: чем дальше, тем больнее.', 'A dragged foe takes damage for every metre: the longer the haul, the more it hurts.'],
  hs_gale: ["Bo'ron toshi", 'Камень бури', 'Gale Stone'],
  hd_gale: ["Ilmoq qancha tez uchsa, shuncha ko'p qo'shimcha zarar beradi.", 'Чем быстрее летит крюк, тем больше добавочный урон.', 'The faster the hook flies, the more extra damage it deals.'],
  hs_cloak: ['Soya plashi', 'Плащ тени', 'Shadow Cloak'],
  hd_cloak: ["7% (har darajada +5%) ehtimol bilan ilmoq soyangizni ilib ketadi, siz esa yonga o'tib qolasiz.", 'С шансом 7% (+5% за уровень) крюк хватает вашу тень, а вы оказываетесь в стороне.', 'A 7% chance (+5% per level) that a hook closes on your shadow while you stand a few steps aside.'],
  hs_wall: ['Tosh devor', 'Каменная стена', 'Stone Wall'],
  hd_wall: ["Ko'rsatilgan joyda yerdan qisqa devor ko'tariladi: ilmoqlar undan qaytib ketadi, yurib o'tib bo'lmaydi. 12 soniya turadi.", 'В указанном месте из земли поднимается короткая стена: крюки отскакивают, пройти нельзя. Стоит 12 секунд.', 'A short wall rises where you point: hooks glance off it and nobody walks through. It stands for 12 seconds.'],
  hs_keg: ['Porox bochka', 'Пороховая бочка', 'Powder Keg'],
  hd_keg: ["Oyog'ingiz ostiga mina qo'yadi. Raqiblar uni ko'rmaydi; dushman yaqinlashsa portlaydi. Tortib kelgan dushmaningiz ham ustiga tushadi.", 'Ставит мину у ваших ног. Враги её не видят; взрывается, когда враг подходит. Притянутый крюком враг тоже падает на неё.', 'Sets a mine at your feet. Foes cannot see it; it goes off when one comes near, and a foe you hook in lands right on it.'],
  hs_grip: ["Bahodir qo'li", 'Хватка великана', "Giant's Grip"],
  hd_grip: ["Yoningizdagi kishini (do'st yoki dushman) ko'rsatilgan joyga uloqtiradi. Dushmanga zarar beradi, 5-darajada karaxt qiladi.", 'Бросает того, кто рядом (друга или врага), в указанную точку. Врагу наносит урон, на 5 уровне оглушает.', 'Throws whoever stands next to you, friend or foe, at a spot. Hurts a foe, and stuns him at level 5.'],
  hs_potion: ['Shifo ichimligi', 'Целебное зелье', 'Healing Draught'],
  hd_potion: ["Darhol HP ning 35% ini tiklaydi.", 'Сразу восстанавливает 35% здоровья.', 'Restores 35% of your HP at once.'],
  hs_salve: ['Malham', 'Бальзам', 'Salve'],
  hd_salve: ["12 soniya davomida HP ni sekin tiklaydi.", '12 секунд понемногу лечит.', 'Heals you slowly for 12 seconds.'],
  hs_might: ['Kuch toshi', 'Камень силы', 'Strength Stone'],
  hd_might: ["Maksimal HP ga abadiy +60 (600 gacha).", 'Навсегда +60 к максимуму здоровья (до 600).', '+60 maximum HP for good (up to 600).'],
  hs_tome: ['Bilim kitobi', 'Книга знаний', 'Tome of Lore'],
  hd_tome: ["Darhol bir daraja (va bir ochko) beradi.", 'Сразу даёт уровень (и очко).', 'Gives a level (and a point) at once.'],
  // hud
  hk_title: ['Ilmoq', 'Крюк', 'Hook'],
  hk_dmg: ['Zarar', 'Урон', 'Damage'],
  hk_rng: ['Uzunlik', 'Длина', 'Length'],
  hk_spd: ['Tezlik', 'Скорость', 'Speed'],
  hk_wid: ['Kenglik', 'Ширина', 'Width'],
  mi_head: ['Aniq zarba!', 'Точный бросок!', 'Dead-eye hook!'],
  mi_clash: ["Zanjirlar to'qnashdi", 'Цепи столкнулись', 'Chains clashed'],
  mi_hook: ["{k} ta o'ldirishgacha", 'До {k} убийств', 'First to {k} kills'],
  mi_rune: ["Daryoda runa paydo bo'ldi: ilmoq bilan ilib oling!", 'В реке появилась руна: достаньте её крюком!', 'A rune appeared in the river: hook it!'],
  rn_haste: ['Shamol runasi', 'Руна ветра', 'Wind rune'], rd_haste: ['+60% tezlik', '+60% скорости', '+60% speed'],
  rn_dd: ['Qudrat runasi', 'Руна мощи', 'Might rune'], rd_dd: ['ikki barobar zarar', 'двойной урон', 'double damage'],
  rn_regen: ['Shifo runasi', 'Руна исцеления', 'Healing rune'], rd_regen: ['HP tez tiklanadi', 'HP быстро восстанавливается', 'HP comes back fast'],
  rn_shield: ['Qalqon runasi', 'Руна щита', 'Shield rune'], rd_shield: ['300 zararni yutadi', 'поглощает 300 урона', 'soaks up 300 damage'],
  rn_swift: ['Chaqqonlik runasi', 'Руна ловкости', 'Swift rune'], rd_swift: ["ilmoq tezroq, tezroq tayyor bo'ladi", 'крюк быстрее и чаще', 'faster hook, shorter cooldown'],
  rn_reach: ['Uzun zanjir runasi', 'Руна длинной цепи', 'Long-chain rune'], rd_reach: ['ilmoq uzoqroq va kengroq', 'крюк дальше и шире', 'longer, wider hook'],
  mi_fire: ['Raund {r} · Hisob {a} : {b}', 'Раунд {r} · Счёт {a} : {b}', 'Round {r} · Score {a} : {b}'],
  mi_soul: ["{k} ta o'ldirishgacha · Jon {s}", 'До {k} убийств · Души {s}', 'First to {k} kills · Souls {s}'],
  mi_round_win: ['Raundni {team} oldi', 'Раунд за кланом «{team}»', '{team} take the round'],
  mi_round: ['Raund {r}', 'Раунд {r}', 'Round {r}'],
  mi_draw: ['Durang', 'Ничья', 'Draw'],
  mi_fight: ['Jang!', 'В бой!', 'Fight!'],
  mi_lava: ['Lavadan chiq!', 'Уходите из лавы!', 'Get out of the lava!'],
  m_win_txt: ["Jamoang bu rejimda g'alaba qozondi.", 'Ваша команда победила в этом режиме.', 'Your team won this mode.'],
  m_lose_txt: ["Bu safar raqiblar kuchliroq chiqdi.", 'На этот раз соперники оказались сильнее.', 'The other side was stronger this time.'],
  // tower defence
  td_arrow: ['Kamonchi', 'Лучник', 'Archer'],
  td_arrow_d: ['Tez otadi, bitta nishonga.', 'Быстро стреляет по одной цели.', 'Fast shots at one target.'],
  td_cannon: ["To'p", 'Пушка', 'Cannon'],
  td_cannon_d: ["Sekin, lekin atrofga ham zarar beradi.", 'Медленно, но бьёт по площади.', 'Slow, but hits everything around the target.'],
  td_frost: ['Muz', 'Лёд', 'Frost'],
  td_frost_d: ['Dushmanlarni sekinlashtiradi.', 'Замедляет врагов.', 'Slows enemies down.'],
  td_bolt: ['Chaqmoq', 'Молния', 'Lightning'],
  td_bolt_d: ["Bir nechta dushmanga sakrab o'tadi, zirhni teshadi.", 'Перескакивает по нескольким врагам, игнорирует броню.', 'Jumps across several enemies and ignores armor.'],
  td_venom: ['Zahar', 'Яд', 'Venom'],
  td_venom_d: ["Zaharlaydi: sog'lig'i ko'p dushmanga qarshi.", 'Отравляет: против толстых врагов.', 'Poisons: good against tough enemies.'],
  td_lives: ['Jon', 'Жизни', 'Lives'],
  td_gold: ['Oltin', 'Золото', 'Gold'],
  td_wave: ["To'lqin", 'Волна', 'Wave'],
  td_onfield: ['Maydonda', 'На поле', 'On field'],
  td_next: ["Keyingi to'lqin", 'Следующая волна', 'Next wave'],
  td_in: ['{s} s', '{s} с', '{s} s'],
  td_up: ['Kuchaytirish', 'Улучшить', 'Upgrade'],
  td_sell: ['Sotish', 'Продать', 'Sell'],
  td_max: ['Eng yuqori', 'Максимум', 'Max'],
  td_lvl: ['{n}-daraja', 'Ур. {n}', 'Level {n}'],
  td_stats: ['Zarar {d} · Masofa {r}', 'Урон {d} · Дальность {r}', 'Damage {d} · Range {r}'],
  td_cant: ["Bu yerga qurib bo'lmaydi", 'Здесь строить нельзя', "You can't build here"],
  td_nogold: ['Oltin yetmaydi', 'Не хватает золота', 'Not enough gold'],
  td_pick: ["Minorani tanlang, keyin bo'sh katakka bosing", 'Выберите башню и нажмите на пустую клетку', 'Pick a tower, then tap an empty square'],
  td_wave_in: ["{n}-to'lqin keldi", 'Волна {n}', 'Wave {n} is coming'],
  td_boss: ["Katta dushman keladi!", 'Идёт босс!', 'A boss is coming!'],
  td_bonus: ["+{g} oltin erta chaqirgani uchun", '+{g} золота за ранний вызов', '+{g} gold for calling it early'],
  td_leak: ["Dushman o'tib ketdi!", 'Враг прорвался!', 'An enemy got through!'],
  td_full: ["Maydon to'lib bormoqda!", 'Поле переполняется!', 'The field is filling up!'],
  td_win: ["Barcha to'lqinlarga dosh berdingiz!", 'Вы выдержали все волны!', 'You held out against every wave!'],
  td_lose: ["Mudofaa yiqildi.", 'Оборона пала.', 'The defence has fallen.'],
  td_s_wave: ["Yetgan to'lqin", 'Достигнутая волна', 'Wave reached'],
  td_s_kills: ["Yo'q qilingan dushman", 'Уничтожено врагов', 'Enemies destroyed'],
  td_s_towers: ['Minoralar', 'Башни', 'Towers'],
});

const MODE_LIST = ['dota', 'hook', 'fire', 'soul', 'maze', 'ring'];
const MODE_DEF = {
  // phys: which parts of the shared unit physics (js/01c-phys.js) a mode leaves out; the hook keeps its own throw wind-up
  dota: {}, hook: { hero: true, n: 5, lvl: 1, only: 'zanjir', phys: { dayNight: false, castPt: 0 } }, fire: { hero: true, n: 4, lvl: 3, phys: { dayNight: false } }, soul: { hero: true, n: 3, lvl: 1, phys: { dayNight: false, castPt: .1 } },
  maze: { td: true }, ring: { td: true },
};
// ---------- Zanjirchi: the one hero of Hook Clash, kept out of the pick list ----------
(() => {
  const abt = li => [['k_hook', 'k_hook_d'], ['hs_wall', 'hd_wall'], ['hs_keg', 'hd_keg'], ['hs_grip', 'hd_grip']].map(([k, d]) => [STR[k][li], STR[d][li]]);
  addHero('zanjir', 'tank', 0, { melee: true, hp: 700, armor: 3, speed: 7.6 }, [
    ['chain', 'dir', 21, 6, 40, 'dmg'], ['totem', 'point', 12, 20, 0, 'buff'], ['trap', 'self', 0, 15, 0, 'dmg'], ['boulder', 'point', 13, 14, 0, 'ult']], {
    uz: ['Zanjirchi', "Bandargoh garpunchisi: og'ir temir ilmoqni zanjirda otib, dushmanni o'z qirg'og'iga sudrab keladi.", abt(0)],
    ru: ['Цепник', 'Портовый гарпунщик: бросает тяжёлый железный крюк на цепи и тащит врага к своему берегу.', abt(1)],
    en: ['Chainhand', 'A harbour harpooner who flings a heavy iron hook on a chain and drags foes to his own bank.', abt(2)],
  });
  HERO_IDS.splice(HERO_IDS.indexOf('zanjir'), 1);
  HERO_RIG.zanjir.cast = ['Hook_Throw', 'Cast_W', 'Cast_E', 'Cast_R'];
})();
let MODE_ID = (() => { try { return localStorage.getItem('toj_mode'); } catch (e) { return null; } })();
if (!MODE_LIST.includes(MODE_ID)) MODE_ID = 'dota';

// ---------- shared helpers ----------
const mHeroes = (team) => units.filter(u => u.kind === 'hero' && (team === undefined || u.team === team));
const mFoes = (h) => units.filter(u => u.kind === 'hero' && u.alive && u.team !== h.team);
function mDist(a, b) { return Math.hypot(a.x - b.x, a.z - b.z); }
// shove a unit: it slides and loses control while fast (fire ring)
function mPush(u, dx, dz, v, by) {
  if (!u.alive) return; const l = Math.hypot(dx, dz) || 1;
  u.kb = u.kb || { vx: 0, vz: 0 }; u.kb.vx += dx / l * v; u.kb.vz += dz / l * v; u.path = null; u.target = null;
  if (by) u.lastPush = { h: by, t: gameT };
}
// where the bot should aim: a little ahead of a moving target, with an error that shrinks on harder settings
function mLead(h, u, speed) {
  // the wind-up before a spell goes off (PHYS) is part of the lead
  const tt = mDist(h, u) / speed + (PHYS.on('cast') ? PHYS.castPtOf({ aim: 'dir' }) : 0), acc = h.team === 1 ? diff.cast : .7, err = (1 - acc) * 3.5;
  return { x: u.x + (u.vx || 0) * tt * acc + rand(-err, err), z: u.z + (u.vz || 0) * tt * acc + rand(-err, err) };
}
const kitLvl = (h, i) => i < 3 ? Math.min(4, 1 + Math.floor((h.level - 1) / 3)) : Math.min(3, 1 + Math.floor((h.level - 1) / 6));
function kitAb(list) { return list.map(([k, nm, d, icon, aim, range, cd, mana, use, need]) => ({ k, name: t(nm), d, icon, aim, range, cd, mana, use, need })); }

// ---------- hook clash ----------
function hookFx(P) {
  if (HEADLESS) return;
  // a J-shaped iron hook seen from above: shank, a half-round bend and a barb pointing back
  const head = new T.Group(), mt = M(0xd4d8e0, { metalness: .6, emissive: 0x2a2e36 });
  head.add(mesh(GC('mhk1', () => { const g = G.cyl(.1, .1, .9, 6); g.rotateX(Math.PI / 2); g.translate(.36, 0, -.45); return g; }), mt, 0, 0, 0, false));
  head.add(mesh(GC('mhk2', () => { const g = new T.TorusGeometry(.36, .1, 5, 12, Math.PI); g.rotateX(Math.PI / 2); return g; }), mt, 0, 0, 0, false));
  head.add(mesh(GC('mhk3', () => { const g = G.cone(.16, .5, 5); g.rotateX(-Math.PI / 2); g.translate(-.36, 0, -.2); return g; }), mt, 0, 0, 0, false));
  head.add(glow(P.pcol || (P.h.team ? 0xb08cff : 0xffc46a), 2, .55));
  head.visible = false; scene.add(head); P.head = head;
}
function hookDrop(P) { if (P.head) scene.remove(P.head); if (P.caught && P.caught.pull === P) P.caught.pull = null; }
// where the chain leaves the thrower: his right hand, a little in front
const hkHand = h => ({ x: h.x + Math.sin(h.face) * .9, z: h.z + Math.cos(h.face) * .9 });
const HK_STEP = .5, HK_LINK = .4;
const HK_D = new T.Object3D(), HK_V = new T.Vector3();
// for drawing only: the real right fist of the model (the simulation keeps using hkHand)
const hkFist = h => { if (!h.handBone || !h.mesh || !h.mesh.visible) return null; h.handBone.getWorldPosition(HK_V); return { x: HK_V.x, y: HK_V.y, z: HK_V.z }; };
// draw every chain as a row of links along the path it lies on, and the aiming line for the player's hook
function hkDraw() {
  const L = Modes.links; if (!L) return;
  let n = 0; const D = HK_D, max = L.instanceMatrix.count;
  const put = (I, i, x, y, z, ux, uz, k) => { D.position.set(x, y, z); D.rotation.set(0, Math.atan2(ux, uz), 0); if (k & 1) D.rotateZ(Math.PI / 2); D.updateMatrix(); I.setMatrixAt(i, D.matrix); };
  const flying = new Set();
  for (const P of Modes.hooks) {
    if (!P.pts) { if (P.head) P.head.visible = false; continue; }
    flying.add(P.h);
    // the chain leaves the fist and drops to the height it flies at over its first couple of metres
    const h = P.h, y = gy(h.x, h.z) + 1.9, F = hkFist(h), fy = F ? F.y - y : 0, line = [F || hkHand(h), ...P.pts, { x: P.x, z: P.z }];
    let s = 0, k = 0, lx = P.dx, lz = P.dz, acc = 0;
    for (let j = 0; j < line.length - 1; j++) {
      const a = line[j], b = line[j + 1], dx = b.x - a.x, dz = b.z - a.z, d = Math.hypot(dx, dz); if (d < 1e-4) continue;
      const ux = dx / d, uz = dz / d; lx = ux; lz = uz;
      for (; s < d && n < max; s += HK_LINK) put(L, n++, a.x + ux * s, y + fy * Math.max(0, 1 - (acc + s) / 2), a.z + uz * s, ux, uz, k++);
      s -= d; acc += d;
    }
    if (P.head) { P.head.visible = true; P.head.position.set(P.x, y, P.z); P.head.rotation.y = Math.atan2(lx, lz); P.head.scale.setScalar(.8 + .35 * P.w); }
  }
  L.count = n; L.instanceMatrix.needsUpdate = true;
  // the hook in his fist is the one that flies: hide it while it is out
  for (const u of units) if (u.handHook) u.handHook.visible = !flying.has(u);
  // aiming: a ghost chain as long as the hook reaches, with the catch circle at its end
  const G2 = Modes.alinks, R = Modes.aring; if (!G2) return;
  let A = null; const h = player;
  if (h && h.alive) {
    if (Ctl.aim && Ctl.aim.i === 0 && Ctl.aim.drag) { const p = Ctl.aimPoint(Ctl.aim); if (p && p.ux !== undefined) A = { ux: p.ux, uz: p.uz, bad: Ctl.aim.cancel }; Ctl.arrow.visible = false; }
    else if (Keys.pending && Keys.pending.ab === 0 && mouseG) { const dx = mouseG.x - h.x, dz = mouseG.z - h.z, d = Math.hypot(dx, dz); if (d > .1) A = { ux: dx / d, uz: dz / d }; }
  }
  if (!A) { G2.count = 0; R.visible = false; return; }
  const len = hookLen(h), y = gy(h.x, h.z) + .35, x0 = h.x + A.ux * .9, z0 = h.z + A.uz * .9, col = A.bad ? 0xff5a5a : h.cds[0] > 0 ? 0x9aa0a8 : 0x9fe8ff;
  let m = 0; for (let s = 0; s < len && m < G2.instanceMatrix.count; s += HK_LINK * 1.6) put(G2, m++, x0 + A.ux * s, y, z0 + A.uz * s, A.ux, A.uz, m);
  G2.count = m; G2.instanceMatrix.needsUpdate = true; G2.material.color.setHex(col);
  R.visible = true; R.material.color.setHex(col); R.position.set(x0 + A.ux * len, y, z0 + A.uz * len); R.scale.setScalar(1 + hookW(h));
}
// each player of Hook Clash wears his own colour (bandana and sash)
// on the baked field the heroes drop the cel shading and ink lines: lit PBR surfaces, metal that shines
function deToon(root) {
  const env = hookEnv(), kill = [];
  root.traverse(o => {
    if (o.userData.outline) { kill.push(o); return; }
    if (!o.isMesh || !o.material || !o.material.isMeshToonMaterial) return;
    const m = o.material, metal = /Metal/.test(m.name);
    o.material = new T.MeshStandardMaterial({ name: m.name, color: m.color, map: m.map, vertexColors: m.vertexColors, emissive: m.emissive, emissiveMap: m.emissiveMap,
      emissiveIntensity: m.emissiveIntensity, transparent: m.transparent, opacity: m.opacity, alphaTest: m.alphaTest, side: m.side,
      roughness: metal ? .32 : /Leather/.test(m.name) ? .62 : /Skin/.test(m.name) ? .55 : .85, metalness: metal ? .85 : 0, envMap: env, envMapIntensity: metal ? 1.2 : .6 });
  });
  for (const o of kill) o.parent.remove(o);
}
function hkPaint(h) {
  if (!h.mesh) return;
  if (ARENA_ASSET.hook && ARENA_ASSET.hook.scene) deToon(h.mesh);
  h.handHook = h.mesh.getObjectByName('HandHook') || null; h.handBone = h.mesh.getObjectByName('hand_R') || null;
  h.mesh.traverse(o => { if (o.isMesh && o.material && /TeamCloth/.test(o.material.name || '')) { o.material = o.material.clone(); o.material.color = new T.Color(h.pcol).lerp(new T.Color(0xffffff), .08); } });
}
// ---- the hook field; the hero carries only the hook: its four stats grow with points (one per kill and per level),
// everything else is bought with gold in the shop: passive items, three active ones on W/E/R, and one-use goods ----
const HK = { rw: 6.5, iw: 20.5, hz: 41, spotX: 15.5, slots: [-29, -14.5, 0, 14.5, 29], fr: 11.5,
  cols: [[0xe0402e, 0x3a6ae8, 0x36d0c4, 0x9a44e0, 0xf0d040], [0x50c040, 0xf08ac0, 0x9a9a9a, 0x8ac8f0, 0x2a7040]] };
const HK_UPMAX = 10, HK_IMAX = 5, HK_SLOTS = 6;
const hkL = (h, k) => (h.hk && h.hk[k]) || 0;   // hook stat level, 0..10, paid with points
const hkI = (h, k) => (h.hi && h.hi[k]) || 0;   // shop item level, 0..5, paid with gold
// a rune's power, while it lasts
const hkRune = (h, k) => h.rune === k && gameT < (h.runeUntil || 0);
// the hook flies at a pace the eye can follow (and a foe can step out of); the gale stone adds damage from its speed
const hookLen = h => 24 + 1.6 * hkL(h, 'rng') + (hkRune(h, 'reach') ? 8 : 0), hookSpd = h => (28 + 2 * hkL(h, 'spd')) * (hkRune(h, 'swift') ? 1.4 : 1),
  hookDmg = h => (85 + 18 * hkL(h, 'dmg') + hookSpd(h) * 1.1 * hkI(h, 'gale')) * (hkRune(h, 'dd') ? 2 : 1), hookW = h => (1 + .12 * hkL(h, 'wid')) * (hkRune(h, 'reach') ? 1.4 : 1);
const HK_UPIC = { dmg: 'sword', rng: 'spear', spd: 'bolt', wid: 'fan' };
const HK_ITEM = {
  boots: { icon: 'dash', cost: 140 }, fang: { icon: 'claw', cost: 170 }, barb: { icon: 'chain', cost: 160 }, gale: { icon: 'wind', cost: 150 },
  cloak: { icon: 'mirror', cost: 200 }, wall: { icon: 'totem', cost: 120, slot: 1 }, keg: { icon: 'trap', cost: 160, slot: 2 }, grip: { icon: 'boulder', cost: 120, slot: 3 },
};
const HK_USE = { potion: { icon: 'heal', cost: 60 }, salve: { icon: 'flower', cost: 35 }, might: { icon: 'anvil', cost: 80 }, tome: { icon: 'star', cost: 400 } };
// what an active item does at level L, so the button, the effect and the bots read the same numbers
const HK_ACT = {
  wall: L => ({ cd: 22 - 2 * L, range: 12, hp: 400 + 150 * L }),
  keg: L => ({ cd: 16 - L, dmg: 120 + 60 * L }),
  grip: L => ({ cd: 15 - L, range: 10 + 3 * L }),
};
// the bots' shopping lists: an item appears once for every level they want of it (never more than six kinds)
const HK_BUILDS = [
  ['boots', 'fang', 'keg', 'boots', 'barb', 'gale', 'fang', 'keg', 'gale', 'barb', 'boots', 'wall', 'fang', 'gale'],
  ['gale', 'boots', 'wall', 'fang', 'gale', 'barb', 'wall', 'boots', 'gale', 'fang', 'barb', 'gale', 'boots', 'wall'],
  ['boots', 'grip', 'fang', 'cloak', 'barb', 'grip', 'boots', 'cloak', 'fang', 'barb', 'grip', 'boots', 'cloak', 'fang'],
];
const HK_LEAN = { dmg: .6, spd: .4, rng: 0, wid: -.4 };   // bots keep damage and speed a little ahead
const hkOwned = h => Object.keys(HK_ITEM).filter(k => hkI(h, k) > 0).length;
function hkSyncKit(h) {
  if (!h.kit || !h.kit.ab) return; const ab = h.kit.ab; ab[0].range = hookLen(h);
  for (const k of ['wall', 'keg', 'grip']) { const s = HK_ACT[k](Math.max(1, hkI(h, k))), a = ab[HK_ITEM[k].slot]; a.cd = s.cd; if (s.range) a.range = s.range; }
}
const HKSHOP = {
  open: false, t: 0, sel: null, selT: null,
  price(h, k) { return HK_ITEM[k].cost * (hkI(h, k) + 1); },
  // why an item cannot be bought now ('' when it can)
  why(h, k) { const L = hkI(h, k); if (L >= HK_IMAX) return 'max'; if (!L && hkOwned(h) >= HK_SLOTS) return 'full'; if (h.gold < this.price(h, k)) return 'gold'; return ''; },
  up(h, k) {
    if (hkL(h, k) >= HK_UPMAX || (h.hkp || 0) <= 0) return false;
    h.hkp--; h.hk[k]++; hkSyncKit(h);
    if (h.isPlayer) { Snd.play('buy'); ringFx(h.x, h.z, 2.4, 0x9fe8ff, .5); this.refresh(true); }
    return true;
  },
  buy(h, k) {
    const w = this.why(h, k);
    if (w) { if (h.isPlayer) { Snd.play('click'); if (w === 'full') announce(t('hs_full'), '#ff9a8a'); } return false; }
    h.gold -= this.price(h, k); h.hi[k] = hkI(h, k) + 1; hkSyncKit(h);
    if (h.isPlayer) { Snd.play('buy'); ringFx(h.x, h.z, 2.4, 0xffd36a, .5); this.refresh(true); }
    return true;
  },
  use(h, k) {
    const c = HK_USE[k].cost;
    if (!h.alive || h.gold < c || (k === 'might' && (h.hkHp || 0) >= 600) || (k === 'tome' && h.level >= 16) || (k === 'potion' && h.hp >= h.maxHp)) { if (h.isPlayer) Snd.play('click'); return false; }
    h.gold -= c;
    if (k === 'potion') h.hp = Math.min(h.maxHp, h.hp + h.maxHp * .35);
    else if (k === 'salve') h.salveUntil = gameT + 12;
    else if (k === 'might') { h.hkHp = (h.hkHp || 0) + 60; heroStats(h); h.hp = Math.min(h.maxHp, h.hp + 60); }
    else giveXp(h, xpNeed(h.level) - h.xp + 1);
    burst(h.x, 1.6, h.z, k === 'tome' ? 0xfff3a0 : k === 'might' ? 0xffb15a : 0x7dff8a, 14, 4, .7);
    if (h.isPlayer) { Snd.play(k === 'tome' ? 'level' : 'heal'); this.refresh(true); }
    return true;
  },
  bot(h) {
    while ((h.hkp || 0) > 0) {
      const ks = Object.keys(HK_LEAN).filter(k => hkL(h, k) < HK_UPMAX); if (!ks.length) break;
      ks.sort((a, b) => (hkL(h, a) - HK_LEAN[a]) - (hkL(h, b) - HK_LEAN[b]) + rand(-.8, .8)); this.up(h, ks[0]);
    }
    if (!h.alive) return;
    if (h.hp < h.maxHp * .35 && gameT > (h._potT || 0) && h.gold >= HK_USE.potion.cost + 40) { this.use(h, 'potion'); h._potT = gameT + 8; }
    const b = h._build || (h._build = HK_BUILDS[Math.floor(Math.random() * HK_BUILDS.length)]);
    const next = b.find((k, i) => hkI(h, k) < b.slice(0, i + 1).filter(x => x === k).length);
    if (next) { if (h.gold >= this.price(h, next)) this.buy(h, next); }
    else if (h.gold > 600) { const k = Object.keys(HK_ITEM).filter(k => hkI(h, k) > 0 && hkI(h, k) < HK_IMAX)[0]; if (k) this.buy(h, k); else this.use(h, 'might'); }
  },
  toggle(v) { const s = $('hkshop'); if (!s) return; this.open = v === undefined ? !this.open : !!v; s.hidden = !this.open; Snd.play('click'); if (!this.open) hideTip(); this.refresh(true); },
  build() {
    for (const id of ['hkup', 'hkshop']) { const o = $(id); if (o) o.remove(); }
    const d = document.createElement('div'); d.id = 'hkup';
    d.innerHTML = `<div class="hkt"><span class="hkg">${svgI('coin', 15)}<b id="hkgold"></b></span><span class="hkpt" id="hkptb">${svgI('star', 15)}<b id="hkpts"></b></span></div>`
      + `<div id="hkrune" hidden style="font:800 11px Nunito,sans-serif;padding:0 2px"></div>`
      + `<button id="hkopen" class="hkob">${svgI('coin', 18)}<span>${t('hs_shop')}</span>${IS_TOUCH ? '' : `<b>${Keys.label('shop')}</b>`}</button>`;
    $('hud').appendChild(d);
    $('hkopen').onpointerdown = e => { e.preventDefault(); e.stopPropagation(); Snd.init(); this.toggle(); };
    const s = document.createElement('div'); s.id = 'hkshop'; s.hidden = !this.open;
    const card = (k, ic, ty) => `<button class="hsc" data-k="${k}" data-t="${ty}"><span class="ic">${svgI(ic, 22)}</span><span class="hn">${t((ty === 'up' ? 'hk_' : 'hs_') + k)}</span><span class="hl"></span><em></em></button>`;
    s.innerHTML = `<div class="hsh"><b>${t('hs_shop')}</b><span class="hsm">${svgI('coin', 15)}<b id="hsgold"></b></span><button class="hsx" aria-label="${t('cancel')}">${svgI('x', 18)}</button></div>`
      + `<div class="hss">${t('hs_hook')} <span id="hspts"></span></div><div class="hsg">${Object.keys(HK_UPIC).map(k => card(k, HK_UPIC[k], 'up')).join('')}</div>`
      + `<div class="hss">${t('hs_items')} <span id="hsinv"></span></div><div class="hsg">${Object.keys(HK_ITEM).map(k => card(k, HK_ITEM[k].icon, 'it')).join('')}</div>`
      + `<div class="hss">${t('hs_once')}</div><div class="hsg">${Object.keys(HK_USE).map(k => card(k, HK_USE[k].icon, 'use')).join('')}</div>`
      + `<div class="hsd" id="hsdesc">${t('hs_hint')}</div>`;
    $('hud').appendChild(s);
    s.onpointerdown = e => {
      e.stopPropagation(); if (e.target.closest('.hsx')) { e.preventDefault(); this.toggle(false); return; }
      const b = e.target.closest('.hsc'); if (!b) return; e.preventDefault(); Snd.init();
      const k = b.dataset.k, ty = b.dataset.t; this.sel = k; this.selT = ty;
      if (ty === 'up') { if (!this.up(player, k)) Snd.play('click'); } else if (ty === 'it') this.buy(player, k); else this.use(player, k);
      this.desc(k, ty);
    };
    s.onpointerover = e => { const b = e.target.closest('.hsc'); if (b) this.desc(b.dataset.k, b.dataset.t); };
    s.onwheel = e => e.stopPropagation();
    this.refresh(true);
  },
  // one line that says what the card under the finger does, with the numbers it has now and after the next level
  desc(k, ty) {
    const el = $('hsdesc'); if (!el || !player) return; const h = player;
    if (ty === 'up') {
      const L = hkL(h, k), v = { dmg: l => Math.round(85 + 18 * l), rng: l => (24 + 1.6 * l).toFixed(1) + ' m', spd: l => 28 + 2 * l, wid: l => (1 + .12 * l).toFixed(2) }[k];
      el.innerHTML = `<b>${t('hk_' + k)}</b> ${L}/${HK_UPMAX}: ${v(L)}${L < HK_UPMAX ? ' → ' + v(L + 1) : ''} · ${t('hs_pts_d')}`;
    } else if (ty === 'it') {
      const L = hkI(h, k), a = HK_ITEM[k];
      el.innerHTML = `<b>${t('hs_' + k)}</b>${a.slot ? ' [' + Keys.label('ab' + a.slot) + ']' : ''} ${L}/${HK_IMAX} · ${t('hd_' + k)}`;
    } else el.innerHTML = `<b>${t('hs_' + k)}</b> · ${t('hd_' + k)}`;
  },
  refresh(force) {
    const d = $('hkup'); if (!d || !player) return; this.t -= 1 / 60; if (!force && this.t > 0) return; this.t = .2;
    const h = player, g = Math.floor(h.gold), p = h.hkp || 0;
    $('hkgold').textContent = g; $('hkpts').textContent = p; $('hkptb').classList.toggle('on', p > 0);
    $('hkopen').classList.toggle('on', p > 0 || Object.keys(HK_ITEM).some(k => !this.why(h, k)));
    const rr = $('hkrune'), on = h.rune && gameT < h.runeUntil;
    rr.hidden = !on; if (on) { rr.textContent = '◆ ' + t('rn_' + h.rune) + ' · ' + Math.ceil(h.runeUntil - gameT) + 's'; rr.style.color = '#' + HK_RUNE[h.rune].col.toString(16).padStart(6, '0'); }
    if (!this.open) return;
    $('hsgold').textContent = g; $('hspts').textContent = '· ' + t('hs_pts', { n: p }); $('hsinv').textContent = `· ${hkOwned(h)}/${HK_SLOTS}`;
    $('hkshop').querySelectorAll('.hsc').forEach(b => {
      const k = b.dataset.k, ty = b.dataset.t, hl = b.querySelector('.hl'), em = b.querySelector('em');
      if (ty === 'up') {
        const L = hkL(h, k); hl.textContent = L + '/' + HK_UPMAX; em.textContent = L >= HK_UPMAX ? t('td_max') : '+1 ★';
        b.classList.toggle('poor', L < HK_UPMAX && p <= 0); b.classList.toggle('max', L >= HK_UPMAX); b.classList.toggle('own', L > 0);
      } else if (ty === 'it') {
        const L = hkI(h, k), w = this.why(h, k); hl.textContent = '●'.repeat(L) + '○'.repeat(HK_IMAX - L); em.textContent = w === 'max' ? t('td_max') : this.price(h, k);
        b.classList.toggle('poor', w === 'gold' || w === 'full'); b.classList.toggle('max', w === 'max'); b.classList.toggle('own', L > 0);
      } else {
        const c = HK_USE[k].cost; hl.textContent = k === 'might' ? '+' + (h.hkHp || 0) + ' HP' : ''; em.textContent = c; b.classList.toggle('poor', h.gold < c);
      }
    });
    if (this.sel) this.desc(this.sel, this.selT);
  },
};
// ---- stone walls (W): a short wall the hooks glance off, which nobody can walk through; it crumbles when hit enough ----
function hkWall(h, L, dx, dz, tx, tz) {
  const s = HK_ACT.wall(L), lim = HK.rw + HK.iw - 1.5;
  const W = { x: clamp(tx, -lim, lim), z: clamp(tz, -HK.hz + 2, HK.hz - 2), nx: dx, nz: dz, ax: dz, az: -dx, hl: 3.3, th: 1.2, hp: s.hp, maxHp: s.hp, until: gameT + 12, born: gameT, team: h.team, mesh: null };
  if (!HEADLESS) {
    const g = new T.Group(), mt = M(0x8a8174);
    for (let i = 0; i < 4; i++) {
      const b = mesh(GC('hkwall', () => new T.DodecahedronGeometry(1, 0)), mt, 0, 0, (i - 1.5) * 1.75);
      b.scale.set(.8, 1.5 + (i % 2) * .35, 1.05); b.rotation.set(rand(-.2, .2), rand(0, 3), rand(-.2, .2)); g.add(b);
    }
    // the group's local z runs along the wall
    g.position.set(W.x, -2.5, W.z); g.rotation.y = Math.atan2(W.ax, W.az); Modes.root.add(g); W.mesh = g;
  }
  Modes.walls.push(W); burst(W.x, .5, W.z, 0xb59a74, 22, 6, .7); ringFx(W.x, W.z, 3.6, 0xd8c8a0, .4); Snd.play('boom', h);
}
function hkWallGone(W) { W.hp = 0; burst(W.x, 1, W.z, 0x9a8a74, 24, 6, .8); if (W.mesh && W.mesh.parent) W.mesh.parent.remove(W.mesh); }
// a body that walks into a wall is put back on the side it came from
function hkWallPush(u) {
  for (const W of Modes.walls || []) {
    if (W.hp <= 0) continue; const rx = u.x - W.x, rz = u.z - W.z, al = rx * W.ax + rz * W.az, s = rx * W.nx + rz * W.nz, lim = W.th / 2 + u.r * .8;
    if (Math.abs(al) > W.hl + u.r * .6 || Math.abs(s) >= lim) continue;
    const sg = Math.sign(s) || 1; u.x += W.nx * (sg * lim - s); u.z += W.nz * (sg * lim - s);
  }
}
// a flying hook that meets a wall glances off it: the chain bends at the wall and the hook flies on the mirrored line
function hkWallBounce(P, x0, z0) {
  for (const W of Modes.walls) {
    if (W.hp <= 0) continue;
    const half = W.th / 2 + P.w * .5, s0 = (x0 - W.x) * W.nx + (z0 - W.z) * W.nz, s1 = (P.x - W.x) * W.nx + (P.z - W.z) * W.nz;
    if (Math.abs(s0) < half - .02) continue;   // started inside it: let it leave
    if (Math.abs(s1) > half && Math.sign(s0) === Math.sign(s1)) continue;
    if (Math.abs((P.x - W.x) * W.ax + (P.z - W.z) * W.az) > W.hl + P.w * .5) continue;
    const dn = P.dx * W.nx + P.dz * W.nz; if (dn * s0 >= 0) continue;
    const sg = Math.sign(s0); P.x += W.nx * (sg * half - s1); P.z += W.nz * (sg * half - s1);
    P.dx -= 2 * dn * W.nx; P.dz -= 2 * dn * W.nz; P.pts.push({ x: P.x, z: P.z });
    W.hp -= P.dmg * .5; sparks(P.x, 2, P.z, 0xffe0a0, 12); Snd.play('hit', P.h);
    if (W.hp <= 0) hkWallGone(W);
    return;
  }
}
// ---- powder kegs (E): a mine at one's feet, hidden from the other side; it goes off when a foe comes close ----
function hkKeg(h, L) {
  const mine = Modes.mines.filter(m => m.h === h); if (mine.length >= 4) hkMineGone(mine[0]);
  const m = { x: h.x, z: h.z, h, team: h.team, L, arm: gameT + 1, until: gameT + 90, mesh: null };
  if (!HEADLESS) {
    const g = new T.Group();
    g.add(mesh(GC('hkkeg', () => G.cyl(.42, .48, .8, 10)), M(0x6a4526), 0, .4, 0));
    g.add(mesh(GC('hkkegb', () => G.cyl(.5, .5, .08, 10)), M(0x3a3a3c, { metalness: .5 }), 0, .62, 0));
    const f = glow(0xff7a2a, 1.4, .8); f.position.y = 1; g.add(f);
    g.position.set(m.x, 0, m.z); g.visible = !player || m.team === player.team; Modes.root.add(g); m.mesh = g;
  }
  Modes.mines.push(m); Snd.play('click', h);
}
function hkMineGone(m) { const i = Modes.mines.indexOf(m); if (i >= 0) Modes.mines.splice(i, 1); if (m.mesh && m.mesh.parent) m.mesh.parent.remove(m.mesh); }
function hkMinesTick() {
  for (const m of Modes.mines.slice()) {
    if (gameT > m.until) { hkMineGone(m); continue; }
    if (gameT < m.arm) continue;
    if (!units.some(u => u.kind === 'hero' && u.alive && u.team !== m.team && !u.toss && (u.x - m.x) ** 2 + (u.z - m.z) ** 2 < 1.8 * 1.8)) continue;
    hkMineGone(m); const dmg = HK_ACT.keg(m.L).dmg;
    for (const u of units) if (u.kind === 'hero' && u.alive && u.team !== m.team && (u.x - m.x) ** 2 + (u.z - m.z) ** 2 < 3.4 * 3.4) dealDamage(m.h, u, dmg, 'pure');
    burst(m.x, 1.2, m.z, 0xff8a3c, 40, 11, .8); burst(m.x, 2, m.z, 0x2a2420, 20, 5, 1); ringFx(m.x, m.z, 3.8, 0xffb15a, .45); Snd.play('boom');
    if (player && Math.hypot(player.x - m.x, player.z - m.z) < 14) shake = Math.max(shake, .45);
  }
}
// ---- the giant's grip (R): pick up whoever stands next to you, friend or foe, and throw him at a spot ----
function hkGrip(h, L, tx, tz) {
  const u = units.filter(e => e.kind === 'hero' && e.alive && e !== h && !e.toss && mDist(e, h) < 3.8).sort((a, b) => mDist(a, h) - mDist(b, h))[0];
  if (!u) { h.cds[3] = 0; if (h.isPlayer) announce(t('hs_none'), '#ddd'); return; }
  if (u.pull) { u.pull.caught = null; u.pull.back = true; u.pull = null; }
  const lim = HK.rw + HK.iw - 1;
  u.toss = { x0: u.x, z0: u.z, x1: clamp(tx, -lim, lim), z1: clamp(tz, -HK.hz + 1, HK.hz - 1), t: 0, T: .75, by: h, L };
  u.path = null; u.target = null; u.chan = null; Snd.play('whoosh', h); burst(u.x, 1, u.z, 0xb59a74, 14, 4, .6);
}
function hkTossTick(u, dt) {
  const T = u.toss; T.t += dt; const k = Math.min(1, T.t / T.T);
  u.x = lerp(T.x0, T.x1, k); u.z = lerp(T.z0, T.z1, k); u.y = Math.sin(Math.PI * k) * 4.5; u.stunUntil = Math.max(u.stunUntil, gameT + .1);
  if (k < 1) return;
  u.toss = null; u.y = 0; u._side = Math.sign(u.x) || u._side;
  burst(u.x, .4, u.z, 0xb59a74, 22, 6, .7); ringFx(u.x, u.z, 2.6, 0xd8c8a0, .4); Snd.play('hit', u);
  if (u.team !== T.by.team) { dealDamage(T.by, u, 40 * T.L, 'pure'); if (T.L >= 5) stun(u, 1); }
}
// ---- the shadow cloak: now and then a hook closes on a shadow and its owner is a few steps aside ----
function hkSlip(u, P) {
  const sg = Math.random() < .5 ? 1 : -1, p = hkInBounds(u, u.x + P.dz * sg * 3.4, u.z - P.dx * sg * 3.4);
  burst(u.x, 1.4, u.z, 0x2a1d3a, 26, 4, .9); burst(u.x, 1.4, u.z, 0x9a7aff, 10, 3, .6);
  u.x = p.x; u.z = p.z; u.path = null; ringFx(u.x, u.z, 2, 0x9a7aff, .4); Snd.play('magic', u);
  if (P.h.isPlayer || u.isPlayer) announce(t('mi_slip'), '#c9a8ff'); else floatText(u.x, u.z, t('mi_slip'), '#c9a8ff', .9);
}
// ---- runes: they float in the river where nobody can walk, so the only way to take one is to hook it out ----
const HK_RUNE = {
  haste: { col: 0xff7a3a, t: 10 }, dd: { col: 0x4a9aff, t: 12 }, regen: { col: 0x5aff7a, t: 6 },
  shield: { col: 0xffd36a, t: 15 }, swift: { col: 0xc07aff, t: 12 }, reach: { col: 0x5ae8ff, t: 12 },
};
const HK_RUNE_SPOTS = [{ x: 0, z: -21 }, { x: 0, z: 21 }];
function hkRuneSpawn(s) {
  const keys = Object.keys(HK_RUNE), k = keys[Math.floor(Math.random() * keys.length)], c = HK_RUNE[k].col;
  const r = { s, x: s.x, z: s.z, k, held: null, mesh: null };
  if (!HEADLESS) {
    const g = new T.Group();
    g.add(new T.Mesh(GC('hkrune', () => new T.IcosahedronGeometry(.55, 0)), new T.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: 1.5, roughness: .25, metalness: .2 })));
    g.add(glow(c, 3.4, .75));
    const ring = new T.Mesh(GC('hkrring', () => new T.RingGeometry(.8, 1.05, 28)), new T.MeshBasicMaterial({ color: c, transparent: true, opacity: .55, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide }));
    ring.rotation.x = -Math.PI / 2; g.add(ring); g.userData.ring = ring;
    Modes.root.add(g); r.mesh = g;
  }
  Modes.runes.push(r); ringFx(s.x, s.z, 3, c, .8, -1);
}
function hkRuneHome(r) { r.held = null; r.x = r.s.x; r.z = r.s.z; }
function hkRuneGone(r) { const i = Modes.runes.indexOf(r); if (i >= 0) Modes.runes.splice(i, 1); if (r.mesh && r.mesh.parent) r.mesh.parent.remove(r.mesh); }
function hkRuneGive(h, r) {
  hkRuneGone(r);
  const k = r.k, R = HK_RUNE[k]; h.rune = k; h.runeUntil = gameT + R.t;
  if (k === 'haste') { h.speedBuff = .6; h.speedBuffUntil = h.runeUntil; }
  else if (k === 'dd') { h.dmgBuff = 1; h.dmgBuffUntil = h.runeUntil; }
  else if (k === 'regen') h.regenUntil = h.runeUntil;
  else if (k === 'shield') { h.shieldHp = 300; h.shieldUntil = h.runeUntil; }
  else if (k === 'swift') h.cds[0] = 0;
  ringFx(h.x, h.z, 3.2, R.col, .7); burst(h.x, 1.6, h.z, R.col, 22, 5, .8); Snd.play('magic', h);
  const txt = t('rn_' + k) + ': ' + t('rd_' + k), css = '#' + R.col.toString(16).padStart(6, '0');
  if (h.isPlayer) announce(txt, css); else floatText(h.x, h.z, t('rn_' + k), css, .9);
}
function hkRunesTick() {
  if (gameT >= Modes.runeAt) {
    Modes.runeAt = gameT + 30; let any = false;
    for (const s of HK_RUNE_SPOTS) if (!Modes.runes.some(r => r.s === s)) { hkRuneSpawn(s); any = true; }
    if (any) announce(t('mi_rune'), '#bfe8ff');
  }
  for (const r of Modes.runes) if (r.held && !Modes.hooks.includes(r.held)) hkRuneHome(r);   // the hook that held it is gone
}
function hkRunesDraw() {
  if (HEADLESS || !Modes.runes) return;
  const tt = performance.now() / 1000;
  for (const r of Modes.runes) {
    if (!r.mesh) continue; const g = r.mesh;
    g.position.set(r.x, r.held ? 1.9 : .35 + Math.sin(tt * 2.2 + r.s.z) * .15, r.z);
    g.children[0].rotation.y = tt * 1.6; g.children[0].rotation.x = tt * .7;
    const ring = g.userData.ring; ring.visible = !r.held; ring.position.y = -1.05 - g.position.y; ring.scale.setScalar(1 + (tt * .8 % 1) * .6); ring.material.opacity = .55 * (1 - tt * .8 % 1);
  }
  // a glow round whoever carries a rune's power
  for (const h of units) {
    if (h.kind !== 'hero') continue;
    const on = h.alive && h.rune && gameT < h.runeUntil;
    if (on && !h._rg) { h._rg = glow(HK_RUNE[h.rune].col, 4, .5); h._rgk = h.rune; Modes.root.add(h._rg); }
    if (h._rg && (!on || h._rgk !== h.rune)) { h._rg.parent && h._rg.parent.remove(h._rg); h._rg = null; }
    if (h._rg) { h._rg.position.set(h.x, 1.2, h.z); h._rg.material.opacity = .35 + .2 * Math.sin(tt * 6); }
  }
  if (Modes.fring) for (const c of Modes.fring.children) c.material.opacity = .3 + .14 * Math.sin(tt * 2);
}
// ---- the bots' eyes: a hook flying their way is seen after a reaction time that shrinks on harder settings ----
function hkInBounds(u, x, z) {
  const s = Math.sign(u.x) || 1; return { x: s * clamp(Math.abs(x) * (Math.sign(x) === s ? 1 : -1), HK.rw + .6, HK.rw + HK.iw - 1), z: clamp(z, -HK.hz + 1, HK.hz - 1) };
}
function hkDodges() {
  for (const P of Modes.hooks) {
    if (!P.pts || P.back) continue;
    for (const u of units) {
      if (u.kind !== 'hero' || !u.alive || u.team === P.h.team || u.isPlayer || u.pull || u.chan || (u._dg && u._dg.P === P)) continue;
      const rx = u.x - P.x, rz = u.z - P.z, along = rx * P.dx + rz * P.dz, side = rx * P.dz - rz * P.dx;
      if (along < -.5 || along > P.len - P.out + 1.5 || Math.abs(side) > u.r + P.w + .8) continue;
      const sk = u.team ? diff.cast : .7;
      u._dg = { P, at: gameT + .08 + (1 - sk) * .32 + rand(0, .1), ok: Math.random() < .2 + sk * .75, sg: side ? Math.sign(side) : (Math.random() < .5 ? 1 : -1) };
    }
  }
  for (const u of units) {
    const g = u._dg; if (!g || g.done || gameT < g.at) continue; g.done = true;
    const P = g.P; if (!u.alive || u.pull || P.back || !Modes.hooks.includes(P)) continue;
    const eta = ((u.x - P.x) * P.dx + (u.z - P.z) * P.dz) / P.spd;
    // too late to step aside: raise a stone wall between, if one is bought and ready
    if (eta < .55 && eta > .15 && hkI(u, 'wall') && u.cds[1] <= 0 && Math.random() < .75) { castAbility(u, 1, u.x - P.dx * 2.4, u.z - P.dz * 2.4); continue; }
    if (!g.ok) continue;
    const d = u.r + P.w + 2.2, side = (s) => hkInBounds(u, u.x + P.dz * s * d, u.z - P.dx * s * d);
    let a = side(g.sg), b = side(-g.sg);
    const off = p => Math.abs((p.x - P.x) * P.dz - (p.z - P.z) * P.dx);
    const go = off(a) >= off(b) - .5 ? a : b;
    setGoal(u, go.x, go.z, true); u.target = null; u._dodgeUntil = gameT + .55;
  }
}
// would a mate of h stand in the way of a hook thrown at t? (the first body on the line is the one caught)
function hkBlocked(h, t, w, skip) {
  const dx = t.x - h.x, dz = t.z - h.z, d = Math.hypot(dx, dz) || 1, ux = dx / d, uz = dz / d;
  for (const u of units) {
    if (u.kind !== 'hero' || !u.alive || u === h || u === skip || u.team !== h.team) continue;
    const rx = u.x - h.x, rz = u.z - h.z, a = rx * ux + rz * uz;
    if (a > 0 && a < d && Math.abs(rx * uz - rz * ux) < u.r + w) return true;
  }
  return false;
}
const HK_SLOTK = [null, 'wall', 'keg', 'grip'];
const KIT_HOOK = {
  ab: null,
  lvl: (h, i) => i === 0 ? kitLvl(h, 0) : hkI(h, HK_SLOTK[i]),
  fn: [
    // the thrower winds up for a moment (Hook_Throw clip), then the hook flies from his hand
    (h, L, dx, dz) => { const P = { h, L, x: h.x, z: h.z, dx, dz, wait: .26, out: 0, len: hookLen(h), spd: hookSpd(h), dmg: hookDmg(h), w: hookW(h), back: false, caught: null, pts: null, pcol: h.pcol }; h.face = Math.atan2(dx, dz); h.path = null; h.goal = null; h.target = null; hookFx(P); Modes.hooks.push(P); if (hkRune(h, 'swift')) h.cds[0] *= .4; },
    (h, L, dx, dz, dd, tx, tz) => hkWall(h, L, dx, dz, tx, tz),
    (h, L) => hkKeg(h, L),
    (h, L, dx, dz, dd, tx, tz) => hkGrip(h, L, tx, tz),
  ],
};
// ---------- fire ring ----------
const KIT_FIRE = {
  ab: null, lvl: kitLvl,
  fn: [
    (h, L, dx, dz) => {
      linear(h, dx, dz, { speed: 34, max: 22 + 2 * L, w: 1.15, col: 0xff6a2a, size: .5, stretch: 1.5, onHit: (u, p) => { if (u.kind !== 'hero') return; dealDamage(h, u, 30 + 10 * L, 'pure'); mPush(u, p.dx, p.dz, 23 + 3 * L, h); burst(u.x, 1.5, u.z, 0xff7a2a, 22, 9, .6); Snd.play('boom', u); } });
      Snd.play('shoot', h);
    },
    (h, L, dx, dz, dd) => { const len = Math.min(9 + L, Math.max(3, dd)); blinkTo(h, h.x + dx * len, h.z + dz * len); h.kb = null; ringFx(h.x, h.z, 2.5, 0xffd08a, .4); Snd.play('whoosh', h); },
    (h, L) => { for (const u of mFoes(h)) if (mDist(u, h) < 6.5) { dealDamage(h, u, 20 + 8 * L, 'pure'); mPush(u, u.x - h.x, u.z - h.z, 25 + 2 * L, h); } ringFx(h.x, h.z, 6.8, 0xffb15a, .5); discFx(h.x, h.z, 6.5, 0xffb15a, .4, .25); Snd.play('boom', h); },
    (h, L, dx, dz, dd, tx, tz) => {
      ringFx(tx, tz, 4.5, 0xff4a2a, 1.05); discFx(tx, tz, 4.5, 0xff4a2a, 1, .2);
      after(1, () => { for (const u of units) if (u.kind === 'hero' && u.alive && u.team !== h.team && Math.hypot(u.x - tx, u.z - tz) < 4.8) { dealDamage(h, u, 80 + 30 * L, 'pure'); mPush(u, u.x - tx, u.z - tz, 30, h); } burst(tx, 2, tz, 0xff8a3c, 50, 14, .9); ringFx(tx, tz, 5.5, 0xffe08a, .5); shake = Math.max(shake, .4); Snd.play('boom'); });
    },
  ],
};
// ---------- soul duel ----------
function soulBlast(h, L, dx, dz, dist) {
  const x = h.x + dx * dist, z = h.z + dz * dist;
  for (const u of units) if (u.alive && u.team !== h.team && !u.isBld && u.kind !== 'fount' && Math.hypot(u.x - x, u.z - z) < 3.2 + u.r * .4) dealDamage(h, u, 80 + 32 * L, 'magic');
  burst(x, 1, z, 0x7a1d3a, 26, 8, .6); burst(x, 1.5, z, 0x1a0a12, 18, 5, .8); ringFx(x, z, 3.3, 0xc0304f, .45); discFx(x, z, 3.2, 0x40101e, .45, .35); Snd.play('boom', h);
}
const KIT_SOUL = {
  ab: null, lvl: kitLvl,
  fn: [
    (h, L, dx, dz) => soulBlast(h, L, dx, dz, 4.5),
    (h, L, dx, dz) => soulBlast(h, L, dx, dz, 9.5),
    (h, L, dx, dz) => soulBlast(h, L, dx, dz, 14.5),
    (h, L) => {
      ringFx(h.x, h.z, 3, 0x9b4dff, 1); burst(h.x, 2, h.z, 0x2a0d3a, 30, 3, 1);
      after(.9, () => {
        if (!h.alive) return; const n = 16, dmg = 50 + 25 * L + 4 * (h.souls || 0);
        for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2; linear(h, Math.cos(a), Math.sin(a), { speed: 30, max: 17, w: 1.2, pierce: true, col: 0x9b4dff, size: .4, stretch: 3, onHit: (u) => dealDamage(h, u, dmg, 'magic') }); }
        Snd.play('magic', h); shake = Math.max(shake, .3);
      });
    },
  ],
};
function buildKits() {
  KIT_HOOK.ab = kitAb([['Q', 'k_hook', t('k_hook_d'), 'chain', 'dir', 26, 6, 40, 'dmg'], ['W', 'hs_wall', t('hd_wall'), 'totem', 'point', 12, 20, 0, 'buff'], ['E', 'hs_keg', t('hd_keg'), 'trap', 'self', 0, 15, 0, 'dmg'], ['R', 'hs_grip', t('hd_grip'), 'boulder', 'point', 13, 14, 0, 'ult']]);
  KIT_HOOK.ab[0].img = 'assets/skills/zanjir_0.webp';   // the painted hook picture; the item slots draw their icons
  KIT_FIRE.ab = kitAb([['Q', 'k_ball', t('k_ball_d'), 'fire', 'dir', 24, 3.2, 20, 'dmg'], ['W', 'k_jump', t('k_jump_d'), 'dash', 'blink', 10, 9, 30, 'escape'], ['E', 'k_wave', t('k_wave_d'), 'wind', 'self', 6.5, 10, 40, 'dmg'], ['R', 'k_star', t('k_star_d'), 'meteor', 'point', 18, 20, 70, 'ult']]);
  KIT_SOUL.ab = kitAb([['Q', 'k_near', t('k_blast_d', { d: 4.5 }), 'curse', 'dir', 4.5, 7, 60, 'dmg'], ['W', 'k_mid', t('k_blast_d', { d: 9.5 }), 'skull', 'dir', 9.5, 7, 60, 'dmg'], ['E', 'k_far', t('k_blast_d', { d: 14.5 }), 'ghost', 'dir', 14.5, 7, 60, 'dmg'], ['R', 'k_cry', t('k_cry_d'), 'soul', 'self', 17, 40, 150, 'ult']]);
}

// ---------- arena building ----------
function mFloor(root, w, d, col) { const f = mesh(new T.BoxGeometry(w, 1, d), M(col), 0, -.5, 0, false); root.add(f); return f; }
function mRock(root, x, z, s, col = 0x6d6a66) { const r = mesh(GC('mrock', () => new T.DodecahedronGeometry(1, 0)), M(col), x, s * .35, z); r.scale.set(s, s * .8, s); r.rotation.set(rand(0, 3), rand(0, 3), rand(0, 3)); root.add(r); }
function mTree(root, x, z, s) {
  const g = new T.Group(); g.add(mesh(GC('mtr1', () => G.cyl(.25, .35, 2, 6)), M(0x5a3d26), 0, 1, 0)); g.add(mesh(GC('mtr2', () => G.cone(1.5, 3.2, 7)), M(0x2f6b3a), 0, 3.4, 0)); g.add(mesh(GC('mtr3', () => G.cone(1.1, 2.4, 7)), M(0x3c8048), 0, 4.6, 0));
  g.position.set(x, 0, z); g.scale.setScalar(s); g.rotation.y = rand(0, 6); root.add(g);
}
function mBorder(root, w, d, step, tree) {
  for (let x = -w / 2; x <= w / 2; x += step) for (const z of [-d / 2, d / 2]) (tree && Math.random() < .5 ? mTree : mRock)(root, x + rand(-1, 1), z + rand(-1.5, 1.5), rand(1.1, 1.9));
  for (let z = -d / 2; z <= d / 2; z += step) for (const x of [-w / 2, w / 2]) (tree && Math.random() < .5 ? mTree : mRock)(root, x + rand(-1.5, 1.5), z + rand(-1, 1), rand(1.1, 1.9));
}
// ---------- the Hook Clash field: a scene built and baked in Blender (tools/blender/arena_hook.py) ----------
// assets/arena_hook.glb holds the terrain and the props (rocks, trees, shrine, totems, a player-spot disc, colours baked
// into the vertices); hook_albedo.webp is the terrain colour with its sky occlusion, hook_normal.webp an object-space normal map
const ARENA_ASSET = {};
function loadArena(id) {
  if (id !== 'hook' || HEADLESS || !T.GLTFLoader) return Promise.resolve();
  const A = ARENA_ASSET[id] || (ARENA_ASSET[id] = {});
  if (A.p) return A.p;
  const tex = (f, srgb) => new Promise(res => new T.TextureLoader().load('assets/' + f, t => {
    t.flipY = false; if (srgb) t.colorSpace = T.SRGBColorSpace; t.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy()); res(t);
  }, undefined, () => res(null)));
  const glb = new Promise(res => new T.GLTFLoader().load(glbUrl('arena_' + id), res, undefined, () => res(null)));
  return A.p = Promise.all([glb, tex('hook_albedo.webp', true), tex('hook_normal.webp', false)]).then(([g, alb, nrm]) => { if (g && alb && nrm) Object.assign(A, { scene: g.scene, alb, nrm }); });
}
// a sky-to-ground gradient for image-based light, so metal, wet stone and water have something to reflect
let hookEnvTex = null;
function hookEnv() {
  if (hookEnvTex || HEADLESS) return hookEnvTex;
  const s = new T.Scene(), g = new T.SphereGeometry(50, 32, 16), c = [], p = g.attributes.position;
  const top = new T.Color(0x7fa6d4), hor = new T.Color(0xdfe2d6), bot = new T.Color(0x3c3426), k = new T.Color();
  for (let i = 0; i < p.count; i++) { const y = p.getY(i) / 50; k.copy(hor).lerp(y > 0 ? top : bot, Math.pow(Math.abs(y), y > 0 ? .6 : .35)); c.push(k.r, k.g, k.b); }
  g.setAttribute('color', new T.Float32BufferAttribute(c, 3));
  s.add(new T.Mesh(g, new T.MeshBasicMaterial({ vertexColors: true, side: T.BackSide })));
  const sunD = new T.Mesh(new T.SphereGeometry(3, 12, 8), new T.MeshBasicMaterial({ color: new T.Color(0xfff1d8).multiplyScalar(14) }));
  sunD.position.set(-30, 70, 40).setLength(44); s.add(sunD);
  const pm = new T.PMREMGenerator(renderer); hookEnvTex = pm.fromScene(s, .02).texture; pm.dispose();
  return hookEnvTex;
}
// the river: flowing ripples, fresnel sky, a sun glint, deeper colour in the middle and foam along the banks and the islet
function hookWater() {
  const m = new T.ShaderMaterial({
    transparent: true, depthWrite: false, fog: true,
    uniforms: T.UniformsUtils.merge([T.UniformsLib.fog, {
      uT: { value: 0 }, uSun: { value: new T.Vector3(-30, 70, 40).normalize() },
      uDeep: { value: new T.Color(0x0e2c33) }, uShallow: { value: new T.Color(0x3f6458) }, uSky: { value: new T.Color(0x7f98a6) },
    }]),
    vertexShader: `varying vec3 vW;
      #include <fog_pars_vertex>
      void main(){ vec4 w = modelMatrix * vec4(position, 1.); vW = w.xyz; vec4 mvPosition = viewMatrix * w; gl_Position = projectionMatrix * mvPosition;
      #include <fog_vertex>
      }`,
    fragmentShader: `uniform float uT; uniform vec3 uSun, uDeep, uShallow, uSky; varying vec3 vW;
      #include <fog_pars_fragment>
      float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float vn(vec2 p){ vec2 i = floor(p), f = fract(p); vec2 u = f * f * (3. - 2. * f);
        return mix(mix(hash(i), hash(i + vec2(1., 0.)), u.x), mix(hash(i + vec2(0., 1.)), hash(i + vec2(1., 1.)), u.x), u.y); }
      float wav(vec2 p){ vec2 fl = vec2(0., uT);
        return vn(p * vec2(.9, .45) + fl * .55) * .5 + vn(p * vec2(2.1, 1.2) + fl * 1.1 + 3.1) * .3 + vn(p * vec2(4.7, 3.3) + fl * 1.9 + 7.7) * .2; }
      void main(){
        vec2 p = vW.xz; float e = .12;
        vec3 n = normalize(vec3(wav(p - vec2(e, 0.)) - wav(p + vec2(e, 0.)), .55, wav(p - vec2(0., e)) - wav(p + vec2(0., e))));
        vec3 V = normalize(cameraPosition - vW);
        float fres = .04 + .96 * pow(1. - max(dot(n, V), 0.), 5.);
        float ax = abs(p.x), rs = length(p);
        float deep = smoothstep(6.3, 3.6, ax) * smoothstep(3.4, 5.4, rs);
        vec3 col = mix(uShallow, uDeep, deep);
        col = mix(col, uSky, clamp(fres * 1.2, 0., .45));   // far water at a low angle mirrors the sky, but never turns white
        vec3 H = normalize(uSun + V);
        col += pow(max(dot(n, H), 0.), 220.) * .55 * vec3(1., .95, .85);   // a soft sun glint, not a white sheet where the sun mirrors
        float f = vn(p * vec2(3., 1.4) + vec2(0., uT * 1.4)), f2 = vn(p * 7. + vec2(0., uT * 2.3));
        float foam = (smoothstep(5.5, 6.4, ax + (f - .5) * .9) + smoothstep(4.2, 3.5, rs + (f - .5) * .7)) * smoothstep(.3, .7, f * .7 + f2 * .3);
        col = mix(col, vec3(.85, .9, .88), clamp(foam, 0., 1.) * .8);
        gl_FragColor = vec4(col, clamp(mix(.42, .82, deep) + fres * .2 + foam * .45, 0., 1.));
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
        #include <fog_fragment>
      }`,
  });
  const w = new T.Mesh(new T.PlaneGeometry(HK.rw * 2 + 6, HK.hz * 2 + 14), m); w.rotation.x = -Math.PI / 2; w.position.y = -1.1; w.renderOrder = 2;
  return w;
}
function hookLook() {
  if (HEADLESS || hookLook.done) return; hookLook.done = true;
  const day = { fog: 0x334433, sky: 0xbfd4ee, ground: 0x4a4230, light: 0xfff0dc };
  MOOD.sun = MOOD.moon = day;
  sun.intensity = 1.9; hemi.intensity = .5; renderer.toneMappingExposure = 1.0; if (LOOK.key) LOOK.key.intensity = 1.1;
  scene.fog.near = 110; scene.fog.far = 240;
  if (typeof motes !== 'undefined' && motes) motes.visible = false;   // no fireflies or souls in daylight
}
function hookBaked(root, A) {
  const env = hookEnv(); hookLook();
  A.scene.traverse(o => {
    if (!o.isMesh) return;
    if (/Spot/.test(o.name)) { A.spot = o; o.visible = false; o.material = new T.MeshStandardMaterial({ color: 0x8a8070, roughness: .9, envMap: env, envMapIntensity: .5 }); o.receiveShadow = true; return; }
    if (/Terrain/.test(o.name)) {
      o.material = new T.MeshStandardMaterial({ map: A.alb, normalMap: A.nrm, normalMapType: T.ObjectSpaceNormalMap, roughness: .95, metalness: 0, envMap: env, envMapIntensity: .55 });
      o.castShadow = false; o.receiveShadow = true;
    } else {
      o.material = new T.MeshStandardMaterial({ vertexColors: true, roughness: /Rock|Shrine/.test(o.name) ? .82 : .9, metalness: 0, envMap: env, envMapIntensity: .5 });
      o.castShadow = !(IS_TOUCH && /Tree/.test(o.name)); o.receiveShadow = true;   // phones: the forest's shadows are left out
    }
  });
  root.add(A.scene);
  if (root.children[0] && root.children[0].geometry && root.children[0].geometry.type === 'PlaneGeometry') root.children[0].position.y = -9;
  const w = hookWater(); root.add(w); Modes.water = w;
  // the shrine's floating amber crystal
  const cr = new T.Mesh(new T.OctahedronGeometry(.42, 0), new T.MeshStandardMaterial({ color: 0xffc860, emissive: 0xff9a2a, emissiveIntensity: 1.6, roughness: .2, metalness: .1 }));
  cr.scale.y = 1.7; cr.position.set(0, 1.95, 0); root.add(cr); Modes.crystal = cr;
  const sg = glow(0xffc870, 3, .4); sg.position.set(0, 1.95, 0); root.add(sg);
  return A.spot;
}
const ARENA = {
  hook(root) {
    const A = ARENA_ASSET.hook, baked = A && A.scene ? hookBaked(root, A) : null;
    const RW = HK.rw, X1 = HK.rw + HK.iw, HZ = HK.hz;
    if (!(A && A.scene)) {
    // grass islands, one per team
    for (const s of [-1, 1]) {
      root.add(mesh(new T.BoxGeometry(HK.iw, 2, HZ * 2), M(0x4f7f32), s * (RW + HK.iw / 2), -1, 0, false));
      for (let k = 0; k < 14; k++) { const p = new T.Mesh(new T.CircleGeometry(rand(1.5, 3.5), 7), new T.MeshBasicMaterial({ color: 0x5d8e3a, transparent: true, opacity: .45, depthWrite: false })); p.rotation.x = -Math.PI / 2; p.position.set(s * rand(RW + 2, X1 - 2), .02, rand(-HZ + 2, HZ - 2)); root.add(p); }
    }
    // the high dirt ground round everything, with darker green corners
    const dirt = M(0x9c7b4c);
    root.add(mesh(new T.BoxGeometry(40, 5, HZ * 2 + 80), dirt, -(X1 + 20), .5, 0, false));
    root.add(mesh(new T.BoxGeometry(40, 5, HZ * 2 + 80), dirt, X1 + 20, .5, 0, false));
    root.add(mesh(new T.BoxGeometry(X1 * 2, 5, 40), dirt, 0, .5, -(HZ + 20), false));
    root.add(mesh(new T.BoxGeometry(X1 * 2, 5, 40), dirt, 0, .5, HZ + 20, false));
    for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { const c = mesh(new T.BoxGeometry(20, .3, 20), M(0x3c6a2c), x * (X1 + 14), 3.1, z * (HZ + 14), false); root.add(c); for (let k = 0; k < 5; k++) mTree(root, x * (X1 + rand(6, 22)), z * (HZ + rand(6, 22)), rand(1.2, 1.9)); }
    // the cliff tops get a band of light earth, like a worn path round the arena
    for (const s of [-1, 1]) root.add(mesh(new T.BoxGeometry(5, .2, HZ * 2 + 6), M(0xb8996a), s * (X1 + 3.5), 3.05, 0, false));
    for (const s of [-1, 1]) root.add(mesh(new T.BoxGeometry(X1 * 2 + 12, .2, 5), M(0xb8996a), 0, 3.05, s * (HZ + 3.5), false));
    // the river: a sunken bed of violet stone under clear water
    root.add(mesh(new T.BoxGeometry(RW * 2, 1, HZ * 2 + 6), M(0x6d6880), 0, -3, 0, false));
    for (let k = 0; k < 40; k++) { mRock(root, rand(-RW + 1, RW - 1), rand(-HZ, HZ), rand(.3, .8), 0x857f96); root.children[root.children.length - 1].position.y -= 2.55; }
    const riv = new T.Mesh(new T.PlaneGeometry(RW * 2, HZ * 2 + 6), new T.MeshBasicMaterial({ color: 0x5a7690, transparent: true, opacity: .42 })); riv.rotation.x = -Math.PI / 2; riv.position.y = -1.1; root.add(riv);
    Modes.water = riv;
    }
    // chain links for every hook in flight, plus the ghost chain and catch circle of the aiming line
    const lg = GC('mlink', () => { const g = new T.TorusGeometry(.17, .05, 4, 10); g.rotateX(Math.PI / 2); g.scale(1, 1, 1.5); return g; });
    const links = new T.InstancedMesh(lg, M(0xdfe3ea, { metalness: .5, emissive: 0x3a3e46 }), 1600); links.count = 0; links.frustumCulled = false; root.add(links); Modes.links = links;
    const ghost = new T.InstancedMesh(lg, new T.MeshBasicMaterial({ color: 0x9fe8ff, transparent: true, opacity: .55, depthWrite: false }), 80); ghost.count = 0; ghost.frustumCulled = false; root.add(ghost); Modes.alinks = ghost;
    // the shrine's healing ring: two arcs on the banks (the water between needs none)
    Modes.runes = []; Modes.runeAt = 10; Modes.walls = []; Modes.mines = [];
    if (!HEADLESS) {
      const th = Math.acos((HK.rw + .6) / HK.fr), fm = new T.MeshBasicMaterial({ color: 0x9dffb0, transparent: true, opacity: .42, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide });
      const fg = new T.Group();
      for (const a0 of [-th, Math.PI - th]) { const r = new T.Mesh(new T.RingGeometry(HK.fr - .3, HK.fr, 40, 1, a0, th * 2), fm); r.rotation.x = -Math.PI / 2; r.position.y = .12; fg.add(r); }
      root.add(fg); Modes.fring = fg;
    }
    const aring = new T.Mesh(new T.RingGeometry(.84, 1, 32), new T.MeshBasicMaterial({ color: 0x9fe8ff, transparent: true, opacity: .7, depthWrite: false })); aring.rotation.x = -Math.PI / 2; aring.visible = false; root.add(aring); Modes.aring = aring;
    if (!(A && A.scene)) {
    // saw-tooth earth banks dropping into the river
    const bank = M(0x8c6a40), bank2 = M(0x765631);
    for (const s of [-1, 1]) for (let z = -HZ; z <= HZ; z += 2.6) {
      const w = mesh(GC('hkbank', () => G.box(2.4, 2.6, 2.4)), (Math.round(z / 2.6) & 1) ? bank : bank2, s * (RW + .35), -1.3, z, false);
      w.rotation.y = Math.PI / 4; w.scale.set(1, 1, rand(.8, 1.2)); root.add(w);
    }
    // an islet with a little shrine in the middle of the river
    root.add(mesh(new T.CylinderGeometry(3.4, 3.8, 2.4, 8), M(0x857f96), 0, -1.6, 0, false));
    root.add(mesh(new T.BoxGeometry(2.4, 1.8, 2.4), M(0xd8c8a0), 0, .5, 0));
    root.add(mesh(G.cone(2.2, 1.8, 4), M(0xc0402e), 0, 2.3, 0)); root.children[root.children.length - 1].rotation.y = Math.PI / 4;
    const sg = glow(0xffd36a, 8, .8); sg.position.set(0, 1.5, 0); root.add(sg);
    }
    // a spot for each player, five a side, in each player's colour
    for (const s of [-1, 1]) HK.cols[s < 0 ? 0 : 1].forEach((col, k) => {
      const z = HK.slots[k], x = s * HK.spotX;
      if (baked) { const d = baked.clone(); d.visible = true; d.position.set(x, gy(x, z) + .02, z); d.rotation.set(0, k * 1.3, 0); root.add(d); }
      else root.add(mesh(GC('hkspot', () => G.cyl(1.4, 1.5, .12, 10)), M(0x3a4a2a), x, .04, z, false));
      const xm = baked ? new T.MeshStandardMaterial({ color: col, emissive: col, emissiveIntensity: .9, roughness: .5 }) : M(col, { emissive: col, emissiveIntensity: .5 });
      for (const a of [Math.PI / 4, -Math.PI / 4]) { const bar = mesh(GC(baked ? 'hkx2' : 'hkx', () => baked ? G.box(1.7, .06, .26) : G.box(2, .12, .4)), xm, x, baked ? .1 : .14, z, false); bar.rotation.y = a; root.add(bar); }
    });
    // totems along the outer edge of each island
    if (!baked) for (const s of [-1, 1]) for (const z of [-31, 0, 31]) {
      const g = new T.Group(); g.add(mesh(GC('hkt1', () => G.cyl(.35, .45, 4, 6)), M(0x5a3d26), 0, 2, 0)); g.add(mesh(GC('hkt2', () => G.box(1.1, .8, 1.1)), M(0x8a5a30), 0, 3.6, 0)); g.add(mesh(GC('hkt3', () => G.cone(.5, .9, 4)), M(0xd8c8a0), 0, 4.4, 0));
      g.position.set(s * (X1 - 1.2), 0, z); root.add(g);
    }
  },
  fire(root) {
    const lava = new T.Mesh(new T.CircleGeometry(70, 48), new T.MeshBasicMaterial({ color: 0xff5a1a })); lava.rotation.x = -Math.PI / 2; lava.position.y = -.45; root.add(lava);
    const disk = mesh(new T.CylinderGeometry(1, 1.04, 1.2, 56), M(0x51443b), 0, -.6, 0, false); root.add(disk); Modes.disk = disk;
    const rim = new T.Mesh(new T.RingGeometry(.97, 1.03, 64), new T.MeshBasicMaterial({ color: 0xffb15a, transparent: true, opacity: .8 })); rim.rotation.x = -Math.PI / 2; rim.position.y = .02; root.add(rim); Modes.rim = rim;
    for (let i = 0; i < 26; i++) { const a = i / 26 * 6.283; mRock(root, Math.cos(a) * 44, Math.sin(a) * 44, rand(2, 4), 0x2e2723); }
    for (let i = 0; i < 14; i++) { const g = glow(0xff7a2a, rand(5, 9), .5); g.position.set(rand(-40, 40), .2, rand(-40, 40)); root.add(g); }
  },
  soul(root) {
    mFloor(root, 96, 26, 0x5b4a3a);
    const lane = new T.Mesh(new T.PlaneGeometry(92, 10), new T.MeshBasicMaterial({ color: 0x7a6248, transparent: true, opacity: .55, depthWrite: false })); lane.rotation.x = -Math.PI / 2; lane.position.y = .03; root.add(lane);
    mBorder(root, 96, 26, 2.8, true);
    for (const tm of [0, 1]) { const x = tm ? 44 : -44; const p = mesh(GC('mgate', () => G.cyl(.8, 1, 6, 8)), M(0x3a3340), x, 3, -6); const q = mesh(GC('mgate', () => G.cyl(.8, 1, 6, 8)), M(0x3a3340), x, 3, 6); root.add(p); root.add(q); const g = glow(TEAM_COL[tm], 9, .7); g.position.set(x, 3, 0); root.add(g); }
  },
};

// ---------- the rules of each hero mode ----------
const RULES = {
  hook: {
    goal: 50,
    spawn(h, k) { const s = h.team ? 1 : -1; return { x: s * (HK.spotX + rand(-1, 1)), z: HK.slots[k % 5] + rand(-1, 1) }; },
    died(u) { if (u.kind === 'hero') u.deadUntil = gameT + 5; },
    bound(u) {
      const X1 = HK.rw + HK.iw - .8; u.z = clamp(u.z, -HK.hz + .8, HK.hz - .8);
      if (u.pull || u.toss) return;
      const s = Math.abs(u.x) < HK.rw + .5 ? (u._side || (u.team ? 1 : -1)) : Math.sign(u.x); u._side = s;
      u.x = s * clamp(Math.abs(u.x), HK.rw + .5, X1);
    },
    bounty(u) { return 40 + 8 * (u.level - 1); },
    shutdown: s => 20 * Math.min(5, s - 2),
    tick(dt) {
      for (const h of mHeroes()) {
        h.gold += 1.5 * dt;
        if (h.level > h._lvSeen) { h.hkp += h.level - h._lvSeen; h._lvSeen = h.level; if (h.isPlayer) floatText(h.x, h.z, t('hs_pt_up'), '#9fe8ff', 1); }
        if (h.k > h._kSeen) { h.hkp += h.k - h._kSeen; h._kSeen = h.k; }
      }
      // two hooks of different sides that meet knock each other back
      for (const h of mHeroes()) h.loopAnim = null;
      const out = Modes.hooks.filter(P => !P.back && P.pts);
      for (let i = 0; i < out.length; i++) for (let j = i + 1; j < out.length; j++) {
        const A = out[i], B = out[j];
        if (A.h.team !== B.h.team && !A.back && !B.back && (A.x - B.x) ** 2 + (A.z - B.z) ** 2 < (A.w + B.w) ** 2) {
          A.back = B.back = true; sparks((A.x + B.x) / 2, 2, (A.z + B.z) / 2, 0xffe08a, 18); Snd.play('hit');
          if (A.h.isPlayer || B.h.isPlayer) floatText((A.x + B.x) / 2, (A.z + B.z) / 2, t('mi_clash'), '#ffe08a', 1);
        }
      }
      for (let i = Modes.hooks.length - 1; i >= 0; i--) {
        const P = Modes.hooks[i], h = P.h; let done = !h.alive;
        const H = hkHand(h);
        if (!done && !P.pts) {  // still winding up
          P.wait -= dt; h.path = null; h.face = Math.atan2(P.dx, P.dz);
          if (P.wait > 0) continue;
          P.x = H.x; P.z = H.z; P.pts = [{ x: H.x, z: H.z }]; Snd.play('whoosh', h);
        }
        if (!done) {  // the hand end lays chain where the thrower walks, and takes it back in when he doubles back
          const pts = P.pts;
          if ((H.x - pts[0].x) ** 2 + (H.z - pts[0].z) ** 2 >= HK_STEP * HK_STEP) pts.unshift({ x: H.x, z: H.z });
          while (pts.length > 1 && (H.x - pts[1].x) ** 2 + (H.z - pts[1].z) ** 2 < HK_STEP * HK_STEP) pts.shift();
          // the chain is a rope: each link eases toward the middle of its neighbours, so a bend the thrower walks
          // into it softens into a smooth curve that runs out into the straight line the head flew
          const k = 1 - Math.exp(-dt * 7);
          for (let j = 1; j < pts.length - 1; j++) { const a = pts[j - 1], b = pts[j + 1], p = pts[j]; p.x += ((a.x + b.x) / 2 - p.x) * k; p.z += ((a.z + b.z) / 2 - p.z) * k; }
        }
        if (!done && !P.back) {
          const st = P.spd * dt, px = P.x, pz = P.z; P.x += P.dx * st; P.z += P.dz * st; P.out += st;
          const tip = P.pts[P.pts.length - 1]; if ((P.x - tip.x) ** 2 + (P.z - tip.z) ** 2 >= HK_STEP * HK_STEP) P.pts.push({ x: P.x, z: P.z });
          if (Modes.walls.length) hkWallBounce(P, px, pz);
          for (const u of units) if (u.kind === 'hero' && u.alive && u !== h && !u.toss && u !== P.slip && (u.x - P.x) ** 2 + (u.z - P.z) ** 2 < (u.r + P.w) ** 2) {
            const foe = u.team !== h.team;
            if (u.pull) {
              // two hooks of one side on the same foe tear him apart
              if (!foe || u.pull.h.team !== h.team) continue;
              P.back = true; dealDamage(h, u, u.hp + u.maxHp, 'pure'); burst(u.x, 2, u.z, 0xc0102a, 60, 12, 1); ringFx(u.x, u.z, 3, 0xff5a5a, .5);
              if (h.isPlayer || u.isPlayer || u.pull.h.isPlayer) { announce(t('mi_double'), '#ff5a5a'); shake = Math.max(shake, .7); } else floatText(u.x, u.z, t('mi_double'), '#ff7a7a', 1);
              Snd.play('boom', u); break;
            }
            if (foe && Math.random() < (hkI(u, 'cloak') ? .02 + .05 * hkI(u, 'cloak') : 0)) { P.slip = u; hkSlip(u, P); continue; }
            P.caught = u; P.back = true; u.pull = P; u.path = null; u.target = null; u.chan = null;
            if (foe) {
              const head = P.out >= P.len * .8, dmg = P.dmg * (head ? 2 : 1), hp0 = u.hp;
              dealDamage(h, u, dmg, 'pure'); sparks(u.x, 2, u.z, 0xff5a5a, 16);
              if (hkI(h, 'fang')) h.hp = Math.min(h.maxHp, h.hp + (hp0 - Math.max(0, u.hp)) * (.15 + .05 * hkI(h, 'fang')));
              if (head) { burst(u.x, 2, u.z, 0xc0102a, 40, 10, .8); if (h.isPlayer || u.isPlayer) announce(t('mi_head'), '#ff5a5a'); else floatText(u.x, u.z, t('mi_head'), '#ff7a7a', .9); }
              if (h.isPlayer || u.isPlayer) shake = Math.max(shake, head ? .6 : .35);
            } else ringFx(u.x, u.z, 2, 0x9dffb0, .5);
            Snd.play('hit', u); break;
          }
          // a rune floating in the river rides home on the hook
          if (!P.back) for (const r of Modes.runes) if (!r.held && (r.x - P.x) ** 2 + (r.z - P.z) ** 2 < (P.w + .9) ** 2) { r.held = P; P.rune = r; P.back = true; Snd.play('gold', h); break; }
          // the chain stops at the cliffs round the arena
          if (P.out >= P.len || Math.abs(P.x) > HK.rw + HK.iw || Math.abs(P.z) > HK.hz) { if (P.out < P.len) sparks(P.x, 2, P.z, 0xd8c8a0, 6); P.back = true; }
        } else if (!done) {
          // the head runs back along the chain it laid, so whoever it holds follows the same bent path
          h.loopAnim = 'Haul';
          let st = P.spd * .9 * dt;
          while (st > 0) {
            const last = P.pts.length > 1, tg = last ? P.pts[P.pts.length - 1] : H, dx = tg.x - P.x, dz = tg.z - P.z, d = Math.hypot(dx, dz);
            if (d <= st) { P.x = tg.x; P.z = tg.z; st -= d; if (last) P.pts.pop(); else { done = true; break; } }
            else { P.x += dx / d * st; P.z += dz / d * st; st = 0; }
          }
          if (P.pts.length <= 1 && Math.hypot(H.x - P.x, H.z - P.z) < 1.2) done = true;
          if (P.caught) {
            const c = P.caught;
            if (!c.alive) { c.pull = null; P.caught = null; }
            else {
              const moved = Math.hypot(P.x - c.x, P.z - c.z); c.x = P.x; c.z = P.z; c.stunUntil = Math.max(c.stunUntil, gameT + .15);
              if (c.team !== h.team && hkI(h, 'barb') && moved > 0) { dealDamage(h, c, moved * (2 + 2.5 * hkI(h, 'barb')), 'pure', true); if (Math.random() < dt * 10) sparks(c.x, 1.4, c.z, 0xc0304f, 2); }
            }
          }
        }
        if (P.rune) { P.rune.x = P.x; P.rune.z = P.z; }
        if (done) { if (P.rune) { if (h.alive) hkRuneGive(h, P.rune); else hkRuneHome(P.rune); } if (P.caught) { P.caught._side = Math.sign(P.caught.x) || P.caught._side; } hookDrop(P); Modes.hooks.splice(i, 1); continue; }
      }
      hkRunesTick(); hkDodges(); hkMinesTick();
      for (let i = Modes.walls.length - 1; i >= 0; i--) { const W = Modes.walls[i]; if (W.hp > 0 && gameT > W.until) hkWallGone(W); if (W.hp <= 0) Modes.walls.splice(i, 1); else if (W.mesh) W.mesh.position.y = Math.min(0, -2.5 + (gameT - W.born) * 9); }
      for (const h of mHeroes()) {
        if (!h.alive) { h.chan = null; h.toss = null; h.y = 0; continue; }
        if (h.toss) hkTossTick(h, dt); else hkWallPush(h);
        h.speed = h._spd0 * (1 + .07 * hkI(h, 'boots'));
        if (h.kit && h.kit.ab) h.kit.ab[0].range = hookLen(h);
        if (gameT < (h.salveUntil || 0)) { h.hp = Math.min(h.maxHp, h.hp + h.maxHp * .028 * dt); if (Math.random() < dt * 4) burst(h.x, 1.3, h.z, 0x7dff8a, 1, 1.2, .6); }
        h.mana = h.maxMana;   // mana never runs out in this mode: the cooldowns are the only limit
        // the shrine mends whoever stands in its ring, a little; a healing rune a lot
        const fr = h.x * h.x + h.z * h.z < HK.fr * HK.fr && !h.pull, rg = gameT < (h.regenUntil || 0);
        if (fr || rg) {
          h.hp = Math.min(h.maxHp, h.hp + h.maxHp * ((fr ? .025 : 0) + (rg ? .09 : 0)) * dt);
          if (Math.random() < dt * 3) burst(h.x, 1.3, h.z, rg ? 0x5aff7a : 0x9dffb0, 2, 1.5, .6);
        }
      }
      if (kills[0] >= this.goal || kills[1] >= this.goal) Modes.finish(kills[0] >= this.goal ? 0 : 1);
      else if (gameT > 900) Modes.finish(kills[0] === kills[1] ? 1 - player.team : kills[0] > kills[1] ? 0 : 1);
    },
    // the camera leans toward the river so the far bank stays in sight
    frame() { if (player && !CAM_FREE) { camPeek = { x: player.x * .45, z: player.z }; } HKSHOP.refresh(); hkDraw(); hkRunesDraw(); },
    info() { return t('mi_hook', { k: this.goal }); },
    bot(h) {
      if (Math.random() < .3) HKSHOP.bot(h);
      if (gameT < (h._dodgeUntil || 0) || h.toss) return;
      const side = h.team ? 1 : -1, mySide = u => Math.sign(u.x) === side, mine = mySide(h), ab = abOf(h), sk = h.team ? diff.cast : .7;
      const ready = i => h.cds[i] <= 0 && h.mana >= ab[i].mana, roll = p => Math.random() < p;
      const foes = mFoes(h), mates = mHeroes(h.team).filter(a => a.alive && a !== h), byDist = l => l.sort((a, b) => mDist(a, h) - mDist(b, h));
      const len = hookLen(h), spd = hookSpd(h), w = hookW(h), hooking = Modes.hooks.some(P => P.h === h);
      const throwAt = (u, skip) => { const p = mLead(h, u, spd); if (Math.hypot(p.x - h.x, p.z - h.z) > len + .3 || hkBlocked(h, p, w, skip)) return false; return castAbility(h, 0, p.x, p.z); };
      // the grip throws a foe deep into our bank, where the rest of us wait; a keg at our feet for whoever closes in
      const brawl = f => {
        const d = mDist(f, h); h.target = f;
        if (d < 3.5 && ready(3) && roll(.4 + sk * .5)) { castAbility(h, 3, side * (HK.rw + HK.iw - 4), clamp(h.z + rand(-4, 4), -HK.hz + 3, HK.hz - 3)); return; }
        if (d < 6 && ready(2) && roll(.5)) castAbility(h, 2, h.x, h.z);
      };
      // dragged onto the enemy bank: fight whoever is near, or run to the water's edge so a mate can hook us home
      if (!mine) {
        const f = foes.filter(f => !mySide(f) && !f.pull && mDist(f, h) < 8).sort((a, b) => a.hp / a.maxHp - b.hp / b.maxHp)[0];
        if (f && (h.hp > h.maxHp * .35 || mDist(f, h) < 2.8)) { brawl(f); return; }
        h.target = null; setGoal(h, -side * (HK.rw + .7), clamp(h.z + rand(-2, 2), -HK.hz + 3, HK.hz - 3), true); return;
      }
      // an enemy dragged onto our bank: everyone near closes in, and the far ones haul him nearer
      const intr = byDist(foes.filter(f => mySide(f) && !f.pull))[0];
      if (intr && mDist(intr, h) < 22) {
        if (mDist(intr, h) > 7 && ready(0) && !hooking && roll(.45 + sk * .45) && throwAt(intr)) return;
        brawl(intr); return;
      }
      h.target = null;
      // a mate stranded on the enemy bank: hook him home, walking to the water first if he is out of reach
      const lost = byDist(mates.filter(a => !mySide(a) && !a.pull))[0];
      if (lost) {
        const d = mDist(lost, h);
        if (ready(0) && !hooking && d < len - .4) { if (roll(.5 + sk * .45) && throwAt(lost, lost)) return; }
        else if (h.cds[0] < 2.5 && !hooking) { setGoal(h, side * (HK.rw + 1.1), clamp(lost.z + rand(-2, 2), -HK.hz + 2, HK.hz - 2), true); return; }
      }
      // the best throw on offer: a foe standing still or stunned, one the hook can finish, one at the far end of the
      // chain where it hits twice as hard; or a rune nobody on our side is already going for
      if (ready(0) && !hooking) {
        if (ready(2) && roll(.35) && !Modes.mines.some(m => m.h === h && Math.hypot(m.x - h.x, m.z - h.z) < 3)) castAbility(h, 2, h.x, h.z);
        let best = null, bs = 0, bu = null;
        for (const f of foes) {
          if (f.pull || mySide(f)) continue;
          const d = mDist(f, h); if (d > len + 1) continue;
          const v = Math.hypot(f.vx || 0, f.vz || 0), far = d >= len * .8, dmg = hookDmg(h) * (far ? 2 : 1);
          const s = 1 + (v < 1 ? 1.1 : 0) + (f.stunned() || f.chan ? 1.6 : 0) + (far ? .7 : 0) + (f.hp <= dmg ? 2.5 : 1 - f.hp / f.maxHp) - d / len * .4 + (f.isPlayer ? .2 : 0);
          if (s > bs) { bs = s; best = f; bu = f; }
        }
        for (const r of Modes.runes || []) {
          if (r.held || Modes.hooks.some(P => P.h.team === h.team && !P.back && P.pts && Math.abs((r.x - P.x) * P.dz - (r.z - P.z) * P.dx) < 1.5)) continue;
          const d = Math.hypot(r.x - h.x, r.z - h.z); if (d > len - .3) continue;
          const s = 1.7 - d / len * .3; if (s > bs) { bs = s; best = r; bu = null; }
        }
        if (best && roll(.25 + sk * .55 + bs * .08)) {
          if (bu ? throwAt(bu) : !hkBlocked(h, best, w) && castAbility(h, 0, best.x + rand(-.4, .4) * (1 - sk), best.z + rand(-.4, .4) * (1 - sk))) return;
        }
      }
      // where to stand: low on life, the shrine's ring (or out of reach if foes are waiting there); hook ready, up at
      // the water to threaten; hook spent, back out of the enemy's reach; never a straight walk for long while a foe can throw
      if (h.path && gameT < (h._walkUntil || 0)) return;
      const danger = foes.some(f => !f.pull && f.cds[0] < .8 && mDist(f, h) < hookLen(f) + 1.5);
      const lane = HK.slots[Math.max(0, mHeroes(h.team).indexOf(h)) % 5];
      let x, z;
      if (h.hp < h.maxHp * .4) {
        if (danger && ready(1) && roll(.5)) { const f = byDist(foes.filter(f => f.cds[0] < .8))[0]; if (f) castAbility(h, 1, lerp(h.x, f.x, .2), lerp(h.z, f.z, .2)); }
        const hot = foes.filter(f => !mySide(f) && Math.abs(f.z) < 12 && f.cds[0] < 1).length;
        x = side * (HK.rw + (hot > 1 ? 9 : 2.5 + rand(0, 3))); z = hot > 1 ? clamp(h.z, -HK.hz + 3, HK.hz - 3) : rand(-5, 5);
      } else {
        const reach = h.cds[0] < 1.3;
        const rn = (Modes.runes || []).find(r => !r.held && Math.abs(r.z - h.z) < 18);
        x = side * (HK.rw + (reach ? rand(1.2, 4.5) : rand(6.5, 12)));
        z = rn && reach ? lerp(h.z, rn.z, .7) : lane + rand(-7, 7);
        if (danger) z = h.z + rand(2.5, 6) * (roll(.5) ? 1 : -1);
      }
      setGoal(h, x, clamp(z, -HK.hz + 2.5, HK.hz - 2.5), true); h._walkUntil = gameT + (danger ? rand(.35, .9) : rand(1.1, 2.4));
    },
  },
  fire: {
    R: 27, round: 0, score: [0, 0], between: 0, roundT: 0,
    spawn(h, k) { const n = Modes.def.n, a = (h.team ? 0 : Math.PI) + (k - (n - 1) / 2) * .42; return { x: Math.cos(a) * 17, z: Math.sin(a) * 17 }; },
    died(u) { if (u.kind === 'hero') u.deadUntil = 1e9; },
    bound(u) { const d = Math.hypot(u.x, u.z); if (d > 42) { u.x *= 42 / d; u.z *= 42 / d; } },
    floor(x, z) { return x * x + z * z > this.R * this.R ? -.35 : 0; },
    start() {
      this.round++; this.R = 27; this.roundT = 0; this.between = 0;
      for (const tm of [0, 1]) mHeroes(tm).forEach((h, k) => { Modes.revive(h, k); });
      for (const p of projs) if (p.mesh) scene.remove(p.mesh); projs.length = 0;
      announce(t('mi_round', { r: this.round }) + ' · ' + t('mi_fight'), '#ffd08a'); Snd.play('horn');
    },
    tick(dt) {
      if (this.between) { if (gameT >= this.between) this.start(); return; }
      this.roundT += dt; this.R = Math.max(8, 27 - Math.max(0, this.roundT - 12) * .42);
      for (const u of mHeroes()) {
        if (!u.alive || Math.hypot(u.x, u.z) <= this.R) continue;
        const src = u.lastPush && gameT - u.lastPush.t < 6 && u.lastPush.h.alive ? u.lastPush.h : null;
        dealDamage(src, u, u.maxHp * .16 * dt, 'pure', true);
        if (Math.random() < dt * 14) burst(u.x, .5, u.z, 0xff7a2a, 3, 3, .5);
        if (u.isPlayer && !this.warned) { this.warned = true; announce(t('mi_lava'), '#ff8a5a'); setTimeout(() => this.warned = false, 3000); }
      }
      const a0 = mHeroes(0).some(h => h.alive), a1 = mHeroes(1).some(h => h.alive);
      if (a0 && a1) return;
      if (a0 || a1) { const w = a0 ? 0 : 1; this.score[w]++; announce(t('mi_round_win', { team: TEAM_NAME[w] }), TEAM_CSS[w]); }
      else announce(t('mi_draw'), '#ddd');
      if (this.score[0] >= 3 || this.score[1] >= 3) Modes.finish(this.score[0] >= 3 ? 0 : 1);
      else this.between = gameT + 3.5;
    },
    frame() { if (Modes.disk) { Modes.disk.scale.set(this.R, 1, this.R); Modes.rim.scale.set(this.R, this.R, 1); } },
    info() { return t('mi_fire', { r: this.round, a: this.score[0], b: this.score[1] }); },
    bot(h) {
      const R = this.R, dc = Math.hypot(h.x, h.z), ab = KIT_FIRE.ab, ok = i => h.cds[i] <= 0 && h.mana >= ab[i].mana && Math.random() < (h.team ? diff.cast : .7) + .2;
      if (dc > R - 1.2) { if (dc > R && h.cds[1] <= 0 && h.mana >= ab[1].mana) castAbility(h, 1, h.x * .2, h.z * .2); setGoal(h, h.x * .3, h.z * .3, true); h.target = null; return; }
      const f = mFoes(h).sort((a, b) => mDist(a, h) - mDist(b, h))[0]; if (!f) return;
      const d = mDist(f, h);
      if (d < 5.5 && ok(2)) { castAbility(h, 2, h.x, h.z); return; }
      if (d < 23 && ok(0)) { const p = mLead(h, f, 34); castAbility(h, 0, p.x, p.z); return; }
      if (d < 17 && ok(3)) { const p = mLead(h, f, 18); castAbility(h, 3, p.x, p.z); return; }
      let px = f.x + (h.x - f.x) / (d || 1) * 10 + rand(-3, 3), pz = f.z + (h.z - f.z) / (d || 1) * 10 + rand(-3, 3);
      const pd = Math.hypot(px, pz), lim = R * .62; if (pd > lim) { px *= lim / pd; pz *= lim / pd; }
      setGoal(h, px, pz, true); h.target = d < h.range + 2 ? f : null;
    },
  },
  soul: {
    goal: 15, nextWave: 3,
    spawn(h, k) { return { x: (h.team ? 41 : -41) + rand(-1, 1), z: (k - 1) * 3.5 }; },
    died(u) {
      if (u.kind === 'hero') { u.deadUntil = gameT + 6; const kk = u.lastHitBy && u.lastHitBy.kind === 'hero' && u.lastHitBy.team !== u.team ? u.lastHitBy : null; u.souls = Math.floor((u.souls || 0) / 2); if (kk) kk.souls = Math.min(36, (kk.souls || 0) + 4); }
      else if (u.kind === 'creep' && u.lastHitBy && u.lastHitBy.kind === 'hero' && u.lastHitBy.team !== u.team) { const k = u.lastHitBy; k.souls = Math.min(36, (k.souls || 0) + 1); if (k.isPlayer) floatText(u.x, u.z, '+1', '#c9a8ff', .8); }
    },
    bound(u) { u.x = clamp(u.x, -46, 46); u.z = clamp(u.z, -10.5, 10.5); },
    tick(dt) {
      if (gameT >= this.nextWave) {
        this.nextWave += 24;
        for (const tm of [0, 1]) ['melee', 'melee', 'melee', 'ranged'].forEach((type, i) => {
          const st = type === 'melee' ? { hp: 300, dmg: 19, range: 2, r: .85, bounty: 30, xpv: 34, atkCd: 1 } : { hp: 220, dmg: 25, range: 10, r: .8, bounty: 36, xpv: 40, atkCd: 1.1 };
          const sc = 1 + gameT / 600, lz = rand(-4, 4);
          spawnUnit({ kind: 'creep', ctype: type, team: tm, lane: 0, s: 0, lz, x: (tm ? 43 : -43) + (tm ? 1 : -1) * i * 1.8, z: lz, r: st.r, hp: st.hp * sc, maxHp: st.hp * sc, dmg: st.dmg * sc, armor: 1, range: st.range, atkCd: st.atkCd, speed: 7, bounty: st.bounty, xpv: st.xpv, name: tr('creep') }, creepModel(type, tm));
        });
      }
      for (const h of mHeroes()) { const d = HEROES[h.hid]; h.dmg = d.dmg + d.dmgL * (h.level - 1) + (h.souls || 0) * 1.6; }
      if (kills[0] >= this.goal || kills[1] >= this.goal) Modes.finish(kills[0] >= this.goal ? 0 : 1);
      else if (gameT > 720) Modes.finish(kills[0] === kills[1] ? 1 - player.team : kills[0] > kills[1] ? 0 : 1);
    },
    creep(u, dt) {
      if (u.stunned()) return;
      u.think = (u.think || 0) - dt;
      if (u.think <= 0) { u.think = .3 + Math.random() * .15; if (!validTarget(u, u.target) || d2(u, u.target) > 14 * 14) u.target = nearestEnemy(u, 10); }
      if (u.target) { if (inRange(u, u.target)) { stopMove(u); doAttack(u, u.target); } else { u.path = [{ x: u.target.x, z: u.target.z }]; stepMove(u, dt); } return; }
      const ex = u.team ? -45 : 45;
      if (Math.abs(u.x - ex) < 2) { u.alive = false; u._mdown = true; u.removeT = gameT; return; }
      u.path = [{ x: ex, z: u.lz }]; stepMove(u, dt);
    },
    info() { return t('mi_soul', { k: this.goal, s: player ? player.souls || 0 : 0 }); },
    bot(h) {
      const ab = KIT_SOUL.ab, ok = i => h.cds[i] <= 0 && h.mana >= ab[i].mana && Math.random() < (h.team ? diff.cast : .7) + .2;
      const home = h.team ? 41 : -41;
      if (h.hp < h.maxHp * .25) { setGoal(h, home, rand(-4, 4), true); h.target = null; return; }
      const f = mFoes(h).sort((a, b) => mDist(a, h) - mDist(b, h))[0];
      if (f) {
        const pt = PHYS.on('cast') ? PHYS.castPtOf({ aim: 'dir' }) : 0, d = mDist({ x: f.x + (f.vx || 0) * pt, z: f.z + (f.vz || 0) * pt }, h);   // where the foe will be when the blast goes off
        for (const [i, r] of [[0, 4.5], [1, 9.5], [2, 14.5]]) if (Math.abs(d - r) < 2.2 && ok(i)) { const p = mLead(h, f, 60); castAbility(h, i, p.x, p.z); return; }
        if (d < 9 && ok(3) && Math.random() < .4) { castAbility(h, 3, h.x, h.z); return; }
        if (d < 7 && f.hp < h.hp) { h.target = f; return; }
      }
      const cr = units.filter(u => u.kind === 'creep' && u.alive && u.team !== h.team && mDist(u, h) < 14).sort((a, b) => a.hp - b.hp)[0];
      if (cr) { h.target = cr; return; }
      h.target = null;
      const fr = units.filter(u => u.kind === 'creep' && u.alive && u.team === h.team);
      const gx = fr.length ? fr.reduce((s, u) => s + u.x, 0) / fr.length - (h.team ? -4 : 4) : home * .3;
      if (!h.path || Math.random() < .1) setGoal(h, clamp(gx + rand(-3, 3), -40, 40), rand(-6, 6), true);
    },
  },
};

// ---------- the modes manager ----------
const Modes = {
  on: false, td: false, def: null, rules: null, hooks: [], root: null, infoT: 0,
  cur() { return NET.on ? 'dota' : MODE_ID; },
  go() { return this.cur() !== 'dota'; },
  lineup(l) {
    const d = MODE_DEF[this.cur()];
    if (d.td) return [[], []];
    if (d.only) return [Array(d.n).fill(d.only), Array(d.n).fill(d.only)];
    if (d.hero) return [l[0].slice(0, d.n), l[1].slice(0, d.n)];
    return l;
  },
  menu() {
    const box = $('modes'); if (!box) return;
    box.innerHTML = MODE_LIST.map(id => `<button data-m="${id}"${id === MODE_ID ? ' class="on"' : ''}>${t('mo_' + id)}</button>`).join('');
    $('mdesc').textContent = t('md_' + MODE_ID);
    box.onclick = e => { const b = e.target.closest('[data-m]'); if (!b) return; MODE_ID = b.dataset.m; try { localStorage.setItem('toj_mode', MODE_ID); } catch (er) { } Snd.init(); Snd.play('click'); this.menu(); };
    // Hook Clash has one hero for everyone, and the tower defences none: no hero list to pick from
    const d = MODE_DEF[MODE_ID], hide = (els, v) => els.forEach(el => { if (el) el.hidden = v; });
    hide([$('hfilt').previousElementSibling, $('hfilt'), $('heroes')], !!(d.td || d.only)); hide([$('hdesc')], MODE_ID !== 'dota');
    hide([$('spells').previousElementSibling, $('spells'), $('sdesc')], MODE_ID !== 'dota');
    hide([$('online')], MODE_ID !== 'dota');
    document.body.dataset.mode = MODE_ID;
  },
  // clear the MOBA map away: its units go, its scenery is hidden, the ground becomes flat
  clearWorld() {
    for (const u of units) if (u.mesh) scene.remove(u.mesh); units = [];
    for (const p of projs) if (p.mesh) scene.remove(p.mesh); projs.length = 0;
    obstacles.length = 0; obGrid.forEach(a => a.length = 0); navBlocked.fill(0);
    for (const o of scene.children) if (!o.isLight && o !== sun.target && o !== partMesh && o !== aimRing) o.visible = false;
    FOW.on = false; kills[0] = kills[1] = 0; gameT = 0;
    gy = (x, z) => this.rules && this.rules.floor ? this.rules.floor(x, z) : 0;
    this.root = new T.Group(); scene.add(this.root);
    const under = new T.Mesh(new T.PlaneGeometry(600, 600), new T.MeshBasicMaterial({ color: 0x14231c })); under.rotation.x = -Math.PI / 2; under.position.y = -1.2; this.root.add(under);
  },
  begin(lineup) {
    const id = this.cur(); this.on = true; this.def = MODE_DEF[id]; this.td = !!this.def.td; this.rules = RULES[id] || null;
    Snd.startMusic(); Snd.play('horn');
    this.clearWorld();
    $('menu').hidden = true; document.body.classList.add('playing', 'mode', 'mode-' + id); if (IS_TOUCH) document.body.classList.add('touch');
    if (this.td) { $('hud').hidden = false; TDG.begin(id); started = true; return; }
    $('hud').hidden = false;
    buildKits(); ARENA[id](this.root);
    const kit = { hook: KIT_HOOK, fire: KIT_FIRE, soul: KIT_SOUL }[id];
    for (const tm of [0, 1]) lineup[tm].forEach((hid, k) => {
      const mine = tm === 0 && (this.def.only ? k === 0 : hid === pick), h = makeHero(hid, tm, mine);
      if (mine) player = h;
      h.kit = id === 'hook' || id === 'fire' ? Object.assign({}, kit, { ab: kit.ab.map(a => Object.assign({}, a)) }) : kit; h.souls = 0; h.gold = 0;
      if (id === 'hook') { h.hk = { dmg: 0, rng: 0, spd: 0, wid: 0 }; h.hi = {}; h.hkp = 2; h._kSeen = 0; h.gold = 150; h._spd0 = h.speed; hkSyncKit(h); h.pcol = HK.cols[tm][k % 5]; hkPaint(h); }
      while (h.level < this.def.lvl) h.level++;
      h._lvSeen = h.level;
      heroStats(h); this.revive(h, k);
    });
    if (!player) player = mHeroes(0)[0];
    let mi = $('minfo'); if (!mi) { mi = document.createElement('div'); mi.id = 'minfo'; $('hud').appendChild(mi); }
    if (this.def.only && !portraits[this.def.only] && !HEADLESS) try { Object.assign(portraits, renderPortraits([this.def.only], 'image/webp')); } catch (e) { /* the portrait is only decoration */ }
    buildHud(); resize(); Ctl.start(); started = true; camTarget = { x: player.x, z: player.z };
    if (id === 'hook') { HKSHOP.open = false; HKSHOP.build(); }
    Console.build();
    if (id === 'fire') this.rules.start();
    else announce(t('mo_' + id) + ' · ' + t('mi_fight'), TEAM_CSS[player.team]);
  },
  revive(h, k) {
    const p = this.rules.spawn(h, k === undefined ? mHeroes(h.team).indexOf(h) : k);
    Object.assign(h, { alive: true, x: p.x, z: p.z, hp: h.maxHp, mana: h.maxMana, poison: null, leap: null, dash: null, y: 0, target: null, path: null, goal: null, stunUntil: 0, rootUntil: 0, slowUntil: 0, kb: null, pull: null, chan: null, _mdown: false, _side: Math.sign(p.x) || (h.team ? 1 : -1), vx: 0, vz: 0, _px: p.x, _pz: p.z, face: h.team ? 0 : Math.PI });
    if (h.mesh) { h.mesh.visible = true; h.mesh.position.set(h.x, 0, h.z); }
    ringFx(h.x, h.z, 3, TEAM_COL[h.team], .7);
  },
  update(dt) {
    if (this.td) { TDG.update(dt); return; }
    if (over) { updateProjs(dt); updateFx(dt); return; }
    gameT += dt; PHYS.dt = dt; const R = this.rules;
    R.tick(dt);
    for (const u of units) {
      u.moving = false;
      if (u.atkT > 0) u.atkT -= dt; if (u.hitFlash > 0) u.hitFlash -= dt; if (u.atkAnim > 0) u.atkAnim -= dt;
      if (!u.alive) {
        if (!u._mdown) { u._mdown = true; u.kb = null; R.died(u); if (u.pull) u.pull = null; }
        if (u.kind === 'hero' && gameT >= u.deadUntil) this.revive(u);
        continue;
      }
      if (dt > 0) { u.vx = lerp(u.vx || 0, (u.x - (u._px ?? u.x)) / dt, .25); u.vz = lerp(u.vz || 0, (u.z - (u._pz ?? u.z)) / dt, .25); } u._px = u.x; u._pz = u.z;
      if (u.poison) tickPoison(u, dt); if (!u.alive) continue;
      PHYS.tick(u); if (!u.alive) continue;
      if (u.kind === 'hero') {
        if (u.kb) {
          u.x += u.kb.vx * dt; u.z += u.kb.vz * dt; const f = Math.exp(-(u.kbF || 2.4) * dt); u.kb.vx *= f; u.kb.vz *= f;
          // a push in the fire ring fades slowly and the mage can still walk while it flies
          const sp = Math.hypot(u.kb.vx, u.kb.vz); if (sp < (u.kbF ? .3 : 1.2)) u.kb = null; else if (sp > 4 && !u.kbWalk) { u.moving = true; continue; }
        }
        if (u.pull || u.chan || u.toss) { u.moving = !!u.pull; continue; }
        heroUpdate(u, dt);
      } else if (u.kind === 'creep' && R.creep) R.creep(u, dt);
    }
    separate(dt);
    for (const u of units) if (u.alive) { resolveCollisions(u); R.bound(u); }
    updateProjs(dt); updateFx(dt);
    for (let i = units.length - 1; i >= 0; i--) { const u = units[i]; if (!u.alive && u.kind !== 'hero' && u.removeT && gameT > u.removeT) { if (u.mesh) scene.remove(u.mesh); units.splice(i, 1); } }
  },
  bot(h, dt) {
    h.think -= dt; if (h.think > 0) return;
    h.think = (h.team === 1 ? diff.think : .3) * rand(.8, 1.2);
    if (h.stunned()) return;
    this.rules.bot(h);
  },
  frame(dt) {
    if (this.td) { TDG.frame(dt); return; }
    if (this.rules.frame) this.rules.frame(dt);
    if (this.water) this.water.material.opacity = (this.cur() === 'hook' ? .42 : .78) + Math.sin(performance.now() / 600) * .05;
    this.infoT -= dt; if (this.infoT <= 0) { this.infoT = .25; const mi = $('minfo'); if (mi) mi.textContent = this.rules.info(); }
  },
  finish(w) {
    if (over) return; over = true; winner = w;
    setTimeout(() => { endGame(); $('ends').textContent = t(w === player.team ? 'm_win_txt' : 'm_lose_txt'); }, HEADLESS ? 0 : 2200);
  },
};
function abOf(h) { return h.kit ? h.kit.ab : HEROES[h.hid].ab; }

// ======================================================================
// ---------- tower defence: "trail" (a fixed winding path) and "ring" (enemies loop round forever) ----------
const TDC = 3;
let TDW = 24, TDH = 14, TDX0 = -36, TDZ0 = -21;
const tdX = i => TDX0 + (i + .5) * TDC, tdZ = j => TDZ0 + (j + .5) * TDC;
const TD_GRID = { maze: [27, 27], ring: [24, 14] };
// the trail: a square field, four gates in the corners, each road winds round like a pinwheel arm into the centre
const tdRot = ([i, j]) => [26 - j, i];
const TD_ARM = [[1, 1], [18, 1], [18, 5], [8, 5], [8, 13], [13, 13]];
const TD_PATH = {
  maze: [TD_ARM, TD_ARM.map(tdRot), TD_ARM.map(tdRot).map(tdRot), TD_ARM.map(tdRot).map(tdRot).map(tdRot)],
  ring: [[[3, 2], [20, 2], [20, 11], [3, 11], [3, 2]]],
};
const TD_GATE = [0xe0402e, 0x36d0c4, 0x3a6ae8, 0x9a44e0];
const TDT = {
  arrow: { cost: 50, rng: 11, rate: .7, dmg: 15, col: 0xffe08a, icon: 'spear' },
  cannon: { cost: 90, rng: 9.5, rate: 1.7, dmg: 42, splash: 3, col: 0xffa64a, icon: 'boulder' },
  frost: { cost: 75, rng: 9, rate: 1.1, dmg: 8, splash: 2.4, slow: .5, slowT: 1.6, col: 0x9fe8ff, icon: 'ice' },
  bolt: { cost: 140, rng: 10.5, rate: 1.5, dmg: 46, chain: 4, col: 0xfff07a, icon: 'bolt' },
  venom: { cost: 110, rng: 9.5, rate: 1, dmg: 6, dot: 20, dotT: 3, col: 0x8dff5a, icon: 'serpent' },
};
const TD_LV = [1, 1.9, 3.4, 6], TD_UP = [0, .9, 1.6, 2.6];
const TD_CFG = {
  maze: { waves: 30, gold: 140, gap: 28, first: 18, lives: 20 },
  ring: { waves: 40, gold: 160, gap: 20, first: 15, cap: 60 },
};

const TDG = {
  id: null, cfg: null, wps: [], lane: 0, pathSet: new Set(), towers: [], shots: [], q: [], qT: 0,
  uz: 1, px: 0, pz: 0, fz: 1.5, fpx: 200, ptrs: new Map(), pinch: null, moved: false,
  wave: 0, nextT: 0, gold: 0, lives: 0, kills: 0, build: null, sel: null, uiT: 0, hpK: 1,
  begin(id) {
    this.id = id; this.cfg = TD_CFG[id]; this.gold = this.cfg.gold; this.lives = this.cfg.lives || 0; this.nextT = this.cfg.first;
    const dk = Object.keys(DIFF).find(k => DIFF[k] === diff) || 'orta'; this.hpK = { oson: .75, orta: 1, qiyin: 1.3 }[dk] || 1;
    [TDW, TDH] = TD_GRID[id]; TDX0 = -TDW * TDC / 2; TDZ0 = -TDH * TDC / 2;
    this.wps = TD_PATH[id].map(P => P.map(([i, j]) => ({ x: tdX(i), z: tdZ(j) })));
    for (const P of TD_PATH[id]) for (let k = 0; k + 1 < P.length; k++) { const [a, b] = P[k], [c, d] = P[k + 1]; const n = Math.max(Math.abs(c - a), Math.abs(d - b)); for (let s = 0; s <= n; s++) this.pathSet.add((a + Math.sign(c - a) * s) + ',' + (b + Math.sign(d - b) * s)); }
    if (id === 'maze') this.sceneTrail(); else this.scene(); this.ui(); Console.build();
    camPeek = { x: 0, z: 1.5 }; camTarget = { x: 0, z: 1.5 };
    addEventListener('resize', () => { this.uz = 1; });
    announce(t('td_pick'), '#ffe2a8');
  },
  free(i, j) { return i >= 0 && j >= 0 && i < TDW && j < TDH && !this.pathSet.has(i + ',' + j) && !this.towers.some(w => w.i === i && w.j === j); },
  scene() {
    const root = Modes.root;
    mFloor(root, TDW * TDC + 8, TDH * TDC + 8, 0x456b3a);
    const dirt = M(0x8f6d47), geo = new T.BoxGeometry(TDC, .14, TDC);
    for (const k of this.pathSet) { const [i, j] = k.split(',').map(Number); if (i < 0 || i >= TDW) continue; root.add(mesh(geo, dirt, tdX(i), .02, tdZ(j), false)); }
    // the squares one can build on, drawn as a faint grid
    const pts = [];
    for (let j = 0; j < TDH; j++) for (let i = 0; i < TDW; i++) {
      if (this.pathSet.has(i + ',' + j)) continue; const x = tdX(i) - TDC / 2 + .12, z = tdZ(j) - TDC / 2 + .12, s = TDC - .24;
      pts.push(x, .06, z, x + s, .06, z, x + s, .06, z, x + s, .06, z + s, x + s, .06, z + s, x, .06, z + s, x, .06, z + s, x, .06, z);
    }
    const lg = new T.BufferGeometry(); lg.setAttribute('position', new T.Float32BufferAttribute(pts, 3));
    this.grid = new T.LineSegments(lg, new T.LineBasicMaterial({ color: 0xd8f0c0, transparent: true, opacity: .1 })); root.add(this.grid);
    const s = this.wps[0][0];
    const g = glow(0xb08cff, 7, .8); g.position.set(s.x, 1.5, s.z); root.add(g); root.add(mesh(GC('mportal', () => new T.TorusGeometry(1.6, .3, 8, 20)), M(0x3a3340), s.x, 1.7, s.z));
    mBorder(root, TDW * TDC + 10, TDH * TDC + 10, 3.4, true);
    this.markers(root);
  },
  // the trail field: khaki ground, dark stone roads, a ring of water round the edge, coloured gates, an amber heart in the middle
  sceneTrail() {
    const root = Modes.root, W = TDW * TDC, H = TDH * TDC;
    root.add(mesh(new T.BoxGeometry(W + 60, 1, H + 60), M(0x3d4a2a), 0, -1.6, 0, false));
    const water = new T.Mesh(new T.PlaneGeometry(W + 22, H + 22), new T.MeshBasicMaterial({ color: 0x232a55 })); water.rotation.x = -Math.PI / 2; water.position.y = -.5; root.add(water); Modes.water = water; water.material.transparent = true;
    root.add(mesh(new T.BoxGeometry(W + 4, 1, H + 4), M(0x5a4a30), 0, -.52, 0, false));
    root.add(mesh(new T.BoxGeometry(W + 1.5, 1, H + 1.5), M(0x5c5532), 0, -.5, 0, false));
    // shore stones and reeds round the water
    for (let k = 0; k < 64; k++) { const a = k / 64, side = k % 4, u = (a * 4 % 1) - .5; const x = side < 2 ? u * (W + 8) : (side === 2 ? -1 : 1) * (W / 2 + 4.5), z = side < 2 ? (side ? -1 : 1) * (H / 2 + 4.5) : u * (H + 8); mRock(root, x + rand(-1, 1), z + rand(-1, 1), rand(.6, 1.3), 0x7a7a72); }
    // darker beds of grass between the roads (two per arm, turned with the arm)
    const bedM = M(0x4a5a26), beds = [[9, 3, 16, 3], [10, 7, 11, 11]];
    for (let r = 0; r < 4; r++) for (const [a, b, c, d] of beds) {
      let p = [a, b], q = [c, d]; for (let k = 0; k < r; k++) { p = tdRot(p); q = tdRot(q); }
      const i0 = Math.min(p[0], q[0]), i1 = Math.max(p[0], q[0]), j0 = Math.min(p[1], q[1]), j1 = Math.max(p[1], q[1]);
      const bw = (i1 - i0 + 1) * TDC - .8, bd = (j1 - j0 + 1) * TDC - .8;
      root.add(mesh(new T.BoxGeometry(bw, .12, bd), bedM, (tdX(i0) + tdX(i1)) / 2, .02, (tdZ(j0) + tdZ(j1)) / 2, false));
    }
    // roads: one stone slab per straight piece, with a lighter kerb
    const road = M(0x46423a), kerb = M(0x5e594c);
    for (const P of TD_PATH.maze) for (let k = 0; k + 1 < P.length; k++) {
      const [a, b] = P[k], [c, d] = P[k + 1], i0 = Math.min(a, c), i1 = Math.max(a, c), j0 = Math.min(b, d), j1 = Math.max(b, d);
      const w = (i1 - i0 + 1) * TDC, dd = (j1 - j0 + 1) * TDC, x = (tdX(i0) + tdX(i1)) / 2, z = (tdZ(j0) + tdZ(j1)) / 2;
      root.add(mesh(new T.BoxGeometry(w + .5, .16, dd + .5), kerb, x, .02, z, false));
      root.add(mesh(new T.BoxGeometry(w - .3, .2, dd - .3), road, x, .04, z, false));
    }
    // the gates: a dark pad with a glowing coloured cross
    TD_PATH.maze.forEach((P, n) => {
      const x = tdX(P[0][0]), z = tdZ(P[0][1]), col = TD_GATE[n];
      root.add(mesh(GC('tdgate', () => G.cyl(2.6, 2.9, .5, 8)), M(0x2e2b27), x, .2, z, false));
      for (const a of [Math.PI / 4, -Math.PI / 4]) { const bar = mesh(GC('tdx', () => G.box(3.4, .3, .7)), M(col, { emissive: col, emissiveIntensity: .6 }), x, .55, z, false); bar.rotation.y = a; root.add(bar); }
      const gl = glow(col, 8, .9); gl.position.set(x, 1, z); root.add(gl);
    });
    // the heart: an amber diamond of tiles the enemies run into
    const cx = tdX(13), cz = tdZ(13);
    for (const [s, y, col] of [[6.2, .1, 0x8a5a22], [4.4, .2, 0xc07a2a], [2.6, .3, 0xf0a640]]) { const dm = mesh(new T.BoxGeometry(s, .2, s), M(col, { emissive: col, emissiveIntensity: .25 }), cx, y, cz, false); dm.rotation.y = Math.PI / 4; root.add(dm); }
    for (const a of [Math.PI / 4, -Math.PI / 4]) { const bar = mesh(GC('tdx2', () => G.box(2.6, .2, .45)), M(0x5a2a10), cx, .45, cz, false); bar.rotation.y = a; root.add(bar); }
    const hg = glow(0xffa040, 14, .9); hg.position.set(cx, 1.2, cz); root.add(hg);
    // faint build grid
    const pts = [];
    for (let j = 0; j < TDH; j++) for (let i = 0; i < TDW; i++) {
      if (this.pathSet.has(i + ',' + j)) continue; const x = tdX(i) - TDC / 2 + .14, z = tdZ(j) - TDC / 2 + .14, s = TDC - .28;
      pts.push(x, .1, z, x + s, .1, z, x + s, .1, z, x + s, .1, z + s, x + s, .1, z + s, x, .1, z + s, x, .1, z + s, x, .1, z);
    }
    const lg = new T.BufferGeometry(); lg.setAttribute('position', new T.Float32BufferAttribute(pts, 3));
    this.grid = new T.LineSegments(lg, new T.LineBasicMaterial({ color: 0xe8e0b0, transparent: true, opacity: .06 })); root.add(this.grid);
    // a few trees and bushes beyond the water
    for (let k = 0; k < 40; k++) { const a = rand(0, 6.283), r = rand(1, 1.25) * (W / 2 + 14); (k % 3 ? mTree : mRock)(root, Math.cos(a) * r, Math.sin(a) * r, rand(1.1, 1.8)); }
    this.markers(root);
  },
  markers(root) {
    this.ghost = new T.Group();
    this.ghost.add(mesh(new T.BoxGeometry(TDC - .3, .2, TDC - .3), new T.MeshBasicMaterial({ color: 0x7dff8a, transparent: true, opacity: .35 }), 0, .1, 0, false));
    const ring = new T.Mesh(new T.RingGeometry(.96, 1, 48), new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .45, side: T.DoubleSide })); ring.rotation.x = -Math.PI / 2; ring.position.y = .1; this.ghost.add(ring); this.ghostRing = ring;
    this.ghost.visible = false; root.add(this.ghost);
    this.selRing = new T.Mesh(new T.RingGeometry(.96, 1, 48), new T.MeshBasicMaterial({ color: 0x9fe8ff, transparent: true, opacity: .5, side: T.DoubleSide })); this.selRing.rotation.x = -Math.PI / 2; this.selRing.position.y = .12; this.selRing.visible = false; root.add(this.selRing);
  },
  ui() {
    const d = document.createElement('div'); d.id = 'tdui';
    d.innerHTML = `<div id="tdtop"><span class="tdv" id="tdl"></span><span class="tdv" id="tdg"></span><span class="tdv" id="tdw"></span><button id="tdgo"></button><button class="rb" id="tdmute" aria-label="${t('a_mute')}"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 9h4l5-4v14l-5-4H4z"/><path d="M17 9a4 4 0 0 1 0 6"/></svg></button></div>
      <div id="tdsel" hidden><b id="tdsn"></b><span id="tdss"></span><button id="tdup"></button><button id="tdsell"></button></div>
      <div id="tdbar">${Object.keys(TDT).map((k, n) => `<button class="tdb" data-t="${k}" title="${t('td_' + k + '_d')}"><span class="ic">${svgI(TDT[k].icon, 24)}</span><span class="tn">${t('td_' + k)}</span><em>${TDT[k].cost}</em><i>${n + 1}</i></button>`).join('')}</div>`;
    document.body.appendChild(d);
    $('tdbar').onclick = e => { const b = e.target.closest('.tdb'); if (!b) return; Snd.init(); Snd.play('click'); this.pickBuild(this.build === b.dataset.t ? null : b.dataset.t); };
    $('tdgo').onclick = () => { Snd.init(); this.sendWave(true); };
    $('tdup').onclick = () => this.upgrade(); $('tdsell').onclick = () => this.sell();
    $('tdmute').onclick = () => { Snd.init(); const on = Snd.toggle(); $('tdmute').classList.toggle('off', !on); };
    const view = $('view');
    view.addEventListener('pointerdown', e => this.pdown(e), true);
    addEventListener('pointermove', e => this.pmove(e), true);
    addEventListener('pointerup', e => this.pup(e), true);
    addEventListener('pointercancel', e => this.pup(e, true), true);
    view.addEventListener('wheel', e => { if (!started) return; e.preventDefault(); e.stopPropagation(); this.setUz(this.uz * (e.deltaY < 0 ? 1.15 : 1 / 1.15)); }, { capture: true, passive: false });
    view.addEventListener('contextmenu', e => { if (started) { e.preventDefault(); e.stopPropagation(); } }, true);
    addEventListener('keydown', e => this.key(e), true);
    this.refresh(true);
  },
  cellAt(cx, cy) { const g = groundAt(cx, cy); if (!g) return null; const i = Math.floor((g.x - TDX0) / TDC), j = Math.floor((g.z - TDZ0) / TDC); return i >= 0 && j >= 0 && i < TDW && j < TDH ? { i, j } : null; },
  setUz(z) { this.uz = clamp(z, 1, 4); this.clampPan(); },
  clampPan() { const hx = TDW * TDC / 2 * (1 - 1 / this.uz) + 2, hz = TDH * TDC / 2 * (1 - 1 / this.uz) + 2; this.px = clamp(this.px, -hx, hx); this.pz = clamp(this.pz, -hz, hz); },
  pdown(e) {
    if (!started) return; e.stopPropagation(); if (over) return; Snd.init();
    if (e.button === 2) { this.pickBuild(null); this.select(null); return; }
    if (!this.ptrs.size) this.moved = false;
    this.ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY, sx: e.clientX, sy: e.clientY });
    if (this.ptrs.size === 2) { const [a, b] = [...this.ptrs.values()]; this.pinch = { d: Math.hypot(a.x - b.x, a.y - b.y) || 1, uz: this.uz }; this.moved = true; }
  },
  pmove(e) {
    if (!started) return; const p = this.ptrs.get(e.pointerId);
    if (!p) { if (e.target === $('view')) this.move(e); return; }
    e.stopPropagation(); const dx = e.clientX - p.x, dy = e.clientY - p.y; p.x = e.clientX; p.y = e.clientY;
    if (this.ptrs.size >= 2 && this.pinch) { const [a, b] = [...this.ptrs.values()]; this.setUz(this.pinch.uz * Math.hypot(a.x - b.x, a.y - b.y) / this.pinch.d); return; }
    if (Math.hypot(p.x - p.sx, p.y - p.sy) > 10) this.moved = true;
    if (this.moved && this.uz > 1.01) { const wpp = TDH * TDC / Math.max(40, this.fpx * this.uz); this.px -= dx * wpp; this.pz -= dy * wpp; this.clampPan(); }
    else if (e.pointerType === 'mouse') this.move(e);
  },
  pup(e, cancel) {
    const p = this.ptrs.get(e.pointerId); if (!p) return; e.stopPropagation(); this.ptrs.delete(e.pointerId);
    if (this.ptrs.size < 2) this.pinch = null;
    if (!cancel && !this.moved && !this.ptrs.size) this.tap(e.clientX, e.clientY);
  },
  tap(cx, cy) {
    if (over) return;
    const c = this.cellAt(cx, cy); if (!c) { this.select(null); return; }
    const tw = this.towers.find(w => w.i === c.i && w.j === c.j); if (tw) { this.pickBuild(null); this.select(tw); return; }
    if (!this.build) { this.select(null); return; }
    if (!this.free(c.i, c.j)) { announce(t('td_cant'), '#ffb0a0'); return; }
    if (this.gold < TDT[this.build].cost) { announce(t('td_nogold'), '#ffb0a0'); return; }
    this.place(this.build, c.i, c.j);
  },
  move(e) {
    if (!started || e.pointerType !== 'mouse') return;
    const c = this.build && this.cellAt(e.clientX, e.clientY);
    this.ghost.visible = !!c; if (!c) return;
    this.ghost.position.set(tdX(c.i), 0, tdZ(c.j)); const r = TDT[this.build].rng; this.ghostRing.scale.setScalar(r);
    this.ghost.children[0].material.color.setHex(this.free(c.i, c.j) && this.gold >= TDT[this.build].cost ? 0x7dff8a : 0xff5a5a);
  },
  key(e) {
    if (!started || over) return; e.stopImmediatePropagation();
    const k = e.key.toLowerCase(), types = Object.keys(TDT), n = +e.key;
    if (n >= 1 && n <= types.length) this.pickBuild(this.build === types[n - 1] ? null : types[n - 1]);
    else if (k === 'u') this.upgrade(); else if (k === 's') this.sell(); else if (k === ' ' || k === 'n') { e.preventDefault(); this.sendWave(true); }
    else if (k === 'escape') { this.pickBuild(null); this.select(null); }
  },
  pickBuild(k) {
    this.build = k; if (k) this.select(null);
    document.querySelectorAll('#tdbar .tdb').forEach(b => b.classList.toggle('on', b.dataset.t === k));
    this.grid.material.opacity = k ? .32 : .1; if (!k) this.ghost.visible = false;
  },
  towerMesh(type, lv) {
    const g = new T.Group(), top = new T.Group(); g.add(top);
    g.add(mesh(GC('tdb0', () => G.cyl(1.15, 1.35, 1.1, 8)), M(0x8a8478), 0, .55, 0));
    const C = TDT[type].col;
    if (type === 'arrow') { top.add(mesh(GC('tda1', () => G.cyl(.75, .85, 2.2, 6)), M(0x9a6b3d), 0, 2.2, 0)); top.add(mesh(GC('tda2', () => G.cone(1.15, 1.3, 6)), M(0xb5432f), 0, 3.95, 0)); top.add(mesh(GC('tda3', () => G.box(.2, .9, 1.4)), M(0x5a3b22), .7, 2.8, 0)); }
    else if (type === 'cannon') { top.add(mesh(GC('tdc1', () => G.cyl(1, 1.1, 1.2, 8)), M(0x5a5f66), 0, 1.7, 0)); const b = mesh(GC('tdc2', () => G.cyl(.32, .4, 2, 8)), M(0x26282c), 0, 2.4, .7); b.rotation.x = Math.PI / 2.4; top.add(b); }
    else if (type === 'frost') { top.add(mesh(GC('tdf1', () => G.cyl(.5, .7, 1.6, 6)), M(0x7d93a8), 0, 1.9, 0)); const cr = mesh(GC('tdf2', () => new T.OctahedronGeometry(.9)), M(0xbff4ff, { emissive: 0x2a7fa8 }), 0, 3.4, 0); cr.scale.y = 1.6; top.add(cr); const gl = glow(C, 3.2, .7); gl.position.y = 3.4; top.add(gl); }
    else if (type === 'bolt') { top.add(mesh(GC('tdl1', () => G.cyl(.22, .4, 3.2, 6)), M(0x6b6f78), 0, 2.6, 0)); top.add(mesh(GC('tdl2', () => G.sph(.55, 10)), M(0xfff07a, { emissive: 0x8a7a10 }), 0, 4.4, 0)); const gl = glow(C, 3.4, .8); gl.position.y = 4.4; top.add(gl); }
    else { top.add(mesh(GC('tdv1', () => G.cyl(1, .75, 1, 10)), M(0x3b3b3b), 0, 1.6, 0)); top.add(mesh(GC('tdv2', () => G.cyl(.85, .85, .12, 10)), M(0x7dff4a, { emissive: 0x2a6a10 }), 0, 2.12, 0)); const gl = glow(C, 3, .6); gl.position.y = 2.4; top.add(gl); }
    for (let k = 1; k < lv; k++) g.add(mesh(GC('tdp', () => G.sph(.2, 6)), M(0xffd36a, { emissive: 0x6a4a00 }), Math.cos(k * 2.1) * 1.2, 1.2, Math.sin(k * 2.1) * 1.2, false));
    g.scale.setScalar(1 + (lv - 1) * .1); g.userData.top = top; return g;
  },
  place(type, i, j) {
    const cost = TDT[type].cost; this.gold -= cost;
    const tw = { type, i, j, x: tdX(i), z: tdZ(j), lv: 1, cd: 0, spent: cost };
    tw.mesh = this.towerMesh(type, 1); tw.mesh.position.set(tw.x, 0, tw.z); Modes.root.add(tw.mesh);
    this.towers.push(tw); burst(tw.x, 1, tw.z, 0xd8c8a8, 16, 5, .6); Snd.play('click'); this.refresh(true);
    if (this.gold < cost) this.pickBuild(null);
  },
  stat(tw) { const B = TDT[tw.type], k = TD_LV[tw.lv - 1]; return Object.assign({}, B, { dmg: B.dmg * k, dot: (B.dot || 0) * k, rng: B.rng + (tw.lv - 1) * .8, slow: B.slow ? Math.min(.7, B.slow + (tw.lv - 1) * .05) : 0, chain: B.chain ? B.chain + tw.lv - 1 : 0 }); },
  upCost(tw) { return tw.lv >= 4 ? 0 : Math.round(TDT[tw.type].cost * TD_UP[tw.lv]); },
  select(tw) {
    this.sel = tw; $('tdsel').hidden = !tw; this.selRing.visible = !!tw;
    if (tw) { const s = this.stat(tw); this.selRing.position.set(tw.x, .12, tw.z); this.selRing.scale.setScalar(s.rng); }
    this.refresh(true);
  },
  upgrade() {
    const tw = this.sel; if (!tw || tw.lv >= 4) return; const c = this.upCost(tw);
    if (this.gold < c) { announce(t('td_nogold'), '#ffb0a0'); return; }
    this.gold -= c; tw.spent += c; tw.lv++; Modes.root.remove(tw.mesh); tw.mesh = this.towerMesh(tw.type, tw.lv); tw.mesh.position.set(tw.x, 0, tw.z); Modes.root.add(tw.mesh);
    ringFx(tw.x, tw.z, 2.5, 0xffd36a, .6); burst(tw.x, 3, tw.z, 0xffd36a, 20, 6, .7); Snd.play('magic'); this.select(tw);
  },
  sell() {
    const tw = this.sel; if (!tw) return; this.gold += Math.round(tw.spent * .7); Modes.root.remove(tw.mesh);
    this.towers.splice(this.towers.indexOf(tw), 1); burst(tw.x, 1, tw.z, 0xffd36a, 14, 5, .6); Snd.play('click'); this.select(null);
  },
  waveDef(n) {
    const boss = n % 10 === 0, kind = boss ? 'boss' : ['norm', 'fast', 'norm', 'armor', 'swarm'][n % 5];
    const hp = 70 * Math.pow(1.155, n - 1) * this.hpK, bounty = Math.max(1, Math.round(3 + n * .6));
    const D = { norm: [10, 1, 1, 0, 1, .8], fast: [10, .7, 1.65, 0, 1, .7], armor: [8, 1.1, .9, 5 + n * .25, 1.3, .85], swarm: [18, .45, 1.1, 0, .5, .4], boss: [1, 13, .75, 4 + n * .2, 25, 1.4] }[kind];
    return { kind, n: D[0], hp: hp * D[1], spd: 6 * D[2], armor: D[3], bounty: Math.round(bounty * D[4]), gap: D[5], boss };
  },
  sendWave(early) {
    if (over || this.wave >= this.cfg.waves) return;
    if (early && this.wave > 0 && this.nextT > 1) { const b = Math.floor(this.nextT); this.gold += b; announce(t('td_bonus', { g: b }), '#ffd36a'); }
    this.wave++; this.nextT = this.cfg.gap;
    const W = this.waveDef(this.wave); for (let k = 0; k < W.n; k++) this.q.push(W);
    announce(W.boss ? t('td_boss') : t('td_wave_in', { n: this.wave }), W.boss ? '#ff8a6b' : '#ffe2a8'); Snd.play(W.boss ? 'horn' : 'click');
    this.refresh(true);
  },
  spawn(W) {
    const lane = this.lane++ % this.wps.length, s = this.wps[lane][0], type = W.kind === 'fast' || W.kind === 'swarm' ? 'ranged' : 'melee', sc = W.boss ? 1.9 : W.kind === 'swarm' ? .72 : W.kind === 'armor' ? 1.15 : 1;
    const m = creepModel(type, 1); if (m) m.scale.multiplyScalar(sc);
    const u = spawnUnit({ kind: 'creep', ctype: type, td: W.kind, tdBoss: W.boss, team: 1, x: s.x + rand(-.4, .4), z: s.z + rand(-.4, .4), r: .8 * sc, hp: W.hp, maxHp: W.hp, armor: W.armor, speed: W.spd, bounty: W.bounty, name: tr('creep'), wp: this.wps[lane], wpi: 1, prog: 0, laps: 0, sc }, m);
    if (W.boss && m) { const g = glow(0xff5a5a, 3, .5); g.position.y = 5; m.add(g); }
    return u;
  },
  hurt(u, amt, type) {
    if (!u.alive) return; if (type === 'phys') { const a = u.armor; amt *= 1 - (a * .06) / (1 + a * .06); }
    u.hp -= amt; u.hitFlash = .12; if (u.hp <= 0) kill(u, null);
  },
  hit(S, tgt, x, z) {
    const near = (r) => units.filter(c => c.alive && c.td && (c.x - x) ** 2 + (c.z - z) ** 2 < r * r);
    if (S.type === 'cannon') { for (const c of near(S.splash)) this.hurt(c, S.dmg * (c === tgt ? 1 : .6), 'phys'); burst(x, 1, z, 0xffa64a, 14, 7, .5); ringFx(x, z, S.splash, 0xffa64a, .3); }
    else if (S.type === 'frost') { for (const c of near(S.splash)) { this.hurt(c, S.dmg, 'magic'); slow(c, 1 - S.slow, S.slowT); } burst(x, 1, z, 0xbff4ff, 10, 5, .5); }
    else if (S.type === 'venom') { if (tgt.alive) { this.hurt(tgt, S.dmg, 'magic'); tgt.tdDot = { dps: Math.max(S.dot, tgt.tdDot && gameT < tgt.tdDot.until ? tgt.tdDot.dps : 0), until: gameT + S.dotT }; } burst(x, 1, z, 0x8dff5a, 8, 4, .5); }
    else if (tgt.alive) this.hurt(tgt, S.dmg, 'phys');
  },
  bolt(tw, S, tgt) {
    const list = [tgt]; let last = tgt;
    while (list.length < S.chain) { const nx = units.filter(c => c.alive && c.td && !list.includes(c) && (c.x - last.x) ** 2 + (c.z - last.z) ** 2 < 36).sort((a, b) => d2(a, last) - d2(b, last))[0]; if (!nx) break; list.push(nx); last = nx; }
    const pts = [new T.Vector3(tw.x, 4.4 * tw.mesh.scale.y, tw.z)];
    list.forEach((c, k) => { this.hurt(c, S.dmg * Math.pow(.85, k), 'magic'); pts.push(new T.Vector3(c.x + rand(-.3, .3), 1.6, c.z + rand(-.3, .3))); sparks(c.x, 1.6, c.z, 0xfff07a, 4); });
    if (!HEADLESS) { const ln = new T.Line(new T.BufferGeometry().setFromPoints(pts), new T.LineBasicMaterial({ color: 0xfff6a0, transparent: true })); addFx(ln, .18, (o, k) => { o.material.opacity = 1 - k; }); }
    Snd.play('magic');
  },
  update(dt) {
    if (over) { updateFx(dt); return; }
    gameT += dt; const cfg = this.cfg;
    if (this.q.length) { this.qT -= dt; if (this.qT <= 0) { const W = this.q.shift(); this.spawn(W); this.qT = W.gap / this.wps.length; } }
    if (this.wave < cfg.waves) { this.nextT -= dt; if (this.nextT <= 0) this.sendWave(false); }
    for (const u of units) {
      u.moving = false; if (u.hitFlash > 0) u.hitFlash -= dt;
      if (!u.alive) { if (!u._mdown && u.td) { u._mdown = true; if (u.hp <= 0) { this.gold += u.bounty; this.kills++; floatText(u.x, u.z, '+' + u.bounty, '#ffd36a', .8); } } continue; }
      if (u.tdDot && gameT < u.tdDot.until) { this.hurt(u, u.tdDot.dps * dt, 'magic'); if (Math.random() < dt * 6) burst(u.x, 1.4, u.z, 0x8dff5a, 1, 1.5, .5); if (!u.alive) continue; }
      const L = u.wp.length, wp = u.wp[u.wpi], dx = wp.x - u.x, dz = wp.z - u.z, dd = Math.hypot(dx, dz), st = u.curSpeed() * dt;
      if (dd <= st) {
        u.x = wp.x; u.z = wp.z; u.wpi++;
        if (u.wpi >= L) {
          if (this.id === 'ring') { u.wpi = 1; u.laps++; }
          else { u.alive = false; u._mdown = true; u.removeT = gameT; this.lives -= u.tdBoss ? 5 : 1; announce(t('td_leak'), '#ff8a6b'); Snd.play('lose'); this.refresh(true); if (this.lives <= 0) this.end(false); continue; }
        }
      } else { u.x += dx / dd * st; u.z += dz / dd * st; u.face = angLerp(u.face, Math.atan2(dx, dz), Math.min(1, dt * 10)); }
      u.prog += st; u.moving = true;
    }
    for (const tw of this.towers) {
      tw.cd -= dt; if (tw.cd > 0) continue; const S = this.stat(tw); S.type = tw.type;
      let best = null; for (const c of units) if (c.alive && c.td && (c.x - tw.x) ** 2 + (c.z - tw.z) ** 2 < S.rng * S.rng && (!best || c.prog > best.prog)) best = c;
      if (!best) continue; tw.cd = S.rate; tw.mesh.userData.top.rotation.y = Math.atan2(best.x - tw.x, best.z - tw.z);
      if (tw.type === 'bolt') { this.bolt(tw, S, best); continue; }
      const sh = { x: tw.x, y: 3.6, z: tw.z, tgt: best, S, tx: best.x, tz: best.z, mesh: projMesh(S.col, tw.type === 'cannon' ? .5 : .3, tw.type === 'arrow' ? 3 : 1.2) };
      this.shots.push(sh); if (tw.type === 'arrow' || tw.type === 'cannon') Snd.play('shoot');
    }
    for (let i = this.shots.length - 1; i >= 0; i--) {
      const p = this.shots[i]; if (p.tgt.alive) { p.tx = p.tgt.x; p.tz = p.tgt.z; }
      const dx = p.tx - p.x, dz = p.tz - p.z, dd = Math.hypot(dx, dz), st = 34 * dt;
      if (dd <= st + .3) { this.hit(p.S, p.tgt, p.tx, p.tz); if (p.mesh) scene.remove(p.mesh); this.shots.splice(i, 1); continue; }
      p.x += dx / dd * st; p.z += dz / dd * st; p.y = lerp(p.y, 1.4, dt * 3);
      if (p.mesh) { p.mesh.position.set(p.x, p.y, p.z); p.mesh.rotation.y = Math.atan2(dx, dz); }
    }
    updateFx(dt);
    for (let i = units.length - 1; i >= 0; i--) { const u = units[i]; if (!u.alive && u.removeT && gameT > u.removeT) { if (u.mesh) scene.remove(u.mesh); units.splice(i, 1); } }
    const alive = units.filter(u => u.alive && u.td);
    if (this.id === 'ring') { const load = alive.reduce((s, u) => s + (u.tdBoss ? 10 : 1), 0); this.load = load; if (load >= cfg.cap) this.end(false); else if (load >= cfg.cap * .75 && !this.warned) { this.warned = true; announce(t('td_full'), '#ff8a6b'); setTimeout(() => this.warned = false, 8000); } }
    if (!over && this.wave >= cfg.waves && !this.q.length && !alive.length) this.end(true);
  },
  zoom() { if (!this.zk) { const asp = innerWidth / Math.max(1, innerHeight); this.zk = Math.max(1.02, 94 / asp / 53) * 1.06; } return this.zk / this.uz; },
  // keep the whole field between the top bar and the tower bar: project its corners and nudge zoom and centre
  fit() {
    const top = $('tdtop'), bar = $('tdbar'); if (!top || !bar || !camPeek) return;
    camPeek.x = camTarget.x = this.px; camPeek.z = camTarget.z = this.fz + this.pz;
    if (this.uz > 1.001) return; this.px = this.pz = 0;
    const wc = $('wcon') && document.body.classList.contains('wctd'); // with the console the field sits above it
    const a = wc ? 10 : top.getBoundingClientRect().bottom + 6, b = (wc ? $('wcon') : bar).getBoundingClientRect().top - 6, w = innerWidth;
    if (b - a < 60) return;
    const x0 = TDX0 - 2, x1 = TDX0 + TDW * TDC + 2, z0 = TDZ0 - 2, z1 = TDZ0 + TDH * TDC + 2;
    let l = 1e9, r = -1e9, t = 1e9, d = -1e9;
    for (const [x, z] of [[x0, z0], [x1, z0], [x0, z1], [x1, z1]]) { const p = toScreen(x, 0, z); if (!p) return; l = Math.min(l, p.x); r = Math.max(r, p.x); t = Math.min(t, p.y); d = Math.max(d, p.y); }
    const s = Math.max((d - t) / (b - a), (r - l) / (w - 12));
    this.zk = clamp(this.zk * (1 + (s - 1) * .35), .6, 4); this.fpx = d - t;
    const off = (t + d) / 2 - (a + b) / 2; this.fz = clamp(this.fz + off / Math.max(1, d - t) * (z1 - z0) * .3, -20, 40); camPeek.z = camTarget.z = this.fz;
  },
  frame(dt) {
    this.fit();
    this.uiT -= dt; if (this.uiT <= 0) this.refresh();
    const c = octx; c.clearRect(0, 0, innerWidth, innerHeight); const k = clamp(innerHeight / 900, .7, 1.15);
    for (const u of units) {
      if (!u.alive || !u.td) continue; const p = toScreen(u.x, 2.9 * u.sc, u.z); if (!p) continue;
      const w = (u.tdBoss ? 70 : 30) * k, hh = (u.tdBoss ? 7 : 4) * k, x = p.x - w / 2;
      c.fillStyle = 'rgba(8,6,12,.78)'; c.fillRect(x - 1, p.y - 1, w + 2, hh + 2);
      c.fillStyle = u.tdDot && gameT < u.tdDot.until ? '#8dff5a' : gameT < u.slowUntil ? '#9fe8ff' : '#ff4d4d'; c.fillRect(x, p.y, w * clamp(u.hp / u.maxHp, 0, 1), hh);
    }
    for (let i = floaters.length - 1; i >= 0; i--) {
      const f = floaters[i]; f.t += dt; if (f.t > 1.1) { floaters.splice(i, 1); continue; }
      const p = toScreen(f.x, f.y + f.t * 3, f.z); if (!p) continue;
      c.globalAlpha = 1 - Math.max(0, f.t - .6) / .5; c.font = `800 ${14 * f.size * k}px Nunito, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle';
      c.lineWidth = 3; c.strokeStyle = 'rgba(0,0,0,.7)'; c.strokeText(f.text, p.x, p.y); c.fillStyle = f.color; c.fillText(f.text, p.x, p.y); c.globalAlpha = 1;
    }
  },
  refresh(force) {
    this.uiT = .2; const cfg = this.cfg;
    $('tdl').textContent = this.id === 'ring' ? `${t('td_onfield')} ${this.load || 0} / ${cfg.cap}` : `${t('td_lives')} ${Math.max(0, this.lives)}`;
    $('tdg').textContent = `${t('td_gold')} ${Math.floor(this.gold)}`;
    $('tdw').textContent = `${t('td_wave')} ${this.wave} / ${cfg.waves}`;
    const g = $('tdgo'); g.disabled = this.wave >= cfg.waves; g.textContent = this.wave >= cfg.waves ? t('td_wave') + ' ✓' : `${t('td_next')} · ${t('td_in', { s: Math.max(0, Math.ceil(this.nextT)) })}`;
    document.querySelectorAll('#tdbar .tdb').forEach(b => b.classList.toggle('poor', this.gold < TDT[b.dataset.t].cost));
    const tw = this.sel;
    if (tw) {
      const s = this.stat(tw), c = this.upCost(tw);
      $('tdsn').textContent = `${t('td_' + tw.type)} · ${t('td_lvl', { n: tw.lv })}`;
      $('tdss').textContent = t('td_stats', { d: Math.round(s.dmg + (s.dot || 0)), r: s.rng.toFixed(1) });
      $('tdup').textContent = tw.lv >= 4 ? t('td_max') : `${t('td_up')} · ${c}`; $('tdup').disabled = tw.lv >= 4 || this.gold < c;
      $('tdsell').textContent = `${t('td_sell')} · +${Math.round(tw.spent * .7)}`;
    }
  },
  end(win) {
    if (over) return; over = true; this.refresh(true);
    setTimeout(() => {
      const ui = $('tdui'); if (ui) ui.hidden = true;
      Snd.play(win ? 'win' : 'lose'); $('end').hidden = false;
      $('endt').textContent = win ? t('win') : t('lose'); $('endt').style.color = win ? TEAM_CSS[0] : '#ff8a8a';
      $('ends').textContent = win ? t('td_win') : t('td_lose');
      const coins = Hub.reward(win, Math.floor(this.kills / 15));
      $('endst').innerHTML = [...(coins ? [[t('coins_won'), '+' + coins]] : []), [t('td_s_wave'), `${this.wave} / ${this.cfg.waves}`], [t('td_s_kills'), this.kills], [t('td_s_towers'), this.towers.length]].map(([a, b]) => `<div><span>${a}</span><b>${b}</b></div>`).join('');
    }, HEADLESS ? 0 : 1600);
  },
};
