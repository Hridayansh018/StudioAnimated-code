// Section 04: III - The Last Train (193.42 - 247.07 s). set_lab_train -> missile flash -> set_gov_room (Benford).
import React from 'react';
import { interpolate } from 'remotion';
import { FPS, clamp } from '../../theme';
import { POSES } from '../../moves';
import { INK, lw, LightPool } from '../../look';
import { Callout, ListDrop, Newspaper, Polaroid, Stamp, Tally } from '../../series/crazy_what_if/overlays';
import { Bokeh, Embers, GlowLight, SceneGrade } from '../../series/crazy_what_if/polish';
import { CounterBadge, KeyPhrase, SourceTag } from '../../series/crazy_what_if/typography';
import { charLight } from '../../lighting';
import { MapCircle, MapView, Route, makeMap } from '../../series/crazy_what_if/maps';
import { CwiRig } from './leon_figures';
import type { ShotDef } from './direct';
import { L, C, push, still, fr, face, staticFace } from './shotlib';

const ESCAPE_MAP = makeMap({
  w: 3200,
  h: 2000,
  seed: 44,
  islands: [{ x: 1600, y: 1000, rx: 1400, ry: 880, rough: 0.14 }],
  roads: 5,
  places: {
    lab: { x: 880, y: 1120, label: 'Underground Lab', kind: 'poi' },
    tunnel: { x: 1640, y: 940, label: 'Rail Tunnel', kind: 'town' },
    outskirts: { x: 2440, y: 680, label: 'Outskirts', kind: 'city' },
  },
});

export const S04: ShotDef[] = [
  // 1 · Secret Umbrella lab catwalk + deadpan unimpressed stare
  {
    s: 193.42,
    e: 202.08,
    set: 'set_lab_train',
    light: ['ember', 'r'],
    tr: { kind: 'flash', color: '#ff4444' },
    cam: [
      { t: 0, x: 900, y: 540, z: 1.0 },
      { t: 2.6, x: 1000, y: 540, z: 1.08 },
      { t: 3.1, x: 1000, y: 460, z: 1.38, e: 'out' },
      { t: 8.66, x: 1000, y: 460, z: 1.42 },
    ],
    actors: [
      L('rookie_1998', 540, {
        prop: 'flashlight',
        headTurn: [2.6, 3.3, 0.35, 0],
        faceRender: face('leon', 'rookie_1998', [{ t: 0.0, emo: 'calm' }, { t: 2.9, emo: 'skeptical' }, { t: 4.1, emo: 'tired' }, { t: 6.8, emo: 'sad' }], 40),
      }),
    ],
    act: (c) => {
      c.walk('leon', 0.2, 1000, 2.4);
      c.stand('leon', 2.6, { stance: 'rest', still: true, expr: { brow: 'neutral', mouth: 'stoic' } });
    },
    deco: (c) => <GlowLight f={c.f} x={1500} y={240} r={540} color="#EF4444" strength={0.35} flicker={0.4} />,
    screen: (c) => (
      <g>
        <Embers f={c.f} n={40} color="#FCA5A5" />
        <SceneGrade tone="ember" strength={0.75} />
        <Callout f={c.f} at={24} out={fr(6.2)} x={480} y={240} tx={920} ty={420} size={58} title="Underground Lab" aside="under the city" />
        <KeyPhrase f={c.f} at={fr(6.8)} out={fr(8.55)} x={140} y={240} size={82} text="No home anymore" emph="HOME" />
      </g>
    ),
  },

  // 2 · Dark beat: Ada's fall into the shaft (played straight, no jokes)
  {
    s: 202.08,
    e: 212.21,
    set: 'set_lab_train',
    light: ['ember', 'r'],
    letterbox: true,
    tr: { kind: 'cut' },
    cam: push(960, 560, 1.04, 1.24, 10.13),
    tint: { color: '#090306', opacity: 0.28 },
    actors: [
      L('rookie_1998', 840, {
        face: 1,
        prop: 'none',
        faceRender: face('leon', 'rookie_1998', [{ t: 0.0, emo: 'furious' }, { t: 4.1, emo: 'shocked', beat: true }, { t: 5.8, emo: 'grief' }, { t: 8.8, emo: 'grief', gaze: [0.3, 0.5] }], 41),
      }),
      C('ada', 'ada', 're2_1998', 1120, {
        face: -1,
        prop: 'none',
        alpha: [5.5, 7.2, 1, 0],
        faceRender: face('ada', 're2_1998', [{ t: 0.0, emo: 'scared' }, { t: 3.0, emo: 'scared', gaze: [-0.4, -0.4] }], 42),
      }),
    ],
    act: (c) => {
      c.pose('leon', 0, POSES.kneelBow, { expr: { brow: 'worried', mouth: 'gasp' } });
      c.pose('leon', 1.2, POSES.reach, { dur: 0.6, expr: { brow: 'worried', mouth: 'gasp' } });
      c.pose('ada', 0, POSES.reachUp, { expr: { brow: 'worried', mouth: 'gasp' } });
      c.pose('ada', 4.6, POSES.lifted, { dur: 2.2, lift: 0, liftTo: -980, ease: 'in', expr: { brow: 'arched', mouth: 'gasp' } });
    },
    sfx: [{ t: 4.8, id: 'wind_howl', gain: -8 }],
    screen: (c) => (
      <g>
        <Embers f={c.f} n={35} color="#FCA5A5" />
        <SceneGrade tone="ember" strength={0.85} />
        <KeyPhrase f={c.f} at={fr(8.6)} out={fr(10.0)} x={140} y={240} size={76} text="You never see her land" emph="NEVER" />
      </g>
    ),
  },

  // 3 · Train escape map beat: lab -> tunnel -> outskirts
  {
    s: 212.21,
    e: 215.64,
    hideGroundProps: true,
    noSafeFrame: true,
    light: ['day', 'l'],
    tr: { kind: 'cut' },
    cam: still(960, 540, 1.0),
    actors: [],
    screen: (c) => (
      <g>
        <MapView
          f={c.f}
          map={ESCAPE_MAP}
          cam={[
            { at: 0, x: 1120, y: 1060, zoom: 0.85 },
            { at: 90, x: 2240, y: 740, zoom: 0.95 },
          ]}
        >
          <Route f={c.f} at={4} dur={70} way={['lab', 'tunnel', 'outskirts']} vehicle="car" carColor="#334155" />
          <MapCircle f={c.f} at={64} x={2440} y={680} r={90} label="escaped" />
        </MapView>
        <KeyPhrase f={c.f} at={fr(0.1)} out={fr(3.3)} x={110} y={220} size={78} text="The last train out" emph="LAST" />
      </g>
    ),
  },

  // 4 · Missile destroys Raccoon City: flash + mushroom cloud + Newspaper + Tally "1 day" + Cities lost counter
  {
    s: 215.64,
    e: 223.58,
    hideGroundProps: true,
    noSafeFrame: true,
    light: ['dusk', 'r'],
    tr: { kind: 'cut' },
    cam: push(960, 540, 1.0, 1.12, 7.94),
    actors: [],
    fx: [
      { t: 0.6, kind: 'flash', color: '#ffffff', power: 3 },
      { t: 0.6, kind: 'shake', power: 2 },
      { t: 0.6, kind: 'sfx', id: 'heavy_impact', gain: -6 },
    ],
    deco: (c) => {
      const rise = interpolate(c.t, [0.7, 5.5], [0, 1], clamp);
      return (
        <g>
          <rect x={0} y={0} width={1920} height={1080} fill="#1E293B" />
          <rect x={0} y={760} width={1920} height={320} fill="#0F172A" />
          {c.t >= 0.55 && <GlowLight f={c.f} x={960} y={680} r={780} color="#FB923C" strength={0.55} />}
          {/* distant city skyline */}
          {Array.from({ length: 16 }).map((_, k) => (
            <rect key={k} x={180 + k * 96} y={760 - (90 + ((k * 53) % 140))} width={76} height={90 + ((k * 53) % 140)} fill="#090D16" />
          ))}
          {/* rising mushroom cloud */}
          <g transform={`translate(960, ${760 - rise * 420}) scale(${0.4 + rise * 0.9})`}>
            <rect x={-45} y={0} width={90} height={460} fill="#F97316" opacity={0.85} />
            <ellipse cx={0} cy={0} rx={240} ry={110} fill="#FB923C" stroke={INK()} strokeWidth={lw(4)} />
            <ellipse cx={0} cy={-35} rx={180} ry={80} fill="#FDE047" opacity={0.75} />
          </g>
        </g>
      );
    },
    screen: (c) => (
      <g>
        <Embers f={c.f} n={60} color="#FB923C" />
        <SceneGrade tone="dusk" strength={0.8} />
        <SourceTag f={c.f} at={fr(0.2)} out={fr(7.7)} text="Resident Evil 3 · 1999" />
        <Newspaper
          f={c.f}
          at={Math.round((218.0 - 215.64) * FPS)}
          x={520}
          y={540}
          w={480}
          masthead="Raccoon Times"
          headline={['CITY DESTROYED']}
          subhead="Government containment complete"
          photo={<rect width={420} height={200} fill="#475569" />}
        />
        <Tally f={c.f} at={Math.round((220.64 - 215.64) * FPS)} x={1360} y={320} count={1} label="days on the job" />
        <CounterBadge f={c.f} at={fr(6.4)} out={fr(7.85)} x={1560} y={880} label="Cities lost" steps={[{ at: 0, n: 0 }, { at: fr(6.6), n: 1 }]} of={1} />
      </g>
    ),
  },

  // 5 · "Remember that cloud. You'll be back here."
  {
    s: 223.58,
    e: 226.22,
    set: 'set_raccoon_ruins',
    light: ['dusk', 'r'],
    tr: { kind: 'cut' },
    cam: push(960, 480, 1.05, 1.24, 2.64),
    actors: [],
    screen: (c) => (
      <g>
        <Embers f={c.f} n={35} color="#D6D3D1" speed={0.8} />
        <SceneGrade tone="dusk" strength={0.7} />
        <circle cx={960} cy={460} r={160} fill="none" stroke="#DC2626" strokeWidth={10} strokeDasharray="960" strokeDashoffset={960 * (1 - Math.min(1, c.t / 1.5))} />
        <KeyPhrase f={c.f} at={fr(1.2)} out={fr(2.58)} x={160} y={240} size={80} text="You'll be back here" emph="BACK" underline />
      </g>
    ),
  },

  // 6 · Government interview room: Benford recruits Leon + Polaroid "Remember his face"
  {
    s: 226.22,
    e: 234.1,
    set: 'set_gov_room',
    light: ['dusk', 'l'],
    tr: { kind: 'cut' },
    cam: [
      { t: 0, x: 960, y: 540, z: 1.0 },
      { t: 4.5, x: 960, y: 540, z: 1.06 },
      { t: 5.5, x: 1180, y: 460, z: 1.32, e: 'out' },
      { t: 7.88, x: 1180, y: 460, z: 1.36 },
    ],
    actors: [
      L('rookie_1998', 680, {
        face: 1,
        prop: 'none',
        faceRender: face('leon', 'rookie_1998', [{ t: 0.0, emo: 'calm' }, { t: 3.0, emo: 'calm', gaze: [0.5, 0] }, { t: 5.3, emo: 'tired' }], 43),
      }),
      C('benford', 'benford', 'recruiter_1998', 1480, {
        face: -1,
        prop: 'folder',
        faceRender: face('benford', 'recruiter_1998', [{ t: 0.0, emo: 'calm' }, { t: 3.0, emo: 'calm', gaze: [-0.5, 0] }, { t: 5.2, emo: 'calm', talk: true }, { t: 6.7, emo: 'tender' }], 44),
      }),
    ],
    act: (c) => {
      c.pose('leon', 0, POSES.sit, { expr: { brow: 'worried', mouth: 'stoic' } });
      c.walk('benford', 0.2, 1220, 2.2, { face: -1 });
      c.pose('benford', 2.4, POSES.sit, { dur: 0.6, expr: { brow: 'neutral', mouth: 'stoic' } });
    },
    deco: (c) => <GlowLight f={c.f} x={960} y={240} r={540} color="#FDE68A" strength={0.28} />,
    screen: (c) => (
      <g>
        <Bokeh f={c.f} n={10} color="#FDE68A" />
        <SceneGrade tone="dusk" strength={0.55} />
        <SourceTag f={c.f} at={fr(5.3)} out={fr(7.8)} text="Resident Evil 6 · 2012" />
        <Callout f={c.f} at={Math.round((231.36 - 226.22) * FPS)} out={195} x={1440} y={240} tx={1220} ty={430} size={60} title="Adam Benford" aside="government recruiter" />
        <Polaroid f={c.f} at={Math.round((232.8 - 226.22) * FPS)} x={420} y={360} w={280} caption="Adam Benford" clip>
          <g style={{ filter: charLight('dusk', 'l', 'matte') }}>
            <CwiRig id="benford" stage="recruiter_1998" x={122} y={230} s={0.9} prop="none" faceRender={staticFace('benford', 'recruiter_1998', 'calm')} />
          </g>
        </Polaroid>
        <KeyPhrase f={c.f} at={fr(6.5)} out={fr(7.82)} x={960} y={200} anchor="middle" size={74} text="Remember his face" emph="FACE" />
      </g>
    ),
  },

  // 7 · The deal: ListDrop ticks in ("Sherry: protected; you: hired; vacation: no")
  {
    s: 234.1,
    e: 241.25,
    set: 'set_gov_room',
    light: ['dusk', 'l'],
    tr: { kind: 'cut' },
    cam: push(940, 520, 1.05, 1.15, 7.15),
    actors: [
      L('rookie_1998', 680, {
        face: 1,
        prop: 'folder',
        headTurnY: [1.5, 3.0, 0.2, -0.2],
        faceRender: face('leon', 'rookie_1998', [{ t: 0.0, emo: 'calm' }, { t: 2.3, emo: 'skeptical' }, { t: 5.3, emo: 'skeptical', gaze: [0.4, -0.1] }], 45),
      }),
      C('benford', 'benford', 'recruiter_1998', 1240, {
        face: -1,
        prop: 'none',
        faceRender: face('benford', 'recruiter_1998', [{ t: 0.0, emo: 'calm' }, { t: 2.2, emo: 'determined', talk: true }, { t: 5.2, emo: 'determined', gaze: [-0.4, 0] }], 46),
      }),
    ],
    act: (c) => {
      c.pose('leon', 0, POSES.carry, { expr: { brow: 'worried', mouth: 'stoic' } });
      c.stand('benford', 0, { stance: 'rest', still: true, expr: { brow: 'neutral', mouth: 'stoic' } });
    },
    deco: (c) => <GlowLight f={c.f} x={960} y={240} r={540} color="#FDE68A" strength={0.28} />,
    screen: (c) => (
      <g>
        <SceneGrade tone="dusk" strength={0.55} />
        <ListDrop
          f={c.f}
          at={12}
          x={1240}
          y={160}
          w={600}
          title="The deal"
          items={[
            { text: 'Sherry: protected', tickAt: 22 },
            { text: 'You: hired', tickAt: 52 },
            { text: 'Vacation: no', tickAt: 94 },
          ]}
        />
        <KeyPhrase f={c.f} at={fr(5.3)} out={fr(7.05)} x={140} y={240} size={76} text="Everybody knows" aside="it's a trade" emph="TRADE" />
      </g>
    ),
  },

  // 8 · Signing & Stamp "PROPERTY OF THE U.S. GOV"
  {
    s: 241.25,
    e: 247.07,
    set: 'set_gov_room',
    light: ['dusk', 'l'],
    tr: { kind: 'cut' },
    cam: push(960, 540, 1.1, 1.24, 5.82),
    actors: [
      L('rookie_1998', 760, {
        face: 1,
        prop: 'none',
        faceRender: face('leon', 'rookie_1998', [{ t: 0.0, emo: 'calm' }, { t: 1.0, emo: 'determined' }, { t: 2.3, emo: 'tired' }], 47),
      }),
      C('benford', 'benford', 'recruiter_1998', 1160, {
        face: -1,
        prop: 'folder',
        faceRender: face('benford', 'recruiter_1998', [{ t: 0.0, emo: 'calm' }, { t: 3.0, emo: 'calm', gaze: [-0.4, 0] }], 48),
      }),
    ],
    act: (c) => {
      c.pose('leon', 0, POSES.reach, { dur: 0.5, expr: { brow: 'neutral', mouth: 'stoic' } });
      c.stand('leon', 1.4, { stance: 'rest', expr: { brow: 'neutral', mouth: 'stoic' } });
      c.pose('benford', 1.4, POSES.reach, { dur: 0.6, expr: { brow: 'neutral', mouth: 'smile' } });
    },
    deco: (c) => <GlowLight f={c.f} x={960} y={240} r={540} color="#FDE68A" strength={0.28} />,
    screen: (c) => (
      <g>
        <SceneGrade tone="dusk" strength={0.55} />
        <Stamp f={c.f} at={Math.round((243.47 - 241.25) * FPS)} x={960} y={320} text="U.S. GOVERNMENT" size={68} rot={-8} />
        <KeyPhrase f={c.f} at={fr(2.3)} out={fr(5.7)} x={140} y={220} size={76} text="Property of Uncle Sam" emph="UNCLE" />
      </g>
    ),
  },
];
