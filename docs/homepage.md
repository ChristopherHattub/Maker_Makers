# Homepage: the generator map

The home screen is one map. Every group of generators is a coloured **region**, every generator is a **tile** in it, and the Workshop sits in the middle. The map fits the window, so there is nothing to scroll.

## Using it

- **Overview** (what you see on entry): every group is under a translucent cover in its own colour, with its name across it in big letters. Hovering a group clears its cover a little and describes it in the bar.
- **Featured Generators:** the strip of blueprint paper above the map holds tiles that open with one click. The row scrolls sideways when they do not all fit: by wheel, swipe or the arrows at its ends (no arrows on a phone). It slides away while a group is open.
- **Zoom in:** click or tap a group, scroll in on it, or pinch it. Its tiles rearrange to fill the window, all of them in view. Any group still showing at the edge stays covered; clicking it goes straight there.
- **Open a generator:** one click on its tile, once its group is zoomed in. Hovering a tile shows its description in the bar.
- **Zoom back out:** the All groups button, scrolling out, pinching, Esc, a click on the empty space round the map, or the browser's Back button.
- **Coming back from a generator** (browser Back or "Back to Generators") returns to the group it was opened from. Every group has its own address, `#/group/<id>`.
- **Search** lights up the matching tiles under the covers; Enter zooms to the group with the best match.
- **List:** the button next to Rearrange opens every generator as plain links, in one collapsible section per group, with a name filter (`js/generator-list.js`, built from `BUNDLES`).
- **Keyboard:** Tab moves between groups (or between the tiles of the open group), Enter opens, Esc goes back out wherever the focus is (first it closes the List, or clears a typed search).
- The large tile in the middle opens the Workshop ([workshop.md](workshop.md)).

How the tile pictures are made: [homepage-tiles.md](homepage-tiles.md).

## Where the groups sit

`WORLD_PLAN` in `js/worldmap.js` is the map as nested rows and columns of group ids, one plan for wide windows and one for tall ones (phones). Every row and column is shared out by number of tiles, so groups keep their place and their neighbours when generators are added, and the map always fills the window.

- **The year ring** (`YEAR_RING`) is next to the Workshop: the holidays run clockwise like the numbers on a clock, New Year at 12, then Valentine's, St. Patrick's, Easter, Fourth of July at 6, Birthdays (no date of their own, so they fill the gap before autumn), Halloween, Thanksgiving, Hanukkah and Christmas.
- **Outside the ring**, related groups touch: Articulated Animals, Animals and Play Food; Toys, Games, Tabletop and Fidgets; Personalised, Jewellery and Home & Decor; Organisation, Pottery and Garden.
- `MIN_WEIGHT` is the room a very small group still gets (its name has to fit), `WORKSHOP_WEIGHT` the size of the Workshop tile. Inside a region, `regionGrid` picks the columns that make the tiles largest.

## Changing the featured generators

`FEATURED` in `js/programs.js` lists the slot ids, left to right. Any number fits, because the row scrolls. An id that is not on the site is left out.

## Adding to the map

Everything is data in `js/programs.js`; see [generator-registry.md](generator-registry.md).

- **New generator in an existing group:** give it `bundle: '<group id>'`. The map makes room by itself.
- **New group:** add a `BUNDLES` entry (id, name, accent, description) and put its id in `WORLD_PLAN`, in both the landscape and the portrait plan, next to its relatives. A group that no plan names appears at the edge of the map.
- **Reserve space for a future group:** the same, with `planned: true` and no generators.
- **Generators in no group** appear in an automatic "More" group.

## Sorting and rearranging

- **Sort:** groups as they come, with their tiles A to Z, or newest first; or no groups at all (one block, A to Z or newest first), where tiles open with one click and the map pans and zooms freely.
- **Rearrange:** press the button, then drag any tile to a new spot in its group or into another group; press Done to finish. "Reset" forgets the arrangement.
- Both are saved in this browser's `localStorage` (`mm-home-layout`). Nothing is sent anywhere.

## How it is built

- `js/worldmap.js` holds layout, rendering, views, camera and input. The map is a `div` moved with one CSS `transform`.
- **Views:** `worldState.view` is the open group's id or null. `worldGo` changes it together with the address; `worldSetView` applies it (also when the address changes by itself) and `worldHomeCam` is the camera that frames it. Stepping out uses `history.back()` when the group was entered from the map, so zooming in and out leaves no trail of history entries.
- **An open group** gets its own arrangement (`openLayout`): the number of columns that makes its tiles largest in this window, centred, on a panel that may lie over the neighbours. `worldArrangeRegion` glides the tiles there and back.
- **Covers:** `.region-cover` is a button over the tiles. Tiles under a cover are `inert`, so they take no clicks and no focus. `fitName` breaks a name into the lines that let it be biggest and measures it on a canvas.
- **Zooming by scroll or pinch** is continuous, but past a threshold `worldZoomAt` switches the view; the rest of that gesture is ignored (`wheelLock`), and one that stops short springs back (`worldSettled`).
- **Camera cost:** pointer, wheel and key events only update `worldState.cam`; `worldFlush` writes the transform once per frame. The map is its own layer (`will-change`) only while the `moving` class is on, so it is redrawn sharp when it settles.
- **Zoom cost (2026-12-26):** a view change cancels all running glides in one `getAnimations({subtree})` call (one per tile flushed style 40 times); the glides animate only `transform`; while the camera moves a transparent `::after` shield takes the pointer instead of `pointer-events: none` on the canvas (an inherited property that restyled every tile twice per gesture); and the large tile pictures are swapped in four at a time after the camera settles, not all at once.
- **Resizing** lays the map out again when the window's proportions change by more than 4 %.
- **Paint cost:** no `backdrop-filter`, `filter` or blurred shadows per tile. Keep new map visuals to flat colours, gradients, opacity and transform.
- Styles are the "HOMEPAGE WORLD MAP" section of `css/styles.css`.

## Side-panel previews (full colour)

`assets/thumbnails/panel/<id>.webp` were the pictures of the details panel, which went away on 2026-12-25 when tiles began to open with one click. Nothing on the site shows them now, so new generators do not need one. The pictures and their tools (`tools/panel-thumbs.html`, `scripts/build-panel-thumbs.py`, `scripts/panel-thumbs-config.json`) are still in the repo.

## Growing further

Tiles are plain DOM, which is fine for hundreds of generators. If the map reaches many thousands, render only the regions near the camera (the layout data already knows every region's rectangle).
