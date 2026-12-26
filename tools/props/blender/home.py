"""Things from the house. Guitar, camera and boombox are drawn standing and facing z; they print on their backs, so z = 0 is flat."""
from propkit import *
flatback = lambda *o: [minus(q, plainbox(-200, -200, -60, 200, 200, 0)) for q in flatlist(o)]


@prop
def book():
    # shut, lying down: 30 wide (x), 40 long (z), 9 high. The spine is at x = -15.
    def cover(y0, y1): return box(-15.6, y0, -20, 15.4, y1, 20, .5)
    spine = prism(smooth([(-15, .1), (-16.6, .8), (-17.6, 4.5), (-16.6, 8.2), (-15, 8.9), (-13.4, 8.4), (-13.4, .6)], 4), -20, 20, .5)
    part('cover', '#3866d0', cover(0, 1.6), cover(7.4, 9), spine)
    pg = [(-14, 1.3), (14.7, 1.3), (14.2, 2.2), (13.8, 4), (13.8, 5.4), (15.1, 7.1), (15.1, 7.8), (-14, 7.8)]; pages = prism(pg, -18.6, 18.6, 0)
    def flare(x, y, z): return x, y, math.copysign(18.0 + 2.1 * (abs(y - 4.5) / 3.3) ** 2, z)
    part('pages', '#fff6ea', tf(pages, flare)); part('lines', '#e2d3b6', [prism([(13.2, y), (14.05, y), (14.05, y + .35), (13.2, y + .35)], -17.6, 17.6, 0) for y in (2.9, 4.1, 5.3, 6.5)], [box(-13, y, s * 18.0 - .5, 13.4, y + .35, s * 18.0 + .55, 0) for y in (2.9, 4.1, 5.3, 6.5) for s in (-1, 1)])
    part('bands', '#f0b93a', [prism([(-13.4, 0), (-16.4, 0), (-17.7, 1.5), (-18.1, 3), (-18.2, 4.5), (-18, 6.2), (-17.2, 8), (-16, 9), (-14.6, 9.3), (-13.4, 8.8)], z - 1, z + 1, .2) for z in (-13, -5, 5, 13)])
    part('corners', '#f0b93a', [tf(prism([(-.4, -.4), (6.4, -.4), (-.4, 6.4)], 0, 1.1, .25), lambda x, y, z, s=s: (15.4 - x, 8.6 + z, s * (20 - y))) for s in (-1, 1)])
    part('frame', '#f0b93a', up(minus(prism(rect(22, 32, 0, 0, 1), 0, .9, .2), prism(rect(20, 30, 0, 0, .6), -2, 5, 0)))); part('clasp', '#f0b93a', box(12, 8.6, -2.6, 16.6, 9.9, 2.6, .5), box(15.2, 0, -2.6, 16.8, 9.8, 2.6, .5), box(12, 0, -2.6, 16.6, 1, 2.6, .3), move(ball(0, 0, 0, 1.2, .8, 1, 1, 14), 17, 5, 0))
    part('ribbon', '#d8343f', tf(prism([(-1.3, 0), (1.3, 0), (1.3, 9), (0, 7.4), (-1.3, 9)], 0, 1.0, .2), lambda x, y, z: (x + 5, z, y + 17.6)))
    # open: 60 wide, pages rise from the fold
    part('cover@open', '#3866d0', box(-31, 0, -20.6, 31, 1.6, 20.6, .5)); hump = [(0, 2.4), (2.6, 5.2), (7, 7.6), (13, 8), (20, 6.6), (28.4, 4.4), (29.6, 1.3), (0, 1.3)]; hp = [(x, y) for x, y in spline(hump[:6], 6)] + [(29.4, 1.3), (-.1, 1.3)]; pp = prism(hp, -19, 19, 0); part('pages@open', '#fff6ea', both(pp), keep=1200); T = Over(MADE['pages@open']); L = []
    for s in (-1, 1):
        for i in range(8):
            if s < 0 and i > 2: continue
            z = -14 + i * 4; L.append(T.line([(s * 5, z), (s * 12, z), (s * (25 if i % 3 != 2 else 17), z)], .42, 0, 6, 6))
    part('writing', '#8d94a3', L); part('picture', '#d8343f', [T.on(tf(puff(heart(6.4, 50), 1.5, .35, back=.8), lambda x, y, z: (x, z, -y)), -14.6, 6, 0)]); part('starpic', '#ffcf3f', [T.on(tf(puff(round_(star(5, 7, 3.4), .6), 1.5, .35, back=.8), lambda x, y, z: (x, z, -y)), -14.6, 6, 0)]); part('ribbon@open', '#d8343f', T.line([(1.2, -19), (1.8, 0), (1.2, 19)], 1.1, 0, 8, 8), tf(prism([(-1.4, 0), (1.4, 0), (1.4, 8), (0, 6.4), (-1.4, 8)], 0, 1.2, .2), lambda x, y, z: (x + 1.2, z, y + 19.6)))


@prop
def teapot():
    B = dict(round=[(0, 0), (8.4, 0), (9.4, .6), (9.4, 2), (13.8, 6.6), (16.4, 12), (16.2, 18), (12.8, 23), (8.6, 25.4), (0, 25.6)], tall=[(0, 0), (12, 0), (13, .8), (13, 3), (12.4, 12), (11, 22), (9.4, 29), (8.6, 31.4), (0, 31.6)], squat=[(0, 0), (12, 0), (13, .6), (18, 5.4), (19.4, 9.4), (17.8, 14), (12.6, 17.6), (8.6, 19), (0, 19.2)])
    for k, pr in B.items():
        o = lathe(pr, 96, soft=5 if k != 'tall' else 3); part('body@' + k, '#4fb7c4', o, keep=2200); H = pr[-1][1]; note('wall@' + k, [p for p in pr if p[0] > 6]); note('top@' + k, H)
        r = lambda y: next((a[0] + (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) for a, b in zip(pr, pr[1:]) if a[1] <= y <= b[1] and b[1] > a[1]), 9)
        hx, h0, h1 = dict(round=(14.4, 5, 23), tall=(11.4, 6, 25), squat=(16, 1.6, 17.6))[k]; y0 = 4.4 if k == 'squat' else 6; part('handle@' + k, '#4fb7c4', ear(hx, h0, h1, 9.6, 1.9, deep=4)); X = r(y0 + 2)
        # the spout goes up at 45 degrees or steeper
        s = [(-X + 4.4, y0 + .4, 0, 3.2), (-X - 1.2, y0 + 7.6, 0, 3), (-X - 5.4, y0 + 10.4, 0, 2.7), (-X - 8.6, H * .92 if k != 'squat' else H - 1, 0, 2.3)]; o = rod(s, 20, 6); e = Vector(s[-1][:3]); part('spout@' + k, '#4fb7c4', o); note('spout@' + k, [e.x, e.y])
        part('spouttip@' + k, '#f0b93a', move(turn(lathe([(0, -2.8), (2.3, -.9), (3, .1), (3, 1), (2.5, 1.4), (0, 1.4)], 28), 30, 'Z'), e.x + .1, e.y, 0))
        sp = []
        for i in range(24):
            a = i * 2.39996; y = H * (.24 + .5 * i / 24); d = r(y); sp.append((a, y, d))
        body = lathe(pr, 96, soft=5 if k != 'tall' else 3); T = BVHTree.FromPolygons([v.co[:] for v in body.data.vertices], [p.vertices[:] for p in body.data.polygons]); D, F, M = [], [], []
        for a, y, d in sp:
            if abs(math.cos(a)) < .5: continue  # not where spout and handle are
            u = Vector((math.sin(a), 0, math.cos(a))); h = T.ray_cast(Vector((0, y, 0)) + u * 60, -u); m = Matrix.Translation(h[0]) @ Vector((0, 0, 1)).rotation_difference(h[1]).to_matrix().to_4x4()
            def lay(o): 
                for v in o.data.vertices: v.co = m @ v.co
                return o
            D.append(lay(ball(0, 0, 0, 1.6, 1, 1, .45, 14))); F += [lay(move(ball(0, 0, 0, 1.1, 1, 1, .5, 10), 1.35 * math.sin(TAU * j / 5), 1.35 * math.cos(TAU * j / 5), 0)) for j in range(5)]; M.append(lay(ball(0, 0, .3, .85, 1, 1, .7, 10)))
        part('dots@' + k, '#fff6ea', D); part('flowers@' + k, '#ff8fb0', F, keep=2400); part('flowermid@' + k, '#ffd84d', M)
        ys = [H * .3, H * .68]; part('rings@' + k, '#fff6ea', [lathe_ring([(r(y) - 1, y - 1), (r(y - 1) + .3, y - 1), (r(y) + .6, y), (r(y + 1) + .3, y + 1), (r(y) - 1, y + 1)]) for y in ys])
    lid = lambda pr: lathe(pr, 72, soft=4); part('lid@dome', '#4fb7c4', lid([(0, -.6), (9, -.6), (9.4, 0), (9.2, 1), (7, 3.6), (3, 5), (0, 5.2)])); part('lid@flat', '#4fb7c4', lathe([(0, -.6), (9, -.6), (9.6, .2), (9.4, 1.6), (4, 2.6), (0, 2.8)], 72)); note('lids', dict(dome=5, flat=2.6))
    part('knob@ball', '#f0b93a', lathe([(1.6, -.8), (1.7, .4), (2.9, 1.8), (3.2, 3.2), (2.3, 4.9), (0, 5.6)], 32, soft=3)); part('knob@heart', '#e8364f', lathe([(1.8, -.8), (1.6, 1.4), (0, 1.8)], 24), move(puff(heart(4.6, 40), 2, .4, back=2), 0, 5)); part('knob@strawberry', '#e8364f', lathe([(1.8, -.8), (1.8, 0), (3.6, 2), (3.8, 3.6), (2.6, 5.4), (0, 6)], 32, soft=3)); part('knobleaf', '#5fa33f', [turn(tf(ball(0, 0, 0, 1.6, .5, .3, 1.1, 12), lambda x, y, z: (x, y + 5.9 - .09 * (z + 1.5) ** 2, z + 1.4)), 72 * i, 'Y') for i in range(5)], cone(.6, .4, 5, 7.6, 10))
    part('foot', '#f0b93a', lathe([(0, 0), (9.6, 0), (10.4, .5), (10.4, 1.6), (9.4, 2.6), (0, 2.6)], 72)); part('eyes', '#2f3340', both(ball(3.4, 1, 0, 1.3, 1, 1.25, .6, 18)), rod([(-1.6, -1, .1, .4), (0, -1.9, .15, .42), (1.6, -1, .1, .4)], 8, 5)); part('blush', '#ff9aa8', both(ball(5.8, -.8, -.3, 1.3, 1.1, .8, .5, 16)))


@prop
def gift():
    # 26 wide, box 18 high, lid 18..24
    sh = dict(square=rect(26, 26, 0, 0, 1.6), round=circle(14, 72), heart=[(x * 1.0, y * 1.0 + 1) for x, y in heart(15.4, 72)])
    for k, p in sh.items():
        big = [(x * 1.075, y * 1.075) for x, y in p]; part('box@' + k, '#e8364f', slab(p, 0, 18.4, .5)); part('lid@' + k, '#e8364f', slab(big, 19.6, 24, .1), loft(p, big, 17.4, 19.8))
        cutter = lambda poly, y0, y1: slab(poly, y0, y1, .3); sh2 = lambda q: [(x * q, y * q) for x, y in p]; R = []
        for w in (rect(5, 60), rect(60, 5)):
            a = cutter(sh2(1.05), 0, 18.4); R.append(bool_(a, slab(w, -5, 60, 0), 'INTERSECT')); R += [bool_(b, slab(w, -5, 60, 0), 'INTERSECT') for b in (cutter(sh2(1.12), 19.7, 24.7), loft(sh2(1.04), sh2(1.12), 16.8, 19.8))]
        part('cross@' + k, '#ffd84d', R); part('strip@' + k, '#ffd84d', R[0:2])
        T = [(x, y) for x, y in p]; per = [0]
        for i in range(len(T)): per.append(per[-1] + math.dist(T[i], T[(i + 1) % len(T)]))
        dt = []; n = 14 if k != 'round' else 12
        for j in range(n):
            s0 = per[-1] * (j + .5) / n; i = max(i for i in range(len(T)) if per[i] <= s0); a, b = T[i], T[(i + 1) % len(T)]; t = (s0 - per[i]) / (per[i + 1] - per[i]); x, y = a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t; 
            nrm = Vector((b[1] - a[1], -(b[0] - a[0]))).normalized(); 
            if nrm.dot(Vector((x, y))) < 0: nrm = -nrm
            dt.append((x, -y, math.degrees(math.atan2(nrm.x, -nrm.y))))
        part('dots@' + k, '#ffffff', [move(turn(ball(0, 0, 0, 1.5, 1, 1, .5, 14), a, 'Y'), x, h, z) for j, (x, z, a) in enumerate(dt) for h in ((5, 13) if j % 2 else (9,))]); part('stars@' + k, '#ffffff', [move(turn(prism(round_(star(5, 2.1, 1), .2), -.8, .6, .15), a, 'Y'), x, h, z) for j, (x, z, a) in enumerate(dt) for h in ((5, 13) if j % 2 else (9,))], keep=2600)
    # bows: y = 0 sits on the lid
    part('bow@loops', '#ffd84d', both(move(tf(puff(smooth([(0, 0), (2.8, 8), (7.6, 11.8), (12.2, 11.2), (12.2, 6.8), (5, .4)], 6), 2.6, .5, back=2.6), lambda x, y, z: (x, y, z * (1 + x * .05))), 0, 1.4)), ball(0, 2, 0, 2.7, 1, .9, 1.1, 20), [turn(tf(box(0, -.4, -2, 11, 1, 2, .3), lambda x, y, z: (x, y, z * (1 + x * .03))), a, 'Y') for a in (-52, -128)]); rs = []
    for ring, (n, l, lift, w) in enumerate(((8, 9.4, 1.6, 2.4), (7, 6.8, 4, 2.2), (5, 4, 6.4, 2))):
        for i in range(n): rs.append(turn(tf(ball(0, 0, 0, 1, l * .55, 1.7, w, 16), lambda x, y, z: (x + l * .5, y + lift + x * .28, z)), 360 * (i + ring * .5) / n, 'Y'))
    part('bow@rosette', '#ffd84d', rs, cone(4, 2, -.4, 8, 24), keep=2600); part('bow@flower', '#ffd84d', [turn(tf(ball(0, 0, 0, 3.4, 1, .42, .8, 18), lambda x, y, z: (x + 4.4, y + 1.6 + x * .3, z)), 60 * i, 'Y') for i in range(6)], ball(0, 2.6, 0, 2.6, 1, .8, 1, 20), cone(4.4, 3.4, -.3, 2, 24))
    part('tag', '#fff6df', slab(round_([(-3.6, -8), (3.6, -8), (3.6, 1), (1.4, 3.4), (-1.4, 3.4), (-3.6, 1)], .6), 0, 1, .2)); bear = [lathe([(9.4, 16), (9.6, 20), (8.4, 24), (0, 26)], 48), ball(0, 28.6, 0, 7.4, 1, .92, .94, 32), *both(ball(5.4, 34, -.4, 2.9, 1, 1, .7, 20)), *both(ball(7.6, 24.4, 5.6, 2.6, 1, 1.1, 1, 18))]
    part('bear', '#a8703f', clay_(bear, .4, 2, 2200, None)); part('muzzle', '#f4dcb8', ball(0, 26.8, 5.6, 3.2, 1.15, .85, .75, 22), both(ball(5.5, 34, 1.2, 1.6, 1, 1, .5, 14))); part('bearface', '#2f3340', both(ball(2.9, 30, 6.3, .85, 1, 1.15, .6, 14)), ball(0, 28, 7.9, 1.1, 1.2, .8, .7, 14)); part('paper', '#fff1cf', [turn(tf(prism([(-4, 0), (4, 0), (2.4, 7), (0, 9.4), (-3, 6.4)], -.6, .6, .15), lambda x, y, z: (x, 16.6 + y, z + 10.8 + y * .12)), a, 'Y') for a in range(20, 380, 40)])


@prop
def guitar():
    # body around (0, 0), neck up from y = 16, flat behind
    A = dict(acoustic=[(0, -21), (11, -20), (17, -12), (15, -3), (10.6, 3), (12, 9), (9.6, 15.4), (3, 17), (-3, 17), (-9.6, 15.4), (-12, 9), (-10.6, 3), (-15, -3), (-17, -12), (-11, -20)], rock=[(0, -19), (12, -20), (17, -13), (13.6, -4), (12.4, 3), (16.6, 13), (13.6, 18.4), (8.6, 11.6), (3.4, 9.4), (-3.4, 9.4), (-9.6, 13), (-15.4, 21.4), (-18.4, 16), (-14.4, 3), (-15, -5), (-18, -13), (-12, -20)], heart=None, star=None, uke=[(0, -15), (8.4, -14.4), (12, -8), (10.4, -2), (8, 2), (8.8, 7), (6.6, 11.4), (2.6, 12.4), (-2.6, 12.4), (-6.6, 11.4), (-8.8, 7), (-8, 2), (-10.4, -2), (-12, -8), (-8.4, -14.4)])
    A['heart'] = [(x, y - 1) for x, y in heart(19, 72)]; A['star'] = [(x, y - 1) for x, y in round_(star(5, 23, 11.4), 2.6)]
    for k, p in A.items():
        if k not in ('heart', 'star'): p = smooth(p, 6)
        ac = k in ('acoustic', 'uke'); D = 7 if ac else 4.6; part('body@' + k, '#d99a4e', prism(p, 0, D, .7, 3)); part('edge@' + k, '#6b4426', minus(prism([(x * 1.012, y * 1.012) for x, y in p], D - 1.5, D + .5, .25), prism(shrunk(p, .93), D - 9, D + 9, 0))); note('deep@' + k, D)
    part('hole', '#3a2a22', prism(circle(4.4, 44), -1, .4, 0)); part('rosette', '#f4e2bd', minus(prism(circle(5.7, 48), -1, .6, .15), prism(circle(4.3, 40), -3, 5, 0))); part('bridge', '#6b4426', prism(rect(11, 2.6, 0, 0, .6), -1, 1.8, .3)); part('guard', '#ffffff', prism(smooth([(4.4, 4), (8.6, 1), (8.8, -7), (4.6, -9), (4.4, -4), (6.2, 0)], 5), -1, .7, .2)); part('pickups', '#c3cbd6', [prism(rect(10, 3, 0, y, .8), -1, 1.2, .3) for y in (0, 6)]); part('knobs', '#f0b93a', [move(turn(cone(1.5, 1.3, -1, 1.8, 18), 90, 'X'), x, y, 0) for x, y in ((9.4, -7), (10.4, -12), (6, -13.4))])
    # neck: y = 0 at the body, 40 long, head above
    part('neck', '#8a5a3a', prism(rect(5, 48, 0, 17), 0, 4.6, .5)); part('board', '#4a3026', prism(rect(5.2, 47, 0, 16.6), 4, 5.6, .2)); part('frets', '#c3cbd6', [prism(rect(5.2, .7, 0, y), 5, 6, .15) for y in (1, 5.4, 10, 15, 20.4, 26.4, 33, 40)]); part('fretdots', '#fff1cf', [prism(circle(.8, 14, 0, y), 5, 6, .1) for y in (7.6, 17.6, 29.6)])
    part('head@classic', '#8a5a3a', prism(round_([(-2.6, 39), (2.6, 39), (4.6, 43), (4.6, 54), (2, 56), (0, 54.6), (-2, 56), (-4.6, 54), (-4.6, 43)], .8), 0, 4.6, .5)); part('pegs@classic', '#f0b93a', [flatback(rod([(s * 3, y, .8, .9), (s * 6.4, y, .8, .9)], 10, 0), ball(s * 7, y, .8, 1.7, 1, .8, 1, 14)) for s in (-1, 1) for y in (45, 48.6, 52.2)])
    part('head@rock', '#8a5a3a', prism(smooth([(-2.6, 39), (2.6, 39), (3.4, 43), (5.4, 50), (8, 56.6), (4.4, 58), (0, 55), (-4, 47), (-4.4, 42)], 4), 0, 4.6, .5)); part('pegs@rock', '#f0b93a', [flatback(rod([(x + 1, y, .8, .9), (x - 3, y + 1, .8, .9)], 10, 0), ball(x - 3.6, y + 1.2, .8, 1.6, 1, .8, 1, 14)) for x, y in ((-3, 44.6), (-2, 48), (-.2, 51.2), (2, 54.4))]); part('strings', '#fff6df', [box(x - .28, -1, -1.4, x + .28, 0, .32, 0) for x in (-1.65, -.55, .55, 1.65)])


@prop
def drum():
    part('shell', '#d8343f', lathe([(0, 0), (16, 0), (16, 20), (0, 20)], 96)); part('hoop', '#f0b93a', lathe_ring([(14, 0), (16.9, 0), (17.5, .6), (17.5, 2.6), (16, 4), (14, 4)])); part('hooptop', '#f0b93a', lathe_ring([(14, 14.4), (15.9, 14.4), (17.5, 16), (17.5, 19.4), (16.9, 20.4), (15.4, 20.8), (14, 20.8)])); part('skin', '#fff6ea', lathe([(0, 18), (14.6, 18), (14.6, 20.2), (13, 20.6), (0, 21)], 80))
    note('wall', [[16, 0], [16, 20]]); part('cords', '#fff1cf', rod([(16.35 * math.sin(a), 3.4 + 12 * (i % 2), 16.35 * math.cos(a), .7) for i, a in enumerate([TAU * j / 20 for j in range(21)])], 8, 0)); part('tabs', '#8a5a3a', [turn(move(ball(0, 0, 0, 1.5, 1, 1.3, .8, 14), 0, 9.4, 16.2), 36 * i + 9, 'Y') for i in range(10)])
    part('rods', '#c3cbd6', [turn(rod([(0, 2, 16.8, .8), (0, 18, 16.8, .8)], 10, 0), 45 * i, 'Y') for i in range(8)], [turn(move(ball(0, 0, 0, 1.6, .9, 1.7, .8, 12), 0, 9.6, 16.3), 45 * i, 'Y') for i in range(8)])
    part('djembe', '#a8703f', lathe([(0, 0), (9.6, 0), (10, .6), (9, 4), (6.6, 13), (6.6, 17), (10, 22), (14.4, 27.4), (15.4, 33), (15.4, 38), (0, 38)], 96, soft=4), keep=1800); note('dwall', [[9.6, 0], [9, 4], [6.6, 13], [6.6, 17], [10, 22], [14.4, 27.4], [15.4, 33], [15.4, 38]]); part('djembeskin', '#fff6ea', lathe([(0, 36), (15, 36), (15.8, 37), (15.6, 38.6), (13, 39.4), (0, 39.8)], 80)); part('djembecords', '#fff1cf', rod([(q * math.sin(a), y, q * math.cos(a), .7) for i, a in enumerate([TAU * j / 24 for j in range(25)]) for q, y in [((14.2, 26.6) if i % 2 else (15.7, 35.4))]], 8, 0), lathe_ring([(11, 23), (12.4, 24), (14.9, 27), (14.4, 28.2), (12, 28)])); part('djembebands', '#d8343f', lathe_ring([(5, 11.4), (7.2, 11.8), (7.4, 13.6), (7.2, 15.4), (7.6, 17), (5, 17)]), lathe_ring([(6, 3), (9.8, 3), (9.2, 6), (6, 6)]))
    bo = lambda r: lathe([(0, 0), (r * .8, 0), (r * .86, .6), (r, 8), (r, 18), (0, 18)], 72); part('bongo', '#a8703f', move(bo(9.4), -9.2), move(bo(11), 11), box(-4, 5, -3, 4, 12, 3, .8)); note('bongo', [[-9.2, 9.4], [11, 11]]); part('bongohoops', '#c3cbd6', [move(lathe_ring([(r - 1.6, 14.4), (r - .1, 14.4), (r + 1, 15.6), (r + 1, 18), (r + .4, 18.8), (r - 1.6, 18.8)], 72), x) for x, r in ((-9.2, 9.4), (11, 11))]); part('bongoskins', '#fff6ea', [move(lathe([(0, 17), (r - .6, 17), (r - .6, 18.4), (0, 19)], 56), x) for x, r in ((-9.2, 9.4), (11, 11))]); part('bongostripes', '#ffcf3f', [move(lathe_ring([(r - 2, 7), (r + .1, 7), (r + .5, 7.6), (r + .55, 10), (r + .2, 10.6), (r - 2, 10.6)], 72), x) for x, r in ((-9.2, 9.4), (11, 11))])
    stick = lambda: [rod([(-13, .9, 0, 1.0), (10, .9, 0, .9)], 12, 0), ball(11.4, 1.3, 0, 1.9, 1.25, 1, 1, 18)]; part('sticks', '#d9a463', [turn(q, 28, 'Y') for q in stick()], [turn(q, 152, 'Y') for q in stick()])


@prop
def camera():
    # standing in front of us, 44 wide, 28 high; flat behind
    part('body@classic', '#c3cbd6', prism(round_([(-22, 0), (22, 0), (22, 24), (9, 24), (7, 28.6), (-7, 28.6), (-9, 24), (-22, 24)], 2.4), 0, 11, .8, 3)); part('skin@classic', '#2f3340', prism(rect(41, 14.6, 0, 11, 1.4), 9, 11.8, .3)); part('body@instant', '#c3cbd6', prism(rect(38, 34, 0, 17, 5), 0, 9, 1, 3), prism(rect(36, 12, 0, 7.4, 3), 6, 13, 1.4, 3)); part('skin@instant', '#2f3340', prism(rect(27, 1.7, 0, 7.4, .7), 11, 13.5, .2)); part('body@movie', '#c3cbd6', prism(rect(30, 24, 6, 12, 2.4), 0, 11, .8, 3), prism(round_([(-22, 6), (-9, 9), (-9, 18), (-22, 21)], 1), 0, 9, .7), prism(circle(8.4, 48, -.6, 31), 0, 9, .8), prism(circle(6.8, 44, 15, 29.6), 0, 9, .8)); part('skin@movie', '#2f3340', prism(rect(22, 10, 7, 9, 1.4), 9, 11.8, .3), [prism(circle(1.3, 14, x + r * math.cos(TAU * i / 5), y + r * math.sin(TAU * i / 5)), 7, 9.6, .1) for x, y, r in ((-.6, 31, 5), (15, 29.6, 4)) for i in range(5)], prism(circle(1.4, 14, -.6, 31), 7, 9.6, .1), prism(circle(1.2, 14, 15, 29.6), 7, 9.6, .1))
    ln = lambda pr: turn(lathe(pr, 72), 90, 'X')
    part('lens', '#4a4f5e', ln([(0, -3), (9.6, -3), (9.6, 1.6), (9, 2.2), (8.6, 2.2), (8.6, 6), (8, 6.6), (6.4, 6.6), (6.2, 5), (0, 5)])); part('lensring', '#f0b93a', ln([(8, -2), (10.2, -2), (10.2, .6), (9.8, 1.1), (8, 1.1)])); part('glass', '#4d8df0', ln([(0, 3), (6.3, 3), (6.3, 5), (4, 6), (0, 6.4)])); part('shine', '#ffffff', move(ball(0, 0, 0, 1.3, 1, 1, .5, 14), -2.2, 2.2, 5.9), move(ball(0, 0, 0, .7, 1, 1, .6, 12), -.3, 3.7, 5.5)); part('lensheart', '#ff6f9c', prism(heart(5, 44), 3, 6.8, .4)); part('gripring', '#2f3340', turn(lathe([(7, 2.6), (9, 2.6), (9, 5.4), (7, 5.4)], 144, wave=lambda a, y, r: r + (.35 * math.sin(36 * a) if r > 8 else 0)), 90, 'X'))
    part('flash', '#fff6d0', prism(rect(8.6, 4.6, 0, 0, .8), -1.4, 1, .3)); part('flashframe', '#4a4f5e', prism(rect(10.4, 6.4, 0, 0, 1.2), -1.4, .5, .2)); part('button', '#d8343f', prism(rect(6, 4, 0, .6, .8), 0, 8, .6)); part('dial', '#4a4f5e', prism(rect(7.4, 3.6, 0, .4, .6), 0, 9, .5)); part('light', '#d8343f', ball(0, 0, .2, 1.3, 1, 1, .7, 14))
    for i, c in enumerate(('#e8364f', '#ff9a2e', '#ffd84d', '#4fb760', '#3f8ff0')): part('stripe%d' % i, c, prism(rect(2, 1, 0, 0), -1, .5, .1))
    lug = lambda s: minus(prism(round_([(s * 20, 17), (s * 26.4, 17), (s * 26.4, 23), (s * 20, 23)][::s], 1.8), 0, 4, .5), prism(circle(1.5, 20, s * 23.8, 20), -2, 9, 0)); part('lugs', '#8d94a3', lug(1), lug(-1)); part('strap', '#8a5a3a', flatback(rod([(-23.6, 21, 1.6, 1.6), (-27, 31, 1.6, 1.7), (-17, 42, 1.6, 1.8), (0, 45, 1.6, 1.8), (17, 42, 1.6, 1.8), (27, 31, 1.6, 1.7), (23.6, 21, 1.6, 1.6)], 12, 8)), keep=900)
    part('photo', '#ffffff', prism(rect(27, 24, 0, -9, .5), 0, 1.6, .2)); part('photopic', '#7cc4f2', prism(rect(22, 13.6, 0, -13), 1, 2, .15)); part('photohill', '#5fa33f', prism([(-11, -19.8), (11, -19.8), (11, -15.6), (7, -13.4), (3, -16), (-3, -12.6), (-8, -15.4), (-11, -14.4)], 1, 2.4, .1)); part('photosun', '#ffd84d', prism(circle(2, 24, 6, -10.4), 1, 2.3, .15))


@prop
def boombox():
    # 60 wide, 32 high, flat behind
    part('body', '#3866d0', prism(rect(60, 32, 0, 16, 3.4), 0, 11, .9, 3)); part('front', '#2f3340', prism(rect(56, 21.4, 0, 12.6, 2), 9, 11.8, .3))
    ln = lambda pr, seg=64, **k: turn(lathe(pr, seg, **k), 90, 'X'); part('speaker', '#c3cbd6', turn(lathe_ring([(6.6, -2), (9.2, -2), (9.2, .8), (8.6, 1.5), (7.6, 1.5), (6.6, .6)], 64), 90, 'X')); part('cone', '#4a4f5e', ln([(0, -2), (7, -2), (7, .4), (3.2, -.5), (0, -.5)])); part('coneball', '#c3cbd6', ball(0, 0, -.4, 2.7, 1, 1, .62, 24)); part('screws', '#ffffff', [ball(8 * math.cos(a), 8 * math.sin(a), 1.4, .55, 1, 1, .6, 8) for a in [TAU * (i + .5) / 6 for i in range(6)]]); part('grille', '#8d94a3', [prism(rect(2 * math.sqrt(max(1, 64 - y * y)), .9, 0, y), -1, 1.6, .2) for y in (-6, -3.6, -1.2, 1.2, 3.6, 6)])
    part('tapedoor', '#c3cbd6', minus(prism(rect(17, 11.6, 0, 0, 1), -1, 1.4, .3), prism(rect(13.6, 8, 0, 0, .8), .5, 5, 0))); part('tape', '#fff1cf', prism(rect(12.4, 6.8, 0, 0, .5), -1, 1.0, .15)); part('reels', '#2f3340', [minus(prism(circle(1.7, 24, x), 0, 1.6, .15), prism([(x + a, b) for a, b in star(6, .95, .6)], .9, 5, 0)) for x in (-3, 3)], prism(rect(3, 1, 0, 0), 0, 1.4, .1))
    part('keys', '#ffffff', [prism(rect(2.4, 3, -7 + i * 2.8, 0, .4), -1, 1.7, .3) for i in range(6)]); part('dialglass', '#ffe9a8', prism(rect(26, 3.4, 0, 0, .7), -1, .9, .2)); part('dialmarks', '#2f3340', [prism(rect(.6, 1.6 if i % 2 else 2.4, -11 + i * 2.2, 0), 0, 1.3, .05) for i in range(11)]); part('needle', '#d8343f', prism(rect(.8, 3.2, 0, 0), 0, 1.6, .1)); part('knob', '#f0b93a', turn(lathe([(0, -1.5), (2.6, -1.5), (2.6, 1.4), (2.2, 1.9), (0, 1.9)], 72, wave=lambda a, y, r: r + (.12 * math.sin(18 * a) if r > 2.4 else 0)), 90, 'X'), prism(rect(.6, 2, 0, 1.2), 1.5, 2.5, .1))
    part('bars', '#5fc43f', [prism(rect(2, .9, x * 2.6, y * 1.4), -1, 1, .1) for x, n in ((-2, 2), (-1, 4), (0, 3), (1, 5), (2, 3)) for y in range(n)])
    part('handle', '#2f3340', minus(prism(round_([(-22, 28), (22, 28), (22, 44), (-22, 44)], 5), 0, 7, 1), prism(rect(35, 9.2, 0, 35.2, 2), -5, 20, 0))); part('antenna', '#c3cbd6', flatback(rod([(22, 28, 1.4, 1.5), (33, 56, 1.4, 1.3)], 12, 0), ball(33.4, 57, 1.4, 2.1, seg=18))); part('feet', '#4a4f5e', [prism(rect(8, 3, x, -.4, .8), 0, 8, .4) for x in (-20, 20)]); part('buttonstop', '#f0b93a', [prism(rect(4.4, 3, x, 32.4, .8), 0, 8, .5) for x in (-26, 26)])
