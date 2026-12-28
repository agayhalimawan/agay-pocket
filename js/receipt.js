/* Keepsake images, drawn on an offscreen canvas at 3x. No libraries. */
(function () {
  "use strict";
  var P = window.POCKET, C = window.POCKET_CONFIG;
  var R = (P.receipt = {});
  var SCALE = 3, INK = "#33241D", SOFT = "#6D594E", PAPER = "#FAF6F0", BRASS = "#B08C46";
  var SERIF = '"Iowan Old Style","Palatino Linotype",Palatino,Georgia,serif';
  var MONO = 'ui-monospace,"SF Mono",Menlo,Consolas,monospace';

  function sheet(w, h) {
    var c = document.createElement("canvas");
    c.width = w * SCALE; c.height = h * SCALE;
    var g = c.getContext("2d");
    g.scale(SCALE, SCALE);
    return { c: c, g: g, w: w, h: h };
  }
  function text(g, str, x, y, font, color, align, track) {
    g.font = font; g.fillStyle = color || INK; g.textBaseline = "alphabetic";
    if (!track) { g.textAlign = align || "left"; g.fillText(str, x, y); return; }
    // manual letter-spacing: canvas letterSpacing is missing on older iPhones
    g.textAlign = "left";
    var chars = Array.from(str), w = chars.reduce(function (s, ch) { return s + g.measureText(ch).width + track; }, -track);
    if (align === "center") x -= w / 2;
    if (align === "right") x -= w;
    chars.forEach(function (ch) { g.fillText(ch, x, y); x += g.measureText(ch).width + track; });
  }
  function wrap(g, str, font, max) {
    g.font = font;
    var lines = [], line = "";
    str.split(" ").forEach(function (word) {
      var next = line ? line + " " + word : word;
      if (line && g.measureText(next).width > max) { lines.push(line); line = word; } else line = next;
    });
    return lines.concat(line);
  }
  function dashes(g, x0, x1, y) {
    g.save(); g.strokeStyle = "rgba(51,36,29,.45)"; g.lineWidth = 1; g.setLineDash([3, 3]);
    g.beginPath(); g.moveTo(x0, y); g.lineTo(x1, y); g.stroke(); g.restore();
  }

  R.when = function (ms) {
    var d = new Date(ms), two = function (n) { return (n < 10 ? "0" : "") + n; };
    return two(d.getDate()) + "." + two(d.getMonth() + 1) + "." + d.getFullYear() + "  " + two(d.getHours()) + ":" + two(d.getMinutes());
  };
  R.number = function (n) { return "#" + ("00" + n).slice(-3); };

  R.drawReceipt = function (order) {
    var probe = sheet(10, 10).g, verdictFont = "italic 17px " + SERIF;
    var verdict = wrap(probe, "“" + order.verdict + "”", verdictFont, 250);
    var s = sheet(360, 560 + verdict.length * 22), g = s.g, L = 40, Rr = 320, m = 16, y;
    g.fillStyle = "#E9DDCC"; g.fillRect(0, 0, s.w, s.h);
    // serrated slip
    g.save();
    g.shadowColor = "rgba(51,36,29,.22)"; g.shadowBlur = 40; g.shadowOffsetY = 12;
    g.fillStyle = PAPER; g.beginPath(); g.moveTo(m, m + 6);
    var step = (s.w - 2 * m) / 32, i;
    for (i = 0; i < 32; i++) { g.lineTo(m + step * (i + .5), m); g.lineTo(m + step * (i + 1), m + 6); }
    for (i = 32; i > 0; i--) { g.lineTo(m + step * i, s.h - m - 6); g.lineTo(m + step * (i - .5), s.h - m); }
    g.lineTo(m, s.h - m - 6); g.closePath(); g.fill(); g.restore();

    text(g, C.RECEIPT.shop, 180, 66, "600 20px " + SERIF, INK, "center");
    text(g, "BAKERY.RECEIPT " + R.number(order.no), 180, 90, "10px " + MONO, SOFT, "center", 1.5);
    text(g, "FOR " + C.HER_NAME.toUpperCase() + " · " + C.EDITION_TAG, 180, 107, "10px " + MONO, SOFT, "center", 1.5);
    dashes(g, L, Rr, 126);
    text(g, R.when(order.at), L, 147, "11px " + MONO, INK);
    text(g, "TABLE FOR 2", Rr, 147, "11px " + MONO, INK, "right");
    dashes(g, L, Rr, 162);
    y = 188;
    order.items.forEach(function (it) {
      text(g, it.label, L, y, "9.5px " + MONO, SOFT, "left", 1.3);
      text(g, it.name, L, y + 19, "16px " + SERIF, INK);
      text(g, "x1", Rr, y + 19, "11px " + MONO, INK, "right");
      y += 48;
    });
    dashes(g, L, Rr, y - 8);
    text(g, "COMPATIBILITY", L, y + 18, "10px " + MONO, INK, "left", 1.4);
    text(g, order.score + "%", Rr, y + 22, "600 24px " + SERIF, INK, "right");
    y += 54;
    verdict.forEach(function (ln) { text(g, ln, 180, y, verdictFont, INK, "center"); y += 22; });
    var bx = 80, n = order.no * 7919 + 27;
    g.fillStyle = INK;
    while (bx < 278) {
      n = (n * 1103515245 + 12345) % 2147483648;
      var bw = 1 + (n >> 8) % 3;
      g.fillRect(bx, y + 4, bw, 40); bx += bw + 1 + (n >> 12) % 3;
    }
    text(g, C.RECEIPT.thanks, 180, y + 66, "11px " + MONO, SOFT, "center");
    return Promise.resolve(s.c);
  };

  R.drawQrTicket = function () {
    var src = (window.POCKET_ASSETS || {})["blend-qr"];
    return new Promise(function (ok, no) {
      if (!src) return no(new Error("no QR file"));
      var img = new Image();
      img.onload = function () {
        var s = sheet(360, 520), g = s.g;
        g.fillStyle = "#E9DDCC"; g.fillRect(0, 0, 360, 520);
        g.save(); g.shadowColor = "rgba(51,36,29,.22)"; g.shadowBlur = 40; g.shadowOffsetY = 12;
        g.fillStyle = PAPER; g.fillRect(18, 18, 324, 484); g.restore();
        g.strokeStyle = BRASS; g.lineWidth = 1; g.strokeRect(26.5, 26.5, 307, 467);
        g.globalAlpha = .5; g.strokeRect(30.5, 30.5, 299, 459); g.globalAlpha = 1;
        text(g, "SPOTIFY BLEND", 180, 62, "10px " + MONO, SOFT, "center", 2);
        text(g, C.APP_TITLE, 180, 95, "600 27px " + SERIF, INK, "center");
        g.imageSmoothingEnabled = false;
        g.drawImage(img, 47, 108, 266, 266); // 57 modules x 14 device px each
        dashes(g, 60, 300, 390);
        text(g, C.VINYL.ticketCaption, 180, 420, "italic 17px " + SERIF, INK, "center");
        text(g, C.EDITION_TAG, 180, 450, "11px " + MONO, SOFT, "center", 2);
        ok(s.c);
      };
      img.onerror = no;
      img.src = src;
    });
  };

  // Preview sheet: long-press works on iPhone, plus a real download and the share sheet where available.
  R.preview = function (drawing, name, title) {
    drawing.then(function (canvas) {
      return new Promise(function (ok, no) {
        canvas.toBlob(function (b) { if (b) ok(b); else no(new Error("no blob")); }, "image/png");
      });
    }).then(function (blob) {
      var url = URL.createObjectURL(blob), el = P.el, share = null;
      try {
        var file = new File([blob], name, { type: "image/png" });
        if (navigator.canShare && navigator.canShare({ files: [file] })) {
          share = el("button.btn", { onclick: function () { navigator.share({ files: [file] }).catch(function () {}); } }, P.icon("send"), "Share or save");
        }
      } catch (e) { /* no share sheet here */ }
      P.modal(title, [
        el("img.keepsake", { src: url, alt: title }),
        el("p.hint.touch", {}, "Tap & hold image to save (iPhone Safari)."),
        el("div.row", {}, el("a.btn.primary", { href: url, download: name }, P.icon("save"), "Download PNG"), share)
      ], { onclose: function () { setTimeout(function () { URL.revokeObjectURL(url); }, 4000); } });
    }).catch(function () { P.toast("Gambarnya gagal dibuat. Coba sekali lagi ya."); });
  };
})();
