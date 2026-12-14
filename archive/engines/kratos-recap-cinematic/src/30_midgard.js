// ---------- Era 3: Midgard — S4 Exile (30..40s), S5 Father & Son (40..50s), S6 Path Ahead (50..60s) ----------
const NORSE_L = { lx: -0.6, ly: -0.8 };

// Shot 4: Dip from Olympus white clash into quiet snowy Midgard pines. Bearded Kratos walks with the Leviathan Axe.
shot('exile-in-midgard', 30, 40, () => {
  const r = RNG(304);
  const back = makePlate(-100, -80, 2120, 1240, 1.35, g => {
    g.save(); g.translate(-100, -80);
    paintSky(g, 2120, 1240, [[0, '#5a7890'], [340, '#8ba6b8'], [620, '#c6d5de'], [780, '#e3e9ec'], [1240, '#d5dfe6']], r, { n: 1700, var: 6 });
    g.restore();
    const farMts = [[-100, 720], [300, 480], [720, 560], [1160, 420], [1600, 540], [2020, 460], [2020, 780], [-100, 780]];
    paintRegion(g, farMts, '#7a90a2', r, { size: 18, dens: 2, stretch: 2.3, a: 0.3, cols: ['#7a90a2', '#9fb2c0', '#687d90'] });
    hazeBand(g, -100, 2020, 680, 70, '#dce4ea', 0.35, r);
    const snowHill = [[-100, 760], [500, 730], [1200, 765], [2020, 720], [2020, 1180], [-100, 1180]];
    paintRegion(g, snowHill, '#d5dfe6', r, { size: 18, dens: 2.2, stretch: 2.4, a: 0.3, cols: ['#eef4f8', '#cbd8e2', '#b0c2d0'] });
    // organically varied clusters of pines on left & right, leaving a path
    const trees = [
      [110, 790, 430, 195], [290, 755, 290, 130], [450, 785, 370, 165], [640, 750, 240, 110],
      [1340, 755, 270, 125], [1540, 780, 410, 185], [1740, 750, 320, 145], [1900, 800, 470, 210]
    ];
    for (const [px, py, ph, pw] of trees) {
      pineTree(g, px, py, ph, pw, ['#263a36', '#364d44', '#4b6658', '#688270'], r, 0.72);
    }
    paperOver(g, 2120, 1240, 0.28);
  });
  return { back };
}, (g, local, t, S) => {
  const tt = on2(t);
  g.save(); cam(g, lerp(920, 1020, E.io2(local / 10)), 540, lerp(1.0, 1.05, local / 10));
  plateDraw(g, S.back);

  const walkP = seg(tt, 30.5, CUE['axe-plant']);
  const kx = lerp(520, 1020, E.out2(walkP));
  const plant = seg(tt, CUE['axe-plant'], CUE['axe-plant'] + 0.6);
  drawKratos(g, kx, 900, 320, {
    era: 'norse', t: tt, wind: 0.45,
    lean: lerp(0.08, 0.02, plant),
    stride: walkP < 1 ? Math.sin(tt * 5.2) * 0.5 : 0.1,
    armL: 0.9, armR: lerp(0.75, 0.35, E.out3(plant)),
    elbowR: lerp(-0.2, 0.15, plant),
    axeAng: lerp(0.2, 1.55, E.out3(plant)),
    weapon: 'axe', glow: seg(tt, CUE['axe-plant'], 40) * 0.6, L: NORSE_L,
  });

  snowFlakes(g, t, 85, 440, [0, 0, 1920, 1080], 0.55);
  g.restore();
}, { in: { type: 'dip', dur: 0.9, color: '#eef4ff' } });

// Shot 5: Crisp Nordic morning over misty lake + World Serpent silhouette. Kratos places a hand on Atreus' shoulder.
shot('father-and-son', 40, 50, () => {
  const r = RNG(305);
  const back = makePlate(-80, -80, 2080, 1240, 1.35, g => {
    g.save(); g.translate(-80, -80);
    paintSky(g, 2080, 1240, [[0, '#5a82a4'], [300, '#8fb4ce'], [560, '#d8dfc8'], [720, '#f0e2c6'], [1240, '#6d8a9c']], r, { n: 1700, var: 6 });
    g.restore();
    cumulus(g, 1380, 250, 740, 150, { sh: '#8b9db0', mid: '#d6dce0', lit: '#f9f1df', hi: '#ffffff', base: '#7c8ea4' }, r, { n: 7 });
    const peaks = [[-100, 700], [340, 440], [820, 580], [1340, 390], [1820, 540], [2020, 700], [-100, 700]];
    paintRegion(g, peaks, '#8ea0ae', r, { size: 18, dens: 2, stretch: 2.3, a: 0.3, cols: ['#8ea0ae', '#aec0cc', '#708292'] });
    const lake = [[-100, 670], [2020, 670], [2020, 920], [-100, 920]];
    paintRegion(g, lake, '#6d8a9c', r, { size: 22, dens: 2, stretch: 3.4, a: 0.32, cols: ['#6d8a9c', '#88a4b4', '#557284'] });
    hazeBand(g, -100, 2020, 700, 65, '#e8e4d8', 0.35, r);
    const cliff = [[-100, 830], [720, 810], [1280, 845], [2020, 875], [2020, 1180], [-100, 1180]];
    paintRegion(g, cliff, '#5d6658', r, { size: 16, dens: 2.2, stretch: 2.2, a: 0.32, cols: ['#6b7462', '#4c5448', '#8c9484'] });
    pineTree(g, 210, 850, 340, 155, ['#2c3e36', '#3d5446', '#526c58', '#748e76'], r, 0.45);
    paperOver(g, 2080, 1240, 0.28);
  });
  return { back };
}, (g, local, t, S) => {
  const tt = on2(t);
  g.save(); cam(g, lerp(960, 990, E.io2(local / 10)), 540, lerp(1.0, 1.06, local / 10));
  plateDraw(g, S.back);
  jormungandr(g, tt, 1460, 720, 0.72, '#4d606e', '#cdd8de');

  const stepIn = E.out3(seg(tt, CUE['son-step'], CUE['son-step'] + 1.4));
  const handOn = E.out3(seg(tt, CUE['hand-shoulder'], CUE['hand-shoulder'] + 0.9));
  const gleam = seg(tt, CUE['frost-gleam'], 50);

  drawKratos(g, 770, 945, 340, {
    era: 'norse', t: tt, wind: 0.45,
    lean: lerp(0.02, 0.08, handOn),
    armL: lerp(0.95, 0.42, handOn), elbowL: lerp(0.2, -0.1, handOn),
    armR: lerp(0.55, -0.35, gleam), elbowR: -0.25,
    axeAng: lerp(0.4, -0.65, gleam),
    headTilt: lerp(0, 0.14, handOn),
    weapon: 'axe', glow: 0.4 + 0.6 * gleam, L: NORSE_L,
  });

  drawAtreus(g, lerp(1140, 955, stepIn), 955, 220, {
    t: tt, wind: 0.45,
    armR: lerp(0.8, 0.15, gleam),
    L: NORSE_L,
  });
  snowFlakes(g, t, 36, 450, [0, 0, 1920, 1080], 0.35);
  g.restore();
}, { in: { type: 'dissolve', dur: 0.7 } });

// Shot 6: Release wide shot — father and son looking out from the snowy peak over Midgard as the title lands.
shot('the-path-ahead', 50, 60, () => {
  const r = RNG(306);
  const back = makePlate(-80, -80, 2080, 1240, 1.35, g => {
    g.save(); g.translate(-80, -80);
    paintSky(g, 2080, 1240, [[0, '#3e6992'], [280, '#7ba4c6'], [580, '#e3dec4'], [800, '#f5e4c2'], [1240, '#cfdbe2']], r, { n: 1850, var: 6 });
    g.restore();
    cumulus(g, 360, 420, 680, 130, { sh: '#95a5b8', mid: '#dde2e5', lit: '#fbf3e1', hi: '#ffffff', base: '#8496ac' }, r, { n: 6 });
    cumulus(g, 1560, 400, 740, 140, { sh: '#95a5b8', mid: '#dde2e5', lit: '#fbf3e1', hi: '#ffffff', base: '#8496ac' }, r, { n: 6 });
    const valley = [[-100, 780], [320, 560], [740, 660], [1180, 500], [1640, 620], [2020, 540], [2020, 920], [-100, 920]];
    paintRegion(g, valley, '#7e93a2', r, { size: 18, dens: 2, stretch: 2.5, a: 0.3, cols: ['#8da2b0', '#b2c2cc', '#6d8292'] });
    hazeBand(g, -100, 2020, 740, 70, '#f2e6ce', 0.38, r);
    const ridge = [[-100, 920], [420, 860], [960, 830], [1540, 875], [2020, 940], [2020, 1180], [-100, 1180]];
    paintRegion(g, ridge, '#cfdbe2', r, { size: 16, dens: 2, stretch: 2.2, a: 0.32, cols: ['#e6eef2', '#bdcbd4', '#86959e'] });
    pineTree(g, 230, 960, 310, 140, ['#2c3e36', '#3d5446', '#526c58', '#748e76'], r, 0.7);
    pineTree(g, 1740, 970, 340, 155, ['#2c3e36', '#3d5446', '#526c58', '#748e76'], r, 0.7);
    paperOver(g, 2080, 1240, 0.28);
  });
  return { back };
}, (g, local, t, S) => {
  const tt = on2(t);
  g.save(); cam(g, 960, lerp(540, 490, E.io2(local / 10)), lerp(1.0, 0.94, E.io2(local / 10)));
  plateDraw(g, S.back);
  drawKratos(g, 875, 925, 225, { era: 'norse', t: tt, wind: 0.35, armL: 0.85, armR: 0.5, weapon: 'axe', glow: 0.45, L: NORSE_L });
  drawAtreus(g, 995, 932, 145, { t: tt, wind: 0.35, armR: 0.65, L: NORSE_L });
  motes(g, t, 45, 460, [0, 120, 1920, 880], '#fff3d6', 0.45, 2.4);
  g.restore();
}, { in: { type: 'dissolve', dur: 0.8 } });

// Quiet chapter cards + final title card (never over heavy action)
function overlay(g, t) {
  const chapters = [
    [0.8, 3.2, 'I. THE SPARTAN OATH'],
    [9.8, 12.2, 'II. THE GHOST OF SPARTA'],
    [19.6, 22.0, 'III. FALL OF OLYMPUS'],
    [30.9, 33.4, 'IV. EXILE IN MIDGARD'],
    [40.8, 43.2, 'V. FATHER AND SON'],
  ];
  for (const [a, b, txt] of chapters) {
    if (t >= a && t <= b) {
      const k = Math.min(seg(t, a, a + 0.45), 1 - seg(t, b - 0.55, b));
      g.save();
      g.globalAlpha = k * 0.92;
      g.font = '600 32px Georgia, "Times New Roman", serif';
      g.textAlign = 'center';
      g.fillStyle = 'rgba(12, 10, 14, 0.55)';
      g.fillText(txt, W / 2 + 2, 102 + 2);
      g.fillStyle = '#f6efe0';
      g.fillText(txt, W / 2, 102);
      g.restore();
    }
  }
  if (t >= CUE.title) {
    const k = E.out3(seg(t, CUE.title, CUE.title + 1.2));
    g.save();
    g.globalAlpha = k;
    g.textAlign = 'center';
    g.font = '700 116px Georgia, "Times New Roman", serif';
    g.fillStyle = 'rgba(10, 14, 24, 0.65)';
    g.fillText('KRATOS', W / 2 + 4, 198 + 4);
    g.fillStyle = '#fff9ec';
    g.fillText('KRATOS', W / 2, 198);
    g.font = '600 30px Georgia, "Times New Roman", serif';
    g.fillStyle = 'rgba(10, 14, 24, 0.55)';
    g.fillText('GHOST OF SPARTA  •  GOD OF WAR', W / 2 + 2, 252 + 2);
    g.fillStyle = '#f8f0e0';
    g.fillText('GHOST OF SPARTA  •  GOD OF WAR', W / 2, 252);
    g.restore();
  }
}
