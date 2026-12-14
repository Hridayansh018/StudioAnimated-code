'use strict';
// design sheet: node render.mjs --design --scale 2   (turnaround row + all 19 expressions on Eli's real head)
window.renderDesign = function () {
  const g = CTX; g.setTransform(SC, 0, 0, SC, 0, 0);
  vgrad(g, 0, 0, W, H, [[0, '#1f2638'], [1, '#0f121a']]);
  const label = (x, y, t, size = 17) => { g.textAlign = 'center'; g.fillStyle = '#e9e0cc'; g.font = `600 ${size}px ${F.sans}`; g.fillText(t, x, y); };
  g.textAlign = 'left'; g.fillStyle = '#efe6d2'; g.font = `700 30px ${F.sans}`; g.fillText('Loreline face kit · Eli Navarro (original)', 40, 48);
  g.font = `500 18px ${F.sans}`; g.fillStyle = '#a9a090'; g.fillText('turnaround: one rig, yaw -0.6 .. 0.6, key light from the right', 40, 76);
  const cell = (cx, cy, w, h, s, o, name) => {
    g.save(); g.beginPath(); g.rect(cx - w / 2, cy - h / 2, w, h); g.clip();
    g.fillStyle = rg(g, cx, cy, 0, w * 0.7, [[0, '#2c3650'], [1, '#161b28']]); g.fillRect(cx - w / 2, cy - h / 2, w, h);
    face(g, cx, cy - h * 0.06, s, ELI, Object.assign({ L: 1 }, o));
    g.restore(); g.strokeStyle = 'rgba(255,255,255,0.12)'; g.lineWidth = 1; g.strokeRect(cx - w / 2, cy - h / 2, w, h);
    label(cx, cy + h / 2 + 20, name);
  };
  [-0.6, -0.3, 0, 0.3, 0.6].forEach((yaw, i) => cell(260 + i * 350, 250, 320, 300, 0.75, { yaw, gaze: [yaw * 0.4, 0] }, `yaw ${yaw}`));
  g.textAlign = 'left'; g.font = `700 22px ${F.sans}`; g.fillStyle = '#efe6d2'; g.fillText('expressions', 40, 450);
  const names = Object.keys(EXPR);
  names.forEach((n, i) => { const r = Math.floor(i / 10), c = i % 10; cell(110 + c * 190, 590 + r * 300, 176, 230, 0.56, { expr: expr(n), yaw: 0.12 }, n); });
  cell(110 + 9 * 190, 890, 176, 230, 0.56, { expr: expr('neutral'), yaw: 0.12, talk: { mo: 0.55, mw: -0.75, te: 0.2 } }, 'talk "o"');
  watermark(g);
  return document.getElementById('c').toDataURL('image/png');
};
