// Anime-proportioned 3D versions of Kratos (Strength) and Bia (Force) from Greek myth.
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
export const cel = (c, o = {}) => MATS[c + JSON.stringify(o)] || (MATS[c + JSON.stringify(o)] = new THREE.MeshToonMaterial({ color: c, gradientMap: grad, ...o }));
const flat = c => MATS['f' + c] || (MATS['f' + c] = new THREE.MeshBasicMaterial({ color: c, side: THREE.DoubleSide }));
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

// ---------- the head: one deformed sphere (big cranium, narrow V jaw, flatter face) + decal features
function headGeo(sx, sy, sz, jaw = 0.55) {
  const g = new THREE.SphereGeometry(1, 48, 36), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    let x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    if (y < 0.15) { const t = Math.min(1, (0.15 - y) / 1.15); x *= 1 - jaw * Math.pow(t, 1.25); if (z < 0) z *= 1 - 0.45 * t; else z += 0.13 * t * t * Math.max(0, z); }
    if (y < 0) y *= 1.28;
    if (z > 0.68) z = 0.68 + (z - 0.68) * 0.7;
    p.setXYZ(i, x * sx, y * sy, z * sz);
  }
  g.computeVertexNormals(); return g;
}
const EXPR = {
  neutral: { brow: 0.12, by: 0, sq: 1, mouth: 'line' },
  calm: { brow: -0.02, by: 0.001, sq: 0.9, mouth: 'soft' },
  angry: { brow: 0.42, by: -0.0035, sq: 0.72, mouth: 'grit' },
  shout: { brow: 0.5, by: -0.003, sq: 0.82, mouth: 'shout' },
  smirk: { brow: 0.06, by: 0, sq: 0.8, mouth: 'smirk', asym: true },
  surprise: { brow: -0.28, by: 0.006, sq: 1.15, mouth: 'o' },
};
function makeHead(o) {
  const head = new THREE.Group();
  const skin = cel(o.skin);
  const skull = ink(M(headGeo(o.hw, o.hh, o.hd, o.jaw), skin), 0.005);
  head.add(skull);
  // ears
  for (const s of [-1, 1]) head.add(ink(M(new THREE.SphereGeometry(1, 14, 10), skin, { pos: [s * o.hw * 0.93, -o.hh * 0.12, -o.hd * 0.08], scale: [0.012, 0.03, 0.02] }), 0.003));
  // nose: small wedge, cel-shaded on its shadow side
  const nAt = hit(skull, 0, -o.hh * 0.36);
  const ng = new THREE.ConeGeometry(o.hw * 0.13, o.hh * 0.42, 4); ng.translate(0, o.hh * 0.18, 0);
  const nose = ink(M(ng, skin, { rot: [2.05, Math.PI / 4, 0] }), 0.0015);
  nose.scale.set(0.62, 1, 0.8); nose.position.copy(nAt.p).add(V3(0, o.hh * 0.17, -0.011)); head.add(nose);
  // eyes / brows / lashes as layered flat decals
  const E = o.eye, sides = [];
  for (const s of [-1, 1]) {
    const at = hit(skull, s * E.x, E.y);
    const side = stick(new THREE.Group(), head, at, 0.0026); side.rotateY(s * 0.22); side.scale.x = s;
    const eye = new THREE.Group(); side.add(eye);
    const w = E.w, h = E.h, tilt = E.tilt;
    const up = bez([-w / 2, 0], [-w * 0.25, h * 1.05], [w * 0.2, h * 1.05], [w / 2, h * tilt], 14);
    const lo = bez([w / 2, h * tilt], [w * 0.25, -h * 0.55], [-w * 0.25, -h * 0.5], [-w / 2, 0], 10);
    eye.add(M(shapeGeo([...up, ...lo.slice(1)]), flat('#fbf6ef'), { shadow: false }));
    const iris = new THREE.Group(); iris.position.set(-w * 0.06 * E.gaze, h * 0.18, 0.0004); eye.add(iris);
    const ir = w * 0.24, ih = h * 0.62;
    iris.add(M(ellGeo(ir, ih), flat(E.iris), { shadow: false }));
    iris.add(M(ellGeo(ir * 0.98, ih * 0.5), flat(E.irisDk), { pos: [0, ih * 0.5, 0.0002], shadow: false }));
    iris.add(M(ellGeo(ir * 0.45, ih * 0.5), flat('#120c10'), { pos: [0, 0, 0.0004], shadow: false }));
    iris.add(M(ellGeo(ir * 0.34, ir * 0.3), flat('#ffffff'), { pos: [-ir * 0.35, ih * 0.38, 0.0006], shadow: false }));
    iris.add(M(ellGeo(ir * 0.16, ir * 0.14), flat('#ffffff'), { pos: [ir * 0.38, -ih * 0.42, 0.0006], shadow: false }));
    // upper lash: heavy at the outer end with a flick
    const lash = [...up.map(([x, y]) => [x, y + h * 0.05]), [w / 2 + w * 0.13, h * tilt - h * 0.12]];
    eye.add(M(strokeGeo(lash, h * 0.16, h * 0.08, h * 0.34), flat(INK), { pos: [0, 0, 0.0009], shadow: false }));
    eye.add(M(strokeGeo(lo.slice(0, 6).map(([x, y]) => [x, y - h * 0.03]), h * 0.1, h * 0.02), flat(INK), { pos: [0, 0, 0.0009], shadow: false }));
    if (o.lidLine) eye.add(M(strokeGeo(bez([-w * 0.3, h * 1.3], [-w * 0.05, h * 1.5], [w * 0.2, h * 1.45], [w * 0.45, h * 1.0], 8), h * 0.02, h * 0.08), flat('#6a3f33'), { pos: [0, 0, 0.0009], shadow: false }));
    // brow: thick tapered blade, thicker at the inner end
    const brow = new THREE.Group(); brow.position.set(0, h * 1.75, 0.001); side.add(brow);
    brow.add(M(strokeGeo(bez([-w * 0.62, -h * 0.05], [-w * 0.2, h * 0.25], [w * 0.25, h * 0.3], [w * 0.62, h * 0.05], 10), E.browW, E.browW * 0.25), flat(o.browCol || INK), { shadow: false }));
    sides.push({ s, side, eye, brow, iris });
  }
  // mouths
  const mAt = hit(skull, 0, o.mouthY);
  const mouth = stick(new THREE.Group(), head, mAt, 0.0025);
  const mw = o.mouthW, lip = '#4a2228', MO = {};
  MO.line = M(strokeGeo(bez([-mw / 2, 0], [-mw / 4, -0.0012], [mw / 4, -0.0012], [mw / 2, 0.0006], 8), 0.0012, 0.0012, 0.0028), flat(lip), { shadow: false });
  MO.soft = M(strokeGeo(bez([-mw * 0.38, 0.0008], [-mw / 6, -0.0018], [mw / 6, -0.0018], [mw * 0.38, 0.0008], 8), 0.0008, 0.0008, 0.0022), flat(lip), { shadow: false });
  MO.smirk = M(strokeGeo(bez([-mw / 2, -0.0015], [-mw / 5, -0.002], [mw / 5, -0.0008], [mw / 2, 0.0035], 8), 0.001, 0.0012, 0.0026), flat(lip), { shadow: false });
  MO.grit = new THREE.Group();
  MO.grit.add(M(shapeGeo([...bez([-mw / 2, 0.003], [-mw / 4, 0.0055], [mw / 4, 0.0055], [mw / 2, 0.003], 8), ...bez([mw / 2, -0.004], [mw / 4, -0.007], [-mw / 4, -0.007], [-mw / 2, -0.004], 8)]), flat('#3a141a'), { shadow: false }));
  MO.grit.add(M(new THREE.PlaneGeometry(mw * 0.86, 0.0042), flat('#f4efe6'), { pos: [0, 0.0012, 0.0003], shadow: false }));
  MO.grit.add(M(new THREE.PlaneGeometry(mw * 0.86, 0.0006), flat('#8a7e78'), { pos: [0, 0.0006, 0.0005], shadow: false }));
  MO.shout = new THREE.Group();
  const sh = [...bez([-mw * 0.55, 0.004], [-mw * 0.3, 0.008], [mw * 0.3, 0.008], [mw * 0.55, 0.004], 8), ...bez([mw * 0.4, -0.012], [mw * 0.2, -0.024], [-mw * 0.2, -0.024], [-mw * 0.4, -0.012], 8)];
  MO.shout.add(M(shapeGeo(sh), flat('#2c0f14'), { shadow: false }));
  MO.shout.add(M(ellGeo(mw * 0.26, 0.0055), flat('#b4444a'), { pos: [0, -0.015, 0.0003], shadow: false }));
  MO.shout.add(M(new THREE.PlaneGeometry(mw * 0.72, 0.0035), flat('#f4efe6'), { pos: [0, 0.0045, 0.0004], shadow: false }));
  MO.o = M(ellGeo(mw * 0.2, 0.006), flat('#3a141a'), { shadow: false });
  for (const k in MO) { MO[k].visible = false; mouth.add(MO[k]); }
  // cheek / jaw shading lines that give the face its structure
  for (const s of [-1, 1]) {
    const c = hit(skull, s * o.hw * 0.5, o.mouthY + o.hh * 0.05);
    const cg = stick(new THREE.Group(), head, c, 0.0018); cg.scale.x = s;
    cg.add(M(strokeGeo([[o.hw * 0.02, o.hh * 0.18], [o.hw * 0.06, o.hh * 0.06], [o.hw * 0.03, -o.hh * 0.06]], 0.0004, 0.0004, 0.0016), flat(o.cheekLine || '#8a5a44'), { shadow: false }));
    if (o.blush) cg.add(M(ellGeo(o.hw * 0.16, o.hh * 0.05), new THREE.MeshBasicMaterial({ color: o.blush, transparent: true, opacity: 0.35, side: THREE.DoubleSide, depthWrite: false }), { pos: [0, o.hh * 0.26, 0.0002], shadow: false }));
  }
  head.userData = { skull, sides, MO };
  head.setExpr = (name = 'neutral') => {
    const e = EXPR[name] || EXPR.neutral;
    for (const k in MO) MO[k].visible = k === e.mouth;
    for (const sd of sides) {
      const extra = e.asym && sd.s > 0 ? -0.25 : 0;
      sd.brow.rotation.z = e.brow + extra; sd.brow.position.y = E.h * 1.75 + e.by + (e.asym && sd.s > 0 ? 0.003 : 0);
      sd.eye.scale.y = e.sq;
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
export function makeAnimeKratos() {
  const bronze = cel('#c8913f'), bronzeDk = cel('#8a5f2a'), blue = cel('#2f5f9e', { side: THREE.DoubleSide }), teal = cel('#2d7486', { side: THREE.DoubleSide }), hair = cel('#1d1512'), leather = cel('#6b4226');
  const c = makeBody({
    skin: '#c48a5e', pelvisY: 0.985,
    torso: [[-0.09, 0], [-0.07, 0.1], [0, 0.148], [0.08, 0.152], [0.17, 0.134], [0.28, 0.16], [0.38, 0.192], [0.45, 0.202], [0.5, 0.188], [0.55, 0.13], [0.58, 0.07], [0.59, 0]],
    tw: 1.2, td: 0.7, neckY: 0.55, neckLen: 0.085, neckR: 0.056, traps: 0.15, shX: 0.215, shY: 0.465, delt: 0.068,
    ua: 0.31, uaProf: [[0, 0.056], [0.3, 0.06], [0.55, 0.055], [0.85, 0.043], [1, 0.04]],
    fa: 0.28, faProf: [[0, 0.042], [0.2, 0.047], [0.5, 0.04], [0.85, 0.03], [1, 0.028]], hand: 0.05,
    hipX: 0.092, th: 0.45, thProf: [[0, 0.088], [0.2, 0.09], [0.55, 0.075], [0.85, 0.056], [1, 0.05]],
    sh: 0.44, shProf: [[0, 0.05], [0.25, 0.058], [0.5, 0.05], [0.85, 0.032], [1, 0.03]], foot: 0.075, footSkin: '#c48a5e',
    headLift: 0.112,
    headOpts: {
      skin: '#c48a5e', hw: 0.087, hh: 0.1, hd: 0.098, jaw: 0.4, mouthY: -0.078, mouthW: 0.03,
      eye: { x: 0.034, y: -0.004, w: 0.031, h: 0.0115, tilt: 0.42, iris: '#3aa3bd', irisDk: '#1c5566', gaze: 0.6, browW: 0.0062 },
      cheekLine: '#8f5636',
    },
  });
  const { spine, head } = c;
  // bronze muscle cuirass: shell + sculpted pecs and abs
  const cu = ink(M(bodyGeo([[0.06, 0.158], [0.17, 0.142], [0.28, 0.168], [0.38, 0.2], [0.45, 0.21], [0.5, 0.196], [0.535, 0.15]], 28), bronze, { scale: [1.2, 1, 0.72] }));
  spine.add(cu);
  for (const s of [-1, 1]) {
    const pe = hit(cu, s * 0.075, 0.405); spine.add(ink(M(new THREE.SphereGeometry(1, 16, 12), bronze, { pos: [pe.p.x, pe.p.y, pe.p.z - 0.022], scale: [0.078, 0.052, 0.036], rot: [0, 0, s * -0.15] }), 0.003));
    for (let r = 0; r < 3; r++) { const ab = hit(cu, s * 0.034, 0.31 - r * 0.062); spine.add(ink(M(new THREE.SphereGeometry(1, 12, 10), bronze, { pos: [ab.p.x, ab.p.y, ab.p.z - 0.012], scale: [0.03, 0.026, 0.018] }), 0.0025)); }
  }
  spine.add(ink(M(new THREE.TorusGeometry(0.168, 0.018, 8, 30), bronzeDk, { pos: [0, 0.07, 0], rot: [Math.PI / 2, 0, 0], scale: [1.2, 0.73, 1] }), 0.003));
  for (const s of [-1, 1]) spine.add(ink(M(new THREE.BoxGeometry(0.07, 0.025, 0.22), bronze, { pos: [s * 0.14, 0.545, 0], rot: [0, 0, s * -0.35] }), 0.003));
  // cloak from the shoulders
  const cape = new THREE.Group(); cape.position.set(0, 0.52, -0.02); spine.add(cape);
  cape.add(M(new THREE.CylinderGeometry(0.15, 0.27, 0.82, 20, 4, true, Math.PI - 1.25, 2.5), teal, { pos: [0, -0.41, 0], scale: [1.45, 1, 1.05] }));
  for (const s of [-1, 1]) cape.add(ink(M(new THREE.CylinderGeometry(0.022, 0.022, 0.012, 14), cel('#ffd23f'), { pos: [s * 0.17, 0.0, 0.11], rot: [Math.PI / 2, 0, 0] }), 0.003));
  c.after.push(P => { cape.rotation.x = 0.14 + (P.capeLift || 0) + Math.max(0, -(c.leg.R.hp.rotation.x + c.leg.L.hp.rotation.x)) * 0.1; });
  // blue chiton skirt + leather pteruges, in two halves
  splitSkirt(c, [[-0.3, 0.205], [-0.15, 0.185], [0, 0.16], [0.08, 0.15]], blue, { sx: 1.12, sz: 0.82, strips: 6, stripR: 0.172, stripLen: 0.2, stripCol: '#6b4226' });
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
  const crest = ink(M(new THREE.CylinderGeometry(0.115, 0.115, 0.03, 24, 1, false, 0, Math.PI), cel('#ffd23f'), { pos: [0, 0.07, -0.01], rot: [0, 0, Math.PI / 2], scale: [1, 1, 1] }), 0.004);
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
export function makeAnimeBia() {
  const red = cel('#e4572e'), redDk = cel('#b43c22', { side: THREE.DoubleSide }), gold = cel('#ffd23f'), bronze = cel('#c8913f'), hair = cel('#1a1520'), leather = cel('#5a3a22');
  const c = makeBody({
    skin: '#b37650', pelvisY: 0.935,
    torso: [[-0.09, 0], [-0.07, 0.11], [0, 0.158], [0.08, 0.152], [0.17, 0.12], [0.27, 0.132], [0.35, 0.152], [0.42, 0.16], [0.47, 0.152], [0.51, 0.11], [0.53, 0.06], [0.54, 0]],
    tw: 1.14, td: 0.7, neckY: 0.505, neckLen: 0.1, neckR: 0.044, traps: 0.1, shX: 0.178, shY: 0.425, delt: 0.052,
    ua: 0.29, uaProf: [[0, 0.046], [0.3, 0.048], [0.6, 0.042], [0.9, 0.034], [1, 0.032]],
    fa: 0.26, faProf: [[0, 0.035], [0.2, 0.038], [0.5, 0.032], [0.85, 0.024], [1, 0.023]], hand: 0.042,
    hipX: 0.088, th: 0.435, thProf: [[0, 0.086], [0.2, 0.085], [0.55, 0.068], [0.85, 0.05], [1, 0.044]],
    sh: 0.42, shProf: [[0, 0.044], [0.25, 0.052], [0.5, 0.044], [0.85, 0.028], [1, 0.026]], foot: 0.066, footSkin: '#b37650',
    headLift: 0.106,
    headOpts: {
      skin: '#b37650', hw: 0.08, hh: 0.095, hd: 0.094, jaw: 0.56, mouthY: -0.074, mouthW: 0.024,
      eye: { x: 0.032, y: -0.004, w: 0.034, h: 0.0152, tilt: 0.38, iris: '#e0a24a', irisDk: '#7a4a17', gaze: 0.4, browW: 0.0045 },
      lidLine: true, blush: '#e07a6a', cheekLine: '#8a5236',
    },
  });
  const { spine, head } = c;
  // sleeveless peplos top (overfold), bust, gold shoulder pins, yellow sash
  spine.add(ink(M(bodyGeo([[0.05, 0.17], [0.12, 0.13], [0.2, 0.126], [0.28, 0.138], [0.35, 0.158], [0.42, 0.166], [0.47, 0.158], [0.5, 0.12]], 28), red, { scale: [1.16, 1, 0.73] })));
  for (const s of [-1, 1]) {
    spine.add(ink(M(new THREE.SphereGeometry(1, 16, 12), red, { pos: [s * 0.058, 0.37, 0.085], scale: [0.06, 0.055, 0.045] }), 0.003));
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
