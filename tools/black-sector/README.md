# Black Sector: work files (not part of the page)
- `src/` + `mk.sh` = the parts of `black-sector/index.html` (joined in the order of their numbers). The page on `main` is the truth: when it was changed by hand, cut it again.
- `tool/` = Python tools that make the map (rooms, furniture, atlas, baked light, floor, walls -> `black-sector/m/`), the people, movements, guns and portraits. They need numpy, scipy, scikit-image, numba, PIL and models and textures from polyhaven.com (CC0, `ph.py` lists them).
- `snd/` = list of the CC0 sounds (`want.json`, `meta.json`), the mixer and the sound code (`55.tpl`).
- `t/` = checks: `node t/pg.js t/<script>.js out/<name> <width> <height> <touch 1/0> [query]`; `bal.js`, `hum.js` = balance without pictures.
Paths inside point to the folder they were written in: change them first.
