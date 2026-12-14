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
  hair: { base: '#8f6d4a', sh: '#5c432d', rim: '#c4a27a' },
  shirt: { base: '#2f3d62', sh: '#1d2744', rim: '#7088bf' },
  vest: { base: '#26282f', sh: '#16171b', rim: '#5e6676' },
  pants: { base: '#2b3653', sh: '#1b2238', rim: '#5a6c98' },
  pads: { base: '#1e1f24', sh: '#121317', rim: '#4b4f59' },
  boots: { base: '#3e2e22', sh: '#211812', rim: '#715a49' },
  belt: '#141518', badge: '#d9b14c', eye: '#5b8fc4', lip: '#c48d7e', brow: '#5a4030', blush: '#d99a86', glove: '#17181c',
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
    seg_(hip, knee, 11.6 * u, 8.6 * u, P); seg_(knee, ank, 8.4 * u, 6 * u, P);
    if (pal.pads) seg_(at(knee, -1.2 * u, t - k), at(knee, 3 * u, t - k), 7.6 * u, 6.8 * u, far ? dark(pal.pads) : pal.pads);
    const B = far ? dark(pal.boots) : pal.boots;
    const toe = [ank[0] + 7 * u, ank[1] + 2.2 * u + Math.sin(t - k) * 1.4 * u];
    seg_([ank[0] - 1.6 * u, ank[1] + 0.4 * u], toe, 6 * u, 4.2 * u, B);
    g.strokeStyle = ln; g.lineWidth = lw; g.beginPath(); g.moveTo(knee[0] - 2 * u, knee[1]); g.lineTo(knee[0] + 2 * u, knee[1] + 0.6 * u); g.stroke();
  };
  const arm = (a, e, far, item) => {
    const s0 = [shoulder[0] + (far ? -1.2 : 1.2) * u, shoulder[1] + 1.6 * u];
    const elb = at(s0, ua, a), wr = at(elb, fa, a + e), P = far ? dark(pal.shirt) : pal.shirt, S = far ? dark(pal.skin) : pal.skin;
    seg_(s0, elb, 7.4 * u, 5.8 * u, P); seg_(elb, wr, 5.8 * u, 4.6 * u, P);
    if (pal.vest) { g.fillStyle = css(far ? mixv(pal.badge, '#000000', 0.4) : pal.badge, 0.85); const pp = at(s0, 4 * u, a); g.beginPath(); g.arc(pp[0], pp[1], 1.4 * u, 0, TAU); g.fill(); }
    const hand = at(wr, 1.9 * u, a + e);
    g.fillStyle = pal.glove ? css(far ? mixv(pal.glove, '#000000', 0.3) : pal.glove) : css(S.base); g.beginPath(); g.ellipse(hand[0], hand[1], 2.2 * u, 2.6 * u, -(a + e), 0, TAU); g.fill();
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
  const torso = [tw(-8.2, 0), tw(7.6, 0), tw(9.6, 22), tw(8.6, 33.5), tw(-9, 33.5), tw(-10, 19)];
  path(g, catmull(torso, true, 5)); g.fillStyle = shadeX(pal.shirt); g.fill();
  if (pal.vest) {
    const vest = [tw(-8.6, 3), tw(8, 3), tw(9.3, 22), tw(6.4, 27.5), tw(-6.6, 28), tw(-9.6, 18)];
    // shoulder straps
    poly(g, [tw(4.2, 26), tw(7, 26), tw(6.2, 34), tw(3.4, 34)], css(pal.vest.base)); poly(g, [tw(-7.4, 26), tw(-4.6, 26), tw(-5, 34), tw(-7.8, 34)], css(pal.vest.sh));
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

