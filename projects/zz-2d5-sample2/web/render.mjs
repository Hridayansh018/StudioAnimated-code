// render_three.mjs: serve this folder, drive index.html in headless Chromium, save every frame as JPEG.
//   node render_three.mjs --out ../build/t_anim [--frames 1,150,330] [--range 1-750]
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { createRequire } from 'node:module';
const require = createRequire('D:/StudioAnimated-code/projects/loreline-facekit-cinematic/package.json');
const { chromium } = require('playwright');
const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const OUT = path.resolve(arg('--out', '../build/t_anim')); fs.mkdirSync(OUT, { recursive: true });
const ROOT = path.dirname(new URL(import.meta.url).pathname.replace(/^\/(\w:)/, '$1'));
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.glb': 'model/gltf-binary' };
const srv = http.createServer((q, r) => {
  const p = path.join(ROOT, decodeURIComponent(q.url.split('?')[0]));
  fs.readFile(p, (e, d) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': TYPES[path.extname(p)] || 'application/octet-stream' }); r.end(d); });
}).listen(0);
const port = srv.address().port;
const browser = await chromium.launch({ args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader'] });
const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
page.on('console', m => { if (m.type() === 'error') console.log('PAGE', m.text()); });
page.on('pageerror', e => console.log('PAGEERR', e.message));
await page.goto(`http://localhost:${port}/${arg('--page', 'index.html')}`);
await page.waitForFunction(() => window.READY === true, null, { timeout: 120000 });
console.log('GPU:', await page.evaluate(() => window.GPU));
const N = await page.evaluate(() => window.FRAMES);
let list = arg('--frames', '') ? arg('--frames').split(',').map(Number) : null;
if (!list) { const [a, b] = (arg('--range', `1-${N}`)).split('-').map(Number); list = []; for (let f = a; f <= b; f++) list.push(f); }
for (let w = 0; w < 3; w++) await page.evaluate(() => window.renderFrame(1));   // warm-up: shaders, shadow maps, textures
const t0 = Date.now();
for (const f of list) {
  let url = '';
  for (let k = 0; k < 12; k++) {                                    // check real pixels (sky top + ground bottom); re-render until both are drawn
    const res = await page.evaluate(f => { window.renderFrame(f); const c = document.getElementById('c'), x = c.getContext('2d');
      const top = x.getImageData(960, 8, 1, 1).data, bot = x.getImageData(960, 1070, 1, 1).data;
      return { ok: window.GLOK && top[3] > 0 && top[0] + top[1] + top[2] > 60 && bot[0] + bot[1] + bot[2] > 60, url: c.toDataURL('image/jpeg', 0.95) }; }, f);
    url = res.url; if (res.ok) break; if (k === 11) console.log('WARN frame', f, 'never confirmed');
    await new Promise(r => setTimeout(r, 150));
  }
  fs.writeFileSync(path.join(OUT, `f_${String(f).padStart(4, '0')}.jpg`), Buffer.from(url.split(',')[1], 'base64'));
  if (arg('--box')) console.log('BOX', f, (await page.evaluate(() => window.LAST.box)).join(','));
}
console.log(`rendered ${list.length} frame(s) in ${((Date.now() - t0) / 1000).toFixed(1)} s -> ${OUT}`);
await browser.close(); srv.close();
