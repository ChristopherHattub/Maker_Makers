from kit import *

# Things several holidays use. Hats sit with their rim on y = 0 and fit a crown about 10 mm in radius.


# ---------------------------------------------------------------- hats
@sculpt(cells=52, smooth=2)
def hat_top():
    return [lathe([(9.6, -1.5), (9.7, 1), (9.2, 6), (9.9, 13), (10.8, 17), (10.4, 18.4), (0.1, 18.6)], 60), lathe([(9, -1.2), (15.6, -0.7), (16.8, 0.6), (16.2, 1.7), (13, 1.2), (9.6, 1.4), (6, 1.6)], 60, 1, 0.96)]


@sculpt(cells=56, smooth=2)
def hat_santa():  # a floppy tip falling to the side; fur and pompom are separate
    return rod([(0, -3, 0, 9.6), (0, 3, 0, 9.4), (0.6, 9, 0, 7.8), (3, 14.6, 0, 5.8), (7.4, 17, 0.4, 4.4), (12, 14.6, 1, 3.4), (14.4, 9.6, 1.6, 2.6)], 40, 10)


@sculpt(cells=52, smooth=5)
def hat_fur():  # the rolled fur edge of the Santa hat, with tufts
    o = [ball(10 * math.sin(a), 0.4 + 0.3 * math.sin(a * 5), 10 * math.cos(a), 2.9 + 0.35 * math.sin(a * 7)) for a in [TAU * i / 22 for i in range(22)]]
    return o + [lathe([(9, -2), (10.6, 0), (9, 2.4)], 40)]


@sculpt(cells=30, smooth=1)
def fur_ball(): return ripple(ball(0, 0, 0, 4), 1.5, 2.2)


@sculpt(cells=52, smooth=2)
def hat_leprechaun():
    return [lathe([(9.8, -1.5), (9.9, 1), (9.2, 6), (8.6, 12), (8.3, 15.4), (7.4, 16.6), (0.1, 16.8)], 60), lathe([(9, -1), (14.6, -0.4), (16.6, 1.8), (16.9, 3.4), (15.6, 3.2), (13, 1.5), (9.6, 1.4), (6, 1.6)], 60)]


@sculpt(cells=52, smooth=2)
def hat_pilgrim():
    return [lathe([(10, -1.5), (10, 1), (8.8, 8), (7.4, 15), (6.8, 16.6), (0.1, 16.8)], 60), lathe([(9, -1), (16.4, -0.5), (17.2, 0.5), (16.4, 1.4), (9.6, 1.4), (6, 1.6)], 60)]


@sculpt(cells=56, smooth=3)
def hat_straw():  # frayed, slightly wavy brim and a dented top
    b = lathe([(9, -1), (15, -0.8), (18, -0.2), (18.4, 0.7), (14, 1), (9, 1.6), (6, 1.8)], 90, wave=lambda a, y, r: r * (1 + (0.035 * math.sin(a * 23) + 0.02 * math.sin(a * 9)) * (r > 14)))
    tf(b, lambda x, y, z: (x, y + 1.1 * math.sin(math.atan2(x, z) * 3 + 0.6) * max(0, (math.hypot(x, z) - 9) / 9), z))
    return [ripple(lathe([(9.8, -1.5), (9.8, 1), (9, 6), (8.6, 11), (7.4, 13.6), (4, 13.2), (0.1, 12.2)], 60), 0.5, 5), b]


@sculpt(cells=56, smooth=3)
def hat_cowboy():
    b = lathe([(8, -1), (15, -0.8), (19, -0.2), (19.4, 0.7), (14, 1), (9, 1.6), (6, 1.8)], 72, 1, 0.85)
    tf(b, lambda x, y, z: (x, y + 0.028 * max(0, abs(x) - 8) ** 2, z))
    c = lathe([(9.6, -1.5), (9.6, 1), (8.8, 6), (8.2, 10.6), (6.4, 13.2), (0.1, 13.6)], 60, 1, 0.92)
    tf(c, lambda x, y, z: (x, y - max(0, y - 7) * 0.55 * math.exp(-(x / 2.6) ** 2), z))
    return [c, b]


@sculpt(cells=52, smooth=2)
def hat_flat():  # a flat boater
    return [lathe([(9.8, -1.5), (9.8, 6.4), (9.2, 7.2), (0.1, 7.4)], 60), lathe([(9, -1), (15.6, -0.8), (16.4, 0), (15.6, 0.9), (6, 1.4)], 60)]


# ---------------------------------------------------------------- flowers and leaves: facing +z, about 20 mm across
@sculpt(cells=56, smooth=1)
def rose():
    o = [ball(0, 0, -0.6, 7.6, 1, 1, 0.5)]
    for ring, (n, r, w, h, tilt) in enumerate([(5, 7.2, 8.4, 3.6, 0.5), (5, 5, 7, 5.4, 0.28), (3, 2.7, 5, 6.8, 0.12)]):
        for i in range(n):
            a = TAU * (i + ring * 0.5) / n
            p = puff(circle(w * 0.52, 26, 0, 0, w * 0.46), 1.2, 0.4, back=1.2)
            tf(p, lambda x, y, z: (x, z + 0.05 * x * x * -1 + 0.9 * max(0, y / (w * 0.4)) ** 2, y))  # stands up, cupped, lip rolled out
            tf(p, lambda x, y, z: (x, y + r + z * tilt, z + h * 0.62))
            o.append(outward(turn(p, math.degrees(a), 'Z')))
    return o + [ball(0, 0, 4.4, 2.3, 1, 1, 1.3)]


def flowerhead(n, r, w, lift, base=2.4, rows=1, tip=0.0):
    o = []
    for q in range(rows):
        for i in range(n):
            a = 360 * (i + q * 0.5) / n; R = r * (1 - q * 0.22)
            pts = smooth([(0, -w * 0.18), (R * 0.45, -w * 0.5), (R * 0.85, -w * 0.4), (R * (1 + tip), 0), (R * 0.85, w * 0.4), (R * 0.45, w * 0.5), (0, w * 0.18)], 4)
            p = puff(pts, 1.4, 0.45, back=1.0); tf(p, lambda x, y, z: (x, y, z + lift * (x / R) ** 2 + q * 1.3 - 0.12 * max(0, 1 - (y / w * 3) ** 2)))
            o.append(turn(p, a, 'Z'))
    return o + [ball(0, 0, 0.4, base, 1, 1, 0.7)]


@sculpt(cells=48, smooth=1)
def daisy(): return flowerhead(9, 10, 5.4, 1.6)
@sculpt(cells=56, smooth=1)
def sunflower(): return flowerhead(14, 11, 4.6, 1.2, 5, 2, 0.06)
@sculpt(cells=48, smooth=1)
def blossom(): return flowerhead(5, 9.6, 9, 2.2)


@sculpt(cells=44, smooth=2)
def tulip():  # upright, 13 mm tall, stem end at y = 0
    o = [lathe([(1.4, 0), (4.4, 2), (5.4, 6), (4.6, 10), (2, 11)], 40, soft=5)]
    for i in range(6):
        p = puff(smooth([(-1.6, 0), (-3.9, 4.6), (-2.9, 9.6), (0, 13.4), (2.9, 9.6), (3.9, 4.6), (1.6, 0)], 5), 1, 0.4, back=1); R = 5 if i % 2 else 5.5
        tf(p, lambda x, y, z: (x, y, z + math.sqrt(max(R * R - x * x, 1)) * (0.42 + 0.58 * math.sin(min(y / 6.5, 1.45) * 1.5))))
        o.append(turn(p, 60 * i, 'Y'))
    return o


def veined(outline, ribs, thick=1.5, bend=0.02, back=1.0):
    p = puff(outline, thick, 0.5, back=back); v = [rod([(*a, thick * 0.75, 0.75), (*b, thick * 0.6, 0.35)], 8, 0) for a, b in ribs]
    return [tf(q, lambda x, y, z: (x, y, z + bend * x * x)) for q in [p] + v]


@sculpt(cells=44, smooth=1)
def leaf_plain():  # stalk end at the origin, 20 mm long along +y
    return veined(smooth([(0, 0), (-4.4, 4.6), (-5.4, 10), (-3, 16), (0, 21), (3, 16), (5.4, 10), (4.4, 4.6)], 5), [((0, 0), (0, 19))] + [((0, y), (s * 3.6, y + 4)) for s in (-1, 1) for y in (4, 8, 12)])


@sculpt(cells=52, smooth=1)
def leaf_maple():
    h = [(0, 0), (1.4, 3.6), (6.4, 1.6), (6, 4), (11.6, 7.4), (9.2, 8.8), (10.2, 13), (6.8, 12), (4.6, 10.4), (5.6, 16.4), (3.2, 15.4), (0, 21)]
    return veined(h + [(-x, y) for x, y in h[1:-1][::-1]], [((0, -2.4), (0, 19)), ((0, 3.4), (8.8, 11.4)), ((0, 3.4), (-8.8, 11.4)), ((0, 2.4), (5.2, 2.6)), ((0, 2.4), (-5.2, 2.6))], bend=0.012)


@sculpt(cells=52, smooth=1)
def leaf_oak():
    h = [(0, 0), (1.6, 3), (4.6, 3.4), (4.4, 6), (2.8, 7), (6.6, 8.4), (7, 11.6), (3.6, 12), (5.8, 14.4), (5, 17.4), (2.8, 17), (2.2, 20), (0, 21)]
    return veined(smooth(h + [(-x, y) for x, y in h[1:-1][::-1]], 3), [((0, -2.4), (0, 18.6))] + [((0, y), (s * x, y + 3)) for s in (-1, 1) for x, y in ((3.4, 2), (5, 7), (4.4, 12))], bend=0.012)


@sculpt(cells=48, smooth=1)
def leaf_holly():
    h = [(0, 0), (4.6, 0.6), (3.4, 4), (7, 6.4), (4.2, 9), (6.6, 12.8), (3, 14), (3.4, 18), (0, 21)]
    return veined(h + [(-x, y) for x, y in h[1:-1][::-1]], [((0, 0), (0, 19))] + [((0, y), (s * 3.6, y + 2)) for s in (-1, 1) for y in (4, 10)], bend=0.03)


# ---------------------------------------------------------------- bows, gifts, candles
@sculpt(cells=56, smooth=2)
def bow():  # 26 mm wide, flat behind, with two tails
    o = []
    for s in (-1, 1):
        l = puff(smooth([(0, -1.2), (5, -4.6), (11.4, -5.6), (13.2, 0), (11.4, 5.6), (5, 4.6), (0, 1.2)], 5), 4.4, 0.5, back=0.6); pit = ball(8.6, 0, 4.8, 3.2, 1.2, 0.8, 0.9)
        cut(l, pit); t = prism([(0, 0), (3, 0.6), (8, -9.4), (5.8, -8.6), (4.4, -10.8)], -0.6, 1.6, 0.5)
        for q in (l, t): o.append(q if s > 0 else mirrored(q)); 
        if s < 0: bpy.data.objects.remove(l); bpy.data.objects.remove(t)
    return o + [ball(0, 0, 1.6, 2.9, 1, 1.1, 0.95)]


@sculpt(cells=48, smooth=1)
def gift():  # 16 mm box with a lid; ribbon and bow go on top
    return [box(-7.4, 0, -7.4, 7.4, 11, 7.4, 0.8), box(-8.2, 9.4, -8.2, 8.2, 13.6, 8.2, 0.9)]


@sculpt(cells=48, smooth=1)
def candle_drip():  # a stout candle with wax running down, 10 mm wide, 24 mm tall
    o = [lathe([(5, 0), (5, 22.4), (4.2, 24), (2.4, 23), (0.1, 22.6)], 40)]
    for i, l in enumerate((9, 5, 12, 4, 8, 6.4, 10)):
        a = TAU * i / 7; o.append(rod([(4.5 * math.sin(a), 23, 4.5 * math.cos(a), 1.5), (5 * math.sin(a), 23 - l * 0.6, 5 * math.cos(a), 1.2), (5.1 * math.sin(a), 23 - l, 5.1 * math.cos(a), 1.6)], 12, 4))
    return o


@sculpt(cells=36, smooth=1)
def flame():  # 11 mm tall, stands on y = 0
    o = lathe([(1.6, 0), (3.1, 2.2), (3.2, 4.4), (2, 7.4), (0.5, 10.4), (0.1, 11)], 40, soft=6)
    return tf(o, lambda x, y, z: (x + 0.9 * math.sin(y * 0.42), y, z * 0.9))


@sculpt(cells=60, smooth=1)
def book_stack():  # three old books to stand things on: top at 21 mm, about 60 mm wide
    o = []
    for w, d, h, y, a, sx in ((58, 44, 8, 0, 4, 0), (54, 41, 6.4, 8, -7, 1), (50, 38, 6.6, 14.4, 5, -1)):
        q = [box(-w / 2, y, -d / 2, w / 2, y + 1.5, d / 2, 0.5), box(-w / 2, y + h - 1.5, -d / 2, w / 2, y + h, d / 2, 0.5), box(-w / 2 + 1.6, y + 1, -d / 2 + 1.6, w / 2 - 1.8, y + h - 1, d / 2 - 1.8, 0.2), rod([(-w / 2 + 1, y + h / 2, -d / 2 + 1, h / 2), (-w / 2 + 1, y + h / 2, d / 2 - 1, h / 2)], 16, 0)]
        for p in q: o.append(turn(p, a, 'Y'))
    return o


@sculpt(cells=48, smooth=2)
def bone():  # lies along x, 60 mm long
    return [rod([(-24, 0, 0, 3.6), (0, 0, 0, 3), (24, 0, 0, 3.6)], 20)] + [ball(s * 26, t * 3.4, 0, 4.4) for s in (-1, 1) for t in (-1, 1)]


@sculpt(cells=48, smooth=1)
def acorn():  # upright, 20 mm tall: nut below, cap above in its own sculpt
    return lathe([(0.2, 0), (2, 1.4), (5.6, 5), (6.6, 10), (6, 14), (4, 15)], 48, soft=5)


@sculpt(cells=52, smooth=1)
def acorn_cap():
    o = lathe([(6.6, 11.4), (7.8, 12.6), (7.4, 15.4), (4.6, 18), (0.2, 19)], 90, soft=5)
    tf(o, lambda x, y, z: (lambda a, r: (x * r, y + 0.0, z * r))(0, 1 + 0.055 * math.sin(math.atan2(x, z) * 12 + y * 1.6) * math.sin(math.atan2(x, z) * 12 - y * 1.6)))
    return [o, rod([(0, 18, 0, 1.4), (0.3, 21, 0, 1.1), (1, 23, 0, 1.4)], 12)]


@sculpt(cells=52, smooth=2)
def mushroom():  # 18 mm tall
    return [lathe([(4.2, 0), (3.4, 3), (3, 8), (3.6, 10)], 40, soft=4), lathe([(3, 9), (9, 8.2), (10.6, 9.6), (9.2, 14), (5, 17.4), (0.1, 18.2)], 48, soft=5)]


@sculpt(cells=48, smooth=1)
def gold_coin():  # flat on y = 0, 16 mm wide
    return [lathe([(7.4, 0), (8, 0.6), (8, 1.8), (7.4, 2.4), (6.6, 2.4), (6.2, 1.9), (0.1, 1.9)], 60)]
