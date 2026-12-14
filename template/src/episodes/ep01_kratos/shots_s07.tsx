// SECTION 07 · The Truth and the Ashes (787.3 – 918.7 s)
import React from 'react';
import { interpolate } from 'remotion';
import { clamp } from '../../theme';
import { POSES } from '../../moves';
import { rand } from '../../live';
import { LightPool } from '../../look';
import type { ShotDef } from './direct';
import { MimirHead } from './gow_figures';
import { K, N, push, glide, exchange } from './shotlib';
import { Bed, WoodRoom, GlowOrb, AshForearms } from './props';
import { ArrowShot, Boat, Lightning, Stairs, MuralPanel } from './props2';

const cold = { color: '#0b1d2e', opacity: 0.18 };

export const S07: ShotDef[] = [
  // ── across the frozen lakes with Mimir at his belt ─────────────────────
  { s: 787.26, e: 794.32, set: 'set_midgard_cabin', follow: { id: 'k', k: 1, offX: 330 }, cam: [{ t: 0, y: 700, z: 1.15 }], tr: { kind: 'whip', dir: 1 }, tint: cold,
    actors: [K('k', 'norse', 300, { weapon: 'leviathan_axe' }), N('a', 'atreus_boy', 80, { weapon: 'talon_bow' })],
    act: (c) => { c.walk('k', 0, 3200, 7.0); c.walk('a', 0.2, 2980, 7.0); },
    deco: (c) => <g transform={`translate(${c.st.k.x - 64},${640 + Math.sin(c.t * 7) * 3})`}><MimirHead x={0} y={0} s={0.55} f={c.f} /></g> },
  // ── teaching Atreus to hunt, to read runes, to master his anger ─────────
  { s: 794.32, e: 801.71, set: 'set_midgard_cabin', cam: push(1000, 680, 1.1, 1.3, 7.4), tr: { kind: 'cut' }, tint: cold,
    actors: [K('k', 'norse', 820, { weapon: 'leviathan_axe', face: 1 }), N('a', 'atreus_boy', 640, { weapon: 'talon_bow', face: 1 })],
    act: (c) => { c.pose('a', 0, { rU: 90, rF: 100, lU: 85, lF: 96, lean: 4 }, { expr: { brow: 'furrowed', mouth: 'stoic' } }); c.pose('a', 2.6, { rU: 40, rF: 60 }, { dur: 0.3 }); c.pose('k', 3.4, { rU: 98, rF: 102 }, { dur: 0.5 }); c.pose('a', 5.0, { rU: 90, rF: 100, lU: 85, lF: 96 }, { dur: 0.6 }); },
    deco: (c) => (<g><rect x={1700} y={760} width={46} height={240} fill="#7a5235" stroke="#2a1d17" strokeWidth={4} /><circle cx={1723} cy={760} r={60} fill="#e8dcc4" stroke="#2a1d17" strokeWidth={4} /><circle cx={1723} cy={760} r={30} fill="#b91c1c" /><ArrowShot x0={760} y0={690} x1={1700} y1={760} t={c.t} t0={2.6} t1={3.0} /><ArrowShot x0={760} y0={690} x1={1712} y1={752} t={c.t} t0={5.2} t1={5.6} /></g>),
    fx: [{ t: 3.0, kind: 'sparks', x: 1700, y: 760, n: 8, color: '#fde68a' }, { t: 5.6, kind: 'sparks', x: 1712, y: 752, n: 8, color: '#fde68a' }] },
  // ── the exiled witch Freya ─────────────────────────────────────────────
  { s: 801.71, e: 809.42, set: 'set_midgard_cabin', cam: push(1000, 680, 1.15, 1.35, 7.7), tr: { kind: 'cut' }, tint: cold,
    actors: [K('k', 'norse', 640, { weapon: 'leviathan_axe', face: 1 }), N('a', 'atreus_boy', 440, { face: 1 }), N('f', 'freya', 1800, { face: -1 })],
    act: (c) => { c.pose('k', 0, POSES.guardUp); c.walk('f', 0.6, 1260, 3.4); c.pose('f', 4.4, { rU: 80, rF: 110, lU: 70, lF: 100 }, { dur: 0.6, expr: { brow: 'neutral', mouth: 'smile' } }); c.stand('k', 4.6, { stance: 'rest' }); },
    deco: (c) => <GlowOrb x={interpolate(c.t, [4.4, 5.4], [1160, 1080], clamp)} y={700} r={interpolate(c.t, [4.4, 5.6], [0, 34], clamp)} color="#5eead4" f={c.f} strength={0.7} /> },
  // ── Modi and Magni ─────────────────────────────────────────────────────
  { s: 809.42, e: 815.44, set: 'set_midgard_cabin', cam: push(960, 660, 1.1, 1.3, 6.0), tr: { kind: 'cut' }, tint: cold,
    actors: [K('k', 'norse', 720, { weapon: 'leviathan_axe' }), N('a', 'atreus_boy', 360, { weapon: 'talon_bow' }), N('m', 'alrik', 1450, { face: -1, weapon: 'warhammer', filter: 'saturate(0.8) hue-rotate(340deg)' }), N('g', 'thor', 1760, { face: -1, weapon: 'mjolnir', s: 2.5 })],
    act: (c) => { c.stand('k', 0, { stance: 'guard' }); c.stand('m', 0, { stance: 'guard' }); exchange(c, 0.3, [{ by: 'm', to: 'k', move: 'smash', react: 'flinch', dt: 1.8, style: 'blunt', power: 3, sfx: 'heavy_impact' }, { by: 'k', to: 'm', move: 'slash', react: 'stagger', dt: 1.7, power: 3, sfx: 'sword_clash' }, { by: 'k', to: 'm', move: 'slashL', react: 'knockback', dt: 1.5, power: 3 }]); c.pose('a', 2.4, { rU: 90, rF: 100, lU: 85, lF: 96 }, { dur: 0.4 }); },
    deco: (c) => <ArrowShot x0={420} y0={700} x1={1380} y1={640} t={c.t} t0={2.8} t1={3.2} />,
    fx: [{ t: 3.2, kind: 'sparks', x: 1380, y: 640, n: 12, color: '#7dd3fc' }] },
  // ── Atreus: mind and body at war; the fever ────────────────────────────
  { s: 815.44, e: 821.07, set: 'set_midgard_cabin', cam: push(900, 720, 1.4, 1.7, 5.6), tr: { kind: 'cut' }, tint: cold,
    actors: [N('a', 'atreus_boy', 880, { face: 1 }), K('k', 'norse', 1280, { face: -1 })],
    act: (c) => { c.pose('a', 0, POSES.wounded, { expr: { brow: 'worried', mouth: 'gasp' } }); c.pose('a', 2.2, { ...POSES.wounded, lean: 22, head: 24 }, { dur: 1.0 }); c.react('a', 4.8, 'collapseBack', { power: 0.4 }); c.pose('k', 0, POSES.guardUp); c.pose('k', 3.8, POSES.reach, { dur: 0.5, expr: { brow: 'worried', mouth: 'gasp' } }); },
    fx: [{ t: 1.2, kind: 'chroma', power: 1.2 }, { t: 2.4, kind: 'chroma', power: 1.4 }, { t: 3.4, kind: 'flash', color: '#a5f3fc', power: 1.2 }, { t: 4.8, kind: 'shake', power: 1.5 }],
    deco: (c) => <GlowOrb x={880} y={760} r={interpolate(c.t, [1.0, 4.6], [10, 70], clamp)} color="#7dd3fc" f={c.f} strength={0.5} /> },
  // ── Freya tells him the truth: only the Bridgekeeper's heart in Helheim ──
  { s: 821.07, e: 827.07, set: 'set_midgard_cabin', cam: push(960, 740, 1.3, 1.6, 6.0), tr: { kind: 'cut' }, tint: cold,
    actors: [K('k', 'norse', 760, { weapon: 'leviathan_axe', face: 1 }), N('a', 'atreus_boy', 1000, { face: -1 }), N('f', 'freya', 1420, { face: -1 })],
    act: (c) => { c.pose('k', 0, { ...POSES.kneel, ...POSES.embrace, rT: 78, rS: 6, lT: -6, lS: -100 }, { expr: { brow: 'worried', mouth: 'gasp' } }); c.pose('a', 0, POSES.lying, { tilt: -86, lift: 36 }); c.pose('f', 0.4, { rU: 70, rF: 110 }, { dur: 0.6 }); c.pose('f', 3.4, { rU: 40, rF: 90 }, { dur: 0.6 }); },
    fx: [{ t: 4.4, kind: 'sfx', id: 'frost_crack', gain: -5 }, { t: 4.4, kind: 'sparks', x: 700, y: 640, n: 10, color: '#bae6fd' }] },
  // ── sailing home through a howling storm ──────────────────────────────
  { s: 827.07, e: 831.86, set: 'set_asgard_valhalla', cam: push(960, 620, 1.1, 1.2, 4.8), tr: { kind: 'dip', half: 8 }, tint: { color: '#0a0c1c', opacity: 0.4 },
    actors: [K('k', 'norse', 1060, { hidden: true, face: 1 }), N('a', 'atreus_boy', 860, { hidden: true })],
    act: (c) => { c.pose('k', 0, POSES.sitSlump); c.pose('a', 0, POSES.lying, { tilt: -86, lift: 36 }); },
    deco: (c) => <g><Boat x={960} y={900} t={c.t} s={1.5} /><Lightning t={c.t} at={[0.6, 2.4, 3.8]} x={900} /></g>,
    front: (c) => <g transform={`translate(0,${-170 + Math.sin(c.t * 1.6) * 8}) rotate(${Math.sin(c.t * 1.3) * 3} 960 900)`}>{c.actor('k')}{c.actor('a')}</g>,
    fx: [{ t: 0.6, kind: 'sfx', id: 'wind_howl', gain: -8 }, { t: 2.4, kind: 'shake', power: 1 }] },
  // ── prying up the floorboards; Athena's phantom in the doorway ──────────
  { s: 831.86, e: 841.81, set: 'set_midgard_cabin', cam: [{ t: 0, x: 960, y: 760, z: 1.4 }, { t: 3.0, x: 960, y: 760, z: 1.5 }, { t: 10, x: 1100, y: 680, z: 1.1, e: 'io' }], tr: { kind: 'cut' }, hideGroundProps: true,
    actors: [K('k', 'norse', 800), N('t', 'athena_spectral', 1560, { face: -1, alpha: [4.8, 6.0, 0, 0.9] })],
    act: (c) => { c.pose('k', 0, POSES.kneelBow); c.pose('k', 1.4, { ...POSES.kneelBow, rU: 70, rF: 104, lU: 66, lF: 100 }, { dur: 0.8 }); c.pose('k', 3.4, { ...POSES.kneelBow, rU: 30, rF: 60, lean: 14 }, { dur: 0.8 }); c.pose('k', 5.2, POSES.kneel, { dur: 0.8, expr: { brow: 'worried', mouth: 'gasp' } }); c.pose('t', 6.2, { rU: 60, rF: 100, lU: -20 }, { dur: 0.8, expr: { brow: 'furrowed', mouth: 'smile' } }); },
    deco: (c) => (<g><WoodRoom f={c.f} /><rect x={640} y={934 - interpolate(c.t, [1.4, 2.2, 3.6, 4.2], [0, 36, 36, 0], clamp)} width={320} height={30} fill="#7a5235" stroke="#2a1d17" strokeWidth={3} /><LightPool x={1500} y={640} r={760} color="#6ee7b7" strength={interpolate(c.t, [4.6, 6.2], [0, 0.55], clamp)} /></g>),
    fx: [{ t: 5.4, kind: 'hud', e: 10, x: 70, y: 90, title: '"You will always be a monster."', sub: 'Athena\'s phantom', accent: '#6ee7b7', w: 540 }, { t: 4.6, kind: 'flash', color: '#a7f3d0', power: 1.5 }] },
  // ── the chains of the Blades of Chaos wound back around his forearms ────
  { s: 841.81, e: 850.45, set: 'set_midgard_cabin', hideGroundProps: true, cam: push(960, 540, 1.0, 1.12, 8.6), tr: { kind: 'cut' }, actors: [],
    fx: [{ t: 3.4, kind: 'sfx', id: 'chain_rattle', gain: -5 }, { t: 3.4, kind: 'shake', power: 1.5 }, { t: 3.4, kind: 'chroma', power: 1.5 }],
    deco: (c) => { const glow = interpolate(c.t, [3.2, 3.5, 8], [0, 1, 0.5], clamp); return (<g><rect x={-800} y={-400} width={3600} height={2000} fill="#0e0a08" opacity={0.78} /><LightPool x={960} y={640} r={780} color="#ff8a3a" strength={0.45 * glow} /><AshForearms f={c.f} scale={5.4} cx={960} cy={1620} glow={glow} skin="#e4e6e8" /></g>); } },
  // ── "I know. Yet I am your monster no longer." ──────────────────────────
  { s: 850.45, e: 855.91, set: 'set_midgard_cabin', cam: push(960, 700, 1.6, 1.9, 5.5), tr: { kind: 'cut' }, tint: { color: '#06231a', opacity: 0.22 }, hideGroundProps: true,
    actors: [K('k', 'norse', 800, { weapon: 'blades_of_chaos', face: 1 }), N('t', 'athena_spectral', 1200, { face: -1, alpha: [0, 0.3, 0.9, 0.9] })],
    act: (c) => { c.stand('k', 0, { stance: 'guard', expr: { brow: 'furrowed', mouth: 'stoic' } }); c.pose('t', 0, { rU: 60, rF: 100 }, {}); c.pose('k', 3.0, { head: 6, lean: 8 }, { dur: 0.5, expr: { brow: 'furrowed', mouth: 'snarl' } }); },
    deco: () => <rect x={-800} y={-400} width={3600} height={2000} fill="#14100c" opacity={0.0} /> },
  // ── Helheim: the Bridgekeeper's heart, and Atreus pulled back ───────────
  { s: 855.91, e: 863.53, set: 'set_helheim', cam: [{ t: 0, x: 960, y: 640, z: 1.1 }, { t: 7.6, x: 1000, y: 650, z: 1.3, e: 'lin' }], tr: { kind: 'dip', half: 8 }, tint: { color: '#06231a', opacity: 0.2 },
    actors: [K('k', 'norse', 560, { weapon: 'blades_of_chaos' }), N('b', 'alrik', 1500, { s: 3.4, face: -1, filter: 'hue-rotate(160deg) brightness(0.7) saturate(1.3)', weapon: 'warhammer' })],
    act: (c) => { c.stand('k', 0, { stance: 'guard' }); c.stand('b', 0, { stance: 'guard' }); exchange(c, 0.8, [{ by: 'k', to: 'b', move: 'slash', react: 'flinch', dt: 1.6, power: 3 }, { by: 'b', to: 'k', move: 'smash', react: 'stagger', dt: 1.9, power: 3, style: 'blunt', sfx: 'heavy_impact' }, { by: 'k', to: 'b', move: 'slashL', react: 'flinch', dt: 1.6, power: 3 }, { by: 'k', to: 'b', move: 'slash', react: 'collapseBack', dt: 1.5, power: 3 }]); c.walk('k', 3.7, 640, 0.5); c.walk('k', 6.2, 700, 0.8); },
    fx: [{ t: 6.9, kind: 'flash', color: '#fecaca', power: 2 }, { t: 7.2, kind: 'sfx', id: 'chain_rattle', gain: -6 }],
    deco: (c) => <GlowOrb x={interpolate(c.t, [6.0, 7.5], [1500, 700], clamp)} y={interpolate(c.t, [6.0, 7.5], [680, 640], clamp)} r={interpolate(c.t, [5.8, 6.2], [0, 36], clamp)} color="#ef4444" f={c.f} strength={0.7} /> },
  // ── at his bedside: "I am a god, boy" ───────────────────────────────────
  { s: 863.53, e: 872.32, set: 'set_midgard_cabin', cam: push(960, 740, 1.3, 1.6, 8.8), tr: { kind: 'cut' }, hideGroundProps: true,
    actors: [K('k', 'norse', 1180, { face: -1 }), N('a', 'atreus_boy', 760, { face: 1, s: 1.5 })],
    act: (c) => { c.pose('k', 0, POSES.sit, { expr: { brow: 'neutral', mouth: 'stoic' } }); c.pose('a', 0, POSES.lying, { tilt: -86, lift: 34 }); c.pose('k', 3.6, { ...POSES.sit, rU: 60, rF: 104 }, { dur: 0.8 }); c.pose('k', 5.6, { ...POSES.sit, rU: 20, rF: 70, head: 6 }, { dur: 0.8 }); },
    deco: (c) => <g><WoodRoom f={c.f} /><Bed x={780} y={1000} s={1.4} /></g> },
  { s: 872.32, e: 875.93, set: 'set_midgard_cabin', cam: push(900, 720, 1.4, 1.6, 3.6), tr: { kind: 'cut' }, hideGroundProps: true,
    actors: [K('k', 'norse', 1280, { face: -1 }), N('a', 'atreus_boy', 820, { face: 1 })],
    act: (c) => { c.pose('k', 0, POSES.sit); c.pose('a', 0, POSES.bow, { expr: { brow: 'worried', mouth: 'frown' } }); c.pose('a', 0.8, { lean: -2, head: -4 }, { dur: 1.2, expr: { brow: 'neutral', mouth: 'smile' } }); },
    deco: (c) => <WoodRoom f={c.f} /> },
  // ── Baldur ambushes them; the mistletoe arrow pierces his hand ──────────
  { s: 875.93, e: 883.15, set: 'set_midgard_cabin', cam: push(960, 680, 1.1, 1.3, 7.2), tr: { kind: 'cut' }, tint: cold,
    actors: [K('k', 'norse', 640, { weapon: 'leviathan_axe' }), N('a', 'atreus_boy', 340, { weapon: 'talon_bow' }), N('b', 'baldur', 1400, { face: -1 })],
    act: (c) => { c.stand('k', 0, { stance: 'guard' }); c.strike('b', 'k', 0.6, 'haymaker', 'stagger', { power: 3, style: 'blunt' }); c.pose('a', 1.4, { rU: 90, rF: 100, lU: 85, lF: 96 }, { dur: 0.4 }); c.pose('a', 2.2, { rU: 40, rF: 60 }, { dur: 0.2 }); c.react('b', 2.3 + 0.5, 'flinch', { power: 0.5 }); c.walk('k', 3.2, 800, 0.8); c.pose('b', 4.4, { rU: 100, rF: 120 }, { dur: 0.6, expr: { brow: 'arched', mouth: 'smile' } }); },
    deco: (c) => <ArrowShot x0={440} y0={700} x1={1320} y1={640} t={c.t} t0={2.3} t1={2.8} />,
    fx: [{ t: 2.8, kind: 'sfx', id: 'glass_shatter', gain: -4 }, { t: 2.8, kind: 'chroma', power: 2 }, { t: 2.8, kind: 'ring', x: 1320, y: 640, r: 420, color: '#a5f3fc' }, { t: 2.8, kind: 'sparks', x: 1320, y: 640, n: 18, color: '#e0f2fe' }] },
  // ── he feels the cold and the joy of being alive; he tries to strangle Freya ─
  { s: 883.15, e: 890.69, set: 'set_midgard_cabin', cam: push(1000, 700, 1.2, 1.5, 7.5), tr: { kind: 'cut' }, tint: cold,
    actors: [K('k', 'norse', 340, { weapon: 'leviathan_axe' }), N('b', 'baldur', 1300, { face: -1 }), N('f', 'freya', 1060, { face: 1 })],
    act: (c) => { c.pose('b', 0, { rU: 90, rF: 100 }, { dur: 0.5, expr: { brow: 'arched', mouth: 'smile' } }); c.pose('b', 2.6, { ...POSES.gripHigh, rU: 60, rF: 82 }, { dur: 0.5, expr: { brow: 'furrowed', mouth: 'snarl' } }); c.pose('f', 3.0, POSES.lifted, { lift: 0, liftTo: 200, dur: 0.4, expr: { brow: 'worried', mouth: 'gasp' } }); c.walk('k', 3.0, 760, 3.0); },
    fx: [{ t: 3.0, kind: 'badge', x: 1100, y: 480, badge: 'alert' }] },
  // ── Kratos steps between: Baldur's neck snaps ──────────────────────────
  { s: 890.69, e: 899.75, set: 'set_midgard_cabin', cam: [{ t: 0, x: 1000, y: 700, z: 1.2 }, { t: 3.0, x: 1000, y: 700, z: 1.4, e: 'in' }, { t: 9.0, x: 1300, y: 720, z: 1.2, e: 'io' }], tr: { kind: 'cut' }, tint: cold,
    actors: [K('k', 'norse', 640, { weapon: 'none' }), N('b', 'baldur', 1250, { face: -1 }), N('f', 'freya', 1060, { face: -1 }), N('a', 'atreus_boy', 360)],
    act: (c) => { c.stand('k', 0, { stance: 'guard' }); c.pose('f', 0, POSES.lifted, { lift: 200 }); c.pose('b', 0, { ...POSES.gripHigh, rU: 60, rF: 82 }); c.strike('k', 'b', 0.9, 'haymaker', 'collapseBack', { power: 3, style: 'blunt', sfx: 'heavy_impact' }); c.react('f', 1.3, 'dropKnees'); c.pose('f', 2.4, POSES.kneelBow, { dur: 1.0 }); c.walk('k', 3.6, 1900, 4.0); c.walk('a', 3.8, 1700, 4.0); },
    fx: [{ t: 1.3, kind: 'negative', frames: 2 }] },
  // ── the golden steps of Jötunheim ──────────────────────────────────────
  { s: 899.75, e: 904.43, set: 'set_olympus', cam: [{ t: 0, x: 700, y: 760, z: 1.1 }, { t: 4.7, x: 1300, y: 520, z: 1.15, e: 'io' }], tr: { kind: 'whip', dir: 1 }, tint: { color: '#c9a64a', opacity: 0.18 },
    actors: [K('k', 'norse', 300, { y: 940 }), N('a', 'atreus_boy', 130, { y: 940 })],
    act: (c) => { c.walk('k', 0, 1500, 4.6); c.walk('a', 0, 1330, 4.6); },
    deco: () => <Stairs x={500} y={1000} steps={9} w={130} h={46} /> },
  // ── scattering Faye's ashes into the wind ──────────────────────────────
  { s: 904.43, e: 912.95, set: 'set_olympus', cam: [{ t: 0, x: 960, y: 640, z: 1.2 }, { t: 3.0, x: 960, y: 640, z: 1.2 }, { t: 8.5, x: 1500, y: 500, z: 1.4, e: 'io' }], tr: { kind: 'cut' }, tint: { color: '#c9a64a', opacity: 0.16 },
    actors: [K('k', 'norse', 760, { face: 1 }), N('a', 'atreus_boy', 560, { face: 1 })],
    act: (c) => { c.pose('k', 0, POSES.carry); c.pose('k', 1.6, { ...POSES.reach, rU: 110 }, { dur: 0.8 }); c.pose('a', 1.8, { rU: 100, rF: 110 }, { dur: 0.8 }); },
    fx: [{ t: 2.0, kind: 'sfx', id: 'wind_howl', gain: -6 }],
    deco: (c) => (<g>{Array.from({ length: 50 }).map((_, i) => { const p = Math.max(0, c.t - 1.9 - rand(i) * 0.6); return <circle key={i} cx={880 + p * (260 + rand(i + 3) * 240)} cy={640 - p * 40 + Math.sin(p * 4 + i) * 20} r={3 + rand(i + 7) * 4} fill="#d6d3d1" opacity={Math.max(0, 0.9 - p * 0.18)} />; })}</g>) },
  // ── the mural: Atreus cradling your dying body ──────────────────────────
  { s: 912.95, e: 918.72, set: 'set_olympus', cam: push(960, 540, 1.0, 1.15, 5.8), tr: { kind: 'dip', half: 10 }, hideGroundProps: true, tint: { color: '#1a1408', opacity: 0.35 },
    actors: [K('k', 'norse', 800, { y: 940, s: 1.0, hidden: true }), N('a', 'atreus_teen', 1100, { y: 940, s: 1.0, hidden: true })],
    act: (c) => { c.pose('k', 0, POSES.lying, { tilt: -86, lift: 34 }); c.pose('a', 0, POSES.kneelBow, { face: -1 }); },
    deco: (c) => (<g><rect x={-800} y={-400} width={3600} height={2000} fill="#2a1f12" /><MuralPanel x={420} y={170} w={1080} h={640} id="final" tone="#cbb98a"><g transform="translate(0,-90) scale(0.8)">{c.actor('k')}{c.actor('a')}</g></MuralPanel></g>) },
];
