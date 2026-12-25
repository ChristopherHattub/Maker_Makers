/* Style cards: a "Styles" tab made of rows of picture cards, shared by the personalised generators
 * (Name Keychain, Text Generator, Stamp Maker). Cards reuse the .mm-dress-* classes of generator.css.
 * Each picture is drawn from the page's own build() with one choice changed, one card at a time,
 * so a card shows what that choice makes with the visitor's own text. Nothing leaves the browser.
 *
 * MMCards.tab({
 *   id, label, hint,
 *   head(container, api)      builds the text boxes above the cards (optional)
 *   looks: [{ label, apply(api), active(), pic() }]      first row
 *   rows:  [{ title, show(), items: [{ label, apply(api), active(), pic() }] }]
 *   surprise(api)             optional "Surprise me!" button
 * }) -> { tab, refresh }       tab goes in cfg.tabs; refresh() redraws the pictures (call it after the text changes)
 * pic() returns the mesh list of build() with that card's choice applied: [{ name, positions: Float32Array, color? }]
 */
(function () {
  'use strict';
  var SIDE = 176, FALLBACK = ['#f1f5f9', '#93c5fd', '#334155', '#fdba74', '#d8b4fe', '#a7f3d0', '#fde047', '#fda4af'];
  var shooter = null;

  function el(tag, cls, text, on) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text) n.textContent = text;
    if (tag === 'button') n.type = 'button';
    if (on) n.addEventListener('click', on);
    return n;
  }

  function shoot(meshes) { // a small picture of a mesh list, as a data URL
    var T = window.THREE;
    if (!shooter) {
      shooter = { r: new T.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true }), c: new T.OrthographicCamera(-1, 1, 1, -1, 1, 4000) };
      shooter.r.setSize(SIDE, SIDE);
    }
    var s = new T.Scene(), c = shooter.c, key = new T.DirectionalLight(0xffffff, 0.55);
    key.position.set(-40, 90, 70); s.add(key); s.add(new T.HemisphereLight(0xffffff, 0xe6d6ba, 0.7));
    var a = 18 * Math.PI / 180, b = 52 * Math.PI / 180, d = [Math.sin(a) * Math.cos(b), Math.sin(b), Math.cos(a) * Math.cos(b)];
    c.position.set(d[0] * 1500, d[1] * 1500, d[2] * 1500); c.lookAt(0, 0, 0); c.updateMatrixWorld();
    var inv = c.matrixWorldInverse, q = new T.Vector3(), lo = [1e9, 1e9], hi = [-1e9, -1e9], i, k = 0;
    meshes.forEach(function (m, n) {
      var g = new T.BufferGeometry(), p = m.positions;
      g.setAttribute('position', new T.BufferAttribute(p, 3)); g.computeVertexNormals();
      s.add(new T.Mesh(g, new T.MeshStandardMaterial({ color: m.color || FALLBACK[n % FALLBACK.length], roughness: 0.8, flatShading: true })));
      for (i = 0; i < p.length; i += 3) {
        q.set(p[i], p[i + 1], p[i + 2]).applyMatrix4(inv);
        lo[0] = Math.min(lo[0], q.x); hi[0] = Math.max(hi[0], q.x); lo[1] = Math.min(lo[1], q.y); hi[1] = Math.max(hi[1], q.y);
      }
      k++;
    });
    if (!k) return 'data:,';
    var h = Math.max(hi[0] - lo[0], hi[1] - lo[1], 1) * 0.56, x = (lo[0] + hi[0]) / 2, y = (lo[1] + hi[1]) / 2;
    c.left = x - h; c.right = x + h; c.top = y + h; c.bottom = y - h; c.updateProjectionMatrix();
    shooter.r.render(s, c);
    var url = shooter.r.domElement.toDataURL('image/png');
    s.traverse(function (m) { if (m.geometry) { m.geometry.dispose(); m.material.dispose(); } });
    return url;
  }

  function tab(o) {
    var api = null, started = false, box = null, secs = [], cards = [], queue = [], timer = null, epoch = 0;

    function work() { // draws one picture, then waits a moment so the page stays smooth
      timer = null;
      var q = queue.shift();
      if (!q) return;
      if (q.epoch === epoch) {
        try { q.node.style.backgroundImage = 'url(' + shoot(q.item.pic()) + ')'; } catch (e) { q.node.style.backgroundImage = 'none'; }
      }
      if (queue.length) timer = setTimeout(work, 16);
    }
    function paint(node, item) {
      node.painted = epoch;
      queue.push({ node: node, item: item, epoch: epoch });
      if (!timer) timer = setTimeout(work, 30);
    }
    function card(item) {
      var b = el('button', 'mm-dress-card', '', function () { item.apply(api); sync(); }), pic = el('i', 'mm-dress-pic');
      b.appendChild(pic); b.appendChild(el('span', '', item.label));
      b.item = item; b.pic = pic;
      cards.push(b);
      return b;
    }
    function row(title, items, show) {
      var sec = el('section', 'mm-dress-sec'), strip = el('div', 'mm-dress-row');
      sec.appendChild(el('span', 'mm-dress-label', title)); sec.appendChild(strip);
      items.forEach(function (it) { strip.appendChild(card(it)); });
      sec.show = show; secs.push(sec); box.appendChild(sec);
    }
    function sync() {
      secs.forEach(function (s) { s.hidden = !!s.show && !s.show(); });
      cards.forEach(function (b) {
        b.setAttribute('aria-pressed', String(!!b.item.active()));
        if (b.pic.painted !== epoch && started && !b.closest('[hidden]')) paint(b.pic, b.item); // a row that has just appeared
      });
    }
    function refresh() { // the text or a related choice changed: redraw every picture that can be seen
      epoch++; queue = [];
      if (!box) return;
      started = true;
      sync();
    }
    var later = null;
    function refreshSoon() { clearTimeout(later); later = setTimeout(refresh, 600); }

    return {
      refresh: refreshSoon,
      sync: sync,
      tab: {
        id: o.id || 'styles', label: o.label || 'Styles', hint: o.hint || 'Pick a look, then fine-tune it in Parametric',
        mount: function (container, a) {
          api = a;
          if (o.head) o.head(container, api);
          if (o.surprise) {
            var top = el('div', 'mm-dress-actions');
            top.appendChild(el('button', 'mm-btn mm-btn--solid', 'Surprise me!', function () { o.surprise(api); sync(); refreshSoon(); }));
            container.appendChild(top);
          }
          box = el('div', 'mm-dress-box'); container.appendChild(box);
          if (o.looks && o.looks.length) row('Looks', o.looks);
          o.rows.forEach(function (r) { row(r.title, r.items, r.show); });
          sync();
          // draw the pictures once the page has settled, visible rows first
          setTimeout(refresh, 250);
        }
      }
    };
  }

  window.MMCards = { tab: tab };
})();
