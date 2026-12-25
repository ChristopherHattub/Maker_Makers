// Workshop background work: combining solids and the print check, so the editor never freezes. Runs as a Web Worker; the page also
// loads this file as a plain script when workers are not available (window.WS_WORK).
//
//   solve({ parts: [{ pos, col }], ops: ['union' | 'subtract' | 'intersect', ...], keep })  -> { pos, col }
//     pos: triangles in bed coordinates (Float32Array), col: one colour number per triangle (Uint8Array). ops[i] applies part i + 1.
//     Faces left by a subtracted part take the colour `keep`.
//   check({ pos, opt })  -> the result of programs/shared/print-check.js
//   best({ pos })  -> the way up with the least overhang: { turn: [x, y] in degrees, was, now }
(function (root) {
  'use strict';
  const isWorker = typeof importScripts === 'function';
  let lib = null;

  function csgLib() {
    if (!lib) lib = import('../vendor/three-csg/three-csg.bundle.js').catch(err => { lib = null; throw err; });
    return lib;
  }

  async function solve(job) {
    const { three: T, utils, csg } = await csgLib();
    const CUT = 255;
    const brush = (p, cutter) => {
      const n = p.pos.length / 3, col = new Float32Array(n * 3);
      for (let i = 0; i < n; i++) col[i * 3] = cutter ? CUT : p.col[Math.floor(i / 3)];
      let g = new T.BufferGeometry();
      g.setAttribute('position', new T.BufferAttribute(p.pos, 3));
      g.setAttribute('color', new T.BufferAttribute(col, 3));
      g = utils.mergeVertices(g, 1e-4);
      g.computeVertexNormals();
      const b = new csg.Brush(g); b.updateMatrixWorld(); return b;
    };
    const ev = new csg.Evaluator(), OPS = { union: csg.ADDITION, subtract: csg.SUBTRACTION, intersect: csg.INTERSECTION };
    ev.attributes = ['position', 'normal', 'color']; ev.useGroups = false;
    let acc = brush(job.parts[0], false);
    job.ops.forEach((op, i) => { acc = ev.evaluate(acc, brush(job.parts[i + 1], op === 'subtract'), OPS[op]); acc.updateMatrixWorld(); });
    const P = acc.geometry.getAttribute('position'), C = acc.geometry.getAttribute('color'), idx = acc.geometry.index, r = acc.geometry.drawRange;
    const n = Math.min(idx ? idx.count : P.count, r.count), pos = new Float32Array(n * 3), out = new Uint8Array(n / 3);
    let k = 0;
    for (let i = 0; i + 2 < n; i += 3) {
      let ok = true;
      const v = [0, 1, 2].map(j => (idx ? idx.getX(i + j) : i + j));
      v.forEach((q, j) => { const o = k * 9 + j * 3; pos[o] = P.getX(q); pos[o + 1] = P.getY(q); pos[o + 2] = P.getZ(q); if (!isFinite(pos[o] + pos[o + 1] + pos[o + 2])) ok = false; });
      if (!ok) continue;
      const c = Math.round(C.getX(v[0]));
      out[k++] = c === CUT ? job.keep || 0 : c;
    }
    return { pos: pos.slice(0, k * 9), col: out.slice(0, k) };
  }

  function checker() {
    if (!root.MM_PRINT_CHECK && isWorker) importScripts('../programs/shared/print-check.js');
    return root.MM_PRINT_CHECK;
  }

  // The check wants Y up: (x, y, z) -> (x, z, -y).
  function yUp(pos) {
    const p = new Float32Array(pos.length);
    for (let i = 0; i < pos.length; i += 3) { p[i] = pos[i]; p[i + 1] = pos[i + 2]; p[i + 2] = -pos[i + 1]; }
    return p;
  }

  function check(job) {
    const r = checker().check([{ name: 'workshop', positions: yUp(job.pos) }], job.opt || {});
    return { issues: r.issues, skipped: !!r.skipped, spots: (r.spots || []).slice(0, 40).map(s => ({ x: s.x, y: -s.z, z: s.y, area: s.area })) };
  }

  function best(job) {
    const turns = [[0, 0], [90, 0], [180, 0], [270, 0], [0, 90], [0, 270]], score = t => {
      const a = t[0] * Math.PI / 180, b = t[1] * Math.PI / 180, p = new Float32Array(job.pos.length);
      let low = Infinity;
      for (let i = 0; i < p.length; i += 3) {
        const x = job.pos[i], y = job.pos[i + 1] * Math.cos(a) - job.pos[i + 2] * Math.sin(a), z = job.pos[i + 1] * Math.sin(a) + job.pos[i + 2] * Math.cos(a);
        p[i] = x * Math.cos(b) + z * Math.sin(b); p[i + 1] = y; p[i + 2] = -x * Math.sin(b) + z * Math.cos(b);
        low = Math.min(low, p[i + 2]);
      }
      for (let i = 2; i < p.length; i += 3) p[i] -= low;
      const r = check({ pos: p, opt: job.opt });
      return r.issues.reduce((s, i) => s + (i.kind === 'thin' ? 0 : i.kind === 'floating' ? 1e6 : i.area || 1), 0);
    };
    const all = turns.map(t => ({ turn: t, now: score(t) }));
    return Object.assign({ was: all[0].now }, all.reduce((m, x) => (x.now < m.now * 0.9 ? x : m)));
  }

  const WORK = { solve, check, best };
  root.WS_WORK = WORK;
  if (isWorker) root.onmessage = async e => {
    const { id, kind, job } = e.data;
    try { root.postMessage({ id, ok: true, res: await WORK[kind](job) }); } catch (err) { root.postMessage({ id, ok: false, err: String(err && err.message || err) }); }
  };
})(typeof window !== 'undefined' ? window : self);
