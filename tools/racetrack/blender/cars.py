"""The toy race cars of the "Try it out!" game (only on screen; the printable cars are in the Vehicle Generator).

x = front, z = 0 is the ground. CARS[id] = (name, builder, wheels, facts); wheels = (x, y, radius, width) of the left ones.
"""
from geo import *
from track import ball, finish
from props import at, lathe, rb


def hull(secs, n=28, sub=0):
    """Loft of superellipse sections (x, half width, z low, z high, exponent)."""
    rings = []
    for x, w, z0, z1, e in secs:
        c, h = (z0 + z1) / 2, (z1 - z0) / 2
        r = []
        for i in range(n):
            a = TAU * (i + .5) / n
            cs, sn = math.cos(a), math.sin(a)
            r.append((x, w * math.copysign(abs(cs) ** (2 / e), cs), c + h * math.copysign(abs(sn) ** (2 / e), sn)))
        rings.append(r)
    return loft(rings)


def smooth(secs, k=4):
    """More sections in between (monotone curves), for round bodies."""
    S = sorted(secs)
    xs = np.array([q[0] for q in S], float)
    f = [PchipInterpolator(xs, np.array([q[i] for q in S], float)) for i in range(1, 5)]
    X = np.unique(np.concatenate([np.linspace(a, b, k + 1) for a, b in zip(xs[:-1], xs[1:])]))
    return [(x,) + tuple(float(g(x)) for g in f) for x in X]


def comet():
    P = {}
    body = hull(smooth([(-25, 4.4, 4.6, 11.4, 3), (-22, 6.0, 3.2, 14.2, 2.8), (-12, 6.6, 2.4, 15.4, 2.6), (-3, 6.4, 2.2, 13.4, 2.6), (8, 5.4, 2.2, 11.6, 2.6), (20, 3.8, 2.4, 8.8, 2.4), (27, 2.6, 2.6, 6.2, 2.2), (28.4, 1.2, 3.4, 5.2, 2)]))
    P['body'] = [cut(body, at(hull(smooth([(-6.5, 1.6, 9.8, 22, 2.4), (-4.6, 3.6, 8.6, 22, 2.6), (3.4, 3.4, 8.2, 22, 2.6), (6.4, 1.4, 8.6, 22, 2.4)]))))]
    for s in (1, -1):
        P['body'].append(at(hull(smooth([(-17, 1.8, 3, 7, 3), (-13, 3.0, 2.2, 9.4, 3), (0, 3.6, 2.2, 9.6, 3.4), (4.4, 3.4, 2.8, 9, 3.6)])), y=s * 8.2))
        P.setdefault('dark', []).append(at(rb(4.0, 5.2, -2.6, 2.6, 3.6, 8.2, .5), y=s * 8.2))
        P.setdefault('trim', []).append(bevel(at(rb(-29.5, -20, -.8, .8, 6, 21.5, .4), y=s * 10.8), .3))
        P['trim'].append(bevel(at(rb(22, 29.5, -.7, .7, 1.4, 6.4, .3), y=s * 12.2), .25))
    P['trim'].append(at(prism(Polygon([(-29, 18.6), (-20.6, 16.8), (-20.6, 18), (-29, 20.8)]), 'y', -11, 11)))
    P['dark'].append(at(rb(-26, -23, -1.2, 1.2, 9, 18.6, .5)))
    P['trim'].append(at(prism(Polygon([(23, 2.0), (29.4, 1.7), (29.4, 2.7), (23, 3.6)]), 'y', -12.4, 12.4)))
    P['trim'].append(hull(smooth([(8.5, .1, 9.6, 11.9, 2), (9, 1.8, 8, 11.8, 2.4), (20, 1.3, 5, 9.3, 2.4), (26, .9, 4, 6.9, 2.2), (26.6, .1, 4.6, 6.4, 2)])))
    P['dark'].append(at(hull(smooth([(-6.6, 1.9, 8, 10.2, 2.4), (6.4, 2, 8, 9.6, 2.4)]))))
    P['helmet'] = [at(ball(3.9, 24), x=-1.6, z=13.6)]
    P['glass'] = [at(both(ball(4.15, 24), rb(.6, 9, -9, 9, -1.4, 1.7, .1)), x=-1.6, z=13.6)]
    P['body'].append(at(hull(smooth([(-16, .5, 12, 16.6, 2.4), (-9, 1.9, 12, 19.6, 2.6), (-6.4, 1.7, 12, 19.2, 2.8)]))))
    for x, y in ((-17, 9.6), (18, 9.6)):
        for s in (1, -1):
            P['dark'].append(tube([(x + 2, s * 3, 6), (x, s * y, 5.8)], .8, 8))
    return finish(P)


def bolt():
    P = {}
    P['body'] = [hull(smooth([(-29, 10.4, 5, 12.4, 4), (-27.6, 11.8, 3, 14, 4), (-18, 12.6, 2.2, 14.4, 4), (-4, 12.2, 2, 13.2, 4), (10, 12.6, 2, 12.6, 4), (22, 12, 2.2, 10.8, 3.8), (27.6, 10.6, 2.6, 8.8, 3.6), (29.4, 8.6, 3.4, 7.4, 3)]), 36)]
    cab = smooth([(-21, 6.2, 11, 13.4, 3), (-14, 9, 11, 19, 3), (-6, 9.4, 11, 20.2, 3), (2, 9, 11, 18.4, 3), (10.5, 7, 11, 12.4, 3)])
    P['glass'] = [hull(cab, 32)]
    P['body'].append(both(at(hull(cab, 32), z=.45), rb(-13.4, .6, -20, 20, 17.0, 30, 1)))
    for s in (1, -1):
        for x, dx in ((-13.6, -2.4), (.4, 4.4)):
            P['body'].append(tube([(x + dx * 1.35, s * 8.9, 12.2), (x, s * 7.7, 18.6)], 1.0, 10))
        P.setdefault('trim', []).append(at(both(at(hull(smooth([(-29.4, 2.3, 4, 14.5, 4), (-27.8, 2.3, 2, 14.7, 4), (-18, 2.3, 2, 14.95, 4), (-4, 2.3, 2, 13.75, 4), (10, 2.3, 2, 13.1, 4), (22, 2.3, 2, 11.3, 4), (28, 2.2, 2, 9.2, 4), (29.7, 1.8, 3, 7.6, 4)]))), rb(-40, 40, -4, 4, 6, 30, .1)), y=s * 3.2))
        P['trim'].append(both(at(hull(smooth([(-17, 1.6, 11, 17.6, 3), (-14, 1.8, 11, 19.8, 3), (-6, 1.8, 11, 21.0, 3), (2, 1.8, 11, 19.2, 3), (4, 1.6, 11, 16.4, 3)])), y=s * 3.2), rb(-13.0, .2, -20, 20, 17.4, 30, 1)))
        P.setdefault('lamp', []).append(at(ball(1.9, 18), x=26.6, y=s * 7.6, z=7.6, s=(.9, 1.2, .8)))
        P.setdefault('red', []).append(bevel(at(rb(-29.8, -28, -2.4, 2.4, 8.2, 11, .6), y=s * 7.4), .4))
        P.setdefault('dark', []).append(at(cyl(1.2, -2, 2, 14, 'x'), x=-29.2, y=s * 4.4, z=3.6))
        P['dark'].append(rb(-27, -24.6, s * 7 - .8, s * 7 + .8, 12, 19.6, .5))
        for x in (-18, 18):
            P['body'][0] = cut(P['body'][0], at(cyl(6.7, 0, 9, 32, 'y'), x=x, y=s * 8.2, z=5.8, s=(1, s, 1)))
            P['dark'].append(at(cyl(6.4, 0, .8, 32, 'y'), x=x, y=s * 8.0, z=5.8, s=(1, s, 1)))
    P['body'].append(bevel(at(prism(Polygon([(-30.4, 19.6), (-22.4, 18.4), (-22.4, 19.6), (-30.4, 22)]), 'y', -12.2, 12.2)), .4))
    P['dark'].append(at(hull(smooth([(27.4, 6.4, 3.2, 5.6, 4), (30, 5.6, 3.4, 5.4, 4)]))))
    return finish(P)


def dune():
    P = {}
    P['body'] = [hull(smooth([(-19, 6, 7.4, 13, 4), (-15, 8, 5.4, 14, 4), (-4, 8.4, 4.6, 13.4, 4), (8, 7.6, 4.6, 13, 3.8), (18, 6.4, 5.4, 11.6, 3.4), (24, 4.6, 6.8, 10, 3)]), 32)]
    P['dark'] = [at(hull(smooth([(-10.5, 5.6, 10, 15, 4), (6, 5.4, 10, 14.4, 4)])))]
    P['helmet'] = [at(ball(4.2, 24), x=-4.4, z=17.6)]
    P['glass'] = [at(both(ball(4.45, 24), rb(.6, 9, -9, 9, -1.4, 1.8, .1)), x=-4.4, z=17.6)]
    P['trim'] = []
    for s in (1, -1):
        P['trim'].append(tube(arcpath([(11, s * 6.6, 11.6), (3, s * 6.0, 24), (-9.4, s * 6.0, 24), (-16, s * 6.8, 12.4)], 3, 5), 1.05, 10))
        P['dark'].append(tube([(-17, s * 6.4, 7), (-18, s * 11, 7.6)], 1.2, 10))
        P['dark'].append(tube([(16, s * 5.4, 7), (17, s * 11, 7)], 1.2, 10))
        P.setdefault('lamp', []).append(at(ball(2.0, 18), x=22.6, y=s * 3.3, z=10.8))
        P['trim'].append(at(hull(smooth([(-24, 2.4, 14.6, 15.8, 3), (-18, 2.9, 15.6, 17, 3), (-12, 2.4, 14.6, 15.8, 3)])), y=s * 10.4))
        P['trim'].append(at(hull(smooth([(11, 2.0, 12.6, 13.8, 3), (17, 2.4, 13.6, 14.9, 3), (23, 2.0, 12.4, 13.6, 3)])), y=s * 10.4))
    for x in (3, -9.4):
        P['trim'].append(tube([(x, -6, 24), (x, 6, 24)], 1.05, 10))
    P['lamp'] += [at(ball(1.7, 16), x=4.2, y=y, z=25.4) for y in (-3.6, 0, 3.6)]
    P['dark'].append(bevel(rb(-23, -17, -4.6, 4.6, 7, 13.4, .8), .5))
    P['trim'].append(at(hull(smooth([(23.4, 7.6, 5.4, 7.6, 4), (25.6, 7, 5.4, 7.6, 4)]))))
    P['body'].append(tube([(-15.5, 0, 12), (-16.5, 0, 31)], .55, 8))
    P['body'].append(prism(Polygon([(-16.4, 26), (-16.6, 31.4), (-25, 28.7)]), 'y', -.45, .45))
    return finish(P)


def wheel(kind):
    """One wheel of radius 1 and width 1 (y across, outside = +y)."""
    P = {}
    q = .16
    tire = revolve([(.56, -.5), (1 - q, -.5), (1, -.5 + q * 1.4), (1, .5 - q * 1.4), (1 - q, .5), (.56, .5)], 32)
    if kind == 'dune':
        nub = [at(rb(.96, 1.1, -.13, .13, -.42, -.03, .03), rz=360 / 14 * i) for i in range(14)] + [at(rb(.96, 1.1, -.13, .13, .03, .42, .03), rz=360 / 14 * (i + .5)) for i in range(14)]
        tire = join(tire, *nub)
    P['tire'] = [move(tire, rx=-90)]
    n = {'comet': 5, 'bolt': 6, 'dune': 4}[kind]
    rim = [revolve([(.5, -.44), (.6, -.44), (.6, .47), (.53, .47), (.5, .36)], 28), cyl(.2, -.3, .44, 16, c=.05), cyl(.52, -.4, .0, 24)]
    for i in range(n):
        rim.append(at(rb(.1, .54, -.085, .085, .0, .36, .03), rz=360 / n * i))
    P['rim'] = [move(join(*rim), rx=-90)]
    return finish(P)


CARS = {
    'comet': ('Comet', comet, [(-17, 10.6, 6.6, 6.4), (18, 10.6, 5.8, 5.4)]),
    'bolt': ('Bolt', bolt, [(-18, 10.9, 5.9, 4.2), (18, 10.9, 5.7, 4.0)]),
    'dune': ('Dune', dune, [(-18, 11.6, 7.8, 5.6), (17.4, 11.4, 7.0, 5.0)]),
}


def whole(kind):
    """Car on its wheels, for pictures."""
    P = CARS[kind][1]()
    for x, y, r, w in CARS[kind][2]:
        for s in (1, -1):
            for k, o in wheel(kind).items():
                o = at(o, s=(r, w * s, r), x=x, y=y * s, z=r)
                P[k] = join(P[k], o) if k in P else o
    return P
