// Build src/anime-sheet.js into build/anime-cast.html and render the character sheet + verification contact sheet.
//   node render-anime.mjs [sheet|faces|contact]
import { build } from 'esbuild';
import { createRequire } from 'module';
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'fs';
import { resolve } from 'path';
import { pathToFileURL } from 'url';
import { execFileSync } from 'child_process';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
mkdirSync('build/design', { recursive: true }); mkdirSync('build/review', { recursive: true });

const res = await build({ entryPoints: ['src/anime-sheet.js'], bundle: true, format: 'iife', minify: true, write: false, target: 'es2020', logLevel: 'warning' });
const font = existsSync('src/assets/title.woff2')
  ? `@font-face{font-family:'Title';font-weight:100 900;src:url(data:font/woff2;base64,${readFileSync('src/assets/title.woff2').toString('base64')}) format('woff2')}` : '';
const html = `<!doctype html><html><head><meta charset="utf-8"><title>Kratos & Bia anime sheets</title><style>${font}body{margin:0;background:#faf7f0}</style></head>
<body><canvas id="c" width="1920" height="1080" style="display:none"></canvas><script>${res.outputFiles[0].text.replace(/<\/script/gi, '<\\/script')}</script></body></html>`;
writeFileSync('build/anime-cast.html', html);

const GL = ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'];
const b = await chromium.launch({ args: GL }).catch(() => chromium.launch({ channel: 'chrome', args: GL }));
const p = await b.newPage({ viewport: { width: 1280, height: 720 } });
p.on('pageerror', e => console.log('PAGE ERROR', e.message));
await p.goto(pathToFileURL(resolve('build/anime-cast.html')).href + '?render=1');
await p.waitForFunction(() => window.__ready === true, null, { timeout: 120000 });
const save = async (which, file) => {
  const t = Date.now();
  const d = await p.evaluate(w => window.renderAnime(w), which);
  writeFileSync(file, Buffer.from(d.slice(d.indexOf(',') + 1), 'base64'));
  console.log('->', file, ((Date.now() - t) / 1000).toFixed(1) + 's');
};
const only = process.argv[2];
if (!only || only === 'sheet') await save('sheet', 'build/design/anime-character-sheet.png');
if (!only || only === 'faces') await save('faces', 'build/design/anime-expressions.png');
if (!only || only === 'contact') await save('contact', 'build/review/anime-contact-sheet.png');
await b.close();
if (!only || only === 'contact') { execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', 'build/review/anime-contact-sheet.png', '-vf', 'scale=1500:-1', '-q:v', '3', 'build/review/anime-contact-sheet.jpg']); console.log('-> build/review/anime-contact-sheet.jpg'); }
