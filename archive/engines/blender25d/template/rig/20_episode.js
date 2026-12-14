'use strict';
// ================= EPISODE PERFORMANCE (example: "Night Watch", 2 shots). Replace for a new episode. =================
// One entry per shot in episode.json. Each character entry is a card that Blender places in the 3D set:
//   kind 'body' (full figure, anchor = point on the ground between the feet) or 'bust' (close-up, anchor = bottom centre)
//   w, h: layer size in px; mPerPx: metres per pixel (body: height_m / figure px, bust: 0.235 m head / head px)
//   light: how the set lights this character (must match the Blender shot's key / fill direction and colour: rule A14)
//   frame(t): { draw(g) , world: [x, y] metres in the set } for local shot time t (seconds)
// Feet never slide: walking characters get their step phase FROM the distance travelled (rule A9).

const EP = {};
// distance (m) over time: ease in, steady cruise, ease out. Segment velocities must meet at the keys (no surges).
const travel = (t, keys) => kf(t, keys);

// ---------- s01: wide street (7 s). Eli walks the sidewalk past the hydrant, stops under the lamp by the lit shop, hears something behind him ----------
{
  const FIG = 900, x0 = -0.2, keys = [[0, 0], [0.7, 0.42, E.in2], [4.3, 4.74, x => x], [5.1, 5.22, E.out2]], spd = t => (travel(t + 0.02, keys) - travel(t - 0.02, keys)) / 0.04;
  const face1 = faceTrack([[0, 'neutral'], [2.2, 'thinking', 0.5], [5.35, 'wary'], [6.1, 'worried']]);
  const blink1 = blinkTrack(11, [5.28]), dart1 = dartTrack(12, 0.15);
  EP.s01_street = {
    chars: [{
      id: 'eli', kind: 'body', w: 560, h: 1000, anchor: [250, 975], mPerPx: 1.80 / FIG,
      light: { L: 1, key: '#ffcf8a', keyAmt: 0.16, fill: '#6f8fc9', fillAmt: 0.2 },
      frame: t => {
        const d = travel(t, keys), v = spd(t), amp = clamp(v / 1.25);
        const pose = mixPose(standPose({ nearArm: arm(0.55, 0.6, 0.1) }), walkPose(d / STRIDE), amp); // flashlight arm stays raised when he stops
        if (amp > 0.05) { pose.nearArm = mixPose(pose.nearArm, arm(0.62, 0.55, 0.1), 0.85); }       // ...and while walking he points it ahead
        const yaw = kf(t, [[0, 0.3], [5.25, 0.3], [5.37, 0.4], [5.72, -0.55], [7, -0.5]]);           // counter-move, then a look over his shoulder
        return { world: [x0 + d, 4.9], draw: g => body(g, 250, 975, FIG, ELI, pose, { facing: 1, L: 1, item: 'flashlight',
          head: { yaw, pitch: kf(t, [[0, 0.04], [5.25, 0.04], [5.75, -0.02]]), expr: face1(t), blink: blink1(t), gaze: [dart1(t)[0] + (yaw < 0 ? -0.4 : 0.1), dart1(t)[1]] } }) };
      },
    }],
  };
}

// ---------- s02: close-up by the lamp. He sees something, fear, steels himself: "Who's there?" ----------
{
  const LINES = [[3.3, 4.25, "Who's there?"]], talk = talkTrack(LINES);
  const f2 = faceTrack([[0, 'wary'], [1.3, 'shocked'], [2.05, 'fear'], [3.05, 'determined'], [4.7, 'skeptical'], [5.3, 'relieved', 0.6]]);
  const b2 = blinkTrack(21, [1.22, 3.0]), d2 = dartTrack(22, 0.16), S2 = 2.0;
  EP.s02_close = {
    chars: [{
      id: 'eli', kind: 'bust', w: 1300, h: 1500, anchor: [650, 1500], mPerPx: 0.235 / (272 * S2),
      light: { L: 1, key: '#ffcf8a', keyAmt: 0.2, fill: '#6f8fc9', fillAmt: 0.22 },
      frame: t => {
        const yaw = kf(t, [[0, -0.35], [1.15, -0.32], [1.25, -0.42], [1.55, 0.05], [3.0, 0.08], [3.2, 0.14], [6, 0.12]]);
        const pitch = kf(t, [[0, 0.02], [1.3, 0.02], [1.45, -0.09], [2.4, -0.04], [3.2, 0.03], [6, 0.02]]) + (talk(t) ? 0.02 * Math.sin(t * 9) : 0);
        const look = kf(t, [[0, -0.45], [1.2, -0.45], [1.4, 0.05], [6, 0.0]]), dd = d2(t);
        return { world: [5.02, 4.9], draw: g => face(g, 650, 540 + Math.sin(t * 1.6) * 3, S2, ELI,
          { yaw, pitch, roll: -yaw * 0.05, L: 1, expr: f2(t), blink: b2(t), gaze: [look + dd[0], dd[1]], talk: talk(t) }) };
      },
    }],
    lines: LINES,
  };
}

// ---------- overlay (captions + mark), drawn full frame over the composited shot ----------
function episodeOverlay(g, shotId, t) {
  const sh = EP[shotId], cap = sh && sh.lines ? lineAt(sh.lines, t) : '';
  if (cap) { g.font = `600 44px ${F.sans}`; g.textAlign = 'center'; g.lineWidth = 7; g.strokeStyle = 'rgba(0,0,0,0.75)'; g.strokeText(cap, W / 2, H - 90); g.fillStyle = '#f4ede0'; g.fillText(cap, W / 2, H - 90); }
  watermark(g);
}
