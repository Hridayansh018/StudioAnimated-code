import { createRequire } from 'module';
import path from 'path';

const require = createRequire(import.meta.url);
const pwPath = require.resolve('playwright', {
  paths: [
    'd:\\StudioAnimated-code\\animation skill\\kratos-recap-cinematic\\node_modules',
    'd:\\StudioAnimated-code\\animation skill\\leon-borninlore-gsap\\node_modules',
    'd:\\StudioAnimated-code\\template\\node_modules',
  ],
});
const { chromium } = require(pwPath);

const SAMPLES_DIR = 'd:\\StudioAnimated-code\\animation skill\\leon-borninlore-benchmark\\samples';

const browser = await chromium.launch({
  executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  headless: true,
});
try {
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });

  await page.goto('file:///' + path.join(SAMPLES_DIR, 'sample_02_svg_rig.html').replace(/\\/g, '/'));
  await page.waitForTimeout(250);
  await page.screenshot({ path: path.join(SAMPLES_DIR, '02_svg_rig_leon.png') });
  console.log('Saved Sample 2');

  await page.goto('file:///' + path.join(SAMPLES_DIR, 'sample_03_canvas_painted.html').replace(/\\/g, '/'));
  await page.waitForTimeout(250);
  await page.screenshot({ path: path.join(SAMPLES_DIR, '03_canvas_painted_leon.png') });
  console.log('Saved Sample 3');
} finally {
  await browser.close();
}
