"""Pack the parts for the page: programs/shared/models-trophy.js.

    python3 bake.py            meshes (thinned, checked, rounded to 1/200 mm)
    python3 bake.py tiles      draw the menu pictures into /tmp/trophy-tiles (one process; `tiles 0/2` and `tiles 1/2` split the work)
    python3 bake.py pack       join meshes and pictures
"""
import base64
import json
import os
import pickle
import sys

from kit import *

OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../../programs/shared/models-trophy.js')
TMP = '/tmp/trophy-cache'
Q = 200
os.makedirs(TMP, exist_ok=True)


def shells(m):
    from scipy.sparse import coo_matrix
    from scipy.sparse.csgraph import connected_components
    n = len(m.v)
    e = np.concatenate([m.f[:, [0, 1]], m.f[:, [1, 2]]])
    _, lab = connected_components(coo_matrix((np.ones(len(e)), (e[:, 0], e[:, 1])), (n, n)), False)
    for k in np.unique(lab[m.f[:, 0]]):
        yield M(*tidy(m.v, m.f[lab[m.f[:, 0]] == k]))


def thin(m, keep):
    return m if keep >= 1 else join([thin1(q, keep) for q in shells(m)])


def thin1(m, keep):
    import fast_simplification
    n = len(m.f)
    if n < 260:
        return m
    keep = max(keep, 200 / n)
    for agg in (3, 1, 0):
        v, f = fast_simplification.simplify(m.v.astype(np.float32), m.f.astype(np.int32), target_count=int(n * keep), agg=agg)
        r = M(*tidy(v.astype(float), f))
        if len(r.f) < n * keep * 1.25 and not problems(r) and volume(r) > .9 * volume(m):
            return r
    for k in (keep, keep * 1.3, keep * 1.7):
        r = M(*blender_decimate(m.v, m.f, int(n * k)))
        if not problems(r) and volume(r) > .9 * volume(m):
            return r
    return m


def grid(m):
    """Round to the grid; points that land on the same spot are pushed apart so the surface never pinches."""
    q = np.round(m.v * Q).astype(int)
    seen = set()
    steps = sorted([(i, j, k) for i in range(-3, 4) for j in range(-3, 4) for k in range(-3, 4)], key=lambda t: t[0] ** 2 + t[1] ** 2 + t[2] ** 2)
    zmin = q[:, 2].min()
    for i, p in enumerate(q):
        for s in steps:
            t = (p[0] + s[0], p[1] + s[1], p[2] + s[2])
            if t not in seen and t[2] >= zmin:
                break
        seen.add(t)
        q[i] = t
    return q


KEEP = {'cup': .36, 'top': .42, 'figure': .75, 'column': .42, 'base': .5, 'deck': .5, 'plate': 1, 'badge': .7}
META = ('id', 'name', 'cat', 'mode', 'core', 'n', 'z', 'dado', 'tin', 'tr', 'sq', 'foot', 'foot2', 'foot_in', 'hug', 'top', 'side', 'panel', 'pad', 'text', 'bow', 't')

def picture(f):
    """A render as a data link, a little brighter than Blender's film look."""
    import io
    from PIL import Image
    im = Image.open(f).convert('RGBA')
    a = np.asarray(im).astype(np.float32) / 255
    a[..., :3] = 1 - (1 - np.clip(a[..., :3] * 1.06, 0, 1)) ** 1.42
    b = io.BytesIO()
    Image.fromarray((a * 255 + .5).astype(np.uint8), 'RGBA').save(b, 'WEBP', quality=84, method=6)
    return 'data:image/webp;base64,' + base64.b64encode(b.getvalue()).decode()


if __name__ == '__main__':
    what = sys.argv[1] if len(sys.argv) > 1 else 'mesh'
    if what == 'mesh':
        from parts import PARTS
        out, tot = [], 0
        for p in PARTS:
            s, vol = {}, 0
            for fin, m in p['slots'].items():
                r = thin(m, KEEP[p['cat']])
                q = grid(r)
                g = M(q / Q, r.f)
                assert problems(g) == 0 and len(q) < 65536, (p['id'], fin)
                vol += volume(g)
                tot += len(r.f)
                s[fin] = (q.astype('<i2'), r.f.astype('<u2'))
            allv = np.concatenate([a for a, _ in s.values()]) / Q
            meta = {k: p[k] for k in META if k in p}
            meta.update(lo=[round(float(x), 2) for x in allv.min(0)], hi=[round(float(x), 2) for x in allv.max(0)], vol=round(vol))
            out.append((meta, s))
        pickle.dump(out, open(TMP + '/mesh.pkl', 'wb'))
        print(len(out), 'parts', tot, 'triangles')
    if what == 'tiles':
        import bpy
        from look import camera, stage, to_ob
        k, n = map(int, (sys.argv[2] if len(sys.argv) > 2 else '0/1').split('/'))
        only = sys.argv[3:]
        bpy.ops.wm.read_factory_settings(use_empty=True)
        stage((224, 224), 48)
        r = bpy.context.scene.render
        r.image_settings.file_format, r.image_settings.quality, r.image_settings.color_mode = 'WEBP', 82, 'RGBA'
        for i, (meta, s) in enumerate(pickle.load(open(TMP + '/mesh.pkl', 'rb'))):
            if i % n != k or (only and meta['id'] not in only):
                continue
            flat = meta['cat'] in ('plate', 'badge')
            obs, lo, hi = [], np.full(3, 1e9), np.full(3, -1e9)
            for fin, (q, f) in s.items():
                m = M(q / Q, f).rot('z', 0)
                obs.append(to_ob(m, fin))
            if meta['id'] == 'top-letters':
                import text3d
                obs.append(to_ob(text3d.solid('A1', 24, 7, .8).rot('x', 90).move(0, 3.5, 14.6), 'gold'))
                meta['hi'][2] = 26
            camera(meta['lo'], meta['hi'], 14 if flat else 26, 8 if flat else 17, 1, .95 if meta['cat'] in ('base', 'deck') else 1.0)
            r.filepath = '%s/%s.webp' % (TMP, meta['id'])
            bpy.ops.render.render(write_still=True)
            for o in obs:
                bpy.data.objects.remove(o)
    if what == 'looks':  # pictures of the ready-made trophies; run node tools/trophy-maker/looks.mjs first
        import bpy
        from look import camera, stage, to_ob
        k, n = map(int, (sys.argv[2] if len(sys.argv) > 2 else '0/1').split('/'))
        bpy.ops.wm.read_factory_settings(use_empty=True)
        stage((300, 360), 48)
        r = bpy.context.scene.render
        r.image_settings.file_format, r.image_settings.quality, r.image_settings.color_mode = 'WEBP', 84, 'RGBA'
        for i, look in enumerate(json.load(open(TMP + '/looks.json'))):
            if i % n != k:
                continue
            L = [(fin, np.frombuffer(base64.b64decode(p), '<f4').reshape(-1, 3), np.frombuffer(base64.b64decode(t), '<u4').reshape(-1, 3)) for fin, p, t in look['slots']]
            L = [(fin, np.stack([p[:, 0], -p[:, 2], p[:, 1]], 1), t) for fin, p, t in L]  # y-up to Blender's z-up
            a = np.concatenate([p for _, p, _ in L])
            z = 85 / a[:, 2].max()  # the lamps are set for parts of about this size
            obs = [to_ob(M(p * z, t), fin) for fin, p, t in L]
            camera(a.min(0) * z, a.max(0) * z, 20, 10, 300 / 360, 1.02 * 360 / 300)
            r.filepath = '%s/look-%s.webp' % (TMP, look['id'])
            bpy.ops.render.render(write_still=True)
            for o in obs:
                bpy.data.objects.remove(o)
    if what == 'pack':
        b64 = lambda a: base64.b64encode(a.tobytes()).decode()
        L = []
        for meta, s in pickle.load(open(TMP + '/mesh.pkl', 'rb')):
            f = '%s/%s.webp' % (TMP, meta['id'])
            pic = picture(f) if os.path.exists(f) else ''
            L.append('  ' + json.dumps({**meta, 'pic': pic, 'slots': [[fin, b64(q), b64(t)] for fin, (q, t) in s.items()]}, separators=(',', ':')))
        looks = {}
        for f in sorted(os.listdir(TMP)):
            if f.startswith('look-') and f.endswith('.webp'):
                looks[f[5:-5]] = picture(TMP + '/' + f)
        open(OUT, 'w').write('// Trophy Maker parts, modelled in Blender by tools/trophy-maker/blender. Do not edit by hand.\n'
                             'window.MM_TROPHY = { q: %d, parts: [\n%s\n], looks: %s };\n' % (Q, ',\n'.join(L), json.dumps(looks)))
        print(os.path.getsize(OUT) // 1024, 'KB')
