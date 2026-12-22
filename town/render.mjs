import puppeteer from 'puppeteer';
import {spawn} from 'node:child_process';
import {readFileSync} from 'node:fs';
import {once} from 'node:events';
const data = JSON.parse(readFileSync('out/tmp/data.json')), FPS = 24;
const browser = await puppeteer.launch({args: ['--no-sandbox', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'], protocolTimeout: 0});
const page = await browser.newPage();
page.on('pageerror', e => { console.error(e); process.exit(1); });
await page.addScriptTag({path: 'node_modules/three/build/three.min.js'});
await page.addScriptTag({path: 'town/scene.js'});
await page.evaluate(d => window.init(d), data);
const ff = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'image2pipe', '-framerate', String(FPS), '-i', '-',
  '-i', 'out/tmp/voice.wav', '-i', 'out/tmp/music.wav',
  '-filter_complex', '[0:v]scale=1080:1920:flags=lanczos[v];[1:a][2:a]amix=inputs=2:normalize=0,loudnorm=I=-14[a]',
  '-map', '[v]', '-map', '[a]', '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '21', '-c:a', 'aac', '-ar', '44100', '-shortest', process.argv[2]],
  {stdio: ['pipe', 'inherit', 'inherit']});
const n = Math.floor(data.duration * FPS);
for (let i = 0; i < n; i++) {
  const url = await page.evaluate(t => window.draw(t), i / FPS);
  if (!ff.stdin.write(Buffer.from(url.split(',')[1], 'base64'))) await once(ff.stdin, 'drain');
}
ff.stdin.end();
const [code] = await once(ff, 'close');
await browser.close();
process.exit(code);
