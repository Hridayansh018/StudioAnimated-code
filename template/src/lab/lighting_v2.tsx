// LAB (experimental, NOT part of the kit): character lighting v2 for A/B testing against template/src/lighting.tsx.
// Adds painter principles on top of the kit filter:
//   • colour temperature — shadows shift COOL (complementary), lit midtones get a WARM soft-light lift
//   • bounce light — reflected light from the ground on the underside of forms (warm by fire, cool on snow)
//   • small speculars on the lit side of rounded forms
// Same API as the kit: <LabLightDefs/> once per frame, filter: labLight(tone, side).
import React from 'react';
import type { LightSide, Tone } from '../lighting';

// shadows are now warm-leaning (plum / umber / rose) instead of blue — "warmer skin, less blue"
const CL2: Record<Tone, { shadow: string; shadowA: number; warm: string; warmA: number; bounce: string; bounceA: number; rim: string; rimA: number; spec: number }> = {
  ember: { shadow: '#5A2E46', shadowA: 0.55, warm: '#FFBE8A', warmA: 0.85, bounce: '#FF8A4A', bounceA: 0.75, rim: '#FFB25A', rimA: 1, spec: 0.5 },
  dusk: { shadow: '#4E3058', shadowA: 0.5, warm: '#FFC4A0', warmA: 0.75, bounce: '#D88A9A', bounceA: 0.6, rim: '#FFC59A', rimA: 0.95, spec: 0.45 },
  night: { shadow: '#463252', shadowA: 0.5, warm: '#E6E0FF', warmA: 0.6, bounce: '#B8C8E8', bounceA: 0.55, rim: '#A8CCFF', rimA: 0.95, spec: 0.4 },
  day: { shadow: '#6A4A52', shadowA: 0.42, warm: '#FFD8A8', warmA: 0.78, bounce: '#F0C890', bounceA: 0.55, rim: '#FFF4D8', rimA: 0.9, spec: 0.45 },
  divine: { shadow: '#6A4A3A', shadowA: 0.42, warm: '#FFE09A', warmA: 0.8, bounce: '#FFD88A', bounceA: 0.55, rim: '#FFE38A', rimA: 0.9, spec: 0.5 },
};

/** Strength presets: A = strong & sculpted, B = subtle & natural. Scales every layer's opacity. */
export type LabPreset = 'A' | 'B';
const PRESET: Record<LabPreset, { shadow: number; warm: number; bounce: number; spec: number; reach: number }> = {
  A: { shadow: 1.45, warm: 1.15, bounce: 1.3, spec: 1.4, reach: 1.35 }, // reach = how far the form shadow wraps
  B: { shadow: 0.62, warm: 0.6, bounce: 0.55, spec: 0.5, reach: 0.85 },
};

export const labLight = (tone: Tone, side: LightSide = 'l', preset: LabPreset = 'A') => `url(#lab-cl2-${preset}-${tone}-${side})`;

export const LabLightDefs: React.FC = () => (
  <svg width={0} height={0} style={{ position: 'absolute' }}>
    <defs>
      {(Object.keys(PRESET) as LabPreset[]).flatMap((pr) => (Object.keys(CL2) as Tone[]).flatMap((tone) =>
        (['l', 'r'] as LightSide[]).map((side) => {
          const P = PRESET[pr];
          const b = CL2[tone];
          const c = { ...b, shadowA: Math.min(0.95, b.shadowA * P.shadow), warmA: Math.min(1, b.warmA * P.warm), bounceA: Math.min(1, b.bounceA * P.bounce), spec: Math.min(1, b.spec * P.spec) };
          const k = side === 'l' ? -1 : 1;
          return (
            <filter key={`${pr}-${tone}-${side}`} id={`lab-cl2-${pr}-${tone}-${side}`} x="-15%" y="-10%" width="130%" height="120%" colorInterpolationFilters="sRGB">
              {/* far-side form shadow, tinted COOL */}
              <feGaussianBlur in="SourceAlpha" stdDeviation={10} result="b1" />
              <feOffset in="b1" dx={k * 26 * P.reach} dy={-14 * P.reach} result="towardLight" />
              <feComposite in="SourceAlpha" in2="towardLight" operator="out" result="farSide" />
              <feGaussianBlur in="farSide" stdDeviation={8} result="farSoft" />
              <feFlood floodColor={c.shadow} floodOpacity={c.shadowA} />
              <feComposite in2="farSoft" operator="in" result="shadowCol" />
              {/* lit-side interior: WARM soft-light lift (temperature shift on midtones) */}
              <feGaussianBlur in="SourceAlpha" stdDeviation={14} result="b2" />
              <feOffset in="b2" dx={-k * 10} dy={8} result="awayLight" />
              <feComponentTransfer in="awayLight" result="core">
                <feFuncA type="table" tableValues="0 0 0 0.15 0.6 1" />
              </feComponentTransfer>
              <feComposite in="SourceAlpha" in2="core" operator="out" result="litSide" />
              <feComposite in="litSide" in2="SourceAlpha" operator="in" result="litIn" />
              <feGaussianBlur in="litIn" stdDeviation={12} result="litSoft" />
              <feFlood floodColor={c.warm} floodOpacity={c.warmA} />
              <feComposite in2="litSoft" operator="in" result="warmCol" />
              {/* speculars: the tightest core of the lit side */}
              <feComponentTransfer in="litSoft" result="specMask">
                <feFuncA type="table" tableValues="0 0 0 0 0.2 1" />
              </feComponentTransfer>
              <feGaussianBlur in="specMask" stdDeviation={2.5} result="specSoft" />
              <feFlood floodColor="#FFFFFF" floodOpacity={c.spec} />
              <feComposite in2="specSoft" operator="in" result="specCol" />
              {/* bounce light from the ground: underside contours */}
              <feGaussianBlur in="SourceAlpha" stdDeviation={6} result="b3" />
              <feOffset in="b3" dx={0} dy={-12} result="up" />
              <feComposite in="SourceAlpha" in2="up" operator="out" result="under" />
              <feGaussianBlur in="under" stdDeviation={4} result="underSoft" />
              <feFlood floodColor={c.bounce} floodOpacity={c.bounceA} />
              <feComposite in2="underSoft" operator="in" result="bounceCol" />
              {/* rim */}
              <feOffset in="SourceAlpha" dx={-k * 7} dy={3} result="shifted" />
              <feComposite in="SourceAlpha" in2="shifted" operator="out" result="rimMask" />
              <feGaussianBlur in="rimMask" stdDeviation={1.6} result="rimSoft" />
              <feFlood floodColor={c.rim} floodOpacity={c.rimA} />
              <feComposite in2="rimSoft" operator="in" result="rimCol" />
              {/* gentle ink-driven interior ramp (same as kit, subtle) */}
              <feColorMatrix in="SourceGraphic" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  -1.6 -1.6 -1.6 0 1.35" result="inkRaw" />
              <feComposite in="inkRaw" in2="SourceAlpha" operator="in" result="ink" />
              <feMorphology in="ink" operator="erode" radius={1.2} result="inkThick" />
              <feGaussianBlur in="inkThick" stdDeviation={18} result="inkWide" />
              <feOffset in="inkWide" dx={k * 18} dy={-8} result="inkWideShift" />
              <feComposite in="inkWideShift" in2="SourceAlpha" operator="in" result="inkWideIn" />
              <feComponentTransfer in="inkWideIn" result="inkWideShade">
                <feFuncA type="linear" slope={0.55} intercept={0} />
              </feComponentTransfer>
              <feFlood floodColor={c.shadow} floodOpacity={c.shadowA * 0.22} />
              <feComposite in2="inkWideShade" operator="in" result="inkWideCol" />
              {/* assemble: cool shade (multiply) → warm lift (soft-light) → bounce, spec, rim (screen) */}
              <feBlend in="shadowCol" in2="SourceGraphic" mode="multiply" result="s0" />
              <feBlend in="inkWideCol" in2="s0" mode="multiply" result="s1" />
              <feBlend in="warmCol" in2="s1" mode="multiply" result="s2" />
              <feBlend in="bounceCol" in2="s2" mode="multiply" result="s3" />
              <feBlend in="specCol" in2="s3" mode="screen" result="s4" />
              <feBlend in="rimCol" in2="s4" mode="screen" result="s5" />
              <feComposite in="s5" in2="SourceAlpha" operator="in" />
            </filter>
          );
        }),
      ))}
    </defs>
  </svg>
);
