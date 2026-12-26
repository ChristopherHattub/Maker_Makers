#!/usr/bin/env python3
"""The pictures of the "Tips for a good print" section on the printing guides page, in the homepage tile style.
python3 tools/tile-art/tips.py <out dir> [id,id,...] [--size 640] [--samples 48]   writes <out dir>/<id>.webp (4:3)
Needs `pip install bpy numpy pillow`; no captured models. The tips themselves are GUIDE_TIPS in js/guides-data.js."""
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import kit
from kit import *
from props import droplet, check

GOLD, NAVY = '#d9a441', '#2a3a7a'


def spool(x, y, z=0, s=.8, c='#ff5a7a', rz=-28, side='#eef3ff'):
    """A filament spool standing on its rim"""
    with at(x, y, z + s, s, rz, 90):
        cyl(0, 0, -.3, .84, .6, c, b=.04, rough=.35)
        for i in range(7): ring(0, 0, -.27 + i * .09, .845, .045, c, rough=.35)
        for h in (-.36, .36):
            ring(0, 0, h, .93, .07, side); ring(0, 0, h, .3, .09, side)
            for a in range(0, 360, 60): q = math.radians(a); tube([(.3 * math.cos(q), .3 * math.sin(q), h), (.93 * math.cos(q), .93 * math.sin(q), h)], .055, side)
        cyl(0, 0, .3, .24, .04, NAVY, b=0)


def bed(x=0, y=0, z=0, w=2.9, d=2.0, c=GOLD):
    """A printer's bed with its steel plate; returns the height of the plate's top"""
    box(x, y, z, w + .16, d + .16, .16, NAVY, .05); box(x, y, z + .17, w, d, .05, c, .02, rough=.75); box(x, y - d / 2 - .07, z + .17, .5, .2, .05, c, .02, rough=.75)
    return z + .22


def nozzle(x, y, z, s=1):
    """A hotend; z = the nozzle's tip"""
    with at(x, y, z, s):
        cyl(0, 0, 0, .05, .24, '#ffcf33', .19, 32, .01, metal=.4, rough=.3); cyl(0, 0, .24, .21, .13, '#ffcf33', n=6, b=.01, metal=.4, rough=.3)
        box(0, 0, .37, .74, .6, .34, '#ff5a4f', .06); cyl(0, 0, .71, .16, .12, '#c9d2ea'); [cyl(0, 0, .83 + i * .13, .34, .07, '#dfe8ff', b=.01) for i in range(5)]


def cross(x, y, z, s=.3):
    disc(x, y, z, s, '#fff', .05); [tube([(x - s * .4, y - .12, z - d * s * .4), (x + s * .4, y - .12, z + d * s * .4)], s * .13, '#ff4a5f') for d in (-1, 1)]


def snowflake(x, y, z, s=.3, c='#ffffff'):
    with at(x, y, z, s):
        for i in range(6):
            with at(ry=i * 60): tube([(0, 0, 0), (0, 0, 1)], .09, c, glow=.3); [tube([(0, 0, .55), (d * .3, 0, .85)], .08, c, glow=.3) for d in (-1, 1)]


def face(x, y, z, s=.2):
    for d in (-1, 1): ball(x + d * s, y, z, (s * .3, s * .2, s * .4), '#1c1633', rough=.1); ball(x + d * s - s * .08, y - s * .16, z + s * .14, s * .11, '#fff', glow=1); ball(x + d * s * 1.75, y + .02, z - s * .5, (s * .32, s * .1, s * .2), '#ff8fa8')
    tube([(x + s * .4 * math.cos(a), y, z - s * .25 + s * .3 * math.sin(a)) for a in np.linspace(math.pi * 1.1, math.pi * 1.9, 9)], s * .09, '#1c1633')


def wash():
    with at(.1, .45, .1, 1, rx=68, rz=-4):
        box(0, 1.05, -.05, 2.7, 2.1, .07, GOLD, .03, rough=.7); box(0, 2.16, -.05, .55, .25, .07, GOLD, .02, rough=.7)
    for i in range(34):
        a, h = R.uniform(-1.25, .75), R.uniform(.15, 1.25)
        ball(a, .33 + h * .38 - .12, h + .05, R.uniform(.07, .19), '#ffffff', rough=.3, glow=.15)
    for i in range(26): ball(R.uniform(-1.6, 1.7), R.uniform(-.5, .3), .05, R.uniform(.1, .24), '#ffffff', rough=.3, glow=.15)
    with at(.55, .42, 1.15, 1, rx=68, ry=0, rz=-4): box(0, 0, .0, .95, .62, .26, '#ffd93d', .08, rough=.95, rz=-18); box(0, 0, .24, .95, .62, .1, '#3fbf8f', .04, rough=.95, rz=-18)
    with at(-1.5, -.1, 0, 1.0):   # washing-up liquid
        lathe([(.24, 0), (.32, .06), (.33, .75), (.24, 1.0), (.12, 1.12), (.12, 1.2)], '#ff6fa8', rough=.15); cyl(0, 0, 1.2, .15, .14, '#ffffff'); cyl(0, 0, 1.34, .06, .16, '#ffffff', .04)
        ball(0, -.33, .55, (.17, .05, .2), '#ffffff')
        droplet(0, -.37, .54, .1)
    for a, b, c, r in ((-.75, .3, 2.05, .13), (-1.15, .4, 1.75, .09), (1.5, .3, 1.7, .15), (1.25, .5, 2.2, .1), (1.65, .2, 1.1, .1), (-.35, .4, 2.3, .08)): bubble(a, b, c, r)


def dry():
    box(-.1, .3, 0, 2.5, 1.7, .12, '#ffffff', .05)
    spool(-.35, .3, .14, .82, '#ff8a3d')
    with at(.72, -.15, .14, 1, -14): box(0, 0, 0, .52, .24, .44, '#ffffff', .1, rough=.9); [ball(a, -.13, b, .045, '#4aa8ff') for a in (-.13, 0, .13) for b in (.15, .28)]   # drying beads
    box(-.1, .3, .1, 2.4, 1.6, 1.82, '#cfeeff', .06, alpha=.16, rough=.05)
    box(-.1, .3, 1.92, 2.56, 1.76, .16, '#3f7bff', .06)
    for d in (-.75, .55): box(d, -.6, 1.72, .26, .08, .34, '#ffd93d', .03)
    for a, b, c, r in ((-1.72, .2, 1.95, .17), (-1.65, -.3, 1.05, .13), (1.6, .1, 2.05, .19), (1.72, -.3, 1.2, .14), (1.48, -.5, .45, .11), (-1.62, -.5, .3, .1)): droplet(a, b, c, r)


def preset():
    with at(.45, .75, 0, 1.12):
        box(0, 0, .3, 2.0, .12, 1.4, '#23264a', .05); box(0, .1, 0, .2, .12, .4, '#23264a'); box(0, 0, 0, .85, .5, .06, '#23264a'); box(0, -.06, .38, 1.84, .04, 1.24, '#eaf3ff', .01, glow=.35)
        ring(-.5, -.12, 1.05, .24, .1, '#4cd97b', rx=90)   # the chosen filament
        for i, (w, c) in enumerate(((.62, '#4cd97b'), (.45, '#a9bbdc'), (.55, '#a9bbdc'))): box(.1 + w / 2, -.1, 1.2 - i * .19, w, .03, .09, c, .02)
        for i, (t, c) in enumerate(((.62, '#ff5a4f'), (.35, '#4aa8ff'))):   # nozzle and bed heat
            box(0, -.1, .72 - i * .2, 1.45, .03, .06, '#c3d0ea', .02); ball(-.72 + 1.45 * t, -.14, .75 - i * .2, .085, c)
    spool(-1.05, -.2, 0, .72, '#4cd97b', -24)
    check(1.42, -.1, 1.95, .3)


def flat():
    for x, up in ((-.93, True), (.93, False)):
        z = bed(x, .3, 0, 1.6, 1.5)
        if up: dome(x, .3, z, .62, '#8a5bff', 1.15, rough=.35); face(x, -.33, z + .36, .15)
        else:
            with at(x + .02, .3, z + .7, 1, ry=163): dome(0, 0, 0, .62, '#8a5bff', 1.15, rough=.35)
            for d in (-1, 1): tube([(x + d * (.78 + .05 * math.cos(a)), .1, z + .55 + .26 * math.sin(a)) for a in np.linspace(-1, 1, 9)], .03, '#ffffff', glow=.4)
    check(-.93, .2, 2.02, .3); cross(.93, .2, 2.02, .3)


def supports():
    z = bed(0, .3, 0, 3.0, 1.7)
    c = '#ff8a3d'
    for d in (-1, 1):   # a bear holding its arms out
        ball(d * .27, .25, z + .12, (.25, .3, .17), c, rough=.4); tube([(d * .3, .3, z + .84), (d * .8, .3, z + 1.0), (d * 1.12, .3, z + 1.02)], .19, c, rough=.4); ball(d * 1.12, .3, z + 1.02, .21, c, rough=.4)
        ball(d * .36, .32, z + 1.92, (.17, .11, .17), c, rough=.4); ball(d * .36, .23, z + 1.92, (.1, .06, .1), '#ffd2a8')
    ball(0, .3, z + .58, (.5, .44, .56), c, rough=.4); ball(0, .0, z + .55, (.32, .18, .36), '#ffd2a8', rough=.4)
    ball(0, .25, z + 1.5, (.52, .45, .46), c, rough=.4); ball(0, -.17, z + 1.4, (.2, .1, .14), '#ffe6cc'); ball(0, -.27, z + 1.46, (.06, .04, .045), '#1c1633')
    for d in (-1, 1): ball(d * .22, -.15, z + 1.57, (.05, .035, .07), '#1c1633', rough=.1); ball(d * .22 - .015, -.185, z + 1.6, .018, '#fff', glow=1); ball(d * .35, -.09, z + 1.42, (.07, .03, .045), '#ff8f9f')
    s = '#8be9ff'
    for d in (-1, 1):
        x = d * 1.08
        cyl(x, .3, z, .26, .07, s, .2, rough=.3); tube([(x, .3, z), (x, .3, z + .5)], .085, s, rough=.3)
        for a, b in ((-.2, 0), (.2, 0), (0, -.13), (0, .13)): tube([(x, .3, z + .42), (x + a * .6, .3 + b * .6, z + .7), (x + a, .3 + b, z + .9)], .055, s, rough=.3)


def brim():
    z = bed(0, .3, 0, 3.0, 1.9, '#5b6bd0')
    c = '#ffc531'
    cyl(0, .25, z, .92, .035, c, b=.01); [ring(0, .25, z + .035, r, .035, '#ffd76a') for r in (.5, .64, .78, .9)]
    with at(0, .25, z):   # a tall thin giraffe
        for a in (-.17, .17):
            for b in (-.13, .13): cyl(a, b, 0, .075, .5, '#ffc531')
        ball(0, 0, .62, (.34, .26, .24), '#ffc531'); tube([(.14, 0, .65), (.22, 0, 1.2), (.24, 0, 1.68)], .12, '#ffc531', taper=.8)
        ball(.2, -.03, 1.74, (.2, .19, .17), '#ffc531'); ball(.13, -.2, 1.67, (.13, .1, .09), '#fff0c8')
        for d in (.12, .3): cyl(d, .02, 1.86, .025, .17, '#8a4a2a'); ball(d, .02, 2.05, .05, '#8a4a2a')
        for d in (.08, .26): ball(d, -.19, 1.8, (.028, .02, .038), '#1c1633')
        for d in (.02, .4): ball(d, .03, 1.82, (.09, .04, .05), '#ffc531')
        for p in ((-.12, -.23, .7), (.08, -.25, .62), (-.2, -.18, .55), (.15, -.11, .98), (.24, -.115, 1.22), (.2, -.11, 1.42)): ball(*p, (.06, .03, .06), '#d9803a')
    for d in (-1, 1):   # it grips the plate
        with at(d * 1.25, -.35, z + .25, .3): plate([(-.14, .5), (.14, .5), (.14, 0), (.36, 0), (0, -.5), (-.36, 0), (-.14, 0)], '#ffffff', .05, .04, glow=.3)


def first():
    z = bed(0, .35, 0, 3.2, 2.1)
    c = '#4ad0c0'
    P = []
    for i in range(8):
        y = -.42 + i * .215; xs = (-1.15, 1.05) if i % 2 == 0 else (1.05, -1.15)
        if i == 7: xs = (xs[0], .25)
        P += [(xs[0], y, z + .05), (xs[1], y, z + .05)]
    tube(P, .08, c, rough=.3)
    nozzle(.25, 1.085, z + .13, .95)
    with at(-.78, -.55, z + .62, 1, ry=-24, rx=-14):   # a magnifying glass
        ring(0, 0, 0, .46, .07, '#ff5a7a', rx=90); disc(0, 0, 0, .43, '#e8f8ff', .01, alpha=.3, rough=.05); tube([(0, 0, -.5), (0, 0, -1.02)], .09, '#8a5bff')


def cool():
    r = 2.6; a = np.linspace(-34, 34, 31)
    top = [(r * math.sin(math.radians(q)), r * math.cos(math.radians(q)) - r + .85) for q in a]
    low = [((r - .07) * math.sin(math.radians(q)), (r - .07) * math.cos(math.radians(q)) - r + .85) for q in a]
    with at(0, .3, 0): plate(top + low[::-1], GOLD, .85, .015, rough=.7)   # the plate, bent
    for d in (-1, 1):   # mittens that bend it
        ball(d * 1.52, -.15, .36, (.24, .42, .2), '#ff5a7a', rough=.8); ball(d * 1.3, -.42, .56, (.2, .13, .1), '#ff5a7a', rough=.8); cyl(d * 1.6, -.15, .06, .22, .16, '#ffffff', b=.05, rough=.9)
    with at(0, .15, 1.08, 1, ry=-7):   # a chick that popped off
        ball(0, 0, .42, (.48, .44, .44), '#ffd23f', rough=.4); [ball(d * .45, -.05, .4, (.12, .2, .24), '#ffb92e') for d in (-1, 1)]
        face(0, -.42, .5, .14); ball(0, -.47, .4, (.08, .1, .05), '#ff7a2b'); [ball(d * .18, -.15, .0, (.13, .17, .05), '#ff7a2b') for d in (-1, 1)]
        tube([(0, 0, .84), (.04, 0, .98)], .04, '#ffb92e')
    for d in (-1, 0, 1): tube([(d * .34, -.1, .92), (d * .42, -.1, 1.04)], .03, '#ffffff', glow=.4)
    snowflake(-1.35, .8, 1.7, .34); snowflake(1.4, .8, 1.6, .28); snowflake(.95, 1.2, 2.0, .17); snowflake(-.8, 1.2, 1.95, .13)


# id: (backdrop, floor, props)
TIPS = {
    'wash': (('#2f9be0', '#c4efff', 'tilesbg', '#5cb6ee'), ('#8fdcf5', 'plain'), wash),
    'dry': (('#3b3fa8', '#8fb4ff', 'plain'), ('#5a63d0', 'plain'), dry),
    'preset': (('#ff9f6b', '#ffe3b8', 'plain'), ('#c98a4a', 'planks', '#be7f40'), preset),
    'flat': (('#16a394', '#b4f5dc', 'dots', '#2bb3a2'), ('#0f7f78', 'plain'), flat),
    'supports': (('#4a2fb0', '#b69cff', 'halo', '#e6d9ff'), ('#6a4fd0', 'plain'), supports),
    'brim': (('#2f8f6b', '#d2f7b0', 'plain'), ('#7ad07a', 'plain'), brim),
    'first-layer': (('#d9437a', '#ffc2a8', 'rays', '#e2577f'), ('#7a2a6a', 'plain'), first),
    'cool': (('#1f6fd0', '#bfe8ff', 'halo', '#f2fbff'), ('#e6f5ff', 'plain'), cool),
}

if __name__ == '__main__':
    from PIL import Image
    opt = {}; a = sys.argv[1:]
    for k in ('--size', '--samples'):
        if k in a: i = a.index(k); opt[k] = int(a[i + 1]); del a[i:i + 2]
    out = os.path.abspath(a[0]); os.makedirs(out, exist_ok=True)
    for id_ in (a[1].split(',') if len(a) > 1 else list(TIPS)):
        bg, fl, props = TIPS[id_]
        kit.reset(sum(map(ord, id_))); kit.camera(elev=16, look=1.08); kit.backdrop(*bg); kit.floor(*fl); kit.light(); props()
        r = bpy.context.scene.render; r.use_border = r.use_crop_to_border = True; r.border_min_x, r.border_max_x, r.border_min_y, r.border_max_y = 0, 1, .125, .875
        png = f'{out}/{id_}.png'; kit.render(png, opt.get('--size', 640), opt.get('--samples', 48))
        Image.open(png).convert('RGB').save(f'{out}/{id_}.webp', quality=84, method=6); os.remove(png)
        print('TIP', id_, flush=True)
