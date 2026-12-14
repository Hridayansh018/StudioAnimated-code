// Crazy What If — animated paper maps (series-only).
//
//   const MAP = makeMap({ seed: 4, islands: [...], places: { home: {x, y, label}, ... } });
//   <MapView f={f} map={MAP} cam={[{ at: 0, x, y, zoom: 1.6 }, { at: 40, x, y, zoom: 0.8 }]}
//            hud={<Meter .../>}>
//     <Route f={f} at={30} dur={70} map={MAP} way={['home', 'dest']} vehicle="plane" />
//     <PinDrop f={f} at={100} map={MAP} place="dest" label="Vice City" />
//     <Territory f={f} map={MAP} claims={[{ region: 'r2_1', at: 120, color: '#d7261e' }]} />
//     <RegionFocus f={f} at={160} map={MAP} region="r2_1" />
//   </MapView>
//
// Everything inside <MapView> lives in MAP SPACE and moves with the camera; icons and labels
// counter-scale so they stay a constant on-screen size. `hud` is screen space.
import React from 'react';
import { interpolate, spring, useVideoConfig } from 'remotion';
import { BOUNCE, FPS, clamp } from '../../theme';
import {
  CWI,
  FONT,
  INK_W,
  OverlayDefs,
  Pt,
  Sampled,
  blob,
  easeInOut,
  easeOut,
  life,
  ramp,
  rnd,
  sampleRoute,
  textW,
  uid,
  useUid,
} from './fx';

// ---------------------------------------------------------------------------
// Map data
// ---------------------------------------------------------------------------
export type Place = { x: number; y: number; label?: string; kind?: 'city' | 'town' | 'poi' | 'hidden' };
export type Region = { id: string; d: string; cx: number; cy: number; label?: string; pts: Pt[] };
export type MapSpec = {
  w: number;
  h: number;
  land: string[];
  lakes?: string[];
  regions: Region[];
  roads: string[];
  rivers?: string[];
  places: Record<string, Place>;
  seaLabels?: { text: string; x: number; y: number }[];
};

type Island = { x: number; y: number; rx: number; ry: number; rough?: number };

/**
 * Procedural paper map. Coordinates are map units (default 3200 x 2000).
 * Districts are a jittered grid (`r{col}_{row}`) clipped to land, so borders always match.
 */
export const makeMap = (o: {
  w?: number;
  h?: number;
  seed?: number;
  islands: Island[];
  lakes?: Island[];
  grid?: { cols: number; rows: number; names?: Record<string, string> };
  places?: Record<string, Place>;
  roads?: number; // extra random arterials
  rivers?: Pt[][];
  seaLabels?: { text: string; x: number; y: number }[];
}): MapSpec => {
  const w = o.w ?? 3200;
  const h = o.h ?? 2000;
  const seed = o.seed ?? 1;
  const land = o.islands.map((is, i) => blob(is.x, is.y, is.rx, is.ry, seed * 7 + i, 34, is.rough ?? 0.16));
  const lakes = (o.lakes ?? []).map((is, i) => blob(is.x, is.y, is.rx, is.ry, seed * 13 + i, 20, is.rough ?? 0.2));
  const places = o.places ?? {};

  // jittered vertex grid -> quads
  const cols = o.grid?.cols ?? 6;
  const rows = o.grid?.rows ?? 4;
  const V: Pt[][] = [];
  for (let c = 0; c <= cols; c++) {
    V.push([]);
    for (let r = 0; r <= rows; r++) {
      const edge = c === 0 || r === 0 || c === cols || r === rows;
      const jx = edge ? 0 : (rnd(seed * 101 + c * 17 + r) - 0.5) * (w / cols) * 0.5;
      const jy = edge ? 0 : (rnd(seed * 211 + c * 7 + r * 13) - 0.5) * (h / rows) * 0.5;
      V[c].push([(c * w) / cols + jx, (r * h) / rows + jy]);
    }
  }
  const regions: Region[] = [];
  for (let c = 0; c < cols; c++)
    for (let r = 0; r < rows; r++) {
      const pts: Pt[] = [V[c][r], V[c + 1][r], V[c + 1][r + 1], V[c][r + 1]];
      const id = `r${c}_${r}`;
      regions.push({
        id,
        pts,
        d: `M ${pts.map((p) => p.map((v) => v.toFixed(1)).join(' ')).join(' L ')} Z`,
        cx: pts.reduce((s, p) => s + p[0], 0) / 4,
        cy: pts.reduce((s, p) => s + p[1], 0) / 4,
        label: o.grid?.names?.[id],
      });
    }

  // roads: connect named places in a loose chain + random arterials
  const pv = Object.values(places).filter((p) => p.kind !== 'hidden');
  const roads: string[] = [];
  for (let i = 0; i < pv.length - 1; i++) {
    const a = pv[i];
    const b = pv[i + 1];
    roads.push(sampleRoute([[a.x, a.y], [b.x, b.y]], (rnd(seed + i) - 0.5) * 0.4, 16).d);
  }
  for (let i = 0; i < (o.roads ?? 7); i++) {
    const y0 = rnd(seed * 3 + i) * h;
    const y1 = rnd(seed * 5 + i + 20) * h;
    const x0 = rnd(seed * 9 + i) * w * 0.3;
    roads.push(`M ${x0} ${y0} C ${w * 0.35} ${y0 + (rnd(i + 3) - 0.5) * 500}, ${w * 0.65} ${y1 + (rnd(i + 7) - 0.5) * 500}, ${w} ${y1}`);
  }
  return { w, h, land, lakes, regions, roads, rivers: (o.rivers ?? []).map((r) => sampleRoute(r, 0.12, 12).d), places, seaLabels: o.seaLabels };
};

// ---------------------------------------------------------------------------
// Camera
// ---------------------------------------------------------------------------
export type Cam = { x: number; y: number; zoom: number; rot?: number };
export type CamKey = Cam & { at: number; ease?: 'inOut' | 'out' | 'linear' };

export const camAt = (f: number, keys: CamKey[]): Cam => {
  if (f <= keys[0].at) return keys[0];
  for (let i = 1; i < keys.length; i++) {
    const a = keys[i - 1];
    const b = keys[i];
    if (f <= b.at) {
      const t0 = (f - a.at) / Math.max(1, b.at - a.at);
      const t = b.ease === 'linear' ? t0 : b.ease === 'out' ? easeOut(t0) : easeInOut(t0);
      // zoom interpolates in log space so push-ins feel even
      const z = Math.exp(Math.log(a.zoom) + (Math.log(b.zoom) - Math.log(a.zoom)) * t);
      return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t, zoom: z, rot: (a.rot ?? 0) + ((b.rot ?? 0) - (a.rot ?? 0)) * t };
    }
  }
  return keys[keys.length - 1];
};

/** Camera that rides along a route head (blend 0 = stay at `base`, 1 = fully on the head). */
export const followCam = (route: Sampled, t: number, zoom: number, lead = 0.04): Cam => {
  const p = route.at(Math.min(1, t + lead));
  return { x: p.x, y: p.y, zoom };
};

type Ctx = { zoom: number; rot: number; f: number; map?: MapSpec };
const MapCtx = React.createContext<Ctx>({ zoom: 1, rot: 0, f: 0 });
const useMap = () => React.useContext(MapCtx);

/** Place children at a map point, at constant screen size (counter-scaled & counter-rotated). */
export const OnMap: React.FC<{ x: number; y: number; children: React.ReactNode; scale?: number }> = ({ x, y, children, scale = 1 }) => {
  const { zoom, rot } = useMap();
  return <g transform={`translate(${x} ${y}) rotate(${-rot}) scale(${scale / zoom})`}>{children}</g>;
};

const resolve = (map: MapSpec | undefined, w: Pt | string): Pt => {
  if (typeof w !== 'string') return w;
  const p = map?.places[w];
  if (!p) throw new Error(`map has no place '${w}'`);
  return [p.x, p.y];
};

// ---------------------------------------------------------------------------
// Static layers
// ---------------------------------------------------------------------------
const MapLand: React.FC<{ map: MapSpec; tint?: boolean }> = ({ map, tint = true }) => {
  const { zoom } = useMap();
  const landId = useUid('land');
  return (
    <g>
      <clipPath id={landId}>
        {map.land.map((d, i) => (
          <path key={i} d={d} />
        ))}
      </clipPath>
      {/* coastline ripples (classic contour rings) */}
      {[110, 70, 36].map((sw, k) =>
        map.land.map((d, i) => (
          <path key={`${k}-${i}`} d={d} fill="none" stroke={CWI.waterLight} strokeWidth={sw} strokeLinejoin="round" opacity={0.18 + k * 0.16} />
        )),
      )}
      {map.land.map((d, i) => (
        <path key={i} d={d} fill={CWI.land} />
      ))}
      <g clipPath={`url(#${landId})`}>
        {/* district tints + borders */}
        {tint &&
          map.regions.map((r, i) => (
            <path key={r.id} d={r.d} fill={i % 3 === 0 ? CWI.landShade : i % 3 === 1 ? '#E2D4B0' : CWI.land} opacity={0.65} />
          ))}
        {map.regions.map((r) => (
          <path key={`b${r.id}`} d={r.d} fill="none" stroke="#a8946a" strokeWidth={2} strokeDasharray="10 8" vectorEffect="non-scaling-stroke" opacity={0.7} />
        ))}
        {/* inner shoreline shade */}
        {map.land.map((d, i) => (
          <path key={`s${i}`} d={d} fill="none" stroke="#c9b68a" strokeWidth={40} opacity={0.45} />
        ))}
        {(map.rivers ?? []).map((d, i) => (
          <path key={`rv${i}`} d={d} fill="none" stroke={CWI.water} strokeWidth={7} vectorEffect="non-scaling-stroke" strokeLinecap="round" />
        ))}
        {map.roads.map((d, i) => (
          <g key={`rd${i}`}>
            <path d={d} fill="none" stroke={CWI.roadEdge} strokeWidth={i % 3 === 0 ? 11 : 7} vectorEffect="non-scaling-stroke" strokeLinecap="round" />
            <path d={d} fill="none" stroke={CWI.road} strokeWidth={i % 3 === 0 ? 6 : 3} vectorEffect="non-scaling-stroke" strokeLinecap="round" />
          </g>
        ))}
        {(map.lakes ?? []).map((d, i) => (
          <path key={`lk${i}`} d={d} fill={CWI.water} stroke={CWI.ink} strokeWidth={3} vectorEffect="non-scaling-stroke" />
        ))}
      </g>
      {map.land.map((d, i) => (
        <path key={`o${i}`} d={d} fill="none" stroke={CWI.ink} strokeWidth={INK_W} strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
      ))}
      {/* district names: grow with the map, but never tiny */}
      {map.regions
        .filter((r) => r.label)
        .map((r) => (
          <text
            key={`l${r.id}`}
            x={r.cx}
            y={r.cy}
            textAnchor="middle"
            fontFamily={FONT.cond}
            fontWeight={700}
            fontSize={30 / Math.sqrt(zoom)}
            letterSpacing={8 / Math.sqrt(zoom)}
            fill="#8a7650"
            opacity={0.8}
          >
            {r.label.toUpperCase()}
          </text>
        ))}
      {(map.seaLabels ?? []).map((s, i) => (
        <text key={`sea${i}`} x={s.x} y={s.y} textAnchor="middle" fontFamily={FONT.display} fontStyle="italic" fontSize={46 / Math.sqrt(zoom)} letterSpacing={10 / Math.sqrt(zoom)} fill="#ffffff" opacity={0.75}>
          {s.text}
        </text>
      ))}
      {Object.entries(map.places)
        .filter(([, p]) => p.label && p.kind !== 'hidden')
        .map(([k, p]) => (
          <OnMap key={k} x={p.x} y={p.y}>
            <circle r={p.kind === 'city' ? 11 : 7} fill={CWI.white} stroke={CWI.ink} strokeWidth={4} />
            {p.kind === 'city' && <circle r={4} fill={CWI.ink} />}
            <text
              x={p.kind === 'city' ? 0 : 16}
              y={p.kind === 'city' ? 52 : -14}
              textAnchor={p.kind === 'city' ? 'middle' : 'start'}
              fontFamily={p.kind === 'city' ? FONT.caps : FONT.type}
              fontWeight={700}
              fontSize={p.kind === 'city' ? 34 : 24}
              fill={CWI.ink}
              stroke={CWI.land}
              strokeWidth={6}
              paintOrder="stroke"
              letterSpacing={p.kind === 'city' ? 1.5 : 0}
            >
              {p.kind === 'city' ? p.label.toUpperCase() : p.label}
            </text>
          </OnMap>
        ))}
    </g>
  );
};

const Compass: React.FC<{ x: number; y: number; rot: number; f: number }> = ({ x, y, rot, f }) => {
  const wob = Math.sin(f * 0.08) * 1.5;
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot + wob})`} filter="url(#cwi-shadow-sm)">
      <circle r={62} fill={CWI.paper} stroke={CWI.ink} strokeWidth={4} />
      <circle r={50} fill="none" stroke={CWI.ink} strokeWidth={1.5} opacity={0.5} />
      {[0, 90, 180, 270].map((a) => (
        <g key={a} transform={`rotate(${a})`}>
          <polygon points="0,-56 10,-8 0,0" fill={CWI.ink} />
          <polygon points="0,-56 -10,-8 0,0" fill={a === 0 ? CWI.red : CWI.paperShade} stroke={CWI.ink} strokeWidth={1.5} />
        </g>
      ))}
      <text x={0} y={-68} textAnchor="middle" fontFamily={FONT.caps} fontSize={26} fill={CWI.ink} transform={`rotate(${-(rot + wob)} 0 -78)`}>
        N
      </text>
    </g>
  );
};

const ScaleBar: React.FC<{ x: number; y: number; zoom: number; unit: string; per: number }> = ({ x, y, zoom, unit, per }) => {
  // pick a round number whose bar is 140–280 px on screen
  const steps = [1, 2, 5, 10, 20, 50, 100, 200, 500, 1000, 2000];
  const pxPerUnit = (zoom * 200) / per; // `per` units = 200 map units
  const n = steps.find((s) => s * pxPerUnit >= 140) ?? 1000;
  const len = Math.min(320, n * pxPerUnit);
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect x={-12} y={-46} width={len + 24} height={70} rx={6} fill={CWI.paper} stroke={CWI.ink} strokeWidth={3} opacity={0.92} />
      {[0, 1, 2, 3].map((i) => (
        <rect key={i} x={(i * len) / 4} y={-12} width={len / 4} height={12} fill={i % 2 ? CWI.white : CWI.ink} stroke={CWI.ink} strokeWidth={2} />
      ))}
      <text x={0} y={-20} fontFamily={FONT.type} fontWeight={700} fontSize={20} fill={CWI.ink}>
        0
      </text>
      <text x={len} y={-20} textAnchor="end" fontFamily={FONT.type} fontWeight={700} fontSize={20} fill={CWI.ink}>
        {`${n} ${unit}`}
      </text>
    </g>
  );
};

// ---------------------------------------------------------------------------
// MapView — the camera + paper finish
// ---------------------------------------------------------------------------
export const MapView: React.FC<{
  f: number;
  map: MapSpec;
  cam: CamKey[] | ((f: number) => Cam);
  children?: React.ReactNode;
  hud?: React.ReactNode;
  chrome?: boolean; // compass, scale bar, folds, vignette
  scale?: { unit: string; per: number }; // `per` units per 200 map units
  tint?: boolean;
}> = ({ f, map, cam, children, hud, chrome = true, scale = { unit: 'MI', per: 20 }, tint = true }) => {
  const { width: W, height: H } = useVideoConfig();
  const c = typeof cam === 'function' ? cam(f) : camAt(f, cam);
  const rot = c.rot ?? 0;
  const xf = `translate(${W / 2} ${H / 2}) scale(${c.zoom}) rotate(${rot}) translate(${-c.x} ${-c.y})`;
  return (
    <g>
      <OverlayDefs />
      <rect width={W} height={H} fill={CWI.water} />
      <MapCtx.Provider value={{ zoom: c.zoom, rot, f, map }}>
        <g transform={xf}>
          <rect x={-map.w} y={-map.h} width={map.w * 3} height={map.h * 3} fill={CWI.water} />
          <rect x={-map.w} y={-map.h} width={map.w * 3} height={map.h * 3} fill="url(#cwi-water-lines)" />
          <MapLand map={map} tint={tint} />
          {children}
        </g>
      </MapCtx.Provider>
      {chrome && (
        <g pointerEvents="none">
          {/* paper grain + stains multiplied over the whole map */}
          <rect width={W} height={H} fill="#fff" filter="url(#cwi-grain-only)" opacity={0.6} style={{ mixBlendMode: 'multiply' }} />
          {/* fold creases */}
          <linearGradient id="cwi-fold-v" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#000" stopOpacity={0} />
            <stop offset="0.5" stopColor="#000" stopOpacity={0.13} />
            <stop offset="0.52" stopColor="#fff" stopOpacity={0.2} />
            <stop offset="1" stopColor="#fff" stopOpacity={0} />
          </linearGradient>
          <linearGradient id="cwi-fold-h" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#000" stopOpacity={0} />
            <stop offset="0.5" stopColor="#000" stopOpacity={0.1} />
            <stop offset="0.52" stopColor="#fff" stopOpacity={0.16} />
            <stop offset="1" stopColor="#fff" stopOpacity={0} />
          </linearGradient>
          <rect x={W / 3 - 40} y={0} width={80} height={H} fill="url(#cwi-fold-v)" />
          <rect x={(2 * W) / 3 - 40} y={0} width={80} height={H} fill="url(#cwi-fold-v)" />
          <rect x={0} y={H / 2 - 40} width={W} height={80} fill="url(#cwi-fold-h)" />
          <rect width={W} height={H} fill="url(#cwi-vignette)" />
          <Compass x={W - 120} y={H - 130} rot={rot} f={f} />
          <ScaleBar x={70} y={H - 60} zoom={c.zoom} unit={scale.unit} per={scale.per} />
        </g>
      )}
      {hud}
    </g>
  );
};

// ---------------------------------------------------------------------------
// Animated map elements (map space)
// ---------------------------------------------------------------------------
const Plane: React.FC<{ s: number }> = ({ s }) => (
  <g transform={`scale(${s})`} stroke={CWI.ink} strokeWidth={4} strokeLinejoin="round">
    <path d="M 46 0 Q 40 -7 24 -7 L -34 -6 Q -44 -5 -46 0 Q -44 5 -34 6 L 24 7 Q 40 7 46 0 Z" fill={CWI.white} />
    <path d="M 10 -6 L -8 -48 L -20 -48 L -12 -6 Z" fill="#d5dde3" />
    <path d="M 10 6 L -8 48 L -20 48 L -12 6 Z" fill="#d5dde3" />
    <path d="M -30 -5 L -42 -20 L -48 -20 L -42 -4 Z" fill="#d5dde3" />
    <path d="M -30 5 L -42 20 L -48 20 L -42 4 Z" fill="#d5dde3" />
    <circle cx={30} cy={0} r={4} fill={CWI.ink} stroke="none" />
  </g>
);
const Car: React.FC<{ color: string }> = ({ color }) => (
  <g stroke={CWI.ink} strokeWidth={4} strokeLinejoin="round">
    <rect x={-30} y={-15} width={60} height={30} rx={9} fill={color} />
    <rect x={2} y={-11} width={14} height={22} rx={4} fill="#a9c7d6" />
    <rect x={-22} y={-11} width={10} height={22} rx={3} fill="#a9c7d6" />
  </g>
);
const Boat: React.FC = () => (
  <g stroke={CWI.ink} strokeWidth={4} strokeLinejoin="round">
    <path d="M 36 0 Q 20 -16 -26 -14 L -30 0 L -26 14 Q 20 16 36 0 Z" fill={CWI.white} />
    <rect x={-12} y={-7} width={20} height={14} rx={3} fill="#c9a35a" />
  </g>
);

export type Vehicle = 'plane' | 'car' | 'boat' | 'foot' | 'none';

/** Animated travel line with a vehicle riding its head. */
export const Route: React.FC<{
  f: number;
  at: number;
  dur?: number;
  out?: number;
  map?: MapSpec;
  way: (Pt | string)[];
  bend?: number | number[];
  vehicle?: Vehicle;
  style?: 'dash' | 'solid';
  color?: string;
  width?: number;
  carColor?: string;
  hideDone?: boolean; // hide the vehicle once arrived
}> = ({ f, at, dur = 60, out, map: mapProp, way, bend, vehicle = 'none', style = 'dash', color = CWI.marker, width = 7, carColor = '#d7a531', hideDone = vehicle === 'plane' }) => {
  const ctx = useMap();
  const map = mapProp ?? ctx.map;
  const pts = way.map((w) => resolve(map, w));
  const r = sampleRoute(pts, bend ?? (vehicle === 'plane' ? 0.22 : 0.08));
  const L = life(f, at, out, BOUNCE, 8);
  if (!L.on) return null;
  const t = easeInOut(ramp(f, at, dur));
  const head = r.at(t);
  const dz = ctx.zoom;
  const done = t >= 1;
  const alt = vehicle === 'plane' ? Math.sin(Math.PI * t) : 0;
  return (
    <g opacity={L.o}>
      {/* start ring */}
      <OnMap x={pts[0][0]} y={pts[0][1]}>
        <circle r={16 * Math.min(1, L.p)} fill="none" stroke={color} strokeWidth={6} />
      </OnMap>
      {vehicle === 'foot' ? (
        // footprints stamped along the path
        Array.from({ length: Math.floor((t * r.len) / (60 / dz)) }).map((_, i) => {
          const p = r.at((i * (60 / dz)) / r.len);
          const side = i % 2 ? 1 : -1;
          const a = (p.ang * Math.PI) / 180;
          return (
            <OnMap key={i} x={p.x - Math.sin(a) * side * (10 / dz)} y={p.y + Math.cos(a) * side * (10 / dz)}>
              <ellipse rx={9} ry={5} transform={`rotate(${p.ang})`} fill={CWI.ink} opacity={0.75} />
            </OnMap>
          );
        })
      ) : (
        <g>
          <path d={r.slice(t)} fill="none" stroke={CWI.ink} strokeWidth={width + 5} strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke" strokeDasharray={style === 'dash' ? '20 16' : undefined} opacity={0.35} />
          <path d={r.slice(t)} fill="none" stroke={color} strokeWidth={width} strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke" strokeDasharray={style === 'dash' ? '20 16' : undefined} />
        </g>
      )}
      {done && (
        <OnMap x={pts[pts.length - 1][0]} y={pts[pts.length - 1][1]}>
          <g transform={`scale(${spring({ frame: f - (at + dur), fps: FPS, config: BOUNCE })})`} stroke={color} strokeWidth={9} strokeLinecap="round">
            <line x1={-20} y1={-20} x2={20} y2={20} />
            <line x1={20} y1={-20} x2={-20} y2={20} />
          </g>
        </OnMap>
      )}
      {vehicle !== 'none' && vehicle !== 'foot' && !(done && hideDone) && (
        <g>
          {vehicle === 'plane' && (
            <OnMap x={head.x + (30 + alt * 60) / dz} y={head.y + (40 + alt * 90) / dz}>
              <g transform={`rotate(${head.ang})`} opacity={0.25}>
                <Plane s={1 + alt * 0.25} />
              </g>
            </OnMap>
          )}
          {vehicle === 'boat' && (
            <OnMap x={head.x} y={head.y}>
              <g transform={`rotate(${head.ang})`} opacity={0.7} stroke="#fff" strokeWidth={4} fill="none" strokeLinecap="round">
                <path d="M -34 -8 L -90 -30" />
                <path d="M -34 8 L -90 30" />
              </g>
            </OnMap>
          )}
          <OnMap x={head.x} y={head.y}>
            <g transform={`rotate(${head.ang})`} filter="url(#cwi-shadow-sm)">
              {vehicle === 'plane' ? <Plane s={1 + alt * 0.25} /> : vehicle === 'car' ? <Car color={carColor} /> : <Boat />}
            </g>
          </OnMap>
        </g>
      )}
    </g>
  );
};

/** Pin that falls, squashes, ripples and unfurls a label card. */
export const PinDrop: React.FC<{
  f: number;
  at: number;
  out?: number;
  map?: MapSpec;
  place?: string;
  x?: number;
  y?: number;
  label?: string;
  sub?: string;
  color?: string;
  icon?: 'pin' | 'star' | 'skull' | 'home' | 'flag';
  side?: 1 | -1;
}> = ({ f, at, out, map: mapProp, place, x, y, label, sub, color = CWI.red, icon = 'pin', side = 1 }) => {
  const ctx = useMap();
  const map = mapProp ?? ctx.map;
  const [px, py] = place ? resolve(map, place) : [x ?? 0, y ?? 0];
  const L = life(f, at, out, BOUNCE, 8);
  if (!L.on) return null;
  const t = L.local;
  const FALL = 9;
  const fallY = t < FALL ? -320 * (1 - Math.pow(t / FALL, 2)) : 0;
  const land = Math.max(0, t - FALL);
  const sq = t < FALL ? 1 : 1 + 0.28 * Math.exp(-land * 0.35) * Math.cos(land * 0.9);
  const shadowK = t < FALL ? 0.3 + 0.7 * (t / FALL) : 1;
  const ripple = ramp(f, at + FALL, 20);
  const card = ramp(f, at + FALL + 4, 10);
  const typed = label ? Math.floor(label.length * ramp(f, at + FALL + 8, Math.max(8, label.length * 1.4))) : 0;
  const glyph = () => {
    switch (icon) {
      case 'star':
        return <polygon points="0,-74 7,-60 22,-58 11,-48 14,-33 0,-41 -14,-33 -11,-48 -22,-58 -7,-60" fill={CWI.yellow} stroke={CWI.ink} strokeWidth={3} />;
      case 'skull':
        return (
          <g>
            <path d="M -12 -58 Q -13 -72 0 -72 Q 13 -72 12 -58 Q 12 -51 7 -49 L 6 -44 H -6 L -7 -49 Q -12 -51 -12 -58 Z" fill={CWI.white} stroke={CWI.ink} strokeWidth={2.5} />
            <circle cx={-5} cy={-59} r={3} fill={CWI.ink} />
            <circle cx={5} cy={-59} r={3} fill={CWI.ink} />
          </g>
        );
      case 'home':
        return <path d="M -13 -50 V -62 L 0 -73 L 13 -62 V -50 Z" fill={CWI.white} stroke={CWI.ink} strokeWidth={3} />;
      case 'flag':
        return <path d="M -6 -46 V -76 L 16 -68 L -6 -60" fill={CWI.white} stroke={CWI.ink} strokeWidth={3} />;
      default:
        return <circle cx={0} cy={-60} r={11} fill={CWI.white} stroke={CWI.ink} strokeWidth={3} />;
    }
  };
  const cw = label ? Math.max(textW(label, 34, 0.56), sub ? textW(sub, 20, 0.62) : 0) + 40 : 0;
  return (
    <OnMap x={px} y={py}>
      <g opacity={L.o}>
        {ripple > 0 && ripple < 1 && <ellipse rx={20 + 90 * ripple} ry={(20 + 90 * ripple) * 0.4} fill="none" stroke={color} strokeWidth={5} opacity={1 - ripple} />}
        <ellipse rx={18 * shadowK} ry={7 * shadowK} fill="rgba(0,0,0,0.35)" />
        <g transform={`translate(0 ${fallY}) scale(${1 / sq} ${sq})`}>
          <path d="M 0 0 C -10 -20 -32 -36 -32 -60 A 32 32 0 1 1 32 -60 C 32 -36 10 -20 0 0 Z" fill={color} stroke={CWI.ink} strokeWidth={5} />
          <path d="M -18 -74 A 22 22 0 0 1 4 -88" fill="none" stroke="#fff" strokeWidth={4} opacity={0.5} strokeLinecap="round" />
          {glyph()}
        </g>
        {label && card > 0 && (
          <g transform={`translate(${side * 44} -96) scale(${card})`} filter="url(#cwi-shadow-sm)">
            <rect x={side > 0 ? 0 : -cw} y={-40} width={cw} height={sub ? 82 : 58} rx={8} fill={CWI.white} stroke={CWI.ink} strokeWidth={4} />
            <text x={side > 0 ? 20 : -cw + 20} y={-1} fontFamily={FONT.caps} fontSize={34} fill={CWI.ink}>
              {label.slice(0, typed).toUpperCase()}
            </text>
            {sub && (
              <text x={side > 0 ? 20 : -cw + 20} y={30} fontFamily={FONT.type} fontWeight={700} fontSize={20} fill={CWI.inkSoft} opacity={ramp(f, at + FALL + 16, 8)}>
                {sub}
              </text>
            )}
          </g>
        )}
      </g>
    </OnMap>
  );
};

/** Districts change hands: colour floods out from the centre, hatch, border pulse, flag pops. */
export const Territory: React.FC<{
  f: number;
  map?: MapSpec;
  claims: { region: string; at: number; color: string; flag?: boolean }[];
  dur?: number;
}> = ({ f, map: mapProp, claims, dur = 22 }) => {
  const ctx = useMap();
  const map = mapProp ?? ctx.map;
  const landId = useUid('terrland');
  const base = useUid('terr');
  return (
    <g>
      <clipPath id={landId}>
        {map.land.map((d, i) => (
          <path key={i} d={d} />
        ))}
      </clipPath>
      <g clipPath={`url(#${landId})`}>
        {claims.map((c) => {
          if (f < c.at) return null;
          const r = map.regions.find((q) => q.id === c.region);
          if (!r) throw new Error(`map has no region '${c.region}'`);
          const R = Math.max(...r.pts.map((p) => Math.hypot(p[0] - r.cx, p[1] - r.cy))) * 1.05;
          const t = easeOut(ramp(f, c.at, dur));
          const id = `${base}-${c.region}-${c.at}`;
          const pulse = ramp(f, c.at + dur, 14);
          return (
            <g key={id}>
              <clipPath id={id}>
                <path d={r.d} />
              </clipPath>
              <g clipPath={`url(#${id})`}>
                <circle cx={r.cx} cy={r.cy} r={R * t} fill={c.color} opacity={0.5} />
                <circle cx={r.cx} cy={r.cy} r={R * t} fill="url(#cwi-hatch)" />
              </g>
              <path d={r.d} fill="none" stroke={c.color} strokeWidth={5 + 8 * (1 - pulse) * (t >= 1 ? 1 : 0)} vectorEffect="non-scaling-stroke" opacity={t} />
            </g>
          );
        })}
      </g>
      {claims.map((c) => {
        if (c.flag === false || f < c.at + dur * 0.6) return null;
        const r = map.regions.find((q) => q.id === c.region);
        const s = spring({ frame: f - (c.at + dur * 0.6), fps: FPS, config: BOUNCE });
        return (
          <OnMap key={`fl${c.region}${c.at}`} x={r.cx} y={r.cy}>
            <g transform={`scale(${s})`} filter="url(#cwi-shadow-sm)">
              <line x1={0} y1={0} x2={0} y2={-70} stroke={CWI.ink} strokeWidth={6} strokeLinecap="round" />
              <path d={`M 0 -70 Q 22 -78 44 -66 Q 22 -56 0 -46 Z`} fill={c.color} stroke={CWI.ink} strokeWidth={4} strokeLinejoin="round" />
            </g>
          </OnMap>
        );
      })}
    </g>
  );
};

/** Dim the map except the chosen district(s), with marching-ants outline. */
export const RegionFocus: React.FC<{ f: number; at: number; out?: number; map?: MapSpec; region: string | string[]; dim?: number; color?: string }> = ({
  f,
  at,
  out,
  map: mapProp,
  region,
  dim = 0.6,
  color = CWI.yellow,
}) => {
  const ctx = useMap();
  const map = mapProp ?? ctx.map;
  const id = useUid('focus');
  const L = life(f, at, out, BOUNCE, 10);
  if (!L.on) return null;
  const ids = Array.isArray(region) ? region : [region];
  const rs = ids.map((id) => map.regions.find((q) => q.id === id)).filter(Boolean) as Region[];
  const k = ramp(f, at, 12) * (1 - L.e);
  return (
    <g>
      <clipPath id={`${id}-land`}>
        {map.land.map((d, i) => (
          <path key={i} d={d} />
        ))}
      </clipPath>
      <mask id={id} maskUnits="userSpaceOnUse" x={-map.w} y={-map.h} width={map.w * 3} height={map.h * 3}>
        <rect x={-map.w} y={-map.h} width={map.w * 3} height={map.h * 3} fill="white" />
        <g clipPath={`url(#${id}-land)`}>
          {rs.map((r) => (
            <path key={r.id} d={r.d} fill="black" />
          ))}
        </g>
      </mask>
      <rect x={-map.w} y={-map.h} width={map.w * 3} height={map.h * 3} fill="#0b0a0c" opacity={dim * k} mask={`url(#${id})`} />
      <g clipPath={`url(#${id}-land)`}>
        {rs.map((r) => (
          <path key={r.id} d={r.d} fill="none" stroke={color} strokeWidth={14} strokeDasharray="18 12" strokeDashoffset={-f * 1.5} vectorEffect="non-scaling-stroke" opacity={k} />
        ))}
      </g>
    </g>
  );
};

/** Red marker loop drawn around a map point (map space). */
export const MapCircle: React.FC<{ f: number; at: number; x: number; y: number; r?: number; label?: string; color?: string }> = ({
  f,
  at,
  x,
  y,
  r = 70,
  label,
  color = CWI.marker,
}) => {
  const t = ramp(f, at, 12);
  if (t <= 0) return null;
  // hand-drawn loop: a little more than one turn, radius drifting outward, centred on the point
  const N = 56;
  const loop = Array.from({ length: N + 1 }, (_, i) => {
    const k = i / N;
    const a = -0.5 + k * Math.PI * 2 * 1.12;
    const rr = r * (1 + 0.05 * Math.sin(i * 0.6) + 0.1 * k);
    return `${(Math.cos(a) * rr).toFixed(1)},${(Math.sin(a) * rr * 0.86).toFixed(1)}`;
  });
  const d = `M ${loop.join(' L ')}`;
  const len = 2 * Math.PI * r * 1.3;
  return (
    <OnMap x={x} y={y}>
      <g filter="url(#cwi-marker)">
        <path d={d} fill="none" stroke={color} strokeWidth={10} strokeLinecap="round" strokeDasharray={len} strokeDashoffset={len * (1 - t)} />
        {label && (
          <text x={0} y={-r - 20} textAnchor="middle" fontFamily={FONT.hand} fontWeight={700} fontSize={38} fill={color} opacity={ramp(f, at + 8, 6)}>
            {label}
          </text>
        )}
      </g>
    </OnMap>
  );
};

// ---------------------------------------------------------------------------
// Screen-space HUD bits for maps
// ---------------------------------------------------------------------------
/** Rolling counter chip ("1,280 MI", "TERRITORY 42%"). */
export const Ticker: React.FC<{ f: number; at: number; out?: number; x: number; y: number; label: string; from?: number; to: number; dur?: number; unit?: string; start?: number }> = ({
  f,
  at,
  out,
  x,
  y,
  label,
  from = 0,
  to,
  dur = 40,
  unit = '',
  start,
}) => {
  const L = life(f, at, out, BOUNCE, 8);
  if (!L.on) return null;
  const t = easeInOut(ramp(f, start ?? at, dur));
  const v = Math.round(from + (to - from) * t).toLocaleString('en-US');
  const txt = `${v}${unit ? ' ' + unit : ''}`;
  const w = Math.max(textW(label, 22, 0.62), textW(txt, 52, 0.52)) + 48;
  return (
    <g transform={`translate(${x} ${y}) scale(${L.p})`} opacity={L.o} filter="url(#cwi-shadow-sm)">
      <rect width={w} height={104} rx={12} fill={CWI.night} stroke={CWI.gold} strokeWidth={3} opacity={0.94} />
      <text x={24} y={36} fontFamily={FONT.cond} fontWeight={700} fontSize={22} letterSpacing={4} fill={CWI.gold}>
        {label.toUpperCase()}
      </text>
      <text x={24} y={86} fontFamily={FONT.caps} fontSize={52} fill={CWI.white}>
        {txt}
      </text>
    </g>
  );
};

/** Horizontal control meter (territory %, wanted level, money). */
export const Meter: React.FC<{ f: number; at: number; x: number; y: number; w?: number; label: string; value: number; color?: string }> = ({
  f,
  at,
  x,
  y,
  w = 420,
  label,
  value,
  color = CWI.marker,
}) => {
  const L = life(f, at, undefined, BOUNCE, 8);
  if (!L.on) return null;
  const v = Math.max(0, Math.min(1, value));
  return (
    <g transform={`translate(${x} ${y})`} opacity={L.o}>
      <g transform={`translate(${-(1 - L.p) * 500} 0)`} filter="url(#cwi-shadow-sm)">
        <rect width={w + 40} height={96} rx={12} fill={CWI.night} stroke={CWI.gold} strokeWidth={3} opacity={0.94} />
        <text x={20} y={34} fontFamily={FONT.cond} fontWeight={700} fontSize={22} letterSpacing={4} fill={CWI.gold}>
          {label.toUpperCase()}
        </text>
        <text x={w + 20} y={34} textAnchor="end" fontFamily={FONT.caps} fontSize={30} fill={CWI.white}>
          {`${Math.round(v * 100)}%`}
        </text>
        <rect x={20} y={50} width={w} height={26} rx={6} fill="#2a2520" stroke="#4a4238" strokeWidth={2} />
        <rect x={20} y={50} width={w * v} height={26} rx={6} fill={color} />
        <rect x={20} y={50} width={w * v} height={26} rx={6} fill="url(#cwi-hatch)" />
      </g>
    </g>
  );
};

export { sampleRoute, blob };
export const mapInterp = (f: number, a: number, b: number, from: number, to: number) => interpolate(f, [a, b], [from, to], clamp);
