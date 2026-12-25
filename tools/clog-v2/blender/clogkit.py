"""Blender helpers for the clog faceplates and clog charms (needs: pip install bpy numpy scipy scikit-image fast-simplification).

Models are built with the shape functions of tools/holiday/blender/kit.py: x right, y up, z towards the viewer, z = 0 is the print bed.
make() turns a model into its finished pieces, one closed surface per colour:
  - every piece is fused, then filled in below so that nothing leans out by more than about 40 degrees (it prints on its back with no supports),
  - pieces on top of the body only reach SHELL mm into it,
  - the body gets its seats (round recesses for the faceplate's eyes) and round openings in the underside. The page fills an opening with a
    snap socket or a hole of the exact size, so these stay the same in mm however the model is scaled.
"""
import math, os, sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../holiday/blender'))
import bpy  # first: it brings bmesh and mathutils
import bmesh
import numpy as np
from mathutils import Matrix, Vector
from mathutils.bvhtree import BVHTree
from skimage.measure import marching_cubes
from kit import *  # noqa: F401,F403  shapes: ball, lathe, rod, prism, box, puff, tf, move, scale, turn, bevel, melt, outlines ...

SHELL, SLOPE, RIM = 1.1, 0.8, 4.5  # RIM: radius of the opening in the back of a charm


# ---------------------------------------------------------------- shapes that kit.py does not have
def pillow(rx, ry, h, x=0, y=0, p=2.5, q=2.0, seg=72, rows=18):
    """A flattened head: p > 2 gives a flatter top and steeper sides, q > 2 a squarer outline."""
    v, f = [], []
    for k in range(-rows, rows + 1):
        a = k / rows * math.pi / 2; r = max(math.cos(a), 0.004) ** (2 / p); z = math.copysign(abs(math.sin(a)) ** (2 / p), a) if k else 0
        for i in range(seg):
            t = TAU * i / seg; c, s = math.cos(t), math.sin(t); w = (abs(c) ** q + abs(s) ** q) ** (-1 / q)
            v.append((x + rx * r * w * c, y + ry * r * w * s, h * z))
    n = 2 * rows + 1
    for k in range(n - 1):
        for i in range(seg):
            j = (i + 1) % seg; f.append([k * seg + i, k * seg + j, (k + 1) * seg + j, (k + 1) * seg + i])
    f.append(list(range(seg))[::-1]); f.append([(n - 1) * seg + i for i in range(seg)])
    return outward(obj(v, f))


def both(o): return [o, mirrored(o)]
def torus(R, r, x=0, y=0, z=0, a0=0, a1=360, n=40, sx=1, sy=1, sz=1):
    pts = [(R * math.cos(math.radians(a0 + (a1 - a0) * i / n)) * sx + x, R * math.sin(math.radians(a0 + (a1 - a0) * i / n)) * sy + y, z, r) for i in range(n + 1)]
    return tf(rod(pts, 14, 0), lambda a, b, c: (a, b, z + (c - z) * sz))
def tri(pts, h, back=0.0, r=3): return puff(smooth(rounded(pts, r), 3), h, back=back)
def rounded(pts, r, n=4):  # corners of a polygon rounded off
    out = []
    for i, p in enumerate(pts):
        p = Vector(p); a = Vector(pts[i - 1]) - p; b = Vector(pts[(i + 1) % len(pts)]) - p; ta = min(r, a.length * .45); tb = min(r, b.length * .45)
        A, B = p + a.normalized() * ta, p + b.normalized() * tb
        for k in range(n + 1): t = k / n; q = A * (1 - t) ** 2 + p * 2 * t * (1 - t) + B * t * t; out.append((q.x, q.y))
    return out
def flat(poly, z0, z1, bev=0.5): return prism(poly, z0, z1, bev, 2)
def petals(n, r0, r1, w, h, x=0, y=0, a0=90, z=0, tip=0.5):
    out = []
    for i in range(n):
        o = ball(0, 0, 0, 1); tf(o, lambda a, b, c: ((r0 + r1) / 2 + a * (r1 - r0) / 2, b * w / 2 * (1 + (tip - .5) * a), z + c * h)); out.append(move(turn(o, a0 + 360 * i / n), x, y))
    return out
def star_pts(n, R, r, rc, a0=90): return rounded(star(n, R, r, math.radians(a0)), rc)


class Skin:
    """The front surface of finished shapes: where things are put on."""
    def __init__(self, objs, lift=0.0):  # lift: thickness of a coloured skin that comes on top
        self.lift = lift
        me = bmesh.new()
        for o in objs: me.from_mesh(o.data)
        self.t = BVHTree.FromBMesh(me); me.free()
    def at(self, x, y):
        h = self.t.ray_cast(Vector((x, y, 500)), Vector((0, 0, -1)))
        return (h[0].z + self.lift, h[1]) if h[0] else (0.0, Vector((0, 0, 1)))
    def stick(self, o, x, y, sink=0.0, lean=1.0):  # an object made around 0, 0, 0 facing +z, laid on the surface
        z, n = self.at(x, y); n = Vector((n.x * lean, n.y * lean, max(n.z, .2))).normalized(); m = Matrix.Translation((x, y, z - sink)) @ Vector((0, 0, 1)).rotation_difference(n).to_matrix().to_4x4()
        for v in o.data.vertices: v.co = m @ v.co
        return o
    def line(self, pts, r, up=0.0, soft=5, seg=10):  # a line lying on the surface, half sunk in
        p = spline([(a, b) for a, b in pts], soft) if len(pts) > 2 else [tuple((1 - t) * a + t * b for a, b in zip(pts[0], pts[1])) for t in np.linspace(0, 1, 7)]
        r = r if callable(r) else (lambda t, r=r: r); n = len(p) - 1
        return rod([(a, b, self.at(a, b)[0] + up, r(i / n)) for i, (a, b) in enumerate(p)], seg, 0)
def bow(cx, cy, w, d, n=9): return [(cx + w * (2 * i / n - 1), cy - d * (1 - (2 * i / n - 1) ** 2)) for i in range(n + 1)]  # a smile: d deep (negative: a frown)


# ---------------------------------------------------------------- faces
MOODS = ['happy', 'sleepy', 'cheeky', 'love']
INK, WHITE, PINK, TONGUE = '#2b2f3f', '#ffffff', '#ff9db0', '#ff6f7d'


def mouth(kind, S, x, y, w, r, ink=INK):
    """kind: smile, small, open, grin, oh, frown, cat, wave. Returns pieces."""
    if kind == 'smile': return [('mouth', ink, [S.line(bow(x, y, w, w * .55), r)])]
    if kind == 'small': return [('mouth', ink, [S.line(bow(x, y, w * .55, w * .3), r)])]
    if kind == 'frown': return [('mouth', ink, [S.line(bow(x, y - w * .4, w * .7, -w * .38), r)])]
    if kind == 'cat': return [('mouth', ink, [S.line(bow(x - w * .42, y, w * .42, w * .42), r), S.line(bow(x + w * .42, y, w * .42, w * .42), r)])]
    if kind == 'oh': return [('mouth', ink, [S.stick(ball(0, 0, 0, w * .42, 1, 1.2, .35), x, y - w * .25)])]
    if kind == 'grin':
        o = S.stick(puff(smooth(rounded([(-w, 0), (w, 0), (w * .7, -w * .7), (0, -w * .95), (-w * .7, -w * .7)], w * .3), 3), r * 1.3, back=1.4), x, y, lean=.6)
        t = S.stick(puff(smooth(rounded([(-w * .8, -r * .7), (w * .8, -r * .7), (w * .74, -w * .3), (-w * .74, -w * .3)], w * .1), 2), r * 2.1, back=1.4), x, y, lean=.6)
        return [('mouth', ink, [o]), ('teeth', WHITE, [t])]
    o = S.stick(puff(smooth(rounded([(-w * .8, 0), (w * .8, 0), (w * .62, -w * .75), (0, -w * 1.1), (-w * .62, -w * .75)], w * .3), 3), r * 1.3, back=1.4), x, y, lean=.6)
    t = S.stick(ball(0, -w * .68, 0, w * .4, 1, .8, .4), x, y, -r * .75, .6)
    return [('mouth', ink, [o]), ('tongue', TONGUE, [t])]


def face(mood, S, x, y, gap, r, k=1.0, ink=INK, blush=PINK, low=0.0, shape='smile', cheeks=1.0, cheek=None):
    """Eyes, mouth and cheeks for a charm. gap: middle to eye, r: eye radius, low: how far the mouth sits below the eyes."""
    P, eye, shine = [], [], []; my = y - (low or r * 1.7); w = 0.42 * k
    def dot(s):
        eye.append(S.stick(ball(0, 0, 0, r, 1, 1.12, .55), x + s * gap, y, 0, .7))
        if ink == WHITE: shine.append(S.stick(ball(0, 0, 0, r * .55, 1, 1.1, 1.1), x + s * gap, y, 0, .7)); return
        shine.append(S.stick(ball(r * .3, r * .4, r * .43, r * .34, 1, 1, .6), x + s * gap, y, 0, .7)); shine.append(S.stick(ball(-r * .34, -r * .42, r * .42, r * .17, 1, 1, .6), x + s * gap, y, 0, .7))
    def lid(s, d): eye.append(S.line(bow(x + s * gap, y + (r * .3 if d > 0 else -r * .3), r * 1.05, r * .8 * d), w * 1.15))
    if mood == 'happy': dot(-1); dot(1)
    if mood == 'sleepy': lid(-1, 1); lid(1, 1)
    if mood == 'cheeky': dot(-1); lid(1, -1)
    if mood == 'love':
        for s in (-1, 1): eye.append(S.stick(puff(heart(r * 1.25, 28), r * .55, back=1.2), x + s * gap, y - r * .1, lean=.6))
    P.append(('eyes', '#e8364f' if mood == 'love' else ink, eye))
    if shine: P.append(('shine', INK if ink == WHITE else WHITE, shine))
    P += mouth({'happy': shape, 'sleepy': 'small', 'cheeky': 'open', 'love': 'open'}[mood], S, x, my, r * 1.15, w, ink)
    if cheeks: P.append(('cheeks', blush, [S.stick(ball(0, 0, 0, r * .85 * cheeks, 1.15, .8, .28), x + s * (cheek[0] if cheek else gap + r * 1.75), cheek[1] if cheek else y - r * 1.25) for s in (-1, 1)]))
    return P


# ---------------------------------------------------------------- from Blender objects to finished pieces
def fused(objs, voxel, soft):
    o = melt([copy(q) for q in objs], voxel, soft); return o


def lattice(o, org, n, c, lim):
    """Signed distances of a closed mesh on a grid, clipped to +-lim."""
    me = o.data; me.calc_loop_triangles(); m = len(me.vertices); V = np.empty(m * 3, np.float32); me.vertices.foreach_get('co', V); V = V.reshape(-1, 3)
    T = np.empty(len(me.loop_triangles) * 3, np.int32); me.loop_triangles.foreach_get('vertices', T); T = T.reshape(-1, 3)
    tree = BVHTree.FromPolygons(V.tolist(), T.tolist(), all_triangles=True); up = Vector((0, 0, 1))
    D = np.full((n[2], n[1], n[0]), lim, np.float32); inside = np.zeros(D.shape, bool); lo, hi = V.min(0), V.max(0)
    rng = [(max(0, int((lo[k] - org[k]) / c) - 1), min(n[k], int((hi[k] - org[k]) / c) + 3)) for k in range(3)]
    for j in range(*rng[1]):
        for i in range(*rng[0]):
            x, y = org[0] + i * c + 1.7e-4, org[1] + j * c + 2.3e-4; z = float(lo[2]) - 1; depth = 0; at = None
            while True:
                h = tree.ray_cast(Vector((x, y, z)), up)
                if h[0] is None: break
                if h[1].z < 0:
                    if depth == 0: at = h[0].z
                    depth += 1
                elif depth > 0:
                    depth -= 1
                    if depth == 0: inside[max(0, math.ceil((at - org[2]) / c)):max(0, math.floor((h[0].z - org[2]) / c) + 1), j, i] = True
                z = h[0].z + 1e-4
    pts = np.concatenate([V, V[T].mean(1)]); q = np.round((pts - org) / c).astype(int)[:, ::-1]; ok = ((q >= 0) & (q < np.array(D.shape))).all(1); near = np.zeros(D.shape, bool); near[tuple(q[ok].T)] = True
    from scipy.ndimage import binary_dilation
    near = binary_dilation(near, iterations=int(math.ceil(lim / c)) + 1)
    find = tree.find_nearest
    for k, j, i in np.argwhere(near):
        h = find((org[0] + i * c, org[1] + j * c, org[2] + k * c), lim)
        if h[0] is not None: D[k, j, i] = h[3]
    return np.where(inside, -D, D)


def propped(D, c, k0, slope=SLOPE):
    D = D.copy()
    for k in range(len(D) - 2, k0 - 1, -1): D[k] = np.minimum(D[k], D[k + 1] + c * slope)
    D[:k0] = D[k0]
    return D


def mesh_of(D, org, c, target):
    """The zero surface, cut flat at z = 0, thinned to about `target` triangles and closed."""
    import fast_simplification
    D = np.pad(D, 1, constant_values=9.0); D[0] = D[1]; e = .03 * c; D = np.where(np.abs(D) < e, np.where(D < 0, -e, e), D)  # no vertex sits right on a grid point
    if (D < 0).sum() < 4: return None
    v, f, *_ = marching_cubes(D, 0.0)
    v = v[:, ::-1] * c + np.array(org) - c
    bm = bmesh.new(); vs = [bm.verts.new(p) for p in v.tolist()]
    for t in f.tolist():
        try: bm.faces.new([vs[i] for i in t])
        except ValueError: pass
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    if (v[:, 2] < 0).any():
        bmesh.ops.bisect_plane(bm, geom=bm.verts[:] + bm.edges[:] + bm.faces[:], plane_co=(0, 0, 0), plane_no=(0, 0, 1), clear_inner=True, dist=c * .01)
    bmesh.ops.triangulate(bm, faces=bm.faces[:]); bm.verts.ensure_lookup_table(); bm.verts.index_update()
    v = np.array([p.co[:] for p in bm.verts], np.float32); f = np.array([[p.index for p in t.verts] for t in bm.faces], np.int32); bm.free()
    tries = [(int(target * k), g) for k, g in ((1, 7), (1, 5), (1.1, 6), (1.2, 7), (1.3, 5), (1.5, 6), (1.8, 4), (2.4, 5))] + [(len(f), 0)] if len(f) > target else [(len(f), 0)]
    for want, agg in tries:  # the thinner mesh must still be a clean closed surface
        a, b = (v, f) if not agg else fast_simplification.simplify(v, f, target_count=want, agg=agg)
        o = closed_flat(a, b, c)
        if os.environ.get('V'): print('        ', len(f), want, len(b), problems(o))
        if not problems(o): break
        if agg: bpy.data.objects.remove(o)
    if len(o.data.polygons) > target * 2.5:  # Blender's own thinning is slower to look right but keeps a closed surface closed
        q = modify(copy(o), 'DECIMATE', ratio=target * 1.3 / len(o.data.polygons)); bm = bmesh.new(); bm.from_mesh(q.data); bmesh.ops.triangulate(bm, faces=bm.faces[:]); bm.to_mesh(q.data); bm.free()
        if not problems(q):
            for v in q.data.vertices: v.co.z = max(v.co.z, 0)
            return q
    return o


def closed_flat(v, f, c):  # puts the open rim flat on the bed and closes it
    me = bpy.data.meshes.new('m'); me.from_pydata(np.asarray(v, float).tolist(), [], np.asarray(f).tolist()); me.update(); o = link(me)
    bm = bmesh.new(); bm.from_mesh(me)
    for q in bm.verts:
        if q.co.z < c * .3 and any(len(e.link_faces) == 1 for e in q.link_edges): q.co.z = 0
        if q.co.z < 0: q.co.z = 0
    bmesh.ops.dissolve_degenerate(bm, edges=bm.edges[:], dist=.0005)
    rim = [e for e in bm.edges if len(e.link_faces) == 1]
    if rim: bmesh.ops.triangle_fill(bm, edges=rim, use_beauty=True, use_dissolve=False, normal=(0, 0, -1))
    bmesh.ops.triangulate(bm, faces=bm.faces[:]); bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(me); bm.free()
    return o


def problems(o):
    bm = bmesh.new(); bm.from_mesh(o.data); n = sum(1 for e in bm.edges if len(e.link_faces) != 2); bm.free(); return n


def tube(x, y, r, z0, z1, n): return outward(obj([(x + r * math.cos(TAU * i / n), y + r * math.sin(TAU * i / n), z) for z in (z0, z1) for i in range(n)], [list(range(n))[::-1], [n + i for i in range(n)]] + [[i, (i + 1) % n, n + (i + 1) % n, n + i] for i in range(n)]))


def opened(o, x, y, r, z1):
    """Drills a 48-sided hole of radius r up from the bed to z1 and takes its walls away again. Leaves clean round rims."""
    cut(o, tube(x, y, r, -3, z1, 48))
    bm = bmesh.new(); bm.from_mesh(o.data)
    bad = [f for f in bm.faces if all(math.hypot(v.co.x - x, v.co.y - y) < r + .012 and v.co.z < z1 + .01 for v in f.verts)]
    bmesh.ops.delete(bm, geom=bad, context='FACES')
    bmesh.ops.delete(bm, geom=[v for v in bm.verts if not v.link_faces], context='VERTS'); bm.to_mesh(o.data); bm.free()
    return o


def make(parts, cell, voxel, soft=3, seats=(), holes=(), budget=None, clear=None, shell=SHELL):
    """parts: [(name, colour, objects, options)], the first one is the body. options: down: reaches straight down to the bed, soft, cells: finer grid, keep: triangles, over: mm, a drawn region that lies on the body as a skin.
    seats: (x, y, r, floor z); holes: (x, y, r, top z); clear: (x, y, r, z) keeps pieces out of the socket."""
    budget = budget or {}; out = []
    F = [(p[0], p[1], fused(p[2], (p[3] if len(p) > 3 else {}).get('voxel', voxel), (p[3] if len(p) > 3 else {}).get('soft', soft)), p[3] if len(p) > 3 else {}) for p in parts]
    F = [q for q in F if len(q[2].data.vertices)]
    hi0 = max(q.co.z for q in F[0][2].data.vertices)
    for i, (_, _, o, opt) in enumerate(F):
        if 'over' not in opt: hi0 = max(hi0, max(q.co.z for q in o.data.vertices))
    for i, (name, col, o, opt) in enumerate(F):
        v = np.array([q.co[:] for q in o.data.vertices]); c = cell * opt.get('fine', 1 if i == 0 else .75); a, b = v.min(0), v.max(0); b[2] = min(b[2], hi0 + 2); lim = max(2.2 * c, shell + 1.5 * c, *([max(p[3].get('over', 0) for p in F) + 2 * c] if i == 0 else [0]))
        org = np.array([a[0] - 3 * c, a[1] - 3 * c, -3 * c]); n = [int((b[0] - org[0]) / c) + 5, int((b[1] - org[1]) / c) + 5, int((b[2] + 3 * c) / c) + 5]
        D = propped(lattice(o, org, n, c, lim), c, 3, 0 if opt.get('down') else SLOPE)
        if i:
            B = body_field(bodyD, borg, bc, org, n, c)
            if 'over' in opt: D = np.maximum(D, B - opt['over'])  # a coloured skin that follows the body
            D = np.maximum(D, -(B + shell))
        if i and clear:
            Z, Y, X = np.meshgrid(*[np.arange(n[k]) * c + org[k] for k in (2, 1, 0)], indexing='ij'); D = np.maximum(D, -np.maximum(np.hypot(X - clear[0], Y - clear[1]) - clear[2], Z - clear[3]))
        if i == 0: bodyD, borg, bc = D, org, c
        m = mesh_of(D, org, c, opt.get('keep', budget.get(name, 2600 if i == 0 else 700)))
        if m is None: print('   empty piece', name); continue
        for x, y, r, z in seats: cut(m, tube(x, y, r - (.07 if i else 0), z, 200, 72))  # skins reach a hair further in, so the two walls never lie on each other
        if i == 0:
            for h in holes: opened(m, *h)
        bad = problems(m)
        if i and bad: print('   ', name, 'open edges', bad)
        out.append((name, col, m))
        if os.environ.get('V'): print('      ', name, len(m.data.polygons))
    return out


def body_field(D, borg, bc, org, n, c):  # the body's distances looked up on another grid
    from scipy.ndimage import map_coordinates
    k, j, i = np.meshgrid(*[(np.arange(n[a]) * c + org[a] - borg[a]) / bc for a in (2, 1, 0)], indexing='ij')
    return map_coordinates(D, [k, j, i], order=1, mode='constant', cval=9.0)


def border(P, at, grow=1.7, T=4.4):
    """A plate with the outline of the charm, `grow` mm wider."""
    from scipy.ndimage import distance_transform_edt
    pts = np.concatenate([np.array([v.co[:2] for v in o.data.vertices]) for n, _, o in P if '@' not in n]); c = .2; lo = pts.min(0) - 4; n = np.ceil((pts.max(0) + 4 - lo) / c).astype(int) + 1; I = np.zeros(n[::-1], bool)
    for nme, _, o in P:
        if '@' in nme: continue
        o.data.calc_loop_triangles(); V = np.array([v.co[:2] for v in o.data.vertices])
        for t in o.data.loop_triangles:
            a, b, d = (V[list(t.vertices)] - lo) / c; x0, y0 = np.floor(np.minimum(np.minimum(a, b), d)).astype(int); x1, y1 = np.ceil(np.maximum(np.maximum(a, b), d)).astype(int) + 1
            X, Y = np.meshgrid(np.arange(x0, x1), np.arange(y0, y1)); det = (b[0] - a[0]) * (d[1] - a[1]) - (b[1] - a[1]) * (d[0] - a[0])
            if abs(det) < 1e-9: continue
            u = ((X - a[0]) * (d[1] - a[1]) - (Y - a[1]) * (d[0] - a[0])) / det; w = ((b[0] - a[0]) * (Y - a[1]) - (b[1] - a[1]) * (X - a[0])) / det; I[y0:y1, x0:x1] |= (u >= -.01) & (w >= -.01) & (u + w <= 1.01)
    yy, xx = np.mgrid[0:n[1], 0:n[0]]; I |= np.hypot(xx * c + lo[0] - at[0], yy * c + lo[1] - at[1]) < 6
    from scipy.ndimage import binary_fill_holes
    I = binary_fill_holes(I); g = grow + 1.6; I = distance_transform_edt(~I) * c < g; I = binary_fill_holes(I); d = away(I, c, 3) + 1.6  # out and back in: soft inner corners
    m = slab(d, lo, c, T, .7, 700); opened(m, at[0], at[1], RIM, 1.2)
    return packed_mesh(m, [(at[0], at[1], RIM, 0)])


def away(I, c, soft):  # distances to the edge of a picture, mm
    from scipy.ndimage import distance_transform_edt, gaussian_filter
    return gaussian_filter((distance_transform_edt(~I) - distance_transform_edt(I)) * c, soft)


def slab(d, lo, c, T, r, keep):  # a flat shape given by distances, T mm thick with a round top edge
    D = np.empty((int(T / c) + 8, *d.shape), np.float32)
    for k in range(len(D)): a, b = d + r, max((k - 3) * c - T + r, -9); D[k] = np.minimum(np.maximum(a, b), 0) + np.hypot(np.maximum(a, 0), max(b, 0)) - r
    return mesh_of(D, [lo[0], lo[1], -3 * c], c, keep)


def picture(loops, c, pad=5):  # outlines drawn on a grid
    from matplotlib.path import Path
    a = np.concatenate([np.array(q) for q in loops]); lo = a.min(0) - pad; m = np.ceil((a.max(0) - a.min(0) + 2 * pad) / c).astype(int); yy, xx = np.mgrid[0:m[1], 0:m[0]]; pts = np.stack([xx.ravel() * c + lo[0], yy.ravel() * c + lo[1]], 1); w = np.zeros(len(pts), int)
    for q in loops: w += (1 if sum(q[i - 1][0] * q[i][1] - q[i][0] * q[i - 1][1] for i in range(len(q))) > 0 else -1) * Path(q).contains_points(pts)
    return (w != 0).reshape(m[::-1]), lo


# ---------------------------------------------------------------- packing
Q = 100  # 1/100 mm


def packed_mesh(o, holes=()):
    """Vertices and triangles as zigzag bytes. Returns {n, t, v, r: rims as [x, y, r, z, [vertex numbers going round]]}."""
    me = o.data; bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.triangulate(bm, faces=bm.faces[:]); bm.verts.index_update()
    V = np.array([v.co[:] for v in bm.verts]); T = [[v.index for v in f.verts] for f in bm.faces]
    rim = {v.index for e in bm.edges if len(e.link_faces) == 1 for v in e.verts}; bad = sum(1 for e in bm.edges if len(e.link_faces) > 2); bm.free()
    q = np.round(V * Q).astype(int); seen = {}
    steps = sorted([(i, j, k) for i in range(-3, 4) for j in range(-3, 4) for k in range(0, 4)], key=lambda t: t[0] ** 2 + t[1] ** 2 + t[2] ** 2)
    for i in sorted(range(len(q)), key=lambda i: i not in rim):
        for s in steps:
            t = (q[i][0] + s[0], q[i][1] + s[1], q[i][2] + s[2])
            if t not in seen: break
        seen[t] = i; q[i] = t
    # triangles in a walk over the surface, vertices numbered by first use
    near = {}
    for a, t in enumerate(T):
        for v in t: near.setdefault(v, []).append(a)
    done = [False] * len(T); num, order, tris = {}, [], []
    for s in range(len(T)):
        stack = [s]
        while stack:
            a = stack.pop()
            if done[a]: continue
            done[a] = True; t = T[a]
            k = max(range(3), key=lambda k: num.get(t[k], 1e9)); t = t[k:] + t[:k]
            for v in t:
                if v not in num: num[v] = len(order); order.append(v)
            tris.append([num[v] for v in t])
            stack += [b for v in t for b in near[v] if not done[b]][-8:]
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
    rims = []
    for x, y, r, z1 in holes:
        for zz in sorted({round(float(V[i][2]), 2) for i in rim if abs(math.hypot(V[i][0] - x, V[i][1] - y) - r) < .02}):
            ids = [i for i in rim if abs(math.hypot(V[i][0] - x, V[i][1] - y) - r) < .02 and abs(V[i][2] - zz) < .02]
            ids.sort(key=lambda i: math.atan2(V[i][1] - y, V[i][0] - x)); rims.append([round(x, 3), round(y, 3), r, zz, [num[i] for i in ids]])
    used = {i for r in rims for i in r[4]}
    if len(used) != len(rim) or bad: print('    rims', len(used), 'of', len(rim), 'open points; bad edges', bad)
    d = dict(n=len(order), t=len(tris), v=base64.b64encode(bytes(data)).decode())
    if rims: d['r'] = rims
    return d
