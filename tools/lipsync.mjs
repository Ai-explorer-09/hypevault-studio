// npm run lipsync -- <id>   only (re)makes public/reels/<id>/mouth.json from the voice
import { die, need, p, parseArgs, reelPaths, run, venvPython } from "./lib.mjs";

const id = need(parseArgs(process.argv.slice(2))._[0]);
const rp = reelPaths(id);
const py = venvPython();
if (!py) die("Run once: npm run setup:captions");
process.exit(run(py, [p("tools/captions/mouth.py"), rp.vo, "-o", rp.mouth, "--fps", "30"]).status ?? 1);
