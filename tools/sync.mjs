// npm run sync -- <id> [--lang en|hi|auto] [--model small] [--prompt]
// Whisper word times -> your exact captions.txt words aligned to them -> mouth.json
import fs from "node:fs";
import { die, need, p, parseArgs, reelPaths, run, venvPython } from "./lib.mjs";

const a = parseArgs(process.argv.slice(2));
const id = need(a._[0]);
const rp = reelPaths(id);
const lang = a.lang && a.lang !== true ? a.lang : "auto";
if (!["auto", "en", "hi"].includes(lang)) die("--lang must be en, hi or auto");
const py = venvPython();
if (!py) die("Caption sync is not set up yet. Run once: npm run setup:captions   (needs Python 3.11+ and ffmpeg)");
if (!fs.existsSync(rp.vo)) die(`No voice yet: ${rp.vo}\nRun npm run voice -- ${id} --provider ... first.`);
if (!fs.existsSync(rp.captionsTxt) || !fs.readFileSync(rp.captionsTxt, "utf8").trim()) die("projects/" + id + "/captions.txt is empty.");

const steps = [
  ["Whisper (word times)", [p("tools/captions/words.py"), rp.vo, "-o", rp.rawWords, "--lang", lang, "--model", a.model && a.model !== true ? a.model : "small", ...(a.prompt ? ["--prompt-file", rp.captionsTxt] : [])]],
  ["Align your captions to the times", [p("tools/captions/align.py"), "--words", rp.rawWords, "--captions", rp.captionsTxt, "--audio", rp.vo, "-o", rp.words]],
  ["Mouth data", [p("tools/captions/mouth.py"), rp.vo, "-o", rp.mouth, "--fps", "30"]],
];
for (const [label, args] of steps) {
  console.log(`\n== ${label} ==`);
  if (run(py, args).status !== 0) die(`Step failed: ${label}`);
}
console.log(`\nDone. public/reels/${id}/captions.words.json and mouth.json are ready. Build the scenes in src/reels/${id}/Reel.tsx.`);
