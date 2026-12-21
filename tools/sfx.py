#!/usr/bin/env python3
"""sfx.py - synthesises a sound-effects track for a story reel (no downloads, no licences).

  python tools/sfx.py src/reels/lustig/story.en.json public/reels/lustig/captions.words.json -o public/reels/lustig/sfx.wav --seconds 56.6

Reads `cuts`, `a` and `sfx` from the story json, finds each anchor word in the word list, and puts
a whoosh on every cut, a pop on every headline, plus the named effects (thud, cash, siren, ...).
The voice stays in its own file; Remotion plays both. Needs numpy.
"""
import argparse, json, sys, unicodedata
from pathlib import Path
import numpy as np

SR = 44100
rng = np.random.default_rng(7)

def clean(s: str) -> str:
    s = unicodedata.normalize("NFC", s).lower()
    return "".join(ch for ch in s if unicodedata.category(ch)[0] in "LMN")

def find(words, token, occ):
    n = 0
    for w in words:
        if clean(w["word"]) == clean(token):
            if n == occ: return w["start"]
            n += 1
    raise SystemExit(f'anchor not found: "{token}" (occurrence {occ}). Check the story json against captions.txt.')

def env(n, a=0.005, d=0.3):
    t = np.arange(n) / SR
    return np.minimum(1, t / a) * np.exp(-t / d)

def lowpass(x, k):
    y = np.zeros_like(x); acc = 0.0
    for i in range(len(x)):
        acc += k * (x[i] - acc); y[i] = acc
    return y

def tone(f0, f1, dur, shape="sin"):
    n = int(dur * SR); f = np.linspace(f0, f1, n); ph = np.cumsum(2 * np.pi * f / SR)
    return np.sign(np.sin(ph)) * 0.6 if shape == "sq" else np.sin(ph)

def whoosh():
    n = int(0.32 * SR); x = rng.standard_normal(n)
    out = np.zeros(n)
    for k, lo in ((0.04, 0.35), (0.14, 0.4), (0.4, 0.25)):
        out += lowpass(x, k) * lo
    t = np.linspace(0, 1, n); return out * np.sin(np.pi * t) ** 1.6 * 0.5
def pop(): n = int(0.09 * SR); return tone(520, 180, 0.09) * env(n, 0.002, 0.035) * 0.6
def thud():
    n = int(0.6 * SR); return (tone(95, 38, 0.6) * env(n, 0.002, 0.22) + lowpass(rng.standard_normal(n), 0.3) * env(n, 0.001, 0.05) * 0.8) * 0.9
def stamp():
    n = int(0.5 * SR); return thud()[:n] * 1.0 + (rng.standard_normal(n) * env(n, 0.0005, 0.012) * 0.5)
def cash():
    out = np.zeros(int(1.0 * SR))
    for i, (d, f) in enumerate(((0.0, 1760), (0.11, 2349), (0.22, 2637), (0.4, 1319))):
        a = int(d * SR); n = int(0.55 * SR)
        s = (np.sin(2 * np.pi * f * np.arange(n) / SR) + 0.4 * np.sin(2 * np.pi * f * 2.01 * np.arange(n) / SR)) * env(n, 0.001, 0.16) * 0.35
        out[a:a + n] += s
    return out
def boing():
    n = int(0.55 * SR); t = np.arange(n) / SR
    f = 260 + 380 * np.exp(-t * 5) * np.cos(2 * np.pi * 9 * t); ph = np.cumsum(2 * np.pi * f / SR)
    return np.sin(ph) * env(n, 0.003, 0.3) * 0.5
def bulb(): n = int(0.4 * SR); return tone(700, 2100, 0.4) * env(n, 0.002, 0.18) * 0.45
def gasp():
    n = int(0.42 * SR); x = lowpass(rng.standard_normal(n), 0.5) - lowpass(rng.standard_normal(n), 0.05)
    t = np.linspace(0, 1, n); return x * (t ** 0.7) * np.exp(-3 * t) * 1.3
def fall():
    n = int(0.7 * SR); t = thud()[:n]
    for d in (0.0, 0.18, 0.3):
        a = int(d * SR); m = min(n - a, int(0.15 * SR)); t[a:a + m] += (rng.standard_normal(m) * env(m, 0.001, 0.03) * 0.5)
    return t
def horn(): n = int(0.9 * SR); return (tone(196, 196, 0.9, "sq") + 0.6 * tone(247, 247, 0.9, "sq")) * env(n, 0.03, 0.5) * 0.35
def sad():
    out = np.zeros(int(1.8 * SR))
    for d, f0, f1, du in ((0.0, 311, 294, 0.38), (0.4, 294, 277, 0.38), (0.8, 277, 262, 0.38), (1.2, 262, 196, 0.5)):
        a = int(d * SR); n = int(du * SR)
        vib = 1 + 0.03 * np.sin(2 * np.pi * 6 * np.arange(n) / SR)
        f = np.linspace(f0, f1, n) * vib; s = np.sign(np.sin(np.cumsum(2 * np.pi * f / SR))) * 0.5 + 0.5 * np.sin(np.cumsum(2 * np.pi * f / SR))
        out[a:a + n] += s * env(n, 0.02, 0.35) * 0.3
    return out
def siren():
    n = int(2.2 * SR); t = np.arange(n) / SR
    f = 800 + 250 * np.sign(np.sin(2 * np.pi * 1.6 * t)); ph = np.cumsum(2 * np.pi * f / SR)
    return (np.sign(np.sin(ph)) * 0.5 + np.sin(ph) * 0.5) * np.minimum(1, t / 0.05) * np.minimum(1, (2.2 - t) / 0.4) * 0.22
def sting():
    n = int(0.9 * SR); t = np.arange(n) / SR; out = np.zeros(n)
    for f in (65, 98, 131, 196): out += np.sign(np.sin(2 * np.pi * f * t)) * 0.18 + np.sin(2 * np.pi * f * t) * 0.18
    return out * env(n, 0.004, 0.4) + rng.standard_normal(n) * env(n, 0.0005, 0.04) * 0.4

def clang():
    n = int(0.7 * SR); t = np.arange(n) / SR
    return sum(np.sin(2 * np.pi * f * t) * a for f, a in ((880, 0.5), (1480, 0.35), (2330, 0.25))) * env(n, 0.0008, 0.2) * 0.6 + rng.standard_normal(n) * env(n, 0.0005, 0.01) * 0.4
def snap():
    n = int(0.12 * SR); return rng.standard_normal(n) * env(n, 0.0004, 0.012) * 0.9

FX = dict(clang=clang, snap=snap, whoosh=whoosh, pop=pop, thud=thud, stamp=stamp, cash=cash, boing=boing, bulb=bulb, gasp=gasp, fall=fall, horn=horn, sad=sad, siren=siren, sting=sting)
GAIN = dict(clang=0.7, snap=0.8, whoosh=0.55, pop=0.5, thud=0.9, stamp=0.95, cash=0.7, boing=0.7, bulb=0.7, gasp=0.55, fall=0.9, horn=0.6, sad=0.7, siren=0.6, sting=0.8)

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("story"); ap.add_argument("words"); ap.add_argument("-o", "--out", required=True); ap.add_argument("--seconds", type=float, required=True)
    a = ap.parse_args()
    cfg = json.loads(Path(a.story).read_text(encoding="utf-8")); words = json.loads(Path(a.words).read_text(encoding="utf-8"))
    cut_t = [0.0 if c is None else find(words, c[0], c[1]) for c in cfg["cuts"]]
    if any(b < a_ for a_, b in zip(cut_t, cut_t[1:])): raise SystemExit("cuts are not in time order: " + str([round(x, 2) for x in cut_t]))
    cues = []
    for i, t in enumerate(cut_t):
        cues.append(("whoosh", max(0.0, t - 0.04))); cues.append(("pop", t + 0.12))
    for e in cfg.get("sfx", []):
        if "cut" in e:
            t = cut_t[e["cut"]]
            if "frac" in e:
                nxt = cut_t[e["cut"] + 1] if e["cut"] + 1 < len(cut_t) else a.seconds
                t += e["frac"] * (nxt - t)
        else:
            t = find(words, *cfg["a"][e["a"]])
        cues.append((e["t"], t + e.get("dt", 0.0)))
    out = np.zeros(int(a.seconds * SR) + SR)
    for name, t in cues:
        s = FX[name]() * GAIN[name]; i0 = int(max(0, t) * SR); out[i0:i0 + len(s)] += s[:max(0, len(out) - i0)]
    out = np.tanh(out * 0.9)[:int(a.seconds * SR)]
    pcm = (out * 32000).astype(np.int16)
    import wave
    with wave.open(a.out, "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes())
    print(f"{len(cues)} sound cues, {len(cut_t)} shots, cuts at: " + ", ".join(f"{x:.1f}" for x in cut_t))

if __name__ == "__main__":
    main()
