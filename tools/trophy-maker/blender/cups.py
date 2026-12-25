"""Cups, urns and bowls. Hollow, with a turned foot and stem; handles are swept bars rooted in the wall."""
from kit import *
from structure import part


def vessel(out, wall=1.7, floor=None, seg=96):
    """Turned cup from its outer profile (foot to lip). The inside follows the wall."""
    out = [tuple(q) for q in out]
    top = out[-1][1]
    floor = floor if floor is not None else top * .42
    pts = np.array(out)
    # inner wall: the outer one moved in along its normal
    t = np.gradient(pts, axis=0)
    n = np.stack([-t[:, 1], t[:, 0]], 1) / np.maximum(np.linalg.norm(t, axis=1), 1e-6)[:, None]
    inn = pts + n * wall
    inner = [(float(a), float(b)) for (a, b), z in zip(inn, pts[:, 1]) if z > floor and a > 1.5 and b > floor + .6]
    inner = [q for i, q in enumerate(inner) if i == 0 or q[1] > inner[i - 1][1] + .02]
    inner[-1] = (inner[-1][0], top)
    return lathe(out + inner[::-1] + [(0, inner[0][1] - .4)], seg)


def radius_at(out, z):
    p = [q for q in out]
    best = 0
    for a, b in zip(p, p[1:]):
        if min(a[1], b[1]) - 1e-6 <= z <= max(a[1], b[1]) + 1e-6:
            t = 0 if abs(b[1] - a[1]) < 1e-6 else (z - a[1]) / (b[1] - a[1])
            best = max(best, a[0] + (b[0] - a[0]) * t)
    return best


def gadroon(out, z0, z1, n, swell=1.0, seg=8, rows=16):
    """Lobes hugging the lower bowl, tapering to nothing at the bottom and rounded at the top."""
    ms = []
    for i in range(n):
        zz = z0 + (z1 - z0) * (1 - np.cos(np.linspace(0, math.pi, rows))) / 2
        path = np.array([(radius_at(out, z) - .35, 0, z) for z in zz])
        half = np.array([math.pi * radius_at(out, z) / n * 1.04 for z in zz])
        u = np.linspace(0, 1, rows)
        fade = np.minimum(1, np.minimum(u / .14 + .12, (1 - u) / .1 + .12))
        wid = half * np.sqrt(np.clip(fade, .1, 1))
        m = sweep(path, wid * .62 * swell / 1.0, wide=1 / (.62 * swell), seg=seg, up=(0, 1, 0), round_ends=False)
        ms.append(m.rot('z', (i + .5) * 360 / n))
    return join(ms)


def beads(r, z, n, s):
    return ring_of(ball(s, 8), n, r, 0, z)


def scroll(pts, rad, wide=1.35, n=54, seg=12):
    p = spline([(x, 0, z) for x, z in pts], n)
    return sweep(p, rad, wide, seg, up=(0, 1, 0))


def curl(c, R, a0, turns, n=22, end=.35):
    """Points of an inward spiral round c, from angle a0 (degrees); turns < 0 goes clockwise."""
    t = np.linspace(0, 1, n)
    a = math.radians(a0) + t * turns * TAU
    r = R * (1 - t) + R * end * t
    return [(c[0] + r[i] * math.cos(a[i]), c[1] + r[i] * math.sin(a[i])) for i in range(n)]


def both(m):
    return m + m.scale(-1, 1, 1)


def foot(r=13, stem=3.2, z1=17):
    return prof((r - .8, 0), (r, .7), (r, 2.6), (r - .7, 3.3), (r - 1.4, 3.3), (r - 1.4, 4.6, .45, 4), (r - 2.4, 5), (stem + 1.2, 10.4, -.4, 9), (stem + 1.2, 11), (stem + 2.6, 12.6, .3, 4), (stem + 1.2, 14.2, .3, 4), (stem, 14.8), (stem, z1))


# 1. the championship cup: tall bell, leafy S-scroll handles
o = foot() + prof((3.2, 17), (4.6, 18.4), (4.6, 19.4), (12, 25.6, .2, 8), (16.4, 38, .14, 9), (17, 52, .03, 5), (19.6, 65, -.1, 8), (21, 68), (21, 69.4), (20.2, 70, .3, 3))[1:]
hx = [(16.2, 32), (22, 30.5), (28.4, 36), (30.4, 46), (28.6, 56.5), (24, 62.5), (19.6, 60.6), (19.8, 56.8), (22.6, 56.6)]
h = scroll(hx, [1.7, 1.9, 2.4, 2.6, 2.4, 1.9, 1.5, 1.2, 1.3], 1.4, 60)
tail = scroll([(27.6, 36.6), (31.6, 32.4), (30.6, 27.8), (27, 28.2), (27.4, 31)], [2, 1.7, 1.3, 1.1, 1.3], 1.4, 34)
thumb = leaf(11, 7.4, .8, 1.9, 3, 12, 6, .12, .5).rot('z', 90).rot('y', -14).move(x=28.2, z=54.6)
part('cup-champion', 'Championship cup', 'cup', 'cup', {'gold': [vessel(o, 1.7, 26), gadroon(o, 21, 34, 18), torus(16.55, .75, 80, 8).move(z=40.6), torus(17.1, .6, 80, 8).move(z=52.6), beads(16.9, 42.8, 36, .8), both(h + tail + thumb)]}, foot=13, hug=17)

# 2. loving cup: wide body, big loop handles
o = foot(14, 3.6, 16) + prof((3.6, 16), (5.4, 17.6), (5.4, 18.4), (17, 27, .25, 10), (19.4, 40, .15, 9), (17.8, 49, .08, 6), (20.6, 57, -.16, 7), (21.6, 58.4), (21.6, 59.6), (20.8, 60.4))[1:]
h = scroll([(18.2, 28.6), (26, 25.2), (34.4, 32), (36.6, 44), (32.6, 54.6), (25.6, 57), (19.4, 52)], [1.7, 1.9, 2.3, 2.5, 2.3, 1.9, 1.6], 1.5, 60)
k = both(h + lathe(prof((0, -2.6), (2.2, -2.6), (3.1, 0, .4, 4), (2.2, 2.6, .4, 4), (0, 2.6)), 18).move(x=36.4, z=44))
part('cup-loving', 'Loving cup', 'cup', 'cup', {'silver': [vessel(o, 1.7, 27), k], 'gold': [torus(19.2, .9, 80, 8).move(z=41.4), torus(18.05, .7, 80, 8).move(z=48.6), torus(5.6, 1.1, 56, 8).move(z=18)]}, foot=14, hug=18)

# 3. goblet with a jewelled knop
o = prof((13.2, 0), (14, .7), (14, 2.4), (13, 3.2), (4, 10, -.42, 11), (2.7, 17), (2.7, 24), (3.8, 27, .1, 3), (12.6, 36, .27, 10), (15.8, 50, .12, 9), (15.4, 64, .04, 7), (15.9, 65.4), (15.2, 66, .3, 3))
knop = lathe(prof((0, 15), (3, 15), (4, 16), (6.4, 19, .3, 5), (4, 22, .3, 5), (3, 23), (0, 23)), 64)
part('cup-goblet', 'Jewelled goblet', 'cup', 'cup', {'gold': [vessel(o, 1.6, 31), knop, gadroon(o, 28, 42, 14, .9), torus(15.75, .7, 80, 8).move(z=53), torus(15.65, .7, 80, 8).move(z=60)],
     'red': [ring_of(ball(1.55, 12, 1, .7, 1), 8, 6.1, 0, 19), ring_of(ball(1.9, 12, 1, .55, 1.25), 10, 15.6, 0, 56.5)]}, foot=14, hug=16)

# 4. lidded urn with a flame finial
o = foot(13, 3.2, 16) + prof((3.2, 16), (5, 17.4), (5, 18.4), (15.4, 27, .28, 10), (18, 38, .16, 8), (15.8, 46, .14, 6), (17.2, 49, -.2, 4), (17.2, 50.4), (16.6, 51))[1:]
lid = lathe(prof((0, 50.2), (17.8, 50.2), (18.4, 51), (18.4, 52.4), (17.6, 53.2), (15.4, 54, -.2, 3), (9.4, 60, .2, 8), (4.4, 62.4, -.2, 5), (3, 65), (3, 66), (4.2, 67), (4.2, 68), (3, 69), (0, 69)), 96)
fin = lathe(prof((0, 68.4), (2, 68.4), (4.4, 73, .3, 6), (0, 82, -.12, 9)), 32, lambda th, r, z: r * (1 + .16 * np.cos(5 * th + z * .55)))
h = scroll([(16.6, 30), (24, 27.6), (29.4, 34.6), (28.6, 45), (23.4, 51.4), (18, 48.6), (18.6, 44.6), (21.2, 45.2)], [1.6, 1.8, 2.3, 2.3, 1.9, 1.5, 1.2, 1.3], 1.4, 56)
part('cup-urn', 'Lidded urn', 'cup', 'cup', {'gold': [lathe(o + [(0, 51)], 96), lid, fin, gadroon(o, 20.4, 35, 18), beads(17.7, 41, 40, .75), both(h), gadroon([(q[0], q[1]) for q in prof((15.6, 53.8), (9.4, 60, .2, 8), (4.6, 62.2, -.2, 5))], 54.4, 61, 16, .8)]}, foot=13, hug=18)

# 5. punch bowl with lion-ring handles
o = prof((14.6, 0), (15.6, .8), (15.6, 3), (14.6, 3.8), (13.8, 3.8), (9.4, 9, -.35, 7), (9.4, 10.4), (22, 19, .22, 9), (27.4, 32, .14, 9), (28.4, 38, -.1, 5), (29.6, 39.6), (29.6, 41), (28.6, 41.8))
ringh = torus(5.4, 1.15, 36, 10).rot('x', 90).move(x=28.8, z=22.6) + ball(3.1, 18, .8, 1, 1).move(x=26.6, z=28.6) + torus(3, .7, 28, 8).rot('y', 90).move(x=26.8, z=28.6)
part('cup-bowl', 'Champions bowl', 'cup', 'cup', {'silver': [vessel(o, 1.8, 13), gadroon(o, 11.6, 24, 24, .9), both(ringh)], 'gold': [torus(27.2, .8, 96, 8).move(z=32.6), torus(9.9, 1, 64, 8).move(z=10)]}, foot=15.6, hug=27)

# 6. big-ears cup: smooth bell with sweeping loops
o = prof((12.2, 0), (13, .7), (13, 2.8), (12.2, 3.5), (5.4, 9, -.42, 9), (4.2, 12), (4.2, 14), (11.4, 21, .24, 9), (15.4, 36, .16, 10), (15.6, 52, -.02, 5), (18.8, 70, -.12, 9), (19.6, 71), (19.6, 72.2), (18.8, 73))
h = scroll([(14.4, 30), (20.6, 28.4), (28.4, 36), (33.4, 50), (32.4, 63), (25.6, 69.4), (17.4, 65.4)], [1.5, 1.8, 2.3, 2.6, 2.4, 2, 1.6], 1.9, 60)
part('cup-ears', 'Grand final cup', 'cup', 'cup', {'silver': [vessel(o, 1.7, 17), both(h), torus(4.9, 1.2, 56, 8).move(z=13), torus(15.4, .7, 80, 8).move(z=39), torus(15.75, .7, 80, 8).move(z=56)]}, foot=13, hug=16)

# 7. gadrooned vase
o = foot(12.6, 3, 16) + prof((3, 16), (4.4, 17.4), (4.4, 18.4), (13.4, 30, .24, 10), (15, 42, .16, 8), (7.6, 58, .16, 9), (7.4, 63, -.1, 4), (13.6, 73, -.26, 8), (14.4, 74), (14.4, 75), (13.6, 75.6))[1:]
part('cup-vase', 'Victory vase', 'cup', 'cup', {'gold': [vessel(o, 1.6, 21), gadroon(o, 20, 40, 16, 1.05), torus(7.9, 1, 56, 8).move(z=60.4)], 'blue': [torus(14.4, 1.5, 80, 10, 1.6).move(z=44.4)]}, foot=12.6, hug=15)

# 8. sundae-sized mini cup with round ears (cute)
o = foot(11, 3.4, 15) + prof((3.4, 15), (5, 16.2), (5, 17), (13.6, 23, .32, 9), (15.6, 32, .16, 7), (15.6, 44), (16.6, 45), (16.6, 46.4), (15.8, 47.2))[1:]
h = scroll([(14.6, 27), (20.6, 25), (25.4, 31), (24, 39.4), (15, 40.6)], [1.8, 2, 2.3, 2.1, 1.8], 1.3, 40)
st = moulded(star(5, 6.4, 3.4, 1, 3), prof((0, 0), (0, 1.6), (-1.2, 2.6, .3, 3))).rot('x', 90).move(y=-14.6, z=33.6)
part('cup-mini', 'Little champ', 'cup', 'cup', {'gold': [vessel(o, 1.7, 18), both(h), torus(15.6, .7, 80, 8).move(z=43)], 'red': [st]}, foot=11, hug=16)
