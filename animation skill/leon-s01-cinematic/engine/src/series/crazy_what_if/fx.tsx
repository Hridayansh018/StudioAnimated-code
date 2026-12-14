// Crazy What If — shared look + motion primitives for the series overlays and maps.
// Series-only: import from crazy-what-if episodes (and ./overlays, ./maps) only.
import React from 'react';
import { interpolate, spring } from 'remotion';
import { BOUNCE, FPS, SPRING, clamp } from '../../theme';

// ---------------------------------------------------------------------------
// Tokens
// ---------------------------------------------------------------------------
export const CWI = {
  ink: '#14110F',
  inkSoft: '#3a302a',
  paper: '#F3E9D2',
  paperWarm: '#EFE2C4',
  paperShade: '#DCCDAA',
  paperLine: '#B9A983',
  white: '#FBF8F1',
  manila: '#D9B77A',
  manilaDark: '#B08A4C',
  red: '#C8322B',
  redDark: '#8E1F1A',
  yellow: '#F5C542',
  gold: '#E8B865',
  night: '#0B0A0C',
  marker: '#D7261E',
  tape: 'rgba(238, 228, 196, 0.86)',
  sepia: '#C9A27A',
  // maps
  land: '#E8DCBC',
  landShade: '#D8C79F',
  water: '#8FB9C4',
  waterDeep: '#6E9DAA',
  waterLight: '#B7D3D8',
  road: '#F8F1DE',
  roadEdge: '#C4B184',
};

export const FONT = {
  display: 'Georgia, "Bookman Old Style", "Book Antiqua", serif',
  caps: 'Impact, "Arial Black", "Bahnschrift", sans-serif',
  cond: 'Bahnschrift, "Arial Narrow", "Segoe UI", sans-serif',
  hand: '"Segoe Print", "Ink Free", "Comic Sans MS", cursive',
  type: '"Courier New", Courier, monospace',
  // reference typography (STYLE_REFERENCE.md §12) — all installed with Windows / Office
  heavy: '"Segoe UI Black", "Arial Black", "Franklin Gothic Heavy", sans-serif', // key phrases, names
  aside: '"Segoe UI Semibold", "Segoe UI", Bahnschrift, sans-serif', // (parenthetical jokes)
  titling: '"Perpetua Titling MT", "Copperplate Gothic Bold", Georgia, serif', // source tags, badges
};

/** Type colours: white fill, thin warm-black edge, soft blurred drop shadow (filter `cwi-type-shadow`). */
export const TYPE = { fill: '#FFFFFF', edge: '#1A1412', edgeW: 3.5, gold: '#E9C46A', red: '#D7261E' };

/** Measured caption pop: 40% → 112% → 100% over ~8 frames (STYLE_REFERENCE.md §12). */
export const popScale = (local: number, len = 8) =>
  local <= 0 ? 0.4 : interpolate(local, [0, len * 0.5, len], [0.4, 1.12, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: (t) => 1 - Math.pow(1 - t, 2) });

export const INK_W = 6; // outline weight at 1080p (series look: bold uniform ink)

// ---------------------------------------------------------------------------
// Easing / timing
// ---------------------------------------------------------------------------
export const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);
export const easeIn = (t: number) => t * t * t;
export const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
export const backOut = (t: number, k = 1.70158) => 1 + (k + 1) * Math.pow(t - 1, 3) + k * Math.pow(t - 1, 2);

/** Linear 0→1 over [a, a+d] frames. */
export const ramp = (f: number, a: number, d: number) => interpolate(f, [a, a + Math.max(1, d)], [0, 1], clamp);

export type ExitKind = 'drop' | 'pop' | 'fade' | 'slide';
export type Life = {
  local: number; // frames since entry
  p: number; // entry spring 0→1 (overshoots)
  e: number; // exit progress 0→1 (eased in)
  o: number; // opacity (entry × exit)
  on: boolean;
};

/** Entry spring + eased exit. Exit starts `exitDur` frames before `out`. */
export const life = (f: number, at: number, out?: number, cfg = BOUNCE, exitDur = 10): Life => {
  const local = f - at;
  const on = local >= 0 && (out === undefined || f < out);
  const p = local < 0 ? 0 : spring({ frame: local, fps: FPS, config: cfg });
  const e = out === undefined ? 0 : easeIn(interpolate(f, [out - exitDur, out], [0, 1], clamp));
  const o = Math.min(1, local < 0 ? 0 : 1) * (1 - Math.max(0, e - 0.6) / 0.4);
  return { local, p, e, o, on };
};

/** SVG transform for the exit motion around pivot (px,py). */
export const exitXf = (L: Life, kind: ExitKind, px: number, py: number, H = 1080) => {
  const e = L.e;
  if (e <= 0) return '';
  switch (kind) {
    case 'drop':
      return `translate(0 ${e * H * 0.9}) rotate(${e * 14} ${px} ${py})`;
    case 'slide':
      return `translate(${-e * 2200} 0)`;
    case 'pop':
      return `translate(${px} ${py}) scale(${1 - e * 0.5}) translate(${-px} ${-py})`;
    default:
      return '';
  }
};

/** Tiny idle drift for props that sit on screen (degrees). Not for character joints. */
export const idleSway = (f: number, amp = 0.5, speed = 0.05, phase = 0) => Math.sin(f * speed + phase) * amp;

export const SPR = SPRING;
export const BNC = BOUNCE;

// ---------------------------------------------------------------------------
// Misc helpers
// ---------------------------------------------------------------------------
/** Rough text width (px) so boxes can hug their labels without measuring the DOM. */
export const textW = (s: string, size: number, k = 0.56) => s.length * size * k;

/** Deterministic pseudo-random in [0,1). */
export const rnd = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

/** Per-instance unique id (hook — call before any early return). Safe when one overlay is drawn many times per page. */
export const useUid = (prefix: string) => {
  const r = React.useId();
  return `cwi-${prefix}-${r.replace(/[^a-zA-Z0-9]/g, '')}`;
};

/** Stable short id from parts (for clipPath / mask ids). */
export const uid = (...parts: (string | number)[]) =>
  'cwi-' + parts.map((p) => String(p).replace(/[^a-zA-Z0-9]/g, '')).join('-');

// ---------------------------------------------------------------------------
// Shared SVG defs (filters, patterns, gradients). Every overlay mounts this itself, so
// components stay self-sufficient; duplicate identical defs are harmless.
// ---------------------------------------------------------------------------
export const OverlayDefs: React.FC = () => (
  <defs>
    {/* paper: fibre speckle + soft age stains, multiplied over the source */}
    <filter id="cwi-grain" x="0" y="0" width="100%" height="100%" colorInterpolationFilters="sRGB">
      <feTurbulence type="fractalNoise" baseFrequency="0.8" numOctaves={2} seed={7} stitchTiles="stitch" result="n" />
      <feColorMatrix in="n" type="matrix" values="0 0 0 0 0.30  0 0 0 0 0.24  0 0 0 0 0.16  0.8 0 0 0 -0.36" result="speck" />
      <feComposite in="speck" in2="SourceGraphic" operator="in" result="speckIn" />
      <feTurbulence type="fractalNoise" baseFrequency="0.011" numOctaves={3} seed={3} result="blot" />
      <feColorMatrix in="blot" type="matrix" values="0 0 0 0 0.50  0 0 0 0 0.38  0 0 0 0 0.20  0.55 0 0 0 -0.26" result="stain" />
      <feComposite in="stain" in2="SourceGraphic" operator="in" result="stainIn" />
      <feMerge>
        <feMergeNode in="SourceGraphic" />
        <feMergeNode in="stainIn" />
        <feMergeNode in="speckIn" />
      </feMerge>
    </filter>
    {/* grain + stains ONLY (no source) — put on a full-frame rect with mix-blend-mode: multiply */}
    <filter id="cwi-grain-only" x="0" y="0" width="100%" height="100%" colorInterpolationFilters="sRGB">
      <feTurbulence type="fractalNoise" baseFrequency="0.75" numOctaves={2} seed={9} stitchTiles="stitch" result="n" />
      <feColorMatrix in="n" type="matrix" values="0 0 0 0 0.30  0 0 0 0 0.24  0 0 0 0 0.16  1.1 0 0 0 -0.47" result="speck" />
      <feTurbulence type="fractalNoise" baseFrequency="0.006" numOctaves={3} seed={2} result="blot" />
      <feColorMatrix in="blot" type="matrix" values="0 0 0 0 0.45  0 0 0 0 0.34  0 0 0 0 0.18  0.65 0 0 0 -0.29" result="stain" />
      <feMerge>
        <feMergeNode in="stain" />
        <feMergeNode in="speck" />
      </feMerge>
    </filter>
    {/* hand-drawn wobble for marker strokes and torn edges */}
    <filter id="cwi-rough" x="-10%" y="-10%" width="120%" height="120%">
      <feTurbulence type="turbulence" baseFrequency="0.04" numOctaves={2} seed={11} result="t" />
      <feDisplacementMap in="SourceGraphic" in2="t" scale={5} xChannelSelector="R" yChannelSelector="G" />
    </filter>
    {/* marker ink: wobble + slight transparency variation */}
    <filter id="cwi-marker" x="-10%" y="-10%" width="120%" height="120%">
      <feTurbulence type="turbulence" baseFrequency="0.05" numOctaves={2} seed={23} result="t" />
      <feDisplacementMap in="SourceGraphic" in2="t" scale={4} xChannelSelector="R" yChannelSelector="G" result="d" />
      <feTurbulence type="fractalNoise" baseFrequency="0.6" numOctaves={1} seed={4} result="n" />
      <feColorMatrix in="n" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  -0.9 0 0 0 1.25" result="a" />
      <feComposite in="d" in2="a" operator="in" />
    </filter>
    {/* rubber-stamp ink: blotchy coverage + edge wobble */}
    <filter id="cwi-ink" x="-10%" y="-25%" width="120%" height="150%">
      <feTurbulence type="fractalNoise" baseFrequency="0.07" numOctaves={3} seed={5} result="n" />
      <feColorMatrix in="n" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  -4.6 0 0 0 3.25" result="holes" />
      <feComposite in="SourceGraphic" in2="holes" operator="in" result="ink" />
      <feDisplacementMap in="ink" in2="n" scale={4} xChannelSelector="R" yChannelSelector="G" />
    </filter>
    {/* soft drop shadow for paper props */}
    <filter id="cwi-shadow" x="-20%" y="-20%" width="145%" height="155%">
      <feGaussianBlur in="SourceAlpha" stdDeviation={10} />
      <feOffset dx={10} dy={16} result="b" />
      <feFlood floodColor="#000" floodOpacity={0.42} />
      <feComposite in2="b" operator="in" result="s" />
      <feMerge>
        <feMergeNode in="s" />
        <feMergeNode in="SourceGraphic" />
      </feMerge>
    </filter>
    <filter id="cwi-shadow-sm" x="-30%" y="-30%" width="160%" height="170%">
      <feGaussianBlur in="SourceAlpha" stdDeviation={4} />
      <feOffset dx={4} dy={6} result="b" />
      <feFlood floodColor="#000" floodOpacity={0.45} />
      <feComposite in2="b" operator="in" result="s" />
      <feMerge>
        <feMergeNode in="s" />
        <feMergeNode in="SourceGraphic" />
      </feMerge>
    </filter>
    {/* soft drop shadow for kinetic type (reference: blurred, slightly down, ~60% black) */}
    <filter id="cwi-type-shadow" x="-15%" y="-40%" width="130%" height="190%">
      <feGaussianBlur in="SourceAlpha" stdDeviation={6} />
      <feOffset dx={0} dy={7} result="b" />
      <feFlood floodColor="#0b0806" floodOpacity={0.62} />
      <feComposite in2="b" operator="in" result="s" />
      <feMerge>
        <feMergeNode in="s" />
        <feMergeNode in="SourceGraphic" />
      </feMerge>
    </filter>
    <filter id="cwi-bloom" x="-60%" y="-60%" width="220%" height="220%" colorInterpolationFilters="sRGB">
      <feGaussianBlur in="SourceGraphic" stdDeviation={22} result="g1" />
      <feGaussianBlur in="SourceGraphic" stdDeviation={6} result="g2" />
      <feMerge>
        <feMergeNode in="g1" />
        <feMergeNode in="g2" />
        <feMergeNode in="SourceGraphic" />
      </feMerge>
    </filter>
    <filter id="cwi-glow" x="-50%" y="-50%" width="200%" height="200%">
      <feGaussianBlur in="SourceGraphic" stdDeviation={8} result="g" />
      <feMerge>
        <feMergeNode in="g" />
        <feMergeNode in="SourceGraphic" />
      </feMerge>
    </filter>
    <filter id="cwi-mono" colorInterpolationFilters="sRGB">
      <feColorMatrix type="matrix" values="0.36 0.36 0.36 0 0  0.34 0.34 0.34 0 0  0.30 0.30 0.30 0 0  0 0 0 1 0" />
      <feComponentTransfer>
        <feFuncR type="linear" slope={1.25} intercept={-0.08} />
        <feFuncG type="linear" slope={1.25} intercept={-0.08} />
        <feFuncB type="linear" slope={1.25} intercept={-0.08} />
      </feComponentTransfer>
    </filter>
    <filter id="cwi-sepia" colorInterpolationFilters="sRGB">
      <feColorMatrix type="matrix" values="0.42 0.68 0.17 0 0.05  0.35 0.62 0.15 0 0.03  0.27 0.48 0.12 0 0  0 0 0 1 0" />
    </filter>
    <pattern id="cwi-halftone" width={7} height={7} patternUnits="userSpaceOnUse" patternTransform="rotate(30)">
      <circle cx={3.5} cy={3.5} r={1.5} fill="rgba(0,0,0,0.28)" />
    </pattern>
    <pattern id="cwi-hatch" width={18} height={18} patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
      <rect width={6} height={18} fill="rgba(0,0,0,0.16)" />
    </pattern>
    <pattern id="cwi-water-lines" width={90} height={34} patternUnits="userSpaceOnUse">
      <path d="M 4 17 q 11 -7 22 0 t 22 0" fill="none" stroke="rgba(255,255,255,0.32)" strokeWidth={2.5} strokeLinecap="round" />
    </pattern>
    <linearGradient id="cwi-gloss" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0.35" stopColor="#fff" stopOpacity={0} />
      <stop offset="0.5" stopColor="#fff" stopOpacity={0.5} />
      <stop offset="0.65" stopColor="#fff" stopOpacity={0} />
    </linearGradient>
    <linearGradient id="cwi-paper-shade" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stopColor="#fff" stopOpacity={0.18} />
      <stop offset="0.55" stopColor="#fff" stopOpacity={0} />
      <stop offset="1" stopColor="#000" stopOpacity={0.12} />
    </linearGradient>
    {/* appeal fills: soft white→cream type, polished gold, ruby badge */}
    <linearGradient id="cwi-type-fill" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#FFFFFF" />
      <stop offset="0.6" stopColor="#FFFDF6" />
      <stop offset="1" stopColor="#FFE9C2" />
    </linearGradient>
    <linearGradient id="cwi-gold-fill" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#FFF1A8" />
      <stop offset="0.45" stopColor="#F2C14E" />
      <stop offset="1" stopColor="#C47F17" />
    </linearGradient>
    <linearGradient id="cwi-gold-edge" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stopColor="#FFE9A0" />
      <stop offset="0.35" stopColor="#D9A93E" />
      <stop offset="0.65" stopColor="#8C6217" />
      <stop offset="1" stopColor="#F2D27A" />
    </linearGradient>
    <linearGradient id="cwi-ruby" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#9E2A22" />
      <stop offset="0.5" stopColor="#6E1712" />
      <stop offset="1" stopColor="#3E0B09" />
    </linearGradient>
    <linearGradient id="cwi-ink-panel" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#2A2128" />
      <stop offset="1" stopColor="#0F0B0E" />
    </linearGradient>
    <linearGradient id="cwi-shine" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stopColor="#fff" stopOpacity={0} />
      <stop offset="0.5" stopColor="#fff" stopOpacity={0.75} />
      <stop offset="1" stopColor="#fff" stopOpacity={0} />
    </linearGradient>
    <radialGradient id="cwi-vignette" cx="50%" cy="50%" r="76%">
      <stop offset="0.62" stopColor="#000" stopOpacity={0} />
      <stop offset="1" stopColor="#000" stopOpacity={0.36} />
    </radialGradient>
  </defs>
);

// ---------------------------------------------------------------------------
// Small building blocks
// ---------------------------------------------------------------------------
/** Ink-outlined text (stroke painted under the fill). */
export const InkText: React.FC<React.SVGProps<SVGTextElement> & { ink?: number }> = ({ ink = 8, children, ...rest }) => (
  <text stroke={CWI.ink} strokeWidth={ink} strokeLinejoin="round" paintOrder="stroke" {...rest}>
    {children}
  </text>
);

/** Strip of translucent masking tape with torn ends. */
export const Tape: React.FC<{ x: number; y: number; w?: number; rot?: number }> = ({ x, y, w = 110, rot = -8 }) => {
  const h = 34;
  const zig = (side: 1 | -1) =>
    Array.from({ length: 6 }, (_, i) => `${(side * w) / 2 + side * (i % 2 ? -5 : 0)},${-h / 2 + (i * h) / 5}`).join(' ');
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot})`}>
      <polygon points={`${zig(-1)} ${zig(1).split(' ').reverse().join(' ')}`} fill={CWI.tape} />
      <rect x={-w / 2 + 6} y={-h / 2 + 4} width={w - 12} height={5} fill="#fff" opacity={0.35} />
    </g>
  );
};

/** A sheet of paper: soft shadow + grain + light shading + ink border. */
export const Sheet: React.FC<{
  w: number;
  h: number;
  fill?: string;
  r?: number;
  ink?: number;
  shadow?: boolean;
  children?: React.ReactNode;
}> = ({ w, h, fill = CWI.paper, r = 4, ink = INK_W, shadow = true, children }) => (
  <g filter={shadow ? 'url(#cwi-shadow)' : undefined}>
    <g filter="url(#cwi-grain)">
      <rect width={w} height={h} rx={r} fill={fill} />
    </g>
    <rect width={w} height={h} rx={r} fill="url(#cwi-paper-shade)" />
    {children}
    <rect width={w} height={h} rx={r} fill="none" stroke={CWI.ink} strokeWidth={ink} />
  </g>
);

/** Little dust puff (landing / stamp impact). */
export const Puff: React.FC<{ f: number; at: number; x: number; y: number; n?: number; spread?: number; color?: string }> = ({
  f,
  at,
  x,
  y,
  n = 9,
  spread = 90,
  color = '#e9dfc8',
}) => {
  const t = f - at;
  if (t < 0 || t > 18) return null;
  const k = t / 18;
  return (
    <g opacity={1 - k}>
      {Array.from({ length: n }).map((_, i) => {
        const a = Math.PI + (i / (n - 1)) * Math.PI;
        const d = spread * easeOut(k) * (0.6 + rnd(i + 3) * 0.6);
        return <circle key={i} cx={x + Math.cos(a) * d} cy={y + Math.sin(a) * d * 0.35} r={6 + 10 * k * rnd(i)} fill={color} />;
      })}
    </g>
  );
};

// ---------------------------------------------------------------------------
// Path sampling (routes along curved segments)
// ---------------------------------------------------------------------------
export type Pt = [number, number];
export type Sampled = {
  pts: Pt[];
  cum: number[];
  len: number;
  d: string;
  at: (t: number) => { x: number; y: number; ang: number };
  slice: (t: number) => string; // path from start to t
};

/** Turn waypoints into a smooth polyline of quadratic arcs; `bend` (+/-) bows each leg sideways. */
export const sampleRoute = (way: Pt[], bend: number | number[] = 0.18, per = 40): Sampled => {
  const pts: Pt[] = [];
  for (let i = 0; i < way.length - 1; i++) {
    const [ax, ay] = way[i];
    const [bx, by] = way[i + 1];
    const b = Array.isArray(bend) ? bend[i] ?? 0 : bend;
    const cx = (ax + bx) / 2 - (by - ay) * b;
    const cy = (ay + by) / 2 + (bx - ax) * b;
    for (let k = i ? 1 : 0; k <= per; k++) {
      const t = k / per;
      const u = 1 - t;
      pts.push([u * u * ax + 2 * u * t * cx + t * t * bx, u * u * ay + 2 * u * t * cy + t * t * by]);
    }
  }
  const cum = [0];
  for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  const len = cum[cum.length - 1] || 1;
  const idx = (t: number) => {
    const L = Math.max(0, Math.min(1, t)) * len;
    let i = 1;
    while (i < cum.length - 1 && cum[i] < L) i++;
    const seg = cum[i] - cum[i - 1] || 1;
    return { i, k: (L - cum[i - 1]) / seg };
  };
  const at = (t: number) => {
    const { i, k } = idx(t);
    const [x0, y0] = pts[i - 1];
    const [x1, y1] = pts[i];
    return { x: x0 + (x1 - x0) * k, y: y0 + (y1 - y0) * k, ang: (Math.atan2(y1 - y0, x1 - x0) * 180) / Math.PI };
  };
  const slice = (t: number) => {
    if (t <= 0) return '';
    const { i } = idx(t);
    const p = at(t);
    return `M ${pts
      .slice(0, i)
      .map((q) => q.map((v) => v.toFixed(1)).join(' '))
      .join(' L ')} L ${p.x.toFixed(1)} ${p.y.toFixed(1)}`;
  };
  const d = `M ${pts.map((q) => q.map((v) => v.toFixed(1)).join(' ')).join(' L ')}`;
  return { pts, cum, len, d, at, slice };
};

/** Smooth closed blob path (noisy circle) — coastlines, islands, lakes. */
export const blob = (cx: number, cy: number, rx: number, ry: number, seed = 1, n = 30, rough = 0.18): string => {
  const p: Pt[] = Array.from({ length: n }, (_, i) => {
    const a = (i / n) * Math.PI * 2;
    const k = 1 + (rnd(seed * 31 + i) - 0.5) * 2 * rough + Math.sin(a * 3 + seed) * rough * 0.5;
    return [cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k];
  });
  const mid = (a: Pt, b: Pt): Pt => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  let d = `M ${mid(p[n - 1], p[0]).join(' ')}`;
  for (let i = 0; i < n; i++) {
    const m = mid(p[i], p[(i + 1) % n]);
    d += ` Q ${p[i][0].toFixed(1)} ${p[i][1].toFixed(1)} ${m[0].toFixed(1)} ${m[1].toFixed(1)}`;
  }
  return d + ' Z';
};

// ---------------------------------------------------------------------------
// Appeal accents: sparkle burst on landing, a one-time shine sweep across a shape
// ---------------------------------------------------------------------------
/** Radiating spark lines + dots when something lands (≈12 frames). */
export const Burst: React.FC<{ f: number; at: number; x: number; y: number; n?: number; r0?: number; r1?: number; color?: string; dur?: number; seed?: number; width?: number }> = ({
  f,
  at,
  x,
  y,
  n = 10,
  r0 = 30,
  r1 = 120,
  color = '#FFF3C4',
  dur = 12,
  seed = 1,
  width = 7,
}) => {
  const t = f - at;
  if (t < 0 || t > dur) return null;
  const k = t / dur;
  const e = easeOut(k);
  return (
    <g pointerEvents="none" opacity={1 - k * k}>
      {Array.from({ length: n }).map((_, i) => {
        const a = (i / n) * Math.PI * 2 + (rnd(i + seed) - 0.5) * 0.4;
        const len = 0.75 + rnd(i + seed * 7) * 0.5;
        const ro = r0 + (r1 - r0) * e * len;
        const ri = r0 + (r1 - r0) * Math.max(0, e - 0.35) * len;
        return i % 3 === 2 ? (
          <circle key={i} cx={x + Math.cos(a) * ro} cy={y + Math.sin(a) * ro} r={width * 0.7 * (1 - k)} fill={color} />
        ) : (
          <line key={i} x1={x + Math.cos(a) * ri} y1={y + Math.sin(a) * ri} x2={x + Math.cos(a) * ro} y2={y + Math.sin(a) * ro} stroke={color} strokeWidth={width * (1 - k * 0.7)} strokeLinecap="round" />
        );
      })}
    </g>
  );
};

/** One light sweep across a rounded rect (or circle when `circle`) — call with the shape's own box. */
export const ShineSweep: React.FC<{ f: number; at: number; x?: number; y?: number; w: number; h: number; rx?: number; dur?: number; circle?: boolean; opacity?: number }> = ({
  f,
  at,
  x = 0,
  y = 0,
  w,
  h,
  rx = 6,
  dur = 16,
  circle,
  opacity = 0.7,
}) => {
  const id = useUid('shine');
  const t = (f - at) / dur;
  if (t < 0 || t > 1) return null;
  const band = Math.max(w, h) * 0.45;
  const bx = x - band + (w + band * 2) * easeOut(t);
  return (
    <g pointerEvents="none" style={{ mixBlendMode: 'screen' }}>
      <clipPath id={id}>{circle ? <circle cx={x + w / 2} cy={y + h / 2} r={w / 2} /> : <rect x={x} y={y} width={w} height={h} rx={rx} />}</clipPath>
      <g clipPath={`url(#${id})`}>
        <rect x={bx} y={y - h} width={band} height={h * 3} fill="url(#cwi-shine)" opacity={opacity} transform={`skewX(-22)`} />
      </g>
    </g>
  );
};
