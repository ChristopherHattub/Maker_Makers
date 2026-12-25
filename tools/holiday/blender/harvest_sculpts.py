"""Thanksgiving: turkey parts, fruit and vegetables, hay, a crow, a pinecone."""
from kit import *
import random


@sculpt(cells=60, smooth=3)
def turkey_body():  # plump, sits on y = 0, 38 wide, 40 tall, breast to +z
    return [melt([ball(0, 17, 0, 18.6, 1, 0.95, 0.86), ball(0, 13, 6, 14.4, 1, 0.92, 0.86), ball(0, 28, 4, 11, 1, 1.05, 0.95), lathe([(0.1, 0), (9, 0), (13, 4), (0.1, 8)], 40, at=(0, 0, 3))], 0.7, 8)]


@sculpt(cells=60, smooth=2)
def turkey_wing():  # folded against the side: shoulder at the origin, feathers down and back, flat towards -x, 20 tall
    o = [puff(smooth([(-6, 4), (0, 7), (6.4, 3), (6, -4), (2, -9), (-4, -8), (-7, -2)], 6), 3.6, 0.6, back=1.2)]
    for i, (x, y, l) in enumerate([(-5.4, -4, 9), (-2, -5.4, 10.6), (1.6, -5.6, 10.6), (4.6, -4, 9)]):
        o.append(puff(smooth([(x - 2.2, y + 2), (x - 2.6, y - l * 0.6), (x, y - l), (x + 2.6, y - l * 0.6), (x + 2.2, y + 2)], 5), 2.4 - 0.2 * abs(i - 1.5), 0.6, back=1.2))
    return [tf(q, lambda x, y, z: (z, y, -x)) for q in o]


@sculpt(cells=70, smooth=1)
def tail_feather():  # 12 wide, 44 tall from y = 0, puffed to the front with a rib and soft barbs, flat behind at z = 0
    p = puff(smooth([(-1.6, 0), (-2.6, 12), (-5.6, 28), (-5.8, 37), (-3.4, 42.6), (0, 44), (3.4, 42.6), (5.8, 37), (5.6, 28), (2.6, 12), (1.6, 0)], 5), 2.6, 0.5, back=1.6)
    return [tf(p, lambda x, y, z: (x, y, z - (0.35 * (0.5 + 0.5 * math.sin((y - abs(x) * 1.1) * 1.5)) if z > 0.4 and abs(x) > 0.9 else 0))), rod([(0, 2, 2.1, 0.9), (0, 20, 2.4, 0.8), (0, 38, 2.2, 0.5)], 10, 4)]


@sculpt(cells=60, smooth=2)
def wattle():  # snood over the beak and a wattle below, facing +z, 12 tall
    return [melt([rod([(0.6, 3, 0.6, 1.4), (2.4, 1.6, 2.2, 1.5), (3, -1.6, 2.6, 1.8), (2.8, -4, 2.2, 1.5)], 14, 6)], 0.35, 1), melt([ball(-0.4, -6.4, 0, 2.6, 0.95, 1.5, 0.9), ball(1.2, -5, 0.2, 2)], 0.4, 3)]


@sculpt(cells=60, smooth=2)
def apple():  # 15 wide, sits on y = 0
    return [tf(lathe([(0.1, 1.6), (1.6, 0.6), (3.4, 0), (5.6, 2), (7.3, 6), (7.4, 9), (6, 12), (3.4, 13), (1.4, 12.2), (0.1, 11)], 48, soft=6), lambda x, y, z: (x * (1 + 0.02 * math.cos(math.atan2(x, z) * 5)), y, z * (1 + 0.02 * math.cos(math.atan2(x, z) * 5))))]


@sculpt(cells=60, smooth=2)
def pear():  # 14 wide, 21 tall
    return [tf(lathe([(0.1, 0.8), (2.6, 0), (5.6, 1.6), (7.1, 5.4), (6.6, 9.4), (4.6, 13.2), (3.5, 17), (2.4, 20), (0.1, 20.8)], 48, soft=6), lambda x, y, z: (x + 0.004 * y * y, y, z))]


@sculpt(cells=64, smooth=1)
def grapes():  # a bunch, 17 wide, 15 tall, lying with its widest part on y = 0
    q = random.Random(3); o = []
    for y, n, r in [(2.6, 9, 6), (2.6, 3, 2.2), (6.2, 7, 4.8), (6.4, 1, 0), (9.4, 4, 2.9), (12, 1, 0)]:
        for i in range(n):
            a = i / n * TAU + y; o.append(ball(math.sin(a) * r * 1.08, y + 0.4 * q.random(), math.cos(a) * r, 2.7))
    return o


@sculpt(cells=70, smooth=0)
def corn_cob():  # along z, 34 long, 10 thick, rows of kernels
    o = [ball(0, 0, 0, 4.4, 1, 1, 3.7)]
    for r in range(15):
        z = -15 + r * 2.15; R = 4.5 * math.sqrt(max(0.05, 1 - (z / 17.4) ** 4)); n = 10
        for i in range(n):
            a = (i + (r % 2) * 0.5) / n * TAU; o.append(ball(math.sin(a) * R, math.cos(a) * R, z, 1.5, 1, 1, 0.85))
    return o


@sculpt(cells=60, smooth=2)
def corn_husk():  # leaves folded back round the lower half of the cob, tip at z = +23
    o = []
    for i, a in enumerate((0.2, 2.2, 4.2)):
        p = puff(smooth([(-1.6, 23), (-5, 14), (-5.4, 5), (-3, -2), (0.6, -6), (3.4, -1), (5.4, 5), (5, 14), (1.6, 23)], 5), 1.7, 0.6, back=0.6)
        o.append(tf(p, lambda x, y, z, a=a: (lambda R, t: (math.sin(t) * R, math.cos(t) * R, y))(max(1.2, 4.7 * (1 - max(0, (y - 10) / 16) ** 1.4)) + z + max(0, 2 - y) * 0.18, a + x / 5.2)))
    return o + [rod([(0, 0, 18, 2.6), (0, 0, 24, 1.8)], 14, 3)]


@sculpt(cells=60, smooth=2)
def gourd():  # a bottle gourd with a bent neck, 13 wide, 22 tall, standing
    return [melt([ball(0, 5.6, 0, 6.6, 1, 0.92, 1), rod([(0, 9, 0, 4.6), (0.4, 14, 0, 3.2), (2.2, 18.4, 0, 2.4), (5, 20.6, 0, 1.6)], 18, 6)], 0.5, 6)]


@sculpt(cells=60, smooth=2)
def wheat():  # an ear of wheat, 26 long along y, facing +z
    o = [rod([(0, -13, 0.8, 0.9), (0, 13, 0.8, 0.8)], 10, 3)]
    for i in range(6):
        for s in (1, -1):
            y = 1 + i * 2.1; o.append(rod([(s * 0.4, y - 0.4, 1, 1.3), (s * 2, y + 1.6, 1.2, 1.5), (s * 2.6, y + 3.8, 1, 0.5)], 10, 4))
    return o + [rod([(0, 13, 1, 1.4), (0, 17, 1, 0.4)], 10, 3)]


@sculpt(cells=64, smooth=0)
def hay_bale():  # 50 x 12 x 28, stands on y = 0, straw showing
    q = random.Random(8); o = [box(-24, 0, -13, 24, 11.2, 13, 2)]
    for i in range(190):
        f = q.choice('ffbbllrrtttt'); l = 5 + 7 * q.random(); u = q.random(); v = q.random(); t = (q.random() - 0.5) * 0.5
        if f in 'fb':
            x = -22 + 44 * u; y = 1.4 + 8.6 * v; z = 13.1 * (1 if f == 'f' else -1); d = (math.cos(t), math.sin(t) * 0.5, 0)
        elif f in 'lr':
            x = 24.1 * (1 if f == 'r' else -1); y = 1.4 + 8.6 * v; z = -11 + 22 * u; d = (0, math.sin(t) * 0.5, math.cos(t))
        else:
            x = -21 + 42 * u; y = 11.2; z = -11 + 22 * v; d = (math.cos(t), 0, math.sin(t))
        a = [min(max(p - e * l / 2, lo), hi) for p, e, lo, hi in zip((x, y, z), d, (-24, 1, -13), (24, 11.4, 13))]; b = [min(max(p + e * l / 2, lo), hi) for p, e, lo, hi in zip((x, y, z), d, (-24, 1, -13), (24, 11.4, 13))]
        a = [x if f in 'lr' else a[0], a[1], z if f in 'fb' else a[2]]; b = [x if f in 'lr' else b[0], b[1], z if f in 'fb' else b[2]]
        o.append(rod([(*a, 0.7), (*b, 0.7)], 6, 1))
    return o


@sculpt(cells=60, smooth=2)
def crow():  # sitting, 9 wide, 15 tall, on y = 0, looking to +z, tail behind
    return [melt([ball(0, 5, 0, 5, 0.95, 1, 1.05), ball(0, 10.8, 2, 3.9), rod([(0, 5.4, -3, 2.8), (0, 5, -7.4, 2.2), (0, 6, -11, 1.4)], 14, 5), lathe([(0.1, 0), (3, 0), (3.6, 2.4), (0.1, 3)], 24)] + [rod([(s * 3.8, 6.6, 1.4, 2.2), (s * 4.6, 4, -2, 2.1), (s * 3.6, 3.4, -6.4, 1)], 12, 5) for s in (1, -1)], 0.4, 4), rod([(0, 14, 1.6, 1.2), (0, 15.8, 0.4, 0.5)], 10, 3)]


@sculpt(cells=60, smooth=1)
def straw_tuft():  # a hand of straw, tied at the origin, spreading up to 11
    q = random.Random(5); o = [ball(0, 0, 0, 2.6)]
    for i in range(11):
        a = i * 2.4; r = 0.9 + 1.4 * (i % 3) / 2; t = 1.9
        o.append(rod([(math.sin(a) * 0.8, -0.5, math.cos(a) * 0.8, 1.1), (math.sin(a) * r * 1.2, 5, math.cos(a) * r * 0.9, 0.95), (math.sin(a) * r * t * 1.5, 9 + 2 * q.random(), math.cos(a) * r * t * 1.1, 0.6)], 8, 4))
    return o


@sculpt(cells=74, smooth=1)
def pinecone():  # 32 wide, 38 tall, stands on y = 0, scales curling up and out
    prof = [(0.1, 0), (8, 0), (11, 5), (11.4, 12), (9.6, 21), (6.6, 29), (3, 35), (0.1, 37)]; o = [lathe(prof, 40)]
    rows = 9
    for r in range(rows):
        t = r / (rows - 1); y = 2 + t * 31; R = 10.6 * math.sin(math.pi * min(1, 0.3 + 0.68 * t)) ** 0.8 * (1.06 - 0.2 * t); n = 9 if r < 5 else 7 if r < 7 else 5; k = 1 - 0.45 * t
        for i in range(n):
            a = (i + (r % 2) * 0.5) / n * TAU
            p = puff(smooth([(-3.2, -3), (-4, 1), (-2.2, 4.4), (0, 5.4), (2.2, 4.4), (4, 1), (3.2, -3)], 5), 1.5, 0.6, back=1.5)
            o.append(tf(p, lambda x, u, z, a=a, R=R, y=y, k=k: (lambda out, up: (math.cos(a) * x * k + math.sin(a) * out, up, -math.sin(a) * x * k + math.cos(a) * out))(R + (u * 0.62 + z * -0.75) * k + 0.4, y + (u * 0.75 + z * 0.62) * k)))
    return o


@sculpt(cells=60, smooth=2)
def bread():  # a round loaf with a cross cut, 18 wide, 10 tall
    return [tf(ball(0, 2.4, 0, 9, 1, 0.84, 1), lambda x, y, z: (x, max(y, 0) - (0.9 * math.exp(-(min(abs(x + z), abs(x - z)) / 0.9) ** 2) if y > 4 else 0), z))]
