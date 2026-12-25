"""Bakes the holiday sculpts: python3 tools/holiday/blender/bake.py [name ...]   (see kit.py)
Then python3 tools/holiday/blender/look.py out.png name ... draws a contact sheet from the stored sculpts."""
import glob, importlib, os, sys
from concurrent.futures import ProcessPoolExecutor
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import kit
for f in sorted(glob.glob(os.path.join(os.path.dirname(os.path.abspath(__file__)), '*_sculpts.py'))): importlib.import_module(os.path.basename(f)[:-3])

if __name__ == '__main__':
    names = sys.argv[1:] or list(kit.SCULPTS)
    names = [n for q in names for n in ([k for k in kit.SCULPTS if k.startswith(q[:-1])] if q.endswith('*') else [q])]
    with ProcessPoolExecutor(3) as pool:
        for line in pool.map(kit.bake, names): print(line, flush=True)
