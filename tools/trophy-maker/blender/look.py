"""Contact sheet of parts: python3 look.py out.png id [id ...]   (or a category)"""
import math
import sys

import bpy
import numpy as np

FIN = {'gold': ('#e2a93b', 1, .2), 'silver': ('#cfd6df', 1, .2), 'bronze': ('#b06a3a', 1, .28), 'black': ('#0c0d10', 0, .12), 'white': ('#eceae6', 0, .16), 'snow': ('#f4f2ee', 0, .3), 'walnut': ('#57301a', 0, .3),
       'navy': ('#14235a', 0, .18), 'blue': ('#1f56d8', .3, .2), 'red': ('#c01f30', .3, .2), 'pink': ('#f48fb1', 0, .3), 'teal': ('#19a7a0', .3, .2), 'ice': ('#bfe4ff', 0, .05), 'ink': ('#14161c', 0, .4),
       'orange': ('#e8702a', 0, .4), 'rose': ('#e09a84', 1, .24), 'purple': ('#7a4bd0', .2, .25), 'brown': ('#6d3a1f', 0, .45), 'green': ('#1f9d55', .2, .3), 'yellow': ('#ffd23f', 0, .3)}


def lin(h):
    c = [int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)]
    return [((x + .055) / 1.055) ** 2.4 if x > .04 else x / 12.92 for x in c] + [1]


MATS = {}


def mat(fin):
    if fin in MATS:
        return MATS[fin]
    h, metal, rough = FIN[fin]
    m = MATS[fin] = bpy.data.materials.new(fin)
    m.use_nodes = True
    nt = m.node_tree
    b = nt.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = lin(h)
    b.inputs['Metallic'].default_value = metal
    b.inputs['Roughness'].default_value = rough
    if fin in ('black', 'white', 'navy', 'walnut'):          # veins / grain
        tc, mp, no, rp = (nt.nodes.new('ShaderNode' + n) for n in ('TexCoord', 'Mapping', 'TexNoise', 'ValToRGB'))
        nt.links.new(tc.outputs['Object'], mp.inputs['Vector'])
        nt.links.new(mp.outputs['Vector'], no.inputs['Vector'])
        nt.links.new(no.outputs[0], rp.inputs['Fac'])
        nt.links.new(rp.outputs['Color'], b.inputs['Base Color'])
        no.inputs['Detail'].default_value = 8
        e = rp.color_ramp.elements
        if fin == 'walnut':
            mp.inputs['Scale'].default_value = (.03, .5, .5)
            no.inputs['Scale'].default_value = 1
            e[0].position, e[1].position = .35, .7
            e[0].color, e[1].color = lin('#3a1d0e'), lin('#7a4626')
        else:
            no.inputs['Scale'].default_value = .045
            no.inputs['Distortion'].default_value = 1.6
            vein = {'black': '#8f8a80', 'white': '#9a9aa2', 'navy': '#8fa2dc'}[fin]
            e[0].position, e[0].color = .47, lin(h)
            x = e.new(.5)
            x.color = lin(vein)
            e[-1].position, e[-1].color = .53, lin(h)
    if fin == 'ice':
        b.inputs['Transmission Weight'].default_value = .75
        b.inputs['IOR'].default_value = 1.3
    return m


def to_ob(m, fin, name='p'):
    me = bpy.data.meshes.new(name)
    me.from_pydata([tuple(x) for x in m.v], [], [tuple(int(i) for i in t) for t in m.f])
    me.shade_auto_smooth(angle=math.radians(35)) if hasattr(me, 'shade_auto_smooth') else None
    me.polygons.foreach_set('use_smooth', [True] * len(me.polygons))
    me.set_sharp_from_angle(angle=math.radians(35))
    me.materials.append(mat(fin))
    ob = bpy.data.objects.new(name, me)
    bpy.context.scene.collection.objects.link(ob)
    return ob


def stage(res, samples=40, clear=True):
    s = bpy.context.scene
    s.render.engine = 'CYCLES'
    s.cycles.device, s.cycles.samples, s.cycles.use_denoising = 'CPU', samples, True
    s.render.resolution_x, s.render.resolution_y = res
    s.render.film_transparent = clear
    s.view_settings.view_transform = 'AgX'
    s.view_settings.look = 'AgX - Medium High Contrast'
    w = bpy.data.worlds.new('w')
    s.world = w
    w.use_nodes = True
    w.node_tree.nodes['Background'].inputs[0].default_value = (.75, .82, 1, 1)
    w.node_tree.nodes['Background'].inputs[1].default_value = .45
    for loc, size, e in (((-160, -200, 220), 130, 5.2e5), ((210, -120, 90), 80, 2.4e5), ((40, 220, 200), 160, 4e5), ((0, -260, 20), 50, 5e4)):
        l = bpy.data.lights.new('a', 'AREA')
        l.size, l.energy = size, e
        o = bpy.data.objects.new('a', l)
        o.location = loc
        from mathutils import Vector
        o.rotation_euler = (Vector((0, 0, 25)) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler()
        s.collection.objects.link(o)


def camera(lo, hi, yaw=28, elev=16, aspect=1, pad=1.06):
    """Orthographic-ish long lens fitted to a box."""
    from mathutils import Vector
    s = bpy.context.scene
    cam = s.camera or bpy.data.objects.new('c', bpy.data.cameras.new('c'))
    if not s.camera:
        s.collection.objects.link(cam)
        s.camera = cam
    cam.data.type = 'PERSP'
    cam.data.lens, cam.data.clip_end = 120, 9000
    y, e = math.radians(yaw), math.radians(elev)
    d = Vector((math.sin(y) * math.cos(e), -math.cos(y) * math.cos(e), math.sin(e)))
    c = (Vector(lo) + Vector(hi)) / 2
    q = (-d).to_track_quat('-Z', 'Y')
    R = q.to_matrix()
    xs, ys = [], []
    for i in range(8):
        p = Vector([(lo, hi)[(i >> k) & 1][k] for k in range(3)]) - c
        xs.append(p.dot(R.col[0]))
        ys.append(p.dot(R.col[1]))
    span = max(max(xs) - min(xs), (max(ys) - min(ys)) * aspect) * pad
    at = c + R.col[0] * (max(xs) + min(xs)) / 2 + R.col[1] * (max(ys) + min(ys)) / 2
    cam.location = at + d * (span * 120 / 36)
    cam.rotation_euler = q.to_euler()


if __name__ == '__main__':
    import parts
    out, want = sys.argv[1], sys.argv[2:]
    L = [p for p in parts.PARTS if p['id'] in want or p['cat'] in want or any(p['id'].startswith(w) for w in want)]
    n = min(len(L), 5)
    lo, hi = np.full(3, 1e9), np.full(3, -1e9)
    col = max(float(np.ptp(np.concatenate([m.v for m in p['slots'].values()])[:, 0])) for p in L) + 8
    tall = max(float(np.concatenate([m.v for m in p['slots'].values()])[:, 2].max()) for p in L) + 14
    W = 1500
    stage((W, int(W / (n * col) * tall * ((len(L) + n - 1) // n) * 1.2)), 24, False)
    for i, p in enumerate(L):
        for fin, m in p['slots'].items():
            o = m.rot('z', 26).move(x=(i % n) * col, z=-(i // n) * tall, y=(i // n) * 0)
            to_ob(o, fin)
            lo, hi = np.minimum(lo, o.v.min(0)), np.maximum(hi, o.v.max(0))
    r = bpy.context.scene.render
    camera(lo, hi, 0, 12, r.resolution_x / r.resolution_y, 1.1)
    r.image_settings.file_format = 'PNG'
    r.filepath = out
    bpy.ops.render.render(write_still=True)
