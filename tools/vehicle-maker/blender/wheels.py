"""Rims and tires, modelled face up: the wheel axis is y, the outer face looks towards +y at y = 0."""
from kit import *

DISH = 1.3        # mm the rim face sits below the outer edge of the tire


def spin(ob, n, a0=0.0):
    """n copies turned about the wheel axis, fused."""
    out = []
    for k in range(n):
        out.append(move(dup(ob), rz=a0 + 360.0 * k / n))
    drop(ob)
    return fuse(*out)


def spoke(pts, h_in, h_out, bev=0.05, taper=0.35):
    """A spoke from an outline in the wheel plane (radius along x), top falling from h_in at the hub to h_out at the lip."""
    o = prism(Polygon(pts).buffer(0), 'z', -0.6, 3)
    vs = np.array([v.co for v in o.data.vertices])
    r = np.hypot(vs[:, 0], vs[:, 1])
    t = np.clip((r - 0.2) / 0.7, 0, 1)
    top = h_in + (h_out - h_in) * t
    for v, z in zip(o.data.vertices, np.where(vs[:, 2] > 0, top, -0.6)):
        v.co.z = z
    return o


def rim(style, rr, u=1.0):
    """Rim relief for a rim of radius rr; z = 0 is the dish floor, z = DISH the outer face of the wheel. Built z up."""
    H = DISH
    lip = revolve([(rr - 0.9, -0.6), (rr + 0.35, -0.6), (rr + 0.35, H - 0.35), (rr, H), (rr - 0.38, H), (rr - 0.55, H - 0.3), (rr - 0.9, H - 0.75)], 72)
    hub = revolve([(0, -0.6), (0.27 * rr, -0.6), (0.24 * rr, H - 0.35), (0.20 * rr, H - 0.1), (0.13 * rr, H), (0.12 * rr, H - 0.18), (0, H - 0.18)], 40)
    P = lambda pts: [(x * rr, y * rr) for x, y in pts]
    parts = [lip, hub]

    def sp(n, pts, a=90, hi=H - 0.15, ho=H - 0.35, mirror=False):
        o = spoke(P(pts), hi, ho)
        parts.append(spin(o, n, a))

    if style == 0:      # moon disc
        parts.append(revolve([(0, -0.6), (rr - 0.3, -0.6), (rr - 0.3, H - 0.75), (0.7 * rr, H - 0.3), (0.3 * rr, H + 0.05), (0, H + 0.1)], 72))
    elif style == 1:    # five spoke, each spoke split by a groove
        sp(5, [(0.1, .17), (.5, .125), (.97, .20), (.97, -.20), (.5, -.125), (.1, -.17)])
        g = spin(prism(Polygon(P([(.36, .022), (.99, .075), (.99, -.075), (.36, -.022)])), 'z', H - 0.72, 5), 5, 90)
        parts[-1] = cut(parts[-1], g)
    elif style == 2:    # six spoke
        sp(6, [(0.1, .15), (.55, .085), (.97, .13), (.97, -.13), (.55, -.085), (.1, -.15)])
    elif style == 3:    # split spoke: five Y pairs
        sp(5, [(0.1, .13), (.42, .10), (.97, .34), (1.0, .20), (.56, .0), (1.0, -.20), (.97, -.34), (.42, -.10), (.1, -.13)])
    elif style == 4:    # turbine
        pts, back = [], []
        for t in np.linspace(0, 1, 9):
            r, a = 0.16 + 0.82 * t, 0.75 * t
            w = 0.10 + 0.03 * t
            pts.append((r * math.cos(a + w / r * .8), r * math.sin(a + w / r * .8)))
            back.append((r * math.cos(a - w / r * .25), r * math.sin(a - w / r * .25)))
        sp(11, pts + back[::-1])
    elif style == 5:    # steelie: pressed disc with round windows and a centre cap
        d = revolve([(0, -0.6), (rr - 0.3, -0.6), (rr - 0.3, 0.25), (0.80 * rr, 0.35), (0.62 * rr, H - 0.35), (0.42 * rr, H - 0.35), (0.34 * rr, H - 0.7), (0, H - 0.7)], 72)
        h = spin(move(cyl(0.085 * rr, -0.05, 4, 16), x=0.72 * rr), 10)
        n = spin(move(cyl(0.05 * rr, -0.6, H - 0.35, 10, c=0.12), x=0.36 * rr), 5, 18)
        parts += [cut(d, h), n]
    elif style == 6:    # beadlock: bolted ring over eight stout spokes
        sp(8, [(0.1, .12), (.6, .085), (.97, .11), (.97, -.11), (.6, -.085), (.1, -.12)], hi=H - 0.45, ho=H - 0.6)
        parts.append(revolve([(0.80 * rr, -0.6), (rr + 0.3, -0.6), (rr + 0.3, H - 0.1), (rr, H + 0.12), (0.84 * rr, H + 0.12), (0.80 * rr, H - 0.2)], 72))
        parts.append(spin(prism(superhexagon(0.915 * rr, 0, 0.06 * rr), 'z', 0, H + 0.45), 16))
    elif style == 7:    # mesh: crossed spokes
        a = [(0.12, .045), (.97, .33), (1.0, .235), (.14, -.045)]
        sp(10, a)
        sp(10, [(x, -y) for x, y in reversed(a)])
    elif style == 8:    # deep dish: five short spokes in a wide polished lip
        parts.append(revolve([(0.66 * rr, -0.6), (rr, -0.6), (rr, H - 0.4), (0.80 * rr, 0.45), (0.76 * rr, 0.95), (0.70 * rr, 0.95), (0.66 * rr, 0.6)], 72))
        sp(5, [(0.1, .16), (.45, .13), (.72, .17), (.72, -.17), (.45, -.13), (.1, -.16)], hi=H - 0.1, ho=0.85)
    return fuse(*parts)


def superhexagon(x, y, r):
    return Polygon([(x + r * math.cos(math.radians(60 * i)), y + r * math.sin(math.radians(60 * i))) for i in range(6)])


def tire(style, R, w, rr):
    """Tire carcass with tread. z = 0 is the outer face, the tire runs down to z = -w. rr = rim radius (inner edge)."""
    seg = 180
    s = min(1.5, w * 0.24)
    depth = {0: 0.0, 1: 0.45, 2: 0.85, 3: 1.25, 4: 0.4}[style]
    base = R - depth
    # profile from the inner outer-face edge, round the shoulder and back: (radius, z)
    prof = [(rr + 0.05, -w), (rr + 0.05, -0.75), (rr + 0.45, -0.25), (rr + 0.45 + (base - s - rr) * 0.4, 0.0)]
    prof += [(base - s + s * math.sin(a), -s * 0.85 + s * 0.85 * math.cos(a)) for a in np.linspace(0.25, math.pi / 2, 6)]
    prof += [(base, -w / 2)]
    prof += [(base - s + s * math.cos(a), -w + s * 0.85 - s * 0.85 * math.sin(a)) for a in np.linspace(0, math.pi / 2 - 0.25, 6)]
    prof += [(rr + 1.5, -w)]
    body = revolve(prof, seg)
    if style == 0:
        return body
    lugs = []
    n = {1: 34, 2: 22, 3: 15, 4: 44}[style]
    z0, z1 = -w + 0.45 * s, -0.45 * s
    mid = (z0 + z1) / 2
    hw = (z1 - z0) / 2

    def lug(poly):
        """A tread block: poly in (arc length at R, z), wrapped round the tire."""
        rings = []
        c = poly.exterior.coords[:-1]
        cx, cz = poly.centroid.x, poly.centroid.y
        for r, k in ((base - 0.7, 1.0), (base, 1.0), (R - 0.0, 0.86)):
            ring = []
            for x, z in c:
                xx, zz = cx + (x - cx) * k, cz + (z - cz) * k
                edge = max(0.0, abs(zz - mid) - hw * 0.62) / (hw * 0.38)
                rr2 = r - 0.35 * s * edge ** 2 * (1 if r >= base else 0)
                ring.append((rr2 * math.cos(xx / R), rr2 * math.sin(xx / R), zz))
            rings.append(ring)
        return loft(rings)

    p = TAU * R / n
    if style == 1:      # street: two centre ribs with sipes, slanted shoulder blocks
        a, b = 0.30 * hw, 0.42 * hw
        shapes = [Polygon([(0, z1), (p * .72, z1), (p * .92, mid + b), (p * .2, mid + b)]), Polygon([(p * .5, z0), (p * 1.22, z0), (p * 1.42, mid - b), (p * .7, mid - b)]),
                  Polygon([(0, mid + a), (p * .78, mid + a), (p * .9, mid + 0.06 * hw), (p * .12, mid + 0.06 * hw)]), Polygon([(p * .4, mid - .06 * hw), (p * 1.18, mid - .06 * hw), (p * 1.3, mid - a), (p * .52, mid - a)])]
    elif style == 2:    # off-road: interlocking blocks
        shapes = [Polygon([(0, z1), (p * .6, z1), (p * .6, mid + .5 * hw), (p * .3, mid + .30 * hw), (0, mid + .5 * hw)]), Polygon([(p * .5, z0), (p * 1.1, z0), (p * 1.1, mid - .5 * hw), (p * .8, mid - .30 * hw), (p * .5, mid - .5 * hw)]),
                  Polygon([(p * .72, mid + .42 * hw), (p * 1.05, mid + .2 * hw), (p * 1.05, mid - .12 * hw), (p * .52, mid - .12 * hw), (p * .52, mid + .2 * hw)])]
    elif style == 3:    # chunky mud: tall paddles
        shapes = [Polygon([(0, z1), (p * .52, z1), (p * .78, mid - .1 * hw), (p * .38, mid - .1 * hw)]), Polygon([(p * .5, z0), (p * 1.02, z0), (p * 1.28, mid + .1 * hw), (p * .88, mid + .1 * hw)])]
    else:               # rally: small square blocks
        shapes = [Polygon([(p * o, zc - .13 * hw), (p * (o + .68), zc - .13 * hw), (p * (o + .68), zc + .13 * hw), (p * o, zc + .13 * hw)]) for o, zc in ((0, mid + .83 * hw), (.5, mid + .42 * hw), (0, mid), (.5, mid - .42 * hw), (0, mid - .83 * hw))]
    for q in shapes:
        o = lug(q)
        for k in range(n):
            lugs.append(move(dup(o), rz=360.0 * k / n))
        drop(o)
    return fuse(body, join(*lugs))


def wheel(rs, ts, R, w, share=0.72):
    """Preview wheel, standing up, outer face towards +y at y = 0."""
    rr = R * share
    core = move(cyl(rr + 0.4, -w, -DISH, 72), z=0)
    t = fuse(tire(ts, R, w, rr), core)
    r = move(rim(rs, rr), z=-DISH)
    out = {'tire': t, 'rim': r}
    for o in out.values():
        move(o, rx=-90)
    return out
