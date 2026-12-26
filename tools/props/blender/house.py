"""Things from round the house. Clock, lamp, bulb, umbrella, mailbox, hourglass and globe are flat behind and print on their backs; the others stand."""
from propkit import *
from quest import flatback
from tech import HALF, DISC, pill, arc

_tf = tf
def tf(o, fn): return [tf(q, fn) for q in o] if isinstance(o, (list, tuple)) else _tf(o, fn)  # also takes lists
def curve(*p): return [tuple(q[:2]) for q in spline(p, 4)]  # a smooth open line; close it with straight ends to keep a flat foot


def sector(prof, a0, a1, n=10, wave=None):  # a slice of a turned shape, like a slice of cake. wave(t, y, r): y at t = 0..1 across the slice
    v, f, m = [], [], len(prof); prof = [(max(r, .03), y) for r, y in prof]
    for i in range(n + 1):
        a = a0 + (a1 - a0) * i / n
        for r, y in prof: q = wave(i / n, y, r) if wave else y; v.append((r * math.sin(a), q, r * math.cos(a)))
    ax = [(0, prof[0][1], 0), (0, prof[-1][1], 0)]; c = len(v); v += ax
    for i in range(n):
        for k in range(m - 1): f.append([i * m + k, (i + 1) * m + k, (i + 1) * m + k + 1, i * m + k + 1])
        f += [[c, (i + 1) * m, i * m], [c + 1, i * m + m - 1, (i + 1) * m + m - 1]]
    f += [[c] + list(range(m)) + [c + 1], [c + 1] + [n * m + k for k in range(m)][::-1] + [c]]
    return outward(obj(v, f))
def spike(l, w, z0, z1, x=0, y=0, tip=.45): return prism(round_([(x - w, y - l * .2), (x + w, y - l * .2), (x + w * tip, y + l), (x - w * tip, y + l)], .3), z0, z1, .2)


@prop
def clock():
    # the dial is round 0, 0
    part('body@alarm', '#d8343f', DISC([(0, 0), (15.4, 0), (16.4, 1), (16.4, 7.6), (15.2, 9), (14.2, 9), (13.8, 8), (0, 8)], 96)); part('body@wall', '#d8343f', DISC([(0, 0), (16.4, 0), (17.4, 1), (17.4, 4.6), (16, 6.6), (14.4, 7), (13.8, 6), (0, 6)], 96)); part('body@house', '#a8703f', prism(round_([(-14, -20), (14, -20), (14, 9), (-14, 9)], 1), 0, 7, .8), prism(rect(24, 3, 0, -21), 0, 9, .6))
    part('roof', '#d8343f', pill(round_([(-18, 7), (-15, 5), (0, 18), (15, 5), (18, 7), (18, 10), (0, 25), (-18, 10)], .8), 10, 1)); part('door', '#6b4a35', prism([(-3.4, 12), (3.4, 12), (3.4, 16)] + [(3.4 * math.cos(a), 16 + 3.4 * math.sin(a)) for a in [math.pi * i / 12 for i in range(1, 12)]] + [(-3.4, 16)], 0, 8, .3)); part('bird', '#ffd84d', flatback(ball(0, 15, 7.6, 2.3, seg=20)), move(turn(cone(1, .1, 0, 1.8, 12), 90, 'X'), 0, 14.8, 9.4)); part('gable', '#a8703f', prism([(-15, 5), (15, 5), (0, 18.6)], 0, 7, .4))
    part('weights', '#f0b93a', [q for x, y in ((-5, -34), (5, -29)) for q in (prism(rect(1, y * -1 - 20, x, (y - 20) / 2), 0, 1.4, .2), pill(smooth([(x - 2, y - 5), (x + 2, y - 5), (x + 2.4, y), (x + .8, y + 3), (x - .8, y + 3), (x - 2.4, y)], 4), 4, 1))])
    part('face@round', '#fff6ea', DISC([(0, 4), (13.9, 4), (13.9, 8.4), (0, 8.4)], 96)); part('face@small', '#fff6ea', DISC([(0, 4), (10, 4), (10.4, 5), (10.4, 7.8), (9.8, 8.4), (0, 8.4)], 80))
    rot = lambda o, a: tf(o, lambda x, y, z: (x * math.cos(a) + y * math.sin(a), y * math.cos(a) - x * math.sin(a), z))
    part('ticks', '#2f3340', [rot(prism(rect(1.1 if i % 3 else 1.7, 1.8 if i % 3 else 2.8, 0, 11.4 if i % 3 else 11), 7.6, 9.3, .1), TAU * i / 12) for i in range(12)]); part('dots', '#2f3340', [prism(circle(1.2 if i % 3 == 0 else .8, 18, 11.2 * math.sin(TAU * i / 12), 11.2 * math.cos(TAU * i / 12)), 7.6, 9.3, .1) for i in range(12)])
    part('hour', '#2f3340', spike(6, 1.1, 7.8, 9.8)); part('minute', '#2f3340', spike(9.4, .8, 7.8, 10.2)); part('pin', '#f0b93a', prism(circle(1.7, 24), 7.8, 10.8, .4)); part('eyes', '#2f3340', both(prism(circle(1.1, 20, 4.4, -3, 1.6), 7.8, 9.3, .2))); part('smile', '#2f3340', prism(arc(2, 3, 205, 335, 14, 0, -4), 7.8, 9.3, .1)); part('blush', '#ff9aa8', both(prism(circle(1.4, 18, 7.2, -5, .9), 7.8, 9, .15)))
    part('bells', '#f0b93a', both(tf(pill([(7.4 * math.cos(math.pi * i / 20), 5.6 * math.sin(math.pi * i / 20)) for i in range(21)], 9, 1.6), lambda x, y, z: (x * .82 + y * .57 + 10.2, y * .82 - x * .57 + 15.4, z))), both(prism(circle(1.6, 20, 14.4, 21.2), 0, 7, .5))); part('ears', '#d8343f', both(pill(place(round_([(-6, -4), (6, -4), (0, 9)], .9), 10.6, 14.6, -34), 8, 1))); part('hammer', '#c3cbd6', prism(rect(2, 8, 0, 19), 0, 4, .4), pill(rect(8, 4, 0, 23, 1), 7, .8), both(prism(place(rect(2.4, 6), 9.8, 14.4, -35), 0, 4, .4))); part('feet', '#c3cbd6', both(pill(place(round_([(-2.2, 0), (2.2, 0), (1.4, 9), (-1.4, 9)], 1), 12.6, -19, 28), 7, .8)))


@prop
def lamp():
    part('stem@table', '#f0b93a', HALF([(0, 0), (11, 0), (11.4, .6), (11, 2), (6, 3.4), (2.6, 5), (2, 8), (3.6, 11), (4.6, 14), (3.6, 17.4), (1.8, 20), (1.8, 26), (0, 26)], 1.4)); part('shade@cone', '#fff1cf', HALF([(0, 24), (15.4, 24), (15.8, 24.6), (9.6, 43.4), (9, 44), (0, 44)], 4, 80)); part('trimlow', '#d8343f', HALF([(0, 23.4), (15.6, 23.4), (16.4, 24.2), (15.9, 26), (15, 26.4), (0, 26.4)], 4, 80), HALF([(0, 42), (9.6, 42), (10.2, 42.6), (9.9, 44.2), (9.4, 44.6), (0, 44.6)], 4, 64))
    part('shade@dome', '#fff1cf', HALF([(0, 24), (16, 24), (16.4, 25), (15.6, 31), (12, 37.6), (6, 42), (0, 43.4)], 4, 80)); part('shade@drum', '#fff1cf', HALF([(0, 24), (13.4, 24), (13.8, 24.5), (13.8, 41.5), (13.4, 42), (0, 42)], 4, 80)); note('wall@cone', [[16, 24], [9.4, 44]]); part('finial', '#f0b93a', HALF([(0, 43), (1.2, 43), (1.2, 45), (2.2, 46.6), (1.6, 48.4), (0, 49.2)], 1.1, 28)); part('chain', '#f0b93a', [flatback(ball(9, 23 - 1.9 * i, .7 if i < 5 else .9, 1.05 if i < 5 else 1.7, seg=12)) for i in range(6)])
    part('stem@lava', '#c3cbd6', HALF([(0, 0), (8.4, 0), (9, .6), (5.6, 9), (8.6, 16), (8.6, 17), (0, 17)], 3, 64), HALF([(0, 45), (5.4, 45), (5.4, 46), (3.6, 53.4), (0, 54)], 3, 64)); part('glass', '#8a5be0', HALF([(0, 15.6), (8.4, 15.6), (10.2, 24), (9.6, 32), (7, 41), (5.2, 46), (0, 46)], 3, 80, 4)); T = Over(MADE['glass'], axis='z')
    part('blobs', '#ffb02e', [q for x, y, r in ((-1.6, 21.6, 4.6), (3, 28.4, 3.2), (-3, 31.6, 2.6), (1, 36.8, 2.6), (-1.4, 41.4, 1.6), (5.6, 22.6, 1.8)) for q in [T.on(ball(0, 0, 0, r, 1, 1.18, .3, 22), x, y, .1)] if q])
    J, K = (8, 24), (-3, 38); part('stem@desk', '#d8343f', pill(round_([(-10, 0), (12, 0), (11, 3.6), (-9, 3.6)], 1), 11, 1), prism(rect(3, 23, 8, 12), 0, 3.4, .5), prism(round_([(J[0] - 1, J[1] - 1.4), (J[0] + 1.4, J[1] + 1), (K[0] + 1, K[1] + 1.4), (K[0] - 1.4, K[1] - 1)], .4), 0, 3.4, .5)); part('joints', '#f0b93a', [prism(circle(2.8, 28, *p), 0, 5, .6) for p in (J, K)]); part('hood', '#d8343f', tf(HALF([(0, 0), (11, 0), (11.4, .6), (6, 9.6), (3.4, 12), (0, 12.6)], 3.4, 64), lambda x, y, z: (x * .8 - y * -.6 - 11.4, y * .8 - x * .6 + 28.4, z))); part('light', '#fff3b0', tf(HALF([(0, -4.4), (3, -3.8), (4.8, -1), (4.8, .6), (0, .6)], 2.4, 40), lambda x, y, z: (x * .8 + y * .6 - 11.4, y * .8 - x * .6 + 28.4, z)))


@prop
def bulb():
    B = smooth([(-5, 14), (5, 14), (6.4, 20), (11.6, 26), (13.6, 33), (11.4, 41), (5, 46), (-5, 46), (-11.4, 41), (-13.6, 33), (-11.6, 26), (-6.4, 20)], 6); part('glass@classic', '#ffe28a', pill(B, 10, 3.4, 5)); part('glass@globe', '#ffe28a', pill(circle(15, 72, 0, 29), 10, 3.4, 5), prism(rect(10.6, 6, 0, 15), 0, 8, 1)); part('glass@flame', '#ffe28a', pill(smooth([(-5, 14), (5, 14), (9.4, 21), (9.6, 28), (5.6, 38), (0, 48), (-5.6, 38), (-9.6, 28), (-9.4, 21)], 6), 9, 3, 5)); part('glass@heart', '#ffe28a', pill([(x, y + 27) for x, y in heart(17, 72)], 9, 3, 5), prism(rect(10.6, 8, 0, 14.6), 0, 8, 1))
    part('cap', '#c3cbd6', HALF([(0, 2), (3.6, 2), (6, 5)] + [p for i in range(4) for p in ((6.6, 5.4 + 2.3 * i), (6.6, 6.4 + 2.3 * i), (5.7, 6.9 + 2.3 * i))] + [(6, 15), (0, 15)], 2, 56), keep=1800); part('tip', '#2f3340', HALF([(0, 0), (2.4, 0), (3.6, 2.4), (0, 2.4)], 1.4, 32)); part('filament', '#ff8a2e', flatback(rod([(-2.4, 14, 9.7, .8), (-4, 27, 9.7, .8), (-4.6, 32, 9.7, .8), (-2.4, 28.6, 9.7, .8), (0, 32.4, 9.7, .8), (2.4, 28.6, 9.7, .8), (4.6, 32, 9.7, .8), (4, 27, 9.7, .8), (2.4, 14, 9.7, .8)], 10, 6)))
    part('rays', '#ffd84d', [pill(place(rect(2.6, 6.4, 0, 0, 1.2), 21 * math.cos(a), 31 + 21 * math.sin(a), math.degrees(a) - 90), 4, .8) for a in [math.radians(d) for d in (-22, 14, 52, 90, 128, 166, 202)]]); part('eyes', '#2f3340', both(prism(circle(1.5, 22, 4.6, 32, 2.1), 9, 11, .3))); part('smile', '#2f3340', prism(arc(2.4, 3.5, 205, 335, 16, 0, 30.4), 9, 11, .15)); part('blush', '#ff9aa8', both(prism(circle(1.7, 20, 8, 28.6, 1.1), 9, 10.8, .2))); part('shine', '#ffffff', prism(smooth([(-9.4, 34), (-8, 34), (-7.4, 38), (-4.8, 41), (-6, 41.8), (-8.8, 38.6)], 4), 9, 10.7, .2))


@prop
def chair():
    # seat 26 wide between the arms, front at z = 14
    part('base', '#1f9aa3', box(-15, 0, -13, 15, 11, 13.6, .6)); part('plinth', '#6b4426', box(-20.8, 0, -15.4, 20.8, 2.2, 14.4, .4)); part('seat', '#ffb35c', box(-13.4, 9, -11, 13.4, 16.4, 14, 2.4)); part('arms@round', '#1f9aa3', both(prism([(12.8, 0), (20.2, 0)] + curve((20.2, 3), (20.6, 10), (22, 16), (20, 20.6), (15.6, 20.6), (13, 17), (12.8, 12)), -14, 13.8, 1.4, 3))); part('arms@square', '#1f9aa3', both(box(12.8, 0, -14, 19.8, 20, 13.8, 1.2)))
    bk = lambda p: prism(p, -15, -7.6, 1.8, 4); part('back@round', '#1f9aa3', bk([(-19, 0), (19, 0), (19, 24)] + [(19 * math.cos(a), 24 + 14 * math.sin(a)) for a in [math.pi * i / 28 for i in range(1, 28)]] + [(-19, 24)])); part('back@square', '#1f9aa3', bk(rect(38, 35, 0, 17.5, .6))); part('back@heart', '#1f9aa3', bk([(x, y + 21) for x, y in heart(23, 72)] ), bk(rect(37, 17, 0, 8.5, .6))); part('back@throne', '#1f9aa3', bk(round_([(-19, 0), (19, 0), (19, 42), (12, 38), (6, 44), (0, 52), (-6, 44), (-12, 38), (-19, 42)], 1.2)))
    part('gold', '#f0b93a', both(ball(18.6, 43, -11.4, 2.6, seg=20)), ball(0, 52.6, -11.4, 2.8, seg=20), both(box(13.4, 19.6, -14, 20.4, 21.6, 14.2, .8)), box(-21, 0, 11, 21, 3.6, 14.8, .5)); part('pad', '#ffb35c', prism(rect(24, 16, 0, 24, 5, 6), -9, -5.6, 1.4, 3)); part('tufts', '#1f9aa3', [ball(x, y, -5.7, 1, 1, 1, .7, 12) for x, y in ((-7, 27), (0, 27), (7, 27), (-3.5, 22), (3.5, 22))]); part('stripes', '#fff6ea', [box(x - .9, 10, -9, x + .9, 16.8, 14.4, .4) for x in (-9, -3, 3, 9)])
    part('cushion', '#ffd84d', turn(move(puff(smooth([(-6, -6), (0, -5.2), (6, -6), (5.2, 0), (6, 6), (0, 5.2), (-6, 6), (-5.2, 0)], 5), 2.6, .5, back=2.6), 0, 22.4, -2.8), -14, 'X', (0, 16, -4)))


@prop
def umbrella():
    # open: the canopy's edge is at y = 24, its top at y = 44; closed: a slim cone
    P = [(23, 24), (22.4, 28), (20, 33), (15.6, 38), (9, 42), (3, 43.8), (0, 44)]
    P = [tuple(q[:2]) for q in spline(P, 3)]; low = lambda t, y, r: y + 3.4 * math.sin(math.pi * t) * max(0, 1 - (y - 24) / 9)
    for i in range(2): part('canopy%d' % i, ('#e8364f', '#fff6ea')[i], [flatback(move(sector(P, a, a + TAU / 8, 10, low), 0, 0, 3)) for a in [TAU * (j - .5) / 8 for j in range(8) if j % 2 == i]], keep=2200)
    part('ribs', '#c3cbd6', [o for a in [TAU * (j - .5) / 8 for j in range(8)] if math.cos(a) > -.2 for o in flatback(rod([(r * 1.004 * math.sin(a), y + .1, 3 + r * 1.004 * math.cos(a), .55) for r, y in P[:-2]], 8, 0))]); part('top', '#c3cbd6', HALF([(0, 43), (2, 43), (1.6, 45), (.9, 48.6), (0, 49)], 1.4, 24))
    part('stick', '#c3cbd6', prism(rect(2.4, 25, 0, 13.5), 0, 3, .5)); part('hook', '#8a5a3a', flatback(rod([(0, 6, 1.3, 1.9), (0, 0, 1.3, 1.9), (2.4, -4, 1.3, 1.9), (6, -4.4, 1.3, 1.9), (8.4, -1, 1.3, 1.9), (8.4, 1, 1.3, 1.9)], 16, 6))); part('knob', '#8a5a3a', HALF([(0, -5), (2.4, -4.6), (3.6, -2), (2.6, .6), (1.9, 6), (0, 6)], 1.4, 32, 3))
    fold = lambda a, y, r: r * (1 + .12 * math.cos(7 * (a + (y - 10) * .02))); part('closed', '#e8364f', flatback(move(lathe([(0, 8), (3, 8), (5.4, 11), (5.4, 20), (4.4, 32), (2.4, 42), (1.2, 46), (0, 46)], 84, wave=fold, soft=4), 0, 0, 2)), keep=2200); part('band', '#fff6ea', HALF([(0, 19), (6.3, 19), (6.4, 21.6), (0, 21.6)], 2, 48)); part('drops', '#4fb0f2', [pill([(x + a, y + b) for a, b in smooth([(0, 4), (1.7, .6), (1.2, -1.4), (0, -2), (-1.2, -1.4), (-1.7, .6)], 4)], 3, .8) for x, y in ((-17, 52), (-9, 57), (10, 55), (18, 50), (1, 60))])


@prop
def suitcase():
    # 38 wide, 28 high, 13 deep
    part('body@vintage', '#a8703f', prism(rect(38, 28, 0, 14, 2.4), -6.5, 6.5, 1, 3)); part('straps', '#6b4426', both(box(8, -.2, -7.2, 11.6, 28.6, 7.2, .5))); part('corners', '#6b4426', [prism(round_([(sx * 19.3, 14 + sy * 14.3), (sx * 12.6, 14 + sy * 14.3), (sx * 19.3, 14 + sy * 7.6)], .6), -7, 7, .3) for sx in (-1, 1) for sy in (-1, 1)]); part('buckles', '#f0b93a', both(prism(rect(5, 4, 9.8, 19, .6), 5, 8.4, .4)), prism(rect(6, 4, 0, 24.4, .6), 5, 7.1, .3)); part('seam', '#6b4426', minus(prism(rect(38.6, 28.6, 0, 14, 2.6), -.7, .7, .2), prism(rect(36, 26, 0, 14, 2), -5, 5, 0)))
    H = lambda w, h, t: minus(prism([(-w, 0), (w, 0), (w, h - 3), (w - 3, h), (-w + 3, h), (-w, h - 3)], -1.8, 1.8, .5), prism([(-w + t, -4), (w - t, -4), (w - t, h - t - 3.4), (.2, h - t), (-.2, h - t), (-w + t, h - t - 3.4)], -5, 5, 0)); part('handle@vintage', '#6b4426', move(H(6.4, 7.4, 2.4), 0, 27.4)); part('handle@trolley', '#8d94a3', move(H(7, 19, 2.2), 0, 34.4))
    part('body@trolley', '#4fb7c4', prism(rect(28, 35, 0, 17.5, 2), -6.5, 6.5, 1, 4)); part('ribs', '#4fb7c4', [prism(rect(1.8, 28, x, 18, .8), 5, 7.5, .6) for x in (-9, -4.5, 0, 4.5, 9)]); part('wheels', '#2f3340', both(box(8, 0, -7.7, 12.8, 4.4, 7.7, .5)))
    part('body@doctor', '#6b3a2a', loft(rect(38, 13.6, 0, 0, 2.4), rect(29, 5.6, 0, 0, 2.4), 0, 27)); part('clasp', '#f0b93a', box(-15, 25.4, -3.4, 15, 28, 3.4, .7), box(-2.6, 23, 1.6, 2.6, 27, 5.4, .6))


@prop
def candle():
    # wax 30 high, y = 0 is its foot
    drip = lambda n, s: [rod([(8.0 * math.sin(a), 30.4, 8.0 * math.cos(a), 1.5), (8.4 * math.sin(a), 28, 8.4 * math.cos(a), 1.5), (8.5 * math.sin(a), 28 - l, 8.5 * math.cos(a), 1.3)], 10, 0) for a, l in ((.3, 6), (1.1, 3), (2.1, 8), (3.4, 4), (4.1, 9), (5.2, 5), (5.9, 10))]
    part('wax@pillar', '#fff1cf', lathe([(0, 0), (8.2, 0), (8.6, .4), (8.6, 29.6), (8, 30.4), (6.6, 30.2), (5, 29), (0, 28.8)], 72)); part('wax@twist', '#fff1cf', lathe([(0, 0), (8.4, 0)] + [(8.4, y) for y in range(1, 30)] + [(7.4, 30), (0, 30)], 72, wave=lambda a, y, r: r * (1 + .09 * math.cos(6 * a - y * .3))), keep=3400); part('wax@slim', '#fff1cf', lathe([(0, 0), (4.4, 0), (4.4, 29), (3.6, 30), (0, 30)], 48)); part('drips', '#fff8e6', drip(7, 1), lathe_ring([(6.4, 29.4), (8.8, 28.8), (9.4, 29.8), (8.8, 31), (7, 31.2)], 72))
    part('stripe', '#ff8fb0', [rod([(4.45 * math.sin(t), 1.4 + 27 * i / 60, 4.45 * math.cos(t), .75) for i in range(61) for t in [TAU * (i / 60 * 2.4 + k / 2)]], 8, 0) for k in (0, 1)]); part('wick', '#2f3340', rod([(0, 27, 0, .8), (0, 32.6, 0, .8)], 10, 0)); fl = lathe([(0, -.4), (1.6, .8), (3.6, 4.2), (3.8, 6), (2.8, 10), (1, 14), (0, 16)], 40, soft=4); part('flame', '#ff9a2e', move(fl, 0, 31)); part('glow', '#ffe45c', move(ball(0, 0, 0, 1.9, 1, 1.6, .8, 20), 0, 36, 2.8))
    part('dish', '#f0b93a', lathe([(0, 0), (10.4, 0), (14.4, 4.2), (14.8, 5.6), (13.8, 5.8), (11, 3.2), (0, 3)], 80), move(minus(turn(lathe([(0, -1.5), (4.6, -1.5), (5, -1), (5, 1), (4.6, 1.5), (0, 1.5)], 40), 90, 'X'), prism(round_([(-2.4, -1.6), (2.4, -1.6), (0, 3)], .6), -4, 4, 0)), 17, 4.6, 0)); part('jar', '#bfe6f2', lathe([(0, 0), (11.4, 0), (12, .6), (12, 21.6), (11.4, 22.2), (10.6, 21.6), (10.4, 16), (0, 16)], 80)); part('stand', '#f0b93a', lathe([(0, 0), (10, 0), (10.4, .6), (9, 2.4), (3.4, 4.4), (2.4, 8), (3.6, 11), (2.4, 13), (5.4, 16.4), (7, 18), (7, 19.6), (0, 19.6)], 64))


@prop
def vase():
    V = dict(round=[(0, 0), (7.4, 0), (8, .8), (12, 7), (12.6, 12), (9.6, 18), (6, 21.4), (6, 23.4), (8, 26)], tall=[(0, 0), (7, 0), (7.4, 1), (8.8, 10), (8.4, 18), (6, 24), (6, 26), (8.4, 30)], jug=[(0, 0), (7.4, 0), (8, .6), (9.6, 8), (9, 16), (7.4, 22), (8.6, 27)])
    for k, p in V.items():
        q = [tuple(t[:2]) for t in spline(p[2:], 4)]; r, y = p[-1]; part('vase@' + k, '#4fa3f2', lathe(p[:2] + q + [(r - .8, y + .2), (r - 1.8, y - 1.6), (0, y - 2.4)], 96)); note('wall@' + k, [[a, b] for a, b in q[::2] + [q[-1]]]); note('top@' + k, y); part('water@' + k, '#6b4a35', lathe([(0, y - 4), (r - 2.4, y - 4), (r - 1.9, y - 1.4), (0, y - 1)], 48)); T = [q[len(q) // 3], q[len(q) // 2]]; part('band@' + k, '#fff6ea', [lathe_ring([(a - 1, b - .8), (a + .3, b - .6), (a + .5, b), (a + .3, b + .6), (a - 1, b + .8)], 96) for a, b in T])
    part('stem', '#5fae48', rod([(0, -4, 0, .9), (0, 18, 0, .9)], 10, 0)); part('leaf', '#5fae48', tf(puff(leaf(9, 3.6, 10), .8, .4, back=.8), lambda x, y, z: (x * .62 + .4, x * .84 + 5, y)))
    # flower heads: y = 0 is the end of the stem, they open upwards
    part('tulip', '#ff5f7f', lathe([(0, -2.4), (1.1, -2), (3.2, 1.4), (4.1, 4.4), (3.6, 7), (0, 6.4)], 36, soft=4), [turn(tf(ball(0, 0, 0, 1, 2.1, 4, .9, 14), lambda x, y, z: (x, y + 4.6, z + 3.2 + (y > 0) * .02 * y * y)), 120 * i, 'Y') for i in range(3)]); pet = lambda n, l, w, up, y0, r0=1: [turn(tf(ball(0, 0, 0, 1, w, .7, l / 2, 12), lambda x, y, z: (x, y + y0 + (z + l / 2) * up, z + l / 2 + r0)), 360 * i / n, 'Y') for i in range(n)]
    part('daisy', '#ffffff', pet(11, 5, 1.35, 1, .3), cone(.9, 3.9, -5, 1.8, 24)); part('daisymid', '#ffd84d', ball(0, 2.6, 0, 2.6, 1, .7, 1, 20)); part('rose', '#d8343f', lathe([(0, -2.6), (1.1, -2.2), (4, 2.4), (4.4, 4.4), (3.4, 5.6), (0, 5)], 40), pet(5, 4, 2.6, .95, .8, .8), coil(3, 2.6, 2.2, .8, 4.6, .5, .1, 16, 8)); part('sunny', '#ffc42e', pet(14, 6, 1.3, 1, -.4, 1.4), cone(.9, 4.4, -6, 1.2, 24)); part('sunnymid', '#6b4426', ball(0, 2, 0, 3.4, 1, .7, 1, 24))
    part('eyes', '#2f3340', both(ball(2.6, 1, 0, 1.05, 1, 1.25, .6, 16)), rod([(-1.3, -.9, .1, .34), (0, -1.6, .15, .36), (1.3, -.9, .1, .34)], 8, 5)); part('blush', '#ff9aa8', both(ball(4.4, -.7, -.2, 1.05, 1.1, .8, .5, 14)))


@prop
def mailbox():
    ar = lambda w, h, y=0: [(-w, y), (w, y)] + [(w * math.cos(a), y + h - w + w * math.sin(a)) for a in [math.pi * i / 24 for i in range(25)]]; part('post@arch', '#a8703f', prism(rect(5.4, 24, 0, 12), 0, 7, .7)); part('box@arch', '#3866d0', pill(ar(12, 23, 22), 15, 1.4)); part('door@arch', '#3866d0', prism(ar(10, 19, 24), 14, 16.4, .6)); part('knob@arch', '#f0b93a', prism(circle(1.9, 24, 0, 39.6), 15, 18.6, .7)); part('flag', '#e8364f', prism(rect(2, 14, 14, 36), 0, 8, .4), prism(round_([(13, 38), (21, 38), (21, 44), (13, 44)], .5), 0, 8, .4), prism(circle(2, 24, 13.4, 29.6), 0, 9.4, .4)); part('flagdown', '#e8364f', prism(rect(14, 2, 18, 29.6), 0, 8, .4), prism(round_([(20, 24), (26, 24), (26, 31), (20, 31)], .5), 0, 8, .4), prism(circle(2, 24, 13.4, 29.6), 0, 9.4, .4))
    part('box@pillar', '#d8343f', pill(rect(22, 42, 0, 24), 12, 2)); part('post@pillar', '#2f3340', pill(rect(25, 5, 0, 2.5, .8), 13.4, .8)); part('door@pillar', '#d8343f', pill([(-14, 43), (14, 43), (13.4, 47), (7, 50.6), (-7, 50.6), (-13.4, 47)], 14, 1.4)); part('knob@pillar', '#f4ead4', prism(rect(11, 9, 0, 24, .8), 11, 13, .3)); part('slot', '#2f3340', prism(rect(13, 2.4, 0, 0, .9), -1, 1, .2)); part('lines', '#8d94a3', [prism(rect(w, 1, 0, y, .3), 12, 13.8, .1) for y, w in ((26.4, 8), (24, 8), (21.6, 6))])
    part('box@house', '#4fb7c4', prism([(-12, 20), (12, 20), (12, 34), (0, 45), (-12, 34)], 0, 14, .8)); part('door@house', '#d8343f', pill(round_([(-16, 32), (-13, 30.4), (0, 43), (13, 30.4), (16, 32), (16, 35), (0, 50), (-16, 35)], .6), 17, 1)); part('knob@house', '#f0b93a', prism(circle(2.6, 28, 0, 27), 13, 15, .4)); part('post@house', '#fff6ea', prism(rect(5.4, 22, 0, 11), 0, 7, .7), prism(rect(18, 3, 0, 19, .6), 0, 11, .6))
    L = rect(15, 10, 0, 0, .6); part('letter', '#fff6ea', prism(L, -1, 1.3, .2)); part('letterlines', '#c9a878', prism([(-7, 4.6), (-7, 3.4), (0, -1.6), (7, 3.4), (7, 4.6), (0, -.2)], .8, 1.9, .1)); part('seal', '#e8364f', prism(heart(2, 24), .8, 2.6, .3)); gr = [spike(7 + (i * 7 % 4), 1.4, 0, 6 + (i % 3) * 1.4, -10 + i * 2.2, 1, .2) for i in range(10)]; part('grass', '#5fae48', pill(round_([(-14, 0), (14, 0), (12, 3), (-12, 3)], 1), 9.6, .8), gr); part('flowers', '#ff8fb0', [prism([(x + (1.9 + .7 * math.cos(5 * a)) * math.cos(a), y + (1.9 + .7 * math.cos(5 * a)) * math.sin(a)) for a in [TAU * i / 30 for i in range(30)]], 0, 9.4, .3) for x, y in ((-9, 9), (8.4, 10), (11, 5))])


@prop
def toaster():
    part('body@retro', '#7fd6c8', prism([(-17, 0), (17, 0)] + curve((17.4, 4), (18.2, 11), (15.4, 18.6), (8, 21.4), (-8, 21.4), (-15.4, 18.6), (-18.2, 11), (-17.4, 4)), -8.6, 8.6, 2, 4)); part('body@box', '#7fd6c8', box(-17, 0, -8.6, 17, 21, 8.6, 1.4)); part('foot', '#2f3340', box(-16.4, 0, -9.2, 16.4, 2.4, 9.2, .5)); part('slots', '#2f3340', [box(-12.6, 20, z - 2.2, 12.6, 22, z + 2.2, .3) for z in (-3.8, 3.8)]); part('lever', '#f0b93a', box(17, 3, -.8, 18.8, 17, .8, .3), tf(box(17, 0, -2.6, 22, 3.4, 2.6, .6), lambda x, y, z: (x, y * 1 + (x - 17) * 1.15 * (y < 1.7), z))); part('dial', '#f0b93a', move(DISC([(0, -1), (2.6, -1), (2.6, 1), (2, 1.5), (0, 1.5)], 32), 13, 6, 8.6))
    S = smooth([(-10, 0), (10, 0), (10, 9), (12, 13), (9.4, 17.4), (4, 17), (0, 16.4), (-4, 17), (-9.4, 17.4), (-12, 13), (-10, 9)], 5); S = [(x, max(y, 0)) for x, y in S]; part('crust', '#b8733a', prism(S, -1.8, 1.8, .6)); part('bread', '#ffe0a6', prism([(x * .84, 8.4 + (y - 8.4) * .84) for x, y in S], -2.2, 2.2, .3)); part('eyes', '#2f3340', both(ball(3, 11.6, 2.2, 1, 1, 1.25, .6, 14)), rod([(-1.2, 9.4, 2.3, .32), (0, 8.7, 2.3, .34), (1.2, 9.4, 2.3, .32)], 8, 5)); part('blush', '#ff9aa8', both(ball(5.4, 9.6, 2, 1, 1.1, .8, .5, 12))); part('butter', '#ffd84d', turn(prism(rect(5.6, 5.6, 0, 10, 1), 1.4, 3.4, .5), 12, 'Z', (0, 10, 0)))
    part('bodyeyes', '#2f3340', both(ball(4.6, 12, 8.5, 1.4, 1, 1.25, .5, 18)), rod([(-1.8, 9, 8.7, .45), (0, 7.9, 8.7, .5), (1.8, 9, 8.7, .45)], 8, 5)); part('bodyblush', '#ff9aa8', both(ball(8.4, 9.4, 8.4, 1.5, 1.1, .8, .4, 14)))


@prop
def hourglass():
    part('plates', '#8a5a3a', [pill(rect(34, 5, 0, y, 1.6), 15, 1.2) for y in (2.5, 51.5)]); part('rims', '#f0b93a', [pill(rect(28, 2.6, 0, y, .8), 13.4, .7) for y in (6, 48)]); part('posts@turned', '#8a5a3a', both(flatback(move(lathe([(0, 4), (2, 4), (2.6, 8), (1.8, 12), (2.9, 20), (3.3, 27), (2.9, 34), (1.8, 42), (2.6, 46), (2, 50), (0, 50)], 32, soft=3), 13.6, 0, 1.6)))); part('posts@plain', '#8a5a3a', both(prism(rect(3.6, 46, 13.6, 27), 0, 6, .7)))
    G = [(0, 5), (9.4, 5), (10.6, 8), (10.8, 14), (8.4, 20), (3.4, 25), (1.7, 27), (3.4, 29), (8.4, 34), (10.8, 40), (10.6, 46), (9.4, 49), (0, 49)]; part('glass', '#cfeef7', joined(HALF(G, 3, 72, 3))); part('stream', '#f0c25a', flatback(rod([(0, 27, 3, 1.1), (0, 11, 3, 1.1)], 12, 0)))
    part('shine', '#ffffff', [Over(MADE['glass'], axis='z').line([(-6.6, y - 2.4), (-6.9, y), (-6.4, y + 2.4)], .6) for y in (12.4, 41.6)])


@prop
def globe():
    # the ball is round 0, 0
    b = flatback(ball(0, 0, 8, 14, seg=64)); part('sea', '#4fa3f2', b, keep=1800); big = lambda r: ball(0, 0, 8, r, seg=64)
    def lands(k, r=14.7): return [q for p in k for q in [bool_(prism(smooth(p, 5), 8, 30, 0), big(r), 'INTERSECT')]]
    part('land@earth', '#5fbf4f', lands([[(-9, 8.6), (-5, 10), (-1.6, 8.6), (-3, 5.6), (-5, 3), (-6.6, 1.4), (-8.4, 4)], [(-4.4, .6), (-1.6, 0), (.4, -2.6), (-1.8, -6.4), (-3.4, -9.8), (-4.8, -6), (-5.6, -2.4)], [(3, 3.4), (7, 4), (9.6, 1), (8.4, -3), (6.6, -7), (4.6, -4), (2.6, -.4)], [(3.6, 9.4), (7, 9), (9.4, 6.6), (7, 5.6), (4, 6.4)]])); part('land@moon', '#c9d0dc', lands([[(x + r * math.cos(a), y + r * math.sin(a)) for a in [TAU * i / 10 for i in range(10)]] for x, y, r in ((-5, 5, 3.4), (4.4, 6.4, 2.2), (3, -2, 4), (-6, -4, 2.2), (-.6, -8.6, 2), (8.8, 1.6, 1.6))])); part('land@face', '#5fbf4f', lands([[(-11, 5), (-8, 9), (-3, 11), (-4, 8), (-8, 4)], [(3, 11), (8, 9), (11, 4), (8, 5), (5, 8)], [(-8, -8), (-3, -8), (0, -11), (-4, -11)]]))
    part('stripes', '#ffb35c', [bool_(prism(rect(40, h, 0, y), 8, 30, 0), big(14.6), 'INTERSECT') for y, h in ((8, 2.6), (2.4, 3.4), (-4, 2.4), (-9, 2.4))]); part('halo', '#f0b93a', tf(minus(prism(circle(24, 80, 0, 0, 7), 0, 9, .5), prism(circle(15.4, 72, 0, 1.4, 5), -5, 30, 0)), lambda x, y, z: (x * .97 - y * .26, y * .97 + x * .26, z)))
    part('arm', '#f0b93a', pill(arc(15.4, 18, -118, 62, 50), 9, .8)); part('pins', '#f0b93a', [prism(place(rect(2.6, 4), 15.4 * math.cos(math.radians(a)), 15.4 * math.sin(math.radians(a)), a - 90), 0, 10, .4) for a in (-118, 62)]); part('stand', '#8a5a3a', pill(round_([(-12, -26), (12, -26), (10, -22.4), (3, -21), (2, -16), (-2, -16), (-3, -21), (-10, -22.4)], .8), 12, 1.2)); part('eyes', '#2f3340', both(ball(4.4, 1.4, 21.3, 1.5, 1, 1.25, .5, 18)), rod([(-1.7, -1.8, 22, .5), (0, -2.8, 21.9, .5), (1.7, -1.8, 22, .5)], 8, 5)); part('blush', '#ff9aa8', both(ball(7.6, -1.6, 19.6, 1.6, 1.1, .8, .6, 16)))
