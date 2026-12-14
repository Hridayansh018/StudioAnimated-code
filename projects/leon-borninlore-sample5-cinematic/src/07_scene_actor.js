// Native Sample 5 articulated puppet renderer (body breath/lean, hierarchical shoulder->elbow limb chains, head nod/turn + eye blink + talking mouth)
function drawSample5AnimatedScene(g, sid, anim) {
  const S = window.SCENE_RIGS && window.SCENE_RIGS[String(sid)];
  if (!S || !S.bg || !S.bg.complete) return null;

  const {
    zoom = 1.0, panX = 0, panY = 0, camShakeX = 0, camShakeY = 0,
    bodyTilt = 0, breathe = 0, bobY = 0,
    headAngle = 0, blink = 0, talk = 0,
    shAngle = 0, elAngle = 0, backAngle = 0,
    muzzleLocal = null
  } = anim;

  const D2R = Math.PI / 180;
  let muzzleWorld = null;

  g.save();
  // Apply camera transform globally so background & Leon lock together seamlessly!
  g.translate(W / 2 + camShakeX, H / 2 + camShakeY);
  g.scale(zoom, zoom);
  g.translate(-W / 2 + panX, -H / 2 + panY);

  // 1. Native untouched Sample 5 scene background
  g.drawImage(S.bg, 0, 0, W, H);

  const P = S.parts;
  const tp = P.torso ? P.torso.pivot : [W / 2, H];

  // Whole-body breathing / recoil lean pivot around hips
  g.save();
  g.translate(tp[0], tp[1] + bobY);
  g.rotate(bodyTilt * D2R);
  g.scale(1 - breathe * 0.004, 1 + breathe * 0.011);
  g.translate(-tp[0], -tp[1]);

  function drawPiece(p, rotDeg) {
    if (!p || !p.img || !p.img.complete) return;
    const [bx, by, bw, bh] = p.bbox;
    const [px, py] = p.pivot;
    g.save();
    g.translate(px, py);
    g.rotate(rotDeg * D2R);
    g.drawImage(p.img, bx - px, by - py, bw, bh);
    g.restore();
  }

  // 2. Back limb (e.g. off-hand pistol / relaxed arm)
  drawPiece(P.back, backAngle);

  // 3. Head + Facial Animation (tucked cleanly behind front torso collar!)
  if (P.head && P.head.img && P.head.img.complete) {
    const [bx, by, bw, bh] = P.head.bbox;
    const [nx, ny] = P.head.pivot;
    g.save();
    g.translate(nx, ny);
    g.rotate(headAngle * D2R);
    g.drawImage(P.head.img, bx - nx, by - ny, bw, bh);

    // Animated Eye Blink using plate's exact sampled skin tone
    if (blink > 0.08 && S.eyes) {
      const ew = S.eyes.w || 16;
      g.fillStyle = S.skin || '#d7b191';
      g.strokeStyle = '#1c1510';
      g.lineWidth = 2.0;
      [[S.eyes.lx, S.eyes.ly], [S.eyes.rx, S.eyes.ry]].forEach(([ex, ey]) => {
        const rx = ex - nx, ry = ey - ny;
        g.beginPath();
        g.ellipse(rx, ry, ew, 7.5 * blink, -0.05, 0, Math.PI * 2);
        g.fill();
        g.beginPath();
        g.moveTo(rx - ew, ry);
        g.lineTo(rx + ew, ry);
        g.stroke();
      });
    }

    // Subtle Talking Mouth Articulation (opens slightly during speech-bubble beats)
    if (talk > 0.08 && S.eyes && S.eyes.mouth) {
      const mx = S.eyes.mouth[0] - nx;
      const my = S.eyes.mouth[1] - ny;
      g.fillStyle = '#3b211a';
      g.strokeStyle = '#1c1410';
      g.lineWidth = 1.6;
      g.beginPath();
      g.ellipse(mx, my + 2, 13, 5.5 * talk, 0, 0, Math.PI * 2);
      g.fill();
      g.stroke();
    }
    g.restore();
  }

  // 4. Native Torso & Vest (overlaps neck bottom cleanly!)
  if (P.torso && P.torso.img && P.torso.img.complete) {
    const [bx, by, bw, bh] = P.torso.bbox;
    g.drawImage(P.torso.img, bx, by, bw, bh);
  }

  // 5. Hierarchical Shoulder -> Elbow Articulated Arm Chain!
  if (P.upper && P.upper.img && P.upper.img.complete) {
    const [ux, uy, uw, uh] = P.upper.bbox;
    const [sx, sy] = P.upper.pivot;
    g.save();
    g.translate(sx, sy);
    g.rotate(shAngle * D2R);
    g.drawImage(P.upper.img, ux - sx, uy - sy, uw, uh);

    if (P.fore && P.fore.img && P.fore.img.complete) {
      const [fx, fy, fw, fh] = P.fore.bbox;
      const [ex, ey] = P.fore.pivot;
      // Chain cleanly from shoulder pivot to elbow pivot!
      g.translate(ex - sx, ey - sy);
      g.rotate(elAngle * D2R);
      g.drawImage(P.fore.img, fx - ex, fy - ey, fw, fh);

      if (muzzleLocal) {
        const m = g.getTransform();
        const lx = muzzleLocal[0] - ex;
        const ly = muzzleLocal[1] - ey;
        muzzleWorld = {
          x: m.a * lx + m.c * ly + m.e,
          y: m.b * lx + m.d * ly + m.f,
        };
      }
    }
    g.restore();
  } else if (P.fore && P.fore.img && P.fore.img.complete) {
    drawPiece(P.fore, shAngle + elAngle);
  }

  g.restore();
  g.restore();
  return muzzleWorld;
}
