"""St. Patrick's Day: clovers, a leprechaun's boots and feather, a cloud."""
from kit import *


def clover(n, R=10):  # puffy heart leaves round the middle, a groove down each, 20 wide, facing +z
    o = []
    for i in range(n):
        a = i / n * TAU + (0 if n == 3 else TAU / 8)
        h = smooth([(0, 0.6), (-3.4, 4.2), (-5, 7.6), (-3.4, 10.2), (-1, 10), (0, 8.8), (1, 10), (3.4, 10.2), (5, 7.6), (3.4, 4.2)], 5) if n == 3 else smooth([(0, 0.6), (-3, 3.8), (-4.6, 7.4), (-3.2, 10), (-0.9, 9.8), (0, 8.7), (0.9, 9.8), (3.2, 10), (4.6, 7.4), (3, 3.8)], 5)
        p = puff(h, 2.6, 0.55, back=0.8)
        o.append(tf(p, lambda x, y, z, a=a: ((x * math.cos(a) + y * math.sin(a)) * R / 10, (y * math.cos(a) - x * math.sin(a)) * R / 10, z - (0.8 * math.exp(-(x / 0.55) ** 2) if z > 0 and y < 8.6 else 0))))
    return o + [ball(0, 0, 0.8, 1.7, 1, 1, 0.9)]


@sculpt(cells=66, smooth=1)
def clover_three(): return clover(3)


@sculpt(cells=66, smooth=1)
def clover_four(): return clover(4)


@sculpt(cells=60, smooth=2)
def boot():  # a leprechaun's shoe: heel at the origin on y = 0, 22 long to +z, toe curled up
    return [melt([rod([(0, 4, 0, 5), (0, 3.8, 6, 5.2), (0, 3.6, 12, 4.6), (0, 5.4, 17.6, 3), (0, 9.4, 19.4, 2.1), (0, 11.2, 17.4, 1.7)], 20, 7), ball(0, 7, 0, 5.4, 1, 1.1, 1), lathe([(0.1, 0), (4.6, 0), (4.6, 3), (0.1, 3)], 24, at=(0, 0, -1))], 0.5, 4)]


@sculpt(cells=60, smooth=1)
def feather():  # stands on y = 0, 34 tall, leaning to +x, barbs in tufts, facing +z
    o = [puff([(x + 0.012 * y * y, y) for x, y in smooth([(-0.6, 0), (-3.8, 7), (-5.6, 14), (-4.4, 16), (-5.8, 21), (-4, 23.4), (-4, 28), (0, 34), (3.4, 29), (4.8, 23), (3.6, 21), (5.4, 14.6), (3.6, 13), (3.6, 7), (0.6, 0)], 3)], 1.9, 0.6, back=1.2)]
    return [tf(o[0], lambda x, y, z: (x, y, z - 0.5 * abs(math.sin((y - abs(x - 0.012 * y * y) * 0.9) * 1.1)) * (1 if z > 0 else 0))), rod([(0.012 * y * y, y, 1.2, 0.95 - y * 0.018) for y in (-3, 4, 11, 18, 25, 31)], 10, 4)]


@sculpt(cells=60, smooth=3)
def cloud_puff():  # a plump cloud, flat below on y = 0, 34 wide, 19 tall
    return [melt([ball(0, 9, 0, 9.4), ball(-9.4, 6, 1, 6.8), ball(9.6, 6.2, 0.6, 7), ball(-4.6, 11.6, 0.8, 6.4), ball(5.4, 11.8, -0.4, 6), ball(3.6, 5.4, 5, 6.2), ball(-5, 5.2, 4.6, 6), lathe([(0.1, 0), (12, 0), (13, 4), (0.1, 6)], 40, 1.15, 0.6)], 0.6, 6)]


@sculpt(cells=60, smooth=3)
def imp_head():  # a leprechaun's round head, 24 wide, with ears and a nose; the hat's rim sits at y = 5
    return [melt([ball(0, 0, 0, 11, 1.04, 1, 0.96)] + [rod([(s * 10, 0, -0.4, 2.6), (s * 13.4, 2.2, -1, 2), (s * 15.6, 5, -1.4, 0.8)], 14, 5) for s in (1, -1)], 0.55, 4), ball(0, -1, 11, 2.7)]


@sculpt(cells=60, smooth=2)
def full_beard():  # wraps a round chin of 11 mm, curls at the tip, 24 wide, from y = 0 down to -17
    o = [puff(smooth([(-11.4, 2), (-11, -5), (-7.6, -11), (-3, -14.6), (0.6, -17.4), (3.6, -14), (7.8, -10.8), (11, -5), (11.4, 2), (7.6, -1.6), (3.4, -3.6), (0, -3), (-3.4, -3.6), (-7.6, -1.6)], 5), 3.4, 0.6, back=5)]
    return [tf(o[0], lambda x, y, z: (x, y, z + math.sqrt(max(0, 121 - min(x * x, 120))) - (0 if z < 0 else 0.6 * abs(math.sin(x * 0.75 + math.sin(y * 0.35)))) - max(0, -y - 9) * 0.25))]


@sculpt(cells=60, smooth=2)
def curly_moustache():  # 20 wide, tips curling up, facing +z
    return [rod([(s * 0.6, 0, 1.6, 2.2), (s * 4, -0.8, 1.4, 2.6), (s * 7.6, 0, 0.6, 1.9), (s * 9.8, 2.6, -0.2, 1.4), (s * 8.6, 4.6, 0, 1)], 14, 6) for s in (1, -1)]
