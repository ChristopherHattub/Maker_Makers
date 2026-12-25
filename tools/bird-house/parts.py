# Bird House parts, modelled in Blender. Run: python3 tools/bird-house/parts.py   (needs `pip install bpy`, Blender as a Python module)
# Writes programs/shared/parts-bird-house.js: every part as closed coloured shells, packed small.
#
# Coordinates are the generator's own (x right, y up, z out of the wall, millimetres), not Blender's z-up.
#   wall parts   the wall face is z = 0; parts start at z = BACK, inside the wall
#   stand parts  stand on y = 0 (a roof, a terrace or the garden); the builder stretches the lowest points down to the surface
# Printing rule: no undersides flatter than 45 degrees. Reliefs get there with `lean` (they shift up as they come out),
# deep parts with corbels, round bodies with drop() (a ball on a 45 degree cone).
import bpy, bmesh, math, json, base64, os, sys, struct
from mathutils import Vector, Matrix, noise

BACK = -1.3
TAU = math.pi * 2
HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, '..', '..', 'programs', 'shared', 'parts-bird-house.js')

WHITE, CREAM, YELLOW, GOLD, ORANGE, RED, PINK, PURPLE = '#fbf7ee', '#f3e3c3', '#ffd84d', '#e9b13b', '#f58a3c', '#e2504a', '#f59ab8', '#a884dd'
BLUE, SKY, MINT, GREEN, LEAF, BROWN, DARK, GREY, STONE = '#4f86d9', '#9fd6f2', '#9fdcc0', '#5aa457', '#7cc05f', '#8a5a3a', '#3a3340', '#9aa3ad', '#c9c3b8'

# ---------------------------------------------------------------- mesh helpers
def clear():
    bpy.ops.wm.read_factory_settings(use_empty=True)

def obj(verts, faces):
    me = bpy.data.meshes.new('m')
    me.from_pydata([Vector(v) for v in verts], [], faces)
    me.update()
    o = bpy.data.objects.new('m', me)
    bpy.context.scene.collection.objects.link(o)
    return o

def modify(o, kind, **kw):
    m = o.modifiers.new('x', kind)
    for k, v in kw.items(): setattr(m, k, v)
    dg = bpy.context.evaluated_depsgraph_get()
    me = bpy.data.meshes.new_from_object(o.evaluated_get(dg))
    o.modifiers.clear()
    o.data = me
    return o

def fix_normals(o):
    bm = bmesh.new(); bm.from_mesh(o.data)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    if bm.calc_volume(signed=True) < 0:
        bmesh.ops.reverse_faces(bm, faces=bm.faces)
    bm.to_mesh(o.data); bm.free()
    return o

def bevel(o, w, seg=2, angle=40):
    if w <= 0: return o
    fix_normals(o)
    return modify(o, 'BEVEL', width=w, segments=seg, limit_method='ANGLE', angle_limit=math.radians(angle), use_clamp_overlap=True)

def tf(o, fn):
    for v in o.data.vertices: v.co = Vector(fn(*v.co))
    return o

def turn(o, deg, axis='Z', about=(0, 0, 0)):
    m = Matrix.Translation(about) @ Matrix.Rotation(math.radians(deg), 4, axis) @ Matrix.Translation([-a for a in about])
    for v in o.data.vertices: v.co = m @ v.co
    return o

def move(o, x=0, y=0, z=0): return tf(o, lambda a, b, c: (a + x, b + y, c + z))

# ---------------------------------------------------------------- solids
def prism(poly, z0, z1, bev=0.5, seg=2):          # a flat outline (x, y) pushed out from z0 to z1
    n = len(poly)
    v = [(p[0], p[1], z0) for p in poly] + [(p[0], p[1], z1) for p in poly]
    f = [list(range(n))[::-1], [n + i for i in range(n)]] + [[i, (i + 1) % n, n + (i + 1) % n, n + i] for i in range(n)]
    return bevel(obj(v, f), bev, seg)

def side(poly, x0, x1, bev=0.4, seg=2):           # an outline given as (z, y), pushed sideways from x0 to x1
    n = len(poly)
    v = [(x0, p[1], p[0]) for p in poly] + [(x1, p[1], p[0]) for p in poly]
    f = [list(range(n)), [n + i for i in range(n)][::-1]] + [[i, n + i, n + (i + 1) % n, (i + 1) % n] for i in range(n)]
    return bevel(obj(v, f), bev, seg)

def box(x0, y0, z0, x1, y1, z1, bev=0.4, seg=2):
    return prism([(x0, y0), (x1, y0), (x1, y1), (x0, y1)], z0, z1, bev, seg)

def ring(outer, inner, z0, z1, bev=0.4):          # a frame: two outlines with the same number of points
    n = len(outer)
    v = [(p[0], p[1], z) for z in (z0, z1) for loop in (outer, inner) for p in loop]
    f = []
    for i in range(n):
        j = (i + 1) % n
        a, b, c, d = 0, n, 2 * n, 3 * n           # outer back, inner back, outer front, inner front
        f += [[a + i, a + j, c + j, c + i], [b + j, b + i, d + i, d + j], [c + i, c + j, d + j, d + i], [a + j, a + i, b + i, b + j]]
    return bevel(obj(v, f), bev, 2)

def lathe(prof, seg=20, sx=1, sz=1, at=(0, 0, 0)):  # (radius, y) from bottom to top, closed at both ends
    v, f = [], []
    for r, y in prof:
        for i in range(seg):
            a = TAU * i / seg
            v.append((at[0] + sx * max(r, 0.02) * math.cos(a), at[1] + y, at[2] + sz * max(r, 0.02) * math.sin(a)))
    for k in range(len(prof) - 1):
        for i in range(seg):
            j = (i + 1) % seg
            f.append([k * seg + i, k * seg + j, (k + 1) * seg + j, (k + 1) * seg + i])
    f.append(list(range(seg))[::-1]); f.append([(len(prof) - 1) * seg + i for i in range(seg)])
    return fix_normals(obj(v, f))

def ball(x, y, z, r, sy=1, sz=1, seg=14, rows=9):
    return lathe([(r * math.sin(math.pi * k / rows), -r * sy * math.cos(math.pi * k / rows)) for k in range(rows + 1)], seg, 1, sz, (x, y, z))

def drop(x, y, z, r, sy=1, sz=1, seg=14, rows=8, low=None):   # a ball that narrows to a point at 45 degrees below, so it can stand in the air
    t = math.pi * 0.25
    p = [(0, -r * 1.36)] if low is None else [(max(0.3, r * 1.41 + low), low)]
    p += [(r * math.sin(a), -r * math.cos(a)) for a in [t + (math.pi - t) * k / rows for k in range(rows + 1)]]
    return lathe([(a, b * (sy if b > 0 else 1)) for a, b in p], seg, 1, sz, (x, y, z))

def rod(path, r, seg=8, r1=None):                 # a tube along points, thinning from r to r1
    r1 = r if r1 is None else r1
    pts = [Vector(p) for p in path]; v, f = [], []; up = Vector((0.13, 0.31, 0.94)).normalized(); n = len(pts)
    for k, p in enumerate(pts):
        d = (pts[min(k + 1, n - 1)] - pts[max(k - 1, 0)]).normalized()
        a = d.cross(up)
        if a.length < 0.05: a = d.cross(Vector((1, 0, 0)))
        a.normalize(); b = d.cross(a); rr = r + (r1 - r) * k / max(1, n - 1)
        for i in range(seg):
            t = TAU * i / seg; v.append(p + a * (rr * math.cos(t)) + b * (rr * math.sin(t)))
        up = b.cross(d) if False else up
    for k in range(n - 1):
        for i in range(seg):
            j = (i + 1) % seg; f.append([k * seg + i, k * seg + j, (k + 1) * seg + j, (k + 1) * seg + i])
    f.append(list(range(seg))[::-1]); f.append([(n - 1) * seg + i for i in range(seg)])
    return fix_normals(obj(v, f))

def melt(objs, voxel=0.45, smooth=6, tris=900, flat=None):  # sculpt: fuse shells into one soft surface (voxel remesh, smooth, decimate)
    bm = bmesh.new()
    for o in objs: bm.from_mesh(o.data)
    me = bpy.data.meshes.new('melt'); bm.to_mesh(me); bm.free()
    o = bpy.data.objects.new('melt', me); bpy.context.scene.collection.objects.link(o)
    modify(o, 'REMESH', mode='VOXEL', voxel_size=voxel)
    if smooth: modify(o, 'SMOOTH', factor=0.5, iterations=smooth)
    if flat is not None: tf(o, lambda x, y, z: (x, max(y, flat), z))
    n = len(o.data.polygons) * 2
    if n > tris: modify(o, 'DECIMATE', ratio=tris / n)
    return o

def hollow(o, cutter):
    m = o.modifiers.new('b', 'BOOLEAN'); m.operation = 'DIFFERENCE'; m.object = cutter; m.solver = 'EXACT'
    dg = bpy.context.evaluated_depsgraph_get(); me = bpy.data.meshes.new_from_object(o.evaluated_get(dg)); o.modifiers.clear(); o.data = me
    return o

def lean(objs, k=1.0):                             # only some of a part's reliefs need to lean
    for o in objs: tf(o, lambda x, y, z: (x, y + max(0, z) * k, z))
    return objs

def words(text, size, z0, z1, cx=0, cy=0):
    cu = bpy.data.curves.new('t', 'FONT'); cu.body = text; cu.size = size; cu.align_x = 'CENTER'; cu.align_y = 'CENTER'
    cu.extrude = (z1 - z0) / 2; cu.offset = size * (0.0 if 'M' in text else 0.02); cu.resolution_u = 3   # a swollen M crosses itself
    o = bpy.data.objects.new('t', cu); bpy.context.scene.collection.objects.link(o)
    me = bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get()))
    q = bpy.data.objects.new('tm', me); bpy.context.scene.collection.objects.link(q)
    bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=0.004); bm.to_mesh(me); bm.free()
    return move(q, cx, cy, (z0 + z1) / 2)

# ---------------------------------------------------------------- outlines
def circle(r, n=28, x=0, y=0, ry=None): return [(x + r * math.cos(TAU * i / n), y + (ry or r) * math.sin(TAU * i / n)) for i in range(n)]
def arch(w, h, n=12, x=0, y=0):                   # flat bottom at y, round top
    r = w / 2
    return [(x - r, y), (x + r, y)] + [(x + r * math.cos(math.pi * i / n), y + h - r + r * math.sin(math.pi * i / n)) for i in range(n + 1)]
def star(n, r0, r1, a0=math.pi / 2): return [((r0 if i % 2 == 0 else r1) * math.cos(a0 + math.pi * i / n), (r0 if i % 2 == 0 else r1) * math.sin(a0 + math.pi * i / n)) for i in range(2 * n)]
def heart(k, n=36):
    out = []
    for i in range(n):
        t = TAU * i / n
        out.append((k * 16 * math.sin(t) ** 3 / 16, k * (13 * math.cos(t) - 5 * math.cos(2 * t) - 2 * math.cos(3 * t) - math.cos(4 * t) + 2.5) / 16))
    return out[::-1]
def leaf(l, w, n=6):
    top = [(l * i / n, w / 2 * math.sin(math.pi * (i / n) ** 0.8)) for i in range(n + 1)]
    return top + [(x, -y) for x, y in top[1:-1][::-1]]
def place(poly, x, y, deg=0):
    c, s = math.cos(math.radians(deg)), math.sin(math.radians(deg))
    return [(x + a * c - b * s, y + a * s + b * c) for a, b in poly]

def petals(x, y, z, r, n=6, deg=0, thick=1.4, w=0.62):   # flower head facing +z
    return [prism(place(leaf(r, r * w), x, y, deg + 360 * i / n), z - 1.2 - 0.03 * (i % 3), z + thick - 0.03 * i, 0.3, 1) for i in range(n)]

def bricks(w, h, d, bw, bh, z, gap=0.8):          # running bond on the four sides of a w x d block
    out = []; rows = int(h / bh)
    for k in range(rows):
        y0 = k * bh + gap / 2; y1 = y0 + bh - gap
        for s in range(4):
            span = w if s % 2 == 0 else d; other = d if s % 2 == 0 else w
            m = max(1, round(span / bw)); step = span / m; x = -span / 2 - (step / 2 if (k + s) % 2 else 0)
            while x < span / 2 - 0.2:
                a = max(x + gap / 2, -span / 2 + 0.05); b = min(x + step - gap / 2, span / 2 - 0.05); x += step
                if b - a < 1: continue
                o = box(a, y0, other / 2 - 1, b, y1, other / 2 + 0.55, 0.25, 1)
                turn(o, 90 * s, 'Y'); move(o, 0, z, 0); out.append(o)
    return out

# ---------------------------------------------------------------- the catalogue
PARTS = []
def part(pid, name, cat, on, groups, lean=0.0, size=None, note=None):
    """groups: [(colour, [objects])]; the first group is the one the colour dots change."""
    PARTS.append(dict(id=pid, name=name, cat=cat, on=on, groups=groups, lean=lean))

def windows():
    def cross(w, h, y0, t=1.5, z=2.0): return [box(-t / 2, y0, 0, t / 2, y0 + h, z, 0.3, 1), box(-w / 2, y0 + h * 0.52, 0, w / 2, y0 + h * 0.52 + t, z - 0.02, 0.3, 1)]
    def frame(w, h, y0, t=2.2, z=2.6): return ring([(-w / 2 - t, y0 - t), (w / 2 + t, y0 - t), (w / 2 + t, y0 + h + t), (-w / 2 - t, y0 + h + t)], [(-w / 2, y0), (w / 2, y0), (w / 2, y0 + h), (-w / 2, y0 + h)], BACK, z)
    def pane(w, h, y0): return box(-w / 2 - 0.6, y0 - 0.6, BACK + 0.1, w / 2 + 0.6, y0 + h + 0.6, 0.9, 0, 1)
    def sill(w, y0, z=4.4, h=2): return side([(BACK, y0 - h - z), (0, y0 - h - z + 0.4), (z, y0 - h), (z, y0), (BACK, y0)], -w / 2, w / 2, 0.35, 1)

    part('win_cottage', 'Cottage window', 'windows', 'wall', [(WHITE, [frame(12, 14, -7)] + cross(12, 14, -7) + [sill(19, -8.6)]), (SKY, [pane(12, 14, -7)])], 1.16)

    sh = []
    for s in (-1, 1):
        x = s * 12.6
        sh.append(box(x - 3.9, -9.2, BACK, x + 3.9, 9.2, 1.7, 0.4, 1))
        for k in range(5): sh.append(box(x - 2.7, -7.6 + k * 3.2, 0, x + 2.7, -5.4 + k * 3.2, 2.6, 0.5, 1))
    part('win_shutter', 'Shuttered window', 'windows', 'wall', [(GREEN, sh), (WHITE, [frame(12, 14, -7)] + cross(12, 14, -7)), (SKY, [pane(12, 14, -7)])], 1.35)

    part('win_round', 'Porthole', 'windows', 'wall', [(GOLD, [ring(circle(9.6, 32), circle(6.8, 32), BACK, 3.0, 0.7)] + [drop(8.2 * math.cos(TAU * i / 8 + 0.39), 8.2 * math.sin(TAU * i / 8 + 0.39), 2.6, 0.95, seg=8, rows=4) for i in range(8)]),
        (SKY, [prism(circle(7.4, 28), BACK + 0.1, 1.0, 0)]), (WHITE, [turn(box(-0.6, -7, 0, 0.6, 7, 1.7, 0.2, 1), 45), turn(box(-0.6, -7, 0, 0.6, 7, 1.68, 0.2, 1), -45)])], 1.16)

    out, inn = arch(17, 23, 14, 0, -11), arch(12.4, 18.6, 14, 0, -8.9)
    fl = []; gl = []
    for i in range(6):
        x = -7.6 + 3.05 * i; h = 2.2 + 1.2 * (i % 2)
        fl.append(drop(x, -9.4 + h + 1.2, 4.7, 1.65, 0.8, seg=9, rows=4, low=-5.0)); gl.append(drop(x + 1.4, -9.2, 4.2, 2.0, 0.9, seg=8, rows=4))
    trough = side([(BACK, -21.6), (0, -21.2), (7.2, -12.6), (7.6, -9.6), (BACK, -9.6)], -10, 10, 0.6, 2)
    part('win_flower', 'Flower-box window', 'windows', 'wall', [(PINK, fl), (WHITE, lean([ring(out, inn, BACK, 2.6)] + cross(12.6, 12.5, -8.6))), (SKY, lean([prism(arch(13.4, 19.4, 12, 0, -9.3), BACK + 0.1, 0.9, 0)])), (BROWN, [trough]), (GREEN, gl)], 0.0)

    gable = [(-8.5, -9), (8.5, -9), (8.5, 4), (0, 13), (-8.5, 4)]; gin = [(-6, -6.6), (6, -6.6), (6, 3), (0, 9.4), (-6, 3)]
    bars = [box(-6, -6.6 + 4.6 * k, 0, 6, -5.6 + 4.6 * k, 1.9, 0.2, 1) for k in (1, 2)] + [box(x - 0.5, -6.6, 0, x + 0.5, 6.5, 1.94, 0.2, 1) for x in (-2.1, 2.1)]
    part('win_chapel', 'Chapel window', 'windows', 'wall', [(STONE, [ring(gable, gin, BACK, 2.8, 0.6)] + bars + [sill(20, -8.4, 3.6)]), (YELLOW, [prism([(-6.6, -7.2), (6.6, -7.2), (6.6, 3.2), (0, 10.2), (-6.6, 3.2)], BACK + 0.1, 1, 0)])], 1.16)

def doors():
    planks = []
    for i in range(5):
        x = -8 + 3.2 * i; top = -15 + 24 + math.sqrt(max(0, 8.4 ** 2 - min(abs(x), abs(x + 3.2)) ** 2)) - (0 if i == 2 else 0.7)
        planks.append(box(x + 0.15, -15, BACK, x + 3.05, top, 1.9, 0.45, 1))
    hinge = [box(-7.6, y, 0.5, -1.6, y + 1.7, 2.9, 0.4, 1) for y in (-10, 4)]
    part('door_cottage', 'Cottage door', 'doors', 'wall', [(GREEN, planks), (STONE, [ring(arch(22, 28.4, 16, 0, -15), arch(16.6, 23.6, 16, 0, -13.0), BACK, 2.8, 0.7), side([(BACK, -17.6), (4.6, -17.6), (4.6, -14.6), (BACK, -14.6)], -12, 12, 0.5)]),
        (DARK, hinge), (GOLD, [drop(5.2, -3.2, 2.5, 1.35, seg=10, rows=5)])], 1.16)

    d = [box(-12, -15, BACK, -0.35, 8, 1.4, 0.3, 1), box(0.35, -15, BACK, 12, 8, 1.4, 0.3, 1)]
    tr = [ring([(-13.6, -16.4), (13.6, -16.4), (13.6, 9.6), (-13.6, 9.6)], [(-11.6, -14.4), (11.6, -14.4), (11.6, 7.6), (-11.6, 7.6)], BACK, 2.7), box(-1.2, -15, 0, 1.2, 8, 2.68, 0.3, 1)]
    for s in (-1, 1):
        a, b = (s * 1.4, -14.2), (s * 11.6, 7.4)
        for p, q in ((a, b), ((b[0], a[1]), (a[0], b[1]))):
            L = math.hypot(q[0] - p[0], q[1] - p[1]); an = math.degrees(math.atan2(q[1] - p[1], q[0] - p[0]))
            tr.append(prism(place([(0, -0.9), (L, -0.9), (L, 0.9), (0, 0.9)], p[0], p[1], an), 0, 2.4 + 0.02 * s, 0.3, 1))
    part('door_barn', 'Barn doors', 'doors', 'wall', [(RED, d), (WHITE, tr)], 1.35)

    st = [prism(circle(12.4, 40), BACK, 1.8, 0.5)]
    rim = [ring(circle(15, 40), circle(11.8, 40), BACK, 3, 0.8)]
    lines = [box(-11 + 4.4 * i - 0.35, -math.sqrt(11.6 ** 2 - (-11 + 4.4 * i) ** 2), 1, -11 + 4.4 * i + 0.35, math.sqrt(11.6 ** 2 - (-11 + 4.4 * i) ** 2), 2.3, 0.15, 1) for i in range(1, 5)]
    part('door_hobbit', 'Round door', 'doors', 'wall', [(YELLOW, st), (BROWN, rim + lines), (GOLD, [drop(0, 0, 2.6, 1.8, seg=12, rows=5)])], 1.16)

def extras():
    # perches
    part('perch', 'Perch', 'perches', 'wall', [(BROWN, [rod([(0, 0, BACK), (0, 0.6, 6), (0, 1.2, 17)], 2.1, 12, 1.9), drop(0, 1.2, 17, 2.7, seg=12, rows=6), side([(BACK, -16), (0, -15.6), (16.5, 0), (BACK, 1)], -1.0, 1.0, 0.25, 1)])])
    lf = [prism(place(leaf(6.5, 3.6), 0, 0, 0), -0.6, 0.6, 0.2, 1) for _ in range(3)]
    for o, (x, y, z, a, b) in zip(lf, ((0.5, 8, 7.5, 40, -20), (-0.5, 12, 11, 140, 15), (0.5, 17.5, 15, 60, 0))): turn(o, a); turn(o, b, 'Y'); move(o, x, y, z)
    part('perch_twig', 'Twig perch', 'perches', 'wall', [(BROWN, [rod([(0, -2, BACK), (0.4, 2.5, 3), (-0.3, 9, 8.5), (0.2, 18, 15)], 2.4, 9, 1.3), rod([(0, 6, 5.8), (4, 11.5, 8.6)], 1.3, 7, 1.0)]), (LEAF, lf + [drop(4.2, 12, 8.8, 1.7, seg=8, rows=4)])])
    shelf = lathe([(0.6, -13), (12.6, -1.4), (13, 0), (12.6, 0.8)], 32); tf(shelf, lambda x, y, z: (x, y, max(z, BACK)))
    rail = lathe([(12.6, 0.2), (12.6, 2.4), (12.0, 3)], 32); tf(rail, lambda x, y, z: (x, y, max(z, BACK + 0.05)))
    cut = lathe([(10.4, 0.7), (10.4, 4)], 32); hollow(rail, cut)
    part('balcony', 'Little balcony', 'perches', 'wall', [(CREAM, [shelf]), (BROWN, [rail])])
    # awning: a wedge whose underside climbs at 45 degrees
    a, b = [], []
    for i in range(7):
        x0 = -14 + 4 * i; w = side([(BACK, 8.5), (0, 8.5), (8.6, 1.8), (8.6, 0.2), (0, -10.2), (BACK, -10.2)], x0 + 0.02 * (i % 2), x0 + 4 - 0.02 * (i % 2), 0.0)
        s = drop(x0 + 2, 1.0, 7.2, 1.95, seg=10, rows=5); (a if i % 2 == 0 else b).extend([w, s])
    part('awning', 'Striped awning', 'perches', 'wall', [(RED, a), (WHITE, b)])
    rails = [box(s * 5 - 1.1, -22, BACK, s * 5 + 1.1, 22, 2.6, 0.5, 1) for s in (-1, 1)]
    part('ladder', 'Ladder', 'perches', 'wall', [(BROWN, rails + [box(-5, -19.4 + 5.4 * k, BACK, 5, -17.4 + 5.4 * k, 2.1, 0.4, 1) for k in range(8)])], 1.6)

def plants():
    # ivy: a vine with leaves pressed on the wall
    path = [(-4 + 5.5 * math.sin(t * 2.6), -20 + 41 * t, 0.3) for t in [k / 14 for k in range(15)]]
    path2 = [(path[6][0] + 9 * t, path[6][1] + 12 * t - 2 * t * t, 0.2) for t in [k / 5 for k in range(6)]]
    lv = []
    for k in range(1, 15):
        x, y, _ = path[k]; s = 1 if k % 2 else -1
        L = 6.6 - 0.16 * k
        lv.append(prism(place([(0, 0), (L * .35, -L * .42), (L * .55, -L * .2), (L, 0), (L * .55, L * .2), (L * .35, L * .42)], x, y, 35 if s > 0 else 145), BACK + 0.2 + 0.03 * k, 1.5 + 0.05 * (k % 4), 0.35, 1))
    for k in range(1, 6):
        x, y, _ = path2[k]; lv.append(prism(place(leaf(5.4, 3.8), x, y, 80 if k % 2 else -8), BACK + 0.2, 1.4 + 0.06 * k, 0.35, 1))
    part('ivy', 'Climbing ivy', 'plants', 'wall', [(GREEN, lv), (BROWN, [rod(path, 1.2, 7, 0.7), rod(path2, 0.9, 7, 0.6)])], 1.16)
    gr, ro = [], []
    pth = [(5 * math.sin(t * 5) * (1 - t * 0.4), -21 + 40 * t, 0.2) for t in [k / 16 for k in range(17)]]
    for k in range(1, 17):
        x, y, _ = pth[k]; gr.append(prism(place(leaf(5.2, 3.4), x, y, 30 if k % 2 else 150), BACK + 0.2 + 0.02 * k, 1.3 + 0.05 * (k % 3), 0.3, 1))
    for k in (2, 5, 8, 11, 14, 16):
        x, y, _ = pth[k]; x += 2.6 if (k // 3) % 2 else -2.6
        ro += [drop(x, y, 1.2, 2.5, 1, 1, 9, 4), ball(x, y + 0.7, 2.4, 1.6, 1, 1, 7, 5)]
    part('roses', 'Climbing roses', 'plants', 'wall', [(RED, ro), (GREEN, gr + [rod(pth, 1.1, 7, 0.7)])], 0.55)
    part('daisy', 'Daisy', 'plants', 'wall roof', [(WHITE, petals(0, 0, 0.6, 8.4, 9, 10, 1.4, 0.55)), (YELLOW, [prism(circle(3.0, 18), 0, 3.2, 0.9, 2)])], 1.16)
    fun = []; spots = []
    for x, y, r in ((-3.5, 5, 6.4), (4.6, -2, 5.4), (-2.6, -8.5, 4.4)):
        m = lathe([(0.4, -r * 1.05), (r, 0), (r * 0.96, r * 0.32), (r * 0.7, r * 0.66), (r * 0.35, r * 0.8), (0.1, r * 0.84)], 18, 1, 0.95, (x, y, 0)); tf(m, lambda a, b, c: (a, b, max(c, BACK))); fun.append(m)
        for dx, dy, dz in ((-0.4, 0.62, 0.55), (0.45, 0.5, 0.62)): spots.append(ball(x + r * dx, y + r * dy, r * dz * 0.9, r * 0.17, 0.8, 1, 7, 5))
    part('shelf_mushroom', 'Shelf mushrooms', 'plants', 'wall', [(ORANGE, fun), (CREAM, spots)])

def signs():
    part('heart', 'Heart', 'deco', 'wall roof', [(PINK, [prism(heart(8.5)[1:], BACK, 2.6, 0.9, 2)])], 1.16)
    part('star', 'Star', 'deco', 'wall roof', [(YELLOW, [prism(star(5, 9.4, 4.5), BACK, 2.6, 1.2, 3)])], 1.16)
    w = []
    for i in range(18):
        a = TAU * i / 18; w.append(ball(7.4 * math.cos(a), 7.4 * math.sin(a), 0.9, 2.7 + 0.35 * (i % 2), 1, 0.85, 9, 6))
    bow = [prism(place([(0, 0), (6, 3.2), (6.4, -2.4)], 0, -7.4, 0), 1.4, 4.6, 0.6), prism(place([(0, 0), (-6, 3.2), (-6.4, -2.4)], 0, -7.4, 0), 1.4, 4.56, 0.6), ball(0, -7.2, 3.6, 1.8, 1, 1, 9, 6)]
    ber = [ball(8.2 * math.cos(a), 8.2 * math.sin(a), 3.0, 1.15, 1, 1, 7, 5) for a in (0.5, 1.6, 2.5, 3.6, 5.7)]
    part('wreath', 'Wreath', 'deco', 'wall', [(GREEN, [melt(w, 0.6, 3, 1100)]), (RED, bow + ber)], 1.16)
    tick = [prism(place([(6.1, -0.4), (7.6, -0.4), (7.6, 0.4), (6.1, 0.4)], 0, 0, 30 * i), 0.8, 2.2, 0) for i in range(12)]
    part('clock', 'Clock', 'deco', 'wall', [(BLUE, [ring(circle(11, 36), circle(8.4, 36), BACK, 3, 0.8)]), (WHITE, [prism(circle(9, 32), BACK + 0.1, 1.5, 0)]), (DARK, tick + [prism(place([(-0.8, -0.65), (5.6, -0.4), (5.6, 0.4), (-0.8, 0.65)], 0, 0, 90), 1, 2.6, 0.1, 1), prism(place([(-0.8, -0.75), (4.2, -0.5), (4.2, 0.5), (-0.8, 0.75)], 0, 0, -30), 1, 2.55, 0.1, 1), prism(circle(1.3, 10), 1, 3, 0.2, 1)])], 1.16)
    ray = [prism(place([(5.4, -1.9), (10.6, 0), (5.4, 1.9)], 0, 0, 30 * i), BACK, 2 + 0.02 * (i % 3), 0.4, 1) for i in range(12)]
    smile = rod([(3.2 * math.cos(a), 0.4 + 3.4 * math.sin(a), 2.7) for a in [math.pi * (1.15 + 0.7 * k / 7) for k in range(8)]], 0.55, 6)
    part('sun', 'Smiling sun', 'deco', 'wall', [(YELLOW, [prism(circle(6.8, 28), BACK, 2.9, 1.2, 3)]), (ORANGE, ray), (DARK, [prism(circle(0.85, 9, x, 1.6, 1.1), 1.8, 3.4, 0.2, 1) for x in (-2.3, 2.3)] + [smile])], 1.16)
    wing = [prism(place(circle(5.2, 18, 0, 0, 3.7), s * 5, 3.0, s * 32), BACK, 1.7 + 0.02 * s, 0.6) for s in (-1, 1)] + [prism(place(circle(3.7, 16, 0, 0, 2.9), s * 4, -3.6, s * -28), BACK, 1.68 + 0.02 * s, 0.6) for s in (-1, 1)]
    dots = [prism(circle(1.35, 10, s * 6.2, 3.8), 1, 2.4, 0.3, 1) for s in (-1, 1)] + [prism(circle(1.0, 10, s * 4.7, -4), 1, 2.4, 0.3, 1) for s in (-1, 1)]
    part('butterfly', 'Butterfly', 'deco', 'wall roof', [(PURPLE, wing), (YELLOW, dots), (DARK, [prism(circle(1.35, 14, 0, -0.4, 6), BACK, 3, 0.7), prism(place([(0, -0.45), (4.4, -0.45), (4.4, 0.45), (0, 0.45)], 0.4, 4.6, 62), 0, 1.9, 0.1, 1), prism(place([(0, -0.45), (4.4, -0.45), (4.4, 0.45), (0, 0.45)], -0.4, 4.6, 118), 0, 1.88, 0.1, 1)])], 1.16)
    part('ladybug', 'Ladybug', 'deco', 'wall roof', [(RED, [ball(0, -0.6, 0, 5, 1.12, 0.85, 18, 10)]), (DARK, [ball(0, 4.6, 0, 2.7, 0.9, 0.9, 12, 7), box(-0.35, -5, 2, 0.35, 4, 4.7, 0.1, 1)] + [ball(x, y, z, 1.15, 1, 0.8, 8, 5) for x, y, z in ((-2.4, 1.4, 3.1), (2.4, 1.4, 3.1), (-2.6, -2.4, 3.0), (2.6, -2.4, 3.0))])], 0.3)
    board = [prism([(-13.6, -5.2), (13.4, -5.2), (14.4, -1), (13.6, 5), (-13.4, 5.4), (-14.6, 1)], BACK, 1.8, 0.5)]
    part('sign_home', 'HOME sign', 'deco', 'wall', [(BROWN, board), (WHITE, [words('HOME', 7.4, 1.2, 2.9)])], 1.7)
    board = [prism([(-15, -8), (15, -8.4), (15.6, 0), (14.6, 8), (-14.6, 8.4), (-15.6, 0)], BACK, 1.8, 0.5)]
    part('sign_tweet', 'Home Tweet Home', 'deco', 'wall', [(SKY, board), (WHITE, [words('HOME', 5.0, 1.2, 2.8, 0, 4.6), words('TWEET', 5.6, 1.2, 2.85, 0, 0), words('HOME', 5.0, 1.2, 2.8, 0, -4.9)])], 1.7)
    part('sign_seeds', 'SEEDS sign', 'deco', 'wall', [(YELLOW, [prism([(-13, -5), (13, -5), (13, 5), (-13, 5)], BACK, 1.8, 0.8)]), (DARK, [words('SEEDS', 6.8, 1.2, 2.9)])], 1.35)
    lamp = [side([(BACK, -2), (0, -2), (9, 7), (9, 9.4), (6.6, 9.4), (BACK, 2.4)], -1.1, 1.1, 0.3, 1)]
    glass = [lathe([(0.5, -9.6), (3.3, -6.4), (3.9, 1.4), (3.5, 2)], 6, at=(0, 0, 7.4))]
    capp = [lathe([(3.2, 1.0), (4.9, 2.6), (4.9, 3.3), (1.2, 7.4), (0.9, 9.6)], 6, at=(0, 0, 7.4)), lathe([(0.5, -9.9), (1.6, -8.8), (1.7, -8), (0.6, -7.4)], 6, at=(0, 0, 7.4))]
    part('lantern', 'Lantern', 'deco', 'wall', [(YELLOW, glass), (DARK, lamp + capp)])
    web = side([(BACK, -20), (0, -19), (7.4, -9), (BACK, 2)], -1.0, 1.0, 0.2, 1); PARTS[-1]['groups'][1][1].append(web)

def bird(x, y, z, s=1.0, face=0, tail=1, tris=1000, low=-5.2):   # a plump songbird sitting on y; returns body, belly, beak, eyes, wings
    def P(a, b, c): return (x + a * s, y + (b + (0 if low < -6 else -1.4)) * s, z + c * s)
    body = melt([drop(*P(0, 6.6, -0.4), 5.6 * s, 0.95, 1.08, 20, 10, low * s), ball(*P(0, 12.4, 2.6), 4.3 * s, 0.95, 1, 18, 12), ball(*P(0, 9.4, 1.4), 4.6 * s, 1, 1, 16, 10)]
        + ([rod([P(0, 5, -3), P(0, 9, -7), P(0, 14.5, -11.6)], 2.4 * s, 8, 1.5 * s)] if tail else []), 0.42 * s, 5, tris)
    belly = ball(*P(0, 6.9, 1.75), 4.55 * s, 1.0, 0.98, 14, 9)
    beak = turn(lathe([(1.45, 0), (0.95, 1.7), (0.1, 3.5)], 8), 62, 'X'); tf(beak, lambda a, b, c: P(a, b + 12.5, c + 6.1))
    eyes = [ball(*P(q * 2.35, 13.4, 5.3), 0.92 * s, 1.1, 0.8, 9, 6) for q in (-1, 1)]
    wings = []
    for q in (-1, 1):
        w = ball(0, 0, 0, 1, 1, 1, 12, 8); tf(w, lambda a, b, c: (a * 1.1, b * 3.2, c * 4.8)); turn(w, 42, 'X'); tf(w, lambda a, b, c: P(q * 4.7 + a, b + 8.3, c - 1.3)); wings.append(w)
    return [body], [belly], [beak], eyes, wings

def birds():
    for pid, name, c1, c2 in (('bluebird', 'Bluebird', BLUE, ORANGE), ('robin', 'Robin', BROWN, RED), ('canary', 'Canary', YELLOW, WHITE)):
        b, v, k, e, w = bird(0, 0, 0, 1.16)
        part(pid, name, 'birds', 'roof ground', [(c1, b + w), (c2, v), (GOLD if pid != 'canary' else ORANGE, k), (DARK, e)])
    # an owl
    b = melt([drop(0, 7.6, 0, 6.6, 1, 0.95, 20, 10, -7.6), ball(0, 14.4, 0.2, 6.2, 0.86, 0.92, 20, 12)] + [lathe([(2.0, 0), (1.2, 2.6), (0.3, 5)], 8, at=(s * 4.0, 16.4, 0)) for s in (-1, 1)], 0.42, 4, 1100, 0.0)
    fc = [ball(s * 2.6, 14.6, 4.3, 2.9, 1, 0.6, 14, 8) for s in (-1, 1)]; ey = [ball(s * 2.4, 14.7, 5.65, 1.45, 1, 0.6, 10, 6) for s in (-1, 1)]
    bk = turn(lathe([(1.2, 0), (0.1, 3)], 6), 140, 'X'); move(bk, 0, 13.8, 5.4)
    fe = [prism(place(leaf(2.8, 2.2, 4), x, y, -90), 4.6 - 0.12 * abs(x) ** 1.6, 6.5 - 0.13 * abs(x) ** 1.6, 0.2, 1) for y, xs in ((10.0, (-2.4, 0, 2.4)), (7.8, (-3.4, -1.2, 1.2, 3.4)), (5.6, (-2.4, 0, 2.4))) for x in xs]
    wg = []
    for s in (-1, 1):
        w = drop(0, 0, 0, 1, 1, 1, 12, 8, -1.3); tf(w, lambda a, b, c: (s * 5.6 + a * 1.4, 9.2 + b * 4.6, -0.4 + c * 3.2)); wg.append(w)
    part('owl', 'Owl', 'birds', 'roof ground', [(BROWN, [b] + wg), (CREAM, fc + fe), (DARK, ey), (ORANGE, [bk])])
    # nest with eggs
    tw = []
    for i in range(26):
        a = TAU * i / 26 * 5.0; r = 7.2 + 1.2 * math.sin(i * 2.1); y = 3.4 + 3.6 * i / 26
        tw.append(rod([(r * math.cos(a + 0.16 * k), y + 0.5 * math.sin(i + k), r * math.sin(a + 0.16 * k)) for k in range(-3, 4)], 1.05, 6, 0.8))
    cup = lathe([(6.0, 0), (8.6, 3), (9.0, 6.4), (7.4, 6.8), (5.4, 4.0), (3, 2.6), (0.1, 2.3)], 26)
    part('nest', 'Nest with eggs', 'birds', 'roof ground', [(BROWN, [cup] + tw), (SKY, [ball(x, 5.2, z, 2.6, 1.3, 1, 12, 8) for x, z in ((-2.5, -1.3), (2.6, -1.1), (0, 2.6))])])
    b, v, k, e, w = bird(0, 0.0, 6.4, 0.86, tail=0, low=-6.4)
    led = lathe([(0.6, -13), (12, -1.6), (12.4, 0), (12, 0.8)], 30); tf(led, lambda x, y, z: (x * 0.8, y, max(z, BACK)))
    part('bird_ledge', 'Bird on a ledge', 'birds', 'wall', [(SKY, b + w), (WHITE, v), (ORANGE, k), (DARK, e), (BROWN, [led])])
    # a sleepy cat, because somebody has to watch the birds
    cat = melt([ball(0, 4.2, -1, 7.0, 0.62, 1.25, 22, 12), lathe([(6.2, 0), (6.9, 1.5), (6.6, 4)], 22, 1, 1.25, (0, 0, -1)), lathe([(3.6, 0), (4.6, 3), (4.4, 6)], 18, 1, 1, (0, 0, 7)), ball(0, 7.0, 7.0, 4.9, 0.9, 0.95, 18, 11)] + [turn(lathe([(1.9, 0), (0.25, 3.6)], 8, at=(s * 2.9, 10.2, 6.6)), -s * 10, 'Z', (s * 2.9, 10.2, 6.6)) for s in (-1, 1)]
        + [ball(s * 2.6, 1.6, 9.4, 1.8, 0.9, 1.3, 10, 7) for s in (-1, 1)] + [rod([(5.6, 1.3, -7), (9.2, 1.3, -2), (8.8, 1.3, 4), (5.6, 1.3, 7.6)], 1.8, 8, 1.4)], 0.45, 4, 1300, 0.25)
    move(cat, 0, -0.25, 0)
    lids = [rod([(s * 2 - 1.1, 7.6, 11.35), (s * 2, 7.1, 11.7), (s * 2 + 1.1, 7.6, 11.35)], 0.5, 6) for s in (-1, 1)]
    part('cat', 'Sleepy cat', 'birds', 'roof ground', [(ORANGE, [cat]), (DARK, lids), (PINK, [ball(0, 6.3, 11.7, 0.85, 0.8, 0.8, 8, 5)])])

def roof_tops():
    c = [box(-5.6, 0, -4.6, 5.6, 17, 4.6, 0.3, 1)]
    cap_ = lathe([(6.6, 14.2), (9.6, 17.6), (9.6, 19.6), (9.0, 20.2)], 4); turn(cap_, 45, 'Y'); tf(cap_, lambda x, y, z: (x, y, z * 0.86)); 
    pot = lathe([(3.4, 19.8), (2.9, 23), (3.5, 24.2), (3.5, 25.2)], 16)
    part('chimney', 'Brick chimney', 'toppers', 'roof', [(RED, bricks(11.2, 15.6, 9.2, 5.4, 3.0, 0.4)), (CREAM, c + [cap_]), (BROWN, [pot])])
    o = []
    n = 40
    def tear(r, k): # outline with a pointed top inside and out
        out = []
        for i in range(n):
            a = -math.pi / 2 + TAU * i / n; x, y = r * math.cos(a), r * math.sin(a)
            if y > r * 0.707: y = r * 1.414 - abs(x) if r < 6 else min(r * 1.414 - abs(x), r * 1.3)
            out.append((x, y))
        return out
    rg = ring([(x, y + 11) for x, y in tear(8.2, 0)], [(x, y + 11) for x, y in tear(4.7, 0)], -2.3, 2.3, 0.7)
    part('hang_ring', 'Hanging ring', 'toppers', 'roof', [(GOLD, [rg, lathe([(6.4, 0), (5.8, 2.4), (3.4, 5.2)], 20, 1, 0.8)])])
    roo = [(-7.0, 9.4), (-10.3, 13.4), (-9.8, 15.6), (-7.4, 13.2), (-5.4, 11.2), (-2.6, 10), (1.4, 10), (3.0, 13), (3.2, 15), (2.6, 16.6), (3.8, 18.4), (5.0, 17.6), (6.2, 18.2), (6.8, 16.4), (9.4, 15.4), (7.0, 14), (7.2, 12), (6.4, 8.8), (3.4, 5), (1.6, 2.4), (-1.6, 2.4), (-4, 5.6)]
    part('vane', 'Rooster vane', 'toppers', 'roof ground', [(DARK, [prism([(x, y + 13) for x, y in roo], -1.6, 1.6, 0.5), lathe([(4.6, 0), (3.6, 2.2), (1.7, 4.4), (1.7, 17)], 14)] + [turn(prism([(-1.6, 6.6), (1.6, 6.6), (8.2, 15.0), (8.2, 17.0), (5.2, 15.2), (0, 11), (-5.2, 15.2), (-8.2, 17.0), (-8.2, 15.0)], -1.3, 1.3, 0.3, 1), a, 'Y') for a in (45, 135)])])
    part('flag', 'Flag', 'toppers', 'roof ground', [(RED, [prism([(0.6, 19), (0.6, 30), (15, 33), (11.6, 28.6), (13, 24.6)], -1.0, 1.0, 0.3, 1), prism([(0.6, 12.4), (0.6, 19.6), (8, 19.8)], -1.0, 1.0, 0.0)]), (BROWN, [lathe([(3.4, 0), (2.7, 2), (1.7, 3.4), (1.5, 32), (0.3, 34)], 12)])])
    # the lower part of the flag must climb at 45 degrees: trim it into the main triangle
    PARTS[-1]['groups'][0] = (RED, [prism([(0.6, 14.6), (0.6, 30.5), (16, 34.4), (12.4, 30.6), (14.6, 28.2)], -1.0, 1.0, 0.3, 1)])
    part('finial_ball', 'Ball finial', 'toppers', 'roof ground', [(GOLD, [lathe([(4.6, 0), (4.2, 1.6), (2.2, 3.4), (2.0, 5)] + [(5.2 * math.sin(a), 9.8 - 5.2 * math.cos(a)) for a in [math.pi * (0.27 + 0.65 * k / 9) for k in range(10)]] + [(1.2, 15.6), (0.3, 18.4)], 22)])])
    part('acorn', 'Acorn', 'toppers', 'roof ground', [(BROWN, [lathe([(4.4, 0), (5.8, 3.6), (6.2, 7.4), (6.0, 9.2)], 22)]), (GOLD, [lathe([(6.0, 8.4), (7.3, 9.7), (7.3, 11), (6.4, 13.4), (4.2, 15.4), (1.5, 16.2), (1.2, 19.4), (0.9, 19.8)], 22)])])
    cw = [box(-7, 0, -7, 7, 13, 7, 0.4, 1)]; tm = []
    for s in range(4):
        q = [ring([(-5.6, 0), (5.6, 0), (5.6, 8.2), (0, 13.0), (-5.6, 8.2)], [(-3.8, 4), (3.8, 4), (3.8, 7.6), (0, 11), (-3.8, 7.6)], 6.2, 8.2, 0.3)] + [side([(6.4, 4.4 + 1.9 * k), (7.9, 5.9 + 1.9 * k), (7.9, 6.5 + 1.9 * k), (6.4, 6.6 + 1.9 * k)], -3.4 + 0.7 * max(0, k - 1), 3.4 - 0.7 * max(0, k - 1), 0, 1) for k in range(3)]
        for m in q: turn(m, 90 * s, 'Y')
        tm += q
    rf = lathe([(9.6, 11.4), (12.8, 14.2), (12.8, 15), (7.2, 20.2), (3.0, 26.4), (0.8, 29.4)], 4); turn(rf, 45, 'Y')
    part('cupola', 'Cupola', 'toppers', 'roof', [(BLUE, [rf, drop(0, 31, 0, 1.9, seg=10, rows=5)]), (WHITE, tm), (CREAM, cw)])
    cr = lathe([(8.6, 0), (9.4, 2), (9.0, 3.2), (9.8, 9)], 30)
    pts = [turn(prism([(-2.7, 7.4), (2.7, 7.4), (0, 14.4)], 8.0, 10.4, 0.3, 1), 45 * i, 'Y') for i in range(8)]
    part('crown', 'Crown', 'toppers', 'roof', [(GOLD, [cr] + pts), (RED, [drop(9.9 * math.sin(TAU * i / 8), 5.6, 9.9 * math.cos(TAU * i / 8), 1.3, seg=8, rows=4) for i in range(8)] + [drop(9.3 * math.sin(TAU * i / 8), 14.8, 9.3 * math.cos(TAU * i / 8), 1.35, seg=8, rows=4) for i in range(8)])])

def garden():
    pk = [prism([(x - 1.9, 0), (x + 1.9, 0), (x + 1.9, 11.4), (x, 14.4), (x - 1.9, 11.4)], -1.2, 1.2, 0.35, 1) for x in [-12.5 + 5 * i for i in range(6)]]
    rl = [side([(-2.0, y), (-0.6, y - 1.2), (0.6, y - 1.2), (0.6, y + 1.6), (-2.0, y + 1.6)], -14.4, 14.4, 0.2, 1) for y in (3.6, 8.6)]
    part('fence', 'Picket fence', 'garden', 'ground', [(WHITE, pk + rl)])
    def tulip(x, z, h, r=2.4): return [lathe([(0.9, 0), (r, 2.4), (r * 1.04, 4.4), (r * 0.72, 6.4)], 8, at=(x, h, z)), lathe([(r * 0.9, 4.0), (0.25, 7.4)], 4, at=(x, h, z))]
    spots = [(-5, 1, 8), (0, -2.4, 11), (5, 1.4, 9), (-1.4, 4, 7)]
    st = [lathe([(1.5, 0), (1.1, 2), (1.0, h + 1)], 8, at=(x, 0, z)) for x, z, h in spots]
    lv = []
    for i, (x, z, h) in enumerate(spots):
        for s in (-1, 1):
            q = prism([(-1.5, 0), (1.5, 0), (1.9, 3.4), (0, 8.4), (-1.9, 3.4)], -0.6, 0.6, 0.2, 1); turn(q, 16, 'X'); move(q, 0, 0, 0.6); turn(q, 90 * s + 40 * i, 'Y'); move(q, x, 0, z); lv.append(q)
    part('tulips', 'Tulips', 'garden', 'ground roof', [(PINK, sum([tulip(x, z, h) for x, z, h in spots], [])), (GREEN, st + lv + [lathe([(8.2, 0), (7.4, 1.4), (4, 2.2)], 20, 1, 0.75, (0, 0, 0.8))])])
    # sunflower: head leans back against a leaf so nothing hangs
    head = petals(0, 0, 0, 7.4, 12, 0, 1.2, 0.5); disc = [prism(circle(3.9, 20), -1.4, 2.4, 0.8, 2)]
    for q in head + disc: turn(q, -36, 'X'); move(q, 0, 23, 1.2)
    part('sunflower', 'Sunflower', 'garden', 'ground', [(YELLOW, head), (BROWN, disc), (GREEN, [lathe([(4.6, 0), (3.6, 1.4), (1.6, 2.6), (1.5, 11), (7.6, 19.4), (5.0, 23)], 14)] + [turn(prism(place(leaf(9, 4.6), 0, 5, 52), -0.8, 0.8, 0.3, 1), a, 'Y') for a in (15, 195)])])
    fol = []
    import random; rnd = random.Random(4)
    for i in range(11): fol.append(ball(rnd.uniform(-5.4, 5.4), 4 + rnd.uniform(0, 4.6), rnd.uniform(-3, 3), rnd.uniform(3.6, 4.8), 1, 1, 10, 7))
    fol.append(lathe([(8.4, 0), (9.4, 3), (6, 7)], 20, 1, 0.72))
    part('bush', 'Berry bush', 'garden', 'ground', [(GREEN, [melt(fol, 0.6, 2, 1100, 0.2)]), (RED, [ball(x, y, z, 1.25, 1, 1, 7, 5) for x, y, z in ((-5.4, 6.6, 4.6), (-1.6, 9.0, 5.3), (3.4, 6.2, 6.3), (6.4, 8.8, 3.3), (0.8, 4.2, 7.0), (-6.4, 9.6, 1.0))])]); move(PARTS[-1]['groups'][0][1][0], 0, -0.2, 0)
    can = [drop(0, 26, 0, 11.4, 1.0, 1, 24, 10), lathe([(2.4, 10.5), (14.4, 26), (9, 31)], 24)] + [drop(9.0 * math.cos(a), 28 + 3 * math.sin(3 * a), 8.6 * math.sin(a), 5.6, 1, 1, 12, 7) for a in [TAU * i / 7 for i in range(7)]] + [ball(3 * math.cos(a), 35, 3 * math.sin(a), 5.4, 1, 1, 12, 8) for a in (0, 2.1, 4.2)]
    part('tree', 'Apple tree', 'garden', 'ground', [(LEAF, [melt(can, 0.75, 3, 1700)]), (BROWN, [lathe([(5.4, 0), (3.6, 1.8), (2.8, 5), (2.8, 16)], 12)]), (RED, [drop(13.0 * math.cos(a) * c, 25 + 8 * s, 13.0 * math.sin(a) * c, 1.7, seg=8, rows=5) for a, s, c in ((0.6, 0, 1), (1.5, 0.8, 0.86), (2.4, 0.1, 1), (3.5, 0.6, .92), (4.6, 0, 1), (5.5, 0.7, .9))])])
    pine = [lathe([(2.4, 6.0), (11.4, 14.8), (11.0, 16), (5.4, 22), (9.2, 25.4), (8.8, 26.6), (3.9, 32), (6.8, 34.6), (6.4, 35.8), (0.4, 46)], 9)]
    part('pine', 'Pine tree', 'garden', 'ground', [(GREEN, pine), (BROWN, [lathe([(4.6, 0), (3.2, 1.6), (2.6, 3.6), (2.6, 9)], 10)])])
    stones = []
    for i, (x, z, r) in enumerate(((0, -10, 5), (2.6, 0, 5.6), (-1.0, 10.4, 5))): stones.append(lathe([(r, 0), (r, 0.9), (r * 0.86, 1.6)], 9, 1.1, 0.85, (x, 0, z)))
    part('stones', 'Stepping stones', 'garden', 'ground', [(STONE, stones)])
    part('birdbath', 'Bird bath', 'garden', 'ground', [(STONE, [lathe([(6.6, 0), (6.0, 1.8), (3.0, 4.6), (2.6, 9.4), (9.8, 16.8), (10.4, 18.6), (10.2, 19.4), (8.8, 19.4), (7.2, 17.4), (0.1, 16.6)], 28)]), (SKY, [lathe([(7.0, 16.2), (8.0, 18.2)], 26)])])
    caps, stems, dt = [], [], []
    for x, z, h, r in ((-3, 0, 9, 6.6), (5.4, 1.6, 5, 4.6), (2, 5.6, 3, 3.4)):
        caps.append(lathe([(1.4, h - r + 1.6), (r, h), (r * 0.96, h + r * 0.34), (r * 0.72, h + r * 0.74), (r * 0.36, h + r * 0.98), (0.1, h + r * 1.04)], 20, at=(x, 0, z))); stems.append(lathe([(r * 0.46, 0), (r * 0.36, h * 0.5), (r * 0.4, h)], 12, at=(x, 0, z)))
        for a in (0.4, 1.7, 2.9, 4.1, 5.4): dt.append(ball(x + r * 0.78 * math.cos(a), h + r * 0.62, z + r * 0.78 * math.sin(a), r * 0.17, 0.9, 1, 7, 5))
    part('toadstools', 'Toadstools', 'garden', 'ground roof', [(RED, caps), (WHITE, stems + dt)])
    gb = lathe([(5.6, 0), (6.0, 2), (5.0, 7), (3.8, 11)], 20, 1, 0.86); face = ball(0, 12.6, 0.4, 3.7, 1, 0.95, 16, 10); hat = lathe([(3.0, 12.2), (4.9, 14.4), (3.2, 20), (1.6, 25), (0.3, 28)], 18, 1, 0.95)
    beard = melt([ball(0, 10.6, 2.6, 3.4, 1.1, 0.7, 12, 8), ball(0, 7.4, 3.4, 2.4, 1.25, 0.7, 12, 8), lathe([(0.3, 2.4), (1.9, 5.4), (1.4, 7)], 10, at=(0, 0, 3.8))], 0.45, 3, 420)
    part('gnome', 'Garden gnome', 'garden', 'ground roof', [(RED, [hat]), (BLUE, [gb]), (PINK, [face, ball(0, 12.6, 4.5, 1.25, 0.9, 0.9, 9, 6)]), (WHITE, [beard]), (DARK, [ball(s * 1.5, 13.7, 3.75, 0.55, 1.1, 0.8, 7, 5) for s in (-1, 1)] + [ball(s * 2.6, 1.0, 4.4, 2.0, 0.7, 1.2, 9, 6) for s in (-1, 1)])]); 
    for o in PARTS[-1]['groups'][4][1]: tf(o, lambda x, y, z: (x, max(y, 0), z))
    pk = []
    for i in range(10):
        a = TAU * i / 10; b = ball(5.0 * math.cos(a), 5.6, 5.0 * math.sin(a), 3.7, 1.42, 1, 12, 10); tf(b, lambda x, y, z: (x, max(y, 0), z)); pk.append(b)
    pk.append(lathe([(5.4, 0), (6.6, 4), (5, 9)], 14))
    part('pumpkin', 'Pumpkin', 'garden', 'ground roof', [(ORANGE, [melt(pk, 0.5, 1, 1200, 0.15)]), (GREEN, [rod([(0, 7.6, 0), (0.3, 11.4, 0.2), (1.8, 14.6, 0.6)], 1.8, 7, 1.2)])]); move(PARTS[-1]['groups'][0][1][0], 0, -0.15, 0)
    mb = prism(arch(8.6, 9.6, 12, 0, 15), -7, 7, 0.4, 1)
    co = lathe([(2.0, 8.6), (10.6, 16.4)], 4); turn(co, 45, 'Y'); tf(co, lambda x, y, z: (x * 0.6, y, z * 0.98))
    part('mailbox', 'Mailbox', 'garden', 'ground', [(BLUE, [mb, co]), (BROWN, [box(-1.7, 0, -1.7, 1.7, 14, 1.7, 0.3, 1), lathe([(4.8, 0), (4.0, 1.4), (1.8, 2.4)], 12)]), (RED, [box(4.0, 18.4, -1, 5.4, 26, 1.0, 0.2, 1), box(4.0, 23.2, -1, 5.38, 26.02, 3.4, 0.2, 1)])])
    PARTS[-1]['groups'][2] = (RED, [box(3.9, 17.0, -1.2, 5.3, 26, 1.0, 0.2, 1), side([(0.4, 20.4), (3.8, 23.8), (3.8, 26), (-0.4, 26)], 3.92, 5.28, 0.15, 1)])
    PARTS[-1]['groups'][0][1].append(side([(-1.2, 12.4), (1.2, 12.4), (1.2, 18), (-1.2, 18)], 3.6, 5.2, 0.0)); tf(PARTS[-1]['groups'][0][1][-1], lambda x, y, z: (x if x < 4 or y > 13 else 3.7, y, z))
    pond = lathe([(13, 0), (13.4, 1.0), (12.6, 1.9), (11.4, 1.4), (11.2, 0.9), (0.1, 0.9)], 30, 1, 0.75); water = lathe([(11.8, 0.3), (11.8, 1.3)], 30, 1, 0.75)
    dk = melt([ball(0, 2.6, 0, 4.0, 0.72, 1.35, 16, 10), ball(0, 6.6, 3.0, 2.6, 1, 1, 14, 9), lathe([(2.4, 2.4), (1.9, 6)], 10, at=(0, 0, 2.4)), rod([(0, 3.4, -4), (0, 5.8, -6.4)], 1.5, 7, 0.8)], 0.4, 3, 700)
    tf(dk, lambda x, y, z: (x, max(y, 0.6), z)); bill = prism([(-1.2, 5.6), (1.2, 5.6), (1.0, 7), (-1, 7)], 4.8, 7.3, 0.4, 1); tf(bill, lambda x, y, z: (x, y + (z - 5) * 0.6, z))
    part('pond', 'Duck pond', 'garden', 'ground', [(SKY, [water]), (STONE, [pond]), (YELLOW, [dk]), (ORANGE, [bill]), (DARK, [ball(s * 1.5, 7.4, 4.7, 0.6, 1, 0.9, 7, 5) for s in (-1, 1)])])
    lp = [lathe([(4.6, 0), (4.0, 1.6), (2.0, 3.4), (1.6, 5), (1.6, 23), (3.4, 25.4)], 12), lathe([(4.6, 32.6), (5.4, 33.8), (1.4, 37.4), (0.4, 40)], 6)]
    part('lamppost', 'Lamp post', 'garden', 'ground', [(DARK, lp), (YELLOW, [lathe([(2.9, 24.6), (3.8, 28), (4.4, 33)], 6)])])
    logs = [rod([(-9, 1.6, z), (9, 1.6, z)], 2.8, 10) for z in (-5.4, 0, 5.4)] + [rod([(-9, 6.0, z), (9, 6.0, z)], 2.8, 10) for z in (-2.7, 2.7)] + [rod([(-9, 10.4, 0), (9, 10.4, 0)], 2.8, 10)]
    for o in logs: tf(o, lambda x, y, z: (x, max(y, 0), z))
    ends = [ball(s * 9, y, z, 2.0, 1, 1, 8, 5) for s in (-1, 1) for y, z in ((1.6, -5.4), (1.6, 0), (1.6, 5.4), (6.0, -2.7), (6.0, 2.7), (10.4, 0))]
    for o in ends: tf(o, lambda x, y, z: (9 * (1 if x > 0 else -1) + (x - 9 * (1 if x > 0 else -1)) * 0.22, max(y, 0), z))
    part('logs', 'Wood pile', 'garden', 'ground', [(BROWN, logs), (CREAM, ends)])

# ---------------------------------------------------------------- packing
Q = 200.0   # steps per mm
def pack(objs, lean):
    verts, tris, bad = [], [], 0
    for o in objs:
        fix_normals(o)
        me = o.data; me.calc_loop_triangles()
        ids = {}; mp = []
        for v in me.vertices:
            x, y, z = v.co; y += max(0.0, z) * lean
            k = (round(x * Q), round(y * Q), round(z * Q))
            if k not in ids: ids[k] = len(verts); verts.append(k)
            mp.append(ids[k])
        loc = []
        for t in me.loop_triangles:
            a, b, c = (mp[i] for i in t.vertices)
            if a != b and b != c and a != c: loc.append((a, b, c))
        ed = {}
        for a, b, c in loc:
            for e in ((a, b), (b, c), (c, a)): ed[e] = ed.get(e, 0) + 1
        bad += sum(1 for (a, b), n in ed.items() if n != 1 or ed.get((b, a), 0) != 1)
        tris += loc
    assert len(verts) < 65536
    b64 = lambda fmt, xs: base64.b64encode(struct.pack('<%d%s' % (len(xs), fmt), *xs)).decode()
    return dict(v=b64('h', [c for v in verts for c in v]), i=b64('H', [i for t in tris for i in t])), len(tris), bad, verts

def main():
    clear(); windows(); doors(); extras(); plants(); signs(); birds(); roof_tops(); garden()
    out, total = [], 0
    for p in PARTS:
        gs, n, lo, hi = [], 0, [1e9] * 3, [-1e9] * 3
        for colour, objs in p['groups']:
            g, t, bad, vs = pack(objs, p['lean']); n += t
            if bad: print('  !! %s %s: %d open edges' % (p['id'], colour, bad))
            for v in vs:
                for k in range(3): lo[k] = min(lo[k], v[k] / Q); hi[k] = max(hi[k], v[k] / Q)
            gs.append(dict(c=colour, **g))
        total += n
        out.append(dict(id=p['id'], name=p['name'], cat=p['cat'], on=p['on'], lo=[round(x, 1) for x in lo], hi=[round(x, 1) for x in hi], g=gs))
        print('%-16s %5d tris  x %.1f..%.1f  y %.1f..%.1f  z %.1f..%.1f' % (p['id'], n, lo[0], hi[0], lo[1], hi[1], lo[2], hi[2]))
    with open(OUT, 'w') as f:
        f.write('/* Bird House parts, modelled in Blender by tools/bird-house/parts.py. Do not edit: change that file and run it again. */\n')
        f.write('window.MM_BIRD_PARTS = { q: %d, parts: [\n' % Q + ',\n'.join(json.dumps(p, separators=(',', ':')) for p in out) + '\n] };\n')
    print('%d parts, %d triangles, %d KB' % (len(out), total, os.path.getsize(OUT) // 1024))

main()
