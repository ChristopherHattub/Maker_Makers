"""Twenty characters. Each is a function that returns a Head: a face 76 mm wide or so whose eyes sit at x = +-19 mm (the clog faceplate), which also
gives the charm of the same name when it is made smaller."""
from clogkit import *

EYE, SEAT, GAP = 7.7, 8.0, 19.0


class Head:
    def __init__(self, parts, ey, my, hat, body=None, shape='smile', gap=11.5, eye=4.3, cy=None, low=0, ink=INK, blush=PINK, mz=0, cheeks=1.0, light=False, fy=None):
        self.parts, self.ey, self.my, self.hat, self.shape, self.gap, self.eye, self.low, self.ink, self.blush, self.cheeks, self.light = parts, ey, my, hat, shape, gap, eye, low, ink, blush, cheeks, light
        self.cy = cy if cy is not None else my + 4  # where the charm's socket goes
        self.fy = ey if fy is None else fy          # eye height on the small charm


HEADS = {}
def head(f): HEADS[f.__name__] = f; return f


@head
def frog():
    b = [pillow(37, 24.5, 13, 0, -9)] + both(ball(19, 13, 1, 13, 1, 1, .95)); S = Skin(b)
    return Head([('body', '#7fd069', b), ('belly', '#c9f0a8', [S.stick(ball(0, 0, 0, 1, 17, 5.4, 1.5), 0, -25, lean=.8)]),
                 ('spots', '#4fae4b', [S.stick(ball(0, 0, 0, r, 1.2, 1, .3), x, y) for x, y, r in ((0, 8, 2.6), (-5.5, 4.5, 1.7), (5, 4, 1.9))] + [S.stick(ball(0, 0, 0, .9, 1.3, 1, .7), x, -4) for x in (-2.6, 2.6)])],
                13, -9.5, (0, 11, .8, 0), gap=19, eye=6.2, cy=-9, low=21, fy=14)


@head
def cat():
    b = [pillow(37, 28, 13, 0, -4)] + both(turn(tri([(-13, -6), (13, -6), (0, 23)], 9, 2, 5), -24)); move(b[1], 24, 15); move(b[2], -24, 15)
    S = Skin(b); ear = both(move(turn(tri([(-7.4, -2), (7.4, -2), (0, 14)], 9.4, 0, 3), -24), 24.6, 16.5))
    return Head([('body', '#ffb562', b), ('ears', '#ff9db0', ear), ('muzzle', '#fff3e2', [S.stick(ball(0, 0, 0, 9.5, 1, .82, .55), x, -15, lean=.6) for x in (-6.5, 6.5)] + [S.stick(ball(0, 0, 0, 6, 1, .9, .5), 0, -20, lean=.6)]),
                 ('stripes', '#e0833a', [S.line([(x, 23.5), (x * .8, y)], lambda t: 2 - t * .9) for x, y in ((0, 11), (-8, 13), (8, 13))] + [S.line([(s * 33.5, y), (s * 27, y - 1)], lambda t: 1.7 - t * .7) for s in (-1, 1) for y in (-9, -16)]),
                 ('nose', '#e8607a', [S.stick(puff(rounded([(-3.6, 2), (3.6, 2), (0, -2.8)], 1.4), 2, back=2), 0, -10.5, -4, .3)])],
                2, -15, (17, 20, .9, -20), shape='cat', cy=-10, low=9.5, gap=15, fy=0)


@head
def bear():
    b = [pillow(35, 29, 13, 0, -3)] + both(ball(26, 22, 0, 12, 1, 1, .8)); S = Skin(b)
    M = [S.stick(ball(0, 0, 0, 13, 1.05, .8, .55), 0, -14, lean=.5)]; N = Skin(b + M)
    return Head([('body', '#b07a4c', b), ('ears', '#f0cfa2', [S.stick(ball(0, 0, 0, 7, 1, 1, .35), x, 23, lean=.5) for x in (-26.5, 26.5)]), ('muzzle', '#f0cfa2', M),
                 ('nose', INK, [N.stick(ball(0, 0, 0, 4.4, 1.25, .85, .6), 0, -9.5, lean=.6)])], 3, -14.5, (0, 25, 1, 0), shape='cat', cy=-8, low=13, gap=14.5, eye=3.9)


@head
def panda():
    b = [pillow(36, 29, 13, 0, -4)]; S = Skin(b); M = [S.stick(ball(0, 0, 0, 11, 1.05, .78, .5), 0, -15, lean=.5)]; N = Skin(b + M)
    return Head([('body', '#fbfbfd', b), ('ears', '#333845', both(ball(26, 21, 0, 11.5, 1, 1, .8))), ('patches', '#333845', both(turn(flat([(19.8 + 11.6 * math.cos(t), .3 + 14.2 * math.sin(t)) for t in np.linspace(0, TAU, 60, endpoint=False)], 0, 40, 0), -24, about=(19.8, .3, 0))), {'over': .9, 'soft': 1}),
                 ('muzzle', '#eef0f5', M), ('nose', '#333845', [N.stick(ball(0, 0, 0, 3.8, 1.25, .85, .6), 0, -11, lean=.6)])],
                2, -15, (0, 24, 1, 0), shape='cat', cy=-9, low=12.5, gap=15.5, eye=3.9, light=True, cheeks=0)


@head
def bunny():
    b = [pillow(34, 25, 13, 0, -14)] + both(tf(rod([(12, 4, 0, 8), (15, 20, 0, 9.4), (17.5, 38, 0, 8.4), (18, 45, 0, 6)], 24), lambda x, y, z: (x, y, z * .85))); S = Skin(b)
    ear = both(S.line([(13.6, 12), (15.6, 24), (17.3, 40)], lambda t: 2.6 + 2.4 * math.sin(math.pi * t), .3))
    M = [S.stick(ball(0, 0, 0, 7.5, 1, .85, .5), x, -22, lean=.5) for x in (-5, 5)]; N = Skin(b + M)
    return Head([('body', '#fdf6f7', b), ('ears', '#ffb3c7', ear), ('muzzle', '#ffffff', M), ('nose', '#ff7f9f', [N.stick(ball(0, 0, 0, 3.1, 1.25, .85, .7), 0, -17.4, lean=.4)])],
                -8, -21, (15, 9, .85, -14), shape='cat', cy=-14, low=11.5, gap=14.5, fy=-10)


@head
def fox():
    v = [(-37, 4), (-31, 16), (0, 21), (31, 16), (37, 4), (30, -9), (15, -24), (0, -30), (-15, -24), (-30, -9)]
    b = [puff(smooth(v, 5), 13, .5, back=3)] + both(move(turn(tri([(-11.5, -6), (11.5, -6), (0, 25)], 9, 2, 4), -18), 25, 17)); S = Skin(b)
    ear = both(move(turn(tri([(-6.4, -1), (6.4, -1), (0, 14)], 9.6, 0, 2.5), -18), 25.4, 17))
    ch = both(flat(smooth([(44, 4), (24, -5), (10, -9), (-1, -13), (-1, -36), (18, -36), (38, -14)], 5), 0, 40, 0))
    M = [S.stick(ball(0, 0, 0, 9, 1, 1.05, .75), 0, -17, lean=.4)]; N = Skin(b + M)
    return Head([('body', '#f58a3c', b), ('cheeks', '#fff4e6', ch, {'over': .9, 'soft': 1}), ('snout', '#fff4e6', M), ('ears', '#4a3440', ear), ('nose', INK, [N.stick(ball(0, 0, 0, 4, 1.2, .9, .75), 0, -13, lean=.4)])],
                2, -20, (0, 20, .9, 0), cy=-4, low=21, gap=15, eye=3.9, cheeks=0)


@head
def duck():
    b = [pillow(35, 29, 14, 0, -4)] + [tf(rod(p, 14), lambda x, y, z: (x, y, z)) for p in ([(0, 22, 2, 5), (3, 32, 1, 4), (10, 36, 0, 2.2)], [(-2, 22, 2, 5), (-6, 31, 1, 3.6), (-12, 32, 0, 1.8)])]; S = Skin(b)
    z = S.at(0, -11)[0]; bill = [ball(0, -10, z - 1, 1, 14.5, 5.4, 6), ball(0, -14.5, z - 3, 1, 11, 4.4, 5)]; B = Skin(bill)
    return Head([('body', '#ffd93b', b), ('bill', '#ff9a34', bill, {'soft': 5}), ('nostrils', '#c96a14', [B.stick(ball(0, 0, 0, 1, 1.4, .8, .7), x, -7.8) for x in (-4, 4)])],
                5, -22, (0, 24, .85, 0), cy=-6, low=99, gap=15.5, blush='#ffab5c', cheeks=1.1)


@head
def axolotl():
    b = [pillow(36, 24, 13, 0, -6, 2.5, 2.3)]; S = Skin(b); gill, fr = [], []
    for s in (-1, 1):
        for a, l in ((50, 18), (18, 20), (-14, 17)):
            r = math.radians(a); c, d = math.cos(r) * s, math.sin(r); x0, y0 = 26 * s, -6 + 12 * d; pts = [(x0 + c * t * l, y0 + d * t * l + 3 * t * t, 0, 5 - 2.6 * t) for t in (0, .5, 1)]
            gill.append(tf(rod(pts, 14), lambda x, y, z: (x, y, z * 1.25)))
            for t in (.42, .62, .82, 1): x, y = x0 + c * t * l, y0 + d * t * l + 3 * t * t; fr += [ball(x - d * s * q * 4 * s, y + c * s * q * 4, 0, 2.7, 1, 1, 1.35) for q in (-1, 1)]
    return Head([('body', '#ffbfd2', b), ('gills', '#f0648f', gill + fr, {'soft': 2, 'keep': 2600}), ('freckles', '#f590ae', [S.stick(ball(0, 0, 0, 1.2, 1, 1, .6), x, y) for x, y in ((-4, 11), (0, 13), (4, 11))])],
                -1, -13, (0, 15, .85, 0), cy=-9, low=7, gap=18, eye=3.8, blush='#ff8fab')


@head
def dino():
    b = [pillow(35, 27, 13, 0, -2)]; S = Skin(b); M = [S.stick(ball(0, 0, 0, 1, 23, 11, 7.5), 0, -16, lean=.5)]; b2 = b + M; N = Skin(b2)
    sp = [move(turn(tri([(-6.5, -5), (6.5, -5), (0, h)], 8, 1, 3), -a), 26 * math.sin(math.radians(a * 1.25)), 24 * math.cos(math.radians(a * 1.25)) - 2) for a, h in ((-52, 9), (-26, 12), (0, 14), (26, 12), (52, 9))]
    return Head([('body', '#5cc48d', b2, {'soft': 8}), ('spikes', '#ff9a52', sp), ('spots', '#399d6d', [S.stick(ball(0, 0, 0, r, 1.1, 1, .25), x, y) for x, y, r in ((-9, 17, 3), (4, 19, 2.2), (10, 14, 2.6), (-31, -6, 2.4), (31.5, -4, 2.2))]),
                 ('nostrils', '#2d7f56', [N.stick(ball(0, 0, 0, 1.3, .8, 1.2, .7), x, -10) for x in (-5, 5)])], 4, -17, (0, 23, .9, 0), cy=-8, low=17, gap=14, eye=4.1)


@head
def monster():
    b = [pillow(33, 27, 13, 0, -5)]
    for i in range(26): a = TAU * i / 26; b.append(rod([(28 * math.cos(a), -5 + 22 * math.sin(a), 1, 5), (36 * math.cos(a + .1), -5 + 30 * math.sin(a + .1), 0, 1.3)], 12))
    S = Skin(b[:1]); h = both(tf(rod([(15, 19, 0, 6), (20, 27, 0, 5), (19, 35, 0, 3.4), (15, 39, 0, 1.6)], 18), lambda x, y, z: (x, y, z * 1.15))); H = Skin(h)
    return Head([('body', '#9a7bea', b, {'soft': 3, 'keep': 4200}), ('horns', '#ffd76a', h), ('spots', '#7a57d4', [S.stick(ball(0, 0, 0, r, 1, 1, .28), x, y) for x, y, r in ((-6, 15, 2.8), (1, 18, 1.8), (6, 13, 2.2), (-26, -18, 2.4), (27, -17, 2))]),
                 ('fangs', WHITE, [S.stick(tf(tri([(-2.2, 1.5), (2.2, 1.5), (0, -5)], 1.9, 1, 1), lambda x, y, z: (x, y, z)), x, -18.5, -.3, .5) for x in (-6, 6)])], 1, -15, (0, 21, .75, 0), cy=-8, low=13, gap=13)


@head
def robot():
    b = [pillow(35, 27, 13, 0, -5, 5, 5)]; S = Skin(b)
    ears = both(tf(lathe([(6, -4), (8, -3), (8, 3), (6, 4)], 32, at=(0, 0, 0)), lambda x, y, z: (y + 36, x - 4, max(z, -7))))
    ant = [rod([(0, 20, 3, 2.6), (0, 32, 3, 2.6)], 14, 0), ball(0, 35, 3.4, 5.2)]
    scr = [flat(rounded([(-30, -21), (30, -21), (30, 13), (-30, 13)], 11, 7), 10, 13.7, .6)]
    bolts = [S.stick(ball(0, 0, 0, 1.7, 1, 1, .7), x, y, lean=0) for x in (-27, 27) for y in (17, -26)]
    return Head([('body', '#9fb4cc', b, {'soft': 2}), ('ears', '#ffcf4a', ears), ('antenna', '#ff6b6b', ant), ('screen', '#25304a', scr, {'soft': 1}), ('bolts', '#6b7f99', bolts)], -2, -14, (18, 20, .8, -14), ink='#6ff0ff', cy=-8, gap=14, low=9, blush='#ff8fb0', light=True)


@head
def ghost():
    pts = [(-32, 2), (-29, 19), (-17, 30), (0, 34), (17, 30), (29, 19), (32, 2), (33, -28), (27, -34), (20, -29), (11, -36), (0, -30), (-11, -36), (-20, -29), (-27, -34), (-33, -28)]
    b = [puff(smooth(pts, 5), 13, .45, back=2)] + [tf(rod([(s * 28, -8, 3, 6), (s * 37, -3, 5, 5)], 16), lambda x, y, z: (x, y, z)) for s in (-1, 1)]
    return Head([('body', '#f4f6ff', b, {'soft': 6})], 7, -11, (0, 31, 1, 0), cy=-6, low=8, gap=12, eye=4.6, blush='#ffb0c4')


@head
def pumpkin():
    b = [tf(ball(0, 0, 0, 1, 15, 27, 13.5), lambda x, y, z, a=a: (x + a, y - 5 + abs(a) * -.02, z * (1 - abs(a) * .006))) for a in (-24, -13, 0, 13, 24)]; S = Skin(b)
    st = [rod([(0, 19, 5, 6), (1, 27, 4.4, 4.2), (6, 34, 4, 4.8)], 16)]
    leaf_ = [puff(place(smooth([(0, 0), (6, 6), (14, 7), (20, 1), (14, -5), (6, -5)], 4), 4, 22, 8), 7, back=0)]
    return Head([('body', '#ff9233', b, {'soft': 2}), ('stem', '#8a6b3a', st), ('leaf', '#6cbf4a', leaf_)], 2, -13, (-12, 21, .85, 16), cy=-6, low=8, blush='#ff6f52', gap=13)


@head
def strawberry():
    pts = [(0, 22), (17, 24), (32, 17), (36, 3), (28, -14), (14, -29), (0, -35), (-14, -29), (-28, -14), (-36, 3), (-32, 17), (-17, 24)]
    b = [puff(smooth(pts, 5), 14, .5, back=3)]; S = Skin(b)
    lv = []
    for a, l in ((200, 21), (232, 17), (270, 15), (308, 17), (340, 21)): c, s = math.cos(math.radians(a)), math.sin(math.radians(a)); lv.append(rod([(c * t * l, 24 + s * t * l * .8, max(S.at(c * t * l, 24 + s * t * l * .8)[0], 3) + .8, 4.6 * math.sin(math.pi * (.32 + .62 * t))) for t in (0, .3, .6, 1)], 14))
    lv.append(rod([(0, 22, 5, 4), (1, 30, 5, 3), (5, 36, 4, 2.7)], 14))
    seeds = [S.stick(ball(0, 0, 0, 1.3, .75, 1.3, .7), x, y) for x, y in ((-9, 9), (9, 9), (0, 5), (-32, 4), (32, 4), (-27, -9), (27, -9), (-19, -19), (19, -19), (-9, -27), (9, -27), (0, -31), (-30, 14), (30, 14))]
    return Head([('body', '#f4465a', b), ('leaves', '#5fbf4f', lv, {'keep': 1800}), ('seeds', '#ffe08a', seeds)], 1, -13, (14, 21, .85, -14), cy=-6, low=8, blush='#ff9aa5', gap=12.5)


@head
def penguin():
    b = [pillow(35, 30, 13, 0, -3)] + [rod([(0, 25, 1, 4), (2, 33, 1, 2.6), (7, 35, 1, 1.4)], 12)]; S = Skin(b)
    m = flat(smooth([(0, 9), (12, 17), (26, 14), (30, 0), (24, -17), (10, -26), (0, -27.5), (-10, -26), (-24, -17), (-30, 0), (-26, 14), (-12, 17)], 5), 0, 40, 0)
    z = S.at(0, -8)[0]; bk = [tf(ball(0, 0, 0, 1, 7, 4.4, 6.5), lambda x, y, zz: (x, y - 8 - (zz > 0) * zz * .2, zz + z))]
    return Head([('body', '#3b4a72', b), ('mask', '#ffffff', [m], {'over': .9, 'soft': 1}), ('beak', '#ffa53a', bk)], 2, -17, (0, 26, .95, 0), cy=-8, low=99, gap=13.5)


@head
def unicorn():
    b = [pillow(32, 26, 13, 0, -9)] + both(move(turn(tri([(-7.5, -5), (7.5, -5), (0, 16)], 8, 2, 3), -22), 23, 13)); S = Skin(b)
    ears = both(move(turn(tri([(-4, -1), (4, -1), (0, 9)], 8.6, 0, 2), -22), 23.3, 13)); hn = []
    for i in range(7): t = i / 6; hn.append(tf(torus(5.4 - 4 * t, 2.7 - 1.4 * t, sy=.35, n=26), lambda x, y, z, t=t: (x, 15 + 24 * t + y + x * .22, z + 1.5)))
    hn.append(rod([(0, 13, 1, 6), (0, 41, 1, 1.4)], 16, 0))
    def lock(p, r): return tf(rod([(x, y, 2.5, r * k) for (x, y), k in zip(p, (.75, 1, 1, .45))], 16), lambda x, y, z: (x, y, z * 1.35))
    return Head([('body', '#fffafc', b), ('ears', '#ffb7d0', ears), ('horn', '#ffcb45', hn, {'soft': 1}),
                 ('mane pink', '#ff86b3', [lock([(4, 16), (15, 16), (28, 8), (34, -6)], 6.4)]), ('mane blue', '#7cc8ff', [lock([(-4, 16), (-15, 16), (-28, 8), (-34, -6)], 6.4), lock([(33, -8), (36, -18), (33, -28), (26, -34)], 6)]),
                 ('mane violet', '#b596f5', [lock([(-33, -8), (-36, -18), (-33, -28), (-26, -34)], 6)]), ('nostrils', '#e9a9bd', [S.stick(ball(0, 0, 0, 1.1, 1, 1.2, .6), x, -17) for x in (-3.4, 3.4)])],
                -7, -20, (-19, 16, .75, 18), cy=-11, low=10.5, gap=12.5)


@head
def cow():
    b = [pillow(33, 28, 13, 0, -4)] + both(tf(rod([(29, 10, 0, 6), (37, 9, 0, 6.6), (45, 3, 0, 3.4)], 16), lambda x, y, z: (x, y, z * 1.1))); S = Skin(b)
    M = [S.stick(ball(0, 0, 0, 1, 20, 11, 6.5), 0, -18, lean=.5)]; N = Skin(b + M)
    pt = [flat(smooth([(9, 12), (18, 21), (32, 20), (36, 6), (30, -8), (18, -9), (8, 0)], 5), 0, 40, 0), flat(smooth([(-3, 22), (-8, 13), (-18, 14), (-22, 23), (-10, 30)], 5), 0, 40, 0)]
    return Head([('body', '#fffdf8', b), ('patches', '#8a6048', pt, {'over': .8, 'soft': 1}), ('horns', '#f1dcae', both(tf(rod([(14, 20, 0, 5), (18, 27, 0, 4), (16, 34, 0, 2)], 16), lambda x, y, z: (x, y, z * 1.3)))), ('muzzle', '#ffb7bd', M),
                 ('nostrils', '#d97f8a', [N.stick(ball(0, 0, 0, 2, .85, 1.25, .5), x, -14) for x in (-6.5, 6.5)])], 3, -19, (0, 23, .85, 0), cy=-9, low=20, gap=14, cheeks=0)


@head
def heart_():
    pts = smooth([(0, 20), (9, 29), (22, 31), (33, 24), (37, 10), (32, -5), (18, -21), (0, -35), (-18, -21), (-32, -5), (-37, 10), (-33, 24), (-22, 31), (-9, 29)], 6)
    b = [puff(pts, 14, .5, back=3)]; S = Skin(b)
    return Head([('body', '#ff5f7e', b), ('glint', '#ffd0da', [S.line([(-31, 18), (-26, 25), (-18, 27)], lambda t: 1.9 - .5 * t, .1)])], 6, -9, (15, 26, .9, -14), cy=-1, low=8, blush='#ffa9b8', gap=13)


@head
def star_():
    b = [puff(smooth(rounded(star(5, 43, 27), 9, 5), 3), 14, .5, back=3)]; S = Skin(b)
    return Head([('body', '#ffd23f', b), ('freckles', '#ffae2e', [S.stick(ball(0, 0, 0, 1.5, 1, 1, .5), x, y) for x, y in ((-3.5, 25), (3.5, 25), (0, 30))])], 4, -9, (9, 27, .8, -16), cy=-3, low=8, blush='#ff9b6b', gap=11.5)


@head
def flower():
    pt = petals(8, 8, 39, 25, 9, a0=22.5, tip=.8); m = [pillow(29.5, 29.5, 13.5)]; S = Skin(m)
    return Head([('body', '#ff9ec4', pt + [pillow(26, 26, 10)], {'soft': 2}), ('middle', '#ffd452', m, {'keep': 2000}), ('freckles', '#f2a93b', [S.stick(ball(0, 0, 0, 1.3, 1, 1, .5), 26 * math.cos(a), 26 * math.sin(a), .1) for a in [TAU * i / 18 for i in range(18)] if abs(math.sin(a)) > .5])], 3, -10, (12, 24, .9, -16), cy=0, low=8, blush='#ff9a70', gap=11.5)


@head
def cloud():
    b = [ball(x, y, 0, r, 1, 1, h / r) for x, y, r, h in ((-24, -9, 14, 10), (24, -9, 14, 10), (-15, 7, 16, 12), (14, 9, 17.5, 13), (0, -7, 21, 13), (-10, -15, 12, 10), (12, -15, 12, 10), (28, 2, 9, 8), (-29, 1, 9, 8))] + [pillow(33, 14, 11, 0, -4)]
    return Head([('body', '#cfe6ff', b, {'soft': 8})], 0, -11, (12, 22, .85, -12), cy=-6, low=7.5, blush='#ffb0c8', gap=13)


NAMES = [('frog', 'Frog'), ('cat', 'Cat'), ('bear', 'Bear'), ('panda', 'Panda'), ('bunny', 'Bunny'), ('fox', 'Fox'), ('duck', 'Duck'), ('axolotl', 'Axolotl'), ('dino', 'Dino'), ('penguin', 'Penguin'), ('unicorn', 'Unicorn'), ('cow', 'Cow'),
         ('monster', 'Monster'), ('robot', 'Robot'), ('ghost', 'Ghost'), ('pumpkin', 'Pumpkin'), ('strawberry', 'Strawberry'), ('heart_', 'Heart'), ('star_', 'Star'), ('flower', 'Flower'), ('cloud', 'Cloud')]
