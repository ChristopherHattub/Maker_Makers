# Homepage tile art: the Blender stage. Builds a little diorama round a generator's real model and renders it with Cycles.
# Used by render.py; the 168 scenes are in scenes.py. Units: the camera sees about 4 x 4 at the model. x right, y away from the camera, z up.
import bpy, math, json, os, random
import numpy as np
from mathutils import Matrix, Vector, Euler

GEO = os.environ.get('TILE_GEO', '/tmp/tile-geo')
_mats, _stack = {}, [Matrix()]
R = random.Random(1)


def reset(seed=1):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    _mats.clear(); _stack[:] = [Matrix()]; R.seed(seed)


def rgb(h):
    h = h.lstrip('#')
    if len(h) == 3: h = ''.join(c * 2 for c in h)
    return tuple(int(h[i:i + 2], 16) / 255 for i in (0, 2, 4))


def lin(h):
    return tuple(c / 12.92 if c <= .04045 else ((c + .055) / 1.055) ** 2.4 for c in rgb(h))


def mix(a, b, t):
    a, b = rgb(a), rgb(b)
    return '#' + ''.join('%02x' % round(255 * (p + (q - p) * t)) for p, q in zip(a, b))


def dark(c, t=.25): return mix(c, '#120a24', t)
def lite(c, t=.3): return mix(c, '#ffffff', t)


def mat(c, rough=.5, glow=0, metal=0, alpha=1):
    k = (c, rough, glow, metal, alpha)
    if k in _mats: return _mats[k]
    m = bpy.data.materials.new('m'); m.use_nodes = True
    p = m.node_tree.nodes['Principled BSDF'].inputs
    p['Base Color'].default_value = (*lin(c), 1); p['Roughness'].default_value = rough; p['Metallic'].default_value = metal
    if glow: p['Emission Color'].default_value = (*lin(c), 1); p['Emission Strength'].default_value = glow
    if alpha < 1: p['Alpha'].default_value = alpha
    _mats[k] = m
    return m


# ---- placing: every shape is made at the origin and moved by the matrices on the stack ----
class at:
    def __init__(self, x=0, y=0, z=0, s=1, rz=0, rx=0, ry=0):
        s = (s, s, s) if not isinstance(s, tuple) else s
        self.m = Matrix.Translation((x, y, z)) @ Euler([math.radians(a) for a in (rx, ry, rz)]).to_matrix().to_4x4() @ Matrix.Diagonal((*s, 1))
    def __enter__(self): _stack.append(_stack[-1] @ self.m)
    def __exit__(self, *a): _stack.pop()


def _add(data, m, smooth=True):
    o = bpy.data.objects.new('o', data)
    bpy.context.scene.collection.objects.link(o)
    o.matrix_world = _stack[-1]
    if m: data.materials.append(m)
    if smooth and isinstance(data, bpy.types.Mesh):
        data.shade_smooth(); data.set_sharp_from_angle(angle=math.radians(38))
    return o


def _bm(fn):
    import bmesh
    b = bmesh.new(); fn(bmesh, b)
    me = bpy.data.meshes.new('p'); b.to_mesh(me); b.free()
    return me


def bevel(o, w=.06):
    b = o.modifiers.new('b', 'BEVEL'); b.width = w; b.segments = 3; b.limit_method = 'ANGLE'
    return o


def ball(x=0, y=0, z=0, r=1, c='#fff', **k):
    rr = r if isinstance(r, tuple) else (r, r, r)
    with at(x, y, z, rr): return _add(_bm(lambda B, b: B.ops.create_uvsphere(b, u_segments=40, v_segments=24, radius=1)), mat(c, **k))


def box(x=0, y=0, z=0, w=1, d=1, h=1, c='#fff', b=.05, rz=0, rx=0, ry=0, **k):   # z = bottom
    with at(x, y, z + h / 2, 1, rz, rx, ry):
        o = _add(_bm(lambda B, q: (B.ops.create_cube(q, size=1), B.ops.scale(q, vec=(w, d, h), verts=q.verts))), mat(c, **k))
    return bevel(o, b) if b else o


def cyl(x=0, y=0, z=0, r=.5, h=1, c='#fff', r2=None, n=48, b=.03, rx=0, ry=0, rz=0, **k):   # z = bottom; r2 = top radius
    with at(x, y, z, 1, rz, rx, ry), at(0, 0, h / 2):
        o = _add(_bm(lambda B, q: B.ops.create_cone(q, cap_ends=True, segments=n, radius1=r, radius2=r if r2 is None else r2, depth=h)), mat(c, **k))
    return bevel(o, b) if b else o


def ring(x=0, y=0, z=0, r=1, t=.1, c='#fff', rx=0, ry=0, rz=0, **k):
    pts = [(r * math.cos(a), r * math.sin(a), 0) for a in np.linspace(0, 2 * math.pi, 65)[:-1]]
    with at(x, y, z, 1, rz, rx, ry): return tube(pts, t, c, closed=True, **k)


def tube(pts, t=.06, c='#fff', closed=False, taper=None, **k):
    cu = bpy.data.curves.new('t', 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = t; cu.bevel_resolution = 5; cu.use_fill_caps = True
    s = cu.splines.new('POLY'); s.points.add(len(pts) - 1)
    for i, p in enumerate(pts):
        s.points[i].co = (*p, 1)
        s.points[i].radius = 1 if taper is None else 1 + (taper - 1) * i / max(1, len(pts) - 1)
        s.points[i].tilt = 0
    s.use_cyclic_u = closed; s.use_smooth = True
    return _add(cu, mat(c, **k), False)


def plate(pts, c='#fff', d=.1, b=.04, **k):
    """A flat cut-out standing upright, facing the camera. pts in x, z; d = half thickness; or a list of outlines."""
    cu = bpy.data.curves.new('c', 'CURVE'); cu.dimensions = '2D'; cu.fill_mode = 'BOTH'; cu.extrude = d; cu.bevel_depth = b; cu.bevel_resolution = 3
    for o in (pts if isinstance(pts[0][0], (list, tuple)) else [pts]):
        s = cu.splines.new('POLY'); s.points.add(len(o) - 1)
        for i, p in enumerate(o): s.points[i].co = (p[0], p[1], 0, 1)
        s.use_cyclic_u = True; s.use_smooth = False
    with at(rx=90): return _add(cu, mat(c, **k), False)


def circle_pts(r=1, x=0, z=0, a0=0, a1=360, n=48):
    e = a1 - a0 < 360
    return [(x + r * math.cos(math.radians(a)), z + r * math.sin(math.radians(a))) for a in np.linspace(a0, a1, n, endpoint=e)]


def star_pts(n=5, r=1, q=.5, rot=90):
    return [((r if i % 2 == 0 else r * q) * math.cos(math.radians(rot + i * 180 / n)), (r if i % 2 == 0 else r * q) * math.sin(math.radians(rot + i * 180 / n))) for i in range(2 * n)]


# ---- props: name(x, y, z, s, ...) with z = where it stands (or its middle, for things in the air) ----
def star(x, y, z, s=.3, c='#ffd84a', rot=0, n=5, q=.52, glow=.35, **k):
    with at(x, y, z, s, ry=rot): plate(star_pts(n, 1, q), c, .1, .14, glow=glow, **k)
def heart(x, y, z, s=.3, c='#ff5b8f', rot=0, **k):
    P = [(.062 * 16 * math.sin(t) ** 3, .062 * (13 * math.cos(t) - 5 * math.cos(2 * t) - 2 * math.cos(3 * t) - math.cos(4 * t))) for t in np.linspace(0, 2 * math.pi, 60)[:-1]]
    with at(x, y, z, s, ry=rot): plate(P, c, .14, .05, **k)
def disc(x, y, z, s=1, c='#fff', d=.05, glow=0, **k):
    with at(x, y, z, s): plate(circle_pts(1), c, d, .03, glow=glow, **k)
def moon(x, y, z, s=.8, c='#fff3c4', rot=-25, full=False, glow=.7):
    with at(x, y, z, s, ry=rot):
        if full:
            disc(0, 0, 0, 1, c, .05, glow)
            for a, b, r in ((-.3, .3, .2), (.35, -.1, .14), (-.1, -.45, .12), (.2, .5, .09)): disc(a, -.12, b, r, dark(c, .12), .01, glow * .8)
        else: plate(circle_pts(1, a0=50, a1=310) + [(.55 + .82 * math.cos(math.radians(a)), .82 * math.sin(math.radians(a))) for a in np.linspace(282, 78, 40)], c, .06, .06, glow=glow)
def cloud(x, y, z, s=.5, c='#ffffff', glow=.12):
    with at(x, y, z, s):
        for a, b, r in ((-.95, .02, .42), (-.35, .25, .62), (.35, .32, .55), (.95, .02, .45), (0, -.05, .55)): ball(a, 0, b, (r, r * .75, r), c, rough=.9, glow=glow)
def pine(x, y, z=0, s=1, c='#2f9e6b', snow=None):
    with at(x, y, z, s):
        cyl(0, 0, 0, .1, .35, '#7a4a2b')
        for i in range(3):
            cyl(0, 0, .28 + i * .36, .52 - i * .12, .62, c, .04, b=.05, rough=.8)
            if snow: cyl(0, 0, .56 + i * .36, .3 - i * .08, .36, snow, .03, b=.04, rough=.8)
def tree(x, y, z=0, s=1, c='#58b368', trunk='#7a4a2b'):
    with at(x, y, z, s):
        cyl(0, 0, 0, .1, .7, trunk, .07)
        for a, b, r in ((0, 1.05, .46), (-.3, .85, .32), (.32, .88, .33)): ball(a, 0, b, r, c, rough=.85)
def palm(x, y, z=0, s=1, lean=.4, c='#2fae74'):
    with at(x, y, z, s):
        P = [(lean * (i / 10) ** 2, 0, 1.7 * i / 10) for i in range(11)]
        tube(P, .1, '#a8703f', taper=.6)
        for a in range(0, 360, 51):
            q = math.radians(a + 15)
            L = [(lean + math.cos(q) * .95 * u, math.sin(q) * .6 * u, 1.72 + .38 * math.sin(u * 2.4) - .55 * u * u) for u in np.linspace(0, 1, 9)]
            tube(L, .13, c, taper=.15, rough=.8)
        for a in (-.1, .1): ball(lean + a, -.12, 1.62, .1, '#6b4022')
def cactus(x, y, z=0, s=1, c='#3fa66b', bloom='#ff6fa8'):
    with at(x, y, z, s):
        tube([(0, 0, 0), (0, 0, 1.2)], .22, c); ball(0, 0, 1.2, .22, c)
        for d, h in ((-1, .45), (1, .65)):
            tube([(0, 0, h), (d * .34, 0, h), (d * .44, 0, h + .08), (d * .46, 0, h + .45)], .13, c); ball(d * .46, 0, h + .45, .13, c)
        ball(0, -.03, 1.43, .1, bloom)
def hill(x, y, z=0, s=1, c='#6fcf7f', h=.6): ball(x, y, z, (s, s * .6, s * h), c, rough=.9)
def rock(x, y, z=0, s=.4, c='#8a8fa6', h=.75):
    def f(B, b):
        B.ops.create_icosphere(b, subdivisions=1, radius=1)
        for v in b.verts: v.co *= R.uniform(.8, 1.15)
    with at(x, y, z + s * h * .5, (s, s, s * h), R.uniform(0, 360)): bevel(_add(_bm(f), mat(c, rough=.9)), .08)
def crystal(x, y, z=0, s=.5, c='#8be9ff', n=3, glow=.35):
    with at(x, y, z, s):
        for i in range(n):
            a = (i - (n - 1) / 2)
            with at(a * .3, abs(a) * .1, 0, 1, ry=a * 20): cyl(0, 0, 0, .2, .9 - abs(a) * .3, c, .24, 6, .02, rough=.12, glow=glow); cyl(0, 0, .9 - abs(a) * .3, .24, .35, lite(c, .25), .01, 6, .01, rough=.12, glow=glow)
def mushroom(x, y, z=0, s=.4, c='#ef4056', dots='#fff'):
    with at(x, y, z, s):
        cyl(0, 0, 0, .3, .8, '#fff2dc', .22, b=.08); dome(0, 0, .7, .75, c, .75)
        for a, e in ((-90, 40), (-150, 25), (-35, 22), (-100, 78)):
            a, e = math.radians(a), math.radians(e); ball(.75 * math.cos(a) * math.cos(e), .75 * math.sin(a) * math.cos(e), .7 + .56 * math.sin(e), .12, dots)
def dome(x, y, z, r, c, h=1, **k):
    def f(B, b):
        B.ops.create_uvsphere(b, u_segments=40, v_segments=24, radius=1)
        B.ops.bisect_plane(b, geom=b.verts[:] + b.edges[:] + b.faces[:], plane_co=(0, 0, 0), plane_no=(0, 0, 1), clear_inner=True)
        B.ops.holes_fill(b, edges=[e for e in b.edges if e.is_boundary], sides=0)
    with at(x, y, z, (r, r, r * h)): return _add(_bm(f), mat(c, **k))
def flower(x, y, z=0, s=.4, c='#ff7fb0', mid='#ffd34d', stem=1.2, petals=6, rot=0):
    with at(x, y, z, s):
        if stem: tube([(0, 0, 0), (.05, 0, stem / 2), (0, 0, stem)], .06, '#3f9d56'); ball(.2, 0, stem * .4, (.22, .06, .1), '#4fb466')
        for i in range(petals):
            a = math.radians(rot + i * 360 / petals); ball(.42 * math.cos(a), 0, stem + .42 * math.sin(a), (.27, .1, .27), c, rough=.7)
        ball(0, -.06, stem, (.24, .14, .24), mid, rough=.7)
def grass(x, y, z=0, s=.3, c='#4fb466', n=5):
    with at(x, y, z, s):
        for i in range(n):
            a = i - (n - 1) / 2; tube([(a * .15, 0, 0), (a * .2, 0, .5), (a * .36, 0, 1 - abs(a) * .15)], .09, c, taper=.1, rough=.8)
def tomb(x, y, z=0, s=.6, c='#8f8bb0', rot=0):
    with at(x, y, z, s, rot, 0, R.uniform(-6, 6)):
        plate([(-.45, 0), (.45, 0)] + circle_pts(.45, 0, .8, 0, 180, 24), c, .12, .05)
        plate([(-.05, .5), (.05, .5), (.05, .75), (.18, .75), (.18, .85), (.05, .85), (.05, 1.02), (-.05, 1.02), (-.05, .85), (-.18, .85), (-.18, .75), (-.05, .75)], dark(c, .4), .17, .01)
def fence(x, y, z=0, s=.5, n=5, c='#fff'):
    with at(x, y, z, s):
        for i in range(n):
            with at((i - (n - 1) / 2) * .42): plate([(-.13, 0), (.13, 0), (.13, .85), (0, 1.05), (-.13, .85)], c, .04, .03)
        for h in (.3, .68): box(0, .1, h, n * .42, .06, .11, c, .02)
def candle(x, y, z=0, s=.4, c='#fff4dc', h=1, fl='#ffb52e'):
    with at(x, y, z, s): cyl(0, 0, 0, .22, h, c, b=.05); flame(0, 0, h + .02, .5, fl)
def flame(x, y, z=0, s=.5, c='#ffb52e'):
    with at(x, y, z, s): lathe([(.0, 0), (.22, .1), (.3, .3), (.22, .6), (.08, .9), (0, 1.1)], c, glow=1.6); lathe([(.0, .02), (.13, .1), (.16, .25), (.1, .45), (0, .62)], '#fff3b0', y=-.18, glow=2)
def lathe(prof, c, y=0, n=48, **k):
    """prof: (radius, height) pairs, turned round the z axis"""
    V, F = [], []
    for r, h in prof:
        for i in range(n): a = 2 * math.pi * i / n; V.append((r * math.cos(a), y + r * math.sin(a), h))
    for j in range(len(prof) - 1):
        for i in range(n): F.append((j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i))
    F += [tuple(range(n))[::-1], tuple(range((len(prof) - 1) * n, len(prof) * n))]
    me = bpy.data.meshes.new('l'); me.from_pydata(V, [], F); me.validate()
    return _add(me, mat(c, **k))
def bubble(x, y, z, s=.15, c='#dff6ff'):
    ball(x, y, z, s, c, rough=.05, alpha=.35, glow=.15); ball(x - s * .35, y - s * .8, z + s * .4, s * .16, '#ffffff', glow=1)
def bubbles(n=9, c='#dff6ff', y=(-.6, 1.8), lo=.5):
    for _ in range(n): bubble(R.choice((-1, 1)) * R.uniform(1.0, 1.9), R.uniform(*y), R.uniform(lo, 3.2), R.uniform(.05, .15), c)
def coral(x, y, z=0, s=.8, c='#ff6b7d'):
    def arm(x0, z0, a, L, t, d):
        x1, z1 = x0 + L * math.sin(a), z0 + L * math.cos(a)
        tube([(x0, 0, z0), (x1, 0, z1)], t, c, rough=.8); ball(x1, 0, z1, t, c, rough=.8)
        if d:
            for q in (-.5, .45): arm(x1, z1, a + q, L * .72, t * .8, d - 1)
    with at(x, y, z, s): arm(0, 0, 0, .4, .11, 3)
def kelp(x, y, z=0, s=1, c='#2f9e7a'):
    with at(x, y, z, s): tube([(.13 * math.sin(i * .75), 0, i * .13) for i in range(14)], .09, c, taper=.25, rough=.8)
def pumpkin(x, y, z=0, s=.4, c='#ff8b2b', face=False):
    with at(x, y, z + s * .72, s):
        for i in range(10):
            a = math.radians(i * 36 + 18); ball(.45 * math.cos(a), .45 * math.sin(a), 0, (.5, .5, .74), c, rough=.6)
        tube([(0, 0, .55), (.02, 0, .85), (.14, 0, 1.05)], .1, '#5e8b3a')
        if face:
            for d in (-1, 1):
                with at(d * .33, -.93, .16): plate([(-.15, -.1), (.15, -.1), (0, .16)], '#ffe27a', .03, .02, glow=1.5)
            with at(0, -.95, -.24): plate([(-.45, .1), (-.2, -.02), (0, .06), (.2, -.02), (.45, .1), (.2, -.2), (-.2, -.2)], '#ffe27a', .03, .01, glow=1.5)
def cane(x, y, z=0, s=1, c='#ff3d55', c2='#ffffff', flip=1):
    P = [(0, 0, i * .1) for i in range(12)] + [(flip * (.28 - .28 * math.cos(a)), 0, 1.1 + .28 * math.sin(a)) for a in np.linspace(.25, math.pi * 1.05, 12)]
    with at(x, y, z, s):
        for i in range(len(P) - 1): tube([P[i], P[i + 1]], .1, c if i % 2 else c2, rough=.25)
def lolly(x, y, z=0, s=.6, c='#ff6fb5', c2='#fff', h=1.3):
    with at(x, y, z, s):
        cyl(0, 0, 0, .05, h, '#fff'); disc(0, 0, h + .5, .55, c, .1, rough=.25)
        with at(0, -.15, h + .5): tube([(.05 * a * math.cos(a), 0, .05 * a * math.sin(a)) for a in np.linspace(.5, 9.8, 60)], .05, c2, rough=.25)
def gift(x, y, z=0, s=.5, c='#ff4d6d', r='#ffe08a', rz=20):
    with at(x, y, z, s, rz):
        box(0, 0, 0, 1, 1, .8, c); box(0, 0, .78, 1.1, 1.1, .22, lite(c, .12)); box(0, 0, 0, .2, 1.12, 1.01, r, .01); box(0, 0, 0, 1.12, .2, 1.01, r, .01)
        for d in (-1, 1): ring(d * .2, 0, 1.12, .17, .06, r, rx=90, ry=d * 20)
def balloon(x, y, z, s=.4, c='#ff5470', string=1.6):
    with at(x, y, z, s): ball(0, 0, 0, (.8, .8, 1), c, rough=.18); cyl(0, 0, -1.12, .14, .16, c, .03); tube([(.05 * math.sin(i), 0, -1.1 - i * string / 8) for i in range(9)], .018, '#ffffff')
def gear(x, y, z, s=.5, c='#ffb02e', n=10, rot=0, d=.12, hole=True, **k):
    P = []
    for i in range(n):
        for a, r in ((-.3, .8), (-.18, 1), (.18, 1), (.3, .8)): q = (i + a) * 2 * math.pi / n; P.append((r * math.cos(q), r * math.sin(q)))
    with at(x, y, z, s, ry=rot): plate([P, circle_pts(.32)] if hole else P, c, d, .04, **k)
def book(x, y, z=0, w=.9, h=.18, d=.65, c='#e4572e', rz=0):
    with at(x, y, z, 1, rz): box(0, 0, 0, w, d, h * .16, c, .015); box(0, 0, h * .84, w, d, h * .16, c, .015); box(.0, .02, h * .1, w * .94, d * .92, h * .78, '#fff6e0', .01); box(0, d / 2, 0, w, .05, h, c, .02)
def tome(x, y, z=0, w=.2, h=1, c='#e4572e', lean=0):
    with at(x, y, z, 1, ry=lean): box(0, 0, 0, w, .6, h, c, .03); box(0, -.02, h * .72, w * 1.02, .6, .06, '#ffe08a', .01); box(0, -.02, h * .16, w * 1.02, .6, .04, '#ffe08a', .01)
def coin(x, y, z, s=.2, c='#ffcf33', rx=90, ry=0, rz=0):
    with at(x, y, z, s, rz, rx, ry): cyl(0, 0, -.1, 1, .2, c, b=.05, metal=.35, rough=.3); ring(0, 0, .1, .78, .06, c, metal=.35, rough=.3)
def coins(x, y, z=0, n=5, s=.2, c='#ffcf33'):
    for i in range(n): coin(x + R.uniform(-.03, .03), y, z + s * .1 + i * s * .22, s, c, rx=0)
def column(x, y, z=0, s=1, h=2, c='#f4ead8'):
    with at(x, y, z, s):
        box(0, 0, 0, .56, .56, .14, c); cyl(0, 0, .14, .2, h, c, .17); box(0, 0, h + .12, .56, .56, .16, c)
        for i in range(12): a = i * math.pi / 6; cyl(.2 * math.cos(a), .2 * math.sin(a), .16, .035, h - .06, c, b=0)
def tower(x, y, z=0, s=1, h=1.6, c='#9aa0bd', roof='#e4475b', flag=None):
    with at(x, y, z, s):
        cyl(0, 0, 0, .38, h, c, .34); cyl(0, 0, h, .44, .16, lite(c, .1))
        if roof: cyl(0, 0, h + .14, .5, .8, roof, .01, b=.02)
        else:
            for a in range(0, 360, 60): box(.36 * math.cos(math.radians(a)), .36 * math.sin(math.radians(a)), h + .15, .17, .17, .17, lite(c, .1), .02)
        with at(0, -.37, h * .62): plate([(-.08, 0), (.08, 0)] + circle_pts(.08, 0, .16, 0, 180, 12), '#ffe08a', .03, .01, glow=1)
        if flag: cyl(0, 0, h + .8, .02, .5, '#fff'); box(.17, 0, h + 1.1, .3, .03, .2, flag, .01)
def house(x, y, z=0, s=1, c='#fff1d6', roof='#e4572e', door='#7a4a2b', win='#ffe58a'):
    with at(x, y, z, s):
        box(0, 0, 0, 1, .8, .75, c)
        with at(0, 0, .72): plate([(-.66, 0), (.66, 0), (0, .62)], roof, .46, .04)
        box(0, -.4, 0, .24, .06, .42, door, .02)
        for d in (-.32, .32): box(d, -.4, .36, .2, .05, .2, win, .01, glow=.8)
def block(x, y, z=0, w=.6, h=1.6, c='#4a5bb8', win='#ffe58a', d=.6):
    box(x, y, z, w, d, h, c, .03); n, m = max(1, int(w / .2)), int(h / .26)
    for i in range(n):
        for j in range(m):
            if R.random() < .72: box(x + (i - (n - 1) / 2) * .19, y - d / 2, z + .14 + j * .25, .1, .03, .13, win, 0, glow=1)
def pyramid(x, y, z=0, s=1, c='#f2c063'): cyl(x, y, z, s, s * .95, c, .01, 4, .02, rz=30, rough=.9)
def volcano(x, y, z=0, s=1, c='#5a3b52', lava='#ff6a2b'):
    with at(x, y, z, s): cyl(0, 0, 0, 1, 1.05, c, .3, 14, .05, rough=.9); cyl(0, 0, .98, .3, .1, lava, .27, glow=1.4); tube([(-.05, -.3, 1.05), (-.1, -.42, .82), (0, -.65, .5), (-.06, -.82, .22)], .08, lava, glow=1.3); cloud(.1, .1, 1.6, .33, '#d9c4d6')
def wave(x, y, z=0, s=1, c='#2f9be0', foam='#ffffff', w=6, n=7, amp=.16):
    P = [(-w / 2, -1.2)] + [(-w / 2 + w * i / 80, amp * abs(math.sin(math.pi * n * i / 80 + x))) for i in range(81)] + [(w / 2, -1.2)]
    with at(0, y, z, s): plate(P, c, .12, .04, rough=.3)
    if foam: 
        with at(0, y - .02, z, s): tube([(p[0], -.14, p[1] + .02) for p in P[1:-1]], .035, foam)
def bolt(x, y, z, s=.5, c='#ffd84a', rot=0):
    with at(x, y, z, s, ry=rot): plate([(.1, 1), (-.5, -.1), (-.08, -.1), (-.25, -1), (.5, .25), (.08, .25), (.35, 1)], c, .08, .06, glow=.6)
def note(x, y, z, s=.4, c='#fff', rot=8, double=False):
    with at(x, y, z, s, ry=rot):
        for d in ((-.4, .4) if double else (0,)): ball(d - .16, 0, -.5, (.26, .14, .2), c); cyl(d + .06, 0, -.5, .06, 1.2, c, b=.01)
        if double: box(.06, 0, .55, .92, .12, .2, c, .03, ry=0)
        else: tube([(.06, 0, .68), (.3, 0, .45), (.38, 0, .15)], .08, c, taper=.4)
def planet(x, y, z, s=.4, c='#ff9a5b', rc='#ffe08a', rot=20):
    with at(x, y, z, s, ry=rot):
        ball(0, 0, 0, 1, c, rough=.7)
        if rc: 
            with at(rx=16): ring(0, 0, 0, 1.5, .1, rc)
def ufo(x, y, z, s=.5, c='#c9d2ea', g='#8bffcf'):
    with at(x, y, z, s, ry=-10): ball(0, 0, 0, (1, 1, .28), c, rough=.25); dome(0, 0, .12, .5, g, 1, glow=.4, rough=.1); [ball(.78 * math.cos(a), .78 * math.sin(a), -.08, .1, '#ffe08a', glow=1.5) for a in np.arange(0, 6.2, .78)]
def rocket(x, y, z, s=.6, c='#ffffff', a='#ff4d5e', rot=20):
    with at(x, y, z, s, ry=rot):
        lathe([(.18, 0), (.32, .3), (.34, .7), (.2, 1.15), (0, 1.45)], c, rough=.3); lathe([(.255, 1.0), (.2, 1.16), (0, 1.46)], a, rough=.3)
        disc(0, -.32, .75, .13, '#7fd4ff', .04); [box(d * .35, 0, 0, .2, .07, .4, a, .03, ry=d * -14) for d in (-1, 1)]; 
        with at(0, 0, 0, (1, 1, -1)): flame(0, 0, 0, .55)
def sun(x, y, z, s=.7, c='#ffd23f', rays=12, glow=.6):
    disc(x, y, z, s * .7, c, .05, glow)
    with at(x, y, z, s):
        for i in range(rays):
            with at(ry=i * 360 / rays): plate([(-.09, .82), (.09, .82), (0, 1.12)], c, .04, .03, glow=glow)
def rainbow(x, y, z=0, s=1, cs=('#ff5a5f', '#ff9f43', '#ffd93d', '#4cd97b', '#4aa8ff', '#a06bff'), t=.13):
    with at(x, y, z, s):
        for i, c in enumerate(cs): r = 1.5 - i * t; tube([(r * math.cos(a), 0, r * math.sin(a)) for a in np.linspace(0, math.pi, 50)], t * .52, c, glow=.1)
def bunting(z=3, y=1, cs=('#ff5a8a', '#ffd93d', '#4ad0c0', '#8a7bff'), sag=.35, n=9, x0=-2.6, x1=2.6):
    f = lambda t: (x0 + (x1 - x0) * t, y, z - sag * 4 * t * (1 - t))
    tube([f(i / 30) for i in range(31)], .02, '#fff')
    for i in range(n):
        p = f((i + .5) / n)
        with at(*p): plate([(-.2, 0), (.2, 0), (0, -.42)], cs[i % len(cs)], .02, .015)
def lights(z=3, y=1, cs=('#ff5a5f', '#ffd93d', '#4cd97b', '#4aa8ff'), sag=.4, n=11):
    f = lambda t: (-2.6 + 5.2 * t, y, z - sag * 4 * t * (1 - t))
    tube([f(i / 30) for i in range(31)], .02, '#1c3a2a')
    for i in range(n): p = f((i + .5) / n); ball(p[0], y - .02, p[2] - .12, (.075, .075, .11), cs[i % len(cs)], glow=1.4)
def confetti(n=40, cs=('#ff5a8a', '#ffd93d', '#4ad0c0', '#8a7bff', '#fff'), y=(-.8, 1.6), lo=.3, hi=3.4, s=.07):
    for i in range(n):
        x = R.uniform(-2, 2); yy = R.uniform(*y); z = R.uniform(lo, hi)
        if yy < .6 and abs(x) < 1.15: x = math.copysign(R.uniform(1.15, 2), x)
        with at(x, yy, z, s, R.uniform(0, 360), R.uniform(0, 360), R.uniform(0, 360)):
            c = cs[i % len(cs)]; k = i % 3
            box(0, 0, 0, 1.5, .25, .8, c, .05) if k == 0 else cyl(0, 0, 0, .6, .2, c) if k == 1 else tube([(.35 * math.cos(q), .35 * math.sin(q), q * .16) for q in np.linspace(0, 9, 30)], .12, c)
def snow(n=40, c='#ffffff', y=(-1, 2), s=(.02, .06)):
    for _ in range(n): ball(R.uniform(-2.2, 2.2), R.uniform(*y), R.uniform(.2, 3.5), R.uniform(*s), c, glow=.4)
def stars(n=14, c='#fff1b8', y=2.5, lo=1.4, hi=3.7, s=(.03, .1)):
    for _ in range(n): star(R.uniform(-2.5, 2.5), y, R.uniform(lo, hi), R.uniform(*s), c, R.uniform(0, 60), glow=1.2)
def hearts(n=8, cs=('#ff5b8f', '#ffc2d6'), y=1.2):
    for i in range(n): heart(R.uniform(-2.1, 2.1), y, R.uniform(1.2, 3.4), R.uniform(.08, .2), cs[i % len(cs)], R.uniform(-25, 25))
def sprinkles(n=30, cs=('#ff5a8a', '#ffd93d', '#4ad0c0', '#8a7bff', '#fff')):
    for i in range(n):
        a, d = R.uniform(0, 6.3), R.uniform(1.0, 2.6)
        with at(d * math.cos(a), d * .8 * math.sin(a), .04, 1, R.uniform(0, 180)): tube([(-.09, 0, 0), (.09, 0, 0)], .04, cs[i % len(cs)], rough=.3)
def crate(x, y, z=0, s=.6, c='#c58b4e', rz=15):
    with at(x, y, z, s, rz):
        box(0, 0, 0, 1, 1, 1, c, .03)
        for h in (.02, .82): box(0, 0, h, 1.08, 1.08, .16, dark(c), .02)
        for d in (-.46, .46): box(d, -.02, 0, .16, 1.08, 1, dark(c), .02)
def barrel(x, y, z=0, s=.5, c='#a8683a'):
    with at(x, y, z, s): lathe([(.42, 0), (.54, .35), (.54, .75), (.42, 1.1)], c, rough=.7); [ring(0, 0, h, r, .035, '#4a4f63') for h, r in ((.2, .51), (.9, .51))]
def cup(x, y, z=0, s=.5, c='#fff', drink='#7a4526', steam=True):
    with at(x, y, z, s):
        lathe([(.3, 0), (.42, .1), (.46, .75), (.4, .75), (.38, .6), (0, .6)], c, rough=.25); cyl(0, 0, .6, .39, .05, drink, b=0, rough=.2); ring(.52, 0, .4, .2, .06, c, rx=90)
        if steam: [tube([(d + .06 * math.sin(i), 0, .95 + i * .09) for i in range(8)], .035, '#ffffff', glow=.5, taper=.3) for d in (-.12, .14)]
def dish(x, y, z=0, r=1.5, c='#fff', rim=None): 
    with at(x, y, z): lathe([(r * .55, 0), (r * .62, .03), (r, .13), (r * .98, .17), (r * .62, .08), (0, .08)], c, rough=.25)
    if rim: ring(x, y, z + .15, r * .98, .03, rim)
def podium(r=1.25, h=.22, c='#fff', c2=None, z=0, n=64):
    cyl(0, 0, z, r, h, c, n=n, b=.05)
    if c2: cyl(0, 0, z + h * .3, r + .03, h * .35, c2, n=n, b=.02, glow=.2)
def leaf(x, y, z, s=.4, c='#4fb466', rot=0, rx=0, rz=0):
    P = [(.42 * math.sin(math.pi * t) * (1 - .25 * t), t * 1.6 - .8) for t in np.linspace(0, 1, 16)]
    with at(x, y, z, s, rz, rx, rot): plate(P + [(-a, b) for a, b in P[-2:0:-1]], c, .02, .04, rough=.7); tube([(0, -.09, -1), (0, -.09, .6)], .035, dark(c, .25))
def leaves(n=8, cs=('#e8622c', '#f2a03d', '#c8402e'), y=(-.4, 1.8)):
    for i in range(n): leaf(R.choice((-1, 1)) * R.uniform(1.1, 2.1), R.uniform(*y), R.uniform(.3, 3.3), R.uniform(.13, .24), cs[i % len(cs)], R.uniform(0, 360), R.uniform(-40, 40))
def pencil(x, y, z, s=1, c='#ffc531', rot=30, rx=0):
    with at(x, y, z, s, ry=rot, rx=rx): cyl(0, 0, .3, .1, 1.2, c, n=6, b=.01); cyl(0, 0, 0, .012, .3, '#f7d9b0', .1, 24, 0); cyl(0, 0, 0, .012, .1, '#2a2438', .035, 24, 0); cyl(0, 0, 1.5, .1, .1, '#c9d2ea'); cyl(0, 0, 1.6, .1, .16, '#ff7f9f')
def brush(x, y, z, s=1, c='#ff7a3d', rot=-25):
    with at(x, y, z, s, ry=rot): cyl(0, 0, .5, .05, 1.2, '#e9b872', .035); cyl(0, 0, .35, .075, .2, '#c9d2ea'); lathe([(0, 0), (.06, .1), (.09, .25), (.07, .37)], c)
def egg(x, y, z=0, s=.3, c='#8fd8ff', c2='#fff'):
    with at(x, y, z, s): lathe([(0, 0), (.4, .1), (.62, .45), (.6, .85), (.42, 1.3), (.2, 1.52), (0, 1.58)], c, rough=.35); tube([(.635 * math.cos(a), .635 * math.sin(a), .62 + .08 * math.sin(a * 9)) for a in np.linspace(0, 2 * math.pi, 100)], .045, c2, closed=True)
def carrot(x, y, z=0, s=.4, rot=0):
    with at(x, y, z, s, ry=rot): lathe([(0, 0), (.1, .15), (.26, .9), (.24, 1.1), (0, 1.18)], '#ff8a32'); [tube([(0, 0, 1.1), (d * .15, 0, 1.4), (d * .3, 0, 1.65)], .07, '#4fb466', taper=.3) for d in (-1, 0, 1)]
def bone(x, y, z, s=.4, c='#fff4e0', rot=30, rx=0):
    with at(x, y, z, s, ry=rot, rx=rx): tube([(-.5, 0, 0), (.5, 0, 0)], .15, c); [ball(a * .58, 0, b * .15, .21, c) for a in (-1, 1) for b in (-1, 1)]
def paw(x, y, z, s=.3, c='#fff', rot=0):
    with at(x, y, z, s, ry=rot): ball(0, 0, -.15, (.5, .15, .4), c); [ball(a, 0, b, (.18, .13, .23), c) for a, b in ((-.55, .3), (-.2, .58), (.2, .58), (.55, .3))]
def fish(x, y, z, s=.3, c='#ffb02e', flip=1):
    with at(x, y, z, (s * flip, s, s)): ball(0, 0, 0, (.7, .3, .45), c); plate([(.5, 0), (1.05, .4), (.95, 0), (1.05, -.4)], dark(c, .12), .04, .05); ball(-.4, -.24, .1, .1, '#1c1633')
def dice(x, y, z=0, s=.4, c='#fff', p='#2a2438', rz=25, rx=0):
    with at(x, y, z + s / 2, s, rz, rx):
        box(0, 0, -.5, 1, 1, 1, c, .12, rough=.25)
        for a, b in ((-.24, -.24), (.24, .24), (0, 0), (-.24, .24), (.24, -.24)): ball(a, -.5, b, (.09, .03, .09), p)
        ball(0, 0, .5, (.12, .12, .03), p); [ball(.5, a, a, (.03, .09, .09), p) for a in (-.22, .22)]
def key(x, y, z=0, s=.4, c='#fff', rz=0, rx=0):
    with at(x, y, z, s, rz, rx): cyl(0, 0, 0, .7, .55, c, .5, 4, .1, rz=45); cyl(0, 0, .54, .3, .02, lite(c, .4), b=0)
def screen(x, y, z=0, s=1, c='#23264a', g='#46e0ff'):
    with at(x, y, z, s): box(0, 0, .3, 1.7, .1, 1.05, c); box(0, -.05, .37, 1.55, .04, .91, g, .01, glow=.6); box(0, .05, 0, .16, .1, .35, c); box(0, 0, 0, .7, .4, .05, c)
def frame(x, y, z, w=.8, h=1, c='#c58b4e', art='#ffd9a8', ry=0):
    with at(x, y, z, 1, ry=ry): box(0, 0, -h / 2, w, .06, h, c, .03); box(0, -.03, -h / 2 + .09, w - .18, .04, h - .18, art, .005)
def window(x, y, z, w=1.3, h=1.7, c='#ffffff', sky='#8fd3ff', glow=.7):
    box(x, y, z - h / 2, w, .06, h, sky, 0, glow=glow)
    for d in (-1, 0, 1): box(x + d * w / 2, y - .06, z - h / 2 - .04, .09, .1, h + .08, c, .02); box(x, y - .06, z + d * h / 2 - .045, w, .1, .09, c, .02)
    box(x, y - .14, z - h / 2 - .12, w + .3, .3, .09, c, .02)
def arch(x, y, z=0, w=1.6, h=2.2, c='#fff', inside='#ffd9a8', glow=.3, t=.18):
    P = lambda q, zz: [(-w / 2 - q, zz), (w / 2 + q, zz)] + circle_pts(w / 2 + q, 0, h - w / 2, 0, 180, 32)
    with at(x, y, z): plate(P(t, 0), c, .1, .03); 
    with at(x, y - .1, z): plate(P(0, .0), inside, .04, .01, glow=glow)
def shelf(x, y, z, w=1.4, c='#c58b4e'): box(x, y, z, w, .5, .1, c, .02)
def umbrella(x, y, z=0, s=1, c='#ff5a6e', c2='#fff', rot=15):
    with at(x, y, z, s, ry=rot):
        cyl(0, 0, 0, .04, 1.9, '#fff')
        with at(0, 0, 1.5): 
            for i in range(8):
                a0, a1 = i * math.pi / 4, (i + 1) * math.pi / 4; V = [(0, 0, .5)]; F = []
                for j in range(1, 7):
                    for q in range(5): a = a0 + (a1 - a0) * q / 4; r = j / 6; V.append((r * math.cos(a), r * math.sin(a), .5 * (1 - r * r)))
                F += [(0, 1 + q, 2 + q) for q in range(4)] + [(1 + j * 5 + q, 1 + j * 5 + q + 5, 1 + j * 5 + q + 6, 1 + j * 5 + q + 1) for j in range(5) for q in range(4)]
                me = bpy.data.meshes.new('u'); me.from_pydata(V, [], F); _add(me, mat(c if i % 2 else c2))
def citrus(x, y, z, s=.5, c='#ff9f2e', rot=0, rx=0, rz=0):
    with at(x, y, z, s, rz, rx, rot):
        disc(0, 0, 0, 1, c, .06); disc(0, -.07, 0, .88, '#fff3d8', .03)
        for i in range(8):
            with at(0, -.12, 0, 1, ry=i * 45): plate([(.0, .12), (.26, .68), (0, .78), (-.26, .68)], lite(c, .12), .01, .02, rough=.25)
def cone_t(x, y, z=0, s=.5):
    with at(x, y, z, s): box(0, 0, 0, .9, .9, .1, '#ff7a2b', .03); [cyl(0, 0, h, r, .3, c, r2, b=0) for h, r, r2, c in ((.1, .34, .25, '#ff7a2b'), (.4, .25, .16, '#fff'), (.7, .16, .06, '#ff7a2b'))]
def sail(x, y, z=0, s=.5, c='#ff5a5f'):
    with at(x, y, z, s): plate([(-.7, .3), (.7, .3), (.45, 0), (-.45, 0)], c, .18, .04); cyl(0, 0, .3, .03, 1.2, '#7a4a2b'); 
    with at(x + .05 * s, y, z + .4 * s, s): plate([(.03, 0), (.7, 0), (.03, 1)], '#fff', .02, .01); plate([(-.12, .05), (-.55, .05), (-.12, .8)], '#ffe08a', .02, .01)
def butterfly(x, y, z, s=.25, c='#ffb02e', rot=15):
    with at(x, y, z, s, ry=rot): [ball(d * a, 0, b, (r, .05, r * 1.1), k) for d in (-1, 1) for a, b, r, k in ((.5, .35, .48, c), (.38, -.35, .32, lite(c)))]; ball(0, -.03, 0, (.1, .1, .55), '#33274d')
def lantern(x, y, z, s=.4, c='#ff5a4d'):
    with at(x, y, z, s): cyl(0, 0, .75, .02, 3, '#5a3b2b', b=0); ball(0, 0, 0, (.8, .8, .65), c, glow=.7); [cyl(0, 0, h, .35, .14, '#ffcf4a') for h in (.55, -.68)]; cyl(0, 0, -1.1, .05, .45, '#ffcf4a')
def model(id_, k=0, x=0, y=0, z=0, size=1, yaw=30, pitch=0, roll=0):
    """Another generator's model as a prop, size = its largest side seen from the front"""
    return subject(id_, k, yaw, pitch, roll, fit=(size, size), pos=(x, y, z))


# ---- the generator's own model ----
def _normals(P, size):
    """Smooth normals of a triangle soup"""
    q = np.round(P / size * 40000).astype(np.int64)
    _, inv = np.unique(q[:, 0] * (1 << 42) + q[:, 1] * (1 << 21) + q[:, 2], return_inverse=True)
    T = P.reshape(-1, 3, 3); fn = np.repeat(np.cross(T[:, 1] - T[:, 0], T[:, 2] - T[:, 0]), 3, 0)
    N = np.stack([np.bincount(inv.ravel(), fn[:, i]) for i in range(3)], 1)
    return (N / np.maximum(np.linalg.norm(N, axis=1, keepdims=True), 1e-12))[inv.ravel()].astype(np.float32)
def subject(id_, k=0, yaw=30, pitch=0, roll=0, fit=(2.7, 2.5), pos=(0, 0, 0), colors=None, hide=(), rough=.42, metal=0, center=False, move=None, backlit=None):   # backlit = (part, thinnest z, thickest z): lit from behind, thin plastic glows; move = {part: (dx, dy, dz)} in the generator's own mm
    f = f'{GEO}/{id_}.{k}'
    info = json.load(open(f + '.json'))
    P = np.fromfile(f + '.pos', np.float32).reshape(-1, 3); C = np.fromfile(f + '.col', np.uint8).reshape(-1, 3).astype(np.float32) / 255
    keep = np.ones(len(P), bool); n = 0; size = (P.max(0) - P.min(0)).max()
    for name, t in info['parts']:
        a, b = n, n + t * 3; n = b
        if name in hide: keep[a:b] = False; continue
        if move and name in move: P[a:b] += np.float32(move[name])
        # the animal kits let body parts share a surface; puff them up by a hair so that Cycles draws no dark seams there
        puff = 1 if name.startswith('leg') else 1.6 if name == 'head' else 2.2 if name in ('ears', 'tail') else 0
        if puff and any(p[0] == 'legFL' for p in info['parts']): P[a:b] += _normals(P[a:b], size) * size * .0022 * puff
        h = (colors or {}).get(name) or (colors or {}).get('*')
        if h:
            v = C[a:b].max(1, keepdims=True); C[a:b] = np.array(rgb(h)) * (.75 + .25 * v / max(v.max(), .01))
        if backlit and name == backlit[0]:
            t = np.clip((P[a:b, 2:3] - backlit[1]) / (backlit[2] - backlit[1]), 0, 1) ** 1.6
            C[a:b] = np.array(rgb('#ffe9a0')) * (1 - t) + np.array(rgb('#8a3f14')) * t
    P, C = P[keep], C[keep]
    P = np.stack([P[:, 0], -P[:, 2], P[:, 1]], 1)
    span = (P.max(0) - P.min(0)).max()
    M = Euler([math.radians(pitch), 0, 0]).to_matrix() @ Euler([0, 0, math.radians(-yaw)]).to_matrix()
    M = Euler([0, math.radians(roll), 0]).to_matrix() @ M
    P = P @ np.array(M).T
    lo, hi = P.min(0), P.max(0); d = hi - lo
    sc = min(fit[0] / d[0], fit[1] / d[2])
    P = (P - np.array([(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2 if center else lo[2]])) * sc + np.array(pos)
    q = np.round(P / (span * sc) * 40000).astype(np.int64)
    _, first, inv = np.unique(q[:, 0] * (1 << 42) + q[:, 1] * (1 << 21) + q[:, 2], return_index=True, return_inverse=True)
    F = inv.reshape(-1, 3); ok = (F[:, 0] != F[:, 1]) & (F[:, 1] != F[:, 2]) & (F[:, 0] != F[:, 2])
    F = F[ok]; C = C.reshape(-1, 3, 3)[ok].reshape(-1, 3); V = P[first]
    me = bpy.data.meshes.new('s')
    me.vertices.add(len(V)); me.vertices.foreach_set('co', V.astype(np.float32).ravel())
    me.loops.add(F.size); me.loops.foreach_set('vertex_index', F.astype(np.int32).ravel())
    me.polygons.add(len(F)); me.polygons.foreach_set('loop_start', np.arange(0, F.size, 3, dtype=np.int32))
    at_ = me.color_attributes.new('Col', 'BYTE_COLOR', 'CORNER'); at_.data.foreach_set('color_srgb', np.c_[C, np.ones(len(C))].astype(np.float32).ravel())
    me.update(calc_edges=True)
    m = bpy.data.materials.new('subject'); m.use_nodes = True; nt = m.node_tree; b = nt.nodes['Principled BSDF']
    v = nt.nodes.new('ShaderNodeVertexColor'); v.layer_name = 'Col'; nt.links.new(v.outputs[0], b.inputs['Base Color'])
    b.inputs['Roughness'].default_value = rough; b.inputs['Metallic'].default_value = metal
    if backlit: nt.links.new(v.outputs[0], b.inputs['Emission Color']); b.inputs['Emission Strength'].default_value = .8
    return _add(me, m)


# ---- floors and backdrop ----
def floor(c='#7fd18a', kind='plain', c2=None, z=0):
    c2 = c2 or dark(c, .12)
    if kind == 'water':
        def f(B, b):
            B.ops.create_grid(b, x_segments=90, y_segments=90, size=7)
            for v in b.verts: v.co.z = .05 * math.sin(v.co.x * 3 + v.co.y) + .04 * math.sin(v.co.y * 4 - v.co.x * 1.3)
        with at(0, 1.5, z): _add(_bm(f), mat(c, .12))
        return
    box(0, 2, z - .5, 16, 12.4, .5, c, 0, rough=.85)
    if kind == 'checker':
        for i in range(-7, 8):
            for j in range(-3, 10):
                if (i + j) % 2: box(i * .8, j * .8, z - .01, .8, .8, .014, c2, 0, rough=.35)
    elif kind == 'planks':
        for i in range(-9, 10): box(i * .62, 2, z - .02, .59, 12.4, .035, c2 if i % 2 else c, .012, rough=.6)
    elif kind == 'bumps':
        for i in range(9): hill(R.uniform(-3, 3), R.uniform(1.5, 5), z - .1, R.uniform(.7, 1.6), mix(c, c2, R.random()), .35)
    elif kind == 'rings':
        for i in range(6): cyl(0, 0, z - .02, 1.5 + (5 - i) * .75, .025 + (5 - i) * -.003 + .0, c2 if i % 2 else c, b=0)
    elif kind == 'stripes':
        for i in range(-6, 14): box(0, i * .9 - 2, z - .01, 16, .45, .014, c2, 0, rough=.6)
    elif kind == 'boardpath':
        for i in range(11): box(-2.2 + (i % 5) * 1.1 if i < 5 else -2.2 + (i - 5) * 1.0, -.75 if i < 5 else 1.9, z - .02, .85, .7, .06, ('#ff5a7a', '#4aa8ff', '#ffd23f', '#4cd97b', '#ffffff')[i % 5], .03)
    elif kind == 'tiles':
        for i in range(-6, 7):
            for j in range(-3, 8): box(i * 1.0, j * 1.0, z - .02, .95, .95, .035, mix(c, c2, R.random()), .02, rough=.3)


def backdrop(a, b, kind='plain', c=None, axis=None):
    """a = colour at the top, b = at the horizon, c = pattern colour"""
    N = 768; yy, xx = np.mgrid[0:N, 0:N]; u = (xx - N / 2) / (N / 2); v = (yy - N / 2) / (N / 2)   # v up
    t = np.clip((v + .45) / 1.1, 0, 1)[..., None]
    I = np.array(lin(b)) * (1 - t) + np.array(lin(a)) * t
    c = np.array(lin(c or lite(a, .12))); r = np.hypot(u, v); th = np.arctan2(v, u)
    soft = lambda x, w=.02: np.clip(x / w + .5, 0, 1)
    m = np.zeros((N, N))
    if kind == 'rays': m = soft(np.sin(th * 12), .06) * np.clip(r * 3, 0, 1)
    elif kind == 'dots': g = 9; w = np.hypot(((u * g + (np.floor(v * g) % 2) * .5) % 1) - .5, (v * g % 1) - .5); m = soft(.2 - w, .08)
    elif kind == 'stripes': m = soft(np.sin((u + v) * 15), .15)
    elif kind == 'vstripes': m = soft(np.sin(u * 24), .15)
    elif kind == 'rings': m = soft(np.sin(r * 22), .15)
    elif kind == 'checks': m = soft(np.sin(u * 16) * np.sin(v * 16), .08)
    elif kind == 'grid': m = np.maximum(soft(np.abs(np.sin(u * 14)) - .985, .02), soft(np.abs(np.sin(v * 14)) - .985, .02))
    elif kind == 'halo': m = np.clip(1.15 - r * 1.9, 0, 1) ** 1.3
    elif kind == 'disc': m = soft(.42 - r, .01)
    elif kind == 'waves': m = soft(np.sin(v * 26 + .8 * np.sin(u * 14)), .15)
    elif kind == 'spiral': m = soft(np.sin(th * 5 + r * 13), .1)
    elif kind == 'diamonds': m = soft(np.sin((u + v) * 13) * np.sin((u - v) * 13), .08)
    elif kind == 'scales': g = 7; w = v * g; row = np.floor(w); d = np.hypot(((u * g + (row % 2) * .5) % 1) - .5, (w % 1)); m = soft(np.abs(d - .52) * -1 + .06, .05)
    elif kind == 'bricks': g = 9; w = v * g; row = np.floor(w); m = np.maximum(soft(.07 - (w % 1), .04), soft(.035 - ((u * g / 2 + (row % 2) * .5) % 1), .02))
    elif kind == 'halftone': g = 14; w = np.hypot((u * g % 1) - .5, (v * g % 1) - .5); m = soft(np.clip(.42 - (v + 1) * .2, 0, .5) - w, .08)
    elif kind == 'tilesbg': m = np.maximum(soft(.04 - (u * 6 % 1), .02), soft(.04 - (v * 6 % 1), .02))
    elif kind == 'gingham': m = (np.sin(u * 20) > 0) * .5 + (np.sin(v * 20) > 0) * .5
    elif kind == 'zigzag': m = soft(np.sin(v * 24 + 2.2 * np.abs((u * 5 % 1) - .5) * 4), .15)
    elif kind == 'sunbeams': m = soft(np.sin(np.arctan2(v - .9, u - .9) * 26), .1)
    elif kind == 'denim': m = np.clip(np.sin((u + v) * 240) * .5 + .3, 0, 1)
    elif kind == 'aurora': m = np.clip(np.sin(u * 5 + 1.2 * np.sin(v * 4)) * 1.2 - np.abs(v - .5 - .15 * np.sin(u * 6)) * 1.6, 0, 1)
    elif kind == 'honey':
        g = 5.0; qx, qy = u * g, v * g; best = np.full((N, N), 9.); sec = best.copy()
        for i in range(-7, 8):
            for j in range(-8, 9):
                d = np.hypot(qx - (i + (j % 2) * .5), qy - j * .866); sec = np.where(d < best, best, np.minimum(sec, d)); best = np.minimum(best, d)
        m = soft(.1 - (sec - best), .04)
    m = m[..., None]; I = I * (1 - m) + c * m
    im = bpy.data.images.new('bg', N, N, float_buffer=True); im.colorspace_settings.name = 'Linear Rec.709'
    im.pixels.foreach_set(np.concatenate([I, np.ones((N, N, 1))], -1).astype(np.float32).ravel())
    m = bpy.data.materials.new('bg'); m.use_nodes = True; nt = m.node_tree; nt.nodes.clear()
    o = nt.nodes.new('ShaderNodeOutputMaterial'); e = nt.nodes.new('ShaderNodeEmission'); i = nt.nodes.new('ShaderNodeTexImage'); i.image = im; i.extension = 'EXTEND'
    nt.links.new(i.outputs[0], e.inputs[0]); nt.links.new(e.outputs[0], o.inputs[0])
    cam = bpy.context.scene.camera; D = 17
    S = 2 * D * math.tan(cam.data.angle / 2) * 1.04 / 2
    me = bpy.data.meshes.new('bg'); me.from_pydata([(-S, -S, -D), (S, -S, -D), (S, S, -D), (-S, S, -D)], [], [(0, 1, 2, 3)])
    uv = me.uv_layers.new(); uv.data.foreach_set('uv', [0, 0, 1, 0, 1, 1, 0, 1]); me.materials.append(m)
    ob = bpy.data.objects.new('bg', me); bpy.context.scene.collection.objects.link(ob); ob.matrix_world = cam.matrix_world
    ob.visible_shadow = False


def camera(elev=12, look=1.1, width=3.85, dist=9):
    sc = bpy.context.scene; c = bpy.data.cameras.new('c'); o = bpy.data.objects.new('c', c); sc.collection.objects.link(o); sc.camera = o
    c.angle = 2 * math.atan(width / 2 / dist); c.clip_end = 60
    e = math.radians(elev); T = Vector((0, 0, look)); p = T + Vector((0, -math.cos(e), math.sin(e))) * dist
    o.matrix_world = Matrix.Translation(p) @ (T - p).to_track_quat('-Z', 'Y').to_matrix().to_4x4()
    bpy.context.view_layer.update()


def light(rim='#ffd9f0', ambient='#dfe6ff', key=1, amb=.62, keyc='#fff3e2'):
    sc = bpy.context.scene
    def area(p, size, e, c):
        l = bpy.data.lights.new('l', 'AREA'); l.size = size; l.energy = e; l.color = lin(c); o = bpy.data.objects.new('l', l); sc.collection.objects.link(o)
        o.matrix_world = Matrix.Translation(p) @ (Vector((0, 0, 1)) - Vector(p)).to_track_quat('-Z', 'Y').to_matrix().to_4x4(); o.visible_camera = False
    area((-3.6, -5.2, 6.2), 2.6, 620 * key, keyc); area((3.8, 2.6, 4.2), 1.6, 330 * key, rim); area((4.5, -5, 1.8), 4, 90 * key, ambient)
    w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; b = w.node_tree.nodes['Background'].inputs; b[0].default_value = (*lin(ambient), 1); b[1].default_value = amb


def render(path, size=512, samples=48):
    sc = bpy.context.scene; sc.render.engine = 'CYCLES'; c = sc.cycles; c.device = 'CPU'; c.samples = samples; c.use_adaptive_sampling = True; c.adaptive_threshold = .03
    c.use_denoising = True; c.denoiser = 'OPENIMAGEDENOISE'; c.max_bounces = 5; c.diffuse_bounces = 2; c.glossy_bounces = 2; c.transparent_max_bounces = 6
    c.caustics_reflective = c.caustics_refractive = False; c.sample_clamp_indirect = 4
    sc.view_settings.view_transform = 'Khronos PBR Neutral'; sc.view_settings.look = 'None'
    sc.render.resolution_x = sc.render.resolution_y = size; sc.render.image_settings.file_format = 'PNG'; sc.render.filepath = path
    sc.render.threads_mode = 'FIXED'; sc.render.threads = int(os.environ.get('TILE_THREADS', 4))
    bpy.ops.render.render(write_still=True)


# The top edge of the picture is at z = 2.97 at every depth, so whatever floats in the sky is squeezed to stay below it.
def _sky(z): return z if z < 2.2 else 2.2 + (z - 2.2) * .42
def _low(f): return lambda x, y, z=0, *a, **k: f(x, y, _sky(z), *a, **k)
for _n in 'star heart disc moon cloud bolt note planet ufo rocket sun leaf butterfly balloon lantern frame citrus fish paw bone gear'.split(): globals()[_n] = _low(globals()[_n])
_bunting, _lights = bunting, lights
def bunting(z=3, *a, **k): _bunting(_sky(z) + .22, *a, **k)
def lights(z=3, *a, **k): _lights(_sky(z) + .2, *a, **k)
