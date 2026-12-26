"""Gadgets. Most are flat behind and print on their backs; the laptop and the turntable print standing."""
from propkit import *
from quest import flatback

HALF = lambda prof, z=2.4, seg=48, soft=0, sx=1: flatback(move(lathe(prof, seg, sx, soft=soft), 0, 0, z))  # something round lying on its back
DISC = lambda prof, seg=64: turn(lathe(prof, seg), 90, 'X')  # something round that faces the viewer, its height is z
def side(prof, seg=48): return turn(lathe(prof, seg), -90, 'Z')  # something round that faces right, its height is x
def pill(poly, z1, bev=2, seg=4): return flatback(prism(poly, -bev * .7, z1, bev, seg))  # soft in front, almost square behind, so that it prints on its back
def arc(r0, r1, a0, a1, n=40, x=0, y=0):  # a piece of a flat ring, degrees from the right
    A = [math.radians(a0 + (a1 - a0) * i / n) for i in range(n + 1)]; return [(x + r1 * math.cos(a), y + r1 * math.sin(a)) for a in A] + [(x + r0 * math.cos(a), y + r0 * math.sin(a)) for a in A[::-1]]


@prop
def headphones():
    # ear cups at x = 17, y = 11; the band's arch starts at y = 16
    def pad(kind, x0, x1, k, b):
        if kind == 'round': o = side([(0, x0), (10.4 * k - b, x0), (10.4 * k, x0 + b), (10.4 * k, x1 - b), (10.4 * k - b, x1), (0, x1)], 64)
        elif kind == 'oval': o = scale(side([(0, x0), (10 * k - b, x0), (10 * k, x0 + b), (10 * k, x1 - b), (10 * k - b, x1), (0, x1)], 64), 1, 1.18, .94)
        else: o = turn(prism(rect(19 * k, 20 * k, 0, 0, 5), x0, x1, b), 90, 'Y')
        return flatback(move(o, 0, 11, 6.2))
    for k in ('round', 'oval', 'square'):
        part('shell@' + k, '#3866d0', both(pad(k, 16.4, 21.6, 1, 1.6))); part('cushion@' + k, '#2f3340', both(pad(k, 11.4, 17, .93, 1.8))); part('ring@' + k, '#c3cbd6', both(pad(k, 21, 22.6, .66, .5)))
    n = 48; A = [math.pi * i / n for i in range(n + 1)]; arch = lambda r0, r1, y=0: [(r1 * math.cos(a), 18 + 1.06 * r1 * math.sin(a)) for a in A] + [(r0 * math.cos(a), 18 + 1.06 * r0 * math.sin(a)) for a in A[::-1]]
    part('band', '#3866d0', prism([(20.4, 9)] + arch(18, 20.4)[:n + 1] + [(-20.4, 9), (-18, 9)] + arch(18, 20.4)[n + 1:] + [(18, 9)], 0, 11, .8))
    part('padding', '#2f3340', prism(arc(15.6, 18.6, 38, 142, 30, 0, 18.8), 0, 9.6, .8)); part('slides', '#c3cbd6', both(prism(rect(3.4, 4, 19.2, 24, .6), 0, 11.8, .4)))
    ear = lambda p, d, z=7.6: both(tf(prism(p, 0, z, 1, 3), d))
    tilt = lambda x, y, z: (x * .9 + y * .3 + 10.4, y * .95 - x * .34 + 35, z)
    part('ears@cat', '#3866d0', ear(round_([(-6, -2), (6, -2), (0, 10.6)], 1.6), tilt)); part('earsin@cat', '#ff8fb0', both(tf(prism(round_([(-3.2, 0), (3.2, 0), (0, 6.6)], .8), 7, 8.2, .3), tilt)))
    part('ears@bunny', '#3866d0', ear(smooth([(-3, -2), (3, -2), (4, 7), (2.6, 16), (0, 18), (-2.6, 16), (-4, 7)], 5), tilt)); part('earsin@bunny', '#ff8fb0', both(tf(prism(smooth([(-1.4, 2), (1.4, 2), (2, 8), (0, 14.6), (-2, 8)], 5), 7, 8.2, .3), tilt)))
    part('ears@bear', '#3866d0', ear(circle(5.4, 36, 0, 3.4), tilt)); part('earsin@bear', '#ff8fb0', both(tf(prism(circle(3, 28, 0, 3.6), 7, 8.2, .3), tilt)))
    part('boom', '#2f3340', flatback(rod([(-18, 9, 1.2, 1.4), (-17, 2, 1.2, 1.4), (-11, -2.6, 1.2, 1.4), (-5, -3, 1.2, 1.4)], 12, 6))); part('boomtip', '#c3cbd6', flatback(ball(-3, -3, 1.4, 2.7, 1.4, 1, 1, 24)))


@prop
def tv():
    # screens are drawn round 0, 0 for a picture 30 x 20 and stretched by the page
    part('body@flat', '#2f3340', prism(rect(54, 32, 0, 0, 1.6), 0, 5, .7)); part('screen@flat', '#22304f', prism(rect(50, 28, 0, 0, .6), 4, 5.6, .2)); part('body@retro', '#a8703f', prism(rect(48, 34, 0, 0, 4), 0, 15, 1.2, 3)); part('front@retro', '#f4ead4', prism(rect(43, 29, 0, 0, 3), 14, 16, .5)); scr = smooth([(-14, -11), (0, -12), (14, -11), (15, 0), (14, 11), (0, 12), (-14, 11), (-15, 0)], 6)
    part('screen@retro', '#22304f', tf(prism(scr, 15, 17.4, .8), lambda x, y, z: (x * .95 - 4.6, y * .95, z))); part('body@cube', '#ff8fb0', prism(rect(40, 34, 0, 0, 9, 8), 0, 15, 2.4, 4)); part('screen@cube', '#22304f', tf(prism(scr, 14, 17, .8), lambda x, y, z: (x * 1.02, y * .98 + 1.4, z)))
    part('knobs@retro', '#f0b93a', move(DISC([(0, 0), (3.2, 0), (3.2, 2.4), (2.6, 3), (0, 3)], 40), 15.6, 8, 15.4), move(DISC([(0, 0), (3.2, 0), (3.2, 2.4), (2.6, 3), (0, 3)], 40), 15.6, 0, 15.4), prism(rect(.9, 4.6, 15.6, 8, .2), 18, 19, .2), prism(rect(4.6, .9, 15.6, 0, .2), 18, 19, .2)); part('vents', '#6b4a35', [prism(rect(8, 1.1, 15.6, y, .4), 15.4, 16.8, .2) for y in (-6, -8.6, -11.2)])
    part('knobs@cube', '#f0b93a', [prism(circle(1.7, 24, x, -14.2), 12, 17, .4) for x in (5, 10)])
    part('legs@flat', '#2f3340', box(-3.4, 1, 0, 3.4, 8, 4, .5), prism(round_([(-13, 0), (13, 0), (11, 2.6), (-11, 2.6)], .6), 0, 11, .6)); part('legs@retro', '#6b4a35', both(prism([(13.4, 0), (16.6, 0), (18, 8), (12, 8)], 0, 12, .5))); part('legs@cube', '#6b4a35', both(prism(circle(3.6, 28, 11, 3.6), 0, 13, .8)))
    part('aerial', '#c3cbd6', both(flatback(rod([(1, -2, 1.2, 1.2), (10, 13, 1.2, 1)], 12, 0), ball(10.4, 13.6, 1.2, 1.9, seg=18))), flatback(ball(0, -1, 1.4, 5, 1, .8, 1, 28)))
    for i, c in enumerate(('#ffffff', '#ffd84d', '#4fc4e8', '#5fc43f', '#ff7ac0', '#e8364f', '#3866d0')): part('bar%d' % i, c, prism([(-15 + i * 30 / 7, -10), (-15 + (i + 1) * 30 / 7, -10), (-15 + (i + 1) * 30 / 7, 10), (-15 + i * 30 / 7, 10)], -.6, .9, .06))
    part('sky', '#7cc4f2', prism(rect(30, 20), -.6, .6, .1)); part('hills', '#5fae48', prism([(-15, -10), (15, -10), (15, -3)] + [(15 - i, -2.6 + 2.4 * math.sin(i * .36)) for i in range(1, 30)] + [(-15, -3)], -.6, 1.2, .1)); part('sun', '#ffd84d', prism(circle(3, 32, 8, 5), -.6, 1.2, .15)); part('cloud', '#ffffff', prism(smooth([(-10, 3), (-3, 3), (-2, 5), (-4.4, 6.4), (-6.6, 7.8), (-9, 6.4), (-11.4, 5)], 5), -.6, 1.2, .15))
    part('face', '#ffffff', both(prism(circle(1.7, 24, 5.4, 2.4, 2.4), -.6, 1, .15)), prism(arc(5, 6.6, 205, 335, 20, 0, 1.6), -.6, 1, .15)); part('blush', '#ff8fb0', both(prism(circle(1.9, 24, 10.4, -2, 1.3), -.6, 1, .15)))
    part('ears', '#ff8fb0', both(prism(round_([(5, -2), (17, -2), (13.4, 9.4)], 1.6), 0, 12, 1.4)))


@prop
def phone():
    part('body@smart', '#2f3340', prism(rect(27, 52, 0, 26, 4.4), 0, 4.6, .9, 3)); part('screen@smart', '#22304f', prism(rect(23.6, 44, 0, 26.6, 2.4), 4, 5.2, .2)); part('speaker', '#8d94a3', prism(rect(6, .9, 0, 50.2, .4), 4, 5, .1), prism(circle(1.2, 18, 0, 2.5), 4, 5, .1))
    part('body@brick', '#3866d0', pill(rect(22, 46, 0, 23, 5), 8, 1.4), flatback(rod([(7.4, 42, 1.2, 2.6), (7.4, 54, 1.2, 2.2)], 18, 0))); part('screen@brick', '#b9d98a', prism(rect(15, 12, 0, 34, 1.2), 7, 8.8, .3)); part('keys', '#f4ead4', [prism(rect(4.2, 2.9, x, y, .9), 7, 9.2, .4) for x in (-5.6, 0, 5.6) for y in (5.6, 10, 14.4, 18.8)], prism(rect(8, 3, 0, 24, 1.2), 7, 9.4, .4)); part('wave', '#3a4a2a', [box(-5 + i * 2.6, 30.6, 8, -3.4 + i * 2.6, 31.8 + i * 1.5, 9.4, .1) for i in range(5)])
    cols = ('#e8364f', '#ffd84d', '#5fc43f', '#4fa3f2')
    for c in range(4): part('apps%d' % c, cols[c], [prism(rect(4.1, 4.1, -7.8 + 5.2 * i, 42.6 - 5.8 * j, 1.1), 4.6, 6.2, .3) for j in range(5) for i in range(4) if (i + j * 3) % 4 == c and j != 4], prism(rect(4.1, 4.1, -7.8 + 5.2 * c, 9, 1.1), 4.6, 6.2, .3))
    bub = lambda s, y: prism(round_([(s * -9.4, y), (s * -9.4, y + 6), (s * 4.6, y + 6), (s * 4.6, y), (s * -6, y), (s * -8.6, y - 2.4), (s * -8, y)][::s], .8), 4.6, 6, .2)
    part('chat', '#ffffff', bub(1, 37), bub(1, 19)); part('reply', '#5fc43f', bub(-1, 28), bub(-1, 10.4)); part('chatlines', '#8d94a3', [prism(rect(9, .9, x, y, .3), 5.6, 6.6, .1) for x, y in ((-2.6, 41), (-3.4, 39), (2.6, 32), (3.4, 30), (-2.6, 23), (-3.4, 21), (2.6, 14.4), (3.4, 12.4))])
    part('case', '#ff8fb0', prism(rect(30, 55, 0, 26, 5.4), 0, 3.4, .8, 3)); part('ears@cat', '#ff8fb0', both(prism(round_([(3.4, 48), (14, 48), (11, 60)], 1.2), 0, 3.4, .8))); part('ears@bunny', '#ff8fb0', both(prism(smooth([(3.6, 48), (10, 48), (11, 60), (8.4, 70), (5, 69), (3.4, 60)], 5), 0, 3.4, .8))); part('ears@bear', '#ff8fb0', both(prism(circle(5.4, 32, 10, 53), 0, 3.4, .8))); part('earsin', '#fff1f5', both(prism(circle(2.4, 24, 9.8, 55.4), 3, 4.2, .2)))
    part('buttons', '#8d94a3', box(13, 34, .8, 14.2, 40, 3.4, .3), box(13, 28, .8, 14.2, 32, 3.4, .3))


@prop
def laptop():
    # the hinge is at y = 3, z = -12; the screen is drawn upright and leaned back by the page
    part('base', '#c3cbd6', box(-21, 0, -14, 21, 3, 14, 1)); part('deck', '#8d94a3', up(prism(rect(37, 13.4, 0, 3.6, .8), 2, 3.4, .2))); part('keys', '#2f3340', [move(box(-1.15, 0, -1.05, 1.15, 1.5, 1.05, .3), -16.4 + 2.74 * i + (0, .5, 1)[j] * .6, 3, -8.8 + 2.7 * j) for j in range(3) for i in range(13)], box(-9, 3, -1.6, 9, 4.5, .4, .3)); part('pad', '#e6e9f0', up(prism(rect(12, 8, 0, -8, .8), 2, 3.5, .2)))
    part('lid', '#c3cbd6', prism(rect(42, 28.6, 0, 16, 1.8), -14, -11, .7), box(-16, 1, -14, 16, 6, -10.6, .8)); part('screen', '#22304f', prism(rect(38, 23.6, 0, 17, .5), -12, -10.6, .15)); note('mid', [17, -10.7])
    rnd = random.Random(4); C = ('#ff8fb0', '#5fc43f', '#ffd84d', '#4fc4e8'); L = [[] for _ in C]
    for j in range(7):
        x = -16 + (0, 2.4, 4.8, 4.8, 2.4, 2.4, 0)[j]
        for _ in range(3):
            w = rnd.uniform(3, 8)
            if x + w < 15: L[rnd.randrange(4)].append(prism(rect(w, 1.3, x + w / 2, 9 - 3 * j, .5), -.8, .8, .15)); x += w + 1.3
    for i, c in enumerate(C): part('code%d' % i, c, L[i])
    part('bars', '#4fc4e8', [prism(rect(4, h, x, -8 + h / 2, .4), -.8, .9, .15) for x, h in ((-11, 6), (-5.4, 10), (.2, 8), (5.8, 13), (11.4, 17))]); part('axis', '#ffffff', prism([(-15, -9.4), (15, -9.4), (15, -8.4), (-14, -8.4), (-14, 9), (-15, 9)], -.8, .7, .1)); part('face', '#ffffff', both(prism(circle(1.8, 24, 5.6, 2.6, 2.5), -.8, .9, .15)), prism(arc(5.2, 6.9, 205, 335, 20, 0, 1.6), -.8, .9, .15)); part('blush', '#ff8fb0', both(prism(circle(1.9, 24, 10.8, -2, 1.3), -.8, .9, .15)))
    m = [lathe([(0, 0), (4, 0), (4.4, .6), (4.2, 2), (3, 3.6), (0, 4.4)], 40, .78, 1.2, soft=3)]; part('mouse', '#f4ead4', [move(o, 28, 0, 3) for o in m]); part('mousewheel', '#2f3340', move(box(-.5, 3, -3.4, .5, 4.7, -.6, .3), 28, 0, 3))


@prop
def gamepad():
    M = smooth([(0, 26), (10, 27.4), (19, 26.4), (24.6, 19), (28, 8), (26.4, 1), (21, 1.4), (15, 8.4), (8, 10), (0, 10), (-8, 10), (-15, 8.4), (-21, 1.4), (-26.4, 1), (-28, 8), (-24.6, 19), (-19, 26.4), (-10, 27.4)], 5)
    part('body@modern', '#3866d0', pill(M, 8.6, 2.6)); part('body@retro', '#d9d2c4', prism(rect(54, 24, 0, 13, 3), 0, 7.6, 1.2, 3)); part('plate@retro', '#2f3340', prism(rect(49, 17, 0, 12, 1.4), 7, 8.6, .3)); part('body@round', '#ff8fb0', pill([(x, y) for x, y in smooth([(-27, 13), (-19, 25), (0, 22), (19, 25), (27, 13), (19, 1), (0, 4), (-19, 1)], 7)], 8.6, 2.4))
    part('triggers', '#2f3340', both(prism(round_([(8, 24), (20.6, 22), (19, 29.4), (10, 30.4)], 1.4), 0, 6, 1)))
    part('dpad', '#2f3340', prism(round_([(-1.6, -4.8), (1.6, -4.8), (1.6, -1.6), (4.8, -1.6), (4.8, 1.6), (1.6, 1.6), (1.6, 4.8), (-1.6, 4.8), (-1.6, 1.6), (-4.8, 1.6), (-4.8, -1.6), (-1.6, -1.6)], .4), -2, 2, .5)); part('stick', '#2f3340', DISC([(0, -2), (4.6, -2), (4.6, .6), (3.4, 1), (3.4, 2.6), (4.2, 4), (4.2, 5), (3.6, 5.6), (2.6, 5.2), (0, 4.8)], 48))
    for i, (c, a) in enumerate((('#5fc43f', -90), ('#e8364f', 0), ('#ffd84d', 90), ('#4fa3f2', 180))): part('button%d' % i, c, move(DISC([(0, -2), (2, -2), (2, 1.2), (1.4, 1.9), (0, 2.1)], 28), 4 * math.cos(math.radians(a)), 4 * math.sin(math.radians(a)), 0))
    part('redbuttons', '#e8364f', [move(DISC([(0, -2), (3.2, -2), (3.2, 1.2), (2.5, 2), (0, 2.2)], 36), x, 0, 0) for x in (-3.8, 3.8)]); part('pills', '#8d94a3', [turn(prism(rect(4.4, 1.6, x, 0, .8), -2, 1.3, .3), 0) for x in (-3.2, 3.2)])
    part('ears@cat', '#3866d0', both(prism(round_([(7, 22), (19.6, 21), (15.4, 36)], 1.6), 0, 7, 1.4))); part('ears@bear', '#3866d0', both(prism(circle(6, 36, 15, 28), 0, 7, 1.4))); part('earsin', '#ffd9e6', both(prism(circle(2.6, 24, 14.4, 29.4), 6, 7.8, .3)))
    part('cable', '#2f3340', flatback(rod([(0, 20, 1.2, 1.3), (0, 30, 1.2, 1.3), (4, 36, 1.2, 1.3), (12, 37, 1.2, 1.3), (17, 42, 1.2, 1.3)], 12, 6)))


@prop
def mic():
    part('grip@stage', '#2f3340', HALF([(0, 0), (3.6, 0), (4, .6), (4.4, 10), (5.4, 34), (5.4, 36), (0, 36)], 2)); part('collar', '#f0b93a', HALF([(0, 34.6), (6, 34.6), (6.6, 35.4), (6.6, 37.4), (6, 38.2), (0, 38.2)], 2)); part('head@stage', '#c3cbd6', HALF([(0, 37), (6, 37), (8.6, 42), (9, 45), (8.2, 49.4), (5.6, 53), (0, 54.6)], 2, 64, 4))
    net = [HALF([(q - 1, y - .5), (q + .45, y - .4), (q + .45, y + .4), (q - 1, y + .5)], 2) for q, y in ((7.6, 39.8), (8.9, 43), (9, 46.2), (8, 49.6))]; part('net', '#8d94a3', net, flatback(*[move(rod([(q * math.sin(a), y, q * math.cos(a), .5) for q, y in ((6.4, 38), (8.7, 42.4), (9.05, 45.4), (8.2, 49.4), (5.6, 53), (1, 54.6))], 6, 3), 0, 0, 2) for a in (-1.2, -.6, 0, .6, 1.2)]))
    part('switch', '#e8364f', prism(rect(2.4, 6, 0, 27, 1), 5, 8, .5)); part('grip@retro', '#2f3340', prism(rect(5, 24, 0, 10, 1), 0, 5, .8), prism(rect(13, 5, 0, 20, 2), 0, 7, .9)); cap = lambda k: rect(20 * k, 30 * k, 0, 36, 9.6 * k, 8); part('head@retro', '#c3cbd6', pill(cap(1), 9.6, 2.4)); part('mesh', '#2f3340', prism(cap(.84), 9, 10.3, .3))
    part('ribs', '#c3cbd6', [prism(rect(1.5, 26 - abs(x) * .7, x, 36, .5), 9, 11.4, .4) for x in (-6, -3, 0, 3, 6)], prism(rect(19, 4, 0, 36, 1), 9, 12.2, .6)); part('stand', '#2f3340', prism(round_([(-12, 0), (12, 0), (9, 4), (-9, 4)], 1), 0, 10, .9), prism(rect(4.4, 12, 0, 7), 0, 4.4, .6))
    part('cable', '#2f3340', flatback(rod([(0, 1.6, 1.2, 1.3), (0, -5, 1.2, 1.3), (5, -8, 1.2, 1.3), (12, -5.4, 1.2, 1.3), (16, 1, 1.2, 1.3), (15, 8, 1.2, 1.3)], 12, 6))); part('noise', '#ffd84d', both(prism(arc(12.4, 14.4, -26, 26, 14, 0, 46), 0, 2.6, .5)), both(prism(arc(17, 19, -26, 26, 14, 0, 46), 0, 2.6, .5)))


@prop
def telephone():
    part('body', '#d8343f', prism(round_([(-21, 0), (21, 0), (19, 8), (12.6, 24), (-12.6, 24), (-19, 8)], 3), 0, 13, 1.8, 4)); part('cradle', '#d8343f', both(prism(round_([(5.4, 22), (10.6, 22), (11.4, 29), (7, 29)], 1), 0, 11, .9)))
    H = smooth([(-24, 25), (-13, 25), (-11.6, 29.6), (-6, 32), (6, 32), (11.6, 29.6), (13, 25), (24, 25), (25, 31), (18, 37.6), (8, 39.6), (-8, 39.6), (-18, 37.6), (-25, 31)], 5); part('handset', '#d8343f', prism(H, 0, 9.6, 2.2, 4)); part('caps', '#f0b93a', both(prism(rect(12.4, 2.4, 18.5, 25.4, .8), 0, 10.4, .6)))
    part('dial', '#f4ead4', move(DISC([(0, -2), (9.4, -2), (9.4, .6), (8.8, 1.2), (0, 1.2)], 72), 0, 12, 13)); part('holes', '#2f3340', [prism(circle(1.35, 20, 6.7 * math.cos(math.radians(a)), 12 + 6.7 * math.sin(math.radians(a))), 13, 15, .2) for a in range(-20, 271, 32)]); part('hub', '#f0b93a', move(DISC([(0, -2), (3.4, -2), (3.4, 1.8), (2.8, 2.3), (0, 2.5)], 40), 0, 12, 13), turn(prism(rect(1, 4.6, 0, 9.6, .3), 12, 15.8, .3), 0))
    part('pushplate', '#f4ead4', prism(rect(17, 17, 0, 11.6, 2), 12, 14, .4)); part('keys', '#2f3340', [prism(rect(3.6, 2.9, x, y, .8), 13, 15.4, .4) for x in (-5, 0, 5) for y in (5.8, 9.7, 13.6, 17.5)]); part('feet', '#2f3340', both(prism(rect(7, 2.4, 14, .6, .6), 0, 12, .5)))
    part('cord', '#2f3340', flatback(rod([(-22, 26, 1.2, 1.2)] + [(-26 - .06 * i - 2.2 * math.cos(i * TAU / 6), 24 - i * .62, 1.2, 1.2) for i in range(30)] + [(-20, 4, 1.2, 1.2)], 10, 3)))


@prop
def turntable():
    part('base@wood', '#a8703f', box(-22, 0, -17, 22, 8, 17, 1.2)); part('base@case', '#3866d0', up(prism(rect(44, 34, 0, 0, 4), 0, 9, 1.4, 3))); part('trim@case', '#f0b93a', minus(up(prism(rect(44.8, 34.8, 0, 0, 4), 6.6, 8, .3)), up(prism(rect(42, 32, 0, 0, 3), 0, 12, 0)))); part('lid', '#3866d0', prism(rect(44, 30, 0, 20, 4), -21, -16, 1.4, 3), box(-21.6, 0, -21, 21.6, 12, -16, 1)); part('lidin', '#f4ead4', prism(rect(38, 24, 0, 21, 2.6), -17, -15.4, .4)); part('clasps', '#f0b93a', [box(x - 2, 2, 16, x + 2, 7, 18, .5) for x in (-12, 12)])
    part('platter', '#c3cbd6', move(lathe([(0, 7), (14, 7), (14.4, 7.4), (14.4, 9), (14, 9.4), (0, 9.4)], 80), -5)); g = [(0, 9), (13.4, 9)]
    for i in range(6): r = 13.4 - i * 1.3; g += [(r, 10.6), (r - .7, 10.6), (r - .9, 10.2), (r - 1.2, 10.2)]
    part('record', '#2f3340', move(lathe(g + [(5, 10.6), (0, 10.6)], 80), -5), keep=3000); part('label', '#e8364f', move(lathe([(0, 10), (4.8, 10), (4.8, 11), (0, 11)], 48), -5)); part('spindle', '#c3cbd6', move(lathe([(0, 10), (.9, 10), (.9, 12.4), (0, 12.8)], 16), -5))
    part('arm', '#c3cbd6', move(lathe([(0, 7), (3.6, 7), (3.6, 9.6), (2.8, 10.4), (2.8, 12.4), (0, 12.8)], 40), 15.4, 0, -10), up(prism([(14.2, 10), (14.2, -.4), (11.9, -4.8), (4.4, -5.4), (4.4, -7.8), (13.2, -7.2), (16.6, -1.4), (16.6, 10)], 7, 12.4, .5)), box(1.4, 10.3, 5, 5.4, 13, 8.2, .5), box(13.9, 7, .5, 16.6, 11, 3, .4)); part('dials', '#f0b93a', [move(lathe([(0, 7), (2.2, 7), (2.2, 9.6), (1.8, 10), (0, 10)], 32), x, 0, 12.4) for x in (13, 18.4)])


@prop
def robot():
    # flat behind: feet at y = 0, body from 14, head on top at y = 34
    part('body', '#4fb7c4', prism(rect(23, 20, 0, 24, 2.6), 0, 12, 1.4, 3)); part('neck', '#8d94a3', prism(rect(8, 6, 0, 35), 0, 7, .5)); part('hips', '#8d94a3', prism(rect(16, 5, 0, 13.4, 1), 0, 8, .6))
    part('head@box', '#4fb7c4', prism(rect(25, 17, 0, 9.4, 3), 0, 12.6, 1.6, 3)); part('head@dome', '#4fb7c4', prism([(-12, 1), (12, 1)] + [(12 * math.cos(math.pi * i / 24), 7 + 11.6 * math.sin(math.pi * i / 24)) for i in range(25)], 0, 12.6, 1.6, 3)); part('head@tv', '#4fb7c4', prism(smooth([(-13.4, 2), (0, .6), (13.4, 2), (15, 9.6), (13.4, 17.4), (0, 18.8), (-13.4, 17.4), (-15, 9.6)], 6), 0, 12.6, 1.8, 3)); part('visor', '#22304f', prism(rect(20, 10, 0, 9.6, 3), 12, 13.4, .3))
    part('eyes@round', '#7ff0ff', both(prism(circle(2.3, 28, 5, 10.6), 13, 14.6, .4))); part('eyes@happy', '#7ff0ff', both(prism(arc(1.7, 3.1, 15, 165, 16, 5, 9.4), 13, 14.6, .2))); part('eyes@one', '#7ff0ff', prism(circle(3.9, 36, 0, 9.8), 13, 14.6, .5)); part('eyes@heart', '#ff6f9f', both(prism([(x + 5, y + 10) for x, y in heart(2.9, 30)], 13, 14.6, .2))); part('smile', '#7ff0ff', prism(arc(2.2, 3.1, 205, 335, 14, 0, 8.4), 13, 14.4, .15))
    part('earcaps', '#f0b93a', both(prism(rect(4, 7, 13.6, 9.6, 1), 0, 8.4, .8))); part('aerial@one', '#f0b93a', flatback(rod([(0, 16, 1.4, 1.4), (0, 24, 1.4, 1.2)], 12, 0), ball(0, 25.6, 1.8, 3, seg=24))); part('aerial@two', '#f0b93a', both(flatback(rod([(5, 15, 1.4, 1.4), (8.6, 23, 1.4, 1.2)], 12, 0), ball(9, 24.4, 1.8, 2.6, seg=24)))); part('aerial@prop', '#f0b93a', flatback(rod([(0, 16, 1.4, 1.4), (0, 23, 1.4, 1.4)], 12, 0)), both(prism(smooth([(0, 22.6), (6, 21.4), (12, 22.4), (12, 25), (6, 26), (0, 24.6)], 5), 0, 3, .7)))
    arm = lambda pts, h: both([flatback(rod([(x, y, 2.4, 2.8) for x, y in pts], 18, 6)), prism(circle(3.6, 32, *pts[0]), 0, 9, 1)]); claw = lambda x, y, d: tf(prism(arc(2, 4.8, -50, 230, 24), 0, 7, .9), lambda a, b, z: (x + a * math.cos(d) - b * math.sin(d), y + a * math.sin(d) + b * math.cos(d), z)); down, high, hip = [(13.4, 30), (18.4, 25), (18.4, 18)], [(13.4, 30), (20, 32), (20.6, 40)], [(13.4, 30), (22, 25), (15, 18.6)]
    part('arms@down', '#8d94a3', arm(down, 0)); part('hands@down', '#f0b93a', both(claw(18.4, 13.4, math.pi))); part('arms@up', '#8d94a3', arm(high, 0)); part('hands@up', '#f0b93a', both(claw(20.6, 44.6, 0))); part('arms@hips', '#8d94a3', arm(hip, 0)); part('hands@hips', '#f0b93a', both(prism(circle(3, 28, 14, 17.6), 0, 7, .9)))
    part('legs@feet', '#8d94a3', both(prism(rect(5, 11, 5.6, 8), 0, 7, .7))); part('feet@feet', '#f0b93a', both(prism(round_([(1.6, 0), (12, 0), (11, 5), (8.6, 6), (2.4, 6)], 1.4), 0, 11, 1.2))); trk = rect(27, 11, 0, 5.5, 5.4, 8); part('legs@tracks', '#2f3340', prism(trk, 0, 10, .8)); part('feet@tracks', '#f0b93a', [prism(circle(2.9 if x else 2.6, 28, x, 5.5), 9, 11.4, .5) for x in (-8, 0, 8)])
    part('panel', '#f4ead4', prism(rect(16, 12, 0, 24, 1.6), 11, 13, .3)); part('buttons@0', '#e8364f', prism(circle(1.9, 24, -4.6, 26.6), 12, 14.2, .4), prism(circle(1.9, 24, 4.6, 26.6), 12, 14.2, .4)); part('buttons@1', '#ffd84d', prism(circle(1.9, 24, 0, 26.6), 12, 14.2, .4), prism(rect(11, 2.2, 0, 21.4, .8), 12, 14, .3)); part('gauge', '#2f3340', prism(arc(3.6, 5, 0, 180, 24, 0, 22), 12, 14, .2), prism([(-.7, 21.4), (.7, 21.4), (3, 25)], 12, 14, .1))


@prop
def watch():
    # the case is round 0, 0; the page moves everything up
    part('strap@plain', '#3866d0', prism(round_([(-6.4, 8), (6.4, 8), (5.6, 33), (-5.6, 33)], 2.4), 0, 3.2, .8), prism(round_([(-6.4, -8), (6.4, -8), (5, -36), (0, -39.6), (-5, -36)][::-1], 2), 0, 3.2, .8)); part('stitch', '#fff6ea', [prism(rect(.8, 2, s * 4.4, y), 2.6, 3.9, .15) for s in (-1, 1) for y in (15, 19, 23, 27, -15, -19, -23, -27, -31)]); part('holes', '#2f3340', [prism(circle(1, 16, 0, y), 2.6, 3.7, .1) for y in (-20, -24.4, -28.8, -33)])
    part('strap@links', '#c3cbd6', [prism(rect(w, 5, 0, s * (13.4 + 5.1 * i), 1), 0, 4 - .1 * i, .9) for s in (-1, 1) for i in range(5) for w in (12.6 - .5 * i,)], prism(rect(4, 56, 0, 0), 0, 1.8, .2)); part('links', '#f0b93a', [prism(rect(4.4, 5.2, 0, s * (13.4 + 5.1 * i), .8), 0, 4.8 - .1 * i, .7) for s in (-1, 1) for i in range(5)]); part('buckle', '#c3cbd6', minus(prism(rect(16, 9, 0, 35, 2), 0, 4.2, .7), prism(rect(10.4, 4, 0, 35.4, .6), -2, 9, 0)), prism(rect(1.5, 7, 0, 35, .4), 0, 4.4, .3))
    part('case@round', '#f0b93a', DISC([(0, 0), (13.4, 0), (14.4, 1), (14.4, 5.6), (13.4, 7), (12.4, 7.2), (12, 6.4), (0, 6.4)], 96)); part('face@round', '#fff6ea', DISC([(0, 5), (12.1, 5), (12.1, 6.7), (0, 6.7)], 80)); part('case@square', '#2f3340', prism(rect(24, 28, 0, 0, 6, 8), 0, 7, 1.4, 3)); part('face@square', '#22304f', prism(rect(20, 24, 0, 0, 4.4, 8), 6, 7.6, .3)); part('crown', '#f0b93a', prism(rect(3, 5, 0, 0, .8), 0, 6, .7))
    part('ticks', '#2f3340', [tf(prism(rect(1.1 if i % 3 else 1.7, 2 if i % 3 else 3, 0, 9.4 if i % 3 else 9), 6, 7.6, .1), lambda x, y, z, a=TAU * i / 12: (x * math.cos(a) + y * math.sin(a), y * math.cos(a) - x * math.sin(a), z)) for i in range(12)]); hand = lambda l, w, d: tf(prism(round_([(-w, -1.6), (w, -1.6), (w * .5, l), (-w * .5, l)], .3), 6, 8.2, .2), lambda x, y, z, a=math.radians(d): (x * math.cos(a) + y * math.sin(a), y * math.cos(a) - x * math.sin(a), z)); part('hands', '#2f3340', hand(5.6, 1, -55), hand(8.4, .8, 55), prism(circle(1.5, 24), 6, 8.8, .3))
    ringp = lambda r, a: prism(arc(r - 1.1, r + 1.1, 90, 90 - a, 40)[::-1], 7, 8.6, .2); part('ring0', '#ff4f7f', ringp(8.2, 290)); part('ring1', '#a8f04f', ringp(5.4, 220)); part('ring2', '#4fe0f0', ringp(2.7, 260))
    def digit(n, x):
        on = {0: 'abcdef', 1: 'bc', 2: 'abged', 8: 'abcdefg', 5: 'afgcd', 3: 'abgcd'}[n]; P = dict(a=(0, 4, 1), g=(0, 0, 1), d=(0, -4, 1), b=(1.9, 2, 0), c=(1.9, -2, 0), f=(-1.9, 2, 0), e=(-1.9, -2, 0)); return [prism(rect(3.6, 1.1, x + P[s][0], P[s][1], .3) if P[s][2] else rect(1.1, 3.8, x + P[s][0], P[s][1], .3), 7, 8.6, .1) for s in on]
    part('digits', '#7ff0ff', digit(1, -8.4), digit(2, -3.4), digit(3, 3), digit(0, 7.6), [prism(circle(.55, 12, -.3, y), 7, 8.6, .1) for y in (-1.6, 1.6)])
