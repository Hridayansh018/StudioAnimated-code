// Export the 2D rig as transparent layers for the Blender 2.5D test (street shot, 28-35 s).
//   node blender/export_layers.mjs      (run from the project folder after `node build.mjs`)
// Writes blender/layers/leon/leon_0001.png..., overlay/ov_0001.png..., zombie.png, jeep.png and meta.json.
import { createRequire } from 'module';
import { mkdirSync, writeFileSync, rmSync } from 'fs';
import { resolve, join } from 'path';
import { pathToFileURL } from 'url';
const require = createRequire(import.meta.url);
const { chromium } = require('playwright');

const OUT = 'blender/layers', T0 = 28, FPS = 30, N = 210; // shot 6: C.s6 = 28 s to C.s7 = 35 s
rmSync(OUT, { recursive: true, force: true });
for (const d of ['leon', 'overlay']) mkdirSync(join(OUT, d), { recursive: true });
const png = d => Buffer.from(d.slice(d.indexOf(',') + 1), 'base64');

const b = await chromium.launch({ channel: process.env.PW_CHANNEL || 'chrome' });
const p = await b.newPage();
p.on('pageerror', e => console.log('PAGE ERROR', e.message));
await p.goto(pathToFileURL(resolve('build/leon-day-zero.html')).href + '?render=1&scale=1');
await p.waitForFunction(() => window.__ready === true);

// helpers inside the page: a transparent canvas, and the alpha bounding box of what was drawn
await p.evaluate(() => {
  window.__bbox = c => { const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let x0 = c.width, y0 = c.height, x1 = -1, y1 = -1;
    for (let y = 0; y < c.height; y++) for (let x = 0; x < c.width; x++) if (d[(y * c.width + x) * 4 + 3] > 8) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    return { x0, y0, x1, y1 }; };
  window.__crop = (c, bb, pad = 6) => { const w = bb.x1 - bb.x0 + 1 + pad * 2, h = bb.y1 - bb.y0 + 1 + pad * 2, o = mk(w, h); o.getContext('2d').drawImage(c, bb.x0 - pad, bb.y0 - pad, w, h, 0, 0, w, h); return o; };
});

// Leon: one image per frame on a fixed 520x1000 canvas, feet at (260, 960), same timing and pose as the 2D shot
const SW = 520, SH = 1000, FX = 260, FY = 960, FH = 880;
const meta = { fps: FPS, t0: T0, frames: N, sprite: { w: SW, h: SH, footX: FX, footY: FY }, leon: [], flicker: [] };
for (let f = 0; f < N; f++) {
  const r = await p.evaluate(([lt, SW, SH, FX, FY, FH]) => {
    const lx = kf(lt, [[0.9, 620], [6.6, 1300]], x => x), walking = lt > 0.9 && lt < 6.6;
    const c = mk(SW, SH), g = c.getContext('2d');
    actor(g, FX, FY, FH, walking ? walkPose((lx - 620) / 270) : standPose(), gradePal(LEON, NIGHT, 0.28), 1, { item1: lt > 4 ? 'flashlight' : null });
    return { lx, d: c.toDataURL('image/png'), fl: n1(on2(lt) * 3, 4) > 0.75 ? 0.35 : 1 };
  }, [f / FPS, SW, SH, FX, FY, FH]);
  writeFileSync(join(OUT, 'leon', `leon_${String(f + 1).padStart(4, '0')}.png`), png(r.d));
  meta.leon.push(r.lx); meta.flicker.push(r.fl);
}
// Leon's standing height in pixels (to scale the plane to 1.8 m)
meta.leonBox = await p.evaluate(([SW, SH, FX, FY, FH]) => { const c = mk(SW, SH); actor(c.getContext('2d'), FX, FY, FH, standPose(), gradePal(LEON, NIGHT, 0.28), 1, {}); return __bbox(c); }, [SW, SH, FX, FY, FH]);

// the infected man (still pose, as in the 2D shot) and the parked jeep, cropped to their outlines
for (const [name, code] of [
  ['zombie', `actor(g, 500, 960, 880, mixPose(standPose(), shamblePose(0.15), 0.4), gradePal(ZOMB, NIGHT, 0.35), -1, { flip: 1 })`],
  ['jeep', `jeepSide(g, 1000, 800, 1.6, { t: 0, lights: false })`],
]) {
  const r = await p.evaluate(code => { const c = mk(2000, 1100), g = c.getContext('2d'); eval(code); const bb = __bbox(c); return { bb, d: __crop(c, bb).toDataURL('image/png') }; }, code);
  writeFileSync(join(OUT, `${name}.png`), png(r.d)); meta[name] = { w: r.bb.x1 - r.bb.x0 + 13, h: r.bb.y1 - r.bb.y0 + 13 };
}

// captions and tags, same as the 2D overlay, on transparent 1920x1080 frames
for (let f = 0; f < N; f++) {
  const d = await p.evaluate(t => { const c = mk(W, H), g = c.getContext('2d'); overlay(g, t); return c.toDataURL('image/png'); }, T0 + f / FPS);
  writeFileSync(join(OUT, 'overlay', `ov_${String(f + 1).padStart(4, '0')}.png`), png(d));
}
writeFileSync(join(OUT, 'meta.json'), JSON.stringify(meta));
await b.close();
console.log(`layers -> ${OUT}  leon box ${JSON.stringify(meta.leonBox)}  zombie ${JSON.stringify(meta.zombie)}  jeep ${JSON.stringify(meta.jeep)}`);
