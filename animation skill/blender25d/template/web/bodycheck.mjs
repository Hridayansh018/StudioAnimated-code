// bodycheck.mjs: Orthographic front & side 8-head proportion check for every actor in camera.json.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';

function findPkg(name, startDir) {
  let dir = path.resolve(startDir);
  for (let i = 0; i < 6; i++) {
    const cand = path.join(dir, 'node_modules', name);
    if (fs.existsSync(cand)) return cand;
    const parent = path.dirname(dir);
    if (parent === dir) break;
    dir = parent;
  }
  const projRoot = path.resolve(startDir, '..', '..');
  if (fs.existsSync(projRoot)) {
    for (const sub of fs.readdirSync(projRoot)) {
      for (const rel of [path.join(sub, 'node_modules', name), path.join(sub, 'web', 'node_modules', name)]) {
        const cand = path.join(projRoot, rel);
        if (fs.existsSync(cand)) return cand;
      }
    }
  }
  return null;
}

function loadPlaywright() {
  const localReq = createRequire(import.meta.url);
  for (const cand of ['playwright', path.resolve('../../node_modules/playwright'), path.resolve('../../../node_modules/playwright')]) {
    try { return localReq(cand); } catch {}
  }
  const found = findPkg('playwright', path.resolve('web'));
  if (found) return localReq(found);
  throw new Error('playwright not found; run `npm install` in web/ or repo root');
}

const { chromium } = loadPlaywright();
const WEB = path.resolve('web');
const OUT = path.resolve('build/bodycheck.jpg');
fs.mkdirSync(path.dirname(OUT), { recursive: true });
const THREE_FALLBACK = findPkg('three', WEB);
const T = { '.js': 'text/javascript', '.html': 'text/html', '.json': 'application/json', '.glb': 'model/gltf-binary' };

const srv = http.createServer((q, r) => {
  const cleanUrl = decodeURIComponent(q.url.split('?')[0]);
  let p = path.join(WEB, cleanUrl);
  if (!fs.existsSync(p) && cleanUrl.startsWith('/node_modules/three/') && THREE_FALLBACK) {
    p = path.join(THREE_FALLBACK, cleanUrl.slice('/node_modules/three/'.length));
  }
  fs.readFile(p, (e, d) => {
    if (e) { r.writeHead(404); return r.end(); }
    r.writeHead(200, { 'Content-Type': T[path.extname(p)] || 'application/octet-stream' });
    r.end(d);
  });
}).listen(0);

const b = await chromium.launch({ args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader'] });
const p = await b.newPage({ viewport: { width: 1920, height: 1080 } });
p.on('pageerror', e => console.log('ERR', e.message));
await p.goto(`http://localhost:${srv.address().port}/index.html`);
await p.waitForFunction(() => window.READY);

const fArg = +(process.argv[2] || 1);
const url = await p.evaluate(f => {
  window.NOFACE = true;
  window.renderFrame(f);
  const { scene, renderer, effect, THREE } = window.__dbg;

  const actorIds = [];
  const rigs = [];
  window.__scene.traverse(o => {
    if (o.name && o.name.startsWith('rig_')) {
      const id = o.name.slice(4);
      actorIds.push(id);
      let pel = null;
      o.traverse(b => { if (!pel && b.isBone && b.name.startsWith('pelvis')) { pel = new THREE.Vector3(); b.getWorldPosition(pel); } });
      rigs.push({ id, pel });
    }
    if (o.isMesh && /^head_/.test(o.name)) o.material = new THREE.MeshToonMaterial({ color: '#deb092' });
    else if (o.isMesh && /^hair_/.test(o.name)) o.material = new THREE.MeshToonMaterial({ color: '#453830' });
    else if (o.isMesh && !actorIds.some(id => o.name.startsWith(id + '_') || o.name.endsWith('_' + id)) && !/^rig_/.test(o.name)) {
      // Hide set/ground props if they don't belong to any rig
      if (!/^(head_|hair_)/.test(o.name) && !/_(torso|head|hair|arm|hand|leg|boot|strap|belt|collar)/.test(o.name)) {
        if (/^(floor|palm_|pier_|umb_|surfboard|rock_|prop_|bg_)/.test(o.name)) o.visible = false;
      }
    }
  });
  scene.fog = null;
  const out = document.createElement('canvas'); out.width = 1920; out.height = 1080;
  const g = out.getContext('2d'); g.fillStyle = '#efe6d6'; g.fillRect(0, 0, 1920, 1080);

  const setVis = (who, vis) => window.__scene.traverse(o => {
    if (o.isMesh && (o.name.startsWith(who + '_') || o.name.endsWith('_' + who))) o.visible = vis;
  });
  const renderOrtho = (target, dir, dx, w) => {
    const oc = new THREE.OrthographicCamera(-0.46, 0.46, 1.02, -1.02, 0.1, 50);
    const c = new THREE.Vector3(target.x, 0.92, target.z);
    oc.position.copy(c).add(new THREE.Vector3(dir[0] * 10, 0, dir[1] * 10));
    oc.lookAt(c); oc.updateMatrixWorld(); oc.updateProjectionMatrix();
    renderer.setClearColor(0x000000, 0); renderer.clear(); renderer.setSize(w, 1080, false);
    effect.render(scene, oc);
    g.drawImage(renderer.domElement, 0, 0, w, 1080, dx, 0, w, 1080);
  };

  const count = Math.max(1, rigs.length);
  const slotW = Math.floor(1760 / count);
  const viewW = Math.min(460, Math.floor(slotW * 0.48));
  for (const r of rigs) setVis(r.id, false);
  rigs.forEach((r, i) => {
    if (!r.pel) return;
    setVis(r.id, true);
    const x0 = 90 + i * slotW;
    renderOrtho(r.pel, [0, 1], x0, viewW);
    renderOrtho(r.pel, [1, 0], x0 + viewW + 10, viewW);
    setVis(r.id, false);
    g.fillStyle = '#222'; g.font = '700 22px sans-serif';
    g.fillText(r.id.toUpperCase(), x0 + viewW - 40, 40);
  });

  g.strokeStyle = 'rgba(180,35,35,0.5)'; g.fillStyle = '#902828'; g.font = '600 18px sans-serif';
  const yOf = z => 540 - (z - 0.90) * (1080 / 2.04);
  for (let k = 0; k <= 8; k++) {
    const y = yOf(1.80 - k * (1.80 / 8.0));
    g.beginPath(); g.moveTo(80, y); g.lineTo(1860, y); g.stroke();
    g.fillText(`${k}h`, 32, y + 6);
  }
  return out.toDataURL('image/jpeg', 0.92);
}, fArg);

fs.writeFileSync(OUT, Buffer.from(url.split(',')[1], 'base64'));
console.log('wrote', OUT);
await b.close();
srv.close();
