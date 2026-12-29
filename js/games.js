/* CORNER.BEAR, collectible cards, CAFE.RECEIPT and SECRET.DESK. The claw machine is in claw.js.
   Each view is { build(root), enter(), leave() } and is registered on POCKET.views. */
(function () {
  "use strict";
  var P = window.POCKET, C = window.POCKET_CONFIG, S = P.state, el = P.el, M = P.motion;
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
    var wrap = el("div.bear", {}, P.pic("hero-bear", C.HER_NAME + "'s corner bear, holding a torch", { eager: true }), el("i.cheek.l"), el("i.cheek.r"), P.flame());
    function pat(x, y) {
      var now = Date.now();
      if (now - lastPat < 420) return;
      lastPat = now;
      love(6); P.audio.play("pat", S.affection);
      // pressed down, springs back, then a pleased little wiggle
      M.act(wrap, 1.15, function (t, p) {
        var sq = p === 1 ? 0 : t < .11 ? Math.sin(t / .11 * Math.PI / 2) : M.spring(t - .11, 2.5, .34), wig = t < .28 || p === 1 ? 0 : Math.sin((t - .28) * 15) * 2.1 * M.k * Math.exp(-(t - .28) * 3.4);
        return { transform: "rotate(" + wig.toFixed(3) + "deg) scale(" + (1 + .05 * sq).toFixed(4) + "," + (1 - .07 * sq).toFixed(4) + ")" };
      });
      M.burst("heart", x, y - 6, 2 + Math.round(Math.random()));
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
    function nod(delay) {
      M.act(wrap, .95, function (t, p) {
        var k = p === 1 ? 0 : Math.sin(Math.min(1, t / .8) * Math.PI * 2) * Math.exp(-t * 1.5);
        return { transform: "translateY(" + (Math.max(0, k) * 5 * M.k).toFixed(2) + "px) rotate(" + (-k * 1.7 * M.k).toFixed(3) + "deg) scale(" + (1 + Math.max(0, k) * .012).toFixed(4) + "," + (1 - Math.max(0, k) * .024).toFixed(4) + ")" };
      }, { delay: delay });
    }
    B.props.forEach(function (p) { propNodes[p.id] = el("div.prop." + p.id, {}, propArt(p.id)); });
    ["glasses", "bow", "hibiscus", "star"].forEach(function (id) { if (propNodes[id]) wrap.append(propNodes[id]); });
    wrap.append(zone);
    // Four planes: sky, window frame, bear, and the things on the sill
    var cloud = '<path d="M14 40a13 13 0 0 1 3-25 22 22 0 0 1 42-4 17 17 0 0 1 27 14 12 12 0 0 1 3 15z"/>';
    var scene = el("div.scene.brass", {},
      el("div.arch", {}, el("div.far", {}, el("i.sun"), el("i.stars"), el("i.stars.late"), el("i.comet"), P.svg("0 0 100 44", cloud, "cloudlet c1"), P.svg("0 0 100 44", cloud, "cloudlet c2"), P.svg("0 0 100 44", cloud, "cloudlet c3"),
        el("span.pollen", {}, [1, 2, 3, 4, 5, 6, 7].map(function () { return el("i"); })), P.svg("0 0 400 120", '<path d="M0 120V84q40-22 84-8 40-40 92-14 52-34 100 2 62-26 124 12v44z"/>', "hills")), el("i.rainfall"), el("i.mullion")),
      el("i.torchglow"), P.dust(9), el("i.sill"), propNodes.books || null, propNodes.cloud || null, el("i.contact"), wrap, phaseTag, P.woven());
    scene.addEventListener("pointermove", function (e) {
      if (P.calm()) return;
      var q = scene.getBoundingClientRect(); scene.style.setProperty("--px", (((e.clientX - q.left) / q.width - .5) * 2 * M.k).toFixed(3)); scene.style.setProperty("--py", (((e.clientY - q.top) / q.height - .5) * 2 * M.k).toFixed(3));
    });
    scene.addEventListener("pointerleave", function () { scene.style.setProperty("--px", 0); scene.style.setProperty("--py", 0); });
    // Each prop drops in from just above and settles; taken off, it is lifted away
    function dress(moving) {
      Object.keys(propNodes).forEach(function (id) {
        var n = propNodes[id], on = S.props.indexOf(id) >= 0;
        if (on === (n.getAttribute("data-on") === "1")) return;
        n.setAttribute("data-on", on ? 1 : 0);
        if (on) { n.hidden = false; if (moving) { M.settle(n, { y: id === "cloud" ? -20 : -38, r: id === "books" ? 4 : -7, s: 1.06 }, { hz: 2.2, dur: .85 }); if (id !== "cloud" && id !== "books") nod(150); } }
        else if (!moving || P.calm()) n.hidden = true;
        else M.act(n, .26, function (t, p) { return { translate: "0px " + -26 * p * p + "px", opacity: 1 - p }; }, { done: function () { if (n.getAttribute("data-on") === "0") n.hidden = true; } });
      });
      scene.classList.toggle("raining", S.props.indexOf("cloud") >= 0);
    }
    P.watch(function (patch) { if (patch.props) dress(true); });
    Object.keys(propNodes).forEach(function (id) { propNodes[id].hidden = true; }); dress();
    return {
      node: scene, say: say, patHead: patHead,
      sky: function () { var p = P.phase(); scene.setAttribute("data-phase", p); phaseTag.textContent = B.phases[p]; },
      serve: function (kind) {
        P.audio.play(kind === "latte" ? "pour" : "crunch");
        say(P.pick(B[kind])); love(4);
        var plate = el("div.served", {}, P.pic(kind === "latte" ? "latte" : "cookies", ""),
          kind === "latte" ? P.svg("0 0 60 70", '<path d="M18 66c-9-11 8-18 0-30s6-18 1-30"/><path d="M31 66c-9-12 9-19 0-33s6-17 1-31"/><path d="M44 66c-9-11 8-18 0-30s6-18 1-30"/>', "steam") : null);
        scene.querySelectorAll(".served").forEach(function (n) { n.remove(); });
        scene.append(plate);
        // carried in along an arc, set down, one soft bounce
        M.act(plate, 1.05, function (t, p) {
          var k = Math.min(1, t / .5), e = 1 - Math.pow(1 - k, 2.4), b = t < .5 || p === 1 ? 0 : M.spring(t - .5, 3.2, .3) * Math.exp(-(t - .5) * 3);
          return { transform: "translate(" + (74 * (1 - e)).toFixed(2) + "px," + (-60 * Math.sin((1 - e) * Math.PI * .62)).toFixed(2) + "px) rotate(" + (9 * (1 - e)).toFixed(2) + "deg) scale(" + (1 + .055 * b).toFixed(4) + "," + (1 - .08 * b).toFixed(4) + ")", opacity: Math.min(1, t / .16) };
        });
        setTimeout(function () { if (kind !== "latte" && plate.isConnected && plate.getClientRects().length) M.burstFrom(plate, "crumb", 9, .7); }, 480);
        nod(620);
        setTimeout(function () { plate.classList.add("gone"); setTimeout(function () { plate.remove(); }, 600); }, 4200);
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

  // fresh: the figure has just been won, so it comes out of its parcel first
  P.showCard = function (c, onclose, fresh) {
    var v = C.BOX, T = v.pass, X = C.EXTRAS || {}, gold = c.id === "hibiscus" ? ".gold" : "";
    var claim = v.claimMessage + "\n" + c.no + " · " + c.voucher;
    var mark = el("div.stampmark", { "aria-hidden": "true" }), stampBtn = el("button.btn.stampbtn", { onclick: toggle });
    var front = el("div.cardface.front", {}, M.tilt(el("div.excard.brass" + gold, {},
      el("div.excard-top", {}, P.woven(c.no), el("span.rarity", {}, c.rarity)),
      el("div.plinth", {}, P.pic(c.id, c.name)),
      el("h3", {}, c.name), el("p", {}, c.note), el("i.glint")), 6));
    var back = el("div.cardface.rear", { inert: true }, M.tilt(el("div.excard.pass.brass" + gold, {},
      el("div.excard-top", {}, P.woven(c.no), el("span.rarity", {}, T.label)),
      el("div.pass-main", {}, el("h3", {}, c.voucher), el("p", {}, c.terms)),
      el("div.pass-stub", {}, el("div.cutline"), el("span.label", {}, T.admits), P.barcode(+c.no.slice(-2)), mark),
      stampBtn), 6));
    var flip = el("div.flip.cardflip", {}, front, back);
    var turnBtn = el("button.btn.primary", { onclick: function () { P.audio.play("whoosh"); turn(!flip.classList.contains("turned")); } }, "");

    function turn(on) {
      flip.classList.toggle("turned", on); front.inert = on; back.inert = !on;
      P.clear(turnBtn).append(P.icon("flip"), on ? X.voucherBack || T.back : X.voucherPass || T.flip);
    }
    function press() { // the brass stamp comes down, the cabinet feels it, the ink dries
      var head = el("i.stamphead", { "aria-hidden": "true" }, P.svg("0 0 90 120", '<defs><linearGradient id="sh" x1="0" x2="1"><stop offset="0" stop-color="#7d5d2c"/><stop offset=".3" stop-color="#ead29a"/><stop offset=".6" stop-color="#c39d56"/><stop offset="1" stop-color="#6f5125"/></linearGradient><linearGradient id="sw" x1="0" x2="1"><stop offset="0" stop-color="#3c241a"/><stop offset=".35" stop-color="#8a5a41"/><stop offset="1" stop-color="#341e15"/></linearGradient></defs><path d="M45 4c15 0 21 10 19 21-2 9-9 12-9 22v22H35V47c0-10-7-13-9-22C24 14 30 4 45 4Z" fill="url(#sw)"/><path d="M33 62h24v9H33z" fill="url(#sh)"/><path d="M14 71h62q6 0 6 7v14H8V78q0-7 6-7Z" fill="url(#sh)"/><path d="M8 92h74v6H8z" fill="#5a1f17"/><path d="M14 73.5h62" stroke="#fff3d0" stroke-opacity=".8"/>'));
      mark.hidden = true; mark.parentNode.append(head);
      M.act(head, .92, function (t, p) {
        var d = t < .34 ? Math.pow(t / .34, 3) : t < .5 ? 1 : 1 - Math.pow((t - .5) / .42, 2);
        return { transform: "translateY(" + (-92 * (1 - d)).toFixed(1) + "px) rotate(" + (-5 * (1 - d)).toFixed(2) + "deg)", opacity: Math.min(1, t / .1, (1 - p) / .22) };
      }, { fill: "both", done: function () { head.remove(); } });
      setTimeout(function () {
        P.audio.play("stamp"); M.microThump(flip, 1.3);
        if (!S.stamps[c.id]) return;
        mark.hidden = false; M.burstFrom(mark, "ink", 13);
        M.act(mark, 1.5, function (t, p) { return { opacity: 1 - .2 * p, scale: String(1 + .05 * Math.exp(-t * 9)) }; }, { fill: "none" });
      }, P.calm() ? 0 : 335);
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
      if (next[c.id]) { press(); setTimeout(function () { P.toast(T.toast); }, P.calm() ? 0 : 900); } else P.audio.play("tap");
    }
    turn(false); paint();
    P.modal(c.no, [flip, el("div.row.passrow", {}, turnBtn, P.claimButton(claim))], { onclose: onclose, bare: true });
    if (fresh) unbox(front.querySelector(".plinth"));
  };
  // Lid back on its hinge, warm light, then the figure hops out and lands on the plinth
  function unbox(plinth) {
    if (P.calm() || !plinth.animate) return;
    var fig = plinth.querySelector(".pic"), lid = el("i.ub-lid"), box = el("div.unbox", { "aria-hidden": "true" }, el("i.ub-light"), lid, el("i.ub-front", {}, el("i")));
    fig.classList.add("waiting"); plinth.prepend(box);
    lid.animate([{ transform: "rotateX(0deg)" }, { transform: "rotateX(-14deg)", offset: .22 }, { transform: "rotateX(118deg)" }], { duration: 620, delay: 380, easing: M.ease, fill: "both" });
    box.firstChild.animate([{ opacity: 0, transform: "scale(.5,.2)" }, { opacity: 1, transform: "none", offset: .5 }, { opacity: 0, transform: "scale(1.1)" }], { duration: 1500, delay: 520, easing: "ease-out", fill: "both" });
    M.act(fig, 1.55, function (t, p) {
      var k = Math.min(1, t / .56), up = 4 * k * (1 - k), s = .34 + .66 * (1 - Math.pow(1 - k, 2)), b = t < .56 || p === 1 ? 0 : M.spring(t - .56, 2.8, .32) * Math.exp(-(t - .56) * 2.6);
      return { transform: "translateY(" + (-54 * (1 - k) - 74 * up).toFixed(1) + "px) rotate(" + (Math.sin(k * Math.PI) * -5).toFixed(2) + "deg) scale(" + (s * (1 + .06 * b)).toFixed(4) + "," + (s * (1 - .09 * b)).toFixed(4) + ")", opacity: Math.min(1, t / .1) };
    }, { delay: 760, fill: "both", done: function () { fig.classList.remove("waiting"); fig.getAnimations().forEach(function (a) { if (!(window.CSSAnimation && a instanceof CSSAnimation)) a.cancel(); }); box.remove(); } });
    setTimeout(function () { M.burstFrom(plinth, "ember", 12, .55); }, 700);
    setTimeout(function () { M.microThump(plinth, .8); }, 1320);
    box.lastChild.animate([{ transform: "none", opacity: 1 }, { transform: "translateY(26px) scale(.94)", opacity: 0 }], { duration: 420, delay: 1230, easing: "ease-in", fill: "both" });
    lid.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 300, delay: 1180, fill: "both" });
  }
  // WhatsApp link, or a copy button when DIRECT_WHATSAPP_ENABLED is false
  P.claimButton = function (msg) {
    if (C.DIRECT_WHATSAPP_ENABLED === false) return el("button.btn", { onclick: function () { P.copy(msg, "Claim copied"); } }, P.icon("copy"), (C.EXTRAS || {}).claimCopy || C.BOX.claimCopy);
    return el("a.btn", { href: P.waLink(msg), target: "_blank", rel: "noopener noreferrer" }, P.icon("send"), (C.EXTRAS || {}).claimPass || C.BOX.claim);
  };

  /* =====================================================  03 CAFE.RECEIPT  */
  P.receiptLine = function (o) { return o.items.map(function (i) { return i.name; }).join(" · "); };

  P.views.receipt = (function () {
    var V = C.RECEIPT, D = C.ATELIER || {}, picks = S.picks, bar, list, stepBtns = [], cur = 0, printBtn, slot, clip;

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
    function printer(o) { return el("div.printer", {}, el("div.feed", {}, paperOf(o)), el("i.curl")); }
    function feed() { // line by line on the beats of the sound, then the verdict is stamped
      var box = slot.querySelector(".printer"), sheet = box.querySelector(".paper"), beats = P.audio.printTicks, end = beats[beats.length - 1] + .05, n = beats.length, frames = [];
      if (P.calm() || !sheet.animate) return;
      beats.forEach(function (b, i) {
        frames.push({ transform: "translateY(" + (-100 * (1 - i / n)).toFixed(2) + "%)", offset: b / end, easing: "cubic-bezier(.3,0,.2,1)" });
        frames.push({ transform: "translateY(" + (-100 * (1 - (i + 1) / n)).toFixed(2) + "%)", offset: Math.min(1, (b + .042) / end) });
      });
      frames.push({ transform: "none", offset: 1 });
      sheet.animate(frames, { duration: end * 1000 });
      M.act(box.querySelector(".curl"), .5, function (t, p) { return { opacity: p, transform: "scaleX(" + (.6 + .4 * p) + ")" }; }, { delay: end * 1000 });
      M.act(clip, .7, function (t, p) { var k = p === 1 ? 0 : t < .08 ? t / .08 : M.spring(t - .08, 3, .36); return { transform: "translateY(" + 2.6 * k + "px) scale(" + (1 - .035 * k) + "," + (1 + .02 * k) + ")" }; });
      M.act(sheet.querySelector(".verdict"), .5, function (t) { return { opacity: Math.min(1, t / .07), transform: "rotate(" + -1.6 * Math.exp(-t * 16) + "deg) scale(" + (1 + .3 * Math.exp(-t * 22)) + ")" }; }, { delay: end * 1000 + 60 });
      setTimeout(function () { M.microThump(box, .8); }, end * 1000 + 100);
    }
    function saveBtn(o, cls) { return el("button.btn" + cls, { disabled: !o, onclick: function () { P.receipt.preview(P.receipt.drawReceipt(o), "agay-mica-receipt-" + o.no + ".png", "Your ticket"); } }, P.icon("save"), "Save as PNG"); }
    function attachBtn(o) { return el("button.btn", { disabled: !o, onclick: function () { P.save({ attach: true }); P.audio.play("confirm"); P.toast("Attached to diary"); P.go("log"); } }, P.icon("clip"), "Attach to diary"); }

    function show(o) { // pocket: the last printed ticket
      P.clear(slot);
      if (o) slot.append(printer(o), el("div.row", {}, saveBtn(o, ".primary"), attachBtn(o)));
    }
    function preview() { // laptop: the ticket follows the choices; saving waits for a real print
      var o = S.receipt, printed = o && o.items.every(function (it, i) { return it.name === picks[V.steps[i].id]; }), left = printBtn.disabled;
      P.clear(slot).append(printer(printed ? o : order(true)),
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
      if (P.wide()) { preview(); feed(); return; }
      show(o); feed();
      slot.scrollIntoView({ behavior: P.calm() ? "auto" : "smooth", block: "start" });
    }
    function layout() { if (P.wide()) preview(); else show(S.receipt); }
    return {
      build: function (root) {
        header(root, "03", "CAFE.RECEIPT", V.title, V.intro);
        bar = el("div.steps", {}, V.steps.map(function (s, i) {
          var b = el("button.step", { "aria-label": s.label, onclick: function () { cur = i; P.audio.play("tap"); render(); } }, el("i", {}, String(i + 1)), el("span", {}, s.label.split(" /")[0]));
          stepBtns.push(b); return b;
        }));
        list = el("div.options", { role: "group" });
        printBtn = el("button.btn.primary.wide", { onclick: print }, P.icon("print"), el("span", {}, "Print ticket"));
        slot = el("div.slip"); clip = el("div.clamp", {}, P.pic("clip", ""));
        root.append(el("div.press", {}, el("div.pad", {}, clip, bar, list, printBtn), slot));
        render(); layout();
      }, layout: layout, enter: function () {}, leave: function () {}
    };
  })();

  /* =====================================================  04 SECRET.DESK  */
  function radioToy() {
    var V = C.DESK.radio, on = false, dial, read, lamp, needle, hint, note, power, tuner, scope, sg, phase = 0, noise = [], calmness = 0, freq = 91.4, was = false;
    function closeness() { var d = Math.abs(freq - C.RADIO_SECRET_FREQ); return d <= .15 ? 1 : Math.max(0, 1 - d / 4) * .85; }
    function render() {
      var c = closeness(), locked = on && c === 1;
      if (locked && !was) P.audio.play("lock");
      was = locked;
      read.textContent = freq.toFixed(1); needle.parentNode.style.transform = "translateX(" + (freq - 88) / 20 * 100 + "%)"; tuner.style.transform = "rotate(" + ((freq - 98) * 14).toFixed(1) + "deg)";
      box.classList.toggle("on", on); box.classList.toggle("locked", locked);
      lamp.textContent = locked ? V.locked : on ? "SEARCHING" : "STANDBY";
      hint.textContent = c > .45 && !locked && on ? V.near : V.hint;
      power.setAttribute("aria-pressed", String(on));
      dial.setAttribute("aria-valuetext", freq.toFixed(1) + " FM");
      if (on) P.audio.radioTune(c);
      if (locked && !S.radio) { P.save({ radio: true }); P.motesFrom(box, 14); }
      note.hidden = !locked;
    }
    function setOn(v) { on = v; if (v) { P.audio.radioOn(); M.loop(wave); } else P.audio.radioOff(); render(); }
    // Amber scope: chopped static far away, one slow sine on the station. It keeps drawing until the trace is flat.
    var amp = 0;
    function wave(dt) {
      var w = scope.clientWidth, h = scope.clientHeight, k = Math.min(2, window.devicePixelRatio || 1), still = P.calm(), i, n = 72, c = closeness();
      if (!w) return on;
      if (scope.width !== Math.round(w * k)) { scope.width = Math.round(w * k); scope.height = Math.round(h * k); }
      amp += ((on ? 1 : 0) - amp) * Math.min(1, 6 * dt); calmness += ((c === 1 ? 1 : c * .7) - calmness) * Math.min(1, 5 * dt); if (!still) phase += dt * (5.2 - 2.4 * calmness);
      sg.setTransform(k, 0, 0, k, 0, 0); sg.clearRect(0, 0, w, h);
      sg.beginPath(); for (i = 1; i < 6; i++) { sg.moveTo(w * i / 6, 0); sg.lineTo(w * i / 6, h); } sg.moveTo(0, h / 2); sg.lineTo(w, h / 2); sg.lineWidth = 1; sg.strokeStyle = "rgba(255,190,110,.1)"; sg.stroke();
      sg.beginPath();
      for (i = 0; i <= n; i++) {
        if (!still && Math.random() < .3) noise[i] = (Math.random() * 2 - 1) * (Math.random() < .16 ? 1 : .5);
        var u = i / n, edge = Math.sin(u * Math.PI), y = (Math.sin(u * 15.7 - phase) * .74 * calmness + (noise[i] || 0) * (1 - calmness)) * edge * amp;
        sg.lineTo(u * w, h / 2 - y * h * .4);
      }
      sg.lineJoin = "round"; sg.lineWidth = 4.5; sg.strokeStyle = "rgba(255,160,64,.16)"; sg.stroke(); sg.lineWidth = 1.5; sg.strokeStyle = c === 1 && on ? "#ffd596" : "#e79a4a"; sg.stroke();
      return on || amp > .01;
    }
    function tune(f) { freq = Math.round(Math.max(88, Math.min(108, f)) * 10) / 10; dial.value = freq; if (!on) setOn(true); else render(); }
    var grab = null;
    scope = el("canvas.scope", { "aria-hidden": "true" }); sg = scope.getContext("2d");
    tuner = el("i.tuner-cap", {}, el("i"));
    var knob = el("div.tuner", { "aria-hidden": "true", // the slider is the accessible control; this one is for thumbs
      onpointerdown: function (e) { grab = [e.clientX, e.clientY, freq]; try { knob.setPointerCapture(e.pointerId); } catch (x) { /* fine */ } },
      onpointermove: function (e) { if (grab) tune(grab[2] + (e.clientX - grab[0] - (e.clientY - grab[1])) * .05); },
      onpointerup: function () { grab = null; }, onpointercancel: function () { grab = null; } }, tuner);
    dial = el("input", { type: "range", min: 88, max: 108, step: .1, value: freq, "aria-label": "Radio frequency",
      oninput: function () { freq = +dial.value; if (!on) setOn(true); else render(); } });
    needle = el("i.rneedle"); read = el("span.freq"); lamp = el("span.lamp"); hint = el("p.hint");
    power = el("button.btn.knob", { "aria-label": "Radio power", onclick: function () { P.audio.play("tap"); setOn(!on); } }, P.icon("power"));
    note = el("div.note.brass", { hidden: true, "aria-live": "polite" }, el("span.label", {}, V.noteTitle), el("p", {}, V.note));
    var ticks = "", i;
    for (i = 0; i <= 40; i++) ticks += '<path d="M' + (i * 5) + ' 0v' + (i % 8 ? i % 4 ? 5 : 8 : 12) + '"/>';
    var box = el("div.radio", {}, el("div.radio-top", {}, lamp, el("span.readout", {}, read, el("small", {}, "FM"))),
      el("div.scale", {}, el("div.nums", {}, [88, 92, 96, 100, 104, 108].map(function (n) { return el("span", {}, String(n)); })), P.svg("-1 0 202 12", ticks, "ticks"), el("div.track", {}, el("div.carrier", {}, needle)), dial),
      el("div.radio-foot", {}, el("i.grille"), el("div.scopebox", {}, scope), knob, power));
    render();
    return { panel: el("div", {}, box, hint, note), show: function () { M.loop(wave); }, leave: function () { if (on) setOn(false); M.stop(wave); } };
  }

  function foilToy() {
    var V = C.DESK.foil, canvas, g, w = 0, h = 0, last = null, done = false, moved = 0, speed = .4, at = 0, hint, reset, shed = 0;
    canvas = el("canvas", { "aria-label": "Scratch card. Press Enter to reveal.", role: "button", tabindex: 0 });
    var card = el("div.foilcard.brass", {}, el("div.foilnote", {}, el("span.label", {}, V.title), el("p", {}, V.note), el("span.sig", {}, C.MY_NAME)), canvas, el("i.sheenband"));
    hint = el("p.hint", {}, V.hint);
    reset = el("button.btn", { hidden: true, onclick: function () { P.save({ foil: false }); w = 0; paint(); } }, P.icon("replay"), V.reset);

    function paint() {
      card.classList.toggle("fresh", !S.foil);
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
      P.audio.play("foil"); card.classList.remove("fresh"); M.burstFrom(card, "flake", 26, .4); M.burstFrom(card, "ember", 10);
    }
    canvas.addEventListener("pointerdown", function (e) { if (done) return; paint(); try { canvas.setPointerCapture(e.pointerId); } catch (x) { /* fine */ } last = pos(e); rub(last, last); card.classList.remove("fresh"); });
    canvas.addEventListener("pointermove", function (e) {
      if (!last || done) return;
      var p = pos(e), step = Math.hypot(p[0] - last[0], p[1] - last[1]), now = performance.now();
      moved += step; shed += step; if (shed > 15) { shed = 0; M.burst("flake", e.clientX, e.clientY, 1 + Math.round(speed * 3)); }
      speed += (Math.min(1, step / Math.max(4, now - at) / 1.6) - speed) * .4; at = now;
      rub(last, p); last = p;
      if (moved > 60) { moved = 0; P.audio.play("scratch", speed); check(); }
    });
    ["pointerup", "pointercancel"].forEach(function (n) { canvas.addEventListener(n, function () { if (last && !done) check(); last = null; }); });
    canvas.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); finish(); } });
    return { panel: el("div", {}, card, hint, reset), show: paint };
  }

  function torchToy() {
    var V = C.DESK.torch, pct = 0, holding = false, over = false, num, line, face, btn;
    num = el("b.pct"); line = el("p.heatline", { "aria-live": "polite" });
    var bear = el("div.torchbear", {}, el("i.torchglow"), P.pic("hero-bear", ""), P.flame());
    function render() {
      face.style.setProperty("--heat", over ? 1.35 : pct / 100);
      face.classList.toggle("over", over);
      num.textContent = over ? "9999%" : Math.floor(pct) + "%";
      line.textContent = over ? V.overflow : V.stages[Math.min(4, Math.floor(pct / 20.1))];
      sub.textContent = over ? V.overflowNote : V.hint;
    }
    function sparks() { var q = bear.getBoundingClientRect(); M.burst("ember", q.left + q.width * .92, q.top + q.height * .37, 1); }
    function loop(dt) {
      pct = holding ? Math.min(100, pct + 38 * dt) : Math.max(0, pct - 30 * dt);
      if (holding && !P.calm() && Math.random() < dt * (2 + pct * .09)) sparks();
      if (pct === 100 && !over) { over = true; holding = false; P.audio.emberOff(); P.audio.play("overflow"); M.burstFrom(bear, "ember", 26, .42); M.squash(bear, .05); }
      if (holding) P.audio.emberTune(pct / 100);
      render();
      return !over && (holding || pct > 0);
    }
    function start(e) {
      if (e.type === "keydown") { if ((e.key !== "Enter" && e.key !== " ") || e.repeat) return; e.preventDefault(); }
      if (over) { over = false; pct = 0; }
      if (holding) return;
      holding = true; P.audio.play("ignite"); P.audio.emberOn(); M.loop(loop);
    }
    function stop() { holding = false; P.audio.emberOff(); }
    btn = el("button.btn.accent.holdbtn", { onpointerdown: start, onpointerup: stop, onpointerleave: stop, onpointercancel: stop, onkeydown: start, onkeyup: stop,
      oncontextmenu: function (e) { e.preventDefault(); } }, P.icon("flame"), V.hold);
    var sub = el("p.hint");
    var no = el("button.tiny", { onclick: function () { P.audio.play("bonk"); turn(true); } }, V.no);
    face = el("div.face.front.brass", {}, el("h2", {}, V.question), bear, num, el("div.thermo", {}, el("i")), line, sub, btn, no);
    var back = el("div.face.rear.brass", { inert: true }, el("div.peek", {}, P.pic("keep-out", "A cardboard star that says keep out")),
      el("p.mono", {}, V.declined), el("h2", {}, V.declinedNote), el("button.btn", { onclick: function () { P.audio.play("whoosh"); turn(false); } }, V.back));
    var flip = el("div.flip", {}, face, back);
    function turn(v) { flip.classList.toggle("turned", v); face.inert = v; back.inert = !v;
      if (v) M.act(back.querySelector(".peek .pic"), 1.75, function (t, p) { // up to the eyes, a look, then all the way with a deadpan wobble
        var y = t < .3 ? 100 : t < .62 ? 100 - 42 * (1 - Math.pow(1 - (t - .3) / .32, 3)) : t < .98 ? 58 : 58 * M.spring(t - .98, 1.7, .62), w = p === 1 ? 0 : t < .98 ? Math.sin(Math.max(0, t - .62) * 17) * (t < .62 ? 0 : 2.4) : Math.sin((t - .98) * 13) * 5 * Math.exp(-(t - .98) * 4.4);
        return { transform: "translateY(" + (p === 1 ? 0 : y).toFixed(2) + "%) rotate(" + (w * M.k).toFixed(2) + "deg)" };
      });
    }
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
          function (id, old) { if (old === "radio") radio.leave(); if (old === "torch") torch.leave(); if (id === "radio") radio.show(); if (id === "foil") requestAnimationFrame(foilT.show); });
        root.append(tabs.node);
        window.addEventListener("resize", function () { if (tabs.current() === "foil") foilT.show(); });
      },
      enter: function () { if (tabs.current() === "radio") radio.show(); if (tabs.current() === "foil") requestAnimationFrame(foilT.show); },
      layout: function () { if (tabs.current() === "foil") requestAnimationFrame(foilT.show); },
      leave: function () { radio.leave(); torch.leave(); }
    };
  })();
})();
