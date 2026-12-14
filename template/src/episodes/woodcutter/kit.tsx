import React from 'react';
import { interpolate } from 'remotion';
import { C, clamp } from '../../theme';
import { Sparkle } from '../../figures';
import { AxeModel } from './figures';

// Moody 2.5D Parallax Forest Backdrop (1080x1920)
export const MoodyForestBackdrop: React.FC<{ f: number; pan?: number }> = ({ f, pan = 0 }) => {
  // Multi-plane parallax offsets
  const bgShift = pan * 0.25;
  const midShift = pan * 0.65;
  const fgShift = pan * 1.25;

  return (
    <>
      <defs>
        <linearGradient id="blForestSky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={C.skyTop} />
          <stop offset="55%" stopColor={C.skyMid} />
          <stop offset="100%" stopColor={C.skyWarmDusk} />
        </linearGradient>
        <linearGradient id="blSunShaft" x1="1" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="rgba(251, 191, 36, 0.34)" />
          <stop offset="65%" stopColor="rgba(251, 191, 36, 0.1)" />
          <stop offset="100%" stopColor="transparent" />
        </linearGradient>
        <linearGradient id="blBark" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#140e0b" />
          <stop offset="65%" stopColor={C.barkMid} />
          <stop offset="100%" stopColor="#3d2b22" />
        </linearGradient>
      </defs>

      {/* Sky Plane */}
      <rect width={1080} height={1920} fill="url(#blForestSky)" />

      {/* Z-Plane 1: Distant Misty Ridges & Silhouetted Pines (0.25x parallax) */}
      <g transform={`translate(${bgShift}, 0)`}>
        <path d="M -120 1020 L 220 760 L 580 960 L 920 720 L 1220 1020 L 1220 1920 L -120 1920 Z" fill="#1e293b" opacity={0.75} />
        <ellipse cx={540} cy={1120} rx={780} ry={180} fill={C.mistHaze} />
      </g>

      {/* Z-Plane 2: Midground Forest Canopy & Trunks (0.65x parallax) */}
      <g transform={`translate(${midShift}, 0)`}>
        <path d="M -120 1120 Q 240 1020 560 1080 T 1220 1040 L 1220 1920 L -120 1920 Z" fill={C.forestMid} />
        {[80, 320, 740, 960].map((tx, i) => (
          <rect key={i} x={tx} y={240} width={52 + (i % 2) * 24} height={920} fill="#141e16" opacity={0.75} />
        ))}
      </g>

      {/* Directional Warm Amber God Rays from Top Right */}
      <polygon points="860,0 1080,0 440,1650 120,1650" fill="url(#blSunShaft)" />
      <polygon points="560,0 740,0 140,1650 -100,1650" fill="url(#blSunShaft)" opacity={0.6} />

      {/* Z-Plane 3: Subject Ground Plane */}
      <path d="M 0 1320 Q 540 1270 1080 1310 L 1080 1920 L 0 1920 Z" fill={C.mossGround} />
      <path d="M 0 1380 Q 540 1340 1080 1370 L 1080 1920 L 0 1920 Z" fill={C.mossShadow} opacity={0.65} />

      {/* Z-Plane 4: Framing Foreground Trunks & Canopy (1.25x parallax) */}
      <g transform={`translate(${fgShift}, 0)`}>
        <path d="M -60 -20 L 115 -20 C 95 550 105 1100 135 1920 L -60 1920 Z" fill="url(#blBark)" />
        <path d="M 965 -20 L 1140 -20 L 1140 1920 L 945 1920 C 975 1100 985 550 965 -20 Z" fill="url(#blBark)" />
        {/* Canopy leaves framing top */}
        <circle cx={120} cy={100} r={240} fill={C.forestFg} opacity={0.95} />
        <circle cx={520} cy={40} r={250} fill={C.forestFg} opacity={0.92} />
        <circle cx={960} cy={90} r={240} fill={C.forestFg} opacity={0.95} />
      </g>

      {/* Atmospheric Drifting Embers / Dust Motes */}
      {Array.from({ length: 14 }).map((_, i) => {
        const dx = ((i * 97 + f * 1.4) % 1160) - 40;
        const dy = ((i * 143 + f * 1.8) % 1500) + 120;
        return (
          <circle
            key={i}
            cx={dx}
            cy={dy}
            r={2.5 + (i % 3) * 1.2}
            fill="#fcd34d"
            opacity={0.35 + Math.sin(f / 10 + i) * 0.25}
          />
        );
      })}
    </>
  );
};

// Moody 2.5D Parallax River Backdrop (1080x1920)
export const MoodyRiverBackdrop: React.FC<{ f: number; glow?: boolean; pan?: number }> = ({
  f,
  glow = false,
  pan = 0,
}) => {
  const bgShift = pan * 0.25;
  const midShift = pan * 0.65;

  return (
    <>
      <defs>
        <linearGradient id="blRiverSky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={C.riverSkyTop} />
          <stop offset="65%" stopColor={C.riverSkyHorizon} />
          <stop offset="100%" stopColor={glow ? '#115e59' : '#1e293b'} />
        </linearGradient>
        <linearGradient id="blWaterG" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={glow ? '#0f766e' : C.riverCrest} />
          <stop offset="40%" stopColor={glow ? '#115e59' : C.riverMid} />
          <stop offset="100%" stopColor={C.riverDeep} />
        </linearGradient>
      </defs>

      <rect width={1080} height={1920} fill="url(#blRiverSky)" />

      {/* Z-Plane 1: Distant Stormy Peaks (0.25x) */}
      <g transform={`translate(${bgShift}, 0)`}>
        <path d="M -120 980 L 180 760 L 490 920 L 820 710 L 1220 980 L 1220 1120 L -120 1120 Z" fill="#0f172a" opacity={0.75} />
      </g>

      {/* Z-Plane 2: Far Bank Silhouette (0.65x) */}
      <g transform={`translate(${midShift}, 0)`}>
        <path d="M -120 1020 Q 320 960 680 1010 T 1220 980 L 1220 1140 L -120 1140 Z" fill="#131c24" />
      </g>

      {/* Deep River Currents */}
      <rect y={1040} width={1080} height={880} fill="url(#blWaterG)" />

      {/* Animated River Wave Crests */}
      {[1060, 1110, 1180, 1270].map((wy, idx) => (
        <path
          key={idx}
          d={`M 0 ${wy} Q 180 ${wy - 10 + Math.sin(f / 8 + idx) * 10} 360 ${wy} T 720 ${wy} T 1080 ${wy}`}
          fill="none"
          stroke={glow ? '#5eead4' : '#38bdf8'}
          strokeWidth={idx === 0 ? 4 : 2.5}
          opacity={glow ? 0.55 - idx * 0.1 : 0.35 - idx * 0.06}
        />
      ))}

      {/* Dark Foreground Riverbank */}
      <path d="M 0 1330 C 260 1280 420 1370 560 1440 C 700 1510 880 1430 1080 1470 L 1080 1920 L 0 1920 Z" fill="#131b16" />
      <path d="M 0 1330 C 260 1280 420 1370 560 1440 L 560 1465 C 420 1395 260 1305 0 1355 Z" fill="#233328" />

      {/* Wet River Stones */}
      <ellipse cx={160} cy={1410} rx={55} ry={26} fill="#1e293b" stroke={C.ink} strokeWidth={3} />
      <ellipse cx={280} cy={1445} rx={38} ry={18} fill="#334155" stroke={C.ink} strokeWidth={2.5} />
    </>
  );
};

// Divine Sunburst God Rays & Floating Orbs (1080x1920)
export const DivineBloom: React.FC<{ f: number; x: number; y: number }> = ({ f, x, y }) => (
  <g transform={`translate(${x},${y})`}>
    <defs>
      <linearGradient id="blDivineRay" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#67e8f9" stopOpacity="0.55" />
        <stop offset="60%" stopColor="#fbbf24" stopOpacity="0.22" />
        <stop offset="100%" stopColor="transparent" stopOpacity="0" />
      </linearGradient>
    </defs>
    {Array.from({ length: 12 }).map((_, i) => (
      <polygon
        key={i}
        points="-36,-420 36,-420 0,0"
        fill="url(#blDivineRay)"
        transform={`rotate(${i * 30 + f * 0.45})`}
        opacity={0.45 + Math.sin(f / 10 + i) * 0.15}
      />
    ))}
    {Array.from({ length: 16 }).map((_, i) => {
      const ox = Math.sin(i * 3 + f / 12) * 230;
      const oy = -((f * 2.4 + i * 38) % 580) + 60;
      const orbSize = 4 + (i % 5);
      return (
        <g key={i} transform={`translate(${ox},${oy})`}>
          <circle cx={0} cy={0} r={orbSize * 2} fill="#67e8f9" opacity={0.28} />
          <circle cx={0} cy={0} r={orbSize} fill="#ffffff" opacity={0.85} />
        </g>
      );
    })}
  </g>
);

// Floating Three Axes in Radiant Halo (1080x1920)
export const FloatingAxeTrio: React.FC<{ f: number; x: number; y: number }> = ({ f, x, y }) => {
  const bob1 = Math.sin(f / 10) * 12;
  const bob2 = Math.sin(f / 10 + 2) * 12;
  const bob3 = Math.sin(f / 10 + 4) * 12;

  return (
    <g transform={`translate(${x},${y})`}>
      <defs>
        <radialGradient id="blTrioHalo" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#fffbeb" stopOpacity="0.85" />
          <stop offset="40%" stopColor="#fbbf24" stopOpacity="0.4" />
          <stop offset="75%" stopColor="#d97706" stopOpacity="0.15" />
          <stop offset="100%" stopColor="transparent" stopOpacity="0" />
        </radialGradient>
      </defs>
      <circle cx={0} cy={0} r={280} fill="none" stroke="#fbbf24" strokeWidth={4} strokeDasharray="24 12" opacity={0.6} transform={`rotate(${f * 0.7})`} />
      <circle cx={0} cy={0} r={260} fill="url(#blTrioHalo)" />

      <AxeModel type="silver" x={-210} y={bob1 + 40} s={1.45} rot={-18} glow />
      <AxeModel type="gold" x={0} y={bob2 - 20} s={1.72} rot={0} glow />
      <AxeModel type="iron" x={210} y={bob3 + 40} s={1.45} rot={18} />

      <Sparkle x={-220} y={-140} s={1.3} color="#ffffff" />
      <Sparkle x={0} y={-250} s={1.7} color="#fef08a" />
      <Sparkle x={220} y={-140} s={1.2} color="#67e8f9" />
    </g>
  );
};
