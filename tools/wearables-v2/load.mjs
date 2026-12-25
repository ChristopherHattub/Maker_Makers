// Loads a wearable generator page outside the browser. Returns { G: window.MM_GENERATOR, C: window.Cute, T: THREE, defaults }.
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../../', import.meta.url));
export function load(name) {
  const box = {};
  vm.runInNewContext(readFileSync(root + 'vendor/three/three.min.js', 'utf8'), box);
  const html = readFileSync(root + 'programs/' + name + '.html', 'utf8'), win = {};
  const pre = [...html.matchAll(/<script src="(shared\/(?:(?:fonts|parts)-[\w-]+|style-cards)\.js)"><\/script>/g)].map((m) => readFileSync(root + 'programs/' + m[1], 'utf8')).join('\n');
  const main = html.match(/<script>([\s\S]*?)<\/script>/)[1];
  new Function('window', 'document', 'THREE', pre + '\n' + main)(win, {}, box.THREE);
  const G = win.MM_GENERATOR, defaults = {};
  G.parameters.forEach((p) => { defaults[p.key] = p.value; });
  return { G, C: win.Cute, T: box.THREE, defaults, build: (v) => G.build(Object.assign({}, defaults, v), { THREE: box.THREE, params: v, toast() {}, rebuild() {}, setParams() {} }) };
}
