      // =======================================================================
      // The game (source: tools/bird-house/game.js): cards you tap to stamp or drag into the garden, parts you grab and move, undo, a toolbar.
      // It only changes S (and a few sliders), then asks the engine to build again. While something is being dragged it already stands in S,
      // so what you see is what you get.
      // =======================================================================
      var Game = (function () {
        var api = null, env = null, params = null, tool = null, sel = null, D = null, hover = false, past = [], future = [], nodes = {}, EMBED = /[?&]embed=workshop\b/.test((window.location || {}).search || '');
        var STORE = 'mm-bird-house', active = true, saveTimer = 0, bar = null, chip = null, ready = false;
        var CATS = [['start', 'Starters'], ['rooms', 'Rooms'], ['roofs', 'Roofs'], ['holes', 'Bird doors'], ['doors', 'Doors'], ['windows', 'Windows'], ['perches', 'Perches'], ['plants', 'Plants'], ['deco', 'Deco'], ['birds', 'Birds'], ['toppers', 'Toppers'], ['garden', 'Garden'], ['walls', 'Walls'], ['paint', 'Paint']], open = 'start';

        function el(tag, cls, text, on) {
          var n = document.createElement(tag);
          if (cls) n.className = cls;
          if (text) n.textContent = text;
          if (tag === 'button') n.type = 'button';
          if (on) n.addEventListener('click', on);
          return n;
        }
        function redraw() { api.rebuild(); }

        // ---- undo and the saved house ----
        function snap() { return JSON.stringify({ S: S, v: { starter: loaded, base: params.base, inside: params.inside } }); }
        function restore(text) { var q = JSON.parse(text); S = q.S; loaded = q.v.starter; sel = null; api.setParams(q.v); refresh(); }
        function remember(before) { past.push(before); if (past.length > 80) past.shift(); future = []; refresh(); }
        function change(fn, sound) { var before = snap(); fn(); remember(before); redraw(); if (sound !== null) Sound.play(sound || 'tick'); }
        function undo() { if (!past.length) return; cancel(); future.push(snap()); restore(past.pop()); Sound.play('undo'); }
        function redo() { if (!future.length) return; cancel(); past.push(snap()); restore(future.pop()); Sound.play('undo'); }
        function save() {
          clearTimeout(saveTimer);
          if (EMBED || !ready || D) return;
          saveTimer = setTimeout(function () { var v = {}; PARAMS.forEach(function (q) { v[q.key] = params[q.key]; }); v.starter = loaded; try { localStorage.setItem(STORE, JSON.stringify({ S: S, v: v })); } catch (e) { /* storage blocked */ } }, 500);
        }
        function reopen() { // the house from last time
          try {
            var q = JSON.parse(localStorage.getItem(STORE) || 'null');
            if (q && q.S && Array.isArray(q.S.blocks) && q.S.blocks.length + q.S.bits.length) {
              S = { blocks: q.S.blocks.filter(function (b) { return BLOCKS[b.kind]; }), roofs: q.S.roofs.filter(function (r) { return ROOFS[r.style]; }), bits: q.S.bits.filter(function (b) { return PART[b.type] || CUTS[b.type]; }), bare: q.S.bare || {}, next: q.S.next || 1000, grass: q.S.grass };
              loaded = q.v.starter; return q.v;
            }
          } catch (e) { /* storage blocked or an old house */ }
          return null;
        }

        // ---- roofs follow the rooms ----
        function autoRoof() { // open tops get the same roof the house already has, unless its roof was taken off on purpose
          if (!S.roofs.length) return;
          var plan2 = roofPlan(), x, z, like;
          for (x = 0; x < GRID.x; x++) for (z = 0; z < GRID.z; z++) {
            if (!heightAt(x, z) || plan2.owner[x + ',' + z] || S.bare[x + ',' + z]) continue;
            like = S.roofs.slice().sort(function (a, b) { return Math.abs(a.x - x) + Math.abs(a.z - z) - Math.abs(b.x - x) - Math.abs(b.z - z); })[0];
            addRoof(like.style, x, z, like); plan2 = roofPlan();
          }
          tidy();
        }
        function tidy() { // roofs without a house under them, and a second roof over the same spot
          var seen = {};
          S.roofs = S.roofs.filter(function (r) { var k = r.x + ',' + r.z; if (seen[k] || !heightAt(r.x, r.z)) return false; seen[k] = true; return true; });
        }

        // ---- picking: rays against simple boxes, so a hole or a half-placed part is never in the way ----
        var ray = null;
        function rayAt(cx, cy) {
          var r = env.renderer.domElement.getBoundingClientRect();
          if (cx < r.left || cx > r.right || cy < r.top || cy > r.bottom) return null;
          ray = ray || new T3.Raycaster();
          ray.setFromCamera({ x: (cx - r.left) / r.width * 2 - 1, y: 1 - (cy - r.top) / r.height * 2 }, env.camera);
          return ray.ray;
        }
        function hitColumn(q, P, tall) { // the nearest room wall. tall: the roof counts as part of the column
          var o = q.origin, d = q.direction, best = null, g = params.cell / 2 + WALL_GROW, H = params.height;
          S.blocks.forEach(function (b) {
            var lv = P.level[b.id], c = P.centre(b.x, b.z), y0 = P.base + lv * H, own = P.roofs.owner[b.x + ',' + b.z], y1 = y0 + H + (tall && own && P.roofs[own] && lv === P.count(b.x, b.z) - 1 ? P.roofs[own].shape.height * 0.8 : 0), t0 = -1e9, t1 = 1e9, n = null;
            if (lv === undefined) return;
            function slab(a, v, lo, hi, nLo, nHi) { if (Math.abs(v) < 1e-9) { if (a < lo || a > hi) t1 = -1e9; return; } var p = (lo - a) / v, r = (hi - a) / v, near = p < r ? nLo : nHi; if (p > r) { var s = p; p = r; r = s; } if (p > t0) { t0 = p; n = near; } if (r < t1) t1 = r; }
            slab(o.y, d.y, y0, y1, 'bottom', 'top');
            if (isRound(b.kind)) {
              var ox = o.x - c[0], oz = o.z - c[1], A = d.x * d.x + d.z * d.z, B = ox * d.x + oz * d.z, C = ox * ox + oz * oz - g * g, q2 = B * B - A * C;
              if (q2 < 0) return; q2 = Math.sqrt(q2);
              if ((-B - q2) / A > t0) { t0 = (-B - q2) / A; n = 'round'; } t1 = Math.min(t1, (-B + q2) / A);
            } else { slab(o.x, d.x, c[0] - g, c[0] + g, 3, 1); slab(o.z, d.z, c[1] - g, c[1] + g, 2, 0); }
            if (t0 > t1 || t0 < 0 || (best && best.t <= t0)) return;
            var x = o.x + d.x * t0, y = o.y + d.y * t0, z = o.z + d.z * t0;
            best = { t: t0, block: b, side: n, v: (y - y0) / H, u: n === 'round' ? Math.atan2(x - c[0], z - c[1]) * g / params.cell : typeof n === 'number' ? ((x - c[0]) * SIDES[n].t[0] + (z - c[1]) * SIDES[n].t[1]) / params.cell : 0 };
          });
          return best;
        }
        function hitRoof(cx, cy) {
          var skip = D && D.kind === 'bit' ? D.item.id : 0, list = env.modelGroup.children.filter(function (m) { return /^roof/.test(m.name); }), h = ray.intersectObjects(list, false)[0];
          if (!h) return null;
          var id = parseInt(h.object.name.slice(4), 10), r = byId(S.roofs, id);
          return r && skip !== id ? { t: h.distance, roof: r, point: h.point, normal: h.face.normal } : null;
        }
        function hitGround(q, y) { var t = (y - q.origin.y) / q.direction.y; if (!(t > 0)) return null; return { t: t, x: q.origin.x + q.direction.x * t, z: q.origin.z + q.direction.z * t }; }
        function near(v, list, d) { list.forEach(function (q) { if (Math.abs(v - q) < d) v = q; }); return v; }
        function spotFor(kind, item, cx, cy, P) { // where would this land? null: nowhere
          var q = rayAt(cx, cy), c = params.cell;
          if (!q) return null;
          if (kind !== 'bit') {
            var col = hitColumn(q, P, true), g = hitGround(q, P.base), x, z;
            if (col) { x = col.block.x; z = col.block.z; } else if (g && kind === 'block') { x = Math.round(g.x / c + (GRID.x - 1) / 2); z = Math.round(g.z / c + (GRID.z - 1) / 2); } else return null;
            if (x < 0 || z < 0 || x >= GRID.x || z >= GRID.z) return null;
            if (kind === 'block' ? heightAt(x, z) >= GRID.high : !heightAt(x, z)) return null;
            return { key: x + ',' + z, x: x, z: z };
          }
          if (isDeck(item.type)) return deckSpot(q, P);
          var on = CUTS[item.type] ? 'wall' : PART[item.type].on, w = hitColumn(q, P), r = hitRoof(cx, cy), gr = hitGround(q, P.base || 3.2), t = Math.min(w ? w.t : 1e9, r ? r.t : 1e9);
          if (r && r.t <= t) {
            var a = P.centre(r.roof.x, r.roof.z), s = P.roofs[r.roof.id];
            if (on.indexOf('wall') >= 0 && s && s.shape.gable && Math.abs(r.normal.y) < 0.3) {
              var side = Math.abs(r.normal.x) > Math.abs(r.normal.z) ? (r.normal.x > 0 ? 1 : 3) : (r.normal.z > 0 ? 0 : 2);
              return { at: 'wall', on: r.roof.id, side: side, u: near(((r.point.x - s.c[0]) * SIDES[side].t[0] + (r.point.z - s.c[1]) * SIDES[side].t[1]) / c, [0], 0.08), v: (r.point.y - s.y) / params.height };
            }
            return on.indexOf('roof') < 0 ? null : { at: 'roof', on: r.roof.id, x: near((r.point.x - a[0]) / c, [0, s ? (s.c[0] - a[0]) / c : 0], 0.07), z: near((r.point.z - a[1]) / c, [0, s ? (s.c[1] - a[1]) / c : 0], 0.07) };
          }
          if (w && w.t <= t) {
            if (on.indexOf('wall') < 0 || (typeof w.side !== 'number' && w.side !== 'round')) return null;
            return { at: 'wall', on: w.block.id, side: w.side === 'round' ? 0 : w.side, u: near(w.u, [0, -0.5, 0.5], 0.05), v: near(w.v, S.bits.filter(function (b) { return b.id !== item.id && b.at === 'wall' && byId(S.blocks, b.on); }).map(function (b) { return b.v; }), 0.035) };
          }
          if (!gr || on.indexOf('ground') < 0 || Math.abs(gr.x) > c * 2.7 || Math.abs(gr.z) > c * 2.2) return null;
          return { at: 'ground', x: gr.x / c, z: gr.z / c };
        }
        function deckSpot(q, P) { // the edge nearest to the pointer: on a wall the floor nearest to it, on the lawn the nearest ground floor room
          var c = params.cell, w = hitColumn(q, P) || hitColumn(q, P, true), g = hitGround(q, P.base || 3.2), b = null, side = 0, u = 0, best = 0.75;
          if (w && w.side !== 'top' && w.side !== 'bottom') {
            b = w.block; if (w.v > 0.6) b = P.at(b.x, b.z, P.level[b.id] + 1) || b;
            side = w.side === 'round' ? 0 : w.side; u = w.u;
            if (isRound(b.kind) !== (w.side === 'round')) { if (isRound(b.kind)) u = WAY_AT[side] / 2; else { side = ((Math.round(w.u * 2 / (Math.PI / 2)) % 4) + 4) % 4; u = 0; } }
          } else if (g) S.blocks.forEach(function (k) {
            if (P.level[k.id]) return;
            var o = P.centre(k.x, k.z), x = (g.x - o[0]) / c, z = (g.z - o[1]) / c, away = Math.max(Math.abs(x), Math.abs(z)) - 0.5;
            if (away > best) return;
            best = away; b = k; side = Math.abs(x) > Math.abs(z) ? (x > 0 ? 1 : 3) : (z > 0 ? 0 : 2); u = isRound(k.kind) ? Math.atan2(x, z) / 2 : (x * SIDES[side].t[0] + z * SIDES[side].t[1]);
          });
          if (!b) return null;
          if (isRound(b.kind)) { u = near(u * 2 / Math.PI * 4, [-4, -2, 0, 2, 4], 0.7) * Math.PI / 8; side = 0; }
          return { at: 'wall', on: b.id, side: side, u: isRound(b.kind) ? u : near(clamp(u, -0.5, 0.5), [0], 0.18), v: 0 };
        }
        function spotAt(item, pt, n) { // the same from a point on the model (clicks in the Workshop)
          var c = params.cell, P = planOf(params), on = CUTS[item.type] ? 'wall' : PART[item.type].on, best = null;
          S.blocks.forEach(function (b) {
            var o = P.centre(b.x, b.z), y = pt.y - P.base - P.level[b.id] * params.height, dx = pt.x - o[0], dz = pt.z - o[1], g = c / 2 + 5, s;
            if (y < 0 || y > params.height || Math.abs(dx) > g || Math.abs(dz) > g || Math.abs(n.y) > 0.5 || on.indexOf('wall') < 0) return;
            s = Math.abs(n.x) > Math.abs(n.z) ? (n.x > 0 ? 1 : 3) : (n.z > 0 ? 0 : 2);
            best = { at: 'wall', on: b.id, side: isRound(b.kind) ? 0 : s, u: isRound(b.kind) ? Math.atan2(dx, dz) / 2 : (dx * SIDES[s].t[0] + dz * SIDES[s].t[1]) / c, v: y / params.height };
          });
          if (best) return best;
          var x = Math.round(pt.x / c + (GRID.x - 1) / 2), z = Math.round(pt.z / c + (GRID.z - 1) / 2), own = byId(S.roofs, P.roofs.owner[x + ',' + z]);
          if (own && pt.y > P.base + 5 && on.indexOf('roof') >= 0) { var a = P.centre(own.x, own.z); return { at: 'roof', on: own.id, x: (pt.x - a[0]) / c, z: (pt.z - a[1]) / c }; }
          return pt.y < P.base + 5 && on.indexOf('ground') >= 0 ? { at: 'ground', x: pt.x / c, z: pt.z / c } : null;
        }

        // ---- something in the hand: D = { kind, item, fresh, before, base, P, ok } ----
        function make(t) { // a new thing from a card
          var id = S.next++;
          if (t.kind === 'block') { var d = BLOCKS[t.type], like = t.type === 'room' && S.blocks.filter(function (b) { return b.kind === 'room'; }).pop(); return { id: id, kind: t.type, x: 0, z: 0, skin: like ? like.skin : d.skin, color: like ? like.color : d.color, color2: like ? like.color2 : null }; }
          if (t.kind === 'roof') return { id: id, style: t.type, x: 0, z: 0, color: ROOFS[t.type].color, color2: null, trim: null, ends: null, cover: null, turn: 0, one: 0 };
          var b = { id: id, type: t.type, size: t.size || 100, color: t.color || null, turn: t.turn || 0, at: '', on: 0, side: 0, u: 0, v: 0, x: 0, z: 0 };
          if (t.tints) b.tints = t.tints.slice();
          return b;
        }
        function listOf(kind) { return kind === 'block' ? 'blocks' : kind === 'roof' ? 'roofs' : 'bits'; }
        function take(kind, item, fresh, before) {
          var key = listOf(kind), had = kind === 'roof' && !fresh ? roofPlan()[item.id] : null, x, z;
          D = { kind: kind, item: item, fresh: fresh, before: before || snap(), ok: false, key: '' };
          S[key] = S[key].filter(function (q) { return q.id !== item.id; });
          if (had) for (x = had.x0; x <= had.x1; x++) for (z = had.z0; z <= had.z1; z++) S.bare[x + ',' + z] = 1;
          if (kind === 'block') tidy();
          D.base = JSON.stringify(S); D.P = planOf(params);
          sel = null; refresh();
        }
        function aim(cx, cy) { // move the thing in the hand under the pointer
          var spot, list = listOf(D.kind), at;
          if (D.kind === 'bit') {
            spot = spotFor('bit', D.item, cx, cy, D.P);
            if (spot) { at = Object.assign({}, D.item); Object.assign(D.item, spot); if (D.item.at !== 'ground' && !frameOf(D.P, D.item)) { Object.assign(D.item, { at: at.at, on: at.on, side: at.side, u: at.u, v: at.v, x: at.x, z: at.z }); spot = D.ok ? 'same' : null; } }
            var shown = S.bits.indexOf(D.item) >= 0;
            if (spot && !shown) S.bits.push(D.item);
            if (!spot && shown) S.bits = S.bits.filter(function (b) { return b !== D.item; });
            D.ok = !!spot;
            if (spot !== 'same' && (spot || shown)) redraw();
            return D.ok;
          }
          spot = spotFor(D.kind, D.item, cx, cy, D.P); // the columns as they were before this move
          var key = spot ? spot.key : '';
          D.ok = !!spot;
          if (key === D.key) return D.ok;
          D.key = key; S = JSON.parse(D.base);
          if (spot) {
            if (D.kind === 'roof') { S.bare = {}; var own = D.P.roofs.owner[spot.x + ',' + spot.z], old = own && byId(S.roofs, own); if (old) { S.roofs = S.roofs.filter(function (r) { return r.id !== own; }); D.item.x = old.x; D.item.z = old.z; D.item.turn = old.turn; D.item.one = old.one; S.bits.forEach(function (b) { if (b.on === own) b.on = D.item.id; }); } else { D.item.x = spot.x; D.item.z = spot.z; } }
            else { D.item.x = spot.x; D.item.z = spot.z; delete S.bare[spot.key]; }
            S[list].push(D.item);
          }
          if (D.kind === 'block') autoRoof();
          redraw();
          return D.ok;
        }
        function drop() { // let go: it stays, or it goes back
          var d = D, P;
          if (!d) return false;
          if (d.ok && d.kind === 'bit') { P = assemble(params); if (!P.frames[d.item.id]) { d.ok = false; if (CUTS[d.item.type]) api.toast('Bird doors need a bit of wall between them'); } }
          D = null;
          if (!d.ok) { S = JSON.parse(d.before).S; redraw(); if (d.fresh && S.next <= d.item.id) S.next = d.item.id + 1; refresh(); Sound.play('no'); return false; }
          if (d.kind === 'bit' && isDeck(d.item.type)) S.bits = S.bits.filter(function (b) { return b.id === d.item.id || !isDeck(b.type) || b.on !== d.item.on || b.side !== d.item.side || Math.abs(b.u - d.item.u) > 0.4; }); // a new balcony replaces the one that was there
          tidy();
          remember(d.before); redraw();
          Stage.pop(d.kind, d.item); Sound.play(d.kind === 'bit' ? 'pop' : 'thud'); Stage.follow();
          return true;
        }
        function cancel() { if (!D) return; S = JSON.parse(D.before).S; D = null; hover = false; redraw(); refresh(); }
        function setTool(t) { cancel(); tool = t; sel = null; refresh(); }
        function sameTool(t) { return !!tool && tool.kind === t.kind && tool.type === t.type; }

        // ---- what is under the pointer ----
        function thingAt(cx, cy) {
          var q = rayAt(cx, cy);
          if (!q || !plan) return null;
          var h = ray.intersectObjects(env.modelGroup.children.filter(function (m) { return m.visible; }), false)[0], i = h && plan.info[h.object.name], e = i && i.entry;
          if (!e) return null;
          if (e.bit) return { kind: 'bit', id: e.bit.id, name: h.object.name };
          if (e.roof) return { kind: 'roof', id: e.roof.id, name: h.object.name };
          if (e.reg) { var c = hitColumn(q, plan), b = c ? c.block : e.reg.blocks[0]; return { kind: 'block', id: b.id, name: h.object.name }; }
          return { kind: 'garden', id: 0, name: h.object.name };
        }
        function theThing(s) { return s && byId(S[listOf(s.kind)], s.id); }
        function roomOf(id) { var r = plan && plan.regionOf[id]; return r ? r.blocks.map(function (b) { return byId(S.blocks, b.id); }).filter(Boolean) : [byId(S.blocks, id)]; }
        function colorize(kind, id, name, c) { // paints what the mesh `name` shows
          if (kind === 'garden') { S.grass = c; return; }
          if (kind === 'block') { roomOf(id).forEach(function (b) { if (/_cover$/.test(name)) b.color2 = c; else b.color = c; }); return; }
          var q = byId(S[listOf(kind)], id), m;
          if (!q) return;
          if (kind === 'roof') { if (/_trim$/.test(name)) q.trim = c; else if (/_ends$/.test(name)) q.ends = c; else if (/_tiles$/.test(name) && (q.cover || ROOFS[q.style].cover) === 'spots') q.color2 = c; else { q.color = c; } return; }
          m = /_(\d+)$/.exec(name);
          if (m) { q.tints = q.tints || []; q.tints[+m[1]] = c; } else q.color = c;
        }
        function remove(s) {
          var q = theThing(s);
          if (!q) return;
          Stage.puff(s.kind, q);
          change(function () {
            if (s.kind === 'roof') { var r = roofPlan()[s.id], x, z; if (r) for (x = r.x0; x <= r.x1; x++) for (z = r.z0; z <= r.z1; z++) S.bare[x + ',' + z] = 1; }
            S[listOf(s.kind)] = S[listOf(s.kind)].filter(function (b) { return b.id !== s.id; });
            S.bits = S.bits.filter(function (b) { return b.on !== s.id; });
            if (s.kind === 'block') { tidy(); autoRoof(); S.bits = S.bits.filter(function (b) { return !b.on || byId(S.blocks, b.on) || byId(S.roofs, b.on); }); }
            sel = null;
          }, 'poof');
          refresh();
        }
        function copyOf(s) { var q = theThing(s); if (!q) return; if (s.kind === 'bit') setTool({ kind: 'bit', type: q.type, size: q.size, color: q.color, tints: q.tints, turn: q.turn }); else setTool({ kind: s.kind, type: s.kind === 'roof' ? q.style : q.kind }); }
        function allRound(s) { // the same part on the other walls of this room
          var q = theThing(s), n = 0;
          change(function () { [1, 2, 3].forEach(function (k) {
            var b = byId(S.blocks, q.on), c = JSON.parse(JSON.stringify(q)); c.id = S.next++;
            if (isRound(b.kind)) c.u = q.u + k * Math.PI / 4 * (1 + 2 * WALL_GROW / params.cell); else c.side = (q.side + k) % 4;
            if (isRound(b.kind) && c.u > Math.PI / 2) c.u -= Math.PI;
            S.bits.push(c); if (!assemble(params).frames[c.id]) S.bits.pop(); else n++;
          }); }, n ? 'pop' : 'tick');
          api.toast(n ? 'Added to ' + n + ' more ' + (n > 1 ? 'walls' : 'wall') : 'No free wall for it');
        }

        // ---- pointer ----
        var down = null;
        function bind() {
          var box = env.container, dom = env.renderer.domElement;
          box.addEventListener('pointerdown', function (e) {
            if (!active || e.target !== dom || e.button) return;
            down = { x: e.clientX, y: e.clientY, id: e.pointerId, touch: e.pointerType !== 'mouse', moved: false, hit: null, many: down && down.id !== e.pointerId && !down.up };
            if (down.many) { cancel(); env.controls.enabled = true; return; }
            if (tool) return;
            var h = thingAt(e.clientX, e.clientY);
            down.hit = h;
            if (h && (h.kind === 'bit' || (h.kind !== 'garden' && sel && sel.id === h.id))) env.controls.enabled = false; // this will be a drag, not a turn of the camera
          }, true);
          window.addEventListener('pointermove', function (e) {
            if (!active) return;
            if (lift && lift.held) { e.preventDefault(); carry(e.clientX, e.clientY, lift.touch); return; }
            if (down && !down.up && e.pointerId === down.id) {
              if (!down.moved && Math.hypot(e.clientX - down.x, e.clientY - down.y) > (down.touch ? 9 : 5)) {
                down.moved = true;
                if (!env.controls.enabled && down.hit) {
                  var q = theThing(down.hit);
                  if (q) { take(down.hit.kind, q, false); var s = down.hit.kind === 'bit' ? Stage.screen(q) : null; down.dx = s ? s.x - down.x : 0; down.dy = s ? s.y - down.y : 0; Sound.play('grab'); }
                }
              }
              if (D && down.moved && !hover) { aim(e.clientX + (down.dx || 0), e.clientY + (down.dy || 0)); return; }
            }
            if (e.pointerType === 'mouse' && tool && tool.kind !== 'paint' && tool.kind !== 'skin' && !(e.buttons & 7)) { // the stamp follows the mouse
              if (e.target !== dom) { if (hover) cancel(); return; }
              if (!D) { take(tool.kind, make(tool), true); hover = true; }
              aim(e.clientX, e.clientY);
            } else if (e.pointerType === 'mouse' && e.target === dom && !e.buttons) { var t = thingAt(e.clientX, e.clientY); dom.style.cursor = tool ? 'copy' : t && t.kind !== 'garden' ? (t.kind === 'bit' || (sel && sel.id === t.id) ? 'move' : 'pointer') : 'grab'; }
          });
          window.addEventListener('pointerup', function (e) {
            if (!down || e.pointerId !== down.id) return;
            var d = down; down = null; env.controls.enabled = true;
            if (!active) return;
            if (D && !hover && d.moved) { var it = D.item, kind = D.kind; if (drop()) { sel = { kind: kind, id: it.id }; refresh(); } return; }
            if (d.moved || d.many || e.target !== dom) return;
            tap(e.clientX, e.clientY, d);
          });
          window.addEventListener('pointercancel', function () { down = null; env.controls.enabled = true; cancel(); });
          window.addEventListener('keydown', function (e) {
            if (!active || /INPUT|SELECT|TEXTAREA/.test((e.target || {}).tagName || '')) return;
            var k = e.key.toLowerCase();
            if ((e.ctrlKey || e.metaKey) && k === 'z') { e.preventDefault(); if (e.shiftKey) redo(); else undo(); }
            else if ((e.ctrlKey || e.metaKey) && k === 'y') { e.preventDefault(); redo(); }
            else if (e.ctrlKey || e.metaKey || e.altKey) return;
            else if (k === 'escape') { setTool(null); }
            else if ((k === 'delete' || k === 'backspace') && sel) { e.preventDefault(); remove(sel); }
            else if (k === 'r') { if (D && D.kind === 'bit') { D.item.turn = ((D.item.turn || 0) + 30) % 360; tool && (tool.turn = D.item.turn); redraw(); } else if (sel) spin(30); }
            else if (k === 'd' && sel) copyOf(sel);
          });
        }
        function tap(cx, cy, d) {
          var h;
          if (tool && (tool.kind === 'paint' || tool.kind === 'skin')) {
            h = thingAt(cx, cy);
            if (!h) return;
            if (tool.kind === 'skin') { if (h.kind !== 'block') { api.toast('Tap a room to change its walls'); return; } change(function () { roomOf(h.id).forEach(function (b) { b.skin = tool.type; b.color2 = null; }); }, 'pop'); } else change(function () { colorize(h.kind, h.id, h.name, tool.type); }, 'splash');
            Stage.sparkle(cx, cy, tool.kind === 'paint' ? tool.type : '#ffffff');
            return;
          }
          if (tool) {
            if (!D) { take(tool.kind, make(tool), true); }
            hover = false; aim(cx, cy);
            if (!D.ok) { var why = tool.kind === 'roof' ? 'A roof goes on top of a room' : tool.kind === 'block' ? 'Tap the lawn, or a room to build on top' : tip(tool.type); cancel(); Sound.play('no'); api.toast(why); return; }
            drop(); return;
          }
          h = d.hit || thingAt(cx, cy);
          if (Stage.poke(cx, cy)) return;
          sel = h && h.kind !== 'garden' && !(sel && sel.id === h.id && sel.kind === h.kind) ? { kind: h.kind, id: h.id } : null;
          if (sel) Sound.play('tick');
          refresh();
        }
        function tip(type) { if (isDeck(type)) return 'A balcony goes on the edge of a room. Upstairs it needs a free wall and a closed room below it'; var on = CUTS[type] ? 'wall' : PART[type].on; return (CUTS[type] || PART[type]).name + ' goes on ' + on.split(' ').map(function (w) { return { wall: 'a wall', roof: 'a roof', ground: 'the lawn' }[w]; }).join(' or '); }

        // ---- dragging out of the panel. A mouse drags at once. A finger too, when it moves towards the garden: up from the card strip on a
        // phone, sideways from the panel on a tablet. The other direction scrolls the cards. A short hold also picks a card up. ----
        var lift = null, picture = null;
        function liftable(b, t) {
          b.addEventListener('pointerdown', function (e) {
            if (e.button) return;
            var touch = e.pointerType !== 'mouse';
            lift = { t: t, x: e.clientX, y: e.clientY, touch: touch, held: false, id: e.pointerId, node: b };
            if (touch) lift.timer = setTimeout(function () { if (lift && !lift.held) hold(); }, 230);
          });
          b.addEventListener('contextmenu', function (e) { e.preventDefault(); });
          b.draggable = false; b.classList.add('is-lift');
        }
        function strip() { return !!(window.matchMedia && window.matchMedia('(max-width: 860px)').matches); }
        function hold() { // the card comes along as a little picture until it is over the garden
          var p = lift.node.querySelector('.mm-dress-pic');
          setTool(null); lift.held = true;
          picture = el('div', 'mm-bld-carry'); if (p) picture.style.backgroundImage = p.style.backgroundImage; else { picture.style.backgroundColor = lift.t.type; picture.classList.add('is-drop'); } document.body.appendChild(picture);
          if (lift.t.kind !== 'paint' && lift.t.kind !== 'skin') take(lift.t.kind, make(lift.t), true);
          carry(lift.x, lift.y, lift.touch); Sound.play('grab');
        }
        function carry(cx, cy, touch) { var y = touch ? cy - 46 : cy, ok = !!D && aim(cx, y); picture.style.transform = 'translate(' + cx + 'px,' + y + 'px)'; picture.classList.toggle('is-over', ok); }
        function endLift(e) {
          if (!lift || (e && e.pointerId !== lift.id)) return;
          var l = lift; lift = null; clearTimeout(l.timer);
          if (!l.held) return;
          l.node.dataset.skip = '1'; setTimeout(function () { delete l.node.dataset.skip; }, 60); // the click that follows a drag is not a tap
          if (picture) picture.remove(); picture = null;
          if (!D) { // a wall style or a colour, dropped on what it is for
            if (e) { var on = rayAt(e.clientX, e.clientY - (l.touch ? 46 : 0)); if (on) { tool = l.t; tap(e.clientX, e.clientY - (l.touch ? 46 : 0), {}); tool = null; refresh(); } }
            return;
          }
          var it = D.item, kind = D.kind;
          if (e && drop()) { sel = { kind: kind, id: it.id }; refresh(); } else if (!e) cancel();
        }
        function bindPanel() {
          window.addEventListener('pointermove', function (e) { if (!lift || lift.held || e.pointerId !== lift.id) return; var dx = Math.abs(e.clientX - lift.x), dy = e.clientY - lift.y;
            if (Math.hypot(dx, dy) <= 7) return;
            clearTimeout(lift.timer);
            if (!lift.touch || (strip() ? -dy > dx * 0.8 : dx > Math.abs(dy))) { hold(); carry(e.clientX, e.clientY, lift.touch); } else lift = null;
          }, true);
          document.addEventListener('touchmove', function (e) { if (lift && lift.held && e.cancelable) e.preventDefault(); }, { passive: false });
          window.addEventListener('pointerup', endLift);
          window.addEventListener('pointercancel', function (e) { if (lift && e.pointerId === lift.id) endLift(null); });
        }

        // ---- the toolbar of the thing you tapped ----
        function spin(by) { var q = theThing(sel); if (!q) return; change(function () { if (sel.kind === 'roof') q.turn = q.turn ? 0 : 1; else if (sel.kind === 'bit') q.turn = ((q.turn || 0) + by + 360) % 360; }); }
        function tb(label, title, on) { var b = el('button', 'mm-bld-tool', label, on); b.title = title; b.setAttribute('aria-label', title); return b; }
        function drawBar() {
          if (!bar) return;
          var q = theThing(sel), row, dots;
          var small = window.matchMedia && window.matchMedia('(max-width: 860px)').matches, home = small ? nodes.slot : env.container; // on a phone it sits in the panel, so it never hides the house
          if (bar.parentNode !== home) home.appendChild(bar);
          bar.classList.toggle('is-panel', small);
          bar.innerHTML = ''; bar.hidden = !q || !!D || !active;
          nodes.box.classList.toggle('is-one', small && !bar.hidden); // one row of cards while the toolbar takes the room of the other
          chip.hidden = !tool || !active;
          if (tool && active) {
            chip.innerHTML = '';
            var n = tool.kind === 'paint' ? 'Painting ' + (COLORS.filter(function (c) { return c[1] === tool.type; })[0] || [''])[0] : tool.kind === 'skin' ? 'Walls: ' + SKINS[tool.type].name : 'Stamping ' + nameOf(tool);
            chip.appendChild(el('span', '', n)); chip.appendChild(tb('Done', 'Stop stamping', function () { setTool(null); }));
          }
          if (bar.hidden) return;
          bar.classList.toggle('is-top', Stage.low(sel.kind, q)); // never on top of the thing itself
          row = el('div', 'mm-bld-row');
          row.appendChild(el('b', '', nameOf({ kind: sel.kind, type: sel.kind === 'bit' ? q.type : sel.kind === 'roof' ? q.style : q.kind })));
          if (sel.kind === 'bit') {
            row.appendChild(tb('\u2212', 'Smaller', function () { change(function () { q.size = clamp(q.size - 10, 50, 160); }); }));
            row.appendChild(tb('+', 'Bigger', function () { change(function () { q.size = clamp(q.size + 10, 50, 160); }); }));
            if (!CUTS[q.type] && PART[q.type].on.indexOf('wall') < 0) row.appendChild(tb('\u21bb', 'Turn (R)', function () { spin(30); }));
            if (q.at === 'wall' && byId(S.blocks, q.on)) row.appendChild(tb('All sides', 'Put the same on every side', function () { allRound(sel); }));
          }
          if (sel.kind === 'block') row.appendChild(tb('Walls', 'Next wall style', function () { var k = Object.keys(SKINS), i = k.indexOf(q.skin); change(function () { roomOf(q.id).forEach(function (b) { b.skin = k[(i + 1) % k.length]; b.color2 = null; }); }, 'pop'); }));
          if (sel.kind === 'roof') {
            if (!ROOFS[q.style].deck) row.appendChild(tb('Tiles', 'Next kind of tiles', function () { var k = Object.keys(COVERS), i = k.indexOf(q.cover || ROOFS[q.style].cover); change(function () { q.cover = k[(i + 1) % k.length]; }, 'pop'); }));
            if (ROOFS[q.style].ridge) row.appendChild(tb('\u21bb', 'Turn the ridge (R)', function () { spin(); }));
            row.appendChild(tb(q.one ? 'Stretch' : 'One block', q.one ? 'Stretch over all rooms next to it' : 'Cover one block only', function () { change(function () { q.one = q.one ? 0 : 1; autoRoof(); }, 'thud'); refresh(); }));
          }
          if (sel.kind !== 'block') row.appendChild(tb('Copy', 'Stamp more of these (D)', function () { copyOf(sel); }));
          row.appendChild(tb('\u2715', 'Remove (Delete)', function () { remove(sel); }));
          bar.appendChild(row);
          if (sel.kind !== 'bit' || !CUTS[q.type] || CUTS[q.type].frame) {
            dots = el('div', 'mm-bld-dots');
            COLORS.forEach(function (c) { var b = el('button', 'mm-dress-dot', '', function () { change(function () { colorize(sel.kind, sel.id, '', c[1]); }, 'splash'); drawBar(); }); b.style.background = c[1]; b.title = c[0]; b.setAttribute('aria-label', 'Colour: ' + c[0]); b.setAttribute('aria-pressed', String(q.color === c[1])); dots.appendChild(b); });
            bar.appendChild(dots);
          }
        }
        function nameOf(t) { return t.kind === 'block' ? BLOCKS[t.type].name : t.kind === 'roof' ? ROOFS[t.type].name + (/roof|top|dome|hat|stool$/i.test(ROOFS[t.type].name) ? '' : ' roof') : (CUTS[t.type] || PART[t.type]).name; }

        // ---- the panel ----
        function itemsOf(cat) {
          if (cat === 'rooms') return Object.keys(BLOCKS).map(function (k) { return { kind: 'block', type: k, name: BLOCKS[k].name }; }).concat(Object.keys(DECKS).map(function (k) { return { kind: 'bit', type: k, name: DECKS[k].name }; }));
          if (cat === 'roofs') return Object.keys(ROOFS).map(function (k) { return { kind: 'roof', type: k, name: ROOFS[k].name }; });
          if (cat === 'holes') return Object.keys(CUTS).map(function (k) { return { kind: 'bit', type: k, name: CUTS[k].name }; });
          if (cat === 'walls') return Object.keys(SKINS).map(function (k) { return { kind: 'skin', type: k, name: SKINS[k].name }; });
          return LIB.parts.filter(function (d) { return d.cat === cat; }).map(function (d) { return { kind: 'bit', type: d.id, name: d.name }; });
        }
        function HOW() { return !(window.matchMedia && window.matchMedia('(pointer: coarse)').matches) ? 'Drag a card into the garden. Or click it, then click where to stamp it.' : strip() ? 'Drag a card up into the garden, or tap it to stamp.' : 'Drag a card sideways into the garden. Or tap it, then tap where to stamp it.'; }
        var NOTES = { start: 'Pick a house to start from, then make it yours.', rooms: 'Rooms go on the lawn or on top of each other, and open into the rooms they touch. Balconies go on the edge of a room.', roofs: 'Drop a roof on a room. It stretches over its neighbours by itself.', holes: 'Real holes in the wall, so birds can get in.', walls: 'A new look for the walls of a room.', paint: 'Pick a colour, then tap a wall, a roof, a part or the lawn. Or drag the colour there.', garden: 'These stand on the lawn. It grows to fit.' };
        function draw() {
          var box = nodes.box, grid = el('div', 'mm-dress-grid');
          box.innerHTML = ''; Pics.clear();
          var about = open === 'start' || open === 'paint';
          box.appendChild(el('p', 'mm-bld-note', about ? NOTES[open] : HOW()));
          if (open === 'start') {
            grid.className += ' mm-dress-grid--big';
            STARTERS.forEach(function (s, i) { var b = el('button', 'mm-dress-card', '', function () { begin(i); }); b.appendChild(el('i', 'mm-dress-pic')); b.appendChild(el('span', '', s.name)); Pics.want('start' + i, b.firstChild, { kind: 'start', type: i }); grid.appendChild(b); });
          } else if (open === 'paint') {
            grid = el('div', 'mm-dress-dots mm-bld-paints');
            COLORS.forEach(function (c) { var t = { kind: 'paint', type: c[1] }, b = el('button', 'mm-dress-dot', '', function () { if (b.dataset.skip) return; setTool(sameTool(t) ? null : t); }); b.style.background = c[1]; b.title = c[0]; b.setAttribute('aria-label', 'Paint: ' + c[0]); if (!EMBED) liftable(b, t); b.sync = function () { b.setAttribute('aria-pressed', String(sameTool(t))); }; grid.appendChild(b); });
          } else itemsOf(open).forEach(function (t) {
            var b = el('button', 'mm-dress-card', '', function () { if (b.dataset.skip) return; Sound.play('tick'); setTool(sameTool(t) ? null : { kind: t.kind, type: t.type }); });
            b.appendChild(el('i', 'mm-dress-pic')); b.appendChild(el('span', '', t.name));
            b.sync = function () { b.setAttribute('aria-pressed', String(sameTool(t))); };
            if (!EMBED) liftable(b, t);
            Pics.want(t.kind + t.type, b.firstChild, t); grid.appendChild(b);
          });
          box.appendChild(grid); if (!about && NOTES[open]) box.appendChild(el('p', 'mm-bld-note', NOTES[open]));
          refresh(); inspect();
        }
        function begin(i) { var before = snap(); setTool(null); loadStarter(i); remember(before); sel = null; api.setParams(presetFor(i)); Sound.play('thud'); Stage.pop('all'); Stage.frame(); refresh(); }
        function surprise() { var before = snap(); setTool(null); randomHouse(); remember(before); api.setParams({ base: 1, inside: 0 }); Sound.play('fanfare'); Stage.pop('all'); Stage.frame(); refresh(); }
        function refresh() {
          if (!nodes.pills) return;
          Array.prototype.forEach.call(nodes.pills.children, function (b) { b.setAttribute('aria-pressed', String(b.name === open)); });
          Array.prototype.forEach.call(nodes.box.querySelectorAll('button'), function (b) { if (b.sync) b.sync(); });
          nodes.undo.disabled = !past.length; nodes.redo.disabled = !future.length;
          drawBar();
        }

        // ---- the bird inspector. Sizes: see docs/bird-house.md ----
        function report(P) {
          var out = [], C = params.cell, closed = P.regions.filter(function (r) { return !isOpen(r.kind); }), doors = S.bits.filter(function (b) { return CUTS[b.type] && CUTS[b.type].frame && b.type !== 'hole_window' && P.frames[b.id]; }), way = {}, more = true, openTop = 0, x, z;
          doors.forEach(function (b) { way[P.regionOf[b.on].id] = 1; });
          while (more && params.inside < 1) { more = false; closed.forEach(function (r) { var low = !r.level ? [] : r.blocks.map(function (b) { var u = P.at(b.x, b.z, r.level - 1); return u && !isOpen(u.kind) ? P.regionOf[u.id] : null; }); low.forEach(function (l) { if (l && !!way[l.id] !== !!way[r.id]) { way[l.id] = way[r.id] = 1; more = true; } }); r.blocks.forEach(function (b) { SIDES.forEach(function (s, k) { var m = P.linked(b, k), l = m && P.regionOf[m.id]; if (m && !way[r.id] && (isOpen(m.kind) || way[l.id])) { way[r.id] = 1; more = true; } }); }); }); }
          var shut = closed.filter(function (r) { return !way[r.id]; }).length, most = doors.reduce(function (m, b) { return Math.max(m, CUTS[b.type].make(cutWidth(params, b))[0].w); }, 0);
          for (x = 0; x < GRID.x; x++) for (z = 0; z < GRID.z; z++) if (P.count(x, z) && !P.roofs.owner[x + ',' + z]) openTop++;
          if (!S.blocks.length) return [[false, 'Drop a room on the lawn to begin']];
          if (closed.length) out.push([!shut, !shut ? 'Every room has a way in' : shut === closed.length ? 'No bird door yet' : shut + (shut > 1 ? ' rooms have' : ' room has') + ' no bird door']);
          if (doors.length) out.push([most >= 28, most < 28 ? 'Door ' + Math.round(most) + ' mm: just for show, birds need 28 mm or more' : 'Door ' + Math.round(most) + ' mm: fits ' + (most < 32 ? 'wrens and chickadees' : most < 38 ? 'wrens, chickadees and nuthatches' : most < 40 ? 'tree swallows too' : 'bluebirds too, and starlings may squeeze in')]);
          out.push([!openTop, openTop ? openTop + (openTop > 1 ? ' tops are' : ' top is') + ' open to the rain' : 'A roof over every room']);
          if (closed.length) { var big = closed.reduce(function (m, r) { var xs = r.cells.map(function (q) { return q[0]; }), zs = r.cells.map(function (q) { return q[1]; }), w = (Math.max.apply(null, xs) - Math.min.apply(null, xs) + 1) * C, d = (Math.max.apply(null, zs) - Math.min.apply(null, zs) + 1) * C, s = Math.min(w, d) - 2 * params.wall; return s > m[0] ? [s, Math.max(w, d) - 2 * params.wall] : m; }, [0, 0]); out.push([big[0] >= 98, 'Biggest floor ' + Math.round(big[0]) + ' x ' + Math.round(big[1]) + ' mm' + (big[0] >= 98 ? ', enough for a small bird family' : '. A real nest wants about 100 x 100: build 2 x 2 rooms')]); }
          out.push([params.drain >= 1, params.drain >= 1 ? 'Drain holes in the floor' : 'No drain holes']);
          if (S.bits.some(function (b) { return /^perch/.test(b.type) && P.frames[b.id]; }) && doors.length) out.push([false, 'A perch looks nice, but helps cats and jays. Leave it off a real nest box']);
          return out;
        }
        function built(P) {
          if (!ready) return;
          if (D && D.kind === 'bit' && D.ok && !P.frames[D.item.id]) D.bad = true; else if (D) D.bad = false;
          save(); clearTimeout(built.t); built.t = setTimeout(inspect, 120);
        }
        function inspect() {
          if (!nodes.report || !plan) return;
          nodes.report.innerHTML = '';
          report(plan).forEach(function (r) { nodes.report.appendChild(el('li', r[0] ? 'is-ok' : '', r[1])); });
        }

        function mount(container, a) {
          api = a; params = a.params; T3 = a.THREE;
          var top = el('div', 'mm-dress-actions mm-bld-actions');
          top.appendChild(el('button', 'mm-btn mm-btn--solid', 'Surprise me!', surprise));
          nodes.undo = el('button', 'mm-btn', 'Undo', undo); nodes.redo = el('button', 'mm-btn', 'Redo', redo);
          top.appendChild(nodes.undo); top.appendChild(nodes.redo);
          container.appendChild(top);
          nodes.slot = el('div', 'mm-bld-slot'); container.appendChild(nodes.slot);
          nodes.pills = el('div', 'mm-dress-pills');
          CATS.forEach(function (c) { var b = el('button', 'mm-dress-pill', c[1], function () { open = c[0]; if (tool) setTool(null); draw(); }); b.name = c[0]; nodes.pills.appendChild(b); });
          container.appendChild(nodes.pills);
          nodes.box = el('div', 'mm-dress-box'); container.appendChild(nodes.box);
          var ins = el('div', 'mm-bld-inspector'); ins.appendChild(el('b', '', 'Bird inspector')); nodes.report = el('ul'); ins.appendChild(nodes.report); container.appendChild(ins);
          var foot = el('div', 'mm-dress-actions');
          function toggle(label, get, set) { var b = el('button', 'mm-btn', '', function () { set(!get()); show(); }); function show() { b.textContent = label + (get() ? ': on' : ': off'); b.setAttribute('aria-pressed', String(get())); } show(); foot.appendChild(b); }
          toggle('Sounds', Sound.on, Sound.on);
          if (!EMBED) toggle('Visitors', Stage.visits, Stage.visits);
          container.appendChild(foot);
          bindPanel();
          if (EMBED) { ready = true; draw(); }
        }
        function onStage(e) { // the 3D view is ready
          env = e;
          var v = EMBED ? null : reopen();
          bar = el('div', 'mm-bld-bar'); chip = el('div', 'mm-bld-chip'); bar.hidden = chip.hidden = true;
          e.container.appendChild(chip); e.container.appendChild(bar);
          ['pointerdown', 'pointerup', 'wheel'].forEach(function (n) { bar.addEventListener(n, function (q) { q.stopPropagation(); }); });
          bind(); ready = true;
          if (v) { open = 'rooms'; api.setParams(v); }
          draw(); Stage.frame();
        }
        function setActive(on) { if (on === active) return; active = on; if (!on) { cancel(); tool = null; sel = null; } refresh(); }

        return {
          mount: mount, onStage: onStage, built: built, setActive: setActive, begin: begin,
          tab: { id: 'build', label: 'Build', hint: 'Drag parts to move them, drag the sky to look around', mount: mount,
            onPick: function (hit) { // only clicks in the Workshop arrive here; the page itself listens to the pointer
              if (!EMBED || !tool || !hit) return;
              if (tool.kind !== 'bit') { api.toast('Rooms and roofs are built on the generator page'); return; }
              var b = make(tool), s = spotAt(b, hit.point, hit.normal);
              if (!s) { api.toast(tip(tool.type)); return; }
              change(function () { Object.assign(b, s); S.bits.push(b); if (!assemble(params).frames[b.id]) S.bits.pop(); }, 'pop');
            } },
          state: { get: function () { return { S: S, loaded: loaded }; }, set: function (v) { if (!v || !v.S) return; S = v.S; loaded = v.loaded; refresh(); } },
          paint: function (part, color) { var i = plan && plan.info[part.kind], e = i && i.entry; if (!i) return false; change(function () { if (e.bit) colorize('bit', e.bit.id, part.kind, color); else if (e.roof) colorize('roof', e.roof.id, part.kind, color); else if (e.reg) colorize('block', e.reg.blocks[0].id, part.kind, color); else colorize('garden'); if (!e.bit && !e.roof && !e.reg) S.grass = color; }, 'splash'); return true; },
          // for the stage: which meshes glow, and what is in the hand
          marked: function () { var q = D && D.ok ? D : sel, id, r; if (!q) return null; id = D ? D.item.id : sel.id; if (q.kind !== 'block') return { test: new RegExp('^' + (q.kind === 'bit' ? 'part' : 'roof') + id + '(_|$)'), held: !!D, bad: !!(D && D.bad) }; r = plan && plan.regionOf[id]; return r ? { test: new RegExp('^room' + r.id + '(_|$)'), held: !!D, block: id } : null; },
          building: function () { return !!(D && D.kind === 'block') || !!(tool && tool.kind === 'block'); }, busy: function () { return !!D; }, active: function () { return active; }
        };
      })();

      // Houses nobody has thought of yet.
      function randomHouse() {
        function pick(l) { return l[Math.floor(Math.random() * l.length)]; }
        function some(q) { return Math.random() < q; }
        var looks = [['#fbf7ee', '#d9483f', '#4f86d9'], ['#f59ab8', '#a884dd', '#ffd84d'], ['#9fd6f2', '#4f86d9', '#ffd84d'], ['#f3e3c3', '#3f8a4a', '#d9483f'], ['#9fdcc0', '#f58a3c', '#fbf7ee'], ['#ffd84d', '#3f9e8f', '#f59ab8'], ['#c79a6b', '#7a5236', '#7cc05f'], ['#c9c3b8', '#a884dd', '#ffd84d']];
        var plans = ['1', '2', '12', '21', '22', '1|1', '121', '212', '131', '321', '11|22', '22|11', '313', '122', '2|1', '1221'], look = pick(looks), shape = pick(plans).split('|'), skin = pick(['siding', 'siding', 'plain', 'boards', 'logs', 'brick', 'stone', 'timber', 'scales']), roof = pick(['gable', 'gable', 'steep', 'hip', 'witch', 'hobbit', 'toadstool', 'pagoda', 'barn', 'thatch']), towers = some(0.35), P, all = [], x0, i;
        clearAll();
        S.grass = pick(['#8fd06a', '#8fd06a', '#9fdcc0', '#7cc05f']);
        shape.forEach(function (row, zi) { x0 = Math.floor((GRID.x - row.length) / 2); row.split('').forEach(function (h, xi) { var round = towers && (xi === 0 || xi === row.length - 1) && row.length > 1; for (i = 0; i < +h; i++) all.push(addBlock(round ? 'tower' : i === 0 && some(0.08) ? 'porch' : 'room', x0 + xi, 1 - zi, { skin: round ? 'plain' : skin, color: look[0], color2: { timber: '#7a5236', boards: '#fbf7ee' }[skin] || null })); }); });
        for (x0 = 0; x0 < GRID.x; x0++) for (i = 0; i < GRID.z; i++) if (heightAt(x0, i) && !roofPlan().owner[x0 + ',' + i]) addRoof(isRound(columnOf(x0, i).pop().kind) ? pick(['witch', 'dome', 'onion', 'toadstool']) : roof, x0, i, { color: look[1], one: some(0.25) ? 1 : 0 });
        P = planOf(DEFAULTS);
        var door = pick(['hole_round', 'hole_arch', 'hole_heart', 'hole_round', 'hole_diamond']), win = pick(['win_cottage', 'win_shutter', 'win_round', 'win_flower', 'win_chapel']);
        all.forEach(function (b) {
          if (isOpen(b.kind)) return;
          var lv = P.level[b.id], top = lv === P.count(b.x, b.z) - 1;
          [0, 1, 3, 2].forEach(function (side) {
            if (isRound(b.kind) && side) return;
            var t = side === 0 ? (top ? door : lv === 0 ? pick(['door_cottage', 'door_hobbit', win]) : win) : some(0.65) ? pick([win, win, 'ivy', 'roses', 'wreath', 'butterfly']) : null, tint = t === win && some(0.5) ? look[2] : null;
            if (t) addBit(t, onWall(b, side, 0, /^door/.test(t) ? 0.34 : 0.46), { size: t === door ? 92 : 100, color: tint });
          });
        });
        P = planOf(DEFAULTS);
        all.forEach(function (b) { if (some(P.level[b.id] ? 0.5 : 0.12)) { var d = { type: pick(['balcony', 'balcony', 'balcony_round', 'balcony_long']), size: 100 }, bit = addBit(d.type, onWall(b, pick([0, 0, 1, 3]), 0, 0), { tints: [null, look[2]] }); if (!deckFrame(P, bit)) S.bits.pop(); } });
        S.roofs.forEach(function (r) { var q = P.roofs[r.id]; if (!q) return; if (q.shape.gable && some(0.7)) addBit(pick(['heart', 'star', 'daisy']), onWall(r, q.shape.gable.along === 'x' ? 1 : 0, 0, 0.26)); if (some(0.6)) addBit(pick(['bluebird', 'robin', 'canary', 'owl', 'chimney', 'cat', 'nest', 'vane', 'finial_ball']), onRoof(r, (q.x0 + q.x1) / 2 - r.x + (some(0.5) ? 0.2 : 0), (q.z0 + q.z1) / 2 - r.z)); });
        var tall = [-1.25, 1.25, -1.6, 1.6], low = [-0.9, -0.45, 0, 0.45, 0.9];
        tall.slice(0, 2 + Math.floor(Math.random() * 3)).forEach(function (x) { addBit(pick(['tree', 'pine', 'sunflower', 'bush', 'birdbath', 'lamppost']), onGround(x, 0.7 + Math.random() * 0.35), { size: 90 }); });
        var small = ['tulips', 'toadstools', 'stones', 'fence', 'gnome', 'pumpkin', 'mailbox', 'bush', 'stones'];
        low.forEach(function (x) { if (some(0.75)) addBit(small.splice(Math.floor(Math.random() * small.length), 1)[0], onGround(x, 0.86), { size: 90 }); });
      }
