'use strict';
// ================= full-body rig: three-quarter front view, the face kit's head on top =================
// Origin = the point on the ground between the feet. h = full height in px (feet to crown). u = h / 100.
// facing: +1 = turned three-quarter to screen right, -1 = to screen left. The body geometry mirrors, but every piece keeps
// its identity (the character's LEFT arm stays the left arm), and the head is never mirrored (only its yaw flips), so a
// scar, patch or parting never jumps to the wrong side (character rule C7).
// Poses are key poses blended with easing; the walk cycle is four keys per step (contact, down, passing, up), never a sine wave.

const POSE0 = { lean: 0, bob: 0, twist: 0,
  nearLeg: { sw: 0.06, kn: 0.04, lift: 0 }, farLeg: { sw: -0.06, kn: 0.04, lift: 0 },
  nearArm: { sw: 0.05, el: 0.2, out: 0.06 }, farArm: { sw: -0.04, el: 0.18, out: 0.05 } };
function mixPose(a, b, k) {
  const r = {}; for (const key in a) r[key] = (typeof a[key] === 'object') ? mixPose(a[key], b[key] || a[key], k) : lerp(a[key], b[key] ?? a[key], k);
  return r;
}
const leg = (sw, kn, lift = 0) => ({ sw, kn, lift }), arm = (sw, el, out = 0.06) => ({ sw, el, out });
// one step = half a cycle; the second half swaps near and far
const WALK_KEYS = [
  { at: 0.0, bob: 0, lean: 0.05, nearLeg: leg(0.42, 0.04), farLeg: leg(-0.36, 0.18, 1), nearArm: arm(-0.3, 0.32), farArm: arm(0.32, 0.38) },        // contact
  { at: 0.25, bob: -2.0, lean: 0.06, nearLeg: leg(0.22, 0.26), farLeg: leg(-0.2, 0.62, 3), nearArm: arm(-0.18, 0.34), farArm: arm(0.2, 0.36) },     // down
  { at: 0.5, bob: 0.6, lean: 0.05, nearLeg: leg(0.0, 0.06), farLeg: leg(0.14, 1.0, 6.5), nearArm: arm(0.0, 0.3), farArm: arm(0.0, 0.3) },           // passing
  { at: 0.75, bob: 1.7, lean: 0.04, nearLeg: leg(-0.22, 0.04), farLeg: leg(0.36, 0.42, 3), nearArm: arm(0.2, 0.34), farArm: arm(-0.18, 0.34) },     // up
  { at: 1.0, bob: 0, lean: 0.05, nearLeg: leg(-0.36, 0.18, 1), farLeg: leg(0.42, 0.04), nearArm: arm(0.32, 0.38), farArm: arm(-0.3, 0.32) },        // next contact (legs swapped)
];
// phase in steps (1.0 = one step). Returns a pose.
function walkPose(phase, amp = 1) {
  const step = Math.floor(phase), f = phase - step, swap = step % 2 === 1;
  let i = 0; while (i < WALK_KEYS.length - 2 && f >= WALK_KEYS[i + 1].at) i++;
  const a = WALK_KEYS[i], b = WALK_KEYS[i + 1], k = E.io2((f - a.at) / (b.at - a.at));
  const p = mixPose(Object.assign({}, POSE0, a), Object.assign({}, POSE0, b), k);
  if (swap) { [p.nearLeg, p.farLeg] = [p.farLeg, p.nearLeg]; [p.nearArm, p.farArm] = [p.farArm, p.nearArm]; }
  return amp === 1 ? p : mixPose(POSE0, p, amp);
}
function standPose(o = {}) { return mixPose(POSE0, Object.assign({}, POSE0, o), 1); }
const STRIDE = 0.62; // metres per step at amp 1 (feet planted: world speed = STRIDE * steps per second)

// tapered two-tone limb segment: base fill, hard shadow strip on the shadow side, ink outline
function seg2(g, a, b, w0, w1, P, shadowSign, lw, lineCol) {
  const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l;
  const s = Math.sign(nx) === shadowSign ? 1 : -1; // pick the normal that points to the shadow side
  const capA = Math.atan2(ny, nx), q = [];
  g.beginPath(); g.moveTo(a[0] + nx * w0 / 2, a[1] + ny * w0 / 2); g.lineTo(b[0] + nx * w1 / 2, b[1] + ny * w1 / 2);
  g.arc(b[0], b[1], w1 / 2, capA, capA + Math.PI, false); g.lineTo(a[0] - nx * w0 / 2, a[1] - ny * w0 / 2); g.arc(a[0], a[1], w0 / 2, capA + Math.PI, capA, false); g.closePath();
  g.fillStyle = css(P.base); g.fill();
  g.save(); g.clip(); g.beginPath();
  g.moveTo(a[0] + s * nx * w0 * 0.08, a[1] + s * ny * w0 * 0.08); g.lineTo(b[0] + s * nx * w1 * 0.08, b[1] + s * ny * w1 * 0.08);
  g.lineTo(b[0] + s * nx * w1, b[1] + s * ny * w1); g.lineTo(a[0] + s * nx * w0, a[1] + s * ny * w0); g.closePath(); g.fillStyle = css(P.sh); g.fill(); g.restore();
  // ink only the two sides: joints stay seamless (no rings at knees and elbows); ends are covered by the next piece
  g.beginPath(); g.moveTo(a[0] + nx * w0 / 2, a[1] + ny * w0 / 2); g.lineTo(b[0] + nx * w1 / 2, b[1] + ny * w1 / 2);
  g.moveTo(a[0] - nx * w0 / 2, a[1] - ny * w0 / 2); g.lineTo(b[0] - nx * w1 / 2, b[1] - ny * w1 / 2);
  g.strokeStyle = lineCol; g.lineWidth = lw; g.lineCap = 'round'; g.stroke();
}
const dirv = (ang, fwd) => [Math.sin(ang) * fwd, Math.cos(ang)]; // 0 = straight down; + = forward (screen right before mirroring)

// body(g, x, y, h, ch, pose, o): o = { facing, L, head: { yaw, pitch, expr, blink, gaze, talk }, item: 'flashlight' }
// returns world-useful points in the layer's pixel space: { hand, handDir, head, hip }
function body(g, x, y, h, ch, pose, o = {}) {
  const pal = ch.pal, u = h / 100, F = o.facing || 1, L = o.L ?? 1, Ll = L * F; // Ll: light side in body-local coords
  const sig = Ll > 0 ? -1 : 1, lw = Math.max(1.4, 0.32 * u), LC = css(pal.line), LT = css(pal.line, 0.5);
  const fwd = 0.82, bob = (pose.bob || 0) * u * 0.5;
  const P = { pants: pal.pants, boots: pal.boots, jacket: pal.jacket, skin: pal.skin };
  const far = p => gradePal(p, '#05070c', 0.3);
  g.save(); g.translate(x, y); if (F < 0) g.scale(-1, 1);
  const hipY = -47 * u + bob, hipC = [0, hipY], lean = pose.lean || 0;
  const torsoPt = (px, py) => { const k = (py - 47) * u; return [px * u + Math.sin(lean) * k, hipY - Math.cos(lean) * k]; }; // py = height in u above the ground at rest; the torso leans around the hip
  const out = {};
  const drawLeg = (lg, near) => {
    const hip = [near ? 3.6 * u : -3.4 * u, hipY], th = 22.5 * u, sh = 21 * u;
    const knee = [hip[0] + dirv(lg.sw, fwd)[0] * th, hip[1] + dirv(lg.sw, fwd)[1] * th];
    let ank = [knee[0] + dirv(lg.sw - lg.kn, fwd)[0] * sh, knee[1] + dirv(lg.sw - lg.kn, fwd)[1] * sh];
    const ground = -3.2 * u - (lg.lift || 0) * u * 0.6; if (ank[1] > ground) { const d = ank[1] - ground; ank = [ank[0], ground]; knee[1] -= d * 0.5; }
    const Pp = near ? P.pants : far(P.pants), Bb = near ? P.boots : far(P.boots);
    seg2(g, hip, knee, 10.6 * u, 8.2 * u, Pp, sig, lw, LC); seg2(g, knee, ank, 8.2 * u, 6.2 * u, Pp, sig, lw, LC);
    // boot: heel to toe, toe points forward and a little toward camera
    const toe = [ank[0] + 7.2 * u, ank[1] + 2.4 * u - (lg.lift || 0) * 0.15 * u];
    seg2(g, [ank[0] - 1.2 * u, ank[1] + 0.8 * u], toe, 6.4 * u, 4.6 * u, Bb, sig, lw, LC);
    g.beginPath(); g.moveTo(ank[0] - 3.6 * u, ank[1] + 2.6 * u); g.lineTo(toe[0] + 1.6 * u, toe[1] + 1.4 * u); g.strokeStyle = css(mixv(Bb.sh, '#000000', 0.4)); g.lineWidth = 1.6 * u; g.stroke(); // sole
  };
  const shoulder = near => torsoPt(near ? 9.4 : -8.6, 81.5);
  const drawArm = (am, near, side) => {
    const s0 = shoulder(near), ua = 15.5 * u, fa = 14 * u, ang = am.sw + lean * 0.5;
    const el = [s0[0] + dirv(ang, fwd)[0] * ua + (near ? 1 : -1) * am.out * ua, s0[1] + dirv(ang, fwd)[1] * ua];
    const wr = [el[0] + dirv(ang + am.el, fwd)[0] * fa, el[1] + dirv(ang + am.el, fwd)[1] * fa];
    const J = near ? P.jacket : far(P.jacket), S = near ? P.skin : far(P.skin);
    seg2(g, s0, el, 8 * u, 6.6 * u, J, sig, lw, LC); seg2(g, el, wr, 6.6 * u, 5.6 * u, J, sig, lw, LC);
    if (pal.patch && side === pal.patch.side) { const pp = [lerp(s0[0], el[0], 0.28), lerp(s0[1], el[1], 0.28)]; g.fillStyle = css(near ? pal.patch.base : far(pal.patch).base); g.beginPath(); g.arc(pp[0], pp[1], 2.4 * u, 0, TAU); g.fill(); g.strokeStyle = LC; g.lineWidth = lw * 0.7; g.stroke(); }
    const d = [wr[0] - el[0], wr[1] - el[1]], dl = Math.hypot(d[0], d[1]) || 1, hd = [d[0] / dl, d[1] / dl], hand = [wr[0] + hd[0] * 2.4 * u, wr[1] + hd[1] * 2.4 * u];
    g.fillStyle = css(S.base); g.beginPath(); g.ellipse(hand[0], hand[1], 2.5 * u, 3 * u, Math.atan2(hd[1], hd[0]) - Math.PI / 2, 0, TAU); g.fill(); g.strokeStyle = LC; g.lineWidth = lw * 0.8; g.stroke();
    g.beginPath(); g.ellipse(hand[0] + (near ? 1.6 : -1.6) * u, hand[1] - 0.8 * u, 0.9 * u, 1.7 * u, 0.4, 0, TAU); g.fillStyle = css(S.sh); g.fill(); // thumb
    if (near && o.item === 'flashlight') {
      g.save(); g.translate(hand[0], hand[1]); g.rotate(Math.atan2(hd[1], hd[0]) - 0.9);
      g.fillStyle = '#1b1c20'; g.fillRect(-2 * u, -1.3 * u, 9 * u, 2.6 * u); g.fillStyle = '#e8edf5'; g.fillRect(7 * u, -1.5 * u, 1.1 * u, 3 * u); g.restore();
      const a = Math.atan2(hd[1], hd[0]) - 0.9; out.hand = [hand[0] + Math.cos(a) * 8 * u, hand[1] + Math.sin(a) * 8 * u]; out.handDir = [Math.cos(a), Math.sin(a)];
    } else if (near) { out.hand = hand; out.handDir = hd; }
  };
  const nearSide = F > 0 ? 'L' : 'R', farSide = F > 0 ? 'R' : 'L';
  drawArm(pose.farArm, false, farSide); drawLeg(pose.farLeg, false); drawLeg(pose.nearLeg, true);
  // torso: jacket to the hip, open collar showing the tee, zip a little toward the near side
  const J = pal.jacket, jk = [torsoPt(-8.6, 83), torsoPt(-10.6, 79), torsoPt(-9.6, 60), torsoPt(-9.2, 44), torsoPt(10.4, 44), torsoPt(10.8, 60), torsoPt(11.6, 79), torsoPt(9.6, 83), torsoPt(2.6, 85)];
  spath(g, jk); g.fillStyle = css(J.base); g.fill();
  g.save(); spath(g, jk); g.clip();
  const sx = sig < 0 ? -1 : 1; path(g, [torsoPt(sx * 2, 90), torsoPt(sx * 3.4, 40), torsoPt(sx * 20, 40), torsoPt(sx * 20, 90)]); g.fillStyle = css(J.sh); g.fill();
  path(g, [torsoPt(-2.6, 85.5), torsoPt(2.6, 76), torsoPt(6.8, 85.5)]); g.fillStyle = css(pal.tee.base); g.fill();
  g.beginPath(); const z0 = torsoPt(2.6, 76), z1 = torsoPt(2.4, 44); g.moveTo(z0[0], z0[1]); g.lineTo(z1[0], z1[1]); g.strokeStyle = LC; g.lineWidth = lw; g.stroke();
  const b0 = torsoPt(-9.2, 47.5), b1 = torsoPt(10.4, 47.5); g.beginPath(); g.moveTo(b0[0], b0[1]); g.lineTo(b1[0], b1[1]); g.strokeStyle = LT; g.lineWidth = lw; g.stroke(); // hem seam
  g.strokeStyle = css(J.rim, 0.7); g.lineWidth = 1.6 * u; g.beginPath(); const r0 = torsoPt(sx * 8.8, 83), r1 = torsoPt(sx * 10.6, 62); g.moveTo(r0[0], r0[1]); g.lineTo(r1[0], r1[1]); g.stroke(); // rim on the far edge
  g.restore(); spath(g, jk); g.strokeStyle = LC; g.lineWidth = lw * 1.2; g.stroke();
  // neck and collar flaps
  const n0 = torsoPt(-2.6, 84), n1 = torsoPt(3.6, 84), n2 = torsoPt(3.2, 90), n3 = torsoPt(-2.2, 90);
  path(g, [n0, n1, n2, n3]); g.fillStyle = css(pal.skin.mid); g.fill();
  for (const s of [-1, 1]) { const f = [torsoPt(s * 5.6 + 0.6, 84), torsoPt(s * 5 + 0.6, 88.5), torsoPt(s * 2.2 + 0.6, 86.5), torsoPt(0.8, 78)]; path(g, f); g.fillStyle = css(s === sx ? J.sh : J.base); g.fill(); g.strokeStyle = LC; g.lineWidth = lw; g.stroke(); }
  const neckTop = torsoPt(0.6, 89.6);
  g.restore();
  // head: never mirrored; its yaw follows the facing direction
  const hd = o.head || {}, s = 14.6 * u / 272, hx = x + F * neckTop[0], hy = y + neckTop[1] - 116 * s;
  face(g, hx, hy, s, { pal, hairBack: ch.hairBack, hairFront: ch.hairFront }, Object.assign({}, hd, { yaw: (hd.yaw ?? 0.32) * F, L, roll: (hd.roll || 0) + lean * 0.4 * F }));
  g.save(); g.translate(x, y); if (F < 0) g.scale(-1, 1);
  drawArm(pose.nearArm, true, nearSide);
  g.restore();
  const m = p => p && [x + F * p[0], y + p[1]];
  return { hand: m(out.hand), handDir: out.handDir && [out.handDir[0] * F, out.handDir[1]], head: [hx, hy], hip: [x, y + hipY] };
}
