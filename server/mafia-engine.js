/*
 * MAFIA — o'yin dvigateli (server va brauzerda bir xil ishlaydi).
 * Barcha qoidalar, fazalar, tungi harakatlar va botlar mantig'i shu yerda.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.MafiaEngine = factory();
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  // ───────────────────────── ROLLAR ─────────────────────────
  const ROLES = {
    civilian: {
      id: 'civilian', name: 'Tinch aholi', icon: '👨‍🌾', team: 'town',
      short: 'Oddiy shahar fuqarosi',
      desc: "Kechasi uxlaydi. Kunduzi muhokamada mafiyani fosh qilib, ovoz berish orqali shaharni tozalaydi.",
      tip: "Kim nima deganini eslab qoling. Ovozlar tarixi — eng yaxshi dalil.",
    },
    don: {
      id: 'don', name: 'Don', icon: '🎩', team: 'mafia',
      short: "Mafiya boshlig'i",
      desc: "Mafiya qurbonini yakuniy tanlaydi. Har kecha qo'shimcha ravishda bitta o'yinchini Komissar ekanligini tekshiradi.",
      tip: "Komissarni toping va birinchi navbatda uni yo'q qiling.",
    },
    mafia: {
      id: 'mafia', name: 'Mafiya', icon: '🤵', team: 'mafia',
      short: "Mafiya oilasi a'zosi",
      desc: "Kechasi sheriklari bilan maxfiy chatda kelishib, bitta o'yinchini o'ldiradi. Kunduzi tinch aholi niqobida yuradi.",
      tip: "Sheriklaringizni ochiqchasiga himoya qilmang — bu sizni fosh qiladi.",
    },
    komissar: {
      id: 'komissar', name: 'Komissar', icon: '🕵️', team: 'town',
      short: 'Shahar detektivi',
      desc: "Har kecha bitta o'yinchining rolini tekshiradi YOKI (2-kechadan boshlab) uni otib tashlaydi.",
      tip: "O'zingizni erta oshkor qilmang — Don sizni qidirmoqda.",
    },
    doctor: {
      id: 'doctor', name: 'Shifokor', icon: '👨‍⚕️', team: 'town',
      short: "Shaharning qutqaruvchisi",
      desc: "Har kecha bitta o'yinchini davolaydi — u har qanday suiqasddan omon qoladi. Bir kishini ketma-ket 2 kecha davolab bo'lmaydi, o'zini — faqat 1 marta.",
      tip: "Mafiya kimni nishonga olishini taxmin qiling.",
    },
    lover: {
      id: 'lover', name: "Ma'shuqa", icon: '💃', team: 'town',
      short: "Shaharning go'zali",
      desc: "Kechasi bitta o'yinchining oldiga boradi: u o'sha kecha qobiliyatini ishlata olmaydi, ertasi kuni esa unga alibi beriladi (unga ovoz berib bo'lmaydi). Bir kishiga ketma-ket 2 marta borolmaydi.",
      tip: "Shubhali o'yinchini 'band qilib' qo'ying — mafiya qotillikdan mahrum bo'lishi mumkin.",
    },
    maniac: {
      id: 'maniac', name: 'Manyak', icon: '🔪', team: 'maniac',
      short: "Yolg'iz qotil",
      desc: "Hech kimga bo'ysunmaydi. Har kecha bitta o'yinchini o'ldiradi. Oxirgi ikki kishi ichida tirik qolsa — g'alaba uniki.",
      tip: "Mafiya va shaharni bir-biriga qarshi qo'ying.",
    },
  };

  const TEAMS = {
    town: { id: 'town', name: 'Tinch aholi', icon: '🏙', color: '#f5c542', win: "Shahar g'alaba qozondi!", winSub: "Barcha jinoyatchilar fosh qilindi. Shahar endi tinch uxlaydi." },
    mafia: { id: 'mafia', name: 'Mafiya', icon: '🤵', color: '#e23b4a', win: "Mafiya g'alaba qozondi!", winSub: "Shahar endi oilaga tegishli. Hech kim gapira olmaydi." },
    maniac: { id: 'maniac', name: 'Manyak', icon: '🔪', color: '#a855f7', win: "Manyak g'alaba qozondi!", winSub: "Shahar chuqur sukunatga cho'mdi..." },
    draw: { id: 'draw', name: 'Durang', icon: '⚰️', color: '#94a3b8', win: 'Durang!', winSub: "Shaharda hech kim qolmadi." },
  };

  const ACTIONS = {
    kill: { label: "O'ldirish", icon: '🔪', color: '#e23b4a', hint: "Qurbonni tanlang" },
    donCheck: { label: 'Tekshiruv', icon: '🔎', color: '#f59e0b', hint: "Komissarni qidiring" },
    check: { label: 'Tekshirish', icon: '🔍', color: '#38bdf8', hint: "Kimni tekshiramiz?" },
    shoot: { label: 'Otish', icon: '🔫', color: '#f97316', hint: "Yoki jinoyatchini otib tashlang" },
    heal: { label: 'Davolash', icon: '💉', color: '#22c55e', hint: "Kimni qutqaramiz?" },
    visit: { label: 'Mehmonga borish', icon: '💋', color: '#ec4899', hint: "Kimning oldiga borasiz?" },
    mkill: { label: "O'ldirish", icon: '🔪', color: '#a855f7', hint: "Bugun kim navbatda?" },
  };

  const CAUSES = {
    mafia: { icon: '🤵', text: "mafiya tomonidan o'ldirildi" },
    komissar: { icon: '🔫', text: "Komissar o'qidan halok bo'ldi" },
    maniac: { icon: '🔪', text: "manyak qurboni bo'ldi" },
    lynch: { icon: '⚖️', text: "shahar qarori bilan chiqarib yuborildi" },
    left: { icon: '🚪', text: "o'yinni tark etdi" },
  };

  const DEFAULT_SETTINGS = {
    nightTime: 45,
    dayTime: 90,
    voteTime: 30,
    lastWordTime: 12,
    revealTime: 12,
    revealRoles: true,
    lover: true,
    maniac: true,
    maxPlayers: 16,
    minPlayers: 4,
  };

  const LIMITS = {
    nightTime: [20, 120], dayTime: [30, 300], voteTime: [15, 90],
    lastWordTime: [5, 30], maxPlayers: [4, 20],
  };

  // ─────────────────────── YORDAMCHILAR ───────────────────────
  class GameError extends Error {}
  const team = (role) => (ROLES[role] ? ROLES[role].team : null);
  const ids = (list) => list.map((p) => p.id);
  const rnd = (n) => Math.floor(Math.random() * n);
  const pick = (arr) => (arr.length ? arr[rnd(arr.length)] : undefined);
  const shuffle = (arr) => {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  };

  /** Rollarni o'yinchilar soniga qarab taqsimlash */
  function roleSet(n, settings) {
    const s = Object.assign({}, DEFAULT_SETTINGS, settings || {});
    const roles = [];
    const mafiaTotal = Math.max(1, Math.floor(n / 3));
    roles.push('don');
    for (let i = 1; i < mafiaTotal; i++) roles.push('mafia');
    if (n >= 4) roles.push('komissar');
    if (n >= 5) roles.push('doctor');
    if (n >= 7 && s.lover) roles.push('lover');
    if (n >= 8 && s.maniac) roles.push('maniac');
    while (roles.length < n) roles.push('civilian');
    return roles.slice(0, n);
  }

  function composition(roles) {
    const c = {};
    roles.forEach((r) => { c[r] = (c[r] || 0) + 1; });
    return c;
  }

  // ─────────────────────── BOT MATNLARI ───────────────────────
  const BOT_NAMES = [
    ['Anvar', '🧔'], ['Dilnoza', '👩'], ['Jasur', '🧑'], ['Malika', '👱‍♀️'], ['Bekzod', '👨‍🦱'],
    ['Nilufar', '👩‍🦰'], ['Sardor', '🧑‍🦲'], ['Zarina', '👩‍🦱'], ['Otabek', '👨'], ['Kamola', '🧕'],
    ['Rustam', '🧔‍♂️'], ['Gulnora', '👵'], ['Temur', '👴'], ['Madina', '👧'], ['Shoxrux', '👦'],
    ['Laylo', '💁‍♀️'], ['Farrux', '🤠'], ['Sevara', '👸'], ['Ulug\'bek', '🤓'],
  ];
  const BOT_DAY = [
    "Kecha nimadir g'alati bo'ldi...", "Menimcha, {p} juda jim o'tiribdi 🤔", "{p}, nima deysan? Kecha qayerda eding?",
    "Men tinch aholiman, qasam ichaman!", "Shoshilmaylik, yaxshilab o'ylab ko'raylik.", "{p}dan shubhalanyapman.",
    "Komissar, signal bering!", "Ovoz berishda ehtiyot bo'linglar.", "Mafiya oramizda, aniq 😤", "{p} juda ko'p gapiryapti...",
    "Men {p}ga ishonaman.", "Bugun xato qilmaylik.", "Kim birinchi bo'lib ayblovni boshlaydi?", "Hmm... 🧐",
  ];
  const BOT_LAST = [
    "Men tinch edim! Xato qildingiz... 😢", "Hali afsuslanasizlar!", "Mafiya — {p}! Esingizda bo'lsin!",
    "Mayli... omad sizlarga.", "Meni emas — {p}ni tekshiringlar!",
  ];

  // ─────────────── BOT SUHBATI: kalit so'zlar va javoblar ───────────────
  const normTxt = (s) => String(s || '').toLowerCase().replace(/[ʻʼ’‘`´]/g, "'").replace(/ё/g, 'е').replace(/\s+/g, ' ');
  const nameIn = (t, name) => {
    const n = normTxt(name).replace(/[^a-z'а-яўқғҳ0-9]/g, '');
    if (n.length < 3) return false;
    return t.includes(n) || (n.length >= 5 && t.includes(n.slice(0, n.length - 1)));
  };
  const KW = {
    hi: ['salom', 'assalom', 'hello', ' hi ', 'privet', 'привет', 'qalesan', 'qalaysan', 'yaxshimisan', 'qalay', 'здравств', 'hayrli'],
    maf: ['mafiya', 'mafia', 'mafiy', 'мафи', ' don', 'qotil', "o'ldir", 'oldir', 'aybdor', 'manyak', 'убий'],
    sus: ['shubha', "yolg'on", 'yolgon', 'aldayap', "g'alati", 'galati', 'sus ', 'подозр', 'врёт', 'врет'],
    vote: ['ovoz', 'chiqar', 'hayda', 'голос', 'выгон'],
    who: [' kim ', ' kim?', 'kimda', 'kimni', 'kimga', 'кто', ' who'],
    why: ['nega', 'nimaga', 'nima uchun', 'почему', ' why'],
    you: [' sen ', ' sen?', ' siz ', ' siz?', 'sen ', ' senmi', ' sizmi', ' ты ', ' вы '],
    role: ['roling', 'rolingiz', 'kimsan', 'kimsiz', 'nima rol', 'кто ты', 'роль'],
    meKom: ['komissarman', 'men komissar', 'sherifman', 'men sherif', 'я комиссар', 'я шериф'],
    meDoc: ['doktorman', 'men doktor', 'shifokorman', 'men shifokor', 'я доктор'],
    meCiv: ['men tinch', 'tinchman', 'men oddiy', 'men mafiya emas', 'men mafia emas', 'men emas', 'я мирный', 'я не мафия'],
    thanks: ['rahmat', 'raxmat', 'tashakkur', 'спасибо', 'thanks'],
    laugh: ['haha', 'xaxa', 'hah', '😂', '🤣', ' lol', 'ахах', 'хаха'],
    help: ['yordam', "qanday o'yna", 'qoida', 'tushunmadim', 'помоги', 'правил'],
    yes: [' ha ', ' xa ', ' ha.', ' ha!', 'rozi', "to'g'ri", 'togri', ' ok', ' да ', 'albatta'],
    no: ["yo'q", ' yoq', ' нет ', 'kerak emas'],
    bad: ['ahmoq', 'axmoq', 'tentak', 'jinni', 'iflos', 'дурак', 'идиот', 'тупой', 'туп ', 'debil', 'дебил', 'lox ', 'лох'],
  };
  const R_HI = ['Salom, {me}! 👋', "Assalomu alaykum, {me}! Omad bo'lsin 🍀", 'Salom! Bugun mafiyani topamiz 😎', 'Salom {me}, yaxshimisan? 🙂', 'Hayrli kun! Ehtiyot bo\'l, {me} 😉'];
  const R_LOBBY = ['Qachon boshlaymiz? 😄', "Men tayyorman! 💪", '{me}, bugun kim mafiya bo\'larkin? 🤔', "Zo'r, ko'pchilik bo'ldik!", "Ha, {me}, o'ynaymiz!"];
  const R_END = ["Yaxshi o'yin bo'ldi! 🤝", 'Yana bir marta? 😄', "{me}, zo'r o'ynading! 👏", 'Keyingisida yutaman 😤', 'Rahmat hammaga! 🙌'];
  const R_DEAD = ["👻 Bu yerdan hammasi ko'rinib turibdi...", 'Endi faqat kuzatamiz 😅', "Eh, meni ham o'ldirishdi 😢", '{me}, tiriklar adashmasin-da...', 'Shh... ular eshitmaydi 🤫'];
  const R_BAD = ["Iltimos, odob bilan gaplashaylik 🙏", "Qo'pol so'z kerak emas, {me} 🙂", 'Tinchlaning! Bu shunchaki o\'yin 😊'];
  const R_MAF_OK = ['Kelishdik, {t} 🔪', 'Zo\'r tanlov. {t} — bugungi nishon 🎯', "Ha, {t}. Men ham shuni o'ylagandim 😏", 'Ok, {t}ni olamiz 🤫'];
  const R_MAF_SUG = ['Menimcha {x}ni olamiz 🎯', '{x} xavfli, komissar bo\'lishi mumkin 🤔', "{x}ni taklif qilaman. Rozimisan?"];
  const R_MAF_TALK = ['Ehtiyot bo\'l, kunduzi bizni sezib qolishmasin 🤫', "Nom yoz — kimni olamiz?", 'Hozircha {x} ko\'nglimga yoqmayapti 🎯', 'Tinch turamiz, hech kim sezmaydi 😎'];
  const R_DEF = ["Men?! Yo'q, men tinch aholiman, qasamyod! 😤", '{me}, adashyapsan. Men begunohman 😢', 'Nega aynan men? Dalil bormi? 🤨', "Men emas! Menimcha {x}ni tekshirish kerak 🤔", 'Hey, men shaharning tarafidaman! 🙏'];
  const R_DEF_MAF = ['Men? Kulgili 😂 Men oddiy fuqaroman.', "{me}, o'zing shubhali gapiryapsan-ku 🤨", "Nega menga? Aslida {x} juda g'alati harakat qilyapti!", "Yolg'on! Men tinch aholiman 😤", 'Diqqatni chalg\'itma, {me}. Asl mafiya — {x} 👀'];
  const R_KOM_REVEAL = ['Ochiq aytaman: men komissarman! 🕵️ {x} — mafiya! Tekshirganman!', 'Men komissarman 🔎 Tekshiruv natijasi: {x} — jinoyatchi!'];
  const R_KOM_CLEAN = ["Men komissarman 🕵️ {x}ni tekshirdim — u tinch. Shoshilmanglar!", 'Mendan shubhalanmang, men komissarman. {x} toza chiqdi ✅'];
  const R_AGREE = ['Ha, {t} menga ham shubhali 🤔', "To'g'ri, {t} kecha g'alati gapirdi 👀", "Rozi! {t}ga ovoz beraman ✋", '{me} haq. {t}ni chiqaraylik!', 'Men ham {t}ni kuzatyapman 👀'];
  const R_DISAGREE = ["Yo'q, {t} yaxshi odam. {me}, adashyapsan 🙄", "Shoshilmaylik, {t}ga qarshi dalil yo'q", '{t}? Menimcha emas. Boshqasini qidiraylik 🤔'];
  const R_DOUBT = ['{me}, dalil bormi? 🤨', "Hmm, {t}... bilmadim, ishonchim komil emas", "Shoshilmaylik, {t} hali ko'p gapirmadi", 'Avval eshitaylik, {t} nima deydi? 🤔'];
  const R_AGREE_KNOW = ['Tasdiqlayman! {t} — mafiya, aniq bilaman 🔎', "Men ham bilaman: {t} jinoyatchi! Ovoz beringlar! ✋"];
  const R_DENY_KNOW = ["Yo'q! {t} tinch, men aniq bilaman ✅", '{t} begunoh. Vaqtni boy bermaylik ⏳'];
  const R_CLAIM_KOM = ['Komissar? Unda kimni tekshirding? 🤔', "Yaxshi, {me}. Natijalarni ayt!", "Rostdan komissarmisan? Isbotla 😉"];
  const R_CLAIM_MAF = ["Hmm, {me} komissarmi? Shubhali... 🤨", 'Har kim ham komissar bo\'lishi mumkin-ku 😏', "Isbot qani, {me}?"];
  const R_FAKE_KOM = ["Yolg'on! Komissar — menman! 🕵️ {me}, nega aldayapsan?", "Qiziq... men ham o'zimni komissar deb bilardim 🤨"];
  const R_CLAIM_CIV = ['Ishonaman, {me} 🙂', "Hamma shunday deydi-ku 😏", "Mayli, {me}. Unda kimdan shubhalanasan?", 'Yaxshi. Kuzatib turamiz 👀'];
  const R_CLAIM_DOUBT = ['Hamma shunday deydi 😏', "Tinch bo'lsang, kimdan shubhalanasan?", 'Hmm... ko\'ramiz, {me} 👀'];
  const R_CLAIM_LIE = ["{me}, yolg'on gapirma. Men bilaman! 😠", 'Ishonmanglar! {me} aldayapti 🤥'];
  const R_CLAIM_TRUE = ['Tasdiqlayman, {me} haq ✅', "Ha, {me} tinch. Men bilaman 👍"];
  const R_ROLE = ['Men oddiy tinch aholiman 👨‍🌾', "Men tinchman. Siz-chi? 🤔", 'Rolimni aytmayman 😉 Lekin mafiya emasman!'];
  const R_ROLE_MAF = ['Men tinch aholiman, albatta 😇', "Oddiy fuqaroman. Nima edi? 🙂", "Rolim sir, lekin men shahar tarafidaman 😌"];
  const R_ROLE_KOM = ['Hozircha aytmayman 🤫 Vaqti kelsa bilasizlar.', "Men muhim odamman 😉 Mafiya menga tegmasin."];
  const R_WHO_ONE = ['Menimcha {x} 🤔', "{x}dan shubhalanyapman 👀", 'Aniq bilmayman... lekin {x} jim o\'tiribdi 🤨'];
  const R_WHY = ["Chunki kecha juda jim edi 🤔", 'Ovozlarni qara — hammasi aniq bo\'ladi 👀', "Sezgim shunday deyapti 😅"];
  const R_OK = ['Mayli 👍', 'Ok!', 'Tushunarli 🙂', "Ha, rozi ✋", 'Hmm, ko\'ramiz 🤔'];
  const R_DIRECT = ['{me}, qiziq fikr 🤔', "Ha, {me}, eshityapman 👂", 'Hmm... {me}, nima demoqchisan? 🤨', 'Gaping to\'g\'ri, {me} 👍', '{me}, menimcha {x}ga e\'tibor berish kerak 👀'];
  const R_KNOW_BAD = ['Men bilaman: {x} — mafiya! 🔎', "{x}! Aniq. Ovozni unga beringlar ✋"];
  const R_SUSPECT = ['Menimcha {x} 🤔', "{x} juda jim o'tiribdi 👀", 'Hozircha {x}dan shubhalanaman', "Bilmadim... balki {x}? 🤷"];
  const R_THX = ['Arzimaydi 😊', 'Marhamat! 🙂', 'Doim xizmatda 😎'];
  const R_LOL = ['😂😂', 'Haha, zo\'r 😄', 'Kulgili, lekin mafiya hali oramizda 😏', '🤣'];
  const R_HELP = ["Kunduzi kimdan shubhalansang — o'shanga ovoz ber ✋", "Kim nima deganini eslab qol. Ovozlar tarixi — eng yaxshi dalil 🧠", 'Mafiyani topish uchun savol ber va kuzat 👀'];
  const R_ABOUT = ['{t}? Hmm... kuzatib turibman 👀', "{t} haqida o'ylab ko'rish kerak 🤔", 'Menimcha {t} emas, {x} shubhaliroq 🤨', '{t}, sen nima deysan? 🙂'];
  const R_GENERIC = ['{me}, qiziq fikr 🤔', 'Hmm... 🧐', "Men hali qaror qilmadim", '{me}, sen kimdan shubhalanasan? 👀', "Menimcha {x}ga e'tibor berish kerak", 'Shoshilmaylik, yaxshilab o\'ylaylik 🤔', 'Rozi 👍', "Kim birinchi bo'lib ayblovni boshlaydi? 😅"];

  // ─────────────────────── O'YIN SINFI ───────────────────────
  class MafiaGame {
    constructor(opts = {}) {
      this.code = opts.code || 'DEMO';
      this.hostId = opts.hostId || null;
      this.settings = Object.assign({}, DEFAULT_SETTINGS, opts.settings || {});
      this.allowBots = !!opts.allowBots;
      this.meta = opts.meta || {};
      this.onUpdate = opts.onUpdate || (() => {});
      this.onEvent = opts.onEvent || (() => {});
      this.now = opts.now || (() => Date.now());
      this.ai = typeof opts.ai === 'function' ? opts.ai : null; // ixtiyoriy: (kontekst) => Promise<matn|null> — botlar uchun AI javob
      this.players = [];
      this.phase = 'lobby';
      this.round = 0;
      this.endsAt = 0;
      this.winner = null;
      this.chatLog = [];
      this.log = [];
      this.seq = 0;
      this.botSeq = 0;
      this.gameNo = 0;
      this.lastActivity = this.now();
      this._timers = new Set();
      this._main = null;
      this._next = null;
      this._emitPending = false;
      this._resetGameState();
    }

    _resetGameState() {
      this.nightActions = {};
      this._sus = {};
      this._lastBot = null;
      this.votes = {};
      this.ready = new Set();
      this.alibiId = null;
      this.condemnedId = null;
      this.lastNight = null;
      this.lastLynch = null;
      this.composition = null;
      this.winner = null;
    }

    // ── timers ──
    _timer(fn, ms) {
      const t = setTimeout(() => { this._timers.delete(t); try { fn(); } catch (e) { console.error(e); } }, ms);
      this._timers.add(t);
      return t;
    }
    _clearTimers() {
      this._timers.forEach((t) => clearTimeout(t));
      this._timers.clear();
      this._main = null;
    }
    destroy() { this._clearTimers(); if (this._talk) { this._talk.forEach((t) => clearTimeout(t)); this._talk.clear(); } this.onUpdate = () => {}; this.onEvent = () => {}; }

    _changed() {
      this.lastActivity = this.now();
      if (this._emitPending) return;
      this._emitPending = true;
      setTimeout(() => { this._emitPending = false; this.onUpdate(this); }, 25);
    }

    _setPhase(phase, secs, next) {
      this._clearTimers();
      this.phase = phase;
      this.endsAt = secs ? this.now() + secs * 1000 : 0;
      this._next = next || null;
      if (secs && next) this._main = this._timer(next, secs * 1000);
      this._changed();
    }

    /** Faza vaqtini qisqartirish (hamma harakat qilganda) */
    _shorten(ms) {
      if (!this._next || !this.endsAt) return;
      if (this.endsAt - this.now() <= ms) return;
      if (this._main) { clearTimeout(this._main); this._timers.delete(this._main); }
      this.endsAt = this.now() + ms;
      this._main = this._timer(this._next, ms);
      this._changed();
    }

    // ── helpers ──
    player(id) { return this.players.find((p) => p.id === String(id)); }
    alive() { return this.players.filter((p) => p.alive); }
    humans() { return this.players.filter((p) => !p.isBot); }
    get inGame() { return !['lobby', 'ended'].includes(this.phase); }

    _sys(text, ch = 'all', icon = 'ℹ️') {
      this.chatLog.push({ id: ++this.seq, sys: true, icon, text, ch, ts: this.now() });
      if (this.chatLog.length > 200) this.chatLog.splice(0, this.chatLog.length - 200);
    }
    _log(icon, text) {
      this.log.push({ id: ++this.seq, round: this.round, phase: this.phase, icon, text });
    }
    _inbox(pid, icon, text) {
      const p = this.player(pid);
      if (p && p.inbox) p.inbox.push({ id: ++this.seq, round: this.round, icon, text });
    }
    _assertHost(byId) {
      if (String(byId) !== String(this.hostId)) throw new GameError("Faqat xona egasi buni qila oladi");
    }

    // ─────────── LOBBY ───────────
    addPlayer({ id, name, photo, isBot, emoji }) {
      id = String(id);
      const ex = this.player(id);
      if (ex) {
        if (name) ex.name = name;
        if (photo) ex.photo = photo;
        ex.connected = true;
        if (ex.left && this.phase === 'lobby') ex.left = false;
        this._changed();
        return ex;
      }
      if (this.phase !== 'lobby') throw new GameError("O'yin allaqachon boshlangan. Keyingi o'yinni kuting.");
      if (this.players.length >= this.settings.maxPlayers) throw new GameError("Xona to'lgan");
      const p = {
        id, name: String(name || "O'yinchi").slice(0, 32), photo: photo || null, emoji: emoji || null,
        isBot: !!isBot, connected: true, alive: true, role: null, joinedAt: this.now(),
      };
      this.players.push(p);
      if (!isBot && (!this.hostId || !this.player(this.hostId))) this.hostId = id;
      this._sys(`${p.name} xonaga qo'shildi`, 'all', '👋');
      this._changed();
      this.onEvent('lobby', {});
      return p;
    }

    addBot(byId) {
      this._assertHost(byId);
      if (!this.allowBots) throw new GameError("Bu xonada botlar o'chirilgan");
      if (this.phase !== 'lobby') throw new GameError("O'yin boshlangan");
      const used = new Set(this.players.map((p) => p.name));
      const free = BOT_NAMES.filter(([n]) => !used.has(n));
      const [name, emoji] = pick(free) || [`Bot ${this.botSeq + 1}`, '🤖'];
      return this.addPlayer({ id: `bot_${++this.botSeq}_${rnd(1e6)}`, name, emoji, isBot: true });
    }

    kick(byId, targetId) {
      this._assertHost(byId);
      if (this.phase !== 'lobby') throw new GameError("O'yin paytida chiqarib bo'lmaydi");
      if (String(targetId) === String(byId)) throw new GameError("O'zingizni chiqara olmaysiz");
      this.removePlayer(targetId, true);
    }

    removePlayer(id, kicked) {
      const p = this.player(id);
      if (!p) return;
      let endWith = null;
      if (this.phase === 'lobby' || this.phase === 'ended') {
        this.players = this.players.filter((x) => x !== p);
        this._sys(`${p.name} ${kicked ? 'chiqarib yuborildi' : 'xonani tark etdi'}`, 'all', '🚪');
      } else {
        p.left = true;
        p.connected = false;
        if (p.alive) {
          this._kill(p, 'left');
          this._sys(`${p.name} o'yinni tark etdi va halok deb hisoblanadi`, 'all', '🚪');
          this._log('🚪', `${p.name} o'yinni tark etdi`);
          this.ready.delete(p.id);
          delete this.votes[p.id];
          const w = this._checkWinner();
          if (w) endWith = w;
        }
      }
      if (String(this.hostId) === String(id)) {
        const h = this.players.find((x) => !x.isBot && !x.left && x.id !== p.id && x.connected)
          || this.players.find((x) => !x.isBot && !x.left && x.id !== p.id);
        this.hostId = h ? h.id : null;
      }
      this._changed();
      if (endWith) this._end(endWith);
      else this.onEvent('lobby', {});
    }

    setConnected(id, on) {
      const p = this.player(id);
      if (p && p.connected !== on) { p.connected = on; this._changed(); }
    }

    updateSettings(byId, patch) {
      this._assertHost(byId);
      if (this.phase !== 'lobby') throw new GameError("Sozlamalarni faqat lobbida o'zgartirish mumkin");
      for (const [k, v] of Object.entries(patch || {})) {
        if (!(k in DEFAULT_SETTINGS) || k === 'minPlayers') continue;
        if (typeof DEFAULT_SETTINGS[k] === 'boolean') this.settings[k] = !!v;
        else if (LIMITS[k]) {
          const n = Math.round(Number(v));
          if (Number.isFinite(n)) this.settings[k] = Math.min(LIMITS[k][1], Math.max(LIMITS[k][0], n));
        }
      }
      if (this.settings.maxPlayers < this.players.length) this.settings.maxPlayers = this.players.length;
      this._changed();
    }

    // ─────────── START ───────────
    start(byId) {
      this._assertHost(byId);
      if (this.phase !== 'lobby') throw new GameError("O'yin allaqachon ketmoqda");
      const n = this.players.length;
      if (n < this.settings.minPlayers) throw new GameError(`Kamida ${this.settings.minPlayers} ta o'yinchi kerak`);
      this._resetGameState();
      const roles = shuffle(roleSet(n, this.settings));
      this.composition = composition(roles);
      shuffle(this.players).forEach((p, i) => {
        Object.assign(p, {
          role: roles[i], alive: true, left: false, inbox: [], known: {}, deathRound: null, deathCause: null,
          lastHeal: null, selfHealUsed: false, lastVisit: null, missed: 0,
        });
      });
      this.gameNo++;
      this.round = 0;
      this.chatLog = [];
      this.log = [];
      this._sys("O'yin boshlandi! Rolingizni hech kimga ko'rsatmang 🤫", 'all', '🎬');
      const mafia = this.players.filter((p) => team(p.role) === 'mafia');
      if (mafia.length > 1) this._sys(`Mafiya oilasi: ${mafia.map((p) => `${p.name} (${ROLES[p.role].name})`).join(', ')}`, 'mafia', '🤵');
      this._log('🎬', `O'yin boshlandi. ${n} ta o'yinchi.`);
      this._setPhase('reveal', this.settings.revealTime, () => this._toNight());
      this.onEvent('start', {});
    }

    restart(byId) {
      this._assertHost(byId);
      if (this.phase !== 'ended') throw new GameError("O'yin hali tugamagan");
      this.players = this.players.filter((p) => !p.left && (p.isBot || p.connected));
      this.players.forEach((p) => { p.role = null; p.alive = true; p.inbox = []; p.known = {}; p.deathCause = null; });
      this._resetGameState();
      this.round = 0;
      this.chatLog = [];
      this._sys('Yangi o\'yin uchun lobby ochildi', 'all', '🔄');
      this._setPhase('lobby', 0, null);
      this.onEvent('lobby', {});
    }

    // ─────────── NIGHT ───────────
    _toNight() {
      this.round++;
      this.nightActions = {};
      this.votes = {};
      this.ready = new Set();
      this.condemnedId = null;
      this.alibiId = null;
      this._sys(`${this.round}-kecha. Shahar uyquga ketdi... Mafiya uyg'ondi.`, 'all', '🌙');
      this._log('🌙', `${this.round}-kecha boshlandi`);
      this._setPhase('night', this.settings.nightTime, () => this._endNight());
      this._botsNight();
    }

    _actionsFor(p) {
      if (!p || this.phase !== 'night' || !p.alive) return [];
      const alive = this.alive();
      const others = alive.filter((x) => x.id !== p.id);
      const nonMafia = alive.filter((x) => team(x.role) !== 'mafia');
      switch (p.role) {
        case 'don': return [{ type: 'kill', targets: ids(nonMafia) }, { type: 'donCheck', targets: ids(nonMafia) }];
        case 'mafia': return [{ type: 'kill', targets: ids(nonMafia) }];
        case 'komissar': {
          const a = [{ type: 'check', targets: ids(others) }];
          if (this.round >= 2) a.push({ type: 'shoot', targets: ids(others) });
          return a;
        }
        case 'doctor':
          return [{ type: 'heal', targets: ids(alive.filter((x) => x.id !== p.lastHeal && (x.id !== p.id || !p.selfHealUsed))) }];
        case 'lover': return [{ type: 'visit', targets: ids(others.filter((x) => x.id !== p.lastVisit)) }];
        case 'maniac': return [{ type: 'mkill', targets: ids(others) }];
        default: return [];
      }
    }

    _nightDoneFor(p) {
      const a = this.nightActions[p.id] || {};
      switch (p.role) {
        case 'don': return !!(a.kill && a.donCheck);
        case 'mafia': return !!a.kill;
        case 'komissar': return !!(a.check || a.shoot);
        case 'doctor': return !!a.heal;
        case 'lover': return !!a.visit;
        case 'maniac': return !!a.mkill;
        default: return true;
      }
    }

    action(pid, type, targetId) {
      const p = this.player(pid);
      if (!p || !p.alive) throw new GameError("Siz o'yinda emassiz");
      if (this.phase !== 'night') throw new GameError('Harakatlar faqat kechasi mumkin');
      const avail = this._actionsFor(p).find((a) => a.type === type);
      if (!avail) throw new GameError('Bu harakat sizga mavjud emas');
      targetId = String(targetId);
      if (!avail.targets.includes(targetId)) throw new GameError("Bu o'yinchini tanlab bo'lmaydi");
      const a = (this.nightActions[p.id] = this.nightActions[p.id] || {});
      if (a[type] === targetId) delete a[type];
      else {
        a[type] = targetId;
        if (type === 'check') delete a.shoot;
        if (type === 'shoot') delete a.check;
        if (type === 'kill') {
          const t = this.player(targetId);
          this._sys(`${p.name} qurbonni taklif qildi: ${t.name}`, 'mafia', '🎯');
        }
      }
      this._changed();
      if (this.alive().every((x) => this._nightDoneFor(x))) this._shorten(2500);
    }

    _endNight() {
      this._resolveNight();
      const n = this.lastNight.deaths.length;
      this._setPhase('morning', 6 + n * 2.5, () => {
        const w = this._checkWinner();
        if (w) this._end(w); else this._toDay();
      });
      this.onEvent('morning', this.lastNight);
    }

    _resolveNight() {
      const A = this.nightActions;
      const alive = this.alive();
      const byRole = (r) => alive.find((p) => p.role === r);
      const blocked = new Set();
      const nm = (id) => (this.player(id) || {}).name;

      // 1) Ma'shuqa
      const lover = byRole('lover');
      if (lover) {
        const t = A[lover.id] && A[lover.id].visit;
        lover.lastVisit = t || null;
        if (t) {
          blocked.add(t);
          this.alibiId = t;
          this._inbox(lover.id, '💋', `Siz tunni ${nm(t)} bilan o'tkazdingiz. Ertaga unga ovoz berib bo'lmaydi.`);
          const hadAction = this._actionsFor(this.player(t)).length > 0;
          this._inbox(t, '💋', "Kechasi sizni Ma'shuqa ziyorat qildi." + (hadAction ? ' Shu sabab bu tun harakatingiz bekor bo\'ldi.' : '') + " Ertaga sizda alibi bor.");
        }
      }
      const can = (p) => p && !blocked.has(p.id);
      const attacks = [];

      // 2) Mafiya qotilligi (Don so'zi yakuniy)
      const mafs = alive.filter((p) => team(p.role) === 'mafia' && can(p) && A[p.id] && A[p.id].kill);
      let mt = null;
      const don = mafs.find((p) => p.role === 'don');
      if (don) mt = A[don.id].kill;
      else if (mafs.length) {
        const tally = {};
        mafs.forEach((p) => { tally[A[p.id].kill] = (tally[A[p.id].kill] || 0) + 1; });
        const max = Math.max(...Object.values(tally));
        mt = pick(Object.keys(tally).filter((k) => tally[k] === max));
      }
      if (mt) attacks.push({ id: mt, by: 'mafia' });

      // 3) Don tekshiruvi
      const donP = byRole('don');
      if (can(donP) && A[donP.id] && A[donP.id].donCheck) {
        const t = this.player(A[donP.id].donCheck);
        const isK = t.role === 'komissar';
        donP.known[t.id] = isK ? 'komissar' : 'notkom';
        this._inbox(donP.id, isK ? '🚨' : '🔎', isK ? `${t.name} — KOMISSAR! Uni yo'q qiling!` : `${t.name} Komissar emas.`);
        this.players.filter((p) => p.alive && team(p.role) === 'mafia' && p.id !== donP.id)
          .forEach((p) => { p.known[t.id] = donP.known[t.id]; });
        if (isK) this._sys(`Don aniqladi: ${t.name} — Komissar!`, 'mafia', '🚨');
      }

      // 4) Komissar
      const kom = byRole('komissar');
      if (can(kom) && A[kom.id]) {
        if (A[kom.id].check) {
          const t = this.player(A[kom.id].check);
          const tm = team(t.role);
          kom.known[t.id] = t.role;
          const verdict = tm === 'mafia' ? `🤵 ${ROLES[t.role].name}!` : t.role === 'maniac' ? '🔪 Manyak!' : `😇 Tinch (${ROLES[t.role].name})`;
          this._inbox(kom.id, '🔍', `Tekshiruv natijasi: ${t.name} — ${verdict}`);
        }
        if (A[kom.id].shoot) attacks.push({ id: A[kom.id].shoot, by: 'komissar' });
      }

      // 5) Manyak
      const man = byRole('maniac');
      if (can(man) && A[man.id] && A[man.id].mkill) attacks.push({ id: A[man.id].mkill, by: 'maniac' });

      // 6) Shifokor
      const doc = byRole('doctor');
      let heal = null;
      if (doc) {
        heal = (can(doc) && A[doc.id] && A[doc.id].heal) || null;
        doc.lastHeal = heal;
        if (heal === doc.id) doc.selfHealUsed = true;
      }

      // Natija
      const deaths = new Map();
      let saved = false;
      for (const at of attacks) {
        if (at.id === heal) { saved = true; continue; }
        if (!deaths.has(at.id)) deaths.set(at.id, at.by);
      }
      if (saved) {
        this._inbox(doc.id, '💉', `Siz bu tun hayot saqlab qoldingiz: ${nm(heal)} omon qoldi!`);
        if (heal !== doc.id) this._inbox(heal, '💉', 'Kechasi sizga suiqasd bo\'ldi, lekin Shifokor sizni qutqarib qoldi!');
      } else if (heal && doc) {
        this._inbox(doc.id, '💉', `Siz davoladingiz: ${nm(heal)}. Bu tun unga hech kim hujum qilmadi.`);
      }
      blocked.forEach((id) => {
        const p = this.player(id);
        if (p && A[id] && Object.keys(A[id]).length) this._inbox(id, '⛔', "Ma'shuqa tufayli harakatingiz amalga oshmadi.");
      });

      const list = [];
      deaths.forEach((by, id) => {
        const p = this.player(id);
        if (!p || !p.alive) return;
        this._kill(p, by);
        list.push({ id: p.id, name: p.name, role: p.role, cause: by });
        this._log(CAUSES[by].icon, `${p.name}${this._rn(p)} ${CAUSES[by].text}`);
      });
      if (!list.length) this._log('🕊', saved ? "Shifokor kimnidir qutqardi — hech kim o'lmadi" : "Tun tinch o'tdi");
      this.lastNight = { seq: this.round, round: this.round, deaths: list, saved };
      const tnames = list.map((d) => `${d.name}${this.settings.revealRoles ? ` (${ROLES[d.role].name})` : ''}`);
      this._sys(list.length ? `Tong otdi. Bu tun halok bo'ldi: ${tnames.join(', ')}` : (saved ? "Tong otdi. Shifokor kimnidir o'limdan qutqarib qoldi! 💉" : "Tong otdi. Bu tun hech kim o'lmadi 🕊"), 'all', '☀️');
    }

    _rn(p) { return this.settings.revealRoles ? ` (${ROLES[p.role].name})` : ''; }

    _kill(p, cause) {
      p.alive = false;
      p.deathRound = this.round;
      p.deathCause = cause;
    }

    // ─────────── DAY / VOTE ───────────
    _toDay() {
      this.ready = new Set();
      this._sys(`${this.round}-kun. Muhokama boshlandi — mafiyani toping!`, 'all', '☀️');
      this._setPhase('day', this.settings.dayTime, () => this._toVote());
      this._botsDay();
    }

    setReady(pid) {
      const p = this.player(pid);
      if (!p || !p.alive || this.phase !== 'day') throw new GameError('Hozir mumkin emas');
      if (this.ready.has(p.id)) this.ready.delete(p.id); else this.ready.add(p.id);
      this._changed();
      if (this.ready.size > this.alive().length / 2) this._shorten(3000);
    }

    _toVote() {
      this.votes = {};
      this._sys('Ovoz berish boshlandi! Kimni shahardan chiqaramiz?', 'all', '⚖️');
      this._setPhase('vote', this.settings.voteTime, () => this._endVote());
      this._botsVote();
    }

    _voteTargets(p) {
      return ids(this.alive().filter((x) => x.id !== p.id && x.id !== this.alibiId));
    }

    vote(pid, targetId) {
      const p = this.player(pid);
      if (!p || !p.alive) throw new GameError("O'liklar ovoz bera olmaydi");
      if (this.phase !== 'vote') throw new GameError('Hozir ovoz berish vaqti emas');
      targetId = targetId == null ? null : String(targetId);
      if (targetId && targetId !== 'skip') {
        if (targetId === this.alibiId) throw new GameError("Bu o'yinchida alibi bor 💋");
        if (!this._voteTargets(p).includes(targetId)) throw new GameError("Bu o'yinchiga ovoz berib bo'lmaydi");
      }
      if (this.votes[p.id] === targetId || targetId === null) delete this.votes[p.id];
      else this.votes[p.id] = targetId;
      this._changed();
      if (this.alive().every((x) => this.votes[x.id])) this._shorten(2500);
    }

    _tally() {
      const t = {}; let skip = 0;
      this.alive().forEach((p) => {
        const v = this.votes[p.id];
        if (!v) return;
        if (v === 'skip') skip++; else t[v] = (t[v] || 0) + 1;
      });
      return { t, skip };
    }

    _endVote() {
      const { t, skip } = this._tally();
      const max = Math.max(0, ...Object.values(t));
      const top = Object.keys(t).filter((k) => t[k] === max);
      const seq = (this.lastLynch ? this.lastLynch.seq : 0) + 1;
      if (max === 0 || top.length > 1 || skip >= max) {
        const why = max === 0 ? 'Hech kim ovoz bermadi' : top.length > 1 ? 'Ovozlar teng bo\'lib qoldi' : "Ko'pchilik hech kimni chiqarmaslikni tanladi";
        this.lastLynch = { seq, round: this.round, id: null, why };
        this._sys(`${why}. Bugun hech kim chiqarilmadi.`, 'all', '🤷');
        this._log('🤷', `${this.round}-kun: ${why.toLowerCase()} — hech kim chiqarilmadi`);
        this.onEvent('lynch', this.lastLynch);
        this._toNight();
        return;
      }
      this.condemnedId = top[0];
      const c = this.player(top[0]);
      this._sys(`${c.name} ${max} ta ovoz bilan ayblandi. So'nggi so'z!`, 'all', '⚖️');
      this._setPhase('lastword', this.settings.lastWordTime, () => this._execute());
      this._botsLastWord();
    }

    _execute() {
      const c = this.player(this.condemnedId);
      const seq = (this.lastLynch ? this.lastLynch.seq : 0) + 1;
      if (c && c.alive) {
        this._kill(c, 'lynch');
        this.lastLynch = { seq, round: this.round, id: c.id, name: c.name, role: c.role };
        this._sys(`${c.name} shahardan chiqarib yuborildi.${this.settings.revealRoles ? ` U ${ROLES[c.role].icon} ${ROLES[c.role].name} edi.` : ''}`, 'all', '⚖️');
        this._log('⚖️', `${c.name}${this._rn(c)} shahar qarori bilan chiqarildi`);
      } else {
        this.lastLynch = { seq, round: this.round, id: null, why: 'Ayblanuvchi qochib ketdi' };
      }
      this.onEvent('lynch', this.lastLynch);
      const w = this._checkWinner();
      this._setPhase('verdict', 4, w ? () => this._end(w) : () => this._toNight());
    }

    // ─────────── G'ALABA ───────────
    _checkWinner() {
      const alive = this.alive();
      const mafia = alive.filter((p) => team(p.role) === 'mafia').length;
      const maniac = alive.filter((p) => p.role === 'maniac').length;
      if (!alive.length) return 'draw';
      if (!mafia && !maniac) return 'town';
      if (maniac && alive.length <= 2) return mafia ? 'draw' : 'maniac';
      if (!maniac && mafia >= alive.length - mafia) return 'mafia';
      return null;
    }

    _end(winner) {
      this.winner = winner;
      this.condemnedId = null;
      this._sys(`${TEAMS[winner].icon} ${TEAMS[winner].win}`, 'all', '🏆');
      this._log('🏆', TEAMS[winner].win);
      this._setPhase('ended', 0, null);
      this.onEvent('end', { winner });
    }

    isWinner(p) {
      if (!this.winner || this.winner === 'draw') return false;
      return team(p.role) === this.winner;
    }

    // ─────────── CHAT ───────────
    _chatChannel(p) {
      if (!p) return { ch: null, why: '' };
      if (this.phase === 'lobby' || this.phase === 'ended') return { ch: 'all' };
      if (!p.alive) return { ch: 'dead', why: "O'liklar chati — tiriklar ko'rmaydi" };
      if (this.phase === 'night') {
        return team(p.role) === 'mafia' ? { ch: 'mafia', why: 'Mafiya maxfiy chati' } : { ch: null, why: 'Kechasi shahar uxlaydi 😴' };
      }
      if (this.phase === 'lastword') {
        return p.id === this.condemnedId ? { ch: 'all', why: "So'nggi so'zingiz" } : { ch: null, why: "Ayblanuvchi so'nggi so'zini aytmoqda" };
      }
      if (this.phase === 'reveal' || this.phase === 'morning') return { ch: null, why: 'Biroz kuting...' };
      return { ch: 'all' };
    }

    chat(pid, text) {
      const p = this.player(pid);
      text = String(text || '').replace(/\s+/g, ' ').trim().slice(0, 300);
      if (!p || !text) return;
      const { ch, why } = this._chatChannel(p);
      if (!ch) throw new GameError(why || 'Hozir yozib bo\'lmaydi');
      this.chatLog.push({ id: ++this.seq, uid: p.id, name: p.name, text, ch, ts: this.now() });
      if (this.chatLog.length > 200) this.chatLog.splice(0, this.chatLog.length - 200);
      this._changed();
      if (!p.isBot) { try { this._botsHear(p, text, ch); } catch (e) { /* bot javobi o'yinni buzmasin */ } }
    }

    // ─────────── VIEW ───────────
    viewFor(pid) {
      pid = String(pid);
      const me = this.player(pid);
      const ended = this.phase === 'ended';
      const started = this.phase !== 'lobby';
      const iMafia = me && team(me.role) === 'mafia';
      const known = (me && me.known) || {};
      const players = this.players.map((p) => {
        let role = null;
        if (started && (ended || p.id === pid || (iMafia && team(p.role) === 'mafia') || (!p.alive && this.settings.revealRoles))) role = p.role;
        let hint = null;
        if (!role && started && known[p.id]) hint = known[p.id];
        return {
          id: p.id, name: p.name, photo: p.photo, emoji: p.emoji, isBot: p.isBot,
          alive: started ? p.alive : true, connected: p.connected, left: !!p.left,
          host: p.id === String(this.hostId), role, hint,
          mate: !!(iMafia && p.id !== pid && team(p.role) === 'mafia'),
          alibi: p.alive && this.alibiId === p.id && ['morning', 'day', 'vote', 'lastword', 'verdict'].includes(this.phase),
          deathCause: p.alive ? null : p.deathCause,
          winner: ended ? this.isWinner(p) : false,
          ready: this.phase === 'day' && this.ready.has(p.id),
        };
      });
      const chat = this.chatLog.filter((m) => m.ch === 'all' || (m.ch === 'mafia' && (iMafia || ended)) || (m.ch === 'dead' && ((me && !me.alive && started) || ended))).slice(-120);
      const my = me ? {
        id: me.id, role: started ? me.role : null, alive: started ? me.alive : true,
        actions: this._actionsFor(me).map((a) => ({ type: a.type, targets: a.targets, chosen: (this.nightActions[me.id] || {})[a.type] || null })),
        nightDone: this.phase === 'night' ? this._nightDoneFor(me) : false,
        vote: this.votes[me.id] || null,
        voteTargets: this.phase === 'vote' && me.alive ? this._voteTargets(me) : [],
        ready: this.ready.has(me.id),
        inbox: (me.inbox || []).slice(-40),
        chat: this._chatChannel(me),
        selfHealUsed: !!me.selfHealUsed,
      } : null;
      let mafiaPicks = null;
      if (iMafia && this.phase === 'night') {
        mafiaPicks = {};
        this.alive().filter((p) => team(p.role) === 'mafia').forEach((p) => {
          const k = (this.nightActions[p.id] || {}).kill; if (k) mafiaPicks[p.id] = k;
        });
      }
      const showVotes = ['vote', 'lastword'].includes(this.phase);
      const hide = !this.settings.revealRoles && !ended;
      return {
        code: this.code, gameNo: this.gameNo, phase: this.phase, round: this.round,
        endsAt: this.endsAt, now: this.now(), hostId: this.hostId ? String(this.hostId) : null,
        settings: this.settings, allowBots: this.allowBots, meta: this.meta,
        players, me: my, chat, log: this.log.slice(-80),
        votes: showVotes ? Object.assign({}, this.votes) : {},
        readyCount: this.ready.size,
        condemnedId: this.condemnedId,
        lastNight: hide && this.lastNight ? Object.assign({}, this.lastNight, { deaths: this.lastNight.deaths.map((d) => Object.assign({}, d, { role: null })) }) : this.lastNight,
        lastLynch: hide && this.lastLynch ? Object.assign({}, this.lastLynch, { role: null }) : this.lastLynch,
        composition: started ? this.composition : composition(roleSet(Math.max(this.players.length, 1), this.settings)),
        winner: this.winner,
        mafiaPicks,
      };
    }

    // ─────────── BOTLAR (AI) ───────────
    _bots() { return this.players.filter((p) => p.isBot && p.alive); }
    _botTarget(bot, targets, avoid = []) {
      const pool = targets.filter((t) => !avoid.includes(t));
      return pick(pool.length ? pool : targets);
    }

    _botsNight() {
      const known = (bot) => bot.known || {};
      this._bots().forEach((bot) => {
        const acts = this._actionsFor(bot);
        acts.forEach((a, i) => {
          this._timer(() => {
            if (this.phase !== 'night' || !bot.alive) return;
            let t;
            const k = known(bot);
            if (a.type === 'kill') {
              const kom = a.targets.find((id) => k[id] === 'komissar');
              const mates = this.alive().filter((p) => team(p.role) === 'mafia' && p.id !== bot.id);
              const matePick = mates.map((m) => (this.nightActions[m.id] || {}).kill).find(Boolean);
              const agreed = bot._agreeR === this.round && a.targets.includes(bot._agree) ? bot._agree : null;
              t = agreed || kom || (matePick && Math.random() < 0.7 ? matePick : this._botTarget(bot, a.targets));
            } else if (a.type === 'donCheck') {
              t = this._botTarget(bot, a.targets.filter((id) => !k[id]));
            } else if (a.type === 'check' || a.type === 'shoot') {
              const bad = this.alive().find((p) => k[p.id] && (team(k[p.id]) === 'mafia' || k[p.id] === 'maniac'));
              if (a.type === 'shoot') { if (!bad) return; t = bad.id; }
              else { if (bad && acts.some((x) => x.type === 'shoot')) return; t = this._botTarget(bot, a.targets.filter((id) => !k[id])); }
            } else if (a.type === 'heal') {
              t = a.targets.includes(bot.id) && Math.random() < 0.25 ? bot.id : this._botTarget(bot, a.targets);
            } else t = this._botTarget(bot, a.targets);
            if (t && (this.nightActions[bot.id] || {})[a.type] !== t) { try { this.action(bot.id, a.type, t); } catch (e) { /* ignore */ } } // bir xil tanlov qayta bosilsa bekor bo'lardi
          }, 2500 + rnd(7000) + i * 1500);
        });
      });
    }

    _botSay(bot, list) {
      const others = this.alive().filter((p) => p.id !== bot.id);
      const o = pick(others);
      const txt = pick(list).replace('{p}', o ? o.name : 'kimdir');
      try { this.chat(bot.id, txt); } catch (e) { /* ignore */ }
    }

    _botsDay() {
      const dur = this.settings.dayTime * 1000;
      this._bots().forEach((bot) => {
        const n = rnd(3);
        for (let i = 0; i < n; i++) {
          this._timer(() => { if (this.phase === 'day' && bot.alive) this._botSay(bot, BOT_DAY); }, 2000 + rnd(Math.max(3000, dur - 6000)));
        }
        this._timer(() => {
          if (this.phase === 'day' && bot.alive && !this.ready.has(bot.id)) { try { this.setReady(bot.id); } catch (e) { /* */ } }
        }, Math.min(dur - 2000, 8000 + rnd(15000)));
      });
    }

    _botsVote() {
      this._bots().forEach((bot) => {
        this._timer(() => {
          if (this.phase !== 'vote' || !bot.alive) return;
          const targets = this._voteTargets(bot);
          const k = bot.known || {};
          const bad = targets.find((id) => k[id] && (team(k[id]) === 'mafia' || k[id] === 'maniac'));
          const { t } = this._tally();
          const isMaf = team(bot.role) === 'mafia';
          let choice;
          if (bad) choice = bad;
          else if (isMaf) {
            const safe = targets.filter((id) => team(this.player(id).role) !== 'mafia');
            const lead = safe.sort((a, b) => (t[b] || 0) - (t[a] || 0))[0];
            choice = lead && t[lead] && Math.random() < 0.7 ? lead : pick(safe);
          } else {
            const r = Math.random();
            const lead = targets.slice().sort((a, b) => (t[b] || 0) - (t[a] || 0))[0];
            const sus = this._sus || {};
            const hot = targets.filter((id) => (sus[id] || 0) >= 2).sort((a, b) => sus[b] - sus[a])[0];
            if (hot && Math.random() < 0.5) choice = hot;
            else if (r < 0.12) choice = 'skip';
            else if (r < 0.55 && lead && t[lead]) choice = lead;
            else choice = pick(targets);
          }
          if (choice) { try { this.vote(bot.id, choice); } catch (e) { /* */ } }
        }, 2500 + rnd(Math.max(2000, this.settings.voteTime * 1000 - 6000)));
      });
    }

    _botsLastWord() {
      const c = this.player(this.condemnedId);
      if (c && c.isBot) this._timer(() => { if (this.phase === 'lastword') this._botSay(c, BOT_LAST); }, 1500 + rnd(3000));
    }

    // ─────────── BOTLAR SUHBATI (odamning gapiga javob) ───────────
    /** Odam chatga yozganda botlar uni "tinglab", mazmuniga qarab javob beradi */
    _botsHear(p, text, ch) {
      if (!this.allowBots || p.isBot) return;
      const t = ' ' + normTxt(text) + ' ';
      const now = this.now();
      this._sus = this._sus || {};
      // kimlar javob bera oladi (shu kanalda yoza oladigan botlar)
      let pool;
      if (ch === 'mafia') pool = this.players.filter((b) => b.isBot && b.alive && team(b.role) === 'mafia');
      else if (ch === 'dead') pool = this.players.filter((b) => b.isBot && !b.alive);
      else if (this.phase === 'lobby' || this.phase === 'ended') pool = this.players.filter((b) => b.isBot);
      else pool = this.players.filter((b) => b.isBot && b.alive);
      if (!pool.length) return;
      // kim tilga olindi
      const named = this.players.filter((q) => q.id !== p.id && nameIn(t, q.name));
      const namedBots = named.filter((q) => pool.includes(q));
      const target = named.find((q) => q.alive) || named[0];
      const has = (k) => KW[k].some((w) => t.includes(w));
      const say = (bot, list, vars, delay, smart) => {
        const tpl = () => pick(list).replace(/\{me\}/g, p.name).replace(/\{t\}/g, (vars && vars.t) || 'u').replace(/\{x\}/g, (vars && vars.x) || 'kimdir');
        const out = (s) => {
          if (!this._canBotSay(bot, ch)) return;
          try { this.chat(bot.id, s); } catch (e) { /* ignore */ }
          this._lastBot = bot.id;
        };
        // murakkab gap — AI javob beradi (bo'lsa); bo'lmasa yoki kechiksa — shablon
        if (smart && this.ai && now - (this._aiT || 0) > 2500) {
          this._aiT = now;
          let done = false;
          const fin = (s) => { if (done) return; done = true; this._talkLater(() => out(s || tpl()), Math.max(250, delay - (this.now() - now))); };
          this._talkLater(() => fin(null), 7500);
          let pr;
          try { pr = Promise.resolve(this.ai(this._aiCtx(bot, ch, vars && vars.x))); } catch (e) { pr = Promise.resolve(null); }
          pr.then((s) => fin(typeof s === 'string' && s.trim() ? s.trim().slice(0, 240) : null), () => fin(null));
          return;
        }
        this._talkLater(() => out(tpl()), delay);
      };
      const d1 = 1100 + rnd(1600), d2 = d1 + 1400 + rnd(1800);
      const others = (ex) => shuffle(pool.filter((b) => !ex.includes(b)));
      const suspectFor = (bot) => this._botSuspect(bot, [p.id]);

      // ── dag'al so'zlar ──
      if (has('bad')) { say(pick(pool), R_BAD, null, d1); return; }

      // ── o'liklar chati ──
      if (ch === 'dead') { if (Math.random() < 0.75) say(pick(pool), R_DEAD, null, d1, true); return; }

      // ── lobby yoki o'yin tugagan ──
      if (this.phase === 'lobby' || this.phase === 'ended') {
        const list = this.phase === 'ended' ? R_END : has('hi') ? R_HI : R_LOBBY;
        const bs = others([]).slice(0, has('hi') ? 2 : 1);
        bs.forEach((b, i) => say(b, list, null, i ? d2 : d1));
        return;
      }

      // ── kechasi mafiya chati: sheriklar bilan kelishish ──
      if (ch === 'mafia') {
        const tgt = target && target.alive && team(target.role) !== 'mafia' ? target : null;
        pool.forEach((b, i) => {
          if (tgt) {
            b._agree = tgt.id; b._agreeR = this.round;
            this._timer(() => {
              const a = this.nightActions[b.id] || {};
              if (this.phase === 'night' && b.alive && a.kill !== tgt.id) { try { this.action(b.id, 'kill', tgt.id); } catch (e) { /* */ } }
            }, d1 + i * 500);
            if (i < 2) say(b, R_MAF_OK, { t: tgt.name }, i ? d2 : d1);
          } else if (i < 1) {
            const mine = (this.nightActions[b.id] || {}).kill;
            const sug = mine ? this.player(mine) : this.player(suspectFor(b));
            say(b, has('who') || t.includes('?') ? R_MAF_SUG : R_MAF_TALK, { x: sug ? sug.name : 'kimdir' }, d1, true);
          }
        });
        return;
      }

      // ── kunduzi (umumiy chat) ──
      const accuse = has('maf') || has('vote') || has('sus');
      const ask = has('who') || has('why') || t.includes('?');
      // gap kimga qaratilgan? (nomi aytilgan bot yoki "sen/siz" bo'lsa — oxirgi gapirgan bot)
      let addressed = namedBots[0] || null;
      if (!addressed && has('you') && this._lastBot) { const lb = this.player(this._lastBot); if (lb && pool.includes(lb)) addressed = lb; }

      // 1) o'zi haqida da'vo: "men komissarman", "men tinchman"
      if (has('meKom') || has('meDoc') || has('meCiv')) {
        const kind = has('meKom') ? 'kom' : has('meDoc') ? 'doc' : 'civ';
        const bs = others([]).slice(0, 2);
        bs.forEach((b, i) => {
          const maf = team(b.role) === 'mafia';
          let list;
          if (kind === 'kom' && b.role === 'komissar') list = R_FAKE_KOM;
          else if (maf) list = kind === 'civ' ? R_CLAIM_DOUBT : R_CLAIM_MAF;
          else list = (b.known && b.known[p.id]) ? (team(b.known[p.id]) === 'mafia' ? R_CLAIM_LIE : R_CLAIM_TRUE) : (kind === 'civ' ? R_CLAIM_CIV : R_CLAIM_KOM);
          say(b, list, null, i ? d2 : d1);
        });
        return;
      }

      // 2) kimnidir ayblash / ovozga chaqirish
      if (target && accuse) {
        this._sus[target.id] = (this._sus[target.id] || 0) + 2;
        const ex = [];
        if (target.isBot && pool.includes(target)) {
          ex.push(target);
          const maf = team(target.role) === 'mafia';
          const kom = target.role === 'komissar' && target.known && Object.keys(target.known).length;
          if (kom && Math.random() < 0.6) {
            const bad = Object.keys(target.known).map((id) => this.player(id)).find((q) => q && q.alive && (team(q.role) === 'mafia' || q.role === 'maniac'));
            say(target, bad ? R_KOM_REVEAL : R_KOM_CLEAN, { x: bad ? bad.name : this.player(Object.keys(target.known)[0]).name }, d1);
            if (bad) this._sus[bad.id] = (this._sus[bad.id] || 0) + 3;
          } else say(target, maf ? R_DEF_MAF : R_DEF, { x: (this.player(suspectFor(target)) || p).name }, d1, true);
        }
        const c = others(ex)[0];
        if (c) {
          const known = c.known && c.known[target.id];
          let list;
          if (known && known !== 'notkom' && known !== 'komissar') list = team(known) === 'mafia' || known === 'maniac' ? R_AGREE_KNOW : R_DENY_KNOW;
          else if (team(c.role) === 'mafia') list = team(target.role) === 'mafia' ? R_DISAGREE : R_AGREE;
          else list = Math.random() < 0.55 ? R_AGREE : R_DOUBT;
          say(c, list, { t: target.name }, target.isBot ? d2 : d1);
          if (list === R_AGREE || list === R_AGREE_KNOW) this._sus[target.id] += 1;
        }
        return;
      }

      // 3) to'g'ridan-to'g'ri botga savol / gap
      if (addressed) {
        const maf = team(addressed.role) === 'mafia';
        let list;
        if (accuse || has('you') && has('maf')) list = maf ? R_DEF_MAF : R_DEF;
        else if (has('role')) list = maf ? R_ROLE_MAF : addressed.role === 'komissar' ? R_ROLE_KOM : R_ROLE;
        else if (has('who')) list = R_WHO_ONE;
        else if (has('why')) list = R_WHY;
        else if (has('hi')) list = R_HI;
        else if (has('yes') || has('no')) list = R_OK;
        else list = R_DIRECT;
        say(addressed, list, { x: (this.player(suspectFor(addressed)) || p).name }, d1, list !== R_HI);
        return;
      }

      // 4) "kim mafiya?" — umumiy savol
      if (ask && (has('maf') || has('who'))) {
        others([]).slice(0, 2).forEach((b, i) => {
          const sid = suspectFor(b), s = this.player(sid);
          const knowsBad = s && b.known && b.known[sid] && (team(b.known[sid]) === 'mafia' || b.known[sid] === 'maniac');
          say(b, knowsBad ? R_KNOW_BAD : R_SUSPECT, { x: s ? s.name : 'hech kim' }, i ? d2 : d1, !i);
          if (s) this._sus[sid] = (this._sus[sid] || 0) + (knowsBad ? 2 : 0.5);
        });
        return;
      }

      // 5) boshqa holatlar
      const b = pick(pool);
      if (has('hi')) { others([]).slice(0, 2).forEach((x, i) => say(x, R_HI, null, i ? d2 : d1)); return; }
      if (has('thanks')) { say(b, R_THX, null, d1); return; }
      if (has('laugh')) { say(b, R_LOL, null, d1); return; }
      if (has('help')) { say(b, R_HELP, null, d1, true); return; }
      if (target) { say(b, R_ABOUT, { t: target.name, x: (this.player(suspectFor(b)) || p).name }, d1, true); return; }
      if (has('yes') || has('no')) { if (Math.random() < 0.6) say(b, R_OK, null, d1); return; }
      if (now - (this._lastHear || 0) < 2500 && Math.random() < 0.5) return; // ketma-ket ko'p yozilsa — har biriga javob shart emas
      this._lastHear = now;
      if (this.ai || Math.random() < 0.85) say(b, R_GENERIC, { x: (this.player(suspectFor(b)) || p).name }, d1, true);
    }

    /** AI uchun kontekst: botning o'zi bilgani (boshqalarning yashirin roli berilmaydi) */
    _aiCtx(bot, ch, suspect) {
      const tm = team(bot.role);
      const known = Object.keys(bot.known || {}).map((id) => ({ q: this.player(id), r: bot.known[id] })).filter((k) => k.q && k.q.id !== bot.id).map((k) => ({ name: k.q.name, role: k.r }));
      const mates = tm === 'mafia' ? this.players.filter((q) => q.id !== bot.id && team(q.role) === 'mafia').map((q) => q.name) : [];
      const chat = this.chatLog.filter((m) => m.ch === ch || (m.sys && m.ch === 'all')).slice(-10).map((m) => (m.sys ? "[O'yin]: " : m.name + ': ') + m.text);
      return {
        phase: this.phase, round: this.round, ch,
        players: this.players.map((q) => ({ name: q.name, alive: !!q.alive })),
        bot: { name: bot.name, role: bot.role, team: tm, mates, known, suspect: suspect || null },
        chat,
      };
    }

    /** Javob taymeri: faza almashsa ham o'chmaydi (kanal baribir tekshiriladi) */
    _talkLater(fn, ms) {
      this._talk = this._talk || new Set();
      const t = setTimeout(() => { this._talk.delete(t); try { fn(); } catch (e) { /* */ } }, ms);
      this._talk.add(t);
    }

    _canBotSay(bot, ch) {
      if (!bot || !this.player(bot.id)) return false;
      const c = this._chatChannel(bot).ch;
      return c === ch;
    }

    /** Bot kimdan shubhalanadi: bilgani > odamlar ayblagani > tasodif */
    _botSuspect(bot, avoid = []) {
      const al = this.alive().filter((q) => q.id !== bot.id && !avoid.includes(q.id));
      if (!al.length) return null;
      const maf = team(bot.role) === 'mafia';
      if (maf) { const town = al.filter((q) => team(q.role) !== 'mafia'); return (pick(town) || pick(al)).id; }
      const k = bot.known || {};
      const bad = al.find((q) => k[q.id] && (team(k[q.id]) === 'mafia' || k[q.id] === 'maniac'));
      if (bad) return bad.id;
      const sus = this._sus || {};
      const cand = al.filter((q) => !(k[q.id] && team(k[q.id]) === 'town'));
      const top = cand.slice().sort((a, b) => (sus[b.id] || 0) - (sus[a.id] || 0))[0];
      if (top && (sus[top.id] || 0) >= 2 && Math.random() < 0.7) return top.id;
      return (pick(cand) || pick(al)).id;
    }
  }

  return { MafiaGame, GameError, ROLES, TEAMS, ACTIONS, CAUSES, DEFAULT_SETTINGS, LIMITS, roleSet, composition };
});
