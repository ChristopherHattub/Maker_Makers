"""Build every model and write programs/shared/models-racetrack.js.

    python3 bake.py mesh [k/n]     all parts, props and cars (every n-th one, starting at k) -> cache
    python3 bake.py pics [k/n]     the menu pictures -> cache
    python3 bake.py pack           join everything into the page's data file
RACETRACK_LANES=1, 3 or 4 makes the track parts for another road width (default 2); pack then writes models-racetrack-<lanes>.js
with the track parts only. Cache: $RACETRACK_CACHE or /tmp/racetrack-cache, plus -<lanes>.
"""
import base64
import io
import json

from geo import *
import cars
import pieces
import props
import track

TAG = '' if LANES == 2 else '-%d' % LANES
OUT = os.path.join(HERE, '../../../programs/shared/models-racetrack%s.js' % TAG)
CACHE = os.environ.get('RACETRACK_CACHE', '/tmp/racetrack-cache') + TAG
Q = 100          # stored units per mm


def edge_errors(f):
    e = np.concatenate([f[:, [0, 1]], f[:, [1, 2]], f[:, [2, 0]]]).astype(np.int64)
    n = int(f.max()) + 1
    a, b = np.sort(e[:, 0] * n + e[:, 1]), np.sort(e[:, 1] * n + e[:, 0])
    return 0 if len(np.unique(a)) == len(a) and np.array_equal(a, b) else 1


def tidy(ob, weld, mode):
    """Drop slivers, triangulate and round to the grid."""
    bm = bmesh.new()
    bm.from_mesh(ob.data)
    if weld:
        bmesh.ops.dissolve_degenerate(bm, edges=bm.edges, dist=weld)
        bmesh.ops.dissolve_limit(bm, angle_limit=math.radians(0.4), verts=bm.verts, edges=bm.edges)
    if mode == 'POKE':
        bmesh.ops.poke(bm, faces=[g for g in bm.faces if len(g.verts) > 3])
    else:
        bmesh.ops.triangulate(bm, faces=bm.faces, quad_method=mode, ngon_method='BEAUTY' if mode == 'SHORT_EDGE' else 'EAR_CLIP')
    bm.verts.index_update()
    v = np.array([x.co for x in bm.verts])
    f = np.array([[x.index for x in q.verts] for q in bm.faces])
    bm.free()
    q = np.round(v * Q).astype(int)
    seen = set()
    steps = [(0, 0, 0)] + sorted([(i, j, k) for i in range(-3, 4) for j in range(-3, 4) for k in range(-3, 4)], key=lambda t: t[0] ** 2 + t[1] ** 2 + t[2] ** 2)
    for i, p in enumerate(q):          # points in the same grid cell are pushed one unit apart, so surfaces never pinch
        for st in steps:
            t = (p[0] + st[0], p[1] + st[1], p[2] + st[2])
            if t not in seen:
                break
        seen.add(t)
        q[i] = t
    return q, f


def varint(a):
    out = bytearray()
    for x in a.tolist():
        while x > 127:
            out.append(x & 127 | 128)
            x >>= 7
        out.append(x)
    return base64.b64encode(bytes(out)).decode()


def pack(ob, name, feet=None):
    for weld, mode in [(w, m) for w in (0.02, 0.008, 0.0) for m in ('SHORT_EDGE', 'FIXED', 'ALTERNATE', 'POKE')]:
        u, f = tidy(ob, weld, mode)
        if not edge_errors(f):
            break
    else:
        print('  NOT CLOSED', name)
    f = f[np.argsort(f.min(axis=1), kind='stable')]
    order = {}
    g = np.array([order.setdefault(i, len(order)) for i in f.reshape(-1)])
    u = u[list(order)]
    dv = np.diff(u, axis=0, prepend=np.zeros((1, 3), int))
    top = np.maximum.accumulate(np.concatenate([[-1], g[:-1]])) + 1
    out = {'n': len(f), 'v': varint((np.abs(dv) * 2 - (dv < 0)).T.reshape(-1)), 'i': varint(top - g)}
    if feet:                               # b: one bit per point, 1 = moves with the height of the rails
        from scipy.spatial import cKDTree
        far = cKDTree(np.array(feet)).query(u / Q)[0] > 0.07
        out['b'] = base64.b64encode(np.packbits(far).tobytes()).decode()
    return out


def jobs():
    J = [('part', k, v[1]) for k, v in track.PARTS.items()]
    if LANES != 2:
        return J
    J += [('prop', k, v[1]) for k, v in props.PROPS.items()]
    J += [('car', k, v[1]) for k, v in cars.CARS.items()] + [('wheel', k, lambda k=k: cars.wheel(k)) for k in cars.CARS]
    return J


def share(L):
    if len(sys.argv) > 2 and '/' not in sys.argv[2]:  # names instead of a shard
        return [j for j in L if j[1] in sys.argv[2:]]
    k, n = (int(q) for q in (sys.argv[2] if len(sys.argv) > 2 else '0/1').split('/'))
    return L[k::n]


def lay_flat(P, turns):
    """How a part lies on the bed: the given turns, then the turn about the upright axis that fits the smallest square."""
    v = np.concatenate([[tuple(p.co) for p in o.data.vertices] for o in P.values()])
    for ax, a in turns:
        c, s, i = math.cos(rad(a)), math.sin(rad(a)), 'xyz'.index(ax)
        j, k = (i + 1) % 3, (i + 2) % 3
        v[:, j], v[:, k] = c * v[:, j] - s * v[:, k], s * v[:, j] + c * v[:, k]
    size = {}
    for a in range(0, 90, 3):
        c, s = math.cos(rad(a)), math.sin(rad(a))
        size[a] = max(np.ptp(c * v[:, 0] - s * v[:, 1]), np.ptp(s * v[:, 0] + c * v[:, 1]))
    a = min(size, key=size.get)
    if size[0] <= 170:
        a = 0
    if size[a] > 180 or np.ptp(v[:, 2]) > 180:
        print('  TOO BIG for a 180 mm bed: %.0f x %.0f' % (size[a], np.ptp(v[:, 2])))
    return turns + ([['z', a]] if a else [])


def mesh():
    os.makedirs(CACHE, exist_ok=True)
    for kind, k, fn in share(jobs()):
        reset()
        JOINTS.clear()
        FOOT.clear()
        P = fn()
        d = {r: pack(o, kind + ' ' + k + ' ' + r, FOOT if kind == 'part' and r in ('railA', 'railB') else None) for r, o in P.items()}
        if kind == 'part':
            d = dict(mesh=d, tabs=list(JOINTS), lay=lay_flat(P, track.PRINT.get(k, [])))
        json.dump(d, open('%s/%s-%s.json' % (CACHE, kind, k), 'w'), separators=(',', ':'))
        print(kind, k, sum(q['n'] for q in (d['mesh'] if kind == 'part' else d).values()), 'triangles', flush=True)


# ---------------------------------------------------------------- menu pictures
COL = dict(road='#3b4460', railA='#ff6b2c', railB='#fff4e2', line='#f4f7ff', support='#19a7c9', blue='#2f8fe6', white='#ffffff', grey='#8b97ab', dark='#23283a', red='#e23b3b', yellow='#ffc53a', green='#3fae5a',
           brown='#9a6238', orange='#ff8a2b', pink='#ff7fae', skin='#ffcfa3', grass='#8bd45a', sand='#f0d089', glass='#0f1c38', tire='#23283a', rim='#e6edf5', body='#e23b3b', trim='#ffffff', helmet='#ffc53a', lamp='#fff3c0')


def paint(P):
    for role, o in P.items():
        o.data.materials.clear()
        o.data.materials.append(material(role, COL[role], .42, 0, .25))
        crease(o)


def snap(obs, path, d, zoom=1.0, size=(240, 160)):
    bpy.context.view_layer.update()
    from mathutils import Vector
    v = np.concatenate([[tuple(p.co) for p in o.data.vertices] for o in obs])
    d = np.array(d, float) / np.linalg.norm(d)
    side = np.cross((0, 0, 1), d)
    side /= np.linalg.norm(side)
    up = np.cross(d, side)
    a, b, c = v @ side, v @ up, v @ d
    mid = side * (a.min() + a.max()) / 2 + up * (b.min() + b.max()) / 2 + d * (c.min() + c.max()) / 2
    w = max(a.max() - a.min(), (b.max() - b.min()) * size[0] / size[1]) * 1.07 / zoom
    for i, o in enumerate([q for q in bpy.data.objects if q.type == 'LIGHT']):
        loc = ((60, -140, 190), (160, 90, 70), (-150, 60, 120))[i]
        o.location = Vector(loc) * (w / 160) + Vector(mid)
        o.data.energy = (5.5e5, 2.0e5, 2.2e5)[i] * (w / 160) ** 2
        o.data.size = (90, 60, 80)[i] * w / 160
        o.rotation_euler = (Vector(mid) - o.location).to_track_quat('-Z', 'Y').to_euler()
    shoot(path, tuple(mid + d * 2500), tuple(mid), size=size, samples=20, transparent=True, ortho=w)


def pics():
    os.makedirs(CACHE + '/pics', exist_ok=True)
    PC = pieces.build()
    J = [('piece', k) for k in PC] + [('part', k) for k in track.PARTS if not k.endswith('x')] + [('prop', k) for k in props.PROPS] + [('car', k) for k in cars.CARS]
    for kind, k in share(J):
        reset()
        studio(world=.75)
        obs = []

        def add(P, x=0, y=0, z=0, r=0):
            paint(P)
            obs.extend(move(o, x=x, y=y, z=z, rz=r) for o in P.values())
        d = (-.62, -.9, .95)
        if kind == 'piece':
            p = PC[k]
            for i, x, y, z, r in p['parts']:
                add(track.PARTS[i][1](), x, y, z, r)
            d = (-1, -.45, 1.25)
            if k == 'loop':
                d = (-.55, -1, .55)
            elif k in ('up', 'down', 'jump', 'hump', 'steepup', 'steepdown'):
                d = (-.5, -1, .7)
        elif kind == 'part':
            add(track.PARTS[k][1]())
        elif kind == 'car':
            add(cars.whole(k))
            d = (.9, -1, .7)
        else:
            add(props.PROPS[k][1]())
            d = {'over': (1, -.5, .4), 'side': (.35, -1, .5), 'road': (-.7, -1, .8)}[props.PROPS[k][2]]
            if k == 'star':
                d = (1, -.6, .4)
        snap(obs, '%s/pics/%s-%s.png' % (CACHE, kind, k), d)
        print(kind, k, flush=True)


def webp(path):
    from PIL import Image
    b = io.BytesIO()
    Image.open(path).convert('RGBA').save(b, 'WEBP', quality=80, method=6)
    return 'data:image/webp;base64,' + base64.b64encode(b.getvalue()).decode()


def packall():
    load = lambda kind, k: json.load(open('%s/%s-%s.json' % (CACHE, kind, k)))
    pic = lambda kind, k: webp('%s/pics/%s-%s.png' % (CACHE, kind, k))
    parts = {k: dict(load('part', k), name=v[0]) for k, v in track.PARTS.items()}
    head = '// Generated by tools/racetrack/blender/bake.py from Blender models. Do not edit by hand.\n'
    if LANES != 2:
        D = dict(W=W, face=LUG_FACE, pieces=pieces.build(), parts=parts)
        js = head + '// The track parts with %d lane%s (same format as models-racetrack.js). Loaded when the visitor picks that width.\n' % (LANES, '' if LANES == 1 else 's')
        js += '(window.MM_RACETRACK_LANES = window.MM_RACETRACK_LANES || {})[%d] = ' % LANES + json.dumps(D, separators=(',', ':')) + ';\n'
        open(OUT, 'w').write(js)
        print(OUT, len(js) // 1000, 'kB')
        return
    P = {k: dict(v, pic=pic('piece', k)) for k, v in pieces.build().items()}
    D = dict(q=Q, U=U, W=W, T=T, level=LEVEL, face=LUG_FACE,
             pieces=P,
             parts={k: dict(v, pic=pic('part', k.replace('x', ''))) for k, v in parts.items()},
             props={k: dict(v[3], name=v[0], kind=v[2], mesh=load('prop', k), pic=pic('prop', k), lay=props.PRINT.get(k, [])) for k, v in props.PROPS.items()},
             cars={k: dict(name=v[0], mesh=load('car', k), wheel=load('wheel', k), wheels=v[2], pic=pic('car', k)) for k, v in cars.CARS.items()})
    js = head
    js += '// Meshes: v = points (1/%d mm; x along the road, y left, z up; differences, all x then y then z), i = triangles (distance below the next new point). Both are varints in base64. b = one bit per point: moves with the rail height. tabs = [x, y, direction] of the ends with puzzle tabs.\n' % Q
    js += 'window.MM_RACETRACK = ' + json.dumps(D, separators=(',', ':')) + ';\n'
    open(OUT, 'w').write(js)
    print(OUT, len(js) // 1000, 'kB')


if __name__ == '__main__':
    {'mesh': mesh, 'pics': pics, 'pack': packall}[sys.argv[1]]()
