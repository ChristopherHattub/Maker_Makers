"""Plants and the campfire. Everything stands on y = 0; caps, crowns and arms start with a slope of 45 degrees so that they print without supports."""
from propkit import *


@prop
def mushroom():
    # the stem is 20 high; a cap starts at y = 0 where the stem ends and is set on top of it by the page
    st = lambda pr, soft=5: lathe(pr, 64, soft=soft)
    part('stem@straight', '#f7ead2', st([(0, 0), (7.4, 0), (7.4, 1), (5.6, 6), (5, 12), (5, 20), (0, 20)])); part('stem@chubby', '#f7ead2', st([(0, 0), (9.6, 0), (10.2, 1.2), (10.4, 3), (9.6, 8), (6.6, 14), (5, 20), (0, 20)])); part('stem@bent', '#f7ead2', tf(st([(0, 0), (7.4, 0), (7.4, 1), (5.6, 6), (5, 12), (5, 20), (0, 20)]), lambda x, y, z: (x + 2.6 * math.sin(y / 20 * math.pi), y, z)))
    under = lambda R, up: [(3, -1.2), (4.4, 0), (4.4 + (R - 4.4) * .5, up * .52), (R - .6, up)]
    C = dict(toadstool=under(17, 13.4) + [(17.6, 14.6), (17.4, 17), (15, 22.4), (10, 26.4), (5, 28), (0, 28.4)], bell=under(12.4, 9) + [(13, 10), (12.6, 13), (10.4, 21), (7.6, 28), (4, 33), (0, 35)], flat=under(20, 16) + [(20.8, 17), (20.4, 18.6), (17, 20.6), (10, 22), (0, 22.4)], round=under(14.4, 10.6) + [(16.4, 13.6), (17, 18), (15.4, 24), (11, 28.8), (5, 31), (0, 31.4)])
    for k, pr in C.items():
        o = lathe(pr[:4] + [tuple(q)[:2] for q in spline(pr[3:], 5)], 96); part('cap@' + k, '#d8343f', o, keep=2200); T = Over(o); R = max(p[0] for p in pr); sp = []
        for i, (x, z) in enumerate(spots(15, R * .86, 4 if k != 'bell' else 9)): r = (2.9, 2.0, 2.5, 1.5)[i % 4] * (R / 17); sp += [q for q in [T.on(ball(0, 0, 0, r, 1, .36, 1, 18), x, z, .15)] if q]
        part('spots@' + k, '#fff6ea', sp); hs = [q for q in [T.on(turn(tf(puff(heart(2.9 if i % 2 else 2.2, 28), .9, .4, back=.9), lambda x, y, z: (x, z, -y)), 0, 'Y'), x, z, .1) for i, (x, z) in enumerate(spots(12, R * .84, 6))] if q]; part('hearts@' + k, '#fff6ea', hs)
        # gills: thin ribs running up under the cap
        a, b, c = pr[1], pr[2], pr[3]; part('gills@' + k, '#e6cfa4', [turn(tf(box(-.3, 0, -.5, .3, 1, .5, 0), lambda x, y, z: (x, (a[1] + (c[1] - a[1]) * y) + z * .7, a[0] + (c[0] - a[0]) * y * .96 - z * .3 + .1)), 360 * i / 30, 'Y') for i in range(30)]); note('wall@' + k, [[p[0], p[1]] for p in pr[3:]])
    part('skirt', '#fff6ea', lathe([(3, 0), (4.6, 0), (7.4, 3.4), (7.8, 4.2), (7.2, 4.8), (4.6, 6.4), (3, 6.8)], 72, wave=lambda a, y, r: r * (1 + (.05 * math.sin(12 * a) if r > 6 else 0))))
    door = [(-3, 0), (3, 0), (3, 5), (2.3, 7.2), (0, 8.4), (-2.3, 7.2), (-3, 5)]; part('door', '#8a5a3a', prism(door, -1.2, 1, .25), ball(1.6, 3.6, 1.2, .5, seg=10)); part('doorframe', '#5a3826', minus(prism([(-4, 0), (4, 0), (4, 5.4), (3, 8.2), (0, 9.6), (-3, 8.2), (-4, 5.4)], -1.2, 1.3, .3), prism(shrunk([(x, y - .01) for x, y in door], .98), -3, 5, 0)), box(-4.6, 0, 0, 4.6, 1, 3, .3))
    part('window', '#ffe28a', prism(circle(2.7, 28), -1, 1, .2)); part('windowframe', '#5a3826', minus(prism(circle(3.5, 36), -1, 1.5, .3), prism(circle(2.6, 30), -3, 5, 0)), box(-.35, -2.8, .4, .35, 2.8, 1.5, .1), box(-2.8, -.35, .4, 2.8, .35, 1.5, .1))
    part('eyes', '#2f3340', both(ball(2.3, 1.4, 0, .95, 1, 1.25, .6, 16)), rod([(-1.3, -.6, .1, .32), (0, -1.3, .15, .34), (1.3, -.6, .1, .32)], 8, 5)); part('blush', '#ff9aa8', both(ball(3.9, -.4, -.1, .95, 1.1, .8, .5, 14)))
    g = [turn(tf(ball(0, 0, 0, 1, .9, 5.4, .45, 10), lambda x, y, z: (x * max(.1, 1 - y / 6.4), y + 3, z + 11 + .06 * (y + 4) ** 2 * .7)), a, 'Y') for a in (15, 28, 40, 95, 106, 118, 200, 212, 224, 300, 312)]; g = [grounded(scale(q, 1, .8, 1)) for q in g]
    part('ground', '#6fae48', lathe([(0, 0), (14.6, 0), (15, .5), (13.8, 1.6), (9, 2.4), (0, 2.6)], 64, wave=lambda a, y, r: r * (1 + .05 * math.sin(5 * a) + .03 * math.sin(8 * a + 1))), g)


@prop
def cactus():
    rib = lambda n, d: (lambda a, y, r: r * (1 - d * (1 - abs(math.cos(n * a / 2)) ** .7)))
    # y = 0 is the soil
    col = lathe([(0, -3), (6.6, -3), (7, 6), (7, 20), (6.6, 25), (4.6, 28.6), (0, 30)], 120, wave=rib(10, .13), soft=3)
    def arm(s, y, l, h): return tf(clay_([rod([(0, y, 0, 3.2), (s * l, y + l, 0, 3.7), (s * (l + .6), y + l + 4, 0, 3.8), (s * (l + .6), y + l + h, 0, 3.4), (s * (l + .6), y + l + h + 1.6, 0, 2)], 18, 5)], .4, 2, 700, None), lambda x, yy, z: (x, yy, z))
    part('body@tall', '#4f9d5a', col, arm(1, 7, 10.6, 8), arm(-1, 3.6, 10.2, 10), keep=3000); part('body@column', '#4f9d5a', copy(col), keep=1800)
    b = lathe([(0, -3), (8, -3), (12.4, 3), (13.4, 9), (11.6, 15), (7, 19), (2.4, 19.6), (0, 18.8)], 144, wave=rib(14, .16), soft=4); part('body@ball', '#4f9d5a', b, keep=2600)
    pad = lambda w, h, x, y, a: move(turn(tf(puff(smooth([(-1.8, 0), (1.8, 0), (w * .8, h * .4), (w, h * .68), (w * .6, h * .96), (0, h * 1.04), (-w * .6, h * .96), (-w, h * .68), (-w * .8, h * .4)], 6), 2.9, .4, back=2.9), lambda p, q, z: (p, q, z)), a, 'Z'), x, y, 0)
    P = [pad(8.6, 20, 0, -2, 0), pad(6.4, 14, -5, 13, 34), pad(6, 13.4, 5.4, 12.6, -34), pad(4.8, 10.4, .4, 17, 2)]; part('body@pads', '#4f9d5a', P, keep=2400)
    # spines: short soft cones that lean up
    def spine(p, n): d = (Vector(n) + Vector((0, .9, 0))).normalized(); return rod([(*(Vector(p) - d * .5), .5), (*(Vector(p) + d * 1.5), .16)], 5, 0)
    def thorns(o, rows, R): 
        T = BVHTree.FromPolygons([v.co[:] for v in o.data.vertices], [p.vertices[:] for p in o.data.polygons]); out = []
        for a, y in rows:
            d = Vector((math.sin(a), 0, math.cos(a))); h = T.ray_cast(Vector((0, y, 0)) + d * 60, -d)
            if h[0]: out.append(spine(h[0], h[1]))
        return out
    ts = [(TAU * (i + .0) / 10, y + (i % 2) * 2.4) for i in range(10) for y in (3, 8, 13, 18, 23)]; part('spines@column', '#f4ead4', thorns(col, ts, 7)); part('spines@tall', '#f4ead4', thorns(col, [t for t in ts if abs(math.sin(t[0])) < .9 or t[1] > 19], 7), [spine((s * (l + .4 + 3.5 * math.sin(a)), y, 3.6 * math.cos(a)), (math.sin(a), 0, math.cos(a))) for s, l, y0 in ((1, 10.6, 21), (-1, 10.2, 17)) for y in (y0, y0 + 4) for a in (-.7, .7, math.pi)])
    part('spines@ball', '#f4ead4', thorns(b, [(TAU * i / 14, y + (i % 2) * 2) for i in range(14) for y in (3, 7.4, 11.8)], 13)); T = Over(*P, axis='z'); part('spines@pads', '#f4ead4', [q for q in [T.on(turn(rod([(0, -.3, 0, .5), (0, 1.5, 0, .16)], 5, 0), 60, 'X'), x, y, .1, .3) for x, y in spots(60, 17, 2) if T.at(x, y + 13)[0] for y in [y + 13]] if q])
    # flower: opens upwards, y = 0 is where it sits
    fl = [turn(tf(ball(0, 0, 0, 2.5, .72, 1.25, .34, 14), lambda x, y, z: (x, y + 2.4, z + 1.2 + .8 * (y + 2.4) ** 1 * .62)), 360 * i / 7, 'Y') for i in range(7)]; part('flower', '#ff7aa8', fl, lathe([(0, -1.4), (2, -1.2), (2.2, .6), (0, 1.4)], 20)); part('flowermid', '#ffd84d', ball(0, 1.8, 0, 1.7, 1, 1, 1, 16))
    note('tops', dict(tall=[[0, 29.6, 0, 1.15], [11.2, 26.6, 0, .8], [-10.8, 24.8, 0, .8]], column=[[0, 29.6, 0, 1.2]], ball=[[0, 18.8, 0, 1.4]], pads=[[.2, 27.2, 0, .8], [-12.8, 24.6, 0, .75], [13, 23.6, 0, .75]]))
    # pots, soil at y = 15
    Pt = dict(clay=[(0, 0), (9.6, 0), (10.4, .6), (12.3, 8.6), (14.6, 11.6), (14.8, 12.4), (14.8, 16), (14.2, 16.8), (12.6, 16.8), (12.4, 14), (0, 14)], round=[(0, 0), (8, 0), (9.4, .5), (14.4, 6.4), (15, 10), (13.6, 14.6), (12.9, 16.6), (12, 16.8), (11.4, 16), (11.6, 14), (0, 14)], square=None)
    for k, pr in Pt.items():
        if pr: part('pot@' + k, '#c96a3f', lathe(pr, 96, soft=4 if k == 'round' else 0))
    bx = tf(box(-1, 0, -1, 1, 17, 1, 0), lambda x, y, z: (x * (10.4 + .22 * y), y, z * (10.4 + .22 * y))); part('pot@square', '#c96a3f', minus(bevel(bx, 1.2, 3), box(-11.6, 14, -11.6, 11.6, 30, 11.6, 0)))
    part('soil', '#6b4a35', lathe([(0, 9), (11.4, 9), (12.5, 14.6), (6, 15.6), (0, 15.8)], 48)); part('soil@square', '#6b4a35', box(-12, 13, -12, 12, 15.2, 12, .4)); part('pebbles', '#d9d2c4', [ball(x, 15.3, z, 1.5 + .4 * (i % 3), 1, .8, 1, 12) for i, (x, z) in enumerate(spots(16, 10, 5))])
    zig = [(14.75 * math.sin(a), 14 + 1.1 * (1 if i % 2 else -1), 14.75 * math.cos(a), .55) for i, a in enumerate([TAU * j / 24 for j in range(25)])]; part('zigzag@clay', '#fff1cf', rod(zig, 8, 0)); zig = [(15.0 * math.sin(a), 9 + 1.6 * (1 if i % 2 else -1), 15.0 * math.cos(a), .7) for i, a in enumerate([TAU * j / 24 for j in range(25)])]; part('zigzag@round', '#fff1cf', rod([(x * .985, y, z * .985, r) for x, y, z, r in zig], 8, 0))
    part('zigzag@square', '#fff1cf', spun(rod([(-10 + i * 2.5, 8.6 + 1.4 * (1 if i % 2 else -1), 12.15 + .3 * (1 if i % 2 else -1), .65) for i in range(9)], 8, 0), 4)); part('eyes', '#2f3340', both(ball(2.6, 1, 0, 1.05, 1, 1.25, .6, 16)), rod([(-1.3, -.9, .1, .34), (0, -1.6, .15, .36), (1.3, -.9, .1, .34)], 8, 5)); part('blush', '#ff9aa8', both(ball(4.4, -.7, -.2, 1.05, 1.1, .8, .5, 14)))


@prop
def tree():
    # trunk 16 high and 8 wide at the foot; crowns start at y = 0 and are set on the trunk by the page
    root = [rod([(0, 5, 0, 2.6), (4.6 * math.sin(a), 1.8, 4.6 * math.cos(a), 1.9), (8.4 * math.sin(a), .2, 8.4 * math.cos(a), 1.2)], 12, 4) for a in (.4, 1.7, 3, 4.2, 5.4)]
    part('trunk', '#8a5a3a', clay_([lathe([(5, -1), (4.4, 3), (3.8, 8), (3.7, 17)], 48, wave=lambda a, y, r: r * (1 + .06 * math.sin(7 * a + y * .2)))] + root, .34, 2, 1500)); part('birch', '#f4efe6', lathe([(0, 0), (4.8, 0), (4, 3), (3.5, 8), (3.5, 17), (0, 17)], 48)); part('bark', '#4a4f5e', [turn(move(ball(0, 0, 0, 1, 1.6 + .4 * (i % 2), .42, .35, 12), 0, y, 3.62), a, 'Y') for i, (a, y) in enumerate(((10, 5), (70, 8), (-40, 9.6), (130, 5.6), (190, 9), (250, 6), (300, 13), (20, 13), (160, 13)))]); part('trunk@straight', '#8a5a3a', lathe([(0, 0), (4.4, 0), (3.8, 2), (3.4, 17), (0, 17)], 40))
    core = lathe([(3.4, -1.6), (4, 0), (11, 8), (14, 13), (13.6, 19), (9, 26), (0, 29)], 64); rnd = random.Random(4); bl = [core]
    for a, y, r, R in [(TAU * i / 6 + .2, 13.4, 5.6, 9.6) for i in range(6)] + [(TAU * i / 5, 21, 5.4, 7.4) for i in range(5)] + [(0, 26.4, 5.6, 1)]: bl.append(ball(R * math.sin(a), y, R * math.cos(a), r, seg=22))
    keepcone = lathe([(0, -1.5), (3.8, -1.5), (4.4, 0), (17.6, 15.6), (24, 40), (0, 40)], 64); o = clay_(bl, .5, 3, 9000, None); bool_(o, keepcone, 'INTERSECT', 'EXACT'); part('crown@leafy', '#5fa33f', thinned(o, 3200)); T1 = MADE['crown@leafy']
    tiers = []
    for y, R, h in ((0, 14.6, 15), (9.4, 12, 13), (18, 9.2, 12.4)): tiers.append(lathe([(2.6, y + R * .62 - (R - 2.6) * 1.12), (R - .7, y + R * .62), (R, y + R * .62 + .8), (R - 1.6, y + R * .62 + 2.6), (1, y + R * .62 + h), (0, y + R * .62 + h)], 96, wave=lambda a, yy, r: r * (1 + (.055 * abs(math.sin(5 * a + yy * .0)) if r > 4 else 0))))
    part('crown@pine', '#2f7d4f', tiers, keep=2600); T2 = MADE['crown@pine']; part('snow@pine', '#ffffff', [lathe([(R * .5, y + R * .62 + h * .30), (R * .80, y + R * .62 + 2.5 + h * .1), (R * .84, y + R * .62 + 3.4 + h * .1), (1.2, y + R * .62 + h + .5), (0, y + R * .62 + h + .5)], 72, wave=lambda a, yy, r: r * (1 + (.06 * math.sin(7 * a) if r > 3 else 0))) for y, R, h in ((0, 14.6, 15), (9.4, 12, 13), (18, 9.2, 12.4))], keep=1500)
    B = []
    for y, r in ((8, 9.4), (23, 7), (34, 4.8)): B.append(lathe([(1.6, y - r * 1.16), (r * .7, y - r * .7), (r * .94, y - r * .3), (r, y + r * .1), (r * .84, y + r * .56), (r * .46, y + r * .9), (0, y + r)], 64, soft=4))
    part('crown@balls', '#5fa33f', B, rod([(0, 8, 0, 1.8), (0, 34, 0, 1.8)], 16, 0), keep=2400); T3 = MADE['crown@balls']
    cy = lathe([(2.4, -2), (3, -.4), (7.4, 6), (8.4, 12), (7.6, 22), (5, 32), (0, 40)], 72, soft=5, wave=lambda a, y, r: r * (1 + .05 * math.sin(9 * a + y * .3))); part('crown@tall', '#5fa33f', cy, keep=1900); T4 = MADE['crown@tall']
    for k, o in (('leafy', T1), ('pine', T2), ('balls', T3), ('tall', T4)):
        T = BVHTree.FromPolygons([v.co[:] for v in o.data.vertices], [p.vertices[:] for p in o.data.polygons]); ap, bs, st = [], [], []; hi = max(v.co.y for v in o.data.vertices)
        rnd = random.Random(7); n = 16
        for i in range(n):
            a = i * 2.39996 + .3; y = hi * (.30 + .56 * i / n); d = Vector((math.sin(a), 0, math.cos(a))); h = T.ray_cast(Vector((0, y, 0)) + d * 60, -d)
            if not h[0]: continue
            p = h[0] + d * .35; ap.append(ball(*p, 1.75, 1, 1, 1, 14)); f = [move(turn(ball(0, 0, 0, 1.15, 1, 1, .5, 10), 0, 'Y'), 1.35 * math.sin(TAU * j / 5), 1.35 * math.cos(TAU * j / 5), 0) for j in range(5)] + []; q = [turn(x, math.degrees(a), 'Y') for x in f]; [move(x, *(p + d * .1)) for x in q]; bs += q; st.append(move(ball(0, 0, 0, .8, seg=8), *(p + d * .6)))
        part('fruit@' + k, '#d8343f', ap, keep=1200); part('blossom@' + k, '#ffc3da', bs, keep=1800); part('blossommid@' + k, '#ffd84d', st, keep=500)
    part('grass', '#7dbb50', lathe([(0, 0), (13, 0), (13.4, .5), (12, 1.8), (7, 2.8), (0, 3)], 64, wave=lambda a, y, r: r * (1 + .06 * math.sin(5 * a) + .03 * math.sin(9 * a)))); part('island', '#8a6a4a', lathe([(0, 0), (6, 0), (9, 4), (14, 10), (14.8, 12)], 48, wave=lambda a, y, r: r * (1 + .06 * math.sin(6 * a + y * .5) + .04 * math.sin(11 * a))))
    part('star', '#ffcf3f', move(prism(round_(star(5, 4.8, 2.3), .5), -1.3, 1.3, .5), 0, 3)); note('high', dict(leafy=max(v.co.y for v in T1.data.vertices), pine=36, balls=38.8, tall=40))


@prop
def campfire():
    def wood(a, b, r=2.3):
        d = (Vector(b) - Vector(a)).normalized(); return rod([(*a, r), (*b, r)], 14, 0), [rod([(*(Vector(p) - e * .3), r * .78), (*(Vector(p) + e * .16), r * .78)], 14, 0) for p, e in ((a, -d), (b, d))]
    L, E = [], []
    for i in range(6):
        a = TAU * i / 6 + .26; o, e = wood((12.4 * math.sin(a), 2, 12.4 * math.cos(a)), (2.2 * math.sin(a), 15, 2.2 * math.cos(a)), 2.2); L.append(o); E += e
    part('logs@tepee', '#8a5a3a', [grounded(q) for q in L]); part('ends@tepee', '#e6b98a', [grounded(q) for q in E]); L, E = [], []
    for k in range(3):
        for s in (-1, 1): y = 2 + k * 3.7; p = [(-13 + k, y, s * (7.6 - k * .6)), (13 - k, y, s * (7.6 - k * .6))]; p = p if k % 2 == 0 else [(z, yy, x) for x, yy, z in p]; o, e = wood(*p, 2.3); L.append(o); E += e
    part('logs@stack', '#8a5a3a', [grounded(q) for q in L]); part('ends@stack', '#e6b98a', [grounded(q) for q in E]); L, E = [], []
    for i in range(5): a = TAU * i / 5 + .5; o, e = wood((13.4 * math.sin(a), 2, 13.4 * math.cos(a)), (3 * math.sin(a), 2.6, 3 * math.cos(a)), 2.5); L.append(o); E += e[:1]
    part('logs@star', '#8a5a3a', [grounded(q) for q in L]); part('ends@star', '#e6b98a', [grounded(q) for q in E]); rnd = random.Random(2)
    part('ash', '#5b5560', lathe([(0, 0), (14.6, 0), (15, .4), (13.6, 1.4), (6, 2.4), (0, 2.6)], 56, wave=lambda a, y, r: r * (1 + .05 * math.sin(7 * a)))); S = [[], []]
    for i in range(13): a = TAU * i / 13; r = 3.1 + rnd.random() * .8; q = grounded(ripple(ball(17 * math.sin(a), 1.7, 17 * math.cos(a), r, 1.1, .8, 1, 16), .25, .5)); S[i % 2].append(q)
    part('stones', '#aeb4c0', S[0]); part('stones2', '#8d94a3', S[1]); part('floor', '#6fae48', lathe([(0, 0), (22, 0), (22.4, .4), (21.6, 1), (0, 1.2)], 64, wave=lambda a, y, r: r * (1 + .03 * math.sin(6 * a))))
    def tongue(x, z, r, h, lean=0, y=1.2): return tf(lathe([(r * .5, 0), (r * .86, h * .1), (r, h * .24), (r * .86, h * .42), (r * .5, h * .66), (r * .2, h * .86), (.2, h)], 26, soft=4), lambda a, b, c: (x + a + lean * (b / h) ** 2 * math.sin(math.atan2(x, z)) + 1.1 * math.sin(b / h * 5 + x) * b / h, y + b, z + c + lean * (b / h) ** 2 * math.cos(math.atan2(x, z))))
    ring = lambda n, R, a0: [(R * math.sin(TAU * i / n + a0), R * math.cos(TAU * i / n + a0)) for i in range(n)]
    part('fire@big', '#ff8a2e', clay_([tongue(0, 0, 6.6, 30)] + [tongue(x, z, 4.4, (18, 22, 16)[i % 3], lean=1.6) for i, (x, z) in enumerate(ring(5, 5, .2))], .42, 2, 2400, 1.4)); part('fire@small', '#ff8a2e', clay_([tongue(0, 0, 5.6, 20)] + [tongue(x, z, 3.8, (12, 15)[i % 2], lean=1.2) for i, (x, z) in enumerate(ring(5, 4.6, .2))], .42, 2, 2000, 1.4))
    part('glow@big', '#ffd84d', [tongue(x, z, 2.7, (11, 14)[i % 2], lean=1.6) for i, (x, z) in enumerate(ring(5, 7.6, .83))]); part('glow@small', '#ffd84d', [tongue(x, z, 2.4, (8, 10)[i % 2], lean=1.4) for i, (x, z) in enumerate(ring(5, 6.8, .83))]); part('embers', '#ff6b2e', [ball(x, 2.4, z, 1.3 + .4 * (i % 3), 1, .8, 1, 10) for i, (x, z) in enumerate(spots(16, 8.6, 3))])
    st = [(18.6, 0, 8, 1.1), (15.6, 12, 6, 1.1), (12.4, 25, 4, 1)]; part('stick', '#a8703f', grounded(rod([(19.4, -2, 8.2, 1.15)] + st[1:], 10, 0)), cone(3.2, 2, 0, 3.4, 20, 18.8, 8)); part('marshmallow', '#fff6ea', move(turn(lathe([(0, -4.8), (1, -4.8), (3.3, -2.2), (3.3, 2.2), (2.8, 2.8), (0, 3)], 28), 12, 'Z'), 12.2, 26.6, 3.8)); part('toasted', '#c98a4a', move(turn(lathe([(0, 1.6), (3.36, 1.7), (3.38, 2.3), (2.9, 3), (0, 3.2)], 28), 12, 'Z'), 12.2, 26.6, 3.8))
