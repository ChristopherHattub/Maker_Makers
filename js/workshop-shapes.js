// Workshop shape catalog: the sets shown in the Add panel. See docs/workshop.md.
//
// Each shape: { id, name, icon, build(params), fields, hole }. build returns a Z-up BufferGeometry in mm. Every shape must be closed
// (no open edges), or Cut and slicers misbehave.
//   fields  sliders in the edit panel: { k, label, min, max, step, d (default), unit } or { k, label, d, options: [[value, label]] }
//   hole    the shape is added as a hole (it cuts the shapes it touches)
// A shape with `gen` stands for a generator page: double-click it in the scene to open that generator's controls.

// ---------------------------------------------------------------- outlines

// Closed point loops ([[x, y], ...]) -> THREE.Shape list. A loop inside another becomes its hole, one inside that is solid again.
function wsShapesFromLoops(loops) {
  const area = l => l.reduce((s, p, i) => { const q = l[(i + 1) % l.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0) / 2;
  const inside = (p, l) => { let c = false; for (let i = 0, j = l.length - 1; i < l.length; j = i++) if ((l[i][1] > p[1]) !== (l[j][1] > p[1]) && p[0] < (l[j][0] - l[i][0]) * (p[1] - l[i][1]) / (l[j][1] - l[i][1]) + l[i][0]) c = !c; return c; };
  const list = loops.map(l => l.filter((p, i) => { const q = l[(i + 1) % l.length]; return Math.hypot(p[0] - q[0], p[1] - q[1]) > 1e-5; }))
    .filter(l => l.length > 2 && Math.abs(area(l)) > 1e-6).map(l => ({ l, a: Math.abs(area(l)) })).sort((x, y) => y.a - x.a);
  const out = [];
  list.forEach((x, i) => {
    const around = list.slice(0, i).filter(y => inside(x.l[0], y.l));
    x.depth = around.length;
    const path = pts => pts.map(p => new THREE.Vector2(p[0], p[1]));
    if (x.depth % 2 === 0) { x.shape = new THREE.Shape(path(x.l)); out.push(x.shape); return; }
    const host = around.filter(y => y.depth === x.depth - 1).pop();
    if (host && host.shape) host.shape.holes.push(new THREE.Path(path(x.l)));
  });
  return out;
}

const wsExtrude = (shape, depth) => new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: false, curveSegments: 16 });

// Joins several geometries into one plain triangle list.
function wsMergeGeo(list) {
  return THREE.BufferGeometryUtils.mergeBufferGeometries(list.map(g => { const n = g.index ? g.toNonIndexed() : g; n.deleteAttribute('uv'); return n; }));
}

// ---------------------------------------------------------------- text

const wsGlyphs = {};
// Letter outlines come from the Text Generator's fonts (programs/shared/fonts-text.js, units of 1/250 em).
function wsGlyph(font, ch) {
  const key = font + ch;
  if (key in wsGlyphs) return wsGlyphs[key];
  const g = FONTDATA[font].g[ch];
  if (!g) return (wsGlyphs[key] = null);
  const loops = [];
  let x = 0, y = 0, cur = null;
  g[1].replace(/([mlq])([^mlqz]*)/g, (_, op, args) => {
    const n = args.split(',').map(Number);
    if (op === 'm') { [x, y] = n; cur = [[x, y]]; loops.push(cur); }
    else if (op === 'l') { x += n[0]; y += n[1]; cur.push([x, y]); }
    else {
      const [cx, cy, ex, ey] = [x + n[0], y + n[1], x + n[2], y + n[3]], k = 6;
      for (let i = 1; i <= k; i++) { const t = i / k, u = 1 - t; cur.push([u * u * x + 2 * u * t * cx + t * t * ex, u * u * y + 2 * u * t * cy + t * t * ey]); }
      x = ex; y = ey;
    }
  });
  return (wsGlyphs[key] = { adv: g[0], loops });
}

// Text as a solid. `size` is roughly the height of a capital letter times 1.4, as in the first version of the Workshop.
function wsTextGeo(p) {
  const text = String(p.text || ' '), f = FONTDATA[p.font];
  if (!f || [...text].some(c => c !== '\n' && !f.g[c])) return wsPixelText(p);         // emoji and other alphabets
  const k = p.size * 0.72 / f.cap, parts = [];
  let w = 0;
  const lines = text.split('\n').map(line => {
    let x = 0;
    const shapes = [];
    [...line].forEach(c => {
      const g = wsGlyph(p.font, c);
      wsShapesFromLoops(g.loops.map(l => l.map(([a, b]) => [(a + x) * k, b * k]))).forEach(s => shapes.push(s));
      x += g.adv;
    });
    w = Math.max(w, x * k);
    return { shapes, w: x * k };
  });
  lines.forEach((l, i) => l.shapes.forEach(s => parts.push(wsExtrude(s, p.thickness).translate((w - l.w) / 2, -i * p.size * 1.25, 0))));
  if (!parts.length) parts.push(new THREE.BoxGeometry(1, 1, p.thickness));
  return wsMergeGeo(parts);
}

// Any other character: drawn on a canvas and turned into merged boxes, so everything on the keyboard works with no font file.
function wsPixelText(p) {
  const lines = String(p.text || ' ').split('\n'), longest = Math.max(...lines.map(l => l.length), 1);
  const px = Math.max(12, Math.min(56, Math.floor(6000 / longest))), c = document.createElement('canvas'), ctx = c.getContext('2d');
  const font = `bold ${px}px "Helvetica Neue", Arial, sans-serif`;
  ctx.font = font;
  const w = Math.max(8, Math.ceil(Math.max(...lines.map(l => ctx.measureText(l).width))) + 8), h = Math.ceil(px * 1.25 * lines.length);
  c.width = w; c.height = h;
  ctx.font = font; ctx.fillStyle = '#000'; ctx.textBaseline = 'top';
  lines.forEach((l, i) => ctx.fillText(l, 4, i * px * 1.25 + 4));
  const d = ctx.getImageData(0, 0, w, h).data, ps = p.size / px;            // mm per pixel
  const on = (x, y) => d[(y * w + x) * 4 + 3] > 110;
  const boxes = [], open = {};                                             // merge runs vertically into larger rectangles
  for (let y = 0; y <= h; y++) {
    const runs = {};
    if (y < h) for (let x = 0; x < w;) {
      if (!on(x, y)) { x++; continue; }
      let e = x; while (e < w && on(e, y)) e++;
      runs[x + ',' + e] = 1; x = e;
    }
    Object.keys(open).forEach(k => { if (!runs[k]) { boxes.push([k, open[k], y]); delete open[k]; } });
    Object.keys(runs).forEach(k => { if (!(k in open)) open[k] = y; });
  }
  const parts = boxes.map(([k, y0, y1]) => {
    const [x0, x1] = k.split(',').map(Number), bw = (x1 - x0) * ps, bh = (y1 - y0) * ps;
    return new THREE.BoxGeometry(bw, bh, p.thickness).translate(x0 * ps + bw / 2, -(y0 * ps) - bh / 2, p.thickness / 2);
  });
  return wsMergeGeo(parts.length ? parts : [new THREE.BoxGeometry(1, 1, p.thickness)]);
}

// ---------------------------------------------------------------- catalog

function wsCatalog() {
  const T = THREE;
  const U = g => g.rotateX(Math.PI / 2);                       // Y-up primitive -> Z-up
  const merge = wsMergeGeo, extrude = wsExtrude;
  const at = (g, x, y, z) => g.translate(x, y, z);
  const poly = pts => { const s = new T.Shape(); pts.forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y))); s.closePath(); return s; };
  const ngon = (n, r, rot = 0) => poly([...Array(n)].map((_, i) => [Math.cos(rot + i * 2 * Math.PI / n) * r, Math.sin(rot + i * 2 * Math.PI / n) * r]));
  const circle = (x, y, r) => new T.Path().absarc(x, y, r, 0, Math.PI * 2, true);
  const fromTris = pos => { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.computeVertexNormals(); return g; };

  // Turns a closed outline ([radius, height], counter-clockwise) round the Z axis. Always closed, also with few sides or a hole.
  const spin = (outline, sides, rot = 0) => {
    const pos = [], pt = (p, i) => { const a = rot + (i % sides) * 2 * Math.PI / sides; return [Math.max(0, p[0]) * Math.cos(a), Math.max(0, p[0]) * Math.sin(a), p[1]]; };
    outline.forEach((p, k) => {
      const q = outline[(k + 1) % outline.length];
      if (p[0] < 1e-6 && q[0] < 1e-6) return;
      for (let i = 0; i < sides; i++) {
        const a = pt(p, i), b = pt(p, i + 1), c = pt(q, i + 1), d = pt(q, i);
        if (p[0] > 1e-6) pos.push(...a, ...b, ...c);
        if (q[0] > 1e-6) pos.push(...a, ...c, ...d);
      }
    });
    return fromTris(pos);
  };
  const arc = (r, a0, a1, n, x = 0, y = 0) => [...Array(n + 1)].map((_, i) => { const a = (a0 + (a1 - a0) * i / n) * Math.PI / 180; return [x + r * Math.cos(a), y + r * Math.sin(a)]; });

  // One slider set for everything with straight sides: cylinder, cone, pyramid, prism and tube.
  const columnFields = (sides, top) => [
    { k: 'sides', label: 'Sides', min: 3, max: 64, step: 1, d: sides },
    { k: 'top', label: 'Top width', min: 0, max: 150, step: 5, d: top, unit: '%' },
    { k: 'bore', label: 'Hollow', min: 0, max: 90, step: 5, d: 0, unit: '%' }];
  const column = r => p => {
    const t = p.top / 100, b = p.bore / 100, rot = p.sides % 2 ? Math.PI / 2 : Math.PI / p.sides;
    if (b && t) return spin([[r * b, 0], [r, 0], [r * t, 30], [r * t * b, 30]], p.sides, rot);
    if (b) return spin([[r * b, 0], [r, 0], [0, 30], [0, 30 * b]], p.sides, rot);
    return spin([[0, 0], [r, 0], [r * t, 30], [0, 30]], p.sides, rot);
  };

  const roundBox = (w, d, h, r) => {
    r = Math.min(r, w / 2, d / 2, h / 2);
    if (r < 0.05) return new T.BoxGeometry(w, d, h);
    const n = 6, half = [w / 2, d / 2, h / 2], pos = [];
    const steps = a => { const o = []; for (let i = n; i >= 0; i--) o.push(-(half[a] - r) - r * Math.tan(i / n * Math.PI / 4)); for (let i = 0; i <= n; i++) o.push(half[a] - r + r * Math.tan(i / n * Math.PI / 4)); return o; };
    const put = v => {
      const c = v.map((x, a) => Math.max(-(half[a] - r), Math.min(half[a] - r, x))), q = v.map((x, a) => x - c[a]), l = Math.hypot(...q) || 1;
      return c.map((x, a) => x + q[a] / l * r);
    };
    for (let a = 0; a < 3; a++) {
      const b = (a + 1) % 3, c = (a + 2) % 3, sb = steps(b), sc = steps(c);
      [-1, 1].forEach(s => {
        for (let i = 0; i + 1 < sb.length; i++) for (let j = 0; j + 1 < sc.length; j++) {
          const q = [[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]].map(([x, y]) => { const v = []; v[a] = s * half[a]; v[b] = sb[x]; v[c] = sc[y]; return put(v); });
          if (s < 0) q.reverse();
          [[0, 1, 2], [0, 2, 3]].forEach(t => {
            const [A, B, C] = t.map(k => q[k]), same = (x, y) => Math.hypot(x[0] - y[0], x[1] - y[1], x[2] - y[2]) < 1e-6;
            if (!same(A, B) && !same(B, C) && !same(A, C)) pos.push(...A, ...B, ...C);
          });
        }
      });
    }
    return fromTris(pos);
  };

  const heart = () => {
    const s = new T.Shape();
    s.moveTo(0, -14); s.bezierCurveTo(-22, 2, -14, 16, 0, 8); s.bezierCurveTo(14, 16, 22, 2, 0, -14);
    return s;
  };
  const roundRect = (w, h, r) => {
    r = Math.min(r, w / 2 - 0.01, h / 2 - 0.01);
    if (r < 0.05) return poly([[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2]]);
    return poly([...arc(r, 0, 90, 8, w / 2 - r, h / 2 - r), ...arc(r, 90, 180, 8, -w / 2 + r, h / 2 - r), ...arc(r, 180, 270, 8, -w / 2 + r, -h / 2 + r), ...arc(r, 270, 360, 8, w / 2 - r, -h / 2 + r)]);
  };
  const thick = { k: 'thick', label: 'Thickness', min: 1, max: 40, step: 0.5, d: 5, unit: 'mm' };
  const flat = (shape, d) => ({ fields: [{ ...thick, d }], build: p => extrude(shape(), p.thick) });

  const sign = (plate, label, th = 3) => {                 // a flat plate with raised text on it
    const t = wsTextGeo({ text: label, font: 'block', size: 13, thickness: 1.6 }); t.computeBoundingBox();
    const c = t.boundingBox.getCenter(new T.Vector3());
    return merge([plate, t.translate(-c.x, -c.y, th)]);
  };
  // Half ring with closed ends; the ends sit inside the mug wall.
  const handle = () => merge([new T.TorusGeometry(6, 1.8, 10, 24, Math.PI).rotateZ(-Math.PI / 2),
    ...[6, -6].map(y => at(new T.CircleGeometry(1.8, 10).rotateY(-Math.PI / 2).rotateX(Math.PI / 2), 0, y, 0))]);
  const dome = r => spin([[0, 0], [r, 0], ...arc(r, 0, 90, 14).slice(1)], 40);
  const fonts = Object.keys(FONTDATA).map(k => [k, FONTDATA[k].label]);

  // Metric screw clearances: [through hole, head width] in mm.
  const SCREWS = { 2: [2.4, 4.4], 3: [3.4, 6.4], 4: [4.5, 8.6], 5: [5.5, 10.6], 6: [6.6, 12.6] };

  const sets = [
    { id: 'basic', name: 'Basic', items: [
      { id: 'cube', name: 'Cube', icon: '▣', fields: [{ k: 'round', label: 'Rounded', min: 0, max: 15, step: 0.5, d: 0, unit: 'mm' }], build: p => roundBox(30, 30, 30, p.round) },
      { id: 'sphere', name: 'Sphere', icon: '●', fields: [{ k: 'flat', label: 'Flat bottom', min: 0, max: 45, step: 1, d: 0, unit: '%' }],
        build: p => { const a = Math.asin(-1 + 2 * p.flat / 100) * 180 / Math.PI, o = arc(15, a, 90, 28); if (p.flat) o.unshift([0, o[0][1]]); return spin(o, 48); } },
      { id: 'cylinder', name: 'Cylinder', icon: '⬭', fields: columnFields(48, 100), build: column(14) },
      { id: 'cone', name: 'Cone', icon: '▲', fields: columnFields(48, 0), build: column(15) },
      { id: 'pyramid', name: 'Pyramid', icon: '△', fields: columnFields(4, 0), build: column(21.2) },
      { id: 'tube', name: 'Tube', icon: '◎', fields: columnFields(48, 100).map(f => (f.k === 'bore' ? { ...f, d: 75 } : f)), build: column(14) },
      { id: 'torus', name: 'Torus', icon: '◯', fields: [{ k: 'fat', label: 'Thickness', min: 2, max: 24, step: 1, d: 10, unit: 'mm' }], build: p => new T.TorusGeometry(14, p.fat / 2, 20, 48) },
      { id: 'wedge', name: 'Wedge', icon: '◢', build: () => extrude(poly([[-15, -15], [15, -15], [-15, 15]]), 30).rotateX(Math.PI / 2) },
      { id: 'hexprism', name: 'Prism', icon: '⬢', fields: columnFields(6, 100), build: column(16) },
      { id: 'hemisphere', name: 'Dome', icon: '◗', build: () => dome(16) },
      { id: 'capsule', name: 'Capsule', icon: '💊', fields: [{ k: 'len', label: 'Length', min: 0, max: 80, step: 1, d: 20, unit: 'mm' }], build: p => spin([...arc(10, -90, 0, 12, 0, -p.len / 2), ...arc(10, 0, 90, 12, 0, p.len / 2)], 40) },
      { id: 'prism3', name: 'Triangle', icon: '⏢', hidden: true, build: () => extrude(ngon(3, 18, Math.PI / 2), 30) },
      { id: 'ring', name: 'Ring', icon: '◌', fields: [{ k: 'wall', label: 'Wall', min: 1, max: 14, step: 0.5, d: 5, unit: 'mm' }, { k: 'tall', label: 'Height', min: 1, max: 40, step: 1, d: 10, unit: 'mm' }],
        build: p => spin([[15 - p.wall, 0], [15, 0], [15, p.tall], [15 - p.wall, p.tall]], 64) }
    ] },
    { id: 'useful', name: 'Useful', items: [
      { id: 'plate', name: 'Rounded plate', icon: '▬', fields: [{ k: 'round', label: 'Corners', min: 0, max: 15, step: 1, d: 5, unit: 'mm' }, { ...thick, d: 3 }, { k: 'holes', label: 'Screw holes', min: 0, max: 6, step: 0.5, d: 0, unit: 'mm' }],
        build: p => { const s = roundRect(60, 40, p.round); if (p.holes) [[-24, -14], [24, -14], [24, 14], [-24, 14]].forEach(([x, y]) => s.holes.push(circle(x, y, p.holes / 2))); return extrude(s, p.thick); } },
      { id: 'tray', name: 'Open box', icon: '🗃', fields: [{ k: 'wall', label: 'Wall', min: 0.8, max: 8, step: 0.2, d: 2, unit: 'mm' }, { k: 'round', label: 'Corners', min: 0, max: 15, step: 1, d: 4, unit: 'mm' }],
        build: p => { const w = p.wall, rim = roundRect(50, 40, p.round); rim.holes.push(new T.Path(roundRect(50 - 2 * w, 40 - 2 * w, Math.max(0, p.round - w)).getPoints().reverse())); return merge([extrude(roundRect(50, 40, p.round), w), at(extrude(rim, 25 - w + 0.01), 0, 0, w - 0.01)]); } },
      { id: 'gear', name: 'Gear', icon: '⚙', fields: [{ k: 'teeth', label: 'Teeth', min: 6, max: 60, step: 1, d: 16 }, { k: 'module', label: 'Tooth size', min: 1, max: 4, step: 0.25, d: 2, unit: 'mm' }, { ...thick, d: 6 }, { k: 'bore', label: 'Middle hole', min: 0, max: 20, step: 0.5, d: 5, unit: 'mm' }],
        build: p => {
          const rp = p.teeth * p.module / 2, ro = rp + p.module, ri = rp - 1.25 * p.module, step = 2 * Math.PI / p.teeth, pts = [];
          for (let i = 0; i < p.teeth; i++) [[ri, -0.36], [rp, -0.24], [ro, -0.1], [ro, 0.1], [rp, 0.24], [ri, 0.36]].forEach(([r, f]) => pts.push([Math.cos((i + f) * step) * r, Math.sin((i + f) * step) * r]));
          const s = poly(pts); if (p.bore) s.holes.push(circle(0, 0, Math.min(p.bore / 2, ri - 1)));
          return extrude(s, p.thick);
        } },
      { id: 'hook', name: 'Hook', icon: '🪝', fields: [{ k: 'thick', label: 'Width', min: 4, max: 40, step: 1, d: 12, unit: 'mm' }],
        build: p => extrude(poly([[0, 0], [4, 0], ...arc(12, 180, 360, 20, 16, -22), [28, -14], [24, -14], ...arc(8, 360, 180, 16, 16, -22), [4, 24], [0, 24]].filter((q, i) => i !== 1)), p.thick) },
      { id: 'bracket', name: 'L bracket', icon: '⌊', fields: [{ k: 'thick', label: 'Width', min: 5, max: 60, step: 1, d: 20, unit: 'mm' }, { k: 'wall', label: 'Wall', min: 2, max: 10, step: 0.5, d: 4, unit: 'mm' }, { k: 'brace', label: 'Brace', min: 0, max: 24, step: 1, d: 10, unit: 'mm' }],
        build: p => { const w = p.wall, b = p.brace; return extrude(poly([[0, 0], [40, 0], [40, w], ...(b ? [[w + b, w], [w, w + b]] : [[w, w]]), [w, 40], [0, 40]]), p.thick).rotateX(Math.PI / 2); } },
      { id: 'screwhole', name: 'Screw hole', icon: '⌀', hole: true, fields: [{ k: 'size', label: 'Screw', d: 4, options: Object.keys(SCREWS).map(k => [Number(k), 'M' + k]) }, { k: 'head', label: 'Head', d: 'sunk', options: [['sunk', 'Countersunk'], ['flat', 'Round head'], ['none', 'Plain hole']] }, { k: 'len', label: 'Length', min: 4, max: 80, step: 1, d: 20, unit: 'mm' }],
        build: p => {
          const [d, h] = SCREWS[p.size] || SCREWS[4], r = d / 2, R = h / 2, L = p.len;
          if (p.head === 'none') return spin([[0, 0], [r, 0], [r, L], [0, L]], 40);
          if (p.head === 'flat') return spin([[0, 0], [r, 0], [r, L - p.size], [R, L - p.size], [R, L], [0, L]], 40);
          return spin([[0, 0], [r, 0], [r, L - (R - r) - 0.4], [R, L - 0.4], [R, L], [0, L]], 40);
        } },
      { id: 'keyhole', name: 'Hanging slot', icon: '🗝', hole: true, fields: [{ ...thick, d: 6 }],
        build: p => extrude(poly([...arc(5, 116, 424, 28), ...arc(2.2, 0, 180, 12, 0, 12)]), p.thick) },
      { id: 'slot', name: 'Slot', icon: '⬮', hole: true, fields: [{ k: 'len', label: 'Length', min: 6, max: 100, step: 1, d: 25, unit: 'mm' }, { k: 'wide', label: 'Width', min: 1, max: 20, step: 0.5, d: 5, unit: 'mm' }, { ...thick, d: 10 }],
        build: p => { const r = p.wide / 2, x = Math.max(0.01, p.len / 2 - r); return extrude(poly([...arc(r, -90, 90, 14, x, 0), ...arc(r, 90, 270, 14, -x, 0)]), p.thick); } }
    ] },
    { id: 'text', name: 'Text, signs', items: [
      { id: 'text', name: 'Text', icon: 'Aa', params: { text: 'Hello', font: 'block', size: 12, thickness: 3 }, fields: [{ k: 'font', label: 'Font', d: undefined, options: fonts }, { k: 'size', label: 'Letters', min: 4, max: 80, step: 1, d: 12, unit: 'mm' }, { k: 'thickness', label: 'Thickness', min: 0.4, max: 40, step: 0.2, d: 3, unit: 'mm' }], build: wsTextGeo },
      { id: 'stop', name: 'Stop sign', icon: '🛑', build: () => sign(extrude(ngon(8, 22, Math.PI / 8), 3), 'STOP') },
      { id: 'yield', name: 'Yield sign', icon: '▽', build: () => extrude(ngon(3, 24, -Math.PI / 2), 3) },
      { id: 'warning', name: 'Warning', icon: '⚠', build: () => sign(extrude(ngon(3, 26, Math.PI / 2), 3), '!') },
      { id: 'noentry', name: 'No entry', icon: '⛔', build: () => merge([U(new T.CylinderGeometry(22, 22, 3, 48)), at(new T.BoxGeometry(32, 7, 1.6), 0, 0, 2.3)]) },
      { id: 'heart', name: 'Heart', icon: '♥', ...flat(heart, 6) },
      { id: 'star', name: 'Star', icon: '★', fields: [{ k: 'points', label: 'Points', min: 3, max: 24, step: 1, d: 5 }, { k: 'deep', label: 'Inner size', min: 15, max: 95, step: 1, d: 41, unit: '%' }, { ...thick, d: 6 }],
        build: p => extrude(poly([...Array(p.points * 2)].map((_, i) => { const r = i % 2 ? 22 * p.deep / 100 : 22, a = Math.PI / 2 + i * Math.PI / p.points; return [Math.cos(a) * r, Math.sin(a) * r]; })), p.thick) },
      { id: 'arrow', name: 'Arrow', icon: '➜', ...flat(() => poly([[-22, -6], [4, -6], [4, -14], [22, 0], [4, 14], [4, 6], [-22, 6]]), 5) },
      { id: 'check', name: 'Check mark', icon: '✔', ...flat(() => poly([[-20, 0], [-14, 6], [-6, -2], [14, 22], [20, 16], [-6, -14]]), 5) },
      { id: 'cross', name: 'Cross', icon: '✚', ...flat(() => poly([[-6, -20], [6, -20], [6, -6], [20, -6], [20, 6], [6, 6], [6, 20], [-6, 20], [-6, 6], [-20, 6], [-20, -6], [-6, -6]]), 5) },
      { id: 'diamond', name: 'Diamond', icon: '◆', ...flat(() => ngon(4, 22), 5) },
      { id: 'drawing', name: 'Drawing', icon: '✎', hidden: true, fields: [{ ...thick, d: 4 }], build: p => { const s = wsShapesFromLoops(p.loops || []); return s.length ? merge(s.map(x => extrude(x, p.thick))) : new T.BoxGeometry(1, 1, p.thick); } }
    ] },
    // Every item is a prop of the Prop Maker (js/workshop-props.js, slot 203), pictured on one sheet of 8 across. The simple
    // shapes after them are the items the tab had before; projects saved with them still need them.
    { id: 'items', name: 'Items', items: [
      ...WS_PROPS.map(([id, name, kind], n) => ({ id: 'prop:' + id, name, kind, gen: WS_PROP_GEN, prop: id, params: null, build: null, at: [n % 8 / 7 * 100, Math.floor(n / 8) / (Math.ceil(WS_PROPS.length / 8) - 1) * 100] })),
      { id: 'icecream', name: 'Ice cream', icon: '🍦', hidden: true, build: () => U(merge([at(new T.ConeGeometry(10, 28, 32).rotateX(Math.PI), 0, 14, 0), at(new T.SphereGeometry(12, 32, 24), 0, 32, 0), at(new T.SphereGeometry(5, 20, 16), 0, 45, 0)])) },
      { id: 'donut', name: 'Donut', icon: '🍩', hidden: true, build: () => new T.TorusGeometry(14, 6, 24, 48) },
      { id: 'apple', name: 'Apple', icon: '🍎', hidden: true, build: () => U(merge([new T.SphereGeometry(14, 36, 28), at(new T.CylinderGeometry(1.4, 1.4, 7, 12), 0, 15, 0)])) },
      { id: 'cupcake', name: 'Cupcake', icon: '🧁', hidden: true, build: () => merge([U(at(new T.CylinderGeometry(13, 9, 12, 32), 0, 6, 0)), at(dome(13), 0, 0, 12), U(at(new T.SphereGeometry(4, 16, 12), 0, 26, 0))]) },
      { id: 'lollipop', name: 'Lollipop', icon: '🍭', hidden: true, build: () => U(merge([at(new T.CylinderGeometry(1.6, 1.6, 34, 16), 0, 17, 0), at(new T.CylinderGeometry(13, 13, 4, 40).rotateX(Math.PI / 2), 0, 44, 0)])) },
      { id: 'mug', name: 'Mug', icon: '☕', hidden: true, build: () => merge([spin([[0, 0], [11, 0], [11, 24], [9, 24], [9, 2], [0, 2]], 48), at(U(handle()), 10, 0, 12)]) },
      { id: 'cookie', name: 'Cookie', icon: '🍪', hidden: true, build: () => U(merge([new T.CylinderGeometry(15, 15, 4, 48), ...[[-6, 5], [5, 7], [8, -5], [-5, -6], [0, 0]].map(([x, z]) => at(new T.SphereGeometry(2.2, 12, 10), x, 2, z))])) }
    ] }
  ];
  // Starting values: a shape's own params win, then each field's default.
  sets.forEach(s => s.items.forEach(i => { if (i.fields) i.params = { ...Object.fromEntries(i.fields.map(f => [f.k, f.d])), ...i.params }; }));

  // Generators with a page of their own. Fidgets, clickers and other mechanical / functional models stay out for now.
  const functional = new Set(['SLOT-27', 'SLOT-41']);
  const gens = PROGRAMS.filter(p => p.programUrl && !(p.bundles || []).includes('fidgets') && !functional.has(p.id));
  sets.push({ id: 'generators', name: 'Generators', items: gens.map(p => ({
    id: 'gen:' + p.id, name: p.title, img: p.thumbnailUrl, gen: p.id, params: null, build: null
  })) });
  return sets;
}
