"""The track parts (what is printed) and the pieces of the game board made from them.

PARTS[id] = (name, builder). A builder returns {colour role: object} in the pose in which the part stands on the table.
PIECES[id] describes one card of the builder: the parts it uses, its driving line and where props can go.
"""
from geo import *

LEAD = 40.0                        # sideways shift of the loop's two lanes
LR = 75.0                          # radius of the loop, measured on the road
LZ = T + LR                        # height of its centre
A0 = 75.0                          # the loop's feet carry the first and last 75 degrees
RISE = sm                          # shape of a climb
DASH = 0.22 if LANES < 3 else 0.3  # on wide roads the lane lines run over the puzzle pockets, so they start further in


# ---------------------------------------------------------------- rails, lines, road
def rails(P, frames, n, sides=(1, -1), lift=0.0, phase=0):
    L = frames[-1].s
    for side in sides:
        groups = {0: [], 1: []}
        for i in range(n):
            seg = cutpath(frames, L * i / n, L * (i + 1) / n)
            groups[(i + phase) % 2].append(foot(sweep(seg, rail_prof(side, lift)), (0, 1) if side > 0 else (6, 7)))
        for g, role in ((0, 'railA'), (1, 'railB')):
            if groups[g]:
                P.setdefault(role, []).extend(groups[g])


def lines(P, frames, dashes=4, edge=True, lift=0.0, lo=0.0, hi=None):
    L = hi or frames[-1].s
    if edge:
        for d in (-EL, EL):
            P.setdefault('line', []).append(sweep(cutpath(frames, lo + LINE_IN, L - LINE_IN), bar(d - 0.8, d + 0.8, T - 0.5 + lift, T + 0.4 + lift)))
    for i in range(dashes):
        a, b = lo + (L - lo) * (i + DASH) / dashes, lo + (L - lo) * (i + 1 - DASH) / dashes
        for d in MID:
            P.setdefault('line', []).append(sweep(cutpath(frames, a, b), bar(d - 1.1, d + 1.1, T - 0.5 + lift, T + 0.4 + lift)))


def lugs(P, frames, stations, z=0.0):
    for s in stations:
        fr = cutpath(frames, s, s + 1)[0]
        for side in (1, -1):
            P.setdefault('support', []).append(lug_at(fr, side, z))


def finish(P):
    return {k: (join(*v) if isinstance(v, list) else v) for k, v in P.items() if v}


def ends(road, a, b, start=True, stop=True):
    """Puzzle ends on a flat plate."""
    add, sub = [], []
    for fr, out, on in ((a, -1, start), (b, 1, stop)):
        if on:
            add.append(tab(fr, out))
            sub.append(socket(fr, out))
    return cut(fuse(road, *add), *sub) if add else road


def relief(frames, r=.1):
    """Both ends of a plate stop r mm short, so that a slightly fat print still closes; the puzzle tabs keep their place."""
    out = list(frames)
    for i, k in ((0, 1), (-1, -1)):
        f = frames[i]
        out[i] = Frame((f.p[0] + k * r * f.r[1], f.p[1] - k * r * f.r[0], f.p[2]), f.r, f.n, f.s)
    return out


def flat_part(frames, n, stations, dashes, extra=None, phase=0):
    P = {}
    true, frames = frames, relief(frames)
    road = ends(sweep(frames, SLAB), true[0], true[-1])
    rails(P, frames, n, phase=phase)
    lines(P, frames, dashes)
    lugs(P, frames, stations)
    P['road'] = road
    if extra:
        extra(P)
    return finish(P)


# ---------------------------------------------------------------- raised parts: road skin on a solid viaduct
def pointed(w, h, z0=-1.0):
    """Outline of an arch opening with 45 degree shoulders, centred on 0: w wide, h high at the tip."""
    h -= w * 0.07
    w = min(w, h / 0.6)              # a little steeper than 45 degrees, so it prints without supports
    q = max(0.0, h - w * 0.6)
    return Polygon([(-w / 2, z0), (w / 2, z0), (w / 2, q), (0.4, h - 0.4), (-0.4, h - 0.4), (-w / 2, q)])


def hill_part(frames, n, stations, arches=(), low=(True, True), dashes=4, bank=None, ledge=False):
    """frames carry the height in p[2]. low[i]: that end joins at table level through the road plate, else through the solid base
    (or, with ledge, at the top of a climb)."""
    P = {}
    true, frames = frames, relief(frames)
    b = bank or (lambda i: 0.0)
    hh = [f.p[2] for f in frames]
    N = len(frames)

    def tilt(prof, i):          # raise each profile point by the banking
        k = b(i)
        return [(d, z + k * (HW - d)) for d, z in prof]
    road = sweep(frames, lambda i: tilt(SLAB, i))
    # base: from the table up into the road plate, wherever there is something to fill
    top = [hh[i] + max(0.0, b(i)) * W for i in range(N)]
    room0, room1 = 9.6 if low[0] else -1, frames[-1].s - (9.6 if low[1] else -1)      # the puzzle pockets of a low end stay open
    on = [i for i in range(N) if top[i] > 0.04 and room0 < frames[i].s < room1]
    G = [Frame((f.p[0], f.p[1], 0), f.r, f.n, f.s) for f in frames]
    base = None
    if on:
        i0, i1 = max(0, on[0]), on[-1]
        e = HW - 1.2

        def prof(j):
            i = i0 + j
            zl, zr = hh[i] + b(i) * (HW - e) + 0.5, hh[i] + b(i) * (HW + e) + 0.5
            c, f = 0.5, HW - 0.2                   # the top flares out to the edge of the road plate

            def edge(z):
                return max(z - 1.5, c + 0.1), max(z - 0.5, c + 0.2), max(z, c + 0.3)
            (l0, l1, l2), (r0, r1, r2) = edge(zl), edge(zr)
            return [(-e, c), (-e + c, 0), (e - c, 0), (e, c), (e, l0), (f, l1), (f, l2), (-f, r2), (-f, r1), (-e, r0)]
        base = sweep(G[i0:i1 + 1], prof)
    add, sub = [], []
    for k, (fr, out) in enumerate(((true[0], -1), (true[-1], 1))):
        g = Frame((fr.p[0], fr.p[1], 0), fr.r, fr.n)
        if low[k]:
            road = cut(fuse(road, tab(g, out)), socket(g, out))
        elif ledge and k == 1:
            # the top end: a corbel carries the next road plate, and the puzzle tab sits on it
            z = fr.p[2]
            lp = prism(Polygon([(-3, z - 14), (0, z - 11.5), (10.5, z - 1), (10.5, z - 0.05), (-3, z - 0.05)]), 'y', -HW + 1.2, HW - 1.2)
            lp = place(lp, g, 1)
            base = cut(fuse(base, lp), move(socket(g, 1, floor=-0.02), z=z))
            road = cut(fuse(road, move(tab(g, 1), z=z)), move(socket(g, 1, floor=-0.02), z=z))
        else:
            # on a banked curve the plate is low on the inside: no tab where there is no room under it
            room = [y for y in TABS if not bank or b(0 if k == 0 else N - 1) * (HW - y - 7.5) > 3.6]
            tabs, holes = (room, TABS) if out < 0 else (TABS, room)
            if tabs:
                add.append(tab(g, out, ys=tabs))
            if holes:
                sub.append(socket(g, out, roof=True, ys=holes))
    for s, w, h in arches:
        fr = cutpath(G, s, s + 1)[0]
        a = math.degrees(math.atan2(fr.r[1], fr.r[0])) - 90
        sub.append(move(prism(pointed(w, h), 'y', -HW - 22, HW + 22), x=fr.p[0], y=fr.p[1], rz=a))
    if base is not None:
        if add:
            base = fuse(base, *add)
        if sub:
            base = cut(base, *sub)
        P['support'] = [base]
    # rails and lines follow the surface
    L = frames[-1].s
    idx = {id(f): i for i, f in enumerate(frames)}

    def bk(fr):
        if id(fr) in idx:
            return b(idx[id(fr)])
        i = min(range(N), key=lambda q: abs(frames[q].s - fr.s))
        j = min(N - 1, max(0, i + (1 if fr.s > frames[i].s else -1)))
        t = 0 if i == j else (fr.s - frames[i].s) / (frames[j].s - frames[i].s)
        return b(i) * (1 - t) + b(j) * t

    def follow(seg, prof):
        return sweep(seg, lambda i: [(d, z + bk(seg[i]) * (HW - d)) for d, z in prof])
    for side in (1, -1):
        for i in range(n):
            P.setdefault('railA' if i % 2 == 0 else 'railB', []).append(foot(follow(cutpath(frames, L * i / n, L * (i + 1) / n), rail_prof(side)), (0, 1) if side > 0 else (6, 7)))
    for d in (-EL, EL):
        P.setdefault('line', []).append(follow(cutpath(frames, LINE_IN, L - LINE_IN), bar(d - 0.8, d + 0.8, T - 0.5, T + 0.4)))
    for i in range(dashes):
        for d in MID:
            P['line'].append(follow(cutpath(frames, L * (i + DASH) / dashes, L * (i + 1 - DASH) / dashes), bar(d - 1.1, d + 1.1, T - 0.5, T + 0.4)))
    P['road'] = road
    # prop sockets: posts on the outside of the viaduct, from the table up
    for s in stations:
        fr = cutpath(frames, s, s + 1)[0]
        for side in (1, -1):
            z = fr.p[2] + bk(fr) * (HW - side * HW)
            if z < 3:
                P['support'].append(lug_at(fr, side, 0, T + 5.4 + z, 0))
            else:
                P['support'].append(lug_at(fr, side, 0, T + 5.4 + z - 1.5, 0) if z < 12 else high_lug(fr, side, z))
    return finish(P)


def high_lug(fr, side, z):
    """A socket high on the side of a viaduct, with a 45 degree underside."""
    ob = lug(T + 5.4, 0.0)
    wedge = prism(Polygon([(-2.0, -9.6), (0, -7.2), (LUG_OUT, -0.0), (LUG_OUT, 0.8), (-2.0, 0.8)]), 'x', -9.6, 9.6)
    ob = fuse(ob, wedge)
    ob = move(ob, y=HW)
    if side < 0:
        ob = move(ob, rz=180)
    a = math.degrees(math.atan2(fr.r[1], fr.r[0])) - 90
    return move(ob, x=fr.p[0], y=fr.p[1], z=z - 0.4, rz=a)


# ---------------------------------------------------------------- the parts
def p_start():
    def extra(P):
        m = max(4, 2 * round(EL / 7.25))
        sq = 2 * EL / m
        for i in range(m):
            for j in range(3):
                if (i + j) % 2 == 0:
                    x, y = 82 + j * sq, -EL + i * sq
                    P['line'].append(cube(x + 0.02, x + sq - 0.02, y + 0.02, y + sq - 0.02, T - 0.5, T + 0.45))
        for i, x in enumerate((66, 42, 24)):       # grid boxes
            y = LANE_Y[::-1][i % LANES] * .8
            P['line'] += [cube(x, x + 1.8, y - 9, y + 9, T - 0.5, T + 0.4), cube(x - 9, x + 0.5, y - 9, y - 7.4, T - 0.5, T + 0.4), cube(x - 9, x + 0.5, y + 7.4, y + 9, T - 0.5, T + 0.4)]
        a = Polygon([(118, -8), (126, -8), (136, 0), (126, 8), (118, 8), (128, 0)])
        P['railB'].append(foot(prism(a, 'z', T - 0.5, T + 0.45)))
    return flat_part(line(U), 8, (U / 2,), 0, extra)


def p_straight():
    return flat_part(line(U), 8, (U / 2,), 4)


def p_tight():
    return flat_part(arc(U / 2, 90, 22), 6, (U / 2 * rad(45),), 3)


def p_wide():
    return flat_part(arc(U * 1.5, 30, 10), 6, (U * 1.5 * rad(15),), 3)


def s_half(side):
    f = shift(2 * U, side * U, 52)
    return cutpath(f, 0, f[-1].s / 2)


def p_s(side):
    f = s_half(side)
    return flat_part(f, 8, (f[-1].s * 0.5,), 4)


def p_cross():
    P = {}
    pg = sbox(-U / 2, -HW, U / 2, HW).union(sbox(-HW, -U / 2, HW, U / 2))
    pg = pg.buffer(16).buffer(-16, quad_segs=8)
    pg = pg.intersection(sbox(-U / 2, -U / 2, U / 2, U / 2))
    low, road = pg.buffer(-0.5, join_style=2), prism(pg, 'z', 0.5, T)
    road = fuse(road, prism(low, 'z', 0, 1.0))
    E = [flat(U / 2, 0, 0), flat(0, U / 2, 90), flat(-U / 2, 0, 180), flat(0, -U / 2, 270)]
    road = cut(fuse(road, *[tab(f, 1) for f in E]), *[socket(f, 1) for f in E])
    r = 16.0
    # one corner, walked along the road's edge (d = 0 is the edge): straight, quarter turn to the right, straight
    c = (-HW - 16, -HW - 16)
    walk = [Frame((-U / 2, -HW, 0), (0, 1, 0), (0, 0, 1), 0), Frame((c[0], -HW, 0), (0, 1, 0), (0, 0, 1), U / 2 - HW - 16)]
    s = walk[-1].s
    for i in range(1, 11):
        a = rad(90 - 9 * i)
        walk.append(Frame((c[0] + r * math.cos(a), c[1] + r * math.sin(a), 0), (math.cos(a), math.sin(a), 0), (0, 0, 1), s + r * rad(9 * i)))
    walk.append(Frame((-HW, -U / 2, 0), (1, 0, 0), (0, 0, 1), walk[-1].s + U / 2 - HW - 16))
    prof = [(d - HW, z) for d, z in rail_prof(1)]
    prof = [(-d - RAIL_W, z) for d, z in prof][::-1]                  # inward side of the edge
    prof = [(d + RAIL_W, z) for d, z in prof]
    L = walk[-1].s
    for q in range(4):
        for i in range(4):
            o = move(sweep(cutpath(walk, L * i / 4, L * (i + 1) / 4), prof), rz=90 * q)
            P.setdefault('railA' if i in (0, 3) else 'railB', []).append(foot(o, (6, 7)))
        for d in (-EL, EL):
            P.setdefault('line', []).append(move(cube(-U / 2 + LINE_IN, -HW - 8, d - 0.8, d + 0.8, T - 0.5, T + 0.4), rz=90 * q))
        for d in MID:
            P['line'].append(move(cube(-U / 2 + (0.19 * (U / 2 - HW) if LANES < 3 else 9.4), -HW - (0.38 * (U / 2 - HW) if LANES < 3 else 1), d - 1.1, d + 1.1, T - 0.5, T + 0.4), rz=90 * q))
        P['line'].append(move(prism(Polygon([(-6, -6), (0, -6), (8, 0), (0, 6), (-6, 6), (2, 0)]), 'z', T - 0.5, T + 0.45), x=-HW, rz=90 * q) if LANES > 1 else
                         move(prism(Polygon([(-4, -5), (0, -5), (6, 0), (0, 5), (-4, 5), (2, 0)]), 'z', T - 0.5, T + 0.45), x=0, rz=0))
    P['road'] = road
    return finish(P)


def climb_h(s):
    return LEVEL * RISE((s - 14) / (2 * U - 28))


def p_climb_a():
    f = line(U, 40, climb_h)
    return hill_part(f, 8, (U / 2,), arches=((118, 26, 14),), low=(True, False))


def p_climb_b(ledge=True):
    f = line(U, 40, lambda x: climb_h(x + U))
    return hill_part(f, 8, (U / 2,), arches=((37, 40, 32), (91, 44, 46)), low=(False, False), ledge=ledge)


SPIRAL = U * 1.5 * math.pi / 2


def spiral_h(s):
    return LEVEL * RISE((s - 10) / (SPIRAL - 20))


def p_spiral(side, k, ledge=True):
    a = SPIRAL / 3
    f = arc(U * 1.5, 30, 30, side, h=lambda s: spiral_h(s + a * k))
    arches = ((), ((34, 30, 17), (82, 32, 27)), ((34, 34, 41), (84, 34, 46)))[k]
    return hill_part(f, 6, (a / 2,), arches=arches, low=(k == 0, False), ledge=k == 2 and ledge, dashes=3)


BANK = 0.34 * 76 / W            # the outer edge rises as much on every width


def bank_k(s):
    return BANK * sm3((s - 10) / 90) * sm3((SPIRAL - 10 - s) / 90)


def p_bank(k):
    a = SPIRAL / 3
    f = arc(U * 1.5, 30, 24, 1)
    ks = [bank_k(q.s + a * k) for q in f]
    return hill_part(f, 6, (), low=(k == 0, k == 2), bank=lambda i: ks[i], dashes=3)


def hump_h(s):
    return 5.0 * (1 - math.cos(4 * math.pi * min(1, max(0, (s - 12) / (U - 24)))))


def p_hump():
    return hill_part(line(U, 72, hump_h), 8, (), low=(True, True), dashes=4)


def jump_h(s):
    return 27.0 * min(1.0, max(0.0, (s - 16) / (U - 16))) ** 1.7


def p_jump_ramp():
    f = line(U, 40, jump_h)
    P = hill_part(f, 8, (), arches=((104, 24, 13),), low=(True, False), dashes=0)
    arrows = [P['line']]
    for x in (52, 78, 104):
        a = Polygon([(x - 6, -14), (x + 3, -14), (x + 15, 0), (x + 3, 14), (x - 6, 14), (x + 6, 0)])
        o = prism(a, 'z', -40, 60)
        h = f
        lo, hi = sweep(f, bar(-20, 20, T - 0.5, T + 0.45)), o
        arrows.append(both(hi, lo))
    P['line'] = join(*arrows)
    return P


def p_jump_pit():
    """The shark pool between the two ramps of a jump."""
    f = line(U)
    road = ends(sweep(f, SLAB), f[0], f[-1])
    P = {'blue': [], 'white': [], 'grey': [], 'support': []}
    wide = W - 14                       # of the pool
    k0 = wide / 62
    pool = rrect(75, 0, 124, wide, min(14, wide / 2 - 1))
    road2 = cut(road, prism(pool, 'z', 1.6, 9))
    P['support'].append(road2)
    P['support'].append(prism(rrect(75, 0, 130, wide + 6, min(17, wide / 2 + 2)).difference(rrect(75, 0, 123, wide - 1, min(13.5, wide / 2 - 1.5))), 'z', T - 0.4, T + 2.4))
    n, m = 64, int(30 * max(1, k0))
    # rippled water
    vs = []
    for i in range(n + 1):
        for j in range(m + 1):
            x, y = 10 + 130 * i / n, (wide + 2) * (j / m - .5)
            vs.append((x, y, T - 0.6 + 0.7 * math.sin(x * 0.42 + 1.4 * math.sin(y * 0.16)) * math.cos(y * 0.21)))
    k = len(vs)
    vs += [(x, y, 1.0) for x, y, _ in vs]
    fs = []
    q = lambda i, j: i * (m + 1) + j
    for i in range(n):
        for j in range(m):
            fs.append((q(i, j), q(i + 1, j), q(i + 1, j + 1), q(i, j + 1)))
            fs.append((k + q(i, j), k + q(i, j + 1), k + q(i + 1, j + 1), k + q(i + 1, j)))
    for i in range(n):
        fs += [(q(i, 0), k + q(i, 0), k + q(i + 1, 0), q(i + 1, 0)), (q(i, m), q(i + 1, m), k + q(i + 1, m), k + q(i, m))]
    for j in range(m):
        fs += [(q(0, j), q(0, j + 1), k + q(0, j + 1), k + q(0, j)), (q(n, j), k + q(n, j), k + q(n, j + 1), q(n, j + 1))]
    P['blue'].append(both(mk(vs, fs), prism(pool.buffer(0.3), 'z', 0.5, 20)))
    # two sharks looking up out of the water, and a fin
    kw = 1.0 if LANES > 1 else .85
    for x, y, a, s in [(50, 9 * k0, 20, kw), (103, -10 * k0, 200, 0.86 * kw)] + [(88, 26 * k0, 150, .9), (30, -26 * k0, 10, .8)][:max(0, LANES - 2)]:
        P['grey'].append(shark(x, y, a, s))
        P['white'].append(shark_teeth(x, y, a, s))
        P.setdefault('dark', []).append(shark_eyes(x, y, a, s))
    P['grey'].append(move(prism(Polygon([(-7, -1), (7, -1), (6, 2), (1.5, 11), (-1.5, 12.5), (-1, 8), (-4, 3)]), 'y', -1.3, 1.3), x=78, y=17 * k0, z=T, rz=30))
    P['grey'].append(move(prism(Polygon([(-7, -1), (7, -1), (6, 2), (1.5, 11), (-1.5, 12.5), (-1, 8), (-4, 3)]), 'y', -1.3, 1.3), x=76, y=-19 * k0, z=T, rz=170))
    return finish(P)


def shark_head(s, grow=0.0):
    """A blunt head pointing straight up, mouth to the front (+x)."""
    prof = [(0, -2), (9.0, -2), (9.0, 2), (8.6, 7), (7.4, 12), (5.4, 16), (2.8, 18.6), (0, 19.4)]
    ob = revolve([(max(0, r + (grow if r else 0)), h) for r, h in prof], 40)
    return move(ob, s=(s * 1.05, s * 0.95, s))


def shark(x, y, a, s):
    o = shark_head(s)
    mouth = move(prism(Polygon([(-7.5, 5.4), (0, 3.2), (7.5, 5.4), (6.8, 7.4), (3.6, 10.2), (0, 11.4), (-3.6, 10.2), (-6.8, 7.4)]), 'x', 4.6, 20), s=s)
    o = cut(o, mouth)
    fin = move(prism(Polygon([(-15, -1), (-6, -1), (-6, 13), (-9, 12), (-13, 8)]), 'y', -1.2, 1.2), s=s)
    return move(fuse(o, fin), x=x, y=y, z=T - 0.4, rz=a)


def shark_teeth(x, y, a, s):
    t = []
    for i in range(5):
        v = -4.6 + 2.3 * i
        zt = 10.6 - abs(v) * 0.72
        t.append(prism(Polygon([(v - 1.1, zt + 0.9), (v + 1.1, zt + 0.9), (v, zt - 1.9)]), 'x', 4.0, 7.0 - abs(v) * 0.12))
        zb = 3.6 + abs(v) * 0.3
        t.append(prism(Polygon([(v - 1.1, zb - 0.6), (v + 1.1, zb - 0.6), (v, zb + 1.7)]), 'x', 4.0, 7.6 - abs(v) * 0.16))
    return move(move(join(*t), s=s), x=x, y=y, z=T - 0.4, rz=a)


def shark_eyes(x, y, a, s):
    e = []
    for k in (1, -1):
        e.append(move(ball(1.45), x=3.4, y=k * 4.9, z=13.2))
    return move(move(join(*e), s=s), x=x, y=y, z=T - 0.4, rz=a)


def ball(r, seg=20):
    return revolve([(max(0.0, r * math.sin(math.pi * i / 10)) if 0 < i < 10 else 0.0, -r * math.cos(math.pi * i / 10)) for i in range(11)], seg)


# ---------------------------------------------------------------- the loop
def p_loop_lead():
    return flat_part(shift(U, -LEAD, 30), 8, (), 4)


def loop_c(th):
    """Sideways position of the loop's middle line at th degrees."""
    return -LEAD + 2 * LEAD * sm3((th - A0) / (360 - 2 * A0))


def loop_frame(th, c=None):
    a = rad(th)
    return Frame((LR * math.sin(a), loop_c(th) if c is None else c, LZ - LR * math.cos(a) - T * 1.0 + 0.0), (0, 1, 0), (-math.sin(a), 0, math.cos(a)))


def band(ths, prof, c=None):
    """Sweep along the loop. The profile's z runs inwards from the outside of the road plate, as on a flat piece (T = road surface)."""
    fr = []
    for th in ths:
        a = rad(th)
        fr.append(Frame(((LR + T) * math.sin(a), loop_c(th) if c is None else c, LZ - (LR + T) * math.cos(a)), (0, 1, 0), (-math.sin(a), 0, math.cos(a)), th))
    return fr if prof is None else sweep(fr, prof)


def key_shape(grow=0.0):
    n, w, k = 3.4, 7.0, 3.6
    pg = Polygon([(0, -n), (k, -w), (k + 2.4, -w), (k + 5, -w + 2.6), (k + 5, w - 2.6), (k + 2.4, w), (k, w), (0, n), (-k, w), (-k - 2.4, w), (-k - 5, w - 2.6), (-k - 5, -w + 2.6), (-k - 2.4, -w), (-k, -w)])
    return pg.buffer(grow, join_style=2) if grow else pg


def key_cut(th, c, y, deep):
    """Pocket for a loose key across the joint at th degrees, open towards the road surface."""
    a = rad(th)
    ob = prism(key_shape(FIT), 'z', T - deep, T + 3)
    from mathutils import Matrix
    t, n = (math.cos(a), 0, math.sin(a)), (-math.sin(a), 0, math.cos(a))
    p = ((LR + T) * math.sin(a), c + y, LZ - (LR + T) * math.cos(a))
    ob.data.transform(Matrix(((t[0], 0, n[0], p[0]), (0, 1, 0, p[1]), (t[2], 0, n[2], p[2]), (0, 0, 0, 1))))
    return ob


def p_loop_foot():
    """Straight run-up (75 mm) and the first 75 degrees of the loop on a solid foot. Origin: the start of the run-up."""
    P = {}
    n = 24
    ths = [A0 * i / n for i in range(n + 1)]
    run = [Frame((0, -LEAD, 0), (0, 1, 0), (0, 0, 1), 0)]
    fr = band(ths, None, -LEAD)
    for i, f in enumerate(fr):
        f.p[0] += U / 2
        f.s = U / 2 + (LR + T) * rad(ths[i])
    path = run + fr
    road = sweep(path, SLAB)
    a = flat(0, -LEAD, 0)
    road = cut(fuse(road, tab(a, -1)), socket(a, -1))
    # solid foot under the curve
    ring, e = [], HW - 1.2
    for th in [2 + (A0 - 2) * i / 24 for i in range(25)]:
        x = U / 2 + (LR + T - 0.5) * math.sin(rad(th))
        z = LZ - (LR + T - 0.5) * math.cos(rad(th))
        ring.append([(x, -LEAD - e, 0.0), (x, -LEAD + e, 0.0), (x, -LEAD + e, z), (x, -LEAD - e, z)])
    foot = loft4(ring)
    foot = cut(foot, move(prism(pointed(18, 17), 'y', -90, 20), x=U / 2 + 60))
    for y in (-TAB_Y, TAB_Y):
        k1 = key_cut(A0, -LEAD, y, T)
        k1 = move(k1, x=U / 2)
        road = cut(road, k1)
    # rails and lines
    L = path[-1].s
    for side in (1, -1):
        for i in range(8):
            P.setdefault('railA' if i % 2 == 0 else 'railB', []).append(sweep(cutpath(path, L * i / 8, L * (i + 1) / 8), rail_prof(side)))
    for d in (-EL, EL):
        P.setdefault('line', []).append(sweep(cutpath(path, LINE_IN, L - 0.6), bar(d - 0.8, d + 0.8, T - 0.5, T + 0.4)))
    for i in range(4):
        for d in MID:
            P['line'].append(sweep(cutpath(path, L * (i + 0.22) / 4, L * (i + 0.78) / 4), bar(d - 1.1, d + 1.1, T - 0.5, T + 0.4)))
    P['support'] = [foot]
    P['road'] = road
    return finish(P)


def loft4(ring):
    m = 4
    vs = [p for r in ring for p in r]
    fs = []
    for i in range(len(ring) - 1):
        for j in range(m):
            k = (j + 1) % m
            fs.append((i * m + j, i * m + k, (i + 1) * m + k, (i + 1) * m + j))
    k = (len(ring) - 1) * m
    fs += [(0, 1, 2, 3), (k + 3, k + 2, k + 1, k)]
    return mk(vs, fs)


def p_loop_drum():
    """The upper part of the loop, printed lying on its side: a wall runs from the lane's edge down to the bed."""
    P = {}
    n = 56
    ths = [A0 + (360 - 2 * A0) * i / n for i in range(n + 1)]
    lo = -LEAD - HW                        # the bed when it lies on its side
    fr = band(ths, None)
    c = [loop_c(t) for t in ths]
    road = sweep(fr, [(-HW, 0), (HW, 0), (HW, T), (-HW, T)])
    for th, cc in ((A0, -LEAD), (360 - A0, LEAD)):
        for y in (-TAB_Y, TAB_Y):
            road = cut(road, key_cut(th, cc, y, T + 2))
    k = [i for i in range(n + 1) if c[i] - HW - lo > 0.05]
    wall = sweep([fr[i] for i in range(k[0], n + 1)], lambda j: [(lo - c[k[0] + j], 0.3), (-HW + 0.4, 0.3), (-HW + 0.4, T - 0.3), (lo - c[k[0] + j], T - 0.3)])
    # diamond windows where the wall is wide enough
    for th in range(150, 290, 13):
        w = loop_c(th) - HW - lo
        r = min(11.0, (w - 9) / 2)
        if r > 3.5 and th < 280:
            a = rad(th)
            d = prism(Polygon([(-min(r, 7.0), 0), (0, -r), (min(r, 7.0), 0), (0, r)]), 'z', -4, 8)
            from mathutils import Matrix
            t, nn = (math.cos(a), 0, math.sin(a)), (-math.sin(a), 0, math.cos(a))
            p = ((LR + T) * math.sin(a), lo + w / 2 - 1.0, LZ - (LR + T) * math.cos(a))
            d.data.transform(Matrix(((t[0], 0, nn[0], p[0]), (0, 1, 0, p[1]), (t[2], 0, nn[2], p[2]), (0, 0, 0, 1))))
            wall = cut(wall, d)
    P['support'] = [wall]
    # rails with a 45 degree root on their lower side
    z0, z1 = T - 0.4, T + RAIL_H
    L = ths[-1] - ths[0]
    for i in range(14):
        seg = [f for f in cutpath(fr2(fr, ths), ths[0] + L * i / 14, ths[0] + L * (i + 1) / 14)]
        up = [(HW - RAIL_W - RAIL_H - 0.4, z0), (HW, z0), (HW, z1 - 1.0), (HW - 1, z1), (HW - RAIL_W + 0.8, z1), (HW - RAIL_W, z1 - 0.8)]
        dn = [(-HW, z0), (-HW + RAIL_W, z0), (-HW + RAIL_W, z1 - 1), (-HW + RAIL_W - 1, z1), (-HW + 0.8, z1), (-HW, z1 - 0.8)]
        role = 'railA' if i % 2 == 0 else 'railB'
        P.setdefault(role, []).append(sweep(seg, up))

        def low(j, seg=seg):
            room = seg[j].p[1] - HW - lo                      # how far this edge is above the bed
            q = z1 - 0.9
            r = max(0.05, min(q - z0, room))                  # a 45 degree root, or straight down where the bed is near
            return [(-HW - r, z0), (-HW + RAIL_W, z0), (-HW + RAIL_W, z1 - 1), (-HW + RAIL_W - 1, z1), (-HW + 0.8, z1), (-HW, z1 - 0.8), (-HW, q), (-HW - r, max(z0 + 0.02, q - r))]
        P[role].append(sweep(seg, low))
    f3 = fr2(fr, ths)
    for d in (-HW + 16, HW - 16):
        P.setdefault('line', []).append(sweep(cutpath(f3, ths[0] + 0.5, ths[-1] - 0.5), bar(d - 0.8, d + 0.8, T - 0.5, T + 0.4)))
    for i in range(7):
        for d in MID:
            P['line'].append(sweep(cutpath(f3, ths[0] + L * (i + 0.22) / 7, ths[0] + L * (i + 0.78) / 7), bar(d - 1.1, d + 1.1, T - 0.5, T + 0.4)))
    P['road'] = road
    return finish(P)


def fr2(fr, ths):
    for f, t in zip(fr, ths):
        f.s = t
    return fr


def p_loop_key():
    pg = key_shape()
    o = prism(pg, 'z', 0, T - 0.2)
    return {'support': o}


# ---------------------------------------------------------------- steep ramp and climbing hairpin
def ramp(s, length, r=34.0, rest=5.0):
    """A straight slope with rounded ends, from 0 to one level."""
    a, b = rest, length - rest
    s = min(b, max(a, s)) - a
    n = b - a
    k = LEVEL / (n - r)                       # slope of the straight part
    if s < r:
        return k * s * s / (2 * r)
    if s > n - r:
        return LEVEL - k * (n - s) ** 2 / (2 * r)
    return k * (s - r / 2)


def p_steep(ledge=True):
    f = line(U, 50, lambda s: ramp(s, U))
    return hill_part(f, 8, (U / 2,), arches=((112, 42, 32),), low=(True, False), ledge=ledge)


HAIR = math.pi * U / 2                        # length of a half turn of radius 75


def hair_h(s):
    return ramp(s, HAIR, 60.0, 8.0)


def p_hair(side, k, ledge=True):
    f = arc(U / 2, 90, 45, side, h=lambda s: hair_h(s + HAIR / 2 * k))
    return hill_part(f, 6, (HAIR / 4,), arches=((), ((HAIR / 4, 34, 32),))[k], low=(k == 0, False), ledge=k == 1 and ledge, dashes=3)


# ---------------------------------------------------------------- bridge towers: storeys of 60 mm that stack like puzzle pieces
LEG0, LEG1 = HW + 2.4, HW + 14.4            # a leg stands beside the road, so a road (also a curve) can run through a storey
LEG = (LEG0 + LEG1) / 2


def key_up(grow=0.0):
    """Outline (across the road, up) of the key on top of a leg."""
    pg = Polygon([(-2.4, -1.5), (-2.4, 0), (-3.9, 6.8), (3.9, 6.8), (2.4, 0), (2.4, -1.5)]).buffer(-.7).buffer(.7, quad_segs=3).union(sbox(-2.4, -1.5, 2.4, 1.2))
    return pg.buffer(grow, quad_segs=3) if grow else pg


def shape(pg, y=0.0, z=0.0):
    from shapely.affinity import translate
    return translate(pg, y, z)


def leg_outline(k):
    """One leg of a storey with its key on top, the pocket for the key below and the notch that holds a foot."""
    y0, y1 = sorted((k * LEG0, k * LEG1))
    pg = sbox(y0, 0, y1, LEVEL).union(shape(key_up(), k * LEG, LEVEL)).difference(shape(key_up(FIT), k * LEG, 0))
    e = k * LEG1
    return pg.difference(Polygon([(e, 9), (e - k * 1.0, 10), (e - k * 1.0, 12), (e, 13)]))


def rivets(P, spots, r=2.6):
    for y, z in spots:
        P.setdefault('railB', []).append(move(cyl(r, -8.6, 7.0, 20, 'x'), y=y, z=z))        # only on the side that is up on the print bed


def beam_outline(h=LEVEL):
    """The beam under the road plate with a haunch at each leg."""
    b, t = LEG0 + 2, 8 + (W - 76) * .06
    q = [(b, h - 30), (LEG0 - .6, h - 30), (LEG0 - 5.6, h - 17), (LEG0 - 15, h - t - 2.5), (0, h - t), (-LEG0 + 15, h - t - 2.5), (-LEG0 + 5.6, h - 17), (-LEG0 + .6, h - 30), (-b, h - 30), (-b, h), (b, h)]
    return Polygon(q)


def p_tower(top, brace):
    """One storey: two legs and a beam. top: grips the road plate and ends there; else the next storey clicks on. brace: a cross
    between the legs, where no road runs through."""
    h = LEVEL
    pg = leg_outline(1).union(leg_outline(-1)).union(beam_outline())
    spots = [(k * LEG, h - 8) for k in (1, -1)]
    if top:
        pg = pg.intersection(sbox(-LEG1 - 1, -1, LEG1 + 1, h))
        for k in (1, -1):
            pg = pg.union(Polygon([(k * LEG0, h - 1), (k * LEG0, h + 8), (k * (LEG0 + 1.4), h + 9.5), (k * (LEG1 - 4), h + 9.5), (k * LEG1, h + 4), (k * LEG1, h - 1)]))
    if brace:
        a, z0, z1, w = LEG0 + 2, 3.0, h - 6.0, 2.8
        n = max(1, round(2 * a / 82))             # crosses side by side on a wide road
        for i in range(n):
            u, v = -a + 2 * a * i / n, -a + 2 * a * (i + 1) / n
            for p, q in (((u, z0), (v, z1)), ((u, z1), (v, z0))):
                pg = pg.union(LineString([p, q]).buffer(w, cap_style=2))
            pg = pg.union(Point((u + v) / 2, (z0 + z1) / 2).buffer(6.5))
            spots.append(((u + v) / 2, (z0 + z1) / 2))
        pg = pg.difference(shape(key_up(FIT), LEG, 0)).difference(shape(key_up(FIT), -LEG, 0)).intersection(sbox(-LEG1, 0, LEG1, h + 20))
    P = {'support': [bevel(prism(pg.buffer(0), 'x', -8, 8), .6, 1, 40)]}
    rivets(P, spots)
    return finish(P)


def p_post():
    """A single leg, for a storey through which a climbing road runs: there is no room for a beam."""
    P = {'support': [bevel(prism(shape(leg_outline(1), -LEG), 'x', -8, 8), .6, 1, 40)]}
    rivets(P, [(0, 24), (0, LEVEL - 8)])
    return finish(P)


def p_foot():
    """A wide foot for tall towers. It slides on from outside and clicks into the notch of the leg. y = 0 is the middle of the leg."""
    hw = (LEG1 - LEG0) / 2
    plate = prism(rrect(0, 10.5, 62, 2 * (hw + 4.5), 7), 'z', 0, 4.6)       # starts 6 mm further out than the leg: room for a curve
    collar = prism(sbox(-12.4, -hw + .6, 12.4, hw + 4), 'z', 0, 22)
    rib = prism(Polygon([(-29, 0), (29, 0), (29, 5), (11, 22), (-11, 22), (-29, 5)]), 'y', -1.6, 1.6)
    out = prism(Polygon([(0, 0), (hw + 13.4, 0), (hw + 13.4, 5), (hw + 3, 21), (0, 21)]), 'x', -1.8, 1.8)
    ob = fuse(plate, collar, rib, out)
    ob = cut(ob, prism(sbox(-8.25, -40, 8.25, hw + .25), 'z', -1, 40))
    bump = prism(Polygon([(hw + .5, 9.5), (hw - .55, 10.5), (hw - .55, 11.5), (hw + .5, 12.5)]), 'x', -7, 7)
    return {'support': fuse(ob, bump)}


PARTS = {
    'start': ('Start line', p_start), 'straight': ('Straight', p_straight), 'tight': ('Tight curve', p_tight), 'wide': ('Wide curve segment', p_wide),
    'sl': ('S bend half, left', lambda: p_s(1)), 'sr': ('S bend half, right', lambda: p_s(-1)), 'cross': ('Crossing', p_cross),
    'climb1': ('Hill, lower half', p_climb_a), 'climb2': ('Hill, upper half', p_climb_b),
    'spl1': ('Climbing curve left, low', lambda: p_spiral(1, 0)), 'spl2': ('Climbing curve left, middle', lambda: p_spiral(1, 1)), 'spl3': ('Climbing curve left, high', lambda: p_spiral(1, 2)),
    'spr1': ('Climbing curve right, low', lambda: p_spiral(-1, 0)), 'spr2': ('Climbing curve right, middle', lambda: p_spiral(-1, 1)), 'spr3': ('Climbing curve right, high', lambda: p_spiral(-1, 2)),
    'bank1': ('Banked curve, first', lambda: p_bank(0)), 'bank2': ('Banked curve, middle', lambda: p_bank(1)), 'bank3': ('Banked curve, last', lambda: p_bank(2)),
    'hump': ('Camel humps', p_hump), 'jump1': ('Jump ramp', p_jump_ramp), 'jump2': ('Shark pool', p_jump_pit),
    'loop1': ('Loop lead-in', p_loop_lead), 'loop2': ('Loop foot', p_loop_foot), 'loop3': ('Loop drum', p_loop_drum), 'loopkey': ('Loop key', p_loop_key),
    'steep': ('Steep ramp', p_steep),
    'hul1': ('Climbing hairpin left, low', lambda: p_hair(1, 0)), 'hul2': ('Climbing hairpin left, high', lambda: p_hair(1, 1)),
    'hur1': ('Climbing hairpin right, low', lambda: p_hair(-1, 0)), 'hur2': ('Climbing hairpin right, high', lambda: p_hair(-1, 1)),
    # the high end of a climb that meets another climb: a joint at the foot instead of the ledge for a flat plate
    'climb2x': ('Hill, upper half, for a hilltop', lambda: p_climb_b(False)), 'steepx': ('Steep ramp, for a hilltop', lambda: p_steep(False)),
    'spl3x': ('Climbing curve left, high, for a hilltop', lambda: p_spiral(1, 2, False)), 'spr3x': ('Climbing curve right, high, for a hilltop', lambda: p_spiral(-1, 2, False)),
    'hul2x': ('Climbing hairpin left, high, for a hilltop', lambda: p_hair(1, 1, False)), 'hur2x': ('Climbing hairpin right, high, for a hilltop', lambda: p_hair(-1, 1, False)),
    'tower': ('Tower top', lambda: p_tower(True, False)), 'storey': ('Tower storey', lambda: p_tower(False, False)), 'braced': ('Braced tower storey', lambda: p_tower(False, True)),
    'post': ('Tower post', p_post), 'foot': ('Tower foot', p_foot),
}
# parts that only work up to a number of lanes: a wide road has no room left on the inside of a tight curve
MOST = {'tight': 3, 'cross': 3, 'loop1': 2, 'loop2': 2, 'loop3': 2, 'loopkey': 2, 'hul1': 2, 'hul2': 2, 'hur1': 2, 'hur2': 2, 'hul2x': 2, 'hur2x': 2}
PARTS = {k: v for k, v in PARTS.items() if LANES <= MOST.get(k, 9)}
# how a part lies on the print bed: rotation of (x, y, z) as a list of (axis, degrees)
PRINT = {'loop3': [('x', 90)], 'tower': [('y', 90)], 'storey': [('y', 90)], 'braced': [('y', 90)], 'post': [('y', 90)]}
