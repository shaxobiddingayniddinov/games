# Last Van: work files
`bash build.sh` joins `src/*` into `last-van/index.html` and checks the syntax.
Checks (from `t/`, need Playwright): `bash all.sh 0` = 9 roads with two stand-ins, no pictures; `node pg.js <port offset> <WxH[p]> <script>` = the real page with `tc.js` (touches), `do.js` (every job by hand), `ui.js` (buttons on small screens), `ky.js` (keys), `lg.js` (env LG=1 uz, 2 ru), `mem.js`, `pf.js`, `cov2.js` (cover picture). Env `Q` = quality 0-3, `SV` = the save as JSON.
Sounds: `snd/mix.py` needs the Freesound files of `snd/got.json` in `snd/raw/` (`get.py`), `snd/mus.py` = our own music.
