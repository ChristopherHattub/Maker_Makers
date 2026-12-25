"""Fourth of July: reliefs that face +z with a flat back, about 22 mm wide, to lie on a star or a firework."""
from kit import *


@sculpt(cells=66, smooth=2)
def eagle_wings():  # spread wings, three rows of feathers, 34 wide
    o = []
    for s in (1, -1):
        for row, (n, L, y0, z) in enumerate([(6, 13, 1.4, 0), (5, 8.4, 3, 0.9), (4, 5, 4.4, 1.7)]):
            for i in range(n):
                t = i / (n - 1); x = s * (4 + t * (10.6 - row * 1.2)); y = y0 + t * 3.4; a = 0.02 + t * 0.95
                p = puff(smooth([(-1.7, 0.6), (-1.9, -L * 0.6), (0, -L), (1.9, -L * 0.6), (1.7, 0.6), (0, 1.6)], 5), 1.5, 0.6, back=0.8)
                o.append(tf(p, lambda u, v, w, a=a, x=x, y=y, z=z, s=s: (x + u * math.cos(a) - s * v * math.sin(a), y + v * math.cos(a) + s * u * math.sin(a), w + z)))
        o.append(rod([(s * 2, 4, 2, 2.4), (s * 8, 6.4, 2.2, 2.4), (s * 14.6, 7.4, 1.6, 1.7), (s * 16.6, 5, 1, 1)], 14, 6))
    return o


@sculpt(cells=60, smooth=2)
def eagle_body():  # chest, tail and feet
    tail = [puff(smooth([(x - 1.6, -8), (x * 1.5 - 1.7, -14), (x * 1.6, -16.4), (x * 1.5 + 1.7, -14), (x + 1.6, -8)], 5), 1.5, 0.6, back=0.8) for x in (-3, 0, 3)]
    return [melt([ball(0, -3, 2, 6.4, 1, 1.25, 0.75)], 0.5, 1)] + tail


@sculpt(cells=60, smooth=2)
def eagle_head():  # round head with a ruffled collar
    ruff = [rod([(math.sin(a) * 3.4, 4 + math.cos(a) * 2, 3.4, 2.4), (math.sin(a) * 6, 3.4 + math.cos(a) * 5.4, 3.2, 1)], 10, 4) for a in [math.pi + (i - 3) * 0.42 for i in range(7)]]
    return [ball(0, 7.4, 3, 6, 1.04, 0.96, 0.85)] + ruff


@sculpt(cells=60, smooth=2)
def hook_beak():  # 5 wide, hooked down, back at z = 0
    return [melt([rod([(0, 1.2, 0, 2.5), (0, 1, 2.6, 2.1), (0, -0.8, 4.4, 1.5), (0, -2.8, 4.6, 0.7)], 16, 6)], 0.35, 2)]


@sculpt(cells=60, smooth=2)
def rocket_body():  # a chubby firework rocket, 10 wide, 20 tall, standing along y
    return [tf(lathe([(0.1, -9), (4.6, -9), (5.2, -4), (5.2, 4), (4.9, 5), (0.1, 5)], 48), lambda x, y, z: (x, y, z * 0.75 + 1.4))]


@sculpt(cells=60, smooth=2)
def rocket_trim():  # nose cone and fins
    cone = tf(lathe([(0.1, 4.4), (6, 4.4), (5.8, 5.6), (3.4, 9.6), (0.9, 13), (0.1, 13.4)], 48), lambda x, y, z: (x, y, z * 0.75 + 1.4))
    fins = [puff(smooth([(s * 4, -2), (s * 7.6, -6), (s * 8.4, -11), (s * 4, -8.6)][::s], 5), 1.8, 0.6, back=0.8) for s in (1, -1)]
    return [cone] + fins + [rod([(0, -2, 5, 1), (0, -8, 5.2, 1.3), (0, -11.6, 4, 0.9)], 10, 4)]


@sculpt(cells=60, smooth=2)
def popsicle():  # 12 wide, 18 tall, with two grooves; the stick is separate
    p = puff(smooth([(-6, -9), (-6.2, 3), (-5, 7.4), (0, 9.4), (5, 7.4), (6.2, 3), (6, -9), (0, -9.4)], 6), 3.6, 0.45, back=0.8)
    return [tf(p, lambda x, y, z: (x, y, z - (1.1 * (math.exp(-((x - 2) / 0.8) ** 2) + math.exp(-((x + 2) / 0.8) ** 2)) if z > 0 and -7 < y < 5.6 else 0)))]


@sculpt(cells=60, smooth=2)
def torch():  # a torch handle and bowl, 16 tall, the flame sits at y = 6
    return [tf(lathe([(0.1, -12), (1.5, -12), (1.7, -10), (2.5, 0), (4.6, 3), (5.4, 4), (5.4, 6), (0.1, 6)], 40), lambda x, y, z: (x, y, z * 0.8 + 1.4))]
