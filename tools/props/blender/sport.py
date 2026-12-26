"""Sports things. All are flat behind and print on their backs."""
from propkit import *
from quest import flatback
from tech import HALF, DISC, pill, arc
from house import tf, curve
from snack import face_on


def radius(prof, y):  # of a turned shape at height y
    for (a, u), (b, v) in zip(prof, prof[1:]):
        if u <= y <= v and v > u: return a + (b - a) * (y - u) / (v - u)
    return prof[-1][0]


@prop
def ball_():
    R, C = 16, 9.4; b = flatback(ball(0, 0, C, R, seg=72)); part('ball', '#fff6ea', b, keep=2400); O = Over(MADE['ball'], axis='z'); big = lambda r: ball(0, 0, C, r, seg=72); on = lambda p, r=16.5: bool_(prism(p, C - 1, 40, 0), big(r), 'INTERSECT')
    pen = lambda r, x, y, a: [(x + r * math.cos(math.radians(a + 72 * i)), y + r * math.sin(math.radians(a + 72 * i))) for i in range(5)]
    part('soccer', '#2f3340', [on(place([(-4.2, 11.8), (4.2, 11.8), (7, 20), (-7, 20)], 0, 0, 72 * i)) for i in range(5)]); part('soccermid', '#2f3340', on(pen(5.4, 0, 0, 90))); part('seams@soccer', '#c9d0dc', [O.line([(5.4 * math.cos(a), 5.4 * math.sin(a)), (11.8 * math.cos(a), 11.8 * math.sin(a))], .4) for a in [math.radians(90 + 72 * i) for i in range(5)]])
    ln = lambda f, w=.6: O.line([f(t) for t in [i / 30 for i in range(31)]], w); part('seams@basket', '#2f3340', [ln(lambda t: (0, -15 + 30 * t)), ln(lambda t: (-15 + 30 * t, 0))] + [ln(lambda t, s=s: (s * (13.4 - 7 * math.sin(math.pi * t)), -8 + 16 * t)) for s in (-1, 1)]); part('seams@tennis', '#ffffff', [ln(lambda t, s=s: (s * (12.6 - 8.4 * math.sin(math.pi * t)), -9 + 18 * t), .8) for s in (-1, 1)]); part('seams@baseball', '#e8364f', [ln(lambda t, s=s: (s * (11.6 - 5.6 * math.sin(math.pi * t)), -10.4 + 20.8 * t), .45) for s in (-1, 1)], [O.line([(s * (11.6 - 5.6 * math.sin(math.pi * t)) - 1.4, -10.4 + 20.8 * t + .9 * s), (s * (11.6 - 5.6 * math.sin(math.pi * t)) + 1.4, -10.4 + 20.8 * t - .9 * s)], .4) for s in (-1, 1) for t in [(i + .5) / 9 for i in range(9)]])
    def gore(i, n=6, x0=-3, y0=4): a, c = TAU * i / n, TAU * (i + 1) / n; m = 8; return [(x0, y0)] + [(26 * math.cos(a + (c - a) * j / m), 26 * math.sin(a + (c - a) * j / m)) for j in range(m + 1)]
    for i, c in enumerate(('#e8364f', '#ffd84d', '#4fb0f2')): part('beach%d' % i, c, on(gore(2 * i), 16.45))
    part('beachmid', '#ffffff', on([(-3 + 2.6 * math.cos(TAU * i / 24), 4 + 2.6 * math.sin(TAU * i / 24)) for i in range(24)], 16.9)); part('seams@volley', '#4f86d9', [q for k in range(3) for q in [O.line([(r * math.cos(a), r * math.sin(a)) for r, a in [(15 * t, math.radians(90 + 120 * k) + 1.0 * t) for t in [i / 16 for i in range(17)]]], .5)] + [O.line([(r * math.cos(a), r * math.sin(a)) for r, a in [(5.4 + 9.6 * t, math.radians(90 + 120 * k + d) + 1.0 * t * (1 - d / 150)) for t in [i / 14 for i in range(15)]]], .45) for d in (38, 74)]])
    fl = lambda k, z: pill(smooth([(x * k, y * k + (1 - k) * 4) for x, y in ((0, -18.6), (13, -13), (18.6, 0), (17, 10), (20, 20), (12, 15.6), (9, 27), (3, 18.6), (-2, 33), (-7, 19), (-13, 25), (-13, 14), (-20, 18), (-17.4, 8), (-18.6, 0), (-13, -13))], 5), z, .8); part('fire', '#ff7a2e', fl(1.06, 3.6)); part('fire2', '#ffd84d', fl(.95, 4.8)); part('stars', '#ffd84d', [prism(place(star(5, r, r * .5), x, y, a), 0, 4, .5) for x, y, r, a in ((-19, 14, 4, 10), (19.4, 12, 4.6, -12), (0, 21.6, 5, 0))]); part('wings', '#ffffff', both(pill(smooth([(12, -4), (18, -4), (22, 0), (26, 2), (26, 6), (30, 9), (28, 13), (20, 12), (12, 6)], 5), 5, .9)))
    part('eyes', '#2f3340', both(ball(4.8, 1.6, 24.1, 1.6, 1, 1.25, .5, 18)), rod([(-1.9, -2, 25.1, .5), (0, -3.1, 24.9, .5), (1.9, -2, 25.1, .5)], 8, 5)); part('blush', '#ff9aa8', both(ball(8.2, -1.8, 22.6, 1.7, 1.1, .8, .6, 16)))


@prop
def skateboard():
    # grip side down on the bed, wheels up. 60 long round 0, 0
    deck = dict(street=rect(17, 60, 0, 0, 8.2), cruiser=smooth([(0, 31), (6, 27), (9, 17), (9.4, 0), (8.4, -16), (6.4, -27), (0, -28.4), (-6.4, -27), (-8.4, -16), (-9.4, 0), (-9, 17), (-6, 27)], 5), fish=smooth([(0, 31), (7, 25), (10, 10), (8.6, -10), (6, -20), (9.4, -29), (0, -24.6), (-9.4, -29), (-6, -20), (-8.6, -10), (-10, 10), (-7, 25)], 5))
    for k, p in deck.items(): part('grip@' + k, '#2f3340', prism(p, 0, 1.2, .3)); part('deck@' + k, '#ff7a4f', prism([(x * .985, y * .992) for x, y in p], .9, 4.2, .6))
    part('trucks', '#c3cbd6', [prism(rect(7, 9, 0, y, .8), 3.8, 5.6, .4) for y in (-17, 17)], [prism(rect(20, 3.4, 0, y, .8), 3.8, 8.2, .6) for y in (-17, 17)]); part('wheels', '#fff1cf', [prism(rect(5.2, 6.6, s * 10, y, .7), 0, 9.6, .9) for s in (-1, 1) for y in (-17, 17)]); part('hubs', '#e8364f', [prism(rect(2.4, 3, s * 10, y, .6), 9, 10.3, .3) for s in (-1, 1) for y in (-17, 17)]); part('bolts', '#8d94a3', [prism(circle(.7, 12, sx * 2, y + sy * 3), 5, 6.2, .15) for y in (-17, 17) for sx in (-1, 1) for sy in (-1, 1)])
    cl = lambda o: bool_(o, prism([(x * .94, y * .97) for x, y in deck['street']], -5, 9, 0), 'INTERSECT'); part('stripes', '#fff6ea', [cl(prism(rect(w, 70, x, 0), 3.8, 4.9, 0)) for x, w in ((-3.6, 1.6), (3.6, 1.6))]); part('zigzag', '#ffd84d', [cl(prism([(-10, y), (-5, y + 4), (0, y), (5, y + 4), (10, y), (10, y + 2.4), (5, y + 6.4), (0, y + 2.4), (-5, y + 6.4), (-10, y + 2.4)], 3.8, 4.9, 0)) for y in (-10, -3, 4)]); part('flames', '#ffd84d', cl(prism(smooth([(-9, -32), (9, -32), (9, -6), (6.4, -11), (4.4, 0), (1.6, -8), (-1, 5), (-3.6, -8), (-6, -1), (-9, -10)], 5), 3.8, 4.9, 0)))


@prop
def bowling():
    P = [(0, 0), (4.2, 0), (5, 1), (7.4, 9), (7.8, 14), (6.4, 21), (3.6, 28), (3, 32), (3.9, 37), (4, 39.6), (3, 42.6), (0, 43.8)]; part('pin', '#ffffff', HALF(P, 2, 64, 5)); st = lambda y0, y1: HALF([(0, y0)] + [(radius(P, y) + .45, y) for y in (y0, (y0 + y1) / 2, y1)] + [(0, y1)], 2, 64); part('stripes', '#e8364f', st(27.4, 29), st(30.6, 32.2)); part('stripes2', '#e8364f', st(25.4, 27.6)); part('ball', '#4467d8', flatback(ball(0, 10, 6, 10, seg=56))); part('holes', '#1d2540', [prism(circle(1.35, 18, x, y), 13, 15.5, .2) for x, y in ((-1.8, 14.6), (2, 14.8), (.2, 10.6))]); part('swirl', '#7f9bf0', [Over(MADE['ball'], axis='z').line([(r * math.cos(a), 10 + r * math.sin(a)) for r, a in [(7.6, math.radians(200 + 9 * i)) for i in range(12)]], .6), Over(MADE['ball'], axis='z').line([(r * math.cos(a), 10 + r * math.sin(a)) for r, a in [(5, math.radians(210 + 9 * i)) for i in range(9)]], .5)]); part('eyes', '#2f3340', both(ball(2.5, 16, 8.6, 1.1, 1, 1.25, .7, 16)), rod([(-1.1, 13.6, 9.6, .4), (0, 12.9, 9.7, .4), (1.1, 13.6, 9.6, .4)], 8, 5)); part('blush', '#ff9aa8', both(ball(4.4, 13.7, 7.9, 1.1, 1.1, .8, .7, 14))); part('floor', '#d9a566', pill(rect(46, 3, 0, 1.5, .5), 8, .5)); part('crown', '#f0b93a', HALF([(0, 42), (3.6, 42), (3.8, 43), (3.8, 45), (0, 45)], 2, 32), [prism(round_([(x - 1.5, 44), (x + 1.5, 44), (x * 1.24, 48.6)], .3), 0, 4, .3) for x in (-2.6, 0, 2.6)])


@prop
def dumbbell():
    # lies along x; the page puts plates at any x. A plate stands on its edge: its axis is x
    ax = lambda prof, z, seg=64: tf(HALF(prof, z, seg), lambda x, y, z: (y, -x, z)); part('bar', '#c3cbd6', prism(rect(40, 3.6, 0, 0, .3), 0, 9, .7)); part('grip', '#2f3340', prism(rect(17, 5, 0, 0, .8), 0, 9.8, 1), [prism(rect(.9, 5.5, x, 0, .2), 0, 10.2, .4) for x in (-6, -3, 0, 3, 6)])
    part('plate@round', '#e8364f', ax([(0, -2.4), (11, -2.4), (12, -1.4), (12, 1.4), (11, 2.4), (0, 2.4)], 6.6)); part('plate@hex', '#e8364f', tf(prism([(12.6 * math.cos(TAU * i / 6), 12.6 * math.sin(TAU * i / 6) + 10.91) for i in range(6)], -2.6, 2.6, .8), lambda x, y, z: (z, x, y))); part('plate@star', '#e8364f', pill(rect(5, 25, 0, 0, 1.4), 17, 1.2)); part('cap', '#c3cbd6', prism(rect(3, 6.4, 0, 0, .8), 0, 10.4, .8)); part('ring', '#ffffff', ax([(0, -.8), (12.35, -.8), (12.35, .8), (0, .8)], 6.6))
    part('bell', '#4467d8', flatback(ball(0, 12, 7, 13, seg=64))); part('bellfoot', '#4467d8', pill(round_([(-8.4, -1), (8.4, -1), (9, 3), (-9, 3)], .4), 13, 1)); part('handle', '#2f3340', flatback(rod([(-7, 19, 2, 2.7), (-7.6, 27, 2, 2.6), (-5.4, 32.4, 2, 2.6), (0, 33.8, 2, 2.7), (5.4, 32.4, 2, 2.6), (7.6, 27, 2, 2.6), (7, 19, 2, 2.7)], 16, 6))); part('disc', '#ffffff', DISC([(0, 8), (7.4, 8), (7.4, 19.6), (6.8, 20.2), (0, 20.2)], 56)); face_on(20.2, 0, 1.1)


@prop
def medal():
    # the medal is round 0, 0, the ribbon goes up from it
    D = [(0, 0), (13.4, 0), (14.4, 1), (14.4, 4), (13.6, 5), (12.2, 5), (11.6, 4), (0, 4)]; part('disc@round', '#f0b93a', DISC(D, 96)); part('disc@star', '#f0b93a', pill(round_(star(10, 18, 13.4), .8), 5, .8), DISC([(0, 4), (12.6, 4), (12.6, 5.4), (11.8, 5.9), (11, 5.2), (0, 4.9)], 80)); part('disc@heart', '#f0b93a', pill([(x, y - .6) for x, y in heart(18, 80)], 5, .8)); part('disc@shield', '#f0b93a', pill(smooth([(0, -16), (9, -10), (13, 0), (13.4, 11), (7, 12), (0, 14), (-7, 12), (-13.4, 11), (-13, 0), (-9, -10)], 5), 5, .8)); part('field', '#ffd66b', DISC([(0, 3.6), (10.6, 3.6), (10.6, 5.4), (10, 5.8), (0, 5.8)], 80)); part('beads', '#ffe9a8', [prism(circle(.62, 12, 11.9 * math.cos(a), 11.9 * math.sin(a)), 4, 6, .2) for a in [TAU * i / 30 for i in range(30)]])
    part('loop', '#f0b93a', prism(rect(8, 6, 0, 15.6, 1.2), 0, 4.6, .7)); V = lambda s, z: prism([(-3.4, 16.4), (3.4, 16.4), (s * 11 + 5, 44), (s * 11 - 5, 44)], 0, z, .5); part('ribbon', '#3866d0', V(-1, 2.8), V(1, 3.6)); part('ribbonstripe', '#fff6ea', prism([(-1.1, 17.6), (1.1, 17.6), (12.7, 44), (9.3, 44)], 2, 4.2, .2), bool_(prism([(-1.1, 17.6), (1.1, 17.6), (-9.3, 44), (-12.7, 44)], 1.6, 3.4, .2), prism([(-1.4, 17), (2.6, 17), (16.6, 45), (5.4, 45)], -2, 9, 0), 'DIFFERENCE')); part('rosette', '#3866d0', [pill(round_(star(18, 19.4, 16.8), .7), 3, .5)], both(prism(place(round_([(-4, 0), (4, 0), (4.6, 19), (0, 15.6), (-4.6, 19)], .4), 7, -13, 162), 0, 2.4, .4))); part('hang', '#3866d0', prism(rect(9, 26, 0, 30), 0, 3, .5)); part('hangstripe', '#fff6ea', prism(rect(3, 26, 0, 30), 2, 3.8, .3))
    part('laurel', '#5fae48', both([pill(place(leaf(6.4, 2.8, 8), 17.4 * math.cos(a), 17.4 * math.sin(a), math.degrees(a) - 24), 3.6, .5) for a in [math.radians(d) for d in (-72, -50, -28, -6, 16, 38)]] + [prism(arc(16.6, 18.2, -88, 46, 30), 0, 2.6, .4)]))
    n = lambda *p: flatback(rod([(x, y, 0, 1.35) for x, y in p], 10, 0)); lift = lambda o: tf(o, lambda x, y, z: (x, y, z * .9 + 5.4)); part('n1', '#a8601f', lift(n((-3, 3.6), (.6, 6.4), (.6, -6))), lift(n((-3, -6), (4, -6)))); part('n2', '#a8601f', lift(n((-3.8, 3), (-3, 5.6), (0, 6.6), (3, 5.6), (3.8, 3), (2.6, .4), (-4, -6), (4, -6)))); part('n3', '#a8601f', lift(n((-3.6, 5), (-1, 6.6), (2.4, 6), (3.6, 3.6), (2.2, 1), (-.6, .3), (2.6, -.4), (4, -3), (2.4, -5.8), (-1, -6.4), (-3.8, -4.8)))); face_on(5.8, 0, 1.15)
