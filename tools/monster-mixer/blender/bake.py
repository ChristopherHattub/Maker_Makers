"""Bakes the Monster Mixer models into programs/shared/models-monster.js (pip install bpy numpy, about five minutes on four cores):

    python3 tools/monster-mixer/blender/bake.py [name or start* ...]     bakes the named models (all of them without a name) and joins every model

One file per model is kept in $MONSTER_BAKE (default /tmp/monster-bake), so a change to one model only needs that model baked again.
"""
import glob, importlib, json, os, sys, time, traceback
from concurrent.futures import ProcessPoolExecutor
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
import mkit
for f in sorted(glob.glob(os.path.join(HERE, 'm_*.py'))): importlib.import_module(os.path.basename(f)[:-3])
TMP = os.environ.get('MONSTER_BAKE', '/tmp/monster-bake'); OUT = os.path.join(HERE, '../../../programs/shared/models-monster.js')


def one(name):
    t = time.time()
    try: r = mkit.finish(name)
    except Exception: return '!! %s\n%s' % (name, traceback.format_exc())
    json.dump(r, open(os.path.join(TMP, name + '.json'), 'w'), separators=(',', ':'))
    return '%-18s %5d triangles in %d pieces, %3d KB, %.0f s' % (name, sum(p['t'] for p in r), len(r), sum(len(p['b']) for p in r) // 1024, time.time() - t)


if __name__ == '__main__':
    os.makedirs(TMP, exist_ok=True); names = [n for n in mkit.MODELS if not sys.argv[1:] or any(n == q or (q.endswith('*') and n.startswith(q[:-1])) for q in sys.argv[1:])]
    with ProcessPoolExecutor(4) as pool:
        for line in pool.map(one, names): print(line, flush=True)
    every = {n: json.load(open(os.path.join(TMP, n + '.json'))) for n in mkit.MODELS if os.path.exists(os.path.join(TMP, n + '.json'))}
    with open(OUT, 'w') as fh:
        fh.write('// Models of the Monster Mixer, sculpted in Blender by tools/monster-mixer/blender (python3 tools/monster-mixer/blender/bake.py). Never edit this file by hand.\nwindow.MM_MONSTER_MODELS = {\n' + ',\n'.join('%s:%s' % (json.dumps(n), json.dumps(m, separators=(',', ':'))) for n, m in every.items()) + '\n};\n')
    print(len(every), 'of', len(mkit.MODELS), 'models,', os.path.getsize(OUT) // 1024, 'KB')
