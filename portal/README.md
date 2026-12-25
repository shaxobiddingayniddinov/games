# Portal builds (CrazyGames)

`python3 portal/build.py riftbow <out dir>` (or `silk-drift`) makes `<out>/<game>.zip` from the live game page. `--test` keeps `?debug`.

- `portal.js` is loaded first. It gives the game `window.PR` (wallet, saves, toasts) without Telegram, and `window.PORTAL`
  (CrazyGames SDK v3): saves in the player's account, `gameplayStart/Stop`, `happytime`, the portal's sound switch, ads.
- `build.py` holds the list of changes for every game. Each piece must be found exactly once, otherwise the build stops:
  fix the list when the game page has changed. No links and no requests to other servers may be left (checked).
- Without the SDK, with an ad blocker or in Basic Launch the game works the same, only the video offers are hidden.
- No ads at all for players in Uzbekistan. A midgame ad is asked only between two runs, never during one.
- English is always the first language (owner's wish); the others are in the settings.
- Not in the portal version: playing with friends (portals want their own invite system), coin shop, hub, missions.

Silk Drift: six car bodies that look too much like real brands (`SD_OUT` and the van) are left out and drawn by our own code,
their authors are taken out of the credits; the other CC BY authors are on the Credits page (needed by the licence).

CrazyGames: no new games from new developers between 21 December and 10 January (drafts and the preview work), and only one
game at a time may wait for review or be in Basic Launch.

New game: add an entry to `GAMES` (title, page changes, script changes, files) and check the zip with a pretend SDK
(ads ok, ads off, no SDK, country UZ), in 907x510, 1366x768, 1920x1080 and on phones both ways.
