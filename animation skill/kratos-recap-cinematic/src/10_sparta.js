// ---------- Era 1: Greece — S1 The Spartan Oath (0..9s) & S2 The Ghost of Sparta (9..19s) ----------
const CUE = B.cues;
const SPARTA_L = { lx: -0.65, ly: -0.76 };

// Shot 1: Crimson battlefield dusk. Spartan Kratos drops to his knees as Ares' chains and fiery blades descend.
shot('spartan-oath', 0, 9, () => {
  const r = RNG(301);
  const back = makePlate(-80, -80, 2080, 1240, 1.35, g => {
    g.save(); g.translate(-80, -80);
    paintSky(g, 2080, 1240, [[0, '#2a1826'], [280, '#6e262c'], [540, '#c85832'], [780, '#e89d54'], [1240, '#58372b']], r, { n: 1800, var: 8 });
    g.restore();
    stratus(g, 520, 220, 560, 46, '#7a3438', '#d67c4c', r, {});
    stratus(g, 1460, 260, 620, 52, '#642a30', '#c46640', r, {});
    const mts = [[-80, 680], [240, 520], [540, 610], [880, 460], [1220, 590], [1560, 490], [2000, 650], [2000, 780], [-80, 780]];
    paintRegion(g, mts, '#4d282e', r, { size: 18, dens: 2, stretch: 2.5, a: 0.35, cols: ['#4d282e', '#68363a', '#351a20'] });
    hazeBand(g, -80, 2000, 680, 60, '#d87648', 0.24, r);
    const ground = [[-80, 740], [400, 725], [1000, 748], [1600, 720], [2000, 745], [2000, 1160], [-80, 1160]];
    paintRegion(g, ground, '#58372b', r, { size: 18, dens: 2.2, stretch: 2.2, a: 0.32, cols: ['#58372b', '#744936', '#3c241e'] });
    // ruined Doric columns & battlefield spears in mid-ground
    greekColumn(g, 260, 745, 76, 320, true, '#8c7264', '#523e36', SPARTA_L, 310);
    greekColumn(g, 1660, 740, 82, 370, true, '#846b5e', '#4b3830', SPARTA_L, 311);
    paperOver(g, 2080, 1240, 0.28);
  });
  return { back };
}, (g, local, t, S) => {
  const tt = on2(t);
  const push = lerp(1.0, 1.1, E.io2(local / 9));
  g.save(); cam(g, lerp(920, 980, E.io2(local / 9)), lerp(560, 590, seg(t, CUE['oath-kneel'], 9)), push);
  plateDraw(g, S.back);
  spartanBanner(g, 420, 745, 230, 0.7, tt, '#8b1e22', 11);
  spartanBanner(g, 1470, 735, 210, 0.75, tt, '#8b1e22', 12);

  // Kratos kneels in oath, then chains descend and Blades ignite
  const kneel = kf(tt, [[0, 0], [CUE['oath-kneel'], 0.08, E.io2], [CUE['oath-kneel'] + 0.85, 1.0, E.out3]]);
  const armR = kf(tt, [[0, 0.8], [CUE['oath-kneel'] + 0.6, 1.35, E.out2], [CUE['blades-ignite'], -0.6, E.out3]]);
  const hasBlades = tt >= CUE['blades-ignite'] - 0.15;
  const glow = seg(tt, CUE['blades-ignite'], CUE['blades-ignite'] + 1.0);
  drawKratos(g, 960, 895, 345, {
    era: 'spartan', t: tt, wind: 0.7, kneel,
    lean: lerp(0.05, 0.22, kneel),
    armL: lerp(0.9, 1.5, kneel), armR,
    elbowL: 0.4, elbowR: hasBlades ? -0.5 : 0.3,
    headTilt: kf(tt, [[0, -0.05], [CUE['oath-kneel'] + 0.7, 0.25, E.io2], [CUE['blades-ignite'] + 0.4, -0.25, E.out3]]),
    weapon: hasBlades ? 'blades' : 'spear',
    glow, L: SPARTA_L,
  });

  // Ares' searing chains descending from upper sky
  const chainP = E.out3(seg(tt, CUE['chains-bind'], CUE['chains-bind'] + 1.1));
  if (chainP > 0) {
    const c1 = [[640, -60], [lerp(640, 880, chainP), lerp(-60, 690, chainP)]];
    const c2 = [[1290, -60], [lerp(1290, 1020, chainP), lerp(-60, 695, chainP)]];
    ink(g, c1, 8, { col: '#3b2c2a', t0: 0, t1: 0, min: 0.7, seed: 33 });
    ink(g, c2, 8, { col: '#3b2c2a', t0: 0, t1: 0, min: 0.7, seed: 34 });
    if (glow > 0) {
      ink(g, c1, 4, { col: '#ff7024', a: glow * 0.75, seed: 35 });
      ink(g, c2, 4, { col: '#ff7024', a: glow * 0.75, seed: 36 });
    }
  }
  emberMotes(g, t, 36, 401, [0, 100, 1920, 980], '#ff8d3b', true);
  g.restore();
});

// Shot 2: Burning temple night. White ash settles onto Kratos -> The Ghost of Sparta swings the Blades of Chaos.
shot('ghost-of-sparta', 9, 19, () => {
  const r = RNG(302);
  const back = makePlate(-80, -80, 2080, 1240, 1.35, g => {
    g.save(); g.translate(-80, -80);
    paintSky(g, 2080, 1240, [[0, '#130e18'], [340, '#2c1722'], [620, '#6e2820'], [760, '#b54a24'], [1240, '#2c2224']], r, { n: 1700, var: 7 });
    g.restore();
    // burning temple silhouette
    const temple = [[180, 760], [180, 420], [560, 310], [940, 420], [940, 760]];
    paintRegion(g, temple, '#2c1b1e', r, { size: 16, dens: 1.8, a: 0.4, cols: ['#2c1b1e', '#442424'] });
    for (let i = 0; i < 4; i++) greekColumn(g, 260 + i * 195, 760, 46, 330, i === 2, '#5a3a36', '#281818', SPARTA_L, 330 + i);
    const ground = [[-80, 750], [1980, 735], [1980, 1160], [-80, 1160]];
    paintRegion(g, ground, '#2c2224', r, { size: 18, dens: 2, stretch: 2.3, a: 0.35, cols: ['#2c2224', '#402c2c', '#1c1518'] });
    paperOver(g, 2080, 1240, 0.28);
  });
  return { back };
}, (g, local, t, S) => {
  const tt = on2(t);
  g.save(); cam(g, lerp(940, 1020, E.io2(local / 10)), lerp(560, 520, seg(t, CUE['ash-curse'], 19)), lerp(1.06, 1.18, E.io2(local / 10)));
  plateDraw(g, S.back);

  // Ghost of Sparta transition: ash-white skin + fierce swing + roar
  const swing = kf(tt, [[9, 1.1], [CUE['blade-swing'] - 0.35, 2.2, E.in2], [CUE['blade-swing'] + 0.25, -0.8, E.out4], [CUE['rage-roar'] + 1.2, -0.5, E.io2]]);
  const bTrail = seg(tt, CUE['blade-swing'] - 0.1, CUE['blade-swing'] + 0.45);
  if (bTrail > 0 && bTrail < 1) {
    // fiery blade arc smear
    const arc = [];
    for (let i = 0; i <= 10; i++) {
      const a = lerp(1.6, -1.2, i / 10);
      arc.push([990 + Math.cos(a) * 230, 620 + Math.sin(a) * 165]);
    }
    ink(g, arc, 18 * (1 - bTrail), { col: '#ff7024', t0: 0.1, t1: 0.8, min: 0.15, a: 0.85 * (1 - bTrail), seed: 88 });
    ink(g, arc, 7 * (1 - bTrail), { col: '#ffe278', t0: 0.1, t1: 0.8, min: 0.2, a: 0.9 * (1 - bTrail), seed: 89 });
  }

  const roaring = tt >= CUE['rage-roar'] && tt < CUE['rage-roar'] + 1.6;
  drawKratos(g, 970, 895, 360, {
    era: tt < CUE['ash-curse'] ? 'spartan' : 'ghost',
    t: tt, wind: 0.85,
    lean: roaring ? 0.22 : 0.1,
    armL: swing * 0.7 + 0.4, armR: swing,
    elbowL: -0.5, elbowR: -0.35,
    bladeRAng: swing - 0.5, bladeLAng: swing * 0.5 + 0.5,
    mouth: roaring ? 'roar' : 'grim',
    headTilt: roaring ? -0.18 : 0.05,
    weapon: 'blades', glow: 1.0, L: { lx: 0.6, ly: -0.75 },
  });

  // swirling white ash & rising embers
  snowFlakes(g, t, 55, 420, [0, 0, 1920, 1080], 1.1);
  emberMotes(g, t, 45, 421, [0, 200, 1920, 880], '#ff7a28', true);
  g.restore();
}, { in: { type: 'dissolve', dur: 0.7 } });
