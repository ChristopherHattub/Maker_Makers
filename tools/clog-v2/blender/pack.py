"""Joins the baked pieces of /tmp/clog into the model files that build.mjs puts into the two pages. Run through `python3 bake.py pack`."""
import json, os
import heads, things
TMP, OUT = '/tmp/clog', os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')


def load(kind, name): return json.load(open('%s/%s-%s.json' % (TMP, kind, name)))


def pack():
    eyes = {n: load('eye', n) for n, _ in things.EYE_NAMES}; hats = {n: load('hat', n) for n, _ in things.HAT_NAMES}
    letters = {things.LETTERS[n]: load('letter', n) for n in things.LETTERS}; shoe = load('shoe', 'shoe')
    label = dict(heads.NAMES + things.THING_NAMES)
    names = lambda l: [[n, t] for n, t in l]
    flat = {k: {q: v for q, v in d.items() if q != 'border'} for k, d in letters.items()}  # the faceplate only needs the letters themselves
    files = {'charm': dict(names=dict(hat=names(things.HAT_NAMES), back=names(things.BACK_NAMES), charm=label), charm={n: load('charm', n) for n in label}, hat=hats, back={n: load('back', n) for n, _ in things.BACK_NAMES}, letter=letters),
             'plate': dict(names=dict(hat=names(things.HAT_NAMES), eye=names(things.EYE_NAMES), plate=names(heads.NAMES)), plate={n: load('plate', n) for n, _ in heads.NAMES}, eye=eyes, hat=hats, letter=flat), 'shoe': shoe}
    for k, d in files.items():
        p = os.path.join(OUT, 'models-%s.json' % k); json.dump(d, open(p, 'w'), separators=(',', ':')); print(os.path.basename(p), os.path.getsize(p) // 1024, 'KB')
