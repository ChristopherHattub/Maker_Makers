"""New Year and birthdays: sweets, toppers and party things. y up, standing on y = 0 unless noted."""
from kit import *


@sculpt(cells=34, smooth=1)
def pompom():  # a woolly pompom around the origin, radius 5
    o = [ball(0, 0, 0, 4.2)]
    for i in range(64):
        y = 1 - 2 * (i + 0.5) / 64; r = math.sqrt(1 - y * y); a = i * 2.39996; o.append(ball(4 * r * math.cos(a), 4 * y, 4 * r * math.sin(a), 1.15))
    return o


@sculpt(cells=60, smooth=1)
def champagne():  # a bottle 44 mm tall, radius 7.6
    return [lathe([(0.1, 0), (6.4, 0), (7.6, 1.2), (7.6, 20), (6.6, 26), (3.6, 31.4), (3, 36), (3.1, 39), (4, 39.6), (4, 41.6), (3.2, 42.2), (3.1, 44), (0.1, 44)], 56, soft=3)]


@sculpt(cells=60, smooth=1)
def frosting_swirl():  # piped with a star nozzle: 20 mm wide, 19 tall
    pts, o = [], []
    for i in range(97):
        t = i / 96; a = t * TAU * 3.6; r = 6.6 * (1 - t) ** 0.8; pts.append((r * math.cos(a), 2.6 + 13.4 * t, r * math.sin(a), 3.5 * (1 - t) + 1.0))
    for k in range(5):  # five ridges running round the rope
        line = []
        for i, (x, y, z, w) in enumerate(pts):
            a = math.atan2(z, x) if x or z else 0; q = k / 5 * TAU + i * 0.16; line.append((x + math.cos(a) * math.cos(q) * w * 0.42, y + math.sin(q) * w * 0.42, z + math.sin(a) * math.cos(q) * w * 0.42, w * 0.56))
        o.append(rod(line, 10, 1))
    return o + [lathe([(8.8, 0), (8.6, 2), (5, 8), (2, 14), (0.1, 16)], 40), rod([(0, 15, 0, 1.4), (0.3, 17.4, 0, 0.8), (1, 19, 0, 0.3)], 10)]


@sculpt(cells=44, smooth=1)
def rosette():  # a piped star of cream, 10 mm wide, 7 tall
    b = lathe([(4.4, 0), (5, 1.4), (4.2, 3.6), (2, 5.8), (0.1, 7)], 70, wave=lambda a, y, r: r * (1 + 0.13 * math.cos(6 * a + y * 0.35)))
    return [b]


@sculpt(cells=48, smooth=1)
def cherry():  # 10 mm fruit; the stem is separate
    b = ball(0, 4.6, 0, 5)
    return [tf(b, lambda x, y, z: (x, y - 1.1 * math.exp(-(x * x + z * z) / 3) * (y > 5), z))]


@sculpt(cells=46, smooth=0)
def cherry_stem(): return rod([(0, 7, 0, 0.9), (0.6, 11, 0, 0.75), (2.6, 15.4, 0, 0.8), (3.6, 17, 0, 1.2)], 10)


@sculpt(cells=52, smooth=1)
def strawberry():  # tip up, 11 mm wide, 12 tall
    b = lathe([(3.6, 0), (5.4, 1.6), (5.4, 4), (3.8, 8.4), (1.6, 11.4), (0.1, 12.2)], 48, soft=4)
    for i in range(34):
        y = 1.6 + 9 * (i + 0.5) / 34; a = i * 2.39996
        def dent(x, yy, z, y=y, a=a):
            r = math.hypot(x, z) or 1; d = ((math.atan2(z, x) - a + math.pi) % TAU - math.pi) * r; k = 1 - 0.45 * math.exp(-(d * d + (yy - y) ** 2) / 0.35) / max(r, 2); return (x * k, yy, z * k)
        tf(b, dent)
    return [b]


@sculpt(cells=52, smooth=1)
def balloon():  # around x = 0, 14 mm wide, 18 tall with its knot at y = 0
    return [lathe([(0.1, 1), (1.2, 1.6), (4, 5), (6.8, 10), (6.6, 14), (4, 17.2), (0.1, 18)], 48, soft=4), lathe([(1.9, -0.6), (0.7, 1.6), (0.1, 2)], 24)]


@sculpt(cells=50, smooth=1)
def unicorn_horn():  # twisted, 7 mm wide at the foot, 22 tall
    b = lathe([(3.6, 0)] + [(3.6 * (1 - t / 24) + 0.25, 22 * t / 24) for t in range(1, 24)] + [(0.1, 22.2)], 60)
    return [tf(b, lambda x, y, z: (x * (1 + 0.13 * math.cos(math.atan2(z, x) + y * 1.35)), y, z * (1 + 0.13 * math.cos(math.atan2(z, x) + y * 1.35))))]


@sculpt(cells=60, smooth=2)
def llama_head():  # neck on y = 0, facing +z, 34 tall
    neck = rod([(0, -1, 0, 7), (0, 8, 0.4, 6.2), (0, 16, 1, 5.6), (0, 23, 2, 6.4)], 24, 6)
    ears = [rod([(s * 3.4, 27, 0.6, 2.2), (s * 4.6, 32, 0, 2), (s * 4, 36, 0.6, 0.9)], 12, 5) for s in (1, -1)]
    return [neck, ball(0, 23, 6.4, 4.6, 1, 0.86, 1.15), ball(0, 28.4, 2.4, 4.4, 1.05, 0.8, 0.9)] + ears


@sculpt(cells=60, smooth=2)
def donkey_head():  # neck on y = 0, facing +z, long ears
    ears = [rod([(s * 3, 24, 0, 2.4), (s * 5, 31, -0.6, 2.7), (s * 5.4, 37, 0, 1)], 12, 5, 0.6) for s in (1, -1)]
    return [rod([(0, -1, -1, 7), (0, 8, -0.4, 6.4), (0, 17, 1.6, 6.4), (0, 21, 2.6, 6)], 24, 6), rod([(0, 20.4, 3, 6), (0, 16.8, 9, 5), (0, 15, 12, 5.2)], 24, 5)] + ears


@sculpt(cells=60, smooth=2)
def dino_head():  # a friendly long-neck, neck on y = 0, facing +z
    return [rod([(0, -1, -2, 7.4), (0, 8, -1.6, 5.8), (0, 17, 0, 5), (0, 24, 1.8, 5.6)], 24, 6), ball(0, 25, 3, 6.6, 1, 0.9, 1), ball(0, 22.8, 9, 5, 1.1, 0.8, 1)]


@sculpt(cells=50, smooth=0)
def disco_ball():  # facets, radius 10 around the origin
    p = []
    for i in range(13):
        a = math.pi * i / 12; p.append((max(0.1, 10 * math.sin(a)), -10 * math.cos(a)))
    b = lathe(p, 24)
    return b


@sculpt(cells=52, smooth=1)
def lollipop():  # a swirl disc 16 mm wide facing +z, its middle at the origin; the stick is separate
    o = [ball(0, 0, 0, 7.6, 1, 1, 0.3)]
    pts = [(0.3 + 7 * t * math.cos(t * 15), 0.3 + 7 * t * math.sin(t * 15), 1.9 - 1.3 * t * t, 0.95) for t in [i / 90 for i in range(91)]]
    return o + [rod(pts, 8, 1)]


@sculpt(cells=50, smooth=1)
def macaron():  # 12 mm wide, 7 tall
    s = lambda y0, y1: lathe([(0.1, y0), (5, y0), (5.9, (y0 + y1) / 2 - 0.4), (5.4, y1 - 0.4), (3, y1), (0.1, y1)] if y1 > 5 else [(0.1, y0), (4.6, y0), (5.8, 1.6), (6, y1), (0.1, y1)], 44, soft=2)
    return [s(0, 2.7), lathe([(0.1, 2.4), (5.3, 2.4), (5.3, 4.2), (0.1, 4.2)], 40), s(4, 7)]
