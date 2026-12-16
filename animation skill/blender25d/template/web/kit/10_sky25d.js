// 10_sky25d.js: Generalized parallax 2.5D painted backdrop helper synced to the Blender camera horizon.
import * as THREE from 'three';

const TAU = Math.PI * 2;
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const makeRng = seed => {
  let s = seed | 0 || 1;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
};

export function createCoastalBackdrop(seedOffset = 0, theme = {}) {
  const islands = [0, 1].map(k => {
    const r = makeRng(71 + seedOffset + k), pts = [];
    let x = 0;
    while (x < 4400) {
      const w = 180 + r() * 340, hgt = (k === 0 ? 75 : 52) * (0.6 + r());
      pts.push([x, 0], [x + w * 0.25, -hgt * 0.78], [x + w * 0.55, -hgt], [x + w * 0.85, -hgt * 0.65], [x + w, 0]);
      x += w * 0.82;
    }
    return pts;
  });

  const clouds = Array.from({ length: 12 }, (_, i) => {
    const r = makeRng(91 + seedOffset + i);
    return { x: i * 380 + r() * 140, y: 80 + r() * 190, w: 150 + r() * 130, h: 46 + r() * 28, sp: 6 + r() * 6 };
  });

  const C = {
    skyTop: theme.skyTop || '#2b6ca3',
    skyMid: theme.skyMid || '#5ea3d1',
    skyLow: theme.skyLow || '#b8dcf0',
    sunCore: theme.sunCore || '#fdf4d0',
    cloudSh: theme.cloudSh || '#c4dbed',
    cloudLit: theme.cloudLit || '#f2f6fa',
    hillBack: theme.hillBack || '#2e6e65',
    hillFront: theme.hillFront || '#3e8577',
    waterDeep: theme.waterDeep || '#1b6f8a',
    waterShallow: theme.waterShallow || '#2a91a3',
    foam: theme.foam || '#e6f1f5',
    ground: theme.ground || '#d6ba88',
  };

  return function paintBackdrop(g, cam, sunDir, t, W, H, focalPx) {
    const f = new THREE.Vector3();
    cam.getWorldDirection(f);
    const head = Math.atan2(f.x, -f.z);
    const fl = new THREE.Vector3(f.x, 0, f.z).normalize();
    const far = cam.position.clone().addScaledVector(fl, 5000);
    far.y = 0;
    const hz = clamp((1 - far.project(cam).y) / 2 * H, -400, H + 400);

    const sky = g.createLinearGradient(0, 0, 0, Math.max(20, hz));
    sky.addColorStop(0, C.skyTop);
    sky.addColorStop(0.65, C.skyMid);
    sky.addColorStop(1, C.skyLow);
    g.fillStyle = sky;
    g.fillRect(0, 0, W, Math.max(0, hz) + 4);

    const sd = sunDir.clone().negate();
    if (sd.dot(f) > 0) {
      const q = cam.position.clone().addScaledVector(sd, 1000).project(cam);
      const sx = (q.x + 1) / 2 * W, sy = (1 - q.y) / 2 * H;
      g.fillStyle = 'rgba(255,244,200,0.38)';
      g.beginPath(); g.arc(sx, sy, 92, 0, TAU); g.fill();
      g.fillStyle = C.sunCore;
      g.beginPath(); g.arc(sx, sy, 44, 0, TAU); g.fill();
    }

    for (const c of clouds) {
      const cx = ((-head * focalPx * 0.45 + c.x + t * c.sp) % 4560 + 4560) % 4560 - 200;
      const cy = Math.min(hz - 45, c.y);
      g.fillStyle = C.cloudSh;
      for (const [ox, oy, rx, ry] of [
        [0, 6, c.w * 0.55, c.h * 0.55],
        [-c.w * 0.32, 13, c.w * 0.36, c.h * 0.42],
        [c.w * 0.34, 15, c.w * 0.38, c.h * 0.40],
      ]) {
        g.beginPath(); g.ellipse(cx + ox, cy + oy, rx, ry, 0, 0, TAU); g.fill();
      }
      g.fillStyle = C.cloudLit;
      for (const [ox, oy, rx, ry] of [
        [0, 0, c.w * 0.55, c.h * 0.55],
        [-c.w * 0.32, 7, c.w * 0.36, c.h * 0.42],
        [c.w * 0.34, 9, c.w * 0.38, c.h * 0.40],
      ]) {
        g.beginPath(); g.ellipse(cx + ox, cy + oy, rx, ry, 0, 0, TAU); g.fill();
      }
    }

    const seaTop = hz - 12, seaBot = hz + 108;
    islands.forEach((pts, k) => {
      const off = ((-head * focalPx * (0.55 + k * 0.25) % 4400) + 4400) % 4400;
      g.fillStyle = k === 0 ? C.hillBack : C.hillFront;
      for (const base of [-off, 4400 - off]) {
        g.beginPath(); g.moveTo(base, seaTop + 2);
        pts.forEach(([x, y]) => g.lineTo(base + x, seaTop + y));
        g.lineTo(base + 4400, seaTop + 2); g.closePath(); g.fill();
      }
    });

    g.fillStyle = C.waterDeep;
    g.fillRect(0, seaTop, W, (seaBot - seaTop) * 0.58);
    g.fillStyle = C.waterShallow;
    g.fillRect(0, seaTop + (seaBot - seaTop) * 0.58, W, (seaBot - seaTop) * 0.42);

    g.fillStyle = C.foam;
    g.beginPath(); g.moveTo(0, seaBot - 11);
    for (let x = 0; x <= W; x += 60) g.lineTo(x, seaBot - 9 + Math.sin(x * 0.02 + t * 2.2) * 3.5);
    g.lineTo(W, seaBot + 4); g.lineTo(0, seaBot + 4); g.closePath(); g.fill();

    g.fillStyle = C.ground;
    g.fillRect(0, seaBot, W, H - seaBot);
  };
}
