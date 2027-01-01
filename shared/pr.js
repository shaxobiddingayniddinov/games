// Play Rush shared meta: wallet, daily reward streak, daily missions, toasts, Telegram helpers
(function () {
  var T = null; try { T = window.Telegram && Telegram.WebApp; if (T) { T.ready(); T.expand(); T.disableVerticalSwipes && T.disableVerticalSwipes(); T.setHeaderColor && T.setHeaderColor('#0b0d12'); T.setBackgroundColor && T.setBackgroundColor('#0b0d12'); } } catch (e) {}
  var KEY = 'pr_meta_v1', D = { coins: 0, daily: { last: 0, streak: 0 }, mis: { date: 0, list: [] }, stats: {} };
  try { var s = JSON.parse(localStorage.getItem(KEY) || '{}'); for (var k in s) D[k] = s[k]; } catch (e) {}
  function save() { try { localStorage.setItem(KEY, JSON.stringify(D)); } catch (e) {} }
  function today() { var d = new Date(); return d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate(); }
  function yesterday() { var d = new Date(); d.setDate(d.getDate() - 1); return d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate(); }
  var DAILY = [50, 75, 100, 150, 200, 300, 500];
  var POOL = [
    { id: 't_blocks', game: 'tower', ev: 'block', goal: 60, text: 'Stack 60 blocks in Tower Stack', reward: 80 },
    { id: 't_perfect', game: 'tower', ev: 'perfect', goal: 15, text: 'Land 15 perfect drops', reward: 100 },
    { id: 't_score', game: 'tower', ev: 'score', goal: 30, max: 1, text: 'Build a 30-block tower', reward: 150 },
    { id: 'm_merges', game: 'merge', ev: 'merge', goal: 25, text: 'Make 25 merges in Merge Pets', reward: 80 },
    { id: 'm_tier', game: 'merge', ev: 'tier', goal: 5, max: 1, text: 'Grow a 🐱 or bigger pet', reward: 120 },
    { id: 'm_score', game: 'merge', ev: 'score', goal: 3000, max: 1, text: 'Score 3,000 in Merge Pets', reward: 150 },
    { id: 'm_chain', game: 'merge', ev: 'chain', goal: 3, text: 'Make 3 chain merges', reward: 100 },
    { id: 's_len', game: 'snake', ev: 'len', goal: 300, max: 1, text: 'Grow to 300 in Coil Clash', reward: 120 },
    { id: 's_kills', game: 'snake', ev: 'kills', goal: 3, text: 'Defeat 3 snakes in Coil Clash', reward: 150 },
    { id: 'p_games', game: 'any', ev: 'play', goal: 5, text: 'Play 5 rounds of any game', reward: 60 },
    { id: 'z_kills', game: 'zombie', ev: 'kills', goal: 150, text: 'Defeat 150 zombies in Zombie Lane', reward: 100 },
    { id: 'z_level', game: 'zombie', ev: 'level', goal: 3, max: 1, text: 'Clear level 3 in Zombie Lane', reward: 150 },
    { id: 'b_score', game: 'blocks', ev: 'score', goal: 1500, max: 1, text: 'Score 1500 in Block Burst', reward: 120 },
    { id: 'b_lines', game: 'blocks', ev: 'lines', goal: 25, text: 'Blast 25 lines in Block Burst', reward: 80 },
    { id: 't_lines', game: 'timber', ev: 'lines', goal: 20, text: 'Clear 20 lines or squares in Timber Blocks', reward: 90 },
    { id: 'x_score', game: 'hexa', ev: 'score', goal: 1200, max: 1, text: 'Score 1200 in Hexa Pop', reward: 120 },
    { id: 'a_head', game: 'archer', ev: 'headshot', goal: 3, text: 'Land 3 headshots in Stick Archer', reward: 100 },
    { id: 's_level', game: 'swing', ev: 'level', goal: 4, max: 1, text: 'Clear level 4 in Stick Swing', reward: 120 },
    { id: 'o_stage', game: 'obby', ev: 'stage', goal: 10, max: 1, text: 'Reach stage 10 in Obby Rush', reward: 120 },
    { id: 'f_score', game: 'flap', ev: 'score', goal: 25, max: 1, text: 'Score 25 in Feather Dash', reward: 120 },
    { id: 'f_perfect', game: 'flap', ev: 'perfect', goal: 10, text: 'Land 10 perfect passes in Feather Dash', reward: 100 },
    { id: 'r_score', game: 'flip', ev: 'score', goal: 30, max: 1, text: 'Score 30 in Mind Flip', reward: 120 },
    { id: 'r_combo', game: 'flip', ev: 'combo', goal: 15, max: 1, text: 'Get a 15 streak in Mind Flip', reward: 100 },
    { id: 'q_win', game: 'maze', ev: 'win', goal: 2, text: 'Win 2 matches in Maze Clash', reward: 120 },
    { id: 'n_clear', game: 'pulse', ev: 'complete', goal: 2, text: 'Complete 2 levels in Neon Pulse', reward: 120 },
    { id: 'n_try', game: 'pulse', ev: 'attempt', goal: 30, text: 'Make 30 attempts in Neon Pulse', reward: 60 },
    { id: 't_kill', game: 'turf', ev: 'kill', goal: 3, text: 'Cut 3 rivals in Turf Rush', reward: 120 },
    { id: 't_claim', game: 'turf', ev: 'claim', goal: 25, text: 'Claim land 25 times in Turf Rush', reward: 70 },
    { id: 'z_online', game: 'maze', ev: 'online', goal: 1, text: 'Play an online match in Maze Clash', reward: 120 },
    { id: 's_bus', game: 'shuttle', ev: 'bus', goal: 20, text: 'Fill 20 buses in Sand Shuttle', reward: 80 },
    { id: 's_level', game: 'shuttle', ev: 'level', goal: 3, text: 'Clear 3 levels in Sand Shuttle', reward: 100 },
    { id: 'd_clear', game: 'dune', ev: 'clear', goal: 12, text: 'Clear 12 sand lines in Dune Drop', reward: 80 },
    { id: 'd_combo', game: 'dune', ev: 'combo', goal: 1, text: 'Make a ×3 combo in Dune Drop', reward: 100 },
    { id: 'd_score', game: 'dune', ev: 'score', goal: 8000, max: true, text: 'Score 8,000 in one Dune Drop run', reward: 100 },
    { id: 'm_stars', game: 'melody', ev: 'stars3', goal: 1, text: 'Get 3 stars on a song in Melody Tap', reward: 100 },
    { id: 'm_tiles', game: 'melody', ev: 'tiles', goal: 300, text: 'Tap 300 tiles in Melody Tap', reward: 60 },
    { id: 'y_buy', game: 'tycoon', ev: 'buy', goal: 100, text: 'Buy 100 businesses in Pocket Tycoon', reward: 80 },
    { id: 'h_eat', game: 'hole', ev: 'eat', goal: 400, text: 'Gulp 400 things in Gobble Hole', reward: 80 },
    { id: 'h_win', game: 'hole', ev: 'win', goal: 1, text: 'Finish 1st in Gobble Hole', reward: 120 },
    { id: 'h_gulp', game: 'hole', ev: 'gulp', goal: 3, text: 'Swallow 3 rival holes in Gobble Hole', reward: 100 },
    { id: 'w_qual', game: 'wobble', ev: 'qualify', goal: 3, text: 'Qualify from 3 rounds in Wobble Royale', reward: 80 },
    { id: 'w_final', game: 'wobble', ev: 'final', goal: 1, text: 'Reach the final in Wobble Royale', reward: 100 },
    { id: 'w_win', game: 'wobble', ev: 'win', goal: 1, text: 'Win the crown in Wobble Royale', reward: 200 },
    { id: 'ts_win', game: 'siege', ev: 'win', goal: 2, text: 'Win 2 battles in Toy Siege', reward: 120 },
    { id: 'ts_crowns', game: 'siege', ev: 'crowns', goal: 6, text: 'Win 6 crowns in Toy Siege', reward: 100 },
    { id: 'ts_three', game: 'siege', ev: 'three', goal: 1, text: 'Get a 3-crown win in Toy Siege', reward: 150 },
    { id: 'y_manager', game: 'tycoon', ev: 'manager', goal: 2, text: 'Hire 2 managers in Pocket Tycoon', reward: 120 },
    { id: 'mf_play', game: 'mafia', ev: 'play', goal: 2, text: 'Play 2 games of Mafia', reward: 80 },
    { id: 'mf_win', game: 'mafia', ev: 'win', goal: 1, text: 'Win a game of Mafia', reward: 120 },
    { id: 'jb_wins', game: 'jelly', ev: 'win', goal: 8, text: 'Win 8 battles in Jelly Brigade', reward: 100 },
    { id: 'jb_round', game: 'jelly', ev: 'round', goal: 8, max: 1, text: 'Reach round 8 in Jelly Brigade', reward: 120 },
    { id: 'rf_kills', game: 'rift', ev: 'kill', goal: 150, text: 'Defeat 150 monsters in Riftbow', reward: 120 },
    { id: 'rf_room', game: 'rift', ev: 'room', goal: 10, max: 1, text: 'Reach the boss room in Riftbow', reward: 150 },
    { id: 'sd_kills', game: 'storm', ev: 'kill', goal: 15, text: 'Eliminate 15 rivals in Storm Drop', reward: 120 },
    { id: 'sd_top3', game: 'storm', ev: 'top3', goal: 2, text: 'Finish top 3 twice in Storm Drop', reward: 150 },
    { id: 'pp_dist', game: 'plunge', ev: 'dist', goal: 600, max: 1, text: 'Slide 600 m in Penguin Plunge', reward: 120 },
    { id: 'pp_fish', game: 'plunge', ev: 'fish', goal: 80, text: 'Catch 80 fish in Penguin Plunge', reward: 100 },
    { id: 'mf_online', game: 'mafia', ev: 'online', goal: 1, text: 'Play an online Mafia game with friends', reward: 150 },
    { id: 'fc_goal', game: 'futsal', ev: 'goal', goal: 5, text: 'Score 5 goals in Rebound FC', reward: 120 },
    { id: 'fc_win', game: 'futsal', ev: 'win', goal: 2, text: 'Win 2 matches in Rebound FC', reward: 150 },
    { id: 'fc_orb', game: 'futsal', ev: 'orb', goal: 8, text: 'Grab 8 magic orbs in Rebound FC', reward: 120 },
    { id: 'tj_win', game: 'toj', ev: 'win', goal: 1, text: 'Win a match in Warcrown', reward: 150 },
    { id: 'tj_kills', game: 'toj', ev: 'kill', goal: 8, text: 'Defeat 8 heroes in Warcrown', reward: 120 },
    { id: 'tj_towers', game: 'toj', ev: 'tower', goal: 4, text: 'Destroy 4 towers in Warcrown', reward: 100 },
    { id: 'sd_race', game: 'silk-drift', ev: 'race', goal: 3, text: 'Finish 3 races in Silk Drift', reward: 100 },
    { id: 'sd_win', game: 'silk-drift', ev: 'win', goal: 2, text: 'Win 2 races in Silk Drift', reward: 150 },
    { id: 'sd_drift', game: 'silk-drift', ev: 'drift', goal: 8000, text: 'Score 8,000 drift points in Silk Drift', reward: 120 },
    { id: 'sd_event', game: 'silk-drift', ev: 'event', goal: 2, text: 'Finish 2 new tour events in Silk Drift', reward: 150 },
    { id: 'sd_online', game: 'silk-drift', ev: 'online', goal: 1, text: 'Race with a friend in Silk Drift', reward: 150 },
    { id: 'bc_open', game: 'bura', ev: 'open', goal: 2, text: 'Open 31 points twice in Bura Club', reward: 120 },
    { id: 'bc_match', game: 'bura', ev: 'match', goal: 2, text: 'Win 2 matches in Bura Club', reward: 120 },
    { id: 'bc_beat', game: 'bura', ev: 'beat', goal: 10, text: 'Beat cards 10 times in Bura Club', reward: 100 },
    { id: 'bc_online', game: 'bura', ev: 'online', goal: 1, text: 'Play a match with a friend in Bura Club', reward: 150 },
    { id: 'tk_event', game: 'tumble-karts', ev: 'event', goal: 2, text: 'Finish 2 races in Tumble Karts', reward: 120 },
    { id: 'tk_hit', game: 'tumble-karts', ev: 'hit', goal: 5, text: 'Hit 5 rivals in Tumble Karts', reward: 100 },
    { id: 'tk_drift', game: 'tumble-karts', ev: 'drift', goal: 10, text: 'Make 10 drift turbos in Tumble Karts', reward: 100 },
    { id: 'tk_win', game: 'tumble-karts', ev: 'win', goal: 1, text: 'Win a race in Tumble Karts', reward: 150 },
    { id: 'mm_level', game: 'midnight-marbles', ev: 'level', goal: 2, text: 'Finish 2 levels in Midnight Marbles', reward: 120 },
    { id: 'mm_pop', game: 'midnight-marbles', ev: 'pop', goal: 120, text: 'Burst 120 marbles in Midnight Marbles', reward: 100 },
    { id: 'mm_combo', game: 'midnight-marbles', ev: 'combo', goal: 5, text: 'Make 5 chains in Midnight Marbles', reward: 120 },
    { id: 'mm_duel', game: 'midnight-marbles', ev: 'duel', goal: 1, text: 'Win a duel in Midnight Marbles', reward: 150 },
    { id: 'lj_level', game: 'leapjack', ev: 'level', goal: 2, text: 'Finish 2 levels in Leapjack', reward: 120 },
    { id: 'lj_kill', game: 'leapjack', ev: 'kill', goal: 15, text: 'Jump on 15 foes in Leapjack', reward: 100 },
    { id: 'lj_gem', game: 'leapjack', ev: 'gem', goal: 3, text: 'Find 3 crystals in Leapjack', reward: 120 },
    { id: 'lj_race', game: 'leapjack', ev: 'race', goal: 1, text: 'Win a race in Leapjack', reward: 150 },
    { id: 'fs_win', game: 'farshot', ev: 'win', goal: 3, text: 'Win 3 fights in Farshot', reward: 120 },
    { id: 'fs_head', game: 'farshot', ev: 'head', goal: 5, text: 'Make 5 head shots in Farshot', reward: 120 },
    { id: 'fs_day', game: 'farshot', ev: 'day', goal: 100, text: 'Score 100 points on the daily range in Farshot', reward: 100, max: 1 },
    { id: 'ds_lines', game: 'dropstone', ev: 'lines', goal: 40, text: 'Clear 40 rows in Dropstone', reward: 100 },
    { id: 'ds_quad', game: 'dropstone', ev: 'quad', goal: 2, text: 'Clear 4 rows at once, twice, in Dropstone', reward: 120 },
    { id: 'ds_level', game: 'dropstone', ev: 'level', goal: 3, text: 'Finish 3 journey levels in Dropstone', reward: 120 },
    { id: 'ds_duel', game: 'dropstone', ev: 'duel', goal: 1, text: 'Win a duel in Dropstone', reward: 120 },
    { id: 'rk_play', game: 'raketka', ev: 'play', goal: 2, text: 'Finish 2 matches in Racket Rush', reward: 100 },
    { id: 'rk_perf', game: 'raketka', ev: 'perf', goal: 12, text: 'Hit 12 perfect shots in Racket Rush', reward: 120 },
    { id: 'rk_win', game: 'raketka', ev: 'win', goal: 2, text: 'Win 2 matches in Racket Rush', reward: 150 },
    { id: 'lv_done', game: 'last-van', ev: 'done', goal: 1, text: 'Reach the town in Last Van', reward: 120 },
    { id: 'lv_gold', game: 'last-van', ev: 'gold', goal: 300, text: 'Deliver goods worth 300 in Last Van', reward: 130 },
    { id: 'bz_sell', game: 'bazaar-motors', ev: 'sell', goal: 2, text: 'Sell 2 cars in Bazaar Motors', reward: 130 },
    { id: 'bz_fix', game: 'bazaar-motors', ev: 'fix', goal: 4, text: 'Finish 4 repairs in Bazaar Motors', reward: 120 },
    { id: 'bz_gold', game: 'bazaar-motors', ev: 'gold', goal: 3, text: 'Make 3 golden handshakes in Bazaar Motors', reward: 120 },
    { id: 'bs_play', game: 'black-sector', ev: 'play', goal: 2, text: 'Finish 2 matches in Black Sector', reward: 120 },
    { id: 'bs_kill', game: 'black-sector', ev: 'kill', goal: 10, text: 'Take down 10 rivals in Black Sector', reward: 120 },
    { id: 'bs_win', game: 'black-sector', ev: 'win', goal: 1, text: 'Win a match in Black Sector', reward: 150 },
    { id: 'pd_sport', game: 'podium', ev: 'sport', goal: 5, text: 'Finish 5 sports in Podium', reward: 100 },
    { id: 'pd_win', game: 'podium', ev: 'win', goal: 3, text: 'Win 3 sports in Podium', reward: 150 },
    { id: 'pd_strike', game: 'podium', ev: 'strike', goal: 2, text: 'Bowl 2 strikes in Podium', reward: 120 },
    { id: 'pd_cup', game: 'podium', ev: 'cup', goal: 1, text: 'Finish a cup in Podium', reward: 150 },
    { id: 'pd_ring', game: 'podium', ev: 'ring', goal: 20, text: 'Fly through 20 rings in Podium', reward: 120 },
    { id: 'pd_online', game: 'podium', ev: 'online', goal: 1, text: 'Play Podium with a friend', reward: 150 },
    { id: 'zb_play', game: 'zarb', ev: 'play', goal: 3, text: 'Play 3 games of Last Card', reward: 100 },
    { id: 'zb_win', game: 'zarb', ev: 'win', goal: 2, text: 'Win 2 games of Last Card', reward: 150 },
    { id: 'zb_act', game: 'zarb', ev: 'act', goal: 12, text: 'Play 12 action cards in Last Card', reward: 100 },
    { id: 'zb_zarb', game: 'zarb', ev: 'zarb', goal: 3, text: 'Call LAST CARD! 3 times in time', reward: 120 },
    { id: 'zb_duel', game: 'zarb', ev: 'duel', goal: 1, text: 'Win a duel in Last Card (CHAOS mode)', reward: 120 },
    { id: 'zb_roul', game: 'zarb', ev: 'roul', goal: 1, text: 'Win the ROULETTE in Last Card', reward: 150 },
    { id: 'zb_online', game: 'zarb', ev: 'online', goal: 1, text: 'Play Last Card with a friend', reward: 150 },
    { id: 'fk_round', game: 'fakers', ev: 'round', goal: 3, text: 'Play 3 rounds of Fakers', reward: 100 },
    { id: 'fk_win', game: 'fakers', ev: 'win', goal: 2, text: 'Win 2 rounds in Fakers', reward: 150 },
    { id: 'fk_form', game: 'fakers', ev: 'form', goal: 8, text: 'Turn into 8 objects in Fakers', reward: 100 },
    { id: 'fk_taunt', game: 'fakers', ev: 'taunt', goal: 10, text: 'Make 10 sounds in Fakers', reward: 100 },
    { id: 'fk_prank', game: 'fakers', ev: 'prank', goal: 2, text: 'Prank a hunter 2 times in Fakers', reward: 150 },
    { id: 'fk_catch', game: 'fakers', ev: 'catch', goal: 4, text: 'Catch 4 fakers in Fakers', reward: 120 },
    { id: 'dd_play', game: 'deck', ev: 'play', goal: 3, text: 'Play 3 rounds of Dark Deck', reward: 100 },
    { id: 'dd_win', game: 'deck', ev: 'win', goal: 1, text: 'Win a round in Dark Deck', reward: 150 },
    { id: 'dd_fix', game: 'deck', ev: 'fix', goal: 3, text: 'Repair 3 consoles in Dark Deck', reward: 120 },
    { id: 'dd_catch', game: 'deck', ev: 'catch', goal: 5, text: 'Catch 5 players as the impostor in Dark Deck', reward: 120 },
    { id: 'dd_item', game: 'deck', ev: 'item', goal: 4, text: 'Use 4 items in Dark Deck', reward: 100 },
    { id: 'dd_switch', game: 'deck', ev: 'switch', goal: 1, text: 'Turn the lights off in Dark Deck', reward: 120 },
    { id: 'cc_alt', game: 'chain', ev: 'alt', goal: 60, max: 1, text: 'Climb 60 m in Chain Crew', reward: 120 },
    { id: 'cc_cp', game: 'chain', ev: 'cp', goal: 3, text: 'Reach 3 checkpoints in Chain Crew', reward: 100 },
    { id: 'cc_lava', game: 'chain', ev: 'lava', goal: 2, text: 'Escape the lava 2 times in Chain Crew', reward: 120 },
    { id: 'cc_throw', game: 'chain', ev: 'throw', goal: 5, text: 'Throw 5 friends in Chain Crew', reward: 100 },
    { id: 'cc_prank', game: 'chain', ev: 'prank', goal: 6, text: 'Pull 6 pranks in Chain Crew', reward: 100 },
    { id: 'cc_gem', game: 'chain', ev: 'gem', goal: 8, text: 'Grab 8 gems in Chain Crew', reward: 100 },
    { id: 'cc_mach', game: 'chain', ev: 'mach', goal: 6, text: 'Pass 6 machines cleanly in Chain Crew', reward: 120 },
    { id: 'cc_boss', game: 'chain', ev: 'boss', goal: 1, text: 'Beat a giant in Chain Crew', reward: 200 },
    { id: 'cc_top', game: 'chain', ev: 'top', goal: 1, text: 'Ring the summit bell in Chain Crew', reward: 250 },
  ];
  function missions() {
    if (D.mis.date !== today()) {
      var r = today(), pick = [], pool = POOL.slice();
      while (pick.length < 3 && pool.length) { r = (r * 9301 + 49297) % 233280; var i = r % pool.length; pick.push(pool.splice(i, 1)[0]); }
      D.mis = { date: today(), list: pick.map(function (m) { return { id: m.id, prog: 0, claimed: 0 }; }) }; save();
    }
    return D.mis.list.map(function (s) { var m = POOL.filter(function (p) { return p.id === s.id; })[0]; return { id: s.id, text: m.text, goal: m.goal, reward: m.reward, prog: Math.min(s.prog, m.goal), done: s.prog >= m.goal, claimed: !!s.claimed, game: m.game }; });
  }
  function track(game, ev, n) {
    missions(); var changed = false;
    D.mis.list.forEach(function (s) {
      var m = POOL.filter(function (p) { return p.id === s.id; })[0]; if (!m || s.claimed) return;
      if ((m.game === game || m.game === 'any') && m.ev === ev) { var before = s.prog >= m.goal; s.prog = m.max ? Math.max(s.prog, n) : s.prog + (n || 1); changed = true; if (!before && s.prog >= m.goal) toast('✅ Mission complete', m.text + ' · claim in the hub'); }
    });
    D.stats[game + '_' + ev] = (D.stats[game + '_' + ev] || 0) + (n || 1);
    save();
  }
  function claimMission(id) { missions(); var s = D.mis.list.filter(function (x) { return x.id === id; })[0], m = POOL.filter(function (p) { return p.id === id; })[0]; if (!s || !m || s.claimed || s.prog < m.goal) return 0; s.claimed = 1; add(m.reward); return m.reward; }
  function dailyState() { var st = D.daily.last === yesterday() ? D.daily.streak : D.daily.last === today() ? D.daily.streak : 0; var can = D.daily.last !== today(); var day = can ? st % 7 : (st - 1) % 7; return { can: can, streak: st, day: day, reward: DAILY[(can ? st : st - 1) % 7], table: DAILY }; }
  function claimDaily() { var s = dailyState(); if (!s.can) return 0; var r = DAILY[s.streak % 7]; D.daily.streak = s.streak + 1; D.daily.last = today(); add(r); return r; }
  function add(n) { D.coins = Math.max(0, Math.round(D.coins + n)); save(); updateBars(); }
  function spend(n) { if (D.coins < n) return false; D.coins -= n; save(); updateBars(); return true; }
  function updateBars() { var els = document.querySelectorAll('[data-coins]'); for (var i = 0; i < els.length; i++) els[i].textContent = D.coins.toLocaleString('en-US'); }
  var css = document.createElement('style'); css.textContent = '.pr-toast{position:fixed;left:50%;top:calc(max(12px,env(safe-area-inset-top)) + 8px);transform:translateX(-50%);z-index:99;display:flex;flex-direction:column;gap:6px;pointer-events:none;width:max-content;max-width:92vw}.pr-toast div{background:rgba(16,18,24,.96);border:1px solid rgba(224,180,92,.55);color:#f1ede4;border-radius:12px;padding:8px 14px;font:700 13px system-ui,sans-serif;box-shadow:0 8px 24px rgba(0,0,0,.4);animation:prIn .35s cubic-bezier(.2,1.5,.4,1),prOut .4s 2.6s forwards}.pr-toast b{display:block;color:#e0b45c;font-size:14px}@keyframes prIn{from{transform:translateY(-20px);opacity:0}}@keyframes prOut{to{transform:translateY(-14px);opacity:0}}.pr-coin{display:inline-flex;align-items:center;gap:6px;font:800 15px system-ui,sans-serif;color:#f1ede4;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.1);padding:6px 12px;border-radius:99px}.pr-coin:before{content:"";width:15px;height:15px;border-radius:50%;background:radial-gradient(circle at 35% 35%,#ffe9a8,#e0b45c 55%,#a8782a);box-shadow:inset 0 0 0 1.5px rgba(0,0,0,.2)}';
  document.head.appendChild(css);
  var tbox = null;
  function toast(t, d) { if (!tbox) { tbox = document.createElement('div'); tbox.className = 'pr-toast'; document.body.appendChild(tbox); } var e = document.createElement('div'); e.innerHTML = '<b>' + t + '</b>' + (d || ''); tbox.appendChild(e); setTimeout(function () { e.remove(); }, 3100); }
  function hap(t) { try { T.HapticFeedback.impactOccurred(t || 'light'); } catch (e) {} }
  function notify(t) { try { T.HapticFeedback.notificationOccurred(t || 'success'); } catch (e) {} }
  function share(text) { var uid = 0; try { uid = T.initDataUnsafe.user.id; } catch (e) {} var u = 'https://t.me/PlayRushGames_bot' + (uid ? '?start=ref_' + uid : ''), l = 'https://t.me/share/url?url=' + encodeURIComponent(u) + '&text=' + encodeURIComponent(text); try { T.openTelegramLink(l); } catch (e) { window.open(l); } }
  var AC = null;
  function snd(f, d, type, v, f2) { try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); var o = AC.createOscillator(), a = AC.createGain(), t0 = AC.currentTime; o.type = type || 'sine'; o.frequency.setValueAtTime(f, t0); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t0 + d); a.gain.setValueAtTime(v || .1, t0); a.gain.exponentialRampToValueAtTime(.0001, t0 + d); o.connect(a); a.connect(AC.destination); o.start(); o.stop(t0 + d + .02); } catch (e) {} }
  function owned(game, id) { D.own = D.own || {}; return !!(D.own[game] && D.own[game][id]); }
  function own(game, id) { D.own = D.own || {}; D.own[game] = D.own[game] || {}; D.own[game][id] = 1; save(); }
  function get(k, def) { return D[k] === undefined ? def : D[k]; }
  function set(k, v) { D[k] = v; save(); }
  // ---- Adsgram rewarded ads: put the Block ID from partner.adsgram.ai here ('' = ads off) ----
  var ADS_BLOCK = '63469';
  // No ads for players in Uzbekistan (Adsgram pays almost nothing there): detected by the phone's time zone or Uzbek Telegram language.
  function noAdsRegion() {
    try { if (/^Asia\/(Tashkent|Samarkand)$/.test(Intl.DateTimeFormat().resolvedOptions().timeZone || '')) return true; } catch (e) {}
    try { var u = T && T.initDataUnsafe && T.initDataUnsafe.user; if (u && /^uz/i.test(u.language_code || '')) return true; } catch (e) {}
    return false;
  }
  if (noAdsRegion()) ADS_BLOCK = '';
  var adCtl = null, adLoading = null;
  function adOn() { return !!ADS_BLOCK; }
  function loadAds() { if (adLoading) return adLoading; adLoading = new Promise(function (res, rej) { if (window.Adsgram) return res(); var s = document.createElement('script'); s.src = 'https://sad.adsgram.ai/js/sad.min.js'; s.onload = res; s.onerror = rej; document.head.appendChild(s); }); return adLoading; }
  function showAd() { return new Promise(function (res) { if (!ADS_BLOCK) return res(false);
    loadAds().then(function () { if (!adCtl) adCtl = window.Adsgram.init({ blockId: ADS_BLOCK }); return adCtl.show(); })
      .then(function (r) { res(!!(r && r.done)); }, function () { adLoading = window.Adsgram ? adLoading : null; toast('No ad right now', 'Try again a bit later'); res(false); }); }); }
  if (ADS_BLOCK) setTimeout(function () { loadAds().catch(function () { adLoading = null; }); }, 1500);
  // ---- invites & traffic source: ?ref=<id> / ?src=<tag> from the bot, or t.me/...?startapp=ref_<id> ----
  try { var qs = new URLSearchParams(location.search), sp = (T && T.initDataUnsafe && T.initDataUnsafe.start_param) || '';
    var fresh = !D.first && !(D.daily && D.daily.last) && !Object.keys(D.stats || {}).length; if (!D.first) { D.first = Date.now(); save(); }
    var ref = qs.get('ref') || (/^ref_(\d+)$/.exec(sp) || [])[1], src = qs.get('src') || (!ref && !/^(maze|mafia)_/.test(sp) && sp) || '';
    if (src && !D.src) { D.src = String(src).replace(/[^\w-]/g, '').slice(0, 40); save(); }
    if (ref && fresh && !D.refBy) { D.refBy = String(ref).slice(0, 20); add(200); setTimeout(function () { toast('🎁 +200 coins', 'Welcome bonus — a friend invited you!'); notify('success'); }, 900); }
  } catch (e) {}
  // ---- Telegram Stars coin shop: PR.shop() opens it; the bot worker makes the invoice and confirms the payment ----
  var API = 'https://playrush-bot.shaxobiddingayniddinov1234.workers.dev';
  var PACKS = [{ id: 'c1', stars: 50, coins: 1000 }, { id: 'c2', stars: 150, coins: 3500, tag: '+17%' }, { id: 'c3', stars: 350, coins: 9000, tag: 'POPULAR', hot: 1 }, { id: 'c4', stars: 750, coins: 21000, tag: 'BEST VALUE', hot: 1 }];
  function post(path, body) { return fetch(API + path, { method: 'POST', headers: { 'content-type': 'text/plain' }, body: JSON.stringify(body) }).then(function (r) { return r.json(); }); }
  function initData() { try { return (T && T.initData) || ''; } catch (e) { return ''; } }
  function coinBurst(n) {
    var to = document.querySelector('.pr-coin'), r = to ? to.getBoundingClientRect() : { left: innerWidth - 60, top: 20, width: 40, height: 20 };
    for (var i = 0; i < Math.min(18, 6 + n / 1500); i++) (function (i) {
      var c = document.createElement('i'); c.className = 'pr-fly'; var sx = innerWidth / 2 + (Math.random() - .5) * 160, sy = innerHeight * .55 + (Math.random() - .5) * 120;
      c.style.left = sx + 'px'; c.style.top = sy + 'px'; document.body.appendChild(c);
      setTimeout(function () { c.style.transform = 'translate(' + (r.left + r.width / 2 - sx) + 'px,' + (r.top + r.height / 2 - sy) + 'px) scale(.5)'; c.style.opacity = '.2'; }, 30 + i * 45);
      setTimeout(function () { c.remove(); if (to) { to.classList.remove('pr-bump'); void to.offsetWidth; to.classList.add('pr-bump'); } snd(900 + i * 40, .08, 'triangle', .05); }, 700 + i * 45);
    })(i);
  }
  function claim(tries) {
    var id = initData(); if (!id) return Promise.resolve(0);
    return post('/claim', { init: id }).then(function (j) {
      if (j && j.coins > 0) { add(j.coins); coinBurst(j.coins); notify('success');
        var bought = j.coins - (j.ref || 0) - (j.vip || 0);
        if (j.vip > 0) toast('🎁 VIP +' + j.vip.toLocaleString('en-US') + ' coins', 'A VIP gift for you!');
        if (bought > 0) toast('⭐ +' + bought.toLocaleString('en-US') + ' coins', 'Thank you for your purchase!');
        if (j.ref > 0) toast('👥 +' + j.ref.toLocaleString('en-US') + ' coins', (j.ref / 500) + ' friend(s) joined with your link!');
        return j.coins; }
      if (tries > 0) return new Promise(function (res) { setTimeout(function () { res(claim(tries - 1)); }, 1200); });
      return 0;
    }, function () { return 0; });
  }
  var shopEl;
  function shop() {
    if (shopEl) return;
    hap('medium');
    shopEl = document.createElement('div'); shopEl.className = 'pr-shop';
    shopEl.innerHTML = '<div class="pr-sheet"><button class="pr-x" aria-label="Close">✕</button><div class="pr-sh"><div class="pr-big"></div><b>Coin Shop</b><small>Pay with Telegram Stars ⭐ · coins work in every game</small></div><div class="pr-packs">' +
      PACKS.map(function (p, i) { return '<button class="pr-pack' + (p.hot ? ' hot' : '') + '" data-p="' + p.id + '" style="animation-delay:' + (.05 + i * .06) + 's">' + (p.tag ? '<em>' + p.tag + '</em>' : '') + '<span class="pr-stack s' + i + '"></span><strong>' + p.coins.toLocaleString('en-US') + '</strong><span class="pr-buy">⭐ ' + p.stars + '</span></button>'; }).join('') +
      '</div><p class="pr-note">Secure payment inside Telegram. Problems? Write <b>#support</b> to the bot.</p></div>';
    document.body.appendChild(shopEl);
    requestAnimationFrame(function () { shopEl.classList.add('on'); });
    function close() { if (!shopEl) return; var e = shopEl; shopEl = null; e.classList.remove('on'); setTimeout(function () { e.remove(); }, 350); }
    shopEl.addEventListener('click', function (e) {
      if (e.target === shopEl || e.target.closest('.pr-x')) return close();
      var b = e.target.closest('.pr-pack'); if (!b || b.classList.contains('busy')) return;
      var id = initData(); if (!id || !T || !T.openInvoice) { toast('Open Play Rush from the bot', 'Stars payments work inside Telegram'); return; }
      hap('light'); b.classList.add('busy');
      post('/invoice', { pack: b.getAttribute('data-p'), init: id }).then(function (j) {
        b.classList.remove('busy');
        if (!j || !j.ok) { toast('Shop is unavailable', 'Please try again a bit later'); return; }
        T.openInvoice(j.link, function (st) {
          if (st === 'paid') { close(); claim(6); }
          else if (st === 'failed') toast('Payment failed', 'No Stars were charged');
        });
      }, function () { b.classList.remove('busy'); toast('No connection', 'Check your internet and try again'); });
    });
  }
  css.textContent += '.pr-shop{position:fixed;inset:0;z-index:98;background:rgba(5,6,10,0);backdrop-filter:blur(0);-webkit-backdrop-filter:blur(0);display:flex;align-items:flex-end;justify-content:center;transition:background .3s,backdrop-filter .3s}.pr-shop.on{background:rgba(5,6,10,.62);backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px)}' +
    '.pr-sheet{position:relative;width:100%;max-width:480px;background:linear-gradient(180deg,#22201a,#121318 45%);border:1px solid rgba(224,180,92,.4);border-bottom:0;border-radius:26px 26px 0 0;padding:20px 16px calc(18px + env(safe-area-inset-bottom));color:#f1ede4;font-family:system-ui,sans-serif;transform:translateY(105%);transition:transform .42s cubic-bezier(.2,1.25,.35,1);box-shadow:0 -20px 60px rgba(0,0,0,.5)}.pr-shop.on .pr-sheet{transform:none}' +
    '.pr-x{position:absolute;right:12px;top:12px;width:34px;height:34px;border-radius:50%;border:0;background:rgba(255,255,255,.08);color:#f1ede4;font-size:16px}' +
    '.pr-sh{text-align:center;margin-bottom:14px}.pr-sh b{display:block;font:800 24px Georgia,serif;margin-top:6px}.pr-sh small{color:#a9a294;font-size:12.5px}' +
    '.pr-big{width:64px;height:64px;margin:0 auto;border-radius:50%;background:radial-gradient(circle at 35% 30%,#fff3c4,#f2c25a 45%,#a8782a);box-shadow:0 0 0 5px rgba(224,180,92,.18),0 0 40px rgba(242,194,90,.55),inset 0 -4px 0 rgba(0,0,0,.18);animation:prSpin 3s ease-in-out infinite}' +
    '@keyframes prSpin{0%,100%{transform:rotateY(0) translateY(0)}50%{transform:rotateY(180deg) translateY(-4px)}}' +
    '.pr-packs{display:grid;grid-template-columns:1fr 1fr;gap:10px}.pr-pack{position:relative;border:1px solid rgba(255,255,255,.1);background:linear-gradient(160deg,rgba(255,255,255,.07),rgba(255,255,255,.02));border-radius:18px;padding:16px 8px 12px;color:#f1ede4;display:flex;flex-direction:column;align-items:center;gap:6px;opacity:0;animation:prPk .5s cubic-bezier(.2,1.4,.4,1) forwards;transition:transform .12s}.pr-pack:active{transform:scale(.95)}' +
    '.pr-pack.hot{border-color:rgba(242,194,90,.7);background:linear-gradient(160deg,rgba(242,194,90,.22),rgba(255,255,255,.03));box-shadow:0 0 24px rgba(242,194,90,.18)}.pr-pack.busy{opacity:.6!important;pointer-events:none}' +
    '@keyframes prPk{from{opacity:0;transform:translateY(24px) scale(.9)}to{opacity:1;transform:none}}' +
    '.pr-pack em{position:absolute;top:-9px;left:50%;transform:translateX(-50%);font:900 10px system-ui;letter-spacing:.5px;font-style:normal;background:linear-gradient(90deg,#f2c25a,#ffe08a);color:#3a2a08;padding:3px 9px;border-radius:99px;white-space:nowrap}' +
    '.pr-pack strong{font:900 22px system-ui,sans-serif}.pr-buy{font:800 14px system-ui;background:linear-gradient(180deg,#ffd769,#e9a92b);color:#3a2604;border-radius:99px;padding:7px 16px;box-shadow:0 4px 0 #a86d10}' +
    '.pr-stack{position:relative;width:44px;height:36px}.pr-stack:before,.pr-stack:after{content:"";position:absolute;left:8px;width:28px;height:28px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#fff3c4,#f2c25a 50%,#a8782a);box-shadow:inset 0 -3px 0 rgba(0,0,0,.18)}.pr-stack:before{top:8px}.pr-stack:after{top:0}' +
    '.pr-stack.s1:before{left:0}.pr-stack.s1:after{left:14px}.pr-stack.s2,.pr-stack.s3{filter:drop-shadow(0 0 10px rgba(242,194,90,.6))}.pr-stack.s3{transform:scale(1.15)}' +
    '.pr-note{text-align:center;color:#8f897c;font-size:11.5px;margin:14px 0 0}' +
    '.pr-fly{position:fixed;z-index:100;width:22px;height:22px;margin:-11px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#fff3c4,#f2c25a 50%,#a8782a);box-shadow:0 0 14px rgba(242,194,90,.8);transition:transform .65s cubic-bezier(.5,-.3,.7,1),opacity .65s;pointer-events:none}' +
    '.pr-bump{animation:prBump .3s}@keyframes prBump{50%{transform:scale(1.25)}}';
  // "played today" ping for the owner's daily report (once per day per device)
  try { if (initData() && localStorage.getItem('pr_hit') !== String(today())) { localStorage.setItem('pr_hit', String(today())); setTimeout(function () { post('/hit', { init: initData(), g: (location.pathname.match(/\/([a-z0-9-]+)\/(?:index\.html)?$/) || [0, 'hub'])[1] }).catch(function () {}); }, 2500); } } catch (e) {}
  window.PR = { adOn: adOn, showAd: showAd, T: T, get coins() { return D.coins; }, add: add, spend: spend, track: track, missions: missions, claimMission: claimMission, dailyState: dailyState, claimDaily: claimDaily, toast: toast, hap: hap, notify: notify, share: share, snd: snd, owned: owned, own: own, get: get, set: set, updateBars: updateBars, shop: shop, claimStars: claim };
  document.addEventListener('DOMContentLoaded', updateBars);
  // ---- exit to the hub: Esc on PC, Telegram's native Back button on phones ----
  var me = document.currentScript, inGame = !!(me && /^\.\.\//.test(me.getAttribute('src') || ''));
  var leaving = false;
  function exit() {
    if (leaving) return; leaving = true;
    // let the game pause and write its save (games save on blur / pagehide / hidden)
    try { window.dispatchEvent(new Event('blur')); } catch (e) {}
    try { window.dispatchEvent(new Event('pagehide')); } catch (e) {}
    try { if (window.PR_onExit) window.PR_onExit(); } catch (e) {}
    save();
    setTimeout(function () { location.href = '../'; }, 60);
  }
  // a game can set window.PR_back = function (key) { return true } to use the button itself (close a window, pause)
  function back(key) { try { if (window.PR_back && window.PR_back(key)) return; } catch (e) {} exit(); }
  window.PR.exit = exit;
  if (inGame) {
    addEventListener('keydown', function (e) { if (e.key === 'Escape' || e.code === 'Escape') { e.preventDefault(); e.stopImmediatePropagation(); if (!e.repeat) back(true); } }, true);
    try { if (T && T.BackButton) { T.BackButton.show(); T.BackButton.onClick(function () { back(false); }); } } catch (e) {}
  } else {
    try { if (T && T.BackButton) T.BackButton.hide(); } catch (e) {}
    // hub: tap the coin counter to open the shop; pick up coins from purchases that finished while the app was closed
    document.addEventListener('click', function (e) { if (e.target.closest && e.target.closest('.pr-coin')) shop(); });
  }
  // pick up waiting coins: once a session in the hub; a gift button of the bot (?claim=1) also inside a game, asked again for a few seconds
  try {
    var gift = /[?&]claim=1/.test(location.search);
    if (initData() && (gift || (!inGame && !sessionStorage.getItem('pr_claimed')))) { sessionStorage.setItem('pr_claimed', '1'); setTimeout(function () { claim(gift ? 6 : 0); }, 1500); }
  } catch (e) {}
})();
// Phone held sideways. Games made for an upright phone ask to turn it (and stay upright once they were);
// in all other games a menu that is taller than the screen gets smaller, so every button can be reached.
(function () {
  if (window.PR_NOFIT) return;
  var T = null; try { T = window.Telegram && Telegram.WebApp; } catch (e) {}
  var m = /\/([a-z0-9-]+)\/(?:index\.html)?$/.exec(location.pathname), slug = m ? m[1] : '';
  if (!slug || slug === 'games') return;
  // these have their own layout for a phone held sideways
  var OWN = { 'fakers': 1, 'podium': 1, 'zarb': 1, 'gota': 1, 'silk-drift': 1, 'dark-deck': 1, 'rebound-fc': 1, 'riftbow': 1, 'black-sector': 1, 'last-van': 1, 'raketka': 1, 'bazaar-motors': 1, 'dropstone': 1, 'farshot': 1, 'bura': 1, 'leapjack': 1, 'midnight-marbles': 1, 'tumble-karts': 1 }[slug], css = null;
  var UP = { 'block-burst': 1, 'hexa-pop': 1, 'timber-blocks': 1, 'dune-drop': 1, 'sand-shuttle': 1, 'melody-tap': 1, 'merge-pets': 1, 'maze-clash': 1, 'jelly-brigade': 1, 'toy-siege': 1, 'mafia': 1 }[slug];
  var touch = 'ontouchstart' in window || navigator.maxTouchPoints > 0, box = null, skip = false, last = '';
  function side() { return touch && innerWidth > innerHeight && innerHeight < 500; }
  function lock() {
    try {
      if (!T || !T.isVersionAtLeast || !T.isVersionAtLeast('8.0')) return;
      if (UP) { if (!side() && innerHeight > innerWidth && !T.isOrientationLocked) T.lockOrientation(); }
      else if (T.isOrientationLocked) T.unlockOrientation();
    } catch (e) {}
  }
  function ask(on) {
    if (on && !box) {
      var l = 'en'; try { l = (T && T.initDataUnsafe && T.initDataUnsafe.user && T.initDataUnsafe.user.language_code || navigator.language || 'en').slice(0, 2); } catch (e) {}
      var t = { uz: ['Telefonni tik ushlang', 'Bu o‘yin tik holatda o‘ynaladi', 'Baribir o‘ynash'], ru: ['Поверните телефон', 'Эта игра вертикальная', 'Всё равно играть'] }[l] || ['Turn your phone upright', 'This game is played upright', 'Play anyway'];
      box = document.createElement('div');
      box.style.cssText = 'position:fixed;inset:0;z-index:2147483000;background:#0b0d12;color:#fff;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;text-align:center;font:800 22px/1.2 system-ui,-apple-system,sans-serif;touch-action:none';
      box.innerHTML = '<style>@keyframes prTurn{0%,22%{transform:rotate(90deg)}55%,100%{transform:rotate(0)}}</style><div style="width:52px;height:88px;border:5px solid #ffc93c;border-radius:14px;position:relative;animation:prTurn 1.9s cubic-bezier(.3,1.4,.5,1) infinite alternate"><i style="position:absolute;left:50%;bottom:6px;width:16px;height:4px;margin-left:-8px;border-radius:3px;background:#ffc93c"></i></div><div style="margin-top:10px">' + t[0] + '</div><div style="font-weight:600;font-size:14px;opacity:.65">' + t[1] + '</div><button style="margin-top:10px;padding:10px 18px;border:0;border-radius:12px;background:rgba(255,255,255,.12);color:#fff;font:700 14px/1 system-ui">' + t[2] + '</button>';
      ['touchstart', 'touchmove', 'pointerdown', 'mousedown'].forEach(function (k) { box.addEventListener(k, function (e) { e.stopPropagation(); }); });
      box.querySelector('button').addEventListener('click', function (e) { e.stopPropagation(); skip = true; ask(false); fit(); });
      document.body.appendChild(box);
      try { window.dispatchEvent(new Event('blur')); } catch (e) {}
    } else if (!on && box) { box.remove(); box = null; }
  }
  // the part of a window that sticks out above and below, measured against the window itself (so zoom does not matter)
  function sticks(el) {
    var o = el.getBoundingClientRect(), c = el.children, a = 0, i, r, st;
    if (o.height < 10) return 0;
    for (i = 0; i < c.length; i++) {
      r = c[i].getBoundingClientRect(); if (r.height < 4 || r.width < 4) continue;
      st = getComputedStyle(c[i]); if (st.position === 'absolute' || st.position === 'fixed' || st.display === 'none') continue;
      a = Math.max(a, (o.top - r.top) / o.height, (r.bottom - o.bottom) / o.height);
    }
    return a;
  }
  // small phone held upright: only when a button cannot be reached at all
  function cut(el) {
    var B = el.querySelectorAll('button,a'), i, r, q, st;
    for (i = 0; i < B.length; i++) {
      r = B[i].getBoundingClientRect(); if (r.height < 8 || r.width < 8 || (r.bottom < innerHeight + 5 && r.top > -5)) continue;
      for (q = B[i]; q; q = q.parentElement) { st = getComputedStyle(q); if (q === el) { if (!/auto|scroll/.test(st.overflowY)) return true; r = el.firstElementChild.getBoundingClientRect(); return el.scrollTop < 2 && r.top < el.getBoundingClientRect().top - 4; } if (st.visibility === 'hidden' || st.opacity === '0' || (q !== B[i] && /auto|scroll/.test(st.overflowY))) break; }
    }
    return false;
  }
  function fit() {
    if (document.hidden) return;
    var on = side(); lock();
    if (!on) skip = false;
    ask(UP && on && !skip);
    if (OWN) return;
    if (on && !css) { css = document.createElement('style'); css.textContent = '@media(orientation:landscape) and (max-height:499px){.ov>button,.scr>button,.menu>button,#menu>button,#over>button,#start>button{flex-shrink:0!important}}'; document.head.appendChild(css); }
    var L = document.querySelectorAll('.ov,.scr,.menu,.screen,.overlay,.modal,#menu,#over,#start'), i, e, st, k, n, key;
    var small = !on && touch && innerHeight > innerWidth && innerHeight < 640 && innerWidth < 480;
    for (i = 0; i < L.length; i++) {
      e = L[i];
      if ((!on && !small) || (on && UP && !skip)) { if (e.prZ) { e.style.zoom = ''; e.prZ = 0; e.prK = ''; } continue; }
      if (!e.offsetWidth || e.offsetHeight * (e.prZ || 1) < innerHeight * .8 || e.offsetWidth * (e.prZ || 1) < innerWidth * .8) { if (!e.prZ) continue; }
      st = getComputedStyle(e);
      if (st.visibility === 'hidden' || (st.position !== 'fixed' && st.position !== 'absolute')) continue;
      key = innerWidth + 'x' + innerHeight + ':' + e.childElementCount + ':' + e.textContent.length;
      if (e.prK === key) continue;
      e.prK = key; e.style.zoom = ''; e.prZ = 0;
      if (small ? !cut(e) : sticks(e) < .004) continue;
      var ok = false; for (k = .92; k > .42; k -= .05) { e.style.zoom = k; e.prZ = k; if (sticks(e) < .004) { ok = true; break; } }
      if (!ok && /auto|scroll/.test(st.overflowY)) { e.style.zoom = ''; e.prZ = 0; } // a long list: it scrolls
    }
  }
  function go() { fit(); setInterval(fit, 400); addEventListener('resize', function () { setTimeout(fit, 60); }); }
  if (document.body) go(); else addEventListener('DOMContentLoaded', go);
})();

// Rows that go sideways (maps, tabs, heroes) with a mouse: the wheel moves them, and they can be dragged. Before, whoever had no
// touch screen could not reach what stood outside the picture.
(function () {
  function row(t) {
    for (var e = t && t.nodeType === 1 ? t : null; e && e !== document.body && e !== document.documentElement; e = e.parentElement) {
      if (e.scrollWidth > e.clientWidth + 8 && e.scrollHeight <= e.clientHeight + 8 && /auto|scroll/.test(getComputedStyle(e).overflowX)) return e;
    }
    return null;
  }
  addEventListener('wheel', function (e) {
    if (e.ctrlKey || e.defaultPrevented || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
    var r = row(e.target); if (!r) return;
    var was = r.scrollLeft; r.scrollLeft += e.deltaY * (e.deltaMode === 1 ? 32 : e.deltaMode === 2 ? r.clientWidth : 1);
    if (r.scrollLeft !== was) e.preventDefault(); // at its end the page itself goes on
  }, { passive: false });
  var r = null, x0 = 0, s0 = 0, far = false;
  addEventListener('pointerdown', function (e) { far = false; r = e.pointerType === 'mouse' && e.button === 0 ? row(e.target) : null; if (r) { x0 = e.clientX; s0 = r.scrollLeft; } }, true);
  addEventListener('pointermove', function (e) { if (!r || e.pointerType !== 'mouse') return; if (!(e.buttons & 1)) { r = null; return; } var d = e.clientX - x0; if (far || Math.abs(d) > 6) { far = true; r.scrollLeft = s0 - d; } }, true);
  addEventListener('pointerup', function () { r = null; if (far) setTimeout(function () { far = false; }, 0); }, true);
  addEventListener('click', function (e) { if (far) { far = false; e.stopPropagation(); e.preventDefault(); } }, true); // a drag is not a choice
  addEventListener('dragstart', function (e) { if (r) e.preventDefault(); }, true);
})();

// Telegram on a computer: the game opens in full screen by itself, one button makes the window small again (and big: also F11).
// Who made it small keeps it small until the game hub is opened anew. In full screen Telegram draws its own buttons over the two
// upper corners, so whatever a page has there moves down a little. window.PR_full = {pc, ok, on, go(), small()}, event 'prfull'.
(function () {
  var T = null; try { T = window.Telegram && Telegram.WebApp; } catch (e) {}
  var ua = navigator.userAgent, F = window.PR_full = { pc: false, ok: false, on: false, top: 0, go: function () {}, small: function () {} };
  if (!T || !/^(tdesktop|macos|web|weba|webk|unigram)$/.test(T.platform || '') || /Mobi|Android|iPhone|iPad/i.test(ua)) return;
  F.pc = true; if (!T.requestFullscreen || !T.isVersionAtLeast || !T.isVersionAtLeast('8.0')) return;
  F.ok = true;
  var lang = 'en', want = null, asked = false, btn = null, tm = 0, moved = [], by = 6;
  try { lang = (T.initDataUnsafe && T.initDataUnsafe.user && T.initDataUnsafe.user.language_code || navigator.language || 'en').slice(0, 2); } catch (e) {}
  var W = { uz: ['Kichraytirish (F11)', 'To‘liq ekran (F11)'], ru: ['Свернуть в окно (F11)', 'На весь экран (F11)'] }[lang] || ['Smaller window (F11)', 'Full screen (F11)'];
  function mem(v) { try { if (v === undefined) return sessionStorage.getItem('pr_fs'); sessionStorage.setItem('pr_fs', v); } catch (e) {} return null; }
  function icon(on) { return '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" style="display:block">' + (on ? '<path d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5"/>' : '<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>') + '</svg>'; }
  function paint() {
    if (!F.ok) { if (btn) { btn.remove(); btn = null; } return; }
    if (!document.body) return;
    if (!btn) {
      btn = document.createElement('button'); btn.type = 'button'; btn.tabIndex = -1; btn.id = 'prFull';
      btn.style.cssText = 'all:initial;position:fixed;z-index:2147483100;width:32px;height:32px;border-radius:50%;display:flex;align-items:center;justify-content:center;background:rgba(14,18,24,.62);color:#fff;cursor:pointer;opacity:.75;transition:opacity .15s ease,background .15s ease;box-shadow:0 0 0 1px rgba(255,255,255,.16)';
      btn.onmouseenter = function () { btn.style.opacity = 1; btn.style.background = 'rgba(14,18,24,.88)'; };
      btn.onmouseleave = function () { btn.style.opacity = .75; btn.style.background = 'rgba(14,18,24,.62)'; };
      ['pointerdown', 'mousedown', 'pointerup', 'mouseup', 'touchstart', 'touchend'].forEach(function (k) { btn.addEventListener(k, function (e) { e.stopPropagation(); if (k === 'mousedown') e.preventDefault(); }); });
      btn.addEventListener('click', function (e) { e.stopPropagation(); if (F.on) F.small(); else F.go(); });
      document.body.appendChild(btn);
    }
    btn.innerHTML = icon(F.on); btn.title = W[F.on ? 0 : 1]; btn.style.top = (F.on ? 6 : by) + 'px'; btn.style.right = F.on ? '112px' : '6px';
  }
  // ---- the corners: [from, to] on the x axis, F.top = how high
  function zones() { var w = innerWidth; return F.on ? [[0, 62], [w - 152, w]] : []; }
  function inZone(r, Z, h) { return r.top < h - 1 && r.bottom > 2 && Z.some(function (z) { return r.left < z[1] - 1 && r.right > z[0] + 1; }); }
  // a piece of a text line cannot be moved unless it is a block
  function put(el, dy, inl) { if (inl && dy) { el.style.display = 'inline-block'; el._prI = 1; } else if (!dy && el._prI) { el.style.display = ''; el._prI = 0; } el.style.translate = dy ? '0 ' + dy + 'px' : ''; }
  function clear() {
    if (document.hidden) return;
    if (!F.on) { moved.forEach(function (m) { put(m.el, 0); }); moved = []; }
    var h = F.top, W_ = innerWidth, H_ = innerHeight, Z = zones(), U = [], i, j, n, a, b, ch;
    function dyOf(el) { for (var i = 0; i < moved.length; i++) if (moved[i].el === el) return moved[i].dy; return 0; }
    function shown(st) { return (st.backgroundImage !== 'none' || !/^rgba\(.*, 0\)$|^transparent$/.test(st.backgroundColor)) || parseFloat(st.borderBottomWidth) > 0; }
    function walk(el, d, off) {
      var fl = null;
      for (var c = el.firstElementChild; c; c = c.nextElementSibling) {
        if (c === btn || /^(SCRIPT|STYLE|LINK|TEMPLATE)$/.test(c.tagName) || /translate/.test(c.style.transform)) continue;
        var r = c.getBoundingClientRect(), dy = dyOf(c), o = off + dy, st = getComputedStyle(c);
        if (st.visibility === 'hidden' || +st.opacity < .02 || r.top - o > H_) continue;
        if (r.width < 1 || r.height < 1 || st.display === 'contents') { if (c.childElementCount && d < 7) walk(c, d + 1, o); continue; }
        if (/^(CANVAS|svg|IMG|VIDEO)$/.test(c.tagName) && (r.height > H_ * .5 || r.width > W_ * .45)) continue;
        // a whole page or a see-through strip: look at what is inside it
        if (r.height > H_ * .5 || (r.width > W_ * .45 && c.childElementCount && !shown(st))) { if (d < 7 && !(c.scrollTop > 2)) walk(c, d + 1, o); continue; }
        if (fl === null) { fl = getComputedStyle(el); fl = /flex/.test(fl.display) && !/column/.test(fl.flexDirection); }
        U.push({ el: c, p: el, fl: fl && !/absolute|fixed/.test(st.position), l: r.left, r: r.right, t: r.top - o, b: r.bottom - o, dy: 0, was: dy, own: !dy && st.translate !== 'none', inl: st.display === 'inline' });
      }
    }
    walk(document.body, 0, 0);
    for (i = 0; i < U.length; i++) { a = U[i]; if (inZone({ top: a.t, bottom: a.b, left: a.l, right: a.r }, Z, h)) a.dy = Math.ceil(h - a.t); }
    if (!F.on) place(U);
    // neighbours in one row go together, what stands right below makes room
    for (n = 0, ch = true; n < 9 && ch; n++) for (ch = false, i = 0; i < U.length; i++) if (U[i].dy > 0) for (j = 0; j < U.length; j++) {
      a = U[i]; b = U[j]; if (i === j || b.dy >= a.dy) continue;
      var over = Math.min(a.b, b.b) - Math.max(a.t, b.t), row = over > .5 * Math.min(a.b - a.t, b.b - b.t), gap = Math.max(b.l - a.r, a.l - b.r), want = 0;
      if (row && gap > -4 && (gap < 16 || (a.p === b.p && a.fl && b.fl)) && b.b < h + 60) want = a.dy;
      else if (!row && b.t > a.t && gap < -1 && a.b < b.t + 16) want = Math.ceil(a.b + a.dy - b.t + Math.min(4, Math.max(0, b.t - a.b)));
      if (want > b.dy + 1) { b.dy = want; ch = true; }
    }
    moved = moved.filter(function (m) {
      if (!m.el.isConnected) return false;
      if (U.some(function (u) { return u.dy && u.el !== m.el && u.el.contains(m.el); })) { put(m.el, 0); return false; }
      return true;
    });
    U.forEach(function (u) {
      if (u.own) return;
      if (u.was && u.dy && Math.abs(u.dy - u.was) < 9) u.dy = u.was;            // things that swing a little do not shake it
      if (u.dy !== u.was) { put(u.el, u.dy, u.inl); moved = moved.filter(function (m) { return m.el !== u.el; }); if (u.dy) moved.push({ el: u.el, dy: u.dy }); }
    });
  }
  // the small window: nothing is moved, the button looks for a free place at the right edge, from the top down
  function place(U) {
    if (!btn) return;
    var w = innerWidth, y, k, best, bk;
    function score(y) {
      var n = 0; U.forEach(function (u) { if (u.r > w - 44 && u.t < y + 37 && u.b > y - 5) n = Math.max(n, u.b - u.t < 70 ? 2 : 1); });
      [[w - 34, y + 2], [w - 12, y + 16], [w - 34, y + 30]].some(function (q) { var e = document.elementFromPoint(q[0], q[1]); if (e && (e.closest('button,a,input') || getComputedStyle(e).cursor === 'pointer')) { n += 4; return true; } return false; });
      return n;
    }
    btn.style.pointerEvents = 'none'; bk = score(by); best = by;
    for (y = 6; bk && y < innerHeight * .7; y += 8) if ((k = score(y)) < bk) { bk = k; best = y; }
    btn.style.pointerEvents = 'auto';
    if (best !== by) { by = best; btn.style.top = by + 'px'; }
  }
  function inset() { var a = 0; try { a = (T.contentSafeAreaInset && T.contentSafeAreaInset.top || 0) + (T.safeAreaInset && T.safeAreaInset.top || 0); } catch (e) {} F.top = F.on ? Math.max(44, Math.min(90, a)) : 0; document.documentElement.style.setProperty('--pr-top', F.top + 'px'); }
  function set(on) {
    F.on = on; inset(); paint(); document.documentElement.classList.toggle('pr-full', on);
    clearInterval(tm); if (!window.PR_TOP) { tm = setInterval(clear, 450); setTimeout(clear, 60); }
    try { window.dispatchEvent(new Event('prfull')); } catch (e) {}
  }
  F.go = function () { want = true; mem('1'); try { T.requestFullscreen(); } catch (e) {} };
  F.small = function () { want = false; mem('0'); try { T.exitFullscreen(); } catch (e) {} };
  try {
    T.onEvent('fullscreenChanged', function () { var on = !!T.isFullscreen; if (!on && want !== false) mem('0'); want = null; set(on); });
    T.onEvent('fullscreenFailed', function (e) { if (e && e.error === 'ALREADY_FULLSCREEN') { set(true); return; } if (e && e.error === 'UNSUPPORTED') { if (/^web/.test(T.platform) && !asked) { asked = true; addEventListener('pointerup', function () { if (!F.on && want) F.go(); }, { once: true, capture: true }); return; } F.ok = false; F.top = 0; clearInterval(tm); } paint(); try { window.dispatchEvent(new Event('prfull')); } catch (x) {} });
    T.onEvent('contentSafeAreaChanged', inset); T.onEvent('safeAreaChanged', inset);
  } catch (e) {}
  window.addEventListener('keydown', function (e) { if (e.key === 'F11' && F.ok) { e.preventDefault(); if (e.repeat) return; if (F.on) F.small(); else F.go(); } }, true);
  function start() { set(!!T.isFullscreen); if (!F.on && mem() !== '0') F.go(); }
  if (document.body) start(); else document.addEventListener('DOMContentLoaded', start);
})();
