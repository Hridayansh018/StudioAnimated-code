'use strict';
// ================= cast: one object per character, built from cast/CAST_BIBLE.md (character rules C1-C12) =================
// Each character = pal (every colour, named) + hairBack/hairFront (drawn on the face kit's 3D head) + torso (close-up bust).
// The full body (07_body.js) reads pal.jacket / pants / boots / skin / patch, so one palette serves bust and body.
// ELI NAVARRO (original): rookie deputy of a small mountain town. Warm tan skin, dark brown eyes, black textured crop
// pushed up and slightly to his right, short faded sides, light stubble, an old scar through his left brow.
// Olive field jacket with a turned-up collar, grey tee, a round town patch (pine + star) on the shoulder.

const ELI = {
  name: 'Eli Navarro',
  pal: {
    skin: { base: '#c48d68', mid: '#a9714f', sh: '#8c5a43', rim: '#f2cfae' },
    hair: { base: '#2b2425', sh: '#151112', hi: '#8c8596', gap: '#0c090a' },
    brow: '#1f1819', eye: '#7a4826', lip: '#a3604f', line: '#150e0f', fl: '#4a2418', white: '#ece4d8',
    scar: { side: 1 }, rimLight: '#9fc2ff',
    jacket: { base: '#3b4636', sh: '#232a20', rim: '#7d9480' }, tee: { base: '#40444c', sh: '#272a30' }, patch: { side: 'L', base: '#b89a4a', sh: '#7d6830', mark: '#2a3a2c' },
    pants: { base: '#2c3038', sh: '#1a1d22' }, boots: { base: '#5a3f2c', sh: '#36251a' },
  },
};

ELI.hairline = ph => { const a = Math.abs(ph);
  return a < 0.9 ? -96 + 30 * (a / 0.9) ** 2 : a < 1.32 ? -66 + 68 * ((a - 0.9) / 0.42) : a < 1.75 ? 2 - 24 * ((a - 1.32) / 0.43) : -22 + 94 * Math.sin(Math.PI / 2 * Math.min(1, (a - 1.75) / (Math.PI - 1.75))); };
ELI.torso = function (g, H) {
  const p = H.pal, sd = H.sig, t = 6 * H.sy;
  const body = [[-58 + t, 166], [-140, 186], [-200, 222], [-222, 300], [-228, 460], [228, 460], [222, 300], [200, 222], [140, 186], [58 + t, 166]];
  spath(g, body); g.fillStyle = css(p.jacket.base); g.fill();
  g.save(); spath(g, body); g.clip();
  path(g, [[sd * 300, 150], [sd * 120, 180], [sd * 96, 300], [sd * 110, 470], [sd * 300, 470]]); g.fillStyle = css(p.jacket.sh); g.fill(); // shadow side of the chest
  path(g, [[-34 + t, 178], [t, 250], [34 + t, 178]]); g.fillStyle = css(p.tee.base); g.fill();                                              // tee in the open collar
  g.beginPath(); g.moveTo(t, 250); g.lineTo(t * 0.5, 470); H.ink(2.2);                                                                          // zip
  for (const s of [-1, 1]) { g.beginPath(); g.moveTo(s * 110, 300); g.quadraticCurveTo(s * 130, 360, s * 118, 440); H.fink(1.4, 0.35); }      // fold lines
  g.strokeStyle = css(p.jacket.rim, 0.75); g.lineWidth = 6; g.beginPath(); g.moveTo(sd * 70, 168); g.bezierCurveTo(sd * 130, 180, sd * 190, 205, sd * 214, 250); g.stroke(); // rim on the far shoulder
  g.restore(); spath(g, body); H.ink(2.8);
  // round town patch on his LEFT shoulder (screen right when he faces camera): pine and star (original emblem)
  { const px = (p.patch.side === 'L' ? 1 : -1) * 172 + t, py = 262; g.fillStyle = css(p.patch.base); g.beginPath(); g.arc(px, py, 26, 0, TAU); g.fill(); H.ink(2);
    g.fillStyle = css(p.patch.mark); path(g, [[px, py - 16], [px - 10, py + 6], [px - 4, py + 6], [px - 4, py + 14], [px + 4, py + 14], [px + 4, py + 6], [px + 10, py + 6]]); g.fill();
    g.fillStyle = '#efe3c0'; g.beginPath(); g.arc(px + 14, py - 12, 3, 0, TAU); g.fill(); }
  H.neck();
  // turned-up collar flaps wrap the neck
  for (const s of [-1, 1]) {
    const f = [[s * 66 + t, 172], [s * 58 + t, 132], [s * 34 + t, 146], [s * 9 + t, 244], [s * 46 + t, 206]];
    path(g, f); g.fillStyle = css(s === sd ? p.jacket.sh : p.jacket.base); g.fill(); H.ink(2.4);
    g.beginPath(); g.moveTo(s * 56 + t, 140); g.lineTo(s * 40 + t, 180); H.fink(1.2, 0.4);
  }
  // radio mic clipped to the lit-side collar
  { const mx = -sd * 52 + t, my = 214; g.fillStyle = '#18191c'; rr(g, mx - 9, my - 14, 18, 28, 5); g.fill(); H.ink(1.6); g.fillStyle = 'rgba(200,210,230,0.5)'; g.fillRect(mx - 5, my - 8, 2, 14); }
};

// hair grows out from the skull; the top has volume, the sides are short
const ELI_grow = y => y > -70 ? 3 : 3 + 15 * Math.pow(clamp((-y - 70) / 86), 1.3);
// the top of the hair also rises (dome), not only widens
const ELI_top = (H, side, y) => { const q = H.sil(side, y, ELI_grow(y)); return [q[0], q[1] - ELI_grow(y) * 0.55 * clamp((-y - 96) / 60)]; };
const ELI_apex = H => { const c = H.sec(-156)[2], q = H.P(0, -156, c); return [q[0], q[1] - 18]; };
ELI.hairBack = function (g, H) {
  const p = H.pal, Lp = [], Rp = [];
  for (let y = 30; y >= -156; y -= 8) { Lp.push(ELI_top(H, -1, y)); Rp.push(ELI_top(H, 1, y)); }
  const hb = [...Lp, ELI_apex(H), ...Rp.reverse()]; spath(g, hb); g.fillStyle = css(p.hair.sh); g.fill(); spath(g, hb, false); H.ink(2.6);   // open: no chord across the back
};
ELI.hairFront = function (g, H) {
  const p = H.pal, sd = H.sig, A = H.Av, sil = H.sil; // Av: points clamp to the visible edge
  // hairline (local angle, height), from his right sideburn to his left
  const HL = [[-1.3, 2], [-1.33, -16], [-1.26, -44], [-1.05, -70], [-0.72, -86], [-0.36, -93], [0, -96], [0.3, -95], [0.62, -89], [0.95, -77], [1.2, -54], [1.31, -18], [1.3, 2]];
  const line = HL.map(([ph, y]) => A(ph, y, 1.5));
  const side = s => { // outer edge of the hair on one side, from the sideburn up to the temple
    const w = H.sec(-26)[0], c = H.sec(-26)[2];
    // same 4 points on both routes, blended by how much the ear faces camera: the outline morphs, it never switches
    const v = H.sstep(-0.32, -0.02, -s * H.sy + 0.3 * H.cy), mix = (a, b) => [lerp(b[0], a[0], v), lerp(b[1], a[1], v)];
    const ear = [A(s * 1.36, -20, 1), H.P(s * (w + 5), -27, c - 4), H.P(s * (w + 6), -30, c - 26), sil(s, -40, 3)];
    const edge = [A(s * 1.36, -20, 1), sil(s, -26, 3), sil(s, -33, 3), sil(s, -40, 3)];
    return ear.map((q, i) => mix(q, edge[i]));
  };
  const top = []; for (let y = -48; y >= -156; y -= 8) top.push(y);
  const mass = [...line, ...side(1), ...top.map(y => ELI_top(H, 1, y)), ELI_apex(H), ...top.slice().reverse().map(y => ELI_top(H, -1, y)), ...side(-1).reverse()];
  // short hair behind the visible ear (shows as the head turns)
  for (const s of [-1, 1]) if (s * H.yaw < -0.02 && Math.abs(H.yaw) < 1.1) { // only on the side turning toward camera; fades in with the turn
    g.globalAlpha = H.sstep(0.02, 0.25, -s * H.yaw) * (1 - H.sstep(0.75, 1.05, Math.abs(H.yaw)));
    const c = H.sec(0)[2], w = H.sec(0)[0], back = [-30, -10, 10, 30].map(y => H.P(s * (w + 2), y, c - 28)), out = [30, 10, -10, -30].map(y => sil(s, y, 3));
    path(g, [...back, ...out]); g.fillStyle = css(p.hair.sh, 0.9); g.fill(); g.globalAlpha = 1;
  }
  // cast shadow of the hair on the forehead
  g.save(); H.headPath(); g.clip(); path(g, [...line.map(q => [q[0], q[1] + 9]), [400, -400], [-400, -400]]); g.fillStyle = css(p.skin.sh, 0.75); g.fill(); g.restore();
  // the mass, its shadow side, strands and highlight streaks
  spath(g, mass); g.fillStyle = css(p.hair.base); g.fill();
  g.save(); spath(g, mass); g.clip();
  const cx = H.N(0)[0]; path(g, [[cx + sd * 18, -400], [cx + sd * 40, 40], [sd * 400, 40], [sd * 400, -400]]); g.fillStyle = css(p.hair.sh); g.fill();
  for (let k = 0; k < 11; k++) {
    if (Math.cos(-1.15 + k * 0.23 + H.yaw) < 0.1) continue;
    const ph = -1.15 + k * 0.23, r = HL.reduce((a, q) => Math.abs(q[0] - ph) < Math.abs(a[0] - ph) ? q : a), a0 = A(ph, r[1] - 3, 2), a1 = A(ph * 0.92 - 0.12, -122, 14), a2 = A(ph * 0.7 - 0.2, -150, 22);
    strand(g, a0, a1, a2, 6, css(p.hair.gap, 0.85));
  }
  // sliding highlight band across the crown: one smooth zig-zag band, only where it faces camera
  { const top = [], bot = [];
    for (let k = 0; k <= 18; k++) { const ph = -1.05 + k * (2.1 / 18); if (Math.cos(ph + H.yaw) < 0.15) continue; top.push(A(ph, -124, 17)); bot.push(A(ph, k % 2 ? -104 : -113, 16)); }
    if (top.length > 2) { path(g, [...top, ...bot.reverse()]); g.fillStyle = css(p.hair.hi, 0.5); g.fill(); } }
  g.restore();
  // ink: the outer edge always; the front hairline only while it faces camera (seen from behind it would be a chord across the hair)
  const n0 = line.length + 4, n1 = mass.length - 4;                       // [hairline][side R x4][top ... apex ... top][side L x4]
  spath(g, mass.slice(n0 - 1, n1 + 1), false); H.ink(3);
  const hlA = 1 - H.sstep(0.85, 1.3, Math.abs(H.yaw));
  if (hlA > 0) { g.globalAlpha = hlA; spath(g, [...mass.slice(n1), ...mass.slice(0, n0)], false); H.ink(3); g.globalAlpha = 1; }
  // chunky clumps swept up and to his right (on the crown, over the mass), each one inked on both edges
  for (let k = 0; k < 9; k++) {
    if (Math.cos(-1.0 + k * 0.25 + H.yaw) < -0.35) continue;
    const ph = -1.0 + k * 0.25, b = A(ph, -138, 18), h = 34 + 22 * hash(k, 41), lean = -24 - 16 * hash(k, 42) + ph * 8, w = 40;
    const tip = [b[0] + lean, b[1] - h], mL = [b[0] + lean * 0.35 - 10, b[1] - h * 0.5], mR = [b[0] + lean * 0.3 + 12, b[1] - h * 0.46];
    path(g, [[b[0] - w / 2, b[1] + 10], mL, tip, mR, [b[0] + w / 2, b[1] + 10]]); g.fillStyle = css(k % 3 === 1 ? p.hair.sh : p.hair.base); g.fill();
    spath(g, [[b[0] - w / 2, b[1] + 10], mL, tip, mR, [b[0] + w / 2, b[1] + 10]], false); H.ink(2.3);
  }
  // chunky fringe locks falling over the forehead, alternating tone, inked both sides
  [[-0.66, -86, -64, -38, 22], [-0.4, -93, -44, -50, 24], [-0.13, -97, -18, -56, 22], [0.16, -96, 10, -58, 20], [0.46, -90, 38, -54, 18]].forEach(([ph, y0, tx, ty, w], i) => {
    const a0 = A(ph, y0, 3), tip = H.S(tx, ty, 4), mL = H.S(tx * 0.75 - w * 0.4, (y0 + ty) / 2, 6), mR = H.S(tx * 0.75 + w * 0.45, (y0 + ty) / 2 - 3, 6);
    const pts = [[a0[0] - w * 0.55, a0[1] - 4], mL, tip, mR, [a0[0] + w * 0.55, a0[1] - 4]];
    path(g, pts); g.fillStyle = css(i % 2 ? p.hair.sh : p.hair.base); g.fill(); spath(g, pts, false); H.ink(2.1);
  });
};


// DEV CALDER (original): courier-agent of the dust roads. Warm light-medium skin, green eyes, chestnut hair swept back with
// two loose strands over his right brow, clean-shaven, a small nick on his chin. Sand field jacket with rust piping.
const CALDER = {
  name: 'Dev Calder',
  pal: {
    skin: { base: '#e0a982', mid: '#c99070', sh: '#b77a5c', rim: '#ffd9b8' },
    hair: { base: '#4a2f22', sh: '#2a1912', hi: '#a37a5e', gap: '#1a0f0a' },
    brow: '#3a2418', eye: '#3f8a5a', lip: '#b4705c', line: '#1c120e', fl: '#5a2c1e', white: '#f2ece2', rimLight: '#ffcf9a',
    jacket: { base: '#c2a77a', sh: '#8e7350' }, tee: { base: '#86705c', sh: '#5e4c3e' },
    pants: { base: '#3e4a44', sh: '#262e2a' }, boots: { base: '#5b3a26', sh: '#38231a' }, patch: { base: '#a88f64', sh: '#77603f', mark: '#5a3a26' },
  },
};
CALDER.hairline = ph => { const a = Math.abs(ph);
  return a < 0.9 ? -106 + 26 * (a / 0.9) ** 2 : a < 1.32 ? -80 + 86 * ((a - 0.9) / 0.42) : a < 1.75 ? 6 - 22 * ((a - 1.32) / 0.43) : -16 + 86 * Math.sin(Math.PI / 2 * Math.min(1, (a - 1.75) / (Math.PI - 1.75))); };
// hair grows out from the skull; the top has volume, the sides are short
const CAL_grow = y => y > -70 ? 3 : 3 + 15 * Math.pow(clamp((-y - 70) / 86), 1.3);
// the top of the hair also rises (dome), not only widens
const CAL_top = (H, side, y) => { const q = H.sil(side, y, CAL_grow(y)); return [q[0], q[1] - CAL_grow(y) * 0.55 * clamp((-y - 96) / 60)]; };
const CAL_apex = H => { const c = H.sec(-156)[2], q = H.P(0, -156, c); return [q[0], q[1] - 18]; };
CALDER.hairBack = function (g, H) {
  const p = H.pal, Lp = [], Rp = [];
  for (let y = 30; y >= -156; y -= 8) { Lp.push(CAL_top(H, -1, y)); Rp.push(CAL_top(H, 1, y)); }
  const hb = [...Lp, CAL_apex(H), ...Rp.reverse()]; spath(g, hb); g.fillStyle = css(p.hair.sh); g.fill(); spath(g, hb, false); H.ink(2.6);   // open: no chord across the back
};
CALDER.hairFront = function (g, H) {
  const p = H.pal, sd = H.sig, A = H.Av, sil = H.sil; // Av: points clamp to the visible edge
  // hairline (local angle, height), from his right sideburn to his left
  const HL = [[-1.3, 6], [-1.33, -14], [-1.26, -46], [-1.05, -78], [-0.72, -96], [-0.36, -104], [0, -106], [0.3, -105], [0.62, -98], [0.95, -82], [1.2, -56], [1.31, -16], [1.3, 6]];
  const line = HL.map(([ph, y]) => A(ph, y, 1.5));
  const side = s => { // outer edge of the hair on one side, from the sideburn up to the temple
    const w = H.sec(-26)[0], c = H.sec(-26)[2];
    // same 4 points on both routes, blended by how much the ear faces camera: the outline morphs, it never switches
    const v = H.sstep(-0.32, -0.02, -s * H.sy + 0.3 * H.cy), mix = (a, b) => [lerp(b[0], a[0], v), lerp(b[1], a[1], v)];
    const ear = [A(s * 1.36, -20, 1), H.P(s * (w + 5), -27, c - 4), H.P(s * (w + 6), -30, c - 26), sil(s, -40, 3)];
    const edge = [A(s * 1.36, -20, 1), sil(s, -26, 3), sil(s, -33, 3), sil(s, -40, 3)];
    return ear.map((q, i) => mix(q, edge[i]));
  };
  const top = []; for (let y = -48; y >= -156; y -= 8) top.push(y);
  const mass = [...line, ...side(1), ...top.map(y => CAL_top(H, 1, y)), CAL_apex(H), ...top.slice().reverse().map(y => CAL_top(H, -1, y)), ...side(-1).reverse()];
  // short hair behind the visible ear (shows as the head turns)
  for (const s of [-1, 1]) if (s * H.yaw < -0.02 && Math.abs(H.yaw) < 1.1) { // only on the side turning toward camera; fades in with the turn
    g.globalAlpha = H.sstep(0.02, 0.25, -s * H.yaw) * (1 - H.sstep(0.75, 1.05, Math.abs(H.yaw)));
    const c = H.sec(0)[2], w = H.sec(0)[0], back = [-30, -10, 10, 30].map(y => H.P(s * (w + 2), y, c - 28)), out = [30, 10, -10, -30].map(y => sil(s, y, 3));
    path(g, [...back, ...out]); g.fillStyle = css(p.hair.sh, 0.9); g.fill(); g.globalAlpha = 1;
  }
  // cast shadow of the hair on the forehead
  g.save(); H.headPath(); g.clip(); path(g, [...line.map(q => [q[0], q[1] + 9]), [400, -400], [-400, -400]]); g.fillStyle = css(p.skin.sh, 0.75); g.fill(); g.restore();
  // the mass, its shadow side, strands and highlight streaks
  spath(g, mass); g.fillStyle = css(p.hair.base); g.fill();
  g.save(); spath(g, mass); g.clip();
  const cx = H.N(0)[0]; path(g, [[cx + sd * 18, -400], [cx + sd * 40, 40], [sd * 400, 40], [sd * 400, -400]]); g.fillStyle = css(p.hair.sh); g.fill();
  for (let k = 0; k < 11; k++) {
    if (Math.cos(-1.15 + k * 0.23 + H.yaw) < 0.1) continue;
    const ph = -1.15 + k * 0.23, r = HL.reduce((a, q) => Math.abs(q[0] - ph) < Math.abs(a[0] - ph) ? q : a), a0 = A(ph, r[1] - 3, 2), a1 = A(ph * 0.92 - 0.12, -122, 14), a2 = A(ph * 0.7 - 0.2, -150, 22);
    strand(g, a0, a1, a2, 6, css(p.hair.gap, 0.85));
  }
  // sliding highlight band across the crown: one smooth zig-zag band, only where it faces camera
  { const top = [], bot = [];
    for (let k = 0; k <= 18; k++) { const ph = -1.05 + k * (2.1 / 18); if (Math.cos(ph + H.yaw) < 0.15) continue; top.push(A(ph, -124, 17)); bot.push(A(ph, k % 2 ? -104 : -113, 16)); }
    if (top.length > 2) { path(g, [...top, ...bot.reverse()]); g.fillStyle = css(p.hair.hi, 0.5); g.fill(); } }
  g.restore();
  // ink: the outer edge always; the front hairline only while it faces camera (seen from behind it would be a chord across the hair)
  const n0 = line.length + 4, n1 = mass.length - 4;                       // [hairline][side R x4][top ... apex ... top][side L x4]
  spath(g, mass.slice(n0 - 1, n1 + 1), false); H.ink(3);
  const hlA = 1 - H.sstep(0.85, 1.3, Math.abs(H.yaw));
  if (hlA > 0) { g.globalAlpha = hlA; spath(g, [...mass.slice(n1), ...mass.slice(0, n0)], false); H.ink(3); g.globalAlpha = 1; }
  // chunky clumps swept up and to his right (on the crown, over the mass), each one inked on both edges
  for (let k = 0; k < 9; k++) {
    if (Math.cos(-1.0 + k * 0.25 + H.yaw) < -0.35) continue;
    const ph = -1.0 + k * 0.25, b = A(ph, -138, 18), h = 26 + 16 * hash(k, 41), lean = 14 + 12 * hash(k, 42) + ph * 10, w = 42;
    const tip = [b[0] + lean, b[1] - h], mL = [b[0] + lean * 0.35 - 10, b[1] - h * 0.5], mR = [b[0] + lean * 0.3 + 12, b[1] - h * 0.46];
    path(g, [[b[0] - w / 2, b[1] + 10], mL, tip, mR, [b[0] + w / 2, b[1] + 10]]); g.fillStyle = css(k % 3 === 1 ? p.hair.sh : p.hair.base); g.fill();
    spath(g, [[b[0] - w / 2, b[1] + 10], mL, tip, mR, [b[0] + w / 2, b[1] + 10]], false); H.ink(2.3);
  }
  // two loose strands escape the swept-back top and fall over his right brow
  [[-0.5, -100, -40, -58, 14], [-0.28, -104, -22, -66, 11]].forEach(([ph, y0, tx, ty, w], i) => {
    const a0 = A(ph, y0, 3), tip = H.S(tx, ty, 4), mL = H.S(tx * 0.8 - w * 0.4, (y0 + ty) / 2, 6), mR = H.S(tx * 0.8 + w * 0.45, (y0 + ty) / 2 - 3, 6);
    const pts = [[a0[0] - w * 0.55, a0[1] - 4], mL, tip, mR, [a0[0] + w * 0.55, a0[1] - 4]];
    path(g, pts); g.fillStyle = css(i ? p.hair.sh : p.hair.base); g.fill(); spath(g, pts, false); H.ink(2.0);
  });
};
