#!/usr/bin/env python3
"""Render homepage tiles with Blender:  python3 tools/tile-art/render.py <out dir> [id,id,...] [--size 512] [--samples 48]
Needs `pip install bpy numpy` and the captured models (see docs/homepage-tiles.md)."""
import sys, os, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import kit
from scenes import SCENES


def make(id_, path, size, samples):
    s = SCENES[id_]
    kit.reset(sum(map(ord, id_)))
    kit.camera(**dict(dict(elev=12), **s.get('cam', {})))
    kit.backdrop(*s['bg'])
    if s.get('floor'): kit.floor(*s['floor'])
    kit.light(**s.get('light', {}))
    if s.get('sub') is not None: kit.subject(id_, **s['sub'])
    if s.get('props'): s['props']()
    kit.render(path, size, samples)


if __name__ == '__main__':
    opt = {}; a = sys.argv[1:]
    for k in ('--size', '--samples'):
        if k in a: i = a.index(k); opt[k] = int(a[i + 1]); del a[i:i + 2]
    out = os.path.abspath(a[0]); os.makedirs(out, exist_ok=True)
    for id_ in (a[1].split(',') if len(a) > 1 else list(SCENES)):
        t = time.time()
        try: make(id_, f'{out}/{id_}.png', opt.get('--size', 512), opt.get('--samples', 48)); print('TILE', id_, round(time.time() - t, 1), flush=True)
        except Exception as e: import traceback; print('FAIL', id_, repr(e), traceback.format_exc()[-400:], flush=True)
