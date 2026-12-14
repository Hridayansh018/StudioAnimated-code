// Render many stills of one composition with a single bundle (much faster than repeated `remotion still`).
// usage: node tools/stills.mjs <compositionId> <outDir> <scale> <t1,t2,...seconds>
import path from 'path';
import fs from 'fs';
import { bundle } from '@remotion/bundler';
import { renderStill, selectComposition } from '@remotion/renderer';

const [, , id, outDir, scaleArg, times] = process.argv;
if (!id || !outDir || !times) {
  console.error('usage: node tools/stills.mjs <compositionId> <outDir> <scale> <t1,t2,...>');
  process.exit(1);
}
const browserExecutable = process.env.REMOTION_BROWSER || 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
fs.mkdirSync(outDir, { recursive: true });
const serveUrl = await bundle({ entryPoint: path.resolve('src/index.ts') });
const composition = await selectComposition({ serveUrl, id, browserExecutable });
for (const t of times.split(',').map(Number)) {
  const frame = Math.min(composition.durationInFrames - 1, Math.round(t * composition.fps));
  const output = path.join(outDir, `${id}_${String(frame).padStart(5, '0')}.png`);
  await renderStill({ composition, serveUrl, output, frame, scale: Number(scaleArg || 1), browserExecutable });
  console.log('still', t, 's ->', output);
}
