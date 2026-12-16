'use strict';
// ================= cast: LEON S. KENNEDY & ADA WONG (RE4 Remake 2023) =================

const LEON = {
  name: 'Leon S. Kennedy',
  pal: {
    noHairline: true,
    skin: { base: '#dcb092', mid: '#c69779', sh: '#b38268', rim: '#ffe8b8' },
    hair: { base: '#7d6246', sh: '#533f2b', hi: '#a38664', gap: '#3b2c1d' },
    brow: '#443222', eye: '#537b96', lip: '#b37562', line: '#181416', fl: '#6a3e2e',
    stubble: '#735c4d', white: '#f2f3f5', rimLight: '#ffe8b8',
    tee: { base: '#1e232b', sh: '#101318' }, pants: { base: '#23252a', sh: '#131418' },
    boots: { base: '#17181c', sh: '#0b0c0e' },
  },
};
LEON.hairline = ph => {
  const a = Math.abs(ph);
  return a < 0.85 ? -104 + 24 * (a / 0.85) ** 2 : a < 1.32 ? -80 + 78 * ((a - 0.85) / 0.47) : a < 1.75 ? -2 - 18 * ((a - 1.32) / 0.43) : -20 + 84 * Math.sin(Math.PI / 2 * Math.min(1, (a - 1.75) / (Math.PI - 1.75)));
};
// 3D hair_leon provides outer crown, back & nape volume; 2D hairFront blends flat cel forehead cap + curtain bangs cleanly
LEON.hairFront = function (g, H) {
  const p = H.pal, sd = H.sig, A = H.Av;
  const HL = [[-2.35, -14], [-1.85, -16], [-1.55, -8], [-1.34, -14], [-1.26, -46], [-1.04, -78], [-0.70, -96], [-0.34, -103], [0, -104], [0.34, -103], [0.70, -96], [1.04, -78], [1.26, -46], [1.34, -14], [1.55, -8], [1.85, -16], [2.35, -14]];
  const line = HL.map(([ph, y]) => A(ph, y, 1.5));

  g.save(); H.headPath(); g.clip();
  path(g, [...line.map(q => [q[0], q[1] + 9]), [400, -400], [-400, -400]]);
  g.fillStyle = css(p.skin.sh, 0.42); g.fill();
  path(g, [...line, [400, -400], [-400, -400]]);
  g.fillStyle = css(p.hair.base); g.fill();
  g.clip();
  const cx = H.N(0)[0];
  path(g, [[cx + sd * 14, -400], [cx + sd * 36, 40], [sd * 400, 40], [sd * 400, -400]]);
  g.fillStyle = css(p.hair.sh); g.fill();
  for (const ph0 of [-0.75, 0.18]) {
    if (Math.cos(ph0 + 0.25 + H.yaw) < 0.1) continue;
    strand(g, A(ph0, -112, 10), A(ph0 + 0.24, -124, 12), A(ph0 + 0.48, -116, 11), 8, css(p.hair.hi, 0.34));
  }
  g.restore();

  // Two curved 2D cel curtain drapes framing Leon's forehead & temples cleanly clear of eyes
  const drape = (sideS, partPh, outerPh, browX, browY, tipX, tipY, col, lineW) => {
    const pPart = A(partPh, -126, 5), pCrown = A(lerp(partPh, outerPh, 0.45), -128, 6), pOut = A(outerPh, -70, 7);
    const pMid = H.S(browX, browY, 6), pTip = H.S(tipX, tipY, 4), pIn = H.S(browX * 0.48, browY - 22, 6);
    const pts = [pPart, pCrown, pOut, pTip, pMid, pIn];
    spath(g, pts); g.fillStyle = css(col); g.fill();
    spath(g, [pOut, pTip, pMid, pIn], false); H.ink(lineW);
  };
  drape(-1, -0.05, -0.90, -56, -28, -76, 16, p.hair.base, 1.9);
  drape(1,  -0.05,  0.88,  54, -26,  74, 18, p.hair.sh,   1.9);
  for (const [ph0, bx, by, tx, ty, col] of [
    [-0.10, -28, -50, -52, -16, p.hair.sh],
    [ 0.02,  26, -48,  50, -14, p.hair.base],
  ]) {
    const a0 = A(ph0, -122, 5), m1 = H.S(bx, by, 6), tp = H.S(tx, ty, 5), m2 = H.S(bx * 0.55, by - 14, 6);
    spath(g, [a0, m1, tp, m2]); g.fillStyle = css(col); g.fill();
    spath(g, [m1, tp], false); H.ink(1.3);
  }
};

// ---------------- ADA WONG (RE4 Remake 2023) ----------------
const ADA = {
  name: 'Ada Wong',
  pal: {
    fem: true,
    noHairline: true,
    skin: { base: '#e5c3b0', mid: '#cea08c', sh: '#ba8e7c', rim: '#ffe8b8' },
    hair: { base: '#211f28', sh: '#100e14', hi: '#484b62', gap: '#07060a' },
    brow: '#18151a', eye: '#3b2720', lip: '#96303d', line: '#181416', fl: '#6a3b34',
    white: '#f2eeea', rimLight: '#ffe8b8',
    dress: { base: '#b8283c', sh: '#821828' }, tights: { base: '#2e2c36', sh: '#1f1d26' },
    boots: { base: '#1e1e26', sh: '#111116' },
  },
};
ADA.hairline = ph => {
  const a = Math.abs(ph);
  return a < 0.85 ? -102 + 22 * (a / 0.85) ** 2 : a < 1.32 ? -80 + 78 * ((a - 0.85) / 0.47) : a < 1.75 ? -2 - 16 * ((a - 1.32) / 0.43) : -18 + 90 * Math.sin(Math.PI / 2 * Math.min(1, (a - 1.75) / (Math.PI - 1.75)));
};
// 3D hair_ada provides outer bob & back silhouette; 2D hairFront blends flat cel forehead cap + sleek side-swept bob locks cleanly
ADA.hairFront = function (g, H) {
  const p = H.pal, sd = H.sig, A = H.Av;
  const HL = [[-1.32, 6], [-1.34, -14], [-1.25, -44], [-1.02, -76], [-0.68, -94], [-0.34, -101], [0, -102], [0.34, -101], [0.68, -94], [1.02, -76], [1.25, -44], [1.34, -14], [1.32, 6]];
  const line = HL.map(([ph, y]) => A(ph, y, 1.5));

  g.save(); H.headPath(); g.clip();
  path(g, [...line.map(q => [q[0], q[1] + 7]), [400, -400], [-400, -400]]);
  g.fillStyle = css(p.skin.sh, 0.40); g.fill();
  path(g, [...line, [400, -400], [-400, -400]]);
  g.fillStyle = css(p.hair.base); g.fill();
  g.clip();
  const cx = H.N(0)[0];
  path(g, [[cx + sd * 14, -400], [cx + sd * 36, 120], [sd * 400, 120], [sd * 400, -400]]);
  g.fillStyle = css(p.hair.sh); g.fill();
  for (const [ph0, ph1] of [[-0.75, -0.22], [0.15, 0.65]]) {
    if (Math.cos((ph0 + ph1) / 2 + H.yaw) < 0.1) continue;
    strand(g, A(ph0, -112, 10), A((ph0 + ph1) / 2, -124, 12), A(ph1, -116, 10), 8, css(p.hair.hi, 0.36));
  }
  g.restore();

  // Sleek side-swept bob bangs + cheek-framing locks blended with 3D bob
  const sweep = [
    A(-0.68, -94, 5), A(-0.05, -104, 6), A(0.55, -90, 7),
    H.S(76, -10, 6), H.S(66, 56, 4), H.S(52, 68, 3),
    H.S(56, -24, 6), H.S(12, -56, 5), H.S(-52, -78, 5),
  ];
  spath(g, sweep); g.fillStyle = css(p.hair.base); g.fill();
  spath(g, [H.S(12, -56, 5), H.S(56, -24, 6), H.S(66, 56, 4), H.S(52, 68, 3)], false); H.ink(1.7);

  const rBob = [A(-0.82, -88, 5), A(-1.05, -52, 6), H.S(-74, 12, 6), H.S(-64, 58, 4), H.S(-54, 66, 3), H.S(-66, 8, 5)];
  spath(g, rBob); g.fillStyle = css(p.hair.sh); g.fill();
  spath(g, [H.S(-66, 8, 5), H.S(-54, 66, 3), H.S(-64, 58, 4)], false); H.ink(1.5);
};

const CAST = { leon: LEON, ada: ADA };
