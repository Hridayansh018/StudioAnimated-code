// Live-world & time-skip toolkit (code-rendered, deterministic per frame).
//
//   Time of day ........ hourAt(), SkyCycle (sky gradient + stars + sun/moon arcs), DaylightGrade, nightness()
//   Time skip .......... ageAt() (feed KratosRig `age`), TimeSkipCard ("10 YEARS LATER" + fast-forward streaks)
//   Background life .... Walker (cheap silhouette person), BackgroundCrowd (walking / fleeing lanes),
//                        Skirmish (two silhouettes fighting with sparks)
//   Set dressing ....... BurningHouse (greek | norse, burn 0..1 with flames, smoke, embers, fire glow),
//                        CityBlock (night windows), RoadTraffic (lanes of rolling RealCars)
//
// Everything is a pure function of `frame`, so renders are repeatable and any frame can be previewed.
import React, { useId } from 'react';
import { INK, lw } from './look';
import { interpolate, useVideoConfig } from 'remotion';
import { FPS, clamp } from './theme';
import { RealCar } from './objects';

const safeId = (raw: string, prefix: string) => `${prefix}_${raw.replace(/[^a-zA-Z0-9_-]/g, '')}`;

// ── colour helpers ─────────────────────────────────────────────────────────
const hex = (c: string) => {
  const n = parseInt(c.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
};
export const lerpColor = (a: string, b: string, t: number) => {
  const A = hex(a);
  const B = hex(b);
  const m = A.map((v, i) => Math.round(v + (B[i] - v) * Math.max(0, Math.min(1, t))));
  return `#${m.map((v) => v.toString(16).padStart(2, '0')).join('')}`;
};
// deterministic pseudo-random in [0,1)
export const rand = (seed: number) => {
  const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

// ── Time of day ────────────────────────────────────────────────────────────
type SkyKey = { h: number; top: string; mid: string; horizon: string; grade: string; gradeOp: number; stars: number };
const SKY: SkyKey[] = [
  { h: 0, top: '#020617', mid: '#0b1530', horizon: '#1e293b', grade: '#1e3a8a', gradeOp: 0.5, stars: 1 },
  { h: 4.8, top: '#050a1f', mid: '#1e1b4b', horizon: '#3b2a4a', grade: '#312e81', gradeOp: 0.42, stars: 0.75 },
  { h: 6, top: '#1e3a8a', mid: '#9a3412', horizon: '#f59e0b', grade: '#f97316', gradeOp: 0.22, stars: 0.12 },
  { h: 8, top: '#2563eb', mid: '#60a5fa', horizon: '#bae6fd', grade: '#fff7ed', gradeOp: 0, stars: 0 },
  { h: 16, top: '#1d4ed8', mid: '#60a5fa', horizon: '#e0f2fe', grade: '#fff7ed', gradeOp: 0, stars: 0 },
  { h: 18, top: '#3730a3', mid: '#db2777', horizon: '#f59e0b', grade: '#ea580c', gradeOp: 0.24, stars: 0.08 },
  { h: 19.6, top: '#0f172a', mid: '#4c1d95', horizon: '#9a3412', grade: '#4c1d95', gradeOp: 0.4, stars: 0.55 },
  { h: 24, top: '#020617', mid: '#0b1530', horizon: '#1e293b', grade: '#1e3a8a', gradeOp: 0.5, stars: 1 },
];

export const skyAt = (hour: number) => {
  const h = ((hour % 24) + 24) % 24;
  const i = Math.max(0, SKY.findIndex((k, idx) => idx < SKY.length - 1 && h >= k.h && h < SKY[idx + 1].h));
  const a = SKY[i];
  const b = SKY[i + 1];
  const t = (h - a.h) / (b.h - a.h);
  return {
    top: lerpColor(a.top, b.top, t),
    mid: lerpColor(a.mid, b.mid, t),
    horizon: lerpColor(a.horizon, b.horizon, t),
    grade: lerpColor(a.grade, b.grade, t),
    gradeOp: a.gradeOp + (b.gradeOp - a.gradeOp) * t,
    stars: a.stars + (b.stars - a.stars) * t,
  };
};
/** Hour of day (0..24) at `frame`, starting at `startHour` and advancing `hoursPerSecond`. */
export const hourAt = (frame: number, startHour = 6, hoursPerSecond = 1) => (((startHour + (frame / FPS) * hoursPerSecond) % 24) + 24) % 24;
/** Whole days elapsed since the start of the cycle (for "DAY 3" counters). */
export const dayAt = (frame: number, startHour = 6, hoursPerSecond = 1) => Math.floor((startHour + (frame / FPS) * hoursPerSecond) / 24);
/** 0 at midday … 1 in deep night (drives window lights, fire glow, headlights). */
export const nightness = (hour: number) => skyAt(hour).stars;

export const SkyCycle: React.FC<{
  hour: number;
  horizonY?: number; // sun & moon set below this line (draw land after the sky so it covers them)
  w?: number;
  h?: number;
}> = ({ hour, horizonY, w, h }) => {
  const cfg = useVideoConfig();
  const W = w ?? cfg.width;
  const H = h ?? cfg.height;
  const HY = horizonY ?? H * 0.62;
  const id = safeId(useId(), 'sky');
  const sky = skyAt(hour);

  // Sun visible 6→18, moon 18→6, each on an elliptical arc rising from the left horizon.
  const arc = (phase: number) => {
    const ang = phase * Math.PI; // 0 = rising, 0.5 = zenith, 1 = setting
    return { x: W * 0.08 + (W * 0.84) * phase, y: HY - Math.sin(ang) * HY * 0.82 + 40 };
  };
  const sunPhase = (hour - 5.6) / 12.8;
  const moonPhase = (((hour - 17.6 + 24) % 24)) / 12.8;
  const sun = arc(sunPhase);
  const moon = arc(moonPhase);
  const sunLow = 1 - Math.sin(Math.max(0, Math.min(1, sunPhase)) * Math.PI);

  return (
    <g pointerEvents="none">
      <defs>
        <linearGradient id={`${id}_g`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={sky.top} />
          <stop offset="62%" stopColor={sky.mid} />
          <stop offset="100%" stopColor={sky.horizon} />
        </linearGradient>
        <radialGradient id={`${id}_sun`}>
          <stop offset="0%" stopColor="#fffbeb" />
          <stop offset="35%" stopColor={lerpColor('#fde68a', '#f97316', sunLow)} stopOpacity={0.9} />
          <stop offset="100%" stopColor={lerpColor('#fde68a', '#f97316', sunLow)} stopOpacity={0} />
        </radialGradient>
        <radialGradient id={`${id}_moon`}>
          <stop offset="0%" stopColor="#e0f2fe" stopOpacity={0.55} />
          <stop offset="100%" stopColor="#e0f2fe" stopOpacity={0} />
        </radialGradient>
        <clipPath id={`${id}_clip`}>
          <rect x={0} y={0} width={W} height={HY} />
        </clipPath>
      </defs>
      <rect x={0} y={0} width={W} height={HY + 4} fill={`url(#${id}_g)`} />
      <g clipPath={`url(#${id}_clip)`}>
        {/* Stars fade in at dusk, twinkle, fade at dawn */}
        {sky.stars > 0.01 &&
          Array.from({ length: 90 }).map((_, i) => (
            <circle
              key={i}
              cx={rand(i) * W}
              cy={rand(i + 500) * HY * 0.85}
              r={0.8 + rand(i + 900) * 1.6}
              fill="#f8fafc"
              opacity={sky.stars * (0.45 + 0.55 * Math.abs(Math.sin(hour * 9 + i)))}
            />
          ))}
        {sunPhase > -0.05 && sunPhase < 1.05 && (
          <g transform={`translate(${sun.x},${sun.y})`}>
            <circle r={150} fill={`url(#${id}_sun)`} />
            <circle r={46} fill={lerpColor('#fef9c3', '#fb923c', sunLow)} />
          </g>
        )}
        {moonPhase > -0.05 && moonPhase < 1.05 && (
          <g transform={`translate(${moon.x},${moon.y})`}>
            <circle r={110} fill={`url(#${id}_moon)`} />
            <circle r={34} fill="#f1f5f9" />
            <circle cx={-9} cy={-6} r={6} fill="#cbd5e1" opacity={0.7} />
            <circle cx={10} cy={9} r={4.5} fill="#cbd5e1" opacity={0.6} />
            <circle cx={4} cy={-14} r={3} fill="#cbd5e1" opacity={0.6} />
          </g>
        )}
      </g>
    </g>
  );
};

/** Colour grade laid over the land & characters (not the sky): warm at golden hour, blue-dark at night. */
export const DaylightGrade: React.FC<{ hour: number; w?: number; h?: number; strength?: number }> = ({ hour, w, h, strength = 1 }) => {
  const cfg = useVideoConfig();
  const sky = skyAt(hour);
  if (sky.gradeOp <= 0.001) return null;
  return (
    <rect
      width={w ?? cfg.width}
      height={h ?? cfg.height}
      fill={sky.grade}
      opacity={Math.min(0.85, sky.gradeOp * 1.35 * strength)}
      style={{ mixBlendMode: 'multiply' }}
      pointerEvents="none"
    />
  );
};

// ── Time skip ──────────────────────────────────────────────────────────────
/** Eased 0..1 (or from..to) between two frames — feed KratosRig `age`, heightScale, etc. */
export const ageAt = (frame: number, startFrame: number, endFrame: number, from = 0, to = 1) => {
  const t = interpolate(frame, [startFrame, endFrame], [0, 1], clamp);
  return from + (to - from) * (t * t * (3 - 2 * t));
};

/** "10 YEARS LATER" style card with fast-forward streaks while the skip runs. */
export const TimeSkipCard: React.FC<{
  frame: number;
  startFrame: number;
  endFrame: number;
  label: string; // e.g. "10 YEARS LATER"
  sub?: string; // e.g. "SPARTA · 14 BC"
}> = ({ frame, startFrame, endFrame, label, sub }) => {
  const { width: W, height: H } = useVideoConfig();
  if (frame < startFrame || frame > endFrame + 30) return null;
  const inP = interpolate(frame, [startFrame, startFrame + 10], [0, 1], clamp);
  const outP = interpolate(frame, [endFrame, endFrame + 30], [1, 0], clamp);
  const op = Math.min(inP, outP);
  const running = frame < endFrame;
  return (
    <g pointerEvents="none" opacity={op}>
      {running &&
        Array.from({ length: 14 }).map((_, i) => {
          const y = rand(i) * H;
          const x = ((frame * (60 + rand(i + 3) * 80) + rand(i + 7) * W) % (W + 400)) - 200;
          return <rect key={i} x={x} y={y} width={180 + rand(i + 11) * 220} height={2.5} fill="#f8fafc" opacity={0.22} />;
        })}
      <g transform={`translate(${W / 2}, ${H * 0.16})`}>
        <rect x={-260} y={-44} width={520} height={sub ? 104 : 76} rx={14} fill="rgba(5, 8, 16, 0.72)" stroke="#fbbf24" strokeWidth={2} />
        <text x={0} y={8} textAnchor="middle" fill="#f8fafc" fontSize={40} fontWeight={900} letterSpacing={5} fontFamily="system-ui">
          {running && frame % 16 < 10 ? '►► ' : ''}
          {label}
        </text>
        {sub && (
          <text x={0} y={46} textAnchor="middle" fill="#fbbf24" fontSize={20} fontWeight={700} letterSpacing={3} fontFamily="system-ui">
            {sub}
          </text>
        )}
      </g>
    </g>
  );
};

// ── Background people (cheap silhouettes, so crowds stay fast to render) ────
export type WalkerKind = 'walk' | 'run' | 'fight' | 'idle';
export const Walker: React.FC<{
  x: number;
  y: number; // feet
  s?: number;
  phase: number; // advance each frame (walk cycle angle)
  color?: string;
  facing?: 1 | -1;
  kind?: WalkerKind;
  weapon?: boolean;
}> = ({ x, y, s = 1, phase, color = '#1f2937', facing = 1, kind = 'walk', weapon = false }) => {
  const amp = kind === 'run' ? 38 : kind === 'walk' ? 24 : kind === 'fight' ? 16 : 0;
  const sw = Math.sin(phase) * amp;
  const lean = kind === 'run' ? 12 : kind === 'fight' ? 8 : 0;
  const bob = kind === 'idle' ? 0 : Math.abs(Math.sin(phase)) * -3;
  const leg = (a: number, knee: number) => {
    const r = (a * Math.PI) / 180;
    const kx = Math.sin(r) * 26;
    const ky = Math.cos(r) * 26;
    const r2 = ((a + knee) * Math.PI) / 180;
    return `M 0 0 L ${kx} ${ky} L ${kx + Math.sin(r2) * 26} ${ky + Math.cos(r2) * 26}`;
  };
  const strike = kind === 'fight' ? Math.sin(phase * 1.3) : 0;
  const armA = kind === 'fight' ? -140 - strike * 60 : -sw * 0.9;
  const armB = kind === 'fight' ? 35 : sw * 0.9;
  const arm = (a: number) => {
    const r = (a * Math.PI) / 180;
    return { x: Math.sin(r) * 34, y: Math.cos(r) * 34 };
  };
  const ha = arm(armA);
  const hb = arm(armB);
  return (
    <g transform={`translate(${x},${y + bob}) scale(${facing * s},${s})`}>
      <ellipse cx={0} cy={2} rx={18} ry={4} fill="rgba(0,0,0,0.25)" />
      <g transform={`translate(0,-52) rotate(${lean})`}>
        <path d={leg(-sw, sw > 0 ? 0 : -sw * 0.8)} stroke={color} strokeWidth={9} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        <path d={leg(sw, sw < 0 ? 0 : sw * 0.8)} stroke={color} strokeWidth={9} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M -11 2 L -9 -40 Q 0 -46 9 -40 L 11 2 Z" fill={color} />
        <circle cx={1} cy={-54} r={11} fill={color} />
        <path d={`M -4 -36 L ${hb.x - 4} ${-36 + hb.y}`} stroke={color} strokeWidth={7} strokeLinecap="round" />
        <path d={`M 4 -36 L ${ha.x + 4} ${-36 + ha.y}`} stroke={color} strokeWidth={7} strokeLinecap="round" />
        {weapon && (
          <line
            x1={ha.x + 4}
            y1={-36 + ha.y}
            x2={ha.x + 4 + Math.sin(((armA + 10) * Math.PI) / 180) * 40}
            y2={-36 + ha.y + Math.cos(((armA + 10) * Math.PI) / 180) * 40}
            stroke={color}
            strokeWidth={3.5}
            strokeLinecap="round"
          />
        )}
      </g>
    </g>
  );
};

/** Lane of silhouettes crossing the frame (wraps around). `depth` 0 = near … 1 = far (smaller, slower, hazier). */
export const BackgroundCrowd: React.FC<{
  frame: number;
  y: number;
  count?: number;
  depth?: number;
  kind?: 'walk' | 'run';
  color?: string;
  haze?: string; // blend toward this colour with depth (use the sky horizon colour)
  seed?: number;
  direction?: 1 | -1 | 0; // 0 = mixed directions
  speed?: number; // px per frame at depth 0
  weapons?: boolean;
}> = ({ frame, y, count = 10, depth = 0.5, kind = 'walk', color = '#1f2937', haze = '#94a3b8', seed = 1, direction = 0, speed, weapons = false }) => {
  const { width: W } = useVideoConfig();
  const s = 1.15 - depth * 0.7;
  const fill = lerpColor(color, haze, depth * 0.55);
  const base = speed ?? (kind === 'run' ? 5.2 : 2.1);
  return (
    <g pointerEvents="none">
      {Array.from({ length: count }).map((_, i) => {
        const r = rand(seed * 100 + i);
        const dir: 1 | -1 = direction === 0 ? (rand(seed * 37 + i) > 0.5 ? 1 : -1) : direction;
        const v = base * s * (0.75 + rand(seed * 53 + i) * 0.5);
        const span = W + 300;
        const x0 = r * span;
        const x = (((x0 + dir * v * frame) % span) + span) % span - 150;
        const yy = y + (rand(seed * 71 + i) - 0.5) * 24 * s;
        return (
          <Walker
            key={i}
            x={x}
            y={yy}
            s={s * (0.9 + rand(seed * 91 + i) * 0.2)}
            phase={(frame * v * 0.11) + r * 6}
            color={fill}
            facing={dir}
            kind={kind}
            weapon={weapons && rand(seed * 13 + i) > 0.5}
          />
        );
      })}
    </g>
  );
};

/** Two silhouettes duelling, with a spark burst each time the blades meet. */
export const Skirmish: React.FC<{ frame: number; x: number; y: number; s?: number; color?: string; seed?: number }> = ({
  frame,
  x,
  y,
  s = 1,
  color = '#1f2937',
  seed = 0,
}) => {
  const ph = frame * 0.32 + seed;
  const clash = Math.sin(ph * 1.3); // strike peaks near +1
  const sway = Math.sin(ph * 0.4) * 10;
  return (
    <g transform={`translate(${x + sway},${y}) scale(${s})`} pointerEvents="none">
      <Walker x={-34} y={0} phase={ph} color={color} facing={1} kind="fight" weapon />
      <Walker x={34} y={0} phase={ph + Math.PI / 1.3} color={color} facing={-1} kind="fight" weapon />
      {clash > 0.92 && (
        <g transform="translate(0,-108)">
          {Array.from({ length: 7 }).map((_, i) => {
            const a = (i / 7) * Math.PI * 2 + seed;
            return <line key={i} x1={0} y1={0} x2={Math.cos(a) * 18} y2={Math.sin(a) * 18} stroke="#fde68a" strokeWidth={2.5} strokeLinecap="round" />;
          })}
          <circle r={5} fill="#fffbeb" />
        </g>
      )}
    </g>
  );
};

// ── Burning house ──────────────────────────────────────────────────────────
export const BurningHouse: React.FC<{
  frame: number;
  x: number;
  y: number; // ground line
  s?: number;
  style?: 'greek' | 'norse';
  burn?: number; // 0 intact … 1 fully ablaze / charred
  night?: number; // 0..1 – strengthens window & fire glow at night
  seed?: number;
}> = ({ frame, x, y, s = 1, style = 'greek', burn = 1, night = 0, seed = 0 }) => {
  const id = safeId(useId(), 'house');
  const b = Math.max(0, Math.min(1, burn));
  const wall = style === 'greek' ? lerpColor('#e7d3b0', '#3f2e22', b * 0.8) : lerpColor('#7c4a2a', '#2a1a12', b * 0.8);
  const roof = style === 'greek' ? lerpColor('#b45309', '#2b1810', b * 0.85) : lerpColor('#a16207', '#2b1810', b * 0.85);
  const flicker = 0.75 + 0.25 * Math.sin(frame * 0.6 + seed) * Math.sin(frame * 0.23 + seed * 2);
  const winGlow = Math.max(b * flicker, night * 0.55);
  return (
    <g transform={`translate(${x},${y}) scale(${s})`} pointerEvents="none">
      <defs>
        <radialGradient id={`${id}_glow`}>
          <stop offset="0%" stopColor="#fb923c" stopOpacity={0.55} />
          <stop offset="100%" stopColor="#fb923c" stopOpacity={0} />
        </radialGradient>
      </defs>
      {/* Fire light spilling on the ground and sky */}
      {b > 0.05 && <ellipse cx={0} cy={-90} rx={260 * (0.7 + 0.3 * flicker)} ry={200} fill={`url(#${id}_glow)`} opacity={b * (0.5 + night * 0.5)} />}

      {/* Smoke column (rises, drifts, expands, fades) */}
      {b > 0.1 &&
        Array.from({ length: 9 }).map((_, i) => {
          const life = ((frame * 1.1 + i * 37 + seed * 13) % 300) / 300;
          const sx = Math.sin(life * 5 + i + seed) * 30 + life * 80;
          return (
            <circle
              key={i}
              cx={sx}
              cy={-170 - life * 420}
              r={26 + life * 70}
              fill={lerpColor('#44403c', '#78716c', life)}
              opacity={(1 - life) * 0.55 * b}
            />
          );
        })}

      {/* Walls */}
      <rect x={-110} y={-120} width={220} height={120} fill={wall} stroke={INK()} strokeWidth={lw(3)} />
      {style === 'greek' ? (
        <>
          <path d="M -128 -118 L 0 -176 L 128 -118 Z" fill={roof} stroke={INK()} strokeWidth={lw(3)} strokeLinejoin="round" />
          <path d="M -100 -126 L 100 -126 M -70 -140 L 70 -140" stroke={lerpColor('#7c2d12', '#140c08', b)} strokeWidth={2} />
          <rect x={-104} y={-120} width={10} height={120} fill={lerpColor('#f5f5f4', '#3f2e22', b)} stroke={INK()} strokeWidth={lw(1.5)} />
          <rect x={94} y={-120} width={10} height={120} fill={lerpColor('#f5f5f4', '#3f2e22', b)} stroke={INK()} strokeWidth={lw(1.5)} />
        </>
      ) : (
        <>
          <path d="M -134 -112 L 0 -232 L 134 -112 Z" fill={roof} stroke={INK()} strokeWidth={lw(3)} strokeLinejoin="round" />
          {[-60, -20, 20, 60].map((lx) => (
            <path key={lx} d={`M ${lx} -116 L ${lx * 0.4} -200`} stroke={lerpColor('#713f12', '#140c08', b)} strokeWidth={2} />
          ))}
          <path d="M -12 -232 L -26 -258 M 12 -232 L 26 -258" stroke={roof} strokeWidth={6} strokeLinecap="round" />
          {[-90, -50, -10, 30, 70].map((lx) => (
            <line key={lx} x1={lx} y1={-120} x2={lx} y2={0} stroke={lerpColor('#5b3a1f', '#140c08', b)} strokeWidth={2} />
          ))}
        </>
      )}
      {/* Door + windows (glow orange when burning / warm at night) */}
      <rect x={-22} y={-70} width={44} height={70} fill={lerpColor('#3f2718', '#7c2d12', b * flicker)} stroke={INK()} strokeWidth={lw(2.5)} />
      {[-72, 72].map((wx) => (
        <rect key={wx} x={wx - 18} y={-96} width={36} height={30} fill={lerpColor('#1f2937', '#fdba74', winGlow)} stroke={INK()} strokeWidth={lw(2.5)} />
      ))}
      {/* Charring cracks */}
      {b > 0.5 && <path d="M -90 -40 L -70 -20 L -80 -4 M 60 -110 L 76 -84 L 66 -70" stroke="#140c08" strokeWidth={2.5} fill="none" opacity={(b - 0.5) * 2} />}

      {/* Flames on roof and from windows */}
      {b > 0.02 && (
        <>
          <g opacity={Math.min(1, b * 1.6)}>
            <FlameCluster x={-40} y={style === 'greek' ? -150 : -160} s={0.55 + b * 0.45} f={frame + seed * 7} />
            <FlameCluster x={50} y={style === 'greek' ? -140 : -150} s={0.45 + b * 0.5} f={frame * 1.2 + 11 + seed * 7} />
          </g>
          {b > 0.4 && (
            <g opacity={(b - 0.4) / 0.6}>
              <FlameCluster x={-72} y={-92} s={0.22} f={frame * 1.4 + 3} />
              <FlameCluster x={72} y={-92} s={0.22} f={frame * 1.3 + 17} />
            </g>
          )}
        </>
      )}
      {/* Embers drifting upward */}
      {b > 0.2 &&
        Array.from({ length: 16 }).map((_, i) => {
          const life = ((frame * 1.6 + i * 23 + seed * 5) % 160) / 160;
          return (
            <circle
              key={`e${i}`}
              cx={(rand(i + seed * 30) - 0.5) * 200 + Math.sin(life * 8 + i) * 18}
              cy={-140 - life * 360}
              r={1.6 + rand(i + 3) * 1.8}
              fill={life < 0.5 ? '#fde047' : '#f97316'}
              opacity={(1 - life) * b}
            />
          );
        })}
    </g>
  );
};

// ── Modern street ──────────────────────────────────────────────────────────
/** Row of city buildings; windows light up as `night` rises (deterministic pattern). */
export const CityBlock: React.FC<{ x?: number; y: number; w?: number; night?: number; seed?: number; tint?: string }> = ({
  x = 0,
  y,
  w,
  night = 0,
  seed = 2,
  tint = '#334155',
}) => {
  const cfg = useVideoConfig();
  const W = w ?? cfg.width;
  const out: React.ReactNode[] = [];
  let cx = x;
  let i = 0;
  while (cx < x + W) {
    const bw = 120 + rand(seed + i) * 140;
    const bh = 220 + rand(seed + i + 40) * 340;
    const shade = lerpColor(tint, '#0f172a', rand(seed + i + 80) * 0.5);
    out.push(
      <g key={i}>
        <rect x={cx} y={y - bh} width={bw - 8} height={bh} fill={shade} stroke={INK()} strokeWidth={lw(2)} />
        {Array.from({ length: Math.floor((bh - 30) / 34) }).flatMap((_, r) =>
          Array.from({ length: Math.floor((bw - 24) / 26) }).map((__, c) => {
            const on = rand(seed * 7 + i * 31 + r * 5 + c) < night * 0.75;
            return (
              <rect
                key={`${r}_${c}`}
                x={cx + 12 + c * 26}
                y={y - bh + 16 + r * 34}
                width={14}
                height={20}
                fill={on ? '#fde68a' : lerpColor('#94a3b8', '#1e293b', night)}
                opacity={on ? 0.95 : 0.6}
              />
            );
          })
        )}
      </g>
    );
    cx += bw;
    i++;
  }
  return <g pointerEvents="none">{out}</g>;
};

/** Two-lane road with rolling cars (upper lane drives left, lower lane right). */
export const RoadTraffic: React.FC<{
  frame: number;
  y: number; // top edge of the road
  w?: number;
  carsPerLane?: number;
  speed?: number; // px per frame
  night?: number;
  seed?: number;
}> = ({ frame, y, w, carsPerLane = 3, speed = 9, night = 0, seed = 4 }) => {
  const cfg = useVideoConfig();
  const W = w ?? cfg.width;
  const ROAD_H = 170;
  const colors = [
    ['#b91c1c', '#7f1d1d'],
    ['#1d4ed8', '#1e3a8a'],
    ['#f8fafc', '#94a3b8'],
    ['#eab308', '#a16207'],
    ['#0f766e', '#134e4a'],
    ['#334155', '#0f172a'],
  ];
  const lane = (laneIdx: number) => {
    const dir = laneIdx === 0 ? -1 : 1;
    const ly = y + (laneIdx === 0 ? 62 : 130);
    const sc = laneIdx === 0 ? 0.5 : 0.6;
    const span = W + 700;
    return Array.from({ length: carsPerLane }).map((_, i) => {
      const v = speed * (0.8 + rand(seed + laneIdx * 10 + i) * 0.45);
      const x0 = (i / carsPerLane) * span + rand(seed + i * 3 + laneIdx) * 140;
      const dist = v * frame;
      const x = ((((x0 + dir * dist) % span) + span) % span) - 350;
      const [body, shadow] = colors[Math.floor(rand(seed * 9 + laneIdx * 5 + i) * colors.length)];
      return (
        <RealCar
          key={`${laneIdx}_${i}`}
          x={x}
          y={ly - 30 * sc}
          s={sc}
          flip={dir === -1}
          bodyColor={body}
          bodyShadow={shadow}
          headlights={night > 0.3}
          wheelRot={(dist / (25 * sc)) * 57.3}
        />
      );
    });
  };
  return (
    <g pointerEvents="none">
      <rect x={0} y={y - 14} width={W} height={14} fill="#9ca3af" stroke={INK()} strokeWidth={lw(2)} />
      <rect x={0} y={y} width={W} height={ROAD_H} fill="#27272a" />
      {Array.from({ length: Math.ceil(W / 120) + 1 }).map((_, i) => (
        <rect key={i} x={i * 120} y={y + ROAD_H / 2 - 3} width={64} height={6} fill="#facc15" opacity={0.85} />
      ))}
      <rect x={0} y={y + ROAD_H} width={W} height={14} fill="#9ca3af" stroke={INK()} strokeWidth={lw(2)} />
      {lane(0)}
      {lane(1)}
    </g>
  );
};

// Flickering three-layer flame (used by BurningHouse and set dressing).
export const FlameCluster: React.FC<{ x: number; y: number; s?: number; f?: number }> = ({ x, y, s = 1, f = 0 }) => {
  const w = Math.sin(f * 0.35) * 8;
  return (
    <g transform={`translate(${x},${y}) scale(${s})`}>
      <path
        d={`M -130 0 L -110 -95 L -75 -45 L -45 ${-125 + w} L -15 -50 L 15 ${-135 - w} L 45 -55 L 85 ${-110 + w} L 115 -40 L 135 0 Z`}
        fill="#dc2626"
      />
      <path
        d={`M -105 0 L -85 -70 L -55 -30 L -30 ${-95 - w} L 0 -35 L 25 ${-105 + w} L 55 -40 L 85 -80 L 105 0 Z`}
        fill="#f97316"
      />
      <path
        d={`M -75 0 L -55 -42 L -30 -18 L -10 ${-62 + w} L 15 -22 L 40 ${-68 - w} L 70 0 Z`}
        fill="#fde047"
      />
    </g>
  );
};
