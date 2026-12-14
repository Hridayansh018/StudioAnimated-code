// SECTION 04 · Betrayal on Olympus (407.5 – 535.1 s)
import React from 'react';
import { interpolate } from 'remotion';
import { clamp } from '../../theme';
import { POSES } from '../../moves';
import { BurningHouse, BackgroundCrowd } from '../../live';
import { LightPool } from '../../look';
import type { ShotDef } from './direct';
import { K, N, push, glide, exchange, heartbeat } from './shotlib';
import { Throne, GlowOrb, FallingColumn } from './props';
import { GhostHands } from './props2';
import { Eagle, Pegasus, Colossus, BronzeHand, LoomThreads, EnergyStream, GaiaFace } from './props3';

export const S04: ShotDef[] = [
  // ── the golden throne does not quiet his rage ───────────────────────────
  { s: 407.51, e: 413.92, set: 'set_olympus', cam: push(960, 650, 1.25, 1.0, 6.4), tr: { kind: 'dip', half: 10 }, tint: { color: '#8a6a1a', opacity: 0.12 },
    actors: [K('k', 'greek', 960), ...[0, 1, 2, 3].map((i) => N(`h${i}`, 'hoplite', 360 + i * 130 + (i > 1 ? 800 : 0), { weapon: 'spartan_spear', seed: i, y: 1020 }))],
    act: (c) => { c.pose('k', 0, POSES.throne); c.pose('k', 2.4, { ...POSES.throne, rU: 40, rF: 90, lU: 40, lF: 90 }, { dur: 0.5 }); c.pose('k', 3.6, { ...POSES.throne, rU: 70, rF: 130 }, { dur: 0.7, expr: { brow: 'furrowed', mouth: 'snarl' } }); },
    deco: () => <Throne x={960} y={1010} s={1.8} glow={0.6} /> },
  // ── legions across Greece, tearing down temples ─────────────────────────
  { s: 413.92, e: 421.58, set: 'set_sparta_field', follow: { id: 'k', k: 1, offX: 360 }, cam: [{ t: 0, y: 640, z: 1.05 }], tr: { kind: 'whip', dir: 1 },
    actors: [K('k', 'greek', 260, { weapon: 'blades_of_chaos', z: 3 }), ...[0, 1, 2, 3, 4].map((i) => N(`h${i}`, 'hoplite', 40 - i * 230, { weapon: 'spartan_spear', seed: i, y: 1010 + (i % 2) * 40, z: i % 2 }))],
    act: (c) => { c.walk('k', 0, 2800, 5.0); c.strike('k', null, 3.2, 'slash', null, { power: 3, style: 'blade' }); c.walk('k', 4.6, 3600, 3.0); [0, 1, 2, 3, 4].forEach((i) => c.walk(`h${i}`, 0, 2540 - i * 230, 5.0)); [0, 1, 2, 3, 4].forEach((i) => c.walk(`h${i}`, 5.0, 3300 - i * 230, 2.6)); },
    deco: (c) => (<g><FallingColumn x={1500} y={1000} h={440} t={c.t} fallT={3.4} dir={1} /><FallingColumn x={1760} y={1000} h={400} t={c.t} fallT={4.0} dir={1} /><FallingColumn x={2000} y={1000} h={420} t={c.t} fallT={4.8} dir={1} /></g>),
    fx: [{ t: 3.4, kind: 'dust', x: 1560, y: 1000, n: 8 }, { t: 3.4, kind: 'sfx', id: 'stone_smash', gain: -6 }] },
  // ── Rhodes: Zeus's eagle drains his divine size ─────────────────────────
  { s: 421.58, e: 428.56, set: 'set_olympus', cam: push(960, 520, 0.9, 1.05, 7.0), tr: { kind: 'cut' }, tint: { color: '#0a1020', opacity: 0.18 },
    actors: [K('k', 'greek', 900, { weapon: 'blades_of_chaos', scaleTo: [2.0, 5.0, 2.7, 1.1] })],
    act: (c) => { c.stand('k', 0, { stance: 'rest' }); c.pose('k', 2.2, { ...POSES.roar, lean: -6 }, { dur: 0.5 }); c.pose('k', 4.6, POSES.wounded, { dur: 0.8, expr: { brow: 'worried', mouth: 'gasp' } }); },
    fx: [{ t: 2.0, kind: 'flash', color: '#bfe8ff', power: 1.5 }, { t: 2.0, kind: 'sfx', id: 'whoosh_short', gain: -8 }],
    deco: (c) => (<g><BurningHouse frame={c.f} x={300} y={950} s={0.7} burn={0.5} seed={2} /><BurningHouse frame={c.f} x={1650} y={950} s={0.7} burn={0.6} seed={4} /><Eagle x={interpolate(c.t, [0.2, 2.2, 6.0], [2300, 1100, 2000], clamp)} y={interpolate(c.t, [0.2, 2.2, 6.0], [200, 420, 120], clamp)} s={0.9} t={c.t} face={-1} /><EnergyStream x0={900} y0={620} x1={interpolate(c.t, [0.2, 2.2, 6.0], [2300, 1100, 2000], clamp)} y1={interpolate(c.t, [0.2, 2.2, 6.0], [200, 420, 120], clamp)} t={c.t} t0={2.0} t1={5.2} /></g>) },
  // ── Zeus descends from the storm clouds with the Blade of Olympus ────────
  { s: 428.56, e: 434.37, set: 'set_olympus', cam: [{ t: 0, x: 960, y: 560, z: 1 }, { t: 5.8, x: 1000, y: 620, z: 1.2, e: 'io' }], tr: { kind: 'flash', color: '#bfe8ff' },
    actors: [K('k', 'greek', 560, { weapon: 'blades_of_chaos' }), N('z', 'zeus', 1360, { face: -1, weapon: 'blade_of_olympus', vis: [0.2, 99] })],
    act: (c) => { c.pose('k', 0, POSES.wounded); c.pose('z', 0.2, { rU: 56, rF: 90, wr: 12 }, { dur: 1.6, lift: 1300, liftTo: 0, ease: 'out' }); c.stand('z', 1.8, { stance: 'guard' }); },
    fx: [{ t: 0.0, kind: 'flash', color: '#ffffff', power: 3 }, { t: 0.0, kind: 'sfx', id: 'thunder_crack', gain: -3 }, { t: 1.8, kind: 'ring', x: 1360, y: 1000, r: 560, squash: 0.28, color: '#bfe8ff' }, { t: 1.8, kind: 'shake', power: 2.5 }, { t: 1.8, kind: 'dust', x: 1360, y: 996, n: 8 }] },
  // ── pour every drop of godhood into the Blade of Olympus ────────────────
  { s: 434.37, e: 443.37, set: 'set_olympus', cam: [{ t: 0, x: 900, y: 660, z: 1.15 }, { t: 9.0, x: 800, y: 560, z: 1.0, e: 'io' }], tr: { kind: 'cut' },
    actors: [K('k', 'greek', 800), N('z', 'zeus', 1420, { face: -1, weapon: 'none' })],
    act: (c) => { c.pose('k', 0, POSES.wounded); c.pose('z', 0.5, POSES.reach, { dur: 0.6 }); c.pose('k', 3.0, POSES.reachUp, { dur: 0.8, expr: { brow: 'furrowed', mouth: 'gasp' } }); c.pose('k', 6.0, { ...POSES.reachUp, lean: -8 }, { dur: 1.0 }); },
    fx: [{ t: 2.8, kind: 'flash', color: '#7dd3fc', power: 2 }, { t: 3.0, kind: 'sfx', id: 'magic_swell', gain: -6 }, { t: 7.8, kind: 'shake', power: 1.5 }],
    deco: (c) => (<g><Colossus x={1700} y={1000} s={0.5} crack={0} /><EnergyStream x0={800} y0={700} x1={800} y1={170} t={c.t} t0={3.0} t1={8.2} /><GlowOrb x={800} y={150} r={interpolate(c.t, [3, 8], [10, 80], clamp)} color="#7dd3fc" f={c.f} /></g>) },
  // ── defeat the Colossus; collapse beneath a falling bronze hand ──────────
  { s: 443.37, e: 450.11, set: 'set_olympus', cam: [{ t: 0, x: 960, y: 560, z: 0.95 }, { t: 3.0, x: 960, y: 560, z: 1.0 }, { t: 6.7, x: 860, y: 700, z: 1.35, e: 'io' }], tr: { kind: 'cut' },
    actors: [K('k', 'greek', 820, { weapon: 'blade_of_olympus' })],
    act: (c) => { c.stand('k', 0, { stance: 'guard' }); c.strike('k', null, 0.4, 'smash', null, { power: 3, style: 'magic', sfx: 'sword_clash' }); c.pose('k', 2.4, POSES.wounded, { dur: 0.6 }); c.react('k', 4.8, 'knockdown', { power: 0.15 }); },
    fx: [{ t: 0.4 + 17 / 30, kind: 'shake', power: 3 }, { t: 0.4 + 17 / 30, kind: 'crack', x: 1500, y: 400 }, { t: 4.8, kind: 'dust', x: 820, y: 1000, n: 10 }, { t: 4.8, kind: 'shake', power: 3 }, { t: 4.8, kind: 'sfx', id: 'stone_smash', gain: -3 }],
    deco: (c) => (<g><Colossus x={1600} y={1000} s={0.55} crack={interpolate(c.t, [1, 2.5], [0, 1], clamp)} fall={interpolate(c.t, [2.5, 4.4], [0, 0.4], clamp)} /><BronzeHand x={850} groundY={1000} t={c.t} t0={3.8} t1={4.8} /></g>) },
  // ── Zeus steps out of the dust and takes the blade ──────────────────────
  { s: 450.11, e: 457.55, set: 'set_olympus', cam: push(1000, 700, 1.2, 1.5, 7.4), tr: { kind: 'cut' }, tint: { color: '#1a1020', opacity: 0.22 },
    actors: [K('k', 'greek', 720, { face: 1 }), N('z', 'zeus', 1700, { face: -1, weapon: 'none', alpha: [0, 0.8, 0, 1], vis: [0, 2.7] }), N('z2', 'zeus', 1180, { face: -1, weapon: 'blade_of_olympus', vis: [2.7, 99] })],
    act: (c) => { c.pose('k', 0, POSES.lying, { tilt: -86, lift: 34 }); c.walk('z', 0.4, 1180, 2.2); c.pose('z2', 2.8, POSES.reach, { dur: 0.6 }); c.stand('z2', 3.6, { stance: 'guard' }); c.pose('z2', 5.0, { rU: 70, rF: 100, lean: 6 }, { dur: 0.6 }); },
    fx: [{ t: 5.7, kind: 'negative', frames: 2 }, { t: 5.7, kind: 'sfx', id: 'sword_clash', gain: -4 }, { t: 5.7, kind: 'chroma', power: 2 }],
    deco: () => <g><rect x={740} y={985} width={300} height={10} fill="#38bdf8" opacity={0.0} /></g> },
  // ── "You refuse to kneel": defiance, the blade through his abdomen ──────
  { s: 457.55, e: 465.4, set: 'set_olympus', cam: [{ t: 0, x: 900, y: 700, z: 1.4 }, { t: 6.1, x: 940, y: 700, z: 1.7, e: 'in' }, { t: 7.8, x: 900, y: 760, z: 1.4, e: 'io' }], tr: { kind: 'cut' }, tint: { color: '#1a1020', opacity: 0.22 },
    actors: [K('k', 'greek', 740, { face: 1 }), N('z', 'zeus', 1360, { face: -1, weapon: 'blade_of_olympus' })],
    act: (c) => {
      c.pose('k', 0, POSES.lying, { tilt: -86, lift: 34 }); c.react('k', 0.6, 'getUp'); c.pose('k', 2.2, POSES.kneelBow, { dur: 0.6, expr: { brow: 'furrowed', mouth: 'snarl' } });
      c.pose('k', 3.8, POSES.kneel, { dur: 0.8, expr: { brow: 'furrowed', mouth: 'snarl' } }); c.stand('z', 0, { stance: 'guard' });
      c.strike('z', 'k', 5.2, 'stab', 'impaled', { power: 3, style: 'magic', sfx: 'heavy_impact' });
    },
    fx: [{ t: 3.9, kind: 'badge', x: 800, y: 560, badge: 'anger' }, { t: 5.2 + 13 / 30, kind: 'negative', frames: 2 }, { t: 5.2 + 13 / 30, kind: 'crack', x: 900, y: 700 }, { t: 5.2 + 13 / 30, kind: 'shake', power: 3 }] },
  // ── ghostly hands drag his soul toward the pit of Hades ─────────────────
  { s: 465.4, e: 475.43, set: 'set_helheim', cam: [{ t: 0, x: 960, y: 640, z: 1.2 }, { t: 10, x: 960, y: 860, z: 1.1, e: 'io' }], tr: { kind: 'dip', half: 10 },
    actors: [K('k', 'greek', 960), N('z', 'zeus', 1500, { face: -1, weapon: 'blade_of_olympus', s: 2.6, y: 700, alpha: [0, 1.5, 1, 0.4] })],
    act: (c) => { c.pose('k', 0, POSES.lying, { tilt: -86, lift: 34, liftTo: -300, dur: 9.0, ease: 'io' }); c.stand('z', 0, { stance: 'guard' }); },
    deco: (c) => (<g><GhostHands x={960} y={1180 + Math.min(0, -c.t * 5)} t={c.t} n={9} /><LightPool x={960} y={400} r={600} color="#e0f2fe" strength={0.35 * (1 - c.t / 10)} /></g>) },
  // ── Gaia speaks from the earth and heals him ────────────────────────────
  { s: 475.43, e: 486.0, set: 'set_helheim', cam: push(960, 700, 1.0, 1.25, 10.6), tr: { kind: 'cut' }, tint: { color: '#06231a', opacity: 0.2 },
    actors: [K('k', 'greek', 900)],
    act: (c) => { c.pose('k', 0, POSES.lying, { tilt: -86, lift: 34 }); c.react('k', 5.0, 'getUp'); c.pose('k', 8.6, POSES.roar, { dur: 0.8 }); },
    deco: (c) => <GaiaFace x={1380} y={1100} s={1.5} open={interpolate(c.t, [0.2, 2.0], [0, 1], clamp)} t={c.t} />,
    fx: [{ t: 5.0, kind: 'flash', color: '#bbf7d0', power: 2 }, { t: 5.0, kind: 'ring', x: 900, y: 800, r: 500, color: '#86efac' }] },
  // ── Pegasus across the frozen peaks; Perseus and Icarus fall ────────────
  { s: 486.0, e: 493.25, set: 'set_midgard_cabin', follow: { id: 'k', k: 1, offX: 300 }, cam: [{ t: 0, y: 560, z: 0.95 }], tr: { kind: 'whip', dir: 1 },
    actors: [K('k', 'greek', 300, { weapon: 'blades_of_chaos', hidden: true }), N('p', 'heimdall', 1860, { y: 740, face: -1, filter: 'hue-rotate(30deg)', vis: [3.0, 99] }), N('i', 'zeus', 2280, { y: 720, face: -1, filter: 'sepia(1) hue-rotate(10deg)', s: 1.9, vis: [3.2, 99] })],
    act: (c) => { c.pose('k', 0, { ...POSES.sit, rU: 60, rF: 100, lU: 50, lF: 90 }, { x: 300, to: 1500, dur: 3.6, ease: 'lin' }); c.pose('k', 3.6, { ...POSES.sit, rU: 80, rF: 100 }, { x: 1500, to: 2300, dur: 3.6, ease: 'lin' }); c.stand('p', 3.0); c.strike('p', null, 4.4, 'slash', null, { power: 2 }); },
    fx: [{ t: 4.4 + 13 / 30, kind: 'sparks', x: 1760, y: 540, n: 14, color: '#bfe8ff' }, { t: 5.6, kind: 'sparks', x: 2150, y: 520, n: 14, color: '#bfe8ff' }],
    deco: (c) => <Pegasus x={c.st.k.x} y={720 + Math.sin(c.t * 3) * 8} s={0.95} t={c.t} />,
    front: (c) => <g transform={`translate(0,${-270 + Math.sin(c.t * 9) * -5})`}>{c.actor('k')}</g> },
  // ── the Fates in the Loom Chamber ──────────────────────────────────────
  { s: 493.25, e: 500.01, set: 'set_olympus', cam: push(960, 620, 1.1, 1.25, 6.8), tr: { kind: 'cut' }, tint: { color: '#1a1030', opacity: 0.35 },
    actors: [K('k', 'greek', 360, { weapon: 'blades_of_chaos' }), N('f0', 'oracle', 900, { face: -1, filter: 'hue-rotate(300deg) saturate(1.5)' }), N('f1', 'oracle', 1240, { face: -1, filter: 'hue-rotate(40deg) saturate(1.5)' }), N('f2', 'oracle', 1580, { face: -1, filter: 'hue-rotate(120deg) saturate(1.5)' })],
    act: (c) => { c.stand('k', 0, { stance: 'guard' }); c.walk('k', 0.2, 520, 0.8); c.strike('k', 'f0', 1.0, 'slash', 'knockdown', { power: 2 }); c.walk('k', 2.2, 860, 0.9); c.strike('k', 'f1', 3.2, 'slashL', 'knockdown', { power: 2 }); c.walk('k', 4.4, 1180, 0.9); c.strike('k', 'f2', 5.3, 'slash', 'collapseBack', { power: 3 }); },
    deco: (c) => <LoomThreads t={c.t} snapAt={[1.4, 3.6, 5.7]} /> },
  // ── pull the Threads of Time backward ──────────────────────────────────
  { s: 500.01, e: 505.64, set: 'set_olympus', glitch: '◄◄ THREADS OF TIME', cam: push(960, 640, 1.3, 1.1, 5.6), tr: { kind: 'cut' }, tint: { color: '#1a1030', opacity: 0.3 },
    actors: [K('k', 'greek', 960)],
    act: (c) => { c.pose('k', 0, { rU: 100, rF: 130, lU: 96, lF: 126, lean: 14 }); c.pose('k', 1.2, { rU: 44, rF: 76, lU: 40, lF: 72, lean: -14 }, { dur: 1.8, ease: 'io' }); c.pose('k', 3.4, { rU: 88, rF: 118, lU: 84, lF: 114, lean: 10 }, { dur: 1.6, ease: 'io' }); },
    sfx: [{ t: 0.2, id: 'rewind_whoosh', gain: -6 }],
    deco: (c) => <LoomThreads t={c.t} pull={Math.sin(c.t * 5)} /> },
  // ── back to the second of the impaling: he disarms Zeus; Athena steps in ─
  { s: 505.64, e: 512.61, set: 'set_olympus', cam: [{ t: 0, x: 960, y: 640, z: 1.1 }, { t: 7.0, x: 1000, y: 650, z: 1.3, e: 'lin' }], tr: { kind: 'cut' },
    actors: [K('k', 'greek', 600, { weapon: 'blades_of_chaos' }), N('z', 'zeus', 1360, { face: -1, weapon: 'blade_of_olympus' }), N('t', 'athena', 1780, { face: -1, vis: [4.6, 99] })],
    act: (c) => {
      c.stand('k', 0, { stance: 'guard' }); c.stand('z', 0, { stance: 'guard' });
      exchange(c, 0.3, [{ by: 'k', to: 'z', move: 'slash', react: 'stagger', dt: 1.4, sfx: 'sword_clash' }, { by: 'z', to: 'k', move: 'slash', react: 'flinch', dt: 1.4, sfx: 'sword_clash' }, { by: 'k', to: 'z', move: 'slashL', react: 'flinch', dt: 1.5, sfx: 'sword_clash' }]);
      c.run('t', 4.4, 960, 0.8); c.strike('z', 't', 5.6, 'stab', 'impaled', { power: 3, style: 'magic', sfx: 'flesh_slash' });
    },
    fx: [{ t: 5.6 + 12 / 30, kind: 'badge', x: 1000, y: 540, badge: 'alert' }] },
  // ── Athena bleeds out in his arms; the truth Callisto died protecting ────
  { s: 512.61, e: 523.32, set: 'set_olympus', cam: push(900, 760, 1.4, 1.75, 10.7), tr: { kind: 'cut' }, tint: { color: '#1a1020', opacity: 0.3 },
    actors: [K('k', 'greek', 800, { face: 1 }), N('t', 'athena', 720, { face: 1, s: 1.9, y: 1000 }), N('c', 'callisto', 1480, { face: -1, alpha: [4.0, 5.6, 0, 0.5] }), N('z', 'zeus', 1840, { face: -1, weapon: 'blade_of_olympus', s: 2.4, alpha: [0, 1, 1, 0.5] })],
    act: (c) => { c.pose('k', 0, { ...POSES.kneel, rU: 40, rF: 80, lU: 40, lF: 80 }, { expr: { brow: 'worried', mouth: 'gasp' } }); c.pose('t', 0, POSES.lying, { tilt: -78, lift: 52 }); c.pose('c', 4.0, { rU: 40, rF: 172 }, { dur: 0.5 }); },
    deco: () => <LightPool x={800} y={760} r={600} color="#fde68a" strength={0.35} /> },
  // ── Gaia and the Titans climb Mount Olympus ────────────────────────────
  { s: 523.32, e: 535.1, set: 'set_olympus', cam: [{ t: 0, x: 960, y: 760, z: 1.0 }, { t: 11.8, x: 960, y: 300, z: 0.8, e: 'io' }], tr: { kind: 'cut' }, tint: { color: '#1a1020', opacity: 0.22 },
    actors: [K('k', 'greek', 1000, { weapon: 'blades_of_chaos', s: 1.4 }), N('g', 'zeus', 700, { s: 7.5, y: 1500, filter: 'hue-rotate(80deg) saturate(1.6) brightness(0.7)', face: 1 }), N('t1', 'alrik', 200, { s: 6.0, y: 1500, filter: 'brightness(0.35) contrast(1.4)' }), N('t2', 'thor', 1700, { s: 6.4, y: 1500, face: -1, filter: 'brightness(0.35) contrast(1.4)' })],
    act: (c) => { c.pose('k', 0, POSES.crawl, { x: 1000, to: 760, lift: 0, liftTo: 520, dur: 10.5, ease: 'io' }); c.pose('g', 0, POSES.victory, { dur: 6 }); c.pose('t1', 0, POSES.victory, { liftTo: 40, lift: 0, dur: 6 }); c.pose('t2', 0, POSES.victory, { dur: 6 }); },
    fx: [{ t: 0.2, kind: 'shake', power: 2 }, ...heartbeat(1, 11.5, 1.2, 0.6)] },
];
