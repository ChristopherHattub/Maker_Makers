"""Things on the back and on the head.
Backs: the origin is on the skin of the back, -z points away from the body. spikes, plates and sail are strips that the page bends along the
spine: y is the height over the skin, -z runs down the back from 0 to -30.
Tops: the origin is on the skin at the top of the head (+y up); pairs show the right one. mohawk, tuft and propeller sit on a ball of
radius 14.6 round the origin, and the page fits that ball to the head."""
from mkit import *
from m_bodies import rounded2


# ---------------------------------------------------------------- backs
def plate(q, h, back=None, n=5, v=.36, lines=(), w=.4, deep=.55, thin=None):  # a flat leaf-like shape with sculpted lines on both sides
    o = puff(smooth(q, n) if n else q, h, back=h if back is None else back); S = Skin(o); o = melt(o, v, 2); L = []
    for l in lines:
        for s in (1, -1): L.append([tuple(S.hit((x, y, 0), (0, 0, s))[0]) for x, y in (spline([(a, b) for a, b in l], 6) if len(l) > 2 else [((1 - t) * l[0][0] + t * l[1][0], (1 - t) * l[0][1] + t * l[1][1]) for t in np.linspace(0, 1, 14)])])
    return grooves(o, L, w, deep, .15, .12) if L else o
def pair(o, turn_, k=1.0, x=2.4, y=0, z=1.6): return both([move(scale(turn(q, turn_, 'Y'), k), x, y, z) for q in flat_list(o)])


@model('back.bat')
def b_bat():
    arms = [[(0, 0), (6, 13), (10, 27)], [(10, 27), (19, 23), (26, 16)], [(10, 27), (15, 17), (18.4, 9)], [(10, 27), (9.4, 15), (9.6, 5)]]
    mem = [(-1.4, -1), (3.6, 13), (10, 27.4), (19, 23.6), (26.6, 15.4), (22.0, 14.8), (18.8, 8), (14.2, 9.2), (9.8, 3.6), (6, 3.4), (2.4, -1.6)]; m = puff(smooth(mem, 4), 1.0, back=1.0)
    b = [rod([(x, y, 0, r) for (x, y), r in zip(l, rr)], 12, 6) for l, rr in zip(arms, ((2.3, 1.9, 1.9), (1.8, 1.4, .5), (1.6, 1.2, .5), (1.6, 1.2, .5)))] + [rod([(10, 27, 0, 1.6), (10.6, 30, 0, 1.0), (12.4, 32.4, 0, .3)], 10, 5)]; bump = lambda o: tf(o, lambda x, y, z: (x, y, z - 1.4 * sin(clamp(x, 0, 26) / 26 * pi)))
    return [P('1', pair([bump(q) for q in b], 24), .4, 2, 2600), P('2', pair(bump(m), 24), 0, t=1900, d=1), P('1', both(ball(2.4, .6, 1.4, 3.4)), 0, t=400)]
@model('back.angel')
def b_angel():
    def fe(l, w, x, y, d, z): o = puff(smooth([(0, -w * .35), (l * .4, -w * .52), (l * .85, -w * .42), (l, 0), (l * .85, w * .42), (l * .4, w * .52), (0, w * .35)], 5), 1.15, steps=6, back=1.0); S = Skin(o); o = melt(o, .36, 1); o = grooves(o, [[tuple(S.front(l * t, 0)[0]) for t in np.linspace(.1, .9, 12)]], .32, .4, .05, .15); return move(turn(o, d), x, y, z)
    big = [fe(l, 5.4, x, y, d, z) for l, x, y, d, z in ((15, 4.6, 1.4, 14, 0), (19, 4.8, 3.6, 26, -.3), (22.6, 5.0, 6.4, 38, -.6), (24, 5.0, 9.6, 50, -.9), (22, 5.0, 12.4, 63, -1.2), (17, 4.8, 14.6, 78, -1.5))]; mid = [fe(l, 4.8, x, y, d, z) for l, x, y, d, z in ((9.6, 3.6, 2.6, 18, 1.3), (11.6, 3.8, 5.4, 32, 1.1), (12.4, 4.0, 8.4, 46, .9), (11.4, 4.2, 11.4, 60, .7), (9, 4.4, 14, 78, .5))]
    bone = rod([(0, -1, 0, 3.0), (2.8, 5, 1.0, 3.0), (4.4, 12, 1.0, 2.8), (6.4, 18, .4, 2.0)], 14, 6); back_ = [move(turn(q, 0), 0, 0, 0) for q in []]; flip = lambda l: [outward(tf(o, lambda x, y, z: (x, y, -z))) for o in l]; big, mid, bone = flip(big), flip(mid), flip([bone]); return [P('W', pair(big + bone, 20), .4, 1, 5200), P('1', pair(mid, 20), 0, t=2900, d=1), P('W', both(ball(2.4, .6, 1.4, 3.2)), 0, t=300)]
@model('back.butterfly')
def b_butterfly():
    up = [(.6, 2), (4, 12), (8, 25), (14.6, 34), (22.4, 34.6), (26.4, 28), (24, 19.4), (16.4, 11.4), (6, 4.4)]; lo = [(1, 3.4), (9, 8.4), (17.4, 10.6), (21.4, 7), (19, 1), (13.4, -2.6), (10.4, -7), (8, -3.4), (3.6, -.4)]; lo = [(x, y * .8 + 2.2) for x, y in lo]
    U, L = plate(up, 1.25, lines=[[(3, 7), (12, 20), (18, 32)], [(4, 7), (15, 18), (24, 26)]]), plate(lo, 1.2, lines=[[(3, 5), (11, 7), (18, 7)]]); move(L, 0, 0, .7); SU, SL = Skin(puff(smooth(up, 5), 1.3, back=1.3)), Skin(move(puff(smooth(lo, 5), 1.25, back=1.25), 0, 0, .7)); d = []
    for s in (1, -1):
        for S, poly in ((SU, smooth([(9, 17), (11.4, 24.6), (16.2, 30.4), (20.8, 30.6), (22.6, 26.8), (19.6, 20.6), (13, 14.6)], 4)), (SL, circle(3.0, 24, 14.6, 6.2, 2.4))): d.append(decal(S, poly, .55, .7, side=s, sink=.4, cell=.8))
    e = [decal(SU, circle(1.5, 18, x, y), .95, .7, side=s, sink=.2, cell=.7) for s in (1, -1) for x, y in ((18.0, 26.6),)] + [decal(SU, circle(.8, 14, x, y), .8, .5, side=s, sink=.3, cell=.6) for s in (1, -1) for x, y in ((24.6, 27.4), (23.4, 31.6), (19.4, 33.0))]
    return [P('1', pair([U, L], 24, 1.08), 0, t=4200), P('2', pair(d, 24, 1.08), 0, t=2400, d=1), P('W', pair(e, 24, 1.08), 0, t=1300, d=1), P('1', both(ball(2.6, 1, 1.6, 3.4)), 0, t=300)]
@model('back.bee')
def b_bee():
    U = [(.4, 1), (3.4, 9), (8.6, 20), (14.6, 28.6), (20.6, 29.6), (22.4, 24.6), (18, 15), (10.4, 6), (4, .6)]; L = [(1, 1.6), (6.4, 9), (13.4, 13.4), (18.6, 12.6), (18.8, 8.4), (13, 3.4), (5.6, .4)]
    fr = lambda q, z: rod([(x, y, z, .95) for x, y in smooth(q, 4)] + [(q[0][0], q[0][1], z, .95)], 10, 0); web = lambda q, z: move(puff(smooth(q, 4), .4, steps=5, back=.4), 0, 0, z)
    v = [rod([(x, y, z, r) for (x, y), r in zip(l, (1.0, .7, .5))], 8, 5) for l, z in (([(1, 2), (9, 15), (17.6, 28)], 0), ([(3, 3), (12, 13), (21, 23)], 0), ([(7, 12.4), (11, 12.6), (14, 15.6)], 0), ([(11.6, 20), (15.6, 19.4), (19.4, 20)], 0), ([(2, 2.4), (9, 7), (17.4, 11)], .9))]
    return [P('1', pair([fr(U, 0), fr(L, .9)] + v, 22, 1.2), 0, t=4200), P('W', pair([web(U, 0), web(L, .9)], 22, 1.2), 0, t=1500), P('1', both(ball(2.6, .8, 1.6, 3.2)), 0, t=300)]
@model('back.spikes')
def b_spikes():
    out, col = [], []
    for i in range(5): z = -2 - 6.5 * i; h = (8.6, 10.6, 10.0, 8.2, 6.2)[i]; r = h * .33; out.append(tf(rod([(0, -2.4, 0, r), (0, h * .2, .3, r * .86), (0, h * .62, .1, r * .46), (0, h, -1.3, .2)], 18, 6), lambda x, y, zz, z=z: (x, y, z + zz))); col.append(tf(torus(r * 1.02, .75, axis='y', n=28, m=10), lambda x, y, zz, z=z: (x, y + .25, z + zz)))
    return [P('1', out, 0, t=1700, d=1), P('2', col, 0, t=1700, d=1)]
@model('back.plates')
def b_plates():
    out = []
    for i in range(5):
        h = (8.4, 11.4, 11.6, 9.4, 6.6)[i]; z = -2 - 6.5 * i; q = [(-h * .34, -2.4), (-h * .54, h * .28), (-h * .2, h * .82), (0, h), (h * .2, h * .82), (h * .54, h * .28), (h * .34, -2.4)]; o = plate(q, 1.5, lines=[[(0, -1), (0, h * .8)]], w=.5, deep=.6)
        out.append(tf(o, lambda x, y, zz, z=z, i=i: (zz + (1.9 if i % 2 else -1.9) * .55, y, z - x)))
    return [P('1', out, 0, t=4200, d=1)]
@model('back.sail')
def b_sail():
    n = 6; tips = [(-2 - 5.6 * i, (9.4, 14.4, 16.6, 15.6, 12, 7.4)[i]) for i in range(n)]; q = [(1.6, -2)]
    for i, (z, h) in enumerate(tips):
        q.append((-z - 2 - 0.0, h))
        if i < n - 1: q.append((-(z + tips[i + 1][0]) / 2 - 2, (h + tips[i + 1][1]) / 2 - 2.4))
    q = [(-1.6, -2)] + q[1:] + [(31.4, -2)]; m = puff(smooth(q, 4), .95, steps=6, back=.95); f = lambda x, y, z: (z, y, -x); r = [rod([(-z - 2 + .4 * k, -2, 0, 1.5), (-z - 2, h * .5, 0, 1.15), (-z - 2, h + .9, 0, .45)], 12, 5) for k, (z, h) in enumerate(tips)]
    return [P('1', [outward(tf(o, f)) for o in r], 0, t=1500), P('2', outward(tf(m, f)), 0, t=1900)]
@model('back.shell')
def b_shell():  # a snail shell, seen from the side, on a soft pad
    z0 = -6.0; pts = []; N = 170; turns = 2.45
    for i in range(N + 1): t = i / N; R = 9.0 * math.exp(-2.6 * t); a = -TAU * turns * t + pi + .45; pts.append((3.0 * t ** .8, R * sin(a), z0 - R * cos(a), 4.7 * math.exp(-2.35 * t)))
    wide = lambda o: tf(o, lambda x, y, z: (x * 1.25, y, z)); half = wide(rod(pts, 24, 0)); half = melt(half, .36, 1); o = [half, mirrored(half)]; r = np.random.RandomState(2); st = []
    for i in range(4, 112, 5):
        x, y, z, rr = pts[i]; d = (Vector(pts[i + 1][:3]) - Vector(pts[i - 1][:3])).normalized(); u = Vector((1, 0, 0)); u = (u - d * u.dot(d)).normalized(); v = d.cross(u); v = v if v.dot(Vector((0, y, z - z0))) > 0 else -v
        for s in (1, -1):
            q = [Vector((x, y, z)) + (u * cos(a) + v * sin(a)) * rr * 1.02 for a in np.linspace(-.75, 1.5, 11)]; st.append(rod([(s * p.x * 1.25, p.y, p.z, max(.12, .13 * rr * sin(pi * min(.97, .06 + k / 10)) ** .6)) for k, p in enumerate(q)], 8, 0))
    return [P('1', o, 0, t=5200), P('2', st, 0, t=3600, d=1)]


@model('back.jetpack')
def b_jet():
    z = -4.4; T, F, B, K, N = [], [], [], [], []
    for s in (-1, 1):
        x = s * 5.8; T.append(lathe([(0, -5.4), (4.2, -5.4), (5.0, -4.4), (5.4, -2), (5.4, 7.6), (5.2, 8.4), (0, 8.4)], 40, at=(x, 0, z))); N.append(lathe([(0, 8.2), (5.3, 8.2), (5.0, 11), (3.6, 14.6), (1.6, 17.4), (.8, 18.2), (0, 18.4)], 40, at=(x, 0, z), soft=3)); B.append(lathe([(1.6, -5), (2.4, -5.6), (3.6, -9.0), (4.0, -9.6), (3.5, -9.8), (2.6, -9.4), (1.6, -8.6)], 32, at=(x, 0, z)))
        for y in (-2.4, 6.4): B.append(lathe([(5, 0), (5.65, 0), (5.85, .3), (5.85, 1.2), (5.65, 1.5), (5, 1.5)], 40, at=(x, y, z)))
        fin = plate([(0, -5), (4.4, -7.4), (5.2, -5.4), (3.8, .4), (0, 3.4)], .8, n=4); K.append(move(turn(fin, 0 if s > 0 else 180, 'Y'), x + s * 4.6, 0, z)); F.append(ball(x - s * .0, 18.6, z, 1.1, seg=14))
    br = [rbox(0, 1.6, z + 1.2, 6.4, 4.2, 3.4, 1.0, 3), rbox(0, 1.8, z - 3.0, 2.4, 3.4, 1.0, .6, 3)]; g = [spin([(0, 0), (1.5, 0), (1.5, .5), (1.2, .7), (0, .7)], 0, 3.2, 0, axis='z', seg=24)]; [tf(q, lambda x, y, zz: (x, y, z - 3.9 - zz)) for q in g]; [outward(q) for q in g]; l = [ball(dx, -.2, z - 4.0, .55, seg=10) for dx in (-1, 1)]
    fl = [rod([(s * 5.8, -8.6, z, 2.3), (s * 5.8, -10.6, z, 1.9), (s * 5.8, -12.6, z, .5)], 14, 4) for s in ()]; return [P('1', T, 0, t=1300), P('P', N + K, 0, t=2000), P('K', br, 0, t=700, d=1), P('2', B, 0, t=1900, d=1), P('W', g + l + F, 0, t=700, d=1)]
@model('back.crystal')
def b_crystal():  # one crystal along +y, 10 long
    def gem(r, h, tip, a0):
        v = [(k * r * sin(a0 + TAU * i / 6), y, k * r * cos(a0 + TAU * i / 6)) for k, y in ((.8, -3), (1, h * .3), (.93, h - tip)) for i in range(6)] + [(.25 * r, h, 0), (0, -3, 0)]; f = [[a * 6 + i, a * 6 + (i + 1) % 6, (a + 1) * 6 + (i + 1) % 6, (a + 1) * 6 + i] for a in (0, 1) for i in range(6)] + [[12 + i, 12 + (i + 1) % 6, 18] for i in range(6)] + [[(i + 1) % 6, i, 19] for i in range(6)]
        return bevel(obj(v, f), .3, 3, 10)
    a = gem(2.7, 11.6, 4.2, .2); b = aim(gem(1.5, 6.4, 2.4, .5), (1.6, -.4, 1.0), (.45, 1, .3)); return [P('1', [a, b], 0, t=760, d=1)]
@model('back.shroom')
def b_shroom():
    st = rod([(0, -3, 0, 2.5), (0, 2, 0, 1.9), (.2, 6.4, 0, 1.9)], 18, 5); cap = move(lathe([(0, 1.0), (2.4, .7), (4.6, .0), (6.0, -.4), (6.7, .1), (6.6, 1.4), (5.4, 3.8), (3.2, 5.5), (0, 6.1)], 44, soft=4), 0, 5.4, 0); S = Skin(cap); d = [lay(ell(0, 0, 0, q, q, .42, 16), *S.hit((0, 5.6, 0), (sin(a), u, cos(a))), .06) for a, u, q in ((.2, .9, 1.25), (1.7, .5, 1.1), (2.9, 1.1, 1.0), (4.2, .5, 1.3), (5.3, .7, .9), (0, 4, 1.1))]; ring_ = tf(torus(2.0, .5, axis='y', n=30, m=8), lambda x, y, z: (x * 1.1, y + 3.6, z * 1.1))
    return [P('W', [st, ring_], 0, t=600, d=1), P('1', cap, 0, t=800, d=1), P('W', d, 0, t=600, d=1)]
@model('back.key')
def b_key():
    sh = rod([(0, -1, 3, 2.4), (0, 3.6, -4, 2.1), (0, 8.4, -8.4, 2.1)], 20, 6); col = [aim(lathe([(0, 0), (4.4, 0), (4.8, .5), (4.6, 1.4), (3.4, 2.2), (0, 2.4)], 32), (0, -.8, 1.6), (0, .66, -.75))]
    q = lambda s: tf(torus(4.6, 1.75, n=48, m=16, sx=1.15, sy=.95), lambda x, y, z: (s * 6.2 + x, 14.4 + y + .35 * abs(x), z - 9.4)); bow = [outward(turn(q(s), s * 14, 'Z', (0, 10, 0))) for s in (-1, 1)]; stem = [rbox(0, 11.6, -9.4, 2.6, 3.8, 1.7, .9, 4), ell(0, 15.8, -9.4, 2.3, 2.3, 2.3, 20)]; return [P('K', [sh], 0, t=500), P('B', col, 0, t=400, d=1), P('A', bow + stem, .36, 2, 2300)]


# ---------------------------------------------------------------- horns, ears and hats
def ridged(pts, n, amp=.35, seg=28, soft=10):  # a horn with growth rings
    p = spline(pts, soft); m = len(p) - 1; return melt(rod([(x, y, z, r * (1 + amp * .5 * abs(sin(pi * n * i / m)) ** .6 * (1 - i / m) ** .5) if i / m < .8 else r) for i, (x, y, z, r) in enumerate(p)], seg, 0), .33, 1)
@model('top.horns')
def h_horns():
    return [P('1', ridged([(-1.4, -3, 0, 3.7), (2.4, 4, 0, 3.0), (4.4, 10.6, .4, 2.1), (3.0, 16.6, 1.2, 1.1), (.8, 19.6, 1.8, .25)], 6, .32), 0, t=1500), P('2', tf(torus(4.0, 1.05, axis='y', n=36, m=12), lambda x, y, z: (x - .5, y + .4 + .35 * x, z)), 0, t=500, d=1)]
@model('top.bull')
def h_bull():
    return [P('W', ridged([(-2.6, -3.4, 0, 4.3), (4.4, 2.4, 0, 3.9), (9.8, 8.6, .8, 2.9), (10.4, 15.6, 2.0, 1.7), (7.4, 21.4, 3.0, .25)], 7, .2), 0, t=1600), P('A', rod([(10.2, 13.8, 1.7, 2.3), (9.55, 17.4, 2.35, 1.6), (7.4, 21.6, 3.05, .4)], 16, 5), 0, t=360, d=1), P('1', tuft((-1.6, .4, 0), (.5, .7, .6), 7, 6, 1.7, .9, 4, -.3), .34, 1, 900, 1)]
@model('top.unicorn')
def h_unicorn():
    H = 23; seg, rows = 40, 100; v = []
    for i in range(rows + 1):
        h = i / rows; r = 4.1 * (1 - h) ** .95 + .22
        for j in range(seg): a = TAU * j / seg; w = (a / TAU - h * 4.4) % 1; f = 1.06 - .22 * (abs(2 * w - 1)) ** 2.2; v.append((r * f * sin(a), -2.6 + (H + 2.6) * h, 1.6 + r * f * cos(a)))
    o = outward(obj(v, [[i * seg + j, i * seg + (j + 1) % seg, (i + 1) * seg + (j + 1) % seg, (i + 1) * seg + j] for i in range(rows) for j in range(seg)] + [list(range(seg))[::-1], [rows * seg + j for j in range(seg)]])); fl = []
    for i, (a, q) in enumerate(((.9, 1), (-.8, 1), (2.4, .85), (-2.3, .85))): c = Vector((5.2 * sin(a), .7 - .3 * abs(cos(a)), 1.6 + 5.0 * cos(a))); fl += [ell(c.x + 1.5 * cos(t) * q, c.y + .5, c.z + 1.5 * sin(t) * q, 1.25 * q, .9, 1.25 * q, 14) for t in np.linspace(0, TAU, 5, False)]
    ct = [ell(5.2 * sin(a), 1.7 - .3 * abs(cos(a)), 1.6 + 5.0 * cos(a), .95, .8, .95, 12) for a in (.9, -.8, 2.4, -2.3)]; return [P('1', o, 0, t=2400), P('2', fl, 0, t=2000, d=1), P('W', ct, 0, t=400, d=1)]
@model('top.antennae')
def h_ant():
    e = Vector((6.4, 16.6, 1.6)); pts = [(-.6, -2.4, 0, 2.3), (.8, 4, 0, 1.9), (3.6, 10, .6, 1.7), (6, 15, 1.4, 1.6)]; o = rod(pts, 18, 7); S = Skin(o); b = ball(*e, 3.9, seg=34); r = []
    for t in (.3, .5, .7): p = spline(pts, 12); k = int(t * 36); q = Vector(p[k][:3]); d = (Vector(p[k + 1][:3]) - q).normalized(); r.append(aim(torus(p[k][3] + .15, .6, axis='y', n=26, m=10), q, d))
    return [P('M', o, 0, t=1000), P('N', r, 0, t=900, d=1), P('1', b, 0, t=600), P('W', [ell(e.x + 1.4, e.y + 1.9, e.z + 2.9, .9, .9, .5, 14), ell(e.x - .6, e.y + 2.9, e.z + 2.5, .4, .4, .3, 10)], 0, t=200, d=1)]
@model('top.cat')
def h_catear():
    q = [(-6, -5), (6, -6), (4.6, 4), (3.8, 11.6), (2.2, 12), (-2.6, 5)]; a = turn(puff(smooth(q, 5), 2.7, back=2.2), -14); i = turn(puff(smooth([(-3.4, -2.6), (3.8, -3.2), (2.9, 4), (2.5, 8.2), (-.8, 3.6)], 5), 1.0, back=.6), -14); move(i, 0, 0, 1.9); return [P('M', a, .4, 4, 1400), P('1', i, 0, t=500, d=1)]
@model('top.bunny')
def h_bunnyear():
    def ear(w, h, y0, t, z0): o = puff(smooth([(-w * .55, y0), (w * .55, y0), (w, h * .5), (w * .85, h * .85), (0, h), (-w * .85, h * .85), (-w, h * .5)], 5), t, back=t * .8); return tf(o, lambda x, y, z: (x + .007 * y * y, y, z + z0 + .05 * x * x))
    return [P('M', turn(ear(4.3, 26, -4, 2.3, 0), -8), .4, 3, 1700), P('1', turn(ear(2.5, 22.6, 3, 1.3, 1.6), -8), 0, t=800, d=1)]
@model('top.bear')
def h_bearear():
    b = melt([tf(torus(5.2, 2.1, n=56, m=18), lambda x, y, z: (x + 2, y + 4, z)), ell(2, 4, -.4, 5.4, 5.4, 1.9), ell(0, -2.4, 0, 4.4, 3.4, 2.8)], .4, 4); return [P('M', b, 0, t=1600), P('1', ell(2, 4, .9, 3.9, 3.9, 1.6, 30), 0, t=400, d=1)]
@model('top.mohawk')
def h_mohawk():
    o = []; r = np.random.RandomState(3)
    for i in range(12):
        a = lerp(-.75, 1.75, i / 11); h = 12.6 * (1 - .5 * abs(lerp(-1, 1, i / 11)) ** 2)
        for k in (-1, 0, 1): d = Vector((0, cos(a), -sin(a))); t = Vector((0, -sin(a), -cos(a))); p = Vector((k * 1.7, 0, 0)) + d * 13.2; e = d * h * (1 if k == 0 else .8) + t * (1.6 + 1.6 * a) + Vector((k * .5, 0, 0)); o.append(rod([tuple(p) + (1.9,), tuple(p + e * .35) + (1.9,), tuple(p + e * .75 + t * .3) + (1.15,), tuple(p + e + t * 1.4) + (.15,)], 10, 4))
    return [P('1', o, .38, 1, 3400)]
@model('top.crown')
def h_crown():
    n = 5; seg = 120; rows = []; R0, R1 = 8.4, 9.8
    for i in range(seg):
        a = TAU * i / seg; z = (i * n / seg) % 1; tip = (1 - abs(2 * z - 1)) ** 1.15; top = 5.6 + 7.4 * tip; col = []
        for y, k in [(-4, .7), (-3.6, 1.0), (top * .5, 1.0), (top - .5, 1.0), (top, .55), (top, -.35), (top - .5, -.8), (top * .5, -.8), (-3.6, -.8), (-4, -.5)]: r = lerp(R0, R1, (y + 4) / 17) + k; col.append((r * sin(a), y, r * cos(a)))
        rows.append(col)
    m = len(rows[0]); c = outward(obj([p for r in rows for p in r], [[i * m + j, (i + 1) % seg * m + j, (i + 1) % seg * m + (j + 1) % m, i * m + (j + 1) % m] for i in range(seg) for j in range(m)])); bandz = [tf(torus(R0 + 1.2, .8, axis='y', n=80, m=12), lambda x, y, z, h=h: (x * (1 + .012 * h), y * 1.1 + h, z * (1 + .012 * h))) for h in (-2.8, 1.2)]
    at = lambda a, y, k=.0: Vector(((lerp(R0, R1, (y + 4) / 17) + 1 + k) * sin(a), y, (lerp(R0, R1, (y + 4) / 17) + 1 + k) * cos(a))); balls = [ball(*(at(TAU * (i + .5) / n, 13.6, -.8)), 1.55, seg=18) for i in range(n)]
    ge = [lay(scale(bevel(spin([(0, -.6), (1.5, -.6), (1.5, .2), (.85, .95), (0, .95)], axis='z', seg=8), .12, 2), 1, 1.35, 1), at(TAU * (i + .5) / n, 4.9), at(TAU * (i + .5) / n, 0) * 1) for i in range(n)]; g2 = [lay(ell(0, 0, 0, .8, .8, .7, 12), at(TAU * i / 10, -.8, .2), Vector((sin(TAU * i / 10), 0, cos(TAU * i / 10)))) for i in range(10)]; vel = [melt([ell(0, 2.2, 0, 8.4, 5.2, 8.4)], .5, 2)]
    return [P('A', [c] + bandz + balls, 0, t=5200), P('P', ge, 0, t=700, d=1), P('W', g2, 0, t=700, d=1), P('2', vel, 0, t=500, d=1)]
@model('top.shroom')
def h_shroomhat():
    st = rod([(0, -3, 0, 4.2), (0, 3, 0, 3.4), (0, 8, 0, 3.4)], 22, 5); cap = move(lathe([(0, 1), (3.4, 1.0), (7, .3), (9.8, -.8), (11.2, -.4), (11.2, 1.4), (9.6, 5), (6, 7.8), (0, 9.2)], 60, soft=5), 0, 6.8, 0); S = Skin(cap); d = [lay(ell(0, 0, 0, q, q, .6, 20), *S.hit((0, 7, 0), (sin(a), u, cos(a))), .08) for a, u, q in ((.35, .8, 2.3), (1.5, .45, 1.8), (2.5, .9, 2.2), (3.7, .5, 1.9), (4.7, .85, 2.1), (5.6, .4, 1.6), (0, 5, 2.3))]; g = [rod([(3.6 * sin(a), 7.4, 3.6 * cos(a), .35), (7 * sin(a), 6.9, 7 * cos(a), .45), (10 * sin(a), 6.0, 10 * cos(a), .3)], 6, 3) for a in np.linspace(0, TAU, 28, False)]; ru = tf(torus(3.6, .8, axis='y', n=60, m=10), lambda x, y, z: (x * 1.05, y + 4.4 + .3 * sin(math.atan2(x, z) * 8), z * 1.05))
    return [P('W', [st, ru], 0, t=900), P('1', cap, 0, t=1300), P('N', g, 0, t=1000, d=1), P('W', d, 0, t=900, d=1)]
@model('top.flower')
def h_flower():
    c = Vector((1.4, 18.6, 1)); st = rod([(0, -2.4, 0, 2.2), (-.8, 5, 0, 1.6), (.2, 11, .3, 1.5), (1.4, 16.6, .6, 1.6)], 16, 7); pe = []
    for i in range(7):
        o = puff(smooth([(-1.2, 0), (-2.9, 4), (-2.3, 7.4), (0, 8.4), (2.3, 7.4), (2.9, 4), (1.2, 0)], 5), 1.3, steps=7, back=1.0); S = Skin(o); o = melt(o, .32, 1); o = grooves(o, [[tuple(S.front(x * t, 1.6 + 5 * t)[0]) for t in np.linspace(0, 1, 9)] for x in (-1.0, 0, 1.0)], .3, .35, .05, .2); tf(o, lambda x, y, z: (x, y + 2.0, z + .055 * y * y * .35 + .09 * x * x)); turn(o, 360 / 7 * i); pe.append(move(o, *c))
    mid_ = spin([(0, -1.4), (3.4, -1.4), (3.7, .2), (2.8, 1.8), (0, 2.6)], c.x, c.y, c.z, soft=3, axis='z', seg=32); S = Skin(mid_); sd = [S.stick(ball(0, 0, 0, .42, seg=8), c.x + .62 * math.sqrt(i) * cos(i * 2.4), c.y + .62 * math.sqrt(i) * sin(i * 2.4), 0) for i in range(22)]; lf = [turn(plate([(0, 0), (-2, 2.8), (-1.5, 6), (0, 8.4), (1.5, 6), (2, 2.8)], .8, n=5, lines=[[(0, .6), (0, 7.4)]], w=.3, deep=.35), d) for d in (58, -52)]; [move(l, x, y, 0) for l, x, y in zip(lf, (-.6, -.3), (4.4, 7))]
    return [P('C', [st] + lf, 0, t=1500), P('1', pe, 0, t=3800), P('2', mid_, 0, t=360, d=1), P('K', sd, 0, t=900, d=1)]
@model('top.sprout')
def h_sprout():
    st = rod([(0, -2.4, 0, 2.3), (.6, 4, .2, 1.7), (-.2, 9.6, 0, 1.5)], 16, 7); l = []
    for s in (1, -1): o = plate([(0, -.6), (-3.2, 3), (-4.6, 8), (-3.0, 13), (0, 16.4), (3.0, 13), (4.6, 8), (3.2, 3)], 1.15, lines=[[(0, .6), (0, 15)]] + [[(0, y), (k * 3.2, y + 3)] for y in (3, 6, 9) for k in (-1, 1)], w=.38, deep=.5); tf(o, lambda x, y, z: (x, y, z + .07 * x * x)); l.append(move(turn(o, -44 * s), -.2 + .5 * s, 8.8, 0))
    return [P('C', st, 0, t=500), P('C', l, 0, t=3000), P('A', [ball(.0, 10.2, 1.4, 1.5, seg=16)], 0, t=200, d=1)]
@model('top.antlers')
def h_antlers():
    r = [rod(p, 16, 7) for p in ([(-.8, -2.4, 0, 2.8), (4, 6, 0, 2.3), (6, 13, .6, 2.0), (9.4, 21, 1.6, .7)], [(4, 6, 0, 2.1), (9.6, 9.4, 1, 1.7), (13.4, 16, 1.6, .6)], [(5.6, 11.4, .4, 1.9), (3.2, 16, 1.2, 1.5), (2.0, 21.4, 2, .6)], [(1.2, 1.6, .8, 1.9), (2.4, 4.0, 4.0, 1.4), (2.8, 7.6, 5.6, .5)])]; o = melt(r, .36, 3); push(o, lambda p, n: .28 * noise.noise(Vector((p.x * 1.6, p.y * .22, p.z * 1.6)))); return [P('1', o, 0, t=2400), P('2', tf(torus(3.2, 1.05, axis='y', n=60, m=12), lambda x, y, z: (x * 1.06 - .4, y + .5 + .3 * x + .25 * sin(math.atan2(x, z) * 9), z * 1.06)), 0, t=800, d=1)]
@model('top.stalks')
def h_stalks():
    e = Vector((3.6, 14.4, 1.2)); st = rod([(-.6, -2.4, 0, 3.0), (.8, 4, 0, 2.3), (2.6, 9, .6, 2.4), (3.4, 12, 1, 3.4)], 20, 7); d = Vector((.12, .05, 1)).normalized(); f = lambda q, l: e + (Vector((q[0], q[1], 0)) + d * math.sqrt(max(0, 25 - q[0] ** 2 - q[1] ** 2)) * (1 + l)); lid = ball(*e, 5.55, seg=44); lid = melt(cut(lid, turn(rbox(e.x, e.y - 11.6, e.z, 20, 10, 20, .1, 1), 0)) if 0 else cut(lid, rbox(e.x, e.y + 12.6, e.z + 0, 20, 10, 20, .1, 1), 'INTERSECT'), .3, 3)
    ir = lay(spin([(0, -1), (2.75, -1), (2.75, .0), (2.2, .42), (0, .6)], axis='z', seg=36), e + d * 4.35, d); pu = lay(spin([(0, -1), (1.55, -1), (1.5, .1), (0, .5)], axis='z', seg=28), e + d * 4.75, d); return [P('M', [st, lid], 0, t=1400), P('W', ball(*e, 5, seg=40), 0, t=900), P('2', ir, 0, t=300, d=1), P('K', pu, 0, t=240, d=1), P('W', [ell(e.x + 1.1, e.y + 1.5, e.z + 5.0, .8, .8, .5, 14)], 0, t=100, d=1)]
@model('top.party')
def h_party():
    H = 23; f = lambda y: 9.6 * (1 - (y + 4.6) / (H + 4.6)) + .7; o = lathe([(0, -4.6), (f(-4.6), -4.6)] + [(f(y), y) for y in np.linspace(-4, H, 30)] + [(0, H)], 64); S = Skin(o); st = []
    for k in range(2): st.append(rod([tuple(S.hit((0, y, 0), (sin(a), 0, cos(a)))[0]) + (1.0 * f(y) / 10 + .3,) for y, a in ((lerp(-2.0, 21, t), k * pi + t * 11) for t in np.linspace(0, 1, 90))], 10, 0))
    r = np.random.RandomState(4); dots = [];
    for i in range(18): a = i * 2.4; y = -1 + 18 * i / 18; ph = (y + 2.0) / 23 * 11; dots.append(lay(ell(0, 0, 0, .8, .8, .45, 12), *S.hit((0, y, 0), (sin(ph + pi / 2 + (pi if i % 2 else 0)), .2, cos(ph + pi / 2 + (pi if i % 2 else 0)))), .05))
    pom = tuft((0, H + 1.2, 0), (0, 1, 0), 30, 4.2, 1.1, 5.0, 3, 0) ; pom = [ball(0, H + 1.4, 0, 2.6, seg=20)] + [rod([(0, H + 1.4, 0, 1.2), tuple(Vector((0, H + 1.4, 0)) + d * 2.6) + (1.1,), tuple(Vector((0, H + 1.4, 0)) + d * 4.0) + (.35,)], 8, 3) for d in (Vector((math.sqrt(1 - u * u) * sin(i * 2.4), u, math.sqrt(1 - u * u) * cos(i * 2.4))) for i, u in ((i, 1 - 2 * (i + .5) / 34) for i in range(34)))]
    fr = [tf(torus(f(-4) + .3, 1.15, axis='y', n=100, m=12), lambda x, y, z: (x, y - 3.6 + .55 * sin(math.atan2(x, z) * 14), z))]; return [P('1', o, 0, t=2200), P('2', st, 0, t=2200, d=1), P('A', dots + fr, 0, t=2300, d=1), P('W', pom, .33, 1, 1700)]
@model('top.propeller')
def h_prop():
    R = 14.6; v = []; seg, rows = 96, 16; a1 = 1.02
    for lay_ in (1.7, -2.4):
        for i in range(rows + 1):
            a = a1 * i / rows; r = R + lay_ * (1 if i < rows or lay_ < 0 else .5)
            for j in range(seg): t = TAU * j / seg; q = r - (.45 * math.exp(-((abs((t / TAU * 6) % 1 - .5) - .5) * 9 * sin(a) * 1.6 / .42) ** 2) if lay_ > 0 and i > 1 else 0); v.append((q * sin(a) * sin(t), q * cos(a), q * sin(a) * cos(t)))
    k = (rows + 1) * seg; g = lambda o, i, j: o * k + i * seg + j % seg; f = [[g(0, i, j), g(0, i, j + 1), g(0, i + 1, j + 1), g(0, i + 1, j)] for i in range(rows) for j in range(seg)] + [[g(1, i, j), g(1, i + 1, j), g(1, i + 1, j + 1), g(1, i, j + 1)] for i in range(rows) for j in range(seg)] + [[g(0, rows, j), g(0, rows, j + 1), g(1, rows, j + 1), g(1, rows, j)] for j in range(seg)]; o = outward(obj(v, f)); bm = bmesh.new(); bm.from_mesh(o.data); bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=.002); bmesh.ops.dissolve_degenerate(bm, edges=bm.edges, dist=.001); bm.to_mesh(o.data); bm.free()
    rim = tf(torus((R + 1.0) * sin(a1), 1.15, axis='y', n=80, m=12), lambda x, y, z: (x, y + (R + 1.0) * cos(a1), z)); vis = puff(smooth([(-9.4, 0), (-8.6, 5), (-4.6, 8.6), (0, 9.6), (4.6, 8.6), (8.6, 5), (9.4, 0), (5, -2.4), (-5, -2.4)], 5), 1.1, back=.7); tf(vis, lambda x, y, z: (x, 8.0 + z - .012 * x * x + .2 * y, 11.4 + y - .028 * x * x)); y0 = R + 1.4
    post = [lathe([(0, 0), (2.6, 0), (2.2, 1.0), (1.2, 1.6), (1.1, 5.6), (1.9, 6.0), (2.0, 8.4), (1.4, 9.4), (0, 9.8)], 28, at=(0, y0 - .6, 0))]; bl = []
    for s in (1, -1): b = puff(smooth([(.6, -1.0), (5, -2.4), (10, -2.5), (12.6, 0), (10, 2.5), (5, 2.4), (.6, 1.0)], 5), .95, steps=6, back=.95); tf(b, lambda x, y, z: (x, z + .5 * y * .9 + x * .62, y)); b = outward(b); bl.append(move(b if s > 0 else outward(turn(b, 180, 'Y')), 0, y0 + 6.4, 0))
    return [P('1', o, 0, t=2600), P('2', [rim, outward(vis)], 0, t=1700), P('W', post, 0, t=500), P('P', bl, 0, t=1100)]
@model('top.flame')
def h_flame():
    def tongue(a, q, h, r, b): d = Vector((sin(a), 0, cos(a))); c = d * q; return rod([(c.x * .7, -3, c.z * .7, r * .85), (c.x * 1.15, h * .2, c.z * 1.15, r), (c.x * 1.35 + b * .6, h * .55, c.z * 1.35, r * .66), (c.x * 1.2 + b * .2, h * .82, c.z * 1.2, r * .32), (c.x * 1.35 + b, h, c.z * 1.35, .2)], 18, 7)
    A = [tongue(0, 0, 23, 6.0, 2.6), tongue(1.4, 5.4, 13.6, 3.7, 2.4), tongue(-1.6, 5.6, 12, 3.6, -2.6), tongue(3.0, 5.2, 13, 3.8, -1), tongue(.5, 4.6, 9, 3.0, 1.2), tongue(2.2, 5.6, 9.6, 3.2, 1.6), tongue(-2.4, 5.6, 10, 3.2, -1.8)]; B = [tongue(.0, 6.2, 11.6, 3.3, -1.2), tongue(-.5, 6.0, 7, 2.2, -1.6)]
    return [P('A', A, .4, 5, 2900), P('P', B, .34, 4, 900, 1)]
@model('top.tuft')
def h_tuft():
    r = np.random.RandomState(8); o = []
    for i in range(38):
        u = lerp(1, .52, (i + .3) / 38); a = i * 2.4; s = math.sqrt(max(0, 1 - u * u)); d = Vector((s * sin(a), u, s * cos(a))); up = Vector((d.x * 1.0, .9, d.z * .9 - .1)).normalized(); L = lerp(13, 6.6, i / 38) * (.8 + .4 * r.rand()); w = Vector((r.rand() - .5, 0, r.rand() - .5)) * 3; p = d * 13.0; o.append(rod([tuple(p) + (2.0,), tuple(p + up * L * .35) + (2.0,), tuple(p + up * L * .72 + w * .4) + (1.2,), tuple(p + up * L + w) + (.15,)], 9, 4))
    return [P('1', o, .38, 1, 5200)]
@model('top.spiral')
def h_ram():
    pts = []; n = 90
    for i in range(n + 1): t = i / n; a = 2.0 + t * 1.62 * TAU; R = 7.4 * (1 - t) ** .62 + 1.0; r = 3.9 * (1 - t) ** .75 + .35; pts.append((5.4 + R * cos(-a) * 1.0 + 1.0, 5.6 + R * sin(-a) * -1.0, 1.2 + 4.4 * t, r * (1 + .10 * abs(sin(pi * 15 * t)) ** .6)))
    pts = [(-1.4, .6, .4, 4.2)] + pts; o = melt(rod(pts, 22, 0), .36, 1); return [P('1', o, 0, t=3600)]
@model('top.saucer')
def h_ghost():
    n = 7; o = lathe([(0, -2), (7.2, -2), (7.4, -1), (6.6, 3), (6.2, 8), (5.6, 12.4), (3.8, 16), (0, 17.4)], 84, soft=6, wave=lambda a, y, r: r * (1 + .075 * sin(a * n) * step(7, -1, y))); o = melt([o, both(rod([(5, 8, 1, 2.3), (7.6, 10.4, 2, 2.0), (8.2, 13, 2.4, 1.5)], 16, 5))], .36, 4); S = Skin(o)
    K = [S.stick(ell(0, 0, 0, 1.15, 1.6, .7, 20), s * 2.2, 11.6, .1) for s in (-1, 1)] + [S.stick(ell(0, 0, 0, 1.0, 1.35, .6, 18), 0, 7.8, .1)]; C = [S.stick(ell(0, 0, 0, 1.0, .6, .35, 14), s * 4.0, 9.4, .05) for s in (-1, 1)]; G = [S.stick(ball(0, 0, .6, .4, seg=10), s * 2.2 + .4, 12.2) for s in (-1, 1)]; bow = [S.stick(tf(ell(0, 0, 0, 1.6, 1.3, .8, 16), lambda x, y, z, s=s: (x + s * 1.7, y * (1 + s * x * .28), z)), 0, 4.0, 0) for s in (-1, 1)] + [S.stick(ball(0, 0, .3, .85, seg=12), 0, 4.0)]
    return [P('W', o, 0, t=3000), P('K', K, 0, t=600, d=1), P('P', C, 0, t=260, d=1), P('W', G, 0, t=140, d=1), P('2', bow, 0, t=600, d=1)]
