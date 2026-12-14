// Props and vehicles for the Leon episode, drawn in code with real-world proportions and 3-value cel shading
// (visuals.md §5.4). No logos or official insignia: liveries and markings are our own simplified designs.
import React from 'react';
import { INK, lw, SoftShadow } from '../../look';
import { RealCar } from '../../objects';

export type PropId = 'pistol' | 'knife' | 'flashlight' | 'rocket' | 'injector' | 'staff' | 'grapple' | 'pendant' | 'handlight' | 'folder' | 'envelope';

const steel = (id: string) => (
  <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
    <stop offset="0%" stopColor="#9AA3AE" />
    <stop offset="45%" stopColor="#3A4250" />
    <stop offset="100%" stopColor="#11151C" />
  </linearGradient>
);

/** Held item at the wrist (origin). Drawn pointing along +x, then rotated by `rot` (degrees, svg). */
export const PropModel: React.FC<{ id: PropId; rot?: number; s?: number; f?: number; flip?: boolean }> = ({ id, rot = 0, s = 1, f = 0, flip = false }) => {
  const g = (children: React.ReactNode, r = rot) => <g transform={`rotate(${r}) scale(${s},${flip ? -s : s}) translate(4, 8)`}>{children}</g>;
  switch (id) {
    case 'pistol':
      return g(
        <g>
          <defs>{steel('cwiPistolSteel')}</defs>
          {/* grip under the hand, slide forward along +x */}
          <path d="M -6 -4 L 8 -4 L 12 20 L 0 22 Z" fill="#1A1C20" stroke={INK()} strokeWidth={lw(2)} strokeLinejoin="round" />
          <path d="M -8 -14 L 44 -14 L 44 -4 L -8 -4 Z" fill="url(#cwiPistolSteel)" stroke={INK()} strokeWidth={lw(2.2)} />
          <path d="M 4 -14 L 4 -4 M 8 -14 L 8 -4 M 12 -14 L 12 -4" stroke="#0B0D11" strokeWidth={1.2} />
          <path d="M 6 -4 Q 6 8 16 6 L 18 -4" fill="none" stroke={INK()} strokeWidth={lw(1.8)} />
          <rect x={40} y={-12} width={5} height={3} fill="#0B0D11" />
        </g>
      );
    case 'knife':
      return g(
        <g>
          <rect x={-10} y={-4} width={18} height={9} rx={3} fill="#2A2622" stroke={INK()} strokeWidth={lw(1.8)} />
          <rect x={8} y={-6} width={4} height={13} fill="#5A5E66" stroke={INK()} strokeWidth={lw(1.4)} />
          <path d="M 12 -4 L 50 -4 L 60 1 Q 40 7 12 5 Z" fill="#CBD5E1" stroke={INK()} strokeWidth={lw(1.8)} strokeLinejoin="round" />
          <path d="M 14 -2 L 48 -2" stroke="#F8FAFC" strokeWidth={1.2} />
        </g>
      );
    case 'flashlight':
      return g(
        <g>
          <polygon points="34,-6 260,-60 260,52 34,6" fill="rgba(254,249,195,0.16)" />
          <rect x={-10} y={-5} width={40} height={10} rx={3} fill="#2A2C30" stroke={INK()} strokeWidth={lw(1.8)} />
          <rect x={28} y={-8} width={10} height={16} rx={2} fill="#3A3C42" stroke={INK()} strokeWidth={lw(1.8)} />
          <ellipse cx={38} cy={0} rx={2.5} ry={6} fill="#FEF9C3" />
        </g>
      );
    case 'rocket':
      return g(
        <g>
          <rect x={-70} y={-13} width={170} height={20} rx={8} fill="#4E5A3A" stroke={INK()} strokeWidth={lw(2.4)} />
          <rect x={-70} y={-13} width={170} height={7} rx={4} fill="#6E7A52" />
          <path d="M 100 -16 L 112 -16 L 112 10 L 100 10 Z" fill="#3A3E2E" stroke={INK()} strokeWidth={lw(2)} />
          <rect x={-8} y={6} width={9} height={18} rx={2} fill="#2A2C22" stroke={INK()} strokeWidth={lw(1.8)} />
          <rect x={20} y={-26} width={22} height={11} rx={2} fill="#2A2C22" stroke={INK()} strokeWidth={lw(1.8)} />
        </g>
      );
    case 'injector':
      return g(
        <g>
          <circle cx={30} cy={0} r={16 + Math.sin(f / 6) * 3} fill="rgba(120,230,255,0.18)" />
          <rect x={-6} y={-5} width={34} height={10} rx={4} fill="#DCE6EC" stroke={INK()} strokeWidth={lw(1.8)} />
          <rect x={4} y={-3} width={18} height={6} rx={2} fill="#6EE7F9" />
          <path d="M 28 0 L 42 0" stroke="#94A3B8" strokeWidth={2} />
        </g>
      );
    case 'staff':
      // Saddler's staff stands upright whatever the hand angle; root crown on top
      return (
        <g transform={`scale(${s})`}>
          <rect x={-4} y={-190} width={8} height={300} rx={3} fill="#3A2A26" stroke={INK()} strokeWidth={lw(2)} />
          <path d="M 0 -190 Q -26 -214 -14 -240 M 0 -190 Q 22 -220 10 -248 M 0 -192 Q 4 -232 -4 -258 M -6 -200 Q -34 -200 -38 -222 M 6 -200 Q 32 -206 34 -228" stroke="#3A2A26" strokeWidth={7} fill="none" strokeLinecap="round" />
          <path d="M 0 -190 Q -26 -214 -14 -240 M 0 -190 Q 22 -220 10 -248 M 0 -192 Q 4 -232 -4 -258 M -6 -200 Q -34 -200 -38 -222 M 6 -200 Q 32 -206 34 -228" stroke="#5A4440" strokeWidth={3} fill="none" strokeLinecap="round" />
          <path d="M -6 100 L 0 124 L 6 100 Z" fill="#B08A3A" stroke={INK()} strokeWidth={lw(1.6)} />
        </g>
      );
    case 'grapple':
      return g(
        <g>
          <rect x={-8} y={-10} width={36} height={14} rx={4} fill="#1A1C20" stroke={INK()} strokeWidth={lw(2)} />
          <path d="M 28 -6 L 40 -12 M 28 -3 L 42 -3 M 28 0 L 40 6" stroke="#9AA3AE" strokeWidth={2.4} strokeLinecap="round" />
          <path d="M -4 4 L 0 18 L 8 18 L 6 4 Z" fill="#1A1C20" stroke={INK()} strokeWidth={lw(1.6)} />
        </g>
      );
    case 'pendant':
      return (
        <g transform={`scale(${s}) translate(4, 10)`}>
          <circle cx={0} cy={0} r={11} fill="rgba(250,220,120,0.25)" />
          <ellipse cx={0} cy={0} rx={6} ry={7.5} fill="#C9A13A" stroke={INK()} strokeWidth={lw(1.6)} />
          <ellipse cx={-1.5} cy={-2} rx={1.8} ry={2.4} fill="#F5E2A0" />
          <path d="M 0 -7 Q -6 -20 -12 -26" stroke="#C9A13A" strokeWidth={1.2} fill="none" />
        </g>
      );
    case 'handlight':
      return (
        <g transform={`scale(${s}) translate(4, 8)`}>
          <circle cx={0} cy={0} r={26 + Math.sin(f / 8) * 2} fill="rgba(254,249,195,0.2)" />
          <circle cx={0} cy={0} r={5} fill="#FEF9C3" stroke={INK()} strokeWidth={lw(1.4)} />
        </g>
      );
    case 'folder':
      return g(
        <g>
          <rect x={-4} y={-30} width={56} height={40} rx={2} fill="#D8B878" stroke={INK()} strokeWidth={lw(2)} />
          <path d="M -4 -30 L 14 -30 L 18 -36 L 34 -36 L 36 -30" fill="#C9A866" stroke={INK()} strokeWidth={lw(1.6)} />
        </g>
      );
    case 'envelope':
      return g(
        <g>
          <rect x={-4} y={-22} width={52} height={32} fill="#F1ECE0" stroke={INK()} strokeWidth={lw(2)} />
          <path d="M -4 -22 L 22 -2 L 48 -22" fill="none" stroke={INK()} strokeWidth={lw(1.6)} />
        </g>
      );
    default:
      return null;
  }
};

// ── vehicles ──────────────────────────────────────────────────────────────────────────────────────────────
/** Raccoon City police cruiser: our own livery (white doors over dark body, light bar). No real insignia. */
export const PoliceCruiser: React.FC<{ x: number; y: number; s?: number; flip?: boolean; f?: number; lights?: boolean; wheelRot?: number; wrecked?: number }> = ({
  x, y, s = 1, flip = false, f = 0, lights = true, wheelRot = 0, wrecked = 0,
}) => {
  const blink = lights && Math.floor(f / 6) % 2 === 0;
  return (
    <g transform={`translate(${x},${y}) scale(${flip ? -s : s},${s}) rotate(${wrecked * 8})`}>
      <RealCar x={0} y={0} bodyColor="#1A1E2A" bodyShadow="#0C0F16" headlights={lights} wheelRot={wheelRot} />
      <path d="M -44 -16 L 60 -16 L 58 20 L -44 20 Z" fill="#E8EAEE" stroke={INK()} strokeWidth={lw(2)} opacity={0.95} />
      <path d="M -44 2 L 58 2" stroke="#1A1E2A" strokeWidth={4} />
      <rect x={-22} y={-62} width={50} height={9} rx={3} fill="#2A2C32" stroke={INK()} strokeWidth={lw(2)} />
      <rect x={-20} y={-61} width={22} height={7} rx={2} fill={blink ? '#EF4444' : '#7F1D1D'} />
      <rect x={4} y={-61} width={22} height={7} rx={2} fill={!blink && lights ? '#3B82F6' : '#1E3A8A'} />
      {lights && <circle cx={blink ? -9 : 15} cy={-58} r={34} fill={blink ? 'rgba(239,68,68,0.16)' : 'rgba(59,130,246,0.16)'} />}
    </g>
  );
};

export const TankerTruck: React.FC<{ x: number; y: number; s?: number; flip?: boolean; wheelRot?: number }> = ({ x, y, s = 1, flip = false, wheelRot = 0 }) => (
  <g transform={`translate(${x},${y}) scale(${flip ? -s : s},${s})`}>
    <defs>
      <linearGradient id="cwiTankG" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#E5E7EB" />
        <stop offset="55%" stopColor="#A8AEB8" />
        <stop offset="100%" stopColor="#5E6470" />
      </linearGradient>
    </defs>
    <SoftShadow x={0} y={58} rx={330} ry={18} opacity={0.6} />
    {/* tank trailer */}
    <rect x={-320} y={-92} width={420} height={110} rx={52} fill="url(#cwiTankG)" stroke={INK()} strokeWidth={lw(3)} />
    <path d="M -300 -40 L 80 -40" stroke="#7A808C" strokeWidth={2} />
    <rect x={-300} y={18} width={400} height={14} fill="#2A2C32" stroke={INK()} strokeWidth={lw(2)} />
    {/* cab */}
    <path d="M 110 32 L 110 -60 Q 112 -80 140 -84 L 196 -84 Q 214 -82 222 -50 L 236 -10 L 236 32 Z" fill="#9A2A22" stroke={INK()} strokeWidth={lw(3)} strokeLinejoin="round" />
    <path d="M 150 -76 L 196 -76 Q 206 -74 212 -50 L 150 -50 Z" fill="#334155" stroke={INK()} strokeWidth={lw(2)} />
    <polygon points="158,-72 170,-72 158,-54 150,-54" fill="rgba(255,255,255,0.28)" />
    <rect x={226} y={-6} width={12} height={10} rx={2} fill="#FEF08A" stroke={INK()} strokeWidth={lw(1.6)} />
    {[-270, -200, 0, 70, 190].map((wx, i) => (
      <g key={i} transform={`translate(${wx}, 36) rotate(${wheelRot})`}>
        <circle r={24} fill="#111827" stroke={INK()} strokeWidth={lw(3)} />
        <circle r={12} fill="#94A3B8" stroke={INK()} strokeWidth={lw(1.8)} />
        <line x1={-10} y1={0} x2={10} y2={0} stroke="#475569" strokeWidth={2.4} />
      </g>
    ))}
  </g>
);

export const JetSki: React.FC<{ x: number; y: number; s?: number; flip?: boolean; f?: number }> = ({ x, y, s = 1, flip = false, f = 0 }) => (
  <g transform={`translate(${x},${y + Math.sin(f / 5) * 3}) scale(${flip ? -s : s},${s}) rotate(${Math.sin(f / 7) * 2})`}>
    <path d="M -130 10 Q -120 34 -40 38 L 120 30 Q 150 22 150 4 L 40 -6 L -10 -20 L -120 -8 Z" fill="#E5E7EB" stroke={INK()} strokeWidth={lw(3)} strokeLinejoin="round" />
    <path d="M -126 14 Q -110 30 -40 32 L 120 24" stroke="#1E40AF" strokeWidth={8} fill="none" />
    <path d="M -60 -12 Q -40 -26 -8 -22 L 10 -10 L -60 -4 Z" fill="#1F2937" stroke={INK()} strokeWidth={lw(2)} />
    <path d="M 20 -8 L 34 -40 L 52 -40" stroke="#1F2937" strokeWidth={6} strokeLinecap="round" fill="none" />
    <path d="M -150 30 Q -220 20 -300 36" stroke="rgba(255,255,255,0.7)" strokeWidth={6} fill="none" strokeLinecap="round" />
  </g>
);

export const Motorcycle: React.FC<{ x: number; y: number; s?: number; flip?: boolean; wheelRot?: number }> = ({ x, y, s = 1, flip = false, wheelRot = 0 }) => (
  <g transform={`translate(${x},${y}) scale(${flip ? -s : s},${s})`}>
    <SoftShadow x={0} y={44} rx={130} ry={10} opacity={0.6} />
    {[-80, 80].map((wx, i) => (
      <g key={i} transform={`translate(${wx}, 16) rotate(${wheelRot})`}>
        <circle r={30} fill="#0F1115" stroke={INK()} strokeWidth={lw(3)} />
        <circle r={18} fill="#2A2E36" stroke={INK()} strokeWidth={lw(1.8)} />
        {[0, 72, 144, 216, 288].map((a) => <line key={a} x1={0} y1={0} x2={0} y2={-17} stroke="#6B7280" strokeWidth={2.4} transform={`rotate(${a})`} />)}
      </g>
    ))}
    <path d="M -80 16 L -30 -20 L 40 -24 L 80 16" stroke="#3A3E46" strokeWidth={8} fill="none" strokeLinejoin="round" />
    <path d="M -40 -22 Q -10 -46 36 -36 L 50 -22 L -30 -14 Z" fill="#1A1C22" stroke={INK()} strokeWidth={lw(2.4)} />
    <path d="M -70 -24 L -30 -26 L -36 -14 L -76 -14 Z" fill="#111217" stroke={INK()} strokeWidth={lw(2)} />
    <path d="M 40 -30 L 62 -52 L 78 -50" stroke="#2A2C32" strokeWidth={5} strokeLinecap="round" fill="none" />
    <rect x={-20} y={-12} width={40} height={22} rx={6} fill="#5A5E66" stroke={INK()} strokeWidth={lw(2)} />
    <ellipse cx={70} cy={-40} rx={5} ry={7} fill="#FEF9C3" stroke={INK()} strokeWidth={lw(1.4)} />
  </g>
);

// ── story objects ─────────────────────────────────────────────────────────────────────────────────────────
/** Tear-off calendar page "DAY 1" (cold open, payoff in IX). */
export const CalendarPage: React.FC<{ x: number; y: number; s?: number; rot?: number }> = ({ x, y, s = 1, rot = -8 }) => (
  <g transform={`translate(${x},${y}) rotate(${rot}) scale(${s})`}>
    <rect x={-60} y={-70} width={120} height={140} rx={4} fill="#F4F1E8" stroke={INK()} strokeWidth={lw(3)} />
    <rect x={-60} y={-70} width={120} height={32} fill="#B91C1C" stroke={INK()} strokeWidth={lw(3)} />
    <text x={0} y={-47} textAnchor="middle" fontSize={18} fontWeight={900} fill="#F8FAFC" fontFamily="Arial, sans-serif">DAY</text>
    <text x={0} y={42} textAnchor="middle" fontSize={78} fontWeight={900} fill="#141110" fontFamily="Georgia, serif">1</text>
    <path d="M 60 70 L 44 58 L 52 50 L 38 40" fill="none" stroke="#C9C2B2" strokeWidth={2} />
  </g>
);

export const AlarmClock: React.FC<{ x: number; y: number; s?: number; hours?: number; ring?: boolean; f?: number }> = ({ x, y, s = 1, hours = 6, ring = false, f = 0 }) => {
  const jig = ring ? Math.sin(f * 1.7) * 4 : 0;
  const ha = (hours % 12) * 30;
  const ma = (hours % 1) * 360;
  return (
    <g transform={`translate(${x + jig},${y}) scale(${s})`}>
      <circle cx={-26} cy={-40} r={13} fill="#9CA3AF" stroke={INK()} strokeWidth={lw(2)} />
      <circle cx={26} cy={-40} r={13} fill="#9CA3AF" stroke={INK()} strokeWidth={lw(2)} />
      <circle cx={0} cy={0} r={44} fill="#B91C1C" stroke={INK()} strokeWidth={lw(3)} />
      <circle cx={0} cy={0} r={34} fill="#F8FAFC" stroke={INK()} strokeWidth={lw(2)} />
      <line x1={0} y1={0} x2={Math.sin((ha * Math.PI) / 180) * 18} y2={-Math.cos((ha * Math.PI) / 180) * 18} stroke={INK()} strokeWidth={4} strokeLinecap="round" />
      <line x1={0} y1={0} x2={Math.sin((ma * Math.PI) / 180) * 27} y2={-Math.cos((ma * Math.PI) / 180) * 27} stroke={INK()} strokeWidth={2.5} strokeLinecap="round" />
      <path d="M -30 40 L -38 54 M 30 40 L 38 54" stroke={INK()} strokeWidth={5} strokeLinecap="round" />
    </g>
  );
};
