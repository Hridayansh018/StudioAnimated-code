// Section 09: VIII - Tall Oaks (492.31 - 557.76 s). dso_2013; Benford president_2013; dark bar beat; motorcycle.
import React from 'react';
import { interpolate } from 'remotion';
import { FPS, clamp } from '../../theme';
import { POSES } from '../../moves';
import { INK, lw, LightPool } from '../../look';
import { SpeedLines } from '../../kit';
import { Rain, Motes } from '../../series/crazy_what_if/ambient';
import { AgeCounter, Callout, CaptionTag, InventoryHud, ListDrop, Polaroid, Poster } from '../../series/crazy_what_if/overlays';
import { Bokeh, GlowLight, SceneGrade } from '../../series/crazy_what_if/polish';
import { CounterBadge, HudBar, KeyPhrase, PortraitRow, SourceTag } from '../../series/crazy_what_if/typography';
import { charLight } from '../../lighting';
import { CalendarFlip } from '../../series/crazy_what_if/timelapse';
import { MapView, PinDrop, Route, Ticker, makeMap } from '../../series/crazy_what_if/maps';
import { CwiRig } from './leon_figures';
import { Motorcycle } from './leon_props';
import { GROUND } from './leon_sets';
import type { ShotDef } from './direct';
import { L, C, push, still, fr, face, staticFace } from './shotlib';

const CHINA_MAP = makeMap({
  w: 3200,
  h: 2000,
  seed: 91,
  islands: [
    { x: 840, y: 880, rx: 600, ry: 480, rough: 0.16 },
    { x: 2360, y: 1020, rx: 680, ry: 520, rough: 0.18 },
  ],
  roads: 4,
  places: {
    talloaks: { x: 880, y: 840, label: 'Tall Oaks', kind: 'city' },
    china: { x: 2360, y: 1020, label: 'Lanshiang', kind: 'city' },
  },
});

const ALCATRAZ_MAP = makeMap({
  w: 3200,
  h: 2000,
  seed: 95,
  islands: [
    { x: 1600, y: 1040, rx: 420, ry: 280, rough: 0.22 },
  ],
  roads: 3,
  places: {
    alcatraz: { x: 1600, y: 1040, label: 'Alcatraz', kind: 'poi' },
  },
});

const BikeIcon: React.FC = () => (
  <g transform="scale(0.32)">
    <Motorcycle x={0} y={10} />
  </g>
);

export const S09: ShotDef[] = [
  // 1 · Tall Oaks rain colonnade (age 36, 2013) + dso_2013 Leon
  {
    s: 492.31,
    e: 498.0,
    set: 'set_tall_oaks',
    light: ['night', 'r'],
    tr: { kind: 'dip', half: 8 },
    cam: push(960, 540, 1.0, 1.12, 5.69),
    actors: [
      L('dso_2013', 560, {
        prop: 'pistol',
        faceRender: face('leon', 'dso_2013', [{ t: 0.3, emo: 'calm' }, { t: 1.7, emo: 'smug' }], 90),
      }),
    ],
    act: (c) => {
      c.walk('leon', 0.2, 920, 2.4);
      c.stand('leon', 2.6, { stance: 'rest', still: true, expr: { brow: 'neutral', mouth: 'stoic' } });
    },
    deco: (c) => <GlowLight f={c.f} x={1560} y={420} r={540} color="#FFE3A0" strength={0.32} />,
    screen: (c) => (
      <g>
        <Bokeh f={c.f} n={14} color="#93C5FD" />
        <SceneGrade tone="night" strength={0.65} />
        <SourceTag f={c.f} at={fr(0.2)} out={fr(5.5)} text="Resident Evil 6 · 2012" />
        <AgeCounter f={c.f} at={4} from={36} to={36} x={70} y={70} />
        <AgeCounter f={c.f} at={8} label="YEAR" from={2013} to={2013} x={70} y={175} />
        <KeyPhrase f={c.f} at={fr(1.7)} out={fr(5.5)} x={110} y={320} size={78} text="Stand very still" emph="STILL" />
      </g>
    ),
  },

  // 2 · President Benford at lectern + Callout
  {
    s: 498.0,
    e: 504.76,
    set: 'set_tall_oaks',
    light: ['night', 'r'],
    tr: { kind: 'cut' },
    cam: push(960, 520, 1.04, 1.18, 6.76),
    actors: [
      C('benford', 'benford', 'president_2013', 1040, {
        face: -1,
        prop: 'none',
        faceRender: face('benford', 'president_2013', [{ t: 0.1, emo: 'determined', talk: true }, { t: 3.1, emo: 'determined', gaze: [-0.4, 0] }], 91),
      }),
      L('dso_2013', 560, {
        face: 1,
        prop: 'none',
        headTurn: [0.4, 2.4, 0.1, 0.4],
        faceRender: face('leon', 'dso_2013', [{ t: 0.1, emo: 'tender' }, { t: 3.1, emo: 'tender', gaze: [0.5, 0] }], 92),
      }),
    ],
    act: (c) => {
      c.pose('benford', 0, { rU: 34, rF: 68, lU: 12, lF: 6, lean: 2 }, { dur: 0.6, expr: { brow: 'neutral', mouth: 'talk' } });
      c.stand('leon', 0, { stance: 'rest', still: true, expr: { brow: 'neutral', mouth: 'stoic' } });
    },
    deco: (c) => (
      <g>
        <GlowLight f={c.f} x={1040} y={380} r={540} color="#FDE68A" strength={0.3} />
        <g transform="translate(1040, 740)">
          <rect x={-70} y={0} width={140} height={190} fill="#5C3E2A" stroke={INK()} strokeWidth={lw(4)} />
          <rect x={-90} y={-14} width={180} height={24} rx={4} fill="#785138" stroke={INK()} strokeWidth={lw(3)} />
        </g>
      </g>
    ),
    screen: (c) => (
      <g>
        <SceneGrade tone="night" strength={0.65} />
        <Callout f={c.f} at={18} x={1440} y={220} tx={1020} ty={400} size={60} title="President Benford" aside="your oldest friend" />
      </g>
    ),
  },

  // 3 · Outbreak attack: Leon runs in corridor -> shaking grey hand (NO zombie face drawn)
  {
    s: 504.76,
    e: 513.31,
    set: 'set_tall_oaks',
    light: ['night', 'l'],
    letterbox: true,
    tr: { kind: 'cut' },
    cam: [
      { t: 0, x: 920, y: 540, z: 1.05 },
      { t: 4.5, x: 1020, y: 540, z: 1.15 },
      { t: 5.2, x: 1180, y: 560, z: 1.38, e: 'out' },
      { t: 8.55, x: 1180, y: 560, z: 1.44 },
    ],
    tint: { color: '#090d16', opacity: 0.36 },
    actors: [
      L('dso_2013', 420, {
        face: 1,
        prop: 'pistol',
        faceRender: face('leon', 'dso_2013', [{ t: 0.0, emo: 'calm' }, { t: 1.5, emo: 'scared' }, { t: 2.8, emo: 'sad' }, { t: 4.0, emo: 'shocked', beat: true }, { t: 7.0, emo: 'shocked', gaze: [0.5, 0] }], 93),
      }),
    ],
    act: (c) => {
      c.run('leon', 0.2, 860, 2.8);
      c.pose('leon', 3.2, POSES.aim, { dur: 0.35, expr: { brow: 'worried', mouth: 'gasp' } });
    },
    deco: (c) => {
      const j = c.t >= 4.0 ? Math.sin(c.f * 1.4) * 5 : 0;
      return (
        <g>
          <GlowLight f={c.f} x={320} y={240} r={540} color="#EF4444" strength={0.28} flicker={0.45} />
          <g transform={`translate(${1260 + j}, 620)`}>
            {/* dark suit sleeve + grey shaking hand silhouette only */}
            <rect x={0} y={-20} width={120} height={46} rx={12} fill="#3A3B3E" stroke={INK()} strokeWidth={lw(4)} />
            <circle cx={-10} cy={4} r={22} fill="#8C8F93" stroke={INK()} strokeWidth={lw(4)} />
          </g>
        </g>
      );
    },
    screen: (c) => (
      <g>
        <SceneGrade tone="night" strength={0.75} />
        <KeyPhrase f={c.f} at={fr(1.5)} out={fr(6.0)} x={140} y={240} size={82} text="The attack hits" emph="ATTACK" />
      </g>
    ),
  },

  // 4 · Dark beat: single gunshot FlashPop -> scattered speech pages + 1998 Benford sepia Polaroid (played straight)
  {
    s: 513.31,
    e: 521.58,
    set: 'set_tall_oaks',
    light: ['night', 'l'],
    letterbox: true,
    tr: { kind: 'cut' },
    cam: [
      { t: 0, x: 960, y: 500, z: 1.24 },
      { t: 2.2, x: 960, y: 500, z: 1.28 },
      { t: 2.5, x: 960, y: 720, z: 1.22, e: 'out' },
      { t: 8.27, x: 960, y: 760, z: 1.28 },
    ],
    tint: { color: '#090d16', opacity: 0.3 },
    actors: [
      L('dso_2013', 960, {
        face: 1,
        prop: 'pistol',
        vis: [0, 2.4],
        faceRender: face('leon', 'dso_2013', [{ t: 0.1, emo: 'grief' }], 94),
      }),
    ],
    act: (c) => {
      c.pose('leon', 0, POSES.aim, { expr: { brow: 'worried', mouth: 'frown' } });
    },
    fx: [
      { t: 2.2, kind: 'flash', color: '#ffffff', power: 2 },
      { t: 2.2, kind: 'sfx', id: 'heavy_impact', gain: -6 },
    ],
    deco: (c) =>
      c.t >= 2.4 ? (
        <g>
          {[760, 920, 1080, 1180].map((px, i) => (
            <rect key={i} x={px} y={880 + (i % 2) * 18} width={110} height={80} rx={3} fill="#E2E8F0" stroke={INK()} strokeWidth={lw(2.5)} transform={`rotate(${(i - 1.5) * 14} ${px} 880)`} />
          ))}
        </g>
      ) : null,
    screen: (c) => (
      <g>
        <SceneGrade tone="night" strength={0.75} />
        <Polaroid f={c.f} at={Math.round((518.5 - 513.31) * FPS)} x={520} y={420} w={290} caption="Adam Benford / before" sepia>
          <g style={{ filter: charLight('night', 'l', 'matte') }}>
            <CwiRig id="benford" stage="recruiter_1998" x={127} y={240} s={0.9} prop="none" faceRender={staticFace('benford', 'recruiter_1998', 'calm')} />
          </g>
        </Polaroid>
      </g>
    ),
  },

  // 5 · Framed: WANTED Poster + Helena Harper & Derek Simmons text list
  {
    s: 521.58,
    e: 530.9,
    set: 'set_tall_oaks',
    light: ['night', 'r'],
    tr: { kind: 'cut' },
    cam: push(960, 540, 1.12, 1.0, 9.32),
    actors: [
      L('dso_2013', 960, {
        face: 1,
        prop: 'none',
        faceRender: face('leon', 'dso_2013', [{ t: 0.0, emo: 'calm' }, { t: 2.4, emo: 'angry' }, { t: 5.9, emo: 'furious' }], 95),
      }),
    ],
    act: (c) => {
      c.walk('leon', 0.2, 620, 3.6, { face: -1 });
    },
    screen: (c) => (
      <g>
        <Bokeh f={c.f} n={14} color="#93C5FD" />
        <SceneGrade tone="night" strength={0.65} />
        <Poster
          f={c.f}
          at={Math.round((523.91 - 521.58) * FPS)}
          x={1480}
          y={140}
          w={340}
          h={480}
          kicker="WANTED"
          title={['LEON S.', 'KENNEDY']}
          bg="#F4EFE2"
          art={
            <g style={{ filter: charLight('night', 'r', 'matte') }}>
              <CwiRig id="leon" stage="dso_2013" x={0} y={85} s={0.82} prop="none" faceRender={staticFace('leon', 'dso_2013', 'determined')} />
            </g>
          }
        />
        <ListDrop
          f={c.f}
          at={Math.round((525.02 - 521.58) * FPS)}
          x={70}
          y={120}
          w={580}
          numbered={false}
          title="Case Files"
          items={[
            { text: 'Helena Harper: knows truth' },
            { text: 'Derek Simmons: behind it' },
          ]}
        />
        <HudBar f={c.f} at={fr(2.4)} out={fr(9.1)} x={80} y={960} label="Wanted" value={1.0} color="#E0321F" />
        <PortraitRow
          f={c.f}
          at={fr(5.6)}
          out={fr(9.2)}
          x={1040}
          y={220}
          r={60}
          gap={165}
          items={[
            { name: 'Helena', art: <g><circle cx={0} cy={-10} r={24} fill="#3B2F2F" /><path d="M -32 58 Q -28 16 0 16 Q 28 16 32 58 Z" fill="#1E293B" /></g> },
            { name: 'Simmons', mystery: true },
          ]}
        />
        <KeyPhrase f={c.f} at={fr(5.9)} out={fr(9.2)} x={960} y={820} anchor="middle" size={78} text="Derek Simmons" aside="behind it all" emph="SIMMONS" />
      </g>
    ),
  },

  // 6 · Map Route: Tall Oaks -> China + Ticker
  {
    s: 530.9,
    e: 535.57,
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
          map={CHINA_MAP}
          cam={[
            { at: 0, x: 920, y: 840, zoom: 0.72 },
            { at: 120, x: 2300, y: 1000, zoom: 0.85 },
          ]}
          hud={<Ticker f={c.f} at={4} x={70} y={70} label="DISTANCE" from={0} to={7180} dur={115} unit="MI" />}
        >
          <Route f={c.f} at={4} dur={115} way={['talloaks', 'china']} vehicle="plane" />
        </MapView>
        <KeyPhrase f={c.f} at={fr(0.1)} out={fr(4.5)} x={110} y={240} size={78} text="All the way to China" emph="CHINA" />
      </g>
    ),
  },

  // 7a · Dark beat (age 37): bar counter wide insert (no jokes, films_2005_2015 inserts only)
  {
    s: 535.57,
    e: 538.44,
    hideGroundProps: true,
    noSafeFrame: true,
    light: ['night', 'l'],
    tr: { kind: 'cut' },
    cam: push(960, 540, 1.0, 1.12, 2.87),
    actors: [],
    deco: (c) => (
      <g>
        <rect x={0} y={0} width={1920} height={1080} fill="#141118" />
        <rect x={0} y={680} width={1920} height={400} fill="#3A2518" stroke={INK()} strokeWidth={lw(4)} />
        <GlowLight f={c.f} x={960} y={580} r={460} color="#EF4444" strength={0.28} flicker={0.1} />
        <Motes f={c.f} n={24} color="rgba(255,220,180,0.45)" />
        {[720, 840, 960, 1140].map((gx, i) => (
          <g key={i} transform={`translate(${gx}, 680)`}>
            <polygon points="-28,0 28,0 34,-84 -34,-84" fill="rgba(226,232,240,0.28)" stroke={INK()} strokeWidth={lw(3)} />
            {i === 2 && <rect x={-26} y={-22} width={52} height={20} fill="#B45309" opacity={0.75} />}
          </g>
        ))}
      </g>
    ),
    screen: (c) => (
      <g>
        <SceneGrade tone="night" strength={0.65} />
        <SourceTag f={c.f} at={fr(0.1)} out={fr(2.8)} text="Vendetta · 2017" />
        <AgeCounter f={c.f} at={4} from={37} to={37} x={70} y={70} />
      </g>
    ),
  },

  // 7b · Bar close-up: hand slides glass ("The man who always gets back up has stopped.")
  {
    s: 538.44,
    e: 541.2,
    hideGroundProps: true,
    noSafeFrame: true,
    light: ['night', 'l'],
    tr: { kind: 'cut' },
    cam: push(960, 620, 1.24, 1.38, 2.76),
    actors: [],
    deco: (c) => {
      const gx = interpolate(c.t, [0.4, 2.2], [900, 1010], clamp);
      return (
        <g>
          <rect x={0} y={0} width={1920} height={1080} fill="#141118" />
          <rect x={0} y={680} width={1920} height={400} fill="#3A2518" stroke={INK()} strokeWidth={lw(4)} />
          <GlowLight f={c.f} x={960} y={580} r={460} color="#EF4444" strength={0.28} />
          <g transform={`translate(${gx}, 680)`}>
            <polygon points="-28,0 28,0 34,-84 -34,-84" fill="rgba(226,232,240,0.32)" stroke={INK()} strokeWidth={lw(3)} />
            <rect x={-26} y={-22} width={52} height={20} fill="#B45309" opacity={0.75} />
          </g>
        </g>
      );
    },
    screen: (c) => (
      <g>
        <SceneGrade tone="night" strength={0.65} />
        <AgeCounter f={c.f} at={-90} from={37} to={37} x={70} y={70} />
      </g>
    ),
  },

  // 8 · Chris finds you -> Motorcycle street dash + INV+ motorcycle
  {
    s: 541.2,
    e: 550.15,
    set: 'set_tall_oaks',
    light: ['day', 'l'],
    tr: { kind: 'cut' },
    cam: push(960, 540, 1.0, 1.1, 8.95),
    actors: [],
    deco: (c) => {
      const mx = interpolate(c.t, [2.4, 8.95], [200, 1680], clamp);
      return (
        <g>
          <GlowLight f={c.f} x={240} y={420} r={540} color="#FFE9C4" strength={0.34} />
          <SpeedLines opacity={c.t >= 2.4 ? 0.55 : 0} cx={mx} cy={GROUND - 90} />
          {c.t >= 2.4 && (
            <g>
              <Motorcycle x={mx} y={GROUND - 45} s={1.5} wheelRot={c.f * 32} />
              {/* helmetless silhouette rider */}
              <circle cx={mx - 10} cy={GROUND - 190} r={24} fill="#0F172A" />
              <path d={`M ${mx - 42} ${GROUND - 160} L ${mx + 14} ${GROUND - 160} L ${mx + 8} ${GROUND - 90} L ${mx - 48} ${GROUND - 90} Z`} fill="#0F172A" />
            </g>
          )}
        </g>
      );
    },
    screen: (c) => (
      <g>
        <SceneGrade tone="day" strength={0.45} />
        <CaptionTag f={c.f} at={14} out={80} x={460} y={240} lines={['ONE MORE MISSION']} />
        <InventoryHud
          f={c.f}
          at={Math.round((544.95 - 541.2) * FPS) - 10}
          slots={3}
          x={1850}
          y={70}
          items={[{ key: 'bike', label: 'Motorcycle', icon: <BikeIcon />, at: Math.round((544.95 - 541.2) * FPS) }]}
        />
        <KeyPhrase f={c.f} at={fr(2.3)} out={fr(3.75)} x={140} y={760} size={78} text="One more mission" emph="MISSION" />
        <KeyPhrase f={c.f} at={fr(3.8)} out={fr(8.8)} x={140} y={760} size={82} text="Motorcycle chase" emph="MOTORCYCLE" underline />
      </g>
    ),
  },

  // 9 · Alcatraz 2015 crew list + slow CalendarFlip 2015 -> 2026
  {
    s: 550.15,
    e: 557.76,
    hideGroundProps: true,
    noSafeFrame: true,
    light: ['day', 'l'],
    tr: { kind: 'cut' },
    cam: still(960, 540, 1.0),
    actors: [],
    screen: (c) => {
      const yr = interpolate(c.t, [3.6, 7.2], [2015, 2026], clamp);
      return (
        <g>
          <MapView f={c.f} map={ALCATRAZ_MAP} cam={[{ at: 0, x: 1600, y: 1040, zoom: 0.78 }, { at: 180, x: 1600, y: 1040, zoom: 1.15 }]}>
            <PinDrop f={c.f} at={4} place="alcatraz" label="Alcatraz" sub="2015" icon="flag" />
          </MapView>
          <SourceTag f={c.f} at={fr(0.1)} out={fr(7.5)} text="Death Island · 2023" />
          <ListDrop
            f={c.f}
            at={12}
            x={70}
            y={100}
            w={420}
            title="Alcatraz, 2015"
            items={[
              { text: 'Leon · Chris · Jill', tickAt: 28 },
              { text: 'Claire · Rebecca', tickAt: 46 },
            ]}
          />
          <CounterBadge f={c.f} at={fr(0.1)} out={fr(7.5)} x={380} y={910} label="Outbreaks survived" steps={[{ at: 0, n: 7 }, { at: fr(0.2), n: 8 }]} />
          <CalendarFlip x={1700} y={200} value={yr} w={200} />
          <KeyPhrase f={c.f} at={fr(3.8)} out={fr(7.5)} x={180} y={760} size={82} text="Eleven quiet years" emph="ELEVEN" />
        </g>
      );
    },
  },
];
