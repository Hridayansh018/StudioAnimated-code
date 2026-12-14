'use strict';
// design sheet: node render.mjs --design
window.renderDesign = function () {
  const g = CTX; g.setTransform(SC, 0, 0, SC, 0, 0);
  vgrad(g, 0, 0, W, H, [[0, '#26304a'], [1, '#10141d']]);
  const label = (x, y, name, note) => {
    g.textAlign = 'center'; g.fillStyle = '#efe6d2'; g.font = `700 28px ${F.sans}`; g.fillText(name, x, y);
    g.font = `500 19px ${F.sans}`; g.fillStyle = '#b9b0a0'; g.fillText(note, x, y + 26);
  };
  bust(g, 270, 300, 1.05, LEON, { L: 1, gaze: 0.3 }); label(270, 860, 'Leon · neutral', 'key light right');
  bust(g, 700, 300, 1.05, LEON, { L: -1, brow: 0.7, mouth: 0.4, gaze: 0.7 }); label(700, 860, 'Leon · alarmed', 'key light left');
  [[1010, standPose(), 'stand', null], [1170, walkPose(0.25), 'walk', null], [1340, runPose(0.3), 'run', null], [1530, aimPose(1), 'aim', 'pistol']].forEach(([x, p, n, it]) => {
    actor(g, x, 640, 330, p, LEON, 1, { item1: it }); label(x, 690, n, '');
  });
  bust(g, 1190, 905, 0.55, ZOMB, { flip: -1, L: 1, mouth: 0.6, brow: -0.4 });
  actor(g, 1760, 1040, 300, shamblePose(0.3), ZOMB, 1, { flip: -1 }); label(1480, 1035, 'Infected man', 'grey skin, pale eyes, stained shirt');
  watermark(g);
  return document.getElementById('c').toDataURL('image/png');
};
