'use strict';
// Bust rig v2 (close-ups). Built to the comparison notes (analysis/compare):
//  - long angular face: high cheekbones, straight jaw lines to a narrow, slightly squared chin
//  - hard-edged cel shadow planes (side of face, nose, under brow, under jaw, hair cast shadow) + cool back rim
//  - hooded almond eyes (lid covers the top third of the iris), thick low brows
//  - nose drawn by its shadow plane + nostril wing; small closed mouth with a lower-lip line
//  - Leon's hair: ash-brown, one sweep from a side part on screen-right, long locks falling past the near eye
//  - line weight: heavier on the shadow side, thin inside the face
// origin = head centre at eye level; s = scale (1 => head ~255 px tall). o: { blink, gaze, mouth, brow, L, flip, turn, rim }
function bust(g, x, y, s, pal, o = {}) {
  const L = o.L ?? 1, flip = o.flip || 1, Ls = L * flip; // Ls > 0: key light from local +x, shadows on local -x
  const leon = pal.kind === 'leon';
  g.save(); g.translate(x, y); g.scale(s * flip, s);
  const LC = css(pal.line), HL = css(mixv(pal.hair.sh, '#000000', 0.55));
  const ink = (w = 2.4, a = 1, col) => { g.strokeStyle = col || (a < 1 ? css(pal.line, a) : LC); g.lineWidth = w; g.lineJoin = 'round'; g.lineCap = 'round'; g.stroke(); };
  const fillP = (pts, col) => { path(g, pts); g.fillStyle = col; g.fill(); };
  const sx = v => Ls > 0 ? v : -v + 12; // mirror x around the face centre line (~6) for the shadow side
  const shadowSide = fn => { g.save(); g.beginPath(); if (Ls > 0) g.rect(-400, -400, 406, 900); else g.rect(6, -400, 406, 900); g.clip(); fn(); g.restore(); };
  const rimCol = o.rim || '#9fc2ff';
  const taper = (fn, col) => { for (const [w, bx] of [[2.8, 6], [3.4, -14], [4.2, -34]]) { g.save(); g.beginPath(); if (Ls > 0) g.rect(-400, -400, 400 + bx, 900); else g.rect(12 - bx, -400, 400, 900); g.clip(); fn(); ink(w, 1, col); g.restore(); } };

  // ================= torso =================
  const shirtP = () => { g.beginPath(); g.moveTo(-34, 150); g.bezierCurveTo(-84, 160, -146, 170, -166, 206); g.lineTo(-180, 490); g.lineTo(186, 490); g.lineTo(172, 206); g.bezierCurveTo(152, 170, 94, 160, 46, 150); g.closePath(); };
  shirtP(); g.fillStyle = lg(g, Ls > 0 ? -180 : 186, 0, Ls > 0 ? 186 : -180, 0, [[0, pal.shirt.sh], [0.3, pal.shirt.sh], [0.36, pal.shirt.base], [0.92, pal.shirt.base], [1, pal.shirt.rim]]); g.fill();
  g.save(); shirtP(); g.clip();
  // hard fold shadows on the shirt
  fillP([[sx(-170), 210], [sx(-120), 230], [sx(-110), 490], [sx(-190), 490]], css(pal.shirt.sh, 0.9));
  fillP([[-30, 160], [42, 160], [30, 196], [-20, 196]], css(pal.shirt.sh, 0.7)); // under-collar shadow
  g.restore(); shirtP(); ink(2.6);
  // neck
  const neckP = () => { g.beginPath(); g.moveTo(-44, 70); g.lineTo(-48, 162); g.quadraticCurveTo(6, 186, 60, 162); g.lineTo(56, 70); g.closePath(); };
  neckP(); g.fillStyle = css(pal.skin.base); g.fill();
  g.save(); neckP(); g.clip();
  fillP([[-60, 60], [70, 60], [70, 110], [8, 134], [-60, 114]], css(pal.skin.sh)); // jaw cast shadow (hard)
  fillP([[sx(-40), 60], [sx(-16), 60], [sx(-14), 190], [sx(-40), 190]], css(pal.skin.sh, 0.85));
  g.restore(); neckP(); ink(2.2);
  g.beginPath(); g.moveTo(sx(-10), 128); g.quadraticCurveTo(sx(-6), 146, sx(-12), 160); ink(1.4, 0.45); // tendon
  if (leon) {
    // collar (open, two points), button placket, chest pockets with flaps
    fillP([[-40, 142], [-8, 202], [4, 166], [-30, 128]], css(Ls > 0 ? pal.shirt.sh : pal.shirt.base)); g.beginPath(); path(g, [[-40, 142], [-8, 202], [4, 166], [-30, 128]]); ink(2.2);
    fillP([[52, 142], [20, 202], [8, 166], [42, 128]], css(Ls > 0 ? pal.shirt.base : pal.shirt.sh)); path(g, [[52, 142], [20, 202], [8, 166], [42, 128]]); ink(2.2);
    g.beginPath(); g.moveTo(6, 202); g.lineTo(6, 490); ink(1.6, 0.55); g.beginPath(); g.moveTo(16, 202); g.lineTo(16, 490); ink(1.2, 0.35);
    for (const by of [226, 262]) { g.fillStyle = css(pal.shirt.sh); g.beginPath(); g.arc(11, by, 3.2, 0, TAU); g.fill(); }
    for (const px of [-100, 50]) { g.beginPath(); rr(g, px, 196, 64, 22, 4); g.fillStyle = css(pal.shirt.base); g.fill(); ink(1.8, 0.8); g.beginPath(); g.moveTo(px + 32, 206); g.lineTo(px + 32, 214); ink(2, 0.7); }
    // plate carrier: front panel + shoulder straps + webbing rows + pouches
    const panelP = () => { g.beginPath(); g.moveTo(-142, 262); g.quadraticCurveTo(6, 238, 152, 262); g.lineTo(160, 490); g.lineTo(-150, 490); g.closePath(); };
    for (const [a, b] of [[[-128, 268], [-150, 186]], [[134, 268], [152, 186]]]) { // straps over the shoulders
      g.beginPath(); g.moveTo(a[0] - 22, a[1]); g.lineTo(b[0] - 16, b[1]); g.quadraticCurveTo(b[0] + 6, b[1] - 18, b[0] + 30, b[1] - 6); g.lineTo(a[0] + 24, a[1]); g.closePath();
      g.fillStyle = css(pal.vest.base); g.fill(); ink(2.2);
      g.beginPath(); g.moveTo(a[0] - 14, a[1] - 8); g.lineTo(b[0] - 8, b[1] + 4); ink(1.2, 0.35, css(pal.vest.rim));
    }
    panelP(); g.fillStyle = lg(g, Ls > 0 ? -150 : 160, 0, Ls > 0 ? 160 : -150, 0, [[0, pal.vest.sh], [0.25, pal.vest.sh], [0.3, pal.vest.base], [0.94, pal.vest.base], [1, pal.vest.rim]]); g.fill();
    g.save(); panelP(); g.clip();
    for (const wy of [300, 330, 360]) { g.fillStyle = css(pal.vest.sh); g.fillRect(-160, wy, 330, 12); g.fillStyle = css(pal.vest.rim, 0.25); g.fillRect(-160, wy, 330, 2); }
    for (const px of [-132, -84, 52, 100]) { g.fillStyle = css(mixv(pal.vest.base, '#000000', 0.25)); rr(g, px, 384, 42, 70, 6); g.fill(); g.beginPath(); rr(g, px, 384, 42, 70, 6); ink(1.8); g.fillStyle = css(pal.vest.sh); g.fillRect(px, 384, 42, 14); }
    g.restore(); panelP(); ink(2.8);
    // badge on the left chest of the carrier
    g.save(); g.translate(-60, 330); g.scale(0.8, 0.8); g.fillStyle = lg(g, -20, -24, 20, 26, [[0, '#fbe39a'], [0.5, pal.badge], [1, '#9a7428']]);
    g.beginPath(); g.moveTo(0, -24); g.lineTo(20, -12); g.lineTo(15, 16); g.lineTo(0, 26); g.lineTo(-15, 16); g.lineTo(-20, -12); g.closePath(); g.fill(); ink(3);
    g.fillStyle = '#9a7a2c'; g.beginPath(); g.arc(0, 0, 8, 0, TAU); g.fill(); g.restore();
    // radio on the right strap with antenna
    g.fillStyle = '#0d0e11'; rr(g, 128, 214, 30, 54, 6); g.fill(); g.beginPath(); rr(g, 128, 214, 30, 54, 6); ink(2); g.fillStyle = '#2b2e35'; g.fillRect(134, 222, 18, 3); g.fillRect(134, 230, 18, 3);
    g.fillStyle = '#0d0e11'; g.fillRect(150, 182, 5, 34);
    // shoulder patches (RPD), gold rim
    for (const [px, k] of [[-150, 1], [158, -1]]) { g.save(); g.translate(px, 252); g.rotate(0.18 * k); g.fillStyle = css(pal.shirt.sh); rr(g, -16, -22, 32, 44, 8); g.fill(); g.beginPath(); rr(g, -16, -22, 32, 44, 8); ink(2, 1, css(pal.badge)); g.fillStyle = css(pal.badge, 0.8); g.beginPath(); g.arc(0, -2, 7, 0, TAU); g.fill(); g.restore(); }
  } else {
    fillP([[-40, 142], [-6, 206], [4, 166], [-30, 128]], css(pal.shirt.rim)); path(g, [[-40, 142], [-6, 206], [4, 166], [-30, 128]]); ink(2.2);
    fillP([[52, 142], [20, 202], [8, 166], [42, 128]], css(pal.shirt.base)); path(g, [[52, 142], [20, 202], [8, 166], [42, 128]]); ink(2.2);
    g.fillStyle = css(pal.stain, 0.9); g.beginPath(); g.ellipse(74, 240, 44, 70, 0.4, 0, TAU); g.fill(); g.beginPath(); g.ellipse(30, 190, 16, 22, 0.2, 0, TAU); g.fill();
    g.beginPath(); g.moveTo(-120, 254); g.lineTo(-96, 294); g.lineTo(-112, 334); ink(2.4);
    g.beginPath(); g.moveTo(6, 206); g.lineTo(2, 490); ink(1.6, 0.6);
  }
  // cool back rim along the shoulder on the shadow side
  g.save(); shirtP(); g.clip(); g.strokeStyle = css(rimCol, 0.7); g.lineWidth = 5; g.beginPath(); g.moveTo(sx(-40), 154); g.bezierCurveTo(sx(-90), 162, sx(-146), 172, sx(-164), 210); g.stroke(); g.restore();

  const turn = o.turn ?? 1;
  if (turn < 0.5) { // back of the head
    g.fillStyle = css(pal.skin.sh); for (const ex of [-74, 82]) { g.beginPath(); g.ellipse(ex, 4, 12, 24, 0, 0, TAU); g.fill(); ink(2.2); }
    g.beginPath(); g.ellipse(4, -16, 78, 104, -0.04, 0, TAU); g.fillStyle = lg(g, -80, 0, 80, 0, [[0, pal.hair.sh], [0.55, pal.hair.sh], [0.6, pal.hair.base], [1, pal.hair.rim]]); g.fill(); ink(2.8);
    for (let i = 0; i < 7; i++) { g.beginPath(); g.moveTo(-50 + i * 17, -106); g.quadraticCurveTo(-44 + i * 16, -30, -50 + i * 17, 72); ink(1.6, 0.45); }
    g.restore(); return;
  }

  // ================= head =================
  const faceP = () => {
    g.beginPath(); g.moveTo(-70, -90);
    g.bezierCurveTo(-78, -64, -82, -36, -80, -12);   // temple -> cheekbone (widest)
    g.bezierCurveTo(-78, 14, -72, 44, -60, 70);      // long straight cheek -> jaw corner at mouth level
    g.bezierCurveTo(-52, 90, -36, 106, -18, 114);    // jaw -> chin corner
    g.bezierCurveTo(-8, 120, 22, 120, 30, 113);      // flat chin (sits right of centre: head turned slightly)
    g.bezierCurveTo(44, 104, 56, 90, 62, 68);        // far jaw corner
    g.bezierCurveTo(71, 42, 77, 10, 76, -14);        // far cheek (narrower side)
    g.bezierCurveTo(76, -42, 74, -68, 68, -90);      // far temple
    g.bezierCurveTo(40, -124, -40, -124, -70, -90); g.closePath();
  };
  // back hair mass behind the head
  g.fillStyle = css(pal.hair.sh); g.beginPath(); g.ellipse(2, -44, 88, 96, 0, 0, TAU); g.fill(); ink(2.6, 1, HL);
  // ears: eye line down to the nose tip; the near one (screen-left) is bigger, the far one half behind the cheek
  for (const [ex, k, rx, ry] of [[-82, 1, 12, 28], [77, -1, 7, 22]]) { g.fillStyle = css(Ls * k < 0 ? pal.skin.base : pal.skin.sh); g.beginPath(); g.ellipse(ex, 20, rx, ry, 0.1 * k, 0, TAU); g.fill(); ink(2.2); g.beginPath(); g.moveTo(ex + 3 * k, 4); g.quadraticCurveTo(ex - 4 * k, 18, ex + 2 * k, 36); ink(1.4, 0.6); }
  faceP(); g.fillStyle = css(pal.skin.base); g.fill();
  g.save(); faceP(); g.clip();
  const SH = css(pal.skin.sh);
  // feature lines: thin warm brown (only the outer outline stays dark)
  const FL = css(mixv(pal.skin.sh, '#2e1610', 0.6));
  const fink = (w, a = 1) => { g.strokeStyle = FL; g.globalAlpha = a; g.lineWidth = w; g.lineCap = 'round'; g.lineJoin = 'round'; g.stroke(); g.globalAlpha = 1; };
  // side plane: hard edge that follows the temple, dips at the cheekbone, hollows under it and wraps the jaw
  g.beginPath(); g.moveTo(sx(-100), -130); g.lineTo(sx(-54), -130);
  g.bezierCurveTo(sx(-50), -80, sx(-48), -40, sx(-60), -6);
  g.bezierCurveTo(sx(-50), 14, sx(-40), 40, sx(-36), 70);
  g.bezierCurveTo(sx(-32), 96, sx(-22), 114, sx(-6), 132);
  g.lineTo(sx(-100), 132); g.closePath(); g.fillStyle = SH; g.fill();
  // hollow under the cheekbone on the lit side (curved sliver)
  g.beginPath(); g.moveTo(sx(78), -4); g.quadraticCurveTo(sx(58), 12, sx(62), 52); g.quadraticCurveTo(sx(70), 30, sx(80), 26); g.closePath(); g.fillStyle = css(pal.skin.sh, 0.5); g.fill();
  g.save(); g.translate(4, 0); // features sit right of the face centre (slight head turn)
  // nose: tapering shadow down the bridge, small shadow under the tip, lit tip, philtrum groove
  g.beginPath(); g.moveTo(sx(4), -22); g.quadraticCurveTo(sx(0), 10, sx(-6), 34); g.quadraticCurveTo(sx(0), 40, sx(6), 38); g.quadraticCurveTo(sx(6), 8, sx(8), -22); g.closePath(); g.fillStyle = css(pal.skin.sh, 0.85); g.fill();
  g.fillStyle = css(pal.skin.sh, 0.6); g.beginPath(); g.ellipse(12, 48.5, 9, 2.6, 0, 0, TAU); g.fill();
  g.fillStyle = css(pal.skin.rim, 0.22); g.beginPath(); g.ellipse(14, 39, 4, 2.4, 0, 0, TAU); g.fill();
  fillP([[8, 51], [16, 51], [17, 65], [7, 65]], css(pal.skin.sh, 0.22));
  // eye sockets under the brow ridge (curved)
  g.fillStyle = css(pal.skin.sh, 0.45);
  g.beginPath(); g.moveTo(-60, -18); g.quadraticCurveTo(-36, -27, -12, -20); g.quadraticCurveTo(-9, -12, -14, -8); g.quadraticCurveTo(-36, -15, -58, -8); g.closePath(); g.fill();
  g.beginPath(); g.moveTo(24, -20); g.quadraticCurveTo(48, -27, 70, -18); g.quadraticCurveTo(70, -12, 68, -8); g.quadraticCurveTo(48, -14, 26, -10); g.closePath(); g.fill();
  // soft shadow right under the lower lip + chin light
  g.fillStyle = css(pal.skin.sh, 0.4); g.beginPath(); g.ellipse(12, 79.5, 9, 2.2, 0, 0, TAU); g.fill();
    g.restore();
  // hair cast shadow across the forehead (follows the fringe, offset down)
  if (leon) { g.save(); g.translate(5, 12); hairFront(true); g.fillStyle = SH; g.fill(); g.restore(); }
  if (pal.kind === 'zombie') {
    g.fillStyle = css('#3d3340', 0.5); g.beginPath(); g.ellipse(-26, 8, 28, 18, 0, 0, TAU); g.ellipse(38, 6, 22, 16, 0, 0, TAU); g.fill();
    g.beginPath(); g.moveTo(-50, -60); g.lineTo(-40, -40); g.lineTo(-46, -20); g.moveTo(56, 10); g.lineTo(46, 30); ink(1.4, 0.5);
    g.fillStyle = css(pal.stain, 0.85); g.beginPath(); g.ellipse(30, 104, 14, 9, 0, 0, TAU); g.ellipse(-30, 72, 6, 14, 0.4, 0, TAU); g.fill();
  }
  // warm key-light catch on the lit cheekbone + cool back rim on the shadow edge
  g.fillStyle = css(pal.skin.rim, 0.45); g.beginPath(); g.ellipse(sx(52), -2, 12, 6, 0.3, 0, TAU); g.fill();
  g.strokeStyle = css(rimCol, 0.75); g.lineWidth = 5; g.beginPath(); g.moveTo(sx(-72), -84); g.bezierCurveTo(sx(-82), -30, sx(-78), 40, sx(-66), 84); g.stroke();
  g.restore();
  // outline: thin everywhere, thickening in small steps toward the shadow side (no visible step at the chin)
  faceP(); ink(2.2); taper(faceP);
  // cheek accent under the cheekbone (brown, faint)
  g.beginPath(); g.moveTo(sx(-58), -8); g.quadraticCurveTo(sx(-50), 16, sx(-44), 34); fink(1.3, 0.45);

  g.save(); g.translate(4, 0);
  // ================= eyes: long narrow almond, lid hides the iris top and bottom =================
  const blink = clamp(o.blink || 0), gz = (o.gaze || 0) * 4.5;
  const eye = (cx, cy, w, hh, tilt, near) => {
    const op = Math.max(0.6, hh * (1 - blink));
    const x0 = cx - w / 2, x1 = cx + w / 2;
    const upper = () => { g.beginPath(); g.moveTo(x0, cy + 1 + tilt); g.bezierCurveTo(cx - w * 0.3, cy - op * 1.15, cx + w * 0.15, cy - op * 1.2, x1 + 3, cy - 1 - tilt); };
    g.save(); upper(); g.bezierCurveTo(cx + w * 0.2, cy + op * 1.0, cx - w * 0.25, cy + op * 0.95, x0, cy + 1 + tilt); g.closePath();
    g.fillStyle = pal.kind === 'zombie' ? '#cdd3c0' : '#e9e1d6'; g.fill(); g.clip();
    const ir = hh * 1.08, icx = cx + 1 + gz, icy = cy + hh * 0.12;
    if (pal.kind === 'zombie') { g.fillStyle = css(pal.eye); g.beginPath(); g.arc(icx, icy, ir, 0, TAU); g.fill(); g.fillStyle = css('#a2ad96', 0.8); g.beginPath(); g.arc(icx, icy, ir * 0.4, 0, TAU); g.fill(); }
    else {
      g.fillStyle = rg(g, icx, icy + ir * 0.35, 0, ir, [[0, mixv(pal.eye, '#ffffff', 0.35)], [0.6, pal.eye], [1, mixv(pal.eye, '#0b1420', 0.6)]]); g.beginPath(); g.arc(icx, icy, ir, 0, TAU); g.fill();
      g.beginPath(); g.arc(icx, icy, ir, 0, TAU); g.strokeStyle = css(mixv(pal.eye, '#0b1420', 0.7), 0.8); g.lineWidth = 1; g.stroke();
      g.fillStyle = '#10161f'; g.beginPath(); g.arc(icx, icy, ir * 0.38, 0, TAU); g.fill();
      g.fillStyle = 'rgba(255,255,255,0.95)'; g.beginPath(); g.arc(icx + ir * 0.3, icy - ir * 0.32, ir * 0.15, 0, TAU); g.fill();
    }
    g.fillStyle = '#d9a092'; g.beginPath(); g.ellipse(near ? x1 - 2.5 : x0 + 2.5, cy + 1.5, 2.6, 1.6, 0, 0, TAU); g.fill(); // inner corner (toward the nose)
    g.fillStyle = 'rgba(30,14,10,0.32)'; g.fillRect(cx - w, cy - hh * 2.4, w * 2, hh * 1.75); // lid shadow on the eyeball
    g.restore();
    // lid line: thin at the inner corner, thickening to a flick at the outer corner
    upper(); g.strokeStyle = LC; g.lineWidth = 1.8; g.stroke();
    g.beginPath(); g.moveTo(cx - w * 0.08, cy - op * 0.98); g.quadraticCurveTo(cx + w * 0.28, cy - op * 1.0, x1 + 3, cy - 1 - tilt); g.lineWidth = 3.6; g.stroke();
    g.beginPath(); g.moveTo(x1 + 1, cy - 1.5 - tilt); g.quadraticCurveTo(x1 + 5, cy - 1 - tilt, x1 + 8, cy - 3 - tilt); g.lineWidth = 2.2; g.stroke();
    g.beginPath(); g.moveTo(x0 + 4, cy + op * 0.9); g.quadraticCurveTo(cx, cy + op * 1.15, x1 - 1, cy + op * 0.55); fink(1.2, 0.55);   // lower lid
    g.beginPath(); g.moveTo(x0 + 6, cy + op + 5); g.quadraticCurveTo(cx - 2, cy + op + 8, x1 - 6, cy + op + 4); fink(1.0, 0.28);       // under-eye line
    if (blink < 0.6) { g.beginPath(); g.moveTo(x0 + 4, cy - op - 5); g.quadraticCurveTo(cx, cy - op - 9, x1 + 1, cy - op - 4); fink(1.4, 0.55); } // lid crease
  };
  eye(-32, -4, 38, 5.6, 1, true); eye(42, -5, 33, 5.2, -1, false);
  // ================= brows: tapered, inner ends low and angled toward the nose =================
  const br = o.brow || 0; g.fillStyle = css(pal.brow);
  g.beginPath(); g.moveTo(-10, -13 + br * 6); g.quadraticCurveTo(-13, -21, -18, -23 + br * 5); g.quadraticCurveTo(-40, -30 - br * 2, -63, -21 + br); g.quadraticCurveTo(-40, -24 - br * 2, -10, -13 + br * 6); g.closePath(); g.fill();
  g.strokeStyle = css(pal.brow, 0.5); g.lineWidth = 1; g.stroke();
  g.beginPath(); g.moveTo(22, -12 + br * 6); g.quadraticCurveTo(22, -20, 28, -22 + br * 5); g.quadraticCurveTo(50, -30 - br * 2, 71, -19); g.quadraticCurveTo(50, -23 - br * 2, 22, -12 + br * 6); g.closePath(); g.fill();
  g.strokeStyle = css(pal.brow, 0.5); g.lineWidth = 1; g.stroke();
  // ================= nose: thin brown wings, soft tip underside, small nostrils =================
  g.beginPath(); g.moveTo(sx(6), -14); g.quadraticCurveTo(sx(3), 10, sx(0), 28); fink(1.2, 0.3);
  g.beginPath(); g.moveTo(-2, 35); g.quadraticCurveTo(-7, 42, 0, 46); fink(1.8, 0.85);
  g.beginPath(); g.moveTo(4, 47); g.quadraticCurveTo(12, 50, 20, 47); fink(1.4, 0.5);
  g.beginPath(); g.moveTo(24, 39); g.quadraticCurveTo(28, 43, 22, 47); fink(1.4, 0.55);
  g.fillStyle = FL; g.globalAlpha = 0.6; g.beginPath(); g.ellipse(5, 46, 2.6, 1.2, 0.2, 0, TAU); g.ellipse(19, 46.5, 2, 1, -0.2, 0, TAU); g.fill(); g.globalAlpha = 1;
  // ================= mouth =================
  const m = clamp(o.mouth || 0);
  if (m > 0.05) {
    g.fillStyle = '#2a1214'; g.beginPath(); g.moveTo(-8, 70); g.quadraticCurveTo(12, 65, 32, 69); g.quadraticCurveTo(14, 72 + m * 18, -8, 70); g.fill(); fink(1.8, 0.9);
    g.fillStyle = pal.kind === 'zombie' ? '#c9c2a8' : '#ece6dc'; g.beginPath(); g.moveTo(-2, 70); g.quadraticCurveTo(12, 67, 26, 70); g.lineTo(26, 72); g.quadraticCurveTo(12, 70, -2, 72); g.fill();
    g.fillStyle = css(pal.lip, 0.5); g.beginPath(); g.moveTo(-2, 73 + m * 10); g.quadraticCurveTo(12, 80 + m * 14, 26, 73 + m * 9); g.quadraticCurveTo(12, 76 + m * 12, -2, 73 + m * 10); g.fill();
  } else {
    g.fillStyle = css(mixv(pal.lip, pal.skin.sh, 0.5), 0.75); g.beginPath(); g.moveTo(-6, 71); g.quadraticCurveTo(4, 66, 10, 67); g.quadraticCurveTo(14, 66, 18, 66); g.quadraticCurveTo(26, 67, 30, 71); g.quadraticCurveTo(12, 70, -6, 71); g.fill(); // upper lip
    g.fillStyle = css(pal.lip, 0.55); g.beginPath(); g.moveTo(-4, 72); g.quadraticCurveTo(12, 80, 28, 72); g.quadraticCurveTo(12, 74, -4, 72); g.fill();                                         // lower lip
    g.fillStyle = css(pal.skin.rim, 0.35); g.beginPath(); g.ellipse(13, 75, 6, 1.4, 0, 0, TAU); g.fill();
    g.beginPath(); g.moveTo(-9, 72.5); g.quadraticCurveTo(2, 69.5, 12, 70.5); g.quadraticCurveTo(22, 69.5, 33, 72.5); g.strokeStyle = '#3a1c18'; g.globalAlpha = 0.85; g.lineWidth = 2; g.lineCap = 'round'; g.stroke(); g.globalAlpha = 1;
    g.beginPath(); g.moveTo(-9, 72.5); g.lineTo(-11, 74.5); g.moveTo(33, 72.5); g.lineTo(35, 74); fink(1.2, 0.5);
  }

  g.restore();
  // ================= hair (front) =================
  function hairFront(pathOnly) {
    g.beginPath();
    if (leon) {
      // dome from the left side up over the crown to a side part at screen-right, down the right side over the ear
      g.moveTo(-86, 40); g.bezierCurveTo(-96, -24, -96, -112, -30, -140); g.bezierCurveTo(4, -150, 30, -146, 40, -138);
      g.bezierCurveTo(70, -128, 92, -96, 90, -50); g.bezierCurveTo(90, -30, 88, -16, 84, -6); g.quadraticCurveTo(78, -34, 72, -72);
      // hairline raised on the part side, then long curved locks sweeping down-left, each tip bending toward the near side
      g.bezierCurveTo(60, -92, 36, -90, 18, -78);
      g.bezierCurveTo(8, -66, 0, -46, -6, -28);   g.bezierCurveTo(-8, -34, -11, -38, -14, -40);  // short lock to the brow
      g.bezierCurveTo(-24, -24, -34, -6, -46, 18); g.bezierCurveTo(-46, 0, -48, -14, -50, -24); // long lock across the outer near eye
      g.bezierCurveTo(-54, -4, -58, 22, -66, 46);  g.bezierCurveTo(-66, 26, -68, 12, -70, 4);    // lock to the cheek
      g.bezierCurveTo(-74, 22, -76, 40, -80, 58);  g.bezierCurveTo(-82, 50, -84, 44, -86, 40);   // side lock over the near ear
    } else {
      g.moveTo(-80, 24); g.bezierCurveTo(-98, -64, -58, -138, 4, -136); g.bezierCurveTo(62, -134, 88, -98, 78, -58);
      g.lineTo(66, -70); g.lineTo(58, -54); g.lineTo(42, -74); g.lineTo(28, -58); g.lineTo(10, -76); g.lineTo(-8, -60);
      g.bezierCurveTo(-30, -58, -48, -40, -56, -18); g.lineTo(-64, 8); g.lineTo(-72, -6);
    }
    g.closePath();
  }
  hairFront(); g.fillStyle = css(pal.hair.base); g.fill();
  g.save(); hairFront(); g.clip();
  // hard shadow side of the hair mass + under-layer near the face
  g.fillStyle = css(pal.hair.sh);
  if (Ls > 0) { g.beginPath(); g.moveTo(-110, -140); g.quadraticCurveTo(-56, -90, -50, 60); g.lineTo(-110, 60); g.closePath(); g.fill(); }
  else { g.beginPath(); g.moveTo(110, -140); g.quadraticCurveTo(70, -90, 66, 60); g.lineTo(110, 60); g.closePath(); g.fill(); }
  // highlight band: tapered strokes that follow the sweep from the part
  g.fillStyle = css(pal.hair.rim, 0.75);
  const band = (x0, y0, c1x, c1y, x1, y1, w) => { g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo(c1x, c1y - w, x1, y1); g.quadraticCurveTo(c1x, c1y + w * 0.4, x0, y0); g.fill(); };
  if (leon) { band(30, -132, -10, -112, -52, -56, 8); band(18, -120, -8, -96, -30, -44, 5); band(48, -126, 66, -104, 74, -66, 5); }
  // cool back rim on the outer shadow edge of the hair
  g.strokeStyle = css(rimCol, 0.6); g.lineWidth = 5; g.beginPath(); if (Ls > 0) { g.moveTo(-90, 20); g.bezierCurveTo(-98, -40, -90, -110, -40, -136); } else { g.moveTo(88, 10); g.bezierCurveTo(92, -40, 84, -110, 40, -136); } g.stroke();
  g.restore();
  hairFront(); ink(2.6); taper(hairFront);
  // strands: tapered leaf shapes (thick in the middle, pointed at both ends), never even-width scratches
  const leaf = (A, B, C, w, col) => {
    const dx = C[0] - A[0], dy = C[1] - A[1], L = Math.hypot(dx, dy) || 1, nx = -dy / L * w, ny = dx / L * w;
    g.beginPath(); g.moveTo(A[0], A[1]); g.quadraticCurveTo(B[0] + nx, B[1] + ny, C[0], C[1]); g.quadraticCurveTo(B[0] - nx, B[1] - ny, A[0], A[1]); g.fillStyle = col; g.fill();
  };
  if (leon) {
    g.save(); hairFront(); g.clip();
    const DK = css(pal.hair.sh), GAP = css(mixv(pal.hair.sh, '#000000', 0.55));
    // darker under-strands inside the fringe
    leaf([-20, -96], [-30, -44], [-42, 10], 5, DK); leaf([-48, -84], [-60, -20], [-64, 40], 5, DK); leaf([4, -104], [-4, -70], [-8, -32], 3.5, DK);
    // extra soft highlight streaks (two-tone)
    leaf([22, -128], [-6, -104], [-34, -64], 3, css(pal.hair.rim, 0.45)); leaf([-14, -132], [-44, -108], [-64, -60], 3, css(pal.hair.rim, 0.35));
    // strand gaps: dark tapered lines from each lock notch back up toward the part, and a few inside the locks
    [[[-14, -40], [-6, -96], [28, -136], 1.6], [[-50, -24], [-44, -92], [6, -140], 1.8], [[-70, 4], [-80, -76], [-34, -138], 1.8],
     [[38, -134], [64, -116], [80, -60], 1.4], [[20, -116], [6, -90], [-2, -52], 1.2], [[-4, -122], [-26, -72], [-36, -4], 1.3],
     [[-30, -126], [-56, -72], [-60, 26], 1.3], [[52, -122], [62, -102], [66, -78], 1.1]].forEach(([A, B, C, w]) => leaf(A, B, C, w, GAP));
    g.restore();
  } else {
    [[[-22, -122], [-44, -70], [-52, -10]], [[22, -126], [16, -94], [12, -72]], [[-52, -112], [-74, -54], [-70, 0]]]
      .forEach(([a, b, c]) => { g.beginPath(); g.moveTo(a[0], a[1]); g.quadraticCurveTo(b[0], b[1], c[0], c[1]); ink(1.5, 0.55, HL); });
  }
  g.restore();
}
