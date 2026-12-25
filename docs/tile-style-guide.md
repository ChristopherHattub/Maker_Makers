# Homepage tile style guide

How every homepage tile should look, now and in future. For the files and commands see [homepage-tiles.md](homepage-tiles.md).

![All tiles](images/homepage-tiles.jpg)

## The look in one line

**A bright toy diorama: the generator's real model, big and in full colour, in a small world that says what it is for.**

It should feel like a photo of vinyl toys on a small stage: soft light, rounded edges, matte to satin plastic, saturated colours, friendly faces.

## Always

1. **Rendered in Blender** (Cycles) with the stage in `tools/tile-art/`. No drawn icons, screenshots, stock art or AI pictures.
2. **The real model is the hero.** It comes from `capture.mjs`, so the tile shows what people can print. Props may be invented, the model may not.
3. **One scene per generator.** No two tiles share the same backdrop, colours and props together. Two tiles in one group must differ at a glance.
4. **A still picture.** No spinning, video or holograms. On the page the only motion is the lift on hover.
5. **No words in the scene**, except text that is on the model itself. The page writes the name on the plate.
6. **No brands, logos or characters that belong to someone else**, in props either.

## Composition

| Rule | Value |
| --- | --- |
| Picture | Square; camera, lens and light come from the kit and stay the same on every tile |
| Model size | 2.4 to 3.4 units wide, up to about 2.8 high, of the 3.85 the camera sees |
| Bottom fifth | Covered by the name plate: floor only |
| Horizon | Where the floor meets the backdrop, just above the middle, the same on all tiles |
| Angle | Turned 8 to 30 degrees. Face the camera (0) only for flat things |
| Flat models | Stood up with `pitch` 60 to 80, often with a little `roll` |
| Props | Two to five kinds, at the sides (x beyond 1.3) or behind, smaller than the model. Never over a face |
| Sky | One or two things at most (sun, moon, clouds), plus light scatter such as stars or confetti |

Show the model **as it is used**, not as it lies on the print bed: put the lid on the pie, light the lantern, fill the bowl. Hide print-only parts such as stands and shims (`hide`), and move loose parts together (`move`). A model should stand on something or clearly float on purpose.

## Colour

- **Contrast first.** The model must stand out from its backdrop in hue or in lightness. An orange cat gets a teal sky or a pale wall, not a brown one.
- **Backdrop**: two colours that fade from the top to the horizon, plus at most one quiet pattern close to the top colour.
- **Floor**: one clear colour that differs from the backdrop.
- **Three or four main hues** in a tile. Repeat one of the model's colours in a prop.
- **Avoid** grey, plain black and muddy brown as the main colour. Night scenes are deep blue or purple with a warm glow.
- **Name plate** (`cap`): a dark, saturated colour from the scene, with white text. Contrast at least 7:1 (all current plates pass).

## Mood by group

These keep a group together. Vary the scene inside them.

| Group | Setting | Colours |
| --- | --- | --- |
| Halloween | Night, moon, pumpkins, candles | Purple and deep blue with orange or slime green |
| Christmas | Snow, gifts, candy canes, cosy room | Red, green, ice blue |
| Hanukkah | Coins, stars, doughnuts | Blue, white, gold |
| Easter and spring | Meadow, flowers, rainbow | Pastels on fresh green |
| Thanksgiving and fall | Harvest table, leaves | Orange, wine red, wheat |
| Valentine's | Roses, hearts, sweets | Pink and red |
| St. Patrick's | Clovers, gold, rainbow | Greens with gold |
| July 4 and New Year | Fireworks, city, stars | Navy with bright accents |
| Birthdays and party | Balloons, bunting, confetti | Candy colours |
| Animals and articulated animals | Where the animal lives, or a playful story | Nature colours, opposite to the animal |
| Tabletop | Dice, cards, castles | Felt green, royal purple, torch glow |
| Fidgets and toys | Playroom, circus, space, city | Loud, opposite colours |
| Home, organisers, garden | A room corner with the thing in use | Warm and calm |
| Play food | Diner, picnic, market | Appetising warm colours, checks |

## Material and light

- Matte to satin plastic (`rough` about .4). Metal only for rings, trophies and coins.
- Rounded edges on every prop. No hard, thin or realistic detail, no photo textures.
- One soft key light, a coloured rim and bright shadows come from `light()`. Change them only for night or glow scenes.
- Glow is for things that give light: lamps, moons, lava, a lithophane.

## Making a new tile

1. **Pick the look.** Use the most lovable preset, usually one with a face. If it is not the default, list it in `picks.json`.
2. **Write one sentence**: who or what, where, doing what. "A corgi in the garden by its doghouse." The scene is that sentence and nothing more.
3. **Check the neighbours** in its group and in the picture above, and choose other colours.
4. **Write the `T(...)` entry**, reusing props from `kit.py` and `props.py`. New props go in `props.py`, built from simple rounded shapes.
5. **Render and check** (list below), then build and commit as in [homepage-tiles.md](homepage-tiles.md).
6. **Update** `images/homepage-tiles.jpg` when many tiles change.

An example:

```python
T('dog-builder', '#6b3a10', ('#8fe3a8', '#f0ffd8', 'plain'), ('#6fce70', 'bumps', '#5fbf63'), dict(k=1, yaw=22, fit=(2.6, 2.7)),
  lambda: (doghouse(1.45, 2.0), bone(-1.35, -.4, .2, .42, '#fff', 15), ball(1.4, -.4, .27, .27, '#ff5a5f'), fence(-1.3, 2.6, 0, 1.0, 5), cloud(-.9, 5, 3.5, .45), tree(-1.7, 1.8, 0, 1.0)))
```

## Check before you commit

- [ ] At 128 px, and at 40 px on the zoomed-out map, you can still tell what it is.
- [ ] The model is the first thing you see, and its face is clear.
- [ ] Nothing important is under the name plate or cut off at the top or sides.
- [ ] No floating parts, missing pieces, dark cracks or holes, seen at 512 px.
- [ ] It does not look like the tile next to it.
- [ ] The name fits on the plate in two lines and reads well.

## The Workshop tile

The same style at 1024 px: a 3D printer at work with basic shapes and the move arrows round it. It is the only tile without a generator's model, and the only one with a cyan border.
