// Puts programs/racetrack-builder.html together from tools/racetrack/src. Run: node tools/racetrack/build.mjs
import { readFileSync, writeFileSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
const here = dirname(fileURLToPath(import.meta.url)), src = (f) => readFileSync(join(here, 'src', f), 'utf8').replace(/\s*$/, '\n');
const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>MM-202 Racetrack Builder // Maker Makers</title>
  <link rel="stylesheet" href="../vendor/fonts/fonts.css">
  <link rel="stylesheet" href="shared/generator.css">
  <script src="../vendor/three/three.min.js"></script>
  <script src="../vendor/three/OrbitControls.js"></script>
  <style>
${src('page.css')}  </style>
</head>
<body class="mm-gen racetrack rt-build">
  <script src="shared/models-racetrack.js"></script>
  <script>
    // Racetrack Builder: a toy racetrack from linkable pieces, and a race on it. Generated from tools/racetrack/src (models.js, track.js,
    // drive.js, builder.js, drag.js, game.js, print.js, config.js, page.css): edit those and run node tools/racetrack/build.mjs. See docs/racetrack-builder.md.
    // The page layout, the viewport, the Color and Print tabs and the exports come from shared/generator-core.js.
    (function () {
      'use strict';
      var PI = Math.PI, TAU = PI * 2;

${['models.js', 'track.js', 'drive.js', 'builder.js', 'drag.js', 'game.js', 'print.js', 'config.js'].map(src).join('\n')}    })();
  </script>
  <script src="shared/export-utils.js"></script>
  <script src="shared/mesh-utils.js"></script>
  <script src="shared/sculpt.js"></script>
  <script src="shared/generator-core.js"></script>
</body>
</html>
`;
writeFileSync(join(here, '../../programs/racetrack-builder.html'), html);
console.log('programs/racetrack-builder.html', (html.length / 1024).toFixed(0) + ' KB');
