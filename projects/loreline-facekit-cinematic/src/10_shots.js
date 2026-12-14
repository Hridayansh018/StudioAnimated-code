'use strict';
// Face-acting test (10 s): Eli on night watch. A noise off-screen right: he snaps round, sees something, fear,
// steels himself and warns it off, then it turns out to be a cat. Head turns, expressions, blinks, eye darts and lip sync.
const C = B.cues;
function plate(w, h, fn) { const c = mk(w * SC, h * SC), x = c.getContext('2d'); x.scale(SC, SC); fn(x); return c; }
const putPlate = (g, p, x = 0, y = 0) => g.drawImage(p, x, y, p.width / SC, p.height / SC);

// night street behind him, thrown out of focus (soft bokeh), warm lamp on the right, cool sky on the left
let _bg = null;
function nightPlate() {
  if (_bg) return _bg;
  const sharp = plate(2100, 1180, g => {
    vgrad(g, 0, 0, 2100, 1180, [[0, '#0b1222'], [0.55, '#152036'], [1, '#0a0d14']]);
    for (let i = 0; i < 12; i++) { const x = i * 190 + hash(i, 1) * 60, h = 380 + hash(i, 2) * 300; g.fillStyle = i % 2 ? '#101829' : '#131d30'; g.fillRect(x, 700 - h, 180, h + 500);
      for (let k = 0; k < 12; k++) if (hash(i * 17 + k, 3) > 0.72) { g.fillStyle = hash(k, i) > 0.5 ? '#d9a35a' : '#7f9cc9'; g.fillRect(x + 22 + (k % 3) * 52, 700 - h + 40 + Math.floor(k / 3) * 80, 26, 38); } }
    g.fillStyle = '#0d1018'; g.fillRect(0, 860, 2100, 320);
    for (let i = 0; i < 30; i++) { const x = hash(i, 9) * 2100, y = 300 + hash(i, 10) * 600, r = 14 + hash(i, 11) * 34, warm = hash(i, 12) > 0.45;
      g.fillStyle = rg(g, x, y, 0, r, [[0, warm ? '#ffcf8a' : '#9fc2ff', 0.75], [0.7, warm ? '#ffb45e' : '#6f8fc9', 0.35], [1, '#000000', 0]]); g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); }
    g.fillStyle = rg(g, 1850, 260, 0, 420, [[0, '#ffd59a', 0.55], [1, '#ffd59a', 0]]); g.fillRect(0, 0, 2100, 1180);
  });
  _bg = plate(2100, 1180, g => { g.filter = 'blur(10px)'; putPlate(g, sharp); g.filter = 'none'; });
  return _bg;
}

const ELI_FACE = faceTrack([[0, 'neutral'], [C.noise, 'wary'], [C.sees, 'shocked'], [3.3, 'fear'], [4.55, 'determined'], [6.9, 'skeptical'], [7.45, 'relieved'], [8.9, 'smile', 0.75]]);
const ELI_LINES = [[C.speak1, C.speak1 + 1.55, 'Stay back. I mean it.'], [C.speak2, C.speak2 + 0.95, 'Just a cat.']];
const ELI_TALK = talkTrack(ELI_LINES), ELI_BLINK = blinkTrack(3, [C.noise + 0.05, 4.6, 7.35]), ELI_DART = dartTrack(5, 0.18);

shot('eli-closeup', 0, DUR, () => ({}), (g, lt) => {
  // camera: slow push in, a small jolt when he sees it
  const push = 1 + 0.05 * E.io2(lt / DUR), jolt = Math.sin(Math.PI * seg(lt, C.sees, C.sees + 0.35)) * 6;
  g.translate(W / 2, H / 2); g.scale(push, push); g.translate(-W / 2, -H / 2 + jolt);
  putPlate(g, nightPlate(), -90 - lt * 4, -50);
  // head: front -> snaps right with a small counter-dip first -> holds -> back toward camera to speak
  const yaw = kf(lt, [[0, 0.04], [C.noise, 0.04], [C.noise + 0.12, -0.07], [C.noise + 0.38, 0.56], [C.noise + 0.5, 0.5], [4.45, 0.52], [4.85, 0.1], [6.9, 0.06], [7.1, 0.2], [7.5, 0.12], [DUR, 0.12]]);
  const pitch = kf(lt, [[0, 0], [C.sees, 0], [C.sees + 0.12, -0.1], [3.6, -0.04], [4.6, 0.04], [6.6, 0.02], [7.45, 0.07], [8.2, 0], [DUR, 0]]) + 0.02 * Math.sin(lt * 1.7);
  const talk = ELI_TALK(lt), nod = talk ? 0.025 * Math.sin(lt * 9) : 0;
  const look = kf(lt, [[0, 0], [C.noise, 0], [C.noise + 0.1, 0.55], [4.4, 0.5], [4.7, 0], [DUR, 0]]);
  const dart = ELI_DART(lt), breath = Math.sin(lt * 1.6) * 1.6;
  litLayer(g, c => face(c, 880, 560 + breath, 2.15, ELI, { yaw, pitch: pitch + nod, roll: -yaw * 0.05, L: 1, expr: ELI_FACE(lt), blink: ELI_BLINK(lt), gaze: [look + dart[0], dart[1]], talk }), c => {
    c.fillStyle = lg(c, 300, 0, 1500, 0, [[0, '#6f8fc9', 0.22], [0.5, '#000000', 0], [1, '#ffb45e', 0.2]]); c.fillRect(0, 0, W, H);
    c.fillStyle = rg(c, 1500, 200, 0, 900, [[0, '#ffcf8a', 0.18], [1, '#ffcf8a', 0]]); c.fillRect(0, 0, W, H);
  });
  // caption
  const cap = lineAt(ELI_LINES, lt);
  g.setTransform(SC, 0, 0, SC, 0, 0);
  if (cap) { g.font = `600 44px ${F.sans}`; g.textAlign = 'center'; g.lineWidth = 7; g.strokeStyle = 'rgba(0,0,0,0.75)'; g.strokeText(cap, W / 2, H - 90); g.fillStyle = '#f4ede0'; g.fillText(cap, W / 2, H - 90); }
  watermark(g);
});
