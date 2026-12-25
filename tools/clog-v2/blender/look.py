"""Contact sheet of baked models: python3 look.py out.png plate:frog charm:cat ...   Reads /tmp/clog/*.json written by bake.py."""
import sys, json, base64, math
import bpy, numpy as np
from mathutils import Vector

def unpack(m):
    b = base64.b64decode(m['v']); at = 0
    def get():
        nonlocal at
        x = s = 0
        while True:
            c = b[at]; at += 1; x |= (c & 127) << s; s += 7
            if c < 128: break
        return (x >> 1) ^ -(x & 1)
    V, last = [], [0, 0, 0]
    for _ in range(m['n']):
        last = [q + get() for q in last]; V.append([q / 100 for q in last])
    T, high = [], 0
    for _ in range(m['t']):
        t = []
        for _ in range(3): i = high - get(); high = max(high, i + 1); t.append(i)
        T.append(t)
    return V, T
MAT = {}
def mat(h):
    if h not in MAT:
        m = MAT[h] = bpy.data.materials.new(h); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']
        c = [int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)]; b.inputs['Base Color'].default_value = [((x + .055) / 1.055) ** 2.4 if x > .04 else x / 12.92 for x in c] + [1]; b.inputs['Roughness'].default_value = .45
    return MAT[h]
if __name__ == '__main__':
    out, names = sys.argv[1], sys.argv[2:]
    import os; names = [n for n in names if all(os.path.exists('/tmp/clog/' + q.replace(':', '-') + '.json') for q in n.split('@')[0].split('+'))]
    bpy.ops.wm.read_factory_settings(use_empty=True); s = bpy.context.scene; cols = min(6, len(names)); rows = math.ceil(len(names) / cols); W = 260
    s.render.engine = 'CYCLES'; s.cycles.samples = 14; s.cycles.use_denoising = True; s.render.resolution_x, s.render.resolution_y = W * cols, W * rows; s.view_settings.view_transform = 'Standard'
    w = bpy.data.worlds.new('w'); s.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (.8, .86, 1, 1); w.node_tree.nodes['Background'].inputs[1].default_value = .55
    l = bpy.data.lights.new('a', 'SUN'); l.energy = 2.6; l.angle = .15; o = bpy.data.objects.new('a', l); o.rotation_euler = Vector((-1, 1.3, 1.7)).to_track_quat('Z', 'Y').to_euler(); s.collection.objects.link(o)
    for i, n in enumerate(names):
        P = []
        for q in n.split('@')[0].split('+'): P += [(p['c'], *unpack(p['m'])) for p in json.load(open('/tmp/clog/' + q.replace(':', '-') + '.json'))['parts'] if '@' not in p['k'] or p['k'].split('@')[1] == (n.split('@')[1] if '@' in n else 'happy' if 'charm' in q else 'smile')]
        A = np.concatenate([np.array(p[1]) for p in P]); lo, hi = A.min(0), A.max(0); k = .92 / max(hi[0] - lo[0], hi[1] - lo[1]); mid = (lo + hi) / 2
        for c, V, T in P:
            V = (np.array(V) - mid) * k; ay, ax = math.radians(-18), math.radians(20); x, y, z = V.T; x, z = x * math.cos(ay) + z * math.sin(ay), z * math.cos(ay) - x * math.sin(ay); y, z = y * math.cos(ax) - z * math.sin(ax), z * math.cos(ax) + y * math.sin(ax)
            me = bpy.data.meshes.new('m'); me.from_pydata(np.stack([x + i % cols, y - i // cols, z], 1).tolist(), [], T); me.polygons.foreach_set('use_smooth', [True] * len(T)); me.set_sharp_from_angle(angle=math.radians(38)); me.materials.append(mat(c)); s.collection.objects.link(bpy.data.objects.new('m', me))
    c = bpy.data.cameras.new('c'); c.type = 'ORTHO'; c.ortho_scale = max(cols, rows); co = bpy.data.objects.new('c', c); co.location = ((cols - 1) / 2, -(rows - 1) / 2, 20); s.collection.objects.link(co); s.camera = co
    s.render.image_settings.file_format = 'JPEG'; s.render.filepath = out; bpy.ops.render.render(write_still=True)
