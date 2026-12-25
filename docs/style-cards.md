# Style cards: the v2 Styles tab for the personalised generators

`programs/shared/style-cards.js` builds a **Styles** tab (the first tab) made of rows of square picture cards, in the same look as the tabletop and flexi Dress Up menus (`.mm-dress-*` classes in `generator.css`; a long row scrolls sideways showing about 3.5 cards). The Parametric tab keeps only sliders. Nothing animates while editing.

Used by **Name Keychain** (slot 11), **Text Generator** (101) and **Stamp Maker** (115), which keep their own geometry and just swap the old dropdown tab for the cards.

## How a page uses it

The page loads the script in `<head>` (after OrbitControls) and calls `window.MMCards.tab({ id, label, hint, head, looks, rows, surprise })`, then puts the returned `.tab` in `cfg.tabs` with `tabsFirst: true`.

- `head(container, api)`: the text boxes above the cards.
- `looks` and `rows[].items`: `{ label, apply(api), active(), pic() }`. `rows[].show()` hides a row (for example, tracing options only in Tracing mode).
- `pic()` returns the page's own `build()` result with that one choice swapped in (the page keeps `state` private, so it saves, overrides and restores it). Cards therefore show the visitor's own text. The picture is drawn with a small WebGL renderer, one card at a time, and kept as a data URL. No pictures are shipped.
- Call `cards.refresh()` after the text changes (it waits 600 ms); rows that appear later (for example after picking Stencil) are drawn when they show.

The checker scripts (`check-mesh.mjs`) and the standalone-download code in `js/app.js` treat `shared/style-cards.js` like the font scripts.

## Rules

- Keep slider-only options in Parametric: give a parameter no `tab:` field.
- Stamp Maker cards draw the stamp reading normally; only the Mirroring cards show it mirrored.
- The tabletop generators have their own, older copy of this idea (`tools/tabletop-v2/style-tab.js`, with pre-drawn card sheets).
