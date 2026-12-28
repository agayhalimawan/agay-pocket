/* CORNER.BEAR, BLIND.BOX, CAFE.RECEIPT and SECRET.DESK.
   Each view is { build(root), enter(), leave() } and is registered on POCKET.views. */
(function () {
  "use strict";
  var P = window.POCKET, C = window.POCKET_CONFIG, S = P.state, el = P.el;
  P.views = P.views || {};

  function header(root, no, code, title, intro) {
    root.append(el("header.head", {},
      el("div.head-row", {},
        el("button.back", { onclick: function () { P.go("home"); } }, P.icon("back"), "ATELIER"),
        el("span.code", {}, no + " · " + code)),
      el("h1", {}, title),
      intro ? el("p.intro", {}, intro) : null));
  }
  P.header = header;

  // Tabs with proper roles; returns {node, show(id)}
  P.tabs = function (label, defs, onshow) {
    var bar = el("div.tabs", { role: "tablist", "aria-label": label }), panels = el("div.panels"), btns = {}, current = null;
    function show(id) {
      if (current === id) return;
      var old = current; current = id;
      defs.forEach(function (d) {
        var on = d.id === id;
        btns[d.id].setAttribute("aria-selected", on);
        btns[d.id].tabIndex = on ? 0 : -1;
        d.panel.hidden = !on;
      });
      if (onshow) onshow(id, old);
    }
    defs.forEach(function (d, i) {
      var b = btns[d.id] = el("button.tab", { role: "tab", id: "tab-" + d.id, "aria-controls": "panel-" + d.id,
        onclick: function () { P.audio.play("tap"); show(d.id); },
        onkeydown: function (e) {
          var step = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
          if (!step) return;
          var next = defs[(i + step + defs.length) % defs.length];
          show(next.id); btns[next.id].focus();
        } }, d.label);
      d.panel.id = "panel-" + d.id;
      d.panel.setAttribute("role", "tabpanel"); d.panel.setAttribute("aria-labelledby", "tab-" + d.id);
      bar.append(b); panels.append(d.panel);
    });
    show(defs[0].id);
    return { node: el("div", {}, bar, panels), show: show, current: function () { return current; } };
  };

  /* =====================================================  01 CORNER.BEAR  */
  P.phase = function () {
    var h = new Date().getHours();
    return h >= 5 && h < 8 ? "dawn" : h >= 8 && h < 11 ? "morning" : h >= 11 && h < 16 ? "day" : h >= 16 && h < 19 ? "golden" : "night";
  };

  /* The bear in the window, shared by CORNER.BEAR and the laptop wing. say(text) receives his lines. */
  var lastPat = 0;
  function love(n) {
    P.save({ affection: Math.min(100, S.affection + n) });
    if (S.affection === 100 && !S.polaroid) {
      P.save({ polaroid: true });
      setTimeout(function () { P.audio.play("reveal", "SECRET"); P.showPolaroid(); }, 700);
    }
  }
  function propArt(id) {
    if (id === "glasses") return P.svg("0 0 200 80", '<g fill="rgba(255,255,255,.12)" stroke="#2b1f1a" stroke-width="7"><circle cx="50" cy="40" r="35"/><circle cx="150" cy="40" r="35"/><path d="M85 36q15-12 30 0" fill="none"/></g><path d="M30 26q8-10 20-10M130 26q8-10 20-10" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".6"/>');
    if (id === "cloud") return P.svg("0 0 100 90", '<path d="M24 50a15 15 0 0 1 2-30 22 22 0 0 1 42-4 17 17 0 0 1 8 34z" fill="#f3ede4" stroke="#6b5a52" stroke-width="2.5" stroke-linejoin="round"/><g class="rain" stroke="#8195a6" stroke-width="3" stroke-linecap="round"><path d="m32 60-4 10"/><path d="m50 62-4 12"/><path d="m68 60-4 10"/></g>');
    return P.pic(id, "");
  }
  P.bearScene = function (say) {
    var B = C.BEAR, propNodes = {}, blushTimer, phaseTag = el("span.phase"), travel = 0, last = null;
    var wrap = el("div.bear", {}, P.pic("hero-bear", C.HER_NAME + "'s corner bear, holding a torch", { eager: true }), el("i.cheek.l"), el("i.cheek.r"));
    function pat(x, y) {
      var now = Date.now();
      if (now - lastPat < 420) return;
      lastPat = now;
      love(6); P.audio.play("pat", S.affection); P.motes(x, y, 7);
      wrap.classList.add("blush"); clearTimeout(blushTimer);
      blushTimer = setTimeout(function () { wrap.classList.remove("blush"); }, 1800);
      if (Math.random() < .45 || S.affection <= 6) say(P.pick(B.pat));
    }
    function patHead() { var r = zone.getBoundingClientRect(); pat(r.left + r.width / 2, r.top + r.height / 3); }
    var zone = el("button.patzone", { "aria-label": "Pat the bear's head",
      onpointerdown: function (e) { last = [e.clientX, e.clientY]; travel = 0; try { zone.setPointerCapture(e.pointerId); } catch (x) { /* fine */ } },
      onpointermove: function (e) {
        if (!last) return;
        travel += Math.hypot(e.clientX - last[0], e.clientY - last[1]); last = [e.clientX, e.clientY];
        if (travel > 70) { travel = 0; pat(e.clientX, e.clientY); }
      },
      onpointerup: function () { last = null; }, onpointercancel: function () { last = null; },
      onclick: function (e) { if (e.clientX || e.clientY) pat(e.clientX, e.clientY); else patHead(); } });
    B.props.forEach(function (p) { propNodes[p.id] = el("div.prop." + p.id, {}, propArt(p.id)); });
    ["glasses", "bow", "hibiscus", "star"].forEach(function (id) { if (propNodes[id]) wrap.append(propNodes[id]); });
    wrap.append(zone);
    var scene = el("div.scene.brass", {},
      el("div.arch", {}, el("i.sun"), el("i.stars"), P.svg("0 0 400 120", '<path d="M0 120V84q40-22 84-8 40-40 92-14 52-34 100 2 62-26 124 12v44z"/>', "hills"), el("i.mullion")),
      el("i.torchglow"), P.dust(9), el("i.sill"), propNodes.books || null, propNodes.cloud || null, el("i.contact"), wrap, phaseTag, P.woven());
    function dress() { Object.keys(propNodes).forEach(function (id) { propNodes[id].hidden = S.props.indexOf(id) < 0; }); }
    P.watch(function (patch) { if (patch.props) dress(); });
    dress();
    return {
      node: scene, say: say, patHead: patHead,
      sky: function () { var p = P.phase(); scene.setAttribute("data-phase", p); phaseTag.textContent = B.phases[p]; },
      serve: function (kind) {
        P.audio.play(kind === "latte" ? "pour" : "crunch");
        say(P.pick(B[kind])); love(4);
        var plate = el("div.served", {}, P.pic(kind === "latte" ? "latte" : "cookies", ""),
          kind === "latte" ? P.svg("0 0 60 60", '<path d="M18 54c-8-12 8-18 0-32M32 52c-8-12 8-18 0-34M46 54c-8-12 8-18 0-32"/>', "steam") : null);
        scene.querySelectorAll(".served").forEach(function (n) { n.remove(); });
        scene.append(plate);
        setTimeout(function () { plate.classList.add("gone"); setTimeout(function () { plate.remove(); }, 600); }, 3600);
      }
    };
  };
  P.gauge = function () {
    var needle = el("i.needle"), value = el("b"), scale = el("div.gauge-scale", { role: "meter", "aria-label": "Affection", "aria-valuemin": 0, "aria-valuemax": 100 }, needle);
    function paint(patch) {
      if (patch && patch.affection === undefined) return;
      needle.style.left = S.affection + "%"; value.textContent = S.affection + "%"; scale.setAttribute("aria-valuenow", S.affection);
    }
    P.watch(paint); paint();
    return el("div.gauge", {}, el("div.gauge-top", {}, el("span.label", {}, "AFFECTION"), value), scale);
  };

  P.views.bear = (function () {
    var B = C.BEAR, bear, bubble, skyTimer;
    function say(t) { bubble.textContent = t; if (!P.calm() && bubble.animate) bubble.animate([{ opacity: 0, transform: "translateY(4px)" }, { opacity: 1, transform: "none" }], { duration: 420, easing: "cubic-bezier(.22,1,.36,1)" }); }
    return {
      build: function (root) {
        header(root, "01", "CORNER.BEAR", B.title, B.intro);
        bubble = el("p.bubble", { "aria-live": "polite" });
        bear = P.bearScene(say);
        root.append(el("div.corner-desk", {}, bear.node, el("div", {}, bubble, P.gauge(),
          el("div.row.treats", {},
            el("button.btn.treat", { onclick: function () { bear.serve("latte"); } }, P.pic("latte", ""), B.latteLabel),
            el("button.btn.treat", { onclick: function () { bear.serve("cookie"); } }, P.pic("cookies", ""), B.cookieLabel)),
          el("h2", {}, B.propsTitle),
          el("div.props", {}, B.props.map(function (p) {
            var b = el("button.propbtn", { "aria-pressed": String(S.props.indexOf(p.id) >= 0), onclick: function () {
              var on = S.props.indexOf(p.id) < 0;
              P.save({ props: on ? S.props.concat(p.id) : S.props.filter(function (x) { return x !== p.id; }) });
              b.setAttribute("aria-pressed", String(on)); P.audio.play("tap");
            } }, el("span.propart", {}, propArt(p.id)), p.label);
            return b;
          })))));
      },
      enter: function () { bear.sky(); say(B.idle[P.phase()]); skyTimer = setInterval(bear.sky, 30000); },
      leave: function () { clearInterval(skyTimer); }
    };
  })();

  P.showPolaroid = function () {
    var p = C.BEAR.polaroid;
    P.modal(p.title, [el("div.polaroid", {}, el("div.photo", { "data-phase": "golden" }, P.pic("hero-bear", "Polaroid of the corner bear")), el("p", {}, p.caption)),
      el("p.center", {}, p.note)]);
  };

  /* =====================================================  02 BLIND.BOX  */
  function owned(id) { return id === "hibiscus" ? S.hibiscus : S.cards.indexOf(id) >= 0; }
  P.owned = owned;
  P.countCards = function () { return C.BOX.cards.filter(function (c) { return owned(c.id); }).length; };
  P.progress = function () { var n = P.countCards(); return S.hibiscus ? (n + 1) + " / 7" : n + " / 6"; };

  P.waLink = function (msg) { return "https://wa.me/" + C.WHATSAPP_NUMBER.replace(/\D/g, "") + "?text=" + encodeURIComponent(msg); };

  // Champagne sheen that follows a finger or cursor, with up to 4 degrees of tilt
  function foil(card) {
    function move(e) {
      var r = card.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      x = Math.max(0, Math.min(1, x)); y = Math.max(0, Math.min(1, y));
      card.style.setProperty("--mx", x * 100 + "%"); card.style.setProperty("--my", y * 100 + "%");
      if (!P.calm()) { card.style.setProperty("--ry", (x - .5) * 8 + "deg"); card.style.setProperty("--rx", (.5 - y) * 8 + "deg"); }
      card.classList.add("lit");
    }
    function rest() { card.classList.remove("lit"); card.style.setProperty("--rx", "0deg"); card.style.setProperty("--ry", "0deg"); }
    card.addEventListener("pointermove", move); card.addEventListener("pointerdown", move);
    ["pointerleave", "pointercancel"].forEach(function (n) { card.addEventListener(n, rest); });
    return card;
  }
  P.showCard = function (c, onclose) {
    var v = C.BOX, T = v.pass, X = C.EXTRAS || {}, gold = c.id === "hibiscus" ? ".gold" : "";
    var claim = v.claimMessage + "\n" + c.no + " · " + c.voucher;
    var mark = el("div.stampmark", { "aria-hidden": "true" }), stampBtn = el("button.btn.stampbtn", { onclick: toggle });
    var front = el("div.cardface.front", {}, foil(el("div.excard.brass" + gold, {},
      el("div.excard-top", {}, P.woven(c.no), el("span.rarity", {}, c.rarity)),
      el("div.plinth", {}, P.pic(c.id, c.name)),
      el("h3", {}, c.name), el("p", {}, c.note), el("i.glint"))));
    var back = el("div.cardface.rear", { inert: true }, foil(el("div.excard.pass.brass" + gold, {},
      el("div.excard-top", {}, P.woven(c.no), el("span.rarity", {}, T.label)),
      el("div.pass-main", {}, el("h3", {}, c.voucher), el("p", {}, c.terms)),
      el("div.pass-stub", {}, el("div.cutline"), el("span.label", {}, T.admits), P.barcode(+c.no.slice(-2)), mark),
      stampBtn)));
    var flip = el("div.flip.cardflip", {}, front, back);
    var turnBtn = el("button.btn.primary", { onclick: function () { P.audio.play("whoosh"); turn(!flip.classList.contains("turned")); } }, "");

    function turn(on) {
      flip.classList.toggle("turned", on); front.inert = on; back.inert = !on;
      P.clear(turnBtn).append(P.icon("flip"), on ? X.voucherBack || T.back : X.voucherPass || T.flip);
    }
    function paint() {
      var at = S.stamps[c.id];
      P.clear(mark); mark.hidden = !at;
      if (at) mark.append(el("b", {}, T.mark), el("span", {}, P.receipt.when(at).slice(0, 10)), el("span", {}, C.APP_TITLE));
      P.clear(stampBtn).append(P.icon("stamp"), at ? T.unstamp : T.stamp);
      stampBtn.setAttribute("aria-pressed", String(!!at));
    }
    function toggle() {
      var next = Object.assign({}, S.stamps);
      if (next[c.id]) delete next[c.id]; else next[c.id] = Date.now();
      P.save({ stamps: next }); paint(); P.views.box.refresh();
      if (next[c.id]) { P.audio.play("stamp"); P.toast(T.toast); P.motesFrom(mark, 8); } else P.audio.play("tap");
    }
    turn(false); paint();
    P.modal(c.no, [flip, el("div.row.passrow", {}, turnBtn, P.claimButton(claim))], { onclose: onclose, bare: true });
  };
  // WhatsApp link, or a copy button when DIRECT_WHATSAPP_ENABLED is false
  P.claimButton = function (msg) {
    if (C.DIRECT_WHATSAPP_ENABLED === false) return el("button.btn", { onclick: function () { P.copy(msg, "Claim copied"); } }, P.icon("copy"), (C.EXTRAS || {}).claimCopy || C.BOX.claimCopy);
    return el("a.btn", { href: P.waLink(msg), target: "_blank", rel: "noopener noreferrer" }, P.icon("send"), (C.EXTRAS || {}).claimPass || C.BOX.claim);
  };

  P.views.box = (function () {
    var V = C.BOX, W = 340, FLOOR = 262, CHUTE = 299, REST = 62, SVGNS = "http://www.w3.org/2000/svg";
    var glass, svg, claw, cable, prongL, prongR, status, dropBtn, tabs, shelf, count, raf = 0, prev = 0;
    var LEFT = -260, minX = 30, keyDir = 0; // the wide machine shows 260 more units on the left
    var x = 150, y = REST, open = 1, held = 0, target = null, mode = "idle", t = 0, grabbed = null, slipThis = false, tick = 0, parcels = [];

    function g(parent, attrs, tag) {
      var n = document.createElementNS(SVGNS, tag || "g");
      Object.keys(attrs || {}).forEach(function (k) { n.setAttribute(k, attrs[k]); });
      parent.append(n); return n;
    }
    function parcel(px, i) {
      // [paper, ribbon, width, height]: oat kraft, espresso, sage, cream; champagne ribbons in between
      var k = [["#c79a6b", "#e3c987", 40, 35], ["#5f4232", "#d9bd7d", 36, 43], ["#dccaa8", "#8a4a35", 42, 30], ["#8c9a7c", "#efe2cc", 38, 38], ["#b98a5c", "#4b3226", 40, 32],
        ["#cfae86", "#5d6b52", 36, 41], ["#a97b52", "#e3c987", 42, 34], ["#e3d5ba", "#b08a42", 38, 29], ["#6b4c39", "#efe2cc", 40, 37], ["#99a688", "#5b3c2c", 36, 33]][i % 10], hw = k[2] / 2, h = k[3];
      var shade = g(svg, { cx: 0, cy: 1.5, rx: hw + 5, ry: 4.5, fill: "url(#shade)" }, "ellipse");
      var n = g(svg, { "class": "parcel" });
      g(n, { x: -hw, y: -h + 4, width: k[2], height: h - 4, rx: 2, fill: k[0] }, "rect");
      g(n, { x: -hw, y: -h + 4, width: k[2], height: h - 4, rx: 2, fill: "url(#box)" }, "rect");
      g(n, { x: -hw - 2, y: -h, width: k[2] + 4, height: 9, rx: 2, fill: k[0] }, "rect");
      g(n, { x: -hw - 2, y: -h, width: k[2] + 4, height: 1.2, rx: .6, fill: "#fff", opacity: .3 }, "rect");
      g(n, { x: -hw - 2, y: -h + 8.5, width: k[2] + 4, height: 1.6, fill: "#000", opacity: .2 }, "rect");
      g(n, { x: -3, y: -h, width: 6, height: h, fill: k[1] }, "rect");
      g(n, { x: -3, y: -h, width: 1.4, height: h, fill: "#fff", opacity: .25 }, "rect");
      g(n, { d: "M0 0c-4-9-15-9-13-2 1 3 8 3 13 2Zm0 0c4-9 15-9 13-2-1 3-8 3-13 2Z", fill: k[1], transform: "translate(0 " + -h + ")" }, "path");
      var p = { x: px, y: FLOOR, home: px, n: n, vy: 0, hold: h + 20, shade: shade };
      place(p); return p;
    }
    function place(p) {
      p.n.setAttribute("transform", "translate(" + p.x.toFixed(2) + " " + p.y.toFixed(2) + ")");
      var up = Math.max(0, Math.min(1, (FLOOR - p.y) / 90)); // the shadow softens as the parcel rises, and never falls into the chute
      p.shade.setAttribute("transform", "translate(" + p.x.toFixed(2) + " " + FLOOR + ") scale(" + (1 - up * .35).toFixed(3) + ")");
      p.shade.setAttribute("opacity", p.x > 240 ? 0 : (1 - up * .8).toFixed(2));
    }

    function draw() {
      claw.setAttribute("transform", "translate(" + x.toFixed(2) + " 0)");
      cable.setAttribute("y2", y.toFixed(2));
      prongL.parentNode.setAttribute("transform", "translate(0 " + y.toFixed(2) + ")");
      prongL.setAttribute("transform", "rotate(" + (open * 24).toFixed(2) + ")");
      prongR.setAttribute("transform", "rotate(" + (-open * 24).toFixed(2) + ")");
      if (grabbed) { grabbed.x = x; grabbed.y = y + grabbed.hold; place(grabbed); }
    }
    function pan() { return ((x - minX) / (CHUTE - minX) * 2 - 1) * .6; }
    function set(m) { mode = m; t = 0; }
    function say(s) { status.textContent = s; }

    function step(dt) {
      t += dt;
      var falling = parcels.filter(function (p) { return p !== grabbed && p.y < p.floor; });
      falling.forEach(function (p) { p.vy += 900 * dt; p.y = Math.min(p.floor, p.y + p.vy * dt); if (p.y === p.floor) p.vy = 0; place(p); });
      if (mode === "idle") {
        var old = x;
        if (held) x += held * 165 * dt;
        else if (target !== null) x += Math.max(-260 * dt, Math.min(260 * dt, target - x));
        x = Math.max(minX, Math.min(236, x));
        tick += Math.abs(x - old);
        if (tick > 16) { tick = 0; P.audio.play("slide", pan()); }
      } else if (mode === "lower") {
        x += (grabbed_.x - x) * Math.min(1, 7 * dt);
        y += 185 * dt;
        if (y >= FLOOR - grabbed_.hold) { y = FLOOR - grabbed_.hold; x = grabbed_.x; P.audio.play("grip", pan()); set("grip"); }
      } else if (mode === "grip") {
        open = Math.max(.18, 1 - t / .3);
        if (t > .42) { grabbed = grabbed_; svg.append(grabbed.n); svg.append(claw); set("lift"); }
      } else if (mode === "lift") {
        y -= 150 * dt;
        if (slipThis && y < 140) {
          grabbed.floor = FLOOR; grabbed = null; slipThis = false; open = 1;
          P.audio.play("slip"); say(V.slip); set("retract");
        } else if (y <= REST) { y = REST; set("carry"); }
      } else if (mode === "retract") {
        y = Math.max(REST, y - 170 * dt);
        if (y === REST) { set("idle"); target = null; ready(true); }
      } else if (mode === "carry") {
        x = Math.min(CHUTE, x + (minX < 0 ? 260 : 150) * dt);
        if (x === CHUTE && t > .2) set("release");
      } else if (mode === "release") {
        open = Math.min(1, .18 + t / .25);
        if (grabbed && t > .16) { grabbed.floor = FLOOR + 60; grabbed.vy = 0; grabbed = null; }
        if (t > .85) { set("reveal"); win(); }
      } else if (mode === "home") {
        x = Math.max(150, x - 190 * dt);
        if (x === 150) { set("idle"); target = null; ready(true); }
      }
      draw();
    }
    var grabbed_ = null; // the parcel being aimed at while lowering
    function ready(on) { dropBtn.disabled = !on; }

    function drop() {
      if (mode !== "idle") return;
      grabbed_ = parcels.reduce(function (a, b) { return Math.abs(b.x - x) < Math.abs(a.x - x) ? b : a; });
      // At most one charming slip, never twice in a row: every second drop is guaranteed.
      slipThis = S.drops % 2 === 0 && Math.random() < .35;
      P.save({ drops: slipThis ? S.drops + 1 : 0 });
      held = 0; target = null; ready(false); say(V.working); P.audio.play("drop", pan()); set("lower");
    }
    function win() {
      var left = V.cards.filter(function (c) { return !owned(c.id); }), card = P.pick(left.length ? left : V.cards);
      if (left.length) P.save({ cards: S.cards.concat(card.id) });
      P.audio.play("reveal", card.rarity); P.motesFrom(glass, 14); renderShelf();
      P.showCard(card, function () {
        grabbed_.x = grabbed_.home; grabbed_.y = FLOOR - 200; grabbed_.floor = FLOOR; place(grabbed_);
        svg.insertBefore(grabbed_.n, claw);
        say(P.countCards() === 6 ? V.allFound : V.ready); set("home");
      });
    }
    function loop(now) {
      var dt = Math.min(.05, Math.max(0, (now - prev) / 1000)); prev = now;
      step(dt); raf = requestAnimationFrame(loop);
    }

    function hold(dir) {
      function stop() { held = 0; }
      return { onpointerdown: function () { if (mode === "idle") { target = null; held = dir; } }, onpointerup: stop, onpointerleave: stop, onpointercancel: stop,
        onkeydown: function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); target = Math.max(minX, Math.min(236, x + dir * 22)); } },
        oncontextmenu: function (e) { e.preventDefault(); } };
    }
    // Wide glass on a laptop, square glass in the pocket
    function fit() {
      var wide = P.wide();
      minX = wide ? LEFT + 30 : 30;
      svg.setAttribute("viewBox", wide ? LEFT + " 0 " + (W - LEFT) + " 300" : "0 0 340 300");
      if (mode === "idle") { x = Math.max(minX, x); target = null; }
      draw();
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
    function renderShelf() {
      count.textContent = P.progress();
      P.clear(shelf);
      V.cards.concat(V.secret).forEach(function (c) {
        var has = owned(c.id), secret = c.id === "hibiscus";
        var slot = el("button.slot" + (has ? ".has.brass" : ".locked") + (secret ? ".pedestal" : ""), {
          "aria-label": has ? c.no + " " + c.name : c.no + ", locked",
          onclick: function () { P.audio.play("tap"); if (has) P.showCard(c); else P.toast(secret ? V.secretLocked : V.locked); }
        }, el("span.slot-no", {}, c.no), el("span.slot-art", {}, P.pic(c.id, "")),
          el("span.slot-name", {}, has ? c.name : secret ? "Golden Hibiscus" : "Still boxed"),
          el("span.slot-sub", {}, has ? c.voucher : secret ? "reserved" : "not yet met"), has && S.stamps[c.id] ? el("span.slot-stamp", {}, V.pass.mark) : null, has ? el("i.glint") : null);
        shelf.append(has ? foil(slot) : slot);
      });
      if (S.polaroid) shelf.append(el("button.slot.has.brass.pedestal", { onclick: P.showPolaroid }, el("span.slot-no", {}, "KEEPSAKE"),
        el("span.slot-art", {}, P.pic("hero-bear", "")), el("span.slot-name", {}, C.BEAR.polaroid.title), el("span.slot-sub", {}, C.BEAR.polaroid.caption)));
    }

    return {
      build: function (root) {
        header(root, "02", "BLIND.BOX", V.title, V.intro);
        svg = P.svg("0 0 340 300", '<defs><linearGradient id="bx" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#4a342a"/><stop offset="1" stop-color="#2c1e18"/></linearGradient><linearGradient id="br" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#ecd49a"/><stop offset=".5" stop-color="#c5a059"/><stop offset="1" stop-color="#8d6c33"/></linearGradient><radialGradient id="lamp" cx=".5" cy="0" r=".9"><stop offset="0" stop-color="#f6c98a" stop-opacity=".5"/><stop offset="1" stop-color="#f6c98a" stop-opacity="0"/></radialGradient><radialGradient id="cone" gradientUnits="userSpaceOnUse" cx="0" cy="24" r="230"><stop offset="0" stop-color="#ffe0a6" stop-opacity=".5"/><stop offset=".35" stop-color="#fbcb86" stop-opacity=".2"/><stop offset="1" stop-color="#f6c98a" stop-opacity="0"/></radialGradient><radialGradient id="pool"><stop offset="0" stop-color="#ffdda0" stop-opacity=".42"/><stop offset="1" stop-color="#ffdda0" stop-opacity="0"/></radialGradient><radialGradient id="shade"><stop offset="0" stop-color="#140a05" stop-opacity=".7"/><stop offset=".55" stop-color="#140a05" stop-opacity=".4"/><stop offset="1" stop-color="#140a05" stop-opacity="0"/></radialGradient><linearGradient id="box" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stop-color="#fff" stop-opacity=".16"/><stop offset=".45" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#2a1408" stop-opacity=".3"/></linearGradient><linearGradient id="floor" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#7d573e"/><stop offset="1" stop-color="#4a3021"/></linearGradient><radialGradient id="exit" cx=".5" cy="1" r=".9"><stop offset="0" stop-color="#ffc774" stop-opacity=".6"/><stop offset="1" stop-color="#ffc774" stop-opacity="0"/></radialGradient></defs>' +
          '<rect x="-260" width="600" height="300" fill="url(#bx)"/><rect x="-260" width="600" height="300" fill="url(#lamp)"/>' +
          '<g stroke="#000" stroke-opacity=".14"><path d="M-228 0v262M-171 0v262M-114 0v262M-57 0v262M0 0v262M57 0v262M114 0v262M171 0v262M228 0v262"/></g>' +
          '<rect x="-260" y="262" width="600" height="38" fill="url(#floor)"/><rect x="-260" y="262" width="600" height="2" fill="#c5a059"/>' +
          '<rect x="-260" y="18" width="600" height="6" fill="url(#br)"/>' +
          [-210, -120, -30, 60, 150, 236].map(function (cx) { // gallery lamps hanging from the rail
            return '<g transform="translate(' + cx + ' 0)"><path d="M-7 27 -50 262H50L7 27z" fill="url(#cone)"/><ellipse cy="263" rx="52" ry="7" fill="url(#pool)"/><path d="M-6 23H6l2.5 5h-17z" fill="url(#br)"/><ellipse cy="28" rx="6.5" ry="1.5" fill="#fff0cc"/></g>';
          }).join("") +
          '<g><path d="M262 210h78v52h-78z" fill="#1c1310"/><path d="M262 210h78v52h-78z" fill="url(#exit)"/><path d="M262 210v52M262 210h78" stroke="#c5a059" stroke-width="2" fill="none"/></g>');
        svg.setAttribute("preserveAspectRatio", "xMidYMid slice");
        for (var i = 0; i < 10; i++) parcels.push(parcel(226 - i * 50, i));
        parcels.forEach(function (p) { p.floor = FLOOR; });
        claw = g(svg, { "class": "claw" });
        g(claw, { x: -17, y: 12, width: 34, height: 16, rx: 4, fill: "url(#br)" }, "rect");
        cable = g(claw, { x1: 0, x2: 0, y1: 28, y2: REST, stroke: "#d9bd7d", "stroke-width": 2 }, "line");
        var hand = g(claw);
        prongL = g(hand, { d: "M-3 4q-24 6-20 28 1 8 9 11", fill: "none", stroke: "url(#br)", "stroke-width": 4.5, "stroke-linecap": "round" }, "path");
        prongR = g(hand, { d: "M3 4q24 6 20 28-1 8-9 11", fill: "none", stroke: "url(#br)", "stroke-width": 4.5, "stroke-linecap": "round" }, "path");
        g(hand, { x: -9, y: -6, width: 18, height: 14, rx: 5, fill: "url(#br)" }, "rect");
        var front = g(svg, { "class": "front" }); // chute lip and floor cover what falls in
        g(front, { x: 262, y: 262, width: 78, height: 38, fill: "url(#floor)" }, "rect");
        g(front, { x: 262, y: 262, width: 78, height: 2, fill: "#c5a059" }, "rect");
        g(front, { "class": "guide", d: "m294 270 7 5 7-5", fill: "none", stroke: "#ffc774", "stroke-width": 2, "stroke-linecap": "round", "stroke-linejoin": "round" }, "path");
        var out = g(front, { x: 302, y: 290, "text-anchor": "middle", fill: "#ecd9ae", "font-size": 9, "letter-spacing": 2, "font-family": "ui-monospace,Menlo,monospace" }, "text");
        out.textContent = "DROP";
        front.style.pointerEvents = "none";
        // keep the lip above everything the claw re-appends
        new MutationObserver(function () { if (svg.lastChild !== front) svg.append(front); }).observe(svg, { childList: true });

        function aim(e) {
          if (mode !== "idle") return;
          var r = glass.getBoundingClientRect(); target = (minX < 0 ? LEFT : 0) + (e.clientX - r.left) / r.width * (minX < 0 ? W - LEFT : W);
        }
        var down = false;
        glass = el("div.glass", { onpointerdown: function (e) { down = true; try { glass.setPointerCapture(e.pointerId); } catch (x2) { /* fine */ } aim(e); },
          onpointermove: function (e) { if (down) aim(e); }, onpointerup: function () { down = false; }, onpointercancel: function () { down = false; } }, svg, el("i.shine"));
        status = el("p.status", { "aria-live": "polite" }, V.ready);
        dropBtn = el("button.btn.accent.dropbtn", { onclick: drop }, P.icon("drop"), "DROP", el("kbd", { "aria-hidden": "true" }, "SPACE"));
        var L = hold(-1), Rr = hold(1); L["aria-label"] = "Move claw left"; Rr["aria-label"] = "Move claw right";
        var play = el("div", {}, el("div.vitrine", {}, el("div.vitrine-top", {}, P.woven(), el("span", {}, "BLIND BOX")), glass,
          el("div.controls", {}, el("button.btn.knob", L, P.icon("left")), dropBtn, el("button.btn.knob", Rr, P.icon("right")))), status);
        count = el("b"); shelf = el("div.shelf");
        tabs = P.tabs("Blind box", [{ id: "claw", label: "Showcase", panel: play },
          { id: "shelf", label: "Archive shelf", panel: el("div", {}, el("div.shelf-top", {}, el("span.label", {}, "COLLECTED"), count), shelf) }], function (id) { if (count) renderShelf(); });
        root.append(tabs.node);
        fit(); renderShelf(); draw();
      },
      layout: function () { fit(); },
      key: key,
      enter: function (arg) {
        renderShelf(); if (arg === "shelf") tabs.show("shelf");
        prev = performance.now(); cancelAnimationFrame(raf); raf = requestAnimationFrame(loop);
      },
      leave: function () { cancelAnimationFrame(raf); held = keyDir = 0; },
      refresh: function () { if (shelf) renderShelf(); }
    };
  })();

  /* =====================================================  03 CAFE.RECEIPT  */
  P.receiptLine = function (o) { return o.items.map(function (i) { return i.name; }).join(" · "); };

  P.views.receipt = (function () {
    var V = C.RECEIPT, D = C.ATELIER || {}, picks = S.picks, bar, list, stepBtns = [], cur = 0, printBtn, slot;

    function render() {
      var step = V.steps[cur];
      stepBtns.forEach(function (b, i) { b.setAttribute("aria-current", i === cur ? "step" : "false"); b.classList.toggle("done", !!picks[V.steps[i].id]); });
      P.clear(list).setAttribute("aria-label", step.label);
      list.append(el("p.label", {}, (cur + 1) + " / 4  " + step.label));
      step.options.forEach(function (o) {
        list.append(el("button.option", { "aria-pressed": String(picks[step.id] === o[0]), onclick: function () {
          picks[step.id] = o[0]; P.save({ picks: picks }); P.audio.play("tap");
          var next = V.steps.findIndex(function (s) { return !picks[s.id]; });
          if (next >= 0) cur = next;
          render();
        } }, el("span", {}, el("strong", {}, o[0]), el("small", {}, o[1])), P.icon("check")));
      });
      var left = V.steps.filter(function (s) { return !picks[s.id]; }).length;
      printBtn.disabled = left > 0;
      printBtn.lastChild.textContent = left ? left + " more to choose" : "Print ticket";
      if (P.wide()) preview();
    }
    function paperOf(o) {
      return el("div.paper", {},
        el("h2", {}, V.shop), el("p.mono", {}, "BAKERY.RECEIPT " + (o.draft ? D.draftTicket : P.receipt.number(o.no))), el("p.mono", {}, "FOR " + C.HER_NAME.toUpperCase() + " · " + C.EDITION_TAG),
        el("div.cutline"), el("p.mono.split", {}, el("span", {}, P.receipt.when(o.at)), el("span", {}, "TABLE FOR 2")), el("div.cutline"),
        o.items.map(function (i) { return el("div.item" + (i.name ? "" : ".blank"), {}, el("span.label", {}, i.label), el("span", {}, i.name || "· · ·"), el("span.mono", {}, i.name ? "x1" : "")); }),
        el("div.cutline"), el("div.score", {}, el("span.label", {}, "COMPATIBILITY"), el("b", {}, o.score ? o.score + "%" : "—")),
        el("p.verdict", {}, "“" + o.verdict + "”"), P.barcode(o.no), el("p.mono.thanks", {}, V.thanks));
    }
    function printer(o, fresh) { return el("div.printer", {}, el("div.feed" + (fresh && !P.calm() ? ".fresh" : ""), {}, paperOf(o))); }
    function saveBtn(o, cls) { return el("button.btn" + cls, { disabled: !o, onclick: function () { P.receipt.preview(P.receipt.drawReceipt(o), "agay-mica-receipt-" + o.no + ".png", "Your ticket"); } }, P.icon("save"), "Save as PNG"); }
    function attachBtn(o) { return el("button.btn", { disabled: !o, onclick: function () { P.save({ attach: true }); P.audio.play("confirm"); P.toast("Attached to diary"); P.go("log"); } }, P.icon("clip"), "Attach to diary"); }

    function show(o, fresh) { // pocket: the last printed ticket
      P.clear(slot);
      if (o) slot.append(printer(o, fresh), el("div.row", {}, saveBtn(o, ".primary"), attachBtn(o)));
    }
    function preview(fresh) { // laptop: the ticket follows the choices; saving waits for a real print
      var o = S.receipt, printed = o && o.items.every(function (it, i) { return it.name === picks[V.steps[i].id]; }), left = printBtn.disabled;
      P.clear(slot).append(printer(printed ? o : order(true), fresh),
        el("button.btn.accent.wide", { disabled: left, onclick: print }, P.icon("print"), printBtn.lastChild.textContent),
        el("div.row", {}, saveBtn(printed ? o : null, ""), attachBtn(printed ? o : null)),
        el("p.hint", { hidden: !!printed }, D.draftHint));
    }
    function order(draft) {
      var no = S.receiptCount + 1, seed = 0, full = V.steps.every(function (s) { return picks[s.id]; });
      V.steps.forEach(function (s) { seed += s.options.findIndex(function (o) { return o[0] === picks[s.id]; }) * (s.id.length + 3) + 1; });
      return { no: no, at: Date.now(), draft: draft, score: full ? 97 + seed % 17 : 0, verdict: full ? V.verdicts[(seed + no) % V.verdicts.length] : D.draftVerdict,
        items: V.steps.map(function (s) { return { label: s.label, name: picks[s.id] || "" }; }) };
    }
    function print() {
      var o = order(); delete o.draft;
      P.save({ receipt: o, receiptCount: o.no });
      P.audio.play("print");
      if (P.wide()) return preview(true);
      show(o, true);
      slot.scrollIntoView({ behavior: P.calm() ? "auto" : "smooth", block: "start" });
    }
    function layout() { if (P.wide()) preview(); else show(S.receipt, false); }
    return {
      build: function (root) {
        header(root, "03", "CAFE.RECEIPT", V.title, V.intro);
        bar = el("div.steps", {}, V.steps.map(function (s, i) {
          var b = el("button.step", { "aria-label": s.label, onclick: function () { cur = i; P.audio.play("tap"); render(); } }, el("i", {}, String(i + 1)), el("span", {}, s.label.split(" /")[0]));
          stepBtns.push(b); return b;
        }));
        list = el("div.options", { role: "group" });
        printBtn = el("button.btn.primary.wide", { onclick: print }, P.icon("print"), el("span", {}, "Print ticket"));
        slot = el("div.slip");
        root.append(el("div.press", {}, el("div.pad", {}, el("div.clamp", {}, P.pic("clip", "")), bar, list, printBtn), slot));
        render(); layout();
      }, layout: layout, enter: function () {}, leave: function () {}
    };
  })();

  /* =====================================================  04 SECRET.DESK  */
  function radioToy() {
    var V = C.DESK.radio, on = false, dial, read, lamp, needle, hint, note, power, freq = 91.4, was = false;
    function closeness() { var d = Math.abs(freq - C.RADIO_SECRET_FREQ); return d <= .15 ? 1 : Math.max(0, 1 - d / 4) * .85; }
    function render() {
      var c = closeness(), locked = on && c === 1;
      if (locked && !was) P.audio.play("lock");
      was = locked;
      read.textContent = freq.toFixed(1); needle.style.left = (freq - 88) / 20 * 100 + "%";
      box.classList.toggle("on", on); box.classList.toggle("locked", locked);
      lamp.textContent = locked ? V.locked : on ? "SEARCHING" : "STANDBY";
      hint.textContent = c > .45 && !locked && on ? V.near : V.hint;
      power.setAttribute("aria-pressed", String(on));
      dial.setAttribute("aria-valuetext", freq.toFixed(1) + " FM");
      if (on) P.audio.radioTune(c);
      if (locked && !S.radio) { P.save({ radio: true }); P.motesFrom(box, 14); }
      note.hidden = !locked;
    }
    function setOn(v) { on = v; if (v) P.audio.radioOn(); else P.audio.radioOff(); render(); }
    dial = el("input", { type: "range", min: 88, max: 108, step: .1, value: freq, "aria-label": "Radio frequency",
      oninput: function () { freq = +dial.value; if (!on) setOn(true); else render(); } });
    needle = el("i.rneedle"); read = el("span.freq"); lamp = el("span.lamp"); hint = el("p.hint");
    power = el("button.btn.knob", { "aria-label": "Radio power", onclick: function () { P.audio.play("tap"); setOn(!on); } }, P.icon("power"));
    note = el("div.note.brass", { hidden: true, "aria-live": "polite" }, el("span.label", {}, V.noteTitle), el("p", {}, V.note));
    var ticks = "", i;
    for (i = 0; i <= 40; i++) ticks += '<path d="M' + (i * 5) + ' 0v' + (i % 8 ? i % 4 ? 5 : 8 : 12) + '"/>';
    var box = el("div.radio", {}, el("div.radio-top", {}, lamp, el("span.readout", {}, read, el("small", {}, "FM"))),
      el("div.scale", {}, el("div.nums", {}, [88, 92, 96, 100, 104, 108].map(function (n) { return el("span", {}, String(n)); })), P.svg("-1 0 202 12", ticks, "ticks"), el("div.track", {}, needle), dial),
      el("div.radio-foot", {}, el("i.grille"), power));
    render();
    return { panel: el("div", {}, box, hint, note), leave: function () { if (on) setOn(false); } };
  }

  function foilToy() {
    var V = C.DESK.foil, canvas, g, w = 0, h = 0, last = null, done = false, moved = 0, speed = .4, at = 0, hint, reset;
    canvas = el("canvas", { "aria-label": "Scratch card. Press Enter to reveal.", role: "button", tabindex: 0 });
    var card = el("div.foilcard.brass", {}, el("div.foilnote", {}, el("span.label", {}, V.title), el("p", {}, V.note), el("span.sig", {}, C.MY_NAME)), canvas);
    hint = el("p.hint", {}, V.hint);
    reset = el("button.btn", { hidden: true, onclick: function () { P.save({ foil: false }); w = 0; paint(); } }, P.icon("replay"), V.reset);

    function paint() {
      if (S.foil) { done = true; canvas.classList.add("gone"); reset.hidden = false; return; }
      var r = card.getBoundingClientRect();
      if (!r.width || w === Math.round(r.width)) return;
      var dpr = Math.min(3, window.devicePixelRatio || 1);
      done = false; canvas.classList.remove("gone"); reset.hidden = true;
      w = Math.round(r.width); h = Math.round(r.height);
      canvas.width = w * dpr; canvas.height = h * dpr;
      g = canvas.getContext("2d", { willReadFrequently: true }); g.setTransform(dpr, 0, 0, dpr, 0, 0);
      var grad = g.createLinearGradient(0, 0, w, h);
      [["0", "#b9924c"], [".25", "#e9d3a0"], [".45", "#c8a45f"], [".6", "#f1dfb4"], [".8", "#bd9750"], ["1", "#dcc088"]].forEach(function (s) { grad.addColorStop(+s[0], s[1]); });
      g.fillStyle = grad; g.fillRect(0, 0, w, h);
      for (var i = 0; i < h; i += 1) { g.fillStyle = "rgba(" + (Math.random() < .5 ? "255,246,220," : "96,66,24,") + Math.random() * .1 + ")"; g.fillRect(0, i, w, 1); }
      g.strokeStyle = "rgba(74,50,20,.5)"; g.strokeRect(14.5, 14.5, w - 29, h - 29);
      g.fillStyle = "#4a3214"; g.textAlign = "center";
      g.font = 'italic 22px "Iowan Old Style","Palatino Linotype",Georgia,serif'; g.fillText("for " + C.HER_NAME, w / 2, h / 2);
      g.font = "10px ui-monospace,Menlo,monospace"; g.fillText(C.EDITION_TAG, w / 2, h / 2 + 24);
    }
    function pos(e) { var r = canvas.getBoundingClientRect(); return [(e.clientX - r.left) * w / r.width, (e.clientY - r.top) * h / r.height]; }
    function rub(a, b) {
      g.globalCompositeOperation = "destination-out"; g.strokeStyle = "#000"; g.lineWidth = 38; g.lineCap = "round";
      g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0] + .01, b[1]); g.stroke();
      g.globalCompositeOperation = "source-over";
    }
    function check() {
      var d = g.getImageData(0, 0, canvas.width, canvas.height).data, clear = 0, n = 0;
      for (var i = 3; i < d.length; i += 4 * 97) { n++; if (d[i] < 128) clear++; }
      if (clear / n >= .45) finish();
    }
    function finish() {
      if (done) return;
      done = true; last = null; P.save({ foil: true }); canvas.classList.add("gone"); reset.hidden = false;
      P.audio.play("foil"); P.motesFrom(card, 16);
    }
    canvas.addEventListener("pointerdown", function (e) { if (done) return; paint(); try { canvas.setPointerCapture(e.pointerId); } catch (x) { /* fine */ } last = pos(e); rub(last, last); });
    canvas.addEventListener("pointermove", function (e) {
      if (!last || done) return;
      var p = pos(e), step = Math.hypot(p[0] - last[0], p[1] - last[1]), now = performance.now();
      moved += step; speed += (Math.min(1, step / Math.max(4, now - at) / 1.6) - speed) * .4; at = now;
      rub(last, p); last = p;
      if (moved > 60) { moved = 0; P.audio.play("scratch", speed); check(); }
    });
    ["pointerup", "pointercancel"].forEach(function (n) { canvas.addEventListener(n, function () { if (last && !done) check(); last = null; }); });
    canvas.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); finish(); } });
    return { panel: el("div", {}, card, hint, reset), show: paint };
  }

  function torchToy() {
    var V = C.DESK.torch, pct = 0, holding = false, raf = 0, prev = 0, over = false, num, line, face, btn;
    num = el("b.pct"); line = el("p.heatline", { "aria-live": "polite" });
    var bear = el("div.torchbear", {}, el("i.torchglow"), P.pic("hero-bear", ""));
    function render() {
      face.style.setProperty("--heat", over ? 1.35 : pct / 100);
      face.classList.toggle("over", over);
      num.textContent = over ? "9999%" : Math.floor(pct) + "%";
      line.textContent = over ? V.overflow : V.stages[Math.min(4, Math.floor(pct / 20.1))];
      sub.textContent = over ? V.overflowNote : V.hint;
    }
    function loop(now) {
      var dt = Math.max(0, Math.min(.05, (now - prev) / 1000)); prev = now;
      pct = holding ? Math.min(100, pct + 38 * dt) : Math.max(0, pct - 30 * dt);
      if (pct === 100 && !over) { over = true; holding = false; P.audio.emberOff(); P.audio.play("overflow"); P.motesFrom(bear, 22); }
      if (holding) P.audio.emberTune(pct / 100);
      render();
      raf = !over && (holding || pct > 0) ? requestAnimationFrame(loop) : 0;
    }
    function start(e) {
      if (e.type === "keydown") { if ((e.key !== "Enter" && e.key !== " ") || e.repeat) return; e.preventDefault(); }
      if (over) { over = false; pct = 0; }
      if (holding) return;
      holding = true; P.audio.play("ignite"); P.audio.emberOn(); if (!raf) { prev = performance.now(); raf = requestAnimationFrame(loop); }
    }
    function stop() { holding = false; P.audio.emberOff(); }
    btn = el("button.btn.accent.holdbtn", { onpointerdown: start, onpointerup: stop, onpointerleave: stop, onpointercancel: stop, onkeydown: start, onkeyup: stop,
      oncontextmenu: function (e) { e.preventDefault(); } }, P.icon("flame"), V.hold);
    var sub = el("p.hint");
    var no = el("button.tiny", { onclick: function () { P.audio.play("bonk"); turn(true); } }, V.no);
    face = el("div.face.front.brass", {}, el("h2", {}, V.question), bear, num, el("div.thermo", {}, el("i")), line, sub, btn, no);
    var back = el("div.face.rear.brass", { inert: true }, P.pic("keep-out", "A cardboard star that says keep out"),
      el("p.mono", {}, V.declined), el("h2", {}, V.declinedNote), el("button.btn", { onclick: function () { P.audio.play("whoosh"); turn(false); } }, V.back));
    var flip = el("div.flip", {}, face, back);
    function turn(v) { flip.classList.toggle("turned", v); face.inert = v; back.inert = !v; }
    render();
    return { panel: el("div.stagewrap", {}, flip), leave: stop };
  }

  P.views.desk = (function () {
    var V = C.DESK, radio, foilT, torch, tabs;
    return {
      build: function (root) {
        header(root, "04", "SECRET.DESK", V.title, V.intro);
        radio = radioToy(); foilT = foilToy(); torch = torchToy();
        tabs = P.tabs("Curios", [{ id: "radio", label: "Radio", panel: radio.panel }, { id: "foil", label: "Foil card", panel: foilT.panel }, { id: "torch", label: "Torch", panel: torch.panel }],
          function (id, old) { if (old === "radio") radio.leave(); if (old === "torch") torch.leave(); if (id === "foil") requestAnimationFrame(foilT.show); });
        root.append(tabs.node);
        window.addEventListener("resize", function () { if (tabs.current() === "foil") foilT.show(); });
      },
      enter: function () { if (tabs.current() === "foil") requestAnimationFrame(foilT.show); },
      layout: function () { if (tabs.current() === "foil") requestAnimationFrame(foilT.show); },
      leave: function () { radio.leave(); torch.leave(); }
    };
  })();
})();
