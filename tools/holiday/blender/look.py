"""A contact sheet of stored sculpts, front and three-quarter view: python3 tools/holiday/blender/look.py out.png [name or start* ...]"""
import base64, glob, json, os, sys
import numpy as np
from PIL import Image, ImageDraw

LIB = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'lib')


def load(name):
    d = json.load(open(os.path.join(LIB, name + '.json'))); b = base64.b64decode(d['v']); n = d['n']; v = np.empty(n[0] * n[1] * n[2], np.float32); lim = 2 * d['c']; at = i = 0
    while i < len(b):
        if b[i] >= 254: k = b[i + 1] + (b[i + 2] << 8); v[at:at + k] = lim if b[i] == 255 else -lim; at += k; i += 3
        else: v[at] = (b[i] - 125) / 125 * lim; at += 1; i += 1
    return v.reshape(n[2], n[1], n[0]), np.array(d['o']), d['c']


def draw(name, deg, px=150):
    v, o, c = load(name); n = np.array(v.shape[::-1]); mid = o + (n - 1) * c / 2; r = float(np.linalg.norm((n - 5) * c)) / 2; a = np.radians(deg); tilt = 0.3
    z = np.array([np.sin(a) * np.cos(tilt), np.sin(tilt), np.cos(a) * np.cos(tilt)]); x = np.cross([0, 1, 0], z); x /= np.linalg.norm(x); y = np.cross(z, x)
    s = np.linspace(-r, r, px); P = mid + s[None, :, None] * x + s[::-1][:, None, None] * y + z * r
    def at(p):
        q = (p - o) / c; q = np.clip(q, 0, n - 1.001); i = q.astype(int); f = q - i; g = 0
        for dz in (0, 1):
            for dy in (0, 1):
                for dx in (0, 1): g = g + v[i[..., 2] + dz, i[..., 1] + dy, i[..., 0] + dx] * (f[..., 0] if dx else 1 - f[..., 0]) * (f[..., 1] if dy else 1 - f[..., 1]) * (f[..., 2] if dz else 1 - f[..., 2])
        return g
    t = np.zeros((px, px)); hit = np.zeros((px, px), bool)
    for _ in range(int(2 * r / (c * 0.5)) + 2):
        d = at(P - t[..., None] * z); hit |= d < 0.02 * c; t += np.where(hit, 0, np.maximum(d * 0.8, c * 0.25)); 
        if (hit | (t > 2 * r)).all(): break
    p = P - t[..., None] * z; e = c * 0.7; g = np.stack([at(p + e * np.eye(3)[k]) - at(p - e * np.eye(3)[k]) for k in range(3)], -1); g /= np.linalg.norm(g, axis=-1, keepdims=True) + 1e-9
    l = x * -0.5 + y * 0.6 + z * 0.62; sh = 0.35 + 0.65 * np.clip(g @ l, 0, 1); hit &= t < 2 * r
    return np.where(hit[..., None], np.array([245, 160, 90]) * sh[..., None], [40, 44, 60]).astype(np.uint8)


if __name__ == '__main__':
    every = sorted(os.path.basename(f)[:-5] for f in glob.glob(LIB + '/*.json')); names = [n for q in (sys.argv[2:] or ['*']) for n in every if n == q or (q.endswith('*') and n.startswith(q[:-1]))]
    C = 6; S = 150; sheet = Image.new('RGB', (C * 2 * S, -(-len(names) // C) * (S + 14)), (20, 22, 30)); pen = ImageDraw.Draw(sheet)
    for k, name in enumerate(names):
        X, Y = k % C * 2 * S, k // C * (S + 14)
        sheet.paste(Image.fromarray(draw(name, 0)), (X, Y)); sheet.paste(Image.fromarray(draw(name, 40)), (X + S, Y)); pen.text((X + 4, Y + S), name, fill=(255, 255, 255))
    sheet.save(sys.argv[1])
