// PREVIEW-ONLY placeholder sounds.
//
// The release rule is "real recorded SFX only" (docs/stages/S10_RENDER_MIX.md). These synthesized
// stand-ins exist so a rough cut can be timed before the real recordings are chosen. They are written to
// public/sfx_preview/, and tools/mix_audio.py refuses that folder unless --allow-synth is passed.
//
// File names match the `sfx` keys in src/cues.json, so a preview mix.json can map 1:1:
//   "sfx_map": { "water_splash_big": { "file": "../../../template/public/sfx_preview/water_splash_big.wav" }, ... }
//
// usage: node gen-sfx.mjs [padSeconds=60]
import fs from 'fs';

const OUT = 'public/sfx_preview';
fs.mkdirSync(OUT, { recursive: true });
const SR = 44100;
const PAD_SECONDS = Number(process.argv[2] ?? 60);

function wav(name, samples) {
  const n = samples.length;
  const b = Buffer.alloc(44 + n * 2);
  b.write('RIFF', 0); b.writeUInt32LE(36 + n * 2, 4); b.write('WAVEfmt ', 8); b.writeUInt32LE(16, 16);
  b.writeUInt16LE(1, 20); b.writeUInt16LE(1, 22); b.writeUInt32LE(SR, 24); b.writeUInt32LE(SR * 2, 28);
  b.writeUInt16LE(2, 32); b.writeUInt16LE(16, 34); b.write('data', 36); b.writeUInt32LE(n * 2, 40);
  for (let i = 0; i < n; i++) b.writeInt16LE((Math.max(-1, Math.min(1, samples[i])) * 32767) | 0, 44 + i * 2);
  fs.writeFileSync(`${OUT}/${name}.wav`, b);
}
let seed = 7;
const rnd = () => { seed = (seed * 16807) % 2147483647; return (seed / 2147483647) * 2 - 1; };
const make = (sec, fn) => { const n = (SR * sec) | 0; const s = new Float32Array(n); for (let i = 0; i < n; i++) s[i] = fn(i / SR, i); return s; };
const lowNoise = (k) => { let lp = 0; return () => (lp += k * (rnd() - lp)); };

// axe_chop_wood: woody thud + bright crack transient (transient at t=0 so it lands on the cue frame)
{ let ph = 0; const ln = lowNoise(0.25);
  wav('axe_chop_wood', make(0.45, (t) => { ph += (2 * Math.PI * (160 * Math.exp(-t * 18) + 70)) / SR;
    return Math.sin(ph) * Math.exp(-t * 14) * 0.8 + rnd() * Math.exp(-t * 160) * 0.6 + ln() * Math.exp(-t * 25) * 0.5; })); }
// whoosh_short / slip_whoosh: band-limited noise swell
for (const [name, d] of [['whoosh_short', 0.33], ['slip_whoosh', 0.7]]) {
  const ln = lowNoise(0.12);
  wav(name, make(d, (t) => ln() * Math.pow(Math.sin((Math.PI * t) / d), 1.6) * 2.2));
}
// water_splash_big: noisy burst + falling droplets
{ const ln = lowNoise(0.35);
  wav('water_splash_big', make(1.4, (t) => {
    let v = ln() * Math.exp(-t * 4.5) * 1.1 + rnd() * Math.exp(-t * 30) * 0.4;
    for (let k = 0; k < 9; k++) { const t0 = 0.15 + k * 0.11; const d = t - t0;
      if (d > 0 && d < 0.05) v += Math.sin(2 * Math.PI * (900 + k * 170) * d * (1 + d * 18)) * Math.exp(-d * 90) * 0.25; }
    return v; })); }
// magic_rise_shimmer: rising partials with tremolo
wav('magic_rise_shimmer', make(2.2, (t) => {
  let v = 0; for (const f of [440, 660, 880, 1320]) v += Math.sin(2 * Math.PI * f * t * (1 + t * 0.35)) * 0.12;
  return v * (0.6 + 0.4 * Math.sin(2 * Math.PI * 9 * t)) * Math.min(1, t * 2) * Math.min(1, (2.2 - t) * 1.5); }));
// soft_chime / reward_chime: bell partials (single / arpeggio)
const bell = (t, f) => [1, 2.76, 5.4].reduce((a, m, i) => a + Math.sin(2 * Math.PI * f * m * t) * Math.exp(-t * (3 + i * 3)) * (0.3 / (i + 1)), 0);
wav('soft_chime', make(1.6, (t) => bell(t, 1046.5)));
wav('reward_chime', make(2.4, (t) => [523.25, 659.25, 783.99, 1046.5].reduce((a, f, k) => a + (t > k * 0.12 ? bell(t - k * 0.12, f) : 0), 0) * 0.8));
// metal_shing: inharmonic metallic ring
wav('metal_shing', make(1.2, (t) => [2300, 3170, 4410, 5980].reduce((a, f, i) => a + Math.sin(2 * Math.PI * f * t) * Math.exp(-t * (4 + i * 2)) * 0.12, 0) + rnd() * Math.exp(-t * 80) * 0.3));
// pad: warm ambient bed of PAD_SECONDS (synth_ prefix so the mixer treats it as a placeholder anywhere)
{ const notes = [110, 164.81, 220, 277.18];
  wav('synth_pad', make(PAD_SECONDS, (t) => {
    let v = 0; notes.forEach((f, k) => { v += Math.sin(2 * Math.PI * f * t + Math.sin(t * 0.3 + k)) * 0.12 + Math.sin(2 * Math.PI * f * 1.003 * t) * 0.08; });
    return v * (0.75 + 0.25 * Math.sin((2 * Math.PI * t) / 9)) * Math.min(1, t / 3) * Math.min(1, (PAD_SECONDS - t) / 3) * 0.5; })); }

console.log(`placeholder SFX written to ${OUT}/ (preview only - not for release)`);
