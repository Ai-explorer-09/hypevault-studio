// npm run voice -- <id> --provider edge|openai|elevenlabs|own [--lang hi] [--file path] [--voice x] [--style "..."] [--model x]
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { audioSeconds, die, hasCmd, loadEnv, need, parseArgs, reelPaths, run, venvPython } from "./lib.mjs";

loadEnv();
const a = parseArgs(process.argv.slice(2));
const id = need(a._[0]);
const provider = a.provider;
const rp = reelPaths(id);
if (!["openai", "elevenlabs", "own", "edge"].includes(provider)) die("Pick a provider: --provider edge (free) | openai | elevenlabs | own");
if (!hasCmd("ffmpeg")) die("ffmpeg is needed to prepare the voice file. Mac: brew install ffmpeg");
fs.mkdirSync(rp.pub, { recursive: true });

const tmp = (ext) => path.join(os.tmpdir(), `reel-voice-${id}-${Date.now()}.${ext}`);
const text = () => {
  if (!fs.existsSync(rp.voiceTxt)) die(`Missing ${path.relative(process.cwd(), rp.voiceTxt)}`);
  const t = fs.readFileSync(rp.voiceTxt, "utf8").trim();
  if (!t) die("voice.txt is empty.");
  return t;
};
const key = (name) => process.env[name] || die(`${name} is not set. Put it in .env (copy .env.example) or export it. It is never printed or stored in a file of this kit.`);

let raw;
if (provider === "own") {
  if (!a.file || a.file === true) die("Give your recording: --file path/to/recording.m4a");
  if (!fs.existsSync(a.file)) die(`File not found: ${a.file}`);
  raw = a.file;
} else if (provider === "edge") {
  // FREE Microsoft neural voices (needs internet, no key). English default: en-US-AndrewNeural, Hindi (--lang hi): hi-IN-MadhurNeural.
  const py = venvPython() || die("Run once: npm run setup:captions (it also installs the free voices).");
  const voice = a.voice && a.voice !== true ? a.voice : a.lang === "hi" ? "hi-IN-MadhurNeural" : "en-US-AndrewNeural";
  text();
  raw = tmp("mp3");
  const r = run(py, ["-m", "edge_tts", "--voice", voice, "--rate", a.rate && a.rate !== true ? a.rate : "+8%", "--file", rp.voiceTxt, "--write-media", raw]);
  if (r.status !== 0) die("edge-tts failed. It needs an internet connection.");
} else if (provider === "openai") {
  const model = a.model && a.model !== true ? a.model : "gpt-4o-mini-tts";
  const voice = a.voice && a.voice !== true ? a.voice : "cedar";
  const style = a.style && a.style !== true ? a.style : "warm, quick, friendly, natural";
  const headers = { Authorization: `Bearer ${key("OPENAI_API_KEY")}`, "Content-Type": "application/json" };
  raw = tmp("wav");
  if (model.startsWith("gpt-audio")) {
    const res = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers,
      body: JSON.stringify({
        model,
        modalities: ["text", "audio"],
        audio: { voice, format: "wav" },
        messages: [
          { role: "system", content: `You are a voice actor. Speaking style: ${style}. Read the user's text aloud exactly, word for word, with no additions.` },
          { role: "user", content: text() },
        ],
      }),
    });
    if (!res.ok) die(`OpenAI error ${res.status}: ${(await res.text()).slice(0, 400)}`);
    const data = (await res.json()).choices?.[0]?.message?.audio?.data;
    if (!data) die("OpenAI returned no audio.");
    fs.writeFileSync(raw, Buffer.from(data, "base64"));
  } else {
    const res = await fetch("https://api.openai.com/v1/audio/speech", {
      method: "POST",
      headers,
      body: JSON.stringify({ model, voice, input: text(), instructions: style, response_format: "wav" }),
    });
    if (!res.ok) die(`OpenAI error ${res.status}: ${(await res.text()).slice(0, 400)}`);
    fs.writeFileSync(raw, Buffer.from(await res.arrayBuffer()));
  }
} else {
  const voiceId = process.env.ELEVENLABS_VOICE_ID || die("ELEVENLABS_VOICE_ID is not set (an id from your ElevenLabs voice library).");
  const res = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${voiceId}?output_format=mp3_44100_128`, {
    method: "POST",
    headers: { "xi-api-key": key("ELEVENLABS_API_KEY"), "Content-Type": "application/json" },
    body: JSON.stringify({ text: text(), model_id: a.model && a.model !== true ? a.model : "eleven_multilingual_v2" }),
  });
  if (!res.ok) die(`ElevenLabs error ${res.status}: ${(await res.text()).slice(0, 400)}`);
  raw = tmp("mp3");
  fs.writeFileSync(raw, Buffer.from(await res.arrayBuffer()));
}

// whatever came in -> 44.1 kHz mono wav
const r = run("ffmpeg", ["-y", "-v", "error", "-i", raw, "-ar", "44100", "-ac", "1", "-c:a", "pcm_s16le", rp.vo]);
if (r.status !== 0) die("ffmpeg could not convert the audio.");
if (raw !== a.file) fs.rmSync(raw, { force: true });

const sec = audioSeconds(rp.vo);
console.log(`Wrote ${path.relative(process.cwd(), rp.vo)}${sec ? ` (${sec.toFixed(1)} s)` : ""}`);
if (sec && sec > 58) console.log("Warning: over 58 s. Reels must stay under 60 s. Shorten voice.txt.");
console.log(`Next: npm run sync -- ${id} --lang en   (hi for Hindi / Hinglish)`);
