// render.mjs: render index.html via headless Chromium -> frames or stills.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire('D:/StudioAnimated-code/projects/loreline-facekit-cinematic/package.json');
const { chromium } = require('playwright');

const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const ROOT = path.resolve('projects/leon-ada-blender25d/web');
const OUT = path.resolve(arg('--out', 'projects/leon-ada-blender25d/build/anim'));
fs.mkdirSync(OUT, { recursive: true });

const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.glb': 'model/gltf-binary' };
const srv = http.createServer((q, r) => {
  const p = path.join(ROOT, decodeURIComponent(q.url.split('?')[0]));
  fs.readFile(p, (e, d) => {
    if (e) { r.writeHead(404); return r.end(); }
    r.writeHead(200, { 'Content-Type': TYPES[path.extname(p)] || 'application/octet-stream' });
    r.end(d);
  });
}).listen(0);

const port = srv.address().port;
const browser = await chromium.launch({ args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader'] });
const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
page.on('console', m => { if (m.type() === 'error') console.log('PAGE', m.text()); });
page.on('pageerror', e => console.log('PAGEERR', e.message));
await page.goto(`http://localhost:${port}/${arg('--page', 'index.html')}`);
await page.waitForFunction(() => window.READY === true, null, { timeout: 120000 });

const N = await page.evaluate(() => window.FRAMES);
let list = arg('--frames', '') ? arg('--frames').split(',').map(Number) : null;
if (!list) {
  const [a, b] = (arg('--range', `1-${N}`)).split('-').map(Number);
  list = [];
  for (let f = a; f <= b; f++) list.push(f);
}
for (let w = 0; w < 3; w++) await page.evaluate(() => window.renderFrame(1));
const t0 = Date.now();

for (const f of list) {
  let url = '';
  for (let k = 0; k < 12; k++) {
    const res = await page.evaluate(f => {
      window.renderFrame(f);
      const c = document.getElementById('c'), x = c.getContext('2d');
      const top = x.getImageData(960, 8, 1, 1).data, bot = x.getImageData(960, 1070, 1, 1).data;
      return { ok: window.GLOK && top[3] > 0 && bot[3] > 0, url: c.toDataURL('image/jpeg', 0.95) };
    }, f);
    url = res.url;
    if (res.ok) break;
    if (k === 11) console.log('WARN frame', f, 'never confirmed');
    await new Promise(r => setTimeout(r, 120));
  }
  fs.writeFileSync(path.join(OUT, `f_${String(f).padStart(4, '0')}.jpg`), Buffer.from(url.split(',')[1], 'base64'));
  if (list.length > 30 && f % 90 === 0) {
    const s = (Date.now() - t0) / 1000;
    console.log(`  ${f}/${list[list.length - 1]} frames (${s.toFixed(1)} s)`);
  }
}
console.log(`rendered ${list.length} frame(s) in ${((Date.now() - t0) / 1000).toFixed(1)} s -> ${OUT}`);
await browser.close();
srv.close();
