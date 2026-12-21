#!/usr/bin/env python3
"""demo-assets.py - makes the demo's placeholder voice (a rhythmic hum), word timings and mouth data.

No dependencies. Run from the kit folder:  python3 tools/demo-assets.py
Writes public/reels/demo/{vo.wav, captions.words.json, mouth.json}.
Replace them with a real voice any time (see README: Voice).
"""
import json
import math
import re
import struct
import wave
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "public" / "reels" / "demo"
OUT.mkdir(parents=True, exist_ok=True)

FPS, SR = 30, 44100
TEXT = (ROOT / "projects" / "demo" / "captions.txt").read_text(encoding="utf-8").split()
LEAD, END_AT, TAIL = 0.25, 14.2, 0.8  # silence at start, last word ends here, silence at end


def pause_after(w: str) -> float:
    if re.search(r"[.!?]$", w):
        return 0.42
    if re.search(r"[:,]$", w):
        return 0.22
    return 0.0


weights = [len(re.sub(r"\W", "", w)) + 1.5 for w in TEXT]
pauses = [pause_after(w) for w in TEXT[:-1]] + [0.0]
speech = END_AT - LEAD - sum(pauses)
per_unit = speech / sum(weights)

words, t = [], LEAD
for w, wt, p in zip(TEXT, weights, pauses):
    d = wt * per_unit
    words.append({"word": w, "start": round(t, 3), "end": round(t + d * 0.92, 3)})
    t += d + p
total = words[-1]["end"] + TAIL

# hum: a few harmonics, pitch moves a little per word, soft attack and release inside each word
n = int(total * SR)
samples = [0.0] * n
for i, w in enumerate(words):
    f0 = 118 + 22 * math.sin(i * 1.7)
    a, b = int(w["start"] * SR), int(w["end"] * SR)
    for k in range(a, min(b, n)):
        u = (k - a) / max(1, b - a)
        env = min(1.0, u / 0.12, (1 - u) / 0.2) * (0.75 + 0.25 * math.sin(u * math.pi * 3))
        ph = 2 * math.pi * f0 * (k / SR)
        samples[k] = 0.30 * env * (math.sin(ph) + 0.5 * math.sin(2 * ph) + 0.25 * math.sin(3 * ph)) / 1.75

with wave.open(str(OUT / "vo.wav"), "wb") as f:
    f.setnchannels(1)
    f.setsampwidth(2)
    f.setframerate(SR)
    f.writeframes(b"".join(struct.pack("<h", int(max(-1, min(1, v)) * 32767)) for v in samples))

# mouth: loudness per video frame
frames = int(math.ceil(total * FPS))
mouth = []
for fr in range(frames):
    a, b = int(fr / FPS * SR), min(n, int((fr + 1) / FPS * SR))
    seg = samples[a:b]
    rms = math.sqrt(sum(v * v for v in seg) / len(seg)) if seg else 0.0
    mouth.append(rms)
peak = max(mouth) or 1.0
mouth = [round(min(1.0, v / peak) ** 0.7, 3) if v / peak > 0.06 else 0.0 for v in mouth]

(OUT / "captions.words.json").write_text(json.dumps(words, ensure_ascii=False, indent=2), encoding="utf-8")
(OUT / "mouth.json").write_text(json.dumps(mouth), encoding="utf-8")
print(f"{len(words)} words, {total:.1f}s, {frames} frames -> {OUT}")
