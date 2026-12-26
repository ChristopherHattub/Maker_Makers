"""Blender helpers for the Monster Mixer models (needs: pip install bpy numpy). The shapes come from tools/holiday/blender/kit.py:
x right, y up, z towards the viewer, in mm. A model is a function marked with @model('arm.claw'); it returns pieces made with P().

    P(colour key, objects, v=voxel size, s=smoothing, t=triangles, d=1 for a small detail, fx=function that sculpts the fused piece)

Every piece is fused into one soft skin (v=0 leaves the objects as they are), sculpted, thinned to about t triangles and stored with the
shading of the full-size sculpt: its smooth normals and how much light reaches each point (ambient occlusion).
"""
import base64, math, os, sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../holiday/blender'))
import bpy  # first: it brings bmesh and mathutils
import bmesh
import numpy as np
from mathutils import Matrix, Vector, noise
from mathutils.bvhtree import BVHTree
from mathutils.kdtree import KDTree
from kit import *  # noqa: F401,F403  ball, lathe, rod, prism, box, puff, tf, move, scale, turn, bevel, melt, spline, outlines ...
import kit

TAU = math.pi * 2
MODELS = {}
sin, cos, pi, hypot = math.sin, math.cos, math.pi, math.hypot


def model(name):
    def mark(f): MODELS[name] = f; return f
    return mark


def P(c, objs, v=0.5, s=3, t=2000, d=0, fx=None, ao=1): return dict(c=c, o=flat_list(objs), v=v, s=s, t=t, d=d, fx=fx, ao=ao)
def flat_list(l): return [l] if not isinstance(l, (list, tuple)) else [q for p in l for q in flat_list(p)]
def melt(o, v=.5, s=4): return kit.melt(flat_list(o), v, s)
def clamp(x, a, b): return max(a, min(b, x))
def lerp(a, b, t): return a + (b - a) * t
def step(a, b, x): t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def both(o): return [o, mirrored(o)] if not isinstance(o, list) else [q for p in o for q in both(p)]
def ring_of(n, f, a0=0): return [f(a0 + TAU * i / n, i) for i in range(n)]
def ell(x, y, z, a, b, c, seg=32): return ball(x, y, z, 1, a, b, c, seg)
def rbox(x, y, z, a, b, c, r=1.0, seg=4): return bevel(tf(cube(), lambda i, j, k: (x + i * a, y + j * b, z + k * c)), r, seg)
def cube():
    v = [(i, j, k) for i in (-1, 1) for j in (-1, 1) for k in (-1, 1)]
    return outward(obj(v, [[0, 1, 3, 2], [4, 6, 7, 5], [0, 4, 5, 1], [2, 3, 7, 6], [0, 2, 6, 4], [1, 5, 7, 3]]))
def torus(R, r, x=0, y=0, z=0, axis='z', n=48, m=14, sx=1, sy=1):
    v = []
    for i in range(n):
        a = TAU * i / n
        for j in range(m):
            b = TAU * j / m; q = R + r * cos(b); p = (q * cos(a) * sx, q * sin(a) * sy, r * sin(b)); p = p if axis == 'z' else (p[2], p[1], p[0]) if axis == 'x' else (p[0], p[2], p[1]); v.append((p[0] + x, p[1] + y, p[2] + z))
    return outward(obj(v, [[i * m + j, (i + 1) % n * m + j, (i + 1) % n * m + (j + 1) % m, i * m + (j + 1) % m] for i in range(n) for j in range(m)]))
def smin(a, b, k): h = max(k - abs(a - b), 0) / k; return min(a, b) - h * h * k / 4
def spin(prof, x=0, y=0, z=0, soft=0, seg=48, axis='y', wave=None):  # a lathe with its axis along x, y or z
    o = lathe(prof, seg, soft=soft, wave=wave)
    return tf(o, (lambda a, b, c: (x + a, y + b, z + c)) if axis == 'y' else (lambda a, b, c: (x + b, y - a, z + c)) if axis == 'x' else (lambda a, b, c: (x + a, y - c, z + b)))
def aim(o, p, d, up=(0, 1, 0)):  # an object made along +y, put at p pointing along d
    q = Vector((0, 1, 0)).rotation_difference(Vector(d).normalized()).to_matrix().to_4x4(); m = Matrix.Translation(Vector(p)) @ q
    for v in o.data.vertices: v.co = m @ v.co
    return o
def spike(l, r, bend=0.0, seg=14, tip=0.25, sink=1.0):  # a curved horn or claw along +y
    n = 7; return rod([(bend * (i / n) ** 2 * l, -sink + (l + sink) * i / n, 0, lerp(r, tip, (i / n) ** 0.85)) for i in range(n + 1)], seg, 2)


# ---------------------------------------------------------------- sculpting a fused skin
def push(o, f):
    """Moves every point along its normal by f(point, normal) mm."""
    n = [v.normal.copy() for v in o.data.vertices]
    for v, q in zip(o.data.vertices, n): v.co += q * f(v.co, q)
    o.data.update(); return o
def grooves(o, lines, w=0.5, deep=0.6, lip=0.0, fade=0.0):
    """Presses soft creases into the skin along lines of points; lip raises their edges a little; fade: share of a line that runs out at each end."""
    pts, k = [], []
    for l in lines:
        q = dense(l, w * 0.6); pts += q; k += [min(1, min(i, len(q) - 1 - i) / (len(q) * fade)) if fade else 1 for i in range(len(q))]
    kd = KDTree(len(pts))
    for i, p in enumerate(pts): kd.insert(p, i)
    kd.balance()
    def f(p, n):
        _, i, d = kd.find(p); d /= w
        return 0 if d > 4 else k[i] * (-deep * math.exp(-d * d) + lip * math.exp(-(d - 1.9) ** 2 * 1.6))
    return push(o, f)
def dense(l, st):
    out = []
    for a, b in zip(l, l[1:]):
        a, b = Vector(a[:3]), Vector(b[:3]); n = max(1, int((b - a).length / st)); out += [a.lerp(b, i / n) for i in range(n)]
    return out + [Vector(l[-1][:3])]
def lumpy(o, amp, size, seed=0): return push(o, lambda p, n: amp * noise.noise(p / size + Vector((seed * 7.1, 0, 0))))
def pores(o, amp=0.12, size=2.4): return push(o, lambda p, n: amp * noise.noise(p / size))


def star_shaped(f, c, r=60, seg=96):
    """The skin f(x, y, z) = 0 round a middle point c, found by looking outwards in every direction (f < 0 inside)."""
    def at(x, y, z):
        lo, hi = 0.0, r
        for _ in range(26):
            m = (lo + hi) / 2
            if f(c[0] + x * m, c[1] + y * m, c[2] + z * m) < 0: lo = m
            else: hi = m
        return c[0] + x * lo, c[1] + y * lo, c[2] + z * lo
    return outward(tf(ball(0, 0, 0, 1, seg=seg), at))


class Skin:
    """The surface of finished shapes: where things are put on. Rays look from outside in."""
    def __init__(self, objs):
        bm = bmesh.new()
        for o in flat_list(objs): bm.from_mesh(o.data)
        self.t = BVHTree.FromBMesh(bm); bm.free()
    def hit(self, c, d):  # the outermost skin seen from the point c along d
        d = Vector(d).normalized(); h = self.t.ray_cast(Vector(c) + d * 200, -d)
        return (h[0], h[1]) if h[0] else (Vector(c), d)
    def front(self, x, y): return self.hit((x, y, 0), (0, 0, 1))
    def down(self, x, z): return self.hit((x, 0, z), (0, 1, 0))
    def near(self, p): h = self.t.find_nearest(Vector(p)); return h[0], h[1]
    def stick(self, o, x, y, sink=0.0, lean=1.0, roll=0):  # an object made round 0, 0, 0 facing +z, laid on the front
        p, n = self.front(x, y); return lay(o, p, Vector((n.x * lean, n.y * lean, max(n.z, .2))), sink, roll)
    def line(self, pts, r, up=0.0, soft=5, seg=10, at=None):  # a line lying on the front, half sunk in
        p = spline([(a, b) for a, b in pts], soft) if len(pts) > 2 else [tuple((1 - t) * a + t * b for a, b in zip(pts[0], pts[1])) for t in np.linspace(0, 1, 7)]
        r = r if callable(r) else (lambda t, r=r: r); n = len(p) - 1; q = [self.front(a, b) for a, b in p]
        return rod([tuple(a + m * up) + (r(i / n),) for i, (a, m) in enumerate(q)], seg, 0)


def lay(o, p, n, sink=0.0, roll=0):
    n = Vector(n).normalized(); m = Matrix.Translation(Vector(p) - n * sink) @ Vector((0, 0, 1)).rotation_difference(n).to_matrix().to_4x4() @ Matrix.Rotation(math.radians(roll), 4, 'Z')
    for v in o.data.vertices: v.co = m @ v.co
    return o


def decal(S, poly, thick=0.55, edge=0.7, lift=0.0, cx=0, cy=0, side=1, sink=1.0, cell=0.7, flat=False):
    """A badge with the outline `poly` (x, y) laid on the front (side=1) or back (-1) of a skin: it follows every curve and has a round rim."""
    from mathutils.geometry import delaunay_2d_cdt
    P0 = [Vector((a + cx, b + cy)) for a, b in poly]; n = len(P0); xs = [p.x for p in P0]; ys = [p.y for p in P0]
    def dist(q):
        d = 1e9; ins = False
        for i in range(n):
            a, b = P0[i], P0[(i + 1) % n]; e = b - a; t = max(0, min(1, (q - a).dot(e) / max(e.length_squared, 1e-9))); d = min(d, (q - a - e * t).length)
            if (a.y > q.y) != (b.y > q.y) and q.x < (b.x - a.x) * (q.y - a.y) / (b.y - a.y) + a.x: ins = not ins
        return d if ins else -d
    inner = []; c = Vector((sum(xs) / n, sum(ys) / n))
    y = min(ys)
    while y < max(ys):
        x = min(xs)
        while x < max(xs):
            q = Vector((x, y)); d = dist(q)
            if d > cell * 0.45: inner.append(q)
            x += cell
        y += cell
    v2, _, tris, *_ = delaunay_2d_cdt(P0 + inner, [(i, (i + 1) % n) for i in range(n)], [list(range(n))], 1, 1e-5)
    m = len(v2); top, bot = [], []
    for q in v2:
        p, nn = S.hit((q.x, q.y, 0), (0, 0, side)); d = max(dist(q), 0); h = thick * math.sqrt(max(0, 1 - max(0, 1 - d / edge) ** 2)) + lift
        top.append(p + nn * h); bot.append(p - nn * sink)
    f = [list(t) for t in tris] + [[m + i for i in t][::-1] for t in tris] + [[i, m + i, m + (i + 1) % n, (i + 1) % n] for i in range(n)]
    return outward(obj(top + bot, f))


def band(S, y, w, thick=0.8, sink=1.2, seg=72, tilt=0, wav=None):
    """A belt round a body at height y, w wide, with a round rim."""
    rows = [(-.5, -sink), (-.5, thick * .35), (-.42, thick * .8), (-.28, thick), (.28, thick), (.42, thick * .8), (.5, thick * .35), (.5, -sink)]; v = []
    for i in range(seg):
        a = TAU * i / seg; d = (sin(a), 0, cos(a)); yy = y + (wav(a) if wav else 0)
        for r, h in rows: p, n = S.hit((0, yy + r * w, 0), d); v.append(p + n * h)
    m = len(rows); return outward(obj(v, [[i * m + j, (i + 1) % seg * m + j, (i + 1) % seg * m + (j + 1) % m, i * m + (j + 1) % m] for i in range(seg) for j in range(m)]))


def fur(S, n, l, w, c=(0, 15, 0), flow=(0, -1, 0), lift=0.35, skip=None, seed=1, lo=-0.95, hi=0.98, flat=0.55, vary=0.25):
    """Chunky sculpted locks all over a skin, laid in the direction of `flow`, spread like sunflower seeds."""
    out = []; fl = Vector(flow); r = np.random.RandomState(seed)
    for i in range(n):
        u = lerp(hi, lo, (i + .5) / n); a = i * 2.39996; s = math.sqrt(1 - u * u); p, m = S.hit(c, (s * sin(a), u, s * cos(a)))
        if skip and skip(p): continue
        t = fl - m * fl.dot(m)
        if t.length < .15: t = Vector((sin(a), -.2, cos(a))) - m * Vector((sin(a), -.2, cos(a))).dot(m)
        t.normalize(); sd = m.cross(t) * (r.rand() - .5) * .7; t = (t + sd).normalized(); L = l * (1 + vary * (2 * r.rand() - 1)); W = w * (1 + vary * .5 * (2 * r.rand() - 1))
        pts = []
        for k, (q, rr) in enumerate([(-.25, .55), (.05, .95), (.4, .85), (.72, .5), (1, .1)]):
            g = p + t * L * q; b, bn = S.near(g); h = W * flat * .35 + lift * W * (q if q > 0 else 0) - (0.9 * W * flat if k == 0 else 0); pts.append(tuple(b + bn * h) + (max(W * rr, .15),))
        out.append(rod(pts, 8, 2, flat, m))
    return out


def tuft(p, d, n, l, w, spread=0.6, seed=1, bend=0.3):  # a bunch of locks out of one point
    out = []; r = np.random.RandomState(seed); d = Vector(d).normalized(); a = d.orthogonal().normalized(); b = d.cross(a)
    for i in range(n):
        t = i * 2.4; s = spread * math.sqrt((i + .3) / n); q = (d + (a * cos(t) + b * sin(t)) * s).normalized(); L = l * (.8 + .4 * r.rand()) * (1 - s * .35); up = Vector((0, 1, 0))
        pts = [Vector(p) + q * L * k + up * bend * L * k * k * .4 for k in (0, .3, .6, .85, 1)]
        out.append(rod([tuple(g) + (w * e,) for g, e in zip(pts, (.8, 1, .72, .36, .1))], 9, 2))
    return out


# ---------------------------------------------------------------- finishing and storing
def fuse(p):
    objs = p['o']
    if p['v']:
        o = melt(objs, p['v'], p['s'])
    else:
        bm = bmesh.new()
        for q in objs: bm.from_mesh(q.data); bpy.data.objects.remove(q)
        me = bpy.data.meshes.new('j'); bm.to_mesh(me); bm.free(); o = link(me)
    if p['fx']: o = p['fx'](o) or o
    o.data.update(); return o


def arrays(o):
    me = o.data; me.calc_loop_triangles(); n = len(me.vertices); V = np.empty(n * 3, np.float32); me.vertices.foreach_get('co', V)
    N = np.empty(n * 3, np.float32); me.vertices.foreach_get('normal', N); T = np.empty(len(me.loop_triangles) * 3, np.int32); me.loop_triangles.foreach_get('vertices', T)
    return V.reshape(-1, 3), N.reshape(-1, 3), T.reshape(-1, 3)


DIRS = []
for _i in range(36):
    _u = (_i + .5) / 36; _a = _i * 2.39996; DIRS.append((math.sqrt(_u) * cos(_a), math.sqrt(_u) * sin(_a), math.sqrt(1 - _u)))


def finish(name, k=1.0):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    ps = MODELS[name](); H = []
    for p in ps:
        o = fuse(p); V, N, T = arrays(o); H.append((o, V, N, T))
    off = 0; AV, AT = [], []
    for p, (o, V, N, T) in zip(ps, H):
        if p['ao']: AV.append(V); AT.append(T + off); off += len(V)
    if AV: sky = BVHTree.FromPolygons(np.concatenate(AV).tolist(), np.concatenate(AT).tolist(), all_triangles=True)
    out = []
    for p, (o, V, N, T) in zip(ps, H):
        t = int(p['t'] * k)
        if len(T) > t * 1.15:
            tree = BVHTree.FromPolygons(V.tolist(), T.tolist(), all_triangles=True)
            q = modify(o, 'DECIMATE', ratio=t / len(T), use_collapse_triangulate=True); v, n, f = arrays(q); nn = np.empty_like(n)
            for i, x in enumerate(v):
                h = tree.find_nearest(Vector(x)); a, b, c = T[h[2]]; A, B, C = V[a], V[b], V[c]; w = bary(np.array(h[0]), A, B, C); m = N[a] * w[0] + N[b] * w[1] + N[c] * w[2]; l = np.linalg.norm(m); m = m / l if l > .2 else n[i]
                nn[i] = m if m.dot(n[i]) > .1 else n[i]
            n = nn
        else: v, n, f = V, N, T
        ao = np.ones(len(v))
        if p['ao']:
            for i in range(len(v)):
                m = Vector(n[i]); a = m.orthogonal().normalized(); b = m.cross(a); s = Vector(v[i]) + m * .12; hit = 0
                for d in DIRS:
                    h = sky.ray_cast(s, a * d[0] + b * d[1] + m * d[2], 9)
                    if h[0] is not None: hit += 1 - h[3] / 9 * .8
                ao[i] = 1 - hit / len(DIRS)
            e = np.concatenate([f[:, [0, 1]], f[:, [1, 2]], f[:, [2, 0]]]); e = np.concatenate([e, e[:, ::-1]]); w = np.bincount(e[:, 0], minlength=len(v)).clip(1)  # softened, so that no long triangle drags a shadow along
            for _ in range(3): ao = ao * .4 + .6 * np.bincount(e[:, 0], ao[e[:, 1]], len(v)) / w
        many = np.sort(np.concatenate([f[:, [0, 1]], f[:, [1, 2]], f[:, [2, 0]]]), 1); many = np.unique(many, axis=0, return_counts=True)[1]
        if (many != 2).any() and name[:4] != 'set.': print('!!', name, p['c'], int((many != 2).sum()), 'edges without two sides')
        out.append(dict(c=p['c'], **({'d': 1} if p['d'] else {}), **packed(v, n, ao, f)))
    return out


def bary(p, a, b, c):
    u, v, w = b - a, c - a, p - a; d00, d01, d11, d20, d21 = u.dot(u), u.dot(v), v.dot(v), w.dot(u), w.dot(v); e = d00 * d11 - d01 * d01
    if abs(e) < 1e-12: return (1, 0, 0)
    y = (d11 * d20 - d01 * d21) / e; z = (d00 * d21 - d01 * d20) / e; return (1 - y - z, y, z)


def packed(V, N, A, T):
    """Points in 1/25 mm as differences, normals folded into two bytes, light in one byte, triangles counted from the newest point."""
    near = {}; T = T.tolist()
    for i, t in enumerate(T):
        for v in t: near.setdefault(v, []).append(i)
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
        x = int(x); x = (x << 1) ^ (x >> 63)
        while x > 127: data.append(x & 127 | 128); x >>= 7
        data.append(x)
    q = np.round(V * 25).astype(int); last = [0, 0, 0]; taken = set()
    for v in order:  # two points of one mesh never share a place, or a slicer would see their edges as torn
        for g in range(1, 40):
            if tuple(q[v]) not in taken: break
            q[v] = np.round(V[v] * 25 - N[v] * g * .8 + (0 if g < 3 else np.array(((g * 7) % 5 - 2, (g * 3) % 5 - 2, g % 3 - 1)))).astype(int)
        taken.add(tuple(q[v]))
    for v in order:
        for k in range(3): put(q[v][k] - last[k]); last[k] = int(q[v][k])
    for v in order:
        x, y, z = N[v]; s = abs(x) + abs(y) + abs(z) or 1; x, y = x / s, y / s
        if z < 0: x, y = (1 - abs(y)) * (1 if x >= 0 else -1), (1 - abs(x)) * (1 if y >= 0 else -1)
        data.append(int(round((x * .5 + .5) * 255))); data.append(int(round((y * .5 + .5) * 255)))
    for v in order: data.append(int(clamp(round(A[v] * 255), 0, 255)))
    high = 0
    for t in tris:
        for v in t: put(high - v); high = max(high, v + 1)
    return dict(n=len(order), t=len(tris), b=base64.b64encode(bytes(data)).decode())
