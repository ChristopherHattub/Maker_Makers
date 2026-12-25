#!/usr/bin/env node
// Checks a wearable generator over every option, both ends of every slider and some random mixes (what "Surprise me" can make):
// watertight, no floating parts, no overhangs. The looks are covered by scripts/ci/check-generator.mjs.
// Usage: node tools/wearables-v2/sweep.mjs <pin-maker|clog-faceplate-maker|sunglasses-maker> [--shard 1/4] [--mixes 40] [-v]
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import { load } from './load.mjs';

const args = process.argv.slice(2), opt = (k, d) => { const i = args.indexOf('--' + k); return i < 0 ? d : args[i + 1]; };
const [shard, shards] = opt('shard', '1/1').split('/').map(Number), mixes = +opt('mixes', 40);
const { G, defaults, build } = load(args[0]), pc = {};
vm.runInNewContext(readFileSync(new URL('../../programs/shared/print-check.js', import.meta.url), 'utf8'), { window: pc });

let seed = 7;
const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const styles = G.parameters.filter((p) => p.group === 'Style'), jobs = [];
for (const p of G.parameters) {
  if (p.tab) continue; // brush and stamp settings: nothing is drawn here
  let on = {};
  if (p.group !== 'Style' && p.showIf && !p.showIf(defaults)) { // a slider that only works with some option: find that option
    for (const s of styles) for (let i = 0; i < s.options.length; i++) if (!Object.keys(on).length && p.showIf({ ...defaults, [s.key]: i })) on = { [s.key]: i };
    if (!Object.keys(on).length) continue;
  }
  for (const v of p.options ? p.options.map((_, i) => p.min + i) : [p.min, p.max]) if (v !== defaults[p.key] || Object.keys(on).length) jobs.push([p.key + '=' + v, { ...on, [p.key]: v }]);
}
for (let m = 0; m < mixes; m++) {
  const v = {};
  for (const s of styles) v[s.key] = Math.floor(rnd() * s.options.length);
  jobs.push(['mix ' + JSON.stringify(v), v]);
}

function open(t) { // open or shared edges after welding to 0.001 mm
  const ids = new Map(), edges = new Map(); let bad = 0;
  const id = (i) => { const k = Math.round(t[i] * 1000) + ',' + Math.round(t[i + 1] * 1000) + ',' + Math.round(t[i + 2] * 1000); let v = ids.get(k); if (v === undefined) ids.set(k, v = ids.size); return v; };
  for (let i = 0; i < t.length; i += 9) {
    if (!(t[i] + t[i + 4] + t[i + 8] < 1e9)) return -1;
    const v = [id(i), id(i + 3), id(i + 6)];
    if (v[0] === v[1] || v[1] === v[2] || v[0] === v[2]) continue;
    for (let k = 0; k < 3; k++) { const a = v[k] * 4194304 + v[(k + 1) % 3]; edges.set(a, (edges.get(a) || 0) + 1); }
  }
  for (const [e, n] of edges) if (n > 1 || !edges.has((e % 4194304) * 4194304 + Math.floor(e / 4194304))) bad++;
  return bad;
}
let bad = 0, n = 0, slow = 0;
jobs.forEach(([label, v], i) => {
  if (i % shards !== shard - 1) return;
  n++;
  let msg = '';
  try {
    const t0 = Date.now(), built = build(v); slow = Math.max(slow, Date.now() - t0);
    const list = G.printMeshes ? G.printMeshes({ ...defaults, ...v }, {}, built) : built;
    for (const e of list) { const o = open(e.positions); if (o) msg += ' OPEN ' + e.name + ':' + o; }
    for (const q of pc.MM_PRINT_CHECK.check(list, G.printCheckOptions || {}).issues) if (q.severity === 'error' || args.includes('-v')) msg += ' | ' + q.severity + ' ' + q.kind + ': ' + q.message;
  } catch (e) { msg = ' THROWS ' + e.message; }
  if (msg) { bad++; console.log(label + msg); }
});
console.log(args[0] + ' ' + shard + '/' + shards + ': ' + (bad ? bad + ' of ' : 'all good, ') + n + ' variants, slowest build ' + slow + ' ms');
process.exit(bad ? 1 : 0);
