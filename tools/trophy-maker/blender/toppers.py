"""Toppers: stars, crowns, crystals, balls, letters' stand, badges and nameplates."""
import text3d
from kit import *
from structure import part

COLLAR = prof((7.4, 0), (8, .6), (8, 2.4), (7.2, 3.2), (6.4, 3.2), (3.4, 6.4, -.35, 6), (3.4, 7.2), (4.8, 8.4), (4.8, 9.4), (3.8, 10.2), (0, 10.2))
collar = lathe(COLLAR, 64)
CUPPED = lathe(prof((8.4, 0), (9, .6), (9, 2.6), (8.2, 3.4), (7.4, 3.4), (3.4, 7, -.38, 7), (3.4, 9), (4.4, 10), (3.4, 11), (3.4, 12), (8.4, 16.6, .2, 5), (9.4, 18.4), (0, 18.4)), 64)


def upright(plan, t, bev=1.2, z=0, seg=3):
    """Flat shape stood up: plan x stays, plan y becomes height."""
    return slab(plan, t, bev, seg).rot('x', 90).move(y=t / 2, z=z)


def facet_star(R, r, t, n=5):
    """Star with a ridge along each arm, both sides."""
    p = star(n, R, r, .9, 2)
    k = len(p)
    v = [[x, -.6, y] for x, y in p] + [[x, .6, y] for x, y in p] + [[0, -t, 0], [0, t, 0]]
    f = []
    for i in range(k):
        j = (i + 1) % k
        f += [[i, j, 2 * k], [k + j, k + i, 2 * k + 1], [j, i, k + i], [j, k + i, k + j]]
    m = M(v, f)
    return m if volume(m) > 0 else M(m.v, m.f[:, ::-1])


part('top-star', 'Star', 'top', 'uni', {'gold': [facet_star(23, 10.4, 6.4).move(z=31), collar, cylinder := lathe([(0, 9), (3, 9), (2.6, 24), (0, 24)], 32)]}, foot=8)

# three stars bursting upwards
arms = []
for x, z, s, y in ((-15, 38, .5, 0), (15.6, 43, .55, 0), (0, 56, .72, 0)):
    arms.append(facet_star(23, 10.4, 6.4).scale(s).move(x=x, z=z))
    arms.append(sweep(spline([(x * .1, 0, 8), (x * .35, 0, 18), (x * .85, 0, z - 6)], 18), [2, 1.5, 1.3], 1, 10))
part('top-burst', 'Star burst', 'top', 'uni', {'gold': arms + [collar]}, foot=8)

# smiley star
sm = upright(star(5, 24, 14.6, 5, 7), 9, 3.2, 30, 5)
face = [ball(1.9, 14, 1, .7, 1.35).move(-5.6, -4.3, 33), ball(1.9, 14, 1, .7, 1.35).move(5.6, -4.3, 33),
        sweep(np.array([(5 * math.sin(a), -4.3, 27.6 - 4.4 * math.cos(a)) for a in np.linspace(-1.15, 1.15, 14)]) + [0, 0, 1.4], .95, 1, 8)]
ch = [ball(2.3, 14, 1, .4, .75).move(x, -4.2, 28.2) for x in (-10.2, 10.2)]
part('top-smiley', 'Happy star', 'top', 'uni', {'yellow': sm, 'ink': face, 'pink': ch, 'gold': [collar, cylinder]}, foot=8)

# crown
n = 8
band_o = prof((13.4, 0), (14.4, .8), (14.4, 2.2), (13.6, 3), (13.6, 8), (14.6, 9), (14.6, 10.4), (13.8, 11.2))
cr = [lathe(band_o + [(11.8, 11.2), (11.8, 2.4), (0, 2.4)], 96)]
jew, prl = [], []
for i in range(n):
    a = 360 * i / n
    big = i % 2 == 0
    L = 21 if big else 15
    q = [(-5.3, 0), (5.3, 0), (3.2, L * .38), (1.1, L * .85), (0, L), (-1.1, L * .85), (-3.2, L * .38)]
    pet = slab(rounded(q, .7, 2), 1.9, .5, 2).rot('x', 90)
    pet = pet.mapped(lambda v: np.stack([(13.9 + v[:, 1] + .012 * v[:, 2] ** 2) * np.sin(v[:, 0] / 13.4), -(13.9 + v[:, 1] + .012 * v[:, 2] ** 2) * np.cos(v[:, 0] / 13.4), v[:, 2] + 9.6], 1))
    if volume(pet) < 0:
        pet = M(pet.v, pet.f[:, ::-1])
    cr.append(pet.rot('z', a))
    out = 13 + .012 * L * L
    prl.append(ball(2.1 if big else 1.6, 14).move(y=-out, z=9.6 + L + .8).rot('z', a))
    jew.append(ball(2.1, 12, 1.15, .6, 1).move(y=-13.7, z=5.5).rot('z', a + 22.5 if False else a))
    if big:
        jew.append(ball(1.7, 12, .8, .6, 1.5).move(y=-14.6, z=16).rot('z', a))
part('top-crown', 'Crown', 'top', 'uni', {'gold': cr, 'snow': prl, 'red': jew}, foot=14.4)

# puffed heart
hp = heart2d(42, 84)
hs = []
for i, (q, y) in enumerate([(1, 0), (.985, 1.7), (.93, 3.5), (.82, 5.2), (.62, 6.7), (.34, 7.6), (.1, 7.85)]):
    hs.append((q, y))
rings = [(q, -y) for q, y in hs[::-1]] + hs[1:]
v = [[0, rings[0][1] - .03, 0]]
for q, y in rings:
    v += [[x * q, y, z * q] for x, z in hp]
v.append([0, rings[-1][1] + .03, 0])
k, f = len(hp), []
for i in range(k):
    j = (i + 1) % k
    f += [[0, 1 + i, 1 + j], [len(v) - 1, 1 + (len(rings) - 1) * k + j, 1 + (len(rings) - 1) * k + i]]
    for a in range(len(rings) - 1):
        A, B = 1 + a * k, 1 + (a + 1) * k
        f += [[A + i, B + j, A + j], [A + i, B + i, B + j]]
hm = M(v, f)
hm = hm if volume(hm) > 0 else M(hm.v, hm.f[:, ::-1])
part('top-heart', 'Heart', 'top', 'uni', {'red': hm.move(z=27.6), 'gold': [collar, lathe([(0, 9), (2.8, 9), (2.8, 16), (0, 16)], 32)]}, foot=8)


# cut gem: rings of facets
def gem(rows, n=12):
    v, f = [[0, 0, rows[0][1]]], []
    for i, (r, z) in enumerate(rows):
        v += [[r * math.cos((j + .5 * (i % 2)) / n * TAU), r * math.sin((j + .5 * (i % 2)) / n * TAU), z] for j in range(n)]
    v.append([0, 0, rows[-1][1]])
    for j in range(n):
        k = (j + 1) % n
        f.append([0, 1 + k, 1 + j])
        e = 1 + (len(rows) - 1) * n
        f.append([len(v) - 1, e + j, e + k])
        for i in range(len(rows) - 1):
            a, b = 1 + i * n, 1 + (i + 1) * n
            f += [[a + j, a + k, b + j], [a + k, b + k, b + j]] if i % 2 == 0 else [[a + j, b + k, b + j], [a + j, a + k, b + k]]
    m = M(v, f)
    return m


dm = gem([(.8, 0), (9.6, 12), (17, 21), (17.2, 22.6), (13.2, 28), (9, 30.4)], 12).move(z=10.6)
prongs = ring_of(sweep(spline([(0, -2, 8), (0, -6.4, 14.6), (0, -13.8, 25), (0, -18, 32.6), (0, -16.4, 35)], 22), [1.6, 1.3, 1.1, 1.1, 1.2], 1.2, 8, up=(1, 0, 0)), 6, 0, 0)
part('top-diamond', 'Diamond', 'top', 'uni', {'ice': dm, 'gold': [collar, prongs]}, foot=8)

cryst = lathe([(0, 3), (10.4, 3), (11.1, 4), (8.6, 42), (.5, 57), (0, 57)], 6)
part('top-obelisk', 'Crystal spire', 'top', 'uni', {'ice': cryst, 'gold': [moulded(ngon(6, 11.4, .8, 2), prof((-.8, 0), (0, .8), (0, 3), (-1.6, 5.4, -.3, 4), (-3, 5.4)))]}, foot=11.4)


# laurel wreath round a star
def laurel(R, nl, L, W, z0, gap=24, thick=1.5):
    ms = []
    stem = [(R * math.sin(a), 0, z0 - R * math.cos(a)) for a in np.linspace(0, math.radians(180 - gap), 34)]
    ms.append(sweep(np.array(stem), [1.35, 1.1, .8], 1, 8))
    for i in range(nl):
        a = math.radians(10 + (180 - gap - 12) * i / (nl - 1))
        s = 1 - .3 * i / (nl - 1)
        for side in (-1, 1):
            m = leaf(L * s, W * s, .25, thick, 0, 9, 4, .22, .62).rot('y', 90 - math.degrees(a) + side * 30).move(R * math.sin(a), side * -.5, z0 - R * math.cos(a))
            ms.append(m)
    ms.append(leaf(L * .8, W * .7, .2, thick, 0, 9, 4, .22, .62).rot('y', 90 - (180 - gap)).move(R * math.sin(math.radians(180 - gap)), 0, z0 - R * math.cos(math.radians(180 - gap))))
    return both(join(ms))


def both(m):
    return m + m.scale(-1, 1, 1)


ber = [ball(1.15, 10).move(x, y, z) for x, y, z in ((-1.6, -1.2, 9.9), (1.6, -1.2, 9.9), (0, -1.6, 12.2))]
part('top-laurel', 'Laurel & star', 'top', 'uni', {'gold': [laurel(19, 10, 10.4, 5.4, 31), collar], 'silver': [facet_star(12.6, 5.8, 4).move(z=31), sweep(np.array([(0, 0, 11), (0, 0, 24)]), 1.5, 1, 10)], 'red': ber}, foot=8)


# torch with a twisting flame
to = lathe(prof((7.4, 0), (8.4, .8), (8.4, 2.8), (7.4, 3.6), (3, 8, -.38, 7), (3, 9), (4, 10), (3, 11), (3, 12), (6.2, 27, -.05, 5), (6.2, 28), (9.4, 30.4, -.3, 4), (9.4, 32.4), (8.2, 33.2), (0, 33.2)), 96, lambda th, r, z: r * (1 - (.09 * np.abs(np.cos(8 * th)) if 12.5 < z < 26.9 else 0)))
fl = Clay((-10, -10, 30), (10, 10, 62), .4)
for a, R0, h, tw, r0 in ((0, 0, 27, 0, 5.6), (20, 4.2, 18, 80, 3.4), (140, 4.4, 21, 80, 3.3), (260, 4.2, 16, 80, 3.5)):
    q = np.linspace(0, 1, 12)
    pts = [(R0 * (1 - .5 * u) * math.cos(math.radians(a + tw * u)) + 1.3 * math.sin(u * 5) * u, R0 * (1 - .5 * u) * math.sin(math.radians(a + tw * u)), 33 + h * u) for u in q]
    for i in range(11):
        w = lambda u: max(r0 * math.sin(math.pi * min(1, .28 + .72 * u)) ** .8, .35)
        fl.limb(pts[i], pts[i + 1], w(q[i]), w(q[i + 1]), .9)
part('top-torch', 'Eternal flame', 'top', 'uni', {'gold': to, 'orange': fl.mesh(3600, 32)}, foot=8.4)

# trophy numeral stand: the page sets the letters itself; this is the stepped foot under them
part('top-letters', 'Letters', 'top', 'uni', {'gold': [moulded(rect(26, 13, 1.6, 3), prof((-.6, 0), (0, .6), (0, 3), (-1.6, 5, -.3, 4), (-1.6, 6)))]}, foot=9, foot2=(13, 6.5), text='letters')


# ---- balls on a stand --------------------------------------------------------------------------------------------------
def patch(poly, R, up, shrink=.95, sub=5):
    """Pillow-shaped tile over a spherical polygon."""
    poly = np.array(poly, float)
    c = poly.mean(0)
    c /= np.linalg.norm(c)
    poly = c + (poly - c) * shrink
    k = len(poly)
    v, idx = [], {}

    def pt(i, a, b):
        i %= k
        if a == 0:
            key = 0
        elif b == a:
            key = ((i + 1) % k, a, 0)
        else:
            key = (i, a, b)
        if key not in idx:
            p = c * (1 - a / sub) + (poly[i] * (1 - b / a) + poly[(i + 1) % k] * (b / a)) * (a / sub) if a else c
            p = p / np.linalg.norm(p)
            e = a / sub
            idx[key] = len(v)
            v.append(p * (R + up * (1 - e ** 6)))
        return idx[key]

    f = []
    for i in range(k):
        for a in range(sub):
            for b in range(a + 1):
                f.append([pt(i, a, b) if a else pt(i, 0, 0), pt(i, a + 1, b), pt(i, a + 1, b + 1)])
                if b < a:
                    f.append([pt(i, a, b), pt(i, a + 1, b + 1), pt(i, a, b + 1)])
    rim = [pt(i, sub, b) for i in range(k) for b in range(sub)]
    n0 = len(v)
    base = [np.array(v[r]) / np.linalg.norm(v[r]) * (R - 1.6) for r in rim]
    v += base
    v.append(c * (R - 2.2))
    m = len(rim)
    for i in range(m):
        j = (i + 1) % m
        f += [[rim[j], rim[i], n0 + i], [rim[j], n0 + i, n0 + j], [n0 + j, n0 + i, len(v) - 1]]
    q = M(v, f)
    return q if volume(q) > 0 else M(q.v, q.f[:, ::-1])


def soccer(R):
    g = (1 + 5 ** .5) / 2
    ico = np.array([(0, s, t * g) for s in (1, -1) for t in (1, -1)] + [(s, t * g, 0) for s in (1, -1) for t in (1, -1)] + [(t * g, 0, s) for s in (1, -1) for t in (1, -1)])
    ico /= np.linalg.norm(ico[0])
    d = ico @ ico.T
    near = d > .4
    pent, hexa = [], []

    def order(ps, c):
        ps = np.array(ps)
        u = ps[0] - c * (ps[0] @ c)
        u /= np.linalg.norm(u)
        w = np.cross(c, u)
        return ps[np.argsort(np.arctan2(ps @ w, ps @ u))]
    for i in range(12):
        nb = [j for j in range(12) if j != i and near[i, j]]
        pent.append(order([(2 * ico[i] + ico[j]) / 3 for j in nb], ico[i]))
    for i in range(12):
        for j in range(i + 1, 12):
            for k in range(j + 1, 12):
                if near[i, j] and near[j, k] and near[i, k]:
                    c = ico[i] + ico[j] + ico[k]
                    c /= np.linalg.norm(c)
                    hexa.append(order([(2 * ico[a] + ico[b]) / 3 for a in (i, j, k) for b in (i, j, k) if a != b], c))
    return ball(R - .55, 48), [patch(p, R - .45, .45) for p in hexa], [patch(p, R - .45, .5) for p in pent]


core, hx, pn = soccer(15)
tilt = lambda m: m.rot('x', 18).rot('z', 12).move(z=32)
part('top-soccer', 'Soccer ball', 'top', 'uni', {'snow': [tilt(core)] + [tilt(m) for m in hx], 'ink': [tilt(m) for m in pn], 'gold': CUPPED}, foot=9)


def seamed(R, seams, depth=.55, w=.75, n=(120, 80)):
    """Ball with rounded grooves along closed curves (each a k x 3 array of unit vectors)."""
    m = lathe([(math.cos(a), math.sin(a)) for a in np.linspace(-math.pi / 2, math.pi / 2, n[1] + 1)], n[0])
    from scipy.spatial import cKDTree
    d, _ = cKDTree(np.concatenate(seams)).query(m.v / np.linalg.norm(m.v, axis=1)[:, None])
    return M(m.v * (R - depth * np.exp(-(d * R / w) ** 2))[:, None], m.f)


t = np.linspace(0, TAU, 900)
great = np.stack([np.cos(t), 0 * t, np.sin(t)], 1)
bas = [great, great[:, [1, 0, 2]], great[:, [0, 2, 1]] if False else np.stack([np.cos(t), np.sin(t), 0 * t], 1)]
for s in (1, -1):                                          # the two curved seams
    q = np.stack([s * (.56 + .2 * np.cos(2 * t) * 0) + 0 * t, np.cos(t) * .83, np.sin(t) * .83], 1)
    q[:, 0] = s * (.74 - .36 * np.cos(t) ** 2)
    bas.append(q / np.linalg.norm(q, axis=1)[:, None])
rt = lambda m: m.rot('z', 32).rot('x', 14).move(z=32)
part('top-basket', 'Basketball', 'top', 'uni', {'orange': rt(seamed(15, bas, .7, .6)), 'gold': CUPPED}, foot=9)

# baseball: one winding seam with stitches
A, B = .75, .25
sx = A * np.cos(t) + B * np.cos(3 * t)
sy = A * np.sin(t) - B * np.sin(3 * t)
sz = 2 * math.sqrt(A * B) * np.sin(2 * t)
seam = np.stack([sx, sy, sz], 1)
seam /= np.linalg.norm(seam, axis=1)[:, None]
stit = []
fine = np.interp(np.linspace(0, 1, 100, endpoint=False), np.r_[0, np.cumsum(np.linalg.norm(np.diff(seam, axis=0), axis=1))] / np.linalg.norm(np.diff(seam, axis=0), axis=1).sum(), np.arange(900))
for q in fine:
    i = int(q) % 899
    p, tg = seam[i], seam[i + 1] - seam[i]
    tg /= np.linalg.norm(tg)
    s = np.cross(p, tg)
    for k in (1, -1):
        a, b = p + tg * .035, p + s * k * .085 - tg * .02
        a, b = a / np.linalg.norm(a) * 14.75, b / np.linalg.norm(b) * 14.95
        stit.append(sweep(np.array([a, (a + b) / 2 * 1.006, b]), .34, 1, 5, up=p, round_ends=False))
rt2 = lambda m: m.rot('x', 60).rot('z', 40).move(z=32)
part('top-baseball', 'Baseball', 'top', 'uni', {'snow': rt2(seamed(15, [seam], .4, .5, (90, 60))), 'red': rt2(join(stit)), 'gold': CUPPED}, foot=9)

# american football, point up a little, on a stand
fb = lathe([(10.4 * math.cos(a) ** 1.25 if abs(a) < 1.57 else 0, 18.5 * math.sin(a) * (1 + .1 * abs(math.sin(a)) ** 3)) for a in np.linspace(-math.pi / 2, math.pi / 2, 40)], 56)
rf = lambda m: m.rot('y', 64).move(z=26)
st = []
for z in (12.6, -12.6):
    r = np.interp(z, [-18.5 * 1.1, -12.6, 0, 12.6, 18.5 * 1.1], [0, 7.2, 10.4, 7.2, 0])
    st.append(torus(6.9, .8, 48, 8, 1.6).move(z=z))
lace = [sweep(np.array([(-10.4 * math.cos(z / 26) - .1, 0, z) for z in np.linspace(-6, 6, 9)]), .6, 1, 8, up=(0, 1, 0))]
for z in np.linspace(-5, 5, 6):
    x = -10.4 * math.cos(z / 26)
    lace.append(sweep(np.array([(x + .25, -2.1, z), (x - .3, 0, z), (x + .25, 2.1, z)]), .6, 1, 8, up=(0, 0, 1)))
part('top-football', 'Football', 'top', 'uni', {'brown': rf(fb), 'snow': [rf(m) for m in st + lace], 'gold': CUPPED}, foot=9)

# golf ball on a tee
gb = ball(10, 180)
pts = []
g = math.pi * (3 - 5 ** .5)
for i in range(190):
    z = 1 - (2 * i + 1) / 190
    pts.append((math.cos(i * g) * math.sqrt(1 - z * z), math.sin(i * g) * math.sqrt(1 - z * z), z))
from scipy.spatial import cKDTree  # noqa: E402
u = gb.v / np.linalg.norm(gb.v, axis=1)[:, None]
d, _ = cKDTree(np.array(pts)).query(u)
gb = M(u * (10 - .55 * np.clip(1 - (d / .105) ** 2, 0, 1) ** .7)[:, None], gb.f)
tee = lathe(prof((8.4, 0), (9, .6), (9, 2.6), (8.2, 3.4), (2.4, 7.6, -.38, 7), (2.2, 19), (6, 25.4, -.24, 6), (6.6, 26.4), (6.6, 27.4), (0, 27.4)), 56)
part('top-golf', 'Golf ball', 'top', 'uni', {'snow': gb.move(z=34.6), 'gold': tee}, foot=9)

# medal on a ribbon-draped stand -> medallion disc
disc = lathe(prof((0, -2.6), (15, -2.6), (16.6, -1.6, .3, 4), (16.6, 1.6), (15, 2.6, .3, 4), (14, 2.6), (13.2, 1.5, -.3, 3), (0, 1.5)), 96).rot('x', 90)
part('top-medal', 'Medallion', 'top', 'uni', {'gold': [disc.move(z=28), laurel(10.2, 7, 5.6, 3, 28, 26, 1.4).move(y=-1.9), collar, lathe([(0, 9), (3, 9), (3, 15), (0, 15)], 28)], 'silver': [text3d.solid('1', 14, 2, .35).rot('x', 90).move(0, -1.1, 28.4)]}, foot=8)

# paw print, music note
pad = Clay((-16, -6, 0), (16, 6, 34), .45)
pad.blob((0, 0, 9), (8.4, 4.2, 6.4), 2).blob((-5, 0, 5.6), (4.6, 4, 3.8), 3).blob((5, 0, 5.6), (4.6, 4, 3.8), 3)
toes = [Clay((-20, -6, 0), (20, 6, 36), .45).blob((x, 0, z), (r, 3.9, r * 1.32), 0, rot=('y', a)).mesh(700) for x, z, r, a in ((-11.6, 17.4, 3.5, -24), (-4.4, 23, 3.9, -8), (4.4, 23, 3.9, 8), (11.6, 17.4, 3.5, 24))]
back = upright(circle(17, 80), 4.6, 1.4, 27)
part('top-paw', 'Paw print', 'top', 'uni', {'snow': back, 'pink': [pad.mesh(1800).move(y=-1.9, z=13.4)] + [m.move(y=-1.9, z=13.4) for m in toes], 'gold': [torus(17, 1.5, 96, 10).rot('x', 90).move(z=27), collar]}, foot=8)

note = [ball(5.4, 24, 1.25, .75, .92).rot('y', -18).move(-9, 0, 17), ball(5.4, 24, 1.25, .75, .92).rot('y', -18).move(9.6, 0, 20.4),
        sweep(np.array([(-3.4, 0, 18), (-3.4, 0, 45)]), 1.35, 1.3, 10), sweep(np.array([(15.2, 0, 21.4), (15.2, 0, 48.4)]), 1.35, 1.3, 10),
        upright(rounded([(-4.7, 39.6), (16.5, 43), (16.5, 50), (-4.7, 46.6)], .8, 2), 4.4, 1)]
part('top-note', 'Music note', 'top', 'uni', {'gold': note + [sweep(spline([(0, 0, 8), (-3, 0, 11), (-8.6, 0, 14)], 12), 1.9, 1, 10), collar]}, foot=8)

# ---- things for a flat face: nameplates and badges --------------------------------------------------------------------
# Modelled lying on the wall plane y = 0, reaching out to -y. The page fits the lettering inside `pad`.
def plate(plan, rim=1.5, t=1.5, up=.9):
    a = moulded(plan, prof((-.2, -.6), (0, 0), (0, t), (-.4, t + .3))).rot('x', 90)
    n = len(plan)
    pr = [(0, t - .6), (0, t + up * .4), (-rim * .3, t + up), (-rim * .7, t + up), (-rim, t + up * .4), (-rim, t - .6)]
    v, f = [], []
    for o, z in pr:
        v += [[x, y, z] for x, y in offset(plan, o)]
    k = len(pr)
    for r in range(k):
        for i in range(n):
            j = (i + 1) % n
            A, B = r * n, ((r + 1) % k) * n
            f += [[A + i, A + j, B + j], [A + i, B + j, B + i]]
    m = M(v, f)
    m = m if volume(m) > 0 else M(m.v, m.f[:, ::-1])
    return a, m.rot('x', 90)


a, r = plate(rect(44, 13, 1.4, 4), 1.3)
sc = [lathe(prof((0, 1), (1, 1), (1, 1.9), (.5, 2.3, .3, 2), (0, 2.3)), 14).rot('x', 90).move(x, 0, z) for x in (-19, 19) for z in (0,)]
part('plate-classic', 'Classic plate', 'plate', 'panel', {'gold': a, 'silver': [r] + sc}, core=(16, 3.4), pad=(4.6, 2.2), text='plate')
q = 6.5
notch = []
for cx, cy, a0 in ((22, -7, 90), (22, 7, 180), (-22, 7, 270), (-22, -7, 0)):
    for i in range(7):
        t0 = math.radians(a0 + 90 - 15 * i) if False else math.radians({90: 180, 180: 270, 270: 0, 0: 90}[a0] - 15 * i)
        notch.append((cx + 3 * math.cos(t0), cy + 3 * math.sin(t0)))
nt = np.array(notch)
if (np.roll(nt[:, 0], -1) - nt[:, 0]) @ (np.roll(nt[:, 1], -1) + nt[:, 1]) > 0:
    nt = nt[::-1]
a, r = plate(nt, 1.1)
part('plate-ticket', 'Ticket plate', 'plate', 'panel', {'silver': a, 'gold': r}, core=(16, 3), pad=(4, 2), text='plate')
el = np.stack([24 * np.cos(np.arange(80) / 80 * TAU), 9.5 * np.sin(np.arange(80) / 80 * TAU)], 1)
a, r = plate(el, 1.4)
part('plate-oval', 'Oval plate', 'plate', 'panel', {'gold': a, 'silver': r}, core=(24, 9.5), pad=(6.4, 3.4), text='plate')


# ribbon banner: a bowed strip with folded tails
def strip(x0, x1, zf, h, t, y0, n=20, notch=0, yf=lambda x: 0):
    v, f = [], []
    xs = np.linspace(x0, x1, n)
    for i, x in enumerate(xs):
        z = zf(x)
        o = notch if i == n - 1 else 0
        for y, zz in ((y0 + yf(x), -h / 2), (y0 + yf(x), 0), (y0 + yf(x), h / 2), (y0 - t + yf(x), h / 2), (y0 - t + yf(x), 0), (y0 - t + yf(x), -h / 2)):
            v.append([x - (o if zz == 0 else 0), y, z + zz])
    for i in range(n - 1):
        for j in range(6):
            a, b = i * 6 + j, i * 6 + (j + 1) % 6
            f += [[a, b, b + 6], [a, b + 6, a + 6]]
    for e, s in ((0, 1), ((n - 1) * 6, -1)):
        for tri in ((0, 5, 4), (0, 4, 1), (1, 4, 3), (1, 3, 2)):
            f.append([e + tri[0], e + tri[1], e + tri[2]][::s])
    m = M(v, f)
    return m if volume(m) > 0 else M(m.v, m.f[:, ::-1])


bow = lambda x: 2.4 * math.cos(min(abs(x) / 22, 1) * math.pi / 2)
main = strip(-22, 22, bow, 11, 2.6, .6, 31)
tail = strip(17.4, 32, lambda x: -3.4 - (x - 17.4) * .1, 11, 1.4, .6, 8, 4.4)
fold = strip(17.4, 22, lambda x: -1.6, 9, 1.9, .6, 4)
part('plate-ribbon', 'Ribbon banner', 'plate', 'panel', {'red': [main], 'gold': [tail, tail.scale(-1, 1, 1), fold, fold.scale(-1, 1, 1)]}, core=(16, 0), pad=(11.8, 2), text='plate', bow=2.4, t=2)

# shield-shaped and standing award panels carry lettering too
sh = rounded([(0, -25), (13.6, -15), (17.4, -2), (17.4, 17), (8, 18.6), (0, 21), (-8, 18.6), (-17.4, 17), (-17.4, -2), (-13.6, -15)], 3, 4)
a, r = plate(sh, 1.8, 5, 1.1)
part('top-shield', 'Shield award', 'top', 'uni', {'navy': [a.move(y=2.5, z=33.5)], 'gold': [r.move(y=2.5, z=33.5), collar, facet_star(5.6, 2.6, 2.4).move(y=-2.6, z=47)]}, foot=8, text='panel', panel=(28, 20, 32, -2.75))
arch = np.array([(-19, 0), (19, 0)] + [(19 * math.cos(q), 34 + 19 * math.sin(q)) for q in np.linspace(0, math.pi, 25)])
gl = upright(arch, 6, 1.3, 6.5)
part('top-glass', 'Glass award', 'top', 'uni', {'ice': gl, 'gold': [moulded(rect(48, 17, 1.6, 3), prof((-.8, 0), (0, .8), (0, 4), (-2, 6.4, -.3, 4), (-2, 8.4), (-3.4, 8.4))), facet_star(6, 2.8, 2.2).move(y=-3, z=47)]}, foot=12, foot2=(24, 8.5), text='panel', panel=(32, 26, 26, -3.1))

part('badge-star', 'Star badge', 'badge', 'panel1', {'gold': facet_star(9, 4.1, 2.8).mapped(lambda v: v * [1, 1, 1] + [0, -.2, 0])}, core=(0, 0))
part('badge-laurel', 'Laurel badge', 'badge', 'panel1', {'gold': [laurel(8, 7, 5, 2.7, 0, 26, 1.5).move(y=-.6), facet_star(4.4, 2, 1.9).move(y=-.3)]}, core=(0, 0))
ros = [lathe(prof((0, -.6), (4.6, -.6), (5.2, 1.4), (4.4, 2.6, .3, 3), (3.8, 2.6), (3.2, 2, -.3, 2), (0, 2)), 48).rot('x', 90)]
pleat = moulded(scallop(18, 8.6, 1.1, 6), prof((-1, -.6), (0, 0), (0, 1), (-2.4, 1.8))).rot('x', 90)
legs = [slab(np.array([(-2.6, 0), (2.6, 0), (2.6, 13), (0, 10.8), (-2.6, 13)])[:, :] * [1, 1], 1.2, .3, 1).rot('x', 90).rot('y', 180 + s * 16).move(x=0, y=-.1, z=-3) for s in (1, -1)]
part('badge-rosette', 'Rosette', 'badge', 'panel1', {'blue': [pleat] + legs, 'gold': ros + [facet_star(2.7, 1.25, 1.3).move(y=-1.9)]}, core=(0, 0))
