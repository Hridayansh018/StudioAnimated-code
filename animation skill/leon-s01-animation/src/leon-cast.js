// Cel-shaded anime-proportioned 3D Leon Kennedy cast + canonical S01 props.
// Reuses the 3D kit's cel toon materials, inverted-hull ink lines, lathe limbs, and skeletal FK pose system.
import { THREE, clamp, lerp } from './kit.js';

const V2 = (x, y) => new THREE.Vector2(x, y);
const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const INK = '#1d1418';

// 2-step + subtle highlight gradient cel map matching anime-cast style
const grad = (() => {
  const t = new THREE.DataTexture(new Uint8Array([122, 122, 245, 255]), 4, 1, THREE.RedFormat);
  t.minFilter = t.magFilter = THREE.NearestFilter;
  t.needsUpdate = true;
  return t;
})();

const MATS = {};
export const cel = (c, o = {}) =>
  MATS[c + JSON.stringify(o)] || (MATS[c + JSON.stringify(o)] = new THREE.MeshToonMaterial({ color: c, gradientMap: grad, ...o }));
export const flat = (c) =>
  MATS['f' + c] || (MATS['f' + c] = new THREE.MeshBasicMaterial({ color: c, side: THREE.DoubleSide }));
export const glowBasic = (c, mul = 1.8) =>
  new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(mul), toneMapped: false });

const HULLS = {};
function hullMat(w) {
  const k = w.toFixed(5);
  if (HULLS[k]) return HULLS[k];
  const m = new THREE.MeshBasicMaterial({ color: INK, side: THREE.BackSide });
  m.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader.replace('#include <begin_vertex>', `vec3 transformed = position + normalize(normal) * ${(+k).toFixed(5)};`);
  };
  m.customProgramCacheKey = () => 'hull' + k;
  return (HULLS[k] = m);
}

export function ink(m, w = 0.005) {
  const s = (Math.abs(m.scale.x) + Math.abs(m.scale.y) + Math.abs(m.scale.z)) / 3 || 1;
  const h = new THREE.Mesh(m.geometry, hullMat(w / s));
  h.castShadow = h.receiveShadow = false;
  m.add(h);
  return m;
}

export function M(geo, mat, { pos, rot, scale, shadow = true } = {}) {
  const m = new THREE.Mesh(geo, mat);
  if (pos) m.position.set(...pos);
  if (rot) m.rotation.set(...rot);
  if (scale) Array.isArray(scale) ? m.scale.set(...scale) : m.scale.setScalar(scale);
  m.castShadow = m.receiveShadow = shadow;
  return m;
}

function limbGeo(len, prof, o = {}) {
  const R = (t) => {
    if (t <= prof[0][0]) return prof[0][1];
    for (let i = 1; i < prof.length; i++) {
      if (t <= prof[i][0]) {
        const [a, ra] = prof[i - 1], [b, rb] = prof[i];
        const u = (t - a) / (b - a);
        return lerp(ra, rb, u * u * (3 - 2 * u));
      }
    }
    return prof[prof.length - 1][1];
  };
  const r0 = prof[0][1], r1 = prof[prof.length - 1][1], c0 = o.c0 ?? 0.7, c1 = o.c1 ?? 0.8, n = 24, pts = [];
  for (let k = 0; k <= 5; k++) { const a = (k / 5) * Math.PI * 0.5; pts.push(V2(Math.max(1e-4, r1 * Math.sin(a)), -len - r1 * c1 * Math.cos(a))); }
  for (let i = 1; i < n; i++) { const t = 1 - i / n; pts.push(V2(R(t), -t * len)); }
  for (let k = 0; k <= 5; k++) { const a = (k / 5) * Math.PI * 0.5; pts.push(V2(Math.max(1e-4, r0 * Math.cos(a)), r0 * c0 * Math.sin(a))); }
  return new THREE.LatheGeometry(pts, o.seg || 18);
}

const bodyGeo = (yr, seg = 24) => new THREE.LatheGeometry(yr.map(([y, r]) => V2(Math.max(1e-4, r), y)), seg);

function bez(p0, p1, p2, p3, n = 8) {
  const o = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n, u = 1 - t;
    o.push([
      u * u * u * p0[0] + 3 * u * u * t * p1[0] + 3 * u * t * t * p2[0] + t * t * t * p3[0],
      u * u * u * p0[1] + 3 * u * u * t * p1[1] + 3 * u * t * t * p2[1] + t * t * t * p3[1],
    ]);
  }
  return o;
}

function shapeGeo(pts) {
  const s = new THREE.Shape();
  s.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) s.lineTo(pts[i][0], pts[i][1]);
  return new THREE.ShapeGeometry(s);
}

const ellGeo = (rx, ry, n = 22) => {
  const p = [];
  for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2; p.push([Math.cos(a) * rx, Math.sin(a) * ry]); }
  return shapeGeo(p);
};

function strokeGeo(pts, w0, w1, wMid = null) {
  const L = [], R = [], n = pts.length;
  for (let i = 0; i < n; i++) {
    const p = pts[Math.max(0, i - 1)], q = pts[Math.min(n - 1, i + 1)];
    let nx = -(q[1] - p[1]), ny = q[0] - p[0];
    const l = Math.hypot(nx, ny) || 1;
    nx /= l; ny /= l;
    const t = i / (n - 1);
    const w = wMid == null ? lerp(w0, w1, t) : t < 0.5 ? lerp(w0, wMid, t * 2) : lerp(wMid, w1, t * 2 - 1);
    L.push([pts[i][0] + nx * w * 0.5, pts[i][1] + ny * w * 0.5]);
    R.push([pts[i][0] - nx * w * 0.5, pts[i][1] - ny * w * 0.5]);
  }
  return shapeGeo([...L, ...R.reverse()]);
}

const RC = new THREE.Raycaster();
function hit(obj, x, y, dir = V3(0, 0, -1), from = 2) {
  obj.updateMatrixWorld(true);
  RC.set(V3(x, y, 0).addScaledVector(dir, -from), dir);
  const h = RC.intersectObject(obj, false)[0];
  if (!h) return { p: V3(x, y, 0), n: V3(0, 0, 1) };
  return { p: h.point, n: h.face.normal.clone().transformDirection(obj.matrixWorld) };
}
function stick(group, parent, at, standoff = 0.0024) {
  group.position.copy(at.p).addScaledVector(at.n, standoff);
  parent.add(group);
  group.lookAt(group.position.clone().add(at.n));
  return group;
}

function headGeo(sx, sy, sz, jaw = 0.45) {
  const g = new THREE.SphereGeometry(1, 36, 28), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    let x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    if (y < 0.15) {
      const t = Math.min(1, (0.15 - y) / 1.15);
      x *= 1 - jaw * Math.pow(t, 1.25);
      if (z < 0) z *= 1 - 0.42 * t;
      else z += 0.11 * t * t * Math.max(0, z);
    }
    if (y < 0) y *= 1.24;
    if (z > 0.68) z = 0.68 + (z - 0.68) * 0.7;
    p.setXYZ(i, x * sx, y * sy, z * sz);
  }
  g.computeVertexNormals();
  return g;
}

const EXPR = {
  neutral: { brow: 0.08, by: 0, sq: 1, mouth: 'line' },
  calm: { brow: -0.02, by: 0.001, sq: 0.94, mouth: 'soft' },
  determined: { brow: 0.28, by: -0.002, sq: 0.85, mouth: 'line' },
  grief: { brow: -0.26, by: 0.004, sq: 0.82, mouth: 'sad' },
  shocked: { brow: -0.32, by: 0.006, sq: 1.18, mouth: 'o' },
  happy: { brow: -0.1, by: 0.003, sq: 1.0, mouth: 'smile' },
  smug: { brow: 0.08, by: 0, sq: 0.84, mouth: 'smirk', asym: true },
  tired: { brow: -0.18, by: 0.002, sq: 0.7, mouth: 'line' },
};

function makeHead(o) {
  const head = new THREE.Group();
  const skin = cel(o.skin);
  const skull = ink(M(headGeo(o.hw, o.hh, o.hd, o.jaw), skin), 0.0045);
  head.add(skull);
  for (const s of [-1, 1]) {
    head.add(ink(M(new THREE.SphereGeometry(1, 12, 8), skin, { pos: [s * o.hw * 0.93, -o.hh * 0.12, -o.hd * 0.08], scale: [0.011, 0.028, 0.018] }), 0.0025));
  }
  const nAt = hit(skull, 0, -o.hh * 0.34);
  const ng = new THREE.ConeGeometry(o.hw * 0.12, o.hh * 0.38, 4);
  ng.translate(0, o.hh * 0.16, 0);
  const nose = ink(M(ng, skin, { rot: [2.05, Math.PI / 4, 0] }), 0.0014);
  nose.scale.set(0.58, 1, 0.78);
  nose.position.copy(nAt.p).add(V3(0, o.hh * 0.15, -0.01));
  head.add(nose);

  const E = o.eye, sides = [];
  for (const s of [-1, 1]) {
    const at = hit(skull, s * E.x, E.y);
    const side = stick(new THREE.Group(), head, at, 0.0024);
    side.rotateY(s * 0.2);
    side.scale.x = s;
    const eye = new THREE.Group();
    side.add(eye);
    const w = E.w, h = E.h, tilt = E.tilt;
    const up = bez([-w / 2, 0], [-w * 0.25, h * 1.05], [w * 0.2, h * 1.05], [w / 2, h * tilt], 10);
    const lo = bez([w / 2, h * tilt], [w * 0.25, -h * 0.55], [-w * 0.25, -h * 0.5], [-w / 2, 0], 8);
    eye.add(M(shapeGeo([...up, ...lo.slice(1)]), flat('#f9f6f0'), { shadow: false }));
    const iris = new THREE.Group();
    iris.position.set(-w * 0.05 * E.gaze, h * 0.15, 0.0004);
    eye.add(iris);
    const ir = w * 0.24, ih = h * 0.62;
    iris.add(M(ellGeo(ir, ih), flat(E.iris), { shadow: false }));
    iris.add(M(ellGeo(ir * 0.96, ih * 0.48), flat(E.irisDk), { pos: [0, ih * 0.48, 0.0002], shadow: false }));
    iris.add(M(ellGeo(ir * 0.44, ih * 0.48), flat('#120c10'), { pos: [0, 0, 0.0004], shadow: false }));
    iris.add(M(ellGeo(ir * 0.34, ir * 0.3), flat('#ffffff'), { pos: [-ir * 0.34, ih * 0.36, 0.0006], shadow: false }));
    const lash = [...up.map(([x, y]) => [x, y + h * 0.05]), [w / 2 + w * 0.12, h * tilt - h * 0.1]];
    eye.add(M(strokeGeo(lash, h * 0.16, h * 0.08, h * 0.32), flat(INK), { pos: [0, 0, 0.0008], shadow: false }));
    eye.add(M(strokeGeo(lo.slice(0, 6).map(([x, y]) => [x, y - h * 0.03]), h * 0.09, h * 0.02), flat(INK), { pos: [0, 0, 0.0008], shadow: false }));
    const brow = new THREE.Group();
    brow.position.set(0, h * 1.65, 0.001);
    side.add(brow);
    brow.add(M(strokeGeo(bez([-w * 0.62, -h * 0.05], [-w * 0.2, h * 0.24], [w * 0.25, h * 0.28], [w * 0.62, h * 0.05], 8), E.browW, E.browW * 0.28), flat(o.browCol || '#4e3c2a'), { shadow: false }));
    sides.push({ s, side, eye, brow, iris });
  }

  const mAt = hit(skull, 0, o.mouthY);
  const mouth = stick(new THREE.Group(), head, mAt, 0.0024);
  const mw = o.mouthW, lip = '#5e342d', MO = {};
  MO.line = M(strokeGeo(bez([-mw / 2, 0], [-mw / 4, -0.001], [mw / 4, -0.001], [mw / 2, 0.0005], 6), 0.0011, 0.0011, 0.0024), flat(lip), { shadow: false });
  MO.soft = M(strokeGeo(bez([-mw * 0.38, 0.0008], [-mw / 6, -0.0015], [mw / 6, -0.0015], [mw * 0.38, 0.0008], 6), 0.0009, 0.0009, 0.002), flat(lip), { shadow: false });
  MO.sad = M(strokeGeo(bez([-mw * 0.45, -0.003], [-mw / 6, 0.0015], [mw / 6, 0.0015], [mw * 0.45, -0.003], 6), 0.001, 0.001, 0.0022), flat(lip), { shadow: false });
  MO.smile = M(strokeGeo(bez([-mw * 0.46, 0.002], [-mw / 6, -0.005], [mw / 6, -0.005], [mw * 0.46, 0.002], 6), 0.001, 0.001, 0.0024), flat(lip), { shadow: false });
  MO.smirk = M(strokeGeo(bez([-mw / 2, -0.0012], [-mw / 5, -0.0018], [mw / 5, -0.0005], [mw / 2, 0.0035], 6), 0.001, 0.0012, 0.0025), flat(lip), { shadow: false });
  MO.o = M(ellGeo(mw * 0.22, 0.0065), flat('#3a141a'), { shadow: false });
  for (const k in MO) { MO[k].visible = false; mouth.add(MO[k]); }

  head.userData = { skull, sides, MO };
  head.setExpr = (name = 'neutral', blink = false) => {
    const e = EXPR[name] || EXPR.neutral;
    for (const k in MO) MO[k].visible = k === e.mouth;
    for (const sd of sides) {
      const extra = e.asym && sd.s > 0 ? -0.22 : 0;
      sd.brow.rotation.z = e.brow + extra;
      sd.brow.position.y = E.h * 1.65 + e.by + (e.asym && sd.s > 0 ? 0.003 : 0);
      sd.eye.scale.y = blink ? 0.08 : e.sq;
    }
  };
  head.setExpr('neutral');
  return head;
}

function lock(len, r, mat, bend = 0.3) {
  const g = new THREE.ConeGeometry(r, len, 7, 4);
  g.translate(0, -len / 2, 0);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const y = p.getY(i), t = -y / len;
    p.setZ(i, p.getZ(i) * 0.52 + bend * len * t * t);
  }
  g.computeVertexNormals();
  return ink(M(g, mat), 0.0025);
}

// ---------- Leon's Curtain Hair (matches his signature right-eye drop fringe across all ages/eras)
function addLeonHair(head, style, hw, hh, hd) {
  const hairCol = {
    kid: '#6A5844',
    cadet: '#64523E',
    rookie_1998: '#5C4A36',
    agent_2004: '#B29668',
    veteran_2026: '#7A6856',
  }[style] || '#5C4A36';
  const mat = cel(hairCol);
  const greyMat = cel('#B4BCC6');
  const root = new THREE.Group();
  head.add(root);

  // Back/top cranial cap
  root.add(ink(M(new THREE.SphereGeometry(1, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.56), mat, {
    pos: [0, 0.008, -0.006], rot: [-0.36, 0, 0], scale: [hw * 1.07, hh * 1.06, hd * 1.05],
  }), 0.003));

  // Back nape locks
  const backLen = style === 'veteran_2026' ? 0.08 : 0.062;
  for (let i = 0; i < 6; i++) {
    const a = Math.PI * (0.76 + i * 0.096);
    const l = lock(backLen + (i % 2) * 0.012, 0.025, mat, 0.25);
    l.position.set(Math.sin(a) * hw * 0.86, hh * 0.35, Math.cos(a) * hd * 0.86);
    l.rotation.set(-0.2 + Math.cos(a) * 0.2, a, 0);
    root.add(l);
  }

  // Signature Leon parted curtain bangs: longer sweeping wing over character's RIGHT eye (screen-left on -x!)
  const curtain = new THREE.Group();
  root.add(curtain);
  const scaleFactor = style === 'kid' ? 0.85 : 1.0;
  // Right-side (his right = -x) longer sweep across temple
  for (const [x, len, rz, ry, gMat] of [
    [-0.022, 0.092, 0.34, -0.15, mat],
    [-0.05, 0.088, 0.22, -0.25, style === 'veteran_2026' ? greyMat : mat],
    [-0.072, 0.075, 0.1, -0.3, mat],
    [0.02, 0.086, -0.32, 0.14, mat],
    [0.052, 0.082, -0.2, 0.24, style === 'veteran_2026' ? greyMat : mat],
    [0.074, 0.07, -0.1, 0.28, mat],
  ]) {
    const l = lock(len * scaleFactor, 0.022, gMat, 0.28);
    l.position.set(x * (hw / 0.084), hh * 0.82, hd * 0.72);
    l.rotation.set(-0.32, ry, rz);
    curtain.add(l);
  }
  return { root, curtain };
}

export function makeHandPistol() {
  const g = new THREE.Group();
  const gun = cel('#232830'), grip = cel('#15181E');
  g.add(ink(M(new THREE.BoxGeometry(0.022, 0.036, 0.14), gun, { pos: [0, 0.012, 0.055] }), 0.002));
  g.add(ink(M(new THREE.BoxGeometry(0.018, 0.075, 0.032), grip, { pos: [0, -0.028, -0.002], rot: [0.22, 0, 0] }), 0.002));
  return g;
}

export function makeFlashlight() {
  const g = new THREE.Group();
  g.add(ink(M(new THREE.CylinderGeometry(0.018, 0.014, 0.16, 10), cel('#262c36'), { rot: [Math.PI / 2, 0, 0], pos: [0, 0, 0.05] }), 0.002));
  g.add(M(new THREE.CylinderGeometry(0.022, 0.02, 0.025, 10), glowBasic('#fff4c4', 2.2), { rot: [Math.PI / 2, 0, 0], pos: [0, 0, 0.132], shadow: false }));
  return g;
}

// ---------- Canonical 3D Leon factory across all S01 stages ('kid', 'cadet', 'rookie_1998', 'agent_2004', 'veteran_2026')
export function makeLeon(stage = 'rookie_1998') {
  const isKid = stage === 'kid';
  const skinCol = stage === 'veteran_2026' ? '#d8ac8e' : '#e6b89a';
  const skin = cel(skinCol);

  const pal = {
    kid: { shirt: '#5b8cc4', pants: '#344c72', sleeve: '#5b8cc4', boots: '#3d3028' },
    cadet: { shirt: '#34588c', pants: '#233044', sleeve: '#34588c', boots: '#1b1d24' },
    rookie_1998: { shirt: '#223b66', pants: '#203252', sleeve: '#2c4c80', boots: '#1a1d24' },
    agent_2004: { shirt: '#6a442c', pants: '#1f232c', sleeve: '#6a442c', boots: '#18191e' },
    veteran_2026: { shirt: '#1f2228', pants: '#17191e', sleeve: '#252830', boots: '#14151a' },
  }[stage] || { shirt: '#223b66', pants: '#203252', sleeve: '#2c4c80', boots: '#1a1d24' };

  const root = new THREE.Group(), pelvis = new THREE.Group();
  const s = isKid ? 0.56 : 1.0;
  const pelvisY = 0.94 * s;
  pelvis.position.y = pelvisY;
  root.add(pelvis);

  const spine = new THREE.Group();
  pelvis.add(spine);
  const torsoProf = isKid
    ? [[0.01, 0], [0.02, 0.11], [0.14, 0.115], [0.24, 0.12], [0.29, 0.08], [0.31, 0]]
    : [[0.03, 0], [0.04, 0.128], [0.16, 0.132], [0.32, 0.164], [0.44, 0.184], [0.51, 0.165], [0.55, 0.08], [0.56, 0]];
  const tw = isKid ? 0.82 : 1.15, td = isKid ? 0.72 : 0.72;
  const shirtMat = cel(pal.sleeve);
  spine.add(ink(M(bodyGeo(torsoProf), shirtMat, { scale: [tw, isKid ? 0.65 : 1, td] }), 0.004));
  // Hips / pelvis cap in pants color so no shirt-colored briefs ever show
  pelvis.add(ink(M(bodyGeo([[-0.085, 0], [-0.04, 0.115], [0.04, 0.132], [0.06, 0]], 20), cel(pal.pants), { scale: [tw * 0.96, 1, td * 0.96] }), 0.0035));

  // Canonical Outfit Overlays
  if (stage === 'rookie_1998') {
    // Navy tactical vest + armored shoulder pads + iconic LEFT brass badge
    const vestMat = cel('#172338');
    spine.add(ink(M(bodyGeo([[0.04, 0.146], [0.2, 0.144], [0.36, 0.174], [0.46, 0.188], [0.5, 0.15]], 24), vestMat, { scale: [tw * 1.03, 1, td * 1.08] }), 0.0035));
    // Left chest badge (his left = +x)
    spine.add(ink(M(new THREE.CylinderGeometry(0.022, 0.022, 0.012, 6), cel('#e2be52'), { pos: [0.095, 0.37, 0.132], rot: [Math.PI / 2, 0, 0] }), 0.0018));
    for (const side of [-1, 1]) {
      spine.add(ink(M(new THREE.BoxGeometry(0.08, 0.035, 0.11), vestMat, { pos: [side * 0.215, 0.47, 0], rot: [0, 0, side * -0.25] }), 0.0028));
    }
  } else if (stage === 'agent_2004') {
    // Dark navy tee collar under open brown shearling jacket + cream fleece collar
    spine.add(ink(M(new THREE.TorusGeometry(0.11, 0.024, 8, 20, Math.PI * 1.5), cel('#e8dcc6'), { pos: [0, 0.495, -0.008], rot: [Math.PI / 2 - 0.18, 0, Math.PI * 0.75], scale: [1.22, 0.95, 1] }), 0.0028));
    spine.add(ink(M(new THREE.BoxGeometry(0.07, 0.34, 0.03), cel('#1a2a44'), { pos: [0, 0.3, 0.115] }), 0.002));
  } else if (stage === 'veteran_2026') {
    // Charcoal fur-collared heavy leather coat
    spine.add(ink(M(new THREE.TorusGeometry(0.125, 0.03, 8, 22, Math.PI * 1.6), cel('#3b3c42'), { pos: [0, 0.49, -0.01], rot: [Math.PI / 2 - 0.16, 0, Math.PI * 0.7], scale: [1.25, 1.0, 1] }), 0.003));
  }
  // Tactical belt
  pelvis.add(ink(M(new THREE.TorusGeometry(0.132 * (isKid ? 0.72 : 1.0), 0.016 * (isKid ? 0.8 : 1), 8, 24), cel('#18191e'), { pos: [0, isKid ? 0.04 : 0.06, 0], rot: [Math.PI / 2, 0, 0], scale: [tw * 0.98, td * 0.98, 1] }), 0.0025));

  const neckY = isKid ? 0.19 : 0.525, neckLen = isKid ? 0.042 : 0.082, neckR = isKid ? 0.034 : 0.048;
  const neck = new THREE.Group();
  neck.position.y = neckY;
  spine.add(neck);
  neck.add(ink(M(limbGeo(neckLen, [[0, neckR], [1, neckR * 1.06]], { c0: 0.3, c1: 0.3 }), skin, { pos: [0, neckLen, 0] }), 0.003));
  const headPivot = new THREE.Group();
  headPivot.position.y = neckLen;
  neck.add(headPivot);

  const hw = isKid ? 0.095 : 0.084, hh = isKid ? 0.105 : 0.098, hd = isKid ? 0.098 : 0.094;
  const head = makeHead({
    skin: skinCol, hw, hh, hd, jaw: isKid ? 0.32 : 0.44, mouthY: -hh * 0.74, mouthW: isKid ? 0.025 : 0.028,
    eye: {
      x: hw * 0.4, y: -0.002,
      w: isKid ? 0.032 : 0.026, h: isKid ? 0.016 : 0.011,
      tilt: 0.32, iris: '#5b86b0', irisDk: '#2e4e6e', gaze: 0.5, browW: 0.005,
    },
    browCol: stage === 'agent_2004' ? '#7a6440' : '#4a3b2c',
  });
  head.position.y = hh * 1.06;
  headPivot.add(head);
  const hairObj = addLeonHair(head, stage, hw, hh, hd);

  const armLen = [0.29 * s, 0.27 * s];
  const armProf = [[0, 0.048 * s], [0.4, 0.046 * s], [0.85, 0.036 * s], [1, 0.033 * s]];
  const faProf = [[0, 0.036 * s], [0.3, 0.038 * s], [0.85, 0.027 * s], [1, 0.025 * s]];
  const arm = (side) => {
    const sh = new THREE.Group();
    sh.position.set(side * (isKid ? 0.13 : 0.205), isKid ? 0.25 : 0.46, 0);
    spine.add(sh);
    sh.add(ink(M(limbGeo(armLen[0], armProf), cel(pal.sleeve)), 0.0035));
    const el = new THREE.Group();
    el.position.y = -armLen[0];
    sh.add(el);
    el.add(ink(M(limbGeo(armLen[1], faProf), cel(stage === 'cadet' ? skinCol : pal.sleeve)), 0.0035));
    const wr = new THREE.Group();
    wr.position.y = -armLen[1];
    el.add(wr);
    const hand = new THREE.Group();
    wr.add(hand);
    const k = 0.042 * s;
    const handMat = (stage === 'rookie_1998' || stage === 'veteran_2026') ? cel('#1b1d24') : skin;
    hand.add(ink(M(new THREE.SphereGeometry(1, 12, 10), handMat, { pos: [0, -k * 0.85, 0.004], scale: [k * 0.78, k, k * 0.9] }), 0.003));
    const grip = new THREE.Group();
    grip.position.set(0, -k, 0);
    hand.add(grip);
    return { sh, el, wr, hand, grip };
  };

  const legLen = [0.44 * s, 0.43 * s];
  const thProf = [[0, 0.078 * s], [0.4, 0.068 * s], [0.85, 0.052 * s], [1, 0.048 * s]];
  const shProf = [[0, 0.048 * s], [0.3, 0.052 * s], [0.85, 0.034 * s], [1, 0.032 * s]];
  const leg = (side) => {
    const hp = new THREE.Group();
    hp.position.set(side * 0.088 * s, -0.02, 0);
    pelvis.add(hp);
    hp.add(ink(M(limbGeo(legLen[0], thProf), cel(pal.pants)), 0.0035));
    const kn = new THREE.Group();
    kn.position.y = -legLen[0];
    hp.add(kn);
    kn.add(ink(M(limbGeo(legLen[1], shProf), cel(pal.pants)), 0.0035));
    const an = new THREE.Group();
    an.position.y = -legLen[1];
    kn.add(an);
    const fr = 0.065 * s;
    an.add(ink(M(new THREE.CapsuleGeometry(fr * 0.34, fr * 1.4, 4, 10), cel(pal.boots), { pos: [0, -fr * 0.42, fr * 0.5], rot: [Math.PI / 2, 0, 0], scale: [1.15, 1, 0.65] }), 0.003));
    return { hp, kn, an };
  };

  const A = { L: arm(1), R: arm(-1) };
  const L = { L: leg(1), R: leg(-1) };
  const c = { root, pelvis, spine, neck, headPivot, head, hairObj, arm: A, leg: L, pelvisY };

  c.pose = (P = {}) => {
    const d = (v, def) => (v === undefined ? def : v);
    const walk = P.walk || 0, ph = P.phase || 0;
    const sw = Math.sin(ph) * 0.62 * walk, swO = Math.sin(ph + Math.PI) * 0.62 * walk;
    pelvis.position.set(d(P.px, 0), pelvisY - d(P.drop, Math.abs(Math.sin(ph)) * 0.03 * walk), d(P.pz, 0));
    pelvis.rotation.set(...d(P.pelvis, [0, 0, 0]));
    spine.rotation.set(...d(P.spine, [walk * 0.08, Math.sin(ph) * 0.05 * walk, 0]));
    neck.rotation.set(...d(P.neck, [0, 0, 0]));
    headPivot.rotation.set(...d(P.head, [0, P.headYaw || 0, 0]));
    A.L.sh.rotation.set(...d(P.shL, [0.05 + swO * 0.7, 0, 0.12]));
    A.L.el.rotation.x = d(P.elL, -0.25 - Math.max(0, -swO) * 0.4);
    A.R.sh.rotation.set(...d(P.shR, [0.05 + sw * 0.7, 0, -0.12]));
    A.R.el.rotation.x = d(P.elR, -0.25 - Math.max(0, -sw) * 0.4);
    L.L.hp.rotation.set(...d(P.hipL, [sw, 0, 0.03]));
    L.L.kn.rotation.x = d(P.knL, Math.max(0.05, Math.sin(ph - 0.6) * 0.85 * walk));
    L.R.hp.rotation.set(...d(P.hipR, [swO, 0, -0.03]));
    L.R.kn.rotation.x = d(P.knR, Math.max(0.05, Math.sin(ph + Math.PI - 0.6) * 0.85 * walk));
    const blink = P.blinkT !== undefined && ((P.blinkT * 0.85) % 4.3 < 0.11);
    head.setExpr(d(P.expr, 'neutral'), blink);
    root.updateMatrixWorld(true);
  };
  c.pose({});
  return c;
}

// ---------- Canonical 3D Props for S01
export function makePoliceCruiser() {
  const g = new THREE.Group();
  const body = cel('#f0f2f6'), door = cel('#172338'), glass = cel('#233248');
  g.add(ink(M(new THREE.BoxGeometry(3.8, 0.65, 1.55), body, { pos: [0, 0.55, 0] }), 0.015));
  g.add(ink(M(new THREE.BoxGeometry(1.75, 0.52, 1.42), body, { pos: [-0.15, 1.1, 0] }), 0.014));
  g.add(ink(M(new THREE.BoxGeometry(1.5, 0.66, 1.58), door, { pos: [-0.1, 0.55, 0] }), 0.012));
  g.add(M(new THREE.BoxGeometry(1.6, 0.42, 1.44), glass, { pos: [-0.15, 1.1, 0] }));
  // Lightbar
  g.add(M(new THREE.BoxGeometry(0.18, 0.1, 0.55), glowBasic('#ff3333', 2.2), { pos: [-0.15, 1.4, 0.32], shadow: false }));
  g.add(M(new THREE.BoxGeometry(0.18, 0.1, 0.55), glowBasic('#3898ff', 2.2), { pos: [-0.15, 1.4, -0.32], shadow: false }));
  for (const x of [-1.15, 1.15]) {
    for (const z of [-0.75, 0.75]) {
      g.add(ink(M(new THREE.CylinderGeometry(0.32, 0.32, 0.22, 14), cel('#181a1f'), { pos: [x, 0.32, z], rot: [Math.PI / 2, 0, 0] }), 0.01));
    }
  }
  return g;
}

export function makeSpainChurch() {
  const g = new THREE.Group();
  const stone = cel('#8b8378'), roof = cel('#523228'), wood = cel('#4b3526');
  g.add(ink(M(new THREE.BoxGeometry(3.2, 2.8, 4.4), stone, { pos: [0, 1.4, 0] }), 0.018));
  g.add(ink(M(new THREE.ConeGeometry(2.6, 1.3, 4), roof, { pos: [0, 3.45, 0], rot: [0, Math.PI / 4, 0] }), 0.018));
  // Bell tower
  g.add(ink(M(new THREE.BoxGeometry(1.1, 4.8, 1.1), stone, { pos: [0, 2.4, 1.9] }), 0.016));
  g.add(ink(M(new THREE.ConeGeometry(0.95, 1.4, 4), roof, { pos: [0, 5.5, 1.9], rot: [0, Math.PI / 4, 0] }), 0.016));
  g.add(ink(M(new THREE.BoxGeometry(0.8, 1.4, 0.15), wood, { pos: [0, 0.7, 2.46] }), 0.01));
  return g;
}

export function makeCribAndMobile() {
  const g = new THREE.Group();
  const wood = cel('#e8d9c0'), blanket = cel('#5e92cc');
  g.add(ink(M(new THREE.BoxGeometry(1.4, 0.15, 0.95), wood, { pos: [0, 0.38, 0] }), 0.012));
  g.add(ink(M(new THREE.BoxGeometry(1.32, 0.18, 0.88), blanket, { pos: [0, 0.52, 0] }), 0.01));
  for (const x of [-0.65, 0.65]) {
    for (const z of [-0.42, 0.42]) {
      g.add(ink(M(new THREE.CylinderGeometry(0.03, 0.03, 1.05, 8), wood, { pos: [x, 0.52, z] }), 0.008));
    }
  }
  // Rail slats
  for (let i = -3; i <= 3; i++) {
    g.add(M(new THREE.CylinderGeometry(0.014, 0.014, 0.55, 6), wood, { pos: [i * 0.18, 0.75, 0.42] }));
    g.add(M(new THREE.CylinderGeometry(0.014, 0.014, 0.55, 6), wood, { pos: [i * 0.18, 0.75, -0.42] }));
  }
  const spinner = new THREE.Group();
  spinner.position.set(0, 1.48, 0);
  spinner.add(M(new THREE.TorusGeometry(0.28, 0.012, 6, 20), cel('#e2be52'), { rot: [Math.PI / 2, 0, 0] }));
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2;
    spinner.add(M(new THREE.OctahedronGeometry(0.06, 0), cel(['#ffcf48', '#7ac4ff', '#ff7b7b', '#a8e684'][i]), {
      pos: [Math.cos(a) * 0.28, -0.14, Math.sin(a) * 0.28],
    }));
  }
  g.add(spinner);
  g.userData.spinner = spinner;
  return g;
}

export function makeVendingMachine() {
  const g = new THREE.Group();
  g.add(ink(M(new THREE.BoxGeometry(1.05, 1.95, 0.78), cel('#224678'), { pos: [0, 0.98, 0] }), 0.014));
  g.add(M(new THREE.BoxGeometry(0.75, 1.05, 0.04), glowBasic('#9ae6ff', 1.4), { pos: [-0.05, 1.18, 0.39], shadow: false }));
  g.add(M(new THREE.BoxGeometry(0.66, 0.22, 0.06), cel('#181c22'), { pos: [-0.05, 0.35, 0.38] }));
  return g;
}

export function makePottedPlant() {
  const g = new THREE.Group();
  g.add(ink(M(new THREE.CylinderGeometry(0.16, 0.11, 0.24, 14), cel('#a95432'), { pos: [0, 0.12, 0] }), 0.006));
  const leafMat = cel('#488c42');
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * Math.PI * 2;
    g.add(ink(M(new THREE.ConeGeometry(0.055, 0.42, 6), leafMat, {
      pos: [Math.cos(a) * 0.05, 0.38, Math.sin(a) * 0.05],
      rot: [Math.sin(a) * 0.35, a, -Math.cos(a) * 0.35],
    }), 0.004));
  }
  return g;
}

export function makeAlarmClock() {
  const g = new THREE.Group();
  g.add(ink(M(new THREE.CylinderGeometry(0.24, 0.24, 0.11, 24), cel('#c62828'), { rot: [Math.PI / 2, 0, 0] }), 0.006));
  g.add(M(new THREE.CircleGeometry(0.19, 24), flat('#ded4bc'), { pos: [0, 0, 0.058], shadow: false }));
  for (const s of [-1, 1]) {
    g.add(ink(M(new THREE.SphereGeometry(0.065, 12, 8), cel('#b0bac6'), { pos: [s * 0.18, 0.22, 0] }), 0.004));
    g.add(M(new THREE.CylinderGeometry(0.015, 0.015, 0.1, 6), cel('#222'), { pos: [s * 0.14, -0.24, 0], rot: [0, 0, s * 0.4] }));
  }
  const hHand = new THREE.Group();
  hHand.position.set(0, 0, 0.064);
  hHand.add(M(new THREE.BoxGeometry(0.018, 0.1, 0.005), flat('#181818'), { pos: [0, 0.045, 0], shadow: false }));
  const mHand = new THREE.Group();
  mHand.position.set(0, 0, 0.068);
  mHand.add(M(new THREE.BoxGeometry(0.012, 0.15, 0.005), flat('#c62828'), { pos: [0, 0.07, 0], shadow: false }));
  g.add(hHand, mHand);
  g.userData = { hHand, mHand };
  return g;
}
