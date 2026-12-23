"""Technical checks on the finished MP4. Raises on hard failures; freezes are reported."""
import json, re, subprocess
def check(path, lang, captions):
    p = json.loads(subprocess.run(["ffprobe", "-v", "error", "-show_streams", "-show_format", "-of", "json", path], capture_output=True, text=True, check=True).stdout)
    v = next(s for s in p["streams"] if s["codec_type"] == "video"); a = next(s for s in p["streams"] if s["codec_type"] == "audio")
    text = " ".join(w["text"] for c in captions for w in c["words"])
    dev, lat = len(re.findall("[\u0900-\u097f]", text)), len(re.findall("[A-Za-z]", text))
    r = {"seconds": round(float(p["format"]["duration"]), 1), "size": f'{v["width"]}x{v["height"]}', "fps": v["r_frame_rate"],
         "channels": a["channels"], "hz": a["sample_rate"], "captions_language_ok": dev > 5 * lat if lang == "hi" else dev == 0}
    log = subprocess.run(["ffmpeg", "-hide_banner", "-i", path, "-vf", "freezedetect=n=0.002:d=1.5", "-an", "-f", "null", "-"], capture_output=True, text=True).stderr
    r["freezes"] = log.count("freeze_start")
    bad = [k for k, ok in {"duration": r["seconds"] >= 90, "size": r["size"] == "1080x1920", "fps": r["fps"] == "30/1",
           "audio": r["channels"] == 2 and r["hz"] == "48000", "captions": r["captions_language_ok"]}.items() if not ok]
    assert not bad, f"QC failed {bad}: {r}"
    return r
