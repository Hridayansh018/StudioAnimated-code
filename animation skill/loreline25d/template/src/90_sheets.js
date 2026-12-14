'use strict';
// ================= cast QA pages (node render.mjs --sheets / --sweep; --design = the first character's sheet) =================
// Cast sheet per character: face turnaround, every expression on the real head, body facing both ways, the walk cycle.
// Sweep: dense frame sequences of the risky motions (head turn left<->right, nod, blink, walk) for the pop / glitch scan (rule C9).
const CAST = { eli: ELI };

window.renderCastSheet = function (id) {
  const ch = CAST[id], g = CTX; g.setTransform(SC, 0, 0, SC, 0, 0);
  vgrad(g, 0, 0, W, H, [[0, '#1f2638'], [1, '#0f121a']]);
  const label = (x, y, t, sz = 15) => { g.textAlign = 'center'; g.fillStyle = '#e9e0cc'; g.font = `600 ${sz}px ${F.sans}`; g.fillText(t, x, y); };
  g.textAlign = 'left'; g.fillStyle = '#efe6d2'; g.font = `700 26px ${F.sans}`; g.fillText(`${ch.name} · cast sheet`, 30, 40);
  const cell = (cx, cy, w, h, fn, name) => { g.save(); g.beginPath(); g.rect(cx - w / 2, cy - h / 2, w, h); g.clip(); g.fillStyle = rg(g, cx, cy, 0, w * 0.7, [[0, '#2c3650'], [1, '#161b28']]); g.fillRect(cx - w / 2, cy - h / 2, w, h); fn(); g.restore(); g.strokeStyle = 'rgba(255,255,255,0.12)'; g.strokeRect(cx - w / 2, cy - h / 2, w, h); label(cx, cy + h / 2 + 17, name); };
  [-0.7, -0.35, 0, 0.35, 0.7].forEach((yaw, i) => cell(110 + i * 180, 190, 168, 230, () => face(g, 110 + i * 180, 190, 0.5, ch, { yaw, L: 1, gaze: [yaw * 0.4, 0] }), `yaw ${yaw}`));
  // body: stand both ways, walk cycle (8 frames of one stride)
  cell(1060, 190, 130, 290, () => body(g, 1060, 320, 250, ch, standPose(), { facing: 1, L: 1 }), 'stand R');
  cell(1200, 190, 130, 290, () => body(g, 1200, 320, 250, ch, standPose(), { facing: -1, L: 1 }), 'stand L');
  for (let k = 0; k < 8; k++) cell(1340 + (k % 4) * 140, 112 + Math.floor(k / 4) * 170, 128, 150, () => body(g, 1340 + (k % 4) * 140, 112 + Math.floor(k / 4) * 170 + 68, 128, ch, walkPose(k / 4), { facing: 1, L: 1 }), `walk ${k}/8`);
  Object.keys(EXPR).forEach((n, i) => { const r = Math.floor(i / 10), c = i % 10; cell(100 + c * 186, 520 + r * 270, 172, 220, () => face(g, 100 + c * 186, 520 + r * 270, 0.48, ch, { expr: expr(n), yaw: 0.12, L: 1 }), n); });
  return document.getElementById('c').toDataURL('image/png');
};

// sweep frame i of n for character id: head yaw -0.72 -> 0.72 -> -0.72 with a nod and blinks, then a walk cycle
window.sweepFrame = function (id, kind, i, n, cv) {
  const ch = CAST[id], g = cv.getContext('2d'), u = i / (n - 1);
  g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cv.width, cv.height);
  if (kind === 'head') {
    const yaw = -0.72 + 1.44 * (u < 0.5 ? u * 2 : 2 - u * 2), pitch = 0.18 * Math.sin(u * TAU * 2);
    face(g, cv.width / 2, cv.height * 0.42, cv.height / 760, ch, { yaw, pitch, L: 1, blink: (u > 0.24 && u < 0.27) ? 1 : 0, expr: expr(u < 0.5 ? 'neutral' : 'determined') });
  } else if (kind === 'body') {
    body(g, cv.width / 2, cv.height * 0.96, cv.height * 0.9, ch, walkPose(u * 4), { facing: 1, L: 1 });
  } else if (kind === 'walkL') {                                     // the mirrored walk: sides must stay sides
    body(g, cv.width / 2, cv.height * 0.96, cv.height * 0.9, ch, walkPose(u * 4), { facing: -1, L: 1 });
  } else if (kind === 'arms') {                                      // arm sweep: down -> forward -> up -> down, elbow and fist through their range
    const k = Math.sin(u * Math.PI), e = 0.5 - 0.5 * Math.cos(u * TAU * 2);
    body(g, cv.width / 2, cv.height * 0.96, cv.height * 0.9, ch, standPose({ nearArm: arm(-0.3 + 2.9 * k, 0.05 + 1.9 * e, 0.05 + 0.15 * k, 0.1, e), farArm: arm(-0.2 + 2.6 * k, 0.1 + 1.6 * (1 - e), 0.05, 0.1, 1 - e) }), { facing: 1, L: 1 });
  } else if (kind === 'crouch') {                                    // crouch down and back up through the pose library
    const k = Math.sin(u * Math.PI), names = ['stand', 'crouch'];
    body(g, cv.width / 2, cv.height * 0.96, cv.height * 0.9, ch, mixPose(POSES[names[0]](), POSES[names[1]](), E.io2(k)), { facing: 1, L: 1 });
  }
};
window.SWEEP_KINDS = ['head', 'body', 'walkL', 'arms', 'crouch'];

// body lab: every library pose both ways + 12 walk frames, large, with the anatomy guide lines (heads, joints)
window.renderBodyLab = function (id) {
  const ch = CAST[id || Object.keys(CAST)[0]], g = CTX; g.setTransform(SC, 0, 0, SC, 0, 0);
  vgrad(g, 0, 0, W, H, [[0, '#2a3247'], [1, '#141824']]);
  g.textAlign = 'left'; g.fillStyle = '#efe6d2'; g.font = `700 24px ${F.sans}`; g.fillText(`${ch.name} · body lab (anatomy guide: 6.8 heads, joints at real heights)`, 24, 34);
  const names = Object.keys(POSES), hh = 300;
  const guide = (y) => { g.strokeStyle = 'rgba(255,255,255,0.09)'; g.lineWidth = 1; for (const k of [0, 3.4, 27.8, 51.5, 62.7, 81.5, 85.4, 100]) { g.beginPath(); g.moveTo(0, y - k * hh / 100); g.lineTo(W, y - k * hh / 100); g.stroke(); } };
  const lab = (t, x, y) => { g.fillStyle = '#e9e0cc'; g.font = `600 15px ${F.sans}`; g.textAlign = 'center'; g.fillText(t, x, y); };
  [0, 1].forEach(r => { const y = 365 + r * 345; guide(y); names.slice(r * 5, r * 5 + 5).forEach((n, i) => { const x = 110 + i * 390;
    body(g, x, y, hh, ch, POSES[n](), { facing: 1, L: 1 }); body(g, x + 170, y, hh, ch, POSES[n](), { facing: -1, L: 1 }); lab(`${n}  R / L`, x + 85, y + 22); }); });
  guide(1040);
  for (let k = 0; k < 12; k++) { const x = 80 + k * 160; body(g, x, 1040, hh, ch, walkPose(k / 6), { facing: 1, L: 1 }); lab(`walk ${k}/12`, x, 1062); }
  return document.getElementById('c').toDataURL('image/png');
};
// numeric check over a dense set of poses: bone lengths, ground contact, joint bend directions. Returns a report.
window.bodyCheck = function (id) {
  const ch = CAST[id || Object.keys(CAST)[0]], cv = mk(400, 500), g = cv.getContext('2d'), h = 400, u = h / 100, probs = [];
  const poses = [];
  for (let k = 0; k <= 400; k++) poses.push([`walk ${(k / 100).toFixed(2)}`, walkPose(k / 100)]);
  const names = Object.keys(POSES);
  for (const a of names) for (const b of names) for (const t of [0, 0.25, 0.5, 0.75]) poses.push([`${a}->${b} ${t}`, mixPose(POSES[a](), POSES[b](), t)]);
  let maxBone = 0, maxSink = 0, minFloat = 1e9;
  // feet never slide (A9): over a walk the planted ball of the foot must move back exactly one stride per step in body space
  const strideU = STRIDE / 1.8 * 100, dp = 0.01, raw = []; let slide = 0, slideN = 0;
  for (let k = 0; k < 400; k++) { const a = {}, b = {}; body(g, 200, 480, h, ch, walkPose(k * dp), { facing: 1, L: 1, debug: a }); body(g, 200, 480, h, ch, walkPose(k * dp + dp), { facing: 1, L: 1, debug: b });
    for (const sd of ['nearLeg', 'farLeg']) if (a[sd].toeLow > -0.15 * u && b[sd].toeLow > -0.15 * u) { const dx = (b[sd].ball[0] - a[sd].ball[0]) / u; raw.push(-dx / dp); slide += Math.abs(dx + strideU * dp); slideN++; } }
  const slidePerStep = slideN ? slide / slideN / dp : 0;
  // joint continuity: track every joint over dense motions; a sample-to-sample jump > 3x its neighbours (and > 0.25 u) is a pop
  const tracks = { walk: k => walkPose(k * 0.005), crouch: k => mixPose(POSES.stand(), POSES.crouch(), E.io2(Math.sin(k / 400 * Math.PI))),
    arms: k => { const q = k / 400, kk = Math.sin(q * Math.PI), e = 0.5 - 0.5 * Math.cos(q * TAU * 2); return standPose({ nearArm: arm(-0.3 + 2.9 * kk, 0.05 + 2.5 * e, 0.05 + 0.15 * kk, 0.1, e, 1.4 * e, e), farArm: arm(-0.2 + 2.6 * kk, 0.1 + 1.6 * (1 - e), 0.05, 0.1, 1 - e, 1.2 * (1 - e)) }); },
    blends: k => { const n = Object.keys(POSES), i = Math.floor(k / 40) % n.length, j = (i + 3) % n.length; return mixPose(POSES[n[i]](), POSES[n[j]](), E.io2((k % 40) / 39)); },
    walkStart: k => { const q = k / 400; return mixPose(standPose(), walkPose(q * 3), E.io2(clamp(q * 3))); } };
  let worstJump = 0;
  for (const [tn, fn] of Object.entries(tracks)) {
    const seq = [];
    for (let k = 0; k <= 400; k++) { const d = {}; body(g, 200, 480, h, ch, fn(k), { facing: 1, L: 1, debug: d });
      seq.push([d.nearLeg.hip, d.nearLeg.knee, d.nearLeg.ank, d.farLeg.knee, d.farLeg.ank, d.nearArm.el, d.nearArm.wr, d.farArm.el, d.farArm.wr].flat().map(v => v / u)); }
    for (let k = 1; k < seq.length; k++) {
      if (tn === 'blends' && k % 40 === 0) continue;                                // a new blend pair starts there on purpose
      const dk = Math.max(...seq[k].map((v, i) => Math.abs(v - seq[k - 1][i])));
      const nb = [k - 2, k + 1].filter(j => j >= 1 && j < seq.length && !(tn === 'blends' && j % 40 === 0)).map(j => Math.max(...seq[j].map((v, i) => Math.abs(v - seq[j - 1][i]))));
      const ref = Math.max(0.08, ...nb); if (dk > 0.25 && dk > 3 * ref) probs.push(`${tn} sample ${k}: a joint jumps ${dk.toFixed(2)} u (neighbours ${ref.toFixed(2)} u)`);
      worstJump = Math.max(worstJump, dk / ref);
    }
  }
  if (slidePerStep > 3) probs.push(`feet slide ${slidePerStep.toFixed(2)} u per step while planted (STRIDE does not match the walk keys)`);
  for (const [name, pose] of poses) for (const F of [1, -1]) {
    const dbg = {}; g.clearRect(0, 0, 400, 500); body(g, 200, 480, h, ch, pose, { facing: F, L: 1, debug: dbg });
    for (const side of ['near', 'far']) {
      const Lg = dbg[side + 'Leg'], Am = dbg[side + 'Arm'];
      const th = Math.hypot(Lg.knee[0] - Lg.hip[0], Lg.knee[1] - Lg.hip[1]) / u, sh = Math.hypot(Lg.ank[0] - Lg.knee[0], Lg.ank[1] - Lg.knee[1]) / u;
      const ua = Math.hypot(Am.el[0] - Am.s0[0], Am.el[1] - Am.s0[1]) / u, fa = Math.hypot(Am.wr[0] - Am.el[0], Am.wr[1] - Am.el[1]) / u;
      const dev = Math.max(Math.abs(th - 23.5), Math.abs(sh - 24.6), Math.abs(ua - 18.8), Math.abs(fa - 14.5)); maxBone = Math.max(maxBone, dev);
      if (dev > 0.05) probs.push(`${name} F${F} ${side}: bone length off by ${dev.toFixed(2)} u`);
      const sink = Lg.toeLow / u; maxSink = Math.max(maxSink, sink); if (sink > 0.05) probs.push(`${name} F${F} ${side} foot sinks ${sink.toFixed(2)} u into the ground`);
      // knee must sit in front of the hip->ankle line (bends backward like a real knee); elbow behind the shoulder->wrist line
      const cr = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
      if (cr(Lg.hip, Lg.ank, Lg.knee) > 0.5 * u * u) probs.push(`${name} F${F} ${side}: knee bends the wrong way`);
      if (cr(Am.s0, Am.wr, Am.el) < -0.5 * u * u) probs.push(`${name} F${F} ${side}: elbow bends the wrong way`);
    }
    // at least one foot touches the ground in every pose except mid-air keys (none in the library)
    const lows = ['near', 'far'].map(s => dbg[s + 'Leg'].toeLow / u); minFloat = Math.max(minFloat === 1e9 ? 0 : minFloat, -Math.max(...lows));
    if (Math.max(...lows) < -0.6) probs.push(`${name} F${F}: both feet float ${(-Math.max(...lows)).toFixed(2)} u above the ground`);
  }
  raw.sort((a, b) => a - b); return { poses: poses.length * 2, stanceSpeed: { p10: +raw[Math.floor(raw.length * 0.1)].toFixed(1), median: +raw[raw.length >> 1].toFixed(1), p90: +raw[Math.floor(raw.length * 0.9)].toFixed(1), strideU: +strideU.toFixed(1) }, slidePerStep: +slidePerStep.toFixed(2), worstJumpRatio: +worstJump.toFixed(2), maxBoneDev: +maxBone.toFixed(4), maxSink: +maxSink.toFixed(3), worstFloat: +minFloat.toFixed(3), problems: probs.slice(0, 40), nProblems: probs.length };
};
// node render.mjs --design shows the first character's sheet
window.renderDesign = () => window.renderCastSheet(Object.keys(CAST)[0]);
