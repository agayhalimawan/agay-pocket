/* BLIND.BOX: the walnut and brass claw machine, plus the archive shelf.
   The cabinet is a small room in one-point perspective: x runs along the glass, z from glass (0) to velvet (1).
   Floor, walls and lamps are painted once; parcels, claw, hatch and dust are drawn every frame. */
(function () {
  "use strict";
  var P = window.POCKET, C = window.POCKET_CONFIG, S = P.state, el = P.el, M = P.motion;

  P.views.box = (function () {
    var V = C.BOX, H = 300, FLOOR = 291, EYE = 104, RAIL = 17, REST = 84, HOMEZ = .36, G = 980;
    var W = 340, CX = 170, minX = 40, maxX = 236, CHUTE = 284, HATCH = null;
    var glass, cv, g, room, beams, scale = 0, status, dropBtn, tabs, shelf, count;
    var x = 150, v = 0, z = HOMEZ, y = REST, vy = 0, swing = 0, swingV = 0, kick = 0, glint = 0, shake = 0, clock = 0;
    var held = 0, keyDir = 0, target = null, mode = "idle", t = 0, grabbed = null, aimed = null, slipThis = false, tick = 0, parcels = [], motes = [];
    var fingers = M.follow(.55, 3.4, .72), door = M.follow(0, 1.9, .3), last = 0;

    /* ---------- perspective ---------- */
    function size(d) { return 1 / (1 + .36 * d); }
    function at(px, py, d) { var s = size(d); return [CX + (px - CX) * s, EYE + (py - EYE) * s]; }
    function poly(c, pts, fill) { c.beginPath(); pts.forEach(function (p, i) { if (i) c.lineTo(p[0], p[1]); else c.moveTo(p[0], p[1]); }); c.closePath(); if (fill) { c.fillStyle = fill; c.fill(); } }
    function line(c, a, b, w, col) { c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.lineWidth = w; c.strokeStyle = col; c.stroke(); }
    function ramp(c, x0, y0, x1, y1, stops) { var k = c.createLinearGradient(x0, y0, x1, y1); stops.forEach(function (s) { k.addColorStop(s[0], s[1]); }); return k; }
    function brass(c, y0, y1) { return ramp(c, 0, y0, 0, y1, [[0, "#f0dcab"], [.22, "#d8b970"], [.55, "#b8924d"], [1, "#76592a"]]); }
    function mix(hex, k) { // towards the warm dark of the cabinet
      var n = parseInt(hex.slice(1), 16), d = [38, 23, 16];
      return "rgb(" + [n >> 16, n >> 8 & 255, n & 255].map(function (q, i) { return Math.round(q * (1 - k) + d[i] * k); }).join(",") + ")";
    }

    /* ---------- the cabinet, painted once per size ---------- */
    function layer() { var c = document.createElement("canvas"); c.width = cv.width; c.height = cv.height; var k = c.getContext("2d"); k.setTransform(scale, 0, 0, scale, 0, 0); return k; }
    function lamps() { return [W * .19, W * .5, W * .81]; }
    function paintRoom() {
      var k = layer(), b = layer(), n, i, a0 = at(0, 0, 1), a1 = at(W, FLOOR, 1), seed = 7;
      function rnd() { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }
      k.fillStyle = "#24150e"; k.fillRect(0, 0, W, H);
      // velvet back panel with soft vertical folds
      k.fillStyle = ramp(k, 0, a0[1], 0, a1[1], [[0, "#331a1b"], [.45, "#51292a"], [1, "#2c1516"]]); k.fillRect(a0[0], a0[1], a1[0] - a0[0], a1[1] - a0[1]);
      n = Math.round((a1[0] - a0[0]) / 19);
      for (i = 0; i < n; i++) { var fx = a0[0] + (a1[0] - a0[0]) * i / n, fw = (a1[0] - a0[0]) / n; k.fillStyle = ramp(k, fx, 0, fx + fw, 0, [[0, "rgba(16,5,6,.42)"], [.45, "rgba(255,190,170,.075)"], [1, "rgba(16,5,6,.42)"]]); k.fillRect(fx, a0[1], fw + .5, a1[1] - a0[1]); }
      // oiled walnut side walls: boards run into the depth
      [0, W].forEach(function (sx) {
        poly(k, [at(sx, 0, 0), at(sx, 0, 1), at(sx, FLOOR, 1), at(sx, H + 20, 0)], ramp(k, sx, 0, at(sx, 0, 1)[0], 0, [[0, "#80573d"], [1, "#46301f"]]));
        k.save(); poly(k, [at(sx, 0, 0), at(sx, 0, 1), at(sx, FLOOR, 1), at(sx, H + 20, 0)]); k.clip();
        for (i = 0; i < 46; i++) {
          var gy = -20 + i * 7.4 + rnd() * 4, wob = (rnd() - .5) * 5, p0 = at(sx, gy, 0), pm = at(sx, gy + wob, .45), p1 = at(sx, gy, 1);
          k.beginPath(); k.moveTo(p0[0], p0[1]); k.quadraticCurveTo(pm[0], pm[1], p1[0], p1[1]); k.lineWidth = .4 + rnd() * .9; k.strokeStyle = rnd() < .7 ? "rgba(30,14,6," + (.1 + rnd() * .16) + ")" : "rgba(255,214,166,.08)"; k.stroke();
        }
        [.36, .7].forEach(function (d) { line(k, at(sx, 0, d), at(sx, FLOOR, d), .8, "rgba(24,11,5,.4)"); });
        k.restore();
        line(k, at(sx, 0, 1), at(sx, FLOOR, 1), 1.2, "rgba(20,9,4,.55)");
      });
      // floor: planks that meet at the vanishing point
      var fl = [at(0, FLOOR, 0), at(0, FLOOR, 1), at(W, FLOOR, 1), at(W, FLOOR, 0)];
      poly(k, fl, ramp(k, 0, a1[1], 0, FLOOR, [[0, "#4b3121"], [.5, "#6d4a33"], [1, "#8a6146"]]));
      k.fillStyle = "#6f4c35"; k.fillRect(0, FLOOR - .2, W, H - FLOOR + 1);
      k.save(); poly(k, fl); k.clip();
      for (i = 0; i <= W / 34; i++) { line(k, at(i * 34, FLOOR, 0), at(i * 34, FLOOR, 1), .8, "rgba(26,12,5,.42)"); line(k, at(i * 34 + 1.2, FLOOR, 0), at(i * 34 + 1.2, FLOOR, 1), .5, "rgba(255,218,170,.12)"); }
      for (i = 0; i < 40; i++) { var qx = rnd() * W, qz = rnd() * .7; line(k, at(qx, FLOOR, qz), at(qx + rnd() * 2, FLOOR, qz + .3), .4, "rgba(30,14,6,.18)"); }
      [.45].forEach(function (d) { line(k, at(0, FLOOR, d), at(W, FLOOR, d), .5, "rgba(26,12,5,.22)"); });
      k.restore();
      line(k, a0[0] ? [a0[0], a1[1]] : a0, a1, 1.4, "#a9854a");
      // occlusion where planes meet
      poly(k, [at(0, FLOOR, 0), at(0, FLOOR, 1), at(26, FLOOR, 1), at(18, FLOOR, 0)], "rgba(18,8,3,.24)"); poly(k, [at(W, FLOOR, 0), at(W, FLOOR, 1), at(W - 26, FLOOR, 1), at(W - 18, FLOOR, 0)], "rgba(18,8,3,.24)");
      k.fillStyle = ramp(k, 0, a1[1] - 22, 0, a1[1], [[0, "rgba(14,5,4,0)"], [1, "rgba(14,5,4,.5)"]]); k.fillRect(a0[0], a1[1] - 22, a1[0] - a0[0], 22);
      // ceiling with its recessed brass tracks
      poly(k, [[0, 0], at(0, 0, 1), at(W, 0, 1), [W, 0]], ramp(k, 0, 0, 0, a0[1], [[0, "#3d281b"], [1, "#20120b"]]));
      [.12, .62].forEach(function (d) { var r0 = at(6, 5, d), r1 = at(W - 6, 5, d), h = 5 * size(d); k.fillStyle = "rgba(10,4,2,.6)"; k.fillRect(r0[0], r0[1] - 1.5, r1[0] - r0[0], h + 3); k.fillStyle = brass(k, r0[1], r0[1] + h); k.fillRect(r0[0], r0[1], r1[0] - r0[0], h); k.fillStyle = "rgba(255,248,224,.75)"; k.fillRect(r0[0], r0[1] + .5, r1[0] - r0[0], .6); });
      // three gallery lamps: cone, pool and fitting. The beams are a layer of their own so they also fall over the parcels.
      lamps().forEach(function (lx) {
        var top = at(lx, 12, .55), base = at(lx, FLOOR, .45), half = Math.min(80, W * .17), cone = b.createRadialGradient(top[0], top[1], 4, top[0], top[1], base[1] - top[1] + 16);
        cone.addColorStop(0, "rgba(255,226,170,.5)"); cone.addColorStop(.35, "rgba(252,206,138,.17)"); cone.addColorStop(1, "rgba(246,200,130,.02)");
        [1, .72, .46].forEach(function (w, j) { b.globalAlpha = [.42, .42, .5][j]; poly(b, [[top[0] - 6, top[1]], [top[0] + 6, top[1]], [base[0] + half * w, base[1] + 8], [base[0] - half * w, base[1] + 8]], cone); });
        b.globalAlpha = 1;
        k.save(); k.translate(base[0], base[1]); k.scale(1, .26); var pool = k.createRadialGradient(0, 0, 0, 0, 0, half * 1.05); pool.addColorStop(0, "rgba(255,222,160,.4)"); pool.addColorStop(1, "rgba(255,222,160,0)"); k.fillStyle = pool; k.fillRect(-half * 1.1, -half * 1.1, half * 2.2, half * 2.2); k.restore();
        poly(k, [[top[0] - 5, top[1] - 7], [top[0] + 5, top[1] - 7], [top[0] + 9, top[1] + 1], [top[0] - 9, top[1] + 1]], brass(k, top[1] - 7, top[1] + 1));
        k.fillStyle = "#fff1cd"; k.beginPath(); k.ellipse(top[0], top[1] + 1, 7.5, 1.8, 0, 0, 7); k.fill();
      });
      k.drawImage(b.canvas, 0, 0, W, H);
      // hatch: a dark shaft with a lamp far below, framed in brass
      var q = hatch(0), mid = at(CHUTE, FLOOR, .34); poly(k, q, "#120a06");
      k.save(); poly(k, q); k.clip(); var glow = k.createRadialGradient(mid[0], mid[1] + 12, 1, mid[0], mid[1] + 12, 40); glow.addColorStop(0, "rgba(255,190,104,.7)"); glow.addColorStop(1, "rgba(255,170,80,0)"); k.fillStyle = glow; k.fillRect(mid[0] - 50, mid[1] - 40, 100, 80); k.restore();
      // the sign over it
      var sg = at(CHUTE, 150, 1), sw = 21; k.fillStyle = "rgba(10,4,2,.45)"; k.fillRect(sg[0] - sw + 1, sg[1] - 5, sw * 2, 15); k.fillStyle = brass(k, sg[1] - 7, sg[1] + 8); k.fillRect(sg[0] - sw, sg[1] - 7, sw * 2, 15);
      k.strokeStyle = "rgba(60,38,12,.6)"; k.lineWidth = .6; k.strokeRect(sg[0] - sw + 1.6, sg[1] - 5.4, sw * 2 - 3.2, 11.8);
      k.fillStyle = "#33200d"; k.font = "600 7.5px ui-monospace,Menlo,Consolas,monospace"; k.textAlign = "center"; k.textBaseline = "middle"; k.fillText("DROP", sg[0], sg[1] + 1);
      room = k.canvas; beams = b.canvas;
    }
    // Corners of the hatch opening: back-left, back-right, front-right, front-left
    function hatch(grow) { var a = HATCH; return [at(a[0] - grow, FLOOR, a[3] + grow * .012), at(a[1] + grow, FLOOR, a[3] + grow * .012), at(a[1] + grow, FLOOR, a[2] - grow * .012), at(a[0] - grow, FLOOR, a[2] - grow * .012)]; }

    /* ---------- parcels ---------- */
    // paper, ribbon, width, height: oat kraft, espresso, sage, champagne
    var WRAPS = [["#c99d6f", "#efe2cc", 40, 34], ["#5c4030", "#d8bb78", 36, 41], ["#93a184", "#efe2cc", 38, 32], ["#d9c08a", "#7d4030", 40, 37], ["#b98a5e", "#4b3226", 37, 39],
      ["#dccaa8", "#a9793f", 41, 30], ["#7f8f72", "#e3c987", 36, 37], ["#6b4b38", "#efe2cc", 40, 33], ["#cda970", "#5a3a2a", 37, 35], ["#c4a27c", "#7d8c6e", 40, 39]];
    function stock() {
      var out = [], n = Math.floor((maxX - minX) / 55), step = (maxX - minX) / n, i;
      for (i = 0; i <= n; i++) out.push([minX + i * step, .2, i * 3]);
      for (i = 0; i <= n; i++) out.push([minX + (i + .5) * step, .74, i * 3 + 5]);
      parcels = out.map(function (o, k) {
        var w = WRAPS[o[2] % 10], back = o[1] > .5;
        return { x: o[0], home: o[0], z: o[1], homeZ: o[1], w: w[2] * 1.16, h: w[3] * 1.16, hold: w[3] * 1.16 + 15, paper: mix(w[0], back ? .3 : 0), ribbon: mix(w[1], back ? .28 : 0), side: mix(w[0], back ? .56 : .36), sideRib: mix(w[1], back ? .54 : .34), lift: 0, vy: 0, r: 0, sq: 0, phase: k * 1.7, mark: k % 3 === 0 };
      });
    }
    function shadow(p) {
      if (p.gone || (p.x > HATCH[0] - 8 && p.z < .6)) return;
      var o = at(p.x, FLOOR, p.z + .06), s = size(p.z), up = Math.min(1, Math.max(0, p.lift) / 110);
      [[1.02, .2], [.78, .26], [.6, .26]].forEach(function (q) { g.fillStyle = "rgba(20,8,3," + q[1] * (1 - up * .82) + ")"; g.beginPath(); g.ellipse(o[0], o[1] + 1, p.w * s * (q[0] - .14 * up) * .72, 5.4 * s * q[0], 0, 0, 7); g.fill(); });
    }
    function drawParcel(p) {
      if (p.gone) return;
      var s = size(p.z), base = FLOOR - p.lift, hw = p.w / 2, o = at(p.x, base, p.z), D = .15, w = hw * s, h = p.h * s, q;
      function rel(px, py, d) { q = at(px, py, d); return [q[0] - o[0], q[1] - o[1]]; }
      g.save();
      if (p.lift < 0) { var lip = at(0, FLOOR, HATCH[2])[1]; g.beginPath(); g.rect(0, 0, W, lip); g.clip(); } // sinking behind the front lip
      g.translate(o[0], o[1]);
      if (p.r) { if (p.lift > 2) { g.translate(0, -h); g.rotate(p.r); g.translate(0, h); } else g.rotate(p.r); }
      if (p.sq) g.scale(1 + p.sq * .7, 1 - p.sq);
      var bl = rel(p.x - hw, base, p.z + D), br = rel(p.x + hw, base, p.z + D), tl = rel(p.x - hw, base - p.h, p.z + D), tr = rel(p.x + hw, base - p.h, p.z + D), left = p.x > CX;
      // side
      var f = left ? -w : w, bk = left ? [bl, tl] : [br, tr], ka = .4, kb = .6;
      poly(g, [[f, 0], bk[0], bk[1], [f, -h]], p.side);
      function onSide(k, yy) { return [f + (bk[0][0] - f) * k, yy * (1 + (bk[1][1] - bk[0][1] + h) / -h * k) + bk[0][1] * k]; }
      poly(g, [onSide(ka, 0), onSide(kb, 0), onSide(kb, -h), onSide(ka, -h)], p.sideRib);
      // top, or the underside once it hangs above eye level
      if (tl[1] < -h) {
        poly(g, [[-w, -h], [w, -h], tr, tl], p.paper); poly(g, [[-w, -h], [w, -h], tr, tl], "rgba(255,240,212,.2)");
        poly(g, [[-3 * s, -h], [3 * s, -h], [(tl[0] + tr[0]) / 2 + 2.7 * s, tl[1]], [(tl[0] + tr[0]) / 2 - 2.7 * s, tl[1]]], p.ribbon);
        poly(g, [[-w + (tl[0] + w) * .38, -h + (tl[1] + h) * .38], [w + (tr[0] - w) * .38, -h + (tl[1] + h) * .38], [w + (tr[0] - w) * .62, -h + (tl[1] + h) * .62], [-w + (tl[0] + w) * .62, -h + (tl[1] + h) * .62]], p.ribbon);
      }
      if (bl[1] > 0) poly(g, [[-w, 0], [w, 0], br, bl], "#2a180f");
      // front
      g.fillStyle = p.paper; g.fillRect(-w, -h, w * 2, h);
      g.fillStyle = ramp(g, -w, -h, w, 0, [[0, "rgba(255,244,222,.2)"], [.5, "rgba(255,244,222,0)"], [1, "rgba(38,16,6,.28)"]]); g.fillRect(-w, -h, w * 2, h);
      var lid = 8.5 * s; g.fillStyle = "rgba(255,246,226,.13)"; g.fillRect(-w - .8 * s, -h, w * 2 + 1.6 * s, lid); g.fillStyle = "rgba(30,12,4,.34)"; g.fillRect(-w, -h + lid, w * 2, 1.3 * s);
      g.fillStyle = p.ribbon; g.fillRect(-3 * s, -h, 6 * s, h); g.fillStyle = "rgba(255,252,238,.32)"; g.fillRect(-2.3 * s, -h, 1.1 * s, h); g.fillStyle = "rgba(40,16,6,.2)"; g.fillRect(1.9 * s, -h, 1.1 * s, h);
      g.fillStyle = "rgba(255,248,228,.55)"; g.fillRect(-w - .8 * s, -h, w * 2 + 1.6 * s, .7 * s); // specular edge
      if (p.mark) { g.fillStyle = "#1b1413"; g.fillRect(4.6 * s, -9.5 * s, w - 6 * s, 6 * s); g.fillStyle = "#efe4d2"; g.font = "600 " + 3 * s + "px ui-monospace,Menlo,monospace"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(C.EDITION_TAG.replace(/\s/g, ""), 4.6 * s + (w - 6 * s) / 2, -6.4 * s, w - 7 * s); }
      // silk bow
      g.translate(tl[1] < -h ? (tl[0] + tr[0]) / 4 : 0, tl[1] < -h ? (tl[1] - h) / 2 : -h); g.scale(s, s);
      [-1, 1].forEach(function (d) {
        g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(d * 3, -11, d * 16, -11, d * 14, -3.4); g.bezierCurveTo(d * 13, .8, d * 5, 1.4, 0, 0); g.fillStyle = p.ribbon; g.fill();
        g.beginPath(); g.moveTo(d * 2, -1.2); g.bezierCurveTo(d * 5, -6.4, d * 11, -7, d * 11, -3.4); g.bezierCurveTo(d * 10, -1.4, d * 6, -.6, d * 2, -1.2); g.fillStyle = "rgba(44,18,8,.3)"; g.fill();
        g.beginPath(); g.moveTo(d * 2, -4.6); g.quadraticCurveTo(d * 7, -9, d * 12, -6.6); g.lineWidth = .7; g.strokeStyle = "rgba(255,252,238,.5)"; g.stroke();
      });
      g.beginPath(); g.ellipse(0, -1.2, 2.5, 2.2, 0, 0, 7); g.fillStyle = p.sideRib; g.fill();
      g.restore();
    }

    /* ---------- claw ---------- */
    function limb(pts, w) { // round brass rod: dark edge, body, hairline of light
      function path(dx) { g.beginPath(); g.moveTo(pts[0][0] + dx, pts[0][1]); g.quadraticCurveTo(pts[1][0] + dx, pts[1][1], pts[2][0] + dx, pts[2][1]); if (pts[3]) g.quadraticCurveTo(pts[3][0] + dx, pts[3][1], pts[4][0] + dx, pts[4][1]); }
      g.lineCap = "round"; g.lineJoin = "round";
      path(0); g.lineWidth = w + 1.5; g.strokeStyle = "#4f3817"; g.stroke();
      path(0); g.lineWidth = w; g.strokeStyle = "#c09951"; g.stroke();
      path(-w * .2); g.lineWidth = w * .3; g.strokeStyle = "rgba(255,243,208," + (.7 + .3 * glint) + ")"; g.stroke();
    }
    function headAt() { var L = y - RAIL - 8; return [x + Math.sin(swing) * L, RAIL + 8 + Math.cos(swing) * L]; }
    function drawClaw() {
      var s = size(z), c = at(x, RAIL - 9 + kick, z), hd = headAt(), hs = at(hd[0], hd[1], z), a = at(x, RAIL - 10, .12), b = at(x, RAIL - 10, .62);
      // bridge between the two tracks, then the carriage that rides on it
      poly(g, [[a[0] - 4, a[1]], [a[0] + 4, a[1]], [b[0] + 3, b[1]], [b[0] - 3, b[1]]], "#8d6c36"); line(g, [a[0] - 2, a[1]], [b[0] - 1.5, b[1]], .8, "rgba(255,240,200,.6)");
      g.save(); g.translate(c[0], c[1]); g.scale(s, s);
      g.fillStyle = "rgba(12,5,2,.35)"; g.fillRect(-18, 13, 38, 5);
      g.fillStyle = brass(g, 0, 15); g.beginPath(); g.roundRect ? g.roundRect(-19, 0, 38, 15, 3.5) : g.rect(-19, 0, 38, 15); g.fill(); g.strokeStyle = "rgba(60,38,12,.55)"; g.lineWidth = .7; g.stroke();
      g.fillStyle = "rgba(255,250,230,.8)"; g.fillRect(-17, 1, 34, .8);
      [-12, 12].forEach(function (q) { g.fillStyle = "#6d5126"; g.beginPath(); g.arc(q, 8, 2.7, 0, 7); g.fill(); g.fillStyle = "#e8d09a"; g.beginPath(); g.arc(q - .6, 7.4, 1.1, 0, 7); g.fill(); });
      g.restore();
      // straight cable inside a loose coil
      var c0 = [c[0], c[1] + 14 * s], dx = hs[0] - c0[0], dy = hs[1] - 8 * s - c0[1], len = Math.hypot(dx, dy), turns = 9, i, n = turns * 8;
      line(g, c0, [c0[0] + dx, c0[1] + dy], 1.5, "#4a3518");
      g.beginPath();
      for (i = 0; i <= n; i++) { var k = i / n, w = Math.sin(k * turns * 2 * Math.PI) * 3.6 * s; g.lineTo(c0[0] + dx * k + w * dy / len, c0[1] + dy * k - w * dx / len + Math.cos(k * turns * 2 * Math.PI) * 1.1); }
      g.lineWidth = 1.25; g.strokeStyle = "#d6b56c"; g.stroke();
      // hub and three fingers
      var o = fingers.x, grip = grabbed ? grabbed.w / 2 + 1.5 : 7, tip = grip + 17 * o + (grabbed ? 0 : 3), knee = Math.max(15 + 9 * o, tip * .92 + 3);
      g.save(); g.translate(hs[0] + shake, hs[1]); g.rotate(-swing * .9); g.scale(s, s);
      [-1, 1].forEach(function (d) { limb([[d * 6, 4], [d * (knee + 2), 8], [d * knee, 19], [d * (knee - .5), 30], [d * tip, 36 - 3 * o]], 4.2); g.fillStyle = "#e6cd94"; g.beginPath(); g.arc(d * knee, 18, 1.7, 0, 7); g.fill(); });
      g.fillStyle = brass(g, -9, 9); g.beginPath(); g.moveTo(-6, -9); g.lineTo(6, -9); g.quadraticCurveTo(14, -6, 13.5, 3); g.quadraticCurveTo(13, 9, 0, 9.5); g.quadraticCurveTo(-13, 9, -13.5, 3); g.quadraticCurveTo(-14, -6, -6, -9); g.fill(); g.lineWidth = .8; g.strokeStyle = "rgba(58,36,10,.7)"; g.stroke();
      g.beginPath(); g.ellipse(-5, -3, 3.4, 1.5, -.5, 0, 7); g.fillStyle = "rgba(255,250,228," + (.55 + .45 * glint) + ")"; g.fill();
      g.fillStyle = "rgba(70,44,14,.5)"; g.fillRect(-13, 3, 26, 1);
      limb([[0, 6], [.5, 13], [.5 + o, 20 + 3 * o], [.5, 27 + 3 * o], [0, 31 + 5 * o]], 4.8); g.fillStyle = "#e6cd94"; g.beginPath(); g.arc(.5, 18 + 2 * o, 1.9, 0, 7); g.fill();
      g.restore();
    }
    function drawDoor() {
      var a = HATCH, th = Math.abs(door.x), reach = 62, dz = (a[3] - a[2]) * Math.cos(th), fy = FLOOR + Math.sin(th) * reach, q = hatch(0);
      g.save(); poly(g, q); g.clip();
      var pts = [q[0], q[1], at(a[1], fy, a[3] - dz), at(a[0], fy, a[3] - dz)];
      poly(g, pts, ramp(g, 0, q[0][1], 0, pts[2][1] + .1, [[0, "#8f6e38"], [.5, "#cfae68"], [1, "#a27f42"]]));
      for (var i = 1; i < 6; i++) { var k = i / 6; line(g, [pts[3][0] + (pts[2][0] - pts[3][0]) * k, pts[2][1]], [q[0][0] + (q[1][0] - q[0][0]) * k, q[0][1]], .5, "rgba(70,44,14,.35)"); }
      line(g, pts[3], pts[2], 1.4, "rgba(255,244,212,.8)"); g.restore();
      poly(g, q); g.lineWidth = 2.6; g.strokeStyle = "#5c421c"; g.stroke(); poly(g, q); g.lineWidth = 1.5; g.strokeStyle = "#d9bb76"; g.stroke();
    }

    function draw() {
      if (!scale || !room) return;
      var aim = mode === "idle" ? nearest() : null, calm = P.calm();
      g.setTransform(scale, 0, 0, scale, 0, 0); g.drawImage(room, 0, 0, W, H);
      // chevron under the sign
      var sg = at(CHUTE, 172, 1); g.globalAlpha = calm ? .9 : .55 + .35 * Math.sin(clock * 2.4); g.beginPath(); g.moveTo(sg[0] - 6, sg[1]); g.lineTo(sg[0], sg[1] + 4.5); g.lineTo(sg[0] + 6, sg[1]); g.lineWidth = 1.7; g.strokeStyle = "#f2c680"; g.lineCap = g.lineJoin = "round"; g.stroke(); g.globalAlpha = 1;
      drawDoor();
      if (aim) { // the chosen parcel stands in its own light and breathes
        var o = at(aim.x, FLOOR, aim.z), s = size(aim.z); g.save(); g.translate(o[0], o[1]); g.scale(1, .24); var pool = g.createRadialGradient(0, 0, 4, 0, 0, 46 * s); pool.addColorStop(0, "rgba(255,226,168,.62)"); pool.addColorStop(1, "rgba(255,226,168,0)"); g.fillStyle = pool; g.fillRect(-60, -60, 120, 120); g.restore();
      }
      parcels.forEach(function (p) { if (mode === "idle" && !p.lift && !calm) { var on = p === aim ? 1 : 0; p.glow = (p.glow || 0) + (on - (p.glow || 0)) * .12; p.r = Math.sin(clock * 3.1 + p.phase) * .017 * p.glow; p.sq = Math.sin(clock * 2.4 + p.phase) * .017 * p.glow; } shadow(p); });
      var list = parcels.slice().sort(function (a, b) { return b.z - a.z; }), done = false;
      list.forEach(function (p) { if (!done && p !== grabbed && p !== aimed && p.z < z - .02) { drawClaw(); done = true; } drawParcel(p); });
      if (!done) drawClaw();
      g.globalAlpha = .3; g.drawImage(beams, 0, 0, W, H); g.globalAlpha = 1;
      if (!calm) motes.forEach(function (m) {
        var k = (clock * m.v + m.p) % 1, lx = lamps()[m.l], w = 6 + 52 * k, px = lx + Math.sin(clock * m.f + m.p * 9) * w * m.w, q = at(px, 24 + k * 236, .5);
        g.globalAlpha = Math.sin(k * Math.PI) * m.a; g.fillStyle = "#ffe9bd"; g.beginPath(); g.arc(q[0], q[1], m.s, 0, 7); g.fill();
      });
      g.globalAlpha = 1;
    }

    /* ---------- mechanics ---------- */
    function pan() { return (at(x, 0, z)[0] / W * 2 - 1) * .6; }
    function set(m) { mode = m; t = 0; }
    function say(s) { status.textContent = s; }
    function ready(on) { dropBtn.disabled = !on; }
    function clamp(n, a, b) { return Math.max(a, Math.min(b, n)); }
    function nearest() { var sx = at(x, 0, z)[0]; return parcels.reduce(function (a, b) { return b.gone ? a : !a || Math.abs(at(b.x, 0, b.z)[0] - sx) < Math.abs(at(a.x, 0, a.z)[0] - sx) ? b : a; }, null); }

    // The carriage has mass: it takes a moment to start and to stop, and the head swings from that
    function drive(want, dt, grip) { var was = v; v += clamp(want - v, -grip * dt, grip * dt); x += v * dt; return dt ? (v - was) / dt : 0; }
    function step(dt) {
      var acc = 0, calm = P.calm(), old = x;
      t += dt; clock += dt; kick *= Math.exp(-14 * dt); glint *= Math.exp(-4 * dt); shake = 0;
      if (mode === "idle") {
        acc = drive(held ? held * 175 : target !== null ? clamp((target - x) * 7, -290, 290) : 0, dt, 1150);
        if (x < minX || x > maxX) { x = clamp(x, minX, maxX); acc = -v / Math.max(dt, .008); if (Math.abs(v) > 90) kick = 1.2; v = 0; target = null; held = 0; }
        fingers.to = .55; z += (HOMEZ - z) * Math.min(1, 5 * dt);
      } else if (mode === "latch") {
        acc = drive(0, dt, 1400); fingers.to = .3;
        if (t > .24) { P.audio.play("drop", pan()); vy = 0; set("lower"); }
      } else if (mode === "lower") {
        acc = drive(clamp((aimed.x - x) * 6, -200, 200), dt, 900); z += (aimed.z - z) * Math.min(1, 5.5 * dt); fingers.to = 1;
        var end = FLOOR - aimed.hold; vy = Math.min(vy + 560 * dt, 240, (end - y) * 7 + 22); y = Math.min(end, y + vy * dt);
        if (y === end && Math.abs(aimed.x - x) < 1.5) { x = aimed.x; v = 0; z = aimed.z; aimed.sq = .045; set("contact"); }
      } else if (mode === "contact") {
        aimed.sq = .045 * Math.max(0, 1 - t / .16);
        if (t > .16) { aimed.sq = 0; grabbed = aimed; fingers.to = 0; glint = 1; P.audio.play("grip", pan()); M.microThump(glass, .7); set("bite"); }
      } else if (mode === "bite") {
        if (!calm) shake = Math.sin(t * 78) * 1.1 * Math.exp(-t * 9);
        if (t > .42) { vy = 0; if (!calm) swingV += (Math.random() < .5 ? -1 : 1) * .5; set("lift"); }
      } else if (mode === "lift") {
        vy = Math.min(vy + 300 * dt, 165, (y - REST) * 6 + 14); y = Math.max(REST, y - vy * dt);
        if (slipThis && y < 150) {
          grabbed.vy = 0; grabbed.spin = grabbed.r; grabbed = null; slipThis = false; fingers.to = .8;
          P.audio.play("slip"); say(V.slip); set("retract");
        } else if (y === REST) set("carry");
      } else if (mode === "retract") {
        acc = drive(0, dt, 900); y = Math.max(REST, y - 170 * dt); z += (HOMEZ - z) * Math.min(1, 4 * dt);
        if (y === REST && t > .7) { set("idle"); target = null; aimed = null; ready(true); }
      } else if (mode === "carry") {
        acc = drive(clamp((CHUTE - x) * 4.5, W > 400 ? -330 : -210, W > 400 ? 330 : 210), dt, 620); z += ((HATCH[2] + HATCH[3]) / 2 - .06 - z) * Math.min(1, 4 * dt);
        if (Math.abs(CHUTE - x) < 1 && (Math.abs(swing) < .07 || t > 3)) { v = 0; set("release"); }
      } else if (mode === "release") {
        fingers.to = 1;
        if (grabbed && t > .1) { grabbed.vy = 0; grabbed.spin = grabbed.r; grabbed.falling = true; grabbed = null; }
        if (aimed.gone && t > 1.05) { set("reveal"); win(); }
      } else if (mode === "home") {
        acc = drive(clamp((W / 2 - 20 - x) * 4, -240, 240), dt, 700); z += (HOMEZ - z) * Math.min(1, 3 * dt); fingers.to = .55;
        if (Math.abs(W / 2 - 20 - x) < 3) { set("idle"); target = null; aimed = null; ready(true); }
      }
      fingers.step(dt); door.step(dt);
      tick += Math.abs(x - old); if (tick > 17) { tick = 0; P.audio.play("slide", pan()); }
      // pendulum
      if (calm) swing = swingV = 0;
      else for (var i = 0, h = dt / 4, w = grabbed ? 5.2 : 6.6; i < 4; i++) { swingV += (-w * w * swing - 1.7 * swingV - acc * .0105) * h; swing = clamp(swing + swingV * h, -.36, .36); }
      if (grabbed) { var hd = headAt(); grabbed.x = hd[0]; grabbed.z = z; grabbed.r = -swing * .9 + shake * .01; grabbed.lift = FLOOR - hd[1] - grabbed.hold; }
      parcels.forEach(fall.bind(null, dt));
    }
    function fall(dt, p) {
      if (p === grabbed || p.gone) return;
      if (p.landed !== undefined) { p.landed += dt; p.sq = p.landed < .5 ? .1 * M.spring(p.landed, 3.4, .32) : 0; if (p.landed >= .5) delete p.landed; }
      if (p.falling && p.lift <= 0) { // on the hatch: a beat, the door gives way, down it goes
        p.wait = (p.wait || 0) + dt;
        if (p.wait < .1) return;
        door.to = 1.32; p.vy += G * .7 * dt; p.lift -= p.vy * dt;
        if (p.lift < -78) { p.gone = true; p.falling = false; door.to = 0; }
        return;
      }
      if (p.lift <= 0 && !p.vy) return;
      p.vy += G * dt; p.lift -= p.vy * dt; if (p.spin) p.r = p.spin *= Math.exp(-5 * dt);
      if (p.lift <= 0) {
        p.lift = 0; p.r = p.spin = 0;
        if (p.falling) { p.vy = 0; p.wait = 0; p.sq = .06; P.audio.play("flap", .5); M.microThump(glass, .8); }
        else { p.vy = p.vy > 130 ? -p.vy * .24 : 0; if (!p.vy) { p.landed = 0; } else p.lift = .01; }
      }
    }

    function drop() {
      if (mode !== "idle") return;
      aimed = nearest();
      // At most one charming slip, never twice in a row: every second drop is guaranteed.
      slipThis = S.drops % 2 === 0 && Math.random() < .3;
      P.save({ drops: slipThis ? S.drops + 1 : 0 });
      parcels.forEach(function (p) { p.glow = p.r = p.sq = 0; });
      held = 0; target = null; ready(false); say(V.working); kick = 2.6; glint = .8;
      P.audio.play("latch", pan()); M.microThump(glass, 1); set("latch");
    }
    function win() {
      var left = V.cards.filter(function (c) { return !P.owned(c.id); }), card = P.pick(left.length ? left : V.cards), won = aimed;
      if (left.length) P.save({ cards: S.cards.concat(card.id) });
      renderShelf();
      P.showCard(card, function () { // a new parcel takes the empty place
        won.gone = won.falling = false; won.x = won.home; won.z = won.homeZ; won.r = 0; won.vy = 1; won.lift = 190;
        say(P.countCards() === 6 ? V.allFound : V.ready); set("home");
      }, true);
    }
    function loop(dt) { if (cv.width !== Math.round(cv.clientWidth * ratio())) fit(); step(dt); draw(); }
    function ratio() { return Math.min(2, window.devicePixelRatio || 1); }

    function hold(dir) {
      function stop() { held = 0; }
      return { onpointerdown: function () { if (mode === "idle") { target = null; held = dir; } }, onpointerup: stop, onpointerleave: stop, onpointercancel: stop,
        onkeydown: function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); target = clamp(x + dir * 24, minX, maxX); } },
        oncontextmenu: function (e) { e.preventDefault(); } };
    }
    // Wide glass on a laptop, square glass in the pocket
    function fit() {
      var w = P.wide() ? 600 : 340, changed = w !== W || !parcels.length;
      W = w; CX = W / 2; minX = 38; maxX = W - 114; CHUTE = W - 57; HATCH = [W - 88, W - 26, .12, .56];
      if (changed) {
        if (mode === "idle" || mode === "home") { x = W / 2 - 20; target = null; v = 0; stock(); }
        else { // turned mid-play: finish as if the claw had just come home
          var showing = mode === "reveal"; stock(); grabbed = null; slipThis = false; y = REST; x = W / 2 - 20; v = swing = swingV = 0; door.x = door.v = door.to = 0; aimed = parcels[0];
          if (!showing) { set("idle"); aimed = null; ready(true); say(V.ready); }
        }
      }
      if (!cv.clientWidth) return;
      cv.width = Math.round(cv.clientWidth * ratio()); cv.height = Math.round(cv.clientHeight * ratio()); scale = cv.width / W;
      paintRoom(); draw();
    }
    // Arrows hold the claw's direction, Space or Enter drops. Returns true when the key was used.
    function key(e) {
      if (tabs.current() !== "claw") return false;
      var dir = e.key === "ArrowLeft" ? -1 : e.key === "ArrowRight" ? 1 : 0;
      if (dir) {
        if (e.target.getAttribute && e.target.getAttribute("role") === "tab") return false;
        if (mode === "idle" && !e.repeat) { target = null; held = keyDir = dir; }
        return true;
      }
      if ((e.key === " " || e.key === "Enter") && !(e.target.closest && e.target.closest("button, a"))) { if (!e.repeat) drop(); return true; }
      return false;
    }
    document.addEventListener("keyup", function (e) { if (keyDir && (e.key === "ArrowLeft" || e.key === "ArrowRight")) held = keyDir = 0; });
    window.addEventListener("blur", function () { held = keyDir = 0; });

    /* ---------- archive shelf ---------- */
    function renderShelf() {
      count.textContent = P.progress();
      P.clear(shelf);
      V.cards.concat(V.secret).forEach(function (c) {
        var has = P.owned(c.id), secret = c.id === "hibiscus";
        var slot = el("button.slot" + (has ? ".has.brass" : ".locked") + (secret ? ".pedestal" : ""), {
          "aria-label": has ? c.no + " " + c.name : c.no + ", locked",
          onclick: function () { P.audio.play("tap"); if (has) P.showCard(c); else P.toast(secret ? V.secretLocked : V.locked); }
        }, el("span.slot-no", {}, c.no), el("span.slot-art", {}, P.pic(c.id, "")),
          el("span.slot-name", {}, has ? c.name : secret ? "Golden Hibiscus" : "Still boxed"),
          el("span.slot-sub", {}, has ? c.voucher : secret ? "reserved" : "not yet met"), has && S.stamps[c.id] ? el("span.slot-stamp", {}, V.pass.mark) : null, has ? el("i.glint") : null);
        shelf.append(has ? M.tilt(slot, 4) : slot);
      });
      if (S.polaroid) shelf.append(el("button.slot.has.brass.pedestal", { onclick: P.showPolaroid }, el("span.slot-no", {}, "KEEPSAKE"),
        el("span.slot-art", {}, P.pic("hero-bear", "")), el("span.slot-name", {}, C.BEAR.polaroid.title), el("span.slot-sub", {}, C.BEAR.polaroid.caption)));
    }
    function run() { if (tabs.current() === "claw") { fit(); M.loop(loop); } else M.stop(loop); }

    return {
      build: function (root) {
        P.header(root, "02", "BLIND.BOX", V.title, V.intro);
        for (var i = 0; i < 21; i++) motes.push({ l: i % 3, v: .018 + Math.random() * .03, p: Math.random(), f: .2 + Math.random() * .4, w: Math.random() * .9, a: .25 + Math.random() * .5, s: .4 + Math.random() * .8 });
        cv = el("canvas", { role: "img", "aria-label": "Claw machine with gift parcels" }); g = cv.getContext("2d");
        function aim(e) { if (mode !== "idle") return; var r = cv.getBoundingClientRect(); target = clamp(CX + ((e.clientX - r.left) / r.width * W - CX) / size(z), minX, maxX); }
        var down = false;
        glass = el("div.glass", { onpointerdown: function (e) { down = true; try { glass.setPointerCapture(e.pointerId); } catch (x2) { /* fine */ } aim(e); },
          onpointermove: function (e) { if (down) aim(e); }, onpointerup: function () { down = false; }, onpointercancel: function () { down = false; } }, cv, el("i.shine"));
        status = el("p.status", { "aria-live": "polite" }, V.ready);
        dropBtn = el("button.btn.accent.dropbtn", { onclick: drop }, P.icon("drop"), "DROP", el("kbd", { "aria-hidden": "true" }, "SPACE"));
        var L = hold(-1), R = hold(1); L["aria-label"] = "Move claw left"; R["aria-label"] = "Move claw right";
        var play = el("div", {}, el("div.vitrine", {}, el("div.vitrine-top", {}, P.woven(), el("span", {}, "BLIND BOX")), glass,
          el("div.controls", {}, el("button.btn.knob", L, P.icon("left")), dropBtn, el("button.btn.knob", R, P.icon("right")))), status);
        count = el("b"); shelf = el("div.shelf");
        tabs = P.tabs("Blind box", [{ id: "claw", label: "Showcase", panel: play },
          { id: "shelf", label: "Archive shelf", panel: el("div", {}, el("div.shelf-top", {}, el("span.label", {}, "COLLECTED"), count), shelf) }], function (id) {
          if (!count || !root.isConnected || root.hidden) return;
          renderShelf(); run(); if (id === "shelf") M.stagger(shelf.children, 40);
        });
        root.append(tabs.node); renderShelf();
        window.addEventListener("resize", function () { if (P.current() === "box") run(); });
      },
      layout: function () { if (P.current() === "box") run(); },
      key: key,
      enter: function (arg) { renderShelf(); if (arg === "shelf") tabs.show("shelf"); run(); },
      leave: function () { M.stop(loop); held = keyDir = 0; },
      refresh: function () { if (shelf) renderShelf(); },
      state: function () { return { x: x, screen: at(x, 0, z)[0] / W, mode: mode, door: door.x, swing: swing, width: W }; }
    };
  })();
})();
