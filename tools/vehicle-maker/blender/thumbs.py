"""Menu pictures: small Blender renders of every vehicle, kit option, rim, tire and add-on part.

    python3 thumbs.py kit sedan | kit pickup | types | common 0 2 | common 1 2 | pack
"""
import base64
import io
import json
import os
import sys

from bake import CACHE, FULL
from cars import *
from parts import CATALOG
from specs import CARS
from wheels import rim, tire

DIR = CACHE + '/thumbs'
SIZE = (132, 88)
KIT = ('fbump', 'rbump', 'grille', 'spoiler', 'flares', 'steps', 'hood', 'roof', 'mirrors', 'exhaust', 'head', 'tail', 'bed')
SHOW = dict(body=1, cabin=1, windows=1, trim=1)
FROM = {  # camera direction, point to look at (share of length, width, height), picture width as a share of the length
    'fbump': ((1, -.75, .38), (.42, 0, .22), .62), 'grille': ((1, -.35, .2), (.46, 0, .28), .46), 'head': ((1, -.5, .22), (.44, -.1, .32), .52),
    'rbump': ((-1, -.65, .3), (-.43, 0, .2), .6), 'exhaust': ((-1, -.55, .2), (-.46, 0, .14), .52), 'tail': ((-1, -.5, .22), (-.45, -.08, .4), .54),
    'spoiler': ((-1, -.75, .5), (-.38, 0, .62), .66), 'flares': ((.35, -1, .25), (.0, 0, .3), 1.12), 'steps': ((.45, -1, .35), (.0, 0, .2), .9),
    'hood': ((1, -.6, .75), (.26, 0, .55), .62), 'roof': ((.8, -1, .5), (-.02, 0, .85), .72), 'mirrors': ((.9, -.75, .25), (.12, 0, .68), .56), 'bed': ((-1, -.6, .8), (-.28, 0, .6), .72)}
COL = {'body': '#2c62a8', 'cabin': '#2c62a8', 'windows': '#0c1a33', 'trim': '#12264a', 'grille': '#12264a', 'headtrim': '#12264a', 'tailtrim': '#12264a', 'hot': '#19e3ff', 'red': '#ff4d5e', 'lens': '#eafcff', 'tire': '#1a2a48', 'rim': '#cfe6f5', 'paint': '#f58a3a', 'dark': '#262a33'}


def paint(o, c, rough=.35, metal=0):
    o.data.materials.clear()
    o.data.materials.append(material(c, COL[c], rough, metal, .6))
    crease(o)


def frame(d, look, width, path, samples=20):
    d = np.array(d, float) / np.linalg.norm(d)
    shoot(path, tuple(np.array(look) + d * 400), look, size=SIZE, samples=samples, transparent=True, ortho=width)


def wheels_on(c, rs, ts, hub):
    from wheels import wheel
    yo = c.body_y(c.xf, c.ax + 4) - 0.5
    one = wheel(rs, ts, c.R, c.R * 0.9)
    for x in (c.xf, c.xr):
        for part, src in one.items():
            o = move(dup(src), x=x, y=yo, z=c.ax)
            paint(o, part)
            q = flip_y(o)
            paint(q, part)
    drop(*one.values())


def kit(name):
    c = Car(**CARS[name])
    P = detail(c)
    wheels_on(c, 1, 1, None)
    L, H = c.nose - c.tail, max(z for _, z in c.roof)
    for k, o in P.items():
        b = k.partition(':')[0]
        hot = b in KIT and b not in ('head', 'tail', 'grille')
        paint(o, 'hot' if hot or b in ('head', 'grille') else 'red' if b == 'tail' else COL.get(b) and b or 'body')
        o.hide_render = b not in SHOW
    stock = {'grille': 1, 'head': 1, 'tail': 1}
    for b in KIT:
        if (b == 'bed') != (name == 'pickup'):
            continue
        opts = sorted({int(k.split(':')[1]) for k in P if k.startswith(b + ':')} | {0})
        d, lk, w = FROM[b]
        for i in opts:
            on = [k for k in P if k in ('%s:%d' % (b, i), '%strim:%d' % (b, i))] + ['%s:%d' % (s, n) for s, n in stock.items() if s != b] + ['%strim:1' % s for s in ('head', 'tail') if s != b]
            for k in on:
                if k in P:
                    P[k].hide_render = False
                    base = k.partition(':')[0]
                    if base == 'grille':
                        paint(P[k], 'hot' if b == 'grille' else 'trim')
                    if base == 'head':
                        paint(P[k], 'hot' if b == 'head' else 'lens')
            frame(d, (c.tail + L * (lk[0] + .5), W2(c) * lk[1], H * lk[2]), L * w, '%s/%s_%d.png' % (DIR, b, i))
            for k in on:
                if k in P:
                    P[k].hide_render = True


def W2(c):
    return c.W2


def common(part, of):
    jobs = [('rim:%d' % i, lambda i=i: rim(i, 6.2)) for i in range(9)] + [('tire:%d' % i, lambda i=i: tire(i, 8.6, 7.0, 6.2)) for i in range(5)] + [('part:' + q[0], q[4]) for q in CATALOG]
    for key, fn in jobs[part::of]:
        o = fn()
        path = '%s/%s.png' % (DIR, key.replace(':', '_'))
        kind, _, pid = key.partition(':')
        extra = []
        if kind == 'part':
            paint(o, 'hot')
            v = np.array([q.co for q in o.data.vertices])
            r = max(4.6, np.abs(v[:, :2]).max() + 0.8)
            pl = bevel(cube(-r, r, -r * .8, r * .8, -0.9, 0.0), 0.2)
            paint(pl, 'body')
            extra = [pl]
            d = (.35, .75, .8) if pid in ('scoop', 'scoop_wedge', 'splitter', 'ears', 'vent') else (-.8, -.5, .55) if pid.startswith('mirror') else (.3, -.8, .85)
            zc = max(0, v[:, 2].max() * .32)
            frame(d, (0, 0, zc), max(2 * r * 1.2, (v[:, 2].max() + r) * 1.65), path)
        elif kind == 'rim':
            paint(o, 'hot', .25, .3)
            t = tire(1, 8.6, 7.0, 6.2)
            move(t, z=1.3)
            paint(t, 'tire')
            f = cyl(6.4, -1, 0)
            paint(f, 'tire')
            extra = [t, f]
            frame((.25, -.3, 1), (0, 0, 0), 27, path)
        else:
            paint(o, 'hot')
            r = move(rim(1, 6.2), z=-1.3)
            paint(r, 'rim')
            f = cyl(6.4, -4, -1.3)
            paint(f, 'dark')
            extra = [r, f]
            frame((.9, -.6, .75), (0, 0, -3), 29, path)
        drop(o, *extra)


def types():
    from look import dress, PAINT
    builds = json.loads(os.environ.get('BUILDS', '[]'))
    for b in builds:
        reset()
        c, keep = dress(b['car'], b['opts'])
        studio(sun=1.5, world=.55)
        L = c.nose - c.tail
        frame((1, -1.05, .42), ((c.nose + c.tail) / 2, 0, max(z for _, z in c.roof) * .47), L * 1.18, '%s/type_%s.png' % (DIR, b['id']), 40)


def pack():
    from PIL import Image
    files = sorted(f for f in os.listdir(DIR) if f.endswith('.png'))
    cols = 12
    rows = -(-len(files) // cols)
    sheet = Image.new('RGBA', (cols * SIZE[0], rows * SIZE[1]))
    keys = []
    for i, f in enumerate(files):
        sheet.paste(Image.open(DIR + '/' + f).convert('RGBA'), ((i % cols) * SIZE[0], (i // cols) * SIZE[1]))
        a, b = f[:-4].split('_', 1)
        keys.append(a + ':' + b)
    buf = io.BytesIO()
    sheet.save(buf, 'WEBP', quality=72, method=6)
    sheet.save('/tmp/v/sheet.png')
    json.dump(dict(cols=cols, rows=rows, keys=keys, src='data:image/webp;base64,' + base64.b64encode(buf.getvalue()).decode()), open(CACHE + '/thumbs.json', 'w'))
    print(len(files), 'pictures', len(buf.getvalue()) // 1000, 'kB')


if __name__ == '__main__':
    os.makedirs(DIR, exist_ok=True)
    what = sys.argv[1]
    if what == 'pack':
        pack()
    elif what == 'types':
        types()
    else:
        reset()
        studio(sun=1.7, world=.6)
        kit(sys.argv[2]) if what == 'kit' else common(int(sys.argv[2]), int(sys.argv[3]))
