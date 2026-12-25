"""Valentine's Day: figures that face +z, their backs flat at z = 0 or below, so they lie down on a card or a candy."""
from kit import *


@sculpt(cells=64, smooth=2)
def teddy():  # sitting, 24 wide and 27 tall around y = 0, arms round a heart that is its own piece (teddy-heart)
    b = melt([ball(0, -6, 2, 7.6, 1.05, 1.05, 0.8), ball(0, 6, 3, 8, 1.1, 0.95, 0.8), ball(0, 3.6, 8, 3.4, 1.2, 0.9, 0.8)]
             + [ball(s * 6.4, 12.4, 2, 3.2, 1, 1, 0.7) for s in (1, -1)]
             + [rod([(s * 6.4, -3, 3, 3), (s * 8, -6.4, 6, 3), (s * 4.6, -7.4, 9, 2.8)], 16, 5) for s in (1, -1)]
             + [ball(s * 7.4, -11, 5, 3.8, 1, 1, 1.1) for s in (1, -1)], 0.55, 5)
    return [b]


@sculpt(cells=56, smooth=2)
def lovebird():  # a round little bird looking to +x, 22 wide and 20 tall, facing out of the page with its flank
    w = puff(smooth([(-9, 1), (-6, 4.6), (0, 4), (3, 0), (0, -4), (-5, -4)], 6), 2.6, 0.6, back=0.5)
    return [melt([ball(1, 0, 1.6, 8.6, 1, 0.98, 0.7), ball(4, 5, 2, 6, 1, 0.95, 0.75), rod([(-5, -3, 1.4, 3.6), (-11, -4, 1, 2.6), (-15, -3.4, 0.8, 1.8)], 16, 5)], 0.55, 5),
            tf(w, lambda x, y, z: (x - 1, y - 2, z + 6.4)), rod([(4, 10, 2.4, 1.4), (3, 12.6, 2.4, 1.2), (1, 13.6, 2.4, 0.6)], 10, 5)]


@sculpt(cells=60, smooth=2)
def lips():  # a kiss, 24 wide
    up = puff(smooth([(-12, 0.4), (-7, 4), (-2.6, 6), (0, 4.8), (2.6, 6), (7, 4), (12, 0.4), (6, 0.6), (0, -0.2), (-6, 0.6)], 6), 3.6, 0.6, back=0.8)
    low = puff(smooth([(-11.4, -0.2), (-6, -0.6), (0, -1.4), (6, -0.6), (11.4, -0.2), (7, -5), (0, -7), (-7, -5)], 6), 4, 0.6, back=0.8)
    return [up, low]


@sculpt(cells=64, smooth=2)
def bouquet_wrap():  # paper cone of a bouquet with folds and a tied waist, 20 wide, 22 tall, point down
    p = puff(smooth([(-10, 11), (-6, 8.6), (0, 10), (6, 8.6), (10, 11), (3, -3), (6, -11), (0, -9.4), (-6, -11), (-3, -3)], 5), 4, 0.55, back=0.8)
    return [tf(p, lambda x, y, z: (x, y, z + (0.7 * math.sin(math.atan2(x, y + 12) * 14) if z > 0 else 0)))]


@sculpt(cells=60, smooth=2)
def cat_sit():  # a sitting cat from behind, tail curled out to +x, 20 wide and 26 tall
    return [melt([ball(0, -6, 1.6, 8, 1, 1, 0.65), ball(0, 5.6, 1.6, 6.4, 1.08, 0.95, 0.7), rod([(5, -11, 1.4, 2.2), (11, -10, 1.6, 2), (12.4, -4, 1.8, 1.9), (9.6, -0.6, 2, 1.6)], 14, 6)]
                 + [prism([(s * 6.6, 8), (s * 5.6, 15), (s * 1.6, 11)][::s], 3, 0.6, 0) for s in (1, -1)], 0.5, 3)]
