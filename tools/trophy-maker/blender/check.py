from kit import *
from parts import PARTS
t = 0
for p in PARTS:
    v = np.concatenate([m.v for m in p['slots'].values()])
    n = sum(len(m.f) for m in p['slots'].values())
    t += n
    bad = {k: problems(m) for k, m in p['slots'].items() if problems(m)}
    neg = [k for k, m in p['slots'].items() if volume(m) <= 0]
    print(p['id'], np.round(v.max(0) - v.min(0), 1), 'z0', round(v[:, 2].min(), 2), n, 'BAD %s %s' % (bad, neg) if bad or neg else '')
print(len(PARTS), 'parts', t, 'triangles')
