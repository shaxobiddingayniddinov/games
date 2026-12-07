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
    destroy() { this._clearTimers(); this.onUpdate = () => {}; this.onEvent = () => {}; }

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
              t = kom || (matePick && Math.random() < 0.7 ? matePick : this._botTarget(bot, a.targets));
            } else if (a.type === 'donCheck') {
              t = this._botTarget(bot, a.targets.filter((id) => !k[id]));
            } else if (a.type === 'check' || a.type === 'shoot') {
              const bad = this.alive().find((p) => k[p.id] && (team(k[p.id]) === 'mafia' || k[p.id] === 'maniac'));
              if (a.type === 'shoot') { if (!bad) return; t = bad.id; }
              else { if (bad && acts.some((x) => x.type === 'shoot')) return; t = this._botTarget(bot, a.targets.filter((id) => !k[id])); }
            } else if (a.type === 'heal') {
              t = a.targets.includes(bot.id) && Math.random() < 0.25 ? bot.id : this._botTarget(bot, a.targets);
            } else t = this._botTarget(bot, a.targets);
            if (t) { try { this.action(bot.id, a.type, t); } catch (e) { /* ignore */ } }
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
            if (r < 0.12) choice = 'skip';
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
  }

  return { MafiaGame, GameError, ROLES, TEAMS, ACTIONS, CAUSES, DEFAULT_SETTINGS, LIMITS, roleSet, composition };
});
