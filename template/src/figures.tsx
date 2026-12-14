import React from 'react';
import { INK, lw } from './look';
import { C } from './theme';


// Helper: compute 2D segment polygon with outward convex rounded caps (or open start seam)
function taperedSegmentPath(
  ax: number,
  ay: number,
  bx: number,
  by: number,
  wStart: number,
  wEnd: number,
  curveBias = 0,
  openStart = false,
  bulge?: [number, number]
): string {
  const dx = bx - ax;
  const dy = by - ay;
  const len = Math.hypot(dx, dy) || 1;
  const nx = -dy / len;
  const ny = dx / len;
  const mx = (ax + bx) / 2;
  const my = (ay + by) / 2;
  const midW = (wStart + wEnd) / 2 + curveBias;

  const a1x = ax + nx * wStart;
  const a1y = ay + ny * wStart;
  const a2x = ax - nx * wStart;
  const a2y = ay - ny * wStart;

  const b1x = bx + nx * wEnd;
  const b1y = by + ny * wEnd;
  const b2x = bx - nx * wEnd;
  const b2y = by - ny * wEnd;

  const c1x = mx + nx * midW;
  const c1y = my + ny * midW;
  const c2x = mx - nx * midW;
  const c2y = my - ny * midW;

  if (bulge) {
    // muscle belly: cubic edges whose widths peak at 1/3 and 2/3 of the segment
    const wa = wStart + (wEnd - wStart) * 0.33 + bulge[0];
    const wb = wStart + (wEnd - wStart) * 0.67 + bulge[1];
    const pa = [ax + dx * 0.33, ay + dy * 0.33];
    const pb = [ax + dx * 0.67, ay + dy * 0.67];
    const k = 1.12;
    const e1 = `C ${pa[0] + nx * wa * k} ${pa[1] + ny * wa * k} ${pb[0] + nx * wb * k} ${pb[1] + ny * wb * k} ${b1x} ${b1y}`;
    const e2 = `C ${pb[0] - nx * wb * k} ${pb[1] - ny * wb * k} ${pa[0] - nx * wa * k} ${pa[1] - ny * wa * k} ${a2x} ${a2y}`;
    if (openStart) return `M ${a1x} ${a1y} ${e1} A ${wEnd} ${wEnd} 0 0 0 ${b2x} ${b2y} ${e2}`;
    return `M ${a1x} ${a1y} ${e1} A ${wEnd} ${wEnd} 0 0 0 ${b2x} ${b2y} ${e2} A ${wStart} ${wStart} 0 0 0 ${a1x} ${a1y} Z`;
  }
  if (openStart) {
    return `M ${a1x} ${a1y} Q ${c1x} ${c1y} ${b1x} ${b1y} A ${wEnd} ${wEnd} 0 0 0 ${b2x} ${b2y} Q ${c2x} ${c2y} ${a2x} ${a2y}`;
  }
  // Sweep flag 0 bulges outward around B and A cleanly in SVG coordinate space
  return `M ${a1x} ${a1y} Q ${c1x} ${c1y} ${b1x} ${b1y} A ${wEnd} ${wEnd} 0 0 0 ${b2x} ${b2y} Q ${c2x} ${c2y} ${a2x} ${a2y} A ${wStart} ${wStart} 0 0 0 ${a1x} ${a1y} Z`;
}

// 4-point lens flare sparkle
export const Sparkle: React.FC<{ x: number; y: number; s?: number; color?: string; opacity?: number }> = ({
  x,
  y,
  s = 1,
  color = '#ffffff',
  opacity = 1,
}) => (
  <g transform={`translate(${x},${y}) scale(${s})`} opacity={opacity}>
    <path d="M 0 -20 Q 2.2 -3.5 20 0 Q 2.2 3.5 0 20 Q -2.2 3.5 -20 0 Q -2.2 -3.5 0 -20 Z" fill={color} />
    <circle cx={0} cy={0} r={4} fill="#ffffff" />
  </g>
);

// Sculpted hand (2-pass: ink silhouette then seamless fills). Local frame: wrist at (0,0), fingers toward +y,
// thumb on the -x side. Palm flares ~1.3x wider than the wrist, then four separate jointed fingers + thumb.
// Fingers are round-capped strokes: the ink pass draws them fat, the fill pass thinner, which leaves a fine
// dark gap between neighbouring fingers instead of one solid paddle.
type Finger = { x: number; y: number; len: number; ang: number; curl: number; w: number };

const FINGERS: Record<'open' | 'relaxed', Finger[]> = {
  // spread, straight
  open: [
    { x: -6.6, y: 15, len: 13, ang: 14, curl: 4, w: 4.4 },
    { x: -2.2, y: 16, len: 15, ang: 4, curl: 4, w: 4.6 },
    { x: 2.3, y: 16, len: 14, ang: -5, curl: 4, w: 4.5 },
    { x: 6.6, y: 14.5, len: 11, ang: -15, curl: 4, w: 4.1 },
  ],
  // natural rest: slightly curled toward the palm
  relaxed: [
    { x: -6.4, y: 15, len: 11, ang: 4, curl: 22, w: 4.4 },
    { x: -2.1, y: 16, len: 13, ang: 1, curl: 26, w: 4.6 },
    { x: 2.3, y: 16, len: 12, ang: -2, curl: 26, w: 4.5 },
    { x: 6.4, y: 14.5, len: 9.5, ang: -5, curl: 22, w: 4.1 },
  ],
};

// Two-phalanx finger: proximal segment along `ang` (+ang fans toward the thumb side), distal segment
// foreshortened by `curl` (fingers curling toward the palm read shorter) and bent slightly toward the hand centre.
const fingerPath = (fg: Finger) => {
  const r1 = (fg.ang * Math.PI) / 180;
  const l1 = fg.len * 0.56;
  const mx = fg.x - Math.sin(r1) * l1;
  const my = fg.y + Math.cos(r1) * l1;
  const inward = fg.x < 0 ? -1 : 1; // bend distal toward x = 0
  const r2 = ((fg.ang + inward * fg.curl * 0.35) * Math.PI) / 180;
  const l2 = fg.len * 0.44 * (1 - fg.curl / 60);
  const tx = mx - Math.sin(r2) * l2;
  const ty = my + Math.cos(r2) * l2;
  return `M ${fg.x} ${fg.y} L ${mx.toFixed(2)} ${my.toFixed(2)} L ${tx.toFixed(2)} ${ty.toFixed(2)}`;
};

const HandPass: React.FC<{
  x: number;
  y: number;
  angle: number;
  scale?: number;
  skinFill: string;
  shadowFill: string;
  strokeColor?: string;
  pose?: 'open' | 'grip' | 'relaxed';
  pass: 'ink' | 'fill';
}> = ({ x, y, angle, scale = 1, skinFill, shadowFill, strokeColor = INK(), pose = 'relaxed', pass }) => {
  const isInk = pass === 'ink';
  const OUT = lw(2.4); // outline thickness each side (look-weighted)

  // Palm: narrow at the wrist, flaring to the knuckle line at y≈15.
  const palm = 'M -7.6 -3 C -9.6 3 -10.4 9 -9.4 15.5 Q 0 18.5 9.4 15.5 C 10.2 9 9.6 3 7.6 -3 Z';

  if (pose === 'grip') {
    // Closed fist wrapped around a handle that passes through (0, 8) perpendicular to the forearm.
    const fist = 'M -8 -3 C -11.5 3 -12 11 -9.5 17 Q 0 21.5 10.5 17 C 13 12 13 3 9 -3 Z';
    const knuckles = [
      { cx: 10.2, cy: 1.5 },
      { cx: 11.2, cy: 6.8 },
      { cx: 11.0, cy: 12.0 },
      { cx: 9.4, cy: 16.6 },
    ];
    return (
      <g transform={`translate(${x},${y}) rotate(${angle}) scale(${scale})`}>
        <path d={fist} fill={isInk ? strokeColor : skinFill} stroke={isInk ? strokeColor : 'none'} strokeWidth={isInk ? OUT * 2 : 0} strokeLinejoin="round" />
        {knuckles.map((k, i) => (
          <circle key={i} cx={k.cx} cy={k.cy} r={isInk ? 3.4 + OUT : 3.4} fill={isInk ? strokeColor : skinFill} />
        ))}
        {/* thumb wraps over the front of the fist */}
        <path
          d="M -8.5 0 C -11 6 -6 10 1.5 9.5 L 6 8.6"
          fill="none"
          stroke={isInk ? strokeColor : skinFill}
          strokeWidth={isInk ? 5.2 + OUT * 2 : 5.2}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {!isInk && (
          <>
            {/* finger creases + knuckle shading */}
            <path d="M 2 4.2 L 11.5 4.2 M 2.5 9.4 L 12 9.4 M 2.5 14.4 L 11 14.4" stroke={shadowFill} strokeWidth={1.4} strokeLinecap="round" />
            <path d="M -6 14 Q 0 17.5 7 15.5" stroke={shadowFill} strokeWidth={1.2} fill="none" opacity={0.6} />
            <path d="M -3.5 9.5 L 5 8.8" stroke={strokeColor} strokeWidth={lw(1.1)} opacity={0.55} strokeLinecap="round" />
          </>
        )}
      </g>
    );
  }

  const fingers = FINGERS[pose];
  const thumb = pose === 'open' ? 'M -7.4 2 L -14 8.5 L -17.5 14' : 'M -7.4 3 L -11.6 9.5 L -10.6 15.5';
  return (
    <g transform={`translate(${x},${y}) rotate(${angle}) scale(${scale})`}>
      <path d={palm} fill={isInk ? strokeColor : skinFill} stroke={isInk ? strokeColor : 'none'} strokeWidth={isInk ? OUT * 2 : 0} strokeLinejoin="round" />
      {fingers.map((fg, i) => (
        <path
          key={i}
          d={fingerPath(fg)}
          fill="none"
          stroke={isInk ? strokeColor : skinFill}
          strokeWidth={isInk ? fg.w + OUT * 2 : fg.w}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      ))}
      <path
        d={thumb}
        fill="none"
        stroke={isInk ? strokeColor : skinFill}
        strokeWidth={isInk ? 5.4 + OUT * 2 : 5.4}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {!isInk && (
        <>
          {/* palm fill re-covers finger roots so the knuckle line stays seamless */}
          <path d={palm} fill={skinFill} />
          <path d="M -7 14.6 Q 0 17 7.5 14.4" stroke={shadowFill} strokeWidth={1.2} fill="none" opacity={0.65} strokeLinecap="round" />
          <path d="M -6.5 4 Q -3 8 -5 12" stroke={shadowFill} strokeWidth={1.2} fill="none" opacity={0.5} strokeLinecap="round" />
          {fingers.map((fg, i) => (
            <circle key={i} cx={fg.x} cy={fg.y + 1} r={0.9} fill={shadowFill} opacity={0.55} />
          ))}
        </>
      )}
    </g>
  );
};

// Articulated Multi-Segment Arm using 2-Pass Silhouette Merge (Continuous Outer Ink, ZERO Joint Circles)
export const ArticulatedArm: React.FC<{
  sx: number;
  sy: number;
  upperAngle: number;
  forearmAngle: number;
  upperLen?: number;
  forearmLen?: number;
  wShoulder?: number;
  wElbow?: number;
  wWrist?: number;
  sleeveFill: string;
  skinFill: string;
  shadowFill: string;
  strokeColor?: string;
  rimColor?: string;
  handPose?: 'open' | 'grip' | 'relaxed';
  handScale?: number;
  sleeveToElbow?: boolean;
  dimmed?: boolean;
  muscle?: boolean; // sculpted bicep / forearm bellies instead of a plain taper
  forearmFill?: string; // long sleeves: forearm drawn in cloth instead of skin (default skinFill = bare forearm)
  handFill?: string; // gloves: hand drawn in this colour (default skinFill)
}> = ({
  sx,
  sy,
  upperAngle,
  forearmAngle,
  upperLen = 72,
  forearmLen = 68,
  wShoulder = 17,
  wElbow = 13.5,
  wWrist = 8.5,
  sleeveFill,
  skinFill,
  shadowFill,
  strokeColor = INK(),
  rimColor,
  handPose = 'relaxed',
  handScale = 1,
  sleeveToElbow = true,
  dimmed = false,
  muscle = false,
  forearmFill,
  handFill,
}) => {
  const foreFill = forearmFill ?? skinFill;
  const palmFill = handFill ?? skinFill;
  const r1 = (upperAngle * Math.PI) / 180;
  const ex = sx + Math.sin(r1) * upperLen;
  const ey = sy + Math.cos(r1) * upperLen;

  const r2 = (forearmAngle * Math.PI) / 180;
  const wx = ex + Math.sin(r2) * forearmLen;
  const wy = ey + Math.cos(r2) * forearmLen;

  const bU: [number, number] | undefined = muscle ? [wShoulder * 0.24, -wElbow * 0.05] : undefined;
  const bF: [number, number] | undefined = muscle ? [wElbow * 0.22, -wWrist * 0.18] : undefined;
  const upperPath = taperedSegmentPath(sx, sy, ex, ey, wShoulder, wElbow, 2, false, bU);
  const upperOutlinePath = taperedSegmentPath(sx, sy, ex, ey, wShoulder, wElbow, 2, true, bU);
  const forePath = taperedSegmentPath(ex, ey, wx, wy, wElbow * 0.94, wWrist * handScale, 2, false, bF);
  const handK = handScale * Math.max(0.78, wWrist / 8.5);

  return (
    <g opacity={dimmed ? 0.92 : 1}>
      {/* PASS 1: Unified Outer Ink Silhouette (Open shoulder socket + zero internal joint rings!) */}
      <path d={upperOutlinePath} fill="none" stroke={strokeColor} strokeWidth={lw(5)} strokeLinecap="round" strokeLinejoin="round" />
      <path d={forePath} fill={strokeColor} stroke={strokeColor} strokeWidth={lw(5)} strokeLinejoin="round" />
      <circle cx={ex} cy={ey} r={wElbow} fill={strokeColor} />
      <HandPass
        x={wx}
        y={wy}
        angle={-forearmAngle}
        scale={handK}
        skinFill={skinFill}
        shadowFill={shadowFill}
        strokeColor={strokeColor}
        pose={handPose}
        pass="ink"
      />

      {/* PASS 2: Seamless Interior Fills (Clean continuous outer body stroke, zero circle seams) */}
      <path d={forePath} fill={foreFill} stroke="none" />
      <HandPass
        x={wx}
        y={wy}
        angle={-forearmAngle}
        scale={handK}
        skinFill={palmFill}
        shadowFill={shadowFill}
        strokeColor={strokeColor}
        pose={handPose}
        pass="fill"
      />
      <path d={upperPath} fill={sleeveToElbow ? sleeveFill : skinFill} stroke="none" />
      <circle cx={ex} cy={ey} r={wElbow * 0.95} fill={sleeveToElbow ? sleeveFill : skinFill} stroke="none" />

      {/* Subtle Rolled Cuff Arc (Only across front edge, never a closed circle) */}
      {sleeveToElbow ? (
        <path
          d={`M ${ex - Math.cos(r2) * (wElbow - 1)} ${ey + Math.sin(r2) * (wElbow - 1)} Q ${ex} ${ey + 3.5} ${ex + Math.cos(r2) * (wElbow - 1)} ${ey - Math.sin(r2) * (wElbow - 1)}`}
          stroke={strokeColor}
          strokeWidth={lw(1.8)}
          fill="none"
          strokeLinecap="round"
        />
      ) : (
        <path
          d={`M ${ex - Math.cos(r2) * 5} ${ey + Math.sin(r2) * 5} Q ${ex} ${ey + 2} ${ex + Math.cos(r2) * 5} ${ey - Math.sin(r2) * 5}`}
          stroke={shadowFill}
          strokeWidth={1.5}
          fill="none"
          opacity={0.45}
          strokeLinecap="round"
        />
      )}

      {forearmFill && forearmFill !== skinFill && (
        <path
          d={`M ${wx - Math.cos(r2) * wWrist * handScale} ${wy + Math.sin(r2) * wWrist * handScale} L ${wx + Math.cos(r2) * wWrist * handScale} ${wy - Math.sin(r2) * wWrist * handScale}`}
          stroke={strokeColor}
          strokeWidth={lw(1.8)}
          strokeLinecap="round"
        />
      )}

      {/* Rim Highlight */}
      {rimColor && (
        <line x1={sx + 3} y1={sy} x2={ex + 3} y2={ey} stroke={rimColor} strokeWidth={2} opacity={0.45} strokeLinecap="round" />
      )}
    </g>
  );
};

// Articulated Multi-Segment Leg using 2-Pass Silhouette Merge (Continuous Outer Ink, Zero Knee Rings)
export const ArticulatedLeg: React.FC<{
  hx: number;
  hy: number;
  thighAngle: number;
  shinAngle: number;
  thighLen?: number;
  shinLen?: number;
  pantsFill: string;
  pantsShadow: string;
  bootFill: string;
  muscle?: boolean;
  toe?: 1 | -1; // which way the boot points
  greave?: string; // shin-guard cuff colour (follows the shin)
}> = ({
  hx,
  hy,
  thighAngle,
  shinAngle,
  thighLen = 84,
  shinLen = 82,
  pantsFill,
  pantsShadow,
  bootFill,
  muscle = false,
  toe = 1,
  greave,
}) => {
  const r1 = (thighAngle * Math.PI) / 180;
  const kx = hx + Math.sin(r1) * thighLen;
  const ky = hy + Math.cos(r1) * thighLen;

  const r2 = (shinAngle * Math.PI) / 180;
  const ax = kx + Math.sin(r2) * shinLen;
  const ay = ky + Math.cos(r2) * shinLen;

  const thighPath = taperedSegmentPath(hx, hy, kx, ky, 21, 15.5, 2, false, muscle ? [4.5, 1.5] : undefined);
  const shinPath = taperedSegmentPath(kx, ky, ax, ay, 15.5, 10.5, 2.5, false, muscle ? [5.5, -2.5] : undefined);
  const bootPath = 'M -11 -6 L -13 14 C -13 20 22 22 28 16 C 30 10 18 4 11 -6 Z';

  return (
    <g>
      {/* PASS 1: Unified Outer Ink Silhouette */}
      <path d={thighPath} fill={INK()} stroke={INK()} strokeWidth={lw(5)} strokeLinejoin="round" />
      <path d={shinPath} fill={INK()} stroke={INK()} strokeWidth={lw(5)} strokeLinejoin="round" />
      <circle cx={kx} cy={ky} r={15.2} fill={INK()} />
      <g transform={`translate(${ax},${ay}) rotate(${-shinAngle}) scale(${toe},1)`}>
        <path d={bootPath} fill={INK()} stroke={INK()} strokeWidth={lw(5)} strokeLinejoin="round" />
      </g>

      {/* PASS 2: Clean Merged Pants & Seamless Knee */}
      <path d={thighPath} fill={pantsFill} stroke="none" />
      <path d={shinPath} fill={pantsFill} stroke="none" />
      <circle cx={kx} cy={ky} r={15} fill={pantsFill} stroke="none" />
      <path d={`M ${kx - 6} ${ky + 1} Q ${kx} ${ky + 4} ${kx + 6} ${ky + 1}`} stroke={pantsShadow} strokeWidth={2} fill="none" strokeLinecap="round" opacity={0.7} />

      {/* Grounded Sculpted Boot Collar */}
      <g transform={`translate(${ax},${ay}) rotate(${-shinAngle}) scale(${toe},1)`}>
        <path d={bootPath} fill={bootFill} stroke="none" />
        {greave && <rect x={-12.5} y={-30} width={25} height={19} rx={3} fill={greave} stroke={INK()} strokeWidth={lw(2.2)} />}
        <path d="M -11 -6 Q 0 -3 11 -6" stroke={INK()} strokeWidth={lw(2.2)} fill="none" strokeLinecap="round" />
        <path d="M -13 17 L 27 17" stroke="#090706" strokeWidth={4} strokeLinecap="round" />
      </g>
    </g>
  );
};

export function getWristPos(
  sx: number,
  sy: number,
  upperAngle: number,
  forearmAngle: number,
  upperLen = 72,
  forearmLen = 68
) {
  const r1 = (upperAngle * Math.PI) / 180;
  const ex = sx + Math.sin(r1) * upperLen;
  const ey = sy + Math.cos(r1) * upperLen;
  const r2 = (forearmAngle * Math.PI) / 180;
  return {
    wx: ex + Math.sin(r2) * forearmLen,
    wy: ey + Math.cos(r2) * forearmLen,
  };
}
