// Crazy What If — living backgrounds + time-of-day lighting (series-only, SVG, frame-driven).
//
// Everything here is deterministic from the frame number, sized in 1920x1080 units, and layered
// back-to-front inside a scene (sky -> far city -> clouds -> mid set -> weather -> SceneLight tint).
//
//   tDay: 0 = midnight, 0.25 = sunrise, 0.5 = noon, 0.75 = sunset   (wraps, so tDay can just keep growing)
//   season: 0 = spring, 1 = summer, 2 = autumn, 3 = winter          (wraps; fractional = in-between)
import React from 'react';
import { interpolate, interpolateColors, useVideoConfig } from 'remotion';
import { clamp } from '../../theme';
import { CWI, rnd, useUid } from './fx';

const wrap01 = (x: number) => x - Math.floor(x);
const wrap = (x: number, span: number) => ((x % span) + span) % span;

// ---------------------------------------------------------------------------
// Time of day
// ---------------------------------------------------------------------------
const DAY_KEYS = [0, 0.2, 0.26, 0.34, 0.5, 0.66, 0.74, 0.8, 0.88, 1];
const SKY_TOP = ['#070b1f', '#121a44', '#3c4f8f', '#4f8fd0', '#4d97dc', '#4a80c4', '#40457f', '#1f2252', '#0c1130', '#070b1f'];
const SKY_HOR = ['#151c3f', '#3b3768', '#f08a5d', '#f6d29a', '#cfe7f3', '#f4d6a0', '#f0784e', '#5a3a6a', '#1c2147', '#151c3f'];
const TINT = ['#1b2550', '#2a2a5a', '#ff9a5a', '#fff1d6', '#ffffff', '#ffe7c2', '#ff8a4a', '#4a3570', '#1e2756', '#1b2550'];
const DARK = [0.58, 0.5, 0.22, 0.05, 0, 0.05, 0.2, 0.42, 0.55, 0.58];

export const daylight = (tDay: number) => {
  const t = wrap01(tDay);
  return {
    top: interpolateColors(t, DAY_KEYS, SKY_TOP),
    horizon: interpolateColors(t, DAY_KEYS, SKY_HOR),
    tint: interpolateColors(t, DAY_KEYS, TINT),
    dark: interpolate(t, DAY_KEYS, DARK, clamp), // 0 day … ~0.58 deep night
    night: interpolate(t, [0, 0.2, 0.28, 0.72, 0.8, 1], [1, 1, 0, 0, 1, 1], clamp), // stars / windows / street lamps
  };
};

/** Sky gradient, stars, sun & moon on opposite arcs, horizon glow. */
export const DayNightSky: React.FC<{ tDay: number; horizonY?: number; f?: number }> = ({ tDay, horizonY = 760, f = 0 }) => {
  const { width: W } = useVideoConfig();
  const id = useUid('sky');
  const L = daylight(tDay);
  const t = wrap01(tDay);
  // sun angle: rises at 0.25 (left), peaks at 0.5, sets at 0.75 (right)
  const arc = (phase: number) => {
    const a = (phase - 0.25) * Math.PI * 2; // 0 at sunrise
    return { x: W * 0.5 - Math.cos(a) * W * 0.46, y: horizonY - Math.sin(a) * horizonY * 0.78, up: Math.sin(a) };
  };
  const sun = arc(t);
  const moon = arc(wrap01(t + 0.5));
  return (
    <g>
      <linearGradient id={`${id}-g`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor={L.top} />
        <stop offset="1" stopColor={L.horizon} />
      </linearGradient>
      <rect x={-60} y={-60} width={W + 120} height={horizonY + 120} fill={`url(#${id}-g)`} />
      {/* stars */}
      <g opacity={L.night}>
        {Array.from({ length: 90 }).map((_, i) => (
          <circle key={i} cx={rnd(i) * W} cy={rnd(i + 200) * horizonY * 0.75} r={0.8 + rnd(i + 40) * 1.8} fill="#fff" opacity={0.35 + 0.65 * Math.abs(Math.sin(f * 0.05 + i))} />
        ))}
      </g>
      <radialGradient id={`${id}-sun`}>
        <stop offset="0" stopColor="#fff6d6" stopOpacity={0.95} />
        <stop offset="0.35" stopColor="#ffd27a" stopOpacity={0.45} />
        <stop offset="1" stopColor="#ffb35a" stopOpacity={0} />
      </radialGradient>
      {sun.up > -0.1 && (
        <g>
          <circle cx={sun.x} cy={sun.y} r={190} fill={`url(#${id}-sun)`} />
          <circle cx={sun.x} cy={sun.y} r={46} fill="#fff1c4" stroke={CWI.ink} strokeWidth={4} />
        </g>
      )}
      {moon.up > -0.1 && (
        <g>
          <circle cx={moon.x} cy={moon.y} r={120} fill="#dfe8ff" opacity={0.12} />
          <circle cx={moon.x} cy={moon.y} r={34} fill="#eef1f8" stroke={CWI.ink} strokeWidth={4} />
          <circle cx={moon.x - 9} cy={moon.y - 6} r={7} fill="#cdd3e0" />
          <circle cx={moon.x + 10} cy={moon.y + 9} r={5} fill="#cdd3e0" />
        </g>
      )}
    </g>
  );
};

/** Time-of-day colour over the finished set (put it ABOVE the set, BELOW lights/glows). */
export const SceneLight: React.FC<{ tDay: number; strength?: number }> = ({ tDay, strength = 1 }) => {
  const { width: W, height: H } = useVideoConfig();
  const L = daylight(tDay);
  return (
    <g pointerEvents="none">
      <rect width={W} height={H} fill={L.tint} opacity={0.55 * strength} style={{ mixBlendMode: 'multiply' }} />
      <rect width={W} height={H} fill="#0a0d24" opacity={L.dark * strength} />
    </g>
  );
};

// ---------------------------------------------------------------------------
// Clouds
// ---------------------------------------------------------------------------
const Cloud: React.FC<{ w: number; seed: number; fill: string; shade: string }> = ({ w, seed, fill, shade }) => {
  const puffs = Array.from({ length: 5 }, (_, i) => {
    const k = i / 4;
    return { x: (k - 0.5) * w * 0.8, y: -Math.sin(k * Math.PI) * w * 0.16 + (rnd(seed + i) - 0.5) * 8, r: w * (0.13 + Math.sin(k * Math.PI) * 0.12 + rnd(seed + i + 9) * 0.04) };
  });
  return (
    <g>
      {puffs.map((p, i) => (
        <circle key={`o${i}`} cx={p.x} cy={p.y} r={p.r + 4} fill={CWI.ink} />
      ))}
      <rect x={-w * 0.46} y={-4} width={w * 0.92} height={w * 0.1} rx={w * 0.05} fill={CWI.ink} />
      {puffs.map((p, i) => (
        <circle key={`f${i}`} cx={p.x} cy={p.y} r={p.r} fill={fill} />
      ))}
      <rect x={-w * 0.44} y={-2} width={w * 0.88} height={w * 0.08} rx={w * 0.04} fill={shade} />
    </g>
  );
};

/** Wrapping cloud layer. `speed` px/frame; `streak` (0..1) stretches clouds for timelapse. */
export const Clouds: React.FC<{ f: number; y?: number; band?: number; n?: number; speed?: number; size?: number; seed?: number; tDay?: number; streak?: number; opacity?: number }> = ({
  f,
  y = 160,
  band = 220,
  n = 6,
  speed = 0.6,
  size = 260,
  seed = 1,
  tDay = 0.5,
  streak = 0,
  opacity = 1,
}) => {
  const { width: W } = useVideoConfig();
  const L = daylight(tDay);
  const fill = interpolateColors(L.dark, [0, 0.6], ['#fbf7ee', '#5d6488']);
  const shade = interpolateColors(L.dark, [0, 0.6], ['#d9dde8', '#3e4466']);
  const span = W + size * 2;
  return (
    <g opacity={opacity}>
      {Array.from({ length: n }).map((_, i) => {
        const sz = size * (0.7 + rnd(seed * 9 + i) * 0.6);
        const x = wrap(rnd(seed + i) * span + f * speed * (0.7 + rnd(i + seed * 3) * 0.6), span) - size;
        const yy = y + rnd(seed * 5 + i) * band;
        return (
          <g key={i} transform={`translate(${x} ${yy}) scale(${1 + streak * 2.2} ${1 - streak * 0.45})`} opacity={1 - streak * 0.35}>
            <Cloud w={sz} seed={seed * 13 + i} fill={fill} shade={shade} />
          </g>
        );
      })}
    </g>
  );
};

// ---------------------------------------------------------------------------
// Birds (flapping V flock crossing the sky)
// ---------------------------------------------------------------------------
export const Birds: React.FC<{ f: number; n?: number; y?: number; speed?: number; dir?: 1 | -1; seed?: number; size?: number; color?: string }> = ({
  f,
  n = 7,
  y = 260,
  speed = 3.2,
  dir = 1,
  seed = 2,
  size = 22,
  color = CWI.ink,
}) => {
  const { width: W } = useVideoConfig();
  const span = W + 600;
  const lead = wrap(f * speed + rnd(seed) * span, span) - 300;
  return (
    <g>
      {Array.from({ length: n }).map((_, i) => {
        const row = Math.ceil(i / 2);
        const side = i % 2 ? 1 : -1;
        const x = lead - row * 46;
        const yy = y + side * row * 26 + Math.sin(f * 0.09 + i) * 6;
        const flap = Math.sin(f * 0.55 + i * 1.3); // wing beat (not a character joint)
        const wy = -size * 0.55 * flap;
        const px = dir > 0 ? x : W - x;
        return (
          <path
            key={i}
            d={`M ${-size} ${wy} Q ${-size * 0.4} ${wy * 0.2 - 4} 0 0 Q ${size * 0.4} ${wy * 0.2 - 4} ${size} ${wy}`}
            transform={`translate(${px} ${yy}) scale(${0.8 + rnd(i + seed) * 0.4})`}
            fill="none"
            stroke={color}
            strokeWidth={4}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        );
      })}
    </g>
  );
};

// ---------------------------------------------------------------------------
// Weather
// ---------------------------------------------------------------------------
export const Rain: React.FC<{ f: number; n?: number; speed?: number; angle?: number; groundY?: number; splashes?: boolean; color?: string; seed?: number }> = ({
  f,
  n = 160,
  speed = 46,
  angle = 12,
  groundY = 1000,
  splashes = true,
  color = '#cfe0f2',
  seed = 3,
}) => {
  const { width: W, height: H } = useVideoConfig();
  const dx = Math.tan((angle * Math.PI) / 180);
  const span = H + 200;
  return (
    <g pointerEvents="none">
      {Array.from({ length: n }).map((_, i) => {
        const len = 40 + rnd(i + seed) * 50;
        const sp = speed * (0.8 + rnd(i + 70) * 0.5);
        const y = wrap(rnd(i * 3 + seed) * span + f * sp, span) - 100;
        const x = rnd(i * 7 + seed) * (W + 300) - 150 + y * dx;
        return <line key={i} x1={x} y1={y} x2={x - len * dx} y2={y - len} stroke={color} strokeWidth={2 + rnd(i) * 1.5} opacity={0.35 + rnd(i + 5) * 0.4} strokeLinecap="round" />;
      })}
      {splashes &&
        Array.from({ length: 26 }).map((_, i) => {
          const period = 14 + Math.floor(rnd(i + 9) * 10);
          const ph = wrap(f + rnd(i) * period, period) / period;
          const x = rnd(i * 11 + seed) * W;
          const y = groundY + rnd(i * 5) * (H - groundY);
          return <ellipse key={`s${i}`} cx={x} cy={y} rx={4 + 22 * ph} ry={(4 + 22 * ph) * 0.3} fill="none" stroke={color} strokeWidth={2} opacity={(1 - ph) * 0.7} />;
        })}
    </g>
  );
};

export const Snow: React.FC<{ f: number; n?: number; wind?: number; speed?: number; seed?: number }> = ({ f, n = 140, wind = 0.6, speed = 1.6, seed = 5 }) => {
  const { width: W, height: H } = useVideoConfig();
  return (
    <g pointerEvents="none">
      {Array.from({ length: n }).map((_, i) => {
        const r = 2 + rnd(i + seed) * 5;
        const sp = speed * (0.6 + r / 6);
        const y = wrap(rnd(i * 3) * (H + 40) + f * sp, H + 40) - 20;
        const x = wrap(rnd(i * 7 + seed) * W + f * wind * (r / 4) + Math.sin(f * 0.04 + i) * 18, W + 40) - 20;
        return <circle key={i} cx={x} cy={y} r={r} fill="#fff" opacity={0.55 + rnd(i + 3) * 0.45} />;
      })}
    </g>
  );
};

export const FallingLeaves: React.FC<{ f: number; n?: number; colors?: string[]; wind?: number; seed?: number }> = ({
  f,
  n = 26,
  colors = ['#d9822b', '#c4512a', '#e3b23c', '#9c3d22'],
  wind = 1.4,
  seed = 7,
}) => {
  const { width: W, height: H } = useVideoConfig();
  return (
    <g pointerEvents="none">
      {Array.from({ length: n }).map((_, i) => {
        const sp = 1.6 + rnd(i + seed) * 1.6;
        const y = wrap(rnd(i * 3 + seed) * (H + 80) + f * sp, H + 80) - 40;
        const x = wrap(rnd(i * 7) * W + f * wind + Math.sin(f * 0.05 + i) * 40, W + 60) - 30;
        const rot = f * (3 + rnd(i) * 5) + i * 40;
        const flip = Math.cos(f * 0.08 + i); // tumbling
        return (
          <g key={i} transform={`translate(${x} ${y}) rotate(${rot}) scale(${flip} 1)`}>
            <path d="M 0 -14 Q 10 -4 0 14 Q -10 -4 0 -14 Z" fill={colors[i % colors.length]} stroke={CWI.ink} strokeWidth={2} />
            <line x1={0} y1={-12} x2={0} y2={12} stroke={CWI.ink} strokeWidth={1.2} opacity={0.6} />
          </g>
        );
      })}
    </g>
  );
};

/** Floating dust / pollen / fireflies. */
export const Motes: React.FC<{ f: number; n?: number; color?: string; glow?: boolean; seed?: number; area?: [number, number, number, number] }> = ({
  f,
  n = 40,
  color = '#fff3c4',
  glow,
  seed = 11,
  area,
}) => {
  const { width: W, height: H } = useVideoConfig();
  const [ax, ay, aw, ah] = area ?? [0, 0, W, H];
  return (
    <g pointerEvents="none">
      {Array.from({ length: n }).map((_, i) => {
        const x = ax + wrap(rnd(i + seed) * aw + Math.sin(f * 0.02 + i) * 30 + f * 0.2, aw);
        const y = ay + wrap(rnd(i * 5 + seed) * ah - f * (0.2 + rnd(i) * 0.5), ah);
        const tw = glow ? 0.25 + 0.75 * Math.max(0, Math.sin(f * 0.12 + i * 2.1)) : 0.25 + rnd(i + 2) * 0.4;
        return (
          <g key={i}>
            {glow && <circle cx={x} cy={y} r={14} fill={color} opacity={tw * 0.18} />}
            <circle cx={x} cy={y} r={glow ? 3.5 : 1.5 + rnd(i + 8) * 2} fill={color} opacity={tw} />
          </g>
        );
      })}
    </g>
  );
};

/** Lightning: bolt + sky flash at frame `at` (returns null outside its ~10 frames). */
export const Lightning: React.FC<{ f: number; at: number; x?: number; seed?: number }> = ({ f, at, x, seed = 1 }) => {
  const { width: W, height: H } = useVideoConfig();
  const t = f - at;
  if (t < 0 || t > 12) return null;
  const flash = t < 2 ? 0.85 : t < 4 ? 0.2 : t < 6 ? 0.6 : Math.max(0, 0.3 - (t - 6) * 0.05);
  const bx = x ?? W * (0.3 + rnd(seed) * 0.4);
  let px = bx;
  const pts: string[] = [`${px},0`];
  for (let i = 1; i <= 9; i++) {
    px += (rnd(seed * 10 + i) - 0.5) * 120;
    pts.push(`${px},${(i * H * 0.62) / 9}`);
  }
  return (
    <g pointerEvents="none">
      <rect width={W} height={H} fill="#e8f0ff" opacity={flash} />
      {t < 6 && (
        <g>
          <polyline points={pts.join(' ')} fill="none" stroke="#b9d3ff" strokeWidth={18} opacity={0.4} strokeLinejoin="round" />
          <polyline points={pts.join(' ')} fill="none" stroke="#ffffff" strokeWidth={6} strokeLinejoin="round" />
        </g>
      )}
    </g>
  );
};

// ---------------------------------------------------------------------------
// Set pieces with built-in motion
// ---------------------------------------------------------------------------
/** Chimney / exhaust / fire smoke: puffs rise, grow, drift and fade. */
export const Smoke: React.FC<{ f: number; x: number; y: number; rate?: number; drift?: number; color?: string; size?: number; seed?: number }> = ({
  f,
  x,
  y,
  rate = 10,
  drift = 0.9,
  color = '#d9d6cf',
  size = 26,
  seed = 1,
}) => {
  const life = 90;
  const n = Math.ceil(life / rate);
  return (
    <g pointerEvents="none">
      {Array.from({ length: n }).map((_, i) => {
        const age = wrap(f + i * rate + seed * 7, life);
        const k = age / life;
        const px = x + age * drift + Math.sin(age * 0.08 + i) * 10;
        const py = y - age * 2.2;
        const r = size * (0.5 + k * 2.2);
        return <circle key={i} cx={px} cy={py} r={r} fill={color} opacity={0.55 * (1 - k) * Math.min(1, age / 8)} stroke={CWI.ink} strokeWidth={k < 0.35 ? 2.5 : 0} />;
      })}
    </g>
  );
};

/** Moving glints on water. */
export const WaterShimmer: React.FC<{ f: number; x: number; y: number; w: number; h: number; color?: string; n?: number; speed?: number }> = ({
  f,
  x,
  y,
  w,
  h,
  color = '#ffffff',
  n = 36,
  speed = 0.8,
}) => (
  <g pointerEvents="none">
    {Array.from({ length: n }).map((_, i) => {
      const yy = y + rnd(i + 3) * h;
      const depth = (yy - y) / h; // nearer = longer
      const len = 20 + depth * 60;
      const xx = x + wrap(rnd(i) * w + f * speed * (0.5 + depth), w);
      const tw = Math.max(0, Math.sin(f * 0.1 + i * 1.7));
      return <line key={i} x1={xx} y1={yy} x2={xx + len} y2={yy} stroke={color} strokeWidth={2 + depth * 2} strokeLinecap="round" opacity={0.15 + tw * 0.55} />;
    })}
  </g>
);

/** City skyline whose windows switch on at dusk and flicker at night. */
export const CityBlock: React.FC<{ f: number; groundY: number; x?: number; w?: number; seed?: number; night: number; far?: boolean; color?: string; glowOnly?: boolean }> = ({
  f,
  groundY,
  x = 0,
  w,
  seed = 1,
  night,
  far,
  color,
  glowOnly,
}) => {
  const { width: W } = useVideoConfig();
  const total = w ?? W;
  const blds: { x: number; w: number; h: number }[] = [];
  let cx = x - 20;
  let i = 0;
  while (cx < x + total + 20) {
    const bw = (far ? 90 : 150) + rnd(seed * 17 + i) * (far ? 110 : 160);
    const bh = (far ? 180 : 260) + rnd(seed * 31 + i) * (far ? 260 : 380);
    blds.push({ x: cx, w: bw, h: bh });
    cx += bw + (far ? 4 : 14);
    i++;
  }
  const body = color ?? (far ? '#4a4f6e' : '#6b5a52');
  const lit = '#ffd77a';
  return (
    <g>
      {blds.map((b, bi) => {
        const top = groundY - b.h;
        const cols = Math.max(2, Math.floor(b.w / 38));
        const rows = Math.max(3, Math.floor(b.h / 52));
        return (
          <g key={bi}>
            {!glowOnly && <rect x={b.x} y={top} width={b.w} height={b.h + 4} fill={body} stroke={CWI.ink} strokeWidth={far ? 3 : 5} />}
            {!far && !glowOnly && <rect x={b.x} y={top} width={b.w * 0.28} height={b.h + 4} fill="#000" opacity={0.12} />}
            {Array.from({ length: rows * cols }).map((_, k) => {
              const c = k % cols;
              const r = Math.floor(k / cols);
              const seedK = seed * 1000 + bi * 97 + k;
              // each window has its own switch-on threshold and an occasional flicker
              // at most ~60% of windows ever light up; each has its own switch-on point and rare flicker
              const on = rnd(seedK) < night * 0.6 && !(rnd(seedK + Math.floor(f / 23)) > 0.97);
              const wx = b.x + 12 + c * ((b.w - 24) / cols);
              const wy = top + 18 + r * ((b.h - 30) / rows);
              if (glowOnly) {
                // lit windows re-drawn ABOVE SceneLight so they glow through the night tint
                return on ? <rect key={k} x={wx} y={wy} width={(b.w - 24) / cols - 10} height={(b.h - 30) / rows - 16} fill={lit} opacity={0.85 * night} /> : null;
              }
              return (
                <rect
                  key={k}
                  x={wx}
                  y={wy}
                  width={(b.w - 24) / cols - 10}
                  height={(b.h - 30) / rows - 16}
                  fill={on ? lit : far ? '#3a3f5a' : '#4a3d38'}
                  opacity={on ? 0.9 : 0.85}
                />
              );
            })}
          </g>
        );
      })}
    </g>
  );
};

/** Flickering neon sign (stutters on, hums, occasional dropout). */
export const NeonSign: React.FC<{ f: number; x: number; y: number; text: string; color?: string; size?: number; at?: number }> = ({
  f,
  x,
  y,
  text,
  color = '#ff4fa3',
  size = 64,
  at = 0,
}) => {
  const id = useUid('neon');
  const t = f - at;
  const boot = t < 0 ? 0 : t < 3 ? 1 : t < 5 ? 0 : t < 7 ? 1 : t < 8 ? 0.2 : 1;
  const drop = rnd(Math.floor(f / 3) + 77) > 0.93 ? 0.35 : 1;
  const hum = 0.9 + 0.1 * Math.sin(f * 1.7);
  const on = boot * drop * hum;
  const w = text.length * size * 0.62 + 50;
  return (
    <g>
      <filter id={id} x="-30%" y="-60%" width="160%" height="220%">
        <feGaussianBlur stdDeviation={10} />
      </filter>
      <rect x={x - w / 2} y={y - size} width={w} height={size * 1.45} rx={14} fill="#1b1520" stroke={CWI.ink} strokeWidth={5} />
      <text x={x} y={y + size * 0.15} textAnchor="middle" fontFamily='"Segoe Print", cursive' fontWeight={700} fontSize={size} fill={color} filter={`url(#${id})`} opacity={on}>
        {text}
      </text>
      <text x={x} y={y + size * 0.15} textAnchor="middle" fontFamily='"Segoe Print", cursive' fontWeight={700} fontSize={size} fill={on > 0.5 ? '#fff' : '#5a3a4a'} stroke={color} strokeWidth={3} opacity={0.4 + 0.6 * on}>
        {text}
      </text>
      <ellipse cx={x} cy={y + size * 1.3} rx={w * 0.7} ry={40} fill={color} opacity={0.18 * on} />
    </g>
  );
};

/** Road traffic. In timelapse mode the cars become long light trails. */
export const Traffic: React.FC<{ f: number; y: number; n?: number; speed?: number; trails?: number; night?: number; seed?: number }> = ({
  f,
  y,
  n = 6,
  speed = 9,
  trails = 0,
  night = 0,
  seed = 4,
}) => {
  const { width: W } = useVideoConfig();
  const span = W + 400;
  return (
    <g>
      {/* light trails (timelapse) */}
      {trails > 0 && (
        <g opacity={trails}>
          {Array.from({ length: 5 }).map((_, i) => (
            <rect key={`tw${i}`} x={0} y={y - 26 + i * 4} width={W} height={3} fill="#fff6d2" opacity={0.5 + 0.5 * Math.abs(Math.sin(f * 0.6 + i))} />
          ))}
          {Array.from({ length: 5 }).map((_, i) => (
            <rect key={`tr${i}`} x={0} y={y + 14 + i * 4} width={W} height={3} fill="#ff4a3a" opacity={0.5 + 0.5 * Math.abs(Math.sin(f * 0.7 + i))} />
          ))}
        </g>
      )}
      {trails < 1 &&
        Array.from({ length: n }).map((_, i) => {
          const dir = i % 2 ? 1 : -1;
          const lane = dir > 0 ? y + 22 : y - 22;
          const sp = speed * (0.8 + rnd(i + seed) * 0.5);
          const x = wrap(rnd(i * 13 + seed) * span + f * sp, span) - 200;
          const px = dir > 0 ? x : W - x;
          const col = ['#c8322b', '#d7a531', '#3d6fb5', '#e8e2d4', '#2f7a4a'][i % 5];
          return (
            <g key={i} transform={`translate(${px} ${lane}) scale(${dir} 1)`} opacity={1 - trails}>
              <rect x={-58} y={-22} width={116} height={30} rx={10} fill={col} stroke={CWI.ink} strokeWidth={4} />
              <path d="M -32 -22 L -20 -42 H 24 L 38 -22 Z" fill={col} stroke={CWI.ink} strokeWidth={4} strokeLinejoin="round" />
              <path d="M -24 -24 L -16 -38 H 20 L 30 -24 Z" fill="#a9c7d6" />
              <circle cx={-34} cy={10} r={13} fill="#222" stroke={CWI.ink} strokeWidth={3} />
              <circle cx={34} cy={10} r={13} fill="#222" stroke={CWI.ink} strokeWidth={3} />
              {night > 0.3 && <polygon points="58,-12 260,-40 260,30" fill="#fff6c8" opacity={0.25 * night} />}
            </g>
          );
        })}
    </g>
  );
};

/** Deciduous tree whose canopy follows the seasons (blossom → green → orange → bare + snow). */
export const SeasonTree: React.FC<{ f: number; x: number; y: number; h?: number; season: number; seed?: number }> = ({ f, x, y, h = 420, season, seed = 3 }) => {
  const s = wrap(season, 4);
  const KEYS = [0, 0.5, 1, 1.5, 2, 2.5, 3, 3.5, 4];
  const canopy = interpolateColors(s, KEYS, ['#8cbf5a', '#7db04e', '#4f8f3a', '#4f8f3a', '#d9822b', '#b8532a', '#8a6a4a', '#9cb35e', '#8cbf5a']);
  const fullness = interpolate(s, [0, 0.4, 2.3, 2.85, 3.2, 3.7, 4], [0.85, 1, 1, 0.6, 0, 0, 0.85], clamp);
  const blossom = interpolate(s, [0, 0.3, 0.7, 3.7, 4], [1, 1, 0, 0, 1], clamp);
  const snow = interpolate(s, [2.7, 3.0, 3.6, 3.85], [0, 1, 1, 0], clamp);
  const sway = Math.sin(f * 0.04 + seed) * 1.2;
  const puffs = Array.from({ length: 9 }, (_, i) => ({
    x: (rnd(seed + i) - 0.5) * h * 0.62,
    y: -h * 0.62 - rnd(seed * 3 + i) * h * 0.32,
    r: h * (0.13 + rnd(seed * 7 + i) * 0.07),
  }));
  return (
    <g transform={`translate(${x} ${y}) rotate(${sway} 0 0)`}>
      <ellipse cx={0} cy={4} rx={h * 0.28} ry={14} fill="rgba(0,0,0,0.25)" />
      <path d={`M -16 0 Q -10 ${-h * 0.4} -6 ${-h * 0.6} L 6 ${-h * 0.6} Q 10 ${-h * 0.4} 18 0 Z`} fill="#5c3f2a" stroke={CWI.ink} strokeWidth={5} strokeLinejoin="round" />
      {/* bare branches show as the canopy thins */}
      <g stroke="#5c3f2a" strokeWidth={8} strokeLinecap="round" opacity={1 - fullness * 0.8}>
        <path d={`M 0 ${-h * 0.5} Q ${-h * 0.18} ${-h * 0.7} ${-h * 0.26} ${-h * 0.86}`} fill="none" />
        <path d={`M 0 ${-h * 0.55} Q ${h * 0.2} ${-h * 0.72} ${h * 0.24} ${-h * 0.9}`} fill="none" />
        <path d={`M 0 ${-h * 0.6} L 0 ${-h * 0.95}`} fill="none" />
      </g>
      <g opacity={Math.min(1, fullness * 1.6)} transform={`scale(${0.6 + 0.4 * fullness})`}>
        {puffs.map((p, i) => (
          <circle key={`o${i}`} cx={p.x} cy={p.y} r={p.r + 5} fill={CWI.ink} />
        ))}
        {puffs.map((p, i) => (
          <circle key={`f${i}`} cx={p.x} cy={p.y} r={p.r} fill={canopy} />
        ))}
        {puffs.map((p, i) => (
          <circle key={`h${i}`} cx={p.x - p.r * 0.3} cy={p.y - p.r * 0.3} r={p.r * 0.45} fill="#fff" opacity={0.12} />
        ))}
        {blossom > 0 &&
          puffs.flatMap((p, i) =>
            Array.from({ length: 4 }).map((_, k) => (
              <circle key={`b${i}-${k}`} cx={p.x + (rnd(i * 9 + k) - 0.5) * p.r * 1.4} cy={p.y + (rnd(i * 5 + k) - 0.5) * p.r * 1.4} r={6} fill="#f7c6d4" opacity={blossom} />
            )),
          )}
      </g>
      {snow > 0 && (
        <g opacity={snow}>
          <path d={`M ${-h * 0.26} ${-h * 0.86} q 10 -8 20 0 M ${h * 0.24} ${-h * 0.9} q -10 -8 -20 0`} stroke="#fff" strokeWidth={9} strokeLinecap="round" fill="none" />
          <ellipse cx={0} cy={2} rx={h * 0.3} ry={12} fill="#f4f7fb" />
        </g>
      )}
    </g>
  );
};

/** Ground snow / autumn carpet driven by season. */
export const SeasonGround: React.FC<{ y: number; season: number; base?: string }> = ({ y, season, base = '#7c9a52' }) => {
  const { width: W, height: H } = useVideoConfig();
  const s = wrap(season, 4);
  const col = interpolateColors(s, [0, 1, 2, 2.6, 3, 3.6, 4], [base, '#6f9445', '#a58a42', '#b07a3a', '#eef2f7', '#eef2f7', base]);
  return <rect x={-20} y={y} width={W + 40} height={H - y + 20} fill={col} stroke={CWI.ink} strokeWidth={5} />;
};

/** Street lamp. Draw `part="post"` with the set, then `part="light"` ABOVE SceneLight so the pool
 *  actually brightens whatever stands under it. Switches on with `night` (stutters on, rare flicker). */
export const StreetLamp: React.FC<{ f: number; x: number; groundY: number; h?: number; night: number; part: 'post' | 'light'; color?: string; seed?: number }> = ({
  f,
  x,
  groundY,
  h = 420,
  night,
  part,
  color = '#ffd98a',
  seed = 1,
}) => {
  const id = useUid('lamp');
  const top = groundY - h;
  const hx = x + 70; // lamp head
  const hy = top + 26;
  if (part === 'post') {
    return (
      <g stroke={CWI.ink} strokeWidth={5} strokeLinejoin="round">
        <rect x={x - 9} y={top} width={18} height={h} fill="#2e3138" />
        <path d={`M ${x} ${top + 10} Q ${x + 10} ${top - 20} ${hx} ${top + 4}`} fill="none" stroke="#2e3138" strokeWidth={12} />
        <path d={`M ${x} ${top + 10} Q ${x + 10} ${top - 20} ${hx} ${top + 4}`} fill="none" stroke={CWI.ink} strokeWidth={4} opacity={0.4} />
        <path d={`M ${hx - 30} ${hy - 18} L ${hx + 30} ${hy - 18} L ${hx + 18} ${hy} L ${hx - 18} ${hy} Z`} fill="#3a3d45" />
        <rect x={x - 18} y={groundY - 16} width={36} height={16} rx={4} fill="#2e3138" />
      </g>
    );
  }
  const boot = interpolate(night, [0.45, 0.6], [0, 1], clamp);
  const stutter = boot > 0 && boot < 1 ? (rnd(f + seed) > 0.5 ? 1 : 0.2) : 1;
  const flick = rnd(Math.floor(f / 2) + seed * 50) > 0.985 ? 0.4 : 1;
  const on = boot * stutter * flick;
  if (on <= 0.01) return null;
  return (
    <g pointerEvents="none" style={{ mixBlendMode: 'screen' }} opacity={on}>
      <radialGradient id={`${id}-pool`} cx="50%" cy="50%" r="50%">
        <stop offset="0" stopColor={color} stopOpacity={0.55} />
        <stop offset="1" stopColor={color} stopOpacity={0} />
      </radialGradient>
      <linearGradient id={`${id}-cone`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor={color} stopOpacity={0.45} />
        <stop offset="1" stopColor={color} stopOpacity={0.04} />
      </linearGradient>
      <path d={`M ${hx - 16} ${hy} L ${hx + 16} ${hy} L ${hx + 170} ${groundY} L ${hx - 170} ${groundY} Z`} fill={`url(#${id}-cone)`} />
      <ellipse cx={hx} cy={groundY} rx={230} ry={46} fill={`url(#${id}-pool)`} />
      <circle cx={hx} cy={hy + 4} r={60} fill={`url(#${id}-pool)`} />
      <ellipse cx={hx} cy={hy + 2} rx={16} ry={7} fill="#fff6dc" />
    </g>
  );
};

/** Tint a character (or any foreground) for the time of day WITHOUT a full-frame overlay, so it can be
 *  layered above glowing windows / neon and still match the scene's light. */
export const Lit: React.FC<{ tDay: number; strength?: number; children: React.ReactNode }> = ({ tDay, strength = 1, children }) => {
  const id = useUid('lit');
  const L = daylight(tDay);
  const [r, g, b] = (L.tint.match(/[\d.]+/g) ?? ['255', '255', '255']).slice(0, 3).map((v) => Number(v) / 255);
  const k = (c: number) => (1 - strength) + strength * (0.5 + 0.5 * c) * (1 - L.dark * 0.95);
  return (
    <g>
      <filter id={id} colorInterpolationFilters="sRGB">
        <feColorMatrix type="matrix" values={`${k(r)} 0 0 0 0  0 ${k(g)} 0 0 0  0 0 ${k(b)} 0 0  0 0 0 1 0`} />
      </filter>
      <g filter={`url(#${id})`}>{children}</g>
    </g>
  );
};
export * from './polish';
