"""Do the printed parts fit together? Puts neighbouring parts in place and measures where they overlap (should be nothing).

    pip install numpy manifold3d; python3 tools/racetrack/fit.py
Reads programs/shared/models-racetrack.js. Prints every pair with its overlap in mm3 and the smallest gap in mm.
"""
import base64
import json
import os
import sys

import numpy as np
from manifold3d import Manifold, Mesh

HERE = os.path.dirname(os.path.abspath(__file__))
src = open(os.path.join(HERE, '../../programs/shared/models-racetrack.js')).read()
R = json.loads(src[src.index('{'):src.rindex('}') + 1])


def varints(b):
    b = np.frombuffer(base64.b64decode(b), np.uint8).astype(np.int64)
    last = b < 128
    ids = np.concatenate([[0], np.cumsum(last)[:-1]])
    first = np.concatenate([[0], np.flatnonzero(last)[:-1] + 1])
    return np.bincount(ids, (b & 127) * (2.0 ** (7 * (np.arange(len(b)) - first[ids])))).astype(np.int64)


def solid(kind, k):
    out = Manifold()
    for m in R[kind][k]['mesh'].values():
        v = varints(m['v'])
        v = np.where(v & 1, -(v + 1) // 2, v // 2).reshape(3, -1).cumsum(axis=1).T / R['q']
        i = varints(m['i'])
        top = 0
        for n in range(len(i)):
            i[n] = top - i[n]
            top += i[n] == top
        q = Manifold(Mesh(v.astype(np.float32), i.reshape(-1, 3).astype(np.uint32)))
        if q.status().name != 'NoError':
            print('  not a solid:', k, q.status())
        out += q
    return out


cache = {}


def at(kind, k, x=0, y=0, z=0, r=0):
    if (kind, k) not in cache:
        cache[kind, k] = solid(kind, k)
    return cache[kind, k].rotate((0, 0, r)).translate((x, y, z))


bad = 0


def pair(name, a, b, touch=False):
    """touch: b rests on a, so only the overlap counts."""
    global bad
    v = (a ^ b).volume()
    g = 0 if touch or v > .01 else a.min_gap(b, 2.0)
    ok = v < 1.0
    bad += not ok
    print(('ok   ' if ok else 'CLASH'), name.ljust(34), 'overlap %.2f mm3' % v, '' if touch else 'gap %.2f mm' % g)


P = lambda k, *q: at('parts', k, *q)
# joints inside each card, and each card against a straight behind it
for k, p in R['pieces'].items():
    L = p['parts']
    for a, b in zip(L, L[1:]):
        pair('%s: %s + %s' % (k, a[0], b[0]), P(a[0], *a[1:]), P(b[0], *b[1:]), 'loop3' in (a[0], b[0]))
    ex, ey, t, dz = p['end']
    n = P('straight', ex * 75, ey * 75, dz * 60, t * 90)
    whole = Manifold()
    for a in L:
        whole += P(a[0], *a[1:])
    pair(k + ': next plate', whole, n, dz > 0)
    pair(k + ': plate before', whole, P('straight', -150), k.startswith('down'))
for n in (1, 2):
    pair('tower%d under a joint' % n, P('tower%d' % n), P('straight', 0, 0, 60 * n) + P('straight', -150, 0, 60 * n), True)
for k, p in R['props'].items():
    b = P('straight') + P('straight', 150) + P('straight', -150)
    if p['kind'] == 'road':
        pair(k + ' on the road', b, at('props', k, 75, 0, R['T'] + .4), True)
    else:
        pair(k + ' on its clips', b, at('props', k, 75, R['face'] if p['kind'] == 'side' else 0, 0))
        if p['kind'] == 'side':
            pair(k + ' other side', b, at('props', k, 75, -R['face'], 0, 180))
print('clashes:', bad)
sys.exit(1 if bad else 0)
