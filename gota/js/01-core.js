'use strict';
// ===== A: core, audio, data =====
const T = THREE;
const HEADLESS = !!window.__HEADLESS;
const $ = id => document.getElementById(id);
const rand = (a, b) => a + Math.random() * (b - a);
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const lerp = (a, b, t) => a + (b - a) * t;
const d2 = (a, b) => { const dx = a.x - b.x, dz = a.z - b.z; return dx * dx + dz * dz; };
const dst = (a, b) => Math.sqrt(d2(a, b));
// the map is laid out on a 240 grid and scaled by MAP_K (MAP must stay a multiple of 8 for the nav grids)
const MAP_K = 1.4, HALF = 120 * MAP_K, MAP = 240 * MAP_K, EDGE = HALF - 7;
const mk = v => Math.round(v * MAP_K * 10) / 10;
const TEAM_COL = [0xffb547, 0xa77bff];
const TEAM_CSS = ['#ffb547', '#a77bff'];
const TEAM_NAME = ['Quyosh', 'Oy'];
const IS_TOUCH = !HEADLESS && !!(window.matchMedia && matchMedia('(pointer: coarse)').matches);
// the bases sit in the far corners as on the classic map: the ancient (BASE), the fountain behind it, and a high ground
// (BASE_C, BASE_R) wide enough to hold the three lanes' last towers and barracks, which leave it far apart
const BASE = [{ x: mk(-89), z: mk(97) }, { x: mk(89), z: mk(-97) }];
const FOUNT = [{ x: mk(-107), z: mk(109) }, { x: mk(107), z: mk(-109) }];
const BASE_C = [{ x: mk(-86), z: mk(92) }, { x: mk(86), z: mk(-92) }], BASE_R = mk(36);

// ---------- graphics quality presets (menu: Past / O'rta / Yuqori) ----------
const QUALITY = {
  past: { name: 'Past', lines: 1, pr: 1, shadows: false, shadowMap: 1024, bloom: false, grade: false, grass: 2600, trees: 1300, ground: 1536, ambient: .4, pmax: 600 },
  orta: { name: "O'rta", lines: 2, pr: 1.25, shadows: true, shadowMap: 1024, bloom: true, grade: true, grass: 5200, trees: 2000, ground: 2048, ambient: .75, pmax: 1200 },
  yuqori: { name: 'Yuqori', lines: 3, pr: 2, shadows: true, shadowMap: 2048, bloom: true, grade: true, grass: 9500, trees: 2800, ground: 2048, ambient: 1, pmax: 2200 },
};
let QKEY = (() => { try { return localStorage.getItem('toj_q') || (IS_TOUCH ? 'orta' : 'yuqori'); } catch (e) { return 'orta'; } })();
if (!QUALITY[QKEY]) QKEY = 'orta';
const Q = QUALITY[QKEY];
if (window.PR_battery) { PR_battery.heavy = QKEY !== 'yuqori'; PR_battery.free = QKEY === 'yuqori'; } // phones: cool frame rate, full rate only in the best quality

// ---------- Hero data (original heroes) ----------
const HEROES = {
  temirqal: {
    name: 'Temirqal', role: 'Jangchi · yaqin jang', lane: 0, melee: true,
    desc: "Qalqonli temir botir. Oldinda turadi, dushmanni karaxt qilib, jamoani himoya qiladi.",
    hp: 660, hpL: 92, mana: 240, manaL: 22, dmg: 56, dmgL: 4.4, range: 2.6, cd: 1.15, speed: 9.4, armor: 4.5, armorL: .5, regen: 2.6, mregen: 1.2,
    ab: [
      { k: 'Q', name: 'Qalqon hamlasi', d: "Oldinga otiladi, yo'ldagi dushmanlarni urib 1 soniya karaxt qiladi.", cd: 9, mana: 60, range: 12, aim: 'dir', use: 'engage', icon: 'shield' },
      { k: 'W', name: "Bo'kirish", d: "Atrofdagi dushmanlarga zarar berib sekinlashtiradi, o'ziga zirh qo'shadi.", cd: 12, mana: 70, range: 7.5, aim: 'self', use: 'dmg', icon: 'roar' },
      { k: 'E', name: "Yer yorig'i", d: "Yerni yorib, chiziq bo'ylab dushmanlarga katta zarar beradi.", cd: 8, mana: 80, range: 16, aim: 'dir', use: 'dmg', icon: 'crack' },
      { k: 'R', name: "Temir girdob", d: "3.5 soniya aylanib, atrofdagilarni to'xtovsiz uradi. Tezligi oshadi.", cd: 45, mana: 150, range: 6, aim: 'self', use: 'ult', icon: 'spin' }]
  },
  yelqanot: {
    name: 'Yelqanot', role: 'Kamonchi · uzoqdan', lane: 2, melee: false, proj: 0xfff1b0,
    desc: "Shamol qanotli kamonchi. Uzoqdan otadi, tez qochadi, nayzasi butun yo'lakni teshib o'tadi.",
    hp: 500, hpL: 70, mana: 290, manaL: 26, dmg: 48, dmgL: 4.2, range: 13.5, cd: 1.0, speed: 10, armor: 2.5, armorL: .4, regen: 1.6, mregen: 1.4,
    ab: [
      { k: 'Q', name: "Besh o'q", d: "Yelpig'ich shaklida 5 ta o'q otadi.", cd: 7, mana: 55, range: 18, aim: 'dir', use: 'dmg', icon: 'fan' },
      { k: 'W', name: 'Shamol qadami', d: "10 qadam sakraydi va 2 soniya tezlashadi.", cd: 11, mana: 50, range: 10, aim: 'blink', use: 'escape', icon: 'wind' },
      { k: 'E', name: "Tuzoq o'qi", d: "Birinchi tekkan dushmanni 1.5 soniya joyida qotiradi.", cd: 10, mana: 70, range: 20, aim: 'dir', use: 'engage', icon: 'trap' },
      { k: 'R', name: "Bo'ron nayzasi", d: "Juda uzoqqa uchadigan nayza, yo'lidagi hammani teshib o'tadi.", cd: 50, mana: 160, range: 60, aim: 'dir', use: 'ult', icon: 'spear' }]
  },
  alanga: {
    name: 'Alanga', role: 'Sehrgar · uzoqdan', lane: 1, melee: false, proj: 0xff7a3c,
    desc: "Olov va muz sehrgari. Kuchli sehrlari bilan bir zarbada bir nechta dushmanni yiqitadi.",
    hp: 470, hpL: 66, mana: 380, manaL: 34, dmg: 44, dmgL: 3.8, range: 12, cd: 1.1, speed: 9.8, armor: 1.5, armorL: .35, regen: 1.4, mregen: 1.9,
    ab: [
      { k: 'Q', name: 'Olov shari', d: "Tekkan joyida portlaydigan olov shari.", cd: 5, mana: 70, range: 20, aim: 'dir', use: 'dmg', icon: 'fire' },
      { k: 'W', name: 'Muz halqa', d: "Atrofdagi dushmanlarni muzlatib, 1.4 soniya qotiradi.", cd: 13, mana: 90, range: 7, aim: 'self', use: 'engage', icon: 'ice' },
      { k: 'E', name: 'Uchqun sakrash', d: "11 qadam teleport bo'ladi, tushgan joyida uchqun portlaydi.", cd: 12, mana: 60, range: 11, aim: 'blink', use: 'escape', icon: 'bolt' },
      { k: 'R', name: 'Osmon toshi', d: "Tanlangan joyga osmondan tosh tushib, hammani uradi va karaxt qiladi.", cd: 55, mana: 180, range: 22, aim: 'point', use: 'ult', icon: 'meteor' }]
  },
  boron: {
    name: "Bo'ronbek", role: 'Jangchi · bolta', lane: 2, melee: true,
    desc: "Bolta va qalqonli dasht botiri. Dushman orasiga sakrab kirib, yerni titratadi.",
    hp: 640, hpL: 96, mana: 220, manaL: 20, dmg: 60, dmgL: 4.8, range: 2.7, cd: 1.1, speed: 9.6, armor: 3.5, armorL: .45, regen: 2.8, mregen: 1.1,
    ab: [
      { k: 'Q', name: 'Bolta otish', d: "Boltani oldinga uloqtiradi: yo'lidagi hammaga zarar berib, sekinlashtiradi.", cd: 7, mana: 50, range: 16, aim: 'dir', use: 'dmg', icon: 'axe' },
      { k: 'W', name: "Qon g'azabi", d: "5 soniya hujum tezligi +50% va har zarbadan 25% jon qaytaradi.", cd: 14, mana: 60, range: 0, aim: 'self', use: 'buff', icon: 'rage' },
      { k: 'E', name: 'Sakrash zarbasi', d: "Tanlangan joyga sakrab tushadi, atrofga zarar va sekinlik.", cd: 11, mana: 70, range: 11, aim: 'point', use: 'engage', icon: 'leap' },
      { k: 'R', name: 'Yer titrashi', d: "Yerni uch marta urib, katta doiradagi hammani karaxt qiladi.", cd: 48, mana: 150, range: 9, aim: 'self', use: 'ult', icon: 'quake' }]
  },
  soya: {
    name: 'Soya', role: 'Qotil · arbalet', lane: 0, melee: false, proj: 0xb98cff,
    desc: "Soyalarda yashiringan arbaletchi. Ko'rinmas bo'lib yaqinlashadi va bir zumda yo'q qiladi.",
    hp: 490, hpL: 68, mana: 270, manaL: 24, dmg: 52, dmgL: 4.9, range: 10, cd: .95, speed: 10.4, armor: 2.2, armorL: .4, regen: 1.6, mregen: 1.3,
    ab: [
      { k: 'Q', name: "Zaharli o'q", d: "Zaharli o'q: zarar beradi va 3 soniya zahar bilan kuydiradi.", cd: 6, mana: 50, range: 18, aim: 'dir', use: 'dmg', icon: 'poison' },
      { k: 'W', name: 'Soya pardasi', d: "3 soniya ko'rinmas bo'ladi va 35% tezlashadi. Keyingi zarbasi kuchli.", cd: 16, mana: 70, range: 0, aim: 'self', use: 'escape', icon: 'cloak' },
      { k: 'E', name: 'Ortga sakrash', d: "Orqaga sakrab, oldidagi dushmanlarga 3 ta o'q otadi.", cd: 10, mana: 55, range: 9, aim: 'dir', use: 'dmg', icon: 'flip' },
      { k: 'R', name: "O'q yomg'iri", d: "Tanlangan joyga 2 soniya davomida o'q yomg'iri yog'diradi.", cd: 50, mana: 160, range: 20, aim: 'point', use: 'ult', icon: 'rain' }]
  }
};
const HERO_IDS = ['temirqal', 'boron', 'alanga', 'yelqanot', 'soya'];

// battle spells (picked in the menu, one per match; bots do not use them)
const SPELLS = {
  shifo: { name: 'Shifo', d: "O'zingizga 30% va yaqin ittifoqchilarga 15% jon tiklaydi.", cd: 60, icon: 'heal' },
  chaqmoq: { name: 'Chaqmoq', d: "8 qadam ichidagi eng zaif dushmanga chaqmoq uradi (150 + 25/daraja).", cd: 45, icon: 'bolt' },
  sakrash: { name: 'Sakrash', d: "Joystik yoki qarash tomoniga 8 qadam sakraydi.", cd: 70, icon: 'blink' },
};

// cat: c consumable (stacks up to max, used up), p component, b assembled (from: parts, rc: recipe gold; cost is the total)
// s: stats (dmg, hp, mana, armor, regen, mregen, spd, as, amp, ls, crit, cdr); act: active { cd, aim: self | point | foe, range };
// fx: effect line under the stats; col: colour of its flash
const ITEMS = [
  { id: 'kuza', cat: 'c', name: "Shifo ko'zasi", cost: 100, max: 5, s: {}, act: { cd: 1, aim: 'self' }, col: 0x7dff8a, fx: "10 s ichida 400 jon tiklaydi. Zarar olsangiz to'xtaydi." },
  { id: 'mkuza', cat: 'c', name: "Mana ko'zasi", cost: 80, max: 5, s: {}, act: { cd: 1, aim: 'self' }, col: 0x7fb2ff, fx: '10 s ichida 200 mana tiklaydi.' },
  { id: 'ward', cat: 'c', name: "Kuzatuv ko'zi", cost: 75, max: 4, s: {}, act: { cd: 1, aim: 'point', range: 10 }, col: 0xffd36a, fx: "Tanlangan joyga qo'yiladi va 6 daqiqa atrofni tumandan ochadi." },
  { id: 'sentry', cat: 'c', name: "Haqiqat ko'zi", cost: 150, max: 4, s: {}, act: { cd: 1, aim: 'point', range: 10 }, col: 0xc9a8ff, fx: "4 daqiqa tumanni ochadi va atrofdagi ko'rinmas dushmanlarni ko'rsatadi." },
  { id: 'tp', cat: 'c', name: "Ko'chish o'rami", cost: 120, max: 3, s: {}, act: { cd: 6, aim: 'tp' }, col: 0x7fe8ff, fx: "3 s dan keyin o'z minorangizga ko'chiradi: xaritada ko'rilayotgan joyga eng yaqiniga, aks holda yo'lagingizdagi eng oldingi minoraga." },
  { id: 'dust', cat: 'c', name: "Ayg'oqchi kukuni", cost: 100, max: 3, s: {}, act: { cd: 1, aim: 'self' }, col: 0xf2e6c8, fx: "Atrofdagi ko'rinmas dushmanlarni 8 s davomida ochib beradi." },

  { id: 'pichoq', cat: 'p', name: 'Pichoq', cost: 300, s: { dmg: 8 } },
  { id: 'qilich', cat: 'p', name: 'Temir qilich', cost: 700, s: { dmg: 18 } },
  { id: 'yogoch', cat: 'p', name: "Yog'och qalqon", cost: 250, s: { armor: 3 } },
  { id: 'zirh', cat: 'p', name: 'Qalqon zirh', cost: 650, s: { armor: 6 } },
  { id: 'jontosh', cat: 'p', name: 'Jon toshi', cost: 300, s: { hp: 120 } },
  { id: 'yurak', cat: 'p', name: 'Ona yurak', cost: 750, s: { hp: 280 } },
  { id: 'etik', cat: 'p', name: 'Shamol etik', cost: 500, s: { spd: .15 } },
  { id: 'buloq', cat: 'p', name: 'Hayot buloqi', cost: 650, s: { regen: 5 } },
  { id: 'marjon', cat: 'p', name: "Ko'k marjon", cost: 300, s: { mregen: 2 } },
  { id: 'tilsim', cat: 'p', name: 'Tilsim tosh', cost: 700, s: { mana: 180, mregen: 2 } },
  { id: 'qolqop', cat: 'p', name: "Tez qo'lqop", cost: 400, s: { as: .12 } },
  { id: 'tish', cat: 'p', name: 'Ilon tishi', cost: 900, s: { as: .3 } },
  { id: 'kitob', cat: 'p', name: 'Sehr kitobi', cost: 1100, s: { amp: .2 } },
  { id: 'niqob', cat: 'p', name: 'Vampir niqobi', cost: 500, s: { ls: .08 } },

  { id: 'bilak', cat: 'b', name: "Qo'riqchi bilaguzuk", from: ['pichoq', 'yogoch'], rc: 100, s: { dmg: 6, armor: 2, regen: 2 } },
  { id: 'qontig', cat: 'b', name: "Qon tig'i", from: ['qilich', 'niqob'], rc: 200, s: { dmg: 20, ls: .15 }, act: { cd: 30, aim: 'self' }, col: 0xff4a4a, fx: "Faol: 5 s davomida +40% jon so'rish (30 s)." },
  { id: 'burgut', cat: 'b', name: "Burgut ko'zi", from: ['qilich', 'pichoq'], rc: 300, s: { dmg: 28, crit: .25 } },
  { id: 'shamshir', cat: 'b', name: 'Oltin shamshir', from: ['burgut', 'tish'], rc: 600, s: { dmg: 45, as: .3, crit: .25 } },
  { id: 'toj', cat: 'b', name: 'Sher yuragi', from: ['yurak', 'qilich'], rc: 500, s: { dmg: 30, hp: 350 }, act: { cd: 35, aim: 'self' }, col: 0xffc857, fx: "Faol: na'ra, atrofdagi dushmanlar 1.2 s hushdan ketadi (35 s)." },
  { id: 'tikan', cat: 'b', name: 'Tikanli sovut', from: ['zirh', 'jontosh'], rc: 400, s: { armor: 10, hp: 300 }, fx: "Yaqin jangdagi zarbaning 20% ini hujumchiga qaytaradi." },
  { id: 'tayoq', cat: 'b', name: "Bo'ron tayog'i", from: ['kitob', 'tilsim'], rc: 300, s: { amp: .3, mana: 250 }, act: { cd: 20, aim: 'foe', range: 10 }, col: 0x9fe8ff, fx: "Faol: dushmanni 2 s havoga ko'taradi (20 s)." },
  { id: 'soat', cat: 'b', name: 'Qum soat', from: ['marjon', 'tilsim'], rc: 300, s: { cdr: .2, mana: 150 } },
  { id: 'qanot', cat: 'b', name: 'Oq qanot', from: ['etik', 'jontosh'], rc: 200, s: { spd: .2, regen: 3 } },
  { id: 'sakrash', cat: 'b', name: 'Sakrash etigi', from: ['etik'], rc: 900, s: { spd: .1 }, act: { cd: 12, aim: 'blink', range: 10 }, col: 0xc9a8ff, fx: "Faol: 10 m gacha bir zumda sakraydi (12 s). Qahramondan zarar olgach 3 s ishlamaydi." },
  { id: 'bolga', cat: 'b', name: "Momaqaldiroq bolg'asi", from: ['qilich', 'qolqop'], rc: 500, s: { dmg: 20, as: .15 }, fx: "25% ehtimol bilan zanjir chaqmoq: 120 zarar, 4 nishon." },
  { id: 'gurzi', cat: 'b', name: 'Tosh gurzi', from: ['qilich', 'jontosh'], rc: 500, s: { dmg: 24, hp: 150 }, fx: "15% ehtimol bilan 1 s hushdan ketkazadi." },
  { id: 'nayza', cat: 'b', name: 'Sovuq nayza', from: ['pichoq', 'marjon'], rc: 400, s: { dmg: 15 }, fx: "Zarba 2 s davomida 25% sekinlatadi." },
  { id: 'plash', cat: 'b', name: 'Soya plashi', from: ['pichoq', 'qolqop'], rc: 600, s: { dmg: 15, as: .15 }, act: { cd: 25, aim: 'self' }, col: 0x9b7bff, fx: "Faol: 10 s ko'rinmaslik, birinchi zarba +150 (25 s)." },
  { id: 'jimlik', cat: 'b', name: 'Jimlik tilsimi', from: ['kitob', 'marjon'], rc: 500, s: { amp: .15, mregen: 3 }, act: { cd: 18, aim: 'foe', range: 9 }, col: 0xc9a8ff, fx: "Faol: dushmanni 4 s jim qiladi (18 s)." },
  { id: 'sqalqon', cat: 'b', name: 'Sehr qalqoni', from: ['yurak', 'tilsim'], rc: 600, s: { hp: 280, mana: 180 }, fx: "Har 15 s da bitta dushman sehrini to'sadi." },
  { id: 'tog', cat: 'b', name: "Tog' qalqoni", from: ['zirh', 'qilich'], rc: 900, s: { dmg: 10, armor: 4 }, act: { cd: 60, aim: 'self' }, col: 0xffd36a, fx: "Faol: 6 s sehrga daxlsizlik, sekinlatish va jimlikni olib tashlaydi (60 s)." },
  { id: 'qongiroq', cat: 'b', name: "Shifo qo'ng'irog'i", from: ['buloq', 'yogoch'], rc: 400, s: { regen: 4, armor: 2 }, act: { cd: 40, aim: 'self' }, col: 0x7dff8a, fx: "Faol: atrofdagi ittifoqchi qahramonlarga +250 jon (40 s)." },
  { id: 'bayroq', cat: 'b', name: "Jangchi bayrog'i", from: ['zirh', 'qolqop'], rc: 600, s: { armor: 8, as: .2 }, fx: "Aura: ittifoqchilarga +15% hujum tezligi va +3 zirh, dushmanlarga −3 zirh." },
  { id: 'nay', cat: 'b', name: 'Hayot nayi', from: ['buloq', 'marjon'], rc: 300, s: {}, fx: "Aura: ittifoqchilarga +3 jon/s va +1.5 mana/s." },
  { id: 'feniks', cat: 'b', name: 'Feniks pati', from: ['yurak', 'buloq', 'jontosh'], rc: 1200, s: { hp: 400, regen: 6 }, fx: "O'lganda 5 s dan keyin shu joyda 50% jon bilan tiriladi (180 s da bir marta)." },
  { id: 'kozgu', cat: 'b', name: "Yolg'on ko'zgu", from: ['qolqop', 'etik'], rc: 700, s: { as: .15, spd: .1 }, act: { cd: 40, aim: 'self' }, col: 0xc9e8ff, fx: "Faol: 15 s ga 2 ta xayoliy nusxa (40 s)." },
  { id: 'tor', cat: 'b', name: "To'r tayog'i", from: ['kitob', 'jontosh'], rc: 400, s: { amp: .15, hp: 150 }, act: { cd: 16, aim: 'foe', range: 9 }, col: 0x9dff9d, fx: "Faol: dushmanni 2 s joyida ushlab qoladi (16 s)." },
  { id: 'olov', cat: 'b', name: 'Olov toji', from: ['qilich', 'buloq'], rc: 1200, s: { dmg: 30 }, fx: "Aura: atrofdagi dushmanlarga soniyasiga 35 zarar." },
];
for (const it of ITEMS) {
  it.fx = it.fx || '';
  if (it.from) it.cost = it.rc + it.from.reduce((a, id) => a + ITEMS.find(p => p.id === id).cost, 0);
}
// what each hero class buys, in order (bots follow it; the shop shows it as the recommended list)
const CLS_BUILD = {
  tank: ['etik', 'toj', 'tikan', 'bayroq', 'tog', 'feniks'],
  fighter: ['etik', 'qontig', 'gurzi', 'toj', 'tog', 'feniks'],
  assassin: ['etik', 'plash', 'burgut', 'qontig', 'shamshir', 'tog'],
  marksman: ['etik', 'nayza', 'burgut', 'shamshir', 'bolga', 'qontig', 'feniks'],
  mage: ['etik', 'soat', 'tayoq', 'jimlik', 'sqalqon', 'tor'],
  support: ['etik', 'qongiroq', 'nay', 'bayroq', 'soat', 'feniks'],
};
const BOT_BUILD = { temirqal: CLS_BUILD.tank, boron: CLS_BUILD.fighter, yelqanot: CLS_BUILD.marksman, alanga: CLS_BUILD.mage, soya: CLS_BUILD.assassin };
const DIFF = {
  oson: { name: 'Oson', think: .55, cast: .35, gold: .8, dmg: .9, iq: .3 },
  orta: { name: "O'rta", think: .32, cast: .65, gold: 1, dmg: 1, iq: .75 },
  qiyin: { name: 'Qiyin', think: .18, cast: .95, gold: 1.25, dmg: 1.1, iq: 1 },
};

const GLB_URL = {knight:'c386912e4ee770f42e0ff6dfe62b0da2',mage:'a398df5829cdab33f1697aeef433cdbe',ranger:'150814844415e24fa402db6089eb4c72',barbarian:'cead9137823a5e3bf3d322c2179bacd6',rogue:'53cd88a75260b8426ad4a205c62840a9',skwarrior:'eb7fa5c0ea095b5a00d50c61d3f1b3a1',skrogue:'db160a6e9805d7bf24c81b9abad3724e',skminion:'28f3011cc23ceeda306e7bb794d3f570',skmage:'585d6792c5ab38d78ad23ca5c0fbcc62',props:'6838f7f37437af0d0133393c4c137359'};
// local copies live in assets/; the claude.ai artifact host serves them as blobs
const ON_ARTIFACT = /claude|anthropic/.test(location.hostname) && !/localhost/.test(location.hostname);
const glbUrl = name => (ON_ARTIFACT && GLB_URL[name]) ? '/_blob/' + GLB_URL[name] : 'assets/' + name + '.glb';
// ===== A2: 3D model assets (KayKit packs by Kay Lousberg, CC0) =====
const ASSETS = { ok: false, chars: {}, props: {}, clips: { adv: {}, skl: {} }, own: {} };
const CHAR_FILES = ['knight', 'mage', 'ranger', 'barbarian', 'rogue', 'skwarrior', 'skrogue', 'skminion', 'skmage'];
const SKL_CHARS = { skwarrior: 1, skrogue: 1, skminion: 1, skmage: 1 };
// our own rigged Blender models (each GLB carries its own clips); a missing file falls back to the old pack
const OWN_CHARS = [...HERO_IDS.map(id => 'hero_' + id), 'sun_melee', 'sun_ranged', 'moon_melee', 'moon_ranged', 'camp_small', 'camp_big', 'boss_gold', 'boss_buff'];
function loadAssets(onProgress) {
  const inject = window.__ASSET_LOADER;
  if ((HEADLESS && !inject) || !T.GLTFLoader) return Promise.resolve(false);
  const files = [...CHAR_FILES, 'props'];
  // our own Blender-made models: a missing one only means its old stand-in is used
  // hero_<id>.glb: our own rigged heroes, each with its own clips (ASSETS.own[key])
  // blight.glb: props of the Moon clan's dead lands (withered trees, bones, spike rocks)
  // undeadtower.glb: the Moon clan's bone spire (tools/blender/undead_tower.py)
  const extra = ['treetower', 'undeadtower', 'blight', ...OWN_CHARS];
  const loader = inject ? null : new T.GLTFLoader(); let done = 0; const total = files.length + extra.length;
  const one = name => inject ? inject(name).then(g => [name, g]) : new Promise((res, rej) => loader.load(glbUrl(name), g => { done++; onProgress && onProgress(done / total); res([name, g]); }, undefined, rej));
  const opt = name => one(name).catch(e => { done++; console.warn('optional model', name, e); return null; });
  return Promise.all([...files.map(one), ...extra.map(opt)]).then(list => {
    for (const [name, g] of list.filter(Boolean)) {
      g.scene.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; if (o.material) { o.material.side = o.material.alphaTest > 0 ? T.DoubleSide : T.FrontSide; if ('metalness' in o.material) { o.material.metalness = 0; o.material.roughness = .85; } o.material = Toon.convert(o.material); } } });
      if (name === 'props' || name === 'blight') { for (const c of g.scene.children) ASSETS.props[c.name] = c; continue; }
      if (OWN_CHARS.includes(name)) { ASSETS.chars[name] = g.scene; const cl = ASSETS.own[name] = {}; for (const c of g.animations) cl[c.name] = c; continue; }
      if (extra.includes(name)) { ASSETS.props[name] = g.scene; continue; }
      ASSETS.chars[name] = g.scene;
      if (name === 'knight') for (const c of g.animations) ASSETS.clips.adv[c.name] = c;
      if (name === 'skwarrior') for (const c of g.animations) ASSETS.clips.skl[c.name] = c;
    }
    // walking/running clips must not drag the model off its spot (root motion)
    for (const fam of ['adv', 'skl']) for (const c of Object.values(ASSETS.clips[fam])) c.tracks = c.tracks.filter(t => !(/\.position$/.test(t.name) && /^(root|Rig)\./.test(t.name)));
    if (ASSETS.gaveUp) return false; ASSETS.ok = true; return true;
  }).catch(e => { console.warn('assets', e); ASSETS.ok = false; return false; });
}

// clone a prop and scale it uniformly; materials shared
function propClone(key, scale = 1) {
  const p = ASSETS.props[key]; if (!p) return new T.Group();
  const c = p.clone(true); c.position.set(0, 0, 0); c.rotation.set(0, 0, 0); c.scale.setScalar(scale);
  return c;
}
// instance a prop many times (one InstancedMesh per sub-mesh). items: [{x,z,s,ry,col?}]
const _im4 = new T.Matrix4(), _iq = new T.Quaternion(), _iv = new T.Vector3(), _is = new T.Vector3(), _iy = new T.Vector3(0, 1, 0);
function instanceProp(key, items, opts = {}) {
  const p = ASSETS.props[key]; if (!p || !items.length) return [];
  p.updateMatrixWorld(true);
  const inv = new T.Matrix4().copy(p.matrixWorld).invert(); const out = [];
  p.traverse(o => {
    if (!o.isMesh) return;
    const local = new T.Matrix4().multiplyMatrices(inv, o.matrixWorld);
    let mat = o.material; if (opts.tint) { mat = mat.clone(); }
    const im = new T.InstancedMesh(o.geometry, mat, items.length);
    items.forEach((it, i) => {
      _iq.setFromAxisAngle(_iy, it.ry || 0); _im4.compose(_iv.set(it.x, it.y ?? gy(it.x, it.z), it.z), _iq, _is.set(it.s, it.s * (it.sy || 1), it.s));
      _im4.multiply(local); im.setMatrixAt(i, _im4);
      if (it.col !== undefined) im.setColorAt(i, it.col);
    });
    im.castShadow = opts.cast !== false; im.receiveShadow = true; im.frustumCulled = false;
    scene.add(im); out.push(im);
  });
  return out;
}

// ---------- animated characters ----------
function charModel(key, height, team, opts = {}) {
  const src = ASSETS.chars[key]; if (!src) return null;
  const root = new T.Group();
  const m = T.SkeletonUtils.clone(src);
  const k = height / (SKL_CHARS[key] ? 2.45 : 2.4); m.scale.setScalar(k);
  // tint per team so both sides of the same hero read differently
  const tint = opts.tint;
  m.traverse(o => {
    if (!o.isMesh) return;
    o.castShadow = opts.shadow !== false; o.receiveShadow = false;
    if (opts.team !== undefined) {  // own heroes: recolour the team cloth and the glow per side
      const nm = o.material.name || '';
      if (/TeamCloth/.test(nm)) { o.material = o.material.clone(); o.material.color = new T.Color(TEAM_COL[opts.team]).lerp(new T.Color(0xffffff), .1); Toon.rim(o.material); }
      else if (/TeamGlow/.test(nm)) o.material = new T.MeshBasicMaterial({ color: new T.Color(TEAM_COL[opts.team]).lerp(new T.Color(0xffffff), .55) });
    }
    if (tint !== undefined || opts.eyes) {
      o.material = o.material.clone();
      if (tint !== undefined) o.material.color.multiply(new T.Color(tint));
      if (opts.eyes && /Eyes/.test(o.name)) { o.material.emissive = new T.Color(opts.eyes); o.material.emissiveIntensity = 2.2; }
      Toon.rim(o.material);
    }
  });
  if (opts.weapons) for (const [bone, prop, s] of opts.weapons) { const b = m.getObjectByName(bone); if (b) { const w = propClone(prop, s || 1); b.add(w); } }
  root.add(m); Toon.outline(root, opts.line || 2);
  const mixer = new T.AnimationMixer(m);
  const clips = ASSETS.own[key] || ASSETS.clips[SKL_CHARS[key] ? 'skl' : 'adv'];
  root.userData = { mixer, clips, actions: {}, cur: null, model: m, rig: true };
  return root;
}
function playAnim(ud, name, opt = {}) {
  if (!ud.mixer) return null;
  const clip = ud.clips[name] || ud.clips[opt.fallback]; if (!clip) return null;
  let a = ud.actions[clip.name]; if (!a) a = ud.actions[clip.name] = ud.mixer.clipAction(clip);
  if (ud.cur === a && !opt.restart) { if (opt.ts) a.timeScale = opt.ts; return a; }
  a.reset(); a.enabled = true; a.setEffectiveWeight(1);
  a.setLoop(opt.once ? T.LoopOnce : T.LoopRepeat, Infinity); a.clampWhenFinished = !!opt.once;
  a.timeScale = opt.ts || 1;
  if (ud.cur && ud.cur !== a) a.crossFadeFrom(ud.cur, opt.fade ?? .15, false);
  a.play(); ud.cur = a; ud.curName = name; return a;
}
const HERO_RIG = {
  temirqal: { key: 'knight', tint: [0xfff1d6, 0xd6e6ff], atk: ['1H_Melee_Attack_Chop', '1H_Melee_Attack_Slice_Diagonal', '1H_Melee_Attack_Slice_Horizontal'], cast: ['Dodge_Forward', 'Cheer', '2H_Melee_Attack_Chop', '2H_Melee_Attack_Spinning'] },
  alanga: { key: 'mage', tint: [0xffe6d6, 0xdcd6ff], atk: ['Spellcast_Shoot'], cast: ['Spellcast_Shoot', 'Spellcast_Raise', 'Dodge_Forward', 'Spellcast_Long'] },
  yelqanot: { key: 'ranger', tint: [0xf1ffd6, 0xd6f3ff], atk: ['2H_Ranged_Shoot'], cast: ['2H_Ranged_Shoot', 'Dodge_Forward', '2H_Ranged_Shoot', 'Throw'] },
  boron: { key: 'barbarian', tint: [0xffe0c8, 0xd0dcff], atk: ['1H_Melee_Attack_Chop', '1H_Melee_Attack_Slice_Horizontal', '2H_Melee_Attack_Chop'], cast: ['Throw', 'Cheer', 'Dodge_Forward', '2H_Melee_Attack_Chop'] },
  soya: { key: 'rogue', tint: [0xe8d8ff, 0xc8c0ff], atk: ['1H_Ranged_Shoot'], cast: ['1H_Ranged_Shoot', 'Block', 'Dodge_Forward', 'Spellcast_Raise'] },
};
