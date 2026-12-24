# Play Rush — project memory for Claude

## The owner
- Speaks **Uzbek**. Answer in **short, simple Uzbek**. No long explanations.
- Wants games that are **big, polished, very juicy, not pixel-looking**, with strong animations.
- When asked to "copy" a known game: build an **ORIGINAL game in that genre** (own name, art, characters, levels, look) and say so briefly. Never a 1:1 copy.
- Audience is **universal: teens 12+ and young adults 16+**. Content stays clean (no gore, no adult content), but the style must NOT be childish or baby-cute.
- Do not add more ads (ads annoy players). **No ads at all for players in Uzbekistan** (handled in `shared/pr.js`).

## What this is
Telegram Mini App game hub.
- Bot: **@PlayRushGames_bot**. Site (GitHub Pages): https://shaxobiddingayniddinov.github.io/games/
- Repo: `shaxobiddingayniddinov/games`, branch `main`. GitHub Pages deploys on push.
- Every game is one self-contained `<slug>/index.html` that loads `https://telegram.org/js/telegram-web-app.js` and `../shared/pr.js`.
- Phones' Telegram caches the hub: bot buttons open it with `?v=APP_V` (`bot/worker.js`, bump APP_V + run `/setup` if a phone still shows an old hub), and the hub reloads itself once per session when the live page has more game cards.
- `index.html` = the hub (daily reward, invite banner, missions, featured, "All games" grid). Covers live in `img/<slug>.jpg` (640x360 JPEG).
- `shared/battery.js` (2026-12-18): battery saver loaded **before** `pr.js` in every game page (Gota: before its three bundle). It wraps `requestAnimationFrame`: full fps while the screen is touched or a key is held, ~30 fps after 8 s with no input, ~10 fps after 2 min. Games must move by elapsed time (dt from the rAF timestamp), not per frame. Every new game page includes `<script src="../shared/battery.js"></script>` before `pr.js`; a game can opt out with `window.PR_FULL_FPS=true`.
- `shared/pr.js` = `window.PR`: coins wallet, `add` / `spend`, daily reward, missions `POOL` (`{id, game, ev, goal, text, reward, max?}`), `track(game, ev, n)`, `toast`, `hap`, `notify`, `share`, `get` / `set`, `showAd` / `adOn` (Adsgram, rewarded only), `shop()` (Telegram Stars coin shop), `claimStars`.
- Good recent templates for new games: `sand-shuttle/`, `dune-drop/`.
- `server/`: online server for Maze Clash, Coil Clash (`snake-arena`), Mafia, Gota and Rebound FC. Since 2026-12-18 it runs on **Cloudflare** as the Worker `playrush-rooms` (one Durable Object `Rooms`, named "main"), URL `wss://playrush-rooms.shaxobiddingayniddinov1234.workers.dev` (`/maze`, `/mafia`, `/gota`, `/futsal`, and `/` for Coil Clash). Entry `server/cf/rooms.js` wraps the same Node modules (`maze.js`, `mafia.js`, `gota.js`, `sim.js`; `cf/coil.js` = Coil Clash loop). Deploy: bundle with esbuild (`esbuild rooms.js --bundle --format=esm --platform=neutral --main-fields=main,module --alias:crypto=./crypto-shim.js --external:node:crypto`), then `PUT /accounts/<id>/workers/scripts/playrush-rooms` with metadata `main_module`, `compatibility_flags:["nodejs_compat"]`, binding `durable_object_namespace` ROOMS→Rooms (no `migrations` after the first upload, tag v1 already applied). The old Render service (`render.yaml`, coil-clash.onrender.com) stopped working on 2026-12-18 and is no longer used. After a deploy, a running Durable Object keeps the old code for up to ~5 minutes (deferred code update), so wait before testing live.
- Rebound FC (`rebound-fc/`, 2026-12-18): 2v2 futsal, each person controls one player (always runs; ◀ ▶ turn; PASS / SHOOT / TACKLE), walls in play. One shared sim `server/futsal-sim.js` runs offline in the page (vs bots, 6-team Street Cup, coin upgrades) and online in `server/futsal.js` (rooms of 4, bots fill empty or dropped seats, 30 Hz snapshots). The page loads it as `../server/futsal-sim.js?v=...` — bump `v` when the sim changes, and redeploy `playrush-rooms`. Bot deep link `fc_<CODE>`. v2 (2026-12-19): slower base run + SPRINT button (stamina), hold SHOOT to charge (release kicks), double-tap ◀/▶ = cut (dodges tackles), STOP toggle; MAGIC mode (quick match, cup rivals 2/4/6, online host switch `{t:'mode'}`): orbs speed, fire (KO 2 s), freeze, magnet, giant, big/small goal, ice rink, bomb ball, tornado. Online input `{t:'in',l,r,run,stop,sh}` → `F.input`.
- Chain Crew (`chain-crew/`, **v3 = full 3D, 2026-12-23**, three.js, one file): 4 climbers on one chain, third-person camera. Modes: LAVA RUSH (endless levels, 3 hearts, 4 from level 11; losing a heart puts the crew back on its best ledge), TOWER (252 m, 5 zones, flags), HARDCORE, DAILY. Controls: left stick, swipe right half = look (camera also turns by itself), JUMP, GRAB (hold = dig in / cling; next to a friend it becomes LIFT, then THROW with a landing marker; tap JUMP 3x to wriggle free), PRANK fan (shove, pie, banana, horn, steal hat; bots take revenge). PC: WASD, mouse drag, Space, Shift/F, 1-5. Code order inside the script: cfg, sim (`buildLevel`, `substep`, `crewThink`/`botThink`/`gagBot`), renderer (`buildWorld`, `Climber`, ropes, particles, `camUpdate`), events/hints, input, menu, `net`. World space: y up, yaw 0 = +z, `p.y` = feet + 0.4. The sim is host-authoritative: online uses the `/gota` rooms of `server/gota.js` with `g:'cc'` (relay only, so no server change), snapshot field `v:3`. Bot deep link `cc_<CODE>`, page `?room=CODE`. Physics rule: a friend in the air is never a floor (otherwise the crew can pull itself into the sky). `?debug` → `DBG` (`tp(i)`, `play(frames,inp)`, `M.pl[me].auto=2` = human stand-in). Balance target: stand-in wins levels 1-10 almost always, 12+ about 40%.
- Chain Crew levels (2026-12-23): the menu mode LEVELS (`CFG.m='rush'`) = 10 worlds x 10 levels, then ENDLESS mixes. `lvInfo(lv)` gives world, goal and twist from the tables `WORLDS`, `GPL`, `WM`; nothing new goes over the network (guests rebuild the level from `lv` and `seed`; snapshot field `v`). Goals (`GOAL`): lava (escape), gems (`NEED` of the `ORB` gems on side ledges, then the bell), time (`LIM` seconds), rocks (falling rocks, red rings), boss (a giant throws rocks, every 10th level). Looks 5-9 in `ZONES`: jungle, sun temple, harbour, neon city, volcano; `HAZ`/`LQ` = what rises there (swamp, quicksand, flood, acid). Newer pieces: stairs, zig, orbit, jets, holo (light bridge that blinks), totem, ribs, ship, taxi, raft. Twists `fog` and `spring` added. After 3 lost tries a level gets kinder and can be skipped (`save.fl`).
- Chain Crew machines (2026-12-24, levels 3+ and daily, not the TOWER): 7 machines that push or smash: `log` (rolls you off), `pad` (spinner, pushes with its arms), `mill` (windmill), `glove` (puncher), `press` (crusher), `ball` (wrecking ball), `fan` (wind; GRAB resists). `press`/`ball` smash a `brick` ledge that comes back. Tables: `MCH` (machines per world, brought in one by one in levels 3-7), `KNK` (how hard a blow is), `MHN` (first-time hints). Everything is a function of the clock (`uOf`, `pressUp`, `punchOut`, `fanAt`, `danger`, brick = `s.bl`), so nothing is sent over the network, but both players need the same build (snapshot `v:5`). Bots only stagger, they stay on the ledge as anchors. A clean pass pays 3 coins (`machPass`). On gem and clock levels a crew that falls 8 m below its best ledge is put back (`backUp`).
- Chain Crew scenery (2026-12-24): each world has its own floating landmarks (`FARP[z]`, 3 per world), flyers (`FLYK`/`FLYZ`: balloon, airship, car, whale, dragon), falls, smoke, beams, air particles (`MOTK`), planet and aurora at night, and small decorations on the ledges (`dress2`). `buildFar()` builds it in cheap chunks (one shader `FARM`), `farDraw(y)` shows it; it never touches the sim or the network. Lightning: `isDark(z)` says where (night twist = often; worlds 4, 7, 8, 9 = sometimes), `strike()` makes the bolt, `boltDraw`/`flashLight` light the sky, clouds, ledges, people and shadows from the side of the bolt, at most 3 strokes per flash, thunder comes later.
- Chain Crew graphics and power: quality tiers `TIER` 0-4 (phones start at 1, drop by themselves), pause menu button GRAPHICS = AUTO / BEAUTY / SAVER (`save.gq`; SAVER = 30 fps, on by itself at 20% battery where the phone tells it). `shared/battery.js` caps every game at 60 fps on 90/120 Hz screens.
- Maze Clash has two modes (menu switch, `save.race`): CLASSIC (9x9, players on opposite sides) and RACE (11x11, everyone starts on the bottom row and runs to the top, 7 walls each; start columns 2p [3,7], 4p [1,3,7,9] chosen by AI simulations). Rules engine: `server/maze-engine.js` (any board size, `S.N`, `S.race`); the page loads it as `../server/maze-engine.js?v=...` — bump `v` when the engine changes.

## Bot backend (Cloudflare Worker `playrush-bot`)
- Code: `bot/worker.js`. URL: https://playrush-bot.shaxobiddingayniddinov1234.workers.dev
- Bindings: `BOT_TOKEN` (secret), `ANNOUNCE_KEY` (secret), `ADMIN_ID` (owner's Telegram id), KV `STATS` (namespace `playrush-stats`). Daily report cron (`0 4 * * *`, 09:00 Tashkent) was **removed on 2026-12-14 at the owner's request**; do not add it back unless asked (admin `/stats` still works on demand).
- Endpoints: `/tg` webhook, `/setup` (run once after deploy changes to webhook/commands), `/announce` (GitHub Action, batched with `?cursor=`), `/invoice` + `/claim` (Stars shop, checks signed initData), `/hit` (daily active ping).
- Features: welcome + deep links (`?start=<src>`, `ref_<id>`, `g_<slug>`, `maze_<room>`), #support / #idea forwarding to admin (admin replies to the forwarded message to answer), new-game broadcast to all users, Stars payments (packs c1–c4: 50/150/350/750⭐ → 1k/3.5k/9k/21k coins), `/refund`, `/paysupport`, referral reward (+500 coins to the inviter, +200 to the friend), admin `/stats`, `/notify on|off` (new-subscriber alerts), daily report.
- `/stats` (2026-12-20) also shows real players vs 👻 (joined, never opened a game), countries and network (Cloudflare `req.cf` on `/hit`), play days and games per recent subscriber. Stored as KV **metadata** on `u:<id>` (`t,n,l,s,pr,pd,lp,c,as,g`), read with one `list('u:')`. `pr.js` sends `{init, g:<slug>}` to `/hit` once a day.
- KV keys: `u:<id>` users, `d:<YYYY-MM-DD>` day summary, `act:<day>:<id>` active, `b:<id>` blocked, `cr:<uid>:<charge|refN>` unclaimed coins, `pay:<charge>`, `a:<slug>` announced, `c:users`, `c:stars`, `cfg:notify`.
- Free KV limit is ~1000 writes/day; the report warns when it gets close (then the Workers Paid plan, $5/month, is needed).
- **Deploying the worker**: only from sessions in the cloud environment **"games"**, where the Cloudflare API token is stored (the proxy injects it for api.cloudflare.com). Upload with `PUT /accounts/<id>/workers/scripts/playrush-bot` (multipart: metadata + `worker.js`). Keep the bindings: `inherit` for BOT_TOKEN, ANNOUNCE_KEY and ADMIN_ID, plus the `kv_namespace` STATS. Test against a mocked Telegram API and KV before deploying.
- The channel (`CHANNEL` var) is **paused for now**: new-game posts go from the bot to its users.

## Announcements
New file `announce/<slug>.json` → `.github/workflows/announce.yml` → worker `/announce` → the bot messages every user once. The format is in `announce/README.md`. Repo secrets: `ANNOUNCE_URL`, `ANNOUNCE_KEY`.

## Daily automatic game
**STOPPED by the owner on 2026-12-11** (the scheduled task is disabled; do not turn it back on unless the owner asks). It was a scheduled task ("Play Rush: daily new game (this session)") that ran every day at **10:01 Tashkent** in the owner's main session (which has push access). It picked the genre from the App Store / Google Play top charts (top-downloaded, rated 4.5+, viral), builds one original game, tests it, adds the hub card, cover, missions and announce file, then pushes to `main`. Its notes are in `research/trends.md`.

## Skills
`.claude/skills/` holds 79 skills. Highlights:
- **`game-studio-review`**: run its role checklists (creative director → QA → performance) on every new game before pushing; fix every FAIL;
- game design: `game-design-fundamentals`, `onboarding-and-teaching`, `difficulty-and-balancing`, genre skills;
- feel: **`impact-recipe-web`** (8-step magic attack + 7-step gunfire + 5-step sword swipe, tested code; apply to every new game's main attack), `game-feel`, `game-feel-and-juice`, `impeccable`, `taste-skill`, Emil Kowalski's animation skills;
- engines: Phaser, PixiJS, three.js;
- video: HyperFrames;
- testing: `webapp-testing`.
- 3D game tech (2026-12-10, adapted from repos in a "game studio with Claude Code" reel; all tested): `jolt-physics-web`, `recast-navmesh-web`, `terrain-web`, `vfx-particles-web`, `voxel-world-web`, `character-animation-web`, `fast-3d-web`, `procedural-textures-web`. Each has `references/*.js` to copy into a game.

## Shared 3D libraries (load only in games that need them)
- `shared/three.min.js`: three.js r158 global build.
- `shared/jolt/jolt.min.js` + `jolt-physics.wasm.wasm`: Jolt Physics (WASM, ~900 KB gzip). `await initJolt()`.
- `shared/recast.min.js`: Recast/Detour navmesh + crowd (WASM inlined, ~240 KB gzip). `window.RecastNav`.

## Testing a game
- Run `python3 -m http.server 8790` from the repo root.
- Use Playwright `devices['iPhone 13']`, stub `telegram.org` and `sad.adsgram.ai`, and use each game's `?debug` hook.
- Require zero page errors and ~60 fps, and look at screenshots before pushing.
- Kill the server afterwards.

## Rules
- Never ask for, print or store secrets (bot token, API keys) in chat or in the repo. The owner adds them in Cloudflare or GitHub settings, or through the secure credential form.
- Commit and push to `main` when work is done. Commit messages end with the session's attribution lines and never contain model names.

## Owner feedback on quality (important)
- **Penguin Plunge (2026-12-09) was rejected by the owner**: "very low quality and no fun". It was a shallow one-mechanic endless slider built in ~25 minutes. Do NOT make games like that and do NOT use it as a template.
- Every new game must have real depth: several mechanics or variety, progression (levels, upgrades, unlocks, goals), a strong hook in the first minute and a reason to come back. Prefer rich genres (battle, strategy, puzzle with levels, party, tycoon, roguelike) over bare endless runners/sliders.
- Spend 40-50 minutes: design, build, polish graphics, animation, SFX and controls as separate passes, then test on two phone sizes and look at screenshots. If it is not clearly better than Toy Siege / Gobble Hole / Wobble Royale quality, do not push it.
- **Jelly Brigade (2026-12-10): the owner did not like the genre/approach** — "too much for small kids". Keep it in the hub (do not delete), but do not repeat its cute pastel style. Next games: genres from App Store / Google Play top-downloaded, highly rated viral hits, made for 12+ and 16+.
- **Storm Drop (2026-12-11, battle royale) was rejected by the owner**: "did not like it at all". Keep it in the hub unless the owner asks to remove it; do not repeat this kind of top-down shooter.
- Good templates: `toy-siege/`, `gobble-hole/`, `wobble-royale/`; `jelly-brigade/` only for code structure (async battle engine, balance simulator behind `?debug`), not for style.
