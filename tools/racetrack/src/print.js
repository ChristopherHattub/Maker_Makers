      // ======================================================================================================
      // THE PRINT TAB: the parts list of the track, one part on the plate at a time, or the whole kit in a zip.
      // ======================================================================================================
      var chosen = 'part:start', kitBox = null;
      // Triangles of a part as it is printed (three.js axes: y up, mm): [{ name: colour role, positions }].
      function layOut(kind, id) {
        var D = (kind === 'part' ? PARTS : PROPS)[id], M = meshOfShape(kind, id);
        return Object.keys(M).map(function (role) {
          var m = M[role], n = m.i.length, out = new Float32Array(n * 3), k, v = new Float32Array(m.v);
          (D.lay || []).forEach(function (r) {
            var c = Math.round(Math.cos(r[1] * DEG) * 1e6) / 1e6, s = Math.round(Math.sin(r[1] * DEG) * 1e6) / 1e6, a = r[0] === 'x' ? 1 : r[0] === 'y' ? 2 : 0, b = r[0] === 'x' ? 2 : r[0] === 'y' ? 0 : 1, i, p, q;
            for (i = 0; i < v.length; i += 3) { p = v[i + a]; q = v[i + b]; v[i + a] = c * p - s * q; v[i + b] = s * p + c * q; }
          });
          for (k = 0; k < n; k++) { var j = m.i[k] * 3; out[k * 3] = v[j]; out[k * 3 + 1] = v[j + 2]; out[k * 3 + 2] = -v[j + 1]; }
          return { name: role, positions: out };
        });
      }
      function pickedPart() {
        var K = kit(), f = K.filter(function (q) { return q.kind + ':' + q.id === chosen; })[0] || K[0];
        chosen = f.kind + ':' + f.id;
        return f;
      }
      function fileOf(q) { return q.name.replace(/[^\w]+/g, '-').toLowerCase().replace(/^-|-$/g, ''); }
      function stlBytes(list) {
        var n = list.reduce(function (s, e) { return s + e.positions.length / 9; }, 0), b = new ArrayBuffer(84 + n * 50), d = new DataView(b), o = 84, low = Infinity;
        d.setUint32(80, n, true);
        list.forEach(function (e) { for (var i = 1; i < e.positions.length; i += 3) low = Math.min(low, e.positions[i]); });
        list.forEach(function (e) {
          var p = e.positions, i, k;
          for (i = 0; i < p.length; i += 9) {
            o += 12; // slicers work the normal out themselves
            for (k = 0; k < 9; k += 3) { d.setFloat32(o, p[i + k], true); d.setFloat32(o + 4, -p[i + k + 2], true); d.setFloat32(o + 8, p[i + k + 1] - low, true); o += 12; }
            o += 2;
          }
        });
        return new Uint8Array(b);
      }
      function objFiles(q, list) {
        var name = fileOf(q), L = ['# Racetrack Builder - Maker Makers', 'mtllib ' + name + '.mtl', 'o ' + name], M = [], at = 1, low = Infinity;
        list.forEach(function (e) { for (var i = 1; i < e.positions.length; i += 3) low = Math.min(low, e.positions[i]); });
        list.forEach(function (e) {
          var ids = {}, F = [], p = e.positions, i, t = [], c = new T.Color(colorOf(e.name));
          for (i = 0; i < p.length; i += 3) {
            var k = p[i].toFixed(3) + ' ' + (-p[i + 2]).toFixed(3) + ' ' + (p[i + 1] - low).toFixed(3);
            if (!ids[k]) { ids[k] = at++; L.push('v ' + k); }
            t.push(ids[k]);
            if (t.length === 3) { F.push('f ' + t.join(' ')); t = []; }
          }
          L.push('usemtl ' + e.name); L.push.apply(L, F);
          M.push('newmtl ' + e.name + '\nKd ' + [c.r, c.g, c.b].map(function (v) { return v.toFixed(4); }).join(' ') + '\nd 1\nillum 1\n');
        });
        return [{ name: name + '.obj', data: MMExport.utf8(L.join('\n') + '\n') }, { name: name + '.mtl', data: MMExport.utf8(M.join('\n')) }];
      }
      function bedOf(list) { // the side of the print bed a part needs
        var a = [Infinity, Infinity], b = [-Infinity, -Infinity];
        list.forEach(function (e) { for (var i = 0; i < e.positions.length; i += 3) [0, 2].forEach(function (k, j) { a[j] = Math.min(a[j], e.positions[i + k]); b[j] = Math.max(b[j], e.positions[i + k]); }); });
        return Math.max(b[0] - a[0], b[1] - a[1]);
      }
      function towerNotes() { // how the towers go together, the same ones counted
        var N = {}, out = [];
        towers(items).forEach(function (t) {
          var S = [], posts = 0, k;
          t.parts.forEach(function (p) { if (p[0] === 'post') { posts++; if (posts % 2) S.push('two ' + PARTS.post.name + 's'); } else if (p[0] !== 'foot') S.push(PARTS[p[0]].name); });
          k = S.join(', then ') + (t.feet ? '; clip ' + (t.feet.length === 2 ? 'a ' + PARTS.foot.name + ' to both legs' : 'a ' + PARTS.foot.name + ' to the leg with room for it') : '');
          if (!N[k]) { N[k] = 0; out.push(k); }
          N[k]++;
        });
        return out.map(function (k) { return N[k] + (N[k] > 1 ? ' towers: ' : ' tower: ') + k; });
      }
      function saveKit(colors) {
        API.confirmDownload(colors ? '.OBJ' : '.STL', function () {
          var K = kit(), files = [], txt = ['RACETRACK PARTS LIST', '', 'Lanes: ' + opt.lanes + '. Print each file as many times as its name says.', ''], bed = 0, W = towerNotes();
          K.forEach(function (q) {
            var f = fileOf(q), e = layOut(q.kind, q.id), pre = 'print-' + q.n + 'x-' + f, size = Math.ceil(bedOf(e));
            bed = Math.max(bed, size);
            txt.push(q.n + ' x ' + q.name + '  (' + pre + ')' + (size > 180 ? '  needs a ' + size + ' mm bed' : ''));
            if (colors) objFiles(q, e).forEach(function (o) { files.push({ name: pre + '/' + o.name, data: o.data }); }); else files.push({ name: pre + '.stl', data: stlBytes(e) });
          });
          txt.splice(3, 0, bed > 180 ? 'Most parts fit a 180 mm bed; the marked ones need up to ' + bed + ' mm.' : 'Every part fits a 180 mm bed.');
          if (W.length) txt.push('', 'TOWERS, from the table up. Storeys click onto each other.', W.join('\r\n'));
          txt.push('', 'Plates click together like a puzzle: tab into socket, straight down.', 'Bridge towers go under the joints of raised plates and of ramps that start above the table.', 'Props slide down onto the clips on the side of the track. Ramps and other road props lie loose on the road.');
          files.unshift({ name: 'parts-list.txt', data: MMExport.utf8(txt.join('\r\n') + '\r\n') });
          MMExport.saveBlob(new Blob([MMExport.makeZip(files)], { type: 'application/zip' }), 'racetrack-kit' + (colors ? '-colors' : '') + '.zip');
          API.toast('Saved the kit: ' + K.length + ' files, ' + K.reduce(function (n, q) { return n + q.n; }, 0) + ' prints');
        });
      }
      function printPanel(box) {
        kitBox = box;
        fillKit();
      }
      function fillKit() {
        if (!kitBox) return;
        var K = kit(), now = pickedPart(), n = K.reduce(function (s, q) { return s + q.n; }, 0), grid = el('div', 'mm-gcards'), row = el('div', 'mm-export-row');
        kitBox.innerHTML = '';
        kitBox.appendChild(el('h3', 'mm-garage-sec', 'Parts of your track'));
        kitBox.appendChild(el('p', 'mm-note', (n === 1 ? 'One part to print.' : K.length + (K.length === 1 ? ' part, ' : ' different parts, ') + n + ' prints in all.') + ' Tap one to see it on the plate; the Download button below saves that part.'));
        K.forEach(function (q) {
          var c = card(q.name, (q.kind === 'part' ? PARTS : PROPS)[q.id].pic, function () { chosen = q.kind + ':' + q.id; nameFile(q); API.rebuild(); fillKit(); });
          c.appendChild(el('span', 'rt-count', 'x' + q.n)); c.setAttribute('aria-pressed', String(q === now)); grid.appendChild(c);
        });
        kitBox.appendChild(grid);
        [['Whole kit .STL', false], ['Whole kit .OBJ (colors)', true]].forEach(function (a) { var b = el('button', 'mm-btn mm-btn--solid', a[0], function () { saveKit(a[1]); }); row.appendChild(b); });
        kitBox.appendChild(row);
        n = K.filter(function (q) { return (bedOf(layOut(q.kind, q.id)) > 180); });
        if (n.length) kitBox.appendChild(el('p', 'mm-note', 'Needs a print bed over 180 mm: ' + n.map(function (q) { return q.name; }).join(', ') + '.'));
        kitBox.appendChild(el('p', 'mm-note', 'The kit is a .zip with one file per part. Its name says how many to print.'));
        nameFile(now);
      }
      function nameFile(q) { var f = document.getElementById('mm-file-name'); if (f) f.value = 'Racetrack ' + fileOf(q) + ' x' + q.n; }
