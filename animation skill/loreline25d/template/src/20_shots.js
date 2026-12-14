'use strict';
// ================= EXAMPLE EPISODE: "Night Watch" (14 s, 2 shots). Replace the set and shots for a new story. =================
// s01  wide (0-8 s): the camera tracks Eli down a night street; he stops under the lamp and hears something behind him.
// s02  close-up (8-14 s): the street goes soft behind him. Fear, then "Who's there?", then... a cat. Relief.
// Rules: animation_rules.md (A1-A18), character_rules.md (C1-C12), look.md (L1-L9). Feet never slide (A9): the walk phase
// comes FROM the distance travelled. Every shot moves (A2). Faces change every 2-4 s (C5).

// ---------------- the set: main street at night (look rules L1, L5, L6) ----------------
const GROUND = 880;                                   // the character plane's ground line (world y on d = 1)
defineSet('main_street', {
  w: 2600, h: 1300, home: [W / 2, H / 2],
  haze: { col: '#2a3550', amt: 0.35 },
  light: { L: 1, key: '#ffcf8a', keyAmt: 0.14, fill: '#6f8fc9', fillAmt: 0.2 },   // lamp to screen right, cool sky fill
  layers: [
    { d: 0.05, paint: g => { vgrad(g, 0, 0, 2600, 1300, [[0, '#0a0f1c'], [0.55, '#18233a'], [1, '#2a3048']]); glow(g, 1380, 150, 140, '#c9d6ff', 0.5); g.fillStyle = '#dfe6ff'; g.beginPath(); g.arc(1380, 150, 34, 0, TAU); g.fill(); } },
    { d: 0.25, paint: g => skyline(g, 0, 2600, 330, 110, 300, '#1c2539', 3, 0.22) },
    { d: 0.6, paint: g => {
        g.fillStyle = '#141a28'; g.fillRect(0, 700, 2600, 200);                                  // base under the shops (covers parallax gaps)
        const shops = [['PHARMACY', '#2f4a5c', '#3d6b80'], ['BOOKS', '#4a3b2f', '#a07a3a'], ['TAILOR', '#3d3550', '#6a5a8c'], ['DINER', '#4f2f33', '#a44b45'], ['HARDWARE', '#33402f', '#6f8a4a'], ['LAUNDRY', '#2f3a4f', '#4f6f9a']];
        shops.forEach(([sign, wall, awning], i) => shopfront(g, 60 + i * 420, 250, 380, 520, { sign, wall, awning, seed: i + 2, warm: i % 3 !== 2, L: 1 }));
      } },
    { d: 1, paint: g => {
        vgrad(g, 0, 760, 2600, 140, [[0, '#3a4152'], [1, '#2b3140']]);                          // sidewalk
        for (let x = 0; x < 2600; x += 120) { g.strokeStyle = 'rgba(10,12,20,0.5)'; g.lineWidth = 2; g.beginPath(); g.moveTo(x, 760); g.lineTo(x - 30, 900); g.stroke(); } // paving joints
        g.fillStyle = '#5a6172'; g.fillRect(0, 896, 2600, 10);                                    // curb
        vgrad(g, 0, 906, 2600, 400, [[0, '#1b2030'], [1, '#11141d']]);                          // road
        for (let x = 40; x < 2600; x += 260) { g.fillStyle = 'rgba(214,196,120,0.55)'; g.fillRect(x, 1080, 130, 10); } // lane dashes
        // hydrant + bin (L5 small detail)
        g.fillStyle = '#b5443a'; rr(g, 820, 820, 34, 60, 8); g.fill(); g.strokeStyle = '#0b0d14'; g.lineWidth = 2.4; g.stroke(); g.fillRect(812, 836, 50, 10);
        block(g, 2080, 800, 70, 82, '#2e3a32', { L: 1 });
        streetLamp(g, 1500, GROUND, 460);
        g.fillStyle = 'rgba(255,207,138,0.12)'; g.fillRect(1180, 760, 330, 140);                // window spill from the diner
      },
      // the lamp breathes a little (A6: only flicker is allowed to be periodic)
      live: (g, t) => glow(g, 1562, GROUND - 434, 120, '#ffd59a', 0.18 + 0.06 * n1(t * 3, 9)) },
    { d: 1.4, blur: 3, paint: g => { for (const x of [380, 1260, 2240]) { g.fillStyle = '#07090f'; g.fillRect(x, 520, 34, 780); g.fillRect(x - 20, 1120, 74, 180); } } },
  ],
});

// ---------------- the cast for this episode (from 08_cast.js) ----------------
const PX_PER_M = 380 / 1.80;                         // Eli is 380 px tall in the wide (35% of frame height, A5) = 1.80 m
const ELI_H = 380;

// ---------------- s01: wide street, tracking (0-8 s) ----------------
{
  const T0 = 0, T1 = 8;
  // distance along the sidewalk (px): ease in, steady walk, ease out to a stop under the lamp (A8, A9)
  const dist = t => kf(t, [[0, 0], [0.7, 50, E.in2], [4.6, 820, x => x], [5.3, 890, E.out2], [T1, 890]]);
  const speed = t => (dist(t + 0.02) - dist(t - 0.02)) / 0.04;                 // px / s
  const x0 = 640, eliX = t => x0 + dist(t);
  const fT = faceTrack([[0, 'neutral'], [2.4, 'thinking', 0.5], [5.7, 'wary'], [6.6, 'worried']]);
  const bT = blinkTrack(11, [5.62]), dT = dartTrack(12, 0.15);
  shot('s01_street', T0, T1, () => ({}), (g, t) => {
    const cx = camFollow(t, s => eliX(s) + 140, 0.25);                            // the camera lags him a little (A12)
    const cam = { x: clamp(cx, W / 2, 2600 - W / 2 - 40), y: kf(t, [[0, 560], [5.4, 560], [T1, 600]]), z: kf(t, [[0, 1.0], [5.4, 1.02], [T1, 1.16]]) };   // slow push in once he stops
    const amp = clamp(speed(t) / 180);                                            // blend walk <-> stand (A8)
    const raise = E.io2(seg(t, 6.0, 7.4));                                         // the flashlight comes up after the look back
    const pose = mixPose(standPose({ nearArm: arm(0.55 + 0.5 * raise, 0.6 - 0.35 * raise, 0.1), lean: -0.03 * raise }), walkPose(dist(t) / (STRIDE * PX_PER_M)), amp);
    if (amp > 0.05) pose.nearArm = mixPose(pose.nearArm, arm(0.62, 0.55, 0.1), 0.85);
    // he stops, a sound behind him: counter-move, then a look over his shoulder (A7)
    const yaw = kf(t, [[0, 0.3], [5.6, 0.3], [5.72, 0.4], [6.1, -0.55], [6.6, -0.5], [T1, -0.62]]);
    const dd = dT(t);
    drawScene(g, 'main_street', cam, t, [{
      d: 1, draw: c => body(c, eliX(t), GROUND, ELI_H, ELI, pose, { facing: 1, L: 1, item: 'flashlight',
        head: { yaw, pitch: kf(t, [[0, 0.04], [5.6, 0.04], [6.1, -0.02]]), expr: fT(t), blink: bT(t), gaze: [dd[0] + (yaw < 0 ? -0.4 : 0.1), dd[1]] } }),
    }]);
  });
}

// ---------------- s02: close-up by the lamp, the street out of focus behind him (8-14 s) ----------------
{
  const T0 = 8, T1 = 14, LINES = [[2.1, 3.05, "Who's there?"], [4.9, 5.7, 'Just a cat.']];
  const talk = talkTrack(LINES);
  const fT = faceTrack([[0, 'wary'], [0.9, 'shocked'], [1.4, 'fear'], [2.0, 'determined'], [3.6, 'skeptical'], [4.6, 'relieved'], [5.4, 'smile', 0.7]]);
  const bT = blinkTrack(21, [0.85, 1.95, 4.55]), dT = dartTrack(22, 0.16);
  shot('s02_close', T0, T1, () => ({}), (g, lt) => {
    const cam = { x: kf(lt, [[0, 1520], [6, 1560]]), y: 520, z: 1.5 };          // slow drift (A2), tight on the lamp area
    const jolt = Math.sin(Math.PI * seg(lt, 0.9, 1.25)) * 8;                     // small scare kick (A12)
    g.translate(0, jolt);
    const yaw = kf(lt, [[0, -0.35], [0.85, -0.32], [0.95, -0.42], [1.25, 0.05], [2.0, 0.08], [2.15, 0.14], [3.5, 0.12], [3.8, 0.45], [4.5, 0.42], [4.8, 0.12], [6, 0.1]]);
    const pitch = kf(lt, [[0, 0.02], [0.9, 0.02], [1.05, -0.09], [1.8, -0.04], [2.2, 0.03], [6, 0.02]]) + (talk(lt) ? 0.02 * Math.sin(lt * 9) : 0);
    const look = kf(lt, [[0, -0.45], [0.9, -0.45], [1.1, 0.05], [3.7, 0.05], [3.9, 0.6], [4.6, 0.55], [4.8, 0], [6, 0]]), dd = dT(lt);
    drawScene(g, 'main_street', cam, lt + T0, [], { dof: { focus: 1.6, amt: 9 } });  // nobody on the set plane: the bust is drawn in screen space
    litLayer(g, c => face(c, 820, 600 + Math.sin(lt * 1.6) * 2, 2.1, ELI, { yaw, pitch, roll: -yaw * 0.05, L: 1, expr: fT(lt), blink: bT(lt), gaze: [look + dd[0], dd[1]], talk: talk(lt) }),
      c => actorLight(c, Object.assign({}, SETS.main_street.light, { keyAmt: 0.2, pool: [1300, 220, 900] })));
    // the culprit: a small cat strolls in, bottom right (the [ASIDE] beat gets its picture)
    const cx = kf(lt, [[0, 2100], [3.7, 2100], [5.2, 1560, E.out2], [6, 1540]]);
    if (cx < 2050) cat(g, cx, 1010, 1.1, lt);
    g.translate(0, -jolt);
    dialogue(g, LINES, lt);
  });
}

// a small cat (original, simple shapes): body, head, ears, tail, two eye glints. Walks with a keyed bob.
function cat(g, x, y, s, t) {
  g.save(); g.translate(x, y); g.scale(s, s);
  const bob = Math.abs(Math.sin(t * 6)) * 3;
  g.fillStyle = '#121318'; g.beginPath(); g.ellipse(0, -40 - bob, 70, 34, 0, 0, TAU); g.fill();
  g.beginPath(); g.ellipse(-70, -78 - bob, 30, 27, 0, 0, TAU); g.fill();
  path(g, [[-92, -96 - bob], [-86, -130 - bob], [-70, -100 - bob]]); g.fill(); path(g, [[-64, -102 - bob], [-50, -132 - bob], [-46, -96 - bob]]); g.fill();
  g.strokeStyle = '#121318'; g.lineWidth = 12; g.lineCap = 'round'; g.beginPath(); g.moveTo(60, -50 - bob); g.quadraticCurveTo(120, -70, 104, -130 + Math.sin(t * 2) * 8); g.stroke();
  g.strokeStyle = 'rgba(150,175,220,0.55)'; g.lineWidth = 3; g.beginPath(); g.ellipse(0, -40 - bob, 70, 34, 0, Math.PI * 1.05, Math.PI * 1.95); g.stroke();   // cool rim so he reads on the dark street
  g.beginPath(); g.ellipse(-70, -78 - bob, 30, 27, 0, Math.PI * 0.95, Math.PI * 1.9); g.stroke();
  for (const ex of [-80, -60]) { glow(g, ex, -82 - bob, 10, '#d9f27a', 0.9); g.fillStyle = '#e9ff9a'; g.beginPath(); g.arc(ex, -82 - bob, 4, 0, TAU); g.fill(); }
  g.restore();
}

// in-character lines as captions (narration captions come from the overlay)
function dialogue(g, lines, t) {   // fades in and out over 0.15 s: a caption that snaps on is a one-frame pop (A16)
  const q = lines.find(q => t >= q[0] - 0.1 && t < q[1] + 0.5); if (!q) return;
  const a = Math.min(seg(t, q[0] - 0.1, q[0] + 0.05), 1 - seg(t, q[1] + 0.35, q[1] + 0.5));
  g.save(); g.setTransform(SC, 0, 0, SC, 0, 0); caption(g, [`“${q[2]}”`], a); g.restore();
}

// ---------------- overlay: narration captions (from the voice-over timing, else beats.json narration) + mark ----------------
window.overlay = function (g, t) {
  const lines = (typeof VO !== 'undefined' && VO.length) ? VO.map(v => [v.s, v.e, v.t]) : (B.narration || []);
  const cur = lines.find(q => t >= q[0] && t < q[1]);
  if (cur) { cur[2] = cur[2].replace(/\s*\[[^\]]*\]\s*/g, ' ').trim(); g.font = `700 44px ${F.sans}`; const a = Math.min(seg(t, cur[0], cur[0] + 0.2), 1 - seg(t, cur[1] - 0.2, cur[1])); caption(g, wrap(g, cur[2], W * 0.72), a); }
  watermark(g);
};
