"""Quick picture of some parts while modelling: python3 look.py out.png straight tight ... [--print]"""
import sys

from geo import *
import track
import props
import cars
WHOLE = {k: (v[0], lambda k=k: cars.whole(k)) for k, v in cars.CARS.items()}

COL = dict(road='#3b4460', railA='#ff6b2c', railB='#fff4e2', line='#f4f7ff', support='#19a7c9', blue='#2f8fe6', white='#ffffff', grey='#8b97ab', dark='#23283a', red='#e23b3b', yellow='#ffc53a', green='#3fae5a', brown='#9a6238', orange='#ff8a2b', pink='#ff7fae', skin='#ffcfa3', helmet='#ffc53a', lamp='#fff3c0', grass='#8bd45a', sand='#f0d089', glass='#0f1c38', tire='#23283a', rim='#e6edf5', body='#e23b3b', trim='#ffffff')


def colour(P):
    for role, o in P.items():
        o.data.materials.clear()
        o.data.materials.append(material(role, COL[role], .42, 0, .25))
        crease(o)


if __name__ == '__main__':
    out, ids = sys.argv[1], [a for a in sys.argv[2:] if not a.startswith('--')]
    reset()
    studio(floor=-0.05, world=.8)
    x, top, wide = 0.0, 0, 0
    for i in ids:
        P = (track.PARTS.get(i) or props.PROPS.get(i) or WHOLE.get(i))[1]()
        colour(P)
        rot = track.PRINT.get(i) if '--print' in sys.argv else None
        for o in P.values():
            for ax, d in rot or []:
                move(o, **{'r' + ax: d})
        v = np.concatenate([[tuple(p.co) for p in o.data.vertices] for o in P.values()])
        lo, hi = v.min(0), v.max(0)
        for o in P.values():
            move(o, x=x - lo[0], y=-(lo[1] + hi[1]) / 2, z=-lo[2])
        print(i, 'size', np.round(hi - lo, 1), {k: (len(o.data.polygons), problems(o)) for k, o in P.items()})
        x += hi[0] - lo[0] + 18
        top, wide = max(top, hi[2] - lo[2]), max(wide, hi[1] - lo[1])
    c = x / 2 - 9
    w = max(x, wide * 1.3) * 1.02 + 30
    v = [q for q in sys.argv if q.startswith('--from=')]
    d = np.array([float(q) for q in v[0][7:].split(',')] if v else (-.55, -1, .8))
    d /= np.linalg.norm(d)
    bpy.data.objects['a'].location = (c + 200, -500, 700)
    for o in [q for q in bpy.data.objects if q.type == 'LIGHT']:
        o.location = o.location * (w / 200) + __import__('mathutils').Vector((c, 0, 0))
        o.data.size *= w / 200
        o.data.energy *= (w / 200) ** 2
    shoot(out, tuple(np.array((c, 0, top * .35)) + d * 1500), (c, 0, top * .35), ortho=w, size=(1300, 760), samples=16)
