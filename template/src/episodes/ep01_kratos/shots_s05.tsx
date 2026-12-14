// SECTION 05 · The Fall of Olympus and the Spark of Hope (536.6 – 664.56 s)
import React from 'react';
import { interpolate } from 'remotion';
import { clamp } from '../../theme';
import { POSES } from '../../moves';
import { BurningHouse } from '../../live';
import { LightPool } from '../../look';
import type { ShotDef } from './direct';
import { K, N, push, glide, exchange, heartbeat } from './shotlib';
import { FallingColumn, GlowOrb } from './props';
import { GhostHands } from './props2';
import { EnergyStream, CrimsonTrail, HopeRain } from './props3';

const MARBLE = 'grayscale(1) brightness(1.15) contrast(1.1)';

export const S05: ShotDef[] = [
  // ── Olympus fractures beneath his boots ─────────────────────────────────
  { s: 536.6, e: 540.1, set: 'set_olympus', follow: { id: 'k', k: 1, offX: 340 }, cam: [{ t: 0, y: 640, z: 1.1 }], tr: { kind: 'dip', half: 10 },
    actors: [K('k', 'greek', 300, { weapon: 'blades_of_chaos' })], act: (c) => { c.run('k', 0, 1800, 3.4); },
    fx: [{ t: 0.0, kind: 'crack', x: 760, y: 800 }, { t: 0.0, kind: 'sfx', id: 'stone_smash', gain: -4 }, { t: 0.5, kind: 'shake', power: 2 }, { t: 1.4, kind: 'crack', x: 1250, y: 820 }, { t: 2.2, kind: 'shake', power: 2 }],
    deco: (c) => <g><FallingColumn x={900} y={1000} h={440} t={c.t} fallT={0.6} dir={-1} /><FallingColumn x={1500} y={1000} h={420} t={c.t} fallT={1.8} dir={1} /></g> },
  // ── tearing the pantheon apart, statue by statue ───────────────────────
  { s: 540.1, e: 546.25, set: 'set_olympus', cam: [{ t: 0, x: 900, y: 640, z: 1.05 }, { t: 6.1, x: 1100, y: 640, z: 1.25, e: 'lin' }], tr: { kind: 'cut' },
    actors: [K('k', 'greek', 520, { weapon: 'blades_of_chaos' }), N('s0', 'zeus', 980, { face: -1, filter: MARBLE, weapon: 'none' }), N('s1', 'athena', 1320, { face: -1, filter: MARBLE }), N('s2', 'thor', 1680, { face: -1, filter: MARBLE, weapon: 'none' })],
    act: (c) => { c.stand('k', 0, { stance: 'guard' }); c.strike('k', 's0', 0.4, 'slash', 'knockdown', { power: 3, sfx: 'stone_smash' }); c.walk('k', 1.8, 900, 0.8); c.strike('k', 's1', 2.8, 'slashL', 'knockdown', { power: 3 }); c.walk('k', 4.2, 1240, 0.8); c.strike('k', 's2', 5.0, 'slash', 'collapseBack', { power: 3, sfx: 'stone_smash' }); } },
  // ── Zeus hurls him and Gaia off the mountain into the River Styx ────────
  { s: 546.25, e: 552.0, set: 'set_olympus', cam: [{ t: 0, x: 900, y: 620, z: 1.1 }, { t: 2.6, x: 900, y: 620, z: 1.1 }, { t: 5.7, x: 900, y: 1100, z: 1.0, e: 'in' }], tr: { kind: 'cut' }, tint: { color: '#1a1020', opacity: 0.2 },
    actors: [K('k', 'greek', 700, { weapon: 'blades_of_chaos' }), N('z', 'zeus', 1500, { face: -1, weapon: 'none' }), N('g', 'zeus', 300, { s: 4.8, y: 1200, filter: 'hue-rotate(80deg) saturate(1.6) brightness(0.7)', face: 1 })],
    act: (c) => { c.stand('z', 0, { stance: 'guard' }); c.strike('z', 'k', 0.5, 'haymaker', 'knockback', { power: 3, style: 'blunt', sfx: 'heavy_impact' }); c.pose('k', 2.2, POSES.victory, { lift: 0, liftTo: -1600, dur: 3.2, ease: 'in', tilt: 0, tiltTo: -120 }); c.pose('g', 1.0, POSES.victory, { lift: 0, liftTo: -1800, dur: 3.5, ease: 'in' }); },
    fx: [{ t: 2.2, kind: 'sfx', id: 'whoosh_short', gain: -6 }] },
  // ── falling into the Underworld; the Styx strips his power ──────────────
  { s: 552.0, e: 557.34, set: 'set_helheim', cam: [{ t: 0, x: 960, y: 200, z: 1.0 }, { t: 3.2, x: 960, y: 640, z: 1.1, e: 'in' }], tr: { kind: 'shatter' }, tint: { color: '#06231a', opacity: 0.25 },
    actors: [K('k', 'greek', 960, { weapon: 'blades_of_chaos' })],
    act: (c) => { c.pose('k', 0, POSES.victory, { lift: 1400, liftTo: 0, dur: 3.2, ease: 'in', tilt: 100, tiltTo: 0 }); c.react('k', 3.3, 'knockdown', { power: 0.2 }); c.react('k', 4.2, 'getUp'); c.pose('k', 5.0, POSES.roar, { dur: 0.3 }); },
    fx: [{ t: 0.0, kind: 'sfx', id: 'glass_shatter', gain: -5 }, { t: 3.3, kind: 'dust', x: 960, y: 1000, n: 10 }, { t: 3.3, kind: 'shake', power: 3 }, { t: 3.3, kind: 'sfx', id: 'heavy_impact', gain: -4 }, { t: 3.4, kind: 'ring', x: 960, y: 990, r: 520, squash: 0.3, color: '#6ee7b7' }],
    deco: (c) => <EnergyStream x0={960} y0={760} x1={960} y1={-100} t={c.t} t0={3.4} t1={5.2} color="#7dd3fc" /> },
  // ── spectral, emerald-lit Athena: the Blades of Exile ──────────────────
  { s: 557.34, e: 565.65, set: 'set_helheim', cam: push(900, 700, 1.25, 1.5, 8.3), tr: { kind: 'cut' }, tint: { color: '#06231a', opacity: 0.25 },
    actors: [K('k', 'greek', 760, { weapon: 'blades_of_chaos' }), N('t', 'athena_spectral', 1280, { face: -1 })],
    act: (c) => { c.pose('k', 0, POSES.kneelBow, { expr: { brow: 'worried', mouth: 'frown' } }); c.pose('t', 0, { rU: 30, lU: 30 }, { lift: 90 }); c.pose('t', 2.2, { rU: 70, rF: 110 }, { lift: 90, dur: 0.7 }); c.pose('k', 2.8, POSES.reach, { dur: 0.7 }); c.pose('k', 5.4, POSES.victory, { dur: 0.8, expr: { brow: 'furrowed', mouth: 'snarl' } }); },
    fx: [{ t: 3.4, kind: 'flash', color: '#a7f3d0', power: 3 }, { t: 3.4, kind: 'sfx', id: 'magic_swell', gain: -5 }, { t: 3.4, kind: 'ring', x: 900, y: 700, r: 640, color: '#6ee7b7' }, { t: 3.4, kind: 'hud', e: 7.6, x: 70, y: 90, title: 'BLADES OF EXILE', sub: 'Athena\'s last gift', accent: '#6ee7b7' }],
    deco: (c) => <GlowOrb x={900} y={700} r={interpolate(c.t, [2.8, 3.6, 5], [0, 70, 0], clamp)} color="#6ee7b7" f={c.f} strength={0.5} /> },
  // ── Poseidon: the oceans surge over every coastal city ──────────────────
  { s: 565.65, e: 571.67, set: 'set_asgard_valhalla', cam: push(960, 640, 1.1, 1.3, 6.0), tr: { kind: 'cut' }, tint: { color: '#0a2a4a', opacity: 0.2 },
    actors: [K('k', 'greek', 600, { weapon: 'blades_of_chaos' }), N('p', 'alrik', 1400, { face: -1, filter: 'hue-rotate(160deg) saturate(1.4)', weapon: 'draupnir_spear' })],
    act: (c) => { c.stand('k', 0, { stance: 'guard' }); c.stand('p', 0, { stance: 'guard' }); exchange(c, 0.4, [{ by: 'p', to: 'k', move: 'stab', react: 'flinch', dt: 1.4, sfx: 'sword_clash' }, { by: 'k', to: 'p', move: 'slash', react: 'stagger', dt: 1.3, sfx: 'sword_clash' }, { by: 'k', to: 'p', move: 'slashL', react: 'collapseBack', dt: 1.4, power: 3 }]); },
    fx: [{ t: 0, e: 6, kind: 'hud', x: 70, y: 90, title: 'POSEIDON', sub: 'the oceans surge over every coast', accent: '#38bdf8' }],
    deco: (c) => <path d={`M -400 1100 L -400 ${1000 - interpolate(c.t, [3.8, 6], [0, 620], clamp)} Q 200 ${900 - interpolate(c.t, [3.8, 6], [0, 620], clamp)} 900 ${1000 - interpolate(c.t, [3.8, 6], [0, 620], clamp)} T 2400 ${980 - interpolate(c.t, [3.8, 6], [0, 620], clamp)} L 2400 1100 Z`} fill="#1d6fa5" opacity={0.75} stroke="#f8fafc" strokeWidth={6} /> },
  // ── Hades: the dead spill loose across the earth ───────────────────────
  { s: 571.67, e: 575.23, set: 'set_helheim', cam: push(960, 640, 1.15, 1.3, 3.6), tr: { kind: 'cut' },
    actors: [K('k', 'greek', 640, { weapon: 'blades_of_chaos' }), N('h', 'heimdall', 1340, { face: -1, filter: 'hue-rotate(250deg) brightness(0.55) saturate(1.5)' })],
    act: (c) => { c.stand('k', 0, { stance: 'guard' }); c.strike('k', 'h', 0.5, 'slash', 'knockback', { power: 3 }); c.strike('k', 'h', 1.9, 'slashL', 'collapseBack', { power: 3 }); },
    fx: [{ t: 0, e: 3.5, kind: 'hud', x: 70, y: 90, title: 'HADES', sub: 'the dead spill loose', accent: '#a78bfa' }],
    deco: (c) => <GhostHands x={960} y={1100} t={c.t} n={10} /> },
  // ── Helios: his head becomes a lantern; the sun vanishes ───────────────
  { s: 575.23, e: 580.36, set: 'set_sparta', cam: push(960, 600, 1.1, 1.25, 5.1), tr: { kind: 'cut' },
    actors: [K('k', 'greek', 900, { weapon: 'blades_of_chaos' })],
    act: (c) => { c.pose('k', 0, POSES.roar); c.pose('k', 0.4, { ...POSES.reachUp, rU: 170, rF: 180 }, { dur: 0.8, expr: { brow: 'furrowed', mouth: 'snarl' } }); },
    fx: [{ t: 0, e: 5, kind: 'hud', x: 70, y: 90, title: 'HELIOS', sub: 'his head is your lantern', accent: '#fbbf24' }],
    deco: (c) => { const dim = interpolate(c.t, [1.8, 4.6], [0, 0.78], clamp); return (<g><GlowOrb x={920} y={330} r={46} color="#fde68a" f={c.f} strength={0.9} /><rect x={-800} y={-400} width={3600} height={2000} fill="#05060e" opacity={dim} /><LightPool x={920} y={330} r={680} color="#fde68a" strength={0.7} flicker={0.4} /></g>); } },
  // ── Hermes' legs, Hercules' face ───────────────────────────────────────
  { s: 580.36, e: 582.83, set: 'set_sparta_field', cam: [{ t: 0, x: 900, y: 640, z: 1.15 }], tr: { kind: 'cut' }, tint: { color: '#10101c', opacity: 0.35 },
    actors: [K('k', 'greek', 520, { weapon: 'blades_of_chaos' }), N('h', 'heimdall', 1700, { face: -1, filter: 'hue-rotate(60deg)', weapon: 'none' })],
    act: (c) => { c.run('h', 0.0, 1180, 0.7); c.strike('k', 'h', 0.45, 'slashLow', 'knockdown', { power: 3 }); },
    fx: [{ t: 0, e: 2.5, kind: 'hud', x: 70, y: 90, title: 'HERMES', sub: 'legs shattered for his boots', accent: '#34d399' }] },
  { s: 582.83, e: 585.6, set: 'set_sparta_field', cam: push(940, 660, 1.2, 1.4, 2.8), tr: { kind: 'cut' }, tint: { color: '#10101c', opacity: 0.35 },
    actors: [K('k', 'greek', 600), N('h', 'thor', 1300, { face: -1, filter: 'hue-rotate(320deg) saturate(1.3)', weapon: 'none' })],
    act: (c) => { c.stand('k', 0, { stance: 'guard' }); exchange(c, 0.3, [{ by: 'k', to: 'h', move: 'punch', react: 'flinch', dt: 0.9, style: 'blunt' }, { by: 'k', to: 'h', move: 'haymaker', react: 'knockdown', dt: 1.2, style: 'blunt', power: 3 }]); },
    fx: [{ t: 0, e: 2.7, kind: 'hud', x: 70, y: 90, title: 'HERCULES', sub: 'beneath his own Nemean Cestus', accent: '#f87171' }] },
  // ── Cronos: the Blade of Olympus through his forehead ──────────────────
  { s: 585.6, e: 588.1, set: 'set_olympus', cam: [{ t: 0, x: 1200, y: 600, z: 1.0 }, { t: 2.5, x: 1200, y: 360, z: 1.2, e: 'io' }], tr: { kind: 'cut' },
    actors: [K('k', 'greek', 880, { weapon: 'blade_of_olympus', s: 1.6 }), N('c', 'alrik', 1700, { s: 6, y: 1500, face: -1, filter: 'brightness(0.4) contrast(1.3)' })],
    act: (c) => { c.pose('k', 0, { ...POSES.victory, wr: 0 }, { lift: 0, liftTo: 600, dur: 0.9, ease: 'out' }); c.strike('k', 'c', 1.0, 'stab', 'flinch', { power: 3, style: 'magic', sfx: 'heavy_impact', reactPower: 0.1 }); },
    fx: [{ t: 0, e: 2.5, kind: 'hud', x: 70, y: 90, title: 'CRONOS', sub: 'the Blade of Olympus', accent: '#7dd3fc' }, { t: 1.4, kind: 'chroma', power: 2 }] },
  // ── ash, plague and lightning: nothing left of the world ────────────────
  { s: 588.1, e: 592.01, set: 'set_temple_ash', follow: { id: 'k', k: 1, offX: 300 }, cam: [{ t: 0, y: 700, z: 1.0 }], tr: { kind: 'dip', half: 8 }, tint: { color: '#1a1a1a', opacity: 0.3 },
    actors: [K('k', 'greek', 200, { weapon: 'blades_of_chaos' })], act: (c) => { c.pose('k', 0, POSES.walkTired); c.walk('k', 0, 1700, 3.9); },
    deco: (c) => <g><BurningHouse frame={c.f} x={800} y={950} s={0.8} burn={1} seed={3} /><BurningHouse frame={c.f} x={1500} y={950} s={0.7} burn={1} seed={5} /></g>,
    fx: [{ t: 1.2, kind: 'flash', color: '#dbeafe', power: 1.5 }, { t: 1.2, kind: 'sfx', id: 'thunder_crack', gain: -8 }] },
  // ── Pandora: a small construct who reminds him of Calliope ──────────────
  { s: 592.01, e: 602.43, set: 'set_olympus', cam: push(900, 700, 1.15, 1.5, 10.4), tr: { kind: 'cut' }, tint: { color: '#2a1a08', opacity: 0.2 },
    actors: [K('k', 'greek', 700, { weapon: 'blades_of_chaos' }), N('p', 'pandora', 1500, { face: -1 })],
    act: (c) => {
      c.walk('p', 0.4, 1060, 3.4); c.pose('k', 0, { ...POSES.guardUp }); c.pose('k', 4.2, POSES.kneel, { dur: 0.8, expr: { brow: 'worried', mouth: 'gasp' } });
      c.pose('k', 6.0, { ...POSES.kneel, rU: 150, rF: 180, wr: 0 }, { dur: 0.9, expr: { brow: 'worried', mouth: 'frown' } }); c.pose('k', 8.4, { ...POSES.kneel, rU: 30, rF: 50 }, { dur: 0.9 });
    } },
  // ── Zeus mocks him; rage wins; Pandora vanishes into the fire ────────────
  { s: 602.43, e: 607.16, set: 'set_olympus', cam: [{ t: 0, x: 900, y: 700, z: 1.4 }, { t: 4.7, x: 1100, y: 700, z: 1.3, e: 'io' }], tr: { kind: 'cut' }, tint: { color: '#3a0a0a', opacity: 0.25 },
    actors: [K('k', 'greek', 700, { weapon: 'blades_of_chaos' }), N('p', 'pandora', 1000, { face: 1, alpha: [3.0, 4.5, 1, 0] })],
    act: (c) => { c.pose('k', 0, POSES.kneel); c.pose('k', 0.6, POSES.roar, { dur: 0.4, expr: { brow: 'furrowed', mouth: 'snarl' } }); c.walk('p', 0.5, 1500, 4.0, { face: 1 }); c.pose('k', 3.4, POSES.reach, { dur: 0.7, expr: { brow: 'worried', mouth: 'gasp' } }); },
    fx: [{ t: 0.4, kind: 'flash', color: '#fca5a5', power: 1.5 }, { t: 3.0, kind: 'flash', color: '#fde68a', power: 2 }],
    deco: (c) => <GlowOrb x={1560} y={760} r={interpolate(c.t, [2.6, 3.4], [10, 110], clamp)} color="#ffb067" f={c.f} /> },
  // ── fighting Zeus inside the ruined heart of Gaia ──────────────────────
  { s: 607.16, e: 611.32, set: 'set_helheim', cam: push(960, 640, 1.1, 1.25, 4.2), tr: { kind: 'flash', color: '#ffffff' }, tint: { color: '#14102a', opacity: 0.3 },
    actors: [K('k', 'greek', 620, { weapon: 'blades_of_chaos' }), N('z', 'zeus', 1400, { face: -1, weapon: 'blade_of_olympus' })],
    act: (c) => { c.stand('k', 0, { stance: 'guard' }); c.stand('z', 0, { stance: 'guard' }); exchange(c, 0.2, [{ by: 'z', to: 'k', move: 'slash', react: 'flinch', dt: 1.0, sfx: 'sword_clash', power: 3 }, { by: 'k', to: 'z', move: 'slash', react: 'flinch', dt: 1.0, sfx: 'sword_clash', power: 3 }, { by: 'z', to: 'k', move: 'slashL', react: 'stagger', dt: 1.1, power: 3 }]); },
    fx: [{ t: 0, kind: 'sfx', id: 'thunder_crack', gain: -4 }] },
  // ── Zeus's spirit rises as pure Fear and strips his weapons ─────────────
  { s: 611.32, e: 619.78, set: 'set_helheim', cam: push(960, 620, 1.0, 1.2, 8.5), tr: { kind: 'cut' }, tint: { color: '#14102a', opacity: 0.4 },
    actors: [K('k', 'greek', 800, { weapon: 'blades_of_chaos' }), N('f', 'zeus', 1500, { s: 4.6, y: 1300, face: -1, filter: 'hue-rotate(200deg) saturate(2) brightness(0.9)', alpha: [0.4, 2.2, 0, 0.7], weapon: 'none' })],
    act: (c) => { c.pose('k', 0, POSES.wounded); c.pose('f', 2.0, POSES.reach, { dur: 0.8 }); c.pose('k', 3.0, { ...POSES.surrender }, { dur: 0.6 }); c.pose('k', 5.4, POSES.kneelBow, { dur: 1.2, expr: { brow: 'worried', mouth: 'frown' } }); },
    fx: [{ t: 3.0, kind: 'flash', color: '#a78bfa', power: 2 }, { t: 3.0, kind: 'sfx', id: 'chain_rattle', gain: -4 }, { t: 3.0, kind: 'shake', power: 2 }] },
  // ── Pandora's quiet voice: the spark of Hope ─────────────────────────────
  { s: 619.78, e: 629.88, set: 'set_helheim', cam: push(960, 720, 1.4, 1.8, 10.1), tr: { kind: 'dip', half: 10 }, tint: { color: '#14102a', opacity: 0.45 },
    actors: [K('k', 'greek', 960), N('p', 'pandora', 1380, { face: -1, alpha: [0.5, 2.0, 0, 0.7] })],
    act: (c) => { c.pose('k', 0, POSES.kneelBow, { expr: { brow: 'worried', mouth: 'frown' } }); c.pose('k', 4.8, POSES.kneel, { dur: 1.0, expr: { brow: 'neutral', mouth: 'stoic' } }); c.pose('k', 7.4, POSES.victory, { dur: 0.9, expr: { brow: 'furrowed', mouth: 'snarl' } }); },
    fx: [{ t: 7.4, kind: 'flash', color: '#bfe8ff', power: 3 }, { t: 7.4, kind: 'ring', x: 960, y: 720, r: 700, color: '#7dd3fc' }, { t: 7.4, kind: 'sfx', id: 'magic_swell', gain: -5 }],
    deco: (c) => <GlowOrb x={960} y={760} r={interpolate(c.t, [3.0, 7.4], [6, 60], clamp)} color="#7dd3fc" f={c.f} strength={0.8} /> },
  // ── beating Zeus to death with his bare fists ──────────────────────────
  { s: 629.88, e: 637.6, set: 'set_olympus', cam: [{ t: 0, x: 960, y: 700, z: 1.4 }, { t: 7.7, x: 960, y: 760, z: 1.9, e: 'lin' }], tr: { kind: 'cut' }, tint: { color: '#5a0a0a', opacity: 0.1 },
    actors: [K('k', 'greek', 700), N('z', 'zeus', 1250, { face: -1, weapon: 'none' })],
    act: (c) => { c.stand('k', 0, { stance: 'guard' }); c.stand('z', 0, { stance: 'guard' }); exchange(c, 0.3, [{ by: 'k', to: 'z', move: 'punch', react: 'flinch', dt: 1.0, style: 'blunt', power: 2 }, { by: 'k', to: 'z', move: 'punch', react: 'flinch', dt: 1.0, style: 'blunt', power: 2 }, { by: 'k', to: 'z', move: 'haymaker', react: 'stagger', dt: 1.3, style: 'blunt', power: 3 }, { by: 'k', to: 'z', move: 'punch', react: 'flinch', dt: 0.9, style: 'blunt', power: 3 }, { by: 'k', to: 'z', move: 'haymaker', react: 'collapseBack', dt: 1.5, style: 'blunt', power: 3 }]); },
    fx: [{ t: 5.4, kind: 'negative', frames: 2 }],
    deco: (c) => <rect x={-800} y={-400} width={3600} height={2000} fill="#991b1b" opacity={interpolate(c.t, [4.6, 7.4], [0, 0.6], clamp)} /> },
  // ── Olympus in ruins; Athena demands the power of Hope ──────────────────
  { s: 637.6, e: 642.48, set: 'set_olympus', cam: push(960, 650, 1.15, 1.3, 4.9), tr: { kind: 'cut' }, tint: { color: '#1a1020', opacity: 0.25 },
    actors: [K('k', 'greek', 700, { weapon: 'blade_of_olympus' }), N('t', 'athena', 1360, { face: -1 })],
    act: (c) => { c.pose('k', 0, POSES.wounded); c.pose('t', 0.2, { rU: 20, lU: 20 }, { lift: 700, liftTo: 90, dur: 1.2, ease: 'out' }); c.pose('t', 1.6, { rU: 100, rF: 100, lean: 6 }, { lift: 90, dur: 0.5 }); } },
  // ── he looks out over the drowned, ruined world ─────────────────────────
  { s: 642.48, e: 648.21, set: 'set_asgard_valhalla', cam: [{ t: 0, x: 900, y: 640, z: 1.35 }, { t: 5.7, x: 1000, y: 560, z: 0.9, e: 'io' }], tr: { kind: 'dip', half: 8 }, tint: { color: '#10182a', opacity: 0.3 },
    actors: [K('k', 'greek', 800, { weapon: 'blade_of_olympus' })],
    act: (c) => { c.pose('k', 0, POSES.wounded, { face: 1 }); c.pose('k', 3.0, { ...POSES.wounded, head: -8 }, { dur: 1.2 }); } },
  // ── he drives the Blade of Olympus through his own ribs ────────────────
  { s: 648.21, e: 656.22, set: 'set_asgard_valhalla', cam: [{ t: 0, x: 900, y: 700, z: 1.2 }, { t: 6.2, x: 900, y: 700, z: 1.7, e: 'in' }], tr: { kind: 'cut' }, tint: { color: '#10182a', opacity: 0.25 },
    actors: [K('k', 'greek', 900, { weapon: 'blade_of_olympus' }), N('t', 'athena', 1500, { face: -1, y: 1000 })],
    act: (c) => {
      c.pose('k', 0, { ...POSES.wounded, rU: 60, rF: 100, lU: 54, lF: 96, wr: 8, lwr: 8 }, { expr: { brow: 'neutral', mouth: 'stoic' } });
      c.pose('k', 3.2, { rU: 58, rF: 112, lU: 52, lF: 104, wr: -90, lean: 8, head: 8 }, { dur: 0.9 }); c.pose('k', 5.6, { rU: 58, rF: 112, lU: 52, lF: 104, wr: -90, lean: 14, head: 16 }, { dur: 0.5 });
    },
    fx: [{ t: 5.6, kind: 'negative', frames: 2 }, { t: 5.6, kind: 'flash', color: '#bfe8ff', power: 3 }, { t: 5.6, kind: 'sfx', id: 'sword_clash', gain: -4 }, { t: 5.6, kind: 'shake', power: 3 }, { t: 5.6, kind: 'ring', x: 900, y: 700, r: 760, color: '#7dd3fc' }],
    deco: (c) => <GlowOrb x={900} y={720} r={interpolate(c.t, [5.6, 7.4], [10, 120], clamp)} color="#bfe8ff" f={c.f} /> },
  // ── Hope rains on humanity; he collapses, leaving a crimson trail ───────
  { s: 656.22, e: 664.56, set: 'set_asgard_valhalla', cam: [{ t: 0, x: 900, y: 620, z: 1.1 }, { t: 8.3, x: 1100, y: 720, z: 1.35, e: 'io' }], tr: { kind: 'cut' }, tint: { color: '#10182a', opacity: 0.2 },
    actors: [K('k', 'greek', 900, { weapon: 'none' })],
    act: (c) => { c.pose('k', 0, { ...POSES.clutch, lean: 12 }); c.react('k', 1.4, 'collapseBack', { power: 0.3 }); c.pose('k', 3.4, POSES.lying, { tilt: -86, lift: 34, x: 960 }); },
    deco: (c) => <g><HopeRain t={c.t} t0={0.2} /><CrimsonTrail x0={960} x1={1600} y={1005} t={c.t} t0={3.4} t1={8.0} /></g> },
];
