// Look system: per-episode finishing (line style, colour grade, bloom, grain, vignette, dust) + depth/light helpers.
//
//   <LookProvider look="storybook"> … </LookProvider>   wraps a composition (Video / sheets do this for you)
//   INK() / lw(n)                                        line colour & weighted stroke width for rigs and props
//   <LookFrame> … </LookFrame>                           grades + blooms the artwork it wraps (not captions)
//   <FilmFinish />                                       tint, vignette, grain, floating dust (above artwork)
//   <DepthLayer depth={0.7} haze="#…">                   far-plane blur + atmospheric haze (inside an <svg>)
//   <LightPool x y r color />                            soft additive light (inside an <svg>)
//   <SoftShadow x y rx ry />                             feathered ground/contact shadow (inside an <svg>)
//
// 'classic' reproduces the original thick-black, ungraded look exactly (woodcutter); 'storybook' is the
// current house style: thin warm-brown ink, muted palette, soft glow, light grain and vignette.
import React, { createContext, use, useId } from 'react';
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from 'remotion';

export type LookName = 'classic' | 'storybook' | 'anime';
export type Look = {
  name: LookName;
  ink: string; // outline colour
  weight: number; // outline width multiplier
  saturate: number;
  contrast: number;
  brightness: number;
  bloom: number; // 0 = off; soft glow / halation strength
  tint?: string; // soft-light colour wash
  tintOpacity: number;
  vignette: number; // 0..1
  grain: number; // 0..1
  dust: number; // floating motes count
  depthBlur: number; // px of blur at depth 1 for DepthLayer
};

export const LOOKS: Record<LookName, Look> = {
  classic: {
    name: 'classic',
    ink: '#141110',
    weight: 1,
    saturate: 1,
    contrast: 1,
    brightness: 1,
    bloom: 0,
    tintOpacity: 0,
    vignette: 0,
    grain: 0,
    dust: 0,
    depthBlur: 0,
  },
  storybook: {
    name: 'storybook',
    ink: '#2a1d17',
    weight: 0.62,
    saturate: 0.86,
    contrast: 1.08,
    brightness: 1.0,
    bloom: 0.22,
    tint: '#f3d7a6',
    tintOpacity: 0.08,
    vignette: 0.22,
    grain: 0.05,
    dust: 26,
    depthBlur: 3.2,
  },
  anime: {
    name: 'anime',
    ink: '#181422',
    weight: 0.56,
    saturate: 1.08,
    contrast: 1.12,
    brightness: 1.02,
    bloom: 0.3,
    tint: '#9ec5ff',
    tintOpacity: 0.06,
    vignette: 0.24,
    grain: 0.03,
    dust: 18,
    depthBlur: 3.5,
  },
};

const LookCtx = createContext<Look>(LOOKS.classic);

export const LookProvider: React.FC<{ look: LookName | Look; children: React.ReactNode }> = ({ look, children }) => (
  <LookCtx.Provider value={typeof look === 'string' ? LOOKS[look] : look}>{children}</LookCtx.Provider>
);

// `use` (React 19) may be called in loops/conditionals, so these are safe anywhere during render.
export const useLook = () => use(LookCtx);
export const INK = () => use(LookCtx).ink;
export const lw = (w: number) => w * use(LookCtx).weight;

const safe = (raw: string, p: string) => `${p}_${raw.replace(/[^a-zA-Z0-9_-]/g, '')}`;

/** Grades and blooms everything inside it (scene artwork + transitions). Keep captions outside. */
export const LookFrame: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const L = useLook();
  const graded = L.saturate !== 1 || L.contrast !== 1 || L.brightness !== 1;
  return (
    <AbsoluteFill style={graded ? { filter: `saturate(${L.saturate}) contrast(${L.contrast}) brightness(${L.brightness})` } : undefined}>
      {children}
      {L.bloom > 0 && (
        // Halation: blurred, brightened copy of what is behind, screened back on top (soft glow on lights & skies).
        <AbsoluteFill
          style={{
            // dark mids + high contrast isolates highlights, so only lights/skies/fire glow
            backdropFilter: 'blur(18px) brightness(0.85) contrast(1.9) saturate(1.2)',
            WebkitBackdropFilter: 'blur(18px) brightness(0.85) contrast(1.9) saturate(1.2)',
            mixBlendMode: 'screen',
            opacity: L.bloom,
            pointerEvents: 'none',
          }}
        />
      )}
    </AbsoluteFill>
  );
};

/** Tint wash, vignette, film grain and floating dust motes. */
export const FilmFinish: React.FC<{ dust?: number }> = ({ dust }) => {
  const L = useLook();
  const f = useCurrentFrame();
  const { width: W, height: H } = useVideoConfig();
  const id = safe(useId(), 'grain');
  const motes = dust ?? L.dust;
  if (!L.tintOpacity && !L.vignette && !L.grain && !motes) return null;
  const r = (n: number) => {
    const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
    return x - Math.floor(x);
  };
  return (
    <AbsoluteFill style={{ pointerEvents: 'none' }}>
      {L.tint && L.tintOpacity > 0 && <AbsoluteFill style={{ background: L.tint, opacity: L.tintOpacity, mixBlendMode: 'soft-light' }} />}
      {motes > 0 && (
        <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: 'absolute', inset: 0 }}>
          {Array.from({ length: motes }).map((_, i) => {
            const life = ((f * (0.25 + r(i) * 0.35) + r(i + 9) * 600) % 600) / 600;
            const x = r(i + 1) * W + Math.sin(f / 50 + i) * 30;
            const y = H * (1.02 - life * 1.1);
            const size = 1.4 + r(i + 4) * 2.6;
            return <circle key={i} cx={x} cy={y} r={size} fill="#fff7e0" opacity={0.5 * Math.sin(life * Math.PI)} />;
          })}
        </svg>
      )}
      {L.vignette > 0 && (
        <AbsoluteFill
          style={{ background: `radial-gradient(ellipse at 50% 46%, transparent 52%, rgba(12, 8, 6, ${0.75 * L.vignette}) 100%)` }}
        />
      )}
      {L.grain > 0 && (
        <svg width={W} height={H} style={{ position: 'absolute', inset: 0, opacity: L.grain, mixBlendMode: 'overlay' }}>
          <filter id={id}>
            <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves={2} seed={f % 12} stitchTiles="stitch" />
            <feColorMatrix type="saturate" values="0" />
          </filter>
          <rect width={W} height={H} filter={`url(#${id})`} />
        </svg>
      )}
    </AbsoluteFill>
  );
};

/** Far-plane treatment: blur + haze toward `haze` colour, both scaled by depth (0 near … 1 far). SVG only. */
export const DepthLayer: React.FC<{ depth: number; haze?: string; children: React.ReactNode }> = ({ depth, haze = '#cbd5e1', children }) => {
  const L = useLook();
  const id = safe(useId(), 'depth');
  const blur = L.depthBlur * depth;
  const hazeOp = Math.min(0.6, depth * (L.name === 'classic' ? 0 : 0.45));
  if (blur <= 0.05 && hazeOp <= 0.01) return <g>{children}</g>;
  return (
    <g>
      <defs>
        <filter id={id} x="-5%" y="-5%" width="110%" height="110%" colorInterpolationFilters="sRGB">
          <feGaussianBlur in="SourceGraphic" stdDeviation={blur} result="b" />
          <feFlood floodColor={haze} floodOpacity={hazeOp} result="h" />
          <feComposite in="h" in2="b" operator="atop" result="hb" />
          <feMerge>
            <feMergeNode in="b" />
            <feMergeNode in="hb" />
          </feMerge>
        </filter>
      </defs>
      <g filter={`url(#${id})`}>{children}</g>
    </g>
  );
};

/** Soft additive pool of light (torch, window, god-ray hit). SVG only. */
export const LightPool: React.FC<{ x: number; y: number; r: number; color?: string; strength?: number; flicker?: number }> = ({
  x,
  y,
  r,
  color = '#ffd89a',
  strength = 0.55,
  flicker = 0,
}) => {
  const f = useCurrentFrame();
  const id = safe(useId(), 'pool');
  const k = 1 + flicker * Math.sin(f * 0.5) * Math.sin(f * 0.21 + 1.3) * 0.15;
  return (
    <g pointerEvents="none" style={{ mixBlendMode: 'screen' }}>
      <defs>
        <radialGradient id={id}>
          <stop offset="0%" stopColor={color} stopOpacity={strength * k} />
          <stop offset="55%" stopColor={color} stopOpacity={strength * 0.35 * k} />
          <stop offset="100%" stopColor={color} stopOpacity={0} />
        </radialGradient>
      </defs>
      <circle cx={x} cy={y} r={r * k} fill={`url(#${id})`} />
    </g>
  );
};

/** Feathered contact shadow (stacked ellipses — no filter, cheap and safe in any SVG). */
export const SoftShadow: React.FC<{ x?: number; y?: number; rx: number; ry: number; opacity?: number; color?: string }> = ({
  x = 0,
  y = 0,
  rx,
  ry,
  opacity = 0.4,
  color = '12, 8, 6',
}) => (
  <g pointerEvents="none">
    {[1.45, 1.22, 1.0, 0.78, 0.55].map((k, i) => (
      <ellipse key={i} cx={x} cy={y} rx={rx * k} ry={ry * k} fill={`rgba(${color}, ${(opacity / 5) * (i + 1) * 0.55})`} />
    ))}
  </g>
);
