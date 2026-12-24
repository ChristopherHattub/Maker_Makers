// Workshop shape catalog: the sets shown in the Add panel. See docs/workshop.md.

// Each shape: build(params) returns a Z-up BufferGeometry in mm. A shape with `gen` has a generator page: double-click it in the
// scene to open that generator's controls. `params` marks shapes whose geometry is rebuilt from the edit panel.
// Every shape must be closed (no open edges), or Cut and slicers misbehave.
function wsCatalog() {
  const T = THREE;
  const U = g => g.rotateX(Math.PI / 2);                       // Y-up primitive -> Z-up
  const merge = list => {
    const gs = list.map(g => { const n = g.index ? g.toNonIndexed() : g; n.deleteAttribute('uv'); return n; });
    return THREE.BufferGeometryUtils.mergeBufferGeometries(gs);
  };
  const at = (g, x, y, z) => g.translate(x, y, z);
  const extrude = (shape, depth) => new T.ExtrudeGeometry(shape, { depth, bevelEnabled: false, curveSegments: 16 });
  const poly = pts => { const s = new T.Shape(); pts.forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y))); s.closePath(); return s; };
  const ngon = (n, r, rot = 0) => poly([...Array(n)].map((_, i) => [Math.cos(rot + i * 2 * Math.PI / n) * r, Math.sin(rot + i * 2 * Math.PI / n) * r]));

  const heartShape = () => {
    const s = new T.Shape();
    s.moveTo(0, -14); s.bezierCurveTo(-22, 2, -14, 16, 0, 8); s.bezierCurveTo(14, 16, 22, 2, 0, -14);
    return s;
  };

  // Text is rasterised on a canvas and turned into merged boxes, so any keyboard character works with no font files.
  const textGeo = (p, extraZ = 0) => {
    const lines = String(p.text || ' ').split('\n');
    const longest = Math.max(...lines.map(l => l.length), 1);
    const px = Math.max(12, Math.min(56, Math.floor(6000 / longest))), c = document.createElement('canvas'), ctx = c.getContext('2d');
    const font = `${p.bold ? 'bold ' : ''}${px}px "Helvetica Neue", Arial, sans-serif`;
    ctx.font = font;
    const wpx = Math.max(8, Math.ceil(Math.max(...lines.map(l => ctx.measureText(l).width))) + 8), hpx = Math.ceil(px * 1.25 * lines.length);
    c.width = wpx; c.height = hpx;
    ctx.font = font; ctx.fillStyle = '#000'; ctx.textBaseline = 'top';
    lines.forEach((l, i) => ctx.fillText(l, 4, i * px * 1.25 + 4));
    const d = ctx.getImageData(0, 0, wpx, hpx).data, ps = p.size / px;      // mm per pixel
    const on = (x, y) => d[(y * wpx + x) * 4 + 3] > 110;
    const boxes = [], open = {};                                            // merge runs vertically into larger rectangles
    for (let y = 0; y <= hpx; y++) {
      const runs = {};
      if (y < hpx) for (let x = 0; x < wpx;) {
        if (!on(x, y)) { x++; continue; }
        let e = x; while (e < wpx && on(e, y)) e++;
        runs[x + ',' + e] = 1; x = e;
      }
      Object.keys(open).forEach(k => { if (!runs[k]) { boxes.push([k, open[k], y]); delete open[k]; } });
      Object.keys(runs).forEach(k => { if (!(k in open)) open[k] = y; });
    }
    const parts = boxes.map(([k, y0, y1]) => {
      const [x0, x1] = k.split(',').map(Number), w = (x1 - x0) * ps, h = (y1 - y0) * ps;
      return at(new T.BoxGeometry(w, h, p.thickness), (x0 * ps) + w / 2, -(y0 * ps) - h / 2, p.thickness / 2 + extraZ);
    });
    if (!parts.length) parts.push(new T.BoxGeometry(1, 1, p.thickness));
    return { geo: merge(parts), w: wpx * ps, h: hpx * ps };
  };
  const textShape = p => textGeo(p).geo;
  const sign = (plate, label, th = 3) => {                 // a flat plate with raised text on it
    plate.computeBoundingBox();
    const t = textGeo({ text: label, size: 9, thickness: 1.6, bold: true }, th);
    t.geo.translate(-t.w / 2, t.h / 2, 0);
    return merge([plate, t.geo]);
  };
  const lathe = pts => U(new T.LatheGeometry(pts.map(([x, y]) => new T.Vector2(x, y)), 32));

  // Half ring with closed ends; the ends sit inside the mug wall.
  const handle = () => merge([new T.TorusGeometry(6, 1.8, 10, 24, Math.PI).rotateZ(-Math.PI / 2),
    ...[6, -6].map(y => at(new T.CircleGeometry(1.8, 10).rotateY(-Math.PI / 2).rotateX(Math.PI / 2), 0, y, 0))]);

  const sets = [
    { id: 'basic', name: 'Basic', items: [
      { id: 'cube', name: 'Cube', icon: '▣', build: () => new T.BoxGeometry(30, 30, 30) },
      { id: 'sphere', name: 'Sphere', icon: '●', build: () => U(new T.SphereGeometry(15, 40, 28)) },
      { id: 'cylinder', name: 'Cylinder', icon: '⬭', build: () => U(new T.CylinderGeometry(14, 14, 30, 48)) },
      { id: 'cone', name: 'Cone', icon: '▲', build: () => U(new T.ConeGeometry(15, 30, 48)) },
      { id: 'pyramid', name: 'Pyramid', icon: '△', build: () => U(new T.ConeGeometry(21.2, 30, 4).rotateY(Math.PI / 4)) },
      { id: 'torus', name: 'Torus', icon: '◯', build: () => new T.TorusGeometry(14, 5, 20, 48) },
      { id: 'wedge', name: 'Wedge', icon: '◢', build: () => extrude(poly([[-15, -15], [15, -15], [-15, 15]]), 30).rotateX(Math.PI / 2) },
      { id: 'hexprism', name: 'Hex prism', icon: '⬢', build: () => U(new T.CylinderGeometry(16, 16, 30, 6)) },
      { id: 'hemisphere', name: 'Dome', icon: '◗', build: () => U(merge([new T.SphereGeometry(16, 40, 14, 0, Math.PI * 2, 0, Math.PI / 2), new T.CircleGeometry(16, 40).rotateX(Math.PI / 2)])) },
      { id: 'capsule', name: 'Capsule', icon: '💊', build: () => U(merge([new T.CylinderGeometry(10, 10, 20, 32), at(new T.SphereGeometry(10, 32, 16), 0, 10, 0), at(new T.SphereGeometry(10, 32, 16), 0, -10, 0)])) },
      { id: 'prism3', name: 'Triangle prism', icon: '⏢', build: () => extrude(ngon(3, 18, Math.PI / 2), 30) },
      { id: 'ring', name: 'Ring', icon: '◌', build: () => lathe([[10, 0], [15, 0], [15, 10], [10, 10], [10, 0]]) }
    ] },
    { id: 'text', name: 'Text & Symbols', items: [
      { id: 'text', name: 'Text', icon: 'Aa', params: { text: 'Hello', size: 12, thickness: 3, bold: true }, build: textShape },
      { id: 'stop', name: 'Stop sign', icon: '🛑', build: () => sign(extrude(ngon(8, 22, Math.PI / 8), 3), 'STOP') },
      { id: 'yield', name: 'Yield sign', icon: '▽', build: () => extrude(ngon(3, 24, -Math.PI / 2), 3) },
      { id: 'warning', name: 'Warning', icon: '⚠', build: () => sign(extrude(ngon(3, 26, Math.PI / 2), 3), '!') },
      { id: 'noentry', name: 'No entry', icon: '⛔', build: () => merge([U(new T.CylinderGeometry(22, 22, 3, 48)), at(new T.BoxGeometry(32, 7, 1.6), 0, 0, 2.3)]) },
      { id: 'heart', name: 'Heart', icon: '♥', build: () => extrude(heartShape(), 6) },
      { id: 'star', name: 'Star', icon: '★', build: () => extrude(poly([...Array(10)].map((_, i) => { const r = i % 2 ? 9 : 22, a = Math.PI / 2 + i * Math.PI / 5; return [Math.cos(a) * r, Math.sin(a) * r]; })), 6) },
      { id: 'arrow', name: 'Arrow', icon: '➜', build: () => extrude(poly([[-22, -6], [4, -6], [4, -14], [22, 0], [4, 14], [4, 6], [-22, 6]]), 5) },
      { id: 'check', name: 'Check mark', icon: '✔', build: () => extrude(poly([[-20, 0], [-14, -6], [-6, 2], [14, -22], [20, -16], [-6, 14]]), 5) },
      { id: 'cross', name: 'Cross', icon: '✚', build: () => extrude(poly([[-6, -20], [6, -20], [6, -6], [20, -6], [20, 6], [6, 6], [6, 20], [-6, 20], [-6, 6], [-20, 6], [-20, -6], [-6, -6]]), 5) },
      { id: 'diamond', name: 'Diamond', icon: '◆', build: () => extrude(ngon(4, 22), 5) }
    ] },
    { id: 'items', name: 'Items', items: [
      { id: 'icecream', name: 'Ice cream', icon: '🍦', build: () => U(merge([at(new T.ConeGeometry(10, 28, 32).rotateX(Math.PI), 0, 14, 0), at(new T.SphereGeometry(12, 32, 24), 0, 32, 0), at(new T.SphereGeometry(5, 20, 16), 0, 45, 0)])) },
      { id: 'donut', name: 'Donut', icon: '🍩', build: () => new T.TorusGeometry(14, 6, 24, 48) },
      { id: 'apple', name: 'Apple', icon: '🍎', build: () => U(merge([new T.SphereGeometry(14, 36, 28), at(new T.CylinderGeometry(1.4, 1.4, 7, 12), 0, 15, 0)])) },
      { id: 'cupcake', name: 'Cupcake', icon: '🧁', build: () => U(merge([at(new T.CylinderGeometry(13, 9, 12, 32), 0, 6, 0), at(new T.SphereGeometry(13, 32, 20, 0, Math.PI * 2, 0, Math.PI / 2), 0, 12, 0), at(new T.CircleGeometry(13, 32).rotateX(Math.PI / 2), 0, 12, 0), at(new T.SphereGeometry(4, 16, 12), 0, 26, 0)])) },
      { id: 'lollipop', name: 'Lollipop', icon: '🍭', build: () => U(merge([at(new T.CylinderGeometry(1.6, 1.6, 34, 16), 0, 17, 0), at(new T.CylinderGeometry(13, 13, 4, 40).rotateX(Math.PI / 2), 0, 44, 0)])) },
      { id: 'mug', name: 'Mug', icon: '☕', build: () => merge([lathe([[0, 0], [11, 0], [11, 24], [9, 24], [9, 2], [0, 2]]), at(U(handle()), 10, 0, 12)]) },
      { id: 'cookie', name: 'Cookie', icon: '🍪', build: () => U(merge([new T.CylinderGeometry(15, 15, 4, 48), ...[[-6, 5], [5, 7], [8, -5], [-5, -6], [0, 0]].map(([x, z]) => at(new T.SphereGeometry(2.2, 12, 10), x, 2, z))])) }
    ] }
  ];

  // Generators with a page of their own. Fidgets, clickers and other mechanical / functional models stay out for now.
  const functional = new Set(['SLOT-27', 'SLOT-41']);
  const gens = PROGRAMS.filter(p => p.programUrl && !(p.bundles || []).includes('fidgets') && !functional.has(p.id));
  sets.push({ id: 'generators', name: 'Generators', items: gens.map(p => ({
    id: 'gen:' + p.id, name: p.title, img: p.thumbnailUrl, gen: p.id, params: null, build: null
  })) });
  return sets;
}
