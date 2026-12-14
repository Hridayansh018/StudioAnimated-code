// 10 High-CTR YouTube Thumbnails (1280x720) — 5 Split (Timelapse / 2-Character) + 5 Single Hero Hooks.
// Code-rendered using canon CwiRig (Leon V1+V2, Ada V3), charLight, acting.tsx, and custom CTR typography.
import React from 'react';
import { AbsoluteFill } from 'remotion';
import { LookProvider } from '../../look';
import { CharacterLightDefs, charLight } from '../../lighting';
import { pose, type Emotion } from '../../acting';
import { Embers, Flame, GlowLight } from '../../series/crazy_what_if/polish';
import { CwiRig, faceStyleOf, type CwiId } from './leon_figures';
import { AlarmClock } from './leon_props';

const FONT_BLACK = '"Segoe UI Black", Impact, "Arial Black", sans-serif';
const FONT_COND = 'Bahnschrift, "Arial Narrow", "Segoe UI", sans-serif';

const rig = (
  id: CwiId,
  stage: string,
  emo: Emotion,
  x: number,
  y: number,
  s: number,
  opts: { turn?: number; age?: number; veins?: boolean; blades?: boolean; jacket?: boolean; prop?: any; tone?: any; side?: 'l' | 'r'; f?: number; joints?: any } = {}
) => (
  <g style={{ filter: charLight(opts.tone ?? 'day', opts.side ?? 'l', 'matte') }}>
    <CwiRig
      id={id}
      stage={stage}
      age={opts.age}
      x={x}
      y={y}
      s={s}
      f={opts.f ?? 0}
      headTurnX={opts.turn ?? 0.1}
      bodyTurnX={(opts.turn ?? 0.1) * 0.7}
      veins={opts.veins}
      bladeArms={opts.blades}
      jacket={opts.jacket}
      prop={opts.prop}
      joints={opts.joints}
      faceRender={pose(emo, faceStyleOf(id, stage))}
    />
  </g>
);

const CTRText: React.FC<{
  x: number;
  y: number;
  text: string;
  size?: number;
  fill?: string;
  anchor?: 'start' | 'middle' | 'end';
  rot?: number;
  strokeW?: number;
}> = ({ x, y, text, size = 86, fill = '#FFFFFF', anchor = 'middle', rot = 0, strokeW = 14 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot})`}>
    <text
      x={5}
      y={7}
      textAnchor={anchor}
      fontFamily={FONT_BLACK}
      fontSize={size}
      fontWeight={900}
      letterSpacing={-1}
      fill="#07080B"
      opacity={0.85}
    >
      {text}
    </text>
    <text
      x={0}
      y={0}
      textAnchor={anchor}
      fontFamily={FONT_BLACK}
      fontSize={size}
      fontWeight={900}
      letterSpacing={-1}
      fill={fill}
      stroke="#090A0E"
      strokeWidth={strokeW}
      paintOrder="stroke fill"
      strokeLinejoin="round"
    >
      {text}
    </text>
  </g>
);

const BadgePill: React.FC<{ x: number; y: number; text: string; bg?: string; fg?: string; rot?: number; w?: number }> = ({
  x, y, text, bg = '#D92B2B', fg = '#FFFFFF', rot = -2, w = 230,
}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot})`}>
    <rect x={-w / 2 + 4} y={-24 + 5} width={w} height={48} rx={8} fill="#07080B" opacity={0.7} />
    <rect x={-w / 2} y={-24} width={w} height={48} rx={8} fill={bg} stroke="#0B0C10" strokeWidth={4} />
    <text x={0} y={10} textAnchor="middle" fontFamily={FONT_COND} fontSize={28} fontWeight={800} letterSpacing={1.5} fill={fg}>
      {text}
    </text>
  </g>
);

const SplitFrame: React.FC<{ leftBg: React.ReactNode; rightBg: React.ReactNode; seamColor?: string }> = ({
  leftBg, rightBg, seamColor = '#F5C542',
}) => (
  <>
    <defs>
      <clipPath id="splitL"><polygon points="0,0 675,0 605,720 0,720" /></clipPath>
      <clipPath id="splitR"><polygon points="675,0 1280,0 1280,720 605,720" /></clipPath>
    </defs>
    <g clipPath="url(#splitL)">{leftBg}</g>
    <g clipPath="url(#splitR)">{rightBg}</g>
    <line x1={675} y1={-10} x2={605} y2={730} stroke="#07080B" strokeWidth={18} />
    <line x1={675} y1={-10} x2={605} y2={730} stroke={seamColor} strokeWidth={7} />
  </>
);

const wrap = (c: React.ReactNode): React.FC => () => (
  <LookProvider look="storybook">
    <AbsoluteFill style={{ background: '#0D1017' }}>
      <svg width={1280} height={720} viewBox="0 0 1280 720">
        <defs><CharacterLightDefs /></defs>
        {c}
      </svg>
    </AbsoluteFill>
  </LookProvider>
);

// ── 1 (SPLIT TIMELAPSE): 1998 Rookie vs 2026 Broken ──────────────────────────
const T01 = wrap(
  <g>
    <SplitFrame
      seamColor="#F5C542"
      leftBg={
        <g>
          <rect width={700} height={720} fill="#14233C" />
          <GlowLight x={290} y={320} r={420} color="#5BB5FF" strength={0.42} />
          {rig('leon', 'rookie_1998', 'determined', 310, 690, 3.05, { turn: 0.2, prop: 'flashlight', tone: 'night', side: 'r' })}
        </g>
      }
      rightBg={
        <g>
          <rect x={580} width={700} height={720} fill="#211216" />
          <GlowLight x={980} y={320} r={440} color="#FF5A2A" strength={0.44} />
          <Embers f={12} n={45} area={[600, 0, 680, 720]} />
          {rig('leon', 'veteran_2026', 'pain', 975, 690, 3.05, { turn: -0.2, prop: 'pistol', tone: 'ember', side: 'l' })}
        </g>
      }
    />
    <BadgePill x={180} y={640} text="1998 · DAY 1" bg="#225B9E" w={220} />
    <BadgePill x={1100} y={640} text="2026 · YEAR 28" bg="#B82525" w={250} rot={2} />
    <CTRText x={640} y={108} text="ONE SHIFT." size={92} fill="#FFFFFF" rot={-2} />
    <CTRText x={640} y={196} text="28 YEARS OF HELL" size={72} fill="#F5C542" rot={-2} strokeW={12} />
  </g>
);

// ── 2 (SPLIT TIMELAPSE): Kid Age 0 vs Veteran Age 49 ─────────────────────────
const T02 = wrap(
  <g>
    <SplitFrame
      seamColor="#FFFFFF"
      leftBg={
        <g>
          <rect width={700} height={720} fill="#2A261E" />
          <GlowLight x={310} y={350} r={430} color="#FFD788" strength={0.48} />
          {rig('leon', 'kid', 'happy', 310, 625, 3.35, { age: 6, turn: 0.22, tone: 'day', side: 'r' })}
        </g>
      }
      rightBg={
        <g>
          <rect x={580} width={700} height={720} fill="#101824" />
          <GlowLight x={980} y={300} r={450} color="#8AC4FF" strength={0.38} />
          {rig('leon', 'veteran_2026', 'furious', 970, 695, 3.08, { turn: -0.22, prop: 'pistol', tone: 'night', side: 'l' })}
        </g>
      }
    />
    <BadgePill x={190} y={645} text="AGE 6 · SAFE" bg="#C98D26" fg="#0B0C10" w={215} />
    <BadgePill x={1090} y={645} text="AGE 49 · TRAPPED" bg="#B82525" w={265} rot={2} />
    <path d="M 555 360 L 660 360 L 660 325 L 735 375 L 660 425 L 660 390 L 555 390 Z" fill="#F5C542" stroke="#090A0E" strokeWidth={8} />
    <CTRText x={640} y={102} text="HOW HE CHANGED" size={84} fill="#F5C542" />
  </g>
);

// ── 3 (SPLIT 2-CHARACTER): Rookie Leon vs Towering Mr. X ─────────────────────
const T03 = wrap(
  <g>
    <SplitFrame
      seamColor="#FF3333"
      leftBg={
        <g>
          <rect width={700} height={720} fill="#0F1B33" />
          <GlowLight x={290} y={350} r={400} color="#4BA3FF" strength={0.38} />
          {rig('leon', 'rookie_1998', 'scared', 295, 700, 2.95, { turn: 0.25, prop: 'pistol', tone: 'night', side: 'r' })}
        </g>
      }
      rightBg={
        <g>
          <rect x={580} width={700} height={720} fill="#1B1218" />
          <GlowLight x={980} y={290} r={460} color="#FF3B3B" strength={0.42} />
          {rig('mr_x', 'tyrant_1998', 'determined', 965, 845, 3.35, { turn: -0.18, tone: 'ember', side: 'l' })}
        </g>
      }
    />
    <CTRText x={640} y={110} text="HE NEVER STOPS" size={88} fill="#FFFFFF" />
    <BadgePill x={640} y={175} text="0 ESCAPE ROUTES" bg="#D92626" w={310} rot={-1.5} />
  </g>
);

// ── 4 (SPLIT 2-CHARACTER): Leon vs Ada Wong ──────────────────────────────────
const T04 = wrap(
  <g>
    <SplitFrame
      seamColor="#E12836"
      leftBg={
        <g>
          <rect width={700} height={720} fill="#162133" />
          <GlowLight x={280} y={310} r={420} color="#6EB8FF" strength={0.38} />
          {rig('leon', 'agent_2004', 'skeptical', 295, 705, 3.05, { turn: 0.24, prop: 'pistol', tone: 'night', side: 'r' })}
        </g>
      }
      rightBg={
        <g>
          <rect x={580} width={700} height={720} fill="#2B0E16" />
          <GlowLight x={980} y={300} r={440} color="#FF3850" strength={0.46} />
          {rig('ada', 're4_2004', 'smug', 980, 685, 3.05, { turn: -0.24, prop: 'grapple', tone: 'ember', side: 'l' })}
        </g>
      }
    />
    <CTRText x={640} y={108} text="WHO SAVED WHO?" size={88} fill="#FFFFFF" />
    <BadgePill x={245} y={642} text="HUNTED" bg="#225B9E" w={190} />
    <BadgePill x={1035} y={642} text="ALWAYS LIES" bg="#B81E2E" w={230} rot={2} />
  </g>
);

// ── 5 (SPLIT 2-CHARACTER): Leon vs Mutated Blade Krauser ─────────────────────
const T05 = wrap(
  <g>
    <SplitFrame
      seamColor="#FF8822"
      leftBg={
        <g>
          <rect width={700} height={720} fill="#1C2430" />
          <GlowLight x={290} y={340} r={410} color="#FFB855" strength={0.4} />
          {rig('leon', 'agent_2004', 'angry', 285, 695, 2.85, { turn: 0.24, prop: 'knife', tone: 'dusk', side: 'r', joints: { rU: 58, rF: 108, lU: 20, lF: 35, rT: -3, rS: 1, lT: 9, lS: -3, lean: 4, head: 0 } })}
        </g>
      }
      rightBg={
        <g>
          <rect x={580} width={700} height={720} fill="#2A100D" />
          <GlowLight x={970} y={310} r={450} color="#FF451E" strength={0.5} />
          <Embers f={24} n={50} area={[590, 0, 690, 720]} />
          {rig('krauser', 'merc_2004', 'roar', 975, 710, 2.75, { turn: -0.22, blades: true, tone: 'ember', side: 'l', joints: { rU: 108, rF: 125, lU: -95, lF: -95, rT: -3, rS: 1, lT: 9, lS: -3, lean: -4, head: 0 } })}
        </g>
      }
    />
    <CTRText x={640} y={108} text="MENTOR OR ENEMY?" size={84} fill="#F5C542" rot={-1.5} />
    <BadgePill x={640} y={175} text="ONLY 1 KNIFE LEFT" bg="#C82820" w={310} rot={1.5} />
  </g>
);

// ── 6 (SINGLE HERO HOOK): Top-Secret Dossier Briefing ────────────────────────
const T06 = wrap(
  <g>
    <rect width={1280} height={720} fill="#1A1512" />
    <GlowLight x={420} y={330} r={520} color="#FFBB66" strength={0.42} />
    <GlowLight x={960} y={400} r={420} color="#D84A38" strength={0.25} />
    {rig('leon', 'agent_2004', 'determined', 360, 730, 3.25, { turn: 0.25, tone: 'dusk', side: 'r' })}
    {/* Manila classified dossier on right */}
    <g transform="translate(885 410) rotate(5)">
      <rect x={-215} y={-255} width={430} height={510} rx={12} fill="#D9B77A" stroke="#14110F" strokeWidth={8} />
      <rect x={-180} y={-210} width={150} height={175} fill="#22252C" stroke="#14110F" strokeWidth={4} />
      <text x={-105} y={-105} textAnchor="middle" fontFamily={FONT_BLACK} fontSize={88} fill="#F5C542">?</text>
      <rect x={-10} y={-195} width={190} height={18} rx={4} fill="#5C4830" />
      <rect x={-10} y={-155} width={160} height={14} rx={4} fill="#5C4830" opacity={0.75} />
      <rect x={-10} y={-120} width={175} height={14} rx={4} fill="#5C4830" opacity={0.75} />
      <rect x={-180} y={10} width={360} height={18} rx={4} fill="#5C4830" opacity={0.7} />
      <rect x={-180} y={48} width={310} height={18} rx={4} fill="#5C4830" opacity={0.7} />
      <g transform="translate(15 155) rotate(-11)">
        <rect x={-155} y={-40} width={310} height={80} rx={8} fill="none" stroke="#B81D18" strokeWidth={8} />
        <text x={0} y={16} textAnchor="middle" fontFamily={FONT_BLACK} fontSize={44} fill="#B81D18">CLASSIFIED</text>
      </g>
    </g>
    <CTRText x={640} y={106} text="NEVER READ THIS FILE" size={84} fill="#FFFFFF" />
    <CTRText x={360} y={665} text="YOU CAN'T QUIT" size={58} fill="#F5C542" strokeW={10} />
  </g>
);

// ── 7 (SINGLE HERO HOOK): Plaga Infection Clock (Neck Veins!) ────────────────
const T07 = wrap(
  <g>
    <rect width={1280} height={720} fill="#140D1E" />
    <GlowLight x={540} y={350} r={520} color="#A64BFF" strength={0.42} />
    <GlowLight x={920} y={360} r={340} color="#FF3555" strength={0.3} />
    {rig('leon', 'agent_2004_tee', 'pain', 410, 745, 3.35, { jacket: false, veins: true, turn: 0.25, tone: 'night', side: 'r' })}
    {/* Bold curiosity circle & arrow pointing directly at pulsing Plaga neck veins */}
    <circle cx={402} cy={558} r={48} fill="none" stroke="#FF3030" strokeWidth={7} strokeDasharray="14 8" />
    <path d="M 675 435 L 465 538" stroke="#FF3030" strokeWidth={14} strokeLinecap="round" />
    <polygon points="445,548 486,552 468,512" fill="#FF3030" stroke="#090A0E" strokeWidth={4} />
    <CTRText x={925} y={240} text="IN YOUR" size={84} fill="#FFFFFF" />
    <CTRText x={925} y={330} text="BLOOD." size={102} fill="#FF3B4E" />
    <BadgePill x={925} y={425} text="TIME LEFT: 18 HOURS" bg="#D92626" w={350} rot={-2} />
  </g>
);

// ── 8 (SINGLE HERO HOOK): Would You Pull The Trigger? (President Benford) ─────
const T08 = wrap(
  <g>
    <rect width={1280} height={720} fill="#0D1524" />
    <GlowLight x={290} y={300} r={460} color="#7CB8FF" strength={0.4} />
    <GlowLight x={980} y={300} r={440} color="#FF4538" strength={0.42} />
    {rig('leon', 'dso_2013', 'grief', 245, 675, 2.55, { turn: 0.35, prop: 'pistol', tone: 'night', side: 'r', joints: { rU: 88, rF: 88, lU: 78, lF: 90, rT: -4, rS: 2, lT: 8, lS: -2, lean: 2, head: 0 } })}
    {rig('benford', 'president_2013', 'roar', 975, 690, 2.85, { turn: -0.25, tone: 'ember', side: 'l' })}
    {/* Red crosshair centered cleanly over infected Benford's face */}
    <g transform="translate(960 475)" stroke="#FF2A2A" strokeWidth={6} fill="none">
      <circle cx={0} cy={0} r={75} strokeDasharray="18 10" />
      <circle cx={0} cy={0} r={22} />
      <line x1={-105} y1={0} x2={-40} y2={0} />
      <line x1={40} y1={0} x2={105} y2={0} />
      <line x1={0} y1={-105} x2={0} y2={-40} />
      <line x1={0} y1={40} x2={0} y2={105} />
    </g>
    <CTRText x={640} y={108} text="SHOOT THE PRESIDENT?" size={86} fill="#FFFFFF" />
    <BadgePill x={640} y={175} text="1 SECOND TO DECIDE" bg="#F5C542" fg="#0B0C10" w={320} />
  </g>
);

// ── 9 (SINGLE HERO HOOK): Overslept First Shift (Burning City) ────────────────
const T09 = wrap(
  <g>
    <rect width={1280} height={720} fill="#1E100E" />
    <GlowLight x={920} y={420} r={520} color="#FF7A28" strength={0.55} />
    <Flame f={10} x={840} y={690} h={340} seed={4} />
    <Flame f={18} x={1080} y={700} h={280} seed={9} />
    <Embers f={15} n={75} />
    {rig('leon', 'rookie_1998', 'shocked', 360, 705, 3.0, { turn: 0.2, prop: 'flashlight', tone: 'ember', side: 'r' })}
    <g transform="rotate(-8 955 480)">
      <AlarmClock x={955} y={480} s={2.5} hours={9.5} ring f={12} />
    </g>
    <CTRText x={795} y={120} text="YOU OVERSLEPT" size={82} fill="#F5C542" rot={-2} />
    <CTRText x={795} y={208} text="BY 1 HOUR." size={88} fill="#FFFFFF" rot={-2} />
    <BadgePill x={795} y={282} text="WORST FIRST DAY EVER" bg="#D92626" w={355} rot={-2} />
  </g>
);

// ── 10 (SINGLE HERO HOOK): Dawn Ruins / Worth 28 Years? ───────────────────────
const T10 = wrap(
  <g>
    <rect width={1280} height={720} fill="#25211A" />
    <GlowLight x={640} y={260} r={680} color="#FFE4A8" strength={0.62} />
    {/* Minimal iconic RPD ruin silhouette behind */}
    <polygon points="180,680 180,260 640,120 1100,260 1100,680" fill="#181511" opacity={0.45} />
    {rig('leon', 'veteran_2026', 'tired', 500, 690, 2.7, { turn: 0.14, prop: 'pistol', tone: 'divine', side: 'l' })}
    {rig('grace', 'requiem_2026', 'calm', 780, 690, 2.7, { turn: -0.14, prop: 'handlight', tone: 'divine', side: 'r' })}
    <CTRText x={640} y={108} text="WOULD YOU DO IT AGAIN?" size={78} fill="#FFFFFF" />
    <BadgePill x={640} y={175} text="28 YEARS IN ONE NIGHT" bg="#F5C542" fg="#0B0C10" w={365} />
  </g>
);

export const CTR_THUMBS: { id: string; component: React.FC }[] = [
  { id: 'ThumbCTR-01', component: T01 },
  { id: 'ThumbCTR-02', component: T02 },
  { id: 'ThumbCTR-03', component: T03 },
  { id: 'ThumbCTR-04', component: T04 },
  { id: 'ThumbCTR-05', component: T05 },
  { id: 'ThumbCTR-06', component: T06 },
  { id: 'ThumbCTR-07', component: T07 },
  { id: 'ThumbCTR-08', component: T08 },
  { id: 'ThumbCTR-09', component: T09 },
  { id: 'ThumbCTR-10', component: T10 },
];
