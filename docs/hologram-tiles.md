# Hologram hover tiles

The homepage shows each generator as a tile (shared base tile, label and slot number as text) with a
hologram of the generator's real 3D model that pops out and spins on hover. The holograms are rendered from the
generators themselves, so a new or changed generator only needs a re-render.

Memory aid for new generators: every new generator needs a hologram (poster + atlas + manifest entry), or its tile falls back to the SVG thumbnail. Gemini sheets are no longer used ([sprite-sheet-skill.md](sprite-sheet-skill.md)). Some tiles are still weak (thin, flat or low-contrast models); retune with `scripts/hologram-config.json` and re-render that one generator.

## Re-render everything (or one generator)

```
git pull origin main
# render in a real browser; the page needs WebGL
node scripts/dev-server.mjs --port 5185 &
node scripts/receive-render.mjs --out /tmp/holo &
# open in a browser (it renders and uploads each atlas):
#   http://localhost:5185/tools/hologram.html?gen=all&save=1          all generators in js/programs.js
#   http://localhost:5185/tools/hologram.html?gen=spider&save=1       one generator (thumbnail id)
#   add &port=5232 (and run receive-render.mjs --port 5232) if :5190 is already taken
python3 scripts/build-holo.py /tmp/holo
```

`build-holo.py` writes `assets/thumbnails/sprites/holo-<id>.webp` plus a 192 px still of frame 0, `poster-<id>.webp`
(~10 KB), and updates `manifest-v2.json`. Commit all three. `python3 scripts/build-holo.py --posters` backfills posters
for atlases already in the manifest. Atlases and posters are saved at WebP quality 70 / alpha 60 (about half the bytes of the old 80 / 80, no visible change at tile size); keep those settings for new renders. The Workshop's Generators cards use the poster only and never fetch an atlas.

## Loading

The homepage shows each tile's poster first and only fetches and decodes the ~300 KB atlas (8 MB decoded) when the
tile is hovered, focused or tapped. While the browser is idle it also fetches (bytes only, nothing decoded) the atlases
of the 6 on-screen tiles nearest the middle of the view, at most 24 per page load; this is skipped under Data Saver /
2g and with reduced motion. A tile whose manifest entry has no `poster` loads its atlas immediately, as before. Tiles
with a hologram don't fetch their SVG thumbnail at all.

Playback keeps the cost flat however many tiles exist (`js/worldmap.js`, `hoverLoad` and `holoTick`):

- The atlas replaces the poster only after `img.decode()` resolves, so the first spin frame never stalls the main thread.
- At most 3 tiles (1 on touch devices, which drop it as soon as the tile settles) keep an atlas swapped in; the oldest
  one that is not animating goes back to its poster. Decoding all on-screen atlases used to take about 450 MB and
  caused repeated multi-frame stalls.
- One shared `requestAnimationFrame` loop steps every tile that is popping out or turning, and it stops when none are.
  When a new hover would make more than 3 animate at once, tiles still turning back to rest snap home. A tile only gets
  `will-change: transform` (class `.on`) while it is animating. Style writes are skipped when unchanged.

- `<id>` is the basename of the generator's `thumbnailUrl` (for example `ghost-builder`).
- The upload port defaults to 5190. If it is taken, add `&port=<n>` to the render URL and run `receive-render.mjs --port <n>`.
- `build-holo.py` needs Python 3 with Pillow.
- Each atlas is 6 x 4 cells of 288 px: 24 frames, 15° apart, a full clockwise turn with no mirroring. The homepage plays it at 20 fps while the tile is hovered or focused.

## Tuning

- `scripts/hologram-config.json`, keyed by thumbnail id: `hue` (degrees, 185 = cyan, 28 = orange), `stand` (force a flat
  model upright, default auto), `yaw0` (start angle), `fill` (how much of the cell the model fills, default 0.8),
  `skipRender` (leave a tile alone), `hide` (part names left out of the render, e.g. loose strips lying beside the model),
  `query` (added to the page address, for a page that starts empty: the Trophy Maker's `start=grand`), `sat`/`light` (colour saturation/lightness; `sat: 0` = white),
  `dark: true` (black model: part-transparent near-black body with scanlines, light rim and edge glow; `darka` URL param sets body opacity, default 0.62). Every tile has a thematic `hue`/`sat`/`light`.
- `edge`/`wire`/`body` in the config override the line and body strength for one model. Use low values for very detailed models (e.g. the brick Dice Tower), which otherwise glow solid white.
- Look parameters on the render URL: `wire`, `edge`, `body`, `glow`, `angle`, `frames`, `ss` (see `tools/hologram.html`).
- Every tile currently uses the one shared `base-tile.webp` (`rims` in the manifest is empty). Per-section rim colours
  would come from `scripts/sprite-tints.json` `_rims`, built by the older `scripts/build-hover-sheets.py`.

The older Gemini-drawn frames ([sprite-sheet-skill.md](sprite-sheet-skill.md), now retired) are kept under `gemini` in the manifest for the first generators; add `?gemini` to the homepage URL to see them.
Flat models (snowflake, plaques, cards) are stood upright automatically so the spin shows their face.
