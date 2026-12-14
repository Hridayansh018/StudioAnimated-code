// ---------- props, weapons (StudioAnimated-code WeaponModel styling), architecture & particles ----------
function bladeOfChaos(g, pts, chainPts, glow, L, seed, lw) {
  if (chainPts) {
    ink(g, chainPts, lw * 1.4, { col: '#475569', t0: 0, t1: 0, min: 0.7, seed });
  }
  cels(g, pts, { base: '#334155', sh: '#1e293b', rim: '#f97316', rw: 3.8 * glow, rimA: 0.95 * glow, L, line: GOW.ink, lw, seed });
  if (glow > 0.1) {
    const mid = pts[1] || pts[0], tip = pts[2] || pts[1];
    ink(g, [pts[0], mid, tip], lw * 1.8 * glow, { col: '#f97316', t0: 0.15, t1: 0.9, min: 0.2, a: 0.85 * glow, seed: seed + 1 });
    ink(g, [pts[0], mid], lw * 0.9 * glow, { col: '#fef08a', t0: 0.2, t1: 0.8, min: 0.2, a: 0.9 * glow, seed: seed + 2 });
    if (glow > 0.6) sparkle4(g, tip[0], tip[1], lw * 0.3, '#fed7aa', 0.85 * glow);
  }
}

function leviathanAxe(g, x, y, rot, s, frostGlow, L, lw) {
  const m = mat(x, y, rot, s / 100, s / 100), T = p => xf(p, m);
  // Curved S-shaped ashwood haft + leather wraps + ornate gold Nordic pommel
  const haft = rib([[0, 68], [4, 20], [-2, -36], [-3, -86]], 8.5, 0.85, 1.0);
  cels(g, T(haft), { base: '#4a3022', sh: '#2b1b12', L, line: GOW.ink, lw, seed: 130 });
  cels(g, T([[-6, 66], [6, 66], [8, 78], [0, 84], [-8, 78]]), { base: '#d4af37', sh: '#78350f', L, line: GOW.ink, lw: lw * 0.8, seed: 135 });

  // Heavy bearded steel axe head (Skeggøx) + gold collar + frost cutting edge + cyan runes
  const head = [[-10, -82], [38, -98], [48, -68], [34, -44], [6, -54], [-8, -60]];
  cels(g, T(rough(head, 1.0, 131, 4)), {
    base: '#334155', sh: '#1e293b', rim: '#e0f2fe', rw: 3.5, L, line: GOW.ink, lw, seed: 132,
    after: gg => {
      cels(gg, T([[-8, -80], [6, -82], [8, -58], [-6, -60]]), { base: '#d4af37', sh: '#78350f', L, line: GOW.ink, lw: lw * 0.75, seed: 136 });
      if (frostGlow > 0.05) {
        ink(gg, T([[38, -98], [48, -68], [34, -44]]), lw * 1.9 * frostGlow, { col: '#7dd3fc', a: 0.85 * frostGlow, seed: 134 });
        ink(gg, T([[18, -76], [28, -78], [22, -62]]), lw * 1.2, { col: '#7dd3fc', a: 0.95 * frostGlow, seed: 133 });
        const tip = T([[44, -84]])[0];
        sparkle4(gg, tip[0], tip[1], lw * 0.28, '#e0f2fe', 0.85 * frostGlow);
      }
    }
  });
}

function greekColumn(g, x, y, w, h, broken, col, sh, L, seed) {
  const topY = y - h;
  const pts = broken
    ? [[x - w / 2, y], [x - w * 0.45, topY + w * 0.3], [x - w * 0.1, topY], [x + w * 0.22, topY + w * 0.45], [x + w * 0.46, topY + w * 0.18], [x + w / 2, y]]
    : [[x - w / 2, y], [x - w * 0.44, topY], [x + w * 0.44, topY], [x + w / 2, y]];
  cels(g, rough(pts, w * 0.02, seed, 5), {
    base: col, sh, sw: w * 0.32, L, line: GOW.ink, lw: Math.max(1.4, w * 0.04), seed,
    after: gg => {
      for (let i = -1; i <= 1; i++) {
        const fx = x + i * w * 0.22;
        seam(gg, [[fx, y - 10], [fx, topY + w * 0.4]], Math.max(0.8, w * 0.025), sh, seed + i + 5, 0.55);
      }
      if (!broken) {
        cels(gg, [[x - w * 0.62, topY], [x + w * 0.62, topY], [x + w * 0.54, topY - w * 0.26], [x - w * 0.54, topY - w * 0.26]],
          { base: col, sh, sw: w * 0.25, L, line: GOW.ink, lw: Math.max(1.2, w * 0.035), seed: seed + 9 });
      }
    }
  });
}

function spartanBanner(g, x, y, h, wind, t, col, seed) {
  ink(g, [[x, y], [x, y - h]], 4.5, { col: '#3a2c22', t0: 0, t1: 0, min: 0.7, seed });
  const cPts = [];
  for (let i = 0; i <= 6; i++) {
    const u = i / 6;
    cPts.push([x - u * (44 + wind * 48), y - h + 14 + u * 66 + Math.sin(u * 5 - t * 8 + seed) * 9 * u]);
  }
  cels(g, rib(cPts, 18, 0.9, 0.2), { base: col, sh: '#4a1012', sw: 6, L: { lx: -0.5, ly: -0.8 }, line: GOW.ink, lw: 1.5, seed });
}

function pineTree(g, x, y, h, w, pal, r, snowAmt = 0.6) {
  trunk(g, x, y, h * 0.45, w * 0.2, r, { col: '#4a362a', sh: '#2b1e16', line: GOW.ink });
  const tiers = 4;
  for (let i = 0; i < tiers; i++) {
    const u = i / (tiers - 1);
    const ty = y - h * (0.26 + u * 0.56) + (r() - 0.5) * h * 0.04;
    const tw = w * lerp(1.08, 0.34, u) * (0.88 + r() * 0.24), th = h * (0.25 + r() * 0.07);
    const leanL = (r() - 0.5) * tw * 0.14, leanR = (r() - 0.5) * tw * 0.14;
    const pts = [[x, ty - th], [x + tw * 0.52 + leanR, ty + th * 0.22], [x + tw * 0.18, ty + th * 0.09], [x, ty + th * 0.27], [x - tw * 0.18, ty + th * 0.09], [x - tw * 0.52 + leanL, ty + th * 0.22]];
    cels(g, rough(pts, 5, Math.floor(r() * 900), 4), {
      base: pal[Math.min(pal.length - 1, i)], sh: pal[0], sw: tw * 0.24, L: { lx: -0.6, ly: -0.8 }, line: GOW.ink, lw: 1.4, seed: i + 10,
      after: gg => {
        if (snowAmt > 0.1) {
          const cap = [[x, ty - th], [x + tw * 0.34 + leanR * 0.5, ty - th * 0.14], [x, ty - th * 0.32], [x - tw * 0.34 + leanL * 0.5, ty - th * 0.14]];
          path(gg, cap); gg.fillStyle = css('#e8f0f6', 0.85 * snowAmt); gg.fill();
        }
      }
    });
  }
}

function jormungandr(g, t, x, y, s, col, rimCol) {
  const sway = Math.sin(t * 0.6) * 8;
  const arch = [];
  for (let i = 0; i <= 10; i++) {
    const u = i / 10;
    arch.push([x - 240 * s + u * 130 * s, y - Math.sin(u * Math.PI) * 95 * s]);
  }
  cels(g, rib(arch, 34 * s, 0.7, 0.7), { base: col, sh: '#283642', rim: rimCol, rw: 3 * s, L: { lx: -0.6, ly: -0.8 }, line: P.inkCool, lw: 1.4, seed: 179 });
  const body = [];
  for (let i = 0; i <= 14; i++) {
    const u = i / 14;
    body.push([x + Math.sin(u * Math.PI * 1.4) * 55 * s + sway * u, y - u * 310 * s]);
  }
  cels(g, rib(body, 48 * s, 0.5, 1.0), { base: col, sh: '#283642', rim: rimCol, rw: 4 * s, L: { lx: -0.6, ly: -0.8 }, line: P.inkCool, lw: 1.5, seed: 180 });
  const head = body[body.length - 1];
  cels(g, rough([[head[0] - 34 * s, head[1] + 4 * s], [head[0] - 8 * s, head[1] - 30 * s], [head[0] + 54 * s, head[1] - 2 * s], [head[0] + 18 * s, head[1] + 22 * s]], 2, 181, 4),
    { base: col, sh: '#283642', rim: rimCol, rw: 3 * s, L: { lx: -0.6, ly: -0.8 }, line: P.inkCool, lw: 1.6, seed: 182 });
  ink(g, [[x - 270 * s, y + 6], [x + 80 * s, y + 6]], 3 * s, { col: '#e4eef4', a: 0.55, seed: 183 });
}

function emberMotes(g, t, n, seed, box, col = '#f97316', rise = true) {
  const tt = on2(t);
  for (let i = 0; i < n; i++) {
    const h1 = hash(i, seed), h2 = hash(i, seed + 1), h3 = hash(i, seed + 2);
    const life = 2.5 + h3 * 2.5, u = ((tt + h1 * 8) % life) / life;
    const x = box[0] + h2 * box[2] + Math.sin(u * 6 + i) * 32 + u * 70;
    const y = rise ? box[1] + box[3] - u * box[3] : box[1] + u * box[3];
    const a = Math.sin(u * Math.PI) * (0.45 + 0.45 * h3);
    g.fillStyle = css(col, a);
    g.beginPath(); g.arc(x, y, (1.8 + 2.5 * h1) * (1 - u * 0.4), 0, TAU); g.fill();
  }
}

function snowFlakes(g, t, n, seed, box, wind = 0.6) {
  for (let i = 0; i < n; i++) {
    const h1 = hash(i, seed), h2 = hash(i, seed + 1), h3 = hash(i, seed + 2);
    const x = box[0] + ((h1 * box[2] + t * (55 + 90 * h3) * wind + Math.sin(t * 2 + i) * 20) % box[2] + box[2]) % box[2];
    const y = box[1] + ((h2 * box[3] + t * (65 + 75 * h3)) % box[3]);
    g.fillStyle = css('#f4f8fc', 0.45 + 0.4 * h1);
    g.beginPath(); g.arc(x, y, 1.8 + 2.8 * h3, 0, TAU); g.fill();
  }
}

function drawBolt(g, pts, col, lw, seed) {
  ink(g, pts, lw * 2.2, { col, t0: 0.05, t1: 0.95, min: 0.25, a: 0.7, seed });
  ink(g, pts, lw * 0.9, { col: '#ffffff', t0: 0.05, t1: 0.95, min: 0.3, seed: seed + 1 });
}
