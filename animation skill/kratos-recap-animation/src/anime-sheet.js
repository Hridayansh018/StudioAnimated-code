// Character sheet, expression sheet and pose contact sheet for the anime Kratos & Bia (3D).
import { THREE, createStage, skyGradient, sunlight } from './kit.js';
import { makeAnimeKratos, makeAnimeBia, POSES } from './anime-cast.js';

const stage = createStage({ video: { width: 1920, height: 1080, fps: 24, duration: 1 }, exposure: 1.0 });
const MAKE = { kratos: makeAnimeKratos, bia: makeAnimeBia };
const NAME = { kratos: 'Kratos', bia: 'Bia' };

const scene = new THREE.Scene();
skyGradient(scene, [[0, '#e6ebf2'], [1, '#f5efe3']]);
sunlight(scene, { dir: [-3, 6, 6], area: 3, ambient: 1.7, intensity: 2.4, sky: '#dfe8ff', ground: '#b9ab98' });
const floor = new THREE.Mesh(new THREE.CircleGeometry(20, 48), new THREE.ShadowMaterial({ opacity: 0.16 }));
floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);
const cam = new THREE.PerspectiveCamera(22, 1, 0.01, 100);
const box = new THREE.Box3(), ctr = new THREE.Vector3(), size = new THREE.Vector3();

// rows: [{ title, note, cells: [{ label, build() -> { obj, focus? }, yaw, el? }] }]
function sheet(title, rows, o = {}) {
  const cw = o.cw || 460, ch = o.ch || 620, head = 84, pad = 26, cols = Math.max(...rows.map(r => r.cells.length));
  const cv = document.createElement('canvas');
  cv.width = pad * 2 + cols * cw; cv.height = pad * 2 + 70 + rows.length * (ch + head);
  const g = cv.getContext('2d');
  g.fillStyle = '#faf7f0'; g.fillRect(0, 0, cv.width, cv.height);
  g.fillStyle = '#2a2230'; g.font = '600 46px Title, Georgia, serif'; g.textBaseline = 'middle'; g.fillText(title, pad, pad + 26);
  cam.aspect = cw / ch; cam.updateProjectionMatrix();
  stage.renderer.setSize(cw, ch, false);
  rows.forEach((row, r) => {
    const y0 = pad + 70 + r * (ch + head);
    g.fillStyle = '#2a2230'; g.font = '600 36px Title, Georgia, serif'; g.fillText(row.title, pad, y0 + 28);
    if (row.note) { g.fillStyle = '#6b6470'; g.font = '22px system-ui, sans-serif'; g.fillText(row.note, pad, y0 + 62); }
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
      g.fillStyle = 'rgba(42,34,48,0.55)'; g.font = '20px system-ui, sans-serif'; g.fillText(cell.label, x + 16, y + 24);
      scene.remove(holder);
    });
  });
  return cv;
}

const VIEWS = [['front', 0], ['three-quarter', -0.7], ['side', -Math.PI / 2], ['back', Math.PI]];
const char = (who, P = {}) => () => { const c = MAKE[who](); c.pose(P); return { obj: c.root }; };
const face = (who, expr, P = {}) => () => { const c = MAKE[who](); c.pose({ ...P, expr }); return { obj: c.root, focus: c.head }; };

window.renderAnime = which => {
  let cv;
  if (which === 'sheet') {
    cv = sheet('Kratos & Bia (Greek myth): anime character sheet', [
      { title: 'Kratos (Strength)', note: 'Son of Pallas and Styx. 7.5 heads tall. River-blue chiton, bronze muscle cuirass, pushed-up crested helmet, Zeus\'s iron chain.', cells: VIEWS.map(([l, y]) => ({ label: l, yaw: y, build: char('kratos', POSES.idle.kratos) })) },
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
