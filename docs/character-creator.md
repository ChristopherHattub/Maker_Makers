# Character Creator (slot 138)

`programs/character-creator.html`, bundle `tabletop`. A tabletop miniature (about 30 mm tall by default, scalable) customized like a video-game character. Everything is original and generic fantasy; no trademarked designs.

## Tabs

- **Hero**: name (typed or "Roll a name", per-race syllables), race (Human, Elf, Dwarf, Orc, Halfling, Drakeling), class (Fighter, Wizard, Rogue, Cleric, Ranger, Barbarian, Paladin, Bard, Warlock, Druid, Monk, Sorcerer) and a colour row per role (skin, hair, clothes, trousers, cloak, armour, boots and belt, shield). Race and class are chip grids in `mount`; the real parameters are hidden and the chips follow presets via `onFrame`.
- **Pose**: Heroic stand, Battle ready, Lunge, Casting, Sneak, Triumph. Left or right handed (mirrors x).
- **Companion**: none, Wolf, Cat, Raven, Baby dragon, Slime, three poses each.
- **Base**: round, rounded square, hex, octagon; height; ground cover (none, cobblestones, rubble, grass tufts); name plaque with raised lettering on the front.

The sculpt tab is off (`sculpt: false`).

## How it is built

The organic parts are **sculpted**, not stacked. Every piece of skin, hair, clothing, armour, horn and fur (and the whole
companion) is recorded as a signed distance primitive: a superellipsoid (`blob`), a swept tube with elliptic sections
(`tube`, `limb`, `taper`) or a turned profile (`lathe`). The primitives of one colour are blended with a smooth union, so a
shoulder flows into the chest, a thumb into the fist and a brow into the forehead, and each colour is meshed with surface nets
(the narrow-band mesher from the Constellation Gauntlet, `p1c` section of the page) into one closed, smooth shell. A role
array with an `sdf` list (`sdfRole()`) collects primitives instead of triangles; `meshRoles` turns them into triangles.
`SDF_K` sets the blend radius for the next primitives and `SDF_SUB = true` makes them carve (the mouth).

- Distances are lower bounds (scaled by the smallest radius), which keeps the narrow band safe (`BAND = 1.1` block diagonals, `BLK = 2`).
- Short tubes (3 to 6 points) are resampled with Catmull-Rom so radii change smoothly; at a bend each segment runs on just far enough to fill the outside of the bend. Round caps at inner joints made ridges and flat cuts made notches, so neither is used.
- A lathe's axis edge is not a surface (it used to leave a hidden sheet inside turned shapes).
- Pinched vertices from the mesher are split and moved 4 microns into their own fan so a slicer that welds vertices still sees a manifold.
- Held items (blades, shields, staffs, bows) stay polygon meshes with doubled facet counts (`POLY_Q`); blades and shield faces are chamfered (`bevelPrism`), the sword has a fuller.
- Cell size is 0.25 mm for the fine mesh and 0.5 mm for the draft (scaled with the hero's height and the companion's size). About 70k to 130k triangles in all.
- **Draft then fine.** In the page a change first shows a draft (well under a second). The fine mesh (2 to 5 s) is made in a background Web Worker that runs this same page script (created from `document.currentScript`, fonts loaded by `importScripts` from the same site); the page swaps it in when it arrives. The live print check waits for it (`printReady`), and exports always use the fine mesh (`printMeshes`). Without workers the fine mesh is made after a 250 ms pause on the main thread. The sculpted meshes are cached by the parameters that change them, so colours, base and name edits do not re-sculpt.

Detail: fists with a folded thumb, arched brows, almond eyes with upper lids, a small carved smile, a chin, a buckled belt, boots
with turned-down cuffs over separate trousers (their own colour, `legs`), and a cloth fold between the thighs that closes the gap
between the legs in a steep arch.

## Support-free rules

Raised forearms climb at least 55 degrees, elbows tuck against the torso with a gusset, shield, bow and staff reach the base, cape hems reach the ground, hat brims turn up. Chamfers are steeper than 45 degrees.

## Verified and unproven

Defaults and all 13 presets are watertight (`check-generator.mjs` PASS); defaults and seven presets need no supports and the
other six are WARN only (1 to 7 mm², mostly the crotch in wide stances and small chin or snout spots). A sweep of all 432 race,
class and pose combinations (14 Nov, sculpted version) found 62 with overhang ERRORs (8 mm² or more): mostly Orc and Drakeling
bulk in Lunge, Sneak and Triumph, and Elf in Lunge. One combination (Dwarf Sorcerer, Sneaking) was not watertight; a wider blend
radius (0.45 x scale) fixed it and was rechecked, but the full sweep was not re-run after that change. CI checks only defaults and
presets. Nothing has been printed: thin blades, the bow, fists and thumbs, and the 0.3 mm carved mouth are unproven.
