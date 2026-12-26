"""Hats. All stand on their brim; the round opening underneath (radius HEAD) can be closed flat or made hollow by the page."""
from propkit import *
HEAD = 11.5


def brim(R, y=0, t=1.8, roll=1.0, wave=None, sx=1, sz=1, inner=8):  # flat below, a rolled edge above
    return lathe([(inner, 0), (R - .6, 0), (R, .5), (R + .2, 1.2), (R, t + roll * .5), (R - 1.2, t + roll), (R - 2.6, t + roll * .6), (R - 4.4, t), (inner, t)], 96, sx, sz, wave=wave)


@prop
def tophat():
    B = dict(straight=[(13.4, 0), (13.4, 30), (13, 31.4), (11.8, 32), (0, 32)], flared=[(13.2, 0), (13, 8), (13.6, 17), (15.6, 27), (17.4, 33), (17.2, 34.6), (16, 35.2), (0, 35.4)], bell=[(13.4, 0), (13.4, 7), (13, 12), (11.4, 16.4), (8, 19.6), (4, 21), (0, 21.4)], stove=[(13.4, 0), (13.4, 41), (13, 42.4), (11.8, 43), (0, 43)])
    for k, pr in B.items():
        o = lathe(pr, 96, soft=4 if k in ('flared', 'bell') else 0); part('crown@' + k, '#2f3340', o, hole=HEAD); note('wall@' + k, [p for p in pr if p[0] > 6])
        w = lambda y: next((a[0] + (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) for a, b in zip(pr, pr[1:]) if a[1] <= y <= b[1] and b[1] > a[1]), 13.4)
        part('ribbon@' + k, '#c22f4b', lathe_ring([(12.2, 1.4), (w(2.6) + 1.1, 1.6), (w(2.6) + 1.3, 2.6), (w(7.4) + 1.3, 7.4), (w(8) + .9, 8.2), (12, 9.2)], 96))
    # the brims leave the middle open: they carry the hole's rim only through the crown, so they start just outside it
    ring = lambda R, side=0: lathe_ring([(HEAD + .4, 0), (R - .6, 0), (R, .5), (R + .2, 1.3), (R - .2, 2.6), (R - 1.4, 3), (R - 3, 2.4), (R - 4.6, 2), (HEAD + .4, 2)])
    part('brim', '#2f3340', ring(23))
    part('brim@curl', '#2f3340', tf(ring(23), lambda x, y, z: (x, y + (max(0, abs(x) - 14.5) ** 2 * .085 if y > 0 else 0), z)))
    bk = minus(prism(rect(8.4, 8.6, 0, 0, .8), 0, 1.5, .35), prism(rect(4.8, 5, 0, 0, .4), -1, 4, 0)); part('buckle', '#f0b93a', bk, move(prism(rect(4.4, 1.1), 0, 1.3, .2), 1.2, 0))
    part('feather', '#ff7a4d', plume(26, 7), clay=.3, soft=1, keep=1100, floor=None); part('quill', '#fff1cf', rod([(0, -1, .9, .8), (-2.2, 9, 1.4, .8), (-1.4, 18, 1.2, .75), (2.6, 24.5, .6, .5)], 8, 4))
    part('card', '#fff6df', prism(rect(8.4, 11.4, 0, 0, .8), -.8, .9, .2)); part('cardmark', '#d8433f', move(prism(shrunk(heart(2.6, 24), 1), .4, 1.6, .2), 0, .6))
    p = [move(turn(tf(ball(0, 0, 0, 3.1, 1, .8, .42, 18), lambda x, y, z: (x + 3.2, y, z + .12 * x * x * .2)), 72 * i, 'Z'), 0, 0, 1) for i in range(5)]; part('rose', '#ff8fb0', p); part('rosemid', '#ffd84d', ball(0, 0, 1.6, 2, 1, 1, .8, 16))


def plume(L, w, curl=.012, n=13):  # a feather standing up, leaning back to the right at its tip, with notched edges
    mid = lambda t: (-3.4 * math.sin(t * math.pi * .9) + 5.5 * t ** 3, L * t)
    lf, rt = [], []
    for i in range(n * 2 + 1):
        t = .12 + .88 * i / (n * 2); x, y = mid(t); q = w / 2 * math.sin(math.pi * min(1, (t - .06) / .94) ** .75) + .5; k = 1 if i % 2 == 0 else .8; lf.append((x - q * k, y - (1.0 if i % 2 == 0 else 0))); rt.append((x + q * k, y - (1.0 if i % 2 == 0 else 0)))
    return puff(rt + lf[::-1], 1.2, .4, back=1.2)


@prop
def cowboy():
    def crown(pinch):
        def shape(o):
            def f(x, y, z):
                t = max(0, min(1, (y - 8) / 14)); 
                if pinch == 1: y -= 4.6 * t * math.exp(-(x / 3.6) ** 2) * (1 if z < 9 else max(0, 1 - (z - 9) / 5)); x *= 1 - .2 * t * max(0, (z + 2) / 14)
                if pinch == 2: y -= 3.6 * t * math.exp(-((x * x + z * z) / 40))
                return x, y, z
            return tf(o, f)
        o = lathe([(13.6, -2), (13.6, 1), (13.2, 9), (12.3, 15), (11, 19), (9, 21.4), (6, 22.6), (0, 23)], 96, .92, 1.12, soft=4); return shape(o)
    for k, i in (('crease', 1), ('round', 0), ('pinch', 2)):
        c = crown(i); part('crown@' + k, '#b5793f', clay_([c, lathe([(HEAD - 3, 0), (15.4, 0), (15, 1.6), (13.4, 3.4), (HEAD - 3, 4)], 72)], .42, 3, 2600), hole=HEAD)
    def rim(up, flat=0):  # thin, its sides swept up steeply at the end
        P = [(HEAD + .3, 0), (26, 0), (26.7, .4), (26.9, 1.1), (26.6, 1.9), (25.8, 2.2), (HEAD + .3, 2)]; Q = [P[0]] + [(HEAD + .3 + (26 - HEAD - .3) * i / 14, 0) for i in range(1, 15)] + P[2:6] + [(25.8 - (25.8 - HEAD - .3) * i / 14, 2.1) for i in range(1, 15)]
        o = lathe_ring(Q, 128, lambda a, y, r: r * (1 - .13 * abs(math.sin(a)) + .02) if r > 14 else r)
        def f(x, y, z): e = max(0, abs(x) - 15); d = e * e / (e + 1.4) * max(0, 1 - (abs(z) / 27) ** 3); return (math.copysign(abs(x) - .45 * up * d, x), y + up * d * (1.45 if d else 0), z)
        return tf(o, f)
    part('brim@curl', '#b5793f', rim(1), keep=4200); part('brim@flat', '#b5793f', rim(0), keep=1800)
    oval = lambda pr: tf(lathe_ring(pr, 96), lambda x, y, z: (x * .92, y, z * 1.12))
    part('band', '#5a3826', oval([(12.8, 1.2), (14.6, 1.6), (14.8, 2.4), (14.7, 6), (14.2, 6.8), (12.8, 7.4)])); part('rope', '#e6cc96', clay_([tf(lathe_ring([(14 + 1.5 * math.cos(TAU * j / 12), 4 + 1.5 * math.sin(TAU * j / 12)) for j in range(12)], 160, lambda a, y, r: r + .35 * math.sin(26 * a + y * 2.2)), lambda x, y, z: (x * .92, y, z * 1.12)), oval([(12.8, 1), (13.6, 1.6), (13.6, 6.4), (12.8, 7.2)])], .34, 1, 2400, False))
    part('badge', '#f0b93a', prism(round_(star(5, 4.8, 2.5), .5), -1, 1.5, .4), *[ball(4.7 * math.cos(a), 4.7 * math.sin(a), .5, .85, seg=10) for a in [math.pi / 2 + TAU * i / 5 for i in range(5)]])
    part('stitch', '#f4e2bd', [turn(move(box(-.9, -.3, 14.6, .9, .3, 15.05, .1), 0, y), 360 * i / 24, 'Y') for y in (2.6, 5.7) for i in range(24)]); note('front', [16.4, 4.2])


@prop
def wizard():
    pr = [(14.2, -1), (14, 2), (12.6, 9), (10.4, 18), (7.8, 28), (5.2, 38), (3, 46), (1.5, 51.4), (.5, 53)]
    def folds(o, bend):
        def f(x, y, z):
            t = max(0, y - 20) / 33; 
            if bend == 1: x += 7.5 * t * t - 0; z -= 1 * t
            if bend == 2: a = max(0, y - 27) / 26 * 1.0; R = 21; x, y = (x + 0, y) if a <= 0 else (x * math.cos(a) + R * (1 - math.cos(a)), 27 + R * math.sin(a) - x * math.sin(a) * 1)
            return x, y, z
        return tf(o, f)
    wr = lambda a, y, r: r * (1 + .05 * math.sin(3 * a + y * .5) * math.sin(y * .42) ** 2 * (1 if 7 < y < 40 else .2)) + (.55 * math.sin(y * .95 + 1.2 * math.sin(a)) if 14 < y < 40 else 0)
    for k, b in (('straight', 0), ('crooked', 1), ('floppy', 2)):
        o = folds(lathe(pr, 80, soft=7, wave=wr if b else None), b); part('hat@' + k, '#4a3fa8', o, clay=.42 if b else .4, soft=2, keep=3000, hole=HEAD)
        T = Over(MADE['hat@' + k], axis='z'); mk = []; ms = []
        for x, y, s, kind in ((-5.5, 13, 1, 0), (4.6, 20, .8, 0), (-2, 26, .62, 0), (6.8, 11, .62, 0), (.6, 16.4, .5, 0), (1.6 if b else 0, 34, .5, 0), (-8.6, 20, .5, 0)):
            q = T.on(puff(round_(star(5, 3.4 * s, 1.6 * s), .3 * s, 2), .9, .3, back=1.4), x, y, 0, .85, 14 * (x > 0) - 7)
            if q: mk.append(q)
        for x, y, s in ((-4.6, 14, 1), (4.4, 24, .55)):
            m = [(3.4 * math.cos(math.radians(a)), 3.4 * math.sin(math.radians(a))) for a in range(60, 301, 20)] + [(1.3 + 2.7 * math.cos(math.radians(a)), 2.7 * math.sin(math.radians(a))) for a in range(280, 79, -20)]
            q = T.on(puff([(u * s, v * s) for u, v in m], .9, .3, back=1.4), x, y, 0, .85); ms.append(q) if q else 0
        for x, y, s in ((5, 12.6, .8), (-1, 23.4, .6), (-6.6, 23, .45), (1.4 if b else 0, 33, .5), (.8, 9.4 + 9, .42)):
            q = T.on(puff(round_(star(5, 3.4 * s, 1.6 * s), .3 * s, 2), .9, .3, back=1.4), x, y, 0, .85, 10); ms.append(q) if q else 0
        part('stars@' + k, '#ffd84d', mk, keep=2200); part('moons@' + k, '#ffd84d', ms, keep=1800)
        pt = T.on(prism(round_([(-3.4, -3), (3.2, -3.4), (3.4, 3), (-3, 3.3)], .5), -1.2, .7, .3), -3.6, 15, 0, .85); st = [T.on(box(-.35, -1, -.6, .35, 1, 1.0, .15), -3.6 + 3.5 * math.cos(a), 15 + 3.4 * math.sin(a), 0, .85, math.degrees(a) + 90) for a in [TAU * i / 8 + .2 for i in range(8)]]
        part('patch@' + k, '#8a5a3a', pt); part('stitches@' + k, '#f4ead4', [q for q in st if q])
    w = lambda a, y, r: r + (1.0 * math.sin(5 * a) + .7 * math.sin(3 * a + 1)) * max(0, (r - 18) / 8)
    part('brim', '#4a3fa8', lathe_ring([(HEAD + .4, 0), (25.4, 0), (26.2, .5), (26.3, 1.4), (25.6, 2.3), (24, 2.3), (15.4, 1.9), (13.4, 3.4), (HEAD + .4, 4)], 120, w), keep=2400)
    part('band', '#ffb02e', lathe_ring([(12.4, 1.6), (14.9, 2), (15, 2.9), (14.4, 6.6), (13.6, 7.4), (12.2, 8.2)], 96)); part('buckle', '#f4ead4', minus(prism(rect(7.6, 6.6, 0, 0, .8), 0, 1.2, .3), prism([(-2.2, -1.7), (2.2, -1.7), (2.2, .6), (1.1, 1.7), (-1.1, 1.7), (-2.2, .6)], -1, 4, 0)), move(prism(rect(4, 1), 0, 1.3, .2), 1, 0))


@prop
def crown():
    # one point of the crown, drawn flat 10 mm wide: the page repeats it round the band
    def bar(poly, *more): return [prism(round_(poly, .5, 3), -1.2, 1.2, .5), *more]
    part('point@spike', '#f0b93a', bar([(-5.2, 0), (5.2, 0), (5.2, 4.4), (0, 14.4), (-5.2, 4.4)])); part('tip@spike', '#f0b93a', ball(0, 15, 0, 1.9, seg=16))
    pet = lambda o, r, x, y: move(turn(o, r, 'Z'), x, y)
    lily = [prism(round_([(-5.2, 0), (5.2, 0), (5.2, 2.6), (1.6, 4), (1.6, 7), (-1.6, 7), (-1.6, 4), (-5.2, 2.6)], .4, 2), -1.2, 1.2, .3), prism(smooth([(0, 5), (2.3, 9.4), (1.7, 13), (0, 16.6), (-1.7, 13), (-2.3, 9.4)], 5), -1.2, 1.2, .4)] + both(prism(smooth([(1, 6), (2.6, 9.6), (4.6, 11.2), (5.1, 9.4), (4.4, 8.2), (3.8, 6.4), (1.6, 5)], 5), -1.2, 1.2, .4))
    part('point@lily', '#f0b93a', lily); part('tip@lily', '#f0b93a', move(box(-3, 5.6, -1.6, 3, 7, 1.6, .5), 0, 0))
    part('point@leaf', '#f0b93a', bar([(-5.2, 0), (5.2, 0), (5.2, 2.6), (3.4, 6), (3.6, 10), (0, 15.4), (-3.6, 10), (-3.4, 6), (-5.2, 2.6)])); part('tip@leaf', '#f0b93a', prism(round_([(-.45, 2.6), (.45, 2.6), (.45, 12), (-.45, 12)], .2), -1.6, 1.6, .2))
    part('point@castle', '#f0b93a', bar([(-5.2, 0), (5.2, 0), (5.2, 3.4), (3.3, 5), (3.3, 10.4), (-3.3, 10.4), (-3.3, 5), (-5.2, 3.4)])); part('tip@castle', '#f0b93a', ball(0, 7, 1, 1.5, seg=16))
    part('band', '#f0b93a', lathe_ring([(16.4, 0), (18.9, 0), (19.6, .6), (19.6, 1.8), (18.9, 2.5), (18.9, 6.4), (19.6, 7.2), (19.6, 8.4), (18.9, 9.2), (16.4, 9.2)], 120))
    part('gem@round', '#d8232f', ball(0, 0, 0, 2.2, 1, 1, .8, 18)); part('gem@cut', '#d8232f', gem(2.4, 1.7, 6, a0=math.pi / 6)); part('gem@heart', '#d8232f', badge_(heart(2.6, 24))); part('gem@star', '#d8232f', badge_(round_(star(5, 3, 1.5), .3, 2)))
    part('cap', '#a3283f', lathe([(17.2, 0), (17, 9), (15.9, 13), (13.4, 16.4), (9, 18.2), (4, 18.4), (0, 18)], 96, soft=4, wave=lambda a, y, r: r * (1 + .05 * math.cos(8 * a) * max(0, min(1, (y - 8) / 6)) * min(1, r / 9))), hole=HEAD)
    part('capknob', '#f0b93a', lathe([(3, 17), (3.2, 18.8), (1.4, 20.4), (2.4, 22), (2.6, 23.6), (1.4, 25.4), (.2, 25.8)], 28, soft=3)); part('fur', '#fffaf0', clay_([ringof(18.6, 3.1, 2.2, 90, 12, wave=lambda a: 1 + .07 * math.sin(17 * a) + .05 * math.sin(29 * a))], .5, 1, 2600), *[])
    r = random.Random(4); part('ermine', '#2f3340', [turn(move(ball(0, 0, 0, .8, .9, 1.7, .6, 10), 0, 2.6 + r.uniform(-.6, 1), 21.3), 360 * i / 14 + r.uniform(-4, 4), 'Y') for i in range(14)])


def badge_(poly): return puff(poly, 1.5, .35, back=1.2)


@prop
def pirate():
    # a round crown with the brim folded up: steep walls that lean out a little
    crown = lathe([(13.4, -1), (13.4, 4), (13, 11), (11.6, 16), (8.6, 19), (4, 20.4), (0, 20.8)], 80, soft=4)
    part('crown', '#2f3340', crown, lathe([(8, 0), (14.6, 0), (14.4, 3), (12, 4)], 72), clay=.42, keep=1800, hole=HEAD)
    def flap(n, R, h, dip, out, a0=0, seg=192):  # n folds; the wall is high in the middle of each and low at the corners
        v = []; f = []; rows = 10
        def P(a, t, s):
            u = ((a - a0) * n / TAU) % 1; c = math.cos((u - .5) * TAU / n); k = abs(u - .5) * 2; rr = R * (1 / max(c, .3)) ** (.62 if n == 3 else .5) * (1.0 + .03 * k ** 6); H = h * (1 - dip * k ** 2.6); y = H * t; q = rr + out * (t * .75 + .25 * t * t) * h / 16 + s - (0 if t < 1 else .4 * (1 if s > 0 else -1)); return (q * math.sin(a), y, q * math.cos(a))
        prof = [(j / rows, 1.1) for j in range(rows + 1)] + [(j / rows, -1.1) for j in range(rows, -1, -1)]; m = len(prof)
        for i in range(seg): v += [P(TAU * i / seg, t, s) for t, s in prof]
        for i in range(seg):
            for j in range(m): f.append([i * m + j, ((i + 1) % seg) * m + j, ((i + 1) % seg) * m + (j + 1) % m, i * m + (j + 1) % m])
        return outward(obj(v, f)), P
    for k, n, R, h, dip, out, a0 in (('tricorn', 3, 15.2, 19, .42, 4.6, -TAU / 6), ('bicorne', 2, 14.8, 28, .72, 3.4, -TAU / 4)):
        o, P = flap(n, R, h, dip, out, a0); sx = 1.0 if n == 3 else 1.16; fl = lambda q: (q[0] * sx, q[1], q[2])
        tf(o, lambda x, y, z: (x * sx, y, z)); part('brim@' + k, '#2f3340', o, keep=2600)
        trim = [fl(P(TAU * i / 120, .985, 0)) for i in range(121)]; part('trim@' + k, '#f0b93a', closed_rod([(*q, 1.45) for q in trim[:-1]], 10), keep=2200)
        fill = lathe_ring([(11.9, 0), (R * .98, 0), (R * 1.02, 2.4), (11.9, 2.6)], 96, wave=lambda a, y, r: r if r < 12 else math.hypot(P(a, 0, 0)[0], P(a, 0, 0)[2])); tf(fill, lambda x, y, z: (x * sx, y, z)); part('floor@' + k, '#2f3340', fill); note('front@' + k, [round(P(0, .5, 1.1)[2], 2), round(h * .5, 2), out / 16])
    # bandana: a tight cap with a knot at the side
    b = [lathe([(14.4, -1), (14.6, 5), (14, 12), (12, 17), (8, 20.2), (0, 21.6)], 96, soft=4, wave=lambda a, y, r: r * (1 + .012 * math.sin(11 * a + y * .3))), ringof(14.4, 1.7, 1.7, 96, 10)]; part('bandana', '#c22f3f', b, clay=.4, soft=2, keep=2400, hole=HEAD)
    T = Over(MADE['bandana'], axis='z'); part('knot', '#c22f3f', [ball(15.6, 5.6, -3, 3, 1, .9, 1, 18), rod([(16, 5, -3, 1.8), (20, 3, -4, 2.4), (24, 1.8, -4, 1.9)], 14, 5, .9), rod([(16, 5, -3, 1.8), (19, 3.4, 0, 2.3), (22.5, 1.6, 2.4, 1.7)], 14, 5, .9)], clay=.36, keep=1100)
    dots = []
    for x, y in ((-9, 12), (-3, 14.4), (4, 13), (9.6, 9.6), (-10.8, 6), (-4.4, 8), (1.6, 7.2), (7, 5.2), (0, 18.4)): q = T.on(ball(0, 0, 0, 1.15, 1, 1, .5, 12), x, y, 0); dots.append(q) if q else 0
    part('dots', '#ffffff', dots); part('bones', '#f4ead4', [move(turn(rod([(-6.4, 0, 0, 1), (6.4, 0, 0, 1)], 10, 0), s * 32), 0, -.6) for s in (-1, 1)], [ball(6.6 * math.cos(math.radians(32)) * sx + u, 6.6 * math.sin(math.radians(32)) * sy - .6 + w, 0, 1.25, seg=12) for sx in (-1, 1) for sy in (-1, 1) for u, w in ((.7 * sx, -.8 * sy), (-.2 * sx, .9 * sy))])
    part('feather', '#d8433f', plume(24, 8), clay=.3, soft=1, keep=1100, floor=None)


def closed_rod(pts, seg=10):  # a rope that ends where it began
    n = len(pts); v = []; f = []
    for i in range(n):
        c = Vector(pts[i][:3]); d = (Vector(pts[(i + 1) % n][:3]) - Vector(pts[i - 1][:3])).normalized(); a = d.cross(Vector((0, 1, 0))).normalized(); b = a.cross(d)
        v += [c + (a * math.cos(TAU * j / seg) + b * math.sin(TAU * j / seg)) * pts[i][3] for j in range(seg)]
    for i in range(n):
        for j in range(seg): f.append([i * seg + j, ((i + 1) % n) * seg + j, ((i + 1) % n) * seg + (j + 1) % seg, i * seg + (j + 1) % seg])
    return outward(obj(v, f))


@prop
def cap():
    pr = [(14.8, 0), (14.9, 3), (14.4, 9), (12.4, 14.4), (8.6, 17.8), (4, 19.2), (0, 19.5)]
    seam = lambda a, y, r: r - .32 * max(0, 1 - abs(((a * 6 / TAU + .5) % 1) - .5) * 26) * (1 if r > 2 else 0)
    part('cap', '#d8433f', lathe(pr, 144, 1, 1.08, wave=seam, soft=5), keep=3600, hole=HEAD, clay=0); part('panel', '#ffffff', minus(lathe([(8, 0), (15.15, 0), (15.2, 3), (14.7, 9), (12.7, 14.6), (8.9, 18.1), (6, 19), (3, 15)], 96, 1, 1.08, soft=0), plainbox(-40, -5, -40, 40, 60, 4.5), plainbox(9.6, -5, -40, 40, 60, 40), plainbox(-40, -5, -40, -9.6, 60, 40)), floor=True); grounded(MADE['panel'])
    def bill(curve, L=17.5, wide=13.4):
        a = [(-wide - .6, 5), (-wide, 9)]; n = 26; out = [(wide * 1.02 * math.cos(math.pi * i / n), 9 + (L + 6.2) * abs(math.sin(math.pi * i / n)) ** .72) for i in range(n + 1)]
        p = [(wide - 2, 4)] + out + [(-wide + 2, 4)]; o = slab(p, 0, 2, .7, 3); o2 = slab(p, 0, 2, .7, 3); modify(o, 'REMESH', mode='VOXEL', voxel_size=.45) if curve else 0
        return tf(o, lambda x, y, z: (x, y * (1 + (curve * (1 - (x / wide) ** 2) * 2.6)) if curve else y, z)) if curve else o
    part('bill@curve', '#a92f33', turn(bill(1), 180, 'Y'), keep=1500); part('bill@flat', '#a92f33', turn(bill(0, 18.5, 14), 180, 'Y')); part('bill@short', '#a92f33', turn(bill(1, 11), 180, 'Y'), keep=1300)
    part('button', '#a92f33', ball(0, 19.6, 0, 2, 1, .7, 1, 18)); part('stitch', '#fff1cf', [slab(rect(1.7, .5, 0, 0, .2, 2), 2, 2.4, .1) if 0 else tf(box(-.8, -.25, -.25, .8, .35, .25, .1), lambda x, y, z, a=a, q=q: (x * -math.sin(a) + z * math.cos(a) + q[0], y + 2.05, (x * math.cos(a) * .9 + z * math.sin(a)) + q[1])) for a, q in [(math.pi * i / 16, (11.2 * math.cos(math.pi * i / 16), 9 + 21 * abs(math.sin(math.pi * i / 16)) ** .72)) for i in range(1, 16)]])
    part('strap', '#a92f33', minus(lathe_ring([(14.2, .6), (15.9, .8), (16, 1.6), (15.9, 4.2), (15.3, 5), (14.2, 5)], 96), plainbox(-40, -9, -6, 40, 40, 60)))


@prop
def partyhat():
    R, H = 14, 40; r = lambda y: R * (1 - y / H * .94)
    part('cone', '#ff6f9c', lathe([(R, 0), (R * .06 + .4, H), (.4, H + .4)], 96), hole=HEAD)
    def stripe(n, turns, w):  # ribbons that climb round the cone
        out = []
        for s in range(n):
            v = []; f = []; m = 60
            for i in range(m + 1):
                t = i / m; y = .02 + (H - 1.6) * t; a = TAU * (s / n + turns * t); q = r(y); hw = w * (1 - .55 * t) / max(q, 1.6)
                for da, d in ((-hw, -.8), (-hw, .45), (-hw * .6, .75), (hw * .6, .75), (hw, .45), (hw, -.8)): v.append((max(q + d, .05) * math.sin(a + da), y, max(q + d, .05) * math.cos(a + da)))
            for i in range(m):
                for j in range(6): f.append([i * 6 + j, i * 6 + (j + 1) % 6, (i + 1) * 6 + (j + 1) % 6, (i + 1) * 6 + j])
            f += [list(range(6)), [m * 6 + j for j in range(6)][::-1]]; out.append(outward(obj(v, f)))
        return out
    part('swirl', '#ffffff', stripe(4, .8, 2.7), keep=3000)
    def round_wall(o, y, a, k=1): c = 1 / math.hypot(1, R * .94 / H); return tf(o, lambda x, yy, z: ((r(y + yy * k * c) + z * c) * math.sin(math.radians(a) + x * k / r(y)), y + yy * k * c + z * c * R * .94 / H, (r(y + yy * k * c) + z * c) * math.cos(math.radians(a) + x * k / r(y))))
    rows = [(6.5, 7, 0, 1.0), (14.5, 6, 30, .95), (22, 5, 10, .85), (28.6, 4, 40, .72)]
    part('dots', '#ffd84d', [round_wall(ball(0, 0, 0, 2, 1, 1, .45, 16), y, a0 + 360 * i / n, k) for y, n, a0, k in rows for i in range(n)]); part('stars', '#ffd84d', [round_wall(puff(round_(star(5, 2.9, 1.4), .3, 2), .8, .3, back=1), y, a0 + 360 * i / n, k) for y, n, a0, k in rows for i in range(n)], keep=3600)
    zig = []
    for y0, n in ((7, 9), (17, 8), (27, 6)):
        P = [];
        for i in range(n * 2): a = TAU * i / (n * 2); yy = y0 + (2.6 if i % 2 else -2.6); P.append((a, yy))
        fine = [];
        for i in range(len(P)):
            (a, y), (b, z) = P[i], P[(i + 1) % len(P)]; b = b if b > a else b + TAU
            fine += [(a + (b - a) * t / 4, y + (z - y) * t / 4) for t in range(4)]
        from_ = [((r(y) + .15) * math.sin(a), y, (r(y) + .15) * math.cos(a), .95) for a, y in fine]; zig.append(_cr(from_))
    part('zigzag', '#ffd84d', zig, keep=3000)
    rr = random.Random(2); pts = [];
    for i in range(70): z = 1 - 2 * (i + .5) / 70; a = i * 2.399; q = math.sqrt(1 - z * z); pts.append(Vector((q * math.cos(a), z, q * math.sin(a))))
    part('pompom', '#ffffff', ball(0, 0, 0, 4.6, seg=20), [tf(ball(0, 0, 0, 1.25, 1, 1, 1, 8), lambda x, y, z, p=p: (x + p.x * 4.4, y + p.y * 4.4, z + p.z * 4.4)) for p in pts], clay=.36, soft=1, keep=2200, floor=None)
    part('fluff', '#ffffff', [ball(R * 1.02 * math.sin(TAU * i / 18), 2, R * 1.02 * math.cos(TAU * i / 18), 2.9 + .2 * (i % 2), seg=14) for i in range(18)], clay=.42, soft=1, keep=2400)
    part('ruffle', '#ffffff', lathe_ring([(HEAD + .8, 0), (R + 3.4, 0), (R + 4, .5), (R + 3.8, 1.3), (R + 1, 2.4), (R - .5, 3.6), (HEAD + .8, 3.6)], 160, lambda a, y, q: q + (1.1 * math.sin(16 * a) if q > R + .5 else 0)), keep=2400)
    part('tassel', '#ffd84d', [rod([(0, 0, 0, .9), (3 * math.sin(a), 4 + 1.2 * math.cos(3 * a), 3 * math.cos(a), .85), (5.6 * math.sin(a), 7.4 + math.cos(3 * a), 5.6 * math.cos(a), .75)], 8, 4) for a in [TAU * i / 9 for i in range(9)]], ball(0, .4, 0, 1.9, seg=14))


_cr = closed_rod


@prop
def chef():
    fold = lambda n, d, y0: (lambda a, y, r: r * (1 + d * math.sin(n * a) * max(0, min(1, (y - y0) / 5)) * min(1, r / 9)))
    part('band', '#ffffff', lathe([(13.6, 0), (14.2, .5), (14.2, 12.4), (13.4, 13.6), (0, 14)], 96), hole=HEAD)
    part('stripe', '#3866d0', lathe_ring([(13, 3.4), (14.5, 3.6), (14.7, 4), (14.7, 7), (14.5, 7.4), (13, 7.6)], 96))
    rnd = random.Random(3); puffs = [move(ball(0, 0, 0, 7.2 + rnd.random(), 1, .95, 1, 24), 11.5 * math.sin(a), 24.5 + 1.2 * math.sin(2.4 * i), 11.5 * math.cos(a)) for i, a in enumerate([TAU * k / 8 for k in range(8)])]
    part('top@puffy', '#ffffff', puffs, ball(0, 27, 0, 10, 1.1, .8, 1.1), lathe([(13.4, 9.6), (13.8, 12), (18, 18.6), (17, 24), (8, 27)], 64), clay=.5, soft=5, keep=2600, floor=12.6)
    part('top@tall', '#ffffff', lathe([(13.4, 12.6), (13.7, 14), (14.6, 24), (17, 35), (18.4, 40), (17, 43), (12, 44.4), (6, 44), (0, 43.4)], 160, soft=4, wave=fold(18, .045, 9.5)), keep=3200)
    part('top@flat', '#ffffff', lathe([(13.4, 12.6), (14.2, 13.4), (18, 17), (21.4, 20.6), (21, 23.6), (17, 25.4), (8, 26), (0, 25.6)], 120, soft=4, wave=fold(12, .025, 9.5)), keep=2400)
    note('band', [14.2, 6]); part('mustache', '#5a3a2a', puff(smooth([(0, 1.2), (3, 2), (6, .6), (8.4, 2.4), (7.4, -1), (4, -2.4), (0, -1), (-4, -2.4), (-7.4, -1), (-8.4, 2.4), (-6, .6), (-3, 2)][::-1], 4), 1.6, .4, back=1.2))


@prop
def viking():
    pr = [(15, 0), (15, 2), (14.7, 8), (13.2, 14), (10, 18.4), (5.6, 21), (0, 22)]; pt = [(15, 0), (15, 3), (14, 10), (11.4, 17), (7.4, 22.4), (3, 26.2), (.3, 28.4)]
    part('dome@round', '#c3cbd6', lathe(pr, 96, 1, 1.06, soft=4), hole=HEAD); part('dome@pointed', '#c3cbd6', lathe(pt, 96, 1, 1.06, soft=4), hole=HEAD)
    for k, p in (('round', pr), ('pointed', pt)):
        P = [q for q in spline([(r, y, 0) for r, y in p], 6)]; top = p[-1][1]
        rib = lambda w: [(q[0] + .9, q[1]) for q in P]; bars = []
        for a in (0, 90, 180, 270):
            L = rib(0); v = []; f = []
            for x in (-1.7, -1.35, 1.35, 1.7):
                for q in L: v.append((x, q[1], (q[0] - (.5 if abs(x) > 1.5 else 0)) * 1.06))
            n = len(L); base = len(v); v += [(x, q[1] - .0, max(q[0] - 2.4, 0) * 1.0) for x in (-1.7, 1.7) for q in L]
            for j in range(3):
                for i in range(n - 1): f.append([j * n + i, (j + 1) * n + i, (j + 1) * n + i + 1, j * n + i + 1])
            for i in range(n - 1): f += [[base + i, i, i + 1, base + i + 1], [3 * n + i, base + n + i, base + n + i + 1, 3 * n + i + 1], [base + n + i, base + i, base + i + 1, base + n + i + 1]]
            f += [[0, base, base + n, 3 * n, 2 * n, n], [n - 1, 2 * n - 1, 3 * n - 1, 4 * n - 1, base + 2 * n - 1, base + n - 1]]; o = outward(obj(v, f)); turn(o, a, 'Y'); tf(o, lambda x, y, z: (x / (1.06 if a in (90, 270) else 1), y, z)); bars.append(grounded(o))
        part('ribs@' + k, '#f0b93a', bars)
    part('band', '#f0b93a', tf(lathe_ring([(12.6, 0), (15.9, 0), (16.3, .5), (16.3, 5), (15.9, 5.6), (12.6, 7)], 96), lambda x, y, z: (x, y, z * 1.06))); part('studs', '#fff1cf', [tf(ball(0, 0, 0, 1.2, seg=12), lambda x, y, z, a=a: (x + 16.3 * math.sin(a), y + 2.9, z + 17.2 * math.cos(a))) for a in [TAU * (i + .5) / 12 for i in range(12)]])
    part('nose', '#f0b93a', prism(round_([(-2.4, 6), (-2.8, 0), (2.8, 0), (2.4, 6)], .3), 15, 18.6, .5))
    H = dict(curved=[(12, 6.6, 0, 4), (17, 10.6, 0, 3.9), (22, 16, 0, 3.3), (24.6, 22.6, 0, 2.4), (24, 29, 0, 1.4), (22.4, 33, 0, .6)], small=[(12, 6.6, 0, 3.6), (16.4, 10.4, 0, 3.2), (19.6, 15, 0, 2.2), (20.6, 20, 0, .8)], ram=[(12, 7, -1, 4.2), (16.6, 11.4, -2, 4.2), (20.6, 16.6, -4, 3.8), (22.6, 22, -8, 3.3), (21.4, 26.4, -12.6, 2.6), (18.4, 29, -16, 1.8), (15.6, 30, -17.6, .9)])
    for k, p in H.items():
        q = spline(p, 8); g = [(a, b, c, r * (1 + (.05 if k == 'ram' else .0) * math.sin(i * 1.9))) for i, (a, b, c, r) in enumerate(q)]; o = rod(g, 20, 0); part('horns@' + k, '#f4ead4', both(o), keep=2000)
        d = Vector(p[1][:3]) - Vector(p[0][:3]); c = Vector(p[1][:3]) * .72 + Vector(p[0][:3]) * .28; ring = lathe([(3, -1.8), (4.1, -1.6), (4.6, 0), (4.4, 1.2), (3, 1.6)], 32); m = Matrix.Translation(c) @ Vector((0, 1, 0)).rotation_difference(d).to_matrix().to_4x4()
        for v in ring.data.vertices: v.co = m @ v.co
        part('hornrings@' + k, '#f0b93a', both(ring))
    w = []
    for i, (l, a) in enumerate(((19, 62), (17, 48), (14, 34))): w.append(tf(puff(leaf(l, 6.4), 1.5, .4, back=1.5), lambda x, y, z, a=math.radians(a), i=i: (13.5 + x * math.cos(a) - y * math.sin(a), 6 + i * -.4 + x * math.sin(a) + y * math.cos(a), z - i * 2.4)))
    part('wings', '#ffffff', [both(o) for o in w])


@prop
def beanie():
    pr = [(14.6, 0), (14.8, 5), (14.4, 12), (12.6, 18), (9, 22.4), (4, 24.4), (0, 24.6)]
    part('knit', '#1f9aa3', lathe([(r, y) for r, y in pr], 200, soft=6, wave=lambda a, y, r: r + .55 * abs(math.sin(25 * a / 2)) * min(1, r / 6) - .2), keep=5000, hole=HEAD); part('plain', '#1f9aa3', lathe(pr, 96, soft=5), hole=HEAD)
    s = []
    for i, y in enumerate((7.4, 12, 16.4)): pass
    P = spline([(r, y, 0) for r, y in pr], 8); rad = lambda y: next((a[0] + (b[0] - a[0]) * (y - a[1]) / max(b[1] - a[1], 1e-6) for a, b in zip(P, P[1:]) if a[1] <= y <= b[1]), 4)
    part('stripes', '#ffffff', [lathe_ring([(rad(y) - 1, y), (rad(y) + .5, y + .15), (rad(y + 1.5) + .75, y + 1.5), (rad(y + 2.8) + .5, y + 2.85), (rad(y + 3) - 1, y + 3)], 96) for y in (9, 15)])
    sant = [lathe([(14.4, -1), (14.6, 6), (13.6, 13), (11, 20), (8, 26), (5.4, 31), (3.2, 34.6)], 80, soft=4)]
    def droop(o): return tf(o, lambda x, y, z: (x + 13.5 * (max(0, y - 13) / 21) ** 2, y - 3.6 * (max(0, y - 20) / 14) ** 2, z))
    part('santa', '#d8232f', droop(sant[0]), clay=.42, soft=2, keep=2200, hole=HEAD); note('tip', [18.4, 34])
    part('elf', '#2f7d4f', lathe([(14.4, -1), (14.6, 5), (13.2, 12), (10.4, 19), (7, 27), (3.6, 36), (1, 42)], 96, soft=4, wave=lambda a, y, r: r + .3 * math.sin(y * 1.2) * (12 < y < 36)), clay=.4, soft=2, keep=2200, hole=HEAD)
    part('cuff@fold', '#17777e', lathe_ring([(12.6, 0), (15.8, 0), (16.6, .7), (16.6, 7.4), (15.8, 8.4), (12.6, 9.6)], 200, wave=lambda a, y, r: r + (.5 * abs(math.sin(25 * a / 2)) - .2 if r > 13 else 0)), keep=2600)
    part('cuff@fluff', '#ffffff', ringof(14.6, 3.7, 3, 100, 14, 1, lambda a: 1 + .06 * math.sin(15 * a) + .05 * math.sin(26 * a + 1)), clay=.46, soft=1, keep=2600)
    part('cuff@points', '#8fdc6a', [tf(slab(round_([(-4.6, 0), (4.6, 0), (0, 9)], .6), 0, 1.6, .5), lambda x, y, z, a=a: ((13.2 - z * .0 + y + (-z) * .35) * math.sin(a + x / 15), max(0, -z * .94), (13.2 + y + (-z) * .35) * math.cos(a + x / 15))) for a in [TAU * i / 9 for i in range(9)]] if 0 else lathe([(12.4, 0), (15.6, 0), (16, .6), (16, 3), (15.6, 3.8), (12.4, 5)], 96))
    part('ears@bear', '#17777e', both(clay_([tf(ball(0, 0, 0, 5.2, 1, 1, .62, 24), lambda x, y, z: (x + 10.4, y + 20.6, z)), rod([(8, 14, 0, 2.6), (10, 19, 0, 3.6)], 14, 0)], .4, 2, 700, None))); part('earsin@bear', '#ffb3ca', both(tf(ball(0, 0, 0, 3, 1, 1, .4, 18), lambda x, y, z: (x + 10.6, y + 20.8, z + 2.9))))
    cat = tf(puff(round_([(-7, -4), (6, -8), (3, 11)], 1.4), 2.8, .4, back=2.8), lambda x, y, z: (x + 9.6, y + 20.4, z)); part('ears@cat', '#17777e', both(cat)); part('earsin@cat', '#ffb3ca', both(tf(puff(round_([(-3.4, -1), (3.6, -3), (2, 7.4)], .8), 1.4, .4, back=.6), lambda x, y, z: (x + 10, y + 20.8, z + 2.0))))
    part('bell', '#f0b93a', ball(0, 0, 0, 3, seg=20))
