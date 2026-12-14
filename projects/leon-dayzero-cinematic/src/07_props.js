'use strict';
// Props and set pieces, all flat shapes + gradients.

// mountain ridge silhouette from x0..x1, base at y, peaks up to amp
function ridge(g, y, amp, seed, fill, x0 = -300, x1 = W + 300, freq = 0.004) {
  g.beginPath(); g.moveTo(x0, H + 400);
  for (let x = x0; x <= x1; x += 14) { const h = (n1(x * freq, seed) * 0.6 + n1(x * freq * 3.1, seed + 3) * 0.28 + n1(x * freq * 9, seed + 7) * 0.08) * amp; g.lineTo(x, y - Math.abs(h) - amp * 0.15); }
  g.lineTo(x1, H + 400); g.closePath(); g.fillStyle = fill; g.fill();
}
function pine(g, x, y, h, col, seed = 0) {
  const w = h * (0.34 + hash(seed, 3) * 0.1); g.fillStyle = col; g.beginPath(); g.moveTo(x, y - h);
  const tiers = 4; for (let i = 1; i <= tiers; i++) { const yy = y - h + h * i / tiers * 0.92, ww = w * (0.35 + 0.65 * i / tiers); g.lineTo(x + ww / 2, yy); g.lineTo(x + ww * 0.22, yy - h * 0.04); }
  for (let i = tiers; i >= 1; i--) { const yy = y - h + h * i / tiers * 0.92, ww = w * (0.35 + 0.65 * i / tiers); g.lineTo(x - ww * 0.22, yy - h * 0.04); g.lineTo(x - ww / 2, yy); }
  g.closePath(); g.fill(); g.fillRect(x - h * 0.02, y - h * 0.1, h * 0.04, h * 0.1);
}
function forest(g, x0, x1, y, hmin, hmax, col, seed, gap = 26) {
  for (let x = x0, i = 0; x < x1; i++) { const h = lerp(hmin, hmax, hash(i, seed)); pine(g, x, y + hash(i, seed + 1) * 12, h, col, i + seed); x += gap * (0.6 + hash(i, seed + 2) * 0.8); }
}

// ---------- jeep (side view, facing right). (x, y) = ground under the middle; s = scale (1 => 380 px long)
function jeepSide(g, x, y, s, o = {}) {
  const body = o.body || '#262a31', rim = o.rim || '#6c7a92', t = o.t || 0;
  g.save(); g.translate(x, y); g.scale(s, s);
  // shadow
  g.fillStyle = 'rgba(0,0,0,0.45)'; g.beginPath(); g.ellipse(0, 0, 200, 14, 0, 0, TAU); g.fill();
  // lower body
  g.fillStyle = lg(g, 0, -150, 0, -30, [[0, body], [0.7, body], [1, '#14161a']]);
  g.beginPath(); g.moveTo(-190, -40); g.lineTo(-192, -112); g.lineTo(-60, -118); g.lineTo(-40, -186); g.lineTo(70, -186); g.lineTo(110, -122); g.lineTo(186, -116); g.lineTo(192, -60); g.lineTo(190, -40); g.closePath(); g.fill();
  // windows
  g.fillStyle = o.win || '#3d4c63'; g.beginPath(); g.moveTo(-50, -122); g.lineTo(-34, -176); g.lineTo(10, -176); g.lineTo(10, -122); g.closePath(); g.fill();
  g.beginPath(); g.moveTo(20, -122); g.lineTo(20, -176); g.lineTo(64, -176); g.lineTo(98, -122); g.closePath(); g.fill();
  g.fillStyle = 'rgba(255,255,255,0.12)'; g.beginPath(); g.moveTo(26, -170); g.lineTo(40, -170); g.lineTo(30, -128); g.lineTo(22, -128); g.fill();
  // rim light along the roof and hood
  g.strokeStyle = rim; g.lineWidth = 4; g.beginPath(); g.moveTo(-40, -186); g.lineTo(70, -186); g.lineTo(110, -122); g.lineTo(186, -116); g.stroke();
  // door line, handle, bumper, spare tyre
  g.strokeStyle = 'rgba(0,0,0,0.5)'; g.lineWidth = 3; g.beginPath(); g.moveTo(14, -118); g.lineTo(14, -48); g.moveTo(-62, -118); g.lineTo(-62, -48); g.stroke();
  g.fillStyle = '#121316'; g.fillRect(-200, -60, 24, 22); g.fillRect(176, -64, 30, 24);
  g.beginPath(); g.ellipse(-204, -100, 14, 40, 0, 0, TAU); g.fill();
  // wheels
  for (const wx of [-118, 120]) {
    g.save(); g.translate(wx, -36); g.fillStyle = '#0c0d0f'; g.beginPath(); g.arc(0, 0, 40, 0, TAU); g.fill();
    g.fillStyle = '#4a4f59'; g.beginPath(); g.arc(0, 0, 18, 0, TAU); g.fill();
    g.rotate(t * 14); g.fillStyle = '#2a2d33'; for (let k = 0; k < 5; k++) { g.rotate(TAU / 5); g.fillRect(-3, 6, 6, 9); } g.restore();
  }
  // lights
  g.fillStyle = '#fff5d6'; g.beginPath(); g.ellipse(188, -98, 7, 12, 0, 0, TAU); g.fill();
  g.fillStyle = '#c3231f'; g.fillRect(-195, -110, 8, 20);
  g.restore();
  if (o.lights !== false) {
    cone(g, x + 190 * s, y - 98 * s, 0.06, 0.16, 900 * s, '#fff1c8', 0.42);
    glow(g, x + 190 * s, y - 98 * s, 90 * s, '#fff1c8', 0.9);
    glow(g, x - 192 * s, y - 100 * s, 50 * s, '#ff2a1a', 0.5);
  }
}
// tiny top view (mountain road), pointing along angle a
function carTop(g, x, y, a, s = 1) {
  g.save(); g.translate(x, y); g.rotate(a);
  cone(g, 14 * s, -5 * s, 0, 0.22, 260 * s, '#fff1c8', 0.4); cone(g, 14 * s, 5 * s, 0, 0.22, 260 * s, '#fff1c8', 0.4);
  g.fillStyle = '#1d2026'; rr(g, -16 * s, -9 * s, 32 * s, 18 * s, 4 * s); g.fill();
  g.fillStyle = '#3b475c'; g.fillRect(-4 * s, -7 * s, 12 * s, 14 * s);
  g.restore(); glow(g, x, y, 40 * s, '#fff1c8', 0.35);
}

// ---------- the badge in its box (top-down) ----------
function badgeBox(g, x, y, s) {
  g.save(); g.translate(x, y); g.scale(s, s);
  g.fillStyle = 'rgba(0,0,0,0.5)'; rr(g, -250, -170, 520, 380, 26); g.fill();
  // lid (open, above) and tray
  g.fillStyle = lg(g, 0, -420, 0, -170, [[0, '#132036'], [1, '#1d2d4a']]); rr(g, -260, -420, 520, 250, 22); g.fill();
  g.fillStyle = '#2d4470'; rr(g, -240, -400, 480, 210, 16); g.fill();
  g.font = `700 26px ${F.serif}`; g.fillStyle = '#d9b14c'; g.textAlign = 'center'; g.fillText('RACCOON POLICE DEPARTMENT', 0, -292);
  g.fillStyle = lg(g, 0, -180, 0, 200, [[0, '#1a2a46'], [1, '#101a2c']]); rr(g, -260, -180, 520, 380, 22); g.fill();
  g.fillStyle = '#22355a'; rr(g, -230, -150, 460, 320, 16); g.fill();
  g.fillStyle = 'rgba(0,0,0,0.35)'; g.beginPath(); g.ellipse(0, 10, 150, 130, 0, 0, TAU); g.fill();
  // shield badge
  g.save(); g.translate(0, -6);
  const sh = (k) => { g.beginPath(); g.moveTo(0, -130 * k); g.bezierCurveTo(60 * k, -110 * k, 90 * k, -120 * k, 112 * k, -96 * k); g.bezierCurveTo(118 * k, 10 * k, 80 * k, 90 * k, 0, 140 * k); g.bezierCurveTo(-80 * k, 90 * k, -118 * k, 10 * k, -112 * k, -96 * k); g.bezierCurveTo(-90 * k, -120 * k, -60 * k, -110 * k, 0, -130 * k); g.closePath(); };
  sh(1); g.fillStyle = lg(g, -110, -130, 110, 140, [[0, '#fbe39a'], [0.35, '#d9b14c'], [0.6, '#a9822f'], [0.8, '#e8c56a'], [1, '#8d6a22']]); g.fill();
  sh(0.86); g.strokeStyle = '#7b5c1c'; g.lineWidth = 4; g.stroke();
  g.fillStyle = '#1d2d4a'; g.beginPath(); g.arc(0, 4, 56, 0, TAU); g.fill();
  g.fillStyle = '#e6c56a'; g.beginPath(); for (let i = 0; i < 10; i++) { const r = i % 2 ? 18 : 42, a = -Math.PI / 2 + i * Math.PI / 5; g.lineTo(Math.cos(a) * r, 4 + Math.sin(a) * r); } g.closePath(); g.fill();
  g.fillStyle = '#7b5c1c'; rr(g, -78, -104, 156, 34, 8); g.fill(); g.fillStyle = '#fbe9b0'; g.font = `800 24px ${F.sans}`; g.fillText('R.P.D.', 0, -79);
  g.fillStyle = '#7b5c1c'; rr(g, -60, 70, 120, 30, 8); g.fill(); g.fillStyle = '#fbe9b0'; g.font = `800 20px ${F.sans}`; g.fillText('OFFICER', 0, 92);
  g.restore();
  // name plate
  g.fillStyle = lg(g, 0, 130, 0, 170, [[0, '#e7c86f'], [1, '#9a7428']]); rr(g, -110, 128, 220, 42, 6); g.fill();
  g.fillStyle = '#2a1f0e'; g.font = `800 26px ${F.sans}`; g.fillText('L. S. KENNEDY', 0, 158);
  // specular streak
  g.globalCompositeOperation = 'lighter'; g.fillStyle = 'rgba(255,240,200,0.18)'; g.beginPath(); g.moveTo(-90, -120); g.lineTo(-40, -120); g.lineTo(60, 120); g.lineTo(10, 120); g.fill();
  g.restore();
}

// ---------- roadside welcome sign ----------
function welcomeSign(g, x, y, s) {
  g.save(); g.translate(x, y); g.scale(s, s);
  g.fillStyle = '#2a211a'; g.fillRect(-300, -40, 26, 340); g.fillRect(274, -40, 26, 340);
  g.fillStyle = 'rgba(0,0,0,0.5)'; rr(g, -380, -322, 776, 330, 18); g.fill();
  g.fillStyle = '#e8dcc2'; rr(g, -390, -330, 780, 330, 18); g.fill();
  g.fillStyle = '#2f5a3e'; rr(g, -372, -312, 744, 294, 12); g.fill();
  g.strokeStyle = '#e8dcc2'; g.lineWidth = 5; rr(g, -356, -296, 712, 262, 8); g.stroke();
  g.fillStyle = '#efe6cf'; g.textAlign = 'center'; g.textBaseline = 'alphabetic';
  g.font = `600 34px ${F.serif}`; g.fillText('WELCOME TO', 0, -236);
  g.font = `700 86px ${F.slab}`; g.fillText('RACCOON CITY', 0, -146);
  g.fillStyle = 'rgba(239,230,207,0.6)'; g.fillRect(-250, -118, 500, 3);
  g.fillStyle = '#efe6cf'; g.font = `700 38px ${F.sans}`; g.fillText('POP.  100,000', 0, -62);
  g.restore();
}

// ---------- streetlight ----------
function streetlight(g, x, y, h, on = 1, flick = 1) {
  g.fillStyle = '#15181e'; g.fillRect(x - 6, y - h, 12, h); g.fillRect(x - 6, y - h, 80, 9);
  g.fillStyle = '#1d2129'; rr(g, x + 44, y - h - 4, 62, 20, 8); g.fill();
  if (on > 0) {
    const a = on * flick;
    g.fillStyle = css('#ffe3a8', a); g.fillRect(x + 50, y - h + 14, 50, 5);
    cone(g, x + 75, y - h + 16, Math.PI / 2, 0.42, h * 1.05, '#ffcf86', 0.42 * a);
    glow(g, x + 75, y - h + 16, 120, '#ffcf86', 0.8 * a);
    g.fillStyle = css('#ffcf86', 0.18 * a); g.beginPath(); g.ellipse(x + 75, y, h * 0.42, h * 0.06, 0, 0, TAU); g.fill();
  }
}

// ---------- storefront row (flat elevation), drawn once into a plate ----------
function storefronts(g, x0, y, seed) {
  const shops = [['DINER', '#7a2f2a'], ['HARDWARE', '#3d4d3a'], ['PHARMACY', '#2f4a63'], ['BOOKS', '#5a4630'], ['TAILOR', '#4b3b52'], ['GUNS', '#3a3a3a'], ['BAKERY', '#6b4a2a']];
  let x = x0;
  shops.forEach(([name, col], i) => {
    const w = 300 + hash(i, seed) * 120, h = 420 + hash(i, seed + 1) * 160;
    g.fillStyle = css(mixv(col, '#0b0f18', 0.55)); g.fillRect(x, y - h, w, h);
    g.fillStyle = css(mixv(col, '#0b0f18', 0.35)); g.fillRect(x, y - h, w, 16);
    // upper windows
    for (let k = 0; k < 3; k++) { const wx = x + 30 + k * (w - 60) / 3, lit = hash(i * 7 + k, seed + 5) > 0.72; g.fillStyle = lit ? '#e3b467' : '#141a26'; g.fillRect(wx, y - h + 50, (w - 60) / 3 - 24, 90); if (lit) glow(g, wx + 30, y - h + 95, 90, '#e3b467', 0.35); }
    // awning + sign
    g.fillStyle = css(mixv(col, '#000000', 0.2)); g.beginPath(); g.moveTo(x + 10, y - 250); g.lineTo(x + w - 10, y - 250); g.lineTo(x + w + 6, y - 200); g.lineTo(x - 6, y - 200); g.fill();
    g.fillStyle = '#e8dcc2'; g.font = `800 30px ${F.sans}`; g.textAlign = 'center'; g.fillText(name, x + w / 2, y - 214);
    // shop window (dark, some glass sheen)
    g.fillStyle = '#0f141d'; g.fillRect(x + 24, y - 190, w - 120, 150); g.fillStyle = 'rgba(160,190,230,0.08)'; g.beginPath(); g.moveTo(x + 40, y - 190); g.lineTo(x + 90, y - 190); g.lineTo(x + 50, y - 40); g.lineTo(x + 24, y - 40); g.fill();
    g.fillStyle = '#0a0d13'; g.fillRect(x + w - 86, y - 200, 62, 200);
    x += w + 6;
  });
  return x;
}

// ---------- police station (neo-classical front, windows lit) ----------
function policeStation(g, x, y, s, lit = 1) {
  g.save(); g.translate(x, y); g.scale(s, s);
  g.fillStyle = '#1b2030'; g.fillRect(-420, -360, 840, 360);
  g.fillStyle = '#232a3d'; g.beginPath(); g.moveTo(-250, -360); g.lineTo(0, -470); g.lineTo(250, -360); g.closePath(); g.fill();
  g.fillStyle = '#2b3349'; g.fillRect(-260, -360, 520, 20);
  for (let i = 0; i < 6; i++) { const cx = -200 + i * 80; g.fillStyle = '#2e374e'; g.fillRect(cx - 14, -340, 28, 260); g.fillStyle = '#3d4865'; g.fillRect(cx + 4, -340, 6, 260); }
  g.fillStyle = '#262e43'; g.fillRect(-280, -80, 560, 24); g.fillRect(-310, -56, 620, 26); g.fillRect(-340, -30, 680, 30);
  // windows
  const win = (wx, wy, on) => { g.fillStyle = on ? '#f0c06c' : '#121725'; g.fillRect(wx, wy, 34, 56); if (on) glow(g, wx + 17, wy + 28, 70, '#f0c06c', 0.45 * lit); };
  for (let r = 0; r < 2; r++) for (let c = 0; c < 3; c++) { win(-400 + c * 50, -320 + r * 110, (r + c) % 2 === 0); win(260 + c * 50, -320 + r * 110, (r + c) % 3 !== 1); }
  g.fillStyle = '#f0c06c'; g.fillRect(-40, -200, 80, 120); glow(g, 0, -150, 160, '#f0c06c', 0.6 * lit);
  // flagpole
  g.fillStyle = '#10131b'; g.fillRect(-470, -560, 8, 560); g.fillStyle = '#1e2840'; g.fillRect(-462, -556, 60, 36);
  g.restore();
}

// ---------- fire (flat flame tongues, animated on twos) ----------
function fire(g, x, y, w, h, t, seed = 1) {
  const tt = on2(t);
  glow(g, x, y - h * 0.4, w * 1.8, '#ff7a2a', 0.55);
  const layer = (sc, col, off) => {
    g.fillStyle = col; g.beginPath(); g.moveTo(x - w / 2 * sc, y);
    const n = 7; for (let i = 0; i <= n; i++) {
      const fx = x - w / 2 * sc + w * sc * i / n, fh = h * sc * (0.45 + 0.55 * Math.sin(Math.PI * i / n)) * (0.75 + 0.35 * n1(tt * 6 + i * 1.7, seed + off));
      g.lineTo(fx - w * sc / n * 0.3, y - fh * 0.55); g.lineTo(fx, y - fh);
    }
    g.lineTo(x + w / 2 * sc, y); g.closePath(); g.fill();
  };
  layer(1, '#c2481c', 0); layer(0.72, '#f08a2a', 3); layer(0.42, '#ffd36a', 6);
}
