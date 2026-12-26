"""Arms (shoulder at the origin, drawn for the right side: x points outwards), legs (foot at the origin) and tails (root at the origin,
-z points away from the body). Limbs start at their joint and only rise, so they print without supports."""
from mkit import *

ARM = [(-5, -4, 0, 5.0), (4.6, 4, 1, 4.5), (10, 13, 2.4, 4.1), (12.4, 21, 3.4, 4.0)]; EX, EY, EZ = 12.4, 21, 3.4


def arm(k=1.0, end=None, pts=None, seg=22): return rod([(x, y, z, r * k) for x, y, z, r in (pts or ARM)] + ([end] if end else []), seg, 7)
def path(t, pts=ARM):  # a point and a direction on the middle line
    p = spline([q[:3] for q in pts], 12); i = min(int(t * (len(p) - 1)), len(p) - 2); return Vector(p[i]), (Vector(p[i + 1]) - Vector(p[i])).normalized()
def hoop(t, r, thick, w=1.0, pts=ARM, seg=36):  # a ring round the arm
    p, d = path(t, pts); return aim(tf(torus(r, thick, axis='y', n=seg, m=12), lambda x, y, z: (x, y * w, z)), p, d)
def sleeve(t, prof, pts=ARM, seg=36): p, d = path(t, pts); return aim(lathe(prof, seg), p, d)
def elbow(o, t, k=1.0, pts=ARM, w=.5, deep=.55):  # two folds inside the bend
    S = Skin(o); l = []
    for dt in (-.045, .045):
        p, d = path(t + dt, pts); s = Vector((0, 0, 1)); u = d.cross(s).normalized(); q = []
        for a in np.linspace(-1.15, 1.15, 12): v = -(u * cos(a) + s * sin(a)); q.append(tuple(S.hit(p, v)[0]))
        l.append(q)
    return grooves(o, l, w, deep, .15, .4)
def nail(p, d, l=3.2, r=1.2, bend=.0, seg=14): return aim(spike(l, r, bend, seg, .2, 1.0), p, d)
def fingers(c, spec):  # spec: (x, y, z of the tip from c, r0, r1, bow)
    return [rod([(c[0] + x * .15, c[1] + y * .1, c[2] + z * .1, r0), (c[0] + x * .6 + b, c[1] + y * .5, c[2] + z * .5, (r0 + r1) / 2), (c[0] + x, c[1] + y, c[2] + z, r1)], 16, 5) for x, y, z, r0, r1, b in spec]


# ---------------------------------------------------------------- arms
@model('arm.mitten')
def a_mitten():
    g = melt([arm(.86, (12.4, 23, 3.4, 4)), ell(EX + .2, EY + 6.4, EZ, 6.2, 6.8, 4.6), rod([(EX - 3, EY + 3.4, EZ + 1, 2.9), (EX - 6.8, EY + 7.2, EZ + 1.6, 2.7), (EX - 7.6, EY + 10, EZ + 1.6, 2.2)], 16, 5)], .4, 6); S = Skin(g)
    g = grooves(g, [[tuple(S.front(x, y)[0]) for x, y in spline([(EX - 4.4, EY + 11), (EX - 3.2, EY + 7), (EX - 4.6, EY + 3.6)], 6)]], .5, .6, .15, .3)
    cuff = melt([hoop(.86, 4.5, 1.45, 1.15), hoop(.93, 4.7, 1.2, 1)], .35, 2); a = arm(1.02, None); cut_ = [hoop(t, 4.35, .55, 1.0) for t in (.3, .45, .6)]
    return [P('M', [elbow(melt(a, .4, 2), .42)], 0, t=1300), P('1', g, 0, t=1700), P('N', cuff, 0, t=900, d=1), P('2', S.stick(puff(heart(1.9, 30), .7, back=.6), EX + .8, EY + 7.4), 0, t=300, d=1)]
@model('arm.claw')
def a_claw():
    c = (EX, EY + 1.6, EZ); tips = [(-6.2, 7.0, 1.6), (-1.6, 9.0, 3.0), (3.6, 8.2, 2.4)]
    f = [rod([(c[0] + x * .1, c[1], c[2], 3.2), (c[0] + x * .62, c[1] + y * .55, c[2] + z * .5, 2.6), (c[0] + x, c[1] + y, c[2] + z, 2.05)], 16, 5) for x, y, z in tips] + [rod([(c[0] - 3, c[1] - 1, c[2] + 2, 2.6), (c[0] - 7.4, c[1] + 2.4, c[2] + 4.2, 1.9)], 14, 4)]
    o = elbow(melt([arm(1.0), ell(*c, 5.2, 5.0, 4.4)] + f, .4, 5), .4); S = Skin(o); kn = [S.near((c[0] + x * .62, c[1] + y * .55, c[2] + z * .5 + 3)) for x, y, z in tips]; r = np.random.RandomState(2); sc = []
    for i in range(12): t = .12 + .72 * i / 12; p, d = path(t); u = Vector((-d.y, d.x, 0)).normalized(); v = (u * -.75 * (1 if i % 2 else .35) + Vector((0, 0, 1 if i % 3 else .5))).normalized(); q, n = S.hit(p, v); sc.append(lay(ell(0, 0, 0, 1.15 - .03 * i, 1.0, .5, 14), q, n, .1))
    w = [nail((c[0] + x, c[1] + y, c[2] + z), (x * .035, 1, z * .06 + .12), 6.0, 1.75, .10) for x, y, z in tips] + [nail((c[0] - 7.4, c[1] + 2.4, c[2] + 4.2), (-.45, 1, .25), 4.4, 1.5)]
    return [P('1', o, 0, t=2900), P('W', w, 0, t=1300, d=1), P('2', sc, 0, t=900, d=1)]
@model('arm.tentacle')
def a_tentacle():
    pts = [(-5, -4, 0, 5.6), (6, 5, 1, 4.9), (12.4, 14, 2, 4.1), (12, 23, 3, 3.2), (7.4, 30, 3.4, 2.4), (4.6, 35.6, 3.8, 1.8), (6.6, 39.4, 4, 1.3), (9.4, 39.8, 4, .9), (10.4, 37.8, 4, .55)]
    o = melt(rod(pts, 24, 8), .4, 3); S = Skin(o); cups, dots = [], []
    for i in range(11):
        t = .16 + .064 * i; p, d = path(t, pts); u = Vector((-d.y, d.x, 0)).normalized(); q, n = S.hit(p, (u * .55 + Vector((0, 0, 1))) if i % 2 else (u * 1.25 + Vector((0, 0, .75)))); k = 1.75 - .1 * i; cups.append(lay(spin([(0, -.3), (k * .5, -.2), (k * .62, .35), (k * .85, .6), (k, .3), (k * 1.05, -.6), (0, -.6)], axis='z', seg=20), q, n))
    for i in range(9): t = .1 + .08 * i; p, d = path(t, pts); u = Vector((d.y, -d.x, 0)).normalized(); q, n = S.hit(p, u + Vector((0, 0, (-.9, .5, -.1)[i % 3]))); k = 1.5 - .1 * i; dots.append(lay(ell(0, 0, 0, k, k, .4, 14), q, n, .08))
    return [P('1', o, 0, t=2500), P('2', cups, 0, t=2400, d=1), P('2', dots, 0, t=700, d=1)]
@model('arm.glove')
def a_glove():
    g = melt([ell(EX + .4, EY + 10, EZ - .4, 7.8, 8.4, 6.8), ell(EX + 1, EY + 13.4, EZ + 1.6, 7.0, 5.6, 6.2), rod([(EX - 4.6, EY + 5.4, EZ + 3, 3.6), (EX - 6.4, EY + 9.6, EZ + 4.4, 3.4), (EX - 3.6, EY + 12.4, EZ + 6.0, 2.8)], 18, 6), rod([(EX, EY + 1, EZ, 5.0), (EX, EY + 6, EZ, 6)], 20, 0)], .42, 8); S = Skin(g)
    g = grooves(g, [[tuple(S.front(x, y)[0]) for x, y in spline([(EX - 3.6, EY + 15.6), (EX - .6, EY + 11.4), (EX - 1.6, EY + 6.6)], 7)], [tuple(S.front(EX + 1 + 5.4 * u, EY + 11.6 - 1.2 * u * u)[0]) for u in np.linspace(-.1, 1, 12)]], .55, .8, .2, .3)
    cuff = lathe([(4.6, 0), (6.2, 0), (6.7, .6), (6.7, 4.2), (6.2, 4.8), (4.6, 4.8)], 48); move(cuff, EX, EY - .8, EZ); T = Skin(cuff); lace = [rod([(EX - 1.7 * s, EY - .1 + 1.5 * i, EZ + 6.5, .38), (EX + 1.7 * s, EY + 1.2 + 1.5 * i, EZ + 6.5, .38)], 8, 0) for i in range(3) for s in (-1, 1)]
    return [P('M', elbow(melt(arm(1.02), .4, 2), .42), 0, t=1200), P('P', g, 0, t=2200), P('W', cuff, 0, t=600), P('K', lace, 0, t=500, d=1)]
@model('arm.gripper')
def a_gripper():
    P0, P1, P2 = (-5, -4, 0), (7.4, 6, 1.4), (EX, EY, EZ); seg1 = rod([P0 + (3.6,), P1 + (3.6,)], 24, 0); seg2 = rod([P1 + (3.2,), P2 + (3.2,)], 24, 0)
    d2 = (Vector(P2) - Vector(P1)).normalized(); d1 = (Vector(P1) - Vector(P0)).normalized(); bell = [aim(lathe([(3, t), (4.3, t), (4.7, t + .5), (4.7, t + 1.3), (4.3, t + 1.8), (3, t + 1.8)], 32), P1, d2) for t in (6.0, 8.6, 11.2)] + [aim(lathe([(3, t), (4.6, t), (5.0, t + .5), (5.0, t + 1.3), (4.6, t + 1.8), (3, t + 1.8)], 32), P0, d1) for t in (6.4, 9.0)]
    joint = [spin([(0, -4.6), (3.2, -4.6), (3.6, -4.1), (5.4, -4.1), (5.8, -3.7), (5.8, 3.7), (5.4, 4.1), (3.6, 4.1), (3.2, 4.6), (0, 4.6)], *P1, axis='z', seg=40)]; hub = [move(lathe([(0, -1), (4.4, -1), (5.4, .6), (5.8, 1.2), (5.8, 4.6), (5.0, 5.6), (3.4, 6.2), (0, 6.2)], 40), EX, EY, EZ)]
    jaw = lambda s: bevel(prism([(s * a, b) for a, b in [(.6, 0), (3.6, 0), (8.4, 4.4), (9.2, 8.2), (7.4, 11.6), (3.4, 14.2), (2.2, 12.6), (3.6, 11.6), (3.2, 10.8), (4.7, 10.2), (4.2, 9.2), (5.6, 8.0), (5.0, 6.4), (1.6, 3.6)]][::s], -2.0, 2.0, 0), .5, 3); jaws = [move(jaw(s), EX, EY + 4.6, EZ) for s in (-1, 1)]; pins = [spin([(0, -2.9), (1.3, -2.9), (1.5, -2.6), (1.5, 2.6), (1.3, 2.9), (0, 2.9)], EX + s * 3.4, EY + 7.0, EZ, axis='z', seg=20) for s in (-1, 1)]
    return [P('1', [seg1, seg2] + jaws, 0, t=1700), P('2', joint + hub, 0, t=1100), P('N', bell + pins, 0, t=1800, d=1)]
@model('arm.chickwing')
def a_wing():
    def feather(l, w, x, y, deg, z, lift=0):
        o = puff(smooth([(0, -w * .4), (l * .35, -w * .56), (l * .8, -w * .5), (l, 0), (l * .8, w * .5), (l * .35, w * .56), (0, w * .4)], 5), 1.25, steps=6, back=1.0); S = Skin(o); barb = [[(l * t, 0, S.front(l * t, 0)[0].z) for t in np.linspace(.12, .93, 14)]] + [[tuple(S.front(l * t + abs(q) * .55, q * w * .42)[0]) for q in np.linspace(0, s, 6)] for t in (.35, .55, .75) for s in (-1, 1)]
        o = melt(o, .33, 1); o = grooves(o, barb, .32, .42, .06, .15); turn(o, deg); return move(o, x, y, z)
    big = [feather(l, 7.0, x, y, a, z) for l, x, y, a, z in ((25, 5, 3, 36, 0), (27, 4.6, 4.6, 50, .7), (27, 3.4, 5.4, 64, 1.4), (23.5, 2, 5.4, 79, 2.1), (18, .8, 5, 94, 2.7))]; small = [feather(l, 5.8, x, y, a, z) for l, x, y, a, z in ((13.5, 4.4, 3.4, 40, 2.7), (14.5, 3.4, 4.4, 58, 3.3), (13, 1.8, 4.6, 78, 3.9))]
    a = melt([rod([(-5, -3.4, -.6, 4.6), (2, 2.6, .6, 4.3), (7, 7.6, 1.2, 3.2)], 20, 6)], .4, 3); return [P('1', [a] + big, .4, 1, 4400), P('2', small, 0, t=2300, d=1)]
@model('arm.branch')
def a_branch():
    l = [arm(.66), rod([(8.6, 10, 2, 2.7), (13, 15.4, 3.2, 2.1), (17, 21, 4.4, 1.5)], 14, 5), rod([(EX, EY - 2, EZ, 2.6), (EX - 3.6, EY + 4, EZ, 2.0), (EX - 5.6, EY + 10, EZ, 1.3)], 14, 5), rod([(EX, EY - 2, EZ, 2.6), (EX + .4, EY + 5, EZ + .4, 2.1), (EX + 2.8, EY + 12, EZ + 1, 1.3)], 14, 5), rod([(2.4, 2, 2.6, 1.8), (1.6, 5.4, 4.8, 1.3)], 12, 0)]; o = melt(l, .38, 4)
    k = path(.33)[0]; o = push(o, lambda p, n: .55 * noise.noise(Vector((p.x * 1.3 + p.y * .25, p.z * 1.5, (p.y - p.x) * .16))) - .8 * math.exp(-((p - Skin_at(o, k)).length / 1.0) ** 2) + .7 * math.exp(-(((p - Skin_at(o, k)).length - 1.9) / .6) ** 2))
    def leaf_(x, y, z, deg, s=1.0):
        q = puff(smooth([(0, 0), (-2.5, 2.4), (-2.6, 5.4), (0, 9.6), (2.6, 5.4), (2.5, 2.4)], 5), .8, steps=6, back=.6); S = Skin(q); q = melt(q, .26, 1); q = grooves(q, [[tuple(S.front(0, t)[0]) for t in np.linspace(.8, 8.6, 14)]] + [[tuple(S.front(s_ * u * 1.7, t + u * 1.6)[0]) for u in np.linspace(0, 1, 6)] for t in (2.4, 4.2, 6) for s_ in (-1, 1)], .3, .4, .08, .2); tf(q, lambda a, b, c: (a * s, b * s, c * s + .03 * b * b)); return move(turn(q, deg), x, y, z)
    return [P('1', o, 0, t=2500), P('C', [leaf_(16.8, 20.4, 4.4, -30), leaf_(EX - 5.4, EY + 9, EZ, 22, 1.05), leaf_(EX + 2.6, EY + 11, EZ + 1, -12, 1.1), leaf_(1.7, 5, 4.8, 24, .7)], 0, t=2300)]
_mem = {}
def Skin_at(o, k):
    if o.name not in _mem: _mem[o.name] = Skin(o).hit(k, (.2, -.1, 1))[0]
    return _mem[o.name]
@model('arm.paw')
def a_paw():
    c = (EX, EY + 5.4, EZ); o = melt([arm(1.18), ell(*c, 7.8, 7.0, 5.6)] + [ell(c[0] + x, c[1] + y, c[2] + .8, 3.0, 3.4, 3.4) for x, y in ((-6.2, 4.4), (-2.2, 7.2), (2.6, 7.0), (6.4, 3.8))], .42, 7); S = Skin(o)
    pads = [S.stick(tf(ell(0, 0, 0, 3.7, 3.0, 1.2, 28), lambda x, y, z: (x * (1 - .06 * y), y + .05 * x * x - .4, z)), c[0], c[1] - .8, .1)] + [S.stick(ell(0, 0, 0, 1.55, 1.85, .95, 18), c[0] + x, c[1] + y, .1) for x, y in ((-6.0, 4.6), (-2.2, 7.4), (2.6, 7.2), (6.2, 4.0))]
    w = [nail((c[0] + x, c[1] + y + 2.2, c[2] + 1.6), (x * .06, 1, .15), 3.0, 1.0) for x, y in ((-6.4, 4.4), (-2.2, 7.2), (2.6, 7.0), (6.6, 3.8))]; A = Skin(o); tu = []
    for i in range(26):
        t = .1 + .62 * (i / 26); p, d = path(t); a = i * 2.4; u = d.orthogonal().normalized(); v = d.cross(u); q, n = A.hit(p, u * cos(a) + v * sin(a)); f = (d * 1.0 + n * .25).normalized(); tu.append(rod([tuple(q - n * .9) + (1.5,), tuple(q + f * 2.2 + n * .1) + (1.25,), tuple(q + f * 4.6 + n * .35) + (.15,)], 9, 3, .6, n))
    return [P('1', [o] + tu, .4, 2, 3600), P('2', pads, 0, t=1000, d=1), P('W', w, 0, t=600, d=1)]
@model('arm.pincer')
def a_pincer():
    c = (EX, EY + 9, EZ); body = ell(c[0], c[1] - 1, c[2], 7.4, 7.6, 5.4); q = [(-6.4, 0), (-8.2, 5), (-7.4, 10), (-3.4, 15.4), (-1.6, 15.2), (-1.0, 12), (-1.9, 10.6), (-.6, 9), (-1.4, 7.4), (-.1, 5.6), (.4, 3.4), (3.0, 4.8), (3.6, 7.2), (2.6, 8.4), (4.0, 10), (3.4, 11.4), (5.4, 13.8), (7.0, 13.4), (8.6, 9), (8.0, 4), (6, 0)]
    cl = puff(smooth(q, 3), 4.4, back=4.2); move(cl, c[0], c[1], c[2]); o = melt([cl, body, rod([(EX, EY - 1, EZ, 3.7), (EX, EY + 4, EZ, 4.4)], 18, 0)], .4, 4); S = Skin(o); r = np.random.RandomState(6)
    bumps = [S.stick(ell(0, 0, 0, k, k, k * .6, 12), c[0] + x, c[1] + y, .1) for x, y, k in ((-5.4, 1, .8), (-6, 4.4, .9), (-5.2, 8, .7), (5.6, 2.6, .8), (6.4, 6, .75), (2.8, -2.4, .7), (-2.4, -3, .8), (0, 0, .6))]
    segs = [melt([rod([(-5, -4, 0, 4.4), (4.4, 4, 1, 4.2)], 20, 0)], .4, 1), melt(rod([(5.8, 5.4, 1.2, 3.9), (10, 12.6, 2.4, 3.8)], 20, 0), .4, 1), melt(rod([(10.8, 14.6, 2.6, 3.5), (EX, EY, EZ, 3.6)], 20, 0), .4, 1), rod([(-5, -4, 0, 2.6), (4.6, 4, 1, 2.6), (10, 13, 2.4, 2.6), (12.4, 21, 3.4, 2.6)], 14, 6)]
    return [P('1', segs, 0, t=1800), P('1', o, 0, t=2300), P('2', bumps, 0, t=600, d=1)]
@model('arm.drill')
def a_drill():
    y0 = EY + 5.6; ch = move(lathe([(0, -1), (4.4, -1), (5.0, .4), (7.2, 3.8), (7.8, 4.6), (7.8, 6.6), (7.2, 7.2), (0, 7.2)], 48), EX, EY, EZ); hz = [aim(rbox(0, 0, 0, .55, 1.4, .5, .3, 2), (EX + 6.3 * sin(a), EY + 2.6, EZ + 6.3 * cos(a)), (.55 * sin(a), 1, .55 * cos(a))) for a in np.linspace(0, TAU, 10, False)]
    H = 23; v = []; seg = 48; rows = 110
    for i in range(rows + 1):
        h = i / rows; r = 6.6 * (1 - h) ** .92 + .25
        for j in range(seg): a = TAU * j / seg; w = ((a / TAU * 1 - h * 4.6) % 1); f = 1 + .20 * (1 - abs(2 * w - 1) ** 1.6) - .07; v.append((EX + r * f * sin(a), y0 + 1 + H * h, EZ + r * f * cos(a)))
    d = outward(obj(v, [[i * seg + j, i * seg + (j + 1) % seg, (i + 1) * seg + (j + 1) % seg, (i + 1) * seg + j] for i in range(rows) for j in range(seg)] + [list(range(seg))[::-1], [rows * seg + j for j in range(seg)]]))
    return [P('M', elbow(melt(arm(1.02), .4, 2), .42), 0, t=1100), P('2', [ch], 0, t=600), P('K', hz, 0, t=500, d=1), P('1', d, 0, t=3000)]
@model('arm.hook')
def a_hook():
    cuff = move(lathe([(0, -2), (4.6, -2), (5.0, -1.4), (6.8, 4.8), (7.4, 5.2), (7.5, 6.6), (6.8, 7.2), (3.4, 7.8), (0, 7.8)], 44), EX, EY, EZ); band_ = [move(lathe([(5, 0), (6.55, 0), (6.8, .3), (7.0, 1.3), (6.8, 1.6), (5, 1.6)], 44), EX, EY + 2.4, EZ)]; studs = [ball(EX + 6.75 * sin(a), EY + 3.2, EZ + 6.75 * cos(a), .7, seg=12) for a in np.linspace(0, TAU, 9, False)]
    hk = rod([(EX, EY + 6, EZ, 2.2), (EX + .4, EY + 10, EZ, 2.1), (EX + 4.8, EY + 14.4, EZ, 2.1), (EX + 4.4, EY + 20.4, EZ, 2.0), (EX - .6, EY + 23.4, EZ, 1.75), (EX - 5.4, EY + 21.6, EZ, 1.35), (EX - 6.8, EY + 20.8, EZ, .8), (EX - 7.4, EY + 20.4, EZ, .3)], 18, 7); fray = [aim(rod([(0, -1, 0, 1.1), (0, 2.2, .4, .9), (.2, 4.4, .9, .2)], 8, 3), (EX + 4.2 * sin(a), EY - 3.6, EZ + 4.2 * cos(a)), (.35 * sin(a), 1, .35 * cos(a))) for a in np.linspace(0, TAU, 11, False)]
    return [P('M', elbow(melt(arm(1.02), .4, 2), .4), 0, t=1100), P('N', fray, 0, t=700, d=1), P('K', cuff, 0, t=600), P('A', band_ + studs, 0, t=1000, d=1), P('W', hk, 0, t=1000)]
@model('arm.mace')
def a_mace():
    c = Vector((EX, EY + 9, EZ)); b = ball(*c, 7, seg=40); S = Skin(b); sp, col = [], []
    for i in range(14): a = i * 2.4; u = .97 - i / 14 * .95; s = math.sqrt(1 - u * u); d = Vector((s * sin(a), u, s * cos(a))); q = c + d * 6.7; dd = Vector((d.x, max(d.y, .35), d.z)); sp.append(aim(lathe([(0, -1), (1.75, -1), (1.7, .3), (.9, 3.2), (.2, 5.6), (0, 5.7)], 16), q, dd)); col.append(aim(torus(1.85, .5, 0, .1, 0, 'y', 20, 8), q, d))
    grip = [hoop(t, 3.9, 1.0, 1.1) for t in (.86, .93, 1.0)]; return [P('M', elbow(melt(arm(1.02), .4, 2), .42), 0, t=1100), P('1', [b], 0, t=700), P('1', col, 0, t=1700, d=1), P('2', sp, 0, t=1500, d=1), P('K', grip, 0, t=800, d=1)]
@model('arm.flytrap')
def a_flytrap():
    c = (EX, EY + 7, EZ)
    def jaw(s):
        v = []; f = []; n, m = 18, 26
        for t in (0, 1.5):
            for i in range(n + 1):
                for j in range(m + 1): u = pi * i / n; w = (j / m - .5) * pi; y = -cos(u); z = sin(u) * sin(w); x = sin(u) * cos(w); v.append((c[0] + s * (.6 + (x * (6.4 - t) + 1.6 + (y + 1) * 2.0)), c[1] + 3.0 + y * (8.6 - t * .6) + 4, c[2] + z * (7.8 - t * .6)))
        k = (n + 1) * (m + 1); g = lambda i, j, o: o * k + i * (m + 1) + j
        for i in range(n):
            for j in range(m): f.append([g(i, j, 0), g(i, j + 1, 0), g(i + 1, j + 1, 0), g(i + 1, j, 0)]); f.append([g(i, j, 1), g(i + 1, j, 1), g(i + 1, j + 1, 1), g(i, j + 1, 1)])
            for j in (0, m): f.append([g(i, j, 0), g(i + 1, j, 0), g(i + 1, j, 1), g(i, j, 1)])
        return outward(obj(v, f))
    def rim(s, u, side): w = side * pi / 2; return Vector((c[0] + s * (.6 + 1.6 + (1 - cos(u)) * 2.0), c[1] + 7.0 - cos(u) * 8.3, c[2] + side * sin(u) * 7.5))
    j = [jaw(1), jaw(-1)]; T = []; lip = []
    for s in (-1, 1):
        for sd in (-1, 1):
            for u in (1.35, 1.75, 2.15, 2.55): p = rim(s, u, sd); T.append(nail(p, (-s * .75, 1.0, sd * .25), 4.6, .85, 0, 10))
        T.append(nail(rim(s, 3.0, 1) * .5 + rim(s, 3.0, -1) * .5, (-s * .7, 1, 0), 4.6, .85, 0, 10)); lip.append(rod([tuple(rim(s, u, 1)) + (.95,) for u in np.linspace(.5, 3.1, 16)] + [tuple(rim(s, u, -1)) + (.95,) for u in np.linspace(3.1, .5, 16)], 10, 0))
    st = melt([arm(.74), rod([(EX, EY - 1, EZ, 3), (EX, EY + 6, EZ, 4.4)], 16, 0)], .4, 3); lf = [move(turn(puff(smooth([(0, 0), (-2, 2.6), (-1.6, 6), (0, 8.6), (1.6, 6), (2, 2.6)], 5), .8, steps=6, back=.6), d), x, y, z) for x, y, z, d in ((6.6, 8.2, 4.4, 34), (11.6, 12, 5.2, -36))]
    return [P('C', [st], 0, t=900), P('C', lf, 0, t=700, d=1), P('1', [melt(q, .3, 1) for q in j], 0, t=2600), P('P', lip, 0, t=1300, d=1), P('W', T, 0, t=1500, d=1)]
@model('arm.flipper')
def a_flipper():
    f = puff(smooth([(-3.4, 0), (-5.6, 7), (-7.2, 15), (-6.6, 23), (-2.6, 28.6), (2.8, 28), (6.4, 21.6), (6.8, 13), (4.6, 5), (3.2, 0)], 5), 2.5, back=2.2); turn(f, -34); move(f, 5, 4, 1); o = melt([f, rod([(-5, -3.6, 0, 5), (3, 3.4, .8, 4.8), (9, 11.4, 1.4, 3.4)], 20, 6)], .42, 7); S = Skin(o); a = math.radians(-34); L = lambda x, y: (5 + x * cos(a) - y * sin(a), 4 + x * sin(a) + y * cos(a))
    ln = [[tuple(S.front(*L(x0 + (x1 - x0) * t, 12 + (y1 - 12) * t))[0]) for t in np.linspace(0, 1, 16)] for x0, x1, y1 in ((-2.6, -4.2, 24.4), (-.6, -.8, 26.2), (1.6, 2.8, 24.6))]; sp = [S.stick(ell(0, 0, 0, q, q * .9, .5, 16), *L(x, y), .08) for x, y, q in ((-1.0, 5, 1.6), (1.8, 8.4, 1.1), (-2.8, 9.4, 1.2), (.4, 1.4, 1.0))]
    return [P('1', grooves(o, ln, .7, 1.0, .3, .25), 0, t=2600), P('2', sp, 0, t=600, d=1)]
def snake_head(c, k=1.0):  # looks towards +z, a little up
    o = melt([ell(c[0], c[1] + 1.4 * k, c[2] - .6 * k, 5.6 * k, 5.0 * k, 5.6 * k), ell(c[0], c[1] - .4 * k, c[2] + 4.2 * k, 4.4 * k, 3.4 * k, 4.6 * k), both_at(c[0], 3.0 * k, lambda x: ell(x, c[1] + 4.2 * k, c[2] + 1.6 * k, 2.3 * k, 2.2 * k, 2.4 * k))], .33, 5); S = Skin(o)
    mouth = [[tuple(S.hit((c[0], c[1] - 1.2 * k + .55 * k * (abs(a) / 1.35) ** 2, c[2] + 2 * k), (sin(a), 0, cos(a)))[0]) for a in np.linspace(-1.35, 1.35, 26)]]; o = grooves(o, mouth, .42 * k, .8 * k, .16, .12); T = Skin(o); fr = lambda x, y: T.hit((c[0] + x * k, c[1] + y * k, c[2]), (0, 0, 1)); o = grooves(o, [[tuple(fr(s * 1.4 + d, 1.0)[0]) for d in (-.15, .15)] for s in (-1, 1)], .4 * k, .6 * k)
    W, I, K, G = [], [], [], []
    for s in (-1, 1):
        d = Vector((s * .5, .42, 1)).normalized(); e = Vector((c[0] + s * 3.05 * k, c[1] + 4.6 * k, c[2] + 2.3 * k)); W.append(ball(*e, 2.15 * k, seg=24)); I.append(lay(ell(0, 0, 0, 1.45 * k, 1.5 * k, .55 * k, 20), e + d * 1.75 * k, d)); K.append(lay(ell(0, 0, 0, .5 * k, 1.2 * k, .5 * k, 16), e + d * 2.0 * k, d)); G.append(ball(*(e + d * 2.35 * k + Vector((.45, .6, 0)) * k), .4 * k, seg=12))
    tg = rod([tuple(fr(0, -1.4)[0] - Vector((0, 0, 1.2))) + (.62 * k,), tuple(fr(0, -1.4)[0] + Vector((0, .5, 2.4 * k))) + (.62 * k,)], 10, 0); fk = [rod([tuple(fr(0, -1.4)[0] + Vector((0, .5, 2.2 * k))) + (.58 * k,), tuple(fr(0, -1.4)[0] + Vector((s * 1.2 * k, 1.6 * k, 4.4 * k))) + (.25,)], 9, 0) for s in (-1, 1)]
    return o, W, I, K, G, [tg] + fk
def both_at(x, d, f): return [f(x - d), f(x + d)]
@model('arm.snake')
def a_snake():
    c = (EX, EY + 4.4, EZ + 1); h, W, I, K, G, tg = snake_head(c); b = arm(.9, (EX, EY + 3.4, EZ, 3.8)); S = Skin(b); dia = []
    for i in range(7): t = .08 + .125 * i; p, d = path(t); u = Vector((d.y, -d.x, 0)).normalized(); q, n = S.hit(p, u * .5 + Vector((0, 0, 1))); s = 2.0 - .1 * i; o = puff(rounded4(s), .5, steps=5, back=.5); lay(o, q, n, .05, math.degrees(math.atan2(d.y, d.x))); dia.append(o)
    return [P('1', b, 0, t=1100), P('1', h, 0, t=1800), P('2', dia, 0, t=1100, d=1), P('W', W + G, 0, t=700, d=1), P('A', I, 0, t=300, d=1), P('K', K, 0, t=260, d=1), P('P', tg, 0, t=420, d=1)]
def rounded4(s): from m_bodies import rounded2; return rounded2([(0, -s * .72), (s, 0), (0, s * .72), (-s, 0)], .4)
@model('arm.hand')
def a_hand():
    c = (EX, EY + 3, EZ); spec = [(-8.6, 9.6, 1.2, 2.3, 1.7, -.9), (-3.4, 14.4, 1.6, 2.3, 1.7, -.4), (2.4, 14.6, 1.6, 2.3, 1.7, .3), (7.6, 11.6, 1.2, 2.2, 1.6, .9)]; o = melt([arm(.84), ell(*c, 5.4, 5.2, 3.9)] + fingers(c, spec), .38, 5); S = Skin(o); kn = []
    for x, y, z, *_ in spec:
        for t in (.42, .7): p = Vector((c[0] + x * t * 1.04, c[1] + y * t, c[2] + z * t)); d = Vector((x, y, 0)).normalized(); s = Vector((d.y, -d.x, 0)); kn.append([tuple(S.front(*(p + s * u)[:2])[0]) for u in np.linspace(-1.2, 1.2, 6)])
    o = elbow(grooves(o, kn, .36, .45, .1, .3), .42); pads = [melt([ball(c[0] + x, c[1] + y + .6, c[2] + z, 2.55, seg=22)], .3, 1) for x, y, z, *_ in spec]; nl = [lay(ell(0, 0, 0, 1.15, 1.35, .55, 16), (c[0] + x, c[1] + y + 1.0, c[2] + z + 2.4), (0, .25, 1)) for x, y, z, *_ in spec]
    return [P('1', o, 0, t=3000), P('2', pads, 0, t=1100, d=1), P('W', nl, 0, t=460, d=1)]
@model('arm.lolly')
def a_wand():
    fist = melt([ell(EX, EY + 1.6, EZ, 5.0, 5.2, 4.4)] + [rod([(EX - 3.6, EY - 1.4 + 2.4 * i, EZ + 2.4, 1.5), (EX, EY - 1.2 + 2.4 * i, EZ + 4.9, 1.6), (EX + 3.8, EY - 1.4 + 2.4 * i, EZ + 2.4, 1.5)], 12, 4) for i in range(3)] + [arm(1.0)], .36, 3); x, z = EX + 1.2, EZ + 1.2; st = rod([(x - .5, EY + 4, z, 1.7), (x + .4, EY + 18, z, 1.7)], 16, 0); sw = rod([(x - .5 + .06 * (t * 14) + 1.75 * sin(t * 15), EY + 5 + 12.4 * t, z + 1.75 * cos(t * 15), .55) for t in np.linspace(0, 1, 60)], 8, 0)
    s = puff(smooth([(a, b) for a, b in star(5, 8.6, 4.5)], 4), 3.0, back=3.0); Q = [move(turn(s, -6), x + .8, EY + 20.4, z)]; T = Skin(Q); dots = [T.stick(ell(0, 0, 0, q, q, q * .6, 14), x + .8 + a, EY + 20.4 + b, .1) for a, b, q in ((-2.4, .2, .75), (2.2, 1.0, .75))] + [T.line([(x - .8, EY + 19.4), (x + .8, EY + 18.6), (x + 2.4, EY + 19.5)], .36, .1)]
    cuff = [hoop(.86, 4.5, 1.1, 1.2)]; return [P('M', elbow(fist, .4), 0, t=2100), P('W', st, 0, t=260), P('2', [sw] + cuff, 0, t=1300, d=1), P('1', Q, 0, t=1300), P('K', dots, 0, t=460, d=1)]
@model('arm.cannon')
def a_cannon():
    y = EY - 1; o = lathe([(0, 0), (4.2, 0), (4.8, .5), (6.6, 4.4), (7.6, 5.6), (7.8, 6.4), (7.2, 7.2), (7.0, 8), (7.0, 12.6), (7.6, 13.4), (9.0, 14.2), (9.5, 15.2), (9.5, 17.8), (8.9, 18.7), (7.4, 18.7), (6.7, 18), (6.5, 14), (0, 14)], 56); move(o, EX, y, EZ); rg = [move(lathe([(6.6, 0), (7.75, 0), (8.0, .4), (8.0, 1.2), (7.75, 1.6), (6.6, 1.6)], 48), EX, y + h, EZ) for h in (8.6, 11)]
    bolts = [ball(EX + 9.4 * sin(a), y + 16.5, EZ + 9.4 * cos(a), .85, seg=12) for a in np.linspace(0, TAU, 8, False)]; bub = [ball(EX, y + 18.2, EZ, 5.6, seg=36), ball(EX + 3.4, y + 23.4, EZ + 2.4, 1.9, seg=20), ball(EX - 3.2, y + 23.0, EZ + 1.8, 1.4, seg=18)]; gl = [ell(EX + 1.9, y + 21.0, EZ + 4.4, 1.0, 1.2, .8, 14)]
    return [P('M', elbow(melt(arm(1.02), .4, 2), .4), 0, t=1100), P('1', o, 0, t=1500), P('N', rg + bolts, 0, t=1300, d=1), P('2', bub, 0, t=1100), P('W', gl, 0, t=120, d=1)]


# ---------------------------------------------------------------- legs: drawn T high; the page stretches what is above the ankle
def leg(name, tall):
    def mark(f): MODELS['leg.' + name] = lambda: f(tall + 5); return f
    return mark
def shin(T, r0, r1, z=0, y0=3): return rod([(0, y0, z, r0), (-.7, (T + y0) / 2, z * .5, (r0 + r1) / 2 * .97), (-1.4, T, 0, r1)], 24, 6)
def ground(o): return tf(o, lambda x, y, z: (x, max(y, .0), z))
def toe_lines(S, xs, z0, z1, x0=0): return [[tuple(S.hit((x * lerp(.75, 1, t), 1.5, 0), (0, sin(a), cos(a)))[0]) for t, a in ((t, lerp(1.0, .02, t)) for t in np.linspace(0, 1, 12))] for x in xs]


@leg('stubby', 7)
def l_stubby(T):
    o = ground(melt([shin(T, 6, 6.3), ell(.6, 3.4, 3.6, 6.8, 4.4, 8)] + [ell(.6 + x, 2.6, 10.2 - abs(x) * .35, 2.5, 2.6, 2.6) for x in (-4, 0, 4)], .42, 6)); S = Skin(o)
    return [P('M', o, 0, t=2700), P('N', [lay(ell(0, 0, 0, 1.35, 1.0, .5, 16), *S.hit((.6 + x, 3.4, 4), (0, .35, 1)), .05) for x in (-4, 0, 4)], 0, t=460, d=1)]
@leg('bigfoot', 8)
def l_bigfoot(T):
    t = [ell(x, 3.0, z, q, q * 1.05, q * 1.25) for x, z, q in ((-4.8, 15.0, 3.3), (-.6, 16.0, 2.6), (3.2, 15.2, 2.35), (6.6, 13.6, 2.1))]; o = ground(melt([shin(T, 5, 5.6), ell(1, 3.8, 5, 7.8, 5.0, 11)] + t, .45, 4)); S = Skin(o); nl = [lay(ell(0, 0, 0, q * .6, q * .5, .5, 18), *S.hit((x, 3.4, z), (0, .62, 1)), .05) for x, z, q in ((-4.8, 15.0, 3.3), (-.6, 16.0, 2.6), (3.2, 15.2, 2.35), (6.6, 13.6, 2.1))]
    hair = []; r = np.random.RandomState(4)
    for i in range(16): a = i * 2.4; q, n = S.hit((-.6, T * .62 + (i % 3) * 1.1, 0), (sin(a), .0, cos(a))); f = (Vector((0, -1, 0)) + n * .42).normalized(); hair.append(rod([tuple(q - n * .8 - f) + (1.3,), tuple(q + f * 2.0 + n * .3) + (1.15,), tuple(q + f * 4.0) + (.15,)], 9, 3, .6, n))
    return [P('1', [o] + hair, .4, 2, 3400), P('W', nl, 0, t=700, d=1)]
@leg('chicken', 13)
def l_chicken(T):
    toes = [rod([(0, 3.0, 0, 2.5), (sin(a) * 6 * k, 2.4, cos(a) * 6 * k, 2.1), (sin(a) * 11.4 * k, 1.8, cos(a) * 11.4 * k, 1.75)], 16, 6) for a, k in ((-.62, 1), (0, 1.1), (.62, 1), (3.1, .7))]; o = ground(melt([rod([(0, 3, 0, 2.7), (-.4, T * .45, 0, 2.4), (-.8, T - 6, 0, 3.0)], 18, 6)] + toes, .36, 4)); S = Skin(o); ln = []
    for y in np.linspace(5, T - 6.5, 5): ln.append([tuple(S.hit((-.2, y - .4 * abs(a), 0), (sin(a), 0, cos(a)))[0]) for a in np.linspace(-1.3, 1.3, 10)])
    for a, k in ((-.62, 1), (0, 1.1), (.62, 1)):
        for t in (4.6, 6.8, 9): c = Vector((sin(a) * t * k, 1.6, cos(a) * t * k)); s = Vector((cos(a), 0, -sin(a))); ln.append([tuple(S.hit(c, Vector((0, 1, 0)) + s * u)[0]) for u in np.linspace(-1.2, 1.2, 8)])
    o = grooves(o, ln, .38, .45, .12, .25); cl = [aim(spike(3.4, 1.2, .0, 12, .2, 1.2), (sin(a) * 11.9 * k, 2.0, cos(a) * 11.9 * k), (sin(a), .1, cos(a))) for a, k in ((-.62, 1), (0, 1.1), (.62, 1), (3.1, .7))]
    r = np.random.RandomState(3); th = ell(-1.2, T - 1.4, 0, 5.8, 6.4, 5.6); H = Skin(th); f = fur(H, 40, 6.0, 2.2, (-1.2, T - 1.4, 0), (0, -1, 0), .5, None, 5)
    return [P('A', o, 0, t=2600), P('W', [ground(c) for c in cl], 0, t=600, d=1), P('1', [th] + f, .38, 1, 2800)]
@leg('robot', 10)
def l_robot(T):
    sh = [rbox(.4, 3.0, 2.4, 6.4, 3.0, 9, 1.4, 4)]; sole = [rbox(.4, .9, 2.4, 6.9, .9, 9.5, .5, 3)]; toe = [cut(rbox(.4, 4.0, 8.6, 5.0, 2.6, 3.6, 1.2, 4), rbox(.4, -5, 8, 20, 6, 20, .1, 1))]; ank = spin([(0, 0), (4.6, 0), (4.8, .4), (4.8, 1.6), (3.6, 2.4), (0, 2.4)], .1, 5.6, 0, seg=36); rod_ = rod([(0, 5, 0, 3.0), (-1.2, T, 0, 3.0)], 24, 0)
    bel = [spin([(2.8, 0), (4.2, 0), (4.6, .4), (4.6, 1.0), (4.2, 1.4), (2.8, 1.4)], -.1 * i * 1.6 / 2, 8.6 + 1.85 * i, 0, seg=36) for i in range(max(2, int((T - 9) / 1.9)))]; pis = [rod([(s * 4.4, 5.8, -2.6, .9), (s * 3.6 - .8, T - 1.5, -2.6, .9)], 12, 0) for s in (-1, 1)]; b = [spin([(0, 0), (1.0, 0), (1.0, .4), (.6, .8), (0, .85)], .4 + x, 3.6, 11.2, axis='z', seg=14) for x in (-5.2, 5.2)]
    return [P('1', sh + [rod_], 0, t=800), P('2', toe + bel + [ank], 0, t=2100, d=1), P('K', sole, 0, t=360, d=1), P('N', pis + b, 0, t=700, d=1)]
@leg('tentacles', 9)
def l_tentacles(T):
    A = [(.45, 12.6), (1.7, 11), (-.55, 12.6), (-1.7, 10), (2.8, 9.6)]; l = [ell(-1.4, T - 1, 0, 5, 5.4, 5)]
    for a, q in A: s, c = sin(a), cos(a); l.append(rod([(-1.4, T - 1, 0, 3.8), (s * 4, T * .42, c * 4, 3.3), (s * q * .8, 2.8, c * q * .8, 2.8), (s * q * 1.18 + c * 1.2, 1.9, c * q * 1.18 - s * 1.2, 2.0), (s * q * 1.34 + c * 3.4, 1.6, c * q * 1.34 - s * 3.4, 1.5), (s * q * 1.2 + c * 5.0, 1.3, c * q * 1.2 - s * 5.0, 1.0)], 16, 7))
    o = ground(melt(l, .4, 4)); S = Skin(o); sp = []
    for a, q in A:
        for t, k in ((.5, 1.25), (.74, 1.05), (.96, .85)): p, n = S.hit((sin(a) * q * t, 1.2, cos(a) * q * t), (sin(a) * .2, 1, cos(a) * .2)); sp.append(lay(ell(0, 0, 0, k, k, .42, 14), p, n, .06))
    return [P('1', o, 0, t=3000), P('2', sp, 0, t=1100, d=1)]
@leg('hoof', 11)
def l_hoof(T):
    leg_ = melt([rod([(0, 6, 1.4, 4.4), (.2, T * .55, -1, 3.7), (-1.4, T, 0, 6.4)], 22, 7)], .42, 3); hf = [tf(lathe([(0, 0), (7.4, 0), (7.6, .5), (5.6, 6.0), (4.8, 6.6), (0, 6.6)], 48), lambda x, y, z: (x, y, z * 1.06 + 1.6 + (6 - y) * .12))]; hf = cut(hf[0], bevel(prism([(-.5, -1), (.5, -1), (.16, 5.2), (-.16, 5.2)], 2.4, 20, 0), .05, 1)); hf = melt(hf, .33, 2); S = Skin(hf); hf = grooves(hf, [[tuple(S.hit((0, y, 1.6), (sin(a), 0, cos(a)))[0]) for a in np.linspace(.12, TAU - .12, 60)] for y in (1.9, 3.7)], .35, .35, .08)
    f = [];
    for i in range(18): a = TAU * i / 18; d = Vector((sin(a), 0, cos(a))); k = 1 + .25 * (i % 2); f.append(rod([(4.2 * d.x, 9.2, 1.2 + 4.2 * d.z, 1.5), (6.0 * d.x, 6.8, 1.4 + 6.0 * d.z, 1.6), (6.9 * d.x * 1.05, 6.8 - 3.4 * k, 1.6 + 6.9 * d.z * 1.05, .2)], 9, 4))
    return [P('1', leg_, 0, t=1100), P('2', f, .36, 1, 2300, 1), P('K', ground(hf), 0, t=1500)]
@leg('wheel', 13)
def l_wheel(T):
    y = 9.0; tire = spin([(5.6, -3.0), (6.6, -3.5), (8.2, -3.4), (8.8, -2.7), (9.0, -1.5), (9.0, 1.5), (8.8, 2.7), (8.2, 3.4), (6.6, 3.5), (5.6, 3.0)], 0, y, 0, axis='x', seg=96); tread = []
    for i in range(22):
        a = TAU * i / 22
        for s in (-1, 1): b = rbox(0, 0, 0, 1.35, .5, .62, .25, 2); turn(b, s * 24, 'Y'); move(b, s * 1.55, 8.95, 0); turn(b, math.degrees(a) + s * 4, 'X'); tread.append(move(b, 0, y, 0))
    rim = [spin([(0, -3.0), (5.4, -3.0), (5.9, -3.2), (6.1, -2.8), (6.1, 2.8), (5.9, 3.2), (5.4, 3.0), (5.0, 2.2), (0, 2.2)], 0, y, 0, axis='x', seg=56)]; spk = [];
    for i in range(5): b = rbox(2.7, 3.2, 0, .55, 2.4, .85, .35, 3); turn(b, 72 * i, 'X'); spk.append(move(b, 0, y, 0))
    hub = spin([(0, 2), (2.0, 2), (2.0, 3.6), (1.5, 4.2), (0, 4.3)], 0, y, 0, axis='x', seg=28)
    fork = melt([rod([(-4.9, y, 0, 2.1), (-4.8, T - 5, 0, 2.3), (-3, T - .8, 0, 4.2)], 18, 6), rod([(-6.0, y, 0, 2.4), (-3.4, y, 0, 2.4)], 18, 0)], .4, 3); return [P('M', fork, 0, t=1000), P('K', [tire] + tread, 0, t=3600), P('1', rim + spk, 0, t=1500), P('2', hub, 0, t=300, d=1)]
@leg('spring', 13)
def l_spring(T):
    n = 3.6; coil = rod([(lerp(0, -1.4, t) + 4.3 * sin(t * TAU * n), lerp(5.2, T - 2.6, t), 4.3 * cos(t * TAU * n), 1.55) for t in np.linspace(0, 1, 90)], 14, 0); cap_ = [spin([(0, 0), (5.4, 0), (5.9, .5), (5.9, 1.9), (5.4, 2.6), (3, 4), (0, 4.4)], -1.4, T - 3.6, 0, seg=36), rod([(0, 4, 0, 2.4), (-1.4, T - 2, 0, 2.4)], 18, 0)]
    sh = ground(melt([ell(.4, 3.0, 3.4, 6.6, 3.8, 9), rod([(0, 3, 0, 5.4), (0, 5.4, 0, 4.9)], 20, 0)], .42, 4)); S = Skin(sh); sole = ground(outward(tf(lathe([(0, 0), (1.0, 0), (1.06, .25), (1.06, .85), (1.0, 1.1), (0, 1.1)], 56), lambda x, y, z: (.4 + x * 6.7, y * 1.5, 3.4 + z * 9.0)))); lace = [rod([tuple(S.hit((.4 - 1.9 * s, 2, z), (0, 1, 0))[0] + Vector((0, .1, 0))) + (.42,), tuple(S.hit((.4, 2, z + .7), (0, 1, 0))[0] + Vector((0, .35, 0))) + (.42,), tuple(S.hit((.4 + 1.9 * s, 2, z + 1.4), (0, 1, 0))[0] + Vector((0, .1, 0))) + (.42,)], 8, 3) for z in (5.2, 7.0) for s in (-1, 1)]
    return [P('2', coil, 0, t=2300), P('N', cap_, 0, t=700), P('1', sh, 0, t=1100), P('W', [sole], 0, t=460, d=1), P('K', lace, 0, t=500, d=1)]
@leg('boot', 9)
def l_boot(T):
    o = ground(melt([rod([(0, 4, 0, 5.6), (-.3, 7.6, 0, 5.7), (-.5, 9.4, 0, 6.2)], 24, 5), ell(.6, 4, 5, 6.5, 5.0, 9), ell(.6, 3.4, 9.8, 5.6, 4.6, 4.8)], .42, 6)); S = Skin(o); o = grooves(o, [[tuple(S.hit((.4, 4, 9.0), (sin(a), .35 + .75 * cos(a) ** 2 * 1.4, -.25 * cos(a)))[0]) for a in np.linspace(-1.5, 1.5, 18)], [tuple(S.hit((-.2, 7.2, 0), (sin(a), .12 * sin(a * 3), cos(a)))[0]) for a in np.linspace(-1.4, 1.4, 14)]], .5, .6, .2, .25)
    sole = []; ol = smooth([(-5.8, -4), (-6.2, 2), (-6.4, 7), (-5.6, 12), (-2.4, 14.6), (3.4, 14.6), (6.8, 12), (7.4, 7), (6.8, 2), (6.2, -4), (3, -6.2), (-2.8, -6.2)], 4); ol = [(.5 + (a - .5) * .92, 4.4 + (b - 4.4) * .93) for a, b in ol]; s = prism(ol, 0, 1.9, .5, 3); tf(s, lambda x, y, z: (x, z, y)); sole.append(outward(s)); tr = [outward(tf(rbox(0, 0, 0, .5, .55, .6, .2, 2), lambda x, y, z, p=p: (p[0] * 1.03 + x, .75 + y, p[1] * 1.02 + z))) for p in ol[::4]]
    cuff = [melt([tf(torus(5.7, 1.5, axis='y', n=60, m=14), lambda x, y, z: (x - .5, y * 1.15 + 9.6, z))] + [ball(-.5 + 6.2 * sin(a), 9.6 + .7 * sin(i * 2.6), 6.2 * cos(a), 1.35, seg=12) for i, a in enumerate(np.linspace(0, TAU, 22, False))], .35, 2)]; bk = [aim(rbox(0, 0, 0, 1.6, 1.3, .5, .35, 3), *S.hit((.4, 6.4, 0), (0, .25, 1)))] if 0 else [S_box(S)]
    return [P('M', shin(T, 4.4, 5.6), 0, t=600), P('1', o, 0, t=1700), P('W', cuff, 0, t=1300, d=1), P('K', sole + tr, 0, t=1300, d=1), P('A', bk, 0, t=300, d=1)]
def S_box(S): p, n = S.hit((.4, 6.0, 0), (0, .5, 1)); o = cut(rbox(0, 0, 0, 1.9, 1.6, .55, .4, 3), rbox(0, 0, 0, 1.05, .8, 2, .2, 2)); return lay(o, p, n, -.1)
@leg('frog', 8)
def l_frog(T):
    A = (-.85, 0, .85); q = []; c = (1, -3)
    for i in range(3):
        a = A[i]; q.append((c[0] + sin(a) * 18.4, c[1] + cos(a) * 18.4))
        if i < 2: b = (A[i] + A[i + 1]) / 2; q.append((c[0] + sin(b) * 13.4, c[1] + cos(b) * 13.4))
    web = puff(smooth([(c[0] - 4.6, c[1] - 1)] + q + [(c[0] + 4.6, c[1] - 1), (c[0], c[1] - 4)], 6), 2.2, back=0); tf(web, lambda x, y, z: (x, max(z, 0) + .02, y)); web = outward(web)
    toes = [rod([(1, 4.2, -1.6, 3.2), (c[0] + sin(a) * 9, 2.8, c[1] + cos(a) * 9, 2.2), (c[0] + sin(a) * 17, 2.0, c[1] + cos(a) * 17, 1.9)], 16, 6) for a in A]; o = ground(melt([shin(T, 4.6, 6.2), web] + toes, .42, 3)); S = Skin(o); tips = [ground(ell(c[0] + sin(a) * 18, 2.3, c[1] + cos(a) * 18, 2.9, 2.4, 2.9, 24)) for a in A]; sp = [lay(ell(0, 0, 0, k, k * .9, .45, 14), *S.hit((-.6, y, 0), (sin(a), .2, cos(a))), .06) for a, y, k in ((.7, T - 5, 1.3), (-.5, T - 3.4, 1.0), (1.9, T - 4.4, 1.2), (3.2, T - 5, 1.3), (4.6, T - 4, 1.1))]
    return [P('1', o, 0, t=2600), P('2', tips, 0, t=900, d=1), P('2', sp, 0, t=500, d=1)]
@leg('lizard', 9)
def l_lizard(T):
    t = [rod([(.4 + x * .5, 3.2, 6, 2.6), (.4 + x, 2.6, z, 2.3)], 14, 0) for x, z in ((-4.6, 11), (0, 12.6), (4.6, 11))]; o = ground(melt([shin(T, 5, 6.4), ell(.4, 3.4, 4, 5.8, 4.2, 7)] + t, .4, 5)); S = Skin(o); sc = []
    for i in range(20): a = (i * 2.4) % TAU; y = 6.2 + (T - 9) * ((i * 7) % 20) / 20; p, n = S.hit((-.5, y, 0), (sin(a), .1, cos(a))); k = 1.3 - .3 * ((i * 3) % 4) / 4; sc.append(lay(ell(0, 0, 0, k, k * .85, .5, 12), p, n, .08))
    cl = [ground(aim(spike(5.2, 1.75, .06, 14, .2, 1.4), (.4 + x * 1.04, 2.7, z + 1.4), (x * .05, -.08, 1))) for x, z in ((-4.6, 11), (0, 12.6), (4.6, 11))]; return [P('1', o, 0, t=2100), P('2', sc, 0, t=1300, d=1), P('W', cl, 0, t=800, d=1)]
@leg('bunny', 8)
def l_bunny(T):
    ear = lambda s: rod([(.4 + s * 2.4, 8.4, 5, 2.2), (.4 + s * 3.6, 13, 4.4, 2.5), (.4 + s * 4.8, 18, 3, 1.5)], 16, 6, .7, (0, 0, 1)); o = ground(melt([ell(.4, 4.8, 5, 6.8, 5.8, 9), ell(-1.6, 3.6, 12, 2.6, 2.2, 2.4), ell(2.4, 3.6, 12, 2.6, 2.2, 2.4), ear(-1), ear(1)], .4, 4)); S = Skin(o)
    f = lambda x, y: S.hit((.4 + x, y, 4), (0, .12, 1)); K = [lay(ell(0, 0, 0, .95, 1.2, .7, 18), *f(s * 2.8, 6.6), .1) for s in (-1, 1)]; G = [ball(*(f(s * 2.8 + .3, 7.0)[0] + Vector((0, 0, .5))), .35, seg=10) for s in (-1, 1)]; nose = lay(ell(0, 0, 0, 1.05, .8, .8, 16), *f(0, 5.2), .1); inn = [S.stick(tf(ell(0, 0, 0, 1.1, 3.2, .5, 18), lambda x, y, z, s=s: (x + s * .12 * y, y, z)), .4 + s * 3.7, 13.4, .05, .8) for s in (-1, 1)]; tth = [lay(rbox(0, 0, 0, .55, .75, .35, .2, 2), *f(s * .6, 2.9), 0) for s in (-1, 1)]; pom = [ball(.4, 5.2, -4.2, 2.6, seg=20)]
    cuff = melt([tf(torus(5.4, 1.35, axis='y', n=48, m=12), lambda x, y, z: (x - .3, y + 8.6, z))], .35, 1); return [P('M', shin(T, 4.6, 5.8), 0, t=600), P('1', o, 0, t=2400), P('N', [cuff], 0, t=600, d=1), P('2', inn + [nose], 0, t=600, d=1), P('K', K, 0, t=360, d=1), P('W', G + tth + pom, 0, t=700, d=1)]
@leg('stump', 8)
def l_stump(T):
    r = np.random.RandomState(7); l = [shin(T, 5.2, 6.0)]
    for i, a in enumerate((.35, 1.4, 2.5, 3.6, 4.6, 5.6)): q = 11 + 2.6 * (i % 2); b = a + .25 * (1 if i % 2 else -1); l.append(rod([(0, 7.4, 0, 3.8), (sin(a) * 5, 4, cos(a) * 5, 3.2), (sin(a) * q * .8, 1.9, cos(a) * q * .8, 2.1), (sin(b) * q, 1.0, cos(b) * q, 1.1)], 14, 6))
    o = ground(melt(l, .42, 4)); o = push(o, lambda p, n: .75 * noise.noise(Vector((math.atan2(p.x, p.z) * 3.1, p.y * .16, hypot(p.x, p.z) * .16))) if p.y > .3 else 0); S = Skin(o); m = [lay(spin([(0, -.4), (.9, -.4), (.8, 1.0), (2.0, 1.1), (1.7, 2.0), (.9, 2.6), (0, 2.8)], soft=2, seg=18, axis='z'), *S.hit((0, y, 0), (sin(a), .2, cos(a))), .2) for a, y in ((.75, 6.2), (1.0, 8.4))]; mo = [lay(ell(0, 0, 0, k, k * .8, .6, 12), *S.hit((0, y, 0), (sin(a), .5, cos(a))), .1) for a, y, k in ((-.7, 6, 1.6), (-.95, 7.2, 1.3), (-.5, 7.6, 1.0), (2.9, 6.2, 1.7), (3.3, 7.2, 1.2))]
    return [P('1', o, 0, t=3000), P('2', m, 0, t=600, d=1), P('C', mo, 0, t=460, d=1)]
@leg('peg', 13)
def l_peg(T):
    o = spin([(0, 0), (3.6, 0), (3.8, .5), (3.2, 5), (2.9, 7.6), (3.3, 8.4), (3.0, 9.2), (3.6, T - 7.6), (5.2, T - 5.6), (5.6, T - 5), (5.6, T - 3.8), (5.0, T - 3.2), (0, T - 3.2)], seg=48); push(o, lambda p, n: .25 * noise.noise(Vector((p.x * 1.5, p.y * .15, p.z * 1.5))) if abs(n.y) < .6 else 0); tf(o, lambda x, y, z: (x - .06 * y, y, z)); fer = [tf(lathe([(3, 0), (4.4, 0), (4.6, .3), (4.4, 3.4), (4.0, 3.8), (3, 3.8)], 40), lambda x, y, z: (x, y, z))]
    k = ground(ell(-1.4, T, 0, 5.8, 5.2, 5.8)); st = [aim(rbox(0, 0, 0, .8, 1.7, .4, .25, 2), (-1.1 + 5.5 * sin(a), T - 4.2, 5.5 * cos(a)), (.0 * sin(a), 1, 0)) for a in (0, TAU / 3, 2 * TAU / 3)]; [tf(s, lambda x, y, z: (x, y, z)) for s in st]; return [P('M', k, 0, t=600), P('1', o, 0, t=1500), P('K', fer, 0, t=360, d=1), P('A', [tf(torus(5.7, .55, axis='y', n=48, m=10), lambda x, y, z: (x - .06 * (T - 4.4), y + T - 4.4, z))], 0, t=500, d=1)]


# ---------------------------------------------------------------- tails
def tube(pts, seg=20, soft=7): return rod(pts, seg, soft)
def rings_on(o, pts, ts, w=.5, deep=.6, up=None):  # creases right round a tail
    S = Skin(o); l = []
    for t in ts:
        p, d = path(t, pts); u = d.orthogonal().normalized(); v = d.cross(u); l.append([tuple(S.hit(p, u * cos(a) + v * sin(a))[0]) for a in np.linspace(0, TAU, 28)])
    return grooves(o, l, w, deep, .15)
@model('tail.curly')
def t_curly():
    pts = [(0, -3, 6, 5), (0, 3, -5, 4.4), (0, 12, -11.6, 3.8), (2.4, 20.4, -12.4, 3.4), (7, 25, -8.4, 3.0), (6.4, 28.6, -2.8, 2.7), (.6, 31.4, -2.6, 2.4), (-2.6, 34, -7.6, 2.0), (1.4, 36.8, -11.0, 1.5), (5, 38.8, -9.4, .9)]; o = rings_on(melt(tube(pts, 20, 8), .4, 2), pts, np.linspace(.2, .9, 13), .42, .5)
    return [P('1', o, 0, t=3000), P('2', tuft((5, 38.4, -9.4), (.5, .8, .5), 5, 4.0, .9, .8, 2), .3, 1, 500, 1)]
@model('tail.dino')
def t_dino():
    pts = [(0, -5, 7, 10), (0, 1, -5, 7.8), (0, 9, -14, 5.2), (0, 19, -20.6, 3.0), (0, 27, -23, 1.0)]; o = melt(tube(pts, 28, 8), .45, 3); S = Skin(o); pl, sc = [], []
    for i in range(8):
        t = .28 + .092 * i; p, d = path(t, pts); u = Vector((0, d.z, -d.y)).normalized(); u = u if u.y > 0 or u.z > 0 else -u; q, n = S.hit(p, Vector((0, .75, .9 if i < 6 else .5))); h = (7.4 - .62 * i); pl.append(aim(tf(puff(smooth([(-h * .42, -1.4), (-h * .52, h * .2), (-h * .1, h), (h * .16, h * .92), (h * .52, h * .2), (h * .42, -1.4)], 4), .95, steps=6, back=.95), lambda x, y, z: (z, y, -x)), q, (0, 1, max(.0, n.z) * .5 - .1)))
    r = np.random.RandomState(5)
    for i in range(22): t = .16 + .7 * i / 22; p, d = path(t, pts); s = 1 if i % 2 else -1; q, n = S.hit(p, (s, .9 * r.rand() - .3, .5 * r.rand())); k = (1.7 - 1.2 * i / 22); sc.append(lay(ell(0, 0, 0, k, k * .85, .5, 12), q, n, .08))
    return [P('M', o, 0, t=2100), P('2', pl, 0, t=2300, d=1), P('N', sc, 0, t=1200, d=1)]
@model('tail.devil')
def t_devil():
    pts = [(0, -3, 6, 4.6), (0, 3, -5, 3.5), (3, 12, -11, 2.9), (0, 20.4, -13.4, 2.6), (-3, 27, -13, 2.3), (-3, 31, -13, 2.1)]; o = melt(tube(pts, 18, 8), .38, 2); sp = puff(smooth([(0, 15), (2.4, 10), (7.4, 4.0), (6.4, 1.6), (2.6, 3.0), (1.4, -1), (-1.4, -1), (-2.6, 3.0), (-6.4, 1.6), (-7.4, 4.0), (-2.4, 10)], 5), 2.1, back=2.1); S = Skin(sp); sp = melt(sp, .33, 2); sp = grooves(sp, [[tuple(S.hit((0, y, 0), (0, 0, s))[0]) for y in np.linspace(1.5, 12.6, 18)] for s in (1, -1)], .45, .7, .15, .2); move(sp, -3, 29.8, -13); return [P('1', o, 0, t=1500), P('P', sp, 0, t=1700)]
@model('tail.scorpion')
def t_scorpion():
    C = [(0, 0, 0, 6.6), (0, 7.4, -7.6, 6.0), (0, 16, -12.4, 5.5), (0, 25, -13.2, 5.1), (0, 33.4, -10.2, 5.4)]; seg = []
    for i, (x, y, z, r) in enumerate(C):
        a = Vector(C[max(i - 1, 0)][:3]); b = Vector(C[min(i + 1, 4)][:3]); d = (b - a).normalized(); o = lathe([(0, -r * .85), (r * .6, -r * .8), (r * .9, -r * .35), (r, r * .25), (r * 1.02, r * .62), (r * .86, r * .84), (0, r * .9)], 36, soft=4); seg.append(aim(o, (x, y, z), d))
    core = rod([(x, y, z, r * .66) for x, y, z, r in C], 18, 6); S = Skin(seg); b = [];
    for i, (x, y, z, r) in enumerate(C):
        for s in (-1, 1): q, n = S.hit((x, y + 1, z), (s * .9, .5, .6 if i > 2 else -.2)); b.append(lay(ell(0, 0, 0, 1.1, 1.1, .7, 14), q, n, .1))
    st = rod([(0, 34.6, -8.4, 3.6), (0, 40.4, -6.4, 2.5), (0, 44.4, -2.4, 1.5), (0, 46.6, 1.6, .25)], 18, 7); return [P('1', seg + [core], 0, t=2800), P('2', b, 0, t=800, d=1), P('K', st, 0, t=700)]
@model('tail.fish')
def t_fish():
    pts = [(0, -4, 6, 8), (0, 3, -6, 5.8), (0, 12, -13, 3.3), (0, 16, -14, 2.8)]; o = melt(tube(pts, 26, 7), .42, 2); S = Skin(o); sc = []
    for r in range(6):
        t = .22 + .115 * r; p, d = path(t, pts); u = Vector((1, 0, 0)); v = d.cross(u).normalized(); m = 9 - r
        for i in range(m): a = TAU * (i + .5 * (r % 2)) / m; q, n = S.hit(p, u * cos(a) + v * sin(a)); w = 2.5 - .24 * r; o2 = puff([(w * cos(e), w * .9 * sin(e)) for e in np.linspace(0, TAU, 18, False)], .55, steps=4, back=.5); f = d - n * d.dot(n); z = n; x_ = f.cross(z).normalized(); f.normalize(); m4 = Matrix((x_, f, z)).transposed(); tf(o2, lambda a_, b_, c_: Vector(q) + m4 @ Vector((a_, b_, c_ + .05 + .18 * (b_ / w)))); sc.append(outward(o2))
    f = puff(smooth([(0, -2), (-2.6, 2), (-7.4, 8), (-10.6, 16.4), (-7.6, 18.4), (-3.4, 15.0), (0, 11.4), (3.4, 15.0), (7.6, 18.4), (10.6, 16.4), (7.4, 8), (2.6, 2)], 5), 1.7, back=1.7); F = Skin(f); f = melt(f, .36, 2); f = grooves(f, [[tuple(F.hit((x * t, 2 + (y - 2) * t, 0), (0, 0, s))[0]) for t in np.linspace(.12, .93, 16)] for x, y in ((-9, 16.4), (-6.6, 15.6), (-3.8, 12.8), (0, 11), (3.8, 12.8), (6.6, 15.6), (9, 16.4)) for s in (1, -1)], .45, .55, .15, .2); move(f, 0, 14.6, -14)
    return [P('1', o, 0, t=1100), P('A', sc, 0, t=2900, d=1), P('2', f, 0, t=2500)]
@model('tail.pom')
def t_pom():
    c = ball(0, 10, -10, 5.6, seg=30); S = Skin(c); t = []
    for i in range(64): u = 1 - 2 * (i + .5) / 64; a = i * 2.4; s = math.sqrt(1 - u * u); d = Vector((s * sin(a), u, s * cos(a))); q = Vector((0, 10, -10)) + d * 5; e = Vector((sin(i * 5.1), cos(i * 3.3), sin(i * 1.7))) * .45; t.append(rod([tuple(q) + (1.5,), tuple(q + (d + e * .5).normalized() * 2.2) + (1.55,), tuple(q + (d + e).normalized() * 4.2) + (.4,)], 9, 3))
    return [P('M', melt(rod([(0, -2, 5, 4), (0, 4, -5, 3.4), (0, 7, -8, 3.2)], 18, 5), .4, 1), 0, t=600), P('W', [c] + t, .36, 1, 4600)]
@model('tail.bolt')
def t_bolt():
    q = [(1, .4), (6.4, -.4), (11.4, 8.6), (15.6, 7.8), (18.6, 16.4), (23.6, 15.8), (27, 37), (16.6, 24.2), (12.8, 25), (10.6, 15.6), (6, 16.4)]; o = prism(q, -2.4, 2.4, 1.1, 4); tf(o, lambda x, y, z: (z, y, -x)); o = outward(o); inn = prism(place([(a, b) for a, b in q], 0, 0, 0, 1), -2.9, 2.9, 0); C = Vector((13.4, 15.4, 0)); tf(inn, lambda x, y, z: (C.x + (x - C.x) * .62, C.y + (y - C.y) * .66, z)); inn = bevel(inn, .4, 2); tf(inn, lambda x, y, z: (z, y, -x))
    return [P('M', rod([(0, -2, 5, 4), (0, 4, -3.6, 3.6)], 20, 0), 0, t=400), P('A', o, 0, t=700), P('W', outward(inn), 0, t=500, d=1)]
@model('tail.fox')
def t_fox():
    pts = [(0, -3, 6, 4.2), (0, 4, -6, 4.8), (0, 13, -12.6, 6.4), (0, 24, -14.6, 6.0), (0, 33, -11.6, 3.0), (0, 39, -8.6, .8)]; core = melt(tube(pts, 26, 8), .5, 2); S = Skin(core)
    def locks(t0, t1, n, l, w, seed):
        r = np.random.RandomState(seed); out = []
        for i in range(n):
            t = lerp(t0, t1, (i + .5) / n); p, d = path(t, pts); u = d.orthogonal().normalized(); v = d.cross(u); a = i * 2.4; q, m = S.hit(p, u * cos(a) + v * sin(a)); f = (d - m * d.dot(m)).normalized(); L = l * (.85 + .3 * r.rand()); e = []
            for k, rr in ((-.2, .6), (.1, 1), (.45, .85), (.75, .5), (1, .1)): g = q + f * L * k; b, bn = S.near(g); e.append(tuple(b + bn * (.35 * w * k * 1.2 - (.7 if k < 0 else 0)) + (f * 1.5 if k == 1 and (g - b).length > 1 else Vector((0, 0, 0)))) + (max(w * rr, .15),))
            out.append(rod(e, 8, 2, .6, m))
        return out
    a = [copy(core)] + locks(.3, .62, 60, 8, 2.3, 1); lo = cut(core, rbox(0, 60 + 24.6, 0, 60, 60, 60, .1, 1), 'DIFFERENCE'); bpy.data.objects.remove(a[0]); hi = melt(tube(pts, 26, 8), .5, 2); hi = cut(hi, rbox(0, 60 + 23.6, 0, 60, 60, 60, .1, 1), 'INTERSECT'); return [P('1', [lo] + a[1:], .38, 1, 4200), P('W', [hi] + locks(.655, .93, 34, 7.4, 2.0, 2), .36, 1, 2600)]
@model('tail.club')
def t_club():
    pts = [(0, -3, 6, 6), (0, 4, -6, 4.7), (0, 13, -13, 4.0), (0, 22, -15, 3.6)]; o = rings_on(melt(tube(pts, 22, 8), .4, 2), pts, np.linspace(.3, .88, 7), .5, .6); c = Vector((0, 27.4, -15)); b = [ell(0, 27.4, -15, 6.8, 6.4, 6.8, 36)]; w = []
    for i in range(12): u = .95 - 1.05 * i / 12; a = i * 2.4; s = math.sqrt(max(0, 1 - u * u)); d = Vector((s * sin(a), u, s * cos(a))); w.append(aim(lathe([(0, -1), (2.0, -1), (1.8, .5), (.9, 3.4), (.2, 5.6), (0, 5.7)], 16), c + d * 6.2, (d.x, max(d.y, .35), d.z)))
    col = [aim(tf(torus(4.0, 1.1, axis='y', n=40, m=12), lambda x, y, z: (x, y, z)), (0, 21, -14.9), (0, 1, -.15))]; return [P('1', o, 0, t=1800), P('2', b, 0, t=700), P('A', col, 0, t=460, d=1), P('W', w, 0, t=1300, d=1)]
@model('tail.leaf')
def t_leaf():
    pts = [(0, -3, 6, 4), (0, 3, -5, 3.1), (0, 10, -10.6, 2.5), (0, 15, -12.4, 1.9)]; st = melt(tube(pts, 16, 7), .36, 2); q = [(0, -1), (-3.4, 2), (-7.4, 8), (-8.2, 14), (-6, 21), (-2.4, 26.4), (0, 29.6), (2.4, 26.4), (6, 21), (8.2, 14), (7.4, 8), (3.4, 2)]; l = puff(smooth(q, 5), 1.7, back=1.5); S = Skin(l); l = melt(l, .36, 2); vv = [[tuple(S.hit((0, y, 0), (0, 0, s))[0]) for y in np.linspace(0, 27, 26)] for s in (1, -1)] + [[tuple(S.hit((k * u * 6.6 * (1 - abs(y - 12) / 26), y + u * 4.4, 0), (0, 0, s))[0]) for u in np.linspace(0, 1, 9)] for y in (3.5, 8, 12.5, 17, 21) for k in (-1, 1) for s in (1, -1)]
    l = grooves(l, vv, .45, .6, .2, .1); tf(l, lambda x, y, z: (x, y + 11, z - 11.4 - .012 * y * y + .045 * x * x)); return [P('1', st, 0, t=800), P('C', l, 0, t=2900)]
@model('tail.flame')
def t_flame():
    pts = [(0, -3, 6, 5.4), (0, 3, -6, 4.2), (0, 12, -12, 3.5), (0, 20, -13, 3.5)]; o = rings_on(melt(tube(pts, 20, 7), .4, 2), pts, (.42, .56, .7, .84), .45, .5); z = -13
    def tongue(x, y, z0, h, r, bx, bz=0): return rod([(x * .5, y - 1, z0, r * .8), (x, y + h * .22, z0, r), (x + bx * .5, y + h * .55, z0 + bz * .5, r * .68), (x + bx * .1, y + h * .82, z0 + bz * .8, r * .32), (x + bx, y + h, z0 + bz, .2)], 18, 7)
    A = [tongue(0, 22, z, 23, 6.0, 2.4), tongue(4.2, 23, z, 14, 3.4, 3.6), tongue(-4.4, 23, z, 12, 3.4, -3.4), tongue(0, 23, z - 4, 13, 3.4, -1, -3)]; R = [tongue(.4, 21.6, z + 3.6, 14.4, 3.7, -2.0, .6), tongue(-1.8, 21.6, z + 4.0, 8.6, 2.2, -2, .8)]; return [P('1', o, 0, t=1500), P('A', A, .4, 5, 1900), P('P', R, .34, 4, 900, 1)]
@model('tail.snake')
def t_snake():
    pts = [(0, -3, 6, 5), (0, 3, -5, 4.5), (0, 13, -13, 4.1), (0, 23, -13.6, 3.9), (0, 28, -12, 3.8)]; b = melt(tube(pts, 20, 7), .4, 1); h, W, I, K, G, tg = snake_head((0, 29, -11.4)); S = Skin(b); dia = []
    for i in range(6): t = .22 + .115 * i; p, d = path(t, pts); q, n = S.hit(p, (0, -d.z, d.y) if False else Vector((0, d.z, -d.y)) * -1); s = 2.1; dia += [lay(puff(rounded4(s), .5, steps=5, back=.5), *S.hit(p, Vector((k, 0, 0)) + n * .55), .05, 90 if k > 0 else 90) for k in (-1, 1)]
    return [P('1', b, 0, t=1100), P('1', h, 0, t=1800), P('2', dia, 0, t=1500, d=1), P('W', W + G, 0, t=700, d=1), P('A', I, 0, t=300, d=1), P('K', K, 0, t=260, d=1), P('P', tg, 0, t=420, d=1)]
