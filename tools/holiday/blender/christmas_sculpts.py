from kit import *


# ---------------------------------------------------------------- trees: 30 mm in radius, 92 mm tall, on y = 0 (the trunk is separate)
def bough_tier(r, y0, h, lobes, turn=0.0, droop=2.4, point=0.55, sharp=1.0, top=0.16):
    """One skirt of boughs: scalloped at the rim, tips hanging lower than the gaps, closing towards the trunk."""
    def wave(a, y, q):
        t = max(0, min(1, (y - y0) / h)); c = abs(math.cos((a + turn) * lobes / 2)) ** sharp
        return q * (1 - 0.2 * (1 - c) * (1 - t) ** 0.7)
    o = lathe([(r * 0.3, y0 + r * 0.5), (r * 0.86, y0 + 0.9), (r, y0 + 0.4), (r * 1.01, y0 + 1.7), (r * 0.78, y0 + h * 0.24), (r * (top + 0.2), y0 + h * 0.72), (r * top, y0 + h)], 144, wave=wave, soft=6)
    rim = lambda a, y, q: q * (1 - 0.2 * (1 - abs(math.cos((a + turn) * lobes / 2)) ** sharp) * min(q / r, 1))
    c = lathe([(0.1, y0 - r * 0.98), (r * 0.9, y0 + 0.2), (r * 0.6, y0 + 3)], 144, wave=rim)  # closes the skirt from below at 45 degrees, so it prints without supports
    return tf(melt([o, c], 0.45, 0), lambda x, y, z: (x, y - droop * (abs(math.cos((math.atan2(x, z) + turn) * lobes / 2)) ** sharp) * (math.hypot(x, z) / r) ** 2.4, z))


@sculpt(cells=64, smooth=2)
def tree_classic(): return [bough_tier(30 - 5.6 * i, 4 + 17.5 * i, 28 - 2.2 * i, 9 - i, i * 0.35) for i in range(4)] + [lathe([(3.4, 60), (1.6, 88), (0.4, 92)], 24)]
@sculpt(cells=68, smooth=1)
def tree_pine(): return [bough_tier(30 - 3.7 * i, 4 + 11.4 * i, 20 - 1.0 * i, 11 - i, i * 0.6, 3.4, sharp=0.55) for i in range(7)] + [lathe([(3.4, 60), (1.6, 88), (0.4, 92)], 24)]


@sculpt(cells=60, smooth=2)
def tree_swirl():  # like soft ice cream, with a curled tip
    pts = []; n = 150; turns = 5.6
    for i in range(n + 1):
        t = i / n; a = TAU * turns * t; R = 21 * (1 - t) ** 0.92; y = 8.5 + 72 * t ** 0.93; pts.append((R * math.sin(a), y, R * math.cos(a), 8.6 * (1 - t) ** 0.62 + 1.6))
    return [rod(pts, 18, 0), lathe([(24, 1.5), (22, 16), (13, 44), (4, 74)], 48), rod([(0, 78, 0, 2.8), (0.6, 85, 0, 2), (3.4, 89.6, 0, 1.6), (6, 88, 0, 1.4)], 14)]


@sculpt(cells=60, smooth=3)
def tree_fluffy():  # a cartoon tree: piles of cotton balls
    o = [lathe([(22, 3), (19, 22), (13, 44), (7, 66), (2, 82)], 40)]
    for r, y, n, s in ((23, 9, 11, 7.6), (18.4, 24, 10, 7), (14, 38, 8, 6.4), (10, 51, 7, 5.6), (6.4, 63, 6, 4.8), (3, 73, 4, 4)):
        for i in range(n): a = TAU * (i + (y % 2) * 0.5) / n + y; o.append(ball(r * math.sin(a), y + 0.9 * math.sin(i * 2.4), r * math.cos(a), s, 1, 0.92, 1, 20))
    return o + [ball(0, 82, 0, 4.6)]


@sculpt(cells=60, smooth=1)
def tree_gnome():  # a tall crooked cone with folds, tip bent over
    p = spline([(0, 3, 0, 27), (0, 16, 0, 22.6), (0.8, 32, 0, 17), (3, 48, 0, 12), (4, 62, 0, 7.6), (1, 74, 0, 4.6), (-5, 82, 0, 3), (-10, 82, 0, 2)], 9); v = []
    n = len(p); q = [(x, y, z, r * (1 + 0.06 * math.sin(k * 0.92))) for k, (x, y, z, r) in enumerate(p)]
    return [rod(q[:-18], 48, 0, up=(0, 0, 1)) if False else rod([(a, b, c, d) for a, b, c, d in q], 48, 0)]


# ---------------------------------------------------------------- toppers and ornaments, facing +z, about 20 mm
@sculpt(cells=48, smooth=2)
def star_puffy():
    p = smooth(star(5, 10.6, 5.6), 1); return [puff(star(5, 10.8, 5.4), 4.4, 0.62, back=4.4)]


@sculpt(cells=56, smooth=1)
def snowflake_puffy():
    o = [ball(0, 0, 0, 3, 1, 1, 0.8)]
    for i in range(6):
        a = [rod([(0, 0, 0, 1.6), (0, 10, 0, 1.2)], 12, 0)] + [rod([(0, y, 0, 1.2), (s * l, y + l * 0.8, 0, 0.95)], 10, 0) for s in (-1, 1) for y, l in ((4, 2.6), (6.6, 2.2))] + [ball(0, 10.2, 0, 1.7)]
        o += [turn(q, 60 * i, 'Z') for q in a]
    return o


@sculpt(cells=60, smooth=2)
def angel():  # a little angel on a cone gown, 34 mm tall on y = 0; wings and halo separate
    g = lathe([(10.6, 0), (10, 2), (7, 11), (4.2, 18), (2.4, 21)], 72, wave=lambda a, y, r: r * (1 + 0.05 * math.sin(a * 9) * max(0, 1 - y / 14)), soft=5)
    return [g, rod([(-3.4, 17, 0.6, 2.2), (-5.6, 12.4, 4, 2), (-1, 12, 6.6, 1.7)], 14), rod([(3.4, 17, 0.6, 2.2), (5.6, 12.4, 4, 2), (1, 12, 6.6, 1.7)], 14)]


@sculpt(cells=52, smooth=1)
def angel_wings():  # flat against the back, feather tips down
    o = []
    for s in (-1, 1):
        for i, (l, a) in enumerate(((13.5, 62), (13, 40), (11.4, 18), (9.4, -6), (7, -30))):
            f = puff(smooth([(0, -1.4), (l * 0.6, -2.4), (l, 0), (l * 0.6, 2.4), (0, 1.4)], 5), 1.6 + 0.12 * i, 0.5, back=1); o.append(turn(f, a if s > 0 else 180 - a, 'Z'))
    return [move(q, 0, 16, 0) for q in o] + [ball(0, 16, 0, 2.6, 1.6, 1, 0.7)]


@sculpt(cells=48, smooth=2)
def bell():  # stands on y = 0, 18 mm tall
    return [lathe([(8.8, 0), (9.2, 0.8), (8.6, 2.2), (6.6, 6), (5.8, 11), (4, 14.6), (0.1, 15.6)], 48, soft=5), rod([(-1.7, 15, 0, 1), (-1.7, 17.6, 0, 1), (0, 19, 0, 1), (1.7, 17.6, 0, 1), (1.7, 15, 0, 1)], 12)]


@sculpt(cells=52, smooth=1)
def ginger_man():  # lying in the xy plane, 20 mm tall
    o = [(0, 10), (2.9, 9), (3.9, 6), (2.6, 3.2), (4.4, 3), (7.6, 4), (9, 2), (7.4, 0.2), (3.8, -0.8), (3.8, -3.4), (6.4, -7), (5.4, -9.4), (2.8, -9.2), (0, -5.4)]
    return puff(smooth(o + [(-x, y) for x, y in o[1:-1][::-1]], 4), 2.2, 0.32, back=0.6)


@sculpt(cells=52, smooth=1)
def stocking():
    p = smooth([(-3.8, 10), (3.8, 10), (3.6, 1), (6, -3.6), (8.6, -6), (7.6, -9.4), (2.4, -10), (-3.2, -7), (-4, -2)], 5); return puff(p, 3.2, 0.4, back=0.8)


@sculpt(cells=52, smooth=2)
def reindeer():  # a head to stick on things, 20 mm with the antlers
    o = [ball(0, 0, 0.4, 5.4, 1, 1.05, 0.7), ball(0, -3.6, 2.6, 3.4, 1.1, 0.9, 0.8)]
    for s in (-1, 1):
        o += [turn(ball(s * 6.4, 1.6, 0, 2.6, 1.2, 0.6, 0.5), 0), rod([(s * 2.2, 4, 0, 1), (s * 3.8, 7.4, 0.2, 0.95), (s * 4.6, 11, 0.4, 0.7)], 10), rod([(s * 3.6, 7, 0.2, 0.8), (s * 6.8, 9.2, 0.4, 0.7)], 10, 0), rod([(s * 3.2, 6, 0.2, 0.8), (s * 0.9, 9, 0.4, 0.7)], 10, 0)]
    return o


# ---------------------------------------------------------------- snowman
@sculpt(cells=52, smooth=2)
def snowball():  # radius 10, packed by hand, flat patches and lumps
    return ripple(ripple(ball(0, 0, 0, 10), 0.75, 7, 3), 0.3, 2.6, 8)


@sculpt(cells=56, smooth=4)
def snow_mound():  # 60 mm wide, 6 mm tall
    o = [lathe([(29, 0), (27, 2.4), (20, 4.6), (0.1, 6)], 60)] + [ball(25 * math.sin(a), 0.6, 25 * math.cos(a), 5 + 1.6 * math.sin(a * 3), 1.2, 0.7, 1.2, 20) for a in [TAU * i / 13 for i in range(13)]]
    return [tf(q, lambda x, y, z: (x, max(y, 0), z)) for q in o]


@sculpt(cells=52, smooth=1)
def twig():  # an arm along +x, 24 mm long, bark and three fingers, rising
    o = [rod([(-3, -1.6, 0, 1.7), (7, 3, 0, 1.5), (15, 9, 0, 1.4)], 9), rod([(14.6, 8.8, 0, 1.3), (17, 14, 0, 1), (17.4, 18, 0.2, 0.9)], 9), rod([(14.6, 8.8, 0, 1.3), (20, 12, 0, 1), (23.6, 15.6, 0, 0.9)], 9), rod([(8.6, 4.2, 0, 1.2), (12.4, 3.6, 0.6, 1), (15.4, 5.6, 1, 0.85)], 9)]
    return [ripple(q, 0.5, 2.2) for q in o]


@sculpt(cells=36, smooth=1)
def carrot():  # along +z, 13 mm long, base at z = 0
    o = lathe([(2.7, -2), (2.8, 0), (2.5, 3), (1.8, 7), (0.9, 11), (0.3, 13)], 30, wave=lambda a, y, r: r * (1 + 0.05 * math.sin(y * 3)), soft=4)
    return tf(o, lambda x, y, z: (x, -z + 0.012 * y * y, y))


@sculpt(cells=60, smooth=1)
def scarf():  # wraps a neck of radius 8 at y = 0, tails hanging to the front left
    n = 90; pts = [(9.2 * math.sin(TAU * i / n), 0.5 * math.sin(TAU * i / n * 2), 9.2 * math.cos(TAU * i / n)) for i in range(n)]
    o = lathe([(7.2, -2.6), (10.4, -2.4), (11.4, 0), (10.4, 2.4), (7.2, 2.6)], 96, wave=lambda a, y, r: r + (0.35 * math.sin(a * 30 + y) if r > 9 else 0), soft=4)
    tails = []
    for x, l, d, dz in ((5.4, 17, 9, 0), (2.4, 12, -4, 0.8)):
        t = prism([(-2.7, 1), (2.7, 1), (3.1, -l), (-3.1, -l)], -0.9, 1.1, 0.5); fr = [prism([(-3 + k * 1.3, -l + 0.4), (-2.1 + k * 1.3, -l + 0.4), (-2.1 + k * 1.3, -l - 2.4), (-3 + k * 1.3, -l - 2.4)], -0.6, 0.8, 0.3) for k in range(5)]
        for q in [t] + fr: tails.append(tf(turn(q, d, 'Z'), lambda a, b, c: (a + x, b, c + 9.4 + dz + 0.06 * min(b + 2, 0) * -1 * 1.2)))
    return [o, ball(4.2, 0, 9.8, 3.4, 1.1, 1, 0.7)] + tails


@sculpt(cells=56, smooth=1)
def broom():  # stands on y = 0, 52 mm tall
    return [rod([(0, 8, 0, 1.6), (0.4, 28, 0, 1.5), (0, 50, 0, 1.6)], 12), lathe([(6.4, 0), (6, 4), (4.4, 9), (2.6, 14), (1.8, 16.6)], 90, 1, 0.7, wave=lambda a, y, r: r * (1 + 0.09 * math.sin(a * 17 + y * 0.25)), soft=4), lathe([(4, 10.4), (4.3, 11.2), (3.7, 12)], 30, 1, 0.75)]


@sculpt(cells=48, smooth=2)
def robin():  # a round little bird, 13 mm tall, sitting on y = 0
    return [ball(0, 5.6, 0, 5.6, 1, 1, 1.05), ball(0, 10, 1.2, 3.9), rod([(0, 5.6, -4, 2.4), (0, 7, -9.6, 1.4)], 14, 0, 0.6, (0, 1, 0)), rod([(0, 9.8, 4.4, 1.3), (0, 9.6, 7, 0.4)], 12, 0), ball(-4.8, 5.8, -1, 3.4, 0.5, 0.9, 1.3), ball(4.8, 5.8, -1, 3.4, 0.5, 0.9, 1.3)]


@sculpt(cells=44, smooth=2)
def mitten():  # pointing up, 11 mm tall, cuff at y = 0
    return [ball(0, 6, 0, 4, 1, 1.25, 0.75), ball(3.6, 4.6, 0, 1.9, 1, 1.3, 0.9), lathe([(3.4, -1.4), (3.7, 0), (3.4, 2)], 30, 1, 0.85)]


# ---------------------------------------------------------------- nutcracker and gingerbread
@sculpt(cells=56, smooth=2)
def soldier_coat():  # a stout wooden soldier's body with a skirted coat, y = 0 .. 40, 18 mm half width at the shoulders
    b = lathe([(15.6, 0), (15.9, 1.5), (14, 9), (11.6, 17), (12.4, 26), (14.6, 34), (13.6, 38.6), (10, 40)], 72, 1.12, 0.82, soft=5)
    return [b] + [ball(s * 14.6, 35.6, 0, 5, 1.05, 0.95, 1) for s in (-1, 1)]


@sculpt(cells=48, smooth=1)
def beard():  # hangs from y = 0 down 16 mm, 16 mm wide, flat behind, growing to +z
    o = [puff(smooth([(-8, 0), (-8.4, -5), (-5.4, -12), (0, -17), (5.4, -12), (8.4, -5), (8, 0)], 6), 3.4, 0.45, back=0.4)]
    for i in range(7):
        x = -7.2 + i * 2.4; l = 15 - abs(x) * 1.25; o.append(rod([(x, -0.6, 2.2, 1.3), (x * 0.86, -l * 0.55, 3, 1.4), (x * 0.4, -l - 0.6, 1.5, 0.9)], 10))
    return o


@sculpt(cells=44, smooth=1)
def moustache():  # 18 mm wide, curled up at the ends
    h = [rod([(0, 0, 0.8, 1.6), (s * 3.4, -0.9, 1, 2), (s * 6.8, 0.4, 0.7, 1.4), (s * 9, 2.8, 0.4, 0.8), (s * 8, 4, 0.3, 0.7)], 12) for s in (-1, 1)]
    return h


@sculpt(cells=56, smooth=1)
def hat_shako():  # a tall soldier's hat on a crown 10 mm in radius: flared, with a peak in front
    return [lathe([(10, -2), (10.2, 0), (10.6, 10), (11.8, 21), (12, 22.4), (11, 23.4), (0.1, 23.8)], 60), tf(lathe([(6, 0.2), (13.6, 0), (15.4, 0.6), (13.6, 1.5), (6, 2)], 60), lambda x, y, z: (x * 0.86, y - 0.05 * max(0, z - 6) ** 1.6, z if z > 0 else z * 0.55))]


@sculpt(cells=56, smooth=4)
def hat_bearskin():  # a guard's fur hat
    return [ripple(lathe([(10, -2), (11.6, 1), (12.6, 10), (12.2, 20), (9, 26), (0.1, 28)], 70, soft=5), 1.5, 3.2)]
