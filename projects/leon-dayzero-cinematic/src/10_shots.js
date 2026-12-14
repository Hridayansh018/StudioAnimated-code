'use strict';
// The 11 shots. Every image moves (push, pan or parallax); one dominant light per scene.
const C = B.cues;
function plate(w, h, fn) { const c = mk(w * SC, h * SC), x = c.getContext('2d'); x.scale(SC, SC); fn(x); return c; }
const putPlate = (g, p, x = 0, y = 0) => g.drawImage(p, x, y, p.width / SC, p.height / SC);
const NIGHT = '#0a1222';
const blinkAt = (t, times) => times.reduce((b, t0) => Math.max(b, 1 - Math.abs(t - t0) / 0.08), 0);

// ---------- shared street plate (shots 6 and 9) ----------
let _street = null;
function streetPlate() {
  if (_street) return _street;
  _street = plate(2700, 1300, g => {
    vgrad(g, 0, 0, 2700, 800, [[0, '#060a14'], [1, '#121a2c']]);
    for (let i = 0; i < 16; i++) { const x = i * 180 + hash(i, 5) * 60, h = 520 + hash(i, 6) * 260; g.fillStyle = '#0c1220'; g.fillRect(x, 780 - h, 170, h); for (let k = 0; k < 10; k++) if (hash(i * 31 + k, 7) > 0.8) { g.fillStyle = '#c9974f'; g.fillRect(x + 20 + (k % 3) * 46, 780 - h + 40 + Math.floor(k / 3) * 70, 24, 34); } }
    haze(g, 380, 760, '#1c2740', 0.6);
    storefronts(g, -30, 800, 4);
    g.fillStyle = '#1a1e28'; g.fillRect(0, 800, 2700, 44); g.fillStyle = '#2a303d'; g.fillRect(0, 840, 2700, 8);
    vgrad(g, 0, 848, 2700, 452, [[0, '#13161d'], [1, '#0a0c11']]);
    g.fillStyle = '#5d5641'; for (let x = 0; x < 2700; x += 200) g.fillRect(x, 1040, 110, 8);
    // wet reflections of the lit windows
    g.globalAlpha = 0.18; for (let i = 0; i < 40; i++) { g.fillStyle = hash(i, 9) > 0.5 ? '#c9974f' : '#5f7aa8'; g.fillRect(hash(i, 8) * 2700, 870 + hash(i, 10) * 200, 6 + hash(i, 11) * 10, 40 + hash(i, 12) * 90); } g.globalAlpha = 1;
    // litter
    g.fillStyle = '#c9c2ad'; for (let i = 0; i < 9; i++) { g.save(); g.translate(hash(i, 13) * 2600, 870 + hash(i, 14) * 300); g.rotate(hash(i, 15) * 3); g.fillRect(-14, -9, 28, 18); g.restore(); }
  });
  return _street;
}

// ================= 1 · highway in the rain =================
shot('highway', 0, C.s2, () => ({
  sky: plate(2400, 1300, g => {
    vgrad(g, 0, 0, 2400, 900, [[0, '#050810'], [0.6, '#111a2e'], [1, '#1c2741']]);
    glow(g, 1600, 220, 260, '#9fb6d8', 0.35); g.fillStyle = '#d9e3f2'; g.beginPath(); g.arc(1600, 220, 34, 0, TAU); g.fill();
    for (let i = 0; i < 6; i++) { g.fillStyle = css('#0d1424', 0.75); g.beginPath(); g.ellipse(200 + i * 420, 160 + hash(i, 2) * 160, 360, 50, 0, 0, TAU); g.fill(); }
    ridge(g, 700, 260, 11, '#151d31', 0, 2400, 0.0028);
    ridge(g, 780, 150, 12, '#0f1526', 0, 2400, 0.004);
    forest(g, -20, 2420, 830, 60, 130, '#0a0f1c', 3, 22);
  }),
}), (g, lt, t, S) => {
  g.save(); cam(g, 1180 + lt * 14, 600, 1 + lt * 0.012);
  putPlate(g, S.sky, 0, 0);
  vgrad(g, 0, 820, 2400, 120, [[0, '#161a22'], [1, '#0e1117']]);
  g.fillStyle = '#6a6146'; for (let x = 0; x < 2400; x += 170) g.fillRect(x, 872, 90, 5);
  const cx = kf(lt, [[0.5, -120], [5.5, 2700]], x => x);
  jeepSide(g, cx, 900, 0.62, { t: lt });
  glow(g, cx + 140, 930, 160, '#fff1c8', 0.25);
  // foreground guard rail (parallax)
  const off = -lt * 90;
  g.fillStyle = '#05070c'; g.fillRect(-200, 960, 2800, 600);
  for (let x = -200 + (off % 260); x < 2700; x += 260) { g.fillStyle = '#1b202b'; g.fillRect(x, 950, 22, 160); }
  g.fillStyle = lg(g, 0, 950, 0, 1000, [[0, '#8996b2'], [0.2, '#3b4356'], [1, '#1b202b']]); g.fillRect(-200, 950, 2800, 46);
  g.restore();
  rain(g, lt, 320, 11, '#a9c0e6', 0.32, 0.16, 2000, 50);
  vignette(g, 0.55);
  stamp(g, 'SEPT 29 · 1998', 560, 320, t - C.stamp_date, { size: 70 });
});

// ================= 2 · Leon at the wheel =================
shot('driving', C.s2, C.s3, null, (g, lt, t) => {
  g.fillStyle = '#070b14'; g.fillRect(0, 0, W, H);
  const pass = lt * 900;
  for (let k = 0; k < 6; k++) { const x = W + 300 - ((pass + k * 520) % (W + 900)), y = 300 + hash(k, 4) * 260; glow(g, x, y, 170, k % 3 ? '#ffb45e' : '#d8e6ff', 0.45); }
  rain(g, lt, 70, 5, '#9fb3d6', 0.22, -0.55, 220, 26);
  const z = 1 + lt * 0.008; g.save(); cam(g, 960 - lt * 6, 540, z);
  litLayer(g, c => bust(c, 860, 470, 1.55, gradePal(LEON, NIGHT, 0.18), { L: 1, gaze: 0.5, blink: blinkAt(lt, [2.3, 4.9]), brow: 0.1 }), c => {
    const bx = W + 400 - ((pass + 140) % (W + 900));
    c.fillStyle = lg(c, bx - 260, 0, bx + 260, 0, [[0, '#ffb45e', 0], [0.5, '#ffb45e', 0.32], [1, '#ffb45e', 0]]); c.fillRect(0, 0, W, H);
    c.fillStyle = rg(c, 1500, 1100, 0, 700, [[0, '#3fd0c8', 0.32], [1, '#3fd0c8', 0]]); c.fillRect(0, 0, W, H);
  });
  g.restore();
  // car interior frame: roof liner, A-pillar, door, steering wheel
  g.fillStyle = '#05070b'; g.fillRect(0, 0, W, 70);
  poly(g, [[1600, 0], [W, 0], [W, H], [1760, H]], '#06080d'); g.fillStyle = '#1b2230'; g.fillRect(1600, 0, 4, 70);
  vgrad(g, 0, 900, W, 180, [[0, '#0d1017'], [1, '#05070b']]); g.fillStyle = '#2b3446'; g.fillRect(0, 900, 1680, 4);
  g.strokeStyle = '#0a0b0e'; g.lineWidth = 30; g.beginPath(); g.ellipse(1460, 1080, 280, 170, 0, Math.PI, TAU); g.stroke();
  g.strokeStyle = '#2a3140'; g.lineWidth = 4; g.beginPath(); g.ellipse(1460, 1080, 294, 184, 0, Math.PI * 1.1, Math.PI * 1.6); g.stroke();
  glow(g, 1500, 1060, 260, '#3fd0c8', 0.25);
  vignette(g, 0.5);
}, { in: { type: 'dissolve', dur: 0.4 } });

// ================= 3 · the badge, still in its box =================
shot('badge', C.s3, C.s4, () => ({
  seat: plate(2200, 1300, g => {
    vgrad(g, 0, 0, 2200, 1300, [[0, '#24272f'], [1, '#14161b']]);
    g.strokeStyle = 'rgba(0,0,0,0.45)'; g.lineWidth = 6; for (let i = 0; i < 5; i++) { g.beginPath(); g.moveTo(0, 160 + i * 260); g.quadraticCurveTo(1100, 120 + i * 260, 2200, 170 + i * 260); g.stroke(); }
    g.setLineDash([10, 12]); g.strokeStyle = 'rgba(255,255,255,0.08)'; g.lineWidth = 2; for (let i = 0; i < 5; i++) { g.beginPath(); g.moveTo(0, 176 + i * 260); g.quadraticCurveTo(1100, 136 + i * 260, 2200, 186 + i * 260); g.stroke(); } g.setLineDash([]);
  }),
}), (g, lt, t, S) => {
  g.save(); cam(g, 1100, 650, 1 + lt * 0.022, -0.05 + lt * 0.004);
  putPlate(g, S.seat, 0, 0);
  badgeBox(g, 1100, 700, 1.05);
  g.restore();
  // streetlight bands sliding over everything
  g.save(); g.globalCompositeOperation = 'lighter';
  for (let k = 0; k < 2; k++) { const x = ((lt * 700 + k * 1300) % 2600) - 400; g.fillStyle = lg(g, x - 220, 0, x + 220, 0, [[0, '#ffb45e', 0], [0.5, '#ffb45e', 0.14], [1, '#ffb45e', 0]]); g.beginPath(); g.moveTo(x - 400, 0); g.lineTo(x + 100, 0); g.lineTo(x + 500, H); g.lineTo(x, H); g.fill(); }
  g.restore();
  vignette(g, 0.6);
  stamp(g, 'ROOKIE', 1440, 300, t - C.stamp_rookie, { size: 96, rot: -0.2 });
});

// ================= 4 · the mountain road =================
shot('mountain', C.s4, C.s5, () => {
  const road = catmull([[-100, 1250], [380, 1060], [820, 1010], [620, 930], [420, 870], [820, 820], [1300, 800], [1700, 830], [2100, 870]], false, 14);
  const len = [0]; for (let i = 1; i < road.length; i++) len.push(len[i - 1] + Math.hypot(road[i][0] - road[i - 1][0], road[i][1] - road[i - 1][1]));
  return {
    road, len,
    bg: plate(2700, 1400, g => {
      vgrad(g, 0, 0, 2700, 900, [[0, '#04070f'], [1, '#131c31']]);
      for (let i = 0; i < 90; i++) { g.fillStyle = css('#dfe6f5', 0.3 + hash(i, 1) * 0.5); g.fillRect(hash(i, 2) * 2700, hash(i, 3) * 420, 2, 2); }
      ridge(g, 640, 300, 21, '#121a2c', 0, 2700, 0.0022);
      // the city in the valley
      glow(g, 2050, 840, 560, '#ff9a3c', 0.28);
      for (let i = 0; i < 520; i++) { const a = hash(i, 4) * TAU, r = Math.sqrt(hash(i, 5)); const x = 2050 + Math.cos(a) * r * 560, y = 850 + Math.sin(a) * r * 70; g.fillStyle = ['#ffd08a', '#f4f1ff', '#ffb35c', '#ffe2a8'][i % 4]; g.fillRect(x, y, 2 + hash(i, 6) * 3, 2 + hash(i, 7) * 2); }
      ridge(g, 760, 200, 22, '#0d1424', 0, 1700, 0.003);
      forest(g, -20, 1650, 900, 50, 120, '#0a0f1c', 8, 20);
      g.lineCap = 'round'; g.lineJoin = 'round';
      g.strokeStyle = '#2a2f3a'; g.lineWidth = 40; path(g, road, false); g.stroke();
      g.strokeStyle = '#4b4635'; g.lineWidth = 3; g.setLineDash([24, 26]); path(g, road, false); g.stroke(); g.setLineDash([]);
      forest(g, -40, 900, 1320, 140, 260, '#05080f', 9, 34);
    }),
  };
}, (g, lt, t, S) => {
  g.save(); cam(g, lerp(1020, 1420, E.io2(lt / 6)), 700, 1.0);
  putPlate(g, S.bg, 0, 0);
  const total = S.len[S.len.length - 1], d = lerp(0.04, 0.78, lt / 6) * total;
  let i = S.len.findIndex(v => v >= d); if (i < 1) i = 1;
  const a = S.road[i - 1], b = S.road[i], k = (d - S.len[i - 1]) / (S.len[i] - S.len[i - 1] || 1);
  carTop(g, lerp(a[0], b[0], k), lerp(a[1], b[1], k) - 6, Math.atan2(b[1] - a[1], b[0] - a[0]), 1.1);
  g.restore();
  vignette(g, 0.55);
  locTag(g, 'RACCOON CITY', 'ARKLAY MOUNTAINS · MIDWEST, USA', 1440, 190, t - C.tag_city, { out: 4.5 });
}, { in: { type: 'dissolve', dur: 0.5 } });

// ================= 5 · welcome sign =================
shot('sign', C.s5, C.s6, () => ({
  bg: plate(2200, 1300, g => {
    vgrad(g, 0, 0, 2200, 1300, [[0, '#050810'], [1, '#141c2e']]);
    ridge(g, 760, 140, 31, '#0f1626', 0, 2200, 0.004);
    forest(g, -20, 2220, 900, 120, 280, '#090e1a', 12, 30);
    vgrad(g, 0, 900, 2200, 400, [[0, '#0b0f18'], [1, '#06080d']]);
  }),
}), (g, lt, t, S) => {
  g.save(); cam(g, 1100, 640, 1 + lt * 0.014);
  putPlate(g, S.bg, 0, 0);
  const lx = kf(lt, [[0.2, -300], [2.6, 1150, E.out3]]);
  const lit = Math.exp(-Math.pow((lx - 1100) / 700, 2));
  welcomeSign(g, 1100, 820, 1);
  // darkness over the sign until the headlights find it
  g.fillStyle = css('#04060b', 0.72 - 0.6 * lit); g.fillRect(650, 450, 900, 700);
  g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = rg(g, lx, 640, 0, 620, [[0, '#fff1c8', 0.28], [1, '#fff1c8', 0]]); g.fillRect(0, 0, 2200, 1300); g.restore();
  // foreground grass tufts
  g.fillStyle = '#04060b'; for (let i = 0; i < 60; i++) { const x = 300 + i * 30 + hash(i, 3) * 20, h = 50 + hash(i, 4) * 90; g.beginPath(); g.moveTo(x - 8, 1160); g.quadraticCurveTo(x + hash(i, 5) * 20 - 10, 1160 - h, x + 6, 1160 - h - 10); g.lineTo(x + 8, 1160); g.fill(); }
  pen(g, [[1100 - 12, 820 - 76], [1100 + 140, 820 - 70]], seg(t, C.strike, C.strike + 0.32), '#e2242b', 10);
  pen(g, ellipsePts(1100 + 2, 820 - 74, 210, 44), seg(t, C.strike + 0.55, C.strike + 1.3), '#e2242b', 8);
  g.restore();
  vignette(g, 0.6);
});

// ================= 6 · the empty main street =================
shot('street', C.s6, C.s7, () => ({ st: streetPlate() }), (g, lt, t, S) => {
  const lx = kf(lt, [[0.9, 620], [6.6, 1300]], x => x), walking = lt > 0.9 && lt < 6.6;
  const cx = lerp(900, 1240, E.io2(clamp(lt / 7)));
  g.save(); cam(g, cx, 600, 1.0);
  putPlate(g, S.st, 0, 0);
  const fl = n1(on2(lt) * 3, 4) > 0.75 ? 0.35 : 1;
  streetlight(g, 1780, 840, 560, 1, fl);
  actor(g, 1860, 850, 270, mixPose(standPose(), shamblePose(0.15), 0.4), gradePal(ZOMB, NIGHT, 0.35), -1, { flip: 1 });
  jeepSide(g, 420, 960, 0.85, { t: 0 });
  const ph = walking ? on2(lt) * 0 + (lx - 620) / 270 : 0;
  actor(g, lx, 970, 300, walking ? walkPose(ph) : standPose(), gradePal(LEON, NIGHT, 0.28), 1, { item1: lt > 4 ? 'flashlight' : null });
  if (lt > 4) { const ang = 1.2; cone(g, lx + 30, 970 - 165, -0.06, 0.12, 900, '#eef3ff', 0.25 * seg(lt, 4, 4.4)); }
  haze(g, 760, 1000, '#1d2944', 0.25);
  g.restore();
  // foreground parallax: hydrant + post
  const fx = 1700 - (cx - 900) * 1.7;
  g.fillStyle = '#05070b'; g.fillRect(fx, 0, 46, H); rr(g, fx - 300, 900, 70, 120, 16); g.fill();
  vignette(g, 0.6);
}, { in: { type: 'dip', dur: 0.6, color: '#000' } });

// ================= 7 · "Sir? Are you hurt?" =================
shot('ask', C.s7, C.s8, null, (g, lt, t) => {
  vgrad(g, 0, 0, W, H, [[0, '#0a1020'], [1, '#04060b']]);
  for (let i = 0; i < 26; i++) { const x = hash(i, 3) * W, y = 200 + hash(i, 4) * 600, r = 30 + hash(i, 5) * 70; g.fillStyle = rg(g, x, y, 0, r, [[0, i % 3 ? '#e3a85a' : '#8fb0e8', 0.22], [0.8, i % 3 ? '#e3a85a' : '#8fb0e8', 0.12], [1, '#000', 0]]); g.fillRect(x - r, y - r, r * 2, r * 2); }
  const talking = t > C.bubble && t < C.bubble + 1.3;
  const mouth = talking ? [0.1, 0.5, 0.25, 0.55][Math.floor(on2(t) * 12) % 4] : 0;
  g.save(); cam(g, 960, 540, 1 + lt * 0.016);
  litLayer(g, c => bust(c, 760, 450, 1.5, gradePal(LEON, NIGHT, 0.22), { L: 1, gaze: 0.8, brow: -0.35, mouth, blink: blinkAt(lt, [0.6, 3.6]) }), c => {
    c.fillStyle = lg(c, 500, 0, 1100, 0, [[0, '#cfe0ff', 0], [1, '#cfe0ff', 0.28]]); c.fillRect(0, 0, W, H);
  });
  g.restore();
  // his torch, low right, beam off to the right
  cone(g, 1300, 980, -0.3, 0.16, 1200, '#eef3ff', 0.35);
  g.save(); g.translate(1300, 980); g.rotate(-0.3); g.fillStyle = '#111216'; rr(g, -160, -26, 170, 52, 12); g.fill(); g.fillStyle = '#dfe6f3'; g.fillRect(4, -28, 10, 56); g.restore();
  glow(g, 1312, 976, 90, '#eef3ff', 0.7);
  vignette(g, 0.55);
  bubble(g, ['Sir?', 'Are you hurt?'], 1360, 250, 1000, 470, t - C.bubble, { size: 40 });
});

// ================= 8 · he turns =================
shot('reveal', C.s8, C.s9, null, (g, lt, t) => {
  vgrad(g, 0, 0, W, H, [[0, '#120f10'], [1, '#050507']]);
  cone(g, 1000, -80, Math.PI / 2, 0.5, 1300, '#ffcf86', 0.3);
  const after = t >= C.reveal, z = after ? lerp(1.04, 1.2, E.out3(seg(t, C.reveal, C.reveal + 0.14))) : 1 + lt * 0.04;
  const [kx, ky] = kick(t, C.reveal, 24, 0.5);
  g.save(); g.translate(kx, ky); cam(g, 1000, 520, z);
  bust(g, 1000 + n1(lt * 0.8, 3) * 6, 470, 1.5, gradePal(ZOMB, '#1a1006', 0.12), { flip: -1, L: -1, turn: after ? 1 : 0, mouth: after ? 0.7 : 0, brow: -0.5, gaze: -0.3 });
  g.restore();
  cone(g, -120, 700, -0.12, 0.2, 1500, '#eef3ff', 0.22);
  vignette(g, 0.6);
  if (after) {
    const f = 1 - seg(t, C.reveal, C.reveal + 0.6);
    g.fillStyle = css('#b3141b', 0.42 * f); g.fillRect(0, 0, W, H);
    if (t < C.reveal + 0.05) { g.fillStyle = 'rgba(255,255,255,0.7)'; g.fillRect(0, 0, W, H); }
  }
  stamp(g, 'NOT OKAY', 1460, 250, t - C.stamp_not, { size: 92, rot: -0.12 });
});

// ================= 9 · first shots fired =================
shot('fire', C.s9, C.s10, () => ({ st: streetPlate() }), (g, lt, t, S) => {
  const shots = [C.shot1, C.shot2, C.shot3];
  let kx = 0, ky = 0; shots.forEach((s, i) => { const [a, b] = kick(t, s, 16, 0.3, i + 2); kx += a; ky += b; });
  g.save(); g.translate(kx, ky); cam(g, 1180 + lt * 8, 700, 1.32);
  putPlate(g, S.st, 0, 0);
  streetlight(g, 1780, 840, 560, 1, 1);
  // more shapes in the dark
  const more = seg(t, C.shot3 + 0.3, C.shot3 + 1.4);
  if (more > 0) { g.globalAlpha = more; actor(g, 1960, 850, 250, shamblePose(lt * 0.4), gradePal(ZOMB, '#05070c', 0.65), 1, { flip: -1 }); actor(g, 2140, 845, 240, shamblePose(lt * 0.4 + 0.5), gradePal(ZOMB, '#05070c', 0.7), 1, { flip: -1 }); g.globalAlpha = 1; }
  // the infected man keeps coming, jerking at each hit
  const hit = shots.reduce((m, s) => Math.max(m, t > s ? Math.max(0, 1 - (t - s) / 0.3) : 0), 0);
  const zx = lerp(1620, 1330, clamp(lt / 6.5)) + hit * 18;
  const zp = shamblePose(lt * 0.42); zp.lean -= hit * 0.35; zp.head -= hit * 0.3;
  actor(g, zx, 960, 320, zp, gradePal(ZOMB, '#2a1a08', 0.15), 1, { flip: -1 });
  // Leon aims
  const k = E.out3(seg(t, C.s9 + 0.15, C.s9 + 0.75)), recoil = shots.reduce((m, s) => Math.max(m, t > s ? Math.max(0, 1 - (t - s) / 0.18) : 0), 0);
  const p = aimPose(k); p.ua1 -= recoil * 0.22; p.ua2 -= recoil * 0.2;
  const info = actor(g, 900, 980, 340, p, gradePal(LEON, NIGHT, 0.22), 1, { item1: 'pistol' });
  shots.forEach(s => { if (t >= s && t < s + 0.07) { glow(g, info.tip[0] + 10, info.tip[1], 200, '#ffd36a', 1); g.fillStyle = '#fff4c6'; g.beginPath(); for (let i = 0; i < 10; i++) { const r = i % 2 ? 14 : 48, a = i * Math.PI / 5; g.lineTo(info.tip[0] + 18 + Math.cos(a) * r, info.tip[1] + Math.sin(a) * r * 0.6); } g.fill(); } });
  g.restore();
  shots.forEach(s => { if (t >= s && t < s + 0.1) { g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = 'rgba(255,190,90,0.16)'; g.fillRect(0, 0, W, H); g.restore(); } });
  vignette(g, 0.6);
});

// ================= 10 · run for the station =================
shot('run', C.s10, C.s11, () => ({
  bg: plate(3200, 1300, g => {
    vgrad(g, 0, 0, 3200, 900, [[0, '#07080f'], [0.7, '#1d1420'], [1, '#3a1d16']]);
    glow(g, 400, 820, 700, '#ff6a24', 0.32);
    for (let i = 0; i < 22; i++) { const x = i * 150 + hash(i, 2) * 50, h = 300 + hash(i, 3) * 380; g.fillStyle = '#0d0d15'; g.fillRect(x, 830 - h, 140, h); for (let k = 0; k < 8; k++) if (hash(i * 13 + k, 4) > 0.78) { g.fillStyle = '#d99a4e'; g.fillRect(x + 18 + (k % 3) * 40, 830 - h + 30 + Math.floor(k / 3) * 64, 20, 30); } }
    haze(g, 520, 840, '#2a1c26', 0.5);
    g.fillStyle = '#1e2230'; g.fillRect(2000, 720, 1200, 120);
    policeStation(g, 2500, 760, 0.8, 1);
    g.fillStyle = '#17171e'; g.fillRect(0, 830, 3200, 50);
    vgrad(g, 0, 880, 3200, 420, [[0, '#121217'], [1, '#08080b']]);
    g.fillStyle = '#5d5641'; for (let x = 0; x < 3200; x += 210) g.fillRect(x, 1060, 110, 8);
  }),
}), (g, lt, t, S) => {
  const lx = 520 + lt * 270, cx = lerp(1150, 1820, E.io2(clamp(lt / 6)));
  g.save(); cam(g, cx, 700, 0.78);
  putPlate(g, S.bg, 0, 0);
  // wrecked car on fire
  g.save(); g.translate(330, 975); g.rotate(-0.08); g.fillStyle = '#131418'; rr(g, -170, -90, 340, 90, 14); g.fill(); g.fillRect(-90, -140, 160, 60); g.restore();
  fire(g, 330, 920, 240, 220, lt, 2); fire(g, 130, 900, 160, 150, lt + 0.3, 5);
  actor(g, 120 + lt * 60, 990, 260, shamblePose(lt * 0.5), gradePal(ZOMB, '#05070c', 0.6), -1, { flip: 1 });
  actor(g, 20 + lt * 55, 1000, 250, shamblePose(lt * 0.5 + 0.4), gradePal(ZOMB, '#05070c', 0.65), -1, { flip: 1 });
  actor(g, lx, 1010, 280, runPose(on2(lt) * 1.55), gradePal(LEON, '#1a0c06', 0.18), -1, { item1: 'pistol' });
  g.restore();
  vignette(g, 0.55);
  locTag(g, 'RACCOON POLICE DEPT.', 'DOWNTOWN · 11:48 P.M.', 1430, 190, t - C.tag_rpd, { out: 4.2 });
});

// ================= 11 · chapter card =================
shot('card', C.s11, B.duration, null, (g, lt) => chapterCard(g, 'CHAPTER I', 'Day Zero', lt), { in: { type: 'dip', dur: 0.6, color: '#000' } });
