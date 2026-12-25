/* Little characters and shapes for the Pin Maker and the Clog Faceplate Maker, drawn with shared/parts-cute.js. docs/wearables-v2.md
 *
 * MMCritters.list: [{ name, main, second, f, layers, face }] in a box of about 2 x 2 (y up).
 *   f       outline of the whole plate
 *   layers  [part name, colour or 'main' / 'second', shape, level]: level 1 sits on the plate, 2 on top of that
 *   face    [x, y, size, how far apart the eyes are] where a face goes
 * MMCritters.face(kind, x, y, size, apart, blush) gives the layers of a face; eyes: false leaves the eyes out (the shoe pins are the eyes).
 */
(function () {
  'use strict';
  var C = window.Cute, TAU = Math.PI * 2, INK = '#2b3340', WHITE = '#ffffff', list = [];
  var circle = C.circle, ell = C.ell, box = C.box, cap = C.cap, or = C.or, blend = C.blend, cut = C.cut, sym = C.sym, path = C.path, grow = C.grow, poly = C.poly;

  function add(name, main, second, f, layers, face) { list.push({ name: name, main: main, second: second, f: f, layers: layers || [], face: face === undefined ? [0, -0.05, 1, 0.38] : face }); }
  function ring(f, w) { return C.band(f, w); }

  add('Circle', '#93c5fd', '#fde047', circle(0, 0, 1));
  add('Heart', '#f9a8d4', '#e5484d', C.heart(0, 0, 1), [], [0, 0.14, 1, 0.38]);
  add('Star', '#fde047', '#fb923c', C.star(0, 0, 1.05, 5, 0.62), [], [0, 0, 0.8, 0.3]);
  add('Rounded square', '#a7f3d0', '#60a5fa', box(0, 0, 1.8, 1.8, 0.5));
  add('Flower', '#fda4af', '#fde047', blend(0.08, C.petals(0, 0, 1.02, 6)), [['middle', 'second', circle(0, 0, 0.55), 1]], [0, 0.02, 0.68, 0.22]);
  add('Cloud', '#dbeafe', '#60a5fa', blend(0.08, circle(-0.62, -0.18, 0.4), circle(0.62, -0.18, 0.4), circle(-0.22, 0.2, 0.5), circle(0.36, 0.12, 0.42), box(0, -0.28, 1.5, 0.6, 0.28)), [], [0, -0.12, 0.85, 0.32]);
  add('Shield', '#60a5fa', '#fde047', grow(poly([[-0.72, 0.68], [-0.36, 0.7], [0, 0.82], [0.36, 0.7], [0.72, 0.68], [0.74, 0.1], [0.66, -0.24], [0.44, -0.56], [0, -0.86], [-0.44, -0.56], [-0.66, -0.24], [-0.74, 0.1]]), 0.14), [], [0, 0.08, 1, 0.34]);
  add('Hexagon', '#d8b4fe', '#fde047', C.gon(0, 0, 1, 6, TAU / 12));

  var catHead = ell(0, -0.16, 0.98, 0.78);
  add('Cat', '#fdba74', '#fda4af', blend(0.1, catHead, sym(grow(poly([[0.86, 0.1], [0.74, 0.84], [0.22, 0.48]]), 0.1))), [
    ['ears', 'second', sym(grow(poly([[0.72, 0.42], [0.69, 0.68], [0.48, 0.52]]), 0.06)), 1],
    ['marks', '#ea8a3a', or(cap(0, 0.52, 0, 0.3, 0.065, 0.04), sym(cap(0.17, 0.5, 0.13, 0.34, 0.055, 0.04))), 1],
    ['whiskers', INK, sym(or(cap(0.7, -0.2, 0.92, -0.15, 0.03), cap(0.7, -0.33, 0.9, -0.36, 0.03))), 1]
  ], [0, -0.16, 1, 0.42]);
  add('Bear', '#b98a5e', '#f3d9b8', blend(0.06, ell(0, -0.12, 0.92, 0.82), sym(circle(0.68, 0.62, 0.3))), [
    ['ears', 'second', sym(circle(0.69, 0.64, 0.15)), 1], ['muzzle', 'second', ell(0, -0.36, 0.38, 0.28), 1], ['nose', INK, ell(0, -0.22, 0.13, 0.085), 2]
  ], [0, -0.12, 1, 0.42, 'muzzle']);
  add('Bunny', '#f8fafc', '#f9a8d4', blend(0.08, ell(0, -0.42, 0.78, 0.56), sym(ell(0.32, 0.48, 0.2, 0.52, -0.14))), [
    ['ears', 'second', sym(ell(0.33, 0.52, 0.09, 0.34, -0.14)), 1], ['nose', 'second', ell(0, -0.44, 0.075, 0.055), 2]
  ], [0, -0.4, 0.85, 0.34]);
  add('Frog', '#86d97a', '#fda4af', blend(0.12, ell(0, -0.2, 0.98, 0.68), sym(circle(0.5, 0.42, 0.34))), [
    ['eye whites', WHITE, sym(circle(0.5, 0.44, 0.22)), 1]
  ], [0, 0.02, 1, 0.5, 'frog']);
  add('Panda', '#f8fafc', INK, blend(0.05, ell(0, -0.12, 0.94, 0.82), sym(circle(0.68, 0.62, 0.3))), [
    ['ears', 'second', C.and(sym(circle(0.68, 0.62, 0.27)), C.shape(function (x, y) { return -Math.hypot(x / 0.94, (y + 0.12) / 0.82) + 1; }, [-1, -1, 1, 1])), 1],
    ['patches', 'second', sym(ell(0.42, -0.08, 0.22, 0.27, -0.5)), 1], ['nose', INK, ell(0, -0.3, 0.12, 0.08), 1]
  ], [0, -0.12, 1, 0.41, 'panda']);
  add('Fox', '#f59345', '#fff7ed', blend(0.1, sym(cap(0.42, -0.02, 0, -0.62, 0.5, 0.24)), sym(grow(poly([[0.84, 0.05], [0.78, 0.84], [0.22, 0.46]]), 0.1))), [
    ['ears', INK, sym(grow(poly([[0.74, 0.42], [0.72, 0.68], [0.5, 0.52]]), 0.06)), 1],
    ['cheeks white', 'second', sym(cut(blend(0.05, cap(0.6, -0.16, 0.16, -0.6, 0.24, 0.12)), circle(0, 0.05, 0.38))), 1], ['nose', INK, ell(0, -0.66, 0.12, 0.09), 2]
  ], [0, -0.08, 0.9, 0.36, 'eyes']);
  add('Duck', '#fde047', '#fb923c', blend(0.08, circle(0, -0.08, 0.86), cap(0, 0.7, 0.2, 0.96, 0.09, 0.06), cap(0, 0.7, -0.17, 0.92, 0.09, 0.06)), [
    ['bill', 'second', blend(0.05, ell(0, -0.22, 0.34, 0.15), ell(0, -0.3, 0.22, 0.12)), 1], ['bill line', '#c2410c', C.arc(0, 0.12, 0.38, 235, 305, 0.028), 2]
  ], [0, -0.02, 1, 0.44, 'eyes']);
  add('Penguin', '#475569', '#f8fafc', ell(0, 0, 0.88, 0.94), [
    ['mask', 'second', blend(0.08, sym(circle(0.3, 0.06, 0.38)), ell(0, -0.34, 0.6, 0.46)), 1], ['bill', '#fb923c', blend(0.04, ell(0, -0.14, 0.15, 0.09), circle(0, -0.19, 0.05)), 2]
  ], [0, 0.02, 0.9, 0.32, 'eyes']);
  add('Axolotl', '#f9b4c8', '#ec6a93', blend(0.05, ell(0, -0.1, 0.78, 0.66), sym(or(cap(0.6, 0.12, 0.84, 0.44, 0.1, 0.085), cap(0.68, -0.08, 0.96, 0.08, 0.1, 0.085), cap(0.66, -0.28, 0.93, -0.3, 0.1, 0.085)))), [
    ['gills', 'second', sym(or(cap(0.72, 0.28, 0.84, 0.44, 0.04), cap(0.82, 0, 0.96, 0.08, 0.04), cap(0.8, -0.29, 0.93, -0.3, 0.04))), 1]
  ], [0, -0.1, 0.95, 0.42]);
  add('Unicorn', '#fdf2f8', '#d8b4fe', blend(0.06, ell(0, -0.28, 0.82, 0.66), cap(0, 0.2, 0, 0.9, 0.19, 0.07), sym(grow(poly([[0.74, 0.1], [0.68, 0.54], [0.34, 0.3]]), 0.08))), [
    ['horn', '#fde047', cap(0, 0.36, 0, 0.86, 0.12, 0.04), 1], ['mane', 'second', or(circle(-0.18, 0.2, 0.15), circle(0.06, 0.24, 0.16), circle(0.24, 0.15, 0.13), circle(-0.36, 0.08, 0.12)), 1], ['ears', '#f9a8d4', sym(grow(poly([[0.64, 0.26], [0.62, 0.42], [0.5, 0.33]]), 0.04)), 1]
  ], [0, -0.32, 0.9, 0.38]);
  add('Dino', '#6cc48a', '#fb923c', blend(0.04, ell(0, -0.2, 0.92, 0.72), or([-2, -1, 0, 1, 2].map(function (i) { return grow(poly([[i * 0.34 - 0.13, 0.3 - Math.abs(i) * 0.1], [i * 0.34 + 0.13, 0.3 - Math.abs(i) * 0.1], [i * 0.4, 0.76 - Math.abs(i) * 0.16]]), 0.07); }))), [
    ['spikes', 'second', or([-2, -1, 0, 1, 2].map(function (i) { return grow(poly([[i * 0.37 - 0.08, 0.54 - Math.abs(i) * 0.13], [i * 0.37 + 0.08, 0.54 - Math.abs(i) * 0.13], [i * 0.4, 0.7 - Math.abs(i) * 0.16]]), 0.045); })), 1],
    ['nostrils', '#2f7a4d', sym(circle(0.09, -0.24, 0.035)), 1]
  ], [0, -0.16, 1, 0.44]);
  add('Ghost', '#f1f5f9', '#c4b5fd', blend(0.05, circle(0, 0.16, 0.76), box(0, -0.3, 1.52, 0.9, 0.05), circle(-0.51, -0.74, 0.25), circle(0, -0.74, 0.26), circle(0.51, -0.74, 0.25)), [], [0, 0.08, 1, 0.3]);
  add('Monster', '#a78bfa', '#fde047', blend(0.08, ell(0, -0.16, 0.86, 0.76), sym(cap(0.42, 0.42, 0.58, 0.82, 0.14, 0.05))), [
    ['horns', 'second', sym(cap(0.51, 0.62, 0.58, 0.82, 0.075, 0.03)), 1], ['spots', '#7c5ce0', or(circle(-0.62, -0.4, 0.09), circle(0.64, -0.34, 0.07), circle(-0.62, 0.12, 0.06)), 1]
  ], [0, 0, 1, 0.3, 'fangs']);
  add('Robot', '#94a3b8', '#fde047', or(box(0, -0.14, 1.66, 1.34, 0.3), cap(0, 0.4, 0, 0.72, 0.085), circle(0, 0.84, 0.16), sym(box(0.86, -0.14, 0.26, 0.5, 0.1))), [
    ['screen', '#1f2937', box(0, -0.1, 1.24, 0.9, 0.2), 1], ['lamp', 'second', circle(0, 0.84, 0.1), 1]
  ], [0, -0.02, 0.85, 0.3, 'light']);
  add('Mushroom', '#e5484d', '#fff7ed', blend(0.06, cut(ell(0, 0.08, 0.98, 0.84), box(0, -1, 4, 1.96, 0)), box(0, -0.42, 0.96, 0.98, 0.32)), [
    ['stem', 'second', box(0, -0.5, 0.84, 0.72, 0.26), 1], ['spots', WHITE, or(circle(0, 0.6, 0.17), circle(-0.55, 0.36, 0.14), circle(0.55, 0.36, 0.14), circle(-0.24, 0.24, 0.08), circle(0.26, 0.22, 0.07)), 1]
  ], [0, -0.42, 0.62, 0.2]);
  add('Strawberry', '#ef4444', '#4ade80', blend(0.14, sym(cap(0.36, 0.26, 0, -0.68, 0.5, 0.24)), cap(0, 0.6, 0.06, 0.9, 0.08)), [
    ['leaves', 'second', or([-2, -1, 0, 1, 2].map(function (i) { return cap(0, 0.66, i * 0.26, 0.46 - (i % 2 ? 0.06 : 0) + Math.abs(i) * 0.06, 0.1, 0.06); }).concat(cap(0, 0.6, 0.06, 0.88, 0.055))), 1],
    ['seeds', '#fde047', or([[-0.62, 0.2], [0.62, 0.2], [-0.5, -0.24], [0.5, -0.24], [-0.24, -0.56], [0.24, -0.56], [0, -0.74]].map(function (q) { return ell(q[0], q[1], 0.035, 0.055); })), 1]
  ], [0, 0.04, 0.85, 0.32]);
  add('Avocado', '#5b8c3a', '#d9e88f', blend(0.35, circle(0, -0.32, 0.64), circle(0, 0.44, 0.4)), [
    ['flesh', 'second', blend(0.32, circle(0, -0.32, 0.5), circle(0, 0.44, 0.27)), 1], ['stone', '#9a6238', circle(0, -0.4, 0.3), 2]
  ], [0, 0.2, 0.62, 0.17]);
  add('Donut', '#e0ac69', '#f9a8d4', cut(circle(0, 0, 0.98), circle(0, 0, 0.24)), [
    ['icing', 'second', cut(C.shape(function (x, y) { return Math.hypot(x, y) - 0.8 - 0.05 * Math.sin(Math.atan2(y, x) * 9); }, [-0.9, -0.9, 0.9, 0.9]), circle(0, 0, 0.38)), 1],
    ['sprinkles', '#fde047', or([20, 75, 140, 160, 345].map(sprinkle)), 2], ['sprinkles blue', '#60a5fa', or([48, 105, 185, 0].map(sprinkle)), 2]
  ], null);
  function sprinkle(d) { var a = d * TAU / 360, r = 0.6 + (d % 3 - 1) * 0.06, t = a * 2.7; return cap(r * Math.cos(a) - 0.05 * Math.cos(t), r * Math.sin(a) - 0.05 * Math.sin(t), r * Math.cos(a) + 0.05 * Math.cos(t), r * Math.sin(a) + 0.05 * Math.sin(t), 0.034); }
  add('Paw print', '#fbcfe8', '#a78bfa', blend(0.1, ell(0, -0.3, 0.66, 0.56), sym(circle(0.62, 0.22, 0.34)), sym(circle(0.26, 0.58, 0.34))), [
    ['pads', 'second', or(blend(0.12, ell(0, -0.28, 0.32, 0.26), sym(circle(0.24, -0.42, 0.17))), sym(ell(0.63, 0.22, 0.15, 0.2, -0.3)), sym(ell(0.26, 0.58, 0.15, 0.21, -0.1))), 1]
  ], null);
  add('Pumpkin', '#fb923c', '#4ade80', blend(0.05, ell(0, -0.12, 0.5, 0.76), sym(ell(0.42, -0.12, 0.54, 0.7)), cap(0, 0.5, 0.1, 0.86, 0.13, 0.11)), [
    ['stem', 'second', cap(0.02, 0.62, 0.1, 0.86, 0.075, 0.06), 1], ['ribs', '#d9691a', sym(or(C.arc(-0.1, -0.12, 0.88, -30, 30, 0.03), C.arc(-0.42, -0.12, 0.8, 26, 40, 0.03, 5), C.arc(-0.42, -0.12, 0.8, -44, -32, 0.03, 5))), 1]
  ], [0, -0.12, 1, 0.3]);
  add('Moon', '#fde68a', '#fbbf24', blend(0.06, cut(circle(0, 0, 0.98), circle(0.62, 0.3, 0.72))), [['craters', 'second', or(circle(-0.72, 0.28, 0.1), circle(-0.36, -0.66, 0.08), circle(0.3, -0.76, 0.09)), 1]], [-0.46, -0.16, 0.6, 0.19]);
  add('Rainbow', '#f8fafc', '#fda4af', blend(0.05, cut(circle(0, -0.24, 0.98), box(0, -1.2, 4, 1.8, 0)), sym(circle(0.62, -0.34, 0.34)), sym(circle(0.24, -0.42, 0.26))), [
    ['red', '#ef4444', bow(0.84), 1], ['yellow', '#fde047', bow(0.67), 1], ['blue', '#60a5fa', bow(0.5), 1]
  ], [0, -0.3, 0.55, 0.19]);
  function bow(r) { return C.arc(0, -0.24, r, 22, 158, 0.072, 20); }

  // ---------------------------------------------------------------------------
  // Faces
  // ---------------------------------------------------------------------------
  var FACES = ['Happy', 'Smiling eyes', 'Sleepy', 'Wink', 'Sparkle', 'Star eyes', 'Love', 'Surprised', 'Grumpy', 'Cheeky', 'None'];
  function face(k, x, y, s, gap, opt) {
    opt = opt || {};
    if (k === 10) return [];
    var L = [], ink = opt.ink || INK, mood = opt.mood || '', e = 0.135 * s, my = y - 0.27 * s, eyes = [], shine = [], fill = null, mouth;
    function both(fn) { return [fn(-1), fn(1)]; }
    function dot(side, r) { eyes.push(ell(x + side * gap, y, r, r * 1.12)); if (!opt.noShine) shine.push(circle(x + side * gap + r * 0.3, y + r * 0.42, r * 0.34)); }
    function arch(side, up) { eyes.push(up ? C.arc(x + side * gap, y - e * 0.6, e * 1.05, 25, 155, e * 0.32) : C.arc(x + side * gap, y + e * 0.6, e * 1.05, 205, 335, e * 0.32)); }
    both(function (side) {
      if (k === 1) arch(side, true);
      else if (k === 2) arch(side, false);
      else if (k === 3 && side > 0) arch(side, true);
      else if (k === 4) { dot(side, e * 1.35); shine.push(circle(x + side * gap - e * 0.42, y - e * 0.55, e * 0.24)); }
      else if (k === 5) eyes.push(C.star(x + side * gap, y, e * 1.6));
      else if (k === 6) eyes.push(C.heart(x + side * gap, y, e * 1.4));
      else dot(side, e);
      if (k === 8) eyes.push(cap(x + side * (gap - e * 1.2), y + e * 1.3, x + side * (gap + e * 1.1), y + e * 2, e * 0.3));
    });
    var w = 0.036 * s;
    if (mood === 'frog') mouth = C.arc(x, y + 0.36 * s, 0.68 * s, 232, 308, w);
    else if (k === 7) mouth = ell(x, my + 0.02 * s, 0.075 * s, 0.1 * s);
    else if (k === 8) mouth = C.arc(x, my - 0.13 * s, 0.13 * s, 40, 140, w);
    else if (k === 9 || k === 5) { mouth = C.and(ell(x, my + 0.07 * s, 0.17 * s, 0.2 * s), C.shape(function (u, v) { return v - my - 0.05 * s; }, [x - s, my - s, x + s, my + s])); fill = ['tongue', '#fb7185', C.and(ell(x + (k === 9 ? 0.04 * s : 0), my - 0.1 * s, 0.1 * s, 0.085 * s), grow(mouth, -0.02 * s)), 2]; }
    else if (opt.cat) mouth = sym0(x, C.arc(x + 0.085 * s, my + 0.07 * s, 0.085 * s, 190, 345, w));
    else mouth = C.arc(x, my + 0.12 * s, 0.14 * s, 212, 328, w);
    if (mood === 'eyes') { mouth = null; fill = null; }
    if (opt.eyes !== false) L.push(['eyes', k === 6 ? '#ef4444' : k === 5 ? '#f59e0b' : ink, or(eyes), opt.level || 1]);
    if (opt.eyes !== false && shine.length) L.push(['shine', opt.light || WHITE, or(shine), (opt.level || 1) + 1]);
    if (mouth) L.push(['mouth', ink, mouth, opt.level || 1]);
    if (fill) L.push([fill[0], fill[1], fill[2], (opt.level || 1) + 1]);
    if (mood === 'fangs' && mouth && k !== 9 && k !== 5) L.push(['fangs', WHITE, or(both(function (side) { return grow(poly([[x + side * 0.1 * s - 0.03 * s, my - 0.02 * s], [x + side * 0.1 * s + 0.03 * s, my - 0.02 * s], [x + side * 0.1 * s, my - 0.09 * s]]), 0.014 * s); })), 2]);
    if (opt.blush !== false && mood !== 'light') L.push(['blush', opt.blush || '#fb9fb1', or(both(function (side) { return opt.eyes === false ? ell(x + side * (gap + 0.1 * s), y - 0.31 * s, 0.09 * s, 0.06 * s) : ell(x + side * (gap + 0.2 * s), y - 0.2 * s, 0.09 * s, 0.06 * s); })), opt.level || 1]);
    return L;
  }
  function sym0(x, f) { return or(f, C.place(f, 2 * x, 0, 1, 0, true)); }

  // Where a character has a muzzle, patches or a screen, its face needs its own settings.
  function faceOf(c, kind, eyes, apart) {
    if (!c.face) return [];
    var f = apart ? [c.face[0], c.face[1], c.face[2], apart, c.face[4]] : c.face, m = f[4], o = { mood: m, eyes: eyes, cat: /Cat|Bunny|Bear|Panda/.test(c.name) };
    if (m === 'light') { o.ink = '#67e8f9'; o.light = '#e0f2fe'; o.level = 2; o.blush = false; }
    if (c.name === 'Panda') { o.ink = '#f8fafc'; o.light = '#64748b'; o.level = 2; }
    if (c.name === 'Penguin' || c.name === 'Flower' || c.name === 'Mushroom' || c.name === 'Fox' || c.name === 'Avocado') o.level = 2;
    if (c.name === 'Penguin') o.blush = '#fda4af';
    var L = face(kind, f[0], f[1], f[2], f[3], o);
    if (m === 'frog') L = face(kind, 0, 0.44, 1, 0.5, { mood: 'eyes', eyes: eyes, level: 2, blush: false }).concat(kind === 10 ? [] : [['mouth', INK, C.arc(0, 0.26, 0.56, 226, 314, 0.036), 1], ['blush', '#fda4af', sym(ell(0.62, -0.26, 0.11, 0.07)), 1]]);
    if (c.name === 'Bear' || c.name === 'Panda') L = L.map(function (l) { return l[0] === 'mouth' ? ['mouth', INK, C.place(l[2], 0, c.name === 'Bear' ? -0.08 : -0.04, 1), c.name === 'Bear' ? 2 : 1] : l; });
    if (c.name === 'Bunny') L = L.map(function (l) { return l[0] === 'mouth' ? ['mouth', INK, l[2], 1] : l; });
    return L;
  }

  // ---------------------------------------------------------------------------
  // Things to wear: { f: joins the outline, layers }
  // ---------------------------------------------------------------------------
  var EXTRAS = ['None', 'Bow', 'Crown', 'Daisy', 'Party hat', 'Santa hat', 'Glasses', 'Headphones', 'Sprout'];
  function extra(k, c, f) {
    function top(x) { for (var y = 1.3; y > -1 && f(x, y) > 0; y -= 0.02) { /* down to the head */ } return y; }
    var t = top(0), at = c.face || [0, 0, 1, 0.38], o = null, a, m;
    if (/Bunny|Unicorn/.test(c.name)) t = Math.min(t, 0.12);
    if (/Moon/.test(c.name)) t = top(-0.4);
    var cx = /Moon/.test(c.name) ? -0.4 : 0;
    if (k === 1) { a = cx + 0.42; m = Math.min(top(a), t + 0.12) - 0.02; var bowF = blend(0.05, cap(0.06, 0, 0.27, 0.13, 0.06, 0.13), cap(0.06, 0, 0.27, -0.1, 0.06, 0.12), cap(-0.06, 0, -0.27, 0.13, 0.06, 0.13), cap(-0.06, 0, -0.27, -0.1, 0.06, 0.12)); o = { f: C.place(bowF, a, m, 1, -0.3), layers: [['bow', '#ec4899', C.place(grow(bowF, -0.03), a, m, 1, -0.3), 2], ['knot', '#f9a8d4', circle(a, m, 0.1), 3]] }; }
    if (k === 2) { var cr = grow(poly([[-0.34, -0.06], [0.34, -0.06], [0.42, 0.34], [0.2, 0.17], [0, 0.42], [-0.2, 0.17], [-0.42, 0.34]]), 0.05); o = { f: C.place(cr, cx, t), layers: [['crown', '#fbbf24', C.place(grow(cr, -0.025), cx, t), 2], ['jewels', '#ef4444', C.place(or(circle(0, 0.1, 0.07), sym(circle(0.23, 0.05, 0.05))), cx, t), 3]] }; }
    if (k === 3) { a = cx - 0.44; m = Math.min(top(a), t + 0.15) - 0.06; o = { f: C.petals(a, m, 0.33, 6), layers: [['daisy', WHITE, C.petals(a, m, 0.3, 6), 2], ['daisy middle', '#fbbf24', circle(a, m, 0.115), 3]] }; }
    if (k === 4) { var ph = grow(poly([[-0.27, -0.06], [0.27, -0.06], [0.02, 0.62]]), 0.05); o = { f: C.place(or(ph, circle(0.02, 0.68, 0.12)), cx, t), layers: [['party hat', '#60a5fa', C.place(grow(ph, -0.025), cx, t), 2], ['pompom', '#fde047', C.place(or(circle(0.02, 0.68, 0.095), circle(-0.08, 0.1, 0.05), circle(0.09, 0.24, 0.05), circle(-0.01, 0.4, 0.045), circle(0.17, 0.05, 0.045)), cx, t), 3]] }; }
    if (k === 5) { var sh = blend(0.06, grow(poly([[-0.42, 0], [0.42, 0], [0.2, 0.42], [0.02, 0.5]]), 0.06), cap(0.1, 0.42, 0.5, 0.26, 0.13, 0.07)); o = { f: C.place(or(sh, box(0, -0.03, 1.1, 0.24, 0.12), circle(0.55, 0.2, 0.13)), cx, t), layers: [['santa hat', '#dc2626', C.place(grow(sh, -0.025), cx, t), 2], ['fur', WHITE, C.place(or(box(0, -0.03, 1.04, 0.19, 0.095), circle(0.55, 0.2, 0.105)), cx, t), 3]] }; }
    if (k === 6) { var gx = at[3], gr = Math.min(gx * 0.72, 0.27 * at[2] + 0.02); o = { f: null, layers: [['glasses', '#1f2937', C.place(or(sym(ring(circle(gx, 0, gr), 0.055)), cap(-gx + gr, 0.02, gx - gr, 0.02, 0.03)), at[0], c.name === 'Frog' ? 0.44 : at[1]), 3]] }; }
    if (k === 7) { a = /Bunny|Cat|Fox|Unicorn/.test(c.name) ? 0.62 : 0.8; m = at[1]; var side = 0; for (side = 1.2; side > 0.2 && f(cx + side, m) > 0; side -= 0.02) { /* to the edge of the head */ } var hb = C.arc(cx, m, Math.max(side, t - m) - 0.02, 0, 180, 0.075, 24), cu = or(box(cx + side, m, 0.26, 0.46, 0.12), box(cx - side, m, 0.26, 0.46, 0.12)); o = { f: or(C.and(circle(cx, m, Math.max(side, t - m) + 0.075), C.above(m, 2)), grow(cu, 0.02)), layers: [['headband', '#475569', hb, 2], ['ear cups', '#f43f5e', cu, 3]] }; }
    if (k === 8) { o = { f: C.place(or(cap(0, -0.1, 0, 0.18, 0.06), ell(0.17, 0.3, 0.2, 0.12, 0.5), ell(-0.17, 0.3, 0.2, 0.12, -0.5)), cx, t), layers: [['sprout', '#4ade80', C.place(or(cap(0, -0.08, 0, 0.18, 0.045), ell(0.17, 0.3, 0.175, 0.095, 0.5), ell(-0.17, 0.3, 0.175, 0.095, -0.5)), cx, t), 2]] }; }
    return o;
  }

  // ---------------------------------------------------------------------------
  // A whole badge: outline, things to wear, face, edge, pattern and word
  // ---------------------------------------------------------------------------
  var EDGES = ['Soft', 'Raised rim', 'Beads', 'Stitches', 'Double line'], PATTERNS = ['Plain', 'Dots', 'Stripes', 'Rays', 'Stars', 'Hearts', 'Checks'], WORDS = ['No word', 'Middle', 'Banner', 'Top'];
  var FONTS = ['round', 'bubble', 'block', 'arcade', 'comic', 'script'], FONT_NAMES = ['Soft', 'Bubble', 'Block', 'Chunky', 'Comic', 'Script'];
  var THEMES = [['Own colours'], ['Bubblegum', '#f9a8d4', '#db2777'], ['Sky', '#93c5fd', '#2563eb'], ['Mint', '#a7f3d0', '#0d9488'], ['Lemon', '#fde047', '#f97316'], ['Lilac', '#d8b4fe', '#7c3aed'], ['Peach', '#fdba74', '#ea580c'], ['Snow', '#f8fafc', '#94a3b8'], ['Night', '#334155', '#fde047']];
  function ringAt(f, inset, gap, n) { // points along the outline, inset mm inside it and about gap apart
    var out = [];
    C.outline(C.grow(f, -inset), 0.6).forEach(function (l) {
      var len = 0, i, at = 0, q, r, d;
      for (i = 0; i < l.length; i++) { q = l[(i + 1) % l.length]; len += Math.hypot(q[0] - l[i][0], q[1] - l[i][1]); }
      var step = len / Math.max(3, Math.round(len / gap)), next = step / 2;
      for (i = 0; i < l.length; i++) {
        q = l[i]; r = l[(i + 1) % l.length]; d = Math.hypot(r[0] - q[0], r[1] - q[1]);
        while (next < at + d) { var t = (next - at) / d; out.push([q[0] + (r[0] - q[0]) * t, q[1] + (r[1] - q[1]) * t, (r[0] - q[0]) / d, (r[1] - q[1]) / d]); next += step; }
        at += d;
      }
    });
    return out;
  }
  function pattern(k, S) { // drawn over a square of S mm and cut to the face
    var l = [], i, j, g = Math.max(6, S / 8), n = Math.ceil(S / g / 2) + 1;
    if (k === 2) { for (i = -n; i <= n; i++) l.push(C.box(i * g * 1.3, 0, g * 0.55, S * 1.6, 0.3, -0.5)); return C.or(l); }
    if (k === 3) return C.shape(function (x, y) { var a = Math.atan2(y, x), r = Math.hypot(x, y), t = TAU / 16, q = Math.abs(((a % t) + t) % t - t / 2); return Math.min((q - t / 4) * r, r - S * 0.1); }, [-S, -S, S, S]);
    for (i = -n; i <= n; i++) for (j = -n; j <= n; j++) {
      var x = i * g + (j & 1 ? g / 2 : 0), y = j * g * 0.87;
      if (k === 1) l.push(C.circle(x, y, g * 0.21)); else if (k === 4) l.push(C.star(x, y, g * 0.3)); else if (k === 5) l.push(C.heart(x, y, g * 0.27));
      else if (k === 6 && ((i + j) & 1)) l.push(C.box(i * g, j * g, g - 0.02, g - 0.02, 0));
    }
    return C.or(l);
  }
  function light(c) { return parseInt(c.slice(1, 3), 16) * 0.3 + parseInt(c.slice(3, 5), 16) * 0.59 + parseInt(c.slice(5, 7), 16) * 0.11 > 150; }

  // c: a character. p: { border, extra, theme, edge, rim, pattern, word, font, letters, face }.
  // o: { size: longest side, or scale: mm for one unit; word: the text; outline(f, H): changes the outline; faceOf(s): the layers of the face; around(s): { layer name: shape } for the parts that sit round the eyes }
  function design(c, p, o) {
    var th = THEMES[Math.round(p.theme)], own = Math.round(p.theme) === 0, col = { main: own ? c.main : th[1], second: own ? c.second : th[2] }, layers = [];
    var ex = extra(Math.round(p.extra), c, c.f), whole = ex && ex.f ? or(c.f, ex.f) : c.f, simple = c.plain || list.indexOf(c) < 8;
    // the size is that of the whole outline, border included
    var b = [1e9, 1e9, -1e9, -1e9];
    C.outline(whole, 0.05).forEach(function (l) { l.forEach(function (n) { b = [Math.min(b[0], n[0]), Math.min(b[1], n[1]), Math.max(b[2], n[0]), Math.max(b[3], n[1])]; }); });
    var s = o.scale || (o.size - 2 * p.border) / Math.max(b[2] - b[0], b[3] - b[1]), mx = -(b[0] + b[2]) / 2 * s, my = -(b[1] + b[3]) / 2 * s, W = (b[2] - b[0]) * s / 2, H = (b[3] - b[1]) * s / 2, S = Math.max(W, H) * 2;
    function put(f) { return C.place(f, mx, my, s); }
    var head = grow(put(c.f), p.border), f = ex && ex.f ? blend(0.8, head, grow(put(ex.f), p.border * 0.5)) : head;

    // a word: across the middle, on a banner over the lower edge, or at the top
    var wk = Math.round(p.word), text = null, str = String(o.word || '').replace(/\s+/g, ' ').trim(), ek = Math.round(p.edge);
    if (wk && str) {
      var capH = p.letters, tt = C.text(FONTS[Math.round(p.font)], str, capH), wy = wk === 1 ? my + (simple || !c.face ? 0 : c.face[1] * s) : wk === 3 ? H * 0.55 : 0, edgeW = [1.6, p.rim + 1, 3.6, 3, 4.2][ek];
      if (tt) {
        var z = Math.min(1, wk === 2 ? S * 1.3 / tt.w : 1), bh = tt.h * z + capH * 0.75;
        if (wk !== 2) while (z > 0.2 && [[-1, -1], [1, -1], [-1, 1], [1, 1], [0, 1], [0, -1]].some(function (d) { return f(d[0] * tt.w / 2 * z, wy + d[1] * tt.h / 2 * z) > -edgeW; })) z *= 0.94;
        if (wk === 2) wy = Math.min(-H * 0.68, my + (c.face && Math.round(p.face) !== 10 ? c.face[1] - 0.44 * c.face[2] : -0.5) * s - bh / 2); // clear of the mouth
        text = C.place(tt, 0, wy, z);
        if (wk === 2) { var ban = box(0, wy, tt.w * z + capH * 1.1, bh, bh * 0.35); f = blend(1, f, grow(ban, 0.9)); layers.push(['banner', col.second, ban, 3]); }
      }
    }
    if (o.outline) f = o.outline(f, H);
    var inner = C.field(f, 0.5), free = grow(inner, -0.55);

    // patterns lie under everything; edges run round the outline
    var pk = Math.round(p.pattern), base = grow(head, -(ek === 0 ? 1.2 : ek === 1 ? p.rim + 1.1 : 3.3)), rim = null;
    if (pk && simple) layers.push(['pattern', col.second, C.and(base, pattern(pk, S)), 0.5]);
    if (ek === 1) rim = [C.band(grow(inner, -0.12), p.rim), 1.4];
    if (ek === 2) rim = [or(ringAt(inner, 1.9, 3).map(function (n) { return circle(n[0], n[1], 1.05); })), 1.2];
    if (ek === 3) rim = [or(ringAt(inner, 1.7, 4.2).map(function (n) { return cap(n[0] - n[2] * 1.1, n[1] - n[3] * 1.1, n[0] + n[2] * 1.1, n[1] + n[3] * 1.1, 0.5); })), 0.8];
    if (ek === 4) rim = [or(C.band(grow(inner, -0.7), 0.95), C.band(grow(inner, -2.6), 0.8)), 0.8];
    if (rim) layers.push(['rim', ek === 3 && simple ? WHITE : col.second, rim[0], rim[1]]);
    function mine(n) { layers.push([n[0], n[1] === 'main' ? col.main : n[1] === 'second' ? col.second : n[1], put(n[2]), n[3]]); }
    var around = o.around ? o.around(s) : {};
    c.layers.forEach(function (n) { mine(around[n[0]] ? [n[0], n[1], around[n[0]], n[3]] : n); });
    if (!(wk === 1 && text)) (o.faceOf ? o.faceOf(s) : faceOf(c, Math.round(p.face))).forEach(mine);
    if (ex) ex.layers.forEach(mine);
    if (text) layers.push(['word', wk === 2 ? (light(col.second) ? INK : WHITE) : light(col.main) ? INK : WHITE, text, wk === 2 ? 4 : 2.5]);
    return { f: f, inner: inner, free: free, layers: layers, col: col, W: W, H: H, s: s, mx: mx, my: my };
  }
  // The raised layers as bodies on a plate whose top is at height T. relief: height of level 1.
  function bodies(layers, free, T, relief, step) {
    var names = {}, out = [];
    layers.forEach(function (n, at) { // every layer starts inside the plate and is a hair higher than the one before, so faces never coincide
      var h = relief * (n[3] <= 1 ? n[3] : 1 + (n[3] - 1) * 0.6) + at * 0.012, name = n[0];
      var t = C.puff(C.and(n[2], free), { z0: T - 0.7, z1: T + h, round: Math.min(0.7, h * 0.7), step: step * (name === 'word' ? 0.65 : n[3] > 1 || name === 'mouth' ? 0.8 : 1) });
      if (!t.length) return;
      if (names[name]) name += ' ' + (++names[name]); else names[name] = 1;
      out.push({ name: name, color: n[1], positions: t });
    });
    return out;
  }

  window.MMCritters = {
    design: design, bodies: bodies, edges: EDGES, patterns: PATTERNS, words: WORDS, fonts: FONTS, fontNames: FONT_NAMES, themes: THEMES.map(function (t) { return t[0]; }),
    extras: EXTRAS, extra: extra, list: list, faces: FACES, face: face, faceOf: faceOf, INK: INK };
})();
