#!/usr/bin/env node
// Builds the dress-up flexi pages: programs/<name>.html = page shell + the shared kit files + the animal's two files.
// Usage: node tools/flexi-v2/build.mjs
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
// node tools/flexi-v2/build.mjs [animal] writes every page, or just one
const PETS = [['flexi-baby-chick', 'baby-chick', 'MM-166', 'Flexi Chick'], ['flexi-baby-octopus', 'baby-octopus', 'MM-167', 'Flexi Octopus'],
  ['flexi-baby-penguin', 'baby-penguin', 'MM-168', 'Flexi Penguin'], ['flexi-baby-dragon', 'baby-dragon', 'MM-169', 'Flexi Dragon'],
  ['flexi-baby-scorpion', 'baby-scorpion', 'MM-170', 'Flexi Scorpion'], ['flexi-baby-snake', 'baby-snake', 'MM-171', 'Flexi Snake'],
  ['flexi-baby-cat', 'baby-cat', 'MM-172', 'Flexi Cat'], ['flexi-baby-crocodile', 'baby-crocodile', 'MM-173', 'Flexi Crocodile'],
  ['flexi-whale', 'baby-whale', 'MM-184', 'Flexi Whale'],
  ['flexi-fish-v2', 'baby-fish', 'MM-178', 'Flexi Fish'],
  ['flexi-baby-seahorse', 'baby-seahorse', 'MM-177', 'Flexi Seahorse'],
  ['flexi-ant', 'bug-ant', 'MM-188', 'Flexi Ant'],
  ['flexi-caterpillar', 'baby-caterpillar', 'MM-187', 'Flexi Caterpillar'],
  ['flexi-grasshopper', 'bug-grasshopper', 'MM-185', 'Flexi Grasshopper'],
  ['flexi-beetle', 'bug-beetle', 'MM-186', 'Flexi Beetle'],
  // the bugs share bug.js and bug-page.js, and the flexi birds share bird.js and bird-page.js; their own files hold the species and its page data
  ['flexi-crow', 'bird-crow', 'MM-179', 'Flexi Crow & Raven'],
  ['flexi-seagull', 'bird-seagull', 'MM-180', 'Flexi Seagull'],
  ['flexi-chicken', 'bird-chicken', 'MM-181', 'Flexi Chicken'],
  ['flexi-falcon', 'bird-falcon', 'MM-182', 'Flexi Falcon'],
  ['flexi-pigeon', 'bird-pigeon', 'MM-183', 'Flexi Pigeon'],
  ['flexi-baby-monkey', 'baby-monkey', 'MM-176', 'Flexi Monkey'],
  ['flexi-baby-dog', 'baby-dog', 'MM-174', 'Flexi Dog'],
  ['flexi-baby-lion', 'baby-lion', 'MM-175', 'Flexi Lion']].filter((q) => !process.argv[2] || q[1].endsWith(process.argv[2]));
const read = (f) => readFileSync(join(here, f), 'utf8');
for (const [name, src, code, title] of PETS) {
  const family = /^(bird|bug)-/.exec(src)?.[1]; // several animals from one shared body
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
${read('theme.css').replace(/^(?=.)/gm, '    ')}  </style>
</head>
<body class="mm-gen mm-soft petshop">
  <script>
    // ${title}: a print-in-place flexi animal with a wardrobe. Generated from tools/flexi-v2 (kit.js, wardrobe.js, mesher.js, stage.js, dress-tab.js, page-kit.js,
    // ${src}.js, ${src}-page.js): edit those and run node tools/flexi-v2/build.mjs. See docs/flexi-v2.md.
    // The page layout, the viewport, the Color tool and the exports come from shared/generator-core.js.
    (function () {
      'use strict';
      var SOURCE = document.currentScript && document.currentScript.text, PAGE = '${name}';

      //#shapes (from here to #end also runs in the background builders, see mesher.js: nothing in it may touch the page)
${read('kit.js')}
${read('wardrobe.js')}
${family ? read(family + '.js') + '\n' : ''}${read(src + '.js')}
${read('mesher.js')}
      //#end
${read('stage.js')}
${read('dress-tab.js')}
${read('page-kit.js')}
${read(src + '-page.js')}
${family ? read(family + '-page.js') : ''}    })();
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
