import React from 'react';

const INK = '#15110E';
const INK_MID = 'rgba(21,17,14,0.68)';
const INK_FOLD = 'rgba(21,17,14,0.44)';
const SKIN = '#DCB394';
const SKIN_S = '#BA8767';
const SKIN_D = '#8E5C42';
const HAIR = '#7E624A';
const HAIR_S = '#553F2D';
const HAIR_HI = '#A98B6F';
const BROW = '#3B291C';

type SideView = 'front' | 'threeQuarter' | 'side' | 'back';

// Cloth wrinkle pair helper (soft shadow line + adjacent fabric ridge highlight)
const Fold: React.FC<{ d: string; hi?: string; w?: number }> = ({ d, hi, w = 1.0 }) => (
  <g>
    <path d={d} stroke={INK_FOLD} strokeWidth={w} fill="none" strokeLinecap="round" />
    {hi && <path d={hi} stroke="rgba(255,255,255,0.12)" strokeWidth={w * 0.85} fill="none" strokeLinecap="round" />}
  </g>
);

// ── Graphic-Novel Handcoded Head (Soft airbrushed cel shading, tapered locks, stubble, eyelid depth) ──
const ProHead: React.FC<{ x: number; y: number; scale?: number; view: SideView }> = ({
  x,
  y,
  scale = 1,
  view,
}) => {
  if (view === 'back') {
    return (
      <g transform={`translate(${x} ${y}) scale(${scale})`}>
        {/* Muscular back neck + soft AO shadow under hairline */}
        <path d="M -18 -20 L -21 20 Q -26 28 -32 34 L 32 34 Q 26 28 21 20 L 18 -20 Z" fill="url(#hc_skin)" stroke={INK} strokeWidth={1.55} />
        <path d="M -18 -20 L 18 -20 L 21 10 Q 0 18 -21 10 Z" fill={SKIN_S} filter="url(#hc_blur_s)" opacity={0.85} />
        <path d="M -8 7 Q -3 19 -2 30 M 8 7 Q 3 19 2 30" stroke={SKIN_D} strokeWidth={0.95} fill="none" opacity={0.5} />
        {/* Ears */}
        <path d="M -29 -34 Q -36 -33 -34 -20 Q -32 -12 -27 -15 Z" fill={SKIN_S} stroke={INK} strokeWidth={1.35} />
        <path d="M 29 -34 Q 36 -33 34 -20 Q 32 -12 27 -15 Z" fill={SKIN} stroke={INK} strokeWidth={1.35} />
        {/* Sculpted Full Rear Hair Volume + Clipped Blur Shadows */}
        <defs>
          <clipPath id="clip_back_hair">
            <path d="M -32 -44 C -36 -82 36 -82 32 -44 C 35 -26 30 -11 22 -5 L 18 -11 Q 12 -3 6 -2 L 3 -10 Q -2 -1 -8 -3 L -12 -11 Q -19 -4 -23 -6 C -30 -12 -35 -26 -32 -44 Z" />
          </clipPath>
        </defs>
        <path
          d="M -32 -44 C -36 -82 36 -82 32 -44 C 35 -26 30 -11 22 -5 L 18 -11 Q 12 -3 6 -2 L 3 -10 Q -2 -1 -8 -3 L -12 -11 Q -19 -4 -23 -6 C -30 -12 -35 -26 -32 -44 Z"
          fill="url(#hc_hair)"
        />
        <g clipPath="url(#clip_back_hair)">
          <path d="M 3 -76 C 27 -71 35 -52 32 -28 C 30 -15 23 -7 18 -6 L 13 -11 L 7 -4 L 2 -40 Z" fill={HAIR_S} filter="url(#hc_blur_m)" opacity={0.62} />
          <path d="M -23 -66 C -10 -75 12 -75 24 -64 C 12 -69 -10 -69 -23 -66 Z" fill={HAIR_HI} filter="url(#hc_blur_s)" opacity={0.85} />
        </g>
        <path
          d="M -32 -44 C -36 -82 36 -82 32 -44 C 35 -26 30 -11 22 -5 L 18 -11 Q 12 -3 6 -2 L 3 -10 Q -2 -1 -8 -3 L -12 -11 Q -19 -4 -23 -6 C -30 -12 -35 -26 -32 -44 Z"
          fill="none"
          stroke={INK}
          strokeWidth={1.55}
          strokeLinejoin="round"
        />
        {[-24, -17, -10, -3, 4, 11, 18, 24].map((hx, idx) => (
          <path
            key={idx}
            d={`M ${hx} ${-64 + Math.abs(hx) * 0.32} Q ${hx + (idx % 2 === 0 ? 1.5 : -1.5)} -36 ${hx * 0.82} ${-9 - (idx % 3) * 3}`}
            stroke={INK_MID}
            strokeWidth={0.8}
            fill="none"
            opacity={0.55}
            strokeLinecap="round"
          />
        ))}
      </g>
    );
  }

  if (view === 'side') {
    return (
      <g transform={`translate(${x} ${y}) scale(${scale})`}>
        {/* Side Neck + SCM tendon + soft cast shadow */}
        <path d="M -14 2 L -15 30 Q 2 34 21 30 Q 21 15 20 -2 L 16 -14 Z" fill="url(#hc_skin)" stroke={INK} strokeWidth={1.55} />
        <path d="M -14 2 L -14 14 Q 5 11 20 -1 L 17 -10 Z" fill={SKIN_S} filter="url(#hc_blur_s)" opacity={0.85} />
        <path d="M 7 -2 Q -2 15 -7 28" stroke={SKIN_D} strokeWidth={1.0} fill="none" opacity={0.55} />
        {/* Profile Head (tighter, realistic height) */}
        <path
          d="M -23 -52 C -23 -77 27 -77 29 -47 C 30 -28 27 -11 18 -2 L 4 8 Q -7 11 -17 10 L -20 4 L -18 1 L -21 -1 L -19 -5 L -28.5 -9.5 L -22.5 -24 L -24 -32 Q -24 -43 -23 -52 Z"
          fill="url(#hc_skin)"
          stroke={INK}
          strokeWidth={1.6}
          strokeLinejoin="round"
        />
        {/* Soft airbrushed cheekbone/jaw shadow & subtle stubble */}
        <path d="M 4 -33 Q 14 -24 12 -6 L 4 7 L -16 9 L -2 2 Q 4 -10 2 -25 Z" fill={SKIN_S} filter="url(#hc_blur_m)" opacity={0.55} />
        <path d="M -19 -27 L -27.5 -9.5 L -21 -8.5 L -17 -22 Z" fill={SKIN_S} filter="url(#hc_blur_s)" opacity={0.5} />
        <path d="M -19 1 Q -11 2 -1 1 L 12 -9 L 5 6 Q -7 10 -17 9 Z" fill="rgba(70,48,36,0.16)" filter="url(#hc_blur_s)" />
        {/* Profile eye + eyelid crease */}
        <g transform="translate(-16 -28.5)">
          <path d="M -6.2 0 Q 0 -3.0 5.4 -0.7 Q 1.5 2.2 -5.2 1.7 Z" fill="#EEEAE2" />
          <circle cx={-3.4} cy={0} r={2.15} fill="#4A7094" />
          <circle cx={-3.7} cy={0} r={1.0} fill="#11161C" />
          <circle cx={-4.2} cy={-0.65} r={0.55} fill="#FFFFFF" />
          <path d="M -6.8 0.2 Q 0 -3.4 5.8 -0.7" stroke={INK} strokeWidth={1.75} fill="none" strokeLinecap="round" />
          <path d="M -5.8 -2.4 Q 0 -4.5 5 -2.0" stroke={SKIN_D} strokeWidth={0.75} fill="none" opacity={0.65} />
        </g>
        <path d="M -23.5 -37 Q -16.5 -39.8 -8.5 -35.8" stroke={BROW} strokeWidth={2.35} fill="none" strokeLinecap="round" />
        <path d="M -20 -0.5 L -13 -0.2" stroke={INK} strokeWidth={1.25} strokeLinecap="round" />
        <path d="M -18 2.4 Q -15.5 3.3 -13 2.4" stroke={SKIN_D} strokeWidth={0.95} fill="none" />
        <path d="M 10 -32 Q 19 -33 19 -19 Q 18 -10 10 -13 Z" fill={SKIN_S} stroke={INK} strokeWidth={1.4} />
        <path d="M 13 -28 Q 17 -22 13 -16 M 12 -23 Q 15 -21 14 -18" stroke={SKIN_D} strokeWidth={0.9} fill="none" />
        {/* Swept multi-lock profile hair */}
        <path
          d="M -25 -50 C -26 -80 31 -82 34 -46 C 35 -27 31 -12 24 -4 L 20 -14 L 15 -7 C 13 -17 11 -29 8 -39 L 1 -37 C -4 -26 -10 -18 -15 -17 L -13 -31 C -17 -33 -21 -40 -25 -50 Z"
          fill="url(#hc_hair)"
          stroke={INK}
          strokeWidth={1.55}
          strokeLinejoin="round"
        />
        <path d="M 14 -69 C 29 -62 33 -40 29 -13 L 24 -6 L 20 -15 C 21 -33 16 -52 8 -66 Z" fill={HAIR_S} filter="url(#hc_blur_s)" opacity={0.55} />
        <path d="M -18 -69 C -3 -76 16 -74 25 -63 C 12 -69 -6 -70 -18 -69 Z" fill={HAIR_HI} filter="url(#hc_blur_s)" opacity={0.82} />
        <path d="M -14 -56 Q -11 -40 -13 -22 M -3 -60 Q 1 -41 -1 -24 M 5 -63 Q 9 -42 9 -20 M 17 -61 Q 24 -38 23 -11" stroke={INK_MID} strokeWidth={0.8} fill="none" opacity={0.55} strokeLinecap="round" />
      </g>
    );
  }

  // Front or 3/4 Turn Head
  const is34 = view === 'threeQuarter';
  const shift = is34 ? -6.8 : 0;
  const jawL = is34 ? -23 : -26.5;
  const jawR = is34 ? 28.5 : 26.5;
  const scaleL = is34 ? 0.82 : 1;

  // Compact realistic heroic face path (wider balanced jawline, tighter forehead-to-chin height)
  const facePath =
    `M ${jawL + 1} -50 C ${jawL} -76 ${jawR} -76 ${jawR - 1} -50 ` +
    `L ${jawR} -31 Q ${jawR - 2} -14 ${jawR - 6} -3 ` +
    `L ${10.5 + shift * 0.72} 9 Q ${shift} 12 ${-10.5 + shift * 0.72} 9 ` +
    `L ${jawL + 6} -3 Q ${jawL + 1} -14 ${jawL} -31 Z`;

  const eyeY = -28;
  const drawEye = (ex: number, sx: number, side: -1 | 1) => (
    <g key={ex} transform={`translate(${ex + shift * 0.88} ${eyeY}) scale(${sx} 1)`}>
      <path d={`M ${-8.5 * side} -6.2 Q 0 -9.0 ${8.5 * side} -4.8`} stroke={SKIN_S} strokeWidth={1.8} filter="url(#hc_blur_s)" fill="none" opacity={0.75} />
      <path d="M -7.6 0 Q 0 -3.2 7.6 0 Q 0 2.5 -7.6 0 Z" fill="#EEEAE2" />
      <circle cx={is34 ? -1.4 : -0.2} cy={0.2} r={2.25} fill="#4A7094" stroke="#24384E" strokeWidth={0.55} />
      <circle cx={is34 ? -1.4 : -0.2} cy={0.2} r={1.05} fill="#10151B" />
      <path d="M -7.3 -0.2 Q 0 -3.1 7.3 -0.2 L 7.3 -1.0 Q 0 -1.8 -7.3 -1.0 Z" fill="rgba(21,17,14,0.24)" />
      <circle cx={is34 ? -2.1 : -0.9} cy={-0.65} r={0.58} fill="#FFFFFF" opacity={0.92} />
      <path d="M -8.6 0.3 Q -1 -3.6 8.6 0.3" stroke={INK} strokeWidth={1.8} fill="none" strokeLinecap="round" />
      <path d="M -7.2 -3.0 Q 0 -5.2 7.2 -2.9" stroke={SKIN_D} strokeWidth={0.8} fill="none" opacity={0.68} />
      <path d="M -4.6 1.8 Q 0 2.6 5.0 1.6" stroke={INK} strokeWidth={0.7} fill="none" opacity={0.45} />
    </g>
  );

  const faceUid = is34 ? 'face34' : 'faceF';

  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <defs>
        <clipPath id={`clip_${faceUid}`}>
          <path d={facePath} />
        </clipPath>
      </defs>

      {/* Sculpted Short Muscular Neck + Traps */}
      <path d="M -17 1 L -22 21 Q -35 28 -44 31 L 44 31 Q 35 28 22 21 L 17 1 Z" fill="url(#hc_skin)" stroke={INK} strokeWidth={1.55} />
      <path d="M -17 1 L -19 16 Q 0 14 19 8 L 17 1 Z" fill={SKIN_S} filter="url(#hc_blur_s)" opacity={0.92} />
      <path d="M -8 10 Q -3 20 -0.5 26 M 8 10 Q 4 20 0.5 26" stroke={SKIN_D} strokeWidth={1.0} fill="none" opacity={0.55} />

      {/* Back Hair Base */}
      <path
        d={`M ${jawL - 4} -44 C ${jawL - 8} -80 ${jawR + 8} -80 ${jawR + 4} -44 L ${jawR + 3} -15 L ${jawR - 3} -20 L ${jawR - 4} -42 L ${jawL + 4} -42 L ${jawL + 3} -18 L ${jawL - 3} -20 Z`}
        fill={HAIR_S}
        stroke={INK}
        strokeWidth={1.55}
        strokeLinejoin="round"
      />

      {/* Ears */}
      {!is34 && (
        <g>
          <path d="M -26.5 -32 Q -33 -32 -32 -20 Q -31 -12 -24.5 -14 Z" fill={SKIN} stroke={INK} strokeWidth={1.4} />
          <path d="M -29 -27 Q -27 -22 -29 -18" stroke={SKIN_D} strokeWidth={0.9} fill="none" />
        </g>
      )}
      <path d={`M ${jawR} -32 Q ${jawR + 6} -32 ${jawR + 5} -20 Q ${jawR + 4} -12 ${jawR - 2} -14 Z`} fill={SKIN} stroke={INK} strokeWidth={1.4} />
      <path d={`M ${jawR + 2.5} -27 Q ${jawR + 0.5} -22 ${jawR + 2.5} -18`} stroke={SKIN_D} strokeWidth={0.9} fill="none" />

      {/* Face Base + Clipped Soft Airbrushed Cel Shading + Stubble */}
      <path d={facePath} fill="url(#hc_skin)" />
      <g clipPath={`url(#clip_${faceUid})`}>
        {/* Soft planar right cheek & temple shadow */}
        <path
          d={`M ${jawR - 11} -48 Q ${jawR - 2} -34 ${jawR} -22 Q ${jawR - 2} -12 ${jawR - 7} -3 L ${10 + shift * 0.7} 10 L ${shift} 13 L ${5 + shift * 0.6} 7 L ${jawR - 15} -7 Q ${jawR - 11} -20 ${jawR - 14} -38 Z`}
          fill={SKIN_S}
          filter="url(#hc_blur_m)"
          opacity={0.72}
        />
        {/* Forehead soft cast shadow under bangs */}
        <path d={`M -30 -54 L 32 -54 L 30 -39 Q 4 -42 -28 -40 Z`} fill={SKIN_S} filter="url(#hc_blur_m)" opacity={0.65} />
        {/* Light stubble shading along jawline & chin */}
        <path
          d={`M ${jawL + 2} -9 Q ${shift} 1 ${jawR - 2} -9 L ${jawR} 14 L ${jawL} 14 Z`}
          fill="rgba(72,50,38,0.14)"
          filter="url(#hc_blur_s)"
        />
        {/* Subtle brow-highlight glow */}
        <ellipse cx={shift - 4} cy={-38} rx={12} ry={5} fill="rgba(255,244,230,0.22)" filter="url(#hc_blur_m)" />
      </g>
      <path d={`M ${-20 + shift * 0.8} -20 Q ${-14 + shift * 0.8} -18.5 ${-8 + shift * 0.8} -21 M ${8 + shift * 0.8} -21 Q ${14 + shift * 0.8} -18.5 ${20 + shift * 0.8} -20`} stroke={SKIN_D} strokeWidth={0.75} fill="none" opacity={0.4} />
      <path d={facePath} fill="none" stroke={INK} strokeWidth={1.6} strokeLinejoin="round" />

      {/* Sculpted Nose */}
      <path d={`M ${-0.5 + shift * 0.9} -31 L ${-2.4 + shift} -8.5 L ${2.4 + shift} -7.8 L ${1.4 + shift * 0.9} -29 Z`} fill={SKIN_S} filter="url(#hc_blur_s)" opacity={0.85} />
      <path d={`M ${-3.8 + shift} -8.8 Q ${-2.3 + shift} -7.8 ${-1.2 + shift} -7.1 L ${1.2 + shift} -7.1 Q ${2.3 + shift} -7.8 ${3.6 + shift} -8.8`} stroke={INK} strokeWidth={1.05} fill="none" strokeLinecap="round" opacity={0.78} />

      {/* Eyes & Brows */}
      {drawEye(-12.5, scaleL, -1)}
      {drawEye(12.5, 1, 1)}
      <path
        d={`M ${-21 + shift * 0.85} ${eyeY - 7.5} Q ${-12.5 + shift * 0.85} ${eyeY - 9.8} ${-4.2 + shift * 0.85} ${eyeY - 6.8}`}
        stroke={BROW}
        strokeWidth={2.35}
        fill="none"
        strokeLinecap="round"
      />
      <path
        d={`M ${4.2 + shift * 0.85} ${eyeY - 6.8} Q ${12.5 + shift * 0.85} ${eyeY - 9.8} ${21 + shift * 0.85} ${eyeY - 7.5}`}
        stroke={BROW}
        strokeWidth={2.35}
        fill="none"
        strokeLinecap="round"
      />

      {/* Realistic Lips + Philtrum */}
      <g transform={`translate(${shift * 0.88} 4.2)`}>
        <path d="M -2.0 -6.5 Q 0 -4.8 2.0 -6.5" stroke={SKIN_S} strokeWidth={0.85} fill="none" opacity={0.8} />
        <path d="M -6.8 0 Q -2.3 -1.3 0 -0.7 Q 2.3 -1.3 6.8 0 Q 0 0.7 -6.8 0 Z" fill="#B57E66" opacity={0.55} />
        <path d="M -7.5 0.2 Q -2.2 -0.3 0 0.2 Q 2.2 -0.3 7.5 0.2" stroke={INK} strokeWidth={1.2} fill="none" strokeLinecap="round" />
        <path d="M -3.3 2.9 Q 0 3.9 3.3 2.9" stroke={SKIN_D} strokeWidth={1.0} fill="none" opacity={0.82} strokeLinecap="round" />
      </g>

      {/* Natural Tapered Curtain Hair (rounder sculpted crown + delicate pointed tips flanking eyes) */}
      <g>
        {/* Left Sweep: curved natural fullness, soft feathered inner lock touching brow tip */}
        <path
          d={`M ${-2 + shift * 0.6} -80 C ${jawL + 4} -80 ${jawL - 8} -66 ${jawL - 7} -44 C ${jawL - 7} -34 ${jawL - 3} -26 ${jawL + 2} -23 L ${jawL + 3} -34 C ${jawL + 6} -28 ${jawL + 9} -29 ${jawL + 11} -36 L ${jawL + 11} -44 C ${jawL + 14} -43 ${-6 + shift * 0.5} -52 ${-1 + shift * 0.6} -66 Z`}
          fill="url(#hc_hair)"
          stroke={INK}
          strokeWidth={1.5}
          strokeLinejoin="round"
        />
        {/* Right Sweep: fuller sweeping fringe curving softly past right temple */}
        <path
          d={`M ${-2 + shift * 0.6} -80 C ${19 + shift * 0.2} -81 ${jawR + 9} -67 ${jawR + 8} -42 C ${jawR + 8} -31 ${jawR + 5} -22 ${jawR} -18 L ${jawR - 2} -30 L ${jawR - 6} -21 L ${jawR - 9} -33 C ${jawR - 12} -33 10 -41 5 -52 C 2 -57 ${0 + shift * 0.6} -63 ${-2 + shift * 0.6} -67 Z`}
          fill="url(#hc_hair)"
          stroke={INK}
          strokeWidth={1.5}
          strokeLinejoin="round"
        />
        {/* Soft crown sheen band */}
        <path d="M -21 -68 C -9 -76 14 -76 24 -64 C 14 -70 -8 -70 -21 -68 Z" fill={HAIR_HI} filter="url(#hc_blur_s)" opacity={0.85} />
        <path
          d={`M ${jawL + 2} -58 Q ${jawL + 5} -46 ${jawL + 4} -30 M ${jawL + 7} -62 Q ${jawL + 10} -48 ${jawL + 9} -36 M ${3 + shift * 0.5} -66 Q 13 -50 14 -31 M 12 -65 Q 22 -47 23 -26 M 20 -60 Q 29 -45 29 -28`}
          stroke={INK_MID}
          strokeWidth={0.8}
          fill="none"
          opacity={0.55}
          strokeLinecap="round"
        />
      </g>
    </g>
  );
};

// Detailed 5-Finger Articulated Tactical Glove with knuckle padding
const ArticulatedGlove: React.FC<{ x: number; y: number; side: 'l' | 'r' | 'side'; shadow?: boolean }> = ({
  x,
  y,
  side,
  shadow,
}) => {
  const fill = shadow ? '#22262E' : '#2D323B';
  if (side === 'side') {
    return (
      <g transform={`translate(${x} ${y})`}>
        <rect x={-7.5} y={-4} width={15.5} height={5} rx={1} fill="#1A1D23" stroke={INK} strokeWidth={1.3} />
        <path
          d="M -7 1 L 8 1 Q 11 9 10 18 L 6 25 Q 1 25 -1 19 L -5 23 Q -9 21 -8 13 L -12 12 Q -12 5 -7 1 Z"
          fill={fill}
          stroke={INK}
          strokeWidth={1.5}
          strokeLinejoin="round"
        />
        <path d="M -4 6 L 7 6 M -2 11 L 0 21 M 3 11 L 5 22" stroke="#13161A" strokeWidth={1.0} strokeLinecap="round" />
      </g>
    );
  }
  const s = side === 'r' ? -1 : 1;
  return (
    <g transform={`translate(${x} ${y}) scale(${s} 1)`}>
      <rect x={-7.5} y={-3} width={15} height={5} rx={1} fill="#1A1D23" stroke={INK} strokeWidth={1.3} />
      <path
        d="M -7.5 2 L 7.5 2 Q 11 9 10 17 L 7.5 24 L 5 24 L 4 17 L 2.5 26 L 0 26 L -0.5 17 L -2 25 L -4.5 24 L -5 16 L -8.5 16 Q -11 10 -7.5 2 Z"
        fill={fill}
        stroke={INK}
        strokeWidth={1.45}
        strokeLinejoin="round"
      />
      <rect x={-5} y={6} width={12} height={3.5} rx={1} fill="#3E4552" stroke={INK} strokeWidth={0.8} />
    </g>
  );
};

// Detailed Multi-Panel Tactical Combat Boot (curved ankle cuff, toe cap, eyelets & crossed laces, lugged sole)
const CombatBoot: React.FC<{
  d: string;
  xSole: [number, number];
  ySole: number;
  laceX?: number;
  laceY?: number;
  toeD?: string;
}> = ({ d, xSole, ySole, laceX, laceY, toeD }) => (
  <g>
    <path d={d} fill="url(#hc_boot)" stroke={INK} strokeWidth={1.65} strokeLinejoin="round" />
    {toeD && <path d={toeD} fill="#252931" stroke={INK_MID} strokeWidth={0.95} />}
    {/* Lugged tactical sole */}
    <path d={`M ${xSole[0]} ${ySole} L ${xSole[1]} ${ySole}`} stroke="#0C0E11" strokeWidth={3.2} strokeLinecap="round" />
    <path d={`M ${xSole[0] + 3} ${ySole - 3.2} L ${xSole[1] - 3} ${ySole - 3.2}`} stroke="#3C424E" strokeWidth={1.0} opacity={0.75} />
    {laceX !== undefined && laceY !== undefined && (
      <g stroke="#5B6373" strokeWidth={1.15} strokeLinecap="round">
        {[0, 4.5, 9, 13.5].map((dy) => (
          <path key={dy} d={`M ${laceX - 4.2} ${laceY + dy} L ${laceX + 4.2} ${laceY + dy + 2.2} M ${laceX + 4.2} ${laceY + dy} L ${laceX - 4.2} ${laceY + dy + 2.2}`} />
        ))}
      </g>
    )}
  </g>
);

// Detailed Holster with Exposed Pistol Grip & Trigger Guard
const ThighHolster: React.FC<{ x: number; y: number; side?: 'l' | 'r' | 'profile' }> = ({ x, y, side = 'r' }) => {
  const dir = side === 'l' ? -1 : 1;
  return (
    <g transform={`translate(${x} ${y}) scale(${dir} 1)`}>
      {/* Pistol butt sticking cleanly out top of holster */}
      <path d="M -2 -12 L 9 -10 L 11 4 L -1 4 Z" fill="#232730" stroke={INK} strokeWidth={1.3} />
      <rect x={-1} y={0} width={14} height={36} rx={3} fill="#20242C" stroke={INK} strokeWidth={1.45} />
      <path d="M 0 11 L 12 11" stroke="#3B4250" strokeWidth={1.3} />
    </g>
  );
};

// Shared R.P.D. Shield Patch
const RpdPatch: React.FC<{ x: number; y: number; scale?: number }> = ({ x, y, scale = 0.78 }) => (
  <g transform={`translate(${x} ${y}) scale(${scale})`}>
    <path d="M -11 -11 L 11 -11 L 10 4 L 0 13 L -10 4 Z" fill="#1E3254" stroke="#E0B64B" strokeWidth={2.0} />
    <circle cx={0} cy={-2} r={3.5} fill="none" stroke="#E0B64B" strokeWidth={1.3} />
    <path d="M -5 5 L 5 5" stroke="#E0B64B" strokeWidth={1.3} />
  </g>
);

// ── Full-Body Turnaround Figure across all 4 Views ──
const ProBody: React.FC<{ x: number; y: number; scale?: number; view: SideView }> = ({ x, y, scale = 1, view }) => {
  if (view === 'side') {
    return (
      <g transform={`translate(${x} ${y}) scale(${scale})`}>
        <ellipse cx={0} cy={386} rx={48} ry={9} fill="rgba(21,17,14,0.2)" />
        {/* Far back leg */}
        <path d="M -4 174 L 24 174 Q 28 224 22 272 L -2 272 Z" fill="url(#hc_pant_s)" stroke={INK} strokeWidth={1.6} />
        <path d="M -2 272 L 22 272 Q 28 318 22 356 L 2 356 Z" fill="#111622" stroke={INK} strokeWidth={1.6} />
        <CombatBoot d="M 1 354 L 22 354 L 24 383 L -16 383 Q -20 374 -8 368 Z" xSole={[-17, 23]} ySole={381} />

        {/* Near profile leg with cargo pocket, creases & thigh holster */}
        <path d="M -24 172 Q -2 168 19 176 Q 17 226 11 272 L -18 272 Q -29 224 -24 172 Z" fill="url(#hc_pant)" stroke={INK} strokeWidth={1.65} strokeLinejoin="round" />
        <rect x={-1} y={208} width={17} height={32} rx={2} fill="#1B2537" stroke={INK} strokeWidth={1.25} />
        <path d="M -18 272 L 11 272 Q 19 314 10 356 Q -2 361 -14 356 Q -20 316 -18 272 Z" fill="url(#hc_pant_s)" stroke={INK} strokeWidth={1.65} strokeLinejoin="round" />
        <Fold d="M -15 248 Q -4 254 8 249" hi="M -14 246 Q -4 251 7 247" />
        <Fold d="M -14 338 Q -3 343 8 339" hi="M -13 336 Q -3 340 7 337" />
        <path d="M -21 261 Q -10 257 -2 262 L -2 283 Q -11 287 -20 282 Z" fill="#282D37" stroke={INK} strokeWidth={1.5} />
        <path d="M -25 202 L 16 202 M -25 218 L 16 218" stroke="#16191F" strokeWidth={3.2} />
        <ThighHolster x={-8} y={196} side="profile" />
        <CombatBoot
          d="M -15 354 L 12 354 L 14 373 L 14 384 L -2 384 L -2 380 L -8 380 L -10 384 L -35 384 Q -40 376 -28 367 L -16 359 Z"
          toeD="M -35 384 Q -39 376 -28 367 L -19 370 L -21 382 Z"
          xSole={[-36, 14]}
          ySole={382}
          laceX={-20}
          laceY={358}
        />

        <ProHead x={-2} y={-2} scale={0.87} view="side" />

        {/* Realistic S-Curve Side Posture (chest forward, upper-back shoulder blade curve, lumbar curve) */}
        <path
          d="M -21 26 Q -34 54 -31 86 Q -25 130 -21 172 L 22 172 Q 26 130 28 84 Q 30 46 18 24 Z"
          fill="url(#hc_navy)"
          stroke={INK}
          strokeWidth={1.7}
        />
        <path d="M -20 20 L 21 20 L 20 35 L -22 34 Z" fill="#1E304F" stroke={INK} strokeWidth={1.45} />
        <path
          d="M -26 37 Q -31 76 -24 156 L 23 156 Q 28 102 25 40 Q 10 30 -8 32 Z"
          fill="url(#hc_vest)"
          stroke={INK}
          strokeWidth={1.6}
        />
        {[90, 106, 122].map((ry) => (
          <g key={ry}>
            <path d={`M -25 ${ry} L 24 ${ry}`} stroke="#16191F" strokeWidth={4.2} />
            <rect x={-5} y={ry - 3.5} width={10} height={7} rx={1} fill="#464E5E" stroke={INK} strokeWidth={0.95} />
          </g>
        ))}
        <path d="M -24 157 L 24 157 L 24 172 L -23 172 Z" fill="#1C1F25" stroke={INK} strokeWidth={1.6} />
        <rect x={-12} y={155} width={15} height={19} rx={2} fill="#2B303A" stroke={INK} strokeWidth={1.25} />
        <rect x={5} y={155} width={14} height={19} rx={2} fill="#252932" stroke={INK} strokeWidth={1.25} />

        {/* Profile Near Arm with subtle forward curve & wrap folds */}
        <path d="M -13 33 Q -23 41 -21 78 L -17 115 L 11 115 Q 16 79 14 40 Q 7 30 -13 33 Z" fill="url(#hc_navy)" stroke={INK} strokeWidth={1.65} />
        <RpdPatch x={-3} y={59} scale={0.85} />
        <path d="M -17 115 L 11 115 Q 9 149 0 180 L -16 180 Q -18 148 -17 115 Z" fill="url(#hc_wrap)" stroke={INK} strokeWidth={1.6} />
        <Fold d="M -15 128 Q -3 132 9 128" />
        <Fold d="M -15 146 Q -3 150 6 146" />
        <ellipse cx={-2} cy={115} rx={14} ry={10} fill="#252932" stroke={INK} strokeWidth={1.5} />
        <path d="M -16 109 L 12 109 M -16 121 L 12 121" stroke="#15181D" strokeWidth={2.0} />
        <ArticulatedGlove x={-8} y={181} side="side" />
      </g>
    );
  }

  if (view === 'back') {
    return (
      <g transform={`translate(${x} ${y}) scale(${scale})`}>
        <ellipse cx={0} cy={386} rx={58} ry={10} fill="rgba(21,17,14,0.2)" />
        {/* Rear Legs */}
        <path d="M -39 172 L -4 172 L -8 272 L -39 272 Z" fill="url(#hc_pant)" stroke={INK} strokeWidth={1.65} />
        <path d="M 4 172 L 39 172 L 39 272 L 8 272 Z" fill="url(#hc_pant_s)" stroke={INK} strokeWidth={1.65} />
        <path d="M -39 272 L -8 272 Q -7 314 -13 356 Q -25 361 -37 356 Q -43 314 -39 272 Z" fill="url(#hc_pant_s)" stroke={INK} strokeWidth={1.65} />
        <path d="M 8 272 L 39 272 Q 43 314 37 356 Q 25 361 13 356 Q 7 314 8 272 Z" fill="#111622" stroke={INK} strokeWidth={1.65} />
        <Fold d="M -35 264 Q -24 270 -12 264" />
        <Fold d="M 12 264 Q 24 270 35 264" />
        <path d="M -39 205 L -6 205 M -39 220 L -6 220" stroke="#16191F" strokeWidth={3.0} />
        <ThighHolster x={-46} y={196} side="r" />
        <CombatBoot d="M -37 353 L -12 353 L -10 383 L -40 383 Z" xSole={[-40, -10]} ySole={380} />
        <CombatBoot d="M 12 353 L 37 353 L 40 383 L 10 383 Z" xSole={[10, 40]} ySole={380} />

        <ProHead x={0} y={-2} scale={0.87} view="back" />

        {/* Rear Torso & R.P.D. Back Armor Plate */}
        <path d="M -20 24 Q -43 26 -55 37 Q -48 78 -39 114 L -35 174 L 35 174 L 39 114 Q 48 78 55 37 Q 43 26 20 24 Z" fill="url(#hc_navy)" stroke={INK} strokeWidth={1.7} />
        <path d="M 8 27 L 50 38 L 34 173 L 8 173 Z" fill="#162339" opacity={0.48} />
        <path d="M -26 22 Q 0 29 26 22 L 29 37 Q 0 43 -29 37 Z" fill="#1D2F4C" stroke={INK} strokeWidth={1.5} />
        <path d="M -43 36 L -20 33 L 20 33 L 43 36 L 36 114 L 33 156 L -33 156 L -36 114 Z" fill="url(#hc_vest)" stroke={INK} strokeWidth={1.6} />
        {[94, 114, 134].map((ry) => (
          <path key={ry} d={`M -34 ${ry} L 34 ${ry}`} stroke="#16191F" strokeWidth={1.8} opacity={0.68} />
        ))}
        <path d="M -21 34 L -21 154 M 21 34 L 21 154" stroke="#181B22" strokeWidth={4.2} />
        <text x={0} y={80} textAnchor="middle" fill="#EAECEF" fontSize={15} fontWeight={900} letterSpacing={1.4}>R.P.D.</text>
        <path d="M -36 158 L 36 158 L 36 172 L -36 172 Z" fill="#1C1F25" stroke={INK} strokeWidth={1.6} />
        {[-32, -18, 6, 20].map((px, i) => (
          <rect key={i} x={px} y={156} width={12} height={18} rx={2} fill="#252A33" stroke={INK} strokeWidth={1.2} />
        ))}

        {/* Rear A-Pose Arms */}
        {[-1, 1].map((sd) => (
          <g key={sd} transform={`scale(${sd} 1)`}>
            <path d="M -48 31 Q -70 39 -75 68 Q -78 94 -72 116 L -52 114 Q -50 84 -44 54 Z" fill="url(#hc_navy)" stroke={INK} strokeWidth={1.6} />
            <RpdPatch x={-64} y={62} scale={0.72} />
            <path d="M -72 116 L -52 114 Q -52 147 -57 178 L -73 177 Q -73 147 -72 116 Z" fill="url(#hc_wrap)" stroke={INK} strokeWidth={1.55} />
            <Fold d="M -71 130 Q -62 134 -52 130" />
            <Fold d="M -72 150 Q -63 154 -53 150" />
            <ellipse cx={-62} cy={115} rx={11} ry={8.5} fill="#252932" stroke={INK} strokeWidth={1.45} />
            <ArticulatedGlove x={-65} y={180} side="r" shadow={sd === 1} />
          </g>
        ))}
      </g>
    );
  }

  // ── FRONT (`front`) OR 3/4 TURN (`threeQuarter`) ──
  const is34 = view === 'threeQuarter';
  const bx = is34 ? -5 : 0;

  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <ellipse cx={bx} cy={386} rx={64} ry={10} fill="rgba(21,17,14,0.2)" />

      {/* ── Far / Left Arm (with smooth far shoulder blend behind vest edge) ── */}
      <g>
        <path
          d={is34 ? 'M 26 27 Q 49 32 57 66 Q 60 94 55 114 L 39 112 Q 40 82 32 48 Z' : 'M 43 32 Q 66 39 72 68 Q 75 94 70 116 L 50 114 Q 48 84 42 54 Z'}
          fill="url(#hc_navy)"
          stroke={INK}
          strokeWidth={1.6}
          strokeLinejoin="round"
        />
        {!is34 && <RpdPatch x={62} y={62} scale={0.75} />}
        <path
          d={is34 ? 'M 39 112 L 55 114 Q 59 148 55 179 L 41 177 Q 41 145 39 112 Z' : 'M 50 114 L 70 116 Q 74 148 72 178 L 55 178 Q 51 147 50 114 Z'}
          fill="url(#hc_wrap)"
          stroke={INK}
          strokeWidth={1.55}
          strokeLinejoin="round"
        />
        <Fold d={is34 ? 'M 41 130 L 54 132' : 'M 52 130 Q 62 134 71 130'} />
        <Fold d={is34 ? 'M 41 150 L 55 152' : 'M 53 150 Q 63 154 72 150'} />
        <ellipse cx={is34 ? 47 : 60} cy={115} rx={11} ry={8.5} fill="#252932" stroke={INK} strokeWidth={1.45} />
        <ArticulatedGlove x={is34 ? 48 : 63} y={180} side="l" shadow={is34} />
      </g>

      {/* ── Left Leg (anchored cleanly at y=383 on both Front & 3/4) ── */}
      <g>
        <path
          d={is34 ? 'M 4 172 L 39 172 Q 49 224 44 274 L 16 274 Q 16 224 4 172 Z' : 'M 3 172 L 40 172 Q 47 224 40 272 L 10 272 Q 5 224 3 172 Z'}
          fill={is34 ? 'url(#hc_pant_s)' : 'url(#hc_pant)'}
          stroke={INK}
          strokeWidth={1.65}
          strokeLinejoin="round"
        />
        <path d={is34 ? 'M 38 205 L 44 206 L 45 238 L 39 238 Z' : 'M 38 205 L 44 206 L 45 238 L 39 238 Z'} fill="#172030" stroke={INK} strokeWidth={1.2} />
        <path
          d={is34 ? 'M 16 274 L 44 274 Q 50 318 43 358 Q 30 363 18 358 Q 17 316 16 274 Z' : 'M 10 272 L 40 272 Q 46 316 38 356 Q 25 361 13 356 Q 9 314 10 272 Z'}
          fill={is34 ? '#111622' : 'url(#hc_pant_s)'}
          stroke={INK}
          strokeWidth={1.65}
          strokeLinejoin="round"
        />
        <Fold d={is34 ? 'M 20 245 Q 31 250 40 245' : 'M 12 246 Q 25 251 37 246'} hi={is34 ? 'M 21 243 Q 31 247 39 243' : 'M 13 244 Q 25 248 36 244'} />
        <Fold d={is34 ? 'M 21 346 Q 31 352 40 347' : 'M 15 345 Q 26 351 36 345'} hi={is34 ? 'M 22 343 Q 31 349 39 344' : 'M 16 342 Q 26 348 35 342'} />
        <CombatBoot
          d={is34 ? 'M 18 354 L 43 354 Q 50 368 49 382 Q 32 386 12 383 Q 8 374 16 364 Z' : 'M 13 353 L 38 353 L 50 374 Q 51 384 42 384 L 12 384 Z'}
          toeD={is34 ? 'M 49 382 Q 48 371 39 367 L 28 371 L 31 383 Z' : 'M 42 384 L 14 384 L 16 373 L 40 371 Q 49 375 49 382 Z'}
          xSole={is34 ? [12, 49] : [12, 49]}
          ySole={is34 ? 381 : 381}
          laceX={is34 ? 27 : 26}
          laceY={358}
        />
        <rect x={is34 ? 17 : 12} y={260} width={25} height={22} rx={5} fill="#252932" stroke={INK} strokeWidth={1.45} />
      </g>

      {/* ── Right Leg ── */}
      <g>
        <path
          d={is34 ? 'M -39 170 Q -4 166 10 176 Q 6 226 -9 274 L -40 274 Q -52 222 -39 170 Z' : 'M -40 172 L -3 172 Q -5 224 -10 272 L -40 272 Q -47 224 -40 172 Z'}
          fill="url(#hc_pant)"
          stroke={INK}
          strokeWidth={1.65}
          strokeLinejoin="round"
        />
        <path
          d={is34 ? 'M -40 274 L -9 274 Q -7 316 -18 360 Q -30 364 -42 360 Q -46 318 -40 274 Z' : 'M -40 272 L -10 272 Q -9 314 -13 356 Q -26 361 -38 356 Q -45 316 -40 272 Z'}
          fill="url(#hc_pant_s)"
          stroke={INK}
          strokeWidth={1.65}
          strokeLinejoin="round"
        />
        {/* Crotch & knee tension creases */}
        <Fold d="M -14 184 Q -6 189 0 185 M -22 192 Q -10 198 -4 195" />
        <Fold d={is34 ? 'M -35 246 Q -23 252 -11 247' : 'M -36 246 Q -25 251 -12 246'} hi={is34 ? 'M -34 243 Q -23 249 -12 244' : 'M -35 243 Q -25 248 -13 243'} />
        <Fold d={is34 ? 'M -36 344 Q -27 350 -19 345' : 'M -36 345 Q -26 351 -15 345'} />
        <CombatBoot
          d={is34 ? 'M -42 356 L -17 356 L -14 373 Q -13 384 -21 384 L -60 384 Q -67 377 -57 367 L -42 358 Z' : 'M -39 353 L -13 353 L -12 384 L -42 384 Q -51 384 -50 374 Z'}
          toeD={is34 ? 'M -60 384 Q -65 377 -55 367 L -40 370 L -42 382 Z' : 'M -42 384 L -14 384 L -16 373 L -39 371 Q -49 375 -49 382 Z'}
          xSole={is34 ? [-62, -14] : [-49, -12]}
          ySole={is34 ? 381 : 381}
          laceX={is34 ? -36 : -27}
          laceY={358}
        />
        <path d={is34 ? 'M -42 262 Q -25 258 -8 262 L -9 282 Q -25 286 -41 282 Z' : 'M -38 260 Q -25 257 -11 260 L -12 280 Q -25 283 -37 280 Z'} fill="#252932" stroke={INK} strokeWidth={1.45} />
        <path d={is34 ? 'M -45 202 L -7 205 M -45 218 L -7 221' : 'M -42 202 L -5 202 M -42 218 L -5 218'} stroke="#181B21" strokeWidth={3.0} />
        <ThighHolster x={is34 ? -48 : -46} y={196} side="r" />
      </g>

      <ProHead x={0} y={-2} scale={0.87} view={view} />

      {/* ── Contoured Athletic Torso + Tailored Vest Armor + Soft Shadow Casts ── */}
      <g>
        <path
          d={is34
            ? 'M -20 24 Q -43 26 -55 37 Q -48 78 -39 114 Q -36 146 -35 174 Q 0 181 35 174 Q 36 146 38 114 Q 42 78 44 37 Q 34 26 16 24 Q 0 35 -20 24 Z'
            : 'M -20 24 Q -43 26 -55 37 Q -48 78 -39 114 Q -36 146 -35 174 Q 0 181 35 174 Q 36 146 39 114 Q 48 78 55 37 Q 43 26 20 24 Q 0 35 -20 24 Z'}
          fill="url(#hc_navy)"
          stroke={INK}
          strokeWidth={1.7}
          strokeLinejoin="round"
        />
        <path d={is34 ? 'M 10 30 Q 28 29 42 38 Q 38 78 35 114 L 33 173 L 10 175 Z' : 'M 10 30 Q 34 28 52 38 Q 45 78 36 114 L 34 174 L 10 176 Z'} fill="#162339" opacity={0.45} />

        {/* Collar Lapels */}
        <path d={`M ${-18 + bx} 24 L ${bx} 40 L ${18 + bx} 24 L ${14 + bx} 46 L ${bx} 60 L ${-14 + bx} 46 Z`} fill="#171E2B" stroke={INK} strokeWidth={1.3} />
        <path d={`M ${-22 + bx} 23 L ${-29 + bx} 42 L ${-9 + bx} 51 L ${-16 + bx} 29 Z`} fill="#294066" stroke={INK} strokeWidth={1.4} />
        <path d={`M ${18 + bx} 23 L ${26 + bx} 41 L ${6 + bx} 51 L ${14 + bx} 29 Z`} fill="#203250" stroke={INK} strokeWidth={1.4} />

        {/* Vest AO shadow onto trousers/hips */}
        <path d="M -35 154 L 33 154 L 34 162 L -34 162 Z" fill="rgba(10,12,16,0.45)" filter="url(#hc_blur_s)" />

        <path
          d={is34
            ? 'M -44 36 Q -25 29 -18 42 L -6 56 L 6 56 L 18 42 Q 24 29 39 36 L 35 114 L 32 156 Q 0 163 -35 156 L -38 114 Z'
            : 'M -44 36 Q -25 29 -18 42 L -6 56 L 6 56 L 18 42 Q 25 29 43 36 L 36 114 L 33 156 Q 0 163 -35 156 L -38 114 Z'}
          fill="url(#hc_vest)"
          stroke={INK}
          strokeWidth={1.6}
          strokeLinejoin="round"
        />
        <path d={is34 ? 'M 8 48 L 38 38 L 34 114 L 31 156 L 10 159 Z' : 'M 8 48 L 41 38 L 35 114 L 32 156 L 10 159 Z'} fill="#181B22" opacity={0.45} />
        <rect x={-23 + bx} y={64} width={44} height={38} rx={3} fill="rgba(255,255,255,0.035)" stroke="rgba(21,17,14,0.68)" strokeWidth={1.15} />
        {[108, 124, 140].map((ry) => (
          <path key={ry} d={`M -35 ${ry} Q 0 ${ry + 4} 34 ${ry}`} stroke="#16191F" strokeWidth={1.8} fill="none" />
        ))}
        <path d={`M ${-19 + bx} 40 L ${-19 + bx} 154 M ${15 + bx} 40 L ${15 + bx} 154`} stroke="#1C2027" strokeWidth={4.2} />
        <rect x={-22 + bx} y={66} width={7} height={8} rx={1} fill="#464E5E" stroke={INK} strokeWidth={0.95} />
        <rect x={12 + bx} y={66} width={7} height={8} rx={1} fill="#464E5E" stroke={INK} strokeWidth={0.95} />
        <rect x={-26 + bx} y={44} width={9} height={14} rx={2} fill="#1C2026" stroke={INK} strokeWidth={1.1} />

        <g transform={`translate(${-27 + bx} 110)`}>
          <rect width={21} height={28} rx={2} fill="#232831" stroke={INK} strokeWidth={1.35} />
          <polygon points="0,0 21,0 19,10 2,10" fill="#343B47" stroke={INK} strokeWidth={1.15} />
        </g>
        <g transform={`translate(${6 + bx} 110)`}>
          <rect width={21} height={28} rx={2} fill="#232831" stroke={INK} strokeWidth={1.35} />
          <polygon points="0,0 21,0 19,10 2,10" fill="#2B303B" stroke={INK} strokeWidth={1.15} />
        </g>

        <path d={`M ${20 + bx} 52 L ${27 + bx} 55 L ${25 + bx} 65 L ${20 + bx} 69 L ${15 + bx} 65 L ${13 + bx} 55 Z`} fill="#D8B34C" stroke={INK} strokeWidth={1.15} />
        <circle cx={20 + bx} cy={60} r={2} fill="#FFF2B2" opacity={0.75} />

        {/* Multi-pouch Duty Belt + Cobra Buckle */}
        <path d="M -36 158 Q 0 165 35 158 L 35 172 Q 0 179 -36 172 Z" fill="#1C1F25" stroke={INK} strokeWidth={1.6} />
        {[-33, -21, 11, 22].map((px, i) => (
          <rect key={i} x={px + bx} y={156} width={10} height={17} rx={1.5} fill="#282D36" stroke={INK} strokeWidth={1.15} />
        ))}
        <rect x={-7 + bx} y={160} width={14} height={11} rx={2} fill="#C6A447" stroke={INK} strokeWidth={1.1} />
        <circle cx={bx} cy={165.5} r={1.8} fill="#7B621E" />
      </g>

      {/* ── Near Right Arm ── */}
      <g>
        <path
          d="M -48 31 Q -70 39 -75 68 Q -78 94 -72 116 L -52 114 Q -50 84 -44 54 Z"
          fill="url(#hc_navy)"
          stroke={INK}
          strokeWidth={1.6}
          strokeLinejoin="round"
        />
        <RpdPatch x={-64} y={62} scale={0.75} />
        <path
          d={is34 ? 'M -72 116 L -52 114 Q -50 147 -59 179 L -75 177 Q -74 147 -72 116 Z' : 'M -72 116 L -52 114 Q -52 147 -57 178 L -73 177 Q -73 147 -72 116 Z'}
          fill="url(#hc_wrap)"
          stroke={INK}
          strokeWidth={1.55}
          strokeLinejoin="round"
        />
        <Fold d={is34 ? 'M -72 130 Q -62 134 -53 130' : 'M -71 130 Q -62 134 -52 130'} />
        <Fold d={is34 ? 'M -73 150 Q -63 154 -54 150' : 'M -72 150 Q -63 154 -53 150'} />
        <ellipse cx={-62} cy={115} rx={11} ry={8.5} fill="#252932" stroke={INK} strokeWidth={1.45} />
        <ArticulatedGlove x={is34 ? -67 : -65} y={180} side="r" />
      </g>
    </g>
  );
};

export const BornInLoreSampleSheet: React.FC = () => {
  const cols: { view: SideView; label: string; x: number }[] = [
    { view: 'front', label: 'FRONT VIEW', x: 290 },
    { view: 'threeQuarter', label: '3/4 TURN VIEW', x: 735 },
    { view: 'side', label: 'SIDE PROFILE', x: 1185 },
    { view: 'back', label: 'BACK VIEW', x: 1630 },
  ];

  const yBase = 232;
  const sc = 1.48;
  const guides = [
    yBase - 80 * sc,
    yBase - 28 * sc,
    yBase + 32 * sc,
    yBase + 165 * sc,
    yBase + 272 * sc,
    yBase + 386 * sc,
  ];

  return (
    <svg xmlns="http://www.w3.org/2000/svg" width={1920} height={1080} viewBox="0 0 1920 1080" style={{ fontFamily: "'Segoe UI', Arial, sans-serif" }}>
      <defs>
        <filter id="hc_blur_s" x="-25%" y="-25%" width="150%" height="150%">
          <feGaussianBlur stdDeviation="1.4" />
        </filter>
        <filter id="hc_blur_m" x="-25%" y="-25%" width="150%" height="150%">
          <feGaussianBlur stdDeviation="2.4" />
        </filter>
        <linearGradient id="hc_wall" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#DCD7CC" />
          <stop offset="68%" stopColor="#CCC6B9" />
          <stop offset="100%" stopColor="#BAB3A4" />
        </linearGradient>
        <radialGradient id="hc_vig" cx="50%" cy="46%" r="65%">
          <stop offset="58%" stopColor="rgba(21,17,14,0)" />
          <stop offset="100%" stopColor="rgba(21,17,14,0.22)" />
        </radialGradient>
        <linearGradient id="hc_skin" x1="0" y1="0" x2="1" y2="0.35">
          <stop offset="0%" stopColor="#E4BE9F" />
          <stop offset="65%" stopColor="#DCB394" />
          <stop offset="100%" stopColor="#C89878" />
        </linearGradient>
        <linearGradient id="hc_hair" x1="0" y1="0" x2="0.8" y2="1">
          <stop offset="0%" stopColor="#8E7158" />
          <stop offset="55%" stopColor="#7E624A" />
          <stop offset="100%" stopColor="#58412F" />
        </linearGradient>
        <linearGradient id="hc_navy" x1="0" y1="0" x2="1" y2="0.5">
          <stop offset="0%" stopColor="#2D456C" />
          <stop offset="60%" stopColor="#233757" />
          <stop offset="100%" stopColor="#17253D" />
        </linearGradient>
        <linearGradient id="hc_vest" x1="0" y1="0" x2="1" y2="0.6">
          <stop offset="0%" stopColor="#373D48" />
          <stop offset="55%" stopColor="#2A2F38" />
          <stop offset="100%" stopColor="#1C2027" />
        </linearGradient>
        <linearGradient id="hc_wrap" x1="0" y1="0" x2="1" y2="0.3">
          <stop offset="0%" stopColor="#E7EAEF" />
          <stop offset="62%" stopColor="#DFE2E7" />
          <stop offset="100%" stopColor="#B8BEC8" />
        </linearGradient>
        <linearGradient id="hc_pant" x1="0" y1="0" x2="1" y2="0.4">
          <stop offset="0%" stopColor="#27354E" />
          <stop offset="60%" stopColor="#1F2A3E" />
          <stop offset="100%" stopColor="#141C2B" />
        </linearGradient>
        <linearGradient id="hc_pant_s" x1="0" y1="0" x2="1" y2="0.4">
          <stop offset="0%" stopColor="#1A2436" />
          <stop offset="100%" stopColor="#111723" />
        </linearGradient>
        <linearGradient id="hc_boot" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#272B33" />
          <stop offset="100%" stopColor="#15171C" />
        </linearGradient>
      </defs>

      <rect width={1920} height={1080} fill="url(#hc_wall)" />
      <rect width={1920} height={1080} fill="url(#hc_vig)" />

      {guides.map((gy, i) => (
        <line
          key={gy}
          x1={80}
          y1={gy}
          x2={1840}
          y2={gy}
          stroke={i === 5 ? 'rgba(21,17,14,0.34)' : 'rgba(21,17,14,0.12)'}
          strokeWidth={i === 5 ? 2 : 1.2}
          strokeDasharray={i === 5 ? undefined : '6 6'}
        />
      ))}

      {cols.map((col) => (
        <g key={col.view}>
          <ProBody x={col.x} y={yBase} scale={sc} view={col.view} />
          <text x={col.x} y={920} textAnchor="middle" fill="#1E2024" fontSize={22} fontWeight={800} letterSpacing={1.0}>
            {col.label}
          </text>
        </g>
      ))}
    </svg>
  );
};
