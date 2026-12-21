#!/usr/bin/env python3
"""mouth.py - mouth openness per video frame, from the loudness of the voice.

  python mouth.py vo.wav -o mouth.json --fps 30

Writes a JSON list with one number (0 closed .. 1 wide open) per video frame.
The avatar reads it through src/avatars/useMouth.ts. Needs ffmpeg and numpy.
"""
import argparse
import json
import subprocess
import sys
from pathlib import Path

import numpy as np

SR = 16000


def decode(path: str) -> np.ndarray:
    cmd = ["ffmpeg", "-v", "error", "-i", path, "-ac", "1", "-ar", str(SR), "-f", "s16le", "-"]
    raw = subprocess.run(cmd, capture_output=True, check=True).stdout
    return np.frombuffer(raw, dtype=np.int16).astype(np.float32) / 32768.0


def main() -> int:
    ap = argparse.ArgumentParser(description="Voice file in, mouth.json out (one openness value per frame).")
    ap.add_argument("audio")
    ap.add_argument("-o", "--out", default="mouth.json")
    ap.add_argument("--fps", type=float, default=30.0)
    args = ap.parse_args()
    if not Path(args.audio).exists():
        print(f"Cannot find audio file: {args.audio}", file=sys.stderr)
        return 1

    x = decode(args.audio)
    n_frames = int(np.ceil(len(x) / SR * args.fps))
    win = SR / args.fps
    rms = np.zeros(n_frames, dtype=np.float32)
    for i in range(n_frames):
        a, b = int(i * win), int((i + 1) * win)
        seg = x[a:b]
        rms[i] = float(np.sqrt(np.mean(seg * seg))) if len(seg) else 0.0

    voiced = rms[rms > 0.004]
    ref = float(np.percentile(voiced, 95)) if len(voiced) else 1.0
    env = np.clip(rms / max(ref, 1e-6), 0, 1) ** 0.7
    env = np.convolve(env, [0.25, 0.5, 0.25], mode="same")  # a little smoothing
    env[env < 0.06] = 0.0
    out = [round(float(v), 3) for v in env]
    Path(args.out).write_text(json.dumps(out), encoding="utf-8")
    print(f"Wrote {len(out)} frames ({len(out) / args.fps:.1f}s) to {args.out}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
