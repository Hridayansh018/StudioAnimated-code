// Gritty action-game look for Kratos (Strength) and Bia (Force) from Greek myth: physically lit skin, weathered
// metallic bronze, no ink lines, heavier musculature, deep-set realistic eyes, stubble. Same rig as anime-cast.js.
// Original designs (river-blue chiton, bronze muscle cuirass, pushed-up crested helmet, iron chain / red peplos,
// braided ponytail, bronze-capped club). ~7.5 heads tall, lathe-built muscular limbs, a V-jaw head with flat
// anime eye / brow / mouth decals, and switchable expressions. Same rig drives every pose.
import { THREE } from './kit.js';

const V2 = (x, y) => new THREE.Vector2(x, y), V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const lerp = (a, b, t) => a + (b - a) * t;
const INK = '#1d1418';

// ---------- materials
const grad = (() => { const t = new THREE.DataTexture(new Uint8Array([128, 128, 255, 255]), 4, 1, THREE.RedFormat); t.minFilter = t.magFilter = THREE.NearestFilter; t.needsUpdate = true; return t; })();
const MATS = {};
const METAL = { '#c8913f': [0.6, 0.42], '#7e5a2c': [0.55, 0.48], '#5e4220': [0.5, 0.55], '#8a5f2a': [0.55, 0.5], '#c08a3e': [0.6, 0.42], '#e7b552': [0.9, 0.3], '#c9a227': [0.9, 0.32], '#585d66': [0.9, 0.42], '#454950': [0.9, 0.5] };
export const cel = (c, o = {}) => {
  const k = c + JSON.stringify(o); if (MATS[k]) return MATS[k];
  const [metalness, roughness] = METAL[c] || [0, o.rough ?? 0.7];
  const { rough, ...rest } = o;
  return (MATS[k] = new THREE.MeshStandardMaterial({ color: c, metalness, roughness, ...rest }));
};
const flat = c => MATS['f' + c] || (MATS['f' + c] = new THREE.MeshStandardMaterial({ color: c, roughness: 0.45, side: THREE.DoubleSide }));
const HULLS = {};
function hullMat(w) {
  const k = w.toFixed(5); if (HULLS[k]) return HULLS[k];
  const m = new THREE.MeshBasicMaterial({ color: INK, side: THREE.BackSide });
  m.onBeforeCompile = s => { s.vertexShader = s.vertexShader.replace('#include <begin_vertex>', `vec3 transformed = position + normalize(normal) * ${(+k).toFixed(5)};`); };
  m.customProgramCacheKey = () => 'hull' + k;
  return (HULLS[k] = m);
}
// inverted-hull ink line pushed out along normals (even width on long limbs)
function ink(m, w = 0.0055) {
  if (!ink.on) return m;
  const s = (Math.abs(m.scale.x) + Math.abs(m.scale.y) + Math.abs(m.scale.z)) / 3;
  const h = new THREE.Mesh(m.geometry, hullMat(w / s)); h.castShadow = h.receiveShadow = false; m.add(h); return m;
}
function M(geo, mat, { pos, rot, scale, shadow = true } = {}) {
  const m = new THREE.Mesh(geo, mat);
  if (pos) m.position.set(...pos); if (rot) m.rotation.set(...rot);
  if (scale) Array.isArray(scale) ? m.scale.set(...scale) : m.scale.setScalar(scale);
  m.castShadow = m.receiveShadow = shadow; return m;
}

// ---------- geometry helpers
// limb hanging down -y from its joint. prof: [[t 0..1, radius]] smoothly interpolated, rounded caps.
function limbGeo(len, prof, o = {}) {
  const R = t => {
    if (t <= prof[0][0]) return prof[0][1];
    for (let i = 1; i < prof.length; i++) if (t <= prof[i][0]) { const [a, ra] = prof[i - 1], [b, rb] = prof[i]; const u = (t - a) / (b - a); return lerp(ra, rb, u * u * (3 - 2 * u)); }
    return prof[prof.length - 1][1];
  };
  const r0 = prof[0][1], r1 = prof[prof.length - 1][1], c0 = o.c0 ?? 0.7, c1 = o.c1 ?? 0.8, n = 30, pts = [];
  for (let k = 0; k <= 6; k++) { const a = k / 6 * Math.PI / 2; pts.push(V2(Math.max(1e-4, r1 * Math.sin(a)), -len - r1 * c1 * Math.cos(a))); }
  for (let i = 1; i < n; i++) { const t = 1 - i / n; pts.push(V2(R(t), -t * len)); }
  for (let k = 0; k <= 6; k++) { const a = k / 6 * Math.PI / 2; pts.push(V2(Math.max(1e-4, r0 * Math.cos(a)), r0 * c0 * Math.sin(a))); }
  return new THREE.LatheGeometry(pts, o.seg || 20, o.phi0 || 0, o.phiLen || Math.PI * 2);
}
// open shell around a limb from t0..t1 (greaves, bracers, cloth)
function shellGeo(len, prof, t0, t1, grow, o = {}) {
  const pts = [], n = 16;
  for (let i = 0; i <= n; i++) { const t = lerp(t1, t0, i / n); let r = prof[0][1]; for (let j = 1; j < prof.length; j++) if (t <= prof[j][0]) { const [a, ra] = prof[j - 1], [b, rb] = prof[j]; r = lerp(ra, rb, (t - a) / (b - a)); break; } else r = prof[j][1]; pts.push(V2(r + grow, -t * len)); }
  return new THREE.LatheGeometry(pts, o.seg || 20, o.phi0 || 0, o.phiLen || Math.PI * 2);
}
// vertical body of revolution from [[y, r]] listed bottom to top
const bodyGeo = (yr, seg = 28, phi0 = 0, phiLen = Math.PI * 2) => new THREE.LatheGeometry(yr.map(([y, r]) => V2(Math.max(1e-4, r), y)), seg, phi0, phiLen);
function bez(p0, p1, p2, p3, n = 10) { const o = []; for (let i = 0; i <= n; i++) { const t = i / n, u = 1 - t; o.push([u * u * u * p0[0] + 3 * u * u * t * p1[0] + 3 * u * t * t * p2[0] + t * t * t * p3[0], u * u * u * p0[1] + 3 * u * u * t * p1[1] + 3 * u * t * t * p2[1] + t * t * t * p3[1]]); } return o; }
function shapeGeo(pts) { const s = new THREE.Shape(); s.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) s.lineTo(pts[i][0], pts[i][1]); return new THREE.ShapeGeometry(s); }
const ellGeo = (rx, ry, n = 28) => { const p = []; for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2; p.push([Math.cos(a) * rx, Math.sin(a) * ry]); } return shapeGeo(p); };
// thick tapered stroke along a polyline -> flat shape
function strokeGeo(pts, w0, w1, wMid = null) {
  const L = [], R = [], n = pts.length;
  for (let i = 0; i < n; i++) {
    const p = pts[Math.max(0, i - 1)], q = pts[Math.min(n - 1, i + 1)];
    let nx = -(q[1] - p[1]), ny = q[0] - p[0]; const l = Math.hypot(nx, ny) || 1; nx /= l; ny /= l;
    const t = i / (n - 1); const w = wMid == null ? lerp(w0, w1, t) : (t < 0.5 ? lerp(w0, wMid, t * 2) : lerp(wMid, w1, t * 2 - 1));
    L.push([pts[i][0] + nx * w / 2, pts[i][1] + ny * w / 2]); R.push([pts[i][0] - nx * w / 2, pts[i][1] - ny * w / 2]);
  }
  return shapeGeo([...L, ...R.reverse()]);
}
const RC = new THREE.Raycaster();
// first hit on obj when looking along -z (or `dir`) through (x,y); returns local point + normal of obj's parent space
function hit(obj, x, y, dir = V3(0, 0, -1), from = 2) {
  obj.updateMatrixWorld(true);
  RC.set(V3(x, y, 0).addScaledVector(dir, -from), dir);
  const h = RC.intersectObject(obj, false)[0];
  if (!h) return { p: V3(x, y, 0), n: V3(0, 0, 1) };
  return { p: h.point, n: h.face.normal.clone().transformDirection(obj.matrixWorld) };
}
function stick(group, parent, at, standoff = 0.0025) { group.position.copy(at.p).addScaledVector(at.n, standoff); parent.add(group); group.lookAt(group.position.clone().add(at.n)); return group; }

// ---------- the head: one sculpted mesh (brow ridge, eye sockets, cheekbones, nose, lips, chin, square jaw),
// real eyeballs in the sockets, eyelids that open and close per expression, brows as hair strips.
const gs = (d, s) => Math.exp(-(d * d) / (2 * s * s));
const clamp01 = v => (v < 0 ? 0 : v > 1 ? 1 : v);
function headGeo(sx, sy, sz, jaw = 0.55, th0 = 0, thL = Math.PI, F = {}) {
  const g = new THREE.SphereGeometry(1, 128, 96, 0, Math.PI * 2, th0, thL), p = g.attributes.position;
  const nose = F.nose ?? 1, ridge = F.ridge ?? 1, cheek = F.cheek ?? 1, chin = F.chin ?? 1, lips = F.lips ?? 1, sq = F.square ?? 0, ex = F.eyeX ?? 0.4, ey = F.eyeY ?? -0.02;
  for (let i = 0; i < p.count; i++) {
    let x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    if (y < 0.15) { const t = Math.min(1, (0.15 - y) / 1.15); x *= 1 - jaw * Math.pow(t, 1.25); if (z < 0) z *= 1 - 0.45 * t; else z += 0.13 * t * t * Math.max(0, z); }
    if (y < 0) y *= 1.28;
    if (z > 0.68) z = 0.68 + (z - 0.68) * 0.7;
    x *= 1 + sq * 0.14 * gs(y + 0.82, 0.16) * clamp01(Math.abs(x) * 3);
    const w = clamp01((z - 0.25) / 0.3); // only the front of the head carries the face
    if (w > 0) {
      let dz = 0;
      dz += ridge * 0.075 * gs(y - 0.2, 0.065) * (0.75 + 0.25 * gs(Math.abs(x) - 0.38, 0.2));
      for (const s of [-1, 1]) {
        dz -= 0.1 * gs(x - s * ex, 0.15) * gs(y - ey, 0.1);
        dz += cheek * 0.055 * gs(x - s * 0.56, 0.13) * gs(y + 0.2, 0.1);
        dz += nose * 0.045 * gs(x - s * 0.12, 0.05) * gs(y + 0.37, 0.04);
        dz -= 0.02 * gs(x - s * 0.3, 0.05) * gs(y + 0.62, 0.12) * clamp01(1 - Math.abs(y + 0.62) * 4); // nasolabial fold
      }
      const nt = clamp01((0.1 - y) / 0.46);
      const np = y > -0.36 ? 0.04 + 0.19 * Math.pow(nt, 1.4) : 0.23 * gs(y + 0.36, 0.05);
      dz += nose * np * gs(x, 0.065 + 0.06 * nt) * (y > 0.1 ? gs(y - 0.1, 0.05) : 1);
      dz -= 0.03 * gs(x, 0.1) * gs(y + 0.47, 0.03); // under the nose
      dz += lips * 0.042 * gs(x, 0.2) * gs(y + 0.7, 0.045);
      dz += lips * 0.048 * gs(x, 0.17) * gs(y + 0.86, 0.05);
      dz -= 0.022 * gs(x, 0.24) * gs(y + 0.78, 0.016);
      dz -= 0.02 * gs(x, 0.16) * gs(y + 0.95, 0.03); // under the lower lip
      dz += chin * 0.065 * gs(x, 0.2) * gs(y + 1.06, 0.09);
      z += w * dz;
    }
    p.setXYZ(i, x * sx, y * sy, z * sz);
  }
  g.computeVertexNormals(); return g;
}
// eyeball texture: sclera, fibrous iris with a dark limbal ring, pupil; front of the sphere is u = 0.25
const EYETEX = {};
function eyeTex(iris, irisDk) {
  const k = iris + irisDk; if (EYETEX[k]) return EYETEX[k];
  const c = document.createElement('canvas'); c.width = 512; c.height = 256; const g = c.getContext('2d');
  const sc = g.createLinearGradient(0, 0, 512, 0);
  sc.addColorStop(0, '#c9a9a0'); sc.addColorStop(0.25, '#e4dbd0'); sc.addColorStop(0.5, '#c9a9a0'); sc.addColorStop(1, '#c9a9a0');
  g.fillStyle = sc; g.fillRect(0, 0, 512, 256);
  const cx = 128, cy = 128, R = 30;
  let rg = g.createRadialGradient(cx, cy, 4, cx, cy, R);
  rg.addColorStop(0, irisDk); rg.addColorStop(0.35, iris); rg.addColorStop(0.8, iris); rg.addColorStop(1, '#141010');
  g.fillStyle = rg; g.beginPath(); g.arc(cx, cy, R, 0, 7); g.fill();
  g.strokeStyle = 'rgba(255,240,210,0.18)'; g.lineWidth = 1;
  for (let i = 0; i < 70; i++) { const a = i / 70 * 6.283; g.beginPath(); g.moveTo(cx + Math.cos(a) * 9, cy + Math.sin(a) * 9); g.lineTo(cx + Math.cos(a + 0.05) * (R - 3), cy + Math.sin(a + 0.05) * (R - 3)); g.stroke(); }
  g.fillStyle = '#080606'; g.beginPath(); g.arc(cx, cy, 10, 0, 7); g.fill();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  return (EYETEX[k] = t);
}
const EXPR = {
  neutral: { brow: 0.1, by: 0, up: 0.4, lo: 0.36, mouth: 'line' },
  calm: { brow: -0.02, by: 0.0008, up: 0.43, lo: 0.37, mouth: 'soft' },
  angry: { brow: 0.38, by: -0.0022, up: 0.47, lo: 0.4, mouth: 'grit', furrow: true },
  shout: { brow: 0.46, by: -0.002, up: 0.43, lo: 0.35, mouth: 'shout', furrow: true },
  smirk: { brow: 0.05, by: 0, up: 0.45, lo: 0.39, mouth: 'smirk', asym: true },
  surprise: { brow: -0.24, by: 0.0045, up: 0.3, lo: 0.32, mouth: 'o' },
};
function makeHead(o) {
  const head = new THREE.Group();
  const skin = o.skinMat || cel(o.skin);
  const F = o.face || {};
  const skull = M(headGeo(o.hw, o.hh, o.hd, o.jaw, 0, Math.PI, F), skin);
  head.add(skull);
  // ears: outer rim + inner bowl
  for (const s of [-1, 1]) {
    const ear = new THREE.Group(); ear.position.set(s * o.hw * 0.92, -o.hh * 0.14, -o.hd * 0.1); ear.rotation.y = s * 0.35; head.add(ear);
    ear.add(M(new THREE.SphereGeometry(1, 16, 12), skin, { scale: [0.007, 0.028, 0.018] }));
    ear.add(M(new THREE.TorusGeometry(0.013, 0.0035, 6, 16, Math.PI * 1.4), skin, { pos: [s * 0.004, 0.002, 0], rot: [0, s * Math.PI / 2, Math.PI * 0.35], scale: [1, 1.5, 1] }));
  }
  // eyes: textured eyeballs set in the sockets, lids rebuilt per expression
  const E = o.eye, re = E.r, sides = [];
  const eyeMat = new THREE.MeshStandardMaterial({ map: eyeTex(E.iris, E.irisDk), roughness: 0.12 });
  for (const s of [-1, 1]) {
    const at = hit(skull, s * E.x, E.y);
    const c = at.p.clone().add(V3(0, 0, -re * 0.42));
    const ball = M(new THREE.SphereGeometry(re, 32, 20), eyeMat, { shadow: false }); ball.position.copy(c); ball.rotation.y = -s * 0.06; head.add(ball);
    const lids = new THREE.Group(); lids.position.copy(c); lids.rotation.z = s * -(E.tilt || 0.08); head.add(lids);
    // brow: two hair strips (thick inner, tapering outer) laid on the ridge
    const bAt = hit(skull, s * E.x * 1.05, E.y + 0.024);
    const brow = new THREE.Group(); brow.position.copy(bAt.p).addScaledVector(bAt.n, 0.0012); head.add(brow);
    const bm = cel(o.browCol || '#1a120e', { rough: 0.95 });
    brow.add(M(new THREE.CapsuleGeometry(E.browW, 0.012, 4, 8), bm, { pos: [-s * 0.006, 0, 0], rot: [0, 0, Math.PI / 2], scale: [1, 1, 0.55], shadow: false }));
    brow.add(M(new THREE.CapsuleGeometry(E.browW * 0.7, 0.014, 4, 8), bm, { pos: [s * 0.009, -0.001, -0.001], rot: [0, 0, Math.PI / 2 + s * 0.25], scale: [1, 1, 0.55], shadow: false }));
    brow.rotation.y = s * 0.3;
    sides.push({ s, ball, lids, brow, by0: brow.position.y });
  }
  const lashMat = cel('#1a110d', { rough: 0.9 });
  function buildLids(up, lo) {
    for (const sd of sides) {
      sd.lids.traverse(m => m.geometry && m.geometry.dispose()); sd.lids.clear();
      const U = new THREE.SphereGeometry(re * 1.12, 32, 12, 0, Math.PI * 2, 0, Math.PI * up);
      sd.lids.add(M(U, skin, { rot: [0.12, 0, 0], shadow: false }));
      const L = new THREE.SphereGeometry(re * 1.08, 32, 8, 0, Math.PI * 2, Math.PI * (1 - lo), Math.PI * lo);
      sd.lids.add(M(L, skin, { rot: [-0.08, 0, 0], shadow: false }));
      // lash line along the front of the upper lid edge
      const rr = re * 1.13 * Math.sin(Math.PI * up), yy = re * 1.13 * Math.cos(Math.PI * up);
      const lash = M(new THREE.TorusGeometry(rr, 0.00075, 4, 24, Math.PI * 0.9), lashMat, { pos: [0, yy, 0], rot: [Math.PI / 2, 0, Math.PI * 0.05], shadow: false });
      const holder = new THREE.Group(); holder.rotation.x = 0.12; holder.add(lash); sd.lids.add(holder);
      // lid crease above
      const cr = M(new THREE.TorusGeometry(re * 1.2, 0.0005, 4, 20, Math.PI * 0.8), new THREE.MeshStandardMaterial({ color: '#3a2016', transparent: true, opacity: 0.5 }), { pos: [0, re * 0.35, 0], rot: [Math.PI / 2 - 0.35, 0, Math.PI * 0.1], shadow: false });
      sd.lids.add(cr);
    }
  }
  // stubble shell follows the sculpt exactly
  if (o.stubble) head.add(M(headGeo(o.hw * 1.01, o.hh * 1.01, o.hd * 1.01, o.jaw, Math.PI * 0.66, Math.PI * 0.34, F), new THREE.MeshStandardMaterial({ color: o.stubble, roughness: 1, transparent: true, opacity: 0.32, depthWrite: false }), { shadow: false }));
  // mouths: the lips are sculpted; these are the parting line, teeth and open-mouth shapes
  const mAt = hit(skull, 0, o.mouthY);
  const mouth = stick(new THREE.Group(), head, mAt, 0.0012);
  const mw = o.mouthW, lip = '#3a1714', MO = {};
  MO.line = M(strokeGeo(bez([-mw / 2, 0.0004], [-mw / 4, -0.0008], [mw / 4, -0.0008], [mw / 2, 0.0004], 8), 0.0004, 0.0004, 0.0012), flat(lip), { shadow: false });
  MO.soft = M(strokeGeo(bez([-mw * 0.42, 0.0008], [-mw / 6, -0.0008], [mw / 6, -0.0008], [mw * 0.42, 0.0008], 8), 0.0003, 0.0003, 0.001), flat(lip), { shadow: false });
  MO.smirk = M(strokeGeo(bez([-mw / 2, -0.0008], [-mw / 5, -0.0012], [mw / 5, -0.0004], [mw / 2, 0.0028], 8), 0.0004, 0.0006, 0.0012), flat(lip), { shadow: false });
  MO.grit = new THREE.Group();
  MO.grit.add(M(shapeGeo([...bez([-mw / 2, 0.0025], [-mw / 4, 0.0045], [mw / 4, 0.0045], [mw / 2, 0.0025], 8), ...bez([mw / 2, -0.0035], [mw / 4, -0.006], [-mw / 4, -0.006], [-mw / 2, -0.0035], 8)]), flat('#1e0b0c'), { shadow: false }));
  MO.grit.add(M(new THREE.PlaneGeometry(mw * 0.84, 0.0062), flat('#cfc4b2'), { pos: [0, 0, 0.0003], shadow: false }));
  for (let i = -3; i <= 3; i++) MO.grit.add(M(new THREE.PlaneGeometry(0.0003, 0.006), flat('#8a7c6c'), { pos: [i * mw * 0.11, 0, 0.0005], shadow: false }));
  MO.grit.add(M(new THREE.PlaneGeometry(mw * 0.84, 0.0004), flat('#5a4a40'), { pos: [0, 0, 0.0006], shadow: false }));
  MO.shout = new THREE.Group();
  const shp = [...bez([-mw * 0.52, 0.003], [-mw * 0.3, 0.0065], [mw * 0.3, 0.0065], [mw * 0.52, 0.003], 8), ...bez([mw * 0.4, -0.011], [mw * 0.2, -0.021], [-mw * 0.2, -0.021], [-mw * 0.4, -0.011], 8)];
  MO.shout.add(M(shapeGeo(shp), flat('#180808'), { shadow: false }));
  MO.shout.add(M(ellGeo(mw * 0.24, 0.005), flat('#7a2a2a'), { pos: [0, -0.014, 0.0003], shadow: false }));
  MO.shout.add(M(new THREE.PlaneGeometry(mw * 0.7, 0.0034), flat('#cfc4b2'), { pos: [0, 0.0038, 0.0004], shadow: false }));
  MO.shout.add(M(new THREE.PlaneGeometry(mw * 0.56, 0.0024), flat('#bdb2a0'), { pos: [0, -0.0165, 0.0004], shadow: false }));
  MO.o = M(ellGeo(mw * 0.18, 0.0055), flat('#1e0b0c'), { shadow: false });
  for (const k in MO) { MO[k].visible = false; mouth.add(MO[k]); }
  // frown furrows between the brows
  const fAt = hit(skull, 0, E.y + 0.03);
  const furrow = stick(new THREE.Group(), head, fAt, 0.0009);
  const fm = new THREE.MeshStandardMaterial({ color: '#2a140c', transparent: true, opacity: 0.55, side: THREE.DoubleSide });
  for (const s of [-1, 1]) furrow.add(M(strokeGeo([[s * 0.003, 0.006], [s * 0.0035, 0], [s * 0.0025, -0.006]], 0.0002, 0.0002, 0.0008), fm, { shadow: false }));
  furrow.add(M(strokeGeo([[-0.012, 0.012], [0, 0.0135], [0.012, 0.012]], 0.0002, 0.0002, 0.0006), fm, { shadow: false }));
  head.userData = { skull, sides, MO };
  let lastLid = '';
  head.setExpr = (name = 'neutral') => {
    const e = EXPR[name] || EXPR.neutral;
    for (const k in MO) MO[k].visible = k === e.mouth;
    furrow.visible = !!e.furrow;
    const key = e.up + ':' + e.lo; if (key !== lastLid) { buildLids(e.up, e.lo); lastLid = key; }
    for (const sd of sides) {
      const extra = e.asym && sd.s > 0 ? -0.25 : 0;
      sd.brow.rotation.z = sd.s * (e.brow + extra);
      sd.brow.position.y = sd.by0 + e.by + (e.asym && sd.s > 0 ? 0.002 : 0);
    }
  };
  head.setExpr('neutral');
  return head;
}

// spiky anime hair lock: a flattened curved cone
function lock(len, r, mat, bend = 0.35) {
  const g = new THREE.ConeGeometry(r, len, 7, 4); g.translate(0, -len / 2, 0);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const y = p.getY(i), t = -y / len; p.setZ(i, p.getZ(i) * 0.55 + bend * len * t * t); }
  g.computeVertexNormals();
  return ink(M(g, mat), 0.003);
}

// ---------- the body rig
function makeBody(o) {
  const root = new THREE.Group(), pelvis = new THREE.Group(); pelvis.position.y = o.pelvisY; root.add(pelvis);
  const skin = cel(o.skin);
  const spine = new THREE.Group(); pelvis.add(spine);
  const torso = ink(M(bodyGeo(o.torso), skin, { scale: [o.tw, 1, o.td] }));
  spine.add(torso);
  const neck = new THREE.Group(); neck.position.y = o.neckY; spine.add(neck);
  neck.add(ink(M(limbGeo(o.neckLen, [[0, o.neckR], [1, o.neckR * 1.08]], { c0: 0.3, c1: 0.3 }), skin, { pos: [0, o.neckLen, 0] })));
  if (o.traps) spine.add(ink(M(new THREE.ConeGeometry(o.traps, o.neckLen * 1.2, 18), skin, { pos: [0, o.neckY - 0.01, -0.01], scale: [1.25, 1, 0.55] })));
  const headPivot = new THREE.Group(); headPivot.position.y = o.neckLen; neck.add(headPivot);
  const head = makeHead(o.headOpts); head.position.y = o.headLift; headPivot.add(head);

  const arm = s => {
    const sh = new THREE.Group(); sh.position.set(s * o.shX, o.shY, 0); spine.add(sh);
    const ua = ink(M(limbGeo(o.ua, o.uaProf), cel(o.armSkin || o.skin))); sh.add(ua);
    sh.add(ink(M(new THREE.SphereGeometry(1, 18, 14), cel(o.armSkin || o.skin), { pos: [s * 0.012, -0.02, 0], scale: [o.delt * 1.05, o.delt * 1.15, o.delt] })));
    const el = new THREE.Group(); el.position.y = -o.ua; sh.add(el);
    el.add(ink(M(limbGeo(o.fa, o.faProf), skin)));
    const wr = new THREE.Group(); wr.position.y = -o.fa; el.add(wr);
    const hand = new THREE.Group(); wr.add(hand);
    const k = o.hand;
    hand.add(ink(M(new THREE.SphereGeometry(1, 16, 12), skin, { pos: [0, -k * 0.9, 0.004], scale: [k * 0.78, k * 1.0, k * 0.9] }), 0.004));
    hand.add(ink(M(new THREE.CapsuleGeometry(k * 0.24, k * 0.5, 4, 8), skin, { pos: [-s * k * 0.55, -k * 0.75, k * 0.45], rot: [0.5, 0, s * 0.5] }), 0.003));
    for (let f = 0; f < 4; f++) hand.add(M(new THREE.CapsuleGeometry(k * 0.17, k * 0.25, 3, 6), skin, { pos: [0, -k * (1.35 + 0), k * (-0.45 + f * 0.3)], rot: [Math.PI / 2, 0, 0], scale: [1.2, 1, 1] }));
    const grip = new THREE.Group(); grip.position.set(0, -k * 1.0, 0); hand.add(grip);
    return { sh, el, wr, hand, grip, ua };
  };
  const leg = s => {
    const hp = new THREE.Group(); hp.position.set(s * o.hipX, -0.02, 0); pelvis.add(hp);
    hp.add(ink(M(limbGeo(o.th, o.thProf), skin)));
    const kn = new THREE.Group(); kn.position.y = -o.th; hp.add(kn);
    kn.add(ink(M(limbGeo(o.sh, o.shProf), skin)));
    kn.add(ink(M(new THREE.SphereGeometry(1, 14, 10), skin, { pos: [0, -o.sh * 0.3, -o.shProf[1][1] * 0.45], scale: [o.shProf[1][1] * 0.75, o.sh * 0.2, o.shProf[1][1] * 0.7] }), 0.003));
    const an = new THREE.Group(); an.position.y = -o.sh; kn.add(an);
    const fr = o.foot;
    an.add(ink(M(new THREE.CapsuleGeometry(fr * 0.34, fr * 1.45, 4, 10), cel(o.footSkin || o.skin), { pos: [0, -fr * 0.42, fr * 0.55], rot: [Math.PI / 2, 0, 0], scale: [1.15, 1, 0.62] }), 0.004));
    an.add(M(new THREE.BoxGeometry(fr * 0.8, fr * 0.1, fr * 2.35), cel(o.sole || '#3b2416'), { pos: [0, -fr * 0.66, fr * 0.55] }));
    return { hp, kn, an };
  };
  const A = { L: arm(1), R: arm(-1) }, L = { L: leg(1), R: leg(-1) };
  const c = { root, pelvis, spine, torso, neck, headPivot, head, arm: A, leg: L, o, after: [] };
  c.pose = (P = {}) => {
    const d = (v, def) => (v === undefined ? def : v);
    pelvis.position.set(d(P.px, 0), o.pelvisY - d(P.drop, 0), d(P.pz, 0));
    pelvis.rotation.set(...d(P.pelvis, [0, 0, 0]));
    spine.rotation.set(...d(P.spine, [0, 0, 0]));
    neck.rotation.set(...d(P.neck, [0, 0, 0]));
    headPivot.rotation.set(...d(P.head, [0, 0, 0]));
    A.L.sh.rotation.set(...d(P.shL, [0.05, 0, 0.12])); A.L.el.rotation.x = d(P.elL, -0.2); A.L.wr.rotation.set(...d(P.wrL, [0, 0, 0]));
    A.R.sh.rotation.set(...d(P.shR, [0.05, 0, -0.12])); A.R.el.rotation.x = d(P.elR, -0.2); A.R.wr.rotation.set(...d(P.wrR, [0, 0, 0]));
    L.L.hp.rotation.set(...d(P.hipL, [0, 0, 0.035])); L.L.kn.rotation.x = d(P.knL, 0.03); L.L.an.rotation.x = d(P.anL, -0.03);
    L.R.hp.rotation.set(...d(P.hipR, [0, 0, -0.035])); L.R.kn.rotation.x = d(P.knR, 0.03); L.R.an.rotation.x = d(P.anR, -0.03);
    head.setExpr(d(P.expr, 'neutral'));
    root.updateMatrixWorld(true);
    c.after.forEach(f => f(P));
  };
  return c;
}

// skirt split in two halves that follow their own thigh (no legs through cloth)
function splitSkirt(c, prof, mat, o = {}) {
  const halves = [];
  for (const s of [1, -1]) {
    const piv = new THREE.Group(); piv.position.set(0, -0.02, 0); c.pelvis.add(piv);
    const geo = bodyGeo(prof, 24, (s > 0 ? 0 : Math.PI) - 0.22, Math.PI + 0.44);
    const g2 = s > 0 ? 1 : 1.012;
    const sk = ink(M(geo, mat, { pos: [0, 0.02, 0], scale: [(o.sx || 1) * g2, 1, (o.sz || 0.8) * g2] }), 0.004);
    piv.add(sk); halves.push({ s, piv, sk });
    if (o.strips) for (let i = 0; i < o.strips; i++) {
      const a = (s > 0 ? 0 : Math.PI) + (i + 0.5) / o.strips * Math.PI, y0 = prof[prof.length - 2][0], r = o.stripR;
      const st = ink(M(new THREE.BoxGeometry(0.042, o.stripLen, 0.012), cel(o.stripCol), { pos: [Math.sin(a) * r * (o.sx || 1), y0 - o.stripLen / 2 + 0.02, Math.cos(a) * r * (o.sz || 0.8)], rot: [0, a, 0] }), 0.003);
      st.add(M(new THREE.SphereGeometry(0.008, 6, 5), cel('#e7b552'), { pos: [0, -o.stripLen / 2 + 0.014, 0.007] }));
      piv.add(st);
    }
  }
  c.after.push(() => {
    for (const h of halves) {
      const hp = (h.s > 0 ? c.leg.L : c.leg.R).hp.rotation;
      const fwd = hp.x < 0 ? (o.front ?? 0.75) : (o.back ?? 0.55);
      h.piv.rotation.set(hp.x * fwd, 0, hp.z * 0.6);
    }
  });
  return halves;
}

// ---------- props
export function makeChain(n = 9) {
  const g = new THREE.Group(), m = cel('#585d66');
  for (let i = 0; i < n; i++) { const l = ink(M(new THREE.TorusGeometry(0.026, 0.008, 6, 12), m, { pos: [0, -0.02 - i * 0.04, 0], rot: [0, i % 2 ? Math.PI / 2 : 0, 0], scale: [0.8, 1.3, 1] }), 0.003); g.add(l); }
  g.add(ink(M(new THREE.TorusGeometry(0.045, 0.011, 8, 16, Math.PI * 1.6), cel('#454950'), { pos: [0, -0.02 - n * 0.04 - 0.03, 0], rot: [0, 0, Math.PI * 0.7] }), 0.003));
  return g;
}
export function makeClub() {
  const g = new THREE.Group();
  g.add(ink(M(new THREE.CylinderGeometry(0.02, 0.017, 0.78, 10), cel('#6b4426'), { pos: [0, 0.22, 0] }), 0.004));
  g.add(ink(M(new THREE.CylinderGeometry(0.05, 0.04, 0.2, 14), cel('#c8913f'), { pos: [0, 0.66, 0] }), 0.004));
  g.add(ink(M(new THREE.SphereGeometry(0.05, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2), cel('#c8913f'), { pos: [0, 0.76, 0] }), 0.004));
  for (const y of [0.6, 0.72]) g.add(M(new THREE.TorusGeometry(0.05, 0.007, 6, 14), cel('#8a5f2a'), { pos: [0, y, 0], rot: [Math.PI / 2, 0, 0] }));
  g.add(M(new THREE.TorusGeometry(0.02, 0.006, 6, 12), cel('#3b2416'), { pos: [0, -0.15, 0], rot: [Math.PI / 2, 0, 0] }));
  return g;
}

// ---------- Kratos
export function makeGameKratos() {
  const bronze = cel('#7e5a2c'), bronzeDk = cel('#5e4220'), blue = cel('#27446e', { side: THREE.DoubleSide, rough: 0.9 }), teal = cel('#1f3d44', { side: THREE.DoubleSide, rough: 0.95 }), hair = cel('#16100d', { rough: 0.8 }), leather = cel('#4a2d1a', { rough: 0.85 });
  const c = makeBody({
    skin: '#a36c47', pelvisY: 0.985,
    torso: [[-0.09, 0], [-0.07, 0.106], [0, 0.155], [0.08, 0.16], [0.17, 0.144], [0.28, 0.172], [0.38, 0.205], [0.45, 0.216], [0.5, 0.2], [0.55, 0.14], [0.58, 0.075], [0.59, 0]],
    tw: 1.26, td: 0.72, neckY: 0.55, neckLen: 0.08, neckR: 0.064, traps: 0.18, shX: 0.235, shY: 0.465, delt: 0.082,
    ua: 0.31, uaProf: [[0, 0.066], [0.3, 0.071], [0.55, 0.064], [0.85, 0.05], [1, 0.046]],
    fa: 0.28, faProf: [[0, 0.05], [0.2, 0.055], [0.5, 0.046], [0.85, 0.034], [1, 0.031]], hand: 0.056,
    hipX: 0.096, th: 0.45, thProf: [[0, 0.096], [0.2, 0.098], [0.55, 0.082], [0.85, 0.061], [1, 0.054]],
    sh: 0.44, shProf: [[0, 0.054], [0.25, 0.064], [0.5, 0.055], [0.85, 0.035], [1, 0.032]], foot: 0.078, footSkin: '#a36c47',
    headLift: 0.112,
    headOpts: {
      skin: '#a36c47', hw: 0.09, hh: 0.1, hd: 0.1, jaw: 0.3, mouthY: -0.08, mouthW: 0.032, stubble: '#2a1c16',
      eye: { x: 0.036, y: -0.002, r: 0.0118, tilt: 0.08, iris: '#7d8f96', irisDk: '#2f3c42', browW: 0.0032 },
      face: { nose: 1, ridge: 1.25, cheek: 1, chin: 1.1, lips: 0.9, square: 1, eyeX: 0.4, eyeY: -0.02 },
      cheekLine: '#7a4a30', browCol: '#1a120e',
    },
  });
  const { spine, head } = c;
  // bronze muscle cuirass: shell + sculpted pecs and abs
  const cu = ink(M(bodyGeo([[0.06, 0.166], [0.17, 0.152], [0.28, 0.181], [0.38, 0.214], [0.45, 0.225], [0.5, 0.209], [0.535, 0.16]], 28), bronze, { scale: [1.27, 1, 0.75] }));
  spine.add(cu);
  for (const s of [-1, 1]) {
    const pe = hit(cu, s * 0.075, 0.405); spine.add(ink(M(new THREE.SphereGeometry(1, 16, 12), bronze, { pos: [pe.p.x, pe.p.y, pe.p.z - 0.022], scale: [0.078, 0.052, 0.036], rot: [0, 0, s * -0.15] }), 0.003));
    for (let r = 0; r < 3; r++) { const ab = hit(cu, s * 0.034, 0.31 - r * 0.062); spine.add(ink(M(new THREE.SphereGeometry(1, 12, 10), bronze, { pos: [ab.p.x, ab.p.y, ab.p.z - 0.012], scale: [0.04, 0.027, 0.014] }), 0.0025)); }
  }
  spine.add(ink(M(new THREE.TorusGeometry(0.168, 0.018, 8, 30), bronzeDk, { pos: [0, 0.07, 0], rot: [Math.PI / 2, 0, 0], scale: [1.2, 0.73, 1] }), 0.003));
  for (const s of [-1, 1]) spine.add(ink(M(new THREE.BoxGeometry(0.07, 0.025, 0.22), bronze, { pos: [s * 0.14, 0.545, 0], rot: [0, 0, s * -0.35] }), 0.003));
  // cloak from the shoulders
  const cape = new THREE.Group(); cape.position.set(0, 0.52, -0.02); spine.add(cape);
  cape.add(M(new THREE.CylinderGeometry(0.15, 0.27, 0.82, 20, 4, true, Math.PI - 1.25, 2.5), teal, { pos: [0, -0.41, 0], scale: [1.45, 1, 1.05] }));
  for (const s of [-1, 1]) cape.add(ink(M(new THREE.CylinderGeometry(0.022, 0.022, 0.012, 14), cel('#c9a227'), { pos: [s * 0.17, 0.0, 0.11], rot: [Math.PI / 2, 0, 0] }), 0.003));
  c.after.push(P => { cape.rotation.x = 0.14 + (P.capeLift || 0) + Math.max(0, -(c.leg.R.hp.rotation.x + c.leg.L.hp.rotation.x)) * 0.1; });
  // blue chiton skirt + leather pteruges, in two halves
  splitSkirt(c, [[-0.3, 0.215], [-0.15, 0.195], [0, 0.168], [0.08, 0.158]], blue, { sx: 1.12, sz: 0.82, strips: 6, stripR: 0.18, stripLen: 0.2, stripCol: '#4a2d1a' });
  c.pelvis.add(ink(M(new THREE.TorusGeometry(0.15, 0.02, 8, 28), leather, { pos: [0, 0.075, 0], rot: [Math.PI / 2, 0, 0], scale: [1.18, 0.75, 1] }), 0.003));
  // bronze bracers and greaves, sandal straps
  for (const s of ['L', 'R']) {
    const A = c.arm[s], Lg = c.leg[s];
    A.el.add(ink(M(shellGeo(0.28, c.o.faProf, 0.42, 0.95, 0.006), bronze), 0.003));
    Lg.kn.add(ink(M(shellGeo(0.44, c.o.shProf, 0.08, 0.9, 0.007), bronze), 0.003));
    Lg.an.add(M(new THREE.TorusGeometry(0.034, 0.007, 6, 14), leather, { pos: [0, 0.0, 0], rot: [Math.PI / 2, 0, 0], scale: [1, 1.2, 1] }));
    A.sh.add(M(new THREE.TorusGeometry(0.058, 0.008, 6, 16), bronzeDk, { pos: [0, -0.1, 0], rot: [Math.PI / 2, 0, 0] }));
  }
  // hair: dark spiky locks around the back and a fringe under the pushed-up helmet
  const H = head;
  for (let i = 0; i < 7; i++) {
    const a = Math.PI * (0.72 + i * 0.093);
    const l = lock(0.06 + (i % 3) * 0.01, 0.03, hair, 0.5);
    l.position.set(Math.sin(a) * 0.07, 0.045, Math.cos(a) * 0.08);
    l.rotation.set(-0.5 + Math.cos(a) * 0.3, a, 0); l.rotateX(0.25); H.add(l);
  }
  H.add(ink(M(new THREE.SphereGeometry(1, 28, 18, 0, Math.PI * 2, 0, Math.PI * 0.55), hair, { pos: [0, 0.008, -0.004], rot: [-0.42, 0, 0], scale: [0.09, 0.106, 0.104] }), 0.003));
  for (const [x, len, rz] of [[-0.05, 0.05, 0.35], [-0.022, 0.06, 0.12], [0.01, 0.055, -0.08], [0.04, 0.05, -0.3], [0.064, 0.04, -0.5]]) {
    const l = lock(len, 0.018, hair, 0.12); l.position.set(x, 0.075, 0.07); l.rotation.set(-0.35, 0, rz); H.add(l);
  }
  // pushed-up bronze crested helmet
  const helm = new THREE.Group(); helm.position.set(0, 0.06, -0.012); helm.rotation.x = -0.5; H.add(helm);
  helm.add(ink(M(new THREE.SphereGeometry(1, 30, 16, 0, Math.PI * 2, 0, Math.PI * 0.5), bronze, { scale: [0.097, 0.085, 0.112] }), 0.004));
  helm.add(ink(M(new THREE.TorusGeometry(1, 0.1, 6, 36), bronzeDk, { scale: [0.097, 0.112, 0.12], rot: [Math.PI / 2, 0, 0] }), 0.003));
  helm.add(ink(M(new THREE.BoxGeometry(0.03, 0.012, 0.05), bronze, { pos: [0, 0.0, 0.115] }), 0.003));
  const crest = ink(M(new THREE.CylinderGeometry(0.085, 0.085, 0.026, 24, 1, false, 0, Math.PI), cel('#7a1f1a', { rough: 0.95 }), { pos: [0, 0.075, -0.015], rot: [0, 0, Math.PI / 2], scale: [1, 1, 1] }), 0.004);
  helm.add(crest);
  helm.add(M(new THREE.BoxGeometry(0.034, 0.016, 0.2), bronzeDk, { pos: [0, 0.082, -0.01] }));
  // iron chain: coil over the left shoulder, end hanging from the right fist (always hangs straight down)
  spine.add(ink(M(new THREE.TorusGeometry(0.13, 0.024, 8, 24), cel('#585d66'), { pos: [0.16, 0.5, 0], rot: [Math.PI / 2, 0.55, 0.5], scale: [1, 1, 0.8] }), 0.003));
  const chain = makeChain(9); c.arm.R.grip.add(chain);
  const q = new THREE.Quaternion();
  c.after.push(() => { c.arm.R.grip.getWorldQuaternion(q); c.root.getWorldQuaternion(new THREE.Quaternion()); chain.quaternion.copy(q.invert()); });
  c.pose({});
  return c;
}

// ---------- Bia
export function makeGameBia() {
  const red = cel('#a33a22', { rough: 0.9 }), redDk = cel('#7d2a18', { side: THREE.DoubleSide, rough: 0.9 }), gold = cel('#c9a227'), bronze = cel('#c8913f'), hair = cel('#120e12', { rough: 0.75 }), leather = cel('#4a2d1a', { rough: 0.85 });
  const c = makeBody({
    skin: '#9c6542', pelvisY: 0.935,
    torso: [[-0.09, 0], [-0.07, 0.11], [0, 0.158], [0.08, 0.152], [0.17, 0.12], [0.27, 0.132], [0.35, 0.152], [0.42, 0.16], [0.47, 0.152], [0.51, 0.11], [0.53, 0.06], [0.54, 0]],
    tw: 1.14, td: 0.7, neckY: 0.505, neckLen: 0.1, neckR: 0.044, traps: 0.1, shX: 0.178, shY: 0.425, delt: 0.052,
    ua: 0.29, uaProf: [[0, 0.05], [0.3, 0.053], [0.6, 0.046], [0.9, 0.036], [1, 0.034]],
    fa: 0.26, faProf: [[0, 0.038], [0.2, 0.042], [0.5, 0.035], [0.85, 0.026], [1, 0.025]], hand: 0.044,
    hipX: 0.088, th: 0.435, thProf: [[0, 0.086], [0.2, 0.085], [0.55, 0.068], [0.85, 0.05], [1, 0.044]],
    sh: 0.42, shProf: [[0, 0.044], [0.25, 0.052], [0.5, 0.044], [0.85, 0.028], [1, 0.026]], foot: 0.066, footSkin: '#9c6542',
    headLift: 0.106,
    headOpts: {
      skin: '#9c6542', hw: 0.081, hh: 0.095, hd: 0.095, jaw: 0.44, mouthY: -0.075, mouthW: 0.026,
      eye: { x: 0.0324, y: -0.003, r: 0.0112, tilt: 0.1, iris: '#8a5a22', irisDk: '#3e2410', browW: 0.0024 },
      face: { nose: 0.75, ridge: 0.6, cheek: 1.1, chin: 0.8, lips: 1.15, square: 0, eyeX: 0.4, eyeY: -0.03 },
      lidLine: true, cheekLine: '#6e3f26', browCol: '#140e0c',
    },
  });
  const { spine, head } = c;
  // sleeveless peplos top (overfold), bust, gold shoulder pins, yellow sash
  spine.add(ink(M(bodyGeo([[0.05, 0.17], [0.12, 0.13], [0.2, 0.126], [0.28, 0.138], [0.35, 0.158], [0.42, 0.166], [0.47, 0.158], [0.5, 0.12]], 28), red, { scale: [1.16, 1, 0.73] })));
  for (const s of [-1, 1]) {
    spine.add(ink(M(new THREE.SphereGeometry(1, 16, 12), red, { pos: [s * 0.056, 0.365, 0.082], scale: [0.062, 0.05, 0.032] }), 0.003));
    spine.add(ink(M(new THREE.SphereGeometry(0.016, 10, 8), gold, { pos: [s * 0.12, 0.5, 0.02] }), 0.003));
  }
  const sash = ink(M(new THREE.TorusGeometry(0.168, 0.016, 8, 32), gold, { pos: [0, 0.31, 0.0], scale: [1.1, 0.64, 1] }), 0.003); sash.rotation.order = 'ZYX'; sash.rotation.set(Math.PI / 2, 0, 0.62); spine.add(sash);
  spine.add(ink(M(new THREE.TorusGeometry(0.152, 0.017, 8, 28), leather, { pos: [0, 0.135, 0], rot: [Math.PI / 2, 0, 0], scale: [1.15, 0.74, 1] }), 0.003));
  // knee-length skirt in two halves
  splitSkirt(c, [[-0.42, 0.2], [-0.25, 0.19], [-0.05, 0.168], [0.08, 0.16], [0.14, 0.15]], redDk, { sx: 1.1, sz: 0.8, front: 0.85, back: 0.6 });
  // bronze armbands, leather bracers, wrapped shins
  for (const s of ['L', 'R']) {
    const A = c.arm[s], Lg = c.leg[s];
    A.sh.add(ink(M(shellGeo(0.29, c.o.uaProf, 0.3, 0.42, 0.004), bronze), 0.003));
    A.el.add(ink(M(shellGeo(0.26, c.o.faProf, 0.55, 0.96, 0.005), leather), 0.003));
    Lg.kn.add(ink(M(shellGeo(0.42, c.o.shProf, 0.55, 0.96, 0.005), leather), 0.003));
    for (let i = 0; i < 3; i++) Lg.kn.add(M(new THREE.TorusGeometry(0.036 - i * 0.002, 0.004, 5, 14), cel('#3b2416'), { pos: [0, -0.26 - i * 0.05, 0], rot: [Math.PI / 2 + 0.15, 0, 0] }));
  }
  // hair: cap, swept bangs, side locks, gold band, high braided ponytail
  const H = head;
  H.add(ink(M(new THREE.SphereGeometry(1, 28, 18, 0, Math.PI * 2, 0, Math.PI * 0.58), hair, { pos: [0, 0.006, -0.004], rot: [-0.32, 0, 0], scale: [0.086, 0.104, 0.1] }), 0.003));
  for (const [x, len, rz, b] of [[-0.058, 0.07, 0.2, 0.1], [-0.034, 0.05, 0.5, 0.14], [-0.008, 0.045, 0.62, 0.12], [0.03, 0.04, 0.3, 0.1], [0.06, 0.065, -0.12, 0.08]]) {
    const l = lock(len, 0.02, hair, b); l.position.set(x, 0.088, 0.058); l.rotation.set(-0.55, 0, rz); H.add(l);
  }
  for (const s of [-1, 1]) { const sl = lock(0.1, 0.013, hair, 0.04); sl.position.set(s * 0.08, 0.03, 0.008); sl.rotation.set(0.05, 0, s * -0.06); H.add(sl); }
  H.add(ink(M(new THREE.TorusGeometry(1, 0.06, 6, 36), gold, { pos: [0, 0.05, -0.012], rot: [Math.PI / 2 - 0.42, 0, 0], scale: [0.088, 0.104, 0.09] }), 0.003));
  const tail = new THREE.Group(); tail.position.set(0, 0.085, -0.075); H.add(tail);
  tail.add(ink(M(new THREE.SphereGeometry(0.038, 14, 10), hair), 0.003));
  tail.add(ink(M(new THREE.TorusGeometry(0.03, 0.009, 6, 14), gold, { pos: [0, -0.004, -0.02], rot: [0.5, 0, 0] }), 0.003));
  const braid = [];
  for (let i = 0; i < 9; i++) {
    const r = 0.034 - i * 0.0022;
    const b = ink(M(new THREE.SphereGeometry(1, 12, 10), hair, { scale: [r, r * 1.25, r * 0.95] }), 0.0025); tail.add(b); braid.push(b);
  }
  const tip = lock(0.07, 0.016, hair, 0.1); tail.add(tip);
  const qh = new THREE.Quaternion(), down = V3(0, -1, 0);
  c.after.push(() => {
    // braid falls from the knot under gravity, curving off the back of the head
    tail.updateMatrixWorld(true); tail.getWorldQuaternion(qh); const inv = qh.clone().invert();
    const g = down.clone().applyQuaternion(inv), back = V3(0, 0, -1);
    let p = V3(0, -0.01, -0.03);
    braid.forEach((b, i) => { const t = i / 8; const dir = back.clone().multiplyScalar(0.9 * (1 - t) * (1 - t)).add(g.clone().multiplyScalar(0.4 + t)).normalize(); p = p.clone().addScaledVector(dir, 0.04); b.position.copy(p); b.rotation.set(0, 0, i % 2 ? 0.25 : -0.25); });
    const dir = g.clone().normalize(); tip.position.copy(p).addScaledVector(dir, 0.02); tip.quaternion.setFromUnitVectors(V3(0, -1, 0), dir);
  });
  const club = makeClub(); club.rotation.x = Math.PI * 0.5; c.arm.R.grip.add(club);
  c.pose({});
  return { ...c, club };
}

// ---------- shared poses (angles in radians). x<0 on shoulders/hips swings the limb forward.
export const POSES = {
  idle: { kratos: { expr: 'neutral' }, bia: { expr: 'calm' } },
  walk: {
    kratos: { hipL: [-0.42, 0, 0.03], knL: 0.12, anL: 0.32, hipR: [0.34, 0, -0.03], knR: 0.55, anR: -0.05, shL: [0.42, 0, 0.12], elL: -0.35, shR: [-0.4, 0, -0.12], elR: -0.45, spine: [0.05, 0.08, 0], head: [-0.02, -0.08, 0], drop: 0.025, expr: 'neutral' },
    bia: { hipL: [-0.42, 0, 0.03], knL: 0.12, anL: 0.32, hipR: [0.34, 0, -0.03], knR: 0.55, anR: -0.05, shL: [0.42, 0, 0.12], elL: -0.35, shR: [-0.4, 0, -0.12], elR: -0.45, spine: [0.05, 0.08, 0], head: [-0.02, -0.08, 0], drop: 0.025, expr: 'calm' },
  },
  action: {
    kratos: { hipL: [-0.5, 0, 0.18], knL: 0.55, anL: -0.05, hipR: [0.35, 0, -0.18], knR: 0.25, anR: -0.1, drop: 0.07, spine: [0.08, -0.2, 0], head: [-0.15, 0.15, 0], shR: [-2.5, 0, -0.25], elR: -0.35, shL: [-1.2, 0, 0.35], elL: -1.5, expr: 'shout' },
    bia: { hipL: [-0.55, 0, 0.12], knL: 0.6, anL: -0.05, hipR: [0.38, 0, -0.12], knR: 0.2, anR: -0.1, drop: 0.08, spine: [0.1, 0.25, 0], head: [0, -0.2, 0], shR: [-2.75, 0, -0.35], elR: -0.9, shL: [-1.35, 0, 0.25], elL: -0.6, expr: 'angry' },
  },
  kneel: {
    kratos: { hipL: [-1.5, 0, 0.08], knL: 1.48, anL: 0.02, hipR: [0.12, 0, -0.06], knR: 1.6, anR: 0.6, drop: 0.48, spine: [0.12, 0, 0], head: [0.05, 0, 0], shL: [-0.7, 0, 0.12], elL: -0.9, shR: [-0.15, 0, -0.15], elR: -0.25, expr: 'angry' },
    bia: { hipL: [-1.5, 0, 0.08], knL: 1.48, anL: 0.02, hipR: [0.12, 0, -0.06], knR: 1.6, anR: 0.6, drop: 0.455, spine: [0.12, 0, 0], head: [0.05, 0, 0], shL: [-0.7, 0, 0.12], elL: -0.9, shR: [-0.2, 0, -0.15], elR: -0.3, expr: 'calm' },
  },
};
