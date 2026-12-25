"""Build every model and write programs/shared/models-vehicle.js (packed meshes) and models/*.npz (the same, unpacked).

    python3 bake.py sedan        one vehicle -> /tmp cache
    python3 bake.py common       rims, tires and add-on parts
    python3 bake.py pack         join the cached pieces into the page's data file
"""
import base64
import json
import os
import sys

from cars import *
from parts import CATALOG
from specs import CARS
from wheels import rim, tire

OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../../programs/shared/models-vehicle.js')
CACHE = os.environ.get('VEHICLE_CACHE', '/tmp/vehicle-cache')
SLIM = {'body': 0.62, 'cabin': 0.55, 'windows': 0.4}
PART_IDS = [q[0] for q in CATALOG]
Q = 200                      # stored units per mm
FULL = ('exhaust:1', 'bed:3')     # not the same on both sides
RIM_R, TIRE_R, TIRE_RR, TIRE_W = 6.2, 8.6, 6.2, 7.0


def edge_errors(f):
    e = np.concatenate([f[:, [0, 1]], f[:, [1, 2]], f[:, [2, 0]]]).astype(np.int64)
    n = int(f.max()) + 1
    a = np.sort(e[:, 0] * n + e[:, 1])
    b = np.sort(e[:, 1] * n + e[:, 0])
    return 0 if len(np.unique(a)) == len(a) and np.array_equal(a, b) else int(len(a) - len(np.intersect1d(np.unique(a), b)) + len(a) - len(np.unique(a)))


def tidy(ob, half, weld, mode='SHORT_EDGE'):
    """Drop slivers, cut at y = 0 and round to the grid."""
    bm = bmesh.new()
    bm.from_mesh(ob.data)
    if weld:
        bmesh.ops.dissolve_degenerate(bm, edges=bm.edges, dist=weld)
        bmesh.ops.dissolve_limit(bm, angle_limit=math.radians(0.6), verts=bm.verts, edges=bm.edges)
    if mode == 'POKE':
        bmesh.ops.poke(bm, faces=[g for g in bm.faces if len(g.verts) > 3])
    else:
        bmesh.ops.triangulate(bm, faces=bm.faces, quad_method=mode, ngon_method='BEAUTY' if mode == 'SHORT_EDGE' else 'EAR_CLIP')
    if half:
        bmesh.ops.bisect_plane(bm, geom=list(bm.verts) + list(bm.edges) + list(bm.faces), dist=0.004, plane_co=(0, 0, 0), plane_no=(0, 1, 0), clear_inner=True)
        bmesh.ops.delete(bm, geom=[g for g in bm.faces if all(abs(v.co.y) < 0.004 for v in g.verts)], context='FACES')
        bmesh.ops.delete(bm, geom=[v for v in bm.verts if not v.link_faces], context='VERTS')
        bmesh.ops.triangulate(bm, faces=bm.faces)
    bm.verts.index_update()
    v = np.array([x.co for x in bm.verts])
    seam = np.array([any(len(e.link_faces) == 1 for e in x.link_edges) for x in bm.verts])
    f = np.array([[x.index for x in q.verts] for q in bm.faces])
    bm.free()
    q = np.round(v * Q).astype(int)
    if half:
        if np.abs(v[seam, 1]).max(initial=0) > 0.02:
            return None, None
        q[:, 1] = np.where(seam, 0, np.maximum(q[:, 1], 1))
    # points that round to the same grid cell are pushed one unit apart, so the surface never pinches
    seen = set()
    steps = [(0, 0, 0)] + sorted([(i, j, k) for i in range(-4, 5) for j in range(-4, 5) for k in range(-4, 5)], key=lambda t: t[0] ** 2 + t[1] ** 2 + t[2] ** 2)
    for i, p in enumerate(q):
        for st in steps:
            if half and ((p[1] == 0) != (p[1] + st[1] == 0) or p[1] + st[1] < 0):
                continue
            t = (p[0] + st[0], p[1] + st[1], p[2] + st[2])
            if t not in seen:
                break
        seen.add(t)
        q[i] = t
    return q, f


def whole(u, f):
    m = u * [1, -1, 1]
    allv = np.concatenate([u, m])
    w, inv = np.unique(allv, axis=0, return_inverse=True)
    inv = inv.reshape(-1)
    return w, inv[np.concatenate([f, (f + len(u))[:, ::-1]])]


def shells_ok(u, f, half):
    w, g = whole(u, f) if half else (u, f)
    return edge_errors(g)


def slim(ob, ratio):
    m = ob.modifiers.new('d', 'DECIMATE')
    m.ratio = ratio
    m.use_collapse_triangulate = True
    return bake(ob)


def pack(ob, half, name):
    whole_ob = dup(ob)
    r = pack1(ob, half, name)
    if r is None:         # thinning broke it: keep every triangle
        r = pack1(whole_ob, half, name, False)
    if r is None:
        print('  NOT CLOSED', name)
    return r


def pack1(ob, half, name, thin=True):
    key = name.split(' ')[-1]
    nt = len(ob.data.polygons)
    if not thin:
        pass
    elif key in SLIM:
        slim(ob, SLIM[key])
    elif half and nt > 500:
        slim(ob, 0.6)
    elif key[:4] == 'tire' or name.startswith('tire') or (name in PART_IDS and nt > 700):
        slim(ob, 0.55)
    for weld, mode in [(w, m) for w in (0.03, 0.012, 0.0) for m in ('SHORT_EDGE', 'FIXED', 'ALTERNATE', 'POKE')]:
        u, f = tidy(ob, half, weld, mode)
        bad = 1 if u is None else shells_ok(u, f, half)
        if not bad:
            break
    if bad:
        return None
    # each triangle starts at its lowest-numbered point, triangles sorted so that neighbours follow each other
    f = f[np.argsort(f.min(axis=1), kind='stable')]
    # renumber in first-use order (compresses better) and drop unused points
    order = {}
    g = np.array([order.setdefault(i, len(order)) for i in f.reshape(-1)])
    u = u[list(order)]
    dv = np.diff(u, axis=0, prepend=np.zeros((1, 3), int))
    top = np.maximum.accumulate(np.concatenate([[-1], g[:-1]])) + 1
    return {'h': int(half), 'n': len(f), 'v': varint((np.abs(dv) * 2 - (dv < 0)).T.reshape(-1)), 'i': varint(top - g)}


def varint(a):
    """Small numbers in one byte: 7 bits each, high bit = more follows. Base64."""
    out = bytearray()
    for x in a.tolist():
        while x > 127:
            out.append(x & 127 | 128)
            x >>= 7
        out.append(x)
    return base64.b64encode(bytes(out)).decode()


def save(name, data):
    os.makedirs(CACHE, exist_ok=True)
    json.dump(data, open(CACHE + '/' + name + '.json', 'w'), separators=(',', ':'))
    print(name, 'tris', sum(p['n'] for p in data['parts'].values()), 'kB', os.path.getsize(CACHE + '/' + name + '.json') // 1000)


def bake_car(name):
    c = Car(**CARS[name])
    P = detail(c)
    parts = {k: pack(o, k not in FULL, name + ' ' + k) for k, o in P.items() if o is not None}
    xs = np.linspace(c.tail + 1, c.nose - 1, 61)
    r = lambda a: [round(float(q), 2) for q in a]
    meta = dict(R=c.R, gh=c.gh, W=c.W2, xf=c.xf, xr=c.xr, nose=r([c.nose_at(0, 5)])[0], tail=r([c.tail_at(0, 5)])[0], well=c.well_y, Rw=c.Rw,
                belt=r([c.belt(c.wsb[0] - 8)])[0], roof=round(max(z for _, z in c.roof), 2), cab=[c.rgb[0], c.wsb[0]],
                hubY=[round(min(c.body_y(x + q, c.ax) for q in (-c.Rw, c.Rw)), 2) for x in (c.xf, c.xr)],
                foot=[r(xs), r([c.body_y(x, 0.02) for x in xs])], bed=int(c.kind == 'bed'))
    top = [max(c.top_z(x), c.roof_at(x) if c.rgb[0] < x < c.wsb[0] and c.f_cab(np.array([x]), np.array([0.0]), np.array([c.cab_z0 + 1]))[0] < 0 else 0) for x in xs]
    meta['side'] = r(top)
    save(name, dict(meta=meta, parts=parts))


def bake_common():
    parts = {}
    for i in range(9):
        parts['rim:%d' % i] = pack(rim(i, RIM_R), 0, 'rim %d' % i)
    for i in range(5):
        parts['tire:%d' % i] = pack(tire(i, TIRE_R, TIRE_W, TIRE_RR), 0, 'tire %d' % i)
    for pid, name, cat, size, fn in CATALOG:
        parts['part:' + pid] = pack(fn(), 0, pid)
    save('common', dict(meta=dict(rimR=RIM_R, tireR=TIRE_R, tireRR=TIRE_RR, tireW=TIRE_W, catalog=[[a, b, c, d] for a, b, c, d, _ in CATALOG]), parts=parts))


if __name__ == '__main__':
    what = sys.argv[1]
    reset()
    if what == 'common':
        bake_common()
    elif what == 'pack':
        data = {n: json.load(open(CACHE + '/' + n + '.json')) for n in list(CARS) + ['common', 'thumbs']}
        js = '// Generated by tools/vehicle-maker/blender/bake.py from Blender models. Do not edit by hand.\n'
        js += '// Meshes: v = points (1/%d mm; x front, y across, z up; differences, all x then y then z), i = triangles (distance below the next new point), h = 1 when only the y >= 0 half is stored. Both are varints in base64.\n' % Q
        js += 'window.MM_VEHICLE_MODELS = ' + json.dumps(data, separators=(',', ':')) + ';\n'
        open(OUT, 'w').write(js)
        print(OUT, len(js) // 1000, 'kB')
    else:
        bake_car(what)
