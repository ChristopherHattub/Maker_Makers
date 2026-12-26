"""Eyes and mouths. An eye has radius 5 round (0, 0, 0) on the skin, +z looks out; the page sizes, turns and places it. A mouth is
6.4 wide on both sides of the middle and is bent over the face by the page: z = 0 is the skin.
Colour keys: L the skin round it, I the iris, W K P white, ink and red."""
from mkit import *

E = (0, 0, -1.5); R = 5.0


def dome(r, lift, x=0, y=0, seg=40, wave=None, e=.35):  # a round patch on the eyeball, looking towards (x, y)
    a1 = math.asin(min(.99, r / R)); q = R + lift; prof = [(0, 0)] and []
    for t in np.linspace(0, 1, 12): a = a1 * t; prof.append((q * sin(a), q * cos(a)))
    prof += [((q - e * .3) * sin(a1 + .04), (q - e * .3) * cos(a1 + .04)), ((q - e) * sin(a1 + .05), (q - e) * cos(a1 + .05)), ((R - .5) * sin(a1), (R - .5) * cos(a1)), (0, (R - .6) * cos(a1))]
    o = lathe([(0, q)] + prof[1:], seg, wave=wave); return aim(o, E, (x, y, 5))
def white(): return P('W', [ball(*E, R, seg=40)], 0, t=900)
def socket(k=1.0, h=.55): return P('L', spin([(5.0, -3.4), (6.2, -3.4), (6.0, -.9), (5.65, .1), (5.2, h), (4.75, h + .05), (4.5, h - .35), (4.4, -1), (4.4, -3.4), (5.0, -3.4)], axis='z', seg=48), 0, t=620)
def fibres(a, y, r): return r
def iris(r, x=0, y=0):
    o = dome(r, .16, x, y, 72); d = Vector((x, y, 5)).normalized(); u = d.orthogonal().normalized(); v = d.cross(u)
    for i, p in enumerate(o.data.vertices):
        q = p.co - Vector(E); a = math.atan2(q.dot(u), q.dot(v)); l = (q - d * q.dot(d)).length / r
        if l < 1.0: p.co += d * (.09 * cos(a * 18) * step(.3, .6, l) - .12 * math.exp(-((l - .93) / .05) ** 2))
    o.data.update(); return P('I', o, 0, t=1000)
def pupil(r, x=0, y=0): return P('K', dome(r, .3, x, y, 32), 0, t=420)
def glint(x, y, r=1.0, r2=.5):
    def at(a, b, q, l): c = Vector((a, b, 0)); z = math.sqrt(max(.1, (R + l) ** 2 - a * a - b * b)) + E[2]; return ell(a, b, z, q, q, q * .55, 18)
    return P('W', [at(x + 1.05, y + 1.35, r, .3), at(x - 1.0, y - 1.15, r2, .3)], 0, t=360)
def lid(cut_at, thick=.62, low=False):  # what is above the line y = cut_at(x), as thick skin over the ball
    o = ball(*E, R + thick, 1, 1, 1, 56); q = [(-9, cut_at(-9)), (9, cut_at(9)), (9, 12), (-9, 12)] if not low else [(-9, -12), (9, -12), (9, cut_at(9)), (-9, cut_at(-9))]
    o = cut(o, prism(q, -12, 12, 0), 'INTERSECT'); return melt(o, .28, 4)
def crease(o, y): return grooves(o, [[(x, y - .05 * x * x, math.sqrt(max(0, (R + .6) ** 2 - x * x - (y - .05 * x * x) ** 2)) + E[2]) for x in np.linspace(-3.4, 3.4, 24)]], .35, .35, .1, .4)


def eye(name, extra): MODELS['eye.' + name] = lambda: extra()
eye('round', lambda: [white(), socket(), iris(2.95, -.3, 0), pupil(1.75, -.3, 0), glint(-.3, 0), P('L', crease(lid(lambda x: 3.1), 4.1), 0, t=520)])
eye('wide', lambda: [white(), socket(), iris(2.1), pupil(1.05), glint(.1, 0, .7, .35)])
eye('sleepy', lambda: [white(), socket(), iris(2.9, -.2, -.9), pupil(1.7, -.2, -.9), glint(-.2, -1.7, .8, .4), P('L', crease(lid(lambda x: .35 + .02 * x), 2.0), 0, t=800), P('L', lid(lambda x: -3.7, .5, True), 0, t=320)])
eye('angry', lambda: [white(), socket(), iris(2.7, -.7, -.5), pupil(1.45, -.7, -.5), glint(-.7, -1.0, .7, .35), P('L', crease(lid(lambda x: 1.35 + .52 * x, .8), 3.3), 0, t=800)])
eye('cat', lambda: [white(), socket(), iris(3.75), P('K', tf(dome(2.9, .34, 0, 0, 40), lambda x, y, z: (x * .3, y, z + .02 * x * x)), 0, t=420), glint(.2, .5, .75, .4), P('L', crease(lid(lambda x: 2.9 + .16 * x), 4.0), 0, t=520)])
def onball(l, r, up=.05): return [rod([(x, y, math.sqrt(R * R - x * x - y * y) + E[2] + up, r) for x, y in dense2(q)], 12, 0) for q in l]
def dense2(l): return [((1 - t) * a[0] + t * b[0], (1 - t) * a[1] + t * b[1]) for a, b in zip(l, l[1:]) for t in np.linspace(0, 1, 8)]
eye('dizzy', lambda: [white(), socket(), P('K', onball([[(-2.3, -2.3), (2.3, 2.3)], [(-2.3, 2.3), (2.3, -2.3)]], .72), .25, 2, 700)])
eye('spiral', lambda: [white(), socket(), P('K', rod([(q * cos(a), q * sin(a), math.sqrt(R * R - q * q) + E[2] + .05, .46) for a, q in ((t * TAU * 2.6, .1 + 3.6 * t) for t in np.linspace(0, 1, 90))], 9, 0), 0, t=1100)])
def starry():
    S = Skin(ball(*E, R, seg=64)); return [white(), socket(), P('I', decal(S, smooth([(a, b) for a, b in star(5, 3.9, 1.95)], 3), .55, .9, cell=.4), 0, t=800), P('K', S.stick(ell(0, 0, .5, 1.0, 1.0, .5, 20), 0, 0), 0, t=220), glint(.2, .3, .6, .3)]
MODELS['eye.star'] = starry
eye('dot', lambda: [P('K', ell(0, 0, -.6, 3.1, 3.7, 2.9, 32), 0, t=620), P('W', [ell(1.05, 1.5, 1.75, .85, .95, .5, 18), ell(-.9, -1.3, 1.85, .4, .45, .3, 14)], 0, t=300), P('L', spin([(2.6, -3), (4.6, -3), (4.3, -.6), (3.8, .2), (3.2, .1), (2.8, -.7), (2.6, -3)], axis='z', seg=40), 0, t=460)])
eye('happy', lambda: [P('K', rod([(4.3 * cos(a), 4.1 * sin(a) - 1.8, .2, .82 * (1 - .35 * abs(cos(a)))) for a in np.linspace(.12, pi - .12, 22)], 12, 0), 0, t=560), P('K', [rod([(s * 4.1, -1.0, .15, .55), (s * 5.3, -.5 + d, .1, .3)], 10, 0) for s in (-1, 1) for d in (0.2,)], 0, t=260)])


# ---------------------------------------------------------------- mouths
def smile(y0=0, d=1.9, w=6.4, n=22, r=.62): return [(w * u, y0 - d * (1 - u * u), .05, r * (1 - .45 * abs(u) ** 3)) for u in np.linspace(-1, 1, n)]
def lips(pts, r=.95, z=-.1): return rod([(p[0], p[1], z, r) for p in pts], 12, 0)
def dimple(l): return [ell(s * abs(l[0][0]) + s * .05, l[0][1] + .1, 0, .5, .85, .4, 14) for s in (-1, 1)]
def slab(poly, z0, z1, bev=.3): return prism(poly, z0, z1, bev, 3)
def tooth(x, y, w, h, up=1, z=.35, t=1.0, point=.35, lean=0):  # a tooth hanging down from y (up = -1: standing up)
    o = ell(0, 0, 0, 1, 1, 1, 20); return outward(tf(o, lambda a, b, c: (x + a * w * lerp(point, 1, step(-1, .5, b)) + lean * (1 - b) * h * .5, y + (b - .75) * h * .57 * up, z + c * t)))


@model('mouth.smile')
def m_smile():
    l = smile(); low = [(3 * u, -3.4 - .5 * (1 - u * u), -.35, .75 * (1 - .6 * u * u)) for u in np.linspace(-1, 1, 10)]
    return [P('K', [rod(l, 12, 0)] + dimple(l), .22, 2, 900), P('L', rod(low, 12, 0), 0, t=260)]
@model('mouth.fangs')
def m_fangs():
    l = smile(d=1.7); return [P('K', [rod(l, 12, 0)] + dimple(l), .22, 2, 900), P('W', [tooth(s * 3.5, -1.1, 1.25, 4.0, 1, .55, .95, .12) for s in (-1, 1)] + [tooth(s * 1.1, -1.5, .95, 1.7, 1, .4, .7, .5) for s in (-1, 1)], 0, t=1100)]
@model('mouth.tongue')
def m_tongue():
    o = [(6.0, 1.2), (5.6, -.9), (3.6, -3.5), (0, -4.5), (-3.6, -3.5), (-5.6, -.9), (-6.0, 1.2), (-3, .5), (0, .2), (3, .5)]; o = smooth(o, 5)
    t = melt([ell(1.2, -3.6, .6, 2.3, 2.6, 1.05), ell(1.5, -6.2, .75, 2.2, 2.7, 1.0)], .22, 4); T = Skin(t); t = grooves(t, [[tuple(T.front(1.2 + .05 * i, -2 - .55 * i)[0]) for i in range(11)]], .38, .5, .1, .2)
    return [P('K', slab(o, -1.6, .35, .3), 0, t=420), P('L', rod([(x, y, 0, .72) for x, y in o + o[:1]], 12, 0), 0, t=900), P('W', slab(rounded([(-3.4, .5), (3.4, .5), (3.0, -.75), (0, -1.0), (-3.0, -.75)], .5), -.5, .8, .3), 0, t=260), P('P', t, 0, t=700)]
def rounded(pts, r, n=4):
    out = []
    for i, p in enumerate(pts):
        p = Vector(p); a = Vector(pts[i - 1]) - p; b = Vector(pts[(i + 1) % len(pts)]) - p; ta = min(r, a.length * .45); tb = min(r, b.length * .45); A, B = p + a.normalized() * ta, p + b.normalized() * tb
        for k in range(n + 1): t = k / n; q = A * (1 - t) ** 2 + p * 2 * t * (1 - t) + B * t * t; out.append((q.x, q.y))
    return out
@model('mouth.chomp')
def m_chomp():
    o = smooth([(6.6, 2.4), (6.3, -.4), (4.2, -3.6), (0, -4.9), (-4.2, -3.6), (-6.3, -.4), (-6.6, 2.4), (-3.4, 1.9), (0, 1.7), (3.4, 1.9)], 5)
    up = [tooth(x, 1.75 + .02 * x * x, 1.05, 2.5 - .12 * abs(x), 1, .45, .75, .1) for x in (-5, -3, -1, 1, 3, 5)]; dn = [tooth(x, -4.1 + .085 * x * x, .95, 1.9, -1, .4, .7, .1) for x in (-3.4, -1.75, 0, 1.75, 3.4)]
    tg = melt([ell(-1.5, -2.7, .35, 2.2, 1.35, .8), ell(1.5, -2.7, .35, 2.2, 1.35, .8)], .22, 3)
    return [P('K', slab(o, -1.6, .3, .3), 0, t=420), P('L', rod([(x, y, .05, .85) for x, y in o + o[:1]], 12, 0), 0, t=1000), P('W', up + dn, 0, t=2000), P('P', tg, 0, t=420)]
@model('mouth.zigzag')
def m_zigzag():  # clenched jack teeth
    o = smooth([(6.6, 2.0), (6.5, -.2), (4.4, -2.6), (0, -3.5), (-4.4, -2.6), (-6.5, -.2), (-6.6, 2.0), (-3.4, 1.5), (0, 1.3), (3.4, 1.5)], 5); S = lambda x: .028 * x * x
    z = [(-6.3, .9)] + [(-5.4 + 1.55 * i, S(-5.4 + 1.55 * i) - .95 + (.85 if i % 2 else -.85)) for i in range(8)] + [(6.3, .9)]
    return [P('W', slab(o, -1.6, .55, .4), .22, 2, 1200), P('K', rod([(x, y, .55, .36) for x, y in z], 10, 0), 0, t=700), P('L', rod([(x, y, .1, .85) for x, y in o + o[:1]], 12, 0), 0, t=1000)]
@model('mouth.buck')
def m_buck():
    l = smile(d=1.5); t = [bevel(slab(rounded([(x - 1.35, -1.0), (x + 1.35, -1.0), (x + 1.45, -4.6), (x - 1.45, -4.6)], .8), -.6, 1.0, .5), .1, 2) for x in (-1.45, 1.45)]
    return [P('W', t, 0, t=700), P('K', [rod(l, 12, 0)] + dimple(l), .22, 2, 900), P('L', rod([(3 * u, -.55 + .3 * u * u, .5, .85 * (1 - .5 * u * u)) for u in np.linspace(-1, 1, 12)], 12, 0), 0, t=320)]
@model('mouth.under')
def m_under():  # a big lower jaw with tusks
    l = [(6.2 * u, .9 * (1 - u * u) - .5, .1, .6 * (1 - .4 * abs(u) ** 3)) for u in np.linspace(-1, 1, 20)]; jaw = [(5.4 * u, -1.5 + .55 * (1 - u * u), -.1, 1.25 * (1 - .55 * u * u)) for u in np.linspace(-1, 1, 16)]
    return [P('L', rod(jaw, 14, 0), 0, t=600), P('K', rod(l, 12, 0), 0, t=600), P('W', [tooth(s * 3.7, -.7, 1.25, 4.4, -1, .6, 1.0, .12, s * .1) for s in (-1, 1)] + [tooth(x, -.4, .75, 1.5, -1, .4, .6, .5) for x in (-1.4, 0, 1.4)], 0, t=1300)]
@model('mouth.oh')
def m_oh():
    o = [(2.7 * cos(t), 3.3 * sin(t) - .4) for t in np.linspace(0, TAU, 40, False)]
    return [P('K', slab(o, -1.6, .3, .3), 0, t=300), P('L', rod([(x, y, .1, 1.05) for x, y in o + o[:1]], 14, 0), 0, t=900), P('P', ell(0, -2.2, .35, 1.6, 1.1, .7, 20), 0, t=260), P('W', slab(rounded([(-1.6, 2.4), (1.6, 2.4), (1.3, 1.2), (-1.3, 1.2)], .4), -.4, .7, .25), 0, t=160)]
@model('mouth.stitch')
def m_stitch():
    l = [(6.2 * u, .5 * sin(u * 5) - .8 * (1 - u * u), .0, .42) for u in np.linspace(-1, 1, 24)]; th = []
    for u in np.linspace(-.82, .82, 6): x = 6.2 * u; y = .5 * sin(u * 5) - .8 * (1 - u * u); th.append(rod([(x - .25, y + 1.55, -.3, .4), (x - .1, y + .8, .45, .42), (x + .1, y - .8, .45, .42), (x + .25, y - 1.55, -.3, .4)], 10, 4))
    puff_ = [ell(6.2 * u, .5 * sin(u * 5) - .8 * (1 - u * u) + d * 1.0, -.35, .85, .7, .8, 14) for u in np.linspace(-.66, .66, 5) for d in (-1, 1)]
    return [P('L', puff_, 0, t=900), P('K', [rod(l, 10, 0)] + th, 0, t=1500)]
@model('mouth.wobble')
def m_wobble():
    l = [(5.8 * u, 1.05 * sin(u * 7.4), .05, .62 * (1 - .4 * abs(u) ** 3)) for u in np.linspace(-1, 1, 30)]; low = [(3.6 * u, 1.05 * sin(u * 4.6) - 1.7, -.3, .85 * (1 - .5 * u * u)) for u in np.linspace(-1, 1, 14)]
    return [P('K', rod(l, 12, 0), 0, t=800), P('L', rod(low, 12, 0), 0, t=400)]
