// npm run check -- <id> [--comp Demo-Pixel] [--every 0.75]
// Renders sample frames with Instagram's no-go zones drawn on, measures every element
// (outside safe zone, text overflow, overlaps, empty scenes), writes out/<id>/check/contact.jpg
// and report.json. LOOK at contact.jpg before showing the video to anyone.
import fs from "node:fs";
import path from "node:path";
import { bundle } from "@remotion/bundler";
import { getCompositions, openBrowser, renderStill, selectComposition } from "@remotion/renderer";
import { die, hasCmd, loadEnv, need, p, parseArgs, run, withBrowser } from "./lib.mjs";

loadEnv();
const a = parseArgs(process.argv.slice(2));
const id = need(a._[0]);
const want = (a.comp && a.comp !== true ? a.comp : id).toLowerCase();
const every = a.every && a.every !== true ? parseFloat(a.every) : 0.75;
if (!hasCmd("ffmpeg")) die("ffmpeg is needed for the contact sheet. Mac: brew install ffmpeg");

const TOL = 6;
const inter = (r, s) => Math.max(0, Math.min(r.x + r.w, s.x + s.w) - Math.max(r.x, s.x)) * Math.max(0, Math.min(r.y + r.h, s.y + s.h) - Math.max(r.y, s.y));
const union = (r, t) => {
  if (!t || t.w === 0 || t.h === 0) return r;
  const x = Math.min(r.x, t.x), y = Math.min(r.y, t.y);
  return { x, y, w: Math.max(r.x + r.w, t.x + t.w) - x, h: Math.max(r.y + r.h, t.y + t.h) - y };
};
const CONTENT = new Set(["title", "card", "number", "endcard", "sticker"]);

const analyse = (probe) => {
  const issues = [];
  const { safe, avatar, items } = probe;
  const visible = items.filter((i) => i.opacity > 0.9);
  const sb = { x: safe.x, y: safe.y, w: safe.width, h: safe.height };
  const av = { x: avatar.x, y: avatar.y, w: avatar.size, h: avatar.size };
  const content = visible.filter((i) => CONTENT.has(i.kind));

  for (const i of visible.filter((i) => CONTENT.has(i.kind) || i.kind === "caption")) {
    const box = union(i.rect, i.textRect);
    const sides = [];
    if (box.x < sb.x - TOL) sides.push("left");
    if (box.y < sb.y - TOL) sides.push("top");
    if (box.x + box.w > sb.x + sb.w + TOL) sides.push("right");
    if (box.y + box.h > sb.y + sb.h + TOL) sides.push("bottom");
    if (sides.length) issues.push(`${i.kind} goes outside the safe zone (${sides.join(", ")})`);
    // vertical: glyph boxes are taller than the line height, so only flag clear overflow
    if (i.textRect.w > i.rect.w + TOL * 2 || i.textRect.h > i.rect.h * 1.3 + TOL * 2) issues.push(`${i.kind} text overflows its box`);
  }
  for (const i of content.filter((i) => i.kind !== "sticker")) {
    if (inter(i.rect, av) > 100) issues.push(`${i.kind} overlaps the avatar`);
  }
  const caption = visible.find((i) => i.kind === "caption");
  if (caption) for (const i of content) if (inter(i.rect, caption.rect) > 100) issues.push(`${i.kind} overlaps the captions`);
  for (let x = 0; x < content.length; x++)
    for (let y = x + 1; y < content.length; y++) {
      const A = content[x], B = content[y];
      if ((A.kind === "sticker" && B.kind === "card") || (A.kind === "card" && B.kind === "sticker")) continue;
      const ov = inter(A.rect, B.rect);
      const small = Math.min(A.rect.w * A.rect.h, B.rect.w * B.rect.h);
      if (small > 0 && ov / small > 0.08) issues.push(`${A.kind} overlaps ${B.kind}`);
    }
  const scene = visible.find((i) => i.kind === "scene");
  if (scene && content.length === 0) issues.push(`scene "${scene.id}" shows nothing yet (empty)`);
  return issues;
};

console.log("Bundling...");
const serveUrl = await bundle({ entryPoint: p("src", "index.ts"), publicDir: p("public") });

await withBrowser(async (browserExecutable) => {
  const comps = await getCompositions(serveUrl, { browserExecutable });
  const found = comps.find((c) => c.id.toLowerCase() === want);
  if (!found) die(`No composition "${want}". Available: ${comps.map((c) => c.id).join(", ")}`);
  const inputProps = { probe: true, safeZones: true };
  const composition = await selectComposition({ serveUrl, id: found.id, inputProps, browserExecutable });

  const dir = p("out", id, "check");
  fs.rmSync(dir, { recursive: true, force: true });
  fs.mkdirSync(dir, { recursive: true });

  const frames = [];
  for (let s = 0.4; s < composition.durationInFrames / composition.fps - 0.1; s += every) frames.push(Math.round(s * composition.fps));
  const browser = await openBrowser("chrome", { browserExecutable });
  const report = [];
  try {
    for (let n = 0; n < frames.length; n++) {
      let probe = null;
      await renderStill({
        composition, serveUrl, frame: frames[n], inputProps,
        output: path.join(dir, `f-${String(n + 1).padStart(3, "0")}.png`),
        puppeteerInstance: browser,
        onBrowserLog: (log) => {
          if (log.text.startsWith("__PROBE__")) probe = JSON.parse(log.text.slice(9));
        },
      });
      const issues = probe ? analyse(probe) : ["no layout data (probe did not run)"];
      report.push({ n: n + 1, frame: frames[n], seconds: +(frames[n] / composition.fps).toFixed(2), issues });
      process.stdout.write(`\rFrames ${n + 1}/${frames.length}`);
    }
  } finally {
    await browser.close({ silent: true });
  }
  console.log("");

  const cols = 8;
  const tile = run("ffmpeg", ["-y", "-v", "error", "-framerate", "1", "-i", path.join(dir, "f-%03d.png"), "-vf", `scale=270:-1,tile=${cols}x${Math.ceil(frames.length / cols)}`, "-frames:v", "1", "-q:v", "3", path.join(dir, "contact.jpg")]);
  fs.writeFileSync(path.join(dir, "report.json"), JSON.stringify({ composition: found.id, every, frames: report }, null, 2));

  const bad = report.filter((r) => r.issues.length);
  console.log(`\nChecked ${report.length} frames of ${found.id}.`);
  if (!bad.length) console.log("No layout problems found.");
  for (const r of bad) console.log(`  #${r.n} (${r.seconds}s, frame ${r.frame}): ${[...new Set(r.issues)].join("; ")}`);
  console.log(`\nContact sheet: out/${id}/check/contact.jpg${tile.status === 0 ? "" : " (ffmpeg failed)"}`);
  console.log("Open it and LOOK at it (red = Instagram no-go zones). Numbers do not replace your eyes.");
});
