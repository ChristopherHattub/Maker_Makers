"""Mesh helpers for the Trophy Maker parts: turned and moulded solids, swept bars, leaves, sculpted (implicit) shapes, checks.

A mesh is an `M` (v: n x 3 float, f: m x 3 int), millimetres, z up, the front faces -y. Every shell is closed; shells may overlap.
"""
import math

import numpy as np

TAU = 2 * math.pi


class M:
    def __init__(self, v=None, f=None):
        self.v = np.zeros((0, 3)) if v is None else np.asarray(v, float)
        self.f = np.zeros((0, 3), int) if f is None else np.asarray(f, int)

    def __add__(self, o):
        return M(np.concatenate([self.v, o.v]), np.concatenate([self.f, o.f + len(self.v)]))

    def move(self, x=0, y=0, z=0):
        return M(self.v + [x, y, z], self.f)

    def scale(self, x, y=None, z=None):
        y = x if y is None else y
        z = x if z is None else z
        f = self.f if x * y * z > 0 else self.f[:, ::-1]
        return M(self.v * [x, y, z], f)

    def rot(self, axis, deg):
        a = math.radians(deg)
        c, s = math.cos(a), math.sin(a)
        r = {'x': [[1, 0, 0], [0, c, -s], [0, s, c]], 'y': [[c, 0, s], [0, 1, 0], [-s, 0, c]], 'z': [[c, -s, 0], [s, c, 0], [0, 0, 1]]}[axis]
        return M(self.v @ np.array(r).T, self.f)

    def mapped(self, fn):
        return M(fn(self.v.copy()), self.f)


def join(ms):
    out = M()
    vs, fs, n = [], [], 0
    for m in ms:
        vs.append(m.v)
        fs.append(m.f + n)
        n += len(m.v)
    return M(np.concatenate(vs), np.concatenate(fs)) if vs else out


def ring_of(m, n, r=0, start=0, z=0):
    return join([m.move(x=0, y=-r, z=z).rot('z', start + i * 360 / n) for i in range(n)])


# ---------------------------------------------------------------- profiles
def prof(*items):
    """Points (r, z); a third number bulges the segment that ends there (+ swells to the right of travel, - hollows), a 4th is the step count."""
    out = [tuple(items[0][:2])]
    for q in items[1:]:
        a, b = np.array(out[-1], float), np.array(q[:2], float)
        k = q[2] if len(q) > 2 else 0
        if not k:
            out.append(tuple(b))
            continue
        n = int(q[3]) if len(q) > 3 else 7
        d = b - a
        nrm = np.array([d[1], -d[0]])
        ang = 4 * math.atan(abs(k))          # k is the bulge: tan(quarter of the arc angle)
        rad = np.linalg.norm(d) / 2 / math.sin(ang / 2)
        mid = (a + b) / 2
        h = rad * math.cos(ang / 2)
        c = mid - nrm / np.linalg.norm(nrm) * h * math.copysign(1, k)
        t0 = math.atan2(*(a - c)[::-1])
        s = math.copysign(1, k)
        for i in range(1, n + 1):
            t = t0 + s * ang * i / n
            out.append(tuple(c + rad * np.array([math.cos(t), math.sin(t)])) if i < n else tuple(b))
    return out


def lathe(p, seg=72, mod=None):
    """Turned solid. p: (r, z) from the bottom axis up to the top axis. mod(theta, r, z) may change r."""
    p = [tuple(q) for q in p]
    q = [p[0]]
    for a in p[1:]:
        if abs(a[0] - q[-1][0]) + abs(a[1] - q[-1][1]) > 1e-4:
            q.append(a)
    p = q
    if p[0][0] > 1e-6:
        p = [(0, p[0][1])] + p
    if p[-1][0] > 1e-6:
        p = p + [(0, p[-1][1])]
    th = np.arange(seg) / seg * TAU
    v = [[0, 0, p[0][1]]]
    rings = []
    for r, z in p[1:-1]:
        rr = np.full(seg, max(r, 0.02)) if mod is None else np.maximum(mod(th, r, z), 0.02)
        rings.append(len(v))
        v += list(np.stack([rr * np.cos(th), rr * np.sin(th), np.full(seg, z)], 1))
    top = len(v)
    v.append([0, 0, p[-1][1]])
    f = []
    i = np.arange(seg)
    j = (i + 1) % seg
    f.append(np.stack([np.zeros(seg, int), rings[0] + j, rings[0] + i], 1))
    for a, b in zip(rings, rings[1:]):
        f.append(np.stack([a + i, a + j, b + j], 1))
        f.append(np.stack([a + i, b + j, b + i], 1))
    f.append(np.stack([np.full(seg, top), rings[-1] + i, rings[-1] + j], 1))
    return M(v, np.concatenate(f))


# ---------------------------------------------------------------- plans (counter-clockwise outlines around the origin)
def rounded(pts, rc, n=6):
    pts = [np.array(p, float) for p in pts]
    out = []
    for i, p in enumerate(pts):
        a, b = pts[i - 1] - p, pts[(i + 1) % len(pts)] - p
        la, lb = np.linalg.norm(a), np.linalg.norm(b)
        a, b = a / la, b / lb
        ang = math.acos(np.clip(a @ b, -1, 1))
        t = min(rc / math.tan(ang / 2), la * 0.48, lb * 0.48)
        r = t * math.tan(ang / 2)
        bis = (a + b) / np.linalg.norm(a + b)
        c = p + bis * r / math.sin(ang / 2)
        s, e = p + a * t - c, p + b * t - c
        t0, t1 = math.atan2(s[1], s[0]), math.atan2(e[1], e[0])
        d = (t1 - t0 + math.pi) % TAU - math.pi
        for k in range(n + 1):
            q = t0 + d * k / n
            out.append(c + r * np.array([math.cos(q), math.sin(q)]))
    return np.array(out)


def rect(w, d, rc=3, n=6):
    return rounded([(-w / 2, -d / 2), (w / 2, -d / 2), (w / 2, d / 2), (-w / 2, d / 2)], rc, n)


def cutrect(w, d, c, rc=1.2, n=3):
    a, b = w / 2, d / 2
    return rounded([(-a + c, -b), (a - c, -b), (a, -b + c), (a, b - c), (a - c, b), (-a + c, b), (-a, b - c), (-a, -b + c)], rc, n)


def ngon(n, apothem, rc=2, k=5, turn=0):
    R = apothem / math.cos(math.pi / n)
    return rounded([(R * math.cos(TAU * (i + .5) / n - math.pi / 2 + turn), R * math.sin(TAU * (i + .5) / n - math.pi / 2 + turn)) for i in range(n)], rc, k)


def circle(r, n=96):
    t = np.arange(n) / n * TAU
    return np.stack([r * np.cos(t), r * np.sin(t)], 1)


def star(n, R, r, rc=1.5, k=4):
    p = []
    for i in range(2 * n):
        a = math.pi / 2 + i * math.pi / n
        q = R if i % 2 == 0 else r
        p.append((q * math.cos(a), q * math.sin(a)))
    return rounded(p, rc, k)


def scallop(n, r, amp, seg=8):
    t = np.arange(n * seg) / (n * seg) * TAU
    rr = r + amp * (np.abs(np.cos(t * n / 2)) ** 0.7 - 1)
    return np.stack([rr * np.cos(t), rr * np.sin(t)], 1)


def heart2d(w, n=90):
    t = np.arange(n) / n * TAU
    x = 16 * np.sin(t) ** 3
    y = 13 * np.cos(t) - 5 * np.cos(2 * t) - 2 * np.cos(3 * t) - np.cos(4 * t)
    p = np.stack([x, y], 1)[::-1] * w / 32
    p[:, 1] -= (p[:, 1].max() + p[:, 1].min()) / 2
    # even spacing
    d = np.r_[0, np.cumsum(np.linalg.norm(np.diff(np.r_[p, p[:1]], axis=0), axis=1))]
    s = np.arange(n) / n * d[-1]
    q = np.r_[p, p[:1]]
    return np.stack([np.interp(s, d, q[:, 0]), np.interp(s, d, q[:, 1])], 1)


def offset(plan, o):
    p = np.asarray(plan)
    a, b = np.roll(p, 1, 0), np.roll(p, -1, 0)
    n1 = np.stack([(p - a)[:, 1], -(p - a)[:, 0]], 1)
    n2 = np.stack([(b - p)[:, 1], -(b - p)[:, 0]], 1)
    n1 /= np.linalg.norm(n1, axis=1)[:, None]
    n2 /= np.linalg.norm(n2, axis=1)[:, None]
    m = n1 + n2
    m /= np.linalg.norm(m, axis=1)[:, None]
    c = np.maximum((m * n1).sum(1), 0.5)
    return p + m / c[:, None] * o


def moulded(plan, profile):
    """A plan outline carried up a profile of (offset from the outline, z)."""
    n = len(plan)
    pr = [tuple(q) for q in profile]
    a, b = np.asarray(plan), np.roll(plan, -1, 0)
    w = a[:, 0] * b[:, 1] - a[:, 1] * b[:, 0]
    cx, cy = ((a + b) * w[:, None]).sum(0) / (3 * w.sum())       # the caps fan out from the middle of the outline
    v = [[cx, cy, pr[0][1]]]
    rings = []
    for o, z in pr:
        rings.append(len(v))
        v += [[x, y, z] for x, y in offset(plan, o)]
    top = len(v)
    v.append([cx, cy, pr[-1][1]])
    i = np.arange(n)
    j = (i + 1) % n
    f = [np.stack([np.zeros(n, int), rings[0] + j, rings[0] + i], 1)]
    for a, b in zip(rings, rings[1:]):
        f += [np.stack([a + i, a + j, b + j], 1), np.stack([a + i, b + j, b + i], 1)]
    f.append(np.stack([np.full(n, top), rings[-1] + i, rings[-1] + j], 1))
    return M(v, np.concatenate(f))


def slab(plan, t, bev=0.8, seg=3):
    """Plan extruded z = 0..t with rounded edges, then usually stood up with .rot('x', 90)."""
    p = [(-bev, 0)] + [(-bev + bev * math.sin(a), bev - bev * math.cos(a)) for a in np.linspace(0, math.pi / 2, seg + 1)[1:]]
    p += [(-bev + bev * math.cos(a), t - bev + bev * math.sin(a)) for a in np.linspace(0, math.pi / 2, seg + 1)]
    return moulded(plan, p)


# ---------------------------------------------------------------- balls, bars, sweeps
def ball(r, n=16, sx=1, sy=1, sz=1):
    t = np.linspace(-math.pi / 2, math.pi / 2, max(n // 2 + 1, 5))
    return lathe([(r * math.cos(a), r * math.sin(a)) for a in t], n).scale(sx, sy, sz)


def spline(pts, n=48):
    """Catmull-Rom through the points (any dimension)."""
    p = np.asarray(pts, float)
    q = np.vstack([2 * p[0] - p[1], p, 2 * p[-1] - p[-2]])
    out = []
    m = len(p) - 1
    for t in np.linspace(0, m, n):
        i = min(int(t), m - 1)
        u = t - i
        a, b, c, d = q[i], q[i + 1], q[i + 2], q[i + 3]
        out.append(0.5 * (2 * b + (c - a) * u + (2 * a - 5 * b + 4 * c - d) * u * u + (3 * b - a - 3 * c + d) * u ** 3))
    return np.array(out)


def sweep(path, rad, wide=1.0, seg=12, up=(0, 1, 0), round_ends=True, section=None):
    """Bar along a path. rad: number or one per point; wide: how much thicker it is along `up` than across. section(theta) shapes it."""
    p = np.asarray(path, float)
    n = len(p)
    rad = np.full(n, rad, float) if np.isscalar(rad) else np.interp(np.linspace(0, 1, n), np.linspace(0, 1, len(rad)), rad)
    wide = np.full(n, wide, float) if np.isscalar(wide) else np.interp(np.linspace(0, 1, n), np.linspace(0, 1, len(wide)), wide)
    t = np.gradient(p, axis=0)
    t /= np.linalg.norm(t, axis=1)[:, None]
    if round_ends:
        k = np.array([0.98, 0.8, 0.45])
        g = np.sqrt(1 - k ** 2)
        p = np.vstack([[p[0] - t[0] * rad[0] * q for q in k], p, [p[-1] + t[-1] * rad[-1] * q for q in k[::-1]]])
        t = np.vstack([[t[0]] * 3, t, [t[-1]] * 3])
        rad = np.r_[rad[0] * g, rad, rad[-1] * g[::-1]]
        wide = np.r_[[wide[0]] * 3, wide, [wide[-1]] * 3]
        n += 6
    up = np.asarray(up, float)
    b = np.cross(t, up)
    b /= np.linalg.norm(b, axis=1)[:, None]
    u = np.cross(b, t)
    th = np.arange(seg) / seg * TAU
    s = np.ones(seg) if section is None else section(th)
    v = (p[:, None] + rad[:, None, None] * s[None, :, None] * (np.cos(th)[None, :, None] * b[:, None] + wide[:, None, None] * np.sin(th)[None, :, None] * u[:, None])).reshape(-1, 3)
    v = np.vstack([v, p[0], p[-1]])
    i = np.arange(seg)
    j = (i + 1) % seg
    f = []
    for a in range(n - 1):
        A, B = a * seg, (a + 1) * seg
        f += [np.stack([A + i, A + j, B + j], 1), np.stack([A + i, B + j, B + i], 1)]
    f += [np.stack([np.full(seg, n * seg), j, i], 1), np.stack([np.full(seg, n * seg + 1), (n - 1) * seg + i, (n - 1) * seg + j], 1)]
    m = M(v, np.concatenate(f))
    return m if volume(m) > 0 else M(m.v, m.f[:, ::-1])


def torus(R, r, n=64, k=12, sz=1):
    t = np.arange(k) / k * TAU
    v = []
    for a in np.arange(n) / n * TAU:
        v += [[(R + r * math.cos(b)) * math.cos(a), (R + r * math.cos(b)) * math.sin(a), r * sz * math.sin(b)] for b in t]
    f = []
    for i in range(n):
        for j in range(k):
            a, b, c, d = i * k + j, ((i + 1) % n) * k + j, ((i + 1) % n) * k + (j + 1) % k, i * k + (j + 1) % k
            f += [[a, b, c], [a, c, d]]
    return M(v, f)


def leaf(L, W, curl=0.0, thick=0.9, lobes=0, nu=14, nv=6, vee=0.18, point=0.6):
    """A leaf from the origin along +z, its face towards -y. curl bends the tip towards -y (radians); lobes notches the edge."""
    u = np.linspace(0, 1, nu)
    w = np.sin(math.pi * np.clip(u * 0.94 + 0.06, 0, 1) ** point) ** 0.8
    if lobes:
        w = w * (0.8 + 0.2 * np.abs(np.sin(math.pi * lobes * u)) ** 0.6)
    w = np.maximum(w, 0.16) * W / 2
    s = np.linspace(-1, 1, nv + 1)
    ang = curl * u ** 1.6
    dy = np.r_[0, np.cumsum(-np.sin((ang[1:] + ang[:-1]) / 2) * L / (nu - 1))]
    dz = np.r_[0, np.cumsum(np.cos((ang[1:] + ang[:-1]) / 2) * L / (nu - 1))]
    front, back = [], []
    for i in range(nu):
        ny, nz = -math.cos(ang[i]), -math.sin(ang[i])
        for q in s:
            lift = -vee * abs(q) * w[i]                    # edges fold back, so the midrib stands proud
            t = thick * (0.35 + 0.65 * (1 - q * q)) * (0.62 + 0.38 * math.sin(math.pi * min(1, .15 + u[i] * .85)))
            c = np.array([q * w[i], dy[i], dz[i]])
            nn = np.array([0, ny, nz])
            front.append(c + nn * (lift + t / 2))
            back.append(c + nn * (lift - t / 2))
    k = nv + 1
    n = nu * k
    v = np.array(front + back)
    f = []
    for i in range(nu - 1):
        for j in range(nv):
            a, b, c, d = i * k + j, i * k + j + 1, (i + 1) * k + j + 1, (i + 1) * k + j
            f += [[a, b, c], [a, c, d], [n + a, n + c, n + b], [n + a, n + d, n + c]]
    edge = [i * k for i in range(nu)][::-1] + list(range(1, k)) + [i * k + nv for i in range(1, nu)] + [(nu - 1) * k + j for j in range(nv - 1, 0, -1)]
    for a, b in zip(edge, edge[1:] + edge[:1]):
        f += [[b, a, n + a], [b, n + a, n + b]]
    m = M(v, f)
    return m if volume(m) > 0 else M(m.v, m.f[:, ::-1])


# ---------------------------------------------------------------- sculpted shapes (signed distance fields)
class Clay:
    """Smoothly blended blobs on a grid. add(kind, ..., k=blend) unions, cut(...) carves."""
    def __init__(self, lo, hi, res=0.4):
        self.lo, self.res = np.array(lo, float), res
        self.n = np.ceil((np.array(hi, float) - self.lo) / res).astype(int) + 1
        self.d = np.full(self.n, 9.0, np.float32)

    def _box(self, a, b, pad):
        i = np.clip(np.floor((np.minimum(a, b) - pad - self.lo) / self.res).astype(int), 0, self.n - 1)
        j = np.clip(np.ceil((np.maximum(a, b) + pad - self.lo) / self.res).astype(int) + 1, 1, self.n)
        ax = [self.lo[k] + self.res * np.arange(i[k], j[k], dtype=np.float32) for k in range(3)]
        return tuple(slice(i[k], j[k]) for k in range(3)), np.meshgrid(*ax, indexing='ij', sparse=True)

    def _mix(self, sl, q, k, cut=False):
        d = self.d[sl]
        if cut:
            q = -q
            h = np.clip(0.5 - 0.5 * (d - q) / max(k, 1e-3), 0, 1) if k else (q > d).astype(np.float32)
            self.d[sl] = d + (q - d) * h + k * h * (1 - h)
        elif k:
            h = np.clip(0.5 + 0.5 * (d - q) / k, 0, 1)
            self.d[sl] = d + (q - d) * h - k * h * (1 - h)
        else:
            self.d[sl] = np.minimum(d, q)

    def limb(self, a, b, ra, rb=None, k=1.0, cut=False, flat=None):
        """Tapered capsule; flat=(axis vector, factor) squashes it along an axis."""
        a, b = np.array(a, float), np.array(b, float)
        rb = ra if rb is None else rb
        sl, (X, Y, Z) = self._box(a, b, max(ra, rb) + k + 1.5)
        d = b - a
        L = max(d @ d, 1e-6)
        t = np.clip(((X - a[0]) * d[0] + (Y - a[1]) * d[1] + (Z - a[2]) * d[2]) / L, 0, 1)
        px, py, pz = X - a[0] - t * d[0], Y - a[1] - t * d[1], Z - a[2] - t * d[2]
        if flat is not None:
            n = np.array(flat[0], float)
            n /= np.linalg.norm(n)
            s = px * n[0] + py * n[1] + pz * n[2]
            px, py, pz = px + n[0] * s * (flat[1] - 1), py + n[1] * s * (flat[1] - 1), pz + n[2] * s * (flat[1] - 1)
        self._mix(sl, (np.sqrt(px * px + py * py + pz * pz) - (ra + (rb - ra) * t)).astype(np.float32), k, cut)
        return self

    def blob(self, c, r, k=1.0, cut=False, rot=None):
        """Ellipsoid with radii r (number or 3); rot = (axis, degrees)."""
        c = np.array(c, float)
        r = np.full(3, r, float) if np.isscalar(r) else np.array(r, float)
        sl, (X, Y, Z) = self._box(c, c, r.max() + k + 1.5)
        x, y, z = X - c[0], Y - c[1], Z - c[2]
        if rot:
            for ax, deg in (rot if isinstance(rot, list) else [rot]):
                t = math.radians(-deg)
                C, S = math.cos(t), math.sin(t)
                if ax == 'x':
                    y, z = C * y - S * z, S * y + C * z
                elif ax == 'y':
                    x, z = C * x + S * z, -S * x + C * z
                else:
                    x, y = C * x - S * y, S * x + C * y
        k0 = np.sqrt((x / r[0]) ** 2 + (y / r[1]) ** 2 + (z / r[2]) ** 2)
        k1 = np.sqrt((x / r[0] ** 2) ** 2 + (y / r[1] ** 2) ** 2 + (z / r[2] ** 2) ** 2)
        self._mix(sl, (k0 * (k0 - 1) / np.maximum(k1, 1e-6)).astype(np.float32), k, cut)
        return self

    def field(self, a, b, fn, k=1.0, cut=False):
        sl, (X, Y, Z) = self._box(np.array(a, float), np.array(b, float), k + 1)
        self._mix(sl, np.broadcast_to(fn(X, Y, Z), self.d[sl].shape).astype(np.float32), k, cut)
        return self

    def mirror(self):
        """Copy the x > 0 half to x < 0 (the grid must be symmetric)."""
        self.d = np.minimum(self.d, self.d[::-1])
        return self

    def mesh(self, tris=9000, floor=None, smooth=2):
        import fast_simplification
        from skimage.measure import label, marching_cubes
        d = self.d.copy()
        if floor is not None:
            z = self.lo[2] + self.res * np.arange(self.n[2])
            d = np.maximum(d, (floor - z)[None, None, :])
        lab = label(d < 0)
        if lab.max() > 1:                                  # keep the biggest lump
            keep = np.bincount(lab[lab > 0]).argmax()
            d[(lab > 0) & (lab != keep)] = 0.5
        d = np.pad(d, 1, constant_values=5)
        v, f, _, _ = marching_cubes(d, 0)
        v = (v - 1) * self.res + self.lo
        f = f[:, ::-1]
        v, f = tidy(v, f)
        for _ in range(smooth):
            v = smooth_step(smooth_step(v, f, 0.5), f, -0.52)
        for agg in (4, 2, 0):
            v2, f2 = fast_simplification.simplify(v.astype(np.float32), f.astype(np.int32), target_count=min(tris, len(f)), agg=agg)
            v2, f2 = tidy(v2.astype(float), f2)
            if not problems(M(v2, f2)) and len(f2) < tris * 1.15:
                break
        else:
            v2, f2 = blender_decimate(v, f, tris)
        m = M(v2, f2)
        return m if volume(m) > 0 else M(m.v, m.f[:, ::-1])


def blender_decimate(v, f, tris):
    import bpy
    me = bpy.data.meshes.new('d')
    me.from_pydata(v.tolist(), [], f.tolist())
    ob = bpy.data.objects.new('d', me)
    bpy.context.scene.collection.objects.link(ob)
    md = ob.modifiers.new('d', 'DECIMATE')
    md.ratio = tris / len(f)
    md.use_collapse_triangulate = True
    out = ob.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh()
    out.calc_loop_triangles()
    v2 = np.array([x.co for x in out.vertices], float)
    f2 = np.array([t.vertices for t in out.loop_triangles])
    bpy.data.objects.remove(ob)
    return tidy(v2, f2)


def smooth_step(v, f, w):
    e = np.concatenate([f[:, [0, 1]], f[:, [1, 2]], f[:, [2, 0]]])
    s, c = np.zeros_like(v), np.zeros(len(v))
    np.add.at(s, e[:, 0], v[e[:, 1]])
    np.add.at(c, e[:, 0], 1)
    return v + w * (s / np.maximum(c, 1)[:, None] - v)


def tidy(v, f):
    f = f[(f[:, 0] != f[:, 1]) & (f[:, 1] != f[:, 2]) & (f[:, 0] != f[:, 2])]
    u, inv = np.unique(f, return_inverse=True)
    return v[u], inv.reshape(-1, 3)


# ---------------------------------------------------------------- checks
def volume(m):
    a, b, c = m.v[m.f[:, 0]], m.v[m.f[:, 1]], m.v[m.f[:, 2]]
    return float((a * np.cross(b, c)).sum() / 6)


def problems(m):
    """Count of directed edges without exactly one partner (0 = closed and manifold)."""
    f = m.f
    e = np.concatenate([f[:, [0, 1]], f[:, [1, 2]], f[:, [2, 0]]]).astype(np.int64)
    n = len(m.v) + 1
    a = np.sort(e[:, 0] * n + e[:, 1])
    b = np.sort(e[:, 1] * n + e[:, 0])
    dup = int((a[1:] == a[:-1]).sum())
    return dup + (0 if np.array_equal(a, b) else int(len(np.setdiff1d(a, b))))
