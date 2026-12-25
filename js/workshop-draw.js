// Workshop drawing board: draw an outline, or drop in a picture (SVG, PNG, JPG), and get a solid shape. See docs/workshop.md.
//
// Everything ends up as black ink on one canvas, and the ink's outline is traced into closed loops. Pictures are only ever drawn onto the
// canvas, so nothing inside an SVG can run or load anything from the internet, and nothing leaves the browser.

const WS_BOARD = 480;                              // canvas size in pixels
const WS_PICTURE = /\.(svg|png|jpe?g|webp|gif)$/i;

// Outlines of the ink. ink(x, y) gives 0..1; the line runs where it crosses one half. Returns loops of [x, y] in pixels.
function wsTrace(ink, w, h) {
  const at = (x, y) => (x < 0 || y < 0 || x >= w || y >= h ? 0 : ink[y * w + x]), next = new Map(), pts = new Map();
  const edge = (x0, y0, x1, y1) => {                // the crossing between two pixels, shared by the two squares beside it
    const key = x0 + x1 + (y0 + y1) * (2 * w + 5) + 1e7;
    if (!pts.has(key)) { const a = at(x0, y0), b = at(x1, y1), t = Math.max(0.02, Math.min(0.98, (0.5 - a) / (b - a))); pts.set(key, [x0 + (x1 - x0) * t, y0 + (y1 - y0) * t]); }
    return key;
  };
  const link = (a, b) => next.set(a, b);
  for (let y = -1; y < h; y++) for (let x = -1; x < w; x++) {
    const a = at(x, y) > 0.5, b = at(x + 1, y) > 0.5, c = at(x + 1, y + 1) > 0.5, d = at(x, y + 1) > 0.5, k = a + 2 * b + 4 * c + 8 * d;
    if (!k || k === 15) continue;
    const T = () => edge(x, y, x + 1, y), R = () => edge(x + 1, y, x + 1, y + 1), B = () => edge(x, y + 1, x + 1, y + 1), L = () => edge(x, y, x, y + 1);
    // ink stays on the same side of every link, so the links join up into closed loops
    ({ 1: () => link(L(), T()), 2: () => link(T(), R()), 3: () => link(L(), R()), 4: () => link(R(), B()), 5: () => { link(L(), T()); link(R(), B()); }, 6: () => link(T(), B()), 7: () => link(L(), B()),
      8: () => link(B(), L()), 9: () => link(B(), T()), 10: () => { link(T(), R()); link(B(), L()); }, 11: () => link(B(), R()), 12: () => link(R(), L()), 13: () => link(R(), T()), 14: () => link(T(), L()) })[k]();
  }
  const loops = [];
  while (next.size) {
    const start = next.keys().next().value, loop = [];
    let k = start;
    while (next.has(k)) { const n = next.get(k); next.delete(k); loop.push(pts.get(k)); k = n; }
    if (loop.length > 3) loops.push(loop);
  }
  return loops;
}

// Drops points that hardly bend the line (Douglas-Peucker on a closed loop).
function wsThin(loop, tol) {
  const keep = new Uint8Array(loop.length), far = loop.reduce((m, p, i) => (Math.hypot(p[0] - loop[0][0], p[1] - loop[0][1]) > Math.hypot(loop[m][0] - loop[0][0], loop[m][1] - loop[0][1]) ? i : m), 0);
  const stack = [[0, far], [far, loop.length]];
  keep[0] = keep[far] = 1;
  while (stack.length) {
    const [a, b] = stack.pop(), p = loop[a], q = loop[b % loop.length], dx = q[0] - p[0], dy = q[1] - p[1], l = Math.hypot(dx, dy) || 1;
    let best = tol, at = -1;
    for (let i = a + 1; i < b; i++) { const d = Math.abs((loop[i][0] - p[0]) * dy - (loop[i][1] - p[1]) * dx) / l; if (d > best) { best = d; at = i; } }
    if (at > 0) { keep[at] = 1; stack.push([a, at], [at, b]); }
  }
  return loop.filter((_, i) => keep[i]);
}

function wsLoopArea(l) { return Math.abs(l.reduce((s, p, i) => { const q = l[(i + 1) % l.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0) / 2); }

// edit: an existing drawing to change, picture: a File to start from.
function wsDraw(edit, picture) {
  if (document.getElementById('ws-draw')) return;
  const m = document.createElement('div'), S = WS_BOARD;
  m.className = 'site-modal ws-app-modal'; m.id = 'ws-draw'; m.setAttribute('role', 'dialog'); m.setAttribute('aria-modal', 'true'); m.setAttribute('aria-label', 'Draw a shape');
  const tool = (id, icon, label) => `<button type="button" class="ws-b" data-tool="${id}">${wsIcon(icon)}<span>${label}</span></button>`;
  m.innerHTML = `<div class="site-modal-box ws-draw-box"><h2>Draw a shape</h2>
    <div class="ws-draw-tools">${tool('fill', 'outline', 'Outline')}${tool('line', 'edit', 'Pen')}${tool('erase', 'eraser', 'Eraser')}<button type="button" class="ws-b" data-do="undo">${wsIcon('undo')}<span>Undo</span></button><button type="button" class="ws-b" data-do="clear">${wsIcon('trash')}<span>Clear</span></button><button type="button" class="ws-b" data-do="picture">${wsIcon('picture')}<span>Picture</span></button></div>
    <div class="ws-board"><canvas width="${S}" height="${S}" aria-label="Drawing board"></canvas><p class="ws-note">Draw the edge of your shape in one go.<br>It is filled in when you let go.</p></div>
    <div class="ws-draw-opts"><label data-for="line erase"><span>Pen size</span><input type="range" name="pen" min="4" max="60" value="16"></label>
      <label data-for="picture"><span>How much to keep</span><input type="range" name="cut" min="5" max="95" value="50"></label>
      <label class="ws-check" data-for="picture"><input type="checkbox" name="flip"> Swap dark and light</label>
      <label class="ws-check"><input type="checkbox" name="mirror"> Draw both halves at once</label></div>
    <input type="file" accept=".svg,image/*" hidden>
    <div class="site-modal-actions"><button class="btn" type="button" data-do="cancel">Cancel</button><button class="btn btn-primary" type="button" data-do="done">Make it solid</button></div></div>`;
  document.body.appendChild(m);
  const cv = m.querySelector('canvas'), g = cv.getContext('2d', { willReadFrequently: true }), hint = m.querySelector('.ws-board p'), opt = n => m.querySelector(`[name="${n}"]`), file = m.querySelector('[type=file]');
  const undo = [];
  let mode = 'fill', pic = null, stroke = null, before = null;
  g.lineCap = g.lineJoin = 'round';

  const show = () => m.querySelectorAll('[data-for]').forEach(l => { l.hidden = !(l.dataset.for.split(' ').includes(mode) || (pic && l.dataset.for === 'picture')); });
  const setMode = t => { mode = t; m.querySelectorAll('[data-tool]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.tool === t))); show(); };
  const save = () => { undo.push({ img: g.getImageData(0, 0, S, S), pic }); if (undo.length > 25) undo.shift(); };
  const ink = () => { const d = g.getImageData(0, 0, S, S).data, a = new Float32Array(S * S); for (let i = 0; i < a.length; i++) a[i] = d[i * 4 + 3] / 255; return a; };
  const close = () => { document.removeEventListener('keydown', key, true); m.remove(); };
  const key = e => { if (e.key === 'Escape') { e.stopPropagation(); close(); } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') { e.preventDefault(); e.stopPropagation(); back(); } };
  document.addEventListener('keydown', key, true);
  const back = () => { const u = undo.pop(); if (!u) return; g.putImageData(u.img, 0, 0); pic = u.pic; show(); };

  // The picture, sorted into ink and no ink by how dark it is. See-through parts are never ink.
  const drawPicture = () => {
    const c = document.createElement('canvas'); c.width = c.height = S;
    const x = c.getContext('2d', { willReadFrequently: true }), k = Math.min((S - 24) / pic.w, (S - 24) / pic.h);
    x.drawImage(pic.img, (S - pic.w * k) / 2, (S - pic.h * k) / 2, pic.w * k, pic.h * k);
    const d = x.getImageData(0, 0, S, S), p = d.data, cut = Number(opt('cut').value) / 100, flip = opt('flip').checked;
    const shape = pic.shape && !flip;                      // a cut-out picture (logo, icon): its silhouette is the shape
    for (let i = 0; i < p.length; i += 4) {
      const dark = 1 - (0.3 * p[i] + 0.59 * p[i + 1] + 0.11 * p[i + 2]) / 255, a = p[i + 3] / 255, want = flip ? 1 - dark : dark;
      const on = shape ? a : a * Math.max(0, Math.min(1, 0.5 + (want - (1 - cut)) * 6));
      p[i] = p[i + 1] = p[i + 2] = 0; p[i + 3] = Math.round(on * 255);
    }
    g.putImageData(d, 0, 0);
    hint.hidden = true;
  };
  const openPicture = f => {
    if (!f) return;
    const url = URL.createObjectURL(f), img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      save();
      const w = img.naturalWidth || 300, h = img.naturalHeight || 300, c = document.createElement('canvas'); c.width = c.height = 64;
      const x = c.getContext('2d'); x.drawImage(img, 0, 0, 64, 64);
      const d = x.getImageData(0, 0, 64, 64).data;
      let clear = 0; for (let i = 3; i < d.length; i += 4) if (d[i] < 128) clear++;
      pic = { img, w, h, shape: clear > 64 * 64 * 0.04 };
      opt('flip').checked = false; opt('cut').value = 50;
      drawPicture(); show();
    };
    img.onerror = () => { URL.revokeObjectURL(url); hint.hidden = false; hint.textContent = 'That picture could not be read. Try an SVG, PNG or JPG.'; };
    img.src = url;
  };

  const spot = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * S / r.width, (e.clientY - r.top) * S / r.height]; };
  const paint = done => {
    g.putImageData(before, 0, 0);
    g.globalCompositeOperation = mode === 'erase' ? 'destination-out' : 'source-over';
    [false, true].slice(0, opt('mirror').checked ? 2 : 1).forEach(flip => {
      const q = stroke.map(([x, y]) => [flip ? S - x : x, y]);
      g.beginPath(); q.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
      g.strokeStyle = g.fillStyle = '#000';
      if (mode === 'fill') { if (done) { g.closePath(); g.fill(); } else { g.lineWidth = 3; g.stroke(); } } else { if (q.length === 1) g.lineTo(q[0][0] + 0.01, q[0][1]); g.lineWidth = Number(opt('pen').value); g.stroke(); }
    });
    g.globalCompositeOperation = 'source-over';
  };
  cv.addEventListener('touchstart', e => e.preventDefault(), { passive: false });       // or the phone treats a quick stroke as a swipe and ignores the next tap
  cv.addEventListener('pointerdown', e => { if (e.button !== 0 || stroke) return; e.preventDefault(); save(); before = undo[undo.length - 1].img; stroke = [spot(e)]; hint.hidden = true; try { cv.setPointerCapture(e.pointerId); } catch (err) { /* already gone */ } if (mode !== 'fill') paint(); });
  cv.addEventListener('pointermove', e => { if (!stroke) return; (e.getCoalescedEvents ? e.getCoalescedEvents() : [e]).forEach(x => stroke.push(spot(x))); paint(); });
  const up = () => { if (stroke) { paint(true); stroke = null; } };
  cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
  m.addEventListener('input', e => { m.querySelector('.ws-board').classList.toggle('two', opt('mirror').checked); if (pic && (e.target.name === 'cut' || e.target.name === 'flip')) { if (e.target.name === 'cut') pic.shape = false; drawPicture(); } });
  file.addEventListener('change', () => { openPicture(file.files[0]); file.value = ''; });
  m.addEventListener('dragover', e => e.preventDefault());
  m.addEventListener('drop', e => { e.preventDefault(); e.stopPropagation(); openPicture(e.dataTransfer.files[0]); });
  m.addEventListener('click', e => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.dataset.tool) setMode(b.dataset.tool);
    else if (b.dataset.do === 'undo') back();
    else if (b.dataset.do === 'clear') { save(); g.clearRect(0, 0, S, S); pic = null; show(); }
    else if (b.dataset.do === 'picture') file.click();
    else if (b.dataset.do === 'cancel') close();
    else if (b.dataset.do === 'done') finish();
  });

  function finish() {
    // Millimetres per pixel: a drawing that is changed keeps its scale, a new one becomes 60 mm across.
    let loops = wsTrace(ink(), S, S).filter(l => wsLoopArea(l) > 12);
    let tol = 0.35, thin = loops.map(l => wsThin(l, tol));
    while (thin.reduce((n, l) => n + l.length, 0) > 5000 && tol < 6) { tol *= 1.6; thin = loops.map(l => wsThin(l, tol)); }
    loops = thin.filter(l => l.length > 2);
    if (!loops.length) { hint.hidden = false; hint.textContent = 'Draw something first.'; return; }
    const xs = loops.flat().map(p => p[0]), ys = loops.flat().map(p => p[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
    const k = edit ? edit.params.k : 60 / Math.max(x1 - x0, y1 - y0);
    const round = v => Math.round(v * 1000) / 1000, out = loops.map(l => l.map(([x, y]) => [round((x - (x0 + x1) / 2) * k), round(((y0 + y1) / 2 - y) * k)]));
    close();
    if (edit && WS.objs.includes(edit)) { wsSelect([edit]); wsSetParams(edit, { loops: out }); wsCommit(); return; }
    if (wsPhone()) wsSheet('edit');
    wsPutNew(wsAddObject({ name: wsFreeName(picture ? picture.name.replace(/\.\w+$/, '').slice(0, 40) || 'Drawing' : 'Drawing'), cat: 'drawing', params: { ...WS.cat.drawing.params, loops: out, k } }));
    wsFocus();
  }

  if (edit) {
    const k = edit.params.k || 1, all = edit.params.loops.flat(), mx = Math.max(...all.map(p => Math.abs(p[0]))), my = Math.max(...all.map(p => Math.abs(p[1])));
    const f = Math.min(1 / k, (S / 2 - 4) / Math.max(mx, my));
    g.beginPath(); edit.params.loops.forEach(l => { l.forEach(([x, y], i) => (i ? g.lineTo(S / 2 + x * f, S / 2 - y * f) : g.moveTo(S / 2 + x * f, S / 2 - y * f))); g.closePath(); }); g.fill('evenodd');
    hint.hidden = true;
  }
  setMode('fill');
  if (picture) openPicture(picture);
  m.querySelector('[data-tool="fill"]').focus();
}
