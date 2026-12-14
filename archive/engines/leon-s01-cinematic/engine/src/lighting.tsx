// UNIVERSAL character lighting (all projects / series).
// Gives flat-filled rigs volume WITHOUT touching their canon colours or marks: a soft form shadow away from the key
// light, gentle interior shading from the rig's own ink lines, a volume highlight on the lit side and a coloured rim.
//   <CharacterLightDefs/>  once per frame (any HTML or SVG context)
//   <g style={{ filter: charLight('ember', 'l') }}> …rig… </g>   or ActorDef.filter = charLight(...)
// Tones match the scene grade: ember · dusk · night · day · divine. Side = where the key light comes from.
import React from 'react';

export type Tone = 'ember' | 'night' | 'dusk' | 'day' | 'divine';
// ---------------------------------------------------------------------------
// One SVG filter per (tone × key-light side): form shadow on the far side, soft volume highlight on the
// near side, coloured rim light, slight occlusion. Mount <CharacterLightDefs/> once per frame (any <svg>),
// then put `filter: charLight('ember', 'l')` on the figure's group (ActorDef.filter / style).
// ---------------------------------------------------------------------------
export type LightSide = 'l' | 'r';
const CL: Record<Tone, { shadow: string; shadowA: number; rim: string; rimA: number; hi: string; hiA: number }> = {
  ember: { shadow: '#4A1420', shadowA: 0.36, rim: '#FFB25A', rimA: 0.95, hi: '#FFE2B8', hiA: 0.32 },
  dusk: { shadow: '#3A1E52', shadowA: 0.34, rim: '#FFC59A', rimA: 0.9, hi: '#FFE8D6', hiA: 0.28 },
  night: { shadow: '#1A2150', shadowA: 0.38, rim: '#A8CCFF', rimA: 0.9, hi: '#DCE8FF', hiA: 0.26 },
  day: { shadow: '#3A3458', shadowA: 0.22, rim: '#FFF4D8', rimA: 0.8, hi: '#FFFFFF', hiA: 0.24 },
  divine: { shadow: '#3A2A10', shadowA: 0.22, rim: '#FFE38A', rimA: 0.9, hi: '#FFF6D8', hiA: 0.28 },
};
/** Optional finish: 'matte' keeps the form shadow and ink shading but cuts the white volume highlight to 30 %
 *  and the rim to 50 %, for cloth/leather looks that read too glossy. Default (no finish) is unchanged. */
export type LightFinish = 'matte';
const FINISH: Record<'' | LightFinish, { hi: number; rim: number }> = { '': { hi: 1, rim: 1 }, matte: { hi: 0.3, rim: 0.5 } };
export const charLight = (tone: Tone, side: LightSide = 'l', finish?: LightFinish) => `url(#sa-cl-${tone}-${side}${finish ? '-' + finish : ''})`;

export const CharacterLightDefs: React.FC = () => (
  <svg width={0} height={0} style={{ position: 'absolute' }}>
    <defs>
      {(Object.keys(CL) as Tone[]).flatMap((tone) =>
        (['l', 'r'] as LightSide[]).flatMap((side) => (Object.keys(FINISH) as ('' | LightFinish)[]).map((fin) => {
          const fk = FINISH[fin];
          const c = { ...CL[tone], hiA: CL[tone].hiA * fk.hi, rimA: CL[tone].rimA * fk.rim };
          const k = side === 'l' ? -1 : 1; // light comes from this side
          return (
            <filter key={`${tone}-${side}${fin}`} id={`sa-cl-${tone}-${side}${fin ? '-' + fin : ''}`} x="-15%" y="-10%" width="130%" height="120%" colorInterpolationFilters="sRGB">
              {/* form shadow: parts of the silhouette NOT covered by the alpha shifted toward the light */}
              <feGaussianBlur in="SourceAlpha" stdDeviation={10} result="b1" />
              <feOffset in="b1" dx={k * 26} dy={-14} result="towardLight" />
              <feComposite in="SourceAlpha" in2="towardLight" operator="out" result="farSide" />
              <feGaussianBlur in="farSide" stdDeviation={7} result="farSoft" />
              <feFlood floodColor={c.shadow} floodOpacity={c.shadowA} />
              <feComposite in2="farSoft" operator="in" result="shadowCol" />
              {/* volume highlight: deep interior of forms on the lit side */}
              <feGaussianBlur in="SourceAlpha" stdDeviation={14} result="b2" />
              <feOffset in="b2" dx={-k * 10} dy={8} result="awayLight" />
              <feComponentTransfer in="awayLight" result="core">
                <feFuncA type="table" tableValues="0 0 0 0.15 0.6 1" />
              </feComponentTransfer>
              <feComposite in="SourceAlpha" in2="core" operator="out" result="litSide" />
              <feComposite in="litSide" in2="SourceAlpha" operator="in" result="litIn" />
              <feGaussianBlur in="litIn" stdDeviation={9} result="litSoft" />
              <feFlood floodColor={c.hi} floodOpacity={c.hiA} />
              <feComposite in2="litSoft" operator="in" result="hiCol" />
              {/* rim light: thin edge on the light side */}
              <feOffset in="SourceAlpha" dx={-k * 7} dy={3} result="shifted" />
              <feComposite in="SourceAlpha" in2="shifted" operator="out" result="rimMask" />
              <feGaussianBlur in="rimMask" stdDeviation={1.6} result="rimSoft" />
              <feFlood floodColor={c.rim} floodOpacity={c.rimA} />
              <feComposite in2="rimSoft" operator="in" result="rimCol" />
              {/* occlusion: soft darkening right at the outer contour */}
              <feMorphology in="SourceAlpha" operator="erode" radius={3} result="er" />
              <feComposite in="SourceAlpha" in2="er" operator="out" result="edge" />
              <feGaussianBlur in="edge" stdDeviation={3} result="edgeSoft" />
              <feFlood floodColor="#000" floodOpacity={0.06} />
              <feComposite in2="edgeSoft" operator="in" result="aoCol" />
              {/* interior shading from the rig's own ink lines: kept subtle so hair/brows never smudge dark patches onto faces */}
              <feColorMatrix in="SourceGraphic" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  -1.6 -1.6 -1.6 0 1.35" result="inkRaw" />
              <feComposite in="inkRaw" in2="SourceAlpha" operator="in" result="ink" />
              <feMorphology in="ink" operator="erode" radius={1.2} result="inkThick" />
              <feGaussianBlur in="inkThick" stdDeviation={7} result="inkBlur" />
              <feOffset in="inkBlur" dx={k * 7} dy={-4} result="inkShift" />
              <feComposite in="inkShift" in2="SourceAlpha" operator="in" result="inkIn" />
              <feComponentTransfer in="inkIn" result="inkShade">
                <feFuncA type="linear" slope={0.45} intercept={0} />
              </feComponentTransfer>
              <feFlood floodColor={c.shadow} floodOpacity={c.shadowA * 0.18} />
              <feComposite in2="inkShade" operator="in" result="inkCol" />
              {/* broad second pass: a soft light→shadow ramp across each limb */}
              <feGaussianBlur in="inkThick" stdDeviation={18} result="inkWide" />
              <feOffset in="inkWide" dx={k * 18} dy={-8} result="inkWideShift" />
              <feComposite in="inkWideShift" in2="SourceAlpha" operator="in" result="inkWideIn" />
              <feComponentTransfer in="inkWideIn" result="inkWideShade">
                <feFuncA type="linear" slope={0.55} intercept={0} />
              </feComponentTransfer>
              <feFlood floodColor={c.shadow} floodOpacity={c.shadowA * 0.14} />
              <feComposite in2="inkWideShade" operator="in" result="inkWideCol" />
              {/* assemble: shade (multiply) → light (screen) → clip to the figure */}
              <feBlend in="shadowCol" in2="SourceGraphic" mode="multiply" result="s0" />
              <feBlend in="inkWideCol" in2="s0" mode="multiply" result="s0b" />
              <feBlend in="inkCol" in2="s0b" mode="multiply" result="s1" />
              <feBlend in="aoCol" in2="s1" mode="multiply" result="s2" />
              <feBlend in="hiCol" in2="s2" mode="screen" result="s3" />
              <feBlend in="rimCol" in2="s3" mode="screen" result="s4" />
              <feComposite in="s4" in2="SourceAlpha" operator="in" />
            </filter>
          );
        })),
      )}
    </defs>
  </svg>
);
