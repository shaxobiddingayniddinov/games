# New-game announcements
Every new `*.json` file here is sent by the bot to all its users (and to the channel, if `CHANNEL` is set)
by `.github/workflows/announce.yml` through the bot worker's `/announce` endpoint. One file per new game:

```json
{ "slug": "game-folder", "title": "Game Name", "emoji": "🎮",
  "tagline": "One exciting sentence.", "features": ["up to 5 short bullets"], "tags": ["puzzle"] }
```
The cover `img/<slug>.jpg` is used as the post picture. Each game is sent to users only once (add `"force": true` to send again). To re-post an old file:
GitHub → Actions → "Announce new games" → Run workflow → `announce/<slug>.json`.
