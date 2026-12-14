// Crazy What If — art-polish layers (STYLE_REFERENCE.md §12): embers, bokeh, stylised fire, glow pools, grade.
// Deterministic from the frame number; sized in 1920x1080 units. Put Embers/Bokeh/Grade above the set and
// below overlays; Flame + GlowLight live inside the set where the fire is.
import React from 'react';
import { useVideoConfig } from 'remotion';
import { OverlayDefs, rnd, useUid } from './fx';

const wrap = (x: number, span: number) => ((x % span) + span) % span;

/** Rising embers with soft glow and twinkle (additive). */
export const Embers: React.FC<{ f: number; n?: number; color?: string; speed?: number; seed?: number; area?: [number, number, number, number]; size?: number }> = ({
  f,
  n = 70,
  color = '#FFB24A',
  speed = 1.5,
  seed = 3,
  area,
  size = 1,
}) => {
  const { width: W, height: H } = useVideoConfig();
  const [ax, ay, aw, ah] = area ?? [0, 0, W, H];
  return (
    <g pointerEvents="none" style={{ mixBlendMode: 'screen' }}>
      {Array.from({ length: n }).map((_, i) => {
        const sp = speed * (0.5 + rnd(i + seed) * 1.1);
        const y = ay + ah - wrap(rnd(i * 3 + seed) * ah + f * sp, ah);
        const x = ax + wrap(rnd(i * 7 + seed) * aw + Math.sin(f * 0.035 + i * 1.7) * 26 + f * 0.25, aw);
        const r = (1.4 + rnd(i + 11) * 3.2) * size;
        const tw = 0.35 + 0.65 * Math.abs(Math.sin(f * (0.08 + rnd(i) * 0.12) + i));
        const fade = Math.min(1, (y - ay) / (ah * 0.25)); // die out near the top of the area
        return (
          <g key={i} opacity={tw * fade}>
            <circle cx={x} cy={y} r={r * 4.5} fill={color} opacity={0.12} />
            <circle cx={x} cy={y} r={r} fill="#FFF1C2" />
          </g>
        );
      })}
    </g>
  );
};

/** Big soft out-of-focus light discs drifting slowly. */
export const Bokeh: React.FC<{ f: number; n?: number; color?: string; seed?: number }> = ({ f, n = 14, color = '#FFD9A0', seed = 5 }) => {
  const { width: W, height: H } = useVideoConfig();
  const id = useUid('bokeh');
  return (
    <g pointerEvents="none" style={{ mixBlendMode: 'screen' }}>
      <radialGradient id={id}>
        <stop offset="0" stopColor={color} stopOpacity={0.55} />
        <stop offset="0.7" stopColor={color} stopOpacity={0.25} />
        <stop offset="1" stopColor={color} stopOpacity={0} />
      </radialGradient>
      {Array.from({ length: n }).map((_, i) => {
        const r = 40 + rnd(i + seed) * 90;
        const x = wrap(rnd(i * 5 + seed) * W + f * (0.15 + rnd(i) * 0.25), W + 2 * r) - r;
        const y = rnd(i * 9 + seed) * H + Math.sin(f * 0.01 + i) * 20;
        return <circle key={i} cx={x} cy={y} r={r} fill={`url(#${id})`} opacity={0.1 + rnd(i + 2) * 0.18} />;
      })}
    </g>
  );
};

/** Stylised layered fire: red → orange → yellow teardrops that flicker and morph, with a glow halo. */
export const Flame: React.FC<{ f: number; x: number; y: number; h?: number; seed?: number; glow?: boolean }> = ({ f, x, y, h = 220, seed = 1, glow = true }) => {
  const id = useUid('flame');
  const tongue = (scale: number, phase: number, lean: number) => {
    const hh = h * scale * (1 + 0.07 * Math.sin(f * 0.55 + phase) + 0.04 * Math.sin(f * 1.3 + phase * 2));
    const w = h * 0.36 * scale * (1 + 0.05 * Math.sin(f * 0.8 + phase));
    const tip = lean * h * 0.1 + Math.sin(f * 0.22 + phase) * h * 0.08 * scale;
    const mid = Math.sin(f * 0.4 + phase) * w * 0.25;
    return `M ${-w} 0 C ${-w * 1.05} ${-hh * 0.35} ${-w * 0.35 + mid} ${-hh * 0.6} ${tip} ${-hh} C ${w * 0.35 + mid} ${-hh * 0.6} ${w * 1.05} ${-hh * 0.35} ${w} 0 Q 0 ${h * 0.08} ${-w} 0 Z`;
  };
  const side = (k: number) => Math.sin(f * 0.3 + seed + k) * 0.6;
  return (
    <g transform={`translate(${x} ${y})`}>
      <OverlayDefs />
      {glow && (
        <g style={{ mixBlendMode: 'screen' }}>
          <radialGradient id={`${id}-g`}>
            <stop offset="0" stopColor="#FFB347" stopOpacity={0.6} />
            <stop offset="0.5" stopColor="#FF6A1F" stopOpacity={0.22} />
            <stop offset="1" stopColor="#FF4A10" stopOpacity={0} />
          </radialGradient>
          <ellipse cx={0} cy={-h * 0.45} rx={h * 1.25 * (1 + 0.05 * Math.sin(f * 0.7 + seed))} ry={h * 1.05} fill={`url(#${id}-g)`} />
        </g>
      )}
      {/* side tongues */}
      <g transform={`translate(${-h * 0.2} 0) rotate(-12)`}>
        <path d={tongue(0.55, seed + 1, side(1))} fill="#D9381E" />
        <path d={tongue(0.38, seed + 1.5, side(1))} fill="#F7931E" transform="translate(0 -4)" />
      </g>
      <g transform={`translate(${h * 0.22} 0) rotate(10)`}>
        <path d={tongue(0.6, seed + 2, side(2))} fill="#D9381E" />
        <path d={tongue(0.4, seed + 2.6, side(2))} fill="#F7931E" transform="translate(0 -4)" />
      </g>
      {/* core */}
      <path d={tongue(1, seed, side(0))} fill="#E0461F" />
      <path d={tongue(0.72, seed + 0.4, side(0))} fill="#F7931E" transform="translate(0 -6)" />
      <path d={tongue(0.42, seed + 0.9, side(0))} fill="#FFD84A" transform="translate(0 -8)" filter="url(#cwi-glow)" />
      <ellipse cx={0} cy={-h * 0.1} rx={h * 0.1} ry={h * 0.06} fill="#FFF6C8" opacity={0.45} filter="url(#cwi-glow)" />
    </g>
  );
};

/** Additive light pool (lamp, fire spill, divine light). */
export const GlowLight: React.FC<{ f?: number; x: number; y: number; r: number; color?: string; strength?: number; flicker?: number }> = ({
  f = 0,
  x,
  y,
  r,
  color = '#FFB347',
  strength = 0.5,
  flicker = 0,
}) => {
  const id = useUid('gl');
  const k = 1 + flicker * (0.06 * Math.sin(f * 0.9) + 0.04 * Math.sin(f * 2.3));
  return (
    <g pointerEvents="none" style={{ mixBlendMode: 'screen' }}>
      <radialGradient id={id}>
        <stop offset="0" stopColor={color} stopOpacity={strength} />
        <stop offset="0.45" stopColor={color} stopOpacity={strength * 0.35} />
        <stop offset="1" stopColor={color} stopOpacity={0} />
      </radialGradient>
      <circle cx={x} cy={y} r={r * k} fill={`url(#${id})`} />
    </g>
  );
};

import type { Tone } from '../../lighting';
export type { Tone } from '../../lighting';
const TONES: Record<Tone, { tint: string; soft: number; vig: number; top: string; topA: number }> = {
  ember: { tint: '#FF7A3A', soft: 0.28, vig: 0.36, top: '#2A0A06', topA: 0.16 },
  night: { tint: '#6A5CFF', soft: 0.24, vig: 0.38, top: '#0A0820', topA: 0.18 },
  dusk: { tint: '#FF9A6A', soft: 0.22, vig: 0.3, top: '#3A1A4A', topA: 0.14 },
  day: { tint: '#FFE9C4', soft: 0.14, vig: 0.18, top: '#ffffff', topA: 0 },
  divine: { tint: '#FFD98A', soft: 0.26, vig: 0.24, top: '#fff6d8', topA: 0.1 },
};

/** Full-frame finish: colour grade (soft-light), top haze, vignette, fine grain. Above the set, below overlays. */
export const SceneGrade: React.FC<{ tone?: Tone; strength?: number; grain?: boolean }> = ({ tone = 'ember', strength = 1, grain = true }) => {
  const { width: W, height: H } = useVideoConfig();
  const id = useUid('grade');
  const t = TONES[tone];
  return (
    <g pointerEvents="none">
      <OverlayDefs />
      <rect width={W} height={H} fill={t.tint} opacity={t.soft * strength} style={{ mixBlendMode: 'soft-light' }} />
      <linearGradient id={`${id}-top`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor={t.top} stopOpacity={t.topA * strength} />
        <stop offset="0.45" stopColor={t.top} stopOpacity={0} />
      </linearGradient>
      <rect width={W} height={H} fill={`url(#${id}-top)`} />
      <rect width={W} height={H} fill="url(#cwi-vignette)" opacity={t.vig * strength} />
      {grain && <rect width={W} height={H} fill="#fff" filter="url(#cwi-grain-only)" opacity={0.18 * strength} style={{ mixBlendMode: 'multiply' }} />}
    </g>
  );
};

// universal character lighting lives in template/src/lighting.tsx
export { charLight, CharacterLightDefs, type LightSide } from '../../lighting';
