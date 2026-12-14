'use strict';
// Flat-vector motion-comic kit (style study: projects/leon-borninlore-ref/STYLE_STUDY.md).
// Clean filled shapes, soft gradients, one key light per scene, glows, light cones, and the overlay layer
// (stamps, location tags, era pill, speech bubbles, captions, chapter card, Loreline seal).

E.back = t => { const c1 = 1.9, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); };

const F = {
  slab: 'Rockwell, "Rockwell Extra Bold", "Alfa Slab One", Georgia, serif',
  cond: '"Bahnschrift SemiBold Condensed", "Bahnschrift Condensed", "Arial Narrow", Impact, sans-serif',
  sans: '"Segoe UI", "Helvetica Neue", Arial, sans-serif',
  serif: 'Georgia, "Times New Roman", serif',
};

// ---------- fills ----------
function lg(g, x0, y0, x1, y1, stops) { const q = g.createLinearGradient(x0, y0, x1, y1); stops.forEach(([o, c, a]) => q.addColorStop(o, css(c, a ?? 1))); return q; }
function rg(g, x, y, r0, r1, stops) { const q = g.createRadialGradient(x, y, r0, x, y, r1); stops.forEach(([o, c, a]) => q.addColorStop(o, css(c, a ?? 1))); return q; }
function rr(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
function poly(g, pts, fill) { path(g, pts); g.fillStyle = fill; g.fill(); }
function vgrad(g, x, y, w, h, stops) { g.fillStyle = lg(g, 0, y, 0, y + h, stops); g.fillRect(x, y, w, h); }
// additive soft glow (lamps, headlights, windows)
function glow(g, x, y, r, col, a = 1) {
  g.save(); g.globalCompositeOperation = 'lighter';
  g.fillStyle = rg(g, x, y, 0, r, [[0, col, a], [0.25, col, a * 0.45], [1, col, 0]]);
  g.fillRect(x - r, y - r, r * 2, r * 2); g.restore();
}
// light cone from (x,y) toward angle ang (radians), half-spread sp, length len
function cone(g, x, y, ang, sp, len, col, a = 0.5) {
  g.save(); g.globalCompositeOperation = 'lighter';
  g.beginPath(); g.moveTo(x, y);
  g.lineTo(x + Math.cos(ang - sp) * len, y + Math.sin(ang - sp) * len);
  g.lineTo(x + Math.cos(ang + sp) * len, y + Math.sin(ang + sp) * len); g.closePath();
  g.fillStyle = rg(g, x, y, 0, len, [[0, col, a], [0.5, col, a * 0.35], [1, col, 0]]); g.fill(); g.restore();
}
// darken everything outside an ellipse (scene vignette, stronger than the global finish)
function vignette(g, a = 0.6, col = '#05070c') {
  g.fillStyle = rg(g, W / 2, H / 2, H * 0.35, H * 1.05, [[0, col, 0], [1, col, a]]); g.fillRect(0, 0, W, H);
}
// one flat haze band (depth: far layers sit behind it)
function haze(g, y0, y1, col, a) { vgrad(g, 0, y0, W, y1 - y0, [[0, col, 0], [0.5, col, a], [1, col, 0]]); }

// ---------- camera ----------
// cam(g, cx, cy, z): world point (cx, cy) lands at screen centre, zoomed by z
function cam(g, cx, cy, z = 1, rot = 0) { g.translate(W / 2, H / 2); g.scale(z, z); if (rot) g.rotate(rot); g.translate(-cx, -cy); }
// screen shake (deterministic): amp px, decays over dur after t0
function kick(t, t0, amp = 14, dur = 0.35, seed = 3) {
  if (t < t0 || t > t0 + dur) return [0, 0];
  const k = 1 - (t - t0) / dur, f = (t - t0) * 60; return [n1(f, seed) * amp * k, n1(f, seed + 9) * amp * k];
}

// ---------- limbs and bodies ----------
// tapered segment from a to b with widths w0 -> w1, cel-shaded across its width (shadow side / base / rim)
function limb(g, a, b, w0, w1, pal, L = 1) {
  const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l;
  const p = [[a[0] + nx * w0 / 2, a[1] + ny * w0 / 2], [b[0] + nx * w1 / 2, b[1] + ny * w1 / 2], [b[0] - nx * w1 / 2, b[1] - ny * w1 / 2], [a[0] - nx * w0 / 2, a[1] - ny * w0 / 2]];
  const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, ww = Math.max(w0, w1) / 2;
  // gradient runs across the limb; flip so the lit side faces the key light (L = +1 light from screen right)
  const sx = nx * L >= 0 ? 1 : -1;
  const q = lg(g, mx - nx * ww * sx, my - ny * ww * sx, mx + nx * ww * sx, my + ny * ww * sx,
    [[0, pal.sh], [0.42, pal.sh], [0.47, pal.base], [0.86, pal.base], [0.9, pal.rim || pal.base], [1, pal.rim || pal.base]]);
  g.fillStyle = q;
  g.beginPath(); g.moveTo(p[0][0], p[0][1]); g.lineTo(p[1][0], p[1][1]);
  g.arc(b[0], b[1], w1 / 2, Math.atan2(ny, nx), Math.atan2(-ny, -nx), true);
  g.lineTo(p[3][0], p[3][1]);
  g.arc(a[0], a[1], w0 / 2, Math.atan2(-ny, -nx), Math.atan2(ny, nx), true);
  g.closePath(); g.fill();
}
const at = (p, len, ang) => [p[0] + Math.sin(ang) * len, p[1] + Math.cos(ang) * len];

// ---------- rain ----------
function rain(g, t, n, seed, col = '#a9c0e6', a = 0.35, slant = 0.18, speed = 1900, len = 46, area = [0, 0, W, H]) {
  g.save(); g.strokeStyle = css(col, a); g.lineWidth = 2; g.lineCap = 'round'; g.beginPath();
  const [ax, ay, aw, ah] = area;
  for (let i = 0; i < n; i++) {
    const r1 = hash(i, seed), r2 = hash(i, seed + 1), r3 = hash(i, seed + 2);
    const sp = speed * (0.7 + r3 * 0.6), y = ay + ((r2 * ah + t * sp) % (ah + len)) - len, x = ax + ((r1 * aw + (y - ay) * slant) % aw);
    const l = len * (0.6 + r3 * 0.8);
    g.moveTo(x, y); g.lineTo(x + l * slant, y + l);
  }
  g.stroke(); g.restore();
}

// ---------- overlays ----------
// red rubber stamp: punches in (scale 1.7 -> 1) with a tiny shake, distressed ink
function stamp(g, text, x, y, dt, o = {}) {
  if (dt < 0) return;
  const size = o.size || 64, rot = o.rot ?? -0.13, col = o.col || '#d1262b';
  const k = clamp(dt / 0.16), sc = lerp(1.75, 1, E.out3(k)), al = Math.min(1, k * 1.6) * (o.alpha ?? 1);
  const [sx, sy] = dt < 0.4 ? [n1(dt * 70, 4) * 5 * (1 - dt / 0.4), n1(dt * 70, 8) * 5 * (1 - dt / 0.4)] : [0, 0];
  g.save(); g.translate(x + sx, y + sy); g.rotate(rot); g.scale(sc, sc); g.globalAlpha = al;
  g.font = `700 ${size}px ${F.cond}`; g.textAlign = 'center'; g.textBaseline = 'middle';
  const w = g.measureText(text).width + size * 0.9, h = size * 1.45;
  // ink on its own layer so we can knock holes in it
  const c = stampBuf(w + 20, h + 20); const s = c.getContext('2d');
  s.clearRect(0, 0, c.width, c.height); s.translate(c.width / 2, c.height / 2);
  s.strokeStyle = col; s.fillStyle = col; s.lineWidth = size * 0.075;
  rr(s, -w / 2, -h / 2, w, h, size * 0.12); s.stroke();
  s.lineWidth = size * 0.035; rr(s, -w / 2 + size * 0.14, -h / 2 + size * 0.14, w - size * 0.28, h - size * 0.28, size * 0.07); s.stroke();
  s.font = `700 ${size}px ${F.cond}`; s.textAlign = 'center'; s.textBaseline = 'middle'; s.fillText(text, 0, size * 0.04);
  s.globalCompositeOperation = 'destination-out'; s.setTransform(1, 0, 0, 1, 0, 0);
  const seed = (text.length * 131) | 0;
  for (let i = 0; i < 70; i++) { s.globalAlpha = 0.35 + hash(i, seed) * 0.6; s.beginPath(); s.arc(hash(i, seed + 1) * c.width, hash(i, seed + 2) * c.height, 1 + hash(i, seed + 3) * size * 0.05, 0, TAU); s.fill(); }
  s.globalAlpha = 1; s.globalCompositeOperation = 'source-over';
  g.globalAlpha = al * 0.92; g.drawImage(c, -c.width / 2, -c.height / 2);
  g.restore();
}
let _stb = null; function stampBuf(w, h) { if (!_stb || _stb.width < w || _stb.height < h) _stb = mk(Math.max(w, _stb ? _stb.width : 0), Math.max(h, _stb ? _stb.height : 0)); return _stb; }

// cream location tag: bold place name + small subtitle, slightly rotated, pops in
function locTag(g, title, sub, x, y, dt, o = {}) {
  if (dt < 0) return;
  const k = E.back(clamp(dt / 0.35)), out = o.out != null ? 1 - clamp((dt - o.out) / 0.3) : 1;
  g.save(); g.translate(x, y); g.rotate(o.rot ?? -0.045); g.scale(k, k); g.globalAlpha = Math.min(1, dt / 0.15) * out;
  g.font = `800 38px ${F.sans}`; const tw = g.measureText(title).width;
  g.font = `600 16px ${F.sans}`; const sw = g.measureText(sub).width;
  const w = Math.max(tw, sw) + 56, h = 84;
  g.fillStyle = 'rgba(0,0,0,0.35)'; rr(g, -w / 2 + 4, -h / 2 + 7, w, h, 16); g.fill();
  g.fillStyle = '#f1e8d2'; rr(g, -w / 2, -h / 2, w, h, 16); g.fill();
  g.strokeStyle = '#2b2320'; g.lineWidth = 3; rr(g, -w / 2 + 6, -h / 2 + 6, w - 12, h - 12, 11); g.stroke();
  g.fillStyle = '#231b17'; g.textAlign = 'center'; g.textBaseline = 'alphabetic';
  g.font = `800 38px ${F.sans}`; g.fillText(title, 0, 8);
  g.font = `600 16px ${F.sans}`; g.fillStyle = '#6a5a4c'; g.fillText(sub, 0, 30);
  g.restore();
}
// slim dark era pill, top right
function eraPill(g, text, a = 1) {
  if (a <= 0) return;
  g.save(); g.globalAlpha = a; g.font = `700 17px ${F.sans}`;
  const sp = text.split('').join(' '), w = g.measureText(sp).width + 44, x = W - 60 - w, y = 46;
  g.fillStyle = 'rgba(12,12,16,0.82)'; rr(g, x, y, w, 36, 18); g.fill();
  g.strokeStyle = 'rgba(240,230,210,0.55)'; g.lineWidth = 1.5; rr(g, x + 4, y + 4, w - 8, 28, 14); g.stroke();
  g.fillStyle = '#efe6d2'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(sp, x + w / 2, y + 19);
  g.restore();
}
// white speech bubble with a tail toward (tx, ty), pops in with overshoot
function bubble(g, lines, x, y, tx, ty, dt, o = {}) {
  if (dt < 0) return;
  const k = E.back(clamp(dt / 0.3)), fs = o.size || 34;
  g.save(); g.font = `800 ${fs}px ${F.sans}`;
  const w = Math.max(...lines.map(l => g.measureText(l).width)) + fs * 1.4, h = lines.length * fs * 1.2 + fs * 0.9;
  g.translate(x, y); g.scale(k, k); g.globalAlpha = Math.min(1, dt / 0.12);
  const lx = tx - x, ly = ty - y;
  g.fillStyle = 'rgba(0,0,0,0.3)'; rr(g, -w / 2 + 5, -h / 2 + 8, w, h, h * 0.36); g.fill();
  g.fillStyle = '#fbfbf7'; g.beginPath(); g.moveTo(-w * 0.12, h / 2 - 4); g.lineTo(lx, ly); g.lineTo(w * 0.08, h / 2 - 4); g.closePath(); g.fill();
  rr(g, -w / 2, -h / 2, w, h, h * 0.36); g.fill();
  g.fillStyle = '#111'; g.textAlign = 'center'; g.textBaseline = 'middle';
  lines.forEach((l, i) => g.fillText(l, 0, (i - (lines.length - 1) / 2) * fs * 1.2 + 2));
  g.restore();
}
// red pen: draws a polyline progressively (prog 0..1), slightly wobbly marker stroke
function pen(g, pts, prog, col = '#d1262b', w = 9) {
  if (prog <= 0) return;
  const d = densify(pts, false, 6), n = Math.max(2, Math.floor(d.length * clamp(prog)));
  g.save(); g.strokeStyle = col; g.lineWidth = w; g.lineCap = 'round'; g.lineJoin = 'round'; g.globalAlpha = 0.92;
  g.beginPath(); for (let i = 0; i < n; i++) { const p = d[i], j = n1(i * 0.4, 21) * 1.6; i ? g.lineTo(p[0] + j, p[1] - j) : g.moveTo(p[0], p[1]); } g.stroke(); g.restore();
}
function ellipsePts(cx, cy, rx, ry, a0 = -2.2, turns = 1.08, n = 48) { const o = []; for (let i = 0; i <= n; i++) { const a = a0 + TAU * turns * i / n; o.push([cx + Math.cos(a) * rx * (1 + 0.04 * Math.sin(i)), cy + Math.sin(a) * ry]); } return o; }

// burned-in narration caption: bold sans, dark 8-way outline, feathered bottom scrim (project caption standard)
function caption(g, lines, a) {
  if (a <= 0 || !lines.length) return;
  g.save(); g.globalAlpha = a;
  g.fillStyle = lg(g, 0, H * 0.72, 0, H, [[0, '#000000', 0], [1, '#000000', 0.5]]); g.fillRect(0, H * 0.72, W, H * 0.28);
  g.font = `700 44px ${F.sans}`; g.textAlign = 'center'; g.textBaseline = 'alphabetic';
  const y0 = H - 92 - (lines.length - 1) * 56;
  lines.forEach((l, i) => {
    const y = y0 + i * 56;
    g.fillStyle = 'rgba(0,0,0,0.85)';
    for (const [dx, dy] of [[-3, 0], [3, 0], [0, -3], [0, 3], [-2, -2], [2, -2], [-2, 2], [2, 2]]) g.fillText(l, W / 2 + dx, y + dy);
    g.fillStyle = '#f7f3ea'; g.fillText(l, W / 2, y);
  });
  g.restore();
}
function wrap(g, text, maxW) {
  const words = text.split(' '), out = []; let cur = '';
  for (const w of words) { const t = cur ? cur + ' ' + w : w; if (g.measureText(t).width > maxW && cur) { out.push(cur); cur = w; } else cur = t; }
  if (cur) out.push(cur); return out;
}

// Loreline seal (simplified from branding/loreline): navy disc, gold ring, mountain + sun, winding gold path
function seal(g, x, y, r, a = 1) {
  g.save(); g.globalAlpha = a; g.translate(x, y);
  g.fillStyle = '#1b2236'; g.beginPath(); g.arc(0, 0, r, 0, TAU); g.fill();
  g.strokeStyle = '#d9a441'; g.lineWidth = r * 0.1; g.beginPath(); g.arc(0, 0, r * 0.9, 0, TAU); g.stroke();
  g.save(); g.beginPath(); g.arc(0, 0, r * 0.82, 0, TAU); g.clip();
  g.fillStyle = rg(g, 0, -r * 0.25, 0, r * 0.55, [[0, '#ffd27a'], [0.55, '#f0a73a'], [1, '#f0a73a', 0]]); g.beginPath(); g.arc(0, -r * 0.25, r * 0.55, 0, TAU); g.fill();
  poly(g, [[-r * 0.55, r * 0.2], [-r * 0.12, -r * 0.42], [0, -r * 0.3], [r * 0.12, -r * 0.5], [r * 0.6, r * 0.2]], '#2a3350');
  poly(g, [[-r * 0.12, -r * 0.42], [0, -r * 0.3], [r * 0.12, -r * 0.5], [r * 0.2, -r * 0.36], [r * 0.02, -r * 0.2], [-r * 0.06, -r * 0.3]], '#e8eef8');
  // open book
  poly(g, [[-r * 0.75, r * 0.15], [-r * 0.05, r * 0.25], [-r * 0.05, r * 0.72], [-r * 0.75, r * 0.6]], '#efe2c3');
  poly(g, [[r * 0.75, r * 0.15], [r * 0.05, r * 0.25], [r * 0.05, r * 0.72], [r * 0.75, r * 0.6]], '#e3d2ad');
  g.strokeStyle = '#e6a63a'; g.lineWidth = r * 0.13; g.lineCap = 'round'; g.beginPath(); g.moveTo(0, r * 0.62); g.bezierCurveTo(-r * 0.3, r * 0.35, r * 0.3, r * 0.15, 0, -r * 0.18); g.stroke();
  g.restore(); g.restore();
}
function watermark(g, a = 0.7) {
  g.save(); g.globalAlpha = a; seal(g, 52, H - 46, 17);
  g.font = `italic 600 24px ${F.serif}`; g.fillStyle = '#efe6d2'; g.textAlign = 'left'; g.textBaseline = 'middle';
  g.shadowColor = 'rgba(0,0,0,0.6)'; g.shadowBlur = 6; g.fillText('Loreline', 78, H - 45); g.restore();
}
// chapter card: black, seal, letter-spaced small caps, decorative serif title
function chapterCard(g, kicker, title, dt) {
  g.fillStyle = '#0b0a0d'; g.fillRect(0, 0, W, H);
  g.fillStyle = rg(g, W / 2, H / 2, 0, H * 0.7, [[0, '#1c1620', 0.9], [1, '#0b0a0d', 0]]); g.fillRect(0, 0, W, H);
  const a1 = clamp((dt - 0.15) / 0.5), a2 = clamp((dt - 0.45) / 0.6), a3 = clamp((dt - 0.9) / 0.6);
  seal(g, W / 2, H / 2 - 120, 34, a1);
  g.save(); g.textAlign = 'center'; g.textBaseline = 'middle';
  g.globalAlpha = a2; g.font = `600 22px ${F.serif}`; g.fillStyle = '#c9b48d'; g.fillText(kicker.split('').join('  '), W / 2, H / 2 - 50);
  g.globalAlpha = a2; g.font = `italic 700 76px ${F.serif}`; g.fillStyle = '#f2e8d4'; g.fillText(title, W / 2, H / 2 + 20 - 10 * (1 - E.out3(a2)));
  g.globalAlpha = a3; g.font = `italic 500 26px ${F.serif}`; g.fillStyle = '#a99777'; g.fillText('a Loreline story', W / 2, H / 2 + 92);
  g.restore();
}
