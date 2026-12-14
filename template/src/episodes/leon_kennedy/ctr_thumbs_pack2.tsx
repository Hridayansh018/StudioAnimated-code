// 9 High-CTR Thumbnails for Titles 1, 5, and 6 (3 distinct story/concept/hook styles per title, 1280x720).
// Split rule: Left panel text = CURIOSITY, Right panel text = HOOK.
import React from 'react';
import { AbsoluteFill } from 'remotion';
import { LookProvider } from '../../look';
import { CharacterLightDefs, charLight } from '../../lighting';
import { pose, type Emotion } from '../../acting';
import { Embers, Flame, GlowLight } from '../../series/crazy_what_if/polish';
import { CwiRig, faceStyleOf, type CwiId } from './leon_figures';
import { AlarmClock, CalendarPage, PropModel } from './leon_props';

const FONT_BLACK = '"Segoe UI Black", Impact, "Arial Black", sans-serif';
const FONT_COND = 'Bahnschrift, "Arial Narrow", "Segoe UI", sans-serif';

const rig = (
  id: CwiId,
  stage: string,
  emo: Emotion,
  x: number,
  y: number,
  s: number,
  opts: { turn?: number; age?: number; veins?: boolean; blades?: boolean; jacket?: boolean; prop?: any; tone?: any; side?: 'l' | 'r'; f?: number; joints?: any; facing?: 1 | -1 } = {}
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
      facing={opts.facing}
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
}> = ({ x, y, text, size = 66, fill = '#FFFFFF', anchor = 'middle', rot = 0, strokeW = 12 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot})`}>
    <text x={4} y={6} textAnchor={anchor} fontFamily={FONT_BLACK} fontSize={size} fontWeight={900} letterSpacing={-0.8} fill="#07080B" opacity={0.88}>
      {text}
    </text>
    <text x={0} y={0} textAnchor={anchor} fontFamily={FONT_BLACK} fontSize={size} fontWeight={900} letterSpacing={-0.8} fill={fill} stroke="#090A0E" strokeWidth={strokeW} paintOrder="stroke fill" strokeLinejoin="round">
      {text}
    </text>
  </g>
);

const Pill: React.FC<{ x: number; y: number; text: string; bg?: string; fg?: string; rot?: number; w?: number; size?: number }> = ({
  x, y, text, bg = '#D92B2B', fg = '#FFFFFF', rot = 0, w = 290, size = 27,
}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot})`}>
    <rect x={-w / 2 + 4} y={-23 + 5} width={w} height={46} rx={8} fill="#07080B" opacity={0.72} />
    <rect x={-w / 2} y={-23} width={w} height={46} rx={8} fill={bg} stroke="#0B0C10" strokeWidth={4} />
    <text x={0} y={9} textAnchor="middle" fontFamily={FONT_COND} fontSize={size} fontWeight={800} letterSpacing={1.3} fill={fg}>
      {text}
    </text>
  </g>
);

const SplitPanel: React.FC<{ leftBg: React.ReactNode; rightBg: React.ReactNode; seamColor?: string }> = ({
  leftBg, rightBg, seamColor = '#F5C542',
}) => (
  <>
    <defs>
      <clipPath id="p2_splitL"><polygon points="0,0 668,0 612,720 0,720" /></clipPath>
      <clipPath id="p2_splitR"><polygon points="668,0 1280,0 1280,720 612,720" /></clipPath>
    </defs>
    <g clipPath="url(#p2_splitL)">{leftBg}</g>
    <g clipPath="url(#p2_splitR)">{rightBg}</g>
    <line x1={668} y1={-10} x2={612} y2={730} stroke="#07080B" strokeWidth={18} />
    <line x1={668} y1={-10} x2={612} y2={730} stroke={seamColor} strokeWidth={7} />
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

// ═══════════════════════════════════════════════════════════════════════════
// TITLE 1: "What If You Woke Up as Leon Kennedy? (1 Shift -> 28 Years of Hell)"
// ═══════════════════════════════════════════════════════════════════════════

// T1-A · SPLIT TIMELAPSE (Curiosity on Left / Hook on Right)
const T1A = wrap(
  <g>
    <SplitPanel
      seamColor="#F5C542"
      leftBg={
        <g>
          <rect width={690} height={720} fill="#14243D" />
          <GlowLight x={300} y={440} r={400} color="#5BB5FF" strength={0.44} />
          {rig('leon', 'rookie_1998', 'calm', 305, 650, 2.75, { turn: 0.2, prop: 'flashlight', tone: 'night', side: 'r' })}
          <CTRText x={315} y={96} text="1 MORNING SHIFT?" size={56} fill="#FFFFFF" />
          <Pill x={315} y={156} text="DAY 1 · 1998 ROOKIE" bg="#225B9E" w={310} rot={-1.5} />
        </g>
      }
      rightBg={
        <g>
          <rect x={590} width={690} height={720} fill="#241013" />
          <GlowLight x={965} y={440} r={420} color="#FF5526" strength={0.48} />
          <Embers f={14} n={45} area={[610, 0, 670, 720]} />
          {rig('leon', 'veteran_2026', 'pain', 965, 650, 2.75, { turn: -0.2, prop: 'pistol', tone: 'ember', side: 'l' })}
          <CTRText x={965} y={96} text="28 YEARS OF HELL" size={56} fill="#F5C542" />
          <Pill x={965} y={156} text="STILL NO ESCAPE" bg="#C82626" w={290} rot={1.5} />
        </g>
      }
    />
  </g>
);

// T1-B · SINGLE HERO HOOK (Overslept Clock + Burning City)
const T1B = wrap(
  <g>
    <rect width={1280} height={720} fill="#1A0E0C" />
    <GlowLight x={940} y={460} r={540} color="#FF7224" strength={0.58} />
    <GlowLight x={340} y={450} r={400} color="#55A5FF" strength={0.28} />
    <Flame f={10} x={850} y={715} h={280} seed={3} />
    <Flame f={18} x={1110} y={720} h={240} seed={8} />
    <Embers f={18} n={70} />
    {rig('leon', 'rookie_1998', 'shocked', 315, 675, 2.95, { turn: 0.22, prop: 'flashlight', tone: 'ember', side: 'r' })}
    <g transform="rotate(-10 950 470)">
      <AlarmClock x={950} y={470} s={2.65} hours={9.5} ring f={12} />
    </g>
    <CTRText x={810} y={102} text="WOKE UP AS LEON..." size={68} fill="#FFFFFF" rot={-1.5} />
    <CTRText x={810} y={180} text="CITY ALREADY BURNING" size={60} fill="#F5C542" rot={-1.5} />
    <Pill x={810} y={248} text="LATE FOR DAY ONE" bg="#D92626" w={310} rot={-1.5} />
  </g>
);

// T1-C · 3-STAGE EVOLUTION PROGRESSION (Age 7 -> RE4 2004 -> 2026 Ruins)
const T1C = wrap(
  <g>
    <rect width={1280} height={720} fill="#12141A" />
    <GlowLight x={220} y={470} r={320} color="#FFD77E" strength={0.4} />
    <GlowLight x={640} y={440} r={350} color="#7CB8FF" strength={0.35} />
    <GlowLight x={1055} y={440} r={380} color="#FF452E" strength={0.45} />
    <Embers f={9} n={40} area={[820, 0, 460, 720]} />
    {rig('leon', 'kid', 'happy', 215, 630, 2.15, { age: 7, turn: 0.2, tone: 'day', side: 'r' })}
    {rig('leon', 'agent_2004', 'determined', 635, 665, 2.6, { turn: 0.12, prop: 'knife', tone: 'dusk', side: 'l' })}
    {rig('leon', 'veteran_2026', 'furious', 1055, 670, 2.65, { turn: -0.2, prop: 'pistol', tone: 'ember', side: 'l' })}
    <Pill x={215} y={265} text="AGE 7 · 1984" bg="#2E6F40" w={195} size={22} />
    <Pill x={635} y={265} text="RE4 · 2004" bg="#225B9E" w={180} size={22} />
    <Pill x={1055} y={265} text="RE9 · 2026" bg="#B82525" w={180} size={22} />
    <path d="M 380 460 L 430 460 L 430 442 L 470 472 L 430 502 L 430 484 L 380 484 Z" fill="#F5C542" stroke="#090A0E" strokeWidth={5} />
    <path d="M 800 460 L 850 460 L 850 442 L 890 472 L 850 502 L 850 484 L 800 484 Z" fill="#FF3D3D" stroke="#090A0E" strokeWidth={5} />
    <CTRText x={640} y={102} text="WOULD YOU SIGN THIS BADGE?" size={70} fill="#FFFFFF" />
    <Pill x={640} y={166} text="1 NIGHT · 3 DECADES · 0 WAY OUT" bg="#D92626" w={470} />
  </g>
);

// ═══════════════════════════════════════════════════════════════════════════
// TITLE 5: "Why Leon Kennedy Could Never Quit (Resident Evil's Darkest Secret)"
// ═══════════════════════════════════════════════════════════════════════════

// T5-A · SPLIT 2-CHARACTER (Leon vs Recruiter Benford Blackmail Deal)
const T5A = wrap(
  <g>
    <SplitPanel
      seamColor="#E63946"
      leftBg={
        <g>
          <rect width={690} height={720} fill="#18202C" />
          <GlowLight x={300} y={440} r={400} color="#7CB8FF" strength={0.38} />
          {rig('leon', 'rookie_1998', 'sad', 305, 650, 2.75, { turn: 0.22, tone: 'night', side: 'r' })}
          <CTRText x={315} y={96} text="WHY COULDN'T HE" size={54} fill="#FFFFFF" />
          <CTRText x={315} y={158} text="JUST QUIT?" size={60} fill="#F5C542" />
        </g>
      }
      rightBg={
        <g>
          <rect x={590} width={690} height={720} fill="#1E1311" />
          <GlowLight x={965} y={440} r={420} color="#FF4E33" strength={0.42} />
          {rig('benford', 'recruiter_1998', 'smug', 965, 650, 2.75, { turn: -0.22, tone: 'ember', side: 'l' })}
          <CTRText x={965} y={96} text="SAY NO = SHE DIES" size={52} fill="#FF4444" />
          <Pill x={965} y={156} text="GOVERNMENT TRAP" bg="#B81D18" w={290} rot={1.5} />
        </g>
      }
    />
  </g>
);

// T5-B · SINGLE HERO HORROR HOOK (Infected Neck Veins + Bio-Clock)
const T5B = wrap(
  <g>
    <rect width={1280} height={720} fill="#120B1C" />
    <GlowLight x={460} y={440} r={520} color="#9E48FF" strength={0.48} />
    <GlowLight x={1020} y={500} r={340} color="#34D8FF" strength={0.28} />
    {rig('leon', 'agent_2004_tee', 'pain', 365, 695, 3.2, { jacket: false, veins: true, turn: 0.24, tone: 'night', side: 'r' })}
    <circle cx={360} cy={552} r={44} fill="none" stroke="#FF3030" strokeWidth={7} strokeDasharray="13 7" />
    <path d="M 650 450 L 420 536" stroke="#FF3030" strokeWidth={14} strokeLinecap="round" />
    <polygon points="398,544 438,550 426,512" fill="#FF3030" stroke="#090A0E" strokeWidth={4} />
    <g transform="translate(1035 520) scale(3.4) rotate(14)">
      <PropModel id="injector" f={8} />
    </g>
    <CTRText x={890} y={165} text="DARKEST SECRET" size={70} fill="#FFFFFF" />
    <CTRText x={890} y={248} text="IN HIS BLOOD." size={82} fill="#FF3B4E" />
    <Pill x={890} y={330} text="WHY HE NEVER RETIRED" bg="#D92626" w={365} rot={-1.5} />
  </g>
);

// T5-C · SPLIT CONSPIRACY HOOK (D.S.O. Agent vs Classified Calendar/Files)
const T5C = wrap(
  <g>
    <SplitPanel
      seamColor="#F5C542"
      leftBg={
        <g>
          <rect width={690} height={720} fill="#141922" />
          <GlowLight x={305} y={450} r={400} color="#7CB8FF" strength={0.34} />
          {rig('leon', 'dso_2013', 'tired', 305, 650, 2.75, { turn: 0.18, tone: 'night', side: 'r' })}
          <CTRText x={315} y={96} text="TRIED TO LEAVE?" size={56} fill="#FFFFFF" />
          <Pill x={315} y={156} text="PHONE STILL RINGS" bg="#225B9E" w={305} rot={-1.5} />
        </g>
      }
      rightBg={
        <g>
          <rect x={590} width={690} height={720} fill="#221912" />
          <GlowLight x={965} y={440} r={420} color="#FFB85C" strength={0.38} />
          <CalendarPage x={960} y={450} s={1.45} rot={6} />
          <g transform="translate(960 580) rotate(-8)">
            <rect x={-145} y={-34} width={290} height={68} rx={8} fill="#181210" opacity={0.92} stroke="#D92626" strokeWidth={5} />
            <text x={0} y={12} textAnchor="middle" fontFamily={FONT_BLACK} fontSize={34} fill="#FF3D3D">NO EXIT</text>
          </g>
          <CTRText x={965} y={96} text="OWNED FOR LIFE" size={56} fill="#F5C542" />
          <Pill x={965} y={156} text="RACCOON SYNDROME" bg="#B82525" w={315} rot={1.5} />
        </g>
      }
    />
  </g>
);

// ═══════════════════════════════════════════════════════════════════════════
// TITLE 6: "Survive Resident Evil as Leon Kennedy… If You Don't Hesitate"
// ═══════════════════════════════════════════════════════════════════════════

// T6-A · SPLIT LETHAL DECISION (Teary DSO Leon vs President Benford)
const T6A = wrap(
  <g>
    <SplitPanel
      seamColor="#FF3030"
      leftBg={
        <g>
          <rect width={690} height={720} fill="#101B2D" />
          <GlowLight x={295} y={460} r={390} color="#6EB8FF" strength={0.38} />
          {rig('leon', 'dso_2013', 'grief', 275, 650, 2.65, { turn: 0.25, prop: 'pistol', tone: 'night', side: 'r', joints: { rU: 68, rF: 102, lU: 62, lF: 98, rT: -4, rS: 2, lT: 8, lS: -2, lean: 2, head: 0 } })}
          <CTRText x={315} y={96} text="WOULD YOU HESITATE?" size={48} fill="#FFFFFF" />
          <Pill x={315} y={156} text="HE'S YOUR FRIEND" bg="#225B9E" w={295} rot={-1.5} />
        </g>
      }
      rightBg={
        <g>
          <rect x={590} width={690} height={720} fill="#261013" />
          <GlowLight x={965} y={460} r={420} color="#FF3B2E" strength={0.44} />
          {rig('benford', 'president_2013', 'roar', 965, 650, 2.7, { veins: true, turn: -0.22, tone: 'ember', side: 'l' })}
          <g transform="translate(958 388)" stroke="#FF2A2A" strokeWidth={5.5} fill="none">
            <circle cx={0} cy={0} r={54} strokeDasharray="13 7" />
            <circle cx={0} cy={0} r={16} />
            <line x1={-76} y1={0} x2={-28} y2={0} />
            <line x1={28} y1={0} x2={76} y2={0} />
            <line x1={0} y1={-76} x2={0} y2={-28} />
            <line x1={0} y1={28} x2={0} y2={76} />
          </g>
          <CTRText x={965} y={96} text="1 SECOND = DEAD" size={56} fill="#F5C542" />
          <Pill x={965} y={156} text="PULL THE TRIGGER" bg="#D92626" w={295} rot={1.5} />
        </g>
      }
    />
  </g>
);

// T6-B · SINGLE HERO ACTION DUEL (Leon Knife vs Mutated Krauser Blades)
const T6B = wrap(
  <g>
    <rect width={1280} height={720} fill="#211012" />
    <GlowLight x={340} y={470} r={430} color="#FFAE4A" strength={0.42} />
    <GlowLight x={930} y={450} r={480} color="#FF3A1E" strength={0.5} />
    <Embers f={16} n={65} />
    {rig('leon', 'agent_2004', 'angry', 290, 675, 2.6, { turn: 0.25, prop: 'knife', tone: 'dusk', side: 'r', joints: { rU: 68, rF: 105, wr: 122, lU: -18, lF: 25, rT: -3, rS: 1, lT: 9, lS: -3, lean: 5, head: 0 } })}
    {rig('krauser', 'merc_2004', 'roar', 975, 675, 2.55, { turn: -0.25, blades: true, tone: 'ember', side: 'l', joints: { rU: -5, rF: -25, lU: -35, lF: -108, rT: -3, rS: 1, lT: 9, lS: -3, lean: -5, head: 0 } })}
    {/* Bright blade spark flash cleanly at blade meeting point */}
    <polygon points="595,442 613,490 663,494 619,520 635,566 595,534 553,566 571,520 527,494 577,490" fill="#FFF3A8" stroke="#FF8800" strokeWidth={5} />
    <CTRText x={640} y={108} text="BLINK ONCE = GAME OVER" size={78} fill="#FFFFFF" />
    <Pill x={640} y={175} text="NO BACKUP · KNIVES ONLY" bg="#D92626" w={395} rot={-1} />
  </g>
);

// T6-C · SPLIT HORROR CORNERED (Leon Trapped vs Mr. X)
const T6C = wrap(
  <g>
    <SplitPanel
      seamColor="#FF3333"
      leftBg={
        <g>
          <rect width={690} height={720} fill="#0F1B33" />
          <GlowLight x={305} y={460} r={390} color="#4BA3FF" strength={0.4} />
          {rig('leon', 'rookie_1998', 'scared', 305, 650, 2.75, { turn: 0.26, prop: 'pistol', tone: 'night', side: 'r' })}
          <CTRText x={315} y={96} text="FIGHT OR RUN?" size={58} fill="#FFFFFF" />
          <Pill x={315} y={156} text="ZERO AMMO LEFT" bg="#225B9E" w={285} rot={-1.5} />
        </g>
      }
      rightBg={
        <g>
          <rect x={590} width={690} height={720} fill="#1C1014" />
          <GlowLight x={965} y={450} r={440} color="#FF3B3B" strength={0.44} />
          {rig('mr_x', 'tyrant_1998', 'determined', 965, 715, 2.55, { turn: -0.18, tone: 'ember', side: 'l' })}
          <CTRText x={965} y={96} text="HE NEVER STOPS" size={56} fill="#F5C542" />
          <Pill x={965} y={156} text="WRONG TURN = DEATH" bg="#D92626" w={315} rot={1.5} />
        </g>
      }
    />
  </g>
);

export const CTR_THUMBS_PACK2: { id: string; component: React.FC }[] = [
  { id: 'ThumbT1-A', component: T1A },
  { id: 'ThumbT1-B', component: T1B },
  { id: 'ThumbT1-C', component: T1C },
  { id: 'ThumbT5-A', component: T5A },
  { id: 'ThumbT5-B', component: T5B },
  { id: 'ThumbT5-C', component: T5C },
  { id: 'ThumbT6-A', component: T6A },
  { id: 'ThumbT6-B', component: T6B },
  { id: 'ThumbT6-C', component: T6C },
];
