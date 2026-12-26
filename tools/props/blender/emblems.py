"""Badges that many props can wear. Each lies in the (x, y) plane, about 10 mm across, facing z. The page bends them round a wall."""
from propkit import *


def badge(poly, h=1.2, p=.32): return puff(poly, h, p, back=1.6 / 1)


@prop
def badges():
    part('heart', '#e8364f', badge(shrunk(heart(5.2, 44), 1)))
    part('star', '#ffcf3f', badge(round_(star(5, 6, 2.9), .7)))
    part('bolt', '#ffcf3f', badge(round_([(-.6, 6), (-3.6, -.6), (-.6, -.6), (-1.8, -6), (3.6, 1.4), (.6, 1.4), (2.6, 6)], .5)))
    moon = [(5.4 * math.cos(math.radians(a)), 5.4 * math.sin(math.radians(a))) for a in range(50, 311, 10)] + [(1.9 + 4.4 * math.cos(math.radians(a)), 4.4 * math.sin(math.radians(a))) for a in range(290, 69, -10)]
    part('moon', '#ffe28a', badge(round_(moon, .3, 2)))
    part('flower', '#ff8fb0', badge(smooth([((3.9 + 1.5 * math.cos(5 * a)) * math.sin(a), (3.9 + 1.5 * math.cos(5 * a)) * math.cos(a)) for a in [TAU * i / 30 for i in range(30)]][::-1], 2)), move(ball(0, 0, 0, 1.9, 1, 1, .8, 16), 0, 0, .7))
    part('paw', '#5a3a2a', badge(smooth([(-3.4, -3.6), (0, -4.2), (3.4, -3.6), (2.8, -.6), (0, 1), (-2.8, -.6)], 5)), *[badge(place(circle(1.35, 14, ry=1.75), x, y, d), 1.1) for x, y, d in ((-4.1, .7, 24), (-1.6, 3.2, 8), (1.6, 3.2, -8), (4.1, .7, -24))])
    sk = badge(smooth([(-3, -2.2), (-2.4, -5), (2.4, -5), (3, -2.2), (5, .2), (4.4, 4), (0, 5.8), (-4.4, 4), (-5, .2)], 5), 1.4)
    minus(sk, prism(circle(1.35, 16, -2, .3), .1, 5, 0), prism(circle(1.35, 16, 2, .3), .1, 5, 0), prism([(-.7, -2.2), (.7, -2.2), (0, -1)], .2, 5, 0), *[box(x - .22, -6, .2, x + .22, -3.6, 5, 0) for x in (-1.1, 0, 1.1)])
    part('skull', '#f4ead4', sk)
    part('crown', '#f0b93a', badge(round_([(-4.8, -3.6), (4.8, -3.6), (5.6, 3), (2.4, .2), (0, 4.8), (-2.4, .2), (-5.6, 3)], .5)), *[ball(x, y, .4, .95, seg=12) for x, y in ((-5.4, 3.3), (0, 5), (5.4, 3.3))])
    part('note', '#2f3340', badge(smooth(circle(1.9, 18, -3.2, -3.6, 1.5), 1)), badge(smooth(circle(1.9, 18, 2.6, -2.8, 1.5), 1)), badge([(-2.2, -3.6), (-1.3, -3.6), (-1.3, 3), (3.6, 3.8), (3.6, -2.8), (4.5, -2.8), (4.5, 5.6), (-2.2, 4.4)], 1.1, .25))
    sm = badge(circle(5.4, 40), 1.3, .3); minus(sm, prism(circle(.75, 14, -1.9, 1.5, 1.1), .3, 5, 0), prism(circle(.75, 14, 1.9, 1.5, 1.1), .3, 5, 0), prism([(3 * math.cos(math.radians(a)), -.4 + 3 * math.sin(math.radians(a))) for a in range(200, 341, 14)] + [(2.1 * math.cos(math.radians(a)), -.4 + 2.1 * math.sin(math.radians(a))) for a in range(340, 199, -14)], .3, 5, 0))
    part('smiley', '#ffd84d', sm)
