"""Bakes the props: python3 tools/props/blender/bake.py [mug tophat ...]  writes programs/shared/props/<name>.json (all of them without names)."""
import json, os, sys, time, traceback
from concurrent.futures import ProcessPoolExecutor
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
import propkit
import emblems, food, hats, quest, nature, home, tech, house, snack, sport, ride, wild  # noqa: F401
OUT = os.path.join(HERE, '../../../programs/shared/props')


def job(name):
    t = time.time()
    try: d = propkit.bake(name)
    except Exception: return name + ' FAILED\n' + traceback.format_exc()[-900:]
    p = os.path.join(OUT, name + '.json'); open(p, 'w').write(json.dumps(d, separators=(',', ':')) + '\n')
    return '%-12s %5.1fs %2d parts %6d triangles %4d KB' % (name, time.time() - t, len(d['parts']), sum(q['t'] for q in d['parts'].values()), os.path.getsize(p) // 1024)


if __name__ == '__main__':
    os.makedirs(OUT, exist_ok=True)
    with ProcessPoolExecutor(4) as pool:
        for r in pool.map(job, sys.argv[1:] or list(propkit.PROPS)): print(r, flush=True)
