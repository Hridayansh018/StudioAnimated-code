// UNIVERSAL facial acting kit (all projects / series).
//
// Every project builds its OWN canon character rigs inside its project folder (template/src/episodes/<episode>/),
// and every rig exposes the face hook below. The rig keeps all canon traits (head shape, skin, scars, tattoos, beards,
// masks); this kit only ACTS: brows (raise / angle / one-brow), eyelids (squint / wide / glare / cheek push), pupils,
// gaze, mouth (curve, width, open, smirk, snarl, teeth, talk) and extras (blush, sweat, anger vein, tears, lines).
//
//   rig prop:   faceRender?: FaceRenderHook      // rig calls it with its face geometry instead of drawing eyes/mouth
//   shot:       faceRender: acting([{ t: 0, emo: 'determined' }, { t: 2.4, emo: 'furious', beat: true }], STYLE)
//   script:     [FACE: furious]  →  tools/make_vo.py → audio/script_cues.json  →  faceKeysFromCues(cues, shotStart)
//   QA sheet:   <EmotionSheet face={(emo, f) => <MyHead … faceRender={…}/>} />   (every emotion on the real head)
import React from 'react';
import { AbsoluteFill, interpolate } from 'remotion';
import { FPS, clamp } from './theme';
import { useLook } from './look';

const rnd = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

// ---------------------------------------------------------------------------
// Rig contract
// ---------------------------------------------------------------------------
export type FaceGeo = {
  leftEyeX: number; // screen-left eye centre (rig head space)
  rightEyeX: number;
  eyeY: number;
  mouthX: number;
  mouthY: number;
  scaleL?: number; // eye foreshortening from head yaw
  scaleR?: number;
  mouthScaleX?: number;
  f: number; // frame (blinks, flaps)
};
/** Every rig accepts `faceRender?: FaceRenderHook` and, when it is set, draws it instead of its own eyes/brows/mouth. */
export type FaceRenderHook = (g: FaceGeo) => React.ReactNode;

// ---------------------------------------------------------------------------
// Parameters & emotions
// ---------------------------------------------------------------------------
export type FaceParams = {
  browRaise: number; // -1 lowered … +1 raised
  browAngle: number; // -1 sad (inner ends up) … +1.6 furious (inner ends hard down)
  browAsym: number; // -1 … +1 one brow up (skeptical)
  lid: number; // -1 wide … 0 normal … +1 squint
  glare: number; // 0 … 1 slanted heavy upper lid + hard lower lid (anger)
  cheek: number; // 0 … 1 lower lid pushed up (real smile / wince)
  pupil: number; // 0.5 constricted … 1.4 dilated
  gazeX: number;
  gazeY: number;
  mouthCurve: number; // -1 frown … +1 smile
  mouthWidth: number; // 0.6 … 1.5
  mouthOpen: number; // 0 … 1.1
  mouthAsym: number; // -1 … 1 smirk
  snarl: number; // 0 … 1 nose wrinkle + upper lip pulled off the teeth
  teeth: number; // 0 … 1
  talk: number; // 0 … 1
  blush: number;
  sweat: number;
  vein: number;
  tears: number;
  wrinkle: number;
  blinkRate: number; // blinks per second
};

const BASE: FaceParams = {
  browRaise: 0, browAngle: 0, browAsym: 0, lid: 0, glare: 0, cheek: 0, pupil: 1, gazeX: 0, gazeY: 0,
  mouthCurve: 0, mouthWidth: 1, mouthOpen: 0, mouthAsym: 0, snarl: 0, teeth: 0, talk: 0,
  blush: 0, sweat: 0, vein: 0, tears: 0, wrinkle: 0, blinkRate: 0.28,
};

export type Emotion =
  | 'neutral' | 'calm' | 'determined' | 'angry' | 'furious' | 'roar' | 'shocked' | 'scared' | 'sad' | 'grief'
  | 'happy' | 'laugh' | 'smug' | 'skeptical' | 'tired' | 'disgust' | 'embarrassed' | 'tender' | 'pain';

export const EMOTIONS: Record<Emotion, Partial<FaceParams>> = {
  neutral: {},
  calm: { lid: 0.2, mouthCurve: 0.1, blinkRate: 0.2 },
  determined: { browAngle: 0.52, browRaise: -0.22, lid: 0.25, glare: 0.22, mouthCurve: -0.1, mouthWidth: 0.92, blinkRate: 0.15 },
  angry: { browAngle: 1.05, browRaise: -0.55, lid: 0.4, glare: 0.65, pupil: 0.76, mouthCurve: -0.45, mouthWidth: 0.94, mouthOpen: 0.1, teeth: 0.3, snarl: 0.08, wrinkle: 0.18, blinkRate: 0.1 },
  furious: { browAngle: 1.25, browRaise: -0.7, lid: 0.48, glare: 0.82, pupil: 0.68, mouthCurve: -0.42, mouthWidth: 1.06, mouthOpen: 0.32, teeth: 0.75, snarl: 0.12, vein: 0.65, wrinkle: 0.28, blinkRate: 0.04 },
  roar: { browAngle: 1.22, browRaise: -0.65, lid: 0.55, glare: 0.82, pupil: 0.66, mouthCurve: -0.22, mouthWidth: 1.12, mouthOpen: 0.7, teeth: 0.85, snarl: 0.12, vein: 0.65, wrinkle: 0.32, blinkRate: 0 },
  shocked: { browRaise: 1, browAngle: -0.2, lid: -0.9, pupil: 0.6, mouthOpen: 0.75, mouthWidth: 0.75, mouthCurve: -0.1, wrinkle: 0.9, blinkRate: 0.05 },
  scared: { browRaise: 0.8, browAngle: -0.8, lid: -0.6, pupil: 1.35, mouthOpen: 0.35, mouthWidth: 1.15, mouthCurve: -0.6, teeth: 0.5, sweat: 1, wrinkle: 0.7, blinkRate: 0.5 },
  sad: { browRaise: 0.25, browAngle: -0.9, lid: 0.35, pupil: 1.15, mouthCurve: -0.7, mouthWidth: 0.85, gazeY: 0.5, blinkRate: 0.25 },
  grief: { browRaise: 0.35, browAngle: -1.1, lid: 0.55, cheek: 0.4, pupil: 1.2, mouthCurve: -0.9, mouthOpen: 0.3, mouthWidth: 1.05, tears: 1, gazeY: 0.4, blinkRate: 0.35 },
  happy: { browRaise: 0.35, lid: 0.15, cheek: 0.55, pupil: 1.15, mouthCurve: 0.85, mouthWidth: 1.15, mouthOpen: 0.15, teeth: 0.5, blinkRate: 0.3 },
  laugh: { browRaise: 0.4, browAngle: -0.3, lid: 0.75, cheek: 1, mouthCurve: 1, mouthWidth: 1.3, mouthOpen: 0.75, teeth: 0.8, blush: 0.4, talk: 0.6, blinkRate: 0.1 },
  smug: { browAsym: 0.9, browAngle: 0.2, lid: 0.45, cheek: 0.2, mouthCurve: 0.45, mouthAsym: 0.9, mouthWidth: 0.95, gazeX: 0.3, blinkRate: 0.15 },
  skeptical: { browAsym: 1, browAngle: 0.3, lid: 0.4, mouthCurve: -0.2, mouthAsym: -0.6, mouthWidth: 0.85, gazeX: -0.3, blinkRate: 0.2 },
  tired: { browRaise: -0.1, browAngle: -0.3, lid: 0.7, pupil: 1.1, mouthCurve: -0.25, mouthWidth: 0.9, gazeY: 0.3, blinkRate: 0.45 },
  disgust: { browAngle: 0.55, browRaise: -0.4, lid: 0.45, cheek: 0.35, mouthCurve: -0.48, mouthAsym: -0.62, mouthWidth: 0.88, snarl: 0.08, teeth: 0.12, mouthOpen: 0.08, wrinkle: 0.15, blinkRate: 0.2 },
  embarrassed: { browRaise: 0.3, browAngle: -0.6, lid: 0.25, mouthCurve: 0.3, mouthAsym: 0.4, mouthWidth: 0.85, blush: 1, sweat: 0.7, gazeX: -0.7, gazeY: 0.4, blinkRate: 0.55 },
  tender: { browRaise: 0.25, browAngle: -0.45, lid: 0.3, cheek: 0.35, pupil: 1.3, mouthCurve: 0.45, mouthWidth: 0.9, blinkRate: 0.2 },
  pain: { browAngle: -0.4, browRaise: 0.1, lid: 0.95, cheek: 0.8, mouthCurve: -0.4, mouthWidth: 1.3, mouthOpen: 0.35, teeth: 1, sweat: 0.6, wrinkle: 0.9, blinkRate: 0 },
};
export const EMOTION_LIST = Object.keys(EMOTIONS) as Emotion[];

/** Global acting strength: balanced expressive animation (grounded, not overly exaggerated). */
export const ACTING_STRENGTH = 0.88;
const LIMITS: Partial<Record<keyof FaceParams, [number, number]>> = {
  browRaise: [-0.95, 1.0], browAngle: [-1.15, 1.35], browAsym: [-0.95, 0.95], lid: [-0.85, 0.92], glare: [0, 0.85], cheek: [0, 0.95],
  pupil: [0.55, 1.32], mouthCurve: [-0.95, 0.95], mouthWidth: [0.7, 1.32], mouthOpen: [0, 0.92], mouthAsym: [-0.85, 0.85],
  snarl: [0, 0.85], teeth: [0, 0.95], blush: [0, 0.9], sweat: [0, 1], vein: [0, 0.9], tears: [0, 1], wrinkle: [0, 0.85],
};
export const emotionParams = (emo: Emotion, k = 1): FaceParams => {
  const p = EMOTIONS[emo];
  const out = { ...BASE };
  const kk = k * ACTING_STRENGTH;
  (Object.keys(BASE) as (keyof FaceParams)[]).forEach((key) => {
    if (p[key] === undefined || key === 'blinkRate' || key === 'gazeX' || key === 'gazeY' || key === 'talk') {
      if (p[key] !== undefined) out[key] = p[key] as number;
      return;
    }
    const v = BASE[key] + ((p[key] as number) - BASE[key]) * kk;
    const lim = LIMITS[key];
    out[key] = lim ? Math.max(lim[0], Math.min(lim[1], v)) : v;
  });
  return out;
};
const mix = (a: FaceParams, b: FaceParams, t: number): FaceParams => {
  const o = { ...a };
  (Object.keys(a) as (keyof FaceParams)[]).forEach((key) => (o[key] = a[key] + (b[key] - a[key]) * t));
  return o;
};

// ---------------------------------------------------------------------------
// Expression track: timed emotion keys + automatic micro-acting
// ---------------------------------------------------------------------------
export type FaceKey = {
  t: number; // seconds (shot-local)
  emo: Emotion;
  k?: number; // intensity (default 1; up to ~1.3 for big beats)
  talk?: boolean; // this character speaks while the key holds
  gaze?: [number, number];
  beat?: boolean; // brow flick on arrival
  blend?: number; // seconds to blend in (default 0.22; snaps for shock/pain/roar)
};
const SNAPPY: Emotion[] = ['shocked', 'scared', 'roar', 'pain', 'laugh', 'furious'];

export const faceAt = (keys: FaceKey[], t: number, f: number, seed = 1, voice?: (t: number) => number): FaceParams => {
  if (!keys.length) return { ...BASE };
  const sorted = [...keys].sort((a, b) => a.t - b.t);
  let i = 0;
  while (i < sorted.length - 1 && sorted[i + 1].t <= t) i++;
  const cur = sorted[i];
  const prev = sorted[Math.max(0, i - 1)];
  const blend = cur.blend ?? (SNAPPY.includes(cur.emo) ? 0.09 : 0.22);
  const kIn = i === 0 ? 1 : easeInOut(interpolate(t, [cur.t, cur.t + blend], [0, 1], clamp));
  let p = mix(emotionParams(prev.emo, prev.k ?? 1), emotionParams(cur.emo, cur.k ?? 1), kIn);
  if (cur.gaze) p = { ...p, gazeX: cur.gaze[0], gazeY: cur.gaze[1] };
  // eye darts (saccades)
  const slot = Math.floor(t / 1.5 + rnd(seed) * 0.5);
  if (rnd(slot * 7 + seed) > 0.35) {
    p.gazeX += (rnd(slot * 3 + seed) - 0.5) * 0.45;
    p.gazeY += (rnd(slot * 5 + seed) - 0.5) * 0.25;
  }
  // brow flick on beats / when a speaking key starts
  const ft = t - cur.t;
  if ((cur.beat || cur.talk) && ft >= 0 && ft < 0.4) p.browRaise += Math.sin((ft / 0.4) * Math.PI) * (p.browAngle > 0.8 ? -0.35 : 0.45);
  // anger trembles a little; open mouths breathe
  if (p.vein > 0.5) p.browRaise += Math.sin(f * 1.7 + seed) * 0.06;
  if (p.mouthOpen > 0.3) p.mouthOpen += Math.sin(f * 0.12 + seed) * 0.05;
  if (cur.talk) {
    const v = voice ? voice(t) : Math.abs(Math.sin(f * 0.62 + seed)) * (0.55 + 0.45 * Math.abs(Math.sin(f * 0.21)));
    p.talk = Math.max(p.talk, v);
  }
  return p;
};

const blinkAt = (f: number, rate: number, seed: number) => {
  if (rate <= 0.01) return 0;
  const period = Math.max(18, Math.round(FPS / rate));
  const n = Math.floor((f + seed * 13) / period);
  const ph = (f + seed * 13) % period;
  const d = ph - Math.floor(rnd(n + seed) * period * 0.3);
  const one = (x: number) => (x >= 0 && x < 5 ? [0.4, 1, 1, 0.55, 0.15][x] : 0);
  return Math.max(one(d), rnd(n * 3 + seed) > 0.75 ? one(d - 7) : 0);
};

// ---------------------------------------------------------------------------
// Drawing
// ---------------------------------------------------------------------------
export type FaceStyle = {
  ink?: string;
  iris?: [string, string]; // canon eye colour (top, bottom)
  lip?: string; // closed-mouth line / lip tint
  glow?: boolean; // glowing god eyes (no pupil)
  browColor?: string;
  browW?: number;
  eyeW?: number; // eye half-width (default 10)
  masculine?: boolean; // adult male proportions: narrower almond eyes, lower straight brows, natural un-lipsticked mouth
};

export const ExprFace: React.FC<{ p: FaceParams; g: FaceGeo; style?: FaceStyle; seed?: number }> = ({ p, g, style = {}, seed = 1 }) => {
  const uid = React.useId().replace(/[^a-zA-Z0-9]/g, '');
  const isAnime = useLook().name === 'anime';
  const ink = isAnime ? '#181422' : (style.ink ?? '#14110F');
  const [irisT, irisB] = style.iris ?? ['#8B5A2B', '#3B2412'];
  const W = style.eyeW ?? 10;
  const blink = blinkAt(g.f, p.blinkRate, seed);
  const gid = `fx-iris-${uid}`;
  const angry = Math.max(0, p.browAngle - 0.4);

  const masc = !!style.masculine;
  const eye = (cx: number, sx: number, side: -1 | 1) => {
    // side: -1 = screen-left eye (inner corner on its right)
    const w = W * sx * (isAnime ? 1.08 : 1);
    const wide = Math.max(0, -p.lid);
    const squint = Math.max(0, p.lid);
    const openTop = Math.max(0.08, (1 + wide * (masc ? 0.34 : 0.48) - squint * 0.62) * (1 - blink));
    const topY = (isAnime ? (masc ? -3.4 : -5.8) : (masc ? -3.6 : -6.8)) * openTop;
    const botY = Math.max(topY + 0.8, (isAnime ? (masc ? 2.6 : 4.2) : (masc ? 2.8 : 5.1)) * (1 + wide * 0.22) * (1 - p.cheek * 0.52 - p.glare * 0.2) * (1 - blink * 0.9));
    // glare: inner end of the upper lid pulled down → focused or fierce upper lid
    const inner = -side; // +1 → inner corner at +x
    const slant = p.glare * (masc ? 2.1 : 2.5) * (1 - blink);
    const tInnerY = topY * 1.05 + slant; // near inner corner
    const tOuterY = topY * (masc ? 1.0 : 1.15) - slant * 0.35;
    const xin = inner * w;
    const xout = -inner * w;
    const top = (isAnime || masc)
      ? `M ${xout} ${isAnime && !masc ? -0.5 : 0} L ${xout * 0.48} ${tOuterY} Q 0 ${(tOuterY + tInnerY) / 2} ${xin * 0.55} ${tInnerY} L ${xin} ${-0.2 + slant * 0.2}`
      : `M ${xout} 0 Q ${xout * 0.45} ${tOuterY * 1.2} 0 ${(tOuterY + tInnerY) / 2 * 1.12} Q ${xin * 0.55} ${tInnerY * 1.05} ${xin} ${-0.6 + slant * 0.25}`;
    const bottom = (isAnime || masc)
      ? `Q ${xin * 0.3} ${botY} ${-xin * 0.15} ${botY} L ${xout * 0.65} ${botY * 0.65} L ${xout} 0`
      : `Q ${xin * 0.3} ${botY * 1.12} ${-xin * 0.15} ${botY} Q ${xout * 0.7} ${botY * 0.8} ${xout} 0`;
    const shape = `${top} ${bottom} Z`;
    const gx = p.gazeX * 3.8 * sx;
    const gy = p.gazeY * (masc ? 2.0 : 2.6);
    const ir = isAnime ? (masc ? 3.1 : 3.9) : (masc ? 3.0 : 4.4);
    const cid = `fx-eye-${uid}-${side}`;
    return (
      <g transform={`translate(${cx} ${g.eyeY})`}>
        <clipPath id={cid}>
          <path d={shape} />
        </clipPath>
        <path d={shape} fill={isAnime ? '#FAFBFD' : '#F8FAFC'} />
        <g clipPath={`url(#${cid})`}>
          <rect x={-w - 2} y={-10} width={w * 2 + 4} height={isAnime ? 4.8 + p.glare * 2.2 : 4.2 + p.glare * 2.2} fill={isAnime ? '#2D354A' : '#000'} opacity={isAnime ? 0.24 + p.glare * 0.14 : 0.12 + p.glare * 0.14} />
          {style.glow ? (
            <circle cx={gx} cy={gy} r={ir + 1} fill="#FFFFFF" />
          ) : isAnime ? (
            <>
              <ellipse cx={gx} cy={gy + 0.3} rx={ir * 0.92} ry={ir * 1.08} fill={`url(#${gid})`} />
              {/* anime bottom iris bounce highlight crescent */}
              <ellipse cx={gx} cy={gy + ir * 0.65} rx={ir * 0.56} ry={ir * 0.26} fill={irisT} opacity={0.85} />
              <ellipse cx={gx} cy={gy + 0.1} rx={ir * 0.44 * p.pupil} ry={ir * 0.52 * p.pupil} fill="#090810" />
              <circle cx={gx - ir * 0.36} cy={gy - ir * 0.38} r={masc ? 1.1 : 1.4} fill="#FFFFFF" />
              <circle cx={gx + ir * 0.36} cy={gy + ir * 0.42} r={0.55} fill="#FFFFFF" opacity={0.9} />
            </>
          ) : (
            <>
              <circle cx={gx} cy={gy} r={ir} fill={`url(#${gid})`} />
              <circle cx={gx} cy={gy} r={(masc ? 1.8 : 2.05) * p.pupil} fill="#0B090A" />
              <circle cx={gx - 1.2} cy={gy - 1.3} r={masc ? 0.95 : 1.35} fill="#FFFFFF" opacity={masc ? 0.9 : 1} />
              {!masc && <circle cx={gx + 1.4} cy={gy + 1.3} r={0.7} fill="#FFFFFF" opacity={0.85} />}
            </>
          )}
        </g>
        {isAnime && <path d={`M ${xout * 0.85} ${topY * 0.7 - 2.2} Q 0 ${topY * 1.35 - 2.4} ${xin * 0.8} ${tInnerY - 1.8}`} fill="none" stroke={ink} strokeWidth={0.8} opacity={0.45} />}
        <path d={top} fill="none" stroke={ink} strokeWidth={(isAnime ? (masc ? 2.6 : 3.2) : (masc ? 2.5 : 3)) + p.glare * 0.8} strokeLinecap="round" strokeLinejoin="round" />
        {isAnime && !masc && <path d={`M ${xout} -0.5 L ${xout - side * 3.0} -2.2`} stroke={ink} strokeWidth={2.0} strokeLinecap="round" />}
        <path d={isAnime ? `M ${xout * 0.45} ${botY * 0.78} Q 0 ${botY * 1.05} ${xin * 0.4} ${botY * 0.88}` : `M ${xin} ${(masc ? -0.4 : -0.6) + slant * 0.2} ${bottom}`} fill="none" stroke={ink} strokeWidth={isAnime ? 0.95 : (masc ? 1.1 : 1.3) + p.glare * 0.7} opacity={isAnime ? 0.65 : 0.72 + p.glare * 0.2} strokeLinecap="round" />
        {p.cheek > 0.25 && <path d={`M ${-w * 0.8} ${botY + 3} Q 0 ${botY + 5.5} ${w * 0.8} ${botY + 2.5}`} fill="none" stroke={ink} strokeWidth={1.1} opacity={(p.cheek - 0.25) * 0.9} />}
        {p.tears > 0.05 && (
          <g opacity={p.tears}>
            <ellipse cx={0} cy={botY + 0.5} rx={w * 0.7} ry={1.6} fill="#BFE3FF" opacity={0.85} />
            <path d={`M ${-inner * w * 0.3} ${botY + 1} Q ${-inner * w * 0.5} ${botY + 9 + ((g.f * 0.6 + seed * 5) % 14)} ${-inner * w * 0.2} ${botY + 22}`} stroke="#9FD3FF" strokeWidth={2.2} fill="none" strokeLinecap="round" opacity={0.85} />
          </g>
        )}
      </g>
    );
  };

  const brow = (cx: number, sx: number, side: -1 | 1) => {
    const w = W * sx;
    const raise = p.browRaise * (masc ? 3.8 : 4.5) + (side === 1 ? p.browAsym * 3.6 : -p.browAsym * 1.1);
    const browBase = masc ? 7.1 : 11.2;
    // clamp: inner end sits lower and flatter for masculine bone structure
    const innerY = Math.min(g.eyeY - (masc ? 5.2 : 8) - Math.max(0, p.glare) * 0.4, g.eyeY - browBase - raise + p.browAngle * 3.8 + angry * 1.4);
    const outerY = g.eyeY - (masc ? 7.4 : 11.5) - raise - p.browAngle * 1.6;
    const midY = Math.min(innerY, outerY) - (masc ? 0.5 : 1.8) + p.browAngle * 0.35;
    const inX = cx - side * w * (0.96 - angry * 0.12);
    const outX = cx + side * w * (masc ? 1.24 : 1.16);
    const col = style.browColor ?? ink;
    const bw = (style.browW ?? (masc ? 4.2 : 3.4)) * (1 + angry * 0.08);
    return isAnime ? (
      <path
        d={`M ${inX} ${innerY + bw * 0.4} L ${cx} ${midY - bw * 0.25} L ${outX} ${outerY} L ${cx} ${midY + bw * 0.28} L ${inX} ${innerY - bw * 0.45} Z`}
        fill={col}
      />
    ) : (
      <g>
        <path d={`M ${inX} ${innerY} Q ${cx} ${midY} ${outX} ${outerY}`} stroke={col} strokeWidth={bw} fill="none" strokeLinecap="round" />
        <path d={`M ${inX} ${innerY} Q ${(inX + cx) / 2} ${midY + 0.4} ${cx} ${(innerY + midY) / 2}`} stroke={col} strokeWidth={bw * 1.1} fill="none" strokeLinecap="round" />
      </g>
    );
  };

  // mouth (real sculpted upper & lower lips, moderated jaw drop) ----------
  const ms = g.mouthScaleX ?? 1;
  const open = Math.max(0, Math.min(0.95, p.mouthOpen + p.talk * 0.48));
  const mw = (masc ? 9.4 : 8.6) * p.mouthWidth * ms;
  const cy = -p.mouthCurve * 3.6;
  const lY = cy + p.mouthAsym * 3.0 + p.snarl * 1.8;
  const rY = cy - p.mouthAsym * 3.0 + p.snarl * 1.8;
  const topLip = -open * 1.6 - Math.max(0, p.mouthCurve) * 0.6 - p.snarl * 2.4;
  const botLip = open * 10.2 + Math.max(0, p.mouthCurve) * open * 3.2 + p.mouthCurve * 1.4 + p.snarl * 1.2;
  // taut upper lip (subtle curve on high snarl, never a primate M-snout bump)
  const upper = p.snarl > 0.45
    ? `M ${-mw} ${lY} Q ${-mw * 0.45} ${topLip - 0.8} 0 ${topLip - 0.2} Q ${mw * 0.45} ${topLip - 0.8} ${mw} ${rY}`
    : `M ${-mw} ${lY} Q 0 ${topLip - 0.8} ${mw} ${rY}`;
  const lower = `Q 0 ${botLip + 1.4} ${-mw} ${lY}`;
  const lip = style.lip ?? '#B87862';
  const mclip = `fx-mouth-${uid}`;
  const showOpen = open > 0.06 || p.snarl > 0.35;
  const midSeamY = (lY + rY) * 0.5 + p.mouthCurve * 2.6;
  const mouth = showOpen ? (
    <g>
      {/* outer lip rim: tinted & fuller on female/neutral rigs, subtle skin-plane on male */}
      <path
        d={`M ${-mw * 1.04} ${lY} Q ${-mw * 0.3} ${topLip - (masc ? 1.5 : 2.4)} 0 ${topLip - (masc ? 1.0 : 1.4)} Q ${mw * 0.3} ${topLip - (masc ? 1.5 : 2.4)} ${mw * 1.04} ${rY} Q 0 ${botLip + (masc ? 2.6 : 4.2)} ${-mw * 1.04} ${lY} Z`}
        fill={lip}
        opacity={masc ? 0.34 : 0.74}
      />
      <path d={`${upper} ${lower} Z`} fill="#421214" stroke={ink} strokeWidth={1.6} strokeLinejoin="round" />
      {p.teeth > 0.1 && (
        <g opacity={Math.min(1, p.teeth * 1.2)}>
          <clipPath id={mclip}>
            <path d={`${upper} ${lower} Z`} />
          </clipPath>
          <g clipPath={`url(#${mclip})`}>
            <rect x={-mw} y={topLip - 3.5} width={mw * 2} height={4.0 + 1.8 * p.teeth + p.snarl * 1.1} fill="#F4F1EA" />
            {[-0.45, 0, 0.45].map((k) => (
              <line key={k} x1={mw * k} y1={topLip - 2.5} x2={mw * k} y2={topLip + 1.6 + p.snarl * 1.0} stroke="#C9C2B4" strokeWidth={0.7} />
            ))}
            {p.teeth > 0.65 && <rect x={-mw} y={botLip - 2.6} width={mw * 2} height={2.8} fill="#E8E2D6" />}
          </g>
        </g>
      )}
      {open > 0.38 && <ellipse cx={0} cy={botLip - 1.2} rx={mw * 0.4} ry={1.4} fill="#B8494A" opacity={0.75} />}
    </g>
  ) : masc ? (
    <g>
      {/* masculine closed mouth: broken crisp anime line or subtle plane + sharp lower-lip shadow crescent */}
      {!isAnime && (
        <path
          d={`M ${-mw * 0.85} ${lY} Q ${-mw * 0.35} ${midSeamY - 1.7} 0 ${midSeamY - 1.3} Q ${mw * 0.35} ${midSeamY - 1.7} ${mw * 0.85} ${rY} Q 0 ${midSeamY + 0.1} ${-mw * 0.85} ${lY} Z`}
          fill="#9D6F56"
          opacity={0.32}
        />
      )}
      {isAnime ? (
        <>
          <path d={`M ${-mw} ${lY} L ${-mw * 0.16} ${midSeamY}`} fill="none" stroke={ink} strokeWidth={1.7} strokeLinecap="round" />
          <path d={`M ${mw * 0.14} ${midSeamY} L ${mw} ${rY}`} fill="none" stroke={ink} strokeWidth={1.7} strokeLinecap="round" />
        </>
      ) : (
        <path d={`M ${-mw} ${lY} Q 0 ${midSeamY} ${mw} ${rY}`} fill="none" stroke={ink} strokeWidth={1.9} strokeLinecap="round" opacity={0.88} />
      )}
      <path
        d={`M ${-mw * 0.44} ${midSeamY + 2.8} Q 0 ${midSeamY + 3.9} ${mw * 0.44} ${midSeamY + 2.8}`}
        fill="none"
        stroke="#8C6048"
        strokeWidth={isAnime ? 1.5 : 1.1}
        opacity={isAnime ? 0.55 : 0.38}
        strokeLinecap="round"
      />
      {p.teeth > 0.3 && <path d={`M ${-mw * 0.65} ${midSeamY + 0.4} L ${mw * 0.65} ${midSeamY + 0.4}`} stroke="#F4F1EA" strokeWidth={1.4} opacity={p.teeth} />}
    </g>
  ) : (
    <g>
      {/* female/general sculpted lips with cupid's bow upper lip + fuller lower lip */}
      <path
        d={`M ${-mw * 0.94} ${lY} Q ${-mw * 0.42} ${midSeamY - 2.3} ${-mw * 0.16} ${midSeamY - 2.0} Q 0 ${midSeamY - 1.2} ${mw * 0.16} ${midSeamY - 2.0} Q ${mw * 0.42} ${midSeamY - 2.3} ${mw * 0.94} ${rY} Q 0 ${midSeamY + 0.2} ${-mw * 0.94} ${lY} Z`}
        fill={lip}
        opacity={0.78}
      />
      <path
        d={`M ${-mw * 0.72} ${midSeamY + 0.1} Q 0 ${midSeamY + 3.6} ${mw * 0.72} ${midSeamY + 0.1} Q 0 ${midSeamY + 1.0} ${-mw * 0.72} ${midSeamY + 0.1} Z`}
        fill={lip}
        opacity={0.62}
      />
      <path
        d={`M ${-mw * 0.45} ${midSeamY + 3.5} Q 0 ${midSeamY + 4.4} ${mw * 0.45} ${midSeamY + 3.5}`}
        fill="none"
        stroke={ink}
        strokeWidth={0.9}
        opacity={0.22}
        strokeLinecap="round"
      />
      <path d={`M ${-mw} ${lY} Q 0 ${midSeamY} ${mw} ${rY}`} fill="none" stroke={ink} strokeWidth={1.7} strokeLinecap="round" opacity={0.86} />
      {p.teeth > 0.3 && <path d={`M ${-mw * 0.65} ${midSeamY + 0.4} L ${mw * 0.65} ${midSeamY + 0.4}`} stroke="#F4F1EA" strokeWidth={1.4} opacity={p.teeth} />}
    </g>
  );
  const smileLines = p.mouthCurve > 0.4 && (
    <g stroke={ink} strokeWidth={1.1} fill="none" opacity={(p.mouthCurve - 0.4) * 1.2}>
      <path d={`M ${-mw - 2} ${lY - 4} Q ${-mw - 4} ${lY} ${-mw - 1.5} ${lY + 3}`} />
      <path d={`M ${mw + 2} ${rY - 4} Q ${mw + 4} ${rY} ${mw + 1.5} ${rY + 3}`} />
    </g>
  );
  // light tension creases at mouth corners (never tall ape snout parentheses)
  const snarlLines = p.snarl > 0.35 && (
    <g stroke={ink} strokeWidth={1.0} fill="none" opacity={Math.min(0.28, (p.snarl - 0.3) * 0.45)} strokeLinecap="round">
      <path d={`M ${-mw - 1.5} ${lY - 2} Q ${-mw - 3} ${lY} ${-mw - 1.2} ${lY + 2.5}`} />
      <path d={`M ${mw + 1.5} ${rY - 2} Q ${mw + 3} ${rY} ${mw + 1.2} ${rY + 2.5}`} />
    </g>
  );

  const cx = (g.leftEyeX + g.rightEyeX) / 2;
  const noseY = (g.eyeY + g.mouthY) / 2;
  return (
    <g>
      <defs>
        <linearGradient id={gid} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={irisT} />
          <stop offset="100%" stopColor={irisB} />
        </linearGradient>
      </defs>
      {p.wrinkle > 0.08 && (
        <g stroke={ink} strokeWidth={1.05} fill="none" opacity={Math.min(0.36, p.wrinkle * 0.42)} strokeLinecap="round">
          {p.browAngle > 0.5 ? (
            // anger: crisp tiny twin frown tension ticks between inner brows
            <path d={`M ${cx - 2.2} ${g.eyeY - 10} L ${cx - 1.4} ${g.eyeY - 14.5} M ${cx + 2.2} ${g.eyeY - 10} L ${cx + 1.4} ${g.eyeY - 14.5}`} />
          ) : (
            <>
              <path d={`M ${cx - 10} ${g.eyeY - 21} Q ${cx} ${g.eyeY - 23 + p.browAngle * 1.6} ${cx + 10} ${g.eyeY - 21}`} />
            </>
          )}
        </g>
      )}
      {/* subtle bridge tension only at very high snarl; never ape nostril squiggles */}
      {p.snarl > 0.5 && (
        <g stroke={ink} strokeWidth={1.0} fill="none" opacity={Math.min(0.25, (p.snarl - 0.45) * 0.5)} strokeLinecap="round">
          <path d={`M ${cx - 4} ${noseY - 6} Q ${cx} ${noseY - 7.5} ${cx + 4} ${noseY - 6}`} />
        </g>
      )}
      {p.blush > 0.05 && (
        <g opacity={p.blush * 0.55}>
          <ellipse cx={g.leftEyeX - 2} cy={g.eyeY + 11} rx={7} ry={3.4} fill="#F0605A" />
          <ellipse cx={g.rightEyeX + 2} cy={g.eyeY + 11} rx={7} ry={3.4} fill="#F0605A" />
        </g>
      )}
      {eye(g.leftEyeX, g.scaleL ?? 1, -1)}
      {eye(g.rightEyeX, g.scaleR ?? 1, 1)}
      {brow(g.leftEyeX, g.scaleL ?? 1, -1)}
      {brow(g.rightEyeX, g.scaleR ?? 1, 1)}
      <g transform={`translate(${g.mouthX} ${g.mouthY})`}>
        {smileLines}
        {snarlLines}
        {mouth}
      </g>
      {p.vein > 0.05 && (
        <g transform={`translate(${g.rightEyeX + 14} ${g.eyeY - 22}) scale(${1 + 0.15 * Math.sin(g.f * 0.5)})`} opacity={p.vein} stroke="#C0261E" strokeWidth={2.4} fill="none" strokeLinecap="round">
          <path d="M -5 -2 Q -1 -1 -1 -5 M 5 -2 Q 1 -1 1 -5 M -5 2 Q -1 1 -1 5 M 5 2 Q 1 1 1 5" />
        </g>
      )}
      {p.sweat > 0.05 && (
        <g transform={`translate(${g.leftEyeX - 16} ${g.eyeY - 14 + ((g.f * 0.4 + seed * 3) % 10)})`} opacity={p.sweat}>
          <path d="M 0 -6 Q 4 0 3 3 A 3.2 3.2 0 0 1 -3 3 Q -4 0 0 -6 Z" fill="#BFE3FF" stroke={ink} strokeWidth={1} />
          <circle cx={-0.8} cy={1} r={0.9} fill="#fff" />
        </g>
      )}
    </g>
  );
};

/** A rig `faceRender` driven by an expression track: (shot-local seconds, geometry) → face. */
export const acting =
  (keys: FaceKey[], style?: FaceStyle, opts: { seed?: number; voice?: (t: number) => number } = {}) =>
  (t: number, g: FaceGeo) =>
    <ExprFace p={faceAt(keys, t, g.f, opts.seed ?? 1, opts.voice)} g={g} style={style} seed={opts.seed ?? 1} />;

/** A fixed expression (stills, portraits, QA sheets). */
export const pose = (emo: Emotion, style?: FaceStyle, k = 1, seed = 1): FaceRenderHook => (g) => (
  <ExprFace p={{ ...emotionParams(emo, k), blinkRate: 0 }} g={g} style={style} seed={seed} />
);

/** Script cues → face keys. Rows of audio/script_cues.json with kind 'FACE': "furious", "Atreus laugh talk", "shocked!". */
export const faceKeysFromCues = (cues: { kind: string; cue: string; t?: number; approx_t?: number }[], shotStart = 0, who?: string): FaceKey[] =>
  cues
    .filter((c) => c.kind === 'FACE' && (!who || c.cue.toLowerCase().includes(who.toLowerCase())))
    .map((c) => {
      const words = c.cue.toLowerCase().split(/\s+/).map((w) => w.replace('!', ''));
      const emo = (words.find((w) => w in EMOTIONS) ?? 'neutral') as Emotion;
      return { t: (c.t ?? c.approx_t ?? 0) - shotStart, emo, talk: words.includes('talk'), beat: c.cue.includes('!') };
    });

/** Universal QA: every emotion on the project's real character head (render at 1920x1080). */
export const EmotionSheet: React.FC<{ face: (emo: Emotion) => React.ReactNode; cols?: number; title?: string }> = ({ face, cols = 5 }) => {
  const rows = Math.ceil(EMOTION_LIST.length / cols);
  const cw = 1920 / cols;
  const ch = 1080 / rows;
  return (
    <AbsoluteFill style={{ background: '#1A1820' }}>
      {EMOTION_LIST.map((emo, i) => (
        <div key={emo} style={{ position: 'absolute', left: (i % cols) * cw, top: Math.floor(i / cols) * ch, width: cw, height: ch, overflow: 'hidden', outline: '3px solid #111', background: '#2A2734' }}>
          <svg width={cw} height={ch} viewBox={`0 0 ${cw} ${ch}`}>
            <g transform={`translate(${cw / 2} ${ch / 2})`}>{face(emo)}</g>
          </svg>
          <div style={{ position: 'absolute', left: 12, bottom: 8, color: '#fff', font: '700 26px Bahnschrift', textShadow: '0 0 6px #000' }}>{emo.toUpperCase()}</div>
        </div>
      ))}
    </AbsoluteFill>
  );
};
