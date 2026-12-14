// Section 03: II - The Museum Precinct (133.06 - 193.42 s). set_rpd_hall; Marvin wounded on RIGHT abdomen; Ada shot cutaway.
import React from 'react';
import { interpolate } from 'remotion';
import { FPS, clamp } from '../../theme';
import { POSES } from '../../moves';
import { INK, lw, LightPool } from '../../look';
import { Callout, CaptionTag, InventoryHud } from '../../series/crazy_what_if/overlays';
import { Bokeh, GlowLight, SceneGrade } from '../../series/crazy_what_if/polish';
import { HudBar, KeyPhrase } from '../../series/crazy_what_if/typography';
import { CwiRig } from './leon_figures';
import type { ShotDef } from './direct';
import { L, C, push, still, fr, face } from './shotlib';

const KnifeIcon: React.FC = () => (
  <g transform="rotate(-35)">
    <rect x={-24} y={-5} width={16} height={10} rx={2} fill="#2A2622" stroke="#141110" strokeWidth={2.5} />
    <path d="M -8 -6 L 26 -6 L 34 0 Q 18 8 -8 6 Z" fill="#CBD5E1" stroke="#141110" strokeWidth={2.5} />
  </g>
);

const FakeBadgeIcon: React.FC = () => (
  <g>
    <rect x={-36} y={-24} width={72} height={48} rx={4} fill="#F8FAFC" stroke="#141110" strokeWidth={3} />
    <text x={0} y={8} textAnchor="middle" fontFamily="Comic Sans MS, cursive" fontWeight={700} fontSize={22} fill="#DC2626">F.B.I.</text>
  </g>
);

export const S03: ShotDef[] = [
  // 1 · R.P.D. hall reveal: Leon walks to goddess statue + medallion puzzle gag
  {
    s: 133.06,
    e: 140.14,
    set: 'set_rpd_hall',
    light: ['night', 'l'],
    tr: { kind: 'whip', dir: 1 },
    cam: push(960, 540, 1.0, 1.12, 7.08),
    actors: [
      L('rookie_1998', 460, {
        prop: 'flashlight',
        headTurnY: [2.8, 4.2, 0, -0.55],
        faceRender: face('leon', 'rookie_1998', [{ t: 0.2, emo: 'calm' }, { t: 3.2, emo: 'calm', gaze: [0.3, -0.5] }, { t: 5.3, emo: 'skeptical' }], 20),
      }),
    ],
    act: (c) => {
      c.walk('leon', 0.2, 860, 2.6);
      c.stand('leon', 2.8, { stance: 'rest', still: true, expr: { brow: 'arched', mouth: 'stoic' } });
    },
    sfx: [{ t: 0.1, id: 'whoosh_short', gain: -8 }],
    deco: (c) => {
      const med = interpolate(c.t, [5.0, 5.5], [0, 1], clamp);
      return (
        <g>
          <GlowLight f={c.f} x={320} y={240} r={520} color="#93C5FD" strength={0.28} />
          {med > 0.02 && (
            <g transform={`translate(1120, ${620 - med * 40}) scale(${med})`}>
              <circle cx={0} cy={0} r={54} fill="#94A3B8" stroke={INK()} strokeWidth={lw(4)} />
              <circle cx={0} cy={0} r={22} fill="#1E293B" stroke={INK()} strokeWidth={lw(3)} />
              <path d="M 14 -14 L 40 -36" stroke="#EF4444" strokeWidth={4} strokeDasharray="6 4" />
            </g>
          )}
        </g>
      );
    },
    screen: (c) => (
      <g>
        <Bokeh f={c.f} n={12} color="#93C5FD" />
        <SceneGrade tone="night" strength={0.65} />
        <Callout f={c.f} at={18} x={520} y={220} tx={960} ty={490} size={62} title="R.P.D." aside="former art museum" />
        <KeyPhrase f={c.f} at={fr(4.1)} out={fr(6.95)} x={140} y={840} size={74} text="Puzzles that open doors" emph="PUZZLES" />
      </g>
    ),
  },

  // 2 · "Normally, a rookie cop does paperwork. Your paperwork is a map with no exits."
  {
    s: 140.14,
    e: 144.2,
    set: 'set_rpd_hall',
    light: ['night', 'r'],
    tr: { kind: 'cut' },
    cam: push(960, 540, 1.12, 1.24, 4.06),
    actors: [
      L('rookie_1998', 880, {
        prop: 'none',
        headTurnY: [0.3, 1.2, 0.2, 0.35],
        faceRender: face('leon', 'rookie_1998', [{ t: 0.0, emo: 'calm' }, { t: 1.7, emo: 'tired' }], 21),
      }),
    ],
    act: (c) => {
      c.pose('leon', 0, POSES.carry, { expr: { brow: 'worried', mouth: 'stoic' } });
    },
    deco: (c) => <GlowLight f={c.f} x={1340} y={480} r={420} color="#FDE68A" strength={0.22} />,
    front: (c) => {
      const slide = interpolate(c.t, [0.8, 1.3], [900, 0], clamp);
      return (
        <g transform={`translate(${1260 + slide}, 580) rotate(-4)`}>
          <rect x={-160} y={-120} width={320} height={240} rx={4} fill="#EFE6D3" stroke={INK()} strokeWidth={lw(4)} />
          <rect x={-120} y={-80} width={240} height={160} fill="none" stroke="#475569" strokeWidth={4} />
          <line x1={-40} y1={-80} x2={-40} y2={80} stroke="#475569" strokeWidth={3} />
          <line x1={40} y1={-80} x2={40} y2={80} stroke="#475569" strokeWidth={3} />
          <text x={0} y={102} textAnchor="middle" fontFamily="Courier New, monospace" fontWeight={700} fontSize={18} fill="#B91C1C">EXITS: 0</text>
        </g>
      );
    },
    screen: (c) => (
      <g>
        <SceneGrade tone="night" strength={0.6} />
        <KeyPhrase f={c.f} at={fr(1.6)} out={fr(3.95)} x={140} y={240} size={80} text="A map with no exits" emph="EXITS" />
      </g>
    ),
  },

  // 3a · Marvin wounded on the floor, hands Leon his combat knife (+INV knife)
  {
    s: 144.2,
    e: 148.88,
    set: 'set_rpd_hall',
    light: ['night', 'l'],
    tr: { kind: 'cut' },
    cam: [
      { t: 0, x: 940, y: 560, z: 1.05 },
      { t: 2.2, x: 960, y: 600, z: 1.22, e: 'io' },
      { t: 4.68, x: 960, y: 600, z: 1.28 },
    ],
    actors: [
      C('marvin', 'marvin', 'wounded_1998', 740, {
        face: 1,
        prop: 'knife',
        headTurn: [0.5, 2.5, 0.2, 0.4],
        faceRender: face('marvin', 'wounded_1998', [{ t: 0.0, emo: 'pain' }, { t: 2.5, emo: 'determined', talk: true }], 22),
      }),
      L('rookie_1998', 1120, {
        face: -1,
        prop: 'none',
        headTurn: [0.5, 2.5, -0.3, -0.4],
        faceRender: face('leon', 'rookie_1998', [{ t: 0.1, emo: 'scared' }, { t: 3.1, emo: 'scared', gaze: [-0.6, 0.1] }], 23),
      }),
    ],
    act: (c) => {
      c.pose('marvin', 0, POSES.sit, { expr: { brow: 'worried', mouth: 'frown' } });
      c.pose('marvin', 2.0, POSES.reach, { dur: 0.6, expr: { brow: 'worried', mouth: 'talk' } });
      c.pose('leon', 0, POSES.kneel, { expr: { brow: 'worried', mouth: 'stoic' } });
      c.pose('leon', 2.2, POSES.reach, { dur: 0.5, expr: { brow: 'worried', mouth: 'stoic' } });
    },
    deco: (c) => <GlowLight f={c.f} x={480} y={420} r={420} color="#FDE68A" strength={0.2} />,
    screen: (c) => {
      const invAt = Math.round((146.61 - 144.2) * FPS);
      return (
        <g>
          <Bokeh f={c.f} n={10} color="#93C5FD" />
          <SceneGrade tone="night" strength={0.65} />
          <Callout f={c.f} at={6} out={110} x={430} y={240} tx={720} ty={560} size={56} title="Lt. Marvin Branagh" aside="R.P.D." />
          <InventoryHud
            f={c.f}
            at={Math.max(0, invAt - 6)}
            slots={2}
            x={1850}
            y={70}
            items={[{ key: 'knife', label: "Marvin's Knife", icon: <KnifeIcon />, at: invAt }]}
          />
        </g>
      );
    },
  },

  // 3b · Leon inspects Marvin's knife ("Hold on to that knife. It matters, six years from now.")
  {
    s: 148.88,
    e: 152.89,
    set: 'set_rpd_hall',
    light: ['night', 'l'],
    tr: { kind: 'cut' },
    cam: push(1060, 560, 1.24, 1.38, 4.01),
    actors: [
      C('marvin', 'marvin', 'wounded_1998', 740, {
        face: 1,
        prop: 'none',
        faceRender: face('marvin', 'wounded_1998', [{ t: 0.0, emo: 'determined', talk: true }, { t: 0.8, emo: 'determined', gaze: [0.5, -0.2] }], 24),
      }),
      L('rookie_1998', 1100, {
        face: -1,
        prop: 'knife',
        headTurn: [0.2, 2.2, -0.35, -0.1],
        faceRender: face('leon', 'rookie_1998', [{ t: 0.0, emo: 'scared', gaze: [-0.4, 0.2] }, { t: 2.5, emo: 'determined' }], 25),
      }),
    ],
    act: (c) => {
      c.pose('marvin', 0, POSES.sit, { expr: { brow: 'worried', mouth: 'frown' } });
      c.pose('leon', 0, POSES.carry, { expr: { brow: 'worried', mouth: 'stoic' } });
    },
    screen: (c) => (
      <g>
        <Bokeh f={c.f} n={10} color="#93C5FD" />
        <SceneGrade tone="night" strength={0.65} />
        <KeyPhrase f={c.f} at={fr(2.5)} out={fr(3.95)} x={180} y={240} size={78} text="Hold on to that knife" emph="KNIFE" underline />
      </g>
    ),
  },

  // 4 · Dark beat: Marvin bitten, Leon stands and walks away (no jokes)
  {
    s: 152.89,
    e: 158.71,
    set: 'set_rpd_hall',
    light: ['night', 'l'],
    letterbox: true,
    tr: { kind: 'cut' },
    cam: push(960, 560, 1.18, 1.0, 5.82),
    tint: { color: '#0b182a', opacity: 0.22 },
    actors: [
      C('marvin', 'marvin', 'wounded_1998', 740, {
        face: 1,
        prop: 'none',
        faceRender: face('marvin', 'wounded_1998', [{ t: 0.0, emo: 'pain' }, { t: 2.3, emo: 'grief', talk: true }], 26),
      }),
      L('rookie_1998', 1120, {
        face: 1,
        prop: 'knife',
        faceRender: face('leon', 'rookie_1998', [{ t: 0.0, emo: 'calm' }, { t: 2.4, emo: 'sad' }, { t: 3.8, emo: 'grief' }], 27),
      }),
    ],
    act: (c) => {
      c.pose('marvin', 0, POSES.sitSlump, { dur: 1.4, expr: { brow: 'worried', mouth: 'frown' } });
      c.move('leon', 0.2, 'getUp');
      c.walk('leon', 2.0, 1520, 2.8, { face: 1 });
    },
    screen: (c) => (
      <g>
        <Bokeh f={c.f} n={8} color="#93C5FD" />
        <SceneGrade tone="night" strength={0.75} />
      </g>
    ),
  },

  // 5a · Mr. X enters slowly (never runs)
  {
    s: 158.71,
    e: 164.5,
    set: 'set_rpd_hall',
    light: ['night', 'l'],
    tr: { kind: 'cut' },
    cam: push(860, 520, 1.0, 1.15, 5.79),
    actors: [
      C('mr_x', 'mr_x', 'tyrant_1998', 680, {
        face: 1,
        prop: 'none',
        faceRender: face('mr_x', 'tyrant_1998', [{ t: 0.0, emo: 'neutral' }, { t: 3.0, emo: 'neutral', gaze: [0.5, 0] }], 28),
      }),
      L('rookie_1998', 1280, {
        face: -1,
        prop: 'pistol',
        faceRender: face('leon', 'rookie_1998', [{ t: 0.0, emo: 'calm' }, { t: 1.1, emo: 'scared' }, { t: 4.1, emo: 'scared', gaze: [-0.6, 0] }], 29),
      }),
    ],
    act: (c) => {
      c.walk('mr_x', 0.2, 860, 5.2, { face: 1 });
      c.stand('leon', 0, { stance: 'guard', face: -1, expr: { brow: 'arched', mouth: 'gasp' } });
    },
    fx: [
      { t: 1.0, kind: 'shake', power: 1.2 },
      { t: 1.0, kind: 'sfx', id: 'heavy_impact', gain: -8 },
      { t: 2.4, kind: 'shake', power: 1.2 },
      { t: 2.4, kind: 'sfx', id: 'heavy_impact', gain: -8 },
      { t: 3.8, kind: 'shake', power: 1.2 },
      { t: 3.8, kind: 'sfx', id: 'heavy_impact', gain: -8 },
    ],
    screen: (c) => (
      <g>
        <Bokeh f={c.f} n={14} color="#93C5FD" />
        <SceneGrade tone="night" strength={0.7} />
        <HudBar f={c.f} at={fr(1.1)} out={fr(5.7)} x={80} y={960} label="Threat" value={0.4} color="#E0321F" />
      </g>
    ),
  },

  // 5b · Mr. X Callout + Leon sprints right
  {
    s: 164.5,
    e: 169.81,
    set: 'set_rpd_hall',
    light: ['night', 'l'],
    tr: { kind: 'cut' },
    follow: { id: 'leon', k: 0.7, offX: -120 },
    actors: [
      C('mr_x', 'mr_x', 'tyrant_1998', 860, {
        face: 1,
        prop: 'none',
        faceRender: face('mr_x', 'tyrant_1998', [{ t: 0.0, emo: 'neutral', gaze: [0.4, 0] }, { t: 3.0, emo: 'neutral', gaze: [0.6, 0] }], 30),
      }),
      L('rookie_1998', 1240, {
        face: 1,
        prop: 'pistol',
        faceRender: face('leon', 'rookie_1998', [{ t: 0.0, emo: 'scared' }, { t: 2.2, emo: 'shocked', beat: true }, { t: 4.1, emo: 'scared' }], 31),
      }),
    ],
    act: (c) => {
      c.walk('mr_x', 0, 1020, 5.0, { face: 1 });
      c.run('leon', 0.4, 1780, 3.6, { face: 1 });
    },
    screen: (c) => (
      <g>
        <Bokeh f={c.f} n={14} color="#93C5FD" />
        <SceneGrade tone="night" strength={0.7} />
        <Callout f={c.f} at={12} x={410} y={200} tx={770} ty={350} size={64} title="Mr. X" aside="Tyrant, never runs" />
        <HudBar f={c.f} at={fr(2.2)} out={fr(5.2)} x={80} y={960} label="Threat" value={0.9} color="#E0321F" />
        <KeyPhrase f={c.f} at={fr(4.1)} out={fr(5.25)} x={180} y={240} size={84} text="He never runs" aside="he doesn't need to" emph="NEVER" />
      </g>
    ),
  },

  // 6 · Ada Wong intro + RED FLAG + fake F.B.I. badge aside
  {
    s: 169.81,
    e: 177.87,
    set: 'set_rpd_hall',
    light: ['night', 'r'],
    tr: { kind: 'cut' },
    cam: push(960, 540, 1.02, 1.14, 8.06),
    actors: [
      L('rookie_1998', 740, {
        face: 1,
        prop: 'pistol',
        headTurn: [1.5, 4.5, 0.35, -0.15],
        faceRender: face('leon', 'rookie_1998', [{ t: 0.0, emo: 'calm' }, { t: 3.0, emo: 'calm', gaze: [0.5, 0] }, { t: 4.7, emo: 'skeptical' }], 32),
      }),
      C('ada', 'ada', 're2_1998', 1420, {
        face: -1,
        prop: 'pistol',
        faceRender: face('ada', 're2_1998', [{ t: 0.0, emo: 'smug' }, { t: 3.0, emo: 'smug', gaze: [-0.5, 0] }, { t: 4.7, emo: 'calm', talk: true }], 33),
      }),
    ],
    act: (c) => {
      c.walk('ada', 0.2, 1140, 2.0, { face: -1 });
      c.pose('ada', 2.2, POSES.reach, { dur: 0.45, expr: { brow: 'neutral', mouth: 'smile' } });
      c.stand('leon', 0, { stance: 'rest', still: true, expr: { brow: 'furrowed', mouth: 'stoic' } });
    },
    deco: (c) => <GlowLight f={c.f} x={1280} y={480} r={420} color="#FDE68A" strength={0.22} />,
    screen: (c) => {
      const fTag = Math.round((174.38 - 169.81) * FPS);
      const fFake = Math.round((177.12 - 169.81) * FPS);
      return (
        <g>
          <SceneGrade tone="night" strength={0.65} />
          <Callout f={c.f} at={24} x={1440} y={220} tx={1140} ty={420} size={62} title="Ada Wong" aside={'"F.B.I." (sure)'} />
          <CaptionTag f={c.f} at={fTag} x={1440} y={400} lines={['RED FLAG']} color="#EF4444" />
          {c.f >= fFake && (
            <g transform="translate(960, 620) scale(1.6)">
              <FakeBadgeIcon />
            </g>
          )}
        </g>
      );
    },
  },

  // 7 · Sewer lab walkway: Annette fires, Leon dives in front of bullet (NegativeImpactFrame + FlashPop, NO wound drawn)
  {
    s: 177.87,
    e: 184.14,
    set: 'set_lab_train',
    light: ['night', 'l'],
    tr: { kind: 'cut' },
    cam: [
      { t: 0, x: 960, y: 540, z: 1.0 },
      { t: 3.1, x: 960, y: 540, z: 1.08 },
      { t: 3.6, x: 1120, y: 520, z: 1.32, e: 'out' },
      { t: 6.27, x: 1120, y: 520, z: 1.36 },
    ],
    actors: [
      L('rookie_1998', 660, {
        face: 1,
        prop: 'pistol',
        faceRender: face('leon', 'rookie_1998', [{ t: 0.0, emo: 'calm' }, { t: 3.6, emo: 'pain', beat: true }], 34),
      }),
      C('ada', 'ada', 're2_1998', 1120, {
        face: 1,
        prop: 'pistol',
        headTurn: [3.2, 4.0, 0.3, -0.5],
        faceRender: face('ada', 're2_1998', [{ t: 0.0, emo: 'shocked' }, { t: 0.35, emo: 'smug' }, { t: 3.3, emo: 'smug', gaze: [-0.4, 0.2] }], 35),
      }),
    ],
    act: (c) => {
      c.walk('ada', 0, 1200, 2.8, { face: 1 });
      c.run('leon', 2.4, 960, 1.0, { face: 1 });
      c.react('leon', 3.45, 'knockdown', { expr: { brow: 'furrowed', mouth: 'gasp' } });
      c.stand('ada', 3.45, { stance: 'rest', face: -1, expr: { brow: 'arched', mouth: 'gasp' } });
    },
    fx: [
      { t: 3.45, kind: 'negative', frames: 2 },
      { t: 3.52, kind: 'flash', color: '#ffffff', power: 3 },
      { t: 3.45, kind: 'shake', power: 3 },
      { t: 3.45, kind: 'badge', x: 1200, y: 400, badge: 'alert', hold: 42 },
      { t: 3.45, kind: 'sfx', id: 'heavy_impact', gain: -5 },
    ],
    deco: (c) => <GlowLight f={c.f} x={1080} y={320} r={420} color="#F87171" strength={0.28} />,
    screen: (c) => (
      <g>
        <SceneGrade tone="night" strength={0.65} />
        <KeyPhrase f={c.f} at={fr(0.2)} out={fr(3.4)} x={140} y={240} size={80} text="Not the F.B.I." emph="NOT" />
        <KeyPhrase f={c.f} at={fr(3.6)} out={fr(6.15)} x={140} y={240} size={78} text="You take the bullet" emph="BULLET" underline />
      </g>
    ),
  },

  // 8 · Sherry Birkin clutching pendant + giant mutated G-Birkin shadow passing on wall
  {
    s: 184.14,
    e: 193.42,
    set: 'set_lab_train',
    light: ['night', 'l'],
    tr: { kind: 'cut' },
    cam: push(960, 560, 1.08, 1.2, 9.28),
    actors: [
      L('rookie_1998', 740, {
        face: 1,
        prop: 'pistol',
        faceRender: face('leon', 'rookie_1998', [{ t: 0.0, emo: 'calm' }, { t: 1.4, emo: 'tender' }, { t: 4.4, emo: 'tender', gaze: [0.5, 0.2] }, { t: 6.6, emo: 'determined' }], 36),
      }),
      C('sherry', 'sherry', 'child_1998', 1120, {
        face: -1,
        prop: 'pendant',
        gazeY: [0, 4.0, -0.4, -0.7],
        faceRender: face('sherry', 'child_1998', [{ t: 0.0, emo: 'scared' }, { t: 3.0, emo: 'scared', gaze: [-0.6, -0.4] }, { t: 6.0, emo: 'scared', gaze: [-0.4, -0.2] }], 37),
      }),
    ],
    act: (c) => {
      c.pose('leon', 0.2, POSES.kneel, { dur: 0.6, expr: { brow: 'worried', mouth: 'stoic' } });
      c.pose('sherry', 0, POSES.carry, { expr: { brow: 'worried', mouth: 'stoic' } });
    },
    deco: (c) => {
      const shX = interpolate(c.t, [2.0, 7.5], [1900, 1280], clamp);
      return (
        <g transform={`translate(${shX}, 380)`} opacity={0.45}>
          {/* giant G-Birkin mutated shoulder + eye silhouette */}
          <path d="M -180 540 L -140 160 Q -40 40 90 120 Q 170 20 240 180 L 260 540 Z" fill="#090304" />
          <ellipse cx={120} cy={170} rx={26} ry={18} fill="#F97316" opacity={0.65} />
        </g>
      );
    },
    screen: (c) => (
      <g>
        <Bokeh f={c.f} n={12} color="#93C5FD" />
        <SceneGrade tone="night" strength={0.65} />
        <Callout f={c.f} at={36} x={1440} y={240} tx={1120} ty={590} size={60} title="Sherry Birkin" aside="twelve, braver than you" />
        <KeyPhrase f={c.f} at={fr(3.8)} out={fr(6.3)} x={140} y={240} size={80} text="Remember Sherry" emph="SHERRY" />
        <KeyPhrase f={c.f} at={fr(6.5)} out={fr(9.1)} x={140} y={240} size={78} text="Day one isn't over" emph="OVER" />
      </g>
    ),
  },
];
