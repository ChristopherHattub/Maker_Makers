"""What the page knows about each card of the builder: the parts it is made of, the driving line, prop sockets and bridge joints.

A piece starts at the origin and is driven towards +x. Lengths in mm; ends in half cells (75 mm) and quarter turns.
"""
from geo import *
import track as t

R = lambda v, n=2: [round(float(q), n) + 0.0 for q in v]


def sockz(z):
    return 0.0 if z < 12 else z - 0.4


def line_of(frames, bank=None, step=6.0):
    """[x, y, height of the road surface in the middle, heading, banking (rise per mm to the right)] along the road."""
    L = frames[-1].s
    n = max(2, int(round(L / step)))
    out = []
    for i in range(n + 1):
        f = t.cutpath(frames, L * i / n, L)[0] if i < n else frames[-1]
        k = bank(f.s) if bank else 0.0
        a = math.degrees(math.atan2(f.r[1], f.r[0])) - 90
        out.append(R([f.p[0], f.p[1], f.p[2] + T + k * HW, (a + 180) % 360 - 180, k], 3))
    return out


def piece(name, parts, path, end, **k):
    d = dict(name=name, parts=parts, path=path, end=end)
    d.update(k)
    return d


def chain(pid, n, r=225.0, deg=30, side=1):
    return [[pid % (i + 1) if '%' in pid else pid] + R([r * math.sin(rad(deg * i)), side * r * (1 - math.cos(rad(deg * i))), 0, side * deg * i]) for i in range(n)]


def arcline(r, deg, side=1, h=None, bank=None):
    return line_of(arc(r, deg, max(6, int(deg / 3)), side, h=h), bank)


def sockets(frames, ss, h=lambda s: 0):
    out = []
    for s in ss:
        f = t.cutpath(frames, s, frames[-1].s)[0]
        a = math.degrees(math.atan2(f.r[1], f.r[0])) - 90
        out.append(R([s, f.p[0], f.p[1], (a + 180) % 360 - 180, sockz(h(s))]))
    return out


def reverse(p, name):
    """The same parts driven the other way."""
    ex, ey, q, lv = p['end']
    E = (ex * 75.0, ey * 75.0)
    a = q * 90 + 180

    def pt(x, y):
        dx, dy = x - E[0], y - E[1]
        c, s = math.cos(rad(-a)), math.sin(rad(-a))
        return dx * c - dy * s, dx * s + dy * c
    dz = -lv * LEVEL
    n = lambda d: (d + 180) % 360 - 180
    d = dict(p)
    d['name'] = name
    d['parts'] = [[i] + R([*pt(x, y), z + dz, n(r - a)]) for i, x, y, z, r in p['parts']]
    d['path'] = [R([*pt(x, y), z + dz, n(h + 180 - a), -k], 3) for x, y, z, h, k in p['path'][::-1]]
    e = pt(0, 0)
    d['end'] = [round(e[0] / 75), round(e[1] / 75), round(n(180 - a) / 90), -lv]
    L = length(p['path'])
    if 'sock' in p:
        d['sock'] = [R([L - s, *pt(x, y), n(h + 180 - a), z + dz]) for s, x, y, h, z in p['sock'][::-1]]
    if 'joints' in p:
        d['joints'] = [R([*pt(x, y), n(h + 180 - a)]) for x, y, h in p['joints'][::-1]]
    if 'low' in p:
        d['low'] = dz
    return d


def length(path):
    return sum(math.hypot(b[0] - a[0], b[1] - a[1]) for a, b in zip(path, path[1:]))


def loop_frames():
    """[x, y, z, tangent, up] along the road surface of a loop."""
    out = []
    lead = shift(U, -t.LEAD, 24)
    pts = [(f.p[0], f.p[1], T, (0, 0, 1)) for f in lead]
    pts += [(U + 75 * i / 12, -t.LEAD, T, (0, 0, 1)) for i in range(1, 13)]
    for th in range(4, 361, 4):
        a = rad(th)
        pts.append((225 + t.LR * math.sin(a), t.loop_c(th) if t.A0 < th < 360 - t.A0 else (-t.LEAD if th <= t.A0 else t.LEAD), t.LZ - t.LR * math.cos(a), (-math.sin(a), 0, math.cos(a))))
    pts += [(225 + 75 * i / 12, t.LEAD, T, (0, 0, 1)) for i in range(1, 13)]
    pts += [(300 + f.p[0], t.LEAD + f.p[1], T, (0, 0, 1)) for f in lead[1:]]
    return [R([x, y, z, *n], 3) for x, y, z, n in pts]


ST = line(U)
WIDE = lambda side: arc(225, 90, 30, side)
WJ = lambda side: [R([225 * math.sin(rad(a)), side * 225 * (1 - math.cos(rad(a))), side * a]) for a in (30, 60)]
SP = t.SPIRAL
P3 = [SP / 6, SP / 2, SP * 5 / 6]
SB = lambda side: shift(2 * U, side * U, 52)


def build():
    P = {}
    P['start'] = piece('Start line', [['start', 0, 0, 0, 0]], line_of(ST), [2, 0, 0, 0], sock=sockets(ST, [75]))
    P['straight'] = piece('Straight', [['straight', 0, 0, 0, 0]], line_of(ST), [2, 0, 0, 0], sock=sockets(ST, [75]))
    a = arc(75, 90, 30)
    P['left'] = piece('Curve left', [['tight', 0, 0, 0, 0]], line_of(a), [1, 1, 1, 0], sock=sockets(a, [a[-1].s / 2]))
    P['right'] = reverse(P['left'], 'Curve right')
    P['wideleft'] = piece('Wide left', chain('wide', 3), line_of(WIDE(1)), [3, 3, 1, 0], sock=sockets(WIDE(1), P3), joints=WJ(1))
    P['wideright'] = reverse(P['wideleft'], 'Wide right')
    for side, k, nm in ((1, 'sl', 'S bend left'), (-1, 'sr', 'S bend right')):
        f = SB(side)
        P[k] = piece(nm, [[k, 0, 0, 0, 0], [k, 2 * U, side * U, 0, 180]], line_of(f), [4, 2 * side, 0, 0], sock=sockets(f, [f[-1].s * .25, f[-1].s * .75]), joints=[R([U, side * U / 2, math.degrees(math.atan2(f[26].r[1], f[26].r[0])) - 90])])
    P['cross'] = piece('Crossing', [['cross', 75, 0, 0, 0]], line_of(ST), [2, 0, 0, 0], cross=1)
    c = line(2 * U, 60, t.climb_h)
    P['up'] = piece('Hill up', [['climb1', 0, 0, 0, 0], ['climb2', U, 0, 0, 0]], line_of(c), [4, 0, 0, 1], sock=sockets(c, [75, 225], t.climb_h), joints=[[U, 0, 0]], solid=1, low=0)
    P['down'] = reverse(P['up'], 'Hill down')
    for side, k, nm in ((1, 'spl', 'left'), (-1, 'spr', 'right')):
        f = arc(225, 90, 60, side, h=t.spiral_h)
        P['up' + nm] = piece('Climb ' + nm, chain(k + '%d', 3, side=side), line_of(f), [3, 3 * side, side, 1], sock=sockets(f, P3, t.spiral_h), joints=WJ(side), solid=1, low=0)
    P['downleft'] = reverse(P['upright'], 'Descend left')
    P['downright'] = reverse(P['upleft'], 'Descend right')
    c = line(U, 50, lambda s: t.ramp(s, U))
    P['steepup'] = piece('Steep ramp up', [['steep', 0, 0, 0, 0]], line_of(c), [2, 0, 0, 1], sock=sockets(c, [75], lambda s: t.ramp(s, U)), solid=1, low=0)
    P['steepdown'] = reverse(P['steepup'], 'Steep ramp down')
    for side, k, nm in ((1, 'hul', 'left'), (-1, 'hur', 'right')):
        f = arc(75, 180, 60, side, h=t.hair_h)
        P['hairup' + nm] = piece('Spiral up ' + nm, chain(k + '%d', 2, r=75.0, deg=90, side=side), line_of(f), [0, 2 * side, 2, 1], sock=sockets(f, [t.HAIR / 4, t.HAIR * 3 / 4], t.hair_h), joints=[R([75, side * 75, side * 90])], solid=1, low=0)
    P['hairdownleft'] = reverse(P['hairupright'], 'Spiral down left')
    P['hairdownright'] = reverse(P['hairupleft'], 'Spiral down right')
    P['bankleft'] = piece('Banked left', chain('bank%d', 3), line_of(WIDE(1), t.bank_k), [3, 3, 1, 0], joints=WJ(1), solid=1, low=0)
    P['bankright'] = reverse(P['bankleft'], 'Banked right')
    h = line(U, 50, t.hump_h)
    P['hump'] = piece('Camel humps', [['hump', 0, 0, 0, 0]], line_of(h, step=3.0), [2, 0, 0, 0], solid=1, low=0)
    j = line(U, 50, t.jump_h)
    a = line_of(j, step=5.0)
    P['jump'] = piece('Shark jump', [['jump1', 0, 0, 0, 0], ['jump2', U, 0, 0, 0], ['jump1', 3 * U, 0, 0, 180]],
                      a + [[U + 0.1, 0, T, 0, 0], [2 * U - 0.1, 0, T, 0, 0]] + [[3 * U - q[0], 0, q[2], 0, 0] for q in a[::-1]], [6, 0, 0, 0], gap=[U, 2 * U], joints=[[U, 0, 0], [2 * U, 0, 0]], solid=1, low=0)
    if LANES < 3:
        P['loop'] = piece('Loop', [['loop1', 0, 0, 0, 0], ['loop2', U, 0, 0, 0], ['loop3', 225, 0, 0, 0], ['loop2', 2 * U, 0, 0, 180], ['loop1', 3 * U, 0, 0, 180]], [], [6, 0, 0, 0],
                          frames=loop_frames(), joints=[[U, -40, 0], [2 * U, 40, 0]], extra=[['loopkey', 4]])
    return {k: v for k, v in P.items() if all(q[0] in t.PARTS for q in v['parts'])}


if __name__ == '__main__':
    for k, v in build().items():
        print(k, v['name'], v['end'], v['parts'], len(v['path']), v.get('sock'), v.get('joints'))
