#!/usr/bin/env python3
"""Turn the renders of tools/tile-art/render.py into the homepage tiles.
Usage: python3 scripts/build-tiles.py <render dir>   (needs Pillow)
Writes assets/thumbnails/tiles/<id>.webp (256 px), tiles/large/<id>.webp (512 px; workshop 1024 px) and js/tile-colors.js."""
import glob, os, re, sys
from PIL import Image

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
OUT = os.path.join(ROOT, 'assets', 'thumbnails', 'tiles')
os.makedirs(os.path.join(OUT, 'large'), exist_ok=True)
for f in sorted(glob.glob(os.path.join(sys.argv[1], '*.png'))):
    id_ = os.path.basename(f)[:-4]
    im = Image.open(f).convert('RGB')
    im.save(os.path.join(OUT, 'large', id_ + '.webp'), 'WEBP', quality=80, method=6)
    im.resize((256, 256), Image.LANCZOS).save(os.path.join(OUT, id_ + '.webp'), 'WEBP', quality=82, method=6)
src = open(os.path.join(ROOT, 'tools', 'tile-art', 'scenes.py'), encoding='utf-8').read()
caps = [(i, c) for i, c in re.findall(r"^T\('([^']+)', '(#\w+)'", src, re.M) if os.path.exists(os.path.join(OUT, i + '.webp')) and i != 'workshop']
with open(os.path.join(ROOT, 'js', 'tile-colors.js'), 'w', encoding='utf-8') as o:
    o.write('// Name plate colour of every homepage tile, by thumbnail id. Written by scripts/build-tiles.py from tools/tile-art/scenes.py.\n')
    o.write('const TILE_COLORS = {\n' + ',\n'.join(f"  '{i}': '{c}'" for i, c in sorted(caps)) + '\n};\n')
print(len(caps), 'tiles')
