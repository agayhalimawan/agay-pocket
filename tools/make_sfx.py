#!/usr/bin/env python3
"""Builds the sound library in assets/sfx from physical models. Nothing is sampled or downloaded.

    pip install numpy scipy           (ffmpeg with libmp3lame must be on the PATH)
    python3 tools/make_sfx.py         # render every file, then check them
    python3 tools/make_sfx.py stamp   # only sounds whose name starts with "stamp"
    python3 tools/make_sfx.py --check # only check the files on disk

How it works
  * Struck objects are banks of decaying modes (wood bar, brass plate, porcelain, celesta bar), hit by a
    contact pulse whose length sets how soft the hammer is.
  * The electric piano is a tine moving in front of a pickup; the harp is a plucked string (waveguide).
  * Paper, foil, plush, silk and fire are friction or crackle models: many tiny random contacts.
  * Files are dry. js/audio.js adds the room, the panning and small pitch changes.
  * The random seed is fixed per sound, so running this again gives the same library.
"""
import re, subprocess, sys, zlib
from pathlib import Path
import numpy as np
from scipy.signal import butter, istft, lfilter, sosfilt, stft

SR = 44100
ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "assets" / "sfx"
# Must match A.printTicks in js/audio.js: the paper moves on these beats. --check compares them.
PRINT_TICKS = [0, .09, .18, .27, .42, .51, .60, .69, .78, .93, 1.02, 1.11, 1.20, 1.35, 1.44, 1.53]
rng = np.random.default_rng(1)


def hz(midi): return 440 * 2 ** ((midi - 69) / 12)
def zeros(dur): return np.zeros(int(dur * SR))
def times(dur): return np.arange(int(dur * SR)) / SR


def add(track, sound, at=0., gain=1., pan=None):
    """Mix a sound into a track. With pan (-1..1) the track must be stereo, shape (2, n)."""
    i = int(at * SR)
    n = min(sound.shape[-1], track.shape[-1] - i)
    if n <= 0: return
    if track.ndim == 1: track[i:i + n] += gain * sound[:n]
    else:
        a = ((pan or 0) + 1) * np.pi / 4
        track[0, i:i + n] += gain * np.cos(a) * 1.2 * sound[:n]
        track[1, i:i + n] += gain * np.sin(a) * 1.2 * sound[:n]


def band(x, lo, hi, order=2):
    return sosfilt(butter(order, [lo, min(hi, SR * .47)], "band", fs=SR, output="sos"), x)
def low(x, f, order=2): return sosfilt(butter(order, f, "low", fs=SR, output="sos"), x)
def high(x, f, order=2): return sosfilt(butter(order, f, "high", fs=SR, output="sos"), x)


# ---------- excitation ----------
def contact(ms):
    """Hertz-like contact force: a short rounded push. Longer means a softer hammer."""
    n = max(2, int(ms / 1000 * SR))
    p = np.sin(np.pi * (np.arange(n) + .5) / n) ** 1.5
    return p / p.sum()


def modes(freqs, t60, amps, dur, soft_ms):
    t = times(dur)
    y = np.zeros_like(t)
    for f, d, a in zip(freqs, t60, amps):
        if f < SR * .45: y += a * np.exp(-6.91 * t / d) * np.sin(2 * np.pi * f * t + rng.uniform(0, .25))
    return np.convolve(y, contact(soft_ms))[:len(t)]


# ---------- struck objects ----------
def wood(f, dur=.22, soft=1.1, damp=1.):
    r = np.array([1, 2.57, 4.1, 5.63, 7.4, 9.3]) * (1 + rng.uniform(-.012, .012, 6))
    fr = f * r
    body = modes(fr, damp / (7 + (fr / 900) ** 1.5 * 9), [1, .42, .2, .12, .07, .04], dur, soft)
    knock = low(rng.normal(size=int(.012 * SR)), 1500) * np.hanning(int(.012 * SR))
    add(body, knock, 0, .35)
    return body


def brass(f, dur=.3, soft=.35, ring=1.):
    r = np.array([1, 1.51, 2.13, 2.92, 3.71, 4.63]) * (1 + rng.uniform(-.01, .01, 6))
    fr = f * r
    return modes(fr, ring * .2 / (1 + fr / 5200), [1, .7, .5, .32, .2, .1], dur, soft)


def porcelain(f, dur=.7):
    r = np.array([1, 1.013, 1.58, 2.41, 3.22, 4.35])
    return modes(f * r, np.array([.42, .38, .28, .2, .13, .08]), [1, .55, .45, .3, .17, .08], dur, .45)


def bell(midi, dur=1.8, soft=.9):
    """Celesta: a steel bar over a wooden box that favours the fundamental."""
    f = hz(midi) * 2 ** (rng.uniform(-2, 2) / 1200)
    life = np.clip(1.9 - (midi - 70) * .028, .7, 2.2)
    y = modes([f, f * 1.0016, f * 2.756, f * 5.404, f * 2.0], [life, life * .8, life * .22, life * .08, life * .3], [1, .3, .13, .05, .07], dur, soft)
    add(y, wood(340, .08), 0, .035)
    return y


def desk_bell(f, dur=2.2):
    return modes(f * np.array([1, 1.004, 2.76, 5.4, 8.9]), [1.9, 1.7, .8, .34, .14], [1, .5, .5, .22, .06], dur, .3)


def rhodes(midi, dur=2.4, touch=.5):
    """Tine electric piano: the pickup hears the tine off centre, so harder notes grow even harmonics."""
    t = times(dur)
    f = hz(midi)
    life = np.clip(3.4 - (midi - 48) * .05, 1., 3.6)
    swing = touch * np.exp(-3.2 * t / life) * np.sin(2 * np.pi * f * t) * (1 - np.exp(-t / .0022))
    tine = .05 * touch * np.exp(-t / .055) * np.sin(2 * np.pi * f * 6.27 * t)
    x = swing + tine
    gap = .42
    flux = 1 / (1 + ((x + gap) * 1.5) ** 2) ** 1.5
    y = np.gradient(flux) * SR / (2 * np.pi * f)
    return low(y - y.mean(), 3600) * 1.1


def harp(midi, dur=3.):
    """Plucked string: a delay loop that loses its brightness on every trip."""
    f = hz(midi)
    period = SR / f - .5
    n = int(period); frac = period - n
    pluck = low(rng.normal(size=n), 2600, 1) * np.hanning(n)
    ex = zeros(dur); ex[:n] = pluck
    ex[int(n * .3):] -= .85 * ex[:len(ex) - int(n * .3)].copy()     # plucked about a third along
    g = 10 ** (-3 / (f * np.clip(3.6 - (midi - 50) * .045, .9, 3.6)))
    a = np.zeros(n + 3); a[0] = 1
    a[n] = -g * .5 * (1 - frac); a[n + 1] = -g * .5; a[n + 2] = -g * .5 * frac
    y = high(lfilter([1], a, ex), 40)
    return y / np.abs(y).max()


# ---------- friction, air and crackle ----------
def curve(points, n):
    x, v = zip(*points)
    return np.interp(np.linspace(0, 1, n), x, v)


def air(dur, centre, width, loud):
    """Noise pushed through a moving, soft-edged band. Points are (position 0..1, value)."""
    x = rng.normal(size=int(dur * SR) + 2048)
    f, _, z = stft(x, SR, nperseg=1024, noverlap=768)
    c, w, a = (curve(p, z.shape[1]) for p in (centre, width, loud))
    octaves = np.log2(np.maximum(f, 20))[:, None] - np.log2(c)[None, :]
    _, y = istft(z * np.exp(-.5 * (octaves / w) ** 2) * a, SR, nperseg=1024, noverlap=768)
    y = y[:int(dur * SR)]
    return y / (np.abs(y).max() + 1e-9)


def crackle(dur, rate, loud, lo, hi, ring_ms=2.5, spread=1.6):
    """Many tiny contacts at random moments: fibres, foil, sugar or embers. Sizes follow a power law."""
    n = int(dur * SR)
    r = curve(rate, n) / SR
    hits = np.flatnonzero(rng.random(n) < r)
    y = np.zeros(n + 2000)
    env = curve(loud, n)
    for i in hits:
        f = np.exp(rng.uniform(np.log(lo), np.log(hi)))
        m = int(ring_ms / 1000 * SR * 5)
        t = np.arange(m) / SR
        size = env[i] * min(6., rng.pareto(spread) + .15)
        y[i:i + m] += size * rng.choice([-1, 1]) * np.exp(-t / (ring_ms / 1000)) * np.sin(2 * np.pi * f * t)
    y = y[:n]
    return y / (np.abs(y).max() + 1e-9)


def thud(f, to, dur, soft=4.):
    """A heavy, padded landing: pitch sinks as the surface gives."""
    t = times(dur)
    ph = 2 * np.pi * np.cumsum(to + (f - to) * np.exp(-t / (dur * .16))) / SR
    y = np.sin(ph) * np.exp(-6.2 * t / dur) * (1 - np.exp(-t / .0012))
    pad = low(rng.normal(size=len(t)), 420) * np.exp(-t / (dur * .12))
    return np.convolve(y + .9 * pad, contact(soft))[:len(t)]


def chord(track, notes, at, touch, gain, strum=.03, width=.55, dur=3.4):
    for i, n in enumerate(notes):
        add(track, rhodes(n, dur, touch), at + i * strum, gain, (i / max(1, len(notes) - 1) * 2 - 1) * width)


def halo(track, notes, at, dur, gain):
    """Bowed glass behind a chord: slow, nearly pure tones that drift apart."""
    t = times(dur)
    env = np.sin(np.pi * np.clip(t / dur, 0, 1)) ** 1.4
    for i, n in enumerate(notes):
        for side in (-1, 1):
            f = hz(n) * 2 ** (side * 3 / 1200)
            add(track, env * np.sin(2 * np.pi * f * t + rng.uniform(0, 6)), at, gain, side * (.3 + .1 * i))


def cascade(track, notes, at, gap, gain, voice=bell, width=.6, dur=2.2, swell=0.):
    for i, n in enumerate(notes):
        add(track, voice(n, dur), at + i * gap * (1 + swell * i) * rng.uniform(.97, 1.03), gain * rng.uniform(.88, 1.06), width * np.sin(i * 2.1))


def stereo(dur): return np.zeros((2, int(dur * SR)))


# ---------- the library ----------
LADDER = [75, 77, 79, 82, 84, 87, 89]      # E flat, no sharp corners; same as STEPS in js/audio.js
LIB = {}
def sound(name, level=-19., lo=60, hi=6000):
    """level: loudest 50 ms in dBFS. lo..hi: where the spectral centre must sit."""
    def keep(fn): LIB[name] = (fn, level, lo, hi); return fn
    return keep


for v, (body, click) in enumerate([(318, 2350), (334, 2480), (306, 2260)], 1):
    def tap(body=body, click=click):
        y = zeros(.24); add(y, wood(body), 0, .9); add(y, brass(click, .12, .3, .5), .004, .22); return y
    sound(f"tap-{v}", -23, 200, 2200)(tap)

@sound("confirm", -21, 200, 2200)
def _():
    y = zeros(1.1); add(y, wood(286), 0, .9); add(y, brass(2240, .16, .3, .6), .005, .22)
    add(y, wood(428), .075, .55); add(y, bell(75, 1.), .08, .28); return y

@sound("back", -23, 180, 1800)
def _():
    y = zeros(.3); add(y, wood(402), 0, .6); add(y, wood(284), .06, .8); return y

@sound("theme", -23, 250, 3000)
def _():
    y = zeros(.42); add(y, porcelain(1180, .3), 0, .3); add(y, wood(300), 0, .6); add(y, brass(2650, .16, .3, .6), .055, .25); add(y, wood(345), .055, .35); return y

@sound("untie", -21, 300, 5000)
def _():
    y = stereo(2.3)
    add(y, air(.62, [(0, 700), (.6, 2100), (1, 3200)], [(0, .55), (1, .7)], [(0, 0), (.35, 1), (.8, .7), (1, 0)]), 0, .5, -.35)
    add(y, air(.5, [(0, 1700), (1, 3600)], [(0, .5), (1, .6)], [(0, 0), (.4, 1), (1, 0)]), .12, .28, .4)
    add(y, crackle(.55, [(0, 60), (.5, 420), (1, 40)], [(0, .3), (.5, 1), (1, .2)], 1500, 5200, 1.2), .02, .16, 0)
    add(y, wood(296), .47, .5, 0); add(y, brass(1800, .2, .4), .47, .16, .1)      # the seal lets go
    cascade(y, [82, 87, 91], .52, .085, .2, dur=1.6)
    return y

@sound("welcome", -20, 100, 1500)
def _():
    y = stereo(2.8); chord(y, [51, 58, 65], 0, .4, .6); cascade(y, [70, 74, 77, 82], .06, .11, .34); return y

@sound("certificate", -17, 90, 1200)
def _():                                                                          # E flat major 9
    y = stereo(4.4); chord(y, [39, 51, 58, 62, 67, 72, 77], 0, .46, .5, .036, dur=4.2)
    halo(y, [63, 70, 74], .1, 4.1, .05); cascade(y, [75, 79, 82, 86, 89, 94], .4, .105, .27, dur=2.6); return y

for i in range(6):
    def pat(i=i):
        y = zeros(1.75)
        add(y, air(.26, [(0, 480), (1, 330)], [(0, .6), (1, .6)], [(0, 0), (.3, 1), (1, 0)]), 0, .3)
        add(y, crackle(.24, [(0, 300), (1, 200)], [(0, .2), (.4, 1), (1, .1)], 350, 1500, 1.8, 2.4), 0, .12)
        add(y, thud(150, 95, .16, 7), .02, .24)
        add(y, bell(LADDER[i], 1.5, 1.6), .1, .34); add(y, bell(LADDER[i + 1], 1.5, 1.6), .19, .24); return y
    sound(f"pat-{i + 1}", -22, 150, 1700)(pat)

@sound("pour", -22, 400, 4200)
def _():
    y = zeros(1.7); add(y, porcelain(1860), 0, .42); add(y, porcelain(2080), .12, .24); add(y, wood(410), 0, .3)
    t = times(.62)                                                                # bubbles rise in pitch as the cup fills
    for k in range(26):
        at = .22 + k * .021 + rng.uniform(0, .012); f = 380 + 17 * k + rng.uniform(-60, 60); m = int(.035 * SR)
        b = np.exp(-t[:m] / .008) * np.sin(2 * np.pi * (f * t[:m] + f * 4 * t[:m] ** 2)); add(y, b, at, .13)
    add(y, air(1.1, [(0, 1500), (1, 3600)], [(0, .7), (1, .8)], [(0, 0), (.3, 1), (1, 0)]), .3, .1); return y

@sound("crunch", -21, 500, 4200)
def _():
    y = zeros(.9)
    for at, g in [(0, 1.), (.07, .55), (.17, .8), (.29, .45)]:
        add(y, crackle(.075, [(0, 2600), (1, 300)], [(0, 1), (1, .1)], 900, 3800, 1.6, 1.8), at, g * .55)
        add(y, thud(260, 170, .07, 2), at, g * .3)
    add(y, bell(82, .6), .3, .06); return y

for v, f in enumerate([92, 97], 1):
    def slide(f=f):
        t = times(.2); w = np.hanning(len(t))
        motor = w * (np.sin(2 * np.pi * f * t) + .5 * np.sin(4 * np.pi * f * t + .4) + .2 * np.sin(6 * np.pi * f * t))
        y = motor * .5; add(y, band(rng.normal(size=len(t)), 500, 1500) * w, 0, .06)
        add(y, brass(1750, .08, .5, .3), .03, .05); return y
    sound(f"slide-{v}", -27, 60, 700)(slide)

@sound("latch", -20, 200, 2800)
def _():
    y = zeros(.34); add(y, brass(1720, .25, .5), 0, .5); add(y, wood(236), .003, .7); add(y, brass(2350, .16, .3, .6), .075, .26); add(y, wood(310), .076, .4); return y

@sound("drop", -23, 100, 1500)
def _():
    d = 1.05; t = times(d); f = 285 * np.exp(-t * .8); ph = 2 * np.pi * np.cumsum(f) / SR
    env = np.minimum(1, t / .09) * np.clip((d - t) / .25, 0, 1)
    y = env * (np.sin(ph) + .35 * np.sin(2 * ph) + .12 * np.sin(3 * ph)) * .3
    add(y, crackle(d, [(0, 90), (1, 45)], [(0, 1), (1, .4)], 700, 2200, 2.5, 2.5), 0, .12); return y        # chain running over the drum

@sound("grip", -20, 70, 1500)
def _():
    y = zeros(.5); add(y, thud(135, 82, .2, 5), 0, .8); add(y, brass(1480, .22, .6), .015, .25); add(y, brass(1610, .22, .6), .05, .18)
    add(y, crackle(.2, [(0, 900), (1, 100)], [(0, 1), (1, .1)], 500, 2400, 1.6, 2), .02, .16); return y

@sound("slip", -20, 100, 1200)
def _():
    y = zeros(1.2); add(y, rhodes(62, .8, .4), 0, .7); add(y, rhodes(58, 1., .4), .15, .7); add(y, thud(150, 88, .18, 6), .34, .8); return y

@sound("flap", -20, 80, 1800)
def _():                                                                          # box on the brass door, door swings, door settles
    y = zeros(1.); add(y, thud(150, 90, .18, 5), 0, .8); add(y, wood(210, .2, 2), 0, .4)
    add(y, brass(620, .4, .8, 1.6), .05, .22)
    for at, g in [(.42, .4), (.56, .2), (.66, .1)]: add(y, brass(860, .24, .7, 1.1), at, g * .5); add(y, wood(255), at, g)
    return y

@sound("reveal-1", -19, 150, 1500)
def _():
    y = stereo(2.2); chord(y, [58, 63], 0, .4, .5, dur=2.); cascade(y, [75, 82], .02, .16, .5, width=.3); return y

@sound("reveal-2", -18, 120, 1600)
def _():
    y = stereo(2.9); chord(y, [51, 58, 62], 0, .45, .55, dur=2.7); cascade(y, [70, 75, 79, 82, 86, 91], .03, .075, .36); return y

@sound("reveal-3", -16.5, 90, 1500)
def _():
    y = stereo(4.1); chord(y, [39, 51, 58, 65, 67, 74], 0, .52, .55, .034, dur=3.9); halo(y, [67, 70, 74], .1, 3.8, .06)
    cascade(y, [63, 67, 70, 74, 79, 82], .06, .06, .3, harp, dur=2.4); cascade(y, [79, 82, 86, 87, 91, 94], .3, .09, .27, dur=2.4); return y

@sound("stamp", -15.5, 55, 900)
def _():
    y = zeros(1.4); add(y, thud(128, 54, .3, 3), 0, 1.2); add(y, wood(242, .3, 1.4), .002, .8); add(y, brass(940, .3, .8), .006, .14)
    add(y, crackle(.09, [(0, 3000), (1, 200)], [(0, 1), (1, .1)], 900, 3400, 1.2, 2), .008, .25)
    add(y, air(.12, [(0, 2100), (1, 1500)], [(0, .6), (1, .6)], [(0, 0), (.2, 1), (1, 0)]), .19, .09); add(y, bell(82, 1.), .24, .12); return y

@sound("print", -22, 500, 4500)
def _():
    y = zeros(3.7)
    for i, at in enumerate(PRINT_TICKS):
        strong = i in (0, 4, 9, 13)
        for k in range(5): add(y, brass(1500 + 90 * (k % 2), .03, .3, .25), at + k * .0085, (.34 if strong else .22) * (1 - .12 * k))
        if strong: add(y, wood(205, .14, 1.6), at, .5)
        add(y, air(.05, [(0, 1100), (1, 900)], [(0, .6), (1, .6)], [(0, 0), (.3, 1), (1, 0)]), at, .05)
    add(y, crackle(.24, [(0, 900), (.7, 4200), (1, 500)], [(0, .4), (.8, 1), (1, .2)], 1300, 5200, .9, 2), 1.63, .5)
    add(y, air(.24, [(0, 1500), (1, 3800)], [(0, .6), (1, .6)], [(0, .1), (.8, 1), (1, 0)]), 1.63, .16)
    add(y, desk_bell(hz(87), 1.8), 1.9, .3); return y

@sound("lock", -19, 100, 1400)
def _():
    y = stereo(3.4); cascade(y, [75, 82, 87], 0, .1, .32, width=.4); chord(y, [51, 58, 62, 67], .2, .42, .5, dur=3.1); return y

for v in range(3):
    def scratch(v=v):
        y = zeros(.17)
        add(y, crackle(.16, [(0, 1500), (.4, 3800), (1, 900)], [(0, .3), (.35, 1), (1, 0)], 1900, 6200, .7, 2.2), 0, .55)
        add(y, air(.16, [(0, 1300 + 150 * v), (1, 1800)], [(0, .6), (1, .6)], [(0, 0), (.3, 1), (1, 0)]), 0, .3); return y
    sound(f"scratch-{v + 1}", -25, 900, 5000)(scratch)

@sound("foil", -18, 100, 1500)
def _():
    y = stereo(3.2); chord(y, [51, 58, 67, 74], 0, .42, .5, dur=3.); halo(y, [70, 74], .1, 2.9, .05); cascade(y, [79, 82, 86, 91], .12, .07, .3); return y

@sound("ignite", -21, 80, 2200)
def _():
    y = zeros(.75); add(y, brass(2050, .12, .3, .5), 0, .22)
    add(y, air(.6, [(0, 250), (.25, 620), (1, 300)], [(0, .8), (1, .7)], [(0, 0), (.16, 1), (1, 0)]), .03, .6)
    add(y, crackle(.6, [(0, 20), (.3, 90), (1, 30)], [(0, .3), (.4, 1), (1, .3)], 900, 3600, 1.5, 1.4), .06, .22); return y

@sound("overflow", -16.5, 90, 1500)
def _():                                                                          # warm brass section, then sparks of celesta
    d = 3.6; y = stereo(d); t = times(3.2)
    for i, n in enumerate([39, 46, 51, 58, 62, 67]):
        f = hz(n) * 2 ** (rng.uniform(-4, 4) / 1200); b = np.minimum(1, t / .32) * np.exp(-np.maximum(0, t - .5) * 1.25)
        x = sum(np.sin(2 * np.pi * f * k * t * (1 + .0006 * np.sin(2 * np.pi * 4.6 * t))) * b ** (1 + .5 * k) / k ** .9 for k in range(1, 9))
        add(y, x, 0, .11, i / 5 * 1.1 - .55)
    cascade(y, [75, 79, 82, 86, 87, 91, 94], .3, .08, .27, dur=2.6); return y

@sound("bonk", -16.5, 150, 900)
def _():
    y = zeros(.5); add(y, wood(392, .22, 1.6, 1.3), 0, .9); add(y, wood(277, .3, 1.8, 1.4), .15, 1.); return y

@sound("whoosh", -21, 150, 1800)
def _():
    y = zeros(.68); n = int(.52 * SR)
    a = air(.52, [(0, 300), (.45, 900), (1, 380)], [(0, .7), (1, .7)], [(0, 0), (.4, 1), (1, 0)])
    add(y, a * (1 + .35 * np.sin(2 * np.pi * np.cumsum(np.linspace(18, 34, n)) / SR)), 0, .5)     # card flutter
    add(y, thud(135, 84, .14, 5), .43, .42); return y

@sound("needle", -21, 45, 1600)
def _():
    y = zeros(1.2); add(y, thud(88, 48, .24, 3), 0, .9); add(y, wood(190, .16, 2), .002, .35); add(y, wood(1250, .03, .4), .11, .3)
    add(y, crackle(1.05, [(0, 28), (1, 14)], [(0, 1), (.8, .6), (1, 0)], 1200, 4200, .5, 1.5), .13, .28)
    add(y, air(1.05, [(0, 2600), (1, 2600)], [(0, .9), (1, .9)], [(0, 0), (.1, 1), (.8, .7), (1, 0)]), .13, .03); return y

@sound("page", -21, 200, 3200)
def _():
    y = zeros(2.); add(y, air(.36, [(0, 700), (.6, 1900), (1, 1100)], [(0, .7), (1, .7)], [(0, 0), (.55, 1), (1, 0)]), 0, .42)
    add(y, crackle(.36, [(0, 300), (.6, 1500), (1, 200)], [(0, .3), (.6, 1), (1, .2)], 900, 3800, 1.1, 2), 0, .24)
    add(y, thud(155, 100, .13, 6), .33, .34); cascade(y, [75, 79, 86], .45, .1, .2, dur=1.4); return y

@sound("puff", -24, 90, 2000)
def _():
    y = zeros(.34); add(y, air(.26, [(0, 900), (1, 320)], [(0, .8), (1, .7)], [(0, 0), (.14, 1), (1, 0)]), 0, .5)
    add(y, crackle(.12, [(0, 900), (1, 100)], [(0, 1), (1, 0)], 800, 2600, 1.2, 2.2), 0, .16); add(y, thud(140, 95, .12, 7), .02, .2); return y

@sound("seal", -20, 150, 2400)
def _():                                                                          # wax snaps, paper opens, small chime
    y = zeros(2.2); add(y, crackle(.05, [(0, 4000), (1, 300)], [(0, 1), (1, .1)], 900, 3200, 1.4, 1.6), 0, .5); add(y, wood(420, .1, .5, .6), 0, .6); add(y, thud(170, 100, .11, 3), 0, .3)
    add(y, air(.4, [(0, 1100), (1, 2400)], [(0, .7), (1, .7)], [(0, 0), (.5, 1), (1, 0)]), .1, .16)
    cascade(y, [70, 77, 82], .27, .11, .22, dur=1.8); return y

@sound("star", -23, 250, 1800)
def _():
    y = zeros(1.4); add(y, crackle(.06, [(0, 900), (1, 200)], [(0, 1), (1, 0)], 400, 1600, 1.6, 2.4), 0, .1); add(y, bell(75, 1.3, 1.4), .004, .5); return y

@sound("secret", -16.5, 90, 1500)
def _():                                                                          # harp climbs, celesta answers, the room fills
    y = stereo(6.); run = [51, 58, 62, 65, 67, 70, 74, 77, 79, 82, 86, 89, 91, 94]
    cascade(y, run, 0, .085, .42, harp, dur=3.6, swell=.026); cascade(y, run[7:], .85, .11, .15, dur=2.4)
    chord(y, [39, 51, 58, 65, 67, 74], 1.75, .44, .5, .04, dur=4.); halo(y, [67, 70, 74, 79], 1.5, 4.2, .055)
    cascade(y, [98, 101, 99], 2.3, .24, .07, dur=1.6); return y


# ---------- finishing and checks ----------
def loudest(x, ms=50):
    m = np.mean(np.atleast_2d(x) ** 2, axis=0); w = int(ms / 1000 * SR)
    c = np.concatenate([[0], np.cumsum(m)])
    return 10 * np.log10(max(1e-12, (c[w:] - c[:-w]).max() / w))


def finish(x, level):
    x = high(np.atleast_2d(x), 32)
    x = .55 * x + .45 * low(x, 8200, 1)                                            # soft top, no hiss
    x *= 10 ** ((level - loudest(x)) / 20)
    x = np.tanh(x * 1.1) / 1.1
    n = int(.03 * SR); x[:, -n:] *= np.linspace(1, 0, n) ** 2
    peak = np.abs(x).max()
    return x * min(1, .8 / peak)


def decode(path):
    ch = int(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "stream=channels", "-of", "csv=p=0", str(path)], capture_output=True, check=True, text=True).stdout)
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", str(path), "-f", "f32le", "-ar", str(SR), "-"], capture_output=True, check=True).stdout
    return np.frombuffer(raw, "<f4").reshape(-1, ch).T.astype(float)


def pitch_near(x, f):
    """Loudest partial within a semitone of f."""
    m = x.mean(0)[int(.3 * SR):int(1.2 * SR)]; n = 1 << 18
    s = np.abs(np.fft.rfft(m * np.hanning(len(m)), n)); fr = np.fft.rfftfreq(n, 1 / SR); k = (fr > f / 1.06) & (fr < f * 1.06)
    return fr[k][s[k].argmax()], s[k].max() / s.max()


def check(names):
    bad, total = [], 0
    js = (ROOT / "js/audio.js").read_text()
    m = re.search(r"A\.printTicks = \[([^\]]*)\]", js)
    if not m or [float(v) for v in m[1].split(",")] != PRINT_TICKS: bad.append("PRINT_TICKS differs from A.printTicks in js/audio.js")
    for name in names:
        _, level, lo, hi = LIB[name]; path = OUT / f"{name}.mp3"
        if not path.exists(): bad.append(f"{name}: missing"); continue
        x = decode(path); total += path.stat().st_size; e = []
        peak = np.abs(x).max(); loud = loudest(x)
        if not np.isfinite(x).all(): e.append("not finite")
        if peak > .92: e.append(f"peak {peak:.2f}")
        if abs(loud - level) > 1.8: e.append(f"loudness {loud:.1f}, wanted {level}")
        if abs(x.mean()) > .002: e.append("DC offset")
        first = np.flatnonzero(np.abs(x).max(0) > .1 * peak)[0] / SR
        if first > .16: e.append(f"starts late {first:.3f}s")
        if np.abs(x[:, -400:]).max() > .012: e.append("ends with a click")
        s = (np.abs(np.fft.rfft(x)) ** 2).sum(0); fr = np.fft.rfftfreq(x.shape[1], 1 / SR); k = fr > 30
        centre = np.exp((s[k] * np.log(fr[k])).sum() / s[k].sum()); harsh = s[fr > 7000].sum() / s.sum()
        if not lo <= centre <= hi: e.append(f"centre {centre:.0f} Hz, wanted {lo}..{hi}")
        if harsh > .06: e.append(f"harsh {harsh:.2f}")
        note = 75 if name == "star" else LADDER[int(name[4:]) - 1] if name.startswith("pat-") else 0
        if note:
            f, share = pitch_near(x, hz(note)); cents = 1200 * np.log2(f / hz(note))
            if abs(cents) > 12: e.append(f"out of tune {cents:.0f} cents")
        print(f"{name:13s} {x.shape[1] / SR:5.2f}s  peak {peak:.2f}  {loud:6.1f} dB  centre {centre:5.0f} Hz  above 7k {harsh:.3f}  {'  <- ' + '; '.join(e) if e else ''}")
        bad += [f"{name}: {m}" for m in e]
    print(f"{len(names)} sounds, {total / 1024:.0f} KB:", "ALL PASS" if not bad else "FAIL\n  " + "\n  ".join(bad))
    return not bad


if __name__ == "__main__":
    want = [a for a in sys.argv[1:] if not a.startswith("--")]
    names = [n for n in LIB if not want or any(n.startswith(w) for w in want)]
    if "--check" not in sys.argv:
        OUT.mkdir(parents=True, exist_ok=True)
        for name in names:
            rng = np.random.default_rng(zlib.crc32(name.encode()))
            fn, level, _, _ = LIB[name]
            pcm = finish(fn(), level)
            subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", str(pcm.shape[0]), "-i", "-", "-c:a", "libmp3lame", "-q:a", "4",
                            "-map_metadata", "-1", str(OUT / f"{name}.mp3")], input=pcm.T.astype("<f4").tobytes(), check=True)
    sys.exit(0 if check(names) else 1)
