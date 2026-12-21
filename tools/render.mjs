// npm run render -- <id> [--comp Demo-Pixel]   ->  out/<composition>.mp4
// npm run demo = render of "demo"
import fs from "node:fs";
import path from "node:path";
import { bundle } from "@remotion/bundler";
import { getCompositions, renderMedia } from "@remotion/renderer";
import { die, loadEnv, need, p, parseArgs, withBrowser } from "./lib.mjs";

loadEnv();
const a = parseArgs(process.argv.slice(2));
const id = need(a._[0]);
const want = (a.comp && a.comp !== true ? a.comp : id).toLowerCase();

console.log("Bundling...");
const serveUrl = await bundle({ entryPoint: p("src", "index.ts"), publicDir: p("public") });

await withBrowser(async (browserExecutable) => {
  const comps = await getCompositions(serveUrl, { browserExecutable });
  const comp = comps.find((c) => c.id.toLowerCase() === want);
  if (!comp) die(`No composition "${want}". Available: ${comps.map((c) => c.id).join(", ")}`);
  fs.mkdirSync(p("out"), { recursive: true });
  const outputLocation = p("out", `${comp.id}.mp4`);
  let last = -1;
  await renderMedia({
    composition: comp,
    serveUrl,
    codec: "h264",
    outputLocation,
    imageFormat: "jpeg",
    browserExecutable,
    onProgress: ({ progress }) => {
      const pct = Math.floor(progress * 100);
      if (pct !== last && pct % 5 === 0) {
        last = pct;
        process.stdout.write(`\rRendering ${comp.id}: ${pct}%`);
      }
    },
  });
  console.log(`\nDone: ${path.relative(process.cwd(), outputLocation)} (${(comp.durationInFrames / comp.fps).toFixed(1)} s)`);
});
