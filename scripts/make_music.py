#!/usr/bin/env python3
"""Synthesize a short, royalty-free house loop for data / recap videos (e.g. a year-in-review video).

Everything is generated from code (like make_sfx.py), so there are no licensing questions.
Four-on-the-floor kick, claps, hats, offbeat bass and syncopated chord plucks over
Am – F – C – G. An optional breakdown drops the drums and builds a riser into a final hit.
Scene cuts placed on multiples of one beat (0.5 s at 120 BPM) land on the music.

    python3 scripts/make_music.py projects/<p>/assets/music.wav --duration 28.5 \
        --break-start 23 --break-end 25.5 --end-hit 25.5

Output: 48 kHz, 16-bit stereo WAV.
"""
import argparse
import wave

import numpy as np

SR = 48000
rng = np.random.default_rng(11)

# Am – F – C – G (one chord per bar): chord tones (Hz) and bass roots
CHORDS = [
    ([220.00, 261.63, 329.63, 440.00], 55.00),
    ([174.61, 220.00, 261.63, 349.23], 43.65),
    ([261.63, 329.63, 392.00, 523.25], 65.41),
    ([196.00, 246.94, 293.66, 392.00], 49.00),
]
PLUCK_STEPS = [0, 3, 6, 8, 11, 14]  # 16th-note positions in a bar


def additive(freq: float, n: int, harmonics: int, decay: float, bright_decay: float, soft: float = 1.0) -> np.ndarray:
    """Saw-like tone from harmonics; upper harmonics die faster (a pluck), `soft` < 1 tames the top."""
    t = np.arange(n) / SR
    out = np.zeros(n)
    for h in range(1, harmonics + 1):
        f = freq * h
        if f > SR / 2.2:
            break
        out += np.sin(2 * np.pi * f * t) / h * (soft ** (h - 1)) * np.exp(-t * (1 / decay + (h - 1) / bright_decay))
    return out


def place(buf: np.ndarray, sig: np.ndarray, at: float, gain: float = 1.0) -> None:
    i = int(at * SR)
    if i >= len(buf):
        return
    j = min(len(buf), i + len(sig))
    buf[i:j] += sig[: j - i] * gain


def kick() -> np.ndarray:
    t = np.arange(int(0.45 * SR)) / SR
    f = 48 + 110 * np.exp(-t * 28)
    ph = 2 * np.pi * np.cumsum(f) / SR
    return np.sin(ph) * np.exp(-t * 7.5) + 0.25 * np.sin(ph) * np.exp(-t * 60)


def noise_hit(length: float, decay: float, hp: int = 1) -> np.ndarray:
    n = int(length * SR)
    x = rng.standard_normal(n)
    for _ in range(hp):  # crude highpass: first difference
        x = np.diff(x, prepend=0)
    return x * np.exp(-np.arange(n) / SR / decay)


def clap() -> np.ndarray:
    out = np.zeros(int(0.25 * SR))
    for k, d in enumerate([0, 0.011, 0.022]):
        place(out, noise_hit(0.2, 0.012 if k < 2 else 0.07, hp=1), d, 0.6)
    return out


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("out")
    ap.add_argument("--bpm", type=float, default=120)
    ap.add_argument("--duration", type=float, default=28.5)
    ap.add_argument("--drums-in", type=float, default=2.0, help="kick starts here (s); before it only plucks + hats")
    ap.add_argument("--break-start", type=float, default=None, help="drums drop out here (s)")
    ap.add_argument("--break-end", type=float, default=None, help="riser ends here (s)")
    ap.add_argument("--end-hit", type=float, default=None, help="final impact + ring-out from here (s); music stops after it")
    a = ap.parse_args()

    beat = 60 / a.bpm
    step = beat / 4
    bar = beat * 4
    n = int((a.duration + 0.5) * SR)
    drums = np.zeros(n)
    bass = np.zeros(n)
    keys = np.zeros(n)
    fx = np.zeros(n)
    duck = np.ones(n)

    K, C = kick(), clap()
    hat_c, hat_o = noise_hit(0.05, 0.012, hp=2), noise_hit(0.25, 0.06, hp=2)
    in_break = lambda t: a.break_start is not None and a.break_start <= t < (a.break_end or a.duration)
    stop = a.end_hit if a.end_hit is not None else a.duration

    total_steps = int(stop / step) + 1
    for s in range(total_steps):
        t = s * step
        if t >= stop:
            break
        b = int(t // bar)
        pos = s % 16
        tones, root = CHORDS[b % 4]
        brk = in_break(t)
        if not brk:
            if pos % 4 == 0 and t >= a.drums_in:
                place(drums, K, t, 1.0)
                d = np.ones(int(0.32 * SR))
                d[: len(d)] = 1 - 0.65 * np.exp(-np.arange(len(d)) / SR / 0.09)
                i = int(t * SR)
                duck[i : i + len(d)] = np.minimum(duck[i : i + len(d)], d[: max(0, min(len(d), n - i))])
            if pos in (4, 12) and t >= a.drums_in:
                place(drums, C, t, 0.55)
            if pos % 4 == 2:
                place(drums, hat_o, t, 0.09 if t >= a.drums_in else 0.06)
            elif pos % 2 == 1:
                place(drums, hat_c, t, 0.06)
            if pos % 4 == 2 and t >= a.drums_in:  # offbeat bass
                place(bass, additive(root * 2, int(beat * 0.45 * SR), 8, 0.22, 0.05), t, 0.55)
        if pos in PLUCK_STEPS:
            for f in tones:
                place(keys, additive(f, int(0.5 * SR), 14, 0.35 if not brk else 0.9, 0.07, 0.92), t, 0.11)
        if not brk and b >= 4 and pos % 2 == 0:  # bell arpeggio for lift in the second half
            f = tones[(s // 2) % len(tones)] * 2
            place(keys, additive(f, int(0.3 * SR), 3, 0.18, 0.05, 0.5), t, 0.05)

    # breakdown: sustained pad + rising noise sweep + snare roll into the hit
    if a.break_start is not None:
        bs, be = a.break_start, a.break_end or stop
        tones, _ = CHORDS[int(bs // bar) % 4]
        pad_n = int((be - bs) * SR)
        env = np.minimum(1, np.arange(pad_n) / SR / 0.4)
        pad = sum(additive(f, pad_n, 6, 50, 4, 0.7) for f in tones) * env
        place(keys, pad, bs, 0.07)
        rn = int((be - bs) * SR)
        tt = np.arange(rn) / SR
        sweep = np.diff(rng.standard_normal(rn), prepend=0) * (tt / tt[-1]) ** 2
        tone = np.sin(2 * np.pi * np.cumsum(300 + 1500 * (tt / tt[-1]) ** 2) / SR) * (tt / tt[-1]) ** 3
        place(fx, sweep * 0.25 + tone * 0.12, bs)
        roll_start = be - 1.0
        k = 0
        while roll_start + k * step / 2 < be:  # 32nd snare roll over the last second
            tr = roll_start + k * step / 2
            place(fx, noise_hit(0.08, 0.03, hp=1), tr, 0.1 + 0.35 * ((tr - roll_start) / 1.0))
            k += 1

    if a.end_hit is not None:
        h = a.end_hit
        tones, root = CHORDS[0]
        place(drums, K, h, 1.1)
        place(drums, noise_hit(1.5, 0.5, hp=2), h, 0.18)  # crash
        ring = int((a.duration + 0.5 - h) * SR)
        place(keys, sum(additive(f, ring, 12, 1.2, 0.3, 0.9) for f in tones), h, 0.12)
        place(bass, additive(root, ring, 6, 0.9, 0.2), h, 0.6)

    mix = drums * 0.9 + (bass + keys) * duck + fx
    # gentle stereo: keys/hats slightly wide via a short Haas delay on the right channel
    wide = np.roll(keys * duck, int(0.012 * SR)) * 0.5
    left = mix
    right = mix - keys * duck * 0.5 + wide
    st = np.stack([left, right], axis=1)[: int(a.duration * SR)]
    fade = int(0.25 * SR)
    st[-fade:] *= np.linspace(1, 0, fade)[:, None]
    st = np.tanh(st * 1.2) / np.tanh(1.2)
    st = st / np.max(np.abs(st)) * 0.89
    with wave.open(a.out, "wb") as w:
        w.setnchannels(2)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes((st * 32767).astype("<i2").tobytes())
    print(f"→ {a.out} ({a.duration:.2f} s, {a.bpm:g} BPM)")


if __name__ == "__main__":
    main()
