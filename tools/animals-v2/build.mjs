#!/usr/bin/env node
// Builds the solid dress-up animal pages: programs/<name>.html = page shell + the articulated v2 kit + the figure kit + the animal's two files.
// Usage: node tools/animals-v2/build.mjs [name ...]   (no names = all). See docs/animals.md.
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url)), flexi = join(here, '..', 'flexi-v2');
const PETS = [
  ['dino-builder', 'MM-076', 'Dino Builder'], ['dragon-maker', 'MM-077', 'Dragon Maker'], ['cat-sculptor', 'MM-078', 'Cat Sculptor'], ['dog-builder', 'MM-079', 'Dog Builder'],
  ['turtle-tortoise', 'MM-082', 'Turtle & Tortoise'], ['owl-stacker', 'MM-083', 'Owl Stacker'], ['penguin-pals', 'MM-084', 'Penguin Pals'], ['octopus-squid', 'MM-085', 'Octopus & Squid'],
  ['mushroom-critters', 'MM-086', 'Mushroom Critters'], ['shark-trophy', 'MM-087', 'Shark Fin Trophy'], ['elephant-builder', 'MM-088', 'Elephant Builder'], ['monster-maker', 'MM-089', 'Alien & Monster Maker'],
  ['horse-builder', 'MM-090', 'Horse Builder'], ['bear-builder', 'MM-124', 'Bear Builder'], ['bee-beetle-bugs', 'MM-129', 'Bee & Beetle Bugs'], ['crab-lobster', 'MM-132', 'Crab & Lobster'],
  ['fox-wolf', 'MM-127', 'Fox & Wolf'], ['bunny-sitter', 'MM-126', 'Bunny & Hare Sitter'], ['frog-toad', 'MM-125', 'Frog & Toad'], ['bat-builder', 'MM-128', 'Bat Builder'], ['peacock-flamingo', 'MM-133', 'Peacock & Flamingo']
];
const want = process.argv.slice(2), read = (d, f) => readFileSync(join(d, f), 'utf8');
for (const [name, code, title] of PETS) {
  if ((want.length && !want.includes(name)) || !existsSync(join(here, name + '.js'))) continue;
  const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${code} ${title} // Maker Makers</title>
  <link rel="stylesheet" href="shared/generator.css">
  <script src="../vendor/three/three.min.js"></script>
  <script src="../vendor/three/OrbitControls.js"></script>
  <style>
${read(flexi, 'theme.css').replace(/^(?=.)/gm, '    ')}  </style>
</head>
<body class="mm-gen mm-soft petshop">
  <script>
    // ${title}: a solid dress-up animal. Generated from tools/animals-v2 (figure.js, figure-page.js, ${name}.js, ${name}-page.js) and the shared
    // files of tools/flexi-v2: edit those and run node tools/animals-v2/build.mjs. See docs/animals.md.
    // The page layout, the viewport, the Color tool and the exports come from shared/generator-core.js.
    (function () {
      'use strict';
      var SOURCE = document.currentScript && document.currentScript.text, PAGE = '${name}';

      //#shapes (from here to #end also runs in the background builders, see mesher.js: nothing in it may touch the page)
${read(flexi, 'kit.js')}
${read(flexi, 'wardrobe.js')}
${read(here, 'figure.js')}
${read(here, 'clay.js')}
${read(here, name + '.js')}
${read(flexi, 'mesher.js')}
      //#end
${read(flexi, 'stage.js')}
${read(flexi, 'dress-tab.js')}
${read(flexi, 'page-kit.js')}
${read(here, 'figure-page.js')}
${read(here, name + '-page.js')}
    })();
  </script>
  <script src="shared/export-utils.js"></script>
  <script src="shared/mesh-utils.js"></script>
  <script src="shared/sculpt.js"></script>
  <script src="shared/generator-core.js"></script>
</body>
</html>
`;
  writeFileSync(join(here, '..', '..', 'programs', name + '.html'), html);
  console.log('wrote programs/' + name + '.html');
}
