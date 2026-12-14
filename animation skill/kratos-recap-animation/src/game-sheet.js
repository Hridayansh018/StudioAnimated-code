// Character sheet, expression sheet and pose contact sheet for Kratos & Bia in the gritty action-game look (3D).
import { THREE, createStage, skyGradient } from './kit.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { makeGameKratos, makeGameBia, POSES } from './game-cast.js';

const stage = createStage({ video: { width: 1920, height: 1080, fps: 24, duration: 1 }, exposure: 1.0 });
const MAKE = { kratos: makeGameKratos, bia: makeGameBia };
const NAME = { kratos: 'Kratos', bia: 'Bia' };

const scene = new THREE.Scene();
skyGradient(scene, [[0, '#0f0d0e'], [0.55, '#231a17'], [1, '#3a2418']]);
stage.renderer.toneMappingExposure = 1.05;
const pm = new THREE.PMREMGenerator(stage.renderer);
scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture;
scene.environmentIntensity = 0.45;
scene.add(new THREE.HemisphereLight('#5d6a80', '#24170f', 0.45));
const fill = new THREE.DirectionalLight('#c9b6a0', 0.6); fill.position.set(3, 2, 4); scene.add(fill);
const key = new THREE.DirectionalLight('#ffd2a1', 3.2); key.position.set(-4.5, 5, 2.2); key.castShadow = true;
key.shadow.mapSize.set(2048, 2048); Object.assign(key.shadow.camera, { left: -2, right: 2, top: 2.5, bottom: -0.5, near: 0.5, far: 20 }); key.shadow.bias = -0.0004; key.shadow.normalBias = 0.02;
const rim = new THREE.DirectionalLight('#9cc4ff', 4.0); rim.position.set(3, 3, -4);
const rim2 = new THREE.DirectionalLight('#ff8a4a', 1.6); rim2.position.set(-4, 1, -3);
scene.add(key, key.target, rim, rim2);
const floor = new THREE.Mesh(new THREE.CircleGeometry(20, 48), new THREE.MeshStandardMaterial({ color: '#15100e', roughness: 0.95 }));
floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);
const cam = new THREE.PerspectiveCamera(22, 1, 0.01, 100);
const box = new THREE.Box3(), ctr = new THREE.Vector3(), size = new THREE.Vector3();

// rows: [{ title, note, cells: [{ label, build() -> { obj, focus? }, yaw, el? }] }]
function sheet(title, rows, o = {}) {
  const cw = o.cw || 460, ch = o.ch || 620, head = 84, pad = 26, cols = Math.max(...rows.map(r => r.cells.length));
  const cv = document.createElement('canvas');
  cv.width = pad * 2 + cols * cw; cv.height = pad * 2 + 70 + rows.length * (ch + head);
  const g = cv.getContext('2d');
  g.fillStyle = '#121012'; g.fillRect(0, 0, cv.width, cv.height);
  g.fillStyle = '#efe4d2'; g.font = '600 46px Title, Georgia, serif'; g.textBaseline = 'middle'; g.fillText(title, pad, pad + 26);
  cam.aspect = cw / ch; cam.updateProjectionMatrix();
  stage.renderer.setSize(cw, ch, false);
  rows.forEach((row, r) => {
    const y0 = pad + 70 + r * (ch + head);
    g.fillStyle = '#efe4d2'; g.font = '600 36px Title, Georgia, serif'; g.fillText(row.title, pad, y0 + 28);
    if (row.note) { g.fillStyle = '#a89a88'; g.font = '22px system-ui, sans-serif'; g.fillText(row.note, pad, y0 + 62); }
    row.cells.forEach((cell, k) => {
      const { obj, focus } = cell.build();
      const holder = new THREE.Group(); holder.add(obj); scene.add(holder);
      holder.updateMatrixWorld(true); box.setFromObject(obj, true);
      holder.position.y = -box.min.y; holder.updateMatrixWorld(true);
      box.setFromObject(focus || obj, true); box.getCenter(ctr); box.getSize(size);
      const fill = focus ? 0.62 : 0.9;
      const hgt = Math.max(size.y, size.x * ch / cw * 0.9) / fill;
      const dist = hgt / 2 / Math.tan(THREE.MathUtils.degToRad(cam.fov / 2));
      const yaw = cell.yaw || 0, el = cell.el ?? 0.06;
      cam.position.set(ctr.x + Math.sin(yaw) * Math.cos(el) * dist, ctr.y + Math.sin(el) * dist, ctr.z + Math.cos(yaw) * Math.cos(el) * dist);
      cam.lookAt(ctr);
      stage.renderer.render(scene, cam);
      const x = pad + k * cw, y = y0 + head;
      g.drawImage(stage.renderer.domElement, 0, 0, cw, ch, x + 4, y, cw - 8, ch - 8);
      finishCell(g, x + 4, y, cw - 8, ch - 8, r * 31 + k);
      g.fillStyle = 'rgba(239,228,210,0.6)'; g.font = '20px system-ui, sans-serif'; g.fillText(cell.label, x + 16, y + 24);
      scene.remove(holder);
    });
  });
  return cv;
}

// post: ember glow from below, vignette, film grain (seeded, so every render matches)
function finishCell(g, x, y, w, h, seed) {
  g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip();
  let gr = g.createRadialGradient(x + w / 2, y + h * 1.05, 0, x + w / 2, y + h * 1.05, h * 0.75);
  gr.addColorStop(0, 'rgba(255,120,40,0.16)'); gr.addColorStop(1, 'rgba(255,120,40,0)'); g.fillStyle = gr; g.fillRect(x, y, w, h);
  gr = g.createRadialGradient(x + w / 2, y + h * 0.45, h * 0.3, x + w / 2, y + h * 0.45, h * 0.85);
  gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(0,0,0,0.55)'); g.fillStyle = gr; g.fillRect(x, y, w, h);
  let a = seed * 9301 + 49297; const rnd = () => ((a = (a * 9301 + 49297) % 233280) / 233280);
  for (let i = 0; i < w * h / 90; i++) { g.fillStyle = rnd() < 0.5 ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.08)'; g.fillRect(x + rnd() * w, y + rnd() * h, 1.5, 1.5); }
  for (let i = 0; i < 14; i++) { const ex = x + rnd() * w, ey = y + h * (0.35 + rnd() * 0.6), er = 1 + rnd() * 2.2; g.fillStyle = `rgba(255,${140 + rnd() * 80 | 0},60,${0.35 + rnd() * 0.5})`; g.beginPath(); g.arc(ex, ey, er, 0, 7); g.fill(); }
  g.restore();
}
const VIEWS = [['front', 0], ['three-quarter', -0.7], ['side', -Math.PI / 2], ['back', Math.PI]];
const noFaceShadow = c => { c.headPivot.traverse(m => { m.castShadow = false; }); return c; };
const char = (who, P = {}) => () => { const c = noFaceShadow(MAKE[who]()); c.pose(P); return { obj: c.root }; };
const face = (who, expr, P = {}) => () => { const c = noFaceShadow(MAKE[who]()); c.pose({ ...P, expr }); return { obj: c.root, focus: c.head }; };

window.renderGame = which => {
  let cv;
  if (which === 'sheet') {
    cv = sheet('Kratos & Bia (Greek myth): action-game character sheet', [
      { title: 'Kratos (Strength)', note: 'Son of Pallas and Styx. 7.5 heads tall, heavy build. River-blue chiton, bronze muscle cuirass, pushed-up crested helmet, Zeus\'s iron chain.', cells: VIEWS.map(([l, y]) => ({ label: l, yaw: y, build: char('kratos', POSES.idle.kratos) })) },
      { title: 'Bia (Force)', note: 'His silent sister. Red peplos, gold sash and headband, high braided ponytail, bronze-capped club.', cells: VIEWS.map(([l, y]) => ({ label: l, yaw: y, build: char('bia', POSES.idle.bia) })) },
    ]);
  } else if (which === 'faces') {
    const E = ['neutral', 'angry', 'shout', 'smirk', 'surprise'];
    cv = sheet('Kratos & Bia: expressions', [
      { title: 'Kratos', cells: E.map(e => ({ label: e, yaw: -0.3, el: 0.02, build: face('kratos', e) })) },
      { title: 'Kratos (three-quarter / profile)', cells: [['neutral', -0.75], ['angry', -0.75], ['shout', -Math.PI / 2], ['smirk', -Math.PI / 2], ['neutral', Math.PI / 2]].map(([e, y]) => ({ label: e, yaw: y, el: 0.02, build: face('kratos', e) })) },
      { title: 'Bia', cells: ['calm', 'angry', 'shout', 'smirk', 'surprise'].map(e => ({ label: e, yaw: -0.3, el: 0.02, build: face('bia', e) })) },
      { title: 'Bia (three-quarter / profile)', cells: [['calm', -0.75], ['angry', -0.75], ['shout', -Math.PI / 2], ['calm', -Math.PI / 2], ['calm', Math.PI / 2]].map(([e, y]) => ({ label: e, yaw: y, el: 0.02, build: face('bia', e) })) },
    ], { cw: 380, ch: 400 });
  } else {
    const rows = [];
    for (const who of ['kratos', 'bia']) for (const p of ['idle', 'walk', 'action', 'kneel']) {
      rows.push({ title: `${NAME[who]}: ${p}`, cells: VIEWS.map(([l, y]) => ({ label: l, yaw: y, build: char(who, POSES[p][who]) })) });
    }
    cv = sheet('Kratos & Bia: pose contact sheet (verification)', rows, { cw: 360, ch: 480 });
  }
  return cv.toDataURL('image/png');
};
(async () => { try { await document.fonts.ready; await document.fonts.load('600 40px Title'); } catch (e) {} window.__ready = true; })();
