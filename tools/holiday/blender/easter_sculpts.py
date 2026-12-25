"""Easter and spring: bunny parts, a nest, butterfly bodies."""
from kit import *


@sculpt(cells=60, smooth=3)
def bunny_body():  # sits on y = 0, about 34 wide and 32 tall, facing +z
    haunch = [ball(s * 11.4, 8, 3, 7.6, 0.8, 1, 1.25) for s in (1, -1)]
    return [melt([lathe([(0.1, 0), (13, 0), (16.4, 4), (16.2, 10), (13.4, 18), (10.4, 26), (8, 31), (0.1, 33)], 48, 1, 0.9, soft=4)] + haunch, 0.7, 6)]


@sculpt(cells=60, smooth=3)
def bunny_head():  # around the origin, about 37 wide, 32 tall, with cheeks, a muzzle and a forelock
    m = melt([ball(0, 0, 0, 16.4, 1.08, 0.95, 0.94)] + [ball(s * 6.2, -4.6, 5, 9.4, 1.16, 0.88, 1) for s in (1, -1)] + [ball(s * 2.2, -4.6, 12.4, 4.4, 1.1, 0.9, 0.9) for s in (1, -1)], 0.7, 22)
    lock = [rod([(x, 13, 3, 2.2), (x * 1.5, 16.6, 4.4, 2.2), (x * 2 + 1, 18.6, 6.8, 0.9)], 12, 5) for x in (-2.4, 0, 2.2)]
    return [m] + lock


@sculpt(cells=60, smooth=2)
def bunny_ear():  # stands on y = 0, 36 tall, hollow towards +z
    e = puff(smooth([(-3, -2), (-5.4, 8), (-6.2, 20), (-4.4, 31), (0, 37), (4.4, 31), (6.2, 20), (5.4, 8), (3, -2)], 6), 3.4, 0.5, back=3.2)
    return [tf(e, lambda x, y, z: (x, y, z - 2.6 * max(0, z) / 3.4 * max(0, 1 - (x / 4.4) ** 2) * (3 < y < 34)))]


@sculpt(cells=56, smooth=2)
def paw():  # a hind foot, sole towards +z, heel at the origin, 13 wide and 16 tall
    return [melt([ball(0, 5.6, 2, 6.2, 0.94, 1, 1.1), ball(-3.4, 11, 2.6, 3.2), ball(0, 12, 2.8, 3.3), ball(3.4, 11, 2.6, 3.2)], 0.5, 4)]


@sculpt(cells=60, smooth=0)
def nest():  # woven twigs: a ring 50 mm wide, 12 tall, open in the middle, stands on y = 0
    o = [lathe([(17, 0), (24.6, 0), (26, 4), (24, 9), (20.4, 10), (18, 6)] + [(17, 0)], 60)]
    import random; q = random.Random(4)
    for i in range(46):
        a = i / 46 * TAU * 3 + q.random(); r = 21.5 + 4 * q.random(); y = 1.6 + 8.4 * q.random(); l = 0.55 + 0.3 * q.random(); tilt = (q.random() - 0.5) * 5
        o.append(rod([(math.sin(a + (t - 0.5) * l) * (r + (t - 0.5) ** 2 * 5), y + tilt * (t - 0.5), math.cos(a + (t - 0.5) * l) * (r + (t - 0.5) ** 2 * 5), 1.05) for t in (0, 0.33, 0.66, 1)], 8, 3))
    return o


@sculpt(cells=60, smooth=1)
def grass_ring():  # blades round a nest: 46 wide, up to 13 tall, stands on y = 0
    o = [lathe([(13, 0), (21, 0), (20, 4), (14, 4)] + [(13, 0)], 48)]
    for i in range(40):
        a = i / 40 * TAU; h = 8 + 5 * abs(math.sin(i * 2.4)); r = 18.6 + 2 * (i % 2); d = 0.22 * math.sin(i * 1.7)
        o.append(rod([(math.sin(a) * r, 0.5, math.cos(a) * r, 2), (math.sin(a + d * 0.5) * (r + 0.7), h * 0.6, math.cos(a + d * 0.5) * (r + 0.7), 1.5), (math.sin(a + d) * (r + 2), h, math.cos(a + d) * (r + 2), 0.5)], 8, 4))
    return o


@sculpt(cells=60, smooth=2)
def butterfly_body():  # lies along y, 40 long, head up, facing +z
    return [melt([ball(0, 15.6, 1, 4.6)] + [ball(0, 11 - i * 3.6, 0.6, r, 0.95, 0.8, 1) for i, r in enumerate((3.6, 3.7, 3.5, 3.2, 2.9, 2.5, 2.1, 1.7))], 0.5, 2)]


@sculpt(cells=60, smooth=3)
def chick_head():  # around the origin, about 35 wide and 40 tall with its tuft, soft cheeks
    m = melt([ball(0, 0, 0, 17, 1, 0.95, 0.93)] + [ball(s * 7.4, -5, 5.6, 9.2, 1.1, 0.9, 1) for s in (1, -1)], 0.7, 18)
    return [m] + [rod([(x * 0.4, 13.6, 0, 3), (x, 18.6, 0.4, 2.3), (x * 1.7 + 0.6, 22.4 - abs(x) * 0.6, 1.6, 0.9)], 14, 6) for x in (-3.6, 0, 3.6)]


@sculpt(cells=56, smooth=2)
def beak():  # a little open beak, 7 wide, pointing to +z, its back at z = 0
    up = puff(smooth([(-3.6, 0), (-2.6, 3.4), (0, 6.6), (2.6, 3.4), (3.6, 0), (0, -2)], 5), 2.6, 0.6, back=0.8)
    low = puff(smooth([(-2.6, 0), (-1.8, 2.6), (0, 4.4), (1.8, 2.6), (2.6, 0), (0, -1.6)], 5), 1.2, 0.6, back=1.4)
    return [tf(up, lambda x, y, z: (x, z + 0.4 - 0.05 * y * y, y)), tf(low, lambda x, y, z: (x, z - 1.7 - 0.12 * y, y))]


@sculpt(cells=56, smooth=2)
def bill():  # a duck's bill, 12 wide, a smile in it, pointing to +z
    up = puff(smooth([(-4, 0), (-5.6, 3.8), (-3.6, 7.2), (0, 8), (3.6, 7.2), (5.6, 3.8), (4, 0), (0, -2)], 6), 2.6, 0.55, back=0.7)
    low = puff(smooth([(-3.4, 0), (-4.2, 3.2), (-2.6, 5.6), (0, 6.2), (2.6, 5.6), (4.2, 3.2), (3.4, 0), (0, -2)], 6), 1, 0.6, back=1.5)
    return [tf(up, lambda x, y, z: (x, z + 0.3 + 0.07 * max(0, y - 3) ** 2, y)), tf(low, lambda x, y, z: (x, z - 1.8, y))]


@sculpt(cells=60, smooth=2)
def wing():  # a stubby wing with three feather tips, root at the origin, 17 long to +x, waving up
    return [melt([rod([(0, 0, 0, 5), (6, 3, 0.6, 5.4), (11, 7.4, 1, 4)], 20, 6)] + [rod([(8, 4 + i * 1.6, 1, 3.2), (13 - i * 1.6, 5.4 + i * 3.6, 1.2, 2.6), (15.4 - i * 2.6, 6.4 + i * 4.8, 1.4, 1.5)], 14, 5) for i in range(3)], 0.6, 5)]


@sculpt(cells=60, smooth=1)
def basket():  # a little woven basket, 15 wide and 9 tall, filled to the rim, with no handle; stands on y = 0
    o = [lathe([(0.1, 0), (5.6, 0), (7, 4.4), (7.4, 7.6), (0.1, 7.6)], 40)]
    for r in range(4):
        n = 20; y = 1.2 + r * 1.9; R = 5.7 + 1.5 * min(1, y / 5.4)
        o.append(rod([(math.sin(i / 80 * TAU) * (R + 0.55 * math.cos(i / 80 * TAU * 10 + r * math.pi)), y, math.cos(i / 80 * TAU) * (R + 0.55 * math.cos(i / 80 * TAU * 10 + r * math.pi)), 0.95) for i in range(81)], 8, 1))
    for q in (0, 1):
        o.append(rod([(math.sin(i / 120 * TAU) * (7.3 + 0.7 * math.cos(i / 120 * TAU * 11 + q * math.pi)), 7.9 + 0.7 * math.sin(i / 120 * TAU * 11 + q * math.pi), math.cos(i / 120 * TAU) * (7.3 + 0.7 * math.cos(i / 120 * TAU * 11 + q * math.pi)), 0.85) for i in range(121)], 8, 1))
    return o
