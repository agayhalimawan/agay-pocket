/* Shared helpers, monoline icons and the hand-drawn fallback art. */
(function () {
  "use strict";
  var P = (window.POCKET = window.POCKET || {});
  var ASSETS = window.POCKET_ASSETS || {};

  /* ---------- storage: one JSON blob, never throws ---------- */
  var KEY = "agay-mica-pocket:v1";
  var DEFAULTS = {
    theme: "oat", sound: true, affection: 0, props: [], polaroid: false, cards: [], hibiscus: false,
    drops: 0, picks: {}, receipt: null, receiptCount: 0, radio: false, foil: false, stamps: {}, crackle: true,
    mood: "cozy", draft: "", attach: false, entries: [], deskView: "", soundMode: ""
  };
  var state = {};
  Object.keys(DEFAULTS).forEach(function (k) { state[k] = DEFAULTS[k]; });
  try {
    var saved = JSON.parse(localStorage.getItem(KEY) || "{}");
    Object.keys(DEFAULTS).forEach(function (k) {
      var d = DEFAULTS[k], v = saved[k];
      if (v === undefined || v === null) return;
      if (d === null || (typeof v === typeof d && Array.isArray(v) === Array.isArray(d))) state[k] = v;
    });
  } catch (e) { /* private mode or damaged data: start fresh */ }
  P.state = state;
  // Small state hook: watchers run after every save, and on P.notify() for things that are not saved.
  var watchers = [];
  P.watch = function (fn) { watchers.push(fn); };
  P.notify = function (patch) { watchers.forEach(function (fn) { fn(patch || {}); }); };
  P.save = function (patch) {
    Object.keys(patch || {}).forEach(function (k) { state[k] = patch[k]; });
    var ok = true;
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { ok = false; }
    P.notify(patch);
    return ok;
  };

  /* ---------- DOM ---------- */
  // el("button.btn", {onclick: fn, "aria-label": "x"}, "text", childNode)   strings become text nodes
  P.el = function (spec, props) {
    var parts = spec.split("."), node = document.createElement(parts[0] || "div");
    if (parts.length > 1) node.className = parts.slice(1).join(" ");
    if (node.tagName === "BUTTON") node.type = "button";
    Object.keys(props || {}).forEach(function (k) {
      var v = props[k];
      if (v === null || v === undefined || v === false) return;
      if (k.slice(0, 2) === "on") node.addEventListener(k.slice(2), v);
      else if (k === "style") Object.keys(v).forEach(function (s) { node.style.setProperty(s, v[s]); });
      else node.setAttribute(k, v === true ? "" : v);
    });
    for (var i = 2; i < arguments.length; i++) {
      [].concat(arguments[i]).forEach(function (c) {
        if (c !== null && c !== undefined && c !== false) node.append(c);
      });
    }
    return node;
  };
  P.clear = function (node) { while (node.firstChild) node.removeChild(node.firstChild); return node; };
  P.pick = function (list) { return list[Math.floor(Math.random() * list.length)]; };
  P.calm = function () { return window.matchMedia("(prefers-reduced-motion: reduce)").matches; };

  // Only constant markup from this repository goes through here, never config or user text.
  P.svg = function (viewBox, body, cls) {
    var doc = new DOMParser().parseFromString(
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="' + viewBox + '" aria-hidden="true" focusable="false">' + body + "</svg>",
      "image/svg+xml");
    var node = document.importNode(doc.documentElement, true);
    if (cls) node.setAttribute("class", cls);
    return node;
  };

  /* ---------- icons: 24 grid, 1.5 stroke, currentColor ---------- */
  var ICONS = {
    home: '<path d="M4 11.2 12 4.5l8 6.7"/><path d="M6 10v9.5h12V10"/><path d="M10 19.5v-5h4v5"/>',
    bear: '<circle cx="6.8" cy="7" r="2.6"/><circle cx="17.2" cy="7" r="2.6"/><path d="M12 5.5c4.6 0 7.5 3 7.5 7s-3 7-7.5 7-7.5-3-7.5-7 2.9-7 7.5-7Z"/><path d="M12 13.2v1.6m0 0c-.7 1-1.7 1-2.2.6m2.2-.6c.7 1 1.7 1 2.2.6"/><path d="M9 11.3v.2m6-.2v.2"/>',
    box: '<path d="M4.5 9.5h15v10h-15z"/><path d="M3.5 6h17v3.5h-17z"/><path d="M12 6v13.5"/><path d="M12 6C9 6 7.5 4.8 8.3 3.6 9.3 2.3 12 4 12 6Zm0 0c3 0 4.5-1.2 3.7-2.4C14.7 2.3 12 4 12 6Z"/>',
    vinyl: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="2.8"/><path d="M12 12h.01"/><path d="M6.5 12A5.5 5.5 0 0 1 12 6.5"/>',
    log: '<path d="M6 4h11.5v16H6a1.5 1.5 0 0 1-1.5-1.5v-13A1.5 1.5 0 0 1 6 4Z"/><path d="M8 4v16"/><path d="M11 8.5h4M11 12h4"/><path d="M19.5 7v5"/>',
    sound: '<path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="M15 9.3a4 4 0 0 1 0 5.4M17.5 7a7.5 7.5 0 0 1 0 10"/>',
    soft: '<path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="M20.5 14.5a4.3 4.3 0 0 1-4.3-6.3 4.3 4.3 0 1 0 4.3 6.3Z"/>',
    mute: '<path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="m15.5 9.5 5 5m0-5-5 5"/>',
    back: '<path d="M19 12H5.5m5.5-6-6 6 6 6"/>',
    left: '<path d="m14.5 5.5-6.5 6.5 6.5 6.5"/>',
    right: '<path d="m9.5 5.5 6.5 6.5-6.5 6.5"/>',
    drop: '<path d="M12 4v13m-5.5-5.5L12 17l5.5-5.5"/><path d="M6.5 20.5h11"/>',
    play: '<path d="M8 5.5v13l10.5-6.5z"/>',
    pause: '<path d="M8.5 5.5v13m7-13v13"/>',
    flip: '<path d="M4.5 9.5h12l-3.5-4"/><path d="M19.5 14.5h-12l3.5 4"/>',
    copy: '<rect x="8.5" y="8.5" width="11" height="11" rx="1.5"/><path d="M15.5 8.5v-3a1 1 0 0 0-1-1h-9a1 1 0 0 0-1 1v9a1 1 0 0 0 1 1h3"/>',
    link: '<path d="M13 5.5h5.5V11"/><path d="m18.5 5.5-8 8"/><path d="M16.5 13.5v5h-11v-11h5"/>',
    save: '<path d="M12 4.5v10m-4-4 4 4 4-4"/><path d="M5 16v3.5h14V16"/>',
    send: '<path d="M20 4 3.5 10.5l6.5 3 3 6.5z"/><path d="M20 4 10 13.5"/>',
    print: '<path d="M7.5 9V4.5h9V9"/><path d="M7.5 16.5h-3V9h15v7.5h-3"/><path d="M7.5 13.5h9v6h-9z"/>',
    clip: '<path d="m18.5 11-6.7 6.7a4 4 0 0 1-5.7-5.7l7-7a2.7 2.7 0 0 1 3.8 3.8l-7 7a1.3 1.3 0 0 1-1.9-1.9l6.2-6.2"/>',
    flame: '<path d="M12 3.5c.5 3.5 5.5 5.5 5.5 10.5a5.5 5.5 0 0 1-11 0c0-2.5 1.5-3.8 2.3-5.5.7 1 1.2 1.7 1.3 2.7C11.3 9.5 12.5 7 12 3.5Z"/>',
    lock: '<path d="M6 11h12v8.5H6z"/><path d="M8.5 11V8a3.5 3.5 0 0 1 7 0v3"/><path d="M12 14.5v2"/>',
    close: '<path d="m6 6 12 12M18 6 6 18"/>',
    power: '<path d="M12 4v7.5"/><path d="M7.5 6.7a7 7 0 1 0 9 0"/>',
    drawer: '<path d="M4.5 5h15v14.5h-15z"/><path d="M4.5 12.2h15M10.5 8.6h3M10.5 15.8h3"/>',
    replay: '<path d="M5 12a7 7 0 1 0 2.3-5.2"/><path d="M7.5 3.5v3.7h3.7"/>',
    stamp: '<path d="M9.5 13.5c.8-2.5-1.5-4-1.5-6a4 4 0 0 1 8 0c0 2-2.3 3.5-1.5 6h3a2 2 0 0 1 2 2v1.5h-15V15.5a2 2 0 0 1 2-2z"/><path d="M5.5 20h13"/>',
    check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
    cozy: '<path d="M5 9.5h11v5a4 4 0 0 1-4 4H9a4 4 0 0 1-4-4z"/><path d="M16 10.5h1.5a2 2 0 0 1 0 4H16"/><path d="M8.5 6.5c-.7-1 .7-1.5 0-2.5m4 2.5c-.7-1 .7-1.5 0-2.5"/>',
    sleepy: '<path d="M18.5 14.5A7.5 7.5 0 1 1 10 5a6 6 0 0 0 8.5 9.5Z"/><path d="M15 5h4l-4 4.5h4"/>',
    happy: '<circle cx="12" cy="12" r="4"/><path d="M12 3.5v2m0 13v2M3.5 12h2m13 0h2M6 6l1.4 1.4m9.2 9.2L18 18M18 6l-1.4 1.4M7.4 16.6 6 18"/>',
    missing: '<path d="M4 6.5h16v11.5H4z"/><path d="m4 7 8 6.5L20 7"/>',
    hungry: '<path d="M4 11.5h16a8 8 0 0 1-5 7.5H9a8 8 0 0 1-5-7.5Z"/><path d="m11 11.5 6-8m-3 8 6-6.5"/>'
  };
  P.icon = function (name) { return P.svg("0 0 24 24", ICONS[name] || "", "ico"); };

  /* ---------- fallback figurines ---------- */
  // One doll, several costumes. Drawn on the hero photo's 533x752 canvas so props line up.
  function doll(o) {
    var ears = o.ears === "round"
      ? '<circle cx="95" cy="75" r="62" fill="' + o.hood + '"/><circle cx="410" cy="75" r="62" fill="' + o.hood + '"/><circle cx="95" cy="78" r="32" fill="' + o.trim + '"/><circle cx="410" cy="78" r="32" fill="' + o.trim + '"/>'
      : o.ears === "spike" ? '<path d="M225 40 250 0l25 40z" fill="' + o.trim + '"/>' : "";
    var head = o.shape === "box"
      ? '<rect x="40" y="45" width="425" height="385" rx="16" fill="' + o.hood + '"/><path d="m70 205 36 40 36-40 36 40 36-40 36 40 36-40 36 40 36-40 36 40 36-40z" fill="' + o.trim + '"/>'
      : o.shape === "star"
        ? '<path d="M252 0 335 130 515 165 405 285 420 450 252 395 85 450 100 285 0 165 170 130Z" fill="' + o.hood + '"/>'
        : '<ellipse cx="252" cy="225" rx="228" ry="205" fill="' + o.hood + '"/>';
    var body = '<path d="M110 440h285l45 210q-187 40-375 0z" fill="' + o.body + '"/>' +
      '<path d="M100 455q-85 35-80 125 35 25 65 0zM405 455q85 35 80 105-35 25-65 0z" fill="' + o.arm + '"/>' +
      '<path d="M120 650h115v75q-60 25-115 0zm150 0h115v75q-60 25-115 0z" fill="' + o.feet + '"/>';
    return body + ears + head +
      '<ellipse cx="236" cy="310" rx="122" ry="98" fill="#f3cdb6"/>' +
      '<path d="M108 285q10-85 128-85t130 85q-30-28-48-8-22-26-50 2-28-30-54 0-28-26-52 2-26-20-54 4z" fill="' + o.hair + '"/>' +
      '<ellipse cx="157" cy="322" rx="28" ry="21" fill="#fff"/><ellipse cx="312" cy="324" rx="26" ry="20" fill="#fff"/>' +
      '<circle cx="165" cy="322" r="18" fill="#3a2521"/><circle cx="318" cy="324" r="17" fill="#3a2521"/>' +
      '<ellipse cx="146" cy="362" rx="30" ry="16" fill="#e4806c" opacity=".5"/><ellipse cx="326" cy="362" rx="30" ry="16" fill="#e4806c" opacity=".5"/>' +
      '<path d="M224 372q14-12 28 0" fill="none" stroke="#7b4438" stroke-width="4" stroke-linecap="round"/>' + (o.extra || "");
  }
  var stitch = 'fill="none" stroke="#efe6d6" stroke-width="5" stroke-dasharray="14 10" stroke-linecap="round"';
  var torch = '<path d="M452 390h36l-10 145h-26z" fill="#4d352b"/><path d="M470 245c10 42 58 62 54 108-3 34-28 50-54 50s-52-18-52-50c0-46 46-58 52-108z" fill="#e28a34"/><path d="M472 310c4 22 26 32 24 58-1 18-12 26-26 26s-24-8-24-26c0-24 22-34 26-58z" fill="#f8c465"/>';
  var FALLBACK = {
    "hero-bear": ["0 0 533 752", doll({ hood: "#75491f", trim: "#5b3818", ears: "round", hair: "#4a322b", body: "#3b4550", arm: "#75491f", feet: "#75491f",
      extra: '<ellipse cx="230" cy="150" rx="86" ry="54" fill="#cfa878"/><path d="M212 100h40l-20 24zM232 124v28m0 0-32 16m32-16 32 16" fill="#3a2521" stroke="#3a2521" stroke-width="5"/><rect x="170" y="512" width="116" height="78" ' + stitch + "/>" + torch })],
    "fig-01": ["0 0 505 752", doll({ hood: "#2a211e", hair: "#1c1513", body: "#4a3328", arm: "#a98a66", feet: "#241a17", extra: '<path d="M60 120Q250-50 440 120l-20 34Q250 60 80 154z" fill="#5b3c2c"/><path d="M205 392h86v52q-43 22-86 0z" fill="#efe7dc"/>' })],
    "fig-02": ["0 0 505 752", doll({ hood: "#a56b2f", trim: "#d9a866", ears: "round", hair: "#232833", body: "#b98d58", arm: "#a56b2f", feet: "#a97f4d" })],
    "fig-03": ["0 0 505 752", doll({ hood: "#c08c62", trim: "#f6f0e6", shape: "box", hair: "#8a3a30", body: "#c9966c", arm: "#f3cdb6", feet: "#f3cdb6", extra: '<path d="m130 95 40 40m0-40-40 40m170-40 40 40m0-40-40 40" stroke="#5a3a2b" stroke-width="8" stroke-linecap="round"/>' })],
    "fig-04": ["0 0 505 752", doll({ hood: "#5f9a4a", trim: "#efe0bd", ears: "spike", hair: "#f4efe6", body: "#4f8a3d", arm: "#f2e6dc", feet: "#c8402f", extra: '<path d="M250 470v150" stroke="#2c4a24" stroke-width="5" stroke-dasharray="4 34" stroke-linecap="round"/>' })],
    "fig-05": ["0 0 505 752", doll({ hood: "#8c4a3a", trim: "#a45d4b", ears: "round", hair: "#f1ebe2", body: "#a9ad7c", arm: "#f3cdb6", feet: "#f3cdb6" })],
    "fig-06": ["0 0 505 752", doll({ hood: "#6b4934", trim: "#8f6a4d", ears: "round", hair: "#8a2f26", body: "#f2e9da", arm: "#6b4934", feet: "#6d3c22", extra: '<path d="M106 490h295M98 535h312M90 580h330M80 625h350" stroke="#a83232" stroke-width="16"/>' })],
    "keep-out": ["0 0 515 752", doll({ hood: "#c3a27c", shape: "star", hair: "#22201f", body: "#b99871", arm: "#f3cdb6", feet: "#f3cdb6", extra: '<path d="m252 40 62 105 140 30" ' + stitch + '/><path d="M165 585h170v44H165z" fill="none" stroke="#a5342a" stroke-width="5"/><path d="M180 607h140" stroke="#a5342a" stroke-width="9" stroke-dasharray="16 8"/>' })],
    star: ["0 0 100 100", '<path d="M50 6 62 37l34 2-26 21 9 33-29-19-29 19 9-33L4 39l34-2z" fill="#54241d" stroke="#3b1713" stroke-width="3" stroke-linejoin="round"/><path d="m50 18 8 25 26 2-20 16 7 25-21-14-21 14 7-25-20-16 26-2z" fill="none" stroke="#efe6d6" stroke-width="2" stroke-dasharray="5 3"/>'],
    button: ["0 0 100 100", '<circle cx="50" cy="50" r="46" fill="#5d4636"/><circle cx="50" cy="50" r="31" fill="#4b382b"/><path d="m40 40 20 20m0-20L40 60" stroke="#b9a37d" stroke-width="5" stroke-linecap="round"/>'],
    clip: ["0 0 150 96", '<path d="M58 6q17-9 34 0v44q2 10 14 11l38 4q5 1 5 7v20H1V72q0-6 5-7l38-4q12-1 14-11z" fill="#5f362b"/><circle cx="75" cy="14" r="4" fill="#2d1813"/><path d="M58 72h34L75 88z" fill="none" stroke="#f2e9dc" stroke-width="2"/>'],
    bow: ["0 0 140 72", '<path d="M70 32Q30-10 10 12q-6 20 58 24zM70 32q40-42 60-20 6 20-58 24zM68 34 4 58l8 12 60-30zM72 34l64 24-8 12-60-30z" fill="#7a5a44"/><g fill="#f7efe3"><circle cx="30" cy="18" r="2.5"/><circle cx="45" cy="25" r="2.5"/><circle cx="110" cy="18" r="2.5"/><circle cx="95" cy="25" r="2.5"/><circle cx="25" cy="56" r="2.5"/><circle cx="44" cy="48" r="2.5"/><circle cx="96" cy="48" r="2.5"/><circle cx="115" cy="56" r="2.5"/></g><rect x="60" y="24" width="20" height="18" rx="5" fill="#654836"/>'],
    vinyl: ["0 0 100 100", '<circle cx="50" cy="50" r="49" fill="#141110"/><g fill="none" stroke="#3a322e" stroke-width=".6"><circle cx="50" cy="50" r="44"/><circle cx="50" cy="50" r="39"/><circle cx="50" cy="50" r="34"/><circle cx="50" cy="50" r="29"/><circle cx="50" cy="50" r="24"/></g><circle cx="50" cy="50" r="19" fill="#b08a4b"/>'],
    hibiscus: ["0 0 100 100", '<g fill="#dcb869" stroke="#a57f35" stroke-width="1"><path id="a" d="M50 50Q28 30 40 8q14-10 24 4 4 22-14 38z"/><path d="M50 50q8-30 32-30 18 8 10 24-18 16-42 6z"/><path d="M50 50q30 4 34 28-8 18-24 8-16-14-10-36z"/><path d="M50 50q-2 30-24 38-18-4-14-20 14-20 38-18z"/><path d="M50 50Q22 56 6 38q-4-18 14-18 24 6 30 30z"/></g><path d="M50 50 68 30" stroke="#8c6420" stroke-width="3" stroke-linecap="round"/><circle cx="69" cy="29" r="4" fill="#f4dc9c"/>'],
    teddy: ["0 0 100 118", '<g fill="#7b5b45"><circle cx="24" cy="18" r="13"/><circle cx="76" cy="18" r="13"/><circle cx="50" cy="38" r="32"/><path d="M22 64h56l14 44H8z"/><circle cx="32" cy="102" r="16"/><circle cx="68" cy="102" r="16"/></g><circle cx="39" cy="34" r="3" fill="#1d1512"/><circle cx="61" cy="34" r="3" fill="#1d1512"/><ellipse cx="50" cy="47" rx="7" ry="5" fill="#32221b"/>'],
    books: ["0 0 120 98", '<path d="M20 6h84v18H20z" fill="#6f5238"/><path d="M28 26h82v16H28z" fill="#47303a"/><path d="M14 44h92v14H14z" fill="#7a3d2f"/><path d="M4 60h110v32H4z" fill="#3d2a26"/><path d="M8 66h84v20H8z" fill="#dfc9a6"/>'],
    latte: ["0 0 120 104", '<ellipse cx="54" cy="94" rx="50" ry="9" fill="#8a5f42"/><path d="M8 26h90v36q0 28-28 28H36Q8 90 8 62z" fill="#d8cdbf"/><path d="M98 38h8q12 0 12 13t-14 15h-8" fill="none" stroke="#d8cdbf" stroke-width="8"/><ellipse cx="53" cy="27" rx="45" ry="13" fill="#e9dccb"/><ellipse cx="53" cy="28" rx="39" ry="10" fill="#b98a5a"/><path d="m64 4 38 8-8 20-34-10z" fill="#a4632f"/>'],
    "iced-coffee": ["0 0 80 140", '<path d="m46 40 12-40h7L54 40z" fill="#efe9df"/><path d="M10 46h60l-7 90H17z" fill="#a9835d"/><path d="M12 64h56l-4 54H16z" fill="#ead9c2"/><path d="M4 36h72v12H4z" fill="#e8e2d8"/>'],
    cookies: ["0 0 90 116", '<g fill="#b77b43" stroke="#8b5629" stroke-width="2"><ellipse cx="45" cy="98" rx="38" ry="15"/><ellipse cx="42" cy="78" rx="38" ry="15"/><ellipse cx="48" cy="58" rx="38" ry="15"/><ellipse cx="42" cy="38" rx="38" ry="15"/><ellipse cx="46" cy="19" rx="38" ry="16"/></g><g fill="#4b2c1d"><circle cx="34" cy="16" r="4"/><circle cx="54" cy="12" r="4"/><circle cx="62" cy="24" r="4"/><circle cx="28" cy="44" r="4"/><circle cx="66" cy="64" r="4"/><circle cx="32" cy="84" r="4"/></g>'],
    basket: ["0 0 120 112", '<path d="M14 56Q24 4 62 6t44 50" fill="none" stroke="#6d2f3a" stroke-width="8"/><path d="m52 22 34 8-8 34H46z" fill="#4a342b"/><circle cx="36" cy="54" r="14" fill="#b3322d"/><path d="M6 56h108l-12 52H18z" fill="#b1834f"/><path d="M8 68h104M12 82h96M15 96h90" stroke="#8a6137" stroke-width="3"/>']
  };

  // The real cut-out if the manifest lists it, otherwise (or if loading fails) the drawing.
  P.pic = function (key, alt, opts) {
    opts = opts || {};
    var box = P.el("span.pic" + (opts.cls ? "." + opts.cls : ""), { "data-art": key });
    function drawing() {
      var f = FALLBACK[key] || FALLBACK.star;
      if (alt) { box.setAttribute("role", "img"); box.setAttribute("aria-label", alt); }
      P.clear(box).append(P.svg(f[0], f[1]));
    }
    if (!ASSETS[key]) { drawing(); return box; }
    var img = P.el("img", { alt: alt || "", draggable: "false", loading: opts.eager ? "eager" : "lazy", decoding: "async" });
    if (opts.eager) img.setAttribute("fetchpriority", "high");
    img.addEventListener("error", drawing);
    img.src = ASSETS[key];
    box.append(img);
    return box;
  };

  /* ---------- small ornaments ---------- */
  P.woven = function (text) { return P.el("span.woven", {}, text || window.POCKET_CONFIG.EDITION_TAG); };

  P.barcode = function (seed) {
    var x = 0, bars = "", n = seed * 7919 + 27;
    while (x < 196) {
      n = (n * 1103515245 + 12345) % 2147483648;
      var w = 1 + (n >> 8) % 3, gap = 1 + (n >> 12) % 3;
      bars += '<rect x="' + x + '" width="' + w + '" height="36"/>';
      x += w + gap;
    }
    return P.svg("0 0 200 36", bars, "barcode");
  };

  // A few slow golden motes from a point on screen.
  P.motes = function (x, y, count) {
    if (P.calm() || !document.body.animate) return;
    for (var i = 0; i < (count || 12); i++) {
      var m = P.el("i.mote", { style: { left: x + "px", top: y + "px" } });
      document.body.append(m);
      var a = Math.random() * Math.PI * 2, r = 24 + Math.random() * 70;
      var anim = m.animate([
        { transform: "translate(0,0) scale(.4)", opacity: 0 },
        { opacity: .9, offset: .25 },
        { transform: "translate(" + Math.cos(a) * r + "px," + (Math.sin(a) * r * .6 - 70) + "px) scale(1)", opacity: 0 }
      ], { duration: 1200 + Math.random() * 1100, delay: Math.random() * 220, easing: "cubic-bezier(.22,1,.36,1)", fill: "both" });
      anim.onfinish = m.remove.bind(m);
    }
  };
  // Slow drifting dust for a scene. CSS animates it and hides it under reduced motion.
  P.dust = function (count) {
    var box = P.el("div.dust", { "aria-hidden": "true" });
    for (var i = 0; i < count; i++) {
      var size = 2 + Math.random() * 2.5;
      box.append(P.el("i", {}, ""));
      var st = box.lastChild.style;
      st.left = Math.random() * 100 + "%"; st.top = 20 + Math.random() * 80 + "%";
      st.width = st.height = size + "px";
      st.setProperty("--dx", (Math.random() * 60 - 30) + "px");
      st.animationDuration = 13 + Math.random() * 12 + "s"; st.animationDelay = -Math.random() * 25 + "s";
    }
    return box;
  };
  P.motesFrom = function (node, count) {
    var r = node.getBoundingClientRect();
    P.motes(r.left + r.width / 2, r.top + r.height / 2, count);
  };
})();
