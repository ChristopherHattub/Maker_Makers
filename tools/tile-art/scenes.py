# One scene per generator. T(id, name plate colour, backdrop (top, horizon, pattern, pattern colour), floor (colour, kind, second colour),
# how the model stands (k = captured look, see picks.json; yaw / pitch / roll in degrees; fit = width, height; pos), props).
# Props are the functions in kit.py. x right, y away, z up; the model stands at 0, 0, 0 and the camera sees about 3.85 x 3.85 there.
from kit import *
from props import *

SCENES = {}
def T(id_, cap, bg, floor=None, sub=None, props=None, **k):
    SCENES[id_] = dict(cap=cap, bg=bg, floor=floor, sub=dict(sub or {}), props=props, **k)

# ---------------- Halloween ----------------
T('ghost-builder', '#2a1454', ('#3b1d78', '#ff7a4d', 'halo', '#ffc46b'), ('#4a2a86', 'bumps', '#5b36a0'), dict(yaw=14, fit=(2.5, 2.75)),
  lambda: (moon(1.0, 5, 2.75, 1.0, full=True), tomb(-1.5, .7, 0, .8), tomb(1.6, 1.1, 0, .65, '#a59fd0'), pumpkin(1.35, -.35, 0, .36, face=True), pumpkin(-1.35, -.5, 0, .26), stars(8)))
T('pumpkin-plotter', '#4a1d12', ('#1f2a5c', '#c25a8a', 'halo', '#ff9a5b'), ('#6b3b2a', 'bumps', '#7d4a33'), dict(yaw=22, fit=(2.9, 2.5)),
  lambda: (fence(0, 2.2, 0, 1.0, 9, '#3a2440'), moon(-1.2, 5, 2.9, .6), pumpkin(1.55, .5, 0, .32), pumpkin(-1.6, .4, 0, .26, '#ffb04a'), candle(1.3, -.8, 0, .4), leaves(6)))
T('witch-hat', '#24143f', ('#143d3a', '#4fd18b', 'halo', '#b7ff7a'), ('#2b3b52', 'plain'), dict(yaw=20, fit=(2.9, 2.6)),
  lambda: (book(-1.35, .7, 0, 1.0, .25, .8, '#7b3fb5', 12), book(-1.3, .7, .25, .85, .2, .7, '#c23b6a', -8), candle(-1.35, .7, .45, .45, '#d9ffb0', .8, '#a8ff6a'), lathe_pot(1.55, .5), bubbles(9, '#b8ff9a'), stars(7, '#e8ffb8')))
T('skull-sculptor', '#5c1440', ('#ff5f8f', '#ffb057', 'rays', '#ff7a8a'), ('#7a2a7a', 'rings', '#93368f'), dict(k=1, yaw=24, fit=(2.4, 2.65)),
  lambda: (flower(-1.5, .5, 0, .85, '#ff9f2e', '#ffd34d', 1.0, 9), flower(1.55, .6, 0, .75, '#ff5a8a', '#ffe08a', 1.1, 8), flower(-1.15, -.75, 0, .42, '#ffd23f', '#ff8a32', .35, 9), candle(1.2, -.55, 0, .45, '#4ad0c0', .7), candle(1.55, -.35, 0, .4, '#fff', 1), bunting(3.35, 2, ('#4ad0c0', '#ffd93d', '#8a5bff', '#ff8a4a'), .2)))
T('spider', '#2b1648', ('#5a49c9', '#a58bff', 'plain'), ('#3a2d7a', 'plain'), dict(yaw=22, fit=(3.1, 2.3)),
  lambda: (web(0, 3.2, 1.9, 2.6), pumpkin(-1.55, .8, 0, .34, face=True), mushroom(1.6, .4, 0, .45, '#4ad0c0'), candle(-1.4, -.6, 0, .35), moonlet()))
T('bat-builder', '#1d1a45', ('#0f1640', '#4453b8', 'plain'), ('#2c2a66', 'plain'), dict(k=0, yaw=6, fit=(3.4, 2.35), pos=(0, 0, .35)),
  lambda: (moon(0, 5, 2.0, 2.05, '#ffe7a3', full=True, glow=.6), rock(0, .1, -.1, .75, '#6a66a8', .5), pine(-1.75, 2.6, 0, 1.0, '#232058'), pine(1.8, 2.8, 0, 1.2, '#232058'), stars(9)))
# ---------------- Christmas ----------------
T('snowflake', '#0e3f73', ('#2f8fe6', '#bfeaff', 'halo', '#e9faff'), ('#eaf7ff', 'bumps', '#cfeaff'), dict(k=1, yaw=0, pitch=80, roll=12, fit=(2.7, 2.75), pos=(0, 0, .15), rough=.25),
  lambda: (pine(-1.65, 2, 0, 1.0, '#4fb3c9', '#ffffff'), pine(1.7, 2.4, 0, 1.2, '#4fb3c9', '#ffffff'), snow(45)))
T('holiday-tree', '#7a1526', ('#b3212f', '#e8564a', 'vstripes', '#c02f39'), ('#8a4a2b', 'planks', '#99552f'), dict(k=1, yaw=10, fit=(2.4, 3.0)),
  lambda: (gift(-1.25, .3, 0, .62, '#2fae74', '#fff'), gift(1.35, .4, 0, .75, '#ffd23f', '#e4475b', -18), gift(1.0, -.65, 0, .42, '#4aa8ff', '#fff', 10), window(-1.35, 3, 2.35, 1.0, 1.3, '#fff', '#1c2f6b', .5), lights(3.4, 2.2, sag=.15)))
T('gift-box-2', '#0f4a3a', ('#17806a', '#6fd3a8', 'dots', '#2a9a80'), ('#e8f5ea', 'plain'), dict(yaw=28, fit=(2.7, 2.5)),
  lambda: (cane(-1.55, .5, 0, 1.0), cane(1.75, .7, 0, 1.15, flip=-1), ball(-1.3, -.6, .22, .22, '#ffd23f', rough=.15), ball(1.35, -.65, .27, .27, '#e4475b', rough=.15), star(0, 2.6, 3.2, .35), snow(25)))
T('holiday-tree-topper', '#14284f', ('#16265c', '#3f5fc4', 'halo', '#8fa8ff'), None, dict(yaw=12, fit=(2.3, 2.5), pos=(0, 0, .35)),
  lambda: (cyl(0, .1, -2.6, 2.3, 3.0, '#1f8a5b', .32, b=.05, rough=.8), [ball(a, b, c, .17, k, rough=.15) for a, b, c, k in ((-.9, -.8, -.25, '#ff5a5f'), (.95, -.8, -.3, '#ffd23f'), (0, -1.0, -.5, '#4aa8ff'))], stars(14), snow(20)))
T('gingerbread-house', '#5a2413', ('#ff9fb8', '#ffe0e6', 'dots', '#ffb8ca'), ('#ffffff', 'bumps', '#f2f6ff'), dict(yaw=30, fit=(2.9, 2.6)),
  lambda: (lolly(-1.6, 1.0, 0, .95, '#4ad0c0'), lolly(1.7, 1.2, 0, 1.1, '#ff5a7a'), cane(1.55, -.3, 0, .7), ball(-1.5, -.5, .2, .2, '#4cd97b'), ball(-1.15, -.75, .16, .16, '#ffb02e'), snow(20)))
T('nutcracker', '#4a1033', ('#6b1d5c', '#d9477a', 'plain'), ('#c98a4a', 'planks', '#b97a3e'), dict(k=0, yaw=12, fit=(2.2, 2.95)),
  lambda: (curtain('#a11f3f'), tin_drum(-1.35, .5), tin_drum(1.4, .8, .8, '#2f7fd6'), ball(1.25, -.5, .2, .2, '#ffd23f', rough=.15), star(0, 3.2, 3.2, .3)))
T('ornament-stacker', '#154a6b', ('#5cc4f2', '#e0f6ff', 'plain'), ('#ffffff', 'bumps', '#e2f1ff'), dict(yaw=10, fit=(2.5, 2.85)),
  lambda: (house(1.6, 3.2, 0, 1.2, '#ffd9b0', '#e4475b'), pine(-1.55, 1.6, 0, 1.25, '#2f9e6b', '#ffffff'), cloud(-1.1, 5, 3.4, .45), ball(1.45, -.3, .24, .24, '#fff', rough=.9), ball(1.1, -.6, .17, .17, '#fff', rough=.9), snow(30)))
# ---------------- Hanukkah ----------------
T('dreidel-creator', '#152a78', ('#2a55d9', '#8fc2ff', 'spiral', '#3f6ae8'), ('#e9f1ff', 'plain'), dict(yaw=30, roll=9, fit=(2.4, 2.75)),
  lambda: (coins(-1.5, .3, 0, 5, .3), coins(1.55, .6, 0, 3, .3), coin(1.2, -.6, .06, .26, rx=0), coin(-1.1, -.75, .06, .24, rx=0), star(-1.4, 2.4, 2.9, .3, '#ffe08a', 0, 6, .58), star(1.45, 2.4, 2.6, .22, '#ffffff', 0, 6, .58)))
T('menorah-creator', '#101a4a', ('#0f1b52', '#3450b8', 'halo', '#ffb85c'), ('#24388f', 'plain'), dict(yaw=12, fit=(2.9, 2.75), rough=.3),
  lambda: (window(0, 4, 2.2, 3.4, 2.9, '#5a7bff', '#1b2f86', .5), stars(12, '#ffe9a8', 3.6), donut(-1.45, -.45, 0, .3), donut(1.5, -.4, 0, .3, '#ff8fb0')))
T('gelt-chain', '#5a3a08', ('#1f3fae', '#4f7bff', 'diamonds', '#2a4cc0'), ('#ffd873', 'plain'), dict(yaw=0, pitch=66, roll=-16, fit=(3.5, 2.4), pos=(0, 0, .5), metal=.35, rough=.3),
  lambda: (pouch(1.4, .8), coins(-1.5, .6, 0, 7, .32), coins(-1.0, -.4, 0, 3, .28), coin(.9, -.7, .06, .26, rx=0), coin(.2, -.9, .06, .22, rx=0)))
T('menorah-gear-toy', '#1a2f6b', ('#ffcf6b', '#fff0c4', 'rays', '#ffdc8f'), ('#ff9f5b', 'plain'), dict(yaw=0, pitch=76, fit=(2.7, 2.6), pos=(0, 0, .12)),
  lambda: (gear(-1.65, 1.6, 2.5, .55, '#4a7dff', 10, 10), gear(1.7, 1.8, 1.5, .7, '#ff6b5e', 12), gear(-1.6, .8, .5, .45, '#4ad0c0', 9)))
T('hanukkah-fidgets', '#7a2350', ('#7a5bff', '#c8b0ff', 'spiral', '#8f74ff'), ('#fff0f8', 'plain'), dict(k=1, yaw=0, pitch=72, roll=10, fit=(2.7, 2.6), pos=(0, 0, .2)),
  lambda: (star(-1.55, 1.5, 2.8, .32, '#ffd84a', 0, 6, .58), star(1.6, 1.5, 2.9, .26, '#8be9ff', 0, 6, .58), donut(-1.55, -.2, 0, .36, '#ffb02e'), donut(1.6, .2, 0, .36, '#8a5bff'), sprinkles(22)))
T('infinity-cube', '#12306e', ('#6fd6ff', '#d8f5ff', 'grid', '#ffffff'), ('#4a7dff', 'plain'), dict(yaw=34, fit=(2.4, 2.4), pos=(0, 0, .3)),
  lambda: (infinity(0, 1.8, 2.9, .8, '#ffd23f'), box(-1.55, .3, 0, .5, .5, .5, '#ffffff', .06, 20), box(1.6, .3, 0, .6, .6, .6, '#2347c5', .06, -20), box(1.55, .35, .6, .4, .4, .4, '#ffd23f', .05, 10)))
# ---------------- Easter & spring ----------------
T('egg-decorator', '#6b2f7a', ('#ffd1ec', '#fff4d6', 'waves', '#ffe0f2'), ('#a7e08f', 'bumps', '#8fd47a'), dict(yaw=10, fit=(2.3, 2.75)),
  lambda: (paint_pot(-1.5, .2, '#ff7fb0'), paint_pot(1.5, .5, '#4aa8ff'), paint_pot(1.2, -.55, '#ffd23f', .8), brush(-1.3, .1, .5, 1.1, '#ff7fb0', 18), butterfly(1.35, 1.2, 2.8, .3, '#8a7bff')))
T('bunny-builder', '#2f5c2a', ('#8fe0ff', '#eafcd0', 'plain'), ('#8ed86f', 'bumps', '#74c75c'), dict(yaw=16, fit=(2.3, 2.9)),
  lambda: (egg(-1.4, .1, 0, .42, '#ff9ecb'), egg(1.4, .3, 0, .48, '#ffd84a', '#ff8a5b'), egg(1.15, -.7, 0, .28, '#9b8bff'), flower(-1.7, 1.4, 0, .6, '#ffffff'), flower(1.75, 1.6, 0, .7, '#ffb0d9'), cloud(1.2, 5, 3.5, .5), rainbow(-.2, 5.5, .2, 1.8)))
T('chick-hatcher', '#7a4a0c', ('#4ac7c0', '#c9f5e4', 'rays', '#66d4cb'), ('#e0b063', 'plain'), dict(yaw=12, fit=(2.5, 2.7), pos=(0, 0, .12)),
  lambda: (nest(), egg(-1.5, .9, 0, .45, '#fff', '#ffb0c8'), egg(1.55, .8, 0, .5, '#bfe8ff'), tulip(-1.75, 1.8, 0, .9), tulip(1.85, 1.9, 0, 1.0, '#ff9f43')))
T('flower-pot', '#7a2a1c', ('#ffe27a', '#fff6cf', 'disc', '#ffb52e'), ('#ff9d7a', 'plain'), dict(k=0, yaw=16, fit=(2.4, 2.85)),
  lambda: (watering_can(1.5, .5), butterfly(-1.4, .8, 2.6, .32, '#ff5a8a'), pot(-1.45, .4, .5), tulip(-1.45, .4, .35, .75, '#ff5a7a')))
T('butterfly-wings', '#4a1f78', ('#58c9a3', '#d3f7c8', 'plain'), ('#6cc96a', 'bumps', '#58b85c'), dict(k=1, yaw=0, pitch=76, roll=-10, fit=(3.1, 2.7), pos=(0, 0, .35)),
  lambda: (flower(-1.5, .9, 0, .8, '#ff7fb0'), flower(1.55, .8, 0, .7, '#ffd84a', '#ff8a32'), flower(-.9, -.7, 0, .35, '#ffffff', stem=.6), flower(1.1, -.7, 0, .38, '#b39bff', stem=.5), grass(.2, -.8, 0, .35), cloud(-1.2, 5, 3.6, .4)))
T('egg-basket', '#5a3416', ('#c5a3ff', '#ffe6f7', 'dots', '#d4b8ff'), ('#9adf7f', 'checker', '#c6f0a8'), dict(yaw=16, fit=(2.6, 2.85)),
  lambda: (egg(-1.45, -.2, 0, .36, '#4aa8ff'), egg(1.4, -.4, 0, .33, '#ff7f9f'), tulip(1.7, 1.2, 0, 1.0, '#ffd23f'), tulip(-1.75, 1.3, 0, 1.1, '#ff5a8a'), butterfly(1.3, 1, 2.9, .24, '#ffb02e')))
T('bunny-sitter', '#2a4a63', ('#ffc9a3', '#fff0dc', 'halo', '#ffffff'), ('#8fcf8a', 'bumps', '#77c077'), dict(k=1, yaw=22, fit=(2.5, 2.65)),
  lambda: (carrot_patch(1.55, .9), carrot(-1.6, .4, .9, .8, 180), fence(0, 2.6, 0, 1.0, 9, '#ffffff'), grass(1.3, -.6, 0, .35), grass(-1.3, -.5, 0, .3)))
# ---------------- Valentine's ----------------
T('conversation-hearts', '#8a1f4d', ('#ff86b3', '#ffd0df', 'rays', '#ff9cc2'), ('#ffe6ee', 'plain'), dict(k=2, yaw=0, pitch=74, roll=-8, fit=(2.6, 2.6), pos=(0, 0, .15)),
  lambda: (heart(-1.5, .7, .55, .48, '#ffe27a', -12), heart(1.6, .7, .5, .45, '#8ff0cf', 12), heart(1.35, 1.8, 2.7, .3, '#b7a6ff', 10), heart(-1.35, 1.8, 2.9, .24, '#8fd8ff', -15), sprinkles(20, ('#fff', '#ff5b8f', '#ffe27a'))))
T('valentines-card', '#7a1030', ('#d92a55', '#ff8a9a', 'plain'), ('#ffdfe4', 'plain'), dict(k=0, yaw=0, pitch=80, fit=(3.0, 2.75), pos=(0, 0, .02), hide=('stand',)),
  lambda: (hearts(12, ('#ffb8c8', '#fff', '#ff5b8f')), rose(-1.6, .3, 0, 1.0), rose(1.65, .7, 0, 1.1), candle(1.45, -.6, 0, .35, '#fff')))
# ---------------- Thanksgiving ----------------
T('turkey-builder', '#5a2410', ('#ffb347', '#ffe3a3', 'halo', '#fff3cf'), ('#c98a3e', 'bumps', '#b87a34'), dict(yaw=16, fit=(3.0, 2.7)),
  lambda: (hay(-1.6, 1.3), pumpkin(1.6, .6, 0, .36), pumpkin(1.25, -.55, 0, .22, '#ffb04a'), hill(1.5, 5, 0, 1.6, '#e08a3a', .7), leaves(9)))
T('cornucopia', '#4a2360', ('#7a3b9e', '#ff9d7a', 'halo', '#ffd08a'), ('#a8622f', 'planks', '#985527'), dict(yaw=8, fit=(3.2, 2.3)),
  lambda: (wheat(-1.7, 1.2), wheat(1.75, 1.3), pumpkin(-1.0, -.6, 0, .26), acorn(.2, -.9, 0, .28), leaves(7)))
T('leaf-press', '#5c1f10', ('#3f8f8a', '#c8e6c0', 'plain'), ('#8a5a34', 'planks', '#96643b'), dict(k=1, yaw=0, pitch=76, roll=14, fit=(2.7, 2.75), pos=(0, 0, .1)),
  lambda: (tome(-1.7, 1.2, 0, .3, 1.5, '#c8402e'), tome(-1.38, 1.2, 0, .26, 1.3, '#2f6f6a', 6), acorn(1.45, -.3, 0, .4), leaf(1.6, 1.4, 2.6, .4, '#ffb02e', 40), leaf(-1.4, 1.5, 2.8, .32, '#e8622c', -60)))
T('pumpkin-pie-slice', '#6b1f2a', ('#ffd9a0', '#fff2dc', 'checks', '#ffcf8f'), ('#d9445a', 'checker', '#ffffff'), dict(k=0, yaw=28, pitch=8, fit=(2.7, 2.1), pos=(0, 0, .12), move={n: (-60.6, 20.5, -1.5) for n in ('top', 'rim', 'cream', 'eyes', 'shine', 'mouth', 'blush', 'spice')}),
  lambda: (dish(0, .3, 0, 1.75, '#ffffff', '#e4475b'), cup(-1.65, 1.6, 0, .75, '#4ad0c0'), pumpkin(1.65, 1.5, 0, .42)))
T('acorn-pinecone-set', '#3f2a14', ('#8fc27a', '#eaf0b0', 'halo', '#ffffd0'), ('#7a9a4a', 'bumps', '#6a8a40'), dict(k=0, yaw=0, fit=(3.4, 2.2), pos=(0, 0, .05)),
  lambda: (stump(0, 1.6, 0, 1.4, .9), mushroom(-1.6, .9, 0, .5), mushroom(1.65, 1.0, 0, .6, '#ff8a4a'), leaves(8, ('#ffb02e', '#e8622c', '#8fae3a')), grass(-.9, -.7, 0, .3)))
T('scarecrow-stacker', '#3f2f0e', ('#6fc7f2', '#ffe6a0', 'plain'), ('#e0b04a', 'bumps', '#d0a040'), dict(yaw=12, fit=(2.5, 2.85)),
  lambda: (corn(-1.65, .9), corn(1.7, 1.1), corn(-1.2, 2.2, .9), corn(1.2, 2.4, .9), sun(1.35, 5.5, 3.6, .75), crow(-1.35, -.4)))
T('gratitude-place-cards', '#5a1f1a', ('#a8324a', '#ff9a6b', 'diamonds', '#b83c52'), ('#fff3df', 'plain'), dict(k=1, yaw=0, pitch=74, fit=(3.1, 2.3), pos=(0, 0, .1), hide=('stand',)),
  lambda: (dish(-1.65, 1.9, 0, .9, '#fff', '#ffb02e'), glass(1.6, 1.0), candle(.9, 1.6, 0, .55, '#ffcf6b', 1.6), candle(-.4, 1.8, 0, .5, '#ff8a4a', 1.9), leaf(1.35, -.6, .06, .4, '#e8622c', 0, 90, 30), acorn(-1.5, -.5, 0, .3)))
# ---------------- New Year ----------------
T('countdown-clock', '#1a1a4f', ('#141a55', '#6a3fc0', 'rays', '#1f2768'), ('#2b2f7a',), dict(k=0, yaw=0, pitch=80, fit=(2.9, 2.85), pos=(0, 0, .02)),
  lambda: (firework(-1.35, 3, 3.1, .7, '#ffd23f'), firework(1.5, 3, 2.7, .6, '#ff6fa8'), confetti(26, lo=.1), glass(1.65, .5, 0, .7, '#ffe08a')))
T('confetti-cannon', '#4a1f6b', ('#ff6f91', '#ffd3a8', 'rays', '#ff86a2'), ('#fff',), dict(k=2, yaw=10, roll=12, fit=(2.6, 2.95)),
  lambda: (confetti(60), podium(1.0, .14, '#ffd23f'), balloon(-1.6, 1.6, 2.4, .5, '#8a5bff'), balloon(1.7, 1.8, 2.0, .45, '#4ad0c0')))
T('party-hat', '#6b2a8a', ('#ffd84a', '#fff1ae', 'dots', '#ffc42e'), ('#ff8fc2',), dict(k=2, yaw=10, roll=-8, fit=(2.2, 2.9)),
  lambda: (balloon(-1.45, 1.2, 2.3, .55, '#ff5a8a'), balloon(1.5, 1.4, 2.6, .55, '#4aa8ff'), gift(1.4, .1, 0, .5, '#4ad0c0', '#fff'), confetti(26)))
T('party-whistle', '#8a1f4a', ('#3fb8ff', '#c4ecff', 'spiral', '#5cc4ff'), ('#ffe27a',), dict(k=1, yaw=18, roll=16, fit=(2.4, 2.9)),
  lambda: (note(-1.45, .8, 2.4, .6, '#ff5a8a', -10), note(1.5, .9, 2.7, .5, '#fff', 12, True), note(1.6, .6, 1.2, .42, '#8a5bff', 18), blower(-1.5, .3, .5), confetti(16)))
# ---------------- Birthdays ----------------
T('cake-stacker', '#7a2560', ('#8fd8ff', '#ffe0f2', 'plain'), ('#ffb8d9',), dict(yaw=8, fit=(2.8, 2.6), pos=(0, 0, .25)),
  lambda: (podium(1.2, .25, '#ffffff', '#ffd23f'), bunting(3.4, 1.8), balloon(-1.6, 1.8, 1.9, .42, '#ffd23f'), balloon(1.65, 1.8, 1.7, .42, '#a88bff'), confetti(18)))
T('candle-number', '#7a2a6b', ('#a88bff', '#ffd3f0', 'halo', '#fff0b0'), None, dict(k=1, yaw=0, pitch=80, fit=(2.4, 2.9), pos=(0, 0, .1)),
  lambda: (cyl(0, 0, -1.2, 2.1, 1.75, '#fff3e0', b=.25), cyl(0, 0, -1.3, 2.16, 1.2, '#ff8fb8', b=.1), [ball(1.75 * math.cos(a), 1.75 * math.sin(a), .66, .2, '#fff') for a in np.arange(0, 6.2, .52)], stars(10)))
T('pinata', '#7a1f3a', ('#28c2b0', '#ffe58a', 'rays', '#40cdb9'), ('#ff8a4a', 'stripes', '#ffb04a'), dict(k=0, yaw=30, fit=(2.4, 2.85)),
  lambda: (cactus(-1.65, 1.0, 0, 1.0), cactus(1.75, 1.5, 0, 1.2, '#2f9e6b', '#ffd23f'), candy(-1.2, -.6), candy(1.25, -.5, 0, .2, '#4aa8ff'), candy(1.6, .1, 0, .2, '#ffd23f'), bunting(3.4, 2)))
T('banner-letters', '#1f3f7a', ('#ff9a5b', '#ffe0a8', 'plain'), ('#7ed0f0', 'plain'), dict(k=0, yaw=0, pitch=82, fit=(3.6, 2.3), pos=(0, .3, 1.0)),
  lambda: (cloud(-1.3, 4.6, 3.5, .4), gift(-1.1, 0, 0, .55, '#a06bff', '#fff'), gift(1.0, .2, 0, .7, '#ff5a7a', '#ffe08a', -15), balloon(1.75, 1.6, 1.6, .4, '#4cd97b'), balloon(-1.75, 1.7, 1.7, .4, '#ff5a7a'), confetti(14)))
T('party-popper', '#1f4f7a', ('#ff7fb8', '#ffd9ea', 'spiral', '#ff93c4'), ('#7ae0d0',), dict(k=2, yaw=20, pitch=25, fit=(2.6, 2.6)),
  lambda: (confetti(40), bolt(-1.5, 1.2, 2.5, .4, '#fff', -15), bolt(1.55, 1.2, 2.7, .35, '#ffe27a', 20)))
T('cupcake-maker', '#4a2a7a', ('#9ff0dc', '#eafff6', 'dots', '#7ee3cb'), ('#d8c4ff', 'checker', '#efe6ff'), dict(k=1, yaw=12, fit=(2.4, 2.75), pos=(0, 0, .2)),
  lambda: (dish(0, 0, .02, 1.35, '#ffffff', '#ff8fc2'), rainbow(0, 4, .4, 1.3, t=.15), cloud(-1.75, 3.6, .7, .4), cloud(1.8, 3.6, .7, .4), star(1.5, .6, 2.6, .24), heart(-1.5, .6, 2.6, .2)))
T('birthday-crown', '#7a2050', ('#7b3fc4', '#ffb0e0', 'halo', '#ffe6a8'), ('#5a2a8f',), dict(k=1, yaw=8, fit=(2.7, 2.0), pos=(0, 0, .8), metal=.15, rough=.3),
  lambda: (pillow(0, 0, 0, 1.35, '#e4356a'), rose(-1.75, 1.0, 0, 1.1, '#ff8fb8'), rose(1.75, 1.1, 0, 1.2, '#ff8fb8'), crystal(1.5, -.4, 0, .4, '#ffb0f0'), stars(12, '#fff')))
# ---------------- St. Patrick's ----------------
T('pot-of-gold', '#123f2a', ('#7fd6ff', '#e6ffd6', 'plain'), ('#5cc46a', 'bumps', '#4db35c'), dict(yaw=8, fit=(3.2, 2.7)),
  lambda: (clover(-1.6, .5, .5, .4), clover(1.6, -.3, .3, .3, '#2f9e52'), coins(-1.3, -.4, 0, 4, .24), hill(-1.4, 5, 0, 1.6, '#4db35c', .8), cloud(-1.2, 5.4, 3.5, .45)))
T('leprechaun-hat', '#14401f', ('#ffc94a', '#fff0b0', 'rays', '#ffd66b'), ('#46b565',), dict(k=1, yaw=12, fit=(2.4, 2.9)),
  lambda: (barrel(-1.55, .8, 0, .85), coins(1.5, .3, 0, 6, .3), coins(1.15, -.45, 0, 2, .25), clover(1.55, 1.2, 2.4, .35), clover(-1.4, 1.2, 2.9, .3)))
T('lucky-horseshoe', '#5a3a0a', ('#1f8f63', '#a4e8b0', 'diamonds', '#2a9c6e'), ('#c98a4e', 'planks', '#b97b42'), dict(yaw=0, pitch=78, roll=-10, fit=(2.7, 2.65), pos=(0, 0, .15)),
  lambda: (hay(1.65, 1.6, 0, .7), ladybird(-1.4, -.5), clover(-1.55, .8, 2.7, .32), clover(1.4, -.4, .25, .25), coin(-1.6, .5, .4, .35, rx=80)))
T('clover-chain', '#0f3f2a', ('#d9f76b', '#fbffd6', 'plain'), ('#58c06b', 'bumps', '#4bb060'), dict(k=1, yaw=0, pitch=74, roll=-14, fit=(3.5, 2.4), pos=(0, 0, .6)),
  lambda: (rainbow(0, 5, .2, 2.0), ladybird(1.3, -.5), clover(-1.5, .5, .5, .42), clover(1.65, .9, .5, .5, '#2f9e52'), grass(-.8, -.6, 0, .35), cloud(1.7, 4.5, .6, .5)))
# ---------------- July 4 ----------------
T('firework-burst', '#14205c', ('#0d1445', '#3a3f9e', 'halo', '#ff6f7f'), None, dict(yaw=0, pitch=84, roll=8, fit=(2.9, 2.9), pos=(0, 0, .05)),
  lambda: (skyline('#1c2566'), firework(-1.5, 2.5, 3.2, .45, '#ffd23f'), firework(1.65, 2.5, 3.0, .4, '#7fd4ff'), stars(12, '#fff')))
T('star-spangled-star', '#7a1424', ('#5fb4ff', '#d9f0ff', 'rays', '#77c0ff'), ('#f5f7ff', 'stripes', '#ff5a5f'), dict(yaw=0, pitch=80, roll=-6, fit=(2.9, 2.75), pos=(0, 0, .02)),
  lambda: (rocket(-1.6, .9, .7, .8, '#fff', '#e4475b', -12), rocket(1.65, 1.0, .5, .9, '#2f55d6', '#fff', 14), star(-1.3, 2, 3.2, .2, '#fff'), star(1.4, 2, 3.0, .26, '#fff')))
# ---------------- Fidgets ----------------
T('key-clicker', '#3a2a7a', ('#5ce0d8', '#d6fff4', 'grid', '#8aeee6'), ('#b39bff',), dict(yaw=-10, pitch=48, roll=-6, fit=(3.3, 2.3), pos=(0, 0, .5)),
  lambda: (key(-1.5, .9, 0, .55, '#ff8fb0', 15), key(1.55, 1.1, 0, .6, '#ffd84a', -20), key(1.3, -.5, 0, .34, '#fff', 25), screen(0, 3.4, 0, 1.6, '#4a3a9e', '#ffd9f0')))
T('image-clicker', '#6b1a3a', ('#6a3fd9', '#ff9ad0', 'halo', '#ffd0ea'), ('#ff7fa8', 'rings', '#ff93b6'), dict(yaw=24, pitch=22, fit=(2.7, 2.6), pos=(0, 0, .2)),
  lambda: (click_lines(0, 1.4, 2.75), heart(-1.6, .9, 2.2, .26, '#fff', -15), heart(1.6, .9, 2.4, .3, '#ffd84a', 12), hearts(5)))
T('gear-train', '#0f3a52', ('#14b8c4', '#7be8da', 'dots', '#3ccfd2'), ('#0fa3b5',), dict(k=1, yaw=0, pitch=70, fit=(3.4, 2.3), pos=(0, 0, .35)),
  lambda: (gear(-1.3, 2.4, 2.7, .8, '#ff8fa3', 12), gear(1.45, 2.6, 2.2, 1.05, '#ffd23f', 14, 8), gear(.2, 3, 3.3, .5, '#8a7bff', 9)))
T('fidget-slider', '#1f3f6b', ('#ffb86b', '#ffe9b8', 'plain'), ('#58c98a', 'plain'), dict(k=0, yaw=24, fit=(3.2, 2.2), pos=(0, 0, .1)),
  lambda: (road(), block(-1.6, 3.6, 0, .8, 1.9, '#ff7f6b'), block(1.65, 3.8, 0, .8, 2.5, '#6b7bff'), block(.75, 4.2, 0, .7, 1.6, '#4ad0c0'), tree(-.6, 2.6, 0, .9), cloud(-.6, 5, 3.5, .45), cone_t(1.5, -.4, 0, .45)))
T('spinner-ring', '#0c3a4a', ('#ff8a5b', '#ffd9b0', 'rings', '#ff9c72'), ('#ffc08f',), dict(k=2, yaw=18, fit=(2.9, 2.3), pos=(0, 0, .35), metal=.15, rough=.3),
  lambda: (podium(1.35, .3, '#fff1df'), arrow_ring(0, 0, 1.0, 1.85, '#ffffff'), rock(1.6, 1.1, 0, .4, '#7a5bd9'), crystal(-1.6, .9, 0, .55, '#4ad0c0')))
T('spiral-tower', '#4a1f6b', ('#2f55d6', '#ff9ed0', 'spiral', '#4468e0'), ('#ffe9a8',), dict(k=1, yaw=14, fit=(2.7, 2.8)),
  lambda: (star(-1.5, 1.5, 2.6, .35), star(1.55, 1.4, 2.9, .28, '#ff8fd0', 15), star(1.6, .7, 1.4, .2, '#8be9ff', -10), cloud(-1.6, .9, .35, .42), cloud(1.65, 1.0, .3, .38)))
T('rattle-ball', '#1c1f5c', ('#101a4f', '#5a3fc0', 'plain'), ('#8f93b8', 'plain'), dict(k=1, yaw=14, fit=(2.4, 2.9)),
  lambda: (crater(-1.4, .4, .42), crater(1.45, 1.0, .5), crater(1.0, -.6, .24), planet(1.4, 4, 3.0, .5), planet(-1.5, 4.5, 2.6, .3, '#4ad0c0', None), stars(14, '#fff')))
T('chain', '#1f5a7a', ('#ff9ecb', '#fff0b8', 'waves', '#ffb0d4'), ('#7fdcff',), dict(k=1, yaw=0, pitch=70, roll=-22, fit=(3.4, 2.6), pos=(0, 0, .5)),
  lambda: (paw(-1.45, 1.2, 1.0, .4, '#fff', -15), paw(1.5, 1.3, 2.7, .35, '#ff7f9f', 20), bone(-1.2, 1.2, 2.9, .4, '#fff', -20), ball(1.45, -.2, .3, .3, '#ff5a5f'), cloud(1.7, 2.5, .6, .4)))
T('flipper', '#5a3a10', ('#4ab8e8', '#ffe6b0', 'checks', '#5fc2ee'), ('#ffcf6b',), dict(k=1, yaw=20, pitch=26, fit=(3.2, 2.3), pos=(0, 0, .5)),
  lambda: (sun(-1.45, 1.8, 2.85, .5), leaf(1.5, 1.4, 2.7, .42, '#e8622c', 30), flower(-1.6, .7, 0, .6, '#ff7fb0'), star(1.6, .6, .5, .36, '#bfeaff', 0, 6, .4)))
T('fidget-spinner', '#7a1f5a', ('#ffe04a', '#fff6b8', 'spiral', '#ffd01f'), ('#5a8bff',), dict(k=2, yaw=0, pitch=74, roll=16, fit=(2.75, 2.75), pos=(0, 0, .15)),
  lambda: (arrow_ring(0, .5, 1.5, 1.75, '#ff5a8a', 90), flower(-1.65, .5, 0, .45, '#fff'), flower(1.7, .5, 0, .5, '#ff9ecb')))
T('item-clicker', '#5a3a1a', ('#ff7f8f', '#ffd6c8', 'dots', '#ff93a0'), ('#ffe9d0',), dict(k=1, yaw=-8, pitch=58, fit=(3.0, 2.4), pos=(0, 0, .35)),
  lambda: (click_lines(0, 1.3, 2.7, '#fff'), fish(-1.55, 1.2, 2.4, .32, '#4aa8ff'), yarn(1.5, .5), fish(1.6, 1.4, 2.7, .28, '#ffd84a', -1), key(-1.5, .3, 0, .42, '#8a7bff', 20)))
# ---------------- Personalised ----------------
T('name-keychain', '#1f2f7a', ('#ff6f6b', '#ffc9a3', 'stripes', '#ff827c'), ('#ffe0c2',), dict(yaw=0, pitch=74, roll=-12, fit=(3.2, 2.2), pos=(.2, 0, .55), colors={'base': '#3b6bff', 'rim': '#1f3fc0', 'text': '#ffffff', '*': '#ffd23f'}),
  lambda: (keyring(-1.38, -.05, 1.12), house_key(-1.6, .1, .75, .7), bag_charm(1.55, .7, 0)))
T('text-generator', '#3a1f7a', ('#ffcf3f', '#fff0b8', 'halftone', '#ffbd1f'), ('#7a5bff',), dict(yaw=0, pitch=76, roll=-6, fit=(3.4, 2.2), pos=(0, 0, .75), colors={'base': '#ff4f7f', 'rim': '#ffffff', 'text': '#ffffff'}),
  lambda: (letter('A', -1.45, .5, 0, 1.1, '#4ad0c0', -10), letter('B', 1.5, .7, 0, 1.2, '#ff8a3d', 12), letter('&', .05, -.55, 0, .6, '#fff', 0), letter('g', 1.35, 2, 2.4, .9, '#ff7fb0', 15)))
T('stamp-maker', '#7a1f1a', ('#e9d3a8', '#fff6e0', 'plain'), ('#a86a3a', 'planks', '#985d30'), dict(k=0, yaw=14, pitch=62, fit=(2.7, 1.9), pos=(0, .4, .75), colors={'body': '#e4475b', 'border': '#fff3df', 'icon': '#ffcf4a', 'lettering': '#fff3df'}),
  lambda: (stamped_paper(), ink_pad(-1.45, .9), brush(1.7, 1.4, .4, 1.2, '#2a2438', 14), envelope(1.5, .3, 0)))
T('trophy-maker', '#4a2a08', ('#1f2f86', '#ff8fc0', 'rays', '#2a3c98'), ('#e4475b',), dict(yaw=16, fit=(2.4, 2.75), pos=(0, 0, .2), metal=.25, rough=.3),
  lambda: (podium(1.2, .2, '#fff', '#ffd23f'), spotlight(-1.6, 1.6), spotlight(1.6, 1.6, 1), confetti(34, ('#ffd23f', '#fff', '#ff8fc0'))))
T('sunglasses-maker', '#0f3a6b', ('#ff8ac0', '#ffd98a', 'disc', '#ffef9a'), ('#ffe0a3', 'bumps', '#ffd58a'), dict(k=2, yaw=16, fit=(3.4, 2.0), pos=(0, 0, .55)),
  lambda: (sea(), palm(-1.7, 1.4, 0, 1.4), palm(1.8, 1.8, 0, 1.5, -.4), box(0, .1, 0, 2.2, .8, .55, '#4ad0c0', .1), shell(1.45, -.4), starfish(-1.35, -.6)))
# ---------------- Pottery, Garden ----------------
T('pottery-wheel', '#4a2a5a', ('#ffcfa8', '#fff1de', 'plain'), ('#d98a5b', 'planks', '#cc7d4f'), dict(k=1, yaw=20, fit=(2.4, 2.4), pos=(0, 0, .3)),
  lambda: (cyl(0, 0, 0, 1.45, .28, '#8a6bb8', b=.08), shelf(1.35, 2.4, 2.1, 1.7), pot(1.05, 2.4, 2.2, .45, '#4ad0c0'), pot(1.75, 2.4, 2.2, .5, '#ff7f9f'), shelf(-1.45, 2.4, 2.6, 1.5), pot(-1.45, 2.4, 2.7, .5, '#ffd23f'), brush(-1.7, .3, .1, 1.1, '#ff7fb0', 12)))
T('self-watering-planter', '#1c4a2f', ('#8fd8ff', '#e6fbff', 'plain'), ('#f0c79a', 'plain'), dict(k=1, yaw=16, fit=(2.7, 1.95)),
  lambda: (sprout(0, .15, 1.6), window(0, 3.6, 2.3, 3.0, 2.6, '#fff', '#c8f2ff', .5), droplet(-1.5, .4, 1.6, .28), droplet(1.5, .4, 2.0, .34), droplet(-1.3, .8, 2.5, .2), watering_can(1.65, 1.0, 0, .8, '#ff8a5b')))
T('bird-house', '#5a1f2a', ('#6fcbff', '#dff8e0', 'plain'), ('#74cf6a', 'bumps', '#61bf5c'), dict(k=1, yaw=24, fit=(2.7, 2.9)),
  lambda: (tree(-1.75, 1.6, 0, 1.5), tree(1.8, 2.2, 0, 1.6, '#3f9d56'), bird(1.45, .2, .3, .34, '#ffb02e'), bird(-1.35, .3, 2.7, .28, '#ff6f91', 1), cloud(.9, 5, 3.6, .45), flower(-1.2, -.6, 0, .32, '#fff', stem=.6)))
# ---------------- Home & Decor ----------------
T('geo-vase', '#7a3b1e', ('#ffb98a', '#ffe3c2', 'disc', '#ff7f5c'), ('#f29b6b',), dict(k=1, yaw=20, fit=(2.2, 2.85)),
  lambda: (box(-1.5, .9, 0, .8, .8, .9, '#ffd9b8', .06), ball(-1.5, .9, 1.2, .3, '#2f8f8b'), arch(1.7, 2.4, 0, .9, 2.0, '#fff1e0', '#ffcf9f'), leaf(1.3, .4, .7, .6, '#2f8f6b', 20), leaf(1.6, .5, .6, .55, '#48a97e', 50)))
T('tealight-lantern', '#1a2450', ('#12204f', '#e87a4a', 'halo', '#ffb35c'), ('#a8562f', 'tiles', '#c06a3a'), dict(k=1, yaw=14, fit=(2.3, 2.95)),
  lambda: (arch(0, 3.4, 0, 2.4, 3.3, '#c9603a', '#1c2f78', .35), ball(0, 0, .7, .3, '#ffcf6b', glow=6), candle(-1.45, .3, 0, .5, '#ffe6b8', .7), candle(1.45, .2, 0, .5, '#ffe6b8', 1.1), moon(.9, 3.0, 2.9, .28), stars(5, y=3.0, lo=2.2, hi=3.2)), light=dict(amb=.45))
T('coaster-set', '#6b2f0a', ('#4fc3a1', '#d2f7dc', 'plain'), ('#fff4dc', 'plain'), dict(k=1, yaw=0, pitch=58, fit=(3.2, 2.4), pos=(0, 0, .25)),
  lambda: (juice(1.35, 1.3), citrus(-1.45, 1.6, 1.0, .7, '#ffd23f'), citrus(-1.5, -.4, .1, .4, '#8fd14f', 0, 80), straw_leaf(), ball(.2, 1.9, .55, .55, '#ff9f2e', rough=.5)))
T('photo-frame', '#7a1f45', ('#ffc4d6', '#fff0f4', 'vstripes', '#ffb3ca'), ('#c98f5e', 'planks', '#bd8354'), dict(k=1, yaw=14, fit=(2.2, 2.8)),
  lambda: (photo_art(), rose(-1.6, .6, 0, 1.0), rose(1.6, .9, 0, 1.1, '#ff8a5b'), camera_toy(1.4, -.2, 0, .55), hearts(6)))
T('bookend-builder', '#5a1a1a', ('#4a9ea8', '#d0eee0', 'plain'), ('#a86a3a', 'planks', '#9c6034'), dict(k=1, yaw=8, fit=(3.65, 1.7)),
  lambda: ([tome(-.52 + i * .2, .1, 0, .19, h, c) for i, (h, c) in enumerate(((1.7, '#ffd23f'), (1.95, '#4a6bff'), (1.6, '#ff7f6b'), (1.85, '#2fae8a'), (1.7, '#a06bff'), (1.9, '#ff9f43')))], shelf(0, 2.6, 2.9, 5, '#8a5230'), pot(-1.2, 2.6, 2.95, .4, '#ff8f7a'), tome(1.0, 2.6, 2.95, .2, .8, '#ffd23f'), tome(1.25, 2.6, 2.95, .2, .7, '#ff5a7a')))
T('wall-panel', '#1f3a6b', ('#ff9f6b', '#ffd9b8', 'bricks', '#ff8c57'), ('#7a5bd9',), dict(k=1, yaw=8, pitch=84, fit=(2.4, 2.75), pos=(0, 0, .1)),
  lambda: (pencil(1.5, .3, .2, 1.1, '#ffd23f', 12), check(-1.5, .8, 2.4, .4), plant(-1.55, .4), sticky(1.5, 1.2, 2.5), cup(1.5, -.4, 0, .4, '#fff')))
T('accordion-lampshade', '#4a2f0a', ('#2a3f7a', '#7a6bd0', 'halo', '#ffd98a'), ('#54408f',), dict(k=1, yaw=10, fit=(2.4, 1.7), pos=(0, 0, 1.1)),
  lambda: (cyl(0, 0, 0, .6, .12, '#ffcf6b'), cyl(0, 0, .1, .07, 1.1, '#ffcf6b', b=0), ball(0, 0, 1.5, .25, '#fff0c0', glow=9), chair_side(), book(-1.45, .4, 0, .8, .2, .6, '#4ad0c0', 15), book(-1.45, .4, .2, .7, .16, .55, '#ff7f9f', -5), stars(6)), light=dict(amb=.5))
T('modular-shelf', '#2f3a6b', ('#ffd98a', '#fff3cf', 'plain'), ('#8fb8ff',), dict(yaw=-16, fit=(2.7, 2.8)),
  lambda: (plant(1.6, .6), window(-1.5, 3, 2.6, 1.1, 1.3, '#fff', '#9fe0ff', .5), box(1.5, -.4, 0, .4, .4, .4, '#ff7f6b', .04, 20), frame(1.65, 2.8, 2.7, .7, .9, '#fff', '#ff9ecb')))
T('lithophane-maker', '#3a2350', ('#1f1a4a', '#6a4a9e', 'halo', '#ffcf8a'), ('#3a2f78',), dict(k=0, yaw=12, fit=(2.7, 2.6), colors={'topper': '#6a3fa8', 'topper_in': '#ff9ac0', 'base': '#6a3fa8', 'beads': '#8a5bd0'}, backlit=('panel', 0, 2.1)),
  lambda: (ball(0, .9, 1.2, .5, '#ffe6a8', glow=7), stars(12, '#fff1b8'), cloud(-1.65, .6, .4, .45, '#b9a8f0'), cloud(1.65, .8, .35, .5, '#b9a8f0'), moon(1.25, 2.6, 3.0, .38)), light=dict(amb=.5, key=.75))
T('cookie-cutter', '#6b2c12', ('#9ad8f5', '#e9f8ff', 'checks', '#aee1f8'), ('#f0d3a4', 'plain'), dict(k=1, yaw=0, pitch=62, fit=(3.2, 2.5), pos=(0, 0, .3)),
  lambda: (rolling_pin(0, 1.8, .35), cookie(-1.55, -.4, 0, .32), cookie(1.6, -.3, 0, .36), flour(), bowl(1.65, 1.0, 0, .7, '#ff8fa3')))
T('mandala-coaster', '#0f4a4f', ('#ffb3c9', '#ffe8d6', 'plain'), ('#5fc7c0', 'water'), dict(k=2, yaw=0, pitch=70, fit=(2.8, 2.7), pos=(0, 0, .15)),
  lambda: (lotus(-1.5, .7), lotus(1.6, .9, 0, .5, '#fff0f8'), lotus(1.2, -.6, 0, .3), lilypad(-1.0, -.7), lilypad(1.8, .1), moon(0, 5, 3.0, .9, '#fff', full=True, glow=.4)))
T('spirograph-plate', '#1f1a5a', ('#ff7a5b', '#ffd6a0', 'rings', '#ff8d70'), ('#fff',), dict(k=1, yaw=0, pitch=76, fit=(2.7, 2.75), pos=(0, 0, .05)),
  lambda: (pencil(1.55, .1, .3, 1.2, '#4aa8ff', 22), pencil(-1.55, .2, .3, 1.1, '#ff5a8a', -20), gear(-1.55, 1.6, 2.8, .45, '#8be9ff', 16, alpha=.75), gear(1.6, 1.7, 2.9, .5, '#ffe27a', 18, alpha=.8)))
# ---------------- Organisation ----------------
T('remote-caddy', '#0f3a4a', ('#ff8f6b', '#ffd6b0', 'plain'), ('#8a5bd0',), dict(k=1, yaw=18, fit=(3.1, 1.9)),
  lambda: (remote(-.45, .15, .9), remote(.15, .15, .95, '#ff5a7a'), screen(0, 3.6, .3, 2.0, '#2a2458', '#7fe0ff'), pencil(.6, .2, 1.0, .8, '#ffd23f', 8), popcorn(1.55, .8)))
T('cable-organizer', '#123a6b', ('#7fd8e8', '#e0fbf5', 'waves', '#94e0ec'), ('#2f9ed0', 'water'), dict(k=1, yaw=20, fit=(3.0, 1.9), pos=(0, 0, .15)),
  lambda: (cable((-1.8, .8, 2.6), (-.4, 0, 1.65), '#ff5a7a'), cable((1.7, .6, 3.0), (.35, 0, 1.6), '#ffd23f'), cable((.4, 1.0, 3.4), (0, 0, 1.65), '#ffffff'), bubbles(6), plug(-1.55, .3, .4)))
T('tray-maker', '#7a2a4a', ('#6bc4a8', '#dcf7e6', 'diamonds', '#7ccdb3'), ('#ffe3d0',), dict(k=3, yaw=0, pitch=48, fit=(3.0, 2.4), pos=(0, 0, .15)),
  lambda: (candy(-1.55, 1.2, 0, .3), candy(1.6, 1.3, 0, .3, '#4aa8ff'), ring(1.45, -.5, .1, .16, .05, '#ffcf33', metal=.4), tray_bits()))
T('paper-towel-holder', '#1f4a3a', ('#ffd36b', '#fff4c9', 'tilesbg', '#ffc84a'), ('#f7f1e6', 'plain'), dict(k=2, yaw=10, fit=(2.0, 2.95)),
  lambda: (towel(), tap_pot(-1.5, .7), lemon(1.45, .2), lemon(1.7, .7), bubbles(5, '#ffffff')))
T('headphone-controller-stand', '#251b5a', ('#2a1c6b', '#d04aa8', 'grid', '#4a35a0'), ('#1c1650', 'plain'), dict(k=1, yaw=20, fit=(2.4, 2.75)),
  lambda: (screen(-.9, 2.8, .4, 1.5, '#1a1440', '#46e0ff'), headphones(0, -.05, 2.2), key(-1.5, -.2, 0, .36, '#ff5ac8', 10), key(1.5, .2, 0, .4, '#46e0ff', -15), bolt(1.5, 1.6, 2.6, .45, '#ffe04a', 12)), light=dict(rim='#ff6ad0'))
T('battery-dispenser', '#0f4a2f', ('#b6f04a', '#f0ffc0', 'plain'), ('#4a5bd0',), dict(k=2, yaw=18, fit=(2.4, 2.85)),
  lambda: (battery(-1.5, .3), battery(1.5, .5, 0, 1.1, '#4aa8ff'), battery(1.1, -.6, 0, .6, '#ffd23f', True), bolt(-1.4, 1.6, 2.7, .5, '#ff8a3d', -12), bolt(1.5, 1.6, 2.8, .4, '#fff', 12)))
T('pet-bowl-housing', '#4a2410', ('#8fb8ff', '#e2edff', 'plain'), ('#ffb86b', 'checker', '#ffc987'), dict(k=1, yaw=14, pitch=22, fit=(3.1, 1.9), pos=(0, 0, .05)),
  lambda: (kibble(), bone(-1.45, 1.4, 2.4, .5, '#fff', -20), bone(1.5, 1.4, 2.7, .42, '#fff', 25), paw(0, 2, 2.9, .4, '#ff8f7a'), ball(1.6, -.2, .28, .28, '#ff5a5f')))
# ---------------- Toys & Games ----------------
T('gravity-walker', '#2a1f6b', ('#6fd8c0', '#f2ffd0', 'plain'), ('#ffb04a', 'plain'), dict(k=1, yaw=30, roll=8, fit=(2.7, 2.5), pos=(0, 0, .3)),
  lambda: (ramp(), palm(-1.7, 2.0, 0, 1.3), volcano(1.5, 4.4, 0, 1.1, '#8a5ac0'), motion(1.7, 0, 1.4)))
T('vehicle-maker', '#5a1f14', ('#3f7ae0', '#ffcf9f', 'plain'), ('#4a4f6b', 'plain'), dict(k=2, yaw=34, fit=(3.3, 2.2)),
  lambda: (road_line(), pyramid(-1.3, 5, 0, 1.9, '#d9784a'), pyramid(1.5, 5.4, 0, 2.2, '#c9643f'), cone_t(1.6, -.2, 0, .5), cone_t(-1.65, .6, 0, .5), sun(1.0, 6, 3.7, .6), cactus(1.7, 1.8, 0, .9)))
T('racetrack-builder', '#3a1a6b', ('#6a4be0', '#ffc2b0', 'rays', '#7a5cec'), ('#ffdca0', 'planks', '#f7d194'), dict(yaw=-56, pitch=8, fit=(3.25, 2.7), pos=(.08, .55, 0)),
  lambda: (cone_t(1.55, -.35, 0, .55), cone_t(-1.6, 1.0, 0, .5), block(-1.5, 2.6, 0, .75, .8, '#ff5a7a'), block(-1.5, 2.6, .82, .6, .55, '#4cd97b'), block(1.8, 2.8, 0, .7, 1.1, '#ffd23f'), cloud(-1.1, 5, 3.4, .45), cloud(1.3, 5, 3.1, .35)))
T('marble-run', '#7a1f45', ('#ffb0dc', '#fff0c8', 'spiral', '#ffbfe3'), ('#a8f0d8',), dict(k=1, yaw=14, fit=(2.5, 2.9)),
  lambda: (marble(-1.35, -.3, .3, '#4aa8ff'), marble(1.35, -.5, .24, '#ff5a7a'), marble(1.65, .3, .34, '#ffd23f'), lolly(-1.65, 1.0, 0, 1.0, '#ff7fb0'), lolly(1.75, 1.4, 0, 1.1, '#8a7bff')))
T('food-tower', '#5a1a24', ('#4fc4e8', '#fff0c8', 'rays', '#66cdec'), ('#ff7f5b', 'checker', '#ffffff'), dict(yaw=10, fit=(2.3, 3.2), pos=(0, 0, 0)),
  lambda: (donut(-1.5, .3, .02, .42), motion(-1.4, 0, 2.6), chef_hat(1.45, .5), motion(1.3, 0, 2.4, -1), citrus(1.35, -.4, .1, .3, rx=80)))
T('monster-mixer', '#3a1470', ('#3b1f8f', '#c77dff', 'halo', '#ffd23f'), ('#ffb02e', 'checker', '#ffc65c'), dict(yaw=14, fit=(3.0, 2.9), hide=['base', 'plaque', 'letters']),
  lambda: (potion(-1.5, .5, 0, .75, '#5ef2a0'), potion(1.55, .7, 0, .9, '#ff5ac8'), bolt(-1.45, 2.2, 2.6, .5), bolt(1.5, 2.2, 2.7, .45, rot=-15), gear(-1.75, 3, 1.7, .5, '#ff7fd0', 10), bubbles(8, '#d8c8ff')))
T('prop-maker', '#5a1238', ('#ff8f6b', '#ffe3b0', 'rays', '#ff9f7c'), ('#2f8f8a', 'checker', '#3a9f98'), dict(k=1, yaw=18, fit=(2.1, 1.9), pos=(0, .5, 0)),
  lambda: (model('prop-maker', 2, -1.25, 1.9, .95, 1.5, 12), box(-1.25, 1.9, .475, 1.1, 1, .95, '#ffc845', b=.08, rz=12), model('prop-maker', 3, 1.45, 1.6, 0, 2.7, 10, roll=-10), model('prop-maker', 4, 1.35, -.25, 0, .95, 0), model('prop-maker', 6, -1.35, -.25, 0, .95, 20), stars(6)))
T('console-faceplate', '#1a1f5a', ('#ff5a7f', '#ffb06b', 'halftone', '#ff6f8f'), ('#2a2f7a',), dict(k=1, yaw=10, pitch=0, roll=-8, fit=(3.2, 2.2), pos=(0, 0, .5)),
  lambda: (dpad(-1.4, .9, .35), buttons(1.45, .9, .4), planet(1.4, 1.6, 2.9, .3), rocket(-1.5, 1.4, 2.2, .5)))
T('zoetrope', '#6b1420', ('#2f2a7a', '#ff9f6b', 'rays', '#3c368c'), ('#ffe0a3',), dict(k=1, yaw=16, fit=(3.2, 2.3)),
  lambda: (curtain('#d9364a', .8), model('horse-builder', 1, 1.35, .9, 0, .9, 20), ball(-1.5, .9, .4, .4, '#4aa8ff'), star(-1.5, .48, .4, .2, '#fff'), stars(6)))
T('energy-saber', '#5a0f1a', ('#1a1036', '#7a1f4a', 'halo', '#ff7a3d'), ('#2a1a4a', 'tiles', '#33205a'), dict(k=1, yaw=10, roll=24, fit=(2.4, 2.85), pos=(0, 0, .05)),
  lambda: (glow_blade(), planet(-1.35, 4, 2.9, .55, '#ff9a5b'), planet(1.6, 4, 1.7, .3, '#8a7bff', None), rock(-1.5, .6, 0, .45, '#4a3a78'), rock(1.6, .4, 0, .4, '#4a3a78'), stars(14, '#fff')), light=dict(rim='#ff7a3d', amb=.5))
T('kalimba-maker', '#5a2a7a', ('#8f7bff', '#ffd6f2', 'waves', '#a08eff'), ('#ffe6a8',), dict(k=1, yaw=8, pitch=46, fit=(3.0, 2.5), pos=(0, 0, .2)),
  lambda: (note(-1.5, 1, 2.6, .55, '#fff', -12, True), note(1.55, 1, 2.8, .5, '#ffe04a', 12), note(1.65, .8, 1.3, .4, '#ff7fb8', 18), cloud(-1.65, .9, .4, .42), star(.2, 2.2, 3.2, .22)))
T('audio-box-figure', '#4a2a6b', ('#ff9a6b', '#ffe0b8', 'rings', '#ffa980'), ('#7ac8ff',), dict(k=1, yaw=12, fit=(2.2, 2.0), pos=(0, 0, .95)),
  lambda: (box(0, .1, 0, 1.9, 1.5, .95, '#ff5a7a', .22), speaker_dots(), note(-1.5, .9, 2.5, .5, '#fff', -10), note(1.55, .9, 2.7, .45, '#6b3fd0', 12, True)))
T('cryptex-puzzle-box', '#4a2f0c', ('#0f4a4f', '#e0a860', 'halo', '#ffe0a0'), ('#7a4a2a', 'planks', '#6b4024'), dict(k=1, yaw=14, fit=(2.1, 2.9), metal=.3, rough=.35),
  lambda: (house_key(-1.5, .6, 1.0, 1.1), scroll(1.5, .5), gear(1.5, 2.6, 2.6, .6, '#d9984a', 12, metal=.4), gear(-1.4, 2.8, 2.8, .7, '#c07a3a', 12, metal=.4), candle(1.35, -.5, 0, .35)))
T('giraffe-zebra-stacker', '#4a3208', ('#ff9f5b', '#ffe6a0', 'disc', '#ffd23f'), ('#e0c060', 'bumps', '#d0b050'), dict(yaw=18, fit=(2.2, 3.1)),
  lambda: (acacia(-1.65, 2.2), acacia(1.8, 3.0, 0, .9), ring(1.4, -.1, .16, .34, .15, '#ff5a7a'), ring(1.4, -.1, .42, .28, .13, '#4aa8ff'), ring(-1.45, .1, .16, .32, .15, '#4cd97b'), grass(-1.1, -.6, 0, .35, '#b89a30')))
T('mangle-walker', '#0f3f6b', ('#ffd98a', '#fff5d6', 'plain'), ('#ff8f7a', 'plain'), dict(k=1, yaw=18, fit=(3.3, 2.4), pos=(0, 0, .1)),
  lambda: (gear(-1.5, 2, 2.7, .55, '#4aa8ff', 12), gear(1.55, 2.2, 2.8, .65, '#4ad0c0', 14, 6), sail(1.5, -.4, 0, .5), lifebuoy(-1.5, .1, .4)))
# ---------------- Flexi creatures ----------------
T('flexi-baby-chick', '#7a4a08', ('#7fdcff', '#eaffd8', 'plain'), ('#8fdb6f', 'bumps', '#7ccc5e'), dict(k=1, yaw=8, fit=(2.4, 2.8)),
  lambda: (shell_half(-1.45, .3), house(1.7, 3.2, 0, 1.1, '#ff6b5e', '#8a3a2b'), fence(-1.2, 2.4, 0, .8, 4), flower(1.45, .1, 0, .45, '#fff'), cloud(-.9, 5, 3.5, .45), flower(1.15, -.7, 0, .28, '#ffd84a', '#ff8a32', .5)))
T('flexi-baby-octopus', '#3a1f7a', ('#0fb5c9', '#a8f5e0', 'waves', '#2cc3d3'), ('#ffe3a0', 'bumps', '#ffd98a'), dict(k=1, yaw=4, fit=(3.5, 2.4)),
  lambda: (coral(-1.65, 1.4, 0, 1.0), coral(1.7, 1.6, 0, 1.1, '#ff9f43'), treasure(1.4, 2.8), shell(-1.3, -.6), bubbles(11)))
T('flexi-baby-penguin', '#123a6b', ('#7fc4ff', '#e6f7ff', 'halo', '#ffffff'), ('#ffffff', 'bumps', '#d9efff'), dict(k=1, yaw=14, fit=(2.3, 2.8)),
  lambda: (igloo(-1.45, 2.4), crystal(1.6, .9, 0, .75, '#9fe6ff'), fish(1.35, -.4, .25, .3, '#ff8a5b'), snow(40)))
T('flexi-baby-dragon', '#5a0f1f', ('#ff8a3d', '#ffe08a', 'rays', '#ff9c55'), ('#7a2f4f', 'bumps', '#8a3a5a'), dict(k=1, yaw=8, fit=(3.4, 2.5)),
  lambda: (tower(-1.6, 3.0, 0, 1.1, 1.7, '#b06a8a', '#5a3fc0', '#ffd23f'), tower(1.65, 3.2, 0, 1.0, 1.5, '#b06a8a', '#5a3fc0'), coins(-1.4, -.2, 0, 5, .26), flame(1.45, -.2, 0, .5), crystal(1.6, .8, 0, .4, '#ff7fd0')))
T('flexi-baby-scorpion', '#6b2f10', ('#48bfc9', '#ffe2a8', 'disc', '#ffb84a'), ('#f0b45e', 'bumps', '#e5a552'), dict(k=1, yaw=6, fit=(3.4, 2.5)),
  lambda: (cactus(-1.65, 1.2, 0, 1.1), cactus(1.75, 1.6, 0, 1.3), pyramid(0, 6, 0, 1.7, '#e58f4a'), rock(1.6, -.2, 0, .3, '#c9784a'), skull_mini(-1.35, -.4)))
T('flexi-baby-snake', '#4a0f1f', ('#1f8f6b', '#d6f08a', 'plain'), ('#4aa85c', 'bumps', '#3f9a52'), dict(k=1, yaw=20, fit=(3.4, 2.3)),
  lambda: (bigleaf(-1.8, 1.6, 0, 1.5), bigleaf(1.85, 1.6, 0, 1.6, -1), bigleaf(-.7, 3, 0, 1.4), bigleaf(.9, 3, 0, 1.5, -1), flower(1.55, .1, 0, .5, '#ff5a8a', stem=.5), mushroom(-1.55, .1, 0, .35, '#ffb02e')))
T('flexi-baby-cat', '#5a2440', ('#ffc06b', '#ffe2ae', 'waves', '#ffcf85'), ('#ff8f6b', 'rings', '#ffb08f'), dict(k=2, yaw=30, fit=(3.0, 2.6)),
  lambda: (yarn(1.45, -.5), fish(-1.5, 2, 2.7, .35, '#fff'), fish(1.5, 2, 2.9, .3, '#fff', -1), paw(0, 2.5, 3.3, .25, '#fff', -15), bowl(-1.6, .5, 0, .45, '#4ad0c0')))
T('flexi-baby-crocodile', '#2f3f12', ('#c9f07a', '#fff8c0', 'plain'), ('#2f9e8a', 'water'), dict(k=0, yaw=30, fit=(3.4, 2.3), pos=(0, 0, .05), pitch=14),
  lambda: (reeds(-1.65, 1.2), reeds(1.75, 1.4), lilypad(1.4, -.5), lotus(-1.45, -.4, 0, .35), bird(1.5, 1.2, 2.6, .25, '#ff7f9f'), hill(0, 6, 0, 2.4, '#6fae4a', .5)))
T('flexi-whale', '#0f2a6b', ('#ffb98a', '#ffe9c0', 'disc', '#ff8a6b'), ('#2f8fe0', 'water'), dict(k=0, yaw=26, fit=(3.6, 2.2), pos=(0, 0, .5)),
  lambda: (wave(0, -1.0, .05, 1, '#2f7fd6'), wave(.6, 1.6, .25, 1, '#4aa0ea'), spout(-.55, 0, 1.9), boat(1.45, 3.4), cloud(-1.2, 5.5, 3.5, .4)))
T('flexi-fish-v2', '#5a2408', ('#1f8fe0', '#8ff0f0', 'rays', '#35a0ea'), ('#ffe0a0', 'bumps', '#ffd48a'), dict(yaw=14, fit=(3.1, 2.4), pos=(0, 0, .55)),
  lambda: (anemone(0, .4), anemone(-1.5, 1.0, 0, .8, '#b388ff'), coral(1.65, 1.2, 0, 1.0, '#ff5a7a'), starfish(1.3, -.6), bubbles(10)))
T('flexi-baby-seahorse', '#3a1f6b', ('#5a5be0', '#a8d8ff', 'scales', '#6b6cea'), ('#ffd0e0', 'bumps', '#ffc0d6'), dict(k=2, yaw=22, fit=(2.4, 2.95)),
  lambda: (kelp(-1.6, .9, 0, 1.5), kelp(-1.3, 1.6, 0, 1.2, '#4ad0a0'), kelp(1.65, 1.0, 0, 1.7), kelp(1.3, 1.8, 0, 1.3, '#4ad0a0'), shell(1.35, -.5, 0, .3, '#ffb02e'), pearl(-1.35, -.4), bubbles(9)))
T('flexi-grasshopper', '#2a4a0f', ('#ffe27a', '#fffbd0', 'plain'), ('#7ccf4f', 'bumps', '#6abf42'), dict(yaw=20, fit=(3.4, 2.2), pos=(0, 0, .1)),
  lambda: ([blade(x, y, h) for x, y, h in ((-1.8, .9, 2.8), (-1.4, 1.6, 3.2), (1.6, 1.2, 2.9), (1.9, .6, 2.2), (.6, 2.4, 3.0), (-.4, 2.6, 2.7))], flower(1.35, -.5, 0, .35, '#fff', stem=.5), dew(-1.5, 0, 1.4)))
T('flexi-beetle', '#2f1a6b', ('#c9e86b', '#f5ffd0', 'halo', '#ffffff'), ('#a8683a', 'bumps', '#985c32'), dict(yaw=24, fit=(3.1, 2.5)),
  lambda: (log(0, 1.8), mushroom(-1.6, .9, 0, .7), mushroom(1.65, .6, 0, .5, '#ffb02e'), fern(1.5, 2.2), fern(-1.0, 2.5), acorn(-1.35, -.5, 0, .28)))
T('flexi-caterpillar', '#2a4a1a', ('#8fe0f5', '#f2ffe0', 'plain'), None, dict(k=0, yaw=16, fit=(3.5, 2.2), pos=(0, 0, .3)),
  lambda: (bigleaf_floor(), apple(1.35, .9, .25), berry(-1.5, .9, .3), cloud(-1.2, 5, 3.4, .45), sun(1.3, 5.5, 3.5, .55)))
T('flexi-ant', '#5a1f0a', ('#7ad0ff', '#fff2c8', 'plain'), ('#ff6b6b', 'checker', '#ffffff'), dict(k=0, yaw=4, fit=(3.2, 2.5)),
  lambda: (melon(-1.4, 1.3), cookie(1.5, -.3, 0, .36), picnic(1.45, 2.0), crumb(-1.3, -.6), crumb(-1.5, -.2, .1)))
T('flexi-crow', '#1f1a3a', ('#ff8fa0', '#ffd9a0', 'halo', '#fff0c0'), ('#5a4a7a', 'bumps', '#665588'), dict(k=1, yaw=22, fit=(2.9, 2.75)),
  lambda: (coins(1.5, .1, 0, 5, .27), coin(-1.4, -.4, .06, .24, rx=0), barrel(-1.55, 1.3, 0, .85), pirate_flag(1.5, 1.8), gem(1.2, -.6, .15, .18)))
T('flexi-seagull', '#123f6b', ('#6fd0ff', '#fff4d0', 'plain'), ('#3fa8e0', 'water'), dict(k=1, yaw=10, fit=(2.3, 2.6), pos=(0, 0, .35)),
  lambda: (post(0, .05, 0), lighthouse(1.55, 3.2), lifebuoy(-1.5, .5, .55, .4), boat(-1.4, 4.0, .1, .5), cloud(-.8, 5.5, 3.5, .4)))
T('flexi-chicken', '#6b1a10', ('#ffd06b', '#fff2c8', 'rays', '#ffda85'), ('#c9a050', 'bumps', '#bd9446'), dict(k=2, yaw=22, fit=(2.7, 2.8)),
  lambda: (barn(1.5, 3.4), hay(-1.6, 1.0), egg(1.35, -.3, 0, .28, '#fff3e0', '#fff3e0'), egg(1.6, -.05, 0, .26, '#f5d9b8', '#f5d9b8'), fence(-1.6, 2.6, 0, .9, 4)))
T('flexi-falcon', '#16264f', ('#4a8fe0', '#d8f0ff', 'plain'), ('#8a6a5a', 'plain'), dict(k=2, yaw=22, fit=(2.7, 2.7), pos=(0, 0, .15)),
  lambda: (rock(0, .2, -.35, 1.3, '#9a7a68', .4), peak(-1.4, 4.5, 0, 1.6), peak(1.6, 5, 0, 1.9), peak(.2, 5.5, 0, 1.5), cloud(-1.5, 2.6, 1.0, .4), cloud(1.7, 2.4, .8, .45), sun(1.4, 6, 3.8, .5)))
T('flexi-pigeon', '#4a2a5a', ('#ffa8c0', '#ffe9c8', 'plain'), ('#b0a0c8', 'tiles', '#bcaed2'), dict(k=1, yaw=10, fit=(2.5, 2.75)),
  lambda: (block(-1.7, 3.6, 0, .9, 2.6, '#7a6bd9'), block(-.8, 4.2, 0, .8, 1.9, '#ff8f7a'), block(1.6, 3.8, 0, 1.0, 3.0, '#4a9ed9'), block(.7, 4.4, 0, .7, 1.5, '#ffc04a'), envelope(1.45, .1, 0), lamp_post(-1.6, 1.0)))
T('flexi-baby-monkey', '#4a2a0a', ('#3fc48a', '#e6f79a', 'plain'), ('#5fb858', 'bumps', '#52aa4e'), dict(k=2, yaw=16, fit=(3.0, 2.6)),
  lambda: (bigleaf(-1.85, 1.8, 0, 1.6), bigleaf(1.85, 1.9, 0, 1.6, -1), banana(1.4, -.4), banana(1.65, 0, .1, .4, 30), vine(-1.0), vine(1.1, 2.3, 1.1), palm(.7, 3.4, 0, 1.7)))
T('flexi-baby-dog', '#1f3a5a', ('#a8c8ff', '#eaf6ff', 'plain'), ('#ffffff', 'bumps', '#e0eeff'), dict(k=1, yaw=24, fit=(2.7, 2.7)),
  lambda: (cabin(-1.5, 3.0), pine(1.65, 2.0, 0, 1.4, '#2f8f7a', '#fff'), bone(1.35, -.4, .2, .4, '#fff0d8', 10), sled(-1.55, .3), snow(30)))
T('flexi-baby-lion', '#5a2f08', ('#ff7f5b', '#ffdf8a', 'disc', '#fff0a0'), ('#dba847', 'bumps', '#cf9b3c'), dict(k=1, yaw=24, fit=(3.4, 2.4)),
  lambda: (acacia(1.65, 2.8, 0, 1.2), acacia(-1.7, 3.8, 0, 1.0), rock(-1.55, .6, 0, .45, '#b0704a'), grass(1.4, -.4, 0, .45, '#c08a2a'), grass(-1.2, -.6, 0, .35, '#c08a2a'), crown(0, 3.4, 3.0)))
# ---------------- Animals & creatures ----------------
T('dino-builder', '#17412f', ('#7fd8e8', '#ffe9a8', 'halo', '#fff6cf'), ('#7ccf6a', 'bumps', '#5fb85a'), dict(k=0, yaw=30, fit=(2.9, 2.65)),
  lambda: (volcano(1.45, 4.5, 0, 1.4), palm(-1.7, 1.4, 0, 1.45, -.2), grass(1.4, -.3, 0, .5), grass(-1.2, -.6, 0, .4), rock(1.75, .6, 0, .4), egg(1.0, -.95, 0, .28, '#fff2cf', '#6fc7a8')))
T('dragon-maker', '#33175a', ('#3fc9b8', '#d0f7c8', 'plain'), ('#8a6bb8', 'bumps', '#7d5eac'), dict(k=1, yaw=24, fit=(2.7, 2.8)),
  lambda: (crystal(-1.6, .7, 0, .85, '#ff8fe0'), crystal(1.65, .5, 0, .65, '#8be9ff'), castle(1.2, 4.6), cloud(-1.2, 5, 3.3, .45), coins(1.25, -.5, 0, 3, .24), gem(-1.2, -.5, .17, .2)))
T('cat-sculptor', '#1f2a5a', ('#2f3f9e', '#ff9ec0', 'plain'), ('#5a3f8a', 'plain'), dict(k=1, yaw=-22, fit=(2.7, 2.7), pos=(0, 0, .2)),
  lambda: (roof(), moon(-1.2, 5, 2.9, .75, full=True), chimney(1.45, .8), block(-1.5, 4, 0, .8, 1.5, '#4a4a9e'), block(1.0, 4.4, 0, .8, 1.8, '#5a56b0'), stars(10)))
T('dog-builder', '#6b3a10', ('#8fe3a8', '#f0ffd8', 'plain'), ('#6fce70', 'bumps', '#5fbf63'), dict(k=1, yaw=22, fit=(2.6, 2.7)),
  lambda: (doghouse(1.45, 2.0), bone(-1.35, -.4, .2, .42, '#fff', 15), ball(1.4, -.4, .27, .27, '#ff5a5f'), fence(-1.3, 2.6, 0, 1.0, 5), cloud(-.9, 5, 3.5, .45), tree(-1.7, 1.8, 0, 1.0)))
T('turtle-tortoise', '#0f4a5a', ('#ffd08a', '#fff3cf', 'plain'), ('#ffe2a8', 'bumps', '#ffd898'), dict(k=1, yaw=24, fit=(3.4, 2.3)),
  lambda: (sea(), umbrella(-1.5, 1.5, 0, 1.3), palm(1.8, 2.0, 0, 1.5, -.4), shell(1.45, -.4, 0, .32), starfish(-1.3, -.6), bucket(1.6, .5)))
T('owl-stacker', '#2a1a4a', ('#1c2f6b', '#6b5bc9', 'plain'), ('#3a2f6b',), dict(k=2, yaw=12, fit=(2.4, 2.75), pos=(0, 0, .25)),
  lambda: (book(0, 0, 0, 2.0, .26, 1.4, '#e4475b', 6), moon(1.3, 4, 3.0, .6), tome(-1.6, 1.0, 0, .3, 1.5, '#4ad0c0'), tome(-1.28, 1.0, 0, .26, 1.3, '#ffb02e', 5), candle(1.5, .4, 0, .55, '#fff4dc', .9), stars(12)))
T('penguin-pals', '#123a5a', ('#2fb8c9', '#d8fbf2', 'aurora', '#8ff5c8'), ('#f4fbff', 'bumps', '#d8eefa'), dict(k=1, yaw=16, fit=(2.7, 2.75)),
  lambda: (berg(-1.6, 2.2), berg(1.75, 3.0, 0, 1.3), fish(1.45, -.3, .22, .26, '#ff9f43'), crystal(1.7, .7, 0, .5, '#9fe6ff'), snow(25)))
T('octopus-squid', '#6b1a2a', ('#2f4fd0', '#7fb8ff', 'waves', '#3f5edb'), ('#c9a0ff', 'bumps', '#ba90f5'), dict(k=0, yaw=14, fit=(3.4, 2.5)),
  lambda: (shipwheel(1.4, 2.4), anchor(-1.5, 1.8), kelp(-1.75, .6, 0, 1.1), kelp(1.8, .5, 0, 1.0), pearl(1.4, -.5), bubbles(12)))
T('mushroom-critters', '#6b1a1f', ('#b8a0ff', '#ffe0f5', 'halo', '#fff'), ('#5fb878', 'bumps', '#52aa6c'), dict(k=0, yaw=14, fit=(2.4, 2.75)),
  lambda: (mushroom(-1.55, .9, 0, 1.1, '#ff8fb8'), mushroom(1.6, 1.0, 0, .9, '#8a7bff'), mushroom(1.3, -.5, 0, .35, '#ffb02e'), fern(-1.2, 2.0), fern(1.0, 2.2), fairy_dust()))
T('shark-trophy', '#0f3a6b', ('#ff9fa8', '#ffe6c0', 'plain'), ('#2f9ee8', 'water'), dict(yaw=14, fit=(2.5, 2.75), pos=(0, 0, .05)),
  lambda: (wave(.4, 1.4, .3, 1, '#2583d0'), surfboard(-1.6, .9), surfboard(1.65, 1.0, 0, '#ffd23f', 8), sun(1.2, 5.5, 3.6, .55, '#fff0a0'), cloud(-1.2, 5.5, 3.5, .4)))
T('elephant-builder', '#4a2060', ('#ffc83f', '#fff0b0', 'rays', '#ffd35f'), ('#ff6f91', 'rings', '#ff86a3'), dict(k=1, yaw=24, fit=(2.8, 2.6), pos=(0, 0, .3)),
  lambda: (podium(1.35, .3, '#4ab8e8', '#ffffff'), ball(1.6, .4, .38, .38, '#8a5bff'), star(1.6, .03, .4, .18, '#ffe04a'), bunting(3.4, 1.8), peanut(-1.5, -.2), confetti(10)))
T('monster-maker', '#2f4a0a', ('#2a1a5c', '#8a4fd0', 'halo', '#c9ff7a'), ('#6b5bb8', 'plain'), dict(k=1, yaw=8, fit=(2.7, 2.7), pos=(0, 0, .3)),
  lambda: (crater(-1.5, .3, .42, '#8a7bd9'), crater(1.5, .6, .5, '#8a7bd9'), beam(), planet(-1.4, 4, 2.9, .45, '#ff8fb8'), planet(1.6, 4, 2.4, .25, '#4ad0c0', None), stars(14, '#fff')))
T('horse-builder', '#3a2a7a', ('#ffb8e0', '#fff2d0', 'plain'), ('#fff', 'plain'), dict(k=1, yaw=20, fit=(2.6, 2.8), pos=(0, 0, .15)),
  lambda: (rainbow(0, 4.5, .3, 1.75), cloud(-1.6, 1.0, .35, .55), cloud(1.65, 1.1, .35, .6), cloud(-.9, -.6, .05, .35), cloud(1.0, -.6, .05, .4), star(-1.4, 1.5, 2.8, .24), star(1.5, 1.4, 2.7, .3, '#ffd84a', 12)))
T('fox-wolf', '#5a2410', ('#3a7a7a', '#ffd9a0', 'halo', '#fff0c8'), ('#c97a3a', 'bumps', '#bd6e30'), dict(k=0, yaw=24, fit=(2.7, 2.7)),
  lambda: (birch(-1.6, 1.6), birch(1.7, 2.2), birch(1.15, 3.2), birch(-1.0, 3.4), mushroom(1.4, -.3, 0, .35), leaves(12), log(-1.6, .6, 0, .35)))
T('peacock-flamingo', '#7a1a4a', ('#4ad8c8', '#e0fff0', 'plain'), ('#6fd0ea', 'water'), dict(k=1, yaw=16, fit=(2.2, 3.0)),
  lambda: (palm(-1.75, 1.8, 0, 1.6), palm(1.8, 2.4, 0, 1.7, -.4), lotus(1.4, -.2, 0, .4), lilypad(-1.3, -.3), sun(0, 6, 3.4, .8, '#ffb84a'), reeds(1.6, 1.0)))
T('bee-beetle-bugs', '#5a4208', ('#ffcf3f', '#fff2b0', 'honey', '#ffbe1f'), ('#8fd86a', 'bumps', '#7ec95c'), dict(k=0, yaw=22, fit=(3.0, 2.6), pos=(0, 0, .15)),
  lambda: (sunflower(-1.6, 1.2), sunflower(1.7, 1.3, 0, 1.2), honey(1.45, -.2), flower(-1.35, -.5, 0, .35, '#fff', stem=.6)))
T('crab-lobster', '#7a1a14', ('#5fd8e8', '#fff2cf', 'disc', '#ffffff'), ('#ffdf9f', 'bumps', '#ffd48c'), dict(k=0, yaw=10, fit=(3.5, 2.4)),
  lambda: (sea(), sandcastle(1.45, 1.5), bucket(-1.55, .8, 0, .6), starfish(1.4, -.5), shell(-1.4, -.5, 0, .3, '#b388ff'), umbrella(-1.6, 2.4, 0, 1.2, '#ffd23f')))
T('bear-builder', '#1f3a1f', ('#a8e07a', '#f5ffd6', 'halo', '#ffffff'), ('#6fbf5f', 'bumps', '#62b254'), dict(k=1, yaw=14, fit=(2.4, 2.75)),
  lambda: ([bamboo(x, y, h) for x, y, h in ((-1.75, 1.0, 3.4), (-1.4, 1.8, 3.6), (-1.05, 2.6, 3.7), (1.7, 1.2, 3.5), (1.35, 2.0, 3.6), (1.95, 2.4, 3.8))], rock(1.5, -.1, 0, .32, '#9aa58a'), leaf(-1.2, -.5, .08, .3, '#3f9d56', 0, 85, 30)))
T('frog-toad', '#1f4a14', ('#ffd6f0', '#e6ffe0', 'plain'), ('#3fb0a8', 'water'), dict(k=1, yaw=20, fit=(2.8, 2.6), pos=(0, 0, .05)),
  lambda: (reeds(-1.65, 1.2), reeds(1.75, 1.5), lotus(1.5, .2, 0, .45), lilypad(-1.4, -.4), fly(.95, .3, 3.0), lotus(-1.2, 2.2, 0, .5, '#fff')))
# ---------------- Wearables ----------------
T('fancy-ring', '#1c2350', ('#1b2a6b', '#5a4bc0', 'rays', '#24388a'), ('#2c2f7a',), dict(yaw=24, fit=(2.4, 2.45), pos=(0, 0, .22), metal=.55, rough=.22),
  lambda: (box(0, 0, 0, 1.6, 1.2, .32, '#b02a5f', .1), heart(-1.45, 1.2, 2.3, .28, '#ff5b8f', -15), crystal(1.6, .6, 0, .6, '#b7a6ff'), crystal(-1.55, .4, 0, .5, '#8be9ff'), stars(10, '#ffffff')))
T('pin-maker', '#7a2a4f', ('#4f7bd9', '#bcd4ff', 'denim', '#4570cc'), None, dict(k=1, yaw=0, pitch=80, roll=6, fit=(2.9, 2.6), pos=(0, 0, .3)),
  lambda: (pin_badge(-1.35, .5, 3.0, .42, '#ffd23f', 'star'), pin_badge(1.45, .5, 3.05, .4, '#4cd97b', 'heart'), pin_badge(-1.5, .5, .1, .4, '#8a5bff', 'heart'), pin_badge(1.5, .5, .2, .42, '#ff8a3d', 'star'), stitches()))
T('shoe-faceplate-maker', '#2a1a5a', ('#ff9f43', '#ffe0a0', 'plain'), ('#7a6be0', 'plain'), dict(k=0, yaw=14, fit=(2.7, 2.5), pos=(0, 0, .12), hide=('button 1', 'button 2')),
  lambda: (shoebox(-1.5, 1.3, 0, 1.0, '#ff6f91', 14), shoebox(-1.5, 1.3, .48, .85, '#4ad0c0', -8), flower(1.6, .7, 0, .65, '#fff'), sun(1.2, 4, 3.2, .5, '#fff0a0')))
T('shoe-charm-maker', '#0f4a52', ('#3fb8c4', '#c8f4e6', 'dots', '#55c4cd'), ('#ff9fb8', 'plain'), dict(k=0, yaw=14, fit=(2.1, 1.9), pos=(0, 0, .3), hide=('button',)),
  lambda: (podium(1.15, .3, '#fff6ea', '#ffd24d'), [subject('shoe-charm-maker', k, 14, fit=(.85, .85), pos=(x, .9, z), hide=('button',)) for k, x, z in ((1, -1.45, 1.6), (2, 1.48, 1.7))], stars(8, '#ffffff')))
# ---------------- Tabletop ----------------
T('dice-tower', '#33204a', ('#5b2a86', '#ff9e5e', 'halo', '#ffd08a'), ('#7a5234', 'planks', '#8a5f3e'), dict(k=0, yaw=30, fit=(2.4, 2.95)),
  lambda: (dice(-1.35, -.5, 0, .5, '#e4475b', '#fff', 30), dice(1.5, -.3, 0, .42, '#4aa8ff', '#fff', -20), candle(-1.6, .9, 0, .75), tower(1.7, 3.4, 0, .9, 1.7, '#7d6aa8', '#e4475b', '#ffd23f'), tower(-1.8, 3.8, 0, .8, 1.5, '#7d6aa8', '#e4475b')))
T('dice-vault', '#3f220c', ('#0f6b7a', '#7fe0c8', 'plain'), ('#ffdf9a', 'bumps', '#f5d088'), dict(yaw=26, fit=(3.1, 2.2)),
  lambda: (palm(-1.7, 1.8, 0, 1.6), coins(1.55, .2, 0, 6, .28), coins(1.2, -.5, 0, 2, .24), coin(-1.4, -.4, .06, .25, rx=0), dice(-1.55, .1, 0, .36, '#ff5a7a', '#fff'), map_x(1.5, 2.2), gem(-.9, -.75, .14, .18, '#4cd97b')))
T('custom-dice', '#141a4a', ('#e4475b', '#ffb08a', 'rays', '#ec5a6a'), ('#2f7a5a', 'plain'), dict(yaw=18, fit=(2.6, 2.6), pos=(0, 0, .15), rough=.25),
  lambda: (dice(-1.55, .3, 0, .5, '#fff', '#e4475b', 20), dice(1.55, .5, 0, .55, '#ffd23f', '#2a2438', -25), dice(1.2, -.6, 0, .32, '#4aa8ff', '#fff', 40), star(-1.4, 1.6, 2.8, .26, '#fff'), star(1.5, 1.6, 2.9, .22, '#ffe08a')))
T('miniature-base', '#5a1010', ('#2a1238', '#ff5a3d', 'halo', '#ffb04a'), ('#3a1f33', 'plain'), dict(k=1, yaw=10, pitch=26, fit=(3.2, 1.7), pos=(0, 0, .05), rough=.35),
  lambda: (knight_mini(), volcano(-1.6, 3.6, 0, 1.0), volcano(1.7, 4.0, 0, 1.2), flame(-1.6, .3, 0, .45), flame(1.65, .4, 0, .5)), light=dict(rim='#ff7a3d'))
T('hex-terrain-tile', '#1f4a5a', ('#ffb86b', '#ffeabf', 'plain'), ('#3fb0e0', 'water'), dict(k=2, yaw=16, pitch=14, fit=(3.3, 2.0), pos=(0, 0, .3)),
  lambda: (hexes(), sail(1.5, -.2, .1, .45), sail(-1.5, 1.6, .1, .4, '#8a5bff'), sun(1.2, 5.5, 3.4, .6, '#fff0a0'), cloud(-1.0, 5, 3.2, .4)))
T('card-deck-box', '#2a1458', ('#1f6b4a', '#8fe0a8', 'diamonds', '#287a56'), ('#2f8f5f', 'plain'), dict(yaw=26, fit=(2.2, 2.75)),
  lambda: (card(-1.4, .5, .8, '#e4475b', 'heart', -16), card(-1.6, .9, .85, '#2a2438', 'diamond', -30), card(1.5, .6, .8, '#e4475b', 'diamond', 14), coins(1.35, -.4, 0, 4, .24, '#ff5a7a'), coins(1.65, 0, 0, 6, .24, '#4aa8ff')))
T('game-pawn', '#1a3f6b', ('#ffcf5b', '#fff2c0', 'checks', '#ffd878'), ('#ff8a5b', 'boardpath', '#ffe0a8'), dict(k=1, yaw=8, fit=(3.1, 2.1)),
  lambda: (dice(1.45, -.5, 0, .42), dice(-1.5, -.4, 0, .36, '#e4475b', '#fff', -20), card(-1.4, 1.8, 1.4, '#4aa8ff', 'star', -12), card(1.4, 1.8, 1.5, '#4cd97b', 'star', 12)))
T('spinner-dial', '#5a1a5a', ('#36c5e0', '#d0f8f5', 'halo', '#ffffff'), ('#ffb0c8',), dict(k=1, yaw=0, pitch=72, fit=(2.8, 2.7), pos=(0, 0, .1)),
  lambda: (arrow_ring(0, .4, 1.4, 1.75, '#ff7f5b', 90), dice(-1.6, -.1, 0, .36, '#ffd23f'), meeple(1.55, .1, 0, .6, '#8a5bff'), confetti(14)))
T('chess-set', '#2a2030', ('#4a5bb8', '#c8d0ff', 'plain'), ('#f7ead2', 'checker', '#4a3550'), dict(k=2, yaw=-24, fit=(2.3, 2.85), pos=(0, 0, 0)),
  lambda: (model('chess-set', 1, 0, 2.6, 0, 3.8, 0), moonlet()))
T('character-standee', '#0f4a3f', ('#ff9a4a', '#ffe39a', 'plain'), ('#7a5bb8', 'plain'), dict(k=1, yaw=10, fit=(2.7, 2.75)),
  lambda: (castle(0, 4.4, 0, 1.3), pine(-1.7, 2.2, 0, 1.0, '#3f7a8a'), pine(1.75, 2.4, 0, 1.1, '#3f7a8a'), flame(-1.5, .2, 0, .45), dice(1.5, -.2, 0, .4, '#4ad0c0', '#fff')))
T('character-creator', '#1f2a6b', ('#7a5bff', '#ffc0e8', 'halo', '#fff4b8'), ('#5fc48a', 'bumps', '#52b67d'), dict(k=1, yaw=14, fit=(2.4, 2.85)),
  lambda: (potion(-1.5, .2), potion(1.5, .4, 0, .5, '#4ad0ff'), crystal(1.7, 1.2, 0, .7, '#b7a6ff'), mushroom(-1.7, 1.2, 0, .6, '#4a8bff'), fairy_dust(), bolt(1.45, 1.4, 2.7, .35, '#ffe04a', 15)))
# ---------------- Play Food ----------------
T('berry-patch', '#7a1020', ('#a8e8c8', '#f4ffe0', 'gingham', '#8fdcb4'), ('#ffe6ea',), dict(k=0, yaw=10, fit=(2.4, 2.7)),
  lambda: (berry(-1.5, .4, .32, .42), berry(-1.3, -.4, .24, .3, '#7a4ad0'), strawberry(1.55, .6, 0, .5), berry(1.3, -.5, .25, .32), flower(1.75, 1.6, 0, .8, '#fff'), leaf(-1.65, 1.4, 1.3, .7, '#3f9d56', -25)))
T('donut-shop', '#7a1f4f', ('#7a5bff', '#ffc0e0', 'stripes', '#8a6eff'), ('#fff0f6', 'checker', '#ff8fbf'), dict(k=1, yaw=0, pitch=66, fit=(2.9, 2.6), pos=(0, 0, .12)),
  lambda: (awning(('#ff5a9a', '#fff')), cup(1.6, 1.0, 0, .75, '#ffe27a'), sprinkles(26), donut(-1.65, .9, 0, .45, '#7a4526')))
T('pizza-party', '#6b1a10', ('#2fa86b', '#c8f0b8', 'plain'), ('#c98a50', 'planks', '#bd7e45'), dict(k=2, yaw=0, pitch=74, fit=(2.7, 2.7), pos=(0, 0, .1)),
  lambda: (tomato(-1.5, .2, .35), tomato(1.55, .5, .4, .42), basil(1.35, -.5), basil(-1.2, -.6), cheese(-1.55, 1.3), oven(0, 3.4)))
T('sushi-bar', '#5a1a24', ('#ff5a5f', '#ffb0a0', 'scales', '#ff6e72'), ('#f0d0a0', 'planks', '#e6c491'), dict(k=0, yaw=18, fit=(2.9, 2.3), pos=(0, 0, .18)),
  lambda: (box(0, 0, 0, 3.0, 1.6, .18, '#2a2438', .05), chopsticks(), lantern(-1.35, 1.8, 3.0, .45), lantern(1.4, 1.8, 3.1, .45), soy(1.6, 1.0)))
T('burger-stacker', '#5a240a', ('#ffb52e', '#ffe59a', 'rays', '#ffc34f'), ('#e4475b', 'checker', '#ffffff'), dict(k=0, yaw=14, fit=(2.9, 2.5)),
  lambda: (fries(1.55, 1.0), soda(-1.6, 1.1), tomato(-1.4, -.4, .22, .25)))
T('ice-cream-parlor', '#6b2050', ('#6fd6f5', '#fff0f8', 'dots', '#8be0f8'), ('#ffb8d0', 'bumps', '#ffc6da'), dict(yaw=12, fit=(2.2, 3.05)),
  lambda: (cone_ice(-1.5, .7, .1, .8, '#a8f0c8'), cone_ice(1.55, .8, .1, .85, '#8a5a3a'), cherry(1.35, -.4), sprinkles(24), sun(1.2, 5.5, 3.3, .55)))
T('taco-builder', '#5a3a08', ('#ff6f5b', '#ffd98a', 'zigzag', '#ff8468'), ('#36b8a8',), dict(yaw=16, fit=(3.1, 2.4)),
  lambda: (cactus(1.7, 1.5, 0, 1.2), pepper(-1.5, .4), citrus(1.4, -.4, .25, .3, '#8fd14f', 15), sombrero(-1.5, 1.9), bunting(3.4, 2.2, ('#ffd93d', '#4ad0c0', '#ff5a8a'), .2)))
T('cookie-jar', '#4a2a5a', ('#ffd6a8', '#fff4e6', 'plain'), ('#d8b8ff',), dict(k=1, yaw=12, fit=(2.1, 2.7), pos=(0, 0, .12)),
  lambda: (dish(0, 0, 0, 1.4, '#fff', '#ffb0d0'), cup(1.6, 1.0, 0, .7, '#8fd8ff'), macaron(-1.5, .5, 0, .4, '#ff9ecb'), macaron(-1.5, .5, .42, .4, '#a8f0c8'), tower(1.6, 3.8, 0, .9, 2.0, '#ffc0d8', '#b388ff'), eiffel(-1.2, 4.2)))
T('fruit-slices', '#7a1424', ('#ffe04a', '#fff8c0', 'sunbeams', '#ffd21f'), ('#4ac8e8', 'water'), dict(k=1, yaw=0, pitch=80, roll=8, fit=(2.7, 2.95), pos=(0, 0, .0)),
  lambda: (citrus(-1.5, .8, 2.5, .48, '#ff9f2e'), citrus(1.6, .8, 2.3, .4, '#8fd14f', 12), citrus(1.5, .5, .5, .42, '#ff7f9f'), citrus(-1.5, .5, .5, .45, '#ffd23f', 10)))
T('bakery-bread', '#6b3a10', ('#8fc9f0', '#fff3d6', 'gingham', '#a3d3f3'), ('#b87a48', 'planks', '#ad7040'), dict(yaw=10, pitch=80, fit=(2.6, 2.6), pos=(0, 0, .05)),
  lambda: (jam(1.6, .7), butter(-1.5, .4), wheat(-1.75, 1.6), rolling_pin(.2, 2.2, .3, '#e0a868'), egg(1.35, -.4, 0, .26, '#fff3e0', '#fff3e0')))
# ---------------- The Workshop tile in the middle of the map (tools/tile-art/render.py ... workshop --size 1024) ----------------
T('workshop', '#101c4a', ('#2b4bd0', '#8fc4ff', 'grid', '#5a86ec'), ('#ffd9a0', 'planks', '#f7cd90'), None,
  lambda: (printer(0, .9, 0, 1.0), ball(0, .85, .72, .32, '#4ad0c0'), box(0, .85, .4, .7, .7, .3, '#4ad0c0', .04),
           box(-1.45, -.35, 0, .62, .62, .62, '#ffd23f', .06, 25), cyl(1.5, -.2, 0, .4, .8, '#ff5a7a', .02), ring(.95, -.85, .13, .28, .12, '#8a5bff'), ball(-.75, -.85, .26, .26, '#4cd97b', rough=.2), gizmo(-1.45, -.35, .62, .62),
           pencil(1.65, .8, .1, 1.1, '#ffd23f', 14), gear(-1.6, 2.6, 2.7, .5, '#ff8fb8', 12), star(1.55, 2.4, 3.0, .32, '#ffe04a', 10), tome(-1.75, .9, 0, .26, 1.2, '#ff5a7a'), tome(-1.47, .9, 0, .22, 1.0, '#8a5bff')))
SCENES['workshop']['sub'] = None
