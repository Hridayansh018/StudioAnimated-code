'use strict';
// Cast, drawn in the studied motion-comic manner: thin dark outline around every character, long semi-realistic
// faces close to front-on, almond eyes with a heavy upper lid, soft (blurred) shadow shapes, chunky outlined hair
// locks with highlight streaks, long necks, slim ~7.5-head bodies. Original drawings (not traced from the reference).
// Leon (RE2, 1998): 21, ash-blond hair parted on his left, curtain fringe falling over his right brow (screen-left),
// navy RPD shirt, black tactical vest with pouches and a gold shield badge, navy trousers, knee pads, brown boots.

function gradePal(p, to, amt) {
  if (p == null) return p;
  if (typeof p === 'string' || Array.isArray(p)) return (Array.isArray(p) || p[0] === '#') ? mixv(p, to, amt) : p;
  const o = {}; for (const k in p) o[k] = gradePal(p[k], to, amt); return o;
}

const LEON = {
  kind: 'leon', line: '#191216',
  skin: { base: '#e6bf9f', sh: '#b98a74', rim: '#fff0de' },
  hair: { base: '#b08c5a', sh: '#7c5d38', rim: '#e8cf9c' },
  shirt: { base: '#2f3d62', sh: '#1d2744', rim: '#7088bf' },
  vest: { base: '#26282f', sh: '#16171b', rim: '#5e6676' },
  pants: { base: '#2b3653', sh: '#1b2238', rim: '#5a6c98' },
  pads: { base: '#1e1f24', sh: '#121317', rim: '#4b4f59' },
  boots: { base: '#3e2e22', sh: '#211812', rim: '#715a49' },
  belt: '#141518', badge: '#d9b14c', eye: '#5b8fc4', lip: '#c48d7e', brow: '#7a5b36', blush: '#d99a86',
};
const ZOMB = {
  kind: 'zombie', line: '#141414',
  skin: { base: '#a8b0a0', sh: '#6f7a70', rim: '#dde2d3' },
  hair: { base: '#3e332b', sh: '#231c17', rim: '#6a594b' },
  shirt: { base: '#bdb8a8', sh: '#827e72', rim: '#e8e4d6' },
  vest: null, pads: null,
  pants: { base: '#4b4c56', sh: '#30313a', rim: '#7a7b8a' },
  boots: { base: '#2e2b28', sh: '#1a1816', rim: '#514c46' },
  belt: '#2a2622', eye: '#e4ead6', lip: '#5a3434', brow: '#2c231d', blush: '#7d6a6a', stain: '#6e1d1d',
};

// ---------- outline pass: draw fn to a buffer, stamp a dark silhouette 8 ways behind it ----------
const _bufs = {};
function buf(name) { if (!_bufs[name]) _bufs[name] = mk(W * SC, H * SC); const c = _bufs[name], x = c.getContext('2d'); x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; x.filter = 'none'; x.clearRect(0, 0, c.width, c.height); return c; }
function inked(g, fn, col = '#130e11', w = 3) {
  const A = buf('inkA'), a = A.getContext('2d'); a.setTransform(g.getTransform()); fn(a);
  const S = buf('inkB'), b = S.getContext('2d'); b.drawImage(A, 0, 0); b.globalCompositeOperation = 'source-in'; b.fillStyle = col; b.fillRect(0, 0, S.width, S.height);
  const d = w * SC; g.save(); g.setTransform(1, 0, 0, 1, 0, 0);
  for (const [dx, dy] of [[-d, 0], [d, 0], [0, -d], [0, d], [-d * .7, -d * .7], [d * .7, -d * .7], [-d * .7, d * .7], [d * .7, d * .7]]) g.drawImage(S, dx, dy);
  g.drawImage(A, 0, 0); g.restore();
}
// light a drawn layer: fn draws the subject, light(ctx) paints only on top of it (source-atop)
function litLayer(g, fn, light) {
  const A = buf('litA'), a = A.getContext('2d'); a.setTransform(g.getTransform()); fn(a);
  a.globalCompositeOperation = 'source-atop'; light(a); a.globalCompositeOperation = 'source-over';
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(A, 0, 0); g.restore();
}

// ---------- poses ----------
// angles in radians from straight down, positive = forward (screen right). kn = knee bend, el = elbow bend.
function walkPose(p, amp = 1) {
  const s = Math.sin(p * TAU), s2 = -s;
  return {
    lean: 0.04 * amp, th1: 0.4 * s * amp, kn1: Math.max(0, Math.sin(p * TAU - 1.1)) * 0.7 * amp + 0.05, th2: 0.4 * s2 * amp, kn2: Math.max(0, Math.sin(p * TAU + Math.PI - 1.1)) * 0.7 * amp + 0.05,
    ua1: -0.3 * s * amp, el1: 0.28 + 0.12 * amp, ua2: -0.3 * s2 * amp, el2: 0.28 + 0.12 * amp, head: 0,
  };
}
function runPose(p) {
  const s = Math.sin(p * TAU), s2 = -s;
  return {
    lean: 0.2, th1: 0.72 * s + 0.1, kn1: 0.25 + Math.max(0, Math.sin(p * TAU - 0.9)) * 1.45, th2: 0.72 * s2 + 0.1, kn2: 0.25 + Math.max(0, Math.sin(p * TAU + Math.PI - 0.9)) * 1.45,
    ua1: -0.7 * s + 0.1, el1: 1.4, ua2: -0.7 * s2 + 0.1, el2: 1.4, head: -0.08,
  };
}
function standPose() { return { lean: 0, th1: 0.05, kn1: 0.04, th2: -0.07, kn2: 0.04, ua1: 0.06, el1: 0.18, ua2: -0.04, el2: 0.16, head: 0 }; }
function aimPose(k = 1) {
  return { lean: 0.06 * k, th1: lerp(0.05, 0.3, k), kn1: lerp(0.04, 0.14, k), th2: lerp(-0.07, -0.28, k), kn2: 0.05,
    ua1: lerp(0.06, 1.5, k), el1: lerp(0.18, -0.04, k), ua2: lerp(-0.04, 1.38, k), el2: lerp(0.16, 0.16, k), head: lerp(0, 0.05, k) };
}
function shamblePose(p) {
  const s = Math.sin(p * TAU), s2 = -s;
  return { lean: 0.1, th1: 0.22 * s, kn1: 0.12 + Math.max(0, Math.sin(p * TAU - 1)) * 0.35, th2: 0.18 * s2, kn2: 0.1,
    ua1: 0.95 + 0.08 * s, el1: 0.25, ua2: 0.75 - 0.06 * s, el2: 0.35, head: 0.28 + 0.05 * s };
}
function mixPose(a, b, k) { const o = {}; for (const key in a) o[key] = lerp(a[key], b[key] ?? a[key], k); return o; }

// ---------- full-body rig (side / three-quarter, facing right; flip = -1 faces left) ----------
function figure(g, x, y, h, pose, pal, L = 1, o = {}) {
  const u = h / 100;
  const th = 23 * u, sh = 22.5 * u, ua = 15 * u, fa = 14 * u;
  const legDrop = (t, k) => Math.cos(t) * th + Math.cos(t - k) * sh;
  const hipY = y - Math.max(legDrop(pose.th1, pose.kn1), legDrop(pose.th2, pose.kn2)) - 4 * u;
  const hip = [x, hipY];
  const up = [Math.sin(pose.lean), -Math.cos(pose.lean)];
  const shoulder = [hip[0] + up[0] * 32 * u, hip[1] + up[1] * 32 * u];
  const neck = [hip[0] + up[0] * 35 * u, hip[1] + up[1] * 35 * u];
  const hc = [neck[0] + Math.sin(pose.lean + pose.head) * 7.5 * u + 0.8 * u, neck[1] - Math.cos(pose.lean + pose.head) * 7.5 * u];
  const dark = p => gradePal(p, '#05070c', 0.32);
  const ln = css(pal.line, 0.55), lw = 0.55 * u;
  const seg_ = (a, b, w0, w1, P) => { limb(g, a, b, w0, w1, P, L); };
  const leg = (t, k, far) => {
    const knee = at(hip, th, t), ank = at(knee, sh, t - k), P = far ? dark(pal.pants) : pal.pants;
    seg_(hip, knee, 10.5 * u, 7.6 * u, P); seg_(knee, ank, 7.6 * u, 5.4 * u, P);
    if (pal.pads) seg_(at(knee, -1.5 * u, t - k), at(knee, 3.6 * u, t - k), 8 * u, 7 * u, far ? dark(pal.pads) : pal.pads);
    const B = far ? dark(pal.boots) : pal.boots;
    const toe = [ank[0] + 7 * u, ank[1] + 2.2 * u + Math.sin(t - k) * 1.4 * u];
    seg_([ank[0] - 1.6 * u, ank[1] + 0.4 * u], toe, 6 * u, 4.2 * u, B);
    g.strokeStyle = ln; g.lineWidth = lw; g.beginPath(); g.moveTo(knee[0] - 2 * u, knee[1]); g.lineTo(knee[0] + 2 * u, knee[1] + 0.6 * u); g.stroke();
  };
  const arm = (a, e, far, item) => {
    const s0 = [shoulder[0] + (far ? -1.2 : 1.2) * u, shoulder[1] + 1.6 * u];
    const elb = at(s0, ua, a), wr = at(elb, fa, a + e), P = far ? dark(pal.shirt) : pal.shirt, S = far ? dark(pal.skin) : pal.skin;
    seg_(s0, elb, 6.4 * u, 5.2 * u, P); seg_(elb, wr, 5.2 * u, 4 * u, P);
    const hand = at(wr, 1.9 * u, a + e);
    g.fillStyle = css(S.base); g.beginPath(); g.ellipse(hand[0], hand[1], 1.9 * u, 2.3 * u, -(a + e), 0, TAU); g.fill();
    g.strokeStyle = ln; g.lineWidth = lw; g.stroke();
    const ang = a + e, dir = [Math.sin(ang), Math.cos(ang)], nrm = [-dir[1], dir[0]];
    if (item === 'pistol') {
      g.save(); g.translate(hand[0], hand[1]); g.transform(dir[0], dir[1], nrm[0], nrm[1], 0, 0);
      g.fillStyle = '#17181c'; g.fillRect(-1.2 * u, -1.5 * u, 8 * u, 2.8 * u); g.fillStyle = '#3a3d45'; g.fillRect(-1.2 * u, -1.5 * u, 8 * u, 0.8 * u);
      g.fillStyle = '#17181c'; g.fillRect(-1 * u, 0.9 * u, 2.3 * u, 3.4 * u); g.restore();
    }
    if (item === 'flashlight') {
      g.save(); g.translate(hand[0], hand[1]); g.transform(dir[0], dir[1], nrm[0], nrm[1], 0, 0);
      g.fillStyle = '#1b1c20'; g.fillRect(-2 * u, -1.2 * u, 7.5 * u, 2.4 * u); g.fillStyle = '#e8edf5'; g.fillRect(5.5 * u, -1.4 * u, 1 * u, 2.8 * u); g.restore();
    }
    return { hand, tip: [hand[0] + dir[0] * 7 * u, hand[1] + dir[1] * 7 * u] };
  };
  arm(pose.ua2, pose.el2, true, o.item2);
  leg(pose.th2, pose.kn2, true);
  leg(pose.th1, pose.kn1, false);
  const tw = (k, a) => [hip[0] + up[0] * a * u - up[1] * k * u, hip[1] + up[1] * a * u + up[0] * k * u];
  const shadeX = P => lg(g, hip[0] - 10 * u * L, 0, hip[0] + 10 * u * L, 0, [[0, P.sh], [0.45, P.sh], [0.52, P.base], [0.88, P.base], [1, P.rim]]);
  const torso = [tw(-7.5, 0), tw(7, 0), tw(8.6, 22), tw(7.6, 33.5), tw(-8, 33.5), tw(-9, 19)];
  path(g, catmull(torso, true, 5)); g.fillStyle = shadeX(pal.shirt); g.fill();
  if (pal.vest) {
    const vest = [tw(-7.9, 3), tw(7.4, 3), tw(8.3, 21), tw(5.2, 31), tw(-5.6, 31.5), tw(-8.6, 18)];
    path(g, catmull(vest, true, 5)); g.fillStyle = shadeX(pal.vest); g.fill(); g.strokeStyle = ln; g.lineWidth = lw; g.stroke();
    const pch = tw(4.5, 9); g.fillStyle = css(pal.vest.sh); g.fillRect(pch[0] - 2.4 * u, pch[1] - 3 * u, 4.8 * u, 5.4 * u); g.strokeRect(pch[0] - 2.4 * u, pch[1] - 3 * u, 4.8 * u, 5.4 * u);
    const b = tw(4.6, 24); g.fillStyle = css(pal.badge); g.beginPath(); g.moveTo(b[0], b[1] - 1.7 * u); g.lineTo(b[0] + 1.4 * u, b[1] - 0.8 * u); g.lineTo(b[0] + 1 * u, b[1] + 1.3 * u); g.lineTo(b[0], b[1] + 1.9 * u); g.lineTo(b[0] - 1 * u, b[1] + 1.3 * u); g.lineTo(b[0] - 1.4 * u, b[1] - 0.8 * u); g.fill();
    const r = tw(-2, 28); g.fillStyle = '#0d0e10'; g.fillRect(r[0] - 1.1 * u, r[1] - 2.4 * u, 2.2 * u, 4 * u);
  }
  if (pal.stain) { const s = tw(2, 20); g.fillStyle = css(pal.stain, 0.85); g.beginPath(); g.ellipse(s[0], s[1], 4.2 * u, 5.6 * u, 0.3, 0, TAU); g.fill(); }
  poly(g, [tw(-7.8, 0.5), tw(7.2, 0.5), tw(7.4, 3), tw(-8, 3)], css(pal.belt));
  smallHead(g, hc, u, pal, L, pose.head + pose.lean, o);
  const A1 = arm(pose.ua1, pose.el1, false, o.item1);
  return { hip, shoulder, head: hc, hand: A1.hand, tip: A1.tip };
}
function smallHead(g, hc, u, pal, L, tilt, o = {}) {
  g.save(); g.translate(hc[0], hc[1]); g.rotate(tilt * 0.6);
  const ln = css(pal.line, 0.8);
  limb(g, [0.4 * u, 3.5 * u], [0, 8.5 * u], 3.6 * u, 4.2 * u, pal.skin, L);
  g.fillStyle = css(pal.hair.sh); g.beginPath(); g.ellipse(-1.3 * u, -1 * u, 5.4 * u, 6.2 * u, 0, 0, TAU); g.fill();
  g.fillStyle = lg(g, -4 * u * L, 0, 5 * u * L, 0, [[0, pal.skin.sh], [0.38, pal.skin.sh], [0.48, pal.skin.base], [0.9, pal.skin.base], [1, pal.skin.rim]]);
  g.beginPath(); g.moveTo(-1 * u, -5.4 * u); g.bezierCurveTo(3.6 * u, -5.8 * u, 4.9 * u, -2 * u, 4.6 * u, 1.2 * u); g.lineTo(4.9 * u, 2 * u);
  g.bezierCurveTo(4.4 * u, 4.4 * u, 2.6 * u, 6.6 * u, 0.6 * u, 6.6 * u); g.bezierCurveTo(-2.2 * u, 6 * u, -3.2 * u, 2 * u, -2.8 * u, -1 * u); g.closePath(); g.fill();
  g.strokeStyle = ln; g.lineWidth = 0.35 * u; g.stroke();
  g.fillStyle = css(pal.skin.sh); g.beginPath(); g.ellipse(-1.5 * u, 0.9 * u, 1.1 * u, 1.7 * u, 0, 0, TAU); g.fill();
  g.strokeStyle = css(pal.line); g.lineCap = 'round'; g.lineWidth = 0.45 * u;
  g.beginPath(); g.moveTo(1.4 * u, -1.6 * u); g.lineTo(3.9 * u, -1.9 * u); g.stroke();
  g.fillStyle = pal.kind === 'zombie' ? css(pal.eye) : '#f2ece3'; g.beginPath(); g.ellipse(2.8 * u, -0.2 * u, 0.85 * u, 0.42 * u, 0, 0, TAU); g.fill();
  if (pal.kind !== 'zombie') { g.fillStyle = css(pal.eye); g.beginPath(); g.arc(3.2 * u, -0.2 * u, 0.38 * u, 0, TAU); g.fill(); }
  g.beginPath(); g.moveTo(1.8 * u, -0.6 * u); g.lineTo(3.8 * u, -0.7 * u); g.stroke();
  g.lineWidth = 0.3 * u; g.beginPath(); g.moveTo(4.6 * u, 0.6 * u); g.lineTo(5.1 * u, 2 * u); g.lineTo(4.4 * u, 2.2 * u); g.stroke();
  g.beginPath(); g.moveTo(2.6 * u, 3.8 * u); g.lineTo(4.1 * u, 3.7 * u); g.stroke();
  g.fillStyle = lg(g, -6 * u, -7 * u, 4 * u, 0, [[0, pal.hair.sh], [0.55, pal.hair.base], [1, pal.hair.rim]]);
  g.beginPath();
  if (pal.kind === 'leon') {
    g.moveTo(-6.2 * u, 2.8 * u); g.bezierCurveTo(-7.2 * u, -5 * u, -3 * u, -7.8 * u, 1.4 * u, -7.1 * u);
    g.bezierCurveTo(4.8 * u, -6.6 * u, 6.2 * u, -4.2 * u, 5.1 * u, -2.2 * u);
    g.lineTo(4 * u, -2.4 * u); g.lineTo(3.4 * u, -1.2 * u); g.lineTo(2.2 * u, -3 * u); g.lineTo(1.2 * u, -0.4 * u);
    g.bezierCurveTo(0 * u, -2.8 * u, -1 * u, -0.6 * u, -2.4 * u, 2.4 * u); g.lineTo(-4.2 * u, 3.4 * u); g.closePath();
  } else {
    g.moveTo(-6 * u, 1.2 * u); g.bezierCurveTo(-6.8 * u, -5.4 * u, -2 * u, -7.4 * u, 2 * u, -6.3 * u);
    g.bezierCurveTo(4.4 * u, -5.7 * u, 5.1 * u, -4 * u, 4.2 * u, -3.2 * u); g.lineTo(2.9 * u, -3.8 * u); g.lineTo(1.5 * u, -2.6 * u); g.lineTo(-0.4 * u, -3.6 * u);
    g.bezierCurveTo(-1.8 * u, -2 * u, -2.4 * u, 0, -3.2 * u, 2 * u); g.closePath();
  }
  g.fill(); g.strokeStyle = ln; g.lineWidth = 0.35 * u; g.stroke();
  g.strokeStyle = css(pal.hair.rim, 0.7); g.lineWidth = 0.4 * u; g.beginPath(); g.moveTo(-2 * u, -6.6 * u); g.quadraticCurveTo(2 * u, -6.8 * u, 4.4 * u, -4 * u); g.stroke();
  g.restore();
}
// actor: full figure with the outline pass; flip = -1 mirrors it to face left
function actor(g, x, y, h, pose, pal, L = 1, o = {}) {
  let info = null;
  inked(g, c => {
    if (o.flip === -1) { c.translate(x, 0); c.scale(-1, 1); c.translate(-x, 0); }
    info = figure(c, x, y, h, pose, pal, o.flip === -1 ? -L : L, o);
  }, '#0c0a0c', Math.max(1.6, h / 150));
  if (o.flip === -1 && info) { const m = p => [2 * x - p[0], p[1]]; info = { hip: m(info.hip), shoulder: m(info.shoulder), head: m(info.head), hand: m(info.hand), tip: m(info.tip) }; }
  return info;
}

// ---------- bust rig (close-ups) ----------
// origin = centre of the head at eye level; s = scale (1 => head ~245 px tall). Three-quarter, facing a little right.
// o: { blink 0..1, gaze -1..1, mouth 0..1, brow -1 (worried) .. 1 (hard), L light side (+1 right), flip -1 faces left,
//      turn 0 (back of head) .. 1 (face) }
function bust(g, x, y, s, pal, o = {}) {
  const L = o.L ?? 1, flip = o.flip || 1, Ls = L * flip;
  g.save(); g.translate(x, y); g.scale(s * flip, s);
  const LC = css(pal.line), LW = 2.6;
  const ink = (w = LW, a = 1) => { g.strokeStyle = a < 1 ? css(pal.line, a) : LC; g.lineWidth = w; g.lineJoin = 'round'; g.lineCap = 'round'; g.stroke(); };
  const shade = (p, x0 = -80, x1 = 80, a = 0.44, b = 0.52) => lg(g, Ls > 0 ? x0 : x1, 0, Ls > 0 ? x1 : x0, 0, [[0, p.sh], [a, p.sh], [b, p.base], [0.9, p.base], [1, p.rim]]);
  const soft = (r, fn, col, a = 1) => { g.save(); g.filter = `blur(${Math.max(1, r * s * SC)}px)`; g.globalAlpha = a; g.fillStyle = col; fn(); g.fill(); g.restore(); };

  // ---- shirt / torso
  g.beginPath(); g.moveTo(-36, 150); g.bezierCurveTo(-80, 160, -140, 168, -160, 202); g.lineTo(-172, 480); g.lineTo(178, 480); g.lineTo(168, 202); g.bezierCurveTo(150, 168, 92, 160, 48, 150); g.closePath();
  g.fillStyle = shade(pal.shirt, -175, 175, 0.4, 0.47); g.fill(); ink();
  // ---- neck
  const neckP = () => { g.beginPath(); g.moveTo(-30, 66); g.lineTo(-36, 160); g.quadraticCurveTo(6, 184, 48, 160); g.lineTo(42, 66); g.closePath(); };
  neckP(); g.fillStyle = css(pal.skin.base); g.fill();
  g.save(); neckP(); g.clip();
  soft(6, () => { g.beginPath(); g.ellipse(6, 84, 58, 34, 0, 0, TAU); }, css(pal.skin.sh));
  soft(4, () => { g.beginPath(); if (Ls > 0) g.rect(-40, 60, 26, 120); else g.rect(26, 60, 26, 120); }, css(pal.skin.sh), 0.8);
  g.restore(); neckP(); ink();
  g.beginPath(); g.moveTo(-12, 112); g.quadraticCurveTo(-8, 136, -14, 156); ink(1.6, 0.5);
  g.beginPath(); g.moveTo(26, 116); g.quadraticCurveTo(22, 140, 28, 158); ink(1.6, 0.4);
  if (pal.kind === 'leon') {
    path(g, [[-40, 142], [-8, 198], [4, 162], [-30, 128]]); g.fillStyle = css(pal.shirt.rim); g.fill(); ink();
    path(g, [[52, 142], [18, 198], [8, 162], [42, 128]]); g.fillStyle = css(pal.shirt.base); g.fill(); ink();
    g.beginPath(); g.moveTo(6, 198); g.lineTo(6, 480); ink(2, 0.6);
    g.beginPath(); g.moveTo(-128, 188); g.bezierCurveTo(-104, 176, -82, 178, -64, 192); g.lineTo(-40, 480); g.lineTo(-168, 480); g.lineTo(-160, 242); g.closePath();
    g.fillStyle = shade(pal.vest, -170, -40, 0.5, 0.56); g.fill(); ink();
    g.beginPath(); g.moveTo(142, 188); g.bezierCurveTo(118, 176, 98, 178, 80, 192); g.lineTo(58, 480); g.lineTo(174, 480); g.lineTo(168, 242); g.closePath();
    g.fillStyle = shade(pal.vest, 58, 174, 0.3, 0.36); g.fill(); ink();
    g.fillStyle = css(pal.vest.sh); g.fillRect(-64, 204, 146, 24); g.beginPath(); g.rect(-64, 204, 146, 24); ink(2);
    g.fillStyle = css(pal.vest.rim, 0.55); g.fillRect(-62, 206, 142, 3);
    for (const [px, py] of [[-150, 340], [-104, 340], [86, 340], [128, 340]]) { g.fillStyle = css(pal.vest.sh); rr(g, px, py, 38, 62, 6); g.fill(); ink(2); g.fillStyle = css(pal.vest.rim, 0.35); g.fillRect(px + 4, py + 4, 30, 3); }
    g.save(); g.translate(112, 278); g.scale(0.78, 0.78); g.fillStyle = lg(g, -20, -24, 20, 26, [[0, '#fbe39a'], [0.5, pal.badge], [1, '#9a7428']]);
    g.beginPath(); g.moveTo(0, -24); g.lineTo(20, -12); g.lineTo(15, 16); g.lineTo(0, 26); g.lineTo(-15, 16); g.lineTo(-20, -12); g.closePath(); g.fill(); ink(3);
    g.fillStyle = '#9a7a2c'; g.beginPath(); g.arc(0, 0, 8, 0, TAU); g.fill(); g.restore();
    g.fillStyle = '#0e0f12'; rr(g, -116, 226, 28, 52, 6); g.fill(); ink(2); g.fillStyle = '#2b2e35'; g.fillRect(-109, 210, 5, 18);
    g.fillStyle = css(pal.shirt.sh); rr(g, -172, 226, 26, 44, 7); g.fill(); ink(2); g.fillStyle = css(pal.badge, 0.75); g.beginPath(); g.arc(-159, 248, 6, 0, TAU); g.fill();
  } else {
    path(g, [[-40, 142], [-6, 204], [4, 164], [-30, 128]]); g.fillStyle = css(pal.shirt.rim); g.fill(); ink();
    path(g, [[52, 142], [20, 200], [8, 164], [42, 128]]); g.fillStyle = css(pal.shirt.base); g.fill(); ink();
    g.fillStyle = css(pal.stain, 0.9); g.beginPath(); g.ellipse(74, 236, 44, 70, 0.4, 0, TAU); g.fill(); g.beginPath(); g.ellipse(30, 186, 16, 22, 0.2, 0, TAU); g.fill();
    g.beginPath(); g.moveTo(-120, 250); g.lineTo(-96, 290); g.lineTo(-112, 330); ink(2.4);
    g.beginPath(); g.moveTo(6, 204); g.lineTo(2, 480); ink(2, 0.6);
  }
  const turn = o.turn ?? 1;
  if (turn < 0.5) {
    const bh = () => { g.beginPath(); g.ellipse(4, -16, 76, 102, -0.04, 0, TAU); };
    g.fillStyle = css(pal.skin.sh); g.beginPath(); g.ellipse(-74, 4, 12, 24, 0, 0, TAU); g.fill(); ink(); g.beginPath(); g.ellipse(82, 4, 12, 24, 0, 0, TAU); g.fill(); ink();
    bh(); g.fillStyle = shade(pal.hair, -80, 80); g.fill(); ink();
    for (let i = 0; i < 7; i++) { g.beginPath(); g.moveTo(-50 + i * 17, -104); g.quadraticCurveTo(-44 + i * 16, -30, -50 + i * 17, 70); ink(2, 0.45); }
    g.restore(); return;
  }
  const faceP = () => { g.beginPath(); g.moveTo(-62, -80); g.bezierCurveTo(-70, -30, -68, 18, -56, 48); g.bezierCurveTo(-44, 78, -14, 104, 12, 110); g.bezierCurveTo(32, 108, 54, 84, 64, 52); g.bezierCurveTo(72, 22, 74, -30, 68, -80); g.bezierCurveTo(52, -114, -42, -114, -62, -80); g.closePath(); };
  g.fillStyle = css(pal.hair.sh); g.beginPath(); g.ellipse(4, -40, 84, 94, 0, 0, TAU); g.fill(); ink();
  for (const [ex, k] of [[-64, 1], [70, -1]]) { g.fillStyle = css(pal.skin.base); g.beginPath(); g.ellipse(ex, 4, 11, 22, 0.1 * k, 0, TAU); g.fill(); ink(); g.beginPath(); g.moveTo(ex + 3 * k, -8); g.quadraticCurveTo(ex - 3 * k, 4, ex + 2 * k, 16); ink(1.6, 0.6); }
  faceP(); g.fillStyle = css(pal.skin.base); g.fill();
  g.save(); faceP(); g.clip();
  soft(10, () => { g.beginPath(); if (Ls > 0) { g.moveTo(-90, -120); g.lineTo(-30, -120); g.bezierCurveTo(-46, -40, -40, 40, -8, 120); g.lineTo(-90, 120); } else { g.moveTo(100, -120); g.lineTo(46, -120); g.bezierCurveTo(60, -40, 58, 40, 34, 120); g.lineTo(100, 120); } g.closePath(); }, css(pal.skin.sh), 0.9);
  soft(9, () => { g.beginPath(); g.moveTo(-80, -90); g.bezierCurveTo(-20, -60, 40, -70, 80, -60); g.lineTo(80, -120); g.lineTo(-80, -120); g.closePath(); }, css(pal.skin.sh), 0.85);
  soft(3, () => { g.beginPath(); g.moveTo(8, -20); g.lineTo(20, 32); g.lineTo(4, 38); g.closePath(); }, css(pal.skin.sh), 0.7);
  soft(6, () => { g.beginPath(); g.ellipse(-24, -10, 26, 14, 0, 0, TAU); g.ellipse(36, -12, 22, 13, 0, 0, TAU); }, css(pal.skin.sh), 0.45);
  soft(3, () => { g.beginPath(); g.ellipse(14, 80, 15, 4, 0, 0, TAU); }, css(pal.skin.sh), 0.6);
  soft(8, () => { g.beginPath(); g.ellipse(-36, 34, 16, 9, 0, 0, TAU); g.ellipse(50, 32, 12, 8, 0, 0, TAU); }, css(pal.blush), pal.kind === 'zombie' ? 0.5 : 0.3);
  if (pal.kind === 'zombie') {
    soft(8, () => { g.beginPath(); g.ellipse(-26, 6, 30, 22, 0, 0, TAU); g.ellipse(38, 4, 24, 20, 0, 0, TAU); }, '#3d3340', 0.5);
    g.beginPath(); g.moveTo(-50, -60); g.lineTo(-40, -40); g.lineTo(-46, -20); g.moveTo(56, 10); g.lineTo(46, 30); ink(1.6, 0.5);
    soft(3, () => { g.beginPath(); g.ellipse(30, 100, 14, 9, 0, 0, TAU); g.ellipse(-30, 70, 6, 14, 0.4, 0, TAU); }, css(pal.stain), 0.85);
  }
  g.strokeStyle = css(pal.skin.rim, 0.85); g.lineWidth = 6; g.beginPath(); if (Ls > 0) { g.moveTo(54, -94); g.bezierCurveTo(74, -50, 74, 20, 56, 76); } else { g.moveTo(-58, -84); g.bezierCurveTo(-74, -30, -66, 30, -48, 70); } g.stroke();
  g.restore();
  faceP(); ink(2.8);
  const blink = clamp(o.blink || 0), gz = (o.gaze || 0) * 5;
  const eye = (cx, cy, w, hh, tilt) => {
    const op = hh * (1 - blink);
    const lidUp = () => { g.beginPath(); g.moveTo(cx - w / 2, cy + 1 + tilt); g.bezierCurveTo(cx - w / 4, cy - op * 1.25, cx + w / 4, cy - op * 1.3, cx + w / 2, cy - 2 - tilt); };
    g.save(); lidUp(); g.bezierCurveTo(cx + w / 4, cy + op * 0.9, cx - w / 4, cy + op * 0.9, cx - w / 2, cy + 1 + tilt); g.closePath();
    g.fillStyle = pal.kind === 'zombie' ? '#cdd3c0' : '#f6f1ea'; g.fill(); g.clip();
    if (pal.kind === 'zombie') { g.fillStyle = css(pal.eye); g.beginPath(); g.arc(cx + gz, cy, hh * 0.95, 0, TAU); g.fill(); g.fillStyle = css('#a2ad96', 0.8); g.beginPath(); g.arc(cx + gz, cy, hh * 0.4, 0, TAU); g.fill(); }
    else {
      g.fillStyle = rg(g, cx + gz, cy - 2, 0, hh * 1.05, [[0, mixv(pal.eye, '#ffffff', 0.25)], [0.7, pal.eye], [1, mixv(pal.eye, '#0b1420', 0.5)]]); g.beginPath(); g.arc(cx + gz, cy, hh * 1.05, 0, TAU); g.fill();
      g.fillStyle = '#121a24'; g.beginPath(); g.arc(cx + gz, cy, hh * 0.46, 0, TAU); g.fill();
      g.fillStyle = '#ffffff'; g.beginPath(); g.arc(cx + gz + hh * 0.35, cy - hh * 0.38, hh * 0.24, 0, TAU); g.fill();
    }
    g.fillStyle = 'rgba(0,0,0,0.22)'; g.fillRect(cx - w, cy - hh * 2, w * 2, hh * 1.05);
    g.restore();
    lidUp(); g.strokeStyle = LC; g.lineWidth = 4.6; g.stroke();
    g.beginPath(); g.moveTo(cx - w / 2 + 6, cy + op * 0.75); g.quadraticCurveTo(cx, cy + op * 0.95, cx + w / 2 - 4, cy + op * 0.55); ink(1.5, 0.55);
    if (blink < 0.6) { g.beginPath(); g.moveTo(cx - w / 2 + 5, cy - op * 1.3 - 8); g.quadraticCurveTo(cx, cy - op * 1.3 - 13, cx + w / 2 - 2, cy - op - 10); ink(1.6, 0.55); }
  };
  eye(-24, -6, 36, 7.4, 1); eye(36, -8, 30, 6.8, -1);
  const br = o.brow || 0; g.fillStyle = css(pal.brow);
  g.beginPath(); g.moveTo(-48, -26 + br * 2); g.quadraticCurveTo(-28, -40 - br * 2, -4, -33 + br * 7); g.lineTo(-5, -28 + br * 7); g.quadraticCurveTo(-28, -33 - br * 2, -48, -22 + br * 2); g.closePath(); g.fill();
  g.beginPath(); g.moveTo(18, -33 + br * 7); g.quadraticCurveTo(38, -41 - br * 2, 58, -30); g.lineTo(57, -26); g.quadraticCurveTo(38, -34 - br * 2, 19, -28 + br * 7); g.closePath(); g.fill();
  g.beginPath(); g.moveTo(10, -18); g.quadraticCurveTo(18, 10, 22, 30); ink(2.2, 0.75);
  g.beginPath(); g.moveTo(2, 36); g.quadraticCurveTo(12, 42, 24, 35); ink(2.4, 0.85);
  g.beginPath(); g.moveTo(26, 30); g.quadraticCurveTo(30, 34, 26, 38); ink(1.8, 0.7);
  const m = clamp(o.mouth || 0);
  if (m > 0.05) {
    g.fillStyle = '#2a1214'; g.beginPath(); g.moveTo(-6, 63); g.quadraticCurveTo(12, 56, 32, 62); g.quadraticCurveTo(14, 64 + m * 22, -6, 63); g.fill(); ink(2);
    if (pal.kind === 'zombie') { g.fillStyle = '#c9c2a8'; g.fillRect(0, 59, 26, 4); }
  } else {
    g.fillStyle = css(pal.lip, 0.85); g.beginPath(); g.moveTo(-4, 64); g.quadraticCurveTo(12, 74, 30, 63); g.quadraticCurveTo(12, 67, -4, 64); g.fill();
    g.beginPath(); g.moveTo(-6, 63); g.quadraticCurveTo(6, 59, 12, 61); g.quadraticCurveTo(20, 59, 32, 62); ink(2.4, 0.9);
  }
  const hairFill = lg(g, -90, -140, 80, 40, [[0, pal.hair.sh], [0.3, pal.hair.base], [0.58, pal.hair.base], [0.66, pal.hair.rim], [0.74, pal.hair.base], [1, pal.hair.sh]]);
  // curved, tapered locks: alternate notch -> tip points, tips hang down and sweep to screen-left
  const locks = pts => { for (let i = 1; i < pts.length; i++) { const a = pts[i - 1], b = pts[i], tip = i % 2 === 1; g.quadraticCurveTo((a[0] + b[0]) / 2 + (tip ? 8 : 3), (a[1] + b[1]) / 2 + (tip ? -4 : 10), b[0], b[1]); } };
  const hairP = () => {
    g.beginPath();
    if (pal.kind === 'leon') {
      g.moveTo(-76, 40); g.bezierCurveTo(-94, -40, -84, -134, 0, -142); g.bezierCurveTo(70, -146, 98, -76, 80, 8);
      g.quadraticCurveTo(76, -20, 70, 22); g.quadraticCurveTo(66, -20, 64, -64);
      locks([[64, -64], [44, -44], [38, -78], [14, -36], [10, -74], [-18, -18], [-12, -62], [-42, 10], [-40, -36], [-60, 30], [-60, -10], [-74, 40]]); g.closePath();
    } else {
      g.moveTo(-80, 24); g.bezierCurveTo(-98, -64, -58, -138, 4, -136); g.bezierCurveTo(62, -134, 88, -98, 78, -58);
      g.lineTo(66, -70); g.lineTo(58, -54); g.lineTo(42, -74); g.lineTo(28, -58); g.lineTo(10, -76); g.lineTo(-8, -60);
      g.bezierCurveTo(-30, -58, -48, -40, -56, -18); g.lineTo(-64, 8); g.lineTo(-72, -6); g.closePath();
    }
  };
  hairP(); g.fillStyle = hairFill; g.fill();
  g.save(); hairP(); g.clip();
  soft(6, () => { g.beginPath(); g.ellipse(Ls > 0 ? -60 : 60, -30, 40, 110, 0, 0, TAU); }, css(pal.hair.sh), 0.8);
  g.strokeStyle = css(pal.hair.rim, 0.45); g.lineCap = 'round';
  const hl = pal.kind === 'leon' ? [[[-30, -128], [-44, -80], [-50, -30], 7], [[6, -134], [-4, -90], [-14, -50], 6], [[40, -130], [52, -100], [58, -70], 5], [[-58, -110], [-72, -60], [-70, -10], 4]]
    : [[[-20, -124], [-38, -80], [-46, -30], 5], [[24, -128], [18, -100], [14, -76], 4]];
  hl.forEach(([a, b, c, w]) => { g.lineWidth = w; g.beginPath(); g.moveTo(a[0], a[1]); g.quadraticCurveTo(b[0], b[1], c[0], c[1]); g.stroke(); });
  g.restore();
  hairP(); ink(2.8);
  const st = pal.kind === 'leon' ? [[[-12, -132], [-28, -70], [-30, -6]], [[16, -136], [4, -90], [-10, -44]], [[30, -136], [24, -96], [18, -64]], [[-46, -122], [-66, -70], [-64, 2]], [[54, -122], [64, -94], [66, -62]], [[62, -110], [76, -60], [72, 0]]]
    : [[[-22, -122], [-44, -70], [-52, -10]], [[22, -126], [16, -94], [12, -72]], [[-52, -112], [-74, -54], [-70, 0]]];
  st.forEach(([a, b, c]) => { g.beginPath(); g.moveTo(a[0], a[1]); g.quadraticCurveTo(b[0], b[1], c[0], c[1]); ink(1.8, 0.6); });
  g.restore();
}
