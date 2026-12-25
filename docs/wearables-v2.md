# Wearables v2: Pin Maker, Sunglasses Maker

Slots [103](pin-maker.md) and [154](sunglasses-maker.md). (The [Clog Faceplate Maker](clog-faceplate-maker.md) was part of this kit and now has [its own](clog-v2.md).) Rebuilt in place on 2026-12-25: a Styles tab of picture cards first (looks, then one row per option), full colour everywhere, the sliders in the second tab.

**Status:** nothing is printed. Every look, option, slider end and 40 random mixes per page are watertight and pass the print check without supports.

## Files

The pages in `programs/` are edited by hand (no build step).

| File | Role |
| --- | --- |
| `programs/shared/parts-cute.js` | `window.Cute`: flat shapes as distance functions (`circle`, `heart`, `star`, `text`, `or`, `cut`, `blend`, `grow`...), `puff()` which turns one into a watertight solid with a soft top edge, and `page()` which builds the Styles tab, the presets and the config. |
| `programs/shared/parts-critters.js` | `window.MMCritters`: the 30 pin characters, faces, extras (bow, crown, hats), edges, patterns, words and colour themes. Used by the Pin Maker. |
| `tools/wearables-v2/sweep.mjs` | Print check on every option, slider end and random mix. |
| `tools/wearables-v2/fit.mjs` | Swings the sunglasses arms through their hinges and measures the gaps. |

The names start with `parts-` because `check-mesh.mjs` only loads page scripts called `fonts-`, `parts-` or `models-`.

## Rules learned

- A union of distance functions has false zero lines inside it. Pass it through `Cute.field()` before growing or shrinking it, or raised layers get pits.
- Solids that sit on each other must overlap by about 0.1 mm. Two that share a plane give non-manifold edges.
- `printCheckOptions.bedGap` (mm): roofs this close to the bed count as bridges. For shallow pockets in the back of a flat plate, which are held on every side.
- `flatView: true` in a page's config makes the first camera look down on the face.

## Checks

```
node scripts/ci/check-generator.mjs pin-maker                 # every look
node tools/wearables-v2/sweep.mjs pin-maker --shard 1/2       # options, slider ends, random mixes
node tools/wearables-v2/fit.mjs                               # sunglasses hinges
```

## Pictures

After changing a default, render the [hologram tile](hologram-tiles.md) and the [side-panel picture](homepage.md#side-panel-previews-full-colour) again. The style cards draw themselves from the real model. The SVG thumbnails still show the first versions; they are only the fallback.
