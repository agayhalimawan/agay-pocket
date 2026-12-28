/* Everything you hear is synthesised here. All of it is original; no recording is imitated. */
(function () {
  "use strict";
  var P = window.POCKET, C = window.POCKET_CONFIG;
  var ctx = null, master = null, noiseBuf = null;
  var A = (P.audio = {});

  function guard(fn) {
    return function () {
      try { return fn.apply(null, arguments); } catch (e) { return undefined; }
    };
  }
  function hz(midi) { return 440 * Math.pow(2, (midi - 69) / 12); }

  A.unlock = guard(function () {
    if (!ctx) {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      ctx = new AC();
      master = ctx.createGain();
      master.gain.value = P.state.sound ? .8 : 0;
      var comp = ctx.createDynamicsCompressor();
      comp.threshold.value = -16; comp.ratio.value = 5;
      master.connect(comp); comp.connect(ctx.destination);
      var len = ctx.sampleRate * 2;
      noiseBuf = ctx.createBuffer(1, len, ctx.sampleRate);
      var d = noiseBuf.getChannelData(0), b = 0;
      for (var i = 0; i < len; i++) { b = .94 * b + .06 * (Math.random() * 2 - 1); d[i] = b * 3; }
    }
    if (ctx.state !== "running") { var p = ctx.resume(); if (p && p.catch) p.catch(function () {}); }
  });

  A.setSound = guard(function (on) {
    P.save({ sound: on });
    if (on) A.unlock();
    if (master) master.gain.setTargetAtTime(on ? .8 : 0, ctx.currentTime, .04);
    if (localSong) localSong.muted = !on;
  });

  // Electric-piano-ish voice: sine body, quiet octave bell, low-pass, slow decay.
  function voice(midi, at, dur, vol, bell, out) {
    var g = ctx.createGain(), lp = ctx.createBiquadFilter();
    lp.type = "lowpass"; lp.frequency.value = bell ? 2400 : 1800;
    g.gain.setValueAtTime(0, at);
    g.gain.linearRampToValueAtTime(vol, at + (bell ? .006 : .018));
    g.gain.exponentialRampToValueAtTime(vol * .35, at + dur * .4);
    g.gain.exponentialRampToValueAtTime(.0001, at + dur);
    lp.connect(g); g.connect(out || master);
    [["sine", 1, 1], ["triangle", bell ? 3 : 2, bell ? .12 : .16]].forEach(function (p) {
      var o = ctx.createOscillator(), og = ctx.createGain();
      o.type = p[0]; o.frequency.value = hz(midi) * p[1]; og.gain.value = p[2];
      o.connect(og); og.connect(lp); o.start(at); o.stop(at + dur + .05);
    });
  }
  function noise(at, dur, vol, type, freq, q, out) {
    var s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    s.buffer = noiseBuf; s.loop = true;
    f.type = type; f.frequency.value = freq; f.Q.value = q || .7;
    g.gain.setValueAtTime(0, at);
    g.gain.linearRampToValueAtTime(vol, at + Math.min(.02, dur / 4));
    g.gain.exponentialRampToValueAtTime(.0001, at + dur);
    s.connect(f); f.connect(g); g.connect(out || master);
    s.start(at, Math.random()); s.stop(at + dur + .02);
    return f;
  }
  function run(notes, gap, dur, vol, bell) {
    notes.forEach(function (n, i) { voice(n, ctx.currentTime + .02 + i * gap, dur, vol, bell); });
  }

  var SFX = {
    tap: function (t) { noise(t, .05, .22, "bandpass", 900, 2); voice(58, t, .09, .06); },
    untie: function (t) { noise(t, .5, .3, "bandpass", 1600, .8).frequency.linearRampToValueAtTime(3600, t + .45); },
    welcome: function () { run([51, 58, 65, 70, 74, 79], .13, 3, .12, true); },
    pat: function () { run([75 + P.pick([0, 2, 4, 7]), 82], .07, 1, .07, true); },
    pour: function (t) { for (var i = 0; i < 5; i++) voice(60 + i * 2, t + i * .07, .12, .06); noise(t, .5, .12, "bandpass", 1100, 1.5); },
    crunch: function (t) { [0, .08, .17].forEach(function (d) { noise(t + d, .06, .4, "highpass", 1500); }); },
    slide: function (t) { noise(t, .07, .1, "bandpass", 420, 4); },
    lower: function (t) { noise(t, .7, .16, "bandpass", 300, 3).frequency.linearRampToValueAtTime(180, t + .7); },
    grip: function (t) { noise(t, .05, .4, "bandpass", 1900, 3); noise(t + .09, .05, .3, "bandpass", 1300, 3); },
    slip: function () { run([62, 58], .12, .5, .1); },
    prize: function () { run([63, 67, 70, 74, 79], .09, 1.8, .11, true); },
    print: function (t) { for (var i = 0; i < 16; i++) noise(t + i * .075, .045, .16, "bandpass", i % 2 ? 2100 : 1700, 5); },
    scratch: function (t) { noise(t, .09, .14, "bandpass", 2600 + Math.random() * 800, 1.2); },
    whoosh: function (t) { noise(t, .5, .24, "bandpass", 500, .8).frequency.linearRampToValueAtTime(1500, t + .3); },
    needle: function (t) { noise(t, .06, .4, "lowpass", 700); noise(t + .12, .3, .08, "highpass", 2500); },
    ignite: function (t) { noise(t, .3, .2, "bandpass", 700, 1); },
    overflow: function () { run([46, 53, 58, 62, 65, 69], .03, 3, .1); },
    secret: function () { run([70, 74, 77, 81, 84, 86, 89], .1, 2.2, .09, true); },
    star: function () { run([70 + Math.floor(Math.random() * 3) * 2], 0, .6, .06, true); },
    stamp: function (t) { noise(t, .09, .7, "lowpass", 420, 1); voice(38, t, .16, .22); noise(t + .02, .05, .2, "bandpass", 1400, 2); },
    seal: function (t) { noise(t, .05, .5, "bandpass", 1200, 2); run([65, 72], .08, 1.4, .08, true); }
  };
  A.play = guard(function (name) {
    if (!P.state.sound) return;
    A.unlock();
    if (ctx) SFX[name](ctx.currentTime + .01);
  });

  /* ---------- turntable: an original slow-soul loop, 66 bpm ---------- */
  var CHORDS = [ // bass + voicing, two beats of space between strokes
    [44, [60, 63, 67, 70]], [41, [60, 63, 65, 68]], [46, [61, 65, 68, 72]], [39, [58, 62, 65, 67]],
    [44, [60, 63, 67, 70]], [43, [58, 62, 65, 69]], [41, [60, 63, 67, 68]], [39, [58, 62, 65, 70]]
  ];
  var TUNE = [ // [beat, note] per bar, played by the celesta
    [[1, 79], [2.5, 75]], [[1.5, 72], [3, 75]], [[0, 77], [2, 72], [3.5, 73]], [[1, 74]],
    [[1, 82], [2.5, 79], [3.5, 75]], [[1, 74], [3, 77]], [[0.5, 75], [2, 72]], [[1, 70], [2, 74], [3, 79]]
  ];
  var BEAT = 60 / 66, timer = null, nextBar = 0, bar = 0, songBus = null, crackleBus = null, localSong = null;

  function schedule() {
    if (!ctx || ctx.state !== "running") return;
    if (nextBar < ctx.currentTime) nextBar = ctx.currentTime + .08; // returned from background
    while (nextBar < ctx.currentTime + 1.2) {
      var c = CHORDS[bar % 8], t = nextBar;
      voice(c[0], t, BEAT * 3.4, .17, false, songBus);
      voice(c[0] + 7, t + BEAT * 2.5, BEAT * 1.3, .07, false, songBus);
      c[1].forEach(function (n, i) {
        voice(n, t + i * .022, BEAT * 2.6, .07, false, songBus);
        voice(n, t + BEAT * 2.5 + i * .014, BEAT * 1.5, .042, false, songBus);
      });
      // rest the tune on every other pass so the loop breathes
      if (bar % 16 < 8 || bar % 2) TUNE[bar % 8].forEach(function (m) { voice(m[1], t + m[0] * BEAT, 1.7, .05, true, songBus); });
      for (var i = 0; i < 14; i++) noise(t + Math.random() * BEAT * 4, .012, .05 + Math.random() * .12, "bandpass", 1500 + Math.random() * 2500, 2, crackleBus);
      nextBar += BEAT * 4; bar++;
    }
  }
  A.songPlaying = false;
  var ducked = false, duckTimer = 0; // ambience waiting for the video to finish
  A.songStart = guard(function (soft) {
    A.unlock();
    ducked = false; clearTimeout(duckTimer);
    if (P.video) P.video.pause(); // one source at a time
    A.songPlaying = true; P.notify();
    if (C.LOCAL_SONG_ENABLED === true) {
      if (!localSong) {
        localSong = new Audio(C.LOCAL_SONG_PATH);
        localSong.loop = true;
        localSong.addEventListener("error", function () { localSong = null; if (A.songPlaying) synthStart(soft); });
      }
      localSong.muted = !P.state.sound; fadeLocal(1, soft === true ? 800 : 0);
      var p = localSong.play();
      if (p && p.catch) p.catch(function () {});
      return;
    }
    synthStart(soft);
  });
  var fadeTimer = 0;
  function fadeLocal(to, ms, then) { // <audio> has no gain node; iOS ignores volume and simply plays or stops
    clearInterval(fadeTimer);
    if (!ms) { localSong.volume = to; if (then) then(); return; }
    var from = to ? 0 : localSong.volume, n = 0, steps = Math.ceil(ms / 25), song = localSong;
    song.volume = from;
    fadeTimer = setInterval(function () {
      n++; song.volume = Math.max(0, Math.min(1, from + (to - from) * n / steps));
      if (n >= steps) { clearInterval(fadeTimer); if (then) then(); }
    }, 25);
  }
  function synthStart(soft) {
    if (!ctx) return;
    songBus = ctx.createGain(); songBus.gain.value = soft === true ? 0 : 1;
    if (soft === true) songBus.gain.linearRampToValueAtTime(1, ctx.currentTime + 1.2);
    songBus.connect(master);
    crackleBus = ctx.createGain(); crackleBus.gain.value = P.state.crackle ? 1 : 0; crackleBus.connect(songBus);
    nextBar = ctx.currentTime + .35; bar = 0;
    clearInterval(timer); timer = setInterval(schedule, 300); schedule();
  }
  A.songStop = guard(function () {
    A.songPlaying = false;
    clearInterval(timer);
    if (localSong) { var song = localSong; fadeLocal(0, 250, function () { song.pause(); }); }
    if (songBus) {
      var bus = songBus; songBus = null;
      bus.gain.cancelScheduledValues(ctx.currentTime);
      bus.gain.setValueAtTime(bus.gain.value, ctx.currentTime);
      bus.gain.linearRampToValueAtTime(0, ctx.currentTime + .25);
      setTimeout(function () { bus.disconnect(); }, 320);
    }
    ducked = false; clearTimeout(duckTimer);
    P.notify();
  });
  // The video takes over for as long as it plays, then the ambience returns if it was on.
  A.duck = function () {
    clearTimeout(duckTimer);
    if (A.songPlaying) { A.songStop(); ducked = true; }
  };
  A.unduck = function () { // short wait: scrubbing the video sends pause, then play
    clearTimeout(duckTimer);
    if (ducked) duckTimer = setTimeout(function () { if (ducked) A.songStart(true); }, 500);
  };

  /* ---------- pocket radio: static fades into a chord as you get closer ---------- */
  var radio = null;
  A.radioOn = guard(function () {
    A.unlock();
    if (!ctx || radio) return;
    var s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), hiss = ctx.createGain(), pad = ctx.createGain(), oscs = [];
    s.buffer = noiseBuf; s.loop = true; f.type = "bandpass"; f.frequency.value = 1700; f.Q.value = .5;
    hiss.gain.value = 0; pad.gain.value = 0;
    s.connect(f); f.connect(hiss); hiss.connect(master); s.start();
    var lp = ctx.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 1500;
    lp.connect(pad); pad.connect(master);
    [44, 51, 60, 63, 67, 70].forEach(function (n, i) {
      [-3, 3].forEach(function (cents) {
        var o = ctx.createOscillator(), g = ctx.createGain();
        o.type = i ? "sine" : "triangle"; o.frequency.value = hz(n); o.detune.value = cents; g.gain.value = .5;
        o.connect(g); g.connect(lp); o.start(); oscs.push(o);
      });
    });
    radio = { s: s, hiss: hiss, pad: pad, oscs: oscs };
  });
  A.radioTune = guard(function (closeness) { // 0 = far, 1 = locked
    if (!radio) return;
    radio.hiss.gain.setTargetAtTime(.22 * (1 - closeness) + .006, ctx.currentTime, .06);
    radio.pad.gain.setTargetAtTime(.1 * closeness * closeness, ctx.currentTime, .1);
  });
  A.radioOff = guard(function () {
    if (!radio) return;
    var r = radio; radio = null;
    r.hiss.gain.setTargetAtTime(0, ctx.currentTime, .05);
    r.pad.gain.setTargetAtTime(0, ctx.currentTime, .1);
    setTimeout(function () { r.s.stop(); r.oscs.forEach(function (o) { o.stop(); }); }, 700);
  });

  /* iOS suspends or "interrupts" the context when the app loses focus. Resume on return, and again
     on the next touch, because Safari may only allow it inside a gesture. */
  function wake() {
    if (!ctx || document.hidden || ctx.state === "running" || ctx.state === "closed") return;
    var p = ctx.resume(); if (p && p.catch) p.catch(function () {});
  }
  document.addEventListener("visibilitychange", guard(function () {
    if (ctx && document.hidden) { var p = ctx.suspend(); if (p && p.catch) p.catch(function () {}); } else wake();
    if (localSong && A.songPlaying) { if (document.hidden) localSong.pause(); else localSong.play().catch(function () {}); }
  }));
  window.addEventListener("pageshow", guard(wake));
  document.addEventListener("pointerdown", guard(function () {
    wake();
    if (localSong && A.songPlaying && localSong.paused) localSong.play().catch(function () {});
  }), true);
})();
