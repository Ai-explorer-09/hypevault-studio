#!/usr/bin/env python3
"""align_sphinx.py - ENGLISH word times without Whisper, using the offline PocketSphinx recogniser.

  python align_sphinx.py vo.wav captions.txt -o captions.words.json

Recognises the voice, matches the recognised words to your captions.txt words, and spreads the
unmatched words between the matched ones. Good to about +-0.1 s. pip install pocketsphinx
"""
import argparse, difflib, json, re, subprocess, sys, unicodedata
from pathlib import Path

def clean(s: str) -> str:
    s = unicodedata.normalize("NFC", s).lower()
    return "".join(ch for ch in s if unicodedata.category(ch)[0] in "LN")

def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("audio"); ap.add_argument("captions"); ap.add_argument("-o", "--out", required=True)
    a = ap.parse_args()
    from pocketsphinx import Decoder
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", a.audio, "-ac", "1", "-ar", "16000", "-f", "s16le", "-"], capture_output=True, check=True).stdout
    d = Decoder(samprate=16000, loglevel="FATAL")
    d.start_utt(); d.process_raw(raw, no_search=False, full_utt=True); d.end_utt()
    rec = [(re.sub(r"\(\d+\)$", "", s.word), s.start_frame / 100, s.end_frame / 100) for s in d.seg() if not s.word.startswith(("<", "[")) ]
    words = Path(a.captions).read_text(encoding="utf-8").split()
    cap = [clean(w) for w in words]
    sm = difflib.SequenceMatcher(None, [clean(w) for w, _, _ in rec], cap, autojunk=False)
    anchor = {}
    for blk in sm.get_matching_blocks():
        for k in range(blk.size):
            _, s, e = rec[blk.a + k]; anchor[blk.b + k] = (s, e)
    dur = float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", a.audio], capture_output=True, text=True).stdout)
    # enforce monotonic anchors
    last = -1; keep = {}
    for j in sorted(anchor):
        s, e = anchor[j]
        if s >= last: keep[j] = (s, e); last = e
    anchor = keep
    out = [None] * len(words)
    for j, (s, e) in anchor.items(): out[j] = [s, e]
    j = 0
    while j < len(words):
        if out[j] is not None: j += 1; continue
        k = j
        while k < len(words) and out[k] is None: k += 1
        t0 = out[j - 1][1] if j > 0 else 0.0
        t1 = out[k][0] if k < len(words) else dur - 0.3
        wt = [max(1, len(cap[i])) + 1.2 for i in range(j, k)]
        tot = sum(wt); c = t0
        for i, w in zip(range(j, k), wt):
            span = (t1 - t0) * w / tot; out[i] = [c, c + span * 0.92]; c += span
        j = k
    res = [{"word": w, "start": round(s, 3), "end": round(max(e, s + 0.05), 3)} for w, (s, e) in zip(words, out)]
    Path(a.out).write_text(json.dumps(res, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"{len(res)} words, {len(anchor)} matched to the recogniser ({100 * len(anchor) // len(res)}%) -> {a.out}")
    return 0

if __name__ == "__main__":
    sys.exit(main())
