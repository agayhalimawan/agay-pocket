/* The sound of the atelier: wood, brass, paper, porcelain and warm bells.
   Effects play from assets/sfx (made by tools/make_sfx.py and listed in SFX_OVERRIDES in config.js).
   Until a file has loaded, or if it cannot, the synth version of that sound below plays instead.

   sound -> dry bus -----------------------> warmth -> body EQ -> silk EQ -> limiter -> master -> out
         -> send -> chamber reverb -> wet --^                                                       */
(function () {
  "use strict";
  var P = window.POCKET, C = window.POCKET_CONFIG, DEFAULT_MODE = C.SOUND_DEFAULT_MODE || (C.SOUND || {}).defaultMode;
  var ctx = null, dry = null, send = null, wet = null, silk = null, master = null, white = null, pink = null;
  var A = (P.audio = {});

  function guard(fn) {
    return function () {
      try { return fn.apply(null, arguments); } catch (e) { return undefined; }
    };
  }
  function hz(midi) { return 440 * Math.pow(2, (midi - 69) / 12); }
  function vary(v, amount) { return v * (1 + (Math.random() * 2 - 1) * (amount || .025)); } // nothing repeats exactly

  /* ---------- modes: full, soft (night), muted ---------- */
  var LEVELS = { full: { gain: .85, wet: 1, silk: -4 }, soft: { gain: .26, wet: .55, silk: -11 }, muted: { gain: 0, wet: 1, silk: -4 } };
  A.mode = function () {
    if (!P.state.sound) return "muted";
    return (P.state.soundMode || DEFAULT_MODE) === "soft" ? "soft" : "full";
  };
  function level() { return LEVELS[A.mode()]; }
  var applyMode = guard(function () {
    var l = level();
    if (localSong) { localSong.muted = !P.state.sound; localSong.volume = songVolume(); }
    if (!ctx) return;
    master.gain.setTargetAtTime(l.gain, ctx.currentTime, .05);
    if (wet) wet.gain.setTargetAtTime(l.wet, ctx.currentTime, .05);
    if (silk) silk.gain.setTargetAtTime(l.silk, ctx.currentTime, .05);
  });
  A.setMode = function (m) {
    P.save(m === "muted" ? { sound: false } : { sound: true, soundMode: m === "soft" ? "soft" : "full" });
    if (m !== "muted") { A.unlock(); loadSamples(); }
    applyMode();
  };
  A.setSound = function (on) { A.setMode(on ? (P.state.soundMode || DEFAULT_MODE || "full") : "muted"); };

  /* ---------- the room: built once, on the first touch ---------- */
  // About two seconds of a small wooden hall: three early reflections, then sparse stereo noise that darkens as it fades.
  function chamber() {
    var sr = ctx.sampleRate, len = Math.floor(sr * 2.1), buf = ctx.createBuffer(2, len, sr);
    for (var c = 0; c < 2; c++) {
      var d = buf.getChannelData(c), lp = 0, lp2 = 0, a = 0, gap = 0;
      for (var i = 0; i < len; i++) {
        var t = i / sr, x = 0;
        if (i % 64 === 0) a = 1 - Math.exp(-2 * Math.PI * (850 + 2350 * Math.exp(-t * 2.4)) / sr);
        if (t > .012 && --gap <= 0) { x = Math.random() < .5 ? -1 : 1; gap = 4 + Math.random() * sr / 2600; }
        lp += a * (x - lp); lp2 += a * (lp - lp2);
        d[i] = lp2 * Math.exp(-t * 3.3) * Math.min(1, (t - .012) / .03 > 0 ? (t - .012) / .03 : 0);
      }
      [[.018, .16], [.034, .11], [.057, .08]].forEach(function (r) {
        var at = Math.floor((r[0] + (c ? .0023 : 0)) * sr);
        for (var k = 0; k < 40; k++) d[at + k] += r[1] * Math.sin(Math.PI * k / 40) * .3;
      });
    }
    return buf;
  }
  function reverb(from, to) {
    try {
      var con = ctx.createConvolver();
      con.buffer = chamber(); from.connect(con); con.connect(to);
    } catch (e) { // no convolver on this device: a quiet left/right echo stands in
      var l = ctx.createDelay(1), r = ctx.createDelay(1), back = ctx.createGain(), dark = ctx.createBiquadFilter();
      l.delayTime.value = .113; r.delayTime.value = .171; back.gain.value = .38; dark.type = "lowpass"; dark.frequency.value = 2400;
      from.connect(dark); dark.connect(l); l.connect(r); r.connect(back); back.connect(dark);
      channel(to, null, 0, -.5, .3, l); channel(to, null, 0, .5, .3, r);
    }
  }
  function panner(x) {
    if (typeof ctx.createStereoPanner !== "function") return null;
    var p = ctx.createStereoPanner(); p.pan.value = Math.max(-1, Math.min(1, x)); return p;
  }
  // One strip of the mixer: level, position, and how much of it reaches the room
  function channel(main, room, amount, pan, gain, source) {
    var g = ctx.createGain(), p = pan ? panner(pan) : null, end = g;
    g.gain.value = gain === undefined ? 1 : gain;
    if (p) { g.connect(p); end = p; }
    end.connect(main);
    if (room && amount) { var s = ctx.createGain(); s.gain.value = amount; end.connect(s); s.connect(room); }
    if (source) source.connect(g);
    return g;
  }
  function ch(amount, pan, gain) { return channel(dry, send, amount, pan, gain); }

  function buildNoise() {
    var len = ctx.sampleRate * 2, w, p, i;
    white = ctx.createBuffer(1, len, ctx.sampleRate); pink = ctx.createBuffer(2, len, ctx.sampleRate);
    w = white.getChannelData(0);
    for (i = 0; i < len; i++) w[i] = Math.random() * 2 - 1;
    for (var c = 0; c < 2; c++) {
      p = pink.getChannelData(c);
      for (var b0 = 0, b1 = 0, b2 = 0, x, j = 0; j < len; j++) { // three-pole pink approximation
        x = Math.random() * 2 - 1;
        b0 = .99765 * b0 + x * .099046; b1 = .963 * b1 + x * .2965164; b2 = .57 * b2 + x * 1.0526913;
        p[j] = (b0 + b1 + b2 + x * .1848) * .22;
      }
    }
  }
  function build(AC) {
    ctx = new AC();
    var l = level();
    master = ctx.createGain(); master.gain.value = 0; master.connect(ctx.destination);
    master.gain.setTargetAtTime(l.gain, ctx.currentTime, .02);
    dry = ctx.createGain();
    try {
      var limit = ctx.createDynamicsCompressor();
      limit.threshold.value = -14; limit.ratio.value = 4; limit.knee.value = 14; limit.attack.value = .004; limit.release.value = .22;
      silk = ctx.createBiquadFilter(); silk.type = "highshelf"; silk.frequency.value = 8500; silk.gain.value = l.silk;
      var body = ctx.createBiquadFilter(); body.type = "peaking"; body.frequency.value = 250; body.Q.value = .7; body.gain.value = 2.5;
      // tanh tape curve: straight for quiet sounds, rounded for loud ones. Halved going in, so it never hits a hard edge below 2.0
      var half = ctx.createGain(), warm = ctx.createWaveShaper(), curve = new Float32Array(2049), i;
      for (i = 0; i < 2049; i++) curve[i] = Math.tanh((i / 1024 - 1) * 2 * .7) / .7;
      half.gain.value = .5; warm.curve = curve; warm.oversample = "2x";
      half.connect(warm); warm.connect(body); body.connect(silk); silk.connect(limit); limit.connect(master);
      dry.connect(half);
      try {
        wet = ctx.createGain(); wet.gain.value = l.wet; send = ctx.createGain();
        reverb(send, wet); wet.connect(half);
      } catch (e) { send = wet = null; }
    } catch (e) { silk = null; send = wet = null; dry.disconnect(); dry.connect(master); }
    buildNoise();
  }
  A.unlock = guard(function () {
    if (!ctx) {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      try { build(AC); } catch (e) { ctx = null; return; }
    }
    if (ctx.state !== "running") { var p = ctx.resume(); if (p && p.catch) p.catch(function () {}); }
  });

  /* ---------- sound files ---------- */
  // Decoded ahead of the first touch, so even the ribbon has its real sound. Each clip keeps the offset where
  // it becomes audible, because MP3 decoders add a few silent milliseconds.
  var samples = {}, loading = false, turn = {};
  function clip(buf) {
    var first = buf.length;
    for (var c = 0; c < buf.numberOfChannels; c++) {
      var d = buf.getChannelData(c);
      for (var i = 0; i < first; i++) if (d[i] > .003 || d[i] < -.003) { first = i; break; }
    }
    return { buf: buf, skip: first < buf.length ? Math.max(0, first / buf.sampleRate - .002) : 0 };
  }
  function fetchClip(dec, url) {
    if (typeof url !== "string" || url.indexOf("./") !== 0) return Promise.reject();
    return fetch(url).then(function (r) { if (!r.ok) throw 0; return r.arrayBuffer(); })
      .then(function (b) { return new Promise(function (ok, no) { dec.decodeAudioData(b, ok, no); }); }).then(clip);
  }
  var loadSamples = guard(function () {
    var map = C.SFX_OVERRIDES || {}, names = Object.keys(map), OAC = window.OfflineAudioContext || window.webkitOfflineAudioContext;
    if (loading || !names.length || !P.state.sound || !OAC || !window.fetch || location.protocol === "file:") return;
    loading = true;
    var dec = new OAC(1, 1, 44100), first = ["untie", "certificate", "tap", "seal"];
    names.sort(function (a, b) { return (first.indexOf(b) >= 0) - (first.indexOf(a) >= 0); });
    (function next() { // four at a time, so the pictures stay first in line
      var some = names.splice(0, 4);
      if (!some.length) return;
      Promise.all(some.map(function (n) {
        return Promise.all([].concat(map[n]).map(fetchClip.bind(null, dec))).then(function (list) { samples[n] = list; }, function () { /* the synth version stays */ });
      })).then(next);
    })();
  });
  A.loaded = function () { return Object.keys(samples); };
  if (document.readyState === "complete") loadSamples(); else window.addEventListener("load", function () { setTimeout(loadSamples, 60); });

  // [volume, share of the room, how much pitch may wander]
  var MIX = {
    tap: [1, .05, .03], confirm: [1, .12, .015], back: [1, .05, .02], theme: [1, .12, .02], untie: [1, .22, 0], welcome: [1, .4, 0], certificate: [1, .45, 0],
    pat: [1, .4, 0], pour: [1, .22, .015], crunch: [1, .06, .04], slide: [1, .06, .03], latch: [1, .16, .015], drop: [1, .1, .01], grip: [1, .12, .02], slip: [1, .2, 0], flap: [1, .16, .015],
    reveal: [1, .5, 0], stamp: [1, .12, .015], print: [1, .1, 0], lock: [1, .45, 0], scratch: [1, .06, .06], foil: [1, .5, 0], ignite: [1, .15, .03], overflow: [1, .45, 0],
    bonk: [1, .03, .02], whoosh: [1, .14, .04], needle: [1, .05, .01], page: [1, .22, .015], puff: [1, .07, .04], seal: [1, .3, .01], star: [1, .4, 0], secret: [1, .7, 0]
  };
  function playSample(name, arg) {
    var list = samples[name], m = MIX[name] || [1, .15, .02], vol = m[0], rate = m[2] ? vary(1, m[2]) : 1, pan = 0, i;
    if (name === "pat") i = Math.min(list.length - 1, Math.floor((arg || 0) / 17));
    else if (name === "reveal") i = Math.min(list.length - 1, /COLLECT|SECRET/i.test(arg) ? 2 : /RARE/i.test(arg) ? 1 : 0);
    else { i = Math.floor(Math.random() * list.length); if (i === turn[name]) i = (i + 1) % list.length; turn[name] = i; }
    if (name === "scratch") { arg = Math.max(.1, Math.min(1, arg || .4)); vol = .45 + .75 * arg; rate *= .88 + .24 * arg; pan = Math.random() * .4 - .2; }
    else if (name === "star") rate = Math.pow(2, (STEPS[Math.min(4, arg || 0)] - 75) / 12);
    else if (PANNED[name]) pan = arg || 0;
    var s = ctx.createBufferSource(); s.buffer = list[i].buf; s.playbackRate.value = rate;
    s.connect(ch(m[1], pan, vol)); s.start(0, list[i].skip);
  }
  var PANNED = { slide: 1, latch: 1, drop: 1, grip: 1, flap: 1 };

  /* ---------- instruments ---------- */
  function env(g, at, attack, dur, vol) {
    g.gain.setValueAtTime(0, at);
    g.gain.linearRampToValueAtTime(vol, at + attack);
    g.gain.exponentialRampToValueAtTime(vol * .32, at + attack + (dur - attack) * .35);
    g.gain.exponentialRampToValueAtTime(.0001, at + dur);
    g.gain.linearRampToValueAtTime(0, at + dur + .02);
  }
  function sine(f, at, dur, vol, out, attack, type, bend) {
    var o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type || "sine"; o.frequency.setValueAtTime(f, at);
    if (bend) o.frequency.exponentialRampToValueAtTime(bend, at + dur * .6);
    env(g, at, attack || .003, dur, vol);
    o.connect(g); g.connect(out); o.start(at); o.stop(at + dur + .04);
    return o;
  }
  // Celesta: a round fundamental, a slightly detuned twin, and upper partials that die quickly
  function bell(midi, at, dur, vol, out) {
    var f = hz(midi) * vary(1, .0012), v = vary(vol, .1);
    sine(f, at, dur, v, out); sine(f * 1.0028, at, dur * .8, v * .4, out);
    sine(f * 2.001, at, dur * .45, v * .2, out); sine(f * 4.02, at, dur * .2, v * .13, out);
  }
  // Rhodes: gentle FM, so louder notes bark a little and then mellow, plus a tine
  function rhodes(midi, at, dur, vol, out, slow) {
    var f = hz(midi), o = ctx.createOscillator(), m = ctx.createOscillator(), mg = ctx.createGain(), g = ctx.createGain();
    o.frequency.value = f; m.frequency.value = f * 1.001;
    mg.gain.setValueAtTime(f * Math.min(1.1, 3.4 * vol + .3), at); mg.gain.exponentialRampToValueAtTime(f * .06, at + dur * .5);
    env(g, at, slow || .008, dur, vol);
    m.connect(mg); mg.connect(o.frequency); o.connect(g); g.connect(out);
    o.start(at); m.start(at); o.stop(at + dur + .04); m.stop(at + dur + .04);
    if (!slow) sine(f * 7.02, at, .16, vol * .045, out);
  }
  function hiss(at, dur, vol, type, freq, q, out, to, attack, buf) {
    var s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    s.buffer = buf || white; s.loop = true; f.type = type; f.Q.value = q || .7;
    f.frequency.setValueAtTime(vary(freq, .05), at);
    if (to) f.frequency.exponentialRampToValueAtTime(to, at + dur * .8);
    env(g, at, attack || Math.min(.004, dur / 4), dur, vary(vol, .12));
    s.connect(f); f.connect(g); g.connect(out); s.start(at, Math.random() * 1.8); s.stop(at + dur + .04);
  }
  function wood(at, f, vol, out) { // damped knock
    f = vary(f, .03);
    sine(f, at, .1, vol, out, .001, "sine", f * .86); sine(f * 2.68, at, .035, vol * .3, out, .001);
    hiss(at, .018, vol * .5, "lowpass", 1400, .7, out);
  }
  function brass(at, f, vol, out) { // small bright latch
    f = vary(f, .03);
    hiss(at, .014, vol, "bandpass", f, 3, out); sine(f, at, .05, vol * .16, out, .001); sine(f * 1.53, at, .035, vol * .08, out, .001);
  }
  function thud(at, from, to, dur, vol, out) {
    sine(from, at, dur, vol, out, .002, "sine", to); hiss(at, dur * .4, vol * .5, "lowpass", 320, .7, out);
  }
  function chime(notes, at, gap, dur, vol, amount, width) {
    notes.forEach(function (n, i) {
      var pan = notes.length > 1 ? (i / (notes.length - 1) * 2 - 1) * (width || .35) * (i % 2 ? 1 : -1) : 0;
      bell(n, at + i * gap * vary(1, .04), dur, vol, ch(amount, pan));
    });
  }
  function bloom(notes, at, dur, vol, amount) { // spread chord with a slow detuned halo behind it
    notes.forEach(function (n, i) {
      var pan = (i / Math.max(1, notes.length - 1) * 2 - 1) * .55;
      rhodes(n, at + i * .034, dur, vol, ch(amount, pan));
      sine(hz(n) * 1.004, at + .1, dur * 1.1, vol * .22, ch(amount * 1.2, -pan), dur * .22);
    });
  }

  /* ---------- the palette. Everything is tuned to E flat, like the turntable ---------- */
  // Beats of the ticket printer in seconds. The paper moves on them, and tools/make_sfx.py renders them.
  A.printTicks = [0, .09, .18, .27, .42, .51, .60, .69, .78, .93, 1.02, 1.11, 1.20, 1.35, 1.44, 1.53];
  var STEPS = [75, 77, 79, 82, 84, 87, 89];
  var SFX = {
    tap: function (t) { var o = ch(.05); wood(t, 330, .3, o); brass(t + .004, 2400, .13, o); },
    confirm: function (t) { var o = ch(.12); wood(t, 285, .36, o); brass(t + .006, 2250, .16, o); wood(t + .07, 420, .2, o); bell(75, t + .07, .7, .05, ch(.3)); },
    back: function (t) { var o = ch(.05); wood(t, 400, .22, o); wood(t + .055, 285, .24, o); },
    theme: function (t) { var o = ch(.12); sine(vary(1180), t, .09, .1, o, .001); sine(vary(1890), t, .05, .05, o, .001); wood(t, 300, .24, o); brass(t + .05, 2700, .1, o); },

    untie: function (t) {
      hiss(t, .62, .2, "bandpass", 900, .9, ch(.25, -.25), 3400, .18); hiss(t + .1, .5, .1, "bandpass", 2200, 1.4, ch(.25, .3), 4200, .16);
      hiss(t + .02, .03, .22, "highpass", 2600, .7, ch(.1)); hiss(t + .34, .022, .28, "bandpass", 1900, 1.2, ch(.15)); wood(t + .35, 300, .2, ch(.15));
      chime([82, 87], t + .4, .09, 1.4, .035, .7);
    },
    welcome: function (t) { rhodes(51, t, 2.4, .12, ch(.35)); chime([70, 74, 77, 82], t + .05, .11, 2.2, .07, .6, .5); },
    certificate: function (t) { // E flat major 9, opening outwards
      sine(hz(39), t, 4.2, .2, ch(.1), .12);
      bloom([51, 58, 62, 67, 72, 77], t, 4, .105, .5);
      chime([75, 79, 82, 86, 89, 94], t + .38, .105, 3.2, .062, .75, .6);
      hiss(t + .1, 1.6, .012, "bandpass", 5200, .8, ch(.8, .3), 7200, .7);
    },

    pat: function (t, love) { // climbs a pentatonic ladder as affection grows
      var i = Math.min(5, Math.floor((love || 0) / 17));
      hiss(t, .24, .15, "bandpass", 620, .8, ch(.1, -.15), 380, .06, pink); hiss(t + .1, .2, .1, "bandpass", 800, .8, ch(.1, .15), 480, .05, pink);
      bell(STEPS[i], t + .05, 1.3, .085, ch(.5, -.2)); bell(STEPS[i + 1], t + .13, 1.5, .06, ch(.6, .25));
    },
    pour: function (t) { // porcelain, then steam
      [[1870, .12, 0], [2960, .06, 0], [4480, .03, 0], [2090, .07, .11], [3310, .035, .11]].forEach(function (p) { sine(vary(p[0], .008), t + p[2], .42, p[1], ch(.35, .15), .001); });
      wood(t, 420, .1, ch(.1)); hiss(t + .16, .85, .11, "bandpass", 1700, .6, ch(.2, -.2), 3600, .25, pink);
      for (var i = 0; i < 5; i++) sine(vary(330 + i * 45), t + .2 + i * .075, .09, .05, ch(.15), .01, "sine", 420 + i * 60);
    },
    crunch: function (t) {
      [0, .045, .13, .16, .25].forEach(function (d, i) { hiss(t + d, .03 + Math.random() * .03, i % 2 ? .16 : .3, "bandpass", 1500 + Math.random() * 1300, 1, ch(.06, i % 2 ? .12 : -.12)); });
      thud(t, 210, 120, .08, .2, ch(.05)); bell(82, t + .24, .7, .03, ch(.4));
    },

    slide: function (t, pan) { var o = ch(.06, pan); sine(vary(98, .015), t, .17, .1, o, .05, "triangle"); sine(vary(197, .015), t, .15, .035, o, .05); hiss(t, .1, .035, "bandpass", 700, 3, o, 0, .03); brass(t + .02, 1700, .035, o); },
    latch: function (t, pan) { var o = ch(.18, pan); thud(t, 150, 62, .2, .4, o); brass(t, 1750, .32, o); brass(t + .075, 2300, .2, o); wood(t + .076, 290, .3, o); },
    flap: function (t, pan) { var o = ch(.18, pan); thud(t, 150, 90, .18, .4, o); [.42, .56, .66].forEach(function (d, i) { wood(t + d, 255, .24 / (i + 1), o); brass(t + d, 860, .1 / (i + 1), o); }); },
    drop: function (t, pan) {
      sine(300, t, .95, .055, ch(.12, pan), .1, "triangle", 125); hiss(t, .95, .05, "bandpass", 900, 2, ch(.12, pan), 320, .12);
    },
    grip: function (t, pan) { var o = ch(.12, pan); thud(t, 130, 74, .2, .42, o); hiss(t, .16, .16, "lowpass", 700, .7, o, 0, .01, pink); brass(t + .09, 1900, .16, o); },
    slip: function (t) { rhodes(62, t, .6, .12, ch(.2)); rhodes(58, t + .14, .8, .12, ch(.2)); thud(t + .3, 140, 80, .16, .3, ch(.1)); },
    reveal: function (t, rarity) {
      if (/COLLECT|SECRET/i.test(rarity)) {
        sine(hz(39), t, 3.6, .18, ch(.1), .1); bloom([51, 58, 65, 67, 74], t, 3.6, .1, .6); chime([79, 82, 86, 87, 91, 94], t + .2, .09, 3.2, .065, .85, .65);
      } else if (/RARE/i.test(rarity)) { rhodes(51, t, 2.4, .13, ch(.4)); rhodes(58, t + .03, 2.2, .09, ch(.4)); chime([70, 75, 79, 82, 86, 91], t, .075, 2, .075, .6, .5); }
      else { rhodes(58, t, 1.6, .12, ch(.35)); chime([75, 82], t, .16, 1.8, .11, .5); }
    },

    stamp: function (t) { var o = ch(.12); thud(t, 135, 48, .26, .8, o); wood(t + .004, 290, .55, o); hiss(t + .012, .07, .42, "bandpass", 1800, .9, o); hiss(t + .15, .09, .06, "highpass", 2400, .7, o); bell(82, t + .2, 1.2, .045, ch(.5)); },
    print: function (t) {
      A.printTicks.forEach(function (at, i) { var o = ch(.05, i % 2 ? .12 : -.12), strong = [0, 4, 9, 13].indexOf(i) >= 0; brass(t + at, strong ? 1500 : 1950, strong ? .17 : .1, o); if (strong) wood(t + at, 210, .13, o); });
      hiss(t, 1.55, .025, "bandpass", 520, 2, ch(.04), 0, .05);
      hiss(t + 1.63, .2, .2, "bandpass", 1700, .8, ch(.15, .2), 4200, .09);
      [[1, .1], [2.76, .045], [5.4, .02]].forEach(function (p) { sine(hz(87) * p[0], t + 1.9, 2 / Math.sqrt(p[0]), p[1], ch(.5), .001); });
    },
    lock: function (t) { chime([75, 82, 87], t, .1, 1.8, .07, .55); [51, 58, 62, 67].forEach(function (n, i) { rhodes(n, t + .18 + i * .03, 2.8, .09, ch(.4, i / 1.5 * .5 - .5)); }); },
    scratch: function (t, speed) { // grains of foil; faster hands are brighter and louder
      var s = Math.max(.1, Math.min(1, speed || .4));
      for (var i = 0; i < 4; i++) hiss(t + i * .022 * vary(1, .4), .03, .28 + .4 * s, "bandpass", vary(2300 + 2200 * s, .2), 1.3, ch(.08, Math.random() * .4 - .2));
      hiss(t, .1, .14 + .12 * s, "bandpass", 900, 1, ch(.05), 0, .02);
    },
    foil: function (t) { bloom([51, 58, 67, 74], t, 2.8, .095, .5); chime([79, 82, 86, 91], t + .12, .07, 2.4, .07, .7, .5); },

    ignite: function (t) { hiss(t, .4, .2, "bandpass", 420, .8, ch(.15), 1100, .06, pink); brass(t, 2100, .12, ch(.1)); thud(t + .02, 110, 70, .2, .2, ch(.1)); },
    overflow: function (t) {
      sine(hz(39), t, 3.6, .2, ch(.1), .1);
      [46, 51, 58, 62, 67].forEach(function (n, i) { // brassy: soft saws through a filter that opens
        var o = ctx.createOscillator(), f = ctx.createBiquadFilter(), g = ctx.createGain(); o.type = "sawtooth"; o.frequency.value = hz(n) * vary(1, .002);
        f.type = "lowpass"; f.frequency.setValueAtTime(300, t); f.frequency.exponentialRampToValueAtTime(1900, t + .5); f.frequency.exponentialRampToValueAtTime(420, t + 2.6);
        env(g, t, .3, 2.8, .055); o.connect(f); f.connect(g); g.connect(ch(.45, i / 2 * .45 - .45)); o.start(t); o.stop(t + 2.9);
      });
      chime([75, 79, 82, 86, 87, 91, 94], t + .3, .08, 2.8, .065, .8, .6);
    },
    bonk: function (t) { var o = ch(.03); sine(vary(392), t, .13, .36, o, .001, "sine", 350); sine(vary(1010), t, .05, .16, o, .001); hiss(t, .012, .2, "bandpass", 1600, 1, o); sine(vary(277), t + .15, .17, .36, o, .001, "sine", 240); sine(vary(720), t + .15, .05, .14, o, .001); },

    whoosh: function (t) { hiss(t, .5, .28, "bandpass", 300, .7, ch(.15, -.3), 1100, .18, pink); hiss(t + .14, .4, .2, "bandpass", 700, .7, ch(.15, .3), 340, .1, pink); thud(t + .4, 120, 70, .13, .24, ch(.08)); },
    needle: function (t) { thud(t, 92, 46, .2, .5, ch(.05)); hiss(t + .1, .01, .3, "bandpass", 1500, .8, ch(.05)); hiss(t + .14, .7, .022, "bandpass", 3200, .6, ch(.05), 0, .1, pink); hiss(t + .33, .006, .16, "highpass", 1800, .7, ch(.05, .1)); },
    page: function (t) { hiss(t, .34, .4, "bandpass", 850, .7, ch(.12, -.3), 2600, .12, pink); hiss(t + .2, .16, .3, "bandpass", 2200, .7, ch(.12, .3), 900, .03, pink); thud(t + .3, 150, 95, .12, .16, ch(.08)); chime([75, 79, 86], t + .42, .1, 1.8, .06, .55); },
    puff: function (t) { hiss(t, .22, .24, "lowpass", 900, .6, ch(.08), 260, .03, pink); wood(t + .02, 230, .1, ch(.05)); },
    seal: function (t) { hiss(t, .03, .3, "bandpass", 1500, 1, ch(.1)); thud(t, 170, 90, .1, .28, ch(.1)); hiss(t + .08, .4, .1, "bandpass", 1300, .7, ch(.2), 2800, .12, pink); chime([70, 77, 82], t + .24, .11, 2.2, .06, .65); },
    star: function (t, n) { hiss(t, .05, .08, "bandpass", 700, 1, ch(.05), 0, .01, pink); bell(STEPS[Math.min(4, n || 0)], t, 1, .08, ch(.4, Math.random() * .4 - .2)); },
    secret: function (t) { // the crown jewel: a harp-like cascade ringing into the room
      sine(hz(39), t, 5, .16, ch(.15), .3);
      [51, 58, 62, 65, 67, 70, 74, 77, 79, 82, 86, 89, 91, 94].forEach(function (n, i) {
        var at = t + i * .085 + i * i * .0022, o = ch(.8, Math.sin(i * .9) * .6);
        bell(n, at, 3.4, .075, o); hiss(at, .012, .05, "bandpass", hz(n) * 2, 4, o);
      });
      bloom([51, 58, 65, 67, 74], t + 1.75, 4.2, .085, .7); chime([98, 101, 99], t + 2.1, .24, 2.6, .022, 1, .7);
    }
  };
  A.names = Object.keys(SFX);
  A.play = guard(function (name, arg) {
    if (!P.state.sound) return;
    A.unlock();
    if (!ctx) return;
    if (samples[name]) playSample(name, arg); else SFX[name](ctx.currentTime + .012, arg);
  });

  /* ---------- torch: embers and a chord that climb with the meter ---------- */
  var ember = null;
  A.emberOn = guard(function () {
    if (!P.state.sound || ember) return;
    A.unlock(); if (!ctx) return;
    var s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ch(.15), tone = ch(.4), lp = ctx.createBiquadFilter();
    g.gain.value = 0; tone.gain.value = 0;
    s.buffer = pink; s.loop = true; f.type = "bandpass"; f.frequency.value = 380; f.Q.value = .6; s.connect(f); f.connect(g); s.start();
    lp.type = "lowpass"; lp.frequency.value = 400; lp.connect(tone);
    var oscs = [51, 58, 62].map(function (n, i) { var o = ctx.createOscillator(); o.type = "triangle"; o.frequency.value = hz(n - 12); o.detune.value = i * 4 - 4; o.connect(lp); o.start(); return [o, n]; });
    ember = { s: s, f: f, g: g, tone: tone, lp: lp, oscs: oscs, pop: 0 };
  });
  A.emberTune = guard(function (p) {
    if (!ember) return;
    var t = ctx.currentTime;
    ember.g.gain.setTargetAtTime(.08 + .16 * p, t, .08); ember.f.frequency.setTargetAtTime(380 + 700 * p, t, .1);
    ember.tone.gain.setTargetAtTime(.02 + .085 * p, t, .1); ember.lp.frequency.setTargetAtTime(400 + 1500 * p * p, t, .1);
    ember.oscs.forEach(function (o) { o[0].frequency.setTargetAtTime(hz(o[1] - 12 + 12 * p), t, .08); });
    if (t > ember.pop) { ember.pop = t + .04 + Math.random() * (.22 - .14 * p); hiss(t, .012, .08 + Math.random() * .16, "bandpass", 1200 + Math.random() * 2200, 1.5, ch(.12, Math.random() - .5)); }
  });
  A.emberOff = guard(function () {
    if (!ember) return;
    var e = ember, t = ctx.currentTime; ember = null;
    e.g.gain.setTargetAtTime(0, t, .09); e.tone.gain.setTargetAtTime(0, t, .12);
    setTimeout(function () { e.s.stop(); e.oscs.forEach(function (o) { o[0].stop(); }); }, 800);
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
  var BEAT = 60 / 66, timer = null, nextBar = 0, bar = 0, songBus = null, songSend = null, crackleBus = null, localSong = null;

  function schedule() {
    if (!ctx || ctx.state !== "running") return;
    if (nextBar < ctx.currentTime) nextBar = ctx.currentTime + .08; // returned from background
    while (nextBar < ctx.currentTime + 1.2) {
      var c = CHORDS[bar % 8], t = nextBar;
      rhodes(c[0], t, BEAT * 3.4, .16, songBus, .02);
      rhodes(c[0] + 7, t + BEAT * 2.5, BEAT * 1.3, .06, songBus, .02);
      c[1].forEach(function (n, i) { // chord voices sit across the room, left to right
        var o = channel(songBus, null, 0, i * .26 - .39);
        rhodes(n, t + i * .022, BEAT * 2.6, .06, o);
        rhodes(n, t + BEAT * 2.5 + i * .014, BEAT * 1.5, .036, o);
      });
      // rest the tune on every other pass so the loop breathes
      if (bar % 16 < 8 || bar % 2) TUNE[bar % 8].forEach(function (m) { bell(m[1], t + m[0] * BEAT, 2, .042, channel(songBus, null, 0, .2)); });
      for (var i = 0; i < 12; i++) hiss(t + Math.random() * BEAT * 4, .008, .015 + Math.random() * .035, "bandpass", 1500 + Math.random() * 2500, 2, crackleBus);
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
      localSong.muted = !P.state.sound; fadeLocal(songVolume(), soft === true ? 800 : 0);
      var p = localSong.play();
      if (p && p.catch) p.catch(function () {});
      return;
    }
    synthStart(soft);
  });
  function songVolume() { return A.mode() === "soft" ? .35 : 1; }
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
    songBus.connect(dry);
    if (send) { songSend = ctx.createGain(); songSend.gain.value = .22; songBus.connect(songSend); songSend.connect(send); }
    crackleBus = ctx.createGain(); crackleBus.gain.value = P.state.crackle ? 1 : 0; crackleBus.connect(songBus);
    nextBar = ctx.currentTime + .35; bar = 0;
    clearInterval(timer); timer = setInterval(schedule, 300); schedule();
  }
  A.songStop = guard(function () {
    A.songPlaying = false;
    clearInterval(timer);
    if (localSong) { var song = localSong; fadeLocal(0, 250, function () { song.pause(); }); }
    if (songBus) {
      var bus = songBus, room = songSend; songBus = songSend = null;
      bus.gain.cancelScheduledValues(ctx.currentTime);
      bus.gain.setValueAtTime(bus.gain.value, ctx.currentTime);
      bus.gain.linearRampToValueAtTime(0, ctx.currentTime + .25);
      setTimeout(function () { bus.disconnect(); if (room) room.disconnect(); }, 320);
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
    var s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), air = ch(.06), pad = ch(.35), oscs = [];
    s.buffer = pink; s.loop = true; f.type = "bandpass"; f.frequency.value = 1300; f.Q.value = .45;
    air.gain.value = 0; pad.gain.value = 0;
    s.connect(f); f.connect(air); s.start();
    var lp = ctx.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 1300; lp.connect(pad);
    [51, 58, 62, 65, 67, 70].forEach(function (n, i) {
      [-3, 3].forEach(function (cents) {
        var o = ctx.createOscillator(), g = ctx.createGain();
        o.type = i ? "sine" : "triangle"; o.frequency.value = hz(n); o.detune.value = cents; g.gain.value = .5;
        o.connect(g); g.connect(lp); o.start(); oscs.push(o);
      });
    });
    radio = { s: s, f: f, air: air, pad: pad, oscs: oscs };
  });
  A.radioTune = guard(function (closeness) { // 0 = far, 1 = locked; an equal-power crossfade
    if (!radio) return;
    var x = closeness * Math.PI / 2, t = ctx.currentTime;
    radio.air.gain.setTargetAtTime(.32 * Math.cos(x) + .006, t, .07);
    radio.f.frequency.setTargetAtTime(1300 - 500 * closeness, t, .07);
    radio.pad.gain.setTargetAtTime(.085 * Math.sin(x) * closeness, t, .12);
  });
  A.radioOff = guard(function () {
    if (!radio) return;
    var r = radio; radio = null;
    r.air.gain.setTargetAtTime(0, ctx.currentTime, .05);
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
