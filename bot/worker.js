// Play Rush Telegram bot — Cloudflare Worker (free plan, always on, no server to manage).
// Secrets/vars (set in the Cloudflare dashboard, never in this file):
//   BOT_TOKEN  (secret, required)  — token from @BotFather
//   ADMIN_ID   (optional)          — your numeric Telegram id; enables /stats
//   CHANNEL    (optional)          — e.g. "PlayRushNews" to show a channel button
//   STATS      (optional KV binding) — counts users and where they came from
// After deploying, open  https://<your-worker>.workers.dev/setup  once.

const BOT = 'PlayRushGames_bot';
const APP = 'https://shaxobiddingayniddinov.github.io/games/';
const WELCOME_IMG = APP + 'img/welcome.jpg';

const FEATURED = [
  ['🎹', 'Melody Tap', 'melody-tap/'], ['🗺', 'Turf Rush', 'turf-rush/'],
  ['⚡', 'Neon Pulse', 'neon-pulse/'], ['🧱', 'Maze Clash', 'maze-clash/'],
  ['🐦', 'Feather Dash', 'feather-dash/'], ['🧠', 'Mind Flip', 'mind-flip/'],
  ['🏃', 'Obby Rush', 'obby-rush/'], ['🐍', 'Coil Clash', 'snake-arena/'],
  ['🧟', 'Zombie Lane', 'zombie-lane/'], ['🏹', 'Stick Archer', 'stick-archer/']
];
const ALL = ['arena-blitz','army-clash','block-burst','bounce-brawl','combo-climb','feather-dash','hexa-pop','horde-hero','maze-clash','melody-tap','merge-pets','mind-flip','neon-pulse','obby-rush','pocket-tycoon','raccoon-rise','snake-arena','stick-archer','stick-swing','terra-conquest','timber-blocks','tower-stack','turf-rush','zombie-lane'];

// ---------------- texts ----------------
const L = {
  en: {
    duel: c => `⚔️ <b>You've been challenged to a Maze Clash duel!</b>\n\nRoom <code>${c}</code> — tap the button to join your friend 👇`, duelBtn: '⚔️ JOIN THE DUEL',
    welcome: n => `🎮 <b>Welcome to Play Rush, ${n}!</b>\n\n<b>${ALL.length}+ free games</b> right inside Telegram — no downloads, no sign-up.\n\n🔥 Arcade · 🧠 Puzzle · ⚔️ Strategy · 🎹 Music · 🏃 3D parkour\n🪙 Earn coins, unlock skins, finish daily missions\n🎁 Free daily bonus every day\n\nTap <b>PLAY NOW</b> and pick a game 👇`,
    refBonus: '🎁 A friend invited you — you get <b>+200 bonus coins</b> on your first launch!',
    play: '🎮 PLAY NOW', games: '🕹 All games', random: '🎲 Random game', invite: '👥 Invite friends', channel: '📢 News & updates', newTag: 'NEW',
    gamesTitle: '🕹 <b>Top games</b> — tap one to start instantly:',
    inviteText: link => `👥 <b>Invite friends to Play Rush!</b>\n\nYour personal link:\n${link}\n\nYour friend gets <b>+200 coins</b> to start. Share it in chats and groups 👇`,
    shareMsg: 'Play 20+ free games right in Telegram 🎮🔥',
    shareBtn: '📤 Share with friends',
    help: `❓ <b>How it works</b>\n\n• Tap <b>PLAY NOW</b> or the <b>Play</b> button next to the message field\n• Every game is free and runs inside Telegram\n• Coins you earn are shared across all games — spend them on skins & themes\n• Claim your <b>daily bonus</b> and complete <b>missions</b> in the game hub\n\nCommands:\n/play — open the games\n/games — top games\n/invite — invite friends\n/help — this message`,
    fallback: 'Tap the button below to play 👇',
    desc: `🎮 Play Rush — ${ALL.length}+ free games inside Telegram!\n\nArcade, puzzle, strategy, music and 3D games. No downloads, no sign-up — tap and play in seconds.\n\n🪙 Earn coins & unlock skins\n🎁 Daily bonus & missions\n🏆 Beat your best scores\n\nPress START to play!`,
    short: `🎮 ${ALL.length}+ free games in Telegram. Tap and play instantly — no downloads!`,
    cmds: { play: 'Open the games', games: 'Top games', invite: 'Invite friends', help: 'How it works' },
    menu: 'Play'
  },
  ru: {
    duel: c => `⚔️ <b>Тебя вызвали на дуэль в Maze Clash!</b>\n\nКомната <code>${c}</code> — нажми кнопку, чтобы сыграть с другом 👇`, duelBtn: '⚔️ ПРИНЯТЬ ВЫЗОВ',
    welcome: n => `🎮 <b>Добро пожаловать в Play Rush, ${n}!</b>\n\n<b>${ALL.length}+ бесплатных игр</b> прямо в Telegram — без скачивания и регистрации.\n\n🔥 Аркады · 🧠 Головоломки · ⚔️ Стратегии · 🎹 Музыка · 🏃 3D-паркур\n🪙 Зарабатывай монеты, открывай скины, выполняй задания\n🎁 Ежедневный бонус каждый день\n\nЖми <b>ИГРАТЬ</b> и выбирай игру 👇`,
    refBonus: '🎁 Тебя пригласил друг — <b>+200 монет</b> при первом запуске!',
    play: '🎮 ИГРАТЬ', games: '🕹 Все игры', random: '🎲 Случайная игра', invite: '👥 Позвать друзей', channel: '📢 Новости', newTag: 'NEW',
    gamesTitle: '🕹 <b>Топ игр</b> — нажми, чтобы начать:',
    inviteText: link => `👥 <b>Зови друзей в Play Rush!</b>\n\nТвоя ссылка:\n${link}\n\nДруг получит <b>+200 монет</b> на старт 👇`,
    shareMsg: 'Больше 20 бесплатных игр прямо в Telegram 🎮🔥',
    shareBtn: '📤 Поделиться',
    help: `❓ <b>Как это работает</b>\n\n• Нажми <b>ИГРАТЬ</b> или кнопку <b>Play</b> рядом с полем ввода\n• Все игры бесплатные и работают внутри Telegram\n• Монеты общие для всех игр — трать на скины и темы\n• Забирай <b>ежедневный бонус</b> и выполняй <b>задания</b>\n\n/play — открыть игры\n/games — топ игр\n/invite — позвать друзей\n/help — помощь`,
    fallback: 'Нажми кнопку ниже, чтобы играть 👇',
    desc: `🎮 Play Rush — ${ALL.length}+ бесплатных игр в Telegram!\n\nАркады, головоломки, стратегии, музыка и 3D. Без скачивания и регистрации — играй за секунды.\n\n🪙 Монеты и скины\n🎁 Ежедневный бонус и задания\n🏆 Бей свои рекорды\n\nНажми СТАРТ!`,
    short: `🎮 ${ALL.length}+ бесплатных игр в Telegram. Играй мгновенно — без скачивания!`,
    cmds: { play: 'Открыть игры', games: 'Топ игр', invite: 'Позвать друзей', help: 'Помощь' },
    menu: 'Играть'
  },
  es: {
    duel: c => `⚔️ <b>¡Te han retado a un duelo en Maze Clash!</b>\n\nSala <code>${c}</code> — toca el botón para jugar con tu amigo 👇`, duelBtn: '⚔️ ACEPTAR DUELO',
    welcome: n => `🎮 <b>¡Bienvenido a Play Rush, ${n}!</b>\n\n<b>Más de ${ALL.length} juegos gratis</b> dentro de Telegram — sin descargas ni registro.\n\n🔥 Arcade · 🧠 Puzzle · ⚔️ Estrategia · 🎹 Música · 🏃 Parkour 3D\n🪙 Gana monedas, desbloquea skins, completa misiones\n🎁 Bono diario gratis\n\nToca <b>JUGAR</b> y elige un juego 👇`,
    refBonus: '🎁 Un amigo te invitó: ¡<b>+200 monedas</b> al empezar!',
    play: '🎮 JUGAR', games: '🕹 Todos los juegos', random: '🎲 Juego aleatorio', invite: '👥 Invitar amigos', channel: '📢 Novedades', newTag: 'NUEVO',
    gamesTitle: '🕹 <b>Top juegos</b> — toca uno para empezar:',
    inviteText: link => `👥 <b>¡Invita a tus amigos a Play Rush!</b>\n\nTu enlace:\n${link}\n\nTu amigo recibe <b>+200 monedas</b> 👇`,
    shareMsg: 'Más de 20 juegos gratis dentro de Telegram 🎮🔥',
    shareBtn: '📤 Compartir',
    help: `❓ <b>Cómo funciona</b>\n\n• Toca <b>JUGAR</b> o el botón <b>Play</b> junto al campo de mensaje\n• Todos los juegos son gratis\n• Las monedas sirven en todos los juegos: skins y temas\n• Reclama tu <b>bono diario</b> y completa <b>misiones</b>\n\n/play · /games · /invite · /help`,
    fallback: 'Toca el botón para jugar 👇',
    desc: `🎮 Play Rush — ¡más de ${ALL.length} juegos gratis en Telegram!\n\nArcade, puzzle, estrategia, música y 3D. Sin descargas ni registro.\n\n🪙 Monedas y skins\n🎁 Bono diario y misiones\n🏆 Supera tus récords\n\n¡Pulsa INICIAR!`,
    short: `🎮 Más de ${ALL.length} juegos gratis en Telegram. ¡Juega al instante!`,
    cmds: { play: 'Abrir juegos', games: 'Top juegos', invite: 'Invitar amigos', help: 'Ayuda' },
    menu: 'Jugar'
  },
  pt: {
    duel: c => `⚔️ <b>Você foi desafiado para um duelo no Maze Clash!</b>\n\nSala <code>${c}</code> — toque no botão para jogar com seu amigo 👇`, duelBtn: '⚔️ ACEITAR DUELO',
    welcome: n => `🎮 <b>Bem-vindo ao Play Rush, ${n}!</b>\n\n<b>Mais de ${ALL.length} jogos grátis</b> dentro do Telegram — sem downloads, sem cadastro.\n\n🔥 Arcade · 🧠 Puzzle · ⚔️ Estratégia · 🎹 Música · 🏃 Parkour 3D\n🪙 Ganhe moedas, desbloqueie skins, complete missões\n🎁 Bônus diário grátis\n\nToque em <b>JOGAR</b> e escolha um jogo 👇`,
    refBonus: '🎁 Um amigo te convidou — <b>+200 moedas</b> no primeiro acesso!',
    play: '🎮 JOGAR', games: '🕹 Todos os jogos', random: '🎲 Jogo aleatório', invite: '👥 Convidar amigos', channel: '📢 Novidades', newTag: 'NOVO',
    gamesTitle: '🕹 <b>Top jogos</b> — toque para começar:',
    inviteText: link => `👥 <b>Convide amigos para o Play Rush!</b>\n\nSeu link:\n${link}\n\nSeu amigo ganha <b>+200 moedas</b> 👇`,
    shareMsg: 'Mais de 20 jogos grátis dentro do Telegram 🎮🔥',
    shareBtn: '📤 Compartilhar',
    help: `❓ <b>Como funciona</b>\n\n• Toque em <b>JOGAR</b> ou no botão <b>Play</b> ao lado do campo de mensagem\n• Todos os jogos são grátis\n• As moedas valem em todos os jogos: skins e temas\n• Pegue o <b>bônus diário</b> e complete <b>missões</b>\n\n/play · /games · /invite · /help`,
    fallback: 'Toque no botão para jogar 👇',
    desc: `🎮 Play Rush — mais de ${ALL.length} jogos grátis no Telegram!\n\nArcade, puzzle, estratégia, música e 3D. Sem downloads, sem cadastro.\n\n🪙 Moedas e skins\n🎁 Bônus diário e missões\n🏆 Bata seus recordes\n\nToque em INICIAR!`,
    short: `🎮 Mais de ${ALL.length} jogos grátis no Telegram. Jogue na hora!`,
    cmds: { play: 'Abrir jogos', games: 'Top jogos', invite: 'Convidar amigos', help: 'Ajuda' },
    menu: 'Jogar'
  },
  de: {
    duel: c => `⚔️ <b>Du wurdest zu einem Maze-Clash-Duell herausgefordert!</b>\n\nRaum <code>${c}</code> — tippe auf den Button, um mit deinem Freund zu spielen 👇`, duelBtn: '⚔️ DUELL ANNEHMEN',
    welcome: n => `🎮 <b>Willkommen bei Play Rush, ${n}!</b>\n\n<b>Über ${ALL.length} kostenlose Spiele</b> direkt in Telegram — kein Download, keine Anmeldung.\n\n🔥 Arcade · 🧠 Puzzle · ⚔️ Strategie · 🎹 Musik · 🏃 3D-Parkour\n🪙 Münzen sammeln, Skins freischalten, Missionen erfüllen\n🎁 Täglicher Gratis-Bonus\n\nTippe auf <b>JETZT SPIELEN</b> 👇`,
    refBonus: '🎁 Ein Freund hat dich eingeladen — <b>+200 Bonus-Münzen</b> beim ersten Start!',
    play: '🎮 JETZT SPIELEN', games: '🕹 Alle Spiele', random: '🎲 Zufallsspiel', invite: '👥 Freunde einladen', channel: '📢 News', newTag: 'NEU',
    gamesTitle: '🕹 <b>Top-Spiele</b> — tippen und sofort losspielen:',
    inviteText: link => `👥 <b>Lade Freunde zu Play Rush ein!</b>\n\nDein Link:\n${link}\n\nDein Freund bekommt <b>+200 Münzen</b> 👇`,
    shareMsg: 'Über 20 kostenlose Spiele direkt in Telegram 🎮🔥',
    shareBtn: '📤 Teilen',
    help: `❓ <b>So funktioniert's</b>\n\n• Tippe auf <b>JETZT SPIELEN</b> oder den <b>Play</b>-Button neben dem Eingabefeld\n• Alle Spiele sind kostenlos\n• Münzen gelten in allen Spielen — für Skins & Themes\n• Hol dir den <b>Tagesbonus</b> und erfülle <b>Missionen</b>\n\n/play · /games · /invite · /help`,
    fallback: 'Tippe unten, um zu spielen 👇',
    desc: `🎮 Play Rush — über ${ALL.length} kostenlose Spiele in Telegram!\n\nArcade, Puzzle, Strategie, Musik und 3D. Kein Download, keine Anmeldung.\n\n🪙 Münzen & Skins\n🎁 Tagesbonus & Missionen\n🏆 Knacke deine Rekorde\n\nTippe auf START!`,
    short: `🎮 Über ${ALL.length} kostenlose Spiele in Telegram. Sofort spielen!`,
    cmds: { play: 'Spiele öffnen', games: 'Top-Spiele', invite: 'Freunde einladen', help: 'Hilfe' },
    menu: 'Spielen'
  },
  fr: {
    duel: c => `⚔️ <b>Tu as été défié en duel sur Maze Clash !</b>\n\nSalle <code>${c}</code> — appuie sur le bouton pour jouer avec ton ami 👇`, duelBtn: '⚔️ ACCEPTER LE DUEL',
    welcome: n => `🎮 <b>Bienvenue sur Play Rush, ${n} !</b>\n\n<b>Plus de ${ALL.length} jeux gratuits</b> directement dans Telegram — sans téléchargement ni inscription.\n\n🔥 Arcade · 🧠 Puzzle · ⚔️ Stratégie · 🎹 Musique · 🏃 Parkour 3D\n🪙 Gagne des pièces, débloque des skins, réussis des missions\n🎁 Bonus quotidien gratuit\n\nAppuie sur <b>JOUER</b> 👇`,
    refBonus: '🎁 Un ami t\'a invité — <b>+200 pièces</b> au premier lancement !',
    play: '🎮 JOUER', games: '🕹 Tous les jeux', random: '🎲 Jeu au hasard', invite: '👥 Inviter des amis', channel: '📢 Actus', newTag: 'NOUVEAU',
    gamesTitle: '🕹 <b>Top jeux</b> — appuie pour commencer :',
    inviteText: link => `👥 <b>Invite tes amis sur Play Rush !</b>\n\nTon lien :\n${link}\n\nTon ami reçoit <b>+200 pièces</b> 👇`,
    shareMsg: 'Plus de 20 jeux gratuits dans Telegram 🎮🔥',
    shareBtn: '📤 Partager',
    help: `❓ <b>Comment ça marche</b>\n\n• Appuie sur <b>JOUER</b> ou sur le bouton <b>Play</b> à côté du champ de message\n• Tous les jeux sont gratuits\n• Les pièces servent dans tous les jeux : skins et thèmes\n• Récupère ton <b>bonus quotidien</b> et fais les <b>missions</b>\n\n/play · /games · /invite · /help`,
    fallback: 'Appuie sur le bouton pour jouer 👇',
    desc: `🎮 Play Rush — plus de ${ALL.length} jeux gratuits dans Telegram !\n\nArcade, puzzle, stratégie, musique et 3D. Sans téléchargement ni inscription.\n\n🪙 Pièces et skins\n🎁 Bonus quotidien et missions\n🏆 Bats tes records\n\nAppuie sur DÉMARRER !`,
    short: `🎮 Plus de ${ALL.length} jeux gratuits dans Telegram. Joue instantanément !`,
    cmds: { play: 'Ouvrir les jeux', games: 'Top jeux', invite: 'Inviter des amis', help: 'Aide' },
    menu: 'Jouer'
  }
};
const lang = code => { const c = String(code || 'en').slice(0, 2).toLowerCase(); return L[c] ? c : 'en'; };
const esc = s => String(s || '').replace(/[<>&]/g, c => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;' })[c]);

// ---------------- telegram api ----------------
async function api(env, method, body) {
  const base = env.API_BASE || 'https://api.telegram.org';
  const r = await fetch(`${base}/bot${env.BOT_TOKEN}/${method}`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body || {}) });
  const j = await r.json().catch(() => ({ ok: false }));
  if (!j.ok) console.log('tg error', method, JSON.stringify(j).slice(0, 300));
  return j;
}
async function secretFor(env) {
  const d = await crypto.subtle.digest('SHA-256', new TextEncoder().encode('playrush:' + env.BOT_TOKEN));
  return [...new Uint8Array(d)].slice(0, 20).map(b => b.toString(16).padStart(2, '0')).join('');
}
function appUrl(path, params) {
  const q = new URLSearchParams(params || {}).toString();
  return APP + (path || '') + (q ? '?' + q : '');
}

// ---------------- stats (optional KV) ----------------
async function track(env, user, src) {
  if (!env.STATS) return;
  try {
    const key = 'u:' + user.id;
    if (await env.STATS.get(key)) return;
    await env.STATS.put(key, JSON.stringify({ t: Date.now(), l: user.language_code || '', s: src || '' }));
    const bump = async k => { const v = +(await env.STATS.get(k) || 0); await env.STATS.put(k, String(v + 1)); };
    await bump('c:users');
    await bump('c:src:' + (src || 'direct'));
    await bump('c:lang:' + lang(user.language_code));
  } catch (e) { console.log('kv', e.message); }
}
async function stats(env) {
  if (!env.STATS) return 'KV binding STATS is not set up.';
  const list = await env.STATS.list({ prefix: 'c:' });
  const rows = await Promise.all(list.keys.map(async k => [k.name.slice(2), await env.STATS.get(k.name)]));
  rows.sort((a, b) => a[0].localeCompare(b[0]));
  return '📊 <b>Play Rush stats</b>\n\n' + rows.map(r => `${esc(r[0])}: <b>${r[1]}</b>`).join('\n');
}

// ---------------- handlers ----------------
function mainKeyboard(t, env, params) {
  const rnd = ALL[Math.floor(Math.random() * ALL.length)] + '/';
  const share = `https://t.me/share/url?url=${encodeURIComponent('https://t.me/' + BOT + '?start=ref_' + params.uid)}&text=${encodeURIComponent(t.shareMsg)}`;
  const kb = [
    [{ text: t.play, web_app: { url: appUrl('', params.q) } }],
    [{ text: `🎹 Melody Tap · ${t.newTag}`, web_app: { url: appUrl('melody-tap/', params.q) } }, { text: `🗺 Turf Rush · ${t.newTag}`, web_app: { url: appUrl('turf-rush/', params.q) } }],
    [{ text: t.random, web_app: { url: appUrl(rnd, params.q) } }, { text: t.games, callback_data: 'games' }],
    [{ text: t.invite, url: share }]
  ];
  if (env.CHANNEL) kb.push([{ text: t.channel, url: 'https://t.me/' + String(env.CHANNEL).replace(/^@/, '') }]);
  return { inline_keyboard: kb };
}
function gamesKeyboard(t, q) {
  const rows = [];
  for (let i = 0; i < FEATURED.length; i += 2) rows.push(FEATURED.slice(i, i + 2).map(g => ({ text: `${g[0]} ${g[1]}`, web_app: { url: appUrl(g[2], q) } })));
  rows.push([{ text: t.play + ` (${ALL.length}+)`, web_app: { url: appUrl('', q) } }]);
  return { inline_keyboard: rows };
}
async function onMessage(env, m) {
  if (!m.from || m.chat.type !== 'private') return;
  const t = L[lang(m.from.language_code)], text = (m.text || '').trim(), uid = m.from.id;
  const [cmd, payload = ''] = text.split(/\s+/, 2);
  const c = cmd.toLowerCase().replace(/@.*$/, '');
  if (c === '/start') {
    const p = payload.replace(/[^\w-]/g, '').slice(0, 40);
    const mz = /^maze_([A-Za-z0-9]{5})$/.exec(p);
    if (mz) { // friend invite to a Maze Clash duel
      await track(env, m.from, 'maze_invite');
      return api(env, 'sendMessage', { chat_id: m.chat.id, text: t.duel(mz[1].toUpperCase()), parse_mode: 'HTML', reply_markup: { inline_keyboard: [[{ text: t.duelBtn, web_app: { url: APP + 'maze-clash/?room=' + mz[1].toUpperCase() } }]] } });
    }
    const q = {};
    if (/^ref_\d+$/.test(p) && p !== 'ref_' + uid) q.ref = p.slice(4);
    else if (p) q.src = p;
    await track(env, m.from, q.ref ? 'ref' : q.src);
    let cap = t.welcome(esc(m.from.first_name || 'player'));
    if (q.ref) cap += '\n\n' + t.refBonus;
    const r = await api(env, 'sendPhoto', { chat_id: m.chat.id, photo: WELCOME_IMG, caption: cap, parse_mode: 'HTML', reply_markup: mainKeyboard(t, env, { uid, q }) });
    if (!r.ok) await api(env, 'sendMessage', { chat_id: m.chat.id, text: cap, parse_mode: 'HTML', reply_markup: mainKeyboard(t, env, { uid, q }) });
    return;
  }
  if (c === '/play') return api(env, 'sendMessage', { chat_id: m.chat.id, text: t.fallback, reply_markup: mainKeyboard(t, env, { uid, q: {} }) });
  if (c === '/games') return api(env, 'sendMessage', { chat_id: m.chat.id, text: t.gamesTitle, parse_mode: 'HTML', reply_markup: gamesKeyboard(t, {}) });
  if (c === '/invite' || c === '/ref') {
    const link = `https://t.me/${BOT}?start=ref_${uid}`;
    const share = `https://t.me/share/url?url=${encodeURIComponent(link)}&text=${encodeURIComponent(t.shareMsg)}`;
    return api(env, 'sendMessage', { chat_id: m.chat.id, text: t.inviteText(link), parse_mode: 'HTML', link_preview_options: { is_disabled: true }, reply_markup: { inline_keyboard: [[{ text: t.shareBtn, url: share }]] } });
  }
  if (c === '/help') return api(env, 'sendMessage', { chat_id: m.chat.id, text: t.help, parse_mode: 'HTML', reply_markup: { inline_keyboard: [[{ text: t.play, web_app: { url: APP } }]] } });
  if (c === '/stats' && env.ADMIN_ID && String(uid) === String(env.ADMIN_ID)) return api(env, 'sendMessage', { chat_id: m.chat.id, text: await stats(env), parse_mode: 'HTML' });
  return api(env, 'sendMessage', { chat_id: m.chat.id, text: t.fallback, reply_markup: { inline_keyboard: [[{ text: t.play, web_app: { url: APP } }]] } });
}
async function onCallback(env, cq) {
  const t = L[lang(cq.from.language_code)];
  await api(env, 'answerCallbackQuery', { callback_query_id: cq.id });
  if (cq.data === 'games' && cq.message) await api(env, 'sendMessage', { chat_id: cq.message.chat.id, text: t.gamesTitle, parse_mode: 'HTML', reply_markup: gamesKeyboard(t, {}) });
}

// ---------------- one-time setup: webhook, commands, descriptions, menu button ----------------
async function setup(env, origin) {
  const out = [];
  const secret = await secretFor(env);
  out.push(['setWebhook', (await api(env, 'setWebhook', { url: origin + '/tg', secret_token: secret, allowed_updates: ['message', 'callback_query'], drop_pending_updates: true })).ok]);
  for (const code of Object.keys(L)) {
    const t = L[code], lc = code === 'en' ? undefined : code;
    const cmds = Object.entries(t.cmds).map(([command, description]) => ({ command, description }));
    out.push(['commands:' + code, (await api(env, 'setMyCommands', lc ? { commands: cmds, language_code: lc } : { commands: cmds })).ok]);
    out.push(['description:' + code, (await api(env, 'setMyDescription', lc ? { description: t.desc, language_code: lc } : { description: t.desc })).ok]);
    out.push(['short:' + code, (await api(env, 'setMyShortDescription', lc ? { short_description: t.short, language_code: lc } : { short_description: t.short })).ok]);
  }
  out.push(['menuButton', (await api(env, 'setChatMenuButton', { menu_button: { type: 'web_app', text: L.en.menu, web_app: { url: APP } } })).ok]);
  return out;
}

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    if (!env.BOT_TOKEN) return new Response('BOT_TOKEN is not set', { status: 500 });
    if (url.pathname === '/setup') {
      const r = await setup(env, url.origin);
      return new Response(r.map(([k, ok]) => (ok ? '✅ ' : '❌ ') + k).join('\n'), { headers: { 'content-type': 'text/plain; charset=utf-8' } });
    }
    if (url.pathname === '/tg' && req.method === 'POST') {
      if (req.headers.get('x-telegram-bot-api-secret-token') !== await secretFor(env)) return new Response('forbidden', { status: 403 });
      const u = await req.json().catch(() => null);
      try {
        if (u && u.message) await onMessage(env, u.message);
        else if (u && u.callback_query) await onCallback(env, u.callback_query);
      } catch (e) { console.log('handler error', e && e.message); }
      return new Response('ok');
    }
    return new Response('Play Rush bot is running ✅');
  }
};
