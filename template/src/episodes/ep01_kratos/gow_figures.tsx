import React from 'react';
import { INK, lw, SoftShadow } from '../../look';
import type { Joints } from '../../action';
import { ArticulatedArm, ArticulatedLeg, Sparkle } from '../../figures';
import { C } from '../../theme';


export type GowWeapon =
  | 'none'
  | 'blades_of_chaos'
  | 'leviathan_axe'
  | 'blade_of_olympus'
  | 'draupnir_spear'
  | 'mjolnir'
  | 'talon_bow'
  | 'spartan_spear'
  | 'gungnir'
  | 'flame_sword'
  | 'practice_stick'
  | 'warhammer'
  | 'colossal_blade';
export type GowPose = 'idle' | 'rage' | 'swing' | 'slash' | 'stab' | 'punch' | 'hit' | 'kneel' | 'stride' | 'sit' | 'pray' | 'surrender';
export type BrowState = 'neutral' | 'furrowed' | 'worried' | 'arched';
export type MouthState = 'stoic' | 'gasp' | 'frown' | 'smile' | 'snarl' | 'talk';
/** Universal acting hook (template/src/acting.tsx): when given, the rig draws it instead of its own eyes / brows /
 *  mouth; canon head, skin, scars, tattoos and beard are still drawn here. */
import type { FaceRenderHook } from '../../acting';
export type { FaceRenderHook };

export const WeaponModel: React.FC<{
  type: Exclude<GowWeapon, 'none'>;
  x?: number;
  y?: number;
  s?: number;
  rot?: number;
  glow?: boolean;
}> = ({ type, x = 0, y = 0, s = 1, rot = 0, glow = true }) => {
  return (
    <g transform={`translate(${x},${y}) rotate(${rot}) scale(${s})`}>
      <defs>
        <linearGradient id="gwMagma" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#fef08a" />
          <stop offset="40%" stopColor="#f97316" />
          <stop offset="100%" stopColor="#9a3412" />
        </linearGradient>
        <linearGradient id="gwFrost" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#f0f9ff" />
          <stop offset="45%" stopColor="#7dd3fc" />
          <stop offset="100%" stopColor="#0284c7" />
        </linearGradient>
        <linearGradient id="gwOlympus" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#e0f2fe" />
          <stop offset="50%" stopColor="#38bdf8" />
          <stop offset="100%" stopColor="#0369a1" />
        </linearGradient>
        <linearGradient id="gwGold" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#fef3c7" />
          <stop offset="55%" stopColor="#d4af37" />
          <stop offset="100%" stopColor="#78350f" />
        </linearGradient>
      </defs>

      {type === 'blades_of_chaos' && (
        <g>
          <path d="M 0 18 Q -12 42 -6 66" stroke="#475569" strokeWidth={5} strokeDasharray="6 4" fill="none" />
          <path
            d="M -6 14 L -8 -18 C -22 -48 -28 -88 -10 -124 C 4 -98 14 -68 12 -32 L 8 14 Z"
            fill="#334155"
            stroke={INK()}
            strokeWidth={lw(2.8)}
            strokeLinejoin="round"
          />
          <path
            d="M -4 -14 C -15 -44 -18 -78 -8 -110 C 0 -86 6 -58 5 -26 Z"
            fill="url(#gwMagma)"
            opacity={glow ? 0.95 : 0.45}
          />
          <ellipse cx={0} cy={12} rx={12} ry={8} fill="#78350f" stroke={INK()} strokeWidth={lw(2.2)} />
          {glow && <Sparkle x={-8} y={-95} s={0.55} color="#fed7aa" />}
        </g>
      )}

      {type === 'leviathan_axe' && (
        <g>
          {/* Curved S-shaped Ash-Wood Haft */}
          <path
            d="M -7 48 C -11 10 -3 -46 -3 -146 C -3 -154 6 -154 6 -146 C 6 -46 0 10 4 48 Z"
            fill="#4a3022"
            stroke={INK()}
            strokeWidth={lw(2.8)}
          />
          {/* Leather Grip Wraps */}
          {[-12, 2, 16, 30].map((gy, idx) => (
            <path key={idx} d={`M -7 ${gy} L 4 ${gy + 6} M -7 ${gy + 6} L 4 ${gy}`} stroke="#1c1410" strokeWidth={2.2} />
          ))}
          {/* Ornate Golden Nordic Pommel */}
          <path d="M -9 46 L 6 46 L 9 62 L -2 70 L -11 62 Z" fill="url(#gwGold)" stroke={INK()} strokeWidth={lw(2.4)} />
          <circle cx={-1} cy={56} r={3} fill="#38bdf8" />

          {/* Heavy Forged-Steel Bearded Axe Head (Skeggøx) */}
          <path
            d="M -14 -128 L -18 -112 L 4 -100 C 26 -96 42 -84 52 -66 C 62 -56 80 -54 92 -66 C 106 -96 108 -134 94 -168 C 72 -152 44 -144 4 -142 L -12 -140 Z"
            fill="#334155"
            stroke={INK()}
            strokeWidth={lw(2.8)}
            strokeLinejoin="round"
          />
          {/* Razor-Sharp Frost Cutting Edge */}
          <path
            d="M 94 -168 C 108 -134 106 -96 92 -66"
            fill="none"
            stroke="url(#gwFrost)"
            strokeWidth={4.8}
            strokeLinecap="round"
          />
          {/* Ornate Gold Collar & Cheek Filigree */}
          <path d="M -10 -138 L 10 -140 L 12 -102 L -8 -104 Z" fill="url(#gwGold)" stroke={INK()} strokeWidth={lw(2.2)} />
          <path d="M 14 -126 Q 34 -122 46 -130" stroke="#d4af37" strokeWidth={2.4} fill="none" />
          {/* Glowing Cyan Norse Runes */}
          <path
            d="M 48 -124 L 48 -102 M 48 -118 L 60 -126 M 48 -112 L 58 -118 M 66 -120 L 76 -108 M 76 -120 L 66 -108 M 82 -118 L 82 -96"
            stroke="#7dd3fc"
            strokeWidth={2.4}
            strokeLinecap="round"
            opacity={glow ? 0.95 : 0.4}
          />
          {glow && <Sparkle x={94} y={-156} s={0.6} color="#e0f2fe" />}
        </g>
      )}

      {type === 'blade_of_olympus' && (
        <g>
          <rect x={-4} y={6} width={8} height={36} rx={3} fill="url(#gwGold)" stroke={INK()} strokeWidth={lw(2.2)} />
          <path d="M -22 6 L 22 6 L 14 -6 L -14 -6 Z" fill="url(#gwGold)" stroke={INK()} strokeWidth={lw(2.4)} />
          <path d="M -11 -6 L -9 -148 L 0 -174 L 9 -148 L 11 -6 Z" fill="url(#gwOlympus)" stroke="#0c4a6e" strokeWidth={2.6} />
          <line x1={0} y1={-10} x2={0} y2={-154} stroke="#f0f9ff" strokeWidth={2.5} />
          {glow && <Sparkle x={0} y={-166} s={0.75} color="#bae6fd" />}
        </g>
      )}

      {type === 'draupnir_spear' && (
        <g>
          <rect x={-3.5} y={-130} width={7} height={210} rx={3} fill="#78350f" stroke={INK()} strokeWidth={lw(2.2)} />
          <circle cx={0} cy={-95} r={7} fill="none" stroke="#fbbf24" strokeWidth={3.2} />
          <path d="M -11 -128 L 0 -186 L 11 -128 L 0 -118 Z" fill="#dc2626" stroke={INK()} strokeWidth={lw(2.4)} />
          <path d="M -4 -130 L 0 -176 L 4 -130 Z" fill="#fef3c7" opacity={0.75} />
          {glow && <Sparkle x={0} y={-182} s={0.6} color="#fde68a" />}
        </g>
      )}

      {type === 'mjolnir' && (
        <g>
          <rect x={-4} y={-68} width={8} height={95} rx={3} fill="#452b1f" stroke={INK()} strokeWidth={lw(2.4)} />
          <path d="M -38 -118 L 38 -118 L 44 -74 L -44 -74 Z" fill="#64748b" stroke={INK()} strokeWidth={lw(2.8)} strokeLinejoin="round" />
          <path d="M -28 -104 L -12 -88 L -20 -88 L -6 -76 M 18 -106 L 8 -90 L 20 -90 L 10 -78" stroke="#60a5fa" strokeWidth={2.4} fill="none" />
          {glow && <Sparkle x={-34} y={-114} s={0.65} color="#93c5fd" />}
        </g>
      )}

      {type === 'talon_bow' && (
        <g>
          <path d="M -6 -85 C 24 -48 24 48 -6 85" fill="none" stroke="#78350f" strokeWidth={6} strokeLinecap="round" />
          <path d="M -6 -85 L -6 85" stroke="#e2e8f0" strokeWidth={1.6} />
        </g>
      )}

      {type === 'flame_sword' && (
        <g>
          <rect x={-5} y={4} width={10} height={44} rx={3} fill="#451a03" stroke={INK()} strokeWidth={lw(2.2)} />
          <path d="M -30 6 L 30 6 L 22 -8 L -22 -8 Z" fill="#78350f" stroke={INK()} strokeWidth={lw(2.4)} />
          <path d="M -20 -8 C -34 -80 -18 -170 0 -250 C 18 -170 34 -80 20 -8 Z" fill="url(#gwMagma)" stroke="#7c2d12" strokeWidth={2.6} />
          <path d="M 0 -20 L 0 -228" stroke="#fffbeb" strokeWidth={3} opacity={0.8} />
          {glow && <Sparkle x={0} y={-236} s={0.9} color="#fed7aa" />}
        </g>
      )}
      {type === 'practice_stick' && (
        <g>
          <rect x={-4} y={-146} width={8} height={170} rx={3.5} fill="#a8794a" stroke={INK()} strokeWidth={lw(2)} />
          <path d="M -4 -100 l 8 4 M -4 -40 l 8 4" stroke="#6b4a2b" strokeWidth={1.6} />
        </g>
      )}
      {type === 'warhammer' && (
        <g>
          <rect x={-5} y={-130} width={10} height={170} rx={3} fill="#4a3322" stroke={INK()} strokeWidth={lw(2.4)} />
          <path d="M -34 -150 L 34 -150 L 38 -104 L -38 -104 Z" fill="#6b7280" stroke={INK()} strokeWidth={lw(2.8)} strokeLinejoin="round" />
          <path d="M -26 -142 L 26 -142" stroke="#d1d5db" strokeWidth={3} opacity={0.7} />
          <rect x={-8} y={-108} width={16} height={10} fill="#374151" stroke={INK()} strokeWidth={lw(1.8)} />
        </g>
      )}
      {type === 'colossal_blade' && (
        <g>
          <rect x={-6} y={6} width={12} height={46} rx={3} fill="url(#gwGold)" stroke={INK()} strokeWidth={lw(2.2)} />
          <path d="M -34 6 L 34 6 L 24 -10 L -24 -10 Z" fill="url(#gwGold)" stroke={INK()} strokeWidth={lw(2.4)} />
          <path d="M -26 -10 L -30 -230 L 0 -276 L 30 -230 L 26 -10 Z" fill="#9ca3af" stroke={INK()} strokeWidth={lw(2.8)} strokeLinejoin="round" />
          <path d="M 0 -14 L 0 -262" stroke="#e5e7eb" strokeWidth={4} />
          <path d="M -16 -60 l 12 -10 M 8 -120 l 12 -8 M -12 -180 l 10 -8" stroke="#6b7280" strokeWidth={2} />
        </g>
      )}
      {type === 'gungnir' && (
        <g>
          <rect x={-3.5} y={-150} width={7} height={250} rx={3} fill="#1f2937" stroke={INK()} strokeWidth={lw(2.2)} />
          <path d="M -3.5 -120 L 3.5 -112 M -3.5 -100 L 3.5 -92 M -3.5 -80 L 3.5 -72" stroke="#d4af37" strokeWidth={2} />
          <path d="M -11 -148 Q -12 -178 0 -206 Q 12 -178 11 -148 Z" fill="#94a3b8" stroke={INK()} strokeWidth={lw(2.2)} />
          <path d="M 0 -196 L 0 -154 M -4 -176 L 4 -170 M -4 -164 L 4 -158" stroke="#fbbf24" strokeWidth={1.8} />
          <rect x={-8} y={-152} width={16} height={7} rx={2} fill="#d4af37" stroke={INK()} strokeWidth={lw(1.8)} />
        </g>
      )}
      {type === 'spartan_spear' && (
        <g>
          <rect x={-3.5} y={-145} width={7} height={240} rx={3} fill="#5c3a21" stroke={INK()} strokeWidth={lw(2.2)} />
          <path d="M -9 -144 L 0 -192 L 9 -144 Z" fill="#cbd5e1" stroke={INK()} strokeWidth={lw(2.2)} />
        </g>
      )}
    </g>
  );
};

// Fierce Sculpted 6-Layer Almond Eyes (intense, narrower Spartan proportion)
const GowEyes: React.FC<{
  leftEyeX: number;
  rightEyeX: number;
  eyeY: number;
  leftScaleX: number;
  rightScaleX: number;
  gazeX: number;
  gazeY: number;
  irisTop: string;
  irisBot: string;
  pupilScale?: number;
  f: number;
  browState?: BrowState;
  glow?: boolean;
  rightEyepatch?: boolean;
}> = ({
  leftEyeX,
  rightEyeX,
  eyeY,
  leftScaleX,
  rightScaleX,
  gazeX,
  gazeY,
  irisTop,
  irisBot,
  pupilScale = 1,
  f,
  browState = 'neutral',
  glow = false,
  rightEyepatch = false,
}) => {
  const blinkPhase = f % 108;
  const isBlink = blinkPhase >= 104;
  const gid = `iris_${irisTop.replace('#', '')}`;

  const browOffset = browState === 'furrowed' ? 3 : browState === 'worried' ? -2 : browState === 'arched' ? -5 : 0;
  const browTilt = browState === 'furrowed' ? 5 : browState === 'worried' ? -4 : browState === 'arched' ? -1.5 : 1;

  const drawSingleEye = (cx: number, sx: number, isRightSideOnScreenLeft: boolean) => {
    if (isRightSideOnScreenLeft && rightEyepatch) {
      return (
        <g transform={`translate(${cx},${eyeY}) scale(${sx},1)`}>
          <path d="M -12 -8 Q 0 -11 12 -6 L 10 8 Q 0 12 -10 8 Z" fill="#1e293b" stroke={INK()} strokeWidth={lw(2.4)} />
          <path d="M -10 -6 L 22 -20 M -9 3 L -24 -10" stroke="#0f172a" strokeWidth={2.6} />
        </g>
      );
    }
    if (isBlink) {
      return (
        <g transform={`translate(${cx},${eyeY}) scale(${sx},1)`}>
          <path d="M -9 1 Q 0 4 9 1" stroke={INK()} strokeWidth={lw(2.8)} fill="none" strokeLinecap="round" />
        </g>
      );
    }
    return (
      <g transform={`translate(${cx},${eyeY}) scale(${sx},1)`}>
        <defs>
          <linearGradient id={gid} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={irisTop} />
            <stop offset="100%" stopColor={irisBot} />
          </linearGradient>
        </defs>
        {/* Brow cast shadow */}
        <path d="M -10 -1 Q 0 -7 10 -1 Q 0 5.5 -10 -1 Z" fill={glow ? irisTop : '#f8fafc'} stroke={INK()} strokeWidth={lw(1.8)} />
        <circle cx={gazeX} cy={gazeY} r={4.1} fill={glow ? '#ffffff' : `url(#${gid})`} />
        {!glow && <circle cx={gazeX} cy={gazeY} r={2.0 * pupilScale} fill="#0b090a" />}
        <circle cx={gazeX - 1.4} cy={gazeY - 1.5} r={1.3} fill="#ffffff" />
        <circle cx={gazeX + 1.4} cy={gazeY + 1.2} r={0.7} fill="#ffffff" opacity={0.85} />
        <path d="M -11 -1 Q 0 -7.5 11 -1" stroke={INK()} strokeWidth={lw(3)} fill="none" strokeLinecap="round" />
      </g>
    );
  };

  return (
    <g>
      {drawSingleEye(leftEyeX, leftScaleX, true)}
      {drawSingleEye(rightEyeX, rightScaleX, false)}
      <path
        d={`M ${leftEyeX - 11 * leftScaleX} ${eyeY - 9 + browOffset - browTilt} Q ${leftEyeX} ${eyeY - 12 + browOffset} ${leftEyeX + 10 * leftScaleX} ${eyeY - 9 + browOffset + browTilt}`}
        stroke={INK()}
        strokeWidth={lw(4.2)}
        fill="none"
        strokeLinecap="round"
      />
      <path
        d={`M ${rightEyeX - 10 * rightScaleX} ${eyeY - 9 + browOffset + browTilt} Q ${rightEyeX} ${eyeY - 12 + browOffset} ${rightEyeX + 11 * rightScaleX} ${eyeY - 9 + browOffset - browTilt}`}
        stroke={INK()}
        strokeWidth={lw(4.2)}
        fill="none"
        strokeLinecap="round"
      />
    </g>
  );
};

const GowMouth: React.FC<{ x: number; y: number; state: MouthState; f: number; scaleX?: number }> = ({
  x,
  y,
  state,
  f,
  scaleX = 1,
}) => {
  const talkOpen = state === 'talk' ? 3 + Math.abs(Math.sin(f * 0.45)) * 5 : 0;
  return (
    <g transform={`translate(${x},${y}) scale(${scaleX},1)`}>
      {state === 'stoic' && <path d="M -8 0 Q 0 1.5 8 0" stroke={INK()} strokeWidth={lw(2.4)} fill="none" strokeLinecap="round" />}
      {state === 'frown' && <path d="M -8 3 Q 0 -3 8 3" stroke={INK()} strokeWidth={lw(2.5)} fill="none" strokeLinecap="round" />}
      {state === 'smile' && <path d="M -9 -1 Q 0 6 9 -1" stroke={INK()} strokeWidth={lw(2.4)} fill="none" strokeLinecap="round" />}
      {(state === 'gasp' || state === 'snarl') && (
        <path
          d={state === 'snarl' ? 'M -10 -2 Q 0 -5 10 -2 L 8 5 Q 0 2 -8 5 Z' : 'M -7 -3 Q 0 -5 7 -3 L 6 6 Q 0 9 -6 6 Z'}
          fill="#2b0909"
          stroke={INK()}
          strokeWidth={lw(2)}
        />
      )}
      {state === 'talk' && <ellipse cx={0} cy={1} rx={7} ry={talkOpen} fill="#2b0909" stroke={INK()} strokeWidth={lw(2)} />}
    </g>
  );
};

/**
 * CANONICAL KRATOS RIG (`baby` | `youth` | `captain` | `greek` | `norse`)
 * Volumetric 3-value cel+gradient shading, sculpted deltoid caps,
 * full-width studded Spartan pteruges skirt, Λ-buckle belt, golden shin greaves,
 * jaw-wrapping Spartan beard, and side-accurate R-eye scar / L-eye crimson tattoo.
 */
export const KratosRig: React.FC<{
  x: number;
  y: number;
  era: 'baby' | 'youth' | 'captain' | 'greek' | 'norse';
  s?: number;
  f?: number;
  pose?: GowPose;
  headTurnX?: number;
  headTurnY?: number;
  bodyTurnX?: number;
  browState?: BrowState;
  mouthState?: MouthState;
  heldWeapon?: GowWeapon;
  gazeX?: number;
  gazeY?: number;
  hasAbdominalScar?: boolean;
  dimmed?: boolean;
  shield?: boolean; // Spartan aspis (captain) / Guardian Shield (norse) on the left forearm
  // 0 = Agoge boy … 1 = grown Spartan captain. Blends proportions continuously (head size, limb length,
  // shoulders, height) and swaps boy tunic -> captain kit at 0.5. Use with era 'youth' or 'captain'.
  age?: number;
  // story-state overrides (default: marks appear from the captain era on). The boy gets the RIGHT-eye scar
  // after Ares' backhand and the LEFT-eye/arm tattoo after the brazier (Section 01).
  scar?: boolean;
  tattoo?: boolean;
  // ── acting ──
  facing?: 1 | -1; // acting direction: mirrors preset poses, defaults head/body turn toward it
  joints?: Joints; // facing-resolved joint angles from the action engine (overrides presets)
  tilt?: number; // rotate the whole body about the feet (falls)
  lift?: number; // raise the body off the ground (jumps, knock-backs), rig units
  sway?: number; // cape lag in px (+ = hem pushed toward +x)
  weaponSide?: 'r' | 'l';
  faceRender?: FaceRenderHook;
}> = ({
  x,
  y,
  era,
  s,
  f = 0,
  pose = 'idle',
  headTurnX,
  headTurnY = 0,
  bodyTurnX,
  browState = 'furrowed',
  mouthState = 'stoic',
  heldWeapon = 'none',
  gazeX = 0,
  gazeY = 0,
  hasAbdominalScar = era === 'greek' || era === 'norse',
  dimmed = false,
  shield,
  age,
  scar,
  tattoo,
  facing,
  joints,
  tilt = 0,
  lift = 0,
  sway = 0,
  weaponSide,
  faceRender,
}) => {
  if (era === 'baby') {
    const scale = s ?? 1.0;
    const bob = Math.sin(f / 18) * 1.5;
    return (
      <g transform={`translate(${x},${y}) scale(${scale})`}>
        <ellipse cx={0} cy={78} rx={115} ry={24} fill="#7f1d1d" stroke={INK()} strokeWidth={lw(3)} />
        <ellipse cx={0} cy={76} rx={94} ry={17} fill="none" stroke="#fef3c7" strokeWidth={2.5} strokeDasharray="8 6" />
        <g transform={`translate(0,${bob})`}>
          <path d="M -38 22 Q 0 10 38 22 L 42 52 L -42 52 Z" fill="#991b1b" stroke={INK()} strokeWidth={lw(2.5)} />
          <ellipse cx={-34} cy={-10} rx={7} ry={10} fill={C.kratosOliveBase} stroke={INK()} strokeWidth={lw(2.5)} />
          <ellipse cx={34} cy={-10} rx={7} ry={10} fill={C.kratosOliveBase} stroke={INK()} strokeWidth={lw(2.5)} />
          <circle cx={0} cy={-14} r={34} fill={C.kratosOliveBase} stroke={INK()} strokeWidth={lw(3)} />
          <ellipse cx={-18} cy={-2} rx={9} ry={5} fill="rgba(239,68,68,0.22)" />
          <ellipse cx={18} cy={-2} rx={9} ry={5} fill="rgba(239,68,68,0.22)" />
          <GowEyes leftEyeX={-13} rightEyeX={13} eyeY={-14} leftScaleX={1} rightScaleX={1} gazeX={gazeX} gazeY={gazeY} irisTop="#451a03" irisBot="#1c1917" f={f} browState="furrowed" />
          <GowMouth x={0} y={4} state="frown" f={f} />
        </g>
        <path d="M -68 24 Q 0 38 68 24 C 62 72 34 86 0 86 C -34 86 -62 72 -68 24 Z" fill="#d97706" stroke={INK()} strokeWidth={lw(3)} />
        <path d="M -64 42 Q 0 54 64 42 M -54 60 Q 0 70 54 60 M -26 30 L -20 82 M 0 32 L 0 85 M 26 30 L 20 82" stroke="#92400e" strokeWidth={2} fill="none" />
      </g>
    );
  }

  const growing = age !== undefined && (era === 'youth' || era === 'captain');
  const ageT = growing ? Math.max(0, Math.min(1, age as number)) : era === 'youth' ? 0 : 1;
  const look: typeof era = growing ? (ageT >= 0.5 ? 'captain' : 'youth') : era;
  const heightScale =
    s ?? (growing ? 0.68 + (1.08 - 0.68) * ageT : era === 'youth' ? 0.68 : era === 'captain' ? 1.08 : era === 'greek' ? 1.18 : 1.2);
  const breathe = Math.sin(f / 22) * 2.2;
  const headBob = Math.sin(f / 22 - 0.6) * 1.2;

  const isOlive = look === 'youth' || look === 'captain';
  const skinBase = isOlive ? C.kratosOliveBase : C.kratosAshBase;
  const skinLight = isOlive ? C.kratosOliveLight : C.kratosAshLight;
  const skinShadow = isOlive ? C.kratosOliveShadow : C.kratosAshShadow;

  const f1: 0 | 1 | -1 = facing ?? 0;
  const hx = Math.max(-1, Math.min(1, headTurnX ?? f1 * 0.38));
  const hy = Math.max(-1, Math.min(1, headTurnY));
  const bx = Math.max(-1, Math.min(1, bodyTurnX ?? f1 * 0.5));

  const yawShift = hx * 14;
  const pitchShift = hy * 7;
  const earY = -74 - pitchShift * 0.45;
  const eyeSpan = 16 * Math.cos(hx * 0.72);
  const leftEyeX = yawShift - eyeSpan + hx * 1.5;
  const rightEyeX = yawShift + eyeSpan + hx * 1.5;
  const leftEyeScaleX = 1 - Math.max(0, hx) * 0.32;
  const rightEyeScaleX = 1 - Math.max(0, -hx) * 0.32;
  const eyeY = -78 + pitchShift;
  const noseX = yawShift * 1.18;

  // Child build (era 'youth' = the Agoge boy): ~1:4.5 head-to-body, big head, narrow shoulders,
  // short slim limbs, no adult musculature. Body drops so the feet stay on the ground line.
  // childness: 1 = child build, 0 = adult build (smoothstep of age so growth eases in/out)
  const kidK = 1 - ageT * ageT * (3 - 2 * ageT);
  const lerpK = (adult: number, child: number) => adult + (child - adult) * kidK;
  const kid = kidK > 0.5;
  const shoulderHalf = lerpK(44, 30);
  const hipHalf = lerpK(28, 21);
  const armU = lerpK(70, 50);
  const armF = lerpK(64, 45);
  const armW: [number, number, number] = [lerpK(22, 14), lerpK(16, 10.5), lerpK(11, 8)];
  const thighLen = lerpK(84, 60);
  const shinLen = lerpK(82, 58);
  const bodyDrop = 84 + 82 - thighLen - shinLen;
  const headK = lerpK(1, 1.3);
  const hasShield = shield ?? (look === 'captain' || look === 'norse');
  const hasScar = scar ?? look !== 'youth';
  const hasTattoo = tattoo ?? look !== 'youth';

  const bodyCos = Math.cos(bx * 0.65);
  const torsoShift = bx * 8;
  const rightShoulderX = torsoShift - shoulderHalf * bodyCos;
  const leftShoulderX = torsoShift + shoulderHalf * bodyCos;
  const rightHipX = torsoShift - hipHalf * bodyCos;
  const leftHipX = torsoShift + hipHalf * bodyCos;
  const rightSideFront = bx >= -0.05;

  let rArmUpper = -11;
  let rArmFore = 4;
  let lArmUpper = 13;
  let lArmFore = -2;
  let rLegThigh = -3;
  let rLegShin = 1;
  let lLegThigh = 13;
  let lLegShin = -3;
  let torsoLean = -1.5;
  let hipTilt = 3; // weight-bearing hip rides higher

  if (pose === 'rage') {
    // Battle-ready brawler guard: fists raised, elbows tucked, wide planted stance (no wing-splaying)
    hipTilt = 0;
    rArmUpper = -22;
    rArmFore = 34;
    lArmUpper = 24;
    lArmFore = -32;
    rLegThigh = -16;
    lLegThigh = 16;
    torsoLean = 8;
  } else if (pose === 'swing' || pose === 'slash') {
    // Decisive forward cleave across target
    hipTilt = 0;
    rArmUpper = 58;
    rArmFore = 88;
    lArmUpper = -28;
    lArmFore = 22;
    rLegThigh = 24;
    rLegShin = -6;
    lLegThigh = -22;
    lLegShin = -6;
    torsoLean = 14;
  } else if (pose === 'stab') {
    // Horizontal spear/sword thrust straight into target
    hipTilt = 0;
    rArmUpper = 84;
    rArmFore = 90;
    lArmUpper = -30;
    lArmFore = 26;
    rLegThigh = 28;
    rLegShin = -8;
    lLegThigh = -26;
    lLegShin = -8;
    torsoLean = 16;
  } else if (pose === 'punch') {
    // Heavy forward haymaker; off-hand guards ribs
    hipTilt = 0;
    rArmUpper = 72;
    rArmFore = 98;
    lArmUpper = -20;
    lArmFore = 72;
    rLegThigh = 22;
    lLegThigh = -20;
    torsoLean = 14;
  } else if (pose === 'hit') {
    // Recoil backward from impact
    hipTilt = 0;
    rArmUpper = -32;
    rArmFore = 52;
    lArmUpper = 32;
    lArmFore = -52;
    rLegThigh = -10;
    lLegThigh = 12;
    torsoLean = -16;
  } else if (pose === 'kneel') {
    hipTilt = 0;
    rLegThigh = -45;
    rLegShin = 60;
    lLegThigh = 35;
    lLegShin = 80;
    torsoLean = 12;
  } else if (pose === 'stride') {
    hipTilt = 0;
    const st = Math.sin(f * 0.22) * 24;
    rLegThigh = -st - 6;
    rLegShin = -st + 6;
    lLegThigh = st + 6;
    lLegShin = st - 6;
    rArmUpper = st * 0.7 - 16;
    lArmUpper = -st * 0.7 + 16;
    torsoLean = 5;
  } else if (pose === 'sit') {
    hipTilt = 0;
    rLegThigh = -78;
    rLegShin = -6;
    lLegThigh = 72;
    lLegShin = 6;
    rArmUpper = -22;
    rArmFore = -55;
    lArmUpper = 22;
    lArmFore = 55;
  }

  if (f1 === -1) {
    // preset poses are authored facing right; mirror them for a left-facing actor
    [rArmUpper, lArmUpper] = [-lArmUpper, -rArmUpper];
    [rArmFore, lArmFore] = [-lArmFore, -rArmFore];
    [rLegThigh, lLegThigh] = [-lLegThigh, -rLegThigh];
    [rLegShin, lLegShin] = [-lLegShin, -rLegShin];
    torsoLean = -torsoLean;
  }
  let headTilt = 0;
  let wrR: number | undefined;
  let wrL: number | undefined;
  if (joints) {
    rArmUpper = joints.rU;
    rArmFore = joints.rF;
    lArmUpper = joints.lU;
    lArmFore = joints.lF;
    rLegThigh = joints.rT;
    rLegShin = joints.rS;
    lLegThigh = joints.lT;
    lLegShin = joints.lS;
    torsoLean = joints.lean;
    headTilt = joints.head;
    wrR = joints.wr;
    wrL = joints.lwr;
    hipTilt = 0;
  }

  const isNorse = look === 'norse';
  const kiltColor = isNorse ? C.kratosFur : C.kratosCrimson;
  const bootColor = '#452b1f';
  const bracerColor = isNorse ? '#5b4030' : '#b45309';
  const greaveColor = isNorse ? '#5b4030' : '#d97706';

  // Shoulders and head follow the torso lean (rotated about the pelvis), so strikes stay connected.
  const leanRad = (torsoLean * Math.PI) / 180;
  const rotP = (px: number, py: number) => {
    const dx = px;
    const dy = py - 52;
    return { x: dx * Math.cos(leanRad) - dy * Math.sin(leanRad), y: 52 + dx * Math.sin(leanRad) + dy * Math.cos(leanRad) };
  };
  const RS = rotP(rightShoulderX, -38 + breathe);
  const LS = rotP(leftShoulderX, -38 + breathe);
  // Keep the lowest foot on the ground whatever the leg angles (lunges, crouches, kneeling).
  const legLow = (t: number, sh: number) => Math.cos((t * Math.PI) / 180) * thighLen + Math.cos((sh * Math.PI) / 180) * shinLen;
  const lowest = Math.max(58 - hipTilt + legLow(rLegThigh, rLegShin), 58 + hipTilt + legLow(lLegThigh, lLegShin));
  const groundShift = 58 + thighLen + shinLen + 3 - lowest;
  const toe: 1 | -1 = f1 === -1 ? -1 : 1;

  // Held items: weapon in the strike hand (right when facing right, left when facing left); shield in the other.
  const mir = f1 === -1;
  const wSide: 'r' | 'l' = weaponSide ?? (mir ? 'l' : 'r');
  const isBlades = heldWeapon === 'blades_of_chaos';
  const spearLike = heldWeapon === 'spartan_spear' || heldWeapon === 'draupnir_spear' || heldWeapon === 'gungnir';
  const showWR = heldWeapon !== 'none' && (isBlades || wSide === 'r');
  const showWL = heldWeapon !== 'none' && (isBlades || wSide === 'l');
  const shieldSide: 'r' | 'l' = wSide === 'r' ? 'l' : 'r';
  const legacyWr = (fore: number, leftArm: boolean) => {
    const fo = mir ? -fore : fore;
    const base = spearLike ? -fo - 14 : isBlades && leftArm ? -fo - 18 : -fo + 18;
    return mir ? -base : base;
  };
  const renderWeapon = (wx: number, wy: number, fore: number, wr: number | undefined, leftArm: boolean) => {
    const ang = wr !== undefined ? wr : legacyWr(fore, leftArm);
    return (
      <g transform={`translate(${wx},${wy})${mir ? ' scale(-1,1)' : ''}`}>
        <WeaponModel type={heldWeapon as Exclude<GowWeapon, 'none'>} rot={mir ? -ang : ang} s={0.95} />
      </g>
    );
  };
  const shieldBlock = (mx: number, my: number) => {
    if (!hasShield) return null;
    const dir = mir ? -1 : 1;
    if (look === 'captain')
      return (
        <g transform={`translate(${mx + 16 * dir},${my + 4})`}>
          <circle cx={0} cy={0} r={46} fill="#b45309" stroke={INK()} strokeWidth={lw(3)} />
          <circle cx={0} cy={0} r={38} fill="#d97706" stroke="#92400e" strokeWidth={2.5} />
          <path d="M -16 20 L 0 -22 L 16 20" stroke="#7f1d1d" strokeWidth={7} fill="none" strokeLinejoin="round" />
          <path d="M -22 -26 Q -8 -36 10 -34" stroke="#fde68a" strokeWidth={2.5} fill="none" opacity={0.7} />
        </g>
      );
    if (isNorse)
      return (
        <g transform={`translate(${mx + 14 * dir},${my + 4})`}>
          <circle cx={0} cy={0} r={40} fill="#6b4a2f" stroke={INK()} strokeWidth={lw(3)} />
          {[0, 45, 90, 135].map((a) => (
            <line key={a} x1={0} y1={-38} x2={0} y2={38} stroke="#4a3220" strokeWidth={2} transform={`rotate(${a})`} />
          ))}
          <circle cx={0} cy={0} r={40} fill="none" stroke="#9ca3af" strokeWidth={5} />
          <circle cx={0} cy={0} r={12} fill="#9ca3af" stroke={INK()} strokeWidth={lw(2.2)} />
          <path d="M -5 -3 Q 0 -8 5 -3 Q 0 4 -5 -3" stroke="#475569" strokeWidth={1.6} fill="none" />
        </g>
      );
    return null;
  };

  const drawRightArm = () => {
    const ex = RS.x + Math.sin((rArmUpper * Math.PI) / 180) * armU;
    const ey = RS.y + Math.cos((rArmUpper * Math.PI) / 180) * armU;
    const wx = ex + Math.sin((rArmFore * Math.PI) / 180) * armF;
    const wy = ey + Math.cos((rArmFore * Math.PI) / 180) * armF;
    return (
      <g>
        <ArticulatedArm
          sx={RS.x}
          sy={RS.y}
          upperAngle={rArmUpper}
          forearmAngle={rArmFore}
          upperLen={armU}
          forearmLen={armF}
          wShoulder={armW[0]}
          wElbow={armW[1]}
          wWrist={armW[2]}
          sleeveFill={skinBase}
          skinFill={skinBase}
          shadowFill={skinShadow}
          sleeveToElbow={false}
          handPose={showWR ? 'grip' : pose === 'rage' ? 'open' : 'relaxed'}
          muscle={!kid}
        />
        {/* Sculpted deltoid: teardrop muscle aligned with the upper arm (child keeps tunic sleeve) */}
        {kid ? (
          <ellipse cx={RS.x + 2} cy={RS.y} rx={12} ry={13} fill={C.kratosCrimson} stroke={INK()} strokeWidth={lw(2.8)} />
        ) : (
          <g transform={`translate(${RS.x},${RS.y - 2}) rotate(${-rArmUpper})`}>
            <path d="M -21 -2 C -22 -20 20 -24 22 -4 C 24 12 10 34 1 38 C -9 34 -23 14 -21 -2 Z" fill={skinLight} stroke={INK()} strokeWidth={lw(2.8)} strokeLinejoin="round" />
            <path d="M 10 2 C 12 14 8 26 2 33" stroke={skinShadow} strokeWidth={2.4} fill="none" opacity={0.6} strokeLinecap="round" />
          </g>
        )}
        {look !== 'youth' && (
          <g transform={`translate(${(ex + wx) * 0.5},${(ey + wy) * 0.5}) rotate(${-rArmFore})`}>
            <rect x={-12} y={-5} width={24} height={26} rx={3} fill={bracerColor} stroke={INK()} strokeWidth={lw(2.2)} />
            {look === 'greek' && <path d="M -12 -18 Q 0 -11 12 -18 M -12 -9 Q 0 -2 12 -9" stroke="#475569" strokeWidth={3.2} fill="none" />}
            {isNorse && <path d="M -12 2 L 12 6 M -12 10 L 12 14 M -12 18 L 12 22" stroke="#e7d8c0" strokeWidth={2} opacity={0.75} />}
          </g>
        )}
        {/* Golden Fleece pauldron on the RIGHT arm (Ghost of Sparta): woolly curls over a leather cap */}
        {look === 'greek' && (
          <g transform={`translate(${RS.x - 2},${RS.y - 2}) rotate(${-rArmUpper * 0.5})`}>
            <path d="M -26 12 C -30 -10 -12 -26 6 -25 C 24 -24 30 -6 26 12 Q 0 8 -26 12 Z" fill="#7a5a22" stroke={INK()} strokeWidth={lw(2.4)} />
            {[[-24, 4], [-20, -9], [-11, -18], [0, -23], [11, -19], [20, -10], [25, 2]].map(([cx, cy], i) => (
              <circle key={i} cx={cx} cy={cy} r={9.5 - (i % 2) * 1.6} fill={i % 2 ? '#f1d77a' : '#e0b84a'} stroke={INK()} strokeWidth={lw(1.7)} />
            ))}
            {[[-15, -6], [-3, -12], [9, -8], [17, 0], [-19, 5]].map(([cx, cy], i) => (
              <circle key={`b${i}`} cx={cx} cy={cy} r={6.5} fill="#f8e7a6" stroke="#c99a2e" strokeWidth={1.2} />
            ))}
            {[-20, -10, 0, 10, 20].map((cx) => (
              <path key={`s${cx}`} d={`M ${cx - 6} 8 q 6 12 12 0`} fill="#e0b84a" stroke={INK()} strokeWidth={lw(1.6)} strokeLinejoin="round" />
            ))}
            <path d="M -6 -2 L -6 20" stroke="#3a2417" strokeWidth={3} strokeLinecap="round" />
          </g>
        )}
        {shieldSide === 'r' && shieldBlock((ex + wx) * 0.5, (ey + wy) * 0.5)}
        {showWR && renderWeapon(wx, wy, rArmFore, wrR, false)}
      </g>
    );
  };

  const drawLeftArm = () => {
    const ex = LS.x + Math.sin((lArmUpper * Math.PI) / 180) * armU;
    const ey = LS.y + Math.cos((lArmUpper * Math.PI) / 180) * armU;
    const wx = ex + Math.sin((lArmFore * Math.PI) / 180) * armF;
    const wy = ey + Math.cos((lArmFore * Math.PI) / 180) * armF;
    return (
      <g>
        <ArticulatedArm
          sx={LS.x}
          sy={LS.y}
          upperAngle={lArmUpper}
          forearmAngle={lArmFore}
          upperLen={armU}
          forearmLen={armF}
          wShoulder={armW[0]}
          wElbow={armW[1]}
          wWrist={armW[2]}
          sleeveFill={skinBase}
          skinFill={skinBase}
          shadowFill={skinShadow}
          sleeveToElbow={false}
          handPose={showWL ? 'grip' : pose === 'rage' ? 'open' : 'relaxed'}
          muscle={!kid}
        />
        {/* Sculpted deltoid (shadow side) */}
        {kid ? (
          <ellipse cx={LS.x - 2} cy={LS.y} rx={12} ry={13} fill="#7f1d1d" stroke={INK()} strokeWidth={lw(2.8)} />
        ) : (
          <g transform={`translate(${LS.x},${LS.y - 2}) rotate(${-lArmUpper})`}>
            <path d="M 21 -2 C 22 -20 -20 -24 -22 -4 C -24 12 -10 34 -1 38 C 9 34 23 14 21 -2 Z" fill={skinBase} stroke={INK()} strokeWidth={lw(2.8)} strokeLinejoin="round" />
            <path d="M -10 2 C -12 14 -8 26 -2 33" stroke={skinShadow} strokeWidth={2.4} fill="none" opacity={0.7} strokeLinecap="round" />
          </g>
        )}
        {hasTattoo && (
          <g transform={`translate(${(LS.x + ex) * 0.5},${(LS.y + ey) * 0.5}) rotate(${-lArmUpper})`}>
            <rect x={-16} y={-10} width={32} height={9} rx={2} fill={C.kratosTattoo} opacity={0.92} />
            <rect x={-15} y={7} width={30} height={9} rx={2} fill={C.kratosTattoo} opacity={0.92} />
          </g>
        )}
        {look !== 'youth' && (
          <g transform={`translate(${(ex + wx) * 0.5},${(ey + wy) * 0.5}) rotate(${-lArmFore})`}>
            <rect x={-12} y={-5} width={24} height={26} rx={3} fill={bracerColor} stroke={INK()} strokeWidth={lw(2.2)} />
            {look === 'greek' && <path d="M -12 -18 Q 0 -11 12 -18 M -12 -9 Q 0 -2 12 -9" stroke="#475569" strokeWidth={3.2} fill="none" />}
            {isNorse && <path d="M -12 2 L 12 6 M -12 10 L 12 14 M -12 18 L 12 22" stroke="#e7d8c0" strokeWidth={2} opacity={0.75} />}
          </g>
        )}
        {/* Fur-lined leather pauldron on the LEFT shoulder (Norse) */}
        {isNorse && (
          <g transform={`translate(${LS.x + 2},${LS.y - 4}) rotate(${-lArmUpper * 0.6})`}>
            <path d="M 30 10 C 34 -16 12 -32 -8 -30 C -26 -28 -32 -10 -27 10 Q 0 4 30 10 Z" fill="#5b4030" stroke={INK()} strokeWidth={lw(2.6)} />
            <path d="M 26 16 C 28 26 20 34 8 36 L -20 30 C -26 24 -27 18 -25 12 Q 0 8 26 16 Z" fill="#4a3324" stroke={INK()} strokeWidth={lw(2.2)} />
            <path d="M 22 -6 Q 0 -14 -20 -6 M 24 2 Q 0 -6 -22 2" stroke="#3f2a1c" strokeWidth={2} fill="none" />
            <path d="M 32 -18 Q 20 -36 0 -34 Q -18 -36 -30 -18 Q -16 -26 0 -24 Q 16 -26 32 -18 Z" fill="#d6c7b2" stroke={INK()} strokeWidth={lw(2)} />
            <circle cx={0} cy={-6} r={4} fill={C.kratosGold} stroke={INK()} strokeWidth={lw(1.4)} />
          </g>
        )}
        {shieldSide === 'l' && shieldBlock((ex + wx) * 0.5, (ey + wy) * 0.5)}
        {showWL && renderWeapon(wx, wy, lArmFore, wrL, true)}
      </g>
    );
  };

  return (
    <g transform={`translate(${x},${y}) scale(${heightScale})`} opacity={dimmed ? 0.55 : 1}>
      <SoftShadow y={222} rx={(kid ? 40 : 58) * (1 - Math.min(Math.abs(lift), 70) / 160)} ry={(kid ? 9 : 13) * (1 - Math.min(Math.abs(lift), 70) / 200)} opacity={0.55 * (1 - Math.min(Math.abs(lift), 70) / 140)} />
      <g transform={`translate(0, ${-lift}) rotate(${tilt} 0 224)`}>
      <g transform={`translate(0, ${bodyDrop + groundShift})`}>

      {/* Spartan General Crimson Cape: hangs from the (lean-rotated) shoulders and lags behind motion */}
      {look === 'captain' && (
        <path
          d={`M ${RS.x - 12} ${RS.y - 6} L ${LS.x + 12} ${LS.y - 6} Q ${LS.x + 40 + sway * 0.5} 60 ${LS.x + 38 + sway + Math.sin(f / 8) * 2} 175 L ${RS.x - 38 + sway + Math.sin(f / 8 + 1) * 2} 175 Q ${RS.x - 40 + sway * 0.5} 60 ${RS.x - 12} ${RS.y - 6} Z`}
          fill="#991b1b"
          stroke={INK()}
          strokeWidth={lw(3)}
          strokeLinejoin="round"
        />
      )}

      {rightSideFront ? drawLeftArm() : drawRightArm()}

      <ArticulatedLeg hx={rightHipX * 0.85} hy={58 - hipTilt} thighAngle={rLegThigh} shinAngle={rLegShin} thighLen={thighLen} shinLen={shinLen} pantsFill={skinBase} pantsShadow={skinShadow} bootFill={bootColor} muscle={!kid} toe={toe} greave={kid ? undefined : greaveColor} />
      <ArticulatedLeg hx={leftHipX * 0.85} hy={58 + hipTilt} thighAngle={lLegThigh} shinAngle={lLegShin} thighLen={thighLen} shinLen={shinLen} pantsFill={skinBase} pantsShadow={skinShadow} bootFill={bootColor} muscle={!kid} toe={toe} greave={kid ? undefined : greaveColor} />

      {/* Volumetric Cel+Gradient Muscular Torso */}
      <g transform={`rotate(${torsoLean} 0 52) translate(0, ${breathe})`}>
        <defs>
          <linearGradient id={`krTorso_${era}`} x1="0" y1="0" x2="1" y2="0.4">
            <stop offset="0%" stopColor={skinLight} />
            <stop offset="55%" stopColor={skinBase} />
            <stop offset="100%" stopColor={skinShadow} />
          </linearGradient>
          <linearGradient id={`krHead_${era}`} x1="0" y1="0" x2="1" y2="0.8">
            <stop offset="0%" stopColor={skinLight} />
            <stop offset="60%" stopColor={skinBase} />
            <stop offset="100%" stopColor={skinShadow} />
          </linearGradient>
        </defs>
        {/* Neck + trapezius */}
        {!kid && (
          <path
            d={`M ${torsoShift - 15} -48 L ${torsoShift - 13} -66 L ${torsoShift + 13} -66 L ${torsoShift + 15} -48 Q ${torsoShift + 30} -50 ${leftShoulderX - 6} -44 L ${rightShoulderX + 6} -44 Q ${torsoShift - 30} -50 ${torsoShift - 15} -48 Z`}
            fill={skinShadow}
            stroke={INK()}
            strokeWidth={lw(2.6)}
            strokeLinejoin="round"
          />
        )}
        <path
          d={
            kid
              ? `M ${rightShoulderX - 4} -46 Q ${torsoShift} -56 ${leftShoulderX + 4} -46 L ${leftHipX + 6} 52 Q ${torsoShift} 64 ${rightHipX - 6} 52 Z`
              : `M ${rightShoulderX - 2} -44 C ${rightShoulderX - 8} -20 ${rightShoulderX + 6} -2 ${torsoShift - 30} 14 C ${torsoShift - 33} 30 ${rightHipX - 6} 40 ${rightHipX - 6} 52 Q ${torsoShift} 62 ${leftHipX + 6} 52 C ${leftHipX + 6} 40 ${torsoShift + 33} 30 ${torsoShift + 30} 14 C ${leftShoulderX - 6} -2 ${leftShoulderX + 8} -20 ${leftShoulderX + 2} -44 Q ${torsoShift} -54 ${rightShoulderX - 2} -44 Z`
          }
          fill={`url(#krTorso_${era})`}
          stroke={INK()}
          strokeWidth={lw(3.2)}
          strokeLinejoin="round"
        />
        {/* Rim highlight on the lit side */}
        <path
          d={kid ? `M ${rightShoulderX + 4} -42 L ${rightHipX} 42` : `M ${rightShoulderX + 2} -38 C ${rightShoulderX - 3} -18 ${rightShoulderX + 9} -2 ${torsoShift - 27} 14`}
          stroke="#ffffff"
          strokeWidth={2}
          opacity={0.32}
          fill="none"
        />
        {kid ? (
          /* Ragged crimson Agoge tunic over a slim child torso, rope belt, frayed hem */
          <g>
            <path
              d={`M ${rightShoulderX - 2} -44 Q ${torsoShift} -50 ${leftShoulderX + 2} -44 L ${leftHipX + 10} 92 L ${leftHipX} 86 L ${torsoShift + 10} 94 L ${torsoShift} 86 L ${torsoShift - 10} 94 L ${rightHipX} 86 L ${rightHipX - 10} 92 Z`}
              fill={C.kratosCrimson}
              stroke={INK()}
              strokeWidth={lw(3)}
              strokeLinejoin="round"
            />
            <path d={`M ${torsoShift - 6} -46 L ${torsoShift} -30 L ${torsoShift + 6} -46`} stroke={INK()} strokeWidth={lw(2)} fill={skinBase} />
            <path d={`M ${rightShoulderX + 6} -30 Q ${rightHipX} 20 ${rightHipX - 4} 80 M ${leftShoulderX - 8} -28 Q ${leftHipX - 4} 24 ${leftHipX + 2} 80`} stroke="#5f1414" strokeWidth={1.6} fill="none" opacity={0.7} />
            <path d={`M ${rightHipX - 8} 44 Q ${torsoShift} 50 ${leftHipX + 8} 44`} stroke="#a16207" strokeWidth={5} fill="none" strokeLinecap="round" />
            <path d={`M ${leftHipX - 4} 46 L ${leftHipX} 62 M ${leftHipX - 8} 46 L ${leftHipX - 7} 60`} stroke="#a16207" strokeWidth={2.4} strokeLinecap="round" />
          </g>
        ) : (
          <>
            {/* pec undershadow (cel shadow band) */}
            <path
              d={`M ${torsoShift - 34} -24 Q ${torsoShift - 18} -4 ${torsoShift - 2} -18 L ${torsoShift + 2} -18 Q ${torsoShift + 18} -4 ${torsoShift + 34} -24 Q ${torsoShift + 18} -10 ${torsoShift + 2} -14 L ${torsoShift - 2} -14 Q ${torsoShift - 18} -10 ${torsoShift - 34} -24 Z`}
              fill={skinShadow}
              opacity={0.45}
            />
            <path d={`M ${torsoShift - 34} -24 Q ${torsoShift - 18} -6 ${torsoShift - 2} -18 M ${torsoShift + 2} -18 Q ${torsoShift + 18} -6 ${torsoShift + 34} -24`} stroke={skinShadow} strokeWidth={2.2} fill="none" strokeLinecap="round" />
            {/* clavicles */}
            <path d={`M ${torsoShift - 5} -44 Q ${torsoShift - 18} -41 ${rightShoulderX + 14} -45 M ${torsoShift + 5} -44 Q ${torsoShift + 18} -41 ${leftShoulderX - 14} -45`} stroke={skinShadow} strokeWidth={1.8} fill="none" strokeLinecap="round" opacity={0.8} />
            {/* abdominals + linea alba */}
            <path d={`M ${torsoShift} -12 L ${torsoShift} 40`} stroke={skinShadow} strokeWidth={1.8} opacity={0.8} />
            {[-4, 9, 22].map((ay) => (
              <path key={ay} d={`M ${torsoShift - 13} ${ay} Q ${torsoShift - 6} ${ay + 3} ${torsoShift - 1} ${ay} M ${torsoShift + 1} ${ay} Q ${torsoShift + 6} ${ay + 3} ${torsoShift + 13} ${ay}`} stroke={skinShadow} strokeWidth={1.7} fill="none" strokeLinecap="round" opacity={0.75} />
            ))}
            {/* obliques + serratus */}
            <path d={`M ${torsoShift - 26} 10 Q ${torsoShift - 20} 28 ${torsoShift - 16} 42 M ${torsoShift + 26} 10 Q ${torsoShift + 20} 28 ${torsoShift + 16} 42`} stroke={skinShadow} strokeWidth={1.8} fill="none" opacity={0.7} />
            <path d={`M ${torsoShift + 30} -10 l -6 3 M ${torsoShift + 31} -2 l -6 3 M ${torsoShift + 30} 6 l -6 3`} stroke={skinShadow} strokeWidth={1.6} opacity={0.6} />
          </>
        )}

        {hasTattoo && !kid && (
          <path
            d={`M ${leftShoulderX - 4} -44 C ${leftShoulderX - 18} -22 ${torsoShift + 6} -4 ${torsoShift + 4} 38 L ${torsoShift + 18} 42 C ${torsoShift + 22} 4 ${leftShoulderX} -14 ${leftShoulderX + 8} -42 Z`}
            fill={C.kratosTattoo}
            opacity={0.92}
          />
        )}

        {hasAbdominalScar && (
          <path d={`M ${torsoShift - 10} 18 L ${torsoShift + 12} 32`} stroke="#7f1d1d" strokeWidth={3.2} strokeLinecap="round" />
        )}

        {/* Diagonal Brown Leather Chest Baldric (adults) */}
        {!kid && <path d={`M ${leftShoulderX - 8} -42 L ${rightHipX + 4} 44`} stroke="#452b1f" strokeWidth={12} strokeLinecap="round" />}
        {!kid && <path d={`M ${leftShoulderX - 8} -42 L ${rightHipX + 4} 44`} stroke={INK()} strokeWidth={lw(2)} fill="none" />}


        {!kid && (
          <>
        {/* FULL-WIDTH SPARTAN SKIRT + 6 WIDE STUDDED PTERUGES + BOLD LAMBDA BELT */}
        <path
          d={`M ${rightHipX - 12} 46 L ${leftHipX + 12} 46 L ${leftHipX + 24} 118 Q ${torsoShift} 126 ${rightHipX - 24} 118 Z`}
          fill={kiltColor}
          stroke={INK()}
          strokeWidth={lw(3)}
        />
        {[-30, -18, -6, 6, 18, 30].map((sx, idx) => (
          <g key={idx}>
            <rect x={torsoShift + sx - 5.5} y={58} width={11} height={52} rx={2} fill={isNorse ? '#2b2118' : '#452b1f'} stroke={INK()} strokeWidth={lw(1.8)} />
            <circle cx={torsoShift + sx} cy={102} r={1.8} fill="#fbbf24" />
          </g>
        ))}
        <rect x={rightHipX - 12} y={38} width={leftHipX - rightHipX + 24} height={20} rx={3} fill="#3f2718" stroke={INK()} strokeWidth={lw(2.6)} />
        <circle cx={torsoShift} cy={48} r={11} fill="#fbbf24" stroke={INK()} strokeWidth={lw(2.2)} />
        <path d={`M ${torsoShift - 4.5} 52.5 L ${torsoShift} 42.5 L ${torsoShift + 4.5} 52.5`} stroke={INK()} strokeWidth={lw(2.6)} fill="none" strokeLinecap="round" />
          </>
        )}
      </g>

      {/* Volumetric Sculpted Spartan Head */}
      <g transform={`translate(0, ${headBob + breathe * 0.5}) rotate(${torsoLean} 0 52) rotate(${headTilt} 0 -50) translate(0, -44) scale(${headK}) translate(0, 44)`}>
        {hx > -0.75 && <ellipse cx={-30 + yawShift * 0.5} cy={earY} rx={6} ry={11} fill={skinShadow} stroke={INK()} strokeWidth={lw(2.4)} />}
        {hx < 0.75 && <ellipse cx={30 + yawShift * 0.5} cy={earY} rx={6} ry={11} fill={skinBase} stroke={INK()} strokeWidth={lw(2.4)} />}

        <path
          d={`M ${-29 + yawShift * 0.35} -94 C ${-32 + yawShift * 0.3} -124 ${32 + yawShift * 0.3} -124 ${29 + yawShift * 0.35} -94 L ${24 + yawShift * 0.6} -52 Q ${yawShift} -34 ${-24 + yawShift * 0.6} -52 Z`}
          fill={`url(#krHead_${era})`}
          stroke={INK()}
          strokeWidth={lw(3.2)}
          strokeLinejoin="round"
        />

        {/* Short dark Spartan buzz (youth / captain) */}
        {(look === 'youth' || look === 'captain') && (
          <g>
            <path
              d={`M ${-29 + yawShift * 0.35} -92 C ${-32 + yawShift * 0.3} -124 ${32 + yawShift * 0.3} -124 ${29 + yawShift * 0.35} -92 Q ${yawShift * 0.5} -103 ${-29 + yawShift * 0.35} -92 Z`}
              fill="#1c1917"
              stroke={INK()}
              strokeWidth={lw(2.4)}
            />
            <path d={`M ${-16 + yawShift * 0.3} -112 Q ${yawShift * 0.3} -117 ${14 + yawShift * 0.3} -112`} stroke="#57534e" strokeWidth={2} fill="none" />
          </g>
        )}

        {hasTattoo && (
          <path
            d={`M ${rightEyeX - 6} ${eyeY - 28} C ${rightEyeX + 6} ${eyeY - 14} ${rightEyeX + 9} ${eyeY + 8} ${rightEyeX + 4} ${eyeY + 28} L ${rightEyeX + 12} ${eyeY + 28} C ${rightEyeX + 18} ${eyeY + 8} ${rightEyeX + 15} ${eyeY - 14} ${rightEyeX + 3} ${eyeY - 30} Z`}
            fill={C.kratosTattoo}
            opacity={0.92}
          />
        )}

        {!faceRender && <GowEyes leftEyeX={leftEyeX} rightEyeX={rightEyeX} eyeY={eyeY} leftScaleX={leftEyeScaleX} rightScaleX={rightEyeScaleX} gazeX={gazeX} gazeY={gazeY} irisTop="#f59e0b" irisBot="#78350f" f={f} browState={browState} />}

        {hasScar && (
          <path d={`M ${leftEyeX - 1} ${eyeY - 20} L ${leftEyeX + 3} ${eyeY + 14}`} stroke="#991b1b" strokeWidth={3.2} strokeLinecap="round" />
        )}

        <path d={`M ${noseX} ${eyeY + 1} L ${noseX + hx * 4} ${eyeY + 14} L ${noseX - 3} ${eyeY + 16}`} stroke={skinShadow} strokeWidth={2.4} fill="none" strokeLinecap="round" />
        {/* Pointed black goatee wrapping the mouth (captain / Ghost of Sparta) */}
        {(look === 'greek' || look === 'captain') && (
          <path
            d={`M ${-15 + yawShift * 0.65} -57 Q ${yawShift * 0.8} -62 ${15 + yawShift * 0.65} -57 L ${15 + yawShift * 0.7} -42 Q ${12 + yawShift * 0.7} -32 ${yawShift * 0.75} -20 Q ${-12 + yawShift * 0.7} -32 ${-15 + yawShift * 0.7} -42 Z`}
            fill="#141110"
            stroke={INK()}
            strokeWidth={lw(2)}
            strokeLinejoin="round"
          />
        )}
        {/* Thick full Norse beard, dark brown with iron-grey streaks */}
        {isNorse && (
          <g>
            <path
              d={`M ${-28 + yawShift * 0.5} -76 Q ${-31 + yawShift * 0.55} -38 ${-16 + yawShift * 0.65} -12 Q ${yawShift * 0.75} -2 ${16 + yawShift * 0.65} -12 Q ${31 + yawShift * 0.55} -38 ${28 + yawShift * 0.5} -76 L ${23 + yawShift * 0.5} -66 Q ${18 + yawShift * 0.6} -58 ${yawShift * 0.8} -61 Q ${-18 + yawShift * 0.6} -58 ${-23 + yawShift * 0.5} -66 Z`}
              fill="#2a2320"
              stroke={INK()}
              strokeWidth={lw(2.6)}
              strokeLinejoin="round"
            />
            <path
              d={`M ${-18 + yawShift * 0.6} -46 Q ${-14 + yawShift * 0.65} -30 ${-8 + yawShift * 0.7} -16 M ${yawShift * 0.75} -40 L ${yawShift * 0.75} -8 M ${17 + yawShift * 0.6} -46 Q ${13 + yawShift * 0.65} -30 ${8 + yawShift * 0.7} -16 M ${-24 + yawShift * 0.55} -62 Q ${-22 + yawShift * 0.55} -52 ${-20 + yawShift * 0.6} -44`}
              stroke="#6b6560"
              strokeWidth={2.2}
              strokeLinecap="round"
              fill="none"
            />
          </g>
        )}
        {/* Lip gap so the mouth reads through the beard */}
        {look !== 'youth' && (
          <ellipse cx={yawShift * 0.9} cy={-50 + pitchShift * 0.8} rx={10 * Math.cos(hx * 0.6)} ry={4} fill={skinShadow} />
        )}
        {faceRender
          ? faceRender({ leftEyeX, rightEyeX, eyeY, mouthX: yawShift * 0.9, mouthY: -50 + pitchShift * 0.8, scaleL: leftEyeScaleX, scaleR: rightEyeScaleX, mouthScaleX: Math.cos(hx * 0.6), f })
          : <GowMouth x={yawShift * 0.9} y={-50 + pitchShift * 0.8} state={mouthState} f={f} scaleX={Math.cos(hx * 0.6)} />}
      </g>

      {rightSideFront ? drawRightArm() : drawLeftArm()}
      </g>
      </g>
    </g>
  );
};

export type GowNpcId =
  | 'deimos'
  | 'ares'
  | 'zeus'
  | 'athena'
  | 'athena_spectral'
  | 'lysandra'
  | 'calliope'
  | 'atreus_boy'
  | 'atreus_teen'
  | 'faye'
  | 'baldur'
  | 'thor'
  | 'odin'
  | 'freya'
  | 'hoplite'
  | 'pandora'
  | 'barbarian'
  | 'alrik'
  | 'brok'
  | 'heimdall'
  | 'callisto'
  | 'oracle'
  | 'tattooist';

const NPC_CFG: Record<
  GowNpcId,
  {
    h: number;
    skin: string;
    skinLight: string;
    skinS: string;
    hair: string;
    cloth: string;
    clothS: string;
    iris: string;
    beard?: string;
    glowEyes?: boolean;
    rightEyepatch?: boolean;
    leftBirthmark?: boolean;
    spectral?: boolean;
    weapon?: GowWeapon;
    isAres?: boolean;
    isHoplite?: boolean;
    bareChest?: boolean; // torso & arms are skin (Baldur)
    cloak?: string; // cape colour drawn behind the body (Odin's raven-feather cloak)
    child?: boolean; // child proportions: big head, narrow shoulders, short limbs
    horned?: boolean; // barbarian horned helm instead of a Spartan one
    torso?: number; // shoulder half-width override (broad dwarves / giants)
    cape?: string; // cape colour for helmeted soldiers
  }
> = {
  deimos: { child: true, h: 0.66, skin: '#c68b59', skinLight: '#dda578', skinS: '#8f5a34', hair: '#451a03', cloth: '#991b1b', clothS: '#7f1d1d', iris: '#451a03', leftBirthmark: true },
  ares: { h: 1.42, skin: '#b47451', skinLight: '#d49470', skinS: '#78350f', hair: '#f97316', cloth: '#292524', clothS: '#0c0a09', iris: '#fbbf24', beard: '#ea580c', glowEyes: true, isAres: true },
  zeus: { h: 1.22, skin: '#cbd5e1', skinLight: '#f1f5f9', skinS: '#64748b', hair: '#f8fafc', cloth: '#f1f5f9', clothS: '#94a3b8', iris: '#38bdf8', beard: '#f1f5f9', glowEyes: true, weapon: 'blade_of_olympus' },
  athena: { h: 1.02, skin: '#d4b89e', skinLight: '#ebd4c0', skinS: '#9a7b61', hair: '#78350f', cloth: '#f8fafc', clothS: '#cbd5e1', iris: '#38bdf8' },
  athena_spectral: { h: 1.02, skin: '#6ee7b7', skinLight: '#a7f3d0', skinS: '#059669', hair: '#34d399', cloth: '#a7f3d0', clothS: '#047857', iris: '#ecfdf5', glowEyes: true, spectral: true },
  lysandra: { h: 0.96, skin: '#cfa07c', skinLight: '#e7c4a8', skinS: '#966848', hair: '#1e1b18', cloth: '#fef3c7', clothS: '#d97706', iris: '#78350f' },
  calliope: { child: true, h: 0.62, skin: '#cfa07c', skinLight: '#e7c4a8', skinS: '#966848', hair: '#1e1b18', cloth: '#f8fafc', clothS: '#cbd5e1', iris: '#78350f' },
  atreus_boy: { child: true, h: 0.72, skin: '#e8c2ac', skinLight: '#fde6d8', skinS: '#b58970', hair: '#5c4033', cloth: '#854d0e', clothS: '#4a3525', iris: '#38bdf8', weapon: 'talon_bow' },
  atreus_teen: { h: 0.9, skin: '#e8c2ac', skinLight: '#fde6d8', skinS: '#b58970', hair: '#5c4033', cloth: '#713f12', clothS: '#3f2718', iris: '#38bdf8', weapon: 'talon_bow' },
  faye: { h: 0.98, skin: '#e8c2ac', skinLight: '#fde6d8', skinS: '#b58970', hair: '#9a3412', cloth: '#14532d', clothS: '#052e16', iris: '#0ea5e9', weapon: 'leviathan_axe' },
  baldur: { h: 0.96, skin: '#cbd5e1', skinLight: '#e2e8f0', skinS: '#64748b', hair: '#a16207', cloth: '#44403c', clothS: '#292524', iris: '#38bdf8', beard: '#a16207', glowEyes: true, bareChest: true },
  thor: { h: 1.3, skin: '#dda88e', skinLight: '#f5d0bc', skinS: '#a37058', hair: '#b45309', cloth: '#452b1f', clothS: '#1c1410', iris: '#60a5fa', beard: '#b45309', weapon: 'mjolnir' },
  odin: { h: 0.95, skin: '#b8c0cc', skinLight: '#e2e8f0', skinS: '#64748b', hair: '#e5e7eb', cloth: '#334155', clothS: '#1e293b', iris: '#94a3b8', beard: '#e5e7eb', rightEyepatch: true, weapon: 'gungnir', cloak: '#111827' },
  freya: { h: 0.98, skin: '#e5bea8', skinLight: '#fde6d8', skinS: '#af836b', hair: '#3b2417', cloth: '#0f766e', clothS: '#134e4a', iris: '#2dd4bf' },
  hoplite: { h: 1.0, skin: '#d6a481', skinLight: '#ecc4a8', skinS: '#9f6a47', hair: '#334155', cloth: '#94a3b8', clothS: '#475569', iris: '#1c1917', isHoplite: true },
  pandora: { child: true, h: 0.7, skin: '#e8c9a0', skinLight: '#f6e0c0', skinS: '#b08a60', hair: '#3b2a1a', cloth: '#7c5a1c', clothS: '#4a3510', iris: '#fbbf24', glowEyes: true },
  barbarian: { h: 1.04, skin: '#e0b898', skinLight: '#f0d2b8', skinS: '#a87c5c', hair: '#4a3525', cloth: '#6b4a2f', clothS: '#3f2a1a', iris: '#1c1917', isHoplite: true, horned: true, cape: '#4a3525' },
  alrik: { h: 1.34, torso: 50, skin: '#dcb090', skinLight: '#ecc8aa', skinS: '#a47858', hair: '#7c2d12', cloth: '#57402a', clothS: '#2e2216', iris: '#1c1917', beard: '#7c2d12' },
  brok: { h: 0.74, torso: 40, skin: '#d8a888', skinLight: '#e8c4a8', skinS: '#a07050', hair: '#b45309', cloth: '#7a5a38', clothS: '#3a2a18', iris: '#1c1917', beard: '#b45309' },
  callisto: { h: 0.98, skin: '#cfa07c', skinLight: '#e7c4a8', skinS: '#966848', hair: '#1e1b18', cloth: '#78716c', clothS: '#44403c', iris: '#78350f' },
  oracle: { h: 0.92, skin: '#cdbba0', skinLight: '#e4d6c0', skinS: '#8f7e66', hair: '#d4d4d8', cloth: '#3f3f46', clothS: '#27272a', iris: '#a7f3d0', glowEyes: true },
  tattooist: { h: 1.0, skin: '#b88b66', skinLight: '#d0a888', skinS: '#7d5a3d', hair: '#1c1917', cloth: '#7c3f1d', clothS: '#3f1d0b', iris: '#1c1917', beard: '#44403c' },
  heimdall: { h: 1.16, skin: '#cbd5e1', skinLight: '#f1f5f9', skinS: '#64748b', hair: '#f1f5f9', cloth: '#b9953a', clothS: '#6b5320', iris: '#fbbf24', glowEyes: true, beard: '#e2e8f0' },
};

export const npcHeight = (id: GowNpcId) => NPC_CFG[id].h;

// Hair styles from cast_bible.md: long hair hangs behind the head; braids drape over the shoulder;
// shaved-side styles get a narrow top cap.
const LONG_HAIR: GowNpcId[] = ['athena', 'athena_spectral', 'lysandra', 'calliope', 'faye', 'freya', 'zeus', 'thor', 'callisto', 'oracle', 'pandora'];
const BRAID: GowNpcId[] = ['athena', 'athena_spectral', 'calliope', 'faye', 'freya', 'thor'];
const SHAVED_SIDES: GowNpcId[] = ['baldur', 'atreus_boy', 'atreus_teen'];

export const GowNpcRig: React.FC<{
  id: GowNpcId;
  x: number;
  y: number;
  f?: number;
  s?: number;
  headTurnX?: number;
  headTurnY?: number;
  bodyTurnX?: number;
  browState?: BrowState;
  mouthState?: MouthState;
  pose?: GowPose;
  // ── acting (see action.ts) ──
  facing?: 1 | -1;
  joints?: Joints; // facing-resolved joint angles; overrides the preset pose
  tilt?: number;
  lift?: number;
  sway?: number; // cape / cloak lag in px
  weapon?: GowWeapon; // override the character's default weapon ('none' drops it)
  faceRender?: FaceRenderHook;
}> = ({ id, x, y, f = 0, s, headTurnX, headTurnY = 0, bodyTurnX, browState = 'neutral', mouthState = 'stoic', pose = 'idle', facing, joints, tilt = 0, lift = 0, sway = 0, weapon, faceRender }) => {
  const cfg = NPC_CFG[id];
  const scale = s ?? cfg.h;
  const breathe = Math.sin(f / 23) * 2;
  const f1: 0 | 1 | -1 = facing ?? 0;
  const hx = Math.max(-1, Math.min(1, headTurnX ?? f1 * 0.38));
  const hy = Math.max(-1, Math.min(1, headTurnY));
  const bx = Math.max(-1, Math.min(1, bodyTurnX ?? f1 * 0.5));
  const yawShift = hx * 13;
  const pitchShift = hy * 6;
  const eyeSpan = 15 * Math.cos(hx * 0.72);
  const leftEyeX = yawShift - eyeSpan + hx * 1.5;
  const rightEyeX = yawShift + eyeSpan + hx * 1.5;
  const eyeY = -74 + pitchShift;
  const bodyCos = Math.cos(bx * 0.65);
  const kid = !!cfg.child;
  const torsoW = cfg.torso ?? (id === 'thor' ? 46 : id === 'ares' ? 44 : kid ? 23 : 30);
  const armLen: [number, number] = kid ? [50, 46] : [72, 68];
  const armW: [number, number, number] = kid ? [12, 9.5, 7.2] : [17, 13.5, 8.5];
  const legLen: [number, number] = kid ? [60, 58] : [84, 82];
  const kidDrop = 84 + 82 - legLen[0] - legLen[1];
  const headK = kid ? 1.28 : 1;
  const rShX = -torsoW * bodyCos;
  const lShX = torsoW * bodyCos;

  // preset poses (authored facing right)
  const stride = pose === 'stride' ? Math.sin(f * 0.24) * 26 : 0;
  const rArm = pose === 'surrender' ? -155 : pose === 'stab' ? -88 : pose === 'punch' ? -76 : pose === 'swing' || pose === 'slash' ? -64 : pose === 'rage' ? -24 : pose === 'hit' ? 32 : pose === 'stride' ? -16 + stride * 0.8 : -16;
  const lArm = pose === 'surrender' ? 155 : pose === 'stab' || pose === 'punch' ? 26 : pose === 'rage' ? 24 : pose === 'swing' || pose === 'slash' ? 30 : pose === 'hit' ? -32 : pose === 'stride' ? 16 + stride * 0.8 : 16;
  let rU = rArm;
  let rF = pose === 'surrender' ? -165 : rArm * 1.25;
  let lU = lArm;
  let lF = pose === 'surrender' ? 165 : lArm * 1.25;
  let rT = pose === 'stride' ? -6 - stride : pose === 'swing' || pose === 'stab' || pose === 'punch' ? -24 : -6;
  let lT = pose === 'stride' ? 6 + stride : pose === 'swing' || pose === 'stab' || pose === 'punch' ? 20 : 6;
  let rS = pose === 'stride' ? -2 - Math.max(0, -stride) * 0.6 : pose === 'swing' || pose === 'stab' ? -6 : -2;
  let lS = pose === 'stride' ? 2 + Math.max(0, stride) * 0.6 : pose === 'swing' ? 26 : 2;
  let lean = 0;
  let headTilt = 0;
  let wrR: number | undefined;
  let wrL: number | undefined;
  const bob = pose === 'stride' ? Math.abs(Math.sin(f * 0.24)) * -4 : 0;
  if (f1 === -1) {
    [rU, lU] = [-lU, -rU];
    [rF, lF] = [-lF, -rF];
    [rT, lT] = [-lT, -rT];
    [rS, lS] = [-lS, -rS];
  }
  if (joints) {
    rU = joints.rU; rF = joints.rF; lU = joints.lU; lF = joints.lF;
    rT = joints.rT; rS = joints.rS; lT = joints.lT; lS = joints.lS;
    lean = joints.lean; headTilt = joints.head; wrR = joints.wr; wrL = joints.lwr;
  }

  // shoulders follow the lean (about the pelvis); the lowest foot stays on the ground
  const lr = (lean * Math.PI) / 180;
  const rotP = (px: number, py: number) => ({ x: px * Math.cos(lr) - (py - 52) * Math.sin(lr), y: 52 + px * Math.sin(lr) + (py - 52) * Math.cos(lr) });
  const RS = rotP(rShX, -36 + breathe);
  const LS = rotP(lShX, -36 + breathe);
  const legLow = (t: number, sh: number) => Math.cos((t * Math.PI) / 180) * legLen[0] + Math.cos((sh * Math.PI) / 180) * legLen[1];
  const lowest = 56 + Math.max(legLow(rT, rS), legLow(lT, lS));
  const groundShift = 56 + legLen[0] + legLen[1] - lowest;
  const toe: 1 | -1 = f1 === -1 ? -1 : 1;
  const nearIsRight = bx >= -0.05;
  const skew = (Math.atan(sway / 190) * 180) / Math.PI;

  // held weapon: strike hand = right when facing right, left when facing left
  const weaponType: GowWeapon = weapon ?? cfg.weapon ?? 'none';
  const wSide: 'r' | 'l' = f1 === -1 ? 'l' : 'r';
  const sleeve = cfg.isAres || cfg.bareChest ? cfg.skin : cfg.cloth;
  const armEl = (side: 'r' | 'l') => {
    const isR = side === 'r';
    const sh = isR ? RS : LS;
    const U = isR ? rU : lU;
    const F = isR ? rF : lF;
    const holds = weaponType !== 'none' && wSide === side;
    const wx = sh.x + Math.sin((U * Math.PI) / 180) * armLen[0] + Math.sin((F * Math.PI) / 180) * armLen[1];
    const wy = sh.y + Math.cos((U * Math.PI) / 180) * armLen[0] + Math.cos((F * Math.PI) / 180) * armLen[1];
    const wr = isR ? wrR : wrL;
    const legacy = f1 === -1 ? -(-(-U) + 15) : -U + 15;
    const ang = wr !== undefined ? wr : legacy;
    return (
      <g key={side}>
        <ArticulatedArm
          sx={sh.x}
          sy={sh.y}
          upperLen={armLen[0]}
          forearmLen={armLen[1]}
          wShoulder={armW[0]}
          wElbow={armW[1]}
          wWrist={armW[2]}
          upperAngle={U}
          forearmAngle={F}
          sleeveFill={sleeve}
          skinFill={cfg.skin}
          shadowFill={cfg.skinS}
          sleeveToElbow={!cfg.isAres && !cfg.bareChest}
          handPose={holds ? 'grip' : 'relaxed'}
          muscle={!kid}
        />
        {holds && (
          <g transform={`translate(${wx},${wy})${f1 === -1 ? ' scale(-1,1)' : ''}`}>
            <WeaponModel type={weaponType as Exclude<GowWeapon, 'none'>} rot={f1 === -1 ? -ang : ang} s={kid ? 0.72 : 0.92} />
          </g>
        )}
      </g>
    );
  };

  return (
    <g transform={`translate(${x},${y}) scale(${scale})`} opacity={cfg.spectral ? 0.78 : 1}>
      <SoftShadow y={220} rx={48 * (1 - Math.min(Math.abs(lift), 70) / 160)} ry={12} opacity={0.5 * (1 - Math.min(Math.abs(lift), 70) / 140)} />
      <g transform={`translate(0, ${-lift}) rotate(${tilt} 0 224)`}>

      {cfg.isAres && <path d={`M -56 -44 L 56 -44 L ${78 + sway} 210 L ${-78 + sway} 210 Z`} fill="#1c120e" stroke={INK()} strokeWidth={lw(3)} />}
      {cfg.isHoplite && <path d={`M -34 -40 L 34 -40 L ${50 + sway} 162 L ${-50 + sway} 162 Z`} fill={cfg.cape ?? '#365314'} stroke={INK()} strokeWidth={lw(2.5)} />}
      {cfg.cloak && (
        <g transform={`skewX(${skew})`}>
          <path d="M -40 -50 L 40 -50 L 66 188 L 48 176 L 34 192 L 16 178 L 0 194 L -16 178 L -34 192 L -48 176 L -66 188 Z" fill={cfg.cloak} stroke={INK()} strokeWidth={lw(3)} strokeLinejoin="round" />
          <path d="M -30 -20 L -46 150 M 30 -20 L 46 150 M 0 -30 L 0 160" stroke="#1f2937" strokeWidth={2} />
          <path d="M -40 -52 Q 0 -30 40 -52 L 36 -38 Q 0 -20 -36 -38 Z" fill="#0b0f19" stroke={INK()} strokeWidth={lw(2.2)} />
        </g>
      )}

      <g transform={`translate(0, ${(kid ? kidDrop : 0) + bob + groundShift})`}>
      {armEl(nearIsRight ? 'l' : 'r')}
      <ArticulatedLeg hx={-16 * bodyCos} hy={56} thighAngle={rT} shinAngle={rS} thighLen={legLen[0]} shinLen={legLen[1]} pantsFill={cfg.clothS} pantsShadow="#090706" bootFill="#1c1512" muscle={!kid} toe={toe} />
      <ArticulatedLeg hx={16 * bodyCos} hy={56} thighAngle={lT} shinAngle={lS} thighLen={legLen[0]} shinLen={legLen[1]} pantsFill={cfg.clothS} pantsShadow="#090706" bootFill="#1c1512" muscle={!kid} toe={toe} />

      <g transform={`rotate(${lean} 0 52) translate(0,${breathe})`}>
        <defs>
          <linearGradient id={`npcT_${id}`} x1="0" y1="0" x2="1" y2="0.4">
            <stop offset="0%" stopColor={cfg.isAres || cfg.bareChest ? cfg.skinLight : cfg.cloth} />
            <stop offset="60%" stopColor={cfg.isAres || cfg.bareChest ? cfg.skin : cfg.cloth} />
            <stop offset="100%" stopColor={cfg.isAres || cfg.bareChest ? cfg.skinS : cfg.clothS} />
          </linearGradient>
        </defs>
        <path
          d={`M ${rShX} -44 L ${lShX} -44 L ${(kid ? 22 : 28) * bodyCos} 54 L ${-(kid ? 22 : 28) * bodyCos} 54 Z`}
          fill={`url(#npcT_${id})`}
          stroke={INK()}
          strokeWidth={lw(3)}
          strokeLinejoin="round"
        />

        {/* Full-width Tunic / Pteruges Skirt (Baldur wears trousers + belt instead) */}
        {cfg.bareChest ? (
          <rect x={-32 * bodyCos} y={44} width={64 * bodyCos} height={14} rx={3} fill="#3f2718" stroke={INK()} strokeWidth={lw(2.4)} />
        ) : (
        <path
          d={`M ${-34 * bodyCos} 48 L ${34 * bodyCos} 48 L ${42 * bodyCos} 110 Q 0 118 ${-42 * bodyCos} 110 Z`}
          fill={cfg.clothS}
          stroke={INK()}
          strokeWidth={lw(2.6)}
        />
        )}

        {cfg.isAres && (
          <>
            <path d="M -26 -14 Q 0 -6 26 -14 M -14 8 L 14 8 M -12 22 L 12 22" stroke={cfg.skinS} strokeWidth={2.4} fill="none" />
            <rect x={-34} y={38} width={68} height={18} rx={3} fill="#292524" stroke={INK()} strokeWidth={lw(2.6)} />
            <circle cx={0} cy={47} r={10} fill="#e2e8f0" stroke={INK()} strokeWidth={lw(2)} />
            <circle cx={-3} cy={46} r={1.8} fill={INK()} />
            <circle cx={3} cy={46} r={1.8} fill={INK()} />
            <path d={`M ${rShX - 20} -46 Q ${rShX} -66 ${rShX + 22} -38 L ${rShX + 14} -20 L ${rShX - 20} -22 Z`} fill="#1c1917" stroke={INK()} strokeWidth={lw(2.8)} />
            <path d={`M ${rShX - 12} -52 L ${rShX - 14} -78 L ${rShX - 4} -52 M ${rShX} -54 L ${rShX + 2} -82 L ${rShX + 8} -54 M ${rShX + 12} -50 L ${rShX + 14} -74 L ${rShX + 18} -48`} fill="#57534e" stroke={INK()} strokeWidth={lw(2)} />
            <path d={`M ${lShX + 20} -46 Q ${lShX} -66 ${lShX - 22} -38 L ${lShX - 14} -20 L ${lShX + 20} -22 Z`} fill="#1c1917" stroke={INK()} strokeWidth={lw(2.8)} />
            <path d={`M ${lShX + 12} -52 L ${lShX + 14} -78 L ${lShX + 4} -52 M ${lShX} -54 L ${lShX - 2} -82 L ${lShX - 8} -54 M ${lShX - 12} -50 L ${lShX - 14} -74 L ${lShX - 18} -48`} fill="#57534e" stroke={INK()} strokeWidth={lw(2)} />
          </>
        )}
        {id === 'baldur' && (
          <g>
            {/* Black Norse rune tattoos across chest and neck */}
            <path d="M -20 -26 L -10 -12 L -20 2 M -14 -20 L -14 6 M 20 -26 L 10 -12 L 20 2 M 14 -20 L 14 6 M -6 18 L 0 10 L 6 18 L 0 26 Z M -4 -40 L 4 -40 M 0 -44 L 0 -36" stroke="#1e293b" strokeWidth={2.5} strokeLinecap="round" fill="none" />
            <path d="M -24 6 Q 0 14 24 6 M -22 30 Q 0 36 22 30" stroke={cfg.skinS} strokeWidth={2} fill="none" />
            {/* Tattered fur collar */}
            <path d="M -34 -46 Q 0 -30 34 -46 L 30 -34 L 22 -38 L 14 -30 L 6 -36 L -2 -28 L -10 -36 L -18 -30 L -26 -38 L -32 -34 Z" fill="#78716c" stroke={INK()} strokeWidth={lw(2.2)} />
          </g>
        )}
        {cfg.isHoplite && (
          <rect x={-30} y={50} width={60} height={46} fill="#e2e8f0" stroke={INK()} strokeWidth={lw(2.4)} />
        )}
      </g>

      <g transform={`translate(0,${breathe * 0.5}) rotate(${lean} 0 52) rotate(${headTilt} 0 -50) translate(0, -44) scale(${headK}) translate(0, 44)`}>
        {cfg.isAres && <path d="M -28 -96 L -18 -138 L -6 -116 L 0 -146 L 8 -116 L 20 -136 L 28 -96 Z" fill="#fbbf24" stroke="#ea580c" strokeWidth={2.6} />}
        {id === 'odin' && <path d="M 18 -96 Q 40 -88 36 -58 Q 30 -48 24 -60 Q 30 -80 14 -90 Z" fill={cfg.hair} stroke={INK()} strokeWidth={lw(2.2)} />}
        {LONG_HAIR.includes(id) ? (
          <path
            d={`M ${-30 + yawShift * 0.3} -92 C ${-38 + yawShift * 0.2} -130 ${38 + yawShift * 0.2} -130 ${30 + yawShift * 0.3} -92 L ${36} -30 Q ${30} -18 ${18} -24 L ${yawShift * 0.3} -40 L ${-18} -24 Q ${-30} -18 ${-36} -30 Z`}
            fill={cfg.hair}
            stroke={INK()}
            strokeWidth={lw(2.4)}
            strokeLinejoin="round"
          />
        ) : (
          !cfg.isHoplite && (
            <path d={`M ${-28 + yawShift * 0.3} -88 C ${-34 + yawShift * 0.2} -124 ${34 + yawShift * 0.2} -124 ${28 + yawShift * 0.3} -88 Z`} fill={cfg.hair} stroke={INK()} strokeWidth={lw(2.4)} />
          )
        )}
        <path
          d={`M ${-26 + yawShift * 0.35} -90 C ${-28 + yawShift * 0.3} -116 ${28 + yawShift * 0.3} -116 ${26 + yawShift * 0.35} -90 L ${22 + yawShift * 0.6} -52 Q ${yawShift} -38 ${-22 + yawShift * 0.6} -52 Z`}
          fill={cfg.skin}
          stroke={INK()}
          strokeWidth={lw(3)}
        />
        {!cfg.isHoplite && !cfg.isAres && (
          <path
            d={
              SHAVED_SIDES.includes(id)
                ? `M ${-17 + yawShift * 0.35} -100 C ${-18 + yawShift * 0.3} -122 ${18 + yawShift * 0.3} -122 ${17 + yawShift * 0.35} -100 L ${10 + yawShift * 0.4} -96 L ${4 + yawShift * 0.45} -100 L ${-3 + yawShift * 0.45} -95 L ${-10 + yawShift * 0.4} -99 Z`
                : `M ${-27 + yawShift * 0.35} -88 C ${-30 + yawShift * 0.3} -122 ${30 + yawShift * 0.3} -122 ${27 + yawShift * 0.35} -88 Q ${22 + yawShift * 0.4} -100 ${yawShift * 0.5} -101 Q ${-22 + yawShift * 0.4} -100 ${-27 + yawShift * 0.35} -88 Z`
            }
            fill={cfg.hair}
            stroke={INK()}
            strokeWidth={lw(2.2)}
            strokeLinejoin="round"
          />
        )}
        {SHAVED_SIDES.includes(id) && (
          <path d={`M ${-25 + yawShift * 0.35} -96 Q ${-22 + yawShift * 0.35} -106 ${-17 + yawShift * 0.35} -104 M ${25 + yawShift * 0.35} -96 Q ${22 + yawShift * 0.35} -106 ${17 + yawShift * 0.35} -104`} stroke={cfg.skinS} strokeWidth={2} strokeDasharray="2 3" fill="none" />
        )}
        {BRAID.includes(id) && (
          <g>
            {[0, 1, 2, 3].map((k) => (
              <ellipse key={k} cx={26 + yawShift * 0.3 + k * 1.5} cy={-66 + k * 13} rx={7} ry={8} fill={cfg.hair} stroke={INK()} strokeWidth={lw(1.8)} />
            ))}
            <path d={`M ${25 + yawShift * 0.3} -18 L ${33 + yawShift * 0.3} -18`} stroke="#d4af37" strokeWidth={3} strokeLinecap="round" />
          </g>
        )}
        {cfg.isHoplite ? (
          <g>
            <path d="M -22 -114 Q 0 -132 22 -114 L 18 -102 L -18 -102 Z" fill="#1c1917" stroke={INK()} strokeWidth={lw(2)} />
            {cfg.horned && (
              <>
                <path d="M -24 -108 Q -52 -112 -46 -148 Q -36 -126 -22 -118 Z" fill="#e7e0d0" stroke={INK()} strokeWidth={lw(2)} />
                <path d="M 24 -108 Q 52 -112 46 -148 Q 36 -126 22 -118 Z" fill="#e7e0d0" stroke={INK()} strokeWidth={lw(2)} />
              </>
            )}
            <path d="M -27 -86 C -29 -116 29 -116 27 -86 L 25 -50 L 8 -50 L 8 -72 L -8 -72 L -8 -50 L -25 -50 Z" fill="#64748b" stroke={INK()} strokeWidth={lw(2.6)} />
          </g>
        ) : (
          <>
            {id === 'odin' && (
              <path d={`M ${-22 + yawShift * 0.3} -100 Q ${yawShift * 0.3} -112 ${22 + yawShift * 0.3} -100 M ${-18 + yawShift * 0.3} -108 Q ${yawShift * 0.3} -118 ${18 + yawShift * 0.3} -108`} stroke="#9ca3af" strokeWidth={2} fill="none" />
            )}
            {cfg.leftBirthmark && <path d={`M ${rightEyeX - 4} ${eyeY - 20} L ${rightEyeX + 6} ${eyeY + 20}`} stroke="#9e1b1b" strokeWidth={6} strokeLinecap="round" />}
            {faceRender ? faceRender({ leftEyeX, rightEyeX, eyeY, mouthX: yawShift * 0.9, mouthY: -50 + pitchShift * 0.8, scaleL: 1 - Math.max(0, hx) * 0.32, scaleR: 1 - Math.max(0, -hx) * 0.32, mouthScaleX: Math.cos(hx * 0.6), f }) : (<>
            <GowEyes
              leftEyeX={leftEyeX}
              rightEyeX={rightEyeX}
              eyeY={eyeY}
              leftScaleX={1 - Math.max(0, hx) * 0.32}
              rightScaleX={1 - Math.max(0, -hx) * 0.32}
              gazeX={0}
              gazeY={0}
              irisTop={cfg.iris}
              irisBot="#0f172a"
              f={f}
              browState={browState}
              glow={cfg.glowEyes}
              rightEyepatch={cfg.rightEyepatch}
            />
            <GowMouth x={yawShift * 0.9} y={-50 + pitchShift * 0.8} state={mouthState} f={f} scaleX={Math.cos(hx * 0.6)} />
            </>)}
            {cfg.beard && (
              <path
                d={
                  cfg.isAres
                    ? `M ${-24 + yawShift * 0.5} -66 L ${24 + yawShift * 0.5} -66 L 16 -22 L 6 -34 L 0 -14 L -6 -34 L -16 -22 Z`
                    : id === 'odin'
                    ? `M ${-21 + yawShift * 0.55} -66 Q ${-22 + yawShift * 0.6} -44 ${yawShift * 0.7} -36 Q ${22 + yawShift * 0.6} -44 ${21 + yawShift * 0.55} -66 L ${15 + yawShift * 0.6} -56 Q ${yawShift * 0.7} -46 ${-15 + yawShift * 0.6} -56 Z`
                    : id === 'baldur'
                    ? `M ${-20 + yawShift * 0.55} -62 L ${-16 + yawShift * 0.6} -40 L ${-10 + yawShift * 0.65} -34 L ${-4 + yawShift * 0.7} -40 L ${yawShift * 0.7} -30 L ${5 + yawShift * 0.7} -40 L ${10 + yawShift * 0.65} -34 L ${16 + yawShift * 0.6} -40 L ${20 + yawShift * 0.55} -62 L ${14 + yawShift * 0.6} -54 Q ${yawShift * 0.7} -46 ${-14 + yawShift * 0.6} -54 Z`
                    : `M ${-20 + yawShift * 0.55} -60 Q ${yawShift} -50 ${20 + yawShift * 0.55} -60 L ${16 + yawShift * 0.7} -30 Q ${yawShift} -14 ${-16 + yawShift * 0.7} -30 Z`
                }
                fill={cfg.beard}
                stroke={cfg.isAres ? '#fbbf24' : INK()}
                strokeWidth={lw(2.2)}
              />
            )}
          </>
        )}
      </g>

      {armEl(nearIsRight ? 'r' : 'l')}
      {cfg.bareChest && (
        <path
          d={`M ${rShX - 4} -20 l 6 10 l -6 10 M ${rShX + 2} 0 l 8 0 M ${lShX + 4} -20 l -6 10 l 6 10 M ${lShX - 2} 0 l -8 0`}
          stroke="#1e293b"
          strokeWidth={2.4}
          fill="none"
          strokeLinecap="round"
        />
      )}
      </g>
      </g>
    </g>
  );
};

export const MimirHead: React.FC<{ x: number; y: number; s?: number; f?: number }> = ({ x, y, s = 0.42, f = 0 }) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    <path d="M -18 -26 C -42 -58 -60 -24 -42 -4" fill="none" stroke="#57534e" strokeWidth={10} strokeLinecap="round" />
    <path d="M 18 -26 C 42 -58 60 -24 42 -4" fill="none" stroke="#57534e" strokeWidth={10} strokeLinecap="round" />
    <ellipse cx={0} cy={0} rx={24} ry={28} fill="#94a3b8" stroke={INK()} strokeWidth={lw(3)} />
    <path d="M -18 8 Q 0 18 18 8 L 12 36 Q 0 46 -12 36 Z" fill="#475569" stroke={INK()} strokeWidth={lw(2.4)} />
    <circle cx={-9} cy={-4} r={5} fill="#fbbf24" />
    <circle cx={9} cy={-4} r={5} fill="#fbbf24" />
    <circle cx={-9} cy={-4} r={2} fill="#ffffff" />
    <circle cx={9} cy={-4} r={2} fill="#ffffff" />
    <path d={`M -7 16 Q 0 ${16 + Math.abs(Math.sin(f * 0.35)) * 4} 7 16`} stroke={INK()} strokeWidth={lw(2.5)} fill="none" />
  </g>
);
