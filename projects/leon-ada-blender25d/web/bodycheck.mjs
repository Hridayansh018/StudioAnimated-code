// bodycheck.mjs: orthographic front & side body check of Leon (1.80 m) & Ada (1.71 m) side-by-side with head-proportion guides.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire('D:/StudioAnimated-code/projects/loreline-facekit-cinematic/package.json');
const { chromium } = require('playwright');
const ROOT = path.resolve('projects/leon-ada-blender25d/web');
const OUT = path.resolve('projects/leon-ada-blender25d/build/bodycheck.jpg');
const T = { '.js': 'text/javascript', '.html': 'text/html', '.json': 'application/json', '.glb': 'model/gltf-binary' };

const srv = http.createServer((q, r) => {
  const f = q.url.split('?')[0];
  fs.readFile(path.join(ROOT, f), (e, d) => {
    if (e) { r.writeHead(404); return r.end(); }
    r.writeHead(200, { 'Content-Type': T[path.extname(f)] || 'application/octet-stream' });
    r.end(d);
  });
}).listen(0);

const b = await chromium.launch({ args: ['--use-angle=d3d11'] });
const p = await b.newPage({ viewport: { width: 1920, height: 1080 } });
p.on('pageerror', e => console.log('ERR', e.message));
await p.goto(`http://localhost:${srv.address().port}/index.html`);
await p.waitForFunction(() => window.READY);

const f = +(process.argv[2] || 240); // frame where both stand near center (t=8s -> 240, or t=11s -> 330)
const url = await p.evaluate(f => {
  window.NOFACE = true;
  window.renderFrame(f);
  const { scene, renderer, effect, THREE } = window.__dbg;
  let pelL, pelA;
  const rL = window.__scene.getObjectByName('rig_leon'), rA = window.__scene.getObjectByName('rig_ada');
  if (rL) rL.traverse(o => { if (o.isBone && o.name.startsWith('pelvis')) { pelL = new THREE.Vector3(); o.getWorldPosition(pelL); } });
  if (rA) rA.traverse(o => { if (o.isBone && o.name.startsWith('pelvis')) { pelA = new THREE.Vector3(); o.getWorldPosition(pelA); } });
  window.__scene.traverse(o => {
    if (o.isMesh && /^head_leon/.test(o.name)) o.material = new THREE.MeshToonMaterial({ color: '#deb092' });
    if (o.isMesh && /^hair_leon/.test(o.name)) o.material = new THREE.MeshToonMaterial({ color: '#967754' });
    if (o.isMesh && /^head_ada/.test(o.name)) o.material = new THREE.MeshToonMaterial({ color: '#e6beaa' });
    if (o.isMesh && /^hair_ada/.test(o.name)) o.material = new THREE.MeshToonMaterial({ color: '#19171e' });
    if (o.isMesh && /^(floor|palm_|pier_|umb_|surfboard|rock_)/.test(o.name)) o.visible = false;
  });
  scene.fog = null;
  const out = document.createElement('canvas'); out.width = 1920; out.height = 1080;
  const g = out.getContext('2d'); g.fillStyle = '#efe6d6'; g.fillRect(0, 0, 1920, 1080);

  const setVis = (who, vis) => window.__scene.traverse(o => { if (o.isMesh && (o.name.startsWith(who + '_') || o.name.endsWith('_' + who))) o.visible = vis; });
  const renderOrtho = (target, dir, dx, w = 460) => {
    const oc = new THREE.OrthographicCamera(-0.46, 0.46, 1.02, -1.02, 0.1, 50);
    const c = new THREE.Vector3(target.x, 0.92, target.z);
    oc.position.copy(c).add(new THREE.Vector3(dir[0] * 10, 0, dir[1] * 10));
    oc.lookAt(c); oc.updateMatrixWorld(); oc.updateProjectionMatrix();
    renderer.setClearColor(0x000000, 0); renderer.clear(); renderer.setSize(w, 1080, false);
    effect.render(scene, oc);
    g.drawImage(renderer.domElement, 0, 0, w, 1080, dx, 0, w, 1080);
  };
  if (pelL) { setVis('ada', false); setVis('leon', true); renderOrtho(pelL, [0, 1], 110); renderOrtho(pelL, [1, 0], 540); }
  if (pelA) { setVis('leon', false); setVis('ada', true); renderOrtho(pelA, [0, 1], 990); renderOrtho(pelA, [1, 0], 1410); }

  g.strokeStyle = 'rgba(180,35,35,0.5)'; g.fillStyle = '#902828'; g.font = '600 18px sans-serif';
  const yOf = z => 540 - (z - 0.90) * (1080 / 2.04);
  for (let k = 0; k <= 8; k++) {
    const y = yOf(1.80 - k * (1.80 / 8.0));
    g.beginPath(); g.moveTo(80, y); g.lineTo(1860, y); g.stroke();
    g.fillText(`${k}h`, 32, y + 6);
  }
  g.fillStyle = '#222'; g.font = '700 22px sans-serif';
  g.fillText('LEON S. KENNEDY (1.80 m)', 260, 40);
  g.fillText('ADA WONG (1.71 m)', 1160, 40);
  return out.toDataURL('image/jpeg', 0.92);
}, f);

fs.writeFileSync(OUT, Buffer.from(url.split(',')[1], 'base64'));
console.log('wrote', OUT);
await b.close();
srv.close();
