"""Bodies (feet at y = 0) and the markings that plain bodies can wear."""
from mkit import *


def navel(S, x, y, r=1.0): return [S.line([(x - r, y + r * .3), (x, y - r * .35), (x + r, y + r * .3)], .1)]  # only its middle line is used, as a crease
def mid(S, pts): return [tuple(S.front(x, y)[0]) for x, y in spline(pts, 5)]
def rolls(S, ys, a0=.75, a1=2.3):  # little fat folds at the sides: lines round the body, open at the front and the back
    out = []
    for y in ys:
        for s in (-1, 1): out.append([tuple(S.hit((0, y + 1.2 * cos((a - a0) / (a1 - a0) * pi), 0), (s * sin(a), 0, cos(a)))[0]) for a in np.linspace(a0, a1, 14)])
    return out
def ears_of(w, h, n, d=1): return [(w * cos(TAU * i / n), h * sin(TAU * i / n)) for i in range(n)]


# ---- plain bodies ----
def blob():
    o = melt([ell(0, 16, 0, 18, 16.6, 16), ell(0, 7, 0, 16.4, 7.4, 14.8), ell(0, 13, 3, 14, 11, 13.6)], .5, 14); S = Skin(o)
    o = grooves(o, rolls(S, [9.5]), .9, 1.0, .25, .45); return grooves(o, [mid(S, [(-1.1, 9.4), (0, 8.7), (1.1, 9.4)])], .7, .8, .2)
def pear():
    o = melt([ell(0, 12, 0, 18.6, 13, 17), ell(0, 25, 0, 11.6, 12, 11), ell(0, 18, 0, 14.4, 11, 13.4)], .5, 26); S = Skin(o)
    o = grooves(o, rolls(S, [20.5]) + rolls(S, [8.5]), .9, 1.0, .25, .45); return grooves(o, [mid(S, [(-1.2, 9), (0, 8.2), (1.2, 9)])], .7, .8, .2)
def heartbody():
    def f(x, y, z): x, y, z = abs(x) / 14.4, (y - 13.4) / 14.0, z / 13.6; q = x * x + y * y + 1.45 * z * z - 1; return q ** 3 - x * x * y ** 3 * 1.05 - .1 * z * z * y ** 3
    o = star_shaped(f, (0, 13, 0)); tf(o, lambda x, y, z: (x * (1 + .10 * step(14, 2, y)), y if y > 4 else 4 - (4 - y) * .75, z)); o = melt(o, .5, 6)
    return o
def slime():
    r = np.random.RandomState(4); l = [ell(0, 15.4, 0, 14.6, 15.8, 13.6), ell(0, 7, 0, 16, 9, 15), ell(0, 2.8, 0, 19.4, 3.6, 18.4)]
    for i in range(7):  # drips that run down and pool
        a = TAU * i / 7 + .45; y = 17 + 6 * r.rand(); q = 1.7 + r.rand() * .9; l.append(rod([(12.6 * sin(a), y, 11.8 * cos(a), q), (15.2 * sin(a), y * .62, 14.2 * cos(a), q + .3), (17.0 * sin(a), 5.6, 16 * cos(a), q + 1), (19 * sin(a), 2.7, 18 * cos(a), 2.9)], 16, 4)); l.append(ell(19.4 * sin(a), 2.3, 18.4 * cos(a), 3.4 + 2 * r.rand(), 2.6, 3.4 + 2 * r.rand()))
    return melt(l, .45, 16)
PLAIN = dict(blob=(blob, 32, 18), pear=(pear, 36, 16), heart=(heartbody, 28, 17), slime=(slime, 31, 15))


def plain(name, c='M', extra=None):
    f, h, w = PLAIN[name]
    def make():
        o = f(); more = extra(Skin(o)) if extra else []
        return [P(c, o, 0, t=3600)] + more
    MODELS['body.' + name] = make
    def mark(k):
        def go():
            S = Skin(f()); cy = h * .44 if name != 'heart' else h * .5; out = []
            belly = [(w * .62 * cos(t) * (1 - .1 * sin(t)), h * .33 * sin(t)) for t in np.linspace(0, TAU, 56, False)]
            if k == 0:  # smooth tummy with a navel
                o = decal(S, belly, .6, .9, 0, 0, cy); T = Skin(o); out = [P('N', grooves(o, [[tuple(T.front(x, cy - h * .13 + y)[0]) for x, y in ((-1.3, .5), (-.5, -.1), (.5, -.1), (1.3, .5))]], .6, .7), 0, t=1500, d=1)]
            if k == 1:  # ribbed tummy like a lizard's
                rows = 5; lines = []; o = decal(S, belly, 1.0, 1.1, 0, 0, cy); T = Skin(o)
                for i in range(1, rows): y = cy + h * .33 * (2 * i / rows - 1); q = w * .62 * math.sqrt(1 - (2 * i / rows - 1) ** 2); lines.append([tuple(T.front(x, y - 1.1 * cos(x / q * 1.5))[0]) for x in np.linspace(-q, q, 16)])
                out = [P('N', grooves(o, lines, .55, .75, .2), 0, t=2400, d=1)]
            if k == 2:  # spots of all sizes
                sp = []
                for i in range(15):
                    a = i * 2.4 + .5; p, n = S.hit((0, h * (.2 + .62 * ((i * 7) % 15) / 15), 0), (sin(a), .1, cos(a))); q = 1.5 + (i * 5 % 4) * .75; sp.append(lay(ell(0, 0, 0, q, q * .9, .75, 24), p, n, .12))
                out = [P('A', sp, 0, t=2600, d=1)]
            if k == 3:  # tiger stripes from the sides
                l = []
                for s in (-1, 1):
                    for i in range(4):
                        y = h * (.24 + .17 * i); L = 1.05 + .2 * (i % 2); pts = []
                        for t in np.linspace(0, 1, 12):
                            a = s * (2.35 - t * (.95 + L * .55)); p, n = S.hit((0, y + 2.4 * t * t, 0), (sin(a), 0, cos(a))); pts.append(tuple(p - n * .25) + (max(.12, 1.55 * math.sin(min(1, (1 - t) * 1.6 + .02) * pi / 2) * (.35 + .65 * step(0, .2, t))),))
                        l.append(rod(pts, 10, 0))
                out = [P('A', l, 0, t=3000, d=1)]
            if k == 4:  # a waistcoat's worth of buttons, with thread
                for i in range(3):
                    p, n = S.front(0, h * (.24 + i * .19)); b = lay(spin([(0, -.9), (2.3, -.9), (2.5, 0), (2.5, .55), (2.2, .95), (1.75, .95), (1.5, .6), (0, .6)], axis='z', seg=32), p, n); out.append(P('B' if i % 2 else 'A', b, 0, t=900, d=1))
                    out.append(P('K', [lay(rod([(a, .75, .72, .24), (a, -.75, .72, .24)], 8, 0), p, n, 0, 40) for a in (-.45, .45)], 0, t=260, d=1))
            if k == 5:  # a badge: a star in a ring
                p = decal(S, circle(6.4, 48), .5, .6, 0, 0, cy); T = Skin(p); st = smooth([(a, b) for a, b in star(5, 5.2, 2.5)], 3); out = [P('N', p, 0, t=900, d=1), P('A', decal(T, st, .85, 1.3, 0, 0, cy - .2, cell=.5), 0, t=900, d=1)]
            if k == 6:  # patched up with a cloth patch and stitches
                x0, y0 = -w * (.08 if name == 'heart' else .22), cy + 1; q = [(-5, -4.6), (4.6, -5), (5, 4.4), (-4.4, 5)]; q = place(smooth([lerpt(a, b, t) for a, b in zip(q, q[1:] + q[:1]) for t in (.08, .5, .92)], 3), 0, 0, 12); o = decal(S, q, .7, .5, 0, x0, y0); T = Skin(o); st = []
                for i in range(12): a, b = q[i * len(q) // 12]; l = hypot(a, b); st.append(T.line([(x0 + a * (1 - 1.5 / l), y0 + b * (1 - 1.5 / l)), (x0 + a * (1 + 1.3 / l), y0 + b * (1 + 1.3 / l))], .28, .1) if S else None)
                out = [P('A', o, 0, t=1000, d=1), P('K', [s for s in st], 0, t=900, d=1)]
            return out
        return go
    for k in range(7): MODELS['mark.%s.%d' % (name, k)] = mark(k)
def lerpt(a, b, t): return (a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t)


plain('blob'); plain('pear'); plain('heart')
def bubbles(S):
    r = np.random.RandomState(2); l = []
    for i in range(9): a = i * 2.4 + 1; p, n = S.hit((0, 9 + 15 * r.rand(), 0), (sin(a), .15, cos(a))); q = 1 + 1.3 * r.rand(); l.append(ball(*(p - n * q * .3), q, seg=20))
    return [P('N', l, 0, t=1500, d=1)]
plain('slime', extra=bubbles)


# ---- bodies with a costume of their own ----
@model('body.egg')
def egg():  # hatching: the shell is still on
    o = melt([ell(0, 17, 0, 14.2, 17.4, 13.6), ell(0, 11, 0, 14.8, 12, 14.2)], .5, 10); S = Skin(o); n = 11; rows = []; seg = 132
    for i in range(seg):
        a = TAU * i / seg; z = (i * n / seg) % 1; e = 14.2 + 2.6 * (1 - abs(2 * z - 1)) * 1.7 + 1.1 * sin(a * 3 + 1); col = []
        for y, k in [(.6, .4), (3, 1.2), (7, 1.35), (e - 1, 1.4), (e, 1.1), (e - .2, .4), (e - 1.2, -.7), (4, -.9), (.9, -.9)]: p, m = S.hit((0, y, 0), (sin(a), 0, cos(a))); col.append(tuple(p + Vector((m.x, 0, m.z)) * k))
        rows.append(col)
    m = len(rows[0]); sh = outward(obj([p for r in rows for p in r], [[i * m + j, (i + 1) % seg * m + j, (i + 1) % seg * m + (j + 1) % m, i * m + (j + 1) % m] for i in range(seg) for j in range(m)]))
    crack = [[tuple(S.hit((0, y, 0), (sin(a + d), 0, cos(a + d)))[0] * 1.09) for y, d in ((14, 0), (11.4, .09), (9.6, -.04), (7.4, .06))] for a in (.5, 2.6, 4.4)]
    r = np.random.RandomState(3); sp = []
    for i in range(12): a = i * 2.4 + 1.2; p, q = Skin(sh).hit((0, 2.6 + 8 * r.rand(), 0), (sin(a), 0, cos(a))); sp.append(lay(ell(0, 0, 0, 1 + r.rand(), .9 + .7 * r.rand(), .4, 18), p, q, .12))
    return [P('M', o, 0, t=2200), P('W', grooves(melt(sh, .33, 3), crack, .45, .6), 0, t=3600), P('A', sp, 0, t=1300, d=1)]


@model('body.robot')
def robot():
    b = rbox(0, 18.4, 0, 15.4, 13.6, 12.6, 3.4, 6); base = spin([(0, 0), (8.4, 0), (9, .6), (13, 6), (13, 9)], seg=4); turn(base, 45, 'Y'); scale(base, 1.18, 1, .98); base = bevel(base, 1.2, 4); S = Skin(b); f = 12.6
    b = grooves(b, [[(x, 27.4, z) for x, z in ((-15.4, -9), (-15.4, 9), (-12.2, 12.6), (12.2, 12.6), (15.4, 9), (15.4, -9), (12.2, -12.6), (-12.2, -12.6), (-15.4, -9))]], .3, .35) if 0 else b
    frame = cut(rbox(0, 19.4, f, 11.2, 8.6, 1.3, 1.0), rbox(0, 21.6, f + 1.2, 9.2, 4.6, 1.2, .8)); screen = rbox(0, 21.6, f + .3, 9.2, 4.6, .5, .3)
    wave = rod([(-8, 21.4, f + .8, .4), (-4.6, 21.4, f + .8, .4), (-3.2, 24, f + .8, .4), (-1.4, 18.8, f + .8, .4), (.4, 23.6, f + .8, .4), (1.8, 21.4, f + .8, .4), (8, 21.4, f + .8, .4)], 8, 0)
    knobs = [spin([(0, 0), (1.55, 0), (1.55, 1), (1.2, 1.5), (0, 1.5)], x, 13.6, f + 1.1, axis='z', seg=24) for x in (-8, -4.4)]; dash = [rbox(x, 14.0, f + 2.6, .22, .8, .2, .1, 2) for x in (-8, -4.4)]
    vents = [rbox(4.6, 13.6 + d, f + 1.3, 4.6, .42, .5, .3, 2) for d in (-1.3, 0, 1.3)]
    bolts = [spin([(0, 0), (1.25, 0), (1.25, .5), (.8, 1), (0, 1.05)], x, y, f - .1, axis='z', seg=18) for x in (-12.6, 12.6) for y in (9.4, 28.4)]
    side = [turn(spin([(0, 0), (4.6, 0), (4.6, 1), (3.8, 1.7), (2.6, 1.7), (2.2, 1.1), (0, 1.1)], 0, 0, 0, axis='x', seg=32), 180 if s < 0 else 0, 'Y') for s in (-1, 1)]; [move(o, s * 15.2, 20, 0) for o, s in zip(side, (-1, 1))]
    hatch = [rbox(0, 19, -f, 8.4, 6.6, .9, .7), spin([(0, 0), (1.5, 0), (1.5, 1.6), (0, 1.8)], -5.6, 19, 0, axis='z', seg=18)]; tf(hatch[1], lambda x, y, z: (x, y, -f - .6 - z)); outward(hatch[1])
    return [P('M', [b, base], 0, t=1800), P('N', [frame, rbox(0, 19.4, f - .3, 11.6, 9, .9, .7)] + side + hatch, 0, t=3000, d=1), P('K', [screen] + dash, 0, t=500, d=1), P('A', [wave] + knobs, 0, t=900, d=1), P('B', vents + bolts, 0, t=1200, d=1)]


@model('body.grub')
def grub():
    o = melt([ell(0, 7.6, 0, 17.4, 8.2, 16), ell(0, 18.6, 0, 15, 7.6, 14), ell(0, 28.6, 0, 12.4, 7.4, 11.6), ell(0, 18, 0, 11, 16, 10)], .5, 7); S = Skin(o)
    feet = [ell(*(S.hit((0, y, 0), (s * sin(a), 0, cos(a)))[0]), 2.5, 2.4, 2.5, 20) for y, a in ((6.6, .62), (17.8, .66), (27.8, .7)) for s in (-1, 1)]
    r = np.random.RandomState(5); sp = []
    for y in (7.6, 18.6, 28.6):
        for i, a in enumerate((1.35, 1.95, 2.6)):
            for s in (-1, 1): p, n = S.hit((0, y + .6, 0), (s * sin(a), 0, cos(a))); q = 2.3 - .5 * i; sp.append(lay(ell(0, 0, 0, q, q, .7, 20), p, n, .1))
    but = [];  # three shiny buttons
    for y in (7.6, 18.4, 28.2): p, n = S.front(0, y); but.append(lay(ell(0, 0, 0, 1.9, 1.9, 1.3, 24), p, n, .1))
    return [P('M', o, 0, t=3600), P('N', feet, 0, t=1300, d=1), P('A', sp, 0, t=1900, d=1), P('B', but, 0, t=700, d=1)]


@model('body.fluff')
def fluff():
    core = melt([ell(0, 15.4, 0, 15.6, 15, 14.4), ell(0, 7, 0, 13.6, 7, 12.6)], .6, 6); S = Skin(core); belly = lambda p: p.z > 4 and (p.x / 9.4) ** 2 + ((p.y - 14) / 9.4) ** 2 < 1
    L = fur(S, 210, 8.0, 2.7, (0, 14, 0), (0, -1, 0), .62, lambda p: p.y < 2.6 or belly(p), 2)
    t = decal(S, [(9 * cos(a) , 9 * sin(a)) for a in np.linspace(0, TAU, 40, False)], .5, .8, 0, 0, 14); B = Skin(t); bl = fur(B, 90, 5.4, 1.7, (0, 14, 4), (0, -1, 0), .45, lambda p: p.z < 6 or (p.x / 8.2) ** 2 + ((p.y - 14.5) / 8.2) ** 2 > 1, 5)
    return [P('M', [copy(core)] + L, .34, 1, 9000), P('N', [t] + bl, .3, 1, 2400, 1)]


@model('body.barrel')
def barrel():
    R = lambda y: 15.8 - 13 * (y / 32 - .5) ** 2; n = 14
    def staves(a, y, r): z = (a / TAU * n) % 1; return r - .75 * math.exp(-(min(z, 1 - z) * TAU * r / n / .42) ** 2)
    o = spin([(0, 0)] + [(R(0) - 1.2, 0), (R(0) - .3, .5)] + [(R(y), y) for y in np.linspace(1, 31, 60)] + [(R(32) - .3, 31.5), (R(32) - 1.4, 32), (R(32) - 2.4, 31.2), (0, 31.2)], seg=280, wave=staves)
    push(o, lambda p, m: .16 * noise.noise(Vector((p.x * .9, p.y * .12, p.z * .9))) * 2.2 if 1 < p.y < 31 else 0); S = Skin(spin([(0, 0)] + [(R(y), y) for y in np.linspace(0, 32, 40)] + [(0, 32)], seg=96))
    hoops = [band(S, y, 3, 1.0) for y in (5.4, 26.6)]; H = Skin(hoops); riv = []
    for y in (5.4, 26.6):
        for i in range(10): a = TAU * i / 10 + .16; p, m = H.hit((0, y, 0), (sin(a), 0, cos(a))); riv.append(lay(ell(0, 0, 0, .75, .75, .55, 14), p, m))
    z = R(13); tap = [spin([(0, -1), (2.6, -1), (2.6, .8), (2, 1.2), (0, 1.2)], 0, 13, z, axis='z', seg=28), rod([(0, 13, z, 1.15), (0, 13, z + 3.6, 1.15), (0, 12.4, z + 4.8, 1.2), (0, 10.4, z + 5, 1.35)], 16, 4), rod([(0, 13, z + 2.8, .7), (0, 16, z + 2.8, .6)], 12, 0), rod([(-1.9, 16.2, z + 2.8, .75), (1.9, 16.2, z + 2.8, .75)], 12, 0)]
    return [P('M', o, 0, t=5200), P('A', hoops, 0, t=2300, d=1), P('B', riv + tap, 0, t=2400, d=1)]


@model('body.cactus')
def cactus():
    o = melt([ell(0, 15, 0, 16.4, 17.6, 15.8), ell(0, 7, 0, 14, 7.8, 13.4)], .45, 8)
    n = 12; tf(o, lambda x, y, z: (lambda q: (x * q, y, z * q))(1 - .16 * abs(sin(math.atan2(x, z) * n / 2 + .0001)) ** 1.6 * step(0, 6, hypot(x, z)) if False else 1 - .155 * (1 - abs(cos(math.atan2(x, z) * n / 2)) ** .75) * step(0, 7, hypot(x, z))))
    modify(o, 'SMOOTH', factor=.5, iterations=4); S = Skin(o); pads, spk = [], []
    for i in range(n):
        a = TAU * i / n
        for j in range(4):
            y = 6 + 6.6 * j + (i % 2) * 3.0
            if y > 29: continue
            p, m = S.hit((0, y, 0), (sin(a), 0, cos(a))); pads.append(lay(ell(0, 0, 0, .95, .95, .6, 14), p, m, .1)); u = Vector((m.x, max(m.y, .55), m.z)).normalized()
            for q in ((0, 0), (.7, .3), (-.7, .3)): d = u + Vector((cos(a) * q[0], q[1], -sin(a) * q[0])); spk.append(aim(spike(2.5, .4, 0, 7, .12, .3), p, d))
    a = .62; p, m = S.hit((0, 24, 0), (sin(a), .8, cos(a))); fl = [lay(tf(ell(0, 0, 0, 1, 1, 1, 18), lambda x, y, z, t=t: ((2 + 1.7 * y) * cos(t) - x * 1.25 * sin(t), (2 + 1.7 * y) * sin(t) + x * 1.25 * cos(t), .7 + z * .55 + .5 * y)), p, m) for t in np.linspace(0, TAU, 6, False)]
    return [P('M', o, 0, t=4600), P('W', spk + pads, 0, t=5200, d=1), P('A', [outward(f) for f in fl], 0, t=1100, d=1), P('B', lay(ell(0, 0, 1, 1.3, 1.3, 1.0, 20), p, m), 0, t=260, d=1)]


@model('body.dino')
def dino():
    o = melt([ell(0, 13, 1, 17, 14, 16.6), ell(0, 26, 0, 11, 11, 11), ell(0, 19, 0, 14, 11, 13.8)], .5, 22); S = Skin(o); rows = 7; pl = []
    for i in range(rows):
        y0, y1 = 2.6 + i * 4.3, 2.6 + i * 4.3 + 3.95; w0, w1 = 10.4 - y0 * .15, 10.4 - y1 * .15
        q = [(-w0, y0 + 1.4), (-w0 * .5, y0 + .3), (0, y0), (w0 * .5, y0 + .3), (w0, y0 + 1.4), (w1, y1 + .9), (w1 * .5, y1 - .2), (0, y1 - .5), (-w1 * .5, y1 - .2), (-w1, y1 + .9)]; pl.append(decal(S, rounded2(q, .9), 1.05, .9, cell=.8))
    r = np.random.RandomState(8); sc = []
    for i in range(64):
        a = 1.05 + (i % 16) / 15 * (TAU - 2.1); row = i // 16; p, n = S.hit((0, 7 + row * 6.4 + (i % 2) * 3.2, 0), (sin(a), 0, cos(a)))
        q = 1.05 + 1.0 * r.rand(); sc.append(lay(ell(0, 0, 0, q, q * .9, .62, 14), p, n, .12))
    return [P('M', [o], 0, t=3000), P('N', pl, 0, t=3600, d=1), P('M', sc, 0, t=3000, d=1)]
def rounded2(pts, r, n=4):
    out = []
    for i, p in enumerate(pts):
        p = Vector(p); a = Vector(pts[i - 1]) - p; b = Vector(pts[(i + 1) % len(pts)]) - p; ta = min(r, a.length * .45); tb = min(r, b.length * .45); A, B = p + a.normalized() * ta, p + b.normalized() * tb
        for k in range(n + 1): t = k / n; q = A * (1 - t) ** 2 + p * 2 * t * (1 - t) + B * t * t; out.append((q.x, q.y))
    return out


@model('body.pumpkin')
def pumpkin():
    n = 10; o = ball(0, 14, 0, 1, 19.4, 14.6, 18, 160)
    tf(o, lambda x, y, z: (lambda a, r: (lambda k: (x * k, y - 2.6 * math.exp(-(r / 5) ** 2) * (1 if y > 14 else -1), z * k))(1 - .17 * (1 - abs(cos(a * n / 2)) ** .55) * step(0, 9, r)))(math.atan2(x, z), hypot(x, z)))
    o = melt(o, .5, 5); tf(o, lambda x, y, z: (x, max(y, .4), z)); pores(o, .1, 3); S = Skin(o); vine = []
    leaf = [];  # a collar of leaves round the neck
    for i in range(7):
        a = TAU * (i + .5) / 7; l = puff(smooth([(-1.4, 0), (-4.4, 3.4), (-2.9, 5), (-3.9, 8), (-1.6, 8.4), (0, 11.6), (1.6, 8.4), (3.9, 8), (2.9, 5), (4.4, 3.4), (1.4, 0)], 4), .8, steps=6, back=.6)
        def lay2(x, y, z, a=a): r = 4.5 + y; p, m = S.hit((r * sin(a) * .0, 14, 0), (sin(a) * (r / 11), 1.25 - r / 20, cos(a) * (r / 11))); t = Vector((cos(a), 0, -sin(a))); return p + t * x + m * (z + .7 + .16 * abs(x))
        tf(l, lay2); leaf.append(outward(l))
    return [P('M', o, 0, t=4200), P('C', leaf, 0, t=3600, d=1)]


@model('body.crystal')
def crystal():
    def gem(n, prof, a0=0, bev=.7, tw=0): 
        v = [(0, prof[0][1], 0)] if prof[0][0] == 0 else []; f = []; pr = prof[1:-1]
        v = [(r * sin(a0 + TAU * (i + .5 * (k % 2) * tw) / n), y, r * cos(a0 + TAU * (i + .5 * (k % 2) * tw) / n)) for k, (r, y) in enumerate(pr) for i in range(n)]; m = len(pr); v += [(0, prof[0][1], 0), (0, prof[-1][1], 0)]
        for k in range(m - 1):
            for i in range(n):
                j = (i + 1) % n; a, b, c, d = k * n + i, k * n + j, (k + 1) * n + j, (k + 1) * n + i
                f += ([[a, b, d], [b, c, d]] if k % 2 == 0 else [[a, c, d], [a, b, c]]) if tw else [[a, b, c, d]]
        f += [[n * m, (i + 1) % n, i] for i in range(n)] + [[n * m + 1, (m - 1) * n + i, (m - 1) * n + (i + 1) % n] for i in range(n)]
        return bevel(obj(v, f), bev, 3, 8)
    big = gem(8, [(0, 0), (9.6, 0), (15.6, 9), (16, 19), (10.6, 28.6), (0, 31.6)], .2, .75, 1); sm = []
    r = np.random.RandomState(6)
    for i in range(9):
        a = TAU * i / 9 + .3; q = 2 + 1.5 * r.rand(); h = 7 + 6 * r.rand(); g = gem(6, [(0, -2), (q * .8, -2), (q, h * .7), (0, h)], r.rand(), .35); lean = .22 + .2 * r.rand(); sm.append(aim(g, (12.4 * sin(a), 1, 11.8 * cos(a)), (lean * sin(a), 1, lean * cos(a))))
    tf_low = lambda o: tf(o, lambda x, y, z: (x, max(y, .02 + abs(x) * 1e-3), z)); return [P('M', scale(big, 1.0, 1, .94), 0, t=2600), P('A', [tf_low(s) for s in sm], 0, t=3800, d=1)]


@model('body.bot')
def tin():
    ribs = [(14.6 + .55 * sin(y * TAU / 2.2) * step(5, 6, y) * (1 - step(25.5, 26.5, y)), y) for y in np.linspace(3.8, 28, 120)]
    o = spin([(0, 0), (9.4, 0), (10, .3), (13.6, 2.6), (14.9, 2.9), (15.3, 3.4)] + ribs + [(15.3, 28.4), (15.5, 29.2), (15.2, 30.2), (14.4, 30.6), (13.6, 30.2), (13.2, 29.2), (0, 29.2)], seg=96)
    lab = spin([(14.0, 9), (15.35, 9.1), (15.5, 9.6), (15.5, 21.4), (15.35, 21.9), (14, 22), ], seg=96); z = 15.4
    dial = [spin([(0, -1), (6.6, -1), (6.6, .7), (6, 1.4), (5.3, 1.4), (5, .8), (0, .8)], 0, 15.5, z, axis='z', seg=48)]; ticks = [turn(rbox(0, 4.1, z + .9, .22, .55, .25, .1, 2), d, 'Z', (0, 0, 0)) for d in range(-120, 121, 40)]; [move(t, 0, 15.5, 0) for t in ticks]
    need = [move(turn(rbox(0, 1.6, z + 1.3, .42, 2.4, .35, .3, 3), -38), 0, 15.5, 0), spin([(0, 0), (1.15, 0), (1.15, .5), (.7, 1), (0, 1)], 0, 15.5, z + .9, axis='z', seg=20)]
    pull = [torus(2.1, .55, 0, 29.9, -8.6, 'y', 32, 10), spin([(0, 0), (1.2, 0), (1.2, .7), (0, .9)], 0, 29.1, -6.2, seg=16)]
    return [P('M', o, 0, t=5600), P('N', lab, 0, t=900, d=1), P('W', dial, 0, t=1000, d=1), P('K', ticks, 0, t=600, d=1), P('P', need, 0, t=420, d=1), P('A', pull, 0, t=700, d=1)]
