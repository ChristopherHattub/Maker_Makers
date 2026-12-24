      // =======================================================================
      // Lid play (source: tools/tabletop-v2/lid-play.js): the boxes open and close when tapped.
      // =======================================================================
      var LID = { open: 0, want: 0, hop: 0 };
      function toggleLid() { if (!Stage.lively()) return false; LID.want = LID.want ? 0 : 1; LID.hop = performance.now() / 1000; Stage.burst(LID.want ? ['d20', 'star', 'spark'] : ['spark'], 'box', LID.want ? 14 : 5); Stage.knock(LID.want ? [420, 560, 700] : [300, 220]); return true; }
      function placeLid(B, t, dt, rig, M) { // 0: closed, 1: leaning on the back of the box
        var L = rig.L.lid, k = LID.want - LID.open, busy = Math.abs(k) > 0.002;
        LID.open = busy ? LID.open + clamp(k, -dt * 1.6, dt * 1.6) : LID.want;
        if (!B.lid || !L) return busy;
        var u = Stage.ease(LID.open);
        if (L.h > L.d * 1.3) { // a tall box: the lid goes down on the table next to it
          B.lid.premultiply(M.b.makeTranslation(u * (L.w + 10), Math.sin(u * Math.PI) * 14 - Stage.ease((u - 0.3) / 0.7) * (L.h - L.t - 0.1), u * 6));
          return busy;
        }
        var up = Math.sin(Math.min(u * 1.6, 1) * Math.PI / 2) * (L.d * 0.5 + 10) * (1 - Stage.ease((u - 0.5) * 2)), lean = Stage.ease((u - 0.25) / 0.75);
        // the lid turns about its own middle and comes to rest standing behind the box
        var rise = L.h - L.t + L.t / 2, a = lean * 1.32, stand = Math.sin(a) * L.d / 2 - rise + 1.5;
        B.lid.premultiply(M.b.makeTranslation(0, -rise, 0)).premultiply(M.a.makeRotationX(a)).premultiply(M.b.makeTranslation(0, rise + up + stand * lean, -lean * (L.d / 2 + 9)));
        return busy;
      }
