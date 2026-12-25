"""Things to add to the track. Three kinds:

road  stands on the road between the rails (x = driving direction, z = 0 is the road surface)
side  slides into the socket at the road's edge (y = outward from the socket, z = 0 is the table); printed standing
over  a gate with a foot in both sockets (y = across, z = 0 is the table); printed lying on its back (x = -6)

PROPS[id] = (name, builder, kind, facts for the page)
"""
from geo import *
from track import ball, finish, pointed

F = LUG_FACE + 0.15        # where a foot meets the socket block


def rb(x0, x1, y0, y1, z0, z1, r=1.2, b=0.0):
    o = prism(rrect((x0 + x1) / 2, (y0 + y1) / 2, x1 - x0, y1 - y0, r), 'z', z0, z1)
    return bevel(o, b, 2, 40) if b else o


def rtop(x0, x1, y0, y1, z0, z1, r=1.2, b=0.8):
    return roll_top(rb(x0, x1, y0, y1, z0, z1, r), z1, b)


def foot_tab(z1=T + 4.6):
    """The dovetail that slides into the road's socket, pointing to -y, with a sloped underside."""
    o = prism(dovetail(0.0, 1.5), 'z', 0, z1)
    return cut(o, prism(Polygon([(-9, -3), (4, -3), (4, 1.8 - 4), (0.0, 1.9), (-5.2, 1.9 + 5.2), (-9, 11)]), 'x', -20, 20))


def base(w, d, h=4.0, y0=0.0):
    """A foot plate with its dovetail; tall enough at the socket to hold the tab."""
    o = rtop(-w / 2, w / 2, y0, d, 0, h, 3)
    neck = prism(Polygon([(0, 0), (6.5, 0), (6.5, h - 0.2), (1.2 + 0.0, T + 5.4), (0, T + 5.4)]), 'x', -9, 9)
    return fuse(o, neck, foot_tab())


def cone(r0, r1, h0, h1, seg=28):
    return revolve([(0, h0), (r0, h0), (r1, h1), (0, h1)] if r1 > 0 else [(0, h0), (r0, h0), (0, h1)], seg)


def at(o, x=0, y=0, z=0, **k):
    return move(o, x=x, y=y, z=z, **k)


def lathe(*p, seg=32):
    return revolve([(0, p[0][1])] + [q for q in p if q[0] > 0] + [(0, p[-1][1])], seg)


def star(r, k=.5, n=5, a0=90):
    return Polygon([(math.cos(rad(a0 + 180 / n * i)) * (r if i % 2 == 0 else r * k), math.sin(rad(a0 + 180 / n * i)) * (r if i % 2 == 0 else r * k)) for i in range(2 * n)])


def tyre(r, w, z=0):
    """A lying tyre, 45 degree rims."""
    c = min(w * .28, r * .2)
    q = r * .5
    return revolve([(q, z + c), (q + c, z), (r - c, z), (r, z + c), (r, z + w - c), (r - c, z + w), (q + c, z + w), (q, z + w - c)], 28)


# ---------------------------------------------------------------- on the road
def r_kicker():
    P = {}
    side = lambda x: 15.0 * (x / 62.0) ** 1.5
    pts = [(x, side(x)) for x in np.linspace(3, 62, 16)]
    body = prism(Polygon([(0, 0), (62, 0), (62, side(62))] + pts[::-1][1:] + [(0, 0.8)]), 'y', -32.5, 32.5)
    body = cut(body, prism(Polygon([(-4.2, -1), (4.2, -1), (4.2, .2), (.3, 8.6), (-.3, 8.6), (-4.2, .2)]), 'x', 48, 80))
    P['orange'] = [at(body, x=-31)]
    for k in (0, 1, 2):
        x = 12 + 16 * k
        a = prism(Polygon([(x - 4, -16), (x + 2, -16), (x + 11, 0), (x + 2, 16), (x - 4, 16), (x + 5, 0)]), 'z', -5, 30)
        s = prism(Polygon([(u, side(max(0, u)) - .4) for u in np.linspace(3, 61, 16)] + [(u, side(max(0, u)) + .5) for u in np.linspace(61, 3, 16)]), 'y', -20, 20)
        P.setdefault('white', []).append(at(both(a, s), x=-31))
    for y in (-31, 31):
        s = prism(Polygon([(u, max(.2, side(max(0, u)) - .6)) for u in np.linspace(4, 62, 16)] + [(u, side(max(0, u)) + 2.4) for u in np.linspace(62, 4, 16)]), 'y', y - 1.5, y + 1.5)
        P.setdefault('dark', []).append(at(s, x=-31))
    return finish(P)


def r_table():
    P = {}
    q = [(0, 0), (112, 0), (112, .8), (109, 1.2), (74, 13), (38, 13), (3, 1.2), (0, .8)]
    body = cut(prism(Polygon(q), 'y', -32.5, 32.5), at(prism(pointed(24, 9.5), 'y', -60, 60), x=56))
    P['yellow'] = [at(body, x=-56)]
    for i in range(6):
        P.setdefault('dark', []).append(at(rb(40 + i * 5.4 - .1, 42.9 + i * 5.4, -32, 32, 12.5, 13.5, .5), x=-56))
    for s in (1, -1):
        for x in (12, 23):
            z = 1.2 + (x - 3) * 11.8 / 35
            a = prism(Polygon([(-3, -13), (1, -13), (7, 0), (1, 13), (-3, 13), (3, 0)]), 'z', -.6, .55)
            a = at(at(a, ry=-math.degrees(math.atan(11.8 / 35))), x=x - 56, z=z)
            P.setdefault('white', []).append(a if s > 0 else flipx(a))
    return finish(P)


def flipx(o):
    return move(o, rz=180)


def r_bumps():
    P = {}
    for i, x in enumerate((-18, 0, 18)):
        pts = [(x + 7.5 * math.cos(math.pi * k / 14), .5 + 3.9 * math.sin(math.pi * k / 14)) for k in range(15)] + [(x - 7.5, 0), (x + 7.5, 0)]
        n = 5
        for k in range(n):
            w = 65.0 / n
            P.setdefault('yellow' if (k + i) % 2 else 'dark', []).append(prism(Polygon(pts), 'y', -32.5 + w * k, -32.5 + w * (k + 1)))
    P['dark'].append(rb(-26, 26, -4, 4, 0, .8))
    return finish(P)


def r_boost():
    P = {'dark': [rtop(-27, 27, -28, 28, 0, 1.4, 5, .5)]}
    for i, x in enumerate((-16, 0, 16)):
        a = Polygon([(x - 8, -20), (x, -20), (x + 11, 0), (x, 20), (x - 8, 20), (x + 3, 0)])
        P.setdefault('yellow' if i != 1 else 'orange', []).append(roll_top(prism(a.buffer(-1).buffer(1), 'z', 1.0, 2.4), 2.4, .5))
    return finish(P)


def blob(r, n, amp, seed=0):
    return Polygon([((r + amp * math.sin(n * a + seed) + amp * .5 * math.sin((n + 2) * a + 1 + seed)) * math.cos(a), (r + amp * math.sin(n * a + seed)) * math.sin(a)) for a in np.linspace(0, TAU, 73)[:-1]])


def r_oil():
    P = {'dark': [roll_top(prism(blob(14, 5, 2.2), 'z', 0, 1.4), 1.4, .6)], 'pink': [], 'blue': []}
    P['dark'].append(roll_top(prism(disc(15.5, 11.5, 3), 'z', 0, 1.3), 1.3, .5))
    P['blue'].append(at(prism(blob(6.5, 3, 1.0, 1), 'z', .9, 1.8), x=-3, y=2))
    P['pink'].append(at(prism(blob(3.2, 3, .6, 2), 'z', 1.2, 2.2), x=-3.5, y=2.5))
    return finish(P)


def r_cone():
    P = {'orange': [rtop(-8, 8, -8, 8, 0, 2, 2.5), lathe((5.6, 1.5), (4.5, 6.5)), lathe((3.7, 10.4), (2.6, 15), (1.9, 19.6), (1.0, 20.2), seg=32)], 'white': [lathe((4.75, 6.2), (3.75, 10.7))]}
    P['orange'].append(lathe((4.2, 6), (3.2, 11)))
    return finish(P)


def r_stack():
    P = {'dark': [tyre(10, 6, 0), tyre(10, 6, 5.8), tyre(9.6, 6, 11.6)], 'white': [], 'red': []}
    for i, z in enumerate((3, 8.8, 14.6)):
        r = 10.35 if i < 2 else 9.95
        P['red' if i == 1 else 'white'].append(revolve([(r - 1.6, z - 1.7), (r - .1, z - 1.3), (r, z), (r - .1, z + 1.3), (r - 1.6, z + 1.7)], 28))
    P['dark'].append(cyl(6.2, 0, 14, 20))
    return finish(P)


def r_barrel():
    P = {'red': [lathe((7.2, 0), (7.8, .8), (8.3, 5), (8.3, 6)), lathe((8.3, 12), (8.3, 13), (7.8, 17.4), (7.2, 18.2))], 'white': [lathe((8.3, 5.8), (8.7, 9), (8.3, 12.2))], 'dark': []}
    P['dark'].append(at(cyl(5.8, 17.8, 18.9, 28), 0))
    for z in (4.4, 13.7):
        P['dark'].append(revolve([(7, z - 1.2), (8.6, z - .4), (8.8, z), (8.6, z + .4), (7, z + 1.2)], 32))
    return finish(P)


def r_wall():
    P = {}
    n = 5
    sec = Polygon([(-6, 0), (6, 0), (6, 2.5), (2.6, 7), (2.0, 14), (1.2, 15), (-1.2, 15), (-2.0, 14), (-2.6, 7), (-6, 2.5)])
    for i in range(n):
        P.setdefault('red' if i % 2 == 0 else 'white', []).append(prism(sec, 'x', -25 + 10 * i, -15 + 10 * i))
    return finish(P)


def r_star():
    P = {'yellow': [], 'blue': [lathe((7.5, 0), (7.5, 1.5), (6, 3), (3.4, 4.2)), prism(Polygon([(-2.4, 3.8), (2.4, 3.8), (6, 9.2), (5, 10.4), (-5, 10.4), (-6, 9.2)]), 'x', -2.1, 2.1)]}
    s = star(9.5, .52).buffer(-.8).buffer(1.2, quad_segs=3)
    P['yellow'].append(at(bevel(prism(s, 'x', -2.2, 2.2), .7, 2, 40), z=15.6))
    return finish(P)


# ---------------------------------------------------------------- gates over the road (back flat at x = -6)
# A second colour on the flat back starts 0.8 mm inside it, or the two would fight over the same face.
def feet(P, role, d=8.0, h=16, w=13, x0=-6.0):
    for s in (1, -1):
        o = prism(dovetail(0.0, 1.5), 'z', 1.9, T + 4.6)
        o = at(o, y=F) if s > 0 else at(at(o, y=F), rz=180)
        b = prism(sbox(x0, F, d, F + w), 'z', 0, h) if s > 0 else prism(sbox(x0, -F - w, d, -F), 'z', 0, h)
        P.setdefault(role, []).append(fuse(b, o))


def slab(pg, role, P, x0=-6.0, x1=6.0, b=.8):
    o = prism(pg, 'x', x0, x1)
    P.setdefault(role, []).append(roll_x(o, x1, b) if b else o)


def back(P, role, pg, other):
    """Brings a second colour down to the bed where the first one is not in the way."""
    P.setdefault(role, []).append(prism(pg.difference(other), 'x', -6.0, -5.0))


def roll_x(o, x, w):
    o = move(o, ry=-90)       # x becomes z
    return move(roll_top(o, x, w), ry=90)


def o_gantry():
    P = {}
    feet(P, 'support', 8, 5, 14, -5.2)
    out = rrect(0, 41, 118, 82, 6)
    inn = sbox(-46, -9, 46, 40).union(rrect(0, 44, 92, 28, 12))
    slab(out.difference(inn).intersection(sbox(-70, 0, 70, 90)), 'grey', P, -6, 5)
    slab(rrect(0, 70, 122, 20, 3), 'dark', P, -5.2, 7.5)
    back(P, 'dark', rrect(0, 70, 122, 20, 3), out.difference(inn))
    for i in range(5):
        y = -26 + 13 * i
        P.setdefault('red', []).append(at(cyl(4.4, 7, 9.6, 24, 'x', 1), y=y, z=70))
        P.setdefault('grey', []).append(at(revolve([(4.0, 7), (5.8, 7), (5.8, 8.7), (4.0, 8.7)], 24, 'x'), y=y, z=70))
    for s in (1, -1):
        for i in range(4):
            for j in range(4):
                if (i + j) % 2 == 0:
                    P.setdefault('white', []).append(at(rb(7, 8.2, s * 47 - 8 + 4 * i, s * 47 - 4.02 + 4 * i, 62 + 4 * j, 65.98 + 4 * j, .1), 0))
        P.setdefault('yellow', []).append(at(roll_x(prism(star(7, .5), 'x', -6, 3), 3, .6), y=s * 47, z=86))
    return finish(P)


def o_arch():
    P = {}
    feet(P, 'red', 8, 9, 13)
    n, r = 13, 52.5
    for i in range(n):
        th = np.linspace(180 * i / n, 180 * (i + 1) / n, 7)
        fr = [Frame((0, r * math.cos(rad(a)), 8 + (r + 6) * math.sin(rad(a))), (1, 0, 0), (0, math.cos(rad(a)) * (r + 6), math.sin(rad(a)) * r)) for a in th]
        for f in fr:
            f.n = f.n / np.linalg.norm(f.n)
        pr = [(max(-6.0, 7.6 * math.cos(a)), 7.2 * math.sin(a)) for a in np.linspace(0, TAU, 21)[:-1]]
        P.setdefault('red' if i % 2 == 0 else 'white', []).append(sweep(fr, pr))
    slab(rrect(0, 66, 46, 16, 4), 'dark', P, -5.2, 9.5)
    back(P, 'dark', rrect(0, 66, 46, 16, 4), LineString([(r * math.cos(rad(a)), 8 + (r + 6) * math.sin(rad(a))) for a in range(0, 181, 5)]).buffer(4.3))
    for i in range(8):
        for j in range(2):
            if (i + j) % 2 == 0:
                P['white'].append(rb(9, 10.3, -20 + 5 * i, -15.02 + 5 * i, 61 + 5 * j, 65.98 + 5 * j, .1))
    return finish(P)


def ring(r1, r0, up=0.0):
    a = Point(0, up).buffer(r1, quad_segs=24).union(sbox(-r1, 0, r1, up + .01)).difference(Point(0, up).buffer(r0, quad_segs=24).union(sbox(-r0, -1, r0, up + .01)))
    return a.intersection(sbox(-200, 0, 200, 300))


def o_tyre():
    P = {}
    feet(P, 'dark', 9, 7, 13)
    slab(ring(68, 46.5, 4), 'dark', P, -6, 9, 2.2)
    slab(ring(53, 45.6, 4), 'grey', P, -5.2, 10, 1)
    slab(ring(62.6, 60.2, 4), 'yellow', P, 8, 9.9, 0)
    for i in range(19):
        a = 4.5 + 171 * i / 18
        P['dark'].append(at(prism(Polygon([(66, -3.4), (71, -2.2), (71, 2.2), (66, 3.4)]), 'x', -6, 7), rx=a, z=4))
    for i in range(7):
        a = 180 * (i + .5) / 7
        P.setdefault('yellow', []).append(at(cyl(2.2, 9.5, 11.2, 16, 'x', .5), y=49.4 * math.cos(rad(a)), z=4 + 49.4 * math.sin(rad(a))))
    return finish(P)


def flame(r, h, w, lean=0):
    pts = []
    for t in np.linspace(0, 1, 9):
        pts.append((w * (math.sin(math.pi * min(1, t * .9 + .18)) ** 1.2), h * t))
    L = [(-a * 1.0 + lean * (y / h) ** 2, y) for a, y in pts]
    R = [(a + lean * (y / h) ** 2, y) for a, y in pts][::-1]
    return Polygon(L + R[1:] if abs(L[-1][0] - R[0][0]) < .01 else L + R).buffer(0)


def o_fire():
    P = {}
    feet(P, 'dark', 7, 7, 13)
    slab(ring(56, 46.5, 4), 'dark', P, -6, 6.6, 1.2)
    n = 15
    for i in range(n):
        a = 180 * (i + .5) / n - 90
        big = 1.0 if i % 2 == 0 else .72
        f = flame(0, 26 * big, 7.4 * big + 1, 5 if i % 4 < 2 else -5)
        o = at(roll_x(prism(f, 'x', -6, 2 + 1.4 * big), 2 + 1.4 * big, .7), z=52)
        o = at(at(o, rx=a), z=4)
        P.setdefault('orange', []).append(cut(o, prism(ring(56.02, 40, 4), 'x', -8, -5.2)))
        g = flame(0, 15 * big, 4.4 * big + .4, 3 if i % 4 < 2 else -3)
        o = at(prism(g, 'x', 1.6, 3.4 + 1.4 * big), z=54.4)
        P.setdefault('yellow', []).append(at(at(o, rx=a), z=4))
    return finish(P)


def o_dino():
    P = {}
    feet(P, 'green', 8.4, 12, 12.4)
    mouth = Polygon([(-46.5, -1), (46.5, -1), (46.5, 24), (42, 36), (30, 45), (0, 48), (-30, 45), (-42, 36), (-46.5, 24)]).buffer(-9).buffer(9, quad_segs=6).union(sbox(-46.5, -1, 46.5, 12))
    head = Polygon([(-60, 0), (60, 0), (62, 24), (60, 44), (52, 60), (38, 70), (18, 74), (-18, 74), (-38, 70), (-52, 60), (-60, 44), (-62, 24)]).buffer(-14).buffer(14, quad_segs=8)
    slab(head.union(sbox(-59, 0, -50, 10)).union(sbox(50, 0, 59, 10)).difference(mouth.buffer(0.6, join_style=2)), 'green', P, -6, 9, 2.5)
    lip = mouth.buffer(4, join_style=1).difference(mouth).intersection(sbox(-60, 8, 60, 90))
    slab(lip, 'red', P, -5.2, 10.5, 1)
    for i in range(9):
        y = -36 + 9 * i
        top = 48.2 - (abs(y) / 46) ** 3 * 12
        h = 13 if i % 2 == 0 else 9.5
        P.setdefault('white', []).append(roll_x(prism(Polygon([(y - 4.2, top + 1.5), (y + 4.2, top + 1.5), (y + .6, top - h), (y - .6, top - h)]), 'x', -6, 6), 6, 1))
    for s in (1, -1):
        P['green'].append(at(cyl(14, -6, 10, 36, 'x', 2.5), y=s * 25, z=78))
        P['white'].append(at(cyl(9.6, 9, 12, 32, 'x', 1), y=s * 25, z=79))
        P.setdefault('dark', []).append(at(cyl(5, 11, 13.4, 24, 'x', .8), y=s * 22.6, z=78))
        P['white'].append(at(cyl(1.6, 13, 14.2, 14, 'x', .3), y=s * 21, z=80.6))
        P['dark'].append(at(cyl(2.6, 8.4, 9.8, 16, 'x', .4), y=s * 8, z=62))
        for k, (a, b, r) in enumerate(((54, 34, 3.4), (56, 45, 2.4), (47, 57, 2.8))):
            P.setdefault('yellow', []).append(at(cyl(r, 8, 9.9, 18, 'x', .5), y=s * a, z=b))
    for i in range(3):
        y = -9 + 9 * i
        P['yellow'].append(roll_x(prism(Polygon([(y - 5, 72.6), (y + 5, 72.6), (y, 86 if i == 1 else 82)]).buffer(-.8).buffer(.8), 'x', -6, 5), 5, .8))
    return finish(P)


def o_tunnel():
    """A hill with a pointed tunnel; prints standing."""
    P = {}
    n, m = 34, 40
    L = 34.0

    def hgt(x, y):
        k = (1 - (abs(x) / 40) ** 3.2 * .34)
        r = max(0.0, 1 - (abs(y) / 66) ** 2.3)
        return max(0, 78 * r ** .62 * k + 1.6 * math.sin(x * .31 + y * .11) + 1.5 * math.sin(y * .27 + 1) * math.cos(x * .2))
    vs, fs = [], []
    ys = [66 * math.sin(math.pi / 2 * (2 * j / m - 1)) for j in range(m + 1)]
    for i in range(n + 1):
        for j in range(m + 1):
            x = -L + 2 * L * i / n
            vs.append((x, ys[j], max(3.0, hgt(x, ys[j]))))
    k = len(vs)
    vs += [(x, y, 0) for x, y, _ in vs]
    q = lambda i, j: i * (m + 1) + j
    for i in range(n):
        for j in range(m):
            fs.append((q(i, j), q(i + 1, j), q(i + 1, j + 1), q(i, j + 1)))
            fs.append((k + q(i, j), k + q(i, j + 1), k + q(i + 1, j + 1), k + q(i + 1, j)))
    for i in range(n):
        fs += [(q(i, 0), k + q(i, 0), k + q(i + 1, 0), q(i + 1, 0)), (q(i, m), q(i + 1, m), k + q(i + 1, m), k + q(i, m))]
    for j in range(m):
        fs += [(q(0, j), q(0, j + 1), k + q(0, j + 1), k + q(0, j)), (q(n, j), k + q(n, j), k + q(n, j + 1), q(n, j + 1))]
    hill = mk(vs, fs)
    op = Polygon([(-F, -1), (F, -1), (F, 16), (.1, 15.8 + F * 1.1), (-.1, 15.8 + F * 1.1), (-F, 16)])
    hill = cut(hill, prism(op.buffer(0.7, join_style=2), 'x', -60, 60))
    P['green'] = [hill]
    # stone portals
    rim = op.buffer(5.5, join_style=2).difference(op).intersection(sbox(-80, 0, 80, 90))
    for s in (1, -1):
        x0, x1 = (29, 37.5) if s > 0 else (-37.5, -29)
        P.setdefault('grey', []).append(bevel(prism(rim, 'x', x0, x1), .8, 1, 50))
    for s in (1, -1):
        t = foot_tab()
        t = at(t, y=F) if s > 0 else at(at(t, y=F), rz=180)
        b = prism(sbox(-9, F - .0, 9, F + 6) if s > 0 else sbox(-9, -F - 6, 9, -F), 'z', 0, 12)
        P['green'].append(fuse(b, t))
    for x, y, r in ((-14, 14, 1), (12, -22, .85), (6, 28, .75), (-10, -36, .7)):
        z = hgt(x, y) - 1.5
        P['green'].append(at(pine(1), x=x, y=y, z=z, s=r * .72))
        P.setdefault('brown', []).append(at(cyl(2.4, -2, 7, 12), x=x, y=y, z=z, s=r * .72))
    P['yellow'] = [at(at(prism(star(4.4, .5), 'x', 37, 38.6), 0), z=20 + F + .5)]
    return finish(P)


def pine(k=1):
    o = []
    for r, z0, h in ((9.4, 5, 12), (7.6, 12.5, 10.5), (5.6, 19.5, 10)):
        o.append(lathe((r * .25, z0 - r * .52), (r, z0 + r * .28), (r * .93, z0 + r * .5), (r * .12, z0 + h), seg=14))
    return join(*o)


# ---------------------------------------------------------------- beside the road
def s_stand():
    P = {'blue': [base(84, 12, 4)], 'grey': []}
    prof = [(3, 0), (40, 0), (40, 27), (34, 27), (34, 21), (24, 21), (24, 14.5), (14, 14.5), (14, 8), (3, 8)]
    P['grey'].append(bevel(prism(Polygon(prof), 'x', -42, 42), .7, 1, 50))
    P['blue'] += [rtop(-44, -40, 3, 41, 0, 31, 1.5), rtop(40, 44, 3, 41, 0, 31, 1.5)]
    cols = ('red', 'yellow', 'white', 'green', 'orange', 'pink')
    k = 0
    for row, (y, z) in enumerate(((9.5, 8), (19.5, 14.5), (29.8, 21))):
        for i in range(8 - row % 2):
            x = -34 + 9.7 * i + (4.8 if row % 2 else 0)
            k += 1
            if (k * 7) % 11 == 3:
                continue
            c = cols[(k * 5 + row) % 6]
            P.setdefault(c, []).append(at(lathe((3.1, 0), (3.3, 2), (2.4, 5), (1.2, 6.2), seg=14), x=x, y=y, z=z - .3))
            P.setdefault('skin', []).append(at(ball(2.5, 14), x=x, y=y, z=z + 7))
            if k % 3 == 0:
                P[c].append(at(lathe((2.75, 0), (2.5, 1.2), (.9, 2.6), seg=14), x=x, y=y, z=z + 7.3))
    return finish(P)


def s_garage():
    P = {'grey': [base(66, 38, 3)], 'white': [], 'red': [], 'dark': [], 'yellow': []}
    P['white'].append(rb(-30, 30, 8, 36, 2, 26, 1))
    P['white'].append(loft([[(-a, 8 - b, z), (a, 8 - b, z), (a, 35.9 + c, z), (-a, 35.9 + c, z)] for a, b, c, z in ((29.9, -.1, 0, 22.4), (32.5, 3, 1.6, 25.8))]))      # carries the eaves
    P['red'].append(prism(Polygon([(5, 25.6), (7, 25.6), (37.5, 25.6), (38.5, 26.6), (38.5, 30), (22, 38), (5, 30)]), 'x', -32.5, 32.5))
    for x in (-15.5, 15.5):
        P['dark'].append(rb(x - 11.5, x + 11.5, 7.2, 10, 3, 20, .4))
        for i in range(4):
            P['grey'].append(at(prism(Polygon([(8.5, 0), (7.3, 0), (6.6, .8), (6.6, 3), (8.5, 3)]), 'x', x - 10.8, x + 10.8), z=4.2 + 4 * i))
        P['yellow'].append(prism(Polygon([(9, 19), (8.1, 19), (7, 20.3), (7, 22.4), (9, 22.4)]), 'x', x - 12.6, x + 12.6))
    w = star(5.5, .5)
    P['yellow'].append(at(at(roll_top(prism(w, 'z', 0, 1.7), 1.7, .5), rx=90 - 25.2), y=13.6, z=34.4))
    P['dark'].append(at(tyre(5, 4), x=25.5, y=3.0 + 2, z=2.8))
    P['dark'].append(at(tyre(5, 4), x=25.5, y=5.0, z=6.6))
    return finish(P)


def s_light():
    P = {'support': [base(24, 22, 4)], 'grey': [], 'yellow': [], 'dark': []}
    P['grey'].append(at(lathe((5, 3), (3.4, 9), (2.6, 62), seg=16), y=11))
    P['dark'].append(prism(Polygon([(8.5, 53), (12.5, 53), (15.5, 60), (15.5, 82), (8.5, 82), (8.5, 60)]), 'x', -4, 4))
    head = Polygon([(-2, 48.5), (2, 48.5), (19, 66), (19, 84), (-19, 84), (-19, 66)]).buffer(-1).buffer(1)
    P['dark'].append(at(prism(head, 'y', 7.5, 12.5), 0))
    for i in range(3):
        for j in range(2):
            P['yellow'].append(at(cyl(4.1, 6.7, 8.6, 20, 'y', .5), x=-11.2 + 11.2 * i, z=68.4 + 9.6 * j))
    return finish(P)


def s_flags():
    P = {'support': [base(62, 16, 4)], 'white': []}
    for i, c in enumerate(('red', 'yellow', 'blue')):
        x, h = -23 + 21 * i, 52 + (6 if i == 1 else 0)
        P['white'].append(at(cyl(1.9, 3, h, 12, 'z', .6), x=x, y=9))
        P['white'].append(at(ball(2.6, 14), x=x, y=9, z=h + 1))
        P.setdefault(c, []).append(at(prism(Polygon([(0, h - 21), (0, h - 1), (4, h - .4), (16, h - 7), (16.6, h - 8.6), (15.4, h - 8.6)]), 'y', -1, 1), x=x, y=9))
    return finish(P)


def s_billboard():
    P = {'support': [base(66, 18, 4)], 'dark': [], 'yellow': [], 'red': [], 'white': []}
    P['dark'].append(rb(-32, 32, 7.5, 13.5, 3, 42, 1))
    P['white'].append(at(roll_y(prism(rrect(0, 24, 58, 29, 3), 'y', 5.9, 8)), 0))
    P['dark'].append(prism(Polygon([(7.7, 7.7), (5.95, 9.55), (5.95, 10), (7.7, 10)]), 'x', -26, 26))       # carries the picture's lower edge
    bolt = Polygon([(-3, 36), (7, 36), (2.5, 27), (9, 27), (-5, 12.5), (-1, 22.5), (-7.5, 22.5)])
    P['yellow'].append(prism(bolt, 'y', 5.2, 7))
    for s in (1, -1):
        P['red'].append(at(prism(star(6.2, .5), 'y', 5.3, 7), x=s * 19.5, z=24))
        P['dark'].append(at(lathe((2.4, 0), (2.4, 4), (1.6, 5), seg=14), x=s * 26, y=10.5, z=41))
        P['yellow'].append(at(ball(2.9, 14), x=s * 26, y=10.5, z=47.5))
    return finish(P)


def roll_y(o):
    return o


def s_tyres():
    P = {'support': [base(76, 13, 2.4)], 'dark': [], 'red': [], 'white': []}
    for i in range(5):
        x = -29 + 14.5 * i
        for k in range(3 if i % 2 == 0 else 2):
            P['dark'].append(at(tyre(7.6, 5), x=x, y=12.5, z=5 * k * .97))
            z = 2.5 + 5 * k * .97
            if (k + i) % 2 == 0:
                r = 7.85
                P['red' if i % 2 == 0 else 'white'].append(at(revolve([(r - 1.3, z - 1.4), (r, z - .8), (r, z + .8), (r - 1.3, z + 1.4)], 28), x=x, y=12.5))
    return finish(P)


def s_podium():
    P = {'support': [base(66, 28, 3)], 'white': [], 'yellow': [], 'red': [], 'blue': [], 'dark': []}
    for x, h, c in ((0, 22, 'yellow'), (-20.5, 16, 'red'), (20.5, 11.5, 'blue')):
        P['white'].append(rtop(x - 10, x + 10, 7, 26, 2, h, 1.2, .8))
        P[c].append(rb(x - 10.3, x + 10.3, 6.7, 26.3, h - 4.6, h - 1.8, 1.3))
    dig = {0: Polygon([(-2.6, 8), (-1.2, 10.8), (1.4, 10.8), (1.4, 3), (-1.4, 3), (-1.4, 8)])}
    P['dark'].append(prism(dig[0], 'y', 6.3, 8))
    P['dark'].append(at(prism(Polygon([(-2.8, 7.6), (-2.8, 9.4), (2.8, 9.4), (2.8, 5.4), (-.6, 5.4), (-.6, 4.6), (2.8, 4.6), (2.8, 3), (-2.8, 3), (-2.8, 7), (.8, 7), (.8, 7.6)]), 'y', 6.3, 8), x=-20.5))
    P['dark'].append(at(prism(Polygon([(-2.4, 6.6), (-2.4, 3), (2.4, 3), (2.4, 9), (-2.4, 9), (-2.4, 7.5), (.7, 7.5), (.7, 6.6)]).difference(sbox(-2.6, 4.4, .6, 5.2)), 'y', 6.3, 8), x=20.5, z=-1.2))
    # the cup
    cup = lathe((5, 21.6), (5, 23.4), (2.0, 25.5), (1.7, 28.4), (4.0, 31), (6.4, 35), (7.2, 42), (6.6, 42.4), (5.6, 40.4), seg=28)
    P['yellow'].append(at(cup, y=16.5))
    for s in (1, -1):
        h = tube(arcpath([(s * 5.4, 16.5, 32.6), (s * 11.4, 16.5, 38.6), (s * 11.2, 16.5, 40.8), (s * 6.2, 16.5, 40.6)], 2.2, 4), 1.15, 10)
        P['yellow'].append(h)
    return finish(P)


def s_pines():
    P = {'grass': [base(58, 26, 3.4)], 'green': [], 'brown': []}
    for x, y, s in ((-16, 14, 1.25), (4, 17, 1.6), (20, 12, 1.0)):
        P['green'].append(at(pine(), x=x, y=y, z=2.5, s=s))
        P['brown'].append(at(cyl(2.6, -1, 5, 12), x=x, y=y, z=3, s=s))
    P['grey'] = [at(lathe((4, 0), (4.4, 2), (2.6, 4.6), seg=9), x=-3, y=7.6, z=3)]
    return finish(P)


def s_cactus():
    P = {'sand': [base(44, 24, 3.6)], 'green': [], 'pink': []}

    def stem(r, z0, z1, n=10):
        rr = [(0, z0)] + [(r, z0)] + [(r, z1 - r)] + [(r * math.cos(rad(a)), z1 - r + r * math.sin(rad(a))) for a in (25, 50, 72)] + [(0, z1)]
        return revolve(rr, 24)
    P['green'].append(at(stem(6, 0, 40), x=0, y=13, z=2.8))
    for s, z, h in ((1, 12, 34), (-1, 18, 38)):
        P['green'].append(tube(arcpath([(0, 13, z), (s * 13, 13, z + 13), (s * 13, 13, h)], 6, 5), 3.7, 16))
        P['green'].append(at(ball(3.7, 16), x=s * 13, y=13, z=h))
        P['pink'].append(at(lathe((1, 0), (2.8, 2), (2.0, 3.4), seg=8), x=s * 13, y=13, z=h + 3))
    P['pink'].append(at(lathe((1.4, 0), (4, 2.8), (2.8, 4.6), seg=8), x=0, y=13, z=42))
    P['grey'] = [at(lathe((3.6, 0), (4, 1.6), (2.2, 3.8), seg=8), x=-15, y=9, z=3.2), at(lathe((2.4, 0), (2.8, 1.2), (1.6, 2.8), seg=7), x=16, y=7.6, z=3.2)]
    return finish(P)


def s_volcano():
    P = {'brown': [base(50, 12, 3)], 'red': [], 'orange': [], 'yellow': []}
    R = lambda a, r: r * (1 + .05 * math.sin(5 * a) + .03 * math.sin(9 * a + 1))
    rings = []
    for h, r in ((0, 27), (2, 26.6), (12, 21), (24, 14.6), (34, 10.6), (38, 9.8)):
        rings.append([(R(a, r) * math.cos(a), 28 + R(a, r) * math.sin(a), h) for a in np.linspace(0, TAU, 49)[:-1]])
    P['brown'].append(loft(rings))
    P['red'].append(at(lathe((8.9, 36), (8.6, 39.4), (6, 40.4), seg=28), y=28))
    for a, w, e in ((-100, 4.4, .16), (-62, 3.2, .45), (-135, 3.0, .36), (20, 3.4, .5), (160, 3.6, .3)):
        q = []
        for h, r in ((38.6, 9), (34, 10.8), (24, 14.9), (12, 21.4), (3, 26.4)):
            if (38 - h) / 38 > 1 - e:
                break
            q.append((math.cos(rad(a)) * (r - 1.7), 28 + math.sin(rad(a)) * (r - 1.7), h - .6))
        P['red'].append(tube(q, [w * (.8 + .16 * i) for i in range(len(q))], 12))
        P['red'].append(at(ball(w * (.8 + .16 * (len(q) - 1)) * 1.05, 14), x=q[-1][0], y=q[-1][1], z=q[-1][2]))
    for x, y, r, z in ((0, 27, 5.0, 42), (4, 30, 3.8, 45.4), (-3.4, 29.6, 3.4, 46.4), (.6, 28, 2.8, 50)):
        P['orange' if r > 3.5 else 'yellow'].append(at(ball(r, 16), x=x, y=y, z=z))
    return finish(P)


def s_lighthouse():
    P = {'grey': [base(38, 36, 4)], 'red': [], 'white': [], 'yellow': [], 'dark': []}
    z, n = 3.6, 5
    for i in range(n):
        r0, r1 = 11.5 - 1.05 * i, 11.5 - 1.05 * (i + 1)
        P['red' if i % 2 == 0 else 'white'].append(at(lathe((r0, z + 9.6 * i), (r1, z + 9.6 * (i + 1) + .1), seg=32), y=19))
    t = z + 9.6 * n
    P['dark'].append(at(lathe((6.2, t - .1), (9.2, t + 2.9), (9.2, t + 4.4), seg=32), y=19))
    P['yellow'].append(at(lathe((5.4, t + 4.2), (5.4, t + 12), seg=20), y=19))
    P['red'].append(at(lathe((5.5, t + 11.6), (8.2, t + 14), (1.2, t + 20.6), (1.2, t + 23), seg=32), y=19))
    P['dark'].append(at(rb(-2.6, 2.6, 6.6, 12, 3, 12, 1), 0))
    P['white'].append(at(rb(-3.4, 3.4, 7.4, 12, 3, 13, 1), 0))
    return finish(P)


def s_rocket():
    P = {'support': [base(34, 34, 4)], 'white': [], 'red': [], 'blue': [], 'yellow': [], 'dark': []}
    P['dark'].append(at(lathe((5.4, 3.6), (4.4, 8), (6.4, 11.4), seg=28), y=18))
    P['white'].append(at(lathe((6.2, 10.6), (9.4, 17), (10.4, 27), (9.4, 39), (7.6, 46), seg=36), y=18))
    P['red'].append(at(lathe((7.7, 45.6), (5.6, 52), (3.2, 57.4), (1.2, 61.6), seg=36), y=18))
    P['red'].append(at(revolve([(8.4, 17), (10.6, 19.4), (10.9, 21), (8.6, 22)], 36), y=18))
    for k in range(3):
        f = prism(Polygon([(7, 14), (16.4, 3.4), (16.8, 9), (9, 27), (7, 27)]), 'y', -1.5, 1.5)
        P['red'].append(at(f, y=18, rz=30 + 120 * k))
    P['yellow'].append(at(revolve([(2.9, -11.6), (4.9, -11.6), (4.9, -7), (2.9, -7)], 24, 'y'), y=18, z=33))
    P['blue'].append(at(cyl(3.2, -11.2, -7, 24, 'y'), y=18, z=33))
    return finish(P)


def s_duck():
    P = {'blue': [], 'yellow': [], 'orange': [], 'dark': [], 'white': []}
    P['blue'].append(base(50, 34, 3.6))
    for r in (14.6, 18.6):
        P['white'].append(at(revolve([(r - .9, 3.2), (r + .9, 3.2), (r + .7, 4.2), (r - .7, 4.2)], 40), y=17.5, s=(1.1, .78, 1)))
    b = [((x), 0) for x in range(1)]
    body = []
    for h, r, dx in ((3, 10.5, 0), (5, 13, 0), (9, 14.6, .4), (13.5, 14, 1), (17, 11.6, 1.6), (19.5, 7.6, 1.6), (20.6, 3, 1.4)):
        body.append([(-dx + r * 1.12 * math.cos(a) - (3.8 * max(0, -math.cos(a)) ** 3 * (h / 14)), 17.5 + r * .82 * math.sin(a), h + (3.4 * max(0, -math.cos(a)) ** 4 * (h / 14))) for a in np.linspace(0, TAU, 37)[:-1]])
    P['yellow'].append(loft(body))
    P['yellow'].append(at(ball(9.2, 28), x=5.6, y=17.5, z=27))
    P['orange'].append(at(ball(4, 18), x=14.4, y=17.5, z=25.6, s=(1.25, 1.15, .8)))
    for s in (1, -1):
        P['dark'].append(at(ball(1.7, 14), x=11.6, y=17.5 + s * 6.0, z=29.4))
        P['white'].append(at(ball(.7, 10), x=13.0, y=17.5 + s * 6.0, z=30.2))
        P['yellow'].append(at(ball(7.6, 20), x=-3, y=17.5 + s * 9.6, z=13, s=(1.2, .42, .75), ry=-12))
    P['red'] = [at(lathe((5.8, 32.6), (7.4, 34.4), (6.6, 36), (2, 41), (1, 42), seg=20), x=4.8, y=17.5, z=-.5)]
    return finish(P)


def _p(name, fn, kind, **k):
    return (name, fn, kind, k)


PROPS = {
    # len: room along the road; half: half width (road props that stand in one lane); top: height above the road
    'kicker': _p('Launch ramp', r_kicker, 'road', len=66, act='ramp', h=[[-31, 0], [-28, .3], [-16, 1.8], [0, 5.3], [16, 10], [31, 15]]),
    'table': _p('Table jump', r_table, 'road', len=114, act='ramp', h=[[-56, .5], [-53, 1.2], [-18, 13], [18, 13], [53, 1.2], [56, .5]]),
    'bumps': _p('Speed bumps', r_bumps, 'road', len=54, act='bumps'),
    'boost': _p('Boost pad', r_boost, 'road', len=56, act='boost'),
    'oil': _p('Oil slick', r_oil, 'road', len=34, half=15, act='oil'),
    'star': _p('Star', r_star, 'road', len=18, half=8, act='star'),
    'cone': _p('Cone', r_cone, 'road', len=18, half=8, act='knock'),
    'barrel': _p('Barrel', r_barrel, 'road', len=18, half=9, act='knock'),
    'stack': _p('Tire stack', r_stack, 'road', len=22, half=10, act='block'),
    'wall': _p('Barrier', r_wall, 'road', len=54, half=6, act='block'),
    'gantry': _p('Start lights', o_gantry, 'over', deep=9, top=84),
    'arch': _p('Race arch', o_arch, 'over', deep=9, top=72),
    'tyre': _p('Giant tire', o_tyre, 'over', deep=11, top=72),
    'fire': _p('Ring of fire', o_fire, 'over', deep=6, top=82),
    'dino': _p('Dino mouth', o_dino, 'over', deep=13, top=90),
    'tunnel': _p('Tunnel', o_tunnel, 'over', deep=38, top=82, stand=1),
    'stand': _p('Grandstand', s_stand, 'side', w=88, d=41),
    'garage': _p('Pit garage', s_garage, 'side', w=66, d=39),
    'podium': _p('Winners podium', s_podium, 'side', w=66, d=28),
    'billboard': _p('Billboard', s_billboard, 'side', w=66, d=18),
    'light': _p('Floodlight', s_light, 'side', w=38, d=22),
    'flags': _p('Flags', s_flags, 'side', w=62, d=16),
    'tyres': _p('Tire wall', s_tyres, 'side', w=76, d=21),
    'pines': _p('Pine trees', s_pines, 'side', w=58, d=33),
    'cactus': _p('Cactus', s_cactus, 'side', w=44, d=24),
    'volcano': _p('Volcano', s_volcano, 'side', w=56, d=56),
    'lighthouse': _p('Lighthouse', s_lighthouse, 'side', w=38, d=36),
    'rocket': _p('Rocket', s_rocket, 'side', w=34, d=36),
    'duck': _p('Giant duck', s_duck, 'side', w=50, d=34),
}
PRINT = {k: [('y', -90)] for k, v in PROPS.items() if v[2] == 'over' and not v[3].get('stand')}
