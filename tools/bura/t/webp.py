# python3 webp.py <dir with pngs> <bura/h>: small pictures of the heroes for menus (p) and for the cards (c)
import sys
from PIL import Image
for k in 'goat hare fox bear cat coon sheep cock wolf owl boar stag'.split():
    Image.open(f'{sys.argv[1]}/{k}.png').resize((192,192),3).save(f'{sys.argv[2]}/{k}p.webp',quality=86,method=6)
    Image.open(f'{sys.argv[1]}/{k}_court.png').resize((288,288),3).save(f'{sys.argv[2]}/{k}c.webp',quality=88,method=6)
