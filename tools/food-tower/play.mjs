#!/usr/bin/env node
// Plays Food Tower without a browser, with the same physics as the page.
//   node tools/food-tower/play.mjs [count] [seed] [level] [aim mm] [tag]    one game, printed
//   node tools/food-tower/play.mjs --samples                                 rewrites samples.js (the tower shown before the first game)
import { readFileSync, writeFileSync } from 'node:fs';
import vm from 'node:vm';
const here = new URL('./', import.meta.url);
const read = (f) => readFileSync(new URL(f, here), 'utf8');
export async function load() {
  const w = { console, WebAssembly, TextDecoder, TextEncoder, Uint8Array, Float32Array, performance, atob, setTimeout, FinalizationRegistry };
  w.window = w; w.self = w;
  vm.createContext(w);
  vm.runInContext(readFileSync(new URL('../../vendor/rapier/rapier3d.js', here), 'utf8'), w);
  await w.RAPIER.init();
  vm.runInContext(read('foods.js') + read('sim.js') + 'var SAMPLE=[];' + read('print.js'), w);
  return w;
}
const SAMPLE = { seed: 4, count: 9, aim: 7 }; // picked because every food stayed on and the print check is clean
if (process.argv[1] && process.argv[1].endsWith('play.mjs')) {
  const w = await load(), a = process.argv.slice(2);
  if (a[0] === '--samples') {
    const out = w.autoPlay(w.RAPIER, SAMPLE).items;
    writeFileSync(new URL('samples.js', here), '      // The tower shown before the first game, made by tools/food-tower/play.mjs --samples\n      var SAMPLE = ' + JSON.stringify(out) + ';\n');
    console.log(out.length + ' foods');
  } else {
    const r = w.autoPlay(w.RAPIER, { count: +(a[0] || 12), seed: +(a[1] || 1), level: +(a[2] || 1), aim: +(a[3] || 5), tag: a[4] });
    console.log(r.items.length + ' foods, ' + r.top.toFixed(0) + ' mm, lost: ' + r.lost.join(', '));
  }
}
