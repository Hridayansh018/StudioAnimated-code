// Render the 2D character layers that Blender puts on cards in the 3D sets.
//   node tools/export_layers.mjs                  every shot in episode.json -> layers/<shot>/<char>/<char>_0001.png + overlay + meta.json
//   node tools/export_layers.mjs --shot s02_close one shot
//   node tools/export_layers.mjs --sheets         cast sheets -> build/cast/<id>_sheet.png
//   node tools/export_layers.mjs --sweep          turn / walk sweeps for the glitch scan -> build/qa/sweep/<id>_<kind>/####.png
// Characters are drawn by rig/*.js (canvas). Every pixel is a function of t, so frames can render in any order, in parallel.
import { createRequire } from 'module';
import { readFileSync, readdirSync, writeFileSync, mkdirSync, rmSync } from 'fs';
import { resolve, join } from 'path';
import { pathToFileURL } from 'url';

const require = createRequire(resolve('package.json'));
const { chromium } = require('playwright');
const A = process.argv.slice(2), arg = (k, d) => { const i = A.indexOf('--' + k); return i < 0 ? d : A[i + 1]; }, flag = k => A.includes('--' + k);
const EPI = JSON.parse(readFileSync('episode.json', 'utf8')), FPS = EPI.fps;
const total = EPI.shots.reduce((s, x) => s + x.dur, 0);
const rig = readdirSync('rig').filter(f => f.endsWith('.js')).sort().map(f => `// ===== ${f}\n` + readFileSync(join('rig', f), 'utf8').replace(/^'use strict';\s*/, '')).join('\n');
mkdirSync('build', { recursive: true });
const page = 'build/rig.html';
writeFileSync(page, `<!doctype html><html><body style="margin:0;background:#000"><canvas id="c"></canvas><script>'use strict';
const B = { fps: ${FPS}, duration: ${total} };
${rig.replace(/<\/script/gi, '<\\/script')}
window.__layer = {};
window.renderChar = function (shot, ci, t) {
  const c = EP[shot].chars[ci], key = shot + ci; let cv = window.__layer[key];
  if (!cv) { cv = window.__layer[key] = mk(c.w, c.h); }
  const g = cv.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, c.w, c.h);
  const fr = c.frame(t), info = fr.draw(g) || {};
  const Lt = c.light || {}; // the set's light on the character: fill side -> key side tint, only where there is paint
  if (Lt.keyAmt || Lt.fillAmt) { g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-atop'; const k = (Lt.L ?? 1) > 0;
    g.fillStyle = lg(g, 0, 0, c.w, 0, [[0, k ? Lt.fill : Lt.key, k ? Lt.fillAmt : Lt.keyAmt], [0.5, '#000000', 0], [1, k ? Lt.key : Lt.fill, k ? Lt.keyAmt : Lt.fillAmt]]); g.fillRect(0, 0, c.w, c.h); g.globalCompositeOperation = 'source-over'; }
  return { png: cv.toDataURL('image/png'), world: fr.world, hand: info.hand || null, handDir: info.handDir || null };
};
window.renderOverlay = function (shot, t) { const g = CTX; g.setTransform(SC, 0, 0, SC, 0, 0); g.clearRect(0, 0, W, H); episodeOverlay(g, shot, t); return cv.toDataURL('image/png'); };
window.__ready = true;
</script></body></html>`);

const WORKERS = +arg('workers', 4);
async function openPages(n) {
  const b = await chromium.launch({ channel: process.env.PW_CHANNEL || 'chrome' }), pages = [];
  for (let i = 0; i < n; i++) { const p = await b.newPage(); p.on('pageerror', e => console.log('PAGE ERROR', e.message)); await p.goto(pathToFileURL(resolve(page)).href); await p.waitForFunction(() => window.__ready === true); pages.push(p); }
  return { b, pages };
}
const png = d => Buffer.from(d.slice(d.indexOf(',') + 1), 'base64');
const pad = i => String(i).padStart(4, '0');
async function parallel(pages, n, job) { let next = 0; await Promise.all(pages.map(async p => { while (next < n) { const i = next++; await job(p, i); } })); }

const { b, pages } = await openPages(WORKERS);
if (flag('sheets')) {
  mkdirSync('build/cast', { recursive: true });
  const ids = await pages[0].evaluate(() => Object.keys(CAST));
  for (const id of ids) { writeFileSync(`build/cast/${id}_sheet.png`, png(await pages[0].evaluate(id => renderCastSheet(id), id))); console.log(`cast sheet -> build/cast/${id}_sheet.png`); }
} else if (flag('sweep')) {
  const ids = await pages[0].evaluate(() => Object.keys(CAST)), N = 120;
  for (const id of ids) for (const kind of ['head', 'body']) {
    const dir = `build/qa/sweep/${id}_${kind}`; rmSync(dir, { recursive: true, force: true }); mkdirSync(dir, { recursive: true });
    await parallel(pages, N, async (p, i) => writeFileSync(join(dir, `f_${pad(i + 1)}.png`), png(await p.evaluate(([id, kind, i, N]) => { const cv = window.__sw || (window.__sw = mk(640, 760)); sweepFrame(id, kind, i, N, cv); return cv.toDataURL('image/png'); }, [id, kind, i, N]))));
    console.log(`sweep -> ${dir} (${N} frames)`);
  }
} else {
  const only = arg('shot');
  for (const shot of EPI.shots.filter(s => !only || s.id === only)) {
    const N = Math.round(shot.dur * FPS), dir = join('layers', shot.id); rmSync(dir, { recursive: true, force: true });
    const chars = await pages[0].evaluate(s => EP[s] ? EP[s].chars.map(c => ({ id: c.id, kind: c.kind, w: c.w, h: c.h, anchor: c.anchor, mPerPx: c.mPerPx })) : null, shot.id);
    if (!chars) { console.log(`no performance for ${shot.id} in rig/20_episode.js`); process.exit(1); }
    const meta = { shot: shot.id, fps: FPS, frames: N, chars: [] };
    for (const [ci, c] of chars.entries()) {
      const cd = join(dir, c.id); mkdirSync(cd, { recursive: true });
      const world = new Array(N), hand = new Array(N), handDir = new Array(N);
      await parallel(pages, N, async (p, i) => { const r = await p.evaluate(([s, ci, t]) => renderChar(s, ci, t), [shot.id, ci, i / FPS]);
        writeFileSync(join(cd, `${c.id}_${pad(i + 1)}.png`), png(r.png)); world[i] = r.world; hand[i] = r.hand; handDir[i] = r.handDir; });
      meta.chars.push({ ...c, world, hand, handDir });
    }
    const od = join(dir, 'overlay'); mkdirSync(od, { recursive: true });
    await parallel(pages, N, async (p, i) => writeFileSync(join(od, `ov_${pad(i + 1)}.png`), png(await p.evaluate(([s, t]) => renderOverlay(s, t), [shot.id, i / FPS]))));
    writeFileSync(join(dir, 'meta.json'), JSON.stringify(meta));
    console.log(`layers -> ${dir} (${N} frames, ${chars.length} character(s) + overlay)`);
  }
}
await b.close();
