#!/usr/bin/env python3
"""estimate.py - word times WITHOUT Whisper (good to about +-0.15 s; use `npm run sync` when you can).

  python estimate.py vo.wav captions.txt -o captions.words.json

1. every word gets a share of the speech by its length, plus a pause after punctuation
2. each sentence boundary is moved to the deepest loudness dip near where it should be
3. every word boundary is moved to the nearest loudness dip
Needs ffmpeg and numpy.
"""
import argparse, json, re, subprocess, sys, unicodedata
from pathlib import Path
import numpy as np

SR = 16000
HOP = 0.01

def letters(w: str) -> int:
    return max(1, sum(1 for ch in unicodedata.normalize("NFC", w) if unicodedata.category(ch)[0] in "LN"))

def pause_for(w: str) -> float:
    if re.search(r"(\.\.\.|…)$", w): return 0.55
    if re.search(r"[.!?।]$", w): return 0.42
    if re.search(r"[:;]$", w): return 0.3
    if re.search(r",$", w): return 0.16
    return 0.0

def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("audio"); ap.add_argument("captions"); ap.add_argument("-o", "--out", required=True)
    a = ap.parse_args()
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", a.audio, "-ac", "1", "-ar", str(SR), "-f", "s16le", "-"], capture_output=True, check=True).stdout
    x = np.frombuffer(raw, dtype=np.int16).astype(np.float32) / 32768.0
    hop = int(SR * HOP)
    n = len(x) // hop
    rms = np.sqrt(np.mean(x[: n * hop].reshape(n, hop) ** 2, axis=1)) + 1e-6
    db = 20 * np.log10(rms)
    k = np.ones(5) / 5
    sm = np.convolve(db, k, mode="same")                       # ~50 ms smoothing
    voiced = db > (db.max() - 38)
    idx = np.where(voiced)[0]
    if len(idx) == 0:
        print("No speech found", file=sys.stderr); return 1
    t0, t1 = idx[0] * HOP, (idx[-1] + 1) * HOP

    words = Path(a.captions).read_text(encoding="utf-8").split()
    wt = np.array([letters(w) + 1.2 for w in words], dtype=float)
    ps = np.array([pause_for(w) for w in words])
    ps[-1] = 0
    total_pause = ps.sum()
    speech = (t1 - t0)
    scale = (speech - total_pause) / wt.sum()
    # expected start/end of each word from the proportional model
    st, en, cur = [], [], t0
    for w, q, p in zip(words, wt, ps):
        st.append(cur); cur += q * scale; en.append(cur); cur += p
    st, en = np.array(st), np.array(en)

    def dip(center: float, half: float, prefer_low=True) -> float:
        lo, hi = max(0, int((center - half) / HOP)), min(n - 1, int((center + half) / HOP))
        if hi <= lo: return center
        seg = sm[lo:hi + 1] + 0.004 * np.abs(np.arange(lo, hi + 1) * HOP - center) * 100  # tiny pull toward the expected time
        return (lo + int(np.argmin(seg))) * HOP

    # 2. sentence boundaries (pause >= 0.3 s) -> deepest dip nearby, kept in order
    shift = np.zeros(len(words))   # how far each word boundary moved
    last = t0
    bounds = {}
    for i, p in enumerate(ps[:-1]):
        if p >= 0.3:
            c = en[i] + p / 2
            b = dip(c, 0.9)
            b = max(b, last + 0.2)
            bounds[i] = b; last = b
    # re-anchor the proportional model between boundaries
    out = [None] * len(words)
    seg_start_idx, seg_t0 = 0, t0
    cuts = sorted(bounds)
    for ci in cuts + [len(words) - 1]:
        last_seg = ci == len(words) - 1
        seg_t1 = t1 if last_seg else bounds[ci] - ps[ci] / 2
        seg_t1 = max(seg_t1, seg_t0 + 0.1)
        idxs = list(range(seg_start_idx, ci + 1))
        w_ = wt[idxs]; inner_p = ps[idxs[:-1]]
        sc = (seg_t1 - seg_t0 - inner_p.sum()) / w_.sum()
        c = seg_t0
        for j, wi in enumerate(idxs):
            s = c; e = c + w_[j] * sc
            out[wi] = [s, e]
            c = e + (ps[wi] if j < len(idxs) - 1 else 0)
        seg_start_idx = ci + 1
        seg_t0 = (bounds[ci] + ps[ci] / 2) if not last_seg else seg_t1
    # 3. snap inner word boundaries to the nearest loudness dip (small window)
    for i in range(len(words) - 1):
        if ps[i] >= 0.3: continue
        gap_mid = (out[i][1] + out[i + 1][0]) / 2
        half = min(0.12, 0.35 * min(out[i][1] - out[i][0], out[i + 1][1] - out[i + 1][0]))
        b = dip(gap_mid, half)
        g = max(0.0, ps[i]) / 2
        e_new, s_new = b - g, b + g
        if e_new > out[i][0] + 0.05 and s_new < out[i + 1][1] - 0.05:
            out[i][1], out[i + 1][0] = e_new, s_new
    res = [{"word": w, "start": round(float(s), 3), "end": round(float(max(e, s + 0.05)), 3)} for w, (s, e) in zip(words, out)]
    for i in range(1, len(res)):
        if res[i]["start"] < res[i - 1]["start"]: res[i]["start"] = res[i - 1]["end"]
    Path(a.out).write_text(json.dumps(res, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"{len(res)} words, speech {t0:.2f}-{t1:.2f}s, {len(bounds)} sentence boundaries -> {a.out}")
    return 0

if __name__ == "__main__":
    sys.exit(main())
