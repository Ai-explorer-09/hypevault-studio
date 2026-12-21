// npm run new -- <id>   scaffolds a reel: project text, scene file, placeholder voice, registry entry.
import fs from "node:fs";
import { die, need, p, parseArgs, reelPaths } from "./lib.mjs";

const id = need(parseArgs(process.argv.slice(2))._[0]);
const rp = reelPaths(id);
if (fs.existsSync(rp.project) || fs.existsSync(p("src", "reels", id))) die(`"${id}" already exists.`);

const ident = "r_" + id.replace(/[^A-Za-z0-9]/g, "_");
fs.mkdirSync(rp.project, { recursive: true });
fs.mkdirSync(rp.pub, { recursive: true });
fs.mkdirSync(p("src", "reels", id), { recursive: true });

fs.writeFileSync(p("projects", id, "script.md"), `# ${id}\n\nFormat: 9:16, under 60 s.\n\n## Beats\n1. HOOK (0-3 s):\n2. PROMISE:\n3. BODY:\n4. TWIST:\n5. CTA: "Comment <KEYWORD>"\n\n## Facts and sources\n(every number needs a source you opened, or cut it)\n`);
fs.writeFileSync(rp.voiceTxt, "");
fs.writeFileSync(rp.captionsTxt, "");

// placeholder voice (1 s of silence) and empty word lists so the studio opens before the real voice exists
const sr = 44100, n = sr;
const buf = Buffer.alloc(44 + n * 2);
buf.write("RIFF", 0); buf.writeUInt32LE(36 + n * 2, 4); buf.write("WAVEfmt ", 8);
buf.writeUInt32LE(16, 16); buf.writeUInt16LE(1, 20); buf.writeUInt16LE(1, 22);
buf.writeUInt32LE(sr, 24); buf.writeUInt32LE(sr * 2, 28); buf.writeUInt16LE(2, 32); buf.writeUInt16LE(16, 34);
buf.write("data", 36); buf.writeUInt32LE(n * 2, 40);
fs.writeFileSync(rp.vo, buf);
fs.writeFileSync(rp.words, "[]\n");
fs.writeFileSync(rp.mouth, "[]\n");

fs.writeFileSync(
  p("src", "reels", id, "Reel.tsx"),
  `import React from "react";
import mouthData from "../../../public/reels/${id}/mouth.json";
import words from "../../../public/reels/${id}/captions.words.json";
import { BigNumber, Card, EndCard, Line, ReelFrame, SceneBlock, Sticker, Title, type ReelProps } from "../../components";
import { timing, type Word } from "../../timing";

const W = words as Word[];
const t = timing(W);
export const durationInFrames = t.duration();

// Scene boundaries come from the spoken words: t.atText("word") / t.at(n). Fill these in after \`npm run sync\`.
const sceneEnd = t.at(8, 3);

export const Reel: React.FC<ReelProps> = (props) => (
  <ReelFrame id="${id}" words={W} mouth={mouthData as number[]} {...props}>
    <SceneBlock id="hook" from={0} to={sceneEnd}>
      <Title text="Your hook, with the [[key words]] in accent" at={0} />
    </SceneBlock>
    <SceneBlock id="end" from={sceneEnd} to={durationInFrames}>
      <EndCard cta="Want more?" keyword="KEYWORD" at={sceneEnd} />
    </SceneBlock>
  </ReelFrame>
);
`,
);

// registry: insert before the two markers
const reg = p("src", "reels", "registry.ts");
let src = fs.readFileSync(reg, "utf8");
if (!src.includes("// <new-reel-imports>") || !src.includes("// <new-reel-entries>")) die("registry.ts markers are missing.");
src = src.replace("// <new-reel-imports>", `import * as ${ident} from "./${id}/Reel";\n// <new-reel-imports>`);
src = src.replace("  // <new-reel-entries>", `  { id: "${id}", Component: ${ident}.Reel, durationInFrames: ${ident}.durationInFrames },\n  // <new-reel-entries>`);
fs.writeFileSync(reg, src);

console.log(`Created reel "${id}":
  projects/${id}/        script.md, voice.txt, captions.txt
  src/reels/${id}/Reel.tsx
  public/reels/${id}/    placeholder vo.wav + empty word lists
Next: write the script, get it approved, then npm run voice -- ${id} --provider openai`);
