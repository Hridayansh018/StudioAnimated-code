// LAB (experimental, NOT part of the kit): per-character "likeness pass" for A/B testing.
// Painted facial STRUCTURE under the acting features, so faces read as sculpted 3D forms and each character's most
// distinctive traits are pushed (caricature principle): eye sockets under a lit brow ridge, cheekbone planes,
// nose-bridge highlight, forehead sheen. Canon colours/marks stay in the rig; this only adds light & shadow.
import React from 'react';
import { acting, type FaceKey, type FaceGeo, type FaceStyle } from '../acting';

export type Likeness = {
  browRidge: number; // 0..1.5 lit ridge + deep shadow beneath (heavy-browed characters)
  socket: number; // 0..1.5 eye-socket depth
  cheekbone: number; // 0..1.5 cheek plane shadow (far side) + highlight (lit side)
  noseBridge: number; // 0..1 highlight down the nose
  sheen: number; // 0..1 forehead / scalp specular (bald or oily skin)
  side: 'l' | 'r'; // key light side
  jaw?: number; // 0..2 jaw-plane shadow under the cheek + chin cast shadow
  browCast?: number; // 0..2 hard-edged shadow band under the brow ridge
  shadow?: string;
  light?: string;
};

// warmer structure colours (umber shadow, cream light)
export const KRATOS_LIKENESS: Likeness = { browRidge: 2.6, socket: 2.6, cheekbone: 2.4, noseBridge: 1.6, sheen: 1.8, jaw: 2, browCast: 2, side: 'l', shadow: '#4A2A2A', light: '#FFF2DC' };
export const KRATOS_LIKENESS_B: Likeness = { browRidge: 1.1, socket: 1.0, cheekbone: 0.9, noseBridge: 0.7, sheen: 0.8, jaw: 0.6, browCast: 0.5, side: 'l', shadow: '#5A3A36', light: '#FFF4E4' };

export const Structure: React.FC<{ g: FaceGeo; L: Likeness }> = ({ g, L }) => {
  const id = React.useId().replace(/[^a-zA-Z0-9]/g, '');
  const lit = L.side === 'l' ? -1 : 1; // direction toward the light
  const cx = (g.leftEyeX + g.rightEyeX) / 2;
  const litEye = lit < 0 ? g.leftEyeX : g.rightEyeX;
  const farEye = lit < 0 ? g.rightEyeX : g.leftEyeX;
  const sh = L.shadow ?? '#2A2440';
  const li = L.light ?? '#FFF6E8';
  return (
    <g pointerEvents="none">
      <radialGradient id={`${id}-d`}>
        <stop offset="0" stopColor={sh} stopOpacity={1} />
        <stop offset="1" stopColor={sh} stopOpacity={0} />
      </radialGradient>
      <radialGradient id={`${id}-l`}>
        <stop offset="0" stopColor={li} stopOpacity={1} />
        <stop offset="1" stopColor={li} stopOpacity={0} />
      </radialGradient>
      {/* eye sockets (deeper on the far side) */}
      <ellipse cx={g.leftEyeX} cy={g.eyeY - 2} rx={14} ry={9} fill={`url(#${id}-d)`} opacity={0.3 * L.socket * (lit < 0 ? 0.75 : 1.1)} />
      <ellipse cx={g.rightEyeX} cy={g.eyeY - 2} rx={14} ry={9} fill={`url(#${id}-d)`} opacity={0.3 * L.socket * (lit > 0 ? 0.75 : 1.1)} />
      {/* brow ridge: lit band above the brows */}
      <ellipse cx={cx + lit * 4} cy={g.eyeY - 18} rx={27} ry={5} fill={`url(#${id}-l)`} opacity={0.32 * L.browRidge} />
      {/* cheekbones: shadow plane under the far cheekbone, highlight on the lit one */}
      <ellipse cx={farEye - lit * 7} cy={g.eyeY + 15} rx={7} ry={12} fill={`url(#${id}-d)`} opacity={0.32 * L.cheekbone} transform={`rotate(${-lit * 22} ${farEye - lit * 7} ${g.eyeY + 15})`} />
      <ellipse cx={litEye + lit * 5} cy={g.eyeY + 10} rx={8} ry={4.5} fill={`url(#${id}-l)`} opacity={0.3 * L.cheekbone} />
      {/* nose bridge highlight + far-side nose shadow */}
      <path d={`M ${cx + lit * 1.6} ${g.eyeY + 1} L ${cx + lit * 2.4} ${g.eyeY + 12}`} stroke={li} strokeWidth={2.2} strokeLinecap="round" opacity={0.55 * L.noseBridge} />
      <ellipse cx={cx - lit * 4} cy={g.eyeY + 10} rx={3.2} ry={7} fill={`url(#${id}-d)`} opacity={0.25 * L.noseBridge} />
      {/* 3D sculpt: hard-ish cast shadow band under the brow ridge (deepens the eyes) */}
      {(L.browCast ?? 0) > 0 && (
        <path
          d={`M ${g.leftEyeX - 13} ${g.eyeY - 9} Q ${cx} ${g.eyeY - 15} ${g.rightEyeX + 13} ${g.eyeY - 9} Q ${cx} ${g.eyeY - 4} ${g.leftEyeX - 13} ${g.eyeY - 9} Z`}
          fill={sh}
          opacity={0.16 * (L.browCast ?? 0)}
        />
      )}
      {/* 3D sculpt: jaw plane on the far side + soft cast shadow under the chin/beard */}
      {(L.jaw ?? 0) > 0 && (
        <g>
          <ellipse cx={farEye - lit * 9} cy={g.mouthY - 4} rx={8} ry={16} fill={`url(#${id}-d)`} opacity={0.24 * (L.jaw ?? 0)} transform={`rotate(${-lit * 14} ${farEye - lit * 9} ${g.mouthY - 4})`} />
          <ellipse cx={cx - lit * 3} cy={g.mouthY + 34} rx={26} ry={7} fill={`url(#${id}-d)`} opacity={0.22 * (L.jaw ?? 0)} />
          <path d={`M ${litEye + lit * 12} ${g.eyeY + 18} Q ${litEye + lit * 14} ${g.mouthY} ${cx + lit * 8} ${g.mouthY + 16}`} stroke={li} strokeWidth={2} fill="none" strokeLinecap="round" opacity={0.3 * (L.jaw ?? 0)} />
        </g>
      )}
      {/* forehead / scalp sheen */}
      <ellipse cx={cx + lit * 8} cy={g.eyeY - 32} rx={10} ry={5.5} fill={`url(#${id}-l)`} opacity={0.4 * L.sheen} />
      <ellipse cx={cx + lit * 10} cy={g.eyeY - 33} rx={3.5} ry={1.8} fill={li} opacity={0.35 * L.sheen} />
    </g>
  );
};

/** Lab version of `acting`: structure pass under the same expression track. */
export const labActing =
  (keys: FaceKey[], style: FaceStyle | undefined, L: Likeness | undefined, opts: { seed?: number } = {}) =>
  (t: number, g: FaceGeo) => (
    <g>
      {L && <Structure g={g} L={L} />}
      {acting(keys, style, opts)(t, g)}
    </g>
  );
