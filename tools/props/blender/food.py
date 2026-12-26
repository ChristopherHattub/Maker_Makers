from propkit import *


# -------------------------------------------------------------- mug
@prop
def mug():
    S = dict(classic=([(0, 0), (14.6, 0), (15.4, .7), (16, 1.8), (16, 33.8), (15.6, 34.7), (14.8, 35), (14, 34.7), (13.6, 33.8), (13.6, 3.4), (12.6, 2.2), (0, 2.2)], (15.6, 6, 30, 11, 2.3)),
             latte=([(0, 0), (9.6, 0), (10.2, .6), (10.4, 1.8), (13.6, 5), (16.8, 10), (18.8, 17), (19.6, 25), (19.3, 25.8), (18.6, 26), (17.9, 25.4), (17, 17.4), (15.2, 11), (12, 6), (8.6, 3.2), (0, 3)], (17.2, 8.5, 24.5, 9, 1.9)),
             camping=([(0, 0), (14.8, 0), (15.6, .8), (16, 1.6), (16, 26), (16.5, 27), (15.6, 28), (14.6, 27), (14.4, 26), (14.4, 3), (13.6, 2), (0, 2)], (15.6, 4.5, 25, 10, 1.7)),
             tall=([(0, 0), (11.2, 0), (12, .8), (12.4, 1.8), (15.4, 40), (15, 40.8), (14.2, 41), (13.5, 40.4), (10.6, 4), (9.6, 2.6), (0, 2.6)], (13.4, 9, 33, 10.5, 2.1)),
             barrel=([(0, 0), (12.6, 0), (13.4, .9), (15.6, 9), (16.4, 16), (15.6, 24), (13.8, 31), (13.2, 31.8), (12.2, 31.8), (11.6, 31), (13.2, 24), (14, 16), (13.2, 9), (11.6, 3.4), (10.6, 2.4), (0, 2.4)], (15, 5, 27, 11, 2.3)))
    for k, (pr, (x, y0, y1, out, r)) in S.items():
        o = lathe(pr, 80); body = [o]
        part('cup@' + k, '#4fb3d9' if k != 'camping' else '#f4f6fa', body)
        n = max(range(len(pr)), key=lambda i: pr[i][1]); note('in@' + k, [p for p in pr[n + 1:]]); note('out@' + k, pr[1:n])
        part('round@' + k, '', ear(x, y0, y1, out, r, r * 1.25))
        part('square@' + k, '', move(prism(round_([(x - 1.6, y0 + 1), (x + out - 1, y0 + out + .5), (x + out, y0 + out + 2), (x + out, y1 - out * .75), (x + out - 1, y1 - out * .55), (x - 1.6, y1 + out * .45), (x - 1.6, y1 - r * 1.7), (x + out - r * 1.9, y1 - out - r * .4), (x + out - r * 1.9, y0 + out + r * 1.6), (x - 1.6, y0 + r * 3.4)], 1), -r, r, .8, 2), 0, 0, 0))
    part('rim', '#2f5fa8', ringof(15.8, 1.35, 27.2, 80, 12))
    c = [coil(8, 9, 2.6, 3.1, 1.6, 1, .1), lathe([(9.6, -2), (9.6, 1), (5, 6.5), (1, 9)], 24)]
    part('cream', '#fff6e6', c, clay=.34, soft=3, keep=1500, floor=-1.4)
    m = [turn(turn(box(-3, -2.2, -3, 3, 3.2, 3, 1.1), yw, 'Y'), t, 'X') for yw, t in ((10, 6), (50, -8), (-25, 5), (70, 0))]
    for o, (x, z, y) in zip(m, ((-4.2, -2.4, .3), (3.6, -3.4, .2), (.4, 4.6, 0), (.2, -.6, 3.2))): move(o, x, y, z)
    part('marsh', '#ffffff', m)
    part('biscuit', '#c98a4b', turn(slab(rect(7, 24, 0, 0, 1.4), 0, 2.6, .8), 58, 'X'))


# -------------------------------------------------------------- ice cream
@prop
def icecream():
    def waffle(r0, r1, y0, y1, n=12, d=.8):  # two families of spiral ridges
        rows = 60; seg = 144; prof = []
        def w(a, y, r):
            t = (y - y0) / (y1 - y0); u = n * a / TAU + t * n * .42; v = n * a / TAU - t * n * .42; g = max(1 - abs((u % 1) - .5) * 2 * 2.6, 0) if 0 else 0
            e = min(abs((u % 1) - .5), abs((v % 1) - .5)); return r + d * (1 - min(max(e - .045, 0) / .1, 1)) - .25
        return lathe([(r0 + (r1 - r0) * i / rows, y0 + (y1 - y0) * i / rows) for i in range(rows + 1)], seg, wave=w)
    part('waffle', '#d99a4e', waffle(4.4, 13.4, 0, 36), lathe([(12.4, 33), (13.6, 34.4), (14.6, 36.6), (14.4, 38.2), (13.4, 38.8), (11, 38.4), (10, 36)], 72), keep=5200)
    part('wafer', '#e3ae66', lathe([(9.2, 0), (9.8, .5), (10.8, 14), (10.8, 15), (14.2, 19), (14.6, 20), (14.6, 25.4), (14, 26.2), (11, 26)], 72), [turn(box(-.7, 1.2, 9.6, .7, 14, 11.2, .3), 360 * i / 16, 'Y') for i in range(16)], [turn(box(-.6, 20, 13.8, .6, 25, 15.1, .3), 360 * i / 20, 'Y') for i in range(20)])
    part('tub', '#ff8fb0', lathe([(9.4, 0), (10, .5), (14.2, 21), (15, 21.8), (15, 23), (14.2, 23.6), (11, 23.4)], 80))
    part('tubband', '#ffffff', lathe([(10, 7), (11.75, 7.2), (13.2, 14.6), (11, 14.8)], 80))
    part('stand', '#8a5a3a', lathe([(14.4, 0), (15, .7), (15, 2.6), (14, 3.6), (9.6, 5), (7.6, 9), (7.4, 15), (9.2, 21), (9.6, 23), (8.8, 23.8), (4, 23.6)], 72, soft=0))
    part('spoon', '#7cc4f2', turn(slab(smooth([(-1.2, 0), (-1.2, 18), (-3, 23), (-2.8, 28), (0, 30.4), (2.8, 28), (3, 23), (1.2, 18), (1.2, 0)], 4), -.9, .9, .6), 62, 'X'))
    # one scoop: y = 0 where it meets the cone (radius 13)
    ruffle = lambda a, y, r: r * (1 + (.035 * math.sin(9 * a) + .03 * math.sin(14 * a + 1.3) + .02 * math.sin(23 * a)) * max(0, 1 - abs(y - 1.6) / 3.2))
    sc = [lathe([(9.5, -6), (12.6, -1.8), (15.4, .9), (15.6, 2.2), (14.4, 3.6), (13.7, 5.4), (13.2, 8), (11.6, 11.8), (8.6, 14.8), (4.6, 16.6), (0, 17.2)], 96, wave=ruffle, soft=3)]
    s = clay_(sc, .4, 2, 9000, -5.5); ripple(s, .35, 3.4, 3); part('scoop', '#ffb3ca', thinned(s, 2400))
    part('soft', '#fff3dc', coil(10.4, 24, 4.3, 4.2, 1.4, 1.1, .02, p=1.12), lathe([(9.5, -5.6), (12, -1.6), (11, 3), (7.6, 12), (3, 22), (.6, 26)], 40), clay=.4, soft=3, keep=2800, floor=-5.2)
    # toppings for the top scoop (its top is y = 17.2 over the cone)
    top = Over(lathe([(13.2, 8), (11.6, 11.8), (8.6, 14.8), (4.6, 16.6), (0, 17.2)], 72, soft=3))
    drip = lambda a: 6.2 + 3.1 * math.sin(3 * a + .6) + 1.9 * math.sin(5 * a) + 1.2 * math.sin(8 * a + 2)
    prof = [(13.55, 7.6), (13.15, 9.6), (12.1, 12.1), (9.1, 15.3), (5, 17.3), (0, 18)]
    P = spline([(r, y, 0) for r, y in prof], 6); seg = 96; v = []; f = []; rows = 16
    def pt(a, t, off):  # t 0 rim .. 1 top
        low = 7.4 + 3.4 - drip(a) * .5 + 0; k = (1 - t) * 0; yy = low + (18 - low) * (t ** .8); 
        for i in range(len(P) - 1):
            if P[i + 1][1] >= yy: u = (yy - P[i][1]) / max(P[i + 1][1] - P[i][1], 1e-6); r = P[i][0] + (P[i + 1][0] - P[i][0]) * max(u, 0); break
        else: r = 0
        r = max(r, .02) if t < 1 else .02
        return (max(r - off, .02) * math.sin(a), yy - (off * .8 if t > .5 else 0), max(r - off, .02) * math.cos(a))
    for off, rng in ((0, range(rows + 1)), (1.8, range(rows, -1, -1))):
        for k in rng: v += [pt(TAU * i / seg, k / rows, off if k else off) for i in range(seg)]
    R = 2 * (rows + 1)
    for k in range(R):
        for i in range(seg): j = (i + 1) % seg; q = (k + 1) % R; f.append([k * seg + i, k * seg + j, q * seg + j, q * seg + i])
    part('sauce', '#5a2f1c', outward(obj(v, f)), clay=.32, soft=2, keep=1700, floor=False)
    part('sprinkles', '#ff5f8f', sprinkles(top, spots(26, 11.2, 4), 3)); part('sprinkles2', '#4db3f0', sprinkles(top, spots(26, 11.4, 9), 8))
    part('cherry', '#d8232f', move(ball(0, 0, 0, 3.6, 1, .94, 1, 28), 0, 20.2), ); part('stem', '#5c7a2e', rod([(0, 22.6, 0, .75), (.5, 26, 0, .7), (2.2, 29.5, 0, .75)], 10, 4))
    part('wafers', '#e3ae66', [turn(move(slab(rect(6.5, 17, 0, 0, .8), -1.1, 1.1, .4), 0, 0, 0), 72, 'X')], [move(turn(box(-3.3, y, .9, 3.3, y + .7, 1.5, .1), -18, 'X'), 0, 0, 0) for y in (-4, -1, 2, 5)])
    note('wafers', [5.4, 19, -3])
    fl = [rod([(0, 13, 0, 2.2), (0, 27, 0, 2.2)], 24, 0)]; part('flake', '#6b3f24', minus(lathe([(1.9, 12), (2.3, 12.4), (2.3, 27), (1.9, 27.4)], 40, wave=lambda a, y, r: r * (1 + .1 * math.sin(7 * a)))))


# -------------------------------------------------------------- donut
@prop
def donut():
    def torus(R, r, squash, f=lambda a: 1, n=96, m=28, top=None, lift=0):
        v = []; F = []
        for i in range(n):
            a = TAU * i / n; k = f(a)
            for j in range(m): b = TAU * j / m; q = R * k + (r + lift) * math.cos(b); v.append((q * math.sin(a), 5.2 + (r + lift) * squash * math.sin(b), q * math.cos(a)))
        for i in range(n):
            for j in range(m): F.append([i * m + j, ((i + 1) % n) * m + j, ((i + 1) % n) * m + (j + 1) % m, i * m + (j + 1) % m])
        return outward(obj(v, F))
    def skin(R, r, squash, edge, n=128, m=20, th=1.1, f=lambda a: 1):  # icing: a shell over the top half with a wavy rim. edge(a, side) -> angle below the equator, degrees
        v = []; F = []
        for i in range(n):
            a = TAU * i / n; b0, b1 = math.radians(-edge(a, 0)), math.pi + math.radians(edge(a, 1)); ring = []
            for off, rng in ((th, range(m + 1)), (-1.2, range(m, -1, -1))):
                for j in rng:
                    b = b0 + (b1 - b0) * j / m; e = min(j, m - j) / 2.0; o = off if off < 0 else off * min(1, math.sqrt(max(0, 1 - (1 - min(e, 1)) ** 2)) + .05); q = R * f(a) + (r + o) * math.cos(b); ring.append((q * math.sin(a), 5.2 + (r + o) * squash * math.sin(b), q * math.cos(a)))
            v += ring
        M = 2 * (m + 1)
        for i in range(n):
            for j in range(M): F.append([i * M + j, ((i + 1) % n) * M + j, ((i + 1) % n) * M + (j + 1) % M, i * M + (j + 1) % M])
        return outward(obj(v, F))
    hf = lambda a: 1.03 - .27 * max(0, math.cos(a - math.pi)) ** 6 * 1.0 + .06 * math.cos(2 * a)
    heartf = lambda a: (.78 + .34 * abs(math.sin(a)) ** .8 + .16 * max(0, -math.cos(a)) ** 3 - .02) if 1 else 1
    shapes = dict(ring=(14, 8, .86, lambda a: 1), fat=(13, 9.4, .84, lambda a: 1), square=(14, 7.6, .86, lambda a: min(1 / max(abs(math.cos(a)), abs(math.sin(a))), 1.2) ** .8))
    for k, (R, r, q, f) in shapes.items():
        part('dough@' + k, '#dd9f58', grounded(torus(R, r, q, f)), keep=2600)
        part('smooth@' + k, '#ff8fb0', skin(R, r, q, lambda a, s: -6, f=f))
        part('drip@' + k, '#ff8fb0', skin(R, r, q, lambda a, s: 4 + 13 * max(0, math.sin((6 if s == 0 else 4) * a + s)) ** 1.5 + 5 * math.sin(3 * a + 1) - 6, f=f))
        T = Over(torus(R, r, q, f, lift=1.0)); rs = [x for x in spots(90, R + r, 6, 1.9) if abs(math.hypot(*x) - R * f(math.atan2(x[0], x[1]))) < r * .62]
        part('sprinkles@' + k, '#ffffff', sprinkles(T, rs[::2], 2)); part('sprinkles2@' + k, '#4db3f0', sprinkles(T, rs[1::2], 7))
        zz = []; n = 26
        for i in range(n):
            a = TAU * i / n; o = (.62 if i % 2 else -.62) * r; e = R * f(a) + o; zz.append((e * math.sin(a), e * math.cos(a)))
        part('drizzle@' + k, '#ffffff', T.line(zz + zz[:1], .8, .1, 6))
        nuts = [T.on(turn(ball(0, 0, 0, 1.1, 1.3, .8, 1, 8), 40 * i, 'Y'), x, z, 0) for i, (x, z) in enumerate(rs[:44])]; part('nuts@' + k, '#f3d9a4', [o for o in nuts if o])
    # a cruller: ropes twisted round the ring
    n, m = 168, 26; v = []; F = []
    for i in range(n):
        a = TAU * i / n
        for j in range(m): b = TAU * j / m; r = 7.6 * (1 + .13 * math.cos(6 * b + 9 * a) - .02); q = 14 + r * math.cos(b); v.append((q * math.sin(a), 5.2 + r * .86 * math.sin(b), q * math.cos(a)))
    for i in range(n):
        for j in range(m): F.append([i * m + j, ((i + 1) % n) * m + j, ((i + 1) % n) * m + (j + 1) % m, i * m + (j + 1) % m])
    part('dough@twist', '#dd9f58', grounded(outward(obj(v, F))), keep=5200)


# -------------------------------------------------------------- apple
@prop
def apple():
    S = dict(round=[(0, 0), (4, 0), (8.6, 0), (11.6, 3.6), (14.4, 8.6), (15.8, 15), (15.2, 21.4), (12, 26.2), (8, 27.8), (4.4, 27), (1.8, 24.4), (0, 23.4)],
             tall=[(0, 0), (4, 0), (7.4, 0), (9.6, 3.4), (11.8, 10), (14, 19), (14.4, 26), (11.8, 31), (8, 32.6), (4.4, 31.8), (1.8, 29), (0, 28)],
             pear=[(0, 0), (4, 0), (9, 0), (12.4, 3.6), (14.8, 9), (14.4, 15), (11.2, 21.4), (8.2, 27), (7, 32.4), (5, 35.4), (2, 36.2), (0, 35.6)])
    for k, pr in S.items():
        lob = {'round': 5, 'tall': 5, 'pear': 3}[k]; H = max(p[1] for p in pr)
        o = lathe(pr, 72, soft=5, wave=lambda a, y, r: r * (1 + .028 * math.cos(lob * a) * (1 if k != 'pear' else .3) * abs(y / H - .45) * 2)); grounded(o, .5); move(o, 0, -.5)
        part('fruit@' + k, '#d8343f' if k != 'pear' else '#a9c44a', o, keep=3600)
        b = clay_([o], .5, 1, 9000); y = {'round': 16, 'tall': 19, 'pear': 12}[k]; X = {'round': 17.2, 'tall': 16.4, 'pear': 16.4}[k]
        bites = [ball(X + dx, y + dy, dz, 5.4, seg=28) for dx, dy, dz in ((0, 4.2, 0), (.2, -3.2, 1), (.6, .8, 5), (.6, .8, -5), (-1.4, .6, 0))]
        part('bitten@' + k, '#d8343f' if k != 'pear' else '#a9c44a', thinned(minus(copy(b), *bites), 3600))
        B = [(X + dx, y + dy, dz) for dx, dy, dz in ((0, 4.2, 0), (.2, -3.2, 1), (.6, .8, 5), (.6, .8, -5), (-1.4, .6, 0))]
        def lump(r):
            u = ball(*B[0], r, seg=28)
            for c in B[1:]: bool_(u, ball(*c, r, seg=28), 'UNION')
            return u
        inner = tf(copy(b), lambda x, yy, z: (x * .97, yy, z * .97)); part('flesh@' + k, '#fff1cf', bool_(minus(lump(6.4), lump(5.0)), inner, 'INTERSECT'), keep=1500)
        note('top@' + k, pr[-1][1] - .5); note('side@' + k, [X - 7, y])
    part('stem', '#6b4426', rod([(0, -1.5, 0, 1.15), (.3, 3.5, 0, .95), (1.7, 8, 0, 1.2)], 12, 5))
    lf = leaf(13, 7); part('leaf', '#5fa33f', tf(puff(lf, 1.0, .5, back=1.0), lambda x, y, z: (x * .74 - z * .67 + .3, 2.4 + x * .67 + z * .74, y)))
    part('worm', '#8fce4a', rod([(-2.5, -1, 0, 1.9), (1.5, .8, 0, 2), (4.4, 4, 0, 2.05), (4.9, 8, 0, 2.2)], 18, 6)); part('wormeyes', '#2f3340', ball(6.6, 9.1, 1, .6, seg=10), ball(6.6, 9.1, -1, .6, seg=10))
    for k, pr in S.items():
        if k == 'pear': continue
        H = max(p[1] for p in pr); q = [p for p in pr if p[1] >= H * .3 or p[0] < 9 and p[1] > H / 2]; e = lathe(pr, 96, soft=5, wave=lambda a, y, r: r + .9)
        cutp = lambda a: H * .5 + 2.4 * math.sin(4 * a) + 1.6 * math.sin(7 * a + 1); n = 96
        lid = outward(obj([(30 * math.sin(TAU * i / n) , cutp(TAU * i / n) if yy else H + 9, 30 * math.cos(TAU * i / n)) for yy in (1, 0) for i in range(n)] + [(0, H * .5, 0), (0, H + 9, 0)], [[i, (i + 1) % n, n + (i + 1) % n, n + i] for i in range(n)] + [[2 * n, (i + 1) % n, i] for i in range(n)] + [[2 * n + 1, n + i, n + (i + 1) % n] for i in range(n)]))
        bool_(e, lid, 'INTERSECT'); part('dip@' + k, '#8a4b1f', move(e, 0, -.5), clay=.42, soft=2, keep=1900, floor=False)
    part('stick', '#f0ddb4', lathe([(1.5, -8), (1.5, 17), (1.1, 17.6)], 20))


# -------------------------------------------------------------- cupcake
@prop
def cupcake():
    pl = lambda n, d: (lambda a, y, r: r + d * (abs(((n * a / TAU) % 1) - .5) * 4 - 1))
    part('pleated', '#4db3f0', lathe([(10, 0), (13.6, 15), (13.2, 15.6), (11, 15.4)], 144, wave=lambda a, y, r: r + (.7 if r > 9.9 and r != 11 else 0) * (abs(((24 * a / TAU) % 1) - .5) * 4 - 1)))
    tw = 140; part('tulip', '#8a5a3a', lathe([(10, 0), (12, 8), (13.6, 14), (15.4, 18.4), (14.2, 18.4), (12.4, 14), (12, 13)], tw, wave=lambda a, y, r: r + (.35 * math.sin(16 * a) if r > 9.9 else 0)))
    part('mini', '#fff1cf', lathe([(10.4, 0), (11, .6), (13, 13), (13.8, 13.8), (13.8, 15.4), (13.2, 16), (11, 15.8)], 72))
    part('stripes', '#ff5f8f', [turn(tf(box(-1.1, .3, 0, 1.1, 13, 1, 0), lambda x, y, z: (x * (1 + y * .015), y + .2, 10.0 + z * 1.55 + y * .165)), 360 * i / 14, 'Y') for i in range(14)])
    part('cake', '#c98a4b', lathe([(11, 13), (13, 14.8), (14.2, 16.4), (13.8, 18), (10, 19.4), (0, 19.8)], 72, soft=3))
    part('swirl', '#ff9dc0', coil(10.2, 17.5, 3.4, 4.5, 20.2, 1.2, .02, p=1.08), lathe([(10, 16), (13, 18.6), (11.4, 22), (7, 30), (2, 37), (.4, 40)], 40), clay=.42, soft=3, keep=2800, floor=16.6)
    part('dome', '#ff9dc0', lathe([(9, 16.6), (12.6, 17.6), (15, 19.8), (15.2, 21.6), (14, 25), (11.4, 28.4), (7, 31), (0, 32)], 96, soft=4, wave=lambda a, y, r: r * (1 + .025 * math.sin(9 * a) * max(0, 1 - abs(y - 20.5) / 3))))
    ro = []
    for R, n, y, s in ((9.6, 9, 19.6, 1), (5.4, 6, 23, .95), (0, 1, 26, 1)):
        for i in range(n): a = TAU * (i + .5 * (R < 6)) / n; ro.append(move(turn(lathe([(3.4 * s, -4), (4.6 * s, 0), (4.4 * s, 2), (2.6 * s, 4.4), (.4, 6.4)], 42, wave=lambda b, y, r: r * (1 + .1 * math.sin(6 * b + y * .7)), soft=3), 40 * i, 'Y'), R * math.sin(a), y, R * math.cos(a)))
    part('roses', '#ff9dc0', ro, lathe([(9, 16.4), (12.4, 18), (11, 22), (6, 25), (0, 26)], 40), clay=.4, soft=2, keep=3400, floor=16.8)
    for k, pr in dict(swirl=[(13.8, 20), (12.4, 24), (9, 30), (5, 35), (2, 39)], dome=[(15, 20.6), (14, 25), (11.4, 28.4), (7, 31), (0, 32)], roses=[(14, 20), (12, 25), (8, 28.6), (4, 31), (0, 32)]).items():
        T = Over(MADE[k]); part('sprinkles@' + k, '#ffffff', sprinkles(T, spots(24, 12.6, 5), 3)); part('sprinkles2@' + k, '#4db3f0', sprinkles(T, spots(24, 12.4, 12), 4))
    part('cherry', '#d8232f', ball(0, 2.6, 0, 3.7, 1, .94, 1, 28)); part('cstem', '#5c7a2e', rod([(0, 4.8, 0, .75), (.5, 8.4, 0, .7), (2.2, 12, 0, .75)], 10, 4))
    part('candle', '#7cc4f2', lathe([(1.7, -4), (1.7, 11), (1.3, 11.5)], 40, wave=lambda a, y, r: r)); part('candlestripe', '#ffffff', [rod([(1.42 * math.sin(a + p), y, 1.42 * math.cos(a + p), .5) for a, y in [(i * .42, -2 + i * .5) for i in range(26)]], 6, 0) for p in (0, math.pi)]); part('flame', '#ffb02e', lathe([(.8, 10.6), (1.9, 13), (1.7, 14.6), (.2, 18.6)], 28, soft=4))
    part('star', '#ffcf3f', move(prism(round_(star(5, 6.4, 3), .6), -1.3, 1.3, .6), 0, 6.2)); part('heart', '#e8364f', move(prism(heart(5.6, 48), -1.4, 1.4, .8), 0, 5.4))
    part('straw', '#e8364f', turn(lathe([(1.5, -6), (1.5, 18), (.9, 18)], 24), 18, 'Z', (0, 0, 0)))


# -------------------------------------------------------------- lollipop (drawn standing, prints on its back, so z = 0 is flat)
@prop
def lollipop():
    def half(poly, h, back=0): o = puff(poly, h, .42, back=0); return o
    A = dict(round=circle(14, 64), heart=[(x, y - 1) for x, y in heart(14, 64)], star=smooth(round_(star(5, 16.5, 9.4), 2, 2), 2), flower=[((12.4 + 2.2 * math.cos(6 * a)) * math.sin(a), (12.4 + 2.2 * math.cos(6 * a)) * math.cos(a)) for a in [-TAU * i / 72 for i in range(72)]])
    for k, p in A.items():
        o = move(half(p, 4.6), 0, 0, .02); o = tf(o, lambda x, y, z: (x, y, max(z, 0) + (1.4 if z > .01 else 0))); T = Over(o, axis='z'); part('candy@' + k, '#ff6f9c', prism(p, 0, 1.6, 0), o)
        ins = inpoly(shrunk(p, .93)); L = []
        for s in range(3):
            run = []
            for i in range(80):
                r = .6 + i * .245; a = i * .16 + s * TAU / 3; q = (r * math.cos(a), r * math.sin(a) - (0 if k != 'heart' else .5))
                if r < 20 and ins(*q): run.append(q); continue
                if len(run) > 3: L.append(T.line(run, 1.05, .12, 2, 8))
                run = []
        part('swirl@' + k, '#ffffff', L)
        dots = [T.on(ball(0, 0, 0, 1.5, 1, 1, .6, 14), x, y, .1) for x, y in spots(16, 13, 3, inside=inpoly(shrunk(p, .82)))]; part('dots@' + k, '#ffffff', [q for q in dots if q])
        st = []
        for x in (-10.5, -6.3, -2.1, 2.1, 6.3, 10.5):
            seg = [(x + y * .25, y) for y in np.linspace(-15, 15, 40) if inpoly(shrunk(p, .94))(x + y * .25, y)]
            if len(seg) > 4: st.append(T.line(seg[::3] + seg[-1:], .95, .1, 2, 8))
        part('stripes@' + k, '#ffffff', st); note('low@' + k, min(q[1] for q in p))
    part('stick', '#fff8ea', minus(rod([(0, -46, 1.7, 2.1), (0, -4, 1.7, 2.1)], 20, 0), plainbox(-9, -60, -9, 9, 9, 0)))
    w = [puff(smooth([(0, 0), (6, 4.2), (10, 3), (9.4, -2.6), (5, -3.4)], 5), 3, .5)]; bw = both(w[0]) + [ball(0, 0, .8, 2.4, 1, 1, .9, 18), puff(round_([(-1, -1), (-6, -11), (-3.4, -10), (-1.8, -12), (1, -2)], .4), 2.2, .4), puff(round_([(1, -1), (6, -11), (3.4, -10), (1.8, -12), (-1, -2)], .4), 2.2, .4)]
    part('bow', '#8a5be0', [minus(q, plainbox(-30, -30, -9, 30, 30, 0)) for q in bw])


# -------------------------------------------------------------- cookie (lying on the bed)
@prop
def cookie():
    man = smooth([(-3.4, 5.6), (-6.4, 9.2), (-5.4, 15), (0, 17.6), (5.4, 15), (6.4, 9.2), (3.4, 5.6), (8, 4.6), (13.8, 5.6), (15.6, 2.6), (13.6, -.4), (7.4, -1), (6.4, -5), (9.4, -12.4), (7.6, -16.4), (3.6, -15.6), (0, -8), (-3.6, -15.6), (-7.6, -16.4), (-9.4, -12.4), (-6.4, -5), (-7.4, -1), (-13.6, -.4), (-15.6, 2.6), (-13.8, 5.6), (-8, 4.6)][::-1], 4)
    A = dict(round=[((15 + .35 * math.sin(7 * a) + .3 * math.sin(11 * a + 1)) * math.cos(a), (15 + .35 * math.sin(7 * a) + .3 * math.sin(11 * a + 1)) * math.sin(a)) for a in [TAU * i / 72 for i in range(72)]], heart=[(x, y - 1) for x, y in heart(15.5, 60)], star=smooth(round_(star(5, 17.5, 10.4), 2.4, 2), 2), man=man[::-1])
    for k, p in A.items():
        if sum(p[i - 1][0] * p[i][1] - p[i][0] * p[i - 1][1] for i in range(len(p))) < 0: p = p[::-1]
        b = [slab(p, 0, 2.6, .7), up(move(puff(p, 2.3 if k != 'man' else 1.8, .4), 0, 0, 2.4))]
        o = clay_(b, .36, 2, 14000); ripple(o, .3, 2.6, 2) if k == 'round' else 0; grounded(o, .15); move(o, 0, -.15); o = thinned(o, 3000); part('dough@' + k, '#d9a05b' if k != 'man' else '#b0703a', o)
        part('between@' + k, '#d9a05b' if k != 'man' else '#b0703a', slab(shrunk(p, .97), 1.2, 5.2, .2))
        cuts = [up(prism(circle(4.2, 24, x, y), -3, 20, 0)) for x, y in ((13.2, -9.4), (17, -4.6), (8.4, -13.8), (15, -14))]; part('bitten@' + k, '#d9a05b' if k != 'man' else '#b0703a', thinned(minus(copy(o), *cuts), 3000))
        T = Over(o); ins = inpoly(shrunk(p, .84)); bite = lambda x, y: all(math.hypot(x - a, y - b) > 6.2 for a, b in ((13.2, -9.4), (17, -4.6), (8.4, -13.8), (15, -14)))
        ch = spots(14 if k != 'man' else 10, 16, 8, 4.6, lambda x, z: ins(x, -z) and bite(x, -z)); part('chips@' + k, '#4a2a1a', [q for q in (T.on(turn(ball(0, 0, 0, 1.7, 1.1, .8, .9, 12), 50 * i, 'Y'), x, z, 0) for i, (x, z) in enumerate(ch)) if q])
        ic = shrunk(p, .82) if k != 'man' else None
        if ic: part('icing@' + k, '#ffb3ca', up(move(puff(ic if k != 'round' else [((12 + .7 * math.sin(6 * a) + .5 * math.sin(9 * a)) * math.cos(a), (12 + .7 * math.sin(6 * a) + .5 * math.sin(9 * a)) * math.sin(a)) for a in [TAU * i / 60 for i in range(60)]], 2.4, .22, back=1), 0, 0, 3.5)))
        else:
            zig = lambda x0, y0, x1, y1, n: [(x0 + (x1 - x0) * i / n + (y1 - y0) * (.055 if i % 2 else -.055), -(y0 + (y1 - y0) * i / n) + (x1 - x0) * (.055 if i % 2 else -.055)) for i in range(n + 1)]
            part('icing@man', '#ffffff', T.line([(-13.4, -.4), (-12.2, -2.2), (-13.2, -4.6)], .6), T.line([(13.4, -.4), (12.2, -2.2), (13.2, -4.6)], .6), T.line([(-7.6, 11.4), (-5.8, 13), (-4, 11.6)], .6), T.line([(7.6, 11.4), (5.8, 13), (4, 11.6)], .6), T.line([(-2.6, -9.6), (0, -8.2), (2.6, -9.6)], .55))
        T2 = Over(o, *([slab(shrunk(p, .7), 0, 5.7, 0)] if ic else [])); sp = spots(26, 13, 5, 2.4, lambda x, z: inpoly(shrunk(p, .72))(x, -z) and bite(x, -z)); part('sprinkles@' + k, '#e8364f', sprinkles(T2, sp[::2], 1)); part('sprinkles2@' + k, '#4db3f0', sprinkles(T2, sp[1::2], 2))
        fy = 11 if k == 'man' else 2; gx = 2.2 if k == 'man' else 4.4; e = 1.0 if k == 'man' else 1.7
        T3 = T if not ic else T2; part('face@' + k, '#2f3340', T3.on(ball(0, 0, 0, e, 1, .7, 1.15, 16), -gx, -fy, 0), T3.on(ball(0, 0, 0, e, 1, .7, 1.15, 16), gx, -fy, 0), T3.line([(-gx * .9, -fy + e * 2.2), (0, -fy + e * 3.3), (gx * .9, -fy + e * 2.2)], e * .42, 0))
        if k == 'man': part('buttons', '#e8364f', [T.on(ball(0, 0, 0, 1.1, 1, .8, 1, 14), 0, z, 0) for z in (-3.4, .6, 4.6)])
