# More props for scenes.py, built from the shapes in kit.py. Same rule: name(x, y, z, s, ...), z = where it stands (or its middle, in the air).
from kit import *
from kit import _sky as sky

_r = math.radians
def _arc(r, a0, a1, n=24, x=0, z=0, y=0): return [(x + r * math.cos(_r(a)), y, z + r * math.sin(_r(a))) for a in np.linspace(a0, a1, n)]
def _poly(pts, c, y=0, d=.03, b=.015, **k):
    with at(0, y, 0): plate(pts, c, d, b, **k)
def _rect(w, h, x=0, z=0): return [(x - w / 2, z - h / 2), (x + w / 2, z - h / 2), (x + w / 2, z + h / 2), (x - w / 2, z + h / 2)]


# ---- spooky, night, space ----
def lathe_pot(x, y, z=0, s=.55):
    with at(x, y, z, s): lathe([(.4, 0), (.75, .2), (.85, .6), (.65, .95), (.78, 1.05), (.7, 1.08), (.6, .95), (0, .95)], '#2a2440', rough=.35); cyl(0, 0, .93, .62, .05, '#9dff5a', b=0, glow=1); [ball(a, b, 1.02, r, '#b8ff7a', glow=.8) for a, b, r in ((-.2, -.1, .16), (.2, .05, .2), (0, .3, .12))]
def web(x, y, z, r=2.4, c='#ffffff'):
    z = sky(z)
    for i in range(8): a = i * math.pi / 4 + .2; tube([(x, y, z), (x + r * 1.3 * math.cos(a), y, z + r * 1.3 * math.sin(a))], .018, c, glow=.3)
    for q in (.25, .5, .75, 1):
        P = []
        for i in range(8):
            a0, a1 = i * math.pi / 4 + .2, (i + 1) * math.pi / 4 + .2
            for t in (0, .25, .5, .75): k = 1 - .12 * math.sin(math.pi * t); a = a0 + (a1 - a0) * t; P.append((x + r * q * k * math.cos(a), y, z + r * q * k * math.sin(a)))
        tube(P, .015, c, closed=True, glow=.3)
def moonlet(): moon(1.35, 4, 3.1, .42)
def crater(x, y, s=.4, c='#a9adcf'):
    ring(x, y, .02, s, s * .28, c); cyl(x, y, -.02, s * .85, .06, dark(c, .25), b=0)
def beam(): cyl(0, 0, 0, 1.15, .45, '#c9ff7a', .7, b=0, alpha=.28, glow=.9)
def fairy_dust():
    for i in range(16): star(R.uniform(-2, 2), R.uniform(.6, 1.8), R.uniform(.5, 3.3), R.uniform(.03, .08), '#fff6b0', R.uniform(0, 70), 4, .35, glow=1.6)
def skyline(c='#1c2566'):
    x = -2.9
    while x < 3: w = R.uniform(.45, .75); block(x + w / 2, 3.6, -1.2, w, R.uniform(1.5, 2.6), mix(c, '#3a48a0', R.random() * .5)); x += w + .03
    box(0, 2.6, -1.3, 7, .6, 1.4, dark(c, .3), 0)
def firework(x, y, z, r=.6, c='#ffd23f', n=14):
    z = sky(z)
    for i in range(n):
        a = 2 * math.pi * i / n; tube([(x + r * .3 * math.cos(a), y, z + r * .3 * math.sin(a)), (x + r * math.cos(a), y, z + r * math.sin(a))], .028, c, taper=.4, glow=1.3); ball(x + r * 1.15 * math.cos(a), y, z + r * 1.15 * math.sin(a), .04, '#fff', glow=1.5)


# ---- celebrations ----
def curtain(c='#a11f3f', w=.75):
    for d in (-1, 1):
        for i in range(5): cyl(d * (2.35 - i * w * .25), 3 + (i % 2) * .08, -.1, .16, 4.6, c if i % 2 else dark(c, .12), b=0, rough=.8)
    for i in range(7): ball(-2.1 + i * .7, 2.8, 3.75, (.42, .16, .42), c, rough=.8)
def tin_drum(x, y, s=.75, c='#e4475b'):
    with at(x, y, 0, s): cyl(0, 0, 0, .5, .7, c); [cyl(0, 0, h, .54, .1, '#ffd23f') for h in (0, .62)]; cyl(0, 0, .72, .48, .02, '#fff6e6', b=0); [tube([(.52 * math.cos(a), .52 * math.sin(a), .1), (.52 * math.cos(a + .26), .52 * math.sin(a + .26), .62), (.52 * math.cos(a + .52), .52 * math.sin(a + .52), .1)], .02, '#fff') for a in np.arange(0, 6.2, .52)]
def donut(x, y, z=0, s=.35, c='#ff8fc2'):
    with at(x, y, z + s * .32, s): ring(0, 0, 0, .68, .32, '#e0a35c'); ring(0, 0, .07, .68, .31, c, rough=.25); [ball(.68 * math.cos(a), .68 * math.sin(a), .37, (.07, .035, .035), ('#fff', '#ffe04a', '#4ad0ff')[i % 3]) for i, a in enumerate(np.arange(0, 6.2, .5))]
def pouch(x, y, s=.75, c='#7a4ad0'):
    with at(x, y, 0, s): lathe([(.35, 0), (.62, .15), (.68, .5), (.35, .88), (.28, .95), (.45, 1.2), (.38, 1.2), (.2, .97), (0, .97)], c, rough=.8); ring(0, 0, .93, .32, .05, '#ffd23f'); star(0, -.7, .45, .22, '#ffd23f', 0, 6, .58)
def infinity(x, y, z, s, c):
    z = sky(z)
    with at(x, y, z, s): tube([(math.cos(t) * 1.1 / (1 + math.sin(t) ** 2), 0, 1.1 * math.sin(t) * math.cos(t) / (1 + math.sin(t) ** 2)) for t in np.linspace(0, 2 * math.pi, 80)[:-1]], .11, c, closed=True, glow=.2)
def paint_pot(x, y, c, s=1):
    with at(x, y, 0, s): cyl(0, 0, 0, .3, .5, '#ffffff', .32); cyl(0, 0, .46, .28, .06, c, b=0, rough=.15); tube([(.1, -.32, .5), (.1, -.34, .3), (.1, -.33, .2)], .05, c, rough=.15); ring(0, 0, .5, .31, .025, '#d8e0f0')
def tulip(x, y, z=0, s=.8, c='#ff5a8a'):
    with at(x, y, z, s): tube([(0, 0, 0), (.04, 0, .5), (0, 0, 1.05)], .045, '#3f9d56'); leaf(.18, 0, .42, .42, '#4fb466', 22); lathe([(0, 1.0), (.2, 1.1), (.24, 1.3), (.17, 1.5)], c); [ball(.13 * math.cos(a), .13 * math.sin(a), 1.45, (.1, .1, .16), c) for a in np.arange(0, 6.2, 1.05)]
def nest():
    for i in range(9): ring(R.uniform(-.05, .05), R.uniform(-.05, .05), .06 + (i % 3) * .1, 1.2 + (i % 3) * .06 + R.uniform(-.06, .06), .07, ('#a8703f', '#c08a50', '#8f5c30')[i % 3], rx=R.uniform(-4, 4), ry=R.uniform(-4, 4), rough=.9)
def watering_can(x, y, z=0, s=.8, c='#4aa8ff'):
    with at(x, y, z, s): cyl(0, 0, 0, .42, .75, c, .36); tube([(-.35, 0, .2), (-.75, 0, .7), (-.85, 0, .85)], .08, c); cyl(-.9, 0, .84, .08, .14, dark(c, .1), .17, ry=-35); tube(_arc(.32, -80, 100, x=.42, z=.45), .05, c); tube(_arc(.3, 20, 160, z=.7), .05, c)
def pot(x, y, z=0, s=.5, c='#d9734a'):
    if z > 1.5:  # a small vase on a shelf
        with at(x, y, z, s): lathe([(.3, 0), (.5, .3), (.45, .7), (.22, .95), (.32, 1.15), (.24, 1.15), (.1, .9), (0, .9)], c)
        return
    with at(x, y, 0, s * 1.4 if z == 0 else z * 1.4): cyl(0, 0, 0, .3, .5, '#d9734a', .4); cyl(0, 0, .46, .45, .16, '#e4835a'); cyl(0, 0, .58, .38, .05, '#5a3420', b=0)
def carrot_patch(x, y):
    hill(x, y, 0, .6, '#8a5a3a', .35)
    for d in (-.3, 0, .3): cyl(x + d, y - .15, .16, .07, .14, '#ff8a32', .1); [tube([(x + d, y - .15, .3), (x + d + q * .1, y - .15, .55)], .035, '#4fb466', taper=.3) for q in (-1, 0, 1)]
def rose(x, y, z=0, s=1, c='#e4304f'):
    with at(x, y, z, s): tube([(0, 0, 0), (.05, 0, .5), (0, 0, 1.0)], .04, '#2f8f4a'); leaf(.17, 0, .5, .2, '#3f9d56', 55); leaf(-.12, 0, .68, .17, '#3f9d56', -55); ball(0, 0, 1.12, .2, c); [ball(.12 * math.cos(a), .12 * math.sin(a), 1.12 + .05 * (i % 2), (.16, .16, .19), mix(c, '#ffffff', .1 * (i % 3))) for i, a in enumerate(np.arange(0, 6.2, 1.05))]; tube([(.03 * t * math.cos(t), .03 * t * math.sin(t) - .06, 1.3 + .01 * t) for t in np.linspace(0, 8, 40)], .025, dark(c, .2))
def candy(x, y, z=0, s=.22, c='#ff5a8a'):
    with at(x, y, z + s, s, R.uniform(-30, 30), 0, R.uniform(-15, 15)): ball(0, 0, 0, (.8, .7, .7), c, rough=.2); [cyl(d * .95, 0, 0, .1, .5, lite(c), .5, ry=d * 90) if False else plate([(d * .7, 0), (d * 1.35, .45), (d * 1.25, 0), (d * 1.35, -.45)], lite(c), .1, .05) for d in (-1, 1)]; ring(0, 0, 0, .74, .07, '#fff', ry=90)
def blower(x, y, z):
    with at(x, y, z, .8, ry=-30): cyl(0, 0, 0, .1, .5, '#8a5bff', .06); tube([(0, 0, .5)] + [(.1 + .045 * t * math.cos(t), 0, .95 + .045 * t * math.sin(t)) for t in np.linspace(9, 1, 50)], .07, '#ffb02e')
def pillow(x, y, z=0, r=1.3, c='#e4356a'):
    ball(x, y, z + .4, (r, r * .75, .38), c, rough=.8); ring(x, y, z + .4, r * .985, .05, '#ffd23f') if False else None
    for a, b in ((-1, -1), (1, -1), (-1, 1), (1, 1)): ball(x + a * r * .78, y + b * r * .55, z + .4, .11, '#ffd23f')
def glass(x, y, z=0, s=.8, c='#ffd98a'):
    with at(x, y, z, s): lathe([(.32, 0), (.3, .05), (.05, .1), (.04, .6), (.2, .8), (.24, 1.5), (.2, 1.5), (0, 1.48)], '#eaf6ff', rough=.05, alpha=.5); cyl(0, 0, .78, .17, .5, c, .2, b=0, rough=.1, glow=.3)


# ---- farm, forest, fields ----
def hay(x, y, z=0, s=1):
    with at(x, y, z, s): cyl(0, 0, .45, .45, .7, '#e8bd55', rx=90, rough=.95) if False else box(0, 0, 0, 1.1, .7, .65, '#e8bd55', .08, rough=.95); [box(d, 0, 0, .06, .73, .68, '#c9463c', .02) for d in (-.3, .3)]; [tube([(R.uniform(-.5, .5), -.36, R.uniform(.05, .6)), (R.uniform(-.5, .5), -.39, R.uniform(.05, .6))], .012, '#c9983a') for _ in range(14)]
def wheat(x, y, z=0, s=1):
    for i in range(6):
        a = (i - 2.5) * .13; h = s * R.uniform(1.4, 1.9); X = lambda t: x + a * (1 + 2.2 * t); tube([(X(t), y, z + h * t) for t in (0, .4, .8)], .022, '#d9a83f')
        for j in range(5): [ball(X(.8 + j * .05) + d * .06, y, z + h * (.76 + j * .06), (.05, .05, .09), '#f0c257') for d in (-1, 1)]
def acorn(x, y, z=0, s=.3):
    with at(x, y, z + s * .9, s): ball(0, 0, 0, (.7, .7, .9), '#c98a4a', rough=.35); dome(0, 0, .18, .84, '#6b4022', .75); tube([(0, 0, .8), (.05, 0, 1.08)], .1, '#5a3420')
def stump(x, y, z=0, r=1.3, h=.8): cyl(x, y, z, r * 1.08, h, '#8a5a34', r, b=.05, rough=.9); cyl(x, y, z + h - .02, r * .93, .04, '#e6c08a', b=0); [ring(x, y, z + h + .02, r * q, .012, '#b9854a') for q in (.3, .55, .78)]
def corn(x, y, s=1.15):
    with at(x, y, 0, s): tube([(0, 0, 0), (0, 0, 1.9)], .06, '#6aa83f'); [tube([(0, 0, h), (d * .3, 0, h + .3), (d * .62, 0, h + .12)], .07, '#7cbf4a', taper=.15) for h, d in ((.3, 1), (.55, -1), (.95, 1), (1.2, -1), (1.45, 1))]; ball(.12, -.08, .95, (.12, .12, .28), '#ffd23f'); ball(-.12, -.08, 1.25, (.11, .11, .25), '#ffd23f'); [tube([(0, 0, 1.85), (q * .15, 0, 2.15)], .03, '#e8c05a') for q in (-1, 0, 1)]
def crow(x, y, z=0, s=.3, c='#2a2440'):
    with at(x, y, z, s): ball(0, 0, .75, (.6, .45, .5), c); ball(-.45, 0, 1.25, .34, c); plate([(-.75, 1.3), (-1.15, 1.18), (-.75, 1.08)], '#ffb02e', .06, .04); ball(-.55, -.3, 1.32, .06, '#fff'); plate([(.4, .8), (1.15, .75), (.45, .5)], c, .15, .05); [tube([(a, 0, .35), (a, 0, 0)], .05, '#ffb02e') for a in (-.15, .15)]
def birch(x, y, z=0, h=4.2):
    cyl(x, y, z, .15, h, '#f7f0e6', .12, b=0)
    for i in range(9): box(x + R.uniform(-.06, .06), y - .13, z + .3 + i * h / 10, .12, .05, .035, '#5a4a4a', 0)
    for a, b in ((-.3, .85), (.35, .92), (0, 1.0)): ball(x + a, y + .1, z + h * b, .55, ('#ffb02e', '#f08a32', '#ffc84a')[int(abs(a * 10)) % 3], rough=.9)
def log(x, y, z=0, s=.55, c='#8a5a34'):
    with at(x, y, z + s * .5, s, ry=90): cyl(0, 0, -2.2, .55, 4.4, c, b=.05, rough=.9)
def fern(x, y, z=0, s=1.2, c='#4a9e52'):
    for i in range(7): a = _r(20 + i * 23); tube([(x + s * math.cos(a) * u, y, z + s * (math.sin(a) * u * 1.2 - .45 * u * u)) for u in np.linspace(0, 1, 9)], .07, mix(c, '#c8e86b', .12 * (i % 3)), taper=.15, rough=.8)
def blade(x, y, h, c='#6abf42'): d = R.uniform(-.5, .5); tube([(x + d * u * u, y, h * u) for u in np.linspace(0, 1, 12)], .11, mix(c, '#c8f06b', R.random() * .5), taper=.08, rough=.7)
def dew(x, y, z): ball(x, y, z, .13, '#c8f4ff', rough=.05, alpha=.6)
def bigleaf(x, y, z=0, s=1.4, flip=1, c='#2f9e5a'):
    with at(x, y, z, (s * flip, s, s)):
        for a in (-10, 28, 62):
            with at(ry=a): P = [(.32 * math.sin(math.pi * t) ** .7, t * 1.75) for t in np.linspace(0, 1, 18)]; plate(P + [(-q, w) for q, w in P[-2:0:-1]], mix(c, '#8fe06b', (a + 10) / 160), .015, .04, rough=.5); tube([(0, -.07, 0), (0, -.07, 1.55)], .025, lite(c, .35))
def bigleaf_floor():
    P = [(1.55 * math.sin(math.pi * t) ** .6, t * 5.6 - 2.8) for t in np.linspace(0, 1, 40)]
    with at(0, .3, .1, 1, 0, 0, 90), at(rx=0), at(rz=90): plate(P + [(-a, b) for a, b in P[-2:0:-1]], '#5fc24a', .05, .08, rough=.5); tube([(0, -.14, -2.7), (0, -.14, 2.7)], .05, '#b8f08a'); [tube([(0, -.13, t), (d * 1.2, -.13, t + .6)], .03, '#8fdc6a') for t in (-1.8, -1, -.2, .6, 1.4) for d in (-1, 1)]
def bamboo(x, y, h, c='#7cc24a'):
    for i in range(int(h / .55)): cyl(x, y, i * .55, .1, .52, mix(c, '#c8e86b', .15 * (i % 2)), b=.02); ring(x, y, i * .55 + .53, .1, .025, dark(c, .15))
    for i in range(3): leaf(x + (.25 if i % 2 else -.25), y - .05, h * (.45 + i * .18), .22, '#4fa63f', 75 if i % 2 else -75)
def reeds(x, y, z=0):
    for i in range(5): a = (i - 2) * .14; h = R.uniform(1.5, 2.3); tube([(x + a, y, z - .2), (x + a * 1.8, y, z + h)], .03, '#5fa83f'); i % 2 or cyl(x + a * 1.75, y, z + h - .15, .075, .42, '#8a5230')
def sunflower(x, y, z=0, s=1):
    with at(x, y, z, s): flower(0, 0, 0, .75, '#ffd21f', '#7a4526', 2.4, 13); leaf(-.3, 0, .8, .35, '#4fb466', -60); leaf(.3, 0, 1.0, .35, '#4fb466', 60)
def ladybird(x, y, z=0, s=.22):
    with at(x, y, z, s): dome(0, 0, .05, .9, '#e4304f', .85); ball(-.8, -.1, .3, .38, '#2a2038'); tube([(-.05, -.02, .84), (.1, -.92, .1)], .05, '#2a2038'); [ball(a, b, c, .15, '#2a2038') for a, b, c in ((.4, -.55, .5), (-.3, -.65, .5), (.35, -.1, .78))]
def clover(x, y, z, s=.35, c='#3fbf5f', n=4):
    with at(x, y, z, s, ry=R.uniform(-15, 15)):
        tube([(0, 0, 0), (.1, 0, -.7), (.05, 0, -1.4)], .07, dark(c, .1))
        for i in range(n):
            with at(ry=i * 360 / n + 45): heart(0, 0, .6, .5, c)
def berry(x, y, z, s=.35, c='#4a5bd0'):
    ball(x, y, z, s, c, rough=.45)
    with at(x, y - s * .55, z + s * .75, s, rx=50): star(0, 0, 0, .3, dark(c, .3), 0, 5, .5, 0)
def strawberry(x, y, z=0, s=.5):
    with at(x, y, z, s): lathe([(0, 0), (.3, .15), (.62, .7), (.6, 1.05), (.35, 1.25), (0, 1.27)], '#ff3f56', rough=.3); [tube([(0, 0, 1.25), (.5 * math.cos(a), .5 * math.sin(a), 1.22)], .1, '#4fb466', taper=.2) for a in np.arange(0, 6.2, 1.05)]; [ball(.55 * math.cos(a), .55 * math.sin(a), h, .04, '#ffe08a') for a in np.arange(3.6, 6, .55) for h in (.55, .85)]
def apple(x, y, z=0, s=.5):
    with at(x, y, z, s): lathe([(.0, .08), (.3, 0), (.62, .3), (.68, .7), (.45, 1.05), (.15, 1.0), (0, .9)], '#ff4a4f', rough=.2); tube([(0, 0, .9), (.08, 0, 1.3)], .05, '#6b4022'); leaf(.28, 0, 1.25, .22, '#4fb466', 70)
def melon(x, y, z=0, s=1):
    with at(x, y, z, s): plate([(-.9, .75), (.9, .75)] + circle_pts(.9, 0, .75, 360, 180, 30)[1:-1], '#2f9e52', .2, .03); plate([(-.76, .78), (.76, .78)] + circle_pts(.76, 0, .78, 360, 180, 30)[1:-1], '#ff5566', .23, .02); [ball(a, -.25, b, (.04, .03, .07), '#2a2038') for a, b in ((-.4, .6), (0, .55), (.4, .6), (-.2, .3), (.2, .3))]
def tomato(x, y, z, s=.4):
    ball(x, y, z, (s, s, s * .85), '#ff4a3f', rough=.2)
    with at(x, y - s * .3, z + s * .8, s, rx=60): star(0, 0, 0, .5, '#3f9d56', 0, 5, .35, 0)
def lemon(x, y, z=0, s=.32):
    with at(x, y, z + s * .75, s, R.uniform(-30, 30)): ball(0, 0, 0, (1, .75, .75), '#ffe03f', rough=.4); [ball(d * .95, 0, 0, .2, '#ffe03f') for d in (-1, 1)]
def cherry(x, y, z=0, s=.2): [(ball(x + d * s, y, z + s, s, '#e4203f', rough=.15), tube([(x + d * s, y, z + 1.8 * s), (x + d * s * .5, y, z + 3.4 * s), (x + s * .4, y, z + 4.4 * s)], s * .12, '#4a8a3a')) for d in (-1.1, 1.1)]
def pepper(x, y, z=0, s=.6):
    with at(x, y, z + .15, s, ry=-65): lathe([(0, 0), (.06, .1), (.2, .8), (.24, 1.15), (0, 1.3)], '#ff2f3a', rough=.15); tube([(0, 0, 1.25), (.08, 0, 1.6)], .07, '#4fb466')
def basil(x, y): [leaf(x + d, y, .08, .24, '#4fb04a', 0, 80, r) for d, r in ((-.15, -40), (.15, 40), (0, 0))]
def banana(x, y, z=0, s=.45, rot=0):
    with at(x, y, z + .3, s, ry=rot): [tube([(p[0], (i - 1) * .16, p[2] + abs(i - 1) * .04) for p in _arc(.8, 200, 340, 14, 0, .5)], .16, '#ffd93d', taper=.6) for i in range(3)]; ball(.78, 0, .3, .14, '#7a5a2a')
def vine(x, y=2.2, d=1.0): tube([(x + .12 * math.sin(i * .9), y, 4 - i * .14) for i in range(int(9 * d) + 4)], .035, '#2f8f4a'); [leaf(x + (.16 if i % 2 else -.16), y, 3.7 - i * .3, .16, '#5fc24a', 70 if i % 2 else -70) for i in range(int(4 * d) + 1)]
def acacia(x, y, z=0, s=1):
    with at(x, y, z, s): tube([(0, 0, 0), (.08, 0, .8), (0, 0, 1.5)], .1, '#7a4a2b'); tube([(.06, 0, .9), (.45, 0, 1.5)], .06, '#7a4a2b'); [ball(a, 0, b, (r, .5, .22), '#7a9a3a', rough=.9) for a, b, r in ((-.1, 1.6, .85), (.45, 1.5, .55), (.05, 1.85, .5))]


# ---- water ----
def sea(c='#3fb8e0'): box(0, 5.6, -.2, 16, 5, .28, c, 0, rough=.15); wave(0, 3.05, .0, 1, c, w=7, amp=.12)
def lilypad(x, y, z=.06, s=.4):
    with at(x, y, z, s, rx=-90): plate([(0, 0)] + circle_pts(1, 0, 0, 25, 335, 40), '#4fbf5f', .02, .05)
def lotus(x, y, z=.05, s=.45, c='#ff9ecb'):
    with at(x, y, z, s):
        for k, (n, t, r) in enumerate(((8, 62, .75), (7, 35, .7), (5, 12, .62))):
            for i in range(n):
                with at(rz=i * 360 / n + k * 20), at(rx=t): ball(0, 0, r * .8, (.24, .09, r * .8), mix(c, '#ffffff', k * .25))
        ball(0, 0, .35, .16, '#ffd84a')
def shell(x, y, z=0, s=.33, c='#ff9f8f'):
    with at(x, y, z, s, rx=-35):
        for i in range(7): a = _r(30 + i * 20); tube([(0, 0, 0), (math.cos(a), 0, math.sin(a) * 1.05)], .1, c if i % 2 else lite(c, .4), taper=2)
        ball(0, 0, 0, .18, c)
def starfish(x, y, z=.05, s=.32, c='#ff8a4a'):
    with at(x, y, z, s, R.uniform(0, 60)): [tube([(0, 0, .1), (math.cos(a), math.sin(a), 0)], .24, c, taper=.35, rough=.8) for a in np.arange(0, 6.2, 1.2566)]
def pearl(x, y, z=0, s=.34):
    with at(x, y, z, s): ball(0, 0, .28, (1, .8, .28), '#b388ff'); ball(0, .55, .8, (1, .25, .75), '#c9a8ff'); ball(0, -.1, .65, .28, '#fff', rough=.05)
def treasure(x, y, z=0, s=.8):
    with at(x, y, z, s, -20): box(0, 0, 0, 1.1, .7, .5, '#8a5230', .03); [box(d, 0, 0, .1, .74, .52, '#ffcf33', .02) for d in (-.4, .4)]; [ball(R.uniform(-.45, .45), R.uniform(-.25, .25), .52, .12, '#ffcf33', metal=.4) for _ in range(14)]; box(0, .42, .5, 1.1, .12, .65, '#a0683c', .03, rx=-15)
def anemone(x, y, z=0, s=1, c='#ff7fb8'):
    for i in range(16): a = i * 2.4; r = .1 * math.sqrt(i) * s * 1.6; X, Y = x + r * math.cos(a), y + r * .6 * math.sin(a); tube([(X, Y, z), (X + .1 * math.cos(a), Y, z + .3 * s), (X + .25 * math.cos(a) * s, Y, z + R.uniform(.45, .6) * s)], .06 * s, c); ball(X + .25 * math.cos(a) * s, Y, z + .55 * s, .085 * s, lite(c, .5))
def boat(x, y, z=.1, s=.6): sail(x, y, z, s)
def spout(x, y, z): [tube([(x + d * .5 * t * 1.0, y, z + 1.0 * t - 1.0 * t * t * abs(d) * .9) for t in np.linspace(0, 1, 10)], .06, '#dff6ff', rough=.1, glow=.2) for d in (-1, -.5, .5, 1)]; [ball(x + a, y, z + b, r, '#dff6ff', rough=.1, glow=.2) for a, b, r in ((-.55, .2, .1), (.55, .2, .1), (0, .75, .09), (-.3, .65, .07), (.32, .6, .08))]
def shipwheel(x, y, s=.8):
    with at(x, y, 1.0, s): ring(0, 0, 0, .75, .09, '#a0683c', rx=90); [tube([(0, 0, 0), (1.1 * math.cos(a), 0, 1.1 * math.sin(a))], .06, '#c08a50') for a in np.arange(0, 6.2, .785)]; ball(0, -.05, 0, .2, '#ffcf33')
def anchor(x, y, s=1):
    with at(x, y, .1, s, ry=-15): tube([(0, 0, .1), (0, 0, 1.4)], .09, '#5a6490'); ring(0, 0, 1.55, .17, .06, '#5a6490', rx=90); tube([(-.35, 0, 1.15), (.35, 0, 1.15)], .07, '#5a6490'); tube(_arc(.65, 200, 340, 20, 0, .72), .09, '#5a6490'); [_poly([(d * .72, .7), (d * .45, .5), (d * .75, .35)], '#5a6490', 0, .06, .04) for d in (-1, 1)]
def surfboard(x, y, z=0, c='#4ad0c0', rot=-8):
    P = [(.36 * math.sin(math.pi * t) ** .65, 2.5 * t) for t in np.linspace(0, 1, 24)]
    with at(x, y, z, 1, ry=rot): plate(P + [(-a, b) for a, b in P[-2:0:-1]], c, .03, .05, rough=.15); box(0, -.09, .05, .1, .03, 2.35, '#fff', 0)
def lifebuoy(x, y, z=.4, s=.4):
    with at(x, y, z, s): ring(0, 0, 0, .75, .26, '#ffffff', rx=90); [tube([(p[0], 0, p[2]) for p in _arc(.75, a, a + 38, 8)], .275, '#ff4a4f') for a in (26, 116, 206, 296)]
def post(x, y, z=0):
    cyl(x, y, z - .5, .62, .85, '#8a6242', b=.05, rough=.9); [ring(x, y, z + h, .63, .045, '#e6d0a0') for h in (.08, .17)]
def lighthouse(x, y, z=0, s=1.1):
    with at(x, y, z, s): rock(0, 0, -.1, .7, '#8a7f9a', .4); [cyl(0, 0, .2 + i * .45, .36 - i * .045, .45, '#ff4a4f' if i % 2 else '#fff', .315 - i * .045, b=0) for i in range(4)]; cyl(0, 0, 2.0, .27, .08, '#3a3f6b'); cyl(0, 0, 2.08, .15, .28, '#fff0a0', glow=2); cyl(0, 0, 2.36, .24, .25, '#ff4a4f', .02)
def sandcastle(x, y, z=0, s=.8):
    with at(x, y, z, s): box(0, 0, 0, 1.3, .8, .5, '#e8b860', .05); [tower(a, b, 0, .75, h, '#e8b860', None) for a, b, h in ((-.55, -.1, .9), (.55, -.1, .9), (0, .15, 1.35))]; cyl(0, .15, 1.2, .02, .75, '#fff'); box(.17, .15, 1.7, .32, .03, .2, '#ff4a4f', 0)
def bucket(x, y, z=0, s=.55, c='#ff5a7a'):
    with at(x, y, z, s): cyl(0, 0, 0, .36, .75, c, .5); cyl(0, 0, .7, .53, .08, lite(c, .2)); dome(0, 0, .75, .45, '#e8b860', .5); tube(_arc(.5, 0, 180, 20, 0, .75), .035, '#fff')
def igloo(x, y, z=0, s=1.0): dome(x, y, z, s, '#e6f4ff', .9); [ring(x, y, z + s * .9 * h, s * math.sqrt(1 - h * h) * 1.0, .02, '#a8cdec') for h in (.3, .6, .82)]; cyl(x + .1, y - .75 * s, z + .02, .38 * s, .7, '#e6f4ff', rx=90) if False else ball(x + .2, y - .9 * s, z, (.4 * s, .3, .5 * s), '#e6f4ff'); ball(x + .2, y - 1.12 * s, z, (.26 * s, .12, .36 * s), '#3a5a9a')
def berg(x, y, z=0, s=1.1): rock(x, y, z - .15, s * .75, '#bfe6ff', 1.6); rock(x + .5 * s, y + .3, z - .15, s * .5, '#e6f7ff', 1.3)


# ---- buildings and backgrounds ----
def castle(x, y, z=0, s=1.1, c='#c9b8e8', roof='#ff6f91'):
    with at(x, y, z, s): box(0, 0, 0, 1.6, .7, .95, c, .03); tower(-.85, 0, 0, .75, 1.6, c, roof, '#ffd23f'); tower(.85, 0, 0, .75, 1.6, c, roof, '#ffd23f'); tower(0, .15, 0, .95, 1.75, c, roof, '#ffd23f'); arch(0, -.4, 0, .4, .6, '#8a6bb8', '#5a3a7a', 0, .06)
def barn(x, y, z=0, s=1.3):
    with at(x, y, z, s): box(0, 0, 0, 1.2, .8, .85, '#d9382f', .02); plate([(-.6, .83), (.6, .83), (.36, 1.2), (0, 1.38), (-.36, 1.2)], '#d9382f', .4, 0); [box(d * .34, 0, h, w, .9, .08, '#5a3038', .02, ry=a * d) for d, h, w, a in ((-1.5, 1.0, .5, 57), (1.5, 1.0, .5, 57), (-.55, 1.3, .48, 27), (.55, 1.3, .48, 27))]; box(0, -.41, 0, .5, .04, .55, '#fff', .01); box(0, -.43, .04, .42, .04, .47, '#a82a24', .01); box(0, -.42, .95, .2, .04, .2, '#fff', .01)
def cabin(x, y, z=0, s=1.1): house(x, y, z, s, '#a0683c', '#ffffff', '#5a3420'); cyl(x + .35 * s, y, z + .9 * s, .09, .5, '#8a5a4a'); cloud(x + .5 * s, y, z + 1.7 * s, .16)
def doghouse(x, y, z=0, s=1.15):
    with at(x, y, z, s): box(0, 0, 0, 1, .9, .7, '#ff8a5b', .03); plate([(-.5, .68), (.5, .68), (0, 1.15)], '#ff8a5b', .42, .02); [box(d * .32, 0, .9, .85, 1.1, .09, '#4a6bd9', .03, ry=d * 43) for d in (-1, 1)]; arch(0, -.47, 0, .42, .6, '#fff', '#4a2a3a', 0, .06)
def peak(x, y, z=0, s=1.6, c='#7a86b8'): cyl(x, y, z - .1, s, s * 1.6, c, .02, 6, .04, rough=.9); cyl(x, y, z - .1 + s * 1.05, s * .37, s * .58, '#fff', .02, 6, .03, rough=.9)
def roof(c='#c9507a'):
    box(0, 1.6, -.35, 7, 2.6, .5, dark(c, .15), .02, rx=0)
    for j in range(4):
        for i in range(-6, 7): cyl(i * .5 + (j % 2) * .25, .1 + j * .6 - .7, -.05 + j * .02, .26, .34, mix(c, '#ff9ecb', .1 * ((i + j) % 3)), b=.04)
def chimney(x, y, s=.9):
    with at(x, y, 0, s): box(0, 0, 0, .6, .5, .95, '#b8604a', .03); box(0, 0, .9, .72, .62, .14, '#d9806a', .03); cloud(.1, .2, 1.6, .22, '#d8d0f0')
def lamp_post(x, y, s=1.2):
    with at(x, y, 0, s): cyl(0, 0, 0, .14, .12, '#3a3458'); cyl(0, 0, .1, .045, 1.6, '#3a3458', b=0); ball(0, 0, 1.85, .19, '#fff0a8', glow=1.2); cyl(0, 0, 1.98, .2, .16, '#3a3458', .02)
def oven(x, y):
    dome(x, y, 0, 1.7, '#c9704a', .95, rough=.9); arch(x, y - 1.7, 0, 1.0, .95, '#e8a07a', '#3a1a1a', 0, .12); cyl(x + .9, y, 1.0, .2, 1.4, '#a85a3a')
def eiffel(x, y, s=1.5, c='#b98ad9'):
    with at(x, y, 0, s): [tube([(d * .55 * (1 - t) ** 1.8 + d * .04, 0, 1.7 * t) for t in np.linspace(0, 1, 14)], .05, c) for d in (-1, 1)]; [box(0, 0, h, w, .12, .07, c, .01) for h, w in ((.45, .5), (.95, .26))]; tube([(0, 0, 1.6), (0, 0, 1.95)], .03, c)
def road(): box(0, 0, -.03, 16, 1.7, .05, '#4a4f6b', 0, rough=.8); [box(-3 + i * 1.0, -.55, .02, .5, .08, .012, '#ffe27a', 0) for i in range(7)]
def road_line(): [box(0, -1.4 + i * 1.25, -.01, .16, .7, .015, '#ffe27a', 0) for i in range(6)]; [box(d * 2.6, 3, -.02, 1.6, 12, .05, '#e8a868', 0, rough=.95) for d in (-1, 1)]
def ramp(): plate_ = [(-2.6, .0), (2.6, .0), (2.6, .85), (-2.6, .0)]; _poly([(-2.4, 0), (2.5, 0), (2.5, .72)], '#ff7f6b', .1, .8, .03)
def motion(x, y, z, d=1): [tube([(x, y, z - i * .28), (x + d * (.5 - .12 * i), y, z - i * .28)], .04, '#ffffff', glow=.4) for i in range(3)]
def picnic(x, y, z=0, s=.8):
    with at(x, y, z, s, 15): box(0, 0, 0, 1.2, .8, .6, '#c98a4a', .06, rough=.9); [box(0, 0, h, 1.23, .83, .06, '#e6b06a', .02) for h in (.12, .28, .44)]; box(0, 0, .6, 1.25, .85, .08, '#e6b06a', .03); tube(_arc(.5, 0, 180, 20, 0, .65), .05, '#a86a34')
def crumb(x, y, s=.14): rock(x, y, 0, s, '#e8b86a')


# ---- desk, studio, home ----
def keyring(x, y, z): ring(x, y, z, .3, .05, '#d8e0f0', rx=90, metal=.7, rough=.2)
def house_key(x, y, z, s=.8, c='#ffcf33'):
    with at(x, y, z, s, ry=12): ring(0, 0, .3, .24, .09, c, rx=90, metal=.4, rough=.25); tube([(0, 0, .1), (0, 0, -.75)], .08, c, metal=.4, rough=.25); [box(.14, 0, h, .2, .1, .11, c, .02, metal=.4) for h in (-.72, -.5)]
def bag_charm(x, y, z=0, s=.95):
    with at(x, y, z, s): box(0, 0, 0, .9, .45, 1.0, '#4ad0c0', .18); box(0, -.25, .12, .62, .12, .42, '#36b0a4', .08); tube(_arc(.22, 0, 180, 16, 0, 1.0), .05, '#2f8f88'); box(0, -.3, .42, .3, .06, .05, '#ffd23f', .01)
def letter(ch, x, y, z, s, c, rot=0):
    cu = bpy.data.curves.new('L', 'FONT'); cu.body = ch; cu.extrude = .16; cu.bevel_depth = .035; cu.bevel_resolution = 3; cu.align_x = 'CENTER'; cu.size = 1.45; cu.offset = .03
    with at(x, y, z, s, ry=rot), at(rx=90): kit_add(cu, mat(c, rough=.35))
def kit_add(d, m):
    import kit; return kit._add(d, m, False)
def stamped_paper():
    box(0, -.1, 0, 2.6, 1.7, .03, '#ffffff', .005); [heart_flat(x, y) for x, y in ((-.75, -.5), (0, -.55), (.75, -.5))]
def heart_flat(x, y, z=.045, s=.24, c='#e4475b'):
    with at(x, y, z, s, rx=-90): heart(0, 0, 0, 1, c) if False else plate([(.062 * 16 * math.sin(t) ** 3, .062 * (13 * math.cos(t) - 5 * math.cos(2 * t) - 2 * math.cos(3 * t) - math.cos(4 * t))) for t in np.linspace(0, 2 * math.pi, 50)[:-1]], c, .02, 0)
def ink_pad(x, y): box(x, y, 0, .95, .7, .16, '#2f3a6b', .04, 15); box(x, y, .15, .8, .55, .06, '#e4475b', .02, 15, rough=.9)
def envelope(x, y, z=0, s=.75, c='#fff6e6'):
    with at(x, y, z + .32 * s, s, rx=-12): box(0, 0, -.32, 1.0, .06, .66, c, .02); tube([(-.48, -.05, .32), (0, -.05, -.02), (.48, -.05, .32)], .02, '#d9b98a'); heart(0, -.08, 0, .1, '#ff4a5f')
def spotlight(x, y, k=0):
    cyl(x, y, 3.1, .16, .4, '#2a2458', .24, ry=40 if k else -40); cyl(x * .72, y, .3, 1.0, 3.0, '#fff2b0', .12, b=0, ry=20 if k else -20, alpha=.13, glow=.6)
def shelf_(): pass
def sprout(x, y, z):
    with at(x, y, z): [bigleaf(d * .1, 0, 0, .62 + .1 * i, 1 if d > 0 else -1, '#3fae62') for i, d in enumerate((1, -1))]; flower(0, 0, 0, .42, '#ff7fa0', '#ffd34d', 2.3)
def droplet(x, y, z, s=.3):
    z = sky(z)
    with at(x, y, z, s): lathe([(0, -.7), (.4, -.6), (.6, -.2), (.5, .2), (.2, .75), (0, 1.1)], '#4fb8ff', rough=.05, glow=.15)
def bird(x, y, z, s=.3, c='#4aa8ff', flip=-1):
    z = sky(z)
    with at(x, y, z + (s * .8 if z < .5 else 0), (-s * flip, s, s)): ball(0, 0, 0, (.8, .6, .65), c); ball(-.55, 0, .5, .45, c); plate([(-.95, .6), (-1.35, .45), (-.95, .35)], '#ffb02e', .08, .04); ball(-.68, -.38, .6, .08, '#2a2038'); plate([(.6, .2), (1.4, .35), (.7, -.2)], dark(c, .1), .15, .05); ball(.15, -.5, .05, (.45, .15, .32), lite(c, .3))
def juice(x, y, z=0, s=1.1):
    with at(x, y, z, s): cyl(0, 0, 0, .32, 1.1, '#eaf8ff', .42, b=.02, rough=.05, alpha=.4); cyl(0, 0, .04, .3, .88, '#ffa52e', .38, b=.01, rough=.1, glow=.2); tube([(.1, 0, .2), (.28, 0, 1.6), (.5, 0, 1.75)], .04, '#ff4a6b'); citrus(-.35, -.1, 1.15, .25)
def straw_leaf(): leaf(-1.0, 1.4, .8, .35, '#4fb466', -60); leaf(1.7, .3, .1, .3, '#4fb466', 0, 80, 40)
def photo_art():
    with at(.0, .05, 1.42, 1, -14, 6): box(0, .02, -.95, 1.5, .03, 1.95, '#8fdcff', 0); ball(.3, 0, .45, (.25, .03, .25), '#ffe04a'); ball(-.35, .0, -.75, (.8, .035, .5), '#5fc46a'); ball(.5, .0, -.8, (.7, .03, .4), '#4aae5a'); heart(-.1, -.02, -.1, .28, '#ff4a7a')
def camera_toy(x, y, z=0, s=.5):
    with at(x, y, z, s, -12): box(0, 0, 0, 1.4, .6, .9, '#4ad0c0', .1); box(0, 0, .3, 1.42, .62, .25, '#fff', .03); cyl(0, -.3, .45, .33, .3, '#2a2458', rx=90); cyl(0, -.47, .45, .2, .05, '#8fdcff', rx=90, rough=.05); box(-.4, 0, .88, .3, .3, .14, '#ff5a7a', .04)
def check(x, y, z, s=.4, c='#4cd97b'): z = sky(z); disc(x, y, z, s, '#fff', .05); tube([(x - s * .45, y - .12, z), (x - s * .1, y - .12, z - s * .35), (x + s * .5, y - .12, z + s * .4)], s * .13, c)
def plant(x, y, z=0, s=.85):
    with at(x, y, z, s): cyl(0, 0, 0, .3, .5, '#fff', .38); [tube([(0, 0, .45), (.3 * math.cos(a), .2 * math.sin(a), 1.0), (.65 * math.cos(a), .35 * math.sin(a), 1.1 + .2 * (i % 2))], .1, mix('#3fae62', '#8fe06b', .2 * (i % 3)), taper=.2) for i, a in enumerate(np.arange(0, 6.2, .78))]; tube([(0, 0, .45), (0, 0, 1.4)], .1, '#5fc46a', taper=.2)
def sticky(x, y, z): z = sky(z); [box(x + a, y + abs(a), z + b, .55, .03, .55, c, .005, ry=q) for a, b, c, q in ((-.1, 0, '#ffe04a', -8), (.25, -.5, '#8ff0cf', 7))]
def chair_side(x=1.4, y=.8):
    box(x, y, 0, 1.0, .9, .5, '#ff7f6b', .14); box(x, y + .4, .3, 1.0, .3, 1.2, '#ff7f6b', .14); [box(x + d * .5, y, .2, .22, .9, .55, '#ff937f', .1) for d in (-1, 1)]
def rolling_pin(x, y, z=.3, c='#e8b878'): tube([(x - 1.0, y, z), (x + 1.0, y, z)], .24, c); tube([(x - 1.45, y, z), (x + 1.45, y, z)], .09, dark(c, .15))
def cookie(x, y, z=0, s=.36): cyl(x, y, z, s, .12, '#d9964a', b=.05, rough=.8); [ball(x + s * .6 * math.cos(a) * q, y + s * .6 * math.sin(a) * q, z + .12, .05, '#5a3018') for a, q in ((0, 1), (1.5, .8), (2.7, 1), (4, .9), (5.2, .7), (.5, .2))]
def flour(): [ball(R.uniform(-1.8, 1.8), R.uniform(-.9, 1.2), .01, (R.uniform(.05, .3), R.uniform(.05, .2), .015), '#fff') for _ in range(14)]
def bowl(x, y, z=0, s=.6, c='#4ad0c0'):
    with at(x, y, z, s): lathe([(.4, 0), (.42, .06), (.85, .5), (.9, .75), (.8, .75), (.72, .5), (0, .45)], c, rough=.25); ball(0, 0, .5, (.68, .68, .22), '#fff3dc', rough=.9)
def remote(x, y, z, c='#2a2458'):
    with at(x, y, z, 1, ry=R.uniform(-8, 8)): box(0, 0, 0, .34, .14, 1.15, c, .06); ball(0, -.08, 1.0, .06, '#ff4a4f', glow=.8); [ball(a * .09, -.08, .82 - b * .14, .035, '#dfe6ff') for a in (-1, 0, 1) for b in range(4)]
def popcorn(x, y, z=0, s=.85):
    with at(x, y, z, s): [cyl(0, 0, 0, .33, .9, '#fff', .46, b=.02)]; [box(.4 * math.cos(a), .4 * math.sin(a), 0, .13, .06, .9, '#ff4a4f', .01, math.degrees(a) + 90) for a in np.arange(3.3, 6.2, .52)]; [ball(R.uniform(-.38, .38), R.uniform(-.3, .3), R.uniform(.9, 1.15), .13, '#fff3b8', rough=.9) for _ in range(22)]
def cable(a, b, c): m = ((a[0] * .3 + b[0] * .7), (a[1] + b[1]) / 2, b[2] + .55); P = [tuple((1 - t) ** 2 * a[i] + 2 * t * (1 - t) * m[i] + t * t * b[i] for i in range(3)) for t in np.linspace(0, 1, 20)]; tube(P, .06, c, rough=.4); cyl(b[0], b[1], b[2] - .12, .1, .25, '#fff')
def plug(x, y, z): 
    with at(x, y, z, .55, ry=-20): box(0, 0, 0, .7, .5, .6, '#ffffff', .12); [box(d, 0, .6, .09, .16, .35, '#ffcf33', .01, metal=.4) for d in (-.17, .17)]; tube([(0, 0, 0), (0, 0, -.4), (.4, 0, -.9)], .08, '#ffffff')
def tray_bits(): coin(-.2, .1, .75, .14, rx=48); ball(.62, .3, .95, .13, '#4aa8ff', rough=.2); ball(-.62, .3, .95, .13, '#ffd23f', rough=.2); heart(0, .75, 1.55, .15, '#ff5a7a'); star(-.62, -.35, .52, .14, '#ff9f43'); ball(.62, -.35, .55, .13, '#4cd97b', rough=.2)
def towel(): cyl(0, 0, .33, .72, 1.95, '#ffffff', b=.05, rough=.95); [ring(0, 0, h, .722, .012, '#cfe6ff') for h in (.7, 1.0, 1.3, 1.6, 1.9)]; box(.62, -.38, .36, .5, .03, 1.9, '#ffffff', .01, -18, rough=.95)
def tap_pot(x, y): cup(x, y, 0, .85, '#ff7f6b', '#fff0d0', True)
def headphones(x, y, z):
    with at(x, y, z, 1, -20): tube(_arc(.72, 0, 180, 30, 0, -.0), .09, '#ff5ac8'); [cyl(d * .72 - .13 * (d > 0) * 0, 0, -.18, .3, .24, '#46e0ff', ry=90) for d in (-1, 1)]; [ball(d * .72, 0, -.12, (.17, .34, .4), '#2ab8d8') for d in (-1, 1)]
def battery(x, y, z=0, s=1, c='#ff5a4f', lying=False):
    with at(x, y, z + (.27 * s if lying else 0), s, ry=80 if lying else 0): cyl(0, 0, -.4 if lying else 0, .27, 1.05, '#2a2a48'); cyl(0, 0, .3 if lying else .7, .275, .36, c); cyl(0, 0, .65 if lying else 1.05, .11, .12, '#d8e0f0', metal=.5); bolt(0, -.3, -.05 if lying else .35, .17, '#ffe04a')
def kibble(): [ball(R.uniform(-.5, .5), R.uniform(-.35, .3), R.uniform(.62, .8), .12, ('#e0903f', '#c9702f', '#f0b05a')[i % 3], rough=.9) for i in range(40)]


# ---- games, toys, tabletop ----
def marble(x, y, s, c): ball(x, y, s, s, c, rough=.05); ball(x - s * .3, y - s * .75, s * 1.45, s * .16, '#fff', glow=1)
def chef_hat(x, y, z=0, s=.75):
    with at(x, y, z, s): cyl(0, 0, 0, .42, .5, '#fff', .45, rough=.9); [ball(.32 * math.cos(a), .32 * math.sin(a), .72, .34, '#fff', rough=.9) for a in np.arange(0, 6.2, 1.05)]; ball(0, 0, .95, .36, '#fff', rough=.9)
def dpad(x, y, s=.35):
    with at(x, y, .75, s): plate([(-.35, -1), (.35, -1), (.35, -.35), (1, -.35), (1, .35), (.35, .35), (.35, 1), (-.35, 1), (-.35, .35), (-1, .35), (-1, -.35), (-.35, -.35)], '#4a5bd0', .2, .08)
def buttons(x, y, s=.4): [ball(x + a * s, y, .8 + b * s, (s * .42, s * .25, s * .42), c, rough=.2) for a, b, c in ((-1, 0, '#4aa8ff'), (1, 0, '#ff5a7a'), (0, 1, '#ffd23f'), (0, -1, '#4cd97b'))]
def speaker_dots(): star(0, -.68, .45, .25, '#ffe04a'); [ball(d, -.66, .45, .06, '#fff') for d in (-.65, -.45, .45, .65)]
def glow_blade(): pass
def scroll(x, y, z=0, s=.8):
    with at(x, y, z, s, ry=8): box(0, 0, .15, .9, .04, 1.2, '#f7e0b0', .01); [tube([(-.55, 0, h), (.55, 0, h)], .1, '#e8c88a') for h in (.12, 1.38)]; [tube([(-.3, -.04, h), (.3 - .1 * (i % 2), -.04, h)], .025, '#a8783f') for i, h in enumerate((.5, .7, .9, 1.1))]
def yarn(x, y, s=.38, c='#5a7bff'):
    ball(x, y, s, s, c, rough=.9)
    for i in range(7): ring(x, y, s, s * .99, .025, lite(c, .2), rx=i * 26, ry=i * 47, rough=.9)
    tube([(x - s * .5, y - s * .7, .04), (x - s * 1.4, y - s * 1.2, .04), (x - s * 2.0, y - s * .8, .04), (x - s * 2.6, y - s * 1.1, .04)], .03, c)
def click_lines(x, y, z, c='#fff0a8'):
    z = sky(z)
    for a in (-60, -30, 0, 30, 60):
        with at(x, y, z - .5, 1, ry=a): tube([(0, 0, .62), (0, 0, .98)], .055, c, glow=.6)
def arrow_ring(x, y, z, r=1.8, c='#fff', tilt=0):
    for a0 in (20, 200):
        with at(x, y, z, 1, 0, tilt): tube([(r * math.cos(_r(a)), r * math.sin(_r(a)), 0) for a in np.linspace(a0, a0 + 110, 30)], .05, c, glow=.3); a = _r(a0 + 116); cyl(r * math.cos(a), r * math.sin(a), -.18, .16, .36, c, .0, b=0, rx=-90, rz=math.degrees(a), glow=.3) if False else ball(r * math.cos(a), r * math.sin(a), 0, .11, c, glow=.3)
def shell_half(x, y, s=.45):
    with at(x, y, .02, s): lathe([(.3, 0), (.75, .3), (.85, .75), (.8, .75), (.65, .3), (0, .15)], '#fff8ea'); [cyl(.82 * math.cos(a), .82 * math.sin(a), .7, .2, .25, '#fff8ea', .0, 4, 0) for a in np.arange(0, 6.2, .52)]
def skull_mini(x, y, z=0, s=.3):
    with at(x, y, z, s): ball(0, 0, .65, (.75, .75, .65), '#fff6e6'); box(0, -.25, 0, .7, .6, .4, '#fff6e6', .1); [ball(d * .3, -.62, .65, (.19, .14, .21), '#4a2a2a') for d in (-1, 1)]
def pirate_flag(x, y, s=1.2):
    with at(x, y, 0, s): cyl(0, 0, 0, .045, 2.3, '#8a5a34'); box(-.5, 0, 1.45, 1.0, .05, .75, '#2a2038', .02); ball(-.5, -.04, 1.9, (.17, .06, .17), '#fff'); box(-.5, -.04, 1.68, .2, .08, .12, '#fff', .03); [ball(-.5 + d * .07, -.1, 1.9, .04, '#2a2038') for d in (-1, 1)]
def gem(x, y, z=.15, s=.2, c='#ff4a8a'):
    with at(x, y, z, s, 15): cyl(0, 0, -.7, .05, .9, c, 1, 8, 0, rough=.05, glow=.2); cyl(0, 0, .2, 1, .4, lite(c, .25), .6, 8, 0, rough=.05, glow=.2)
def sled(x, y, s=.75):
    with at(x, y, 0, s, 20): [tube([(-.6, d, .06), (.5, d, .06), (.75, d, .22), (.72, d, .42)], .04, '#c9d2ea') for d in (-.25, .25)]; box(0, 0, .22, 1.2, .62, .08, '#e4475b', .03); [box(-.35 + i * .35, 0, .28, .05, .6, .03, '#fff', 0) for i in range(3)]
def crown(x, y, z, s=.5):
    z = sky(z)
    with at(x, y, z, s): plate([(-.8, -.35), (.8, -.35), (1, .5), (.45, .1), (0, .75), (-.45, .1), (-1, .5)], '#ffe04a', .08, .05, glow=.2); [ball(a, -.05, b, .13, '#ff4a7a') for a, b in ((-1, .55), (0, .82), (1, .55))]
def peanut(x, y, s=.38):
    with at(x, y, s * .6, s, ry=70): ball(0, 0, -.5, .58, '#e0b068', rough=.9); ball(0, 0, .5, .5, '#e0b068', rough=.9); cyl(0, 0, -.4, .4, .8, '#e0b068', b=0, rough=.9)
def fly(x, y, z, s=.16):
    z = sky(z)
    with at(x, y, z, s): ball(0, 0, 0, (.7, .6, .6), '#3a3458'); [ball(d * .7, .1, .6, (.55, .1, .35), '#d8f4ff', alpha=.7) for d in (-1, 1)]; [ball(d * .3, -.5, .15, .2, '#ff5a4f') for d in (-1, 1)]
def honey(x, y, z=0, s=.6):
    with at(x, y, z, s): lathe([(.45, 0), (.7, .15), (.75, .7), (.5, 1.0), (.55, 1.1), (.45, 1.1), (0, 1.05)], '#ff9f1f', rough=.12); cyl(0, 0, 1.05, .55, .16, '#fff3dc'); box(0, -.72, .3, .75, .06, .4, '#fff3dc', .02); tube([(.1, 0, 1.1), (.35, 0, 1.75)], .05, '#c98a4a')
def pin_badge(x, y, z, s, c, what):
    z = sky(z)
    with at(x, y, z, s): disc(0, 0, 0, 1, c, .1, rough=.15); (star if what == 'star' else heart)(0, -.22, 0, .5, '#fff')
def stitches(): [box(-2.1 + i * .3, 1.2, z, .18, .04, .045, '#ffd98a', .01) for i in range(15) for z in (-.35, 3.45)]
def clog(x, y, c='#ff5a6e'):
    with at(x, y, 0): ball(0, 0, .75, (1.55, 1.3, 1.45), c, rough=.7); box(0, -.1, 0, 3.0, 2.2, .35, '#fff', .15); [ball(a, -1.0 + .22 * abs(a), b, .12, dark(c, .35)) for a, b in ((-1.15, 1.35), (1.15, 1.35), (-.75, 1.85), (.75, 1.85), (0, 2.02))]
def map_x(x, y, z=0, s=1.1):
    with at(x, y, z, s, ry=8): box(0, 0, .1, 1.1, .04, 1.3, '#f7dfae', .02); tube([(-.35, -.05, .3), (-.1, -.05, .6), (-.25, -.05, .9)], .03, '#c98a4a'); [tube([(.2 - d * .13, -.05, .98), (.2 + d * .13, -.05, 1.22)], .045, '#ff3f3f') for d in (-1, 1)]
def knight_mini(): model('character-creator', 0, 0, .1, .42, 1.95, 14)
def hexes(): [cyl(a, b, -.1, .55, .22, c, n=6, b=.04) for a, b, c in ((-1.6, .4, '#ffe0a0'), (1.65, 1.6, '#8fd87a'))]
def card(x, y, z, c='#e4475b', what='heart', rot=0):
    z = sky(z)
    with at(x, y, z, 1, ry=rot): box(0, 0, -.6, .85, .04, 1.2, '#fff', .02); (heart if what == 'heart' else star)(0, -.05, 0, .24, c) if what != 'diamond' else _poly([(0, .34), (.24, 0), (0, -.34), (-.24, 0)], c, -.05, .03, .02); [ball(d * .3, -.03, d * -.45, .05, c) for d in (-1, 1)]
def meeple(x, y, z=0, s=.6, c='#8a5bff'):
    with at(x, y, z, s): disc(0, 0, 1.15, .3, c, .15); plate([(-.3, .9), (.3, .9), (.85, .6), (.75, .4), (.4, .5), (.62, 0), (.15, 0), (0, .25), (-.15, 0), (-.62, 0), (-.4, .5), (-.75, .4), (-.85, .6)], c, .15, .08)
def potion(x, y, z=0, s=.6, c='#ff5ac8'):
    with at(x, y, z, s): ball(0, 0, .55, .55, c, rough=.05, glow=.25); cyl(0, 0, 1.0, .17, .4, '#eaf6ff', rough=.05, alpha=.6); cyl(0, 0, 1.36, .19, .2, '#b9854a'); [ball(a, -.5, b, r, '#fff', glow=.6) for a, b, r in ((-.2, .75, .08), (.15, .45, .06), (.05, .8, .04))]


# ---- food ----
def awning(cs):
    for i in range(9): box(-2.2 + i * .55, 2.0, 3.15, .55, .9, .1, cs[i % 2], 0, rx=25); cyl(-2.2 + i * .55, 1.6, 2.88, .275, .06, cs[i % 2], rx=90, b=0)
def cheese(x, y, z=0, s=.8):
    with at(x, y, z, s): plate([(-.6, 0), (.6, 0), (.6, .55), (-.6, .15)], '#ffd23f', .35, .04); [ball(a, -.4, b, r, '#e8b020') for a, b, r in ((.3, .25, .11), (-.1, .15, .07), (.45, .42, .06))]
def chopsticks(): [tube([(1.0 + i * .14, -.75, .3), (1.85 + i * .1, .5, .32)], .045, '#e4475b', taper=1.5) for i in range(2)]
def soy(x, y, z=0, s=.8):
    with at(x, y, z, s): lathe([(.35, 0), (.4, .1), (.34, .6), (.14, .85), (.14, 1.0), (0, 1.0)], '#4a2018', rough=.08); cyl(0, 0, .98, .18, .2, '#ff4a4f'); box(0, -.38, .2, .4, .06, .3, '#fff', .02)
def fries(x, y, z=0, s=.95):
    with at(x, y, z, s): [box(-.32 + (i % 6) * .13, -.1 + (i // 6) * .16, .35, .1, .1, R.uniform(.75, 1.05), '#ffd23f', .015, ry=R.uniform(-7, 7)) for i in range(18)]; box(0, 0, 0, .95, .6, .75, '#ff4a4f', .05); disc(0, -.32, .4, .2, '#ffd23f', .02)
def soda(x, y, z=0, s=.95):
    with at(x, y, z, s): cyl(0, 0, 0, .32, 1.1, '#4ab8ff', .42); cyl(0, 0, 1.08, .45, .1, '#fff'); tube([(0, 0, 1.1), (.1, 0, 1.7), (.35, 0, 1.8)], .045, '#ff4a4f'); [ball(a, -.36, b, .07, '#fff') for a, b in ((-.12, .4), (.12, .6), (-.05, .8))]
def cone_ice(x, y, z=0, s=.8, c='#a8f0c8'):
    with at(x, y, z, s): cyl(0, 0, 0, .06, .85, '#e8a85a', .36); ball(0, 0, 1.05, .42, c, rough=.8); [ball(.36 * math.cos(a), .36 * math.sin(a), .86, .1, c, rough=.8) for a in np.arange(0, 6.2, .7)]
def sombrero(x, y, z=0, s=1.1):
    with at(x, y, z, s): lathe([(.0, .1), (.6, .08), (.95, .3), (.98, .36), (.6, .18), (.42, .2), (.34, .75), (0, .85)], '#ffcf5b', rough=.8); ring(0, 0, .27, .43, .06, '#e4475b'); ring(0, 0, .34, .97, .035, '#e4475b')
def macaron(x, y, z=0, s=.4, c='#ff9ecb'): cyl(x, y, z + .02, s, s * .42, c, b=s * .18); cyl(x, y, z + s * .4, s * .92, s * .22, '#fff6e0'); cyl(x, y, z + s * .6, s, s * .42, c, b=s * .18)
def jam(x, y, z=0, s=.8):
    with at(x, y, z, s): cyl(0, 0, 0, .4, .8, '#e4203f', rough=.08); cyl(0, 0, .78, .43, .2, '#fff', rough=.8); box(0, -.4, .2, .5, .05, .38, '#fff6e6', .02); strawberry(0, -.45, .24, .2)
def butter(x, y, z=0): box(x, y, z, 1.0, .7, .08, '#fff', .03, 15); box(x, y, z + .08, .75, .42, .32, '#ffe27a', .05, 15)


# ---- the Workshop tile ----
def printer(x, y, z=0, s=1, c='#ff8a3d'):
    with at(x, y, z, s):
        box(0, 0, 0, 2.2, 1.5, .3, '#2a3a7a', .08); box(0, -.05, .34, 1.7, 1.2, .07, '#dfe8ff', .02); [box(d * 1.0, .45, .25, .18, .2, 2.2, c, .05) for d in (-1, 1)]; box(0, .45, 2.35, 2.2, .24, .2, c, .06)
        box(0, .3, 1.72, 2.0, .1, .12, '#c9d2ea', .02); box(0, .18, 1.55, .42, .36, .46, '#ffffff', .06); cyl(0, .15, 1.36, .03, .2, '#ffcf33', .1, 24, .01, metal=.5); box(.75, -.76, .08, .5, .04, .16, '#7fe0ff', .02, glow=1)
        ring(1.35, .45, 1.9, .34, .15, '#ff5a7a', ry=90); tube([(1.3, .45, 2.25), (.8, .45, 2.85), (.1, .3, 2.6), (0, .2, 2.0)], .03, '#ff5a7a')
def gizmo(x, y, z, s=1):
    with at(x, y, z, s):
        for c, rx, ry in (('#ff4a5f', 0, 90), ('#4cd97b', 35, -35), ('#4aa8ff', 0, 0)):
            with at(0, 0, 0, 1, 0, rx, ry): cyl(0, 0, 0, .05, 1.1, c, b=0, glow=.4); cyl(0, 0, 1.1, .15, .36, c, .0, b=0, glow=.4)
