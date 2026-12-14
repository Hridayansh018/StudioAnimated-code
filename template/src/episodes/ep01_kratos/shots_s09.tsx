// SECTION 09 · The God of Hope (1052.6 – 1174.9 s)
import React from 'react';
import { interpolate } from 'remotion';
import { clamp } from '../../theme';
import { POSES } from '../../moves';
import { rand } from '../../live';
import type { ShotDef } from './direct';
import { K, N, push, exchange, rank } from './shotlib';
import { WoodRoom, Door, GlowOrb, Throne, Campfire } from './props';
import { Stairs, GhostHands } from './props2';
import { HopeRain, Crown } from './props3';

const gold = { color: '#c9a64a', opacity: 0.16 };
const cold = { color: '#0b1d2e', opacity: 0.18 };

export const S09: ShotDef[] = [
  // ── peace feels strangely quiet; the snow melts ─────────────────────────
  { s: 1052.56, e: 1056.89, set: 'set_midgard_cabin', hideGroundProps: true, cam: push(900, 720, 1.2, 1.4, 4.3), tr: { kind: 'dip', half: 10 }, tint: cold,
    actors: [K('k', 'norse', 900, { face: 1 })],
    act: (c) => { c.pose('k', 0, POSES.sit, { expr: { brow: 'neutral', mouth: 'stoic' } }); c.pose('k', 2.4, { ...POSES.sit, head: 8 }, { dur: 1.2 }); },
    deco: (c) => <WoodRoom f={c.f} /> },
  // ── an unsigned invitation at the door ─────────────────────────────────
  { s: 1056.89, e: 1065.86, set: 'set_midgard_cabin', hideGroundProps: true, cam: [{ t: 0, x: 1000, y: 700, z: 1.2 }, { t: 9, x: 1000, y: 700, z: 1.4, e: 'io' }], tr: { kind: 'cut' }, tint: { color: '#f8d5a0', opacity: 0.1 },
    actors: [K('k', 'norse', 640, { face: 1 })],
    act: (c) => { c.walk('k', 0.2, 1180, 2.4); c.pose('k', 2.8, { rU: 70, rF: 100, lean: 8 }, { dur: 0.6, expr: { brow: 'furrowed', mouth: 'stoic' } }); c.pose('k', 5.4, { rU: 40, rF: 70, head: -6 }, { dur: 0.8 }); },
    deco: (c) => (<g><WoodRoom f={c.f} /><Door x={1500} y={1000} t={c.t} openT={0.4} /><rect x={1330} y={interpolate(c.t, [0.6, 1.4], [780, 920], clamp)} width={46} height={30} fill="#f1e8d0" stroke="#2a1d17" strokeWidth={3} opacity={c.t > 2.6 ? 0 : 1} /></g>) },
  // ── Valhalla's shores: Freya's offer of the throne ─────────────────────
  { s: 1065.86, e: 1072.81, set: 'set_asgard_valhalla', cam: [{ t: 0, x: 1000, y: 680, z: 1.1 }, { t: 7, x: 960, y: 680, z: 1.3, e: 'io' }], tr: { kind: 'whip', dir: 1 }, tint: gold,
    actors: [K('k', 'norse', 640, { face: 1 }), N('f', 'freya', 1360, { face: -1 })],
    act: (c) => { c.pose('f', 0, { rU: 70, rF: 110 }, { expr: { brow: 'neutral', mouth: 'smile' } }); c.pose('f', 3.2, { rU: 100, rF: 130 }, { dur: 0.7 }); c.pose('k', 3.8, { head: -6, lean: 2 }, { dur: 0.8, expr: { brow: 'furrowed', mouth: 'stoic' } }); },
    deco: (c) => <Throne x={1700} y={1000} s={0.8} glow={0.3} /> },
  // ── through the gates, with only Mimir ─────────────────────────────────
  { s: 1072.81, e: 1076.48, set: 'set_asgard_valhalla', cam: [{ t: 0, x: 900, y: 700, z: 1.2 }, { t: 3.7, x: 1300, y: 680, z: 1.4, e: 'io' }], tr: { kind: 'cut' }, tint: gold,
    actors: [K('k', 'norse', 360, { weapon: 'leviathan_axe' })],
    act: (c) => { c.walk('k', 0, 1500, 3.6); },
    deco: (c) => (<g><rect x={1500} y={400} width={90} height={600} fill="#cbb98a" stroke="#2a1d17" strokeWidth={5} /><rect x={1800} y={400} width={90} height={600} fill="#cbb98a" stroke="#2a1d17" strokeWidth={5} /><rect x={1590} y={400} width={210} height={600} fill="#fde68a" opacity={interpolate(c.t, [1, 3.5], [0, 0.5], clamp)} /></g>),
    fx: [{ t: 0.4, kind: 'sfx', id: 'wind_howl', gain: -10 }] },
  // ── Valhalla strips his armor and forces him through his ghosts ─────────
  { s: 1076.48, e: 1081.57, set: 'set_sparta_field', glitch: 'VALHALLA', cam: push(960, 680, 1.1, 1.3, 5.1), tr: { kind: 'shatter' }, tint: { color: '#10162a', opacity: 0.3 },
    actors: [K('k', 'greek', 700, { weapon: 'blades_of_chaos' }), ...rank('g', 'hoplite', [1300, 1460, 1620], { face: -1, alpha: [0, 0.6, 0.8, 0.8] })],
    act: (c) => { c.walk('k', 0, 960, 0.8); c.stand('k', 1.0, { stance: 'guard' }); exchange(c, 1.2, [{ by: 'k', to: 'g0', move: 'slash', react: 'collapseBack', dt: 1.2, power: 2 }, { by: 'k', to: 'g1', move: 'slashL', react: 'knockback', dt: 1.3, power: 2 }]); },
    fx: [{ t: 0.0, kind: 'sfx', id: 'glass_shatter', gain: -5 }] },
  // ── phalanxes, Helios's head, the ruins of Athens ──────────────────────
  { s: 1081.57, e: 1085.15, set: 'set_temple_ash', glitch: 'ECHO', cam: [{ t: 0, x: 900, y: 680, z: 1.2 }, { t: 3.6, x: 1200, y: 660, z: 1.3, e: 'io' }], tr: { kind: 'flash' }, tint: { color: '#10162a', opacity: 0.3 },
    actors: [K('k', 'greek', 560, { weapon: 'blade_of_olympus' }), ...rank('p', 'hoplite', [1200, 1340, 1480], { face: -1, alpha: [0, 0.5, 0.8, 0.8] })],
    act: (c) => { c.stand('k', 0, { stance: 'guard' }); exchange(c, 0.5, [{ by: 'k', to: 'p0', move: 'slash', react: 'knockback', dt: 1.3, power: 2 }, { by: 'k', to: 'p1', move: 'punch', react: 'stagger', dt: 1.2, power: 2 }, { by: 'k', to: 'p2', move: 'slashL', react: 'collapseBack', dt: 1.2, power: 2 }]); },
    deco: (c) => <GlowOrb x={1700} y={520} r={80 + Math.sin(c.t * 3) * 6} color="#fb923c" f={c.f} strength={0.7} /> },
  // ── the question every chamber asks ────────────────────────────────────
  { s: 1085.15, e: 1090.89, set: 'set_temple_ash', cam: push(960, 700, 1.4, 1.7, 5.7), tr: { kind: 'cut' }, tint: { color: '#10162a', opacity: 0.4 },
    actors: [K('k', 'norse', 960, { face: 1, hidden: false })],
    act: (c) => { c.pose('k', 0, { head: 6, lean: 6 }, { expr: { brow: 'furrowed', mouth: 'stoic' } }); c.pose('k', 3.0, { head: -4, lean: 2 }, { dur: 1.2 }); },
    deco: (c) => <GhostHands x={960} y={1000} t={c.t} n={9} />,
    fx: [{ t: 0.6, kind: 'hud', e: 5, x: 70, y: 90, title: 'Did you truly change?', sub: 'Valhalla asks', accent: '#c4b5fd', w: 560 }] },
  // ── the final doors; the throne room of Olympus ────────────────────────
  { s: 1090.89, e: 1095.7, set: 'set_olympus', cam: [{ t: 0, x: 700, y: 700, z: 1.1 }, { t: 4.8, x: 1200, y: 640, z: 1.25, e: 'io' }], tr: { kind: 'cut' }, tint: gold,
    actors: [K('k', 'norse', 260, { y: 1000 })],
    act: (c) => { c.walk('k', 0.2, 1100, 4.2); },
    deco: (c) => <Stairs x={1500} y={1000} steps={7} w={120} h={42} /> },
  // ── younger self on the high seat of Ares ──────────────────────────────
  { s: 1095.7, e: 1103.71, set: 'set_olympus', cam: [{ t: 0, x: 960, y: 700, z: 1.2 }, { t: 8, x: 1300, y: 700, z: 1.5, e: 'io' }], tr: { kind: 'cut' }, tint: { color: '#2a0f06', opacity: 0.3 },
    actors: [K('y', 'greek', 1700, { s: 1.55, face: -1, y: 760, weapon: 'blades_of_chaos' }), K('k', 'norse', 520, { face: 1 })],
    act: (c) => { c.pose('y', 0, POSES.throne, { expr: { brow: 'furrowed', mouth: 'snarl' } }); c.walk('k', 0.4, 1100, 5.0); },
    deco: () => <Throne x={1700} y={1000} s={1.2} glow={0.5} /> },
  { s: 1103.71, e: 1111.02, set: 'set_olympus', cam: push(1300, 700, 1.7, 1.95, 7.3), tr: { kind: 'cut' }, tint: { color: '#2a0f06', opacity: 0.3 },
    actors: [K('y', 'greek', 1700, { s: 1.55, face: -1, y: 760, weapon: 'blades_of_chaos' }), K('k', 'norse', 1000, { face: 1 })],
    act: (c) => { c.pose('y', 0, POSES.throne, { expr: { brow: 'furrowed', mouth: 'snarl' } }); c.stand('k', 0, { stance: 'rest', expr: { brow: 'furrowed', mouth: 'stoic' } }); c.pose('k', 4.4, { head: 4 }, { dur: 1.0, expr: { brow: 'worried', mouth: 'stoic' } }); },
    deco: () => <Throne x={1700} y={1000} s={1.2} glow={0.5} /> },
  // ── for the first time, he does not hate him ───────────────────────────
  { s: 1111.02, e: 1119.88, set: 'set_olympus', cam: [{ t: 0, x: 1300, y: 700, z: 1.5 }, { t: 8.8, x: 1200, y: 700, z: 1.3, e: 'io' }], tr: { kind: 'cut' }, tint: gold,
    actors: [K('y', 'greek', 1700, { s: 1.55, face: -1, y: 760 }), K('k', 'norse', 1000, { face: 1 })],
    act: (c) => { c.pose('y', 0, POSES.throne, { expr: { brow: 'furrowed', mouth: 'snarl' } }); c.pose('k', 0, { head: 4 }, { expr: { brow: 'worried', mouth: 'stoic' } }); c.pose('k', 5.4, { rU: 20, rF: 50, head: 0 }, { dur: 1.2, expr: { brow: 'neutral', mouth: 'smile' } }); },
    deco: () => <Throne x={1700} y={1000} s={1.2} glow={0.4} /> },
  // ── sits beside the throne and speaks to himself ───────────────────────
  { s: 1119.88, e: 1130.59, set: 'set_olympus', cam: [{ t: 0, x: 1300, y: 720, z: 1.4 }, { t: 10.7, x: 1400, y: 720, z: 1.6, e: 'io' }], tr: { kind: 'cut' }, tint: gold,
    actors: [K('y', 'greek', 1760, { s: 1.55, face: -1, y: 760 }), K('k', 'norse', 1280, { face: 1 })],
    act: (c) => { c.pose('y', 0, POSES.throne, { expr: { brow: 'furrowed', mouth: 'snarl' } }); c.walk('k', 0, 1360, 1.2); c.pose('k', 1.6, POSES.sit, { dur: 1.0, face: -1 }); c.pose('k', 4.6, { ...POSES.sit, rU: 60, rF: 100 }, { dur: 0.8, expr: { brow: 'neutral', mouth: 'talk' } }); c.pose('k', 8.0, { ...POSES.sit, rU: 20, rF: 60, head: 8 }, { dur: 1.0 }); },
    deco: () => <Throne x={1760} y={1000} s={1.2} glow={0.4} /> },
  // ── he chose to give Hope back; he chose restraint ─────────────────────
  { s: 1130.59, e: 1142.8, set: 'set_olympus', cam: [{ t: 0, x: 1400, y: 720, z: 1.6 }, { t: 12.2, x: 1500, y: 700, z: 1.45, e: 'io' }], tr: { kind: 'cut' }, tint: gold,
    actors: [K('y', 'greek', 1760, { s: 1.55, face: -1, y: 760, alpha: [8.6, 12.2, 1, 0] }), K('k', 'norse', 1280, { face: -1 })],
    act: (c) => { c.pose('y', 0, POSES.throne, { expr: { brow: 'furrowed', mouth: 'snarl' } }); c.pose('y', 8.6, { ...POSES.throne }, { expr: { brow: 'neutral', mouth: 'stoic' } }); c.pose('k', 0, POSES.sit, { expr: { brow: 'neutral', mouth: 'talk' } }); c.pose('k', 5.0, { ...POSES.sit, rU: 70, rF: 100 }, { dur: 0.8 }); c.pose('k', 9.0, { ...POSES.sit, rU: 20, rF: 60 }, { dur: 1.0, expr: { brow: 'neutral', mouth: 'smile' } }); },
    deco: (c) => (<g><Throne x={1760} y={1000} s={1.2} glow={0.4} /><HopeRain t={c.t} t0={4.0} strength={0.5} /></g>) },
  // ── the younger shadow fades into golden dust ──────────────────────────
  { s: 1142.8, e: 1145.1, set: 'set_olympus', cam: push(1500, 700, 1.5, 1.7, 2.3), tr: { kind: 'cut' }, tint: gold,
    actors: [K('y', 'greek', 1760, { s: 1.55, face: -1, y: 760, alpha: [0, 2.0, 0.9, 0] }), K('k', 'norse', 1280, { face: -1 })],
    act: (c) => { c.pose('y', 0, POSES.throne); c.pose('k', 0, POSES.sit, { expr: { brow: 'neutral', mouth: 'smile' } }); },
    deco: (c) => (<g><Throne x={1760} y={1000} s={1.2} glow={0.3} />{Array.from({ length: 60 }).map((_, i) => { const p = Math.max(0, c.t - rand(i) * 0.6); return <circle key={i} cx={1760 + (rand(i + 2) - 0.5) * 160 + p * 40} cy={820 - p * (60 + rand(i + 5) * 120)} r={3 + rand(i + 7) * 4} fill="#fbbf24" opacity={Math.max(0, 0.9 - p * 0.4)} />; })}</g>),
    fx: [{ t: 0.1, kind: 'sfx', id: 'magic_swell', gain: -3 }, { t: 0.1, kind: 'flash', color: '#fde68a', power: 1.2 }] },
  // ── back out into the crisp Norse sunlight ─────────────────────────────
  { s: 1145.1, e: 1149.5, set: 'set_asgard_valhalla', cam: [{ t: 0, x: 800, y: 680, z: 1.1 }, { t: 4.4, x: 1100, y: 680, z: 1.2, e: 'io' }], tr: { kind: 'whip', dir: 1 }, tint: { color: '#fcd9a0', opacity: 0.14 },
    actors: [K('k', 'norse', 260, { weapon: 'leviathan_axe' }), N('f', 'freya', 1500, { face: -1 }), N('a', 'atreus_teen', 1700, { face: -1 })],
    act: (c) => { c.walk('k', 0, 1100, 4.0); c.pose('f', 2.4, { rU: 70, rF: 110 }, { dur: 0.6, expr: { brow: 'neutral', mouth: 'smile' } }); } },
  // ── no longer running from Sparta, no longer hiding from Greece ─────────
  { s: 1149.5, e: 1154.08, set: 'set_asgard_valhalla', cam: push(1000, 700, 1.4, 1.65, 4.6), tr: { kind: 'cut' }, tint: { color: '#fcd9a0', opacity: 0.14 },
    actors: [K('k', 'norse', 900, { face: 1 })],
    act: (c) => { c.stand('k', 0, { stance: 'rest', still: true, expr: { brow: 'neutral', mouth: 'stoic' } }); c.pose('k', 2.0, { head: -4, lean: 2 }, { dur: 1.0 }); } },
  // ── the scars and the tattoo, proof of everything he survived ──────────
  { s: 1154.08, e: 1161.01, set: 'set_asgard_valhalla', cam: [{ t: 0, x: 960, y: 330, z: 2.6 }, { t: 7, x: 960, y: 330, z: 2.9, e: 'lin' }], tr: { kind: 'cut' }, tint: { color: '#fcd9a0', opacity: 0.12 },
    actors: [K('k', 'norse', 960, { face: 1 })],
    act: (c) => { c.stand('k', 0, { stance: 'rest', expr: { brow: 'neutral', mouth: 'stoic' } }); c.pose('k', 3.0, { head: 4 }, { dur: 1.2, expr: { brow: 'neutral', mouth: 'smile' } }); } },
  // ── every step across the frozen lakes, every quiet lesson ─────────────
  { s: 1161.01, e: 1166.55, set: 'set_midgard_cabin', hideGroundProps: false, cam: [{ t: 0, x: 900, y: 700, z: 1.1 }, { t: 5.5, x: 1500, y: 700, z: 1.15, e: 'io' }], tr: { kind: 'dip', half: 8 }, tint: { color: '#fcd9a0', opacity: 0.1 },
    actors: [K('k', 'norse', 400, { weapon: 'leviathan_axe' }), N('a', 'atreus_boy', 220, { face: 1 })],
    act: (c) => { c.walk('k', 0, 1700, 5.4); c.walk('a', 0.2, 1500, 5.4); } },
  // ── he steps forward to take his seat: the God of Hope ──────────────────
  { s: 1166.55, e: 1174.93, set: 'set_olympus', hideGroundProps: true, cam: [{ t: 0, x: 960, y: 640, z: 1.9 }, { t: 8.4, x: 960, y: 560, z: 1.0, e: 'io' }], tr: { kind: 'cut' }, tint: gold,
    actors: [K('k', 'norse', 960, { face: 1, y: 1000 })],
    act: (c) => { c.stand('k', 0, { stance: 'rest', expr: { brow: 'neutral', mouth: 'stoic' } }); c.pose('k', 3.0, { head: -6, lean: 0 }, { dur: 1.5, expr: { brow: 'neutral', mouth: 'smile' } }); },
    deco: (c) => (<g><Throne x={1500} y={1000} s={1.1} glow={interpolate(c.t, [0, 8], [0.2, 0.9], clamp)} /><HopeRain t={c.t} t0={2.0} strength={0.8} /></g>),
    fx: [{ t: 5.8, kind: 'hud', e: 8.4, x: 480, y: 460, title: 'GOD OF HOPE', sub: '', accent: '#fde68a', w: 960 }] },
];
