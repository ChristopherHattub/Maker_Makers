# Homepage tiles

Every homepage tile is a small diorama rendered in Blender (Cycles): the generator's own model, standing in a scene made for it (its own backdrop, floor, props and colours). There is one scene per generator, and one for the Workshop tile. The tiles are still pictures; the spinning holograms they replaced (2026-12-25) are gone.

How a tile should look is in the [style guide](tile-style-guide.md). Read it before you write a scene.

| File | What it is |
| --- | --- |
| `tools/tile-art/scenes.py` | One `T(...)` entry per generator, in groups: name plate colour, backdrop, floor, how the model stands, props |
| `tools/tile-art/kit.py` | The stage: camera, lights, backdrop patterns, floors, the model loader and the basic props |
| `tools/tile-art/props.py` | More props (about 150) |
| `tools/tile-art/picks.json` | Which looks (preset labels) to capture besides the default. `k=1` in a scene is the first one listed, `k=0` the default |
| `tools/tile-art/capture.mjs` | Opens the generator pages and saves their painted models |
| `tools/tile-art/render.py` | Renders scenes to PNG |
| `tools/tile-art/tips.py` | Not a tile: the tip pictures of the printing guides page, on the same stage |
| `scripts/build-tiles.py` | PNG to `assets/thumbnails/tiles/<id>.webp` (256 px) and `tiles/large/<id>.webp` (512 px, Workshop 1024 px), and `js/tile-colors.js` |

`<id>` is the basename of the generator's `thumbnailUrl`.

## Add or redo a tile

```
npm install --no-save playwright
pip install bpy numpy pillow
node scripts/dev-server.mjs --port 5185 &
node tools/tile-art/capture.mjs /tmp/tile-geo spider
TILE_GEO=/tmp/tile-geo python3 tools/tile-art/render.py /tmp/tiles spider
python3 scripts/build-tiles.py /tmp/tiles
```

Leave the id out to do all of them (about 15 seconds a tile on four cores; `TILE_THREADS` sets the cores of one process). The Workshop tile needs no capture: `render.py /tmp/tiles workshop --size 1024`. Commit both `.webp` files and `js/tile-colors.js`. The dev server reloads open pages when a file changes, so do not edit the repo during a capture.

A new generator needs a `T(...)` entry; until it has a render its tile shows the SVG thumbnail.

## Writing a scene

- x goes right, y away from the camera, z up. The model stands at the origin; the camera sees about 3.85 x 3.85 units there. The top edge of the picture is at z = 2.97 at every depth. Props in the sky are squeezed below it.
- The name plate covers the bottom fifth, so nothing important goes in front of y = -0.8.
- Model about 2.4 to 3.4 wide. It has to read at 128 px: contrast between model and backdrop matters more than detail.
- Flat models (plaques, hearts, coasters) are stood up with `pitch` 60 to 80 and a little `roll`.
- Two to five props that say what the thing is for. Keep them at x beyond 1.3 or behind the model, and do not reuse a neighbour's scene.

## On the page

`regionHTML` in `js/worldmap.js` writes an `<img>` (lazy) and the name on a plate in the tile's `--cap` colour from `js/tile-colors.js`. `worldSharpen` swaps the tiles in view to the large picture, after decoding it, when the zoom and screen need more than 256 px. Hover and focus only lift the card (CSS). The Workshop's Generators cards use the small picture too.
