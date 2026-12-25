"""Quick look at one vehicle: python3 look.py sedan [opt=value ...] [view=a|b|c|d] -> /tmp/v/<car>_<view>.png"""
import sys, time
from cars import *
from specs import CARS
from kit import _polys

PAINT = {'body': ('#f58a3a', .28, 0, 1), 'cabin': ('#f58a3a', .28, 0, 1), 'windows': ('#10141a', .08, 0, 1), 'trim': ('#23262c', .45, 0, 0), 'grille': ('#23262c', .4, 0, 0),
         'head': ('#e9eef5', .15, 0, 1), 'tail': ('#d8202c', .2, 0, 1), 'headtrim': ('#17191d', .3, 0, 0), 'tailtrim': ('#17191d', .3, 0, 0), 'bed': ('#23262c', .5, 0, 0), 'exhaust': ('#9aa3ad', .25, 1, 0), 'rim': ('#c9ced6', .3, .7, 0), 'tire': ('#17191d', .7, 0, 0)}
BLACK = ('fbump', 'rbump', 'steps', 'roof', 'flares')
VIEWS = {'a': ((165, -150, 62), (0, 0, 13)), 'b': ((-165, -140, 75), (-2, 0, 13)), 'c': ((0, -330, 22), (-2, 0, 15)), 'd': ((330, 0, 30), (0, 0, 15)), 'e': ((-330, 0, 30), (0, 0, 15)), 'f': ((250, -95, 55), (8, 0, 13)), 'g': ((-250, -95, 60), (-8, 0, 13)), 't': ((1, 0, 380), (0, 0, 0))}
STOCKRIM = dict(sedan=1, sport=3, hatch=7, suv=2, pickup=6, van=5)
STOCK = dict(grille=1, fbump=1, rbump=1, head=1, tail=1, headtrim=1, tailtrim=1, bed=0, mirrors=1, handles=1, exhaust=1, flares=0, steps=0, hood=0, spoiler=0, roof=0)


def dress(name, opts, wheels=True):
    c = Car(**CARS[name])
    t = time.time()
    P = detail(c)
    print(name, 'built in', round(time.time() - t, 1), 's')
    for k, o in P.items():
        bad = problems(o)
        if bad:
            print('  BAD', k, bad)
    keep = {}
    for k, o in P.items():
        base, _, i = k.partition(':')
        if base in ('headtrim', 'tailtrim'):
            opts[base] = opts.get(base[:4], 1)
        if i and int(i) != opts.get(base, STOCK.get(base, 0)):
            drop(o)
            continue
        col = PAINT.get(base) or (PAINT['trim'] if base in BLACK else PAINT['body'])
        o.data.materials.clear()
        o.data.materials.append(material(base, *col))
        crease(o)
        keep[k] = o
    if wheels:
        from wheels import wheel
        yo = c.body_y(c.xf, c.ax + 4) - 0.5
        one = wheel(opts.get('rim', STOCKRIM.get(name, 1)), opts.get('tire', 2 if c.R > 10 else 1), c.R, c.R * 0.86)
        for x in (c.xf, c.xr):
            for s in SIDES:
                for part, src in one.items():
                    o = dup(src)
                    move(o, x=x, y=yo, z=c.ax)
                    if s < 0:
                        move(o, s=(1, -1, 1))
                    o.data.materials.clear()
                    o.data.materials.append(material(part, *PAINT[part]))
                    crease(o)
        drop(*one.values())
    return c, keep


if __name__ == '__main__':
    name = sys.argv[1]
    kv = dict(a.split('=') for a in sys.argv[2:])
    views = kv.pop('view', 'ab')
    tag = kv.pop('tag', '')
    reset()
    c, _ = dress(name, {k: int(v) for k, v in kv.items()})
    studio(sun=1.5, world=.4, floor=-c.gh)
    for v in views:
        loc, look = VIEWS[v]
        shoot('/tmp/v/%s%s_%s.png' % (name, tag, v), loc, look, samples=20, size=(1000, 620), lens=78)
