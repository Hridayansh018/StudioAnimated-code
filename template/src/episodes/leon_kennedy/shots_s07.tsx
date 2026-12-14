// Section 07: VI - The Island (371.11 - 436.60 s). Leon agent_2004 (jacket off on island), Ada re4_2004, Krauser merc_2004, Saddler, JetSki.
import React from 'react';
import { interpolate } from 'remotion';
import { FPS, clamp } from '../../theme';
import { POSES } from '../../moves';
import { INK, lw, LightPool } from '../../look';
import { SpeedLines, WaterSplash } from '../../kit';
import { Callout, CaptionTag, InventoryHud, Polaroid } from '../../series/crazy_what_if/overlays';
import { Embers, Flame, GlowLight, SceneGrade } from '../../series/crazy_what_if/polish';
import { CounterBadge, HudBar, KeyPhrase } from '../../series/crazy_what_if/typography';
import { charLight } from '../../lighting';
import { MapCircle, MapView, Route, makeMap } from '../../series/crazy_what_if/maps';
import { CwiRig } from './leon_figures';
import { JetSki, PropModel } from './leon_props';
import { GROUND } from './leon_sets';
import type { ShotDef } from './direct';
import { L, C, push, still, fr, face, staticFace } from './shotlib';

const RE4_MAP = makeMap({
  w: 3200,
  h: 2000,
  seed: 71,
  islands: [
    { x: 1050, y: 1120, rx: 760, ry: 520, rough: 0.16 },
    { x: 2300, y: 820, rx: 560, ry: 440, rough: 0.2 },
  ],
  roads: 5,
  places: {
    village: { x: 740, y: 1240, label: 'Village', kind: 'town' },
    castle: { x: 1420, y: 960, label: "Salazar's Castle", kind: 'city' },
    island: { x: 2300, y: 820, label: 'The Island', kind: 'poi' },
  },
});

const RocketIcon: React.FC = () => (
  <g transform="rotate(-25)">
    <rect x={-26} y={-7} width={52} height={14} rx={4} fill="#4E5A3A" stroke="#141110" strokeWidth={2.5} />
    <rect x={18} y={-9} width={8} height={18} fill="#3A3E2E" stroke="#141110" strokeWidth={2} />
  </g>
);

export const S07: ShotDef[] = [
  // 1a · Map route village -> castle -> island
  {
    s: 371.11,
    e: 376.0,
    hideGroundProps: true,
    noSafeFrame: true,
    light: ['night', 'l'],
    tr: { kind: 'whip', dir: 1 },
    cam: still(960, 540, 1.0),
    actors: [],
    sfx: [{ t: 0.1, id: 'whoosh_short', gain: -8 }],
    screen: (c) => (
      <g>
        <MapView
          f={c.f}
          map={RE4_MAP}
          cam={[
            { at: 0, x: 960, y: 1140, zoom: 0.72 },
            { at: 120, x: 2000, y: 920, zoom: 0.8 },
          ]}
        >
          <Route f={c.f} at={4} dur={110} way={['village', 'castle', 'island']} vehicle="foot" />
          <MapCircle f={c.f} at={40} x={1420} y={960} r={80} />
          <MapCircle f={c.f} at={95} x={2300} y={820} r={80} />
        </MapView>
        <KeyPhrase f={c.f} at={fr(3.6)} out={fr(4.85)} x={110} y={240} size={74} text="Village -> Castle -> Island" />
      </g>
    ),
  },

  // 1b · Leon & Ashley run toward Salazar's castle + Callout
  {
    s: 376.0,
    e: 380.34,
    set: 'set_castle_island',
    light: ['night', 'l'],
    tr: { kind: 'cut' },
    follow: { id: 'leon', k: 0.75, offX: 160 },
    actors: [
      L('agent_2004', 440, {
        prop: 'pistol',
        faceRender: face('leon', 'agent_2004', [{ t: 0.0, emo: 'determined' }, { t: 2.2, emo: 'determined', gaze: [0.5, 0] }], 73),
      }),
      C('ashley', 'ashley', 're4_2004', 300, {
        prop: 'none',
        faceRender: face('ashley', 're4_2004', [{ t: 0.0, emo: 'scared' }, { t: 2.2, emo: 'scared', gaze: [0.5, 0] }], 74),
      }),
    ],
    act: (c) => {
      c.run('leon', 0.1, 1080, 3.8);
      c.run('ashley', 0.2, 920, 3.8);
    },
    deco: (c) => <GlowLight f={c.f} x={520} y={180} r={520} color="#E2E8F0" strength={0.28} flicker={0.35} />,
    screen: (c) => (
      <g>
        <SceneGrade tone="night" strength={0.65} />
        <Callout f={c.f} at={16} out={fr(4.2)} x={1420} y={220} tx={1200} ty={380} size={58} title="Salazar's Castle" aside="tiny owner, huge castle" />
        <KeyPhrase f={c.f} at={fr(0.1)} out={fr(4.2)} x={110} y={240} size={78} text="Tiny owner" aside="huge castle" emph="TINY" />
      </g>
    ),
  },

  // 2 · Ada on the castle walls (alive!) -> grapples off -> Leon double take
  {
    s: 380.34,
    e: 388.93,
    set: 'set_castle_island',
    light: ['night', 'l'],
    tr: { kind: 'cut' },
    cam: [
      { t: 0, x: 1180, y: 440, z: 1.15 },
      { t: 4.5, x: 1180, y: 440, z: 1.2 },
      { t: 5.3, x: 760, y: 500, z: 1.32, e: 'out' },
      { t: 8.59, x: 760, y: 500, z: 1.36 },
    ],
    actors: [
      C('ada', 'ada', 're4_2004', 1240, {
        y: 680,
        face: 1,
        prop: 'grapple',
        faceRender: face('ada', 're4_2004', [{ t: 0.0, emo: 'smug' }, { t: 3.0, emo: 'smug', gaze: [-0.5, 0.2] }], 75),
      }),
      L('agent_2004', 720, {
        face: 1,
        prop: 'pistol',
        headTurn: [5.5, 8.0, 0, 0.55],
        faceRender: face('leon', 'agent_2004', [{ t: 0.1, emo: 'shocked', beat: true }, { t: 3.1, emo: 'shocked', gaze: [0.6, -0.3] }, { t: 6.5, emo: 'skeptical' }], 76),
      }),
    ],
    act: (c) => {
      c.stand('ada', 0, { stance: 'rest', expr: { brow: 'neutral', mouth: 'smile' } });
      c.pose('ada', 2.4, POSES.reachUp, { dur: 0.4 });
      c.pose('ada', 2.9, POSES.lifted, { dur: 1.4, lift: 0, liftTo: 650, ease: 'in' });
      c.stand('leon', 0, { stance: 'rest', still: true, expr: { brow: 'arched', mouth: 'gasp' } });
    },
    deco: (c) => <GlowLight f={c.f} x={520} y={180} r={520} color="#E2E8F0" strength={0.28} flicker={0.35} />,
    screen: (c) => (
      <g>
        <SceneGrade tone="night" strength={0.65} />
        <Polaroid f={c.f} at={Math.round((386.71 - 380.34) * FPS)} x={1520} y={340} w={290} caption="not dead, apparently" tape>
          <g style={{ filter: charLight('night', 'l', 'matte') }}>
            <CwiRig id="ada" stage="re4_2004" x={127} y={240} s={0.9} prop="grapple" faceRender={staticFace('ada', 're4_2004', 'smug')} />
          </g>
        </Polaroid>
        <KeyPhrase f={c.f} at={fr(6.3)} out={fr(8.5)} x={140} y={240} size={82} text="Very much alive" emph="ALIVE" />
      </g>
    ),
  },

  // 3 · Stand-off wide: Krauser merc_2004 (red beret!) vs Leon
  {
    s: 388.93,
    e: 395.22,
    set: 'set_castle_island',
    light: ['ember', 'l'],
    tr: { kind: 'cut' },
    cam: push(960, 540, 1.0, 1.12, 6.29),
    actors: [
      L('agent_2004', 660, {
        face: 1,
        prop: 'knife',
        faceRender: face('leon', 'agent_2004', [{ t: 0.0, emo: 'calm' }, { t: 3.0, emo: 'calm', gaze: [0.5, 0] }, { t: 5.1, emo: 'angry' }], 77),
      }),
      C('krauser', 'krauser', 'merc_2004', 1480, {
        face: -1,
        prop: 'knife',
        faceRender: face('krauser', 'merc_2004', [{ t: 0.0, emo: 'smug' }, { t: 3.0, emo: 'smug', gaze: [-0.5, 0] }, { t: 5.1, emo: 'smug', talk: true }], 78),
      }),
    ],
    act: (c) => {
      c.pose('leon', 0, POSES.guardUp, { expr: { brow: 'furrowed', mouth: 'stoic' } });
      c.walk('krauser', 0.4, 1220, 2.4, { face: -1 });
      c.stand('krauser', 2.8, { stance: 'guard', face: -1, expr: { brow: 'furrowed', mouth: 'snarl' } });
    },
    deco: (c) => (
      <g>
        <Flame f={c.f} x={320} y={GROUND} h={160} seed={1} />
        <Flame f={c.f} x={1600} y={GROUND} h={160} seed={2} />
      </g>
    ),
    screen: (c) => (
      <g>
        <Embers f={c.f} n={55} />
        <SceneGrade tone="ember" strength={0.75} />
        <Callout f={c.f} at={Math.round((393.91 - 388.93) * FPS) - 36} x={1440} y={220} tx={1220} ty={400} size={60} title="Jack Krauser" aside="back from the dead" />
      </g>
    ),
  },

  // 4 · Knife duel exchange: Marvin's knife payoff
  {
    s: 395.22,
    e: 399.88,
    set: 'set_castle_island',
    light: ['ember', 'l'],
    tr: { kind: 'cut' },
    cam: push(960, 540, 1.1, 1.24, 4.66),
    actors: [
      L('agent_2004', 700, {
        face: 1,
        prop: 'knife',
        faceRender: face('leon', 'agent_2004', [{ t: 0.0, emo: 'calm' }, { t: 2.1, emo: 'determined' }, { t: 3.4, emo: 'furious' }], 79),
      }),
      C('krauser', 'krauser', 'merc_2004', 1080, {
        face: -1,
        prop: 'knife',
        faceRender: face('krauser', 'merc_2004', [{ t: 0.0, emo: 'smug' }, { t: 2.2, emo: 'shocked' }, { t: 3.4, emo: 'furious' }], 80),
      }),
    ],
    act: (c) => {
      c.stand('leon', 0, { stance: 'guard' });
      c.stand('krauser', 0, { stance: 'guard', face: -1 });
      c.strike('krauser', 'leon', 0.4, 'slash', 'flinch', { power: 2, style: 'blade', sfx: 'sword_clash' });
      c.strike('leon', 'krauser', 2.1, 'stab', 'stagger', { power: 2, style: 'blade', sfx: 'sword_clash' });
    },
    deco: (c) => <Flame f={c.f} x={320} y={GROUND} h={160} seed={3} />,
    screen: (c) => (
      <g>
        <Embers f={c.f} n={65} />
        <SceneGrade tone="ember" strength={0.8} />
        <Polaroid f={c.f} at={8} out={75} x={360} y={280} w={230} caption="Marvin's knife" sepia>
          <g transform="translate(97, 97) scale(1.8)"><PropModel id="knife" rot={-25} /></g>
        </Polaroid>
        <KeyPhrase f={c.f} at={fr(3.2)} out={fr(4.6)} x={140} y={240} size={82} text="Blade against blade" emph="BLADE" />
      </g>
    ),
  },

  // 5 · Krauser mutates both blade arms (rage) -> CrashZoom + chroma
  {
    s: 399.88,
    e: 404.7,
    set: 'set_castle_island',
    light: ['ember', 'l'],
    tr: { kind: 'cut' },
    cam: push(1040, 520, 1.12, 1.32, 4.82),
    actors: [
      L('agent_2004', 740, {
        face: 1,
        prop: 'knife',
        faceRender: face('leon', 'agent_2004', [{ t: 0.0, emo: 'calm' }, { t: 3.4, emo: 'shocked', beat: true }], 81),
      }),
      C('krauser', 'krauser', 'merc_2004', 1140, {
        face: -1,
        prop: 'none',
        bladeArms: true,
        faceRender: face('krauser', 'merc_2004', [{ t: 0.0, emo: 'smug' }, { t: 0.4, emo: 'roar' }, { t: 3.5, emo: 'furious' }], 82),
      }),
    ],
    act: (c) => {
      c.walk('leon', 0.4, 580, 1.8, { face: 1 });
      c.move('krauser', 0.2, 'rage', { face: -1 });
    },
    fx: [{ t: 0.6, kind: 'chroma', power: 2 }],
    screen: (c) => (
      <g>
        <Embers f={c.f} n={65} />
        <SceneGrade tone="ember" strength={0.8} />
        <KeyPhrase f={c.f} at={fr(3.4)} out={fr(4.75)} x={140} y={240} size={82} text="A literal blade" emph="BLADE" />
      </g>
    ),
  },

  // 6 · Krauser defeated -> Lab table (jacket OFF, laser removes Plaga veins!)
  {
    s: 404.7,
    e: 413.09,
    set: 'set_castle_island',
    light: ['ember', 'r'],
    tr: { kind: 'cut' },
    cam: [
      { t: 0, x: 960, y: 540, z: 1.0 },
      { t: 1.6, x: 960, y: 540, z: 1.04 },
      { t: 2.0, x: 960, y: 560, z: 1.24, e: 'out' },
      { t: 8.39, x: 960, y: 560, z: 1.3 },
    ],
    actors: [
      C('krauser', 'krauser', 'merc_2004', 1140, {
        face: -1,
        prop: 'none',
        bladeArms: true,
        vis: [0, 1.7],
        faceRender: face('krauser', 'merc_2004', [{ t: 0.0, emo: 'pain' }], 83),
      }),
      L('agent_2004', 940, {
        jacket: false,
        y: 740,
        face: 1,
        prop: 'none',
        vis: [1.7, 12],
        faceRender: face('leon', 'agent_2004', [{ t: 1.7, emo: 'pain' }, { t: 4.3, emo: 'pain', gaze: [0, -0.4] }, { t: 6.4, emo: 'tired' }], 84),
      }),
    ],
    act: (c) => {
      c.react('krauser', 0.1, 'collapseBack');
      c.pose('leon', 1.7, POSES.lying, { expr: { brow: 'furrowed', mouth: 'gasp' } });
    },
    fx: [
      { t: 4.5, kind: 'flash', color: '#bfdbfe', power: 2 },
      { t: 4.5, kind: 'sfx', id: 'metal_sear', gain: -8 },
    ],
    deco: (c) =>
      c.t >= 1.7 ? (
        <g>
          <rect x={640} y={700} width={640} height={80} rx={8} fill="#475569" stroke={INK()} strokeWidth={lw(4)} />
          <line x1={960} y1={140} x2={960} y2={580} stroke="#38BDF8" strokeWidth={c.t >= 4.0 && c.t <= 5.4 ? 14 : 4} opacity={0.85} />
          <GlowLight f={c.f} x={960} y={560} r={300} color="#38BDF8" strength={c.t >= 4.0 && c.t <= 5.4 ? 0.65 : 0.25} />
        </g>
      ) : null,
    screen: (c) => (
      <g>
        <SceneGrade tone="ember" strength={0.7} />
        <KeyPhrase f={c.f} at={fr(6.4)} out={fr(8.3)} x={140} y={240} size={82} text="Self care" aside="with lasers" emph="LASERS" />
      </g>
    ),
  },

  // 7 · Osmund Saddler + giant spider shadow
  {
    s: 413.09,
    e: 418.41,
    set: 'set_castle_island',
    light: ['ember', 'l'],
    letterbox: true,
    tr: { kind: 'cut' },
    cam: push(960, 500, 1.0, 1.2, 5.32),
    actors: [
      C('saddler', 'saddler', 'leader_2004', 960, {
        face: -1,
        prop: 'staff',
        faceRender: face('saddler', 'leader_2004', [{ t: 0.0, emo: 'smug' }, { t: 3.0, emo: 'smug', gaze: [-0.4, 0.1] }], 85),
      }),
    ],
    act: (c) => {
      c.stand('saddler', 0, { stance: 'rest', still: true, expr: { brow: 'furrowed', mouth: 'snarl' } });
    },
    deco: (c) => {
      const grow = interpolate(c.t, [1.5, 4.8], [0.2, 1.1], clamp);
      return (
        <g transform={`translate(960, 720) scale(${grow})`} opacity={0.55}>
          <ellipse cx={0} cy={-260} rx={240} ry={180} fill="#090710" />
          {[-240, -140, 140, 240].map((lx, i) => (
            <path key={i} d={`M 0 -220 Q ${lx * 1.4} -440 ${lx * 2} 80`} stroke="#090710" strokeWidth={28} fill="none" strokeLinecap="round" />
          ))}
        </g>
      );
    },
    screen: (c) => (
      <g>
        <Embers f={c.f} n={55} />
        <SceneGrade tone="ember" strength={0.8} />
        <Callout f={c.f} at={12} x={500} y={220} tx={920} ty={380} size={58} title="Osmund Saddler" aside="cult leader, very tall now" />
        <HudBar f={c.f} at={fr(0.1)} out={fr(5.2)} x={80} y={960} label="Boss" value={1.0} color="#E0321F" />
      </g>
    ),
  },

  // 8 · Ada throws Rocket Launcher -> explosion (FlashPop + ShockwaveRing + NegativeImpactFrame)
  {
    s: 418.41,
    e: 426.16,
    set: 'set_castle_island',
    light: ['ember', 'l'],
    tr: { kind: 'cut' },
    cam: [
      { t: 0, x: 960, y: 540, z: 1.0 },
      { t: 2.0, x: 740, y: 500, z: 1.22, e: 'out' },
      { t: 7.75, x: 960, y: 540, z: 1.08, e: 'io' },
    ],
    actors: [
      L('agent_2004', 660, {
        jacket: false,
        face: 1,
        prop: 'rocket',
        faceRender: face('leon', 'agent_2004', [{ t: 0.0, emo: 'calm' }, { t: 2.2, emo: 'furious' }, { t: 5.2, emo: 'furious', gaze: [0.5, 0] }], 86),
      }),
      C('ada', 'ada', 're4_2004', 1240, {
        y: 420,
        face: -1,
        prop: 'none',
        faceRender: face('ada', 're4_2004', [{ t: 0.0, emo: 'smug' }, { t: 2.1, emo: 'smug', gaze: [-0.4, 0.2] }], 87),
      }),
    ],
    act: (c) => {
      c.pose('leon', 0, POSES.reachUp, { expr: { brow: 'arched', mouth: 'gasp' } });
      c.pose('leon', 1.5, POSES.aim, { dur: 0.4, expr: { brow: 'furrowed', mouth: 'snarl' } });
      c.pose('ada', 2.4, POSES.lifted, { dur: 2.0, lift: 0, liftTo: 500, ease: 'in' });
    },
    fx: [
      { t: 3.4, kind: 'negative', frames: 1 },
      { t: 3.44, kind: 'flash', color: '#fff7ed', power: 4 },
      { t: 3.44, kind: 'ring', x: 1320, y: 580, r: 720, squash: 0.5, color: '#f97316' },
      { t: 3.44, kind: 'shake', power: 4 },
      { t: 3.44, kind: 'chroma', power: 3 },
      { t: 3.44, kind: 'sfx', id: 'fire_burst', gain: -3 },
    ],
    deco: (c) =>
      c.t >= 3.44 ? (
        <g>
          <Flame f={c.f} x={1260} y={GROUND} h={280} seed={7} />
          <Flame f={c.f} x={1440} y={GROUND} h={240} seed={9} />
        </g>
      ) : null,
    screen: (c) => (
      <g>
        <Embers f={c.f} n={75} />
        <SceneGrade tone="ember" strength={0.85} />
        <InventoryHud
          f={c.f}
          at={Math.round((420.38 - 418.41) * FPS) - 10}
          slots={3}
          x={1850}
          y={70}
          items={[{ key: 'rocket', label: 'Rocket Launcher', icon: <RocketIcon />, at: Math.round((420.38 - 418.41) * FPS) }]}
        />
        <HudBar f={c.f} at={fr(0.1)} out={fr(7.6)} x={80} y={960} label="Boss" value={c.t >= 5.4 ? 0.04 : 0.85} color="#E0321F" />
        <KeyPhrase f={c.f} at={fr(2.1)} out={fr(7.5)} x={140} y={240} size={74} text="Normal colleague behaviour" emph="NORMAL" />
      </g>
    ),
  },

  // 9 · Jet ski escape through collapsing tunnel + WaterSplash + CaptionTag "WEEK OFF?"
  {
    s: 426.16,
    e: 436.6,
    hideGroundProps: true,
    noSafeFrame: true,
    light: ['ember', 'r'],
    tr: { kind: 'cut' },
    cam: push(960, 540, 1.0, 1.12, 10.44),
    actors: [],
    deco: (c) => {
      const jx = interpolate(c.t, [0, 8.2], [280, 1520], clamp);
      const jy = 780 + Math.sin(c.f / 5) * 14;
      const lf = face('leon', 'agent_2004', [{ t: 0.0, emo: 'determined' }, { t: 0.4, emo: 'skeptical' }, { t: 3.4, emo: 'skeptical', gaze: [0.5, 0] }, { t: 6.9, emo: 'happy' }], 88);
      const af = face('ashley', 're4_2004', [{ t: 0.1, emo: 'scared' }, { t: 3.1, emo: 'scared', gaze: [0.5, 0] }], 89);
      return (
        <g>
          <rect x={0} y={0} width={1920} height={1080} fill="#1E293B" />
          <GlowLight f={c.f} x={1760} y={420} r={540} color="#FFE9C4" strength={0.45} />
          <rect x={0} y={760} width={1920} height={320} fill="#0F4C5C" />
          <SpeedLines opacity={0.45} cx={1700} cy={760} />
          <JetSki x={jx} y={jy} s={1.45} f={c.f} />
          <g style={{ filter: charLight('ember', 'r', 'matte') }}>
            <CwiRig id="leon" stage="agent_2004" jacket={false} x={jx + 20} y={jy - 240} s={1.15} f={c.f} prop="none" faceRender={(g) => lf(c.t, g)} />
            <CwiRig id="ashley" stage="re4_2004" x={jx - 40} y={jy - 230} s={1.08} f={c.f} prop="none" faceRender={(g) => af(c.t, g)} />
          </g>
          <WaterSplash frame={c.f} triggerFrame={18} x={jx - 80} y={jy + 20} />
        </g>
      );
    },
    screen: (c) => (
      <g>
        <Embers f={c.f} n={50} />
        <SceneGrade tone="ember" strength={0.75} />
        <CaptionTag f={c.f} at={Math.round((433.04 - 426.16) * FPS)} x={1440} y={240} lines={['WEEK OFF?']} />
        <KeyPhrase f={c.f} at={fr(0.4)} out={fr(3.0)} x={140} y={240} size={82} text="Classic Ada" emph="ADA" />
        <KeyPhrase f={c.f} at={fr(3.1)} out={fr(6.7)} x={140} y={240} size={82} text="Jet ski escape" emph="ESCAPE" />
        <CounterBadge f={c.f} at={fr(6.8)} out={fr(10.3)} x={380} y={910} label="Outbreaks survived" steps={[{ at: 0, n: 1 }, { at: fr(7.0), n: 2 }]} />
        <KeyPhrase f={c.f} at={fr(6.9)} out={fr(10.3)} x={140} y={240} size={84} text="A week off?" aside="surely" emph="WEEK" />
      </g>
    ),
  },
];
