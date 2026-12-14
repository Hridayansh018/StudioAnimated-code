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
  // side plane: temple down past the cheekbone notch to the chin (hard edge)
  fillP([[sx(-100), -130], [sx(-52), -130], [sx(-50), -52], [sx(-60), -12], [sx(-48), 28], [sx(-36), 82], [sx(-16), 130], [sx(-100), 130]], SH);
  // cheekbone hollow on the lit side: small hard sliver
  fillP([[sx(60), 4], [sx(74), 0], [sx(72), 48], [sx(60), 32]], css(pal.skin.sh, 0.55));
  g.save(); g.translate(4, 0); // features sit right of the face centre (slight head turn)
  // nose plane (shadow side of the bridge) + under-nose + philtrum
  fillP([[sx(4), -24], [sx(-4), 26], [sx(0), 40], [sx(12), 42], [sx(8), 0]], SH);
  g.fillStyle = SH; g.beginPath(); g.ellipse(12, 47, 14, 4, 0, 0, TAU); g.fill();
  // under the brow ridge / eye sockets (lighter)
  fillP([[-58, -22], [-12, -26], [-10, -10], [-30, -14], [-56, -8]], css(pal.skin.sh, 0.5));
  fillP([[24, -26], [66, -22], [66, -8], [46, -12], [24, -10]], css(pal.skin.sh, 0.45));
  // under the lower lip, chin dimple plane
  g.fillStyle = css(pal.skin.sh, 0.75); g.beginPath(); g.ellipse(10, 88, 13, 4, 0, 0, TAU); g.fill();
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
  // outline: thin everywhere, heavier on the shadow side
  faceP(); ink(2.2); shadowSide(() => { faceP(); ink(4.2); });
  // jaw / cheek accent lines
  g.beginPath(); g.moveTo(sx(-58), -8); g.quadraticCurveTo(sx(-50), 16, sx(-44), 34); ink(1.4, 0.45);

  g.save(); g.translate(4, 0);
  // ================= eyes (hooded almond) =================
  const blink = clamp(o.blink || 0), gz = (o.gaze || 0) * 4.5;
  const eye = (cx, cy, w, hh, tilt) => {
    const op = Math.max(0.6, hh * (1 - blink));
    const upper = () => { g.beginPath(); g.moveTo(cx - w / 2, cy + 1 + tilt); g.bezierCurveTo(cx - w / 4, cy - op, cx + w / 4, cy - op * 1.05, cx + w / 2 + 3, cy - 1 - tilt); };
    g.save(); upper(); g.bezierCurveTo(cx + w / 4, cy + op * 0.95, cx - w / 4, cy + op * 0.95, cx - w / 2, cy + 1 + tilt); g.closePath();
    g.fillStyle = pal.kind === 'zombie' ? '#cdd3c0' : '#ece6dc'; g.fill(); g.clip();
    const ir = hh * 1.15, icx = cx + gz, icy = cy + hh * 0.35; // iris sits low, its top hidden under the lid
    if (pal.kind === 'zombie') { g.fillStyle = css(pal.eye); g.beginPath(); g.arc(icx, icy, ir, 0, TAU); g.fill(); g.fillStyle = css('#a2ad96', 0.8); g.beginPath(); g.arc(icx, icy, ir * 0.4, 0, TAU); g.fill(); }
    else {
      g.fillStyle = rg(g, icx, icy + 2, 0, ir, [[0, mixv(pal.eye, '#ffffff', 0.3)], [0.65, pal.eye], [1, mixv(pal.eye, '#0b1420', 0.55)]]); g.beginPath(); g.arc(icx, icy, ir, 0, TAU); g.fill();
      g.fillStyle = '#10161f'; g.beginPath(); g.arc(icx, icy, ir * 0.42, 0, TAU); g.fill();
      g.fillStyle = '#ffffff'; g.beginPath(); g.arc(icx + ir * 0.32, icy - ir * 0.3, ir * 0.2, 0, TAU); g.fill();
    }
    g.fillStyle = 'rgba(20,12,10,0.35)'; g.fillRect(cx - w, cy - hh * 2.2, w * 2, hh * 1.7); // lid shadow on the eyeball
    g.restore();
    upper(); g.strokeStyle = LC; g.lineWidth = 4.4; g.stroke();
    g.beginPath(); g.moveTo(cx + w / 2 + 3, cy - 1 - tilt); g.lineTo(cx + w / 2 + 7, cy + 2 - tilt); ink(2.4); // outer flick
    g.beginPath(); g.moveTo(cx - w / 2 + 5, cy + op * 0.8); g.quadraticCurveTo(cx, cy + op * 1.05, cx + w / 2 - 2, cy + op * 0.6); ink(1.3, 0.5);
    if (blink < 0.6) { g.beginPath(); g.moveTo(cx - w / 2 + 3, cy - op - 6); g.quadraticCurveTo(cx + 2, cy - op - 10, cx + w / 2 + 2, cy - op - 5); ink(1.6, 0.6); } // lid crease (hooded)
  };
  eye(-32, -4, 34, 7.2, 1); eye(42, -5, 30, 6.6, -1);
  // ================= brows: thick, low, close to the eyes =================
  const br = o.brow || 0; g.fillStyle = css(pal.brow);
  g.beginPath(); g.moveTo(-60, -22 + br * 1); g.quadraticCurveTo(-38, -32 - br * 2, -10, -20 + br * 6); g.lineTo(-11, -12 + br * 6); g.quadraticCurveTo(-36, -23 - br * 2, -58, -15 + br * 1); g.closePath(); g.fill();
  g.beginPath(); g.moveTo(22, -20 + br * 6); g.quadraticCurveTo(46, -33 - br * 2, 68, -22); g.lineTo(67, -16); g.quadraticCurveTo(46, -25 - br * 2, 22, -12 + br * 6); g.closePath(); g.fill();
  // ================= nose =================
  g.beginPath(); g.moveTo(sx(4), -18); g.quadraticCurveTo(sx(2), 10, sx(-2), 30); ink(1.8, 0.65);
  g.beginPath(); g.moveTo(-4, 34); g.quadraticCurveTo(-6, 42, 2, 44); ink(2.4, 0.9);      // left nostril wing
  g.beginPath(); g.moveTo(6, 46); g.quadraticCurveTo(12, 48, 18, 46); ink(1.8, 0.45);      // tip underside (soft)
  g.beginPath(); g.moveTo(24, 38); g.quadraticCurveTo(27, 42, 23, 45); ink(1.6, 0.45);       // right wing
  // ================= mouth =================
  const m = clamp(o.mouth || 0);
  if (m > 0.05) {
    g.fillStyle = '#2a1214'; g.beginPath(); g.moveTo(-8, 70); g.quadraticCurveTo(12, 65, 32, 69); g.quadraticCurveTo(14, 72 + m * 18, -8, 70); g.fill(); ink(2.2);
    g.fillStyle = pal.kind === 'zombie' ? '#c9c2a8' : '#ece6dc'; g.beginPath(); g.moveTo(-2, 70); g.quadraticCurveTo(12, 67, 26, 70); g.lineTo(26, 72); g.quadraticCurveTo(12, 70, -2, 72); g.fill();
  } else {
    g.fillStyle = css(pal.lip, 0.6); g.beginPath(); g.moveTo(-6, 71); g.quadraticCurveTo(12, 80, 30, 70); g.quadraticCurveTo(12, 74, -6, 71); g.fill();
    g.fillStyle = css(mixv(pal.lip, pal.skin.sh, 0.5), 0.7); g.beginPath(); g.moveTo(-8, 70); g.quadraticCurveTo(2, 64, 10, 66); g.quadraticCurveTo(18, 64, 30, 69); g.quadraticCurveTo(12, 70, -8, 70); g.fill(); // upper lip
    g.beginPath(); g.moveTo(-10, 70); g.lineTo(-13, 72); g.moveTo(32, 69); g.lineTo(35, 71); ink(1.4, 0.6); // mouth corners
    g.beginPath(); g.moveTo(-10, 70); g.quadraticCurveTo(0, 67, 10, 69); g.quadraticCurveTo(20, 67, 32, 69); ink(2.4, 0.9);
    g.beginPath(); g.moveTo(2, 81); g.quadraticCurveTo(12, 83, 22, 81); ink(1.3, 0.45);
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
      g.bezierCurveTo(8, -66, 0, -46, -6, -28);   g.bezierCurveTo(-8, -38, -12, -44, -16, -48);  // short lock to the brow
      g.bezierCurveTo(-24, -30, -34, -10, -46, 18); g.bezierCurveTo(-46, 0, -48, -14, -50, -24); // long lock across the outer near eye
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
  hairFront(); ink(2.6); shadowSide(() => { hairFront(); ink(4); });
  // strand lines following the flow (from the part, sweeping down-left)
  if (leon) [[[-16, -48], [-6, -100], [28, -136]], [[-50, -24], [-44, -92], [6, -140]], [[-70, 4], [-80, -76], [-34, -138]]] // lock separations run back up to the part
    .forEach(([a, b, c]) => { g.beginPath(); g.moveTo(a[0], a[1]); g.quadraticCurveTo(b[0], b[1], c[0], c[1]); ink(2.2, 0.85, HL); });
  const st = leon ? [[[38, -134], [64, -116], [80, -60]], [[24, -112], [8, -88], [0, -50]], [[-4, -120], [-26, -70], [-38, 0]], [[-30, -124], [-56, -70], [-60, 30]], [[52, -120], [62, -100], [66, -76]]]
    : [[[-22, -122], [-44, -70], [-52, -10]], [[22, -126], [16, -94], [12, -72]], [[-52, -112], [-74, -54], [-70, 0]]];
  st.forEach(([a, b, c]) => { g.beginPath(); g.moveTo(a[0], a[1]); g.quadraticCurveTo(b[0], b[1], c[0], c[1]); ink(1.5, 0.55, HL); });
  g.restore();
}
