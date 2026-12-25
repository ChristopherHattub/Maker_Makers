"""Holiday sculpts, made in Blender (pip install bpy numpy). Run from anywhere:

    python3 tools/holiday/blender/bake.py [name ...]        bakes the sculpts of all or some names into lib/<name>.json

A sculpt is a function in one of the *_sculpts.py files, marked with @sculpt(cells=...). It returns Blender objects (or one); they are
fused, softened and then stored as a grid of distances to the surface, which the generators blend, stretch and mesh like any other shape.

Coordinates are the generators' own: x right, y up, z towards the viewer, in mm. The generators prop up overhangs steeper than 42 degrees.
"""
import base64, json, math, os, struct
import bpy
import bmesh
import numpy as np
from mathutils import Matrix, Vector, noise
from mathutils.bvhtree import BVHTree

TAU = math.pi * 2
LIB = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'lib')
SCULPTS = {}


def sculpt(cells=48, voxel=None, smooth=4, name=None):
    def mark(f):
        SCULPTS[name or f.__name__.replace('_', '-')] = (f, cells, voxel, smooth)
        return f
    return mark


# ---------------------------------------------------------------- objects
def link(me):
    o = bpy.data.objects.new('m', me)
    bpy.context.scene.collection.objects.link(o)
    return o


def obj(verts, faces):
    me = bpy.data.meshes.new('m')
    me.from_pydata([Vector(v) for v in verts], [], faces)
    me.update()
    return link(me)


def applied(o):
    me = bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get()))
    o.modifiers.clear()
    o.data = me
    return o


def modify(o, kind, **kw):
    m = o.modifiers.new('x', kind)
    for k, v in kw.items():
        setattr(m, k, v)
    return applied(o)


def outward(o):
    bm = bmesh.new(); bm.from_mesh(o.data)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    if bm.calc_volume(signed=True) < 0:
        bmesh.ops.reverse_faces(bm, faces=bm.faces)
    bm.to_mesh(o.data); bm.free()
    return o


def tf(o, fn):
    for v in o.data.vertices:
        v.co = Vector(fn(*v.co))
    return o


def move(o, x=0, y=0, z=0): return tf(o, lambda a, b, c: (a + x, b + y, c + z))
def scale(o, x, y=None, z=None): return tf(o, lambda a, b, c: (a * x, b * (x if y is None else y), c * (x if z is None else z)))


def turn(o, deg, axis='Z', about=(0, 0, 0)):
    m = Matrix.Translation(about) @ Matrix.Rotation(math.radians(deg), 4, axis) @ Matrix.Translation([-a for a in about])
    for v in o.data.vertices:
        v.co = m @ v.co
    return o


def copy(o):
    return link(o.data.copy())


def mirrored(o):  # the same thing on the other side (x -> -x)
    c = tf(copy(o), lambda x, y, z: (-x, y, z))
    return outward(c)


def subsurf(o, n=2): return modify(o, 'SUBSURF', levels=n, render_levels=n)
def bevel(o, w, seg=3, angle=35): return modify(outward(o), 'BEVEL', width=w, segments=seg, limit_method='ANGLE', angle_limit=math.radians(angle), use_clamp_overlap=True)


def cut(o, cutter, op='DIFFERENCE'):
    m = o.modifiers.new('b', 'BOOLEAN'); m.operation = op; m.object = cutter; m.solver = 'EXACT'
    applied(o)
    bpy.data.objects.remove(cutter)
    return o


# ---------------------------------------------------------------- solids
def ball(x, y, z, r, sx=1, sy=1, sz=1, seg=32):
    me = bpy.data.meshes.new('m'); bm = bmesh.new()
    bmesh.ops.create_uvsphere(bm, u_segments=seg, v_segments=seg // 2, radius=r)
    bm.to_mesh(me); bm.free()
    return tf(link(me), lambda a, b, c: (x + a * sx, y + c * sy, z - b * sz))


def lathe(prof, seg=48, sx=1, sz=1, at=(0, 0, 0), wave=None, soft=0):
    """prof: (radius, y) going up. wave(angle, y, r) may change the radius. soft: points per span of a smooth curve through prof."""
    if soft:
        prof = spline([(r, y, 0) for r, y in prof], soft); prof = [(max(p[0], 0), p[1]) for p in prof]
    v, f = [], []
    for r, y in prof:
        for i in range(seg):
            a = TAU * i / seg; q = max(wave(a, y, r) if wave else r, 0.02)
            v.append((at[0] + sx * q * math.sin(a), at[1] + y, at[2] + sz * q * math.cos(a)))
    for k in range(len(prof) - 1):
        for i in range(seg):
            j = (i + 1) % seg
            f.append([k * seg + i, k * seg + j, (k + 1) * seg + j, (k + 1) * seg + i])
    f.append(list(range(seg))[::-1]); f.append([(len(prof) - 1) * seg + i for i in range(seg)])
    return outward(obj(v, f))


def spline(pts, n=6, closed=False):
    out, m = [], len(pts)
    P = (lambda i: pts[i % m]) if closed else (lambda i: pts[min(max(i, 0), m - 1)])
    for i in range(m if closed else m - 1):
        a, b, c, d = P(i - 1), P(i), P(i + 1), P(i + 2)
        for s in range(n):
            t = s / n
            out.append(tuple(0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t ** 3) for k in range(len(b))))
    if not closed:
        out.append(tuple(pts[-1]))
    return out


def rod(pts, seg=16, soft=6, flat=1.0, up=(0, 0, 1)):
    """A round limb through (x, y, z, radius) points, with round ends. flat < 1 squashes it along `up`."""
    p = spline(pts, soft) if soft and len(pts) > 2 else [tuple(map(float, q)) for q in pts]
    v, f, n = [], [], len(p); up = Vector(up)
    # round caps: extra rings at both ends
    def ring(c, d, r):
        a = d.cross(up)
        if a.length < 1e-3: a = d.cross(Vector((1, 0.1, 0)))
        a.normalize(); b = a.cross(d).normalized()
        for i in range(seg):
            t = TAU * i / seg; v.append(c + a * (r * math.cos(t)) + b * (r * flat * math.sin(t)))
    rows = 0
    for k in range(n):
        c = Vector(p[k][:3]); d = (Vector(p[min(k + 1, n - 1)][:3]) - Vector(p[max(k - 1, 0)][:3])).normalized(); r = p[k][3]
        if k == 0:
            for q in (0.08, 0.35, 0.65, 0.88): ring(c - d * r * math.sqrt(1 - q * q), d, r * q); rows += 1
        ring(c, d, r); rows += 1
        if k == n - 1:
            for q in (0.88, 0.65, 0.35, 0.08): ring(c + d * r * math.sqrt(1 - q * q), d, r * q); rows += 1
    for k in range(rows - 1):
        for i in range(seg):
            j = (i + 1) % seg; f.append([k * seg + i, k * seg + j, (k + 1) * seg + j, (k + 1) * seg + i])
    f.append(list(range(seg))[::-1]); f.append([(rows - 1) * seg + i for i in range(seg)])
    return outward(obj(v, f))


def prism(poly, z0, z1, bev=0.6, seg=3):  # an outline (x, y) given depth
    n = len(poly)
    v = [(p[0], p[1], z0) for p in poly] + [(p[0], p[1], z1) for p in poly]
    f = [list(range(n))[::-1], [n + i for i in range(n)]] + [[i, (i + 1) % n, n + (i + 1) % n, n + i] for i in range(n)]
    return bevel(obj(v, f), bev, seg) if bev else outward(obj(v, f))


def box(x0, y0, z0, x1, y1, z1, bev=0.6): return prism([(x0, y0), (x1, y0), (x1, y1), (x0, y1)], z0, z1, bev)


def puff(poly, thick, power=0.55, steps=9, back=0.0):
    """A cushion: the outline swells to `thick` in the middle at the front (+z) and `back` behind. Made by shrinking copies of a fine grid."""
    from mathutils.geometry import delaunay_2d_cdt
    P = [Vector((a, b)) for a, b in poly]; n = len(P)
    xs = [p.x for p in P]; ys = [p.y for p in P]; s = max(max(xs) - min(xs), max(ys) - min(ys)) / 44
    def dist(q):
        d = 1e9; ins = False
        for i in range(n):
            a, b = P[i], P[(i + 1) % n]; e = b - a; t = max(0, min(1, (q - a).dot(e) / max(e.length_squared, 1e-9))); d = min(d, (q - a - e * t).length)
            if (a.y > q.y) != (b.y > q.y) and q.x < (b.x - a.x) * (q.y - a.y) / (b.y - a.y) + a.x: ins = not ins
        return d if ins else -d
    inner = []
    y = min(ys)
    while y < max(ys):
        x = min(xs)
        while x < max(xs):
            q = Vector((x, y)); d = dist(q)
            if d > s * 0.55: inner.append((q, d))
            x += s
        y += s
    pts = P + [q for q, _ in inner]
    v2, _, tris, *_ = delaunay_2d_cdt(pts, [(i, (i + 1) % n) for i in range(n)], [list(range(n))], 1, 1e-5)
    D = max(d for _, d in inner)
    h = lambda q: (max(dist(q), 0) / D)
    lift = [(1 - (1 - min(h(q), 1)) ** 2) ** power for q in v2]
    m = len(v2); v = [(q.x, q.y, thick * l) for q, l in zip(v2, lift)] + [(q.x, q.y, -back * l - 0.02) for q, l in zip(v2, lift)]
    f = [list(t) for t in tris] + [[m + i for i in t][::-1] for t in tris] + [[i, m + i, m + (i + 1) % n, (i + 1) % n] for i in range(n)]
    return outward(obj(v, f))


def meta(balls, res=0.9, thr=0.35):  # metaballs melt into each other: (x, y, z, r) or (x, y, z, r, sx, sy, sz)
    mb = bpy.data.metaballs.new('mb'); mb.resolution = res; mb.threshold = thr
    o = bpy.data.objects.new('mb', mb); bpy.context.scene.collection.objects.link(o)
    for b in balls:
        e = mb.elements.new(); e.co = b[:3]; e.radius = b[3] * 1.42
        if len(b) > 4: e.type = 'ELLIPSOID'; e.size_x, e.size_y, e.size_z = b[4:7]
    me = bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get()))
    bpy.data.objects.remove(o)
    return outward(link(me))


def skin(points, edges, res=2):  # a skeleton of (x, y, z, radius) points wrapped in skin
    o = obj([p[:3] for p in points], [])
    o.data.from_pydata([], [], []) if False else None
    me = bpy.data.meshes.new('s'); me.from_pydata([p[:3] for p in points], edges, []); o.data = me
    m = o.modifiers.new('s', 'SKIN'); m.use_smooth_shade = True
    for d, p in zip(o.data.skin_vertices[0].data, points): d.radius = (p[3], p[3])
    o.data.skin_vertices[0].data[0].use_root = True
    o.modifiers.new('u', 'SUBSURF').levels = res
    return outward(applied(o))


def melt(objs, voxel=0.6, smooth=4):  # fuse closed shells into one soft surface
    if not isinstance(objs, (list, tuple)): objs = [objs]
    bm = bmesh.new()
    for o in objs: bm.from_mesh(o.data)
    me = bpy.data.meshes.new('melt'); bm.to_mesh(me); bm.free()
    for o in objs: bpy.data.objects.remove(o)
    o = link(me)
    modify(o, 'REMESH', mode='VOXEL', voxel_size=voxel)
    if smooth: modify(o, 'SMOOTH', factor=0.5, iterations=smooth)
    return o


def ripple(o, amp, size, seed=0):  # gentle hand-made unevenness
    return tf(o, lambda x, y, z: Vector((x, y, z)) + Vector(noise.noise_vector(Vector((x, y, z)) / size + Vector((seed, 0, 0)))) * amp)


# ---------------------------------------------------------------- outlines
def circle(r, n=40, x=0, y=0, ry=None): return [(x + r * math.cos(TAU * i / n), y + (ry or r) * math.sin(TAU * i / n)) for i in range(n)]
def star(n, r0, r1, a0=math.pi / 2): return [((r0 if i % 2 == 0 else r1) * math.cos(a0 + math.pi * i / n), (r0 if i % 2 == 0 else r1) * math.sin(a0 + math.pi * i / n)) for i in range(2 * n)]
def heart(k, n=48): return [(k * math.sin(TAU * i / n) ** 3, k * (13 * math.cos(TAU * i / n) - 5 * math.cos(2 * TAU * i / n) - 2 * math.cos(3 * TAU * i / n) - math.cos(4 * TAU * i / n) + 2.5) / 16) for i in range(n)][::-1]
def leaf(l, w, n=10):
    top = [(l * i / n, w / 2 * math.sin(math.pi * (i / n) ** 0.8)) for i in range(n + 1)]
    return top + [(x, -y) for x, y in top[1:-1][::-1]]
def place(poly, x=0, y=0, deg=0, k=1):
    c, s = math.cos(math.radians(deg)), math.sin(math.radians(deg))
    return [(x + k * (a * c - b * s), y + k * (a * s + b * c)) for a, b in poly]
def smooth(pts, n=5): return [p[:2] for p in spline([(a, b) for a, b in pts], n, True)]


# ---------------------------------------------------------------- storing
def field(o, cells):
    """Distances to the surface on a grid with `cells` cells along the longest side."""
    o = outward(o); me = o.data; me.calc_loop_triangles()
    V = np.empty(len(me.vertices) * 3, np.float32); me.vertices.foreach_get('co', V); V = V.reshape(-1, 3)
    tree = BVHTree.FromPolygons([tuple(v) for v in V], [tuple(t.vertices) for t in me.loop_triangles], all_triangles=True)
    lo, hi = V.min(0), V.max(0); c = float((hi - lo).max()) / cells; lim = 2 * c
    org = lo - 2.2 * c; n = np.ceil((hi - org) / c).astype(int) + 3
    D = np.full((n[2], n[1], n[0]), lim, np.float32); up = Vector((0, 0, 1))
    inside = np.zeros(D.shape, bool)
    for j in range(n[1]):
        for i in range(n[0]):  # sign: count the skins along a ray
            x, y = org[0] + i * c + 1.7e-4, org[1] + j * c + 2.3e-4; z = float(org[2]) - 1; hits = []
            while True:
                h = tree.ray_cast(Vector((x, y, z)), up)
                if h[0] is None: break
                hits.append(h[0].z); z = h[0].z + 1e-4
            if len(hits) % 2: hits = hits[:-1]
            for a, b in zip(hits[::2], hits[1::2]):
                k0, k1 = math.ceil((a - org[2]) / c), math.floor((b - org[2]) / c)
                inside[k0:k1 + 1, j, i] = True
    near = np.zeros(D.shape, bool)  # only nodes close to the surface need a distance
    for p in (V, *(V[[t.vertices[a] for t in me.loop_triangles]] * 0.5 + V[[t.vertices[(a + 1) % 3] for t in me.loop_triangles]] * 0.5 for a in range(3))):
        q = np.round((p - org) / c).astype(int)[:, ::-1]; near[tuple(np.clip(q, 0, np.array(D.shape) - 1).T)] = True
    for ax in range(3):
        for _ in range(3): near |= np.roll(near, 1, ax) | np.roll(near, -1, ax)
    for k, j, i in np.argwhere(near):
        h = tree.find_nearest(Vector((org[0] + i * c, org[1] + j * c, org[2] + k * c)), lim)
        if h[0] is not None: D[k, j, i] = h[3]
    D = np.where(inside, -D, D)
    return D, org, c


def packed(D, c):
    lim = 2 * c; flat = D.ravel(); q = np.clip(np.round(flat / lim * 125 + 125), 0, 250).astype(int); out = bytearray(); i = 0
    far = np.abs(flat) >= lim * 0.999
    while i < len(q):
        if far[i]:
            j = i
            while j < len(q) and far[j] and (flat[j] > 0) == (flat[i] > 0) and j - i < 65535: j += 1
            out += bytes([255 if flat[i] > 0 else 254, (j - i) & 255, (j - i) >> 8]); i = j
        else:
            out.append(q[i]); i += 1
    return base64.b64encode(bytes(out)).decode()


def bake(name):
    f, cells, voxel, soft = SCULPTS[name]
    bpy.ops.wm.read_factory_settings(use_empty=True)
    objs = f(); objs = list(objs) if isinstance(objs, (list, tuple)) else [objs]
    size = max(max(v.co[k] for o in objs for v in o.data.vertices) - min(v.co[k] for o in objs for v in o.data.vertices) for k in range(3))
    o = melt(objs, voxel or size / cells * 0.55, soft)
    D, org, c = field(o, cells)
    d = dict(o=[round(float(x), 3) for x in org], n=[int(x) for x in D.shape[::-1]], c=round(c, 5), v=packed(D, c))
    os.makedirs(LIB, exist_ok=True)
    with open(os.path.join(LIB, name + '.json'), 'w') as fh: json.dump(d, fh, separators=(',', ':'))
    V = np.array([v.co for v in o.data.vertices])
    return '%-18s x %.1f..%.1f  y %.1f..%.1f  z %.1f..%.1f  %d KB' % (name, V[:, 0].min(), V[:, 0].max(), V[:, 1].min(), V[:, 1].max(), V[:, 2].min(), V[:, 2].max(), len(d['v']) // 1024)

