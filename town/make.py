"""python town/make.py en|hi : takes the oldest queued story, makes out/<lang>.mp4 + out/<lang>.json"""
import asyncio, glob, json, math, os, random, shutil, struct, subprocess, sys, wave
import edge_tts

def report(kind, e, tb):  # show the error as a public GitHub annotation
    import traceback
    msg = "".join(traceback.format_exception(kind, e, tb))[-1500:] + (getattr(e, "stderr", None) or "")[-1500:]
    print("::error::" + msg.replace("%", "%25").replace("\n", "%0A"))
    sys.__excepthook__(kind, e, tb)
sys.excepthook = report

if not shutil.which("ffmpeg"):
    subprocess.run("sudo apt-get update -qq && sudo apt-get install -y -qq ffmpeg fonts-dejavu-core", shell=True, check=True)

lang = sys.argv[1]
queue = sorted(glob.glob(f"stories/queue/{lang}-*.json"))
if not queue:
    sys.exit(f"No {lang} stories left in stories/queue")
story = json.load(open(queue[0], encoding="utf-8"))
VOICE = {"en": "en-US-AndrewMultilingualNeural", "hi": "hi-IN-MadhurNeural"}[lang]
os.makedirs("out/tmp", exist_ok=True)

def run(*a):
    r = subprocess.run(a, stderr=subprocess.PIPE, text=True)
    sys.stderr.write(r.stderr)
    if r.returncode: raise subprocess.CalledProcessError(r.returncode, a, stderr=r.stderr)

async def say(text, path):
    words = []
    c = edge_tts.Communicate(text, VOICE, rate="+8%", boundary="WordBoundary")
    with open(path, "wb") as f:
        async for x in c.stream():
            if x["type"] == "audio": f.write(x["data"])
            elif x["type"] == "WordBoundary":
                words.append((x["offset"] / 1e7, x["duration"] / 1e7, x["text"]))
    return words

shots, caps, wavs, t = [], [], [], 0.0
for i, line in enumerate(story["lines"]):
    mp3, wav = f"out/tmp/{i}.mp3", f"out/tmp/{i}.wav"
    words = asyncio.run(say(line[lang], mp3))
    run("ffmpeg", "-v", "error", "-y", "-i", mp3, "-af", "apad=pad_dur=0.2", "-ar", "44100", "-ac", "1", wav)
    with wave.open(wav) as w: dur = w.getnframes() / w.getframerate()
    if lang == "en" and words:
        caps += [{"start": t + a, "end": t + a + d + 0.08, "text": x} for a, d, x in words]
    else:  # Hindi voice, English captions: share the line time by word length
        ws = line["en"].split(); total = sum(len(x) + 2 for x in ws); at = t
        for x in ws:
            d = (dur - 0.2) * (len(x) + 2) / total
            caps.append({"start": at, "end": at + d, "text": x}); at += d
    # long lines get a second camera angle
    cuts = 2 if dur > 3.2 else 1
    for c in range(cuts):
        shots.append({**line, "start": t + dur * c / cuts, "end": t + dur * (c + 1) / cuts})
    wavs.append(wav); t += dur

open("out/tmp/list.txt", "w").write("".join(f"file '{os.path.basename(w)}'\n" for w in wavs))
run("ffmpeg", "-v", "error", "-y", "-f", "concat", "-i", "out/tmp/list.txt", "-c", "copy", "out/tmp/voice.wav")

# self-made music bed (no copyright)
random.seed(story["title"]); rate = 44100; notes = [262, 330, 392, 440, 523]; data = bytearray()
step = int(rate * 0.25); f = 262
for n in range(int(t * rate)):
    k = n % step
    if k == 0: f = random.choice(notes)
    data += struct.pack("<h", int(2600 * math.exp(-k / 3000) * math.sin(2 * math.pi * f * k / rate)))
with wave.open("out/tmp/music.wav", "wb") as w:
    w.setparams((1, 2, rate, 0, "NONE", "")); w.writeframes(bytes(data))

json.dump({"shots": shots, "captions": caps, "duration": t}, open("out/tmp/data.json", "w"))
run("node", "town/render.mjs", f"out/{lang}.mp4")
json.dump({k: story[k] for k in ("title", "description", "hashtags")}, open(f"out/{lang}.json", "w"), ensure_ascii=False)
shutil.move(queue[0], "stories/done/" + os.path.basename(queue[0]))
shutil.rmtree("out/tmp")
