'use strict';
// ================= cast QA pages (tools/export_layers.mjs --sheets / --sweep) =================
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
  } else {
    body(g, cv.width / 2, cv.height * 0.96, cv.height * 0.9, ch, walkPose(u * 4), { facing: u < 0.5 ? 1 : 1, L: 1 });
  }
};
