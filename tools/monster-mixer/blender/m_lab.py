"""The monster lab round the game, and the things that fall besides parts. Only the screen sees these: nothing here is printed.
set.*: colour keys are looked up in LAB in game.js. V violet metal, G dark violet, Y brass, C cream, D near black, R red, T teal, O wood,
E green glow, Q wall, H pink, B blue, S steel.   item.*: the colour keys of the monster (monster.js)."""
from mkit import *
_spin = spin


def spin(prof, *a, **k):  # a profile that stays off the axis is a ring
    if prof[0][0] <= 0 or prof[-1][0] <= 0: return _spin(prof, *a, **k)
    o = _spin(prof + prof[:1], *a, **k); bm = bmesh.new(); bm.from_mesh(o.data); bmesh.ops.delete(bm, geom=[f for f in bm.faces if len(f.verts) > 8], context='FACES_ONLY'); bm.to_mesh(o.data); bm.free(); return o
def bolts(n, r, at, size=1.0, axis='z', a0=0.0):
    out = []
    for i in range(n):
        a = a0 + TAU * i / n; b = lathe([(0, size * .75), (size * .6, size * .68), (size * .95, size * .3), (size, 0), (size, -size), (0, -size)], 12)
        out.append(aim(b, (at[0] + r * cos(a), at[1] + r * sin(a), at[2]), (0, 0, 1)) if axis == 'z' else move(b, at[0] + r * cos(a), at[1], at[2] + r * sin(a)))
    return out


@model('set.pipe')
def s_pipe():  # the mouth is at 0, the pipe goes up
    pipe = spin([(7.4, 8), (8, 8), (8, 30), (8.15, 30.3), (8.15, 31), (8, 31.3), (8, 96), (7, 96), (7, 8)], seg=40)
    bell = spin([(9.0, -.4), (10.4, -1.0), (11.6, -.6), (12.0, .5), (11.5, 1.8), (10.5, 4.4), (9.8, 7.4), (10.6, 7.9), (11.2, 8.6), (11.2, 10.4), (10.6, 11.2), (8.4, 11.6), (8.4, 10), (8.0, 2.0), (8.6, .3)], seg=48, soft=0)
    ring = [spin([(7.6, y), (9.8, y), (10.2, y + .5), (10.2, y + 3.1), (9.8, y + 3.6), (7.6, y + 3.6)], seg=44) for y in (36, 66)]
    b = bolts(8, 11.1, (0, 9.5, 0), .95, 'y') + bolts(8, 9.0, (0, 39.6, 0), .8, 'y'); inner = spin([(8.6, 1.2), (0, 3.4), (0, 4), (8.6, 4)], seg=32)
    lamp = [spin([(0, -1.4), (2.6, -1.2), (2.7, 0), (2.2, .6), (0, .6)], 0, 22, 8.2, axis='z', seg=24)]; bulb = ball(0, 22, 9.0, 1.75, seg=20)
    return [P('V', pipe, 0, t=600, ao=0), P('Y', [bell] + ring, 0, t=2600), P('G', b + lamp, 0, t=1300), P('D', inner, 0, t=160, ao=0), P('E', bulb, 0, t=260)]
@model('set.cart')
def s_cart():  # the plate's top is at 7
    plate = spin([(0, 6.2), (19.4, 6.2), (19.8, 6.45), (20.2, 6.9), (21, 7.2), (23.6, 7.2), (24.8, 6.7), (25.4, 5.6), (25.4, 4.2), (24.6, 3.2), (23, 2.9), (0, 2.9)], seg=96)
    pad = spin([(0, 7.0), (18.6, 7.0), (19.3, 6.8), (19.5, 6.2), (0, 6.2)], seg=80); bump = torus(25.3, 1.25, 0, 4.9, 0, 'y', 96, 12)
    stripes = []
    for i in range(24):
        a = TAU * i / 24; q = [(sin(a + d) * r_, y, cos(a + d) * r_) for d, y in ((0, 3.9), (.13, 3.9), (.19, 5.9), (.06, 5.9)) for r_ in (26.0, 26.75)]
        stripes.append(outward(obj(q, [[0, 2, 4, 6], [1, 7, 5, 3], [0, 1, 3, 2], [2, 3, 5, 4], [4, 5, 7, 6], [6, 7, 1, 0]])))
    under = spin([(0, 3), (19, 3), (17, .9), (0, .9)], seg=48); lights = [spin([(0, -2), (2.7, -2), (2.9, 0), (2.7, .8), (2.2, 1), (2.0, .5), (0, .5)], s * 9, 4.4, 24.6, axis='z', seg=28) for s in (-1, 1)]; glow = [ell(s * 9, 4.4, 25.2, 2, 2, .9, 20) for s in (-1, 1)]
    rim = bolts(16, 22.3, (0, 7.15, 0), .75, 'y', .1); cross = [spin([(12.9, 6.9), (12.9, 7.35), (13.9, 7.35), (13.9, 6.9)], seg=64)]
    return [P('Y', plate, 0, t=2600), P('C', pad, 0, t=500), P('H', cross, 0, t=700), P('D', [bump] + stripes, 0, t=2600), P('G', [under] + rim + lights, 0, t=2400), P('E', glow, 0, t=500)]
@model('set.wheel')
def s_wheel():  # rolls round z
    tyre = spin([(2.0, -1.6), (3.0, -1.6), (3.5, -1.1), (3.6, 0), (3.5, 1.1), (3.0, 1.6), (2.0, 1.6)], axis='z', seg=40); hub = spin([(0, -1.4), (2.15, -1.4), (2.15, 1.3), (1.8, 1.7), (.9, 1.5), (.8, 2.0), (0, 2.1)], axis='z', seg=32)
    return [P('D', tyre, 0, t=620), P('Y', [hub] + [turn(rbox(0, 1.5, 1.6, .22, .5, .2, .08, 2), d, 'Z', (0, 0, 0)) for d in range(0, 360, 72)], 0, t=700)]
@model('set.rail')
def s_rail():  # 40 mm of the track the cart slides on
    r = [rbox(0, .55, z, 20.05, .55, 1.5, .35, 3) for z in (-14, 14)]; s = [rbox(x, .1, 0, 3.4, .32, 19, .3, 3) for x in (-10, 10)]
    return [P('S', r, 0, t=300), P('G', s, 0, t=300), P('Y', [move(b, 0, 0, 0) for x in (-10, 10) for z in (-17.2, 17.2) for b in [move(lathe([(0, .5), (.7, .4), (.9, 0), (.9, -.4), (0, -.4)], 10), x, .4, z)]], 0, t=240)]
@model('set.jar')
def s_jar():  # base and lid; the glass between 9 and 58 is drawn by the page
    base = spin([(0, 0), (16.6, 0), (17.4, .6), (17.4, 2.6), (16.6, 3.4), (15.4, 3.8), (15.0, 6.6), (15.6, 7.4), (15.6, 9.4), (14.8, 10.2), (13.4, 10.2), (13.2, 8.8), (0, 8.8)], seg=64); lid = spin([(0, 57.4), (13.2, 57.4), (13.4, 56), (14.8, 56), (15.6, 56.8), (15.6, 59), (15, 60), (13.8, 60.8), (11.4, 64.4), (6.2, 67), (3.4, 67.6), (3.4, 70), (0, 70)], seg=64, soft=0)
    gold = [torus(15.5, .8, 0, 8.4, 0, 'y', 64, 10), torus(15.5, .8, 0, 57.8, 0, 'y', 64, 10), ball(0, 71.6, 0, 3.0, seg=24)] + bolts(10, 16.2, (0, 3.2, 0), .8, 'y'); bars = [rod([(14.7 * cos(a), 8, 14.7 * sin(a), .75), (14.7 * cos(a), 58, 14.7 * sin(a), .75)], 12, 0) for a in (pi * .25 + .5 * pi * i for i in range(4))]
    dial = [spin([(0, -2), (3.9, -2), (4.1, 0), (3.8, .8), (3.2, .9), (3.0, .3), (0, .3)], 0, 4.8, 16.6, axis='z', seg=32)]; face = spin([(0, 0), (3.0, 0), (3.0, .5), (0, .5)], 0, 4.8, 16.5, axis='z', seg=28); nd = turn(rbox(0, 5.7, 17.25, .3, 1.3, .2, .15, 2), -35, 'Z', (0, 4.8, 0))
    return [P('G', [base, lid], 0, t=2200), P('Y', gold + bars + dial, 0, t=2800), P('C', face, 0, t=80, ao=0), P('R', nd, 0, t=60)]
@model('set.window')
def s_window():  # a porthole with a night outside
    sky = spin([(0, -1), (30, -1), (30, 0), (0, 0)], axis='z', seg=64); fr = [spin([(28.6, -2), (36, -2), (36.6, 0), (36, 3.4), (34.6, 5), (32, 5.4), (30, 4.6), (28.8, 2.6)], axis='z', seg=96)]; b = bolts(12, 33.2, (0, 0, 5.2), 1.5, a0=.26)
    bars = [rbox(0, 0, 1.6, .95, 29.4, .9, .5, 3), rbox(0, 0, 1.6, 29.4, .95, .9, .5, 3)]; S = ell(9.6, 9, .4, 9, 9, 3.0, 64)
    cr = [push(melt(S, .3, 1), lambda p, n: sum(-.7 * (1 - step(r * .55, r, hypot(p.x - 9.6 - x, p.y - 9 - y))) + .3 * math.exp(-((hypot(p.x - 9.6 - x, p.y - 9 - y) - r * 1.12) / .35) ** 2) for x, y, r in ((-3, 2.4, 1.9), (2.8, -3, 2.4), (3.4, 4, 1.1), (-3.6, -3.4, 1.2))))]
    def star(x, y, r): return puff([(x + r * (1 if i % 2 else .42) * sin(i * pi / 5), y + r * (1 if i % 2 else .42) * cos(i * pi / 5)) for i in range(10)], .5, steps=4)
    st = [star(-16, 15, 2.6), star(-8, 21, 1.5), star(-21, 5.6, 1.4), star(-8.4, 7, 1.7), star(17.4, -7, 2.0), star(-14.6, -9, 2.2), star(7, -18, 1.6), star(-6, -20, 1.2)]; cl = [melt([ell(-9 + x, -13 + y, .3, a, bb, 1.2, 24) for x, y, a, bb in ((0, 0, 8, 2.6), (-4, 2, 4, 3), (3, 2.4, 4.6, 3.4))], .35, 6), melt([ell(17 + x, -14 + y, .3, a, bb, 1.0, 24) for x, y, a, bb in ((0, 0, 6, 2), (2, 1.6, 3.4, 2.4))], .35, 6)]
    return [P('N', sky, 0, t=260, ao=0), P('Y', fr + bars, 0, t=2600), P('G', b, 0, t=900), P('C', cr, 0, t=3000), P('W', st, 0, t=900, ao=0), P('B', cl, 0, t=900, ao=0)]
@model('set.gauge')
def s_gauge():
    c = spin([(0, -4), (14, -4), (14.8, -2), (14.8, 2.4), (14, 3.8), (12.8, 4), (12, 3.2), (11.8, 1.4), (0, 1.4)], axis='z', seg=64); f = spin([(0, 0), (11.9, 0), (11.9, 1.8), (0, 1.8)], axis='z', seg=56)
    tk = [turn(rbox(0, 9.2, 1.9, .42 if i % 2 else .65, .9 if i % 2 else 1.5, .3, .15, 2), d, 'Z', (0, 0, 0)) for i, d in enumerate(range(-120, 121, 30))]; zone = prism([(10.9 * sin(a), 10.9 * cos(a)) for a in np.linspace(1.2, 2.1, 12)] + [(8.9 * sin(a), 8.9 * cos(a)) for a in np.linspace(2.1, 1.2, 12)], 1.6, 2.05, 0)
    pipe = [rod([(0, -13, -2, 2.4), (0, -30, -2, 2.4)], 20, 0), rod([(0, -30, -2, 2.4), (0, -36, -2, 2.4), (6, -40, -2, 2.4), (60, -40, -2, 2.4)], 20, 5)]; j = [spin([(0, -1.6), (3.4, -1.6), (3.7, -1), (3.7, 1), (3.4, 1.6), (0, 1.6)], 0, y, -2, seg=28) for y in (-16, -28)]
    return [P('Y', [c] + j, 0, t=1900), P('C', f, 0, t=140, ao=0), P('D', tk, 0, t=700), P('R', zone, 0, t=160), P('V', pipe, 0, t=900)]
@model('set.needle')
def s_needle(): return [P('R', prism([(-.85, -2.6), (.85, -2.6), (.3, 8.4), (-.3, 8.4)], 2.4, 3.0, .15), 0, t=60), P('D', spin([(0, 2.2), (1.9, 2.2), (1.9, 3.2), (1.3, 3.8), (0, 4)], axis='z', seg=24), 0, t=160)]
def flask(x, y, z, k, tall=False):  # the glass is drawn as its liquid
    q = [(0, 0), (6.4, 0), (7.4, .7), (7.5, 2), (3.2, 10), (2.6, 12), (0, 12)] if not tall else [(0, 0), (3.6, 0), (4.2, .8), (4.2, 11), (0, 11)]; n = [(0, 11.5), (2.7, 11.5), (2.4, 14), (2.4, 16), (3.3, 16.6), (3.3, 17.3), (0, 17.3)] if not tall else [(0, 10.6), (4.25, 10.6), (4.2, 13), (2.4, 15), (2.4, 17), (3.1, 17.6), (3.1, 18.4), (0, 18.4)]
    return [move(scale(spin(a, seg=40), k), x, y, z) for a in (q, n)]
@model('set.shelf')
def s_shelf():  # two boards with lab things; the origin is the middle of the lower board, z = 0 is the wall
    wood = [rbox(0, y, 9, 40, 1.5, 9, .7, 3) for y in (0, 34)]; w2 = [grooves(melt(w, .6, 1), [[(x0, y + dy, 18.0), (x1, y + dy + .3, 18.0)] for x0, x1, dy in ((-38, -8, .3), (2, 36, -.4), (-20, 14, -.7))], .3, .3) for w, y in zip(wood, (0, 34))]
    iron = [rod([(s * 31, y - 1.4, 1.2, 1.1), (s * 31, y - 10, 1.2, 1.1)], 12, 0) for s in (-1, 1) for y in (0, 34)] + [rod([(s * 31, y - 9.6, 1.2, .9), (s * 31, y - 8, 8, .9), (s * 31, y - 1.4, 14, .9)], 12, 4) for s in (-1, 1) for y in (0, 34)]
    f1, f2, f3, f4 = flask(-28, 1.5, 9, 1.1), flask(-12, 1.5, 10, 1.0, True), flask(-3, 1.5, 8, 1.15, True), flask(30, 35.5, 9, 1.0); corks = [move(lathe([(0, 0), (2.1, 0), (2.6, 3.2), (2.2, 3.7), (0, 3.7)], 24), x, y, z) for x, y, z in ((-28, 19.4, 9), (-12, 18.6, 10), (-3, 21.5, 8), (30, 51.6, 9))]
    def book(x, y, h, w, lean, tint): b = [rbox(x, y + h / 2, 9, w, h / 2, 6.4, .5, 3), rbox(x, y + h * .78, 15.1, w + .1, .6, .5, .2, 2), rbox(x, y + h * .22, 15.1, w + .1, .6, .5, .2, 2)]; return [turn(q, lean, 'Z', (x, y, 0)) for q in b]
    b1, b2, b3, b4 = book(12, 1.5, 21, 2.7, 0, 0), book(18.2, 1.5, 24, 3.1, 0, 0), book(24.4, 1.5, 19, 2.6, 0, 0), book(32.4, 1.7, 22, 2.5, 14, 0)
    sk = melt([ell(-22, 46.6, 9, 7.4, 7, 7.8), rbox(-22, 39.4, 11.6, 4.2, 3.6, 4.2, 1.6, 4)], .4, 8); K = Skin(sk); ey = [K.stick(ell(0, 0, 0, 2.1, 2.3, 1.0, 20), -22 + s * 3, 46, .25) for s in (-1, 1)] + [K.stick(ell(0, 0, 0, .9, 1.2, .8, 14), -22, 42.4, .2)]; tl = [K.line([(-22 + x, 40.4), (-22 + x, 37.6)], .32) for x in (-2.4, -.8, .8, 2.4)]
    pot = spin([(0, 35.5), (5.4, 35.5), (6.6, 43), (7.6, 43.2), (7.6, 46), (6.6, 46), (6.4, 44.6), (0, 44.6)], 8, 0, 9, seg=44); ca = melt([rod([(8, 43, 9, 3.8), (8, 57, 9, 3.6), (8, 58.4, 9, 3.0)], 28, 3), rod([(8, 49, 9, 1.8), (13.4, 50, 9, 1.9), (13.8, 55.6, 9, 1.8)], 18, 5), rod([(8, 51, 9, 1.6), (3, 52, 9, 1.7), (2.6, 56.6, 9, 1.6)], 18, 5)], .35, 5); fl = [ell(8 + 1.9 * sin(a), 59.6, 9 + 1.9 * cos(a), 1.5, 1.0, 1.5, 14) for a in np.linspace(0, TAU, 6, False)]
    return [P('O', w2, 0, t=1600), P('G', iron, 0, t=900), P('E', f1[0], 0, t=500), P('H', [f2[0], f4[0]] + fl, 0, t=1300), P('B', [f3[0]] + b1[:1], 0, t=900), P('W', [f1[1], f2[1], f3[1], f4[1], sk], 0, t=3000), P('Y', corks + [b[i] for b in (b1, b2, b3, b4) for i in (1, 2)], 0, t=1300), P('R', b2[:1] + [pot], 0, t=1100), P('T', b3[:1] + [ca], 0, t=1900), P('V', b4[:1], 0, t=260), P('D', ey + tl, 0, t=900)]
@model('set.panel')
def s_panel():  # 100 x 120 of the riveted wall, z = 0 is its face
    o = rbox(0, 60, -2.2, 49.2, 59.2, 2.2, 1.6, 4); return [P('Q', o, 0, t=300, ao=0), P('G', bolts(1, 0, (-44, 6, 0), 1.7) + bolts(1, 0, (44, 6, 0), 1.7) + bolts(1, 0, (-44, 114, 0), 1.7) + bolts(1, 0, (44, 114, 0), 1.7), 0, t=500, ao=0)]
@model('set.skirt')
def s_skirt():  # 100 mm of skirting with a pipe along it
    return [P('G', rbox(0, 6, 1.6, 50, 6, 1.8, .9, 3), 0, t=200, ao=0), P('Y', rod([(-50, 17, 5, 2.3), (50, 17, 5, 2.3)], 20, 0), 0, t=160, ao=0), P('V', [spin([(0, -2), (3.4, -2), (3.8, -1.3), (3.8, 1.3), (3.4, 2), (0, 2)], 0, 17, 5, axis='x', seg=28), rbox(0, 17, 1.6, 2, 2.4, 2, .4, 2)], 0, t=400)]
@model('set.coil')
def s_coil():  # a coil that crackles, for the far corners
    b = spin([(0, 0), (15, 0), (16, 1), (16, 6), (14.6, 7.4), (8, 8.4), (6.4, 11), (6.4, 14), (0, 14)], seg=56); core = spin([(0, 13), (4.6, 13), (4.6, 60), (0, 60)], seg=32); w = rod([(5.3 * cos(t), 15 + t * .335, 5.3 * sin(t), .8) for t in np.linspace(0, TAU * 20, 480)], 8, 0)
    top = [torus(11.5, 4.4, 0, 64, 0, 'y', 56, 20), spin([(0, 60), (9, 61.6), (9, 66.4), (0, 68)], seg=40), ball(0, 71.4, 0, 3.6, seg=24)]
    return [P('G', b, 0, t=700), P('C', core, 0, t=200), P('Y', w, 0, t=5200), P('S', top, 0, t=1800), P('R', bolts(8, 13, (0, 7.6, 0), 1.0, 'y'), 0, t=600)]


# ---------------------------------------------------------------- what falls besides parts
@model('item.bomb')
def i_bomb():  # an angry cannonball with a burning fuse; the page puts nothing on it
    b = ball(0, 0, 0, 9, seg=56); S = Skin(b); cap = spin([(0, 7.6), (3.9, 7.6), (4.2, 8.2), (4.2, 10.4), (3.8, 11), (2.4, 11), (2.2, 10.4), (0, 10.4)], seg=36); f = [(0, 10, 0), (.2, 13, 0), (2.2, 15.6, 0), (5.4, 16.0, 0), (7.2, 17.6, 0)]; q = spline(f, 9); fuse_ = rod([p + (.95 + .16 * sin(i * 1.9),) for i, p in enumerate(q)], 12, 0)
    fl = [puff(smooth([(-2.6, 0), (-2.9, 2.4), (-1.6, 4.6), (-1.7, 6.4), (.2, 9), (1.0, 6), (2.0, 6.8), (2.9, 2.6), (2.4, 0), (0, -1.4)], 4), 1.7, steps=6, back=1.7)]; move(fl[0], 7.2, 17.4, 0); core = [move(puff(smooth([(-1.4, 0), (-1.6, 1.8), (0, 4.8), (1.6, 1.8), (1.3, 0), (0, -.8)], 4), 2.2, steps=6, back=2.2), 7.2, 17.6, 0)]
    ey = [S.stick(ell(0, 0, 0, 2.5, 2.9, 1.1, 28), s * 3.3, 1.2, .2) for s in (-1, 1)]; pu = [S.stick(ell(0, 0, .75, 1.15, 1.4, .7, 18), s * 2.9, .8, .2) for s in (-1, 1)]; br = [rod([tuple(S.front(s * x, y)[0] + S.front(s * x, y)[1] * .9) + (r,) for x, y, r in ((.9, 3.0, .75), (3.2, 4.1, 1.0), (5.9, 5.6, .55))], 12, 4) for s in (-1, 1)]
    m = S.line([(-3.6, -4.2), (0, -3.0), (3.6, -4.2)], .55, .1); th = [S.stick(rbox(0, 0, 0, .65, .75, .45, .2, 2), x, -3.95 + .05 * abs(x), -.1) for x in (-1.6, 0, 1.6)]
    return [P('K', [b] + pu, 0, t=2400), P('K', br + [m], 0, t=900), P('P', br and [S.stick(ell(0, 0, 0, 1.3, .8, .4, 16), s * 5.6, -1.8, .1) for s in (-1, 1)], 0, t=300), P('W', ey + th, 0, t=900), P('S', cap, 0, t=500), P('F', fuse_, 0, t=700), P('P', fl, 0, t=500, ao=0), P('Y', core, 0, t=300, ao=0)]
@model('item.paint')
def i_paint():  # a tipped pot of paint: C the pot, A the paint
    pot = spin([(0, -9), (7.6, -9), (8.2, -8.4), (8.2, 4), (8.8, 4.3), (8.8, 5.6), (8.2, 6), (7.4, 5.8), (7.4, 3), (0, 3)], seg=56); rib = [torus(8.3, .5, 0, y, 0, 'y', 56, 10) for y in (-7.4, 2.4)]
    dr = melt([spin([(0, 3), (7.6, 3), (7.8, 6.4), (6, 7.6), (0, 7.8)], seg=48)] + [rod([(8.2 * sin(a), 6.0, 8.2 * cos(a), 1.5), (9.0 * sin(a), 5.0, 9.0 * cos(a), 1.7), (8.8 * sin(a), 5 - l, 8.8 * cos(a), 1.7), (8.7 * sin(a), 3.6 - l, 8.7 * cos(a), 2.1)], 14, 4) for a, l in ((-.5, 5.6), (.05, 8.4), (.62, 3.4), (1.7, 5), (2.9, 7), (4.3, 4))] + [rod([(0, 7, 0, 4), (.4, 9.6, 0, 2.2), (1.2, 12.4, 0, 1.5), (2.6, 14.4, 0, 1.9), (3.4, 15, 0, 1.6)], 18, 5), ball(-3.6, 12.4, 1, 1.4, seg=18), ball(-5.4, 15.2, .4, .8, seg=14)], .3, 7)
    h = rod([(8.6 * cos(t), 3.6 + 9.6 * sin(t) * .55, -8.6 * sin(t) * .75, .5) for t in np.linspace(0, pi, 24)], 10, 0); lab = spin([(8.0, -5.4), (8.45, -5.4), (8.45, .4), (8.0, .4)], seg=56)
    return [P('S', [pot] + rib + [h], 0, t=2000), P('A', dr, 0, t=2400), P('W', lab, 0, t=400)]
@model('item.eye')
def i_eye():  # W the ball, I the iris
    b = ball(0, 0, 0, 8.6, seg=56); S = Skin(b); r = np.random.RandomState(4); v = []
    for i in range(9):
        a = TAU * i / 9 + .2; q = []
        for k in range(9): t = pi * (.80 - .035 * k * (1 + .3 * (i % 3))); w = a + .16 * sin(k * 1.7 + i) * (k / 8); d = (sin(t) * cos(w), sin(t) * sin(w), cos(t)); p, n = S.hit((0, 0, 0), d); q.append(tuple(p + n * .05) + (lerp(.42, .14, k / 8),))
        v.append(rod(q, 8, 3))
    nerve = melt([rod([(0, 0, -7, 3), (.6, -.6, -10, 2.0), (-.4, -1.8, -13.4, 1.7), (.8, -3.4, -16.4, 1.1)], 18, 5)] + [rod([(.2, -.6, -10, .9), (2.6 * s, -1.2, -13, .8), (3.4 * s, -.6, -15.6, .4)], 12, 4) for s in (-1, 1)], .3, 4)
    def dome_(rr, lift, seg=64, wav=None):
        a1 = math.asin(rr / 8.6); q = 8.6 + lift; pr = [(0, q)] + [(q * sin(a1 * t), q * cos(a1 * t)) for t in np.linspace(.08, 1, 14)] + [((q - .5) * sin(a1 + .05), (q - .5) * cos(a1 + .05)), (0, 8 * cos(a1))]; o = lathe(pr, seg)
        if wav:
            for p in o.data.vertices:
                l = hypot(p.co.x, p.co.z) / rr
                if l < 1 and p.co.y > 6: p.co *= 1 + wav(math.atan2(p.co.x, p.co.z), l)
            o.data.update()
        return aim(o, (0, 0, 0), (0, 0, 1))
    return [P('W', b, 0, t=1300), P('P', v, 0, t=1500, d=1), P('P', nerve, 0, t=700), P('I', dome_(5.0, .25, 96, lambda a, l: .012 * cos(a * 22) * step(.4, .65, l) - .02 * math.exp(-((l - .93) / .05) ** 2)), 0, t=1700, d=1), P('K', dome_(2.7, .5, 40), 0, t=420, d=1), P('W', [ell(2.0, 2.4, 8.5, 1.4, 1.4, .8, 20), ell(-1.7, -1.9, 8.75, .7, .7, .45, 16)], 0, t=360, d=1)]
@model('item.mouth')
def i_mouth():  # a soft pillow that wears a mouth
    return [P('1', melt([ell(0, 0, 0, 11, 8.2, 5.4, 56), both(ell(7.4, .6, .6, 3.8, 4.2, 4.0))], .4, 9), 0, t=1500)]
