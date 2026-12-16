import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { createRequire } from 'node:module';
const require = createRequire('D:/StudioAnimated-code/projects/loreline-facekit-cinematic/package.json'); const { chromium } = require('playwright');
const ROOT = 'D:/StudioAnimated-code/projects/zz-2d5-sample2/web', T = { '.js': 'text/javascript', '.html': 'text/html', '.json': 'application/json' };
const srv = http.createServer((q, r) => { const f = q.url.split('?')[0]; fs.readFile(path.join(ROOT, f), (e, d) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': T[path.extname(f)] || 'application/octet-stream' }); r.end(d); }); }).listen(0);
const b = await chromium.launch({ args: ['--use-angle=d3d11'] }); const p = await b.newPage(); p.on('pageerror', e => console.log('ERR', e.message));
await p.goto(`http://localhost:${srv.address().port}/index.html`); await p.waitForFunction(() => window.READY);
console.log(await p.evaluate(() => { try { window.renderFrame(175); const d = CTX.getImageData(960, 1000, 1, 1).data; return 'ok ' + Array.from(d); } catch (e) { return 'ERR ' + e.message + ' ' + e.stack; } }));
await b.close(); srv.close();
