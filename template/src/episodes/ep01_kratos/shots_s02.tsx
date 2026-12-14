// SECTION 02 · The Oath of Blood (140.2 – 272.2 s)
import React from 'react';
import { interpolate } from 'remotion';
import { clamp } from '../../theme';
import { POSES } from '../../moves';
import { Skirmish, Walker, BackgroundCrowd, BurningHouse } from '../../live';
import { LightPool } from '../../look';
import type { ShotDef } from './direct';
import { K, N, push, glide, heartbeat, exchange } from './shotlib';
import { Bed, Campfire, Door, FallingColumn } from './props';
import { AshForearms } from './props';

const night = <rect x={-800} y={-400} width={3600} height={2000} fill="#0a0c1c" opacity={0.5} />;

export const S02: ShotDef[] = [
  // ── march at the head of the phalanx ───────────────────────────────────
  { s: 140.2, e: 147.29, set: 'set_sparta_field', follow: { id: 'k', k: 1, offX: 380 }, cam: [{ t: 0, y: 640, z: 1.05 }], tr: { kind: 'dip', half: 10 },
    actors: [K('k', 'captain', 340, { weapon: 'spartan_spear', shield: true, z: 3 }), ...[0, 1, 2, 3, 4].map((i) => N(`h${i}`, 'hoplite', 90 - i * 250, { weapon: 'spartan_spear', seed: i + 1, y: 1020 - (i % 2) * 50, z: i % 2 }))],
    act: (c) => { c.walk('k', 0, 3500, 7.0); [0, 1, 2, 3, 4].forEach((i) => c.walk(`h${i}`, 0, 3250 - i * 250, 7.0)); } },
  // ── sleeping in armor, sour wine ────────────────────────────────────────
  { s: 147.29, e: 151.58, set: 'set_sparta', cam: push(900, 700, 1.15, 1.35, 4.3), tr: { kind: 'dip', half: 8 }, tint: { color: '#0a0c1c', opacity: 0.42 },
    actors: [K('k', 'captain', 880, { shield: true })],
    act: (c) => { c.pose('k', 0, POSES.sit); c.pose('k', 1.1, { ...POSES.sit, rU: 62, rF: 158, head: -6 }, { dur: 0.8 }); c.pose('k', 3.0, { ...POSES.sit, head: 6 }, { dur: 0.9 }); },
    deco: (c) => <Campfire x={1180} y={1000} f={c.f} s={1.2} /> },
  // ── Lysandra and Calliope ───────────────────────────────────────────────
  { s: 151.58, e: 157.94, set: 'set_sparta_interior', cam: push(980, 650, 1.0, 1.18, 6.4), tr: { kind: 'dip', half: 8 },
    actors: [K('k', 'captain', 240, { z: 1 }), N('l', 'lysandra', 1280, { face: -1 }), N('cal', 'calliope', 1520, { face: -1 })],
    act: (c) => {
      c.walk('k', 0.3, 760, 2.6); c.pose('l', 1.0, { rU: 70, rF: 120, lU: 60, lF: 110 }, { dur: 0.6, expr: { brow: 'neutral', mouth: 'smile' } });
      c.run('cal', 1.6, 880, 1.2, { face: -1 }); c.stand('k', 2.9);
      c.pose('k', 3.0, POSES.kneel, { dur: 0.7, expr: { brow: 'neutral', mouth: 'smile' } }); c.pose('k', 3.9, { ...POSES.kneel, ...POSES.embrace, rT: 78, rS: 6, lT: -6, lS: -100 }, { dur: 0.5, face: 1 });
    } },
  // ── plague: Calliope in bed ────────────────────────────────────────────
  { s: 157.94, e: 161.62, set: 'set_sparta_interior', cam: push(900, 760, 1.35, 1.6, 3.7), tr: { kind: 'cut' }, tint: { color: '#1a1020', opacity: 0.3 },
    actors: [N('cal', 'calliope', 780, { face: 1, s: 1.3 }), N('l', 'lysandra', 1180, { face: -1 }), K('k', 'captain', 1500, { face: -1 })],
    act: (c) => { c.pose('cal', 0, POSES.lying, { tilt: -86, lift: 36, expr: { brow: 'worried', mouth: 'gasp' } }); c.pose('l', 0, POSES.kneelBow); c.pose('k', 0, POSES.grief, { expr: { brow: 'worried', mouth: 'frown' } }); },
    deco: () => <Bed x={800} y={1000} s={1.4} /> },
  // ── trek across the cursed wastelands ──────────────────────────────────
  { s: 161.62, e: 164.7, set: 'set_temple_ash', follow: { id: 'k', k: 1, offX: 300 }, cam: [{ t: 0, y: 700, z: 1.1 }], tr: { kind: 'whip', dir: 1 }, tint: { color: '#3a4a1a', opacity: 0.25 },
    actors: [K('k', 'captain', 300, { shield: true })], act: (c) => { c.run('k', 0, 1700, 3.0); },
    deco: (c) => <BackgroundCrowd frame={c.f} y={1040} count={5} depth={0.6} kind="walk" color="#1b1b1b" haze="#5a5a3a" seed={9} direction={-1} /> },
  // ── he returns; a gentle touch ──────────────────────────────────────────
  { s: 164.7, e: 170.83, set: 'set_sparta_interior', cam: push(900, 740, 1.3, 1.55, 6.1), tr: { kind: 'flash', color: '#fef3c7' },
    actors: [N('cal', 'calliope', 800, { face: 1, s: 1.3 }), K('k', 'captain', 1180, { face: -1 })],
    act: (c) => {
      c.pose('cal', 0, POSES.lying, { tilt: -86, lift: 36, expr: { brow: 'worried', mouth: 'gasp' } });
      c.pose('k', 0, POSES.kneel, { expr: { brow: 'worried', mouth: 'frown' } });
      c.pose('cal', 2.0, POSES.lying, { tilt: -40, tiltTo: -4, lift: 20, liftTo: 0, dur: 1.4, expr: { brow: 'neutral', mouth: 'smile' } });
      c.pose('k', 3.4, { ...POSES.kneel, rU: 60, rF: 92 }, { dur: 0.5, expr: { brow: 'neutral', mouth: 'smile' } });
    },
    deco: () => <Bed x={800} y={1000} s={1.4} /> },
  // ── Barbarian hordes charge; the shield wall holds, then breaks ─────────
  { s: 170.83, e: 176.28, set: 'set_sparta_field', cam: [{ t: 0, x: 960, y: 600, z: 1.0 }, { t: 5.4, x: 1000, y: 620, z: 1.2, e: 'lin' }], tr: { kind: 'cut' }, tint: { color: '#6b2d1a', opacity: 0.16 },
    actors: [K('k', 'captain', 560, { weapon: 'spartan_spear', shield: true, z: 3 }), ...[0, 1, 2].map((i) => N(`h${i}`, 'hoplite', 430 - i * 170, { weapon: 'spartan_spear', y: 960 + i * 40, z: i % 2 })), ...[0, 1, 2, 3].map((i) => N(`b${i}`, 'barbarian', 2200 + i * 160, { face: -1, weapon: 'warhammer', y: 960 + (i % 3) * 40, seed: i + 2 }))],
    act: (c) => { [0, 1, 2, 3].forEach((i) => c.run(`b${i}`, 0.2, 1100 + i * 110, 3.6)); c.stand('k', 0, { stance: 'guard' }); },
    fx: [{ t: 0.0, kind: 'sfx', id: 'war_horn', gain: -4 }, { t: 0.0, kind: 'crack', x: 960, y: 200 }, { t: 0.2, e: 3.9, kind: 'speed', x: 960, y: 540 }] },
  { s: 176.28, e: 183.18, set: 'set_sparta_field', cam: push(960, 640, 1.1, 1.3, 6.9), tr: { kind: 'cut' }, tint: { color: '#6b2d1a', opacity: 0.2 },
    actors: [K('k', 'captain', 620, { weapon: 'spartan_spear', shield: true }), N('b0', 'barbarian', 1180, { face: -1, weapon: 'warhammer' }), N('b1', 'barbarian', 1420, { face: -1, weapon: 'warhammer', y: 1030 }), N('h0', 'hoplite', 360, { weapon: 'spartan_spear', y: 1030 }), N('b2', 'barbarian', 150, { face: 1, weapon: 'warhammer', y: 960 })],
    act: (c) => {
      c.stand('k', 0, { stance: 'guard' }); c.stand('b0', 0, { stance: 'guard' });
      c.strike('k', 'b0', 0.3, 'stab', 'stagger', { power: 2, style: 'blade', sfx: 'sword_clash' });
      c.strike('b1', 'k', 2.2, 'smash', 'flinch', { power: 3, style: 'blunt', sfx: 'heavy_impact' });
      c.strike('b2', 'h0', 2.9, 'slash', 'knockdown', { power: 2, style: 'blunt' });
      c.strike('b0', 'k', 4.4, 'smash', 'dropKnees', { power: 3, style: 'blunt', sfx: 'heavy_impact' });
    },
    fx: [{ t: 0.2, kind: 'sfx', id: 'sword_clash', gain: -9 }] },
  // ── on his knees in the mud under the warhammer ─────────────────────────
  { s: 183.18, e: 192.58, set: 'set_sparta_field', cam: [{ t: 0, x: 900, y: 760, z: 1.3 }, { t: 5, x: 900, y: 600, z: 1.1, e: 'io' }, { t: 9.4, x: 900, y: 790, z: 1.9, e: 'io' }], tr: { kind: 'cut' }, tint: { color: '#3a1a14', opacity: 0.28 },
    actors: [K('k', 'captain', 900, { shield: true }), N('a', 'alrik', 1260, { face: -1, weapon: 'warhammer' })],
    act: (c) => {
      c.pose('k', 0, POSES.kneel, { expr: { brow: 'worried', mouth: 'gasp' } });
      c.pose('a', 0, { rU: 198, rF: 205, lU: 192, lF: 200, rT: -20, rS: -36, lT: 14, lS: -4, lean: -12, wr: -18, lwr: -18 }, { dur: 1.2, expr: { brow: 'furrowed', mouth: 'snarl' } });
      c.pose('k', 5.0, POSES.kneelBow, { dur: 1.2 });
    },
    fx: [...heartbeat(1, 9, 0.9, 0.9), { t: 2.3, kind: 'badge', x: 900, y: 600, badge: 'alert' }] },
  // ── scream into the clouds ──────────────────────────────────────────────
  { s: 192.58, e: 199.63, set: 'set_sparta', cam: glide([900, 760, 1.8], [900, 520, 1.1], 3.0, 6.8), tr: { kind: 'cut' }, tint: { color: '#2a0f14', opacity: 0.25 },
    actors: [K('k', 'captain', 900)],
    act: (c) => { c.pose('k', 0, POSES.kneelBow); c.move('k', 0.4, 'pleaToSky'); },
    fx: [{ t: 3.4, kind: 'crack', x: 900, y: 120 }, { t: 3.4, kind: 'shake', power: 1.5 }] },
  // ── Ares answers: the sky ignites ──────────────────────────────────────
  { s: 199.63, e: 207.11, set: 'set_sparta', unit: 1.5, cam: [{ t: 0, x: 960, y: 540, z: 1 }], tr: { kind: 'flash', color: '#ffd2a6' },
    actors: [K('k', 'captain', 520, { z: 1 }), N('a', 'ares', 1260, { face: -1, weapon: 'flame_sword', vis: [1.7, 99] }), ...[0, 1, 2, 3, 4, 5].map((i) => N(`b${i}`, 'barbarian', 800 + i * 150, { face: -1, y: 950 + (i % 3) * 45, seed: i, weapon: 'warhammer' }))],
    act: (c) => {
      c.pose('k', 0, POSES.kneelPlea);
      c.pose('a', 1.7, { ...POSES.roar }, { dur: 1.1, lift: 1200, liftTo: 0, ease: 'in' }); c.stand('a', 2.8, { stance: 'guard' });
      c.strike('a', 'b0', 3.6, 'slash', 'knockback', { power: 3 }); c.strike('a', 'b1', 4.8, 'slashL', 'knockdown', { power: 3 }); c.strike('a', 'b2', 5.6, 'slash', 'knockback', { power: 3 });
      [3, 4, 5].forEach((i, n) => c.react(`b${i}`, 3.2 + n * 0.5, 'knockback'));
    },
    fx: [{ t: 0.0, kind: 'flash', color: '#fff3d1', power: 3 }, { t: 0.0, kind: 'sfx', id: 'fire_burst', gain: -3 }, { t: 2.8, kind: 'ring', x: 1260, y: 1000, r: 620, squash: 0.28, color: '#ff9a4d' }, { t: 2.8, kind: 'shake', power: 3 }, { t: 2.8, kind: 'dust', x: 1260, y: 996, n: 9 }, { t: 2.8, kind: 'sfx', id: 'heavy_impact', gain: -4 }],
    deco: (c) => (<g><LightPool x={1100} y={800} r={900} color="#ff7a30" strength={0.5} flicker={1} /><BurningHouse frame={c.f} x={300} y={940} s={0.9} burn={1} seed={2} /><BurningHouse frame={c.f} x={1700} y={940} s={0.8} burn={1} seed={4} /></g>) },
  // ── Ares drops to claim his new hound: the Blades of Chaos ─────────────
  { s: 207.11, e: 214.99, set: 'set_sparta', unit: 1.6, cam: push(900, 620, 1.0, 1.25, 7.9), tr: { kind: 'cut' }, tint: { color: '#4a1a10', opacity: 0.2 },
    actors: [K('k', 'captain', 640, { shield: true }), N('a', 'ares', 1290, { face: -1 })],
    act: (c) => {
      c.pose('k', 0, POSES.kneelPlea); c.pose('k', 1.0, POSES.kneelBow, { dur: 0.6 });
      c.pose('a', 0, { ...POSES.gripHigh, rU: 70, rF: 140, wr: 20 }, { dur: 0.8 }); c.pose('a', 2.8, { rU: 80, rF: 100 }, { dur: 0.7 });
    },
    fx: [{ t: 3.5, kind: 'sparks', x: 700, y: 700, n: 14, color: '#ffb067' }, { t: 5.0, kind: 'sfx', id: 'chain_rattle', gain: -6 }] },
  // ── the chains sear into his forearms ───────────────────────────────────
  { s: 214.99, e: 220.89, set: 'set_sparta', hideGroundProps: true, cam: push(960, 540, 1.0, 1.12, 5.9), tr: { kind: 'cut' },
    actors: [], fx: [{ t: 0.0, kind: 'negative', frames: 2 }, { t: 0.0, kind: 'chroma', power: 2 }, { t: 0.0, kind: 'shake', power: 2 }, { t: 0.0, kind: 'sfx', id: 'metal_sear', gain: -4 }, { t: 3.2, kind: 'shake', power: 1 }],
    deco: (c) => { const glow = interpolate(c.t, [0, 0.4, 5], [1, 1, 0.4], clamp); return (<g><rect x={-800} y={-400} width={3600} height={2000} fill="#1a0c0a" opacity={0.7} /><LightPool x={960} y={640} r={800} color="#ff7a30" strength={0.5 * glow} /><AshForearms f={c.f} scale={5.4} cx={960} cy={1620} glow={glow} skin="#c68b59" shade="#8f5a34" /></g>); } },
  // ── he takes the Barbarian King's head ───────────────────────────────────
  { s: 220.89, e: 224.63, set: 'set_sparta_field', cam: [{ t: 0, x: 880, y: 640, z: 1.2 }, { t: 3.7, x: 1000, y: 660, z: 1.5, e: 'in' }], tr: { kind: 'cut' }, tint: { color: '#5a1a10', opacity: 0.25 },
    actors: [K('k', 'captain', 560, { weapon: 'blades_of_chaos', shield: false }), N('a', 'alrik', 1080, { face: -1, weapon: 'warhammer' })],
    act: (c) => { c.stand('k', 0, { stance: 'guard' }); c.stand('a', 0, { stance: 'guard' }); c.strike('k', 'a', 1.0, 'slash', 'collapseBack', { power: 3, style: 'blade', sfx: 'flesh_slash', reactPower: 1 }); },
    fx: [{ t: 0.0, kind: 'shake', power: 1 }] },
  // ── Ares's butcher: burning cities, toppled temples ─────────────────────
  { s: 224.63, e: 232.22, set: 'set_temple_ash', follow: { id: 'k', k: 1, offX: 340 }, cam: [{ t: 0, y: 650, z: 1.1 }], tr: { kind: 'cut' },
    actors: [K('k', 'captain', 200, { weapon: 'blades_of_chaos' })],
    act: (c) => { c.walk('k', 0, 1400, 3.3); c.strike('k', null, 3.5, 'slash', null, { power: 3, style: 'blade' }); c.walk('k', 5.0, 2500, 2.2); },
    deco: (c) => (<g>{[900, 1700, 2500].map((x, i) => <BurningHouse key={i} frame={c.f} x={x} y={940} s={0.85} burn={1} seed={i + 1} />)}<FallingColumn x={1760} y={1000} h={420} t={c.t} fallT={3.8} dir={1} /><BackgroundCrowd frame={c.f} y={1050} count={6} depth={0.1} kind="run" color="#16100e" haze="#4a2a1a" seed={4} direction={-1} /></g>),
    fx: [{ t: 3.8, kind: 'dust', x: 1760, y: 1000, n: 8 }, { t: 3.8, kind: 'sfx', id: 'stone_smash', gain: -6 }] },
  // ── Lysandra begging him to come home ──────────────────────────────────
  { s: 232.22, e: 236.51, set: 'set_sparta_field', cam: push(900, 700, 1.2, 1.4, 4.3), tr: { kind: 'dip', half: 8 }, tint: { color: '#1a1020', opacity: 0.3 },
    actors: [K('k', 'captain', 1250, { face: 1, weapon: 'blades_of_chaos' }), N('l', 'lysandra', 620, { face: 1, alpha: [0, 1.0, 0, 0.6] })],
    act: (c) => { c.walk('k', 0, 1700, 4.2); c.pose('l', 0.2, { rU: 100, rF: 110, lU: 80, lF: 100 }, { dur: 0.8, expr: { brow: 'worried', mouth: 'gasp' } }); c.walk('l', 1.2, 760, 3.0, { face: 1 }); } },
  // ── stormy night: Ares points at the village ──────────────────────────
  { s: 236.51, e: 242.84, set: 'set_sparta', cam: push(960, 640, 1.0, 1.15, 6.3), tr: { kind: 'dip', half: 8 }, tint: { color: '#0a0c1c', opacity: 0.45 },
    actors: [K('k', 'captain', 640, { weapon: 'blades_of_chaos' }), N('a', 'ares', 1260, { face: -1, weapon: 'flame_sword' })],
    act: (c) => { c.pose('a', 0.8, { rU: 98, rF: 100, lean: 6 }, { dur: 0.4 }); c.pose('k', 2.0, { head: 10, lean: 6 }, { dur: 0.5 }); c.pose('a', 3.0, { rU: 98, rF: 100, lean: 6 }); },
    fx: [{ t: 1.5, kind: 'flash', color: '#bfe8ff', power: 1.5 }, { t: 1.5, kind: 'sfx', id: 'thunder_crack', gain: -6 }, { t: 4.6, kind: 'flash', color: '#bfe8ff', power: 1 }] },
  // ── kicking open the temple doors ──────────────────────────────────────
  { s: 242.84, e: 246.06, set: 'set_temple_ash', cam: [{ t: 0, x: 900, y: 640, z: 1.2 }, { t: 3.2, x: 960, y: 640, z: 1.45, e: 'in' }], tr: { kind: 'whip', dir: 1 }, tint: { color: '#0a0c1c', opacity: 0.35 },
    actors: [K('k', 'captain', 300, { weapon: 'blades_of_chaos' })],
    act: (c) => { c.run('k', 0, 760, 1.0); c.strike('k', null, 1.0, 'punch', null, { power: 3, style: 'blunt', sfx: 'heavy_impact' }); },
    deco: (c) => <Door x={1220} y={1000} t={c.t} openT={1.3} s={1.2} />,
    fx: [{ t: 1.3, kind: 'dust', x: 1220, y: 1000, n: 8 }] },
  // ── spinning the Blades of Chaos through the silhouettes ───────────────
  { s: 246.06, e: 253.33, set: 'set_temple_ash', cam: [{ t: 0, x: 960, y: 640, z: 1.2 }, { t: 7.2, x: 960, y: 640, z: 1.35, e: 'lin' }], tr: { kind: 'cut' }, tint: { color: '#0a0c1c', opacity: 0.3 },
    actors: [K('k', 'captain', 960, { weapon: 'blades_of_chaos', z: 5 })],
    act: (c) => { c.stand('k', 0, { stance: 'guard' }); ['slash', 'slashL', 'slashLow', 'slash', 'slashL', 'slash'].forEach((m, i) => c.strike('k', null, 0.6 + i * 1.1, m, null, { power: 2, style: 'blade', sfx: i % 2 ? 'blade_whirl' : undefined })); },
    deco: (c) => (<g>{[420, 640, 1280, 1500, 1720, 300].map((x, i) => { const hit = 0.6 + (i % 6) * 1.1 + 0.4; const down = interpolate(c.t, [hit, hit + 0.5], [0, 1], clamp); return <g key={i} transform={`translate(${x},${1010}) rotate(${down * (x < 960 ? -80 : 80)})`} opacity={1 - down * 0.5}><Walker x={0} y={0} s={2.2} phase={0} kind="idle" color="#17100e" facing={x < 960 ? 1 : -1} /></g>; })}</g>),
    fx: [{ t: 3.0, kind: 'chroma', power: 1.5 }] },
  // ── the smoke parts: Lysandra and the flute ─────────────────────────────
  { s: 253.33, e: 259.79, set: 'set_temple_ash', cam: [{ t: 0, x: 960, y: 640, z: 1.2 }, { t: 6.4, x: 800, y: 820, z: 1.9, e: 'io' }], tr: { kind: 'cut' }, tint: { color: '#0a0c1c', opacity: 0.3 },
    actors: [K('k', 'captain', 1150, { weapon: 'blades_of_chaos', face: -1 }), N('l', 'lysandra', 640, { face: 1 })],
    act: (c) => { c.pose('l', 0, POSES.lying, { tilt: -86, lift: 34 }); c.pose('k', 0, { ...POSES.wounded, rU: 8, lU: 8 }, { expr: { brow: 'arched', mouth: 'gasp' } }); c.pose('k', 3.2, { ...POSES.kneelBow }, { dur: 0.8 }); },
    fx: [{ t: 4.2, kind: 'badge', x: 1050, y: 540, badge: 'alert' }] },
  { s: 259.79, e: 265.92, set: 'set_temple_ash', cam: push(960, 650, 1.1, 1.3, 6.1), tr: { kind: 'cut' }, tint: { color: '#0a0c1c', opacity: 0.35 },
    actors: [K('k', 'captain', 560, { face: 1 }), N('l', 'lysandra', 460, { face: 1, y: 1040, s: 1.5 }), N('a', 'ares', 1480, { face: -1, s: 2.0 })],
    act: (c) => { c.pose('l', 0, POSES.lying, { tilt: -86, lift: 34 }); c.pose('k', 0, POSES.kneelBow); c.pose('a', 1.0, { rU: 110, rF: 130, lean: -6, head: -10 }, { dur: 0.8, expr: { brow: 'furrowed', mouth: 'smile' } }); } },
  // ── the oracle binds her ashes to his skin ──────────────────────────────
  { s: 265.92, e: 272.19, set: 'set_temple_ash', cam: push(960, 700, 1.15, 1.5, 6.3), tr: { kind: 'cut' }, tint: { color: '#0a0c1c', opacity: 0.3 },
    actors: [K('k', 'captain', 760, { weapon: 'blades_of_chaos', alpha: [3.2, 4.4, 1, 0] }), K('g', 'greek', 760, { alpha: [3.2, 4.4, 0, 1], weapon: 'blades_of_chaos' }), N('o', 'oracle', 1380, { face: -1, alpha: [0.2, 1.2, 0, 1] })],
    act: (c) => { c.pose('k', 0, POSES.roar); c.pose('g', 0, POSES.grief); c.pose('o', 1.6, POSES.reachUp, { dur: 0.6 }); c.walk('o', 2.4, 1100, 1.2, { face: -1 }); },
    fx: [{ t: 3.4, kind: 'flash', color: '#f8fafc', power: 3 }, { t: 3.4, kind: 'shake', power: 2 }, { t: 3.4, kind: 'ring', x: 760, y: 700, r: 520, color: '#e2e8f0' }] },
];
