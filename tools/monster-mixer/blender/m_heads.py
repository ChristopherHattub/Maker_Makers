"""Heads (the neck at the origin, the face towards +z). Eyes and mouths are put on by the page, see `HEADS` in parts.js."""
from mkit import *
from m_bodies import rounded2


def nostrils(S, x, y, w=.55, deep=.9): return [[tuple(S.front(s * x + d, y + abs(d) * .3)[0]) for d in (-.25, 0, .25)] for s in (-1, 1)]
def ribbed(o, cy, n, amp, dip, r0=9):  # pumpkin ribs, with a hollow at the top and the bottom
    return tf(o, lambda x, y, z: (lambda a, r: (lambda k: (x * k, y - dip * math.exp(-(r / 5) ** 2) * (1 if y > cy else -1), z * k))(1 - amp * (1 - abs(cos(a * n / 2)) ** .55) * step(0, r0, r)))(math.atan2(x, z), hypot(x, z)))


@model('head.round')
def h_round():  # chubby cheeks, a brow and little ears
    o = melt([ell(0, 14, 0, 16.4, 14.6, 14.6), both(ell(9.6, 8.6, 7.4, 5, 4.4, 4.6)), both(rod([(14, 15.6, 0, 3.6), (17.6, 17.2, -.6, 3.2)], 18, 0))], .45, 12); S = Skin(o)
    fr = [S.stick(ell(0, 0, 0, q, q, .5, 14), s * x, y, .1) for s in (-1, 1) for x, y, q in ((9.6, 10.2, .85), (11.6, 9.2, .7), (10.6, 7.6, .75))]
    return [P('1', push(o, lambda p, n: -1.0 * math.exp(-((abs(p.x) - 17.2) ** 2 + (p.y - 17.3) ** 2 + (p.z - 2.4) ** 2) / 2.6)), 0, t=3200), P('2', fr, 0, t=600, d=1)]
@model('head.egg')
def h_egg():  # a tall head with a heavy brow and warts
    o = melt([ell(0, 13, 0, 14, 13.6, 13.4), ell(0, 23, -.5, 11, 11, 11), rod([(-7.6, 25.0, 6.6, 1.5), (0, 26.0, 8.7, 1.9), (7.6, 25.0, 6.6, 1.5)], 14, 6), ell(0, 13.0, 13, 2.2, 1.9, 2.3)], .45, 13); S = Skin(o); w = []
    for a, y, q in ((1.3, 29, 1.3), (1.9, 25, 1.7), (2.6, 30, 1.2), (3.5, 26, 1.9), (4.3, 30.5, 1.4), (4.9, 24, 1.3), (1.6, 14, 1.2), (4.6, 15, 1.5), (3.1, 18, 1.6), (2.4, 11, 1.2)): p, n = S.hit((0, y, 0), (sin(a), .1, cos(a))); w.append(lay(ell(0, 0, 0, q, q, q * .6, 16), p, n, .15))
    return [P('1', o, 0, t=3000), P('2', w, 0, t=1300, d=1)]
@model('head.brain')
def h_brain():
    o = melt([ell(0, 20, -1, 16.6, 11.6, 13.6), ell(0, 9, 1, 11, 9.6, 11), both(ell(6.4, 9, 7, 4, 3.6, 3.6))], .45, 14); b = ell(0, 22.4, -1.4, 17.2, 11.4, 14.4, 160); b = melt(b, .42, 2)
    def fold(p, n):
        q = Vector((abs(p.x), p.y, p.z)); w = noise.noise_vector(q / 9) * 3.4; v = noise.noise((q + w) / 4.6 + Vector((3.3, 0, 0))); g = math.exp(-(v / .085) ** 2) * 1.75; m = math.exp(-(p.x / .75) ** 2) * 2.2 * step(14, 22, p.y); return -max(g, m)
    modify(push(b, fold), 'SMOOTH', factor=.5, iterations=2); cutter = rbox(0, 10.2, 0, 40, 10, 40, .1, 1); tilt = lambda o: turn(o, 8, 'X', (0, 20, 0)); b = cut(b, tilt(cutter)); S = Skin(o); rim = []
    for i in range(72):
        a = TAU * i / 72; y = 20.4 - 2.0 * cos(a) + (0.0); p, n = S.hit((0, y, -1), (sin(a), 0, cos(a))); rim.append((p.x * 1.03, y, p.z * 1.03, 1.35 + .15 * sin(a * 9)))
    return [P('1', [o, rod(rim + rim[:1], 16, 0)], .42, 5, 3200), P('P', b, 0, t=5200)]
@model('head.frog')
def h_frog():
    o = melt([ell(0, 9.6, 0, 17.4, 10.0, 14), ell(0, 13, 1, 13, 8, 12), both(ball(8.4, 19, 2, 7.2)), ell(0, 4.6, 5, 12, 5, 9)], .45, 10); S = Skin(o)
    o = grooves(o, nostrils(S, 1.9, 13.6), .62, .9, .3); r = np.random.RandomState(3); sp = []
    for i in range(13): a = 1.3 + i * .29 + .05; p, n = S.hit((0, 7 + 8 * r.rand(), 0), (sin(a), .45 * r.rand(), cos(a))); q = 1.2 + 1.1 * r.rand(); sp.append(lay(ell(0, 0, 0, q, q * .85, .55, 18), p, n, .12))
    return [P('1', o, 0, t=3400), P('2', sp, 0, t=1500, d=1)]
@model('head.box')
def h_box():
    b = rbox(0, 14.6, 0, 15, 11.4, 12, 2.8, 6); neck = bevel(turn(spin([(0, 0), (9.4, 0), (15.4, 6), (15.4, 8), (0, 8)], seg=4), 45, 'Y'), 1, 3); scale(neck, 1.04, 1, .92); f = 12
    vis = cut(rbox(0, 16.6, f - .2, 12.6, 6.0, 1.3, 1.1), rbox(0, 16.6, f + 1.6, 11.2, 4.7, 1.0, .6)); face = rbox(0, 16.6, f - .1, 11.4, 4.9, .95, .1, 1); grille = [rbox(x, 5.2, f - .1, .42, 1.5, .5, .3, 2) for x in np.linspace(-9.4, -8.0, 2)] + [rbox(-x, 5.2, f - .1, .42, 1.5, .5, .3, 2) for x in np.linspace(-9.4, -8.0, 2)]
    ears = [];
    for s in (-1, 1): e = spin([(0, 0), (4.4, 0), (4.4, 1.2), (3.6, 2.2), (2.6, 2.2), (2.3, 1.5), (1.5, 1.5), (1.2, 3.6), (0, 3.8)], axis='x', seg=36); turn(e, 180 if s < 0 else 0, 'Y'); ears.append(move(e, s * 14.8, 15, 0))
    bolts = [spin([(0, 0), (1.0, 0), (1.0, .4), (.6, .8), (0, .85)], x, y, f - .1, axis='z', seg=16) for x in (-13, 13) for y in (4.6, 24.0)]
    return [P('1', [b, neck], 0, t=1500), P('N', vis, 0, t=1000, d=1), P('K', face, 0, t=200, d=1), P('2', ears + grille + bolts, 0, t=2200, d=1)]
@model('head.shark')
def h_shark():
    o = melt([ell(0, 13, 0, 14, 13.4, 13), rod([(0, 14.2, 2, 11.4), (0, 16.6, 12, 8.6), (0, 18.2, 20, 4.4)], 24, 6), rod([(0, 22, -6, 3), (0, 29.6, -10.6, 1.0)], 14, 0, .45, (1, 0, 0))], .45, 14); S = Skin(o); g = []
    for s in (-1, 1):
        for i in range(3): a = 1.45 + .26 * i; g.append([tuple(S.hit((0, y, 0), (s * sin(a + .05 * (y - 12) ** 2 * .1), 0, cos(a + .05 * (y - 12) ** 2 * .1)))[0]) for y in np.linspace(7.4, 16.6 - i * .8, 16)])
    o = grooves(o, g, .6, 1.1, .35, .2); T = Skin(o); o = grooves(o, nostrils(T, 2.4, 18.6), .5, .7, .2)
    return [P('1', o, 0, t=3600), P('N', decal(T, smooth([(-9.4, 8.6), (-7.6, 3.6), (0, 1.8), (7.6, 3.6), (9.4, 8.6), (6.4, 12.4), (0, 13.6), (-6.4, 12.4)], 6), .45, .8, cell=.6), 0, t=1900, d=1)]
@model('head.duck')
def h_duck():
    o = melt([ell(0, 14, 0, 14.6, 14.4, 14), both(ell(8, 8.4, 6, 5, 4.6, 5))], .45, 12)
    def bill(up):
        l = []
        for t in np.linspace(0, 1, 14): z = lerp(8, 23, t); w = lerp(5.4, 5.8, sin(pi * t ** 1.4)) * (1 if t < .82 else math.sqrt(max(0, 1 - ((t - .82) / .19) ** 2)) + .02); l.append((z, w, (lerp(4.0, 1.5, t ** .7) if up else lerp(2.6, 1.0, t)) * (1 if t < .9 else 1 - (t - .9) * 4), (lerp(12.2, 11.8, t) + 1.4 * step(.6, 1, t)) if up else lerp(10.6, 10.4, t) + 1.1 * step(.6, 1, t)))
        v = []; m = 28
        for z, w, hh, y in l:
            for i in range(m): a = TAU * i / m; v.append((w * cos(a), y + (hh * sin(a) if (sin(a) > 0) == up else .55 * sin(a)), z))
        f = [[i * m + j, (i + 1) * m + j, (i + 1) * m + (j + 1) % m, i * m + (j + 1) % m] for i in range(len(l) - 1) for j in range(m)] + [list(range(m)), [(len(l) - 1) * m + j for j in range(m)][::-1]]
        return outward(obj(v, f))
    u = melt(bill(True), .3, 5); w = melt(bill(False), .3, 5); w = [q for q in [turn(w, 7, 'X', (0, 10.4, 8))]]; T = Skin(u); u = grooves(u, [[tuple(T.hit((s * 1.7 + 0, 13, z), (s * .25, 1, 0))[0]) for z in np.linspace(12.6, 14.4, 6)] for s in (-1, 1)], .5, .9, .2)
    return [P('1', o, 0, t=2400), P('A', u, 0, t=1500), P('B', w, 0, t=800, d=1)]
@model('head.shroom')
def h_shroom():
    st = melt([ell(0, 9, 0, 12, 11.6, 11.6), ell(0, 5, 0, 12.6, 5.4, 12)], .45, 10)
    cap = spin([(0, 14.2), (8, 14.0), (13, 13.6), (17.6, 12.6), (19.8, 12.6), (20.6, 14.2), (20.0, 17.2), (17.4, 22.4), (12.4, 27.4), (6.4, 30.2), (0, 31)], soft=6, seg=120); tf(cap, lambda x, y, z: (x, y + .5 * sin(3 * math.atan2(x, z) + .6) * step(12, 20, hypot(x, z)), z)); S = Skin(cap); sp = []
    for a, u, q in ((.15, .72, 3.4), (1.25, .5, 3.0), (2.3, .75, 3.6), (3.4, .45, 3.1), (4.3, .8, 3.2), (5.3, .5, 3.3), (0, 2.6, 3.7), (.75, .28, 1.9), (2.9, .3, 1.8), (5.95, .26, 1.7), (1.8, .28, 2.0), (4.7, .3, 1.9)): p, n = S.hit((0, 15, 0), (sin(a), u, cos(a))); sp.append(lay(ell(0, 0, 0, q, q * .94, .85, 26), p, n, .12))
    gill = [];
    for i in range(44): a = TAU * i / 44; gill.append(rod([(10.4 * sin(a), 13.9, 10.4 * cos(a), .42), (15 * sin(a), 13.0, 15 * cos(a), .5), (19 * sin(a), 12.7, 19 * cos(a), .35)], 7, 3))
    ruff = tf(torus(11.9, 1.0, 0, 13.0, 0, 'y', 96, 12), lambda x, y, z: (x, y + .5 * sin(math.atan2(x, z) * 12), z))
    return [P('W', [st, ruff], 0, t=2600), P('1', cap, 0, t=2600), P('N', gill, 0, t=2100, d=1), P('W', sp, 0, t=2200, d=1)]
@model('head.onion')
def h_onion():  # a drip with a swirl running up into its tip
    o = melt([ell(0, 12.6, 0, 15.4, 13, 14.4), rod([(0, 18, -.6, 11.4), (.6, 25, -1.4, 6.8), (1.6, 30, -2, 4.2), (4.0, 34.6, -2, 2.4), (6.8, 36.2, -1.6, 1.3)], 24, 7)], .42, 14); S = Skin(o); l = []
    for k in range(4): l.append([tuple(S.hit((lerp(0, 3.4, step(24, 35, y)), y, -1.2), (sin(a), 0, cos(a)))[0]) for y, a in ((lerp(20, 34, t), k * TAU / 4 + 2.6 * t + 2.4) for t in np.linspace(0, 1, 40))])
    return [P('1', grooves(o, l, .8, .9, .3, .3), 0, t=4000)]
@model('head.skull')
def h_skull():
    o = melt([ell(0, 17.6, -.6, 15, 13.0, 14), rbox(0, 6, 3, 7.4, 6, 7.4, 3), both(ell(9.2, 11, 7.6, 3.4, 2.4, 3.4)), rod([(-9.6, 22.4, 8.6, 2.2), (0, 21.2, 12.4, 1.8), (9.6, 22.4, 8.6, 2.2)], 14, 5)], .42, 9)
    o = push(o, lambda p, n: -1.9 * math.exp(-(((abs(p.x) - 6.6) / 4.6) ** 2 + ((p.y - 16.4) / 4.6) ** 2) ** 2.4) * (p.z > 3) - 1.6 * math.exp(-((abs(p.x) - 12.4) ** 2 / 4 + (p.y - 13.6) ** 2 / 12)) * .5); S = Skin(o)
    crack = [[tuple(S.hit((0, 14, 0), (x, y, 1))[0]) for x, y in ((.55, .75), (.5, 1.0), (.62, 1.15), (.52, 1.4), (.6, 1.7))], [tuple(S.hit((0, 14, 0), (x, y, 1))[0]) for x, y in ((.62, 1.15), (.75, 1.2), (.85, 1.12))]]
    o = grooves(o, crack, .38, .7, .12); eye = both(decal(S, [(4.7 * cos(t) * (1 + .08 * sin(t)), 4.7 * sin(t)) for t in np.linspace(0, TAU, 44, False)], .35, .6, cx=6.6, cy=16.4, cell=.6)); nose = [S.stick(tf(ell(0, 0, 0, 1.0, 1.7, .5, 18), lambda x, y, z, s=s: (x + s * (1.15 - .32 * y), y, z)), 0, 10.7, .1) for s in (-1, 1)]
    T = [];
    for row, y in ((0, 5.1), (1, 2.5)):
        for x in (-5.6, -3.4, -1.15, 1.15, 3.4, 5.6): T.append(S.stick(rbox(0, 0, 0, 1.0, 1.15, .75, .5, 3), x, y, .1, .7))
    return [P('W', o, 0, t=4000), P('K', eye + nose + [S.line([(-6.8, 3.9), (-3, 3.6), (0, 3.55), (3, 3.6), (6.8, 3.9)], .36, .25)], 0, t=1900, d=1), P('N', T, 0, t=2200, d=1)]
@model('head.cat')
def h_cat():
    ear = lambda: move(turn(melt([puff(smooth([(-5.8, -5), (5.8, -4), (4.2, 5), (3.6, 10.8), (2.4, 11.2), (-2.4, 4.6)], 5), 2.4, back=2.4)], .4, 5), -16), 9.4, 22.6, -1)
    o = melt([ell(0, 13, 0, 16.6, 13.4, 14), ear(), mirrored(ear()), both(ell(2.7, 9.0, 12.2, 3.6, 2.9, 2.9)), ell(0, 5.8, 10.6, 3.4, 2.2, 2.6)], .42, 6); S = Skin(o)
    ch = [t for s in (-1, 1) for k, (y, a) in enumerate(((9.6, -8), (7.0, -24), (12.4, 8))) for t in [rod([(s * 13.2, y, 4.6, 2.0), (s * 16.8, y - .9 + a * .02, 3.6, 1.6), (s * 20, y - .2 + a * .03, 2.6, .25)], 12, 5)]]
    inn = [t for t in both(move(turn(puff(smooth([(-3.2, -3), (3.4, -2.4), (2.7, 4), (2.5, 7.6), (-1, 3.4)], 5), 1.0, back=.4), -16), 9.4, 22.6, 1.2))]
    nose = S.stick(tf(ell(0, 0, 0, 1.7, 1.25, 1.0, 20), lambda x, y, z: (x * (1 + .3 * y), y, z)), 0, 11.0, .2, .6); st = []
    for x, w in ((-3.4, 2.4), (0, 3.2), (3.4, 2.4)): p, n = S.hit((x, 20, 0), (0, 1, .7)); st.append(rod([tuple(S.hit((x * (1 - .25 * t), 14, 0), (0, 1, .72 - .75 * t))[0]) + (max(.15, .95 * sin(pi * min(.98, .25 + t * .75))),) for t in np.linspace(0, 1, 9)], 10, 2))
    dots = [S.stick(ell(0, 0, 0, .34, .34, .3, 10), s * x, y, 0) for s in (-1, 1) for x, y in ((3.4, 9.6), (4.8, 9.0), (3.9, 8.0))]
    return [P('1', [o] + ch, .4, 2, 4600), P('2', inn + st, 0, t=1600, d=1), P('P', nose, 0, t=260, d=1), P('K', dots, 0, t=360, d=1)]
@model('head.fluff')
def h_fluff():
    core = melt(ell(0, 13, 0, 15, 13, 13.6), .6, 2); S = Skin(core); fc = lambda p: p.z > 3 and (p.x / 10.6) ** 2 + ((p.y - 12) / 8.8) ** 2 < 1
    L = fur(S, 170, 7.6, 2.6, (0, 13, 0), (0, -.75, -.5), .6, lambda p: p.y < 1.5 or fc(p), 4) + tuft((0, 24.6, 3), (0, .8, .5), 7, 7, 1.7, .75, 5, -.4); t = decal(S, [(11 * cos(a), 9.2 * sin(a) + 12) for a in np.linspace(0, TAU, 56, False)], 1.5, 1.6, cell=.7)
    return [P('1', [copy(core)] + L, .34, 1, 8600), P('N', t, 0, t=1500, d=1)]
@model('head.moon')
def h_moon():
    o = melt([ell(0, 11, 0, 13.6, 12, 13), ell(5, 23, 0, 11, 10, 11), ell(2, 17, 0, 12, 10, 12)], .45, 18); S = Skin(o); C = []
    for a, y, q in ((.95, 28, 2.6), (2.0, 24, 3.2), (2.9, 14, 3.6), (3.8, 24, 2.8), (4.6, 12, 3.0), (1.5, 9, 2.6), (5.2, 25.6, 2.2), (3.3, 30, 2.0), (2.3, 6, 2.2)): C.append((S.hit((3 if y > 18 else 0, y, 0), (sin(a), .1, cos(a)))[0], q))
    def f(p, n):
        d = 0
        for c, q in C: r = (p - c).length / q; d += -.32 * q * (1 - step(.45, .85, r)) + .16 * q * math.exp(-((r - 1.0) / .16) ** 2)
        return d
    return [P('1', push(o, f), 0, t=4200)]
@model('head.pumpkin')
def h_pumpkin():
    o = ribbed(ell(0, 13, 0, 17.6, 13.4, 15.8, 160), 13, 10, .13, 2.0); o = melt(o, .45, 5); pores(o, .1, 3)
    st = spin([(0, 21), (4.6, 21.6), (3.0, 24.4), (2.3, 28), (2.4, 32), (3.0, 33.6), (2.2, 34.2), (0, 33.8)], soft=4, seg=60, wave=lambda a, y, r: r * (1 + .16 * cos(a * 5))); tf(st, lambda x, y, z: (x + .035 * max(y - 23, 0) ** 2, y, z)); curl = rod([(2 * sin(0), 25, 2, .8)] + [(4.6 + 2.0 * cos(t) * (1 - t / 22), 26.6 + t * .16, 3 + 2.0 * sin(t) * (1 - t / 22), .55) for t in np.linspace(3.2, 14, 34)], 9, 2)
    lf = puff(smooth([(0, -1), (-3.6, 1), (-3, 3), (-4.6, 5.6), (-1.8, 6), (0, 9.4), (1.8, 6), (4.6, 5.6), (3, 3), (3.6, 1)], 4), .7, steps=6, back=.6); S = Skin(o); tf(lf, lambda x, y, z: (lambda p, m: p + Vector((-m.y, 0, 0)) * 0 + m * (z + .9 + .1 * abs(x)))(*S.hit((-1.6 - y * .92, 13, 1.5 + x), (-(1.6 + y * .92) * .04, 1, .0))))
    return [P('1', o, 0, t=3800), P('C', st, 0, t=1100), P('C', [curl, outward(lf)], 0, t=1400, d=1)]
@model('head.eyeball')
def h_eyeball():
    b = ball(0, 14, 0, 14.6, seg=64); S = Skin(b); C = Vector((0, 14, 0)); d0 = Vector((0, 1.6, 14.4)).normalized(); u = d0.orthogonal().normalized(); w = d0.cross(u)
    def cap(a1, lift, wave=0):
        pr = [((14.6 + lift) * sin(a1 * t), (14.6 + lift) * cos(a1 * t)) for t in np.linspace(0, 1, 16)] + [((14.5 + lift * .5) * sin(a1 + .02), (14.5 + lift * .5) * cos(a1 + .02)), (13.6 * sin(a1 + .01), 13.6 * cos(a1 + .01)), (0, 13.6 * cos(a1))]
        o = aim(lathe([(0, 14.6 + lift)] + pr[1:], 96), C, d0)
        if wave: tf(o, lambda x, y, z: (lambda p: p + d0 * (.2 * cos(math.atan2((p - C).dot(u), (p - C).dot(w)) * 22) * step(.3, .6, ((p - C) - d0 * (p - C).dot(d0)).length / 8.4)))(Vector((x, y, z))))
        return o
    r = np.random.RandomState(9); v = []
    for i in range(11):
        a = TAU * i / 11 + .3 * r.rand(); pts = []; tw = r.rand() - .5
        for t in np.linspace(0, 1, 12): an = lerp(2.2, .92, t); q = a + .22 * sin(t * 7 + i) * (1 - t * .3) + tw * t * .4; dd = d0 * cos(an) + (u * cos(q) + w * sin(q)) * sin(an); pts.append(tuple(C + dd * 14.6) + (lerp(.62, .22, t),))
        v.append(rod(pts, 8, 2)); k = pts[6]; e = a + .3; dd = d0 * cos(1.15) + (u * cos(e) + w * sin(e)) * sin(1.15); v.append(rod([k[:3] + (.35,), tuple(C + dd * 14.6) + (.2,)], 8, 0))
    hl = [lay(ell(0, 0, 0, q, q, .5 * q, 20), *S.front(x, y), -.7) for x, y, q in ((2.6, 19.0, 1.9), (-2.4, 12.8, .9))]
    lid = ball(0, 14, 0, 15.7, seg=80); lid = cut(lid, turn(rbox(0, 35, 0, 30, 12.6, 30, .1, 1), -14, 'X', (0, 22, 0)), 'INTERSECT'); lid = melt(lid, .42, 5); return [P('W', b, 0, t=2000), P('2', cap(.60, .35, 1), 0, t=2200, d=1), P('K', cap(.33, .7), 0, t=500, d=1), P('W', hl, 0, t=400, d=1), P('P', v, 0, t=2600, d=1), P('1', lid, 0, t=1500, d=1)]
@model('head.jar')
def h_jar():
    o = spin([(0, 0), (8, 0), (9.4, .5), (12.4, 3.2), (14.2, 7), (14.7, 13), (14.2, 18.6), (12.6, 21.6), (11.8, 23), (0, 23)], soft=5, seg=80); hd = both(tf(torus(4.0, 1.5, 0, 0, 0, 'z', 40, 14, .85, 1.15), lambda x, y, z: (x + 15.4, y + 14, z)))
    lid = [spin([(0, 21.8), (12.6, 21.8), (13.2, 22.4), (13.2, 23.6), (12.4, 24.4), (11.2, 24.7), (10.6, 25.6), (7, 26.5), (0, 26.8)], soft=3, seg=72)]
    S = Skin(o); bandz = [tf(torus(14.62, .5, 0, y, 0, 'y', 96, 10), lambda x, y, z: (x, y, z)) for y in (11.0,)]; return [P('1', [o] + hd, .42, 4, 3600), P('2', lid, 0, t=1500), P('A', [band(S, 3.9, 1.4, .5, seg=60), band(S, 20.2, 1.2, .5, seg=60)], 0, t=1300, d=1)]
