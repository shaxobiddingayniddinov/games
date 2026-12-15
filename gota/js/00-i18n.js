'use strict';
// ===== 0: languages. Russian is the default; Uzbek is the source text in the data files. =====
const LANGS = { ru: 'RU', en: 'EN', uz: 'UZ' };
const LANG_ORDER = ['uz', 'ru', 'en'];          // column order in STR rows
let LANG = (() => { try { return localStorage.getItem('toj_lang'); } catch (e) { return null; } })();
if (!LANGS[LANG]) LANG = 'ru';
const LANG_IDX = LANG_ORDER.indexOf(LANG);

// key: [uz, ru, en]; {name} placeholders are filled by t()
const STR = {
  loading: ["Qahramonlar va qal'alar yuklanmoqda…", 'Загрузка героев и крепостей…', 'Loading heroes and fortresses…'],
  tag: ["<b>Quyosh qavmi</b> va <i>Oy qavmi</i> abadiy kurashda. Qahramoningni tanla, uch yo'lakda askarlaring bilan oldinga yur, minoralarni qulat va dushman Tojini yiqit.",
    '<b>Клан Солнца</b> и <i>клан Луны</i> воюют вечно. Выберите героя, идите вперёд с воинами по трём линиям, рушьте башни и свергните вражескую Корону.',
    'The <b>Sun clan</b> and the <i>Moon clan</i> are locked in endless war. Pick a hero, push three lanes with your soldiers, topple the towers and bring down the enemy Crown.'],
  h_hero: ['Qahramonni tanlang', 'Выберите героя', 'Choose your hero'],
  h_diff: ['Raqiblar kuchi', 'Сила соперников', 'Enemy strength'],
  h_spell: ['Jang sehri', 'Боевое заклинание', 'Battle spell'],
  h_gfx: ['Grafika', 'Графика', 'Graphics'],
  qnote: ["Telefonda o'yin sekin bo'lsa \"Past\" ni tanlang.", 'Если на телефоне игра тормозит, выберите «Низкая».', 'If the game is slow on your phone, choose "Low".'],
  play: ['Jangga kirish', 'В бой', 'Enter battle'],
  ctrls_desk: [
    "<div><kbd>O'ng tugma</kbd> yurish va hujum</div><div><kbd>Chap tugma</kbd> birlikni tanlash (ma'lumot), <kbd>Esc</kbd> yopish</div><div>{ab} sehrlar</div><div>{a} hujum bilan yurish, {s} to'xtash, {h} joyida turish</div><div>{b} do'kon, {tab} jadval, <kbd>g'ildirak</kbd> <kbd>+</kbd><kbd>−</kbd> zoom</div><div>{d} jang sehri, {f} bazaga qaytish</div><div>Mini-xarita: chap tugma kamera, o'ng tugma yurish, {sp} qahramonga qaytish</div>",
    '<div><kbd>Правая кнопка</kbd> движение и атака</div><div><kbd>Левая кнопка</kbd> выбрать юнита (сведения), <kbd>Esc</kbd> закрыть</div><div>{ab} умения</div><div>{a} атака с движением, {s} стоп, {h} держать позицию</div><div>{b} магазин, {tab} таблица, <kbd>колесо</kbd> <kbd>+</kbd><kbd>−</kbd> зум</div><div>{d} боевое заклинание, {f} возврат на базу</div><div>Мини-карта: левая кнопка — камера, правая — идти, {sp} — к герою</div>',
    '<div><kbd>Right button</kbd> move and attack</div><div><kbd>Left button</kbd> select a unit (info), <kbd>Esc</kbd> close</div><div>{ab} abilities</div><div>{a} attack-move, {s} stop, {h} hold position</div><div>{b} shop, {tab} scoreboard, <kbd>wheel</kbd> <kbd>+</kbd><kbd>−</kbd> zoom</div><div>{d} battle spell, {f} recall to base</div><div>Minimap: left button moves the camera, right button walks, {sp} back to hero</div>'],
  k_title: ['Klavishlar', 'Клавиши', 'Hotkeys'],
  k_open: ['Klavishlarni sozlash', 'Настроить клавиши', 'Set up hotkeys'],
  k_mode: ['Sehrni ishlatish', 'Применение умений', 'Casting'],
  k_quick: ['Tez', 'Быстрое', 'Quick'],
  k_click: ['Bosib nishonlash', 'По клику', 'Click to aim'],
  k_quick_tip: ["Tugmani bossangiz sehr darhol kursor tomonga ketadi.", 'Умение срабатывает сразу при нажатии, в сторону курсора.', 'The ability fires at once, toward the cursor.'],
  k_click_tip: ["Tugmadan keyin nishonni chap tugma bilan tanlaysiz; o'ng tugma yoki Esc bekor qiladi. Atrofga ta'sir qiluvchi sehrlar darhol ishlaydi.", 'После клавиши выберите цель левой кнопкой; правая кнопка или Esc — отмена. Умения вокруг героя срабатывают сразу.', 'After the key, pick the target with the left button; the right button or Esc cancels. Abilities around the hero fire at once.'],
  k_ab: ['{n}-sehr', 'Умение {n}', 'Ability {n}'],
  k_spell: ['Jang sehri', 'Боевое заклинание', 'Battle spell'],
  k_recall: ['Bazaga qaytish', 'Возврат на базу', 'Recall to base'],
  k_amove: ['Hujum bilan yurish', 'Атака с движением', 'Attack-move'],
  k_stop: ["To'xtash", 'Стоп', 'Stop'],
  k_hold: ['Joyida turish', 'Держать позицию', 'Hold position'],
  k_shop: ["Do'kon", 'Магазин', 'Shop'],
  k_board: ['Jadval (bosib turing)', 'Таблица (удерживать)', 'Scoreboard (hold)'],
  k_cam: ['Kamera qahramonga', 'Камера к герою', 'Camera to hero'],
  k_mute: ['Ovozni o\'chirish', 'Звук вкл/выкл', 'Sound on/off'],
  k_press: ['Tugmani bosing…', 'Нажмите клавишу…', 'Press a key…'],
  k_reset: ['Asl holiga qaytarish', 'По умолчанию', 'Reset to defaults'],
  k_space: ['Probel', 'Пробел', 'Space'],
  k_aim: ["Nishonni chap tugma bilan tanlang · o'ng tugma yoki Esc: bekor", 'Выберите цель левой кнопкой · правая кнопка или Esc: отмена', 'Pick the target with the left button · right button or Esc: cancel'],
  k_amove_aim: ["Hujum bilan yurish: joyni tanlang · o'ng tugma yoki Esc: bekor", 'Атака с движением: выберите место · правая кнопка или Esc: отмена', 'Attack-move: pick a spot · right button or Esc: cancel'],
  ctrls_touch: [
    "<div>Chap tomonda istalgan joyni bosib yuring</div><div>O'ngda katta tugma: hujum (bosib turing)</div><div>Sehr tugmasini bossangiz avtomatik nishon oladi</div><div>Sudrasangiz o'zingiz nishonga olasiz, \"Bekor\"ga olib boring</div><div>Birlikni bossangiz ma'lumoti chiqadi</div><div>Ikki barmoq bilan yaqinlashtiring</div><div>Mini-xaritani bossangiz kamera o'sha yerga boradi</div>",
    '<div>Нажмите в любом месте слева и ведите — герой идёт</div><div>Большая кнопка справа: атака (удерживайте)</div><div>Нажатие на заклинание — автоприцел</div><div>Потяните, чтобы целиться самому; «Отмена» отменяет</div><div>Нажмите на юнита — появятся его сведения</div><div>Зум двумя пальцами</div><div>Нажмите на мини-карту — камера перейдёт туда</div>',
    '<div>Touch anywhere on the left and drag to walk</div><div>Big button on the right: attack (hold)</div><div>Tap a spell to auto-aim</div><div>Drag to aim yourself; drop on "Cancel" to cancel</div><div>Tap a unit to see its info</div><div>Pinch with two fingers to zoom</div><div>Tap the minimap to move the camera there</div>'],
  foot: ["5 ga 5 jang: siz va 4 ittifoqchi bot Oy qavmining 5 botiga qarshi. O'rmondagi ikki boss jamoaga oltin yoki kuch beradi.",
    'Бой 5 на 5: вы и 4 бота-союзника против 5 ботов клана Луны. Два босса у реки дают команде золото или силу.',
    '5 versus 5: you and 4 allied bots against 5 Moon clan bots. Two river bosses give the team gold or power.'],
  a_board: ['Jadval', 'Таблица', 'Scoreboard'],
  a_help: ['Yordam', 'Помощь', 'Help'],
  a_mute: ["Ovozni o'chirish", 'Выключить звук', 'Mute'],
  a_unmute: ['Ovozni yoqish', 'Включить звук', 'Unmute'],
  a_minimap: ['Mini-xarita', 'Мини-карта', 'Minimap'],
  a_shop: ["Do'kon", 'Магазин', 'Shop'],
  a_close: ['Yopish', 'Закрыть', 'Close'],
  respawn_in: ['Qayta tirilishgacha', 'До возрождения', 'Respawn in'],
  shop: ["Do'kon", 'Магазин', 'Shop'],
  gold_word: ['oltin', 'золота', 'gold'],
  help_title: ["Qanday o'ynash", 'Как играть', 'How to play'],
  help1: ["Maqsad: dushmanning <b>Tojini</b> (yuqori o'ng burchakdagi toj) yiqitish. Avval yo'laklardagi minoralar qulatiladi: oldingi minora tirik turganida keyingisi <b>himoyalangan</b>.",
    'Цель: свергнуть вражескую <b>Корону</b> (в правом верхнем углу). Сначала рушатся башни на линиях: пока стоит передняя башня, следующая <b>защищена</b>.',
    'Goal: bring down the enemy <b>Crown</b> (top-right corner). Towers fall lane by lane: while the front tower stands, the next one is <b>protected</b>.'],
  help2: ["Dushman askarlariga <b>oxirgi zarbani</b> bersangiz oltin olasiz. Oltin bilan bazadagi do'kondan buyum oling. Tajriba bilan daraja oshadi, sehrlar kuchayadi, 5-darajada oliy sehr (R) ochiladi.",
    'За <b>последний удар</b> по вражеским воинам вы получаете золото. Покупайте предметы в магазине на базе. С опытом растёт уровень и сила заклинаний, на 5-м уровне открывается ультимейт (R).',
    'Land the <b>last hit</b> on enemy soldiers to earn gold, then buy items in the base shop. Experience raises your level and spell power; the ultimate (R) unlocks at level 5.'],
  help3: ["Joningiz kamaysa bazadagi buloqqa qayting, u tezda tiklaydi. Minora tagida ehtiyot bo'ling: ittifoqchi qahramonga hujum qilsangiz minora sizga o'q uzadi.",
    'Если мало здоровья, вернитесь к роднику на базе — он быстро лечит. Осторожно под башней: если атакуете героя рядом с ней, башня стреляет в вас.',
    'Low on health? Return to the spring at your base, it heals fast. Careful under towers: attack a hero near one and the tower shoots you.'],
  help4: ["O'rmonda <b>qo'riqchilar</b>, daryoda esa ikki <b>boss</b> bor: ularni o'ldirsangiz oltin, tajriba va kuch olasiz.",
    'В лесу живут <b>стражи</b>, а у реки — два <b>босса</b>: за них дают золото, опыт и силу.',
    'The forest has <b>guardians</b> and the river has two <b>bosses</b>: defeat them for gold, experience and power.'],
  again: ["Yana o'ynash", 'Играть снова', 'Play again'],
  h_lang: ['Til', 'Язык', 'Language'],

  lvl_up: ['{n}-daraja!', 'Уровень {n}!', 'Level {n}!'],
  ult_open: [' Oliy sehr (R) ochildi', ' Ультимейт (R) открыт', ' Ultimate (R) unlocked'],
  creeps_out: ["Askarlar yo'lga chiqdi!", 'Воины выступили!', 'Soldiers are marching!'],
  first_blood: ['Birinchi qon!', 'Первая кровь!', 'First blood!'],
  slain: ['{name} yiqitildi!', '{name} повержен!', '{name} has fallen!'],
  our_tower_down: ['Bizning minoramiz qulatildi!', 'Наша башня разрушена!', 'Our tower has fallen!'],
  enemy_tower_down: ['Dushman minorasi qulatildi!', 'Вражеская башня разрушена!', 'Enemy tower destroyed!'],
  feed_tower: ['{lane} minorasi qulatildi ({team})', 'Башня разрушена: {lane} ({team})', '{lane} tower destroyed ({team})'],
  base: ['Baza', 'База', 'Base'],
  tower: ['Minora', 'Башня', 'Tower'],
  creep: ['Askar', 'Воин', 'Soldier'],
  creeps: ['Askarlar', 'Воины', 'Soldiers'],
  toj: ['Toj', 'Корона', 'Crown'],
  fount: ['Buloq', 'Родник', 'Spring'],
  guard_bone: ["Suyak qo'riqchi", 'Костяной страж', 'Bone guardian'],
  guard_stone: ["Tosh qo'riqchi", 'Каменный страж', 'Stone guardian'],
  clan: ['{team} qavmi', 'Клан {team}', '{team} clan'],

  respawned: ['Qayta tirildingiz!', 'Вы возродились!', 'You are back!'],
  intro: ["Siz {hero}siz. {lane} yo'lakka boring!", 'Вы — {hero}. Ваша линия: {lane}!', 'You are {hero}. Head to the {lane} lane!'],
  kill_toj: ['Dushman Tojini yiqiting!', 'Свергните вражескую Корону!', 'Bring down the enemy Crown!'],
  ult_locked: ['Oliy sehr 5-darajada ochiladi', 'Ультимейт откроется на 5-м уровне', 'Ultimate unlocks at level 5'],
  not_learned: ['Hali ochilmagan', 'Ещё не изучено', 'Not learned yet'],
  no_mana: ['Mana yetarli emas', 'Недостаточно маны', 'Not enough mana'],
  shop_base_only: ["Do'kon faqat bazada ishlaydi", 'Магазин работает только на базе', 'The shop only works at base'],
  inv_full: ['Joy qolmadi', 'Нет места', 'Inventory full'],
  no_gold: ['Oltin yetarli emas', 'Недостаточно золота', 'Not enough gold'],
  bld_protected: ['Bu bino hali himoyalangan: avval oldingi minorani qulating', 'Здание защищено: сначала разрушьте переднюю башню', 'This building is protected: destroy the tower in front first'],
  protected: ['himoyalangan', 'защищено', 'protected'],
  st_stun: ['karaxt', 'оглушён', 'stunned'],
  st_root: ['qotdi', 'скован', 'rooted'],
  st_slow: ['sekin', 'замедлен', 'slowed'],
  st_poison: ['zahar', 'яд', 'poison'],
  cd_line: ['Qayta tiklanish {cd} s', 'Перезарядка {cd} с', 'Cooldown {cd} s'],
  mana_word: ['Mana', 'Мана', 'Mana'],
  ult_at5: ['5-darajada ochiladi', 'открывается на 5-м уровне', 'unlocks at level 5'],
  in_base: ['Siz bazadasiz, xarid qilishingiz mumkin', 'Вы на базе, можно покупать', 'You are at base, you can buy'],
  go_base: ['Xarid qilish uchun bazaga qayting', 'Вернитесь на базу, чтобы купить', 'Return to base to buy'],
  sell: ['Sotish +{n}', 'Продать +{n}', 'Sell +{n}'],
  no_items: ["Hali buyum yo'q", 'Предметов пока нет', 'No items yet'],
  board_team: ["{clan} · {k} o'ldirish", '{clan} · убийств: {k}', '{clan} · {k} kills'],
  th_hero: ['Qahramon', 'Герой', 'Hero'],
  th_lvl: ['Daraja', 'Уровень', 'Level'],
  th_kda: ['O/Ŏ/Y', 'У/С/П', 'K/D/A'],
  th_gold: ['Oltin', 'Золото', 'Gold'],
  th_items: ['Buyum', 'Предметы', 'Items'],
  win: ["G'alaba!", 'Победа!', 'Victory!'],
  lose: ["Mag'lubiyat", 'Поражение', 'Defeat'],
  win_txt: ["Dushman Toji qulab tushdi. Quyosh qavmi g'olib!", 'Вражеская Корона пала. Клан Солнца победил!', 'The enemy Crown has fallen. The Sun clan wins!'],
  lose_txt: ['Bizning Tojimiz qulab tushdi. Keyingi safar albatta yutamiz!', 'Наша Корона пала. В следующий раз победим!', 'Our Crown has fallen. We will win next time!'],
  s_time: ['Vaqt', 'Время', 'Time'],
  s_kda: ["O'ldirish / O'lim / Yordam", 'Убийства / Смерти / Помощь', 'Kills / Deaths / Assists'],
  s_lvl: ['Daraja', 'Уровень', 'Level'],
  s_gold: ['Jami oltin', 'Всего золота', 'Total gold'],
  s_lh: ['Oxirgi zarbalar', 'Последние удары', 'Last hits'],
  s_casts: ['Sehrlar', 'Заклинания', 'Spells cast'],
  online: ['Onlayn', 'Онлайн', 'Online'],
  net_title: ["Do'stlar bilan onlayn", 'Онлайн с друзьями', 'Online with friends'],
  net_name: ['Ismingiz', 'Ваше имя', 'Your name'],
  net_team: ['Jamoa', 'Команда', 'Team'],
  net_create: ['Xona ochish', 'Создать комнату', 'Create room'],
  net_code: ['Xona kodi', 'Код комнаты', 'Room code'],
  net_join: ['Kirish', 'Войти', 'Join'],
  net_conn: ['Serverga ulanmoqda… (birinchi marta 1 daqiqagacha)', 'Подключение к серверу… (в первый раз до минуты)', 'Connecting… (the first time can take up to a minute)'],
  net_invite: ["Do'stni chaqirish", 'Позвать друга', 'Invite a friend'],
  net_start: ['Boshlash', 'Начать', 'Start'],
  net_wait: ['Xona egasi boshlashini kuting…', 'Ждём, пока хозяин комнаты начнёт…', 'Waiting for the host to start…'],
  net_leave: ['Chiqish', 'Выйти', 'Leave'],
  net_hint: ["Qahramonni yuqoridagi ro'yxatdan tanlang. Bo'sh o'rinlarda botlar o'ynaydi.", 'Героя выберите в списке выше. На пустых местах играют боты.', 'Pick your hero in the list above. Bots play the empty seats.'],
  net_hostnote: ["O'yin sizning telefoningizda yuradi: ilovani yopmang", 'Матч идёт на вашем телефоне: не сворачивайте приложение', 'The match runs on your phone: keep the app open'],
  net_host_tag: ['xona egasi', 'хозяин', 'host'],
  net_you: ['siz', 'вы', 'you'],
  net_share: ["Gota: menga qo'shil! Xona kodi: {code}", 'Gota: заходи ко мне! Код комнаты: {code}', 'Gota: join me! Room code: {code}'],
  net_copied: ['Kod nusxalandi', 'Код скопирован', 'Code copied'],
  net_hostleft: ['Xona egasi chiqib ketdi', 'Хозяин комнаты вышел', 'The host left the match'],
  net_lost: ['Aloqa uzildi', 'Связь потеряна', 'Connection lost'],
  net_left: ["{name} chiqib ketdi, o'rniga bot o'ynaydi", '{name} вышел, вместо него играет бот', '{name} left, a bot takes over'],
  err_nocode: ['Bunday xona topilmadi', 'Комната не найдена', 'Room not found'],
  err_started: ["O'yin allaqachon boshlangan", 'Игра уже началась', 'The match has already started'],
  err_full: ["Xona to'lgan", 'Комната заполнена', 'The room is full'],
  err_taken: ['Bu qahramon band', 'Этот герой занят', 'That hero is taken'],
  err_busy: ["Server band, keyinroq urinib ko'ring", 'Сервер занят, попробуйте позже', 'The server is busy, try later'],
  err_conn: ["Serverga ulanib bo'lmadi", 'Не удалось подключиться к серверу', 'Could not reach the server'],
  coins_won: ['Tangalar', 'Монеты', 'Coins'],
  load_err: ["O'yinni yuklab bo'lmadi: ", 'Не удалось загрузить игру: ', 'Could not load the game: '],

  a_attack: ['Hujum', 'Атака', 'Attack'],
  a_atk_creep: ['Askarga hujum', 'Атаковать воина', 'Attack soldier'],
  a_atk_tower: ['Minoraga hujum', 'Атаковать башню', 'Attack tower'],
  a_spell: ['Jang sehri', 'Боевое заклинание', 'Battle spell'],
  a_recall: ['Bazaga qaytish', 'Возврат на базу', 'Recall to base'],
  a_zout: ['Uzoqlashtirish', 'Отдалить', 'Zoom out'],
  a_zin: ['Yaqinlashtirish', 'Приблизить', 'Zoom in'],
  a_full: ["To'liq ekran", 'Полный экран', 'Full screen'],
  rot_title: ['Telefonni yotqizing', 'Поверните телефон', 'Rotate your phone'],
  rot_txt: ["O'yin gorizontal ekranda o'ynaladi va hozir pauzada", 'Игра идёт в горизонтальном режиме и сейчас на паузе', 'The game plays in landscape and is paused for now'],
  cancel: ['Bekor', 'Отмена', 'Cancel'],
  gfx_reload: ["Grafika o'zgarmoqda, o'yin qayta yuklanadi…", 'Меняем графику, игра перезагрузится…', 'Changing graphics, the game will reload…'],
  lang_reload: ["Til o'zgarmoqda…", 'Меняем язык…', 'Changing language…'],
  no_tower_near: ["Yaqinda minora yo'q", 'Рядом нет башни', 'No tower nearby'],
  no_creep_near: ["Yaqinda askar yo'q", 'Рядом нет воинов', 'No soldier nearby'],
  no_enemy_near: ["Yaqinda dushman yo'q", 'Рядом нет врагов', 'No enemy nearby'],
  already_base: ['Siz allaqachon bazadasiz', 'Вы уже на базе', 'You are already at base'],
  recalling: ['Bazaga qaytilmoqda…', 'Возврат на базу…', 'Recalling to base…'],
  recall_cancel: ['Qaytish bekor qilindi', 'Возврат отменён', 'Recall cancelled'],
  spell_wait: ['{name} {n} s dan keyin tayyor', '{name}: готово через {n} с', '{name} ready in {n} s'],
  no_enemy_8: ["8 qadam ichida dushman yo'q", 'В радиусе 8 шагов нет врагов', 'No enemy within 8 steps'],
  recall_tip: ["4 soniyadan keyin bazaga qaytasiz. Yursangiz, sehr ishlatsangiz yoki zarar olsangiz bekor bo'ladi.",
    'Через 4 секунды вы окажетесь на базе. Движение, заклинание или полученный урон отменяют возврат.',
    'You return to base after 4 seconds. Moving, casting or taking damage cancels it.'],
  recall_label: ['Qaytish', 'Возврат', 'Recall'],
  cam_back: ['Qahramonga qaytish', 'К герою', 'Back to hero'],

  crit: ['KRIT!', 'КРИТ!', 'CRIT!'],
  boss_awake: ["{name} uyg'ondi!", '{name} пробудился!', '{name} awakens!'],
  boss_feed: ["{name} daryo bo'yida paydo bo'ldi", '{name} появился у реки', '{name} appeared by the river'],
  boss_slain: ['{clan} {boss}ni yiqitdi: {bonus}!', '{clan} повергает: {boss}! {bonus}', '{clan} defeats {boss}: {bonus}!'],
  boss_bonus_buff: ['{t} soniya +20% hujum', '+20% к атаке на {t} с', '+20% attack for {t} s'],
  boss_bonus_gold: ['har kimga {g} oltin', 'каждому {g} золота', '{g} gold for everyone'],
  shutdown: ["{killer} {victim}ning seriyasini to'xtatdi!", '{killer} прерывает серию: {victim}!', "{killer} ends {victim}'s streak!"],
  miss: ['Xato', 'Промах', 'Miss'],
  multi2: ['Ikki karra!', 'Двойное убийство!', 'Double kill!'],
  multi3: ['Uch karra!', 'Тройное убийство!', 'Triple kill!'],
  multi4: ["To'rt karra!", 'Четверное убийство!', 'Quadra kill!'],
  multi5: ["Qirg'in!", 'Разгром!', 'Rampage!'],
  streak3: ['Jangovar ruh!', 'Боевой дух!', 'Battle spirit!'],
  streak4: ["To'xtatib bo'lmaydi!", 'Не остановить!', 'Unstoppable!'],
  streak5: ['Hukmron!', 'Господство!', 'Dominating!'],
  streak6: ['Ilohiy!', 'Божественно!', 'Godlike!'],
  streak7: ['Afsonaviy!', 'Легендарно!', 'Legendary!'],

  // unit info panel
  u_melee_0: ['Quyosh piyodasi', 'Пехотинец Солнца', 'Sun footman'],
  u_ranged_0: ['Quyosh arbaletchisi', 'Арбалетчик Солнца', 'Sun crossbowman'],
  u_siege_0: ["Quyosh manjanig'i", 'Катапульта Солнца', 'Sun catapult'],
  u_melee_1: ['Oy skelet-jangchisi', 'Скелет-воин Луны', 'Moon skeleton warrior'],
  u_ranged_1: ['Oy skelet-arbaletchisi', 'Скелет-арбалетчик Луны', 'Moon skeleton crossbowman'],
  u_siege_1: ["Oy manjanig'i", 'Катапульта Луны', 'Moon catapult'],
  u_seer: ['Suyak sehrgari', 'Костяной провидец', 'Bone seer'],
  u_neutral: ['Neytral', 'Нейтрал', 'Neutral'],
  u_pet: ['Chaqirilgan', 'Призванный', 'Summon'], silenced: ['Sehr ishlata olmaysiz!', 'Вы под немотой!', 'You are silenced!'], no_target: ['Nishon yo\'q', 'Нет цели', 'No target'], loading_heroes: ['Qahramonlar yuklanmoqda…', 'Загрузка героев…', 'Loading heroes…'], all_roles: ['Hammasi', 'Все', 'All'], random_hero: ['Tasodifiy', 'Случайный', 'Random'],
  u_boss: ['Boss', 'Босс', 'Boss'],
  u_tier: ['{n}-qator', '{n}-й ряд', 'tier {n}'],
  u_melee: ['Yaqin jang', 'Ближний бой', 'Melee'],
  u_ranged: ['Uzoqdan hujum', 'Дальний бой', 'Ranged'],
  s_dmg: ['Hujum', 'Атака', 'Damage'],
  s_as: ['Zarba/s', 'Удары/с', 'Hits/s'],
  s_as_tip: ['Har {n} soniyada bir zarba', 'Удар каждые {n} с', 'One hit every {n} s'],
  per_s: ['{n}', '{n}', '{n}'],
  s_range: ['Masofa', 'Дальность', 'Range'],
  s_armor: ['Zirh', 'Броня', 'Armor'],
  s_armor_tip: ['Jismoniy zararni {p}% kamaytiradi', 'Снижает физический урон на {p}%', 'Reduces physical damage by {p}%'],
  s_ms: ['Tezlik', 'Скорость', 'Speed'],
  s_regen: ['Tiklanish', 'Реген', 'Regen'],
  s_regen_tip: ['Soniyasiga: jon / mana', 'В секунду: здоровье / мана', 'Per second: health / mana'],
  s_kda_short: ['O / O\' / Y', 'У / С / П', 'K / D / A'],
  s_bounty: ['Mukofot', 'Награда', 'Bounty'],
  s_bounty_tip: ['Oltin / tajriba', 'Золото / опыт', 'Gold / experience'],
  st_rage: ["g'azab", 'ярость', 'rage'],
  st_hidden: ['yashirin', 'невидим', 'hidden'],
  st_armor: ['+zirh', '+броня', '+armor'],
  st_teambuff: ['+20% hujum', '+20% атаки', '+20% attack'],
};

// tr() is the same function, for code where a local variable is named t
function tr(key, params) { return t(key, params); }
function t(key, params) {
  const row = STR[key];
  let s = row ? (row[LANG_IDX] ?? row[0]) : key;
  if (params) s = s.replace(/\{(\w+)\}/g, (m, k) => (params[k] ?? m));
  return s;
}

// game data written in Uzbek, overridden per language at boot
const DATA_I18N = {
  ru: {
    team: ['Солнца', 'Луны'], lanes: ['верх', 'центр', 'низ'],
    quality: { past: 'Низкая', orta: 'Средняя', yuqori: 'Высокая' },
    diff: { oson: 'Легко', orta: 'Средне', qiyin: 'Сложно' },
    boss: { buff: 'Древний Колдун', gold: 'Король Костей' },
    spells: {
      shifo: ['Исцеление', 'Восстанавливает 30% здоровья вам и 15% союзникам рядом.'],
      chaqmoq: ['Молния', 'Бьёт молнией самого слабого врага в радиусе 8 шагов (150 + 25 за уровень).'],
      sakrash: ['Скачок', 'Прыжок на 8 шагов по джойстику или по направлению взгляда.'],
    },
    heroes: {
      temirqal: ['Железный Страж', 'Воин · ближний бой', 'Железный богатырь со щитом. Стоит впереди, оглушает врагов и защищает команду.', [
        ['Натиск щитом', 'Рывок вперёд: бьёт врагов на пути и оглушает на 1 секунду.'],
        ['Рёв', 'Наносит урон врагам вокруг и замедляет их, себе добавляет броню.'],
        ['Разлом земли', 'Раскалывает землю, нанося большой урон врагам по линии.'],
        ['Железный вихрь', '3,5 секунды вращается, непрерывно бьёт всех вокруг. Скорость растёт.']]],
      yelqanot: ['Ветрокрыл', 'Лучник · дальний бой', 'Лучник с крыльями ветра. Стреляет издалека, быстро уходит, копьё пробивает всю линию.', [
        ['Пять стрел', 'Выпускает 5 стрел веером.'],
        ['Шаг ветра', 'Прыжок на 10 шагов и ускорение на 2 секунды.'],
        ['Стрела-капкан', 'Сковывает первого задетого врага на 1,5 секунды.'],
        ['Копьё бури', 'Копьё летит очень далеко и пробивает всех на пути.']]],
      alanga: ['Пламя', 'Маг · дальний бой', 'Маг огня и льда. Мощные заклинания сражают нескольких врагов разом.', [
        ['Огненный шар', 'Огненный шар, взрывающийся при попадании.'],
        ['Ледяное кольцо', 'Замораживает врагов вокруг и сковывает на 1,4 секунды.'],
        ['Искровой скачок', 'Телепорт на 11 шагов, в точке приземления взрываются искры.'],
        ['Небесный камень', 'С неба в выбранную точку падает камень: бьёт и оглушает всех.']]],
      boron: ['Буревой', 'Воин · топор', 'Степной богатырь с топором и щитом. Врывается в гущу врагов и сотрясает землю.', [
        ['Бросок топора', 'Бросает топор вперёд: ранит и замедляет всех на пути.'],
        ['Кровавая ярость', '5 секунд: скорость атаки +50% и 25% вампиризма с каждого удара.'],
        ['Удар в прыжке', 'Прыжок в выбранную точку: урон и замедление вокруг.'],
        ['Землетрясение', 'Трижды бьёт по земле, оглушая всех в большом круге.']]],
      soya: ['Тень', 'Убийца · арбалет', 'Арбалетчик, скрытый в тенях. Подкрадывается невидимым и уничтожает в мгновение.', [
        ['Ядовитый болт', 'Наносит урон и 3 секунды жжёт ядом.'],
        ['Теневая завеса', '3 секунды невидимости и +35% скорости. Следующий удар усилен.'],
        ['Прыжок назад', 'Отпрыгивает назад и выпускает 3 болта во врагов впереди.'],
        ['Дождь болтов', '2 секунды на выбранную точку льётся дождь болтов.']]],
    },
    items: {
      qilich: ['Железный меч', '+18 к атаке'], yurak: ['Сердце матери', '+280 здоровья'], etik: ['Сапоги ветра', '+15% скорости'],
      zirh: ['Щитовая броня', '+6 брони'], buloq: ['Родник жизни', '+5 здоровья/с'], tilsim: ['Камень-талисман', '+180 маны, +2 маны/с'],
      tish: ['Змеиный зуб', '+30% скорости атаки'], kitob: ['Книга чар', '+20% силы заклинаний'], toj: ['Львиное сердце', '+30 к атаке, +350 здоровья'],
      qontig: ['Кровавый клинок', '+20 к атаке, 15% вампиризма'], burgut: ['Орлиный глаз', '+25% шанс крит. удара, +10 к атаке'],
      soat: ['Песочные часы', '−20% перезарядки, +150 маны'], tayoq: ['Посох бури', '+30% силы заклинаний, +250 маны'],
      tikan: ['Шипастый доспех', '+10 брони, +300 здоровья'], shamshir: ['Золотая сабля', '+40 к атаке, +25% скорости атаки'],
      qanot: ['Белое крыло', '+20% скорости, +3 здоровья/с'],
    },
  },
  en: {
    team: ['Sun', 'Moon'], lanes: ['top', 'middle', 'bottom'],
    quality: { past: 'Low', orta: 'Medium', yuqori: 'High' },
    diff: { oson: 'Easy', orta: 'Normal', qiyin: 'Hard' },
    boss: { buff: 'Ancient Sorcerer', gold: 'Bone King' },
    spells: {
      shifo: ['Heal', 'Restores 30% health to you and 15% to nearby allies.'],
      chaqmoq: ['Lightning', 'Strikes the weakest enemy within 8 steps (150 + 25 per level).'],
      sakrash: ['Blink', 'Jumps 8 steps toward the joystick or the facing direction.'],
    },
    heroes: {
      temirqal: ['Iron Warden', 'Warrior · melee', 'An iron knight with a shield. Holds the front line, stuns enemies and protects the team.', [
        ['Shield Charge', 'Dashes forward, hitting enemies in the path and stunning them for 1 second.'],
        ['Roar', 'Damages and slows nearby enemies and adds armor to the caster.'],
        ['Earth Rift', 'Splits the ground, dealing heavy damage to enemies in a line.'],
        ['Iron Whirl', 'Spins for 3.5 seconds, hitting everyone around nonstop. Gains speed.']]],
      yelqanot: ['Windwing', 'Archer · ranged', 'A wind-winged archer. Shoots from afar, escapes fast, and the spear pierces the whole lane.', [
        ['Five Arrows', 'Fires 5 arrows in a fan.'],
        ['Wind Step', 'Leaps 10 steps and speeds up for 2 seconds.'],
        ['Snare Arrow', 'Roots the first enemy hit for 1.5 seconds.'],
        ['Storm Spear', 'A spear that flies very far and pierces everyone in its path.']]],
      alanga: ['Blaze', 'Mage · ranged', 'A mage of fire and ice. Powerful spells fell several enemies at once.', [
        ['Fireball', 'A fireball that explodes on impact.'],
        ['Ice Ring', 'Freezes nearby enemies, rooting them for 1.4 seconds.'],
        ['Spark Jump', 'Teleports 11 steps; sparks explode at the landing spot.'],
        ['Sky Stone', 'A stone falls from the sky on the chosen spot, hitting and stunning everyone.']]],
      boron: ['Stormlord', 'Warrior · axe', 'A steppe warrior with axe and shield. Leaps into the enemy and shakes the ground.', [
        ['Axe Throw', 'Throws the axe forward, damaging and slowing everyone in its path.'],
        ['Blood Rage', 'For 5 seconds: +50% attack speed and 25% lifesteal on every hit.'],
        ['Leap Strike', 'Leaps to the chosen spot, damaging and slowing around.'],
        ['Earthquake', 'Strikes the ground three times, stunning everyone in a wide circle.']]],
      soya: ['Shade', 'Assassin · crossbow', 'A crossbow assassin hidden in shadows. Sneaks in unseen and strikes in an instant.', [
        ['Poison Bolt', 'Deals damage and burns with poison for 3 seconds.'],
        ['Shadow Veil', 'Invisible for 3 seconds and 35% faster. The next hit is empowered.'],
        ['Back Flip', 'Flips backwards and fires 3 bolts at enemies ahead.'],
        ['Bolt Rain', 'Rains bolts on the chosen spot for 2 seconds.']]],
    },
    items: {
      qilich: ['Iron Sword', '+18 attack'], yurak: ['Mother Heart', '+280 health'], etik: ['Wind Boots', '+15% speed'],
      zirh: ['Shield Armor', '+6 armor'], buloq: ['Spring of Life', '+5 health/s'], tilsim: ['Talisman Stone', '+180 mana, +2 mana/s'],
      tish: ['Snake Fang', '+30% attack speed'], kitob: ['Spellbook', '+20% spell power'], toj: ['Lion Heart', '+30 attack, +350 health'],
      qontig: ['Blood Blade', '+20 attack, 15% lifesteal'], burgut: ['Eagle Eye', '+25% critical strike chance, +10 attack'],
      soat: ['Hourglass', '−20% cooldowns, +150 mana'], tayoq: ['Storm Staff', '+30% spell power, +250 mana'],
      tikan: ['Thorn Mail', '+10 armor, +300 health'], shamshir: ['Golden Saber', '+40 attack, +25% attack speed'],
      qanot: ['White Wing', '+20% speed, +3 health/s'],
    },
  },
};

// called once from boot(), when every data table exists
function localizeData() {
  document.documentElement.lang = LANG;
  const D = DATA_I18N[LANG];
  if (D) {
    D.team.forEach((v, i) => { TEAM_NAME[i] = v; });
    D.lanes.forEach((v, i) => { LANE_NAMES[i] = v; });
    for (const k in D.quality) if (QUALITY[k]) QUALITY[k].name = D.quality[k];
    for (const k in D.diff) if (DIFF[k]) DIFF[k].name = D.diff[k];
    for (const k in D.boss) if (BOSS[k]) BOSS[k].name = D.boss[k];
    for (const k in D.spells) if (SPELLS[k]) [SPELLS[k].name, SPELLS[k].d] = D.spells[k];
    for (const it of ITEMS) if (D.items[it.id]) [it.name, it.d] = D.items[it.id];
    for (const id in D.heroes) {
      const h = HEROES[id], [name, role, desc, ab] = D.heroes[id]; if (!h) continue;
      h.name = name; h.role = role; h.desc = desc;
      ab.forEach(([n, d], i) => { if (h.ab[i]) { h.ab[i].name = n; h.ab[i].d = d; } });
    }
  }
  for (const b of document.querySelectorAll('#diff [data-d]')) b.textContent = DIFF[b.dataset.d].name;
  localizeDom(document);
}
// static HTML: data-i18n (text), data-i18n-html (markup from STR only), data-i18n-aria (aria-label)
function localizeDom(root) {
  root.querySelectorAll('[data-i18n]').forEach(el => { el.textContent = t(el.dataset.i18n); });
  root.querySelectorAll('[data-i18n-html]').forEach(el => { el.innerHTML = t(el.dataset.i18nHtml); });
  root.querySelectorAll('[data-i18n-aria]').forEach(el => { el.setAttribute('aria-label', t(el.dataset.i18nAria)); });
}
function setLang(code) {
  if (!LANGS[code] || code === LANG) return;
  try { localStorage.setItem('toj_lang', code); } catch (e) { }
  location.reload();
}
