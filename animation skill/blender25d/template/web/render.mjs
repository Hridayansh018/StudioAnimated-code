// render.mjs: render index.html via headless Chromium -> frames, stills, or cast turnaround contact sheet.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';

function findPkg(name, startDir) {
  let dir = path.resolve(startDir);
  for (let i = 0; i < 6; i++) {
    const cand = path.join(dir, 'node_modules', name);
    if (fs.existsSync(cand)) return cand;
    const parent = path.dirname(dir);
    if (parent === dir) break;
    dir = parent;
  }
  const projRoot = path.resolve(startDir, '..', '..');
  if (fs.existsSync(projRoot)) {
    for (const sub of fs.readdirSync(projRoot)) {
      for (const rel of [path.join(sub, 'node_modules', name), path.join(sub, 'web', 'node_modules', name)]) {
        const cand = path.join(projRoot, rel);
        if (fs.existsSync(cand)) return cand;
      }
    }
  }
  return null;
}

function loadPlaywright() {
  const localReq = createRequire(import.meta.url);
  for (const cand of ['playwright', path.resolve('../../node_modules/playwright'), path.resolve('../../../node_modules/playwright')]) {
    try { return localReq(cand); } catch {}
  }
  const found = findPkg('playwright', path.resolve('web'));
  if (found) return localReq(found);
  throw new Error('playwright not found; run `npm install` in web/ or repo root');
}

const { chromium } = loadPlaywright();
const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const hasFlag = k => process.argv.includes(k);

const WEB = path.resolve('web');
const OUT = path.resolve(arg('--out', hasFlag('--turnaround') ? 'build/cast_turnaround.png' : 'build/frames'));
const isFileOut = /\.(png|jpg|jpeg)$/i.test(OUT);
fs.mkdirSync(isFileOut ? path.dirname(OUT) : OUT, { recursive: true });

const THREE_FALLBACK = findPkg('three', WEB);
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.glb': 'model/gltf-binary' };
const srv = http.createServer((q, r) => {
  const cleanUrl = decodeURIComponent(q.url.split('?')[0]);
  let p = path.join(WEB, cleanUrl);
  if (!fs.existsSync(p) && cleanUrl.startsWith('/node_modules/three/') && THREE_FALLBACK) {
    p = path.join(THREE_FALLBACK, cleanUrl.slice('/node_modules/three/'.length));
  }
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
for (let w = 0; w < 3; w++) await page.evaluate(() => window.renderFrame(1));

if (hasFlag('--turnaround')) {
  // Cast Gate G1 turnaround strip: full cast close-up at frame 1 and midpoint poses
  const N = await page.evaluate(() => window.FRAMES);
  const picks = [...new Set([1, Math.max(1, Math.round(N * 0.25)), Math.max(1, Math.round(N * 0.5)), Math.max(1, Math.round(N * 0.75)), N])].slice(0, 4);
  const url = await page.evaluate(async picks => {
    const out = document.createElement('canvas'); out.width = 1920; out.height = 1080;
    const g = out.getContext('2d');
    const c = document.getElementById('c');
    const positions = [[0, 0], [960, 0], [0, 540], [960, 540]];
    for (let i = 0; i < picks.length; i++) {
      window.renderFrame(picks[i]);
      const [ox, oy] = positions[i];
      g.drawImage(c, 0, 0, 1920, 1080, ox, oy, 960, 540);
      g.fillStyle = 'rgba(0,0,0,0.6)'; g.fillRect(ox + 12, oy + 12, 130, 30);
      g.fillStyle = '#fff'; g.font = '700 18px sans-serif';
      g.fillText(`f_${String(picks[i]).padStart(4, '0')}`, ox + 22, oy + 33);
    }
    return out.toDataURL('image/png');
  }, picks);
  fs.writeFileSync(OUT, Buffer.from(url.split(',')[1], 'base64'));
  console.log(`turnaround -> ${OUT}`);
} else {
  const N = await page.evaluate(() => window.FRAMES);
  let list = arg('--frames', '') ? arg('--frames').split(',').map(Number) : null;
  if (!list) {
    const [a, b] = (arg('--range', `1-${N}`)).split('-').map(Number);
    list = [];
    for (let f = a; f <= b; f++) list.push(f);
  }
  const t0 = Date.now();
  const ext = arg('--ext', 'png');
  const mime = ext === 'jpg' ? 'image/jpeg' : 'image/png';
  const qual = ext === 'jpg' ? 0.95 : undefined;

  for (const f of list) {
    let url = '';
    for (let k = 0; k < 12; k++) {
      const res = await page.evaluate(({ f, mime, qual }) => {
        window.renderFrame(f);
        const c = document.getElementById('c'), x = c.getContext('2d');
        const top = x.getImageData(960, 8, 1, 1).data, bot = x.getImageData(960, 1070, 1, 1).data;
        return { ok: window.GLOK && top[3] > 0 && bot[3] > 0, url: c.toDataURL(mime, qual) };
      }, { f, mime, qual });
      url = res.url;
      if (res.ok) break;
      if (k === 11) console.log('WARN frame', f, 'never confirmed');
      await new Promise(r => setTimeout(r, 120));
    }
    const fname = isFileOut ? OUT : path.join(OUT, `f_${String(f).padStart(4, '0')}.${ext}`);
    fs.writeFileSync(fname, Buffer.from(url.split(',')[1], 'base64'));
    if (list.length > 30 && f % 90 === 0) {
      const s = (Date.now() - t0) / 1000;
      console.log(`  ${f}/${list[list.length - 1]} frames (${s.toFixed(1)} s)`);
    }
  }
  console.log(`rendered ${list.length} frame(s) in ${((Date.now() - t0) / 1000).toFixed(1)} s -> ${OUT}`);
}
await browser.close();
srv.close();
