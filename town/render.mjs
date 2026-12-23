// node town/render.mjs out.mp4 | node town/render.mjs --stills 1,5,9 . Renders in parallel, one browser per core.
import puppeteer from 'puppeteer';
import {spawn, execFileSync} from 'node:child_process';
import {readFileSync, writeFileSync} from 'node:fs';
import {once} from 'node:events';
import os from 'node:os';
const data = JSON.parse(readFileSync('out/tmp/data.json')), FPS = 30, stills = process.argv[2] === '--stills';
async function open() {
  const browser = await puppeteer.launch({executablePath: process.env.CHROME || undefined, protocolTimeout: 0,
    args: ['--no-sandbox', '--use-angle=swiftshader', '--enable-unsafe-swiftshader']});
  const page = await browser.newPage();
  page.on('pageerror', e => { console.error(e); process.exit(1); });
  await page.evaluate(w => window.RW = w, +(process.env.RW || 576));
  await page.addScriptTag({path: 'node_modules/three/build/three.min.js'});
  await page.addScriptTag({path: 'town/scene.js'});
  await page.addScriptTag({path: 'town/stages.js'});
  await page.addScriptTag({path: 'town/extra.js'});
  await page.evaluate(d => window.init(d), data);
  return {browser, page, shot: async t => Buffer.from((await page.evaluate(t => window.draw(t), t)).split(',')[1], 'base64')};
}
if (stills) {
  const w = await open();
  for (const [i, t] of process.argv[3].split(',').entries()) {
    const at = Date.now(); writeFileSync(`out/tmp/s${String(i).padStart(2, '0')}.jpg`, await w.shot(+t));
    console.log(t, (Date.now() - at) / 1000);
  }
  await w.browser.close();
} else {
  const n = Math.floor(data.duration * FPS), P = Math.min(4, os.cpus().length);
  await Promise.all([...Array(P)].map(async (_, k) => {
    const w = await open();
    const ff = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'image2pipe', '-framerate', String(FPS), '-i', '-',
      '-vf', 'scale=1080:1920:flags=lanczos', '-c:v', 'libx264', '-preset', 'fast', '-crf', '22', '-pix_fmt', 'yuv420p', `out/tmp/part${k}.mp4`],
      {stdio: ['pipe', 'inherit', 'inherit']});
    for (let i = Math.floor(n * k / P); i < Math.floor(n * (k + 1) / P); i++)
      if (!ff.stdin.write(await w.shot(i / FPS))) await once(ff.stdin, 'drain');
    ff.stdin.end(); const [code] = await once(ff, 'close'); if (code) process.exit(code);
    await w.browser.close();
  }));
  writeFileSync('out/tmp/parts.txt', [...Array(P)].map((_, k) => `file 'part${k}.mp4'`).join('\n'));
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-f', 'concat', '-i', 'out/tmp/parts.txt', '-i', 'out/tmp/mix.wav',
    '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-shortest', '-movflags', '+faststart', process.argv[2]], {stdio: 'inherit'});
}
