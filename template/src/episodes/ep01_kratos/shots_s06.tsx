// SECTION 06 · Ghosts in the Snow (666 – 785.8 s)
import React from 'react';
import { interpolate } from 'remotion';
import { clamp } from '../../theme';
import { POSES } from '../../moves';
import { FlameCluster } from '../../live';
import { LightPool, SoftShadow } from '../../look';
import { PineTree } from '../../scenery';
import type { ShotDef } from './direct';
import { K, N, push, glide, exchange } from './shotlib';
import { Campfire, WoodRoom } from './props';

/** A snowy pine that stands until fallT, then topples. Yellow handprints mark the trunk. */
const Tree: React.FC<{ x: number; y: number; h: number; t: number; fallT: number; dir?: 1 | -1; hands?: boolean }> = ({ x, y, h, t, fallT, dir = 1, hands = true }) => {
  const p = interpolate(t, [fallT, fallT + 0.8], [0, 1], clamp);
  const a = dir * 84 * p * p;
  return (
    <g transform={`translate(${x},${y}) rotate(${a})`}>
      <PineTree x={0} y={0} h={h} color="#2f5a4a" shade="#1d3a30" snow="#f1f5f9" />
      {hands && <g transform={`translate(0,${-h * 0.1})`}><path d="M -10 -30 l 6 -18 l 6 4 l 6 -4 l 6 18 z" fill="#fbbf24" stroke="#92400e" strokeWidth={2} /></g>}
    </g>
  );
};
const Pyre: React.FC<{ x: number; y: number; f: number; lit: number }> = ({ x, y, f, lit }) => (
  <g transform={`translate(${x},${y})`}>
    <SoftShadow y={6} rx={200} ry={18} opacity={0.4} />
    {[-110, -55, 0, 55, 110].map((lx, i) => <rect key={i} x={lx - 90} y={-26 - (i % 2) * 22} width={180} height={26} rx={11} fill={i % 2 ? '#5a3a24' : '#6a4630'} stroke="#2a1d17" strokeWidth={3} transform={`rotate(${(i - 2) * 6} ${lx} -20)`} />)}
    {lit > 0 && <g opacity={lit}><LightPool x={0} y={-100} r={760} color="#ffb067" strength={0.6} flicker={1} /><FlameCluster x={-60} y={-30} s={1.1 * lit} f={f} /><FlameCluster x={70} y={-30} s={0.95 * lit} f={f + 9} /></g>}
  </g>
);
const flinchBlue = { color: '#0b1d2e', opacity: 0.18 };

export const S06: ShotDef[] = [
  // ── dragging himself across seas and centuries ──────────────────────────
  { s: 666.06, e: 675.62, set: 'set_midgard_cabin', follow: { id: 'k', k: 1, offX: 300 }, cam: [{ t: 0, y: 700, z: 1.2 }, { t: 9.6, y: 660, z: 1.05, e: 'lin' }], tr: { kind: 'dip', half: 10 }, tint: flinchBlue,
    actors: [K('k', 'greek', 300)],
    act: (c) => { c.pose('k', 0, { ...POSES.crawl }, { x: 300, to: 760, dur: 4.4, ease: 'lin', expr: { brow: 'worried', mouth: 'frown' } }); c.react('k', 4.6, 'getUp'); c.pose('k', 5.6, POSES.walkTired); c.walk('k', 5.6, 2200, 4.0); } },
  // ── the beard grows in; burned forearms wrapped in linen ────────────────
  { s: 675.62, e: 679.16, set: 'set_midgard_cabin', cam: push(960, 740, 2.0, 2.3, 3.5), tr: { kind: 'cut' }, tint: flinchBlue, hideGroundProps: true,
    actors: [K('g', 'greek', 960, { alpha: [0.1, 1.2, 1, 0], headTurn: [0, 3, 0.1, -0.1] }), K('k', 'norse', 960, { alpha: [0.1, 1.2, 0, 1], headTurn: [0, 3, 0.1, -0.1] })],
    act: (c) => { c.stand('g', 0, { still: true }); c.stand('k', 0, { still: true }); c.pose('k', 1.4, { rU: 56, rF: 120, lU: 44, lF: 108 }, { dur: 0.9 }); } },
  // ── burying the Blades of Chaos beneath the floorboards ─────────────────
  { s: 679.16, e: 686.9, set: 'set_midgard_cabin', cam: push(900, 760, 1.2, 1.7, 7.7), tr: { kind: 'cut' }, hideGroundProps: true,
    actors: [K('k', 'norse', 900, { weapon: 'blades_of_chaos' })],
    act: (c) => { c.pose('k', 0, POSES.kneelBow, { expr: { brow: 'worried', mouth: 'frown' } }); c.pose('k', 3.4, { ...POSES.kneelBow, rU: 70, rF: 100, lU: 66, lF: 96 }, { dur: 0.8 }); c.pose('k', 4.6, { ...POSES.kneelBow, rU: 30, rF: 40 }, { dur: 0.8 }); },
    deco: (c) => (<g><WoodRoom f={c.f} /><rect x={760} y={934 - interpolate(c.t, [2.6, 3.2, 5.0, 5.8], [0, 40, 40, 0], clamp)} width={320} height={30} fill="#7a5235" stroke="#2a1d17" strokeWidth={3} /></g>),
    fx: [{ t: 5.8, kind: 'dust', x: 920, y: 965, n: 5 }, { t: 5.8, kind: 'sfx', id: 'wood_knock', gain: -8 }] },
  // ── Faye teaches him to breathe before striking; the Leviathan Axe ───────
  { s: 686.9, e: 697.72, set: 'set_midgard_cabin', cam: [{ t: 0, x: 960, y: 660, z: 1.1 }, { t: 10.8, x: 1000, y: 650, z: 1.3, e: 'lin' }], tr: { kind: 'whip', dir: 1 }, tint: flinchBlue,
    actors: [K('k', 'norse', 700, { vis: [0, 7.1] }), K('k2', 'norse', 700, { weapon: 'leviathan_axe', vis: [7.1, 99] }), N('f', 'faye', 1300, { face: -1, weapon: 'leviathan_axe', vis: [0, 6.6] }), N('f2', 'faye', 1300, { face: -1, weapon: 'none', vis: [6.6, 99] })],
    act: (c) => {
      c.pose('k', 0, POSES.guardUp); c.strike('k', null, 0.8, 'punch', null, { power: 2, style: 'blunt' }); c.strike('k', null, 2.4, 'haymaker', null, { power: 3, style: 'blunt' });
      c.pose('f', 3.8, { rU: 90, rF: 100, wr: 10 }, { dur: 0.6, expr: { brow: 'neutral', mouth: 'smile' } }); c.pose('k', 4.6, POSES.guardUp, { dur: 0.8, expr: { brow: 'neutral', mouth: 'stoic' } });
      c.stand('k2', 7.1, { stance: 'guard' }); c.strike('k2', null, 8.0, 'slash', null, { power: 2, style: 'blunt', sfx: 'wood_knock' }); c.stand('f2', 6.6, { stance: 'rest' });
    },
    deco: () => <rect x={1110} y={760} width={50} height={240} fill="#7a5235" stroke="#2a1d17" strokeWidth={4} /> },
  // ── raising a quiet, observant boy ─────────────────────────────────────
  { s: 697.72, e: 701.68, set: 'set_midgard_cabin', follow: { id: 'k', k: 1, offX: 340 }, cam: [{ t: 0, y: 700, z: 1.2 }], tr: { kind: 'cut' }, tint: flinchBlue,
    actors: [K('k', 'norse', 300, { weapon: 'leviathan_axe' }), N('a', 'atreus_boy', 100, { weapon: 'none' }), N('f', 'faye', 560, { z: 2 })],
    act: (c) => { c.walk('k', 0, 1700, 4.0); c.walk('a', 0, 1480, 4.0); c.walk('f', 0, 1900, 4.0); } },
  // ── Atreus reaches for his father; clipped, stony commands ──────────────
  { s: 701.68, e: 710.3, set: 'set_midgard_cabin', cam: push(960, 700, 1.15, 1.45, 8.6), tr: { kind: 'cut' }, tint: flinchBlue,
    actors: [K('k', 'norse', 1280, { face: -1 }), N('a', 'atreus_boy', 560, { face: 1 })],
    act: (c) => { c.walk('a', 0.4, 880, 2.0); c.pose('a', 2.6, { rU: 70, rF: 110 }, { dur: 0.5, expr: { brow: 'worried', mouth: 'smile' } }); c.pose('k', 3.4, { rU: 98, rF: 100, lean: 4 }, { dur: 0.4, expr: { brow: 'furrowed', mouth: 'stoic' } }); c.pose('a', 4.4, POSES.bow, { dur: 0.8, expr: { brow: 'worried', mouth: 'frown' } }); c.walk('a', 6.2, 420, 2.2, { face: -1 }); } },
  // ── flinching at fire: the distance he keeps ───────────────────────────
  { s: 710.3, e: 716.4, set: 'set_midgard_cabin', cam: push(960, 700, 1.3, 1.5, 6.1), tr: { kind: 'cut' }, tint: flinchBlue,
    actors: [K('k', 'norse', 1000, { face: 1 }), N('a', 'atreus_boy', 520, { face: 1 })],
    act: (c) => { c.pose('k', 0, POSES.guardUp); c.react('k', 0.6, 'flinch'); c.pose('a', 0, POSES.bow); c.pose('a', 3.4, { rU: 70, rF: 90 }, { dur: 0.6 }); },
    deco: (c) => <Campfire x={1380} y={1000} f={c.f} s={1.0} />,
    fx: [{ t: 0.6, kind: 'flash', color: '#ffb067', power: 0.8 }] },
  // ── Faye dies ─────────────────────────────────────────────────────────
  { s: 716.4, e: 718.25, set: 'set_midgard_cabin', cam: push(960, 760, 1.4, 1.6, 1.9), tr: { kind: 'dip', half: 6 }, tint: { color: '#0b1d2e', opacity: 0.3 },
    actors: [N('f', 'faye', 880, { face: 1, s: 1.7 }), K('k', 'norse', 1280, { face: -1 }), N('a', 'atreus_boy', 600, { face: 1 })],
    act: (c) => { c.pose('f', 0, POSES.lying, { tilt: -86, lift: 40 }); c.pose('k', 0, POSES.kneelBow); c.pose('a', 0, POSES.kneelBow); },
    fx: [{ t: 0.3, kind: 'badge', x: 1180, y: 600, badge: 'sweat' }] },
  // ── chopping the marked trees for her funeral pyre ──────────────────────
  { s: 718.25, e: 727.3, set: 'set_midgard_cabin', cam: [{ t: 0, x: 960, y: 660, z: 1.1 }, { t: 9.0, x: 1150, y: 660, z: 1.25, e: 'lin' }], tr: { kind: 'cut' }, tint: flinchBlue,
    actors: [K('k', 'norse', 500, { weapon: 'leviathan_axe' })],
    act: (c) => { c.stand('k', 0, { stance: 'guard' }); c.strike('k', null, 0.3, 'slash', null, { power: 3, style: 'blade', sfx: 'wood_knock' }); c.walk('k', 2.0, 800, 0.7); c.strike('k', null, 2.9, 'slashLow', null, { power: 3, style: 'blade' }); c.walk('k', 4.4, 1120, 0.8); c.strike('k', null, 5.4, 'slash', null, { power: 3, style: 'blade', sfx: 'wood_knock' }); c.walk('k', 7.0, 1400, 0.8); c.strike('k', null, 7.8, 'slash', null, { power: 3, style: 'blade' }); },
    deco: (c) => (<g><Tree x={1000} y={1000} h={420} t={c.t} fallT={0.3 + 0.45} dir={1} /><Tree x={1320} y={1000} h={440} t={c.t} fallT={2.9 + 0.4} dir={1} /><Tree x={1640} y={1000} h={430} t={c.t} fallT={5.4 + 0.45} dir={1} /><Tree x={1900} y={1000} h={450} t={c.t} fallT={7.8 + 0.4} dir={1} /></g>),
    fx: [{ t: 0.75, kind: 'dust', x: 1040, y: 1000, n: 7 }, { t: 3.3, kind: 'dust', x: 1360, y: 1000, n: 7 }, { t: 5.85, kind: 'dust', x: 1680, y: 1000, n: 7 }, { t: 8.2, kind: 'dust', x: 1940, y: 1000, n: 7 }] },
  // ── Faye's yellow handprints: a final protection spell ──────────────────
  { s: 727.3, e: 736.3, set: 'set_midgard_cabin', cam: [{ t: 0, x: 1000, y: 700, z: 1.5 }, { t: 9, x: 1100, y: 740, z: 1.2, e: 'io' }], tr: { kind: 'cut' }, tint: flinchBlue,
    actors: [K('k', 'norse', 640, { weapon: 'none' }), N('a', 'atreus_boy', 520), N('f', 'faye', 1300, { face: -1, s: 1.7 })],
    act: (c) => { c.pose('k', 0, POSES.grief); c.pose('f', 0, POSES.lying, { tilt: -86, lift: 40 }); c.walk('k', 3.6, 1000, 1.8); c.walk('a', 3.6, 880, 1.8); c.pose('k', 6.0, { ...POSES.carry, lean: 6 }, { dur: 0.6 }); },
    deco: (c) => <g>{[760, 1180, 1560].map((x, i) => <Tree key={i} x={x} y={1000} h={420} t={c.t} fallT={99} />)}<Pyre x={1440} y={1000} f={c.f} lit={interpolate(c.t, [6.8, 8.0], [0, 1], clamp)} /></g> },
  // ── her wish: carry her ashes to the highest peak ───────────────────────
  { s: 736.3, e: 741.83, set: 'set_midgard_cabin', cam: push(940, 740, 1.3, 1.6, 5.5), tr: { kind: 'dip', half: 8 }, tint: flinchBlue,
    actors: [K('k', 'norse', 900, { face: 1 }), N('a', 'atreus_boy', 1250, { face: -1 })],
    act: (c) => { c.pose('k', 0, POSES.kneelBow); c.pose('a', 0, POSES.bow, { expr: { brow: 'worried', mouth: 'frown' } }); c.pose('k', 3.0, { ...POSES.kneel, rU: 90, rF: 110 }, { dur: 0.8 }); c.pose('a', 3.4, { rU: 80, rF: 110 }, { dur: 0.8, expr: { brow: 'neutral', mouth: 'stoic' } }); },
    deco: (c) => <Pyre x={1100} y={1000} f={c.f} lit={0.35} /> },
  // ── a knock on the door ─────────────────────────────────────────────────
  { s: 741.83, e: 751.41, set: 'set_midgard_cabin', cam: [{ t: 0, x: 900, y: 700, z: 1.2 }, { t: 9.6, x: 1100, y: 700, z: 1.2, e: 'lin' }], tr: { kind: 'cut' }, tint: flinchBlue,
    actors: [K('k', 'norse', 640, { face: -1, weapon: 'leviathan_axe' }), N('b', 'baldur', 2000, { face: -1 })],
    act: (c) => { c.pose('k', 0, POSES.guardUp); c.pose('k', 0.4, { head: 10 }, { dur: 0.4 }); c.walk('b', 2.0, 1280, 3.6); c.pose('b', 5.8, { rU: 96, rF: 100, lU: -96, lF: -100 }, { dur: 0.6, expr: { brow: 'arched', mouth: 'smile' } }); c.stand('k', 0.8, { stance: 'rest', pose: { head: 8 } }); },
    fx: [{ t: 0.1, kind: 'flash', color: '#bfe8ff', power: 1 }, { t: 0.1, kind: 'sfx', id: 'wood_knock', gain: -4 }, { t: 0.7, kind: 'sfx', id: 'wood_knock', gain: -4 }] },
  // ── "leave." He punches Kratos over the roof of his own house ────────────
  { s: 751.41, e: 756.53, set: 'set_midgard_cabin', cam: [{ t: 0, x: 960, y: 640, z: 1.1 }, { t: 1.4, x: 960, y: 640, z: 1.1 }, { t: 2.6, x: 1500, y: 360, z: 1.0, e: 'io' }, { t: 5.1, x: 1700, y: 700, z: 1.1, e: 'io' }], tr: { kind: 'cut' }, tint: flinchBlue,
    actors: [K('k', 'norse', 700, { face: 1, weapon: 'leviathan_axe' }), N('b', 'baldur', 1080, { face: -1 })],
    act: (c) => { c.stand('k', 0, { stance: 'guard' }); c.run('b', 0.15, 880, 0.55, { face: -1 }); c.strike('b', 'k', 0.85, 'haymaker', 'flinch', { power: 3, style: 'blunt', sfx: 'heavy_impact' }); c.pose('k', 1.35, { ...POSES.victory, lean: -18, rU: 110, lU: 90 }, { to: 1300, dur: 0.7, lift: 0, liftTo: 520, ease: 'out', tilt: 0, tiltTo: -60 }); c.pose('k', 2.05, { ...POSES.victory, lean: -18 }, { to: 1900, dur: 0.9, lift: 520, liftTo: 0, ease: 'in', tilt: -60, tiltTo: -150 }); c.react('k', 2.95, 'knockdown', { power: 0.2 }); },
    fx: [{ t: 2.95, kind: 'dust', x: 1900, y: 1000, n: 10 }, { t: 2.95, kind: 'shake', power: 2 }, { t: 1.35, kind: 'crack', x: 960, y: 500 }] },
  // ── the unleashed brawl: ground splits, trees shatter ──────────────────
  { s: 756.53, e: 766.09, set: 'set_midgard_cabin', cam: [{ t: 0, x: 960, y: 660, z: 1.15 }, { t: 9.5, x: 1060, y: 700, z: 1.3, e: 'lin' }], tr: { kind: 'cut' }, tint: flinchBlue,
    actors: [K('k', 'norse', 620, { weapon: 'none' }), N('b', 'baldur', 1300, { face: -1 })],
    act: (c) => { c.stand('k', 0, { stance: 'guard' }); c.stand('b', 0, { stance: 'guard' }); exchange(c, 0.4, [{ by: 'k', to: 'b', move: 'punch', react: 'flinch', dt: 1.3, style: 'blunt', power: 2 }, { by: 'b', to: 'k', move: 'punch', react: 'flinch', dt: 1.3, style: 'blunt', power: 2 }, { by: 'k', to: 'b', move: 'haymaker', react: 'stagger', dt: 1.6, style: 'blunt', power: 3 }, { by: 'b', to: 'k', move: 'haymaker', react: 'stagger', dt: 1.7, style: 'blunt', power: 3 }, { by: 'k', to: 'b', move: 'haymaker', react: 'knockback', dt: 1.6, style: 'blunt', power: 3 }]); c.walk('k', 3.2, 700, 0.5); c.walk('b', 2.9, 1250, 0.4); c.walk('k', 6.8, 860, 0.5); c.walk('b', 7.3, 1380, 0.5); },
    deco: (c) => <g><Tree x={300} y={1000} h={430} t={c.t} fallT={2.2} dir={-1} hands={false} /><Tree x={1700} y={1000} h={430} t={c.t} fallT={5.0} dir={1} hands={false} /></g>,
    fx: [{ t: 1.8, kind: 'crack', x: 960, y: 1000 }, { t: 4.6, kind: 'crack', x: 1000, y: 1010 }, { t: 7.0, kind: 'ring', x: 960, y: 1000, r: 600, squash: 0.28, color: '#e2e8f0' }] },
  // ── tossed into a chasm, Baldur climbs out laughing ─────────────────────
  { s: 766.09, e: 773.09, set: 'set_midgard_cabin', cam: push(960, 700, 1.15, 1.35, 7.0), tr: { kind: 'cut' }, tint: flinchBlue,
    actors: [K('k', 'norse', 560, { face: 1 }), N('b', 'baldur', 1300, { face: -1, vis: [1.6, 99] })],
    act: (c) => { c.pose('k', 0, POSES.wounded, { expr: { brow: 'furrowed', mouth: 'frown' } }); c.pose('b', 1.6, { rU: 100, rF: 130, lU: 80, lF: 110 }, { lift: -500, liftTo: 0, dur: 2.4, ease: 'out', expr: { brow: 'arched', mouth: 'smile' } }); c.stand('b', 4.0, { expr: { brow: 'arched', mouth: 'smile' } }); },
    deco: () => <path d="M 1050 1000 L 1550 1000 L 1480 1100 L 1100 1100 Z" fill="#0a0c14" stroke="#2a1d17" strokeWidth={4} /> },
  // ── crawling home bleeding and exhausted ───────────────────────────────
  { s: 773.09, e: 780.45, set: 'set_midgard_cabin', cam: [{ t: 0, x: 700, y: 720, z: 1.3 }, { t: 7.3, x: 1300, y: 700, z: 1.2, e: 'io' }], tr: { kind: 'dip', half: 8 }, tint: flinchBlue,
    actors: [K('k', 'norse', 400, { face: 1 })],
    act: (c) => { c.pose('k', 0, POSES.crawl, { x: 400, to: 1260, dur: 7.0, ease: 'io', expr: { brow: 'worried', mouth: 'gasp' } }); } },
  // ── no choice but to walk out into a world of Norse gods ───────────────
  { s: 780.45, e: 785.76, set: 'set_midgard_cabin', follow: { id: 'k', k: 1, offX: 340 }, cam: [{ t: 0, y: 700, z: 1.2 }, { t: 5.3, y: 680, z: 0.95, e: 'io' }], tr: { kind: 'cut' }, tint: flinchBlue,
    actors: [K('k', 'norse', 1200, { weapon: 'leviathan_axe' }), N('a', 'atreus_boy', 980, { face: 1 })],
    act: (c) => { c.pose('k', 0, POSES.wounded); c.react('k', 0.4, 'getUp', { power: 0.3 }); c.stand('k', 1.2); c.walk('k', 1.8, 2400, 3.5); c.walk('a', 2.0, 2100, 3.4); } },
];
