"""Bases, columns and platforms."""
from kit import *

PARTS = []


def part(id, name, cat, mode, slots, **meta):
    PARTS.append(dict(id=id, name=name, cat=cat, mode=mode, slots={k: (join(v) if isinstance(v, list) else v) for k, v in slots.items()}, **meta))


def band(plan, z0, z1, out=0.8, deep=1.4):
    """A slim gold moulding let into a wall."""
    h = z1 - z0
    return moulded(plan, prof((-deep, z0 - .01), (0, z0 - .01), (out, z0 + h * .25, .3, 2), (out, z1 - h * .25), (0, z1 + .01, .3, 2), (-deep, z1 + .01)))


# ---- bases -----------------------------------------------------------------------------------------------------------
# The outline is the flat wall (dado); mouldings are offsets from it. bot / top: moulding heights that never stretch.
def classic(plan):
    body = moulded(plan, prof((3.6, 0), (4.2, .6), (4.2, 4), (3.6, 4.6), (3.2, 4.6), (0.4, 8.6, -.35, 8), (0, 9), (0, 20.6), (.4, 21), (2.6, 23.2, -.3, 5), (2.9, 23.4), (2.9, 25.6), (1.6, 27.4, .35, 5), (.6, 28)))
    return body, [band(plan, 9.2, 10.8), band(plan, 18.8, 20.4)]


CL = dict(bot=11.5, top=9.5, inset=4.2, tin=5.2)
b, g = classic(rect(82, 60, 2.2, 5))
part('base-classic', 'Classic marble', 'base', 'box', {'black': b, 'gold': g}, core=(36, 25), z=(11.5, 18.5), dado=(4.2, 11.4, 18.2), **{'tin': 4.2})
b, g = classic(circle(34))
part('base-round', 'Round marble', 'base', 'round', {'white': b, 'gold': g}, core=(28,), z=(11.5, 18.5), dado=(4.2, 11.4, 18.2), tin=4.2)

pl = cutrect(82, 62, 11, 1.2, 3)
body = moulded(pl, prof((3, 0), (3.6, .6), (3.6, 5), (0, 8.6), (0, 21.5), (2.4, 24), (2.4, 26), (1, 27.4), (.2, 27.4)))
part('base-cut', 'Cut corner', 'base', 'box', {'navy': body, 'gold': [band(pl, 8.8, 10.2), moulded(pl, prof((-8, 27.2), (-1.6, 27.2), (-1.6, 28), (-2.4, 28.6, .3, 3), (-8, 28.6)))]}, core=(24, 14), z=(11, 21), dado=(3.6, 10.6, 21.2), tin=5.4)

p1, p2, p3 = rect(92, 70, 2), rect(80, 58, 2), rect(68, 46, 2)
nose = lambda z0, z1: prof((0, z0), (0, z1 - 1.4), (-1.4, z1, .4, 4))
part('base-steps', 'Grand steps', 'base', 'box', {
    'white': [moulded(p1, nose(0, 14)), moulded(p2, nose(13.9, 22)), moulded(p3, nose(21.9, 30))],
    'gold': [band(p1, 1.6, 2.8, .7), band(p1, 11, 12.2, .7), moulded(p2, prof((-2, 13.9), (1, 13.9), (.8, 14.9), (0, 15.4, -.3, 3), (-2, 15.4))), moulded(p3, prof((-2, 21.9), (1, 21.9), (.8, 22.9), (0, 23.4, -.3, 3), (-2, 23.4)))]},
    core=(32, 21), z=(3.4, 10.4), dado=(0.7, 3.2, 10.6), tin=13.4)

pl = rect(66, 58, 1.6)
body = moulded(pl, prof((6, 0), (7, .8), (7, 5), (6.2, 6), (5.4, 6), (1.2, 11.4, -.38, 9), (0, 11.4), (0, 52), (1, 52), (4.4, 55.6, -.35, 7), (5.2, 55.6), (5.2, 58.4), (4, 60, .4, 4), (3, 60)))
part('base-walnut', 'Walnut pedestal', 'base', 'box', {'walnut': body, 'gold': [band(pl, 12, 13.2, .7), band(pl, 50, 51.2, .7)]}, core=(28, 24), z=(14, 49), dado=(7, 13.6, 49.6), tin=4.2)

pl = ngon(6, 34, 1.6, 3)
body = moulded(pl, prof((3, 0), (4, 1), (4, 4.4), (0, 8.4), (0, 19.6), (3, 22.6), (3, 24.6), (1.6, 26, .4, 4), (.8, 26)))
part('base-hex', 'Hexagon', 'base', 'poly', {'black': body, 'gold': [band(pl, 8.6, 10, .8), band(pl, 18, 19.4, .8)]}, core=(20,), n=6, z=(10.8, 17.4), dado=(4, 10.4, 17.6), tin=4)

pl = scallop(14, 36, 5)
body = moulded(pl, prof((2.6, 0), (3.2, .6), (3.2, 4), (0, 7.2), (0, 14), (1.6, 15.6), (1.6, 17), (0, 18.6, .4, 5), (-1, 18.6)))
part('base-scallop', 'Rosette', 'base', 'plan', {'pink': body, 'gold': [moulded(scallop(14, 32, 4.4), prof((-3, 18.4), (0, 18.4), (0, 19), (-1, 20, .4, 3), (-3, 20)))]}, z=(8, 13), tin=9)


def box(w, d, h, x=0, z=0, r=1.4):
    return moulded(rect(w, d, r, 3), prof((-.8, z), (0, z + .8), (0, z + h - 1.2), (-1.2, z + h, .4, 3))).move(x=x)


import text3d  # noqa: E402  (numerals set by Blender's text tool)
num = lambda s, size, x, y, z: text3d.solid(s, size, 1.6, .25).rot('x', 90).move(x, y, z)
part('base-podium', "Winners' podium", 'base', 'plan', {
    'white': [box(34.4, 40, 34), box(32, 40, 24, -32.4), box(32, 40, 16, 32.4)],
    'gold': [num('1', 15, 0, -19.4, 17), num('2', 12, -32.4, -19.4, 12), num('3', 9, 32.4, -19.4, 8)]},
    z=(33.2, 33.3), tin=2, top=(14, 17), side=[(-32.4, 24, 13, 17), (32.4, 16, 13, 17)])

# ---- columns ---------------------------------------------------------------------------------------------------------
FOOT = prof((9.4, 0), (10, .6), (10, 2.4), (9.4, 3), (9, 3), (9, 5.4, .55, 6), (8.1, 5.6), (7.4, 7.2, -.4, 5), (8, 7.4), (8, 8.8, .5, 5), (7, 9), (0, 9))
CAP = prof((0, 51), (7, 51), (7.6, 51.4), (7.6, 52.6, .5, 4), (6.8, 52.8), (6.8, 54), (9, 56.6, .25, 5), (9.6, 57), (10, 57.4), (10, 59.4), (9.4, 60))


def flute(n, depth, z0, z1, lip=2.2):
    def mod(th, r, z):
        u = ((th * n / TAU + .5) % 1 - .5) * 2.25
        s = np.sqrt(np.clip(1 - u * u, 0, 1))
        e = min(1, max(0, (z - z0) / lip), max(0, (z1 - z) / lip))
        return r - depth * s * math.sqrt(max(0, 1 - (1 - e) ** 2))
    return mod


def shaft(r0, r1, z0=8.6, z1=51.4, n=9):
    t = np.linspace(0, 1, n)
    return [(0, z0)] + [(r0 + (r1 - r0) * q ** 1.5, z0 + (z1 - z0) * q) for q in t] + [(0, z1)]


zs = [8.6, 9.6, 10, 10.6, 11.4, 12.2, 22, 34, 47.6, 48.4, 49.2, 49.8, 50.2, 51.4]
fl = lathe([(0, 8.6)] + [(7.2 - .9 * ((z - 8.6) / 43) ** 1.5, z) for z in zs] + [(0, 51.4)], 160, flute(16, .95, 9.8, 50))
COL = dict(z=(12, 47), foot=10, tr=9.4)
part('col-fluted', 'Fluted', 'column', 'column', {'blue': fl, 'gold': [lathe(FOOT, 72), lathe(CAP, 72)]}, **COL)

n = 44
tw = []
for i in range(n + 1):
    tw.append((6.6, 8.6 + 42.8 * i / n))
mod = lambda th, r, z: r + 1.35 * np.cos(4 * (th - (z - 8.6) / 42.8 * TAU * .85)) * min(1, (z - 8.4) / 3, (51.6 - z) / 3)
part('col-twist', 'Barley twist', 'column', 'column', {'gold': lathe([(0, 8.6)] + tw + [(0, 51.4)], 64, mod), 'black': [lathe(FOOT, 72), lathe(CAP, 72)]}, **COL)

bal = prof((9.4, 0), (10, .6), (10, 3), (9, 4), (6, 7, -.35, 6), (5.4, 7.6), (5.4, 8.6), (6.6, 9), (6.6, 10.6, .5, 5), (5.2, 11), (8.8, 21, .32, 10), (4, 42, -.2, 12), (3.8, 45), (5.4, 45.6), (5.4, 47.4, .5, 5), (4, 48), (4, 49.6), (8.6, 55.4, -.32, 7), (9.4, 56), (9.4, 58.6), (8.6, 59.6, .4, 3), (8.2, 60))
part('col-baluster', 'Baluster', 'column', 'column', {'walnut': lathe(bal, 72), 'gold': [torus(5.7, .9, 48, 8).move(z=8.1), torus(4.7, .9, 48, 8).move(z=46.5)]}, **{**COL, 'z': (22, 42), 'tr': 8.4})

pil = moulded(rect(13, 13, .8, 2), prof((0, 8), (0, 52)))
frames = []
for i in range(4):
    fr = join([M(moulded(rect(8.6, 38, .6, 2), prof((0, 0), (0, .7), (-.7, 1.3), (-1.6, 1.3), (-2.2, .5))).v, None) if False else sweep(np.array([(-3.6, 0, -18), (3.6, 0, -18)]), .7, seg=8, up=(0, 0, 1)), sweep(np.array([(-3.6, 0, 18), (3.6, 0, 18)]), .7, seg=8, up=(0, 0, 1)), sweep(np.array([(-3.6, 0, -18), (-3.6, 0, 18)]), .7, seg=8), sweep(np.array([(3.6, 0, -18), (3.6, 0, 18)]), .7, seg=8)])
    frames.append(fr.move(y=-6.6, z=30).rot('z', 90 * i))
pf = moulded(rect(13, 13, .8, 2), prof((3, 0), (3.6, .6), (3.6, 3), (2.6, 4), (.4, 7.6, -.35, 6), (.8, 7.8), (.8, 9.2), (-1, 9.2)))
pc = moulded(rect(13, 13, .8, 2), prof((-1, 50.8), (.8, 50.8), (.8, 52), (.3, 52.4), (2.8, 56, -.35, 6), (3.6, 56.4), (3.6, 59.4), (3, 60)))
part('col-square', 'Panelled pillar', 'column', 'column', {'white': pil, 'gold': [pf, pc] + frames}, z=(14, 46), foot=10.1, tr=9.5, sq=1)

# Corinthian: two rows of leaves and four scrolls around a bell
bell = lathe(prof((0, 43), (6.6, 43), (7.2, 43.4), (7.2, 44.6, .5, 4), (6.2, 44.8), (6, 50), (8, 56, -.2, 5), (0, 56)), 48)
ab = []
for t in np.arange(64) / 64 * TAU:
    q = abs(math.cos(2 * t - math.pi / 2))                     # corners at 45 degrees, sides hollow
    ab.append((((9 + 2.6 * q ** 3) * math.cos(t)), (9 + 2.6 * q ** 3) * math.sin(t)))
abacus = moulded(np.array(ab), prof((-1.6, 56), (-.6, 57), (-.6, 57.6), (0, 57.8), (0, 59.4), (-.6, 60)))
lf = lambda L, W: leaf(L, W, 1.75, 1.5, 3, 12, 6, .1, .42)
rows = [ring_of(lf(8.4, 5.6), 8, 6.1, 0, 44.4), ring_of(lf(12, 5.8), 8, 6.2, 22.5, 44.6)]
vol = []
for i in range(4):
    a = np.linspace(0, 1, 26)
    th = -math.pi / 2 + a * 2.6 * math.pi
    r = 1.9 * (1 - a) + .35
    sp = np.stack([np.zeros(26), -9.3 + r * np.cos(th[::-1] * -1) * -1, 54 + r * np.sin(th[::-1] * -1)], 1)
    vol.append(ball(1.9, 14, .9, 1, 1).move(y=-9.2, z=54.4).rot('z', 45 + 90 * i))
    vol.append(sweep(spline([(0, -6, 46), (0, -6.8, 51), (0, -8.6, 54.4)], 10), [.8, 1.1], 1.4, 8, up=(1, 0, 0)).rot('z', 45 + 90 * i))
rosette = ring_of(ball(1.1, 10, 1, .7, 1), 4, 8.6, 0, 58)
zs = [8.6, 9.6, 10, 10.6, 11.4, 20, 32, 40, 40.8, 41.4, 41.8, 43.4]
sh = lathe([(0, 8.6)] + [(6.9 - .8 * ((z - 8.6) / 35) ** 1.5, z) for z in zs] + [(0, 43.4)], 160, flute(16, .9, 9.8, 41.6))
part('col-corinth', 'Corinthian', 'column', 'column', {'white': sh, 'gold': [lathe(FOOT, 72), bell, abacus, rosette] + rows + vol}, **{**COL, 'z': (12, 39.5), 'tr': 9})

# Ionic: a scroll on each side
def volute(turn=2.4, R=4.1, n=46):
    a = np.linspace(0, 1, n)
    th = math.pi / 2 - a * turn * TAU
    r = R * (1 - a) ** 1.1 + .7
    return np.stack([r * np.cos(th), np.zeros(n), r * np.sin(th)], 1), 1.05 * (1 - a) + .45


ion = [lathe(FOOT, 72), lathe(prof((0, 50.4), (6.4, 50.4), (7, 50.8), (7, 52, .5, 4), (6.4, 52.2), (7.6, 55, .2, 4), (0, 55)), 64),
       moulded(rect(18, 15, .8, 2), prof((-.6, 57.4), (0, 58), (0, 59.4), (-.6, 60)))]
pth, rr = volute()
for sx in (1, -1):
    for sy in (1, -1):
        v = sweep(pth, rr, 1.5, 8, up=(0, 1, 0))
        eye = ball(1.15, 10)
        ion.append((v + eye).scale(-sx, 1, 1).move(x=sx * 7.3, y=sy * 5.7, z=53.6) if True else v)
    ion.append(lathe(prof((0, -5.6), (3.8, -5.6), (3.8, -4.6), (2.9, -2, -.2, 4), (2.9, 2), (3.8, 4.6, -.2, 4), (3.8, 5.6), (0, 5.6)), 28).rot('x', 90).move(x=sx * 7.3, z=53.6))
ion.append(moulded(rect(15.6, 13.2, .4, 1), prof((0, 55), (0, 57.6))))
zs = [8.6, 9.6, 10, 10.6, 11.4, 22, 34, 47, 47.8, 48.6, 49.4, 51]
part('col-ionic', 'Ionic', 'column', 'column', {'black': lathe([(0, 8.6)] + [(7 - .9 * ((z - 8.6) / 43) ** 1.5, z) for z in zs] + [(0, 51)], 160, flute(16, .9, 9.8, 49.4)), 'gold': ion}, **{**COL, 'z': (12, 46.5), 'tr': 7.6})

st = star(5, 8.6, 5.2, .8, 3)
part('col-star', 'Star tube', 'column', 'column', {'red': moulded(st, prof((0, 6), (0, 54))), 'gold': [
    lathe(prof((9.4, 0), (10, .6), (10, 3.4), (9, 4.6, -.3, 4), (9, 5.8), (8.4, 6.6, .4, 3), (0, 6.6)), 64), lathe(prof((0, 53.4), (8.4, 53.4), (9, 54.2, .4, 3), (9, 55.4), (10, 56.6, -.3, 4), (10, 59.4), (9.4, 60)), 64)]}, **{**COL, 'z': (8, 52)})

bb, zz = [], 7.6
for r in (7.6, 6.6, 5.7, 5):
    bb.append(ball(r, 36).move(z=zz + r * .86))
    zz += r * 1.72
part('col-bubble', 'Bubbles', 'column', 'column', {'teal': bb, 'gold': [lathe(prof((9.4, 0), (10, .6), (10, 3), (8, 4.4, -.3, 4), (5, 8.6, -.25, 5), (0, 8.6)), 64)]
     + [lathe(prof((0, z - .9), (3.4, z - .9), (4.6, z, .4, 5), (3.4, z + .9, .4, 5), (0, z + .9)), 40) for z in (7.6 + 7.6 * 1.72, 7.6 + 14.2 * 1.72, 7.6 + 19.9 * 1.72)]
     + [lathe(prof((0, zz - 1.4), (3, zz - 1.4), (3.4, zz), (8.8, zz + 6.6, -.3, 7), (9.6, zz + 7), (9.6, zz + 9.2), (9, zz + 9.8), (0, zz + 9.8)), 64)]}, **{**COL, 'z': (8, 51), 'tr': 9})

# ---- platforms -------------------------------------------------------------------------------------------------------
PF = prof((-4.6, 0), (-4, .5), (-1, 3.4, -.25, 5), (0, 3.8), (0, 7), (-1, 8, .4, 4))


def deck(plan):
    return moulded(plan, PF), [band(plan, 4.3, 6.5, .7)]


DK = dict(z=(4.6, 6.2), tin=1.4, foot_in=4.6)
for id, nm, plan, mode, fin, x in (
        ('deck-round', 'Round', circle(34), 'round', 'black', dict(core=(28,))),
        ('deck-rect', 'Rectangle', rect(86, 58, 4, 5), 'box', 'black', dict(core=(36, 22))),
        ('deck-hex', 'Hexagon', ngon(6, 33, 2, 4), 'poly', 'white', dict(core=(20,), n=6)),
        ('deck-tri', 'Triangle', ngon(3, 24, 9, 9), 'plan', 'navy', dict(tin=5)),
        ('deck-cut', 'Cut corner', cutrect(84, 60, 13, 1.4, 3), 'box', 'walnut', dict(core=(22, 12), tin=3)),
        ('deck-flower', 'Rosette', scallop(12, 35, 5), 'plan', 'pink', dict(tin=6)),
        ('deck-star', 'Star', star(5, 46, 28, 5, 5), 'plan', 'blue', dict(tin=17))):
    b, g = deck(plan)
    part(id, nm, 'deck', mode, {fin: b, 'gold': g}, **{**DK, **x})

rs = prof((18.4, 0), (19.4, 1), (19.4, 3), (17.6, 4.8, -.35, 5), (17, 5), (17, 15), (17.6, 15.2), (19.4, 17, -.35, 5), (19.4, 19), (18.4, 20))
part('deck-drum', 'Round riser', 'deck', 'round', {'black': lathe(rs, 80), 'gold': [torus(17, .9, 80, 8).move(z=5.6), torus(17, .9, 80, 8).move(z=14.4)]}, core=(13,), z=(7, 13), dado=(2.4, 6.7, 13.3), tin=1, foot_in=1)
pl = rect(40, 34, 1.4, 3)
part('deck-block', 'Block riser', 'deck', 'box', {'white': moulded(pl, prof((1.4, 0), (2, .6), (2, 3), (0, 5), (0, 17), (2, 19), (2, 21.4), (1.2, 22))), 'gold': [band(pl, 5.2, 6.4, .7), band(pl, 15.6, 16.8, .7)]}, core=(15, 12), z=(7, 15), dado=(2, 6.6, 15.4), tin=1, foot_in=.6)
hw = lathe(prof((17, 0), (18, 1), (18, 3.4), (15, 5, -.2, 4), (7.6, 14, -.28, 9), (7.6, 16), (15, 25, -.28, 9), (18, 26.6, -.2, 4), (18, 29), (17, 30)), 80)
part('deck-spool', 'Spool riser', 'deck', 'plan', {'gold': hw, 'black': [lathe(prof((0, 13), (8, 13), (9.6, 15, .4, 6), (8, 17, .4, 6), (0, 17)), 64)]}, z=(13.6, 16.4), tin=1, foot_in=1)
