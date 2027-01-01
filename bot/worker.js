// Play Rush Telegram bot — Cloudflare Worker (free plan, always on, no server to manage).
// Secrets/vars (set in the Cloudflare dashboard, never in this file):
//   BOT_TOKEN  (secret, required)  — token from @BotFather
//   ADMIN_ID   (optional)          — your numeric Telegram id; enables /stats
//   CHANNEL    (optional)          — e.g. "PlayRushGames": channel button + new-game posts (Uzbek + Russian there)
//   ANNOUNCE_KEY (secret, optional) — long random string; lets GitHub Actions announce new games
//   STATS      (optional KV binding) — counts users; also the user list for new-game messages from the bot
// After deploying, open  https://<your-worker>.workers.dev/setup  once.

const BOT = 'PlayRushGames_bot';
const APP = 'https://shaxobiddingayniddinov.github.io/games/';
const WELCOME_IMG = APP + 'img/welcome.jpg';

const FEATURED = [
  ['🚚', 'Last Van', 'last-van/'], ['🏎', 'Silk Drift', 'silk-drift/'], ['🎯', 'Black Sector', 'black-sector/'],
  ['🚗', 'Bazaar Motors', 'bazaar-motors/'], ['🏓', 'Racket Rush', 'raketka/'], ['🌌', 'Riftbow', 'riftbow/'],
  ['🏅', 'Podium', 'podium/'], ['🔦', 'Dark Deck', 'dark-deck/'], ['⛓', 'Chain Crew', 'chain-crew/'],
  ['⚽', 'Rebound FC', 'rebound-fc/'], ['🃏', 'Last Card', 'zarb/'], ['🎭', 'Fakers', 'fakers/'],
  ['🏎️', 'Tumble Karts', 'tumble-karts/'], ['🔮', 'Midnight Marbles', 'midnight-marbles/'], ['🥾', 'Leapjack', 'leapjack/'],
  ['🐐', 'Bura Club', 'bura/'], ['🏹', 'Farshot', 'farshot/'], ['🧊', 'Dropstone', 'dropstone/'],
  ['🏹', 'Stick Archer', 'stick-archer/'], ['👑', 'Warcrown', 'gota/'], ['🧸', 'Toy Siege', 'toy-siege/'],
  ['🎹', 'Melody Tap', 'melody-tap/'], ['🗺', 'Turf Rush', 'turf-rush/'], ['⚡', 'Neon Pulse', 'neon-pulse/'],
  ['🧱', 'Maze Clash', 'maze-clash/'], ['🐦', 'Feather Dash', 'feather-dash/'], ['🧠', 'Mind Flip', 'mind-flip/'],
  ['🏃', 'Obby Rush', 'obby-rush/'], ['🐍', 'Coil Clash', 'snake-arena/'], ['🧟', 'Zombie Lane', 'zombie-lane/']
];
const ALL = ['arena-blitz','army-clash','bazaar-motors','black-sector','block-burst','bounce-brawl','bura','combo-climb','feather-dash','hexa-pop','gobble-hole','horde-hero','jelly-brigade','last-van','leapjack','mafia','maze-clash','melody-tap','merge-pets','midnight-marbles','mind-flip','neon-pulse','chain-crew','dark-deck','dropstone','fakers','farshot','silk-drift','dune-drop','gota','sand-shuttle','toy-siege','tumble-karts','obby-rush','penguin-plunge','pocket-tycoon','podium','raccoon-rise','raketka','rebound-fc','riftbow','snake-arena','stick-archer','stick-swing', 'storm-drop','terra-conquest','timber-blocks','tower-stack','turf-rush','wobble-royale','zarb','zombie-lane'];

// ---------------- texts ----------------
const L = {
  en: {
    duel: c => `⚔️ <b>You've been challenged to a Maze Clash duel!</b>\n\nRoom <code>${c}</code> — tap the button to join your friend 👇`, duelBtn: '⚔️ JOIN THE DUEL',
    welcome: n => `🎮 <b>Welcome to Play Rush, ${n}!</b>\n\n<b>${ALL.length}+ free games</b> right inside Telegram — no downloads, no sign-up.\n\n🔥 Arcade · 🧠 Puzzle · ⚔️ Strategy · 🎹 Music · 🏃 3D parkour\n🪙 Earn coins, unlock skins, finish daily missions\n🎁 Free daily bonus every day\n\nTap <b>PLAY NOW</b> and pick a game 👇`,
    refBonus: '🎁 A friend invited you — you get <b>+200 bonus coins</b> on your first launch!',
    play: '🎮 PLAY NOW', games: '🕹 All games', random: '🎲 Random game', invite: '👥 Invite friends', channel: '📢 News & updates', newTag: 'NEW',
    gamesTitle: '🕹 <b>Top games</b> — tap one to start instantly:',
    inviteText: link => `👥 <b>Invite friends to Play Rush!</b>\n\nYour personal link:\n${link}\n\nYour friend gets <b>+200 coins</b> to start, and <b>you get +500 coins</b> for every friend who joins! Share it in chats and groups 👇`,
    refGot: n => `🎉 <b>${n} joined Play Rush with your link!</b>\n\n+500 🪙 coins are waiting for you — open the games to collect them.`,
    shareMsg: 'Play 20+ free games right in Telegram 🎮🔥',
    shareBtn: '📤 Share with friends',
    help: `❓ <b>How it works</b>\n\n• Tap <b>PLAY NOW</b> or the <b>Play</b> button next to the message field\n• Every game is free and runs inside Telegram\n• Coins you earn are shared across all games — spend them on skins & themes\n• Claim your <b>daily bonus</b> and complete <b>missions</b> in the game hub\n\nCommands:\n/play — open the games\n/games — top games\n/invite — invite friends\n/help — this message`,
    fallback: 'Tap the button below to play 👇',
    desc: `🎮 Play Rush — ${ALL.length}+ free games inside Telegram!\n\nArcade, puzzle, strategy, music and 3D games. No downloads, no sign-up — tap and play in seconds.\n\n🪙 Earn coins & unlock skins\n🎁 Daily bonus & missions\n🏆 Beat your best scores\n\nPress START to play!`,
    short: `🎮 ${ALL.length}+ free games in Telegram. Tap and play instantly — no downloads!`,
    cmds: { play: 'Open the games', games: 'Top games', invite: 'Invite friends', help: 'How it works', support: 'Support & ideas' }
,
    menu: 'Play',
    supHow: `🛟 <b>Support & ideas</b>\n\nWrite your message right here starting with a hashtag:\n\n<b>#support</b> — something doesn't work\n<b>#idea</b> — a game or feature you want\n\nYou can also post it in the comments of our channel 💬`, ackSup: '✅ Thanks! Your request is registered — we will reply soon.', ackIdea: '💡 Thanks for the idea! The team will read it.', fromAdmin: '💬 <b>Reply from Play Rush support:</b>\n\n', gamePick: '🎮 Tap to start 👇'
  },
  ru: {
    duel: c => `⚔️ <b>Тебя вызвали на дуэль в Maze Clash!</b>\n\nКомната <code>${c}</code> — нажми кнопку, чтобы сыграть с другом 👇`, duelBtn: '⚔️ ПРИНЯТЬ ВЫЗОВ',
    welcome: n => `🎮 <b>Добро пожаловать в Play Rush, ${n}!</b>\n\n<b>${ALL.length}+ бесплатных игр</b> прямо в Telegram — без скачивания и регистрации.\n\n🔥 Аркады · 🧠 Головоломки · ⚔️ Стратегии · 🎹 Музыка · 🏃 3D-паркур\n🪙 Зарабатывай монеты, открывай скины, выполняй задания\n🎁 Ежедневный бонус каждый день\n\nЖми <b>ИГРАТЬ</b> и выбирай игру 👇`,
    refBonus: '🎁 Тебя пригласил друг — <b>+200 монет</b> при первом запуске!',
    play: '🎮 ИГРАТЬ', games: '🕹 Все игры', random: '🎲 Случайная игра', invite: '👥 Позвать друзей', channel: '📢 Новости', newTag: 'NEW',
    gamesTitle: '🕹 <b>Топ игр</b> — нажми, чтобы начать:',
    inviteText: link => `👥 <b>Зови друзей в Play Rush!</b>\n\nТвоя ссылка:\n${link}\n\nДруг получит <b>+200 монет</b> на старт, а <b>ты — +500 монет</b> за каждого друга 👇`,
    refGot: n => `🎉 <b>${n} пришёл в Play Rush по твоей ссылке!</b>\n\n+500 🪙 монет ждут тебя — открой игры, чтобы забрать.`,
    shareMsg: 'Больше 20 бесплатных игр прямо в Telegram 🎮🔥',
    shareBtn: '📤 Поделиться',
    help: `❓ <b>Как это работает</b>\n\n• Нажми <b>ИГРАТЬ</b> или кнопку <b>Play</b> рядом с полем ввода\n• Все игры бесплатные и работают внутри Telegram\n• Монеты общие для всех игр — трать на скины и темы\n• Забирай <b>ежедневный бонус</b> и выполняй <b>задания</b>\n\n/play — открыть игры\n/games — топ игр\n/invite — позвать друзей\n/help — помощь`,
    fallback: 'Нажми кнопку ниже, чтобы играть 👇',
    desc: `🎮 Play Rush — ${ALL.length}+ бесплатных игр в Telegram!\n\nАркады, головоломки, стратегии, музыка и 3D. Без скачивания и регистрации — играй за секунды.\n\n🪙 Монеты и скины\n🎁 Ежедневный бонус и задания\n🏆 Бей свои рекорды\n\nНажми СТАРТ!`,
    short: `🎮 ${ALL.length}+ бесплатных игр в Telegram. Играй мгновенно — без скачивания!`,
    cmds: { play: 'Открыть игры', games: 'Топ игр', invite: 'Позвать друзей', help: 'Помощь', support: 'Поддержка и идеи' }
,
    menu: 'Играть',
    supHow: `🛟 <b>Поддержка и идеи</b>\n\nНапиши сообщение здесь, начав с хэштега:\n\n<b>#support</b> — что-то не работает\n<b>#idea</b> — игра или функция, которую ты хочешь\n\nМожно также написать в комментариях нашего канала 💬`, ackSup: '✅ Спасибо! Заявка принята — скоро ответим.', ackIdea: '💡 Спасибо за идею! Команда её прочитает.', fromAdmin: '💬 <b>Ответ поддержки Play Rush:</b>\n\n', gamePick: '🎮 Нажми, чтобы начать 👇'
  },
  es: {
    duel: c => `⚔️ <b>¡Te han retado a un duelo en Maze Clash!</b>\n\nSala <code>${c}</code> — toca el botón para jugar con tu amigo 👇`, duelBtn: '⚔️ ACEPTAR DUELO',
    welcome: n => `🎮 <b>¡Bienvenido a Play Rush, ${n}!</b>\n\n<b>Más de ${ALL.length} juegos gratis</b> dentro de Telegram — sin descargas ni registro.\n\n🔥 Arcade · 🧠 Puzzle · ⚔️ Estrategia · 🎹 Música · 🏃 Parkour 3D\n🪙 Gana monedas, desbloquea skins, completa misiones\n🎁 Bono diario gratis\n\nToca <b>JUGAR</b> y elige un juego 👇`,
    refBonus: '🎁 Un amigo te invitó: ¡<b>+200 monedas</b> al empezar!',
    play: '🎮 JUGAR', games: '🕹 Todos los juegos', random: '🎲 Juego aleatorio', invite: '👥 Invitar amigos', channel: '📢 Novedades', newTag: 'NUEVO',
    gamesTitle: '🕹 <b>Top juegos</b> — toca uno para empezar:',
    inviteText: link => `👥 <b>¡Invita a tus amigos a Play Rush!</b>\n\nTu enlace:\n${link}\n\nTu amigo recibe <b>+200 monedas</b> y <b>tú +500</b> por cada amigo que entre 👇`,
    refGot: n => `🎉 <b>¡${n} entró a Play Rush con tu enlace!</b>\n\n+500 🪙 monedas te esperan — abre los juegos para recogerlas.`,
    shareMsg: 'Más de 20 juegos gratis dentro de Telegram 🎮🔥',
    shareBtn: '📤 Compartir',
    help: `❓ <b>Cómo funciona</b>\n\n• Toca <b>JUGAR</b> o el botón <b>Play</b> junto al campo de mensaje\n• Todos los juegos son gratis\n• Las monedas sirven en todos los juegos: skins y temas\n• Reclama tu <b>bono diario</b> y completa <b>misiones</b>\n\n/play · /games · /invite · /help`,
    fallback: 'Toca el botón para jugar 👇',
    desc: `🎮 Play Rush — ¡más de ${ALL.length} juegos gratis en Telegram!\n\nArcade, puzzle, estrategia, música y 3D. Sin descargas ni registro.\n\n🪙 Monedas y skins\n🎁 Bono diario y misiones\n🏆 Supera tus récords\n\n¡Pulsa INICIAR!`,
    short: `🎮 Más de ${ALL.length} juegos gratis en Telegram. ¡Juega al instante!`,
    cmds: { play: 'Abrir juegos', games: 'Top juegos', invite: 'Invitar amigos', help: 'Ayuda', support: 'Soporte e ideas' }
,
    menu: 'Jugar',
    supHow: `🛟 <b>Soporte e ideas</b>\n\nEscribe tu mensaje aquí empezando con un hashtag:\n\n<b>#support</b> — algo no funciona\n<b>#idea</b> — un juego o función que quieres\n\nTambién puedes escribir en los comentarios de nuestro canal 💬`, ackSup: '✅ ¡Gracias! Tu solicitud está registrada — responderemos pronto.', ackIdea: '💡 ¡Gracias por la idea! El equipo la leerá.', fromAdmin: '💬 <b>Respuesta del soporte de Play Rush:</b>\n\n', gamePick: '🎮 Toca para empezar 👇'
  },
  pt: {
    duel: c => `⚔️ <b>Você foi desafiado para um duelo no Maze Clash!</b>\n\nSala <code>${c}</code> — toque no botão para jogar com seu amigo 👇`, duelBtn: '⚔️ ACEITAR DUELO',
    welcome: n => `🎮 <b>Bem-vindo ao Play Rush, ${n}!</b>\n\n<b>Mais de ${ALL.length} jogos grátis</b> dentro do Telegram — sem downloads, sem cadastro.\n\n🔥 Arcade · 🧠 Puzzle · ⚔️ Estratégia · 🎹 Música · 🏃 Parkour 3D\n🪙 Ganhe moedas, desbloqueie skins, complete missões\n🎁 Bônus diário grátis\n\nToque em <b>JOGAR</b> e escolha um jogo 👇`,
    refBonus: '🎁 Um amigo te convidou — <b>+200 moedas</b> no primeiro acesso!',
    play: '🎮 JOGAR', games: '🕹 Todos os jogos', random: '🎲 Jogo aleatório', invite: '👥 Convidar amigos', channel: '📢 Novidades', newTag: 'NOVO',
    gamesTitle: '🕹 <b>Top jogos</b> — toque para começar:',
    inviteText: link => `👥 <b>Convide amigos para o Play Rush!</b>\n\nSeu link:\n${link}\n\nSeu amigo ganha <b>+200 moedas</b> e <b>você +500</b> por cada amigo que entrar 👇`,
    refGot: n => `🎉 <b>${n} entrou no Play Rush pelo seu link!</b>\n\n+500 🪙 moedas esperam por você — abra os jogos para pegar.`,
    shareMsg: 'Mais de 20 jogos grátis dentro do Telegram 🎮🔥',
    shareBtn: '📤 Compartilhar',
    help: `❓ <b>Como funciona</b>\n\n• Toque em <b>JOGAR</b> ou no botão <b>Play</b> ao lado do campo de mensagem\n• Todos os jogos são grátis\n• As moedas valem em todos os jogos: skins e temas\n• Pegue o <b>bônus diário</b> e complete <b>missões</b>\n\n/play · /games · /invite · /help`,
    fallback: 'Toque no botão para jogar 👇',
    desc: `🎮 Play Rush — mais de ${ALL.length} jogos grátis no Telegram!\n\nArcade, puzzle, estratégia, música e 3D. Sem downloads, sem cadastro.\n\n🪙 Moedas e skins\n🎁 Bônus diário e missões\n🏆 Bata seus recordes\n\nToque em INICIAR!`,
    short: `🎮 Mais de ${ALL.length} jogos grátis no Telegram. Jogue na hora!`,
    cmds: { play: 'Abrir jogos', games: 'Top jogos', invite: 'Convidar amigos', help: 'Ajuda', support: 'Suporte e ideias' }
,
    menu: 'Jogar',
    supHow: `🛟 <b>Suporte e ideias</b>\n\nEscreva sua mensagem aqui começando com uma hashtag:\n\n<b>#support</b> — algo não funciona\n<b>#idea</b> — um jogo ou recurso que você quer\n\nVocê também pode escrever nos comentários do nosso canal 💬`, ackSup: '✅ Obrigado! Sua solicitação foi registrada — responderemos em breve.', ackIdea: '💡 Obrigado pela ideia! A equipe vai ler.', fromAdmin: '💬 <b>Resposta do suporte Play Rush:</b>\n\n', gamePick: '🎮 Toque para começar 👇'
  },
  de: {
    duel: c => `⚔️ <b>Du wurdest zu einem Maze-Clash-Duell herausgefordert!</b>\n\nRaum <code>${c}</code> — tippe auf den Button, um mit deinem Freund zu spielen 👇`, duelBtn: '⚔️ DUELL ANNEHMEN',
    welcome: n => `🎮 <b>Willkommen bei Play Rush, ${n}!</b>\n\n<b>Über ${ALL.length} kostenlose Spiele</b> direkt in Telegram — kein Download, keine Anmeldung.\n\n🔥 Arcade · 🧠 Puzzle · ⚔️ Strategie · 🎹 Musik · 🏃 3D-Parkour\n🪙 Münzen sammeln, Skins freischalten, Missionen erfüllen\n🎁 Täglicher Gratis-Bonus\n\nTippe auf <b>JETZT SPIELEN</b> 👇`,
    refBonus: '🎁 Ein Freund hat dich eingeladen — <b>+200 Bonus-Münzen</b> beim ersten Start!',
    play: '🎮 JETZT SPIELEN', games: '🕹 Alle Spiele', random: '🎲 Zufallsspiel', invite: '👥 Freunde einladen', channel: '📢 News', newTag: 'NEU',
    gamesTitle: '🕹 <b>Top-Spiele</b> — tippen und sofort losspielen:',
    inviteText: link => `👥 <b>Lade Freunde zu Play Rush ein!</b>\n\nDein Link:\n${link}\n\nDein Freund bekommt <b>+200 Münzen</b> und <b>du +500</b> für jeden Freund, der mitmacht 👇`,
    refGot: n => `🎉 <b>${n} ist über deinen Link zu Play Rush gekommen!</b>\n\n+500 🪙 Münzen warten auf dich — öffne die Spiele, um sie abzuholen.`,
    shareMsg: 'Über 20 kostenlose Spiele direkt in Telegram 🎮🔥',
    shareBtn: '📤 Teilen',
    help: `❓ <b>So funktioniert's</b>\n\n• Tippe auf <b>JETZT SPIELEN</b> oder den <b>Play</b>-Button neben dem Eingabefeld\n• Alle Spiele sind kostenlos\n• Münzen gelten in allen Spielen — für Skins & Themes\n• Hol dir den <b>Tagesbonus</b> und erfülle <b>Missionen</b>\n\n/play · /games · /invite · /help`,
    fallback: 'Tippe unten, um zu spielen 👇',
    desc: `🎮 Play Rush — über ${ALL.length} kostenlose Spiele in Telegram!\n\nArcade, Puzzle, Strategie, Musik und 3D. Kein Download, keine Anmeldung.\n\n🪙 Münzen & Skins\n🎁 Tagesbonus & Missionen\n🏆 Knacke deine Rekorde\n\nTippe auf START!`,
    short: `🎮 Über ${ALL.length} kostenlose Spiele in Telegram. Sofort spielen!`,
    cmds: { play: 'Spiele öffnen', games: 'Top-Spiele', invite: 'Freunde einladen', help: 'Hilfe', support: 'Support & Ideen' }
,
    menu: 'Spielen',
    supHow: `🛟 <b>Support & Ideen</b>\n\nSchreib deine Nachricht hier mit einem Hashtag am Anfang:\n\n<b>#support</b> — etwas funktioniert nicht\n<b>#idea</b> — ein Spiel oder Feature, das du willst\n\nDu kannst auch in den Kommentaren unseres Kanals schreiben 💬`, ackSup: '✅ Danke! Deine Anfrage ist registriert — wir antworten bald.', ackIdea: '💡 Danke für die Idee! Das Team liest sie.', fromAdmin: '💬 <b>Antwort vom Play Rush Support:</b>\n\n', gamePick: '🎮 Tippe zum Starten 👇'
  },
  fr: {
    duel: c => `⚔️ <b>Tu as été défié en duel sur Maze Clash !</b>\n\nSalle <code>${c}</code> — appuie sur le bouton pour jouer avec ton ami 👇`, duelBtn: '⚔️ ACCEPTER LE DUEL',
    welcome: n => `🎮 <b>Bienvenue sur Play Rush, ${n} !</b>\n\n<b>Plus de ${ALL.length} jeux gratuits</b> directement dans Telegram — sans téléchargement ni inscription.\n\n🔥 Arcade · 🧠 Puzzle · ⚔️ Stratégie · 🎹 Musique · 🏃 Parkour 3D\n🪙 Gagne des pièces, débloque des skins, réussis des missions\n🎁 Bonus quotidien gratuit\n\nAppuie sur <b>JOUER</b> 👇`,
    refBonus: '🎁 Un ami t\'a invité — <b>+200 pièces</b> au premier lancement !',
    play: '🎮 JOUER', games: '🕹 Tous les jeux', random: '🎲 Jeu au hasard', invite: '👥 Inviter des amis', channel: '📢 Actus', newTag: 'NOUVEAU',
    gamesTitle: '🕹 <b>Top jeux</b> — appuie pour commencer :',
    inviteText: link => `👥 <b>Invite tes amis sur Play Rush !</b>\n\nTon lien :\n${link}\n\nTon ami reçoit <b>+200 pièces</b> et <b>toi +500</b> pour chaque ami qui rejoint 👇`,
    refGot: n => `🎉 <b>${n} a rejoint Play Rush avec ton lien !</b>\n\n+500 🪙 pièces t'attendent — ouvre les jeux pour les récupérer.`,
    shareMsg: 'Plus de 20 jeux gratuits dans Telegram 🎮🔥',
    shareBtn: '📤 Partager',
    help: `❓ <b>Comment ça marche</b>\n\n• Appuie sur <b>JOUER</b> ou sur le bouton <b>Play</b> à côté du champ de message\n• Tous les jeux sont gratuits\n• Les pièces servent dans tous les jeux : skins et thèmes\n• Récupère ton <b>bonus quotidien</b> et fais les <b>missions</b>\n\n/play · /games · /invite · /help`,
    fallback: 'Appuie sur le bouton pour jouer 👇',
    desc: `🎮 Play Rush — plus de ${ALL.length} jeux gratuits dans Telegram !\n\nArcade, puzzle, stratégie, musique et 3D. Sans téléchargement ni inscription.\n\n🪙 Pièces et skins\n🎁 Bonus quotidien et missions\n🏆 Bats tes records\n\nAppuie sur DÉMARRER !`,
    short: `🎮 Plus de ${ALL.length} jeux gratuits dans Telegram. Joue instantanément !`,
    cmds: { play: 'Ouvrir les jeux', games: 'Top jeux', invite: 'Inviter des amis', help: 'Aide', support: 'Support et idées' }
,
    menu: 'Jouer',
    supHow: `🛟 <b>Support et idées</b>\n\nÉcris ton message ici en commençant par un hashtag :\n\n<b>#support</b> — quelque chose ne marche pas\n<b>#idea</b> — un jeu ou une fonction que tu veux\n\nTu peux aussi écrire dans les commentaires de notre chaîne 💬`, ackSup: '✅ Merci ! Ta demande est enregistrée — nous répondrons bientôt.', ackIdea: '💡 Merci pour l\'idée ! L\'équipe va la lire.', fromAdmin: '💬 <b>Réponse du support Play Rush :</b>\n\n', gamePick: '🎮 Appuie pour commencer 👇'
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
const APP_V = '20270101'; // bump to make phones load a fresh copy of the hub (Telegram caches the page)
function appUrl(path, params) {
  const q = new URLSearchParams(Object.assign({}, params || {}, path ? {} : { v: APP_V })).toString();
  return APP + (path || '') + (q ? '?' + q : '');
}

// ---------------- stats & reports (KV) ----------------
// Free KV allows ~1000 writes/day: a new user costs 3 writes, an active user 1 write per day.
// Keys: u:<id> user · d:<YYYY-MM-DD> day summary (new users, sources, languages, latest names)
//       act:<day>:<id> active today (expires) · b:<id> blocked the bot · c:users / c:stars totals · cfg:notify
const dayKey = ms => new Date((ms || Date.now()) + 5 * 3600e3).toISOString().slice(0, 10); // Tashkent date
// records made before names were kept, or a changed @username: put the name of today into the record
function freshName(value, user) {
  try { const r = JSON.parse(value), n = String(user.first_name || '').slice(0, 40), u = String(user.username || '').slice(0, 40); if (!n || (r.n === n && (r.u || '') === u)) return value; r.n = n; r.u = u; return JSON.stringify(r); } catch (e) { return value; }
}
async function track(env, user, src, refId) {
  if (!env.STATS) return;
  try {
    const key = 'u:' + user.id;
    await markActive(env, user.id);
    const had = await env.STATS.getWithMetadata(key);
    if (had && had.value) { const v = freshName(had.value, user); if (v !== had.value) await env.STATS.put(key, v, { metadata: Object.assign({}, had.metadata, { n: String(user.first_name || '').slice(0, 20) }) }); return; }
    const name = String(user.first_name || '').slice(0, 40), uname = String(user.username || '').slice(0, 40), lc = String(user.language_code || '??').slice(0, 2).toLowerCase(), s = src || 'direct';
    const rec = JSON.stringify({ t: Date.now(), l: lc, s, n: name, u: uname });
    if (await env.STATS.get('b:' + user.id)) { // came back after blocking the bot — not a new user
      await env.STATS.put(key, rec, { metadata: { t: Date.now(), n: name.slice(0, 20), l: lc, s } }); await env.STATS.delete('b:' + user.id); return;
    }
    await env.STATS.put(key, rec, { metadata: { t: Date.now(), n: name.slice(0, 20), l: lc, s, pr: user.is_premium ? 1 : 0 } });
    const dk = 'd:' + dayKey(), d = JSON.parse(await env.STATS.get(dk) || '{}');
    d.n = (d.n || 0) + 1; d.src = d.src || {}; d.lang = d.lang || {};
    d.src[s] = (d.src[s] || 0) + 1; d.lang[lc] = (d.lang[lc] || 0) + 1;
    d.last = [[name, uname, s, lc, Date.now(), user.id]].concat(d.last || []).slice(0, 25);
    await env.STATS.put(dk, JSON.stringify(d), { expirationTtl: 400 * 86400 });
    if (refId && String(refId) !== String(user.id)) { // reward the friend who invited them (+500, collected in the Mini App)
      const inv = JSON.parse(await env.STATS.get('u:' + refId) || 'null');
      if (inv) {
        await env.STATS.put('cr:' + refId + ':ref' + user.id, '500');
        await api(env, 'sendMessage', { chat_id: refId, parse_mode: 'HTML', text: L[lang(inv.l)].refGot(esc(name) || '🙂'), reply_markup: { inline_keyboard: [[{ text: L[lang(inv.l)].play, web_app: { url: appUrl('') } }]] } });
      }
    }
    const total = +(await env.STATS.get('c:users') || 0) + 1;
    await env.STATS.put('c:users', String(total));
    if (env.ADMIN_ID && String(user.id) !== String(env.ADMIN_ID) && await env.STATS.get('cfg:notify') !== 'off')
      await api(env, 'sendMessage', { chat_id: env.ADMIN_ID, parse_mode: 'HTML', disable_notification: true, text: `🆕 <b>Yangi obunachi:</b> ${esc(name) || '—'}${uname ? ' (@' + esc(uname) + ')' : ''}\n📣 ${esc(s)} · 🌍 ${esc(lc)} · 👥 Jami: <b>${total}</b>\n<i>/stats — hisobot · /notify off — o'chirish</i>` });
  } catch (e) { console.log('kv', e.message); }
}
async function markActive(env, id) { // one key per user per day
  if (!env.STATS || !id) return;
  try { const k = 'act:' + dayKey() + ':' + id; if (!(await env.STATS.get(k))) await env.STATS.put(k, '1', { expirationTtl: 3 * 86400 }); } catch (e) {}
}
// The Mini App pinged /hit (once a day per device): remember the country (from Cloudflare), network, games and play days.
// Stored as KV metadata on u:<id>, so /stats reads every user with a single list() call. 1 write per player per day.
async function markPlay(env, req, u, game) {
  if (!env.STATS) return;
  try {
    const key = 'u:' + u.id, r = await env.STATS.getWithMetadata(key);
    if (!r || r.value == null) return;
    const m = r.metadata || {}, today = dayKey(), cf = req.cf || {};
    if (!m.t) { try { const v = JSON.parse(r.value); m.t = v.t; m.n = String(v.n || '').slice(0, 20); m.l = v.l; m.s = v.s; } catch (e) {} }
    if (m.lp === today && m.c) return;
    if (m.lp !== today) m.pd = (m.pd || 0) + 1;
    m.lp = today; m.c = String(cf.country || m.c || '??').slice(0, 2);
    if (cf.asOrganization) m.as = String(cf.asOrganization).slice(0, 24);
    const g = String(game || '').replace(/[^a-z0-9-]/g, '').slice(0, 20);
    if (g) { m.g = (m.g || []).filter(x => x !== g); m.g.unshift(g); m.g = m.g.slice(0, 4); }
    if (u.first_name) m.n = String(u.first_name).slice(0, 20);
    await env.STATS.put(key, freshName(r.value, u), { metadata: m });
  } catch (e) { console.log('play', e.message); }
}
async function listUsers(env) {
  const out = []; let cursor;
  do { const r = await env.STATS.list({ prefix: 'u:', cursor }); for (const k of r.keys) out.push([k.name.slice(2), k.metadata || {}]); cursor = r.list_complete ? null : r.cursor; } while (cursor);
  return out;
}
const TRACK_FROM = Date.parse('2026-12-20T07:00:00Z'); // play tracking started here
const flag = c => /^[A-Z]{2}$/.test(c || '') && c !== 'XX' && c !== 'T1' ? String.fromCodePoint(...[...c].map(x => 127397 + x.charCodeAt(0))) : '🏳';
async function countPrefix(env, prefix) {
  let n = 0, cursor;
  do { const r = await env.STATS.list({ prefix, cursor }); n += r.keys.length; cursor = r.list_complete ? null : r.cursor; } while (cursor);
  return n;
}
async function stats(env) {
  if (!env.STATS) return 'KV binding STATS is not set up.';
  const now = Date.now(), today = dayKey(now), yest = dayKey(now - 86400e3);
  const days = [];
  for (let i = 6; i >= 0; i--) { const k = dayKey(now - i * 86400e3); days.push([k, JSON.parse(await env.STATS.get('d:' + k) || '{}')]); }
  const [total, blocked, actT, actY, stars, users] = await Promise.all([env.STATS.get('c:users'), countPrefix(env, 'b:'), countPrefix(env, 'act:' + today + ':'), countPrefix(env, 'act:' + yest + ':'), env.STATS.get('c:stars'), listUsers(env)]);
  const byId = new Map(users), players = users.filter(u => u[1].pd), cc = {};
  for (const [, m] of players) cc[m.c || '??'] = (cc[m.c || '??'] || 0) + 1;
  const wk = users.filter(u => u[1].t && now - u[1].t < 7 * 86400e3), wkPlay = wk.filter(u => u[1].pd).length;
  const playT = players.filter(u => u[1].lp === today).length;
  const T = days[6][1], Y = days[5][1], week = days.reduce((a, d) => a + (d[1].n || 0), 0), max = Math.max(1, ...days.map(d => d[1].n || 0));
  const top = o => Object.entries(o || {}).sort((a, b) => b[1] - a[1]).slice(0, 6).map(([k, v]) => `${esc(k)} ${v}`).join(' · ') || '—';
  const hm = t => new Date(t + 5 * 3600e3).toISOString().slice(11, 16);
  const recent = days.slice().reverse().flatMap(d => d[1].last || []).slice(0, 10);
  const dm = t => { const d = new Date(t + 5 * 3600e3).toISOString(); return d.slice(0, 10) === today ? d.slice(11, 16) : d.slice(8, 10) + '.' + d.slice(5, 7); };
  const nk = (n, w) => { n = String(n || '—'); return esc(n.length > w ? n.slice(0, w - 1) + '…' : n); };
  const new7 = wk.filter(u => u[1].t >= TRACK_FROM), new7p = new7.filter(u => u[1].pd).length;
  const ccs = Object.entries(cc).sort((a, b) => b[1] - a[1]).slice(0, 8).map(([k, v]) => `${flag(k)} ${v}`).join('  ');
  let out = `📊 <b>Play Rush</b> · ${today.slice(8)}.${today.slice(5, 7)}\n\n` +
    `👥 Obunachilar: <b>${+(total || 0)}</b>${blocked ? ` · 🚫 ${blocked}` : ''}\n` +
    `🆕 Yangi: bugun <b>${T.n || 0}</b> · kecha <b>${Y.n || 0}</b> · 7 kun <b>${week}</b>\n` +
    `🎮 Faol: bugun <b>${actT}</b> · kecha <b>${actY}</b>\n` +
    `🕹 O'ynaganlar: bugun <b>${playT}</b> · jami <b>${players.length}</b>\n` +
    (new7.length ? `👻 Kelib o'ynamaganlar: <b>${new7.length - new7p}</b> / ${new7.length}\n` : '') +
    (+stars ? `⭐ Stars: <b>${+stars}</b>\n` : '') +
    `\n<code>` + days.map(([k, d]) => `${k.slice(8)}.${k.slice(5, 7)} ${('█'.repeat(Math.round((d.n || 0) / max * 10)) || '·').padEnd(10)} ${d.n || 0}`).join('\n') + `</code>\n\n` +
    `🌍 Til: ${top(T.lang)}\n📣 Manba: ${top(T.src)}` + (ccs ? `\n🗺 Davlat: ${ccs}` : '');
  if (recent.length) out += `\n\n🙋 <b>So'nggi obunachilar</b>\n` + recent.map(r => {
    let m = r[5] ? byId.get(String(r[5])) : null;
    if (!m) { const f = users.find(u => u[1].n && u[1].n === String(r[0]).slice(0, 20) && Math.abs((u[1].t || 0) - r[4]) < 60e3); m = f && f[1]; }
    const ic = m && m.pd ? flag(m.c) : r[4] >= TRACK_FROM ? '👻' : '❔';
    return `${ic} ${nk(r[0], 14)} · ${esc(r[3])} · ${dm(r[4])}${m && m.pd ? ` · 🎮${m.pd}` : ''}`;
  }).join('\n') + `\n\n<i>👻 o'ynamagan · ❔ eski, noma'lum · 🎮 o'ynagan kunlar</i>`;
  const writes = (T.n || 0) * 3 + actT;
  if (writes > 700) out += `\n\n⚠️ Bugun ~${writes} ta KV yozuvi — bepul limit 1000/kun. Cloudflare Workers Paid ($5/oy) ga o'tish vaqti keldi.`;
  return out;
}

// ---------------- handlers ----------------
function mainKeyboard(t, env, params) {
  const rnd = ALL[Math.floor(Math.random() * ALL.length)] + '/';
  const share = `https://t.me/share/url?url=${encodeURIComponent('https://t.me/' + BOT + '?start=ref_' + params.uid)}&text=${encodeURIComponent(t.shareMsg)}`;
  const kb = [
    [{ text: t.play, web_app: { url: appUrl('', params.q) } }],
    [{ text: `🏅 Podium · ${t.newTag}`, web_app: { url: appUrl('podium/', params.q) } }, { text: `🃏 Last Card · ${t.newTag}`, web_app: { url: appUrl('zarb/', params.q) } }],
    [{ text: `🏎 Silk Drift · ${t.newTag}`, web_app: { url: appUrl('silk-drift/', params.q) } }, { text: `🎭 Fakers · ${t.newTag}`, web_app: { url: appUrl('fakers/', params.q) } }],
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
// ---------------- support & ideas (private chat + channel comments) ----------------
const TAG_SUP = /#(support|help|bug|yordam|savol|помощь|поддержка)(?![\w])/i, TAG_IDEA = /#(idea|taklif|идея|suggest)(?![\w])/i;
const isAdmin = (env, id) => env.ADMIN_ID && String(id) === String(env.ADMIN_ID);
const chan = env => '@' + String(env.CHANNEL || '').replace(/^@/, '');
async function supportMsg(env, m, t, txt) {
  const idea = TAG_IDEA.test(txt) && !TAG_SUP.test(txt);
  await api(env, 'sendMessage', { chat_id: m.chat.id, text: idea ? t.ackIdea : t.ackSup, reply_parameters: { message_id: m.message_id, allow_sending_without_reply: true } });
  if (env.ADMIN_ID && !isAdmin(env, m.from.id)) {
    await api(env, 'forwardMessage', { chat_id: env.ADMIN_ID, from_chat_id: m.chat.id, message_id: m.message_id });
    const who = esc(m.from.first_name || '') + (m.from.username ? ' @' + esc(m.from.username) : '') + ' · id <code>' + m.from.id + '</code>';
    await api(env, 'sendMessage', { chat_id: env.ADMIN_ID, parse_mode: 'HTML', text: (idea ? '💡 #idea' : '🛟 #support') + ' — ' + who + (m.chat.type === 'private' ? '\n↩️ Reply to the forwarded message to answer.' : '\n💬 In channel comments.') });
  }
}
async function onMessage(env, m) {
  if (!m.from || m.from.is_bot) return;
  if (m.successful_payment) return onPaid(env, m);
  const t = L[lang(m.from.language_code)], text = (m.text || m.caption || '').trim(), uid = m.from.id;
  if (m.chat.type === 'group' || m.chat.type === 'supergroup') { // channel discussion group
    if (TAG_SUP.test(text) || TAG_IDEA.test(text)) await supportMsg(env, m, t, text);
    return;
  }
  if (m.chat.type !== 'private') return;
  await markActive(env, uid);
  // admin answers a forwarded support message -> send to the user
  if (isAdmin(env, uid) && m.reply_to_message && m.reply_to_message.forward_origin && m.text && !m.text.startsWith('/')) {
    const o = m.reply_to_message.forward_origin;
    if (o.type === 'user' && o.sender_user) {
      const r = await api(env, 'sendMessage', { chat_id: o.sender_user.id, parse_mode: 'HTML', text: L[lang(o.sender_user.language_code)].fromAdmin + esc(m.text) });
      return api(env, 'sendMessage', { chat_id: m.chat.id, text: r.ok ? '✅ Sent' : '❌ Could not deliver (user blocked the bot?)' });
    }
    return api(env, 'sendMessage', { chat_id: m.chat.id, text: '⚠️ This user hides their account in forwards — answer them in the channel comments instead.' });
  }
  if (!text.startsWith('/') && (TAG_SUP.test(text) || TAG_IDEA.test(text))) return supportMsg(env, m, t, text);
  const [cmd, payload = ''] = text.split(/\s+/, 2);
  const c = cmd.toLowerCase().replace(/@.*$/, '');
  if (c === '/start') {
    const p = payload.replace(/[^\w-]/g, '').slice(0, 40);
    if (p === 'support') return api(env, 'sendMessage', { chat_id: m.chat.id, text: t.supHow, parse_mode: 'HTML' });
    const gm = /^g_([a-z0-9-]{2,40})$/.exec(p);
    if (gm) { // "Play" button under a channel post
      await track(env, m.from, 'channel');
      return api(env, 'sendMessage', { chat_id: m.chat.id, text: t.gamePick, reply_markup: { inline_keyboard: [[{ text: t.play, web_app: { url: appUrl(gm[1] + '/', { src: 'channel' }) } }], [{ text: t.games, callback_data: 'games' }]] } });
    }
    const mz = /^maze_([A-Za-z0-9]{5})$/.exec(p);
    if (mz) { // friend invite to a Maze Clash duel
      await track(env, m.from, 'maze_invite');
      return api(env, 'sendMessage', { chat_id: m.chat.id, text: t.duel(mz[1].toUpperCase()), parse_mode: 'HTML', reply_markup: { inline_keyboard: [[{ text: t.duelBtn, web_app: { url: APP + 'maze-clash/?room=' + mz[1].toUpperCase() } }]] } });
    }
    const mf = /^mafia_([A-Za-z0-9]{5})$/.exec(p);
    if (mf) { // friend invite to a Mafia room
      await track(env, m.from, 'mafia_invite');
      const code = mf[1].toUpperCase();
      return api(env, 'sendMessage', { chat_id: m.chat.id, text: `🎩 <b>MAFIA</b>\n\nRoom / Xona: <code>${code}</code> 👇`, parse_mode: 'HTML', reply_markup: { inline_keyboard: [[{ text: t.play, web_app: { url: APP + 'mafia/?room=' + code } }]] } });
    }
    const fc = /^fc_([A-Za-z0-9]{5})$/.exec(p);
    if (fc) { // friend invite to a Rebound FC room
      await track(env, m.from, 'fc_invite');
      const code = fc[1].toUpperCase();
      return api(env, 'sendMessage', { chat_id: m.chat.id, text: `⚽ <b>REBOUND FC</b> — 2v2\n\nRoom / Xona: <code>${code}</code> 👇`, parse_mode: 'HTML', reply_markup: { inline_keyboard: [[{ text: t.play, web_app: { url: APP + 'rebound-fc/?room=' + code } }]] } });
    }
    const cc = /^cc_([A-Za-z0-9]{5})$/.exec(p);
    if (cc) { // friend invite to a Chain Crew room
      await track(env, m.from, 'cc_invite');
      const code = cc[1].toUpperCase();
      return api(env, 'sendMessage', { chat_id: m.chat.id, text: `🧗 <b>CHAIN CREW</b>\n\nRoom / Xona: <code>${code}</code> 👇`, parse_mode: 'HTML', reply_markup: { inline_keyboard: [[{ text: t.play, web_app: { url: APP + 'chain-crew/?room=' + code } }]] } });
    }
    const dd = /^dd_([A-Za-z0-9]{5})$/.exec(p);
    if (dd) { // friend invite to a Dark Deck room
      await track(env, m.from, 'dd_invite');
      const code = dd[1].toUpperCase();
      return api(env, 'sendMessage', { chat_id: m.chat.id, text: `🔦 <b>DARK DECK</b>\n\nRoom / Xona: <code>${code}</code> 👇`, parse_mode: 'HTML', reply_markup: { inline_keyboard: [[{ text: t.play, web_app: { url: APP + 'dark-deck/?room=' + code } }]] } });
    }
    const fk = /^fk_([A-Za-z0-9]{5})$/.exec(p);
    if (fk) { // friend invite to a Fakers room
      await track(env, m.from, 'fk_invite');
      const code = fk[1].toUpperCase();
      return api(env, 'sendMessage', { chat_id: m.chat.id, text: `🎭 <b>FAKERS</b>\n\nRoom / Xona: <code>${code}</code> 👇`, parse_mode: 'HTML', reply_markup: { inline_keyboard: [[{ text: t.play, web_app: { url: APP + 'fakers/?room=' + code } }]] } });
    }
    const sd = /^sd_([A-Za-z0-9]{5})$/.exec(p);
    if (sd) { // friend invite to a Silk Drift room
      await track(env, m.from, 'sd_invite');
      const code = sd[1].toUpperCase();
      return api(env, 'sendMessage', { chat_id: m.chat.id, text: `🏎 <b>SILK DRIFT</b>\n\nRoom / Xona: <code>${code}</code> 👇`, parse_mode: 'HTML', reply_markup: { inline_keyboard: [[{ text: t.play, web_app: { url: APP + 'silk-drift/?room=' + code } }]] } });
    }
    const pd = /^pd_([A-Za-z0-9]{5})$/.exec(p);
    if (pd) { // friend invite to a Podium room
      await track(env, m.from, 'pd_invite');
      const code = pd[1].toUpperCase();
      return api(env, 'sendMessage', { chat_id: m.chat.id, text: `🏅 <b>PODIUM</b>\n\nRoom / Xona: <code>${code}</code> 👇`, parse_mode: 'HTML', reply_markup: { inline_keyboard: [[{ text: t.play, web_app: { url: APP + 'podium/?room=' + code } }]] } });
    }
    const bs = /^bs_([A-Za-z0-9]{5})$/.exec(p);
    if (bs) { // friend invite to a Black Sector room
      await track(env, m.from, 'bs_invite');
      const code = bs[1].toUpperCase();
      return api(env, 'sendMessage', { chat_id: m.chat.id, text: `🎯 <b>BLACK SECTOR</b>\n\nRoom / Xona: <code>${code}</code> 👇`, parse_mode: 'HTML', reply_markup: { inline_keyboard: [[{ text: t.play, web_app: { url: APP + 'black-sector/?room=' + code } }]] } });
    }
    const rk = /^rk_([A-Za-z0-9]{5})$/.exec(p);
    if (rk) { // friend invite to a Racket Rush match (1 against 1)
      await track(env, m.from, 'rk_invite');
      const code = rk[1].toUpperCase();
      return api(env, 'sendMessage', { chat_id: m.chat.id, text: `🏓 <b>RACKET RUSH</b>\n\nRoom / Xona: <code>${code}</code> 👇`, parse_mode: 'HTML', reply_markup: { inline_keyboard: [[{ text: t.play, web_app: { url: APP + 'raketka/?room=' + code } }]] } });
    }
    const lj = /^lj_([A-Za-z0-9]{5})$/.exec(p);
    if (lj) { // friend invite to a Leapjack race (2-4 people)
      await track(env, m.from, 'lj_invite');
      const code = lj[1].toUpperCase();
      return api(env, 'sendMessage', { chat_id: m.chat.id, text: `🥾 <b>LEAPJACK</b>\n\nRoom / Xona: <code>${code}</code> 👇`, parse_mode: 'HTML', reply_markup: { inline_keyboard: [[{ text: t.play, web_app: { url: APP + 'leapjack/?room=' + code } }]] } });
    }
    const mm = /^mm_([A-Za-z0-9]{5})$/.exec(p);
    if (mm) { // friend invite to a Midnight Marbles duel (2-4 people)
      await track(env, m.from, 'mm_invite');
      const code = mm[1].toUpperCase();
      return api(env, 'sendMessage', { chat_id: m.chat.id, text: `🔮 <b>MIDNIGHT MARBLES</b>\n\nRoom / Xona: <code>${code}</code> 👇`, parse_mode: 'HTML', reply_markup: { inline_keyboard: [[{ text: t.play, web_app: { url: APP + 'midnight-marbles/?room=' + code } }]] } });
    }
    const tk = /^tk_([A-Za-z0-9]{5})$/.exec(p);
    if (tk) { // friend invite to a Tumble Karts race (2-8 people)
      await track(env, m.from, 'tk_invite');
      const code = tk[1].toUpperCase();
      return api(env, 'sendMessage', { chat_id: m.chat.id, text: `🏎️ <b>TUMBLE KARTS</b>\n\nRoom / Xona: <code>${code}</code> 👇`, parse_mode: 'HTML', reply_markup: { inline_keyboard: [[{ text: t.play, web_app: { url: APP + 'tumble-karts/?room=' + code } }]] } });
    }
    const br = /^br_([A-Za-z0-9]{5})$/.exec(p);
    if (br) { // friend invite to a Bura Club table (2-6 people)
      await track(env, m.from, 'br_invite');
      const code = br[1].toUpperCase();
      return api(env, 'sendMessage', { chat_id: m.chat.id, text: `🐐 <b>BURA CLUB</b>\n\nRoom / Xona: <code>${code}</code> 👇`, parse_mode: 'HTML', reply_markup: { inline_keyboard: [[{ text: t.play, web_app: { url: APP + 'bura/?room=' + code } }]] } });
    }
    const fa = /^fa_([A-Za-z0-9]{5})$/.exec(p);
    if (fa) { // friend invite to a Farshot fight (2-6 people)
      await track(env, m.from, 'fa_invite');
      const code = fa[1].toUpperCase();
      return api(env, 'sendMessage', { chat_id: m.chat.id, text: `🏹 <b>FARSHOT</b>\n\nRoom / Xona: <code>${code}</code> 👇`, parse_mode: 'HTML', reply_markup: { inline_keyboard: [[{ text: t.play, web_app: { url: APP + 'farshot/?room=' + code } }]] } });
    }
    const ds = /^ds_([A-Za-z0-9]{5})$/.exec(p);
    if (ds) { // friend invite to a Dropstone duel (2-4 people)
      await track(env, m.from, 'ds_invite');
      const code = ds[1].toUpperCase();
      return api(env, 'sendMessage', { chat_id: m.chat.id, text: `🧊 <b>DROPSTONE</b>\n\nRoom / Xona: <code>${code}</code> 👇`, parse_mode: 'HTML', reply_markup: { inline_keyboard: [[{ text: t.play, web_app: { url: APP + 'dropstone/?room=' + code } }]] } });
    }
    const lv = /^lv_([A-Za-z0-9]{5})$/.exec(p);
    if (lv) { // friend invite to a Last Van crew (1-4 people on one van)
      await track(env, m.from, 'lv_invite');
      const code = lv[1].toUpperCase();
      return api(env, 'sendMessage', { chat_id: m.chat.id, text: `🚚 <b>LAST VAN</b>\n\nRoom / Xona: <code>${code}</code> 👇`, parse_mode: 'HTML', reply_markup: { inline_keyboard: [[{ text: t.play, web_app: { url: APP + 'last-van/?room=' + code } }]] } });
    }
    const rf = /^rf_([A-Za-z0-9]{5})$/.exec(p);
    if (rf) { // friend invite to a Riftbow room
      await track(env, m.from, 'rf_invite');
      const code = rf[1].toUpperCase();
      return api(env, 'sendMessage', { chat_id: m.chat.id, text: `🏹 <b>RIFTBOW</b>\n\nRoom / Xona: <code>${code}</code> 👇`, parse_mode: 'HTML', reply_markup: { inline_keyboard: [[{ text: t.play, web_app: { url: APP + 'riftbow/?room=' + code } }]] } });
    }
    const zb = /^zb_([A-Za-z0-9]{5})$/.exec(p);
    if (zb) { // friend invite to a Last Card table
      await track(env, m.from, 'zb_invite');
      const code = zb[1].toUpperCase();
      return api(env, 'sendMessage', { chat_id: m.chat.id, text: `🃏 <b>Last Card</b>\n\nTable / Stol: <code>${code}</code> 👇`, parse_mode: 'HTML', reply_markup: { inline_keyboard: [[{ text: t.play, web_app: { url: APP + 'zarb/?room=' + code } }]] } });
    }
    const vm = /^vip_([A-Za-z0-9]{6,12})$/.exec(p);
    if (vm) return vipRedeem(env, m, vm[1]);
    const q = {};
    if (/^ref_\d+$/.test(p) && p !== 'ref_' + uid) q.ref = p.slice(4);
    else if (p) q.src = p;
    await track(env, m.from, q.ref ? 'ref' : q.src, q.ref);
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
  if (c === '/paysupport') return api(env, 'sendMessage', { chat_id: m.chat.id, parse_mode: 'HTML', text: '⭐ <b>Payment support</b>\n\nProblem with a Stars purchase? Write here starting with <b>#support</b> and describe it — we answer every message and refund when something went wrong.' });
  if (c === '/refund' && isAdmin(env, uid)) { // /refund <user_id> <charge_id>
    const [, ru, rc] = text.split(/\s+/);
    const r = await api(env, 'refundStarPayment', { user_id: +ru, telegram_payment_charge_id: rc });
    return api(env, 'sendMessage', { chat_id: m.chat.id, text: r.ok ? '✅ Refunded' : '❌ ' + (r.description || 'failed') });
  }
  if (c === '/support') return api(env, 'sendMessage', { chat_id: m.chat.id, text: t.supHow, parse_mode: 'HTML' });
  if (c === '/post_support' && isAdmin(env, uid) && env.CHANNEL) { // pin a "how to reach us" post in the channel
    const r = await api(env, 'sendMessage', { chat_id: chan(env), parse_mode: 'HTML', text: SUPPORT_POST, reply_markup: { inline_keyboard: [[{ text: '🎮 PLAY RUSH', url: `https://t.me/${BOT}` }], [{ text: '🛟 Botga yozish · Написать боту', url: `https://t.me/${BOT}?start=support` }]] } });
    if (r.ok) await api(env, 'pinChatMessage', { chat_id: chan(env), message_id: r.result.message_id, disable_notification: true });
    return api(env, 'sendMessage', { chat_id: m.chat.id, text: r.ok ? '✅ Posted and pinned in ' + chan(env) : '❌ Failed — is the bot an admin of the channel? ' + esc(r.description || '') });
  }
  if (c === '/help') return api(env, 'sendMessage', { chat_id: m.chat.id, text: t.help, parse_mode: 'HTML', reply_markup: { inline_keyboard: [[{ text: t.play, web_app: { url: appUrl('') } }]] } });
  if ((c === '/vip' || c === '/vipoff' || c === '/viplist') && isAdmin(env, uid) && env.STATS) return vipAdmin(env, m, c, text);
  if ((c === '/tanga' || c === '/give') && isAdmin(env, uid) && env.STATS) return giveAdmin(env, m, text);
  if (c === '/ochir' && isAdmin(env, uid) && env.STATS) return unpost(env, m, text);
  if ((c === '/kanal' || c === '/tuzat') && isAdmin(env, uid) && env.CHANNEL) { // put one game's post into the channel only: /kanal last-van
    const slug = (text.split(/\s+/)[1] || '').toLowerCase(), say = x => api(env, 'sendMessage', { chat_id: m.chat.id, parse_mode: 'HTML', text: x });
    if (!/^[a-z0-9-]{2,40}$/.test(slug)) return say("📢 Kanalga post: <code>/kanal last-van</code>\nO'chirish: <code>/ochir last-van</code>");
    const a = await fetch(APP + 'announce/' + slug + '.json?t=' + Date.now()).then(r => r.ok ? r.json() : null).catch(() => null);
    if (!a) return say("Bunday post fayli topilmadi: " + esc(slug));
    const r = await announce(env, Object.assign(a, { only: 'channel', force: 1, edit: c === '/tuzat' }), '');
    return say(r.channel ? (c === '/tuzat' ? '✅ Post tuzatildi: ' : '✅ Kanalga chiqdi: ') + chan(env) : '❌ Chiqmadi: ' + esc(r.channelError || r.error || ''));
  }
  if (c === '/stats' && isAdmin(env, uid)) return api(env, 'sendMessage', { chat_id: m.chat.id, text: await stats(env), parse_mode: 'HTML' });
  if (c === '/notify' && isAdmin(env, uid) && env.STATS) { // new-subscriber alerts on/off
    const off = /off|o'chir|ochir/i.test(payload);
    await env.STATS.put('cfg:notify', off ? 'off' : 'on');
    return api(env, 'sendMessage', { chat_id: m.chat.id, text: off ? '🔕 Yangi obunachi xabarlari o\'chirildi. Yoqish: /notify on' : '🔔 Har bir yangi obunachi haqida xabar keladi. O\'chirish: /notify off' });
  }
  return api(env, 'sendMessage', { chat_id: m.chat.id, text: t.fallback, reply_markup: { inline_keyboard: [[{ text: t.play, web_app: { url: appUrl('') } }]] } });
}
// ---------------- VIP gift links (admin) ----------------
// /vip [coins] -> one-time link t.me/<bot>?start=vip_<code>; only the first person who opens it gets the coins (collected in the Mini App)
const fmtN = n => Number(n).toLocaleString('en-US');
// a sum written by the admin: 50000, 50 000, 50k, 2m / 2mln, cheksiz (= the largest gift)
const GIFT_MAX = 10000000;
function coinAmount(x) {
  const q = String(x || '').toLowerCase().replace(/[\s,._']/g, '');
  if (/^(cheksiz|max|unlimited|безлимит|∞)$/.test(q)) return GIFT_MAX;
  const r = q.match(/^(\d+)(k|ming|m|mln|million)?$/);
  return r ? Math.max(1, Math.min(GIFT_MAX, r[1] * (!r[2] ? 1 : r[2] === 'k' || r[2] === 'ming' ? 1000 : 1000000))) : 0;
}
// everybody who fits: numeric id, @username or a part of the name
async function findUsers(env, q) {
  if (/^\d{4,}$/.test(q)) { const v = await env.STATS.get('u:' + q); return v ? [{ id: q, ...JSON.parse(v) }] : []; }
  const at = q.startsWith('@'), w = q.replace(/^@/, '').toLowerCase(), all = await listUsers(env), out = [];
  if (!w) return out;
  for (let i = 0; i < all.length && out.length < 12; i += 40) {
    const part = at ? all.slice(i, i + 40) : all.slice(i, i + 40).filter(u => String(u[1].n || '').toLowerCase().includes(w.slice(0, 20)));
    const recs = await Promise.all(part.map(u => env.STATS.get('u:' + u[0])));
    recs.forEach((v, k) => { if (!v) return; let r; try { r = JSON.parse(v); } catch (e) { return; } if (at ? String(r.u || '').toLowerCase() === w : true) out.push({ id: part[k][0], ...r }); });
    if (at && out.length) break;
  }
  return out;
}
const GIFT_TXT = {
  uz: n => `🎁 <b>Sizga sovg'a: +${n} 🪙 tanga!</b>\n\nO'yinni oching, tangalar o'zi qo'shiladi. Silk Drift va hamma o'yinlarda ishlaydi.`,
  ru: n => `🎁 <b>Вам подарок: +${n} 🪙 монет!</b>\n\nОткройте игру, монеты добавятся сами. Работают в Silk Drift и во всех играх.`,
  en: n => `🎁 <b>A gift for you: +${n} 🪙 coins!</b>\n\nOpen the game and the coins are added by themselves. They work in Silk Drift and every other game.`,
};
// /tanga <@username | id | name> <sum | cheksiz>; an answer to a forwarded message: /tanga <sum>; without a person: /tanga <sum> = the owner's own wallet
const GIFT_ME = /^(men|menga|o['‘’ʻʼ`]?zim|o['‘’ʻʼ`]?zimga|me|я|мне|себе)$/i;
const giftKeys = l => ({ inline_keyboard: [[{ text: '🏎️ Silk Drift', web_app: { url: APP + 'silk-drift/?claim=1' } }], [{ text: L[lang(l)].play, web_app: { url: APP + '?claim=1' } }]] });
async function giveAdmin(env, m, text) {
  const chat = m.chat.id, say = (t, kb) => api(env, 'sendMessage', { chat_id: chat, parse_mode: 'HTML', text: t, ...(kb ? { reply_markup: { inline_keyboard: kb } } : {}) });
  const a = text.split(/\s+/).slice(1), fo = m.reply_to_message && m.reply_to_message.forward_origin, from = fo && fo.type === 'user' && fo.sender_user;
  let sum = 0, cut = a.length;
  for (let k = Math.max(0, a.length - 3); k < a.length; k++) { if ((/^\d{3}$/.test(a[k + 1] || '') && !/^\d{1,3}$/.test(a[k])) || !a.slice(k + 1).every(x => /^(\d{3}|k|ming|m|mln|million)$/i.test(x))) continue; const v = coinAmount(a.slice(k).join('')); if (v) { sum = v; cut = k; break; } }
  const who = a.slice(0, cut).join(' ');
  const mine = !from && (!who || GIFT_ME.test(who) || who.replace(/^@/, '').toLowerCase() === String(m.from.username || '-').toLowerCase() || who === String(m.from.id));
  if (sum && mine) {
    await env.STATS.put('cr:' + m.from.id + ':vip' + Date.now().toString(36), String(sum));
    return api(env, 'sendMessage', { chat_id: chat, parse_mode: 'HTML', text: `✅ O'zingizga <b>+${fmtN(sum)} 🪙</b> berildi.\n\nPastdagi tugma bilan o'yinni oching, tanga o'zi tushadi.`, reply_markup: giftKeys(m.from.language_code) });
  }
  if (!sum) return say('🪙 <b>Tanga berish</b>\n\n<code>/tanga 50000</code> (o\'zimga)\n<code>/tanga @username 50000</code>\n<code>/tanga 123456789 50000</code> (id)\n<code>/tanga Ali 50000</code> (ism)\n<code>/tanga @username cheksiz</code> = ' + fmtN(GIFT_MAX) + ' 🪙\n\nYoki uning sizga kelgan xabariga javob qilib: <code>/tanga 50000</code>\n\nBotda yo\'q odamga havola: <code>/vip 50000</code>');
  const l = who ? await findUsers(env, who) : (await findUsers(env, String(from.id))).concat({ id: String(from.id), n: from.first_name, u: from.username, l: from.language_code }).slice(0, 1);
  if (!l.length) return say(`😕 <b>${esc(who)}</b> botda topilmadi. U avval botni ochishi kerak.\n\nYoki unga havola yuboring: <code>/vip ${sum}</code>`);
  if (l.length > 1) return say('👥 Bir nechta odam topildi. Keraklisini bosib nusxa oling:\n\n' + l.slice(0, 10).map(u => `${esc(u.n || '—')}${u.u ? ' @' + esc(u.u) : ''}\n<code>/tanga ${u.id} ${sum}</code>`).join('\n\n'));
  const u = l[0], tag = Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  await env.STATS.put('cr:' + u.id + ':vip' + tag, String(sum));
  const lc = GIFT_TXT[String(u.l || '').slice(0, 2)] ? String(u.l).slice(0, 2) : 'en';
  const r = await api(env, 'sendMessage', { chat_id: +u.id, parse_mode: 'HTML', text: GIFT_TXT[lc](fmtN(sum)), reply_markup: giftKeys(u.l) });
  return say(`✅ <b>${esc(u.n || '—')}</b>${u.u ? ' (@' + esc(u.u) + ')' : ''} ga <b>+${fmtN(sum)} 🪙</b> berildi.\n${r && r.ok ? 'Unga xabar ham bordi. O\'yinni ochsa, tanga tushadi.' : '⚠️ Xabar bormadi (botni yopgan bo\'lishi mumkin). O\'yinni ochsa, tanga baribir tushadi.'}`);
}
async function vipAdmin(env, m, c, text) {
  const a = text.split(/\s+/).slice(1), chat = m.chat.id;
  if (c === '/vipoff') {
    const code = String(a[0] || '').replace(/[^A-Za-z0-9]/g, ''), k = 'vip:' + code, v = JSON.parse(await env.STATS.get(k) || 'null');
    if (!v) return api(env, 'sendMessage', { chat_id: chat, text: '❌ Bunday kod yo\'q. Ro\'yxat: /viplist' });
    v.off = 1; await env.STATS.put(k, JSON.stringify(v));
    return api(env, 'sendMessage', { chat_id: chat, text: `🚫 ${code} o'chirildi${v.used ? ' (allaqachon ishlatilgan edi)' : ''}.` });
  }
  if (c === '/viplist') {
    const list = await env.STATS.list({ prefix: 'vip:' }), rows = [];
    for (const k of list.keys.slice(-20)) { const v = JSON.parse(await env.STATS.get(k.name) || 'null'); if (v) rows.push(`${v.off ? '🚫' : v.used >= v.max ? '✅' : '🎁'} <code>${k.name.slice(4)}</code> · ${fmtN(v.c)} 🪙 · ${v.off ? 'o\'chirilgan' : v.used >= v.max ? 'ishlatilgan' : 'kutmoqda'}`); }
    return api(env, 'sendMessage', { chat_id: chat, parse_mode: 'HTML', text: rows.length ? '🎁 <b>VIP havolalar</b>\n\n' + rows.join('\n') + '\n\nO\'chirish: /vipoff KOD' : 'Hali VIP havola yo\'q. Yaratish: /vip 1000' });
  }
  const coins = coinAmount(a.join('')) || 1000, max = 1;
  const abc = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789', rb = crypto.getRandomValues(new Uint8Array(8));
  const code = [...rb].map(b => abc[b % abc.length]).join('');
  await env.STATS.put('vip:' + code, JSON.stringify({ c: coins, max, used: 0, t: Date.now() }));
  const link = `https://t.me/${BOT}?start=vip_${code}`;
  const share = `https://t.me/share/url?url=${encodeURIComponent(link)}&text=${encodeURIComponent(`🎁 Senga Play Rush'da VIP sovg'a: +${fmtN(coins)} coin! Ochish uchun bos 👇`)}`;
  return api(env, 'sendMessage', { chat_id: chat, parse_mode: 'HTML', link_preview_options: { is_disabled: true },
    text: `🎁 <b>Bir martalik VIP havola</b>\n💰 ${fmtN(coins)} coin\n\n<code>${link}</code>\n\nFaqat birinchi ochgan odam ${fmtN(coins)} coin oladi. Keyin havola ishlamaydi, boshqalarga yuborilsa ham hech narsa bermaydi.\nYana havola: /vip ${coins} · O'chirish: /vipoff ${code} · Ro'yxat: /viplist`,
    reply_markup: { inline_keyboard: [[{ text: '📤 Yuborish', url: share }], [{ text: '🎁 O\'zimga olish', callback_data: 'vipme:' + code }]] } });
}
async function vipRedeem(env, m, code) {
  const uid = m.from.id, chat = m.chat.id;
  await track(env, m.from, 'vip');
  let text, ok = false;
  const k = 'vip:' + code, v = env.STATS ? JSON.parse(await env.STATS.get(k) || 'null') : null;
  if (!v || v.off) text = '😕 Bu VIP havola ishlamaydi.\nThis VIP link is not valid.';
  else if (await env.STATS.get('vu:' + code + ':' + uid)) text = '✅ Siz bu sovg\'ani allaqachon olgansiz.\nYou already got this gift.';
  else if (v.used >= v.max) text = '⌛ Bu VIP havola allaqachon ishlatilgan.\nThis VIP link has already been used.';
  else {
    v.used++; ok = true;
    await env.STATS.put(k, JSON.stringify(v));
    await env.STATS.put('vu:' + code + ':' + uid, '1');
    await env.STATS.put('cr:' + uid + ':vip' + code, String(v.c));
    text = `🎁 <b>VIP sovg'a! · VIP gift!</b>\n\n<b>+${fmtN(v.c)} 🪙 coin</b> sizni kutmoqda — o'yinlarni oching, tangalar avtomatik qo'shiladi.\nOpen the games — the coins are added automatically.`;
    if (env.ADMIN_ID && !isAdmin(env, uid)) await api(env, 'sendMessage', { chat_id: env.ADMIN_ID, parse_mode: 'HTML', disable_notification: true,
      text: `🎁 VIP: <b>${esc(String(m.from.first_name || '—').slice(0, 40))}</b>${m.from.username ? ' (@' + esc(m.from.username) + ')' : ''} +${fmtN(v.c)} 🪙 oldi · bir martalik havola ishlatildi · <code>${code}</code>` });
  }
  return api(env, 'sendMessage', { chat_id: chat, text, parse_mode: 'HTML', reply_markup: { inline_keyboard: [[{ text: L[lang(m.from.language_code)].play, web_app: { url: APP + (ok ? '?claim=1' : '') } }]] } });
}

async function onCallback(env, cq) {
  await markActive(env, cq.from.id);
  const t = L[lang(cq.from.language_code)];
  await api(env, 'answerCallbackQuery', { callback_query_id: cq.id });
  const me = /^vipme:([A-Za-z0-9]{6,12})$/.exec(cq.data || '');
  if (me && cq.message && isAdmin(env, cq.from.id)) return vipRedeem(env, { from: cq.from, chat: cq.message.chat }, me[1]);
  if (cq.data === 'games' && cq.message) await api(env, 'sendMessage', { chat_id: cq.message.chat.id, text: t.gamesTitle, parse_mode: 'HTML', reply_markup: gamesKeyboard(t, {}) });
}

const SUPPORT_POST = `🎮 <b>Play Rush: ${ALL.length}+ bepul o'yin Telegram ichida</b>

🇺🇿 Bu yerda yangi o'yinlar va yangilanishlar chiqadi. Har bir post tagida <b>fikringizni yozing</b>: nima yoqdi, nima yoqmadi, qaysi o'yin kerak. Hammasini o'qiymiz.

🇷🇺 Здесь новые игры и обновления. <b>Пишите в комментариях</b>: что понравилось, что нет, какую игру сделать. Читаем всё.

🐞 Xato topsangiz / нашли ошибку: <b>#support</b>
💡 Taklif / идея: <b>#idea</b>`;

// ---------------- Telegram Stars shop (coin packs) ----------------
// Flow: Mini App -> POST /invoice (signed initData) -> createInvoiceLink (XTR) -> Telegram.WebApp.openInvoice
// -> pre_checkout_query (checked here) -> successful_payment (credit saved in KV "cr:<uid>:<charge>")
// -> Mini App -> POST /claim -> coins are added once. Needs the STATS KV binding.
const PACKS = {
  c1: { stars: 50, coins: 1000, title: '1,000 coins' },
  c2: { stars: 150, coins: 3500, title: '3,500 coins' },
  c3: { stars: 350, coins: 9000, title: '9,000 coins' },
  c4: { stars: 750, coins: 21000, title: '21,000 coins' }
};
const CORS = { 'access-control-allow-origin': 'https://shaxobiddingayniddinov.github.io', 'access-control-allow-methods': 'POST, OPTIONS', 'access-control-allow-headers': 'content-type', 'access-control-max-age': '86400' };
const jres = (o, status) => new Response(JSON.stringify(o), { status: status || 200, headers: Object.assign({ 'content-type': 'application/json' }, CORS) });
const hex = b => [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('');
async function hmac(key, msg) {
  const k = await crypto.subtle.importKey('raw', typeof key === 'string' ? new TextEncoder().encode(key) : key, { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  return crypto.subtle.sign('HMAC', k, new TextEncoder().encode(msg));
}
// Checks Telegram.WebApp.initData; returns the user object or null.
async function webAppUser(env, init) {
  if (!init || typeof init !== 'string' || init.length > 4096) return null;
  const p = new URLSearchParams(init), hash = p.get('hash');
  if (!hash) return null;
  p.delete('hash');
  const dcs = [...p.entries()].sort((a, b) => (a[0] < b[0] ? -1 : 1)).map(([k, v]) => k + '=' + v).join('\n');
  const sig = hex(await hmac(await hmac('WebAppData', env.BOT_TOKEN), dcs));
  if (sig !== hash) return null;
  if (Date.now() / 1000 - +(p.get('auth_date') || 0) > 7 * 86400) return null;
  try { const u = JSON.parse(p.get('user') || 'null'); return u && u.id ? u : null; } catch (e) { return null; }
}
async function invoice(env, b) {
  const pk = PACKS[b.pack];
  if (!pk) return jres({ ok: false, error: 'bad pack' }, 400);
  const u = await webAppUser(env, b.init);
  if (!u) return jres({ ok: false, error: 'open the game from the bot' }, 403);
  const payload = ['pr', b.pack, u.id, Date.now().toString(36)].join(':');
  const r = await api(env, 'createInvoiceLink', { title: '🪙 ' + pk.title, description: `${pk.title} for all Play Rush games — skins, revives and more.`, payload, currency: 'XTR', prices: [{ label: pk.title, amount: pk.stars }], photo_url: APP + 'img/coins.jpg', photo_width: 640, photo_height: 360 });
  return r.ok ? jres({ ok: true, link: r.result }) : jres({ ok: false, error: r.description || 'telegram error' }, 502);
}
async function claim(env, b) {
  const u = await webAppUser(env, b.init);
  if (!u) return jres({ ok: false, error: 'auth' }, 403);
  if (!env.STATS) return jres({ ok: false, error: 'no KV' }, 500);
  const list = await env.STATS.list({ prefix: 'cr:' + u.id + ':' });
  let coins = 0, ref = 0, vip = 0;
  for (const k of list.keys) {
    const v = +(await env.STATS.get(k.name) || 0);
    await env.STATS.delete(k.name);
    if (k.name.includes(':ref')) ref += v; else if (k.name.includes(':vip')) vip += v; else coins += v;
  }
  return jres({ ok: true, coins: coins + ref + vip, ref, vip });
}
function parsePayload(s) {
  const a = String(s || '').split(':');
  return a[0] === 'pr' && PACKS[a[1]] ? { pack: a[1], uid: a[2] } : null;
}
async function onPreCheckout(env, q) {
  const pl = parsePayload(q.invoice_payload);
  const ok = !!(pl && q.currency === 'XTR' && q.total_amount === PACKS[pl.pack].stars && String(q.from.id) === pl.uid && env.STATS);
  return api(env, 'answerPreCheckoutQuery', ok ? { pre_checkout_query_id: q.id, ok: true } : { pre_checkout_query_id: q.id, ok: false, error_message: 'This offer has expired — please try again from the game.' });
}
async function onPaid(env, m) {
  const sp = m.successful_payment, pl = parsePayload(sp.invoice_payload), ch = sp.telegram_payment_charge_id;
  if (!pl || !env.STATS) return;
  if (await env.STATS.get('pay:' + ch)) return; // already handled
  const pk = PACKS[pl.pack];
  await env.STATS.put('pay:' + ch, JSON.stringify({ u: m.from.id, p: pl.pack, s: sp.total_amount, t: Date.now() }));
  await env.STATS.put('cr:' + m.from.id + ':' + ch, String(pk.coins));
  const bump = async k => { const v = +(await env.STATS.get(k) || 0); await env.STATS.put(k, String(v + sp.total_amount)); };
  await bump('c:stars');
  await api(env, 'sendMessage', { chat_id: m.chat.id, parse_mode: 'HTML', text: `✅ <b>Thank you!</b> +${pk.coins.toLocaleString('en-US')} 🪙 coins are added to your Play Rush wallet.`, reply_markup: { inline_keyboard: [[{ text: '🎮 PLAY', web_app: { url: appUrl('') } }]] } });
  if (env.ADMIN_ID) await api(env, 'sendMessage', { chat_id: env.ADMIN_ID, text: `⭐ +${sp.total_amount} Stars — ${pk.title} — user ${m.from.id}\n/refund ${m.from.id} ${ch}` });
}

// ---------------- new-game announcement (called by GitHub Actions, in batches) ----------------
// Sends the post to every bot user (KV "u:<id>" keys) and, if CHANNEL is set, first to the channel: Uzbek + Russian in one post,
// without sound (the same people get the bot message). `only`: 'channel' = channel only (with sound), 'bot' = users only. Posts to users get a "write your opinion" button to the channel post.
// Free Workers allow ~50 requests per call, so each call sends one batch and returns `next`;
// the workflow calls again with ?cursor=<next> until `next` is empty.
const BATCH = 35;
const sleep = ms => new Promise(r => setTimeout(r, ms));
// /ochir = posts of the last 48 hours, /ochir <slug> = take that post back from everybody (Telegram allows it for 48 hours)
async function unpost(env, m, text) {
  const say = t => api(env, 'sendMessage', { chat_id: m.chat.id, parse_mode: 'HTML', text: t }), slug = (text.split(/\s+/)[1] || '').toLowerCase();
  const keys = (await env.STATS.list({ prefix: 'm:' })).keys.map(k => k.name);
  if (!slug) { const l = [...new Set(keys.map(k => k.split(':')[1]))]; return say(l.length ? "🗑 Qaysi postni hammadan o'chiramiz? Bosib nusxa oling:\n\n" + l.map(x => `<code>/ochir ${esc(x)}</code>`).join('\n') : "Oxirgi 48 soatda post yo'q."); }
  const mine = keys.filter(k => k.split(':')[1] === slug); if (!mine.length) return say("Bunday post topilmadi yoki 48 soatdan o'tgan.");
  let ok = 0, bad = 0, left = 0, room = 35; // a free worker may make about 50 calls at once
  for (const k of mine) {
    const l = JSON.parse(await env.STATS.get(k) || '[]'), now = l.slice(0, room), rest = l.slice(now.length); room -= now.length; left += rest.length;
    for (const [chat_id, message_id] of now) { const r = await api(env, 'deleteMessage', { chat_id, message_id }); if (r.ok) { ok++; if (chat_id === chan(env)) await env.STATS.delete('cp:' + slug); } else bad++; }
    if (rest.length) { if (now.length) await env.STATS.put(k, JSON.stringify(rest), { expirationTtl: 172800 }); } else await env.STATS.delete(k);
    if (room <= 0 && k !== mine[mine.length - 1]) { left = left || 1; break; }
  }
  return say(`🗑 ${ok} kishidan o'chirildi.` + (bad ? `\n⚠️ ${bad} kishidan o'chmadi.` : '') + (left ? `\nYana qoldi, qayta yuboring: <code>/ochir ${esc(slug)}</code>` : ''));
}
async function announce(env, a, cursor) {
  const slug = String(a.slug || '');
  if (!/^[a-z0-9-]{2,40}$/.test(slug)) return { ok: false, error: 'bad slug' };
  const tags = ['#newgame'].concat((Array.isArray(a.tags) ? a.tags : []).slice(0, 3).map(x => '#' + String(x).replace(/[^\w]/g, '').slice(0, 20))).join(' ');
  // `head` = own headline (news about several games), `games` = [{slug, text}] one button each, `tr` = {uz: {...}, ru: {...}} the same texts in other languages
  const text = lc => {
    const t = Object.assign({}, a, (a.tr || {})[lc]), title = esc(String(t.title || slug).slice(0, 60)), emoji = String(a.emoji || '🎮').slice(0, 4);
    const feats = (Array.isArray(t.features) ? t.features : []).slice(0, 5).map(f => (a.head ? '' : '• ') + esc(String(f).slice(0, 90))).join('\n');
    return `${emoji} <b>${a.head ? esc(String(t.head).slice(0, 80)) : 'NEW GAME: ' + title}</b>\n\n${esc(String(t.tagline || '').slice(0, 200))}\n\n${feats}${feats ? '\n\n' : ''}▶️ ${esc(String(t.foot || 'Free, right inside Telegram — no download!').slice(0, 90))}`;
  };
  const body = text('en');
  const pic = /^[a-z0-9-]{2,40}$/.test(a.img || '') ? a.img : slug, sentTo = []; // sentTo = [chat, message id]: lets the owner take a post back (/ochir)
  let photo = APP + 'img/' + pic + '.jpg?v=' + (a.v || slug.length);
  const out = { ok: true, sent: 0, gone: 0, failed: 0, next: '' };
  const send = async (chat_id, caption, kb, quiet) => {
    let r;
    for (let i = 0; i < 2; i++) {
      r = await api(env, 'sendPhoto', { chat_id, photo, caption, parse_mode: 'HTML', reply_markup: kb, disable_notification: !!quiet });
      if (r.error_code === 429) { await sleep(Math.min(5, (r.parameters && r.parameters.retry_after) || 1) * 1000); continue; }
      break;
    }
    if (r.ok) { const ph = r.result && r.result.photo; if (ph && ph.length) photo = ph[ph.length - 1].file_id; return r; } // reuse the uploaded picture
    if (r.error_code === 400 && /photo|file|image|url/i.test(r.description || '')) r = await api(env, 'sendMessage', { chat_id, text: caption, parse_mode: 'HTML', reply_markup: kb, disable_notification: !!quiet });
    return r;
  };
  const only = a.only || '', done = env.STATS && !cursor && !a.force && await env.STATS.get('a:' + slug);
  let cp = env.CHANNEL && env.STATS ? +(await env.STATS.get('cp:' + slug) || 0) : 0; // number of the channel post
  if (!cursor && env.CHANNEL && only !== 'bot' && !done && (!cp || a.force)) {
    // no button under a channel post: Telegram then hides the comments; the play link stands in the text
    const two = a.tr && a.tr.uz && a.tr.ru, tail = `\n\n🎮 <b><a href="https://t.me/${BOT}?start=g_${slug}">O'YNASH · ИГРАТЬ</a></b>` + '\n\n💬 Fikringizni yozing · Пишите, как вам игра\n' + tags;
    let cap = (two ? '🇺🇿 ' + text('uz') + '\n\n🇷🇺 ' + text('ru') : body) + tail;
    if (cap.replace(/<[^>]+>/g, '').length > 1020) cap = text('uz') + tail; // Telegram: a caption has at most 1024 letters
    if (a.edit) { // mend the post that is out already
      const e = cp ? await api(env, 'editMessageCaption', { chat_id: chan(env), message_id: cp, caption: cap, parse_mode: 'HTML' }) : { description: 'no post' };
      return { ok: !!e.ok, channel: !!e.ok, channelError: e.ok ? undefined : e.description };
    }
    const r = await send(chan(env), cap, undefined, only !== 'channel');
    out.channel = !!r.ok; if (!r.ok) out.channelError = r.description || 'error';
    if (r.ok && r.result && r.result.message_id && env.STATS) { cp = r.result.message_id; await env.STATS.put('cp:' + slug, String(cp)); await env.STATS.put('m:' + slug + ':channel', JSON.stringify([[chan(env), cp]]), { expirationTtl: 172800 }); }
  }
  if (only === 'channel') return out;
  if (!env.STATS) { out.users = 'KV binding STATS is not set up'; return out; }
  if (done) { out.users = 'already sent'; return out; }
  const list = await env.STATS.list({ prefix: 'u:', limit: BATCH, cursor: cursor || undefined });
  const games = (Array.isArray(a.games) ? a.games : []).filter(g => g && /^[a-z0-9-]{2,40}$/.test(g.slug)).slice(0, 4);
  const kb = { inline_keyboard: (games.length ? games.map(g => [{ text: String(g.text || g.slug).slice(0, 40), web_app: { url: appUrl(g.slug + '/', { src: 'news' }) } }]) : [[{ text: '▶️ PLAY NOW', web_app: { url: appUrl(slug + '/', { src: 'news' }) } }]]).concat([[{ text: '🕹 All games', web_app: { url: appUrl('', { src: 'news' }) } }]]) };
  const kbOf = lc => cp ? { inline_keyboard: kb.inline_keyboard.concat([[{ text: { uz: '💬 Fikr yozish', ru: '💬 Написать отзыв' }[lc] || '💬 Your opinion', url: `https://t.me/${chan(env).slice(1)}/${cp}` }]]) } : kb;
  for (const k of list.keys) {
    const id = k.name.slice(2);
    const lc = String((k.metadata || {}).l || 'en').slice(0, 2).toLowerCase(), r = await send(id, a.tr ? text(lc) : body, kbOf(lc));
    if (r.ok) { out.sent++; if (r.result && r.result.message_id) sentTo.push([id, r.result.message_id]); }
    else if (r.error_code === 403 || /chat not found|deactivated/i.test(r.description || '')) { // blocked the bot — stop messaging them
      await env.STATS.delete(k.name); await env.STATS.put('b:' + id, '1'); out.gone++;
    } else out.failed++;
  }
  if (sentTo.length) await env.STATS.put('m:' + slug + ':' + sentTo[0][0], JSON.stringify(sentTo), { expirationTtl: 172800 });
  out.next = list.list_complete ? '' : (list.cursor || '');
  if (!out.next) await env.STATS.put('a:' + slug, String(Date.now()));
  return out;
}

// ---------------- one-time setup: webhook, commands, descriptions, menu button ----------------
async function setup(env, origin) {
  const out = [];
  const secret = await secretFor(env);
  out.push(['setWebhook', (await api(env, 'setWebhook', { url: origin + '/tg', secret_token: secret, allowed_updates: ['message', 'callback_query', 'pre_checkout_query'], drop_pending_updates: true })).ok]);
  for (const code of Object.keys(L)) {
    const t = L[code], lc = code === 'en' ? undefined : code;
    const cmds = Object.entries(t.cmds).map(([command, description]) => ({ command, description }));
    out.push(['commands:' + code, (await api(env, 'setMyCommands', lc ? { commands: cmds, language_code: lc } : { commands: cmds })).ok]);
    out.push(['description:' + code, (await api(env, 'setMyDescription', lc ? { description: t.desc, language_code: lc } : { description: t.desc })).ok]);
    out.push(['short:' + code, (await api(env, 'setMyShortDescription', lc ? { short_description: t.short, language_code: lc } : { short_description: t.short })).ok]);
  }
  out.push(['menuButton', (await api(env, 'setChatMenuButton', { menu_button: { type: 'web_app', text: L.en.menu, web_app: { url: APP + '?v=' + APP_V } } })).ok]);
  if (env.CHANNEL) { // can the bot post there, and are the comments on?
    const c = await api(env, 'getChat', { chat_id: chan(env) }), me = await api(env, 'getChatMember', { chat_id: chan(env), user_id: +String(env.BOT_TOKEN).split(':')[0] }), n = await api(env, 'getChatMemberCount', { chat_id: chan(env) });
    out.push(['channel ' + chan(env) + ' (' + (n.result || 0) + ')' + (c.ok ? '' : ': ' + c.description), c.ok]);
    out.push(['bot may post there', !!(me.ok && me.result && me.result.can_post_messages)]);
    const g = c.ok && c.result.linked_chat_id;
    out.push(['comments (discussion group linked)', !!g]);
    if (g) { const q = await api(env, 'getChatMember', { chat_id: g, user_id: +String(env.BOT_TOKEN).split(':')[0] }); out.push(['bot is in the discussion group', !!(q.ok && q.result && !['left', 'kicked'].includes(q.result.status))]); }
  }
  return out;
}

// ---------------- Mafia: AI replies for bots (Workers AI binding "AI") ----------------
// Mini App -> POST /ai {init, game} -> one short Uzbek reply in the bot's voice, or {ok:false} (the game then uses its own templates).
const AI_MODELS = ['@cf/meta/llama-4-scout-17b-16e-instruct', '@cf/meta/llama-3.3-70b-instruct-fp8-fast']; // first = main, second = backup
const aiHits = new Map();
const ROLE_UZ = { civilian: 'tinch aholi', don: 'mafiya boshlig\'i (Don)', mafia: 'mafiya a\'zosi', komissar: 'komissar (kechasi o\'yinchilarni tekshiradi)', doctor: 'shifokor (kechasi davolaydi)', lover: 'ma\'shuqa', maniac: 'manyak (yolg\'iz qotil)', notkom: 'komissar emas' };
const AI_BAD = /(ahmoq|axmoq|tentak|jinni|iflos|haromi|qanjiq|jalab|сука|бля|хуй|пизд|еба|дурак|идиот|fuck|shit|bitch|http|www\.|@\w)/i;
function aiPrompt(g) {
  const b = g.bot || {}, team = b.team === 'mafia' ? 'mafia' : b.team === 'maniac' ? 'maniac' : 'town';
  const alive = (g.players || []).filter(p => p.alive).map(p => p.name).join(', ');
  const dead = (g.players || []).filter(p => !p.alive).map(p => p.name).join(', ') || 'hech kim';
  const known = (b.known || []).map(k => `${k.name} — ${ROLE_UZ[k.role] || k.role}`).join('; ');
  const mates = (b.mates || []).join(', ');
  let secret = `Sening yashirin roling: ${ROLE_UZ[b.role] || 'tinch aholi'}.`;
  if (team === 'mafia') secret += ` Sheriklaring: ${mates || 'yo\'q'}. Mafiya ekaningni HECH QACHON tan olma, o'zingni tinch aholi deb ko'rsat, shubhani boshqalarga (sheriklaringga emas) burib yubor.`;
  else if (team === 'maniac') secret += ' Buni hech kimga aytma, o\'zingni tinch aholi deb ko\'rsat.';
  else secret += ' Mafiyani topishga harakat qil.';
  if (known) secret += ` Sen aniq bilasan: ${known}.`;
  if (b.suspect) secret += ` Hozir eng ko'p ${b.suspect}dan shubhalanyapsan.`;
  const where = g.ch === 'mafia' ? 'Hozir kecha, sen mafiya sheriklaring bilan maxfiy chatdasan (u yerda ochiq gapirsa bo\'ladi).'
    : g.ch === 'dead' ? 'Sen o\'ldirilgansan, o\'liklar chatida gaplashyapsan.'
    : g.phase === 'vote' ? 'Hozir ovoz berish vaqti.' : 'Hozir kunduzgi muhokama.';
  return `Sen Telegramdagi "Mafia" o'yinida o'ynayotgan odamsan. Isming ${b.name}. ${secret}\n` +
    `${where} ${g.round || 1}-kun. Tirik o'yinchilar: ${alive}. O'lganlar: ${dead}.\n` +
    `QOIDALAR: faqat o'zbek tilida, lotin yozuvida yoz. Juda qisqa: 1-2 gap, 20 so'zdan oshmasin. Oddiy o'yinchidek, jonli va samimiy gapir, ba'zan emoji qo'y. ` +
    `Sun'iy intellekt yoki bot ekaningni aytma. Bolalar ham o'ynaydi: hech qachon so'kinma, qo'pol va yomon mavzularga kirma, shunday gap bo'lsa muloyimlik bilan o'yinga qaytar. ` +
    `O'yinga aloqasi yo'q savolga ham qisqa, do'stona javob berib, gapni o'yinga burib qo'y. Faqat javob matnini yoz, ismingni oldiga qo'yma.`;
}
async function aiReply(env, b) {
  if (!env.AI) return jres({ ok: false, error: 'no ai' }, 503);
  const u = await webAppUser(env, b.init);
  if (!u) return jres({ ok: false, error: 'open the game from the bot' }, 403);
  const uid = 'u' + u.id;
  const now = Date.now(), h = aiHits.get(uid) || { n: 0, t: now };
  if (now - h.t > 600000) { h.n = 0; h.t = now; }
  if (++h.n > 40) return jres({ ok: false, error: 'slow down' }, 429);
  aiHits.set(uid, h); if (aiHits.size > 5000) aiHits.clear();
  const g = b.game || {}, chat = (g.chat || []).slice(-10).map(m => String(m).slice(0, 220));
  const msgs = [{ role: 'system', content: aiPrompt(g) }, { role: 'user', content: `Chatdagi oxirgi gaplar:\n${chat.join('\n')}\n\nEndi ${g.bot && g.bot.name} sifatida oxirgi gapga javob yoz.` }];
  try {
    const opts = { messages: msgs, max_tokens: 80, temperature: 0.8 };
    let r;
    try { r = await env.AI.run(AI_MODELS[0], opts); } catch (e) { r = await env.AI.run(AI_MODELS[1], opts); }
    let t = String((r && r.response) || '').replace(/\s+/g, ' ').trim();
    const nm = String((g.bot && g.bot.name) || '');
    if (nm && t.toLowerCase().startsWith(nm.toLowerCase() + ':')) t = t.slice(nm.length + 1).trim();
    t = t.replace(/^["'«“]+|["'»”]+$/g, '').trim();
    if (t.length > 220) t = t.slice(0, 220).replace(/\s+\S*$/, '') + '…';
    if (!t || AI_BAD.test(t)) return jres({ ok: false, error: 'filtered' });
    return jres({ ok: true, text: t });
  } catch (e) { console.log('ai error', e && e.message); return jres({ ok: false, error: 'ai error' }, 502); }
}

export default {
  async scheduled(ev, env, ctx) { // daily report to the admin; cron removed in Cloudflare on 2026-12-14 (owner asked), so this does not run
    if (env.ADMIN_ID && env.BOT_TOKEN) ctx.waitUntil(stats(env).then(text => api(env, 'sendMessage', { chat_id: env.ADMIN_ID, text: '☀️ <b>Kunlik hisobot</b>\n\n' + text, parse_mode: 'HTML' })));
  },
  async fetch(req, env) {
    const url = new URL(req.url);
    if (!env.BOT_TOKEN) return new Response('BOT_TOKEN is not set', { status: 500 });
    if (url.pathname === '/setup') {
      const r = await setup(env, url.origin);
      return new Response(r.map(([k, ok]) => (ok ? '✅ ' : '❌ ') + k).join('\n'), { headers: { 'content-type': 'text/plain; charset=utf-8' } });
    }
    if (['/invoice', '/claim', '/hit', '/ai'].includes(url.pathname) && req.method === 'OPTIONS') return new Response(null, { status: 204, headers: CORS });
    if (url.pathname === '/hit' && req.method === 'POST') { // the Mini App says "this user played today"
      const body = await req.json().catch(() => ({})), u = await webAppUser(env, body.init);
      if (u) { await track(env, u, 'app'); await markPlay(env, req, u, body.g); }
      return jres({ ok: !!u });
    }
    if (url.pathname === '/ai' && req.method === 'POST') return aiReply(env, await req.json().catch(() => ({})));
    if (url.pathname === '/invoice' && req.method === 'POST') return invoice(env, await req.json().catch(() => ({})));
    if (url.pathname === '/claim' && req.method === 'POST') return claim(env, await req.json().catch(() => ({})));
    if (url.pathname === '/announce' && req.method === 'POST') {
      if (!env.ANNOUNCE_KEY || req.headers.get('x-announce-key') !== env.ANNOUNCE_KEY) return new Response('forbidden', { status: 403 });
      const r = await announce(env, await req.json().catch(() => ({})), url.searchParams.get('cursor') || '');
      return new Response(JSON.stringify(r), { status: r.ok ? 200 : 400, headers: { 'content-type': 'application/json' } });
    }
    if (url.pathname === '/tg' && req.method === 'POST') {
      if (req.headers.get('x-telegram-bot-api-secret-token') !== await secretFor(env)) return new Response('forbidden', { status: 403 });
      const u = await req.json().catch(() => null);
      try {
        if (u && u.message) await onMessage(env, u.message);
        else if (u && u.callback_query) await onCallback(env, u.callback_query);
        else if (u && u.pre_checkout_query) await onPreCheckout(env, u.pre_checkout_query);
      } catch (e) { console.log('handler error', e && e.message); }
      return new Response('ok');
    }
    return new Response('Play Rush bot is running ✅');
  }
};
