"""Blender helpers for the props (needs: pip install bpy numpy scipy scikit-image fast-simplification).

Shapes come from tools/holiday/blender/kit.py: x right, y up, z towards the viewer, in mm, y = 0 is the print bed.
A prop is a function marked @prop. It calls part(name, colour, objects ...) for every piece the page may show, one closed surface (or several
that overlap) per name, and note(key, value) for numbers the page needs. Options of part():
  clay    voxel size: the objects are melted into one soft surface, cut flat at the bed and thinned to `keep` triangles
  hole    (radius): a round opening in the underside, x = z = 0. The page closes it, flat or with a hollow of any depth
"""
import math, os, sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../holiday/blender'))
import bpy  # first: it brings bmesh and mathutils
import bmesh, base64, random
import numpy as np
from mathutils import Matrix, Vector
from mathutils.bvhtree import BVHTree
from kit import *  # noqa: F401,F403

PROPS, NOW, MADE = {}, None, {}  # MADE: the finished pieces of the prop being baked, by name


def prop(f): PROPS[f.__name__.strip('_')] = f; return f
def note(k, v): NOW['note'][k] = v


def flatlist(l):
    out = []
    for o in l: out += flatlist(o) if isinstance(o, (list, tuple)) else [o]
    return out


def joined(objs):
    bm = bmesh.new()
    for o in objs: bm.from_mesh(o.data)
    me = bpy.data.meshes.new('j'); bm.to_mesh(me); bm.free()
    return link(me)


def bool_(o, cutter, op='DIFFERENCE', solver='MANIFOLD'):
    before = len(o.data.polygons)
    m = o.modifiers.new('b', 'BOOLEAN'); m.operation = op; m.object = cutter; m.solver = solver; c = copy(o) if solver == 'MANIFOLD' else None
    applied(o)
    if solver == 'MANIFOLD' and (opened_edges(o) or not len(o.data.polygons)):
        o.data = c.data; m = o.modifiers.new('b', 'BOOLEAN'); m.operation = op; m.object = cutter; m.solver = 'EXACT'; applied(o)
    return o


def minus(o, *cutters):
    for c in flatlist(cutters): bool_(o, c)
    return o


def grounded(o, y=0.0):  # cut flat at height y
    v = [q.co for q in o.data.vertices]
    if min(p.y for p in v) >= y - 1e-4: return o
    r = max(max(abs(p.x), abs(p.z)) for p in v) + 5; lo = min(p.y for p in v) - 5
    return bool_(o, plainbox(-r, lo, -r, r, y, r))


def plainbox(x0, y0, z0, x1, y1, z1): return outward(obj([(x, y, z) for x in (x0, x1) for y in (y0, y1) for z in (z0, z1)], [(0, 1, 3, 2), (4, 5, 7, 6), (0, 1, 5, 4), (2, 3, 7, 6), (0, 2, 6, 4), (1, 3, 7, 5)]))


def opened_edges(o):
    bm = bmesh.new(); bm.from_mesh(o.data); n = sum(1 for e in bm.edges if len(e.link_faces) != 2); bm.free(); return n


def tri(o):
    bm = bmesh.new(); bm.from_mesh(o.data); bmesh.ops.dissolve_degenerate(bm, edges=bm.edges[:], dist=.0004); bmesh.ops.triangulate(bm, faces=bm.faces[:]); bm.to_mesh(o.data); bm.free(); return o


def thinned(o, keep):
    import fast_simplification
    tri(o); n = len(o.data.polygons)
    if n <= keep: return o
    V = np.array([v.co[:] for v in o.data.vertices], np.float32); F = np.array([p.vertices[:] for p in o.data.polygons], np.int32)
    for k, agg in ((1, 6), (1, 4), (1.15, 5), (1.3, 6), (1.5, 5), (1.8, 4)):
        a, b = fast_simplification.simplify(V, F, target_count=min(int(keep * k), n - 1), agg=agg)
        q = obj(a.tolist(), b.tolist())
        if not opened_edges(q): return outward(q)
        bpy.data.objects.remove(q)
    q = modify(copy(o), 'DECIMATE', ratio=keep * 1.1 / n); tri(q)
    return q if not opened_edges(q) else o


def clay_(objs, voxel, soft, keep, floor=True):
    o = melt([copy(q) for q in objs], voxel, soft)
    if floor is not None and floor is not False: grounded(o, 0.0 if floor is True else floor)
    return thinned(o, keep)


def drilled(o, r, n=48, depth=.8):  # takes a round piece out of the flat underside and leaves its open rim
    c = outward(obj([(r * math.sin(TAU * i / n), y, r * math.cos(TAU * i / n)) for y in (-3, depth) for i in range(n)], [list(range(n))[::-1], [n + i for i in range(n)]] + [[i, (i + 1) % n, n + (i + 1) % n, n + i] for i in range(n)]))
    bool_(o, c, solver='EXACT'); bm = bmesh.new(); bm.from_mesh(o.data)
    bad = [f for f in bm.faces if all(math.hypot(v.co.x, v.co.z) < r + .012 and v.co.y < depth + .01 for v in f.verts)]
    bmesh.ops.delete(bm, geom=bad, context='FACES'); bmesh.ops.delete(bm, geom=[v for v in bm.verts if not v.link_faces], context='VERTS')
    bmesh.ops.triangulate(bm, faces=bm.faces[:]); bm.to_mesh(o.data); bm.free(); return o


def part(name, colour, *objs, clay=0, soft=3, keep=1300, hole=0, floor=True):
    objs = flatlist(objs)
    if clay: o = clay_(objs, clay, soft, keep, floor)
    else: o = joined([tri(outward(q)) for q in objs])
    if not clay and len(o.data.polygons) > keep * 1.25: o = thinned(o, keep)
    if hole: drilled(o, hole)
    try: d = packed(o, hole)
    except ValueError as e: raise ValueError(name + ' ' + str(e))
    NOW['parts'][name] = dict(c=colour, **d); MADE[name] = o
    return o


Q = 100
def packed(o, hole=0):
    """Vertices and triangles as zigzag bytes: { n, t, v, r: vertex numbers going round the open rim }."""
    me = o.data; bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.triangulate(bm, faces=bm.faces[:]); bm.verts.index_update()
    V = np.array([v.co[:] for v in bm.verts]); T = [[v.index for v in f.verts] for f in bm.faces]
    nxt = {l.vert.index: l.link_loop_next.vert.index for e in bm.edges if len(e.link_faces) == 1 for l in e.link_loops}
    bad = sum(1 for e in bm.edges if len(e.link_faces) > 2) + (0 if hole else len(nxt)); bm.free()
    if bad: raise ValueError('not closed: %d edges' % bad)
    # each vertex gets a place of its own on the 1/100 mm grid, or shells would grow together. Which shell a vertex is in matters.
    par = list(range(len(V)))
    def root(a):
        while par[a] != a: par[a] = par[par[a]]; a = par[a]
        return a
    for t in T: par[root(t[0])] = root(t[1]); par[root(t[1])] = root(t[2])
    q = np.round(V * Q).astype(int); seen = {}
    steps = sorted([(i, j, k) for i in range(-3, 4) for j in range(0, 4) for k in range(-3, 4)], key=lambda t: t[0] ** 2 + t[1] ** 2 + t[2] ** 2)
    for i in sorted(range(len(q)), key=lambda i: i not in nxt):
        for s in steps:
            t = (q[i][0] + s[0], q[i][1] + s[1], q[i][2] + s[2])
            if t not in seen and not (s[2] < 0 and q[i][2] == 0): break  # what lies on the bed of a prop that prints on its back stays there
        seen[t] = i; q[i] = t
    near = {}
    for a, t in enumerate(T):
        for v in t: near.setdefault(v, []).append(a)
    done = [False] * len(T); num, order, tris = {}, [], []
    for s in range(len(T)):
        stack = [s]
        while stack:
            a = stack.pop()
            if done[a]: continue
            done[a] = True; t = T[a]; k = max(range(3), key=lambda k: num.get(t[k], 1e9)); t = t[k:] + t[:k]
            for v in t:
                if v not in num: num[v] = len(order); order.append(v)
            tris.append([num[v] for v in t]); stack += [b for v in t for b in near[v] if not done[b]][-8:]
    data = bytearray()
    def put(x):
        x = (x << 1) ^ (x >> 63)
        while x > 127: data.append(x & 127 | 128); x >>= 7
        data.append(x)
    last = [0, 0, 0]
    for v in order:
        for k in range(3): put(int(q[v][k]) - last[k]); last[k] = int(q[v][k])
    high = 0
    for t in tris:
        for v in t: put(high - v); high = max(high, v + 1)
    d = dict(n=len(order), t=len(tris), v=base64.b64encode(bytes(data)).decode())
    if nxt:
        a = s = next(iter(nxt)); ring = []
        while True:
            ring.append(num[a]); a = nxt[a]
            if a == s or len(ring) > len(nxt): break
        if len(ring) != len(nxt): print('    RIM', len(ring), 'of', len(nxt))
        d['r'] = ring[::-1]
    return d


# ---------------------------------------------------------------- more shapes
def up(o): return tf(o, lambda x, y, z: (x, z, -y))   # something drawn on the (x, y) plane with depth z, laid on the bed: depth becomes height
def slab(poly, y0, y1, bev=.6, seg=2): return up(prism(poly, y0, y1, bev, seg))  # a flat shape lying on the bed
def round_(pts, r, n=4):  # corners of a polygon rounded off
    out = []
    for i, p in enumerate(pts):
        p = Vector(p); a = Vector(pts[i - 1]) - p; b = Vector(pts[(i + 1) % len(pts)]) - p; ta = min(r, a.length * .45); tb = min(r, b.length * .45); A, B = p + a.normalized() * ta, p + b.normalized() * tb
        for k in range(n + 1): t = k / n; q = A * (1 - t) ** 2 + p * 2 * t * (1 - t) + B * t * t; out.append((q.x, q.y))
    return out
def rect(w, h, x=0, y=0, r=0, n=4):
    p = [(x - w / 2, y - h / 2), (x + w / 2, y - h / 2), (x + w / 2, y + h / 2), (x - w / 2, y + h / 2)]; return round_(p, r, n) if r else p
def spun(o, n, a0=0):  # n copies round the y axis
    return [turn(copy(o), a0 + 360 * i / n, 'Y') for i in range(n)]
def both(o): return [q for p in flatlist([o]) for q in (p, mirrored(p))]
def ringof(R, r, y=0, seg=64, m=12, sy=1.0, wave=None):  # a ring lying flat
    v, f = [], []
    for i in range(seg):
        a = TAU * i / seg; k = wave(a) if wave else 1
        for j in range(m):
            b = TAU * j / m; q = R + r * k * math.cos(b); v.append((q * math.sin(a), y + r * k * sy * math.sin(b), q * math.cos(a)))
    for i in range(seg):
        for j in range(m): f.append([i * m + j, ((i + 1) % seg) * m + j, ((i + 1) % seg) * m + (j + 1) % m, i * m + (j + 1) % m])
    return outward(obj(v, f))
def band(R, y0, y1, t, seg=72, b=.4): return lathe([(R - 1, y0), (R + t - b, y0), (R + t, y0 + b), (R + t, y1 - b), (R + t - b, y1), (R - 1, y1)], seg)
def coil(R, H, turns, r, y0=0, r1=None, end=.2, n=26, seg=10, p=1.0):  # a rope laid round and up into a point
    m = int(turns * n); r1 = r * .45 if r1 is None else r1
    return rod([(( R * (1 - (i / m) ** p * (1 - end))) * math.sin(TAU * turns * i / m), y0 + H * i / m, (R * (1 - (i / m) ** p * (1 - end))) * math.cos(TAU * turns * i / m), r + (r1 - r) * i / m) for i in range(m + 1)], seg, 0, up=(0, 1, 0))
def capsule(l, r, seg=6):  # a sprinkle lying along x
    v = [(-l / 2 - r, 0, 0)]; 
    for x, q in ((-l / 2 - r * .55, .8), (-l / 2, 1), (l / 2, 1), (l / 2 + r * .55, .8)): v += [(x, r * q * math.sin(TAU * i / seg), r * q * math.cos(TAU * i / seg)) for i in range(seg)]
    v.append((l / 2 + r, 0, 0)); f = [[0, 1 + i, 1 + (i + 1) % seg] for i in range(seg)] + [[1 + k * seg + i, 1 + k * seg + (i + 1) % seg, 1 + (k + 1) * seg + (i + 1) % seg, 1 + (k + 1) * seg + i] for k in range(3) for i in range(seg)]
    f += [[1 + 3 * seg + i, len(v) - 1, 1 + 3 * seg + (i + 1) % seg] for i in range(seg)]
    return outward(obj(v, f))
def ear(x, y0, y1, out, r, r1=None, z=0, flat=1.0, deep=1.2):
    """A handle on the right of a vessel. It leaves and comes back at 45 degrees, so it prints without supports.
    deep: how far its lower end goes into the wall."""
    r1 = r1 or r; h = y1 - y0; out = min(out, h * .46); p = [(x - deep, y0 - deep + 1.2), (x + out, y0 + out), (x + out, y1 - out), (x - 1.2, y1 + 1.2)]
    path = [p[0]]
    for i in (1, 2):  # soft corners
        a, b, c = Vector(p[i - 1]), Vector(p[i]), Vector(p[i + 1]); t = min(out * .75, (b - a).length * .7, (c - b).length * .48 + .3)
        A, B = b + (a - b).normalized() * t, b + (c - b).normalized() * t
        path += [tuple(A * (1 - k / 7) ** 2 + b * 2 * (k / 7) * (1 - k / 7) + B * (k / 7) ** 2) for k in range(8)]
    path.append(p[3]); n = len(path) - 1
    return rod([(a, b, z, r + (r1 - r) * abs(2 * i / n - 1) ** 3) for i, (a, b) in enumerate(path)], 16, 0, flat)
def loft(a, b, y0, y1):  # from the flat outline a up to b, which has as many points
    n = len(a); return outward(obj([(x, y0, -y) for x, y in a] + [(x, y1, -y) for x, y in b], [list(range(n))[::-1], [n + i for i in range(n)]] + [[i, (i + 1) % n, n + (i + 1) % n, n + i] for i in range(n)]))
def cone(r0, r1, y0, y1, seg=48, x=0, z=0): return move(lathe([(r0, y0), (r1, y1)], seg), x, 0, z)
def gem(r, h, n=6, x=0, y=0, z=0, a0=0):  # a cut stone facing +z
    ring = lambda q, zz, t: [(x + q * math.cos(TAU * (i + t) / n + a0), y + q * math.sin(TAU * (i + t) / n + a0), z + zz) for i in range(n)]
    v = ring(r, -1.2, 0) + ring(r, h * .35, 0) + ring(r * .62, h, .5); f = [list(range(n))[::-1], [2 * n + i for i in range(n)]] + [[i, (i + 1) % n, n + (i + 1) % n, n + i] for i in range(n)]
    for i in range(n): f += [[n + i, n + (i + 1) % n, 2 * n + i], [n + (i + 1) % n, 2 * n + (i + 1) % n, 2 * n + i]]
    return outward(obj(v, f))


def lathe_ring(prof, seg=96, wave=None):  # a closed profile turned round the axis, open in the middle
    v = []; f = []; m = len(prof)
    for i in range(seg):
        a = TAU * i / seg
        for r, y in prof: q = wave(a, y, r) if wave else r; v.append((q * math.sin(a), y, q * math.cos(a)))
    for i in range(seg):
        for j in range(m): f.append([i * m + j, ((i + 1) % seg) * m + j, ((i + 1) % seg) * m + (j + 1) % m, i * m + (j + 1) % m])
    return outward(obj(v, f))


class Over:
    """The top (axis 'y') or front (axis 'z') of finished shapes: where things are laid on. Things are made around 0, 0, 0 facing that way."""
    def __init__(self, *objs, axis='y'):
        bm = bmesh.new()
        for o in flatlist(objs): bm.from_mesh(o.data)
        self.t = BVHTree.FromBMesh(bm); bm.free(); self.a = axis
    def at(self, u, w):
        if self.a == 'y': h = self.t.ray_cast(Vector((u, 900, w)), Vector((0, -1, 0)))
        else: h = self.t.ray_cast(Vector((u, w, 900)), Vector((0, 0, -1)))
        return (h[0], h[1]) if h[0] else (None, None)
    def on(self, o, u, w, sink=0.0, lean=1.0, yaw=0):
        p, n = self.at(u, w); ax = Vector((0, 1, 0)) if self.a == 'y' else Vector((0, 0, 1))
        if p is None: bpy.data.objects.remove(o); return []
        n = (ax * (1 - lean) + n * lean).normalized(); m = Matrix.Translation(p - ax * sink) @ ax.rotation_difference(n).to_matrix().to_4x4() @ Matrix.Rotation(math.radians(yaw), 4, ax)
        for v in o.data.vertices: v.co = m @ v.co
        return o
    def line(self, pts, r, up=0.0, soft=5, seg=8):
        q = spline([(a, b) for a, b in pts], soft) if len(pts) > 2 else [tuple((1 - t) * a + t * b for a, b in zip(pts[0], pts[1])) for t in np.linspace(0, 1, 7)]
        ax = Vector((0, 1, 0)) if self.a == 'y' else Vector((0, 0, 1)); out = []
        for a, b in q:
            p, _ = self.at(a, b)
            if p is not None: p = p + ax * up; out.append((*p, r))
        return rod(out, seg, 0)


def spots(n, r, seed=1, gap=0, inside=None, tries=4000):  # n places in a circle, spread out
    rnd = random.Random(seed); out = []; gap = gap or r * 1.5 / math.sqrt(n)
    while len(out) < n and tries:
        tries -= 1; a = rnd.random() * TAU; q = r * math.sqrt(rnd.random()); p = (q * math.cos(a), q * math.sin(a))
        if (not inside or inside(*p)) and all(math.hypot(p[0] - s[0], p[1] - s[1]) > gap for s in out): out.append(p)
        if tries % 400 == 0: gap *= .9
    return out
def inpoly(poly):
    def f(x, y):
        c = False
        for i in range(len(poly)):
            (ax, ay), (bx, by) = poly[i - 1], poly[i]
            if (ay > y) != (by > y) and x < (bx - ax) * (y - ay) / (by - ay) + ax: c = not c
        return c
    return f
def shrunk(poly, k): return [(x * k, y * k) for x, y in poly]
def sprinkles(top, places, seed=3, l=2.0, r=.55):
    rnd = random.Random(seed); return [q for q in (top.on(capsule(l, r), x, z, -r * .15, 1, rnd.random() * 180) for x, z in places) if q]


def bake(name):
    global NOW
    bpy.ops.wm.read_factory_settings(use_empty=True); random.seed(5)
    NOW = dict(note={}, parts={}); MADE.clear(); PROPS[name](); d = NOW
    if not d['note']: del d['note']
    return d
