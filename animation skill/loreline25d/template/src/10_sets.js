'use strict';
// ================= Loreline 2.5D flat sets: painted layers at different depths, a camera that parallaxes them =================
// A SET is a stack of layers. Each layer has a depth d:
//   d = 1      the character plane (the ground the actors stand on); world units = screen px at zoom 1
//   d < 1      further away (sky 0.05, far skyline 0.25, shopfronts 0.6): moves less, can blur and haze
//   d > 1      foreground in front of the actors (posts, foliage): moves more, usually blurred
// Static layers are painted ONCE into cached plates (makeLayer), so a frame costs a few drawImage calls.
// Things that change over time (flicker, rain, headlight sweeps) go in the layer's live(g, t) and are drawn every frame.
//
// CAMERA: { x, y, z } = the world point (on the d = 1 plane) at the screen centre, and the zoom at that plane.
// A layer at depth d is shifted by (cam - home) * d and zoomed by 1 + (z - 1) * d, so near things move and grow more.
// DEPTH OF FIELD: { focus: depth in focus, amt: px of blur per unit of depth away from it } (look rule L7).

const SETS = {};
// defineSet(name, { w, h, home: [x, y], layers: [ { d, paint(g), live(g, t), blur, haze } ], light: {...}, haze: { col, amt } })
function defineSet(name, o) { SETS[name] = Object.assign({ w: 2600, h: 1300, home: [W / 2, H / 2], light: {}, haze: null }, o); return SETS[name]; }

// a cached plate for one static layer, painted in WORLD coordinates of that layer (0..w, 0..h, origin top-left)
function layerPlate(set, L) {
  if (L._plate) return L._plate;
  const S = SC, c = mk(set.w * S, set.h * S), g = c.getContext('2d'); g.scale(S, S);
  if (L.paint) L.paint(g, set);
  return (L._plate = c);
}
// blurred copies are cached per whole-pixel blur, so depth of field costs nothing after the first frame
function blurredPlate(set, L, px) {
  px = Math.round(px); if (px < 1) return layerPlate(set, L);
  L._blur = L._blur || {}; if (L._blur[px]) return L._blur[px];
  const src = layerPlate(set, L), c = mk(src.width, src.height), g = c.getContext('2d');
  g.filter = `blur(${px * SC}px)`; g.drawImage(src, 0, 0); g.filter = 'none';
  return (L._blur[px] = c);
}

// put the camera transform for depth d onto g (call inside save/restore)
function depthXf(g, set, cam, d) {
  const [hx, hy] = set.home, z = 1 + (cam.z - 1) * d;
  g.translate(W / 2, H / 2); g.scale(z, z);
  g.translate(-(hx + (cam.x - hx) * d), -(hy + (cam.y - hy) * d));
}
// screen position of a world point on depth d (for placing glows, captions or bubbles over the set)
function toScreen(set, cam, d, x, y) {
  const [hx, hy] = set.home, z = 1 + (cam.z - 1) * d;
  return [W / 2 + (x - (hx + (cam.x - hx) * d)) * z, H / 2 + (y - (hy + (cam.y - hy) * d)) * z];
}

// draw the set's layers with depth <= maxD (back to front), or > minD (foreground pass): see drawScene
function drawLayers(g, set, cam, t, from, to, dof) {
  for (const L of set.layers) {
    if (!(L.d > from && L.d <= to)) continue;
    const blur = (L.blur || 0) + (dof ? Math.abs(L.d - dof.focus) * dof.amt : 0);
    g.save(); depthXf(g, set, cam, L.d);
    const p = blur >= 1 ? blurredPlate(set, L, blur) : layerPlate(set, L);
    g.drawImage(p, 0, 0, set.w, set.h);
    if (L.live) L.live(g, t, set, cam);
    g.restore();
    // atmospheric haze: far layers sink into the air colour (bluer, lower contrast)
    if (set.haze && L.d < 0.95) { g.save(); g.globalAlpha = set.haze.amt * (1 - L.d); g.fillStyle = set.haze.col; g.fillRect(0, 0, W, H); g.restore(); }
  }
}

// drawScene(g, setName, cam, t, actors, o)
//   actors: [{ d: 1, draw: g2 => ..., light }] drawn in WORLD coords of their depth (so they parallax with the ground)
//   o.dof: { focus, amt }   o.fx: g => ... full-frame live effects on top (rain, beams in front, kicks)
function drawScene(g, name, cam, t, actors = [], o = {}) {
  const set = SETS[name];
  drawLayers(g, set, cam, t, -1, 1, o.dof);
  for (const a of actors.slice().sort((p, q) => (p.d || 1) - (q.d || 1))) {
    const d = a.d || 1, blur = o.dof ? Math.abs(d - o.dof.focus) * o.dof.amt : 0;
    const paint = c => { c.save(); depthXf(c, set, cam, d); a.draw(c); c.restore(); };
    const light = a.light || set.light;
    litLayer(g, c => { if (blur >= 1) c.filter = `blur(${blur * SC}px)`; paint(c); c.filter = 'none'; }, c => actorLight(c, light));
  }
  drawLayers(g, set, cam, t, 1, 99, o.dof);
  if (o.fx) { g.save(); o.fx(g, set, cam); g.restore(); }
}

// the set's key and fill light on the characters (character rule C11): a tint from the fill side to the key side,
// plus a warm/cool pool where the key is. Only lands where there is paint (litLayer clips to the character).
function actorLight(c, L) {
  if (!L || (!L.keyAmt && !L.fillAmt)) return;
  const k = (L.L ?? 1) > 0;
  c.fillStyle = lg(c, 0, 0, W, 0, [[0, k ? L.fill : L.key, k ? L.fillAmt : L.keyAmt], [0.5, '#000000', 0], [1, k ? L.key : L.fill, k ? L.keyAmt : L.fillAmt]]);
  c.fillRect(0, 0, W, H);
  if (L.pool) { c.fillStyle = rg(c, L.pool[0], L.pool[1], 0, L.pool[2], [[0, L.key, L.keyAmt * 0.9], [1, L.key, 0]]); c.fillRect(0, 0, W, H); }
}

// camera paths: keyed, eased, with optional lag behind a subject (animation rules A12) and a scare kick
function camAt(t, keys) { return { x: kf(t, keys.map(k => [k[0], k[1]])), y: kf(t, keys.map(k => [k[0], k[2]])), z: kf(t, keys.map(k => [k[0], k[3] ?? 1])) }; }
function camFollow(t, subjX, lag = 0.2) { return subjX(Math.max(0, t - lag)); }

// ---------------- painting helpers for flat motion-comic sets (look rules L1-L6) ----------------
// cel-shaded block: base face + a hard shadow band on the side away from the key light, inked outline
function block(g, x, y, w, h, col, o = {}) {
  const L = o.L ?? 1, sh = o.sh || mixc(col, '#05070c', 0.35), lw = o.lw ?? 2.4;
  g.fillStyle = css(col); g.fillRect(x, y, w, h);
  const bw = w * (o.band ?? 0.16); g.fillStyle = sh; g.fillRect(L > 0 ? x : x + w - bw, y, bw, h);
  if (lw) { g.strokeStyle = o.line || '#0b0d14'; g.lineWidth = lw; g.strokeRect(x, y, w, h); }
}
// a lit window with a room behind it (L5: rooms, never flat colour blocks)
function roomWindow(g, x, y, w, h, warm = true, seed = 1) {
  const r = RNG(seed), wall = warm ? '#d9a35a' : '#7f9cc9';
  vgrad(g, x, y, w, h, [[0, mixc(wall, '#ffffff', 0.25)], [1, mixc(wall, '#000000', 0.35)]]);
  g.fillStyle = mixc(wall, '#000000', 0.55); g.fillRect(x, y + h * 0.62, w, h * 0.38);           // counter / floor
  for (let i = 0; i < 3; i++) { g.fillStyle = mixc(wall, '#000000', 0.3 + r() * 0.3); g.fillRect(x + w * (0.1 + i * 0.3), y + h * (0.18 + r() * 0.1), w * 0.18, h * (0.2 + r() * 0.2)); } // shelves / goods
  g.strokeStyle = '#0b0d14'; g.lineWidth = 3; g.strokeRect(x, y, w, h);
  g.beginPath(); g.moveTo(x + w / 2, y); g.lineTo(x + w / 2, y + h); g.lineWidth = 2; g.stroke();   // mullion
}
// shopfront with awning and a sign in OUR words (L9: never real brands)
function shopfront(g, x, y, w, h, o) {
  block(g, x, y, w, h, o.wall, { L: o.L });
  const aw = y + h * 0.42; g.fillStyle = css(o.awning); path(g, [[x - 10, aw], [x + w + 10, aw], [x + w - 6, aw + 46], [x + 6, aw + 46]]); g.fill();
  g.strokeStyle = '#0b0d14'; g.lineWidth = 2.4; g.stroke();
  g.fillStyle = '#efe6d2'; g.font = `600 30px ${F.sans}`; g.textAlign = 'center'; g.fillText(o.sign, x + w / 2, aw + 33);
  if (o.lit !== false) roomWindow(g, x + w * 0.12, aw + 70, w * 0.76, h * 0.4, o.warm !== false, o.seed || 1);
  for (let k = 0; k < 2; k++) for (let j = 0; j < 3; j++) { const wx = x + w * (0.12 + j * 0.28), wy = y + 30 + k * 90, lit = hash(o.seed * 7 + k * 3 + j, 4) > 0.55;
    g.fillStyle = lit ? css(o.warm !== false ? '#e2b36a' : '#93acd8') : '#151b29'; g.fillRect(wx, wy, w * 0.18, 56); g.strokeStyle = '#0b0d14'; g.lineWidth = 2; g.strokeRect(wx, wy, w * 0.18, 56); }
}
// a street lamp: post, head, glow, hard pool on the ground and a cone in the haze (L6, A15)
function streetLamp(g, x, groundY, h, col = '#ffd59a', a = 1) {
  g.fillStyle = '#10131b'; g.fillRect(x - 6, groundY - h, 12, h); g.fillRect(x - 6, groundY - h, 70, 10);
  g.fillStyle = '#20242e'; path(g, [[x + 40, groundY - h + 6], [x + 84, groundY - h + 6], [x + 76, groundY - h + 24], [x + 48, groundY - h + 24]]); g.fill();
  glow(g, x + 62, groundY - h + 26, 70, col, 0.8 * a);
  cone(g, x + 62, groundY - h + 24, 0, 0.42, h, col, 0.22 * a);
  g.save(); g.scale(1, 0.22); g.fillStyle = rg(g, x + 62, groundY / 0.22, 0, 260, [[0, col, 0.45 * a], [1, col, 0]]); g.fillRect(x - 260, (groundY - 80) / 0.22, 640, 360 / 0.22); g.restore();
}
// distant skyline silhouette with a few lit windows (far layers stay low-contrast; haze does the rest)
function skyline(g, x0, x1, base, hMin, hMax, col, seed, lit = 0.25) {
  let x = x0, i = 0;
  while (x < x1) {
    const w = 90 + hash(i, seed) * 120, h = hMin + hash(i, seed + 1) * (hMax - hMin);
    g.fillStyle = css(col); g.fillRect(x, base - h, w, h + 400);
    for (let k = 0; k < 14; k++) if (hash(i * 31 + k, seed + 2) < lit) { g.fillStyle = hash(k, i + seed) > 0.4 ? '#c99b58' : '#6f86b0'; g.fillRect(x + 12 + (k % 3) * (w - 24) / 3, base - h + 20 + Math.floor(k / 3) * 46, 14, 20); }
    x += w + 6; i++;
  }
}
