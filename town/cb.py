"""Chatterbox (MIT) narration. usage: cb.py texts.json outdir"""
import json, sys, torch, torchaudio
from chatterbox.tts import ChatterboxTTS
torch.manual_seed(7)
m = ChatterboxTTS.from_pretrained(device="cpu")
for i, text in enumerate(json.load(open(sys.argv[1]))):
    wav = m.generate(text.replace("…", ", "), exaggeration=.75 if text.endswith(("!", "?")) else .6, cfg_weight=.4)
    torchaudio.save(f"{sys.argv[2]}/cb{i}.wav", wav, m.sr)
    print("line", i, flush=True)
