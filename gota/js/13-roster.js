'use strict';
// ===== R: the roster. Thirty more heroes on top of the first five: each has its own class, lane, look
// (tools/blender/hero_gen.py) and four abilities built from the kit in 12-kit.js. Uzbek is the source
// text; Russian and English go into DATA_I18N so localizeData() applies them like the rest. =====

Object.assign(ICONS, {
  boulder: '<path d="M5 17l-1-5 4-5 6-1 5 4 1 6-4 3H8z"/><path d="M9 11l3 2 3-1"/>',
  chain: '<rect x="2.5" y="9" width="10" height="6" rx="3"/><rect x="11.5" y="9" width="10" height="6" rx="3"/>',
  storm: '<path d="M6 14a4 4 0 0 1 1-8 5 5 0 0 1 9-1 4 4 0 0 1 2 8"/><path d="M12 12l-2 5h4l-2 5"/>',
  wolf: '<path d="M4 4l4 5h8l4-5v9l-3 5-5 3-5-3-3-5z"/><path d="M9 13h.01M15 13h.01M11 17h2"/>',
  mark: '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3"/><path d="M12 2v4M12 18v4M2 12h4M18 12h4"/>',
  bell: '<path d="M6 16v-5a6 6 0 0 1 12 0v5l2 2H4z"/><path d="M10 20a2 2 0 0 0 4 0"/>',
  skull: '<path d="M5 11a7 7 0 0 1 14 0v4l-2 1v3H7v-3l-2-1z"/><circle cx="9" cy="12" r="1.5"/><circle cx="15" cy="12" r="1.5"/>',
  cage: '<path d="M5 21V9a7 7 0 0 1 14 0v12M9 21V4.5M15 21V4.5M5 21h14M5 14h14"/>',
  scythe: '<path d="M7 22L15 3"/><path d="M15 3C10 3 5 6 3 10c4-2 8-2 11-1"/>',
  hammer: '<path d="M4 20l9-9"/><path d="M11 5l4-2 6 6-2 4z"/>',
  anvil: '<path d="M4 8h12a4 4 0 0 0 4-3H8M7 8v4h10V8M9 12l-2 6h10l-2-6M5 20h14"/>',
  dash: '<path d="M3 12h12M3 7h8M3 17h8"/><path d="M15 7l5 5-5 5"/>',
  smoke: '<path d="M4 15a4 4 0 0 1 4-4 5 5 0 0 1 9 1 3 3 0 0 1 0 6H8a4 4 0 0 1-4-3z"/><path d="M8 8a3 3 0 0 1 5-3"/>',
  coin: '<circle cx="12" cy="12" r="8"/><path d="M12 6.5v11M9 9.5h4.5a1.8 1.8 0 0 1 0 3.5H10a1.8 1.8 0 0 0 0 3.5H15"/>',
  club: '<path d="M5 20l6-6"/><path d="M10 9l5-6 6 6-6 5z"/>',
  star: '<path d="M12 3l2.6 5.6 6 .7-4.5 4.1 1.2 6L12 16.5l-5.3 2.9 1.2-6-4.5-4.1 6-.7z"/>',
  comet: '<circle cx="16" cy="8" r="4"/><path d="M13 11L3 21M10 8l-6 6M16 14l-6 6"/>',
  totem: '<path d="M8 3h8v18H8z"/><path d="M8 9h8M8 15h8M10 6h.01M14 6h.01M10 12h4"/>',
  note: '<path d="M9 18V5l11-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="17" cy="16" r="3"/>',
  serpent: '<path d="M4 20c4 0 4-4 8-4s4 4 8 0M20 16c0-4-6-3-6-7s4-5 6-5"/>',
  eye: '<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M5 19l2-2M17 7l2-2"/>',
  curse: '<path d="M12 3c-4 3-6 6-6 10a6 6 0 0 0 12 0c0-4-2-7-6-10z"/><path d="M9 14l6-3M9 11l6 3"/>',
  mirror: '<ellipse cx="12" cy="10" rx="6" ry="7"/><path d="M12 17v4M9 21h6M10 6l3 6"/>',
  moon: '<path d="M20 15A8 8 0 0 1 9 4a8 8 0 1 0 11 11z"/>',
  tornado: '<path d="M3 4h18M5 8h14M7 12h10M9 16h6M11 20h2"/>',
  rocket: '<path d="M5 19l3-3M14 4c4 0 6 2 6 6l-8 8-6-6z"/><path d="M8 12l-3 1 1-4 4-1M12 16l-1 3 4-1 1-4"/>',
  ghost: '<path d="M6 20V10a6 6 0 0 1 12 0v10l-2-2-2 2-2-2-2 2-2-2z"/><path d="M10 10h.01M14 10h.01"/>',
  dragon: '<path d="M3 14l6-2 3-7 2 5 6-3-3 7 4 3-8 1-3 4-1-4z"/>',
  flower: '<circle cx="12" cy="9" r="2.5"/><path d="M12 6.5a3 3 0 1 1 3-1M14.5 9a3 3 0 1 1-1 3M12 11.5a3 3 0 1 1-3 1M9.5 9a3 3 0 1 1 1-3M12 12v9M12 17l3-2"/>',
  sleep: '<path d="M4 6h6l-6 7h6M14 12h5l-5 6h5"/>',
  vine: '<path d="M4 20c6-2 4-8 8-10s4-6 8-6"/><path d="M8 15c-2-1-3-3-2-5 2 0 3 2 2 5zM14 9c0-3 2-4 4-4 0 2-2 4-4 4z"/>',
  tree: '<path d="M12 22v-7"/><path d="M12 3l6 8h-3l4 5H5l4-5H6z"/>',
  crown: '<path d="M3 8l4 4 5-7 5 7 4-4-2 11H5z"/>',
  claw: '<path d="M6 20c0-6 1-10 4-15M11 20c0-6 1-10 3-15M16 20c0-5 1-8 3-12"/>',
  soul: '<path d="M12 21c-4-2-6-5-6-9 0-3 3-5 3-9 2 2 3 4 3 6 1-1 2-2 2-4 3 3 4 5 4 7 0 4-2 7-6 9z"/>',
  wing: '<path d="M3 18c4-1 7-4 9-10 2 5 5 9 9 10-3 1-6 0-9-3-3 3-6 4-9 3z"/>',
});

// ---------- classes: base stats, the bots' shopping list and a menu filter ----------
const CLS = {
  tank: { hp: 700, hpL: 98, mana: 240, manaL: 22, dmg: 54, dmgL: 4.2, range: 2.6, cd: 1.2, speed: 9.3, armor: 4.5, armorL: .5, regen: 2.8, mregen: 1.2 },
  fighter: { hp: 630, hpL: 92, mana: 230, manaL: 21, dmg: 58, dmgL: 4.7, range: 2.7, cd: 1.1, speed: 9.6, armor: 3.5, armorL: .45, regen: 2.6, mregen: 1.1 },
  assassin: { hp: 540, hpL: 76, mana: 250, manaL: 22, dmg: 58, dmgL: 5, range: 2.6, cd: 1.0, speed: 10.4, armor: 2.6, armorL: .4, regen: 1.8, mregen: 1.2 },
  marksman: { hp: 500, hpL: 70, mana: 280, manaL: 25, dmg: 50, dmgL: 4.7, range: 13, cd: 1.0, speed: 10, armor: 2.4, armorL: .4, regen: 1.6, mregen: 1.4 },
  mage: { hp: 470, hpL: 66, mana: 380, manaL: 34, dmg: 44, dmgL: 3.8, range: 12, cd: 1.1, speed: 9.8, armor: 1.5, armorL: .35, regen: 1.4, mregen: 1.9 },
  support: { hp: 500, hpL: 72, mana: 360, manaL: 32, dmg: 42, dmgL: 3.6, range: 11, cd: 1.15, speed: 9.9, armor: 2, armorL: .4, regen: 1.6, mregen: 1.8 },
};
const CLS_BUILD = {
  tank: ['etik', 'yurak', 'zirh', 'tikan', 'toj', 'buloq'],
  fighter: ['etik', 'qontig', 'yurak', 'toj', 'tikan', 'shamshir'],
  assassin: ['etik', 'qilich', 'burgut', 'qontig', 'shamshir', 'zirh'],
  marksman: ['etik', 'qilich', 'tish', 'burgut', 'shamshir', 'qontig'],
  mage: ['etik', 'tilsim', 'kitob', 'soat', 'tayoq', 'yurak'],
  support: ['etik', 'tilsim', 'soat', 'buloq', 'kitob', 'qanot'],
};
// [uz, ru, en]
const CLS_NAME = {
  tank: ['Himoyachi', 'Защитник', 'Tank'], fighter: ['Jangchi', 'Воин', 'Fighter'], assassin: ['Qotil', 'Убийца', 'Assassin'],
  marksman: ['Mergan', 'Стрелок', 'Marksman'], mage: ['Sehrgar', 'Маг', 'Mage'], support: ['Madadkor', 'Поддержка', 'Support'],
};
const RANGE_WORD = { melee: ['yaqin jang', 'ближний бой', 'melee'], ranged: ['uzoqdan', 'дальний бой', 'ranged'] };
Object.assign(HEROES.temirqal, { cls: 'tank' }); Object.assign(HEROES.boron, { cls: 'fighter' }); Object.assign(HEROES.alanga, { cls: 'mage' });
Object.assign(HEROES.yelqanot, { cls: 'marksman' }); Object.assign(HEROES.soya, { cls: 'assassin' });

// one hero: ab rows are [icon, aim, range, cd, mana, use, need?]; txt: { uz|ru|en: [name, desc, [[ability, what it does] ×4]] }
function addHero(id, cls, lane, o, ab, txt) {
  const melee = !!o.melee, rw = RANGE_WORD[melee ? 'melee' : 'ranged'];
  const d = Object.assign({ cls, lane, melee }, CLS[cls], o);
  d.name = txt.uz[0]; d.desc = txt.uz[1]; d.role = CLS_NAME[cls][0] + ' · ' + rw[0];
  d.ab = ab.map(([icon, aim, range, cd, mana, use, need], i) => ({ k: 'QWER'[i], name: txt.uz[2][i][0], d: txt.uz[2][i][1], cd, mana, range, aim, use, need, icon }));
  HEROES[id] = d; HERO_IDS.push(id); BOT_BUILD[id] = CLS_BUILD[cls];
  HERO_RIG[id] = { key: melee ? (cls === 'tank' ? 'knight' : 'barbarian') : cls === 'marksman' ? 'ranger' : 'mage', tint: [0xffffff, 0xd6e0ff], atk: ['Attack_A', 'Attack_B'], cast: ['Cast_Q', 'Cast_W', 'Cast_E', 'Cast_R'] };
  for (const [lg, li] of [['ru', 1], ['en', 2]]) {
    const D = DATA_I18N[lg]; if (!D || !txt[lg]) continue;
    D.heroes[id] = [txt[lg][0], CLS_NAME[cls][li] + ' · ' + rw[li], txt[lg][1], txt[lg][2]];
  }
}
for (const [lg, li] of [['ru', 1], ['en', 2]]) {
  const D = DATA_I18N[lg]; if (!D) continue;
  for (const [id, cls] of [['temirqal', 'tank'], ['boron', 'fighter'], ['alanga', 'mage'], ['yelqanot', 'marksman'], ['soya', 'assassin']]) if (D.heroes[id]) D.heroes[id][1] = CLS_NAME[cls][li] + ' · ' + RANGE_WORD[HEROES[id].melee ? 'melee' : 'ranged'][li];
}
for (const id of ['temirqal', 'boron', 'alanga', 'yelqanot', 'soya']) HEROES[id].role = CLS_NAME[HEROES[id].cls][0] + ' · ' + RANGE_WORD[HEROES[id].melee ? 'melee' : 'ranged'][0];

const isGuest = () => NET.on && NET.role === 'guest';
const around = (h, i, n, r = 2.2) => { const a = i / n * 6.283 + h.face; return [h.x + Math.cos(a) * r, h.z + Math.sin(a) * r]; };
const shake2 = (h, k) => { if (camTarget && Math.hypot(h.x - camTarget.x, h.z - camTarget.z) < 40) shake = Math.max(shake, k); };
function shrinkFx(u, dur) { if (!u.mesh || HEADLESS) return; const m = u.mesh; addFx(new T.Group(), dur, (g, k) => m.scale.setScalar(u.alive && k < .99 ? .55 : 1)); after(dur + .05, () => m.scale.setScalar(1)); }

// ======================= 1. Qoyatosh — a living cliff =======================
addHero('qoyatosh', 'tank', 0, { melee: true, hp: 740, armor: 5, speed: 9 }, [
  ['boulder', 'dir', 15, 9, 70, 'engage'], ['shield', 'self', 0, 16, 60, 'buff'], ['quake', 'self', 6, 10, 70, 'dmg'], ['meteor', 'point', 13, 60, 160, 'ult']], {
  uz: ['Qoyatosh', "Tog'dan uzilib tirilgan tosh gigant. Sekin, lekin uni yiqitish juda qiyin.", [
    ['Tosh uloqtirish', "Katta tosh otadi: birinchi tekkan dushmanga zarar berib, karaxt qiladi."], ['Tosh teri', "5 soniya zarbalarni yutadigan qalqon va qo'shimcha zirh oladi."],
    ['Yer zarbasi', "Yerni musht bilan urib, atrofdagilarga zarar beradi va sekinlashtiradi."], ["Ko'chki", "Tanlangan joyga qulab tushadi: katta doiradagi hammani uradi va karaxt qiladi."]]],
  ru: ['Каменная Глыба', 'Ожившая скала, оторвавшаяся от горы. Медленный, но свалить его очень трудно.', [
    ['Бросок валуна', 'Бросает валун: первый задетый враг получает урон и оглушение.'], ['Каменная кожа', 'На 5 секунд получает щит, поглощающий урон, и дополнительную броню.'],
    ['Удар оземь', 'Бьёт кулаком в землю: урон и замедление врагам вокруг.'], ['Обвал', 'Обрушивается в выбранное место: бьёт и оглушает всех в большом круге.']]],
  en: ['Cragborn', 'A stone giant torn from the mountain and brought to life. Slow, but very hard to bring down.', [
    ['Boulder Toss', 'Hurls a boulder that damages and stuns the first enemy it hits.'], ['Stone Skin', 'For 5 seconds gains a damage-absorbing shield and extra armor.'],
    ['Ground Pound', 'Punches the ground, damaging and slowing nearby enemies.'], ['Avalanche', 'Crashes down on a chosen spot, hitting and stunning everyone in a large circle.']]],
});
ABIL.qoyatosh = [
  (h, L, dx, dz) => { shot(h, dx, dz, { dmg: 80 + 45 * L, speed: 30, max: 15, w: 1.4, col: 0xb8a888, size: .75, stretch: 1, fx: { stun: .9 + .1 * L } }); Snd.play('whoosh', h); },
  (h, L) => { shield(h, 100 + 60 * L, 5); buff(h, { armor: 3 + 1.5 * L }, 5); burst(h.x, 1.8, h.z, 0xb8a888, 26, 5, .7); Snd.play('blunt', h); },
  (h, L) => { nova(h, h.x, h.z, 6, 60 + 35 * L, { slow: [.55, 2.5], col: 0xc8b088 }); shake2(h, .4); Snd.play('boom', h); },
  (h, L, dx, dz, dd, tx, tz) => { leap(h, tx, tz, h => { nova(h, h.x, h.z, 7, 120 + 60 * L, { stun: 1.4 + .2 * L, col: 0xc8b088 }); burst(h.x, .6, h.z, 0x8a7a60, 40, 10, .8); shake2(h, .7); Snd.play('boom', h); }, .7); Snd.play('whoosh', h); },
];

// ======================= 2. Chaqin — lightning shaman =======================
addHero('chaqin', 'mage', 1, { proj: 0x9fd8ff }, [
  ['chain', 'point', 13, 6, 80, 'dmg', 'foe'], ['storm', 'point', 12, 14, 90, 'heal', 'ally'], ['bolt', 'blink', 9, 12, 70, 'escape'], ['storm', 'point', 18, 60, 180, 'ult']], {
  uz: ['Chaqin', "Bulutlarni chaqiruvchi shomon. Chaqmoqlari dushmandan dushmanga sakraydi.", [
    ['Zanjir chaqmoq', "Chaqmoq dushmanga uriladi va yaqindagi yana uchtasiga sakraydi."], ['Momaqaldiroq qalqoni', "Ittifoqchiga qalqon beradi, atrofidagi dushmanlarni chaqmoq uradi."],
    ['Chaqmoq qadami', "Oldinga teleport bo'ladi, tushgan joyidagi dushmanlarni sehrdan mahrum qiladi."], ["Bo'ron", "Tanlangan joyda 5 soniya bo'ron: ichidagi dushmanlarga chaqmoq tushadi."]]],
  ru: ['Громовержец', 'Шаман, призывающий тучи. Его молнии прыгают от врага к врагу.', [
    ['Цепная молния', 'Молния бьёт врага и перескакивает ещё на трёх рядом.'], ['Грозовой щит', 'Даёт союзнику щит; молнии бьют врагов вокруг него.'],
    ['Шаг молнии', 'Телепортируется вперёд и лишает врагов в точке приземления магии.'], ['Буря', '5 секунд бури в выбранном месте: молнии бьют врагов внутри.']]],
  en: ['Stormcaller', 'A shaman who calls the clouds. His lightning leaps from foe to foe.', [
    ['Chain Lightning', 'Lightning strikes an enemy and jumps to three more nearby.'], ['Thunder Shield', 'Shields an ally; lightning strikes enemies around them.'],
    ['Lightning Step', 'Teleports forward and silences enemies where he lands.'], ['Tempest', 'A 5-second storm on a chosen spot: lightning strikes enemies inside.']]],
});
ABIL.chaqin = [
  (h, L, dx, dz, dd, tx, tz) => { chain(h, pickFoe(h, tx, tz, 5), 4, 8, 70 + 40 * L, { col: 0x9fd8ff }); },
  (h, L, dx, dz, dd, tx, tz) => { const a = pickAlly(h, tx, tz, 5); shield(a, 80 + 45 * L, 5); zone(h, a.x, a.z, 3.5, 4, { follow: a, dps: 20 + 12 * L, col: 0x9fd8ff }); beamFx(h, a, 0x9fd8ff, .4); Snd.play('zap', a); },
  (h, L, dx, dz, dd) => { const d = Math.min(dd || 9, 9); blinkTo(h, h.x + dx * d, h.z + dz * d); nova(h, h.x, h.z, 4, 40 + 25 * L, { silence: 1.5 + .25 * L, col: 0x9fd8ff }); Snd.play('zap', h); },
  (h, L, dx, dz, dd, tx, tz) => {
    zone(h, tx, tz, 7, 5, { col: 0x7fb8ff, op: .14, each: c => { const f = enemiesIn(h.team, c.x, c.z, 7); const u = f[(Math.random() * f.length) | 0]; if (!u) return; beamFx({ x: u.x + 1, z: u.z - 1 }, u, 0xcfe8ff, .25); hit(h, u, 70 + 35 * L, { stun: .25 }); sparks(u.x, 2, u.z, 0xcfe8ff, 10); Snd.play('zap', u); } });
  },
];

// ======================= 3. Ovchi — spear hunter with wolves =======================
addHero('ovchi', 'fighter', 2, { melee: true, range: 3 }, [
  ['spear', 'dir', 16, 8, 60, 'dmg'], ['wolf', 'self', 0, 30, 90, 'summon'], ['trap', 'dir', 14, 12, 60, 'engage'], ['mark', 'point', 16, 45, 120, 'ult', 'foe']], {
  uz: ['Ovchi', "Tog' o'rmonlarining nayzali ovchisi. Bo'rilari bilan birga o'ljani quvadi.", [
    ['Nayza otish', "Nayza yo'lidagi hammani teshib o'tadi va sekinlashtiradi."], ["Bo'ri chaqirish", "Yoniga 25 soniyaga ikkita bo'ri chaqiradi."],
    ["To'r", "To'r otadi: birinchi tekkan dushman joyidan qimirlay olmaydi."], ['Ov belgisi', "Dushmanni belgilaydi: u ko'proq zarar oladi, yashirina olmaydi, ovchi esa tezlashadi."]]],
  ru: ['Охотник', 'Охотник с копьём из горных лесов. Гонит добычу вместе со своими волками.', [
    ['Бросок копья', 'Копьё пробивает всех на пути и замедляет.'], ['Зов волков', 'Призывает двух волков на 25 секунд.'],
    ['Сеть', 'Бросает сеть: первый задетый враг не может двигаться.'], ['Метка охоты', 'Метит врага: он получает больше урона и не может скрыться, а охотник ускоряется.']]],
  en: ['Huntsman', 'A spear hunter of the mountain woods. Runs down his prey together with his wolves.', [
    ['Spear Throw', 'The spear pierces everyone in its path and slows them.'], ['Call the Pack', 'Summons two wolves for 25 seconds.'],
    ['Net', 'Throws a net: the first enemy hit cannot move.'], ["Hunter's Mark", 'Marks an enemy: it takes more damage and cannot hide, and the hunter speeds up.']]],
});
ABIL.ovchi = [
  (h, L, dx, dz) => { shot(h, dx, dz, { dmg: 70 + 40 * L, speed: 44, max: 16, w: 1, pierce: true, col: 0xe0d0b0, size: .25, stretch: 6, fx: { slow: [.6, 2], type: 'phys' } }); Snd.play('whoosh', h); },
  (h, L) => { for (let i = 0; i < 2; i++) { const [x, z] = around(h, i, 2); summon(h, 'wolf', x, z, 25, L); } Snd.play('roar', h); },
  (h, L, dx, dz) => { shot(h, dx, dz, { dmg: 40 + 20 * L, speed: 36, max: 14, w: 1.3, col: 0xd8c8a0, size: .55, stretch: 1, fx: { root: 1.4 + .2 * L } }); Snd.play('whoosh', h); },
  (h, L, dx, dz, dd, tx, tz) => { const u = pickFoe(h, tx, tz, 5); if (!u) return; vuln(u, 1.25 + .05 * L, 8); u.stealthUntil = 0; buff(h, { spd: .3, as: .3 }, 8); beamFx(h, u, 0xff6040, .5); followRing(u, 1.6, 0xff4030, 8); Snd.play('roar', h); },
];

// ======================= 4. Muzbek — ice berserker with two axes =======================
addHero('muzbek', 'fighter', 0, { melee: true, dmg: 60, speed: 9.8 }, [
  ['axe', 'dir', 14, 7, 55, 'dmg'], ['rage', 'self', 0, 16, 60, 'buff'], ['leap', 'point', 11, 12, 70, 'engage'], ['ice', 'self', 7, 55, 150, 'ult']], {
  uz: ['Muzbek', "Shimol muzliklaridan kelgan ikki boltali botir. Sovuq unga kuch beradi.", [
    ['Muz bolta', "Muzlagan boltani uloqtiradi: zarar beradi va qattiq sekinlashtiradi."], ['Sovuq qon', "6 soniya tez uradi va har zarbadan jon qaytaradi."],
    ['Muzli sakrash', "Tanlangan joyga sakraydi, atrofidagilarni muzlatib sekinlashtiradi."], ["Qor bo'roni", "6 soniya atrofida qor bo'roni aylanadi: dushmanlar zarar oladi va sekinlashadi."]]],
  ru: ['Ледяной Берсерк', 'Воин с двумя топорами из северных ледников. Холод даёт ему силу.', [
    ['Ледяной топор', 'Бросает замёрзший топор: урон и сильное замедление.'], ['Холодная кровь', '6 секунд бьёт быстрее и восстанавливает здоровье с каждого удара.'],
    ['Ледяной прыжок', 'Прыгает в выбранное место, замораживая и замедляя врагов вокруг.'], ['Метель', '6 секунд вокруг него кружит метель: враги получают урон и замедляются.']]],
  en: ['Frostborn', 'A two-axed berserker from the northern glaciers. The cold makes him stronger.', [
    ['Frost Axe', 'Throws a frozen axe that damages and heavily slows.'], ['Cold Blood', 'For 6 seconds attacks faster and heals from every hit.'],
    ['Icy Leap', 'Leaps to a chosen spot, freezing and slowing enemies around him.'], ['Blizzard', 'A blizzard swirls around him for 6 seconds, damaging and slowing enemies.']]],
});
ABIL.muzbek = [
  (h, L, dx, dz) => { shot(h, dx, dz, { dmg: 75 + 40 * L, speed: 38, max: 14, w: 1.1, col: 0x9fe0ff, size: .45, stretch: 1.4, fx: { slow: [.5, 2.5], type: 'phys' } }); Snd.play('ice', h); },
  (h, L) => { buff(h, { as: .35 + .1 * L, ls: .12 }, 6); burst(h.x, 2, h.z, 0x9fe0ff, 26, 6, .7); Snd.play('roar', h); },
  (h, L, dx, dz, dd, tx, tz) => { leap(h, tx, tz, h => { nova(h, h.x, h.z, 4.5, 70 + 40 * L, { slow: [.45, 2.5], col: 0x9fe0ff }); Snd.play('ice', h); }); Snd.play('whoosh', h); },
  (h, L) => { zone(h, h.x, h.z, 7, 6, { follow: h, dps: 45 + 25 * L, fx: { slow: [.55, .6] }, col: 0xcfefff }); buff(h, { armor: 5 }, 6); Snd.play('ice', h); },
];

// ======================= 5. Tabib — the healer monk =======================
addHero('tabib', 'support', 0, { proj: 0xfff0a0, range: 11 }, [
  ['heal', 'point', 14, 7, 80, 'heal', 'ally'], ['bell', 'self', 6, 13, 80, 'engage'], ['shield', 'point', 14, 12, 70, 'heal', 'ally'], ['sun', 'point', 14, 60, 170, 'ult']], {
  uz: ['Tabib', "Tog' xonaqohidan chiqqan tabib. Qo'ng'irog'i dushmanni jim qiladi, duosi do'stni tiklaydi.", [
    ['Shifo nuri', "Ittifoqchini (yoki o'zini) darhol davolaydi."], ["Qo'ng'iroq", "Qo'ng'iroq sadosi atrofdagi dushmanlarni sehr ishlatishdan to'xtatadi."],
    ['Pok qalqon', "Ittifoqchiga qalqon va 5 soniyalik jon tiklanishi beradi."], ['Muqaddas maskan', "Tanlangan joy 6 soniya muqaddas bo'ladi: do'stlar tuzaladi, dushmanlar kuyadi."]]],
  ru: ['Лекарь', 'Лекарь из горной обители. Его колокол заставляет врагов молчать, молитва поднимает друзей.', [
    ['Луч исцеления', 'Мгновенно лечит союзника (или себя).'], ['Колокол', 'Звон колокола не даёт врагам вокруг применять способности.'],
    ['Чистый щит', 'Даёт союзнику щит и восстановление здоровья на 5 секунд.'], ['Святилище', 'Выбранное место 6 секунд священно: друзья лечатся, враги горят.']]],
  en: ['Healer', 'A healer from a mountain cloister. His bell silences foes, his prayer raises friends.', [
    ['Healing Light', 'Instantly heals an ally (or himself).'], ['Bell', 'The toll of the bell stops nearby enemies from casting.'],
    ['Pure Shield', 'Gives an ally a shield and health regeneration for 5 seconds.'], ['Sanctuary', 'A chosen spot turns holy for 6 seconds: friends heal, foes burn.']]],
});
ABIL.tabib = [
  (h, L, dx, dz, dd, tx, tz) => { const a = pickAlly(h, tx, tz, 5); healUnit(a, 90 + 55 * L); beamFx(h, a, 0xfff0a0, .4); burst(a.x, 2, a.z, 0xfff0a0, 18, 4, .7); Snd.play('heal', a); },
  (h, L) => { nova(h, h.x, h.z, 6, 40 + 25 * L, { silence: 1.5 + .25 * L, col: 0xffe8a0 }); Snd.play('magic', h); },
  (h, L, dx, dz, dd, tx, tz) => { const a = pickAlly(h, tx, tz, 5); shield(a, 80 + 45 * L, 5); buff(a, { regen: 8 + 4 * L }, 5); beamFx(h, a, 0xbfefff, .4); Snd.play('heal', a); },
  (h, L, dx, dz, dd, tx, tz) => { zone(h, tx, tz, 7, 6, { heal: 35 + 20 * L, dps: 15 + 8 * L, fx: { slow: [.7, .6] }, col: 0xfff0a0, op: .16 }); Snd.play('heal', { x: tx, z: tz }); },
];

// ======================= 6. Zulmat — necromancer with a lantern =======================
addHero('zulmat', 'mage', 1, { proj: 0x9dff9d }, [
  ['soul', 'dir', 17, 6, 70, 'dmg'], ['skull', 'self', 0, 32, 110, 'summon'], ['cage', 'point', 14, 12, 80, 'engage'], ['scythe', 'self', 9, 60, 170, 'ult']], {
  uz: ['Zulmat', "Qabristonlarda kezuvchi chiroqli o'lik sehrgari. Suyaklarni o'ziga xizmat qildiradi.", [
    ["Ruh o'qi", "Ruh o'qi zarar beradi va berilgan zararning yarmini unga jon qilib qaytaradi."], ["Suyak qo'shini", "25 soniyaga uchta skelet jangchini tiriltiradi."],
    ['Suyak qafas', "Bir lahzadan so'ng tanlangan joydan suyaklar chiqib, dushmanlarni qamaydi."], ["O'lim hosili", "Atrofdagi barcha dushmanlarni o'radi: jarohatlanganlarga ko'proq zarar beradi."]]],
  ru: ['Мрак', 'Некромант с фонарём, бродящий по кладбищам. Заставляет кости служить себе.', [
    ['Снаряд души', 'Снаряд души наносит урон и возвращает ему половину нанесённого урона здоровьем.'], ['Костяное войско', 'Поднимает трёх скелетов на 25 секунд.'],
    ['Костяная клетка', 'Через мгновение из земли встают кости и запирают врагов.'], ['Жатва смерти', 'Косит всех врагов вокруг: раненые получают больше урона.']]],
  en: ['Gloom', 'A lantern-bearing necromancer who walks the graveyards. Makes bones serve him.', [
    ['Soul Bolt', 'Deals damage and gives him back half of it as health.'], ['Bone Host', 'Raises three skeletons for 25 seconds.'],
    ['Bone Cage', 'After a moment bones rise from the ground and trap enemies.'], ['Death Harvest', 'Reaps every enemy around him; the wounded take more damage.']]],
});
ABIL.zulmat = [
  (h, L, dx, dz) => { shot(h, dx, dz, { dmg: 80 + 42 * L, speed: 36, max: 17, w: 1, col: 0x9dff9d, size: .5, stretch: 1.6, fx: { drain: .5 } }); Snd.play('magic', h); },
  (h, L) => { const n = L >= 3 ? 4 : 3; for (let i = 0; i < n; i++) { const [x, z] = around(h, i, n); summon(h, i === n - 1 ? 'archer' : 'skeleton', x, z, 25, L); } Snd.play('magic', h); },
  (h, L, dx, dz, dd, tx, tz) => { strike(h, tx, tz, 3.5, .6, 50 + 30 * L, { root: 1.5 + .2 * L, col: 0xe8e0c8, snd: 'blunt' }); },
  (h, L) => {
    ringFx(h.x, h.z, 9.5, 0x9dff9d, .6); discFx(h.x, h.z, 9, 0x5dff7d, .5, .2);
    for (const u of enemiesIn(h.team, h.x, h.z, 9)) { hit(h, u, 90 + 50 * L + (u.maxHp - u.hp) * (.15 + .05 * L)); burst(u.x, 2, u.z, 0x9dff9d, 16, 5, .6); if (u.kind === 'hero') healUnit(h, 40 + 20 * L); }
    Snd.play('magic', h);
  },
];

// ======================= 7. Temirchi — the blacksmith =======================
addHero('temirchi', 'tank', 2, { melee: true, dmg: 58 }, [
  ['hammer', 'dir', 14, 9, 70, 'dmg'], ['anvil', 'self', 8, 16, 70, 'buff'], ['anvil', 'point', 13, 12, 90, 'engage'], ['fire', 'point', 15, 55, 160, 'ult']], {
  uz: ['Temirchi', "Ustaxonasidan bolg'asi bilan chiqqan temirchi. Temirni ham, dushmanni ham bir xil uradi.", [
    ["Bolg'a uloqtirish", "Bolg'a yo'lidagilarni urib, qaytib keladi va yana uradi."], ['Sandon qalqoni', "O'ziga va yaqin ittifoqchilarga zirh, o'ziga qalqon beradi."],
    ['Sandon tushishi', "Bir lahzadan so'ng osmondan sandon tushib, dushmanlarni karaxt qiladi."], ['Eritilgan temir', "Tanlangan joyga eritilgan temir to'kadi: dushmanlar kuyadi va zirhi kamayadi."]]],
  ru: ['Кузнец', 'Кузнец, вышедший из кузни с молотом. Бьёт железо и врагов одинаково.', [
    ['Бросок молота', 'Молот бьёт всех на пути, возвращается и бьёт снова.'], ['Наковальный щит', 'Даёт броню себе и союзникам рядом, себе ещё и щит.'],
    ['Падение наковальни', 'Через мгновение с неба падает наковальня и оглушает врагов.'], ['Расплавленное железо', 'Выливает расплавленное железо: враги горят и теряют броню.']]],
  en: ['Smith', 'A blacksmith who walked out of his forge, hammer in hand. Strikes iron and enemies alike.', [
    ['Hammer Throw', 'The hammer hits everyone in its path, flies back and hits again.'], ['Anvil Guard', 'Gives armor to himself and nearby allies, and a shield to himself.'],
    ['Anvil Drop', 'After a moment an anvil falls from the sky and stuns enemies.'], ['Molten Iron', 'Pours molten iron on a chosen spot: enemies burn and lose armor.']]],
});
ABIL.temirchi = [
  (h, L, dx, dz) => {
    const o = { speed: 34, max: 14, w: 1.3, pierce: true, col: 0xb0b4bc, size: .6, stretch: 1 };
    linear(h, dx, dz, Object.assign({}, o, { onHit: u => { hit(h, u, 70 + 38 * L, { stun: .5, type: 'phys' }); sparks(u.x, 2, u.z, 0xffd080, 8); }, onEnd: p => linear(h, -dx, -dz, Object.assign({}, o, { x: p.x, z: p.z, onHit: u => hit(h, u, 35 + 20 * L, { type: 'phys' }) })) }));
    Snd.play('whoosh', h);
  },
  (h, L) => { buff(h, { armor: 4 + 2 * L }, 6); shield(h, 60 + 30 * L, 6); for (const a of allyHeroesIn(h.team, h.x, h.z, 8)) if (a !== h) buff(a, { armor: 2 + L }, 6); ringFx(h.x, h.z, 8, 0xffa040, .6); Snd.play('blunt', h); },
  (h, L, dx, dz, dd, tx, tz) => { strike(h, tx, tz, 3.5, .7, 90 + 50 * L, { stun: 1.2 + .1 * L, col: 0xffa040, then: () => shake2(h, .4) }); },
  (h, L, dx, dz, dd, tx, tz) => { zone(h, tx, tz, 6, 5, { dps: 55 + 30 * L, fx: { shred: [5 + L, 1] }, col: 0xff7a20, op: .26 }); Snd.play('fire', { x: tx, z: tz }); },
];

// ======================= 8. Qaroqchi — the bandit with two sabers =======================
addHero('qaroqchi', 'assassin', 0, { melee: true }, [
  ['dash', 'dir', 9, 7, 50, 'engage'], ['smoke', 'self', 5, 16, 70, 'buff'], ['poison', 'point', 4, 10, 60, 'dmg', 'foe'], ['coin', 'point', 7, 40, 120, 'ult', 'foe']], {
  uz: ['Qaroqchi', "Karvon yo'llarining qilichboz qaroqchisi. Tutun ichidan chiqib, oltin uchun uradi.", [
    ['Chopqin', "Oldinga otilib, yo'ldagi dushmanlarni chopadi va sekinlashtiradi."], ['Tutun', "Tutun pardasi: dushmanlar ko'r bo'lib xato uradi, o'zi zarbalardan chetlanadi."],
    ['Qon oqizish', "Chuqur yara: dushman 4 soniya qon yo'qotadi va sekinlashadi."], ['Oltin zarba', "Dushman orqasiga o'tib kuchli zarba beradi; o'ldirsa qo'shimcha oltin oladi."]]],
  ru: ['Разбойник', 'Разбойник с двумя саблями с караванных дорог. Выходит из дыма и бьёт ради золота.', [
    ['Налёт', 'Бросается вперёд, рубит врагов на пути и замедляет.'], ['Дым', 'Дымовая завеса: враги слепнут и промахиваются, сам он уклоняется от ударов.'],
    ['Кровопускание', 'Глубокая рана: враг 4 секунды теряет кровь и замедлен.'], ['Золотой удар', 'Заходит врагу за спину и бьёт со всей силы; за убийство получает золото.']]],
  en: ['Bandit', 'A two-sabred raider of the caravan roads. Steps out of the smoke and strikes for gold.', [
    ['Raid', 'Rushes forward, cutting and slowing enemies in the path.'], ['Smoke', 'A smoke screen: enemies are blinded and miss, and he dodges attacks.'],
    ['Bleed', 'A deep wound: the enemy bleeds and is slowed for 4 seconds.'], ['Golden Strike', 'Slips behind an enemy and hits hard; a kill pays extra gold.']]],
});
ABIL.qaroqchi = [
  (h, L, dx, dz) => { dash(h, dx, dz, 9, { dmg: 65 + 38 * L, col: 0xffd36a, slow: [.6, 1.5], type: 'phys' }); Snd.play('whoosh', h); },
  (h, L) => { buff(h, { evade: .5, spd: .25 }, 4); zone(h, h.x, h.z, 5, 4, { col: 0x9a9a9a, op: .3, each: c => { for (const u of enemiesIn(h.team, c.x, c.z, 5)) blind(u, .8); } }); burst(h.x, 1.5, h.z, 0xb0b0b0, 40, 4, 1.2); Snd.play('whoosh', h); },
  (h, L, dx, dz, dd, tx, tz) => { const u = pickFoe(h, tx, tz, 4.5); if (!u) return; hit(h, u, 40 + 20 * L, { poison: [25 + 15 * L, 4], slow: [.65, 2], type: 'phys' }); burst(u.x, 1.8, u.z, 0xc81e1e, 16, 4, .6); Snd.play('hit', u); },
  (h, L, dx, dz, dd, tx, tz) => {
    const u = pickFoe(h, tx, tz, 5); if (!u) return;
    const ux = u.x - h.x, uz = u.z - h.z, d = Math.hypot(ux, uz) || 1; blinkTo(h, u.x + ux / d * 1.6, u.z + uz / d * 1.6); h.face = Math.atan2(-ux, -uz);
    hit(h, u, h.curDmg() * 2 + 120 + 60 * L, { type: 'phys' }); sparks(u.x, 2, u.z, 0xffd36a, 20);
    if (!u.alive && u.kind === 'hero') giveGold(h, 100 + 50 * L, u.x, u.z);
    Snd.play('hit', u);
  },
];

// ======================= 9. Dev — the club-swinging ogre =======================
addHero('dev', 'tank', 2, { melee: true, hp: 780, hpL: 104, dmg: 60, speed: 9, range: 3 }, [
  ['club', 'dir', 6, 8, 60, 'engage'], ['heal', 'point', 4, 18, 70, 'dmg', 'foe'], ['dash', 'dir', 12, 12, 70, 'engage'], ['rage', 'self', 0, 60, 120, 'ult']], {
  uz: ['Dev', "Ertaklardagi bahaybat dev. Kaltagi bilan bir urishda bir to'da askarni yerga yotqizadi.", [
    ['Kaltak', "Oldidagi yarim doirani kaltak bilan urib, dushmanlarni karaxt qiladi."], ['Yutish', "Askar yoki o'rmon maxluqini butunlay yutib, jon tiklaydi; qahramonni tishlaydi."],
    ['Dumalash', "Oldinga dumalab, yo'ldagilarni urib chetga uloqtiradi."], ["Dev g'azabi", "10 soniya ulkan bo'lib ketadi: kuchliroq uradi, zirhi va jon tiklanishi oshadi."]]],
  ru: ['Дэв', 'Огромный дэв из сказок. Одним ударом дубины валит целый отряд.', [
    ['Дубина', 'Бьёт дубиной по полукругу перед собой и оглушает врагов.'], ['Проглотить', 'Целиком глотает солдата или лесное чудище и лечится; героя кусает.'],
    ['Кувырок', 'Катится вперёд, сбивая и отбрасывая всех на пути.'], ['Ярость дэва', '10 секунд становится громадным: бьёт сильнее, броня и регенерация растут.']]],
  en: ['Ogre', 'A giant ogre out of the old tales. One swing of his club floors a whole squad.', [
    ['Club Smash', 'Swings his club across a half circle in front, stunning enemies.'], ['Devour', 'Swallows a soldier or forest beast whole and heals; bites a hero instead.'],
    ['Roll', 'Rolls forward, hitting and knocking aside everyone in the way.'], ['Giant Rage', 'Grows huge for 10 seconds: hits harder, with more armor and regeneration.']]],
});
ABIL.dev = [
  (h, L, dx, dz) => { cone(h, dx, dz, 6, 1.7, 70 + 40 * L, { stun: .6 + .1 * L, col: 0xc8b088, type: 'phys' }); shake2(h, .35); Snd.play('blunt', h); },
  (h, L, dx, dz, dd, tx, tz) => {
    const u = pickFoe(h, tx, tz, 4.5); if (!u) return;
    if ((u.kind === 'creep' && u.ctype !== 'siege') || (u.kind === 'neutral' && !u.boss) || u.kind === 'pet') { if (!isGuest()) kill(u, h); healUnit(h, h.maxHp * .2); }
    else { hit(h, u, 80 + 40 * L, { type: 'phys' }); healUnit(h, 60 + 30 * L); }
    burst(u.x, 1.6, u.z, 0xa0c060, 18, 5, .6); Snd.play('roar', h);
  },
  (h, L, dx, dz) => { dash(h, dx, dz, 12, { dmg: 50 + 30 * L, knock: 4, col: 0xb08850, speed: 34 }); Snd.play('whoosh', h); },
  (h, L) => { transform(h, 10, { scale: 1.45, dmg: .3 + .1 * L, armor: 6, regen: 15 + 5 * L, col: 0xa0ff60 }); shake2(h, .4); Snd.play('roar', h); },
];

// ======================= 10. Yulduz — the star mage =======================
addHero('yulduz', 'mage', 1, { proj: 0xffe8a0 }, [
  ['star', 'dir', 18, 6, 70, 'dmg'], ['chain', 'point', 12, 12, 80, 'engage', 'foe'], ['comet', 'blink', 10, 12, 70, 'escape'], ['meteor', 'self', 24, 65, 190, 'ult']], {
  uz: ['Yulduz', "Osmon xaritasini o'qiydigan yulduz sehrgari. Tunda uning kuchi ham, chiroyi ham oshadi.", [
    ['Yulduz uchquni', "Tekkan joyida portlaydigan yulduz uchquni otadi."], ['Nur kishani', "Dushmanni nur zanjiri bilan bog'laydi: u qimirlay olmaydi va ko'proq zarar oladi."],
    ['Kometa qadami', "Oldinga uchib o'tadi va orqasida qolgan nur izi dushmanlarni kuydiradi."], ["Yulduz yomg'iri", "Yaqin atrofdagi har bir dushman qahramonga osmondan yulduz tushadi."]]],
  ru: ['Звездочёт', 'Звёздная волшебница, читающая карту неба. Ночью её сила только растёт.', [
    ['Звёздная искра', 'Пускает искру, которая взрывается при попадании.'], ['Световые оковы', 'Сковывает врага цепью света: он не может двигаться и получает больше урона.'],
    ['Шаг кометы', 'Пролетает вперёд, оставляя за собой жгучий световой след.'], ['Звездопад', 'На каждого вражеского героя поблизости падает звезда.']]],
  en: ['Starweaver', 'A star mage who reads the map of the sky. Her power only grows at night.', [
    ['Star Spark', 'Fires a spark that explodes on impact.'], ['Light Shackle', 'Binds an enemy with a chain of light: it cannot move and takes more damage.'],
    ['Comet Step', 'Flies forward, leaving a burning trail of light behind.'], ['Starfall', 'A star falls on every enemy hero nearby.']]],
});
ABIL.yulduz = [
  (h, L, dx, dz) => { shot(h, dx, dz, { dmg: 85 + 45 * L, boom: 3, speed: 40, max: 18, col: 0xffe08a, size: .5, stretch: 1.5 }); Snd.play('magic', h); },
  (h, L, dx, dz, dd, tx, tz) => { const u = pickFoe(h, tx, tz, 5); if (!u) return; beamFx(h, u, 0xffe08a, .5); hit(h, u, 50 + 25 * L, { root: 1.4 + .2 * L, vuln: [1.2, 3] }); followRing(u, 1.2, 0xffe08a, 1.4 + .2 * L); Snd.play('magic', u); },
  (h, L, dx, dz, dd) => { const x0 = h.x, z0 = h.z, d = Math.min(dd || 10, 10); blinkTo(h, x0 + dx * d, z0 + dz * d); lineHit(h, x0, z0, dx, dz, d, 1.3, 50 + 30 * L, { col: 0xffe08a }); Snd.play('magic', h); },
  (h, L) => { let n = 0; for (const u of enemiesIn(h.team, h.x, h.z, 24)) if (u.kind === 'hero' && !isHiddenFrom(u, h.team)) { strike(h, u.x, u.z, 3, 1, 120 + 60 * L, { stun: .6, col: 0xffe08a }); n++; } if (!n) ringFx(h.x, h.z, 6, 0xffe08a, .6); Snd.play('magic', h); },
];

// ======================= 11. Ilonchi — the snake charmer with a flute =======================
addHero('ilonchi', 'support', 2, { proj: 0x9dff6a }, [
  ['poison', 'dir', 16, 6, 60, 'dmg'], ['totem', 'point', 10, 20, 90, 'summon'], ['note', 'dir', 9, 14, 90, 'engage'], ['serpent', 'dir', 24, 55, 170, 'ult']], {
  uz: ['Ilonchi', "Bozorlarda nay chalib ilon o'ynatgan sehrgar. Endi ilonlari jang qiladi.", [
    ['Ilon zahari', "Zaharli tish otadi: zarar, 4 soniya zahar va sekinlik."], ['Ilon ustuni', "Tanlangan joyga yaqin kelgan dushmanlarni chaqadigan ilon ustuni o'rnatadi."],
    ['Sehrli kuy', "Nay kuyi oldidagi dushmanlarni uxlatadi. Zarba ularni uyg'otadi."], ['Ajdar ilon', "Ulkan ilon chiziq bo'ylab o'rmalab, yo'lidagi hammani zaharlaydi."]]],
  ru: ['Заклинатель Змей', 'Чародей, что играл на дудке змеям на базарах. Теперь его змеи сражаются.', [
    ['Змеиный яд', 'Пускает ядовитый клык: урон, яд на 4 секунды и замедление.'], ['Змеиный столб', 'Ставит в выбранном месте столб, змеи которого жалят врагов рядом.'],
    ['Чарующий напев', 'Мелодия дудки усыпляет врагов перед ним. Удар их будит.'], ['Змей-дракон', 'Огромный змей ползёт по линии и отравляет всех на пути.']]],
  en: ['Snake Charmer', 'A conjurer who once played his flute to snakes in the bazaar. Now his snakes fight.', [
    ['Venom', 'Fires a poison fang: damage, 4 seconds of poison and a slow.'], ['Serpent Post', 'Plants a post whose snakes bite enemies that come near.'],
    ['Charming Tune', 'The flute puts enemies in front of him to sleep. A hit wakes them.'], ['Wyrm Serpent', 'A huge serpent slithers along a line, poisoning everyone in its path.']]],
});
ABIL.ilonchi = [
  (h, L, dx, dz) => { shot(h, dx, dz, { dmg: 50 + 28 * L, speed: 40, max: 16, col: 0x9dff6a, size: .3, stretch: 4, fx: { poison: [20 + 10 * L, 4], slow: [.7, 2] } }); Snd.play('shoot', h); },
  (h, L, dx, dz, dd, tx, tz) => { summon(h, 'totem', tx, tz, 15 + 2 * L, L); Snd.play('magic', { x: tx, z: tz }); },
  (h, L, dx, dz) => { cone(h, dx, dz, 9, 1.1, 20 + 10 * L, { sleep: 1.8 + .3 * L, col: 0xd0a0ff }); Snd.play('magic', h); },
  (h, L, dx, dz) => { shot(h, dx, dz, { dmg: 120 + 60 * L, speed: 28, max: 24, w: 2.4, pierce: true, col: 0x7ad060, size: 1, stretch: 2.5, fx: { poison: [30 + 15 * L, 4], slow: [.5, 3] } }); Snd.play('roar', h); },
];

// ======================= 12. Burgut — the eagle archer =======================
addHero('burgut', 'marksman', 0, { proj: 0xfff6d0, range: 14, speed: 10.2 }, [
  ['fan', 'dir', 15, 7, 55, 'dmg'], ['wind', 'dir', 8, 12, 60, 'dmg'], ['wing', 'point', 12, 12, 70, 'engage'], ['eye', 'self', 0, 50, 130, 'ult']], {
  uz: ['Burgut', "Qoya cho'qqilarida o'sgan burgut-odam. Uning ko'zidan hech kim yashirina olmaydi.", [
    ["Pat o'qlari", "Uchta o'tkir patni yelpig'ich qilib otadi."], ['Qanot shamoli', "Qanot qoqib, oldidagi dushmanlarni uloqtirib yuboradi."],
    ["Sho'ng'ish", "Osmondan tanlangan joyga sho'ng'iydi va dushmanlarni karaxt qiladi."], ['Osmon ovchisi', "8 soniya baland uchadi: juda uzoqdan va tezroq otadi."]]],
  ru: ['Беркут', 'Человек-орёл, выросший на скальных вершинах. От его глаз никому не скрыться.', [
    ['Перья-стрелы', 'Выпускает веером три острых пера.'], ['Взмах крыльев', 'Взмахом крыльев отбрасывает врагов перед собой.'],
    ['Пике', 'Пикирует с неба в выбранное место и оглушает врагов.'], ['Небесный охотник', '8 секунд парит высоко: стреляет очень далеко и быстрее.']]],
  en: ['Skytalon', 'An eagle-man raised on the cliff tops. No one can hide from his eyes.', [
    ['Feather Volley', 'Throws three sharp feathers in a fan.'], ['Wing Gust', 'A beat of his wings throws back enemies in front of him.'],
    ['Dive', 'Dives from the sky onto a chosen spot, stunning enemies.'], ['Sky Hunter', 'Soars high for 8 seconds: shoots from very far and faster.']]],
});
ABIL.burgut = [
  (h, L, dx, dz) => { const b = Math.atan2(dz, dx); for (let i = -1; i <= 1; i++) { const a = b + i * .18; shot(h, Math.cos(a), Math.sin(a), { dmg: 55 + 32 * L, speed: 48, max: 15, w: .9, col: 0xfff6d0, size: .2, stretch: 5, fx: { type: 'phys' } }); } Snd.play('shoot', h); },
  (h, L, dx, dz) => { cone(h, dx, dz, 8, 1.3, 30 + 18 * L, { knock: 5, col: 0xe0f0ff }); Snd.play('whoosh', h); },
  (h, L, dx, dz, dd, tx, tz) => { leap(h, tx, tz, h => { nova(h, h.x, h.z, 3.5, 60 + 35 * L, { stun: .6 + .1 * L, col: 0xe8d8b0 }); Snd.play('boom', h); }, .45); Snd.play('whoosh', h); },
  (h, L) => { transform(h, 8, { range: 21, as: .3 + .1 * L, spd: .2, scale: 1.1, col: 0xfff6d0 }); Snd.play('roar', h); },
];

// ======================= 13. Qumsor — the sand wraith =======================
addHero('qumsor', 'assassin', 1, { melee: true, range: 3 }, [
  ['crack', 'dir', 10, 6, 55, 'dmg'], ['wind', 'self', 4, 14, 70, 'dmg'], ['dash', 'dir', 12, 13, 80, 'engage'], ['quake', 'point', 15, 55, 160, 'ult']], {
  uz: ['Qumsor', "Qum barxanlaridan tug'ilgan arvoh. Yer ostida suzadi va kutilmagan joydan chiqadi.", [
    ["Qum tig'i", "Oldidagi chiziq bo'ylab o'tkir qum tig'ini uradi."], ["Qum girdobi", "4 soniya atrofida qum aylanadi: dushmanlar zarar oladi va ko'r bo'ladi."],
    ['Yer ostidan', "Yer ostiga sho'ng'ib oldinga suzadi va chiqqan joyida dushmanlarni karaxt qiladi."], ['Botqoq qum', "Tanlangan joy botqoq qumga aylanadi: dushmanlar markazga tortiladi va kuyadi."]]],
  ru: ['Песчаный Призрак', 'Призрак, рождённый барханами. Плывёт под землёй и выходит там, где не ждут.', [
    ['Песчаный клинок', 'Бьёт острым клинком песка по линии перед собой.'], ['Песчаный вихрь', '4 секунды вокруг вьётся песок: враги получают урон и слепнут.'],
    ['Из-под земли', 'Ныряет под землю, плывёт вперёд и оглушает врагов там, где выходит.'], ['Зыбучие пески', 'Выбранное место становится зыбучим песком: враги тянутся к центру и горят.']]],
  en: ['Sandwraith', 'A ghost born of the dunes. Swims under the ground and comes up where no one expects.', [
    ['Sand Blade', 'Strikes a sharp blade of sand along a line in front.'], ['Sand Swirl', 'Sand swirls around him for 4 seconds: enemies take damage and are blinded.'],
    ['Burrow', 'Dives underground, swims forward and stuns enemies where he surfaces.'], ['Quicksand', 'A chosen spot turns to quicksand: enemies are dragged to the middle and hurt.']]],
});
ABIL.qumsor = [
  (h, L, dx, dz) => { lineHit(h, h.x, h.z, dx, dz, 10, 1.3, 70 + 40 * L, { col: 0xe0c080, type: 'phys' }); Snd.play('whoosh', h); },
  (h, L) => { zone(h, h.x, h.z, 4, 4, { follow: h, dps: 30 + 18 * L, fx: { blind: .8 }, col: 0xe0c080 }); Snd.play('whoosh', h); },
  (h, L, dx, dz) => { h.invulnUntil = gameT + .4; dash(h, dx, dz, 12, { speed: 40, col: 0xe0c080 }); after(.32, () => { nova(h, h.x, h.z, 3.5, 60 + 35 * L, { stun: .8 + .1 * L, col: 0xe0c080 }); Snd.play('boom', h); }); },
  (h, L, dx, dz, dd, tx, tz) => { zone(h, tx, tz, 7, 5, { dps: 35 + 20 * L, pullIn: 3, fx: { slow: [.35, .6] }, col: 0xc8a050, op: .3 }); Snd.play('whoosh', { x: tx, z: tz }); },
];

// ======================= 14. Nurbek — the light bearer =======================
addHero('nurbek', 'support', 2, { melee: true, range: 2.7, hp: 580, hpL: 84, armor: 3.2 }, [
  ['spear', 'dir', 14, 7, 70, 'dmg'], ['shield', 'self', 9, 16, 90, 'buff'], ['sun', 'self', 6, 12, 70, 'dmg'], ['sun', 'self', 10, 60, 170, 'ult']], {
  uz: ['Nurbek', "Tong yorug'ini qo'lida olib yuruvchi nur posboni. Uning yonida qorong'ilik chekinadi.", [
    ['Nur nayzasi', "Nur chizig'i dushmanlarni kuydiradi, ittifoqchilarni esa davolaydi."], ['Nur qalqoni', "Yaqin atrofdagi barcha ittifoqchi qahramonlarga qalqon beradi."],
    ['Chaqnash', "Ko'zni qamashtiruvchi chaqnash: atrofdagi dushmanlar zarar oladi va ko'r bo'ladi."], ['Quyosh portlashi', "Bir soniyadan so'ng atrofda quyosh portlaydi: dushmanlar karaxt bo'ladi, do'stlar tuzaladi."]]],
  ru: ['Светоносец', 'Страж света, несущий в руке утреннюю зарю. Рядом с ним отступает тьма.', [
    ['Копьё света', 'Полоса света жжёт врагов и лечит союзников.'], ['Щит света', 'Даёт щит всем союзным героям рядом.'],
    ['Вспышка', 'Ослепительная вспышка: враги вокруг получают урон и слепнут.'], ['Взрыв солнца', 'Через секунду вокруг взрывается солнце: враги оглушены, друзья исцелены.']]],
  en: ['Lightbearer', 'A warden who carries the dawn in his hand. Darkness backs away from him.', [
    ['Spear of Light', 'A line of light burns enemies and heals allies.'], ['Light Shield', 'Gives a shield to every allied hero nearby.'],
    ['Flash', 'A blinding flash: nearby enemies take damage and are blinded.'], ['Sunburst', 'After a second the sun bursts around him: enemies are stunned, friends healed.']]],
});
ABIL.nurbek = [
  (h, L, dx, dz) => { lineHit(h, h.x, h.z, dx, dz, 14, 1.3, 70 + 40 * L, { col: 0xfff2b0 }); for (const a of allyHeroesIn(h.team, h.x, h.z, 15)) if (a !== h && segDist(a, h.x, h.z, dx, dz, 14) < 1.8) { healUnit(a, 40 + 25 * L); burst(a.x, 2, a.z, 0xfff2b0, 10, 3, .5); } Snd.play('magic', h); },
  (h, L) => { for (const a of allyHeroesIn(h.team, h.x, h.z, 9)) shield(a, 70 + 40 * L, 5); ringFx(h.x, h.z, 9, 0xfff2b0, .6); Snd.play('heal', h); },
  (h, L) => { nova(h, h.x, h.z, 6, 50 + 28 * L, { blind: 2 + .3 * L, col: 0xffffff }); Snd.play('magic', h); },
  (h, L) => { const x = h.x, z = h.z; strike(h, x, z, 10, 1, 110 + 55 * L, { stun: 1.2, col: 0xfff2b0, then: () => { for (const a of allyHeroesIn(h.team, x, z, 10)) { healUnit(a, 150 + 70 * L); burst(a.x, 2, a.z, 0xfff2b0, 14, 4, .6); } shake2(h, .5); } }); Snd.play('magic', h); },
];

// ======================= 15. Qorako'z — the witch =======================
addHero('qorakoz', 'mage', 0, { proj: 0xc070ff }, [
  ['curse', 'dir', 16, 6, 65, 'dmg'], ['poison', 'point', 11, 16, 100, 'engage', 'foe'], ['fire', 'point', 13, 12, 80, 'dmg'], ['skull', 'point', 14, 60, 180, 'ult']], {
  uz: ["Qorako'z", "Botqoq yonidagi kulbada yashovchi jodugar. Bir qarashi bilan la'nat soladi.", [
    ["La'nat o'qi", "La'nat zarar beradi va dushman 4 soniya ko'proq zarar oladi."], ["Maxluqqa aylantirish", "Dushmanni kichik maxluqqa aylantiradi: sehr ishlata olmaydi va sekin yuradi."],
    ['Zahar qozon', "Tanlangan joyga qaynoq zahar sochadi: ichidagi dushmanlar 4 soniya kuyadi."], ["Qora la'nat", "Katta doiradagi dushmanlarni la'natlaydi: 6 soniya kuyadi va ko'proq zarar oladi."]]],
  ru: ['Черноокая', 'Ведьма из хижины у болота. Одним взглядом накладывает проклятие.', [
    ['Стрела проклятия', 'Проклятие наносит урон, и 4 секунды враг получает больше урона.'], ['Обращение', 'Превращает врага в мелкую тварь: он не может колдовать и медленно ходит.'],
    ['Ядовитый котёл', 'Выплёскивает кипящий яд: враги внутри горят 4 секунды.'], ['Чёрное проклятие', 'Проклинает врагов в большом круге: 6 секунд горят и получают больше урона.']]],
  en: ['Hexeye', 'A witch from a hut by the marsh. Lays a curse with a single look.', [
    ['Curse Bolt', 'The curse deals damage and the enemy takes more damage for 4 seconds.'], ['Hex', 'Turns an enemy into a little critter: it cannot cast and moves slowly.'],
    ['Poison Cauldron', 'Splashes boiling poison on a spot: enemies inside burn for 4 seconds.'], ['Black Curse', 'Curses enemies in a large circle: they burn and take more damage for 6 seconds.']]],
});
ABIL.qorakoz = [
  (h, L, dx, dz) => { shot(h, dx, dz, { dmg: 70 + 38 * L, speed: 40, max: 16, col: 0xc070ff, size: .45, stretch: 1.6, fx: { vuln: [1.15 + .03 * L, 4] } }); Snd.play('magic', h); },
  (h, L, dx, dz, dd, tx, tz) => { const u = pickFoe(h, tx, tz, 5); if (!u) return; const t = 2 + .3 * L; silence(u, t); slow(u, .45, t); shrinkFx(u, t); burst(u.x, 1.5, u.z, 0x8dff5a, 24, 4, .7); Snd.play('magic', u); },
  (h, L, dx, dz, dd, tx, tz) => { zone(h, tx, tz, 4, 4, { dps: 35 + 20 * L, col: 0x8dff5a, op: .3 }); Snd.play('fire', { x: tx, z: tz }); },
  (h, L, dx, dz, dd, tx, tz) => { nova(h, tx, tz, 8, 40 + 20 * L, { poison: [60 + 30 * L, 6], vuln: [1.2, 6], col: 0xb060ff }); Snd.play('magic', { x: tx, z: tz }); },
];

// ======================= 16. Pahlavon — the wrestler =======================
addHero('pahlavon', 'tank', 1, { melee: true, hp: 720, dmg: 57 }, [
  ['flip', 'point', 4, 10, 70, 'engage', 'foe'], ['shield', 'self', 0, 18, 60, 'buff'], ['dash', 'dir', 11, 12, 70, 'engage'], ['quake', 'point', 5, 50, 150, 'ult', 'foe']], {
  uz: ['Pahlavon', "Ko'pkari va kurash maydonlarining yengilmas pahlavoni. Dushmanni bir qo'lda ko'tarib otadi.", [
    ['Ushlab otish', "Dushmanni ushlab, orqasiga uloqtiradi: tushgan joyida karaxt bo'ladi."], ["Temir mushak", "6 soniya zirh va jon tiklanishi oladi, sekinlashtirish ta'sir qilmaydi."],
    ['Yelka zarbasi', "Oldinga yugurib, yo'ldagilarni yelkasi bilan urib uloqtiradi."], ["Ko'tarib urish", "Dushmanni boshidan baland ko'tarib yerga uradi: katta zarar va uzoq karaxtlik."]]],
  ru: ['Палван', 'Непобедимый богатырь борцовских площадок. Поднимает врага одной рукой и швыряет.', [
    ['Захват и бросок', 'Хватает врага и бросает себе за спину: тот оглушён при падении.'], ['Железные мышцы', '6 секунд даёт броню и регенерацию, замедления не действуют.'],
    ['Удар плечом', 'Бежит вперёд, сбивая плечом и отбрасывая всех на пути.'], ['Подъём и бросок', 'Поднимает врага над головой и бьёт о землю: большой урон и долгое оглушение.']]],
  en: ['Wrestler', 'The unbeaten champion of the wrestling grounds. Lifts a foe with one hand and throws.', [
    ['Grab and Throw', 'Grabs an enemy and throws them behind him, stunned where they land.'], ['Iron Muscle', 'For 6 seconds gains armor and regeneration, and slows do not affect him.'],
    ['Shoulder Charge', 'Charges forward, knocking aside everyone in the way.'], ['Lift and Slam', 'Lifts an enemy overhead and slams them down: big damage and a long stun.']]],
});
ABIL.pahlavon = [
  (h, L, dx, dz, dd, tx, tz) => {
    const u = pickFoe(h, tx, tz, 4.5); if (!u) return;
    const ux = u.x - h.x, uz = u.z - h.z, d = Math.hypot(ux, uz) || 1;
    if (!u.isBld) { const [ci, cj] = freeCellNear(toCell(h.x - ux / d * 4), toCell(h.z - uz / d * 4)); u.x = cellC(ci); u.z = cellC(cj); u.path = null; }
    hit(h, u, 80 + 40 * L, { stun: 1 + .15 * L, type: 'phys' }); burst(u.x, .8, u.z, 0xc8b088, 22, 6, .6); shake2(h, .3); Snd.play('blunt', u);
  },
  (h, L) => { buff(h, { armor: 4 + 1.5 * L, regen: 10 + 5 * L }, 6); h.slowUntil = 0; h.unslowUntil = gameT + 6; burst(h.x, 2, h.z, 0xffc070, 24, 5, .7); Snd.play('roar', h); },
  (h, L, dx, dz) => { dash(h, dx, dz, 11, { dmg: 55 + 32 * L, knock: 4, col: 0xffc070, speed: 38 }); Snd.play('whoosh', h); },
  (h, L, dx, dz, dd, tx, tz) => {
    const u = pickFoe(h, tx, tz, 4); if (!u) return; stun(u, .6);
    after(.6, () => { if (!u.alive) return; hit(h, u, 160 + 80 * L, { stun: 1.6 + .2 * L, type: 'phys' }); nova(h, u.x, u.z, 4, 50 + 25 * L, { col: 0xc8b088 }); shake2(h, .7); Snd.play('boom', u); });
    burst(u.x, 3, u.z, 0xffc070, 20, 4, .6); Snd.play('roar', h);
  },
];

// ======================= 17. Arslon — the lion knight =======================
addHero('arslon', 'fighter', 2, { melee: true, dmg: 60 }, [
  ['claw', 'dir', 5, 6, 50, 'dmg'], ['roar', 'self', 8, 16, 80, 'engage'], ['leap', 'point', 12, 12, 70, 'engage'], ['crown', 'self', 0, 55, 130, 'ult']], {
  uz: ['Arslon', "Sher yolli ritsar. Uning na'rasi dushmanni qo'rqitadi, do'stlarga esa jasorat beradi.", [
    ['Panja zarbasi', "Oldidagi dushmanlarni panjasi bilan tirnaydi: qon oqadi."], ["Sher na'rasi", "Na'ra: atrofdagi dushmanlar ko'proq zarar oladi, ittifoqchilar kuchliroq uradi."],
    ['Tashlanish', "Tanlangan joyga sakrab tushib, dushmanlarni sekinlashtiradi."], ["Sher qiroli", "10 soniya qirollik g'azabi: tez uradi, zarbadan jon oladi va kattalashadi."]]],
  ru: ['Арслан', 'Рыцарь с львиной гривой. Его рык пугает врагов и вселяет отвагу в друзей.', [
    ['Удар лапой', 'Рвёт когтями врагов перед собой: начинается кровотечение.'], ['Львиный рык', 'Рык: враги вокруг получают больше урона, союзники бьют сильнее.'],
    ['Прыжок', 'Прыгает в выбранное место и замедляет врагов.'], ['Король зверей', '10 секунд королевской ярости: бьёт быстрее, лечится от ударов и растёт.']]],
  en: ['Lionheart', 'A knight with a lion\'s mane. His roar scares foes and gives friends courage.', [
    ['Claw Swipe', 'Rakes enemies in front with his claws, making them bleed.'], ['Lion Roar', 'A roar: nearby enemies take more damage and allies hit harder.'],
    ['Pounce', 'Leaps onto a chosen spot and slows enemies.'], ['King of Beasts', '10 seconds of royal fury: attacks faster, heals from hits and grows.']]],
});
ABIL.arslon = [
  (h, L, dx, dz) => { cone(h, dx, dz, 5, 1.6, 60 + 35 * L, { poison: [15 + 10 * L, 3], col: 0xffb040, type: 'phys' }); Snd.play('hit', h); },
  (h, L) => { nova(h, h.x, h.z, 8, 20 + 10 * L, { vuln: [1.15 + .03 * L, 5], col: 0xffc860 }); for (const a of allyHeroesIn(h.team, h.x, h.z, 10)) buff(a, { dmg: .15 + .05 * L }, 6); Snd.play('roar', h); },
  (h, L, dx, dz, dd, tx, tz) => { leap(h, tx, tz, h => { nova(h, h.x, h.z, 4, 70 + 40 * L, { slow: [.5, 2], col: 0xffb040 }); Snd.play('blunt', h); }); Snd.play('roar', h); },
  (h, L) => { transform(h, 10, { scale: 1.25, as: .35 + .1 * L, ls: .2, dmg: .15, col: 0xffc860 }); Snd.play('roar', h); },
];

// ======================= 18. Ko'zgu — the mirror mage =======================
addHero('kozgu', 'mage', 1, { proj: 0xc9e8ff }, [
  ['bolt', 'dir', 18, 6, 70, 'dmg'], ['mirror', 'self', 0, 24, 100, 'summon'], ['flip', 'point', 14, 14, 80, 'engage', 'foe'], ['mirror', 'self', 7, 60, 180, 'ult']], {
  uz: ["Ko'zgu", "Sehrli ko'zgular ustasi. Qaysi biri haqiqiy ekanini hech kim bilmaydi.", [
    ['Siniq nur', "Ko'zgu nuri yo'lidagi hamma dushmanni teshib o'tadi."], ['Aks', "Yonida 12 soniyaga o'zining ikkita aksini chaqiradi."],
    ["O'rin almashish", "Dushman bilan joyini almashtiradi va uni karaxt qiladi."], ["Ko'zgu labirinti", "Atrofda ko'zgular sinadi: dushmanlar zarar oladi va to'rtta aks paydo bo'ladi."]]],
  ru: ['Зеркальщик', 'Мастер волшебных зеркал. Никто не знает, который из них настоящий.', [
    ['Преломлённый луч', 'Луч зеркала пробивает всех врагов на пути.'], ['Отражение', 'Создаёт рядом два своих отражения на 12 секунд.'],
    ['Подмена', 'Меняется местами с врагом и оглушает его.'], ['Зеркальный лабиринт', 'Вокруг бьются зеркала: враги получают урон, появляются четыре отражения.']]],
  en: ['Mirrormage', 'A master of magic mirrors. No one knows which of him is real.', [
    ['Shattered Beam', 'The mirror beam pierces every enemy in its path.'], ['Reflection', 'Calls up two reflections of himself for 12 seconds.'],
    ['Switch', 'Trades places with an enemy and stuns it.'], ['Mirror Maze', 'Mirrors shatter all around: enemies take damage and four reflections appear.']]],
});
ABIL.kozgu = [
  (h, L, dx, dz) => { shot(h, dx, dz, { dmg: 75 + 40 * L, speed: 60, max: 18, w: 1, pierce: true, col: 0xc9e8ff, size: .3, stretch: 7 }); Snd.play('magic', h); },
  (h, L) => { for (let i = 0; i < 2; i++) { const [x, z] = around(h, i, 2, 2.5); summon(h, 'clone', x, z, 12, L, { hpK: .3 + .05 * L, dmgK: .25 + .05 * L }); } Snd.play('portal', h); },
  (h, L, dx, dz, dd, tx, tz) => { const u = pickFoe(h, tx, tz, 5); if (!u || u.isBld) return; swapWith(h, u); hit(h, u, 60 + 35 * L, { stun: 1 + .15 * L }); Snd.play('portal', h); },
  (h, L) => { nova(h, h.x, h.z, 7, 120 + 60 * L, { slow: [.5, 2], col: 0xc9e8ff }); for (let i = 0; i < 4; i++) { const [x, z] = around(h, i, 4, 3.5); summon(h, 'clone', x, z, 15, L, { hpK: .35, dmgK: .35 }); } Snd.play('portal', h); },
];

// ======================= 19. Bo'ri — the werewolf =======================
addHero('bori', 'fighter', 0, { melee: true, speed: 10, dmg: 57 }, [
  ['claw', 'dir', 9, 7, 50, 'engage'], ['roar', 'self', 8, 16, 70, 'buff'], ['wolf', 'self', 0, 30, 90, 'summon'], ['moon', 'self', 0, 60, 130, 'ult']], {
  uz: ["Bo'ri", "Kunduzi odam, oydin kechada esa bo'riga aylanadigan jangchi. Galasi doim yonida.", [
    ['Tirnab otilish', "Oldinga otilib, yo'ldagilarni tirnaydi."], ['Uvillash', "Uvillash: dushmanlar sekinlashadi, ittifoqchilar tezroq yuradi va uradi."],
    ["Gala", "Yoniga 20 soniyaga ikkita bo'ri chaqiradi."], ["To'lin oy", "12 soniya bo'riga aylanadi: juda tez yuradi va uradi, zarbadan jon oladi."]]],
  ru: ['Бури', 'Днём человек, а в лунную ночь волк. Его стая всегда рядом.', [
    ['Рывок с когтями', 'Бросается вперёд, раздирая всех на пути.'], ['Вой', 'Вой: враги замедлены, союзники быстрее ходят и бьют.'],
    ['Стая', 'Призывает двух волков на 20 секунд.'], ['Полнолуние', '12 секунд в облике волка: очень быстро ходит и бьёт, лечится от ударов.']]],
  en: ['Moonfang', 'A man by day and a wolf on moonlit nights. His pack is never far.', [
    ['Claw Rush', 'Rushes forward, raking everyone in the way.'], ['Howl', 'A howl: enemies are slowed, allies move and attack faster.'],
    ['Pack', 'Summons two wolves for 20 seconds.'], ['Full Moon', 'Becomes a wolf for 12 seconds: moves and attacks very fast and heals from hits.']]],
});
ABIL.bori = [
  (h, L, dx, dz) => { dash(h, dx, dz, 9, { dmg: 60 + 35 * L, col: 0xd0d8e8, type: 'phys', poison: [10 + 6 * L, 3] }); Snd.play('whoosh', h); },
  (h, L) => { nova(h, h.x, h.z, 8, 0, { slow: [.6, 3], col: 0xd0d8e8, noFx: false }); for (const a of alliesIn(h.team, h.x, h.z, 10)) buff(a, { spd: .2, as: .2 + .05 * L }, 6); Snd.play('roar', h); },
  (h, L) => { for (let i = 0; i < 2; i++) { const [x, z] = around(h, i, 2); summon(h, 'wolf', x, z, 20, L); } Snd.play('roar', h); },
  (h, L) => { transform(h, 12, { scale: 1.2, as: .45 + .1 * L, spd: .3, ls: .18, col: 0xd0d8e8 }); Snd.play('roar', h); },
];

// ======================= 20. Shamol — the wind dancer =======================
addHero('shamol', 'support', 2, { proj: 0xd8fff0 }, [
  ['tornado', 'dir', 16, 8, 70, 'engage'], ['wind', 'point', 14, 12, 60, 'heal', 'ally'], ['wind', 'dir', 8, 10, 60, 'dmg'], ['tornado', 'point', 14, 60, 170, 'ult']], {
  uz: ['Shamol', "Dasht shamollarining raqqosasi. Uning yelpig'ichi bo'ronni boshlaydi ham, to'xtatadi ham.", [
    ['Girdob', "Kichik girdob yo'lidagilarni ko'tarib, karaxt qiladi."], ['Yel qanoti', "Ittifoqchi 5 soniya tez yuradi va zarbalardan chetlanadi."],
    ['Shamol zarbasi', "Yelpig'ich bilan shamol urib, oldidagilarni uloqtiradi."], ["Quyun", "Tanlangan joyda quyun aylanadi: dushmanlar ichkariga tortiladi, oxirida karaxt bo'ladi."]]],
  ru: ['Ветерок', 'Танцовщица степных ветров. Её веер и поднимает бурю, и унимает её.', [
    ['Вихрь', 'Маленький вихрь подбрасывает и оглушает всех на пути.'], ['Крыло ветра', 'Союзник 5 секунд бегает быстрее и уклоняется от ударов.'],
    ['Порыв', 'Взмах веера отбрасывает врагов перед ней.'], ['Смерч', 'В выбранном месте крутится смерч: враги затягиваются внутрь и в конце оглушены.']]],
  en: ['Windsong', 'A dancer of the steppe winds. Her fan both starts the storm and stills it.', [
    ['Whirlwind', 'A small whirlwind lifts and stuns everyone in its path.'], ['Wind Wings', 'An ally runs faster and dodges attacks for 5 seconds.'],
    ['Gust', 'A sweep of her fan throws back enemies in front of her.'], ['Cyclone', 'A cyclone spins on a chosen spot, dragging enemies in and stunning them at the end.']]],
});
ABIL.shamol = [
  (h, L, dx, dz) => { shot(h, dx, dz, { dmg: 60 + 32 * L, speed: 26, max: 16, w: 1.6, pierce: true, col: 0xd8fff0, size: .9, stretch: 1.6, fx: { stun: .7 + .1 * L } }); Snd.play('whoosh', h); },
  (h, L, dx, dz, dd, tx, tz) => { const a = pickAlly(h, tx, tz, 5); buff(a, { spd: .3 + .05 * L, evade: .3 + .05 * L }, 5); followRing(a, 1.3, 0xd8fff0, 5); beamFx(h, a, 0xd8fff0, .3); Snd.play('whoosh', a); },
  (h, L, dx, dz) => { cone(h, dx, dz, 8, 1.4, 40 + 25 * L, { knock: 6, col: 0xd8fff0 }); Snd.play('whoosh', h); },
  (h, L, dx, dz, dd, tx, tz) => { zone(h, tx, tz, 7, 4, { dps: 40 + 20 * L, pullIn: 4, col: 0xd8fff0, op: .18 }); strike(h, tx, tz, 7, 4, 60 + 30 * L, { stun: 1.2 + .2 * L, col: 0xd8fff0, snd: 'whoosh' }); },
];

// ======================= 21. O'roq — the reaper =======================
addHero('oroq', 'assassin', 1, { melee: true, range: 3, dmg: 60 }, [
  ['scythe', 'dir', 5, 6, 55, 'dmg'], ['soul', 'self', 0, 16, 60, 'buff'], ['blink', 'blink', 10, 12, 70, 'escape'], ['scythe', 'point', 5, 50, 150, 'ult', 'foe']], {
  uz: ["O'roq", "Ulkan o'roqli soya. U kelganida jon olish vaqti yetgan bo'ladi.", [
    ["O'roq siltash", "O'roq bilan oldidagi yoyni o'radi."], ['Jon yutish', "6 soniya har zarba jon qaytaradi va ko'proq zarar beradi."],
    ["Soya qadami", "Soyaga aylanib oldinga o'tadi."], ['Hukm', "Dushmanni o'radi: uning yo'qotgan joni qancha ko'p bo'lsa, zarba shuncha kuchli."]]],
  ru: ['Жнец', 'Тень с огромной косой. Когда он приходит, время забирать души уже настало.', [
    ['Взмах косы', 'Косит дугу перед собой.'], ['Поглощение душ', '6 секунд каждый удар лечит и бьёт сильнее.'],
    ['Шаг тени', 'Обращается тенью и перемещается вперёд.'], ['Приговор', 'Косит врага: чем больше здоровья тот потерял, тем сильнее удар.']]],
  en: ['Reaper', 'A shadow with a huge scythe. When he comes, the time to take souls has come.', [
    ['Scythe Sweep', 'Sweeps an arc in front with the scythe.'], ['Soul Feast', 'For 6 seconds every hit heals and deals more damage.'],
    ['Shadow Step', 'Turns to shadow and moves forward.'], ['Verdict', 'Reaps an enemy: the more health it has lost, the harder the blow.']]],
});
ABIL.oroq = [
  (h, L, dx, dz) => { cone(h, dx, dz, 5.5, 2, 75 + 40 * L, { col: 0x8a7aff, type: 'phys' }); Snd.play('hit', h); },
  (h, L) => { buff(h, { ls: .25 + .05 * L, dmg: .15 + .05 * L }, 6); burst(h.x, 2, h.z, 0x8a7aff, 24, 4, .7); Snd.play('magic', h); },
  (h, L, dx, dz, dd) => { const d = Math.min(dd || 10, 10); blinkTo(h, h.x + dx * d, h.z + dz * d); h.stealthUntil = Math.max(h.stealthUntil, gameT + .8); Snd.play('whoosh', h); },
  (h, L, dx, dz, dd, tx, tz) => {
    const u = pickFoe(h, tx, tz, 4); if (!u) return;
    const miss = u.maxHp - u.hp; beamFx(h, u, 0x8a7aff, .4);
    after(.3, () => { if (!u.alive) return; hit(h, u, 150 + 75 * L + miss * (.3 + .08 * L)); burst(u.x, 2, u.z, 0x8a7aff, 40, 8, .8); shake2(h, .5); Snd.play('boom', u); });
  },
];

// ======================= 22. Suyakchi — the bone archer =======================
addHero('suyakchi', 'marksman', 2, { proj: 0xe8e0c8 }, [
  ['spear', 'dir', 17, 7, 60, 'dmg'], ['rage', 'self', 0, 16, 60, 'buff'], ['cage', 'dir', 15, 12, 70, 'engage'], ['skull', 'self', 0, 60, 160, 'summon']], {
  uz: ['Suyakchi', "Qadimgi qabristonda tirilgan kamonchi. O'qlari suyakdan, qo'shini ham suyakdan.", [
    ["Suyak o'q", "Yo'lidagi hamma dushmanni teshib o'tuvchi suyak o'q."], ["Sovuq ko'z", "6 soniya juda tez otadi."],
    ["Qafas o'qi", "O'q tekkan dushman atrofida suyak qafas o'sib chiqadi: u qimirlay olmaydi."], ["Suyak lashkari", "20 soniyaga to'rtta skelet jangchi va ikkita kamonchini tiriltiradi."]]],
  ru: ['Костяной Лучник', 'Лучник, восставший на древнем кладбище. Стрелы из кости, войско тоже.', [
    ['Костяная стрела', 'Стрела из кости, пробивающая всех врагов на пути.'], ['Холодный глаз', '6 секунд стреляет очень быстро.'],
    ['Стрела-клетка', 'Вокруг поражённого врага вырастает костяная клетка: он не может двигаться.'], ['Костяная рать', 'Поднимает на 20 секунд четырёх скелетов-воинов и двух лучников.']]],
  en: ['Bonebow', 'An archer risen in an ancient graveyard. Arrows of bone, an army of bone.', [
    ['Bone Arrow', 'A bone arrow that pierces every enemy in its path.'], ['Cold Eye', 'Shoots very fast for 6 seconds.'],
    ['Cage Arrow', 'A bone cage grows around the enemy it hits, holding it in place.'], ['Bone Legion', 'Raises four skeleton warriors and two archers for 20 seconds.']]],
});
ABIL.suyakchi = [
  (h, L, dx, dz) => { shot(h, dx, dz, { dmg: 75 + 40 * L, speed: 55, max: 17, w: .9, pierce: true, col: 0xe8e0c8, size: .25, stretch: 6, fx: { type: 'phys' } }); Snd.play('shoot', h); },
  (h, L) => { buff(h, { as: .5 + .12 * L }, 6); burst(h.x, 2, h.z, 0x9dff9d, 18, 4, .6); Snd.play('magic', h); },
  (h, L, dx, dz) => { shot(h, dx, dz, { dmg: 40 + 25 * L, speed: 48, max: 15, w: 1.1, col: 0xe8e0c8, size: .3, stretch: 5, fx: { root: 1.6 + .2 * L }, onHit: u => ringFx(u.x, u.z, 1.6, 0xe8e0c8, 1.6) }); Snd.play('shoot', h); },
  (h, L) => { for (let i = 0; i < 6; i++) { const [x, z] = around(h, i, 6, 3); summon(h, i < 4 ? 'skeleton' : 'archer', x, z, 20, L); } Snd.play('magic', h); },
];

// ======================= 23. Usta — the tinkerer =======================
addHero('usta', 'marksman', 0, { proj: 0xffb060, range: 12 }, [
  ['rocket', 'dir', 16, 7, 60, 'dmg'], ['tower', 'point', 9, 18, 90, 'summon'], ['trap', 'point', 12, 12, 60, 'engage'], ['rocket', 'point', 16, 55, 170, 'ult']], {
  uz: ['Usta', "Ustaxonasida o'zi yasagan mexanizmlar bilan jang qiluvchi hunarmand.", [
    ['Raketa', "Tekkan joyida portlaydigan kichik raketa otadi."], ['Minora', "Tanlangan joyga 18 soniya otib turadigan kichik minora quradi."],
    ['Qopqon', "Qopqon qo'yadi: bir lahzadan so'ng u ochilib, dushmanlarni ushlab qoladi."], ["Raketa yomg'iri", "Tanlangan joyga ketma-ket olti raketa tushadi."]]],
  ru: ['Мастер', 'Ремесленник, сражающийся механизмами из собственной мастерской.', [
    ['Ракета', 'Пускает маленькую ракету, которая взрывается при попадании.'], ['Башенка', 'Ставит в выбранном месте башенку, которая стреляет 18 секунд.'],
    ['Капкан', 'Ставит капкан: через мгновение он захлопывается и держит врагов.'], ['Ракетный дождь', 'Шесть ракет одна за другой падают в выбранное место.']]],
  en: ['Tinker', 'A craftsman who fights with machines from his own workshop.', [
    ['Rocket', 'Fires a small rocket that explodes on impact.'], ['Turret', 'Builds a small turret on a chosen spot that shoots for 18 seconds.'],
    ['Snare', 'Sets a snare: a moment later it snaps shut and holds enemies.'], ['Rocket Rain', 'Six rockets fall one after another on a chosen spot.']]],
});
ABIL.usta = [
  (h, L, dx, dz) => { shot(h, dx, dz, { dmg: 70 + 40 * L, boom: 3, speed: 38, max: 16, col: 0xffb060, size: .35, stretch: 3 }); Snd.play('shoot', h); },
  (h, L, dx, dz, dd, tx, tz) => { summon(h, 'turret', tx, tz, 18, L); Snd.play('blunt', { x: tx, z: tz }); },
  (h, L, dx, dz, dd, tx, tz) => { strike(h, tx, tz, 3, .8, 50 + 30 * L, { root: 1.8 + .2 * L, col: 0xb0b4bc, snd: 'blunt' }); },
  (h, L, dx, dz, dd, tx, tz) => { for (let i = 0; i < 6; i++) { const a = i * 1.05, r = i ? 2.6 : 0; strike(h, tx + Math.cos(a) * r, tz + Math.sin(a) * r, 3, .4 + i * .22, 60 + 30 * L, { col: 0xff9040, then: () => shake2(h, .2) }); } Snd.play('shoot', h); },
];

// ======================= 24. Alvasti — the wailing spirit =======================
addHero('alvasti', 'assassin', 1, { proj: 0xb0ffe8, range: 9, melee: false, dmg: 54 }, [
  ['ghost', 'dir', 9, 8, 70, 'engage'], ['cloak', 'self', 0, 18, 70, 'escape'], ['soul', 'point', 10, 12, 80, 'dmg', 'foe'], ['sleep', 'self', 9, 60, 170, 'ult']], {
  uz: ['Alvasti', "Tun bo'yi qishloq chetida yig'lab yuruvchi ruh. Uning ovozini eshitgan uxlay olmaydi.", [
    ["Faryod", "Oldidagi dushmanlarga dahshatli faryod: zarar va sehrsizlik."], ['Ruh bo\'lish', "4 soniya ko'rinmas bo'ladi va tez yuradi."],
    ["Jon so'rish", "Dushmanga bog'lanib, 4 soniya uning jonini so'radi."], ["Qora tush", "Atrofdagi barcha dushmanlar uxlab qoladi va tushida zarar oladi."]]],
  ru: ['Албасты', 'Дух, всю ночь плачущий на краю селения. Кто услышит его голос, не сможет уснуть.', [
    ['Вопль', 'Жуткий вопль перед собой: урон и немота.'], ['Призрачность', '4 секунды невидим и быстро бегает.'],
    ['Высасывание', 'Привязывается к врагу и 4 секунды пьёт его жизнь.'], ['Кошмар', 'Все враги вокруг засыпают и получают урон во сне.']]],
  en: ['Wailwraith', 'A spirit that weeps all night at the edge of the village. Whoever hears it cannot sleep.', [
    ['Wail', 'A dreadful wail in front: damage and silence.'], ['Spirit Form', 'Turns invisible and moves fast for 4 seconds.'],
    ['Life Drain', 'Tethers to an enemy and drinks its life for 4 seconds.'], ['Nightmare', 'All nearby enemies fall asleep and take damage in their sleep.']]],
});
ABIL.alvasti = [
  (h, L, dx, dz) => { cone(h, dx, dz, 9, 1.2, 60 + 32 * L, { silence: 1.6 + .2 * L, col: 0xb0ffe8 }); Snd.play('warn', h); },
  (h, L) => { h.stealthUntil = Math.max(h.stealthUntil, gameT + 4); buff(h, { spd: .25 + .05 * L }, 4); burst(h.x, 1.5, h.z, 0xb0ffe8, 20, 4, .8); Snd.play('whoosh', h); },
  (h, L, dx, dz, dd, tx, tz) => { const u = pickFoe(h, tx, tz, 5); if (!u) return; tether(h, u, 4, { dps: 45 + 25 * L, drain: .8, reach: 14, col: 0xb0ffe8, fx: { slow: [.7, .3] } }); Snd.play('magic', u); },
  (h, L) => { const list = nova(h, h.x, h.z, 9, 0, { sleep: 2.5 + .3 * L, col: 0x6a4aa0 }); for (const u of list) for (let i = 1; i <= 3; i++) after(i * .7, () => { if (u.alive && u.sleepUntil > gameT) { u.hp = Math.max(1, u.hp - (25 + 12 * L)); sparks(u.x, 2.5, u.z, 0xb0ffe8, 5); } }); Snd.play('warn', h); },
];

// ======================= 25. Ajdar — the dragon knight =======================
addHero('ajdar', 'fighter', 2, { melee: true, hp: 660, armor: 4, proj: 0xff8a30 }, [
  ['fire', 'dir', 8, 7, 65, 'dmg'], ['shield', 'self', 0, 18, 70, 'buff'], ['wing', 'point', 11, 12, 70, 'engage'], ['dragon', 'self', 0, 60, 140, 'ult']], {
  uz: ['Ajdar', "Ajdar qoni oqadigan ritsar. Achchig'i chiqsa, og'zidan olov sochadi.", [
    ["Olov nafasi", "Oldidagi dushmanlarga olov sochadi: ular 3 soniya yonadi."], ["Ajdar po'sti", "6 soniya qalin zirh va qalqon oladi."],
    ['Qanotli sakrash', "Qanot yoyib tanlangan joyga tushadi va dushmanlarni uloqtiradi."], ['Ajdar qiyofasi', "12 soniya ajdarga aylanadi: uzoqdan olov tupuradi va kuchliroq bo'ladi."]]],
  ru: ['Аждахар', 'Рыцарь с кровью дракона. Когда злится, изрыгает пламя.', [
    ['Огненное дыхание', 'Выдыхает огонь на врагов перед собой: они горят 3 секунды.'], ['Драконья чешуя', '6 секунд толстая броня и щит.'],
    ['Прыжок на крыльях', 'Расправляет крылья, приземляется в выбранном месте и отбрасывает врагов.'], ['Облик дракона', '12 секунд в облике дракона: плюётся огнём издалека и становится сильнее.']]],
  en: ['Drakeblood', 'A knight with dragon blood in his veins. When angered he breathes fire.', [
    ['Fire Breath', 'Breathes fire on enemies in front: they burn for 3 seconds.'], ['Dragon Scales', 'Thick armor and a shield for 6 seconds.'],
    ['Wing Leap', 'Spreads his wings, lands on a chosen spot and throws enemies back.'], ['Dragon Form', 'Becomes a dragon for 12 seconds: spits fire from afar and grows stronger.']]],
});
ABIL.ajdar = [
  (h, L, dx, dz) => { cone(h, dx, dz, 8, 1.1, 50 + 28 * L, { poison: [25 + 12 * L, 3], col: 0xff8a30 }); Snd.play('fire', h); },
  (h, L) => { buff(h, { armor: 5 + 2 * L }, 6); shield(h, 80 + 40 * L, 6); burst(h.x, 2, h.z, 0xff8a30, 20, 4, .6); Snd.play('blunt', h); },
  (h, L, dx, dz, dd, tx, tz) => { leap(h, tx, tz, h => { nova(h, h.x, h.z, 4.5, 60 + 35 * L, { knock: 4, col: 0xff8a30 }); Snd.play('boom', h); }, .55); Snd.play('whoosh', h); },
  (h, L) => { transform(h, 12, { range: 10, proj: 0xff8a30, scale: 1.3, dmg: .2 + .08 * L, armor: 3, col: 0xff8a30 }); Snd.play('roar', h); },
];

// ======================= 26. Pari — the fairy =======================
addHero('pari', 'support', 0, { proj: 0xffc0f0, hp: 480 }, [
  ['heal', 'point', 13, 9, 90, 'heal', 'ally'], ['sleep', 'point', 13, 14, 80, 'engage'], ['flower', 'blink', 9, 13, 60, 'escape'], ['flower', 'self', 30, 70, 200, 'heal']], {
  uz: ['Pari', "Bog'lar va bahor parisi. Qayerdan o'tsa, gul ochiladi va yaralar bitadi.", [
    ['Shifo zanjiri', "Shifo nuri ittifoqchidan ittifoqchiga sakrab, to'rttasini davolaydi."], ['Uyqu changi', "Tanlangan joyga sehrli chang sepadi: ichidagi dushmanlar uxlaydi."],
    ['Kapalak parvozi', "Kapalaklarga aylanib oldinga uchadi."], ["Bahor nafasi", "Xaritaning katta qismidagi barcha ittifoqchi qahramonlar darhol tuzaladi."]]],
  ru: ['Пери', 'Фея садов и весны. Где она пройдёт, распускаются цветы и заживают раны.', [
    ['Цепь исцеления', 'Луч исцеления прыгает от союзника к союзнику, леча четверых.'], ['Сонная пыльца', 'Сыплет волшебную пыльцу: враги в круге засыпают.'],
    ['Полёт бабочек', 'Рассыпается бабочками и перелетает вперёд.'], ['Дыхание весны', 'Все союзные герои на большой части карты мгновенно исцеляются.']]],
  en: ['Peri', 'The fairy of gardens and spring. Where she passes, flowers open and wounds close.', [
    ['Healing Chain', 'A healing light jumps from ally to ally, healing four of them.'], ['Sleep Dust', 'Sprinkles magic dust on a spot: enemies inside fall asleep.'],
    ['Butterfly Flight', 'Bursts into butterflies and flies forward.'], ['Breath of Spring', 'Every allied hero across much of the map is healed at once.']]],
});
ABIL.pari = [
  (h, L, dx, dz, dd, tx, tz) => { healChain(h, pickAlly(h, tx, tz, 5), 4, 9, 70 + 40 * L, 0xffc0f0); },
  (h, L, dx, dz, dd, tx, tz) => { strike(h, tx, tz, 4, .5, 10, { sleep: 2 + .35 * L, col: 0xffc0f0, snd: 'magic' }); },
  (h, L, dx, dz, dd) => { const d = Math.min(dd || 9, 9); burst(h.x, 1.6, h.z, 0xffc0f0, 30, 6, .8); blinkTo(h, h.x + dx * d, h.z + dz * d); buff(h, { spd: .3 }, 2); Snd.play('whoosh', h); },
  (h, L) => { for (const a of allyHeroesIn(h.team, h.x, h.z, 30)) { healUnit(a, 160 + 90 * L); burst(a.x, 2, a.z, 0xffc0f0, 22, 5, .8); ringFx(a.x, a.z, 2, 0x9dff9d, .6); } Snd.play('heal', h); },
];

// ======================= 27. Bog'bon — the gardener druid =======================
addHero('bogbon', 'support', 2, { proj: 0x9ad860, hp: 540 }, [
  ['vine', 'dir', 15, 8, 60, 'engage'], ['flower', 'point', 12, 16, 90, 'heal'], ['tree', 'point', 8, 26, 100, 'summon'], ['vine', 'self', 9, 60, 170, 'ult']], {
  uz: ["Bog'bon", "Qadimiy bog'larni qo'riqlovchi keksa bog'bon. Daraxtlar uning so'zini tinglaydi.", [
    ['Chirmovuq', "Chirmovuq otadi: birinchi tekkan dushmanni yerga bog'lab qo'yadi."], ["Shifo bog'i", "Tanlangan joyda 6 soniya gul bog'i o'sadi: ittifoqchilar tuzaladi."],
    ["Daraxt qo'riqchi", "Tanlangan joyda 25 soniyaga jangovar daraxt uyg'otadi."], ["Changalzor", "Atrofdan tikanli chirmovuqlar o'sib chiqadi: dushmanlar bog'lanadi va zarar oladi."]]],
  ru: ['Садовник', 'Старый садовник, охраняющий древние сады. Деревья слушают его слово.', [
    ['Лоза', 'Бросает лозу: первый задетый враг привязан к земле.'], ['Целебный сад', 'В выбранном месте 6 секунд растёт сад: союзники лечатся.'],
    ['Древесный страж', 'Пробуждает в выбранном месте боевое дерево на 25 секунд.'], ['Чаща', 'Вокруг вырастают колючие лозы: враги опутаны и получают урон.']]],
  en: ['Gardener', 'An old gardener who guards the ancient orchards. The trees heed his word.', [
    ['Vine Lash', 'Throws a vine that binds the first enemy hit to the ground.'], ['Healing Garden', 'A garden grows on a chosen spot for 6 seconds, healing allies.'],
    ['Tree Guardian', 'Awakens a fighting tree on a chosen spot for 25 seconds.'], ['Thicket', 'Thorny vines burst up all around: enemies are bound and hurt.']]],
});
ABIL.bogbon = [
  (h, L, dx, dz) => { shot(h, dx, dz, { dmg: 50 + 28 * L, speed: 36, max: 15, w: 1.2, col: 0x9ad860, size: .3, stretch: 5, fx: { root: 1.6 + .25 * L } }); Snd.play('whoosh', h); },
  (h, L, dx, dz, dd, tx, tz) => { zone(h, tx, tz, 6, 6, { heal: 22 + 12 * L, col: 0x9ad860, op: .2 }); Snd.play('heal', { x: tx, z: tz }); },
  (h, L, dx, dz, dd, tx, tz) => { summon(h, 'treant', tx, tz, 25, L); Snd.play('roar', { x: tx, z: tz }); },
  (h, L) => { nova(h, h.x, h.z, 9, 80 + 40 * L, { root: 2 + .3 * L, col: 0x6aa040 }); zone(h, h.x, h.z, 9, 4, { dps: 25 + 12 * L, col: 0x6aa040, op: .22 }); Snd.play('magic', h); },
];

// ======================= 28. O'tash — the fire dancer =======================
addHero('otash', 'assassin', 1, { melee: true, proj: 0xff6a20 }, [
  ['fire', 'self', 4, 10, 60, 'dmg'], ['dash', 'dir', 10, 10, 60, 'engage'], ['fire', 'dir', 14, 7, 60, 'dmg'], ['spin', 'self', 6, 55, 150, 'ult']], {
  uz: ["O'tash", "Ikki yonayotgan tig' bilan raqs tushuvchi olov raqqosi. Raqsi qayerda tugasa, u yer kul bo'ladi.", [
    ['Olov aylanishi', "5 soniya atrofida olov aylanadi va yaqindagilarni kuydiradi."], ['Raqs qadami', "Oldinga sirpanadi va orqasida yonayotgan iz qoldiradi."],
    ['Uchqun', "Tekkan joyida portlaydigan olov uchquni otadi."], ['Olov raqsi', "8 soniya olovli raqs: atrofidagilar kuyadi, o'zi tez yuradi va uradi."]]],
  ru: ['Оташ', 'Танцор огня с двумя пылающими клинками. Где кончается его танец, остаётся пепел.', [
    ['Огненный круг', '5 секунд вокруг него кружит огонь и жжёт всех рядом.'], ['Шаг танца', 'Скользит вперёд, оставляя за собой горящий след.'],
    ['Искра', 'Пускает искру, которая взрывается при попадании.'], ['Огненный танец', '8 секунд огненного танца: всё вокруг горит, а сам он быстрее бегает и бьёт.']]],
  en: ['Emberdancer', 'A fire dancer with two burning blades. Where his dance ends, ash remains.', [
    ['Fire Ring', 'Fire circles him for 5 seconds, burning everyone close.'], ['Dance Step', 'Glides forward, leaving a burning trail behind.'],
    ['Spark', 'Throws a spark that explodes on impact.'], ['Fire Dance', '8 seconds of fiery dance: everything around burns while he moves and strikes faster.']]],
});
ABIL.otash = [
  (h, L) => { zone(h, h.x, h.z, 4, 5, { follow: h, dps: 35 + 20 * L, col: 0xff6a20 }); Snd.play('fire', h); },
  (h, L, dx, dz) => { const x0 = h.x, z0 = h.z; dash(h, dx, dz, 10, { dmg: 40 + 22 * L, col: 0xff6a20 }); for (let i = 1; i <= 4; i++) zone(h, x0 + dx * i * 2.4, z0 + dz * i * 2.4, 1.8, 3, { dps: 25 + 12 * L, col: 0xff6a20, op: .3 }); Snd.play('fire', h); },
  (h, L, dx, dz) => { shot(h, dx, dz, { dmg: 70 + 38 * L, boom: 3, speed: 42, max: 14, col: 0xff6a20, size: .4, stretch: 1.5 }); Snd.play('fire', h); },
  (h, L) => { zone(h, h.x, h.z, 6, 8, { follow: h, dps: 55 + 25 * L, col: 0xff8a30 }); buff(h, { spd: .25, as: .3 + .1 * L }, 8); Snd.play('fire', h); },
];

// ======================= 29. Qilichboz — the duelist =======================
addHero('qilichboz', 'fighter', 0, { melee: true, dmg: 61, cd: 1.0 }, [
  ['sword', 'dir', 8, 6, 50, 'engage'], ['shield', 'self', 0, 14, 60, 'buff'], ['rage', 'self', 0, 16, 60, 'buff'], ['sword', 'point', 6, 45, 130, 'ult', 'foe']], {
  uz: ['Qilichboz', "Bir umrini qilich mashqiga bag'ishlagan duelchi. Har zarbasi aniq va o'ylangan.", [
    ['Hamla', "Oldinga hamla qilib, yo'ldagilarni sanchadi."], ['Qaytarish', "2 soniya deyarli hamma zarbalarni qaytaradi, so'ng atrofga javob zarbasi beradi."],
    ["Zarbalar to'lqini", "5 soniya juda tez uradi."], ['Hal qiluvchi zarba', "Dushmanga bir lahzada yetib borib, aniq va kuchli zarba beradi."]]],
  ru: ['Мечник', 'Дуэлянт, посвятивший жизнь мечу. Каждый удар точен и обдуман.', [
    ['Выпад', 'Делает выпад вперёд, пронзая всех на пути.'], ['Парирование', '2 секунды отражает почти все удары, затем бьёт в ответ вокруг себя.'],
    ['Шквал ударов', '5 секунд бьёт очень быстро.'], ['Решающий удар', 'Мгновенно оказывается у врага и наносит точный и мощный удар.']]],
  en: ['Duelist', 'A duelist who gave his whole life to the sword. Every blow is precise and measured.', [
    ['Lunge', 'Lunges forward, piercing everyone in the way.'], ['Parry', 'Deflects nearly every attack for 2 seconds, then strikes back all around.'],
    ['Flurry', 'Attacks very fast for 5 seconds.'], ['Decisive Strike', 'Reaches an enemy in an instant and lands a precise, mighty blow.']]],
});
ABIL.qilichboz = [
  (h, L, dx, dz) => { dash(h, dx, dz, 8, { dmg: 70 + 38 * L, col: 0xe8f0ff, type: 'phys', speed: 50 }); Snd.play('whoosh', h); },
  (h, L) => { buff(h, { evade: .85 }, 2); followRing(h, 1.4, 0xe8f0ff, 2); after(2, () => { if (h.alive) nova(h, h.x, h.z, 4.5, 70 + 40 * L + h.curDmg() * .5, { col: 0xe8f0ff, type: 'phys' }); Snd.play('hit', h); }); Snd.play('blunt', h); },
  (h, L) => { buff(h, { as: .6 + .15 * L }, 5); burst(h.x, 2, h.z, 0xe8f0ff, 18, 4, .5); Snd.play('whoosh', h); },
  (h, L, dx, dz, dd, tx, tz) => {
    const u = pickFoe(h, tx, tz, 4); if (!u) return;
    const ux = u.x - h.x, uz = u.z - h.z, d = Math.hypot(ux, uz) || 1; if (d > 2.5) blinkTo(h, u.x - ux / d * 1.8, u.z - uz / d * 1.8);
    hit(h, u, h.curDmg() * 2.5 + 150 + 60 * L, { type: 'phys', stun: .5 }); sparks(u.x, 2, u.z, 0xffffff, 26); shake2(h, .4); Snd.play('hit', u);
  },
];

// ======================= 30. Baxshi — the epic singer =======================
addHero('baxshi', 'support', 2, { proj: 0xffd890 }, [
  ['note', 'point', 13, 7, 70, 'dmg', 'foe'], ['note', 'point', 13, 14, 80, 'heal', 'ally'], ['sleep', 'dir', 9, 14, 90, 'engage'], ['crown', 'self', 12, 65, 180, 'ult']], {
  uz: ['Baxshi', "Do'mbirasi bilan doston kuylovchi baxshi. Kuyi do'stni ruhlantiradi, dushmanni sehrlaydi.", [
    ['Sehrli nota', "Nota dushmandan dushmanga sakrab, uchtasini uradi."], ['Jasorat qo\'shig\'i', "Ittifoqchi 6 soniya kuchliroq va tezroq uradi."],
    ['Alla', "Oldidagi dushmanlarga alla aytadi: ular uxlab qoladi."], ['Doston', "Doston kuylaydi: atrofdagi do'stlar tuzalib qalqon oladi, dushmanlar sekinlashadi."]]],
  ru: ['Бахши', 'Сказитель, поющий дастаны под домбру. Его песня воодушевляет друзей и чарует врагов.', [
    ['Волшебная нота', 'Нота прыгает от врага к врагу и бьёт троих.'], ['Песня отваги', 'Союзник 6 секунд бьёт сильнее и быстрее.'],
    ['Колыбельная', 'Поёт колыбельную врагам перед собой: они засыпают.'], ['Дастан', 'Поёт дастан: друзья вокруг лечатся и получают щит, враги замедлены.']]],
  en: ['Bard', 'A storyteller who sings epics to his dombra. His song lifts friends and spellbinds foes.', [
    ['Magic Note', 'A note bounces from foe to foe, hitting three.'], ['Song of Valor', 'An ally hits harder and faster for 6 seconds.'],
    ['Lullaby', 'Sings a lullaby to enemies in front of him: they fall asleep.'], ['Epic', 'Sings an epic: friends nearby are healed and shielded, enemies are slowed.']]],
});
ABIL.baxshi = [
  (h, L, dx, dz, dd, tx, tz) => { chain(h, pickFoe(h, tx, tz, 5), 3, 8, 65 + 35 * L, { col: 0xffd890, snd: 'magic' }); },
  (h, L, dx, dz, dd, tx, tz) => { const a = pickAlly(h, tx, tz, 5); buff(a, { dmg: .2 + .05 * L, as: .25 + .05 * L }, 6); followRing(a, 1.3, 0xffd890, 6); beamFx(h, a, 0xffd890, .4); Snd.play('magic', a); },
  (h, L, dx, dz) => { cone(h, dx, dz, 9, 1.2, 15 + 8 * L, { sleep: 2 + .3 * L, col: 0xd0a0ff }); Snd.play('magic', h); },
  (h, L) => { for (const a of allyHeroesIn(h.team, h.x, h.z, 12)) { healUnit(a, 120 + 60 * L); shield(a, 80 + 40 * L, 5); } nova(h, h.x, h.z, 12, 30 + 15 * L, { slow: [.5, 3], col: 0xffd890 }); Snd.play('heal', h); },
];

// ---------- the match lineup: five heroes a side out of the whole roster ----------
// players' own picks first, then bots chosen so each side has a mix of classes; lanes 2 top, 1 mid, 2 bottom.
// Online every phone builds the same lineup: the dice are seeded from the room code and the seats.
const LINEUP_SLOTS = [['tank'], ['support'], ['mage'], ['marksman'], ['fighter', 'assassin']];
function seededRng(str) { let a = 2166136261; for (const c of str) a = Math.imul(a ^ c.charCodeAt(0), 16777619); return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
function matchLineup() {
  const rnd = NET.on ? seededRng(NET.code + '|' + NET.seats.map(s => s.team + s.hid).join(',')) : Math.random;
  const humans = NET.on ? NET.seats.map(s => ({ team: s.team, hid: s.hid })) : [{ team: 0, hid: pick }];
  const side = [[], []], used = new Set();
  for (const s of humans) if (!side[s.team].includes(s.hid) && side[s.team].length < 5) { side[s.team].push(s.hid); used.add(s.hid); }
  for (const tm of [0, 1]) {
    const slots = LINEUP_SLOTS.map(x => x.slice());
    for (const id of side[tm]) { const k = slots.findIndex(s => s.includes(HEROES[id].cls)); slots.splice(k >= 0 ? k : 0, 1); }
    for (const want of slots) {
      if (side[tm].length >= 5) break;
      const free = HERO_IDS.filter(id => !used.has(id) && want.includes(HEROES[id].cls));
      const pool = free.length ? free : HERO_IDS.filter(id => !side[tm].includes(id) && want.includes(HEROES[id].cls));
      const id = pool[Math.floor(rnd() * pool.length)]; if (!id) continue;
      side[tm].push(id); used.add(id);
    }
  }
  return side;
}
// lanes: each hero's own lane while it has room, the rest where there is room
function assignLanes(heroes) {
  const room = [2, 1, 2];
  const order = heroes.slice().sort((a, b) => (b.isPlayer || b.remote ? 1 : 0) - (a.isPlayer || a.remote ? 1 : 0));
  const left = [];
  for (const h of order) { const l = HEROES[h.hid].lane; if (room[l] > 0) { h.lane = l; room[l]--; } else left.push(h); }
  for (const h of left) { const l = room.findIndex(r => r > 0); h.lane = l >= 0 ? l : HEROES[h.hid].lane; if (l >= 0) room[l]--; }
}

// ---------- hero models load when a match needs them (35 heroes would make the first load too long) ----------
const heroLoad = {};
function loadHeroModels(ids) {
  const inject = window.__ASSET_LOADER;
  if (!ASSETS.ok || HEADLESS && !inject || !T.GLTFLoader) return Promise.resolve();
  const loader = inject ? null : new T.GLTFLoader();
  const one = id => {
    const key = 'hero_' + id;
    if (ASSETS.chars[key] || heroLoad[id] === 'none') return Promise.resolve();
    if (heroLoad[id]) return heroLoad[id];
    const p = (inject ? inject(key) : new Promise((res, rej) => loader.load(glbUrl(key), res, undefined, rej))).then(g => {
      g.scene.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; if (o.material) { o.material.side = o.material.alphaTest > 0 ? T.DoubleSide : T.FrontSide; if ('metalness' in o.material) { o.material.metalness = 0; o.material.roughness = .85; } o.material = Toon.convert(o.material); } } });
      ASSETS.chars[key] = g.scene; const cl = ASSETS.own[key] = {}; for (const c of g.animations) cl[c.name] = c;
    }).catch(() => { heroLoad[id] = 'none'; });
    return heroLoad[id] = p;
  };
  return Promise.all(ids.map(one));
}
