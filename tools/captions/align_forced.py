#!/usr/bin/env python3
"""align_forced.py - word times for English OR Hindi without Whisper (offline forced alignment).

  python align_forced.py vo.wav captions.txt -o captions.words.json --lang en|hi

Aligns the words you give it to the audio with PocketSphinx (pip install pocketsphinx). Hindi words are
converted to sounds with a small Devanagari table, so the result is approximate but follows the voice.
Whisper (npm run sync) is still the best when you can run it.
"""
import argparse, json, re, subprocess, sys, unicodedata
from pathlib import Path

# ---------- Devanagari -> ARPAbet (rough) ----------
CONS = {"क":"K","ख":"K HH","ग":"G","घ":"G HH","ङ":"NG","च":"CH","छ":"CH HH","ज":"JH","झ":"JH HH","ञ":"N","ट":"T","ठ":"T HH","ड":"D","ढ":"D HH","ण":"N",
        "त":"T","थ":"T HH","द":"D","ध":"D HH","न":"N","प":"P","फ":"F","ब":"B","भ":"B HH","म":"M","य":"Y","र":"R","ल":"L","व":"V","श":"SH","ष":"SH","स":"S","ह":"HH"}
NUKTA = {"ख":"HH","ग":"G","ज":"Z","ड":"R","ढ":"R","फ":"F","क":"K"}
VOW = {"अ":"AH","आ":"AA","इ":"IH","ई":"IY","उ":"UH","ऊ":"UW","ऋ":"R IH","ए":"EY","ऐ":"AE","ओ":"OW","औ":"AO","ऑ":"AO"}
MATRA = {"ा":"AA","ि":"IH","ी":"IY","ु":"UH","ू":"UW","ृ":"R IH","े":"EY","ै":"AE","ो":"OW","ौ":"AO","ॉ":"AO"}
VIRAMA, NUKTA_CH, ANUSVARA, CHANDRA, VISARGA = "्", "़", "ं", "ँ", "ः"

def hindi_phones(word: str) -> str:
    w = unicodedata.normalize("NFD", word)
    w = w.replace("ड\u093c", "ड\u093c")
    syl = []   # list of [consonant phones, vowel or None, flag inherent]
    i = 0
    while i < len(w):
        ch = w[i]
        if ch in CONS:
            ph = CONS[ch]
            j = i + 1
            if j < len(w) and w[j] == NUKTA_CH:
                ph = NUKTA.get(ch, ph); j += 1
            if j < len(w) and w[j] == VIRAMA:
                syl.append([ph, None, False]); i = j + 1; continue          # conjunct: consonant without vowel
            if j < len(w) and w[j] in MATRA:
                syl.append([ph, MATRA[w[j]], False]); i = j + 1; continue
            syl.append([ph, "AH", True]); i = j; continue                    # inherent vowel
        if ch in VOW:
            syl.append(["", VOW[ch], False]); i += 1; continue
        if ch in (ANUSVARA, CHANDRA):
            syl.append(["N", None, False]); i += 1; continue
        if ch == VISARGA:
            syl.append(["HH", None, False]); i += 1; continue
        i += 1
    # schwa deletion: word-final, and medial between vowel-bearing syllables
    idx = [k for k, s in enumerate(syl) if s[1]]
    for n, k in enumerate(idx):
        s = syl[k]
        if s[2] and (n == len(idx) - 1 or (0 < n < len(idx) - 1 and k + 1 < len(syl) and syl[k + 1][0])):
            s[1] = None
    out = []
    for c, v, _ in syl:
        if c: out.append(c)
        if v: out.append(v)
    return " ".join(out) if out else "AH"

LETTER = {**{c: c.upper() for c in 'bdflmnprstvwz'}, 'g': 'G', 'h': 'HH', 'c': 'K', 'j': 'JH', 'k': 'K', 'q': 'K', 'x': 'K S', 'y': 'Y', 'a': 'AH', 'e': 'EH', 'i': 'IH', 'o': 'OW', 'u': 'UH'}
EN_OVERRIDES = {"andre": "AA N D R EY", "poisson": "P W AA S AO N", "lustig": "L AH S T IH G", "capone": "K AH P OW N", "vienna": "V IY EH N AH", "eiffel": "AY F AH L"}
SPOKEN = {"en": {"1925": ["nineteen", "twenty", "five"]}, "hi": {"1925": ["उन्नीस", "सौ", "पच्चीस"]}}

def clean(s: str) -> str:
    s = unicodedata.normalize("NFC", s).lower()
    return "".join(ch for ch in s if unicodedata.category(ch)[0] in "LMN")

def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("audio"); ap.add_argument("captions"); ap.add_argument("-o", "--out", required=True)
    ap.add_argument("--lang", default="en", choices=["en", "hi"])
    a = ap.parse_args()
    from pocketsphinx import Decoder
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", a.audio, "-ac", "1", "-ar", "16000", "-f", "s16le", "-"], capture_output=True, check=True).stdout
    words = Path(a.captions).read_text(encoding="utf-8").split()
    spoken, owner = [], []            # spoken tokens and which caption word they belong to
    raw_form = {}
    for i, w in enumerate(words):
        c = clean(w)
        for tok in SPOKEN[a.lang].get(c, [c]):
            if tok: spoken.append(tok); owner.append(i); raw_form.setdefault(tok, re.sub(r"[^\w']", "", w.lower()).strip("'"))
    d = Decoder(samprate=16000, loglevel="FATAL")
    ids = {}
    for tok in dict.fromkeys(spoken):
        key = f"w{len(ids)}"
        ids[tok] = key
        ph = None
        if a.lang == "en":
            ph = EN_OVERRIDES.get(tok) or d.lookup_word(tok) or d.lookup_word(raw_form.get(tok, tok))
            if not ph:
                ph = " ".join(LETTER.get(ch, "AH") for ch in tok if ch.isalpha()) or "AH"
        else:
            ph = hindi_phones(tok)
        try:
            d.add_word(key, ph, False)
        except RuntimeError:
            print(f"warning: could not add '{tok}' ({ph}); using a neutral sound", file=sys.stderr)
            d.add_word(key, "AH", False)
    d.add_word("wend", "SIL", True) if False else d.add_word(f"w{len(ids)}x", "AH", True)
    d.set_align_text(" ".join(ids[t] for t in spoken))
    d.start_utt(); d.process_raw(raw, no_search=False, full_utt=True); d.end_utt()
    segs = [(s.word, s.start_frame / 100, (s.end_frame + 1) / 100) for s in d.seg() if re.fullmatch(r"w\d+", s.word)]
    if len(segs) != len(spoken):
        print(f"warning: aligned {len(segs)} of {len(spoken)} words", file=sys.stderr)
    res = []
    for i, w in enumerate(words):
        mine = [segs[k] for k in range(min(len(segs), len(owner))) if owner[k] == i]
        if mine: res.append({"word": w, "start": round(mine[0][1], 3), "end": round(mine[-1][2], 3)})
        else: res.append(None)
    # fill any gaps
    for i, r in enumerate(res):
        if r is None:
            pv = next((res[k] for k in range(i - 1, -1, -1) if res[k]), None); nx = next((res[k] for k in range(i + 1, len(res)) if res[k]), None)
            t0 = pv["end"] if pv else 0.0; t1 = nx["start"] if nx else t0 + 0.4
            res[i] = {"word": words[i], "start": round(t0, 3), "end": round(max(t0 + 0.05, t1 - 0.02), 3)}
    for i in range(1, len(res)):
        if res[i]["start"] < res[i - 1]["start"]: res[i]["start"] = res[i - 1]["start"]
    # snap sentence ends to the real silences in the recording (TTS voices have digital silence between sentences)
    try:
        import numpy as np
        x = np.frombuffer(raw, dtype=np.int16).astype(np.float32) / 32768.0
        n = len(x) // 160
        db = 20 * np.log10(np.sqrt(np.mean(x[: n * 160].reshape(n, 160) ** 2, axis=1)) + 1e-6)
        quiet, runs, i = db < -60, [], 0
        while i < n:
            if quiet[i]:
                j = i
                while j < n and quiet[j]: j += 1
                if j - i >= 8: runs.append((i / 100, j / 100))
                i = j
            else: i += 1
        for i in range(len(res) - 1):
            if re.search(r"(\.\.\.|…|[.!?।:])$", res[i]["word"]):
                near = [r for r in runs if r[1] > res[i]["end"] - 0.4 and r[0] < res[i + 1]["start"] + 0.4]
                if near:
                    r = min(near, key=lambda r: abs((r[0] + r[1]) / 2 - (res[i]["end"] + res[i + 1]["start"]) / 2))
                    if r[0] > res[i]["start"] + 0.05: res[i]["end"] = round(r[0], 3)
                    if r[1] < res[i + 1]["end"] - 0.05: res[i + 1]["start"] = round(r[1], 3)
    except ImportError:
        pass
    Path(a.out).write_text(json.dumps(res, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"{len(res)} words aligned, last word starts at {res[-1]['start']:.1f}s -> {a.out}")
    return 0

if __name__ == "__main__":
    sys.exit(main())
