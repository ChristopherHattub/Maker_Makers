# Maker Makers Documentation

Agents: start at [../CLAUDE.md](../CLAUDE.md).

Maker Makers is a static website with three jobs:

1. **Generator showcase.** A pannable, zoomable world map of grouped generator tiles (each a Blender scene, packed around a central Workshop tile, plus placeholder groups for future generators). Each parametric generator is a standalone HTML page that exports STL and colored OBJ.
2. **Workshop.** A free-range 3D editor for combining shapes, generator models and imported STLs.
3. **Public printer radar.** A free, keyless map of public 3D printers across the United States, searchable by ZIP code, town or state (no location request).

There is no build step and no dependencies. The site is plain HTML, CSS and JavaScript.

## Contents

| Document | What it covers |
| --- | --- |
| [architecture.md](architecture.md) | How the page, scripts and screens fit together, state, and external services |
| [file-structure.md](file-structure.md) | Every file in the repo and what it is for |
| [generator-registry.md](generator-registry.md) | The `PROGRAMS` slot registry, the generator contract, and how to add a generator |
| [slot-registry.md](slot-registry.md) | Every built slot, reserved ranges and groups |
| [generator-styling.md](generator-styling.md) | The shared generator engine: layout, config fields, build() output, Parametric / Sculpt / Color / Print tabs, print check, exports, and the visual rules |
| [assembly-steps.md](assembly-steps.md) | The "Additional Materials and Assembly" section on the Print tab: step cards, their animations and safety notes, and how to add them |
| [sculpt-mode.md](sculpt-mode.md) | The Sculpt tab: moving, turning, deleting and adding pieces, the brushes, and how the animals become one clay skin |
| [animals-v2.md](animals-v2.md) | The sixteen solid dress-up animals (slots 76-79, 82-90, 124, 129, 132): kit, build script, checks, pictures |
| [animals.md](animals.md) | The first animal kit, now only behind the archived Articulated Snake (80) and Articulated Fish (81) |
| [bear-builder.md](bear-builder.md) | The Bear Builder (slot 124) |
| [flexi-creatures.md](flexi-creatures.md) | The ball-joint kit under Articulated Snake and Articulated Fish: clearance rules and the check script (the ten creatures it was made for, slots 91-100, are removed) |
| [fox-wolf.md](fox-wolf.md) | Fox & Wolf (slot 127), v2: animals, poses, the leaning howl |
| [food-v2.md](food-v2.md) | The ten Play Food generators (slots 141-150): files, shared faces, hats and plates, printing rules and checks |
| [workshop.md](workshop.md) | The Workshop 3D editor and the `?embed=workshop` generator hook |
| [spinner-ring.md](spinner-ring.md) | The Spinner Ring (slot 46): history of the failed prints and the V rib mechanism |
| [pin-maker.md](pin-maker.md) | The Pin Maker (slot 103): characters, picture tracing in the browser, draw and stamps, backs |
| [crab-lobster.md](crab-lobster.md) | The Crab & Lobster (slot 132) |
| [audio-box-figure.md](audio-box-figure.md) | The Audio Box Figure (slot 160): how the sculpted characters stay support-free, accessories, base and pockets (open or sealed), community-sourced dimensions (unverified), print notes. |
| [accordion-lampshade.md](accordion-lampshade.md) | The Accordion Lampshade (slot 139): vase-mode pleated shade, spider peg fit, finials, print plates and slicer settings, print-test notes. |
| [bird-house.md](bird-house.md) | The Bird House (slot 123): the building game, its Blender parts, how the pieces click together, check results. |
| [cryptex-puzzle-box.md](cryptex-puzzle-box.md) | The Cryptex Puzzle Box (slot 151): ring and cap lock mechanism, secret word, letters, print-test notes. |
| [lithophane-maker.md](lithophane-maker.md) | The Lithophane Maker (slot 152): forms, print orientations, picture to thickness, support-free slope limit, print-test notes. |
| [cookie-cutter.md](cookie-cutter.md) | The Cookie Cutter Maker (slot 153): shapes, distance-field outlines, ring-solid cutter, handle, press stamp, print-test notes. |
| [sunglasses-maker.md](sunglasses-maker.md) | The Sunglasses Maker (slot 154): lens styles, upside-down print, print-in-place pin hinge, fold order, print-test notes. |
| [mandala-coaster.md](mandala-coaster.md) | The Mandala Coaster (slot 135): rings of petals with rotational symmetry, relief or cut-through look, ornament loop, check notes. |
| [bunny-sitter.md](bunny-sitter.md) | The Bunny & Hare Sitter (slot 126), v2: animals, poses, ears, treats |
| [bat-builder.md](bat-builder.md) | The Bat Builder (slot 128), v2: support-free standing wings, the hanging branch |
| [spirograph-plate.md](spirograph-plate.md) | The Spirograph Art Plate (slot 134): gear ratios, nested lines, outlines, hanging hole, the manifold rules for the curve ribbons. |
| [peacock-flamingo.md](peacock-flamingo.md) | The Peacock & Flamingo (slot 133), v2: the fan plate, eye spots, flamingo legs and beak |
| [frog-toad.md](frog-toad.md) | The Frog & Toad (slot 125), v2: kinds, poses, stands, the fly and the long tongue |
| [wearables-v2.md](wearables-v2.md) | Shared files, rules and checks of the Pin Maker and Sunglasses Maker |
| [cosmic-gem-gauntlet-2.md](cosmic-gem-gauntlet-2.md) | The Cosmic Gem Gauntlet 2.0 (slot 140): wearable gauntlet with 11 print-in-place hinges, two styles, option buttons, cuff, gems, print heights, support-free rules, check results. |
| [bird-feeder.md](bird-feeder.md) | The Bird Feeder (slot 123): tray, posts, hopper with arched ports and cone roof kit, hanging, print layout, check notes. |
| [bee-beetle-bugs.md](bee-beetle-bugs.md) | The Bee & Beetle Bugs (slot 129): lofted body with a 40 degree belly chamfer, wing styles, antennae, legs, patterns, check results. |
| [mangle-walker.md](mangle-walker.md) | The Mangle Rack Walker (slot 137): racetrack rack and crank gear, guide grooves, tooth geometry, mesh simulation, print notes. |
| [marble-run.md](marble-run.md) | The Marble Run (slot 109): zigzag tower layout, support-free track profile, the ball simulation |
| [food-tower.md](food-tower.md) | The Food Tower (slot 200): stacking game, Rapier physics, the foods, how undersides slope to print without supports |
| [prop-maker.md](prop-maker.md) | The Prop Maker (slot 203): 87 props from Blender parts, how to add one, and the Items tab of the Workshop |
| [racetrack-builder.md](racetrack-builder.md) | The Racetrack Builder (slot 202): track pieces, loop closer, driving game, parts list, Blender models |
| [monster-mixer.md](monster-mixer.md) | The Monster Mixer (slot 201): catching game, the 106 monster parts, how a monster is stored and melted into one printable figure |
| [nutcracker.md](nutcracker.md) | The Nutcracker (slot 108): print-in-place jaw (quarter disc in a concentric bowl on diamond pins), hats, tolerance, how it was checked. |
| [stamp-maker.md](stamp-maker.md) | The Stamp Maker (slot 115): mirrored relief text and icons on a plate with a one-piece tapered grip, layouts, icon list |
| [gravity-walker.md](gravity-walker.md) | The Gravity Walker (slot 122): a ramp-walking toy with print-in-place rear legs, the walking simulation and how to retune it |
| [vehicle-maker.md](vehicle-maker.md) | The Vehicle Generator (slot 105, v2 of the Sedan Maker): six rolling vehicle types, round print-in-place tires, snap-off print shim, part variants, Garage menu |
| [kalimba-maker.md](kalimba-maker.md) | The Kalimba Maker (slot 120): tines cut into the board and tuned from beam theory, support-free roof, print pose vs shown pose |
| [fidget-spinner.md](fidget-spinner.md) | The first Fidget Spinner engine, still used by the Hanukkah Fidgets (slot 159) |
| [hanukkah.md](hanukkah.md) | The six Hanukkah generators (slots 155-159 and 161): dreidel, menorah, gelt chain, gear toy, fidget spinner, infinity cube |
| [trophy-maker.md](trophy-maker.md) | The Trophy Maker (slot 165): building table, Blender parts, strength check, ready-made trophies, how to rebuild it |
| [item-clicker.md](item-clicker.md) | The Item Clicker (slot 163): twelve clickers on an MX-style switch, CAD mechanism, drag-and-drop fidget pieces, arcade menu, how to rebuild it |
| [modular-shelf.md](modular-shelf.md) | The Modular Wall Shelf (slot 164): 1x1 piece grid, drag-and-drop Sections tab, zoom decorating, colours, print orientation |
| [flexi-v2.md](flexi-v2.md) | Dress-up articulated animals (slots 166-188: chick, octopus, penguin, dragon, scorpion, snake, cat, crocodile, dog, lion, monkey, seahorse, fish, five birds, whale, four bugs): the shape kit, joints, wardrobe, reactions and checks |
| [home-v2.md](home-v2.md) | The seven Home & Decor generators: source files in `tools/home-v2/`, rules, checks and pictures |
| [craft-v2.md](craft-v2.md) | The six Art & Craft generators (pottery, planter, spirograph, mandala, lithophane, cookie cutter): source files in `tools/craft-v2/`, rules, checks and what is unproven |
| [tabletop-v2.md](tabletop-v2.md) | The nine tabletop generators in slots 67-75: source files in `tools/tabletop-v2/`, rules, checks and pictures |
| [style-cards.md](style-cards.md) | The picture-card Styles tab of the Name Keychain, Text Generator and Stamp Maker |
| [organize-v2.md](organize-v2.md) | The seven organizers (tray, caddy, cable organizer, paper towel holder, headphone stand, battery dispenser, pet bowl): source files in `tools/organize-v2/`, the function test, rules |
| [fidgets-v2.md](fidgets-v2.md) | The ten fidget and clicker generators (slots 10, 12, 44-50, 114): source files in `tools/fidgets-v2/`, the moving-parts check, switch fit |
| [toys-v2.md](toys-v2.md) | Eleven toys and games (slots 106, 109, 110, 120-122, 130, 137, 138, 151, 160): source files in `tools/toys-v2/`, rules and checks |
| [zoetrope.md](zoetrope.md) | The Zoetrope (slot 121): slotted drum on a print-in-place pin, picture strip pieces, the four picture sets, how to add one |
| [wall-panel.md](wall-panel.md) | The Wall Panel Maker (slot 116): text panel with a drag-and-drop Elements tab, print-in-place checkboxes, sliders, progress bars and dials |
| [holiday-tree-topper.md](holiday-tree-topper.md) | The Holiday Tree Topper (slot 107): faceted star on a print-in-place spinning cone, socket geometry, clearances, print-check alignment |
| [energy-saber.md](energy-saber.md) | The Energy Saber (slot 110): telescoping print-in-place blade tubes, catch and clearance geometry, hilt styles, how it is tested |
| [holiday-kit.md](holiday-kit.md) | The holiday kit (`tools/holiday`): how all 50 holiday and birthday generators are built from shared shapes, Blender sculpts, flat plates and lettering, and which ones |
| [gift-box.md](gift-box.md) | The Gift Box (slot 16): stickers and the text stamp |
| [snowman-builder.md](snowman-builder.md) | Snowman Builder: pieces, mittens, and how they follow the body sliders |
| [gingerbread-house.md](gingerbread-house.md) | The Gingerbread House (slot 113): one-piece hollow house, Decorate tab with 38 decorations, no supports |
| [holiday-tree.md](holiday-tree.md) | The Holiday Tree (slot 8): tiered tree and its decorating options |
| [fancy-ring.md](fancy-ring.md) | The Fancy Ring (slot 102): real jewellery options, the studio render and how it prints in parts |
| [text-generator.md](text-generator.md) | The Text Generator (slot 101): packed OFL fonts, build styles, triangulation, offsets and the checks |
| [dice-tower.md](dice-tower.md) | The Dice Tower (slot 66): dice path, twelve themes, picture tiles, stamps |
| [homepage-tiles.md](homepage-tiles.md) | Homepage tiles: Blender scenes round the real models, how to add or redo one |
| [homepage.md](homepage.md) | The generator map: covered groups, zooming in, where groups sit, sorting |
| [tile-style-guide.md](tile-style-guide.md) | Style guide for the homepage tiles: composition, colour, mood by group, checklist for new ones |
| [printer-map.md](printer-map.md) | The printer radar: data, search, and how to add a printer |
| [development.md](development.md) | Running the site locally and the live-reload dev server |
| [printability-ci.md](printability-ci.md) | The GitHub Actions printability check: per-generator jobs, when they run, the known-errors baseline |
| [shoe-faceplate-maker.md](shoe-faceplate-maker.md) | The Shoe Faceplate Maker (slot 162): faces with loose eyes on snap buttons |
| [shoe-charm-maker.md](shoe-charm-maker.md) | The Shoe Charm Maker (slot 189): charms, badges and letters on a snap button |
| [shoe-v2.md](shoe-v2.md) | The kit behind both shoe pages: Blender models, sockets, snap button, sizes and their sources, checks |
| [deployment.md](deployment.md) | Publishing to GitHub Pages |
| [contributing.md](contributing.md) | Conventions and checklists for changes |

Step-by-step instructions for building a new generator live in the generator skill, [`.claude/skills/makermakers-generator/SKILL.md`](../.claude/skills/makermakers-generator/SKILL.md).

## Quick start

```bash
npm run dev
```

This serves the site at http://localhost:5173 and opens it in your browser. See [development.md](development.md).
