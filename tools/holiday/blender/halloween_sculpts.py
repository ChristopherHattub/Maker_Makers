from kit import *


# ---------------------------------------------------------------- ghosts: a sheet dropped over a dummy with the cloth simulation
def draped(dummy, size, top, frames=70):
    """Drops a round sheet on the dummy and lets it settle, then gives it body."""
    N, M = 26, 84; v, f = [(0, 0, top)], []
    for r in range(1, N + 1):
        for i in range(M):
            a = TAU * i / M; q = size * r / N; v.append((q * math.sin(a), q * math.cos(a), top))
    f += [[0, 1 + i, 1 + (i + 1) % M] for i in range(M)]
    for r in range(N - 1):
        for i in range(M):
            j = (i + 1) % M; f.append([1 + r * M + i, 1 + (r + 1) * M + i, 1 + (r + 1) * M + j, 1 + r * M + j])
    # the simulation runs z up
    d = tf(dummy, lambda x, y, z: (x, -z, y)); outward(d); d.modifiers.new('c', 'COLLISION'); d.collision.thickness_outer = 0.6; d.collision.cloth_friction = 6
    s = obj(v, f); m = s.modifiers.new('cloth', 'CLOTH'); c = m.settings
    c.quality = 5; c.mass = 0.25; c.tension_stiffness = 8; c.compression_stiffness = 6; c.shear_stiffness = 2; c.bending_stiffness = 0.12; c.air_damping = 0.6; c.time_scale = 1
    m.collision_settings.distance_min = 0.6; m.collision_settings.use_self_collision = True; m.collision_settings.self_distance_min = 0.8; m.collision_settings.collision_quality = 3
    bpy.context.scene.gravity = (0, 0, -260); sc = bpy.context.scene; sc.frame_start = 1; sc.frame_end = frames; m.point_cache.frame_end = frames
    for k in range(1, frames + 1): sc.frame_set(k)
    applied(s); bpy.data.objects.remove(d)
    return tf(s, lambda x, y, z: (x, z, -y))


def ghost_from(sheet, floor):
    """The settled sheet as a solid body: filled down to the bed, hem kept."""
    tf(sheet, lambda x, y, z: (x, max(y, floor), z))
    o = modify(sheet, 'SOLIDIFY', thickness=1.6, offset=1)
    return o


GHOSTS = {  # head, body, arms: what is under the sheet
    'ghost-classic': (lambda: [ball(0, 52, 0, 21), lathe([(20, 0.5), (18.5, 26), (14, 50)], 32)] + arms([(14, 32, 0, 6), (25, 36, 5, 5.6), (30, 43, 7, 5)]), 88, 76),
    'ghost-chubby': (lambda: [ball(0, 36, 0, 26, 1, 0.98, 0.95), lathe([(24, 0.5), (25, 18), (22, 36)], 32)] + arms([(20, 26, 2, 5), (31, 25, 7, 5.4)]), 80, 66),
    'ghost-boo': (lambda: [ball(0, 54, 2, 20), lathe([(21, 0.5), (18, 28), (13, 50)], 32), ball(0, 22, 8, 18, 1, 1.2, 1)] + arms([(12, 34, 4, 5.5), (21, 38, 16, 6.5), (22, 42, 22, 6)]), 92, 80),
    'ghost-cat': (lambda: [ball(0, 46, 0, 22, 1.1, 0.95, 1), lathe([(19, 0.5), (17, 24), (13, 42)], 32)] + [outward(tf(lathe([(9, 0), (1.6, 17)], 16), lambda x, y, z, s=s: (x + s * (13 + y * 0.16), y + 59, z * 0.7))) for s in (-1, 1)], 84, 82),
}


def arms(p):
    return [rod(p, 16), rod([(-a, b, c, r) for a, b, c, r in p], 16)]


def ghost(kind):
    under, size, top = GHOSTS[kind]
    s = draped(melt(under(), 1.4, 5), size, top)
    tf(s, lambda x, y, z: (x, max(y, 0.8), z))
    return [modify(s, 'SOLIDIFY', thickness=1.8, offset=0.6), melt(under(), 1.4, 5)]


for _k in GHOSTS: sculpt(cells=60, voxel=1.5, smooth=16, name=_k)(lambda k=_k: ghost(k))


# ---------------------------------------------------------------- witch hats: brim plane at y = 0, crown about 10 mm in radius at the brim
def crown(bends, crinkle=0.35, base=10.0, seg=48):
    """A cone along a bent spine [(x, y, z, radius)], with crinkles that pile up where it bends."""
    p = spline(bends, 8); v, f = [], []; n = len(p)
    for k, q in enumerate(p):
        d = (Vector(p[min(k + 1, n - 1)][:3]) - Vector(p[max(k - 1, 0)][:3])).normalized(); a = Vector((0, 0, 1)); a = (a - d * a.dot(d)).normalized(); b = d.cross(a)
        t = k / (n - 1); r = q[3] * (1 + crinkle * 0.22 * math.sin(k * 1.35) * min(1, t * 4) * (1 - t * 0.4))
        for i in range(seg):
            w = TAU * i / seg; g = r * (1 + crinkle * 0.05 * math.sin(w * 5 + k * 0.5)); v.append(Vector(q[:3]) + a * g * math.cos(w) + b * g * math.sin(w))
    for k in range(n - 1):
        for i in range(seg): j = (i + 1) % seg; f.append([k * seg + i, k * seg + j, (k + 1) * seg + j, (k + 1) * seg + i])
    f.append(list(range(seg))[::-1]); f.append([(n - 1) * seg + i for i in range(seg)])
    return outward(obj(v, f))


def brim(r, thick=1.3, wave=0.0, count=5, curl=0.0, dip=0.0, seed=0.0):
    v, f, S, R = [], [], 72, 16
    def top(q, a): t = q / r; return curl * t ** 3 + wave * math.sin(a * count + seed) * max(0, t - 0.45) / 0.55 - dip * t * t
    rows = [(0.02, 0)] + [(r * (k / R), 0) for k in range(1, R + 1)]
    for side in (0, 1):
        for q, _ in rows:
            for i in range(S): a = TAU * i / S; v.append((q * math.sin(a), top(q, a) - thick * side, q * math.cos(a)))
    n = len(rows)
    for k in range(n - 1):
        for i in range(S):
            j = (i + 1) % S; f.append([k * S + i, k * S + j, (k + 1) * S + j, (k + 1) * S + i]); a = (n + k) * S; f.append([a + i, a + S + i, a + S + j, a + j])
    for i in range(S): j = (i + 1) % S; f.append([(n - 1) * S + i, (n - 1) * S + j, (2 * n - 1) * S + j, (2 * n - 1) * S + i])
    f.append(list(range(S))); f.append([n * S + i for i in range(S)][::-1])
    return outward(obj(v, f))


HATS = {
    'hat-classic': [(0, -1, 0, 10.4), (0, 8, 0, 8), (0.6, 18, 0, 5), (2.6, 28, 0.3, 2.6), (6, 35, 0.6, 1.0)],
    'hat-crooked': [(0, -1, 0, 10.6), (0, 7, 0, 8.6), (1, 14, 0, 6.8), (5, 20, 0, 5), (6, 26, 0, 3.7), (1.5, 31, 0.5, 2.5), (-2, 36, 1, 1.1)],
    'hat-floppy': [(0, -1, 0, 10.8), (0, 8, 0, 9), (1, 16, 0, 7), (5, 23, 0, 5), (11, 25.5, 0.6, 3.6), (16, 22, 1.4, 2.4), (18, 17, 2, 1.7)],
    'hat-curl': [(0, -1, 0, 10.4), (0, 9, 0, 7.8), (0.4, 19, 0, 5.2), (3, 27, 0, 3.6), (8.4, 31, 0, 2.7), (12.4, 28, 0.3, 2.1), (10.8, 24, 0.6, 1.8), (8.6, 25.6, 0.8, 1.6)],
    'hat-tall': [(0, -1, 0, 10), (0, 12, 0, 7.4), (0, 26, 0, 4.6), (0.4, 38, 0, 2.3), (1, 46, 0, 0.9)],
}
for _k, _b in HATS.items(): sculpt(cells=52, smooth=3, name=_k)(lambda b=_b, k=_k: crown(b, 0.12 if k in ('hat-tall', 'hat-curl') else 0.5))


@sculpt(cells=56, smooth=2)
def brim_round(): return brim(21, 1.7, 0, 5, 0.6)
@sculpt(cells=56, smooth=2)
def brim_wavy(): return brim(21, 1.7, 2.2, 5, 1.0)
@sculpt(cells=56, smooth=2)
def brim_curled(): return brim(20, 1.7, 0, 5, 6.5)


# ---------------------------------------------------------------- pumpkins: 30 mm in radius, standing on y = 0
def pumpkin(ribs, w, h, dimple, twist=0.0, pinch=0.55, lumps=0.7, waist=0.0):
    def wave(a, y, r):
        t = y / h; g = abs(math.sin((a + twist * (t - 0.5)) * ribs / 2)) ** pinch
        return r * (0.84 + 0.16 * g + 0.012 * math.sin(a * 3 + 1))
    prof = [(3, h * dimple * 0.35), (w * 0.42, 0.4), (w * 0.78, h * 0.1), (w * 0.985, h * 0.34), (w * (1.0 - waist), h * 0.54), (w * (0.9 - waist * 0.5), h * 0.78), (w * 0.6, h * 0.975), (w * 0.3, h * (1 - dimple * 0.5)), (2, h * (1 - dimple))]
    o = lathe(prof, 180, wave=wave, soft=7)
    return ripple(o, lumps, 13)


for _n, _a in {'pumpkin-round': (10, 30, 47, 0.13), 'pumpkin-squat': (14, 31, 34, 0.2, 0, 0.7), 'pumpkin-tall': (9, 25, 60, 0.1), 'pumpkin-swirl': (11, 30, 45, 0.14, 1.1), 'pumpkin-gourd': (8, 27, 62, 0.06, 0, 0.6, 0.8, 0.27)}.items():
    sculpt(cells=60, smooth=2, name=_n)(lambda a=_a: pumpkin(*a))


def stem(path, flute=5):
    o = rod(path, 40, 8)
    return tf(o, lambda x, y, z: (x * (1 + 0.13 * math.sin(math.atan2(x, z) * flute + y * 0.14)), y, z * (1 + 0.13 * math.sin(math.atan2(x, z) * flute + y * 0.14))) if y < 5 else (x, y, z))


@sculpt(cells=44, smooth=2)
def stem_curly(): return [stem([(0, -3, 0, 5.2), (0, 2, 0, 4), (0.6, 8, 0, 3), (3.5, 14, 0.4, 2.7), (7.5, 16.6, 0.8, 2.9)])] + [rod([(0, 1, 0, 3.2), (5 * math.cos(a), -0.5, 5 * math.sin(a), 1.9), (8.6 * math.cos(a), -2.4, 8.6 * math.sin(a), 0.9)], 12) for a in [TAU * i / 5 for i in range(5)]]
@sculpt(cells=44, smooth=2)
def stem_stump(): return [stem([(0, -3, 0, 5.6), (0, 3, 0, 4.4), (0.8, 8, 0, 4), (1.6, 12, 0, 4.3)]), lathe([(4.4, 11), (4.6, 13), (3, 13.6)], 24, at=(1.7, 0, 0))] + [rod([(0, 1, 0, 3.4), (5.4 * math.cos(a), -0.6, 5.4 * math.sin(a), 2.2), (9 * math.cos(a), -2.6, 9 * math.sin(a), 1)], 12) for a in [TAU * i / 6 for i in range(6)]]
@sculpt(cells=44, smooth=2)
def stem_hook(): return [stem([(0, -3, 0, 5), (0, 3, 0, 3.6), (-0.6, 11, 0, 2.7), (-3, 18, 0, 2.4), (-8, 21.5, 0, 2.2), (-11.6, 19, 0, 2.3)])] + [rod([(0, 1, 0, 3), (5 * math.cos(a), -0.5, 5 * math.sin(a), 1.8), (8 * math.cos(a), -2.2, 8 * math.sin(a), 0.9)], 12) for a in [TAU * i / 5 + 0.3 for i in range(5)]]


@sculpt(cells=44, smooth=1)
def pumpkin_leaf():  # lies in the xy plane, stalk end at the origin, 20 mm long
    p = smooth([(0, 0), (-3, 1), (-9, -1.4), (-8, 4), (-11.4, 8), (-7, 10.6), (-7.4, 15.4), (-3, 15), (0, 21), (3, 15), (7.4, 15.4), (7, 10.6), (11.4, 8), (8, 4), (9, -1.4), (3, 1)], 4)
    o = puff(p, 1.6, 0.5, back=1.2)
    veins = [rod([(0, 0, 1.2, 0.8), (0, 17, 1.5, 0.45)], 8, 0)] + [rod([(0, y, 1.3, 0.6), (s * x, y + 3.4, 1.1, 0.35)], 8, 0) for s in (-1, 1) for x, y in ((7.5, 4), (5, 9))]
    return [tf(q, lambda x, y, z: (x, y, z + 0.022 * x * x)) for q in [o] + veins]


# ---------------------------------------------------------------- things to hold and stand beside
@sculpt(cells=44, smooth=2)
def candy_pail():  # a jack-o'-lantern bucket, standing on y = 0, 12 mm wide
    return lathe([(4.4, 0), (6, 2), (6.6, 5.4), (6, 8.8), (5.2, 10)], 90, wave=lambda a, y, r: r * (0.9 + 0.1 * abs(math.sin(a * 5)) ** 0.6), soft=5)


@sculpt(cells=52, smooth=2)
def black_cat():  # sitting, 24 mm tall, looking at you
    ears = [outward(tf(lathe([(3.1, 0), (0.3, 5.4)], 14), lambda x, y, z, s=s: (x + s * (3.7 + y * 0.12), y + 20.4, z * 0.55 + 1))) for s in (-1, 1)]
    return [ball(0, 6.6, 0, 6.6, 0.98, 1, 0.95), ball(0, 11, 1, 4.8), ball(0, 17.6, 1.6, 5.9, 1.14, 0.96, 0.95)] + ears + [ball(s * 2.6, 1.5, 5.4, 2, 1, 0.85, 1.3) for s in (-1, 1)] + [rod([(s * 2.5, 8, 4.4, 1.7), (s * 2.6, 1.4, 5.2, 1.7)], 12, 0) for s in (-1, 1)] + [rod([(4, 2, -4, 1.8), (9.4, 2.4, -3, 1.7), (12, 6.5, -2, 1.6), (10.2, 11, -2, 1.5), (12, 14, -2, 1.3)], 14)]


@sculpt(cells=48, smooth=1)
def bat_flat():  # a bat to stick on things: 24 mm wide, bulging towards +z
    w = [(0, 3.4), (1.6, 6.4), (2.6, 3.8), (5, 4.2), (8, 7.4), (12, 6.6), (11.4, 1.6), (9.6, -1), (7.6, -0.2), (6, -3.2), (3.6, -1.6), (1.4, -4.6), (0, -5)]
    return [prism(w + [(-x, y) for x, y in w[1:-1][::-1]], -1, 1.2, 0.5), ball(0, 0.6, 0.6, 3.1, 0.9, 1.35, 0.75)]


@sculpt(cells=52, smooth=2)
def tombstone():  # 20 mm wide, 26 mm tall, cracked and mossy at the foot
    p = [(-9, 0), (9, 0), (9, 17)] + [(9 * math.cos(t), 17 + 8.4 * math.sin(t)) for t in [math.pi * i / 14 for i in range(1, 14)]] + [(-9, 17)]
    o = prism(p, -2.6, 2.6, 0.9); g = prism([(-5.6, 14.6), (5.6, 14.6), (5.6, 16.4), (-5.6, 16.4)], 2, 4, 0); cut(o, g)
    return [ripple(o, 0.35, 5), ball(-7, 0.8, 1, 4, 1.2, 0.7, 1.1), ball(6, 0.6, 1.4, 3.4, 1.4, 0.8, 1.1), ball(0, 0.2, 1.6, 3, 2.4, 0.6, 1.1)]


@sculpt(cells=52, smooth=3)
def cloud_base():  # a puffy cloud to stand on: 60 mm wide, top at 8 mm
    o = [ball(23 * math.sin(a), 4.4, 19 * math.cos(a), 7.6 + 1.6 * math.sin(a * 4 + 1), 1.15, 0.72, 1.1) for a in [TAU * i / 11 for i in range(11)]] + [lathe([(24, 0), (25, 5), (22, 8)], 40, 1, 0.84)]
    return [tf(q, lambda x, y, z: (x, max(y, 0), z)) for q in o]


@sculpt(cells=56, smooth=1)
def cauldron():
    return [lathe([(5, 2), (10, 3), (13.6, 8), (13.4, 14), (10.6, 18.4), (11.8, 20), (11.8, 21.6), (9.6, 21.6), (9.4, 19)], 60, soft=0)] + [rod([(8 * math.sin(a), 5, 8 * math.cos(a), 2.4), (10 * math.sin(a), 1, 10 * math.cos(a), 1.7)], 12, 0) for a in (0.5, 2.6, 4.7)] + [rod([(s * 12, 16, 0, 1.3), (s * 16.4, 15, 0, 1.3), (s * 16, 10.4, 0, 1.3), (s * 12.6, 10, 0, 1.3)], 12) for s in (-1, 1)]
