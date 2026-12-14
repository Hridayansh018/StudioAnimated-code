// More story props: sea creatures, traps, chains, stairs, murals, anvils — all pure functions of time.
import React from 'react';
import { interpolate } from 'remotion';
import { clamp } from '../../theme';
import { INK, LightPool, SoftShadow, lw } from '../../look';
import { rand, lerpColor } from '../../live';
import { FlameCluster } from '../../live';

const ink = () => INK();

/** Plank deck of a trireme with mast and rail. */
export const ShipDeck: React.FC<{ y: number; t: number }> = ({ y, t }) => {
  const rock = Math.sin(t * 1.3) * 0.8;
  return (
    <g transform={`rotate(${rock} 960 ${y})`}>
      <rect x={-700} y={y} width={3300} height={260} fill="#6b4a2b" stroke={ink()} strokeWidth={lw(3)} />
      {Array.from({ length: 24 }).map((_, i) => <line key={i} x1={-700 + i * 140} y1={y} x2={-700 + i * 140 - 40} y2={y + 260} stroke="#3f2a18" strokeWidth={3} opacity={0.7} />)}
      <rect x={1500} y={y - 520} width={26} height={520} fill="#5a3a24" stroke={ink()} strokeWidth={lw(3)} />
      <path d="M 1526 y L 1526 y Z" />
      <path d={`M 1526 ${y - 500} L 1800 ${y - 400} L 1526 ${y - 220} Z`} fill="#e8dcc4" stroke={ink()} strokeWidth={lw(3)} />
      <rect x={-700} y={y - 60} width={3300} height={14} fill="#4a2f1b" stroke={ink()} strokeWidth={lw(2.4)} />
      {Array.from({ length: 18 }).map((_, i) => <rect key={i} x={-700 + i * 190} y={y - 60} width={12} height={60} fill="#4a2f1b" />)}
    </g>
  );
};

/** Serpent head on a long neck; lunges in and recoils on hit times. */
export const HydraHead: React.FC<{ x: number; y: number; s?: number; t: number; lungeT?: number; hitT?: number; face?: 1 | -1 }> = ({ x, y, s = 1, t, lungeT = 0.2, hitT = 0.9, face = 1 }) => {
  const l = interpolate(t, [lungeT, lungeT + 0.45], [0, 1], clamp);
  const r = interpolate(t, [hitT, hitT + 0.35], [0, 1], clamp);
  const k = l * (1 - r);
  const dx = (-120 + k * 240) * face;
  return (
    <g transform={`translate(${x},${y}) scale(${s * face},${s})`}>
      <path d={`M -300 300 C -200 80 -60 120 ${dx - 20} -40`} stroke="#2f5a4a" strokeWidth={90} fill="none" strokeLinecap="round" />
      <path d={`M -300 300 C -200 80 -60 120 ${dx - 20} -40`} stroke="#1d3a30" strokeWidth={14} fill="none" strokeLinecap="round" opacity={0.6} strokeDasharray="18 22" />
      <g transform={`translate(${dx},-50) rotate(${-10 + k * 8})`}>
        <path d="M -70 -50 C -40 -90 70 -80 120 -30 C 150 -10 130 30 100 40 L 30 40 C -30 60 -80 20 -70 -50 Z" fill="#2f6a52" stroke={ink()} strokeWidth={lw(3.6)} strokeLinejoin="round" />
        <path d="M 20 40 L 100 40 L 90 78 L 60 44 L 40 80 Z" fill="#f1f5f9" stroke={ink()} strokeWidth={lw(2.4)} strokeLinejoin="round" />
        <circle cx={20} cy={-30} r={13} fill="#fbbf24" stroke={ink()} strokeWidth={lw(2.4)} />
        <ellipse cx={20} cy={-30} rx={3.4} ry={11} fill="#1c1917" />
        <path d="M 112 -6 l 14 -6 M 112 8 l 14 -2" stroke="#143024" strokeWidth={4} strokeLinecap="round" />
      </g>
    </g>
  );
};

export const SpinBlade: React.FC<{ x: number; y: number; r?: number; t: number }> = ({ x, y, r = 110, t }) => (
  <g transform={`translate(${x},${y}) rotate(${t * 540})`}>
    <circle r={r} fill="#9ca3af" stroke={ink()} strokeWidth={lw(3.6)} />
    {Array.from({ length: 12 }).map((_, i) => <path key={i} d={`M ${Math.cos((i / 12) * 6.283) * r} ${Math.sin((i / 12) * 6.283) * r} l ${Math.cos(((i + 0.5) / 12) * 6.283) * 26} ${Math.sin(((i + 0.5) / 12) * 6.283) * 26} l ${Math.cos(((i + 1) / 12) * 6.283) * -26 + 26} 0 z`} fill="#d1d5db" stroke={ink()} strokeWidth={lw(2)} />)}
    <circle r={r * 0.28} fill="#4b5563" stroke={ink()} strokeWidth={lw(2.6)} />
  </g>
);

/** A thrown pillar: flies from (x0,y0) to (x1,y1) between t0 and t1, then stays. */
export const ThrownPillar: React.FC<{ x0: number; x1: number; y: number; t: number; t0: number; t1: number }> = ({ x0, x1, y, t, t0, t1 }) => {
  const p = interpolate(t, [t0, t1], [0, 1], clamp);
  if (t < t0 - 0.02) return null;
  const x = x0 + (x1 - x0) * p;
  const dir = x1 >= x0 ? 1 : -1;
  return (
    <g transform={`translate(${x},${y}) scale(${dir},1)`}>
      <rect x={-300} y={-22} width={380} height={44} fill="#e8e1d3" stroke={ink()} strokeWidth={lw(3)} />
      <path d="M 80 -22 L 140 0 L 80 22 Z" fill="#d9d1c3" stroke={ink()} strokeWidth={lw(3)} />
      <rect x={-318} y={-30} width={22} height={60} fill="#f5f0e4" stroke={ink()} strokeWidth={lw(2.6)} />
      {p < 0.95 && <path d="M -320 0 L -700 0 M -320 -14 L -620 -14 M -320 14 L -640 14" stroke="#ffffff" strokeWidth={5} opacity={0.5} strokeLinecap="round" />}
    </g>
  );
};

export const ChainLine: React.FC<{ x: number; y0: number; y1: number; t?: number }> = ({ x, y0, y1, t = 0 }) => {
  const n = Math.max(2, Math.floor(Math.abs(y1 - y0) / 34));
  return (
    <g>
      {Array.from({ length: n }).map((_, i) => {
        const y = y0 + ((y1 - y0) * i) / n + Math.sin(t * 2 + i) * 1.5;
        return <ellipse key={i} cx={x + Math.sin(i * 1.7 + t) * 2} cy={y} rx={i % 2 ? 9 : 14} ry={i % 2 ? 14 : 9} fill="none" stroke="#6b7280" strokeWidth={7} />;
      })}
    </g>
  );
};

export const GhostHands: React.FC<{ x: number; y: number; t: number; n?: number }> = ({ x, y, t, n = 7 }) => (
  <g opacity={0.7}>
    {Array.from({ length: n }).map((_, i) => {
      const hx = x + (i - n / 2) * 90 + Math.sin(t * 2 + i) * 14;
      const reach = 90 + Math.sin(t * 3 + i * 1.3) * 30;
      return (
        <g key={i} transform={`translate(${hx},${y})`}>
          <path d={`M 0 0 q ${Math.sin(i) * 20} ${-reach * 0.5} 0 ${-reach}`} stroke="#c7d2fe" strokeWidth={14} fill="none" strokeLinecap="round" />
          <path d={`M -10 ${-reach} l -4 -18 M 0 ${-reach} l 0 -22 M 10 ${-reach} l 4 -18`} stroke="#c7d2fe" strokeWidth={5} strokeLinecap="round" />
        </g>
      );
    })}
  </g>
);

/** Marble stairs climbing to the right. */
export const Stairs: React.FC<{ x: number; y: number; steps?: number; w?: number; h?: number }> = ({ x, y, steps = 10, w = 120, h = 56 }) => (
  <g>
    {Array.from({ length: steps }).map((_, i) => (
      <g key={i}>
        <rect x={x + i * w} y={y - (i + 1) * h} width={w * (steps - i) + 400} height={h} fill={i % 2 ? '#e8e1d3' : '#efe9dc'} stroke={ink()} strokeWidth={lw(2.6)} />
        <rect x={x + i * w} y={y - (i + 1) * h} width={w} height={8} fill="#ffffff" opacity={0.5} />
      </g>
    ))}
  </g>
);

export const Anvil: React.FC<{ x: number; y: number; s?: number; glow?: number }> = ({ x, y, s = 1, glow = 0 }) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    <SoftShadow y={4} rx={110} ry={12} opacity={0.5} />
    <rect x={-50} y={-70} width={100} height={70} fill="#3b3f4a" stroke={ink()} strokeWidth={lw(3)} />
    <path d="M -130 -130 L 110 -130 L 70 -70 L -60 -70 Z" fill="#5b616f" stroke={ink()} strokeWidth={lw(3)} strokeLinejoin="round" />
    <path d="M -130 -130 L -190 -112 L -130 -100 Z" fill="#5b616f" stroke={ink()} strokeWidth={lw(3)} />
    {glow > 0 && <rect x={-90} y={-138} width={140} height={10} rx={5} fill={lerpColor('#f97316', '#fde047', glow)} opacity={0.5 + 0.5 * glow} />}
  </g>
);

export const Forge: React.FC<{ x: number; y: number; f: number }> = ({ x, y, f }) => (
  <g transform={`translate(${x},${y})`}>
    <LightPool x={0} y={-160} r={640} color="#ff8a3a" strength={0.55} flicker={1} />
    <path d="M -200 0 L -200 -300 Q 0 -420 200 -300 L 200 0 Z" fill="#3a2e28" stroke={ink()} strokeWidth={lw(4)} />
    <path d="M -150 0 L -150 -240 Q 0 -330 150 -240 L 150 0 Z" fill="#150c08" />
    <FlameCluster x={0} y={-8} s={1.0} f={f} />
  </g>
);

/** Carved mural panel; children are drawn inside, clipped to the stone. */
export const MuralPanel: React.FC<{ x: number; y: number; w: number; h: number; id: string; tone?: string; children?: React.ReactNode }> = ({ x, y, w, h, id, tone = '#c9b99a', children }) => (
  <g>
    <defs><clipPath id={`mural_${id}`}><rect x={x} y={y} width={w} height={h} /></clipPath></defs>
    <rect x={x - 14} y={y - 14} width={w + 28} height={h + 28} fill="#6b5a44" stroke={ink()} strokeWidth={lw(4)} />
    <rect x={x} y={y} width={w} height={h} fill={tone} />
    <g clipPath={`url(#mural_${id})`}>{children}</g>
    {Array.from({ length: 9 }).map((_, i) => <path key={i} d={`M ${x + rand(i) * w} ${y + rand(i + 9) * h} l 30 18 l -8 22`} stroke="#8a7a60" strokeWidth={2} fill="none" opacity={0.6} />)}
  </g>
);

export const ArrowShot: React.FC<{ x0: number; y0: number; x1: number; y1: number; t: number; t0: number; t1: number }> = ({ x0, y0, x1, y1, t, t0, t1 }) => {
  const p = interpolate(t, [t0, t1], [0, 1], clamp);
  if (t < t0) return null;
  const x = x0 + (x1 - x0) * p;
  const y = y0 + (y1 - y0) * p - Math.sin(p * Math.PI) * 24;
  const a = (Math.atan2(y1 - y0, x1 - x0) * 180) / Math.PI;
  return (
    <g transform={`translate(${x},${y}) rotate(${a})`}>
      <line x1={-90} y1={0} x2={0} y2={0} stroke="#92400e" strokeWidth={5} />
      <path d="M 0 -9 L 22 0 L 0 9 Z" fill="#e5e7eb" stroke={ink()} strokeWidth={lw(1.8)} />
      <path d="M -90 0 l -14 -10 M -90 0 l -14 10 M -78 0 l -12 -8 M -78 0 l -12 8" stroke="#16a34a" strokeWidth={3.5} />
    </g>
  );
};

export const Boat: React.FC<{ x: number; y: number; t: number; s?: number }> = ({ x, y, t, s = 1 }) => (
  <g transform={`translate(${x},${y + Math.sin(t * 1.6) * 8}) rotate(${Math.sin(t * 1.3) * 3}) scale(${s})`}>
    <path d="M -300 -20 L 300 -20 L 240 80 Q 0 120 -240 80 Z" fill="#6b4a2b" stroke={ink()} strokeWidth={lw(3.6)} strokeLinejoin="round" />
    <path d="M -280 0 L 280 0" stroke="#3f2a18" strokeWidth={4} />
    <path d="M -300 -20 Q -340 -70 -310 -120" stroke="#6b4a2b" strokeWidth={14} fill="none" strokeLinecap="round" />
    <rect x={-12} y={-340} width={24} height={330} fill="#5a3a24" stroke={ink()} strokeWidth={lw(3)} />
    <path d={`M 12 -330 Q 180 ${-260 + Math.sin(t * 2) * 12} 12 -120 Z`} fill="#e8dcc4" stroke={ink()} strokeWidth={lw(3)} />
  </g>
);

export const Lightning: React.FC<{ t: number; at: number[]; x?: number }> = ({ t, at, x = 960 }) => {
  const hit = at.find((a) => t >= a && t < a + 0.18);
  if (hit === undefined) return null;
  const jx = x + (rand(hit * 7) - 0.5) * 600;
  return (
    <g pointerEvents="none">
      <rect x={-800} y={-400} width={3600} height={2000} fill="#dbeafe" opacity={0.28} />
      <path d={`M ${jx} -60 L ${jx - 70} 260 L ${jx + 20} 280 L ${jx - 90} 620 L ${jx + 10} 520 L ${jx - 30} 940`} stroke="#ffffff" strokeWidth={9} fill="none" strokeLinejoin="round" />
    </g>
  );
};
