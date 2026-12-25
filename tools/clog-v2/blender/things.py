"""The other models: charms that are not characters (about 30 mm wide, z = 0 is the back), the faceplate's eyes, hats, backings, balloon letters and the shoe on show."""
from clogkit import *

THINGS = {}
def thing(f): THINGS[f.__name__] = f; return f
def T(parts, at=(0, 0), face=None, hat=None): return dict(parts=parts, at=at, face=face, hat=hat)
def F(x, y, gap, r, **k): return dict(dict(x=x, y=y, gap=gap, r=r, k=.9), **k)
def dots(S, pts, r, sx=1, sy=1, sz=.5, up=0): return [S.stick(ball(0, 0, 0, r, sx, sy, sz), x, y, -up) for x, y in pts]


@thing
def smiley():
    b = [pillow(14.5, 14.5, 8.6, p=2.7)]; return T([('body', '#ffd43a', b)], face=F(0, 2, 5.2, 2, low=4, blush='#ff9d5c'), hat=[0, 12, .42, 0])


@thing
def avocado():
    o = smooth([(0, 15), (5.5, 13), (8, 6), (11, -2), (11, -9), (6, -14.5), (0, -16), (-6, -14.5), (-11, -9), (-11, -2), (-8, 6), (-5.5, 13)], 5)
    b = [puff(o, 7.4, .4, back=2)]; S = Skin(b); f = flat([(x * .8, y * .84) for x, y in o], 0, 20, 0); z = S.at(0, -6)[0]
    return T([('body', '#5d8f3f', b), ('flesh', '#e6ee9c', [f], {'over': .7, 'soft': 1}), ('stone', '#a4683a', [ball(0, -6, z - 1, 5.4, 1, 1, .75)], {'keep': 900})], (0, -6), F(0, 3.4, 3, 1.25, low=2.4, lift=.7), [0, 13, .3, 0])


@thing
def donut():
    b = [torus(9.4, 5.6, sz=1.15), pillow(8, 8, 7)]; S = Skin(b); ic = [tf(ball(0, 0, 0, 1), lambda a, b_, c: (a, b_, c))]
    w = [((13.3 + .8 * math.sin(9 * t) + .3 * math.sin(4 * t)) * math.cos(t), (13.3 + .8 * math.sin(9 * t) + .3 * math.sin(4 * t)) * math.sin(t)) for t in np.linspace(0, TAU, 120, endpoint=False)]
    ring = cut(flat(w, 0, 20, 0), tube(0, 0, 4.8, -5, 30, 60)); I = Skin([ring]); sp = {}
    rnd = np.random.default_rng(4); cols = ['#ffe14d', '#59b7ff', '#ffffff']
    for i in range(27):
        a = TAU * i / 27 + rnd.uniform(-.06, .06); r = 9.4 + (-2.9, 0, 2.9)[i % 3]; x, y = r * math.cos(a), r * math.sin(a); d = rnd.uniform(0, 180); k = cols[int(rnd.integers(3))]
        sp.setdefault(k, []).append(S.stick(turn(rod([(-.9, 0, 0, .5), (.9, 0, 0, .5)], 10, 0), d), x, y, -.9))
    return T([('body', '#dfa562', b), ('icing', '#ff8fc0', [ring], {'over': .9, 'soft': 1, 'keep': 1500})] + [('sprinkles %d' % (i + 1), k, v, {'fine': .55, 'voxel': .14, 'keep': 900}) for i, (k, v) in enumerate(sp.items())], (0, 9.4 * 0))


@thing
def boba():
    o = [(-9.5, 9), (9.5, 9), (7, -15), (-7, -15)]
    cup = [puff(smooth(rounded(o, 2.5), 2), 7.6, .4, back=2)]; S = Skin(cup)
    lid = [flat(rounded([(-11, 7.6), (11, 7.6), (11, 10.4), (-11, 10.4)], 1.2), 0, 8.6, .9), ball(0, 10, 0, 1, 8.8, 5.4, 7.6)]
    straw = [rod([(2, 12, 4, 1.7), (4.6, 20.5, 4, 1.7)], 16, 0)]
    pearls = [S.stick(ball(0, 0, 0, 1.65, 1, 1, .6), x, y) for x, y in ((-4.6, -12.4), (-.9, -12.9), (2.9, -12.5), (5, -9.8), (-2.8, -9.4), (1, -9.6), (-5.6, -8.6))]
    return T([('body', '#d9a273', cup), ('lid', '#e9f4ff', lid), ('straw', '#ff6f9f', straw, {'down': 1}), ('pearls', '#4a2f2a', pearls, {'keep': 1100})], (0, -1), F(0, 1.6, 3.7, 1.55, low=3), [-5, 13.6, .3, 14])


@thing
def icecream():
    cone = [tf(lathe([(1, -17), (2, -16.4), (8.6, 1), (8.8, 2.6), (7.6, 3)], 40), lambda x, y, z: (x, y, z * .86))]; S = Skin(cone)
    g = [flat([(x - .5, 2), (x + .5, 2), (x + s * 9 + .5, -15), (x + s * 9 - .5, -15)], 0, 20, 0) for s in (-1, 1) for x in (-10.4 * s, -7 * s, -3.6 * s, -.2 * s, 3.2 * s)]
    scoop = [ball(-4.4, 5, 0, 6.6, 1, 1, 1.12), ball(4.4, 5, 0, 6.6, 1, 1, 1.12)] + [ball(x, y, 1, r, 1, 1.2, 1.7) for x, y, r in ((-9, 1.4, 2.2), (-4.7, 0, 2.4), (0, 1, 2.2), (4.6, -.3, 2.4), (9, 1.2, 2.2))]
    top = [ball(0, 12.6, 0, 6.4, 1.05, .95, 1.15)]; Z = Skin(top); ch = [ball(1, 18.6, 3, 2.6)]
    body = cone + [ball(0, 3, 0, 7, 1, .9, 1.1)]
    return T([('body', '#e8b064', body), ('waffle', '#c98a3d', g, {'over': .4, 'soft': 1, 'fine': .7, 'voxel': .14, 'keep': 1500}), ('scoop', '#ffb3cf', scoop, {'keep': 1500}), ('top scoop', '#fff3d6', top), ('cherry', '#ef3e52', ch), ('sprinkles', '#59b7ff', [Z.stick(turn(rod([(-.8, 0, 0, .45), (.8, 0, 0, .45)], 8, 0), a), x, y, -.1) for x, y, a in ((-3, 15, 20), (3.4, 14.4, 100), (.4, 12, 60), (-3.6, 11, 130), (3.6, 10.6, 10))], {'fine': .55, 'voxel': .14})], (0, 1.2), F(0, 5, 3.4, 1.4, low=2.6), None)


@thing
def watermelon():
    a0 = [(-16, 7), (16, 7), (13, -4), (7, -11), (0, -13), (-7, -11), (-13, -4)]
    b = [puff(smooth(rounded(a0, 3), 3), 7.8, .35, back=2)]; S = Skin(b); k = lambda s, dy: flat(smooth(rounded([(x * s, (y - 8) * s + 8 + dy) for x, y in a0], 2), 3), 0, 20, 0)
    return T([('body', '#3fae5a', b), ('rind', '#eaf7d3', [k(.87, 1.6)], {'over': .5, 'soft': 1}), ('flesh', '#ff5a6e', [k(.77, 2)], {'over': 1, 'soft': 1}), ('seeds', '#3a2a33', dots(S, [(-8.6, 3.6), (8.6, 3.6), (-6.4, -3.6), (6.4, -3.6), (0, -7), (0, 4.6)], .75, .75, 1.3, .7, .9), {'fine': .6})], (0, -.5), F(0, .8, 4, 1.5, low=2.8, lift=1), [8, 6, .32, -12])


@thing
def pizza():
    o = [(-12.5, 9), (12.5, 9), (0, -17)]
    b = [puff(smooth(rounded(o, 2.6), 3), 6.6, .3, back=2), rod([(-12, 10, 2, 3.4), (0, 12.6, 2, 3.8), (12, 10, 2, 3.4)], 18)]; S = Skin(b)
    ch = flat(smooth([(-10.4, 8), (0, 9.6), (10.4, 8), (7.6, 1), (6.4, -2.6), (4.6, -3), (3.6, -7), (1, -14.6), (-1.2, -14), (-3.8, -7.4), (-5.4, -5.6), (-7, -1)], 5), 0, 20, 0)
    pep = [S.stick(tf(lathe([(2.7, 0), (2.7, .9), (2.2, 1.3)], 28), lambda x, y, z: (x, z, y)), x, y, -.5, .6) for x, y in ((-5, 5.2), (5.2, 4.4), (0, -9))]
    ba = [S.stick(puff(place(leaf(4.6, 2.6), -2.3, 0), 1.1, back=.6), x, y, -.6) for x, y in ((0, 7), (3.2, -4.4))]; turn(ba[0], 25, about=(0, 7, 0))
    return T([('body', '#dd9a4b', b), ('cheese', '#ffd35c', [ch], {'over': .8, 'soft': 1, 'keep': 1000}), ('pepperoni', '#d8453c', pep), ('basil', '#4f9e4a', ba)], (0, 2), F(0, 1, 3, 1.35, low=2.4, lift=.8), None)


@thing
def burger():
    bot = [puff(smooth(rounded([(-13, -5.5), (13, -5.5), (12, -11.5), (-12, -11.5)], 3), 3), 8, .4, back=2)]
    patty = [flat(rounded([(-14, -1), (14, -1), (14, -6.4), (-14, -6.4)], 2.4, 5), 0, 8.4, 1.4)]
    lt = [tf(rod([(x, .4 + .9 * math.sin(x * 1.3), 1, 2) for x in np.linspace(-13.5, 13.5, 30)], 12, 0), lambda x, y, z: (x, y, z * 2.9))]
    chs = [flat(rounded([(-12, 0), (12, 0), (5, -2), (0, -5.5), (-5, -2)], .8), 0, 9.1, .5)]
    top = [tf(ball(0, 1.6, 0, 1, 13.8, 12, 8.8), lambda x, y, z: (x, max(y, 1.2), z))]; Z = Skin(top)
    body = bot + [ball(0, 1, 0, 1, 12, 9, 7)]
    return T([('body', '#e2a04f', body), ('patty', '#7a452e', patty), ('lettuce', '#7cc84e', lt, {'keep': 1100}), ('cheese', '#ffc83d', chs), ('bun', '#e9a955', top, {'keep': 1100}), ('sesame', '#fff1cf', dots(Z, [(-7, 9), (-2.4, 11), (3, 10.6), (7.6, 8.4)], .62, .8, 1.3, .7), {'fine': .6})], (0, -1), F(0, 6, 4, 1.45, low=2.5), None)


@thing
def egg():
    b = [puff(smooth([(-13, 4), (-7, 12), (2, 11), (9, 13.5), (14.5, 6), (12, -3), (13, -10), (4, -13.5), (-4, -11), (-12, -12), (-14.5, -4)], 6), 6.9, .3, back=2)]; S = Skin(b)
    return T([('body', '#fffdf6', b), ('yolk', '#ffb92e', [ball(0, 0, 5, 7.6, 1, 1, .62)], {'keep': 900})], (0, 0), F(0, .9, 3, 1.35, low=2.4, blush='#ff8a4d'), None)


@thing
def sushi():
    r = np.random.default_rng(2); rice = [pillow(14.5, 7.4, 8, 0, -4, 2.6, 2.8)]; S = Skin(rice)
    gr = [S.stick(turn(ball(0, 0, 0, 1, .75, 1.35, .6), float(r.uniform(0, 180))), float(x), float(y)) for x, y in [(x + r.uniform(-.6, .6), y + r.uniform(-.5, .5)) for x in range(-13, 14, 3) for y in (-9.6, -7.2, -4.8)] if abs(S.at(float(x), float(y))[0]) > 1]
    fish = [pillow(16, 7.6, 9.6, 0, 3.4, 2.6, 2.6)]; Z = Skin(fish)
    st = [Z.line([(x + 1.6, 10), (x - .4, 4), (x - 2.4, -2)], .62, .1) for x in (-10.6, -6.4, 6.6, 10.8)]
    nori = [tf(pillow(17, 13, 10.4, 0, -.6, 3, 3), lambda x, y, z: (min(max(x, -3.6), 3.6), y, z))]
    return T([('body', '#fffdf5', rice + gr + [ball(0, 1, 0, 1, 10, 7, 7)]), ('salmon', '#ff8a5c', fish, {'keep': 1100}), ('stripes', '#ffd3bd', st, {'fine': .6, 'voxel': .14}), ('nori', '#2f4a3d', nori, {'soft': 1})], (0, 0), F(0, 2.6, 2, 1.0, low=2, ink='#ffffff', cheeks=0), None)


@thing
def cupcake():
    lin = [tf(lathe([(6.6, -14), (7, -13.6), (9.6, -2), (9, -1)], 96, wave=lambda a, y, r: r * (1 + .05 * math.cos(16 * a))), lambda x, y, z: (x, y, z * .86))]
    fr = [tf(torus(9.4 - i * 2.7, 3.6 - i * .5, y=.6 + i * 4, sy=.36, n=36), lambda x, y, z, i=i: (x, y + x * .1, z * 1.1)) for i in range(4)] + [tf(lathe([(9, -1), (6.4, 6), (3, 12), (1.3, 16), (.2, 18)], 40), lambda x, y, z: (x, y, z * .98))]
    Z = Skin(fr); sp = [Z.stick(turn(rod([(-.8, 0, 0, .45), (.8, 0, 0, .45)], 8, 0), a), x, y, -.1) for x, y, a in ((-7, 1.6, 30), (5.6, 2.8, 110), (-3, 6.6, 80), (3.4, 9.6, 20), (7.4, -.6, 60), (.4, 13, 100))]
    return T([('body', '#59c3c3', lin), ('frosting', '#ffc2dd', fr, {'keep': 2200}), ('cherry', '#ef3e52', [ball(.6, 18.4, 2, 2.7)]), ('sprinkles', '#ffe14d', sp, {'fine': .55, 'voxel': .14})], (0, -7.6), F(0, -5.4, 3.3, 1.35, low=2.5), None)


@thing
def mushroom():
    st = [tf(rod([(0, 4, 0, 6.6), (0, -6, 0, 7), (0, -9.5, 0, 7.4)], 28), lambda x, y, z: (x, y, z * 1.02))]
    cap_ = [tf(ball(0, 2, 0, 1, 15.5, 13.6, 9.6), lambda x, y, z: (x, max(y, 1.4 - .008 * x * x), z))]; Z = Skin(cap_)
    return T([('body', '#fff1dc', st), ('cap', '#ee4b4b', cap_, {'keep': 1300, 'soft': 5}), ('dots', '#ffffff', [Z.stick(ball(0, 0, 0, r, 1, 1, .3), x, y) for x, y, r in ((0, 10, 2.9), (-8.6, 6.8, 2.2), (8.8, 6.4, 2.3), (-4.4, 14, 1.3), (5, 13.8, 1.4), (-12.8, 3.4, 1.2), (12.8, 3.2, 1.1))])], (0, -4.6), F(0, -3.4, 3, 1.4, low=2.6), None)


@thing
def cactus():
    pot = [puff(smooth(rounded([(-7.4, -7), (7.4, -7), (5.8, -16), (-5.8, -16)], 1.4), 2), 7, .35, back=2), rod([(-7.4, -6.6, 2, 2.2), (7.4, -6.6, 2, 2.2)], 18, 0)]; tf(pot[1], lambda x, y, z: (x, y, z * 1.7))
    b = [tf(rod([(0, -6, 0, 6.6), (0, 3, 0, 7), (0, 8, 0, 6.6)], 30), lambda x, y, z: (x, y, z * 1.12))] + both(tf(rod([(5, 0, 0, 2.6), (11, .6, 0, 2.9), (12, 5.6, 0, 2.7)], 16), lambda x, y, z: (x, y, z * 1.4))); S = Skin(b)
    rb = [S.stick(ball(0, 0, 0, .42, 1, 1.8, .8), x, y) for x, y in ((-5, 9), (5, 9), (0, 12), (-5.6, -2), (5.6, -2), (-12, 4.6), (12, 4.6), (-3, 11), (3, 11), (-2.4, -4.4), (2.4, -4.4))]
    fl = petals(5, .6, 3.6, 2.9, 1.5, 4.4, 14.4, z=3.4) 
    return T([('body', '#5fb86a', b), ('pot', '#e07a4b', pot), ('spines', '#eafbd6', rb, {'fine': .55, 'voxel': .12}), ('blossom', '#ff7fb0', fl + [ball(4.4, 14.4, 2.4, 2.4, 1, 1, .9)]), ('pollen', '#ffd84d', [ball(4.4, 14.4, 5, 1.1)])], (0, 2), F(0, 5, 3, 1.4, low=2.6), None)


@thing
def daisy():
    m = [pillow(7.6, 7.6, 9)]
    return T([('body', '#ffffff', petals(12, 3, 15, 6.4, 5, tip=.75) + [pillow(7, 7, 7)], {'keep': 3200}), ('middle', '#ffc93c', m, {'keep': 900})], face=F(0, .9, 2.9, 1.3, low=2.4, blush='#ff9d5c'))


@thing
def sunflower():
    m = [pillow(8.4, 8.4, 9)]; S = Skin(m); sd = [S.stick(ball(0, 0, 0, .7, 1, 1, .7), r * math.cos(i * 2.39996), r * math.sin(i * 2.39996)) for i in range(60) for r in [1.0 * math.sqrt(i)]]
    return T([('body', '#ffb21f', petals(13, 4, 16, 5.4, 4, tip=.35) + [pillow(8, 8, 7)], {'keep': 2600}), ('petals', '#ffd23f', petals(13, 4, 14, 5, 5.6, tip=.35, a0=90 + 180 / 13), {'keep': 2200}), ('middle', '#7a4a2a', m + sd, {'soft': 1, 'keep': 2400})])


@thing
def rainbow():
    def band(R, w, z): return flat([(R * math.cos(t), R * math.sin(t)) for t in np.linspace(0, math.pi, 40)] + [((R - w) * math.cos(t), (R - w) * math.sin(t)) for t in np.linspace(math.pi, 0, 40)], 0, z, .8)
    L = [('orange', '#ffa23f', 12.2, 7.6), ('yellow', '#ffdf4d', 9.4, 8.2), ('green', '#6fd07a', 6.9, 8.8)]
    base = [flat([(15 * math.cos(t), 15 * math.sin(t)) for t in np.linspace(0, math.pi, 50)], 0, 7, .9)]
    cl = [ball(s * x, y, 0, r, 1, 1, 1.5) for s in (-1, 1) for x, y, r in ((14.6, -1, 3.6), (10.6, 0, 4.6), (7.4, -1.4, 3.6), (11, -2.6, 3.6))]
    return T([('body', '#ff5f68', [move(o, 0, -4) for o in base])] + [(n, c, [move(band(R, 2.7 if n != 'green' else 2.4, z), 0, -4)], {'soft': 1}) for n, c, R, z in L] + [('blue', '#5fb0ff', [move(flat([(4.4 * math.cos(t), 4.4 * math.sin(t)) for t in np.linspace(0, math.pi, 30)], 0, 9.4, .8), 0, -4)], {'soft': 1}), ('clouds', '#ffffff', [move(o, 0, -4) for o in cl], {'keep': 1500})], (0, 4.4))


@thing
def sun():
    r = [move(turn(tri([(-3, -3), (3, -3), (0, 5.4)], 5.4, 1, 1.6), -a), 11.4 * math.sin(math.radians(a)), 11.4 * math.cos(math.radians(a))) for a in range(0, 360, 30)]
    m = [pillow(10.6, 10.6, 9)]
    return T([('body', '#ff9f2e', r + [pillow(10.4, 10.4, 7)], {'keep': 3000}), ('middle', '#ffd43a', m, {'keep': 900})], face=F(0, 1.2, 4, 1.6, low=3, blush='#ff8a4d'))


@thing
def moon():
    o = [(15 * math.cos(t) - 1, 15 * math.sin(t)) for t in np.linspace(math.radians(62), math.radians(298), 60)] + [(8 + 12.2 * math.cos(t), 12 * math.sin(t)) for t in np.linspace(math.radians(254), math.radians(106), 40)]
    b = [puff(smooth(rounded(o, .8, 1), 1), 8.6, .42, back=2)]; S = Skin(b)
    return T([('body', '#ffe08a', b), ('craters', '#f3c65c', dots(S, [(-6, 10.6), (-3.4, -11.6), (-13, -3.2)], 1.5, sz=.3)), ('star', '#ffffff', [move(puff(smooth(star_pts(5, 5, 2.8, 1), 2), 5, .4, back=1), 6.4, 3)])], (-10, 0), F(-9.9, 1.2, 2.9, 1.3, low=2.4, blush='#ff9f7a'), None)


@thing
def rocket():
    b = [tf(lathe([(4.6, -10), (6.6, -6), (7.4, 1), (6.4, 8), (3.6, 14), (.2, 18.4)], 48, soft=5), lambda x, y, z: (x, y, z * 1.12))]; S = Skin(b)
    nose = [tf(lathe([(6.5, 8.2), (5.9, 10), (3.7, 14.6), (.2, 19)], 48, soft=5), lambda x, y, z: (x, y, z * 1.14))]
    fins = both(puff(smooth(rounded([(5, 0), (12.6, -7), (12.8, -14), (4, -9.4)], 2), 3), 5, .4, back=1)) + [tf(ball(0, -9, 6, 1, 1.7, 5.4, 3.4), lambda x, y, z: (x, y, z))]
    win = [S.stick(torus(3.1, .95), 0, 2.6, -.1)]; gl = [S.stick(ball(0, 0, 0, 2.9, 1, 1, .3), 0, 2.6)]
    fl = [rod([(0, -10, 0, 4.4), (0, -14, 0, 3.8), (.6, -19, 0, 1.2)], 18)]; f2 = [rod([(0, -10, 2.6, 2.7), (0, -13, 2.6, 2.2), (.3, -16, 2.2, .9)], 14)]
    return T([('body', '#f6f8ff', b), ('nose', '#ff5a5a', nose), ('fins', '#ff5a5a', fins, {'keep': 900}), ('window', '#5b6b8c', win), ('glass', '#7cd3ff', gl), ('flame', '#ff9a2e', fl), ('flame middle', '#ffe04d', f2)], (0, 1), None, None)


@thing
def planet():
    b = [ball(0, 0, 0, 1, 11, 11, 9.4)]; S = Skin(b)
    ring = [turn(tf(torus(14.6, 1.7, sy=.3, n=80), lambda x, y, z: (x, y, z * .8 + 1.4 - y * 2)), 20)]
    bands = dots(S, [(-4, 8), (1, 9.4), (6.6, 6.4), (7.6, -4.6)], 1.3, sz=.35)
    return T([('body', '#a88bf0', b), ('craters', '#c9b4ff', bands), ('ring', '#ffcf5a', ring, {'keep': 1600, 'soft': 1})], (0, 1.8), F(0, 2.8, 3.6, 1.5, low=2.7), [2, 9, .34, -10])


@thing
def gem():
    n = 8; v, f = [], []; R = [(14, 0, 0), (14, 3.4, 0), (8.4, 8.6, 22.5)]
    for r, z, a in R: v += [(r * math.cos(math.radians(a + 22.5 + 45 * i)), r * math.sin(math.radians(a + 22.5 + 45 * i)), z) for i in range(n)]
    f = [list(range(n))[::-1]] + [[i, (i + 1) % n, n + (i + 1) % n, n + i] for i in range(n)] + [[n + i, n + (i + 1) % n, 2 * n + i] for i in range(n)] + [[2 * n + i, n + (i + 1) % n, 2 * n + (i + 1) % n] for i in range(n)] + [[2 * n + i for i in range(n)]]
    b = [bevel(obj(v, f), .28, 2, 10)]; S = Skin(b)
    g = [S.line([(-5.6, 3), (-3, 5.6)], .6, .1, 0), S.stick(ball(0, 0, 0, .7), -6.2, 1.2)]
    return T([('body', '#53c7f0', b, {'soft': 0, 'keep': 2000, 'fine': .8, 'voxel': .15}), ('table', '#a9ecff', [flat([(7.4 * math.cos(math.radians(45 * i)), 7.4 * math.sin(math.radians(45 * i))) for i in range(8)], 0, 20, 0)], {'over': .3, 'soft': 0}), ('glint', '#e8fbff', g, {'fine': .6, 'voxel': .12})], face=None)


@thing
def gamepad():
    o = [(-9, 9), (9, 9), (15, 5), (16.5, -5), (14, -11), (9.6, -9.6), (6, -4.6), (-6, -4.6), (-9.6, -9.6), (-14, -11), (-16.5, -5), (-15, 5)]
    b = [puff(smooth(rounded(o, 2.4), 3), 8, .32, back=2)]; S = Skin(b); w = lambda r, x, y: S.stick(tf(lathe([(r, -1), (r, .7), (r - .35, 1.1)], 28), lambda a, b_, c: (a, c, b_)), x, y, lean=.4)
    pad = [S.stick(flat([(-1, -3), (1, -3), (1, -1), (3, -1), (3, 1), (1, 1), (1, 3), (-1, 3), (-1, 1), (-3, 1), (-3, -1), (-1, -1)], -1, 1.1, .25), -9, 2.6, lean=.4)]
    return T([('body', '#7a86f0', b), ('pad', INK, pad, {'fine': .6, 'voxel': .12, 'soft': 1}), ('button red', '#ff5a5a', [w(1.35, 11.8, 2.6)]), ('button blue', '#59b7ff', [w(1.35, 6.8, 2.6)]), ('button green', '#6fd07a', [w(1.35, 9.3, .2)]), ('button yellow', '#ffd84d', [w(1.35, 9.3, 5)]), ('sticks', '#3d4468', [w(2.3, -4.2, -1.8), w(2.3, 4.2, -1.8)])], (0, 3), None)


@thing
def soccer():
    b = [ball(0, 0, 0, 1, 14, 14, 9.4, 64)]; S = Skin(b); P = lambda x, y, r, a: flat(place(rounded(star(5, r, r * .809, math.radians(a)), .4, 2), x, y), 0, 20, 0)
    pent = [P(0, 0, 4.4, 90)] + [P(11.7 * math.cos(math.radians(a)), 11.7 * math.sin(math.radians(a)), 3.9, a + 180) for a in range(90, 450, 72)]
    seams = []
    for a in range(90, 450, 72):
        r = math.radians(a); c, s = math.cos(r), math.sin(r); seams.append(S.line([(4.2 * c, 4.2 * s), (8 * c, 8 * s)], .42, .1, 0)); q = math.radians(a + 36); m = (10 * math.cos(q), 10 * math.sin(q))
        for t in (a, a + 72): p = math.radians(t); d = 9.4; seams.append(S.line([(d * math.cos(p) + 2.4 * math.cos(q) * .6, d * math.sin(p) + 2.4 * math.sin(q) * .6), m], .42, .1, 0))
        seams.append(S.line([m, (13.4 * math.cos(q), 13.4 * math.sin(q))], .42, .1, 0))
    return T([('body', '#ffffff', b), ('patches', INK, pent, {'over': .5, 'soft': 1, 'keep': 1500}), ('seams', INK, seams, {'fine': .6, 'voxel': .13, 'keep': 1300})])


@thing
def basketball():
    b = [ball(0, 0, 0, 1, 14, 14, 9.4, 64)]; S = Skin(b)
    l = [S.line([(-13.6, 0), (0, 0), (13.6, 0)], .6, .12), S.line([(0, -13.6), (0, 0), (0, 13.6)], .6, .12)] + [S.line([(s * 9.6, 9.6), (s * 5.6, 0), (s * 9.6, -9.6)], .6, .12) for s in (-1, 1)]
    return T([('body', '#f28a35', b), ('lines', '#3a2c2c', l, {'fine': .6, 'voxel': .14, 'keep': 1500})])


@thing
def bolt():
    o = [(3, 17), (-10, -1.5), (-3, -1.5), (-6.6, -17), (10.4, 3.6), (2.8, 3.6), (9.4, 17)]
    b = [puff(smooth(rounded(o, 1.8), 2), 8.8, .42, back=2), ball(0, 1, 0, 1, 7.4, 6.6, 7.8)]; return T([('body', '#ffd12e', b, {'soft': 5})], (0, 1), F(0, 2.4, 2.8, 1.25, low=2.3, blush='#ff9d5c'))


@thing
def paw():
    b = [puff(smooth([(0, 4), (7, 2), (11.5, -5), (9.6, -11.4), (3.6, -11.6), (0, -10.4), (-3.6, -11.6), (-9.6, -11.4), (-11.5, -5), (-7, 2)], 5), 8.4, .4, back=2)] + [ball(x, y, 0, 1, 4.5, 5.4, 6.4) for x, y in ((-11, 4.6), (-4.4, 10.6), (4.4, 10.6), (11, 4.6))]; S = Skin(b)
    pd = [flat(smooth([(0, 1), (5, -1.6), (7.6, -6.6), (5.4, -9), (0, -7.6), (-5.4, -9), (-7.6, -6.6), (-5, -1.6)], 5), 0, 20, 0)] + [flat(circle(2.4, 28, x, y, 3), 0, 20, 0) for x, y in ((-11, 4.8), (-4.4, 10.9), (4.4, 10.9), (11, 4.8))]
    return T([('body', '#ffcfa6', b), ('pads', '#ff8fa8', pd, {'over': .8, 'soft': 1, 'keep': 1200})], (0, -4))


@thing
def bee():
    b = [pillow(12.5, 10, 9.4, 0, -2, 2.3)]; S = Skin(b); wg = both(turn(ball(6, 9, 1, 1, 5, 7.6, 3.6), -28, about=(6, 9, 0)))
    st = [flat(smooth([(x - 1.7, -14), (x + 1.7, -14), (x + 1.9, 0), (x + 1.7, 12), (x - 1.7, 12), (x - 1.5, 0)], 4), 0, 20, 0) for x in (6.4, 11.3)]
    an = [rod([(-6, 6, 4, .9), (-8, 11, 4, .9), (-10.6, 12.6, 4, .9)], 10), ball(-11, 12.8, 3.6, 1.7), rod([(-2.4, 7, 4, .9), (-2.4, 12, 4, .9)], 10), ball(-2.4, 13, 3.6, 1.7)]
    return T([('body', '#ffce35', b), ('stripes', '#4a3a35', st, {'over': .6, 'soft': 1}), ('wings', '#d8f1ff', [move(o, 4, 0) for o in wg], {'keep': 700}), ('feelers', '#4a3a35', an, {'down': 1}), ('sting', '#4a3a35', [rod([(11, -2.4, 1, 2.6), (15.6, -2.8, 1, .7)], 12, 0)])], (0, -2), F(-4.6, -.6, 3.4, 1.55, low=2.8))


@thing
def turtle():
    sh = [ball(0, 1, 0, 1, 11, 10.4, 9)]; S = Skin(sh); h = [ball(0, -12.6, 0, 1, 6, 5.6, 6.6)] + [turn(ball(x, y, 0, 1, 3.4, 5, 4.4), a, about=(x, y, 0)) for x, y, a in ((10, 9, -50), (-10, 9, 50), (10.4, -6, 50), (-10.4, -6, -50))] + [ball(0, 12.6, 0, 1, 1.9, 3, 3)]
    hx = [S.stick(flat(rounded([(3.5 * math.cos(TAU * i / 6 + q), 3.5 * math.sin(TAU * i / 6 + q)) for i in range(6)], .7, 2), -1.6, .8, .3), x, y + 1, lean=.8) for x, y, q in [(0, 0, 0)] + [(7 * math.cos(math.radians(a)), 7 * math.sin(math.radians(a)), 0) for a in range(30, 390, 60)]]
    return T([('body', '#8fd67c', h + [pillow(10, 9.6, 7, 0, 1)]), ('shell', '#3f9f78', sh, {'keep': 1000}), ('plates', '#d9b45f', hx, {'soft': 1, 'keep': 1700})], (0, 1), F(0, -12, 3, 1.25, low=2.1, cheeks=.8))


@thing
def octopus():
    b = [ball(0, 5, 0, 1, 11.6, 10.6, 9.4)]; legs = []
    for x0, x1, y1, c in ((-8, -14, -8, -3), (-4.6, -7, -12.4, -2.6), (0, 0, -13.4, 0), (4.6, 7, -12.4, 2.6), (8, 14, -8, 3)): legs.append(tf(rod([(x0, 0, 0, 4.2), ((x0 + x1) / 2, -5, 0, 3.7), (x1, y1, 0, 3), (x1 + c, y1 + 1.6, 0, 2.2)], 16), lambda x, y, z: (x, y, z * 1.35)))
    S = Skin(b + legs)
    return T([('body', '#ff8a7a', b + legs, {'soft': 6}), ('spots', '#ff6a62', dots(S, [(-6, 12), (-3, 14), (5, 12.6)], 1.3, 1.1, 1, .3)), ('suckers', '#ffd0c4', dots(S, [(-11, -4.6), (-13.6, -7.6), (11, -4.6), (13.6, -7.6), (-6, -8.4), (6, -8.4), (0, -9.6), (0, -12.6), (-7.4, -12), (7.4, -12)], .85, sz=.4), {'fine': .6})], (0, 3.6), F(0, 5, 4.4, 1.8, low=3.2, blush='#ff5f6a'), [0, 13.4, .42, 0])


@thing
def whale():
    b = [ball(-2, -1, 0, 1, 13, 10, 9.6), tf(rod([(8, -1, 0, 6), (13, 3, 0, 3.6), (15, 8, 0, 2.6)], 18), lambda x, y, z: (x, y, z * 1.2)), turn(ball(12, 11, 0, 1, 4.6, 2.7, 3.6), 20, about=(12, 11, 0)), turn(ball(18.6, 9.6, 0, 1, 4.6, 2.7, 3.6), -30, about=(18.6, 9.6, 0))]; S = Skin(b)
    by = flat(smooth([(-17, -4), (-8, -5), (2, -5), (9, -7), (6, -14), (-10, -14)], 4), 0, 20, 0)
    sp = [rod([(-3, 8, h, 1.4), (-3, 12.6, h, 1.3), (-3 + s * 3.4, 15.4, h, 1.5), (-3 + s * 5.6, 13.4, h, 1.7)], 12) for s in (-1, 1) for h in (1, 3)]
    return T([('body', '#5aa9f0', b, {'soft': 6}), ('belly', '#e4f3ff', [by], {'over': .6, 'soft': 1}), ('spout', '#aee3ff', sp), ('fin', '#3f8ad6', [S.stick(turn(ball(0, 0, 0, 1, 2.2, 4, 1.6), 30), 6, -5.4)])], (-1, -.4), F(-5, 1.4, 4.4, 1.5, low=2.8, cheeks=.9))


@thing
def ladybug():
    b = [ball(0, -1.6, 0, 1, 12, 11.6, 9.4)]; S = Skin(b); hd = [ball(0, 9, 0, 1, 7.6, 6.4, 7.8)]; H = Skin(hd)
    an = both(rod([(2.4, 13, 3, .9), (4, 16.6, 3, .9), (6, 17.6, 3, 1.5)], 10))
    return T([('body', '#f0484b', b), ('head', '#3a3a4a', hd + an, {'down': 1}), ('line', '#3a3a4a', [S.line([(0, 6), (0, -4), (0, -12.6)], .6, .1)]), ('dots', '#3a3a4a', dots(S, [(-6, 1.6), (6, 1.6), (-5, -6.6), (5, -6.6), (-9.6, -3), (9.6, -3)], 1.9, sz=.3))], (0, -2), F(0, 9.4, 3, 1.4, low=2.4, ink='#ffffff', cheeks=0))


@thing
def butterfly():
    o = both(puff(smooth([(1, 3), (6, 12), (13, 14), (16.6, 9), (13, 2), (8, 0)], 5), 6.4, .35, back=1)) + both(puff(smooth([(1, 1), (8, 0), (12.6, -4), (11.6, -11), (6, -12.4), (1.4, -5)], 5), 6, .35, back=1)); S = Skin(o); bd = [tf(rod([(0, 8, 0, 3.8), (0, 0, 0, 4), (0, -9, 0, 2.8)], 20), lambda x, y, z: (x, y, z * 2.1))]
    w2 = [flat(smooth(q, 5), 0, 20, 0) for q in ([(5, 6), (9, 11), (13, 11), (13.6, 7.6), (10, 3.6)], [(5, -2), (9.6, -3), (10.4, -7.6), (7, -9.8), (4, -6)])]; w2 += [mirrored(q) for q in w2]
    an = both(rod([(1.2, 9, 3, .9), (3, 14, 3, .9), (5.4, 15.6, 3, 1.4)], 10))
    return T([('body', '#ff9a4d', o + [pillow(6.4, 6.4, 6.6, 0, 1)], {'keep': 2800}), ('patches', '#ffe08a', w2, {'over': .7, 'soft': 1, 'keep': 1100}), ('middle', '#5a4a6a', bd), ('feelers', '#5a4a6a', an, {'down': 1})], (0, 1), F(0, 7.4, 1.6, .85, low=1.6, ink='#ffffff', cheeks=0))


THING_NAMES = [('smiley', 'Smiley'), ('avocado', 'Avocado'), ('donut', 'Donut'), ('boba', 'Boba tea'), ('icecream', 'Ice cream'), ('watermelon', 'Watermelon'), ('pizza', 'Pizza'), ('burger', 'Burger'), ('egg', 'Fried egg'), ('sushi', 'Sushi'), ('cupcake', 'Cupcake'), ('mushroom', 'Mushroom'), ('cactus', 'Cactus'),
               ('daisy', 'Daisy'), ('sunflower', 'Sunflower'), ('rainbow', 'Rainbow'), ('sun', 'Sun'), ('moon', 'Moon'), ('rocket', 'Rocket'), ('planet', 'Planet'), ('gem', 'Gem'), ('gamepad', 'Game pad'), ('soccer', 'Soccer ball'), ('basketball', 'Basketball'), ('bolt', 'Lightning'), ('paw', 'Paw'),
               ('bee', 'Bee'), ('turtle', 'Turtle'), ('octopus', 'Octopus'), ('whale', 'Whale'), ('ladybug', 'Ladybug'), ('butterfly', 'Butterfly')]


# ---------------------------------------------------------------- eyes of the faceplate: 7.7 mm in radius, they press onto the button
ER, EH, EHOLE = 7.7, 8.6, 4.6
def dome(h=EH, p=2.6): return [pillow(ER, ER, h, p=p)]
def shines(S, k=1.0): return ('shine', WHITE, [S.stick(ball(0, 0, 0, 2.1 * k, 1, 1, .4), 2.4, 2.9), S.stick(ball(0, 0, 0, 1 * k, 1, 1, .4), -2.8, -2.6)])
def disc_(r, x=0, y=0, n=48): return flat(circle(r, n, x, y), 0, 20, 0)
SK = {'over': .55, 'soft': 1}
def up(S, n=3): return S
EYES = {
    'shiny': lambda: [('eye', '#2b2f3f', dome()), shines(Skin(dome()))],
    'pupils': lambda: [('eye', '#ffffff', dome()), ('pupil', '#2b2f3f', [disc_(4.7, 0, .2)], dict(SK)), ('shine', WHITE, [Skin(dome()).stick(ball(0, 0, 0, 1.5, 1, 1, .6), 1.6, 2, -.4)])],
    'iris': lambda: [('eye', '#ffffff', dome()), ('iris', '#4aa8f0', [disc_(5.4)], dict(SK)), ('pupil', '#2b2f3f', [disc_(3)], {'over': 1, 'soft': 1}), ('shine', WHITE, [Skin(dome()).stick(ball(0, 0, 0, 1.4, 1, 1, .6), 1.8, 2.2, -.8)])],
    'sleepy': lambda: [('eye', '#ffffff', dome()), ('pupil', '#2b2f3f', [disc_(3.8, 0, -1.8)], dict(SK)), ('lid', '#c9b8f5', [flat([(-9, .6), (9, .6), (9, 9), (-9, 9)], 0, 20, 0)], {'over': 1.1, 'soft': 2})],
    'star': lambda: [('eye', '#3b3f63', dome()), ('star', '#ffd84d', [flat(smooth(star_pts(5, 5.9, 3.2, 1.2), 2), 0, 20, 0)], {'over': .9, 'soft': 1})],
    'heart': lambda: [('eye', '#ffe3ea', dome()), ('heart', '#f0405a', [flat([(x, y - .4) for x, y in heart(5, 48)], 0, 20, 0)], {'over': .9, 'soft': 1})],
    'flower': lambda: [('eye', '#7fd069', [pillow(ER, ER, 6.4)]), ('petals', '#ffffff', petals(6, 1.4, 7.4, 4.8, 2.2, z=5.6, tip=.8)), ('middle', '#ffc93c', [ball(0, 0, 6.8, 2.5, 1, 1, .8)])],
    'button': lambda: [('eye', '#ef6b5a', [cut(cut(tf(lathe([(ER, 0), (ER, 6), (ER - .5, 6.9), (ER - 1.3, 7.1), (ER - 2, 6.6), (ER - 2.3, 6), (.1, 6)], 64), lambda x, y, z: (x, z, y)), tube(0, 1.9, .95, 4.9, 9, 24)), tube(0, -1.9, .95, 4.9, 9, 24))], {'soft': 1, 'fine': .8}), ('thread', '#fff3d6', [rod([(0, -1.9, 5.4, .75), (0, -.9, 6.3, .7), (0, .9, 6.3, .7), (0, 1.9, 5.4, .75)], 12)])],
    'gem': lambda: [('eye', '#53c7f0', [bevel(obj([(r * math.cos(TAU * (i + s) / 8), r * math.sin(TAU * (i + s) / 8), z) for r, z, s in ((ER, 0, 0), (ER, 4.6, 0), (4.4, 7.6, .5)) for i in range(8)], [list(range(8))[::-1]] + [[i, (i + 1) % 8, 8 + (i + 1) % 8, 8 + i] for i in range(8)] + [[8 + i, 8 + (i + 1) % 8, 16 + i] for i in range(8)] + [[16 + i, 8 + (i + 1) % 8, 16 + (i + 1) % 8] for i in range(8)] + [[16 + i for i in range(8)]]), .2, 2, 10)], {'soft': 0, 'fine': .7, 'voxel': .14})],
    'slit': lambda: [('eye', '#b6e34d', dome()), ('pupil', '#2b2f3f', [flat(smooth([(0, 6.4), (1.9, 2.6), (2.2, 0), (1.9, -2.6), (0, -6.4), (-1.9, -2.6), (-2.2, 0), (-1.9, 2.6)], 4), 0, 20, 0)], dict(SK)), ('shine', WHITE, [Skin(dome()).stick(ball(0, 0, 0, 1.2, 1, 1, .6), 2.2, 2.8, 0)])],
    'bolt': lambda: [('eye', '#94a3b8', [pillow(ER, ER, 5.2, p=6)]), ('hex', '#cbd5e1', [flat(rounded([(5.6 * math.cos(TAU * i / 6), 5.6 * math.sin(TAU * i / 6)) for i in range(6)], .5), 3, 8.2, .5)], {'soft': 1})],
    'swirl': lambda: [('eye', '#ffffff', dome()), ('swirl', '#7a57d4', [Skin(dome()).line([(r * math.cos(a), r * math.sin(a)) for a, r in [(t * .5, .3 + t * .5 * .52) for t in range(0, 25)]], .85, .05, 3)], {'soft': 1, 'keep': 1200})],
}
EYE_NAMES = [('shiny', 'Shiny'), ('pupils', 'Big pupils'), ('iris', 'Blue'), ('sleepy', 'Sleepy'), ('star', 'Stars'), ('heart', 'Hearts'), ('flower', 'Flowers'), ('slit', 'Cat eyes'), ('swirl', 'Dizzy'), ('button', 'Buttons'), ('gem', 'Gems'), ('bolt', 'Bolts')]


# ---------------------------------------------------------------- hats at faceplate size; 0, 0 sits on the head
def hat(parts): return parts
def Bow():
    o = both(puff(smooth([(1, 2.6), (8, 8.4), (14.6, 8), (15.4, 0), (14, -7), (8, -7), (1, -2.6)], 5), 13, .45, back=1)); S = Skin(o)
    return [('ribbon', '#ff5f8f', o, {'soft': 2}), ('folds', '#e03f74', [S.line([(s * 3, y * .4), (s * 9.6, y)], lambda t: .9 - .4 * t, .1, 0) for s in (-1, 1) for y in (2.6, -2)]), ('knot', '#ffa3c0', [tf(ball(0, 0, 5, 1, 4.4, 5.2, 9.4), lambda x, y, z: (x, y, z))])]
def Crown():
    o = [(-15, -5), (15, -5), (17, 12), (9, 5.4), (0, 16), (-9, 5.4), (-17, 12)]; b = [puff(smooth(rounded(o, 1.6), 2), 12, .22, back=1), flat(rounded([(-15.6, -6), (15.6, -6), (15.6, -1.4), (-15.6, -1.4)], 1.4), 0, 13.2, 1)] + [ball(x, y, 3, 2.5, 1, 1, 2.4) for x, y in ((-17, 13), (0, 17), (17, 13))]; S = Skin(b)
    return [('crown', '#ffc83d', b, {'soft': 2}), ('ruby', '#ef3e52', [S.stick(ball(0, 0, 0, 2.7, 1, 1.15, .6), 0, 3)]), ('jewels', '#59b7ff', dots(S, [(-9, .8), (9, .8)], 1.9, sz=.7))]
def Party():
    c = [tf(lathe([(12.6, -4), (12.8, -3), (.8, 25)], 48), lambda x, y, z: (x, y, z * 1.05))]; S = Skin(c)
    return [('cone', '#5fb0ff', c), ('stripes', '#fff06a', [S.line([(-11 + 9 * i, -3.6 + 0 * i), (-4 + 5.4 * i, 9), (1.2 * i, 19)], lambda t: 1.6 - t * .9, .1) for i in range(3)]), ('pompom', '#ff6f9f', [ball(0, 25, 3, 4.6, 1, 1, 1.4)] + [ball(4.4 * math.cos(a), 25 + 4.4 * math.sin(a), 3, 1.9, 1, 1, 1.8) for a in np.linspace(0, TAU, 9, endpoint=False)], {'soft': 2}), ('frill', '#ff6f9f', [rod([(x, -4 + .9 * math.sin(x * 1.6), 1, 2.1) for x in np.linspace(-13, 13, 40)], 12, 0)] + [tf(rod([(-13, -4, 0, 2.4), (13, -4, 0, 2.4)], 16, 0), lambda x, y, z: (x, y, z * 5.6))])]
def Santa():
    c = [tf(rod([(0, -2, 0, 13.4), (1, 5, 0, 11.6), (6, 14, 0, 8), (14, 16, 0, 5), (20, 10, 0, 3)], 26), lambda x, y, z: (x, max(y, -3), z * .9))]
    f = [tf(rod([(-15, -4, 0, 4), (0, -2.8, 0, 4.4), (15, -4, 0, 4)], 18), lambda x, y, z: (x, y, z * 3.1))]
    return [('hat', '#e23b45', c, {'soft': 5}), ('fur', '#ffffff', [ripple(o, .7, 1.7) for o in f] + [ball(20.6, 7, 1, 4.6, 1, 1, 1.5)], {'soft': 3})]
def Top():
    c = [puff(smooth(rounded([(-9.4, -2), (9.4, -2), (11, 19), (-11, 19)], 2), 2), 12, .25, back=1)]
    return [('hat', '#39405e', c + [tf(rod([(-16.4, -3.6, 0, 3), (0, -2.6, 0, 3.4), (16.4, -3.6, 0, 3)], 18), lambda x, y, z: (x, y, z * 4))], {'soft': 2}), ('band', '#ef4d5f', [flat([(-10.6, .6), (10.6, .6), (10.9, 5.6), (-10.9, 5.6)], 0, 12.9, .6)])]
def Wizard():
    c = [tf(rod([(0, -3, 0, 11.4), (0, 4, 0, 9.6), (3, 14, 0, 6.6), (2, 21, 0, 4), (8, 26, 0, 1.8)], 26), lambda x, y, z: (x, max(y, -4), z * 1.05))]; S = Skin(c)
    return [('hat', '#6a55d8', c + [tf(rod([(-19, -5, 0, 2.6), (0, -3.4, 0, 4), (19, -5, 0, 2.6)], 18), lambda x, y, z: (x, y, z * 3.3))], {'soft': 3}), ('stars', '#ffd84d', [S.stick(puff(smooth(star_pts(5, r, r * .55, .4), 2), 1, back=1), x, y, lean=.6) for x, y, r in ((-2.4, 6, 3.2), (4.4, 12.4, 2.4), (1.4, 18.6, 1.7))])]
def Daisy(): return [('petals', '#ffffff', petals(9, 2.4, 13, 7, 4.4, z=7, tip=.8), {'keep': 1800, 'down': 1}), ('middle', '#ffc93c', [ball(0, 0, 8.6, 4.8, 1, 1, .85)])]
def Sprout():
    l = both(tf(turn(ball(8.4, 13, 7, 1, 8.4, 4.4, 3.4), 24, about=(8.4, 13, 0)), lambda x, y, z: (x, y, z))); S = Skin(l)
    return [('stem', '#5fae4a', [tf(rod([(0, -4, h, 2.6), (.4, 5, h, 2.2), (0, 11, h, 2.2)], 14), lambda x, y, z: (x, y, z * 1.1)) for h in (6, 3.6, 1.4)]), ('leaves', '#86d65a', l, {'down': 1}), ('veins', '#5fae4a', both(S.line([(3.6, 11), (14, 15.4)], .6, .1, 0)))]
def Chef():
    c = [ball(x, y, 0, r, 1, 1, 1.35) for x, y, r in ((-9.6, 12, 7.4), (0, 16, 8.4), (9.6, 12, 7.4))] + [flat(rounded([(-11, -3), (11, -3), (11.4, 10), (-11.4, 10)], 1.4), 0, 12, 1.4)]
    return [('hat', '#ffffff', c, {'soft': 5}), ('band', '#d7e0ee', [flat(rounded([(-11.6, -4.4), (11.6, -4.4), (11.6, 1.6), (-11.6, 1.6)], 1), 0, 13, .8)])]
def Cowboy():
    c = [puff(smooth([(-10, -2), (-9, 8), (-6.4, 13.6), (0, 11), (6.4, 13.6), (9, 8), (10, -2)], 4), 12, .3, back=1), tf(rod([(-23, 3.4, 0, 2.2), (-14, -3.4, 0, 3.4), (0, -4, 0, 3.8), (14, -3.4, 0, 3.4), (23, 3.4, 0, 2.2)], 18), lambda x, y, z: (x, y, z * 3.5))]
    return [('hat', '#b5793f', c, {'soft': 3}), ('band', '#6d3f24', [flat(smooth([(-10.2, -1), (0, -.4), (10.2, -1), (9.8, 3.4), (0, 4), (-9.8, 3.4)], 4), 0, 13, .6)]), ('star', '#ffd84d', [move(puff(smooth(star_pts(5, 3, 1.7, .4), 2), 2, back=1), 0, 1.8, 12.8)])]
HATS = {'bow': Bow, 'crown': Crown, 'party': Party, 'santa': Santa, 'top': Top, 'wizard': Wizard, 'daisy': Daisy, 'sprout': Sprout, 'chef': Chef, 'cowboy': Cowboy}
HAT_NAMES = [('bow', 'Bow'), ('crown', 'Crown'), ('party', 'Party hat'), ('daisy', 'Daisy'), ('sprout', 'Sprout'), ('santa', 'Santa hat'), ('top', 'Top hat'), ('wizard', 'Wizard hat'), ('chef', 'Chef hat'), ('cowboy', 'Cowboy hat')]


# ---------------------------------------------------------------- backings: a badge the charm stands on
R = 18
BACKS = {
    'circle': lambda: circle(R, 96), 'square': lambda: rounded([(-R + 1, -R + 1), (R - 1, -R + 1), (R - 1, R - 1), (-R + 1, R - 1)], 8, 10), 'heart': lambda: heart(R * 1.16, 110), 'star': lambda: rounded(star(5, R * 1.42, R * .94), 6, 6),
    'flower': lambda: [((R + 1.5 * abs(math.cos(4 * t)) ** .7 * 1.6 - 1) * math.cos(t), (R + 1.5 * abs(math.cos(4 * t)) ** .7 * 1.6 - 1) * math.sin(t)) for t in np.linspace(0, TAU, 240, endpoint=False)],
    'cloud': lambda: smooth([(-R, -8), (-R - 3, 0), (-R + 3, 7), (-9, 14), (0, 16), (9, 14), (R - 3, 7), (R + 3, 0), (R, -8), (10, -13), (0, -14.5), (-10, -13)], 6),
    'burst': lambda: rounded(star(16, R * 1.12, R * .96), 1, 2), 'hexagon': lambda: rounded([(R * 1.1 * math.cos(TAU * i / 6), R * 1.1 * math.sin(TAU * i / 6)) for i in range(6)], 3, 5)}
BACK_NAMES = [('circle', 'Circle'), ('square', 'Square'), ('heart', 'Heart'), ('star', 'Star'), ('flower', 'Flower'), ('cloud', 'Cloud'), ('burst', 'Burst'), ('hexagon', 'Hexagon')]


def _rec(P, holes=(), **k): return dict(parts=[dict(k=n, c=c, m=packed_mesh(o, holes if i == 0 else ())) for i, (n, c, o) in enumerate(P)], **k)
def bake_eye(n):
    h = [(0, 0, EHOLE, 1.2)]; P = make(EYES[n](), .24, .2, 2, (), h, {'eye': 900}, clear=(0, 0, 4.4, 5.6), shell=.7); return _rec(P, h, top=round(Skin([P[0][2]]).at(0, 0)[0], 2))
def bake_hat(n): return _rec(make(HATS[n](), .4, .34, 3, budget={'hat': 1200}, shell=.8))
def bake_back(n):
    I, lo = picture([BACKS[n]()], .2); d = away(I, .2, 2); o = slab(d, lo, .2, 4.4, .6, 700); opened(o, 0, 0, RIM, 1.2)
    P = [('backing', '#ffffff', o), ('rim', '#ffffff', slab(np.abs(d + 1.5) - 1.3, lo, .2, 5.6, .6, 1300))]; return _rec(P, [(0, 0, RIM, 1.2)])


# ---------------------------------------------------------------- balloon letters (Fredoka, vendor/fonts, SIL OFL 1.1)
LETTERS = {**{c: c for c in 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'}, 'excl': '!', 'ask': '?', 'and': '&', 'plus': '+', 'heart': '\u2665', 'star': '\u2605'}
def outlines(ch, cap):
    from fontTools.ttLib import TTFont
    from fontTools.pens.recordingPen import DecomposingRecordingPen
    if ch == '\u2665': return [[(x, y + cap / 2) for x, y in heart(cap * .52, 80)]]
    if ch == '\u2605': return [[(x, y + cap / 2) for x, y in smooth(star_pts(5, cap * .56, cap * .32, 1.4), 3)]]
    f = TTFont(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../../vendor/fonts/fredoka-400-latin.woff2'))
    if 'fvar' in f:
        from fontTools.varLib.instancer import instantiateVariableFont
        ax = {a.axisTag: a for a in f['fvar'].axes}; f = instantiateVariableFont(f, {t: (600 if t == 'wght' and a.maxValue >= 600 else a.defaultValue) for t, a in ax.items()})
    gs = f.getGlyphSet(); name = f.getBestCmap()[ord(ch)]; pen = DecomposingRecordingPen(gs); gs[name].draw(pen); k = cap / f['OS/2'].sCapHeight; L, cur = [], []
    for op, a in pen.value:
        if op == 'moveTo': cur = [a[0]]
        elif op == 'lineTo': cur.append(a[0])
        elif op == 'qCurveTo':
            pts = list(a); p0 = cur[-1]
            for i in range(len(pts) - 1):
                c = pts[i]; e = pts[i + 1] if i == len(pts) - 2 else ((pts[i][0] + pts[i + 1][0]) / 2, (pts[i][1] + pts[i + 1][1]) / 2)
                for t in np.linspace(0, 1, 9)[1:]: cur.append(((1 - t) ** 2 * p0[0] + 2 * t * (1 - t) * c[0] + t * t * e[0], (1 - t) ** 2 * p0[1] + 2 * t * (1 - t) * c[1] + t * t * e[1]))
                p0 = e
        elif op == 'curveTo':
            p0 = cur[-1]; b, c, e = a
            for t in np.linspace(0, 1, 11)[1:]: cur.append(tuple((1 - t) ** 3 * p0[q] + 3 * t * (1 - t) ** 2 * b[q] + 3 * t * t * (1 - t) * c[q] + t ** 3 * e[q] for q in (0, 1)))
        if op in ('closePath', 'endPath'): L.append([(x * k, y * k) for x, y in cur])
    return L


def bake_letter(n):
    c = .2; L = outlines(LETTERS[n], 21.0); a = np.concatenate([np.array(q) for q in L]); mid = (a.min(0) + a.max(0)) / 2; I, lo = picture([[(x - mid[0], y - mid[1]) for x, y in q] for q in L], c)
    o = slab(away(I, c, 1.5) - .7, lo, c, 5.0, 2.3, 1100); P = [('letter', '#ff5f7e', o)]; return _rec(P, w=round(float(np.ptp([v.co.x for v in o.data.vertices])), 2), border=border(P, (0, 0), 1.9))


# ---------------------------------------------------------------- the shoe on show: seen from above, toe down, its middle hole at 0, 0, 0
def bake_shoe(_):
    fp = smooth([(0, -78), (30, -72), (50, -46), (54, -8), (48, 34), (42, 74), (42, 116), (30, 146), (0, 156), (-30, 146), (-42, 116), (-42, 74), (-48, 34), (-54, -8), (-50, -46), (-30, -72)], 6)
    sole = flat(fp, -66, -44, 5); up_ = pillow(52, 74, 54, 0, 0, 3.4, 2.3); tf(up_, lambda x, y, z: (x, y - 4 - z * .0, z - 54))
    lowz = flat([(-90, -120), (90, -120), (90, 200), (-90, 200)], -140, -50, 0); cut(up_, lowz)
    wall = flat([(x * .985, y * .99) for x, y in fp], -52, -22, 6)
    inner = pillow(47.5, 69.5, 49.5, 0, 0, 3.4, 2.3); tf(inner, lambda x, y, z: (x, y - 4, max(z - 54, -49)))
    body = melt([up_, wall, sole], 1.6, 3); cut(body, inner);
    well = flat(smooth([(0, 34), (24, 38), (36, 56), (35, 90), (35, 114), (25, 137), (0, 146), (-25, 137), (-35, 114), (-35, 90), (-36, 56), (-24, 38)], 6), -49, 80, 2); cut(body, well)
    modify(body, 'REMESH', mode='VOXEL', voxel_size=1.2); modify(body, 'SMOOTH', factor=.5, iterations=6)
    modify(body, 'DECIMATE', ratio=min(1, 10000 / max(1, sum(len(p.vertices) - 2 for p in body.data.polygons))))
    holes = [(x * 19 + (9.5 if r % 2 else 0), r * 16) for r in range(-3, 2) for x in range(-2, 3)]; holes = [(x, y) for x, y in holes if abs(x) < (39 if abs(y) < 20 else 30) and not (abs(y) > 40 and abs(x) > 20)]
    for x, y in holes: cut(body, tube(x, y, 5, -30, 12, 32))
    st = tf(rod([(50, 26, -26, 7), (52, 60, -14, 7), (48, 104, -8, 7), (30, 138, -6, 7), (0, 149, -6, 7), (-30, 138, -6, 7), (-48, 104, -8, 7), (-52, 60, -14, 7), (-50, 26, -26, 7)], 14, 8, .34, up=(0, 0, 1)), lambda x, y, z: (x, y, z))
    rv = [tf(lathe([(8.6, -5), (8.6, 3.4), (7, 5), (.2, 5.4)], 32), lambda a, b, c, s=s: (s * (53 + b), 27 + c, -26 + a)) for s in (-1, 1)]; [outward(o) for o in rv]
    P = [('shoe', '#ffffff', body), ('strap', '#ffffff', outward(st))] + [('rivet %d' % i, '#ffffff', o) for i, o in enumerate(rv)]; return _rec(P)


BAKE = dict(eye=bake_eye, hat=bake_hat, back=bake_back, letter=bake_letter, shoe=bake_shoe)
LISTS = dict(eye=EYES, hat=HATS, back=BACKS, letter=LETTERS, shoe=['shoe'])
