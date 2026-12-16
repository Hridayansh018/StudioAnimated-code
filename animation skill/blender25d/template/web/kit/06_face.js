'use strict';
// ================= Loreline face kit: heads that turn from front to three-quarter, and act =================
// Style rules (taken from our style study of flat motion-comic channels, rebuilt in our own code):
//  - long face, widest at the cheekbones, straight jaw lines into a squared chin
//  - heavy outer ink (heavier on the shadow side), thin warm-brown lines inside the face
//  - ONE hard-edged cel shadow plane on the far side of the face, plus cut shadows: nose side, under the nose, under the lip, under the jaw
//  - a cool rim light along the shadow edge
//  - small almond eyes under a heavy upper lid, low thick brows; the nose is drawn by its shadow plane; small mouth + under-lip shadow
//  - hair = a flat mass + tapered strand shapes and highlight streaks (per character, see 07_cast.js)
// The head is a small 3D model (stacked elliptical sections) projected with yaw / pitch, so one drawing turns and nods.
// Units: head-local, origin at eye level on the face centre line; crown ~ -156, chin ~ +116 (head ~ 272 tall at s = 1).

// ---------- small shared helpers ----------
const sband = (a, b, x) => { const u = clamp((x - a) / (b - a)); return u * u * (3 - 2 * u); };
function pk(keys, y) { if (y <= keys[0][0]) return keys[0][1]; for (let i = 1; i < keys.length; i++) if (y <= keys[i][0]) { const [a, va] = keys[i - 1], [b, vb] = keys[i]; return va + (vb - va) * (y - a) / (b - a); } return keys[keys.length - 1][1]; }
function spath(g, pts, closed = true) { // smooth path through points (midpoint quadratics)
  const n = pts.length; g.beginPath();
  if (!closed) { g.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < n - 1; i++) g.quadraticCurveTo(pts[i][0], pts[i][1], (pts[i][0] + pts[i + 1][0]) / 2, (pts[i][1] + pts[i + 1][1]) / 2); g.lineTo(pts[n - 1][0], pts[n - 1][1]); return; }
  g.moveTo((pts[n - 1][0] + pts[0][0]) / 2, (pts[n - 1][1] + pts[0][1]) / 2);
  for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n]; g.quadraticCurveTo(p[0], p[1], (p[0] + q[0]) / 2, (p[1] + q[1]) / 2); }
  g.closePath();
}
function gradePal(p, to, amt) {
  if (p == null || typeof p === 'boolean' || typeof p === 'number') return p;
  if (typeof p === 'string') return p[0] === '#' ? mixv(p, to, amt) : p;
  if (typeof p === 'function') return p;
  const o = {}; for (const k in p) o[k] = gradePal(p[k], to, amt); return o;
}
const _bufs = {};
function buf(name) { if (!_bufs[name]) _bufs[name] = mk(W * SC, H * SC); const c = _bufs[name], x = c.getContext('2d'); x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; x.filter = 'none'; x.clearRect(0, 0, c.width, c.height); return c; }
// draw fn into a layer, tint it with light() only where it has paint, then composite (coloured key / rim light on characters)
function litLayer(g, fn, light) {
  const A = buf('litA'), a = A.getContext('2d'); a.setTransform(g.getTransform()); fn(a);
  a.globalCompositeOperation = 'source-atop'; light(a); a.globalCompositeOperation = 'source-over';
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(A, 0, 0); g.restore();
}

// ---------- expressions ----------
// bi / bo: inner / outer brow raise, kn: brow knit, ab: one brow up (+x side), lu: upper lid opening (1 = rest), ll: lower lid raise (squint),
// mo: mouth open (also drops the jaw), mw: mouth width (-1 pucker .. 1 wide), sm: smile (-1 frown .. 1), as: one-sided smile (+x side),
// sn: sneer (upper lip lifts, nose wrinkles), te: teeth showing, pu: pupil size, gx / gy: gaze bias (-1..1)
const FX_KEYS = ['bi', 'bo', 'kn', 'ab', 'lu', 'll', 'mo', 'mw', 'sm', 'as', 'sn', 'te', 'pu', 'gx', 'gy'];
const FACE0 = { bi: 0, bo: 0, kn: 0, ab: 0, lu: 1, ll: 0, mo: 0, mw: 0, sm: 0, as: 0, sn: 0, te: 0, pu: 1, gx: 0, gy: 0 };
const EXPR = {
  neutral: {},
  determined: { bi: -0.4, bo: 0.05, kn: 0.55, lu: 0.8, ll: 0.3, sm: -0.15, mw: -0.05 },
  wary: { bi: -0.2, bo: 0.2, kn: 0.35, ab: 0.25, lu: 0.86, ll: 0.35, sm: -0.2, gx: 0.35 },
  worried: { bi: 0.75, bo: -0.25, kn: 0.55, lu: 1.05, sm: -0.4, mo: 0.05 },
  fear: { bi: 0.95, bo: 0.2, kn: 0.6, lu: 1.35, mo: 0.28, mw: 0.35, sm: -0.35, te: 0.7, pu: 0.72 },
  shocked: { bi: 1, bo: 0.95, lu: 1.5, mo: 0.6, mw: -0.45, te: 0.35, pu: 0.68 },
  surprised: { bi: 0.85, bo: 0.75, lu: 1.3, mo: 0.32, mw: -0.55, pu: 0.85 },
  angry: { bi: -0.85, bo: 0.25, kn: 1, lu: 0.92, ll: 0.3, sm: -0.4, sn: 0.25, mo: 0.1, te: 0.7, mw: 0.25 },
  furious: { bi: -1, bo: 0.35, kn: 1, lu: 1.12, ll: 0.2, mo: 0.5, mw: 0.65, sm: -0.55, sn: 0.65, te: 1, pu: 0.8 },
  sad: { bi: 0.65, bo: -0.45, kn: 0.35, lu: 0.78, sm: -0.55, gy: 0.45 },
  grief: { bi: 0.95, bo: -0.55, kn: 0.75, lu: 0.55, ll: 0.35, mo: 0.22, mw: 0.3, sm: -0.85, te: 0.25, gy: 0.5 },
  smug: { bi: -0.15, bo: 0.2, ab: 0.35, lu: 0.7, ll: 0.3, sm: 0.4, as: 0.9 },
  skeptical: { bi: -0.35, bo: 0.1, ab: 0.95, lu: 0.84, sm: -0.12, as: -0.5, kn: 0.2 },
  relieved: { bi: 0.4, bo: -0.15, lu: 0.68, sm: 0.35, mo: 0.06, gy: 0.15 },
  smile: { bi: 0.12, lu: 0.86, ll: 0.5, sm: 0.8, mw: 0.35, mo: 0.12, te: 0.8 },
  laugh: { bi: 0.35, bo: 0.2, lu: 0.35, ll: 0.85, sm: 1, mw: 0.55, mo: 0.62, te: 1 },
  pain: { bi: 0.65, bo: -0.3, kn: 1, lu: 0.25, ll: 0.65, mo: 0.32, mw: 0.75, sm: -0.6, te: 1, sn: 0.35 },
  disgust: { bi: -0.45, kn: 0.6, lu: 0.74, ll: 0.55, sn: 1, sm: -0.45, as: 0.4, mo: 0.12, te: 0.6 },
  thinking: { bi: -0.1, bo: 0.1, ab: 0.45, lu: 0.8, sm: -0.12, as: -0.45, gx: 0.6, gy: -0.6 },
};
function expr(name, k = 1) { const e = EXPR[name] || {}, o = {}; for (const key of FX_KEYS) o[key] = FACE0[key] + ((e[key] ?? FACE0[key]) - FACE0[key]) * k; return o; }
function mixExpr(a, b, u) { const o = {}; for (const k of FX_KEYS) o[k] = a[k] + (b[k] - a[k]) * u; return o; }
// expression track: [[t, 'fear', strength?], ...] -> t => params. Fast attack with a small overshoot, then hold (cartoon acting).
function faceTrack(keys, o = {}) {
  const ks = keys.map(([t, n, k]) => [t, typeof n === 'string' ? expr(n, (k ?? 1) * (o.strength ?? 1)) : Object.assign({}, FACE0, n)]);
  const dur = o.blend ?? 0.3;
  return t => {
    if (t <= ks[0][0]) return ks[0][1];
    let i = 0; while (i + 1 < ks.length && t >= ks[i + 1][0]) i++;
    const u = clamp((t - ks[i][0]) / dur); if (i === 0 || u >= 1) return ks[i][1];
    return mixExpr(ks[i - 1][1], ks[i][1], E.out3(u) + 0.12 * Math.sin(Math.PI * u) * u);
  };
}
// natural blinks every 2.2-4.6 s (one in five doubled), plus forced blinks (e.g. on a head turn)
function blinkTrack(seed = 1, at = []) {
  const ts = [...at]; let t = 0.5 + hash(seed, 1) * 1.2, i = 0;
  while (t < 200) { ts.push(t); if (hash(seed + i, 3) < 0.2) ts.push(t + 0.26); t += 2.2 + hash(seed + i, 2) * 2.4; i++; }
  return tt => { let b = 0; for (const t0 of ts) { const d = tt - t0; if (d > -0.06 && d < 0.13) b = Math.max(b, d < 0 ? 1 + d / 0.06 : d < 0.03 ? 1 : 1 - (d - 0.03) / 0.1); } return clamp(b); };
}
// eye darts: hold a look for 0.5-1.6 s, then snap (60 ms) to a new nearby target
function dartTrack(seed = 1, amp = 0.2) {
  const ts = [0], tg = [[0, 0]]; let t = 0, i = 0;
  while (t < 200) { t += 0.5 + hash(seed + i, 5) * 1.1; ts.push(t); tg.push([(hash(seed + i, 6) * 2 - 1) * amp, (hash(seed + i, 7) * 2 - 1) * amp * 0.45]); i++; }
  return tt => { let lo = 0, hi = ts.length - 1; while (lo < hi) { const m = (lo + hi + 1) >> 1; if (ts[m] <= tt) lo = m; else hi = m - 1; }
    const a = tg[Math.max(0, lo - 1)], b = tg[lo], u = E.io2(clamp((tt - ts[lo]) / 0.06)); return [lerp(a[0], b[0], u), lerp(a[1], b[1], u)]; };
}
// lip sync from the line's text: each letter -> mouth shape [open, width, teeth]; letters spread evenly over [t0, t1]
const VIS = { a: [0.72, 0.2, 0.6], e: [0.45, 0.6, 0.8], i: [0.36, 0.7, 0.9], o: [0.55, -0.75, 0.2], u: [0.34, -0.9, 0.1], y: [0.36, 0.55, 0.8], w: [0.16, -0.95, 0],
  m: [0, -0.1, 0], b: [0, -0.1, 0], p: [0, -0.1, 0], f: [0.08, 0.25, 1], v: [0.08, 0.25, 1], l: [0.3, 0.2, 0.8], t: [0.22, 0.3, 1], d: [0.24, 0.3, 1], s: [0.14, 0.5, 1], ' ': [0.03, 0, 0.2], _: [0.26, 0.2, 0.7] };
function talkTrack(lines) {
  const Ls = lines.map(([t0, t1, s]) => ({ t0, t1, ch: s.toLowerCase().replace(/[^a-z ]/g, '').replace(/ +/g, ' ') }));
  return t => {
    const l = Ls.find(q => t >= q.t0 && t < q.t1); if (!l) return null;
    const n = l.ch.length, x = (t - l.t0) / (l.t1 - l.t0) * n, i = Math.floor(x), u = E.io2(x - i);
    const v = c => VIS[c] || VIS._, a = v(l.ch[i] || ' '), b = v(l.ch[i + 1] || ' ');
    const env = clamp(Math.min((t - l.t0) / 0.07, (l.t1 - t) / 0.1));
    return { mo: lerp(a[0], b[0], u) * env, mw: lerp(a[1], b[1], u), te: lerp(a[2], b[2], u) };
  };
}
const lineAt = (lines, t) => (lines.find(q => t >= q[0] - 0.1 && t < q[1] + 0.5) || [])[2] || '';

// ---------- the head model: half-width w, half-depth d and forward centre c of each horizontal section ----------
const HEAD = {
  w: [[-156, 0.0], [-148, 34.0], [-134, 56.0], [-110, 68.0], [-80, 74.0], [-40, 77.0], [-12, 80.0], [18, 78.0], [44, 70.0], [66, 58.7], [84, 44.3], [98, 31.6], [108, 23.9], [116, 19.1]],
  d: [[-156, 0], [-148, 50], [-134, 74], [-110, 88], [-60, 92], [-12, 92], [18, 90], [44, 80], [66, 63], [84, 50], [98, 42], [116, 34]],
  c: [[-156, -6], [-100, -6], [-12, 0], [18, 4], [44, 15], [66, 29], [84, 40], [98, 48], [116, 54]],
};
const NOSE = [[-18, 3], [-4, 6], [14, 12], [30, 19], [38, 22], [44, 16], [48, 6], [51, 1]]; // how far the nose stands off the face, by height

// face(g, x, y, s, ch, o): ch = character from 07_cast.js; o = { yaw, pitch, roll, L, rim, expr, blink, gaze: [gx, gy], talk }
function face(g, x, y, s, ch, o = {}) {
  const pal = ch.pal, yaw = Math.atan2(Math.sin(o.yaw || 0), Math.cos(o.yaw || 0)), pitch = clamp(o.pitch || 0, -0.25, 0.25), L = o.L ?? 1, sig = L > 0 ? -1 : 1; // sig = shadow side
  const ex = Object.assign({}, FACE0, o.expr || {});
  if (o.talk) { ex.mo = ex.mo * 0.35 + o.talk.mo; ex.mw = lerp(ex.mw, o.talk.mw, 0.75); ex.te = Math.max(ex.te * 0.5, o.talk.te); }
  const blink = clamp(o.blink || 0), gz = o.gaze || [0, 0], gx = clamp(ex.gx + gz[0], -1, 1), gy = clamp(ex.gy + gz[1], -1, 1);
  const jaw = clamp(ex.mo) * 0.9, cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch);
  const J = yy => yy + jaw * 15 * clamp((yy - 46) / 62);
  const P = (px, py, pz) => { const X = px * cy + pz * sy, Z = -px * sy + pz * cy; return [X, py * cp + Z * sp]; };
  const sec = yy => {
    const k = pal.fem ? (yy > 20 ? lerp(0.99, 0.93, clamp((yy - 20) / 96)) : 0.99) : 1;
    return [pk(HEAD.w, yy) * k, pk(HEAD.d, yy) * (pal.fem ? 0.96 : 1), pk(HEAD.c, yy)];
  };
  const phiOf = (fx, yy) => Math.asin(clamp(fx / Math.max(1, sec(yy)[0]), -0.999, 0.999));
  const S = (fx, yy, out = 0) => { const [w, d, c] = sec(yy), ph = Math.asin(clamp(fx / Math.max(1, w), -0.999, 0.999)); return P(fx + out * Math.sin(ph), J(yy), c + (d + out) * Math.cos(ph)); };
  const A = (ph, yy, out = 0) => { const [w, d, c] = sec(yy); return P((w + out) * Math.sin(ph), J(yy), c + (d + out) * Math.cos(ph)); };
  const sil = (side, yy, grow = 0) => { const [w, d, c] = sec(yy), W_ = w + grow, D_ = d + grow; return [c * sy + side * Math.sqrt(W_ * W_ * cy * cy + D_ * D_ * sy * sy), J(yy) * cp + c * cy * sp]; };
  const fore = (fx, yy) => clamp(Math.cos(phiOf(fx, yy) + yaw), 0.2, 1);
  const fvis = (fx, yy, a = 0.12, b = 0.42) => sband(a, b, Math.cos(phiOf(fx, yy) + yaw));   // 1 facing camera -> 0 near the limb / behind
  const faceVis = sband(0.12, 0.45, Math.cos(yaw));   // 1 facing camera -> 0 near the limb / behind
  if (Math.cos(yaw) < -0.28) return;                  // turned away: pure 3D sculpted back hair shows cleanly
  const N = yy => { const [, d, c] = sec(yy); return P(0, J(yy), c + d + pk(NOSE, yy)); }; // nose ridge point
  const LC = css(pal.line), FL = pal.fl;
  const ink = (w = 2.4, col = LC) => { g.strokeStyle = col; g.lineWidth = w; g.lineJoin = 'round'; g.lineCap = 'round'; g.stroke(); };
  const fink = (w, a) => { g.strokeStyle = css(FL, a); g.lineWidth = w; g.lineJoin = 'round'; g.lineCap = 'round'; g.stroke(); };
  const line = (pts, w, a) => { spath(g, pts, false); fink(w, a); };
  // Av: like A, but a point that has rotated behind the visible edge (limb) stays pinned on it, so nothing folds back over the face
  const Av = (ph, yy, out = 0) => A(clamp(ph, -Math.PI / 2 - yaw + 0.03, Math.PI / 2 - yaw - 0.03), yy, out);
  const H = { yaw, pitch, L, sig, S, A, Av, P, sil, fore, N, J, sec, ex, pal, ink, fink, spath, sy, cy, sstep: sband };

  g.save(); g.translate(x, y); g.scale(s * (pal.headW || 1.08), s * (pal.headH || 0.95));
  if (o.roll) { g.translate(0, 130); g.rotate(o.roll); g.translate(0, -130); }
  const M0 = g.getTransform();
  H.neck = () => { // neck stays mostly put; its top follows the head a little
    const t = 10 * sy, nk = [[-44 + t, 50], [-46, 150], [-52, 205], [54, 205], [48, 150], [46 + t, 50]];
    spath(g, nk); g.fillStyle = css(pal.skin.mid); g.fill();
    g.save(); spath(g, nk); g.clip();
    const jl = [-70, -50, -25, 0, 25, 50, 70].map(fx => { const p = S(fx, 112); return [p[0], p[1] + 26 + 10 * (1 - Math.abs(fx) / 70)]; }); // jaw's cast shadow on the neck
    path(g, [[-120, 0], ...jl, [120, 0]]); g.fillStyle = css(pal.skin.sh); g.fill();
    g.fillStyle = css(pal.skin.sh, 0.85); g.fillRect(sig < 0 ? -60 : 10 + t * 0.5, 0, 50, 220);
    line([[-24 + t, 120], [-14, 160], [-4, 196]], 1.4, 0.4); line([[26 + t, 120], [16, 160], [6, 196]], 1.4, 0.4);
    g.restore(); spath(g, nk); ink(2.6);
  };

  // ---- body (character draws torso, calls H.neck, then collar) and back hair ----
  if (ch.torso) ch.torso(g, H);
  if (ch.hairBack) ch.hairBack(g, H);

  // ---- head ----
  const LV = [-156, -150, -140, -126, -110, -90, -70, -50, -30, -12, 6, 22, 36, 48, 58, 68, 78, 88, 98, 108, 115];
  const head = (() => { const Lp = LV.map(yy => sil(-1, yy)), Rp = LV.map(yy => sil(1, yy)).reverse(); const a = Lp[Lp.length - 1], b = Rp[0]; return [...Lp, [lerp(a[0], b[0], 0.5), (a[1] + b[1]) / 2 + 3.5], ...Rp]; })();
  const headPath = () => spath(g, head); H.headPath = headPath;
  headPath(); g.fillStyle = css(pal.skin.base); g.fill();

  g.save(); headPath(); g.clip();
  // the one big cel shadow plane: between the terminator (fixed in the world, so it slides as the head turns) and the far edge
  const inT = [[-150, -0.1], [-100, 0], [-40, -0.04], [0, 0.0], [22, 0.07], [44, 0.17], [62, 0.1], [84, 0.03], [116, 0.0]];
  const term = [], edge = [];
  for (let yy = -156; yy <= 116; yy += 6) {
    const pl = sig * (0.7 - pk(inT, yy)) - yaw, pe = sig * Math.PI / 2 - yaw;
    if ((pe - pl) * sig > 0) { term.push(A(pl, yy)); edge.push(sil(sig, yy, 6)); }
  }
  if (term.length > 1) { path(g, [...term, ...edge.reverse()]); g.fillStyle = css(pal.skin.sh); g.fill(); }
  // light stubble on the jaw and upper lip
  g.globalAlpha = faceVis;
  if (pal.stubble) {
    const st = [[-82, 6], [-60, 36], [-40, 54], [-22, 57], [-8, 56], [0, 57], [8, 56], [22, 57], [40, 54], [60, 36], [82, 6]].map(([a, b]) => S(a, b));
    path(g, [[st[0][0] - 60, st[0][1]], ...st, [st[st.length - 1][0] + 60, st[st.length - 1][1]], [200, 300], [-200, 300]]); g.save(); g.filter = `blur(${4 * s * SC}px)`; g.fillStyle = css(pal.stubble, 0.16); g.fill(); g.restore();
    g.fillStyle = css(pal.stubble, 0.25); for (let i = 0; i < 70; i++) { const p = S((hash(i, 21) * 2 - 1) * 66, 62 + hash(i, 22) * 48); g.fillRect(p[0], p[1], 1.4, 1.4); }
  }
  // eye sockets: soft cut shadow under the inner brow, and the cheek hollow line on the shadow side
  for (const sd of [-1, 1]) { const c = S(sd * 21, -9); g.fillStyle = css(pal.skin.sh, sd === sig ? 0.28 : 0.12); g.beginPath(); g.ellipse(c[0], c[1], 7 * fore(sd * 21, -9), 6, 0, 0, TAU); g.fill(); }
  // nose: side shadow plane from the bridge to the wing, on the shadow side
  const nr = [-6, 4, 14, 24, 32, 38].map(N), ns = [38, 32, 24, 14, 4, -6].map(yy => S(sig * (yy > 24 ? 12 : 4 + yy * 0.25), yy, pk(NOSE, yy) * 0.3));
  path(g, [...nr, ...ns]); g.fillStyle = css(pal.skin.sh, 0.92); g.fill();
  { const c = S(0, 48, 6); g.fillStyle = css(pal.skin.sh); g.beginPath(); g.ellipse(c[0], c[1], 12 * fore(0, 48), 2.8, 0, 0, TAU); g.fill(); } // under the nose
  { const c = S(0, 85 + ex.mo * 20, 1); g.fillStyle = css(pal.skin.sh, 0.0); g.beginPath(); g.ellipse(c[0], c[1], 12 * fore(0, 85), 3, 0, 0, TAU); g.fill(); } // under the lower lip
  // lit side: thin highlight down the nose ridge
  spath(g, [-8, 6, 20, 32].map(yy => { const p = N(yy); return [p[0] - sig * 2.2, p[1]]; }), false); g.strokeStyle = css(pal.skin.rim, 0.25); g.lineWidth = 2; g.stroke();
  // cool rim light along the shadow-side edge
  g.save(); g.beginPath(); const nx = N(0)[0]; if (sig < 0) g.rect(-300, -300, 300 + nx - 20, 600); else g.rect(nx + 20, -300, 300, 600); g.clip();
  g.globalAlpha = 1; headPath(); g.strokeStyle = css(o.rim || pal.rimLight || '#9fc2ff', 0.55); g.lineWidth = 8; g.stroke(); g.restore();
  g.restore();
  // ---- hair cover: the scalp is hair down to the character's hairline, all the way round (shows when the head turns away) ----
  if (ch.hairline) {
    g.save(); headPath(); g.clip(); g.fillStyle = css(pal.hair.base); g.strokeStyle = css(pal.hair.base); g.lineWidth = 1.2;
    const dp = 0.08;
    for (let ph = -Math.PI; ph < Math.PI - 1e-6; ph += dp) {
      if (Math.cos(ph + dp / 2 + yaw) < -0.08) continue;                    // strip faces away: hidden behind the skull
      const y0 = ch.hairline(ph), y1 = ch.hairline(ph + dp), L0 = [], L1 = [];
      for (let k = 0; k <= 12; k++) { L0.push(A(ph, lerp(-156, y0, k / 12), 1)); L1.push(A(ph + dp, lerp(-156, y1, k / 12), 1)); }
      path(g, [...L0, ...L1.reverse()]); g.fill(); g.stroke();
    }
    // the hairline edge itself, inked where it faces camera (unless pal.noHairline)
    if (!pal.noHairline) {
      const edge = []; for (let ph = -Math.PI; ph <= Math.PI + 1e-6; ph += 0.05) { if (Math.cos(ph + yaw) > 0.05) edge.push(A(ph, ch.hairline(ph), 1)); else if (edge.length) { spath(g, edge, false); fink(1.6, 0.6); edge.length = 0; } }
      if (edge.length > 1) { spath(g, edge, false); fink(1.6, 0.6); }
    }
    g.restore();
  }

  // ---- nose in profile: the solid nose drawn only where it stands out past the head outline (shows as the head turns; never pops) ----
  {
    const ridge = [-8, 0, 8, 16, 24, 32, 38, 44, 48].map(N), base = [48, 38, 24, 8, -8].map(yy => S(0, yy, -2));
    g.save(); g.beginPath(); g.rect(-600, -600, 1200, 1200); head.forEach((q, i) => i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1])); g.closePath(); g.clip('evenodd');
    path(g, [...ridge, ...base]); g.fillStyle = css(Math.sin(yaw) * sig > 0 ? pal.skin.sh : pal.skin.base); g.fill();
    spath(g, ridge, false); ink(2.6); g.restore();
  }
  // ---- ears: drawn over the side of the head but never over the cheek ----
  for (const sd of [-1, 1]) {
    const facing = -sd * sy * 1 + 0.3 * cy, vis = sband(-0.32, -0.02, facing); if (vis <= 0) continue; // fades and narrows continuously, never pops
    const [w, , c] = sec(6), p = P(sd * (w - 3), 6, c - 8), ew = 15 * clamp(0.4 + facing, 0.05, 1.1) * vis; g.globalAlpha = vis;
    g.save(); g.beginPath(); g.rect(-400, -400, 800, 800);
    const ck = []; for (let yy = -60; yy <= 116; yy += 8) ck.push(A(-1.2, yy)); for (let yy = 116; yy >= -60; yy -= 8) ck.push(A(1.2, yy));
    ck.forEach((q, i) => i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1])); g.closePath(); g.clip('evenodd');
    const ox = p[0] + sd * ew * 0.45;
    g.beginPath(); g.moveTo(p[0], p[1] - 22); g.bezierCurveTo(ox + sd * ew * 0.9, p[1] - 30, ox + sd * ew * 0.8, p[1] + 8, ox + sd * ew * 0.2, p[1] + 22); g.quadraticCurveTo(p[0] + sd * 2, p[1] + 30, p[0], p[1] + 20); g.closePath();
    g.fillStyle = css(sd === sig ? pal.skin.sh : pal.skin.base); g.fill(); ink(2.4);
    g.beginPath(); g.moveTo(ox + sd * ew * 0.35, p[1] - 16); g.quadraticCurveTo(ox + sd * ew * 0.55, p[1], ox, p[1] + 12); fink(1.5, 0.6);
    g.restore(); g.globalAlpha = 1;
  }

  // ---- eyes ----
  const eye = sd => {
    const exx = sd * 37, eyy = -6, f = fore(exx, eyy), c = S(exx, eyy, -4), w = 37, hh = pal.fem ? 13.8 : 12.5, inn = -sd;
    const op = Math.max(0.5, hh * ex.lu * (1 - blink)), llr = Math.min(op * 0.8, ex.ll * hh * 0.55);
    const xo = -inn * w / 2, xi = inn * w / 2, yo = -1.6, yi = 1.3;
    const at = () => { g.setTransform(M0); g.translate(c[0], c[1]); g.scale(f, 1); };
    const upper = () => { g.moveTo(xo, yo); g.bezierCurveTo(xo * 0.55, -op * 1.28 + yo * 0.4, xi * 0.3, -op * 1.22, xi, yi); };
    const lower = () => g.bezierCurveTo(xi * 0.35, op * 0.95 - llr * 1.5, xo * 0.5, op * 0.9 - llr, xo, yo);
    at(); g.beginPath(); upper(); lower(); g.closePath(); g.fillStyle = css(pal.white || '#ebe3d8'); g.fill();
    g.save(); g.clip();
    const ir = hh * 0.92, icx = gx * w * 0.25, icy = hh * 0.12 + gy * hh * 0.5;
    g.fillStyle = rg(g, icx, icy + ir * 0.3, 0, ir, [[0, mixv(pal.eye, '#ffffff', 0.3)], [0.6, pal.eye], [1, mixv(pal.eye, '#05070a', 0.65)]]); g.beginPath(); g.arc(icx, icy, ir, 0, TAU); g.fill();
    g.fillStyle = '#0c0a0b'; g.beginPath(); g.arc(icx, icy, ir * 0.42 * ex.pu, 0, TAU); g.fill();
    g.fillStyle = 'rgba(255,255,255,0.95)'; g.beginPath(); g.arc(icx - sig * ir * 0.32, icy - ir * 0.34, ir * 0.2, 0, TAU); g.fill();
    g.fillStyle = 'rgba(255,255,255,0.8)'; g.beginPath(); g.arc(icx + sig * ir * 0.3, icy + ir * 0.36, ir * 0.09, 0, TAU); g.fill();
    g.fillStyle = 'rgba(26,12,10,0.32)'; g.fillRect(-w, -op * 2.6, w * 2, op * 1.9); // lid shadow on the eyeball
    g.restore();
    g.fillStyle = css(pal.lip, 0.6); g.beginPath(); g.ellipse(xi - inn * 2.6, yi + 0.2, 2.4, 1.5, 0, 0, TAU); g.fill(); // tear duct
    // heavy upper lid (thick toward the outer corner, small flick), thin lower lid, crease, under-eye line
    at(); g.beginPath(); upper(); g.setTransform(M0); ink(1.9);
    at(); g.beginPath(); g.moveTo(xi * 0.1, -op * 1.02); g.quadraticCurveTo(xo * 0.45, -op * 1.12, xo, yo); g.setTransform(M0); ink(3.8);
    at(); g.beginPath(); g.moveTo(xo - inn * 0.5, yo); g.quadraticCurveTo(xo * 1.12, yo - 0.2, xo * 1.22, yo - 2.6); g.setTransform(M0); ink(2.1);
    at(); g.beginPath(); g.moveTo(xi * 0.8, yi + op * 0.4 - llr * 0.6); g.quadraticCurveTo(0, op * 1.12 - llr * 1.3, xo * 0.92, yo + op * 0.5 - llr * 0.5); g.setTransform(M0); fink(1.25, 0.6);
    if (blink < 0.62) { at(); g.beginPath(); g.moveTo(xi * 0.85, -op - 4.5); g.quadraticCurveTo(xo * 0.1, -op - 8.5 + (1 - ex.lu) * 3, xo * 1.02, -op - 3.5); g.setTransform(M0); fink(1.4, 0.55 * (1 - blink / 0.62)); }
    g.setTransform(M0);
  };
  g.globalAlpha = fvis(-36, -4); eye(-1); g.globalAlpha = fvis(36, -4); eye(1); g.globalAlpha = 1;

  // ---- brows: tapered, thick inner ends angled down toward the nose ----
  const brow = sd => {
    const up = sd > 0 ? ex.ab : -ex.ab * 0.3, kn = ex.kn;
    const p0 = [sd * (13 - kn * 4), -17 - ex.bi * 8 + kn * 3 - up * 7], p1 = [sd * 40, -26 - (ex.bi * 0.35 + ex.bo * 0.65) * 7 - up * 8], p2 = [sd * 66, -21 - ex.bo * 6 - up * 6];
    const c1 = [2 * p1[0] - (p0[0] + p2[0]) / 2, 2 * p1[1] - (p0[1] + p2[1]) / 2], top = [], bot = [];
    for (let i = 0; i <= 10; i++) {
      const u = i / 10, bx = (1 - u) ** 2 * p0[0] + 2 * u * (1 - u) * c1[0] + u * u * p2[0], by = (1 - u) ** 2 * p0[1] + 2 * u * (1 - u) * c1[1] + u * u * p2[1];
      const th = (pal.fem ? lerp(3.9, 1.1, Math.pow(u, 1.4)) : lerp(5.2, 1.5, Math.pow(u, 1.4))) + 0.8 * Math.sin(Math.PI * Math.min(1, u * 2.5));
      top.push(S(bx, by - th * 0.62, 1)); bot.push(S(bx, by + th * 0.38, 1));
    }
    path(g, [...top, ...bot.reverse()]); g.fillStyle = css(pal.brow); g.fill(); g.strokeStyle = css(pal.brow, 0.6); g.lineWidth = 1; g.stroke();
    for (let k = 0; k < 4; k++) { const a = S(p0[0] + sd * (2 + k * 3), p0[1] + 2.5), b = S(p0[0] + sd * (4 + k * 3.4), p0[1] - 4 - k * 0.6); g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.strokeStyle = css(pal.brow, 0.7); g.lineWidth = 1.2; g.stroke(); }
  };
  g.globalAlpha = fvis(-40, -22); brow(-1); g.globalAlpha = fvis(40, -22); brow(1); g.globalAlpha = 1;
  if (pal.scar) { g.globalAlpha = fvis(pal.scar.side * 50, -24); // scar through the brow on the character's chosen side
    const sd = pal.scar.side, a = S(sd * 47, -38), b = S(sd * 54, -9);
    g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.strokeStyle = css(mixv(pal.skin.base, '#ffffff', 0.25)); g.lineWidth = 3; g.lineCap = 'round'; g.stroke();
    g.beginPath(); g.moveTo(a[0] + 1.6, a[1]); g.lineTo(b[0] + 1.6, b[1]); fink(1, 0.45); g.globalAlpha = 1;
  }

  g.globalAlpha = faceVis;
  // ---- nose lines: bridge line on the shadow side, profile line as the head turns, wings and nostrils ----
  line([-6, 8, 22, 34, 40, 46].map(N), 1.6, clamp(Math.abs(yaw) * 3.2) * 0.8); // fades in with the turn, no threshold
  for (const sd of [-1, 1]) {
    const w0 = S(sd * 13, 38, 3), w1 = S(sd * 15, 43, 3), w2 = S(sd * 9, 47.5, 4);
    const nt = clamp(Math.abs(yaw) * 2.5) * 0.6; g.beginPath(); g.moveTo(w0[0], w0[1]); g.quadraticCurveTo(w1[0] + sd * 2, w1[1], w2[0], w2[1]); fink(1.4, sd === sig ? 0.3 + nt : nt * 0.5);
    const n = S(sd * 6, 46.5, 5); g.fillStyle = css(FL, 0.15); g.beginPath(); g.ellipse(n[0], n[1], 2.4 * fore(sd * 6, 46), 1.2, sd * 0.2, 0, TAU); g.fill();
  }
  if (ex.sn > 0.2) for (let k = 0; k < 2; k++) line([S(-8 + k * 3, -6 + k * 5, 6), S(0, -8 + k * 5, 7), S(8 - k * 3, -6 + k * 5, 6)], 1.1, ex.sn * 0.5);

  // ---- mouth ----
  {
    const mo = clamp(ex.mo), hw = 18 * (1 + 0.24 * ex.mw + 0.12 * Math.max(0, ex.sm));
    const smS = sd => ex.sm + ex.as * sd * 0.6;
    const cor = sd => S(sd * hw, 72 - smS(sd) * 7 + mo * 3, 1), cL = cor(-1), cR = cor(1);
    const upY = 70.5 - mo * 2.5 - ex.sn * 2, loY = 73 + mo * 24;
    const up = [-10, -4, 0, 4, 10].map((fx, i) => S(fx * (hw / 22), upY + [0.6, -1, 0, -1, 0.6][i] - (fx > 0 ? ex.sn * 3 : 0), 3));
    const lo = [8, 0, -8].map(fx => S(fx * (hw / 22) * (1 - 0.25 * Math.max(0, -ex.mw)), loY + (fx === 0 ? 1.5 : 0), 3));
    if (mo > 0.06) {
      const open = () => { g.beginPath(); g.moveTo(cL[0], cL[1]); spathTo(up, cR); g.quadraticCurveTo(lo[0][0] + (lo[0][0] - cR[0]) * 0.2, lo[1][1] + 2, lo[1][0], lo[1][1]); g.quadraticCurveTo(lo[2][0] - (cL[0] - lo[2][0]) * 0.2, lo[1][1] + 2, cL[0], cL[1]); g.closePath(); };
      open(); g.fillStyle = '#2a1214'; g.fill();
      g.save(); open(); g.clip();
      if (ex.te > 0.05) { g.fillStyle = css(pal.teeth || '#dcd3c6'); g.beginPath(); g.moveTo(cL[0] - 2, cL[1] - 6); up.forEach(p => g.lineTo(p[0], p[1] - 1)); g.lineTo(cR[0] + 2, cR[1] - 6); g.lineTo(cR[0], cR[1] + 3.5 * ex.te); g.lineTo(cL[0], cL[1] + 3.5 * ex.te); g.closePath(); g.fill(); }
      if (mo > 0.35 && ex.te > 0.6) { g.fillStyle = css(pal.teeth || '#ece6dc', 0.85); g.fillRect(lo[2][0], lo[1][1] - 4, lo[0][0] - lo[2][0], 5); }
      g.fillStyle = '#7a3438'; g.beginPath(); g.ellipse(lo[1][0], lo[1][1] + 2, (lo[0][0] - lo[2][0]) * 0.7, 6 * mo + 2, 0, 0, TAU); g.fill();
      g.restore(); open(); ink(1.8, css(FL, 0.95));
      g.beginPath(); g.moveTo(lo[2][0] - 2, lo[1][1] + 3); g.quadraticCurveTo(lo[1][0], lo[1][1] + 10, lo[0][0] + 2, lo[1][1] + 3); g.quadraticCurveTo(lo[1][0], lo[1][1] + 5, lo[2][0] - 2, lo[1][1] + 3); g.fillStyle = css(pal.lip, 0.6); g.fill();
    } else {
      // closed: upper lip band, the mouth line (slight dip at the centre), lower lip tint
      g.beginPath(); g.moveTo(cL[0], cL[1]); up.forEach(p => g.lineTo(p[0], p[1] - 3.5)); g.lineTo(cR[0], cR[1]); up.slice().reverse().forEach(p => g.lineTo(p[0], p[1])); g.closePath(); g.fillStyle = css(mixv(pal.lip, pal.skin.sh, pal.fem ? 0.2 : 0.5), pal.fem ? 0.45 : 0.18); g.fill();
      g.beginPath(); g.moveTo(cL[0] + 2, cL[1] + 1); g.quadraticCurveTo(lo[1][0], lo[1][1] + 7, cR[0] - 2, cR[1] + 1); g.quadraticCurveTo(lo[1][0], lo[1][1] + 1.5, cL[0] + 2, cL[1] + 1); g.fillStyle = css(pal.lip, pal.fem ? 0.36 : 0.12); g.fill();
      g.beginPath(); g.moveTo(cL[0], cL[1]); spathTo(up, cR); ink(2.1, '#3a1c18');
    }
    // corner marks: smile creases up, frowns down
    for (const sd of [-1, 1]) { const c = sd < 0 ? cL : cR, k = smS(sd); g.beginPath(); g.moveTo(c[0], c[1]); g.lineTo(c[0] + sd * 2.5, c[1] + (k > 0 ? -3 : 3)); fink(1.3, 0.55); }
    if (!pal.fem && ex.sm > 0.25) for (const sd of [-1, 1]) line([S(sd * 17, 40, 2), S(sd * 27, 58, 1), S(sd * 30, 76)], 1.3, (ex.sm - 0.2) * 0.6);
  }
  function spathTo(pts, end) { for (let i = 0; i < pts.length; i++) { const p = pts[i], q = i + 1 < pts.length ? pts[i + 1] : end; g.quadraticCurveTo(p[0], p[1], (p[0] + q[0]) / 2, (p[1] + q[1]) / 2); } g.lineTo(end[0], end[1]); }
  // ---- expression lines: forehead (raised brows), knit lines, cheek squint ----
  if (ex.bi > 0.35) for (let k = 0; k < 2; k++) line([S(-30, -46 - k * 10), S(0, -49 - k * 10 - ex.bi * 2), S(30, -46 - k * 10)], 1.2, (ex.bi - 0.3) * 0.5);
  if (ex.kn > 0.4) for (const sd of [-1, 1]) line([S(sd * 5, -26), S(sd * 4, -18), S(sd * 6, -11)], 1.2, (ex.kn - 0.35) * 0.7);
  if (ex.ll > 0.35) for (const sd of [-1, 1]) line([S(sd * 22, 12), S(sd * 36, 16), S(sd * 52, 10)], 1.1, (ex.ll - 0.3) * 0.5);

  g.globalAlpha = 1;
  // ---- outline: heavier on the shadow side (clip upper scalp when ch.hairFront handles crown/side hair) ----
  const jawEdge = () => {
    if (!ch.hairFront) { headPath(); return; }
    const Lp = LV.filter(yy => yy >= -16).map(yy => sil(-1, yy));
    const Rp = LV.filter(yy => yy >= -16).map(yy => sil(1, yy)).reverse();
    const a = Lp[Lp.length - 1], b = Rp[0];
    spath(g, [...Lp, [lerp(a[0], b[0], 0.5), (a[1] + b[1]) / 2 + 3.5], ...Rp], false);
  };
  jawEdge(); ink(2.6);
  g.save(); g.beginPath(); const cx0 = N(0)[0]; if (sig < 0) g.rect(-300, -300, 300 + cx0 - 10, 600); else g.rect(cx0 + 10, -300, 300, 600); g.clip(); g.globalAlpha = faceVis; jawEdge(); ink(4.4); g.globalAlpha = 1; g.restore();

  if (ch.hairFront) ch.hairFront(g, H);
  g.restore();
}

// tapered strand: from A, bending through B, to a point at C; w = width at the root
function strand(g, A, B, C, w, col) {
  const n = 8, L_ = [], R_ = [];
  for (let i = 0; i <= n; i++) {
    const u = i / n, x = (1 - u) ** 2 * A[0] + 2 * u * (1 - u) * B[0] + u * u * C[0], y = (1 - u) ** 2 * A[1] + 2 * u * (1 - u) * B[1] + u * u * C[1];
    const dx = 2 * (1 - u) * (B[0] - A[0]) + 2 * u * (C[0] - B[0]), dy = 2 * (1 - u) * (B[1] - A[1]) + 2 * u * (C[1] - B[1]), l = Math.hypot(dx, dy) || 1, ww = w * (1 - u) * 0.5;
    L_.push([x - dy / l * ww, y + dx / l * ww]); R_.push([x + dy / l * ww, y - dx / l * ww]);
  }
  path(g, [...L_, ...R_.reverse()]); g.fillStyle = col; g.fill();
}
