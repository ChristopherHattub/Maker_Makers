      // ======================================================================================================
      // DRIVING: the course as one long line and the cars on it. A car has a place along the line (s), a place across it
      // (d, left is plus) and a height, so it can slide into the rails, jump off ramps and drive round the loop. No drawing here:
      // tools/racetrack/sweep.mjs races whole tracks without a screen. EDGE (track.js) is how far a car can go to the side: 20 mm with two lanes.
      // ======================================================================================================
      var STEP = 5, GRAV = 760, LINE_S = 88, PACE = 0.76; // PACE: the race runs a little slower than real time, or a toy track would be over in a blink
      var CAR_STATS = { comet: { top: 505, acc: 330, grip: 1060, steer: 3.4 }, bolt: { top: 480, acc: 400, grip: 940, steer: 3.1 }, dune: { top: 455, acc: 450, grip: 1160, steer: 3.3 } };

      function buildCourse(R) {
        var P = [], C = { props: [], gaps: [], n: 0, closed: R.closed, length: 0 }, last = null, s = 0;
        R.list.forEach(function (q) {
          var it = q.it, p = PIECES[it.id], back = q.from === 1, L, s0 = s, len;
          if (q.from > 1) L = [0, 75, 150].map(function (k) { return [75, q.from === 2 ? 75 - k : k - 75, ROAD_T, q.from === 2 ? -90 : 90, 0]; });
          else L = p.path;
          if (p.frames) {
            L = p.frames.map(function (f) { return [f[0], f[1], f[2], 0, 0, f[3], f[4], f[5]]; });
          }
          if (back) L = L.slice().reverse().map(function (f) { var g = f.slice(); g[3] += 180; g[4] = -g[4]; return g; });
          L.forEach(function (f) {
            var w = toWorld(it, f[0], f[1], f[2]), n = f.length > 5 ? turn(it.r, f[5], f[6]) : null, a = (f[3] + it.r * 90) * DEG;
            if (last) {
              var d = Math.hypot(w[0] - last.x, w[1] - last.y, w[2] - last.z);
              if (d < 0.01) return;
              s += d;
              a += Math.round((last.a - a) / TAU) * TAU;
            }
            last = { s: s, x: w[0], y: w[1], z: w[2], a: a, k: f[4], nx: n ? n[0] : 0, ny: n ? n[1] : 0, nz: n ? f[7] : 1, loop: n ? 1 : 0, u: it.u };
            P.push(last);
          });
          len = s - s0;
          if (p.gap) C.gaps.push({ a: s0 + (back ? len - p.gap[1] : p.gap[0]), b: s0 + (back ? len - p.gap[0] : p.gap[1]), z: it.z * LEVEL });
          (p.sock || []).forEach(function (k, i) {
            var o = q.from < 2 && it.props['r' + i], f = o && PROPS[o.id];
            if (f) C.props.push({ s: s0 + (back ? len - k[0] : k[0]), d: lanesOut(o) * (back ? -1 : 1), id: o.id, act: f.act, len: f.len, half: f.half || HW - 4, h: f.h, u: it.u, slot: 'r' + i, off: 0 });
          });
        });
        // even steps
        C.length = s; C.n = Math.max(2, Math.floor(s / STEP));
        C.step = s / C.n;
        ['x', 'y', 'z', 'a', 'k', 'nx', 'ny', 'nz', 'loop', 'c'].forEach(function (k) { C[k] = new Float32Array(C.n + 1); });
        var j = 0, i, t;
        for (i = 0; i <= C.n; i++) {
          var at = Math.min(s, i * C.step);
          while (j < P.length - 2 && P[j + 1].s < at) j++;
          var A = P[j], B = P[j + 1]; t = clamp((at - A.s) / (B.s - A.s || 1), 0, 1);
          ['x', 'y', 'z', 'a', 'k', 'nx', 'ny', 'nz'].forEach(function (k) { C[k][i] = A[k] + (B[k] - A[k]) * t; });
          C.loop[i] = A.loop && B.loop ? 1 : 0;
        }
        for (i = 0; i <= C.n; i++) { // bend, averaged over 30 mm
          var lo = i - 3, hi = i + 3, da;
          if (C.closed) da = C.a[(hi) % C.n] - C.a[(lo + C.n) % C.n] + ((hi >= C.n ? 1 : 0) + (lo < 0 ? 1 : 0)) * (C.a[C.n] - C.a[0]);
          else { lo = Math.max(0, lo); hi = Math.min(C.n, hi); da = C.a[hi] - C.a[lo]; }
          C.c[i] = C.loop[i] ? 0 : da / ((hi - lo) * C.step);
        }
        C.finish = C.closed ? LINE_S : s - 50;
        return C;
      }
      function wrapS(C, s) { return C.closed ? ((s % C.length) + C.length) % C.length : clamp(s, 0, C.length); }
      function gapS(C, a, b) { var d = a - b; if (C.closed) { d = ((d % C.length) + C.length * 1.5) % C.length - C.length / 2; } return d; } // from b to a, the short way
      function sampleAt(C, s, o) {
        var f = wrapS(C, s) / C.step, i = Math.min(C.n - 1, Math.floor(f)), t = f - i;
        o = o || {};
        o.x = C.x[i] + (C.x[i + 1] - C.x[i]) * t; o.y = C.y[i] + (C.y[i + 1] - C.y[i]) * t; o.z = C.z[i] + (C.z[i + 1] - C.z[i]) * t; o.a = C.a[i] + (C.a[i + 1] - C.a[i]) * t; o.k = C.k[i] + (C.k[i + 1] - C.k[i]) * t; o.c = C.c[i] + (C.c[i + 1] - C.c[i]) * t; o.loop = C.loop[i];
        o.nx = C.nx[i] + (C.nx[i + 1] - C.nx[i]) * t; o.ny = C.ny[i] + (C.ny[i + 1] - C.ny[i]) * t; o.nz = C.nz[i] + (C.nz[i + 1] - C.nz[i]) * t;
        o.tz = (C.z[i + 1] - C.z[i]) / C.step;
        return o;
      }
      function inGap(C, s) { s = wrapS(C, s); for (var i = 0; i < C.gaps.length; i++) if (s > C.gaps[i].a && s < C.gaps[i].b) return C.gaps[i]; return null; }
      var tmpA = {};
      function ground(C, s, d) { // height of the road surface, ramps and bumps included
        var o = sampleAt(C, s, tmpA), z = o.z - o.k * d, i, x, P;
        for (i = 0; i < C.props.length; i++) {
          P = C.props[i];
          if (P.act !== 'ramp' && P.act !== 'bumps') continue;
          x = gapS(C, wrapS(C, s), P.s);
          if (Math.abs(x) > P.len / 2) continue;
          if (P.act === 'bumps') z += 2.4 * Math.abs(Math.sin((x / P.len + 0.5) * PI * 3));
          else for (var k = 1; k < P.h.length; k++) if (x >= P.h[k - 1][0] && x <= P.h[k][0]) { z += P.h[k - 1][1] + (P.h[k][1] - P.h[k - 1][1]) * (x - P.h[k - 1][0]) / (P.h[k][0] - P.h[k - 1][0]); break; }
        }
        return z;
      }
      function newCar(C, id, s, d, skill) {
        return { id: id, st: CAR_STATS[id], s: s, d: d, v: 0, psi: 0, steer: 0, y: ground(C, s, d), vy: 0, air: false, run: 0, lap: 0, nitro: 0.5, boost: 0, spin: 0, sink: 0, stars: 0, skill: skill || 0, mood: 0, ev: [], pitch: 0, spun: 0, laps: [], t: 0, lapT: 0, slide: 0 };
      }
      // One step of one car. w: { gas, brake, steer (-1 right .. 1 left), nitro }. What happened is added to car.ev.
      function drive(C, c, w, dt) {
        var o = sampleAt(C, c.s, {}), S = c.st, top = S.top * (1 + c.skill), loop = o.loop, P, i;
        c.t += dt; c.lapT += dt;
        if (c.sink > 0) { // in the shark pool: wait, then back on the road before the jump
          c.sink -= dt; c.y -= 26 * dt;
          if (c.sink <= 0) { var g0 = c.pool; c.s = wrapS(C, g0.a - 330); c.run -= gapS(C, c.at, c.s); if (!C.closed) c.s = Math.max(20, g0.a - 330); c.d = 0; c.psi = 0; c.v = 400; c.y = ground(C, c.s, 0); c.vy = 0; c.air = false; c.safe = 1; c.ev.push('back'); }
          return;
        }
        if (w.nitro && c.nitro > 0.05 && c.spin <= 0) { c.nitro = Math.max(0, c.nitro - dt * 0.55); c.boost = Math.max(c.boost, 0.12); c.ev.push('nitro'); } else c.nitro = Math.min(1, c.nitro + dt * 0.05);
        if (c.boost > 0) { c.boost -= dt; top *= 1.34; }
        // speed
        if (!c.air) {
          if (w.brake) c.v -= (c.v > 0 ? 780 : 180) * dt;
          else if (w.gas && c.spin <= 0) { if (c.v < top) c.v = Math.min(top, c.v + (S.acc * (c.boost > 0 ? 2.6 : 1) * (1.12 - c.v / top)) * dt); } else c.v -= Math.min(c.v, 130 * dt);
          c.v -= GRAV * o.tz * (loop ? 0.28 : 0.34) * dt;
          if (c.v > top) c.v -= Math.min(c.v - top, 420 * dt);
        }
        if (loop) c.v = Math.max(c.v, 250);
        c.v = clamp(c.v, w.brake ? -90 : 0, 760);
        // steering: the car follows most of the bend by itself, the driver does the rest
        c.steer += (clamp(w.steer || 0, -1, 1) - c.steer) * Math.min(1, dt * 11);
        var grip = S.grip + Math.abs(o.k) * 1500, bend = o.c, lat = c.v * c.v * bend, speed = Math.min(1, Math.abs(c.v) / 130);
        if (c.spin > 0) { c.spin -= dt; c.spun += dt * 11; c.v *= Math.exp(-1.3 * dt); if (c.spin <= 0) c.spun = 0; }
        if (!c.air || loop) {
          var turnRate = c.spin > 0 ? 0 : c.steer * S.steer * speed * (loop ? 0.5 : 1);
          c.psi += (turnRate - bend * c.v * 0.36 - c.psi * (Math.abs(c.steer) < 0.1 ? 4.2 : 2.6)) * dt;
        }
        c.psi = clamp(c.psi, -0.75, 0.75);
        var ds = c.v * Math.cos(c.psi) / clamp(1 - bend * c.d, 0.55, 1.6) * dt, dd = c.v * Math.sin(c.psi) * dt, over = Math.abs(lat) - grip;
        c.slide = 0;
        if (over > 0 && !c.air) { dd -= Math.sign(lat) * Math.min(over * 0.2, 130) * dt; c.v -= Math.min(over * 0.3, 260) * dt; c.slide = Math.min(1, over / 700); }
        c.d += dd;
        if (Math.abs(c.d) > EDGE) { // the rail
          var side = Math.sign(c.d), hit = Math.max(0, c.v * Math.sin(c.psi) * side);
          c.d = side * EDGE;
          if (hit > 34) { c.ev.push('rail'); c.v -= hit * 0.45; }
          c.v *= Math.exp(-0.75 * dt); c.psi = c.psi * side > 0 ? -c.psi * 0.22 : c.psi; c.rub = 1;
        } else c.rub = 0;
        // props on the road
        if (c.y - o.z < 16 && !loop) for (i = 0; i < C.props.length; i++) {
          P = C.props[i];
          var x = gapS(C, wrapS(C, c.s), P.s), side2 = c.d - P.d;
          if (P.off > 0 || Math.abs(x) > P.len / 2 + 22) continue;
          if (P.act === 'boost') { if (Math.abs(x) < 26 && !c.air) { if (c.boost < 0.5) c.ev.push('boost'); c.boost = 1; c.v = Math.max(c.v, S.top * 0.9); } } else if (P.act === 'bumps') { if (Math.abs(x) < P.len / 2 && !c.air) c.v -= Math.max(0, c.v - 260) * 1.3 * dt; } else if (P.act === 'oil') { if (Math.abs(x) < P.len / 2 + 8 && Math.abs(side2) < P.half + 6 && c.spin <= 0 && !c.air && c.oil !== P) { c.spin = 0.75; c.oil = P; c.ev.push('oil'); } } else if (P.act === 'star') { if (Math.abs(side2) < P.half + 14) { P.off = 5; c.nitro = 1; c.stars++; c.ev.push('star'); } } else if (P.act === 'knock') { if (Math.abs(side2) < P.half + 11) { P.off = 7; P.hit = { v: c.v, side: Math.sign(-side2) || 1 }; c.v *= 0.86; c.ev.push('knock'); } } else if (P.act === 'block') {
            if (Math.abs(side2) < P.half + 8) {
              var dir = side2 >= 0 ? 1 : -1;
              if (Math.abs(P.d + dir * (P.half + 8)) > EDGE) dir = -dir; // no room between it and the rail
              if (x < 0 && c.v > 150) { c.ev.push('crash'); c.v *= 0.3; }
              c.d += dir * 120 * dt; c.v = Math.min(c.v, 190); c.psi *= 0.8;
            }
          }
        }
        if (c.oil && Math.abs(gapS(C, wrapS(C, c.s), c.oil.s)) > 60) c.oil = null;
        // forward
        var was = c.s, z0 = c.y;
        if (!C.closed) { if (c.s + ds > C.length - 28) { ds = Math.max(0, C.length - 28 - c.s); c.v *= 0.5; } if (c.s + ds < 16) ds = Math.max(0, 16 - c.s); }
        c.s = wrapS(C, c.s + ds); c.run += ds;
        // up and down
        var hole = inGap(C, c.s), z1 = hole ? -1e4 : ground(C, c.s, c.d), o2 = sampleAt(C, c.s, {});
        if (o2.loop) { c.y = o2.z; c.vy = 0; c.air = false; } else {
          c.vy -= GRAV * dt; c.y += c.vy * dt;
          if (hole && c.y < hole.z + 7) { c.sink = 1.1; c.pool = hole; c.at = c.s; c.y = hole.z + 6; c.ev.push('splash'); return; }
          if (!hole && inGap(C, was) && c.y < z1 - 9) { c.sink = 1.1; c.pool = inGap(C, was); c.at = c.s; c.ev.push('splash'); return; }
          if (c.y <= z1 + (c.air ? 0 : 0.7)) { // on the road; its slope is the car's own climb
            if (c.air) { if (c.vy < -130) c.ev.push('land'); c.air = false; c.vy = 0; } else c.vy = clamp((z1 - z0) / dt, -400, 260);
            c.y = z1;
          } else if (!c.air) { c.air = true; c.airT = 0; }
        }
        if (c.air) { c.airT += dt; if (c.airT > 0.22 && c.airT - dt <= 0.22) c.ev.push('jump'); }
        // laps
        var goal = C.finish, a = gapS(C, was, goal), b = gapS(C, c.s, goal);
        if (a < 0 && b >= 0 && ds > 0 && c.run > (C.closed ? 0 : 100)) {
          if (!C.closed || c.lap > 0) { c.laps.push(c.lapT); }
          c.lap++; c.lapT = 0; c.ev.push('lap');
        }
      }
      function beside(d, room, c) { // a line past something at d: the nearer side with enough road, or as far off as the road allows
        var a = d - room, b = d + room, okA = a >= -EDGE, okB = b <= EDGE;
        if (okA && okB) return Math.abs(c.d - a) < Math.abs(c.d - b) ? a : b;
        return okA ? a : okB ? b : (d > 1 || (d >= -1 && c.mood > 0.5) ? -0.9 : 0.9) * EDGE;
      }
      // The other drivers: slow down for bends, keep off the oil and the barrels, fetch stars.
      function think(C, c, field, dt, pace) {
        var v2 = 1e9, i, d, k, want = c.lane === undefined ? (c.lane = c.d) : c.lane, w = { gas: true, brake: false, steer: 0, nitro: false };
        for (d = 10; d < 330; d += 22) {
          k = Math.abs(sampleAt(C, c.s + d, tmpA).c);
          var lim = k > 0.0015 ? Math.sqrt((c.st.grip * 1.12 + Math.abs(tmpA.k) * 1500) / k) : 1e4;
          v2 = Math.min(v2, Math.sqrt(lim * lim + 2 * 560 * Math.max(0, d - 20)));
        }
        if (c.v > v2 * 1.06) { w.gas = false; w.brake = c.v > v2 * 1.16; }
        C.gaps.forEach(function (g) { var x = gapS(C, g.a, wrapS(C, c.s)); if (x > 0 && x < 420) { w.gas = true; w.brake = false; w.nitro = c.v < 440; } });
        for (i = 0; i < C.props.length; i++) {
          var P = C.props[i], x2 = gapS(C, P.s, wrapS(C, c.s));
          if (P.off > 0 || x2 < 0 || x2 > 240) continue;
          if (P.act === 'star') want = P.d; else if (P.act === 'oil' || P.act === 'knock' || P.act === 'block') { if (Math.abs(want - P.d) < P.half + 14) want = beside(P.d, P.half + 16, c); }
        }
        field.forEach(function (o) { var x = gapS(C, o.s, wrapS(C, c.s)); if (o !== c && x > 0 && x < 90 && Math.abs(o.d - want) < 20) want = beside(o.d, 28, c); });
        c.aim = c.aim === undefined ? c.d : c.aim + (want - c.aim) * Math.min(1, dt * 3);
        var bend = sampleAt(C, c.s + 12, tmpA).c;
        w.steer = clamp((c.aim - c.d) * 0.055 - c.psi * 1.6 + bend * c.v * 0.36 / c.st.steer, -1, 1);
        if (Math.random() < dt * 0.12) c.lane = (Math.random() * 1.5 - 0.75) * EDGE;
        if (c.nitro > 0.9 && v2 > 520 && Math.random() < dt * 0.6) c.push = 0.8;
        if (c.push > 0) { c.push -= dt; w.nitro = true; }
        c.skill = pace;
        return w;
      }
      function bumpCars(C, field, dt) {
        if (opt.lanes === 1) return; // no room to pass: the cars drive through each other
        for (var i = 0; i < field.length; i++) for (var j = i + 1; j < field.length; j++) {
          var a = field[i], b = field[j], x = gapS(C, a.s, b.s), y = a.d - b.d;
          if (a.sink > 0 || b.sink > 0 || Math.abs(x) > 44 || Math.abs(y) > 23 || Math.abs(a.y - b.y) > 16) continue;
          var side = y >= 0 ? 1 : -1, push = 110 * dt;
          a.d = clamp(a.d + side * push, -EDGE, EDGE); b.d = clamp(b.d - side * push, -EDGE, EDGE);
          var f = x > 0 ? a : b, r = x > 0 ? b : a;
          if (r.v > f.v && Math.abs(x) > 24) { var m = (r.v - f.v) * Math.min(1, 9 * dt); r.v -= m; f.v += m * 0.8; if (m > 9) r.ev.push('bump'); }
        }
      }
