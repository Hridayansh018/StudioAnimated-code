// Render several MoveLab strips from one bundle.
// usage: node tools/lab.mjs <outDir> '<json array of input-props objects>'
import path from 'path';
import fs from 'fs';
import { bundle } from '@remotion/bundler';
import { renderStill, selectComposition } from '@remotion/renderer';
const [, , outDir, json] = process.argv;
const list = JSON.parse(json);
fs.mkdirSync(outDir, { recursive: true });
const browserExecutable = process.env.REMOTION_BROWSER || 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const serveUrl = await bundle({ entryPoint: path.resolve('src/index.ts') });
for (let i = 0; i < list.length; i++) {
  const inputProps = list[i];
  const composition = await selectComposition({ serveUrl, id: 'MoveLab', inputProps, browserExecutable });
  const name = inputProps.name || `${inputProps.mode || inputProps.move}_${i}`;
  const output = path.join(outDir, `${name}.png`);
  await renderStill({ composition, serveUrl, output, inputProps, scale: inputProps.outScale || 0.5, browserExecutable });
  console.log('lab ->', output);
}
