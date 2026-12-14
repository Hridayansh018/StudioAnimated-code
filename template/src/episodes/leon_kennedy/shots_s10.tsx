// Section 10: IX - Requiem (557.76 - 634.00 s). set_raccoon_ruins; veteran_2026 & Grace; no jokes >= 613 s; scene plays to 634 s.
import React from 'react';
import { interpolate } from 'remotion';
import { FPS, clamp } from '../../theme';
import { POSES } from '../../moves';
import { INK, lw, LightPool } from '../../look';
import { Birds, Motes } from '../../series/crazy_what_if/ambient';
import { AgeCounter, Callout, Polaroid, SplitCompare, Stamp, Tally } from '../../series/crazy_what_if/overlays';
import { Bokeh, Embers, GlowLight, SceneGrade } from '../../series/crazy_what_if/polish';
import { HudBar, KeyPhrase, SourceTag } from '../../series/crazy_what_if/typography';
import { charLight } from '../../lighting';
import { MapCircle, MapView, PinDrop, makeMap } from '../../series/crazy_what_if/maps';
import { ClockSpin } from '../../series/crazy_what_if/timelapse';
import { CwiRig } from './leon_figures';
import { CalendarPage } from './leon_props';
import { GROUND } from './leon_sets';
import type { ShotDef } from './direct';
import { L, C, push, still, fr, face, staticFace } from './shotlib';

const RUINS_MAP = makeMap({
  w: 3200,
  h: 2000,
  seed: 106,
  islands: [{ x: 1600, y: 1000, rx: 1320, ry: 860, rough: 0.16 }],
  roads: 5,
  places: {
    ruins: { x: 1600, y: 980, label: 'Raccoon City Ruins', kind: 'city' },
  },
});

export const S10: ShotDef[] = [
  // 1 · October 2026 shatter transition: veteran_2026 (age 49), Callout, grey-streaked fringe closeup
  {
    s: 557.76,
    e: 564.36,
    set: 'set_raccoon_ruins',
    light: ['dusk', 'r'],
    tr: { kind: 'shatter' },
    cam: [
      { t: 0, x: 960, y: 540, z: 1.0 },
      { t: 2.8, x: 960, y: 520, z: 1.12 },
      { t: 3.4, x: 940, y: 440, z: 1.38, e: 'out' },
      { t: 6.6, x: 940, y: 440, z: 1.44 },
    ],
    actors: [
      L('veteran_2026', 640, {
        prop: 'pistol',
        headTurn: [3.2, 5.2, 0.2, -0.25],
        faceRender: face('leon', 'veteran_2026', [{ t: 0.0, emo: 'calm' }, { t: 1.8, emo: 'tired' }, { t: 4.4, emo: 'smug' }], 100),
      }),
    ],
    act: (c) => {
      c.walk('leon', 0.2, 940, 2.2);
      c.stand('leon', 2.4, { stance: 'rest', still: true, expr: { brow: 'neutral', mouth: 'stoic' } });
    },
    sfx: [{ t: 0.0, id: 'glass_shatter', gain: -4 }],
    deco: (c) => <GlowLight f={c.f} x={1460} y={560} r={540} color="#FFD9A0" strength={0.3} />,
    screen: (c) => (
      <g>
        <Embers f={c.f} n={30} color="#D6D3D1" speed={0.8} />
        <SceneGrade tone="dusk" strength={0.7} />
        <SourceTag f={c.f} at={fr(0.1)} out={fr(6.4)} text="Resident Evil Requiem · 2026" />
        <AgeCounter f={c.f} at={4} from={49} to={49} x={70} y={70} />
        <AgeCounter f={c.f} at={8} label="YEAR" from={2026} to={2026} x={70} y={175} />
        <Callout f={c.f} at={Math.round((562.4 - 557.76) * FPS)} out={fr(6.4)} x={460} y={320} tx={890} ty={490} size={58} title="Leon S. Kennedy" aside="veteran agent, nearly fifty" />
        <KeyPhrase f={c.f} at={fr(4.4)} out={fr(6.5)} x={140} y={760} size={80} text="The hair survives" aside="somehow" emph="SURVIVES" />
      </g>
    ),
  },

  // 2 · Dark beat: Raccoon City Syndrome (clutch + medical file Polaroid, no jokes)
  {
    s: 564.36,
    e: 574.02,
    set: 'set_raccoon_ruins',
    light: ['dusk', 'r'],
    letterbox: true,
    tr: { kind: 'cut' },
    cam: push(940, 500, 1.16, 1.28, 9.66),
    tint: { color: '#141118', opacity: 0.22 },
    actors: [
      L('veteran_2026', 920, {
        face: 1,
        prop: 'none',
        faceRender: face('leon', 'veteran_2026', [{ t: 0.0, emo: 'calm' }, { t: 3.8, emo: 'pain', beat: true }, { t: 5.5, emo: 'tired' }, { t: 8.5, emo: 'tired', gaze: [0.3, 0.3] }], 101),
      }),
    ],
    act: (c) => {
      c.pose('leon', 0, POSES.clutch, { dur: 1.0, expr: { brow: 'worried', mouth: 'frown' } });
      c.stand('leon', 6.8, { stance: 'rest', still: true, expr: { brow: 'worried', mouth: 'stoic' } });
    },
    screen: (c) => (
      <g>
        <Embers f={c.f} n={30} color="#D6D3D1" speed={0.8} />
        <SceneGrade tone="dusk" strength={0.75} />
        <Polaroid f={c.f} at={Math.round((568.19 - 564.36) * FPS)} x={1500} y={340} w={300} caption="RACCOON SYNDROME" clip>
          <rect width={264} height={264} fill="#1E293B" />
          <path d="M 30 140 L 80 140 L 105 80 L 130 200 L 155 110 L 180 140 L 234 140" stroke="#EF4444" strokeWidth={6} fill="none" />
        </Polaroid>
        <KeyPhrase f={c.f} at={fr(0.0)} out={fr(3.6)} x={140} y={240} size={76} text="Retire. Boat. No phone." emph="RETIRE" />
        <HudBar f={c.f} at={fr(3.8)} out={fr(9.5)} x={80} y={920} label="Health" value={0.35} color="#E0321F" />
        <KeyPhrase f={c.f} at={fr(5.4)} out={fr(9.5)} x={140} y={240} size={74} text="Raccoon City Syndrome" emph="SYNDROME" />
      </g>
    ),
  },

  // 3 · Payoff #1: DAY 1 calendar page blows across to Leon's boot
  {
    s: 574.02,
    e: 576.72,
    set: 'set_raccoon_ruins',
    light: ['dusk', 'r'],
    tr: { kind: 'cut' },
    cam: push(960, 740, 1.18, 1.32, 2.7),
    actors: [
      L('veteran_2026', 860, {
        face: 1,
        prop: 'none',
        faceRender: face('leon', 'veteran_2026', [{ t: 0.0, emo: 'determined' }], 102),
      }),
    ],
    act: (c) => {
      c.stand('leon', 0, { stance: 'rest', still: true });
    },
    front: (c) => {
      const px = interpolate(c.t, [0, 1.8], [1600, 960], clamp);
      const py = interpolate(c.t, [0, 1.8], [680, 860], clamp);
      return <CalendarPage x={px} y={py} s={1.05} rot={-14} />;
    },
    screen: (c) => (
      <g>
        <Embers f={c.f} n={30} color="#D6D3D1" speed={0.8} />
        <SceneGrade tone="dusk" strength={0.7} />
        <KeyPhrase f={c.f} at={fr(0.9)} out={fr(2.65)} x={140} y={240} size={80} text="Day one came back" emph="DAY" underline />
      </g>
    ),
  },

  // 4 · Victor Gideon shadow + Grace Ashcroft (0.93 vs 1.00) + Callout
  {
    s: 576.72,
    e: 584.56,
    set: 'set_raccoon_ruins',
    light: ['dusk', 'r'],
    tr: { kind: 'cut' },
    cam: push(960, 540, 1.0, 1.12, 7.84),
    actors: [
      L('veteran_2026', 820, {
        face: 1,
        prop: 'pistol',
        faceRender: face('leon', 'veteran_2026', [{ t: 0.1, emo: 'determined' }, { t: 3.1, emo: 'determined', gaze: [0.5, 0] }, { t: 6.1, emo: 'determined', gaze: [0.2, 0] }], 103),
      }),
      C('grace', 'grace', 'requiem_2026', 1420, {
        face: -1,
        prop: 'handlight',
        faceRender: face('grace', 'requiem_2026', [{ t: 0.0, emo: 'determined' }, { t: 3.0, emo: 'determined', gaze: [-0.5, 0] }], 104),
      }),
    ],
    act: (c) => {
      c.stand('leon', 0, { stance: 'rest', still: true });
      c.walk('grace', 1.4, 1080, 2.6, { face: -1 });
      c.stand('grace', 4.0, { stance: 'rest', still: true, expr: { brow: 'worried', mouth: 'stoic' } });
    },
    deco: (c) => {
      const sx = interpolate(c.t, [0, 2.6], [300, 1780], clamp);
      return (
        <g>
          <GlowLight f={c.f} x={1460} y={560} r={540} color="#FFD9A0" strength={0.3} />
          <g transform={`translate(${sx}, 600)`} opacity={0.4}>
            <circle cx={0} cy={-120} r={34} fill="#090710" />
            <path d="M -50 -80 L 50 -80 L 70 300 L -70 300 Z" fill="#090710" />
          </g>
        </g>
      );
    },
    screen: (c) => (
      <g>
        <Bokeh f={c.f} n={10} color="#FFD9A0" />
        <SceneGrade tone="dusk" strength={0.65} />
        <Callout f={c.f} at={Math.round((583.03 - 576.72) * FPS) - 45} x={1480} y={240} tx={1120} ty={430} size={58} title="Grace Ashcroft" aside="F.B.I. analyst" />
        <KeyPhrase f={c.f} at={fr(0.0)} out={fr(4.0)} x={140} y={240} size={78} text="Victor Gideon" aside="ex-Umbrella" emph="GIDEON" />
      </g>
    ),
  },

  // 5 · Payoff #4: Sherry radio tracking (sepia Sherry Polaroid + TARGET LOCATED stamp)
  {
    s: 584.56,
    e: 588.51,
    set: 'set_raccoon_ruins',
    light: ['dusk', 'r'],
    tr: { kind: 'cut' },
    cam: push(860, 480, 1.18, 1.32, 3.95),
    actors: [
      L('veteran_2026', 840, {
        face: 1,
        prop: 'none',
        faceRender: face('leon', 'veteran_2026', [{ t: 0.0, emo: 'calm' }, { t: 2.8, emo: 'tender' }], 105),
      }),
    ],
    act: (c) => {
      c.pose('leon', 0, POSES.guardUp, { expr: { brow: 'furrowed', mouth: 'stoic' } });
    },
    deco: (c) => <GlowLight f={c.f} x={1460} y={560} r={540} color="#FFD9A0" strength={0.3} />,
    screen: (c) => (
      <g>
        <SceneGrade tone="dusk" strength={0.65} />
        <Polaroid f={c.f} at={6} x={420} y={360} w={270} caption="Sherry, 1998" sepia clip>
          <g style={{ filter: charLight('dusk', 'r', 'matte') }}>
            <CwiRig id="sherry" stage="child_1998" x={117} y={220} s={0.95} prop="pendant" faceRender={staticFace('sherry', 'child_1998', 'scared')} />
          </g>
        </Polaroid>
        <Stamp f={c.f} at={Math.round((587.41 - 584.56) * FPS) - 18} x={1460} y={340} text="TARGET LOCATED" size={50} color="#15803D" />
        <KeyPhrase f={c.f} at={fr(2.8)} out={fr(3.9)} x={180} y={760} size={76} text="Sherry's an agent now" emph="SHERRY'S" />
      </g>
    ),
  },

  // 6 · Payoff #6: Map PinDrop + MapCircle redrawing over Raccoon City ruins
  {
    s: 588.51,
    e: 592.84,
    hideGroundProps: true,
    noSafeFrame: true,
    light: ['dusk', 'r'],
    tr: { kind: 'cut' },
    cam: still(960, 540, 1.0),
    actors: [],
    screen: (c) => (
      <g>
        <MapView f={c.f} map={RUINS_MAP} cam={[{ at: 0, x: 1600, y: 980, zoom: 0.72 }, { at: 110, x: 1600, y: 980, zoom: 1.25 }]}>
          <PinDrop f={c.f} at={4} place="ruins" label="Raccoon Ruins" sub="where it started" icon="skull" />
          <MapCircle f={c.f} at={30} x={1600} y={980} r={110} />
        </MapView>
        <KeyPhrase f={c.f} at={fr(1.4)} out={fr(4.25)} x={110} y={240} size={78} text="Back where it started" emph="STARTED" underline />
      </g>
    ),
  },

  // 7 · Grace cures Leon with Elpis injector + Gideon shadow swallowed by rubble
  {
    s: 592.84,
    e: 597.66,
    set: 'set_raccoon_ruins',
    light: ['divine', 'r'],
    tr: { kind: 'cut' },
    cam: push(960, 540, 1.12, 1.24, 4.82),
    actors: [
      L('veteran_2026', 840, {
        face: 1,
        prop: 'none',
        faceRender: face('leon', 'veteran_2026', [{ t: 0.1, emo: 'calm' }, { t: 3.1, emo: 'calm', gaze: [0.4, -0.1] }], 106),
      }),
      C('grace', 'grace', 'requiem_2026', 1100, {
        face: -1,
        prop: 'injector',
        faceRender: face('grace', 'requiem_2026', [{ t: 0.1, emo: 'tender' }, { t: 3.1, emo: 'tender', gaze: [-0.4, 0] }], 107),
      }),
    ],
    act: (c) => {
      c.pose('leon', 0, POSES.kneel, { expr: { brow: 'worried', mouth: 'gasp' } });
      c.pose('grace', 0.4, POSES.reach, { dur: 0.8, expr: { brow: 'worried', mouth: 'stoic' } });
      c.move('leon', 2.4, 'getUp', { expr: { brow: 'neutral', mouth: 'stoic' } });
    },
    fx: [
      { t: 1.2, kind: 'flash', color: '#bae6fd', power: 2 },
      { t: 3.4, kind: 'shake', power: 3 },
      { t: 3.4, kind: 'sfx', id: 'stone_smash', gain: -5 },
    ],
    deco: (c) => (
      <GlowLight f={c.f} x={960} y={620} r={380} color="#67E8F9" strength={c.t >= 0.8 && c.t <= 2.4 ? 0.6 : 0.22} />
    ),
    screen: (c) => (
      <g>
        <SceneGrade tone="divine" strength={0.65} />
        <HudBar f={c.f} at={fr(0.0)} out={fr(4.75)} x={80} y={960} label="Health" value={c.t >= 1.2 ? 1.0 : 0.35} color="#22C55E" />
        <KeyPhrase f={c.f} at={fr(3.1)} out={fr(4.75)} x={140} y={240} size={78} text="Gideon never leaves" emph="NEVER" />
      </g>
    ),
  },

  // 8 · Recap montage: 3 era Polaroids + Tally (28 years / 1 city)
  {
    s: 597.66,
    e: 608.62,
    set: 'set_raccoon_ruins',
    light: ['dusk', 'r'],
    tr: { kind: 'cut' },
    cam: push(960, 540, 1.12, 1.0, 10.96),
    actors: [
      L('veteran_2026', 960, {
        face: 1,
        prop: 'none',
        faceRender: face('leon', 'veteran_2026', [{ t: 0.0, emo: 'calm' }, { t: 3.5, emo: 'tired' }, { t: 7.5, emo: 'determined' }], 108),
      }),
    ],
    act: (c) => {
      c.stand('leon', 0, { stance: 'rest', still: true });
    },
    screen: (c) => (
      <g>
        <Embers f={c.f} n={30} color="#D6D3D1" speed={0.8} />
        <Bokeh f={c.f} n={12} color="#FFD9A0" />
        <SceneGrade tone="dusk" strength={0.65} />
        <Polaroid f={c.f} at={24} x={340} y={320} w={250} caption="1998" tilt={-6}>
          <g style={{ filter: charLight('dusk', 'r', 'matte') }}>
            <CwiRig id="leon" stage="rookie_1998" x={107} y={200} s={0.8} prop="pistol" faceRender={staticFace('leon', 'rookie_1998', 'determined')} />
          </g>
        </Polaroid>
        <Polaroid f={c.f} at={84} x={340} y={700} w={250} caption="2004" tilt={5}>
          <g style={{ filter: charLight('dusk', 'r', 'matte') }}>
            <CwiRig id="leon" stage="agent_2004" x={107} y={200} s={0.8} prop="pistol" faceRender={staticFace('leon', 'agent_2004', 'determined')} />
          </g>
        </Polaroid>
        <Polaroid f={c.f} at={144} x={1560} y={320} w={250} caption="2013" tilt={-4}>
          <g style={{ filter: charLight('dusk', 'r', 'matte') }}>
            <CwiRig id="leon" stage="dso_2013" x={107} y={200} s={0.8} prop="pistol" faceRender={staticFace('leon', 'dso_2013', 'determined')} />
          </g>
        </Polaroid>
        <Tally f={c.f} at={Math.round((605.18 - 597.66) * FPS)} x={1440} y={640} count={28} size={64} label="28 years · 1 city" />
        <KeyPhrase f={c.f} at={fr(4.9)} out={fr(9.6)} x={960} y={200} anchor="middle" size={76} text="City. Bell. Island. Cure." />
        <KeyPhrase f={c.f} at={fr(9.7)} out={fr(10.9)} x={960} y={200} anchor="middle" size={82} text="Still on day one" emph="ONE" underline />
      </g>
    ),
  },

  // 9a · "You were late for your first shift." + ClockSpin
  {
    s: 608.62,
    e: 611.4,
    set: 'set_raccoon_ruins',
    light: ['dusk', 'r'],
    tr: { kind: 'cut' },
    cam: push(960, 500, 1.24, 1.12, 2.78),
    actors: [
      L('veteran_2026', 920, {
        face: 1,
        prop: 'none',
        headTurnY: [0.2, 2.4, 0.3, -0.1],
        faceRender: face('leon', 'veteran_2026', [{ t: 0.0, emo: 'calm' }, { t: 2.3, emo: 'happy' }], 109),
      }),
    ],
    act: (c) => {
      c.stand('leon', 0, { stance: 'rest', still: true, expr: { brow: 'neutral', mouth: 'stoic' } });
    },
    deco: (c) => <GlowLight f={c.f} x={1460} y={560} r={540} color="#FFD9A0" strength={0.3} />,
    screen: (c) => (
      <g>
        <SceneGrade tone="dusk" strength={0.65} />
        <ClockSpin x={1700} y={200} r={80} hours={6 + c.t * 0.4} speed={0.2} />
        <KeyPhrase f={c.f} at={fr(2.25)} out={fr(2.75)} x={120} y={240} size={74} text="On time for every disaster" emph="TIME" />
      </g>
    ),
  },

  // 9b · "You've been on time for every disaster since."
  {
    s: 611.4,
    e: 614.3,
    set: 'set_raccoon_ruins',
    light: ['dusk', 'r'],
    tr: { kind: 'cut' },
    cam: push(940, 480, 1.06, 1.16, 2.9),
    actors: [
      L('veteran_2026', 920, {
        face: 1,
        prop: 'none',
        headTurnY: [0.2, 2.4, -0.1, -0.25],
        faceRender: face('leon', 'veteran_2026', [{ t: 0.0, emo: 'happy' }], 110),
      }),
    ],
    act: (c) => {
      c.stand('leon', 0, { stance: 'rest', still: true, expr: { brow: 'neutral', mouth: 'smile' } });
    },
    deco: (c) => <GlowLight f={c.f} x={1460} y={560} r={540} color="#FFD9A0" strength={0.3} />,
    screen: (c) => (
      <g>
        <SceneGrade tone="dusk" strength={0.65} />
        <ClockSpin x={1700} y={200} r={80} hours={7.1 + c.t * 0.4} speed={0.2} />
        <KeyPhrase f={c.f} at={fr(0.0)} out={fr(2.7)} x={120} y={240} size={74} text="On time for every disaster" emph="TIME" />
      </g>
    ),
  },

  // 10a · Canon mystery (NO jokes >= 613 s): distant red figure on rooftop
  {
    s: 614.3,
    e: 617.7,
    set: 'set_raccoon_ruins',
    light: ['dusk', 'r'],
    tr: { kind: 'cut' },
    cam: push(1180, 460, 1.0, 1.18, 3.4),
    actors: [
      L('veteran_2026', 840, {
        face: 1,
        prop: 'none',
        headTurn: [0.4, 2.8, 0.25, 0.45],
        faceRender: face('leon', 'veteran_2026', [{ t: 0.0, emo: 'calm' }, { t: 2.5, emo: 'calm', gaze: [0.5, -0.2] }], 111),
      }),
    ],
    act: (c) => {
      c.stand('leon', 0, { stance: 'rest', still: true, expr: { brow: 'neutral', mouth: 'stoic' } });
    },
    deco: (c) => (
      <g>
        <GlowLight f={c.f} x={1460} y={560} r={540} color="#FFD9A0" strength={0.32} />
        <g transform="translate(1320, 420)">
          <circle cx={0} cy={-38} r={9} fill="#9E1B32" />
          <path d="M -12 -26 L 12 -26 L 14 26 L -14 26 Z" fill="#9E1B32" />
        </g>
      </g>
    ),
    screen: () => <SceneGrade tone="dusk" strength={0.65} />,
  },

  // 10b · "What do you think?" + faint smile
  {
    s: 617.7,
    e: 621.15,
    set: 'set_raccoon_ruins',
    light: ['dusk', 'r'],
    tr: { kind: 'cut' },
    cam: push(880, 470, 1.24, 1.36, 3.45),
    actors: [
      L('veteran_2026', 840, {
        face: 1,
        prop: 'none',
        headTurn: [0.3, 2.6, 0.35, 0.1],
        faceRender: face('leon', 'veteran_2026', [{ t: 0.0, emo: 'calm', gaze: [0.4, 0] }, { t: 1.9, emo: 'smug' }], 112),
      }),
    ],
    act: (c) => {
      c.stand('leon', 0, { stance: 'rest', still: true, expr: { brow: 'neutral', mouth: 'smile' } });
    },
    deco: (c) => (
      <g>
        <GlowLight f={c.f} x={1460} y={560} r={540} color="#FFD9A0" strength={0.32} />
        <g transform="translate(1320, 420)">
          <circle cx={0} cy={-38} r={9} fill="#9E1B32" />
          <path d="M -12 -26 L 12 -26 L 14 26 L -14 26 Z" fill="#9E1B32" />
        </g>
      </g>
    ),
    screen: (c) => (
      <g>
        <SceneGrade tone="dusk" strength={0.65} />
        <KeyPhrase f={c.f} at={fr(1.9)} out={fr(3.4)} x={160} y={240} size={82} text="You and Ada?" emph="ADA" />
      </g>
    ),
  },

  // 11 · Finale: Leon & Grace walk into sunrise, brief SplitCompare fading out by 626 s, ambient life continues to 634 s
  {
    s: 621.15,
    e: 634.0,
    set: 'set_raccoon_ruins',
    light: ['dusk', 'r'],
    tr: { kind: 'cut' },
    cam: push(960, 540, 1.04, 0.96, 12.85),
    actors: [
      L('veteran_2026', 780, {
        face: 1,
        prop: 'none',
        faceRender: face('leon', 'veteran_2026', [{ t: 0.0, emo: 'calm' }, { t: 3.0, emo: 'calm', gaze: [0.5, 0] }, { t: 6.0, emo: 'calm' }, { t: 9.0, emo: 'calm', gaze: [0.4, -0.1] }], 113),
      }),
      C('grace', 'grace', 'requiem_2026', 980, {
        face: 1,
        prop: 'handlight',
        faceRender: face('grace', 'requiem_2026', [{ t: 0.0, emo: 'determined' }, { t: 3.0, emo: 'determined', gaze: [0.5, 0] }, { t: 6.1, emo: 'calm' }, { t: 9.1, emo: 'calm', gaze: [0.4, 0] }], 114),
      }),
    ],
    act: (c) => {
      c.walk('leon', 0.4, 1340, 10.5);
      c.walk('grace', 0.4, 1520, 10.5);
    },
    deco: (c) => (
      <g>
        <GlowLight f={c.f} x={1460} y={560} r={620} color="#FFE7B0" strength={0.42} />
        <Birds f={c.f} n={6} y={200} />
        <Motes f={c.f} n={32} color="rgba(255,240,200,0.5)" />
      </g>
    ),
    screen: (c) => (
      <g>
        <Bokeh f={c.f} n={14} color="#FFE7B0" />
        <SceneGrade tone="dusk" strength={0.65} />
        <SplitCompare
          f={c.f}
          at={6}
          out={Math.round((626.0 - 621.15) * FPS)}
          leftLabel="1998: ROOKIE"
          rightLabel="2026: VETERAN"
          leftBg="#162238"
          rightBg="#26211C"
          left={
            <g style={{ filter: charLight('dusk', 'r', 'matte') }}>
              <CwiRig id="leon" stage="rookie_1998" x={480} y={670} s={2.3} f={c.f} prop="none" faceRender={staticFace('leon', 'rookie_1998', 'determined')} />
            </g>
          }
          right={
            <g style={{ filter: charLight('dusk', 'r', 'matte') }}>
              <CwiRig id="leon" stage="veteran_2026" x={480} y={670} s={2.3} f={c.f} prop="none" faceRender={staticFace('leon', 'veteran_2026', 'calm')} />
            </g>
          }
        />
        <KeyPhrase f={c.f} at={fr(6.0)} out={fr(8.4)} x={140} y={240} size={78} text="Would you have signed?" emph="SIGNED" />
        <KeyPhrase f={c.f} at={fr(8.6)} out={fr(12.2)} x={140} y={240} size={86} text="Who's next?" emph="NEXT" underline />
      </g>
    ),
  },
];
