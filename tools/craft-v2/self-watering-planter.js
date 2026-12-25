      // =======================================================================
      // Self-Watering Planter (source: tools/craft-v2/self-watering-planter.js): a water pot, a planting insert that hangs in it on a wick and a saucer,
      // printed in place, with faces, ears and painted pictures from the pottery (friends.js).
      // =======================================================================
      var OUTLINES = ['Tapered', 'Straight', 'Bowl', 'Tulip', 'Urn', 'Barrel', 'Hourglass'], PLANS = ['Round', 'Square', 'Hexagon', 'Octagon', 'Triangle', 'Flower'];
      var WALLS = ['Smooth', 'Ribbed', 'Scalloped', 'Twisted', 'Rings', 'Waves', 'Diamonds', 'Pleated'], KITS = ['All in one, in place', 'Only the saucer', 'Only the pot', 'Only the insert'];
      // The mechanism: every part is a closed loop turned around the axis and scaled by the plan shape. Its gaps and slopes are worked out together.
      var Mechanism = (function () {
        var SEG = 120;               // columns around the pot; a multiple of 3, 4, 6 and 8 so every plan shape lands on grid lines
        var SLOPE = 1;               // steepest overhang, 45 degrees from vertical: radius grows at most 1 mm per mm of height
        var COS = [], SIN = [];
        (function () { for (var j = 0; j < SEG; j++) { COS.push(Math.cos(j / SEG * TAU)); SIN.push(Math.sin(j / SEG * TAU)); } })();

        function smoothstep(e0, e1, x) { var t = clamp((x - e0) / (e1 - e0), 0, 1); return t * t * (3 - 2 * t); }
        function linspace(a, b, n) {
          var o = [], i;
          for (i = 0; i < n; i++) o.push(n === 1 ? a : a + (b - a) * i / (n - 1));
          return o;
        }
        function positive(x, m) { return ((x % m) + m) % m; }

        // Flip a closed shell inside out when its signed volume is negative.
        function orient(pos) {
          var v = 0, i, t, s;
          for (i = 0; i < pos.length; i += 9) {
            v += pos[i] * (pos[i + 4] * pos[i + 8] - pos[i + 5] * pos[i + 7])
               - pos[i + 1] * (pos[i + 3] * pos[i + 8] - pos[i + 5] * pos[i + 6])
               + pos[i + 2] * (pos[i + 3] * pos[i + 7] - pos[i + 4] * pos[i + 6]);
          }
          if (v < 0) {
            for (i = 0; i < pos.length; i += 9) {
              for (t = 0; t < 3; t++) { s = pos[i + 3 + t]; pos[i + 3 + t] = pos[i + 6 + t]; pos[i + 6 + t] = s; }
            }
          }
          return pos;
        }

        // Plan shapes: rho[j] scales every ring so the pot is round, square, hexagonal ...
        // Largest value is 1 (the corner radius); the smallest (apo) is the flat. Widths are measured across flats.
        var rhoCache = {};
        function planRho(kind, soft) {
          var key = kind + ':' + soft.toFixed(2);
          if (rhoCache[key]) return rhoCache[key];
          var rho = new Float32Array(SEG), j, k, n, p, s, th, mx = 0, mn = 1e9;
          var NS = [0, 4, 6, 8, 3, 6];
          n = NS[kind];
          p = 8 + (1 - soft) * 56;
          for (j = 0; j < SEG; j++) {
            th = j / SEG * TAU;
            if (kind === 0) rho[j] = 1;
            else if (kind === 5) rho[j] = 1 + (0.06 + 0.1 * (1 - soft)) * Math.cos(n * th);
            else {
              s = 0;
              for (k = 0; k < n; k++) s += Math.pow(Math.max(0, Math.cos(th - k / n * TAU)), p);
              rho[j] = Math.pow(s, -1 / p);
            }
            mx = Math.max(mx, rho[j]);
          }
          for (j = 0; j < SEG; j++) { rho[j] /= mx; mn = Math.min(mn, rho[j]); }
          rho.apo = mn;
          rhoCache[key] = rho;
          return rho;
        }

        // Outline of the pot: shape(t) is 0..1 around the foot width bw, t is height 0..1.
        function outlineAt(kind, t, bw) {
          var k = 1 - bw;
          t = clamp(t, 0, 1); // rounding can put the top row just above 1, and the root of a negative number is NaN
          switch (kind) {
            case 0: return bw + k * t;
            case 1: return 1;
            case 2: return bw + k * Math.sin(t * Math.PI / 2);
            case 3: return bw + k * Math.pow(t, 2.2);
            case 4: return bw + k * Math.sin(Math.PI * Math.pow(t, 0.8));
            case 5: return bw + k * Math.pow(Math.sin(Math.PI * t), 0.6);
            default: return bw + k * Math.pow(Math.abs(2 * t - 1), 1.6);
          }
        }
        // Wall pattern 0..1 (0 = plain wall, 1 = fully raised). The pattern only ever adds to the wall.
        function wallPat(style, n, th, y, H, tw, kd) {
          var u;
          switch (style) {
            case 1: return 0.5 + 0.5 * Math.cos(n * th);
            case 2: return Math.pow(Math.abs(Math.sin(n * th / 2)), 0.8);
            case 3: return 0.5 + 0.5 * Math.cos(n * th + tw * y / H);
            case 4: return 0.5 + 0.5 * Math.cos(TAU * Math.max(3, Math.round(n / 2)) * y / H);
            case 5: return 0.5 + 0.5 * Math.cos(n * th + 2.5 * Math.sin(TAU * 2 * y / H));
            case 6: return 0.5 + 0.5 * Math.cos(n * th + kd * y) * Math.cos(n * th - kd * y);
            case 7: u = positive(n * th / TAU, 1); return 1 - Math.abs(2 * u - 1);
            default: return 0;
          }
        }

        // Loop solid: a closed cross-section loop [{ y, r }] (r is a number, or one value per column) turned around the Y axis.
        // Points with r = 0 are poles. opt.hole cuts a diamond window through two walls of the loop (see below).
        function loopSolid(pts, rho, opt) {
          var P = pts.length, V = new Float32Array(P * SEG * 3), pole = [], p, j, r, rr, o, tris = [], q, key;
          for (p = 0; p < P; p++) {
            pole[p] = typeof pts[p].r === 'number' && pts[p].r < 1e-6;
            for (j = 0; j < SEG; j++) {
              r = typeof pts[p].r === 'number' ? pts[p].r : pts[p].r[j];
              rr = r * rho[j];
              o = (p * SEG + j) * 3;
              V[o] = rr * COS[j]; V[o + 1] = pts[p].y; V[o + 2] = rr * SIN[j];
            }
          }
          function id(pp, jj) { return pp * SEG + ((jj % SEG) + SEG) % SEG; }
          var diag = {}, skip = {};
          function mark(s, jj, d, t) { var k = s + ',' + ((jj % SEG) + SEG) % SEG; diag[k] = d; skip[k] = t; }
          var hole = opt && opt.hole;
          if (hole) {
            [hole.mo, hole.mi].forEach(function (m) {
              mark(m - 1, hole.j - 1, 2, 1); mark(m - 1, hole.j, 1, 1); mark(m, hole.j - 1, 1, 0); mark(m, hole.j, 2, 0);
            });
          }
          for (p = 0; p < P; p++) {
            q = (p + 1) % P;
            for (j = 0; j < SEG; j++) {
              if (pole[p] && pole[q]) continue;
              var a = id(p, j), b = id(p, j + 1), c = id(q, j + 1), d = id(q, j);
              key = p + ',' + j;
              var dg = diag[key] || 1, sk = skip[key] == null ? -1 : skip[key];
              if (pole[p]) { if (sk !== 1) tris.push(a, c, d); continue; }
              if (pole[q]) { if (sk !== 0) tris.push(a, b, c); continue; }
              if (dg === 1) { if (sk !== 0) tris.push(a, b, c); if (sk !== 1) tris.push(a, c, d); }
              else { if (sk !== 0) tris.push(a, b, d); if (sk !== 1) tris.push(b, c, d); }
            }
          }
          if (hole) {
            // Four tunnel walls from the outer diamond to the inner one. The inner ring order runs the other way,
            // so the outer vertex N meets the inner vertex S and the other way round.
            var dir = {}, i;
            for (i = 0; i < tris.length; i += 3) {
              dir[tris[i] + '>' + tris[i + 1]] = 1; dir[tris[i + 1] + '>' + tris[i + 2]] = 1; dir[tris[i + 2] + '>' + tris[i]] = 1;
            }
            var oN = id(hole.mo - 1, hole.j), oE = id(hole.mo, hole.j + 1), oS = id(hole.mo + 1, hole.j), oW = id(hole.mo, hole.j - 1);
            var iN = id(hole.mi + 1, hole.j), iE = id(hole.mi, hole.j + 1), iS = id(hole.mi - 1, hole.j), iW = id(hole.mi, hole.j - 1);
            var ring = [[oN, iN], [oE, iE], [oS, iS], [oW, iW]];
            for (i = 0; i < 4; i++) {
              var X = ring[i], Y = ring[(i + 1) % 4];
              if (dir[X[0] + '>' + Y[0]]) tris.push(Y[0], X[0], X[1], Y[0], X[1], Y[1]);
              else tris.push(X[0], Y[0], Y[1], X[0], Y[1], X[1]);
            }
          }
          var out = new Float32Array(tris.length * 3), k;
          for (k = 0; k < tris.length; k++) {
            out[k * 3] = V[tris[k] * 3]; out[k * 3 + 1] = V[tris[k] * 3 + 1]; out[k * 3 + 2] = V[tris[k] * 3 + 2];
          }
          return orient(out);
        }

        // Derived geometry shared by the three parts. Pot coordinates: y = 0 is the lowest point of the pot.
        function derive(p, tune) {
          var d = { p: p, tune: tune };
          var rho = planRho(Math.round(p.plan), p.soft / 100);
          var apo = rho.apo;
          function h(x) { return x / apo; }       // a thickness measured on a flat, as a radius change
          d.rho = rho; d.h = h;
          var H = p.height, wall = p.wall, gv = p.clear;
          d.H = H; d.gv = gv;
          var rw = p.wick / 2;
          var rc = rw + h(wall) * Math.SQRT2;                  // insert tip outer radius
          var space = Math.max(p.space, 5.5);
          var hW = h(space);                                   // water space on the flats
          var rf = rc + hW - gv;                               // pot floor radius under the insert tip
          var yf = wall + tune.dy;                             // pot floor thickness (nudged by tune, see build)
          var r0 = rf + h(wall) * Math.SQRT2 - yf;             // flat tip of the pot's cone bottom
          d.rw = rw; d.rc = rc; d.rf = rf; d.yf = yf; d.r0 = r0; d.hW = hW;
          // sample heights; one ring sits exactly at the overflow hole and its neighbours one cell either side
          var step = Math.max(1.3, H / 62);
          // outer base radius with the 45 degree limit, evaluated on a fine list first to find the radius at the hole height
          function baseOn(ysList) {
            var R = new Float32Array(ysList.length), k, pr, bw = p.foot / 100, Rmax = p.width / 2 / apo;
            for (k = 0; k < ysList.length; k++) {
              pr = Math.max(r0 + 4, Rmax * outlineAt(Math.round(p.outline), ysList[k] / H, bw));
              R[k] = k === 0 ? r0 : Math.min(pr, R[k - 1] + (ysList[k] - ysList[k - 1]) * SLOPE);
            }
            // the wall may not narrow faster than 45 degrees going up faster than 0.6 mm per mm either, so the collar under the rim can always be a 45 degree slope
            for (k = ysList.length - 2; k > 0; k--) R[k] = Math.min(R[k], R[k + 1] + (ysList[k + 1] - ysList[k]) * 0.6);
            return R;
          }
          var fine = linspace(0, H, 300), Rfine = baseOn(fine);
          var yoWant = yf + p.level;
          var collarBottom = H - 28;
          var k0 = 0;
          while (k0 < fine.length - 1 && fine[k0] < yoWant) k0++;
          var Ro = Rfine[k0];
          var dcell = clamp(0.85 * TAU * Ro * rho[0] / SEG, 2, 6);   // a little steeper than 45 degrees so the roof of the hole prints clean
          var yo = clamp(yoWant, yf + dcell + 1, collarBottom - dcell - 1.5);
          d.yo = yo; d.dcell = dcell;
          var n1 = Math.max(3, Math.ceil((yo - dcell) / step) + 1);
          var n2 = Math.max(3, Math.ceil((H - (yo + dcell)) / step) + 1);
          var ys = linspace(0, yo - dcell, n1).concat([yo]).concat(linspace(yo + dcell, H, n2));
          d.ys = ys; d.i0 = n1;
          d.Rb = baseOn(ys);
          var K = ys.length, k;
          // where the pot leaves its 45 degree base cone: the saucer ridge sits there
          d.kc = K - 1;
          for (k = 1; k < K; k++) { if (d.Rb[k] < r0 + ys[k] - 0.05) { d.kc = k - 1; break; } }
          d.yc = ys[d.kc]; d.Rr = d.Rb[d.kc];
          // inner wall limit
          d.Rw = new Float32Array(K);
          for (k = 0; k < K; k++) {
            var ka = Math.max(0, k - 1), kb = Math.min(K - 1, k + 1);
            var sl = clamp((d.Rb[kb] - d.Rb[ka]) / Math.max(1e-6, ys[kb] - ys[ka]), -1, 1);
            d.Rw[k] = d.Rb[k] - h(wall) * Math.sqrt(1 + sl * sl);
          }
          // collar and seat at the top
          var wr = 1.4;                                        // rim width
          d.ropen = d.Rb[K - 1] - h(wr);
          d.seatH = 5;
          d.rneck = d.ropen - d.seatH;
          d.ys0 = H - d.seatH;                                 // seat starts
          d.yn = d.ys0 - 1;                                    // neck bottom
          // the collar underside leans out at 45 degrees from the neck until it meets the wall
          d.kCol = 0; d.yCol = d.yn - 22; d.rCol = d.Rw[0];
          for (k = K - 1; k >= 0; k--) {
            if (ys[k] >= d.yn) continue;
            var u = d.rneck + (d.yn - ys[k]);
            if (u >= d.Rw[k] - 0.05 || d.yn - ys[k] > 22) { d.kCol = k; d.yCol = ys[k]; d.rCol = Math.min(u, d.Rw[k]); break; }
          }
          d.depth = p.depth;
          d.rmaxAll = 0;
          return d;
        }

        // The pot (the water reservoir)
        function buildPot(d) {
          var p = d.p, ys = d.ys, K = ys.length, H = d.H, rho = d.rho, pts = [], k, j;
          var style = Math.round(p.style), n = Math.round(p.count), tw = p.twist * Math.PI / 180;
          var depth = style === 0 ? 0 : p.depth, kd = n / Math.max(30, p.width / 2);
          // outer rings with the wall pattern, kept inside the 45 degree limit in every column
          var outer = [];
          for (k = 0; k < K; k++) outer.push(new Float32Array(SEG));
          for (j = 0; j < SEG; j++) {
            var th = j / SEG * TAU;
            for (k = 0; k < K; k++) {
              var fade = smoothstep(d.yc, d.yc + 8, ys[k]);
              var v = d.Rb[k] + depth * wallPat(style, n, th, ys[k], H, tw, kd) * fade;
              if (k > 0) v = Math.min(v, outer[k - 1][j] + (ys[k] - ys[k - 1]) * SLOPE);
              outer[k][j] = v;
              if (v > d.rmaxAll) d.rmaxAll = v;
            }
          }
          d.outer = outer;
          pts.push({ y: 0, r: 0 });
          for (k = 0; k < K; k++) pts.push({ y: ys[k], r: outer[k] });
          var moOuter = 1 + d.i0;
          // inner side, top to bottom: rim, seat, neck, collar underside, wall, base cone, floor
          pts.push({ y: H, r: d.ropen });
          pts.push({ y: d.ys0, r: d.rneck });
          pts.push({ y: d.yn, r: d.rneck });
          pts.push({ y: d.yCol, r: d.rCol });
          var miInner = -1;
          for (k = d.kCol - 1; k >= 0; k--) {
            if (ys[k] <= d.yf + 0.3) break;
            var ri = Math.min(d.rf + (ys[k] - d.yf), d.Rw[k]);
            if (k === d.i0) miInner = pts.length;
            pts.push({ y: ys[k], r: ri });
          }
          pts.push({ y: d.yf, r: d.rf });
          pts.push({ y: d.yf, r: 0 });
          return loopSolid(pts, rho, { hole: { mo: moOuter, mi: miInner, j: 0 } });
        }

        // The planting insert: a funnel that hangs on a 45 degree seat in the pot, with a wick hole at the bottom
        function buildInsert(d) {
          var p = d.p, rho = d.rho, h = d.h, H = d.H, gv = d.gv, wall = p.wall, j, k;
          var y0 = d.yf + gv, top = H + p.lip;
          var ys = linspace(y0, top, Math.max(24, Math.round((top - y0) / 2.2)));
          [d.ys0 - 6, d.ys0, d.yn, H].forEach(function (yy) { if (yy > y0 + 1 && yy < top - 1) ys.push(yy); });
          ys.sort(function (a, b) { return a - b; });
          var K = ys.length, margin = 1;
          // the body may never be wider than the pot's neck or its wall minus the water space, looking from the top down
          var target = new Float32Array(K), run = 1e9;
          function potWall(y) {                      // pot inner wall limit at height y, interpolated
            var kk = 0, ysP = d.ys, KP = ysP.length;
            while (kk < KP - 2 && ysP[kk + 1] < y) kk++;
            var t = clamp((y - ysP[kk]) / Math.max(1e-6, ysP[kk + 1] - ysP[kk]), 0, 1);
            return d.Rw[kk] * (1 - t) + d.Rw[kk + 1] * t;
          }
          for (k = K - 1; k >= 0; k--) {
            var tv = potWall(ys[k]) - d.hW;
            if (ys[k] > d.yCol) tv = Math.min(tv, d.rneck - margin);
            if (ys[k] > H) tv = p.friend ? d.ropen - gv : run; // with ears on the pot the insert goes straight up inside them
            run = Math.min(run, tv);
            target[k] = Math.max(run, d.rc + 1);
          }
          var body = new Float32Array(K), flare = new Float32Array(K);
          for (k = 0; k < K; k++) {
            body[k] = Math.min(d.rc + (ys[k] - y0), target[k]);
            flare[k] = d.rneck + (Math.min(ys[k], H) - d.ys0) - gv;
          }
          // fill window: the flare is cut away over an arc so water can be poured straight into the reservoir
          var half = p.window * Math.PI / 360, win = new Float32Array(SEG);
          for (j = 0; j < SEG; j++) {
            var dth = Math.abs(((j / SEG * TAU - Math.PI) + 3 * Math.PI) % TAU - Math.PI);
            win[j] = p.window <= 0 ? 0 : 1 - smoothstep(half, half + 0.18, dth);
          }
          var outer = [], inner = [];
          for (k = 0; k < K; k++) { outer.push(new Float32Array(SEG)); inner.push(new Float32Array(SEG)); }
          for (j = 0; j < SEG; j++) {
            for (k = 0; k < K; k++) {
              var fl = Math.max(0, flare[k] - body[k]);
              outer[k][j] = body[k] + fl * (1 - win[j]);
              if (k > 0) outer[k][j] = Math.min(outer[k][j], outer[k - 1][j] + (ys[k] - ys[k - 1]) * SLOPE);
            }
            for (k = 0; k < K; k++) {
              var ka = Math.max(0, k - 1), kb = Math.min(K - 1, k + 1);
              var sl = clamp((outer[kb][j] - outer[ka][j]) / Math.max(1e-6, ys[kb] - ys[ka]), -1, 1);
              if (p.friend && ys[k] > d.ys0) sl = 1; // no step inside the straight lip
              var cone = d.rw + Math.max(0, ys[k] - y0 - 3);
              inner[k][j] = Math.max(d.rw, Math.min(cone, outer[k][j] - h(wall) * Math.sqrt(1 + sl * sl)));
            }
          }
          var pts = [];
          for (k = 0; k < K; k++) pts.push({ y: ys[k], r: outer[k] });
          for (k = K - 1; k >= 0; k--) pts.push({ y: ys[k], r: inner[k] });
          return loopSolid(pts, rho, null);
        }

        // The saucer: a pedestal with a 45 degree seat for the pot and a moat around it that catches the overflow
        function buildSaucer(d) {
          var p = d.p, h = d.h, ys0 = d.tune.ys0, ym = ys0;
          var Rs = d.rmaxAll + h(p.margin), rimW = h(2.4), ridgeW = h(2), ch = 0.8;
          var yRidge = ys0 + d.yc, Hs = ym + p.sdepth;
          Rs = Math.max(Rs, d.Rr + ridgeW + rimW + h(8));
          var pts = [
            { y: 0, r: 0 }, { y: 0, r: Rs - ch }, { y: ch, r: Rs }, { y: Hs, r: Rs }, { y: Hs, r: Rs - rimW },
            { y: ym, r: Rs - rimW }, { y: ym, r: d.Rr + ridgeW }, { y: yRidge, r: d.Rr + ridgeW }, { y: yRidge, r: d.Rr },
            { y: ys0, r: d.r0 }, { y: ys0, r: 0 }
          ];
          return loopSolid(pts, d.rho, null);
        }

        // A small eight-sided post, used for the snap-off tacks.
        function post(cx, cz, ya, yb, r) {
          var o = [], i, a, b, A, B, N = 8;
          function ring(y, i2) { var t = i2 / N * TAU; return [cx + r * Math.cos(t), y, cz + r * Math.sin(t)]; }
          for (i = 0; i < N; i++) {
            A = ring(ya, i); B = ring(ya, i + 1); a = ring(yb, i); b = ring(yb, i + 1);
            o.push(A[0], A[1], A[2], B[0], B[1], B[2], b[0], b[1], b[2], A[0], A[1], A[2], b[0], b[1], b[2], a[0], a[1], a[2]);
            o.push(cx, ya, cz, B[0], B[1], B[2], A[0], A[1], A[2]);
            o.push(cx, yb, cz, a[0], a[1], a[2], b[0], b[1], b[2]);
          }
          return new Float32Array(o);
        }
        function concat(list) {
          var n = 0, i, out, at = 0;
          for (i = 0; i < list.length; i++) n += list[i].length;
          out = new Float32Array(n);
          for (i = 0; i < list.length; i++) { out.set(list[i], at); at += list[i].length; }
          return out;
        }

        function shift(pos, dy) { for (var i = 1; i < pos.length; i += 3) pos[i] += dy; return pos; }

        function assemble(p, tune) {
          var d = derive(p, tune);
          var pot = buildPot(d);                      // fills d.rmaxAll
          var insert = buildInsert(d);
          var saucer = buildSaucer(d);
          var off = tune.ys0 + d.gv;                  // the pot's lowest point floats one clearance above the saucer pit
          shift(pot, off); shift(insert, off);
          var out = [
            { name: 'saucer', positions: saucer },
            { name: 'pot', positions: pot },
            { name: 'insert', positions: insert }
          ];
          if (Math.round(p.kit) === 0) {
            // Snap-off tacks: thin posts that hold the first layer of the pot and of the insert steady while they print
            // over the clearance. One twist of the pot breaks them.
            var t = [], j, k, rr;
            for (k = 0; k < 6; k++) {
              j = k * SEG / 6; rr = 0.6 * d.r0 * d.rho[j];
              t.push(post(rr * COS[j], rr * SIN[j], tune.ys0 - 0.8, off + 0.8, 0.9));
            }
            for (k = 0; k < 4; k++) {
              j = SEG / 8 + k * SEG / 4; rr = (d.rw + d.rc) / 2 * d.rho[j];
              t.push(post(rr * COS[j], rr * SIN[j], d.yf + off - 0.8, d.yf + off + d.gv + 0.8, 0.8));
            }
            out.push({ name: 'tacks', positions: concat(t) });
          }
          out.d = d; out.off = off;
          return out;
        }

        // The print check slices the model into layers about 0.5 to 1 mm tall. A 0.4 mm clearance can fall exactly on
        // one of those layers and read as a flat overhang, or fall between two and read as solid. The saucer pit height and
        // the pot floor thickness each have a little slack (about a millimetre), so pick the pair that keeps both
        // clearances between layers. It changes nothing a slicer sees by more than a few tenths of a millimetre.
        function spanOf(list) {
          var lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9], e, i, k, a;
          for (e = 0; e < list.length; e++) {
            a = list[e].positions;
            for (i = 0; i < a.length; i += 3) for (k = 0; k < 3; k++) { if (a[i + k] < lo[k]) lo[k] = a[i + k]; if (a[i + k] > hi[k]) hi[k] = a[i + k]; }
          }
          return [hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]];
        }
        function pickTune(cell, gv, wall) {
          var best = { ys0: 3, dy: 0 }, bestScore = -1e9, a, b;
          function margin(g) { var t = (((g - cell / 2) % cell) + cell) % cell; return Math.min(t, cell - t - gv); }
          for (a = 2.6; a <= 4.2; a += 0.02) {
            for (b = 0; b <= 0.9; b += 0.02) {
              var g2 = a + gv + wall + b;
              var sc = Math.min(margin(a), margin(g2)) - 0.01 * (Math.abs(a - 3) + b);
              if (sc > bestScore) { bestScore = sc; best = { ys0: a, dy: b }; }
            }
          }
          return best;
        }
        return { make: function (p, ears) { // ears: how far the decoration stands above the pot
          var tune = { ys0: 3, dy: 0 }, out = assemble(p, tune);
          for (var pass = 0; pass < 2; pass++) { var s = spanOf(out); tune = pickTune(Math.max(0.4, Math.max(s[0], s[1] - p.lip + Math.max(p.lip, ears), s[2]) / 170), p.clear, p.wall); out = assemble(p, tune); }
          return out;
        }, SEG: SEG };
      })();
      function buildPlanter(p, draft) {
        var M = new Model(), plan = Math.round(p.plan), friend = Math.round(p.friend), own = FRIEND_OWN[friend], clay = tint(p.cPot, own[0]), turn = plan === 2 || plan === 4 || plan === 5 ? 30 : 0, SEG = Mechanism.SEG;
        var q = Object.assign({}, p, friend || p.paint ? { style: friend ? 0 : p.style } : {}), big = Math.min(p.width * 0.3, 26), ears = friend ? [0, 26, 54, 23, 23, 24, 20, 23, 12, 0][friend] / 26 * big : 0;
        var key = JSON.stringify([q.width, q.height, q.foot, q.outline, q.plan, q.soft, q.style, q.count, q.depth, q.twist, q.space, q.level, q.wick, q.window, q.lip, q.wall, q.clear, q.margin, q.sdepth, q.kit === 0, ears]);
        var parts = Planted.key === key ? Planted.made : (Planted = { key: key, made: Mechanism.make(q, ears) }).made, d = parts.d, off = parts.off;
        var C3 = { saucer: tint(p.cSaucer, friend === 4 ? C.charcoal : friend ? own[1] : C.linen), pot: clay, insert: tint(p.cInsert, friend === 4 ? C.linen : friend ? own[1] : C.linen), tacks: clay };
        parts.forEach(function (e) { M.add(e.name, e.name, C3[e.name], shift(e.positions, [0, 0, 0], 0, turn)); });
        function R(y, a) { // the finished wall, looked up the way it stands
          y = clamp(y - off, 0, d.H); var k = 0, ys = d.ys; while (k < ys.length - 2 && ys[k + 1] < y) k++;
          var f = clamp((y - ys[k]) / (ys[k + 1] - ys[k]), 0, 1), u = -(a - turn * TAU / 360) / TAU; u = (u - Math.floor(u)) * SEG; var i = Math.floor(u) % SEG, g = u - Math.floor(u), l = (i + 1) % SEG, r = d.rho;
          return lerp(lerp(d.outer[k][i] * r[i], d.outer[k][l] * r[l], g), lerp(d.outer[k + 1][i] * r[i], d.outer[k + 1][l] * r[l], g), f);
        }
        var top = off + d.H, low = off + d.yc, front = -TAU / 4, yc = lerp(low, top, 0.44), o = { M: M, bone: 'pot', R: R, H: top, W: 1.5, lift: 1.1, top: top - 0.2, draft: draft, clay: clay, rim: clay, over: false, thick: p.style && p.paint && !friend ? 1.2 : 0.8, friend: friend, yc: yc, s: Math.min(R(yc, front) * 0.72, (top - low) * 0.42) * p.faceSize / 100, paint: Math.round(p.paint), size: Math.min(p.paintSize, (top - low) * 0.3), rows: p.paintRows, gap: p.paintGap, cPaint: p.cPaint, clear: 0, low: low };
        befriend(o); paintAround(o);
        var k = Math.round(p.kit), only = [null, 'saucer', 'pot', 'insert'][k];
        M.L.print = {}; if (only) M.entries = M.entries.filter(function (e) { return e.bone === only; });
        if (only === 'pot') M.L.print.pot = [[0, -off, 0]];
        if (only === 'insert') M.L.print.insert = [[0, off + d.H + p.lip, 0], 180];
        M.L.mouth = [d.rneck * d.rho.apo - p.wall - 1, top + p.lip, top - 6]; M.L.water = off + d.yo;
        return M;
      }
      var Planted = { key: '', made: null };
//#page
      // -----------------------------------------------------------------------
      // The page: tap to plant something, tap again for the next plant
      // -----------------------------------------------------------------------
      var garden = { kind: 0, open: 0, shown: 0 };
      function plantNext() { garden.kind = (garden.kind + 1) % 5; Stage.burst(garden.kind ? ['drop', 'leaf'] : ['leaf'], 'insert', 9); Stage.knock(garden.kind ? [440, 550, 660] : [440, 330]); return true; }
      function grow(B, t, dt, rig) { // only for show
        var want = garden.kind === garden.shown && garden.kind ? 1 : 0, k = want - garden.open, busy = Math.abs(k) > 0.002;
        garden.open = busy ? garden.open + clamp(k, -dt * 4, dt * 1.1) : want;
        if (!busy && garden.kind !== garden.shown) { garden.shown = garden.kind; busy = true; }
        if (!garden.shown) { if (Stage.props()) Stage.props().visible = false; return busy; }
        var r = rig.L.mouth[0], y0 = rig.L.mouth[2], G = showOnly([garden.shown, Math.round(r), Math.round(y0)].join(), function (G, T) {
          var soil = plain(T, new T.CylinderGeometry(r, r * 0.9, 3, 48), '#5b4032'), P = new T.Group(), rnd = rng(garden.shown + 3), i, j, m; soil.position.y = y0 - 3; G.add(soil); G.add(P); P.position.y = y0 - 2; G.userData.plant = P;
          function ball(R, c, x, y, z, sx, sy, sz, to) { var q = plain(T, new T.SphereGeometry(R, 22, 16), c); q.position.set(x, y, z); q.scale.set(sx || 1, sy || 1, sz || 1); (to || P).add(q); return q; }
          function stem(h, w, c, to) { var q = plain(T, new T.CylinderGeometry(w * 0.7, w, h, 10), c); q.position.y = h / 2; to.add(q); return q; }
          if (garden.shown === 1) for (i = 0; i < 22; i++) { var g = new T.Group(), h = r * (0.7 + rnd() * 0.9), a = i * 2.4, u = Math.sqrt(i / 22); g.position.set(Math.cos(a) * r * 0.55 * u, 0, Math.sin(a) * r * 0.55 * u); g.rotation.order = 'YXZ'; g.rotation.y = -a + Math.PI / 2; g.rotation.x = 0.15 + u * 0.6; stem(h, r * 0.03, '#5f8a4e', g); m = ball(r * 0.26, i % 3 ? '#7fae62' : '#97c274', 0, h, 0, 0.72, 0.2, 1.1, g); m.rotation.x = 0.5; P.add(g); }
          else if (garden.shown === 2) { ball(r * 0.52, '#6fa36a', 0, r * 0.62, 0, 1, 1.25, 1); [[-1, 0.7], [1, 1]].forEach(function (q) { ball(r * 0.2, '#6fa36a', q[0] * r * 0.62, r * 0.7 * q[1], 0, 1.2, 0.9, 1); ball(r * 0.19, '#6fa36a', q[0] * r * 0.76, r * (0.7 * q[1] + 0.26), 0, 0.9, 1.5, 0.9); }); for (j = 0; j < 7; j++) ball(r * 0.13, '#f28fa5', Math.cos(j / 7 * TAU) * r * 0.13, r * 1.29, Math.sin(j / 7 * TAU) * r * 0.13); ball(r * 0.1, '#ffd15c', 0, r * 1.36, 0); for (j = 0; j < 40; j++) { var b = j * 2.4, e = (j + 0.5) / 40 * 1.8 - 0.9, w = Math.sqrt(1 - e * e); ball(r * 0.022, '#fff6e6', Math.cos(b) * w * r * 0.525, r * (0.62 + 0.655 * e), Math.sin(b) * w * r * 0.525); } }
          else for (i = 0; i < 7; i++) { var f = new T.Group(), hh = r * (1.2 + rnd() * 0.6), an = i * 2.4 + 0.4, rr = i ? r * 0.5 : 0, col = ['#f0788c', '#ffd15c', '#c39be0', '#ff9a5c'][i % 4]; f.position.set(Math.cos(an) * rr, 0, Math.sin(an) * rr); f.rotation.z = -Math.cos(an) * (i ? 0.2 : 0); f.rotation.x = Math.sin(an) * (i ? 0.2 : 0); stem(hh, r * 0.035, '#5f8a4e', f);
            if (garden.shown === 3) { for (j = 0; j < 6; j++) { m = ball(r * 0.17, col, Math.cos(j / 6 * TAU) * r * 0.075, hh + r * 0.1, Math.sin(j / 6 * TAU) * r * 0.075, 0.62, 1.3, 0.62, f); } } else { var hd = new T.Group(); hd.position.y = hh; hd.rotation.x = 0.9; f.add(hd); for (j = 0; j < 9; j++) { m = ball(r * 0.15, i % 2 ? '#fff6e6' : '#ffe08a', Math.sin(j / 9 * TAU) * r * 0.2, 0, Math.cos(j / 9 * TAU) * r * 0.2, 0.55, 0.25, 1.2, hd); m.rotation.y = j / 9 * TAU; } ball(r * 0.12, '#f2b53a', 0, r * 0.03, 0, 1, 0.6, 1, hd); }
            for (j = 0; j < 2; j++) { m = ball(r * 0.2, '#7fae62', (j ? 1 : -1) * r * 0.14, hh * (0.3 + 0.15 * j), 0, 1.2, 0.18, 0.42, f); m.rotation.z = j ? 0.7 : -0.7; } P.add(f); }
        });
        G.visible = true; G.position.set(rig.off[0], rig.off[1], rig.off[2]); G.userData.plant.scale.setScalar(Math.max(0.001, Stage.back(garden.open)));
        return busy;
      }
      var BASE = { friend: 0, outline: 0, plan: 0, style: 1, paint: 0, kit: 0, width: 120, height: 110, foot: 62, soft: 60, count: 16, depth: 2, twist: 120, space: 10, level: 30, wick: 6, window: 40, lip: 8, wall: 2.4, clear: 0.4, margin: 10, sdepth: 14, faceSize: 100, paintSize: 10, paintRows: 1, paintGap: 140, cPot: -1, cInsert: -1, cSaucer: -1, cPaint: -1 };
      function look(label, v) { return { label: label, values: Object.assign({}, BASE, v) }; }
      function bare(p) { return !p.friend; }
      function styled(p) { return p.style > 0 && !p.friend; }
      function painted(p) { return p.paint > 0; }
      var page = noteBox(tabletopPage({
        build: buildPlanter, code: 'MM-118', category: 'GARDEN // PLANTERS', title: 'Self-Watering Planter', fileName: 'Self_Watering_Planter', minFrame: 130, tilt: 14, view: [16, 16], table: 1.35, jump: 0.35, openGroups: ['Size'], plate: true, hint: 'Tap the pot to plant something', idle: ['swell'], confetti: ['leaf', 'drop', 'heart'], defaultColor: '#d0694a',
        partNames: { pot: 'Water pot', insert: 'Planting insert', saucer: 'Drainage saucer', tacks: 'Snap-off tacks', paint: 'Painting', paint2: 'Painted details', eyes: 'Eyes', mouth: 'Mouth', cheeks: 'Cheeks', shine: 'Eye shine', ear0: 'Left ear', ear1: 'Right ear', earin0: 'Inside of the left ear', earin1: 'Inside of the right ear', tuft: 'Feathers' }, extra: { sculpt: false },
        parameters: [
          choice('Size', 'friend', 'Make it a friend', FRIENDS, 5), choice('Size', 'outline', 'Outline', OUTLINES, 5), choice('Size', 'plan', 'Shape from above', PLANS), choice('Size', 'style', 'Wall', WALLS, 1, { showIf: bare }), choice('Size', 'paint', 'Painting', PAINTS), choice('Size', 'kit', 'What to print', KITS),
          slider('Size', 'width', 'Width across the top', ' mm', 70, 190, 1, 120), slider('Size', 'height', 'Pot height', ' mm', 70, 200, 1, 110), slider('Size', 'foot', 'Foot width, as a share of the top', ' %', 45, 100, 1, 70, { showIf: function (p) { return p.outline !== 1; } }), slider('Size', 'soft', 'Corner softness', ' %', 0, 100, 1, 60, { showIf: function (p) { return p.plan > 0; } }), slider('Size', 'faceSize', 'Face size', ' %', 60, 130, 5, 100, { showIf: function (p) { return p.friend > 0; } }),
          slider('Wall', 'count', 'How many ribs, flutes or rings', '', 6, 36, 1, 16, { showIf: styled }), slider('Wall', 'depth', 'Pattern depth', ' mm', 0.5, 6, 0.5, 2, { showIf: styled }), slider('Wall', 'twist', 'Twist from foot to rim', '\u00b0', 0, 360, 5, 120, { showIf: function (p) { return styled(p) && p.style === 3; } }),
          slider('Wall', 'paintSize', 'Picture size', ' mm', 5, 24, 0.5, 10, { showIf: painted }), slider('Wall', 'paintRows', 'Rows of pictures', '', 1, 4, 1, 1, { showIf: painted }), slider('Wall', 'paintGap', 'Picture spacing', ' %', 110, 300, 5, 140, { showIf: painted }),
          slider('Water', 'space', 'Water space around the insert', ' mm', 6, 20, 1, 10), slider('Water', 'level', 'Full water level, with the overflow hole there', ' mm', 12, 70, 1, 30), slider('Water', 'wick', 'Wick hole (thread a cotton rope through it)', ' mm', 4, 10, 0.5, 6), slider('Water', 'window', 'Filling gap at the rim (0 is closed)', '\u00b0', 0, 90, 5, 40), slider('Water', 'lip', 'Insert rim above the pot', ' mm', 4, 20, 1, 8),
          slider('Print', 'wall', 'Wall thickness', ' mm', 1.6, 3.2, 0.2, 2.4), slider('Print', 'clear', 'Gap between the parts', ' mm', 0.3, 0.6, 0.05, 0.4), slider('Saucer', 'margin', 'Saucer reaches past the pot by', ' mm', 6, 25, 1, 10), slider('Saucer', 'sdepth', 'Saucer depth', ' mm', 8, 30, 1, 14)
        ],
        looks: [
          look('Garden ribs', {}), look('Froggy', { friend: 5, outline: 5, foot: 70 }), look('Kitty', { friend: 1, outline: 0, foot: 70, height: 100 }), look('Strawberry patch', { style: 0, paint: 10, cPot: C.porcelain, cSaucer: C.fern, cInsert: C.fern, outline: 2 }),
          look('Bunny', { friend: 2, outline: 5, foot: 70, height: 100 }), look('Hex tower', { width: 100, height: 160, foot: 100, outline: 1, plan: 2, soft: 40, style: 7, count: 12, depth: 2.5, level: 45, cPot: C.sage, cSaucer: C.oak, cInsert: C.oak }), look('Panda', { friend: 4, outline: 5, foot: 72, height: 100 }), look('Sunny flower', { width: 140, height: 90, foot: 60, outline: 2, plan: 5, style: 0, level: 24, cPot: C.honey, cSaucer: C.olive, cInsert: C.olive }),
          look('Twist vase', { width: 110, height: 150, foot: 60, outline: 6, style: 3, count: 10, depth: 3, twist: 200, level: 36, cPot: C.lilac, cSaucer: C.plum, cInsert: C.plum }), look('Dino', { friend: 8, foot: 70 }), look('Fluted urn', { width: 130, height: 140, foot: 55, outline: 4, style: 2, count: 14, depth: 2.5, level: 40, cPot: C.porcelain, cSaucer: C.cobalt, cInsert: C.cobalt }), look('Piggy', { friend: 6, outline: 5, foot: 72, height: 96 }),
          look('Square diamonds', { width: 120, height: 120, foot: 70, plan: 1, soft: 70, style: 6, depth: 1.5, level: 32, cPot: C.teal }), look('Butterfly bowl', { width: 140, height: 90, foot: 60, outline: 2, style: 0, paint: 9, paintSize: 12, level: 24, cPot: C.linen, cSaucer: C.plum, cInsert: C.plum }), look('Beehive', { outline: 5, style: 4, count: 18, depth: 2.5, foot: 70, cPot: C.honey, cSaucer: C.oak, cInsert: C.oak }), look('Bear', { friend: 3, outline: 0, foot: 72, height: 100 }),
          look('Little toadstools', { width: 90, height: 90, foot: 70, style: 0, paint: 6, paintSize: 9, level: 24, space: 8, cPot: C.sage }), look('Sleepy', { friend: 9, outline: 2, foot: 60, height: 96 })
        ],
        cats: [
          { key: 'friend', label: 'Make it a friend', items: FRIENDS, view: [0, 14], with: { paint: 0, outline: 5, foot: 70, height: 100, plan: 0 } }, { key: 'outline', label: 'Outline', items: OUTLINES, view: [16, 10], with: { friend: 0, paint: 0, style: 0 } }, { key: 'plan', label: 'Shape from above', items: PLANS, view: [10, 48], with: { friend: 0, paint: 0, style: 0 } }, { key: 'style', label: 'Wall', items: WALLS, show: bare, only: /pot/, with: { friend: 0, paint: 0, depth: 3, outline: 1 } },
          { key: 'paint', label: 'Painting', items: PAINTS, view: [0, 10], only: /pot|paint/, with: { friend: 0, style: 0, outline: 1, paintSize: 20, paintRows: 1, cPot: C.linen } }, { key: 'kit', label: 'What to print', items: KITS, view: [16, 24] }
        ],
        paints: [['Water pot', 'cPot'], ['Planting insert', 'cInsert'], ['Saucer', 'cSaucer'], ['Painting', 'cPaint']], own: function (p, k) { var o = FRIEND_OWN[Math.round(p.friend)]; return { cPot: o[0], cInsert: p.friend === 4 ? C.linen : p.friend ? o[1] : C.linen, cSaucer: p.friend === 4 ? C.charcoal : p.friend ? o[1] : C.linen, cPaint: C.poppy }[k]; },
        react: { friend: ['wobble', /pot/, ['heart', 'star']], outline: ['drop', null, ['leaf']], plan: ['spin'], style: ['spin', /pot/, ['spark']], paint: ['wobble', /pot/, ['spark']], level: ['hop', /pot/, ['drop']], kit: ['hop'] },
        tap: plantNext, tick: grow,
        surprise: function () { var f = Math.random() < 0.55 ? 1 + Math.floor(Math.random() * 9) : 0; return { friend: f, kit: 0, paint: f || Math.random() < 0.5 ? 0 : 1 + Math.floor(Math.random() * 11), plan: f || Math.random() < 0.6 ? 0 : 1 + Math.floor(Math.random() * 5), foot: 60 + Math.floor(Math.random() * 25) }; }
      }), 'Prints as one piece: twist the pot and the insert once to free them. Then thread a cotton rope through the hole in the insert.');
      window.MM_GENERATOR = page;
