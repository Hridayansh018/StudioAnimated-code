// Crazy What If — timelapse + ambient background previews (series-only).
//   CWI-TimelapseDemo  : kid grows 7 → 35 while days, seasons, traffic, calendar and clock race (12 s)
//   CWI-AmbientDemo    : rainy neon night · snowy morning · autumn riverside (12 s)
//   CWI-TimelapseStrip / CWI-AmbientStrip : motion filmstrips for QA
import React from 'react';
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from 'remotion';
import { AgeCounter, CWI, OverlayDefs } from './overlays';
import {
  Birds,
  CityBlock,
  Clouds,
  DayNightSky,
  FallingLeaves,
  Lightning,
  Lit,
  Motes,
  NeonSign,
  Rain,
  SceneLight,
  SeasonGround,
  SeasonTree,
  Smoke,
  Snow,
  StreetLamp,
  Traffic,
  WaterShimmer,
  daylight,
} from './ambient';
import { CalendarFlip, ClockSpin, DemoPerson, FastForwardTag, OnionSkin, TimeRush, timeline } from './timelapse';


// ---------------------------------------------------------------------------
// Timelapse scene
// ---------------------------------------------------------------------------
const TL = { at: 24, dur: 300, ages: [7, 35] as [number, number], years: [1958, 1986] as [number, number], days: 14, seasons: 7, dayStart: 0.42, seasonStart: 0.2 };
export const TL_FRAMES = 360;

const TimelapseFrame: React.FC<{ f: number }> = ({ f }) => {
  const { width: W, height: H } = useVideoConfig();
  const T = timeline(f, TL);
  const L = daylight(T.tDay);
  const fig = (age: number) => <DemoPerson age={age} f={f} x={900} y={850} scale={0.95} />;
  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: 'absolute', inset: 0 }}>
      <OverlayDefs />
      <DayNightSky tDay={T.tDay} horizonY={720} f={f} />
      <Clouds f={T.vf} y={90} band={200} speed={0.5} tDay={T.tDay} streak={T.speed * 0.85} />
      <g opacity={1 - T.speed}>
        <Birds f={f} y={240} />
      </g>
      <CityBlock f={f} groundY={720} far seed={3} night={L.night} />
      <SeasonGround y={712} season={T.season} />
      <SeasonTree f={f} x={360} y={840} h={470} season={T.season} />
      <CityBlock f={f} groundY={840} x={1240} w={720} seed={8} night={L.night} />
      <rect x={-10} y={836} width={W + 20} height={30} fill="#b9b0a0" stroke={CWI.ink} strokeWidth={4} />
      <StreetLamp f={f} x={640} groundY={850} night={L.night} part="post" />
      <StreetLamp f={f} x={1160} groundY={850} night={L.night} part="post" seed={2} />
      <rect x={-10} y={866} width={W + 20} height={150} fill="#3d3b40" stroke={CWI.ink} strokeWidth={4} />
      {Array.from({ length: 12 }).map((_, i) => (
        <rect key={i} x={i * 170 + 20} y={936} width={90} height={8} fill="#e8dfb8" opacity={0.8} />
      ))}
      <Traffic f={T.vf * 0.4} y={944} trails={Math.min(1, T.speed * 1.4)} night={L.night} />
      <rect x={-10} y={1016} width={W + 20} height={80} fill="#b9b0a0" stroke={CWI.ink} strokeWidth={4} />
      <SceneLight tDay={T.tDay} />
      <CityBlock f={f} groundY={720} far seed={3} night={L.night} glowOnly />
      <CityBlock f={f} groundY={840} x={1240} w={720} seed={8} night={L.night} glowOnly />
      <Lit tDay={T.tDay}>
        <OnionSkin age={T.age || 7} speed={T.speed} render={fig} />
        {fig(T.age || 7)}
      </Lit>
      <StreetLamp f={f} x={640} groundY={850} night={L.night} part="light" />
      <StreetLamp f={f} x={1160} groundY={850} night={L.night} part="light" seed={2} />
      <TimeRush f={f} speed={T.speed} />
      {/* HUD */}
      <AgeCounter f={f} at={0} from={7} to={35} rollAt={TL.at} rollFrames={TL.dur} snap />
      <ClockSpin x={1470} y={150} hours={T.tDay * 24} speed={T.speed} />
      <CalendarFlip x={1740} y={170} value={T.year || TL.years[0]} />
      <FastForwardTag f={f} x={70} y={1000} text="Years pass" rate="×10,000,000" speed={T.speed} />
    </svg>
  );
};

export const TimelapseDemo: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: '#000' }}>
      <TimelapseFrame f={f} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------------------
// Ambient scenes
// ---------------------------------------------------------------------------
const House: React.FC<{ x: number; y: number; snow?: boolean }> = ({ x, y, snow }) => (
  <g transform={`translate(${x} ${y})`} stroke={CWI.ink} strokeWidth={5} strokeLinejoin="round">
    <rect x={-170} y={-230} width={340} height={230} fill="#b85c3e" />
    <rect x={-170} y={-230} width={100} height={230} fill="#000" opacity={0.12} stroke="none" />
    <rect x={60} y={-330} width={50} height={110} fill="#7a3e2c" />
    <path d="M -210 -220 L 0 -380 L 210 -220 Z" fill="#4a3a34" />
    {snow && <path d="M -210 -220 L 0 -380 L 210 -220 L 190 -212 Q 100 -250 0 -350 Q -100 -250 -190 -212 Z" fill="#f4f7fb" />}
    {snow && <rect x={56} y={-338} width={58} height={16} rx={6} fill="#f4f7fb" />}
    <rect x={-40} y={-120} width={80} height={120} fill="#5c3f2a" />
    <rect x={-140} y={-170} width={70} height={60} fill="#ffd77a" />
    <rect x={70} y={-170} width={70} height={60} fill="#ffd77a" />
  </g>
);

type AmbientScene = { name: string; node: (f: number) => React.ReactNode };

const SCENES: AmbientScene[] = [
  {
    name: 'Rainy neon night',
    node: (f) => {
      const tDay = 0.93;
      return (
        <g>
          <DayNightSky tDay={tDay} horizonY={760} f={f} />
          <Clouds f={f} y={40} band={160} speed={1.2} tDay={tDay} opacity={0.9} />
          <CityBlock f={f} groundY={760} far seed={5} night={1} />
          <CityBlock f={f} groundY={900} x={0} w={820} seed={7} night={1} />
          <Smoke f={f} x={520} y={500} color="#8f93a6" rate={12} />
          <rect x={-10} y={896} width={1940} height={200} fill="#26282f" stroke={CWI.ink} strokeWidth={4} />
          {[300, 900, 1500].map((px, i) => (
            <ellipse key={i} cx={px} cy={1000 + (i % 2) * 30} rx={190} ry={26} fill="#3a4a6a" opacity={0.8} />
          ))}
          <WaterShimmer f={f} x={120} y={980} w={1700} h={70} color="#ff7fc0" n={30} speed={0.5} />
          <Traffic f={f} y={960} n={4} speed={8} night={1} />
          <NeonSign f={f} x={1340} y={430} text="Hotel Vice" at={6} />
          <StreetLamp f={f} x={880} groundY={975} h={470} night={1} part="post" />
          <SceneLight tDay={tDay} strength={0.85} />
          <CityBlock f={f} groundY={760} far seed={5} night={1} glowOnly />
          <CityBlock f={f} groundY={900} x={0} w={820} seed={7} night={1} glowOnly />
          <NeonSign f={f} x={1340} y={430} text="Hotel Vice" at={6} />
          <Lit tDay={tDay} strength={0.85}>
            <DemoPerson age={30} f={f} x={1020} y={975} scale={0.85} />
          </Lit>
          <StreetLamp f={f} x={880} groundY={975} h={470} night={1} part="light" />
          <Rain f={f} groundY={900} />
          <Lightning f={f} at={68} x={1500} />
        </g>
      );
    },
  },
  {
    name: 'Snowy morning',
    node: (f) => {
      const tDay = 0.3;
      return (
        <g>
          <DayNightSky tDay={tDay} horizonY={740} f={f} />
          <Clouds f={f} y={120} band={160} speed={0.4} tDay={tDay} n={5} />
          <ellipse cx={500} cy={780} rx={900} ry={160} fill="#dfe7f1" stroke={CWI.ink} strokeWidth={5} />
          <ellipse cx={1600} cy={800} rx={800} ry={140} fill="#e9eef5" stroke={CWI.ink} strokeWidth={5} />
          <SeasonGround y={760} season={3.2} />
          <Smoke f={f} x={685} y={300} rate={9} drift={1.2} />
          <House x={600} y={820} snow />
          <SeasonTree f={f} x={1360} y={850} h={440} season={3.2} />
          <Birds f={f} y={230} n={5} speed={2.6} />
          <DemoPerson age={10} f={f} x={990} y={900} scale={1} />
          <SceneLight tDay={tDay} strength={0.6} />
          <Snow f={f} />
        </g>
      );
    },
  },
  {
    name: 'Autumn riverside',
    node: (f) => {
      const tDay = 0.63;
      return (
        <g>
          <DayNightSky tDay={tDay} horizonY={700} f={f} />
          <Clouds f={f} y={100} band={180} speed={0.7} tDay={tDay} n={6} />
          <Birds f={f} y={280} n={7} speed={3} dir={-1} />
          <SeasonGround y={690} season={2.15} base="#8aa05a" />
          <path d="M -20 820 Q 600 790 1000 830 T 1940 820 L 1940 960 Q 1300 990 900 950 T -20 960 Z" fill="#6f9fae" stroke={CWI.ink} strokeWidth={5} />
          <WaterShimmer f={f} x={0} y={830} w={1920} h={110} />
          <SeasonTree f={f} x={420} y={790} h={470} season={2.15} />
          <SeasonTree f={f} x={1560} y={760} h={380} season={2.05} seed={9} />
          <DemoPerson age={20} f={f} x={1000} y={800} scale={0.9} />
          <SceneLight tDay={tDay} strength={0.5} />
          <Motes f={f} n={40} color="#fff0c0" area={[0, 200, 1920, 600]} />
          <FallingLeaves f={f} />
        </g>
      );
    },
  },
];
const SCENE_LEN = 120;
export const AMBIENT_FRAMES = SCENES.length * SCENE_LEN;

const AmbientFrame: React.FC<{ scene: AmbientScene; f: number }> = ({ scene, f }) => {
  const { width: W, height: H } = useVideoConfig();
  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: 'absolute', inset: 0 }}>
      <OverlayDefs />
      {scene.node(f)}
    </svg>
  );
};

export const AmbientDemo: React.FC = () => {
  const frame = useCurrentFrame();
  const i = Math.min(SCENES.length - 1, Math.floor(frame / SCENE_LEN));
  return (
    <AbsoluteFill style={{ background: '#000' }}>
      <AmbientFrame scene={SCENES[i]} f={frame - i * SCENE_LEN} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------------------
// Filmstrips
// ---------------------------------------------------------------------------
const Grid: React.FC<{ rows: number; cols: number; cell: (r: number, c: number) => { node: React.ReactNode; label: string } }> = ({ rows, cols, cell }) => {
  const { width: W, height: H } = useVideoConfig();
  const cw = W / cols;
  const ch = H / rows;
  const k = Math.min(cw / W, ch / H);
  return (
    <AbsoluteFill style={{ background: '#111' }}>
      {Array.from({ length: rows * cols }).map((_, i) => {
        const r = Math.floor(i / cols);
        const c = i % cols;
        const { node, label } = cell(r, c);
        return (
          <div key={i} style={{ position: 'absolute', left: c * cw + (cw - W * k) / 2, top: r * ch + (ch - H * k) / 2, width: W, height: H, transform: `scale(${k})`, transformOrigin: '0 0', overflow: 'hidden', outline: '6px solid #111' }}>
            {node}
            <div style={{ position: 'absolute', right: 30, top: 20, color: '#fff', font: '700 44px Bahnschrift', textShadow: '0 0 8px #000' }}>{label}</div>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

const TL_SAMPLES = [10, 70, 120, 160, 200, 250, 300, 350];
export const TimelapseStrip: React.FC = () => (
  <Grid rows={2} cols={4} cell={(r, c) => { const f = TL_SAMPLES[r * 4 + c]; return { node: <TimelapseFrame f={f} />, label: `f${f}` }; }} />
);
const AMB_SAMPLES = [8, 45, 70, 112];
export const AmbientStrip: React.FC = () => (
  <Grid rows={3} cols={4} cell={(r, c) => ({ node: <AmbientFrame scene={SCENES[r]} f={AMB_SAMPLES[c]} />, label: `f${AMB_SAMPLES[c]}` })} />
);

export const TIME_COMPOSITIONS = [
  { id: 'CWI-TimelapseDemo', component: TimelapseDemo, frames: TL_FRAMES, width: 1920, height: 1080 },
  { id: 'CWI-AmbientDemo', component: AmbientDemo, frames: AMBIENT_FRAMES, width: 1920, height: 1080 },
  { id: 'CWI-TimelapseStrip', component: TimelapseStrip, frames: 1, width: 1920, height: 1080 },
  { id: 'CWI-AmbientStrip', component: AmbientStrip, frames: 1, width: 1920, height: 1080 },
];
