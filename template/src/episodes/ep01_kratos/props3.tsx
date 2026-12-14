// Props for sections 4–9: eagle, Pegasus, Colossus, Fates' loom, energy streams, Gaia, Yggdrasil-scale set pieces.
import React from 'react';
import { interpolate } from 'remotion';
import { clamp } from '../../theme';
import { INK, LightPool, lw } from '../../look';
import { rand } from '../../live';

const ink = () => INK();

export const Eagle: React.FC<{ x: number; y: number; s?: number; t: number; face?: 1 | -1 }> = ({ x, y, s = 1, t, face = 1 }) => {
  const flap = Math.sin(t * 14) * 28;
  return (
    <g transform={`translate(${x},${y}) scale(${s * face},${s})`}>
      <path d={`M -10 0 C -80 ${-60 - flap} -170 ${-40 - flap} -230 ${10 - flap} C -150 -10 -80 10 -10 24 Z`} fill="#d4af37" stroke={ink()} strokeWidth={lw(3)} />
      <path d={`M 10 0 C 80 ${-60 - flap} 170 ${-40 - flap} 230 ${10 - flap} C 150 -10 80 10 10 24 Z`} fill="#e8c658" stroke={ink()} strokeWidth={lw(3)} />
      <ellipse cx={0} cy={14} rx={34} ry={20} fill="#b58a2c" stroke={ink()} strokeWidth={lw(3)} />
      <path d="M 24 8 C 50 -4 58 8 66 14 L 46 22 C 38 26 28 22 24 8 Z" fill="#f1d77a" stroke={ink()} strokeWidth={lw(2.6)} />
      <path d="M 66 14 L 84 20 L 62 24 Z" fill="#fb923c" stroke={ink()} strokeWidth={lw(2)} />
      <circle cx={48} cy={10} r={3.2} fill="#1c1917" />
    </g>
  );
};

export const Pegasus: React.FC<{ x: number; y: number; s?: number; t: number; face?: 1 | -1 }> = ({ x, y, s = 1, t, face = 1 }) => {
  const gal = Math.sin(t * 9) * 14;
  const wing = Math.sin(t * 7) * 34;
  return (
    <g transform={`translate(${x},${y + Math.abs(gal) * -0.6}) scale(${s * face},${s})`}>
      <path d={`M -60 -40 C -160 ${-160 - wing} -280 ${-150 - wing} -340 ${-60 - wing} C -240 -90 -150 -80 -60 -20 Z`} fill="#f1f5f9" stroke={ink()} strokeWidth={lw(3.2)} />
      <path d={`M -100 -50 C -170 ${-120 - wing} -240 ${-110 - wing} -290 ${-50 - wing}`} stroke="#cbd5e1" strokeWidth={4} fill="none" />
      <path d="M -190 -10 C -210 20 -200 60 -170 70 L 150 66 C 190 60 200 30 180 -10 C 170 -40 110 -50 60 -48 C 0 -60 -110 -50 -190 -10 Z" fill="#f8fafc" stroke={ink()} strokeWidth={lw(3.4)} strokeLinejoin="round" />
      <path d="M 120 -40 C 170 -110 210 -140 250 -120 C 290 -100 280 -70 240 -60 C 220 -56 200 -30 190 0 Z" fill="#f8fafc" stroke={ink()} strokeWidth={lw(3.2)} strokeLinejoin="round" />
      <circle cx={246} cy={-98} r={4.4} fill="#1c1917" />
      <path d="M 150 -90 C 120 -130 100 -130 80 -100" stroke="#93c5fd" strokeWidth={10} fill="none" strokeLinecap="round" />
      {[[-150, 70, 34], [-100, 70, -28], [100, 70, -34], [150, 70, 28]].map(([lx, ly, a], i) => (
        <path key={i} d={`M ${lx} ${ly - 10} L ${lx + (a as number) * 0.8 + gal * (i % 2 ? -1 : 1)} 150 L ${lx + (a as number) * 0.8 + gal * (i % 2 ? -1 : 1) + 6} 182`} stroke="#f8fafc" strokeWidth={22} strokeLinecap="round" fill="none" />
      ))}
    </g>
  );
};

/** Colossus of Rhodes: a bronze giant. `crack` (0..1) spreads fractures; `fall` (0..1) topples it. */
export const Colossus: React.FC<{ x: number; y: number; s?: number; crack?: number; fall?: number; face?: 1 | -1 }> = ({ x, y, s = 1, crack = 0, fall = 0, face = 1 }) => (
  <g transform={`translate(${x},${y}) scale(${s * face},${s}) rotate(${fall * 78} 0 0)`}>
    <rect x={-90} y={-900} width={180} height={900} fill="#a86a2c" stroke={ink()} strokeWidth={lw(5)} />
    <rect x={-150} y={-1200} width={300} height={330} rx={30} fill="#b9792f" stroke={ink()} strokeWidth={lw(5)} />
    <circle cx={0} cy={-1300} r={86} fill="#c98a3a" stroke={ink()} strokeWidth={lw(5)} />
    <path d="M -80 -1330 L 80 -1330 L 70 -1290 L -70 -1290 Z" fill="#2a1d17" />
    <path d="M 150 -1130 L 360 -1280 L 380 -1230 L 190 -1060 Z" fill="#b9792f" stroke={ink()} strokeWidth={lw(5)} />
    <path d="M -150 -1130 L -300 -900 L -260 -870 L -120 -1040 Z" fill="#b9792f" stroke={ink()} strokeWidth={lw(5)} />
    <path d="M -400 -1180 q 40 -80 80 0 z" fill="#f97316" opacity={0.7} />
    {crack > 0 && [0, 1, 2, 3, 4].map((i) => <path key={i} d={`M ${-60 + i * 30} ${-1180 + i * 60} l ${20 * crack} ${60 * crack} l ${-14 * crack} ${50 * crack}`} stroke="#fde68a" strokeWidth={7} fill="none" strokeLinecap="round" />)}
  </g>
);

/** A bronze hand slamming down: from above at tFall. */
export const BronzeHand: React.FC<{ x: number; groundY: number; t: number; t0: number; t1: number }> = ({ x, groundY, t, t0, t1 }) => {
  const p = interpolate(t, [t0, t1], [0, 1], clamp);
  const y = -700 + (groundY - 120 + 700) * p * p;
  return (
    <g transform={`translate(${x},${y})`}>
      <path d="M -150 0 L 150 0 L 130 110 L 90 130 L 60 110 L 30 140 L 0 110 L -30 140 L -60 110 L -90 130 L -130 110 Z" fill="#b9792f" stroke={ink()} strokeWidth={lw(4.4)} strokeLinejoin="round" />
      <rect x={-110} y={-420} width={220} height={430} fill="#a86a2c" stroke={ink()} strokeWidth={lw(4.4)} />
    </g>
  );
};

/** Taut coloured threads across the chamber; `pull` (0..1) drags them. */
export const LoomThreads: React.FC<{ t: number; pull?: number; snapAt?: number[] }> = ({ t, pull = 0, snapAt = [] }) => (
  <g>
    {Array.from({ length: 16 }).map((_, i) => {
      const x = 80 + i * 112;
      const snapped = snapAt.some((a) => t > a && i % 3 === snapAt.indexOf(a));
      const hue = ['#f87171', '#fbbf24', '#60a5fa', '#34d399'][i % 4];
      return <path key={i} d={`M ${x} -100 C ${x + Math.sin(t * 2 + i) * 18 + pull * 90} 300 ${x - Math.sin(t * 2 + i) * 18 - pull * 90} 700 ${x} 1180`} stroke={hue} strokeWidth={snapped ? 2 : 6} opacity={snapped ? 0.35 : 0.9} fill="none" strokeDasharray={snapped ? '10 40' : undefined} />;
    })}
  </g>
);

export const EnergyStream: React.FC<{ x0: number; y0: number; x1: number; y1: number; t: number; t0: number; t1: number; color?: string }> = ({ x0, y0, x1, y1, t, t0, t1, color = '#7dd3fc' }) => {
  if (t < t0 || t > t1) return null;
  const k = Math.min(1, (t - t0) / 0.4) * (t > t1 - 0.4 ? (t1 - t) / 0.4 : 1);
  return (
    <g opacity={k} pointerEvents="none">
      <LightPool x={x1} y={y1} r={260} color={color} strength={0.7} />
      {Array.from({ length: 22 }).map((_, i) => {
        const p = ((t * 1.6 + i / 22) % 1);
        const x = x0 + (x1 - x0) * p + Math.sin(p * 9 + i) * 26;
        const y = y0 + (y1 - y0) * p + Math.cos(p * 7 + i) * 26;
        return <circle key={i} cx={x} cy={y} r={6 + rand(i) * 7} fill={color} opacity={0.9 - p * 0.4} />;
      })}
    </g>
  );
};

/** Gaia: a face of rock and root rising from the earth. */
export const GaiaFace: React.FC<{ x: number; y: number; s?: number; open?: number; t: number }> = ({ x, y, s = 1, open = 1, t }) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    <LightPool x={0} y={-200} r={700 * open} color="#86efac" strength={0.5 * open} />
    <path d="M -280 0 C -300 -260 -180 -420 0 -430 C 180 -420 300 -260 280 0 Z" fill="#6b5a44" stroke={ink()} strokeWidth={lw(5)} />
    <path d="M -200 -80 q 30 -90 70 -20 M 130 -90 q 40 -80 70 10 M -40 -300 q 40 -60 80 0" stroke="#3f7a3a" strokeWidth={14} fill="none" strokeLinecap="round" />
    {[-96, 96].map((ex) => <ellipse key={ex} cx={ex} cy={-250} rx={44} ry={26 * open + 4} fill="#bbf7d0" stroke={ink()} strokeWidth={lw(3)} />)}
    <path d="M -90 -130 Q 0 -90 90 -130 Q 0 -60 -90 -130 Z" fill="#3a2a1a" stroke={ink()} strokeWidth={lw(3)} />
    {Array.from({ length: 8 }).map((_, i) => <path key={i} d={`M ${-260 + i * 74} 0 q ${Math.sin(t * 2 + i) * 20} -60 ${-20 + i * 6} -120`} stroke="#4d7c2a" strokeWidth={9} fill="none" strokeLinecap="round" />)}
  </g>
);

/** Blood-coloured trail across the ground (Section 5 ending). */
export const CrimsonTrail: React.FC<{ x0: number; x1: number; y: number; t: number; t0: number; t1: number }> = ({ x0, x1, y, t, t0, t1 }) => {
  const p = interpolate(t, [t0, t1], [0, 1], clamp);
  return <path d={`M ${x0} ${y} Q ${(x0 + x1) / 2} ${y + 20} ${x0 + (x1 - x0) * p} ${y + 4}`} stroke="#991b1b" strokeWidth={14} fill="none" strokeLinecap="round" opacity={0.85} />;
};

export const HopeRain: React.FC<{ t: number; t0: number; strength?: number }> = ({ t, t0, strength = 1 }) => {
  if (t < t0) return null;
  const k = Math.min(1, (t - t0) / 0.8);
  return (
    <g pointerEvents="none" opacity={k * strength}>
      <rect x={-800} y={-400} width={3600} height={2000} fill="#7dd3fc" opacity={0.1} />
      {Array.from({ length: 60 }).map((_, i) => {
        const x = rand(i) * 2200 - 140;
        const y = (((t - t0) * (120 + rand(i + 3) * 160) + rand(i + 9) * 1300) % 1300) - 150;
        return <circle key={i} cx={x} cy={y} r={2.5 + rand(i + 5) * 5} fill="#e0f2fe" opacity={0.85} />;
      })}
    </g>
  );
};

/** Crown of gold placed over a head position. */
export const Crown: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    <path d="M -30 0 L -34 -30 L -16 -14 L 0 -38 L 16 -14 L 34 -30 L 30 0 Z" fill="#d4af37" stroke={ink()} strokeWidth={lw(2.6)} strokeLinejoin="round" />
    <circle cx={0} cy={-38} r={4} fill="#ef4444" />
  </g>
);
