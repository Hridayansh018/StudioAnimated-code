import React from 'react';
import { INK, lw } from './look';
import { C } from './theme';


// 1. Real-World Car (Sleek Fastback / Sedan Silhouette, Wheel Wells, Glass Reflections, Alloy Rims)
export const RealCar: React.FC<{
  x: number;
  y: number;
  s?: number;
  flip?: boolean;
  bodyColor?: string;
  bodyShadow?: string;
  headlights?: boolean;
  wheelRot?: number; // degrees; pass distance / 25 * 57.3 for rolling wheels
}> = ({ x, y, s = 1, flip = false, bodyColor = '#b91c1c', bodyShadow = '#7f1d1d', headlights = true, wheelRot = 0 }) => (
  <g transform={`translate(${x},${y}) scale(${flip ? -s : s},${s})`}>
    <defs>
      <linearGradient id="carGlassG" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#64748b" />
        <stop offset="50%" stopColor="#1e293b" />
        <stop offset="100%" stopColor="#0f172a" />
      </linearGradient>
    </defs>

    {/* Ground Cast Shadow */}
    <ellipse cx={0} cy={46} rx={175} ry={16} fill="rgba(5, 8, 14, 0.65)" />

    {/* Lower Chassis & Wheel Arches */}
    <path
      d="M -168 24 L -162 -2 C -156 -12 -125 -18 -85 -20 L -45 -52 C -25 -58 35 -58 65 -52 L 108 -18 C 142 -16 164 -8 168 6 L 168 28 L 122 30 A 28 28 0 0 0 68 30 L -68 30 A 28 28 0 0 0 -122 30 Z"
      fill={bodyColor}
      stroke={INK()}
      strokeWidth={lw(3)}
      strokeLinejoin="round"
    />
    {/* Lower Rocker Panel Cel Shadow */}
    <path d="M -165 18 L 165 18 L 162 28 L -162 28 Z" fill={bodyShadow} opacity={0.8} />

    {/* Raked Windshield & Side Glass */}
    <path
      d="M -72 -18 L -40 -48 L 58 -48 L 96 -18 Z"
      fill="url(#carGlassG)"
      stroke={INK()}
      strokeWidth={lw(2.5)}
    />
    {/* B-Pillar Divider */}
    <line x1={8} y1={-48} x2={4} y2={-18} stroke={INK()} strokeWidth={lw(5)} />
    {/* Diagonal Specular Glass Reflection */}
    <polygon points="-28,-44 -10,-44 -28,-20 -46,-20" fill="rgba(255,255,255,0.28)" />

    {/* Door Seam & Handle */}
    <path d="M -42 -18 L -42 22 M 58 -18 L 54 22" stroke={INK()} strokeWidth={lw(1.8)} opacity={0.65} />
    <rect x={-10} y={-8} width={16} height={4} rx={2} fill="#cbd5e1" stroke={INK()} strokeWidth={lw(1.2)} />

    {/* Headlight + Beam */}
    <path d="M 150 -8 L 168 -4 L 166 8 L 146 6 Z" fill={headlights ? '#fef08a' : '#cbd5e1'} stroke={INK()} strokeWidth={lw(2)} />
    {headlights && (
      <polygon points="168,-4 310,-36 310,42 166,8" fill="rgba(254, 240, 138, 0.16)" />
    )}
    {/* Taillight */}
    <rect x={-167} y={-4} width={14} height={11} rx={2} fill="#ef4444" stroke={INK()} strokeWidth={lw(1.8)} />

    {/* Wheels with Alloy Rim Spokes */}
    {[-95, 95].map((wx, i) => (
      <g key={i} transform={`translate(${wx}, 26) rotate(${wheelRot})`}>
        <circle cx={0} cy={0} r={25} fill="#111827" stroke={INK()} strokeWidth={lw(3)} />
        <circle cx={0} cy={0} r={15} fill="#94a3b8" stroke={INK()} strokeWidth={lw(2)} />
        <circle cx={0} cy={0} r={5} fill="#334155" />
        {[0, 60, 120].map((a) => (
          <line key={a} x1={-13} y1={0} x2={13} y2={0} stroke="#475569" strokeWidth={2.5} transform={`rotate(${a})`} />
        ))}
      </g>
    ))}
  </g>
);

// 2. Real-World Ship (Curved Hull, Bow Prow, Mast Sails, Deckhouse & Waterline)
export const RealShip: React.FC<{
  x: number;
  y: number;
  s?: number;
  flip?: boolean;
  hullColor?: string;
}> = ({ x, y, s = 1, flip = false, hullColor = '#452b1f' }) => (
  <g transform={`translate(${x},${y}) scale(${flip ? -s : s},${s})`}>
    {/* Masts & Yardarms */}
    <rect x={-5} y={-230} width={10} height={220} fill="#3e2723" stroke={INK()} strokeWidth={lw(2.5)} />
    <rect x={-80} y={-195} width={160} height={7} rx={3} fill="#3e2723" stroke={INK()} strokeWidth={lw(2)} />
    <rect x={-68} y={-125} width={136} height={7} rx={3} fill="#3e2723" stroke={INK()} strokeWidth={lw(2)} />

    {/* Billowing Canvas Sails */}
    <path d="M -72 -190 Q -15 -165 72 -190 Q 88 -155 68 -128 Q -15 -112 -68 -128 Q -84 -158 -72 -190 Z" fill="#f1f5f9" stroke={INK()} strokeWidth={lw(2.5)} />
    <path d="M -60 -120 Q -10 -100 60 -120 Q 74 -85 56 -56 Q -10 -44 -56 -56 Q -70 -85 -60 -120 Z" fill="#e2e8f0" stroke={INK()} strokeWidth={lw(2.5)} />

    {/* Stern Deckhouse */}
    <path d="M -125 -22 L -60 -22 L -54 12 L -132 12 Z" fill="#5c4033" stroke={INK()} strokeWidth={lw(2.6)} />

    {/* Curved Ship Hull & Prow */}
    <path
      d="M -145 -18 L -130 48 L 125 48 C 155 24 178 -14 192 -32 L 135 -12 L -145 -18 Z"
      fill={hullColor}
      stroke={INK()}
      strokeWidth={lw(3.2)}
      strokeLinejoin="round"
    />
    {/* Hull Plank Shadow & Gold Trim */}
    <path d="M -138 12 L 154 8" stroke="#d97706" strokeWidth={4} />
    <path d="M -134 32 L 138 30 L 125 48 L -130 48 Z" fill="#26160f" opacity={0.85} />
    {/* Portholes */}
    {[-85, -45, -5, 35, 75].map((px, i) => (
      <circle key={i} cx={px} cy={2} r={6} fill="#0f172a" stroke="#fbbf24" strokeWidth={2} />
    ))}
  </g>
);

// 3. Real-World Aircraft / Jet Plane (Swept Wings, Tinted Canopy, Tail Fin)
export const RealPlane: React.FC<{
  x: number;
  y: number;
  s?: number;
  rot?: number;
  bodyColor?: string;
}> = ({ x, y, s = 1, rot = 0, bodyColor = '#cbd5e1' }) => (
  <g transform={`translate(${x},${y}) rotate(${rot}) scale(${s})`}>
    {/* Tail Vertical Stabilizer */}
    <path d="M -120 -6 L -155 -62 L -120 -62 L -86 -6 Z" fill="#64748b" stroke={INK()} strokeWidth={lw(2.5)} />
    {/* Far Wing */}
    <polygon points="10,-14 -45,-62 -72,-62 -25,-12" fill="#94a3b8" stroke={INK()} strokeWidth={lw(2.5)} />
    {/* Fuselage */}
    <path
      d="M -145 0 C -110 -20 40 -24 115 -10 C 145 -4 162 4 165 8 C 145 16 110 20 40 20 L -140 14 Z"
      fill={bodyColor}
      stroke={INK()}
      strokeWidth={lw(2.8)}
    />
    {/* Tinted Glass Canopy */}
    <path d="M 38 -15 C 62 -32 95 -28 112 -10 Z" fill="#0284c7" stroke={INK()} strokeWidth={lw(2.2)} />
    <path d="M 55 -20 L 85 -19" stroke="#e0f2fe" strokeWidth={3} strokeLinecap="round" />
    {/* Near Swept Wing */}
    <polygon points="22,6 -52,64 -86,64 -26,8" fill="#e2e8f0" stroke={INK()} strokeWidth={lw(2.6)} />
    {/* Jet Exhaust */}
    <polygon points="-145,2 -175,-6 -165,7 -175,18 -143,12" fill="#f97316" opacity={0.85} />
  </g>
);

// 4. Real-World Pistol (Milled Slide, Trigger Guard, Ergonomic Grip)
export const RealPistol: React.FC<{
  x: number;
  y: number;
  s?: number;
  rot?: number;
  flip?: boolean;
}> = ({ x, y, s = 1, rot = 0, flip = false }) => (
  <g transform={`translate(${x},${y}) rotate(${rot}) scale(${flip ? -s : s},${s})`}>
    <defs>
      <linearGradient id="gunSteelG" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#94a3b8" />
        <stop offset="45%" stopColor="#334155" />
        <stop offset="100%" stopColor="#0f172a" />
      </linearGradient>
    </defs>
    {/* Ergonomic Grip */}
    <path d="M -52 10 L -68 74 C -68 80 -34 82 -28 74 L -16 12 Z" fill="#1e293b" stroke={INK()} strokeWidth={lw(2.6)} />
    <rect x={-53} y={24} width={22} height={38} rx={4} fill="#0f172a" opacity={0.65} />
    {/* Trigger Guard & Trigger */}
    <path d="M -18 12 L -14 38 L 22 36 L 26 12" fill="none" stroke={INK()} strokeWidth={lw(4)} strokeLinejoin="round" />
    <path d="M 4 14 Q 10 26 2 30" stroke="#94a3b8" strokeWidth={3} fill="none" strokeLinecap="round" />
    {/* Frame Rail */}
    <rect x={-55} y={2} width={145} height={14} rx={2} fill="#1e293b" stroke={INK()} strokeWidth={lw(2.4)} />
    {/* Milled Upper Slide + Sights */}
    <path d="M -58 -20 L 92 -20 L 94 2 L -56 2 Z" fill="url(#gunSteelG)" stroke={INK()} strokeWidth={lw(2.6)} />
    <rect x={78} y={-26} width={8} height={6} fill="#334155" stroke={INK()} strokeWidth={lw(1.5)} />
    <rect x={-52} y={-26} width={10} height={6} fill="#334155" stroke={INK()} strokeWidth={lw(1.5)} />
    {/* Ejection Port & Slide Serrations */}
    <rect x={6} y={-19} width={28} height={9} fill="#0f172a" />
    {[-46, -40, -34, -28].map((sx) => (
      <line key={sx} x1={sx} y1={-16} x2={sx} y2={-2} stroke="#0f172a" strokeWidth={2} />
    ))}
  </g>
);

// 5. Real-World Tactical / Hunting Knife (Clipped Bevel, Fuller, Brass Guard, Riveted Grip)
export const RealKnife: React.FC<{
  x: number;
  y: number;
  s?: number;
  rot?: number;
}> = ({ x, y, s = 1, rot = 0 }) => (
  <g transform={`translate(${x},${y}) rotate(${rot}) scale(${s})`}>
    {/* Blade with Clip-Point & Bevel */}
    <path d="M 0 -12 L 105 -12 L 138 4 C 110 18 45 20 0 16 Z" fill="#cbd5e1" stroke={INK()} strokeWidth={lw(2.6)} strokeLinejoin="round" />
    <path d="M 0 6 L 128 4 C 102 16 42 18 0 14 Z" fill="#64748b" opacity={0.65} />
    <line x1={12} y1={-4} x2={88} y2={-4} stroke="#475569" strokeWidth={2.5} strokeLinecap="round" />
    {/* Guard / Bolster */}
    <rect x={-8} y={-18} width={12} height={42} rx={4} fill="#d97706" stroke={INK()} strokeWidth={lw(2.2)} />
    {/* Riveted Wood/Micarta Handle */}
    <path d="M -8 -10 L -78 -12 C -86 -12 -88 14 -78 14 L -8 12 Z" fill="#452b1f" stroke={INK()} strokeWidth={lw(2.6)} />
    {[-28, -50, -70].map((rx) => (
      <circle key={rx} cx={rx} cy={1} r={3.5} fill="#d97706" stroke={INK()} strokeWidth={lw(1.2)} />
    ))}
  </g>
);

// 6. Real-World Fruit & Food (Shaded Apple + Crusty Bread Loaf)
export const RealFruitFood: React.FC<{
  kind: 'apple' | 'bread';
  x: number;
  y: number;
  s?: number;
}> = ({ kind, x, y, s = 1 }) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    <ellipse cx={0} cy={36} rx={36} ry={9} fill="rgba(5, 8, 14, 0.45)" />
    {kind === 'apple' ? (
      <g>
        <path
          d="M 0 -22 C -24 -30 -38 -12 -32 14 C -26 36 -8 38 0 32 C 8 38 26 36 32 14 C 38 -12 24 -30 0 -22 Z"
          fill="#dc2626"
          stroke={INK()}
          strokeWidth={lw(2.6)}
        />
        <ellipse cx={-12} cy={-6} rx={7} ry={13} fill="rgba(255,255,255,0.28)" transform="rotate(-15 -12 -6)" />
        <path d="M 0 -20 Q 2 -34 10 -38" stroke="#452b1f" strokeWidth={3.5} fill="none" strokeLinecap="round" />
        <path d="M 2 -28 Q 18 -36 22 -22 Q 10 -18 2 -28 Z" fill="#16a34a" stroke={INK()} strokeWidth={lw(1.8)} />
      </g>
    ) : (
      <g>
        <path d="M -52 24 C -56 -10 -34 -26 0 -26 C 34 -26 56 -10 52 24 C 40 32 -40 32 -52 24 Z" fill="#d97706" stroke={INK()} strokeWidth={lw(2.6)} />
        <path d="M -48 16 C -20 24 20 24 48 16 L 50 24 C 20 32 -20 32 -50 24 Z" fill="#92400e" />
        {[-22, 0, 22].map((sx) => (
          <path key={sx} d={`M ${sx - 8} -16 Q ${sx} -8 ${sx + 8} -16`} stroke="#fde68a" strokeWidth={3} fill="none" strokeLinecap="round" />
        ))}
      </g>
    )}
  </g>
);

// 7. Real-World Animal (Articulated Quadruped Wolf / Hound Silhouette)
export const RealWolfAnimal: React.FC<{
  x: number;
  y: number;
  s?: number;
  flip?: boolean;
  furColor?: string;
  furShadow?: string;
}> = ({ x, y, s = 1, flip = false, furColor = '#475569', furShadow = '#1e293b' }) => (
  <g transform={`translate(${x},${y}) scale(${flip ? -s : s},${s})`}>
    <ellipse cx={0} cy={62} rx={88} ry={14} fill="rgba(5, 8, 14, 0.55)" />
    {/* Bushy Tail */}
    <path d="M -68 -14 C -108 -18 -122 10 -106 32 C -88 18 -72 6 -62 -2 Z" fill={furShadow} stroke={INK()} strokeWidth={lw(2.5)} />
    {/* Back Legs */}
    <path d="M -56 10 L -68 58 L -54 58 L -42 14 Z" fill={furShadow} stroke={INK()} strokeWidth={lw(2.4)} />
    <path d="M 38 10 L 30 58 L 44 58 L 52 14 Z" fill={furShadow} stroke={INK()} strokeWidth={lw(2.4)} />
    {/* Muscular Torso */}
    <path
      d="M -70 -16 C -35 -26 20 -28 56 -16 C 68 -8 70 14 54 22 C 20 24 -35 20 -66 14 C -78 6 -78 -8 -70 -16 Z"
      fill={furColor}
      stroke={INK()}
      strokeWidth={lw(2.8)}
    />
    {/* Front Legs */}
    <path d="M -46 14 L -48 62 L -34 62 L -30 16 Z" fill={furColor} stroke={INK()} strokeWidth={lw(2.5)} />
    <path d="M 46 14 L 54 62 L 68 62 L 60 12 Z" fill={furColor} stroke={INK()} strokeWidth={lw(2.5)} />
    {/* Neck Ruff, Head, Snout & Alert Ears */}
    <path d="M 38 -20 C 56 -44 74 -50 86 -42 L 106 -30 L 102 -20 L 76 -16 C 66 2 52 14 40 16 Z" fill={furColor} stroke={INK()} strokeWidth={lw(2.6)} />
    <polygon points="58,-44 52,-68 72,-48" fill={furColor} stroke={INK()} strokeWidth={lw(2.2)} />
    <polygon points="68,-44 72,-66 82,-44" fill={furShadow} stroke={INK()} strokeWidth={lw(2.2)} />
    {/* Fierce Eye & Nose */}
    <circle cx={80} cy={-34} r={3.2} fill="#fbbf24" />
    <circle cx={104} cy={-28} r={3.5} fill="#090706" />
  </g>
);
