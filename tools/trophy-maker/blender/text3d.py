"""Letters and numerals from Blender's text tool, as closed meshes in the x-y plane, z = 0..depth, centred."""
import bpy
import numpy as np

from kit import M, problems, volume, tidy


def solid(s, size, depth, bevel=0.0, font=None):
    cu = bpy.data.curves.new('t', 'FONT')
    cu.body, cu.size, cu.align_x, cu.align_y = s, size * 1.38, 'CENTER', 'CENTER'
    cu.extrude, cu.bevel_depth, cu.bevel_resolution, cu.resolution_u = depth / 2 - bevel, bevel, 1, 6
    if font:
        cu.font = bpy.data.fonts.load(font)
    ob = bpy.data.objects.new('t', cu)
    bpy.context.scene.collection.objects.link(ob)
    me = ob.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh()
    me.calc_loop_triangles()
    v = np.array([x.co for x in me.vertices])
    f = np.array([t.vertices for t in me.loop_triangles])
    u, inv = np.unique(np.round(v, 4), axis=0, return_inverse=True)
    v, f = tidy(u, inv.reshape(-1)[f])
    bpy.data.objects.remove(ob)
    v[:, :2] -= (v[:, :2].max(0) + v[:, :2].min(0)) / 2
    v[:, 2] -= v[:, 2].min()
    m = M(v, f)
    if volume(m) < 0:
        m = M(v, f[:, ::-1])
    assert problems(m) == 0, s
    return m
