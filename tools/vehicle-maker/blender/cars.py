"""The six vehicles, sculpted from one described surface each (see Skin in kit.py) and then cut and detailed."""
from kit import *
from kit import _polys

SIDES = (1, -1)


class Car:
    """Everything about one vehicle that its body, glass and parts need: the surfaces, and where things sit on them."""

    def __init__(s, **k):
        s.__dict__.update(k)
        s.ax = s.R - s.gh                 # axle height above the chassis bottom
        s.Rw = s.R + 0.8                  # wheel arch radius
        s.top = curve(*s.deck)            # hood, belt line and deck height along the middle
        s.plan = curve(*s.planw)          # half width along the car, as a share of the full half width
        s.sec = curve(*s.section)         # side section: share of the half width against height
        s.wsb, s.wst = s.wind             # windshield base and top (x, z)
        s.rgt, s.rgb = s.rear_glass       # rear glass top and base (x, z)
        s.roofz = curve(*s.roof)
        W = s.W2
        n = [int(round((s.nose - s.tail) / 1.2)), 34, 28]
        zt = max(z for _, z in s.deck)
        s.body = Skin(s.f_body, ((s.tail + 8, s.nose - 8), (-W + 7, W - 7), (5.5, min(z for _, z in s.deck[1:-1]) - 5)),
                      ((s.tail - 3, s.nose + 4), (-W - 3, W + 3), (-2, zt + 5)), n, (0.45, 0.6, 0.45))
        zr = max(z for _, z in s.roof)
        z0 = min(s.wsb[1], s.rgb[1]) - 2.2
        s.cab = Skin(s.f_cab, ((s.rgt[0] + 5, s.wst[0] - 5), (-s.cw + 7, s.cw - 7), (z0 + 1.0, zr - 5)),
                     ((s.rgb[0] - 6, s.wsb[0] + 6), (-s.cw - 2.5, s.cw + 2.5), (z0 - 1, zr + 3)), (44, 26, 17), (0.5, 0.6, 0.5))
        s.cab_z0 = z0
        big = (s.body.inner, s.body.outer)
        s.fine = s.finetop = Skin(s.f_body, big[0], big[1], [int((s.nose - s.tail) / 0.6), 64, 44], (0.2, 0.5, 0.3))

    # ---- surfaces (negative inside) ----
    def side_y(s, x, z):
        """Half width of the lower body at x and height z, before the edges are rounded."""
        w = s.W2 * s.plan(x) * s.sec(z)
        for xc in (s.xf, s.xr):          # muscle over the wheels
            r = np.hypot(x - xc, z - s.ax)
            up = 1 / (1 + np.exp(-(z - s.ax - 1) / 1.2))
            w = w + s.haunch * np.exp(-np.maximum(r - s.Rw, 0) ** 2 / 14) * up
        # the light catcher: a scooped door with a crisp upper lip, fading out at the wheels
        t = (z - s.scoop_z(x)) / s.scoop_h
        d = np.where(t > 0, np.exp(-(t / 0.34) ** 2), np.exp(-(t / 1.0) ** 2))
        fade = np.clip((s.xf - s.Rw - x) / 5, 0, 1) * np.clip((x - s.xr - s.Rw) / 5, 0, 1)
        w = w - s.scoop_d * d * fade
        # shoulder crease the length of the car
        t = (z - s.crease_z(x)) / 1.0
        w = w - s.crease_d * np.where(t > 0, 1 - np.exp(-t * 1.3), 0) + 0 * x
        return w

    def scoop_z(s, x):
        return s.scoop[0] + (s.scoop[1] - s.scoop[0]) * (x - s.xf) / (s.xr - s.xf)

    def crease_z(s, x):
        return s.crease[0] + (s.crease[1] - s.crease[0]) * (x - s.nose) / (s.tail - s.nose)

    def deck_z(s, x, y):
        a = np.abs(y) / s.W2
        z = s.top(x) - s.crown * a ** 2.4
        hood = np.clip((x - s.wsb[0] + 2) / 8, 0, 1)
        z = z + s.fender * np.exp(-((a - 0.80) / 0.13) ** 2) * np.exp(-((x - s.xf) / 17) ** 2) * hood
        t = (a - s.hood_line[0] - (s.hood_line[1] - s.hood_line[0]) * np.clip((x - s.wsb[0]) / (s.nose - s.wsb[0]), 0, 1)) / 0.05
        z = z + s.dome * hood / (1 + np.exp(t * 1.6)) * np.clip((s.nose - x) / 9, 0, 1)
        return z

    def f_body(s, x, y, z):
        a = np.abs(y)
        side = a - s.side_y(x, z)
        top = z - s.deck_z(x, y)
        front = x - (s.nose - s.bow * (a / s.W2) ** 2.6 + s.front(z))
        rear = (s.tail + s.bow_r * (a / s.W2) ** 2.8 - s.back(z)) - x
        f = smax(side, front, s.r_front)
        f = smax(f, rear, s.r_rear)
        f = smax(f, top, s.r_top)
        low = np.maximum(np.maximum(side + 0.5 - z, front + 0.7 - z), rear + 0.7 - z) * 0.707   # 45 degree lower edge
        return np.maximum(np.maximum(f, low), -z)

    def wind_x(s, z):
        t = (z - s.wsb[1]) / (s.wst[1] - s.wsb[1])
        return s.wsb[0] + (s.wst[0] - s.wsb[0]) * t + s.wind_bulge * 4 * np.clip(t, 0, 1) * (1 - np.clip(t, 0, 1))

    def back_x(s, z):
        t = (z - s.rgb[1]) / (s.rgt[1] - s.rgb[1])
        return s.rgb[0] + (s.rgt[0] - s.rgb[0]) * t - s.back_bulge * 4 * np.clip(t, 0, 1) * (1 - np.clip(t, 0, 1))

    def cab_y(s, x, z):
        t = np.clip((x - s.rgb[0]) / (s.wsb[0] - s.rgb[0]), 0, 1)
        w = s.cw * (1 - s.cab_taper[0] * (1 - t) ** 2.2 - s.cab_taper[1] * t ** 2.6)
        zb = s.belt(x)
        return w - s.tumble * (z - zb) - 0.012 * np.maximum(z - zb, 0) ** 2

    def belt(s, x):
        return s.top(np.clip(x, s.rgb[0], s.wsb[0]))

    def f_cab(s, x, y, z):
        a = np.abs(y)
        ns = np.hypot(1, (s.wst[0] - s.wsb[0]) / (s.wst[1] - s.wsb[1]))
        nr = np.hypot(1, (s.rgt[0] - s.rgb[0]) / (s.rgt[1] - s.rgb[1]))
        side = a - s.cab_y(x, z)
        wind = (x - (s.wind_x(z) - s.wind_bow * (a / s.cw) ** 2.2)) / ns
        back = ((s.back_x(z) + s.back_bow * (a / s.cw) ** 2.2) - x) / nr
        roof = z - (s.roofz(x) - s.roof_crown * (a / s.cw) ** 2.2)
        f = smax(side, wind, s.r_wind)
        f = smax(f, back, s.r_back)
        f = smax(f, roof, s.r_roof)
        return np.maximum(f, s.cab_z0 - z)

    # ---- probes ----
    def _ray(s, f, p0, d, L=60):
        """Distance along d from p0 (inside) to the surface."""
        lo, hi = 0.0, L
        p0, d = np.array(p0, float), np.array(d, float)
        for _ in range(40):
            m = (lo + hi) / 2
            q = p0 + d * m
            if f(q[0:1], q[1:2], q[2:3])[0] < 0:
                lo = m
            else:
                hi = m
        return lo

    def nose_at(s, y, z):
        return s._ray(s.f_body, (s.nose - 20, y, z), (1, 0, 0))+ s.nose - 20

    def tail_at(s, y, z):
        return s.tail + 20 - s._ray(s.f_body, (s.tail + 20, y, z), (-1, 0, 0))

    def body_y(s, x, z):
        return s._ray(s.f_body, (x, 0, z), (0, 1, 0))

    def body_ys(s, x, z):
        """body_y for arrays."""
        lo, hi = np.zeros(len(x)), np.full(len(x), 60.0)
        for _ in range(36):
            m = (lo + hi) / 2
            t = s.f_body(x, m, z) < 0
            lo, hi = np.where(t, m, lo), np.where(t, hi, m)
        return lo

    def top_z(s, x, y=0):
        return 6 + s._ray(s.f_body, (x, y, 6), (0, 0, 1))

    def roof_at(s, x, y=0):
        z0 = s.cab_z0 + 1
        return z0 + s._ray(s.f_cab, (x, y, z0), (0, 0, 1))

    def cab_side(s, x, z):
        return s._ray(s.f_cab, (x, 0, z), (0, 1, 0))

    # ---- shells that hug the body ----
    def hug(s, region, out, deep=1.6, skin=None):
        """The part of the body within region (a prism), thickened from `deep` mm inside to `out` mm outside the surface."""
        sk = skin or s.body
        return cut(both(region, sk.solid(out)), sk.solid(-deep))

    def wells(s):
        """Wheel well cutters: a round arch at the side; inside, the roof climbs at 45 degrees to a ridge, so it prints."""
        out = []
        for xc in (s.xf, s.xr):
            yo = s.body_y(xc, s.ax + s.Rw + 1.0)
            cap = min(s.top_z(xc, y) for y in (0.55 * s.W2, 0.75 * s.W2)) - 1.7
            if s.kind == 'bed' and xc == s.xr:
                cap = s.ax + s.Rw + 2.4
            hw = lambda dx: s.body_y(xc + dx, s.ax + 0.5 * s.Rw) if abs(dx) > 0.6 * s.Rw else yo
            ys = [s.well_y] + [s.well_y + (yo - 0.6 - s.well_y) * q / 8 for q in range(1, 9)] + [yo + 3]
            rings = []
            N = 40
            for y in ys:
                ring = [(xc - s.Rw * (1 + 0), y, -2.0)]
                grow = max(0.0, y - (yo - 0.6)) * 0.9
                r = s.Rw + grow
                ring = [(xc - r, y, -2.0)]
                for i in range(N + 1):
                    a = math.pi * (1 - i / N)
                    dx = r * math.cos(a)
                    arc = s.ax + r * math.sin(a)
                    tent = s.ax + s.Rw * math.sqrt(2) - abs(dx)
                    ring.append((xc + dx, y, max(min(arc, cap + 0.8) if y < yo - 0.7 else arc, min(tent, arc + 1.05 * max(0, yo - 0.6 - y), cap))))
                ring.append((xc + r, y, -2.0))
                rings.append(ring)
            w = loft(rings)
            out += [w, flip_y(w)]
        return out

    def cut_bed(s, body, P):
        """Pickup: an open cargo bed with wheel tubs and a ribbed floor, plus the things that can go in it."""
        x0, x1 = s.tail + 2.6, s.rgb[0] - 1.6
        yi, zf = s.W2 * 0.93 - 2.4, s.bed_floor
        tubz = s.ax + s.Rw + 4.0
        hole = prism(rrect((x0 + x1) / 2, 0, x1 - x0, 2 * yi, 1.2), 'z', zf, 60)
        tubs = [bevel(cube(s.xr - s.Rw - 2, s.xr + s.Rw + 2, *(sorted((sd * (s.well_y - 1.8), sd * 40))), zf - 1, tubz), 0.8) for sd in SIDES]
        hole = cut(hole, *tubs)
        ribs = [cube(x0 + 1, x1 - 1, y - 0.55, y + 0.55, zf - 0.6, zf + 1) for y in np.arange(-3, 4) * 2.9]
        body = cut(body, hole, *ribs)
        rail = lambda y: min(s.top_z((x0 + x1) / 2, y), s.top_z(x0 + 1, y))
        zr = rail(yi - 1)
        # 1 cover: ribbed roll-up lid
        lid = prism(rrect((x0 + x1) / 2, 0, x1 - x0 + 1.6, 2 * yi + 1.6, 1.4), 'z', zr - 2.2, zr + 1.0)
        lid = cut(lid, *[cube(x - 0.3, x + 0.3, -yi + 0.4, yi - 0.4, zr + 0.55, zr + 3) for x in np.linspace(x0, x1, 9)[1:-1]])
        P['bed:1'] = lid
        # 2 roll bar with lamps
        xb = x1 - 3.4
        zt = s.wst[1] + 1.0
        yb = yi - 0.6
        bars = [tube(arcpath([(xb, -yb, zf - 0.5), (xb, -yb, zt - 5), (xb, -yb * 0.78, zt), (xb, yb * 0.78, zt), (xb, yb, zt - 5), (xb, yb, zf - 0.5)], 3), 1.0)]
        for sd in SIDES:
            bars.append(tube([(xb, sd * yb * 0.86, zt - 2.2), (xb - 13, sd * (yb + 0.2), zr - 1.5)], 0.9))
            bars.append(tube([(xb - 13, sd * (yb + 0.2), zr - 1.0), (xb - 13, sd * (yb + 0.2), zf - 0.5)], 0.9))
        for y in (-0.5, -0.17, 0.17, 0.5):
            bars.append(move(cyl(1.7, -1.3, 1.3, 20, 'x', 0.3), x=xb + 0.2, y=y * yb * 1.25, z=zt + 1.7))
        P['bed:2'] = fuse(*bars)
        # 3 cargo: crates, a barrel and a chest, standing on the floor
        def crate(cx, cy, w, h):
            o = cube(cx - w / 2, cx + w / 2, cy - w / 2, cy + w / 2, zf - 0.8, zf + h)
            fr = 0.9
            cuts = [cube(cx - w / 2 + fr, cx + w / 2 - fr, cy + sg * w / 2 - 0.45, cy + sg * w / 2 + 0.45, zf + fr, zf + h - fr) for sg in SIDES]
            cuts += [cube(cx + sg * w / 2 - 0.45, cx + sg * w / 2 + 0.45, cy - w / 2 + fr, cy + w / 2 - fr, zf + fr, zf + h - fr) for sg in SIDES]
            cuts += [cube(cx - w / 2 + fr, cx + w / 2 - fr, cy - w / 2 + fr, cy + w / 2 - fr, zf + h - 0.45, zf + h + 1)]
            o = cut(o, *cuts)
            d = prism(stroke([(cy - w / 2 + 0.6, zf + 0.6), (cy + w / 2 - 0.6, zf + h - 0.6)], 1.0), 'x', cx - w / 2 + 0.05, cx + w / 2 - 0.05)
            e = prism(stroke([(cx - w / 2 + 0.6, zf + 0.6), (cx + w / 2 - 0.6, zf + h - 0.6)], 1.0), 'y', cy - w / 2 + 0.05, cy + w / 2 - 0.05)
            return fuse(o, d, e)
        barrel = move(revolve([(0, -0.8), (3.5, -0.8), (3.5, 0.6), (3.9, 1.0), (3.9, 1.6), (3.5, 2.0), (3.5, 5.6), (3.9, 6.0), (3.9, 6.6), (3.5, 7.0), (3.5, 10.2), (3.8, 10.5), (3.8, 11.2), (3.2, 11.2), (3.2, 10.7), (0, 10.7)], 32), z=zf)
        P['bed:3'] = join(crate(x1 - 6.5, -6.2, 9.0, 9.0), crate(x1 - 6.0, 5.6, 7.6, 12.0), move(barrel, x=x0 + 6.5, y=4.2), crate(x0 + 6.5, -6.0, 7.0, 7.0))
        return body

    def seams(s, lines, w=0.5, depth=0.42):
        """Shut lines: lines = [(axis, polyline, lo, hi)] cut `depth` mm into the body."""
        parts = []
        for axis, pts, lo, hi in lines:
            parts.append(prism(stroke(pts, w), axis, lo, hi))
        g = fuse(*parts)
        return cut(g, s.body.solid(-depth))


def ramp(t):
    t = np.clip(t, 0, 1)
    return t * t * (3 - 2 * t)


def lin2(t):
    return np.clip(t, 0, 1)


def silhouette(car):
    """Side view of the greenhouse (x, z)."""
    zs = np.linspace(car.wsb[1], car.wst[1], 20)
    zr = np.linspace(car.rgt[1], car.rgb[1], 20)
    xs = np.linspace(car.wst[0], car.rgt[0], 30)[1:-1]
    pts = [(car.wind_x(z), z) for z in zs] + [(x, float(car.roofz(x))) for x in xs] + [(car.back_x(z), z) for z in zr]
    return Polygon(pts).buffer(0)


def half(pts):
    """A shape on the right half (y > 0) of a front or top view, with its mirror image."""
    g = pts if hasattr(pts, 'area') else Polygon(pts)
    flip = lambda ring: [(-a, b) for a, b in ring.coords]
    return unary_union([g] + [Polygon(flip(q.exterior), [flip(h) for h in q.interiors]) for q in _polys(g)])


def detail(c):
    """Cut and dress one car. Returns {part key: object}; option keys look like 'fbump:2'."""
    P = {}
    N, T, W = c.nose, c.tail, c.W2
    belt = lambda x: float(c.belt(x))
    front = lambda pg, d=16: prism(pg, 'x', N - d, N + 9)      # a (y, z) shape seen from the front
    rear = lambda pg, d=9: prism(pg, 'x', T - 9, T + d)
    sides = lambda pg: prism(pg, 'y', -W - 9, W + 9)
    fr, rr = c.xf + c.Rw, c.xr - c.Rw

    # ------------------------------------------------ body
    mouth = soft(c.mouth, 0.5)
    intake = soft(c.intake, 0.5) if c.intake is not None else None
    body = c.body.solid()
    cuts = c.wells()
    pocket = lambda reg, d: cut(reg, c.body.solid(-d))
    cuts.append(pocket(front(mouth), 1.5))
    if intake is not None:
        cuts.append(pocket(front(intake), 1.4))
    lines = []
    # doors
    def door(x0, x1, zlo):
        zt = lambda x: belt(x) + 3
        a = [(x0 + 0.6, zt(x0)), (x0, belt(x0) - 5), (x0 + 0.2, zlo + 2.5), (x0 - 1.6, zlo), (x1 + 1.6, zlo), (x1, zlo + 2.5), (x1 - 0.4, zt(x1))]
        return ('y', a)
    zlo = 3.4
    dl = c.doors
    seams = []
    for x0, x1 in zip(dl[:-1], dl[1:]):
        seams.append(door(x0, x1, zlo))
    for ax, a in seams:
        # the last door follows the rear wheel arch
        a = LineString(a).difference(Point(c.xr, c.ax).buffer(c.Rw + 1.3)).difference(Point(c.xf, c.ax).buffer(c.Rw + 1.3))
        for g in (a.geoms if hasattr(a, 'geoms') else [a]):
            if g.length > 2:
                for lo, hi in ((c.cw * 0.7, W + 9), (-W - 9, -c.cw * 0.7)):
                    lines.append(('y', list(g.coords), lo, hi))
    arc = [(c.xr + (c.Rw + 1.6) * math.cos(t), c.ax + (c.Rw + 1.6) * math.sin(t)) for t in np.linspace(math.radians(c.door_arc[0]), math.radians(c.door_arc[1]), 14)] if c.door_arc else None
    # hood
    hx0, hx1 = c.wsb[0] - 1.5, N - c.hood_cut
    hy0, hy1 = c.hood_y
    zc = c.ax + c.Rw - 2
    hood = [(hx0, -hy0), (hx1 - 2.5, -hy1), (hx1 - 0.6, -hy1 * 0.75), (hx1, 0), (hx1 - 0.6, hy1 * 0.75), (hx1 - 2.5, hy1), (hx0, hy0)]
    lines.append(('z', list(soft_line(hood, 1.5)), zc, 60))
    if c.kind == 'trunk':
        tx0, ty = c.rgb[0] + 2, c.trunk_y
        lines.append(('z', soft_line([(tx0, -ty), (T - 5, -ty * 0.97), (T - 5, ty * 0.97), (tx0, ty)], 0.1)[:], zc, 60))
        yt = ty * 0.97
        lines.append(('x', soft_line([(-yt, 60), (-yt, c.trunk_z + 1), (-yt + 3, c.trunk_z), (yt - 3, c.trunk_z), (yt, c.trunk_z + 1), (yt, 60)], 1.0), T - 9, T + 7))
    else:
        yt = c.trunk_y
        lines.append(('x', soft_line([(-yt, 60), (-yt, c.trunk_z + 1), (-yt + 3, c.trunk_z), (yt - 3, c.trunk_z), (yt, c.trunk_z + 1), (yt, 60)], 1.0), T - 9, T + 7))
    cuts.append(c.seams(lines))
    fx, fz = c.fuel
    cuts.append(cut(prism(rrect(fx, fz, 4.6, 4.0, 1.2).difference(rrect(fx, fz, 3.7, 3.1, 0.9)), 'y', 0, W + 9), c.body.solid(-0.4)))
    body = cut(body, *cuts)
    if c.kind == 'bed':
        body = c.cut_bed(body, P)
    P['body'] = body

    # ------------------------------------------------ greenhouse
    sil = silhouette(c)
    xs = np.linspace(c.rgb[0] - 4, c.wsb[0] + 4, 50)
    above = Polygon([(x, belt(x) + c.sill) for x in xs] + [(xs[-1], 90), (xs[0], 90)])
    dlo = sil.buffer(-c.pillar, join_style=2).intersection(above)
    dlo = dlo.intersection(sbox(c.cpillar, 0, 90, 90))
    if c.cpillar_lean:
        a, b = c.cpillar_lean
        dlo = dlo.intersection(Polygon([(a, 0), (90, 0), (90, 90), (b, 90)]))
    for x, w in c.bpillars:
        dlo = dlo.difference(Polygon([(x - w / 2, 0), (x + w / 2, 0), (x + w / 2 - 1.2, 60), (x - w / 2 - 1.2, 60)]))
    dlo = unary_union([soft(g, 0.7) for g in _polys(dlo) if g.area > 4])
    gl_side = [prism(dlo, 'y', 4, W + 9), prism(dlo, 'y', -W - 9, -4)]
    def screen(z0, z1, wid, inset):
        ys = [(wid(z) - inset, z) for z in np.linspace(z0, z1, 12)]
        return soft(Polygon(ys + [(-a, b) for a, b in reversed(ys)]), 1.0)
    cy = lambda z, xx: float(c.cab_y(np.array([xx]), np.array([z]))[0])
    ws = screen(c.wsb[1] + 1.4, float(c.roofz(c.wst[0])) - 2.0, lambda z: cy(z, c.wind_x(z)), 2.6)
    rs = screen(c.rgb[1] + c.rear_sill, float(c.roofz(c.rgt[0])) - c.rear_top, lambda z: cy(z, c.back_x(z)), c.rear_inset)
    xm = (c.wst[0] + c.rgt[0]) / 2
    regions = gl_side + [prism(ws, 'x', xm, N + 20), prism(rs, 'x', T - 20, xm)]
    cab = c.cab.solid()
    glass = []
    for r in regions:
        cab = cut(cab, cut(dup(r), c.cab.solid(-0.8)))
        glass.append(cut(both(r, c.cab.solid(-0.28)), c.cab.solid(-2.2)))
    P['cabin'] = cab
    P['windows'] = join(*glass)

    # ------------------------------------------------ face: grille, intake, badge
    def grille(bars, frame, fd, back=-1.0):
        parts = [cut(both(front(mouth.buffer(0.3)), c.body.solid(back)), c.body.solid(-3.0))]
        if bars is not None:
            parts.append(c.hug(front(bars.intersection(mouth.buffer(0.2))), -0.1, 2.6))
        if frame:
            parts.append(c.hug(front(mouth.buffer(frame).difference(mouth.buffer(-0.35))), fd, 2.6))
        return fuse(*parts)
    x0, z0, x1, z1 = mouth.bounds
    P['grille:0'] = cut(both(front(mouth.buffer(-0.25)), c.body.solid(-0.05)), c.body.solid(-3.0))
    n = max(2, int(round((z1 - z0) / 1.5)))
    slats = unary_union([sbox(x0 - 1, z0 + (z1 - z0) * (i + 0.5) / n - 0.36, x1 + 1, z0 + (z1 - z0) * (i + 0.5) / n + 0.36) for i in range(n)])
    P['grille:2'] = grille(slats, 0.65, 0.35)
    honey = []
    p = 1.9
    for i in range(-20, 21):
        for j in range(-3, 14):
            honey.append(superhex(i * p + (j % 2) * p / 2, z0 + 0.4 + j * p * 0.866, p / math.sqrt(3) - 0.33))
    P['grille:1'] = grille(mouth.difference(unary_union(honey)), 0.65, 0.35)
    P['grille:3'] = grille(unary_union([sbox(x0 - 1, (z0 + z1) / 2 - 0.9, x1 + 1, (z0 + z1) / 2 + 0.9)] + [sbox(q - 0.35, z0, q + 0.35, z1) for q in np.linspace(x0, x1, 7)[1:-1]]), 1.0, 0.8)
    nv = int((x1 - x0) / 1.7)
    P['grille:4'] = grille(unary_union([sbox(q - 0.36, z0, q + 0.36, z1) for q in np.linspace(x0, x1, nv + 1)[1:-1]]), 0.8, 0.5)
    trim = []
    if intake is not None:
        a0, b0, a1, b1 = intake.bounds
        m = max(1, int((b1 - b0) / 1.5))
        bars = unary_union([sbox(a0, b0 + (b1 - b0) * (i + 0.5) / m - 0.3, a1, b0 + (b1 - b0) * (i + 0.5) / m + 0.3) for i in range(m)])
        trim.append(fuse(cut(both(front(intake.buffer(0.2)), c.body.solid(-1.0)), c.body.solid(-2.8)),
                         c.hug(front(bars.intersection(intake.buffer(0.2))), -0.35, 2.4)))
    # plates and badges
    pz = c.plate_z
    trim.append(c.hug(rear(rrect(0, pz, 9.5, 3.4, 0.5)), 0.45))
    trim.append(c.hug(front(disc(0, c.badge_f, 1.15)), 0.5 if not mouth.contains(Point(0, c.badge_f)) else 0.55, 2.8))
    trim.append(c.hug(rear(disc(0, c.badge_r, 1.0)), 0.45))
    # sill moulding and window belt line
    sill = lambda x, y, z: 0.12 + 0.75 * lin2((z - 0.4) / 0.9) * (1 - ramp((z - 2.0) / 0.5))
    trim.append(c.hug(sides(sbox(c.xr + c.Rw + 0.9, 0, c.xf - c.Rw - 0.9, 2.6)), sill, 1.23))
    P['trim'] = join(*trim)

    # ------------------------------------------------ lights
    def lamp(pg, end, optics, wrap):
        """A lens in a dark housing. With wrap, the outer edge runs round the corner of the car and stops `wrap` mm back."""
        view = front if end > 0 else rear
        if wrap:
            pg = soft(Polygon([(a if a < W * 0.86 else W + 8, b) for a, b in pg.exterior.coords]), 0.3)
        def region(g, e):
            o = view(half(g))
            if wrap:
                lim = (N - wrap - e) if end > 0 else (T + wrap + e)
                o = both(o, prism(sbox(lim, -99, 99, 99) if end > 0 else sbox(-99, -99, lim, 99), 'z', -9, 99))
            return o
        frame = c.hug(cut(region(pg.buffer(0.5), 0.5), region(pg.buffer(-0.15), -0.15)), 0.5)
        out = [c.hug(region(pg.buffer(0.02), 0.02), 0.12)]
        if optics is not None and not optics.is_empty:
            out.append(c.hug(both(view(half_multi(optics.intersection(pg.buffer(-0.35)))), region(pg.buffer(-0.35), -0.35)), 0.62))
        return fuse(*out), frame
    for key, pg, view in (('head', soft(c.head, 0.4), 1), ('tail', soft(c.tailamp, 0.4), -1)):
        cxx, czz = pg.centroid.x, pg.centroid.y
        a0, b0, a1, b1 = pg.bounds
        rz = min(c.lamp_r, (c.lamp_top - 6) / 2)
        cy0 = min(cxx, W * 0.80 - rz * 1.25)
        tall = b1 - b0 > (a1 - a0) * 1.2
        spots = [(cxx if tall else q, t) for q, t in ([(cxx, b0 + (b1 - b0) * k) for k in (0.3, 0.66)] if tall else [(q, czz0(pg, q)) for q in (a0 + (a1 - a0) * 0.24, a0 + (a1 - a0) * 0.52)])]
        spots = [(min(q, W * 0.80), t) for q, t in spots]
        cz0 = min(czz, c.lamp_top - rz)
        shapes = {
            1: (pg, unary_union([disc(q, t, 1.0).difference(disc(q, t, 0.45)) for q, t in spots] + [inner_edge(pg)])),
            2: (disc(cy0, cz0, rz), disc(cy0, cz0, rz * 0.62).difference(disc(cy0, cz0, rz * 0.36))),
            3: (Polygon(slant(cy0, cz0, rz * 2.2, rz * 0.62, 0.35 if key == 'head' else 0.1)), stroke([(cy0 - 9, cz0 - 0.1), (cy0 + 9, cz0 + 0.1)], 0.6)),
            4: (rrect(cy0, cz0, rz * 2.5, rz * 1.7, 0.6), unary_union([rrect(cy0 + q * rz * 0.58, cz0, rz * 0.75, rz * 0.95, 0.3) for q in (-1, 1)])),
        }
        for k, (g, o) in shapes.items():
            P['%s:%d' % (key, k)], P['%strim:%d' % (key, k)] = lamp(g, view, o, c.wrap[0 if key == 'head' else 1] if k == 1 else 0)

    # ------------------------------------------------ bumpers
    fz1 = lambda z, a, b, h0, h1: ramp((z - a) / (b - a) * 0.9 + 0.05) * (1 - ramp((z - h0) / (h1 - h0)))
    lin = lambda t: np.clip(t, 0, 1)
    zone_f = lambda z0, z1, back=0: prism(sbox(fr + 1.2 + back, z0, N + 9, z1), 'y', -W - 9, W + 9)
    zone_r = lambda z0, z1, back=0: prism(sbox(T - 9, z0, rr - 1.2 - back, z1), 'y', -W - 9, W + 9)
    fade = lambda x: ramp((x - fr - 1.2) / 6)
    P['fbump:1'] = c.hug(zone_f(0.15, 2.9), lambda x, y, z: (0.15 + 1.75 * fade(x)) * lin((z - 0.5) / 2.0), 1.2)
    P['fbump:2'] = fuse(c.hug(zone_f(0.15, 2.9), lambda x, y, z: (0.15 + 1.9 * fade(x)) * lin((z - 0.5) / 2.3), 1.2),
                        c.hug(half_solid(lambda s: prism(Polygon([(s * a, b) for a, b in ((W * 0.62, 2), (W * 1.2, 2), (W * 1.2, 6.8), (W * 0.74, 5.4))]), 'x', fr + 3, N + 9)),
                              lambda x, y, z: 1.1 * lin((z - 1.8) / 1.6) * lin((7.4 - z) / 1.2) * fade(x), 1.2))
    h = c.bump_h
    truck = c.hug(zone_f(0.15, h), lambda x, y, z: 2.7 * lin((z - 0.5) / 2.9) * lin((h + 0.5 - z) / 0.9) * lin((x - fr) / 3), 1.5)
    nx = c.nose_at(0, 4.5)
    hooks = [prism(rrect(0, 4.6, 0.01, 0.01, 0.001), 'x', 0, 1)] if False else []
    fogs = [c.hug(front(disc(s * W * 0.62, h * 0.55, 1.35).difference(disc(s * W * 0.62, h * 0.55, 0.75))), 3.3, 1.5) for s in SIDES]
    P['fbump:3'] = fuse(truck, *fogs, *hooks)
    bull = [tube(arcpath([(c.nose_at(0, 2.5) - 1, s * W * 0.34, 2.4), (N + 2.6, s * W * 0.34, 4.2), (N + 2.9, s * W * 0.34, c.guard_z), (N + 1.6 - c.guard_back, s * W * 0.30, c.guard_z + 1.8)], 1.5), 0.85) for s in SIDES]
    rail = tube([(N + 2.9, -W * 0.34, c.guard_z), (N + 2.9, W * 0.34, c.guard_z)], 0.8)
    P['fbump:4'] = fuse(c.hug(zone_f(0.15, h), lambda x, y, z: 2.7 * lin((z - 0.5) / 2.9) * lin((h + 0.5 - z) / 0.9) * lin((x - fr) / 3), 1.5), *bull, rail)
    P['rbump:1'] = c.hug(zone_r(0.15, 5.4), lambda x, y, z: 1.6 * lin((z - 0.5) / 1.8) * lin((5.9 - z) / 0.9) * ramp((rr - 1.2 - x) / 5), 1.3)
    dw = W * 0.56
    fins = unary_union([sbox(q - 0.45, 0, q + 0.45, 3.6) for q in np.linspace(-dw, dw, 7)])
    P['rbump:2'] = fuse(c.hug(rear(soft(Polygon([(-dw - 2, 0.3), (dw + 2, 0.3), (dw, 3.6), (-dw, 3.6)]), 0.3)), lambda x, y, z: 0.7 * lin((z - 0.5) / 0.9), 1.4),
                        c.hug(rear(fins), lambda x, y, z: 2.2 * lin((z - 0.5) / 2.3), 1.4))
    step = c.hug(zone_r(0.15, h), lambda x, y, z: 2.7 * lin((z - 0.5) / 2.9) * lin((h + 0.4 - z) / 0.6) * lin((rr - x) / 3), 1.5)
    P['rbump:3'] = cut(step, prism(rrect(0, pz, 11.2, 4.6, 0.6), 'x', T - 9, T - 0.55)) if pz < h else step

    # ------------------------------------------------ wheel arch flares, side steps
    def flare(d0, wid, rivets):
        """An arch moulding swept round the wheel opening, standing on the body side."""
        prof = [(0.05, -1.1), (0.05, 0.62), (0.14, 0.9), (0.32, 1.0), (0.62, 0.97), (0.86, 0.72), (1.0, 0.2), (1.0, -1.1)]
        A = np.linspace(math.radians(-4), math.radians(184), 45)
        out = []
        for xc in (c.xf, c.xr):
            fadeA = ramp((A + 0.07) / 0.5) * ramp((math.pi + 0.07 - A) / 0.5)
            rings = []
            pts = [(xc + (c.Rw + wid * t) * math.cos(a), min(c.ax + (c.Rw + wid * t) * math.sin(a), c.flare_top)) for a in A for t, _ in prof]
            y = c.body_ys(np.array([q[0] for q in pts]), np.array([q[1] for q in pts])).reshape(len(A), len(prof))
            for i, a in enumerate(A):
                ring = []
                for k, (t, h) in enumerate(prof):
                    x, z = pts[i * len(prof) + k]
                    lift = (0.12 + h * d0 * (0.25 + 0.75 * fadeA[i])) if h > 0 else h
                    z = z + (0.05 * k if z >= c.flare_top else 0)
                    ring.append((x, y[i][min(max(k, 1), len(prof) - 2)] + lift, z))
                rings.append(ring)
            o = loft(rings)
            if rivets:
                for a in np.radians((32, 61, 90, 119, 148)):
                    x, z = xc + (c.Rw + wid * 0.5) * math.cos(a), min(c.ax + (c.Rw + wid * 0.5) * math.sin(a), c.flare_top - 0.7)
                    o = fuse(o, move(cyl(0.5, -0.8, 0.45, 12, 'y', 0.15), x=x, y=c.body_y(x, z) + d0, z=z))
            out.append(pair(o))
        return join(*out)
    P['flares:1'] = flare(0.8, 1.9, False)
    P['flares:2'] = flare(1.7, min(2.9, c.flare_top - c.ax - c.Rw + 0.6), True)
    sx0, sx1 = c.xr + c.Rw + 1.0, c.xf - c.Rw - 1.0
    P['steps:1'] = c.hug(sides(sbox(sx0, 0.12, sx1, 3.6)), lambda x, y, z: 1.9 * lin((z - 0.4) / 2.1) * lin((4.0 - z) / 1.2) * (0.55 + 0.45 * lin((sx1 - x) / 16)), 1.07)
    brd = c.hug(sides(sbox(sx0, 0.12, sx1, 3.7)), lambda x, y, z: 2.9 * lin((z - 0.4) / 3.1), 1.37)
    grips = unary_union([sbox(q - 0.35, -W - 9, q + 0.35, W + 9) for q in np.arange(sx0 + 2, sx1 - 1, 1.8)])
    P['steps:2'] = fuse(brd, both(c.hug(sides(sbox(sx0 + 1, 2.6, sx1 - 1, 4.1)), 2.7, -0.7 + 1.2), prism(grips, 'z', 3, 4.1)))

    # ------------------------------------------------ hood
    hx = lambda t: c.wsb[0] + (N - c.wsb[0]) * t
    tz = lambda x, y=0: c.top_z(x, y)
    topv = lambda pg: prism(pg, 'z', zc, 70)
    # scoop: a raised snorkel with a real opening at the front
    xa, xb = hx(0.12), hx(0.56)
    sw = W * 0.30
    snork = Polygon([(xa, -sw * 0.62), (xb - 1, -sw), (xb, -sw * 0.9), (xb, sw * 0.9), (xb - 1, sw), (xa, sw * 0.62)])
    sd = lambda x, y, z: 0.1 + 2.9 * ramp((x - xa) / (xb - xa) * 1.15) * lin((sw * (0.62 + 0.38 * lin((x - xa) / (xb - xa))) + 0.05 - np.abs(y)) / 1.3)
    sc = c.hug(topv(soft(snork, 0.8)), sd, 1.2, c.finetop)
    zmid = tz(xb - 1)
    mouthcut = prism(soft(Polygon([(-sw * 0.72, zmid + 0.55), (sw * 0.72, zmid + 0.55), (sw * 0.6, zmid + 2.25), (-sw * 0.6, zmid + 2.25)]), 0.3), 'x', xb - 4, xb + 3)
    P['hood:1'] = cut(sc, mouthcut)
    vents = []
    for s in SIDES:
        for i in range(4):
            xv = hx(0.30) + i * 2.3
            vents.append(Polygon([(xv, s * W * 0.20), (xv + 1.2, s * W * 0.20), (xv + 0.4, s * W * 0.47), (xv - 0.8, s * W * 0.47)]))
    P['hood:2'] = c.hug(topv(unary_union([soft(v, 0.25) for v in vents])), lambda x, y, z: 0.95, 1.2)
    bw = W * 0.34
    P['hood:3'] = c.hug(topv(soft(Polygon([(hx(0.03), -bw), (hx(0.86), -bw * 0.62), (hx(0.86), bw * 0.62), (hx(0.03), bw)]), 1.2)),
                        lambda x, y, z: 0.08 + 1.5 * ramp((bw * (1 - 0.38 * lin((x - hx(0.03)) / (hx(0.86) - hx(0.03)))) - np.abs(y)) / 2.2) * ramp((hx(0.86) - x) / 7), 1.0, c.finetop)
    # blower: a supercharger through the hood
    bx, bz = hx(0.36), tz(hx(0.36)) - 1.5
    blow = [bevel(cube(bx - 5, bx + 5, -4.2, 4.2, bz, bz + 3.2), 0.5), bevel(cube(bx - 4.2, bx + 4.2, -3.2, 3.2, bz + 3, bz + 6), 0.6)]
    blow += [cube(bx - 4.6 + i * 1.5, bx - 4.0 + i * 1.5, -3.7, 3.7, bz + 3, bz + 5.4) for i in range(7)]
    blow += [bevel(prism(Polygon([(bx - 4, bz + 5.8), (bx + 3.4, bz + 5.8), (bx + 4.6, bz + 9.6), (bx - 3, bz + 9.6)]), 'y', -3.6, 3.6), 0.6)]
    bl = fuse(*blow)
    for q in (-2.1, 0, 2.1):
        bl = cut(bl, move(cyl(0.85, -1.2, 6, 20, 'x'), x=bx + 3.4, y=q, z=bz + 8.0))
    P['hood:4'] = bl

    # ------------------------------------------------ spoilers
    if c.kind == 'trunk':
        sk, xe = c.body, T
        bz0 = lambda x, y=0: c.top_z(x, y)
        hw = float(c.side_y(np.array([T + 9.0]), np.array([c.top_z(T + 9) - 2]))[0]) * 0.93
        zb = c.top_z(T + 6) - 4.5
    else:
        sk, xe = c.cab, float(c.back_x(np.array([c.rgt[1]]))[0]) - 0.2
        bz0 = lambda x, y=0: c.roof_at(x, y)
        hw = c.cab_side(xe + 6, c.roof_at(xe + 6) - 3.2) * 0.96
        zb = c.roof_at(xe + 6) - 3.6
    def tail_lip(length, rise):
        """A spoiler growing out of the panel: a concave ramp up to a crisp trailing edge that follows the curve of the tail."""
        yy = np.linspace(-hw, hw, 41)
        rings = []
        for y in yy:
            e = abs(y) / hw
            end = ramp((1 - e) / 0.14)
            x0 = xe + 0.55 + (c.bow_r * 0.9 if c.kind == 'trunk' else c.back_bow * 0.8) * e ** 2.6
            q = np.linspace(0, 1, 9)
            top = [(x0 + length * (1 - t), bz0(x0 + max(length * (1 - t), 1.6), y) + 0.05 + rise * (0.15 + 0.85 * end) * t ** 1.7) for t in q]
            zt = top[-1][1]
            zb0 = bz0(x0 + 2.4, y) - 2.4
            rings.append([(x0 + length, y, bz0(x0 + length, y) - 1.5)] + [(a, y, b) for a, b in top] + [(x0 + 0.25, y, zt - 0.7), (x0 + 2.2, y, zb0)])
        return loft(rings)
    P['spoiler:1'] = tail_lip(5.5, 1.5)
    P['spoiler:2'] = tail_lip(9.0, 3.6)
    def wing(xm, rise, chord, span, plate):
        z = bz0(xm) + rise
        foil = []
        for i in range(24):
            a = TAU * i / 24
            t = 0.5 + 0.5 * math.cos(a)
            foil.append((xm - chord / 2 + chord * t, z + (0.62 * math.sin(a) * (0.55 + 0.55 * t)) + 1.5 * (1 - t) ** 1.7))
        blade = prism(Polygon(foil).buffer(0.12), 'y', -span, span)
        ys = min(span * 0.62, hw * 0.7)
        parts = [blade]
        for s in SIDES:
            zf = bz0(xm + 1, s * ys) - 1.3
            parts.append(prism(soft(Polygon([(xm - 1.7, zf), (xm + 2.9, zf), (xm + 1.7, z + 0.35), (xm - 1.9, z + 0.6)]), 0.3), 'y', s * ys - 0.7, s * ys + 0.7))
            foot = c.hug(prism(rrect(xm + 0.6, s * ys, 5.6, 2.6, 0.8), 'z', zf - 1, 80), 0.6, 1.2, sk)
            parts.append(foot)
            if plate:
                parts.append(prism(soft(Polygon([(xm - chord / 2 - 0.9, z - 1.5), (xm + chord / 2 + 0.3, z - 1.1), (xm + chord / 2 + 0.6, z + 1.1), (xm - chord / 2 - 0.9, z + 2.9)]), 0.5), 'y', s * span - 0.5, s * span + 0.6))
        return fuse(*parts)
    P['spoiler:3'] = wing(xe + 7.5, 4.6, 6.2, hw * 1.0, True)
    P['spoiler:4'] = wing(xe + 6.5, 8.2, 7.6, min(hw * 1.12, W * 0.98), True)

    # ------------------------------------------------ roof gear
    ra, rb = c.rgt[0] + 2.5, c.wst[0] - 2.0
    rz = lambda x, y=0: c.roof_at(x, y)
    ry = c.cab_side((ra + rb) / 2, rz((ra + rb) / 2) - 2.4) * 0.80
    rack = []
    for s in SIDES:
        xs = np.linspace(ra, rb, 9)
        rack.append(tube(arcpath([(ra - 0.3, s * ry, rz(ra, ry) - 1.2)] + [(x, s * ry, rz(x, ry) + 2.1) for x in xs] + [(rb + 0.3, s * ry, rz(rb, ry) - 1.2)], 1.6), 0.8))
        for x in (ra + (rb - ra) * 0.34, ra + (rb - ra) * 0.68):
            rack.append(bevel(cube(x - 1.1, x + 1.1, s * ry - 0.8, s * ry + 0.8, rz(x, ry) - 1.2, rz(x, ry) + 2.2), 0.25))
    for t in (0.16, 0.5, 0.84):
        x = ra + (rb - ra) * t
        zt = rz(x, ry) + 2.6
        rack.append(prism(Polygon([(x - 1.0, zt - 0.6), (x + 1.0, zt - 0.6), (x + 0.7, zt + 0.5), (x - 0.7, zt + 0.5)]), 'y', -ry - 0.9, ry + 0.9))
        rack.append(cube(x - 0.6, x + 0.6, -0.6, 0.6, rz(x) - 1.2, zt))
    P['roof:1'] = fuse(*rack)
    xl = c.wst[0] - 2.4
    zl = max(rz(xl), rz(xl - 1.5)) - 0.1
    bar = [bevel(prism(rrect(xl, 0, 2.6, 2 * ry * 1.02, 0.9), 'z', rz(xl, ry) - 1.0, zl + 1.0), 0.2)]
    npod = 5
    for i in range(npod):
        y = -ry * 0.80 + 1.6 * ry * i / (npod - 1)
        bar.append(move(cyl(ry * 0.175, -1.5, 1.7, 24, 'x', 0.3), x=xl, y=y, z=zl + 0.5 + ry * 0.175))
        bar.append(move(cyl(ry * 0.10, 0, 2.15, 16, 'x', 0.2), x=xl, y=y, z=zl + 0.5 + ry * 0.175))
    P['roof:2'] = fuse(*bar)
    xq = c.rgt[0] + 4.5
    zq = rz(xq) - 0.9
    fin = [loft([[(xq + a * k + o, 1.35 * k * b, zq + h) for a, b in [(3.6 * math.cos(q) * (1.25 if math.cos(q) > 0 else 1), math.sin(q)) for q in np.linspace(0, TAU, 25)[:-1]]]
                 for h, k, o in ((-0.4, 1.25, 0), (0.8, 1.12, -0.2), (2.0, 0.8, -0.9), (3.2, 0.52, -1.7), (4.3, 0.34, -2.3))])]
    P['roof:3'] = fin[0]
    P['roof:4'] = fuse(c.hug(prism(disc(xq, 0, 1.7), 'z', zq - 1, 80), 0.9, 1.2, c.cab), tube([(xq, 0, zq), (xq - 2.6, 0, zq + 11)], [0.75, 0.6]), move(uv(0.95), x=xq - 2.6, z=zq + 11))
    # roof box and a sunroof
    bxl = min(17, (rb - ra) * 0.5)
    xm2 = (ra + rb) / 2
    box = bevel(loft([[(xm2 + dx * bxl * k, dy * ry * 0.78 * k, z) for dx, dy in outline] for z, k in ((rz(xm2) - 1.0, 0.93), (rz(xm2) + 1.0, 0.97), (rz(xm2) + 3.4, 1.0), (rz(xm2) + 5.0, 0.92), (rz(xm2) + 5.7, 0.74))]), 0.1, 1, 50)
    seam = prism(sbox(xm2 - 40, rz(xm2) + 3.0, xm2 + 40, rz(xm2) + 3.35), 'y', -40, 40)
    P['roof:5'] = box
    drop(seam)

    # ------------------------------------------------ mirrors, handles, exhaust
    xm3 = float(c.wind_x(np.array([belt(c.wsb[0]) + 3.0]))[0]) - 3.4 - getattr(c, 'mirror_back', 0)
    for k, S in ((1, 1.0), (2, 1.35)):
        zm = belt(xm3) + 1.6 + S * 1.2
        y0 = c.cab_side(xm3, zm)
        yb = max(y0, c.body_y(xm3, belt(xm3) - 2.5) - 1.5)
        shell = []
        for t, sc2 in ((-0.02, 0.86), (0.12, 1.0), (0.45, 0.98), (0.75, 0.8), (0.94, 0.5), (1.0, 0.25)):   # back (glass side) to front
            shell.append([(xm3 - 1.5 * S + 3.3 * S * t, yb + 1.9 * S + a * 2.45 * S * sc2, zm + b * 1.6 * S * sc2 + 0.15 * S * t) for a, b in outline_m])
        head = loft(shell)
        head = cut(head, prism(Polygon([(yb + 1.9 * S + a * 1.95 * S, zm + b * 1.15 * S) for a, b in outline_m]), 'x', xm3 - 3 * S, xm3 - 1.2 * S))
        arm = loft([[(xm3 + 0.2 + a * 1.0 * S, y, z + b * 0.75 * S) for a, b in outline_m] for y, z in ((y0 - 1.4, zm - 0.9 * S), (yb + 0.7 * S, zm - 0.55 * S), (yb + 1.9 * S, zm - 0.1))])
        P['mirrors:%d' % k] = pair(fuse(head, arm))
    hd = []
    for x, z in c.handles:
        hd.append(c.hug(sides(rrect(x, z, 5.0, 1.3, 0.6)), lambda x_, y, z_: 0.95 * lin((z_ - z + 0.95) / 0.9), 0.9))
        hd.append(c.hug(sides(disc(x - 1.6, z + 0.0, 0.01).union(rrect(x + 0.4, z + 0.0, 3.4, 2.2, 0.9).difference(rrect(x + 0.4, z, 2.7, 1.6, 0.7)))), 0.28, 0.6))
    P['handles:1'] = join(*hd)
    ez = 3.0
    def tips(ys, r):
        out = []
        for y in ys:
            xt = c.tail_at(y, ez)
            p = [(0, -1.4), (0, 6), (r, 6), (r, -2.6), (r - 0.55, -2.9), (r - 0.6, -1.4)]
            out.append(move(revolve([(a, -b) for a, b in p], 24, 'x'), x=xt, y=y, z=ez) if False else tip(xt, y, ez, r))
        return join(*out)
    P['exhaust:1'] = tips([-W * 0.52], 1.7)
    P['exhaust:2'] = tips([-W * 0.55, W * 0.55], 1.8)
    P['exhaust:3'] = tips([-W * 0.62, -W * 0.62 + 3.7, W * 0.62 - 3.7, W * 0.62], 1.55)
    return P


def tip(x, y, z, r):
    """An open exhaust tip on the tail at x: closed bore 1.4 mm deep, rolled lip."""
    prof = [(0, 5.0), (r * 0.8, 5.0), (r * 0.86, 0.0), (r, -1.6), (r, -2.5), (r - 0.3, -2.8), (r - 0.6, -2.5), (r - 0.65, -1.0), (0, -1.0)]
    o = revolve(prof, 28, 'x')
    return move(o, x=x, y=y, z=z)


def uv(r, seg=20):
    n = 10
    return revolve([(0, -r)] + [(r * math.cos(a), r * math.sin(a)) for a in np.linspace(-math.pi / 2, math.pi / 2, n + 1)[1:-1]] + [(0, r)], seg)


outline = [(math.copysign(abs(math.cos(a)) ** 0.5, math.cos(a)), math.copysign(abs(math.sin(a)) ** 0.5, math.sin(a))) for a in np.linspace(0, TAU, 41)[:-1]]
outline_m = [(math.copysign(abs(math.cos(a)) ** 0.7, math.cos(a)), math.copysign(abs(math.sin(a)) ** 0.7, math.sin(a))) for a in np.linspace(0, TAU, 25)[:-1]]


def half_multi(g):
    return unary_union([half(q) for q in _polys(g)])


def half_solid(fn):
    return join(fn(1), fn(-1))


def superhex(x, y, r):
    return Polygon([(x + r * math.cos(math.radians(30 + 60 * i)), y + r * math.sin(math.radians(30 + 60 * i))) for i in range(6)])


def soft_line(pts, r):
    return [(p[0], p[1]) for p in arcpath([(a, b, 0) for a, b in pts], r * 2)]


def czz0(pg, x):
    """Middle height of the shape at x."""
    q = pg.intersection(LineString([(x, -99), (x, 99)]))
    return q.centroid.y if not q.is_empty else pg.centroid.y


def inner_edge(pg):
    """A light strip along the lower edge of a lamp."""
    a0, b0, a1, b1 = pg.bounds
    low = pg.buffer(-0.5)
    return low.difference(low.buffer(0).intersection(Polygon([(x + 0, y + 0.55) for x, y in low.exterior.coords]))) if low.geom_type == 'Polygon' and not low.is_empty else Polygon()


def slant(cx, cy, w, h, k):
    return [(cx - w / 2, cy - h / 2 - k * h), (cx + w / 2, cy - h / 2 + k * h), (cx + w / 2, cy + h / 2 + k * h), (cx - w / 2 + h * 0.6, cy + h / 2 - k * h)]
