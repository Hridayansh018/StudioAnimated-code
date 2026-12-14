// SECTION 01 · The Ashes and the Cradle (0 – 138.7 s). Times are global seconds (audio/timing_s01.json);
// inside each shot, `act` times are local to the shot start.
import React from 'react';
import { interpolate } from 'remotion';
import { clamp } from '../../theme';
import { POSES } from '../../moves';
import { Skirmish, Walker } from '../../live';
import { LightPool, SoftShadow } from '../../look';
import type { ShotDef } from './direct';
import { K, N, push, glide, heartbeat } from './shotlib';
import { AshForearms, Brazier, TrainingPost } from './props';

const dark = (op: number) => <rect x={-600} y={-400} width={3200} height={2000} fill="#120a08" opacity={op} />;

export const S01: ShotDef[] = [
  // ── hands ──────────────────────────────────────────────────────────────
  { s: 0, e: 10.52, set: 'set_temple_ash', hideGroundProps: true, cam: push(960, 540, 1, 1.12, 10.5), actors: [],
    deco: (c) => (<g>{dark(0.55)}<LightPool x={960} y={640} r={640} color="#ffd2a6" strength={0.26} /><AshForearms f={c.f} scale={3.6} cx={960} cy={1290} glow={0} /></g>) },
  { s: 10.52, e: 15.4, set: 'set_temple_ash', hideGroundProps: true, cam: push(960, 540, 1, 1.1, 4.9), actors: [],
    fx: [{ t: 3.78, kind: 'chroma', power: 1 }, { t: 3.78, kind: 'shake', power: 1 }], sfx: [{ t: 3.7, id: 'chain_rattle', gain: -6 }],
    deco: (c) => { const glow = interpolate(c.t, [3.5, 3.78, 5.5], [0, 1, 0.25], clamp); return (<g>{dark(0.78)}<LightPool x={1060} y={760} r={760} color="#ff9a5a" strength={0.18 + glow * 0.32} /><AshForearms f={c.f} scale={5.6} cx={1060} cy={1640} glow={glow} /></g>); } },
  // ── scrubbing in the river: it never washes off ─────────────────────────
  { s: 15.4, e: 21.67, set: 'set_asgard_valhalla', cam: push(930, 790, 1.2, 1.7, 6.3), tr: { kind: 'dip', half: 8 }, tint: { color: '#0b1d2e', opacity: 0.22 },
    actors: [K('k', 'greek', 930)],
    act: (c) => {
      c.pose('k', 0, POSES.kneelBow, { expr: { brow: 'worried', mouth: 'frown' } });
      c.pose('k', 1.8, { ...POSES.kneelBow, rU: 58, rF: 108, head: 18 }, { dur: 1.0, expr: { brow: 'worried', mouth: 'frown' } });
      c.pose('k', 4.2, POSES.kneelBow, { dur: 1.0, expr: { brow: 'worried', mouth: 'frown' } });
    } },
  // ── the ghosts of wife and daughter fuse into his skin ──────────────────
  { s: 21.67, e: 29.43, set: 'set_temple_ash', cam: push(960, 700, 1, 1.3, 7.7), tr: { kind: 'cut' },
    actors: [K('k', 'greek', 960), N('l', 'lysandra', 520, { alpha: [0.6, 2.2, 0, 0.55], face: 1 }), N('cal', 'calliope', 1400, { alpha: [0.9, 2.4, 0, 0.55], face: -1 })],
    act: (c) => {
      c.pose('k', 0, POSES.grief, { expr: { brow: 'worried', mouth: 'frown' } });
      c.walk('l', 5.0, 900, 1.2); c.walk('cal', 5.0, 1010, 1.2);
    },
    fx: [{ t: 6.24, kind: 'flash', color: '#ffffff', power: 2 }],
    deco: (c) => (<LightPool x={960} y={700} r={500} color="#e2e8f0" strength={interpolate(c.t, [4.6, 6.2, 7.2], [0, 0.6, 0], clamp)} />) },
  // ── rewind: the Ghost of Sparta becomes a boy again ─────────────────────
  { s: 29.43, e: 33.3, set: 'set_sparta_field', glitch: '◄◄ REWIND · SPARTA', cam: push(960, 700, 1.15, 1.0, 3.9),
    actors: [K('g', 'greek', 960, { alpha: [0.9, 2.5, 1, 0] }), K('b', 'youth', 960, { alpha: [0.9, 2.5, 0, 1], scar: false, tattoo: false })],
    sfx: [{ t: 0.2, id: 'rewind_whoosh', gain: -7 }] },
  // ── the boy screaming in the dirt of Sparta ────────────────────────────
  { s: 33.3, e: 37.07, set: 'set_sparta_field', cam: push(960, 800, 2.0, 2.3, 3.8), tr: { kind: 'whip', dir: 1 }, tint: { color: '#7a4a20', opacity: 0.16 },
    actors: [K('k', 'youth', 960, { scar: false, tattoo: false })],
    act: (c) => { c.pose('k', 0, POSES.grief); c.move('k', 0.7, 'rage', { expr: { brow: 'furrowed', mouth: 'gasp' } }); } },
  // ── the Agoge: real sparring ──────────────────────────────────────────
  { s: 37.07, e: 42.53, set: 'set_sparta_field', letterbox: true, cam: push(930, 640, 1.02, 1.14, 5.5),
    actors: [K('k', 'youth', 760, { weapon: 'practice_stick', scar: false, tattoo: false }), N('d', 'deimos', 1100, { weapon: 'practice_stick', face: -1 })],
    act: (c) => {
      c.stand('k', 0, { stance: 'guard' }); c.stand('d', 0, { stance: 'guard' });
      c.strike('k', 'd', 0.3, 'stab', 'flinch', { power: 1, style: 'blunt', sfx: 'wood_knock' });
      c.strike('d', 'k', 1.9, 'slash', 'stagger', { power: 1, style: 'blunt', sfx: 'wood_knock' });
      c.strike('k', 'd', 3.5, 'slashLow', 'flinch', { power: 1, style: 'blunt', sfx: 'wood_knock' });
    },
    deco: (c) => (<g><Skirmish frame={c.f} x={260} y={900} s={0.6} color="#6b4a33" seed={1} /><Skirmish frame={c.f + 9} x={1650} y={895} s={0.62} color="#6b4a33" seed={3} /></g>) },
  // ── father Zeus in the sky, mother Callisto's silence ──────────────────
  { s: 42.53, e: 52.35, set: 'set_sparta_field', cam: push(1000, 560, 1.0, 1.16, 9.8), tr: { kind: 'cut' }, tint: { color: '#c27a3a', opacity: 0.14 },
    actors: [K('k', 'youth', 420, { scar: false, tattoo: false, headTurn: [3.0, 4.0, 0.2, 0.6] }), N('z', 'zeus', 1040, { y: 740, s: 1.5, alpha: [0.5, 2.6, 0, 0.22], face: -1, z: -1 }), N('m', 'callisto', 1780, { face: -1, z: 1 })],
    act: (c) => {
      c.walk('k', 0.4, 880, 4.0); c.stand('k', 4.4, { stance: 'rest', still: true });
      c.walk('m', 3.0, 1290, 1.6); c.stand('m', 4.6, { stance: 'rest', still: true, expr: { brow: 'worried', mouth: 'stoic' } });
      c.pose('m', 5.0, { rU: 38, rF: 140, lU: 12, lF: 6 }, { dur: 0.6, expr: { brow: 'worried', mouth: 'stoic' } });
    },
    fx: [{ t: 0.8, e: 2.9, kind: 'hud', x: 70, y: 90, title: 'FATHER · ZEUS', sub: 'King of Olympus — a secret', accent: '#7dd3fc' }, { t: 3.1, e: 9.4, kind: 'hud', x: 70, y: 90, title: 'MOTHER · CALLISTO', sub: 'keeps it locked behind her teeth', accent: '#fbbf24' }] },
  // ── hunger and wooden spears ──────────────────────────────────────────
  { s: 52.35, e: 55.75, set: 'set_sparta_field', cam: push(960, 690, 1.12, 1.2, 3.4), tr: { kind: 'whip', dir: -1 },
    actors: [K('k', 'youth', 700, { weapon: 'practice_stick', scar: false, tattoo: false }), N('d', 'deimos', 1480, { face: -1 })],
    act: (c) => {
      c.stand('k', 0, { stance: 'guard' });
      c.strike('k', null, 0.1, 'slash', null, { power: 1, style: 'blunt', sfx: 'wood_knock' });
      c.strike('k', null, 1.6, 'slashL', null, { power: 1, style: 'blunt', sfx: 'wood_knock' });
      c.pose('d', 0, POSES.sit, { expr: { brow: 'worried', mouth: 'frown' } });
    },
    deco: (c) => <TrainingPost x={1010} y={1000} s={1.15} t={c.t} hits={[0.1 + 13 / 30, 1.6 + 10 / 30]} /> },
  // ── Deimos and his birthmark ───────────────────────────────────────────
  { s: 55.75, e: 63.29, set: 'set_sparta_field', cam: [{ t: 0, x: 650, y: 700, z: 1.1 }, { t: 3.4, x: 800, y: 700, z: 1.15 }, { t: 7.5, x: 1130, y: 800, z: 2.3, e: 'io' }], tr: { kind: 'cut' },
    actors: [K('k', 'youth', 250, { scar: false, tattoo: false }), N('d', 'deimos', 520)],
    act: (c) => {
      c.walk('k', 0.2, 900, 3.4); c.walk('d', 0.2, 1130, 3.4);
      c.stand('k', 3.6, { stance: 'rest' }); c.pose('d', 3.7, POSES.reachUp, { dur: 0.5 });
    },
    fx: [{ t: 3.8, e: 7.2, kind: 'hud', x: 1250, y: 90, title: 'DEIMOS', sub: 'younger brother · marked from birth', accent: '#ef4444' }] },
  // ── the oracle's warning ───────────────────────────────────────────────
  { s: 63.29, e: 70.13, set: 'set_olympus', cam: [{ t: 0, x: 960, y: 560, z: 1 }, { t: 2.6, x: 960, y: 560, z: 1.02 }, { t: 4.4, x: 1480, y: 470, z: 1.5, e: 'io' }], tr: { kind: 'dip', half: 9 },
    actors: [N('o', 'oracle', 640), K('k', 'youth', 330, { scar: false, tattoo: false, face: 1 })],
    act: (c) => { c.pose('o', 1.3, POSES.reachUp, { dur: 0.5, expr: { brow: 'arched', mouth: 'gasp' } }); },
    fx: [{ t: 3.0, kind: 'crack', x: 1640, y: 300 }, { t: 3.0, kind: 'sfx', id: 'stone_smash', gain: -10 }, { t: 3.1, e: 6.6, kind: 'hud', x: 70, y: 90, title: 'THE PROPHECY', sub: 'a marked warrior will bring down Olympus', accent: '#ef4444' }],
    deco: (c) => (<g><LightPool x={1000} y={900} r={460} color="#ff9a4d" strength={0.5} flicker={1} />{[820, 900, 1090, 1170].map((x, i) => <Walker key={i} x={x} y={1000} s={1.5} phase={c.f * 0.02 + i} kind="idle" color="#1b1418" facing={x < 1000 ? 1 : -1} />)}</g>) },
  // ── cornered: taking the beating for Deimos ────────────────────────────
  { s: 70.13, e: 79.63, set: 'set_sparta_field', cam: push(960, 620, 1.0, 1.12, 9.5), tr: { kind: 'cut' },
    actors: [K('k', 'youth', 240, { scar: false, tattoo: false }), N('d', 'deimos', 1260, { face: -1 }), N('b0', 'hoplite', 1700, { s: 1.5, face: -1, seed: 1 }), N('b1', 'hoplite', 1860, { s: 1.5, face: -1, seed: 2 })],
    act: (c) => {
      c.pose('d', 0, POSES.guardUp, { expr: { brow: 'worried', mouth: 'gasp' } });
      c.walk('b0', 0.2, 1500, 2.8); c.walk('b1', 0.5, 1640, 2.8);
      c.walk('k', 3.4, 1020, 2.0); c.stand('k', 5.5, { stance: 'guard' });
      c.strike('b0', 'k', 5.9, 'punch', 'flinch', { power: 1, style: 'blunt' });
      c.strike('b1', 'k', 7.1, 'haymaker', 'flinch', { power: 2, style: 'blunt' });
      c.strike('b0', 'k', 8.4, 'punch', 'stagger', { power: 2, style: 'blunt' });
      c.walk('b0', 6.5, 1450, 0.6);
    },
    fx: [{ t: 5.4, kind: 'badge', x: 1000, y: 540, badge: 'anger', hold: 40 }] },
  // ── the sky splits: Ares and Athena descend ────────────────────────────
  { s: 79.63, e: 88.02, set: 'set_sparta', unit: 1.5, cam: [{ t: 0, x: 960, y: 560, z: 1 }, { t: 6.4, x: 960, y: 560, z: 1.02 }, { t: 8.3, x: 560, y: 700, z: 1.5, e: 'io' }], tr: { kind: 'flash', color: '#fff7e0' },
    actors: [K('k', 'youth', 230, { scar: false, tattoo: false }), N('d', 'deimos', 490), N('a', 'ares', 1200, { face: -1, weapon: 'none', vis: [1.9, 99] }), N('t', 'athena', 1520, { face: -1, vis: [2.5, 99] })],
    act: (c) => {
      c.pose('k', 0, POSES.lookUp); c.pose('d', 0, POSES.lookUp);
      c.pose('a', 1.9, { ...POSES.roar }, { dur: 1.7, lift: 1200, liftTo: 0, ease: 'in' });
      c.pose('t', 2.5, { rU: 20, lU: 20 }, { dur: 1.7, lift: 1100, liftTo: 0, ease: 'out' });
      c.stand('a', 3.6, { stance: 'rest' }); c.pose('t', 4.3, { rU: 44, rF: 84, lU: 16, lF: 30 }, { dur: 0.6 });
      c.walk('a', 4.1, 680, 1.7, { face: -1 });
      c.strike('a', 'd', 6.1, 'grabLift', null, { power: 1, style: 'blunt' });
      c.pose('d', 6.4, POSES.lifted, { dur: 0.35, lift: 0, liftTo: 330 });
    },
    fx: [{ t: 0.0, kind: 'crack', x: 960, y: 160 }, { t: 0.1, kind: 'flash', color: '#fde68a', power: 3 }, { t: 0.1, kind: 'sfx', id: 'thunder_crack', gain: -3 },
      { t: 4.2, kind: 'ring', x: 1250, y: 1000, r: 560, squash: 0.28, color: '#ffd2a6' }, { t: 4.2, kind: 'dust', x: 1250, y: 996, n: 9 }, { t: 4.2, kind: 'shake', power: 3 }, { t: 4.2, kind: 'flash', color: '#ffd2a6', power: 2 }, { t: 4.2, kind: 'sfx', id: 'heavy_impact', gain: -5 },
      { t: 4.4, kind: 'ring', x: 780, y: 1000, r: 300, squash: 0.28, color: '#e2e8f0' }, { t: 4.4, kind: 'shake', power: 1 }] },
  // ── Ares holds Deimos by the throat; the boy grips his stick ────────────
  { s: 88.02, e: 96.45, set: 'set_sparta', cam: glide([960, 560, 1], [300, 760, 2.0], 0.4, 7.6), tr: { kind: 'cut' },
    actors: [K('k', 'youth', 250, { weapon: 'practice_stick', scar: false, tattoo: false }), N('a', 'ares', 760, { face: -1 }), N('d', 'deimos', 500, { y: 1000 }), N('t', 'athena', 1130, { face: -1 })],
    act: (c) => {
      c.stand('a', 0, { stance: 'rest', pose: POSES.gripHigh });
      c.pose('d', 0, POSES.lifted, { lift: 230, expr: { brow: 'worried', mouth: 'gasp' } });
      c.pose('k', 0, POSES.guardUp, { expr: { brow: 'worried', mouth: 'gasp' } }); c.stand('k', 3.8, { stance: 'guard', expr: { brow: 'furrowed', mouth: 'snarl' } });
    },
    fx: [...heartbeat(0.5, 8.2, 0.9, 0.8), { t: 3.9, kind: 'badge', x: 300, y: 560, badge: 'alert' }] },
  // ── the charge, the backhand, the scar ────────────────────────────────
  { s: 96.45, e: 104.74, set: 'set_sparta', cam: [{ t: 0, x: 700, y: 640, z: 1.05 }, { t: 2.0, x: 1000, y: 640, z: 1.15 }, { t: 3.4, x: 1000, y: 760, z: 1.6, e: 'io' }, { t: 8.2, x: 1000, y: 800, z: 1.8, e: 'lin' }], tr: { kind: 'cut' },
    actors: [K('k', 'youth', 250, { weapon: 'practice_stick', scar: false, tattoo: false, scarAt: 2.05, z: 1 }), N('a', 'ares', 1330, { face: -1 }), N('d', 'deimos', 1470, { face: -1 }), N('t', 'athena', 1700, { face: -1 })],
    act: (c) => {
      c.pose('d', 0, POSES.lifted, { lift: 210 }); c.stand('t', 0, { stance: 'rest', pose: POSES.gripHigh });
      c.stand('k', 0, { stance: 'guard' }); c.run('k', 0.05, 1010, 1.8, { expr: { brow: 'furrowed', mouth: 'snarl' } });
      c.strike('a', 'k', 1.55, 'haymaker', 'knockdown', { power: 3, style: 'blunt', sfx: 'flesh_slash' });
    },
    fx: [{ t: 0.1, e: 1.9, kind: 'speed', x: 1100, y: 600 }, { t: 2.1, kind: 'negative', frames: 2 }, { t: 2.1, kind: 'chroma', power: 2 }] },
  // ── on the stones: Ares drags Deimos into the clouds ───────────────────
  { s: 104.74, e: 110.13, set: 'set_sparta', cam: [{ t: 0, x: 1100, y: 700, z: 1.1 }, { t: 3.4, x: 1450, y: 220, z: 1.0, e: 'io' }], tr: { kind: 'cut' },
    actors: [K('k', 'youth', 860, { scar: true, tattoo: false }), N('a', 'ares', 1180, { face: 1 }), N('d', 'deimos', 1320, { face: 1 }), N('t', 'athena', 1520, { face: 1 })],
    act: (c) => {
      c.pose('k', 0, POSES.lying, { tilt: -86, lift: 34 });
      c.react('k', 0.7, 'getUp'); c.pose('k', 2.2, POSES.reachUp, { dur: 0.5, expr: { brow: 'worried', mouth: 'gasp' } });
      c.pose('d', 0, POSES.lifted, { lift: 210 });
      c.walk('a', 0, 1420, 1.4); c.walk('t', 0, 1740, 1.4); c.walk('d', 0, 1540, 1.4);
      c.pose('a', 1.5, POSES.lifted, { to: 1480, dur: 3.2, lift: 0, liftTo: 1100, ease: 'in' });
      c.pose('t', 1.5, {}, { to: 1800, dur: 3.2, lift: 0, liftTo: 1100, ease: 'in' });
      c.pose('d', 1.5, POSES.lifted, { to: 1600, dur: 3.2, lift: 210, liftTo: 1310, ease: 'in' });
    },
    fx: [{ t: 2.4, kind: 'sfx', id: 'whoosh_short', gain: -8 }] },
  // ── the tattooist's brazier ───────────────────────────────────────────
  { s: 110.13, e: 120.21, set: 'set_sparta_interior', cam: [{ t: 0, x: 960, y: 560, z: 1 }, { t: 6.6, x: 960, y: 560, z: 1.05 }, { t: 9.6, x: 700, y: 760, z: 2.2, e: 'io' }], tr: { kind: 'dip', half: 12 }, tint: { color: '#1a0c0a', opacity: 0.34 },
    actors: [K('k', 'youth', 240, { age: 0.3, scar: true, tattooAt: 5.47 }), N('t', 'tattooist', 1050, { face: -1 })],
    act: (c) => {
      c.walk('k', 0.3, 660, 2.7); c.pose('k', 3.4, POSES.sit, { dur: 0.6, expr: { brow: 'furrowed', mouth: 'frown' } });
      c.pose('t', 3.6, { ...POSES.bow, rU: 44, rF: 170 }, { dur: 0.7 });
      c.pose('t', 5.4, { ...POSES.bow, rU: 40, rF: 164 }, { dur: 0.5 });
    },
    fx: [{ t: 5.47, kind: 'flash', color: '#b91c1c', power: 1 }, { t: 5.47, kind: 'shake', power: 1 }],
    deco: (c) => <Brazier x={1380} y={950} f={c.f} s={1.1} /> },
  // ── two vows ───────────────────────────────────────────────────────────
  { s: 120.21, e: 127.93, set: 'set_sparta_interior', cam: push(960, 750, 3.0, 3.35, 7.7), tr: { kind: 'cut' }, tint: { color: '#1a0c0a', opacity: 0.3 }, hideGroundProps: true,
    actors: [K('k', 'youth', 960, { age: 0.45, scar: true, tattoo: true, headTurn: [0.4, 6.5, 0.3, -0.4] })],
    act: (c) => { c.stand('k', 0, { still: true, expr: { brow: 'furrowed', mouth: 'stoic' } }); },
    fx: [{ t: 2.6, e: 7.4, kind: 'hud', x: 120, y: 420, title: 'SCAR · RIGHT EYE', sub: 'from the god who robbed you', accent: '#fca5a5', w: 430 }] },
  { s: 127.93, e: 131.47, set: 'set_sparta_interior', cam: push(960, 750, 3.35, 3.5, 3.5), tr: { kind: 'cut' }, tint: { color: '#1a0c0a', opacity: 0.3 }, hideGroundProps: true,
    actors: [K('k', 'youth', 960, { age: 0.45, scar: true, tattoo: true, headTurn: [0, 3.2, 0.35, -0.1] })],
    fx: [{ t: 0.3, e: 3.3, kind: 'hud', x: 1360, y: 420, title: 'TATTOO · LEFT EYE', sub: 'for the brother you lost', accent: '#ef4444', w: 430 }] },
  { s: 131.47, e: 138.7, set: 'set_sparta_interior', cam: push(960, 540, 1.0, 1.08, 7.2), tr: { kind: 'dip', half: 10 }, hideGroundProps: true, tint: { color: '#1a0c0a', opacity: 0.45 },
    actors: [K('k', 'youth', 960, { y: 1360, s: 3.4, age: 0.45, scar: true, tattoo: true, hidden: true, headTurn: [0, 7, 0.2, -0.2] })],
    deco: (c) => (
      <g>
        <defs>
          <radialGradient id="s01_bronze" cx="45%" cy="40%" r="65%"><stop offset="0%" stopColor="#f0b46a" /><stop offset="70%" stopColor="#b8712f" /><stop offset="100%" stopColor="#6e3f1a" /></radialGradient>
          <clipPath id="s01_shieldClip"><circle cx={960} cy={540} r={380} /></clipPath>
        </defs>
        <rect x={-600} y={-400} width={3200} height={2000} fill="#1a1210" />
        <circle cx={960} cy={540} r={420} fill="#5a3517" stroke="#2a1d17" strokeWidth={4} />
        <circle cx={960} cy={540} r={380} fill="url(#s01_bronze)" />
        <g clipPath="url(#s01_shieldClip)" style={{ filter: 'sepia(0.55) saturate(1.2)' }} opacity={0.94}>{c.actor('k')}</g>
        <circle cx={960} cy={540} r={380} fill="none" stroke="#fde3b0" strokeWidth={6} opacity={0.5} />
        <path d="M 700 330 Q 820 240 980 230" stroke="#fff1d6" strokeWidth={10} fill="none" opacity={0.35} strokeLinecap="round" />
        <SoftShadow x={960} y={1000} rx={200} ry={20} opacity={0} />
      </g>
    ) },
];
