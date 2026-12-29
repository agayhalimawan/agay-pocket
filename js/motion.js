/* Living motion: one clock, one spring, visual thumps, staggered entrances and a small particle layer.
   Only transform, translate, scale, rotate, opacity and clip-path ever move. */
(function () {
  "use strict";
  var P = window.POCKET, M = (P.motion = {});
  var EASE = (M.ease = "cubic-bezier(.22,1,.36,1)");
  M.k = (window.POCKET_CONFIG || {}).MOTION_INTENSITY === "soft" ? .55 : 1; // scales tilts and particle counts

  /* ---------- clock: every canvas loop shares it. It stops with the tab and when nothing runs. ---------- */
  var jobs = [], raf = 0, prev = 0;
  function frame(now) {
    var dt = Math.max(0, Math.min(.05, (now - prev) / 1000)); prev = now;
    jobs.slice().forEach(function (j) { if (jobs.indexOf(j) >= 0 && j(dt, now / 1000) === false) M.stop(j); });
    raf = jobs.length && !document.hidden ? requestAnimationFrame(frame) : 0;
  }
  function wake() { if (!raf && jobs.length && !document.hidden) { prev = performance.now(); raf = requestAnimationFrame(frame); } }
  M.loop = function (fn) { if (jobs.indexOf(fn) < 0) jobs.push(fn); wake(); return fn; }; // fn(dt, time); return false to end
  M.stop = function (fn) { jobs = jobs.filter(function (j) { return j !== fn; }); };
  M.running = function () { return jobs.length; };
  document.addEventListener("visibilitychange", function () { if (document.hidden) { cancelAnimationFrame(raf); raf = 0; } else wake(); });

  /* ---------- damped spring ---------- */
  // Distance left at time t for a unit spring: 1 at the start, one soft overshoot at zeta .7, then 0
  M.spring = function (t, hz, zeta) {
    var w = 2 * Math.PI * hz, d = w * Math.sqrt(1 - zeta * zeta);
    return Math.exp(-zeta * w * t) * (Math.cos(d * t) + zeta * w / d * Math.sin(d * t));
  };
  // A stateful spring for canvas work: s.x follows s.to
  M.follow = function (x, hz, zeta) {
    var w = 2 * Math.PI * hz;
    return { x: x, v: 0, to: x, step: function (dt) {
      for (var n = Math.ceil(dt / .008), h = dt / n; n--;) { this.v += (w * w * (this.to - this.x) - 2 * zeta * w * this.v) * h; this.x += this.v * h; }
      return this.x;
    } };
  };

  /* ---------- element choreography: sampled once, then the compositor plays it ---------- */
  function anim(node, frames, opts) {
    if (!node || !node.animate) return null;
    var a = node.animate(frames, opts); a.onfinish = opts.done || null; return a;
  }
  // act(node, seconds, fn): fn(t seconds, p 0..1) returns the style at that moment
  M.act = function (node, dur, fn, opts) {
    opts = opts || {};
    if (P.calm()) { if (opts.done) opts.done(); return null; }
    var frames = [], n = Math.max(8, Math.round(dur * 40));
    for (var i = 0; i <= n; i++) frames.push(fn(dur * i / n, i / n));
    return anim(node, frames, { duration: dur * 1000, delay: opts.delay || 0, fill: opts.fill || "backwards", easing: "linear", done: opts.done });
  };
  // Settle from an offset, by spring. from: { x, y, r (deg), s (scale) }
  M.settle = function (node, from, opts) {
    opts = opts || {};
    return M.act(node, opts.dur || .7, function (t, p) {
      var k = p === 1 ? 0 : M.spring(t, opts.hz || 2.1, opts.zeta || .72);
      return { translate: (from.x || 0) * k + "px " + (from.y || 0) * k + "px", rotate: (from.r || 0) * k + "deg", scale: String(1 + ((from.s || 1) - 1) * k), opacity: opts.fade === false ? 1 : Math.min(1, t / .14) };
    }, opts);
  };
  // Soft vinyl toy landing: squash, stretch, rest. The base stays on the ground.
  M.squash = function (node, amount, opts) {
    amount = amount || .07;
    return M.act(node, .75, function (t, p) {
      var k = p === 1 ? 0 : t < .09 ? Math.sin(t / .09 * Math.PI / 2) : M.spring(t - .09, 2.4, .3) * Math.exp(-(t - .09) * 2.4);
      return { scale: (1 + amount * .72 * k) + " " + (1 - amount * k) };
    }, opts);
  };
  // A 1-2px kick of the cabinet where a phone would buzz
  M.microThump = function (node, intensity) {
    var a = Math.min(2, (intensity || 1) * 1.4) * M.k;
    try { if (navigator.vibrate) navigator.vibrate(8); } catch (e) { /* no haptics */ }
    return M.act(node, .2, function (t, p) { return { translate: "0 " + (p === 1 ? 0 : a * Math.exp(-t * 17) * Math.sin(t * 74)).toFixed(2) + "px" }; });
  };
  // Neighbours arrive one after another; the whole ripple stays under 360 ms per item
  M.stagger = function (nodes, gap) {
    if (P.calm()) return;
    [].forEach.call(nodes, function (n, i) {
      anim(n, [{ opacity: 0, translate: "0 14px", scale: ".985" }, { opacity: 1, translate: "0 0", scale: "1" }], { duration: 340, delay: i * (gap || 45), easing: EASE, fill: "backwards" });
    });
  };
  M.fade = function (node, from, to, ms, done) { return anim(node, [{ opacity: from }, { opacity: to }], { duration: P.calm() ? 160 : ms, easing: "ease-out", fill: "both", done: done }); };

  // Tilt a card towards a finger or cursor and move its highlight
  M.tilt = function (card, max) {
    max *= M.k;
    function move(e) {
      var r = card.getBoundingClientRect(), x = Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)), y = Math.max(0, Math.min(1, (e.clientY - r.top) / r.height)), st = card.style;
      st.setProperty("--mx", x * 100 + "%"); st.setProperty("--my", y * 100 + "%");
      if (!P.calm()) { st.setProperty("--ry", (x - .5) * 2 * max + "deg"); st.setProperty("--rx", (.5 - y) * 2 * max + "deg"); }
      card.classList.add("lit");
    }
    function rest() { card.classList.remove("lit"); card.style.setProperty("--rx", "0deg"); card.style.setProperty("--ry", "0deg"); }
    card.addEventListener("pointermove", move); card.addEventListener("pointerdown", move);
    ["pointerleave", "pointercancel"].forEach(function (n) { card.addEventListener(n, rest); });
    return card;
  };

  /* ---------- particles: one canvas above everything, alive only while something is in the air ---------- */
  var sheet = null, g = null, bits = [], dpr = 1;
  function rnd(a, b) { return a + Math.random() * (b - a); }
  function heart() { g.beginPath(); g.moveTo(0, .9); g.bezierCurveTo(-1.5, -.1, -.85, -1.15, 0, -.4); g.bezierCurveTo(.85, -1.15, 1.5, -.1, 0, .9); }
  var KIND = {
    // make(bit, i) sets the start; move(bit, dt) steers; draw(bit, alpha) paints around 0,0 at size 1
    ember: { life: [1.2, 2.1], make: function (b, i, n) { var a = rnd(0, 6.28), v = rnd(14, 62), wide = Math.min(46, n * 2); b.x += rnd(-wide, wide); b.y += rnd(-wide, wide) * .3; b.vx = Math.cos(a) * v; b.vy = Math.sin(a) * v * .6 - 34; b.s = rnd(1.2, 2.6); },
      move: function (b, dt) { b.vx *= 1 - 1.5 * dt; b.vy += (-26 - b.vy) * dt; },
      draw: function () { g.fillStyle = "rgba(240,176,84,.22)"; g.beginPath(); g.arc(0, 0, 2.3, 0, 7); g.fill(); g.fillStyle = "#ffdf9f"; g.beginPath(); g.arc(0, 0, .8, 0, 7); g.fill(); } },
    heart: { life: [1.5, 2], make: function (b, i) { b.vx = 0; b.vy = -rnd(46, 60); b.s = rnd(5.5, 8); b.sway = rnd(9, 15) * (i % 2 ? 1 : -1); b.delay = i * .13; b.ink = i % 2; },
      move: function (b, dt) { b.vy *= 1 - .35 * dt; b.vx = b.sway * 2.6 * Math.cos(b.t * 2.6); b.r = b.vx * .008; },
      draw: function (b) { heart(); g.fillStyle = b.ink ? "#8f3a2c" : "#c9a45c"; g.fill(); g.lineWidth = .1; g.strokeStyle = "rgba(255,240,206,.75)"; g.stroke(); } },
    flake: { life: [.7, 1.25], make: function (b) { b.vx = rnd(-40, 40); b.vy = rnd(-70, 10); b.s = rnd(1.3, 3.1); b.spin = rnd(-9, 9); b.c = P.pick(["#d9ba78", "#f0dcae", "#b48e49", "#c9a45c"]); b.g = 430; b.w = rnd(.5, 1.4); },
      move: function (b, dt) { b.vy += b.g * dt; b.vx *= 1 - 1.6 * dt; b.r += b.spin * dt; },
      draw: function (b) { g.fillStyle = b.c; g.scale(1, Math.abs(Math.cos(b.t * 9 + b.w * 5)) * .8 + .2); g.fillRect(-b.w, -.6, b.w * 2, 1.2); } },
    crumb: { life: [.45, .75], make: function (b) { b.vx = rnd(-56, 56); b.vy = rnd(-110, -40); b.s = rnd(1, 2); b.c = P.pick(["#a9713c", "#6f452a", "#c8955a"]); b.g = 520; },
      move: function (b, dt) { b.vy += b.g * dt; }, draw: function (b) { g.fillStyle = b.c; g.beginPath(); g.moveTo(-1, .3); g.lineTo(-.2, -.9); g.lineTo(1, -.1); g.lineTo(.3, .9); g.fill(); } },
    ink: { life: [.9, 1.3], make: function (b) { var a = rnd(0, 6.28), d = rnd(.86, 1.15); b.x += Math.cos(a) * 98 * d; b.y += Math.sin(a) * 36 * d; b.vx = b.vy = 0; b.s = rnd(.5, 1.7); },
      move: function () {}, draw: function () { g.fillStyle = "#9c2f23"; g.beginPath(); g.arc(0, 0, 1, 0, 7); g.fill(); } },
    petal: { life: [4.2, 6.4], make: function (b, i, n) { b.x = innerWidth * (i + rnd(.1, .9)) / n; b.y = rnd(-90, -14); b.vy = rnd(66, 104) * innerHeight / 800; b.sway = rnd(22, 46); b.f = rnd(.9, 1.5); b.p = rnd(0, 6.28); b.s = rnd(7, 12); b.delay = rnd(0, 1.5); },
      move: function (b) { b.vx = b.sway * Math.cos(b.t * b.f + b.p) * b.f; b.r = Math.sin(b.t * b.f + b.p) * .9; },
      draw: function (b) { g.scale(1, .55 + .45 * Math.cos(b.t * b.f * 1.3)); g.beginPath(); g.moveTo(0, 1); g.bezierCurveTo(-1.1, .4, -.9, -.9, -.1, -1); g.bezierCurveTo(.1, -.78, .2, -.86, .34, -1); g.bezierCurveTo(1.05, -.6, .9, .5, 0, 1); g.fillStyle = "#e4bf6e"; g.fill(); g.beginPath(); g.moveTo(0, .9); g.quadraticCurveTo(-.16, 0, .05, -.7); g.lineWidth = .09; g.strokeStyle = "rgba(140,88,30,.6)"; g.stroke(); } }
  };
  function mount() {
    if (!sheet) { sheet = P.el("canvas.fx", { "aria-hidden": "true" }); g = sheet.getContext("2d"); if ("popover" in sheet) sheet.setAttribute("popover", "manual"); document.body.append(sheet); }
    dpr = Math.min(2, window.devicePixelRatio || 1);
    if (sheet.width !== Math.round(innerWidth * dpr) || sheet.height !== Math.round(innerHeight * dpr)) { sheet.width = Math.round(innerWidth * dpr); sheet.height = Math.round(innerHeight * dpr); }
    try { if (sheet.matches(":popover-open")) sheet.hidePopover(); sheet.showPopover(); } catch (e) { sheet.style.display = "block"; } // the top layer keeps it above dialogs
  }
  function drawBits(dt) {
    g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, innerWidth, innerHeight);
    bits = bits.filter(function (b) {
      if (b.delay > 0) { b.delay -= dt; return true; }
      b.t += dt; if (b.t >= b.life) return false;
      KIND[b.kind].move(b, dt); b.x += b.vx * dt; b.y += b.vy * dt;
      g.save(); g.translate(b.x, b.y); g.rotate(b.r); g.scale(b.s, b.s);
      g.globalAlpha = Math.min(1, b.t / .12, (b.life - b.t) / (b.life * .4)); KIND[b.kind].draw(b); g.restore();
      return true;
    });
    if (bits.length) return true;
    try { sheet.hidePopover(); } catch (e) { sheet.style.display = "none"; }
    return false;
  }
  // burst("heart", x, y, 3) in page pixels
  M.burst = function (kind, x, y, count) {
    if (P.calm()) return;
    var n = Math.max(1, Math.round(count * (kind === "heart" ? 1 : M.k)));
    if (!bits.length) mount();
    for (var i = 0; i < n && bits.length < 160; i++) {
      var K = KIND[kind], b = { kind: kind, x: x, y: y, t: 0, r: 0, delay: 0, life: rnd(K.life[0], K.life[1]) };
      K.make(b, i, n); bits.push(b);
    }
    M.loop(drawBits);
  };
  M.burstFrom = function (node, kind, count, py) {
    if (!node.isConnected || !node.getClientRects().length) return;
    var r = node.getBoundingClientRect(); M.burst(kind, r.left + r.width / 2, r.top + r.height * (py === undefined ? .5 : py), count);
  };
  // The older names, used across the views
  P.motes = function (x, y, count) { M.burst("ember", x, y, count || 12); };
  P.motesFrom = function (node, count) { M.burstFrom(node, "ember", count); };

  /* ---------- a small living flame for the torch ---------- */
  var flames = 0;
  P.flame = function () {
    var n = ++flames; // each drawing owns its gradients, because a hidden one may not lend them
    return P.el("i.flame", { "aria-hidden": "true" }, P.svg("0 0 60 100", '<defs><radialGradient id="fl1' + n + '" cx=".5" cy=".78" r=".75"><stop offset="0" stop-color="#ffb347" stop-opacity=".95"/><stop offset=".55" stop-color="#ee7a24" stop-opacity=".7"/><stop offset="1" stop-color="#d9531a" stop-opacity="0"/></radialGradient><radialGradient id="fl2' + n + '" cx=".5" cy=".8" r=".7"><stop offset="0" stop-color="#ffe29a"/><stop offset=".6" stop-color="#ffb84d" stop-opacity=".85"/><stop offset="1" stop-color="#ff9a30" stop-opacity="0"/></radialGradient></defs>' +
      '<path class="f1" d="M30 98C12 98 7 82 11 66 14 53 24 48 24 32c0-9-3-15-5-20 13 6 20 18 20 29 0 6-1 9 0 12 4-3 6-8 6-13 7 9 10 20 7 33-3 15-10 25-22 25Z" fill="url(#fl1' + n + ')"/>' +
      '<path class="f2" d="M30 97c-11 0-15-10-12-21 3-9 10-13 10-25 9 6 13 15 12 24 3-2 4-5 4-8 5 14 0 30-14 30Z" fill="url(#fl2' + n + ')"/><path class="f3" d="M30 96c-6 0-9-6-7-13 2-5 6-8 6-15 7 6 10 13 9 19-1 6-4 9-8 9Z" fill="#fff3cf"/>'),
      P.el("i.spark"), P.el("i.spark"), P.el("i.spark"));
  };
})();
