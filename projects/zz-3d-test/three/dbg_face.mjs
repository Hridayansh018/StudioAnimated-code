import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { createRequire } from 'node:module';
const require = createRequire('D:/StudioAnimated-code/projects/loreline-facekit-cinematic/package.json'); const { chromium } = require('playwright');
const ROOT = 'D:/StudioAnimated-code/projects/zz-3d-test/three';
const srv = http.createServer((q, r) => fs.readFile(path.join(ROOT, q.url.split('?')[0]), (e, d) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': ({ '.js': 'text/javascript', '.html': 'text/html', '.json': 'application/json' })[path.extname(q.url.split('?')[0])] || 'application/octet-stream' }); r.end(d); })).listen(0);
const b = await chromium.launch({ args: ['--use-angle=d3d11', '--enable-gpu'] }); const p = await b.newPage({ viewport: { width: 1920, height: 1080 } });
p.on('pageerror', e => console.log('ERR', e.message));
await p.goto(`http://localhost:${srv.address().port}/hybrid.html`); await p.waitForFunction(() => window.READY);
const yaws = JSON.parse(process.argv[2] || '[0,0.7,1.2,1.6,2.2,3.1]'), hl = process.argv[3] === 'nohl';
const url = await p.evaluate(([yaws, hl]) => {
  CTX.setTransform(1, 0, 0, 1, 0, 0); CTX.fillStyle = '#5a6a8a'; CTX.fillRect(0, 0, W, H);
  yaws.forEach((yaw, i) => face(CTX, 170 + i * 315, 420, 1.0, { pal: ELI.pal, hairBack: ELI.hairBack, hairFront: ELI.hairFront, hairline: hl ? undefined : ELI.hairline }, { yaw, L: -1, expr: expr('neutral') }));
  return document.getElementById('c').toDataURL('image/jpeg', 0.92);
}, [yaws, hl]);
fs.writeFileSync('../build/dbg_face.jpg', Buffer.from(url.split(',')[1], 'base64')); await b.close(); srv.close();
