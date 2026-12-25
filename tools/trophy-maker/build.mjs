// Puts programs/trophy-maker.html together from tools/trophy-maker/src. Run: node tools/trophy-maker/build.mjs
import { readFileSync, writeFileSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
const here = dirname(fileURLToPath(import.meta.url)), src = (f) => readFileSync(join(here, 'src', f), 'utf8').replace(/\s*$/, '\n');
const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>MM-165 Trophy Maker // Maker Makers</title>
  <link rel="stylesheet" href="../vendor/fonts/fonts.css">
  <link rel="stylesheet" href="shared/generator.css">
  <script src="../vendor/three/three.min.js"></script>
  <script src="../vendor/three/OrbitControls.js"></script>
  <style>
${src('page.css')}  </style>
</head>
<body class="mm-gen mm-soft trophy tm-build">
  <script src="shared/fonts-text.js"></script>
  <script src="shared/models-trophy.js"></script>
  <script>
    // Trophy Maker: build a trophy piece by piece on a 3D table. Generated from tools/trophy-maker/src (lettering.js, model.js, looks.js,
    // editor.js, config.js, page.css): edit those and run node tools/trophy-maker/build.mjs. See docs/trophy-maker.md.
    // The page layout, the viewport, the Color and Print tabs and the exports come from shared/generator-core.js.
    (function () {
      'use strict';
      var PI = Math.PI, TAU = PI * 2;

${src('lettering.js')}
${src('model.js')}
${src('looks.js')}
${src('editor.js')}
${src('config.js')}    })();
  </script>
  <script src="shared/export-utils.js"></script>
  <script src="shared/mesh-utils.js"></script>
  <script src="shared/sculpt.js"></script>
  <script src="shared/generator-core.js"></script>
</body>
</html>
`;
writeFileSync(join(here, '../../programs/trophy-maker.html'), html);
console.log('programs/trophy-maker.html', (html.length / 1024).toFixed(0) + ' KB');
