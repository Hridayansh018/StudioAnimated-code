// Crazy What If — overlay preview compositions (series-only).
//   CWI-OverlayDemo  : every overlay animating in turn over a muted backdrop (1920x1080)
//   CWI-OverlaySheet : one-frame 4x4 contact sheet of every overlay at its settled frame
// Render a still:  npx remotion still src/index.ts CWI-OverlaySheet out/cwi_overlay_sheet.png
import React from 'react';
import { useUid } from './fx';
import { Embers, Flame, SceneGrade } from './ambient';
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from 'remotion';
import { FPS } from '../../theme';
import { TIME_COMPOSITIONS } from './demo_time';
import { KRATOS_TEST_FRAMES, KratosFaceSheet, KratosStyleSheet, KratosStyleTest } from './test_kratos';
import {
  AgeCounter,
  CWI,
  Callout,
  CounterBadge,
  HudBar,
  KeyPhrase,
  PortraitRow,
  SourceTag,
  CaptionTag,
  InventoryHud,
  ListDrop,
  MapCircle,
  MapView,
  Meter,
  Newspaper,
  PinDrop,
  RegionFocus,
  Route,
  Territory,
  Ticker,
  makeMap,
  OverlayDefs,
  Polaroid,
  Poster,
  ReceiptStrip,
  Roster,
  SpeechBubble,
  SplitCompare,
  Stamp,
  Tally,
} from './overlays';


// ---- placeholder art (flat cel + thick ink, series look) -------------------------------------
const Bust: React.FC<{ skin?: string; shirt?: string; hair?: string; mask?: boolean; s?: number; rim?: string }> = ({
  skin = '#d9a77f',
  shirt = '#3b4a5a',
  hair = '#2a1d16',
  mask,
  s = 1,
  rim = '#FFC27A',
}) => {
  const id = useUid('bust');
  const HEAD = 'M -62 -50 Q -64 30 0 44 Q 64 30 62 -50 Q 60 -110 0 -112 Q -60 -110 -62 -50 Z';
  const BODY = 'M -150 170 Q -140 60 -60 40 L 60 40 Q 140 60 150 170 Z';
  return (
    <g transform={`scale(${s})`} strokeLinejoin="round">
      {/* soft airbrushed light->shadow ramp across each form (light from upper-left) */}
      <linearGradient id={`${id}-sh`} x1="0" y1="0" x2="1" y2="0.35">
        <stop offset="0" stopColor="#fff" stopOpacity={0.22} />
        <stop offset="0.45" stopColor="#fff" stopOpacity={0} />
        <stop offset="0.62" stopColor="#000" stopOpacity={0.08} />
        <stop offset="1" stopColor="#000" stopOpacity={0.34} />
      </linearGradient>
      <clipPath id={`${id}-hc`}>
        <path d={HEAD} />
      </clipPath>
      <clipPath id={`${id}-bc`}>
        <path d={BODY} />
      </clipPath>
      <path d={BODY} fill={shirt} stroke={CWI.ink} strokeWidth={6} />
      <g clipPath={`url(#${id}-bc)`}>
        <rect x={-160} y={30} width={320} height={150} fill={`url(#${id}-sh)`} />
        <path d="M -150 170 Q -140 60 -60 40" fill="none" stroke={rim} strokeWidth={8} opacity={0.55} />
      </g>
      <path d={BODY} fill="none" stroke={CWI.ink} strokeWidth={6} />
      <path d="M -24 20 L -24 52 Q 0 66 24 52 L 24 20 Z" fill={skin} stroke={CWI.ink} strokeWidth={6} />
      <path d={HEAD} fill={mask ? '#e9e6dc' : skin} />
      <g clipPath={`url(#${id}-hc)`}>
        <rect x={-70} y={-120} width={140} height={170} fill={`url(#${id}-sh)`} />
        <ellipse cx={-34} cy={6} rx={16} ry={9} fill="#e0705a" opacity={mask ? 0 : 0.22} />
        <path d="M -62 -50 Q -64 30 0 44" fill="none" stroke={rim} strokeWidth={7} opacity={0.6} />
      </g>
      <path d={HEAD} fill="none" stroke={CWI.ink} strokeWidth={6} />
      <path d="M -64 -54 Q -66 -120 0 -122 Q 66 -120 64 -54 Q 40 -86 0 -84 Q -40 -86 -64 -54 Z" fill={hair} stroke={CWI.ink} strokeWidth={6} />
      <path d="M -40 -104 Q -10 -116 20 -108" fill="none" stroke="#fff" strokeWidth={5} opacity={0.18} strokeLinecap="round" />
      {mask ? (
        <g stroke="none">
          <ellipse cx={-24} cy={-26} rx={17} ry={13} fill="#1b1714" />
          <ellipse cx={24} cy={-26} rx={17} ry={13} fill="#1b1714" />
          <path d="M -28 18 h 56 M -20 10 v 16 M -8 10 v 16 M 4 10 v 16 M 16 10 v 16" stroke="#1b1714" strokeWidth={4} />
        </g>
      ) : (
        <g stroke="none" fill="#1b1714">
          <path d="M -38 -40 h 26" stroke="#1b1714" strokeWidth={6} />
          <path d="M 12 -40 h 26" stroke="#1b1714" strokeWidth={6} />
          <ellipse cx={-24} cy={-24} rx={6} ry={5} />
          <ellipse cx={24} cy={-24} rx={6} ry={5} />
          <circle cx={-22} cy={-26} r={1.8} fill="#fff" />
          <circle cx={26} cy={-26} r={1.8} fill="#fff" />
          <path d="M -16 16 Q 0 22 16 16" fill="none" stroke="#1b1714" strokeWidth={5} />
        </g>
      )}
    </g>
  );
};

/** Ember-lit dark set used by the typography beats. */
const EmberSet: React.FC<{ f: number }> = ({ f }) => {
  const { width: W, height: H } = useVideoConfig();
  return (
    <g>
      <radialGradient id="cwi-demo-ember" cx="50%" cy="85%" r="80%">
        <stop offset="0" stopColor="#7A2410" />
        <stop offset="0.55" stopColor="#2A0E10" />
        <stop offset="1" stopColor="#0E070C" />
      </radialGradient>
      <rect width={W} height={H} fill="url(#cwi-demo-ember)" />
      <path d={`M 0 ${H * 0.78} L 260 ${H * 0.66} L 520 ${H * 0.74} L 820 ${H * 0.6} L 1180 ${H * 0.72} L 1500 ${H * 0.62} L ${W} ${H * 0.74} L ${W} ${H} L 0 ${H} Z`} fill="#1A0B0C" />
      <Flame f={f} x={260} y={H * 0.86} h={240} seed={1} />
      <Flame f={f} x={1660} y={H * 0.88} h={210} seed={4} />
      <rect x={0} y={H * 0.86} width={W} height={H * 0.14} fill="#120809" />
    </g>
  );
};

const SkullIcon = () => (
  <g stroke={CWI.ink} strokeWidth={4}>
    <path d="M -26 -6 Q -28 -34 0 -34 Q 28 -34 26 -6 Q 26 10 16 14 L 14 26 H -14 L -16 14 Q -26 10 -26 -6 Z" fill="#ece7da" />
    <circle cx={-10} cy={-6} r={7} fill={CWI.ink} />
    <circle cx={10} cy={-6} r={7} fill={CWI.ink} />
  </g>
);
const HatIcon = () => (
  <g stroke={CWI.ink} strokeWidth={4}>
    <ellipse cx={0} cy={12} rx={38} ry={10} fill="#6b4a2e" />
    <path d="M -22 10 Q -22 -26 0 -26 Q 22 -26 22 10 Z" fill="#7d5737" />
  </g>
);
const BladeIcon = () => (
  <g stroke={CWI.ink} strokeWidth={4} strokeLinejoin="round">
    <path d="M -30 30 L 18 -18 L 30 -30 L 26 -14 L -22 34 Z" fill="#d6dde4" />
    <path d="M -34 22 L -20 36" stroke={CWI.ink} strokeWidth={10} />
  </g>
);
const Emblem = () => (
  <g stroke="#E8B865" strokeWidth={3} fill="none">
    <path d="M -26 18 L 0 -28 L 26 18 Z" />
    <circle cx={0} cy={2} r={8} fill="#E8B865" />
  </g>
);

const Backdrop: React.FC = () => {
  const { width: W, height: H } = useVideoConfig();
  return (
    <g>
      <linearGradient id="cwi-demo-sky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#4b5563" />
        <stop offset="100%" stopColor="#9a8f7e" />
      </linearGradient>
      <rect width={W} height={H} fill="url(#cwi-demo-sky)" />
      {Array.from({ length: 14 }).map((_, r) =>
        Array.from({ length: 16 }).map((__, c) => (
          <rect key={`${r}-${c}`} x={c * 130 + (r % 2) * 65 - 40} y={H * 0.42 + r * 46} width={124} height={40} fill={(r + c) % 3 ? '#8c5a45' : '#7d4f3c'} stroke="#5d3a2c" strokeWidth={3} />
        )),
      )}
    </g>
  );
};

// ---- demo map (two islands + a small key) ---------------------------------------------------------
const MAP = makeMap({
  seed: 4,
  islands: [
    { x: 2300, y: 520, rx: 660, ry: 390 },
    { x: 900, y: 1450, rx: 720, ry: 430 },
    { x: 1950, y: 1520, rx: 210, ry: 140, rough: 0.25 },
  ],
  lakes: [{ x: 760, y: 1380, rx: 90, ry: 60 }],
  grid: { cols: 6, rows: 4, names: { r0_3: 'Docks', r1_3: 'Little Port', r2_2: 'Downtown', r1_2: 'Old Town', r4_0: 'Uptown', r4_1: 'Harbor' } },
  places: {
    liberty: { x: 2350, y: 500, label: 'Liberty City', kind: 'city' },
    vice: { x: 950, y: 1420, label: 'Vice City', kind: 'city' },
    bank: { x: 2060, y: 400, kind: 'hidden' },
    casino: { x: 2560, y: 660, kind: 'hidden' },
    garage: { x: 2180, y: 760, kind: 'hidden' },
    hideout: { x: 2720, y: 330, kind: 'hidden' },
  },
  rivers: [[[1800, 300], [2100, 560], [2300, 880]]],
  seaLabels: [{ text: 'The Gulf', x: 1650, y: 1050 }],
});

const VICE_REGIONS = ['r0_2', 'r1_2', 'r2_2', 'r0_3', 'r1_3', 'r2_3'];

// ---- the beats ---------------------------------------------------------------------------------
type Beat = { name: string; len: number; settle: number; node: (f: number) => React.ReactNode; backdrop?: boolean };

const BEATS: Beat[] = [
  {
    name: 'KeyPhrase',
    len: 75,
    settle: 30,
    node: (f) => (
      <g>
        <EmberSet f={f} />
        <g transform="translate(1180 880)">
          <Bust rim="#FF9A4A" />
        </g>
        <Embers f={f} />
        <SceneGrade tone="ember" />
        <KeyPhrase f={f} at={6} x={210} y={300} text="You pick a fight" aside="with all of Heaven" emph="FIGHT" underline />
        <KeyPhrase f={f} at={30} x={1420} y={560} text="Deal." rot={-5} size={110} />
      </g>
    ),
  },
  {
    name: 'Callout · aside',
    len: 60,
    settle: 30,
    backdrop: true,
    node: (f) => (
      <g>
        <g transform="translate(900 860)">
          <Bust />
        </g>
        <Callout f={f} at={4} x={1360} y={360} tx={1010} ty={620} title="You" aside="day one" />
      </g>
    ),
  },
  {
    name: 'PortraitRow',
    len: 75,
    settle: 60,
    node: (f) => (
      <g>
        <EmberSet f={f} />
        <SceneGrade tone="ember" />
        <PortraitRow
          f={f}
          at={4}
          x={960}
          y={470}
          items={[
            { name: 'Rook', art: <g transform="translate(0 52) scale(0.78)"><Bust shirt="#5b6b3a" /></g>, strikeAt: 24 },
            { name: 'Hawk', art: <g transform="translate(0 52) scale(0.78)"><Bust hair="#6b4a2e" /></g>, strikeAt: 38 },
            { name: 'Major', art: <g transform="translate(0 52) scale(0.78)"><Bust shirt="#6b5a3a" hair="#8a8a8a" /></g> },
            { name: '???', mystery: true },
          ]}
        />
      </g>
    ),
  },
  {
    name: 'HUD · badge + bar + source',
    len: 75,
    settle: 60,
    backdrop: true,
    node: (f) => (
      <g>
        <g transform="translate(960 900)">
          <Bust />
        </g>
        <SourceTag f={f} at={2} text="Journey to the West · 1592" />
        <HudBar f={f} at={6} x={80} y={960} label="Anger" value={0.92} />
        <CounterBadge f={f} at={10} x={1700} y={940} label="Returned" of={5} steps={[{ at: 0, n: 2 }, { at: 40, n: 3 }]} />
      </g>
    ),
  },
  {
    name: 'Callout',
    len: 75,
    settle: 30,
    backdrop: true,
    node: (f) => (
      <g>
        <g transform="translate(1160 780)">
          <Bust />
        </g>
        <Callout f={f} x={560} y={300} tx={1060} ty={640} title="Roba" sub="cartel boss" />
      </g>
    ),
  },
  {
    name: 'Newspaper',
    len: 75,
    settle: 30,
    backdrop: true,
    node: (f) => (
      <Newspaper
        f={f}
        x={960}
        y={560}
        masthead="The Daily Ledger"
        headline={['Butcher', 'gets life']}
        photo={
          <g transform="translate(270 205) scale(0.9)">
            <Bust />
          </g>
        }
      />
    ),
  },
  {
    name: 'Poster',
    len: 75,
    settle: 40,
    backdrop: true,
    node: (f) => (
      <Poster f={f} x={960} y={150} kicker="Live Tonight" title={['Bone', 'Rattlers']} footer="THE PIT · 9 PM" art={<g transform="scale(2.6)"><SkullIcon /></g>} />
    ),
  },
  {
    name: 'ListDrop',
    len: 120,
    settle: 110,
    backdrop: true,
    node: (f) => (
      <ListDrop
        f={f}
        x={640}
        y={170}
        title="To steal ♥"
        items={[
          { text: 'Liquor store', sub: 'Eastside', tickAt: 70 },
          { text: 'Bank', sub: 'Harbour Rd', tickAt: 80 },
          { text: 'Gas station', strikeAt: 92 },
          { text: 'The casino', sub: 'big one' },
        ]}
      />
    ),
  },
  { name: 'ReceiptStrip', len: 90, settle: 60, backdrop: true, node: (f) => <ReceiptStrip f={f} y={900} items={['2 × number nine', '1 large fries', 'extra dip', 'one soda', 'total: regret']} /> },
  {
    name: 'Stamp',
    len: 60,
    settle: 20,
    backdrop: true,
    node: (f) => (
      <g>
        <Polaroid f={f} at={0} x={960} y={520} w={420} caption="Subject 17" clip>
          <g transform="translate(192 250)">
            <Bust />
          </g>
        </Polaroid>
        <Stamp f={f} at={14} x={1040} y={660} text="Target" size={64} />
      </g>
    ),
  },
  {
    name: 'Polaroid sepia',
    len: 60,
    settle: 30,
    backdrop: true,
    node: (f) => (
      <Polaroid f={f} x={960} y={520} w={520} caption="Before everything" sepia tilt={5}>
        <g transform="translate(240 300)">
          <Bust skin="#e0b892" shirt="#8a6a4a" s={0.95} />
        </g>
      </Polaroid>
    ),
  },
  {
    name: 'Roster',
    len: 90,
    settle: 60,
    node: (f) => (
      <Roster
        f={f}
        tab="Task Unit 9"
        cards={[
          { name: 'You', art: <g transform="translate(130 170) scale(0.8)"><Bust mask /></g> },
          { name: 'Rook', art: <g transform="translate(130 170) scale(0.8)"><Bust shirt="#5b6b3a" /></g> },
          { name: 'Hawk', art: <g transform="translate(130 170) scale(0.8)"><Bust hair="#6b4a2e" /></g> },
          { name: 'Major', art: <g transform="translate(130 170) scale(0.8)"><Bust shirt="#6b5a3a" hair="#8a8a8a" /></g> },
        ]}
      />
    ),
  },
  {
    name: 'CaptionTag',
    len: 60,
    settle: 25,
    backdrop: true,
    node: (f) => (
      <g>
        <g transform="translate(760 800)">
          <Bust mask />
        </g>
        <CaptionTag f={f} x={1340} y={560} lines={['A dead man', 'with a', 'to-do list.']} />
      </g>
    ),
  },
  {
    name: 'SpeechBubble',
    len: 60,
    settle: 25,
    backdrop: true,
    node: (f) => (
      <g>
        <g transform="translate(700 820)">
          <Bust />
        </g>
        <SpeechBubble f={f} x={1180} y={330} tx={760} ty={690} lines={['Here we go', 'again.']} />
      </g>
    ),
  },
  { name: 'Tally', len: 120, settle: 110, backdrop: true, node: (f) => <Tally f={f} x={500} y={330} count={15} label="15 years. Zero names." /> },
  {
    name: 'SplitCompare',
    len: 75,
    settle: 40,
    node: (f) => (
      <SplitCompare
        f={f}
        leftLabel="You"
        rightLabel="Your father"
        left={
          <g transform="translate(480 820)">
            <Bust mask />
          </g>
        }
        right={
          <g transform="translate(480 820)">
            <Bust shirt="#1e1e24" hair="#111" />
          </g>
        }
      />
    ),
  },
  {
    name: 'Map · flight + follow cam',
    len: 170,
    settle: 160,
    node: (f) => (
      <MapView
        f={f}
        map={MAP}
        cam={[
          { at: 0, x: 2350, y: 500, zoom: 1.5 },
          { at: 28, x: 1650, y: 960, zoom: 0.62 },
          { at: 95, x: 1650, y: 960, zoom: 0.62, ease: 'linear' },
          { at: 130, x: 950, y: 1420, zoom: 1.35 },
        ]}
        hud={<Ticker f={f} at={30} start={32} dur={62} x={60} y={70} label="Distance flown" to={1280} unit="MI" />}
      >
        <PinDrop f={f} at={4} place="liberty" label="Liberty City" sub="15 years inside" icon="home" color="#4a6fa5" />
        <Route f={f} at={32} dur={62} way={['liberty', 'vice']} vehicle="plane" />
        <PinDrop f={f} at={98} place="vice" label="Vice City" sub="1986 · hour one" icon="star" side={-1} />
      </MapView>
    ),
  },
  {
    name: 'Map · territory takeover',
    len: 150,
    settle: 140,
    node: (f) => {
      const claims = VICE_REGIONS.map((region, i) => ({ region, at: 14 + i * 16, color: '#d7261e' }));
      const owned = claims.filter((c) => f >= c.at + 18).length;
      return (
        <MapView
          f={f}
          map={MAP}
          cam={[
            { at: 0, x: 900, y: 1430, zoom: 0.95 },
            { at: 150, x: 930, y: 1440, zoom: 1.12, ease: 'linear' },
          ]}
          hud={<Meter f={f} at={6} x={60} y={60} label="Vice City owned" value={owned / VICE_REGIONS.length} />}
        >
          <Territory f={f} claims={[{ region: 'r1_3', at: 0, color: '#3d6fb5', flag: false }, ...claims]} />
          <RegionFocus f={f} at={118} region={['r2_2']} />
        </MapView>
      );
    },
  },
  {
    name: 'Map · heist route',
    len: 160,
    settle: 150,
    node: (f) => (
      <MapView
        f={f}
        map={MAP}
        cam={[
          { at: 0, x: 2420, y: 560, zoom: 1.45 },
          { at: 160, x: 2330, y: 520, zoom: 1.3, ease: 'linear' },
        ]}
        hud={
          <ListDrop
            f={f}
            at={0}
            x={60}
            y={560}
            w={400}
            title="Heist plan ♥"
            items={[
              { text: 'Bank', tickAt: 64 },
              { text: 'Casino', tickAt: 104 },
              { text: 'Lay low' },
            ]}
          />
        }
      >
        <MapCircle f={f} at={18} x={2060} y={400} label="Bank" />
        <MapCircle f={f} at={30} x={2560} y={660} label="Casino" />
        <Route f={f} at={40} dur={90} way={['garage', 'bank', 'casino', 'hideout']} bend={[0.15, -0.2, 0.18]} vehicle="car" style="solid" />
        <PinDrop f={f} at={132} place="hideout" label="Hideout" icon="skull" color="#2b2a2e" side={-1} />
      </MapView>
    ),
  },
  {
    name: 'Age + Inventory',
    len: 90,
    settle: 80,
    backdrop: true,
    node: (f) => (
      <g>
        <g transform="translate(960 820)">
          <Bust />
        </g>
        <AgeCounter f={f} from={0} to={35} label="Age" />
        <InventoryHud
          f={f}
          slots={4}
          items={[
            { key: 'mask', label: 'Skull mask', icon: <SkullIcon />, at: 30 },
            { key: 'hat', label: 'The hat', icon: <HatIcon />, at: 48 },
            { key: 'blade', label: 'Knife', icon: <BladeIcon />, at: 66 },
          ]}
        />
      </g>
    ),
  },
];

const Frame: React.FC<{ beat: Beat; f: number }> = ({ beat, f }) => {
  const { width: W, height: H } = useVideoConfig();
  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: 'absolute', inset: 0 }}>
      <OverlayDefs />
      {beat.backdrop ? <Backdrop /> : <rect width={W} height={H} fill="#2b2a2e" />}
      {beat.node(f)}
    </svg>
  );
};

export const DEMO_FRAMES = BEATS.reduce((s, b) => s + b.len, 0);

export const OverlayDemo: React.FC = () => {
  const frame = useCurrentFrame();
  let acc = 0;
  for (const b of BEATS) {
    if (frame < acc + b.len) {
      return (
        <AbsoluteFill style={{ background: '#111' }}>
          <Frame beat={b} f={frame - acc} />
        </AbsoluteFill>
      );
    }
    acc += b.len;
  }
  return null;
};

export const OverlaySheet: React.FC = () => {
  const { width: W, height: H } = useVideoConfig();
  const cols = 5;
  const rows = Math.ceil(BEATS.length / cols);
  const cw = W / cols;
  const ch = H / rows;
  const k = Math.min(cw / W, ch / H);
  return (
    <AbsoluteFill style={{ background: '#111' }}>
      {BEATS.map((b, i) => (
        <div
          key={b.name}
          style={{
            position: 'absolute',
            left: (i % cols) * cw + (cw - W * k) / 2,
            top: Math.floor(i / cols) * ch + (ch - H * k) / 2,
            width: W,
            height: H,
            transform: `scale(${k})`,
            transformOrigin: '0 0',
            overflow: 'hidden',
            outline: '6px solid #111',
          }}
        >
          <Frame beat={b} f={b.settle} />
          <div style={{ position: 'absolute', left: 30, bottom: 20, color: '#fff', font: '700 40px Bahnschrift', textShadow: '0 0 8px #000' }}>{`QA · ${b.name}`}</div>
        </div>
      ))}
    </AbsoluteFill>
  );
};

// Motion filmstrips: rows = beats, columns = sampled frames (verifies movement, not just the end pose).
const Strip: React.FC<{ names: string[]; at: (len: number) => number[] }> = ({ names, at }) => {
  const { width: W, height: H } = useVideoConfig();
  const beats = names.map((n) => BEATS.find((b) => b.name === n)).filter(Boolean) as Beat[];
  const cols = 4;
  const cw = W / cols;
  const ch = H / beats.length;
  const k = Math.min(cw / W, ch / H);
  return (
    <AbsoluteFill style={{ background: '#111' }}>
      {beats.flatMap((b, r) =>
        at(b.len).map((fr, c) => (
          <div
            key={`${b.name}-${c}`}
            style={{ position: 'absolute', left: c * cw + (cw - W * k) / 2, top: r * ch + (ch - H * k) / 2, width: W, height: H, transform: `scale(${k})`, transformOrigin: '0 0', overflow: 'hidden', outline: '6px solid #111' }}
          >
            <Frame beat={b} f={fr} />
            <div style={{ position: 'absolute', right: 30, top: 20, color: '#fff', font: '700 44px Bahnschrift', textShadow: '0 0 8px #000' }}>{`QA · ${b.name} · f${fr}`}</div>
          </div>
        )),
      )}
    </AbsoluteFill>
  );
};
const MAP_BEATS = ['Map · flight + follow cam', 'Map · territory takeover', 'Map · heist route'];
export const MapStrip: React.FC = () => <Strip names={MAP_BEATS} at={(len) => [Math.round(len * 0.12), Math.round(len * 0.4), Math.round(len * 0.62), len - 8]} />;
export const EntryStrip: React.FC = () => (
  <Strip names={['Newspaper', 'Stamp', 'Age + Inventory', 'ListDrop']} at={(len) => [4, 10, 22, Math.min(len - 1, 70)]} />
);

const TYPE_BEATS = ['KeyPhrase', 'Callout · aside', 'PortraitRow', 'HUD · badge + bar + source'];
export const TypeStrip: React.FC = () => <Strip names={TYPE_BEATS} at={() => [8, 11, 14, 60]} />;

export const CWI_COMPOSITIONS = [
  { id: 'CWI-KratosStyleTest', component: KratosStyleTest, frames: KRATOS_TEST_FRAMES, width: 1920, height: 1080 },
  { id: 'CWI-KratosStyleSheet', component: KratosStyleSheet, frames: 1, width: 1920, height: 1080 },
  { id: 'CWI-KratosFaceSheet', component: KratosFaceSheet, frames: 1, width: 1920, height: 1080 },
  ...TIME_COMPOSITIONS,
  { id: 'CWI-OverlayDemo', component: OverlayDemo, frames: DEMO_FRAMES, width: 1920, height: 1080 },
  { id: 'CWI-OverlaySheet', component: OverlaySheet, frames: 1, width: 1920, height: 1080 },
  { id: 'CWI-MapStrip', component: MapStrip, frames: 1, width: 1920, height: 1080 },
  { id: 'CWI-EntryStrip', component: EntryStrip, frames: 1, width: 1920, height: 1080 },
  { id: 'CWI-TypeStrip', component: TypeStrip, frames: 1, width: 1920, height: 1080 },
];
export const CWI_FPS = FPS;
