"""Chatterbox (MIT, free, unlimited) narration. usage: cb.py lang texts.json outdir. Retakes defective lines."""
import json, sys, torch, torchaudio
lang, src, out = sys.argv[1:]
if lang == "en":
    from chatterbox.tts import ChatterboxTTS as M; extra = {}
else:
    from chatterbox.mtl_tts import ChatterboxMultilingualTTS as M; extra = {"language_id": lang}
m = M.from_pretrained(device="cpu")
for i, text in enumerate(json.load(open(src))):
    lo, hi = len(text) * .045, len(text) * .13 + 2  # plausible spoken seconds; outside = stumble or cut-off
    best = None
    for take in range(3):
        torch.manual_seed(7 + take)
        wav = m.generate(text.replace("…", ", "), exaggeration=.7 if text.endswith(("!", "?")) else .55, cfg_weight=.4, **extra)
        d = wav.shape[-1] / m.sr
        err = max(lo - d, d - hi, 0)
        if best is None or err < best[0]: best = (err, wav)
        if not err: break
        print("retake", i, round(d, 1), flush=True)
    torchaudio.save(f"{out}/cb{i}.wav", best[1], m.sr)
    print("line", i, "ok" if not best[0] else "SUSPECT", flush=True)
