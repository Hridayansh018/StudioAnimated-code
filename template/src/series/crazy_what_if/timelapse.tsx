// Crazy What If — timelapse ("years pass") toolkit (series-only).
//
//   const T = timeline(f, { at: 24, dur: 300, ages: [7, 35], years: [1958, 1986], days: 14, seasons: 7 });
//   T.age / T.year / T.tDay / T.season / T.speed (0..1, peaks mid-ramp) / T.vf (virtual frame for ambient layers)
//
// The episode's own character rig should accept an `age` (or stage) prop; `Growing` + `OnionSkin` then turn it
// into a continuous grow-up shot. `DemoPerson` is only a stand-in for previews.
import React from 'react';
import { interpolate, interpolateColors, useVideoConfig } from 'remotion';
import { clamp } from '../../theme';
import { CWI, FONT, INK_W, OverlayDefs, easeInOut, rnd, useUid } from './fx';

// ---------------------------------------------------------------------------
// Timeline with a speed ramp (slow → very fast → slow), the classic timelapse feel
// ---------------------------------------------------------------------------
export type Timeline = {
  t: number; // eased 0..1
  raw: number; // linear 0..1
  speed: number; // 0..1, how fast time is running right now (for streaks, trails, blur)
  age: number;
  year: number;
  tDay: number;
  season: number;
  vf: number; // virtual frame: feed to Clouds/Traffic/etc. so they move faster while time races
};

export const timeline = (
  f: number,
  o: { at: number; dur: number; ages?: [number, number]; years?: [number, number]; days?: number; seasons?: number; dayStart?: number; seasonStart?: number; vfBoost?: number },
): Timeline => {
  const raw = interpolate(f, [o.at, o.at + o.dur], [0, 1], clamp);
  const t = easeInOut(raw);
  const speed = raw <= 0 || raw >= 1 ? 0 : Math.min(1, Math.sin(Math.PI * raw) * 1.15);
  const lerp = (r?: [number, number]) => (r ? r[0] + (r[1] - r[0]) * t : 0);
  return {
    t,
    raw,
    speed,
    age: lerp(o.ages),
    year: lerp(o.years),
    tDay: (o.dayStart ?? 0.45) + (o.days ?? 0) * t,
    season: (o.seasonStart ?? 0) + (o.seasons ?? 0) * 4 * t,
    vf: f + t * (o.vfBoost ?? 4000),
  };
};

// ---------------------------------------------------------------------------
// Growing figure helpers
// ---------------------------------------------------------------------------
/** Ghost copies of the figure at slightly younger ages, trailing behind while time races. */
export const OnionSkin: React.FC<{ age: number; speed: number; render: (age: number) => React.ReactNode; n?: number; step?: number }> = ({
  age,
  speed,
  render,
  n = 3,
  step = 2.2,
}) => {
  if (speed < 0.05) return null;
  return (
    <g>
      {Array.from({ length: n })
        .map((_, i) => n - i)
        .map((k) => (
          <g key={k} opacity={(0.32 * speed) / k} style={{ filter: 'grayscale(0.6)' }}>
            {render(Math.max(0, age - k * step * speed))}
          </g>
        ))}
    </g>
  );
};

/** Exposure flicker + vignette + soft speed streaks that sell "time is racing". */
export const TimeRush: React.FC<{ f: number; speed: number }> = ({ f, speed }) => {
  const { width: W, height: H } = useVideoConfig();
  if (speed <= 0.01) return null;
  const flick = (rnd(f) - 0.5) * 0.12 * speed;
  return (
    <g pointerEvents="none">
      <OverlayDefs />
      <rect width={W} height={H} fill={flick > 0 ? '#fff' : '#000'} opacity={Math.abs(flick)} />
      {Array.from({ length: 18 }).map((_, i) => {
        const y = rnd(i + Math.floor(f / 2) * 3) * H;
        return <rect key={i} x={0} y={y} width={W} height={1.5 + rnd(i) * 2} fill="#fff" opacity={0.05 * speed} />;
      })}
      <rect width={W} height={H} fill="url(#cwi-vignette)" opacity={0.8 * speed} />
    </g>
  );
};

// ---------------------------------------------------------------------------
// Clock, calendar, fast-forward tag
// ---------------------------------------------------------------------------
export const ClockSpin: React.FC<{ x: number; y: number; hours: number; r?: number; speed?: number }> = ({ x, y, hours, r = 74, speed = 0 }) => {
  const ha = (hours % 12) * 30;
  const ma = (hours % 1) * 360;
  return (
    <g transform={`translate(${x} ${y})`} filter="url(#cwi-shadow-sm)">
      <OverlayDefs />
      <circle r={r + 10} fill="#6b4a2e" stroke={CWI.ink} strokeWidth={INK_W} />
      <circle r={r} fill={CWI.paper} stroke={CWI.ink} strokeWidth={3} />
      {Array.from({ length: 12 }).map((_, i) => (
        <line key={i} x1={0} y1={-r + 8} x2={0} y2={-r + (i % 3 ? 16 : 24)} stroke={CWI.ink} strokeWidth={i % 3 ? 3 : 5} transform={`rotate(${i * 30})`} />
      ))}
      {/* motion-blur ghosts of the minute hand when time races */}
      {speed > 0.05 &&
        [1, 2, 3, 4].map((k) => <line key={k} x1={0} y1={0} x2={0} y2={-r * 0.8} stroke={CWI.ink} strokeWidth={5} strokeLinecap="round" opacity={(0.3 * speed) / k} transform={`rotate(${ma - k * 22 * speed})`} />)}
      <line x1={0} y1={0} x2={0} y2={-r * 0.5} stroke={CWI.ink} strokeWidth={8} strokeLinecap="round" transform={`rotate(${ha})`} />
      <line x1={0} y1={0} x2={0} y2={-r * 0.8} stroke={CWI.ink} strokeWidth={5} strokeLinecap="round" transform={`rotate(${ma})`} />
      <circle r={8} fill={CWI.red} stroke={CWI.ink} strokeWidth={3} />
    </g>
  );
};

/** Tear-off calendar: the current page sits on top, the previous one flies away. */
export const CalendarFlip: React.FC<{ x: number; y: number; value: number; title?: (n: number) => string; sub?: (n: number) => string; w?: number }> = ({
  x,
  y,
  value,
  title = (n) => String(n),
  sub = () => 'YEAR',
  w = 240,
}) => {
  const n = Math.floor(value);
  const fr = value - n;
  const h = w * 1.05;
  const fly = Math.min(1, fr / 0.45);
  const page = (k: number) => (
    <g>
      <rect width={w} height={h} rx={8} fill={CWI.white} stroke={CWI.ink} strokeWidth={INK_W} />
      <rect width={w} height={h * 0.26} rx={8} fill={CWI.red} stroke={CWI.ink} strokeWidth={INK_W} />
      <text x={w / 2} y={h * 0.19} textAnchor="middle" fontFamily={FONT.cond} fontWeight={700} fontSize={w * 0.13} letterSpacing={4} fill={CWI.white}>
        {sub(k)}
      </text>
      <text x={w / 2} y={h * 0.78} textAnchor="middle" fontFamily={FONT.caps} fontSize={w * 0.34} fill={CWI.ink}>
        {title(k)}
      </text>
    </g>
  );
  return (
    <g transform={`translate(${x - w / 2} ${y - h / 2})`}>
      <OverlayDefs />
      <g filter="url(#cwi-shadow)">
        <rect x={6} y={8} width={w} height={h} rx={8} fill="#d8cfbd" stroke={CWI.ink} strokeWidth={4} />
        {page(n)}
      </g>
      {fr > 0.0005 && fly < 1 && (
        <g transform={`translate(${fly * w * 0.9} ${-fly * h * 0.7 + fly * fly * h * 1.6}) rotate(${fly * 38} 0 0)`} opacity={1 - fly * 0.6}>
          {page(n - 1)}
        </g>
      )}
      {[0.25, 0.5, 0.75].map((k) => (
        <g key={k}>
          <rect x={w * k - 7} y={-18} width={14} height={34} rx={7} fill="#9aa3ad" stroke={CWI.ink} strokeWidth={3} />
        </g>
      ))}
    </g>
  );
};

/** VHS-style fast-forward tag: "▶▶ YEARS PASS  ×1000". */
export const FastForwardTag: React.FC<{ f: number; x: number; y: number; text: string; rate?: string; speed?: number }> = ({ f, x, y, text, rate, speed = 1 }) => {
  if (speed <= 0.02) return null;
  const blink = Math.floor(f / 8) % 2 === 0;
  return (
    <g transform={`translate(${x} ${y})`} opacity={Math.min(1, speed * 3)}>
      <text x={0} y={0} fontFamily={FONT.caps} fontSize={64} fill="#ffffff" stroke={CWI.ink} strokeWidth={8} paintOrder="stroke" opacity={blink ? 1 : 0.55}>
        ▶▶
      </text>
      <text x={136} y={-4} fontFamily={FONT.type} fontWeight={700} fontSize={40} fill="#ffffff" stroke={CWI.ink} strokeWidth={7} paintOrder="stroke">
        {text.toUpperCase()}
      </text>
      {rate && (
        <text x={136} y={40} fontFamily={FONT.type} fontWeight={700} fontSize={28} fill={CWI.yellow} stroke={CWI.ink} strokeWidth={6} paintOrder="stroke">
          {rate}
        </text>
      )}
    </g>
  );
};

// ---------------------------------------------------------------------------
// Demo stand-in figure that grows continuously from baby to old age.
// NOT A CHARACTER. Episodes must build the canon rig from CANON_LOOK.md; projects/crazy-what-if/tools/canon_check.py
// fails any episode that imports this. It always wears a 'STAND-IN' tag so it can't pass as canon in a review.
// ---------------------------------------------------------------------------
const G_AGES = [0, 1, 3, 7, 12, 16, 20, 60, 80];
const G_SIZE = [0.24, 0.3, 0.42, 0.56, 0.72, 0.9, 1, 1, 0.95];
export const DemoPerson: React.FC<{ age: number; f?: number; x?: number; y?: number; scale?: number; skin?: string; hair?: string }> = ({
  age,
  f = 0,
  x = 0,
  y = 0,
  scale = 1,
  skin = '#d9a77f',
  hair = '#2a1d16',
}) => {
  const id = useUid('dp');
  const tag = 'STAND-IN · NOT CANON';
  const Hgt = 560 * interpolate(age, G_AGES, G_SIZE, clamp);
  const heads = interpolate(age, [0, 3, 7, 12, 16, 20], [3, 3.8, 4.8, 5.6, 6.4, 7], clamp);
  const hr = Hgt / heads / 2; // head radius
  const shoulderY = -Hgt + hr * 2.15;
  const hipY = -Hgt * interpolate(age, [0, 7, 20], [0.36, 0.45, 0.48], clamp);
  const sw = hr * interpolate(age, [0, 7, 14, 20], [1.05, 1.15, 1.35, 1.55], clamp); // half shoulder width
  const hw = sw * 0.78;
  const limb = hr * interpolate(age, [0, 20], [0.42, 0.36], clamp);
  const breathe = 1 + 0.012 * Math.sin(f * 0.08);
  // outfit by life stage
  const stage = age < 3 ? 0 : age < 12 ? 1 : age < 18 ? 2 : age < 50 ? 3 : 4;
  const top = ['#a8d3e6', '#c8322b', '#3f7a4a', '#2a2a30', '#6f6a62'][stage];
  const bottom = ['#a8d3e6', '#2f4f7a', '#2f4f7a', '#33435c', '#4a4640'][stage];
  const hairC = interpolateColors(age, [0, 45, 65, 80], [hair, hair, '#9a9a9a', '#e4e4e4']);
  const eyeR = hr * interpolate(age, [0, 8, 20], [0.2, 0.15, 0.1], clamp);
  const stubble = interpolate(age, [17, 22], [0, 0.35], clamp);
  const wrinkles = interpolate(age, [45, 70], [0, 1], clamp);
  const legW = limb * 1.15;
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`} strokeLinejoin="round" strokeLinecap="round">
      <ellipse cx={0} cy={4} rx={sw * 1.4} ry={Math.max(8, hr * 0.25)} fill="rgba(0,0,0,0.28)" />
      {/* legs */}
      {[-1, 1].map((s) => (
        <g key={s}>
          <path d={`M ${s * hw * 0.5 - legW / 2} ${hipY} L ${s * hw * 0.55 - legW / 2} -6 L ${s * hw * 0.55 + legW / 2} -6 L ${s * hw * 0.5 + legW / 2} ${hipY} Z`} fill={bottom} stroke={CWI.ink} strokeWidth={5} />
          <path d={`M ${s * hw * 0.55 - legW * 0.7} 0 Q ${s * hw * 0.55 - legW * 0.7} ${-legW * 0.9} ${s * hw * 0.55} ${-legW * 0.9} Q ${s * hw * 0.55 + legW * 1.4} ${-legW * 0.7} ${s * hw * 0.55 + legW * 1.3} 0 Z`} fill="#2b221c" stroke={CWI.ink} strokeWidth={4} />
        </g>
      ))}
      {/* arms (relaxed, hanging) */}
      {[-1, 1].map((s) => (
        <g key={`a${s}`}>
          <path
            d={`M ${s * sw} ${shoulderY + limb * 0.5} Q ${s * (sw + limb * 0.8)} ${(shoulderY + hipY) / 2} ${s * (sw + limb * 0.3)} ${hipY + limb * 0.6}`}
            fill="none"
            stroke={CWI.ink}
            strokeWidth={limb * 2 + 10}
          />
          <path
            d={`M ${s * sw} ${shoulderY + limb * 0.5} Q ${s * (sw + limb * 0.8)} ${(shoulderY + hipY) / 2} ${s * (sw + limb * 0.3)} ${hipY + limb * 0.6}`}
            fill="none"
            stroke={top}
            strokeWidth={limb * 2}
          />
          <circle cx={s * (sw + limb * 0.3)} cy={hipY + limb * 1.1} r={limb * 1.05} fill={skin} stroke={CWI.ink} strokeWidth={4} />
        </g>
      ))}
      {/* torso */}
      <g transform={`translate(0 ${hipY}) scale(1 ${breathe}) translate(0 ${-hipY})`}>
        <clipPath id={`${id}-t`}>
          <path d={`M ${-sw} ${shoulderY + hr * 0.2} Q ${-sw} ${shoulderY - hr * 0.15} ${-sw * 0.6} ${shoulderY - hr * 0.15} L ${sw * 0.6} ${shoulderY - hr * 0.15} Q ${sw} ${shoulderY - hr * 0.15} ${sw} ${shoulderY + hr * 0.2} L ${hw} ${hipY + hr * 0.2} L ${-hw} ${hipY + hr * 0.2} Z`} />
        </clipPath>
        <path
          d={`M ${-sw} ${shoulderY + hr * 0.2} Q ${-sw} ${shoulderY - hr * 0.15} ${-sw * 0.6} ${shoulderY - hr * 0.15} L ${sw * 0.6} ${shoulderY - hr * 0.15} Q ${sw} ${shoulderY - hr * 0.15} ${sw} ${shoulderY + hr * 0.2} L ${hw} ${hipY + hr * 0.2} L ${-hw} ${hipY + hr * 0.2} Z`}
          fill={top}
          stroke={CWI.ink}
          strokeWidth={5}
        />
        <g clipPath={`url(#${id}-t)`}>
          <rect x={sw * 0.25} y={shoulderY - hr} width={sw * 2} height={Math.abs(hipY - shoulderY) + hr * 2} fill="#000" opacity={0.16} />
          {stage === 2 && <path d={`M ${-sw * 0.5} ${shoulderY} Q 0 ${shoulderY + hr * 0.9} ${sw * 0.5} ${shoulderY}`} fill="none" stroke="#2c5a36" strokeWidth={limb * 0.7} />}
          {stage === 3 && <path d={`M 0 ${shoulderY - hr * 0.1} L ${-sw * 0.35} ${shoulderY + hr * 1.2} M 0 ${shoulderY - hr * 0.1} L ${sw * 0.35} ${shoulderY + hr * 1.2}`} stroke="#151518" strokeWidth={limb * 0.5} />}
          {stage === 0 && <circle cx={0} cy={(shoulderY + hipY) / 2} r={hr * 0.25} fill="#f6e27a" stroke={CWI.ink} strokeWidth={2} />}
        </g>
      </g>
      {/* neck + head */}
      <rect x={-hr * 0.28} y={shoulderY - hr * 0.5} width={hr * 0.56} height={hr * 0.6} fill={skin} stroke={CWI.ink} strokeWidth={4} />
      <g transform={`translate(0 ${shoulderY - hr * 1.05})`}>
        <ellipse cx={0} cy={0} rx={hr * 0.92} ry={hr} fill={skin} stroke={CWI.ink} strokeWidth={5} />
        <path d={`M ${hr * 0.2} ${-hr * 0.9} Q ${hr * 0.95} ${-hr * 0.5} ${hr * 0.85} ${hr * 0.3} Q ${hr * 0.6} ${hr * 0.85} ${hr * 0.1} ${hr * 0.98} Z`} fill="#000" opacity={0.12} />
        {stubble > 0 && <path d={`M ${-hr * 0.7} ${hr * 0.15} Q 0 ${hr * 1.35} ${hr * 0.7} ${hr * 0.15} Q 0 ${hr * 0.75} ${-hr * 0.7} ${hr * 0.15} Z`} fill="#3a2a22" opacity={stubble} />}
        {/* hair */}
        <path
          d={`M ${-hr * 0.95} ${-hr * 0.05} Q ${-hr * 1.05} ${-hr * 1.15} 0 ${-hr * 1.1} Q ${hr * 1.05} ${-hr * 1.15} ${hr * 0.95} ${-hr * 0.05} Q ${hr * 0.6} ${-hr * 0.6} 0 ${-hr * 0.55} Q ${-hr * 0.6} ${-hr * 0.6} ${-hr * 0.95} ${-hr * 0.05} Z`}
          fill={hairC}
          stroke={CWI.ink}
          strokeWidth={4}
          opacity={age < 1 ? 0.4 : 1}
        />
        {/* eyes, brows, mouth */}
        {[-1, 1].map((s) => (
          <g key={`e${s}`}>
            <ellipse cx={s * hr * 0.36} cy={hr * 0.02} rx={eyeR} ry={eyeR * 1.15} fill={CWI.ink} />
            <circle cx={s * hr * 0.36 + eyeR * 0.35} cy={-eyeR * 0.3} r={eyeR * 0.35} fill="#fff" />
            <line x1={s * hr * 0.2} y1={-hr * 0.28} x2={s * hr * 0.55} y2={-hr * 0.3} stroke={CWI.ink} strokeWidth={Math.max(3, hr * 0.08)} />
          </g>
        ))}
        {wrinkles > 0 && <path d={`M ${-hr * 0.3} ${-hr * 0.45} h ${hr * 0.6}`} stroke={CWI.ink} strokeWidth={2} opacity={wrinkles * 0.6} />}
        <path d={`M ${-hr * 0.18} ${hr * 0.45} Q 0 ${hr * 0.58} ${hr * 0.18} ${hr * 0.45}`} fill="none" stroke={CWI.ink} strokeWidth={Math.max(3, hr * 0.07)} />
      </g>
      <g transform={`translate(0 ${shoulderY - hr * 2.35 - 30}) scale(${1 / scale})`}>
        <rect x={-150} y={-24} width={300} height={36} rx={8} fill="#ffe14d" stroke={CWI.ink} strokeWidth={3} strokeDasharray="8 5" />
        <text x={0} y={2} textAnchor="middle" fontFamily={FONT.cond} fontWeight={700} fontSize={20} letterSpacing={2} fill={CWI.ink}>
          {tag}
        </text>
      </g>
    </g>
  );
};
