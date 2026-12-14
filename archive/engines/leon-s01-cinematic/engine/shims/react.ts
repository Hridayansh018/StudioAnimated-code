// Tiny zero-dependency lazy-evaluated React + SVG VNode serializer for leon-s01-cinematic.
// Evaluates functional components strictly top-down inside walk() so Context Providers apply in exact React order.
export const Fragment = Symbol('Fragment');

let _uidCounter = 0;
export function resetRenderIds() { _uidCounter = 0; }

const CONTEXT_SYM = Symbol('Provider');

export function createContext<T>(defaultValue: T) {
  const ctx: { _value: T; Provider: any } = {
    _value: defaultValue,
    Provider: null,
  };
  ctx.Provider = Object.assign(
    ({ value, children }: { value: T; children?: any }) => ({
      $$v: true,
      type: CONTEXT_SYM,
      ctx,
      value,
      props: { children },
    }),
    { _isProvider: true }
  );
  return ctx;
}

export function use<T>(ctx: { _value: T }): T {
  return ctx._value;
}

export function useId(): string {
  return `r_${++_uidCounter}`;
}

export function useRef<T>(initial: T): { current: T } {
  return { current: initial };
}

export function h(type: any, props: Record<string, any> | null, ...rest: any[]): any {
  const p = props ? { ...props } : {};
  if (rest.length === 1) p.children = rest[0];
  else if (rest.length > 1) p.children = rest;
  if (type === Fragment) return p.children ?? null;
  return { $$v: true, type, props: p };
}

export const createElement = h;

const ATTR_MAP: Record<string, string> = {
  strokeWidth: 'stroke-width',
  strokeLinecap: 'stroke-linecap',
  strokeLinejoin: 'stroke-linejoin',
  strokeDasharray: 'stroke-dasharray',
  strokeDashoffset: 'stroke-dashoffset',
  strokeOpacity: 'stroke-opacity',
  strokeMiterlimit: 'stroke-miterlimit',
  fillOpacity: 'fill-opacity',
  fillRule: 'fill-rule',
  clipRule: 'clip-rule',
  clipPath: 'clip-path',
  textAnchor: 'text-anchor',
  dominantBaseline: 'dominant-baseline',
  letterSpacing: 'letter-spacing',
  fontSize: 'font-size',
  fontWeight: 'font-weight',
  fontFamily: 'font-family',
  fontStyle: 'font-style',
  stopColor: 'stop-color',
  stopOpacity: 'stop-opacity',
  floodColor: 'flood-color',
  floodOpacity: 'flood-opacity',
  paintOrder: 'paint-order',
  colorInterpolationFilters: 'color-interpolation-filters',
  pointerEvents: 'pointer-events',
  viewBox: 'viewBox',
  gradientUnits: 'gradientUnits',
  gradientTransform: 'gradientTransform',
  patternUnits: 'patternUnits',
  preserveAspectRatio: 'preserveAspectRatio',
  stdDeviation: 'stdDeviation',
  tableValues: 'tableValues',
  baseFrequency: 'baseFrequency',
  numOctaves: 'numOctaves',
  stitchTiles: 'stitchTiles',
  specularExponent: 'specularExponent',
  surfaceScale: 'surfaceScale',
  lightingColor: 'lighting-color',
};

const VOID_SVG = new Set([
  'path', 'circle', 'rect', 'line', 'ellipse', 'polygon', 'polyline', 'stop',
  'feGaussianBlur', 'feOffset', 'feFlood', 'feMorphology', 'feColorMatrix',
  'feBlend', 'feComposite', 'feTurbulence', 'feDisplacementMap', 'feFuncA',
]);

const esc = (s: any) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const camelToKebab = (s: string) => s.replace(/[A-Z]/g, (m) => '-' + m.toLowerCase());

function styleStr(st: any): string {
  if (!st) return '';
  if (typeof st === 'string') return st;
  return Object.entries(st)
    .filter(([, v]) => v !== undefined && v !== null)
    .map(([k, v]) => `${camelToKebab(k)}:${v}`)
    .join(';');
}

export function renderToSvgString(rootNode: any): string {
  const defs: string[] = [];
  let rootBg = '#0B1120';

  function walk(n: any): string {
    if (n == null || typeof n === 'boolean') return '';
    if (Array.isArray(n)) return n.map(walk).join('');
    if (typeof n !== 'object') return esc(n);
    if (!n.$$v) return '';

    if (n.type === CONTEXT_SYM) {
      const prev = n.ctx._value;
      n.ctx._value = n.value;
      try {
        return walk(n.props?.children);
      } finally {
        n.ctx._value = prev;
      }
    }

    if (typeof n.type === 'function') {
      return walk(n.type(n.props || {}));
    }

    const tag = String(n.type);
    const props = n.props || {};

    if (tag === 'div' || tag === 'AbsoluteFill') {
      if (props.style?.background) rootBg = String(props.style.background);
      return walk(props.children);
    }

    if (tag === 'defs') {
      defs.push(walk(props.children));
      return '';
    }
    if (tag === 'svg') {
      return walk(props.children);
    }

    let attrs = '';
    for (const [k, v] of Object.entries(props)) {
      if (k === 'children' || k === 'key' || k === 'ref' || v === undefined || v === null || v === false) continue;
      if (k === 'style') {
        const s = styleStr(v);
        if (s) attrs += ` style="${esc(s)}"`;
        continue;
      }
      const attrName = ATTR_MAP[k] || k;
      attrs += ` ${attrName}="${esc(v)}"`;
    }

    const inner = walk(props.children);
    if (!inner && VOID_SVG.has(tag)) return `<${tag}${attrs}/>`;
    return `<${tag}${attrs}>${inner}</${tag}>`;
  }

  const body = walk(rootNode);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1920" height="1080" viewBox="0 0 1920 1080" style="font-family:Arial, sans-serif;background:${esc(rootBg)}"><defs>${defs.join('')}</defs><rect width="1920" height="1080" fill="${esc(rootBg)}"/>${body}</svg>`;
}

export default {
  Fragment,
  createElement: h,
  createContext,
  use,
  useId,
  useRef,
};
