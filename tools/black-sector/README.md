# Black Sector: work files (not part of the page)
- `src/` + `mk.sh` = the parts of `black-sector/index.html` (joined in the order of their numbers). The page on `main` is the truth: when it was changed by hand, cut it again.
- `tool/` = Python tools that make the map (rooms, furniture, atlas, baked light, floor, walls -> `black-sector/m/`), the people, movements, guns and portraits. They need numpy, scipy, scikit-image, numba, PIL and models and textures from polyhaven.com (CC0, `ph.py` lists them).
- `snd/` = list of the CC0 sounds (`want.json`, `meta.json`), the mixer and the sound code (`55.tpl`).
- `t/` = checks: `node t/pg.js t/<script>.js out/<name> <width> <height> <touch 1/0> [query]`; `bal.js`, `hum.js` = balance without pictures.
Paths inside point to the folder they were written in: change them first.

Online (stage 2):
- `cf/meta.json` = metadata of the Worker `playrush-sector`. Bundle: `esbuild server/cf/sector.js --bundle --format=esm --platform=neutral --main-fields=main,module --minify --outfile=cf/sector.mjs`, then `PUT /accounts/<id>/workers/scripts/playrush-sector` (`-F metadata=@cf/meta.json;type=application/json -F sector.mjs=@cf/sector.mjs;type=application/javascript+module`). `migrations` only at the very first upload (done 2026-12-26).
- `t/net.js phones seconds delay jitter stall seed` = a whole online match without pictures with a made-up clock (corrections, jerks, hits, traffic); `t/netd.js` = the same, every shot compared with the server.
- `t/two.js script.js out N` = several real browsers in one room (`WSP` = port of the room server, `W`, `H`, `DPR`, `LANG_`), scripts `n1`-`n9`: lobby, whole match, cut and come back, signs, movement measured frame by frame, falling and watching a friend. `t/lay.js` = layout of all online pages in 3 languages.
- `t/fast.js` = the room server with short rounds, `t/fastk.js` = with somebody falling, `t/slow.js port target delay jitter` = a slow line, `t/mf.js` = the Worker bundle in Cloudflare's own runtime.
