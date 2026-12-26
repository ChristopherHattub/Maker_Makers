"""Adventure props. Sword, shield, wand and key are drawn standing and facing z; they print on their backs, so z = 0 is flat."""
from propkit import *
flatback = lambda *o: [minus(q, plainbox(-200, -200, -60, 200, 200, 0)) for q in flatlist(o)]


def blade(half, tip, w, th=2.6, ridge=True, waves=None):
    """Outline from (0, 0) up: half(t) is half the width, tip the length. Flat behind, two slopes in front."""
    n = 60; v = []; f = []
    for i in range(n + 1):
        t = i / n; y = tip * t; q = max(half(t), .05); mid = waves(t) if waves else 0; e = min(1, q / 1.6)
        v += [(mid - q, y, 0), (mid - q, y, .7 * e), (mid - q * .32, y, th * e), (mid + q * .32, y, th * e), (mid + q, y, .7 * e), (mid + q, y, 0)]
        if ridge: 
            for k in (2, 3): v[-6 + k] = (mid + (-1 if k == 2 else 1) * min(.6, q * .4), y, th * e)
    for i in range(n):
        for j in range(6): f.append([i * 6 + j, i * 6 + (j + 1) % 6, (i + 1) * 6 + (j + 1) % 6, (i + 1) * 6 + j])
    f += [list(range(6))[::-1], [n * 6 + j for j in range(6)]]
    return outward(obj(v, f))


@prop
def sword():
    st = lambda t: 4.2 * (1 - .12 * t) * min(1, (1 - t) / .16) ** .8
    part('blade@knight', '#c3cbd6', blade(st, 78, 4)); part('groove@knight', '#8d94a3', prism(rect(1.1, 50, 0, 27, .5), 1.4, 3.0, .15))
    part('blade@broad', '#c3cbd6', blade(lambda t: (6.4 + 1.4 * t ** 2) * min(1, (1 - t) / .34) ** .85, 70, 7, 2.8, False)); part('groove@broad', '#8d94a3', prism(round_([(-2.2, 2), (2.2, 2), (.3, 46), (-.3, 46)], .3), 1.4, 3.3, .2))
    part('blade@flame', '#c3cbd6', blade(lambda t: 4.4 * (1 - .15 * t) * min(1, (1 - t) / .14) ** .8, 78, 4, 2.6, True, lambda t: 1.9 * math.sin(t * 18) * min(1, (1 - t) * 4)))
    part('groove@flame', '#8d94a3', rod([(1.9 * math.sin(t * 18), 78 * t, 2.5, .55) for t in [i / 60 * .72 for i in range(61)]], 8, 0))
    curve = lambda t: 15 * t ** 2.1; part('blade@curved', '#c3cbd6', blade(lambda t: (3.6 + 2.6 * t ** 1.5) * min(1, (1 - t) / .3) ** .75, 72, 4.4, 2.6, True, curve))
    part('groove@curved', '#8d94a3', rod([(curve(t) - .4 - 1.4 * t, 72 * t, 2.35, .55) for t in [.04 + i / 30 * .6 for i in range(31)]], 8, 0))
    # guards: y = 0 is the foot of the blade
    part('guard@cross', '#f0b93a', flatback(rod([(-15, 0, 1.8, 2.2), (-6, -1.6, 2, 2), (6, -1.6, 2, 2), (15, 0, 1.8, 2.2)], 16, 6), ball(-15.6, .4, 1.6, 3), ball(15.6, .4, 1.6, 3)), box(-5, -4.6, 0, 5, 2, 4.8, .8))
    wing = puff(smooth([(3, -3), (8, -2.6), (13, 1), (17.6, 8), (13.4, 6), (13.8, 8.8), (10, 5.8), (9.6, 7.8), (6.2, 3.6), (3, 2)], 4), 3.6, .3, back=0); part('guard@wings', '#f0b93a', both(flatback(wing)[0]), box(-5, -4.6, 0, 5, 2, 5, .8))
    part('guard@round', '#f0b93a', [minus(ball(0, -1.6, 0, 9.6, 1, .62, .42, 40), plainbox(-40, -40, -40, 40, 40, 0))])
    part('guard@moon', '#f0b93a', prism(smooth([(-13, 9), (-13.6, 1), (-8, -4.6), (0, -6), (8, -4.6), (13.6, 1), (13, 9), (9.6, 2.4), (4, -.4), (0, -.8), (-4, -.4), (-9.6, 2.4)][::-1], 5), 0, 4, .9))
    gr = lambda f: rod([(0, -27, 1.6, 2.6), (0, -2, 1.6, 2.9)], 20, 0)
    part('grip', '#8a5a3a', flatback(gr(0))); wr = []
    for i in range(9): y = -5 - i * 2.35; wr.append(rod([(-3.1, y - .6, .3, .62), (-1.8, y - .2, 3.7, .62), (0, y + .2, 4.4, .62), (1.8, y + .6, 3.7, .62), (3.1, y + 1, .3, .62)], 8, 3))
    part('wrap', '#5a3826', flatback(wr))
    part('pommel@ball', '#f0b93a', flatback(ball(0, -29, 1.8, 4.4, seg=28), lathe([(3.2, -26.6), (3.6, -25.8), (3.2, -25)], 24, 1, 1, (0, 0, 1.6)))); part('pommel@ring', '#f0b93a', flatback(move(turn(ringof(4.2, 1.7, 0, 48, 14), 90, 'X'), 0, -31.4, 1.2)))
    part('pommel@crystal', '#7cc4f2', flatback(lathe([(1.2, -36.6), (4, -31), (3, -26.4), (1.4, -25.6)], 6, 1, .95, (0, 0, 1.6)))); part('pommel@paw', '#f0b93a', flatback(ball(0, -29.4, 1.6, 4.4, 1, .9, .9), *[ball(4.6 * math.sin(a), -29.4 - 4.6 * math.cos(a), 1.2, 1.7) for a in (-.95, -.32, .32, .95)]))
    part('gem', '#d8232f', gem(3, 2, 6, 0, -1.4, 4.4, math.pi / 6)); note('len', dict(knight=78, broad=70, flame=78, curved=72))


@prop
def shield():
    A = dict(round=circle(24, 90), heater=smooth([(-20, 22), (-10, 24.4), (0, 23.4), (10, 24.4), (20, 22), (20.6, 8), (17, -8), (9, -20), (0, -27.4), (-9, -20), (-17, -8), (-20.6, 8)][::-1], 5), kite=smooth([(-15, 22), (0, 27), (15, 22), (18, 12), (14, -8), (6.4, -25), (0, -33.6), (-6.4, -25), (-14, -8), (-18, 12)][::-1], 5), tower=round_([(-17, -28), (17, -28), (17, 28), (-17, 28)], 5, 8))
    for k, p in A.items():
        if sum(p[i - 1][0] * p[i][1] - p[i][0] * p[i - 1][1] for i in range(len(p))) < 0: p = p[::-1]
        dome = lambda x, y: 5.4 * (1 - ((x / 24) ** 2 + (y / 32) ** 2) * .82)
        base = puff(p, .02, .3, back=0)
        tf(base, lambda x, y, z: (x, y, 0 if z <= -.01 else 3 + dome(x, y)))
        part('board@' + k, '#3866d0', base, keep=1000)
        inner = shrunk(p, .965); skin = lambda poly, t=.7: tf(fine(poly), lambda x, y, z: (x, y, 3 + dome(x, y) + (t if z > 0 else -.8)))
        def cutout(*boxes):  # the inner outline, only where the boxes are
            o = skin(inner); u = prism(boxes[0], -20, 40, 0)
            for b in boxes[1:]: bool_(u, prism(b, -20, 40, 0), 'UNION')
            return bool_(o, u, 'INTERSECT')
        part('half@' + k, '#ffffff', cutout([(0, -60), (60, -60), (60, 60), (0, 60)]), keep=900); part('quarters@' + k, '#ffffff', [cutout([(.0, 1), (60, 1), (60, 60), (.0, 60)]), cutout([(-60, -60), (0, -60), (0, 1), (-60, 1)])], keep=1000)
        part('cross@' + k, '#ffffff', cutout(rect(8, 120), rect(120, 8, 0, 3)), keep=700); part('chevron@' + k, '#ffffff', cutout([(-60, -52), (0, 8), (60, -52), (60, -40), (0, 20), (-60, -40)]), keep=600)
        part('stripes@' + k, '#ffffff', [cutout(rect(5.4, 120, x, 0)) for x in (-12, 0, 12)], keep=700)
        part('rim@' + k, '#c3cbd6', rimwall(p, dome), keep=2300); P = p; m = len(P)
        L = []; per = [0]
        for i in range(m): per.append(per[-1] + math.hypot(P[(i + 1) % m][0] - P[i][0], P[(i + 1) % m][1] - P[i][1]))
        for j in range(16):
            s = per[-1] * j / 16; i = max(i for i in range(m) if per[i] <= s); a, b = P[i]; a, b = a * .93, b * .93; L.append(ball(a, b, 3 + dome(a, b) + 1.7, 1.15, 1, 1, .8, 12))
        part('rivets@' + k, '#f0b93a', L, keep=900)
    note('dome', [24, 32, 5.4, .82]); part('boss', '#f0b93a', minus(ball(0, 0, 0, 7, 1, 1, .72, 40), plainbox(-20, -20, -20, 20, 20, -1.6)), minus(ball(0, 0, 0, 8.4, 1, 1, .2, 40), plainbox(-20, -20, -20, 20, 20, -1.6)))


def fine(poly): return puff(poly, 1, .02, back=1)



def rimwall(p, dome, w=3.0, up=1.9):  # a rounded frame that stands on the bed and follows the outline
    m = len(p); c = [Vector(q) for q in p]; N = []
    for i in range(m): d = (c[(i + 1) % m] - c[i - 1]).normalized(); N.append(Vector((d.y, -d.x)))
    prof = [(1.0, 0), (1.6, .8), (1.6, 3.2), (1.1, 4.4), (0, 4.9), (-1.2, 4.5), (-1.9, 3.4), (-1.9, 0)]; v = []; f = []; k = len(prof)
    for i in range(m):
        for off, z in prof:
            q = c[i] + N[i] * off; v.append((q.x, q.y, z + (dome(q.x, q.y) if z > .9 else 0)))
    for i in range(m):
        for j in range(k): f.append([i * k + j, ((i + 1) % m) * k + j, ((i + 1) % m) * k + (j + 1) % k, i * k + (j + 1) % k])
    return outward(obj(v, f))


@prop
def chest():
    # 44 wide, 28 deep, body 18 high. The lid is drawn closed with its hinge at (y 18, z -14)
    W, D, H = 44, 28, 18; wood = []
    for i in range(4): y = i * H / 4; wood.append(box(-W / 2, y + .02, -D / 2, W / 2, y + H / 4 - .02, D / 2, .55))
    core = box(-W / 2 + .5, .2, -D / 2 + .5, W / 2 - .5, H - .2, D / 2 - .5, 0); part('body', '#9a6236', wood, core)
    def lid():
        out = []; n = 6
        for i in range(n):
            a0, a1 = math.pi * i / n + .012, math.pi * (i + 1) / n - .012; R = D / 2; k = .78
            pts = [(R * math.cos(a0 + (a1 - a0) * j / 5), R * k * math.sin(a0 + (a1 - a0) * j / 5)) for j in range(6)] + [(R * .5 * math.cos(a1), R * .5 * k * math.sin(a1)), (R * .5 * math.cos(a0), R * .5 * k * math.sin(a0))]
            o = prism(pts, -W / 2, W / 2, .45, 2); out.append(tf(o, lambda x, y, z: (z, y + H, x)))
        c = prism([(D / 2 * .97 * math.cos(math.pi * j / 24), D / 2 * .78 * .97 * math.sin(math.pi * j / 24)) for j in range(25)], -W / 2 + .4, W / 2 - .4, 0); out.append(tf(c, lambda x, y, z: (z, y + H, x))); return out
    part('lid', '#9a6236', lid(), keep=1800)
    strap = lambda x, w=3.4: tf(prism([((D / 2 + .9) * math.cos(math.pi * j / 24), (D / 2 * .78 + .9) * math.sin(math.pi * j / 24)) for j in range(25)], x - w / 2, x + w / 2, .4, 2), lambda x, y, z: (z, y + H, x))
    part('lidbands', '#f0b93a', [strap(x) for x in (-19.8, 0, 19.8)], keep=1500); part('bands', '#f0b93a', [box(x - 1.7, 0, -D / 2 - .9, x + 1.7, H, D / 2 + .9, .4) for x in (-19.8, 0, 19.8)], box(-W / 2 - .9, 0, -D / 2 - .9, W / 2 + .9, 2.8, D / 2 + .9, .5), loft(rect(W, D), rect(W + 1.8, D + 1.8), H - 3.8, H - 2.3), box(-W / 2 - .9, H - 2.35, -D / 2 - .9, W / 2 + .9, H, D / 2 + .9, .1))
    r = [ball(sx * 19.8, y, sz * (D / 2 + .9), .9, 1, 1, .8, 10) for sx in (-1, 0, 1) for y in (1.4, 9, 16.6) for sz in (1, -1) if not (sx == 0 and y > 5 and sz == 1)]; part('rivets', '#fff1cf', r)
    part('lock@plate', '#c3cbd6', minus(prism(round_([(-4.6, 20.4), (4.6, 20.4), (4.6, 11), (0, 7.4), (-4.6, 11)][::-1], 1.2), D / 2 + .2, D / 2 + 2.6, .5), prism(circle(1.2, 14, 0, 15.4), D / 2 + 1.4, 40, 0), prism([(-.6, 11.8), (.6, 11.8), (.45, 15), (-.45, 15)], D / 2 + 1.4, 40, 0)))
    part('lock@skull', '#f4ead4', move(scale(copy(badge_skull()), 1.0), 0, 14.2, D / 2 + 2)); part('lock@heart', '#d8233f', move(puff(heart(5, 40), 2.6, .4, back=1.6), 0, 14, D / 2 + 1.4))
    # treasure: heaped so that it fills the gap under a lid held open
    rnd = random.Random(8); T = lathe([(20, 16), (20, 18), (15, 21.6), (8, 24.6), (0, 26)], 60, 1, .62, soft=3); heap = Over(T); C = []
    for i, (x, z) in enumerate(spots(46, 19.5, 11, 3.1)): 
        q = heap.on(slab(circle(2.5, 16), -.7, .6, .25), x, z * .6, 0, 1, 0); 
        if q: tilt = rnd.uniform(-26, 26); m = Vector(sum((v.co for v in q.data.vertices), Vector()) / len(q.data.vertices)); turn(q, tilt, 'X', m); C.append(q)
    part('gold', '#ffcf3f', [T] + C, keep=2400)
    J = []
    for i, (x, z, c) in enumerate(((-11, 5.6, 0), (3, 7.6, 1), (11, 4.4, 2), (-4, 3.4, 1), (8, 8.4, 0), (-15, 1.6, 2), (15, 2, 1), (-7, 8.6, 2))): q = heap.on(turn(gem(2.3, 2.6, 6), -90, 'X'), x, z, .2, .8, 0); J.append((c, q))
    for c, n, h in ((0, 'ruby', '#d8232f'), (1, 'emerald', '#2fae6a'), (2, 'sapphire', '#4d7df0')): part(n, h, [q for k, q in J if k == c and q])
    pearls = [heap.on(ball(0, 0, 0, 1.2, seg=12), 13 * math.cos(a) - 2, 6.4 * math.sin(a) + 3.4, .2) for a in [TAU * i / 26 for i in range(26)]]; part('pearls', '#fff6ea', [q for q in pearls if q])
    part('handles', '#c3cbd6', both(move(turn(ringof(3.8, 1.15, 0, 36, 10), 90, 'Z'), W / 2 - .1, 9, 0)))


def badge_skull():
    sk = puff(smooth([(-3, -2.2), (-2.4, -5), (2.4, -5), (3, -2.2), (5, .2), (4.4, 4), (0, 5.8), (-4.4, 4), (-5, .2)], 5), 1.8, .35, back=2); return minus(sk, prism(circle(1.35, 16, -2, .3), .4, 5, 0), prism(circle(1.35, 16, 2, .3), .4, 5, 0), prism([(-.7, -2.2), (.7, -2.2), (0, -1)], .5, 5, 0))


@prop
def potion():
    # whole bottles: the page cuts them level at the height of the liquid
    B = dict(round=[(0, 0), (8.6, 0), (10, .7), (14.4, 6), (16.6, 13), (16, 20), (12.6, 26), (7, 30), (5.6, 32), (5.6, 37), (7.4, 39.4), (7.6, 40), (7.2, 41.4), (6, 42), (0, 42)],
             flask=[(0, 0), (16, 0), (17.6, .8), (18, 2.4), (16.6, 6.4), (6.4, 29.6), (5.6, 32), (5.6, 37), (7.4, 39.4), (7.6, 40), (7.2, 41.4), (6, 42), (0, 42)],
             tall=[(0, 0), (8.6, 0), (10, .7), (10.6, 2), (10.6, 22), (9.4, 27), (6.2, 30.4), (5.6, 32), (5.6, 37), (7.4, 39.4), (7.6, 40), (7.2, 41.4), (6, 42), (0, 42)])
    for k, pr in B.items():
        o = lathe(pr, 72, soft=4 if k == 'round' else 0); part('bottle@' + k, '#bfe3f2', o, keep=2600); note('wall@' + k, [p for p in pr if p[0] > 3 and p[1] < 32]); note('top@' + k, 42)
    neck = lathe([(4, 22), (4, 30), (5.6, 31), (5.6, 37), (7.4, 39.4), (7.6, 40), (7.2, 41.4), (6, 42), (0, 42)], 72)
    hb = clay_([tf(puff(heart(16.4, 72), 6.6, .5, back=6.6), lambda x, y, z: (x * 1.02, y * 1.0 + 13.6, z)), lathe([(3, -3), (8, -2), (7.6, 2), (6, 7)], 40), copy(neck)], .5, 4, 3000); part('bottle@heart', '#bfe3f2', hb)
    cube = [box(-12, -2.4, -12, 12, 24, 12, 3), lathe([(11, 20), (10.6, 24), (6, 29.4), (4, 31)], 48), copy(neck)]; part('bottle@square', '#bfe3f2', cube, clay=.42, soft=2, keep=3000); note('wall@heart', [[6.9, 0], [6.9, 30]]); note('wall@square', [[12, 0], [12, 30]])
    part('cork', '#c99559', lathe([(4.6, 40), (4.8, 46), (5.6, 48.6), (5.2, 49.8), (0, 50)], 40)); part('corkdots', '#8a5a3a', [move(ball(0, 0, 0, .6, seg=8), 4.95 * math.sin(a) * 1.02, y, 4.95 * math.cos(a) * 1.02) for a, y in ((.2, 45), (1.4, 46.4), (2.6, 44.6), (3.6, 46.6), (4.7, 45.2), (5.6, 47))])
    part('crystal', '#8a5be0', [lathe([(4.8, 41), (5.4, 44), (4, 51), (.6, 55)], 6), lathe([(5.4, 40), (6, 41), (5.6, 43.4), (4, 44)], 40)])
    part('ballstop', '#f0b93a', lathe([(4.8, 41), (4.8, 43), (3, 44)], 32), ball(0, 47.4, 0, 4.4, seg=28)); part('stopstar', '#f0b93a', lathe([(4.8, 41), (4.8, 43), (3, 44.4), (0, 45)], 32), move(prism(round_(star(5, 6.6, 3.1), .6), -1.5, 1.5, .6), 0, 49.4))
    part('collar', '#f0b93a', lathe([(4.6, 30.6), (5.8, 31.6), (6.9, 33), (6.6, 34), (4.6, 35)], 60))
    part('tag', '#f4e2bd', prism(round_([(-4, -4), (4, -4), (4, 4), (0, 7), (-4, 4)], .6), -1, .9, .25)); part('bubbles', '#ffffff', [ball(x, y, 0, r, 1, 1, .5, 14) for x, y, r in ((-4.6, -3, 1.5), (-1, 1.6, 1), (3.6, -1.6, 1.8), (1.6, 4.4, .9), (-3.6, 4, 1.2), (5, 3.4, .8))])


@prop
def wand():
    def stick(wave, r0=1.7, r1=2.6, L=58): return flatback(rod([(wave(t)[0], L * t, 1.5 + wave(t)[1], r0 + (r1 - r0) * (1 - t) + wave(t)[2]) for t in [i / 40 for i in range(41)]], 14, 0))
    part('stick@smooth', '#8a5a3a', stick(lambda t: (0, 0, 0))); part('stick@gnarled', '#8a5a3a', stick(lambda t: (1.6 * math.sin(t * 9) * (1 - .3 * t), 0, .5 * math.sin(t * 31) * (t < .97))), flatback(rod([(1, 30, 1.1, 1.3), (4, 35, .8, 1), (5, 39, .5, .7)], 10, 4), rod([(-1, 16, 1.2, 1.4), (-4, 20, .9, 1.1), (-4.6, 23, .6, .8)], 10, 4)))
    tw = [flatback(rod([(1.5 * math.sin(t * 22 + p), 58 * t, 2 + 1.3 * math.cos(t * 22 + p), 1.5 + .5 * (1 - t)) for t in [i / 72 for i in range(73)]], 10, 0)) for p in (0, math.pi)]; part('stick@twisted', '#8a5a3a', tw, flatback(rod([(0, 0, 1.4, 1.6), (0, 58, 1.4, 1.4)], 10, 0)), keep=2400)
    part('handle@turned', '#5a3826', flatback(lathe([(2.4, -22), (3.8, -20.6), (4, -19), (2.8, -17), (3.2, -10), (3.4, -4), (2.8, -1.4), (4, 0), (4, 1.4), (2.6, 2.6)], 32, 1, 1, (0, 0, 1.6), soft=3))); part('handle@wrapped', '#d8433f', flatback(rod([(0, -20, 1.6, 2.9), (0, 0, 1.6, 2.9)], 20, 0), [rod([(-3, y, 1.2, .7), (-1.8, y + .5, 3.8, .7), (0, y + 1, 4.6, .7), (1.8, y + 1.5, 3.8, .7), (3, y + 2, 1.2, .7)], 8, 3) for y in [-19.4 + i * 2.6 for i in range(8)]]))
    part('handle@gold', '#f0b93a', flatback(lathe([(1, -23), (3.6, -20.4), (3.6, -18.6), (2.2, -17), (2.6, -9), (2.6, -3), (4.4, -.6), (4.4, .8), (2.6, 2.4)], 32, 1, 1, (0, 0, 1.6)), ball(0, -23, 1.6, 3)))
    # tips, y = 0 at the end of the stick
    part('tip@star', '#ffcf3f', flatback(tf(puff(round_(star(5, 13, 6.4), 1.2), 4.4, .32, back=0), lambda x, y, z: (x, y + 8, z + .6 if z > .01 else 0)))); part('tip@heart', '#ff6f9c', flatback(tf(puff(heart(11, 60), 4.6, .4, back=0), lambda x, y, z: (x, y + 9, z + .6 if z > .01 else 0))))
    part('tip@moon', '#ffe28a', flatback(tf(puff([(10 * math.cos(math.radians(a)), 10 * math.sin(math.radians(a))) for a in range(50, 311, 10)] + [(3.6 + 8 * math.cos(math.radians(a)), 8 * math.sin(math.radians(a))) for a in range(290, 69, -10)], 4, .36, back=0), lambda x, y, z: (x + 5.5, y + 8.6, z + .6 if z > .01 else 0))))
    part('tip@crystal', '#8a5be0', flatback(lathe([(1.6, -2), (4.6, 4), (4, 12), (.6, 19)], 6, 1, .9, (0, 0, 1.6)))); part('claw', '#f0b93a', flatback([rod([(0, -3, 1.6, 1.8), (s * 4.4, 0, 1.3, 1.5), (s * 5.8, 4.4, 1.1, 1.3), (s * 4.4, 8, .9, 1)], 12, 5) for s in (-1, 1)], rod([(0, -3, 2.6, 1.8), (0, 1, 5, 1.4), (0, 5, 6, 1.1)], 12, 5), lathe([(2, -5), (3.4, -3.6), (3.4, -2), (2, -1)], 24, 1, 1, (0, 0, 1.6))))
    part('tip@orb', '#7cc4f2', flatback(ball(0, 5, 2.6, 6.2, seg=32)))
    bow = lambda: puff(smooth([(0, 0), (6, 4), (9.6, 2.6), (9, -2.6), (5, -3)], 5), 3, .5)
    part('ribbon', '#ff8fb0', flatback(both(bow())), flatback(ball(0, 0, 1, 2.3)), flatback([rod([(0, 0, .8, 1.2), (s * 3, -6, .8, 1.3), (s * 2, -12, .8, 1.3), (s * 5, -17, .8, .9)], 10, 5, .7) for s in (-1, 1)]))


@prop
def key():
    ring_ = lambda R, r, x=0, y=0, sy=1: move(tf(turn(ringof(R, r, 0, 60, 14), 90, 'X'), lambda a, b, c: (a, b * sy, c + 1.6)), x, y)
    part('bow@classic', '#f0b93a', flatback([ring_(5.4, 2, 5.6 * math.sin(a), 11 + 5.6 * math.cos(a)) for a in (0, TAU * .27, -TAU * .27)], ball(0, 11, 1.8, 3.6, 1, 1, .8)), keep=2200); part('bow@round', '#f0b93a', flatback(ring_(9.6, 2.5, 0, 10.4)), flatback([ball(10.6 * math.sin(a), 10.4 + 12.4 * math.cos(a), 1.4, 2) for a in (0, 1.3, -1.3)]))
    h = heart(11, 60); inh = [(x * .62, y * .6 + .4) for x, y in h]; part('bow@heart', '#f0b93a', minus(prism([(x, y + 11) for x, y in h], 0, 4, .9), prism([(x, y + 11) for x, y in inh], -2, 9, 0)))
    cr = round_([(-10, 1.6), (10, 1.6), (12, 17), (5, 10.6), (0, 20.6), (-5, 10.6), (-12, 17)], 1); part('bow@crown', '#f0b93a', minus(prism(cr, 0, 4, .8), prism(rect(11, 2.6, 0, 6, 1.2), -2, 9, 0)), flatback(ball(-12, 17.6, 1.6, 2.2), ball(12, 17.6, 1.6, 2.2), ball(0, 21.2, 1.6, 2.4)))
    sk = smooth([(-5.4, 1), (5.4, 1), (6, 5), (10, 9.6), (9, 17), (0, 21), (-9, 17), (-10, 9.6), (-6, 5)], 6); part('bow@skull', '#f0b93a', minus(prism(sk, 0, 4, 1), prism(circle(2.9, 24, -4.2, 11.4), -2, 9, 0), prism(circle(2.9, 24, 4.2, 11.4), -2, 9, 0), prism([(-1.5, 5.8), (1.5, 5.8), (0, 8.8)], -2, 9, 0), *[prism(rect(.9, 3, x, 1.6), 2.6, 9, 0) for x in (-2.4, 0, 2.4)]))
    part('shaft', '#f0b93a', flatback(rod([(0, -46, 1.7, 2.3), (0, 3, 1.7, 2.3)], 20, 0))); part('collars', '#f0b93a', flatback(lathe([(2.2, -5), (3.8, -3.8), (3.8, -2.4), (2.8, -1.4), (4.2, 0), (4.2, 1.6), (2.4, 2.8)], 32, 1, 1, (0, 0, 1.6)))); part('end', '#f0b93a', flatback(lathe([(1, -4), (3, -2), (3, -.4), (2, 1)], 28, 1, 1, (0, 0, 1.6))))
    # bits: y = 0 is the end of the shaft, they grow to the right
    def bit(*pl): return [prism(round_(p, .35, 2), 0, 3.2, .4, 2) for p in pl]
    part('bit@two', '#f0b93a', bit([(0, 3), (10, 3), (10, 7), (0, 7)], [(0, 9.6), (7.6, 9.6), (7.6, 13), (0, 13)])); part('bit@castle', '#f0b93a', bit([(0, 2), (11, 2), (11, 5), (8.4, 5), (8.4, 7), (11, 7), (11, 13), (7.6, 13), (7.6, 10.4), (5, 10.4), (5, 13), (0, 13)]))
    part('bit@old', '#f0b93a', minus(prism(round_([(0, 2), (11.4, 2), (11.4, 14), (0, 14)], .5, 2), 0, 3.2, .4, 2), prism(rect(1.5, 7, 7.4, 3.4), -2, 9, 0), prism(rect(4.6, 1.5, 9.6, 8.4), -2, 9, 0), prism(rect(1.5, 5, 5, 13.4), -2, 9, 0))); hb = minus(prism([(x + 7.4, y + 8) for x, y in heart(5.4, 40)], 0, 3.2, .4, 2), []); part('bit@heart', '#f0b93a', hb, bit([(0, 6.6), (5, 6.6), (5, 9.6), (0, 9.6)]))
    part('gem', '#d8232f', gem(2.9, 2, 6, 0, 0, 0, math.pi / 6)); part('tag', '#f4e2bd', prism(round_([(-4.6, -16), (4.6, -16), (4.6, -4), (0, 0), (-4.6, -4)], .8), 0, 1.6, .3))


@prop
def barrel():
    n = 16; pr = [(11.4, 0), (13, 6), (14.2, 13), (14.6, 18), (14.2, 23), (13, 30), (11.4, 36)]
    def gap(a, y, r): t = (a * n / TAU) % 1; return r * (1 - .035 * max(0, 1 - min(t, 1 - t) * 11))
    body = [(q[0], q[1]) for q in spline(pr, 5)]
    part('staves', '#a8703f', lathe(body[:1] + body + [(9.8, 36), (9.6, 34), (0, 34)], 160, wave=lambda a, y, r: gap(a, y, r) if r > 9.9 else r), keep=4200)
    part('open', '#a8703f', lathe(body[:1] + body + [(9.8, 36), (10.2, 30), (0, 29.6)], 160, wave=lambda a, y, r: gap(a, y, r) if r > 10.3 else r), keep=4200); note('wall', body)
    rad = lambda y: next((a[0] + (b[0] - a[0]) * (y - a[1]) / max(b[1] - a[1], 1e-6) for a, b in zip(body, body[1:]) if a[1] <= y <= b[1]), 11.4)
    for k, ys in dict(low=(3, 30.6), mid=(10.6, 23), rim=(.2, 33.6)).items(): part('hoop@' + k, '#8d94a3', [lathe_ring([(rad(y) - 1, y), (rad(y) - .1, y), (rad(y + 1.1) + .9, y + 1.2), (rad(y + 2.2) + .7, y + 2.1), (rad(y + 2.2) - 1, y + 2.2)]) for y in ys])
    part('lines', '#6d442b', [move(box(-.3, 33.6, -math.sqrt(92 - x * x), .3, 34.3, math.sqrt(92 - x * x), .1), x) for x in (-6, -2, 2, 6)])
    part('tap', '#f0b93a', [rod([(0, 4.6, 12, 1.7), (0, 9.4, 17, 1.7)], 14, 0), rod([(0, 4.4, 17.3, 1.5), (0, 9.4, 17.3, 1.9)], 14, 0), rod([(0, 9.4, 17.2, 1), (0, 14, 17.2, 1)], 10, 0), box(-3.4, 13.4, 16.2, 3.4, 15.4, 18.2, .7)])
    r = random.Random(3); ap = []
    for x, z, y in ((-5.4, 1.6, 34), (.4, 6, 34), (5.6, .4, 34), (-1, -5.2, 34), (4.6, -5.8, 33.6), (-5.6, -4.2, 33.6), (.2, .6, 38.2), (4.6, 5.4, 33.4), (-5, 6.4, 33.4)): ap.append(move(lathe([(0, .8), (2, 0), (4, 3), (4.1, 5), (2.6, 7), (.6, 6.6), (0, 6)], 28, soft=3), x, y - 4.4, z))
    part('apples', '#d8343f', ap, lathe([(9.7, 22), (9.9, 32), (0, 33)], 40), keep=2200); part('stems', '#6b4426', [rod([(x, y + 1.6, z, .5), (x + .4, y + 4.4, z, .5)], 6, 0) for x, z, y in ((-5.4, 1.6, 34), (.4, 6, 34), (5.6, .4, 34), (-1, -5.2, 34), (.2, .6, 38.2), (4.6, 5.4, 33.4))])
    part('water', '#58aef0', lathe([(9.7, 22), (10, 33.4), (0, 33.8)], 60)); part('fish', '#ff9a4d', [move(turn(puff(smooth([(-6, 0), (-3, 3), (2, 3.2), (5, 1), (8, 3.6), (7.4, 0), (8, -3.6), (5, -1), (2, -3.2), (-3, -3)][::-1], 4), 1.6, .5, back=1.6), a, 'Z'), x, y, z) for a, x, y, z in ((112, -4, 35.6, 1), (64, 4.4, 35.4, -2.4), (88, .6, 34.8, 4.6))])
    part('gunk', '#7fd34a', clay_([lathe([(9.7, 22), (10.4, 34), (9, 36.4), (4, 37.6), (0, 38)], 48, wave=lambda a, y, r: r * (1 + .03 * math.sin(5 * a))), *[ball(x, 37, z, s) for x, z, s in ((-3, 3, 2.6), (4, 1, 2), (0, -4, 2.2))], *[rod([(11 * math.sin(a), 36, 11 * math.cos(a), 1.9), (13.1 * math.sin(a), 33, 13.1 * math.cos(a), 1.9), ((rad(33 - l) + .5) * math.sin(a), 33 - l, (rad(33 - l) + .5) * math.cos(a), 1.7)], 12, 4) for a, l in ((.2, 9), (1.5, 5), (2.7, 11), (4, 6), (5.2, 8))]], .42, 2, 2200, None))


@prop
def crate():
    S = 15.0
    core = box(-S + .5, 0, -S + .5, S - .5, 29.4, S - .5, 0); slats = []
    for i in range(5):
        y = i * 6
        for a in range(4): slats.append(turn(box(-S + .4, y + .25 * (i > 0), S - 2, S - .4, y + 5.75, S - .1, .4), 90 * a, 'Y'))
    top = [box(-S + .4, 28.4, -S + i * 6 + .25, S - .4, 30, -S + i * 6 + 5.75, .35) for i in range(5)]
    part('box', '#b98549', core, slats, keep=1800); part('lid', '#b98549', top)
    hollow = minus(plainbox(-S + .5, 0, -S + .5, S - .5, 29.4, S - .5), plainbox(-S + 2.6, 18, -S + 2.6, S - 2.6, 50, S - 2.6)); part('openbox', '#b98549', hollow, [copy(q) for q in slats], keep=1800)
    def rail(): return tf(prism(round_([(S - 1.6, 25.2), (S + .9, 27.9), (S + .9, 30.8), (S - 1.6, 30.8)], .4), -S - .4, S + .4, 0), lambda a, y, x: (x, y, a))
    fr = []
    for a in range(4): fr += [turn(q, 90 * a, 'Y') for q in (box(-S - .9, 0, S - 1.6, -S + 3.4, 30.8, S + .9, .5), box(-S - .4, 0, S - 1.4, S + .4, 4, S + .9, .5), rail())]
    part('frame', '#8a5a3a', fr)
    part('brace', '#8a5a3a', spun(prism([(-S + 2.4, 3), (-S + 6, 3), (S - 2.4, 27.6), (S - 6, 27.6)], S - 1.4, S + .7, .4), 4)); part('brace2', '#8a5a3a', spun(prism([(S - 6, 3), (S - 2.4, 3), (-S + 6, 27.6), (-S + 2.4, 27.6)], S - 1.4, S + .55, .4), 4))
    part('nails', '#c3cbd6', [turn(ball(x, y, S + .9, .75, 1, 1, .7, 10), 90 * a, 'Y') for a in range(4) for x in (-13.8, 13.8) for y in (2, 28.8)])
    part('metal', '#8d94a3', [q for a in range(4) for q in (turn(prism([(-S - 1, 0), (-S + 7, 0), (-S + 4.4, 4.4), (-S, 7), (-S - 1, 7)], S - 1, S + .45, .2), 90 * a, 'Y'), turn(prism([(-S - 1, 30.9), (-S - 1, 24), (-S, 24), (-S + 4.4, 26.4), (-S + 7, 30.9)], S - 1, S + .45, .2), 90 * a, 'Y'), turn(prism([(S + 1, 0), (S + 1, 7), (S, 7), (S - 4.4, 4.4), (S - 7, 0)], S - 1, S + .45, .2), 90 * a, 'Y'), turn(prism([(S + 1, 30.9), (S - 7, 30.9), (S - 4.4, 26.4), (S, 24), (S + 1, 24)], S - 1, S + .45, .2), 90 * a, 'Y'))])
    bed = box(-12.6, 8, -12.6, 12.6, 25, 12.6, 0); fr = []; rnd = random.Random(5)
    for x, z in ((-7.4, -7.4), (0, -7.8), (7.6, -7), (-7.8, .2), (.2, 0), (7.6, .6), (-7, 7.6), (.4, 7.8), (7.6, 7.6)): fr.append(move(ball(0, 0, 0, 4.5, 1, .95, 1, 22), x, 27.4 + rnd.random() * 1.4, z))
    fr.append(ball(-3.4, 33.4, 3, 4.3, seg=22)); fr.append(ball(4, 33.2, -3.6, 4.3, seg=22)); part('oranges', '#ff9a2e', bed, fr, keep=2200)
    lv = [move(turn(tf(puff(leaf(6, 3), .6, .5, back=.6), lambda x, y, z: (x, z + x * .3, y)), a, 'Y'), x, y, z) for x, y, z, a in ((-3.4, 37.2, 3, 30), (4, 37, -3.6, 200), (7.6, 32, 7.6, -40), (-7.4, 32, -7.4, 120))]; part('leaves', '#5fa33f', lv)
    hay = [box(-12.6, 8, -12.6, 12.6, 26.6, 12.6, 0)]
    for i in range(44): x, z = rnd.uniform(-10, 10), rnd.uniform(-10, 10); a = rnd.random() * TAU; l = rnd.uniform(4, 6.4); hay.append(rod([(x - l * math.cos(a), 26.2 + rnd.random() * .6, z - l * math.sin(a), .75), (x, 28 + rnd.random() * 1.6, z, .8), (x + l * math.cos(a), 26 + rnd.random(), z + l * math.sin(a), .75)], 6, 3))
    hay = [tf(h, lambda x, y, z: (max(-13.4, min(13.4, x)), y, max(-13.4, min(13.4, z)))) for h in hay]; part('hay', '#ffd76a', hay, keep=2600); part('eggs', '#ffffff', [move(turn(ball(0, 0, 0, 3.6, 1, 1.3, 1, 24), t, 'Z'), x, 31, z) for x, z, t in ((-4.6, 2, 14), (3.8, 4, -12), (1.4, -4.6, 8))])


@prop
def lantern():
    # camping lantern: foot 0..9, glass 9..29, roof 29..41
    part('foot@camp', '#c22f4b', lathe([(0, 0), (13, 0), (13.8, .7), (13.8, 4.4), (12.6, 6.6), (10.6, 8), (10.6, 10), (0, 10)], 72)); part('roof@camp', '#c22f4b', lathe([(8, 28), (9.6, 29), (12.4, 32), (12.4, 33.4), (8.6, 37), (6.4, 39), (6.4, 41.6), (5, 43), (0, 43)], 72))
    part('glass@camp', '#ffe9a8', lathe([(8, 9), (9.6, 10), (11.2, 16), (11.2, 21), (9.4, 28), (8, 30)], 72, soft=4)); part('cage@camp', '#8d94a3', [turn(rod([(0, 7, 11.4, 1), (0, 13, 12.6, 1), (0, 19, 13, 1), (0, 25, 12.6, 1), (0, 31.4, 11, 1)], 10, 4), 90 * i + 45, 'Y') for i in range(4)], lathe_ring([(10.6, 15), (11.2, 15.4), (13.4, 18.6), (13.2, 19.6), (12.4, 20), (10.6, 20.1)], 72))
    # carriage lantern: square
    sq = lambda w0, w1, y0, y1, b=.8: bevel(obj([(x * w, y, z * w) for w, y in ((w0, y0), (w1, y1)) for x, z in ((-1, -1), (-1, 1), (1, 1), (1, -1))], [(0, 1, 2, 3), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)]), b, 2)
    part('foot@street', '#2f3340', sq(11.6, 11.6, 0, 3.4), sq(10, 8.8, 3, 8)); part('glass@street', '#ffe9a8', sq(8, 10.6, 7, 29, .5)); po = []
    for i in range(4): po.append(turn(tf(box(-1, 0, -1, 1, 1, 1, 0), lambda x, y, z: (x + 8.2 + 2.7 * y, 7 + 22.4 * y, z + 8.2 + 2.7 * y)), 90 * i, 'Y'))
    cr = [turn(tf(box(-.6, 0, -.8, .6, 1, .8, 0), lambda x, y, z: (x, 7 + 22.4 * y, z + 8 + 2.75 * y)), 90 * i, 'Y') for i in (1, 2, 3)]; part('cage@street', '#2f3340', po, cr); part('roof@street', '#2f3340', sq(10.2, 12.8, 27.4, 30.4, .3), sq(12.6, 5.2, 30.2, 38, .4), sq(5, 5.8, 37.6, 39.4, .4), sq(5.6, 1.4, 39.2, 43, .3))
    # round lantern with ribs like paper
    part('glass@paper', '#ff6b4d', lathe([(7, 5), (8.4, 6), (13.6, 12), (15.6, 20), (13.6, 28), (8.4, 34), (7, 35)], 96, soft=6, wave=lambda a, y, r: r + .5 * abs(math.sin(y * .92))), keep=3200); part('foot@paper', '#f0b93a', lathe([(0, 0), (7.4, 0), (8, .6), (8, 5), (8.6, 6), (6, 7)], 64)); part('roof@paper', '#f0b93a', lathe([(6, 32.6), (8.6, 34), (8.4, 38), (7.6, 39), (5, 41), (0, 43)], 64)); part('cage@paper', '#f0b93a', [turn(rod([(0, 6, 8, .9), (0, 12, 13.8, .9), (0, 20, 15.9, .9), (0, 28, 13.8, .9), (0, 34, 8, .9)], 8, 5), 60 * i + 30, 'Y') for i in range(6)])
    hd = [rod([(-3.4, 41, 0, 1.4), (-5.6, 46, 0, 1.4), (-3.6, 51.4, 0, 1.5), (0, 55, 0, 1.5), (3.6, 51.4, 0, 1.5), (5.6, 46, 0, 1.4), (3.4, 41, 0, 1.4)], 14, 6)]; part('handle', '#8d94a3', hd); part('knob', '#8d94a3', ball(0, 44, 0, 3, seg=24))
    note('wall@camp', [[9.6, 10], [11.2, 16], [11.2, 21], [9.4, 28]]); note('wall@street', [[10, 7], [10, 29]]); note('wall@paper', [[8.4, 6], [13.6, 12], [16, 20], [13.6, 28], [8.4, 34]]); part('flame', '#ff8a2e', puff(smooth([(0, -7.6), (3.6, -3.4), (4.2, 0), (2.4, 3.4), (.4, 7.6), (-1.6, 3.6), (-3.8, .4), (-3.8, -3.6)], 5), 1.3, .4, back=1.4))
