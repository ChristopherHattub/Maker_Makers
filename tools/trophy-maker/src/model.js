      // ======================================================================================================
      // THE MODEL. A trophy is a list of placed pieces. Shapes come from Blender (shared/models-trophy.js); this part stretches
      // them, works out what stands on what, and checks that it holds up. No page or 3D view code in here.
      // Y up, millimetres, the front faces +Z. A piece: { u, id, x, z, y, w, h, d, rot, on: [u], wall: { u, a, v }, fin: {}, text, font }.
      // ======================================================================================================
      var DATA = window.MM_TROPHY || { q: 200, parts: [], looks: {} }, PART = {}, PARTS = DATA.parts;
      var DEG = Math.PI / 180, SINK = 0.15; // pieces sink a hair into what they stand on, so the print is one body
      function clamp(x, a, b) { return Math.max(a, Math.min(b, x)); }
      var FINISH = {
        gold: { label: 'Gold', color: '#e8b13c', metal: 1, rough: 0.2 }, silver: { label: 'Silver', color: '#d3d9e2', view: '#d2dbe6', metal: 1, rough: 0.2 },
        bronze: { label: 'Bronze', color: '#b8713f', metal: 1, rough: 0.26 }, rose: { label: 'Rose gold', color: '#eaa58f', metal: 1, rough: 0.22 },
        black: { label: 'Black marble', color: '#17181d', stone: '#9b958a' }, white: { label: 'White marble', color: '#eeece8', view: '#d6d3cf', stone: '#8d8d99' },
        navy: { label: 'Navy marble', color: '#1b2d6b', stone: '#93a5e0' }, walnut: { label: 'Walnut', color: '#6b3d22', view: '#74421f', wood: '#371a0c' },
        snow: { label: 'White', color: '#f7f5f1', view: '#dad7d3' }, ink: { label: 'Black', color: '#1a1c23' }, blue: { label: 'Blue', color: '#2f6be0' }, red: { label: 'Red', color: '#d22c40' },
        green: { label: 'Green', color: '#27a862' }, teal: { label: 'Teal', color: '#1fb3ab' }, purple: { label: 'Purple', color: '#8a5be0' }, pink: { label: 'Pink', color: '#f78fb5' },
        orange: { label: 'Orange', color: '#ee7a30' }, yellow: { label: 'Yellow', color: '#ffd23f' }, brown: { label: 'Leather', color: '#7a4425' }, ice: { label: 'Crystal', color: '#bfe3ff', view: '#8fc6f2', glass: true }
      };
      // sizes a piece starts with, where that is not the modelled size: tall enough for a nameplate
      var START = { 'base-classic': { h: 38 }, 'base-round': { h: 38, w: 80 }, 'base-cut': { h: 36 }, 'base-steps': { h: 40 }, 'base-hex': { h: 36 }, 'deck-block': { h: 30 }, 'deck-drum': { h: 24 } };
      var LIMIT = { base: [44, 210, 14, 150], column: [9, 46, 26, 190], deck: [22, 200, 5, 90], cup: [26, 190, 20, 210], figure: [14, 170, 0, 0], top: [14, 170, 0, 0], plate: [14, 150, 6, 60], badge: [9, 70, 0, 0] };

      function bytes(b64) {
        var s = atob(b64), out = new Uint8Array(s.length), i;
        for (i = 0; i < s.length; i++) out[i] = s.charCodeAt(i);
        return out;
      }
      PARTS.forEach(function (p) {
        p.w0 = p.hi[0] - p.lo[0]; p.d0 = p.hi[1] - p.lo[1]; p.h0 = p.hi[2] - p.lo[2];
        if (p.id === 'base-podium') p.w0 = 96.8;
        PART[p.id] = p;
      });
      function raw(p) { // decoded on first use, turned from Blender's z-up to y-up
        if (p.raw) return p.raw;
        p.raw = p.slots.map(function (s) {
          var q = new Int16Array(bytes(s[1]).buffer), P = new Float32Array(q.length), i;
          for (i = 0; i < q.length; i += 3) { P[i] = q[i] / DATA.q; P[i + 1] = q[i + 2] / DATA.q; P[i + 2] = -q[i + 1] / DATA.q; }
          return { fin: s[0], P: P, I: new Uint16Array(bytes(s[2]).buffer) };
        });
        return p.raw;
      }

      // ---- stretching: mouldings, corners and capitals keep their size, only the plain stretch in between grows ----
      function stretch(p, w, h, d) {
        var m = p.mode, z = p.z || [0, p.h0], sw = w / p.w0;
        var up = function (y) { return y <= z[0] ? y : y >= z[1] ? y + h - p.h0 : z[0] + (y - z[0]) * (z[1] - z[0] + h - p.h0) / (z[1] - z[0]); };
        if (m === 'box') {
          var dx = (w - p.w0) / 2, dz = (d - p.d0) / 2, cx = p.core[0], cz = p.core[1];
          return function (v) { v[0] += (v[0] < 0 ? -dx : dx) * Math.min(1, Math.abs(v[0]) / cx); v[2] += (v[2] < 0 ? -dz : dz) * Math.min(1, Math.abs(v[2]) / cz); v[1] = up(v[1]); };
        }
        if (m === 'round' || m === 'poly') {
          var k = m === 'poly' ? Math.cos(Math.PI / p.n) : 1, dr = (w - p.w0) / 2 * k, c = p.core[0], nrm = [], i;
          for (i = 0; m === 'poly' && i < p.n; i++) nrm.push([Math.sin(i / p.n * 2 * Math.PI), Math.cos(i / p.n * 2 * Math.PI)]);
          return function (v) {
            var r = 0, q;
            if (nrm.length) for (q = 0; q < nrm.length; q++) r = Math.max(r, v[0] * nrm[q][0] + v[2] * nrm[q][1]); else r = Math.sqrt(v[0] * v[0] + v[2] * v[2]);
            var f = r < 1e-6 ? 1 : 1 + dr * Math.min(1, r / c) / r;
            v[0] *= f; v[2] *= f; v[1] = up(v[1]);
          };
        }
        if (m === 'plan') return function (v) { v[0] *= sw; v[2] *= sw; v[1] = up(v[1]); };
        if (m === 'column') {
          var a = z[0] * sw, b = h - (p.h0 - z[1]) * sw;
          return function (v) { var y = v[1]; v[0] *= sw; v[2] *= sw; v[1] = y <= z[0] ? y * sw : y >= z[1] ? h - (p.h0 - y) * sw : a + (y - z[0]) / (z[1] - z[0]) * (b - a); };
        }
        if (m === 'cup') return function (v) { v[0] *= sw; v[2] *= sw; v[1] *= h / p.h0; };
        if (m === 'panel') {
          var px = (w - p.w0) / 2, py = (h - p.h0) / 2, qx = p.core[0], qy = p.core[1];
          return function (v) {
            v[0] += (v[0] < 0 ? -px : px) * Math.min(1, Math.abs(v[0]) / qx);
            if (qy) v[1] += (v[1] < 0 ? -py : py) * Math.min(1, Math.abs(v[1]) / qy); else v[1] *= h / p.h0;
          };
        }
        return function (v) { v[0] *= sw; v[1] *= sw; v[2] *= sw; };
      }

      // ---- lettering ----
      var FONT_IDS = Object.keys(FONTDATA);
      function fitText(text, font, W, H, upper) { // lines set as large as the space allows
        var t = String(text || '').split('\n').slice(0, 4).join('\n');
        if (!t.trim()) return null;
        var L = layoutText(t, FONT_IDS[font || 0], { height: 10, spacing: 0.15, sub: 0.72, caps: upper ? 1 : 0, fallback: ' ' });
        if (!(L.W > 0) || !L.inst.length) return null;
        var k = Math.min(W / L.W, H / L.H, 1.6);
        return layoutText(t, FONT_IDS[font || 0], { height: 10 * k, spacing: 0.15 * k, sub: 0.72, caps: upper ? 1 : 0, fallback: ' ' });
      }
      function standText(L, z0, z1, fn) { // lettering upright in the x-y plane, reaching from z0 to z1
        var s = textSolid(L.inst, z0, z1), out = new Float32Array(s.length), i;
        for (i = 0; i < s.length; i += 3) { out[i] = s[i]; out[i + 1] = -s[i + 2]; out[i + 2] = s[i + 1]; }
        if (fn) for (i = 0; i < out.length; i += 3) fn(out, i);
        return out;
      }
      function lettersOf(it) { return (String(it.text || '').toUpperCase().replace(/[^A-Z0-9&#]/g, '') || '1').slice(0, 6); }

      // ---- wrapping a plate round a drum: cut long triangles, then bend ----
      function cutLong(S, max) {
        var again = true, n = 0;
        while (again && n++ < 7) {
          again = false;
          var out = [], i, k;
          for (i = 0; i < S.length; i += 9) {
            var a = [S[i], S[i + 1], S[i + 2]], b = [S[i + 3], S[i + 4], S[i + 5]], c = [S[i + 6], S[i + 7], S[i + 8]], v = [a, b, c], m = [], cnt = 0;
            for (k = 0; k < 3; k++) {
              var p = v[k], q = v[(k + 1) % 3];
              m.push(Math.abs(p[0] - q[0]) > max ? [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2, (p[2] + q[2]) / 2] : null);
              if (m[k]) cnt++;
            }
            var put = function (x, y, z) { out.push(x[0], x[1], x[2], y[0], y[1], y[2], z[0], z[1], z[2]); };
            if (!cnt) { put(a, b, c); continue; }
            again = true;
            if (cnt === 3) { put(a, m[0], m[2]); put(m[0], b, m[1]); put(m[2], m[1], c); put(m[0], m[1], m[2]); continue; }
            for (k = 0; k < 3; k++) {
              var A = v[k], B = v[(k + 1) % 3], C = v[(k + 2) % 3], ab = m[k], bc = m[(k + 1) % 3], ca = m[(k + 2) % 3];
              if (cnt === 1 && ab) { put(A, ab, C); put(ab, B, C); }
              if (cnt === 2 && ab && bc) { put(ab, B, bc); put(A, ab, bc); put(A, bc, C); }
              if (cnt === 2 && ab && bc && ca) break;
            }
          }
          S = out;
        }
        return S;
      }
      function soup(P, I) { var o = new Float32Array(I.length * 3), i; for (i = 0; i < I.length; i++) { o[i * 3] = P[I[i] * 3]; o[i * 3 + 1] = P[I[i] * 3 + 1]; o[i * 3 + 2] = P[I[i] * 3 + 2]; } return o; }
      function weld(S) {
        var map = new Map(), P = [], I = new Uint32Array(S.length / 3), i, k, n;
        for (i = 0; i < S.length; i += 3) {
          k = Math.round(S[i] * 2000) + ',' + Math.round(S[i + 1] * 2000) + ',' + Math.round(S[i + 2] * 2000);
          n = map.get(k);
          if (n === undefined) { n = P.length / 3; map.set(k, n); P.push(S[i], S[i + 1], S[i + 2]); }
          I[i / 3] = n;
        }
        return { P: new Float32Array(P), I: I };
      }
      function bend(S, R) { // x runs round a drum of radius R whose axis is R behind the wall
        for (var i = 0; i < S.length; i += 3) { var a = S[i] / R, r = R + S[i + 2]; S[i] = Math.sin(a) * r; S[i + 2] = Math.cos(a) * r - R; }
        return S;
      }

      // ---- the shape of a placed piece, in its own coordinates: [{ slot, fin, P, I }] ----
      var shapeCache2 = new Map();
      function shapeKey(it) { return [it.id, it.w.toFixed(2), it.h.toFixed(2), it.d.toFixed(2), PART[it.id].text ? it.text + '/' + (it.font || 0) : '', it.bendR ? it.bendR.toFixed(2) : ''].join('|'); }
      function shapeOf(it) {
        var key = shapeKey(it), p = PART[it.id], hit = shapeCache2.get(key), i;
        if (hit) return hit;
        var w = it.w, h = it.h, L = null, s = it.w / p.w0, add = null;
        if (p.text === 'letters') {
          L = fitText(lettersOf(it), it.font, 400, 24, true);
          w = p.w0 + Math.max(0, L.W + 5 - p.w0);
        }
        var fn = p.text === 'letters' ? function (v) { v[0] = (v[0] + (v[0] < 0 ? -1 : 1) * (w - p.w0) / 2 * Math.min(1, Math.abs(v[0]) / 9)) * s; v[1] *= s; v[2] *= s; } : stretch(p, w, h, it.d);
        var res = raw(p).map(function (r, n) {
          var P = new Float32Array(r.P.length), v = [0, 0, 0];
          for (i = 0; i < P.length; i += 3) { v[0] = r.P[i]; v[1] = r.P[i + 1]; v[2] = r.P[i + 2]; fn(v); P[i] = v[0]; P[i + 1] = v[1]; P[i + 2] = v[2]; }
          return { slot: n, fin: r.fin, P: P, I: r.I, src: r };
        });
        if (p.text === 'letters') {
          var g = weld(standText(L, -3.5 * s, 3.5 * s, function (o, j) { o[j] *= s; o[j + 1] = (o[j + 1] + L.H / 2 + 5.7) * s; }));
          add = { slot: 't', fin: 'gold', P: g.P, I: g.I };
        } else if (p.text) {
          var bw = p.text === 'panel' ? p.panel[0] * s : w - 2 * p.pad[0], bh = p.text === 'panel' ? p.panel[1] * s : h * (p.core[1] ? 1 : 0.6) - 2 * p.pad[1] * (p.core[1] ? 1 : 0.4);
          L = fitText(it.text, it.font, Math.max(4, bw), Math.max(2.4, bh));
          if (L) {
            var yc = p.text === 'panel' ? p.panel[2] * s : 0, zf = p.text === 'panel' ? -p.panel[3] * s : (p.t || 1.5), up = p.text === 'panel' ? 1.1 : 0.9;
            var S = standText(L, zf - 0.5, zf + up, function (o, j) { o[j + 1] += yc + (p.bow ? (p.bow * Math.cos(clamp(o[j] / (w * 0.34), -1, 1) * Math.PI / 2)) * h / p.h0 : 0); });
            add = { slot: 't', fin: p.bow || p.id === 'top-shield' ? 'gold' : 'ink', S: S };
          }
        }
        if (add) res.push(add);
        res.forEach(function (r) {
          if (it.bendR) { var g2 = weld(bend(cutLong(r.S || soup(r.P, r.I), 3), it.bendR)); r.P = g2.P; r.I = g2.I; r.S = r.src = null; } else if (r.S) { var g3 = weld(r.S); r.P = g3.P; r.I = g3.I; r.S = null; }
        });
        res.w = w * (p.text === 'letters' ? s : 1);
        if (shapeCache2.size > 90) shapeCache2.delete(shapeCache2.keys().next().value);
        shapeCache2.set(key, res);
        return res;
      }

      // ---- the build ----
      var items = [], uid = 0;
      function get(u) { for (var i = 0; i < items.length; i++) if (items[i].u === u) return items[i]; return null; }
      function base() { for (var i = 0; i < items.length; i++) if (PART[items[i].id].cat === 'base') return items[i]; return null; }
      function cat(it) { return PART[it.id].cat; }
      function make(id, o) {
        var p = PART[id], s = START[id] || {}, it = { u: ++uid, id: id, x: 0, z: 0, y: 0, rot: 0, on: [], fin: {}, w: s.w || p.w0, h: s.h || p.h0, d: p.d0 };
        if (s.w) it.d = p.d0 * s.w / p.w0;
        if (p.text === 'plate') it.text = 'CHAMPION';
        if (p.text === 'panel') it.text = 'AWARD OF\nEXCELLENCE';
        if (p.text === 'letters') it.text = '1';
        if (p.text) it.font = p.text === 'letters' ? FONT_IDS.indexOf('slab') < 0 ? 0 : FONT_IDS.indexOf('slab') : 0;
        return size(it, o || {});
      }
      // Set a size (any of w, h, d); the others follow by how the piece may stretch.
      function size(it, o) {
        var p = PART[it.id], L = LIMIT[p.cat], z = p.z || [0, p.h0], free = p.mode === 'box';
        Object.keys(o).forEach(function (k) { if (k !== 'w' && k !== 'h' && k !== 'd') it[k] = o[k]; });
        var w = o.w === undefined ? it.w : o.w, h = o.h === undefined ? it.h : o.h, d = o.d === undefined ? it.d : o.d;
        if (p.mode === 'uni' || p.mode === 'panel1') {
          var s = o.h !== undefined && o.w === undefined ? h / p.h0 : w / p.w0;
          s = clamp(s, Math.max(0.45, L[0] / Math.max(p.w0, p.h0)), Math.min(3.2, L[1] / Math.max(p.w0, p.h0)));
          it.w = p.w0 * s; it.h = p.h0 * s; it.d = p.d0 * s;
          return it;
        }
        w = clamp(w, L[0], L[1]);
        if (free) {
          w = Math.max(w, p.w0 - 2 * p.core[0] + 8); d = clamp(d, Math.max(L[0] * 0.7, p.d0 - 2 * p.core[1] + 8), L[1]);
        } else if (p.cat !== 'plate') {
          if (o.d !== undefined && o.w === undefined) w = clamp(d / p.d0 * p.w0, L[0], L[1]);
          if (p.mode === 'round' || p.mode === 'poly') w = Math.max(w, p.w0 - 2 * p.core[0] + 6);
          d = p.d0 * w / p.w0;
          if (p.mode === 'round') d = w;
        } else d = p.d0;
        var ends = p.mode === 'column' ? (z[0] + p.h0 - z[1]) * w / p.w0 + 4 : p.mode === 'cup' ? 0.45 * p.h0 * w / p.w0 : p.mode === 'panel' ? (p.core[1] ? p.h0 - 2 * p.core[1] + 1 : 8) : z[0] + p.h0 - z[1] + (z[1] - z[0]) * 0.25;
        it.w = w; it.d = d; it.h = clamp(h, Math.max(L[2], ends), p.mode === 'cup' ? Math.min(L[3], 2.4 * p.h0 * w / p.w0) : L[3]);
        return it;
      }

      // ---- what can stand on a piece: flat areas { x, z, y, hx, hz } or { x, z, y, r }, in world coordinates ----
      function spin(x, z, rot) { var c = Math.cos(rot * DEG), s = Math.sin(rot * DEG); return [x * c + z * s, z * c - x * s]; }
      function surfaces(it) {
        var p = PART[it.id], s = it.w / p.w0, y = it.y + it.h, out = [];
        var put = function (x, z, yy, o) { var q = spin(x, z, it.rot); o.x = it.x + q[0]; o.z = it.z + q[1]; o.y = yy; o.it = it; o.rot = it.rot; out.push(o); };
        if (p.cat === 'column') put(0, 0, y, { r: p.tr * s });
        else if (p.top) {
          put(0, 0, y, { hx: p.top[0] * s - 1, hz: p.top[1] * s });
          (p.side || []).forEach(function (q) { put(q[0] * s, 0, it.y + q[1] + it.h - p.h0, { hx: q[2] * s, hz: q[3] * s }); });
        } else if (p.cat === 'base' || p.cat === 'deck') {
          if (p.mode === 'box') put(0, 0, y, { hx: it.w / 2 - p.tin, hz: it.d / 2 - p.tin });
          else put(0, 0, y, { r: p.mode === 'plan' ? (p.w0 / 2 - p.tin) * s : it.w / 2 * (p.mode === 'poly' ? Math.cos(Math.PI / p.n) : 1) - p.tin });
        }
        return out;
      }
      function footOf(it) { // half sizes of what touches down
        var p = PART[it.id], s = it.w / p.w0, r;
        if (p.cat === 'deck' && p.mode === 'box') return { hx: it.w / 2 - p.foot_in, hz: it.d / 2 - p.foot_in };
        if (p.cat === 'deck') { r = p.mode === 'plan' ? (p.w0 / 2 - p.tin) * s : it.w / 2 * (p.mode === 'poly' ? 0.87 : 1) - p.foot_in; return { hx: r, hz: r, r: r }; }
        if (p.foot2) return { hx: Math.max(p.foot2[0] * s, p.text === 'letters' ? shapeOf(it).w / 2 : 0), hz: p.foot2[1] * s };
        return { hx: p.foot * s, hz: p.foot * s, r: p.foot * s };
      }
      function room(S, it) { // how far the middle of the piece may move from the middle of the area (negative: too big)
        var f = footOf(it), t = ((it.rot - S.rot) % 180 + 180) % 180, swap = t > 45 && t < 135, fx = swap ? f.hz : f.hx, fz = swap ? f.hx : f.hz;
        if (S.r !== undefined) { var c = f.r !== undefined ? f.r : Math.sqrt(fx * fx + fz * fz); return { r: S.r - c, x: S.r - c, z: S.r - c }; }
        return { x: S.hx - fx, z: S.hz - fz };
      }
      function hold(S, it, x, z) { // nearest spot where the whole foot stands on the area
        var m = room(S, it), q = spin(x - S.x, z - S.z, -S.rot), l;
        if (m.r !== undefined) { l = Math.sqrt(q[0] * q[0] + q[1] * q[1]); if (l > Math.max(0, m.r)) { q[0] *= Math.max(0, m.r) / l; q[1] *= Math.max(0, m.r) / l; } } else { q[0] = clamp(q[0], -Math.max(0, m.x), Math.max(0, m.x)); q[1] = clamp(q[1], -Math.max(0, m.z), Math.max(0, m.z)); }
        q = spin(q[0], q[1], S.rot);
        return [S.x + q[0], S.z + q[1]];
      }
      function shrinkToFit(it, S) {
        var n = 0, m = room(S, it);
        while (n++ < 24 && (m.x < 0 || m.z < 0)) {
          var w = it.w, d = it.d;
          if (PART[it.id].mode === 'box') size(it, { w: m.x < 0 ? it.w * 0.93 : it.w, d: m.z < 0 ? it.d * 0.93 : it.d });
          else if (cat(it) === 'cup') size(it, { w: it.w * 0.93, h: it.h * 0.93 });
          else size(it, { w: it.w * 0.93 });
          if (it.w === w && it.d === d) break;
          m = room(S, it);
        }
        return m.x >= -0.6 && m.z >= -0.6;
      }
      function inside(S, x, z, pad) {
        var q = spin(x - S.x, z - S.z, -S.rot);
        return S.r !== undefined ? Math.sqrt(q[0] * q[0] + q[1] * q[1]) <= S.r + (pad || 0) : Math.abs(q[0]) <= S.hx + (pad || 0) && Math.abs(q[1]) <= S.hz + (pad || 0);
      }
      function areaAt(it, x, z) { // the area of a piece nearest to a point
        var best = null, bd = Infinity;
        surfaces(it).forEach(function (S) { var d = inside(S, x, z) ? -S.y : Math.hypot(S.x - x, S.z - z); if (d < bd) { bd = d; best = S; } });
        return best;
      }
      // Flat walls that take a nameplate: list of { a: angle, dist, half, y0, y1 } or one round wall { R, y0, y1 }.
      function walls(it) {
        var p = PART[it.id], i, k, t;
        if (!p.dado) return [];
        var y0 = it.y + p.dado[1], y1 = it.y + p.dado[2] + it.h - p.h0, ins = p.dado[0];
        if (p.mode === 'round') return [{ R: it.w / 2 - ins, y0: y0, y1: y1 }];
        if (p.mode === 'poly') {
          t = it.w / 2 * Math.cos(Math.PI / p.n) - ins; k = [];
          for (i = 0; i < p.n; i++) k.push({ a: i * 360 / p.n, dist: t, half: t * Math.tan(Math.PI / p.n) - 1, y0: y0, y1: y1 });
          return k;
        }
        t = p.id === 'base-cut' ? 12 : 2;
        return [0, 90, 180, 270].map(function (a) { var s = a % 180 === 0; return { a: a, dist: (s ? it.d : it.w) / 2 - ins, half: (s ? it.w : it.d) / 2 - ins - t, y0: y0, y1: y1 }; });
      }
      function hang(it) { // put a plate or badge on its wall: sets x, y, z, rot and bendR
        var host = get(it.wall.u), W = host && walls(host), w = W && (W[0] && W[0].R ? W[0] : W.filter(function (q) { return Math.abs(((it.wall.a - q.a) % 360 + 540) % 360 - 180) < 1; })[0] || W[0]);
        if (!w) return false;
        var p = PART[it.id], hh = w.y1 - w.y0, lowest = p.cat === 'plate' ? 6 : 7;
        if (p.mode === 'panel1') { if (it.h > hh + 5) size(it, { h: Math.max(lowest, hh + 5) }); } else if (it.h > hh - 0.6) size(it, { h: Math.max(lowest, hh - 0.6) });
        if (w.R) {
          if (it.w > w.R * 2.6) size(it, { w: w.R * 2.6 });
          it.bendR = w.R; it.rot = it.wall.a + host.rot;
          it.x = host.x + Math.sin(it.rot * DEG) * w.R; it.z = host.z + Math.cos(it.rot * DEG) * w.R;
        } else {
          if (it.w > 2 * w.half) size(it, { w: 2 * w.half });
          it.bendR = 0; it.wall.a = w.a;
          it.wall.s = clamp(it.wall.s || 0, -(w.half - it.w / 2), w.half - it.w / 2);
          it.rot = w.a + host.rot;
          var q = spin(it.wall.s, w.dist, it.rot);
          it.x = host.x + q[0]; it.z = host.z + q[1];
        }
        var room2 = Math.max(0, (hh - it.h) / 2), lo = -p.lo[2] * it.h / p.h0;
        it.wall.v = clamp(it.wall.v || 0, -room2, room2);
        it.y = (w.y0 + w.y1) / 2 + it.wall.v + lo - it.h / 2;
        return true;
      }

      function ridersOf(u) { // everything that would move along with a piece
        var D = {}, more = true;
        D[u] = 1;
        while (more) {
          more = false;
          items.forEach(function (q) {
            if (D[q.u]) return;
            if (q.wall ? D[q.wall.u] : q.on.length && q.on.every(function (o) { return D[o]; })) { D[q.u] = 1; more = true; }
          });
        }
        return D;
      }
      function upstairs(u) { // everything that rests on a piece, even partly
        var D = {}, more = true;
        D[u] = 1;
        while (more) { more = false; items.forEach(function (q) { if (!D[q.u] && (q.wall ? D[q.wall.u] : q.on.some(function (o) { return D[o]; }))) { D[q.u] = 1; more = true; } }); }
        return D;
      }
      function isLeg(it) { return cat(it) === 'column' || it.id === 'deck-drum' || it.id === 'deck-spool' || it.id === 'deck-block'; }
      function underDeck(deck, L) { // does a leg stand under this platform?
        var f = footOf(deck), S = { x: deck.x, z: deck.z, rot: deck.rot, hx: f.hx, hz: f.hz, r: f.r };
        return inside(S, L.x, L.z, 1.5);
      }

      // Work out heights from the ground up. Anything that lost its support drops to what is below it. lead: the leg being resized.
      function settle(lead) {
        var B = base(), done = {}, left, moved = true, n = 0;
        if (!B) { items = items.filter(function (q) { return false; }); return; }
        B.y = 0; B.x = B.z = 0; B.on = []; done[B.u] = 1;
        left = items.filter(function (q) { return q !== B; });
        left.forEach(function (q) { if (!q.wall) q.on = q.on.filter(function (o) { return get(o); }); });
        while (left.length && n++ < 200) {
          moved = false;
          left = left.filter(function (q) {
            if (q.wall) { if (!get(q.wall.u)) { q.gone = true; return false; } if (!done[q.wall.u]) return true; if (!hang(q)) q.gone = true; done[q.u] = 1; moved = true; return false; }
            if (!q.on.length || !q.on.every(function (o) { return done[o]; })) return true;
            stand(q, lead); done[q.u] = 1; moved = true;
            return false;
          });
          if (!moved && left.length) { // nothing to stand on: fall to the highest area below
            var q2 = left.filter(function (q) { return !q.on.length; })[0] || left[0], best = null, D = upstairs(q2.u);
            items.forEach(function (o) { if (done[o.u] && !D[o.u]) surfaces(o).forEach(function (S) { if (inside(S, q2.x, q2.z, 1) && S.y <= q2.y + 1 && (!best || S.y > best.y)) best = S; }); });
            best = best || surfaces(B)[0];
            q2.on = [best.it.u];
          }
        }
        items = items.filter(function (q) { return !q.gone; });
      }
      function stand(q, lead) {
        var legs = q.on.map(get);
        if (cat(q) === 'deck' && legs.length > 1) { // level the legs
          var L = lead && legs.filter(function (l) { return l.u === lead; })[0], tops = legs.map(function (l) { return l.y + l.h; }), top = L ? L.y + L.h : Math.max.apply(null, tops);
          legs.forEach(function (l) { if (Math.abs(l.y + l.h - top) > 0.01) size(l, { h: top - l.y }); });
          top = Math.max.apply(null, legs.map(function (l) { return l.y + l.h; }));
          q.on = legs.filter(function (l) { return top - l.y - l.h < 0.05 && underDeck(q, l); }).map(function (l) { return l.u; });
          if (!q.on.length) q.on = [legs[0].u];
          q.y = top - SINK;
          return;
        }
        var S = areaAt(legs[0], q.x, q.z);
        if (!S) { q.on = []; q.on = [base().u]; S = surfaces(base())[0]; }
        if (cat(q) !== 'deck' || legs[0].id.indexOf('col-') !== 0) { shrinkToFit(q, S); var h = hold(S, q, q.x, q.z); q.x = h[0]; q.z = h[1]; } else if (Math.hypot(q.x - S.x, q.z - S.z) > footOf(q).hx - 2) { q.x = S.x; q.z = S.z; }
        q.y = S.y - SINK;
      }

      // ---- finding a place ----
      function neighbours(S, skip) { return items.filter(function (q) { return !q.wall && !skip[q.u] && q.on.indexOf(S.it.u) >= 0 && Math.abs(q.y + SINK - S.y) < 0.5; }); }
      function clearance(it, x, z, others) {
        var f = footOf(it), a = Math.max(f.hx, reach(it) * 0.8), c = Infinity;
        others.forEach(function (o) { var g = Math.max(footOf(o).hx, cat(o) === 'column' ? 0 : reach(o) * 0.8); c = Math.min(c, Math.hypot(o.x - x, (o.z - z) * 1.15) - (isLeg(o) ? footOf(o).hx : g) - (isLeg(it) ? f.hx : a)); });
        return c;
      }
      function reach(it) { return Math.max(it.w, it.d) / 2; }
      function freeSpot(S, it, skip) { // the spot nearest the middle that is free, or the roomiest one
        var m = room(S, it), others = neighbours(S, skip || {}), best = null, score = -Infinity, i, j;
        if (!others.length) return [S.x, S.z, Infinity];
        for (i = -6; i <= 6; i++) for (j = -4; j <= 4; j++) {
          var q = spin(i / 6 * Math.max(0, m.x), j / 4 * Math.max(0, m.z), S.rot), x = S.x + q[0], z = S.z + q[1], h = hold(S, it, x, z), c = clearance(it, h[0], h[1], others);
          var s = Math.min(c, 1.5) * 10 - Math.hypot(h[0] - S.x, h[1] - S.z) * 0.12 + (h[1] > S.z ? 0.4 : 0);
          if (s > score) { score = s; best = [h[0], h[1], c]; }
        }
        return best;
      }
      function arrange(S, list) { // tidy layouts for columns nobody has moved by hand
        var n = list.length, f = footOf(list[0]), m = room(S, list[0]), i;
        var U = n === 1 ? [[0, 0]] : n === 2 ? [[-1, 0], [1, 0]] : n === 3 ? [[-1, 0.8], [1, 0.8], [0, -0.8]] : n === 4 ? [[-1, 1], [1, 1], [-1, -1], [1, -1]] : n === 5 ? [[-1, 1], [1, 1], [-1, -1], [1, -1], [0, 0]] : null;
        if (!U) { U = []; for (i = 0; i < n; i++) U.push([Math.sin(i / n * 2 * Math.PI), Math.cos(i / n * 2 * Math.PI)]); }
        var kx = S.r !== undefined ? Math.max(0, m.r) * (n === 2 ? 0.92 : 0.76) : Math.max(0, m.x) * 0.92, kz = S.r !== undefined ? kx : Math.max(0, m.z) * 0.86;
        if (kx > 34) kx = 34 + (kx - 34) * 0.4;
        if (kz > 26) kz = 26 + (kz - 26) * 0.4;
        kz = Math.min(kz, kx * 0.95);
        list.forEach(function (q, k) { var r = spin(U[k][0] * kx, U[k][1] * kz, S.rot), h = hold(S, q, S.x + r[0], S.z + r[1]); q.x = h[0]; q.z = h[1]; });
        return f;
      }
      function coverLegs(it, legs) { // size a new platform to its legs
        var x0 = Infinity, x1 = -Infinity, z0 = Infinity, z1 = -Infinity, p = PART[it.id];
        legs.forEach(function (l) { var f = footOf(l); x0 = Math.min(x0, l.x - f.hx); x1 = Math.max(x1, l.x + f.hx); z0 = Math.min(z0, l.z - f.hz); z1 = Math.max(z1, l.z + f.hz); });
        it.x = (x0 + x1) / 2; it.z = (z0 + z1) / 2;
        if (p.mode === 'box') size(it, { w: Math.max(x1 - x0 + 12, 34), d: Math.max(z1 - z0 + 12, 30) });
        else {
          var R = 0, n = 0;
          legs.forEach(function (l) { R = Math.max(R, Math.hypot(l.x - it.x, l.z - it.z) + footOf(l).hx); });
          size(it, { w: 34 });
          while (n++ < 60 && footOf(it).hx < R) size(it, { w: it.w * 1.05 });
        }
      }
      // Tap a picture: put the piece where it makes most sense. Returns the piece, or a sentence that says why not.
      function autoPlace(id) {
        var p = PART[id], it = make(id), B = base(), S, sp, i, best;
        if (p.cat === 'base') {
          if (!B) { items.unshift(it); settle(); return it; }
          var ratio = B.w; // swap the base, keep everything on it
          size(it, { w: Math.max(ratio, it.w * 0.8), d: Math.max(B.d, it.d * 0.8), h: B.h });
          it.u = B.u;
          items[items.indexOf(B)] = it;
          items.forEach(function (q) { if (q.wall && q.wall.u === it.u && !walls(it).length) q.gone = true; if (q.wall && q.wall.u === it.u) q.wall.a = 0; });
          items = items.filter(function (q) { return !q.gone; });
          settle();
          return it;
        }
        if (!B) return 'Pick a base first';
        if (p.cat === 'plate' || p.cat === 'badge') {
          var hosts = items.filter(function (q) { return walls(q).length; }), free = null;
          if (!hosts.length) return 'This base has no flat side for a plate. Add a block riser';
          hosts.forEach(function (q) { if (!free && !items.some(function (o) { return o.wall && o.wall.u === q.u && Math.abs(o.wall.a) < 1; })) free = q; });
          var host = free || hosts[0], n = items.filter(function (o) { return o.wall && o.wall.u === host.u; }).length;
          it.wall = { u: host.u, a: 0, s: 0, v: 0 };
          var W = walls(host)[0], hh = W.y1 - W.y0;
          if (p.cat === 'plate') size(it, { h: Math.min(it.h * 1.15, hh * 0.86), w: Math.min(it.w * 1.1, W.R ? W.R * 1.5 : W.half * 1.5) });
          else if (!free) { it.wall.s = (n % 2 ? 1 : -1) * W.half * 0.78 || 0; if (W.R) it.wall.a = (n % 2 ? 1 : -1) * 48; }
          if (p.cat === 'plate' && !free) { // stack more plates down a tall wall, else use the next side
            var mine = items.filter(function (o) { return o.wall && o.wall.u === host.u && cat(o) === 'plate' && Math.abs(o.wall.a) < 1; });
            var low = Math.min.apply(null, mine.map(function (o) { return o.wall.v - o.h / 2; })), like = mine[mine.length - 1];
            if (like && low - 1.5 + hh / 2 > Math.min(like.h, 9)) { size(it, { h: Math.min(like.h, low - 1.5 + hh / 2), w: like.w }); it.wall.v = low - 1.5 - it.h / 2; it.font = like.font; } else if (like && hh > 24) {
              var all = mine.length + 1, each = Math.min((hh - 2) / all - 1.4, 13);
              if (each >= 6) { mine.concat([it]).forEach(function (o, k) { size(o, { h: each, w: like.w }); o.wall.v = hh / 2 - 1 - (each + 1.4) * (k + 0.5); }); } else it.wall.a = W.R ? 180 : 90;
            } else it.wall.a = W.R ? 100 : 90 * (n % 4);
          }
          items.push(it); settle();
          return it;
        }
        // platforms go over free columns first
        if (p.cat === 'deck' && !isLeg(it)) {
          var groups = {};
          items.forEach(function (q) { if (cat(q) === 'column' && !items.some(function (o) { return o.on.indexOf(q.u) >= 0; })) (groups[q.on[0]] = groups[q.on[0]] || []).push(q); });
          best = null;
          Object.keys(groups).forEach(function (k) { if (!best || get(+k).y > get(+best).y) best = k; });
          if (best) { coverLegs(it, groups[best]); it.on = groups[best].map(function (q) { return q.u; }); items.push(it); settle(); return it; }
        }
        var L = [];
        items.forEach(function (q) { if (!(p.cat === 'column' && cat(q) === 'column') && !(isLeg(it) && cat(q) === 'column' && p.cat === 'column')) surfaces(q).forEach(function (s) { L.push(s); }); });
        L.sort(function (a, b) { return b.y - a.y; });
        for (i = 0; i < L.length; i++) {
          S = L[i];
          var t = make(id);
          if (!shrinkToFit(t, S) || t.w < it.w * 0.5) continue;
          if (S.it.id.indexOf('col-') === 0 && neighbours(S, {}).length) continue;
          if (items.some(function (q) { return cat(q) === 'deck' && !isLeg(q) && q.on.some(function (o) { return get(o) && get(o).on.indexOf(S.it.u) >= 0; }) && Math.abs(q.y - S.y) < 1e6; }) && p.cat !== 'column' && i < L.length - 1) continue;
          if (p.cat === 'column') {
            var sib = neighbours(S, {}).filter(function (q) { return cat(q) === 'column' && q.auto; }), oth = neighbours(S, {}).filter(function (q) { return !q.auto; });
            var above = items.filter(function (q) { return cat(q) === 'deck' && q.on.some(function (o) { return get(o) && get(o).on.indexOf(S.it.u) >= 0; }); })[0];
            if (sib.length) { t.w = sib[0].w; t.d = sib[0].d; t.h = sib[0].h; }
            t.on = [S.it.u];
            if (!oth.length) { t.auto = true; items.push(t); arrange(S, sib.concat([t])); } else { sp = freeSpot(S, t); t.x = sp[0]; t.z = sp[1]; items.push(t); }
            if (above && underDeck(above, t)) above.on.push(t.u);
            settle(sib.length ? sib[0].u : 0);
            return t;
          }
          sp = freeSpot(S, t);
          if (sp[2] < -2 && i < L.length - 1) continue;
          t.x = sp[0]; t.z = sp[1]; t.on = [S.it.u];
          items.push(t); settle();
          return t;
        }
        return 'No free spot. Add a platform or make the base bigger';
      }
      function remove(u) {
        items = items.filter(function (q) { return q.u !== u && !(q.wall && q.wall.u === u); });
        settle();
      }

      // ---- does it hold up? Each finding: { s: 'err' | 'warn', t, u } ----
      function hull(pts) {
        var P = pts.slice().sort(function (a, b) { return a[0] - b[0] || a[1] - b[1]; }), lo = [], up = [], i;
        var cr = function (o, a, b) { return (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]); };
        for (i = 0; i < P.length; i++) { while (lo.length >= 2 && cr(lo[lo.length - 2], lo[lo.length - 1], P[i]) <= 1e-9) lo.pop(); lo.push(P[i]); }
        for (i = P.length - 1; i >= 0; i--) { while (up.length >= 2 && cr(up[up.length - 2], up[up.length - 1], P[i]) <= 1e-9) up.pop(); up.push(P[i]); }
        lo.pop(); up.pop();
        return lo.concat(up);
      }
      function margin(pt, H) { // distance inside a convex outline (negative: outside)
        var m = Infinity, i, a, b, l;
        for (i = 0; i < H.length; i++) { a = H[i]; b = H[(i + 1) % H.length]; l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; m = Math.min(m, ((b[0] - a[0]) * (pt[1] - a[1]) - (b[1] - a[1]) * (pt[0] - a[0])) / l); }
        return m;
      }
      function pad(it) { var f = footOf(it), o = [], i; if (f.r !== undefined) for (i = 0; i < 16; i++) o.push([it.x + f.r * Math.cos(i * Math.PI / 8), it.z + f.r * Math.sin(i * Math.PI / 8)]); else [[1, 1], [-1, 1], [-1, -1], [1, -1]].forEach(function (k) { var q = spin(k[0] * f.hx, k[1] * f.hz, it.rot); o.push([it.x + q[0], it.z + q[1]]); }); return o; }
      function volumeOf(it) { var p = PART[it.id]; return p.vol * it.w / p.w0 * it.h / p.h0 * it.d / p.d0; }
      function check() {
        var out = [], B = base(), tot = 0, cx = 0, cz = 0, top = 0;
        if (!B) return out;
        items.forEach(function (q) { var v = volumeOf(q); tot += v; cx += v * q.x; cz += v * q.z; top = Math.max(top, q.y + q.h); });
        items.forEach(function (q) {
          if (q.wall) return;
          var p = PART[q.id], D = ridersOf(q.u), v = 0, x = 0, z = 0;
          items.forEach(function (o) { if (D[o.u]) { var w = volumeOf(o); v += w; x += w * o.x; z += w * o.z; } });
          if (q !== B && v) {
            var legs = q.on.map(get), H = hull([].concat.apply([], legs.length > 1 ? legs.map(pad) : [pad(q)])), m = margin([x / v, z / v], H);
            if (legs.length === 1 && cat(legs[0]) === 'column' && cat(q) === 'deck') { H = pad(legs[0]); m = margin([x / v, z / v], hull(H)); }
            if (m < -0.5) out.push({ s: 'err', u: q.u, t: p.name + ' is tipping over: its load hangs past what holds it up. Move it back or add a column' }); else if (m < 1.5) out.push({ s: 'warn', u: q.u, t: p.name + ' is close to tipping. Center the load a little' });
          }
          if (p.cat === 'column') {
            var sl = q.h / (q.w * 0.68), area = Math.PI * Math.pow(q.w * 0.3, 2), n = 1, share = 0;
            items.forEach(function (o) { if (o.on.indexOf(q.u) >= 0) { var E = upstairs(o.u), k = 0; items.forEach(function (r) { if (E[r.u]) k += volumeOf(r); }); share += k / Math.max(1, o.on.length); } });
            if (sl > 15) out.push({ s: 'err', u: q.u, t: p.name + ' column is too skinny and would snap. Drag it wider or shorter' }); else if (sl > 9.5) out.push({ s: 'warn', u: q.u, t: p.name + ' column is slender. A bit wider would be stronger' });
            if (share / area / n > 1100) out.push({ s: 'err', u: q.u, t: p.name + ' column carries too much. Make it wider or add another' }); else if (share / area > 520) out.push({ s: 'warn', u: q.u, t: p.name + ' column carries a lot. Another one would help' });
          }
          if (p.cat === 'deck' && q.on.length && cat(get(q.on[0])) === 'column') { // free span under a platform
            var f = footOf(q), gap = 0, gx, gz, L = q.on.map(get), S = { x: q.x, z: q.z, rot: q.rot, hx: f.hx, hz: f.hz, r: f.r };
            for (gx = -1; gx <= 1.001; gx += 0.2) for (gz = -1; gz <= 1.001; gz += 0.2) {
              var g = spin(gx * f.hx, gz * f.hz, q.rot), px = q.x + g[0], pz = q.z + g[1], near = Infinity;
              if (!inside(S, px, pz)) continue;
              L.forEach(function (l) { near = Math.min(near, Math.hypot(l.x - px, l.z - pz) - l.w / 2); });
              gap = Math.max(gap, near);
            }
            if (gap > 48) out.push({ s: 'err', u: q.u, t: 'The ' + p.name.toLowerCase() + ' platform spans ' + gap.toFixed(0) + ' mm with nothing under it. Add a column' }); else if (gap > 34) out.push({ s: 'warn', u: q.u, t: 'The ' + p.name.toLowerCase() + ' platform has a long free span. One more column would help' });
          }
        });
        var bh = hull(pad2(B)), m0 = margin([cx / tot, cz / tot], bh), thin = Math.min(B.w, B.d);
        if (m0 < 4) out.push({ s: m0 < 0 ? 'err' : 'warn', u: B.u, t: 'The whole trophy leans off its base. Bring the weight to the middle' });
        if (top / thin > 6) out.push({ s: 'err', u: B.u, t: 'Very tall for its base. Drag the base wider' }); else if (top / thin > 4) out.push({ s: 'warn', u: B.u, t: 'Tall for its base. A wider base stands better' });
        return out;
      }
      function pad2(B) { var o = [], i, r = B.w / 2; if (PART[B.id].mode === 'box' || PART[B.id].top) return [[1, 1], [-1, 1], [-1, -1], [1, -1]].map(function (k) { return [k[0] * B.w / 2, k[1] * B.d / 2]; }); for (i = 0; i < 20; i++) o.push([r * 0.92 * Math.cos(i * Math.PI / 10), r * 0.92 * Math.sin(i * Math.PI / 10)]); return o; }

      // ---- finished meshes for color, print and export: one per finish ----
      function finOf(it, r) { return it.fin[r.slot] || r.fin; }
      function toWorld(it, P, out, o) {
        var c = Math.cos(it.rot * DEG), s = Math.sin(it.rot * DEG), i;
        for (i = 0; i < P.length; i += 3) { out[o + i] = P[i] * c + P[i + 2] * s + it.x; out[o + i + 1] = P[i + 1] + it.y; out[o + i + 2] = P[i + 2] * c - P[i] * s + it.z; }
      }
      function build() {
        var by = {}, order = [];
        items.forEach(function (it) {
          shapeOf(it).forEach(function (r) { var f = finOf(it, r); if (!by[f]) { by[f] = []; order.push(f); } by[f].push([it, r]); });
        });
        return order.map(function (f) {
          var nv = 0, ni = 0, vo = 0, io = 0, i;
          by[f].forEach(function (q) { nv += q[1].P.length; ni += q[1].I.length; });
          var P = new Float32Array(nv), I = new Uint32Array(ni);
          by[f].forEach(function (q) { toWorld(q[0], q[1].P, P, vo); for (i = 0; i < q[1].I.length; i++) I[io + i] = q[1].I[i] + vo / 3; vo += q[1].P.length; io += q[1].I.length; });
          return { name: f, color: FINISH[f].color, P: P, I: I, positions: soup(P, I) };
        });
      }
      function snapshot() { return JSON.stringify(items); }
      function restore(s) { items = JSON.parse(s); items.forEach(function (q) { uid = Math.max(uid, q.u); }); settle(); }
