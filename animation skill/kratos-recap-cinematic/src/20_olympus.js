// ---------- Era 2: Mount Olympus — S3 Fall of Olympus (19..30s) ----------
const OLY_L = { lx: -0.45, ly: -0.89 };

shot('fall-of-olympus', 19, 30, () => {
  const r = RNG(303);
  const back = makePlate(-100, -120, 2120, 1300, 1.35, g => {
    g.save(); g.translate(-100, -120);
    paintSky(g, 2120, 1300, [[0, '#101424'], [360, '#242942'], [700, '#494764'], [920, '#70687d'], [1300, '#38384a']], r, { n: 2000, var: 8 });
    g.restore();
    stratus(g, 420, 210, 740, 70, '#2a2c44', '#6b6988', r, {});
    stratus(g, 1480, 190, 780, 76, '#25283e', '#767294', r, {});
    // Olympus marble portico & steps spanning full width
    const steps = [[-120, 1180], [-120, 960], [320, 940], [640, 880], [980, 820], [2040, 820], [2040, 1180]];
    paintRegion(g, steps, '#b4b0aa', r, { size: 18, dens: 2, stretch: 2.2, a: 0.3, cols: ['#c8c4bc', '#98948e', '#76726e'] });
    greekColumn(g, 260, 960, 94, 580, false, '#d8d4ca', '#88847e', OLY_L, 350);
    greekColumn(g, 600, 880, 84, 520, true, '#cfc9bf', '#827e78', OLY_L, 351);
    greekColumn(g, 1660, 830, 96, 610, false, '#d6d2c8', '#86827c', OLY_L, 352);
    paperOver(g, 2120, 1300, 0.28);
  });
  return { back };
}, (g, local, t, S) => {
  const tt = on2(t);
  const clash = seg(tt, CUE['clash-impact'], CUE['clash-impact'] + 1.2);
  const shake = clash > 0 && clash < 0.7 ? Math.sin(t * 75) * 14 * (1 - clash) : 0;

  g.save(); cam(g, lerp(960, 1020, E.io2(local / 11)) + shake, lerp(560, 490, seg(t, CUE['zeus-bolt'], 29)) + shake * 0.6, lerp(1.0, 1.08, local / 11));
  plateDraw(g, S.back);

  // storm lightning flash
  const flash1 = Math.max(0, 1 - Math.abs(t - CUE['olympus-thunder']) * 4);
  const flash2 = Math.max(0, 1 - Math.abs(t - CUE['clash-impact']) * 3.5);
  if (flash1 > 0.1) drawBolt(g, [[1220, -40], [1160, 180], [1230, 240], [1140, 480]], '#38bdf8', 7 * flash1, 19);

  // Zeus descending from the storm on the upper right
  const zeusY = kf(tt, [[19, 440], [CUE['zeus-bolt'], 470, E.io2], [CUE['clash-impact'], 520, E.out3]]) + Math.sin(tt * 3) * 8;
  const zeusArm = kf(tt, [[19, -2.1], [CUE['zeus-bolt'] - 0.3, -2.5, E.in2], [CUE['zeus-bolt'] + 0.35, 2.5, E.out3]]);
  drawZeus(g, 1340, zeusY, 310, { t: tt, armAng: zeusArm, L: OLY_L });

  // Kratos charging up the marble steps from the left
  const kx = kf(tt, [[19, 380], [CUE['zeus-bolt'], 640, E.io2], [CUE['clash-impact'] + 0.2, 960, E.out3]]);
  const ky = kf(tt, [[19, 980], [CUE['zeus-bolt'], 910, E.io2], [CUE['clash-impact'] - 0.35, 760, E.out2], [CUE['clash-impact'] + 0.2, 660, E.out3]]);
  const leapArm = kf(tt, [[19, 0.8], [CUE['zeus-bolt'], 1.6, E.in2], [CUE['clash-impact'], -0.9, E.out4]]);
  drawKratos(g, kx, ky, 310, {
    era: 'ghost', t: tt, wind: 1.0,
    lean: 0.28, stride: Math.sin(tt * 8) * 0.4,
    armL: leapArm + 0.3, armR: leapArm,
    elbowL: -0.4, elbowR: -0.2,
    mouth: tt > CUE['zeus-bolt'] ? 'roar' : 'grim',
    weapon: 'blades', glow: 1.0, L: OLY_L,
  });

  // Zeus bolt striking toward Kratos -> clash flash
  if (tt >= CUE['zeus-bolt'] && tt <= CUE['clash-impact'] + 0.5) {
    const p = seg(tt, CUE['zeus-bolt'], CUE['clash-impact']);
    const endX = lerp(1240, kx + 90, p), endY = lerp(zeusY - 190, ky - 200, p);
    drawBolt(g, [[1240, zeusY - 190], [lerp(1240, endX, 0.4) - 20, lerp(zeusY - 190, endY, 0.4) - 35], [lerp(1240, endX, 0.75) + 18, lerp(zeusY - 190, endY, 0.75) + 24], [endX, endY]], '#38bdf8', 9, 24);
  }
  if (flash2 > 0.05) {
    g.fillStyle = `rgba(255, 246, 210, ${0.55 * flash2})`;
    g.fillRect(-150, -150, 2250, 1400);
  }
  emberMotes(g, t, 32, 430, [0, 100, 1920, 980], '#ff9b42', true);
  g.restore();
}, { in: { type: 'dissolve', dur: 0.6 } });
