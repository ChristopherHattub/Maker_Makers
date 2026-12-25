"""Shared numbers and shape helpers of the Racetrack Builder (see docs/racetrack-builder.md).

Runs in plain Python with `bpy` (pip install bpy shapely mapbox_earcut scipy numpy pillow). Primitives and booleans come from the
Vehicle Generator's kit. Axes: x = driving direction, y = left, z = up, millimetres.
"""
import math
import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(1, os.path.join(HERE, '../../vehicle-maker/blender'))
from kit import *  # noqa: E402,F401,F403

U = 150.0        # grid cell
LANES = int(os.environ.get('RACETRACK_LANES', '2'))   # the page has a set of track parts for each road width
LANE = 33.6      # width of one lane
W = LANE * LANES + 8.8   # full width of the road, rails included (76 mm with two lanes)
HW = W / 2
EL = HW - 9      # where the edge lines run
MID = [LANE * (i - LANES / 2) for i in range(1, LANES)]          # the lines between the lanes
LANE_Y = [LANE * (i - (LANES - 1) / 2) for i in range(LANES)]    # the middle of each lane
T = 3.6          # thickness of the road plate
RAIL_W, RAIL_H = 4.4, 8.0
LEVEL = 60.0     # height of one bridge level
TABS, TAB_L = {1: (9.0,), 2: (17.0,), 3: (17.0, 36.0), 4: (17.0, 52.0)}[LANES], 8.5   # puzzle tabs at -y, their pockets at +y
TAB_Y = TABS[0]
FIT = 0.22       # air round a puzzle tab
LUG_Y, LUG_OUT = HW, 7.0   # prop sockets stand 7 mm out from the road's edge
LUG_FACE = HW + LUG_OUT
SLOT_FLOOR = 1.6


def rad(a):
    return a * math.pi / 180


# ---------------------------------------------------------------- paths: lists of frames (P, R, N) with R = left, N = up
class Frame:
    __slots__ = ('p', 'r', 'n', 's')

    def __init__(self, p, r, n, s=0.0):
        self.p, self.r, self.n, self.s = np.array(p, float), np.array(r, float), np.array(n, float), s

    def at(self, d, z):
        return tuple(self.p + self.r * d + self.n * z)


def flat(x, y, a, h=0.0, s=0.0):
    """Frame on a level road: a = heading in degrees, h = height."""
    return Frame((x, y, h), (-math.sin(rad(a)), math.cos(rad(a)), 0), (0, 0, 1), s)


def line(length, n=1, h=None):
    return [flat(length * i / n, 0, 0, h(length * i / n) if h else 0, length * i / n) for i in range(n + 1)]


def arc(r, deg, n, side=1, a0=0.0, h=None):
    """Curve of radius r through deg degrees; side 1 = left. Starts at the origin at angle a0 of the turn."""
    out = []
    for i in range(n + 1):
        a = deg * i / n
        s = r * rad(a)
        out.append(flat(r * math.sin(rad(a)), side * r * (1 - math.cos(rad(a))), side * a, h(s) if h else 0, s))
    return out


def sm(t):
    t = min(1.0, max(0.0, t))
    return t * t * t * (t * (6 * t - 15) + 10)


def sm3(t):
    t = min(1.0, max(0.0, t))
    return t * t * (3 - 2 * t)


def shift(dx, dy, n, f=sm3):
    """S bend: dx forward, dy to the left."""
    out, e = [], 1e-4
    for i in range(n + 1):
        t = i / n
        a = math.degrees(math.atan2(dy * (f(min(1, t + e)) - f(max(0, t - e))) / (min(1, t + e) - max(0, t - e)), dx))
        out.append(flat(dx * t, dy * f(t), a, 0, 0))
    for i in range(1, n + 1):
        out[i].s = out[i - 1].s + float(np.linalg.norm(out[i].p - out[i - 1].p))
    return out


# ---------------------------------------------------------------- sweeps
def sweep(frames, prof):
    """Skin of a closed (d, z) profile along frames. prof is a list of points or a function of the frame index."""
    f = prof if callable(prof) else (lambda i: prof)
    rings = [[fr.at(d, z) for d, z in f(i)] for i, fr in enumerate(frames)]
    m = len(rings[0])
    vs = [p for r in rings for p in r]
    fs = []
    for i in range(len(rings) - 1):
        for j in range(m):
            k = (j + 1) % m
            fs.append((i * m + j, i * m + k, (i + 1) * m + k, (i + 1) * m + j))
    for i, flip in ((0, False), (len(rings) - 1, True)):
        q = np.array(f(i), float)
        t = mapbox_earcut.triangulate_float64(q, np.array([m], np.uint32)).reshape(-1, 3)
        fs += [tuple(i * m + int(a) for a in (r[::-1] if flip else r)) for r in t]
    return mk(vs, fs)


def cutpath(frames, s0, s1, step=None):
    """The stretch of a path between two lengths, with exact ends."""
    S = [f.s for f in frames]

    def at(s):
        i = max(0, min(len(S) - 2, next((k for k in range(len(S) - 1) if S[k + 1] >= s - 1e-9), len(S) - 2)))
        t = (s - S[i]) / max(1e-9, S[i + 1] - S[i])
        a, b = frames[i], frames[i + 1]
        if abs(t) < 1e-6:
            return Frame(a.p, a.r, a.n, s)
        if abs(t - 1) < 1e-6:
            return Frame(b.p, b.r, b.n, s)
        r, n = a.r * (1 - t) + b.r * t, a.n * (1 - t) + b.n * t
        return Frame(a.p * (1 - t) + b.p * t, r / np.linalg.norm(r), n / np.linalg.norm(n), s)
    return [at(s0)] + [f for f in frames if s0 + 0.4 < f.s < s1 - 0.4] + [at(s1)]


SLAB = [(-HW, 0.5), (-HW + 0.5, 0), (HW - 0.5, 0), (HW, 0.5), (HW, T), (-HW, T)]


def rail_prof(side, lift=0.0):
    a, b, z0, z1 = HW - RAIL_W, HW, T - 0.4 + lift, T + RAIL_H + lift
    p = [(a, z0), (b, z0), (b, z1 - 1.6), (b - 0.5, z1 - 0.6), (b - 1.5, z1), (a + 1.5, z1), (a + 0.5, z1 - 0.6), (a, z1 - 1.6)]
    return p if side > 0 else [(-d, z) for d, z in p][::-1]


def bar(d0, d1, z0, z1):
    return [(d0, z0), (d1, z0), (d1, z1), (d0, z1)]


# ---------------------------------------------------------------- joints
def tab_shape(grow=0.0):
    pg = Polygon([(-1.2, -4.6), (0, -4.6), (TAB_L, -7.2), (TAB_L, 7.2), (0, 4.6), (-1.2, 4.6)])
    pg = pg.buffer(-0.9).buffer(0.9, quad_segs=3).union(sbox(-1.2, -4.6, 1.4, 4.6))
    return pg.buffer(grow, quad_segs=3) if grow else pg


def place(ob, fr, out=1):
    """Move a part modelled at the origin (x = outward) to the end of a path. out = -1 for the start of the path."""
    a = math.degrees(math.atan2(fr.r[1], fr.r[0])) - 90 + (0 if out > 0 else 180)
    return move(ob, x=fr.p[0], y=fr.p[1], z=fr.p[2], rz=a)


JOINTS = []      # the ends of the part being made: [x, y, direction the tabs point]. The page grows or shrinks the tabs a little (Joint fit).
FOOT = []        # points at the foot of the rails; the page moves all other rail points up or down (Rails)


LINE_IN = 9.4 if LANES == 1 else 0.6    # the edge lines keep clear of the pockets


def tab(fr, out, z=0.0, ys=TABS):
    a = math.degrees(math.atan2(fr.r[1], fr.r[0])) - 90 + (0 if out > 0 else 180)
    JOINTS.append([round(float(fr.p[0]), 3), round(float(fr.p[1]), 3), round((a + 180) % 360 - 180, 3)])
    return move(place(join(*[move(prism(tab_shape(), 'z', 0, T - 0.2), y=-y) for y in ys]), fr, out), z=z)


def foot(ob, idx=None):
    """Remember the lowest points of a rail made by sweep() from the eight points of rail_prof (all points without idx)."""
    FOOT.extend(tuple(ob.matrix_world @ v.co) for v in ob.data.vertices if idx is None or v.index % 8 in idx)
    return ob


def socket(fr, out, z=0.0, roof=False, floor=-1.0, ys=TABS):
    def one():
        sh = tab_shape(FIT).intersection(sbox(-20, -20, 20, 20))
        ob = move(prism(sh, 'z', floor, T + (0.15 if roof else 1.0)), rz=180)     # points into the piece
        if roof:                                                            # a 45 degree gable, so the pocket prints without supports
            h = 7.6
            g = prism(Polygon([(-h, T - 0.6), (h, T - 0.6), (h, T), (0, T + h), (-h, T)]), 'x', -TAB_L - FIT, 1)
            ob = fuse(ob, g)
        return ob
    return move(place(join(*[move(one(), y=y) for y in ys]), fr, out), z=z)


# ---------------------------------------------------------------- prop sockets
def dovetail(grow=0.0, long=0.0):
    """Outline (x along the road, y outward from the socket's mouth inwards = negative)."""
    n, w, dep = 4.2, 6.0, 4.6
    pg = Polygon([(-n, 0.0), (-w, -dep), (w, -dep), (n, 0.0), (n, long + 0.01), (-n, long + 0.01)])
    return pg.buffer(grow, join_style=2) if grow else pg


def lug(top=T + 5.4, base=0.0):
    """The boss at the road's edge that props slide into, modelled at the edge (x along the road, y outward from the edge)."""
    b = prism(Polygon([(-11, -2.0), (11, -2.0), (11, 0), (9.6, LUG_OUT), (-9.6, LUG_OUT), (-11, 0)]), 'z', base, top)
    c = move(prism(dovetail(0.25, 2.0), 'z', SLOT_FLOOR + (base if base > 0 else 0), top + 5), y=LUG_OUT)
    return cut(b, c)


def lug_at(fr, side, z=0.0, top=T + 5.4, base=0.0):
    a = math.degrees(math.atan2(fr.r[1], fr.r[0])) - 90
    ob = lug(top, base)
    ob = move(ob, y=HW)
    if side < 0:
        ob = move(ob, rz=180)
    return move(ob, x=fr.p[0], y=fr.p[1], z=z, rz=a)
