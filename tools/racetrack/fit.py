"""Do the printed parts fit together? Puts the parts of whole tracks in place and measures where they overlap (should be nothing).

    pip install numpy manifold3d; python3 tools/racetrack/fit.py [lanes 1-4, default 2] [random tracks, default 6] [rails legs fit, each 0-2]
Uses the page itself (layout.mjs), so it sees the same towers, props and options as the visitor. Prints every pair that overlaps, in mm3,
and the smallest gap between two parts that should not touch (a tower and a road that runs through it).
"""
import json
import os
import subprocess
import sys

import numpy as np
from manifold3d import Manifold, Mesh

HERE = os.path.dirname(os.path.abspath(__file__))
D = json.loads(subprocess.run(['node', os.path.join(HERE, 'layout.mjs')] + sys.argv[1:], check=True, stdout=subprocess.PIPE).stdout)
solids = {}
for k, roles in D['meshes'].items():
    out = Manifold()
    for v, i in roles:
        q = Manifold(Mesh(np.array(v, np.float32).reshape(-1, 3), np.array(i, np.uint32).reshape(-1, 3)))
        if q.status().name != 'NoError':
            print('  not a solid:', k, q.status())
        out += q
    solids[k] = out
seen, bad, pairs, near = {}, 0, 0, (9.0, '')
for t in D['tracks']:
    P = []
    for kind, i, x, y, z, a in t['parts']:
        s = solids[kind + ':' + i].rotate((0, 0, a)).translate((x, y, z))
        P.append((kind, i, s, np.array(s.bounding_box()), (x, y, z, a)))
    for j in range(len(P)):
        for k in range(j):
            a, b = P[j], P[k]
            if (a[3][:3] >= b[3][3:]).any() or (b[3][:3] >= a[3][3:]).any():
                continue
            c, s = np.cos(np.radians(-a[4][3])), np.sin(np.radians(-a[4][3]))   # the same two parts in the same place to each other: once is enough
            dx, dy = b[4][0] - a[4][0], b[4][1] - a[4][1]
            key = (a[1], b[1], round(c * dx - s * dy, 1), round(s * dx + c * dy, 1), round(b[4][2] - a[4][2], 1), round((b[4][3] - a[4][3]) % 360) % 360)
            if key in seen:
                continue
            pairs += 1
            v = seen[key] = (a[2] ^ b[2]).volume()
            loose = 'road' if 'prop' in (a[0], b[0]) else ''
            if v > 1.5:
                bad += 1
                print('CLASH', t['name'].ljust(12), a[1], '+', b[1], 'overlap %.2f mm3' % v, key[2:])
            elif 'post' in (a[1], b[1]) and not loose:
                g = a[2].min_gap(b[2], 9.0)
                if 0.001 < g < near[0]:
                    near = (g, a[1] + ' + ' + b[1])
print('lanes', (sys.argv + ['2'])[1], 'tracks', len(D['tracks']), 'pairs', pairs, 'clashes', bad, 'closest post %.2f mm %s' % near)
sys.exit(1 if bad else 0)
