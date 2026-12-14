import React from 'react';
import { C } from '../../theme';
import { ArticulatedArm, ArticulatedLeg, Sparkle, getWristPos } from '../../figures';

const INK = C.ink;

// High-Fidelity Cel-Shaded Axes (`flipBlade` faces cutting edge forward/right)
export const AxeModel: React.FC<{
  type: 'iron' | 'silver' | 'gold';
  x: number;
  y: number;
  s?: number;
  rot?: number;
  flipBlade?: boolean;
  glow?: boolean;
  smear?: boolean;
}> = ({ type, x, y, s = 1, rot = 0, flipBlade = false, glow = false, smear = false }) => {
  const isGold = type === 'gold';
  const isSilver = type === 'silver';

  return (
    <g transform={`translate(${x},${y}) rotate(${rot}) scale(${flipBlade ? -s : s},${s})`}>
      <defs>
        <linearGradient id="blGoldG" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#fffbeb" />
          <stop offset="25%" stopColor="#fcd34d" />
          <stop offset="65%" stopColor="#d97706" />
          <stop offset="100%" stopColor="#78350f" />
        </linearGradient>
        <linearGradient id="blSilverG" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="40%" stopColor="#cbd5e1" />
          <stop offset="75%" stopColor="#64748b" />
          <stop offset="100%" stopColor="#334155" />
        </linearGradient>
        <linearGradient id="blIronG" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#94a3b8" />
          <stop offset="45%" stopColor="#475569" />
          <stop offset="100%" stopColor="#1e293b" />
        </linearGradient>
        <linearGradient id="blHandleG" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#78533f" />
          <stop offset="50%" stopColor="#4a3022" />
          <stop offset="100%" stopColor="#26160f" />
        </linearGradient>
        <radialGradient id="blGoldAura" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#fbbf24" stopOpacity="0.7" />
          <stop offset="55%" stopColor="#d97706" stopOpacity="0.25" />
          <stop offset="100%" stopColor="transparent" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="blSilverAura" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#e2e8f0" stopOpacity="0.65" />
          <stop offset="55%" stopColor="#38bdf8" stopOpacity="0.22" />
          <stop offset="100%" stopColor="transparent" stopOpacity="0" />
        </radialGradient>
      </defs>

      {glow && (
        <circle cx={0} cy={-110} r={95} fill={isGold ? 'url(#blGoldAura)' : 'url(#blSilverAura)'} />
      )}

      {/* Motion smear arc trailing behind the blade */}
      {smear && (
        <path
          d="M -78 -135 Q -120 -180 -35 -210"
          stroke="rgba(248, 250, 252, 0.5)"
          strokeWidth={16}
          fill="none"
          strokeLinecap="round"
        />
      )}

      <path
        d="M -5 45 C -6 -20 -5 -80 -4 -140 C -4 -148 4 -148 4 -140 C 5 -80 6 -20 5 45 C 5 52 -5 52 -5 45 Z"
        fill="url(#blHandleG)"
        stroke={INK}
        strokeWidth={2.8}
      />
      {[-20, -5, 10, 25].map((gy) => (
        <path key={gy} d={`M -5 ${gy - 4} L 5 ${gy + 4} M -5 ${gy + 4} L 5 ${gy - 4}`} stroke={isGold ? '#fbbf24' : '#141110'} strokeWidth={2} />
      ))}

      {isGold ? (
        <g>
          <path
            d="M 0 -132 C -32 -165 -85 -175 -100 -128 C -88 -82 -38 -95 0 -112 C 38 -95 88 -82 100 -128 C 85 -175 32 -165 0 -132 Z"
            fill="url(#blGoldG)"
            stroke="#5c2d06"
            strokeWidth={3}
          />
          <path d="M -100 -128 C -85 -175 -32 -165 0 -132" fill="none" stroke="#fffbeb" strokeWidth={3.5} strokeLinecap="round" />
          <path d="M 100 -128 C 85 -175 32 -165 0 -132" fill="none" stroke="#fffbeb" strokeWidth={3.5} strokeLinecap="round" />
          <circle cx={0} cy={-122} r={8.5} fill="#38bdf8" stroke="#ffffff" strokeWidth={2} />
          <Sparkle x={-82} y={-152} s={0.85} color="#ffffff" />
          <Sparkle x={82} y={-152} s={0.85} color="#ffffff" />
        </g>
      ) : isSilver ? (
        <g>
          <path
            d="M -4 -138 C -34 -152 -86 -160 -94 -120 C -82 -78 -36 -96 -4 -104 Z"
            fill="url(#blSilverG)"
            stroke="#1e293b"
            strokeWidth={2.8}
          />
          <path d="M -94 -120 C -86 -160 -34 -152 -4 -138" fill="none" stroke="#ffffff" strokeWidth={3.5} strokeLinecap="round" />
          <path d="M 4 -130 L 34 -122 L 4 -114 Z" fill="url(#blSilverG)" stroke="#1e293b" strokeWidth={2.4} />
          <Sparkle x={-75} y={-144} s={0.8} color="#ffffff" />
        </g>
      ) : (
        <g>
          <path
            d="M -4 -136 C -28 -148 -76 -152 -84 -116 C -74 -80 -32 -94 -4 -102 Z"
            fill="url(#blIronG)"
            stroke={INK}
            strokeWidth={2.8}
          />
          <path d="M -84 -116 C -76 -152 -28 -148 -4 -136" fill="none" stroke="#cbd5e1" strokeWidth={3} strokeLinecap="round" />
          <path d="M 4 -130 L 22 -128 L 22 -112 L 4 -110 Z" fill="#334155" stroke={INK} strokeWidth={2.4} />
        </g>
      )}
    </g>
  );
};

export type WoodcutterProps = {
  x: number;
  y: number;
  s?: number;
  flip?: boolean;
  f?: number;
  blink?: boolean;
  gazeX?: number;
  gazeY?: number;
  pupilScale?: number;
  /** 2.5D head yaw turn: -1 (looking screen-left) .. 0 (front) .. +1 (looking screen-right) */
  headTurnX?: number;
  /** 2.5D head pitch turn: -1 (looking up) .. 0 (level) .. +1 (looking down) */
  headTurnY?: number;
  /** 2.5D torso & hip turn: -1 (turned screen-left) .. 0 (front) .. +1 (turned screen-right) */
  bodyTurnX?: number;
  browState?: 'neutral' | 'furrowed' | 'arched' | 'worried';
  mouthState?: 'smile' | 'frown' | 'gasp' | 'neutral' | 'talk';
  tears?: boolean;
  sweatDrop?: boolean;
  pose?: 'chop' | 'reach' | 'despair' | 'pray' | 'awe' | 'joy';
  chopPhase?: number;
  heldAxe?: boolean;
  axeSmear?: boolean;
};

// Born in Lore Style Woodcutter (Heroic ~1:5.8 Proportions, 2.5D Head & Body Turns, Seamless Limbs)
export const WoodcutterRig: React.FC<WoodcutterProps> = ({
  x,
  y,
  s = 1,
  flip = false,
  f = 0,
  blink = false,
  gazeX = 0,
  gazeY = 0,
  pupilScale = 1,
  headTurnX = 0.14,
  headTurnY = 0,
  bodyTurnX = 0.22,
  browState = 'neutral',
  mouthState = 'neutral',
  tears = false,
  sweatDrop = false,
  pose = 'awe',
  chopPhase = 0,
  heldAxe = false,
  axeSmear = false,
}) => {
  const breath = Math.sin(f / 22) * 2.2;
  const headBob = Math.sin(f / 22 - 0.6) * 1.3;

  let backArmUpper = -14;
  let backArmFore = 10;
  let frontArmUpper = 18;
  let frontArmFore = 35;
  let frontHandPose: 'open' | 'grip' | 'relaxed' = 'relaxed';
  let frontHandScale = 1;
  let torsoTilt = 0;
  let headTilt = 0;
  // Default natural stance: back leg slightly left (-6°), front leg slightly right (+10°), ZERO X-crossing!
  let backThigh = -8;
  let backShin = -4;
  let frontThigh = 10;
  let frontShin = 4;

  if (pose === 'chop') {
    if (chopPhase < 0.28) {
      const k = chopPhase / 0.28;
      torsoTilt = -7 * k;
      headTilt = -4 * k;
      frontArmUpper = 25 + 95 * k;
      frontArmFore = 45 + 95 * k;
      backArmUpper = 30 + 90 * k;
      backArmFore = 50 + 85 * k;
    } else if (chopPhase < 0.42) {
      const k = (chopPhase - 0.28) / 0.14;
      torsoTilt = -7 + 19 * k;
      headTilt = -4 + 9 * k;
      frontArmUpper = 120 - 65 * k;
      frontArmFore = 140 - 95 * k;
      backArmUpper = 120 - 68 * k;
      backArmFore = 135 - 92 * k;
    } else if (chopPhase < 0.55) {
      torsoTilt = 12;
      headTilt = 5;
      frontArmUpper = 55;
      frontArmFore = 45;
      backArmUpper = 52;
      backArmFore = 43;
    } else {
      const k = (chopPhase - 0.55) / 0.45;
      torsoTilt = 12 - 12 * k;
      headTilt = 5 - 5 * k;
      frontArmUpper = 55 - 30 * k;
      frontArmFore = 45;
      backArmUpper = 52 - 22 * k;
      backArmFore = 43;
    }
    frontHandPose = 'grip';
    backThigh = -16;
    backShin = -10;
    frontThigh = 18;
    frontShin = 6;
  } else if (pose === 'reach') {
    torsoTilt = 10;
    headTilt = 4;
    backArmUpper = -32;
    backArmFore = -14;
    frontArmUpper = 86;
    frontArmFore = 82;
    frontHandPose = 'open';
    frontHandScale = 1.3;
    backThigh = -14;
    backShin = -8;
    frontThigh = 16;
    frontShin = 6;
  } else if (pose === 'despair') {
    // Kneeling / hunched grief: hands raised beside cheeks/chin so eyes & streaming tears stay 100% unobstructed!
    torsoTilt = 10;
    headTilt = 12;
    backArmUpper = -55;
    backArmFore = -162;
    frontArmUpper = 55;
    frontArmFore = 162;
    frontHandPose = 'open';
    backThigh = -26;
    backShin = 55;
    frontThigh = 28;
    frontShin = -45;
  } else if (pose === 'pray') {
    torsoTilt = 5;
    headTilt = 6;
    backArmUpper = 38;
    backArmFore = 135;
    frontArmUpper = 36;
    frontArmFore = 135;
    frontHandPose = 'open';
  } else if (pose === 'joy') {
    torsoTilt = -3;
    headTilt = -4;
    backArmUpper = -32;
    backArmFore = -68;
    frontArmUpper = 52;
    frontArmFore = 122;
    frontHandPose = 'open';
  } else {
    // 'awe'
    torsoTilt = -3;
    headTilt = -6;
    backArmUpper = -18;
    backArmFore = 10;
    frontArmUpper = 26;
    frontArmFore = 48;
    frontHandPose = 'open';
  }

  // 2.5D Cylindrical Body Turn (bt: -1 facing left .. 0 front .. +1 facing right)
  const bt = Math.max(-1, Math.min(1, bodyTurnX));
  const bodyTheta = bt * 0.85;
  const bodyCos = Math.cos(bodyTheta);
  const bodySin = Math.sin(bodyTheta);
  const torsoScaleW = 0.78 + 0.22 * bodyCos;
  const torsoShiftX = bt * 5;
  const torsoL = -36 * torsoScaleW + torsoShiftX;
  const torsoR = 36 * torsoScaleW + torsoShiftX;
  const shoulderOutL = -49 * torsoScaleW + torsoShiftX;
  const shoulderOutR = 49 * torsoScaleW + torsoShiftX;
  const waistL = -32 * torsoScaleW + torsoShiftX;
  const waistR = 32 * torsoScaleW + torsoShiftX;
  const chestFrontX = 18 * bodySin + torsoShiftX;

  const rightShoulderX = -22 * bodyCos + 12 * bodySin + torsoShiftX;
  const leftShoulderX = 22 * bodyCos + 4 * bodySin + torsoShiftX;
  const shoulderY = -126 + breath;
  const rightHipX = -12 * bodyCos + 3 * bodySin + torsoShiftX * 0.5;
  const leftHipX = 12 * bodyCos + 3 * bodySin + torsoShiftX * 0.5;
  const rightSideFront = bt >= -0.05;

  const shoulderX = rightShoulderX;
  const { wx, wy } = getWristPos(shoulderX, shoulderY, frontArmUpper, frontArmFore, 72, 68);

  // 2.5D Head Yaw (hx: -1 left .. +1 right) & Pitch (hy: -1 up .. +1 down)
  const hx = Math.max(-1, Math.min(1, headTurnX));
  const hy = Math.max(-1, Math.min(1, headTurnY));
  const hCos = Math.cos(hx * 0.8);
  const yawShift = hx * 17;
  const pitchShift = hy * 13;
  const skullL = -42 * (1 - Math.max(0, hx) * 0.24) + hx * 4;
  const skullR = 42 * (1 - Math.max(0, -hx) * 0.24) + hx * 4;
  const chinX = hx * 10;
  const chinY = -12 + pitchShift * 0.4;
  const eyeSpan = 18 * Math.cos(hx * 0.72);
  const leftEyeX = yawShift - eyeSpan + hx * 1.5;
  const rightEyeX = yawShift + eyeSpan + hx * 1.5;
  const leftEyeScaleX = 1 - Math.max(0, hx) * 0.32;
  const rightEyeScaleX = 1 - Math.max(0, -hx) * 0.32;
  const eyeY = -76 + pitchShift;
  const browY = -88 + pitchShift;
  const noseX = yawShift * 1.18;
  const noseTipX = noseX + 3 + hx * 4.5;
  const mouthX = yawShift * 0.96;
  const mouthY = -30 + pitchShift * 0.9;
  const mouthScaleX = Math.max(0.55, Math.cos(hx * 0.65));
  const earYOffset = -pitchShift * 0.45;
  const leftEarVis = Math.max(0.12, 1 - Math.max(0, -hx) * 1.15);
  const rightEarVis = Math.max(0.12, 1 - Math.max(0, hx) * 1.15);

  const gx = gazeX * 3.5;
  const gy = gazeY * 2.5;

  const backArmNode = (
    <g transform={`rotate(${torsoTilt}, 0, 10)`}>
      <ArticulatedArm
        sx={rightSideFront ? leftShoulderX : rightShoulderX}
        sy={shoulderY}
        upperAngle={rightSideFront ? backArmUpper : frontArmUpper}
        forearmAngle={rightSideFront ? backArmFore : frontArmFore}
        sleeveFill={C.wcTunicShadow}
        skinFill={C.wcSkinShadow}
        shadowFill={C.wcSkinDeep}
        handPose={pose === 'chop' ? 'grip' : 'relaxed'}
        dimmed
      />
    </g>
  );

  const frontArmNode = (
    <g transform={`rotate(${torsoTilt}, 0, 10)`}>
      <ArticulatedArm
        sx={rightSideFront ? rightShoulderX : leftShoulderX}
        sy={shoulderY}
        upperAngle={rightSideFront ? frontArmUpper : backArmUpper}
        forearmAngle={rightSideFront ? frontArmFore : backArmFore}
        sleeveFill={C.wcTunicBase}
        skinFill="url(#blWcSkinG)"
        shadowFill={C.wcSkinShadow}
        rimColor={C.rimAmber}
        handPose={rightSideFront ? frontHandPose : pose === 'chop' ? 'grip' : 'relaxed'}
        handScale={rightSideFront ? frontHandScale : 1}
      />
    </g>
  );

  return (
    <g transform={`translate(${x},${y}) scale(${flip ? -s : s},${s})`}>
      <defs>
        <linearGradient id="blWcSkinG" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={C.wcSkinLight} />
          <stop offset="50%" stopColor={C.wcSkinBase} />
          <stop offset="100%" stopColor={C.wcSkinShadow} />
        </linearGradient>
        <radialGradient id="blWcBlush" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor={C.wcBlush} />
          <stop offset="100%" stopColor="transparent" />
        </radialGradient>
        <linearGradient id="blWcHairG" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={C.wcHairLight} />
          <stop offset="45%" stopColor={C.wcHairBase} />
          <stop offset="100%" stopColor={C.wcHairShadow} />
        </linearGradient>
        <linearGradient id="blWcVestG" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={C.wcVestBase} />
          <stop offset="100%" stopColor={C.wcVestShadow} />
        </linearGradient>
        <linearGradient id="blWcIrisG" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#a16207" />
          <stop offset="55%" stopColor="#713f12" />
          <stop offset="100%" stopColor="#291505" />
        </linearGradient>
      </defs>

      {/* 1. GROUND CAST SHADOW */}
      <ellipse cx={0} cy={180} rx={82} ry={16} fill="rgba(5, 10, 15, 0.55)" />

      {/* 2. FAR ARM (Auto Z-Sorted by bodyTurnX) */}
      {backArmNode}

      {/* 3. PELVIS-TRACKED LEGS (Z-Sorted by bodyTurnX, Zero X-Crossing) */}
      <ArticulatedLeg
        hx={rightSideFront ? rightHipX : leftHipX}
        hy={4}
        thighAngle={rightSideFront ? backThigh : frontThigh}
        shinAngle={rightSideFront ? backShin : frontShin}
        pantsFill={C.wcPantsShadow}
        pantsShadow="#090d16"
        bootFill={C.wcBootBase}
      />
      <ArticulatedLeg
        hx={rightSideFront ? leftHipX : rightHipX}
        hy={4}
        thighAngle={rightSideFront ? frontThigh : backThigh}
        shinAngle={rightSideFront ? frontShin : backShin}
        pantsFill={C.wcPantsBase}
        pantsShadow={C.wcPantsShadow}
        bootFill={C.wcBootBase}
      />

      {/* 4. ORGANIC TURNED TORSO + LEATHER VEST */}
      <g transform={`rotate(${torsoTilt}, 0, 10)`}>
        <path
          d={`M ${torsoL} ${-144 + breath} C ${shoulderOutL} ${-134 + breath} ${shoulderOutL} ${-90 + breath} ${torsoL} -30 L ${waistL} 14 C ${chestFrontX * 0.4} 22 ${chestFrontX * 0.6} 22 ${waistR} 14 L ${torsoR + 2} -32 C ${shoulderOutR} -90 ${shoulderOutR} ${-134 + breath} ${torsoR} ${-144 + breath} C ${chestFrontX + 16 * torsoScaleW} ${-152 + breath} ${chestFrontX - 16 * torsoScaleW} ${-152 + breath} ${torsoL} ${-144 + breath} Z`}
          fill={C.wcTunicBase}
          stroke={INK}
          strokeWidth={3}
        />
        {/* Tunic Collar V-Placket tracking 2.5D body turn */}
        <path
          d={`M ${chestFrontX - 8} ${-148 + breath} L ${chestFrontX} ${-116 + breath} L ${chestFrontX + 8} ${-148 + breath}`}
          fill="none"
          stroke={C.wcTunicShadow}
          strokeWidth={2.2}
          strokeLinecap="round"
        />
        {/* Left & Right Vest Panels tracking 2.5D Chest Center */}
        <path
          d={`M ${torsoL} ${-144 + breath} C ${shoulderOutL + 2} ${-130 + breath} ${torsoL - 8} -72 ${waistL - 1} 6 L ${chestFrontX - 7} 6 L ${chestFrontX - 14} ${-92 + breath} L ${chestFrontX - 11} ${-148 + breath} Z`}
          fill="url(#blWcVestG)"
          stroke={INK}
          strokeWidth={2.5}
        />
        <path
          d={`M ${torsoR} ${-144 + breath} C ${shoulderOutR - 2} ${-130 + breath} ${torsoR + 8} -72 ${waistR + 1} 6 L ${chestFrontX + 7} 6 L ${chestFrontX + 14} ${-92 + breath} L ${chestFrontX + 11} ${-148 + breath} Z`}
          fill="url(#blWcVestG)"
          stroke={INK}
          strokeWidth={2.5}
        />
        <path d={`M ${torsoR + 1} ${-132 + breath} C ${shoulderOutR - 3} -84 ${torsoR + 6} -36 ${waistR + 2} 4`} stroke={C.rimAmber} strokeWidth={2.2} fill="none" opacity={0.65} strokeLinecap="round" />
        {/* Belt + Turned Buckle */}
        <path d={`M ${waistL - 2} -4 C ${chestFrontX * 0.4} 2 ${chestFrontX * 0.6} 2 ${waistR + 2} -4 L ${waistR + 1} 12 C ${chestFrontX * 0.6} 18 ${chestFrontX * 0.4} 18 ${waistL - 1} 12 Z`} fill="#1c1512" stroke={INK} strokeWidth={2.4} />
        <rect x={chestFrontX - 9} y={-2} width={18} height={15} rx={3} fill="#d97706" stroke="#451a03" strokeWidth={2} />
      </g>

      {/* 5. 2.5D NECK, TURNING HEAD & 6-LAYER FACE (Yaw headTurnX + Pitch headTurnY) */}
      <g transform={`rotate(${torsoTilt}, 0, 10) translate(${chestFrontX * 0.28}, ${-142 + breath + headBob}) scale(0.76) rotate(${headTilt + hx * 3.5}, 0, 0)`}>
        <path d="M -16 -32 L -19 6 L 19 6 L 16 -32 Z" fill={C.wcSkinShadow} stroke={INK} strokeWidth={2.5} />
        <path d="M -15 -28 Q 0 -10 15 -28 Z" fill={C.wcSkinDeep} opacity={0.65} />

        {/* Back Hair Mass (Fitted cleanly behind skull contour without floating hump) */}
        <path
          d={`M ${skullL - 1} ${-86 + pitchShift * 0.15} C ${skullL - 5} -122 -30 -144 ${hx * 3} -144 C 30 -144 ${skullR + 5} -122 ${skullR + 1} ${-86 + pitchShift * 0.15} Z`}
          fill={C.wcHairShadow}
        />

        {/* Far-side Ear occlusion & Near-side Ear prominence */}
        {hx >= 0 ? (
          <g transform={`translate(${skullR + 1}, ${-73 + earYOffset}) scale(${rightEarVis}, 1)`}>
            <path d="M -2 -15 C 9 -17 9 11 -2 15 Z" fill={C.wcSkinBase} stroke={INK} strokeWidth={2.2} />
          </g>
        ) : (
          <g transform={`translate(${skullL - 1}, ${-73 + earYOffset}) scale(${leftEarVis}, 1)`}>
            <path d="M 2 -15 C -9 -17 -9 11 2 15 Z" fill={C.wcSkinShadow} stroke={INK} strokeWidth={2.2} />
          </g>
        )}

        {/* Contoured 2.5D Jawline */}
        <path
          d={`M ${skullL} ${-92 + pitchShift * 0.2} C ${skullL - 3} ${-50 + pitchShift * 0.3} ${chinX - 26 * hCos} ${-20 + pitchShift * 0.4} ${chinX} ${chinY} C ${chinX + 26 * hCos} ${-20 + pitchShift * 0.4} ${skullR + 3} ${-50 + pitchShift * 0.3} ${skullR} ${-92 + pitchShift * 0.2} C ${skullR - 2} ${-140 - pitchShift * 0.2} ${skullL + 2} ${-140 - pitchShift * 0.2} ${skullL} ${-92 + pitchShift * 0.2} Z`}
          fill="url(#blWcSkinG)"
          stroke={INK}
          strokeWidth={2.8}
        />
        <path d={`M ${skullR - 4} -96 C ${skullR} -56 ${chinX + 22 * hCos} -28 ${chinX + 4} -16`} stroke={C.rimAmber} strokeWidth={2.2} fill="none" opacity={0.55} strokeLinecap="round" />

        {/* Near-side Ear (in front of jaw back-edge when turned) */}
        {hx >= 0 ? (
          <g transform={`translate(${skullL}, ${-73 + earYOffset}) scale(${leftEarVis}, 1)`}>
            <path d="M 0 -15 C -11 -17 -11 11 1 15 Z" fill={C.wcSkinShadow} stroke={INK} strokeWidth={2.2} />
          </g>
        ) : (
          <g transform={`translate(${skullR}, ${-73 + earYOffset}) scale(${rightEarVis}, 1)`}>
            <path d="M 0 -15 C 11 -17 11 11 -1 15 Z" fill={C.wcSkinBase} stroke={INK} strokeWidth={2.2} />
          </g>
        )}

        {/* Warm Blush */}
        <ellipse cx={leftEyeX - 3} cy={-58 + pitchShift} rx={12 * leftEyeScaleX} ry={6.5} fill="url(#blWcBlush)" />
        <ellipse cx={rightEyeX + 3} cy={-58 + pitchShift} rx={12 * rightEyeScaleX} ry={6.5} fill="url(#blWcBlush)" />

        {/* 6-Layer Foreshortened Eyes */}
        {blink ? (
          <g>
            <path d={`M ${leftEyeX - 10 * leftEyeScaleX} ${eyeY + 2} Q ${leftEyeX} ${eyeY + 10} ${leftEyeX + 10 * leftEyeScaleX} ${eyeY + 2}`} stroke={INK} strokeWidth={3.2} fill="none" strokeLinecap="round" />
            <path d={`M ${rightEyeX - 10 * rightEyeScaleX} ${eyeY + 2} Q ${rightEyeX} ${eyeY + 10} ${rightEyeX + 10 * rightEyeScaleX} ${eyeY + 2}`} stroke={INK} strokeWidth={3.2} fill="none" strokeLinecap="round" />
          </g>
        ) : (
          <g>
            {[
              { ex: leftEyeX, sx: leftEyeScaleX },
              { ex: rightEyeX, sx: rightEyeScaleX },
            ].map(({ ex, sx: eyeSx }, idx) => (
              <g key={idx} transform={`translate(${ex}, ${eyeY}) scale(${eyeSx}, 1)`}>
                <path d="M -12 -10 Q 0 -15 12 -10" stroke="rgba(40,20,10,0.4)" strokeWidth={1.5} fill="none" />
                <path d="M -13 0 C -11 -9 11 -9 13 0 C 9 8 -9 8 -13 0 Z" fill="#f8fafc" stroke={INK} strokeWidth={1.8} />
                <path d="M -12 -1 C -9 -8 9 -8 12 -1 L 10 -4 C 6 -8 -6 -8 -10 -4 Z" fill="rgba(148,163,184,0.35)" />
                <circle cx={gx} cy={gy} r={7.2} fill="url(#blWcIrisG)" />
                <circle cx={gx} cy={gy} r={3.6 * pupilScale} fill="#0b090a" />
                <circle cx={gx - 2.4} cy={gy - 2.4} r={2.2} fill="#ffffff" />
                <circle cx={gx + 2.2} cy={gy + 2.2} r={1.1} fill="#ffffff" />
                <path d="M -14 0 C -9 -9 9 -9 14 0" stroke={INK} strokeWidth={3.2} fill="none" strokeLinecap="round" />
              </g>
            ))}
          </g>
        )}

        {/* Foreshortened Brows */}
        {browState === 'worried' || browState === 'furrowed' ? (
          <>
            <path d={`M ${leftEyeX - 11 * leftEyeScaleX} ${browY + 2} C ${leftEyeX - 2} ${browY - 4} ${leftEyeX + 8 * leftEyeScaleX} ${browY} ${leftEyeX + 12 * leftEyeScaleX} ${browY + 6}`} stroke={C.wcHairShadow} strokeWidth={3} fill="none" strokeLinecap="round" />
            <path d={`M ${rightEyeX + 11 * rightEyeScaleX} ${browY + 2} C ${rightEyeX + 2} ${browY - 4} ${rightEyeX - 8 * rightEyeScaleX} ${browY} ${rightEyeX - 12 * rightEyeScaleX} ${browY + 6}`} stroke={C.wcHairShadow} strokeWidth={3} fill="none" strokeLinecap="round" />
          </>
        ) : browState === 'arched' ? (
          <>
            <path d={`M ${leftEyeX - 11 * leftEyeScaleX} ${browY - 2} C ${leftEyeX - 2} ${browY - 11} ${leftEyeX + 8 * leftEyeScaleX} ${browY - 7} ${leftEyeX + 12 * leftEyeScaleX} ${browY - 1}`} stroke={C.wcHairShadow} strokeWidth={3} fill="none" strokeLinecap="round" />
            <path d={`M ${rightEyeX + 11 * rightEyeScaleX} ${browY - 2} C ${rightEyeX + 2} ${browY - 11} ${rightEyeX - 8 * rightEyeScaleX} ${browY - 7} ${rightEyeX - 12 * rightEyeScaleX} ${browY - 1}`} stroke={C.wcHairShadow} strokeWidth={3} fill="none" strokeLinecap="round" />
          </>
        ) : (
          <>
            <path d={`M ${leftEyeX - 11 * leftEyeScaleX} ${browY} C ${leftEyeX - 1} ${browY - 3} ${leftEyeX + 9 * leftEyeScaleX} ${browY + 2} ${leftEyeX + 12 * leftEyeScaleX} ${browY + 4}`} stroke={C.wcHairShadow} strokeWidth={3} fill="none" strokeLinecap="round" />
            <path d={`M ${rightEyeX + 11 * rightEyeScaleX} ${browY} C ${rightEyeX + 1} ${browY - 3} ${rightEyeX - 9 * rightEyeScaleX} ${browY + 2} ${rightEyeX - 12 * rightEyeScaleX} ${browY + 4}`} stroke={C.wcHairShadow} strokeWidth={3} fill="none" strokeLinecap="round" />
          </>
        )}

        {/* 2.5D Protruding Nose Bridge */}
        <path
          d={`M ${noseX} ${-72 + pitchShift * 1.05} L ${noseTipX} ${-54 + pitchShift * 1.05} L ${noseX - hx * 2} ${-50 + pitchShift * 1.05}`}
          stroke={C.wcSkinDeep}
          strokeWidth={2.2}
          fill="none"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx={noseTipX - 1} cy={-55 + pitchShift * 1.05} r={1.8} fill="rgba(255,255,255,0.4)" />

        {/* 2.5D Mouth */}
        <g transform={`translate(${mouthX}, ${mouthY}) scale(${mouthScaleX}, 1)`}>
          {mouthState === 'smile' ? (
            <g>
              <path d="M -13 -3 Q 0 12 13 -3 Z" fill="#881337" stroke={INK} strokeWidth={2} />
              <path d="M -11 -2 Q 0 4 11 -2 Z" fill="#f8fafc" />
            </g>
          ) : mouthState === 'gasp' ? (
            <ellipse cx={0} cy={0} rx={6.5} ry={9.5} fill="#2d0a0a" stroke={INK} strokeWidth={2} />
          ) : mouthState === 'frown' ? (
            <path d="M -12 2 C -4 -6 4 -6 12 2" stroke={INK} strokeWidth={2.6} fill="none" strokeLinecap="round" />
          ) : mouthState === 'talk' ? (
            <ellipse cx={0} cy={0} rx={6 + (f % 4)} ry={4 + (f % 3)} fill="#450a0a" stroke={INK} strokeWidth={1.8} />
          ) : (
            <path d="M -10 -1 Q 0 2 10 -1" stroke={INK} strokeWidth={2.4} fill="none" strokeLinecap="round" />
          )}
        </g>

        {/* Streaming Tears */}
        {tears && (
          <g>
            <path d={`M ${leftEyeX} ${eyeY + 8} C ${leftEyeX - 3} ${eyeY + 22} ${leftEyeX} ${eyeY + 37} ${leftEyeX - 2} ${eyeY + 50 + (f % 18) * 1.4}`} stroke="#7dd3fc" strokeWidth={3} fill="none" strokeLinecap="round" opacity={0.85} />
            <path d={`M ${rightEyeX} ${eyeY + 8} C ${rightEyeX + 3} ${eyeY + 22} ${rightEyeX} ${eyeY + 37} ${rightEyeX + 2} ${eyeY + 50 + (f % 18) * 1.4}`} stroke="#7dd3fc" strokeWidth={3} fill="none" strokeLinecap="round" opacity={0.85} />
            <circle cx={leftEyeX - 2} cy={eyeY + 50 + (f % 18) * 1.4} r={2.8} fill="#e0f2fe" />
            <circle cx={rightEyeX + 2} cy={eyeY + 50 + (f % 18) * 1.4} r={2.8} fill="#e0f2fe" />
          </g>
        )}

        {sweatDrop && (
          <g transform={`translate(${skullR - 8}, -100)`}>
            <path d="M 0 -12 C 6 -4 6 5 0 7 C -6 5 -6 -4 0 -12 Z" fill="#38bdf8" stroke="#f8fafc" strokeWidth={1.5} />
          </g>
        )}

        {/* Fitted Layered Hair Crown + Bangs tracking skull contour smoothly */}
        <g transform={`translate(${hx * 2.5}, ${pitchShift * 0.45})`}>
          <path d={`M ${skullL + 4} -106 C -24 -90 -14 -86 ${yawShift * 0.5 - 6} -96 C ${yawShift * 0.5 + 2} -82 ${yawShift * 0.5 + 14} -89 ${yawShift * 0.5 + 22} -96 C 30 -88 36 -99 ${skullR - 2} -106 Z`} fill="rgba(40,20,10,0.22)" />
          <path
            d={`M ${skullL - 2} -76 C ${skullL - 6} -108 -34 -144 ${hx * 3} -144 C 34 -144 ${skullR + 6} -108 ${skullR + 2} -76 C ${skullR - 2} -95 ${yawShift * 0.6 + 32} -106 ${yawShift * 0.6 + 25} -92 C ${yawShift * 0.6 + 17} -112 ${yawShift * 0.6 + 7} -96 ${yawShift * 0.6} -106 C ${yawShift * 0.6 - 7} -96 ${yawShift * 0.6 - 17} -112 ${yawShift * 0.6 - 25} -92 C ${yawShift * 0.6 - 32} -106 ${skullL + 2} -95 ${skullL - 2} -76 Z`}
            fill="url(#blWcHairG)"
            stroke={INK}
            strokeWidth={2.6}
          />
          <path d={`M ${-22 + yawShift * 0.4} -128 Q ${yawShift * 0.4} -137 ${24 + yawShift * 0.4} -126`} stroke="rgba(255,255,255,0.38)" strokeWidth={3.5} fill="none" strokeLinecap="round" />
          <path d="M 10 -141 C 30 -136 42 -118 44 -96" stroke={C.rimAmber} strokeWidth={2} fill="none" opacity={0.6} strokeLinecap="round" />
        </g>
      </g>

      {/* 6. HELD AXE (Cutting blade flipped rightward toward stump!) */}
      {heldAxe && (
        <g transform={`rotate(${torsoTilt}, 0, 10)`}>
          <AxeModel
            type="iron"
            x={wx}
            y={wy}
            s={0.95}
            flipBlade={true}
            rot={-frontArmFore + 100}
            smear={axeSmear}
          />
        </g>
      )}

      {/* 7. NEAR ARM + SEAMLESS SHOULDER CAP */}
      {frontArmNode}
    </g>
  );
};

// Born in Lore Style River Spirit (2.5D Head & Body Turn, Seamless Limbs, Circlet Parallax)
export const RiverSpiritRig: React.FC<{
  x: number;
  y: number;
  s?: number;
  f?: number;
  holdingAxe?: 'gold' | 'silver' | 'iron' | null;
  smile?: boolean;
  headTurnX?: number;
  headTurnY?: number;
  bodyTurnX?: number;
  gazeX?: number;
  gazeY?: number;
  blink?: boolean;
}> = ({
  x,
  y,
  s = 1,
  f = 0,
  holdingAxe = null,
  smile = true,
  headTurnX = -0.22,
  headTurnY = 0.08,
  bodyTurnX = -0.18,
  gazeX = -0.3,
  gazeY = 0.1,
  blink = false,
}) => {
  const floatY = Math.sin(f / 14) * 7;
  const hairWave = Math.sin(f / 10) * 9;

  const bt = Math.max(-1, Math.min(1, bodyTurnX));
  const bodyCos = Math.cos(bt * 0.75);
  const bodySin = Math.sin(bt * 0.75);
  const torsoW = 0.8 + 0.2 * bodyCos;
  const gownCenterX = 12 * bodySin;
  const rightArmSx = 32 * bodyCos + bt * 6;
  const leftArmSx = -36 * bodyCos + bt * 6;

  const hx = Math.max(-1, Math.min(1, headTurnX));
  const hy = Math.max(-1, Math.min(1, headTurnY));
  const yawShift = hx * 13;
  const pitchShift = hy * 10;
  const eyeSpan = 16.5 * Math.cos(hx * 0.72);
  const leftEyeX = yawShift - eyeSpan + hx;
  const rightEyeX = yawShift + eyeSpan + hx;
  const leftEyeSx = 1 - Math.max(0, hx) * 0.3;
  const rightEyeSx = 1 - Math.max(0, -hx) * 0.3;
  const eyeY = -186 + pitchShift;
  const skullL = -34 * (1 - Math.max(0, hx) * 0.2) + hx * 3;
  const skullR = 34 * (1 - Math.max(0, -hx) * 0.2) + hx * 3;

  const axeHand = getWristPos(leftArmSx, -110, -52, -135, 62, 58);

  return (
    <g transform={`translate(${x},${y + floatY}) scale(${s})`}>
      <defs>
        <radialGradient id="blSpAura" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#67e8f9" stopOpacity="0.65" />
          <stop offset="45%" stopColor="#0d9488" stopOpacity="0.3" />
          <stop offset="100%" stopColor="transparent" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="blSpSkin" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={C.spSkinLight} />
          <stop offset="55%" stopColor={C.spSkinBase} />
          <stop offset="100%" stopColor={C.spSkinShadow} />
        </linearGradient>
        <linearGradient id="blSpHair" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={C.spHairLight} />
          <stop offset="45%" stopColor={C.spHairBase} />
          <stop offset="100%" stopColor={C.spHairShadow} />
        </linearGradient>
        <linearGradient id="blSpDress" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={C.spDressLight} />
          <stop offset="35%" stopColor={C.spDressBase} />
          <stop offset="100%" stopColor={C.spDressShadow} />
        </linearGradient>
      </defs>

      <circle cx={0} cy={-165} r={195} fill="url(#blSpAura)" />

      {/* Back Cascading Hair (Parallax opposite headTurnX) */}
      <g transform={`translate(${-hx * 5}, ${-pitchShift * 0.3})`}>
        <path
          d={`M -38 -212 C -70 -150 ${-68 + hairWave} -45 ${-56 + hairWave} 82 C -26 100 26 100 56 82 C ${68 - hairWave} -45 70 -150 38 -212 Z`}
          fill="url(#blSpHair)"
          stroke="#083344"
          strokeWidth={2.4}
        />
      </g>

      {/* Draped Layered Gown (2.5D bodyTurnX) */}
      <g>
        <path
          d={`M ${-34 * torsoW} -120 C ${-44 * torsoW} -55 ${-52 * torsoW} 25 ${-66 * torsoW} 135 C ${-20 + gownCenterX * 0.4} 146 ${20 + gownCenterX * 0.4} 146 ${66 * torsoW} 135 C ${52 * torsoW} 25 ${44 * torsoW} -55 ${34 * torsoW} -120 C ${gownCenterX + 16} -130 ${gownCenterX - 16} -130 ${-34 * torsoW} -120 Z`}
          fill="url(#blSpDress)"
          stroke="#083344"
          strokeWidth={2.6}
        />
        <path
          d={`M ${-22 * torsoW + gownCenterX * 0.4} -20 C ${-28 * torsoW + gownCenterX * 0.4} 40 ${-36 * torsoW + gownCenterX * 0.4} 90 ${-42 * torsoW + gownCenterX * 0.4} 136 M ${gownCenterX * 0.7} -20 L ${gownCenterX * 0.9} 140 M ${22 * torsoW + gownCenterX * 0.4} -20 C ${28 * torsoW + gownCenterX * 0.4} 40 ${36 * torsoW + gownCenterX * 0.4} 90 ${42 * torsoW + gownCenterX * 0.4} 136`}
          stroke="rgba(8,51,68,0.4)"
          strokeWidth={2.4}
          fill="none"
        />
        <path d={`M ${-28 * torsoW} -44 Q ${gownCenterX} -36 ${28 * torsoW} -44 L ${26 * torsoW} -30 Q ${gownCenterX} -22 ${-26 * torsoW} -30 Z`} fill="#fbbf24" stroke="#78350f" strokeWidth={1.8} />
        <circle cx={gownCenterX} cy={-35} r={5} fill="#38bdf8" stroke="#ffffff" strokeWidth={1.5} />
        <path d={`M ${-36 * torsoW} -110 C ${-46 * torsoW} -40 ${-54 * torsoW} 35 ${-64 * torsoW} 128`} stroke={C.rimCyan} strokeWidth={2.5} fill="none" opacity={0.7} strokeLinecap="round" />
      </g>

      {/* Right Arm */}
      <ArticulatedArm
        sx={rightArmSx}
        sy={-110}
        upperAngle={28}
        forearmAngle={12}
        upperLen={58}
        forearmLen={54}
        wShoulder={13}
        wElbow={10}
        wWrist={7}
        sleeveFill="#14b8a6"
        skinFill="url(#blSpSkin)"
        shadowFill={C.spSkinShadow}
        strokeColor="#083344"
        rimColor={C.rimCyan}
        handPose="open"
        handScale={0.85}
      />

      {/* Neck & Contoured 2.5D Face (Yaw headTurnX + Pitch headTurnY) */}
      <g transform={`translate(${gownCenterX * 0.35}, 0) rotate(${hx * 3}, 0, -134)`}>
        <path d="M -11 -144 L -13 -116 L 13 -116 L 11 -144 Z" fill={C.spSkinShadow} stroke="#083344" strokeWidth={2} />
        <path
          d={`M ${skullL} ${-202 + pitchShift * 0.15} C ${skullL - 3} -168 ${hx * 7 - 22} -142 ${hx * 7} ${-134 + pitchShift * 0.3} C ${hx * 7 + 22} -142 ${skullR + 3} -168 ${skullR} ${-202 + pitchShift * 0.15} C ${skullR - 2} -242 ${skullL + 2} -242 ${skullL} ${-202 + pitchShift * 0.15} Z`}
          fill="url(#blSpSkin)"
          stroke="#083344"
          strokeWidth={2.4}
        />
        <ellipse cx={leftEyeX - 2} cy={-172 + pitchShift} rx={9 * leftEyeSx} ry={5} fill="rgba(244, 114, 182, 0.25)" />
        <ellipse cx={rightEyeX + 2} cy={-172 + pitchShift} rx={9 * rightEyeSx} ry={5} fill="rgba(244, 114, 182, 0.25)" />

        {/* Properly Spaced 6-Layer Foreshortened Eyes */}
        {blink ? (
          <g>
            <path d={`M ${leftEyeX - 8 * leftEyeSx} ${eyeY + 1} Q ${leftEyeX} ${eyeY + 7} ${leftEyeX + 8 * leftEyeSx} ${eyeY + 1}`} stroke="#083344" strokeWidth={2.4} fill="none" strokeLinecap="round" />
            <path d={`M ${rightEyeX - 8 * rightEyeSx} ${eyeY + 1} Q ${rightEyeX} ${eyeY + 7} ${rightEyeX + 8 * rightEyeSx} ${eyeY + 1}`} stroke="#083344" strokeWidth={2.4} fill="none" strokeLinecap="round" />
          </g>
        ) : (
          <g>
            {[
              { ex: leftEyeX, sx: leftEyeSx },
              { ex: rightEyeX, sx: rightEyeSx },
            ].map(({ ex, sx: eyeSx }, idx) => (
              <g key={idx} transform={`translate(${ex}, ${eyeY}) scale(${eyeSx}, 1)`}>
                <path d="M -9 -8 Q 0 -12 9 -8" stroke="rgba(8,51,68,0.35)" strokeWidth={1.3} fill="none" />
                <path d="M -9.5 0 C -7.5 -7 7.5 -7 9.5 0 C 7 6.5 -7 6.5 -9.5 0 Z" fill="#f8fafc" stroke="#083344" strokeWidth={1.5} />
                <circle cx={gazeX * 2.5} cy={gazeY * 2} r={5.4} fill="#06b6d4" />
                <circle cx={gazeX * 2.5} cy={gazeY * 2} r={2.8} fill="#083344" />
                <circle cx={gazeX * 2.5 - 2} cy={gazeY * 2 - 1.8} r={1.8} fill="#ffffff" />
                <circle cx={gazeX * 2.5 + 1.4} cy={gazeY * 2 + 1.6} r={0.9} fill="#ffffff" />
                <path d="M -10.5 0 C -7 -7 7 -7 10.5 0" stroke="#083344" strokeWidth={2.4} fill="none" strokeLinecap="round" />
              </g>
            ))}
          </g>
        )}

        {/* Graceful Brows & 2.5D Nose */}
        <path
          d={`M ${leftEyeX - 8 * leftEyeSx} ${-197 + pitchShift} Q ${leftEyeX} ${-201 + pitchShift} ${leftEyeX + 8 * leftEyeScaleFix(leftEyeSx)} ${-197 + pitchShift} M ${rightEyeX - 8 * rightEyeSx} ${-197 + pitchShift} Q ${rightEyeX} ${-201 + pitchShift} ${rightEyeX + 8 * rightEyeSx} ${-197 + pitchShift}`}
          stroke="#0e7490"
          strokeWidth={2}
          fill="none"
          strokeLinecap="round"
        />
        <path d={`M ${yawShift * 1.15} ${-180 + pitchShift} L ${yawShift * 1.15 + 1.5 + hx * 3} ${-168 + pitchShift} L ${yawShift * 1.15 - 1} ${-165 + pitchShift}`} stroke={C.spSkinShadow} strokeWidth={1.8} fill="none" strokeLinecap="round" />

        <g transform={`translate(${yawShift * 0.92}, ${-152 + pitchShift * 0.9}) scale(${Math.max(0.6, Math.cos(hx * 0.6))}, 1)`}>
          {smile ? (
            <path d="M -9 0 Q 0 8 9 0" stroke="#be185d" strokeWidth={2.3} fill="none" strokeLinecap="round" />
          ) : (
            <path d="M -7 0 L 7 0" stroke="#be185d" strokeWidth={2} strokeLinecap="round" />
          )}
        </g>

        {/* Front Hair Fringe + Golden Circlet with 2.5D Parallax */}
        <g transform={`translate(${yawShift * 0.48}, ${pitchShift * 0.55}) scale(${1 - Math.abs(hx) * 0.14}, 1)`}>
          <path
            d="M -36 -204 C -40 -238 -22 -256 0 -256 C 22 -256 40 -238 36 -204 C 28 -220 20 -216 14 -228 C 6 -212 -6 -212 -14 -228 C -20 -216 -28 -220 -36 -204 Z"
            fill="url(#blSpHair)"
            stroke="#083344"
            strokeWidth={2.2}
          />
          <path d="M -18 -238 Q 0 -248 18 -238" stroke="rgba(255,255,255,0.45)" strokeWidth={3} fill="none" strokeLinecap="round" />
          <path d="M -26 -222 L -14 -232 L 0 -246 L 14 -232 L 26 -222 Q 0 -228 -26 -222 Z" fill="#fbbf24" stroke="#78350f" strokeWidth={1.8} />
          <circle cx={0} cy={-233} r={4.5} fill="#38bdf8" stroke="#ffffff" strokeWidth={1.4} />
        </g>
      </g>

      {/* Held Axe Angled Cleanly Clear of Her Face */}
      {holdingAxe && (
        <AxeModel
          type={holdingAxe}
          x={axeHand.wx}
          y={axeHand.wy}
          s={0.86}
          rot={-28 + Math.sin(f / 12) * 5}
          glow={holdingAxe === 'gold' || holdingAxe === 'silver'}
        />
      )}

      {/* Left Arm */}
      <ArticulatedArm
        sx={leftArmSx}
        sy={-110}
        upperAngle={-52}
        forearmAngle={-135}
        upperLen={62}
        forearmLen={58}
        wShoulder={13}
        wElbow={10}
        wWrist={7}
        sleeveFill="#14b8a6"
        skinFill="url(#blSpSkin)"
        shadowFill={C.spSkinShadow}
        strokeColor="#083344"
        rimColor={C.rimCyan}
        handPose={holdingAxe ? 'grip' : 'open'}
        handScale={0.85}
      />
    </g>
  );
};

function leftEyeScaleFix(sx: number) {
  return sx;
}
