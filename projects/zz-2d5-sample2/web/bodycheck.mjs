// front + side orthographic body check with 8-head guide lines (H = 1.80 m), 3D layer only, head shown as the 3D proxy
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { createRequire } from 'node:module';
const require = createRequire('D:/StudioAnimated-code/projects/loreline-facekit-cinematic/package.json'); const { chromium } = require('playwright');
const ROOT = 'D:/StudioAnimated-code/projects/zz-2d5-sample2/web', T = { '.js': 'text/javascript', '.html': 'text/html', '.json': 'application/json' };
const srv = http.createServer((q, r) => { const f = q.url.split('?')[0]; fs.readFile(path.join(ROOT, f), (e, d) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': T[path.extname(f)] || 'application/octet-stream' }); r.end(d); }); }).listen(0);
const b = await chromium.launch({ args: ['--use-angle=d3d11'] }); const p = await b.newPage({ viewport: { width: 1920, height: 1080 } }); p.on('pageerror', e => console.log('ERR', e.message));
await p.goto(`http://localhost:${srv.address().port}/index.html`); await p.waitForFunction(() => window.READY);
const f = +(process.argv[2] || 200);
const url = await p.evaluate(f => {
  window.NOFACE = true; window.renderFrame(f); const { scene, renderer, effect, THREE } = window.__dbg;
  let hip; window.__scene.traverse(o => { if (o.isBone && o.name === 'pelvis') { hip = new THREE.Vector3(); o.getWorldPosition(hip); } if (o.isMesh && /^head/.test(o.name)) o.material = new THREE.MeshToonMaterial({ color: '#e0a982' }); if (o.isMesh && /^hair/.test(o.name)) o.material = new THREE.MeshToonMaterial({ color: '#4a2f22' }); });
  scene.fog = null; const out = document.createElement('canvas'); out.width = 1920; out.height = 1080; const g = out.getContext('2d'); g.fillStyle = '#efe6d6'; g.fillRect(0, 0, 1920, 1080);
  const views = [[0, 1], [1, 0]];                                   // front (from -Y blender = +Z three), side (from +X)
  views.forEach(([sx, sz], i) => {
    const oc = new THREE.OrthographicCamera(-0.62, 0.62, 1.0, -1.0, 0.1, 50); const c = new THREE.Vector3(hip.x, 0.92, hip.z);
    oc.position.copy(c).add(new THREE.Vector3(sx * 10, 0, sz * 10)); oc.lookAt(c); oc.updateMatrixWorld(); oc.updateProjectionMatrix();
    renderer.setClearColor(0x000000, 0); renderer.clear(); renderer.setSize(667, 1080, false); effect.render(scene, oc);
    g.drawImage(renderer.domElement, 0, 0, 667, 1080, 300 + i * 700, 0, 667, 1080);
  });
  g.strokeStyle = 'rgba(200,40,40,0.6)'; g.fillStyle = '#a03030'; g.font = '20px sans-serif';
  const yOf = z => 540 - (z - 0.92) * 540;
  const L = ['top', 'chin', 'chest', 'navel', 'crotch', 'mid-thigh', 'knee', '', 'floor'];
  for (let k = 0; k <= 8; k++) { const y = yOf(1.8 - k * 0.225); g.beginPath(); g.moveTo(200, y); g.lineTo(1750, y); g.stroke(); g.fillText(L[k], 60, y + 6); }
  return out.toDataURL('image/jpeg', 0.9);
}, f);
fs.writeFileSync('../build/bodycheck.jpg', Buffer.from(url.split(',')[1], 'base64')); await b.close(); srv.close();
