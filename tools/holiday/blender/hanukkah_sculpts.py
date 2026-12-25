"""Hanukkah: things on dreidels, coins and menorahs. About 20 mm, y up, facing +z."""
from kit import *


@sculpt(cells=52, smooth=1)
def oil_jug():  # a little jug of oil, 24 mm tall, stands on y = 0
    b = lathe([(5, 0), (6.4, 1.6), (8.8, 7), (8.4, 11.6), (4.6, 16), (3, 18.4), (3.2, 20.6), (4.8, 22.6), (4.6, 23.6), (0.1, 23.8)], 48, soft=5)
    return [b, rod([(3, 20.4, 0, 1.2), (8.2, 20.2, 0, 1.2), (10.2, 15.4, 0, 1.2), (8, 10.4, 0, 1.2)], 12)]


@sculpt(cells=52, smooth=2)
def donut_round():  # a jelly donut, 20 mm wide, 11 tall, stands on y = 0
    return [ripple(lathe([(0.1, 0), (6.4, 0), (9.4, 2.8), (10, 5.6), (8.6, 9), (5, 10.8), (0.1, 11)], 60, soft=5), 0.35, 5, 3)]


@sculpt(cells=60, smooth=1)
def donut_icing():  # sugar glaze with drips over the donut
    top = lathe([(0.1, 5.2), (9.9, 5.2), (10.5, 6), (9.2, 9.6), (5.2, 11.6), (0.1, 11.9)], 64, soft=4)
    return [tf(top, lambda x, y, z: (x, y if y > 5.9 else 5.4 + 1.6 * math.sin(math.atan2(x, z) * 7) * (math.hypot(x, z) > 6), z))]


@sculpt(cells=60, smooth=1)
def dove():  # a dove with an olive twig, seen from the side, 20 mm wide
    body = puff(smooth([(-9.5, 1), (-5, 3), (-1, 3.4), (3, 5.6), (6, 6.4), (8, 5), (10.4, 4), (8, 2.8), (6.4, -1), (2.4, -4.4), (-3, -4), (-6, -1.6), (-10.4, -3.4), (-11, -1)], 5), 4, 0.45, back=0.6)
    wing = move(puff(smooth([(3, 1), (1.6, 6), (-2.4, 11), (-8, 13), (-6.6, 9.6), (-9.4, 9), (-6.6, 6.4), (-8, 5), (-4, 2), (-1, -1)], 5), 2.4, 0.45, back=0.6), 0, 0, 2.2)
    return [body, wing]


@sculpt(cells=56, smooth=1)
def star_david():  # a woven star, 20 mm, lying in the xy plane
    o = []
    for s in (1, -1):
        p = [(10 * math.sin(TAU * i / 3) , s * 10 * math.cos(TAU * i / 3)) for i in range(3)]
        for i in range(3):
            a, b = p[i], p[(i + 1) % 3]; o.append(rod([(a[0], a[1], 0.6, 1.5), ((a[0] * 2 + b[0]) / 3, (a[1] * 2 + b[1]) / 3, 0.6 + 0.9 * s, 1.5), ((a[0] + b[0] * 2) / 3, (a[1] + b[1] * 2) / 3, 0.6 - 0.9 * s, 1.5), (b[0], b[1], 0.6, 1.5)], 14))
    return o


@sculpt(cells=52, smooth=1)
def candle_twist():  # a twisted candle, 30 mm tall, radius 4, y = 0 up
    n = 40; o = []
    for k in range(3):
        o.append(rod([(1.7 * math.cos(TAU * (k / 3 + i / n * 1.6)), 30 * i / n, 1.7 * math.sin(TAU * (k / 3 + i / n * 1.6)), 2.1) for i in range(n + 1)], 14, 0))
    return o
