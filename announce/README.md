# New-game announcements
Every new `*.json` file here is sent by the bot to all its users (and to the channel, if `CHANNEL` is set)
by `.github/workflows/announce.yml` through the bot worker's `/announce` endpoint. One file per new game:

```json
{ "slug": "game-folder", "title": "Game Name", "emoji": "🎮",
  "tagline": "One exciting sentence.", "features": ["up to 5 short bullets"], "tags": ["puzzle"] }
```
The cover `img/<slug>.jpg` is used as the post picture. Each game is sent to users only once (add `"force": true` to send again). To re-post an old file:
GitHub → Actions → "Announce new games" → Run workflow → `announce/<slug>.json`.

News about several games in one post (2026-12-25): own `slug` (for example `news-2026-12-25`, picture `img/<slug>.jpg`), `head` = headline instead of
"NEW GAME", `games` = `[{ "slug", "text" }]` one button each, `foot` = last line, `tr` = `{ "uz": {...}, "ru": {...} }` the same texts in the user's
language (works for new games too). See `news-2026-12-25.json`. The bot must be deployed before the file is pushed.
