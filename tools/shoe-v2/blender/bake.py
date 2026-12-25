"""Bakes the shoe charm models: python3 tools/shoe-v2/blender/bake.py [plate:frog charm:cat eye:shiny hat:crown back:coin letter:A ...]   (* at the end of a name works)
Results go to /tmp/shoe/<kind>-<name>.json; `python3 bake.py pack` joins them into tools/shoe-v2/models-plate.json and models-charm.json for build.mjs."""
import json, os, sys, time
from concurrent.futures import ProcessPoolExecutor
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from shoekit import *
import heads
from heads import HEADS, NAMES, EYE, SEAT, GAP
try:
    import things
except ImportError: things = None
TMP, HERE = '/tmp/shoe', os.path.dirname(os.path.abspath(__file__))
KXY, KZ = .4, .64  # a charm is a head at 40 %, a bit thicker


def rec(parts, holes=(), **extra): return dict(parts=[dict(k=n, c=c, m=packed_mesh(o, holes if i == 0 else ())) for i, (n, c, o) in enumerate(parts)], **extra)


def plate(name):
    h = HEADS[name](); FLOOR = 2.6; seats = [(s * GAP, h.ey, SEAT, FLOOR) for s in (-1, 1)]; holes = [(s * GAP, h.ey, 6.2, FLOOR + .3) for s in (-1, 1)]
    S = Skin([o for p in h.parts for o in p[2] if not (len(p) > 3 and 'over' in p[3])], .8 if name == 'penguin' else 0); moods = {}
    n = len(h.parts); allp = list(h.parts)
    if name not in ('duck', 'penguin'):
        for m, kind in (('smile', h.shape), ('grin', 'grin'), ('tongue', 'open'), ('oh', 'oh'), ('frown', 'frown')):
            moods[m] = [(q[0] + '@' + m, *q[1:], {'fine': .6, 'keep': 420}) for q in mouth(kind, S, 0, h.my, {'frog': 13}.get(name, 6.5) if m == 'smile' else {'frog': 8.5}.get(name, 6.5), 1.0, h.ink)]
            allp += moods[m]
    if h.cheeks: allp.append(('blush', h.blush, [S.stick(ball(0, 0, 0, 3.9, 1.2, .85, .24), s * {'star_': 20, 'flower': 20, 'unicorn': 20, 'bunny': 20, 'penguin': 20.5, 'robot': 24.5}.get(name, 26.5), h.ey - (13 if name != 'frog' else 21)) for s in (-1, 1)], {'keep': 360}))
    P = make(allp, .5, .42, 4, seats, holes, {'body': 4200})
    return rec(P, holes, ey=h.ey, hat=h.hat, floor=FLOOR)


def small(o): return tf(o, lambda x, y, z: (x * KXY, y * KXY, z * KZ))


def charm(name):
    if name in HEADS:
        h = HEADS[name](); parts = [(p[0], p[1], [small(o) for o in p[2]], {k: v * (.5 if k == 'keep' else KZ if k == 'over' else 1) for k, v in (p[3] if len(p) > 3 else {}).items()}) for p in h.parts]; at = (0, h.cy * KXY); hat = [h.hat[0] * KXY, h.hat[1] * KXY, h.hat[2] * .45, h.hat[3]]
        f = dict(x=0, y=h.fy * KXY, gap=h.gap * KXY, r=h.eye * KXY, low=0 if not h.low or h.low > 90 else (h.fy - h.my if name in ('cat', 'bear', 'panda', 'fox', 'bunny') else h.low) * KXY, ink=h.ink if name == 'robot' else WHITE if h.light else INK, blush=h.blush, shape=h.shape, cheeks=h.cheeks, lift=.55 if name in ('panda', 'penguin') else 0, nomouth=h.low > 90, cheek=(25 * KXY, -8 * KXY) if name == 'frog' else None)
    else:
        t = things.THINGS[name](); parts, at, f, hat = t['parts'], t.get('at', (0, 0)), t.get('face'), t.get('hat')
    S = Skin([o for p in parts for o in p[2] if not (len(p) > 3 and 'over' in p[3])], (f or {}).pop('lift', 0)); n = len(parts); allp = list(parts)
    if f:
        nom = f.pop('nomouth', False)
        f.setdefault('ink', INK)
        for m in MOODS:
            for q in face(m, S, **f):
                if nom and q[0] in ('mouth', 'tongue'): continue
                if q[0] == 'cheeks':
                    if m != 'happy': continue
                    allp.append(('blush', q[1], q[2], {'fine': .7, 'keep': 260, 'voxel': .14})); continue
                allp.append((q[0] + '@' + m, q[1], q[2], {'fine': .5, 'keep': {'eyes': 420, 'shine': 220, 'mouth': 260}.get(q[0], 200), 'voxel': .1, 'soft': 2}))
    hole = [(at[0], at[1], RIM, 1.2)]
    P = make(allp, .3, .22, 3, (), hole, {'body': 2600}, clear=(at[0], at[1], 4.2, 5.9), shell=.8)
    z = Skin([P[0][2]]).at(*at)[0]
    if z < 6.4: print('   ', name, 'is only', round(z, 1), 'mm thick over the socket')
    # the outline of everything, a little wider: a coloured border that stands on the bed
    return rec(P, hole, at=at, hat=hat, top=round(z, 2), border=border(P, at))


def bake(job):
    try: return bake1(job)
    except Exception: import traceback; return job + ' FAILED\n' + traceback.format_exc()[-700:]


def bake1(job):
    t = time.time(); kind, name = job.split(':'); bpy.ops.wm.read_factory_settings(use_empty=True)
    d = globals()[kind](name) if kind in ('plate', 'charm') else things.BAKE[kind](name)
    os.makedirs(TMP, exist_ok=True); json.dump(d, open('%s/%s-%s.json' % (TMP, kind, name), 'w'), separators=(',', ':'))
    return '%-18s %5.1fs %6d triangles %4d KB' % (job, time.time() - t, sum(p['m']['t'] for p in d['parts']), sum(len(p['m']['v']) for p in d['parts']) // 1024)


def jobs():
    l = ['plate:' + n for n, _ in NAMES] + ['charm:' + n for n, _ in NAMES]
    if things: l += ['charm:' + n for n in things.THINGS] + [k + ':' + n for k, f in things.LISTS.items() for n in f]
    return l


if __name__ == '__main__':
    want = sys.argv[1:] or jobs()
    if want == ['pack']:
        import pack; pack.pack(); sys.exit()
    want = [j for w in want for j in ([k for k in jobs() if k.startswith(w[:-1])] if w.endswith('*') else [w])]
    with ProcessPoolExecutor(4) as pool:
        for r in pool.map(bake, want): print(r, flush=True)
