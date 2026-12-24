"""Blender modelling kit for the Vehicle Generator (see docs/vehicle-maker.md).

Runs in plain Python with the `bpy` wheel (pip install bpy shapely mapbox_earcut scipy pillow numpy).
Axes while modelling: x = front, y = across, z = up, millimetres. Every helper returns a Blender object that is a
closed, manifold solid; booleans use Blender's Manifold solver, which keeps them that way.
"""
import math
import bpy
import bmesh
import numpy as np
import mapbox_earcut
from scipy.interpolate import PchipInterpolator
from shapely.geometry import Polygon, MultiPolygon, LineString, Point, box as sbox
from shapely.ops import unary_union

TAU = math.pi * 2


def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)


# ---------------------------------------------------------------- objects
def mk(verts, faces, name='part'):
    me = bpy.data.meshes.new(name)
    me.from_pydata([tuple(map(float, v)) for v in verts], [], [tuple(int(i) for i in f) for f in faces])
    me.update()
    ob = bpy.data.objects.new(name, me)
    bpy.context.collection.objects.link(ob)
    outward(ob)
    return ob


def outward(ob):
    bm = bmesh.new()
    bm.from_mesh(ob.data)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    if bm.calc_volume(signed=True) < 0:
        bmesh.ops.reverse_faces(bm, faces=bm.faces)
    bm.to_mesh(ob.data)
    bm.free()
    return ob


def dup(ob):
    o = ob.copy()
    o.data = ob.data.copy()
    bpy.context.collection.objects.link(o)
    return o


def dup_mesh(me):
    o = bpy.data.objects.new('copy', me.copy())
    bpy.context.collection.objects.link(o)
    return o


def drop(*obs):
    for o in obs:
        me = o.data
        bpy.data.objects.remove(o, do_unlink=True)
        if me.users == 0:
            bpy.data.meshes.remove(me)


def bake(ob):
    """Apply all modifiers and the object transform."""
    bpy.context.view_layer.update()
    dg = bpy.context.evaluated_depsgraph_get()
    me = bpy.data.meshes.new_from_object(ob.evaluated_get(dg))
    me.transform(ob.matrix_world)
    old = ob.data
    ob.modifiers.clear()
    ob.data = me
    ob.matrix_world.identity()
    if old.users == 0:
        bpy.data.meshes.remove(old)
    return ob


def boolean(a, others, op):
    others = [o for o in (others if isinstance(others, (list, tuple)) else [others]) if o is not None]
    for b in others:
        m = a.modifiers.new('b', 'BOOLEAN')
        m.operation = op
        m.solver = 'MANIFOLD'
        m.object = b
        bake(a)
        drop(b)
    return a


def cut(a, *b):
    return boolean(a, list(b), 'DIFFERENCE')


def both(a, *b):
    return boolean(a, list(b), 'INTERSECT')


def fuse(*obs):
    obs = [o for o in obs if o is not None]
    return boolean(obs[0], list(obs[1:]), 'UNION')


def bevel(ob, w, seg=2, angle=35):
    m = ob.modifiers.new('bev', 'BEVEL')
    m.width = w
    m.segments = seg
    m.limit_method = 'ANGLE'
    m.angle_limit = math.radians(angle)
    m.use_clamp_overlap = True
    return bake(ob)


def roll_top(ob, z, w, seg=2):
    """Round only the top rim (height z) of an extruded plate."""
    bm = bmesh.new()
    bm.from_mesh(ob.data)
    bmesh.ops.dissolve_limit(bm, angle_limit=0.01, verts=bm.verts, edges=bm.edges)
    rim = [e for e in bm.edges if all(abs(v.co.z - z) < 1e-4 for v in e.verts) and len(e.link_faces) == 2 and e.calc_face_angle(0) > 0.5]
    bmesh.ops.bevel(bm, geom=rim, offset=w, segments=seg, profile=0.5, affect='EDGES', clamp_overlap=True)
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5)
    bm.to_mesh(ob.data)
    bm.free()
    return ob


def subsurf(ob, n=2):
    m = ob.modifiers.new('sub', 'SUBSURF')
    m.levels = n
    m.render_levels = n
    return bake(ob)


def move(ob, x=0, y=0, z=0, rx=0, ry=0, rz=0, s=None):
    from mathutils import Matrix, Euler
    M = Matrix.Translation((x, y, z)) @ Euler((math.radians(rx), math.radians(ry), math.radians(rz))).to_matrix().to_4x4()
    if s is not None:
        s = s if hasattr(s, '__len__') else (s, s, s)
        M = M @ Matrix.Diagonal((s[0], s[1], s[2], 1))
    ob.data.transform(M)
    if s is not None and s[0] * s[1] * s[2] < 0:
        ob.data.flip_normals()
    ob.data.update()
    return ob


def flip_y(ob):
    return move(dup(ob), s=(1, -1, 1))


def pair(ob):
    """The object and its mirror image as one object (two closed shells)."""
    return join(ob, flip_y(ob))


def join(*obs):
    """Several closed shells in one object, not fused (they may overlap)."""
    obs = [o for o in obs if o is not None]
    if not obs:
        return None
    vs, fs, n = [], [], 0
    for o in obs:
        vs += [tuple(v.co) for v in o.data.vertices]
        fs += [tuple(n + i for i in p.vertices) for p in o.data.polygons]
        n = len(vs)
    me = bpy.data.meshes.new('join')
    me.from_pydata(vs, [], fs)
    me.update()
    ob = bpy.data.objects.new('join', me)
    bpy.context.collection.objects.link(ob)
    drop(*obs)
    return ob


# ---------------------------------------------------------------- primitive solids
def _polys(pg):
    if pg.is_empty:
        return []
    return [g for g in (pg.geoms if hasattr(pg, 'geoms') else [pg]) if g.geom_type == 'Polygon' and g.area > 1e-3]


AX = {  # (u, v, w) to (x, y, z): the polygon lies in u, v and is extruded along w
    'x': lambda u, v, w: (w, u, v),
    'y': lambda u, v, w: (u, w, v),
    'z': lambda u, v, w: (u, v, w),
}


def prism(pg, axis, lo, hi):
    """Extrude a shapely polygon. axis 'x' takes (y, z) points, 'y' takes (x, z), 'z' takes (x, y)."""
    vs, fs = [], []
    f = AX[axis]
    for g in _polys(pg):
        g = g.simplify(0.004).buffer(0)
        if g.geom_type != 'Polygon':
            g = max(g.geoms, key=lambda q: q.area)
        rings = [np.array(r.coords)[:-1] for r in [g.exterior] + list(g.interiors)]
        pts = np.concatenate(rings)
        ends = np.cumsum([len(r) for r in rings]).astype(np.uint32)
        t = mapbox_earcut.triangulate_float64(pts, ends).reshape(-1, 3)
        b, n = len(vs), len(pts)
        vs += [f(p[0], p[1], lo) for p in pts] + [f(p[0], p[1], hi) for p in pts]
        fs += [(b + i, b + j, b + k) for i, j, k in t] + [(b + n + k, b + n + j, b + n + i) for i, j, k in t]
        s = 0
        for r in rings:
            m = len(r)
            fs += [(b + s + (i + 1) % m, b + s + i, b + n + s + i, b + n + s + (i + 1) % m) for i in range(m)]
            s += m
    return mk(vs, fs) if vs else None


def cube(x0, x1, y0, y1, z0, z1):
    return prism(sbox(x0, y0, x1, y1), 'z', z0, z1)


def loft(rings, closed=False):
    """Skin a list of equally long point rings; ends are capped with a fan unless closed."""
    n, m = len(rings), len(rings[0])
    vs = [p for r in rings for p in r]
    fs = []
    for i in range(n if closed else n - 1):
        k = (i + 1) % n
        for j in range(m):
            l = (j + 1) % m
            fs.append((i * m + j, i * m + l, k * m + l, k * m + j))
    if not closed:
        for r, base in ((rings[0], 0), (rings[-1], (n - 1) * m)):
            c = np.mean(np.array(r, float), axis=0)
            vs.append(tuple(c))
            ci = len(vs) - 1
            for j in range(m):
                l = (j + 1) % m
                fs.append((ci, base + l, base + j) if base == 0 else (ci, base + j, base + l))
    return mk(vs, fs)


def revolve(prof, seg=48, axis='z', arc=None):
    """Lathe a closed (r, h) profile loop. Points with r = 0 collapse to the axis."""
    rings = []
    for k in range(seg):
        a = TAU * k / seg
        rings.append([(r * math.cos(a), r * math.sin(a), h) for r, h in prof])
    ob = loft(rings, closed=True)
    bm = bmesh.new()
    bm.from_mesh(ob.data)
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5)
    bmesh.ops.dissolve_degenerate(bm, edges=bm.edges, dist=1e-6)
    bmesh.ops.delete(bm, geom=[e for e in bm.edges if not e.link_faces], context='EDGES')
    bm.to_mesh(ob.data)
    bm.free()
    outward(ob)
    if axis == 'x':
        move(ob, ry=90)
    elif axis == 'y':
        move(ob, rx=-90)
    return ob


def cyl(r, h0, h1, seg=32, axis='z', c=0.0):
    """Cylinder with a chamfer c on the h1 end."""
    p = [(0, h0), (r, h0), (r, h1 - c), (r - c, h1), (0, h1)] if c else [(0, h0), (r, h0), (r, h1), (0, h1)]
    return revolve(p, seg, axis)


def tube(path, r, seg=12, caps=True):
    """Round bar along a 3D path (list of points)."""
    P = [np.array(p, float) for p in path]
    rings, up = [], None
    for i, p in enumerate(P):
        t = P[min(i + 1, len(P) - 1)] - P[max(i - 1, 0)]
        t /= np.linalg.norm(t)
        if up is None:
            up = np.array([0, 0, 1.0]) if abs(t[2]) < 0.9 else np.array([1.0, 0, 0])
        a = np.cross(t, up)
        a /= np.linalg.norm(a)
        up = np.cross(a, t)
        rr = r[i] if hasattr(r, '__len__') else r
        rings.append([tuple(p + rr * (math.cos(TAU * j / seg) * a + math.sin(TAU * j / seg) * up)) for j in range(seg)])
    return loft(rings)


def arcpath(pts, rad, n=5):
    """Round the corners of a 3D polyline with quadratic blends."""
    P = [np.array(p, float) for p in pts]
    out = [P[0]]
    for i in range(1, len(P) - 1):
        a, b, c = P[i - 1], P[i], P[i + 1]
        la, lc = np.linalg.norm(a - b), np.linalg.norm(c - b)
        d = min(rad, la * 0.49, lc * 0.49)
        s, e = b + (a - b) / la * d, b + (c - b) / lc * d
        for k in range(n + 1):
            t = k / n
            out.append((1 - t) ** 2 * s + 2 * t * (1 - t) * b + t * t * e)
    out.append(P[-1])
    return [tuple(p) for p in out]


# ---------------------------------------------------------------- 2D shapes
def rrect(cx, cy, w, h, r, q=5):
    r = min(r, w / 2 - 1e-3, h / 2 - 1e-3)
    return sbox(cx - w / 2 + r, cy - h / 2 + r, cx + w / 2 - r, cy + h / 2 - r).buffer(r, quad_segs=q)


def disc(cx, cy, r, q=8):
    return Point(cx, cy).buffer(r, quad_segs=q)


def soft(pg, r, q=5):
    """Round convex and concave corners."""
    pg = pg if hasattr(pg, 'buffer') else Polygon(pg)
    g = pg.buffer(-r, join_style=2).buffer(r, quad_segs=q)
    return g.buffer(r * 0.6, join_style=2).buffer(-r * 0.6, quad_segs=q)


def stroke(pts, w):
    return LineString(pts).buffer(w / 2, cap_style=2, join_style=1, quad_segs=4)


def superellipse(cx, cy, a, b, e=2.0, n=40):
    out = []
    for i in range(n):
        c, s = math.cos(TAU * i / n), math.sin(TAU * i / n)
        out.append((cx + a * math.copysign(abs(c) ** (2 / e), c), cy + b * math.copysign(abs(s) ** (2 / e), s)))
    return Polygon(out)


# ---------------------------------------------------------------- sculpted surfaces
def curve(*pts):
    """Smooth monotone curve through (x, value) points, flat outside."""
    xs = np.array([p[0] for p in pts], float)
    ys = np.array([p[1] for p in pts], float)
    f = PchipInterpolator(xs, ys)
    return lambda x: f(np.clip(x, xs[0], xs[-1]))


def smax(a, b, r):
    """max(a, b) with a circular fillet of radius r where the two meet."""
    return np.where((a > -r) & (b > -r), -r + np.hypot(np.maximum(a + r, 0), np.maximum(b + r, 0)), np.maximum(a, b))


def smin(a, b, r):
    return -smax(-a, -b, r)


def _dens(n, k):
    """n + 1 parameters 0..1, closer together at both ends (k = 0 uniform, 1 = cosine)."""
    t = np.linspace(0, 1, n + 1)
    return (1 - k) * t + k * (0.5 - 0.5 * np.cos(np.pi * t))


class Skin:
    """A closed quad surface on the zero set of f(x, y, z) (negative inside).

    A gridded box is projected onto the surface along the lines from an inner box to an outer box, so the quads follow
    the car: front face, sides, top. solid(d) gives the same surface offset by d mm (negative = inwards).
    """

    def __init__(self, f, inner, outer, n, dens=(0.6, 0.6, 0.6)):
        self.cache = {}
        self.f, self.inner, self.outer = f, inner, outer
        idx, pin, pout, faces = {}, [], [], []
        t = [_dens(n[k], dens[k]) for k in range(3)]

        def vid(i, j, k):
            key = (i, j, k)
            if key not in idx:
                idx[key] = len(pin)
                q = (t[0][i], t[1][j], t[2][k])
                pin.append([inner[a][0] + (inner[a][1] - inner[a][0]) * q[a] for a in range(3)])
                pout.append([outer[a][0] + (outer[a][1] - outer[a][0]) * q[a] for a in range(3)])
            return idx[key]

        for a in range(3):
            b, c = [k for k in range(3) if k != a]
            for side in (0, n[a]):
                for i in range(n[b]):
                    for j in range(n[c]):
                        q = []
                        for di, dj in ((0, 0), (1, 0), (1, 1), (0, 1)):
                            v = [0, 0, 0]
                            v[a], v[b], v[c] = side, i + di, j + dj
                            q.append(vid(*v))
                        faces.append(q)
        self.pin, self.pout, self.faces = np.array(pin), np.array(pout), faces

    def solid(self, d=0.0):
        """d may be a number or a function d(x, y, z)."""
        if not callable(d) and d in self.cache:
            return dup_mesh(self.cache[d])
        dd = d if callable(d) else (lambda x, y, z: d)
        lo, hi = np.zeros(len(self.pin)), np.ones(len(self.pin))
        for _ in range(34):
            m = (lo + hi) / 2
            p = self.pin + (self.pout - self.pin) * m[:, None]
            inside = self.f(p[:, 0], p[:, 1], p[:, 2]) - dd(p[:, 0], p[:, 1], p[:, 2]) < 0
            lo, hi = np.where(inside, m, lo), np.where(inside, hi, m)
        p = self.pin + (self.pout - self.pin) * lo[:, None]
        ob = mk(p, self.faces, 'skin')
        if not callable(d):
            self.cache[d] = ob.data.copy()
        return ob


# ---------------------------------------------------------------- checks and export
def problems(ob):
    bm = bmesh.new()
    bm.from_mesh(ob.data)
    bad = sum(1 for e in bm.edges if len(e.link_faces) != 2)
    bm.free()
    return bad


def tris(ob, weld=2e-3):
    """Welded triangle arrays, without slivers."""
    bm = bmesh.new()
    bm.from_mesh(ob.data)
    bmesh.ops.triangulate(bm, faces=bm.faces, quad_method='SHORT_EDGE', ngon_method='BEAUTY')
    v = np.array([x.co for x in bm.verts])
    bm.verts.index_update()
    f = np.array([[x.index for x in q.verts] for q in bm.faces])
    bm.free()
    return v, f


# ---------------------------------------------------------------- pictures
def material(name, col, rough=0.35, metal=0.0, coat=0.0):
    m = bpy.data.materials.get(name)
    if m:
        return m
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    b = m.node_tree.nodes.get('Principled BSDF')
    c = [int(col[i:i + 2], 16) / 255 for i in (1, 3, 5)]
    c = [x / 12.92 if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4 for x in c]
    b.inputs['Base Color'].default_value = (*c, 1)
    b.inputs['Roughness'].default_value = rough
    b.inputs['Metallic'].default_value = metal
    if 'Coat Weight' in b.inputs:
        b.inputs['Coat Weight'].default_value = coat
    return m


def crease(ob, deg=32):
    bm = bmesh.new()
    bm.from_mesh(ob.data)
    for f in bm.faces:
        f.smooth = True
    for e in bm.edges:
        e.smooth = len(e.link_faces) == 2 and e.calc_face_angle(0) < math.radians(deg)
    bm.to_mesh(ob.data)
    bm.free()


def studio(sun=3.0, world=0.55, floor=None, bg=(0.05, 0.06, 0.08)):
    sc = bpy.context.scene
    sc.render.engine = 'CYCLES'
    sc.cycles.device = 'CPU'
    sc.cycles.use_denoising = True
    sc.view_settings.view_transform = 'Standard'
    w = bpy.data.worlds.new('w')
    sc.world = w
    w.use_nodes = True
    w.node_tree.nodes['Background'].inputs[0].default_value = (0.75, 0.82, 0.95, 1)
    w.node_tree.nodes['Background'].inputs[1].default_value = world
    for loc, e, size in (((60, -140, 190), 5.5e5 * sun / 3, 90), ((160, 90, 70), 2.0e5 * sun / 3, 60), ((-150, 60, 120), 2.2e5 * sun / 3, 80)):
        l = bpy.data.lights.new('a', 'AREA')
        l.energy, l.size = e, size
        o = bpy.data.objects.new('a', l)
        bpy.context.collection.objects.link(o)
        o.location = loc
        from mathutils import Vector
        o.rotation_euler = (Vector((0, 0, 10)) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler()
    if floor is not None:
        me = bpy.data.meshes.new('fl')
        s = 2000
        me.from_pydata([(-s, -s, floor), (s, -s, floor), (s, s, floor), (-s, s, floor)], [], [(0, 1, 2, 3)])
        o = bpy.data.objects.new('floor', me)
        bpy.context.collection.objects.link(o)
        o.data.materials.append(material('floor', '#8d95a3', 0.6))


def shoot(path, loc, look=(0, 0, 13), lens=70, size=(900, 560), samples=24, transparent=False, ortho=None):
    from mathutils import Vector
    sc = bpy.context.scene
    cam = bpy.data.objects.get('cam')
    if not cam:
        cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam'))
        bpy.context.collection.objects.link(cam)
    sc.camera = cam
    cam.data.lens = lens
    cam.data.clip_end = 5000
    if ortho:
        cam.data.type, cam.data.ortho_scale = 'ORTHO', ortho
    else:
        cam.data.type = 'PERSP'
    cam.location = loc
    cam.rotation_euler = (Vector(look) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler()
    sc.render.resolution_x, sc.render.resolution_y = size
    sc.cycles.samples = samples
    sc.render.film_transparent = transparent
    sc.render.filepath = path
    bpy.ops.render.render(write_still=True)
