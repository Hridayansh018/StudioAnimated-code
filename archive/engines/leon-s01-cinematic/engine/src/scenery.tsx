// Shared painterly scenery pieces (storybook house style). Deterministic, SVG-only, sized in 1920-wide units.
//
//   CloudBank   puffy cloud band: inked tops, warm/cool lighter undersides, slow drift
//   Mountain    two-tone soft peak (lit / shadow face) with optional wavy snowcap
//   PineTree    tiered conifer with optional snow lips
//   GroundPlane gradient ground with soft strokes and blotches
//   WallTexture painted plaster: soft blotches + faint cracks
//   SeaWaves    stacked wave rows with white crest lines
//   SoftSky     3-stop sky gradient + optional sun glow
import React, { useId } from 'react';
import { INK, lw } from './look';

const sid = (raw: string, p: string) => `${p}_${raw.replace(/[^a-zA-Z0-9_-]/g, '')}`;
const rnd = (n: number) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

export const SoftSky: React.FC<{ top: string; mid: string; bottom: string; w?: number; h?: number; sun?: { x: number; y: number; r: number; color: string; strength?: number } }> = ({
  top,
  mid,
  bottom,
  w = 1920,
  h = 1080,
  sun,
}) => {
  const id = sid(useId(), 'sky');
  return (
    <g>
      <defs>
        <linearGradient id={`${id}_g`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={top} />
          <stop offset="55%" stopColor={mid} />
          <stop offset="100%" stopColor={bottom} />
        </linearGradient>
        {sun && (
          <radialGradient id={`${id}_sun`}>
            <stop offset="0%" stopColor={sun.color} stopOpacity={sun.strength ?? 0.85} />
            <stop offset="40%" stopColor={sun.color} stopOpacity={(sun.strength ?? 0.85) * 0.35} />
            <stop offset="100%" stopColor={sun.color} stopOpacity={0} />
          </radialGradient>
        )}
      </defs>
      <rect x={-120} y={-80} width={w + 240} height={h + 160} fill={`url(#${id}_g)`} />
      {sun && <circle cx={sun.x} cy={sun.y} r={sun.r} fill={`url(#${id}_sun)`} />}
    </g>
  );
};

/** Band of puffy clouds built from clusters (5 overlapping puffs each, big in the middle, small at the ends).
 *  Puffs merge into one inked silhouette; each puff gets a thin lighter rim on its underside.
 *  `hang` fills everything above `y`, for an overcast/storm ceiling. */
export const CloudBank: React.FC<{
  y: number;
  color: string;
  under: string;
  w?: number;
  count?: number; // clusters
  size?: number;
  seed?: number;
  f?: number;
  drift?: number; // px per frame
  hang?: boolean;
  opacity?: number;
}> = ({ y, color, under, w = 1920, count = 5, size = 1, seed = 1, f = 0, drift = 0.15, hang = false, opacity = 1 }) => {
  const id = sid(useId(), 'cloud');
  const span = w + 600;
  const SHAPE = [
    { dx: -1.55, dy: 0.3, k: 0.55 },
    { dx: -0.85, dy: 0.08, k: 0.82 },
    { dx: 0, dy: -0.12, k: 1 },
    { dx: 0.85, dy: 0.05, k: 0.8 },
    { dx: 1.5, dy: 0.28, k: 0.58 },
  ];
  const puffs = Array.from({ length: count }).flatMap((_, c) => {
    const base = (62 + rnd(seed * 31 + c) * 30) * size;
    const x0 = (c / count) * span + rnd(seed * 7 + c) * (span / count) * 0.35;
    const cx = (((x0 + f * drift) % span) + span) % span - 300;
    const cy = y + (rnd(seed * 13 + c) - 0.5) * 30 * size;
    return SHAPE.map((p, j) => ({ x: cx + p.dx * base, cy: cy + p.dy * base, r: base * p.k * (0.92 + rnd(seed + c * 5 + j) * 0.16) }));
  });
  if (hang) {
    // Storm ceiling: solid mass above, then three staggered rows of individually outlined puffs
    // (back rows darker), each with its own lit underside clipped to that puff.
    const rows = [y - 170 * size, y - 85 * size, y];
    const rowPuffs = rows.map((ry, r) =>
      Array.from({ length: count * 3 }).map((_, i) => {
        const pr = (58 + rnd(seed * 17 + r * 50 + i) * 34) * size;
        const step = span / (count * 3);
        const x0 = i * step + (r % 2) * step * 0.5 + rnd(seed * 3 + r * 40 + i) * step * 0.3;
        const x = (((x0 + f * drift * (0.7 + r * 0.3)) % span) + span) % span - 300;
        return { x, cy: ry + (rnd(seed * 23 + r * 30 + i) - 0.5) * 26 * size, r: pr };
      })
    );
    const shade = (r: number) => (r === 0 ? 0.55 : r === 1 ? 0.75 : 1);
    return (
      <g opacity={opacity} pointerEvents="none">
        <defs>
          {rowPuffs.flatMap((row, r) =>
            row.map((p, i) => (
              <clipPath key={`${r}_${i}`} id={`${id}_${r}_${i}`}>
                <circle cx={p.x} cy={p.cy} r={p.r} />
              </clipPath>
            ))
          )}
        </defs>
        <rect x={-300} y={-300} width={w + 600} height={rows[0] + 300} fill={color} />
        {rowPuffs.map((row, r) => (
          <g key={r}>
            {row.map((p, i) => (
              <g key={i}>
                <circle cx={p.x} cy={p.cy} r={p.r} fill={color} stroke={INK()} strokeWidth={lw(2.6)} />
                <g clipPath={`url(#${id}_${r}_${i})`}>
                  <ellipse cx={p.x + p.r * 0.1} cy={p.cy + p.r * 0.78} rx={p.r * 0.95} ry={p.r * 0.36} fill={under} opacity={shade(r)} />
                </g>
              </g>
            ))}
          </g>
        ))}
      </g>
    );
  }
  return (
    <g opacity={opacity} pointerEvents="none">
      <defs>
        <clipPath id={id}>
          {puffs.map((p, i) => (
            <circle key={i} cx={p.x} cy={p.cy} r={p.r} />
          ))}
        </clipPath>
      </defs>
      {/* pass 1: ink silhouette */}
      {puffs.map((p, i) => (
        <circle key={`i${i}`} cx={p.x} cy={p.cy} r={p.r} fill={color} stroke={INK()} strokeWidth={lw(3)} />
      ))}
      {/* pass 2: merged interior */}
      {puffs.map((p, i) => (
        <circle key={`f${i}`} cx={p.x} cy={p.cy} r={Math.max(1, p.r - lw(1.6))} fill={color} />
      ))}
      {/* thin lighter rim along each puff's underside, clipped to the bank */}
      <g clipPath={`url(#${id})`}>
        {puffs.map((p, i) => (
          <ellipse key={`u${i}`} cx={p.x + p.r * 0.08} cy={p.cy + p.r * 0.74} rx={p.r * 0.9} ry={p.r * 0.2} fill={under} />
        ))}
      </g>
    </g>
  );
};

/** Soft two-tone peak: lit left face, shadow right face, rounded apex, optional wavy snowcap. */
export const Mountain: React.FC<{
  x: number;
  y: number; // base line
  w: number;
  h: number;
  lit: string;
  shade: string;
  snow?: string;
  snowLine?: number; // 0..1 fraction of height covered by snow from the top
  plateau?: number; // 0..0.6 fraction of w kept as a flat rocky summit ledge (for temples / forts)
  ink?: boolean;
}> = ({ x, y, w, h, lit, shade, snow, snowLine = 0.3, plateau = 0, ink = true }) => {
  const hw = w / 2;
  const jitter = ((Math.round(x) * 31 + Math.round(w) * 17) % 19 - 9) / 9; // deterministic [-1..1]
  const pxOff = plateau > 0 ? 0 : hw * 0.08 * jitter;

  if (plateau > 0) {
    // Broad craggy mountain massif with a solid flat rocky plateau at y = -h
    const pw = hw * Math.min(0.6, Math.max(0.16, plateau));
    const outline =
      `M ${-hw} 0 L ${-hw * 0.78} ${-h * 0.36} L ${-hw * 0.64} ${-h * 0.32} L ${-hw * 0.44} ${-h * 0.72} ` +
      `L ${-pw * 1.18} ${-h * 0.9} L ${-pw} ${-h} L ${pw} ${-h} ` +
      `L ${pw * 1.2} ${-h * 0.88} L ${hw * 0.48} ${-h * 0.66} L ${hw * 0.68} ${-h * 0.38} L ${hw * 0.82} ${-h * 0.42} L ${hw} 0 Z`;
    const shadeFace =
      `M ${pw * 0.12} ${-h} L ${pw} ${-h} L ${pw * 1.2} ${-h * 0.88} L ${hw * 0.48} ${-h * 0.66} ` +
      `L ${hw * 0.68} ${-h * 0.38} L ${hw * 0.82} ${-h * 0.42} L ${hw} 0 L ${hw * 0.06} 0 L ${-hw * 0.05} ${-h * 0.45} L ${pw * 0.28} ${-h * 0.78} Z`;
    const ledgeCap = `M ${-pw * 1.06} ${-h + 10} L ${-pw} ${-h} L ${pw} ${-h} L ${pw * 1.08} ${-h + 10} L ${pw * 0.7} ${-h + 18} L ${-pw * 0.72} ${-h + 18} Z`;
    const strata1 = `M ${-hw * 0.44} ${-h * 0.72} L ${-pw * 0.2} ${-h * 0.56} L ${pw * 0.25} ${-h * 0.62}`;
    const strata2 = `M ${-hw * 0.78} ${-h * 0.36} L ${-hw * 0.24} ${-h * 0.22} L ${hw * 0.14} ${-h * 0.3}`;
    return (
      <g transform={`translate(${x},${y})`}>
        <path d={outline} fill={lit} stroke={ink ? INK() : 'none'} strokeWidth={lw(2.6)} strokeLinejoin="round" />
        <path d={shadeFace} fill={shade} />
        <path d={ledgeCap} fill={shade} opacity={0.45} />
        <path d={strata1} fill="none" stroke={shade} strokeWidth={lw(2.2)} opacity={0.55} />
        <path d={strata2} fill="none" stroke={shade} strokeWidth={lw(2)} opacity={0.45} />
        {snow && (
          <path
            d={`M ${-pw * 1.02} ${-h + 2} L ${-pw * 0.55} ${-h + 16} L ${-pw * 0.2} ${-h + 8} L ${pw * 0.3} ${-h + 18} L ${pw * 1.05} ${-h + 4} L ${pw} ${-h} L ${-pw} ${-h} Z`}
            fill={snow}
            opacity={0.75}
          />
        )}
      </g>
    );
  }

  // Craggy asymmetrical alpine peak with shoulder spurs and rock ridge lines (never a plain triangle)
  const shL = { x: -hw * 0.58, y: -h * (0.48 + 0.05 * jitter) };
  const notchL = { x: -hw * 0.42, y: -h * 0.41 };
  const ridgeL = { x: -hw * 0.19, y: -h * 0.84 };
  const peak = { x: pxOff, y: -h };
  const ridgeR = { x: pxOff + hw * 0.17, y: -h * 0.79 };
  const shR = { x: hw * 0.54, y: -h * (0.52 - 0.05 * jitter) };
  const notchR = { x: hw * 0.67, y: -h * 0.46 };

  const outline =
    `M ${-hw} 0 L ${-hw * 0.79} ${-h * 0.26} L ${shL.x} ${shL.y} L ${notchL.x} ${notchL.y} ` +
    `L ${ridgeL.x} ${ridgeL.y} L ${peak.x - Math.min(12, w * 0.02)} ${peak.y + 5} L ${peak.x + Math.min(12, w * 0.02)} ${peak.y + 4} ` +
    `L ${ridgeR.x} ${ridgeR.y} L ${shR.x} ${shR.y} L ${notchR.x} ${notchR.y} L ${hw * 0.84} ${-h * 0.22} L ${hw} 0 Z`;

  const shadeFace =
    `M ${peak.x} ${peak.y + 2} L ${ridgeR.x} ${ridgeR.y} L ${shR.x} ${shR.y} L ${notchR.x} ${notchR.y} L ${hw * 0.84} ${-h * 0.22} L ${hw} 0 ` +
    `L ${hw * 0.05} 0 L ${-hw * 0.08} ${-h * 0.36} L ${hw * 0.09} ${-h * 0.58} L ${peak.x - hw * 0.03} ${-h * 0.82} Z`;

  const sy = -h + h * snowLine;
  const sxL = peak.x - hw * snowLine * 0.88;
  const sxR = peak.x + hw * snowLine * 0.95;
  const snowPath =
    `M ${peak.x - Math.min(12, w * 0.02)} ${peak.y + 5} L ${peak.x + Math.min(12, w * 0.02)} ${peak.y + 4} ` +
    `L ${sxR} ${sy} Q ${sxR * 0.55 + peak.x * 0.45} ${sy + h * 0.06} ${peak.x + hw * 0.04} ${sy - h * 0.02} ` +
    `Q ${sxL * 0.5 + peak.x * 0.5} ${sy + h * 0.07} ${sxL} ${sy} Z`;

  return (
    <g transform={`translate(${x},${y})`}>
      <path d={outline} fill={lit} stroke={ink ? INK() : 'none'} strokeWidth={lw(2.6)} strokeLinejoin="round" />
      <path d={shadeFace} fill={shade} />
      <path d={`M ${shL.x} ${shL.y} L ${-hw * 0.22} ${-h * 0.32} L ${-hw * 0.08} ${-h * 0.36}`} fill="none" stroke={shade} strokeWidth={lw(2)} opacity={0.45} />
      {snow && (
        <>
          <path d={snowPath} fill={snow} stroke={ink ? INK() : 'none'} strokeWidth={lw(1.8)} strokeLinejoin="round" />
          <path d={`M ${peak.x} ${peak.y + 4} L ${sxR} ${sy} L ${peak.x + hw * 0.06} ${sy - h * 0.01} Z`} fill={shade} opacity={0.32} />
        </>
      )}
    </g>
  );
};

export const PineTree: React.FC<{ x: number; y: number; h: number; color: string; shade: string; snow?: string; trunk?: string }> = ({
  x,
  y,
  h,
  color,
  shade,
  snow,
  trunk = '#4a3324',
}) => {
  const tiers = 4;
  const w = h * 0.46;
  return (
    <g transform={`translate(${x},${y})`}>
      <rect x={-w * 0.06} y={-h * 0.14} width={w * 0.12} height={h * 0.14} fill={trunk} stroke={INK()} strokeWidth={lw(2)} />
      {Array.from({ length: tiers }).map((_, i) => {
        const k = (tiers - i) / tiers; // bottom tier widest
        const ty = -h * 0.12 - i * h * 0.21;
        const tw = w * (0.45 + 0.55 * k);
        const th = h * 0.34;
        return (
          <g key={i}>
            <path d={`M ${-tw / 2} ${ty} Q 0 ${ty + th * 0.12} ${tw / 2} ${ty} L ${tw * 0.06} ${ty - th} Q 0 ${ty - th * 1.06} ${-tw * 0.06} ${ty - th} Z`} fill={color} stroke={INK()} strokeWidth={lw(2.2)} strokeLinejoin="round" />
            <path d={`M 0 ${ty - th} L ${tw / 2} ${ty} Q ${tw * 0.25} ${ty + th * 0.08} 0 ${ty + th * 0.06} Z`} fill={shade} opacity={0.55} />
            {snow && (
              <path
                d={`M ${-tw * 0.18} ${ty - th * 0.62} Q 0 ${ty - th * 0.5} ${tw * 0.18} ${ty - th * 0.62} L ${tw * 0.05} ${ty - th * 0.98} L ${-tw * 0.05} ${ty - th * 0.98} Z M ${-tw * 0.48} ${ty - 1} Q ${-tw * 0.3} ${ty - th * 0.16} ${-tw * 0.12} ${ty - 2} Q ${tw * 0.1} ${ty - th * 0.14} ${tw * 0.3} ${ty - 2} Q ${tw * 0.42} ${ty - th * 0.08} ${tw * 0.48} ${ty - 1} Q 0 ${ty + th * 0.06} ${-tw * 0.48} ${ty - 1} Z`}
                fill={snow}
              />
            )}
          </g>
        );
      })}
    </g>
  );
};

export const GroundPlane: React.FC<{ y: number; top: string; bottom: string; stroke?: string; w?: number; h?: number; seed?: number; ink?: boolean }> = ({
  y,
  top,
  bottom,
  stroke,
  w = 1920,
  h = 1080,
  seed = 3,
  ink = true,
}) => {
  const id = sid(useId(), 'ground');
  return (
    <g>
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={top} />
          <stop offset="100%" stopColor={bottom} />
        </linearGradient>
      </defs>
      <rect x={-120} y={y} width={w + 240} height={h - y + 120} fill={`url(#${id})`} />
      {ink && <line x1={-120} y1={y} x2={w + 120} y2={y} stroke={INK()} strokeWidth={lw(2.6)} />}
      {stroke &&
        Array.from({ length: 34 }).map((_, i) => {
          const gx = rnd(seed + i) * w;
          const gy = y + 20 + rnd(seed + i + 50) * (h - y - 30);
          const len = 30 + rnd(seed + i + 90) * 90 * ((gy - y) / (h - y) + 0.4);
          return <path key={i} d={`M ${gx} ${gy} q ${len / 2} -4 ${len} 0`} stroke={stroke} strokeWidth={2} opacity={0.5} fill="none" strokeLinecap="round" />;
        })}
      {Array.from({ length: 7 }).map((_, i) => (
        <ellipse key={`b${i}`} cx={rnd(seed * 3 + i) * w} cy={y + 60 + rnd(seed * 5 + i) * (h - y - 80)} rx={120 + rnd(i + 7) * 160} ry={18 + rnd(i + 9) * 22} fill={bottom} opacity={0.35} />
      ))}
    </g>
  );
};

export const WallTexture: React.FC<{ x?: number; y?: number; w: number; h: number; color: string; blotch: string; seed?: number }> = ({
  x = 0,
  y = 0,
  w,
  h,
  color,
  blotch,
  seed = 5,
}) => (
  <g>
    <rect x={x} y={y} width={w} height={h} fill={color} />
    {Array.from({ length: 14 }).map((_, i) => (
      <ellipse key={i} cx={x + rnd(seed + i) * w} cy={y + rnd(seed + i + 20) * h} rx={80 + rnd(seed + i + 40) * 180} ry={30 + rnd(seed + i + 60) * 70} fill={blotch} opacity={0.35 + rnd(i) * 0.25} />
    ))}
    {Array.from({ length: 4 }).map((_, i) => {
      const cx = x + rnd(seed * 9 + i) * w;
      const cy = y + rnd(seed * 11 + i) * h * 0.8;
      return <path key={`c${i}`} d={`M ${cx} ${cy} l 14 20 l -6 16 l 12 18`} stroke={blotch} strokeWidth={2} fill="none" opacity={0.7} />;
    })}
  </g>
);

export const SeaWaves: React.FC<{ y: number; rows?: number; color: string; deep: string; crest?: string; w?: number; f?: number }> = ({
  y,
  rows = 5,
  color,
  deep,
  crest = '#f8fafc',
  w = 1920,
  f = 0,
}) => (
  <g>
    {Array.from({ length: rows }).map((_, r) => {
      const ry = y + r * (70 + r * 18);
      const amp = 10 + r * 5;
      const wl = 160 + r * 40;
      const shift = ((f * (0.6 + r * 0.3)) % wl) - wl;
      let d = `M ${-wl + shift} ${ry}`;
      for (let x = -wl + shift; x < w + wl; x += wl) d += ` q ${wl / 4} ${-amp} ${wl / 2} 0 q ${wl / 4} ${amp} ${wl / 2} 0`;
      const fill = r % 2 === 0 ? color : deep;
      return (
        <g key={r}>
          <path d={`${d} L ${w + wl * 2} 1200 L ${-wl * 2} 1200 Z`} fill={fill} stroke={INK()} strokeWidth={lw(2.4)} />
          <path d={d} stroke={crest} strokeWidth={3 + r * 0.6} fill="none" opacity={0.85} transform="translate(0, 5)" />
        </g>
      );
    })}
  </g>
);
