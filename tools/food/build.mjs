#!/usr/bin/env node
// Builds the food generator pages: programs/<name>.html = page shell + tools/flexi/flexi-lib.js
// + tools/animals/animal-kit.js + tools/food/food-kit.js + tools/food/<name>.js
// Usage: node tools/food/build.mjs [name ...]   (no names = all)
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, '..', '..');
export const FOODS = [
  ['berry-patch', 'MM-141', 'Strawberry & Berries'],
  ['donut-shop', 'MM-142', 'Donut Shop'],
  ['pizza-party', 'MM-143', 'Pizza Party'],
  ['sushi-bar', 'MM-144', 'Sushi Bar'],
  ['burger-stacker', 'MM-145', 'Burger Stacker'],
  ['ice-cream-parlor', 'MM-146', 'Ice Cream Parlor'],
  ['taco-builder', 'MM-147', 'Taco Builder'],
  ['cookie-jar', 'MM-148', 'Macarons & Cookies'],
  ['fruit-slices', 'MM-149', 'Fruit Slices'],
  ['bakery-bread', 'MM-150', 'Bakery Bread']
];
const lib = readFileSync(join(root, 'tools', 'flexi', 'flexi-lib.js'), 'utf8');
const kit = readFileSync(join(root, 'tools', 'animals', 'animal-kit.js'), 'utf8');
const food = readFileSync(join(here, 'food-kit.js'), 'utf8');
const want = process.argv.slice(2);
for (const [name, code, title] of FOODS) {
  if (want.length && !want.includes(name)) continue;
  const src = join(here, name + '.js');
  if (!existsSync(src)) { console.log('skip ' + name + ' (no source yet)'); continue; }
  const body = readFileSync(src, 'utf8');
  const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${code} ${title} // Maker Makers</title>
  <link rel="stylesheet" href="shared/generator.css">
  <script src="../vendor/three/three.min.js"></script>
  <script src="../vendor/three/OrbitControls.js"></script>
</head>
<body class="mm-gen">
  <script>
    // ${title}: built from the shared food kit (tools/food/food-kit.js on top of tools/animals/animal-kit.js
    // and tools/flexi/flexi-lib.js) and tools/food/${name}.js. Rebuild with node tools/food/build.mjs.
    // The page layout, the viewport, the Color tool and the exports come from shared/generator-core.js.
    (function () {
      'use strict';

${lib}
${kit}
${food}
${body}
    })();
  </script>
  <script src="shared/export-utils.js"></script>
  <script src="shared/mesh-utils.js"></script>
  <script src="shared/sculpt.js"></script>
  <script src="shared/generator-core.js"></script>
</body>
</html>
`;
  writeFileSync(join(root, 'programs', name + '.html'), html);
  console.log('wrote programs/' + name + '.html');
}
