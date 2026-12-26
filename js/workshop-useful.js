// The Workshop's "Useful" set: 18 working parts (boxes, gears, hinges, bolts, hooks...) and the holes that go with them.
// See docs/workshop.md, "Useful shapes".
//
// Every shape is one clean solid made with Manifold (vendor/manifold, ready as window.WS_SOLID when wsCatalog() runs), so a later cut,
// merge or slicer never meets overlapping walls. Z is up, sizes are mm, and a shape is added the way up it prints without supports.
//
// Entries work like the others in js/workshop-shapes.js, plus:
//   fields[].if   (params) => true when the slider does something now; otherwise it is left out of the panel
//   fields[].ax   'x', 'y' or 'z': the direction a mm slider measures, for the size shown after stretching
//   turn          degrees to turn the finished shape, so its front faces the default view
//   old           settings for shapes saved before a slider existed, so older projects keep their look

function wsUsefulSet() {
  const M = window.WS_SOLID, RAD = Math.PI / 180, E = 0.01;
  let bin = [];                                                // everything made in one build; WebAssembly memory is freed by hand
  const keep = x => { bin.push(x); return x; };

  // ---- solids
  const cs = pts => keep(M.CrossSection.nonZero([pts]));
  const ext = (c, h, div = 0, twist = 0, top = 1) => keep((Array.isArray(c) ? cs(c) : c).extrude(h, div, twist, top));
  const add = (...l) => { l = l.flat().filter(Boolean); return l.length > 1 ? keep(M.Manifold.union(l)) : l[0]; };
  const cut = (a, ...l) => { l = l.flat().filter(Boolean); return l.length ? keep(M.Manifold.difference([a, ...l])) : a; };
  const both = (a, b) => keep(M.Manifold.intersection([a, b]));
  const mv = (m, x = 0, y = 0, z = 0) => keep(m.translate([x, y, z]));
  const flip = (m, v) => keep(m.mirror(v));
  const hull = (...pts) => keep(M.Manifold.hull(pts.flat()));
  const box = (x0, x1, y0, y1, z0, z1) => mv(keep(M.Manifold.cube([x1 - x0, y1 - y0, z1 - z0])), x0, y0, z0);
  const cyl = (r0, r1, h, n) => keep(M.Manifold.cylinder(h, r0, r1, n || segs(Math.max(r0, r1))));
  const segs = r => Math.max(20, Math.min(96, Math.ceil(r * 5 / 4) * 4));
  const turned = (m, a) => keep(m.rotate([0, 0, a]));
  // An upright prism laid on its side: its height runs along +x or +y, the top of its outline still points up.
  const alongX = m => keep(m.transform([0, 1, 0, 0, 0, 0, 1, 0, 1, 0, 0, 0, 0, 0, 0, 1]));
  const alongY = m => keep(m.transform([-1, 0, 0, 0, 0, 0, 1, 0, 0, 1, 0, 0, 0, 0, 0, 1]));

  // ---- outlines
  const ring = (r, n, x = 0, y = 0, rot = 0) => [...Array(n)].map((_, i) => { const a = rot + i * 2 * Math.PI / n; return [x + r * Math.cos(a), y + r * Math.sin(a)]; });
  const disc = (r, x, y) => ring(r, segs(r), x, y);
  const polar = (n, f) => [...Array(n)].map((_, i) => { const a = i * 2 * Math.PI / n, r = f(a); return [r * Math.cos(a), r * Math.sin(a)]; });
  const hexagon = flats => ring(flats / Math.sqrt(3), 6, 0, 0, Math.PI / 6);
  const arc = (r, a0, a1, n, x = 0, y = 0) => [...Array(n + 1)].map((_, i) => { const a = (a0 + (a1 - a0) * i / n) * RAD; return [x + r * Math.cos(a), y + r * Math.sin(a)]; });
  // A round hole that prints on its side without sagging: the top runs up at 45 degrees to a tiny flat.
  const tear = r => [...arc(r, 135, 405, 24), [r * 0.1, r * 1.314], [-r * 0.1, r * 1.314]];
  const pillPts = (len, r) => { const x = Math.max(E, len / 2 - r); return [...arc(r, -90, 90, 12, x), ...arc(r, 90, 270, 12, -x)]; };
  const rectPts = (w, d, r) => {
    r = Math.max(0, Math.min(r, w / 2 - E, d / 2 - E));
    const n = r < 0.05 ? 0 : 8, x = w / 2 - r, y = d / 2 - r;
    return n ? [...arc(r, 0, 90, n, x, y), ...arc(r, 90, 180, n, -x, y), ...arc(r, 180, 270, n, -x, -y), ...arc(r, 270, 360, n, x, -y)] : [[x, y], [-x, y], [-x, -y], [x, -y]];
  };

  // ---- rounded and bevelled bodies: levels are [height, inset], the body is their hull
  const lift = (pts, z) => pts.map(p => [p[0], p[1], z]);
  const slab = (w, d, r, levels) => hull(...levels.map(([z, i]) => lift(rectPts(w - 2 * i, d - 2 * i, r - i), z)));
  // Top rounded by t, bottom bevelled by b (a round bottom edge would hang over).
  const soft = (h, t, b) => {
    const n = Math.max(4, Math.min(12, Math.round(t))), a = 90 * RAD / n;
    return [[0, b], [b, 0], ...(t > 0.05 ? [...Array(n + 1)].map((_, i) => [h - t + t * Math.sin(i * a), t * (1 - Math.cos(i * a))]) : [[h, 0]])];
  };
  const puck = (x, y, r, levels) => levels.flatMap(([z, i]) => lift(ring(r - i, 20, x, y), z));
  // A bar of width 2r that follows points, lying on the bed, h high. A point may carry its own radius.
  const stroke = (pts, r, h) => {
    const b = Math.min(0.8, r * 0.4, h * 0.2), lv = [[0, b], [b, 0], [h - b, 0], [h, b]], p = pts.map(q => puck(q[0], q[1], q[2] || r, lv));
    return add(p.slice(1).map((q, i) => hull(p[i], q)));
  };

  // ---- screws and shafts: [through hole, head width, nut across flats, heat-set insert hole]
  const SCREW = { 2: [2.4, 4.4, 4, 3.2], 2.5: [2.9, 5.4, 5, 3.8], 3: [3.4, 6.4, 5.5, 4], 4: [4.5, 8.6, 7, 5.6], 5: [5.5, 10.6, 8, 6.4], 6: [6.6, 12.6, 10, 8], 8: [8.6, 16.6, 13, 10] };
  const screwDims = k => { const s = SCREW[k] || SCREW[4]; return { r: s[0] / 2, R: s[1] / 2, nut: s[2] + 0.3, insert: s[3] / 2, pilot: Number(k) * 0.425 }; };
  // Countersunk hole through a wall of thickness t, with the head at the far side (z = t). `tip` makes it a side hole.
  const sunkHole = (k, t, tip) => {
    const { r, R } = screwDims(k), d = Math.max(0.2, Math.min(R - r, t - 0.8)), out = tip ? tear(r) : disc(r);
    return add(mv(ext(out, t + 2), 0, 0, -1), mv(ext(out, d + E, 0, 0, (r + d) / r), 0, 0, t - d), mv(ext(tip ? tear(r + d) : disc(r + d), 30), 0, 0, t));
  };
  const shaft = (kind, d) => {                                 // the outline of a hole for a shaft
    const r = d / 2;
    if (kind === 'hex') return cs(hexagon(d));
    if (kind === 'square') return cs(rectPts(d, d, 0));
    if (kind === 'd') return keep(cs(disc(r)).intersect(cs([[-d, -d], [d, -d], [d, d * 0.4], [-d, d * 0.4]])));
    return cs(disc(r));
  };

  // ---- threads: the tooth profile swept up a helix, so the flanks come out smooth with few triangles
  const pitchOf = (d, metric) => (metric ? [[6, 1], [8, 1.25], [10, 1.5], [12, 1.75], [16, 2], [24, 3], [30, 3.5]].find(q => d <= q[0]) || [0, 3.5] : [0, Math.max(1.6, Math.min(4, d * 0.2))])[1];
  // A threaded rod that covers at least z = 0..len (it runs past both ends; callers trim it).
  const threadRod = (d, metric, len, grow) => {
    const P = pitchOf(d, metric), deep = metric ? 0.5413 * P : 0.3 * P, S = 36, out = d / 2 + grow;
    const prof = metric ? [[0, 0], [1 / 8, 0], [7 / 16, 1], [11 / 16, 1]] : [[0, 0], [0.2, 0], [0.5, 1], [0.7, 1]], K = prof.length;     // [part of the pitch, how deep]
    const I = Math.ceil((len / P + 2) * S), pos = [], tri = [], first = [];
    const put = (i, k) => { const a = i * 2 * Math.PI / S, r = out - deep * prof[k][1]; pos.push(r * Math.cos(a), r * Math.sin(a), P * (i / S + prof[k][0] - 1.5)); };
    for (let i = 0; i <= I + S; i++) { first.push(pos.length / 3); for (let k = 0; k < (i <= I ? K : 1); k++) put(i, k); }
    const id = (i, k) => (k === K ? first[i + S] : first[i] + k), low = pos.length / 3, high = low + 1;
    pos.push(0, 0, -P, 0, 0, P * (I / S - 0.5));
    for (let i = 0; i < I; i++) for (let k = 0; k < K; k++) tri.push(id(i, k), id(i + 1, k), id(i + 1, k + 1), id(i, k), id(i + 1, k + 1), id(i, k + 1));
    for (let i = 0; i < S; i++) tri.push(id(i + 1, 0), id(i, 0), low, id(I + i, 0), id(I + i + 1, 0), high);
    for (let k = 0; k < K; k++) tri.push(id(0, k), id(0, k + 1), low, id(I, k + 1), id(I, k), high);
    return { P, deep, rod: keep(new M.Manifold(new M.Mesh({ numProp: 3, vertProperties: new Float32Array(pos), triVerts: new Uint32Array(tri) }))) };
  };

  // ---- gears: the gap between two teeth is cut by rolling a rack past it, like a real gear cutter, so few teeth work too
  const TAN = Math.tan(20 * RAD);
  const gearOutline = (N, m, play) => {
    const rp = N * m / 2, half = Math.PI * m / 4 + play / 2, w = u => half - u * TAN, cutter = [];
    const tool = [[rp - 1.25 * m, -w(1.25 * m)], [rp + 1.2 * m, -w(-1.2 * m)], [rp + 1.2 * m, w(-1.2 * m)], [rp - 1.25 * m, w(1.25 * m)]];
    for (let i = -18; i <= 18; i++) {
      const s = i / 18 * 3.2 * m, a = -s / rp, c = Math.cos(a), k = Math.sin(a);
      cutter.push(cs(tool.map(([x, y]) => [x * c - (y + s) * k, x * k + (y + s) * c])));
    }
    const gap = keep(keep(M.CrossSection.union(cutter)).simplify(0.008)), blank = cs(ring(rp + m, Math.max(96, N * 6)));
    return keep(M.CrossSection.difference([blank, ...[...Array(N)].map((_, i) => keep(gap.rotate((i + 0.5) * 360 / N)))]));
  };
  // Straight or herringbone: both halves lean the same way for a gear and a rack, so they fit each other.
  const LEAN = 0.45;

  // ---- fields
  const mm = (k, label, min, max, d, ax, step = 1, more) => ({ k, label, min, max, step, d, unit: 'mm', ax, ...more });
  const num = (k, label, min, max, d, more) => ({ k, label, min, max, step: 1, d, ...more });
  const pick = (k, label, d, options, more) => ({ k, label, d, options, ...more });
  const screws = (d, none = 'No holes', list = [3, 4, 5]) => [...(none ? [[0, none]] : []), ...list.map(k => [k, 'M' + k])];
  const SHAFTS = [['round', 'Round'], ['d', 'D shaft'], ['hex', 'Hex'], ['square', 'Square']];
  const THREADS = [['chunky', 'Chunky (prints best)'], ['metric', 'Metric (fits real ones)']];
  const LEANS = [['straight', 'Straight'], ['herring', 'Herringbone']];

  const items = [
    // ------------------------------------------------------------ the first eight
    { id: 'plate', name: 'Mounting plate', icon: '▬', old: { wide: 60, deep: 40, edge: 0, sunk: 'no', fill: 'solid' },
      fields: [mm('wide', 'Width', 10, 200, 60, 'x'), mm('deep', 'Depth', 10, 200, 40, 'y'), mm('thick', 'Thickness', 1, 40, 4, 'z', 0.5), mm('round', 'Corners', 0, 30, 6, 'x'), mm('edge', 'Soft edge', 0, 4, 1, 'x', 0.2),
        pick('fill', 'Middle', 'honey', [['solid', 'Solid'], ['honey', 'Honeycomb'], ['round', 'Round holes'], ['slats', 'Slats']]), mm('cell', 'Opening size', 3, 25, 6, 'x', 0.5, { if: p => p.fill !== 'solid' }),
        mm('holes', 'Screw holes', 0, 8, 4.5, 'x', 0.5), pick('sunk', 'Screw heads', 'yes', [['yes', 'Countersunk'], ['no', 'On top']], { if: p => p.holes > 0 })],
      build: p => {
        const W = p.wide, D = p.deep, t = p.thick, e = Math.min(p.edge, t * 0.6), r = p.holes / 2;
        const body = slab(W, D, p.round, soft(t, e, Math.min(0.5, e, t / 4)));
        const head = r && p.sunk === 'yes' ? Math.min(r, t - 0.8) : 0, off = Math.max(p.round * 0.45, 0) + r + head + 1.6, X = W / 2 - off, Y = D / 2 - off;
        const spots = r && X >= 0 && Y >= 0 ? [...new Set([[-X, -Y], [X, -Y], [X, Y], [-X, Y]].map(String))].map(q => q.split(',').map(Number)) : [];
        const holes = spots.map(([x, y]) => mv(add(mv(cyl(r, r, t + 2), 0, 0, -1), head > 0.1 && mv(cyl(r, r + head + 0.5, head + 0.5), 0, 0, t - head)), x, y));
        const cells = [], c = p.cell, rim = Math.max(4, e + 3), free = (x, y, hx, hy) => Math.abs(x) + hx <= W / 2 - rim && Math.abs(y) + hy <= D / 2 - rim
          && spots.every(([a, b]) => Math.hypot(Math.max(0, Math.abs(x - a) - hx), Math.max(0, Math.abs(y - b) - hy)) > r + head + 1.8)
          && Math.hypot(Math.max(0, Math.abs(x) + hx - (W / 2 - p.round)), Math.max(0, Math.abs(y) + hy - (D / 2 - p.round))) <= Math.max(0.01, p.round - rim * 0.7);
        if (p.fill === 'slats') {
          const step = c + 2.4, n = Math.floor((W - 2 * rim + 2.4) / step);
          for (let i = 0; i < n; i++) {                        // each slat is as long as the corners and the screws allow
            const x = (i - (n - 1) / 2) * step;
            let h = D / 2 - rim;
            while (h > c / 2 && !free(x, 0, c / 2, h)) h -= 0.5;
            if (h >= c / 2) cells.push(ext(pillPts(h * 2, c / 2).map(([a, b]) => [x - b, a]), t + 2));
          }
        } else if (p.fill !== 'solid') {
          const hex = p.fill === 'honey', px = c + 2, py = px * Math.sqrt(3) / 2, shape = hex ? hexagon(c) : ring(c / 2, 24), one = ext(shape, t + 2), hy = hex ? c / Math.sqrt(3) : c / 2;
          let ny = Math.floor((D / 2 - rim - hy) / py), nx = Math.ceil(W / px);
          for (let j = -ny; j <= ny; j++) for (let i = -nx; i <= nx; i++) { const x = (i + (j & 1 ? 0.5 : 0)) * px, y = j * py; if (free(x, y, c / 2, hy)) cells.push(mv(one, x, y)); }
        }
        return cut(body, holes, cells.length ? mv(add(cells), 0, 0, -1) : null);
      } },

    { id: 'tray', name: 'Open box', icon: '🗃', old: { wide: 50, deep: 40, tall: 25, cols: 1, rows: 1, front: 'full', foot: 'flat' },
      fields: [mm('wide', 'Width', 15, 220, 60, 'x'), mm('deep', 'Depth', 15, 220, 45, 'y'), mm('tall', 'Height', 5, 200, 28, 'z'), mm('wall', 'Wall', 0.8, 8, 2, 'x', 0.2), mm('round', 'Corners', 0, 30, 6, 'x'),
        num('cols', 'Columns', 1, 8, 3), num('rows', 'Rows', 1, 8, 1), pick('front', 'Front', 'full', [['full', 'Full height'], ['scoop', 'Finger notch'], ['low', 'Low, like a parts bin']]), pick('foot', 'Bottom', 'flat', [['flat', 'Flat'], ['stack', 'Stacks on another one']])],
      build: p => {
        const W = p.wide, D = p.deep, H = p.tall, w = Math.min(p.wall, W / 4, D / 4, H / 2), r = p.round, stack = p.foot === 'stack' && H > 12 + w, g = w + 0.35;
        const body = stack ? add(slab(W, D, r, [[0, g + 0.4], [0.4, g], [2.2 + E, g]]), slab(W, D, r, [[2.2, g], [2.2 + g, 0], [H, 0]])) : slab(W, D, r, [[0, 0.5], [0.5, 0], [H, 0]]);
        const b = Math.min(3, H / 4), z = stack ? Math.min(w, 2) : w;
        const zs = 2.2 + 0.41 * w, room = stack ? add(slab(W, D, r, [[z, g + w], [Math.max(z, zs) + E, g + w]]), slab(W, D, r, [[zs, g + w], [zs + g, w], [H + 1, w]]))
          : slab(W, D, r, [...[0, 1, 2, 3, 4].map(i => [w + b * (1 - Math.cos(i * 22.5 * RAD)), w + b * (1 - Math.sin(i * 22.5 * RAD))]), [H + 1, w]]);
        const t = Math.max(0.8, w * 0.7), top = Math.max(z + 1, H - 4), inner = [];     // dividers stop short of the rim, so a lid or a second box fits
        for (let i = 1; i < p.cols; i++) { const x = -W / 2 + w + (W - 2 * w) * i / p.cols; inner.push(box(x - t / 2, x + t / 2, -D / 2 + w / 2, D / 2 - w / 2, z - E, top)); }
        for (let i = 1; i < p.rows; i++) { const y = -D / 2 + w + (D - 2 * w) * i / p.rows; inner.push(box(-W / 2 + w / 2, W / 2 - w / 2, y - t / 2, y + t / 2, z - E, top)); }
        let out = cut(body, room);
        if (inner.length) out = add(out, both(add(inner), body));
        if (p.front === 'low') {
          const y0 = -D / 2, z1 = H * 0.45;
          out = cut(out, mv(alongX(ext([[y0 - 1, z1], [y0 + w, z1], [y0 + D * 0.45, H + 1], [y0 - 1, H + 1]], W + 2)), -W / 2 - 1));
        } else if (p.front === 'scoop') {
          const n = p.cols, cw = (W - 2 * w) / n, s = Math.min(cw * 0.32, H * 0.45, 14);
          for (let i = 0; i < n; i++) out = cut(out, mv(alongY(ext([...arc(s, 180, 360, 24, 0, H), [s + 1, H + 1], [-s - 1, H + 1]], w + 2)), -W / 2 + w + cw * (i + 0.5), -D / 2 - 1));
        }
        return out;
      } },

    { id: 'gear', name: 'Gear', icon: '⚙', old: { cut: 'straight', body: 'solid', hub: 0, shape: 'round', play: 0.1 },
      fields: [num('teeth', 'Teeth', 6, 60, 20), mm('module', 'Tooth size', 1, 4, 2, 'x', 0.25), mm('thick', 'Thickness', 1, 40, 8, 'z', 0.5), pick('cut', 'Teeth lean', 'straight', LEANS), pick('body', 'Middle', 'spokes', [['solid', 'Solid'], ['holes', 'Round holes'], ['spokes', 'Spokes']]),
        mm('bore', 'Shaft hole', 0, 20, 5, 'x', 0.5), pick('shape', 'Hole shape', 'round', SHAFTS, { if: p => p.bore > 0 }), mm('hub', 'Hub height', 0, 20, 3, 'z', 0.5), mm('play', 'Play', 0, 0.6, 0.15, 'x', 0.05)],
      build: p => {
        const m = p.module, rp = p.teeth * m / 2, ri = rp - 1.25 * m, t = p.thick, bore = Math.min(p.bore, 2 * (ri - 1.2) / (p.shape === 'square' ? 1.42 : p.shape === 'hex' ? 1.16 : 1)), out = gearOutline(p.teeth, m, p.play);
        let g;
        if (p.cut === 'herring') { const a = LEAN * t / 2 / rp / RAD, half = ext(out, t / 2, 4, a); g = add(half, mv(flip(half, [0, 0, 1]), 0, 0, t)); } else g = ext(out, t);
        const core = Math.min(ri - 0.5, Math.max(bore / 2 * (p.shape === 'square' ? 1.42 : 1.16) + Math.max(2, m), 4)), rim = ri - Math.max(1.6, m), gap = rim - core;
        if (p.body !== 'solid' && gap > 3) {
          if (p.body === 'holes') {
            const c = (rim + core) / 2, n = Math.max(3, Math.min(10, Math.floor(2 * Math.PI * c / (gap + 2.5)))), q = Math.min(gap / 2, c * Math.sin(Math.PI / n) - 1.2);
            g = cut(g, mv(add([...Array(n)].map((_, i) => ext(disc(q, c * Math.cos(i * 2 * Math.PI / n), c * Math.sin(i * 2 * Math.PI / n)), t + 2))), 0, 0, -1));
          } else {
            const n = p.teeth > 40 ? 6 : 5, w = Math.max(2, Math.min(6, gap * 0.35));
            const spokes = keep(M.CrossSection.union([...Array(n)].map((_, i) => keep(cs([[0, -w / 2], [rim + 1, -w / 2], [rim + 1, w / 2], [0, w / 2]]).rotate(i * 360 / n))))), f = Math.min(1.2, gap / 5);
            let win = keep(keep(cs(disc(rim)).subtract(cs(disc(core)))).subtract(spokes));
            win = keep(keep(win.offset(-f, 'Round', 2, 16)).offset(f, 'Round', 2, 16));       // rounded inside corners
            g = cut(g, mv(ext(win, t + 2), 0, 0, -1));
          }
        }
        if (p.hub) { const c = Math.min(0.6, p.hub / 2); g = add(g, mv(cyl(core, core, p.hub - c + E), 0, 0, t - E), mv(cyl(core, core - c, c), 0, 0, t + p.hub - c)); }
        return bore > 0.4 ? cut(g, mv(ext(shaft(p.shape, bore), t + p.hub + 2), 0, 0, -1)) : g;
      } },

    { id: 'hook', name: 'Hook', icon: '🪝', old: { style: 'wall', wall: 4, gap: 20, tall: 58, screw: 0 },
      fields: [pick('style', 'Kind', 'wall', [['wall', 'Wall hook'], ['double', 'Double coat hook'], ['door', 'Over a door or board']]), mm('tall', 'Height', 35, 160, 62, 'y'), mm('gap', 'Opening', 8, 60, 22, 'x'), mm('thick', 'Width', 4, 40, 14, 'z'), mm('wall', 'Strength', 3, 10, 5, 'x', 0.5),
        mm('board', 'Door thickness', 3, 60, 20, 'x', 0.5, { if: p => p.style === 'door' }), pick('screw', 'Screw holes', 4, screws(4), { if: p => p.style !== 'door' })],
      build: p => {
        const w = p.wall, h = p.thick, R = p.gap / 2 + w / 2, H = Math.max(p.tall, R + w / 2 + p.gap * 0.4 + 12), cy = R + w / 2, top = H - w / 2;
        // A J with its tip leaning out and ending in a small ball.
        const jay = (r, y, lip) => [...arc(r, 180, 345, 22, w / 2 + r, y), [w / 2 + 2 * r + lip * 0.12, y + lip * 0.55], [w / 2 + 2 * r + lip * 0.3, y + lip, w * 0.62]];
        const lip = p.gap * 0.42, parts = [stroke([[w / 2, top], ...jay(R, cy, lip)], w / 2, h)], tips = [cy + lip + w * 0.62];
        if (p.style === 'double') { const r = R * 0.6, y = cy + Math.max(H * 0.4, lip + r + w * 1.4), l2 = lip * 0.8; if (y + l2 + w < H) { parts.push(stroke(jay(r, y, l2), w / 2, h)); tips.push(y + l2 + w * 0.62); } }
        if (p.style === 'door') parts.push(stroke([[w / 2, top], [-p.board - w / 2, top], [-p.board - w / 2, top - Math.min(28, H * 0.45), w * 0.42]], w / 2, h));
        let out = add(parts);
        if (p.screw && p.style !== 'door') {
          const { R: head } = screwDims(p.screw);
          if (h >= head * 2 + 1) {
            const spots = [H - head - 3], low = tips[0] + head + 0.5, roof = p.style === 'double' && tips[1] ? cy + Math.max(H * 0.4, lip + R * 0.6 + w * 1.4) - R * 0.6 - w / 2 - head : spots[0] - head * 2 - 3;
            if (spots[0] - head < tips[tips.length - 1] - 1) spots.pop();
            if (low <= roof) spots.push(low);
            out = cut(out, spots.map(y => mv(alongX(sunkHole(p.screw, w, true)), 0, y, h / 2)));
          }
        }
        return out;
      } },

    { id: 'bracket', name: 'L bracket', icon: '⌊', old: { long: 40, tall: 40, style: 'solid', screw: 0, count: 1 },
      fields: [mm('long', 'Foot length', 15, 160, 45, 'x'), mm('tall', 'Height', 15, 160, 45, 'z'), mm('thick', 'Width', 5, 80, 24, 'y'), mm('wall', 'Wall', 2, 10, 4, 'x', 0.5), pick('style', 'Brace', 'ribs', [['ribs', 'Side ribs'], ['solid', 'Solid corner'], ['none', 'None']]), mm('brace', 'Brace size', 0, 120, 30, 'x', 1, { if: p => p.style !== 'none' }),
        pick('screw', 'Screw holes', 4, screws(4)), num('count', 'Holes each side', 1, 4, 2, { if: p => p.screw > 0 })],
      build: p => {
        const w = p.wall, Y = p.thick, L = Math.max(p.long, w * 2), H = Math.max(p.tall, w * 2), b = p.style === 'none' ? 0 : Math.min(p.brace, L - w, H - w), c = Math.min(5, Y / 4);
        const leg = n => { const s = rectPts(2 * n, Y, c).filter(q => q[0] >= 0); return ext([[0, -Y / 2], ...s.filter(q => q[1] < 0).sort((a, d) => a[0] - d[0] || a[1] - d[1]), ...s.filter(q => q[1] >= 0).sort((a, d) => d[0] - a[0] || a[1] - d[1]), [0, Y / 2]], w); };
        const foot = leg(L), wall = keep(leg(H).transform([0, 0, 1, 0, 0, -1, 0, 0, 1, 0, 0, 0, 0, 0, 0, 1])), s = p.screw && screwDims(p.screw), parts = [foot, wall];
        let rib = 0;
        if (b > 0.5) {
          const tri = t => mv(alongY(ext([[-w / 2, w / 2], [-w / 2, w + b], [-w, w + b], [-w - b, w], [-w - b, w / 2]].reverse(), t)), 0, -t / 2);
          if (p.style === 'solid') parts.push(both(tri(Y), box(0, L, -Y / 2, Y / 2, 0, H)));
          else { rib = Math.max(1.6, Math.min(4, w * 0.75, Y / 3)); const one = tri(rib); if (Y < rib * 3) parts.push(one); else parts.push(mv(one, 0, Y / 2 - rib / 2), mv(one, 0, rib / 2 - Y / 2)); }
        }
        const out = add(parts);
        if (!s || Y < s.R * 2 + 1) return out;
        const blocked = p.style === 'solid' || (rib && Y - 2 * rib < s.R * 2) ? b : 0, holes = [];
        [L, H].forEach((n, k) => {
          const a = w + blocked + s.R + 1, z = n - s.R - 2.5, fit = Math.min(p.count, Math.floor((z - a) / (s.R * 2 + 1)) + 1);
          for (let i = 0; i < fit; i++) { const x = fit === 1 ? (z + a) / 2 : a + (z - a) * i / (fit - 1); holes.push(k ? mv(alongX(sunkHole(p.screw, w, true)), 0, 0, x) : mv(sunkHole(p.screw, w), x)); }
        });
        return cut(out, holes);
      } },

    { id: 'screwhole', name: 'Screw hole', icon: '⌀', hole: true, old: { deep: 0, nut: 'no' },
      fields: [pick('size', 'Screw', 4, Object.keys(SCREW).map(Number).sort((a, b) => a - b).map(k => [k, 'M' + k])), pick('head', 'Head', 'sunk', [['sunk', 'Countersunk'], ['flat', 'Round or cap head'], ['none', 'Plain hole'], ['pilot', 'Tight, the screw cuts in']]), mm('len', 'Length', 4, 80, 20, 'z'),
        mm('deep', 'Sink the head', 0, 40, 0, 'z', 0.5, { if: p => p.head === 'sunk' || p.head === 'flat' }), pick('nut', 'Nut at the bottom', 'no', [['no', 'No'], ['yes', 'Hex pocket']], { if: p => p.head !== 'pilot' })],
      build: p => {
        const { r, R, nut, pilot } = screwDims(p.size), L = p.len, d = Math.min(p.deep, L - 1);
        if (p.head === 'pilot') return cyl(pilot, pilot, L);
        const parts = [cyl(r, r, L)];
        if (p.head === 'flat') { const k = Math.max(0.5, Math.min(L, p.size + d)); parts.push(mv(cyl(R, R, k), 0, 0, L - k)); }
        if (p.head === 'sunk') { const e = Math.min(L - 0.1, 0.4 + d), k = Math.min(R - r, L - e); parts.push(mv(cyl(R - k, R, k + E), 0, 0, L - e - k), mv(cyl(R, R, e), 0, 0, L - e)); }
        if (p.nut === 'yes') parts.push(ext(hexagon(nut), Math.min(L / 2, p.size * 0.85 + 0.4)));
        return add(parts);
      } },

    { id: 'keyhole', name: 'Hanging slot', icon: '🗝', hole: true, old: { style: 'simple', size: 4, drop: 12, apart: 0 },
      fields: [pick('style', 'Kind', 'hidden', [['hidden', 'Hidden, holds the screw head'], ['simple', 'Straight through']]), pick('size', 'Screw', 4, screws(4, '', [3, 4, 5])), mm('drop', 'Slide length', 6, 30, 12, 'y'), mm('thick', 'Depth', 3, 40, 7, 'z', 0.5), mm('apart', 'Second slot at', 0, 200, 0, 'x', 1)],
      build: p => {
        const s = screwDims(p.size), r = s.r - 0.05, R = s.R + 0.7, y = p.drop, T = p.thick, pill = (q, z) => [...lift(disc(q), z), ...lift(disc(q, 0, y), z)];
        let one = add(cyl(R, R, T), hull(pill(r, 0), pill(r, T)));
        if (p.style === 'hidden' && T > 1.6 + R - r) {         // z = 0 is the wall side: a narrow slot in front of a wide channel with sloped sides
          const roof = Math.min(1.5, T - 1.6 - (R - r));
          one = add(cyl(R, R, T), hull(pill(r, 0), pill(r, 1.7)), hull(pill(r, 1.6), pill(R, 1.6 + R - r), pill(R, T - roof), pill(R - roof, T)));
        }
        return p.apart > 2 * R ? add(one, mv(one, p.apart)) : one;
      } },

    { id: 'slot', name: 'Slots and vents', icon: '⬮', hole: true, old: { count: 1, gap: 3, ends: 'round', lean: 0, ledge: 0 },
      fields: [mm('len', 'Length', 6, 150, 30, 'x'), mm('wide', 'Width', 1, 20, 3.5, 'y', 0.5), mm('thick', 'Depth', 1, 40, 10, 'z', 0.5), num('count', 'How many', 1, 20, 5), mm('gap', 'Space between', 1, 20, 3, 'y', 0.5, { if: p => p.count > 1 }),
        pick('ends', 'Ends', 'round', [['round', 'Round'], ['square', 'Square']]), num('lean', 'Slant', -45, 45, 0, { unit: '°' }), mm('ledge', 'Ledge for screw heads', 0, 8, 0, 'y', 0.5)],
      build: p => {
        const L = Math.max(p.len, p.wide + 0.1), out = g => (p.ends === 'round' ? pillPts(L + 2 * g, p.wide / 2 + g) : rectPts(L + 2 * g, p.wide + 2 * g, 0)), T = p.thick;
        let one = ext(out(0), T);
        if (p.ledge) one = add(one, mv(ext(out(p.ledge), T / 2), 0, 0, T / 2));
        const step = (p.wide + 2 * p.ledge + p.gap) / Math.cos(p.lean * RAD), k = Math.tan(p.lean * RAD);
        return add([...Array(p.count)].map((_, i) => { const y = (i - (p.count - 1) / 2) * step; return mv(p.lean ? turned(one, p.lean) : one, 0 * k, y); }));
      } },

    // ------------------------------------------------------------ ten more
    { id: 'lid', name: 'Box lid', icon: '▔',
      fields: [mm('wide', 'Box width', 15, 220, 60, 'x'), mm('deep', 'Box depth', 15, 220, 45, 'y'), mm('wall', 'Box wall', 0.8, 8, 2, 'x', 0.2), mm('round', 'Box corners', 0, 30, 6, 'x'), pick('style', 'Kind', 'plug', [['plug', 'Drops into the box'], ['cap', 'Fits over the box']]), mm('skirt', 'Rim height', 3, 40, 8, 'z', 0.5, { if: p => p.style === 'cap' }),
        mm('over', 'Lip to lift it', 0, 8, 1.5, 'x', 0.5, { if: p => p.style === 'plug' }), pick('hole', 'Opening', 'none', [['none', 'Closed'], ['coin', 'Coin slot'], ['finger', 'Finger hole'], ['vents', 'Vents']]), mm('play', 'Play', 0.1, 0.8, 0.25, 'x', 0.05)],
      build: p => {
        const w = Math.min(p.wall, p.wide / 4, p.deep / 4), t = 2, cap = p.style === 'cap', g = cap ? p.play + Math.max(1.2, w * 0.8) : p.over, W = p.wide + 2 * g, D = p.deep + 2 * g, r = p.round + g;
        let out;
        if (cap) out = cut(slab(W, D, r, [[0, 1], [1, 0], [t + p.skirt, 0]]), slab(p.wide + 2 * p.play, p.deep + 2 * p.play, p.round + p.play, [[t, 0], [t + p.skirt - 0.6, 0], [t + p.skirt + E, -0.6]]));
        else {
          const i = w + p.play, n = Math.min(1.6, p.wide / 8), A = p.wide - 2 * i, B = p.deep - 2 * i, q = p.round - i, z = t + 3.2;
          out = add(slab(W, D, r, [[0, 0.8], [0.8, 0], [t, 0]]), cut(slab(A, B, q, [[t - 0.5, 0], [z - 0.7, 0], [z, 0.7]]), slab(A, B, q, [[t, n], [z + 1, n]])));
        }
        const T = t + 2, X = p.wide - 2 * w - 12, Y = p.deep - 2 * w - 10;
        if (p.hole === 'coin') out = cut(out, mv(ext(rectPts(Math.min(X, 32), 3.4, 1), T), 0, 0, -1));
        if (p.hole === 'finger') out = cut(out, mv(cyl(1, 1, T), 0, 0, -1), mv(cyl(Math.max(3, Math.min(11, X / 2, Y / 2)), Math.max(3, Math.min(11, X / 2, Y / 2)), T), 0, 0, -1));
        if (p.hole === 'vents') { const n = Math.max(1, Math.min(12, Math.floor((X + 3) / 6))); out = cut(out, [...Array(n)].map((_, i) => mv(ext(pillPts(Math.max(4, Y), 1.5).map(([a, b]) => [-b, a]), T), (i - (n - 1) / 2) * 6, 0, -1))); }
        return out;
      } },

    { id: 'hinge', name: 'Hinge', icon: '📖',
      fields: [mm('long', 'Length', 20, 200, 50, 'y'), mm('leaf', 'Leaf width', 8, 80, 20, 'x'), mm('thick', 'Thickness', 2, 8, 3, 'z', 0.5), num('knuckles', 'Knuckles', 3, 11, 5, { step: 2 }), mm('play', 'Gap in the joint', 0.25, 0.7, 0.4, 'x', 0.05), pick('screw', 'Screw holes', 4, screws(4)), num('count', 'Holes each side', 1, 6, 2, { if: p => p.screw > 0 })],
      build: p => {
        // Prints flat, already joined. Each knuckle has a cone that sits in a hollow of the next one, so it cannot slide apart.
        const t = p.thick, R = Math.max(t, t / 2 + 2), g = p.play, L = p.long, n = Math.min(p.knuckles, 2 * Math.floor((L / (R + 3) - 1) / 2) + 1 || 3, 11), N = Math.max(3, n), k = (L - (N - 1) * g) / N, X = R * 1.083 + g;
        const barrel = keep(M.CrossSection.hull([...disc(R), [0.414 * R, -R], [-0.414 * R, -R]])), c = Math.min(R - 0.8 - g * 1.4, k - 1.6), tip = c * 0.25;
        const cone = grow => alongY(cyl(c + grow, tip + grow, c - tip)), parts = [[], []];
        const s = p.screw && screwDims(p.screw);
        [0, 1].forEach(side => {
          const d = side ? 1 : -1, far = X + p.leaf, plate = slab(p.leaf + 6, L, 3, [[0, 0.4], [0.4, 0], [t - 0.6, 0], [t, 0.6]]);
          parts[side].push(both(mv(plate, d * (far - (p.leaf + 6) / 2)), box(side ? X : -far, side ? far : -X, -L, L, -1, t + 1)));
        });
        for (let i = 0; i < N; i++) {
          const side = i % 2, d = side ? 1 : -1, y = -L / 2 + i * (k + g), x0 = d < 0 ? -X - 1 : 0, x1 = d < 0 ? 0 : X + 1;
          let a = add(mv(alongY(ext(barrel, k)), 0, y, R), box(x0, x1, y, y + k, 0, t));
          if (i) a = cut(a, mv(cone(g * 1.4), 0, y - g - E, R), mv(alongY(cyl(tip + g * 1.4, tip + g * 1.4, c - tip + g)), 0, y - g, R));
          if (i < N - 1) a = add(a, mv(cone(0), 0, y + k - E, R));
          parts[side].push(a);
        }
        let holes = [];
        if (s && p.leaf >= s.R * 2 + 2) {
          const y = L / 2 - s.R - 2.5, fit = Math.max(1, Math.min(p.count, Math.floor(2 * y / (2 * s.R + 1)) + 1)), one = sunkHole(p.screw, t);
          for (let i = 0; i < fit; i++) [-1, 1].forEach(d => holes.push(mv(one, d * (X + p.leaf / 2), fit === 1 ? 0 : -y + 2 * y * i / (fit - 1))));
        }
        return cut(add(parts.flat()), holes);
      } },

    { id: 'bolt', name: 'Bolt', icon: '🔩',
      fields: [mm('size', 'Thickness', 6, 30, 10, 'x'), mm('len', 'Length', 6, 120, 28, 'z'), pick('head', 'Head', 'hex', [['hex', 'Hex'], ['thumb', 'Thumb screw'], ['cap', 'Cap with a hex key hole'], ['flat', 'Flat with a coin slot'], ['none', 'None, a threaded rod']]), mm('plain', 'Smooth part', 0, 80, 0, 'z', 1, { if: p => p.head !== 'none' }), pick('thread', 'Thread', 'chunky', THREADS)],
      build: p => {
        const d = p.size, r = d / 2, L = p.len, { P, deep, rod } = threadRod(d, p.thread === 'metric', L + 1, 0), b = deep + 0.3, smooth = p.head === 'none' ? 0 : Math.min(p.plain, L - 2 * P);
        let shank = both(mv(rod, 0, 0, -0.5), hull(...(p.head === 'none' ? [lift(disc(r - b), 0), lift(disc(r + 0.1), b)] : [lift(disc(r + 0.1), -0.5)]), lift(disc(r + 0.1), L - b), lift(disc(r - b), L)));
        if (smooth > 0) shank = add(shank, cyl(r, r, smooth), mv(cyl(r, r - deep, deep), 0, 0, smooth - E));
        if (p.head === 'none') return shank;
        const F = d * 1.6, h = p.head === 'flat' ? Math.max(2, d * 0.45) : p.head === 'cap' ? d * 0.9 : d * 0.65;
        let head;
        if (p.head === 'hex') { const q = F / Math.sqrt(3); head = both(ext(hexagon(F), h), hull(lift(disc(F / 2 * 0.98), 0), lift(disc(q), (q - F / 2) * 0.7), lift(disc(q), h - (q - F / 2) * 0.4), lift(disc(F / 2 * 1.06), h))); }
        else if (p.head === 'thumb') { const q = d * 1.25, n = Math.max(12, Math.round(q * 2)); head = both(ext(polar(n * 8, a => q - d * 0.045 * (1 - Math.cos(a * n))), h), hull(puck(0, 0, q, [[0, 0.8], [0.8, 0], [h - 0.8, 0], [h, 0.8]].map(([z, i]) => [z, i - 0.02])))); }
        else if (p.head === 'cap') head = cut(hull(lift(disc(d * 0.75 - 0.6), 0), lift(disc(d * 0.75), 0.6), lift(disc(d * 0.75), h)), mv(ext(hexagon(d * 0.8 + 0.3), d * 0.5 + 1), 0, 0, -1), mv(cyl(d * 0.47 + 0.2, r * 0.15, d * 0.42), 0, 0, d * 0.5 - E));
        else head = cut(add(cyl(d * 0.95, d * 0.95, 0.8), mv(cyl(d * 0.95, d * 0.5, d * 0.45), 0, 0, 0.8 - E)), mv(alongX(ext([[-1.1, -1], [1.1, -1], [1.1, d * 0.14], [0.1, d * 0.14 + 1], [-0.1, d * 0.14 + 1], [-1.1, d * 0.14]], 2 * d)), -d));
        const base = p.head === 'flat' ? 0.8 + d * 0.45 - E : h;
        return add(head, mv(shank, 0, 0, base - 0.4), p.head === 'cap' ? null : mv(cyl(r - deep, r - deep, 0.6), 0, 0, base - 0.6));
      } },

    { id: 'nut', name: 'Nut', icon: '⬡',
      fields: [mm('size', 'Bolt thickness', 6, 30, 10, 'x'), mm('tall', 'Height', 3, 40, 8, 'z', 0.5), pick('style', 'Kind', 'hex', [['hex', 'Hex'], ['flange', 'Hex with a washer'], ['wing', 'Wing nut'], ['thumb', 'Round, ridged'], ['square', 'Square']]), pick('thread', 'Thread', 'chunky', THREADS), mm('play', 'Play', 0.05, 0.6, 0.2, 'x', 0.05)],
      build: p => {
        const d = p.size, H = p.tall, F = d * 1.6, q = F / Math.sqrt(3), { deep, rod } = threadRod(d, p.thread === 'metric', H + 2, p.play), r = d / 2 + p.play, bev = (R, c) => hull(lift(disc(R - c), 0), lift(disc(R), c), lift(disc(R), H - c), lift(disc(R - c), H)), c = Math.min(q - F / 2, H / 3);
        let body;
        if (p.style === 'square') body = slab(F, F, 1, [[0, 0.6], [0.6, 0], [H - 0.6, 0], [H, 0.6]]);
        else if (p.style === 'thumb') { const R = d * 1.05 + 2, n = Math.round(R * 2.2); body = both(ext(polar(n * 8, a => R - 0.5 * (1 - Math.cos(a * n))), H), bev(R, Math.min(1, H / 4))); }
        else if (p.style === 'wing') {
          const R = d * 0.8 + 1, a = d * 1.9 + 3, up = Math.max(H * 1.3, d * 1.1), w = Math.max(1.5, d * 0.16);
          const wing = s => hull([0, up * 0.95].flatMap((z, i) => [-1, 1].flatMap(o => ring(i ? w : w * 0.9, 12, s * (i ? a - w * 2 : R * 0.6), 0).map(v => [v[0], v[1], z + (z ? 0 : 0) + (o > 0 ? E : 0)]))), ring(w, 12, s * a * 0.86, 0).map(v => [v[0], v[1], up]), ring(w, 12, s * a * 0.62, 0).map(v => [v[0], v[1], up]), ring(w, 12, s * (R + 1), 0).map(v => [v[0], v[1], 0]), ring(w, 12, s * (R * 0.6), 0).map(v => [v[0], v[1], H]));
          body = add(bev(R, 0.6), wing(1), wing(-1));
        } else { body = both(ext(hexagon(F), H), bev(q, c * 0.7)); if (p.style === 'flange') { const f = Math.min(2, H / 3); body = add(body, hull(lift(disc(d * 1.15), 0), lift(disc(d * 1.15), f * 0.5), lift(disc(d * 0.95), f))); } }
        const e = deep + 0.4;
        return cut(body, mv(rod, 0, 0, -1), mv(cyl(r + 0.4, r - e, e + 0.4), 0, 0, -E), mv(cyl(r - e, r + 0.4 + 10, e + 10.4), 0, 0, H - e - 0.4 + E));
      } },

    { id: 'knob', name: 'Knob', icon: '🎛',
      fields: [pick('style', 'Grip', 'flutes', [['flutes', 'Scalloped'], ['star', 'Star'], ['ridges', 'Fine ridges'], ['smooth', 'Smooth']]), mm('wide', 'Width', 10, 100, 32, 'x'), mm('tall', 'Height', 5, 60, 16, 'z', 0.5), mm('soft', 'Rounded top', 0.4, 15, 3, 'z', 0.2), mm('bore', 'Shaft hole', 0, 25, 6, 'x', 0.1), pick('shape', 'Hole shape', 'd', SHAFTS, { if: p => p.bore > 0 }), mm('deep', 'Hole depth', 2, 60, 11, 'z', 0.5, { if: p => p.bore > 0 }), pick('mark', 'Pointer line', 'yes', [['yes', 'Yes'], ['no', 'No']])],
      build: p => {
        const R = p.wide / 2, H = p.tall, s = Math.min(p.soft, H * 0.7, R * 0.7);
        const n = Math.max(6, Math.round(R / 1.7)), k = Math.max(16, Math.round(R * 2.4));
        const f = { flutes: a => R - R * 0.11 * Math.pow(0.5 - 0.5 * Math.cos(a * n), 1.6), star: a => R * (0.84 + 0.16 * Math.cos(a * 5)), ridges: a => R - 0.45 * (1 - Math.cos(a * k)) }[p.style];
        const shell = hull(soft(H, s, 0.8).map(([z, i]) => lift(ring(R - i, 72), z)));
        let out = f ? both(ext(polar(p.style === 'ridges' ? k * 8 : 180, f), H), shell) : shell;
        if (p.bore) {                                          // the hole closes in a cone, so its roof needs no support
          const deep = Math.min(p.deep, H - 1.6), sh = shaft(p.shape, Math.min(p.bore, p.wide * 0.6)), c = Math.min(p.bore * 0.4, Math.max(0, H - 1.2 - deep));
          out = cut(out, mv(ext(sh, deep + 1), 0, 0, -1), c > 0.3 && mv(ext(sh, c, 0, 0, Math.max(0.1, 1 - 2 * c / p.bore)), 0, 0, deep - E));
        }
        if (p.mark === 'yes') { const w = Math.max(1.2, R * 0.09); out = cut(out, hull([H - 0.8, H + 1].flatMap(z => [...lift(disc(w / 2, 0, R * 0.35), z), ...lift(disc(w / 2, 0, R + 1), z)])), box(-w / 2, w / 2, R - (p.style === 'star' ? R * 0.3 : R * 0.13) - 0.4, R + 1, H - s - 0.8, H + 1)); }
        return out;
      } },

    { id: 'handle', name: 'Pull handle', icon: '🚪', turn: 180,
      fields: [pick('style', 'Shape', 'bow', [['bow', 'Bow'], ['bar', 'Straight bar'], ['wave', 'Finger grips']]), mm('span', 'Between screws', 32, 200, 96, 'x'), mm('out', 'Stands out', 18, 70, 32, 'y'), mm('bar', 'Bar thickness', 5, 20, 9, 'y', 0.5), mm('thick', 'Width', 8, 40, 14, 'z'), pick('screw', 'Screws from behind', 4, screws(4))],
      build: p => {
        const r = p.bar / 2, a = p.span / 2, y = p.out - r, foot = r * 1.3, pts = [];
        if (p.style === 'bow') for (let i = 0; i <= 40; i++) { const t = Math.PI * (1 - i / 40), c = Math.cos(t); pts.push([a * Math.sign(c) * Math.pow(Math.abs(c), 0.62), y * Math.pow(Math.sin(t), 0.62)]); }
        else {
          const q = Math.min(y * 0.6, a * 0.5, 14);
          pts.push([-a, 0], ...arc(q, 180, 90, 8, -a + q, y - q), ...arc(q, 90, 0, 8, a - q, y - q), [a, 0]);
          if (p.style === 'wave') { const x0 = a - q, n = Math.max(2, Math.round(2 * x0 / 21)), mid = []; for (let i = 1; i < n * 8; i++) mid.push([-x0 + 2 * x0 * i / (n * 8), y + Math.min(2.2, r * 0.45) * (Math.cos(i / 8 * 2 * Math.PI) - 1) / 2]); pts.splice(10, 0, ...mid); }
        }
        const line = [[-a, -foot, foot], [-a, 2, foot], ...pts.filter(q => q[1] > 5), [a, 2, foot], [a, -foot, foot]];
        const out = both(stroke(line, r, p.thick), box(-a - 50, a + 50, 0, p.out + 50, -1, p.thick + 1));
        if (!p.screw || p.thick < p.screw + 3) return out;
        const { pilot } = screwDims(p.screw), hole = ext(tear(pilot), Math.min(16, p.out * 0.6) + 1);
        return cut(out, [-a, a].map(x => mv(alongY(hole), x, -1, p.thick / 2)));
      } },

    { id: 'clip', name: 'Cable clip', icon: '🔌', turn: 180,
      fields: [mm('size', 'Cable thickness', 2, 40, 6, 'x', 0.5), num('count', 'Cables', 1, 8, 3), mm('thick', 'Width', 5, 40, 12, 'z'), mm('wall', 'Wall', 1.2, 5, 1.8, 'x', 0.2), num('mouth', 'Opening', 50, 95, 72, { unit: '%' }), pick('screw', 'Hold with', 4, [[0, 'Tape or glue'], [3, 'M3 screws'], [4, 'M4 screws'], [5, 'M5 screws']])],
      build: p => {
        const w = p.wall, r = p.size / 2 + 0.15, m = r + w / 2, base = Math.max(2.4, w), cy = base + r + 0.2, open = Math.asin(p.mouth / 100) / RAD, step = 2 * m + w + Math.max(2, r * 0.35), n = p.count, half = (n - 1) * step / 2 + m;
        const s = p.screw && screwDims(p.screw), tab = s ? s.R * 2 + 4 : 2, end = half + w / 2 + tab, parts = [];
        const lv = [[0, 0.5], [0.5, 0], [p.thick - 0.5, 0], [p.thick, 0.5]], c = base / 2 - E;
        parts.push(hull(puck(-end + c, base / 2, c, lv), puck(end - c, base / 2, c, lv)));
        const tip = d => { const a = (90 + d * open) * RAD; return [m * Math.cos(a) - d * (w * 0.5 + r * 0.12), cy + m * Math.sin(a) + w * 0.6 + r * 0.12]; };
        const one = add(stroke([tip(1), ...arc(m, 90 + open, 450 - open, 28, 0, cy), tip(-1)], w / 2, p.thick), box(-r * 0.7, r * 0.7, base * 0.6, cy - r * 0.72 - w * 0.2, 0.5, p.thick - 0.5));
        for (let i = 0; i < n; i++) parts.push(mv(one, -half + m + i * step));
        let out = cut(add(parts), [...Array(n)].map((_, i) => mv(cyl(r, r, p.thick + 2), -half + m + i * step, cy, -1)));
        if (s && p.thick >= s.R * 2) out = cut(out, [-1, 1].map(d => mv(alongY(sunkHole(p.screw, base, true)), d * (end - s.R - 1.6), 0, p.thick / 2)));
        return out;
      } },

    { id: 'post', name: 'Screw post', icon: '🗼',
      fields: [pick('kind', 'Top', 'tap', [['tap', 'Screw cuts in'], ['insert', 'Heat-set insert'], ['through', 'Hole all the way'], ['peg', 'Peg for a circuit board']]), pick('size', 'Screw', 3, screws(3, '', [2, 2.5, 3, 4, 5, 6])), mm('tall', 'Height', 3, 80, 14, 'z', 0.5), mm('wall', 'Wall', 1.2, 6, 2.2, 'x', 0.2), num('ribs', 'Ribs', 0, 8, 4), mm('foot', 'Foot', 0, 15, 4, 'x', 0.5)],
      build: p => {
        const s = screwDims(p.size), H = p.tall, hr = { tap: s.pilot, insert: s.insert, through: s.r, peg: s.pilot }[p.kind], r = hr + p.wall, parts = [hull(lift(disc(r), 0), lift(disc(r), H - 0.4), lift(disc(r - 0.4), H))], f = Math.min(1.6, H / 4);
        if (p.foot) parts.push(hull(lift(disc(r + p.foot - 0.3), 0), lift(disc(r + p.foot), 0.3), lift(disc(r + p.foot), f)));
        if (p.ribs) { const o = r + (p.foot ? p.foot * 0.85 : Math.min(6, H * 0.4)), t = Math.max(1.2, p.wall * 0.6), top = H * 0.8, rib = hull([-t / 2, t / 2].flatMap(y => [[0, y, 0], [o, y, 0], [o, y, f + 0.2], [r * 0.9, y, top], [0, y, top]])); for (let i = 0; i < p.ribs; i++) parts.push(turned(rib, i * 360 / p.ribs)); }
        if (p.kind === 'peg') { const q = p.size / 2 - 0.1; parts.push(mv(cyl(q, q, 2.4 + E), 0, 0, H - E), mv(cyl(q, q * 0.6, q * 0.4), 0, 0, H + 2.4 - E)); return add(parts); }
        const z = p.kind === 'through' ? -1 : Math.min(1.2, H / 4);
        return cut(add(parts), mv(cyl(hr, hr, H + 2), 0, 0, z), mv(cyl(hr, hr + 1.5, 1.5), 0, 0, H - 0.5));
      } },

    { id: 'rack', name: 'Gear rack', icon: '🪜', turn: 180,
      fields: [num('teeth', 'Teeth', 3, 60, 14), mm('module', 'Tooth size', 1, 4, 2, 'x', 0.25), mm('thick', 'Thickness', 1, 40, 8, 'z', 0.5), mm('back', 'Back', 2, 30, 5, 'y', 0.5), pick('cut', 'Teeth lean', 'straight', LEANS), pick('screw', 'Screw holes', 0, screws(0), { if: p => p.back >= 8 }), mm('play', 'Play', 0, 0.6, 0.15, 'x', 0.05)],
      build: p => {
        const m = p.module, P = Math.PI * m, L = P * p.teeth, y0 = p.back + 1.25 * m, t = p.thick, h = u => Math.PI * m / 4 - p.play / 2 - u * TAN, pts = [];
        for (let i = -1; i <= p.teeth; i++) { const x = (i + 0.5) * P - L / 2; pts.push([x - h(-1.25 * m), p.back], [x - h(m), y0 + m], [x + h(m), y0 + m], [x + h(-1.25 * m), p.back]); }
        const outline = [[-L / 2 - 2 * P, 0], [L / 2 + 2 * P, 0], [L / 2 + 2 * P, p.back], ...pts.reverse(), [-L / 2 - 2 * P, p.back]];
        let g;
        if (p.cut === 'herring') { const half = keep(ext(outline, t / 2).transform([1, 0, 0, 0, 0, 1, 0, 0, LEAN, 0, 1, 0, 0, 0, 0, 1])); g = add(half, mv(flip(half, [0, 0, 1]), 0, 0, t)); } else g = ext(outline, t);
        g = both(g, box(-L / 2, L / 2, -1, y0 + 2 * m, -1, t + 1));
        const s = p.screw && p.back >= 8 && screwDims(p.screw);
        if (!s) return g;
        const k = Math.min(s.R - s.r, (p.back - 1) / 2 - s.r, t - 0.8), n = Math.max(1, Math.round(L / 45)), one = add(mv(cyl(s.r, s.r, t + 2), 0, 0, -1), k > 0.1 && mv(cyl(s.r, s.r + k + 0.5, k + 0.5), 0, 0, t - k));
        return p.back / 2 > s.r + 0.8 ? cut(g, [...Array(n)].map((_, i) => mv(one, -L / 2 + L * (i + 0.5) / n, p.back / 2))) : g;
      } },

    { id: 'pocket', name: 'Magnet or nut pocket', icon: '🧲', hole: true,
      fields: [pick('kind', 'For', 'round', [['round', 'Round magnet'], ['bar', 'Bar magnet'], ['nut', 'Hex nut']]), mm('wide', 'Magnet width', 2, 40, 8, 'x', 0.5, { if: p => p.kind !== 'nut' }), mm('long', 'Magnet length', 2, 80, 20, 'x', 0.5, { if: p => p.kind === 'bar' }), pick('size', 'Nut', 4, screws(4, '', [2, 2.5, 3, 4, 5, 6, 8]), { if: p => p.kind === 'nut' }), mm('tall', 'Depth', 0.5, 30, 3, 'z', 0.1),
        mm('play', 'Play', 0, 0.6, 0.15, 'x', 0.05, { if: p => p.kind !== 'nut' }), pick('grip', 'Grip ribs', 'yes', [['yes', 'Yes, press it in'], ['no', 'No, glue it in']], { if: p => p.kind === 'round' }), mm('apart', 'Second one at', 0, 200, 0, 'x')],
      build: p => {
        const r = p.wide / 2 + p.play, H = p.tall, c = Math.min(0.5, H / 3), nut = screwDims(p.size).nut;
        const out = g => (p.kind === 'nut' ? hexagon(nut + 2 * g) : p.kind === 'bar' ? rectPts(p.long + 2 * p.play + 2 * g, p.wide + 2 * p.play + 2 * g, 0.4) : disc(r + g));
        let one = ext(out(0), H);
        if (p.kind === 'round' && p.grip === 'yes' && r > 1.8) one = cut(one, [0, 1, 2].map(i => mv(cyl(0.6, 0.6, H + 1, 12), (r + 0.22) * Math.cos(i * 2.0944), (r + 0.22) * Math.sin(i * 2.0944), c)));   // three thin ribs squeeze the magnet
        one = add(one, hull(lift(out(c), 0), lift(out(0), c)));
        return p.apart > (p.kind === 'bar' ? p.long : p.wide) + 2 ? add(one, mv(one, p.apart)) : one;
      } }
  ];

  // ---- Manifold -> three.js, with smooth shading over curves and hard edges elsewhere
  function toGeometry(solid) {
    const m = solid.getMesh(), v = m.vertProperties, t = m.triVerts, s = m.numProp, n = t.length, id = new Uint32Array(v.length / s).map((_, i) => i);
    for (let i = 0; i < m.mergeFromVert.length; i++) id[m.mergeFromVert[i]] = m.mergeToVert[i];
    const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), face = new Float32Array(n), at = new Map();
    for (let i = 0; i < n; i++) for (let k = 0; k < 3; k++) pos[i * 3 + k] = v[t[i] * s + k];
    for (let i = 0; i < n; i += 3) {
      const o = i * 3, ax = pos[o + 3] - pos[o], ay = pos[o + 4] - pos[o + 1], az = pos[o + 5] - pos[o + 2], bx = pos[o + 6] - pos[o], by = pos[o + 7] - pos[o + 1], bz = pos[o + 8] - pos[o + 2];
      face[i] = ay * bz - az * by; face[i + 1] = az * bx - ax * bz; face[i + 2] = ax * by - ay * bx;
      for (let k = 0; k < 3; k++) { const q = id[t[i + k]]; if (at.has(q)) at.get(q).push(i); else at.set(q, [i]); }
    }
    for (let i = 0; i < n; i++) {
      const f = i - i % 3, a = [face[f], face[f + 1], face[f + 2]], la = Math.hypot(...a) || 1;
      let x = 0, y = 0, z = 0;
      at.get(id[t[i]]).forEach(g => { const l = Math.hypot(face[g], face[g + 1], face[g + 2]) || 1; if ((a[0] * face[g] + a[1] * face[g + 1] + a[2] * face[g + 2]) / la / l > 0.85) { x += face[g]; y += face[g + 1]; z += face[g + 2]; } });
      const l = Math.hypot(x, y, z) || 1;
      nor[i * 3] = x / l; nor[i * 3 + 1] = y / l; nor[i * 3 + 2] = z / l;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
    return g;
  }

  items.forEach(i => {
    const make = i.build;
    i.solid = make;                                            // tools/workshop-useful/check.mjs measures the solids themselves
    // Without WebAssembly the cards are left out; a saved project still opens, with a plain block in the shape's place.
    if (!M) { i.hidden = true; i.build = () => new THREE.BoxGeometry(30, 30, 10); return; }
    i.build = p => { bin = []; try { const s = make(p); return toGeometry(i.turn ? turned(s, i.turn) : s); } finally { bin.forEach(x => x.delete()); bin = []; } };
  });
  return { id: 'useful', name: 'Useful', items };
}
