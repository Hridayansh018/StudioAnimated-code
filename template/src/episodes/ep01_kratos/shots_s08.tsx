// SECTION 08 · Ragnarök (920.2 – 1051.1 s)
import React from 'react';
import { interpolate } from 'remotion';
import { clamp } from '../../theme';
import { POSES } from '../../moves';
import { rand } from '../../live';
import { LightPool } from '../../look';
import type { ShotDef } from './direct';
import { K, N, push, exchange } from './shotlib';
import { WoodRoom, Door, GlowOrb, TrainingPost, Campfire } from './props';
import { Forge, Anvil, ArrowShot, Lightning, MuralPanel } from './props2';

const cold = { color: '#0b1d2e', opacity: 0.2 };
const storm = { color: '#1a1030', opacity: 0.28 };

export const S08: ShotDef[] = [
  // ── Fimbulwinter: drilling Atreus every dawn ────────────────────────────
  { s: 920.22, e: 928.8, set: 'set_midgard_cabin', cam: push(1000, 700, 1.15, 1.3, 8.6), tr: { kind: 'dip', half: 8 }, tint: cold,
    actors: [K('k', 'norse', 640, { weapon: 'leviathan_axe' }), N('a', 'atreus_teen', 1260, { face: -1, weapon: 'practice_stick' })],
    act: (c) => { c.stand('k', 0, { stance: 'guard' }); c.stand('a', 0, { stance: 'guard' }); exchange(c, 0.8, [{ by: 'a', to: 'k', move: 'slash', react: 'flinch', dt: 1.6, power: 1 }, { by: 'k', to: 'a', move: 'punch', react: 'stagger', dt: 1.6, power: 1 }, { by: 'a', to: 'k', move: 'stab', react: 'flinch', dt: 1.5, power: 1 }]); },
    deco: (c) => <TrainingPost x={1700} y={1000} t={c.t} hits={[2.6, 4.2]} /> },
  // ── a heavy knock, then thunder ─────────────────────────────────────────
  { s: 928.8, e: 933.18, set: 'set_midgard_cabin', hideGroundProps: true, cam: push(960, 700, 1.3, 1.5, 4.4), tr: { kind: 'cut' }, tint: cold,
    actors: [K('k', 'norse', 900, { face: 1 })],
    act: (c) => { c.pose('k', 0, POSES.sit); c.stand('k', 1.2, { stance: 'rest', expr: { brow: 'furrowed', mouth: 'stoic' } }); c.walk('k', 2.6, 1180, 1.6); },
    deco: (c) => (<g><WoodRoom f={c.f} /><Door x={1500} y={1000} t={c.t} openT={3.0} /></g>),
    fx: [{ t: 0.8, kind: 'sfx', id: 'wood_knock', gain: -3 }, { t: 1.6, kind: 'sfx', id: 'wood_knock', gain: -3 }, { t: 2.2, kind: 'sfx', id: 'wood_knock', gain: -2 }, { t: 2.2, kind: 'shake', power: 1 }, { t: 3.4, kind: 'sfx', id: 'thunder_crack', gain: -3 }, { t: 3.4, kind: 'flash', color: '#e0f2fe', power: 1.6 }] },
  // ── Thor and Odin enter ────────────────────────────────────────────────
  { s: 933.18, e: 942.66, set: 'set_midgard_cabin', cam: [{ t: 0, x: 1100, y: 640, z: 1.05 }, { t: 9.4, x: 1000, y: 680, z: 1.3, e: 'io' }], tr: { kind: 'cut' }, tint: storm,
    actors: [K('k', 'norse', 480, { face: 1, weapon: 'leviathan_axe' }), N('t', 'thor', 1860, { face: -1, s: 2.4, weapon: 'mjolnir' }), N('o', 'odin', 2020, { face: -1, weapon: 'gungnir' }), N('a', 'atreus_teen', 260, { face: 1 })],
    act: (c) => { c.stand('k', 0, { stance: 'guard' }); c.walk('t', 0.4, 1380, 4.0); c.walk('o', 3.6, 1160, 4.2); c.pose('t', 4.6, { rU: 70, rF: 100 }, { dur: 0.5, expr: { brow: 'furrowed', mouth: 'smile' } }); c.pose('k', 5.4, POSES.guardUp, { dur: 0.5 }); },
    deco: (c) => <Lightning t={c.t} at={[0.5, 3.2]} x={1500} /> },
  // ── Odin's offer of peace ──────────────────────────────────────────────
  { s: 942.66, e: 946.82, set: 'set_midgard_cabin', cam: push(960, 700, 1.4, 1.65, 4.2), tr: { kind: 'cut' }, tint: storm,
    actors: [K('k', 'norse', 640, { face: 1, weapon: 'leviathan_axe' }), N('o', 'odin', 1280, { face: -1, weapon: 'gungnir' })],
    act: (c) => { c.pose('o', 0, { rU: 70, rF: 110, lU: 30, lF: 80 }, { expr: { brow: 'arched', mouth: 'smile' } }); c.pose('o', 2.0, { rU: 90, rF: 120 }, { dur: 0.6 }); c.stand('k', 0, { stance: 'rest', expr: { brow: 'furrowed', mouth: 'stoic' } }); } },
  // ── "No." Thor drags him into the sky ──────────────────────────────────
  { s: 946.82, e: 951.6, set: 'set_midgard_cabin', cam: [{ t: 0, x: 960, y: 700, z: 1.5 }, { t: 2.0, x: 960, y: 700, z: 1.7, e: 'in' }, { t: 4.7, x: 1100, y: 620, z: 1.2, e: 'io' }], tr: { kind: 'cut' }, tint: storm,
    actors: [K('k', 'norse', 700, { face: 1, weapon: 'leviathan_axe' }), N('t', 'thor', 1350, { face: -1, s: 2.4, weapon: 'mjolnir' })],
    act: (c) => { c.pose('k', 0, { head: -4, lean: 4 }, { expr: { brow: 'furrowed', mouth: 'snarl' } }); c.run('t', 1.4, 960, 0.9, { face: -1 }); c.strike('t', 'k', 2.4, 'haymaker', 'knockdown', { power: 3, style: 'blunt', sfx: 'thunder_crack' }); },
    fx: [{ t: 0.4, kind: 'hud', e: 3, x: 70, y: 90, title: '"No."', sub: 'Kratos', accent: '#fca5a5', w: 280 }] },
  // ── brawl across the frozen Lake of Nine ───────────────────────────────
  { s: 951.6, e: 956.04, set: 'set_asgard_valhalla', cam: [{ t: 0, x: 900, y: 680, z: 1.2 }, { t: 4.4, x: 1100, y: 660, z: 1.3, e: 'io' }], tr: { kind: 'whip', dir: 1 }, tint: storm,
    actors: [K('k', 'norse', 560, { weapon: 'leviathan_axe' }), N('t', 'thor', 1300, { face: -1, s: 2.4, weapon: 'mjolnir' })],
    act: (c) => { c.stand('k', 0, { stance: 'guard' }); c.stand('t', 0, { stance: 'guard' }); exchange(c, 0.3, [{ by: 't', to: 'k', move: 'smash', react: 'knockback', dt: 1.6, power: 3, style: 'blunt', sfx: 'heavy_impact' }, { by: 'k', to: 't', move: 'slash', react: 'stagger', dt: 1.4, power: 3 }, { by: 'k', to: 't', move: 'punch', react: 'flinch', dt: 1.3, power: 3 }]); },
    fx: [{ t: 1.8, kind: 'crack', x: 760, y: 1000 }, { t: 3.8, kind: 'flash', color: '#bae6fd', power: 1.4 }] },
  { s: 956.04, e: 959.78, set: 'set_asgard_valhalla', cam: push(960, 700, 1.4, 1.6, 3.8), tr: { kind: 'cut' }, tint: storm,
    actors: [K('k', 'norse', 900, { face: 1, weapon: 'leviathan_axe' }), N('t', 'thor', 1520, { face: -1, s: 2.4, weapon: 'mjolnir' })],
    act: (c) => { c.react('k', 0.2, 'collapseBack', { power: 0.6 }); c.pose('t', 0.4, { rU: 120, rF: 140 }, { dur: 0.5 }); c.react('k', 1.8, 'getUp'); c.stand('k', 3.0, { stance: 'guard' }); },
    fx: [{ t: 0.6, kind: 'negative', frames: 2 }, { t: 0.6, kind: 'flash', color: '#fef08a', power: 1.8 }, { t: 0.6, kind: 'sfx', id: 'thunder_crack', gain: -3 }, { t: 1.0, kind: 'punch', power: 1 }, { t: 1.4, kind: 'punch', power: 0.8 }] },
  // ── Svartalfheim: Brok and Sindri; draw your blood into the forge ───────
  { s: 959.78, e: 967.25, set: 'set_helheim', cam: push(960, 700, 1.1, 1.3, 7.5), tr: { kind: 'shatter' }, tint: { color: '#2a0f06', opacity: 0.25 },
    actors: [K('k', 'norse', 400, { weapon: 'leviathan_axe' }), N('b', 'brok', 1260, { face: -1 }), N('h', 'heimdall', 1700, { face: -1, alpha: [3.6, 4.4, 0, 0.55] })],
    act: (c) => { c.walk('k', 0, 900, 4.0); c.pose('b', 4.4, { rU: 90, rF: 110 }, { dur: 0.6, expr: { brow: 'arched', mouth: 'smile' } }); c.stand('k', 4.2, { stance: 'rest', still: true }); },
    fx: [{ t: 0.0, kind: 'sfx', id: 'glass_shatter', gain: -5 }],
    deco: (c) => <Forge x={1500} y={1000} f={c.f} /> },
  { s: 967.25, e: 972.51, set: 'set_helheim', cam: push(1000, 720, 1.4, 1.7, 5.3), tr: { kind: 'cut' }, tint: { color: '#2a0f06', opacity: 0.3 },
    actors: [K('k', 'norse', 760, { face: 1, weapon: 'none' }), N('b', 'brok', 1180, { face: -1 })],
    act: (c) => { c.pose('k', 0, { rU: 90, rF: 100 }, { expr: { brow: 'furrowed', mouth: 'stoic' } }); c.pose('k', 2.2, { rU: 90, rF: 100, lean: 6 }, { dur: 0.4, expr: { brow: 'furrowed', mouth: 'snarl' } }); c.pose('b', 3.0, { rU: 150, rF: 170 }, { dur: 0.5 }); c.pose('b', 3.6, { rU: 40, rF: 60 }, { dur: 0.2 }); },
    deco: (c) => (<g><Forge x={1500} y={1000} f={c.f} /><Anvil x={1180} y={1000} s={1.2} glow={interpolate(c.t, [2.4, 4], [0, 1], clamp)} /></g>),
    fx: [{ t: 3.6, kind: 'sfx', id: 'anvil_ring', gain: -4 }, { t: 3.6, kind: 'sparks', x: 1180, y: 880, n: 22, color: '#fbbf24' }, { t: 3.6, kind: 'punch', power: 0.8 }, { t: 2.2, kind: 'sparks', x: 900, y: 800, n: 8, color: '#b91c1c' }] },
  // ── hammered into the Draupnir Spear ───────────────────────────────────
  { s: 972.51, e: 980.62, set: 'set_helheim', cam: [{ t: 0, x: 1100, y: 760, z: 1.6 }, { t: 5, x: 1100, y: 760, z: 1.7, e: 'lin' }, { t: 8.1, x: 960, y: 620, z: 1.25, e: 'io' }], tr: { kind: 'cut' }, tint: { color: '#2a0f06', opacity: 0.25 },
    actors: [N('b', 'brok', 1180, { face: -1 }), K('k', 'norse', 640, { face: 1, weapon: 'draupnir_spear', alpha: [4.6, 5.6, 0, 1] })],
    act: (c) => { c.pose('b', 0, { rU: 150, rF: 170 }); c.pose('b', 0.7, { rU: 40, rF: 60 }, { dur: 0.2 }); c.pose('b', 1.5, { rU: 150, rF: 170 }, { dur: 0.5 }); c.pose('b', 2.2, { rU: 40, rF: 60 }, { dur: 0.2 }); c.pose('b', 3.0, { rU: 150, rF: 170 }, { dur: 0.5 }); c.pose('b', 3.7, { rU: 40, rF: 60 }, { dur: 0.2 }); c.pose('k', 5.0, { rU: 120, rF: 130 }, { dur: 0.8 }); },
    deco: (c) => <g><Forge x={1560} y={1000} f={c.f} /><Anvil x={1180} y={1000} s={1.2} glow={1} /><GlowOrb x={1100} y={860} r={interpolate(c.t, [4, 5.4], [10, 120], clamp)} color="#fb7185" f={c.f} strength={0.7} /></g>,
    fx: [{ t: 0.9, kind: 'sfx', id: 'anvil_ring', gain: -5 }, { t: 2.4, kind: 'sfx', id: 'anvil_ring', gain: -5 }, { t: 3.9, kind: 'sfx', id: 'anvil_ring', gain: -5 }, { t: 0.9, kind: 'sparks', x: 1180, y: 880, n: 16, color: '#fbbf24' }, { t: 2.4, kind: 'sparks', x: 1180, y: 880, n: 16, color: '#fbbf24' }, { t: 3.9, kind: 'sparks', x: 1180, y: 880, n: 20, color: '#fbbf24' }, { t: 5.0, kind: 'flash', color: '#fecaca', power: 1.4 }] },
  // ── Draupnir overwhelms Heimdall's foresight ────────────────────────────
  { s: 980.62, e: 987.67, set: 'set_asgard_valhalla', cam: [{ t: 0, x: 900, y: 680, z: 1.2 }, { t: 7, x: 1150, y: 660, z: 1.35, e: 'io' }], tr: { kind: 'whip', dir: 1 }, tint: storm,
    actors: [K('k', 'norse', 520, { weapon: 'draupnir_spear' }), N('h', 'heimdall', 1400, { face: -1, weapon: 'gungnir' })],
    act: (c) => { c.stand('k', 0, { stance: 'guard' }); c.stand('h', 0, { stance: 'guard' }); exchange(c, 0.6, [{ by: 'k', to: 'h', move: 'stab', react: 'flinch', dt: 1.6, power: 3 }, { by: 'k', to: 'h', move: 'stab', react: 'stagger', dt: 1.3, power: 3 }, { by: 'k', to: 'h', move: 'slash', react: 'flinch', dt: 1.4, power: 3 }, { by: 'k', to: 'h', move: 'stab', react: 'impaled', dt: 1.3, power: 3 }]); c.pose('k', 5.4, { head: 6, lean: 8 }, { dur: 0.6, expr: { brow: 'worried', mouth: 'snarl' } }); },
    deco: (c) => (<g>{[0, 1, 2].map((i) => <rect key={i} x={1300 + i * 60} y={600 + i * 20} width={4} height={160} fill="#fb7185" opacity={interpolate(c.t, [1.6 + i * 0.3, 2.0 + i * 0.3, 3.2 + i * 0.3], [0, 0.8, 0], clamp)} transform={`rotate(${60 - i * 12} ${1300 + i * 60} ${600 + i * 20})`} />)}</g>) },
  // ── Brok is murdered; grief ─────────────────────────────────────────────
  { s: 987.67, e: 992.73, set: 'set_helheim', cam: push(960, 740, 1.3, 1.6, 5.0), tr: { kind: 'cut' }, tint: { color: '#06231a', opacity: 0.22 },
    actors: [K('k', 'norse', 1160, { face: -1 }), N('b', 'brok', 760, { face: 1 }), N('o', 'odin', 1760, { face: -1, alpha: [1.4, 2.4, 0, 0.8] })],
    act: (c) => { c.pose('b', 0, { rU: 80, rF: 100 }, { expr: { brow: 'arched', mouth: 'smile' } }); c.react('b', 0.6, 'impaled'); c.react('b', 1.8, 'collapseBack'); c.pose('k', 2.4, POSES.dropKnees ?? POSES.kneel, { dur: 0.8, expr: { brow: 'worried', mouth: 'snarl' } }); },
    fx: [{ t: 0.9, kind: 'sfx', id: 'flesh_slash', gain: -3 }, { t: 0.9, kind: 'negative', frames: 2 }, { t: 0.9, kind: 'shake', power: 1.5 }] },
  // ── rage rises, but he lets Atreus lead ────────────────────────────────
  { s: 992.73, e: 996.72, set: 'set_asgard_valhalla', cam: push(960, 700, 1.5, 1.8, 4.0), tr: { kind: 'cut' }, tint: cold,
    actors: [K('k', 'norse', 780, { face: 1 }), N('a', 'atreus_teen', 1200, { face: -1 })],
    act: (c) => { c.pose('k', 0, { rU: 60, rF: 100, lU: 56, lF: 96, lean: 10 }, { expr: { brow: 'furrowed', mouth: 'snarl' } }); c.pose('k', 1.8, { rU: 20, rF: 50, lU: 20, lF: 50, lean: 0 }, { dur: 1.0, expr: { brow: 'neutral', mouth: 'stoic' } }); c.pose('a', 2.2, { rU: 70, rF: 100 }, { dur: 0.6, expr: { brow: 'neutral', mouth: 'stoic' } }); } },
  // ── Gjallarhorn ────────────────────────────────────────────────────────
  { s: 996.72, e: 1001.52, set: 'set_asgard_valhalla', cam: [{ t: 0, x: 960, y: 640, z: 1.3 }, { t: 4.8, x: 960, y: 600, z: 1.1, e: 'io' }], tr: { kind: 'cut' }, tint: { color: '#c9a64a', opacity: 0.14 },
    actors: [K('k', 'norse', 700, { face: 1 }), N('f', 'freya', 1160, { face: -1 }), N('a', 'atreus_teen', 420, { face: 1 })],
    act: (c) => { c.pose('k', 0, { rU: 150, rF: 190, lean: -4, head: -12 }, { dur: 0.8 }); c.pose('f', 0, { rU: 60, rF: 100 }); },
    deco: (c) => (<g>{[0, 1, 2, 3].map((i) => { const p = ((c.t - 0.9 - i * 0.35) % 1.4 + 1.4) % 1.4; return c.t > 0.9 ? <circle key={i} cx={760} cy={540} r={p * 520} fill="none" stroke="#fde68a" strokeWidth={6} opacity={Math.max(0, 0.7 - p * 0.5)} /> : null; })}</g>),
    fx: [{ t: 0.9, kind: 'sfx', id: 'war_horn', gain: -2 }, { t: 1.0, kind: 'shake', power: 1.8 }, { t: 1.0, kind: 'ring', x: 760, y: 540, r: 620, color: '#fde68a' }] },
  // ── storming Asgard's walls with the allied army ───────────────────────
  { s: 1001.52, e: 1009.03, set: 'set_asgard_valhalla', cam: [{ t: 0, x: 700, y: 680, z: 1.0 }, { t: 7.5, x: 1500, y: 680, z: 1.1, e: 'io' }], tr: { kind: 'whip', dir: 1 }, tint: storm,
    actors: [K('k', 'norse', 340, { weapon: 'leviathan_axe' }), N('a', 'atreus_teen', 180, { weapon: 'talon_bow' }), N('f', 'freya', 80), N('s1', 'hoplite', 560, { face: 1, s: 0.9 }), N('s2', 'hoplite', 700, { face: 1, s: 0.9 }), N('e1', 'hoplite', 2200, { face: -1, s: 0.9 }), N('e2', 'hoplite', 2360, { face: -1, s: 0.9 })],
    act: (c) => { for (const id of ['k', 'a', 'f', 's1', 's2']) c.run(id, 0, 1700 + (id === 'k' ? 300 : 0), 7.0); c.walk('e1', 0, 1900, 6.0); c.walk('e2', 0, 2050, 6.0); c.strike('k', 'e1', 5.2, 'slash', 'knockback', { power: 2 }); },
    deco: (c) => <rect x={1800} y={420} width={300} height={580} fill="#3a2f45" stroke="#1a1410" strokeWidth={5} opacity={interpolate(c.t, [0, 2], [0, 1], clamp)} />,
    fx: [{ t: 0.4, kind: 'sfx', id: 'war_horn', gain: -6 }] },
  { s: 1009.03, e: 1012.77, set: 'set_asgard_valhalla', cam: push(960, 680, 1.15, 1.3, 3.8), tr: { kind: 'cut' }, tint: storm,
    actors: [K('k', 'norse', 640, { weapon: 'leviathan_axe' }), N('t', 'thor', 1360, { face: -1, s: 2.4, weapon: 'mjolnir' })],
    act: (c) => { c.stand('k', 0, { stance: 'guard' }); c.stand('t', 0, { stance: 'guard' }); c.run('k', 0.05, 860, 0.45); c.run('t', 0.05, 1140, 0.45, { face: -1 }); c.strike('k', 't', 0.6, 'slash', 'stagger', { power: 3, sfx: 'sword_clash' }); c.strike('t', 'k', 2.0, 'smash', 'knockback', { power: 3, style: 'blunt', sfx: 'heavy_impact' }); },
    deco: (c) => <Lightning t={c.t} at={[0.4, 2.2]} x={1000} /> },
  // ── the disarming; the axe at his throat ───────────────────────────────
  { s: 1012.77, e: 1019.3, set: 'set_asgard_valhalla', cam: push(960, 740, 1.5, 1.85, 6.5), tr: { kind: 'cut' }, tint: storm,
    actors: [K('k', 'norse', 900, { weapon: 'leviathan_axe', face: 1 }), N('t', 'thor', 1180, { face: -1, s: 2.4, weapon: 'mjolnir' })],
    act: (c) => { c.strike('k', 't', 0.8, 'slashL', 'dropKnees', { power: 3, sfx: 'sword_clash' }); c.pose('k', 2.6, { rU: 100, rF: 112, lean: 6 }, { dur: 0.8, expr: { brow: 'furrowed', mouth: 'stoic' } }); c.pose('k', 4.6, { rU: 100, rF: 112, lean: 6 }, { dur: 0.1 }); c.pose('k', 5.2, POSES.guardUp, { dur: 0.7, expr: { brow: 'neutral', mouth: 'stoic' } }); },
    fx: [{ t: 0.9, kind: 'flash', color: '#e0f2fe', power: 1.2 }] },
  { s: 1019.3, e: 1023.13, set: 'set_asgard_valhalla', cam: push(960, 740, 1.5, 1.7, 3.8), tr: { kind: 'cut' }, tint: cold,
    actors: [K('k', 'norse', 780, { face: 1, weapon: 'leviathan_axe' }), N('t', 'thor', 1180, { face: -1, s: 2.4 })],
    act: (c) => { c.pose('t', 0, POSES.kneel, { expr: { brow: 'worried', mouth: 'frown' } }); c.pose('k', 0.4, { rU: 40, rF: 70, lean: 2 }, { dur: 0.8, expr: { brow: 'neutral', mouth: 'stoic' } }); c.pose('t', 2.2, POSES.kneelBow, { dur: 0.8 }); } },
  // ── breaking Odin's illusions; the marble; Asgard crumbles ──────────────
  { s: 1023.13, e: 1028.27, set: 'set_asgard_valhalla', cam: [{ t: 0, x: 960, y: 640, z: 1.2 }, { t: 5.1, x: 960, y: 600, z: 1.05, e: 'io' }], tr: { kind: 'cut' }, tint: { color: '#2a1810', opacity: 0.3 },
    actors: [K('k', 'norse', 820, { face: 1, weapon: 'leviathan_axe' }), N('a', 'atreus_teen', 560, { face: 1 }), N('f', 'freya', 420, { face: 1 }), N('o', 'odin', 1400, { face: -1, weapon: 'gungnir' })],
    act: (c) => { c.run('k', 0, 1120, 0.5); c.strike('k', 'o', 0.6, 'slash', 'stagger', { power: 3 }); c.pose('a', 1.4, { rU: 90, rF: 100 }, { dur: 0.4 }); c.react('o', 2.0, 'collapseBack'); },
    deco: (c) => <GlowOrb x={interpolate(c.t, [2.0, 3.0], [1400, 1100], clamp)} y={interpolate(c.t, [2.0, 3.0], [760, 880], clamp)} r={interpolate(c.t, [2.0, 3.0], [0, 30], clamp)} color="#a78bfa" f={c.f} strength={0.8} />,
    fx: [{ t: 2.4, kind: 'flash', color: '#c4b5fd', power: 1.5 }, { t: 3.4, kind: 'sfx', id: 'stone_smash', gain: -3 }, { t: 3.4, kind: 'shake', power: 2 }, { t: 4.0, kind: 'crack', x: 1500, y: 800 }] },
  // ── dawn afterward: Atreus steps onto his own path ──────────────────────
  { s: 1028.27, e: 1034.44, set: 'set_midgard_cabin', hideGroundProps: true, cam: push(900, 700, 1.1, 1.25, 6.2), tr: { kind: 'dip', half: 10 }, tint: { color: '#f8d5a0', opacity: 0.14 },
    actors: [K('k', 'norse', 720, { face: 1 }), N('a', 'atreus_teen', 1120, { face: -1 })],
    act: (c) => { c.stand('k', 0, { stance: 'rest' }); c.stand('a', 0, { stance: 'rest' }); c.pose('a', 1.6, { rU: 60, rF: 100 }, { dur: 0.6 }); c.pose('k', 3.0, { rU: 70, rF: 105 }, { dur: 0.6, expr: { brow: 'neutral', mouth: 'smile' } }); } },
  // ── he walks away; Kratos lets him go ──────────────────────────────────
  { s: 1034.44, e: 1040.29, set: 'set_midgard_cabin', hideGroundProps: true, cam: [{ t: 0, x: 960, y: 700, z: 1.1 }, { t: 5.9, x: 1100, y: 700, z: 1.2, e: 'io' }], tr: { kind: 'cut' }, tint: { color: '#f8d5a0', opacity: 0.14 },
    actors: [K('k', 'norse', 720, { face: 1 }), N('a', 'atreus_teen', 960, { face: 1 })],
    act: (c) => { c.walk('a', 0.4, 2300, 5.2); c.pose('k', 0, { rU: 20, rF: 60 }, { expr: { brow: 'neutral', mouth: 'smile' } }); c.pose('k', 1.4, { rU: 60, rF: 104 }, { dur: 0.6 }); c.pose('k', 3.2, { rU: 20, rF: 50 }, { dur: 0.8 }); } },
  // ── the hidden shrine: a mural of people worshipping a benevolent god ───
  { s: 1040.29, e: 1048.14, set: 'set_olympus', hideGroundProps: true, cam: push(960, 540, 1.0, 1.15, 7.9), tr: { kind: 'dip', half: 10 }, tint: { color: '#1a1408', opacity: 0.35 },
    actors: [K('k', 'norse', 800, { y: 940, hidden: true }), N('a', 'atreus_boy', 1100, { y: 940, hidden: true })],
    deco: (c) => (<g><rect x={-800} y={-400} width={3600} height={2000} fill="#2a1f12" /><MuralPanel x={420} y={170} w={1080} h={640} id="final" tone="#cbb98a"><g transform="translate(0,-90) scale(0.8)">{c.actor('k')}{[0, 1, 2, 3].map((i) => <circle key={i} cx={-300 + i * 200} cy={260} r={26} fill="#a8956c" opacity={0.9} />)}</g></MuralPanel></g>) },
  { s: 1048.14, e: 1051.06, set: 'set_olympus', hideGroundProps: true, cam: push(960, 700, 1.8, 2.2, 2.9), tr: { kind: 'cut' }, tint: { color: '#1a1408', opacity: 0.3 },
    actors: [K('k', 'norse', 960, { face: 1, y: 1000 })],
    act: (c) => { c.pose('k', 0, { head: 4 }, { expr: { brow: 'worried', mouth: 'stoic' } }); },
    fx: [{ t: 0.6, kind: 'sfx', id: 'magic_swell', gain: -8 }] },
];
