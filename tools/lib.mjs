// Small helpers shared by the tools. No dependencies.
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
export const p = (...parts) => path.join(ROOT, ...parts);

/** `node x.mjs my-reel --lang hi --fast`  ->  { _: ["my-reel"], lang: "hi", fast: true } */
export const parseArgs = (argv) => {
  const out = { _: [] };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a.startsWith("--")) {
      const key = a.slice(2);
      const next = argv[i + 1];
      if (next === undefined || next.startsWith("--")) out[key] = true;
      else {
        out[key] = next;
        i++;
      }
    } else out._.push(a);
  }
  return out;
};

/** Read .env into process.env (keys already in the environment win). Never prints values. */
export const loadEnv = () => {
  const f = p(".env");
  if (!fs.existsSync(f)) return;
  for (const line of fs.readFileSync(f, "utf8").split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*?)\s*$/);
    if (!m || m[2] === "") continue;
    if (process.env[m[1]] === undefined) process.env[m[1]] = m[2].replace(/^["']|["']$/g, "");
  }
};

export const die = (msg) => {
  console.error(`\n${msg}\n`);
  process.exit(1);
};

export const need = (id, what = "a reel id") => {
  if (!id) die(`Give ${what}. Example: npm run ${path.basename(process.argv[1], ".mjs")} -- my-reel`);
  if (!/^[A-Za-z0-9][A-Za-z0-9_-]*$/.test(id)) die(`"${id}" is not a valid id. Use letters, numbers, - and _.`);
  return id;
};

export const reelPaths = (id) => ({
  project: p("projects", id),
  voiceTxt: p("projects", id, "voice.txt"),
  captionsTxt: p("projects", id, "captions.txt"),
  pub: p("public", "reels", id),
  vo: p("public", "reels", id, "vo.wav"),
  rawWords: p("public", "reels", id, "words.json"),
  words: p("public", "reels", id, "captions.words.json"),
  mouth: p("public", "reels", id, "mouth.json"),
});

export const run = (cmd, args, opts = {}) => spawnSync(cmd, args, { stdio: "inherit", cwd: ROOT, ...opts });

export const hasCmd = (cmd) => spawnSync(cmd, ["-version"], { stdio: "ignore" }).status === 0 || spawnSync(cmd, ["--version"], { stdio: "ignore" }).status === 0;

export const venvPython = () => {
  const unix = p("tools", ".venv", "bin", "python");
  const win = p("tools", ".venv", "Scripts", "python.exe");
  return fs.existsSync(unix) ? unix : fs.existsSync(win) ? win : null;
};

export const audioSeconds = (file) => {
  const r = spawnSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", file], { encoding: "utf8" });
  const n = parseFloat((r.stdout || "").trim());
  return Number.isFinite(n) ? n : null;
};

const MAC_CHROME = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const OTHER_CHROMES = [MAC_CHROME, "/usr/bin/google-chrome", "/usr/bin/chromium", "/usr/bin/chromium-browser", "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe"];

/**
 * Run `fn(browserExecutable)`. Uses BROWSER_EXECUTABLE if set; if Remotion's own browser fails to
 * start, retry once with a Chrome found on this machine.
 */
export const withBrowser = async (fn) => {
  const set = process.env.BROWSER_EXECUTABLE || undefined;
  try {
    return await fn(set);
  } catch (e) {
    const msg = String(e?.message ?? e);
    const found = OTHER_CHROMES.find((c) => fs.existsSync(c));
    if (!set && found && /browser|chrom|launch|puppeteer/i.test(msg)) {
      console.log(`\nRemotion's browser failed to start. Retrying with ${found}`);
      return await fn(found);
    }
    throw e;
  }
};
