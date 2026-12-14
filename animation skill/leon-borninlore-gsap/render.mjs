// Render build/leon-borninlore-gsap.html to stills or full 1080p 24fps MP4 with parallel Playwright workers.
import { createRequire } from 'module';
import { spawn, execFileSync } from 'child_process';
import { mkdirSync, writeFileSync, rmSync, existsSync } from 'fs';
import { resolve, join } from 'path';
import { pathToFileURL } from 'url';

const require = createRequire(import.meta.url);
const { chromium } = require('../kratos-recap-cinematic/node_modules/playwright');

const A = process.argv.slice(2);
const arg = (k, d) => { const i = A.indexOf('--' + k); return i < 0 ? d : A[i + 1]; };

const htmlPath = resolve('build/leon-borninlore-gsap.html');
const url = `${pathToFileURL(htmlPath).href}?render=1`;
const W = 1920, H = 1080;

async function openPage() {
  const b = await chromium.launch().catch(() => chromium.launch({ channel: 'chrome' }));
  const p = await b.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 1 });
  p.on('pageerror', (e) => console.log('PAGE ERROR:', e.message));
  await p.goto(url);
  await p.waitForFunction(() => window.__ready === true, null, { timeout: 30000 });
  return { b, p };
}

async function grab(p, t, type = 'jpeg') {
  await p.evaluate((time) => window.seek(time), t);
  return await p.screenshot({ type, ...(type === 'jpeg' ? { quality: 93 } : {}) });
}

if (A.includes('--stills')) {
  const times = arg('stills', '0.5,1.4,2.76,4.2,5.3,7.06,7.86,8.85,9.5').split(',').map(Number);
  const dir = 'build/stills';
  rmSync(dir, { recursive: true, force: true });
  mkdirSync(dir, { recursive: true });
  const { b, p } = await openPage();
  const files = [];
  for (const [i, t] of times.entries()) {
    const f = join(dir, `s${String(i).padStart(2, '0')}_${t.toFixed(2)}s.png`);
    writeFileSync(f, await grab(p, t, 'png'));
    files.push(f);
  }
  await b.close();
  const cols = Math.min(3, times.length);
  writeFileSync(join(dir, 'stills.txt'), files.map((f) => `file '${resolve(f)}'`).join('\n'));
  execFileSync('ffmpeg', [
    '-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', join(dir, 'stills.txt'),
    '-vf', `scale=640:-1,tile=${cols}x${Math.ceil(times.length / cols)}:padding=6:color=181a1e`,
    '-frames:v', '1', `${dir}/sheet.jpg`,
  ]);
  console.log(`stills -> ${dir}/sheet.jpg (${times.length} frames, ${cols} across)`);
  process.exit(0);
}

// Generate clean atmospheric audio (rain bed + gunshot impacts at 7.05s, 7.85s + stamp thud at 8.72s)
mkdirSync('build', { recursive: true });
const rawAudio = resolve('build/audio_raw.wav');
const audioPath = resolve('build/audio.wav');
{
  const sr = 48000, dur = 10.0, n = sr * dur, ch = 2;
  const pcm = Buffer.alloc(44 + n * ch * 2);
  pcm.write('RIFF', 0); pcm.writeUInt32LE(36 + n * ch * 2, 4); pcm.write('WAVEfmt ', 8);
  pcm.writeUInt32LE(16, 16); pcm.writeUInt16LE(1, 20); pcm.writeUInt16LE(ch, 22);
  pcm.writeUInt32LE(sr, 24); pcm.writeUInt32LE(sr * ch * 2, 28); pcm.writeUInt16LE(ch * 2, 32); pcm.writeUInt16LE(16, 34);
  pcm.write('data', 36); pcm.writeUInt32LE(n * ch * 2, 40);
  let lp = 0;
  for (let i = 0; i < n; i++) {
    const t = i / sr;
    const noise = Math.random() * 2 - 1;
    lp = lp * 0.85 + noise * 0.15;
    let s = lp * 0.06 + Math.sin(2 * Math.PI * 58 * t) * 0.02 + Math.sin(2 * Math.PI * 116 * t) * 0.01;
    if (t >= 7.05) s += noise * 0.65 * Math.exp(-34 * (t - 7.05));
    if (t >= 7.85) s += noise * 0.65 * Math.exp(-34 * (t - 7.85));
    if (t >= 8.72) s += Math.sin(2 * Math.PI * 86 * (t - 8.72)) * 0.6 * Math.exp(-22 * (t - 8.72));
    const v = Math.max(-32767, Math.min(32767, Math.round(s * 28000)));
    pcm.writeInt16LE(v, 44 + i * 4);
    pcm.writeInt16LE(v, 44 + i * 4 + 2);
  }
  writeFileSync(rawAudio, pcm);
  execFileSync('ffmpeg', [
    '-y', '-loglevel', 'error', '-i', rawAudio,
    '-af', 'afade=t=in:st=0:d=0.35,afade=t=out:st=9.4:d=0.6,loudnorm=I=-16:TP=-1.5:LRA=11',
    audioPath,
  ]);
  rmSync(rawAudio, { force: true });
}

const { p: probe, b: pb } = await openPage();
const V = await probe.evaluate(() => window.VIDEO);
await pb.close();

const fps = V.fps;
const totalFrames = Math.round(V.duration * fps);
const workers = +arg('workers', 4);
const out = resolve('build/leon-borninlore-gsap.mp4');
const tmp = 'build/segments';
rmSync(tmp, { recursive: true, force: true });
mkdirSync(tmp, { recursive: true });

console.log(`rendering ${totalFrames} frames (${V.duration.toFixed(1)} s) at ${W}x${H}, ${fps} fps, ${workers} workers`);
const T0 = Date.now();
let done = 0;

async function worker(w, a, z) {
  const segFile = join(tmp, `seg${w}.mp4`);
  const ff = spawn('ffmpeg', [
    '-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(fps), '-c:v', 'mjpeg', '-i', '-',
    '-c:v', 'libx264', '-preset', 'medium', '-crf', '18', '-pix_fmt', 'yuv420p', '-r', String(fps), segFile,
  ]);
  ff.stderr.on('data', (d) => process.stderr.write(d));
  const { b, p } = await openPage();
  for (let f = a; f < z; f++) {
    const buf = await grab(p, f / fps, 'jpeg');
    if (!ff.stdin.write(buf)) await new Promise((r) => ff.stdin.once('drain', r));
    if (++done % 48 === 0) {
      const s = (Date.now() - T0) / 1000;
      console.log(`  ${done}/${totalFrames} frames (${s.toFixed(1)} s)`);
    }
  }
  ff.stdin.end();
  await new Promise((r) => ff.on('close', r));
  await b.close();
  return segFile;
}

const per = Math.ceil(totalFrames / workers);
const jobs = [];
for (let w = 0; w < workers; w++) {
  const a = w * per;
  const z = Math.min(totalFrames, a + per);
  if (a < z) jobs.push(worker(w, a, z));
}
const segs = await Promise.all(jobs);
writeFileSync(join(tmp, 'concat.txt'), segs.map((s) => `file '${resolve(s)}'`).join('\n'));
const rawVid = join(tmp, 'raw.mp4');
execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', join(tmp, 'concat.txt'), '-c', 'copy', rawVid]);
execFileSync('ffmpeg', [
  '-y', '-loglevel', 'error', '-i', rawVid, '-i', audioPath,
  '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-shortest', '-movflags', '+faststart', out,
]);

const reviewDir = 'build/review';
rmSync(reviewDir, { recursive: true, force: true });
mkdirSync(reviewDir, { recursive: true });
execFileSync('ffmpeg', [
  '-y', '-loglevel', 'error', '-i', out,
  '-vf', 'fps=1,scale=480:-1,tile=5x2:padding=4:color=181a1e',
  '-frames:v', '1', `${reviewDir}/contact-01.jpg`,
]);
rmSync(tmp, { recursive: true, force: true });
console.log(`done in ${((Date.now() - T0) / 1000).toFixed(1)} s -> ${out}`);
console.log(`review sheet -> ${reviewDir}/contact-01.jpg`);
