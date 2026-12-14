// SECTION 03 · Ten Years a Slave, One Night a God (273.69 – 406 s)
import React from 'react';
import { interpolate } from 'remotion';
import { clamp } from '../../theme';
import { POSES } from '../../moves';
import { Walker, BurningHouse, BackgroundCrowd } from '../../live';
import { LightPool } from '../../look';
import type { ShotDef } from './direct';
import { K, N, push, glide, exchange } from './shotlib';
import { Campfire, PandoraBox, Throne, CliffEdge, GlowOrb } from './props';
import { ShipDeck, HydraHead, SpinBlade, ThrownPillar, ChainLine, GhostHands, Stairs } from './props2';

const night = (o = 0.42) => <rect x={-800} y={-400} width={3600} height={2000} fill="#0a0c1c" opacity={o} />;

export const S03: ShotDef[] = [
  // ── the nightmares never soften ────────────────────────────────────────
  { s: 273.69, e: 282.86, set: 'set_asgard_valhalla', cam: push(900, 700, 1.1, 1.35, 9.2), tr: { kind: 'dip', half: 10 }, tint: { color: '#0a0c1c', opacity: 0.45 },
    actors: [K('k', 'greek', 800), N('cal', 'calliope', 1300, { face: -1, alpha: [3.0, 4.0, 0, 0.5] })],
    act: (c) => {
      c.pose('k', 0, POSES.lying, { tilt: -86, lift: 32, expr: { brow: 'worried', mouth: 'frown' } });
      c.react('k', 3.4, 'getUp'); c.pose('k', 5.2, POSES.sitSlump, { dur: 0.8, expr: { brow: 'worried', mouth: 'frown' } });
      c.pose('cal', 3.0, { rU: 100, rF: 110 }, { dur: 0.6, expr: { brow: 'worried', mouth: 'gasp' } });
    },
    fx: [{ t: 3.0, kind: 'flash', color: '#fca5a5', power: 1 }, { t: 3.0, kind: 'chroma', power: 1 }],
    deco: (c) => (<g><ShipDeck y={960} t={c.t} /><Campfire x={1080} y={968} f={c.f} s={0.9} /></g>) },
  // ── Lysandra's cold fingers slipping from his wrist ─────────────────────
  { s: 282.86, e: 291.22, set: 'set_asgard_valhalla', cam: push(900, 720, 1.3, 1.5, 8.4), tr: { kind: 'cut' }, tint: { color: '#0a0c1c', opacity: 0.4 },
    actors: [K('k', 'greek', 880, { weapon: 'blades_of_chaos' }), N('l', 'lysandra', 560, { face: 1, alpha: [0, 1.0, 0, 0.55] })],
    act: (c) => {
      c.pose('k', 0, POSES.sitSlump); c.pose('l', 0, POSES.kneel, { expr: { brow: 'worried', mouth: 'frown' } });
      c.pose('l', 1.6, { ...POSES.kneel, rU: 90, rF: 100 }, { dur: 0.7 });
      c.pose('l', 3.2, { ...POSES.kneel, rU: 30, rF: 30 }, { dur: 1.0 });
      c.react('k', 4.2, 'getUp'); c.walk('k', 6.2, 1600, 2.0, { face: 1 });
    },
    fx: [{ t: 3.4, kind: 'flash', color: '#e2e8f0', power: 1 }],
    deco: (c) => <ShipDeck y={960} t={c.t} /> },
  // ── impossible labours: the Hydra, the undead legions of Athens ─────────
  { s: 291.22, e: 292.65, set: 'set_asgard_valhalla', cam: [{ t: 0, x: 960, y: 640, z: 1.2 }], tr: { kind: 'cut' }, tint: { color: '#0a1424', opacity: 0.35 },
    actors: [K('k', 'greek', 540, { weapon: 'blades_of_chaos' })],
    act: (c) => { c.stand('k', 0, { stance: 'guard' }); c.strike('k', null, 0.15, 'slash', null, { power: 3, style: 'blade' }); },
    fx: [{ t: 0.45, kind: 'shake', power: 2 }, { t: 0.45, kind: 'sfx', id: 'flesh_slash', gain: -6 }],
    deco: (c) => <g><ShipDeck y={960} t={c.t} /><HydraHead x={1250} y={560} s={1.5} t={c.t} lungeT={0.0} hitT={0.5} face={-1} /></g> },
  { s: 292.65, e: 294.85, set: 'set_temple_ash', cam: [{ t: 0, x: 960, y: 640, z: 1.2 }], tr: { kind: 'cut' },
    actors: [K('k', 'greek', 960, { weapon: 'blades_of_chaos' }), ...[0, 1, 2, 3].map((i) => N(`u${i}`, 'hoplite', i % 2 ? 1500 + i * 70 : 400 - i * 60, { face: i % 2 ? -1 : 1, seed: i + 1, filter: 'grayscale(1) brightness(1.25)' }))],
    act: (c) => { c.stand('k', 0, { stance: 'guard' }); c.strike('k', 'u0', 0.2, 'slashL', 'knockdown', { power: 2 }); c.strike('k', 'u1', 0.9, 'slash', 'knockback', { power: 2 }); c.strike('k', 'u2', 1.6, 'slashL', 'knockdown', { power: 2 }); },
    deco: (c) => <BurningHouse frame={c.f} x={300} y={940} s={0.8} burn={1} seed={5} /> },
  // ── Athena's promise ───────────────────────────────────────────────────
  { s: 294.85, e: 305.49, set: 'set_asgard_valhalla', cam: push(880, 720, 1.2, 1.45, 10.6), tr: { kind: 'cut' }, tint: { color: '#0a1424', opacity: 0.3 },
    actors: [K('k', 'greek', 880), N('t', 'athena_spectral', 1280, { face: -1, alpha: [0.4, 1.4, 0, 0.9] })],
    act: (c) => {
      c.pose('k', 0, POSES.kneelBow, { expr: { brow: 'worried', mouth: 'frown' } }); c.pose('t', 1.4, { rU: 60, rF: 110 }, { dur: 0.7 });
      c.pose('t', 5.0, { rU: 90, rF: 100, lean: 6 }, { dur: 0.7 }); c.pose('k', 7.2, POSES.reachUp, { dur: 0.9, expr: { brow: 'worried', mouth: 'gasp' } });
    },
    deco: (c) => <ShipDeck y={960} t={c.t} /> },
  // ── the Desert of Lost Souls ───────────────────────────────────────────
  { s: 305.49, e: 308.59, set: 'set_sparta', follow: { id: 'k', k: 1, offX: 320 }, cam: [{ t: 0, y: 680, z: 1.15 }], tr: { kind: 'whip', dir: 1 }, tint: { color: '#c28a2a', opacity: 0.28 },
    actors: [K('k', 'greek', 300, { weapon: 'blades_of_chaos' })], act: (c) => { c.walk('k', 0, 1800, 3.1); },
    deco: (c) => <BackgroundCrowd frame={c.f} y={1000} count={6} depth={0.7} kind="walk" color="#3a2a1a" haze="#c28a2a" seed={2} direction={-1} /> },
  // ── up the chained back of Cronos ──────────────────────────────────────
  { s: 308.59, e: 310.63, set: 'set_olympus', cam: [{ t: 0, x: 960, y: 800, z: 1.1 }, { t: 2.0, x: 960, y: 300, z: 1.1, e: 'io' }], tr: { kind: 'cut' },
    actors: [K('k', 'greek', 960, { weapon: 'blades_of_chaos' })], act: (c) => { c.pose('k', 0, POSES.victory, { lift: 0, liftTo: 900, dur: 2.0, ease: 'lin' }); },
    deco: (c) => <g><ChainLine x={940} y0={-200} y1={1100} t={c.t} /><ChainLine x={990} y0={-200} y1={1100} t={c.t + 1} /></g> },
  // ── Pandora's Temple traps ─────────────────────────────────────────────
  { s: 310.63, e: 312.7, set: 'set_temple_ash', cam: push(960, 660, 1.1, 1.25, 2.1), tr: { kind: 'cut' },
    actors: [K('k', 'greek', 260, { weapon: 'blades_of_chaos' })], act: (c) => { c.run('k', 0, 1700, 2.0); },
    deco: (c) => <g>{[560, 920, 1280].map((x, i) => <SpinBlade key={i} x={x} y={880 + (i % 2) * 60} t={c.t + i} />)}</g> },
  // ── hauling stone blocks; Ares hurls a pillar from miles away ───────────
  { s: 312.7, e: 319.92, set: 'set_temple_ash', cam: [{ t: 0, x: 900, y: 660, z: 1.15 }, { t: 7.2, x: 1100, y: 680, z: 1.4, e: 'in' }], tr: { kind: 'cut' }, tint: { color: '#1a0c0a', opacity: 0.25 },
    actors: [K('k', 'greek', 520, { weapon: 'none' })],
    act: (c) => { c.walk('k', 0, 1000, 4.0); c.stand('k', 4.1); c.react('k', 4.27, 'impaled'); },
    deco: (c) => (<g><rect x={560 + Math.min(c.t, 4.1) * 120} y={750} width={260} height={250} fill="#9a8f86" stroke="#2a1d17" strokeWidth={4} /><ThrownPillar x0={-600} x1={1010} y={800} t={c.t} t0={4.0} t1={4.27} /></g>),
    fx: [{ t: 4.27, kind: 'crack', x: 1000, y: 760 }, { t: 4.27, kind: 'flash', color: '#fff7e0', power: 3 }, { t: 4.27, kind: 'shake', power: 3 }, { t: 4.27, kind: 'sfx', id: 'stone_smash', gain: -3 }, { t: 4.27, kind: 'negative', frames: 2 }] },
  // ── Hades cannot hold him; climbing out of the Underworld ───────────────
  { s: 319.92, e: 327.23, set: 'set_helheim', cam: [{ t: 0, x: 960, y: 800, z: 1.1 }, { t: 7.3, x: 960, y: 200, z: 1.1, e: 'io' }], tr: { kind: 'dip', half: 10 },
    actors: [K('k', 'greek', 960, { weapon: 'blades_of_chaos' })],
    act: (c) => { c.pose('k', 0, POSES.victory, { lift: 0, liftTo: 1200, dur: 7.2, ease: 'io' }); },
    deco: (c) => (<g><ChainLine x={930} y0={-300} y1={1400} t={c.t} /><ChainLine x={995} y0={-300} y1={1400} t={c.t + 1} /><GhostHands x={960} y={1150 - c.t * 40} t={c.t} /><LightPool x={960} y={-100} r={900} color="#fff7e0" strength={interpolate(c.t, [4.5, 7.2], [0, 0.9], clamp)} /></g>),
    fx: [{ t: 4.7, kind: 'flash', color: '#ffffff', power: 2 }] },
  // ── Pandora's Box: the surge, swelling to the size of a Titan ────────────
  { s: 327.23, e: 335.25, set: 'set_temple_ash', cam: [{ t: 0, x: 960, y: 720, z: 1.4 }, { t: 3.6, x: 960, y: 640, z: 1.4 }, { t: 7.9, x: 960, y: 420, z: 0.75, e: 'io' }], tr: { kind: 'cut' },
    actors: [K('k', 'greek', 640, { weapon: 'blades_of_chaos', scaleTo: [2.6, 5.6, 1, 2.6] })],
    act: (c) => { c.stand('k', 0, { stance: 'rest' }); c.pose('k', 0.4, POSES.reach, { dur: 0.6 }); c.pose('k', 2.3, POSES.roar, { dur: 0.5 }); },
    fx: [{ t: 1.8, kind: 'flash', color: '#c4b5fd', power: 3 }, { t: 1.8, kind: 'sfx', id: 'magic_swell', gain: -5 }, { t: 2.6, kind: 'shake', power: 2 }, { t: 3.0, kind: 'ring', x: 900, y: 800, r: 700, color: '#c4b5fd' }, { t: 4.6, kind: 'shake', power: 2 }],
    deco: (c) => <PandoraBox x={1100} y={1000} s={1.5} open={interpolate(c.t, [0.9, 1.8], [0, 1], clamp)} f={c.f} /> },
  // ── Athens: Kratos and Ares blade for blade ─────────────────────────────
  { s: 335.25, e: 339.31, set: 'set_temple_ash', cam: push(960, 640, 1.15, 1.3, 4.1), tr: { kind: 'cut' },
    actors: [K('k', 'greek', 640, { weapon: 'blades_of_chaos' }), N('a', 'ares', 1380, { face: -1, weapon: 'flame_sword' })],
    act: (c) => { c.stand('k', 0, { stance: 'guard' }); c.stand('a', 0, { stance: 'guard' }); exchange(c, 0.2, [{ by: 'k', to: 'a', move: 'slash', react: 'flinch', dt: 1.1, sfx: 'sword_clash' }, { by: 'a', to: 'k', move: 'slash', react: 'flinch', dt: 1.2, sfx: 'sword_clash' }, { by: 'k', to: 'a', move: 'slashL', react: 'stagger', dt: 1.2, sfx: 'sword_clash' }]); },
    deco: (c) => <g><BurningHouse frame={c.f} x={240} y={940} s={0.9} burn={1} seed={3} /><BurningHouse frame={c.f} x={1700} y={940} s={0.9} burn={1} seed={7} /></g> },
  // ── the illusion: shadow clones rush at his family ──────────────────────
  { s: 339.31, e: 344.09, set: 'set_temple_ash', cam: push(960, 680, 1.1, 1.3, 4.8), tr: { kind: 'cut' }, tint: { color: '#14061c', opacity: 0.4 },
    actors: [K('k', 'greek', 1500, { weapon: 'blades_of_chaos', face: -1 }), N('l', 'lysandra', 420, { face: 1 }), N('cal', 'calliope', 560, { face: 1 }), K('c0', 'greek', 1300, { face: -1, filter: 'brightness(0.12) contrast(1.3)', weapon: 'blades_of_chaos' }), K('c1', 'greek', 1700, { face: -1, filter: 'brightness(0.12) contrast(1.3)', weapon: 'blades_of_chaos' })],
    act: (c) => { c.run('c0', 0.4, 760, 3.0); c.run('c1', 0.7, 860, 3.0); c.pose('k', 0, POSES.reach, { face: -1 }); c.pose('l', 0, POSES.guardUp); c.pose('cal', 0, POSES.guardUp); } },
  // ── he wraps his arms around them, letting the blades shred his back ────
  { s: 344.09, e: 351.99, set: 'set_temple_ash', cam: push(700, 780, 1.4, 1.75, 7.9), tr: { kind: 'cut' }, tint: { color: '#14061c', opacity: 0.4 },
    actors: [K('k', 'greek', 700, { face: -1 }), N('l', 'lysandra', 560, { face: 1, s: 1.5 }), N('cal', 'calliope', 520, { face: 1, s: 1.15 }), K('c0', 'greek', 1130, { face: -1, filter: 'brightness(0.12) contrast(1.3)', weapon: 'blades_of_chaos' }), K('c1', 'greek', 1330, { face: -1, filter: 'brightness(0.12) contrast(1.3)', weapon: 'blades_of_chaos' })],
    act: (c) => {
      c.pose('k', 0, { ...POSES.kneel, ...POSES.embrace, rT: 78, rS: 6, lT: -6, lS: -100 }, { expr: { brow: 'worried', mouth: 'gasp' } });
      c.pose('l', 0, POSES.kneelBow); c.pose('cal', 0, POSES.kneelBow);
      exchange(c, 0.4, [{ by: 'c0', to: 'k', move: 'slash', react: 'flinch', dt: 1.4, power: 2 }, { by: 'c1', to: 'k', move: 'slashL', react: 'flinch', dt: 1.5, power: 2 }, { by: 'c0', to: 'k', move: 'slash', react: 'flinch', dt: 1.5, power: 3 }, { by: 'c1', to: 'k', move: 'slash', react: 'flinch', dt: 1.5, power: 3 }]);
    } },
  // ── Ares strips his stolen weapons away ────────────────────────────────
  { s: 351.99, e: 355.16, set: 'set_temple_ash', cam: push(960, 660, 1.2, 1.3, 3.2), tr: { kind: 'cut' },
    actors: [K('k', 'greek', 640, { weapon: 'blades_of_chaos' }), N('a', 'ares', 1330, { face: -1, weapon: 'flame_sword' })],
    act: (c) => { c.strike('a', 'k', 0.2, 'haymaker', 'stagger', { power: 3, style: 'blunt', sfx: 'metal_sear' }); c.pose('k', 0.9, POSES.surrender, { dur: 0.5 }); } },
  // ── the Bridge Blade through Ares's chest; he explodes into ash ─────────
  { s: 355.16, e: 361.24, set: 'set_temple_ash', cam: [{ t: 0, x: 960, y: 640, z: 1.15 }, { t: 3.0, x: 960, y: 640, z: 1.3, e: 'in' }, { t: 6.0, x: 960, y: 700, z: 1.2, e: 'io' }], tr: { kind: 'cut' },
    actors: [K('k', 'greek', 620, { weapon: 'colossal_blade' }), N('a', 'ares', 1330, { face: -1, alpha: [4.3, 5.0, 1, 0] })],
    act: (c) => { c.stand('k', 0, { stance: 'guard' }); c.strike('k', 'a', 0.5, 'stab', 'impaled', { power: 3, style: 'blade', sfx: 'heavy_impact', reactPower: 0.3 }); c.pose('k', 4.6, POSES.kneelBow, { dur: 1.0 }); },
    fx: [{ t: 0.5 + 12 / 30, kind: 'negative', frames: 2 }, { t: 0.5 + 12 / 30, kind: 'flash', color: '#fff7e0', power: 3 }, { t: 4.3, kind: 'sparks', x: 1330, y: 640, n: 26, color: '#a8a29e' }, { t: 4.3, kind: 'ring', x: 1330, y: 700, r: 520, color: '#a8a29e' }, { t: 4.3, kind: 'shake', power: 2 }, { t: 4.3, kind: 'dust', x: 1330, y: 990, n: 10 }] },
  // ── on his knees; Athena arrives in golden light ───────────────────────
  { s: 361.24, e: 364.99, set: 'set_temple_ash', cam: push(900, 740, 1.3, 1.45, 3.8), tr: { kind: 'cut' },
    actors: [K('k', 'greek', 800), N('t', 'athena', 1280, { face: -1, vis: [1.2, 99] })],
    act: (c) => { c.pose('k', 0, POSES.kneelBow, { expr: { brow: 'worried', mouth: 'frown' } }); c.pose('t', 1.2, { rU: 20, lU: 20 }, { dur: 1.6, lift: 900, liftTo: 0, ease: 'out' }); },
    deco: (c) => <LightPool x={1280} y={700} r={720} color="#fde68a" strength={interpolate(c.t, [1.0, 2.8], [0, 0.8], clamp)} /> },
  // ── "your sins are forgiven — the nightmares remain" ────────────────────
  { s: 364.99, e: 374.54, set: 'set_temple_ash', cam: push(980, 700, 1.25, 1.5, 9.5), tr: { kind: 'cut' }, tint: { color: '#3a2a10', opacity: 0.16 },
    actors: [K('k', 'greek', 780), N('t', 'athena', 1240, { face: -1 })],
    act: (c) => { c.pose('k', 0, POSES.kneelBow); c.pose('t', 0.6, { rU: 60, rF: 100, lU: 14 }, { dur: 0.6 }); c.pose('t', 3.2, { rU: 30, rF: 60 }, { dur: 0.6 }); c.pose('t', 6.4, { rU: 70, rF: 110 }, { dur: 0.6 }); c.pose('k', 5.0, POSES.handsOnFace, { dur: 1.0 }); },
    deco: (c) => <LightPool x={1240} y={720} r={820} color="#fde68a" strength={0.55} /> },
  // ── he steps off the cliff into the Aegean ──────────────────────────────
  { s: 374.54, e: 382.5, set: 'set_asgard_valhalla', cam: [{ t: 0, x: 1000, y: 700, z: 1.2 }, { t: 5.2, x: 1100, y: 700, z: 1.25, e: 'lin' }, { t: 8.0, x: 1300, y: 760, z: 0.8, e: 'io' }], tr: { kind: 'shatter' },
    actors: [K('k', 'greek', 300)],
    act: (c) => { c.walk('k', 0.2, 1480, 4.6); c.stand('k', 4.9, { pose: POSES.lookUp }); c.pose('k', 5.7, POSES.lookUp, { x: 1500, lift: 0, liftTo: -1500, dur: 1.7, ease: 'in', tilt: 0, tiltTo: 80 }); },
    deco: () => <CliffEdge x={1560} y={1000} />,
    fx: [{ t: 0.0, kind: 'sfx', id: 'glass_shatter', gain: -5 }, { t: 6.4, kind: 'sfx', id: 'whoosh_short', gain: -8 }] },
  // ── Athena lifts him from the churning water ───────────────────────────
  { s: 382.5, e: 388.42, set: 'set_asgard_valhalla', cam: [{ t: 0, x: 960, y: 760, z: 1.2 }, { t: 5.9, x: 960, y: 400, z: 1.1, e: 'io' }], tr: { kind: 'cut' },
    actors: [K('k', 'greek', 960), N('t', 'athena', 780, { face: 1 })],
    act: (c) => { c.pose('k', 0, POSES.lifted, { lift: -40, liftTo: 700, dur: 5.5, ease: 'io' }); c.pose('t', 0.4, { ...POSES.gripHigh, rU: 40, rF: 50 }, { lift: 0, liftTo: 700, dur: 5.2, ease: 'io' }); } },
  // ── the marble stairs of Olympus ───────────────────────────────────────
  { s: 388.42, e: 392.31, set: 'set_olympus', cam: [{ t: 0, x: 700, y: 760, z: 1.1 }, { t: 3.9, x: 1300, y: 520, z: 1.15, e: 'io' }], tr: { kind: 'whip', dir: 1 },
    actors: [K('k', 'greek', 300, { y: 940 }), N('t', 'athena', 180, { y: 940 })],
    act: (c) => { c.walk('k', 0, 1500, 3.8); c.walk('t', 0, 1320, 3.8); c.pose('k', 0, POSES.walkTired); },
    deco: () => <Stairs x={500} y={1000} steps={9} w={130} h={46} /> },
  // ── crowned the new God of War ─────────────────────────────────────────
  { s: 392.31, e: 398.36, set: 'set_olympus', cam: push(960, 640, 1.2, 1.0, 6.0), tr: { kind: 'flash', color: '#fde68a' }, tint: { color: '#8a6a1a', opacity: 0.16 },
    actors: [K('k', 'greek', 960, { y: 1000 }), N('t', 'athena', 620, { face: 1 })],
    act: (c) => { c.pose('k', 0, POSES.throne, { expr: { brow: 'neutral', mouth: 'stoic' } }); c.pose('t', 0.4, { rU: 150, rF: 170, lU: 20 }, { dur: 0.9 }); c.pose('t', 2.8, { rU: 20, rF: 40 }, { dur: 0.6 }); },
    fx: [{ t: 2.8, kind: 'flash', color: '#fde68a', power: 2 }, { t: 2.8, kind: 'ring', x: 960, y: 640, r: 540, color: '#fde68a' }],
    deco: (c) => <g><Throne x={960} y={1010} s={1.7} glow={1} /><BackgroundCrowd frame={c.f} y={1040} count={8} depth={0.5} kind="walk" color="#3a2f1a" haze="#6f5d8c" seed={11} speed={0.6} /></g> },
  // ── inside, nothing changed: the burning temple ─────────────────────────
  { s: 398.36, e: 406.01, set: 'set_olympus', cam: push(960, 660, 1.3, 1.1, 7.7), tr: { kind: 'dip', half: 12 }, tint: { color: '#2a0a0a', opacity: 0.3 },
    actors: [K('k', 'greek', 960), N('l', 'lysandra', 560, { face: 1, alpha: [1.2, 2.6, 0, 0.45] }), N('cal', 'calliope', 1360, { face: -1, alpha: [1.6, 3.0, 0, 0.45] })],
    act: (c) => { c.pose('k', 0, POSES.sitSlump, { expr: { brow: 'worried', mouth: 'frown' } }); c.pose('k', 3.6, { ...POSES.sitSlump, head: 34, lean: 24 }, { dur: 1.6 }); },
    deco: (c) => <g><Throne x={960} y={1010} s={1.7} /><BurningHouse frame={c.f} x={300} y={940} s={0.8} burn={interpolate(c.t, [1, 3], [0, 1], clamp)} seed={2} /><BurningHouse frame={c.f} x={1640} y={940} s={0.8} burn={interpolate(c.t, [1, 3], [0, 1], clamp)} seed={5} /></g> },
];
