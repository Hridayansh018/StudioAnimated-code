// ---------- Character styling derived from D:\StudioAnimated-code (gow_figures.tsx, figures.tsx, likeness.tsx, theme.ts) ----------
const GOW = {
  ink: '#2a1d17', // storybook warm brown ink
  oliveLt: '#dda578', olive: '#c68b59', oliveSh: '#8f5a34',
  ashLt: '#f8fafc', ash: '#e4e6e8', ashSh: '#94a3b8',
  tattoo: '#9e1b1b', scar: '#991b1b',
  crimson: '#8b1e1e', crimsonDk: '#5f1414',
  fur: '#4a3525', furTrim: '#d6c7b2',
  leather: '#452b1f', leatherDk: '#2b2118',
  gold: '#d4af37', goldLt: '#fde68a', goldDk: '#92400e',
  greave: '#d97706', norseBrace: '#5b4030',
  beardDark: '#2a2320', beardGrey: '#6b6560',
  zeusSkinLt: '#f1f5f9', zeusSkin: '#cbd5e1', zeusSkinSh: '#64748b',
  atreusSkinLt: '#fde6d8', atreusSkin: '#e8c2ac', atreusSkinSh: '#b58970',
  atreusCloth: '#854d0e', atreusClothSh: '#4a3525',
};

function drawEll(cx, cy, rx, ry, n = 22) {
  const q = [];
  for (let i = 0; i < n; i++) { const a = i * TAU / n; q.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); }
  return q;
}

function sparkle4(g, x, y, s = 1, col = '#ffffff', a = 1) {
  g.save();
  g.translate(x, y); g.scale(s, s); g.globalAlpha = a;
  g.fillStyle = col;
  g.beginPath();
  g.moveTo(0, -18); g.quadraticCurveTo(2.2, -3.2, 18, 0);
  g.quadraticCurveTo(2.2, 3.2, 0, 18); g.quadraticCurveTo(-2.2, 3.2, -18, 0);
  g.quadraticCurveTo(-2.2, -3.2, 0, -18);
  g.fill();
  g.fillStyle = '#ffffff';
  g.beginPath(); g.arc(0, 0, 3.6, 0, TAU); g.fill();
  g.restore();
}

// 2-Pass Silhouette-Merged Limb Segment (continuous outer warm-brown ink, zero internal joint rings)
function limbPass2(g, segs, lwPx, inkCol) {
  g.save();
  // Pass 1: unified outer ink silhouette
  g.strokeStyle = inkCol; g.lineJoin = 'round'; g.lineCap = 'round';
  for (const s of segs) {
    path(g, s.pts, true);
    g.fillStyle = inkCol; g.fill();
    g.lineWidth = lwPx * 2.1; g.stroke();
  }
  // Pass 2: seamless interior fills
  for (const s of segs) {
    path(g, s.pts, true);
    g.fillStyle = s.fill; g.fill();
    if (s.after) s.after(g);
  }
  g.restore();
}

// 6-layer almond eyes + heavy furrowed brows (GowEyes style)
function drawGowEyes(g, T, lx, rx, ey, o = {}) {
  const blink = o.blink || false;
  const glow = o.glow || false;
  const irisTop = o.irisTop || '#f59e0b', irisBot = o.irisBot || '#78350f';
  const brow = o.brow || 'furrowed';
  const bOff = brow === 'furrowed' ? 2.5 : brow === 'worried' ? -2 : 0;
  const bTilt = brow === 'furrowed' ? 4.5 : brow === 'worried' ? -3.5 : 1;

  const oneEye = (cx, sx) => {
    if (blink) {
      ink(g, T([[cx - 8 * sx, ey + 1], [cx, ey + 3.5], [cx + 8 * sx, ey + 1]]), o.lw * 1.1, { col: GOW.ink, seed: 11 });
      return;
    }
    const lidTop = [[cx - 9 * sx, ey - 1], [cx, ey - 6.5], [cx + 9 * sx, ey - 1]];
    const lidBot = [[cx + 9 * sx, ey - 1], [cx, ey + 5], [cx - 9 * sx, ey - 1]];
    path(g, T([...lidTop, ...lidBot.slice(1)]), true);
    g.fillStyle = glow ? irisTop : '#f8fafc'; g.fill();
    g.strokeStyle = GOW.ink; g.lineWidth = o.lw * 0.7; g.stroke();

    // iris + pupil + dual crisp catchlights
    const pC = T([[cx + (o.gazeX || 0), ey + (o.gazeY || 0)]])[0];
    const rIris = 3.8 * (o.scale || 1);
    const gr = g.createLinearGradient(pC[0], pC[1] - rIris, pC[0], pC[1] + rIris);
    gr.addColorStop(0, glow ? '#ffffff' : irisTop);
    gr.addColorStop(1, glow ? irisTop : irisBot);
    g.fillStyle = gr; g.beginPath(); g.arc(pC[0], pC[1], rIris, 0, TAU); g.fill();
    if (!glow) {
      g.fillStyle = '#0b090a'; g.beginPath(); g.arc(pC[0], pC[1], rIris * 0.48, 0, TAU); g.fill();
    }
    g.fillStyle = '#ffffff'; g.beginPath(); g.arc(pC[0] - rIris * 0.35, pC[1] - rIris * 0.35, rIris * 0.32, 0, TAU); g.fill();
    g.fillStyle = 'rgba(255,255,255,0.85)'; g.beginPath(); g.arc(pC[0] + rIris * 0.32, pC[1] + rIris * 0.28, rIris * 0.18, 0, TAU); g.fill();

    // heavy upper lash stroke
    ink(g, T(lidTop), o.lw * 1.25, { col: GOW.ink, seed: 12 });
  };
  oneEye(lx, o.lsx ?? 1);
  oneEye(rx, o.rsx ?? 1);

  // sculpted eyebrows
  ink(g, T([[lx - 10, ey - 8 + bOff - bTilt], [lx, ey - 11 + bOff], [lx + 9, ey - 8 + bOff + bTilt]]), o.lw * 1.65, { col: GOW.ink, seed: 13 });
  ink(g, T([[rx - 9, ey - 8 + bOff + bTilt], [rx, ey - 11 + bOff], [rx + 10, ey - 8 + bOff - bTilt]]), o.lw * 1.65, { col: GOW.ink, seed: 14 });
}

// Sculpted hand pass (palm + knuckles/fingers instead of plain stubs)
function drawSculptedHand(g, T, hx, hy, ang, grip, skinFill, lwPx) {
  const m = mat(hx, hy, ang, 1, 1), HT = p => T(xf(p, m));
  const palm = grip
    ? [[-7, -2], [-10, 5], [-8, 13], [0, 16], [9, 13], [11, 5], [7, -2]]
    : [[-6.5, -2], [-9, 6], [-8, 14], [0, 17], [8, 14], [9, 6], [6.5, -2]];
  path(g, HT(palm), true);
  g.fillStyle = skinFill; g.fill();
  g.strokeStyle = GOW.ink; g.lineWidth = lwPx * 0.9; g.stroke();
  if (!grip) {
    for (const fx of [-5, -1.6, 1.8, 5]) {
      ink(g, HT([[fx, 13], [fx * 1.05, 22]]), lwPx * 1.35, { col: skinFill, seed: 20 });
    }
  }
}

// ---------------- CANONICAL KRATOS RIG (2D Canvas translation of StudioAnimated-code KratosRig) ----------------
// Local frame: feet at [0, 0], standing height ~ 280 units.
// era: 'spartan' | 'ghost' | 'norse'
function drawKratos(g, x, y, s, o = {}) {
  const era = o.era || 'ghost';
  const flip = o.flip ? -1 : 1;
  const sc = s / 280;
  const m = mat(x, y, o.rot || 0, flip * sc, sc);
  const T = p => xf(p, m);
  const LW = 2.4 * sc; // storybook weighted warm-brown ink
  const t = o.t ?? 0, wind = o.wind ?? 0.35;
  const kneel = clamp(o.kneel ?? 0);
  const lean = o.lean ?? 0;

  const skinLt = era === 'spartan' ? GOW.oliveLt : GOW.ashLt;
  const skin = era === 'spartan' ? GOW.olive : GOW.ash;
  const skinSh = era === 'spartan' ? GOW.oliveSh : GOW.ashSh;
  const isNorse = era === 'norse';
  const kiltCol = isNorse ? GOW.fur : GOW.crimson;
  const greaveCol = isNorse ? GOW.norseBrace : GOW.greave;
  const braceCol = isNorse ? GOW.norseBrace : '#b45309';

  const hipY = lerp(-134, -84, kneel);
  const hip = [lean * 12, hipY];
  const shY = hipY - 82;
  const sh = [hip[0] + lean * 28, shY];
  const headC = [sh[0] + lean * 8, shY - 38];

  // Spartan crimson cape behind (Spartan era)
  if (era === 'spartan' || era === 'ghost') {
    const cPts = [];
    for (let i = 0; i <= 8; i++) {
      const u = i / 8;
      const flutter = Math.sin(u * 4.2 - t * 6.5) * 9 * u * (0.4 + wind);
      cPts.push([hip[0] - 24 - u * (46 + wind * 58), sh[1] - 4 + u * 165 + flutter]);
    }
    cels(g, T(rib(cPts, 30, 0.45, 1.0)), { base: '#991b1b', sh: '#5f1414', sw: 10, L: { lx: -0.6, ly: -0.8 }, line: GOW.ink, lw: LW, seed: 41 });
  }

  // Legs (2-pass silhouette merged + shin greaves + grounded boots)
  const stride = o.stride ?? 0;
  const drawKratosLeg = (hx, hy, knX, knY, ftX, ftY, seed) => {
    const thigh = capsule([hx, hy], [knX, knY], 18, 13.5, 3.5);
    const shin = capsule([knX, knY], [ftX, ftY], 13.5, 9.5, 4);
    const knCap = drawEll(knX, knY, 13, 13, 14);
    const boot = [[ftX - 10, ftY - 8], [ftX - 12, ftY + 6], [ftX + 22, ftY + 6], [ftX + 20, ftY - 2], [ftX + 9, ftY - 8]];
    limbPass2(g, [
      { pts: T(thigh), fill: skin },
      { pts: T(shin), fill: skin },
      { pts: T(knCap), fill: skin },
      { pts: T(boot), fill: GOW.leather },
    ], LW * 1.05, GOW.ink);
    // Metallic gold / leather shin greave cuff
    const grMid = [lerp(knX, ftX, 0.58), lerp(knY, ftY, 0.58)];
    const grPts = [[grMid[0] - 11, grMid[1] - 14], [grMid[0] + 11, grMid[1] - 14], [ftX + 10, ftY - 6], [ftX - 10, ftY - 6]];
    path(g, T(grPts), true); g.fillStyle = greaveCol; g.fill();
    g.strokeStyle = GOW.ink; g.lineWidth = LW * 0.85; g.stroke();
    seam(g, T([[knX - 5, knY + 1], [knX + 5, knY + 1]]), LW * 0.7, skinSh, seed, 0.7);
  };

  const kneeL = [hip[0] - 18 - stride * 20 + kneel * 16, lerp(-68, -36, kneel)];
  const footL = [hip[0] - 24 - stride * 34 + kneel * 32, lerp(-6, -8, kneel)];
  const kneeR = [hip[0] + 18 + stride * 24 - kneel * 14, lerp(-68, -18, kneel)];
  const footR = [hip[0] + 22 + stride * 38 - kneel * 28, -6];

  // Far arm (left arm on viewer right / behind depending on turn)
  const aL = o.armL ?? 0.55, eL = o.elbowL ?? 0.35;
  const shL = [sh[0] - 34, sh[1] + 8], elL = pol(shL, aL, 46), haL = pol(elL, aL + eL, 42);
  const drawKratosArm = (sP, eP, hP, armAng, foreAng, isLeft) => {
    const up = capsule(sP, eP, 17, 13, 3.5);
    const fo = capsule(eP, hP, 13, 9, 3);
    const elC = drawEll(eP[0], eP[1], 12.5, 12.5, 14);
    limbPass2(g, [
      { pts: T(up), fill: skin },
      { pts: T(fo), fill: skin },
      { pts: T(elC), fill: skin },
    ], LW * 1.0, GOW.ink);
    // sculpted teardrop deltoid cap
    const delt = drawEll(sP[0], sP[1] + 2, 16, 20, 14);
    path(g, T(delt), true); g.fillStyle = isLeft ? skin : skinLt; g.fill();
    g.strokeStyle = GOW.ink; g.lineWidth = LW * 0.95; g.stroke();
    // tattoo bands on left arm
    if (isLeft) {
      const mArm = [(sP[0] + eP[0]) * 0.5, (sP[1] + eP[1]) * 0.5];
      path(g, T(drawEll(mArm[0], mArm[1], 14, 5, 12)), true); g.fillStyle = GOW.tattoo; g.fill();
    }
    // forearm bracer + chain/lace wraps
    const bMid = [(eP[0] + hP[0]) * 0.5, (eP[1] + hP[1]) * 0.5];
    const bm = mat(bMid[0], bMid[1], foreAng - Math.PI / 2, 1, 1);
    const brPts = T(xf([[-10, -12], [10, -12], [9, 12], [-9, 12]], bm));
    path(g, brPts, true); g.fillStyle = braceCol; g.fill();
    g.strokeStyle = GOW.ink; g.lineWidth = LW * 0.85; g.stroke();
    if (era === 'ghost') {
      seam(g, T(xf([[-10, -16], [10, -16]], bm)), LW * 1.0, '#475569', 60, 0.95);
    } else if (isNorse) {
      seam(g, T(xf([[-9, -4], [9, 0]], bm)), LW * 0.7, '#e7d8c0', 61, 0.85);
      seam(g, T(xf([[-9, 5], [9, 9]], bm)), LW * 0.7, '#e7d8c0', 62, 0.85);
    }
    drawSculptedHand(g, T, hP[0], hP[1], foreAng - Math.PI / 2, o.weapon !== 'none', skin, LW);
  };

  drawKratosArm(shL, elL, haL, aL, aL + eL, true);
  // Left weapon (for Blades of Chaos or Spartan Spear)
  if (o.weapon === 'blades') {
    const bAng = o.bladeLAng ?? (aL + eL + 0.35);
    const tip = pol(haL, bAng, 78);
    bladeOfChaos(g, T([haL, pol(haL, bAng - 0.16, 44), tip, pol(haL, bAng + 0.22, 50)]), null, o.glow ?? 1, { lx: -0.6, ly: -0.8 }, 70, LW * 0.85);
  } else if (o.weapon === 'spear') {
    const sAng = o.spearAng ?? -1.25;
    const p0 = pol(haL, sAng + Math.PI, 85), p1 = pol(haL, sAng, 145);
    ink(g, T([p0, p1]), LW * 2.1, { col: '#5c3a21', t0: 0, t1: 0, min: 0.85, seed: 71 });
    cels(g, T([p1, pol(p1, sAng - 0.2, -28), pol(p1, sAng + 0.2, -28)]), { base: '#cbd5e1', sh: '#64748b', L: { lx: -0.6, ly: -0.8 }, line: GOW.ink, lw: LW * 0.8, seed: 72 });
  }

  drawKratosLeg(hip[0] - 14, hip[1] + 6, kneeL[0], kneeL[1], footL[0], footL[1], 50);
  drawKratosLeg(hip[0] + 14, hip[1] + 6, kneeR[0], kneeR[1], footR[0], footR[1], 52);

  // Full-width Spartan pteruges skirt + 6 vertical leather straps + gold studs + Lambda buckle belt
  const skirtPts = [[hip[0] - 28, hip[1] - 8], [hip[0] + 28, hip[1] - 8], [hip[0] + 36, hip[1] + 54], [hip[0], hip[1] + 60], [hip[0] - 36, hip[1] + 54]];
  path(g, T(skirtPts), true); g.fillStyle = kiltCol; g.fill();
  g.strokeStyle = GOW.ink; g.lineWidth = LW; g.stroke();
  for (const sx of [-24, -14.5, -5, 5, 14.5, 24]) {
    const str = [[hip[0] + sx - 4, hip[1] + 4], [hip[0] + sx + 4, hip[1] + 4], [hip[0] + sx + 4.5, hip[1] + 48], [hip[0] + sx - 4.5, hip[1] + 48]];
    path(g, T(str), true); g.fillStyle = isNorse ? GOW.leatherDk : GOW.leather; g.fill();
    g.strokeStyle = GOW.ink; g.lineWidth = LW * 0.65; g.stroke();
    const stud = T([[hip[0] + sx, hip[1] + 43]])[0];
    g.fillStyle = '#fbbf24'; g.beginPath(); g.arc(stud[0], stud[1], 1.7 * sc, 0, TAU); g.fill();
  }
  const beltPts = [[hip[0] - 29, hip[1] - 12], [hip[0] + 29, hip[1] - 12], [hip[0] + 29, hip[1] + 4], [hip[0] - 29, hip[1] + 4]];
  path(g, T(beltPts), true); g.fillStyle = '#3f2718'; g.fill();
  g.strokeStyle = GOW.ink; g.lineWidth = LW * 0.9; g.stroke();
  const bckC = T([[hip[0] + 2, hip[1] - 4]])[0];
  g.fillStyle = '#fbbf24'; g.beginPath(); g.arc(bckC[0], bckC[1], 8.5 * sc, 0, TAU); g.fill();
  g.strokeStyle = GOW.ink; g.lineWidth = LW * 0.8; g.stroke();
  ink(g, T([[hip[0] - 2, hip[1]], [hip[0] + 2, hip[1] - 9], [hip[0] + 6, hip[1]]]), LW * 0.85, { col: GOW.ink, seed: 47 });

  // Volumetric Cel+Gradient Muscular V-Taper Torso
  const torsoPts = [
    [sh[0] - 38, sh[1]], [sh[0] + 38, sh[1]],
    [hip[0] + 28, hip[1] + 10], [hip[0] + 22, hip[1] - 10],
    [hip[0] - 22, hip[1] - 10], [hip[0] - 28, hip[1] + 10]
  ];
  const tShape = [
    [sh[0] - 36, sh[1] - 2], [sh[0] + 36, sh[1] - 2],
    [sh[0] + 26, sh[1] + 38], [hip[0] + 22, hip[1] - 6],
    [hip[0] - 22, hip[1] - 6], [sh[0] - 26, sh[1] + 38]
  ];
  const tTop = T([[sh[0] - 36, sh[1]]])[0], tBot = T([[sh[0] + 36, hip[1]]])[0];
  const tGrad = g.createLinearGradient(tTop[0], tTop[1], tBot[0], tTop[1]);
  tGrad.addColorStop(0, skinLt); tGrad.addColorStop(0.55, skin); tGrad.addColorStop(1, skinSh);
  path(g, T(catmull(tShape, true, 5)), true);
  g.fillStyle = tGrad; g.fill();
  g.strokeStyle = GOW.ink; g.lineWidth = LW * 1.1; g.stroke();

  // Pec undershadow, abs & abdominal scar
  seam(g, T([[sh[0] - 26, sh[1] + 26], [sh[0] - 4, sh[1] + 30], [sh[0] + 26, sh[1] + 26]]), LW * 0.75, skinSh, 64, 0.75);
  seam(g, T([[sh[0], sh[1] + 30], [hip[0], hip[1] - 14]]), LW * 0.6, skinSh, 65, 0.65);
  // Iconic crimson tattoo sweeping across left shoulder + chest
  const tat = [[sh[0] - 32, sh[1] - 2], [sh[0] - 10, sh[1] - 1], [hip[0] + 6, hip[1] - 12], [hip[0] - 6, hip[1] - 10], [sh[0] - 24, sh[1] + 22]];
  path(g, T(tat), true); g.fillStyle = GOW.tattoo; g.fill();
  if (era !== 'spartan') {
    seam(g, T([[hip[0] - 8, hip[1] - 28], [hip[0] + 10, hip[1] - 16]]), LW * 1.1, '#7f1d1d', 66, 0.9);
  }
  // Diagonal brown leather chest baldric
  ink(g, T([[sh[0] - 28, sh[1] - 2], [hip[0] + 22, hip[1] - 8]]), LW * 3.2, { col: GOW.leather, t0: 0, t1: 0, min: 0.9, seed: 67 });
  ink(g, T([[sh[0] - 28, sh[1] - 2], [hip[0] + 22, hip[1] - 8]]), LW * 0.6, GOW.ink, { seed: 68 });

  // Norse fur-lined leather pauldron (left shoulder) or Golden Fleece (Ghost right shoulder)
  if (isNorse) {
    const pPts = [[sh[0] - 48, sh[1] + 8], [sh[0] - 38, sh[1] - 18], [sh[0] - 8, sh[1] - 16], [sh[0] - 4, sh[1] + 10]];
    path(g, T(rough(pPts, 2, 61, 4)), true); g.fillStyle = '#5b4030'; g.fill();
    g.strokeStyle = GOW.ink; g.lineWidth = LW * 0.9; g.stroke();
    const furPts = [[sh[0] - 46, sh[1] - 12], [sh[0] - 22, sh[1] - 24], [sh[0] - 2, sh[1] - 12], [sh[0] - 22, sh[1] - 16]];
    path(g, T(furPts), true); g.fillStyle = GOW.furTrim; g.fill();
    g.strokeStyle = GOW.ink; g.lineWidth = LW * 0.75; g.stroke();
  }

  // Sculpted Spartan Head + Facial Structure + 6-layer Almond Eyes + Era Beard
  const hAng = o.headTilt ?? 0;
  const hM = mat(headC[0], headC[1], hAng, 1, 1);
  const HT = p => T(xf(p, hM));
  const skull = [[-22, -30], [22, -30], [20, 12], [0, 26], [-20, 12]];
  const hGr0 = HT([[-22, -20]])[0], hGr1 = HT([[22, 10]])[0];
  const hGrad = g.createLinearGradient(hGr0[0], hGr0[1], hGr1[0], hGr1[1]);
  hGrad.addColorStop(0, skinLt); hGrad.addColorStop(0.6, skin); hGrad.addColorStop(1, skinSh);
  path(g, HT(catmull(skull, true, 5)), true);
  g.fillStyle = hGrad; g.fill();
  g.strokeStyle = GOW.ink; g.lineWidth = LW * 1.1; g.stroke();

  // Brow ridge & forehead sheen (likeness.tsx)
  const sheenP = HT([[-4, -22]])[0];
  g.fillStyle = 'rgba(255, 244, 228, 0.35)';
  g.beginPath(); g.ellipse(sheenP[0], sheenP[1], 10 * sc, 5 * sc, 0, 0, TAU); g.fill();

  // Short dark Spartan buzz hair for pre-Ghost Spartan era
  if (era === 'spartan') {
    const buzz = [[-21, -18], [-22, -31], [0, -34], [22, -31], [21, -18], [0, -23]];
    path(g, HT(catmull(buzz, true, 3)), true); g.fillStyle = '#1c1917'; g.fill();
    g.strokeStyle = GOW.ink; g.lineWidth = LW * 0.9; g.stroke();
  }

  // Left-eye crimson tattoo stripe + Right-eye scar
  path(g, HT([[4, -29], [12, -29], [14, 8], [7, 8]]), true); g.fillStyle = GOW.tattoo; g.fill();
  if (era !== 'spartan') {
    ink(g, HT([[-9, -18], [-6, 6]]), LW * 1.0, { col: GOW.scar, seed: 69 });
  }

  // 6-layer almond eyes
  drawGowEyes(g, HT, -8, 11, -5, { blink: o.blink, lw: LW, brow: o.brow || 'furrowed', irisTop: '#f59e0b', irisBot: '#78350f', scale: sc * 0.9 });

  // Nose bridge
  seam(g, HT([[2, -4], [4, 7], [0, 9]]), LW * 0.75, skinSh, 70, 0.85);

  // Beard (Pointed goatee for Spartan/Ghost; thick full dark-brown beard w/ grey streaks & lip gap for Norse)
  if (isNorse) {
    const bd = [[-20, 4], [-10, 9], [0, 7], [10, 9], [20, 4], [16, 30], [0, 40], [-16, 30]];
    path(g, HT(catmull(bd, true, 4)), true); g.fillStyle = GOW.beardDark; g.fill();
    g.strokeStyle = GOW.ink; g.lineWidth = LW * 0.95; g.stroke();
    seam(g, HT([[-11, 14], [-6, 30]]), LW * 0.75, GOW.beardGrey, 71, 0.9);
    seam(g, HT([[0, 16], [0, 35]]), LW * 0.75, GOW.beardGrey, 72, 0.9);
    seam(g, HT([[11, 14], [6, 30]]), LW * 0.75, GOW.beardGrey, 73, 0.9);
    // lip gap so mouth reads through the beard
    path(g, HT(drawEll(2, 13, 8, 3.2, 10)), true); g.fillStyle = skinSh; g.fill();
  } else {
    const gt = [[-10, 8], [13, 8], [12, 22], [1, 32], [-10, 22]];
    path(g, HT(gt), true); g.fillStyle = '#141110'; g.fill();
    g.strokeStyle = GOW.ink; g.lineWidth = LW * 0.8; g.stroke();
  }

  // Mouth
  if (o.mouth === 'roar') {
    path(g, HT([[-5, 11], [9, 11], [7, 19], [-4, 19]]), true);
    g.fillStyle = '#2b0909'; g.fill(); g.strokeStyle = GOW.ink; g.lineWidth = LW * 0.7; g.stroke();
  } else {
    seam(g, HT([[-4, 13], [8, 13]]), LW * 0.8, GOW.ink, 74, 0.9);
  }

  // Near arm (right arm) + Golden Fleece pauldron (Ghost)
  const aR = o.armR ?? 1.2, eR = o.elbowR ?? -0.4;
  const shR = [sh[0] + 34, sh[1] + 8], elR = pol(shR, aR, 46), haR = pol(elR, aR + eR, 42);
  drawKratosArm(shR, elR, haR, aR, aR + eR, false);

  if (era === 'ghost') {
    // Golden Fleece pauldron with woolly gold curls
    const gfC = [[shR[0] - 14, shR[1] - 12], [shR[0] + 14, shR[1] - 12], [shR[0] + 16, shR[1] + 8], [shR[0] - 14, shR[1] + 8]];
    path(g, T(gfC), true); g.fillStyle = '#7a5a22'; g.fill(); g.strokeStyle = GOW.ink; g.lineWidth = LW * 0.8; g.stroke();
    for (const [cx, cy, cr] of [[-12, -4, 7], [-3, -10, 7.5], [7, -9, 7], [13, -1, 6.5], [1, 1, 6.5]]) {
      const cp = T([[shR[0] + cx, shR[1] + cy]])[0];
      g.fillStyle = (cx + cy) % 2 ? '#f1d77a' : '#e0b84a';
      g.beginPath(); g.arc(cp[0], cp[1], cr * sc, 0, TAU); g.fill();
      g.strokeStyle = GOW.ink; g.lineWidth = LW * 0.65; g.stroke();
    }
  } else if (era === 'spartan') {
    const pd = T([[shR[0], shR[1]]])[0];
    g.fillStyle = GOW.gold; g.beginPath(); g.arc(pd[0], pd[1], 14 * sc, Math.PI, TAU); g.fill();
    g.strokeStyle = GOW.ink; g.lineWidth = LW * 0.85; g.stroke();
  }

  // Near weapon
  if (o.weapon === 'blades') {
    const bAng = o.bladeRAng ?? (aR + eR - 0.15);
    const tip = pol(haR, bAng, 82);
    bladeOfChaos(g, T([haR, pol(haR, bAng - 0.16, 46), tip, pol(haR, bAng + 0.22, 52)]), null, o.glow ?? 1, { lx: -0.6, ly: -0.8 }, 78, LW * 0.9);
  } else if (o.weapon === 'axe') {
    const axAng = o.axeAng ?? (aR + eR - 0.2);
    const haP = T([haR])[0];
    leviathanAxe(g, haP[0], haP[1], flip > 0 ? axAng : Math.PI - axAng, s * 0.44, o.glow ?? 0.95, { lx: -0.6, ly: -0.8 }, LW * 0.9);
  }
}

// ---------- ZEUS (GowNpcRig 'zeus': pale slate-silver skin, glowing cyan eyes, white beard, white/gold robes) ----------
function drawZeus(g, x, y, s, o = {}) {
  const sc = s / 280;
  const m = mat(x, y, o.rot || 0, (o.flip ? -1 : 1) * sc, sc);
  const T = p => xf(p, m);
  const L = o.L || { lx: -0.5, ly: -0.85 };
  const LW = 2.4 * sc, t = o.t ?? 0;

  const cape = [];
  for (let i = 0; i <= 8; i++) {
    const u = i / 8;
    cape.push([-14 + u * 85, -184 + u * 168 + Math.sin(u * 4 - t * 7) * 14 * u]);
  }
  cels(g, T(rib(cape, 34, 0.3, 1.0)), { base: '#cbd5e1', sh: '#64748b', sw: 10, L, line: GOW.ink, lw: LW, seed: 90 });

  const robe = [[-36, -188], [36, -188], [52, -16], [18, -4], [-14, -14], [-48, -6]];
  cels(g, T(rough(robe, 2.5, 91, 6)), {
    base: '#f1f5f9', sh: '#94a3b8', sw: 14, rim: '#ffffff', rw: 5, L, line: GOW.ink, lw: LW, seed: 91,
    after: gg => {
      cels(gg, T([[-34, -188], [-12, -188], [34, -100], [18, -94]]), { base: GOW.gold, sh: GOW.goldDk, L, line: GOW.ink, lw: LW * 0.8, seed: 92 });
      seam(gg, T([[-8, -110], [-14, -22]]), LW * 0.7, '#64748b', 93, 0.7);
      seam(gg, T([[14, -95], [24, -18]]), LW * 0.7, '#64748b', 94, 0.7);
    }
  });

  const shR = [-28, -176], elR = pol(shR, o.armAng ?? -2.2, 44), haR = pol(elR, (o.armAng ?? -2.2) + 0.3, 40);
  limbPass2(g, [
    { pts: T(capsule(shR, elR, 14, 11, 2)), fill: GOW.zeusSkin },
    { pts: T(capsule(elR, haR, 11, 8, 1)), fill: GOW.zeusSkin },
  ], LW, GOW.ink);
  cels(g, T(drawEll(-30, -182, 18, 14, 14)), { base: GOW.gold, sh: GOW.goldDk, rim: GOW.goldLt, rw: 3, L, line: GOW.ink, lw: LW * 0.9, seed: 95 });

  // Blade of Olympus / lightning spear in hand
  const bP = T([haR])[0];
  const bolt = [[0, 0], [-18, -32], [6, -42], [-22, -88], [10, -78], [-8, -128]].map(p => [bP[0] + p[0] * sc, bP[1] + p[1] * sc]);
  ink(g, bolt, LW * 2.8, { col: '#38bdf8', t0: 0.1, t1: 0.9, min: 0.25, seed: 96 });
  ink(g, bolt, LW * 1.1, { col: '#ffffff', t0: 0.1, t1: 0.9, min: 0.3, seed: 96 });
  sparkle4(g, bolt[bolt.length - 1][0], bolt[bolt.length - 1][1], sc * 0.75, '#bae6fd');

  // Head + glowing cyan eyes + flowing white beard
  const head = [[-20, -246], [20, -246], [19, -206], [-19, -206]];
  cels(g, T(catmull(head, true, 4)), {
    base: GOW.zeusSkin, sh: GOW.zeusSkinSh, rim: GOW.zeusSkinLt, L, line: GOW.ink, lw: LW, seed: 97,
    after: gg => {
      drawGowEyes(gg, T, -8, 9, -225, { glow: true, irisTop: '#38bdf8', lw: LW, scale: sc * 0.85 });
      const bd = rough([[-18, -214], [18, -214], [24, -172], [0, -156], [-22, -174]], 3.5, 98, 5);
      cels(gg, T(bd), { base: '#f8fafc', sh: '#94a3b8', L, line: GOW.ink, lw: LW * 0.9, seed: 99 });
    }
  });
}

// ---------- ATREUS (GowNpcRig 'atreus_boy': child 1:4.5 proportions, shaved-sides tuft hair, blue eyes, bow) ----------
function drawAtreus(g, x, y, s, o = {}) {
  const sc = s / 185;
  const m = mat(x, y, o.rot || 0, (o.flip ? -1 : 1) * sc, sc);
  const T = p => xf(p, m);
  const L = o.L || { lx: -0.6, ly: -0.8 };
  const LW = 2.1 * sc, t = o.t ?? 0, wind = o.wind ?? 0.3;

  // Ochre scarf tail
  const scPts = [];
  for (let i = 0; i <= 7; i++) {
    const u = i / 7;
    scPts.push([-6 - u * (28 + wind * 38), -114 + u * 22 + Math.sin(u * 4 - t * 7) * 7 * u]);
  }
  cels(g, T(rib(scPts, 10, 0.3, 0.85)), { base: '#d97706', sh: '#92400e', L, line: GOW.ink, lw: LW * 0.8, seed: 110 });

  // 2-pass silhouette legs
  limbPass2(g, [
    { pts: T(capsule([-9, -72], [-12, -2], 9.5, 6.5, 1.5)), fill: '#4a3525' },
    { pts: T(capsule([9, -72], [12, -2], 9.5, 6.5, 1.5)), fill: '#4a3525' },
  ], LW, GOW.ink);

  // Nordic tunic + fur mantle
  cels(g, T(catmull([[-20, -118], [20, -118], [22, -56], [-20, -56]], true, 4)), {
    base: GOW.atreusCloth, sh: GOW.atreusClothSh, sw: 7, L, line: GOW.ink, lw: LW, seed: 113,
    after: gg => {
      cels(gg, T(rough([[-18, -118], [18, -118], [18, -86], [-18, -86]], 2.2, 114, 4)), { base: GOW.fur, sh: GOW.leatherDk, L, line: GOW.ink, lw: LW * 0.8, seed: 115 });
      cels(gg, T(drawEll(0, -115, 17, 7, 14)), { base: '#d97706', sh: '#92400e', L, line: GOW.ink, lw: LW * 0.8, seed: 116 });
    }
  });

  // Larger child head + shaved-sides hair tuft + blue GowEyes
  cels(g, T(drawEll(1, -142, 18, 20, 20)), {
    base: GOW.atreusSkin, sh: GOW.atreusSkinSh, rim: GOW.atreusSkinLt, sw: 5, L, line: GOW.ink, lw: LW, seed: 117,
    after: gg => {
      const hair = rough([[-14, -148], [-8, -166], [14, -163], [16, -148], [2, -152]], 2.2, 118, 4);
      cels(gg, T(hair), { base: '#5c4033', sh: '#3b2818', L, line: GOW.ink, lw: LW * 0.8, seed: 119 });
      drawGowEyes(gg, T, -5, 9, -141, { irisTop: '#38bdf8', irisBot: '#0369a1', lw: LW * 0.9, brow: 'neutral', scale: sc * 0.78 });
      seam(gg, T([[-2, -130], [5, -130]]), LW * 0.7, GOW.ink, 120, 0.8);
    }
  });

  // Arm + Talon Bow
  const aR = o.armR ?? 0.5;
  const shR = [12, -110], haR = pol(shR, aR, 38);
  limbPass2(g, [{ pts: T(capsule(shR, haR, 8, 5.8, 1.5)), fill: GOW.atreusCloth }], LW, GOW.ink);
  drawSculptedHand(g, T, haR[0], haR[1], aR - Math.PI / 2, true, GOW.atreusSkin, LW * 0.85);
  const bow = [];
  for (let i = -5; i <= 5; i++) { const u = i / 5; bow.push([haR[0] + 10 - u * u * 16, haR[1] + u * 34]); }
  ink(g, T(bow), LW * 1.6, { col: '#78350f', t0: 0.2, t1: 0.8, min: 0.4, seed: 121 });
  ink(g, T([bow[0], bow[bow.length - 1]]), LW * 0.5, { col: '#e2e8f0', seed: 122 });
}
