/* Shell: parcel intro, bezel, dock, home, VINYL.BLEND, DIARY.LOG, modals and the felt-star secret. */
(function () {
  "use strict";
  var P = window.POCKET, C = window.POCKET_CONFIG, S = P.state, el = P.el;
  var $ = function (id) { return document.getElementById(id); };
  var root = document.documentElement;

  /* ---------- toast + modal ---------- */
  var toastTimer;
  P.toast = function (msg, action) { // action: { label, run } adds one button and stays longer
    var t = $("toast"), open = document.querySelector("dialog[open]");
    (open || $("pocket")).append(t); // dialogs live in the top layer, so the toast joins them
    function hide() { t.classList.remove("show", "act"); }
    t.textContent = msg; t.classList.add("show"); t.classList.toggle("act", !!action);
    if (action) t.append(el("button", { onclick: function () { hide(); action.run(); } }, action.label));
    clearTimeout(toastTimer); toastTimer = setTimeout(hide, action ? 6000 : 2400);
  };
  P.modal = function (title, body, opts) {
    opts = opts || {};
    var dlg = el("dialog.modal" + (opts.cls ? "." + opts.cls : ""), { "aria-label": title });
    function done() {
      $("pocket").append($("toast")); dlg.remove();
      if (opts.onclose) opts.onclose();
    }
    function close() { if (dlg.close) dlg.close(); else done(); }
    dlg.append(el("div.modal-top", {}, el("h2", {}, opts.bare ? "" : title), el("button.iconbtn", { "aria-label": "Close", onclick: function () { P.audio.play("back"); close(); } }, el("kbd", { "aria-hidden": "true" }, "ESC"), P.icon("close"))), el("div.modal-body", {}, body));
    dlg.addEventListener("close", done);
    dlg.addEventListener("click", function (e) { if (e.target === dlg) close(); });
    document.body.append(dlg);
    if (dlg.showModal) dlg.showModal(); else dlg.setAttribute("open", "");
    return close;
  };

  P.copy = function (text, ok) {
    function legacy() {
      var t = el("textarea.offscreen", { readonly: true }); t.value = text;
      (document.querySelector("dialog[open]") || document.body).append(t);
      t.select(); t.setSelectionRange(0, text.length);
      var good = false;
      try { good = document.execCommand("copy"); } catch (e) { /* reported below */ }
      t.remove();
      P.toast(good ? ok : "Nggak bisa menyalin otomatis di browser ini.");
    }
    try {
      if (navigator.clipboard && window.isSecureContext) { navigator.clipboard.writeText(text).then(function () { P.toast(ok); }, legacy); return; }
    } catch (e) { /* fall through */ }
    legacy();
  };

  /* ---------- theme, sound, clock ---------- */
  P.toggleSound = function () { P.audio.setSound(!S.sound); paintSound(); P.audio.play("tap"); };
  P.nextTheme = function () {
    var i = C.THEMES.findIndex(function (t) { return t.id === S.theme; });
    P.toast(setTheme(C.THEMES[(i + 1) % C.THEMES.length].id).name); P.audio.play("theme");
  };
  P.setTheme = setTheme;
  function setTheme(id) {
    var t = C.THEMES.filter(function (x) { return x.id === id; })[0] || C.THEMES[0];
    root.setAttribute("data-theme", t.id);
    document.querySelector('meta[name="theme-color"]').content = t.chrome;
    P.save({ theme: t.id });
    $("theme").setAttribute("aria-label", "Theme: " + t.name + ". Tap to change.");
    return t;
  }
  function paintSound() {
    var b = $("sound");
    var m = P.audio.mode(), names = C.SOUND || {};
    P.clear(b).append(P.icon({ full: "sound", soft: "soft", muted: "mute" }[m]));
    b.setAttribute("aria-label", "Sound: " + (names[m] || m));
    MODES.forEach(function (k) { if (modeBtns[k]) modeBtns[k].setAttribute("aria-pressed", String(k === m)); });
  }
  // The speaker opens three choices inside the bezel, so nothing below is ever covered.
  var MODES = ["full", "soft", "muted"], modeBtns = {}, soundTimer;
  function soundMenu(open) {
    clearTimeout(soundTimer);
    $("bezel").classList.toggle("choosing", open); $("sound").setAttribute("aria-expanded", String(open));
  }
  function buildSoundMenu() {
    var names = C.SOUND || {};
    $("sound").before(el("div.soundmodes", { id: "soundmodes", role: "group", "aria-label": "Sound mode" }, MODES.map(function (m) {
      return (modeBtns[m] = el("button", { onclick: function () {
        P.audio.setMode(m); paintSound(); P.audio.play("confirm");
        clearTimeout(soundTimer); soundTimer = setTimeout(function () { soundMenu(false); }, 900);
      } }, names[m] || m));
    })));
    $("sound").setAttribute("aria-controls", "soundmodes"); $("sound").setAttribute("aria-expanded", "false");
    $("sound").addEventListener("click", function () { P.audio.play("tap"); soundMenu(!$("bezel").classList.contains("choosing")); });
    document.addEventListener("pointerdown", function (e) { if (!$("bezel").contains(e.target)) soundMenu(false); });
    $("bezel").addEventListener("keydown", function (e) { if (e.key === "Escape") { soundMenu(false); $("sound").focus(); } });
  }
  function clock() {
    var d = new Date(), p = function (n) { return (n < 10 ? "0" : "") + n; };
    $("clock").textContent = p(d.getHours()) + ":" + p(d.getMinutes());
  }

  /* ---------- HOME ---------- */
  function dayPart() { var h = new Date().getHours(); return h >= 4 && h < 12 ? "morning" : h >= 12 && h < 18 ? "afternoon" : "evening"; }

  P.views.home = (function () {
    var H = C.HOME, hello, line, count, plate, amb;
    function paintAmb() { var on = P.audio.songPlaying; P.clear(amb).append(P.icon(on ? "pause" : "vinyl"), H.ambience); amb.setAttribute("aria-pressed", String(on)); }
    return {
      build: function (r) {
        hello = el("h1"); line = el("p.intro"); count = el("b");
        plate = el("button.hero.brass", { onclick: function () { P.go("bear"); } },
          el("span.niche"), el("i.torchglow"), P.pic("hero-bear", "The corner bear, holding a small torch", { eager: true }),
          el("span.hero-copy", {}, P.woven(), el("span.quote", {}, H.heroCaption),
            el("span.plate", {}, el("span", {}, "EDITION 01"), el("span", {}, count, " COLLECTED"))));
        P.watch(function () { paintAmb(); });
        amb = el("button.tiny", { onclick: function () { if (P.audio.songPlaying) P.audio.songStop(); else P.audio.songStart(); } });
        r.append(el("header.head.hello", {}, hello, line), plate,
          el("nav.bento", { "aria-label": "Modules" }, H.modules.map(function (m) {
            return el("button.tile.t-" + m.id, { onclick: function () { P.go(m.id); } },
              el("span.tile-art", {}, P.pic(m.art, "")), el("span.code", {}, m.no + " · " + m.code), el("strong", {}, m.title), el("small", {}, m.note));
          })),
          el("footer.foot", {}, el("p", {}, H.footer), amb, el("button.tiny", { onclick: function () { parcel(); } }, P.icon("replay"), H.replay)));
      },
      enter: function () {
        var d = dayPart();
        hello.textContent = H.greetings[d]; line.textContent = P.pick(H.lines[d]);
        count.textContent = P.progress(); paintAmb();
      },
      leave: function () {}
    };
  })();

  /* ---------- 05 VINYL.BLEND ---------- */
  P.views.vinyl = (function () {
    var V = C.VINYL, flip, a, b, deck, record, bay, eq, synthBtn, note;
    var ytId = /^[\w-]{11}$/.test(C.YOUTUBE_VIDEO_ID) ? C.YOUTUBE_VIDEO_ID : "";
    var songUrl = /^https:\/\//.test(C.FAVORITE_SONG_SPOTIFY_URL) ? C.FAVORITE_SONG_SPOTIFY_URL
      : "https://open.spotify.com/search/" + encodeURIComponent(C.FAVORITE_SONG_TITLE + " " + C.FAVORITE_SONG_ARTIST);

    /* the disc has inertia: playbackRate eases towards its target */
    var spin = null, rate = 0, goal = 0, raf = 0, prev = 0;
    function ease(now) {
      var dt = Math.max(0, Math.min(.05, (now - prev) / 1000)); prev = now;
      rate += (goal - rate) * Math.min(1, dt * (goal ? 2.6 : 1.5));
      if (Math.abs(goal - rate) < .012) rate = goal;
      if (rate) { spin.playbackRate = rate; if (spin.playState !== "running") spin.play(); } else spin.pause();
      raf = rate === goal ? 0 : requestAnimationFrame(ease);
    }
    function setSpin(on) {
      goal = on ? 1 : 0;
      if (P.calm() || !record.animate) return;
      if (!spin) { spin = record.animate([{ transform: "rotate(0deg)" }, { transform: "rotate(360deg)" }], { duration: 3600, iterations: Infinity }); spin.pause(); }
      if (!raf && rate !== goal) { prev = performance.now(); raf = requestAnimationFrame(ease); }
    }

    /* YouTube: visible player, state drives the turntable */
    var player = null, status = "idle", videoOn = false, watchdog = 0, lifted = 0; // idle | loading | ready | failed
    P.video = { pause: function () { try { if (player && player.pauseVideo && videoOn) player.pauseVideo(); } catch (e) { /* player gone */ } }, playing: function () { return videoOn; } };

    function api(ok, bad) {
      if (window.YT && window.YT.Player) return ok();
      window.onYouTubeIframeAPIReady = ok;
      var s = el("script", { src: "https://www.youtube.com/iframe_api", async: true, onerror: function () { s.remove(); bad(); } });
      document.head.append(s);
    }
    function fail() { clearTimeout(watchdog); status = "failed"; videoOn = false; P.audio.unduck(); paint(); }
    function mount() {
      if (!ytId || navigator.onLine === false) return fail();
      status = "loading"; player = null; videoOn = false;
      var src = "https://www.youtube-nocookie.com/embed/" + ytId + "?rel=0&modestbranding=1&playsinline=1&enablejsapi=1" +
        (/^http/.test(location.origin) ? "&origin=" + encodeURIComponent(location.origin) : "");
      // The page sends no referrer, but YouTube refuses to play without one (error 153), so the frame opts back in.
      var frame = el("iframe", { src: src, title: C.FAVORITE_SONG_TITLE + ", " + C.FAVORITE_SONG_ARTIST + " (YouTube)", referrerpolicy: "strict-origin-when-cross-origin",
        allow: "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture", allowfullscreen: true });
      P.clear(bay.firstChild).append(frame);
      watchdog = setTimeout(function () { if (status === "loading") fail(); }, 10000);
      api(function () {
        if (!frame.isConnected || player) return;
        try {
          player = new window.YT.Player(frame, { events: {
            onReady: function () { clearTimeout(watchdog); status = "ready"; paint(); },
            onError: fail,
            onStateChange: function (e) {
              if (e.data === 1) { if (!videoOn && Date.now() - lifted > 1500) P.audio.play("needle"); videoOn = true; P.audio.duck(); }
              else if (e.data === 2 || e.data === 0) { videoOn = false; lifted = Date.now(); P.audio.unduck(); }
              else return;
              paint();
            }
          } });
        } catch (e) { fail(); }
      }, fail);
      paint();
    }

    function paint() {
      var down = status === "failed", synth = down && P.audio.songPlaying, on = videoOn || synth;
      deck.classList.toggle("playing", on); setSpin(on);
      eq.classList.toggle("on", on);
      bay.firstChild.hidden = down; bay.lastChild.hidden = !down;
      note.hidden = down;
      P.clear(synthBtn).append(P.icon(synth ? "pause" : "play"), synth ? V.synthStop : V.synthPlay);
      P.notify();
    }
    function toggleSynth() {
      if (P.audio.songPlaying) P.audio.songStop(); else { P.audio.play("needle"); P.audio.songStart(); }
      paint();
    }
    function turn(v) {
      P.audio.play("whoosh"); flip.classList.toggle("turned", v); sides();
    }
    function sides() { // the laptop gatefold lies open, so both sides are live
      var v = flip.classList.contains("turned"), open = P.wide();
      a.inert = v && !open; b.inert = !v && !open;
      if (a.inert) P.video.pause(); // the player may only run while it is visible
    }
    function label() {
      var s = P.svg("0 0 100 100", '<defs><path id="lt" d="M50 50m-36 0a36 36 0 1 1 72 0"/><path id="lb" d="M50 50m-40 0a40 40 0 0 0 80 0"/></defs><circle cx="50" cy="50" r="50" fill="#c9a662"/><circle cx="50" cy="50" r="47" fill="none" stroke="#5a3d22" stroke-width=".8"/><circle cx="50" cy="50" r="24" fill="none" stroke="#5a3d22" stroke-width=".5"/><g font-family="Georgia,serif" fill="#3a2516" text-anchor="middle"><text font-size="9.5" letter-spacing=".6"><textPath href="#lt" startOffset="50%"></textPath></text><text font-size="6.5" letter-spacing="1"><textPath href="#lb" startOffset="50%"></textPath></text></g><circle cx="50" cy="50" r="4" fill="#1a1210"/>', "vlabel");
      var tp = s.querySelectorAll("textPath");
      tp[0].textContent = C.APP_TITLE; tp[1].textContent = C.EDITION_TAG + " · SIDE A";
      return s;
    }
    return {
      build: function (r) {
        P.header(r, "05", "VINYL.BLEND", V.title, V.intro);
        record = el("div.record", {}, P.pic("vinyl", ""), label());
        deck = el("div.deck", {}, record, el("i.gloss"),
          P.svg("0 0 100 200", '<defs><linearGradient id="arm" x1="0" x2="1"><stop offset="0" stop-color="#8d6c33"/><stop offset=".5" stop-color="#f0dba6"/><stop offset="1" stop-color="#a07c3c"/></linearGradient></defs><circle cx="72" cy="28" r="17" fill="#2a1d17" stroke="#c5a059" stroke-width="2"/><g class="arm"><rect x="66" y="4" width="12" height="16" rx="3" fill="url(#arm)"/><path d="M72 28v92l-12 34" fill="none" stroke="url(#arm)" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"/><path d="m62 146-10 26 9 4 9-26z" fill="#2a1d17" stroke="#c5a059"/><circle cx="72" cy="28" r="7" fill="url(#arm)"/></g>', "tonearm"));
        eq = el("span.eq", { "aria-hidden": "true" }, el("i"), el("i"), el("i"), el("i"), el("i"));
        synthBtn = el("button.btn.primary", { onclick: toggleSynth });
        note = el("p.hint", {}, V.engineNote);
        bay = el("div.bay", {}, el("div.screen", {}), el("div.screen.off", { hidden: true }, el("p", {}, V.offline), synthBtn));
        var spotify = /^[A-Za-z0-9]+$/.test(C.SPOTIFY_TRACK_ID) ? el("div.embed", {}, el("iframe", { src: "https://open.spotify.com/embed/track/" + C.SPOTIFY_TRACK_ID, title: "Spotify player", height: 80, loading: "lazy", allow: "autoplay; clipboard-write; encrypted-media" })) : null;
        a = el("section.face.front.jacket", { "aria-label": "Side A" },
          el("div.jacket-top", {}, el("span.label", {}, "SIDE A · NOW PLAYING"), el("i.ribbon")),
          deck, el("div.title", {}, el("h2", {}, C.FAVORITE_SONG_TITLE), el("p", {}, C.FAVORITE_SONG_ARTIST)),
          el("blockquote.lyric.brass", {}, V.lyric.map(function (l) { return el("span", {}, l); })),
          el("div.stream", {}, el("div.stream-top", {}, el("span", {}, V.streamTitle), eq), bay),
          note,
          el("div.row", {},
            ytId ? el("a.btn", { href: "https://www.youtube.com/watch?v=" + ytId, target: "_blank", rel: "noopener noreferrer", onclick: P.video.pause }, P.icon("link"), "Open on YouTube") : null,
            el("a.btn", { href: songUrl, target: "_blank", rel: "noopener noreferrer", onclick: P.video.pause }, P.icon("link"), "Open on Spotify")),
          spotify);
        var qr = (window.POCKET_ASSETS || {})["blend-qr"];
        b = el("section.face.rear.jacket", { "aria-label": "Side B" },
          el("div.jacket-top", {}, el("span.label", {}, "SIDE B · SPOTIFY BLEND"), el("i.ribbon")),
          el("div.ticket", {}, el("h2", {}, C.APP_TITLE),
            qr ? el("img.qr", { src: qr, width: 228, height: 228, alt: "QR code that opens the Spotify Blend invite" }) : el("p", {}, "Use the button below to open the Blend."),
            el("span.label", {}, C.EDITION_TAG)),
          el("p.hint", {}, V.blendNote),
          el("a.btn.primary.wide", { href: C.SPOTIFY_BLEND_URL, target: "_blank", rel: "noopener noreferrer" }, P.icon("link"), "Open Spotify Blend"),
          el("div.row", {}, el("button.btn", { onclick: function () { P.copy(C.SPOTIFY_BLEND_URL, "Link copied"); } }, P.icon("copy"), "Copy invite link"),
            qr ? el("button.btn", { onclick: function () { P.receipt.preview(P.receipt.drawQrTicket(), "agay-mica-blend.png", "Blend ticket"); } }, P.icon("save"), "Save QR ticket") : null));
        flip = el("div.flip.sleeve", {}, a, b);
        r.append(el("button.btn.flipbtn", { onclick: function () { turn(!flip.classList.contains("turned")); } }, P.icon("flip"), "Flip sleeve"), el("div.stagewrap", {}, flip));
        sides(); paint();
      },
      layout: sides,
      enter: function () { if (status === "idle" || status === "failed") mount(); else paint(); },
      leave: function () { P.video.pause(); }
    };
  })();

  /* ---------- 06 DIARY.LOG ---------- */
  P.views.log = (function () {
    var V = C.DIARY, X = C.EXTRAS || {}, area, date, slip, vouch, ledger, sheet = null, moodBtns = {};
    function mood(id) { return (V.moods.filter(function (m) { return m.id === id; })[0] || V.moods[0]).label; }
    function vouchers() { return C.BOX.cards.concat(C.BOX.secret).filter(function (c) { return c.id === "hibiscus" ? S.hibiscus : S.cards.indexOf(c.id) >= 0; }).map(function (c) { return c.voucher + (S.stamps[c.id] ? " (redeemed)" : ""); }); }
    function attached() { return S.attach && S.receipt; }
    function entry() {
      return { at: Date.now(), mood: S.mood, text: area.value.trim(), receipt: attached() ? P.receipt.number(S.receipt.no) + " " + P.receiptLine(S.receipt) : "", box: P.progress(), vouchers: vouchers() };
    }
    function message(e) {
      var out = [C.APP_TITLE + " · DIARY.LOG", P.receipt.when(e.at), "Mood: " + mood(e.mood), "", e.text];
      if (e.receipt || e.vouchers.length) out.push("");
      if (e.receipt) out.push("Ticket " + e.receipt);
      if (e.vouchers.length) out.push("Blind box " + e.box + ": " + e.vouchers.join(", "));
      return out.concat("", "— " + C.HER_NAME).join("\n");
    }
    function ready() { if (area.value.trim()) return true; P.toast(V.empty); area.focus(); return false; }
    function paint() {
      V.moods.forEach(function (m) { moodBtns[m.id].setAttribute("aria-checked", String(m.id === S.mood)); });
      P.clear(slip).append(el("span.label", {}, "CAFE.RECEIPT"),
        attached() ? el("span", {}, P.receipt.number(S.receipt.no) + " " + P.receiptLine(S.receipt)) : el("span.dim", {}, V.noReceipt),
        S.receipt ? el("button.tiny", { onclick: function () { P.save({ attach: !S.attach }); paint(); } }, S.attach ? "Remove" : "Attach #" + S.receipt.no) : el("button.tiny", { onclick: function () { P.go("receipt"); } }, "Make one"));
      var v = vouchers();
      P.clear(vouch).append(el("span.label", {}, "BLIND.BOX"), el("span", {}, P.progress() + (v.length ? " · " + v.length + (v.length === 1 ? " voucher" : " vouchers") : "")),
        el("button.tiny", { onclick: function () { P.go("box", "shelf"); } }, "See shelf"));
      P.clear(ledger).append(el("div.gauge-top", {}, el("h2", {}, "Saved entries"), el("b", {}, String(S.entries.length))));
      ledger.append.apply(ledger, entries());
      if (sheet && sheet.isConnected) { P.clear(sheet); sheet.append.apply(sheet, entries()); }
    }
    function remove(e, box) {
      P.save({ entries: S.entries.filter(function (x) { return x !== e; }) });
      P.audio.play("puff"); paint();
      var next = box.querySelector(".del"); if (next) next.focus({ preventScroll: true });
      P.toast(X.entryDeleted || "Deleted.", { label: X.undo || "Undo", run: function () {
        P.save({ entries: S.entries.concat(e).sort(function (a, b) { return a.at - b.at; }) });
        P.audio.play("tap"); paint();
      } });
    }
    function openArchive() {
      sheet = el("div", {}, entries());
      P.modal("Saved entries", sheet, { cls: "sheet" });
    }
    function entries() {
      return S.entries.length ? S.entries.slice().reverse().map(function (e) {
        return el("article.entry", {}, el("div.entry-top", {}, P.icon(e.mood), el("span.label", {}, P.receipt.when(e.at)), el("span.label", {}, mood(e.mood)),
            el("button.del", { "aria-label": "Delete the note from " + P.receipt.when(e.at), onclick: function (ev) { remove(e, ev.currentTarget.closest(".entry").parentNode); } }, P.icon("close"))),
          el("p", {}, e.text), e.receipt ? el("small", {}, "Ticket " + e.receipt) : null);
      }) : [el("p.center.dim", {}, V.archiveEmpty)];
    }
    return {
      build: function (r) {
        P.header(r, "06", "DIARY.LOG", V.title, V.intro);
        date = el("span.label");
        area = el("textarea", { rows: 7, maxlength: 1500, placeholder: V.placeholder, "aria-label": "Your note to " + C.MY_NAME, oninput: function () { P.save({ draft: area.value }); } });
        area.value = S.draft;
        ledger = el("aside.ledger.brass", { "aria-label": "Saved entries" }); slip = el("div.attached"); vouch = el("div.attached");
        function keep(e) {
          var ok = P.save({ entries: S.entries.concat(e), draft: "", attach: false });
          P.audio.play("page"); setTimeout(function () { area.value = ""; paint(); }, 400);
          return ok;
        }
        var direct = C.DIRECT_WHATSAPP_ENABLED !== false;
        var send = direct ? el("a.btn.primary.wide", { href: P.waLink(""), target: "_blank", rel: "noopener noreferrer", onclick: function (ev) {
          if (!ready()) { ev.preventDefault(); return; }
          var e = entry(); send.href = P.waLink(message(e)); // set before the browser follows the link, so no popup blocker
          P.toast(keep(e) ? "Saved. Opening WhatsApp." : "Opening WhatsApp. Browser ini nggak bisa menyimpan arsip.");
        } }, P.icon("send"), "Save & send to " + C.MY_NAME)
          : el("button.btn.primary.wide", { onclick: function () { if (ready()) { var e = entry(); P.copy(message(e), "Saved and copied"); keep(e); } } }, P.icon("copy"), V.saveCopy);
        r.append(el("div.spread", {}, el("div.composer", {}, el("div.book", {}, el("div.book-art", {}, P.pic("books", ""), P.pic("button", "")),
            el("div.page", {}, date,
              el("div.moods", { role: "radiogroup", "aria-label": "Mood" }, V.moods.map(function (m) {
                return (moodBtns[m.id] = el("button.mood", { role: "radio", onclick: function () { P.save({ mood: m.id }); P.audio.play("tap"); paint(); } }, P.icon(m.id), el("span", {}, m.label)));
              })), area, slip, vouch)),
          send, el("div.row", {},
            direct ? el("button.btn", { onclick: function () { if (ready()) P.copy(message(entry()), "Message copied"); } }, P.icon("copy"), "Copy message") : null,
            el("button.btn.archivebtn", { onclick: openArchive }, P.icon("drawer"), "Saved entries"))), ledger));
      },
      enter: function () { date.textContent = P.receipt.when(Date.now()); paint(); }, leave: function () {}
    };
  })();

  /* ---------- router: hash based, so the phone's back button works ---------- */
  var ORDER = ["home", "bear", "box", "receipt", "desk", "vinyl", "log"], DOCK = [["home", "HOME"], ["bear", "BEAR"], ["box", "BOX"], ["vinyl", "VINYL"], ["log", "LOG"]];
  var current = null, built = {}, passArg;
  P.go = function (id, arg) {
    passArg = arg; P.audio.play(id === "home" ? "back" : "tap");
    if (location.hash === "#" + id) route(); else location.hash = id;
  };
  P.current = function () { return current; };
  P.isBuilt = function (id) { return !!built[id]; };
  function route() {
    var id = location.hash.slice(1), arg = passArg; passArg = undefined;
    if (ORDER.indexOf(id) < 0) id = "home";
    if (id === current) { if (arg) P.views[id].enter(arg); return; }
    var sec = $("view-" + id), dir = current && ORDER.indexOf(id) < ORDER.indexOf(current) ? -1 : 1;
    if (current) { P.views[current].leave(); $("view-" + current).hidden = true; }
    if (!built[id]) { P.views[id].build(sec); built[id] = true; }
    sec.hidden = false; sec.style.setProperty("--dir", dir);
    $("stage").scrollTop = 0; $("pocket").setAttribute("data-at", id);
    var first = !current; current = id;
    P.views[id].enter(arg);
    document.querySelectorAll("[data-go]").forEach(function (b) {
      if (b.getAttribute("data-go") === id) b.setAttribute("aria-current", "page"); else b.removeAttribute("aria-current");
    });
    if (!first) { var h = sec.querySelector("h1"); h.tabIndex = -1; h.focus({ preventScroll: true }); }
  }

  /* ---------- parcel intro (its gesture also unlocks audio on iOS) ---------- */
  function parcel() {
    var V = C.PARCEL, opened = false, from = null, holder = $("parcel");
    var seal = el("button.seal", { "aria-label": "Open the parcel", onclick: open }, P.pic("star", "", { eager: true }));
    var gift = el("div.gift", {
      onpointerdown: function (e) { from = e.clientX; },
      onpointermove: function (e) { if (from !== null && Math.abs(e.clientX - from) > 46) open(); },
      onpointerup: function () { from = null; }, onpointercancel: function () { from = null; }
    }, el("i.gift-glow"), el("i.gift-inside"), el("div.gift-bear", {}, P.pic("hero-bear", "", { eager: true })),
      el("div.gift-front", {}, el("i.corner"), el("i.corner"), el("div.gift-tag", {}, el("b", {}, V.tag), el("span", {}, C.EDITION_TAG)), el("i.rib.v")),
      el("div.gift-lid", {}, el("i.rib.v")), el("i.rib.h.l"), el("i.rib.h.r"), el("div.gift-bow", {}, P.pic("bow", "", { eager: true })), seal);
    var hint = el("p.gift-hint", {}, V.hint), title = el("h1", {}, V.title);
    P.clear(holder).append(el("span.code", {}, C.APP_TITLE + " · " + C.EDITION_TAG), gift, el("div.gift-copy", {}, title, el("p", {}, V.warning), hint));
    holder.hidden = false; holder.className = "parcel";
    ["bezel", "stage", "dock", "deskbar", "wing"].forEach(function (i) { $(i).inert = true; });

    function open() {
      if (opened) return;
      opened = true; P.audio.unlock(); P.audio.play("untie");
      setTimeout(function () { P.audio.play("welcome"); P.motesFrom(gift, 22); }, 420);
      title.textContent = V.opened; holder.classList.add("open");
      var calm = P.calm(), left = false, K = V.certificate;
      function leave() {
        if (left) return;
        left = true; holder.onclick = null; holder.classList.add("leaving");
        ["bezel", "stage", "dock", "deskbar", "wing"].forEach(function (i) { $(i).inert = false; });
        setTimeout(function () { holder.hidden = true; P.clear(holder); }, calm ? 300 : 700);
      }
      setTimeout(function () {
        var plate = el("div.cert.brass", { role: "status" }, el("h2", {}, C.APP_TITLE), el("span.cert-title", {}, K.title),
          el("i.rule"), el("span.label", {}, "EDITION " + C.EDITION_TAG), el("span.label", {}, K.curated), el("p", {}, K.line),
          el("div.cert-foot", {}, el("span", {}, el("b", {}, K.sign), el("small", {}, K.role)), P.pic("star", "", { eager: true })));
        holder.classList.add("certified"); holder.append(plate);
        P.audio.play("certificate"); P.motesFrom(plate, 20);
        holder.onclick = leave; // tap to skip ahead
      }, calm ? 200 : 1900);
      setTimeout(leave, calm ? 2600 : 5000);
    }
  }

  /* ---------- felt star: five taps ---------- */
  var taps = 0, tapTimer;
  function starTap() {
    var b = $("star");
    P.audio.play("star", taps); taps++; clearTimeout(tapTimer); tapTimer = setTimeout(function () { taps = 0; }, 2600);
    if (b.animate && !P.calm()) b.animate([{ transform: "scale(1)" }, { transform: "scale(" + (1.08 + taps * .05) + ") rotate(" + taps * 3 + "deg)" }, { transform: "scale(1)" }], { duration: 380, easing: "cubic-bezier(.22,1,.36,1)" });
    if (taps < 5) return;
    taps = 0; P.save({ hibiscus: true }); P.audio.play("secret");
    P.motesFrom(b, 14); P.motesFrom($("pocket"), 24);
    if (built.box) P.views.box.refresh();
    if (current === "home" || current === "log") P.views[current].enter();
    letter();
  }
  function letter() {
    var L = C.LETTER;
    var env = el("button.envelope", { onclick: function () {
      P.audio.play("seal"); env.replaceWith(el("div.letter.brass", {}, L.body.map(function (p) { return el("p", {}, p); }), el("p.sig", {}, L.sign), P.pic("hibiscus", "A golden hibiscus")),
        el("button.btn.primary.wide", { onclick: function () { close(); P.showCard(C.BOX.secret); } }, "Meet NO. 07"));
    } }, el("i.flap"), el("span.wax", {}, P.icon("missing")), el("span.env-to", {}, C.HER_NAME), el("span.label", {}, L.seal));
    var close = P.modal("A private letter", env);
  }

  /* ---------- boot ---------- */
  document.title = C.APP_TITLE;
  setTheme(S.theme); buildSoundMenu(); paintSound(); clock(); setInterval(clock, 5000);
  $("star").append(P.pic("star", "", { eager: true })); $("star").addEventListener("click", starTap);
  $("edition").textContent = C.EDITION_TAG;
  $("theme").addEventListener("click", P.nextTheme);
  DOCK.forEach(function (d) { $("dock").append(el("button", { "data-go": d[0], onclick: function () { P.go(d[0]); } }, P.icon(d[0] === "log" ? "log" : d[0]), el("span", {}, d[1]))); });
  ORDER.forEach(function (id) { $("stage").append(el("section.view", { id: "view-" + id, hidden: true })); });
  window.addEventListener("hashchange", route);
  $("pocket").append(P.dust(12));
  P.atelier();
  route(); parcel();
})();
