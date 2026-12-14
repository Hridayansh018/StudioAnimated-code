'use strict';
// ================= full-body rig: three-quarter front view, the face kit's head on top =================
// Origin = the point on the ground between the feet. h = full height in px (feet to crown). u = h / 100.
// facing: +1 = turned three-quarter to screen right, -1 = to screen left. The body geometry mirrors, but every piece keeps
// its identity (the character's LEFT arm stays the left arm), and the head is never mirrored (only its yaw flips), so a
// scar, patch or parting never jumps to the wrong side (character rule C7).
// Poses are key poses blended with easing; the walk cycle is four keys per step (contact, down, passing, up), never a sine wave.
//
// ANATOMY (checked against adult human proportions, 100 u = full height; house style 6.8 heads, slightly heroic):
//   crown 100 · chin 85.4 (head 14.6) · shoulder joint 81.5 · elbow 62.7 · wrist 48.2 · fingertips 38 (mid-thigh)
//   hip joint 51.5 · crotch 45.9 · knee 27.8 · ankle 3.4 · shoulder width 23 · waist 17 · hip width 19
//   upper arm 18.8 · forearm 14.5 · hand 10 · thigh 23.5 · shin 24.6 · foot 14.9 long (heel to toe) · neck 6 wide
//   (reference: adult joint heights as a fraction of stature, Drillis & Contini: hip 0.53, knee 0.285, shoulder 0.818,
//   elbow 0.63, wrist 0.485, ankle 0.039; the house style keeps them and a slightly larger head)
// LIMBS NEVER BREAK: every limb is ONE continuous outline along its bones with a rounded bend at the joint (no joint caps,
// no seams, no holes); bone lengths are fixed; knees bend only backward and elbows only forward (clamped); a foot that
// would sink into the ground lifts the ankle and the knee is re-solved with 2-bone IK (lengths kept, foot planted);
// the shoe pivots on the ball of the foot (toes stay flat when the heel rises); cel shadow bands fade out smoothly
// where a limb turns edge-on to the light, so nothing pops (C9).

const POSE0 = { lean: 0, bob: 0, twist: 0,
  nearLeg: { sw: 0.05, kn: 0.04, lift: 0, ft: 0, ik: 0, ax: 0, ay: 0 }, farLeg: { sw: -0.05, kn: 0.04, lift: 0, ft: 0, ik: 0, ax: 0, ay: 0 },
  nearArm: { sw: 0.06, el: 0.22, out: 0.06, wr: 0.08, fist: 0.25, cr: 0, ix: 0 }, farArm: { sw: -0.04, el: 0.2, out: 0.05, wr: 0.08, fist: 0.25, cr: 0, ix: 0 } };
function mixPose(a, b, k) {
  const r = {}; for (const key in a) r[key] = (typeof a[key] === 'object') ? mixPose(a[key], b[key] || a[key], k) : lerp(a[key], b[key] ?? a[key], k);
  return r;
}
const leg = (sw, kn, lift = 0, ft = 0) => ({ sw, kn, lift, ft, ik: 0, ax: 0, ay: 0 }), arm = (sw, el, out = 0.06, wr = 0.08, fist = 0.25, cr = 0, ix = 0) => ({ sw, el, out, wr, fist, cr, ix });
// arm params: sw swing (0 down, + forward, pi/2 straight ahead, pi up), el elbow bend (forward only), out away from the body,
// wr wrist bend, fist 0 open .. 1 closed, cr across the body (horizontal adduction, a real 3D turn of the arm: 0 .. 1.5),
// ix index finger straightened out of the fist (pointing) 0 .. 1
// one step = half a cycle; the second half swaps near and far.
// ft: foot pitch (+ toe up at heel strike, - heel up at push-off). Arms swing opposite to the legs, elbows bend more on the forward swing.
const WALK_KEYS = [
  { at: 0.0, bob: 0, lean: 0.05, nearLeg: leg(0.42, 0.04, 0, 0.32), farLeg: leg(-0.36, 0.2, 1, -0.55), nearArm: arm(-0.3, 0.2), farArm: arm(0.34, 0.5) },        // contact
  { at: 0.25, bob: -2.0, lean: 0.06, nearLeg: leg(0.22, 0.28, 0, 0.0), farLeg: leg(-0.2, 0.7, 3, -0.6), nearArm: arm(-0.18, 0.24), farArm: arm(0.2, 0.42) },    // down
  { at: 0.5, bob: 0.6, lean: 0.05, nearLeg: leg(0.0, 0.06, 0, 0.0), farLeg: leg(0.14, 1.0, 6.5, -0.15), nearArm: arm(0.0, 0.26), farArm: arm(0.0, 0.3) },      // passing
  { at: 0.75, bob: 1.7, lean: 0.04, nearLeg: leg(-0.22, 0.04, 0, -0.2), farLeg: leg(0.36, 0.42, 3, 0.15), nearArm: arm(0.2, 0.42), farArm: arm(-0.18, 0.24) }, // up
  { at: 1.0, bob: 0, lean: 0.05, nearLeg: leg(-0.36, 0.2, 1, -0.55), farLeg: leg(0.42, 0.04, 0, 0.32), nearArm: arm(0.34, 0.5), farArm: arm(-0.3, 0.2) },       // next contact (legs swapped)
];
// The walking leg, placed by its foot over one gait cycle c (0 = heel strike). Stance 60 % of the cycle (measured human
// duty factor): the foot's anchor moves back at exactly the body's speed, so it is planted on screen. Heel strike ->
// foot flat -> heel-off (pivot on the ball) -> toe-off; the swing is a Hermite curve whose end speeds match the ground,
// so the foot leaves and lands without a jerk. S = step length in u.
const GAIT_D = 0.6;
function gaitLeg(c, S) {
  const D = GAIT_D, X0 = S * D, m = -2 * X0 * (1 - D) / D;
  if (c < D) { const ft = c < 0.1 ? 0.3 * (1 - E.io2(c / 0.1)) : c > D - 0.22 ? -0.6 * E.io2((c - (D - 0.22)) / 0.22) : 0;
    return { ik: 1, ax: X0 - 2 * X0 * c / D, ay: 0, ft, lift: 0 }; }
  const s = (c - D) / (1 - D), s2 = s * s, s3 = s2 * s;
  const ax = -X0 * (2 * s3 - 3 * s2 + 1) + m * (s3 - 2 * s2 + s) + X0 * (-2 * s3 + 3 * s2) + m * (s3 - s2);
  return { ik: 1, ax, ay: 5.2 * Math.pow(Math.sin(Math.PI * s), 1.4) * (1 - 0.35 * s), ft: lerp(-0.6, 0.3, E.io2(s)), lift: 0 };
}
// phase in steps (1.0 = one step). heightM: the character's height in metres (the stride is real metres). Returns a pose.
function walkPose(phase, amp = 1, heightM = 1.8) {
  const step = Math.floor(phase), f = phase - step, swap = step % 2 === 1;
  let i = 0; while (i < WALK_KEYS.length - 2 && f >= WALK_KEYS[i + 1].at) i++;
  const a = WALK_KEYS[i], b = WALK_KEYS[i + 1], k = E.io2((f - a.at) / (b.at - a.at));
  const p = mixPose(Object.assign({}, POSE0, a), Object.assign({}, POSE0, b), k);
  delete p.at;
  if (swap) { [p.nearLeg, p.farLeg] = [p.farLeg, p.nearLeg]; [p.nearArm, p.farArm] = [p.farArm, p.nearArm]; }
  const S = STRIDE / heightM * 100, cyc = ((phase / 2) % 1 + 1) % 1;
  Object.assign(p.nearLeg, gaitLeg(cyc, S)); Object.assign(p.farLeg, gaitLeg((cyc + 0.5) % 1, S));
  p.bob = -2.4;                                                                   // soft knees at mid-stance; the dip at contact comes from the legs
  return amp === 1 ? p : mixPose(POSE0, p, amp);
}
function standPose(o = {}) { return mixPose(POSE0, Object.assign({}, POSE0, o), 1); }
const HIP = 51.5; // hip joint height at rest (u)
const STRIDE = 0.62; // metres per step at amp 1 (feet planted: world speed = STRIDE * steps per second)

// ---------------- limb geometry ----------------
const dirv = (ang, fwd) => [Math.sin(ang) * fwd, Math.cos(ang)]; // 0 = straight down; + = forward (screen right before mirroring)
const v2 = { add: (a, b) => [a[0] + b[0], a[1] + b[1]], sub: (a, b) => [a[0] - b[0], a[1] - b[1]], mul: (a, k) => [a[0] * k, a[1] * k],
  len: a => Math.hypot(a[0], a[1]), norm: a => { const l = Math.hypot(a[0], a[1]) || 1; return [a[0] / l, a[1] / l]; } };
// width profile: smooth interpolation through [u, width] keys
function prof(keys, x) {
  if (x <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) if (x <= keys[i][0]) { const [a, va] = keys[i - 1], [b, vb] = keys[i]; return va + (vb - va) * sstep((x - a) / (b - a)); }
  return keys[keys.length - 1][1];
}
// 2-bone IK: joint position for bones a, b from root R to target T; bendSign picks the side (+1 / -1), lengths are kept exactly
function ik2(R, T, a, b, bendSign) {
  const d0 = v2.sub(T, R), D = clamp(v2.len(d0), Math.abs(a - b) + 1e-3, a + b - 1e-3), dn = v2.norm(d0);
  const ca = clamp((a * a + D * D - b * b) / (2 * a * D), -1, 1), al = Math.acos(ca) * bendSign;
  const c = Math.cos(al), s = Math.sin(al), dir = [dn[0] * c - dn[1] * s, dn[0] * s + dn[1] * c];
  return { joint: v2.add(R, v2.mul(dir, a)), end: v2.add(R, v2.mul(dn, D)) };
}
// centre line through a 3-joint chain with a rounded bend: samples { p, t (unit tangent), x (0..1, joint at 0.5) }
function chainSamples(A, B, C, rBend, n = 7) {
  const l1 = v2.len(v2.sub(B, A)), l2 = v2.len(v2.sub(C, B)), d1 = v2.norm(v2.sub(B, A)), d2 = v2.norm(v2.sub(C, B));
  const r = Math.min(rBend, l1 * 0.4, l2 * 0.4), P1 = v2.sub(B, v2.mul(d1, r)), P2 = v2.add(B, v2.mul(d2, r)), out = [];
  for (let i = 0; i <= n; i++) { const k = i / n; out.push({ p: v2.add(A, v2.mul(v2.sub(P1, A), k)), t: d1, x: 0.5 * k * (l1 - r) / l1 }); }
  for (let i = 1; i < 6; i++) { const k = i / 6, q = 1 - k;
    const p = [q * q * P1[0] + 2 * q * k * B[0] + k * k * P2[0], q * q * P1[1] + 2 * q * k * B[1] + k * k * P2[1]];
    const t = v2.norm([2 * q * (B[0] - P1[0]) + 2 * k * (P2[0] - B[0]), 2 * q * (B[1] - P1[1]) + 2 * k * (P2[1] - B[1])]);
    out.push({ p, t, x: lerp(0.5 * (l1 - r) / l1, 0.5 + 0.5 * r / l2, k) }); }
  for (let i = 0; i <= n; i++) { const k = i / n; out.push({ p: v2.add(P2, v2.mul(v2.sub(C, P2), k)), t: d2, x: lerp(0.5 + 0.5 * r / l2, 1, k) }); }
  return out;
}
// draw one continuous limb: fill, cel shadow band (fades where the limb turns edge-on to the light), ink open at the root
function drawLimb(g, S, widths, P, Lv, lw, lineCol, o = {}) {   // widths in px (profile already scaled)
  const L = [], R = [], N = [];
  for (const s of S) { const n = [-s.t[1], s.t[0]], w = prof(widths, s.x) / 2; N.push([n, w]); L.push(v2.add(s.p, v2.mul(n, w))); R.push(v2.sub(s.p, v2.mul(n, w))); }
  const e = S[S.length - 1], en = N[N.length - 1], cap = [];
  for (let i = 1; i < 8; i++) { const a = Math.PI * i / 8, c = Math.cos(a), s = Math.sin(a); cap.push([e.p[0] + (en[0][0] * c + e.t[0] * s) * en[1], e.p[1] + (en[0][1] * c + e.t[1] * s) * en[1]]); }
  const b = S[0], bn = N[0], top = [];
  for (let i = 1; i < 8; i++) { const a = Math.PI * i / 8, c = Math.cos(a), s = Math.sin(a); top.push([b.p[0] - (bn[0][0] * c + b.t[0] * s) * bn[1], b.p[1] - (bn[0][1] * c + b.t[1] * s) * bn[1]]); }
  const outline = [...L, ...cap, ...R.slice().reverse(), ...top];
  path(g, outline); g.fillStyle = css(P.base); g.fill();
  g.save(); path(g, outline); g.clip();
  const sh = [], inner = [];
  S.forEach((s, i) => { const [n, w] = N[i], dl = n[0] * Lv[0] + n[1] * Lv[1], ns = dl < 0 ? n : v2.mul(n, -1), k = sstep(clamp((Math.abs(dl) - 0.06) / 0.4));
    sh.push(v2.add(s.p, v2.mul(ns, w * 1.08))); inner.push(v2.add(s.p, v2.mul(ns, w - w * 0.85 * k))); });
  path(g, [...sh, ...inner.reverse()]); g.fillStyle = css(P.sh); g.fill();
  if (o.inside) o.inside(N);
  g.restore();
  g.beginPath(); g.moveTo(L[0][0], L[0][1]); for (const p of [...L.slice(1), ...cap, ...R.slice().reverse()]) g.lineTo(p[0], p[1]);
  g.strokeStyle = lineCol; g.lineWidth = lw; g.lineJoin = 'round'; g.lineCap = 'round'; g.stroke();
  return { L, R, N };
}
// a fold crease on the inside of a bend, strength = how bent the joint is (continuous, never pops)
function crease(g, S, N, x0, side, amt, col, lw) {
  if (amt < 0.02) return;
  const i = S.findIndex(s => s.x >= x0); if (i < 1) return;
  const s = S[i], [n, w] = N[i], p0 = v2.add(s.p, v2.mul(n, side * w * 0.95)), p1 = v2.add(s.p, v2.mul(n, side * w * 0.35));
  g.save(); g.globalAlpha = clamp(amt); g.beginPath(); g.moveTo(p0[0], p0[1]); g.quadraticCurveTo(...v2.add(v2.mul(v2.add(p0, p1), 0.5), v2.mul(s.t, 1.2 * w * 0.3)), p1[0], p1[1]);
  g.strokeStyle = col; g.lineWidth = lw; g.stroke(); g.restore();
}
// shoe in foot-local space (ankle at origin): heel and ball rotate with the foot; the toe box stays flat when the heel lifts
function footShape(A, ft, u) {
  const rot = (p, c, a) => { const s = Math.sin(a), k = Math.cos(a), d = v2.sub(p, c); return [c[0] + d[0] * k - d[1] * s, c[1] + d[0] * s + d[1] * k]; };
  const a = -ft, ball0 = [7.0 * u, 3.4 * u];
  const rear = [[-2.6 * u, -3.0 * u], [-3.5 * u, -0.6 * u], [-3.3 * u, 2.6 * u], [-2.6 * u, 3.4 * u], [ball0[0], ball0[1]], [4.6 * u, -0.8 * u], [2.4 * u, -3.2 * u]].map(p => rot(p, [0, 0], a));
  const ball = rot(ball0, [0, 0], a), ta = ft > 0 ? a : 0;   // toes follow the foot up, but stay flat on the ground when the heel rises
  const toe = [[0, 0], [3.0 * u, -0.1 * u], [4.4 * u, -0.9 * u], [4.2 * u, -2.4 * u], [2.2 * u, -3.4 * u], [-1.6 * u, -3.9 * u]].map(p => rot(v2.add(ball, p), ball, ta));
  return { pts: [rear[0], rear[1], rear[2], rear[3], ...toe.slice(0, 5), toe[5], rear[5], rear[6]], sole: [rear[2], rear[3], ball, toe[1], toe[2]],
    low: Math.max(...[rear[2], rear[3], ball, toe[1], toe[2]].map(p => p[1])) };
}
// hand: palm, finger block (curls with `fist`), thumb on the forward side; dir = wrist -> knuckles; thumbN never flips
function drawHand(g, W, dir, fist, P, lw, lineCol, u, sz = 1, ix = 0) {
  const n = [dir[1], -dir[0]];                                  // rotate the hand direction by -90°: forward when hanging, up when reaching
  const at = (x, y) => [W[0] + (dir[0] * x + n[0] * y) * u * sz, W[1] + (dir[1] * x + n[1] * y) * u * sz];
  // open hand and fist share one point list, so the hand morphs continuously (no pop) as `fist` changes
  const OPEN = [[-0.6, 2.1], [4.8, 2.5], [7.6, 2.1], [9.9, 0.3], [9.7, -1.4], [7.4, -2.3], [4.8, -2.3], [-0.6, -2.0]];
  const FIST = [[-0.6, 2.1], [4.4, 2.8], [6.6, 2.5], [7.7, 1.0], [7.6, -1.3], [6.4, -2.9], [3.6, -3.0], [-0.6, -2.0]];
  const f = sstep(clamp(fist)), palm = OPEN.map((q, i) => at(lerp(q[0], FIST[i][0], f), lerp(q[1], FIST[i][1], f)));
  spath(g, palm); g.fillStyle = css(P.base); g.fill(); g.strokeStyle = lineCol; g.lineWidth = lw * 0.85; g.stroke();
  g.save(); spath(g, palm); g.clip(); path(g, [at(-1, -2.2 + f * 0.6), at(11, -1.4 + f * 0.4), at(11, -4), at(-1, -4)]); g.fillStyle = css(P.sh); g.fill(); g.restore();
  g.strokeStyle = css(P.sh); g.lineWidth = lw * 0.6;                          // finger separations (open) -> knuckle folds (fist)
  for (const y of [-0.9, 0.2, 1.3]) { const p0 = at(lerp(5.4, 6.0, f), y), p1 = at(lerp(9.0, 7.3, f), lerp(y * 0.85, y * 0.7 - 0.3, f)); g.beginPath(); g.moveTo(p0[0], p0[1]); g.lineTo(p1[0], p1[1]); g.stroke(); }
  if (ix > 0.01) {                                                              // index finger straightens out of the fist, joint by joint
    const k0 = at(4.9, 1.3), b1 = at(4.9 + 2.4, 1.3 - (1 - ix) * 1.8), b2 = at(4.9 + 2.4 + 2.2 * ix + 0.4, 1.3 - (1 - ix) * 3.2);
    const fw = 1.7 * u * sz, d1 = v2.norm(v2.sub(b1, k0)), d2 = v2.norm(v2.sub(b2, b1)), nn = d => [-d[1] * fw / 2, d[0] * fw / 2];
    const pts = [v2.add(k0, nn(d1)), v2.add(b1, nn(v2.norm(v2.add(d1, d2)))), v2.add(b2, nn(d2)), v2.add(b2, v2.mul(d2, fw * 0.45)), v2.sub(b2, nn(d2)), v2.sub(b1, nn(v2.norm(v2.add(d1, d2)))), v2.sub(k0, nn(d1))];
    spath(g, pts); g.fillStyle = css(P.base); g.fill(); g.strokeStyle = lineCol; g.lineWidth = lw * 0.8; g.stroke();
  }
  const TO = [[0.8, 1.9], [2.6, 3.6], [4.4, 3.7], [4.6, 2.8], [2.8, 1.6]], TF = [[1.8, 2.1], [3.8, 3.1], [6.4, 2.4], [6.5, 1.3], [3.8, 1.2]];   // thumb wraps across the curled fingers
  const th = TO.map((q, i) => at(lerp(q[0], TF[i][0], f), lerp(q[1], TF[i][1], f)));
  spath(g, th); g.fillStyle = css(P.mid || P.base); g.fill(); g.strokeStyle = lineCol; g.lineWidth = lw * 0.75; g.stroke();
  return at(lerp(7.0, 5.2, f), lerp(0.4, -0.2, f));                           // grip point
}

// body(g, x, y, h, ch, pose, o): o = { facing, L, head: { yaw, pitch, expr, blink, gaze, talk }, item: 'flashlight' }
// returns world-useful points in the layer's pixel space: { hand, handDir, head, hip }
function body(g, x, y, h, ch, pose, o = {}) {
  const pal = ch.pal, u = h / 100, F = o.facing || 1, Lk = o.L ?? 1, Ll = Lk * F; // Ll: light side in body-local coords
  const sig = Ll > 0 ? -1 : 1, lw = Math.max(1.4, 0.32 * u), LC = css(pal.line), LT = css(pal.line, 0.45);
  const Lv = v2.norm([Ll > 0 ? 1 : -1, -0.55]);                                  // direction toward the key light (local)
  const fwd = 0.82, bob = (pose.bob || 0) * u * 0.5;
  const P = { pants: pal.pants, boots: pal.boots, jacket: pal.jacket, skin: pal.skin };
  const far = p => gradePal(p, '#05070c', 0.3);
  g.save(); g.translate(x, y); if (F < 0) g.scale(-1, 1);
  const TH = 23.5 * u, SH = 24.6 * u, LEGW = [[0, 10.8], [0.22, 9.8], [0.42, 8.0], [0.5, 7.6], [0.6, 7.8], [0.68, 7.6], [0.88, 6.6], [1, 6.4]].map(([a, b]) => [a, b * u]);
  // Legs are solved with true bone lengths in the walking plane (side view: the direction of travel is screen x, so a
  // planted foot stays planted on screen). A leg is either posed by angles (sw / kn, FK) or placed by its foot (ik = 1:
  // anchor ax along the ground, lift ay, pitch ft); ik blends the two. The foot pivots on the heel (ft > 0) or the ball
  // (ft < 0), so the contact point never slides while the foot rolls. The pelvis drops just enough for planted feet to be
  // reachable, and otherwise grounds itself so the lower foot touches y = 0 (no floating, no sinking).
  const rotP = (q, a) => [q[0] * Math.cos(a) - q[1] * Math.sin(a), q[0] * Math.sin(a) + q[1] * Math.cos(a)];
  const HEEL = [-2.6 * u, 3.4 * u], BALL = [7.0 * u, 3.4 * u], LMAX = TH + SH - 0.3 * u;
  const solveLeg = (lg, near, hy) => {
    const hip = [near ? 4.2 * u : -3.8 * u, hy], kn = clamp(lg.kn, 0, 2.3), ft = clamp(lg.ft || 0, -1.1, 0.6), w = clamp(lg.ik || 0);
    let knee = v2.add(hip, v2.mul(dirv(lg.sw, 1), TH)), ank = v2.add(knee, v2.mul(dirv(lg.sw - kn, 1), SH));
    ank[1] -= (lg.lift || 0) * u * 0.6;
    if (w > 0) {
      const flat = [hip[0] + (lg.ax || 0) * u, -3.4 * u - (lg.ay || 0) * u], pv = ft > 0 ? HEEL : BALL;
      const ai = v2.sub(v2.add(flat, pv), rotP(pv, -ft)); ank = [lerp(ank[0], ai[0], w), lerp(ank[1], ai[1], w)];
    }
    const groundAnk = -footShape([0, 0], ft, u).low;                            // ankle height that puts the lowest sole point on y = 0
    return { hip, knee, ank, ft, kn, w, ay: lg.ay || 0, groundAnk, lifted: (lg.lift || 0) > 0 || (w > 0 && (lg.ay || 0) > 0.05) };
  };
  let hipY = -HIP * u - bob;                                                      // bob < 0 = lower (crouch, the walk's down key)
  { const a = solveLeg(pose.nearLeg, true, hipY), b = solveLeg(pose.farLeg, false, hipY), wI = Math.max(a.w, b.w);
    const fl = Math.min(a.groundAnk - a.ank[1], b.groundAnk - b.ank[1]);       // FK: the lowest foot touches the ground
    if (fl > 0 && !pose.air) hipY += fl * (1 - wI);
    for (const l of [a, b]) {                                                    // IK: feet on (or landing on) the ground must be reachable;
      const wr = l.w * (1 - sstep(clamp(l.ay / 3)));                                // a landing foot pulls the hip down gradually, never in one frame
      if (wr <= 0) continue;
      const dx = l.ank[0] - l.hip[0], need = l.ank[1] - Math.sqrt(Math.max(0, LMAX * LMAX - dx * dx));
      if (need > hipY) hipY = lerp(hipY, need, wr);
    } }
  const lean = pose.lean || 0, tw = clamp((pose.nearArm.sw - pose.farArm.sw) * 0.9, -1, 1) * 0.7;   // shoulder counter-rotation (u)
  const torsoPt = (px, py) => { const k = (py - HIP) * u; return [px * u + Math.sin(lean) * k, hipY - Math.cos(lean) * k]; }; // py = height in u above the ground at rest
  const out = {};
  const proj = (root, p) => [root[0] + (p[0] - root[0]) * fwd, p[1]];
  const drawLeg = (lg, near) => {
    const Lg = solveLeg(lg, near, hipY), { hip, ft, kn } = Lg; let { knee, ank } = Lg;
    const sinks = ank[1] > Lg.groundAnk; if (sinks) ank = [ank[0], Lg.groundAnk];
    if (Lg.w > 0 || Lg.lifted || sinks || v2.len(v2.sub(ank, hip)) > TH + SH - 1e-3) {
      const s = ik2(hip, ank, TH, SH, -1); knee = s.joint; ank = s.end;           // re-solve the knee: lengths exact, knee in front
    }
    const fs = footShape(ank, ft, u);
    if (o.debug) o.debug[(near ? 'near' : 'far') + 'Leg'] = { hip, knee, ank, toeLow: Math.max(...fs.pts.map(p => ank[1] + p[1])), u };
    if (o.debug) { const b = v2.add(ank, [7.0 * u * Math.cos(-ft) - 3.4 * u * Math.sin(-ft), 7.0 * u * Math.sin(-ft) + 3.4 * u * Math.cos(-ft)]); o.debug[(near ? 'near' : 'far') + 'Leg'].ball = b; }
    const Pp = near ? P.pants : far(P.pants), Bb = near ? P.boots : far(P.boots);
    // shoe first, so the trouser hem overlaps its top
    const shoe = fs.pts.map(p => v2.add(ank, p));
    spath(g, shoe); g.fillStyle = css(Bb.base); g.fill();
    g.save(); spath(g, shoe); g.clip(); g.beginPath(); fs.sole.forEach((p, i) => { const q = v2.add(ank, p); i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]); });
    g.strokeStyle = css(mixv(Bb.sh, '#000000', 0.45)); g.lineWidth = 2.6 * u; g.stroke();
    const lace = v2.add(ank, fs.pts[fs.pts.length - 2]); g.fillStyle = css(Bb.sh); g.beginPath(); g.arc(lace[0], lace[1], 1.4 * u, 0, TAU); g.fill(); g.restore();
    spath(g, shoe); g.strokeStyle = LC; g.lineWidth = lw; g.stroke();
    const S = chainSamples(hip, knee, v2.add(ank, [0.3 * u, -0.6 * u]), 4.4 * u);
    const lim = drawLimb(g, S, LEGW, Pp, Lv, lw, LC, { inside: N => crease(g, S, N, 0.53, -1, (kn - 0.25) * 1.6, css(Pp.sh), lw * 0.9) });
    // trouser hem: a slightly darker band where the leg meets the shoe
    const e = S[S.length - 1], en = lim.N[lim.N.length - 1][0], ew = prof(LEGW, 1) / 2;
    g.beginPath(); g.moveTo(...v2.add(v2.sub(e.p, v2.mul(e.t, 1.2 * u)), v2.mul(en, ew))); g.lineTo(...v2.sub(v2.sub(e.p, v2.mul(e.t, 1.2 * u)), v2.mul(en, ew)));
    g.strokeStyle = css(Pp.sh, 0.8); g.lineWidth = lw; g.stroke();
  };
  const UA = 18.8 * u, FA = 14.5 * u, ARMW = [[0, 8.8], [0.16, 8.0], [0.42, 6.6], [0.5, 6.3], [0.58, 6.8], [0.75, 6.0], [0.93, 5.2], [1, 5.4]].map(([a, b]) => [a, b * u]);
  const shoulder = near => torsoPt(near ? 9.6 + tw : -8.4 - tw * 0.6, 81.5);
  const drawArm = (am, near, side) => {
    const s0 = shoulder(near), ang = am.sw + lean * 0.5 + (near ? 1 : -1) * (am.out || 0) * 0.7, elb = clamp(am.el, 0.02, 2.6);   // the elbow flexes forward only, up to ~150° (human range)
    let el = v2.add(s0, v2.mul(dirv(ang, 1), UA)), wr = v2.add(el, v2.mul(dirv(ang + elb, 1), FA));
    if (o.debug) o.debug[(near ? 'near' : 'far') + 'Arm'] = { s0, el, wr, u };
    const cr = clamp(am.cr || 0, -0.3, 1.5), kx = Math.cos(cr) * fwd - Math.sin(cr) * 0.57 * (near ? 1 : -0.6);   // across the chest = toward the far side on screen
    const pa = (p) => [s0[0] + (p[0] - s0[0]) * kx, p[1]]; el = pa(el); wr = pa(wr);
    const J = near ? P.jacket : far(P.jacket), Sk = near ? P.skin : far(P.skin);
    const S = chainSamples(s0, el, wr, 3.6 * u);
    drawLimb(g, S, ARMW, J, Lv, lw, LC, { inside: N => {
      crease(g, S, N, 0.53, 1, (elb - 0.35) * 1.3, css(J.sh), lw * 0.8);
      const i = S.length - 3, s = S[i], [n, w] = N[i];                          // cuff seam
      g.beginPath(); g.moveTo(...v2.add(s.p, v2.mul(n, w))); g.lineTo(...v2.sub(s.p, v2.mul(n, w))); g.strokeStyle = LT; g.lineWidth = lw * 0.8; g.stroke();
    } });
    const drawPatch = () => { if (pal.patch && side === pal.patch.side) { const pp = v2.add(s0, v2.mul(v2.sub(el, s0), 0.3)); g.fillStyle = css(near ? pal.patch.base : far(pal.patch).base); g.beginPath(); g.arc(pp[0], pp[1], 2.5 * u, 0, TAU); g.fill(); g.strokeStyle = LC; g.lineWidth = lw * 0.7; g.stroke(); } };
    if (!near) drawPatch();
    const fd = v2.norm(v2.sub(wr, el)), wa = (am.wr || 0) * (near ? 1 : 1), c = Math.cos(wa), s = Math.sin(wa), hd = [fd[0] * c - fd[1] * s, fd[0] * s + fd[1] * c];
    const fist = clamp(o.item === 'flashlight' && near ? 1 : am.fist ?? 0.25);
    if (near) {                                                                   // shoulder cap: the jacket's deltoid over the arm root, lit like the arm
      const c = [s0[0] - 0.4 * u, s0[1] + 0.3 * u], r = 4.4 * u;
      g.beginPath(); g.arc(c[0], c[1], r, 0, TAU); g.fillStyle = css(J.base); g.fill();
      g.save(); g.beginPath(); g.arc(c[0], c[1], r, 0, TAU); g.clip(); const sd = v2.mul(Lv, -1);
      path(g, [v2.add(c, v2.mul([sd[1], -sd[0]], 2 * r)), v2.add(v2.add(c, v2.mul(sd, 0.35 * r)), v2.mul([sd[1], -sd[0]], 2 * r)), v2.add(v2.add(c, v2.mul(sd, 0.35 * r)), v2.mul([-sd[1], sd[0]], 2 * r)), v2.add(c, v2.mul([-sd[1], sd[0]], 2 * r)), v2.add(c, v2.mul(sd, 3 * r))]);
      g.fillStyle = css(J.sh); g.fill(); g.restore();
      g.beginPath(); g.arc(c[0], c[1], r, -Math.PI * 0.98 + lean, Math.PI * 0.02 + lean); g.strokeStyle = LC; g.lineWidth = lw * 1.1; g.stroke();
    }
    if (near) drawPatch();
    const grip = drawHand(g, v2.sub(wr, v2.mul(fd, 0.8 * u)), hd, fist, Sk, lw, LC, u, 1, near ? (am.ix || 0) : 0);
    if (near && o.item === 'flashlight') {
      const a = Math.atan2(hd[1], hd[0]) - 1.2;
      g.save(); g.translate(grip[0], grip[1]); g.rotate(a);
      g.fillStyle = '#1b1c20'; rr(g, -3 * u, -1.3 * u, 10.5 * u, 2.6 * u, 0.8 * u); g.fill(); g.fillStyle = '#2a2c32'; g.fillRect(5.5 * u, -1.7 * u, 2.4 * u, 3.4 * u);
      g.fillStyle = '#e8edf5'; g.fillRect(7.9 * u, -1.7 * u, 0.9 * u, 3.4 * u); g.restore();
      out.hand = [grip[0] + Math.cos(a) * 8.8 * u, grip[1] + Math.sin(a) * 8.8 * u]; out.handDir = [Math.cos(a), Math.sin(a)];
    } else if (near) { out.hand = grip; out.handDir = hd; }
    return s0;
  };
  const nearSide = F > 0 ? 'L' : 'R', farSide = F > 0 ? 'R' : 'L';
  drawArm(pose.farArm, false, farSide); drawLeg(pose.farLeg, false); drawLeg(pose.nearLeg, true);
  // pelvis: the trousers' seat joins both thighs under the jacket hem (no gap or seam between the legs)
  const pv = [torsoPt(-9.0, 56), torsoPt(9.8, 56), torsoPt(10.4, 49), [9.2 * u, hipY + 4.4 * u], [0.6 * u, hipY + 5.6 * u], [-8.4 * u, hipY + 4.4 * u], torsoPt(-9.4, 49)];
  spath(g, pv); g.fillStyle = css(P.pants.base); g.fill();
  // torso: jacket over a tapered chest (shoulders 23 u > hips 19 u > waist 17 u), three-quarter view: the near half is wider
  const J = pal.jacket, jk = [torsoPt(3.8, 87.6), torsoPt(7.6, 85.8), torsoPt(11.8, 82.6), torsoPt(11.4, 77), torsoPt(10.7, 70), torsoPt(9.3, 60), torsoPt(9.6, 51),
    torsoPt(10.1, 45.2), torsoPt(1.0, 44.4), torsoPt(-8.9, 45.2), torsoPt(-8.4, 51), torsoPt(-8.1, 60), torsoPt(-9.2, 70), torsoPt(-9.7, 77), torsoPt(-10.0, 82.4), torsoPt(-6.4, 85.6), torsoPt(-2.6, 87.6)];
  spath(g, jk); g.fillStyle = css(J.base); g.fill();
  g.save(); spath(g, jk); g.clip();
  const sx = sig < 0 ? -1 : 1;
  spath(g, [torsoPt(sx * 3.6, 92), torsoPt(sx * 5.4, 72), torsoPt(sx * 4.6, 58), torsoPt(sx * 5.2, 40), torsoPt(sx * 20, 40), torsoPt(sx * 20, 92)]); g.fillStyle = css(J.sh); g.fill();  // shadow side
  path(g, [torsoPt(-2.6, 87), torsoPt(2.4, 76), torsoPt(6.6, 87)]); g.fillStyle = css(pal.tee.base); g.fill();                        // tee in the open collar
  g.beginPath(); g.moveTo(...torsoPt(2.4, 76)); g.lineTo(...torsoPt(1.4, 44.6)); g.strokeStyle = LC; g.lineWidth = lw; g.stroke();     // zip
  for (const s of [-1, 1]) { const cx = s > 0 ? 6.2 : -5.0; g.beginPath(); const a = torsoPt(cx - 2.8, 73.6), b = torsoPt(cx + 2.8, 73.6), c = torsoPt(cx + 2.6, 67.5), d = torsoPt(cx - 2.6, 67.5);
    g.moveTo(...a); g.lineTo(...b); g.lineTo(...c); g.lineTo(...d); g.closePath(); g.strokeStyle = LT; g.lineWidth = lw * 0.8; g.stroke(); }                        // chest pockets
  g.beginPath(); g.moveTo(...torsoPt(-9, 49.5)); g.quadraticCurveTo(...torsoPt(1, 48.3), ...torsoPt(10, 49.5)); g.strokeStyle = LT; g.lineWidth = lw; g.stroke(); // hem band
  for (const s of [-1, 1]) { g.beginPath(); g.moveTo(...torsoPt(s * 7.2, 76)); g.quadraticCurveTo(...torsoPt(s * 8.6, 66), ...torsoPt(s * 7.4, 56)); g.strokeStyle = css(pal.line, 0.25); g.lineWidth = lw * 0.8; g.stroke(); } // side folds
  g.strokeStyle = css(J.rim, 0.7); g.lineWidth = 1.6 * u; g.beginPath(); g.moveTo(...torsoPt(-sx * 11.2, 81)); g.quadraticCurveTo(...torsoPt(-sx * 11.4, 72), ...torsoPt(-sx * 9.4, 60)); g.stroke(); // rim on the lit edge
  g.restore(); spath(g, jk); g.strokeStyle = LC; g.lineWidth = lw * 1.2; g.stroke();
  // neck (6 u wide, tapers into the collar) and the turned-up collar
  const n0 = torsoPt(-2.4, 84.5), n1 = torsoPt(3.6, 84.5), n2 = torsoPt(3.0, 90.5), n3 = torsoPt(-1.9, 90.5);
  spath(g, [n0, n1, n2, n3]); g.fillStyle = css(pal.skin.mid); g.fill();
  g.save(); spath(g, [n0, n1, n2, n3]); g.clip(); path(g, [torsoPt(-3, 88.4), torsoPt(4, 87.2), torsoPt(4, 84), torsoPt(-3, 84)]); g.fillStyle = css(pal.skin.sh); g.fill(); g.restore(); // chin shadow on the neck
  for (const s of [-1, 1]) { const f = [torsoPt(s * 5.4 + 0.6, 85.2), torsoPt(s * 4.2 + 0.6, 88.4), torsoPt(s * 2.2 + 0.6, 87.4), torsoPt(0.9, 79)]; spath(g, f); g.fillStyle = css(s === sx ? J.sh : J.base); g.fill(); g.strokeStyle = LC; g.lineWidth = lw; g.stroke(); }
  const neckTop = torsoPt(0.6, 89.6);
  g.restore();
  // head: never mirrored; its yaw follows the facing direction
  const hd = o.head || {}, s = 14.6 * u / 272, hx = x + F * neckTop[0], hy = y + neckTop[1] - 116 * s;
  face(g, hx, hy, s, { pal, hairBack: ch.hairBack, hairFront: ch.hairFront }, Object.assign({}, hd, { yaw: (hd.yaw ?? 0.32) * F, L: Lk, roll: (hd.roll || 0) + lean * 0.4 * F }));
  g.save(); g.translate(x, y); if (F < 0) g.scale(-1, 1);
  drawArm(pose.nearArm, true, nearSide);
  g.restore();
  const m = p => p && [x + F * p[0], y + p[1]];
  return { hand: m(out.hand), handDir: out.handDir && [out.handDir[0] * F, out.handDir[1]], head: [hx, hy], hip: [x, y + hipY] };
}

// ---------------- pose library: start from these in shots (blend with mixPose, key them with kf / E.io2) ----------------
const POSES = {
  stand: () => standPose(),
  relaxed: () => standPose({ nearArm: arm(0.02, 0.16, 0.05, 0.05, 0.15), farArm: arm(-0.02, 0.14, 0.04, 0.05, 0.15), nearLeg: leg(0.08, 0.06), farLeg: leg(-0.07, 0.03) }),
  reach: () => standPose({ lean: 0.08, nearArm: arm(1.45, 0.12, 0.04, 0.0, 0.0), farArm: arm(-0.1, 0.3), nearLeg: leg(0.2, 0.12), farLeg: leg(-0.2, 0.05) }),
  point: () => standPose({ nearArm: arm(1.3, 0.06, 0.02, -0.05, 0.95, 0, 1), farArm: arm(-0.05, 0.25) }),
  wave: () => standPose({ nearArm: arm(1.75, 1.35, 0.35, -0.15, 0.0), farArm: arm(-0.05, 0.22) }),
  handsUp: () => standPose({ lean: -0.04, nearArm: arm(1.65, 1.45, 0.4, -0.1, 0.0), farArm: arm(1.6, 1.5, 0.4, -0.1, 0.0) }),
  guard: () => standPose({ lean: 0.1, bob: -6, nearArm: arm(0.45, 2.15, 0.05, 0.2, 1, 0.5), farArm: arm(0.75, 2.05, 0.1, 0.2, 1, 0.3), nearLeg: leg(0.32, 0.5), farLeg: leg(-0.3, 0.45, 0, -0.2) }),
  crouch: () => standPose({ lean: 0.22, bob: -26, nearArm: arm(0.55, 0.7, 0.1), farArm: arm(0.3, 0.6, 0.08), nearLeg: leg(0.6, 1.4), farLeg: leg(0.1, 1.2, 0, -0.3) }),
  thinking: () => standPose({ nearArm: arm(0.55, 2.6, 0.0, 0.25, 0.55, 1.45), farArm: arm(0.3, 1.55, 0.05, 0.0, 0.3, 1.2) }),
  flinch: () => standPose({ lean: -0.12, bob: -3, nearArm: arm(0.9, 1.8, 0.2, 0.4, 0.2), farArm: arm(0.4, 1.2, 0.1), nearLeg: leg(-0.05, 0.2), farLeg: leg(-0.25, 0.15, 0, -0.3) }),
};
