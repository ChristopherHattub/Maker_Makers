"""The Add-ons catalogue. Every part is modelled for a part size of 10 mm in the stamp frame: x across, y up (or forward on
a flat panel), z out of the surface. z = 0 is the surface, parts sink to z = -SINK so they fuse with the car."""
from kit import *
from wheels import rim, tire

SINK = 1.2
B = -SINK


def pr(pg, z0, z1, c=0.0, seg=2):
    """Extruded plate with a rolled top edge."""
    o = prism(pg, 'z', z0, z1)
    return roll_top(o, z1, c, seg) if c else o


def lump(prof, seg=40):
    return revolve(prof, seg)


def rounded(w, d, z0, z1, r=0.6, corner=1.0, cx=0, cy=0):
    o = prism(rrect(cx, cy, w, d, corner), 'z', z0, z1)
    return bevel(o, r, 3, 50)


def dome(r, h, z0=B, base=0.0, seg=40, n=9):
    return revolve([(0, z0), (r, z0), (r, base)] + [(r * math.cos(a), base + h * math.sin(a)) for a in np.linspace(0, math.pi / 2, n)[1:-1]] + [(0, base + h)], seg)


def lamp(r, h, cx=0, cy=0, seg=40):
    """Round lamp: bezel, recessed lens and a projector eye."""
    o = revolve([(0, B), (r, B), (r, h * 0.55), (r - 0.18, h * 0.9), (r - 0.4, h), (r - 0.6, h * 0.92), (r - 0.75, h * 0.55), (r * 0.55, h * 0.78), (r * 0.42, h * 0.8), (r * 0.36, h * 0.62), (r * 0.18, h * 0.95), (0, h)], seg)
    return move(o, x=cx, y=cy)


def ribs(pg, n, axis, w, z0, z1):
    a0, b0, a1, b1 = pg.bounds
    out = []
    for i in range(n):
        t = (i + 0.5) / n
        q = sbox(a0 + (a1 - a0) * t - w / 2, b0, a0 + (a1 - a0) * t + w / 2, b1) if axis == 'x' else sbox(a0, b0 + (b1 - b0) * t - w / 2, a1, b0 + (b1 - b0) * t + w / 2)
        out.append(prism(q.intersection(pg), 'z', z0, z1))
    return out


def framed(pg, h, frame=0.5, floor=0.45):
    """A plate with a raised rim round a sunk field."""
    o = pr(pg, B, h, 0.18, 1)
    return cut(o, prism(pg.buffer(-frame, join_style=1), 'z', h * floor, h + 1))


def cap(pg, h, c=0.3):
    return pr(pg, B, h, c)


def sq_lamp(w, d, h, eyes, r=0.8):
    pg = rrect(0, 0, w, d, r)
    o = framed(pg, h, 0.42, 0.55)
    for x in eyes:
        o = fuse(o, move(revolve([(0, 0), (d * 0.27, 0), (d * 0.27, h * 0.8), (d * 0.2, h * 0.9), (d * 0.14, h * 0.68), (0, h * 0.9)], 24), x=x))
    return o


def p_lightbar():
    o = rounded(10, 2.2, B, 0.9, 0.2, 0.5)
    for x in (-3.6, -1.2, 1.2, 3.6):
        o = fuse(o, move(revolve([(0, 0), (1.0, 0), (1.05, 1.5), (0.95, 1.7), (0.8, 1.7), (0.7, 1.35), (0, 1.5)], 28), x=x))
    return o


def p_beacon():
    base = revolve([(0, B), (3.0, B), (3.0, 0.5), (2.7, 0.8), (0, 0.8)], 40)
    d = revolve([(0, 0.4), (2.4, 0.4), (2.4, 1.7)] + [(2.4 * math.cos(a), 1.7 + 2.0 * math.sin(a)) for a in np.linspace(0, math.pi / 2, 9)[1:-1]] + [(0, 3.7)], 40)
    return fuse(base, d, spin_n(prism(sbox(2.2, -0.18, 2.62, 0.18), 'z', 0.4, 1.9), 12))


def spin_n(o, n, a0=0.0):
    out = [move(dup(o), rz=a0 + 360 * k / n) for k in range(n)]
    drop(o)
    return fuse(*out)


def p_reflector():
    d = Polygon([(0, 3.4), (2.3, 0), (0, -3.4), (-2.3, 0)])
    o = pr(d.buffer(0.35), B, 0.7, 0.12, 1)
    return fuse(o, loft([[(x * k, y * k, z) for x, y in list(d.exterior.coords)[:-1]] for z, k in ((0.3, 0.95), (0.8, 0.95), (1.6, 0.35))]))


def p_stepped():
    return revolve([(0, B), (3.2, B), (3.2, 0.7), (2.95, 0.95), (2.35, 0.95), (2.25, 1.25), (2.25, 1.6), (2.05, 1.8), (1.5, 1.8), (1.35, 2.1), (0.9, 2.45), (0, 2.6)], 44)


def mirror(w, h, d, p, squash=1.0):
    """Door mirror: a hollow-backed housing on a sculpted foot. It grows outwards (z), the glass looks to -x."""
    shell = []
    n = 28
    for t, k in ((0, .90), (0.10, 1.0), (0.45, .97), (0.72, .80), (0.92, .5), (1.0, .22)):
        ring = []
        for i in range(n):
            a = TAU * i / n
            ca, sa = math.copysign(abs(math.cos(a)) ** p, math.cos(a)), math.copysign(abs(math.sin(a)) ** p, math.sin(a))
            ring.append((-d / 2 + d * t, 0.4 + h / 2 * k * sa, 1.0 + w / 2 + w / 2 * k * ca))
        shell.append(ring)
    o = loft(shell)
    pg = Polygon([(0.4 + h / 2 * 0.76 * math.copysign(abs(math.sin(TAU * i / n)) ** p, math.sin(TAU * i / n)), 1.0 + w / 2 + w / 2 * 0.82 * math.copysign(abs(math.cos(TAU * i / n)) ** p, math.cos(TAU * i / n))) for i in range(n)])
    o = cut(o, prism(pg, 'x', -d, -d / 2 + 0.45))
    foot = loft([[(0.1 + a * math.cos(TAU * i / 20), -1.0 + b * math.sin(TAU * i / 20) + q, z) for i in range(20)] for z, a, b, q in ((B, 1.5, 1.2, 0), (0, 1.4, 1.1, 0), (0.7, .95, .75, .35), (1.9, .9, .7, .9), (2.8, .6, .5, 1.2))])
    return fuse(o, foot)


def handle():
    bar = loft([[(x, -0.25 + 0.55 * q[0], z + 0.32 * q[1] + 0.3) for q in [(math.cos(TAU * i / 14), math.sin(TAU * i / 14)) for i in range(14)]] for x, z in ((-3.9, -0.7), (-3.2, 0.1), (-2.4, 0.5), (0, 0.62), (2.4, 0.5), (3.2, 0.1), (3.9, -0.7))])
    cup = pr(rrect(-0.2, -0.1, 5.4, 2.6, 1.2).difference(rrect(-0.2, -0.1, 4.6, 1.8, 0.85)), B, 0.32)
    return fuse(bar, cup, prism(sbox(-3.6, -0.5, -2.9, 0.0), 'z', B, 0.3), prism(sbox(2.9, -0.5, 3.6, 0.0), 'z', B, 0.3))


def pull():
    o = tube(arcpath([(0, -3.6, B), (0, -3.6, 1.35), (0, 3.6, 1.35), (0, 3.6, B)], 1.3), 0.55, 16)
    return fuse(o, *[move(revolve([(0, B), (1.0, B), (1.0, 0.25), (0.8, 0.45), (0, 0.45)], 24), y=y) for y in (-3.6, 3.6)])


def gills():
    """Three raked louvres, each a wedge that opens to the rear."""
    out = []
    for x in (-2.7, 0, 2.7):
        g = [(-1.0, B), (1.1, B), (1.1, 0.12), (-0.55, 1.15), (-1.0, 1.15)]
        out.append(loft([[(x + a + y * 0.28, y, b * (1.0 if b < 0 or abs(y) < 2.9 else 0.45)) for a, b in g] for y in (-3.3, -2.8, 2.8, 3.3)]))
    return fuse(*out, pr(soft(Polygon([(-5.0, -3.5), (3.6, -3.5), (5.4, 3.5), (-3.2, 3.5)]), 0.5), B, 0.3, 0.1, 1))


def foil(chord, t, camber, n=22):
    return [(-chord / 2 + chord * (0.5 + 0.5 * math.cos(TAU * i / n)), t * math.sin(TAU * i / n) * (0.55 + 0.45 * (0.5 + 0.5 * math.cos(TAU * i / n))) + camber * (0.5 - 0.5 * math.cos(TAU * i / n)) ** 1.7) for i in range(n)]


def wing(span, chord, h, plates=True, struts=0.62):
    """Aerofoil across x; y is forward, z up."""
    f = [(y, z + h) for y, z in foil(chord, 0.42, 1.0)]
    parts = [prism(Polygon(f).buffer(0.06), 'x', -span, span)]
    for s in (-1, 1):
        parts.append(prism(soft(Polygon([(-0.9, B), (1.5, B), (0.9, h + 0.2), (-0.9, h + 0.3)]), 0.15), 'x', s * span * struts - 0.38, s * span * struts + 0.38))
        parts.append(pr(rrect(s * span * struts, 0.3, 1.6, 3.4, 0.5), B, 0.35, 0.12, 1))
        if plates:
            parts.append(prism(soft(Polygon([(-chord / 2 - 0.5, h - 0.9), (chord / 2 + 0.2, h - 0.7), (chord / 2 + 0.4, h + 0.8), (-chord / 2 - 0.5, h + 1.9)]), 0.3), 'x', s * span - 0.3, s * span + 0.35))
    return fuse(*parts)


def lip(span, d, h, power=1.7):
    rings = []
    for x in np.linspace(-span, span, 33):
        e = abs(x) / span
        k = 1 - max(0, (e - 0.84) / 0.16) ** 2 * 0.75
        y0 = -d + 1.1 * e ** 2.5
        rings.append([(x, d, B), (x, d, 0.04)] + [(x, d + (y0 - d) * t, 0.04 + h * k * t ** power) for t in np.linspace(0, 1, 9)[1:]] + [(x, y0 + 0.35, max(h * k - 0.6, 0.02)), (x, y0 + 0.9, B)])
    return loft(rings)


def fin():
    rings = []
    for z, a, b, y in ((B, 1.35, 3.6, 0), (0, 1.35, 3.6, 0), (0.5, .95, 3.3, -.15), (1.4, .62, 2.6, -.7), (2.6, .45, 1.8, -1.5), (3.5, .32, 1.15, -2.15), (3.9, .2, .7, -2.5)):
        rings.append([(a * math.cos(TAU * i / 28), y + b * math.sin(TAU * i / 28) * (1.12 if math.sin(TAU * i / 28) > 0 else 1), z) for i in range(28)])
    return loft(rings)


def splitter():
    g = Polygon([(-5.8, -0.6), (-5.2, 0.9), (-3, 1.5), (3, 1.5), (5.2, 0.9), (5.8, -0.6), (5.2, -1.1), (-5.2, -1.1)])
    o = pr(soft(g, 0.3), B, 0.8, 0.2)
    return fuse(o, *[prism(rrect(x, -0.1, 0.45, 1.9, 0.15), 'z', 0, 1.5) for x in (-5.0, -2.6, 2.6, 5.0)])


def diffuser():
    o = pr(soft(Polygon([(-5, 2), (5, 2), (4.2, -2), (-4.2, -2)]), 0.4), B, 0.5, 0.12, 1)
    return fuse(o, *[prism(Polygon([(-1.9, 0.2), (1.8, 0.2), (1.8, 0.8), (-1.9, 2.0)]), 'x', x - 0.28, x + 0.28) for x in (-3.5, -2.1, -0.7, 0.7, 2.1, 3.5)])


def scoop():
    """Teardrop hood scoop with an open mouth at the front (y +)."""
    rings = []
    for t in np.linspace(0, 1, 13):
        y = -3.9 + 7.4 * t
        w = 1.0 + 2.6 * math.sin(min(1, t * 1.12) * math.pi / 2)
        h = 0.08 + 2.3 * (1 - math.cos(min(1, t * 1.05) * math.pi)) / 2
        rings.append([(w * 1.08, y, B)] + [(w * math.copysign(abs(math.cos(a)) ** 0.55, math.cos(a)), y, 0.02 + h * math.sin(a) ** 0.6) for a in np.linspace(0.02, math.pi - 0.02, 21)] + [(-w * 1.08, y, B)])
    o = loft(rings)
    return cut(o, prism(soft(Polygon([(-2.7, 0.45), (2.7, 0.45), (2.5, 1.85), (-2.5, 1.85)]), 0.35), 'y', 1.6, 5))


def scoop_wedge():
    o = loft([[(-w, y, B), (w, y, B), (w, y, 0.02), (w - 0.5, y, h), (-w + 0.5, y, h), (-w, y, 0.02)] for y, w, h in ((-3.8, 2.4, 0.08), (0, 3.0, 1.2), (2.9, 3.4, 2.3), (3.5, 3.4, 2.2))])
    o = cut(o, prism(soft(Polygon([(-2.6, 0.5), (2.6, 0.5), (2.4, 1.65), (-2.4, 1.65)]), 0.2), 'y', 2.2, 5))
    return fuse(o, *[prism(sbox(x - 0.2, 0.4, x + 0.2, 1.8), 'y', 1.6, 3.0) for x in (-0.9, 0.9)])


def vents():
    out = [pr(soft(Polygon([(-4.2, -2.6), (4.2, -2.6), (3.4, 2.6), (-3.4, 2.6)]), 0.5), B, 0.4, 0.12, 1)]
    for i, y in enumerate((-1.7, -0.6, 0.5, 1.6)):
        w = 3.3 - 0.16 * i
        out.append(prism(Polygon([(y - 0.45, 0.2), (y + 0.42, 0.2), (y - 0.25, 1.15), (y - 0.45, 1.15)]), 'x', -w, w))
    return fuse(*out)


def rack():
    parts = []
    for x in (-3.6, 3.6):
        parts.append(tube(arcpath([(x, -4.6, B), (x, -4.6, 1.5), (x, 4.6, 1.5), (x, 4.6, B)], 1.2), 0.42, 14))
        parts.append(prism(rrect(x, 0, 0.8, 1.0, 0.2), 'z', B, 1.5))
    for y in (-3.2, -1.6, 0, 1.6, 3.2):
        parts.append(tube([(-3.8, y, 1.62), (3.8, y, 1.62)], 0.34, 12))
    return fuse(*parts)


def cargo():
    o = rounded(6.2, 9.6, 0.5, 3.3, 0.8, 1.7)
    o = cut(o, *[prism(rrect(0, 0, 6.4, 9.8, 1.8).difference(rrect(0, 0, 5.85, 9.25, 1.55)), 'z', 1.6, 1.85)])
    feet = [cube(-2.4, 2.4, y - 0.5, y + 0.5, B, 0.9) for y in (-2.8, 2.8)]
    return fuse(o, *feet, pr(soft(Polygon([(-1.6, -3.6), (1.6, -3.6), (1.1, 3.4), (-1.1, 3.4)]), 0.5), 2.8, 3.6, 0.15, 1))


def antenna(h, r, ball=0.0):
    parts = [revolve([(0, B), (1.2, B), (1.2, 0.3), (0.8, 0.8), (0.5, 1.2), (0, 1.2)], 28), revolve([(0, 0), (r, 0), (r, h - r), (r * 0.6, h), (0, h)], 16)]
    for k in range(3):
        parts.append(move(revolve([(0, 0), (r + 0.16, 0), (r + 0.16, 0.25), (0, 0.25)], 16), z=1.5 + 0.55 * k))
    if ball:
        parts.append(revolve([(0, h - ball)] + [(ball * math.cos(a), h + ball * math.sin(a)) for a in np.linspace(-1.35, 1.35, 9)] + [(0, h + ball)], 24))
    return fuse(*parts)


def siren():
    base = rounded(10, 3.0, B, 0.8, 0.2, 0.8)
    pods = [move(bevel(prism(rrect(0, 0, 3.9, 2.5, 0.9), 'z', 0.4, 2.4), 0.6, 4, 50), x=x) for x in (-2.75, 2.75)]
    mid = rounded(1.5, 2.6, 0.3, 1.7, 0.25, 0.3)
    lens = [prism(rrect(x, 0, 0.3, 2.62, 0.05), 'z', 0.4, 1.9) for x in (-3.9, -2.75, -1.6, 1.6, 2.75, 3.9)]
    return fuse(base, mid, *pods, *lens)


def sunroof():
    return fuse(framed(rrect(0, 0, 7.0, 5.6, 0.9), 0.7, 0.45, 0.35), prism(sbox(-3.2, -0.2, 3.2, 0.2), 'z', 0, 0.6))


def bubble():
    return fuse(revolve([(0, B), (4.2, B), (4.2, 0.4), (3.9, 0.7), (0, 0.7)], 48), dome(3.6, 3.0, 0, 0.5, 48))


def pipe(r, h, cx=0, cy=0, lean=0.0, slash=False):
    """Open tailpipe standing out of the surface, with a rolled lip and a real bore."""
    o = revolve([(0, B), (r * 0.86, B), (r * 0.86, h * 0.45), (r, h * 0.55), (r, h - 0.15), (r - 0.15, h), (r - 0.32, h), (r - 0.42, h - 0.2), (r - 0.42, h * 0.35), (0, h * 0.35)], 32)
    if slash:
        o = cut(o, move(cube(-6, 6, -6, 6, 0, 6), z=h * 0.86, rx=-20))
    return move(o, x=cx, y=cy)


def exhaust():
    a = tube(arcpath([(0, 1.2, B), (0, 1.2, 1.2), (0, -0.6, 2.4), (0, -0.6, 4.2)], 1.4), 0.95, 24)
    a = fuse(a, move(revolve([(0, 0), (1.25, 0), (1.25, 1.5), (1.05, 1.7), (0, 1.7)], 28), y=-0.6, z=2.7), move(revolve([(0, B), (1.7, B), (1.7, 0.35), (0, 0.35)], 28), y=1.2))
    return cut(a, move(cyl(0.8, 0, 3, 24), y=-0.6, z=3.2))


def stack():
    pts = [(0, 0, B), (0, 0, 6.6), (0, -1.3, 8.6)]
    o = fuse(tube(arcpath(pts, 1.2), 0.85, 22), revolve([(0, B), (1.7, B), (1.7, 0.4), (1.2, 0.8), (0, 0.8)], 32),
             revolve([(0, 1.6), (1.15, 1.6), (1.3, 1.9), (1.3, 5.2), (1.15, 5.5), (0, 5.5)], 28))
    return cut(o, move(cyl(0.55, -2.2, 3, 18), x=0, y=-1.3, z=8.6, rx=34))


def sidepipe():
    parts = [tube(arcpath([(-4.6, 0.8, B), (-4.6, 0.8, 0.8), (-3.4, 0, 0.9), (4.6, 0, 0.9)], 0.9), 0.75, 20)]
    parts.append(prism(rrect(0.2, 0, 5.4, 2.1, 0.7), 'z', B, 0.9))
    parts += [prism(rrect(-1.9 + i * 1.0, 0, 0.42, 1.9, 0.18), 'z', 0.5, 1.85) for i in range(5)]
    return cut(fuse(*parts), move(cyl(0.48, 0, 3, 18, 'x'), x=3.6, z=0.9))


def star(n, r0, r1, a0=90):
    return Polygon([((r0 if i % 2 == 0 else r1) * math.cos(math.radians(a0 + 180 * i / n)), (r0 if i % 2 == 0 else r1) * math.sin(math.radians(a0 + 180 * i / n))) for i in range(2 * n)])


def faceted(pg, h, k=0.0):
    """A badge raised to a ridge in the middle like a cut gem."""
    c = list(pg.exterior.coords)[:-1]
    m = [(0.0, 0.0)] * len(c)
    vs = [(x, y, B) for x, y in c] + [(x, y, h * 0.35) for x, y in c] + [(0, 0, h), (0, 0, B)]
    n = len(c)
    fs = []
    for i in range(n):
        j = (i + 1) % n
        fs += [(i, j, n + j, n + i), (n + i, n + j, 2 * n), (j, i, 2 * n + 1)]
    return mk(vs, fs)


HEART = Polygon([(16 * math.sin(t) ** 3 * 0.215, (13 * math.cos(t) - 5 * math.cos(2 * t) - 2 * math.cos(3 * t) - math.cos(4 * t)) * 0.215 + 0.4) for t in np.linspace(0, TAU, 61)[:-1]]).buffer(0)


def pillow(pg, h, n=8, base=0.3):
    """A puffy badge: the outline shrinks towards its centre along a quarter ellipse."""
    c = list(pg.exterior.coords)[:-1]
    x0, y0 = pg.centroid.x, pg.centroid.y
    rings = [[(x, y, B) for x, y in c]]
    for a in np.linspace(0, math.pi / 2 * 0.94, n):
        k = math.cos(a) ** 0.8
        rings.append([(x0 + (x - x0) * k, y0 + (y - y0) * k, h * (base + (1 - base) * math.sin(a))) for x, y in c])
    return loft(rings)


def smooth(pts, n=2):
    """Chaikin corner cutting for hand-drawn outlines."""
    for _ in range(n):
        q = []
        for a, b in zip(pts, pts[1:] + pts[:1]):
            q += [(0.78 * a[0] + 0.22 * b[0], 0.78 * a[1] + 0.22 * b[1]), (0.22 * a[0] + 0.78 * b[0], 0.22 * a[1] + 0.78 * b[1])]
        pts = q
    return Polygon(pts).buffer(0)


def flame():
    g = smooth([(-4.8, 0.2), (-4.2, 1.9), (-2.2, 2.6), (0.4, 2.5), (5.2, 3.3), (2.4, 2.0), (0.6, 1.3), (1.0, 0.8), (3.2, 0.8), (6.2, 0.3), (3.0, -0.2), (0.4, -0.5), (0.6, -1.1), (2.4, -1.5), (4.6, -2.9), (1.0, -2.6), (-2.4, -2.5), (-4.3, -1.6)])
    return fuse(pr(g, B, 0.7, 0.12, 1), prism(g.buffer(-0.55), 'z', 0, 1.15))


def checker():
    parts = [pr(rrect(0, 0, 7.4, 5.4, 0.4), B, 0.45, 0.1, 1)]
    for i in range(6):
        for j in range(4):
            if (i + j) % 2 == 0:
                parts.append(prism(sbox(-3.3 + i * 1.1, -2.2 + j * 1.1, -2.24 + i * 1.1, -1.14 + j * 1.1), 'z', 0.2, 1.0))
    return fuse(*parts)


def text(s, size, z0, z1, x=0, y=0):
    cu = bpy.data.curves.new('t', 'FONT')
    cu.body, cu.size, cu.align_x, cu.align_y = s, size, 'CENTER', 'CENTER'
    cu.offset = 0.03 * size
    cu.resolution_u = 3
    o = bpy.data.objects.new('t', cu)
    bpy.context.collection.objects.link(o)
    bpy.context.view_layer.update()
    me = bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get()))
    bpy.data.objects.remove(o)
    me.calc_loop_triangles()
    t = [Polygon([me.vertices[i].co[:2] for i in q.vertices]).buffer(1e-3) for q in me.loop_triangles]
    return move(prism(unary_union(t).simplify(0.01), 'z', z0, z1), x=x, y=y)


def plate():
    o = framed(rrect(0, 0, 8.6, 3.6, 0.5), 0.75, 0.32, 0.5)
    o = fuse(o, text('MAKER', 2.1, 0.2, 0.85))
    return fuse(o, *[move(cyl(0.22, 0, 0.8, 10), x=x, y=1.25) for x in (-3.6, 3.6)])


def shield():
    g = Polygon([(-3.2, 2.9), (0, 3.6), (3.2, 2.9), (3.1, -0.4), (2.0, -2.4), (0, -3.9), (-2.0, -2.4), (-3.1, -0.4)])
    o = framed(soft(g, 0.2), 1.0, 0.5, 0.5)
    return fuse(o, prism(star(5, 1.7, 0.72), 'z', 0.2, 1.05))


def flower():
    pet = pillow(unary_union([disc(2.1 * math.cos(math.radians(72 * i + 90)), 2.1 * math.sin(math.radians(72 * i + 90)), 1.45, 8) for i in range(5)] + [disc(0, 0, 1.6)]), 1.2)
    return fuse(pet, dome(1.15, 0.8, 0, 1.0, 28, 6))


def hexbolt():
    hexa = Polygon([(2.4 * math.cos(math.radians(60 * i)), 2.4 * math.sin(math.radians(60 * i))) for i in range(6)])
    o = both(prism(hexa, 'z', 0.2, 1.9), revolve([(0, 0), (2.5, 0), (2.5, 1.45), (2.0, 1.9), (0, 1.9)], 48))
    return fuse(revolve([(0, B), (3.0, B), (3.0, 0.35), (2.85, 0.5), (0, 0.5)], 48), o)


def guard():
    parts = [tube(arcpath([(x, -3.4, B), (x, -3.4, 1.8), (x, 2.4, 2.1), (x * 0.9, 3.4, B)], 1.0), 0.48, 16) for x in (-2.6, 2.6)]
    for y, w in ((-1.6, 4.4), (0.2, 4.4), (2.0, 4.0)):
        parts.append(tube([(-w, y, 1.95), (w, y, 1.95)] if y == 2.0 else [(-2.7, y, 1.95), (2.7, y, 1.95)], 0.42, 14))
    parts.append(tube(arcpath([(-4.4, -1.8, B), (-4.4, -1.8, 1.7), (-4.4, 2.0, 1.95), (-3.9, 2.0, 1.95)], 0.6), 0.42, 14))
    parts.append(tube(arcpath([(4.4, -1.8, B), (4.4, -1.8, 1.7), (4.4, 2.0, 1.95), (3.9, 2.0, 1.95)], 0.6), 0.42, 14))
    return fuse(*parts)


def jerry():
    o = rounded(5.0, 6.2, B, 2.3, 0.45, 0.7)
    x1 = prism(stroke([(-1.7, -2.4), (1.7, 1.5)], 0.6).union(stroke([(-1.7, 1.5), (1.7, -2.4)], 0.6)).buffer(0), 'z', 1.5, 2.65)
    rim_ = prism(rrect(0, -0.45, 4.3, 4.9, 0.6).difference(rrect(0, -0.45, 3.4, 4.0, 0.4)), 'z', 1.5, 2.65)
    hand = [prism(sbox(x - 0.3, 2.6, x + 0.3, 4.2), 'z', 0.4, 1.5) for x in (-1.6, -0.4, 0.8)] + [prism(rrect(-0.4, 4.1, 3.2, 0.8, 0.3), 'z', 0.3, 1.6)]
    spout = move(revolve([(0, -0.6), (0.62, -0.6), (0.62, 1.1), (0.85, 1.1), (0.85, 1.7), (0, 1.7)], 20, 'y'), x=1.9, y=2.6, z=0.95, rz=-18)
    return fuse(o, x1, rim_, *hand, spout)


def spare():
    R, w = 4.6, 2.4
    t = tire(2, R, w, 3.1, 60)
    t = fuse(t, cyl(3.4, -w, -1.1, 60))
    r = move(rim(1, 3.1), z=-1.3)
    o = move(fuse(t, r), z=w)
    return fuse(o, cyl(3.9, B, 0.4, 60))


def horns():
    out = []
    for s in (-1, 1):
        P = [(s * 1.6, 0, B), (s * 1.9, 0, 0.9), (s * 3.2, 0, 1.6), (s * 4.5, 0.1, 2.5), (s * 5.1, 0.3, 4.0), (s * 4.9, 0.6, 5.4)]
        path = arcpath(P, 0.9, 4)
        out.append(tube(path, list(np.linspace(1.05, 0.28, len(path))), 18))
    return fuse(*out, rounded(4.2, 1.9, B, 0.9, 0.3, 0.8))


def ears():
    out = []
    for s in (-1, 1):
        o = loft([[(s * 2.5 + a * k * math.cos(TAU * i / 24) + s * dx, b * k * math.sin(TAU * i / 24) - 0.1 * z, z) for i in range(24)] for z, k, dx, a, b in ((B, 1, 0, 1.6, .85), (0, 1, 0, 1.6, .85), (1.3, .8, .1, 1.6, .85), (2.6, .5, .25, 1.6, .8), (3.7, .18, .4, 1.6, .9))])
        o = cut(o, loft([[(s * 2.5 + a * k * math.cos(TAU * i / 20) + s * dx, 0.75 + b * k * math.sin(TAU * i / 20) - 0.1 * z, z) for i in range(20)] for z, k, dx, a, b in ((0.35, 1, .03, 1.0, .5), (1.4, .75, .1, 1.0, .5), (2.7, .2, .27, 1.0, .5))]))
        out.append(o)
    return join(*out)


def cone():
    base = rounded(4.8, 4.8, B, 0.7, 0.2, 0.6)
    c = revolve([(0, 0.4), (1.75, 0.4), (1.45, 1.6), (1.6, 1.62), (1.33, 2.7), (1.18, 2.72), (1.0, 3.5), (1.14, 3.52), (0.88, 4.5), (0.74, 4.52), (0.5, 5.5), (0.32, 5.7), (0, 5.7)], 36)
    return fuse(base, c)


def flag():
    pole = revolve([(0, B), (1.0, B), (1.0, 0.35), (0.5, 0.8), (0.42, 9.6), (0, 9.6)], 18)
    pts = []
    rings = []
    for t in np.linspace(0, 1, 15):
        x = 0.1 + 5.0 * t
        y = 0.42 * math.sin(t * 5.2)
        hh = 1.75 * (1 - t) + 0.12
        zc = 7.4 - 0.3 * t
        w = 0.36
        rings.append([(x, y - w, zc - hh), (x, y + w, zc - hh), (x, y + w, zc + hh), (x, y - w, zc + hh)])
    return fuse(pole, loft(rings), revolve([(0, 9.0), (0.5, 9.2), (0.72, 9.7), (0.5, 10.2), (0, 10.4)], 18))


def eyes():
    out = []
    for s in (-1, 1):
        o = move(dome(2.2, 1.5, B, 0.5, 40), x=s * 2.35)
        out.append(fuse(o, move(dome(1.0, 0.75, 0, 1.45, 28, 6), x=s * 2.35 + 0.45, y=-0.35)))
    return join(*out)


def stripe(w, n=1, gap=0):
    ys = [0] if n == 1 else [-gap / 2, gap / 2]
    return join(*[pr(rrect(y, 0, w, 16, 0.3), B, 0.55, 0.16, 1) for y in ys])


def bolt():
    return cap(soft(Polygon([(0.9, 4.4), (-2.6, -0.5), (-0.5, -0.5), (-1.3, -4.4), (2.6, 0.9), (0.45, 0.9), (2.2, 4.4)]), 0.12), 1.1, 0.35)


def arrow():
    g = Polygon([(0, 4.4), (3.4, 0.6), (1.4, 0.6), (1.4, -4.2), (0, -3.2), (-1.4, -4.2), (-1.4, 0.6), (-3.4, 0.6)])
    return fuse(pr(soft(g, 0.2), B, 0.75, 0.14, 1), prism(soft(g.buffer(-0.62), 0.1), 'z', 0, 1.15))


def badge():
    o = revolve([(0, B), (3.2, B), (3.2, 0.7), (3.0, 1.0), (2.6, 1.0), (2.45, 0.6), (0, 0.6)], 48)
    return fuse(o, prism(soft(Polygon([(-1.7, -1.5), (-1.7, 1.5), (-1.0, 1.5), (0, 0.2), (1.0, 1.5), (1.7, 1.5), (1.7, -1.5), (1.0, -1.5), (1.0, 0.25), (0.25, -0.75), (-0.25, -0.75), (-1.0, 0.25), (-1.0, -1.5)]), 0.05), 'z', 0.3, 1.05))


# id, name, group, usual size in mm, model
CATALOG = [
    ('light', 'Round light', 'lights', 12, lambda: lamp(3.0, 1.6)),
    ('lamp_sq', 'Square lamp', 'lights', 12, lambda: sq_lamp(6.0, 6.0, 1.5, (0,))),
    ('lamp_pill', 'Slim lamp', 'lights', 14, lambda: sq_lamp(9.0, 3.2, 1.3, (-2.6, 0, 2.6), 1.55)),
    ('lightbar', 'Light bar', 'lights', 22, p_lightbar),
    ('beacon', 'Beacon dome', 'lights', 12, p_beacon),
    ('reflector', 'Reflector', 'lights', 12, p_reflector),
    ('fog', 'Fog lamp pair', 'lights', 14, lambda: join(lamp(2.0, 1.3, -2.8), lamp(2.0, 1.3, 2.8))),
    ('stepped', 'Stepped lamp', 'lights', 12, p_stepped),
    ('mirror', 'Mirror', 'mirrors', 12, lambda: mirror(5.4, 3.5, 3.0, 0.8)),
    ('mirror_sq', 'Square mirror', 'mirrors', 12, lambda: mirror(4.2, 5.4, 2.4, 0.35)),
    ('mirror_race', 'Race mirror', 'mirrors', 12, lambda: mirror(5.6, 2.5, 3.6, 1.0)),
    ('handle', 'Door handle', 'mirrors', 10, handle),
    ('handle_pull', 'Pull bar', 'mirrors', 12, pull),
    ('knob', 'Door knob', 'mirrors', 10, lambda: revolve([(0, B), (1.5, B), (1.5, 0.25), (0.8, 0.5), (0.7, 0.9), (1.2, 1.2), (1.6, 1.8), (1.55, 2.3), (1.1, 2.75), (0, 2.9)], 32)),
    ('gascap', 'Fuel cap', 'mirrors', 12, lambda: fuse(revolve([(0, B), (3.0, B), (3.0, 0.6), (2.75, 0.85), (2.3, 0.85), (2.2, 0.55), (0, 0.55)], 48), spin_n(move(cyl(0.2, 0, 1.05, 8), x=2.62), 8), rounded(3.2, 0.9, 0.2, 1.5, 0.2, 0.4))),
    ('sidemark', 'Side marker', 'mirrors', 12, lambda: fuse(framed(rrect(0, 0, 5.4, 2.4, 1.15), 0.9, 0.35, 0.5), *ribs(rrect(0, 0, 4.9, 1.9, 0.9), 5, 'x', 0.42, 0.2, 0.8))),
    ('gills', 'Fender gills', 'mirrors', 14, gills),
    ('spoiler', 'Spoiler', 'wings', 22, lambda: lip(5.6, 1.9, 1.9)),
    ('wing', 'GT wing', 'wings', 26, lambda: wing(5.6, 3.0, 2.9)),
    ('ducktail', 'Ducktail', 'wings', 22, lambda: lip(5.2, 1.6, 2.8, 2.6)),
    ('fin', 'Shark fin', 'wings', 14, fin),
    ('splitter', 'Splitter', 'wings', 20, splitter),
    ('stripe', 'Racing stripe', 'wings', 16, lambda: stripe(2.2)),
    ('stripes2', 'Twin stripes', 'wings', 16, lambda: stripe(1.3, 2, 2.4)),
    ('diffuser', 'Diffuser', 'wings', 18, diffuser),
    ('scoop', 'Hood scoop', 'roof', 16, scoop),
    ('scoop_wedge', 'Wedge scoop', 'roof', 16, scoop_wedge),
    ('vent', 'Hood vents', 'roof', 14, vents),
    ('rack', 'Roof rack', 'roof', 22, rack),
    ('cargo', 'Roof box', 'roof', 22, cargo),
    ('antenna', 'Antenna', 'roof', 12, lambda: antenna(7.0, 0.5)),
    ('whip', 'Whip antenna', 'roof', 12, lambda: antenna(11.0, 0.42, 0.95)),
    ('dome', 'Roof bubble', 'roof', 16, bubble),
    ('siren', 'Siren bar', 'roof', 20, siren),
    ('panel', 'Sunroof', 'roof', 18, sunroof),
    ('exhaust', 'Exhaust pipe', 'exhaust', 12, exhaust),
    ('tip_round', 'Round tip', 'exhaust', 12, lambda: pipe(1.9, 3.4)),
    ('tip_twin', 'Twin tips', 'exhaust', 12, lambda: fuse(pipe(1.4, 3.2, -1.55, slash=True), pipe(1.4, 3.2, 1.55, slash=True), pr(rrect(0, 0, 6.6, 3.4, 1.5), B, 0.45, 0.12, 1))),
    ('tip_quad', 'Quad tips', 'exhaust', 14, lambda: fuse(*[pipe(1.05, 2.9, x, y) for x in (-1.2, 1.2) for y in (-1.2, 1.2)], pr(rrect(0, 0, 5.4, 5.4, 1.2), B, 0.45, 0.12, 1))),
    ('stack', 'Smoke stack', 'exhaust', 14, stack),
    ('sidepipe', 'Side pipe', 'exhaust', 18, sidepipe),
    ('badge', 'Round badge', 'badges', 10, badge),
    ('star', 'Star', 'badges', 12, lambda: faceted(star(5, 4.4, 1.85), 1.5)),
    ('heart', 'Heart', 'badges', 12, lambda: pillow(HEART, 1.7)),
    ('bolt', 'Lightning', 'badges', 12, bolt),
    ('flame', 'Flame', 'badges', 16, flame),
    ('arrow', 'Arrow', 'badges', 12, arrow),
    ('plate', 'Number plate', 'badges', 16, plate),
    ('checker', 'Checker flag', 'badges', 14, checker),
    ('dots', 'Dot trio', 'badges', 12, lambda: join(*[move(dome(1.15, 0.8, B, 0.2, 28, 6), x=x) for x in (-3, 0, 3)])),
    ('cross', 'Plus sign', 'badges', 10, lambda: pillow(sbox(-1.15, -3.4, 1.15, 3.4).union(sbox(-3.4, -1.15, 3.4, 1.15)).buffer(0.25), 1.2)),
    ('shield', 'Shield', 'badges', 12, shield),
    ('flower', 'Flower', 'badges', 12, flower),
    ('hexbolt', 'Hex bolt', 'badges', 8, hexbolt),
    ('guard', 'Grille guard', 'fun', 18, guard),
    ('jerry', 'Fuel can', 'fun', 14, jerry),
    ('spare', 'Spare tire', 'fun', 18, spare),
    ('horns', 'Horns', 'fun', 18, horns),
    ('ears', 'Cat ears', 'fun', 18, ears),
    ('cone', 'Traffic cone', 'fun', 14, cone),
    ('flag', 'Pennant flag', 'fun', 14, flag),
    ('eyes', 'Googly eyes', 'fun', 18, eyes),
]

if __name__ == '__main__':   # contact sheet: python3 parts.py [first last]
    import sys
    a, b = (int(sys.argv[1]), int(sys.argv[2])) if len(sys.argv) > 2 else (0, len(CATALOG))
    reset()
    n = 8
    for k, (pid, name, cat, size, fn) in enumerate(CATALOG[a:b]):
        try:
            o = fn()
        except Exception as e:
            print('ERR', pid, repr(e))
            continue
        nt = len(tris(o)[1])
        if problems(o) or nt > 2600:
            print(pid, nt, 'BAD', problems(o))
        o.data.materials.clear()
        o.data.materials.append(material('p', '#f58a3a', .3, 0, 1))
        crease(o)
        move(o, x=(k % n) * 15, y=-(k // n) * 15)
        pl = cube((k % n) * 15 - 6.6, (k % n) * 15 + 6.6, -(k // n) * 15 - 6.6, -(k // n) * 15 + 6.6, -1, 0)
        pl.data.materials.append(material('pl', '#3a4250', .6))
    rows = (b - a + n - 1) // n
    studio(sun=1.6, world=.45)
    cx, cy = (n - 1) * 7.5, -(rows - 1) * 7.5
    shoot('/tmp/v/parts_%d.png' % a, (cx, cy - 190, 230), (cx, cy, 1), size=(1500, int(1500 * (rows * 15 + 18) / (n * 17 + 6))), samples=20, ortho=n * 17 + 6)
