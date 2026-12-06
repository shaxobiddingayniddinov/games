# Channel announcements
Every new `*.json` file here is posted to the Telegram channel by `.github/workflows/announce.yml`
(through the bot worker's `/announce` endpoint). One file per new game:

```json
{ "slug": "game-folder", "title": "Game Name", "emoji": "🎮",
  "tagline": "One exciting sentence.", "features": ["up to 5 short bullets"], "tags": ["puzzle"] }
```
The cover `img/<slug>.jpg` is used as the post picture. To re-post an old file:
GitHub → Actions → "Announce new games" → Run workflow → `announce/<slug>.json`.
