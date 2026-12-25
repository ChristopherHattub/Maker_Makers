#!/usr/bin/env node
// Builds the tabletop v2 pages: programs/<name>.html = page shell + the shared kit files + the generator's own file.
// Usage: node tools/tabletop-v2/build.mjs [name]
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const PAGES = [ // page, code, title, shape libraries it uses
  ['dice-vault', 'MM-067', 'Dice Vault', ['emblems.js', 'boxes.js'], ['lid-play.js']],
  ['custom-dice', 'MM-068', 'Custom Dice Maker', ['emblems.js', 'digits.js']],
  ['miniature-base', 'MM-069', 'Miniature Base', ['terrain.js']],
  ['hex-terrain-tile', 'MM-070', 'Hex Terrain Tile', ['terrain.js']],
  ['card-deck-box', 'MM-071', 'Card Deck Box', ['emblems.js', 'boxes.js'], ['lid-play.js']],
  ['game-pawn', 'MM-072', 'Game Piece Pawn', ['figures.js']],
  ['spinner-dial', 'MM-073', 'Spinner Dial', ['emblems.js', 'digits.js']],
  ['chess-set', 'MM-074', 'Chess Piece Set', ['figures.js']],
  ['character-standee', 'MM-075', 'Character Standee', ['emblems.js', 'terrain.js']]
];
const read = (f) => readFileSync(join(here, f), 'utf8').trimEnd();
for (const [name, code, title, libs, extras = []] of PAGES) {
  if (process.argv[2] && process.argv[2] !== name) continue;
  if (!existsSync(join(here, name + '.js'))) { console.log('no ' + name + '.js yet'); continue; }
  const [shapes, page] = read(name + '.js').split('//#page');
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
${read('theme.css').replace(/^(?=.)/gm, '    ')}
  </style>
</head>
<body class="mm-gen mm-soft gamenight">
  <script>
    // ${title}. Generated from tools/tabletop-v2 (solids.js, ${libs.concat('mesher.js', 'stage.js', 'style-tab.js', 'page-kit.js', ...extras, name + '.js').join(', ')}) and
    // tools/flexi-v2/kit.js: edit those and run node tools/tabletop-v2/build.mjs. See docs/tabletop-v2.md.
    // The page layout, the viewport, the Color tool and the exports come from shared/generator-core.js.
    (function () {
      'use strict';
      var SOURCE = document.currentScript && document.currentScript.text, PAGE = '${name}';

      //#shapes (from here to #end also runs in the background builders, see mesher.js: nothing in it may touch the page)
${[kit(), read('solids.js'), ...libs.map(read), shapes.trimEnd(), read('mesher.js')].join('\n')}
      //#end
${[read('stage.js'), read('style-tab.js'), read('page-kit.js'), ...extras.map(read), page.trimEnd().replace(/^\n/, '')].join('\n')}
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
  console.log('wrote programs/' + name + '.html (' + Math.round(html.length / 1024) + ' KB)');
}
function kit() { // the distance functions, marching cubes and Grid of the articulated kit, without its print-in-place joints and rig
  const t = readFileSync(join(here, '..', 'flexi-v2', 'kit.js'), 'utf8'), end = t.indexOf('      // ---- Print-in-place ball joint');
  if (end < 0) throw new Error('tools/flexi-v2/kit.js changed: joint section not found');
  return t.slice(0, end).trimEnd();
}
