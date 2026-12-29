/* Atelier Desk: the companion wing, header tabs, wide/pocket switch and keyboard for laptops.
   Everything here is hidden below 900px. */
(function () {
  "use strict";
  var P = window.POCKET, C = window.POCKET_CONFIG, S = P.state, el = P.el;
  var A = C.ATELIER || {}, root = document.documentElement;
  var big = window.matchMedia("(min-width: 900px)"), mouse = window.matchMedia("(hover: hover) and (pointer: fine)");
  var TABS = [["home", "HOME"], ["bear", "01 BEAR"], ["box", "02 BOX"], ["receipt", "03 RECEIPT"], ["desk", "04 DESK"], ["vinyl", "05 VINYL"], ["log", "06 LOG"]];

  P.wide = function () { return big.matches && root.getAttribute("data-view") === "wide"; };
  P.keys = function () { // ("H", "home", ...) pairs of keycap + meaning
    var box = el("span.keys", { "aria-hidden": "true" });
    for (var i = 0; i < arguments.length; i += 2) box.append(el("span", {}, el("kbd", {}, arguments[i]), arguments[i + 1]));
    return box;
  };

  function relayout() { Object.keys(P.views).forEach(function (id) { if (P.views[id].layout && P.isBuilt(id)) P.views[id].layout(); }); }
  var modeBtns = {};
  function setView(v, save) {
    v = v === "pocket" ? "pocket" : "wide";
    root.setAttribute("data-view", v);
    Object.keys(modeBtns).forEach(function (k) { modeBtns[k].setAttribute("aria-pressed", String(k === v)); });
    if (save) P.save({ deskView: v });
    relayout();
  }

  function wing(node) {
    var line = el("p.wing-line", { "aria-live": "polite" });
    var bear = P.bearScene(function (t) { line.textContent = t; }), count = el("b"), badges = el("div.badges"), secret = el("span.label"), themes = {};
    var disc = el("span.minidisc", {}, P.pic("vinyl", "")), track = el("strong"), sub = el("small");
    function strip() {
      var n = P.countCards() + (S.hibiscus ? 1 : 0);
      count.textContent = n + " / 7";
      secret.textContent = S.hibiscus ? A.secretFound : A.secretHidden;
      P.clear(badges);
      C.BOX.cards.concat(C.BOX.secret).forEach(function (c) {
        var has = P.owned(c.id);
        badges.append(el("button.badge" + (has ? ".has" : ""), { "aria-label": c.no + (has ? " " + c.name : ", locked"), title: has ? c.name : c.no,
          onclick: function () { P.audio.play("tap"); if (has) P.showCard(c); else P.go("box", "shelf"); } }, P.pic(c.id, "")));
      });
    }
    function paint(patch) {
      if (!patch || patch.cards || patch.hibiscus) strip();
      C.THEMES.forEach(function (t) { themes[t.id].setAttribute("aria-pressed", String(t.id === S.theme)); });
      var video = P.video.playing(), amb = P.audio.songPlaying;
      track.textContent = amb ? C.HOME.ambience : C.FAVORITE_SONG_TITLE;
      sub.textContent = amb ? A.ambient : (video ? A.playing : A.paused) + " · " + C.FAVORITE_SONG_ARTIST;
      disc.classList.toggle("on", video || amb);
    }
    // On 01 BEAR the big window has the bear, so the wing shows the hour and a note instead
    var X = C.EXTRAS || {}, hh = el("span"), mm = el("span"), time = el("time.status-time", {}, hh, el("i.colon", {}, ":"), mm), sky = el("span.label"), day = el("span.status-day"), daily = el("p.status-note");
    var status = el("div.status-card.brass", {}, el("div.porthole", {}, el("i.sun"), el("i.stars"), el("i.stars.late"), P.svg("0 0 400 120", '<path d="M0 120V84q40-22 84-8 40-40 92-14 52-34 100 2 62-26 124 12v44z"/>', "hills")),
      time, el("div.status-line", {}, sky, day), el("i.rule"), el("span.label", {}, X.dailyTitle), daily);
    function tick() {
      var d = new Date(), two = function (n) { return (n < 10 ? "0" : "") + n; }, p = P.phase(), notes = X.daily || [];
      hh.textContent = two(d.getHours()); mm.textContent = two(d.getMinutes()); status.setAttribute("data-phase", p);
      sky.textContent = C.BEAR.phases[p]; day.textContent = P.receipt.when(d.getTime()).slice(0, 10);
      if (notes.length) daily.textContent = notes[Math.floor((d.getTime() / 6e4 - d.getTimezoneOffset()) / 1440) % notes.length];
      bear.sky();
    }
    node.append(bear.node, status, line, P.gauge(),
      el("div.row.care", {}, el("button.btn", { onclick: bear.patHead }, P.icon("bear"), A.pat),
        el("button.btn", { onclick: function () { bear.serve("latte"); } }, P.icon("cozy"), A.serve)),
      el("div.strip", {}, el("div.gauge-top", {}, el("span.label", {}, A.collection), secret, count), badges),
      el("div.pills", { role: "group", "aria-label": "Theme" }, C.THEMES.map(function (t) {
        return (themes[t.id] = el("button.pill", { onclick: function () { P.setTheme(t.id); P.audio.play("theme"); } }, t.name));
      })),
      el("button.nowplaying", { onclick: function () { P.go("vinyl"); } }, disc, el("span", {}, track, sub), P.icon("right")),
      P.keys("1–6", "modules", "H", "home", "T", "theme", "M", "sound"));
    P.watch(paint); paint(); tick(); bear.say(C.BEAR.idle[P.phase()]);
    setInterval(tick, 5000);
  }

  function keyboard(e) {
    if (!mouse.matches || e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey) return;
    var t = e.target, tag = t.tagName;
    if (tag === "INPUT" || tag === "TEXTAREA" || t.isContentEditable) return;
    // <dialog> closes itself on Escape; nothing else may act behind it or behind the parcel
    if (document.querySelector("dialog[open]") || !document.getElementById("parcel").hidden) return;
    var k = e.key.toLowerCase();
    if (P.current() === "box" && P.views.box.key(e)) { e.preventDefault(); return; }
    if (e.repeat) return;
    if (k === "0" || k === "h") P.go("home");
    else if (/^[1-6]$/.test(k)) P.go(TABS[+k][0]);
    else if (k === "t") P.nextTheme();
    else if (k === "m") P.toggleSound();
    else return;
    e.preventDefault();
  }

  P.atelier = function () {
    var bar = document.getElementById("deskbar"), mode = el("div.viewmode", { role: "group", "aria-label": "Layout" });
    [["wide", A.wide], ["pocket", A.pocket]].forEach(function (m) {
      mode.append(modeBtns[m[0]] = el("button", { onclick: function () { P.audio.play("tap"); setView(m[0], true); } }, m[1]));
    });
    bar.append(el("nav.desktabs", { "aria-label": "Atelier" }, TABS.map(function (t) {
      return el("button", { "data-go": t[0], onclick: function () { P.go(t[0]); } }, t[1]);
    })), mode);
    wing(document.getElementById("wing"));
    setView(S.deskView || A.defaultView);
    if (big.addEventListener) big.addEventListener("change", relayout); else big.addListener(relayout);
    document.addEventListener("keydown", keyboard);
    // a mouse click should not leave Space or the arrows bound to the button just clicked
    document.addEventListener("click", function (e) {
      var b = e.detail > 0 && mouse.matches && e.target.closest && e.target.closest("button");
      if (b && b.closest(".vitrine, .tabs, .deskbar, .wing, .bezel")) b.blur();
    });
  };
})();
