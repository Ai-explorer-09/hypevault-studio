#!/usr/bin/env python3
"""check-anchors.py - checks a story json against captions.txt BEFORE you make a voice or render.

  python tools/check-anchors.py src/reels/lustig/story.en.json projects/lustig/captions.txt

Every cut / anchor word must exist (with the right occurrence) and the cuts must be in reading order.
"""
import json, sys, unicodedata
def clean(s):
    s = unicodedata.normalize("NFC", s).lower()
    return "".join(ch for ch in s if unicodedata.category(ch)[0] in "LMN")
cfg = json.load(open(sys.argv[1], encoding="utf-8")); words = [clean(w) for w in open(sys.argv[2], encoding="utf-8").read().split()]
def pos(tok, occ):
    n = 0
    for i, w in enumerate(words):
        if w == clean(tok):
            if n == occ: return i
            n += 1
    return None
bad = 0; last = -1
for i, c in enumerate(cfg["cuts"]):
    if c is None: continue
    p = pos(*c)
    if p is None: print(f"MISSING cut {i}: {c}"); bad += 1
    elif p < last: print(f"OUT OF ORDER cut {i}: {c} at word {p} (previous cut at {last})"); bad += 1
    else: last = p
for k, c in cfg["a"].items():
    if pos(*c) is None: print(f"MISSING anchor {k}: {c}"); bad += 1
print("anchors OK" if not bad else f"{bad} problem(s)")
sys.exit(1 if bad else 0)
