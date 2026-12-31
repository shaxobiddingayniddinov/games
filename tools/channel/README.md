# Channel @PlayRushGames: pictures and drafts
Nothing here is sent. `node shot.js` = pictures (`posts.json`), `python3 sheet.py` = overview, `node mk.js` = `posts/*.json` + check with the real bot code.
After the owner's yes to one post: copy `posts/<f>.json` to `announce/` and `out/<f>.jpg` to `img/` on main; the workflow posts it (channel only).

## Look
Cover 1280x720 + dark band (#140c2b) with the sign and one hook in English (owner, 2026-12-31: all words on pictures are English; the text under them is Uzbek + Russian). The colour says what kind of post it is:
new game #ffb81f, update #4fc8ff, question #ff8a1e, challenge #ff5d5d, call a friend #3fe0a0, trick #c5f53a.

## Text templates (Uzbek first, then Russian, together under 1020 letters)
- New game: name + question / 1 scene from the game / 3 facts / question / button
- Update: "<game>: what is new" / what changed for the player / how to find it / "What next?" / button
- Question: situation / A / B / "A or B?" / button
- Challenge: task that everybody can check on a screenshot / "Send your screenshot" / button (never promise prizes)
- Call a friend: funny scene for 2-4 people / how many can play / "Tag a friend" / button
- Trick: one trick in 2-3 steps / "Did you know it?" / button

## Week (Tashkent)
Mon 19:00 question, Wed 19:00 trick or update, Fri 19:00 new game or call a friend, Sun 18:00 challenge.
The bot writes to all users only for big new games, at most once a week.

## Prompts for the owner's AI tool
Avatar: Channel icon for a mobile games brand, one bold play triangle leaning forward with three short speed lines on its left, dark ink violet shape on a flat warm yellow background, thick simple forms, centered, readable at 40 pixels, lots of empty margin for a circle crop, no text, no letters, square 1:1.
Banner: Wide key art for a games channel, four heroes running towards the camera side by side: a desert truck driver with goggles, a tennis player in blue, a special forces operator in dark armor, a street racer with a helmet, each lit by the color of their own world (sand, stadium blue, orange sparks, neon rain), dynamic low angle, semi-realistic 3D game art, empty dark violet space on the left third for a title, no text, no logos, no real brands, 16:9.
Post art: Semi-realistic 3D game cover art, <one scene with one big subject>, strong diagonal motion, dramatic light, clean dark area in the lower left for a title, no text, no logos, no real brands, 16:9, 1920x1080.
