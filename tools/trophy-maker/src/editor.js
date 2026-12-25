      // ======================================================================================================
      // THE BUILDER: the 3D table, dragging, the resize frame, the little toolbar, the nameplate editor and the Build tab.
      // ======================================================================================================
      var T, S3, API, room3, views = {}, sel = 0, hot = 0, drag = null, undoL = [], redoL = [], ui = {}, active = 'base', editing = false, findings = [], camWant = null, fx = [], guides = [], dirty = 0, buildT = 0, calm = false, tabOn = true, lastBusy = 0;
      try { calm = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { calm = false; }
      var CATS = [['look', 'Ready-made', null], ['base', 'Bases', 'base-classic'], ['column', 'Columns', 'col-fluted'], ['deck', 'Platforms', 'deck-round'], ['cup', 'Cups', 'cup-champion'], ['figure', 'Figures', 'fig-victory'], ['top', 'Toppers', 'top-star'], ['plate', 'Plates & badges', 'plate-ribbon']];
      function el(tag, cls, text, on) { var n = document.createElement(tag); if (cls) n.className = cls; if (text) n.textContent = text; if (tag === 'button') n.type = 'button'; if (on) n.addEventListener('click', on); return n; }
      function svg(d, box) { return '<svg viewBox="' + (box || '0 0 24 24') + '" aria-hidden="true">' + d + '</svg>'; }
      var ICON = {
        undo: '<path d="M9 7 4 12l5 5M4 12h10a6 6 0 0 1 0 12"/>', redo: '<path d="m15 7 5 5-5 5M20 12H10a6 6 0 0 0 0 12"/>', turn: '<path d="M20 12a8 8 0 1 1-3-6.2M20 3v5h-5"/>', copy: '<rect x="8" y="8" width="12" height="12" rx="3"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/>',
        bin: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5M14 11v5"/>', paint: '<path d="M12 3c-5 0-9 3.8-9 8.6 0 4.5 3.4 8.4 7.6 8.4 1.8 0 2.1-1.4 1.5-2.6-.7-1.500.3-2.900 1.900-2.900H17c2.400 0 4-1.800 4-4.200C21 6 17 3 12 3Z"/><circle cx="7.500" cy="11" r="1"/><circle cx="11" cy="7.500" r="1"/><circle cx="15.500" cy="8.500" r="1"/>',
        text: '<path d="M5 6V4h14v2M12 4v16M9 20h6"/>', dice: '<rect x="4" y="4" width="16" height="16" rx="4"/><circle cx="9" cy="9" r="1"/><circle cx="15" cy="15" r="1"/><circle cx="15" cy="9" r="1"/><circle cx="9" cy="15" r="1"/>', fresh: '<path d="M12 5v14M5 12h14"/>'
      };
      ICON.undo = '<path d="M8 5 3.500 9.500 8 14M4 9.500h10a5.500 5.500 0 0 1 0 11h-4"/>'; ICON.redo = '<path d="m16 5 4.500 4.500L16 14M20 9.500H10a5.500 5.500 0 0 0 0 11h4"/>';

      // ---- looks of the materials ----
      var mats = {};
      function material(f, glow) {
        var key = f + glow;
        if (mats[key]) return mats[key];
        var F = FINISH[f], m = new T.MeshStandardMaterial({ color: F.view || F.color, metalness: F.metal || 0, roughness: F.rough || (F.stone ? 0.16 : F.wood ? 0.34 : F.glass ? 0.06 : 0.3), envMapIntensity: F.metal ? 1.15 : F.glass ? 0.55 : 0.26 });
        if (F.glass) { m.transparent = true; m.opacity = 0.8; }
        if (glow) { m.emissive = new T.Color(glow === 2 ? '#ff5fa2' : '#ffc6dd'); m.emissiveIntensity = glow === 2 ? 0.13 : 0.1; }
        if (F.stone || F.wood) {
          m.customProgramCacheKey = function () { return F.stone ? 'tm-stone' : 'tm-wood'; };
          m.onBeforeCompile = function (sh) {
            sh.uniforms.vein = { value: new T.Color(F.stone || F.wood) };
            sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vRock;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvRock = position;');
            sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vRock;\nuniform vec3 vein;\nfloat hs(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}\nfloat ns(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(hs(i),hs(i+vec3(1,0,0)),f.x),mix(hs(i+vec3(0,1,0)),hs(i+vec3(1,1,0)),f.x),f.y),mix(mix(hs(i+vec3(0,0,1)),hs(i+vec3(1,0,1)),f.x),mix(hs(i+vec3(0,1,1)),hs(i+vec3(1,1,1)),f.x),f.y),f.z);}\nfloat fb(vec3 p){return ns(p)*.5+ns(p*2.1)*.26+ns(p*4.3)*.14+ns(p*8.7)*.08;}')
              .replace('#include <color_fragment>', F.stone
                ? '#include <color_fragment>\nvec3 q=vRock*.036+13.;float w=fb(q*1.3);float vA=abs(fb(q*1.5+w*2.2)-.49);float vB=abs(fb(q*3.4+w*1.6+7.)-.5);float k=(1.-smoothstep(0.,.026,vA))*.85+(1.-smoothstep(0.,.016,vB))*.35;diffuseColor.rgb=mix(diffuseColor.rgb,vein,clamp(k*smoothstep(.3,.62,ns(q*2.+3.)),0.,.9));'
                : '#include <color_fragment>\nfloat g=fb(vec3(vRock.x*.018,vRock.y*.2,vRock.z*.2)+fb(vRock*.02)*2.4);diffuseColor.rgb=mix(diffuseColor.rgb,vein,smoothstep(.34,.7,g)*.9);');
          };
        }
        m.envMap = S3.env;
        mats[key] = m;
        return m;
      }
      function makeEnv(r) { // a small photo studio to reflect in the metal
        var s = new T.Scene(), box = new T.BoxGeometry(1, 1, 1), put2 = function (c, i, x, y, z, a, b, d) { var m = new T.Mesh(box, new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(i) })); m.position.set(x, y, z); m.scale.set(a, b, d); s.add(m); };
        var shell = new T.Mesh(new T.SphereGeometry(30, 24, 16), new T.MeshBasicMaterial({ side: T.BackSide, vertexColors: true })), g = shell.geometry, P = g.attributes.position, c = [], i;
        for (i = 0; i < P.count; i++) { var y = P.getY(i) / 30, t = clamp(y * 0.5 + 0.5, 0, 1), a = y < -0.06 ? [0.86 + 0.5 * y, 0.81 + 0.5 * y, 0.82 + 0.5 * y] : [0.62 + 0.42 * t, 0.58 + 0.42 * t, 0.62 + 0.44 * t]; c.push(a[0], a[1], a[2]); }
        g.setAttribute('color', new T.Float32BufferAttribute(c, 3));
        s.add(shell);
        put2('#ffffff', 5, -15, 13, 10, 1, 14, 9); put2('#fff1e0', 4, 17, 8, 6, 1, 16, 4); put2('#ffffff', 4, 0, 22, 0, 14, 1, 10); put2('#ffd9ea', 2.4, 4, 6, -20, 18, 8, 1); put2('#ffffff', 2.6, 7, 3, 21, 5, 18, 1); put2('#6b4a52', 1, 1, 3, 24, 2, 20, 1); put2('#6b4a52', 1, -22, 2, 6, 1, 14, 3); put2('#6b4a52', 1, 22, -2, -4, 1, 14, 5);
        var pm = new T.PMREMGenerator(r), e = pm.fromScene(s, 0.02).texture;
        pm.dispose();
        return e;
      }

      // ---- smooth shading that keeps hard edges: split the corners once per shape, refill the normals after every stretch ----
      function splitCorners(P, I, deg) {
        var nt = I.length / 3, fn = new Float32Array(I.length), i, k, cos = Math.cos(deg * DEG), nv = P.length / 3, start = new Uint32Array(nv + 1), list = new Uint32Array(I.length), at;
        for (i = 0; i < nt; i++) { var n = faceN(P, I, i), l = Math.hypot(n[0], n[1], n[2]) || 1; fn[i * 3] = n[0] / l; fn[i * 3 + 1] = n[1] / l; fn[i * 3 + 2] = n[2] / l; }
        for (i = 0; i < I.length; i++) start[I[i] + 1]++;
        for (i = 0; i < nv; i++) start[i + 1] += start[i];
        at = start.slice();
        for (i = 0; i < I.length; i++) list[at[I[i]]++] = i;
        var src = [], idx = new Uint32Array(I.length), par = [], find = function (a) { while (par[a] !== a) a = par[a] = par[par[a]]; return a; };
        for (i = 0; i < nv; i++) {
          var a = start[i], b = start[i + 1], m = b - a, next = new Map(), ids = {};
          for (k = 0; k < m; k++) { par[k] = k; var c = list[a + k], t = (c / 3) | 0; next.set(I[t * 3 + (c + 1) % 3], k); }
          for (k = 0; k < m; k++) {
            var c2 = list[a + k], t2 = (c2 / 3) | 0, j = next.get(I[t2 * 3 + (c2 + 2) % 3]);
            if (j === undefined || j === k) continue;
            var t3 = (list[a + j] / 3) | 0;
            if (fn[t2 * 3] * fn[t3 * 3] + fn[t2 * 3 + 1] * fn[t3 * 3 + 1] + fn[t2 * 3 + 2] * fn[t3 * 3 + 2] >= cos) par[find(k)] = find(j);
          }
          for (k = 0; k < m; k++) { var r = find(k); if (ids[r] === undefined) { ids[r] = src.length; src.push(i); } idx[list[a + k]] = ids[r]; }
        }
        return { src: new Uint32Array(src), idx: idx };
      }
      function faceN(P, I, t) {
        var a = I[t * 3] * 3, b = I[t * 3 + 1] * 3, c = I[t * 3 + 2] * 3, ux = P[b] - P[a], uy = P[b + 1] - P[a + 1], uz = P[b + 2] - P[a + 2], vx = P[c] - P[a], vy = P[c + 1] - P[a + 1], vz = P[c + 2] - P[a + 2];
        return [uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx];
      }
      function smooth(P, I, sp) {
        var n = sp.src.length, pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), i, k;
        for (i = 0; i < n; i++) { k = sp.src[i] * 3; pos[i * 3] = P[k]; pos[i * 3 + 1] = P[k + 1]; pos[i * 3 + 2] = P[k + 2]; }
        for (i = 0; i < I.length / 3; i++) { var f = faceN(P, I, i); for (k = 0; k < 3; k++) { var v = sp.idx[i * 3 + k] * 3; nor[v] += f[0]; nor[v + 1] += f[1]; nor[v + 2] += f[2]; } }
        for (i = 0; i < n; i++) { var l = Math.hypot(nor[i * 3], nor[i * 3 + 1], nor[i * 3 + 2]) || 1; nor[i * 3] /= l; nor[i * 3 + 1] /= l; nor[i * 3 + 2] /= l; }
        return { pos: pos, nor: nor, idx: sp.idx };
      }
      function smoothOf(r) {
        if (r.sm) return r.sm;
        var sp = r.src ? (r.src.sp || (r.src.sp = splitCorners(r.src.P, r.src.I, 33))) : splitCorners(r.P, r.I, 33);
        r.sm = smooth(r.P, r.I, sp);
        return r.sm;
      }
      function geometry(r) {
        var s = smoothOf(r), g = new T.BufferGeometry();
        g.setAttribute('position', new T.BufferAttribute(s.pos, 3)); g.setAttribute('normal', new T.BufferAttribute(s.nor, 3)); g.setIndex(new T.BufferAttribute(s.idx, 1));
        g.computeBoundingSphere();
        return g;
      }

      // ---- keep the 3D view in step with the pieces; everything glides and lands with a small bounce ----
      function sync(fresh) {
        var seen = {};
        items.forEach(function (it) {
          var v = views[it.u], key = shapeKey(it);
          seen[it.u] = 1;
          if (!v) {
            v = views[it.u] = { g: new T.Group(), p: new T.Vector3(it.x, it.y + (fresh ? 16 : 0), it.z), vel: new T.Vector3(), rot: it.rot, sq: fresh && !calm ? -0.45 : 0, sv: 0, meshes: [] };
            v.g.position.copy(v.p); room3.add(v.g);
          }
          v.it = it;
          if (v.key !== key) {
            v.meshes.forEach(function (m) { v.g.remove(m); m.geometry.dispose(); });
            v.meshes = shapeOf(it).map(function (r) { var m = new T.Mesh(geometry(r), null); m.userData.r = r; m.userData.u = it.u; m.castShadow = m.receiveShadow = true; v.g.add(m); return m; });
            v.key = key;
          }
          paintView(v);
        });
        Object.keys(views).forEach(function (u) { if (!seen[u] && !views[u].dying) { views[u].dying = 1; if (calm) kill(u); } });
        touch();
      }
      function kill(u) { var v = views[u]; if (!v) return; v.meshes.forEach(function (m) { m.geometry.dispose(); }); room3.remove(v.g); delete views[u]; }
      function paintView(v) { var glow = v.it.u === sel ? 2 : v.it.u === hot ? 1 : 0; v.meshes.forEach(function (m) { m.material = material(finOf(v.it, m.userData.r), glow); m.castShadow = !FINISH[finOf(v.it, m.userData.r)].glass; }); }
      function repaint() { Object.keys(views).forEach(function (u) { if (!views[u].dying) paintView(views[u]); }); touch(); }
      function land(u, k) { var v = views[u]; if (v && !calm) v.sv -= k || 2.4; }
      function touch() { lastBusy = performance.now() + 900; }

      function step(dt) {
        var busy = false;
        Object.keys(views).forEach(function (u) {
          var v = views[u], it = v.it, g = v.g, risk = findings.some(function (f) { return f.s === 'err' && f.u === it.u; });
          if (v.dying) { v.dying += dt * 6; var k = Math.max(0, 1 - (v.dying - 1)); g.scale.setScalar(Math.max(0.001, k * (1 + 0.25 * Math.sin(k * 3)))); if (k <= 0) kill(u); busy = true; return; }
          var held = drag && drag.moving && drag.D && drag.D[it.u], ty = it.y + (held && !it.wall ? 2.5 : 0);
          if (calm) { v.p.set(it.x, ty, it.z); v.sq = 0; } else {
            var kk = held ? 26 : 16, a = 1 - Math.exp(-kk * dt);
            v.p.x += (it.x - v.p.x) * a; v.p.z += (it.z - v.p.z) * a;
            v.vel.y += ((ty - v.p.y) * 330 - v.vel.y * 25) * dt; v.p.y += v.vel.y * dt;
            v.sv += (-v.sq * 420 - v.sv * 20) * dt; v.sq += v.sv * dt;
          }
          var dr = ((it.rot - v.rot) % 360 + 540) % 360 - 180;
          v.rot += calm ? dr : dr * (1 - Math.exp(-14 * dt));
          var sy = 1 + clamp(v.sq, -0.6, 0.35), sx = 1 / Math.sqrt(Math.max(0.4, sy));
          g.position.copy(v.p); g.scale.set(sx, sy, sx); g.rotation.set(0, v.rot * DEG, 0);
          if (risk && !calm) { g.rotation.z = Math.sin(performance.now() / 260 + it.x) * 0.014; busy = true; }
          if (Math.abs(v.p.x - it.x) + Math.abs(v.p.y - ty) + Math.abs(v.p.z - it.z) > 0.02 || Math.abs(v.sq) + Math.abs(v.sv) > 0.004 || Math.abs(dr) > 0.1) busy = true;
        });
        fx = fx.filter(function (q) { q.t += dt; var k2 = q.t / q.life; if (k2 >= 1) { room3.remove(q.m); return false; } q.v.y -= 90 * dt; q.m.position.addScaledVector(q.v, dt); q.m.rotation.z += q.s * dt; q.m.rotation.y += q.s * dt; q.m.scale.setScalar(q.r * Math.sin(Math.PI * Math.min(1, k2 * 0.85 + 0.15))); return true; });
        return busy || fx.length > 0;
      }
      var starG = null, starM = {};
      function sparkle(it, n) {
        if (calm) return;
        if (!starG) { var s = new T.Shape(), i; for (i = 0; i < 10; i++) { var a = i * Math.PI / 5, r = i % 2 ? 0.45 : 1; s[i ? 'lineTo' : 'moveTo'](Math.sin(a) * r, Math.cos(a) * r); } starG = new T.ShapeGeometry(s); ['#ffd23f', '#ff8fbf', '#8ed2ff', '#ffffff'].forEach(function (c, k) { starM[k] = new T.MeshBasicMaterial({ color: c, side: T.DoubleSide }); }); }
        for (var j = 0; j < (n || 12); j++) {
          var m = new T.Mesh(starG, starM[j % 4]), a2 = Math.random() * 6.28, R = Math.max(4, it.w * 0.5);
          m.position.set(it.x + Math.cos(a2) * R, it.y + 1 + Math.random() * it.h * 0.4, it.z + Math.sin(a2) * R);
          room3.add(m);
          fx.push({ m: m, t: 0, life: 0.55 + Math.random() * 0.4, r: 1 + Math.random() * 1.3, s: 4 - Math.random() * 8, v: new T.Vector3(Math.cos(a2) * 30, 34 + Math.random() * 34, Math.sin(a2) * 30) });
        }
        touch();
      }

      // ---- pointer to world ----
      var caster, ndc;
      function ray(x, y) { var r = S3.renderer.domElement.getBoundingClientRect(); ndc.set((x - r.left) / r.width * 2 - 1, 1 - (y - r.top) / r.height * 2); caster.setFromCamera(ndc, S3.camera); return caster.ray; }
      function pick(x, y, skip) {
        ray(x, y);
        var L = [];
        Object.keys(views).forEach(function (u) { if (!views[u].dying && !(skip && skip[u])) L = L.concat(views[u].meshes); });
        var h = caster.intersectObjects(L, false)[0];
        return h ? { it: get(h.object.userData.u), p: h.point, d: h.distance } : null;
      }
      function onPlane(y) { var r = caster.ray, t = (y - r.origin.y) / r.direction.y; return t > 0 && t < 4000 ? r.origin.clone().addScaledVector(r.direction, t) : null; }
      function project(x, y, z) { var v = new T.Vector3(x, y, z).project(S3.camera), c = S3.renderer.domElement; return [(v.x + 1) / 2 * c.clientWidth, (1 - v.y) / 2 * c.clientHeight, v.z]; }

      // ---- moving a piece under the pointer ----
      function follow(it, D, x, y, off) { // returns false while there is nowhere to put it
        var B = base(), h = pick(x, y, D), H = h && h.it, p = PART[it.id];
        guides = [];
        if (it.wall || p.cat === 'plate' || p.cat === 'badge') return followWall(it, h, x, y);
        if (!B) return false;
        while (H && !surfaces(H).length) H = H.wall ? get(H.wall.u) : get(H.on[0]);
        H = H || B;
        var Q = h ? h.p : onPlane(surfaces(B)[0].y), S = areaAt(H, Q ? Q.x : 0, Q ? Q.z : 0), deck = p.cat === 'deck' && !isLeg(it), P, par;
        if (!Q) return false;
        if (deck) { // platforms ride on top of columns
          par = cat(H) === 'column' ? H.on[0] : H.u;
          var legs = items.filter(function (q) { return cat(q) === 'column' && !D[q.u] && q.on[0] === par && !items.some(function (o) { return !D[o.u] && o.on.indexOf(q.u) >= 0; }); });
          if (legs.length) {
            var top = Math.max.apply(null, legs.map(function (l) { return l.y + l.h; })); P = onPlane(top);
            if (P) {
              var cx = 0, cz = 0;
              if (drag.isNew) coverLegs(it, legs);
              legs.forEach(function (l) { cx += l.x / legs.length; cz += l.z / legs.length; });
              if (drag.isNew) { cx = it.x; cz = it.z; }
              it.x = P.x - off[0]; it.z = P.z - off[1];
              if (Math.hypot(it.x - cx, it.z - cz) < 9) { it.x = cx; it.z = cz; guides.push([cx, top, cz]); }
              it.on = legs.filter(function (l) { return underDeck(it, l); }).map(function (l) { return l.u; });
              if (it.on.length) { settle(it.on[0]); return true; }
            }
          }
          if (cat(H) === 'column' && get(H.on[0])) { H = get(H.on[0]); S = areaAt(H, Q.x, Q.z); }
        }
        if (p.cat === 'column' && cat(H) === 'column') { H = get(H.on[0]); S = areaAt(H, Q.x, Q.z); }
        if (cat(H) === 'column' && neighbours(S, D).length) { H = get(H.on[0]); S = areaAt(H, Q.x, Q.z); }
        P = onPlane(S.y) || Q;
        var nx = P.x - off[0], nz = P.z - off[1];
        shrinkToFit(it, S);
        // magnets: the middle, and the mirror image of a neighbour
        var others = neighbours(S, D), snap = 2.6, q = spin(nx - S.x, nz - S.z, -S.rot), gx = null, gz = null;
        others.forEach(function (o) {
          var e = spin(o.x - S.x, o.z - S.z, -S.rot);
          [[-e[0], 0], [e[0], 0]].forEach(function (c) { if (Math.abs(q[0] - c[0]) < snap && gx === null) gx = c[0]; });
          [[e[1], 0], [-e[1], 0]].forEach(function (c) { if (Math.abs(q[1] - c[0]) < snap && gz === null) gz = c[0]; });
        });
        if (Math.abs(q[0]) < snap) gx = 0;
        if (Math.abs(q[1]) < snap) gz = 0;
        if (cat(H) === 'column') { gx = gz = 0; }
        if (gx !== null) q[0] = gx;
        if (gz !== null) q[1] = gz;
        q = spin(q[0], q[1], S.rot);
        var hh = hold(S, it, S.x + q[0], S.z + q[1]);
        it.x = hh[0]; it.z = hh[1]; it.on = [H.u]; it.auto = false;
        if (gx !== null) guides.push([S.x, S.y, S.z, 'z', S]);
        if (gz !== null) guides.push([S.x, S.y, S.z, 'x', S]);
        if (p.cat === 'column') items.forEach(function (o) { // slide in under a platform
          if (cat(o) !== 'deck' || D[o.u] || isLeg(o)) return;
          var L = o.on.map(get).filter(function (l) { return l && l.u !== it.u; });
          if (L.length && L[0].on[0] === H.u && cat(L[0]) === 'column') { o.on = L.map(function (l) { return l.u; }); if (underDeck(o, it)) { size(it, { h: L[0].h }); o.on.push(it.u); } }
        });
        settle();
        return true;
      }
      function followWall(it, h, x, y) {
        var H = h && h.it, P = h && h.p;
        while (H && !walls(H).length) H = H.wall ? get(H.wall.u) : get(H.on[0]);
        if (!H) { H = it.wall && get(it.wall.u); if (!H) return false; ray(x, y); P = new T.Vector3(); caster.ray.closestPointToPoint(new T.Vector3(H.x, H.y + H.h / 2, H.z), P); }
        var W = walls(H), q = spin(P.x - H.x, P.z - H.z, -H.rot), w = W[0], a = Math.atan2(q[0], q[1]) / DEG;
        it.wall = { u: H.u, a: 0, s: 0, v: 0 }; it.on = [];
        if (w.R) { it.wall.a = Math.abs(a) < 5 ? 0 : a; } else {
          var best = -Infinity;
          W.forEach(function (k) { var d = q[0] * Math.sin(k.a * DEG) + q[1] * Math.cos(k.a * DEG) - k.dist; if (d > best) { best = d; w = k; } });
          it.wall.a = w.a; it.wall.s = q[0] * Math.cos(w.a * DEG) - q[1] * Math.sin(w.a * DEG);
          if (Math.abs(it.wall.s) < 2.4) it.wall.s = 0;
        }
        it.wall.v = P.y - (w.y0 + w.y1) / 2;
        if (Math.abs(it.wall.v) < 1.6) it.wall.v = 0;
        settle();
        return items.indexOf(it) >= 0;
      }

      // ---- history ----
      function commit(before) { if (before !== undefined && before !== snapshot()) { undoL.push(before); if (undoL.length > 80) undoL.shift(); redoL = []; } after(); }
      function travel(from, to) { if (!from.length) return; to.push(snapshot()); restore(from.pop()); if (!get(sel)) choose(0); closeText(); sync(true); after(); }
      function after() { // whenever the trophy has changed
        findings = check();
        mood(); buttons(); frameCamera(); touch();
        clearTimeout(buildT); dirty = 1;
        buildT = setTimeout(flush, 650);
      }
      function flush() { clearTimeout(buildT); if (dirty) { dirty = 0; API.rebuild(); } }

      // ---- choosing and the frame around the chosen piece ----
      function choose(u, quiet) {
        if (u !== sel) closeText();
        sel = u; hot = 0; repaint(); tools(); mood();
        if (!quiet && u) touch();
      }
      function boxOf(it) { // screen rectangle of a piece
        var v = views[it.u], x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity, i, p = PART[it.id], pos = v ? v.p : it, wall = !!it.wall, hw = (p.text === 'letters' ? shapeOf(it).w : it.w) / 2, lo = wall ? p.lo[2] * it.h / p.h0 : 0;
        var R3 = new T.Vector3(1, 0, 0).applyQuaternion(S3.camera.quaternion), X = spin(1, 0, it.rot), Z = spin(0, 1, it.rot), hr = wall || p.mode === 'box' ? 0 : Math.hypot(hw * (R3.x * X[0] + R3.z * X[1]), it.d / 2 * (R3.x * Z[0] + R3.z * Z[1]));
        for (i = 0; i < 8; i++) {
          var q = hr ? [R3.x * (i & 1 ? hr : -hr), R3.z * (i & 1 ? hr : -hr)] : spin((i & 1 ? hw : -hw), wall ? (i & 2 ? 3 : 0) : (i & 2 ? it.d / 2 : -it.d / 2), it.rot);
          if (it.bendR) { var a = it.rot * DEG + (i & 1 ? hw : -hw) / it.bendR, H = get(it.wall.u), R = it.bendR + (i & 2 ? 2 : 0); q = [H.x + Math.sin(a) * R - pos.x, H.z + Math.cos(a) * R - pos.z]; }
          var s = project(pos.x + q[0], pos.y + lo + (i & 4 ? it.h : 0), pos.z + q[1]);
          x0 = Math.min(x0, s[0]); x1 = Math.max(x1, s[0]); y0 = Math.min(y0, s[1]); y1 = Math.max(y1, s[1]);
        }
        return [x0, y0, x1, y1];
      }
      function mmPerPx(it) { var v = views[it.u].p, d = S3.camera.position.distanceTo(new T.Vector3(v.x, v.y + it.h / 2, v.z)); return 2 * d * Math.tan(S3.camera.fov * DEG / 2) / S3.renderer.domElement.clientHeight; }
      function sideAxis(it) { // which of its own directions a piece shows sideways right now
        var r = new T.Vector3(1, 0, 0).applyQuaternion(S3.camera.quaternion), q = spin(1, 0, it.rot), a = r.x * q[0] + r.z * q[1], k = spin(0, 1, it.rot), b = r.x * k[0] + r.z * k[1];
        if (PART[it.id].mode !== 'box') return ['w', 1];
        return Math.abs(a) >= Math.abs(b) ? ['w', Math.max(0.45, Math.abs(a))] : ['d', Math.max(0.45, Math.abs(b))];
      }
      function placeFrame() {
        var it = get(sel), f = ui.frame;
        if (!it || !tabOn || !views[sel] || (drag && drag.isNew)) { f.hidden = true; ui.bar.hidden = true; ui.say2.hidden = true; return; }
        var b = boxOf(it), pad3 = 7, W = Math.max(26, b[2] - b[0]) + pad3 * 2, H = Math.max(22, b[3] - b[1]) + pad3 * 2, x = (b[0] + b[2]) / 2 - W / 2, y = (b[1] + b[3]) / 2 - H / 2, st = S3.container;
        f.hidden = false;
        f.style.transform = 'translate(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px)'; f.style.width = W.toFixed(1) + 'px'; f.style.height = H.toFixed(1) + 'px';
        var bar = ui.bar, busy = drag && drag.moving;
        bar.hidden = !!busy;
        if (!busy) {
          var bw = bar.offsetWidth, bh = bar.offsetHeight, bx = clamp(x + W / 2 - bw / 2, 6, st.clientWidth - bw - 6), below = y + H + 16, above = y - bh - 16;
          var by = editing ? (below + bh < st.clientHeight - 4 ? below : above > 4 ? above : st.clientHeight - bh - 6) : (above > 44 ? above : below + bh < st.clientHeight - 4 ? below : 46);
          bar.style.transform = 'translate(' + bx.toFixed(0) + 'px,' + by.toFixed(0) + 'px)';
        }
        if (drag && drag.edge) { ui.say2.hidden = false; ui.say2.style.transform = 'translate(' + (x + W / 2).toFixed(0) + 'px,' + Math.max(4, y - 34).toFixed(0) + 'px) translateX(-50%)'; } else ui.say2.hidden = true;
      }
      function tools() {
        var it = get(sel), bar = ui.bar;
        bar.innerHTML = '';
        if (!it) return;
        var p = PART[it.id], row = el('div', 'tm-tools'), B = p.cat === 'base';
        var add = function (icon, label, fn) { var b = el('button', 'tm-tool', '', fn); b.innerHTML = svg(ICON[icon]); b.title = label; b.setAttribute('aria-label', label); row.appendChild(b); return b; };
        if (p.text) add('text', 'Change the words', openText);
        var pb = add('paint', 'Change the finish', function () { ui.sw.hidden = !ui.sw.hidden; pb.setAttribute('aria-pressed', String(!ui.sw.hidden)); });
        if (!B && !it.wall) add('turn', 'Turn', function () { var s = snapshot(); it = get(sel); it.rot = (it.rot + (PART[it.id].cat === 'deck' && PART[it.id].mode === 'box' ? 90 : 45)) % 360; settle(); sync(); commit(s); });
        if (!B) add('copy', 'Make another one', duplicate);
        add('bin', B ? 'Clear the table' : 'Remove', trash).classList.add('tm-bin');
        bar.appendChild(row);
        var sw = ui.sw = el('div', 'tm-swatches'), rows = shapeOf(it).map(function (r) { return r; });
        rows.forEach(function (r) {
          var line = el('div', 'tm-swrow'), now = finOf(it, r);
          Object.keys(FINISH).forEach(function (f) {
            var b = el('button', 'tm-dot', '', function () { var s = snapshot(), q = get(sel); q.fin[r.slot] = f; if (q.fin[r.slot] === r.fin) delete q.fin[r.slot]; sync(); commit(s); line.querySelectorAll('button').forEach(function (z) { z.setAttribute('aria-pressed', String(z === b)); }); land(q.u, 1.2); });
            b.style.setProperty('--c', FINISH[f].color); b.title = FINISH[f].label; b.setAttribute('aria-label', FINISH[f].label); b.setAttribute('aria-pressed', String(f === now)); b.dataset.k = FINISH[f].metal ? 'metal' : FINISH[f].stone ? 'stone' : '';
            line.appendChild(b);
          });
          sw.appendChild(line);
        });
        sw.hidden = true;
        bar.appendChild(sw);
        ui.edges.forEach(function (e) {
          var k = e.dataset.e, uni = p.mode === 'uni' || p.mode === 'panel1';
          e.hidden = uni ? k.length !== 2 && k !== 't' : it.wall ? k.length === 2 || k === 'z' : k === 'b' || (k === 'z' && p.mode !== 'box');
        });
      }
      function duplicate() {
        var it = get(sel), s = snapshot(), r;
        if (!it) return;
        var c = JSON.parse(JSON.stringify(it));
        c.u = ++uid; c.auto = false;
        if (c.wall) { var host = get(c.wall.u), w = walls(host)[0]; if (w.R) c.wall.a += 40; else { c.wall.s += it.w + 2; if (c.wall.s + c.w / 2 > w.half) { c.wall.s = it.wall.s; c.wall.v -= it.h + 1.5; } } items.push(c); } else {
          var par = get(c.on[0]);
          if (cat(par) === 'column' && cat(c) !== 'deck') { toastMsg('That column is taken. Place it somewhere else'); return; }
          if (cat(c) === 'column' && it.auto) { c.auto = true; items.push(c); var S0 = areaAt(par, c.x, c.z); arrange(S0, neighbours(S0, {}).filter(function (q) { return q.auto && cat(q) === 'column'; })); items.forEach(function (o) { if (cat(o) === 'deck' && o.on.indexOf(it.u) >= 0 && underDeck(o, c)) o.on.push(c.u); }); } else if (cat(c) === 'deck' && cat(par) === 'column') { r = autoPlace(c.id); if (typeof r === 'string') { toastMsg(r); return; } r.fin = c.fin; c = r; } else { var S = areaAt(par, c.x, c.z), sp = freeSpot(S, c); if (sp[2] < -4) { toastMsg('No free spot next to it. Add a platform or make the base bigger'); return; } c.x = sp[0]; c.z = sp[1]; items.push(c); }
        }
        settle(); sync(true); choose(c.u); land(c.u); sparkle(c, 8); commit(s);
      }
      function trash() {
        var it = get(sel), s = snapshot();
        if (!it) return;
        closeText();
        if (cat(it) === 'base') items = []; else remove(it.u);
        choose(0); sync();
        if (!items.length) show('base');
        commit(s);
      }

      // ---- typing on a plate ----
      function openText() {
        var it = get(sel);
        if (!it || !PART[it.id].text) return;
        editing = true;
        var bar = ui.bar, before = snapshot(), box = el('div', 'tm-type'), ta = el('textarea', 'tm-ta'), L = PART[it.id].text === 'letters', fonts = el('div', 'tm-fonts');
        bar.innerHTML = '';
        ta.rows = L ? 1 : 2; ta.maxLength = L ? 6 : 90; ta.value = it.text; ta.spellcheck = false; ta.setAttribute('aria-label', 'Words on the plate'); ta.placeholder = L ? '1' : 'Type a name';
        ta.addEventListener('input', function () { var q = get(sel); if (!q) return; q.text = ta.value; settle(); sync(); touch(); });
        ta.addEventListener('keydown', function (e) { e.stopPropagation(); if (e.key === 'Escape' || (e.key === 'Enter' && (L || e.metaKey || e.ctrlKey))) { e.preventDefault(); closeText(); } });
        FONT_IDS.forEach(function (f, i) {
          var b = el('button', 'tm-font', '', function () { var q = get(sel); q.font = i; sync(); fonts.querySelectorAll('button').forEach(function (z, k) { z.setAttribute('aria-pressed', String(k === i)); }); ta.focus(); });
          b.innerHTML = glyphIcon(i); b.title = FONTDATA[f].label; b.setAttribute('aria-label', 'Font: ' + FONTDATA[f].label); b.setAttribute('aria-pressed', String(i === (it.font || 0)));
          fonts.appendChild(b);
        });
        var ok = el('button', 'tm-ok', 'Done', closeText);
        box.appendChild(ta); box.appendChild(fonts); box.appendChild(ok); bar.appendChild(box);
        ui.typing = before;
        lookAt(it);
        placeFrame();
        ta.focus(); ta.select();
      }
      function lookAt(it) { // come closer to the words that are being typed
        var P = PART[it.id].text === 'plate', a = it.rot * DEG, d = clamp((P ? it.w : it.h) * 3.4 / Math.min(1.5, S3.camera.aspect), 90, 260), yaw = Math.atan2(S3.camera.position.x - S3.controls.target.x, S3.camera.position.z - S3.controls.target.z), off = ((yaw - a) % TAU + TAU + PI) % TAU - PI;
        camWant = { x: it.x, y: it.y + (P ? 0 : it.h / 2) + d * (S3.container.clientHeight < 470 ? -0.17 : 0.07), z: it.z, d: d, turn: clamp(off, -0.35, 0.35) - off };
      }
      function closeText() { if (!editing) return; editing = false; S3.wantFrame = true; var b = ui.typing; ui.typing = undefined; commit(b); tools(); }
      function glyphIcon(i) {
        var L = layoutText('Aa', FONT_IDS[i], { height: 10, spacing: 0, sub: 1, caps: 0, fallback: 'A' }), d = '';
        L.inst.forEach(function (g) { g.gs.shapes.forEach(function (s) { [s.outer].concat(s.holes).forEach(function (o) { d += 'M' + o.map(function (q) { return (q[0] + g.x).toFixed(1) + ' ' + (-q[1] - g.y).toFixed(1); }).join('L') + 'Z'; }); }); });
        return '<svg class="tm-aa" viewBox="' + (-L.W / 2 - 1) + ' ' + (-L.H / 2 - 1) + ' ' + (L.W + 2) + ' ' + (L.H + 2) + '" aria-hidden="true"><path fill-rule="evenodd" d="' + d + '"/></svg>';
      }

      // ---- pointer work on the table ----
      function dims(it) { var p = PART[it.id]; return p.mode === 'box' ? it.w.toFixed(0) + ' x ' + it.d.toFixed(0) + ' x ' + it.h.toFixed(0) + ' mm' : p.mode === 'uni' ? it.h.toFixed(0) + ' mm tall' : it.w.toFixed(0) + ' x ' + it.h.toFixed(0) + ' mm'; }
      function down(e) {
        if (!tabOn || (e.button !== undefined && e.button > 0) || drag) return;
        var h = pick(e.clientX, e.clientY);
        if (!h || !h.it) { drag = { empty: true, x: e.clientX, y: e.clientY }; return; }
        var it = h.it;
        drag = { u: it.u, x: e.clientX, y: e.clientY, start: snapshot(), id: e.pointerId, base: cat(it) === 'base', was: sel === it.u };
        if (drag.base) return; // the base stays put: dragging it turns the view
        S3.controls.enabled = false;
        var Q = null, y = it.wall ? 0 : it.y;
        ray(e.clientX, e.clientY);
        Q = it.wall ? null : onPlane(y);
        drag.off = Q ? [Q.x - it.x, Q.z - it.z] : [0, 0];
        if (Math.hypot(drag.off[0], drag.off[1]) > 60) drag.off = [0, 0];
        drag.D = ridersOf(it.u);
      }
      function move(e) {
        if (!tabOn) return;
        if (!drag) { if (e.pointerType !== 'touch' && e.target === S3.renderer.domElement && !e.buttons) hover(e); return; }
        if (drag.empty || drag.base) return;
        if (drag.id !== undefined && e.pointerId !== drag.id) return;
        if (!drag.moving && Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 5) return;
        if (!drag.moving) { drag.moving = true; document.body.classList.add('tm-dragging'); if (drag.u) { choose(drag.u, true); } }
        drag.cx = e.clientX; drag.cy = e.clientY; drag.want = true;
        touch();
        if (e.cancelable) e.preventDefault();
      }
      function advance() { // at most once per frame
        if (!drag || !drag.want) return;
        drag.want = false;
        if (drag.edge) { resize(); return; }
        items = JSON.parse(drag.start);
        var it;
        if (drag.isNew) {
          var r = S3.renderer.domElement.getBoundingClientRect(), over = drag.cx > r.left && drag.cx < r.right && drag.cy > r.top && drag.cy < r.bottom;
          ui.ghost.style.transform = 'translate(' + (drag.cx - 38) + 'px,' + (drag.cy - 38) + 'px)';
          drag.ok = false;
          if (over && PART[drag.isNew].cat === 'base') drag.ok = true;
          else if (over && base()) { it = JSON.parse(drag.proto); it.u = drag.u; items.push(it); drag.D = {}; drag.D[it.u] = 1; drag.ok = follow(it, drag.D, drag.cx, drag.cy, [0, 0]); if (!drag.ok) items = JSON.parse(drag.start); }
          ui.ghost.style.opacity = drag.ok && PART[drag.isNew].cat !== 'base' ? 0 : 1;
        } else {
          it = get(drag.u);
          var o = drag.off;
          if (!follow(it, drag.D, drag.cx, drag.cy, o)) items = JSON.parse(drag.start);
        }
        findings = [];
        sync();
      }
      function up(e) {
        if (!drag || (drag.id !== undefined && e.pointerId !== undefined && e.pointerId !== drag.id)) return;
        advance();
        var d = drag;
        drag = null; guides = []; S3.controls.enabled = true;
        document.body.classList.remove('tm-dragging');
        if (d.empty) { if (Math.hypot(e.clientX - d.x, e.clientY - d.y) < 5) choose(0); return; }
        if (d.isNew) {
          ui.ghost.hidden = true;
          if (!d.moving) { place(d.isNew); return; }
          if (!d.ok) { items = JSON.parse(d.start); settle(); sync(); if (!base() && PART[d.isNew].cat !== 'base') toastMsg('Pick a base first'); return; }
          if (PART[d.isNew].cat === 'base') { place(d.isNew); return; }
          choose(d.u); land(d.u, 3.2); sparkle(get(d.u) || items[0]); commit(d.start);
          return;
        }
        if (d.edge && !d.moving) { if (PART[get(d.u).id].text) openText(); return; } // a tap that landed on a handle
        if (d.edge) { tools(); commit(d.start); land(d.u, 1); return; }
        if (!d.moving) { // a plain tap
          if (e.type === 'pointercancel' || Math.hypot(e.clientX - d.x, e.clientY - d.y) > 6) return;
          choose(d.u);
          if (PART[get(d.u).id].text) openText(); else land(d.u, 1.3);
          return;
        }
        Object.keys(d.D).forEach(function (u) { land(u, 2.2); });
        if (get(d.u)) sparkle(get(d.u), 7);
        commit(d.start);
        tools();
      }
      var hoverT = 0;
      function hover(e) {
        var now = performance.now();
        if (now - hoverT < 45) return;
        hoverT = now;
        var h = pick(e.clientX, e.clientY), u = h && h.it ? h.it.u : 0;
        S3.renderer.domElement.style.cursor = u ? (PART[h.it.id].text ? 'text' : cat(h.it) === 'base' ? 'pointer' : 'grab') : '';
        if (u !== hot) { hot = u; repaint(); }
      }

      // ---- dragging an edge or corner of the frame ----
      function grab(e, k) {
        var it = get(sel);
        if (!it) return;
        e.preventDefault(); e.stopPropagation();
        closeText();
        var b = boxOf(it), r = S3.renderer.domElement.getBoundingClientRect(), ax = sideAxis(it);
        drag = { u: it.u, edge: k, x: e.clientX, y: e.clientY, start: snapshot(), id: e.pointerId, mm: mmPerPx(it), axis: ax[0], cos: ax[1], bx: r.left + (b[0] + b[2]) / 2, by: r.top + b[3], w: it.w, h: it.h, d: it.d, face: Math.max(0.3, Math.cos(Math.asin(clamp((S3.camera.position.y - S3.controls.target.y) / S3.camera.position.distanceTo(S3.controls.target), -1, 1)))) };
        S3.controls.enabled = false;
        try { e.target.setPointerCapture(e.pointerId); } catch (x) { /* fine without */ }
      }
      function resize() {
        items = JSON.parse(drag.start);
        var d = drag, it = get(d.u), k = d.edge, dx = (d.cx - d.x) * d.mm, dy = (d.y - d.cy) * d.mm / d.face, p = PART[it.id], o = {}, f, old = { w: it.w, h: it.h, d: it.d };
        if (k.length === 2 || p.mode === 'uni' || p.mode === 'panel1') { // corners scale the whole piece
          if (k.length === 2) f = Math.hypot(d.cx - d.bx, d.cy - d.by) / Math.max(20, Math.hypot(d.x - d.bx, d.y - d.by)); else f = (d.h + dy) / d.h;
          f = clamp(f, 0.2, 5);
          if (p.mode === 'uni' || p.mode === 'panel1') o.w = d.w * f; else { o.w = d.w * f; if (p.mode === 'box') o.d = d.d * f; if (p.cat !== 'deck') o.h = d.h * f; }
        } else if (k === 'l' || k === 'r') o[d.axis] = d[d.axis] + 2 * (k === 'r' ? dx : -dx) / d.cos;
        else if (k === 't') o.h = d.h + dy * (it.wall ? 2 : 1);
        else if (k === 'b') o.h = d.h - dy * 2;
        else if (k === 'z') o.d = d.d + 2 * (d.cy - d.y) * d.mm / Math.max(0.35, Math.sqrt(1 - d.face * d.face));
        size(it, o);
        fitAfter(it, old);
        settle(it.u);
        it = get(d.u) || it;
        ui.say2.textContent = dims(it);
        sync();
      }
      function fitAfter(it, old) {
        var c = cat(it);
        if (it.wall) return;
        if (c === 'base' || c === 'deck') { // what stands here spreads out or moves in with it, and is never left hanging
          var need = 0, D = upstairs(it.u);
          items.forEach(function (q) { if (q !== it && !q.wall && q.on.indexOf(it.u) >= 0) { var r = spin(q.x - it.x, q.z - it.z, -it.rot), n = spin(r[0] * it.w / old.w, r[1] * it.d / old.d, it.rot); q.nx = it.x + n[0]; q.nz = it.z + n[1]; var f = footOf(q); need = Math.max(need, f.r || Math.max(f.hx, f.hz)); } });
          var S = surfaces(it)[0], low = S.r !== undefined ? S.r : Math.min(S.hx, S.hz), n2 = 0;
          while (low < need && n2++ < 40 && it.w < old.w) { size(it, { w: Math.min(old.w, it.w * 1.04), d: Math.min(old.d, it.d * 1.04) }); S = surfaces(it)[0]; low = S.r !== undefined ? S.r : Math.min(S.hx, S.hz); }
          items.forEach(function (q) { if (q.nx === undefined) return; var mx = q.nx - q.x, mz = q.nz - q.z; delete q.nx; delete q.nz; q.x += mx; q.z += mz; });
          items.forEach(function (q) { // platforms above follow their legs
            if (!D[q.u] || cat(q) !== 'deck' || q === it || q.on.length < 2 || !q.on.every(function (o) { return get(o).on.indexOf(it.u) >= 0; })) return;
            var kx = 0, kz = 0; q.on.forEach(function (o) { kx += get(o).x / q.on.length; kz += get(o).z / q.on.length; });
            var R = 0, f = footOf(q); q.on.forEach(function (o) { R = Math.max(R, Math.abs(get(o).x - q.x) - f.hx + 2, Math.abs(get(o).z - q.z) - f.hz + 2); });
            if (R > 0) { var px = q.x, pz = q.z; coverLegs(q, q.on.map(get)); void px; void pz; }
          });
          return;
        }
        // a bigger cup on a column: the column fills out to carry it, as far as there is room
        var H = get(it.on[0]);
        if (H && cat(H) === 'column') {
          var g = footOf(it), want = Math.max(g.hx, g.hz) / (PART[H.id].tr / PART[H.id].w0), P = get(H.on[0]), A = P && areaAt(P, H.x, H.z), t = 0;
          if (want > H.w) { size(H, { w: want }); while (A && t++ < 40 && (room(A, H).x < 0 || room(A, H).z < 0)) size(H, { w: H.w * 0.97 }); }
        }
      }

      // ---- adding from the catalog ----
      function place(id) {
        var s = snapshot(), had = !!base(), r = autoPlace(id);
        if (typeof r === 'string') { toastMsg(r); return; }
        sync(true);
        choose(r.u); land(r.u, 2); sparkle(r);
        commit(s);
        if (!had) { S3.wantFrame = true; frameCamera(); setTimeout(function () { show('column'); }, 380); }
        if (window.innerWidth < 800 && PART[id].text) return;
      }
      function tileDown(e, id) {
        if (e.pointerType === 'touch' || e.button > 0 || (!base() && PART[id].cat !== 'base')) return;
        e.preventDefault();
        var it = make(id);
        if (PART[id].cat === 'plate') size(it, { h: 15, w: Math.min(it.w * 1.1, base().w * 0.7) });
        drag = { isNew: id, u: it.u, proto: JSON.stringify(it), x: e.clientX, y: e.clientY, start: snapshot(), id: e.pointerId };
        closeText();
        ui.ghost.src = PART[id].pic; ui.ghost.style.opacity = 0; ui.ghost.hidden = false;
      }
      function useLook(l) {
        var s = snapshot();
        choose(0);
        l.make(); Object.keys(views).forEach(kill);
        sync(true);
        items.forEach(function (it, i) { var v = views[it.u]; v.p.y = it.y + 14 + i * 9; land(it.u, 1.5); });
        S3.wantFrame = true;
        commit(s);
        setTimeout(function () { if (items[0]) sparkle(items[0], 22); }, 260);
      }
      function surprise() {
        var s = snapshot(), any = function (a) { return a[Math.floor(Math.random() * a.length)]; }, of = function (c) { return PARTS.filter(function (p) { return p.cat === c; }).map(function (p) { return p.id; }); };
        var stone = ['black', 'white', 'navy', 'walnut', 'pink', 'teal', 'purple', 'red', 'blue'], main = any(stone), tall = Math.random() < 0.6;
        choose(0); items = [];
        var b = autoPlace(any(of('base').filter(function (x) { return x !== 'base-podium'; })));
        size(b, tall ? { w: b.w * 1.2, d: b.d * 1.2 } : {}); b.fin[0] = main; settle();
        if (tall) {
          var c = any(of('column')), n = 2 + Math.floor(Math.random() * 3), i;
          for (i = 0; i < n; i++) autoPlace(c);
          if (Math.random() < 0.7) { var f = make(any(of('figure').concat(['top-star', 'top-heart', 'top-torch']))), S = surfaces(b)[0]; size(f, { h: 34 }); f.on = [b.u]; if (n > 2 || Math.random() < 0.5) { items.push(f); settle(); } }
          var d = autoPlace(any(['deck-round', 'deck-rect', 'deck-hex', 'deck-cut', 'deck-flower']));
          if (d.fin) d.fin[0] = main;
          if (Math.random() < 0.35) { for (i = 0; i < 3; i++) autoPlace(c); var d2 = autoPlace(any(['deck-round', 'deck-hex'])); if (d2.fin) d2.fin[0] = main; }
        } else autoPlace(any(['deck-drum', 'deck-spool', 'col-baluster', 'col-ionic', 'col-bubble', 'deck-block']));
        autoPlace(any(of('cup').concat(of('cup'), of('top'), of('figure'))));
        var pl2 = autoPlace(any(of('plate')));
        if (pl2.u) pl2.text = any(['WINNER', 'CHAMPION', 'NUMBER ONE', 'SUPERSTAR', 'BEST EVER', 'LEGEND']);
        settle(); Object.keys(views).forEach(kill); sync(true);
        items.forEach(function (it, k) { views[it.u].p.y = it.y + 14 + k * 8; land(it.u, 1.5); });
        S3.wantFrame = true;
        commit(s);
      }

      // ---- the Build tab ----
      function show(c) {
        active = c;
        ui.cats.querySelectorAll('button').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.c === c)); });
        ui.grid.innerHTML = '';
        ui.grid.className = 'tm-grid' + (c === 'look' ? ' tm-looks' : '');
        if (c === 'look') LOOKS.forEach(function (l, i) { ui.grid.appendChild(tile(l.label, DATA.looks[l.id], i, function () { useLook(l); })); });
        else PARTS.filter(function (p) { return p.cat === c || (c === 'plate' && p.cat === 'badge'); }).forEach(function (p, i) {
          var b = tile(p.name, p.pic, i, function (e) { if (e.detail === 0 || ui.touch) place(p.id); });
          b.addEventListener('pointerdown', function (e) { ui.touch = e.pointerType === 'touch' || (!base() && p.cat !== 'base'); tileDown(e, p.id); });
          ui.grid.appendChild(b);
        });
      }
      function tile(name, pic, i, fn) {
        var b = el('button', 'tm-tile', '', fn), s = el('span', 'tm-pic');
        if (pic) { var im = el('img'); im.src = pic; im.alt = ''; im.draggable = false; s.appendChild(im); }
        b.appendChild(s); b.appendChild(el('span', 'tm-name', name));
        b.style.setProperty('--i', i);
        return b;
      }
      function buttons() {
        if (!ui.undo) return;
        ui.undo.disabled = !undoL.length; ui.redo.disabled = !redoL.length;
        var has = !!base();
        ui.fresh.disabled = !has;
        ui.cats.querySelectorAll('button').forEach(function (b) { b.classList.toggle('tm-locked', !has && b.dataset.c !== 'base' && b.dataset.c !== 'look'); });
        ui.hello.hidden = has;
      }
      function mount(box, api) {
        API = api;
        var top = el('div', 'tm-top'), act = function (icon, label, fn) { var b = el('button', 'tm-act', '', fn); b.innerHTML = svg(ICON[icon]) + '<span>' + label + '</span>'; b.title = label; top.appendChild(b); return b; };
        ui.undo = act('undo', 'Undo', function () { travel(undoL, redoL); }); ui.redo = act('redo', 'Redo', function () { travel(redoL, undoL); });
        ui.dice = act('dice', 'Surprise', surprise);
        ui.fresh = act('fresh', 'New', function () { var s = snapshot(); choose(0); items = []; sync(); show('base'); commit(s); });
        box.appendChild(top);
        ui.cats = el('div', 'tm-cats');
        CATS.forEach(function (c) {
          var b = el('button', 'tm-cat', '', function () { if (b.classList.contains('tm-locked')) { toastMsg('Pick a base first'); show('base'); return; } show(c[0]); }), s = el('span', 'tm-cpic'), im = el('img');
          im.src = c[2] ? PART[c[2]].pic : DATA.looks.grand || ''; im.alt = ''; im.draggable = false; s.appendChild(im);
          b.dataset.c = c[0]; b.appendChild(s); b.appendChild(el('span', '', c[1]));
          ui.cats.appendChild(b);
        });
        box.appendChild(ui.cats);
        ui.grid = el('div', 'tm-grid');
        box.appendChild(ui.grid);
        show('base');
      }
      function toastMsg(t) { API.toast(t); }

      // ---- the little helper: watches the strength of the build and says what to do next ----
      function mood() {
        if (!ui.pal) return;
        var bad = findings.filter(function (f) { return f.s === 'err'; }), so = findings.filter(function (f) { return f.s !== 'err'; }), f = bad[0] || so[0], face = bad.length ? 'worry' : so.length ? 'hmm' : 'happy', t;
        if (!items.length) t = 'Hi! Pick a base and we will build a trophy together.';
        else if (f) t = f.t + '.';
        else if (items.length === 1) t = 'Great base! Tap a piece, or drag it onto the base.';
        else if (sel && get(sel) && cat(get(sel)) === 'base') t = 'Drag its edges to resize it. Drag the table to look around.';
        else if (sel && get(sel)) t = PART[get(sel).id].text ? 'Tap it to type. Drag its edges to resize.' : 'Drag it to move it. Drag its edges to resize.';
        else t = 'Sturdy as can be!';
        ui.pal.dataset.face = face;
        ui.said = f ? f.u : 0;
        if (ui.say.textContent !== t) { ui.say.textContent = t; ui.say.classList.remove('tm-pop'); void ui.say.offsetWidth; ui.say.classList.add('tm-pop'); }
      }

      // ---- the table, the light and the camera ----
      function frameCamera() { // step back when the trophy outgrows the view; leave the view alone otherwise
        var top = 40, half = 60;
        items.forEach(function (q) { top = Math.max(top, q.y + q.h); half = Math.max(half, Math.abs(q.x) + reach(q)); });
        var cam = S3.camera, ty = Math.max(16, top * 0.46), a = Math.max(0.3, S3.container.clientWidth / Math.max(1, S3.container.clientHeight)), t = Math.tan(cam.fov * DEG / 2), need = Math.max(top * 0.66 / t, half * 1.15 / (t * Math.min(a, 1.6))) + half * 0.7, dist = cam.position.distanceTo(S3.controls.target);
        if (S3.wantFrame || need > dist * 1.02 || Math.abs(S3.controls.target.y - ty) > dist * 0.12) camWant = { y: ty, d: S3.wantFrame ? need : Math.max(need, Math.min(dist, need * 1.5)) };
        S3.wantFrame = false;
      }
      function moveCamera(dt) {
        if (!camWant) return false;
        var c = S3.controls, cam = S3.camera, k = calm ? 1 : 1 - Math.exp(-5 * dt), dir = cam.position.clone().sub(c.target), d = dir.length(), nd = d + (camWant.d - d) * k;
        c.target.x += ((camWant.x || 0) - c.target.x) * k; c.target.z += ((camWant.z || 0) - c.target.z) * k;
        if (camWant.turn) { dir.applyAxisAngle(new T.Vector3(0, 1, 0), camWant.turn * k); camWant.turn *= 1 - k; } c.target.y += (camWant.y - c.target.y) * k;
        cam.position.copy(c.target).addScaledVector(dir.normalize(), nd);
        if (Math.abs(nd - camWant.d) < 0.3 && Math.abs(c.target.y - camWant.y) < 0.2 && Math.abs(c.target.x - (camWant.x || 0)) < 0.2) camWant = null;
        return true;
      }
      function onStage(stage) {
        T = stage.THREE; S3 = stage; caster = new T.Raycaster(); ndc = new T.Vector2();
        S3.env = makeEnv(stage.renderer);
        stage.rim.color.set('#ffe6f0');
        room3 = new T.Group(); stage.scene.add(room3);
        // the turntable
        var disc = new T.Mesh(new T.CylinderGeometry(92, 95, 3, 96), new T.MeshStandardMaterial({ color: '#f3c9d8', roughness: 0.95, envMap: S3.env, envMapIntensity: 0 }));
        disc.position.y = -1.55; disc.receiveShadow = true;
        var ring = new T.Group(), i, dash = new T.BoxGeometry(5, 0.12, 0.9), dm = new T.MeshBasicMaterial({ color: '#ff8fba' });
        for (i = 0; i < 36; i++) { var m = new T.Mesh(dash, dm), a = i / 36 * Math.PI * 2; m.position.set(Math.sin(a) * 84, 0, Math.cos(a) * 84); m.rotation.y = a; ring.add(m); }
        room3.add(disc); room3.add(ring);
        ui.ring = ring;
        var gm = new T.LineBasicMaterial({ color: '#ff4f98', transparent: true, opacity: 0.9, depthTest: false });
        ui.lines = [0, 1].map(function () { var g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array(6), 3)); var l = new T.Line(g, gm); l.renderOrder = 9; l.frustumCulled = false; l.visible = false; room3.add(l); return l; });
        stage.camera.position.set(75, 95, 190); stage.controls.target.set(0, 26, 0);
        stage.controls.minDistance = 60;
        dressStage(stage);
        // the print bed of the other tabs in the colors of this page
        stage.plateMesh.material.color.set('#f7d9e4'); stage.grid.material.vertexColors = false; stage.grid.material.color.set('#e3a5bd'); stage.grid.material.needsUpdate = true;
        stage.plateMesh.parent.children.forEach(function (o) { if (o.material && o.material.isMeshBasicMaterial) o.material.color.set('#c22b6d'); });
        setTimeout(function () { S3.camera.position.set(62, 84, 205); S3.controls.target.set(0, 22, 0); S3.wantFrame = true; sync(); findings = check(); frameCamera(); buttons(); mood(); }, 0);
      }
      function dressStage(stage) {
        var c = stage.container, dom = stage.renderer.domElement, V = c.parentNode;
        ui.frame = el('div', 'tm-frame'); ui.frame.hidden = true;
        ui.edges = ['l', 'r', 't', 'b', 'z', 'tl', 'tr', 'bl', 'br'].map(function (k) { var n = el('div', 'tm-edge tm-e-' + k); n.dataset.e = k; n.appendChild(el('i')); n.addEventListener('pointerdown', function (e) { grab(e, k); }); ui.frame.appendChild(n); return n; });
        ui.bar = el('div', 'tm-bar'); ui.bar.hidden = true;
        ui.say2 = el('div', 'tm-size'); ui.say2.hidden = true;
        ui.hello = el('div', 'tm-hello');
        ui.hello.innerHTML = '<b>Your trophy starts here</b><span>Choose a base</span>' + svg('<path d="M20 12H5M11 5l-7 7 7 7"/>');
        ui.pal = el('button', 'tm-pal', '', function () { if (ui.said && get(ui.said)) choose(ui.said); else if (!calm) { ui.pal.classList.remove('tm-hop'); void ui.pal.offsetWidth; ui.pal.classList.add('tm-hop'); } });
        ui.pal.setAttribute('aria-label', 'Strength check');
        ui.pal.innerHTML = '<svg viewBox="0 0 64 70" aria-hidden="true"><path class="h" d="M14 16C2 14 3 34 17 34M50 16c12-2 11 18-3 18"/><path class="c" d="M12 10h40c1 22-6 33-20 34C18 43 11 32 12 10Z"/><path class="s" d="M28 43h8l2 10H26Z"/><rect class="b" x="17" y="52" width="30" height="12" rx="4"/><rect class="r" x="10" y="6" width="44" height="7" rx="3.500"/><g class="eyes"><ellipse cx="24.500" cy="23" rx="2.600" ry="3.400"/><ellipse cx="39.500" cy="23" rx="2.600" ry="3.400"/></g><path class="m happy" d="M27 29q5 5.500 10 0"/><path class="m hmm" d="M28 31.500h8"/><path class="m worry" d="M27.500 33q4.500-5 9 0"/><circle class="k" cx="19.500" cy="28.500" r="2.400"/><circle class="k" cx="44.500" cy="28.500" r="2.400"/></svg>';
        ui.say = el('div', 'tm-say'); ui.say.setAttribute('role', 'status');
        var corner = el('div', 'tm-corner'); corner.appendChild(ui.pal); corner.appendChild(ui.say);
        ui.ghost = el('img', 'tm-ghost'); ui.ghost.hidden = true; ui.ghost.alt = '';
        [ui.frame, ui.hello, ui.bar, ui.say2, corner].forEach(function (n) { c.appendChild(n); });
        ui.corner = corner;
        document.body.appendChild(ui.ghost);
        c.addEventListener('pointerdown', function (e) { if (e.target === dom) down(e); }, true);
        dom.addEventListener('pointerleave', function () { if (hot) { hot = 0; repaint(); } });
        window.addEventListener('pointermove', move, { passive: false });
        window.addEventListener('pointerup', up); window.addEventListener('pointercancel', up);
        S3.controls.addEventListener('start', function () { camWant = null; });
        dom.addEventListener('wheel', function () { camWant = null; }, { passive: true });
        document.getElementById('mm-tab-color').addEventListener('click', flush, true);
        document.getElementById('mm-tab-print').addEventListener('click', flush, true);
        window.addEventListener('keydown', keys);
        void V;
      }
      function keys(e) {
        if (!tabOn || /^(INPUT|TEXTAREA|SELECT)$/.test((e.target.tagName || ''))) return;
        var k = e.key.toLowerCase(), it = get(sel), cmd = e.metaKey || e.ctrlKey;
        if (cmd && k === 'z') { e.preventDefault(); if (e.shiftKey) travel(redoL, undoL); else travel(undoL, redoL); return; }
        if (cmd && k === 'y') { e.preventDefault(); travel(redoL, undoL); return; }
        if (!it) return;
        if (cmd && k === 'd') { e.preventDefault(); duplicate(); return; }
        if (cmd) return;
        if (k === 'delete' || k === 'backspace') { e.preventDefault(); trash(); return; }
        if (k === 'escape') { choose(0); return; }
        if (k === 'enter' && PART[it.id].text && e.target.tagName !== 'BUTTON') { e.preventDefault(); openText(); return; }
        var a = { arrowleft: [-1, 0], arrowright: [1, 0], arrowup: [0, -1], arrowdown: [0, 1] }[k];
        if (a && cat(it) !== 'base' && !(cat(it) === 'deck' && cat(get(it.on[0])) === 'column')) {
          e.preventDefault();
          var s = snapshot(), n = e.shiftKey ? 5 : 1;
          if (it.wall) { if (it.bendR) it.wall.a += a[0] * 2 * n; else it.wall.s += a[0] * n; it.wall.v -= a[1] * n; } else { it.x += a[0] * n; it.z += a[1] * n; it.auto = false; }
          settle(); sync(); commit(s);
        }
      }
      function light() { // the engine sets its own light at every tab change
        var K = S3.key;
        S3.renderer.shadowMap.enabled = K.castShadow = true;
        K.shadow.mapSize.set(2048, 2048); K.shadow.radius = 3;
        if (K.shadow.map) { K.shadow.map.dispose(); K.shadow.map = null; }
        S3.scene.traverse(function (o) {
          if (o.material) [].concat(o.material).forEach(function (m) { m.needsUpdate = true; });
          if (o.isAmbientLight) o.intensity = 0.06;
          if (o.isDirectionalLight) o.intensity = 0.1;
        });
        S3.hemi.intensity = 0.42; K.intensity = 0.66; S3.rim.intensity = 0.14;
      }
      var lastT = 0, shade = null, stowed = [];
      function onFrame() {
        if (!S3) return true;
        var now = performance.now(), dt = Math.min(0.033, (now - (lastT || now)) / 1000), body = document.getElementById('mm-body-build'), on = !body || !body.hidden;
        lastT = now;
        if (on !== tabOn || shade === null) {
          tabOn = on; shade = on;
          document.body.classList.toggle('tm-build', on);
          room3.visible = on; if (!on) { stowed.forEach(function (o) { o.visible = true; }); stowed = []; }
          ui.corner.hidden = !on; ui.hello.hidden = !on || !!base();
          if (!on) { closeText(); choose(0); hot = 0; }
          if (on) { S3.wantFrame = true; frameCamera(); }
        }
        if (!on) { ui.frame.hidden = ui.bar.hidden = ui.say2.hidden = true; return false; }
        if (S3.key.intensity !== 0.66) light();
        S3.scene.children.forEach(function (o) { if (o.visible && o !== room3 && !o.isLight && !o.isCamera) { o.visible = false; stowed.push(o); } }); // the engine's own model, plate and print marks
        advance();
        var busy = step(dt), cam = moveCamera(dt);
        if (!calm && !base()) { ui.ring.rotation.y += dt * 0.12; busy = true; }
        ui.lines.forEach(function (l, i) {
          var g = guides[i], P = l.geometry.attributes.position;
          l.visible = !!(g && g[4] && drag);
          if (!l.visible) return;
          var A = g[4], n = A.r !== undefined ? A.r : g[3] === 'x' ? A.hx : A.hz, q = g[3] === 'x' ? spin(n, 0, A.rot) : spin(0, n, A.rot);
          P.setXYZ(0, A.x - q[0], A.y + 0.4, A.z - q[1]); P.setXYZ(1, A.x + q[0], A.y + 0.4, A.z + q[1]); P.needsUpdate = true;
        });
        placeFrame();
        return busy || cam || !!drag || now < lastBusy;
      }
