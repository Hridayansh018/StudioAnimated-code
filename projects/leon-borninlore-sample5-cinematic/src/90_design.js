// Design sheet showing all 6 native Sample 5 rigged scenes with active limb/head poses
window.renderDesign = function () {
  const g = CTX;
  g.setTransform(SC, 0, 0, SC, 0, 0);
  g.fillStyle = '#12151b';
  g.fillRect(0, 0, W, H);
  g.fillStyle = '#f2f4f8';
  g.font = '700 30px "Segoe UI", Arial, sans-serif';
  g.fillText('LEON S. KENNEDY — Sample 5 Native Limb / Body / Face Animation Rig', 48, 52);

  const labels = [
    '01 Shooting Range (Aim + Recoil)',
    '02 Rainy Gates (Flashlight + Head Scan)',
    '03 Main Hall (Notebook + Balcony Glance)',
    '04 West Corridor (Snap Up to Ceiling)',
    '05 Garage Climax (Firefight Recoil)',
    '06 Dawn Outskirts (Chin Lift + Relax)'
  ];
  const poses = [
    { sid: 1, sh: 6, el: 8, hd: 3, bl: 0 },
    { sid: 2, sh: 5, el: 8, hd: -4, bl: 1 },
    { sid: 3, sh: 3, el: 5, hd: -5, bl: 0 },
    { sid: 4, sh: -6, el: -7, hd: -5, bl: 0 },
    { sid: 5, sh: 6, el: 8, hd: 4, bl: 0 },
    { sid: 6, sh: 4, el: 6, hd: -5, bl: 0 }
  ];

  const cols = 3, cw = 590, ch = 332, gx = 28, gy = 76;
  poses.forEach((p, i) => {
    const c = i % cols, r = Math.floor(i / cols);
    const x = 44 + c * (cw + gx), y = 84 + r * (ch + gy);
    g.fillStyle = '#1e232d';
    g.fillRect(x, y, cw, ch + 38);
    g.save();
    g.beginPath(); g.rect(x, y, cw, ch); g.clip();
    g.translate(x, y);
    g.scale(cw / W, ch / H);
    drawSample5AnimatedScene(g, p.sid, {
      shAngle: p.sh, elAngle: p.el, headAngle: p.hd, blink: p.bl, breathe: 1.0
    });
    g.restore();
    g.fillStyle = '#d8e2ef';
    g.font = '600 18px "Segoe UI", Arial, sans-serif';
    g.fillText(labels[i], x + 10, y + ch + 26);
  });
  return document.getElementById('c').toDataURL('image/png');
};
