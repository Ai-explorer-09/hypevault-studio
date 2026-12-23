"""python town/make.py en|hi [--plan] : oldest queued story -> out/<lang>.mp4 + .json  (--plan: voice+timing only)"""
import glob, json, math, os, re, shutil, subprocess, sys, urllib.request, wave

def report(kind, e, tb):
    import traceback
    msg = "".join(traceback.format_exception(kind, e, tb))[-2500:]
    print("::error::" + msg.replace("%", "%25").replace("\n", "%0A"))
    sys.__excepthook__(kind, e, tb)
sys.excepthook = report

def sh(c): subprocess.run(c, shell=True, check=True)
if subprocess.run("fc-list | grep -qi devanagari", shell=True).returncode: sh("$(command -v sudo) apt-get update -qq && $(command -v sudo) apt-get install -y -qq fonts-noto-core")
if not shutil.which("ffmpeg"): sh("$(command -v sudo) apt-get update -qq && $(command -v sudo) apt-get install -y -qq ffmpeg fonts-dejavu-core")
try:
    import numpy as np; from kokoro_onnx import Kokoro
except ImportError:
    sh(f"{sys.executable} -m pip install -q kokoro-onnx numpy")
    import numpy as np; from kokoro_onnx import Kokoro

M = os.path.expanduser("~/.cache/kokoro"); os.makedirs(M, exist_ok=True)
for f in ("kokoro-v1.0.onnx", "voices-v1.0.bin"):
    if not os.path.exists(f"{M}/{f}"):
        urllib.request.urlretrieve(f"https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/{f}", f"{M}/{f}")
tts = Kokoro(f"{M}/kokoro-v1.0.onnx", f"{M}/voices-v1.0.bin")
SR = 44100
lang = sys.argv[1]
queue = sorted(glob.glob(f"stories/queue/{lang}-*.json"), reverse=True)
if not queue: sys.exit(f"No {lang} stories left")
story = json.load(open(queue[0], encoding="utf-8"))
# blended voices sound warmer than a single preset
def blend(a, b, x): return tts.get_voice_style(a) * (1 - x) + tts.get_voice_style(b) * x
VOICE = blend("am_michael", "am_fenrir", .4) if lang == "en" else blend("hm_omega", "hm_psi", .4)
os.makedirs("out/tmp", exist_ok=True)

def say(text, speed):
    a, sr = tts.create(text, voice=VOICE, speed=speed, lang="en-us" if lang == "en" else "hi")
    loud = np.where(np.abs(a) > .012)[0]
    a = a[max(0, loud[0] - 300):loud[-1] + 1200]
    return np.interp(np.arange(0, len(a), sr / SR), np.arange(len(a)), a)

voice, shots, words, caps, sfx = [], [], [], [], []
CB, ENGINE = None, "kokoro"
if "--plan" not in sys.argv:
    try:
        json.dump([l.split("|")[7].strip() for l in story["lines"]], open("out/tmp/texts.json", "w"), ensure_ascii=False)
        if not os.path.exists("/tmp/cb/bin/python"):
            sh(f"{sys.executable} -m pip install -q uv && uv venv -q -p 3.11 /tmp/cb && VIRTUAL_ENV=/tmp/cb uv pip install -q chatterbox-tts 'setuptools<80' --extra-index-url https://download.pytorch.org/whl/cpu --index-strategy unsafe-best-match")
        subprocess.run(f"/tmp/cb/bin/python town/cb.py {lang} out/tmp/texts.json out/tmp", shell=True, check=True, timeout=2400)
        CB = []
        for i in range(len(story["lines"])):
            raw = subprocess.run(["ffmpeg", "-v", "error", "-i", f"out/tmp/cb{i}.wav", "-af", "silenceremove=stop_periods=-1:stop_duration=0.45:stop_threshold=-42dB,atempo=0.97", "-f", "f32le", "-ac", "1", "-ar", str(SR), "-"], capture_output=True, check=True).stdout
            CB.append(np.frombuffer(raw, "<f4").astype(float))
        spoken, room = sum(map(len, CB)) / SR, 94 - .3 * len(CB)
        if spoken < room:  # too short for the 90 s minimum: slow the delivery slightly (never below 0.86x)
            f = max(.86, spoken / room)
            CB = [np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", "-", "-af", f"atempo={f:.3f}", "-f", "f32le", "-"], input=x.astype("<f4").tobytes(), capture_output=True, check=True).stdout, "<f4").astype(float) for x in CB]
        print("narration seconds", round(sum(map(len, CB)) / SR, 1))
        ENGINE = "chatterbox"
    except Exception as e:
        CB = None
        print(f"::warning::Chatterbox failed for {lang}, used Kokoro: {e}")

t, cam, scene, prev = 0.0, 0, 0, None
for i, ln in enumerate(story["lines"]):
    f = (ln.split("|") + [""] * 10)[:10]
    place, act, mood, prop, sign, crowd, fx, text, sub, stage = f
    sub = sub or text  # captions are always English
    if place != prev: scene += 1; prev = place; new = True
    else: new = False
    speed = 1.12 if mood == "shock" else .93 if mood in ("sad", "smug") else 1.03
    # sentence by sentence: natural pauses, and captions stay in sync
    parts = [p for p in re.split(r"(?<=[.?!।…])\s+", text.strip()) if p]
    subs = [p for p in re.split(r"(?<=[.?!…])\s+", sub.strip()) if p]
    if len(subs) != len(parts) or CB: parts, subs = [text], [sub]
    start = t
    for j, (p, s) in enumerate(zip(parts, subs)):
        if CB:
            a = CB[i]; loud = np.where(np.abs(a) > .012)[0]
            a = a[max(0, loud[0] - 300):loud[-1] + 1500]
        else: a = say(p, speed + (.04 if p.endswith("!") else 0))
        dur = len(a) / SR
        ws = s.split(); weight = [len(w) + 2 + (5 if w[-1] in ",;:" else 0) for w in ws]; at = t
        ww = []
        for w, x in zip(ws, weight):
            d = dur * x / sum(weight)
            ww.append({"start": at, "end": at + d, "text": w}); at += d
        words += ww
        for k in range(0, len(ww), 3):
            g = ww[k:k + 3]; caps.append({"start": g[0]["start"], "end": g[-1]["end"] + .1, "words": g})
        gap = .16 if j < len(parts) - 1 else (.55 if "…" in p else .24)
        voice += [a, np.zeros(int(gap * SR))]; t += (len(a) + int(gap * SR)) / SR
    n = max(1, math.ceil((t - start) / 2.1))
    for c in range(n):
        a0, a1 = start + (t - start) * c / n, start + (t - start) * (c + 1) / n
        k = 0 if (c == 0 and new) else 1 + cam % 7; cam += 1
        if mood == "shock" and c == 0 and i and place != "town": k = 1
        if i == 0: k = [5, 1, 4][c % 3]  # hook: low and close
        shots.append(dict(start=a0, end=a1, lineStart=start, lineEnd=t, stage=stage or None, scene=scene, newScene=new and c == 0, cam=k, set=place,
            action=act, mood=mood or "happy", prop=prop or None, sign=sign or None, crowdAction=crowd or None, fx=fx or None,
            crowd=8 if act in ("dance", "cheer") or crowd in ("panic", "cheer", "dance") else 4))
        sfx.append((a0, "whoosh" if c == 0 and new else "tick"))
    if mood == "shock": sfx.append((start, "hit"))
    if fx == "confetti": sfx.append((start, "spark"))
    if fx == "huss":
        for k in range(int((t - start) * 2.6)): sfx.append((start + k / 2.6, "huss"))
    if fx == "rain": sfx.append((start, "thunder"))
    if act == "jump": sfx.append((start + .1, "boing"))
    if act in ("walk", "run") or stage == "chase":
        for k in range(int((t - start) / (.28 if act == "walk" else .2))): sfx.append((start + k * (.28 if act == "walk" else .2), "step"))

# ---- audio: voice + composed music (ducked) + synced effects ----
voice = np.concatenate(voice); N = len(voice); rng = np.random.default_rng(len(story["lines"]))
def tone(f, d, decay): x = np.arange(int(d * SR)) / SR; return (np.sin(2*np.pi*f*x) + .3*np.sin(4*np.pi*f*x)) * np.exp(-x*decay) * np.minimum(1, x*200)
def sweep(f0, f1, d, decay): x = np.arange(int(d * SR)) / SR; return np.sin(2*np.pi*np.cumsum(f0 + (f1-f0)*x/d)/SR) * np.exp(-x*decay)
def noise(d, decay, smooth): x = np.arange(int(d * SR)) / SR; return np.convolve(rng.standard_normal(len(x)), np.ones(smooth)/smooth, "same") * np.exp(-x*decay)
def put(buf, at, a, g):
    i = int(at * SR)
    if i < len(buf): a = a[:len(buf) - i]; buf[i:i + len(a)] += a * g
music = np.zeros(N); beat = 60 / 104
midi = lambda m: 440 * 2 ** ((m - 69) / 12)
chords = [(48, 64, 67, 72), (45, 64, 69, 72), (41, 65, 69, 72), (43, 62, 67, 71)]
for b in range(int(N / SR / beat) + 1):
    at = b * beat; ch = chords[(b // 4) % 4]
    put(music, at, sweep(120, 45, .18, 18), .5 if b % 2 == 0 else .0)
    if b % 2: put(music, at, noise(.14, 30, 3), .22)
    for h in (0, .5):
        put(music, at + h*beat, noise(.05, 90, 1), .05)
        put(music, at + h*beat, tone(midi(ch[1 + (b*2 + int(h*2)) % 3] + 12), .3, 12), .09)
    put(music, at, tone(midi(ch[0]), beat*.9, 3), .25)
    if b % 4 == 0:
        for m in ch[1:]: put(music, at, tone(midi(m), beat*4, .9), .045)
raw = subprocess.run(["ffmpeg", "-v", "error", "-i", "town/music.mp3", "-f", "f32le", "-ac", "1", "-ar", str(SR), "-"], capture_output=True, check=True).stdout
tr = np.frombuffer(raw, "<f4").astype(float); tr = tr / max(1e-6, np.abs(tr).max())
X = SR; ramp = np.linspace(0, 1, X); music = tr.copy()
while len(music) < N:
    music = np.concatenate([music[:-X], music[-X:] * (1 - ramp) + tr[:X] * ramp, tr[X:]])
music = music[:N] * .75
music[-SR:] *= np.linspace(1, 0, SR)
fxbuf = np.zeros(N)
for at, kind in sfx:
    if kind == "whoosh": w = noise(.4, 2, 25); put(fxbuf, max(0, at - .18), w * np.sin(np.linspace(0, np.pi, len(w))), 1.1)
    elif kind == "tick": put(fxbuf, at, sweep(900, 500, .07, 45), .08)
    elif kind == "hit": put(fxbuf, at, sweep(160, 40, .6, 6) + noise(.6, 14, 6), .45)
    elif kind == "spark":
        for k, m in enumerate((84, 88, 91, 96)): put(fxbuf, at + k*.08, tone(midi(m), .5, 7), .12)
    elif kind == "huss": w = noise(.22, 6, 6); put(fxbuf, at, w * np.sin(np.linspace(0, np.pi, len(w))), .5)
    elif kind == "step": put(fxbuf, at, noise(.09, 45, 40), .9)
    elif kind == "boing": put(fxbuf, at, sweep(180, 620, .28, 7), .2)
    else: put(fxbuf, at, noise(1.8, 2.2, 90), 2.2)
env = np.convolve(np.abs(voice), np.ones(8820)/8820, "same")
duck = 1 - .45 * np.clip(env / .05, 0, 1)
mix = voice / max(1e-6, np.abs(voice).max()) * .85 + music * duck * .55 + fxbuf * .55
mix = np.clip(mix / max(1, np.abs(mix).max()), -1, 1)
with wave.open("out/tmp/raw.wav", "wb") as w:
    w.setparams((1, 2, SR, 0, "NONE", "")); w.writeframes((mix * 32000).astype("<i2").tobytes())
sh("ffmpeg -v error -y -i out/tmp/raw.wav -af loudnorm=I=-14:TP=-1.5 -ar 48000 -ac 2 out/tmp/mix.wav")
duration = N / SR
print(lang, "duration", round(duration, 1), "shots", len(shots))
json.dump(dict(lang=lang, shots=shots, words=words, captions=caps, duration=duration), open("out/tmp/data.json", "w"))
if "--plan" in sys.argv: sys.exit()
assert duration >= 90, f"video is only {duration:.1f}s, minimum is 90"
sh(f"node town/render.mjs out/{lang}.mp4")
from qc import check
report_card = check(f"out/{lang}.mp4", lang, caps)
print("QC", report_card)
json.dump({k: story[k] for k in ("title", "description", "hashtags")} | {"voice": ENGINE, "qc": report_card}, open(f"out/{lang}.json", "w"), ensure_ascii=False)
shutil.move(queue[0], "stories/done/" + os.path.basename(queue[0]))
shutil.rmtree("out/tmp")
