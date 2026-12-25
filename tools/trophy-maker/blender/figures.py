"""Sculpted figures: Victory with her wings, the champion, an eagle, a thumbs-up. Blended clay shapes, one closed surface each."""
from kit import *
from structure import part
from toppers import facet_star, collar

FSTAND = prof((9.4, 0), (10, .6), (10, 2.6), (9.2, 3.4), (8.6, 3.4), (7.8, 5.4, -.35, 5), (7.8, 6.4), (7.2, 7), (0, 7))
stand = lathe(FSTAND, 72)


def feather(c, a, d, L, w, t, k=.12, n=(0, 1, 0)):
    """Flat rounded blade from a along d."""
    a, d = np.array(a, float), np.array(d, float)
    d /= np.linalg.norm(d)
    m, tip = a + d * L * .55, a + d * L
    c.limb(a, m, w * .85, w, k, flat=(n, w / t))
    c.limb(m, tip, w, w * .72, k, flat=(n, w / t))


# ---- Winged Victory: draped gown, wings raised, holding up a star ------------------------------------------------------
c = Clay((-34, -14, 4), (34, 16, 76), .36)
zz = lambda Z, pts: np.interp(Z, [p[0] for p in pts], [p[1] for p in pts])
rx = [(6, 7.6), (9, 7), (16, 5.6), (26, 4.7), (31, 4.4), (34.5, 3.1), (37, 3.0), (41, 4.0), (45, 4.0)]


def gown(X, Y, Z):
    th = np.arctan2(X, -Y)
    r = np.sqrt(X * X + (Y * 1.16) ** 2)
    f = np.clip((35 - Z) / 26, 0, 1)
    fold = .75 * f * np.cos(11 * th + 1.1 * np.sin(Z * .13) + .6 * np.sin(2 * th)) + .28 * f * np.cos(23 * th + .05 * Z)
    swing = 1 + .1 * f * np.cos(th - .7)
    return np.maximum((r - (zz(Z, rx) * swing + fold)) * .8, np.maximum(6.2 - Z, Z - 41))


c.field((-9, -9, 6), (9, 9, 42), gown, 0)
c.limb((-1.9, .1, 40), (1.9, .1, 40), 2.9, 2.9, 1.6, flat=((0, 1, 0), 1.2))                      # chest
c.blob((1.75, -2.2, 39.9), 1.75, 1).blob((-1.75, -2.2, 39.9), 1.75, 1)
c.limb((-3.7, .3, 43.4), (3.7, .3, 43.4), 1.35, 1.35, 1.4)                                      # shoulders
c.limb((0, .2, 43), (0, 0, 47.4), 1.35, 1.15, .9)                                               # neck
c.blob((0, -.2, 50), (2.25, 2.5, 2.9), .5)                                                      # head
c.blob((0, .8, 50.8), (2.6, 2.7, 2.6), .35).blob((0, 3, 51.4), 1.5, .5)                         # hair, bun
c.blob((0, -2.55, 49.6), (.35, .55, .7), .35)                                                   # nose
for s in (1, -1):                                                                                # arms up
    c.limb((4 * s, .2, 43.4), (6.6 * s, -.8, 49), 1.25, 1.05, .8)
    c.limb((6.6 * s, -.8, 49), (3.4 * s, -1, 57.4), 1.05, .75, .5)
    c.blob((3 * s, -1, 58.6), (.95, .8, 1.3), .5)
for a in np.linspace(-.9, .9, 5):                                                                 # sash
    c.limb((4 * math.sin(a), -3.2 * math.cos(a), 34.6), (4.2 * math.sin(a + .3), -3.4 * math.cos(a + .3), 34), .55, .55, .5)
for s in (1, -1):
    root = np.array([2.2 * s, 3.4, 41])
    bend = np.array([13 * s, 6.6, 54])
    tip = np.array([19 * s, 7, 64])
    c.limb(root, bend, 1.9, 1.6, .9).limb(bend, tip, 1.6, .9, .6)
    N = 11
    for i in range(N):                                                                            # long feathers fan out
        u = i / (N - 1)
        p = root * (1 - u) + bend * u if u < .5 else bend * (2 - 2 * u) + tip * (2 * u - 1)
        p = root + (bend - root) * min(1, u * 2) if u < .5 else bend + (tip - bend) * (2 * u - 1)
        ang = math.radians(-64 + 124 * u ** 1.05)
        L = 11 + 7.5 * math.sin(math.pi * min(1, u * .8 + .16))
        feather(c, p + [0, .5, 0], (s * math.cos(ang), .1, math.sin(ang)), L, 2.35, 1.05, .1, (.16 * s, 1, .1))
    for i in range(8):                                                                            # short row in front
        u = i / 7
        p = root + (bend - root) * min(1, u * 2) if u < .5 else bend + (tip - bend) * (2 * u - 1)
        ang = math.radians(-58 + 112 * u)
        feather(c, p + [0, -.7, 0], (s * math.cos(ang), 0, math.sin(ang)), 8.4, 2.1, 1.1, .1, (.16 * s, 1, .1))
vic = c.mesh(15000, 6.3)
part('fig-victory', 'Winged Victory', 'figure', 'uni', {'gold': [vic, stand, facet_star(8, 3.7, 2.7).move(0, -1, 63.6)]}, foot=10)

# ---- the champion: athlete with both arms up ---------------------------------------------------------------------------
c = Clay((-20, -9, 4), (20, 9, 68), .32)
for s in (1, -1):
    hip, knee, ank = (2.5 * s, .2, 31), (3.6 * s, -.7, 19.6), (4.4 * s, .7, 8.6)
    c.limb(hip, knee, 2.9, 1.85, .6)
    c.blob((3.2 * s, -1.4, 25.4), (1.9, 1.7, 4.6), .8)                                           # thigh
    c.blob((3.6 * s, -1.3, 19.4), (1.35, 1.2, 1.5), .5)                                          # knee
    c.limb(knee, ank, 1.65, 1.0, .5)
    c.blob((4.1 * s, 1.0, 15.4), (1.6, 1.7, 3.2), .7)                                            # calf
    c.limb((4.4 * s, 1.1, 7.6), (5 * s, -3.4, 7.3), 1.25, 1.05, .5, flat=((0, 0, 1), 1.15))      # shoe
    c.blob((1.9 * s, 1.9, 31), (2.3, 2, 2.4), .8)
    c.limb((4.9 * s, 0, 47.6), (9.8 * s, -.4, 52.6), 1.85, 1.5, .8)                              # upper arm
    c.blob((5.4 * s, 0, 47.7), (2.1, 2.1, 2.1), .8)                                              # shoulder
    c.blob((7.6 * s, -.9, 51), (1.5, 1.4, 1.7), .5)
    c.limb((9.8 * s, -.4, 52.6), (11.6 * s, -.8, 59.6), 1.35, .9, .5)                            # forearm
    c.blob((10.2 * s, -.5, 55), (1.4, 1.35, 2.2), .5)
    c.blob((11.9 * s, -.9, 61.2), (1.4, 1.35, 1.55), .4)                                         # fist
    for i in range(4):
        c.blob((11.9 * s + (i - 1.5) * .68, -2, 61.7), (.42, .5, .8), .12)
    c.limb((1.6 * s, -2.3, 44.4), (3.6 * s, -1.9, 45.2), 1.75, 1.5, .7, flat=((0, 1, 0), 1.35))  # chest
    c.limb((4.2 * s, .5, 45), (3, .2, 37.4) if s > 0 else (-3, .2, 37.4), 1.9, 1.7, .9)
    for z in (39.6, 37.2, 34.9):
        c.blob((.95 * s, -2.55, z), (.95, .7, 1.05), .35)
c.limb((0, 0, 33), (0, 0, 38), 3.2, 3, 1.2, flat=((0, 1, 0), 1.25))
c.limb((0, 0, 38), (0, 0, 45), 3, 3.7, 1.2, flat=((0, 1, 0), 1.3))
c.limb((-3, .3, 46.8), (3, .3, 46.8), 1.8, 1.8, 1.2)
c.limb((0, .3, 46), (0, -.1, 50.4), 1.7, 1.5, .8)
c.blob((0, -.2, 53.6), (2.35, 2.65, 3.1), .5)
c.blob((0, .5, 54.9), (2.55, 2.75, 2.2), .25)
c.blob((0, -2.85, 53.2), (.4, .6, .75), .3)
c.limb((-1, -2.2, 51.3), (1, -2.2, 51.3), .6, .6, .6)


def shorts(X, Y, Z):                                                                             # loose shorts over hips and thighs
    ax = np.abs(X)
    leg = np.sqrt((ax - 2.7 - (31 - Z) * .09) ** 2 + (Y + .3) ** 2 * .9) - (2.75 + (33 - Z) * .05 + .14 * np.cos(9 * np.arctan2(Y, ax - 3)))
    hip = (np.sqrt(X * X * .5 + Y * Y) - (3.3 - np.clip(Z - 31, 0, 3) * .12 + .1 * np.cos(14 * np.arctan2(X, Y)))) * .9
    d = np.where(Z > 29, np.minimum(leg, hip), leg)
    return np.maximum(d, np.maximum(23.4 - Z, Z - 34.2)) * .85


c.field((-8, -6, 23), (8, 6, 35), shorts, .15)
c.limb((-3.6, 0, 34.1), (3.6, 0, 34.1), .1, .1, 0)
ch = c.mesh(12000, 6.3)
part('fig-champion', 'The champion', 'figure', 'uni', {'gold': [ch, stand]}, foot=10)

# ---- eagle landing -------------------------------------------------------------------------------------------------------
c = Clay((-36, -14, 3), (36, 14, 64), .36)
c.limb((0, 2.4, 19), (0, -1.6, 31), 5.2, 4.2, 1.5)
c.limb((0, -1.4, 31), (0, -3.6, 37.4), 3.6, 2.7, 1.2)
c.blob((0, -4.6, 39.6), (2.7, 3.5, 2.7), .6)                                                      # head
c.limb((0, -7.2, 39.6), (0, -9.4, 38.4), 1.25, .7, .3).limb((0, -9.4, 38.4), (0, -9.8, 36.9), .7, .28, .2)   # beak
for s in (1, -1):
    c.limb((.9 * s, -5.4, 41.2), (2 * s, -6.6, 40.7), .55, .4, .25)                               # brow
    c.blob((2 * s, -6.2, 39.9), .42, 0, cut=True)
for z, r, n in ((35, 3.4, 9), (32.6, 4.3, 10), (30, 4.9, 11), (27.2, 5.3, 12), (24.4, 5.4, 12), (21.6, 5, 11)):   # breast feathers
    for i in range(n):
        a = (i + .5 * (n % 2)) / n * TAU
        y0 = 2.4 - (z - 19) * .333
        c.limb((r * math.sin(a), y0 - r * math.cos(a) * .98, z), ((r + .35) * math.sin(a), y0 - (r + .35) * math.cos(a), z - 2.6), 1.05, .6, .4)
for s in (1, -1):
    c.limb((2.2 * s, .4, 18), (3 * s, -1, 12.4), 2.4, 1.5, .9)                                    # legs
    c.limb((3 * s, -1, 12.4), (3.1 * s, -1.6, 9), 1, .9, .4)
    for a in (-34, 0, 34):
        q = math.radians(a)
        c.limb((3.1 * s, -1.6, 9), (3.1 * s + 2.6 * math.sin(q), -1.6 - 2.8 * math.cos(q), 7.7), .85, .5, .25)
    root, bend, tip = np.array([3.6 * s, 1, 31]), np.array([14 * s, 3, 41]), np.array([20 * s, 3.4, 47])
    c.limb(root, bend, 2.6, 1.8, 1.2).limb(bend, tip, 1.8, 1, .7)
    for row, (n, L, w, y, a0, a1) in enumerate(((11, 17, 2.5, .9, -78, 58), (9, 11.4, 2.3, -.4, -74, 52), (8, 6.8, 2, -1.5, -70, 46))):
        for i in range(n):
            u = i / (n - 1)
            p = root + (bend - root) * u * 2 if u < .5 else bend + (tip - bend) * (2 * u - 1)
            ang = math.radians(a0 + (a1 - a0) * u)
            feather(c, p + [0, y, 0], (s * math.cos(ang), .06, math.sin(ang)), L * (.72 + .36 * math.sin(math.pi * min(1, u + .12))), w, 1.1, .1, (.16 * s, 1, .08))
for i in range(7):
    a = math.radians(-30 + 10 * i)
    feather(c, (0, 4.4, 20), (math.sin(a), .42, -math.cos(a)), 13.4, 2.1, 1, .1, (0, 1, .4))
eg = c.mesh(16000, 5)
rock = Clay((-12, -12, 0), (12, 12, 12), .4)
rng = np.random.default_rng(4)
rock.blob((0, 0, 3), (9, 8, 5.4), .5)
for i in range(9):
    a = i * TAU / 9 + rng.random() * .4
    rock.blob((6 * math.cos(a), 5 * math.sin(a), 2.4 + rng.random() * 1.6), 2.6 + 1.4 * rng.random(), .6)
part('fig-eagle', 'Eagle', 'figure', 'uni', {'gold': eg, 'black': rock.mesh(1600, .01)}, foot=9.6)

# ---- thumbs up -------------------------------------------------------------------------------------------------------------
c = Clay((-16, -12, 8), (16, 12, 52), .36)
c.limb((1.5, 0, 9), (1.2, 0, 17), 5.4, 5.6, 1, flat=((0, 1, 0), 1.2))
c.blob((.8, .8, 24), (7.4, 5.6, 8), 1.5)
for i in range(4):                                                                               # curled fingers, seen from the front
    z = 30.2 - i * 4
    c.limb((7.6, -1.6, z), (-3.6, -5.4, z - .3), 2.35, 2.2, .35)
    c.blob((-4.6, -4.6, z - .3), (2.3, 2.3, 2.1), .4)
c.limb((-3.4, .6, 29), (-4.6, -.6, 36), 3.4, 2.9, 1.6)
c.limb((-4.6, -.6, 36), (-5.8, -.4, 43.6), 2.7, 2.35, .8)
c.blob((-6, -2.7, 44), (1.5, .8, 2), .3)
cuff = lathe(prof((6.4, 9.4), (7.6, 9.4), (8.2, 10.4), (8.2, 14), (7.4, 15, .3, 4), (0, 15)), 64).move(x=1.4)
part('fig-thumb', 'Thumbs up', 'figure', 'uni', {'gold': [c.mesh(5000, 9.6), collar.move(x=0)], 'blue': [cuff.scale(1, .86, 1)]}, foot=8)
