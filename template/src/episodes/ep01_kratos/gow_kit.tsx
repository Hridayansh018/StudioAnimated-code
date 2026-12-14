import React from 'react';
import { INK, lw } from '../../look';
import { C } from '../../theme';
import { DepthLayer, LightPool, SoftShadow } from '../../look';
import { CloudBank, GroundPlane, Mountain, PineTree, SeaWaves, SoftSky, WallTexture } from '../../scenery';

export type GowSetId =
  | 'set_sparta'
  | 'set_sparta_interior'
  | 'set_sparta_field'
  | 'set_temple_ash'
  | 'set_olympus'
  | 'set_midgard_cabin'
  | 'set_helheim'
  | 'set_asgard_valhalla';

// 1. Billowing storm clouds hanging from the top edge (inked tops, warm lit undersides)
export const StormClouds: React.FC<{ tint?: string; f?: number; color?: string }> = ({ tint = '#c76f4b', f = 0, color = '#3a2b3b' }) => (
  <g>
    <CloudBank y={300} color={color} under={tint} hang count={4} size={1.25} seed={4} f={f} drift={0.12} />
  </g>
);

// 2. Soft Gradient Diagonal God-Rays (Story-Driven Only)
export const GodRays: React.FC<{ color?: string; opacity?: number }> = ({ color = '#fde68a', opacity = 0.09 }) => (
  <g opacity={opacity} style={{ pointerEvents: 'none' }}>
    <defs>
      <linearGradient id="godRayGrad" x1="0" y1="0" x2="0.6" y2="1">
        <stop offset="0%" stopColor={color} stopOpacity="1" />
        <stop offset="75%" stopColor={color} stopOpacity="0.18" />
        <stop offset="100%" stopColor={color} stopOpacity="0" />
      </linearGradient>
    </defs>
    <polygon points="180,0 360,0 980,1080 620,1080" fill="url(#godRayGrad)" />
    <polygon points="560,0 710,0 1460,1080 1180,1080" fill="url(#godRayGrad)" />
  </g>
);

// 3. Layered Animated Flames (Reference Image 1 & 2)
import { FlameCluster } from '../../live';
export { FlameCluster };

// 4. Greek Temple & Cracked Marble Columns (Reference Image 1 & 3)
export const GreekTemple: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    <rect x={-110} y={-20} width={220} height={20} fill="#d9d1c3" stroke={INK()} strokeWidth={lw(3)} />
    {[-86, -52, -18, 18, 52, 86].map((cx, i) => (
      <rect key={i} x={cx - 9} y={-115} width={18} height={95} fill="#e8e1d3" stroke={INK()} strokeWidth={lw(2.5)} />
    ))}
    <rect x={-116} y={-130} width={232} height={16} fill="#f5f5f4" stroke={INK()} strokeWidth={lw(3)} />
    <polygon points="-130,-130 0,-185 130,-130" fill="#b5562f" stroke={INK()} strokeWidth={lw(3)} />
    <polygon points="-98,-134 0,-172 98,-134" fill="#d6d3d1" stroke={INK()} strokeWidth={lw(2)} />
  </g>
);

export const BrokenColumn: React.FC<{ x: number; y: number; h?: number }> = ({ x, y, h = 360 }) => (
  <g transform={`translate(${x},${y})`}>
    <polygon points={`-28,0 28,0 24,${-h} 8,${-h - 24} -6,${-h + 8} -24,${-h - 14}`} fill="#d6d3d1" stroke={INK()} strokeWidth={lw(3)} />
    <line x1={-10} y1={-8} x2={-8} y2={-h + 10} stroke="#a8a29e" strokeWidth={3} />
    <line x1={10} y1={-8} x2={8} y2={-h + 10} stroke="#78716c" strokeWidth={3} />
  </g>
);

// 5. Mountains: soft two-tone peaks with wavy snowcaps (storybook). Same API as before.
export const CraggyMountain: React.FC<{
  x: number;
  y: number;
  w: number;
  h: number;
  baseColor: string;
  shadowColor: string;
  snowCap?: boolean;
}> = ({ x, y, w, h, baseColor, shadowColor, snowCap = false }) => (
  <Mountain x={x} y={y} w={w} h={h} lit={baseColor} shade={shadowColor} snow={snowCap ? '#eef2f6' : undefined} snowLine={0.3} />
);

// 6. Comic Speech Bubble Overlay ("NOPE!", "ARES!") (Reference Image 4)
export const SpeechBubble: React.FC<{ x: number; y: number; text: string; tailDir?: 'down' | 'left' | 'right' }> = ({
  x,
  y,
  text,
  tailDir = 'down',
}) => {
  const w = Math.max(150, text.length * 24 + 56);
  return (
    <g transform={`translate(${x},${y})`}>
      <rect x={-w / 2} y={-44} width={w} height={82} rx={36} fill="#ffffff" stroke={INK()} strokeWidth={lw(5)} />
      {tailDir === 'down' && <polygon points="-16,36 16,36 0,84" fill="#ffffff" stroke={INK()} strokeWidth={lw(4)} />}
      <rect x={-w / 2 + 12} y={-36} width={w - 24} height={66} rx={28} fill="#ffffff" />
      <text x={0} y={10} textAnchor="middle" fill="#141110" fontSize={36} fontWeight={900} fontFamily="system-ui, sans-serif">
        {text}
      </text>
    </g>
  );
};

// 7. Running Dust Puffs & Speed Lines Overlay (Reference Image 4)
export const DustAndSpeedOverlay: React.FC<{ x: number; y: number; f?: number }> = ({ x, y, f = 0 }) => (
  <g transform={`translate(${x},${y})`}>
    {[-140, -90, -40, 20, 75, 130].map((dx, i) => (
      <circle key={i} cx={dx + ((f * 2 + i * 11) % 30)} cy={-Math.abs(Math.sin(i * 1.4)) * 18} r={14 + (i % 3) * 5} fill="rgba(241,245,249,0.65)" stroke="#475569" strokeWidth={2} />
    ))}
    {[-180, -135, -90, -45].map((ly, i) => (
      <line key={i} x1={-160} y1={ly} x2={160} y2={ly} stroke="rgba(255,255,255,0.55)" strokeWidth={4} strokeLinecap="round" />
    ))}
  </g>
);

// Per-set palettes (muted, one dominant hue per location — see visuals.md §5.3a)
type SetPal = {
  sky: [string, string, string];
  far: [string, string]; // lit, shade
  mid: [string, string];
  ground: [string, string];
  haze: string;
  cloud?: [string, string]; // body, underside
  snow?: boolean;
  sun?: { x: number; y: number; r: number; color: string; strength?: number };
  motes?: string; // ember / snow / ash colour
  motesUp?: boolean;
};
const PAL: Record<Exclude<GowSetId, 'set_sparta_interior'>, SetPal> = {
  set_sparta: {
    sky: ['#2f2433', '#7a4536', '#d58a52'],
    far: ['#8a6458', '#6a4a44'],
    mid: ['#5f4038', '#46302b'],
    ground: ['#4b3429', '#2c1f19'],
    haze: '#c98a62',
    cloud: ['#3a2b3b', '#c76f4b'],
    motes: '#ffcf7a',
    motesUp: true,
  },
  set_sparta_field: {
    sky: ['#86aed0', '#bcd3e2', '#ece9df'],
    far: ['#aab59a', '#919d84'],
    mid: ['#8f9a62', '#76804f'],
    ground: ['#c9ab7e', '#a98a5f'],
    haze: '#dfe6e6',
    cloud: ['#f4f1ea', '#d5d9df'],
    sun: { x: 1620, y: 150, r: 260, color: '#fff3d1', strength: 0.7 },
  },
  set_temple_ash: {
    sky: ['#1d1820', '#4f2722', '#a24a2c'],
    far: ['#6e4a44', '#4b322f'],
    mid: ['#3f2c28', '#2c1f1c'],
    ground: ['#2f2320', '#1a1311'],
    haze: '#a8573a',
    cloud: ['#2b2129', '#b4583a'],
    motes: '#d6cfc8',
    motesUp: false,
  },
  set_olympus: {
    sky: ['#151a2e', '#3a3560', '#6f5d8c'],
    far: ['#6b6f8c', '#4c4f6a'],
    mid: ['#3f425a', '#2d3045'],
    ground: ['#2a2b3a', '#17181f'],
    haze: '#8a7aa8',
    cloud: ['#272a44', '#7b6aa6'],
    snow: true,
    motes: '#ffd9a0',
    motesUp: true,
  },
  set_midgard_cabin: {
    sky: ['#46536e', '#7f8ca5', '#c3cad4'],
    far: ['#c9d2dc', '#9fadbd'],
    mid: ['#a7b4c3', '#8291a4'],
    ground: ['#e3e9ef', '#b9c5d2'],
    haze: '#d7dde6',
    snow: true,
    motes: '#ffffff',
    motesUp: false,
  },
  set_helheim: {
    sky: ['#0f2626', '#1f4a47', '#5b8f88'],
    far: ['#5f8a86', '#456c69'],
    mid: ['#355653', '#253f3d'],
    ground: ['#2b4644', '#162826'],
    haze: '#9cc5bf',
    snow: true,
    motes: '#e6fffb',
    motesUp: false,
  },
  set_asgard_valhalla: {
    sky: ['#5b6c96', '#d9b77f', '#f6dfae'],
    far: ['#b9a6a0', '#957f7c'],
    mid: ['#8a7068', '#6c5550'],
    ground: ['#6b5c55', '#4a3e3a'],
    haze: '#f1d7a7',
    sun: { x: 960, y: 470, r: 520, color: '#fff1c9', strength: 0.85 },
    motes: '#fff4d6',
    motesUp: true,
  },
};

const GROUND_Y = 840;

const Motes: React.FC<{ f: number; color: string; up: boolean; pan: number }> = ({ f, color, up, pan }) => (
  <g transform={`translate(${pan * 1.25}, 0)`} pointerEvents="none">
    {Array.from({ length: 30 }).map((_, i) => {
      const px = ((i * 137 + f * (up ? 0.9 : 1.6)) % 2020) - 50;
      const py = up ? 1080 - ((i * 93 + f * 1.6) % 1080) : (i * 89 + f * 2.0) % 1080;
      return <circle key={i} cx={px + Math.sin(f / 30 + i) * 10} cy={py} r={2 + (i % 3)} fill={color} opacity={0.55} />;
    })}
  </g>
);

export const GowBackdrop: React.FC<{ set: GowSetId; f?: number; pan?: number }> = ({ set, f = 0, pan = 0 }) => {
  // ── Spartan nursery interior: painted plaster, meander frieze, window light, plank floor ──
  if (set === 'set_sparta_interior') {
    return (
      <g>
        <WallTexture w={1920} h={840} color="#e6d3b3" blotch="#d8c19c" />
        <rect x={0} y={78} width={1920} height={56} fill="#a3352b" stroke={INK()} strokeWidth={lw(3)} />
        {Array.from({ length: 24 }).map((_, i) => (
          <path
            key={i}
            d={`M ${i * 80 + 14} 122 L ${i * 80 + 14} 90 L ${i * 80 + 58} 90 L ${i * 80 + 58} 116 L ${i * 80 + 34} 116 L ${i * 80 + 34} 102 L ${i * 80 + 46} 102`}
            fill="none"
            stroke="#f4e6c8"
            strokeWidth={5}
          />
        ))}
        {/* window: muted village view in soft haze */}
        <g transform="translate(1480, 350)">
          <rect x={-180} y={-140} width={360} height={260} fill="#9fb6cc" stroke={INK()} strokeWidth={lw(4)} />
          <DepthLayer depth={0.7} haze="#c9d6e2">
            <Mountain x={-70} y={90} w={230} h={190} lit="#a7b3c2" shade="#8a97a8" snow="#eef2f6" />
            <Mountain x={100} y={90} w={220} h={170} lit="#a7b3c2" shade="#8a97a8" snow="#eef2f6" />
            <rect x={-180} y={70} width={360} height={50} fill="#9aa871" />
            <GreekTemple x={0} y={85} s={0.58} />
          </DepthLayer>
          <rect x={-230} y={-148} width={54} height={276} fill="#7a4a2b" stroke={INK()} strokeWidth={lw(3)} />
          <rect x={176} y={-148} width={54} height={276} fill="#7a4a2b" stroke={INK()} strokeWidth={lw(3)} />
          <rect x={-190} y={120} width={380} height={14} fill="#c9a77c" stroke={INK()} strokeWidth={lw(2.5)} />
        </g>
        {/* loom */}
        <g transform="translate(220, 560)">
          <rect x={-70} y={-240} width={16} height={510} fill="#7a4a2b" stroke={INK()} strokeWidth={lw(3)} />
          <rect x={70} y={-240} width={16} height={510} fill="#7a4a2b" stroke={INK()} strokeWidth={lw(3)} />
          <rect x={-82} y={-225} width={180} height={18} fill="#7a4a2b" stroke={INK()} strokeWidth={lw(3)} />
          <rect x={-52} y={-207} width={120} height={135} fill="#a3352b" stroke={INK()} strokeWidth={lw(2.5)} />
          {[-40, -24, -8, 8, 24, 40].map((wx, idx) => (
            <line key={idx} x1={wx} y1={-72} x2={wx} y2={200} stroke="#efe6d6" strokeWidth={2} />
          ))}
        </g>
        {/* amphora with highlight */}
        <g transform="translate(610, 745)">
          <SoftShadow y={92} rx={60} ry={10} opacity={0.4} />
          <path d="M -24 -100 L 24 -100 L 22 -80 C 58 -64 66 30 34 78 C 20 96 -20 96 -34 78 C -66 30 -58 -64 -22 -80 Z" fill="#b5562f" stroke={INK()} strokeWidth={lw(3)} strokeLinejoin="round" />
          <path d="M -30 -40 C -42 0 -38 40 -24 66" stroke="#e7a37c" strokeWidth={5} fill="none" opacity={0.6} strokeLinecap="round" />
          <path d="M -40 -20 Q 0 -8 40 -20" stroke="#7a2e18" strokeWidth={4} fill="none" />
        </g>
        {/* plank floor */}
        <GroundPlane y={830} top="#b4875c" bottom="#8f6644" />
        {Array.from({ length: 7 }).map((_, i) => (
          <line key={i} x1={0} y1={860 + i * 34} x2={1920} y2={860 + i * 34} stroke="#7a5537" strokeWidth={2} opacity={0.5} />
        ))}
        {/* window light falling across wall and floor */}
        <LightPool x={1480} y={420} r={520} color="#fff0cf" strength={0.38} />
        <LightPool x={1250} y={930} r={380} color="#ffe2b0" strength={0.3} />
        <GodRays color="#fff3d6" opacity={0.08} />
      </g>
    );
  }

  const P = PAL[set];
  const isFire = set === 'set_sparta' || set === 'set_temple_ash';
  const snowCol = P.snow ? '#eef2f6' : undefined;

  return (
    <g>
      <SoftSky top={P.sky[0]} mid={P.sky[1]} bottom={P.sky[2]} sun={P.sun} />

      {P.cloud && (set === 'set_sparta' || set === 'set_temple_ash' || set === 'set_olympus') && (
        <StormClouds color={P.cloud[0]} tint={P.cloud[1]} f={f} />
      )}
      {P.cloud && set === 'set_sparta_field' && (
        <CloudBank y={210} color={P.cloud[0]} under={P.cloud[1]} count={3} size={0.75} seed={12} f={f} drift={0.25} />
      )}

      {/* Far range: hazy, blurred */}
      <g transform={`translate(${pan * 0.25}, 0)`}>
        <DepthLayer depth={0.85} haze={P.haze}>
          {set === 'set_asgard_valhalla' ? (
            /* distant golden hall across the sea */
            <g transform="translate(960, 640)">
              <path d="M -330 0 L -330 -110 L -380 -110 L -230 -230 L 230 -230 L 380 -110 L 330 -110 L 330 0 Z" fill="#7a5a52" stroke={INK()} strokeWidth={lw(2.6)} />
              <path d="M -380 -110 L -230 -230 L 230 -230 L 380 -110 Z" fill="#d9a54a" stroke={INK()} strokeWidth={lw(2.6)} />
              <path d="M -270 -230 Q -330 -300 -250 -330 M 270 -230 Q 330 -300 250 -330" stroke="#d9a54a" strokeWidth={14} fill="none" strokeLinecap="round" />
              <rect x={-60} y={-150} width={120} height={150} fill="#ffe7b0" stroke={INK()} strokeWidth={lw(2.4)} />
            </g>
          ) : (
            <>
              {[-1, 0, 1].map((k) => (
                <g key={k} transform={`translate(${k * 2000}, 0)`}>
                  <Mountain x={320} y={GROUND_Y} w={760} h={420} lit={P.far[0]} shade={P.far[1]} snow={snowCol} />
                  <Mountain x={1000} y={GROUND_Y} w={860} h={500} lit={P.far[0]} shade={P.far[1]} snow={snowCol} />
                  <Mountain x={1640} y={GROUND_Y} w={840} h={450} plateau={set === 'set_temple_ash' || set === 'set_olympus' ? 0.34 : 0} lit={P.far[0]} shade={P.far[1]} snow={snowCol || (set === 'set_temple_ash' ? '#e7e0da' : undefined)} />
                </g>
              ))}
            </>
          )}
          {(set === 'set_temple_ash' || set === 'set_olympus') && (
            <g transform={`translate(1640, ${GROUND_Y - 450})`}>
              <FlameCluster x={0} y={-20} s={0.85} f={f} />
              <GreekTemple x={0} y={0} s={0.8} />
            </g>
          )}
        </DepthLayer>
      </g>

      {/* Mid range / set dressing */}
      <g transform={`translate(${pan * 0.65}, 0)`}>
        <DepthLayer depth={0.4} haze={P.haze}>
          {set === 'set_asgard_valhalla' ? null : set === 'set_sparta_field' ? (
            <>
              {[-1, 0, 1].map((k) => (
                <g key={k} transform={`translate(${k * 2060}, 0)`}>
                  <path d="M -80 780 Q 140 650 340 730 Q 560 640 780 740 Q 1020 630 1280 730 Q 1560 650 1980 780 L 1980 860 L -80 860 Z" fill={P.mid[0]} stroke={INK()} strokeWidth={lw(2.4)} />
                  <path d="M -80 820 Q 220 730 480 800 Q 760 720 1060 810 Q 1380 730 1980 820 L 1980 900 L -80 900 Z" fill={P.mid[1]} stroke={INK()} strokeWidth={lw(2.4)} />
                </g>
              ))}
            </>
          ) : (
            <>
              {[-1, 0, 1].map((k) => (
                <g key={k} transform={`translate(${k * 2000}, 0)`}>
                  <Mountain x={150} y={GROUND_Y} w={520} h={260} lit={P.mid[0]} shade={P.mid[1]} snow={snowCol} snowLine={0.22} />
                  <Mountain x={1790} y={GROUND_Y} w={560} h={290} lit={P.mid[0]} shade={P.mid[1]} snow={snowCol} snowLine={0.22} />
                </g>
              ))}
            </>
          )}
          {set === 'set_midgard_cabin' && (
            <>
              {[-2000, 0, 2000].flatMap((off, o) =>
                [120, 260, 400, 640, 900, 1580, 1760].map((tx, i) => (
                  <PineTree key={`${o}_${i}`} x={tx + off} y={GROUND_Y + 10} h={300 + ((i + o) % 2) * 60} color="#2f5a4a" shade="#1d3a30" snow="#f1f5f9" />
                ))
              )}
            </>
          )}
          {set === 'set_helheim' && [200, 380, 1540, 1720].map((tx, i) => <PineTree key={i} x={tx} y={GROUND_Y + 10} h={260 + (i % 2) * 50} color="#24433f" shade="#152a27" snow="#dff5f1" />)}
        </DepthLayer>
        {(set === 'set_sparta' || set === 'set_temple_ash' || set === 'set_olympus') && (
          <>
            <BrokenColumn x={180} y={GROUND_Y + 10} h={410} />
            <BrokenColumn x={1740} y={GROUND_Y + 10} h={410} />
          </>
        )}
        {set === 'set_midgard_cabin' && (
          <g>
            {/* log cabin with warm window */}
            <rect x={1230} y={620} width={280} height={220} fill="#7a5235" stroke={INK()} strokeWidth={lw(3)} />
            {Array.from({ length: 7 }).map((_, i) => (
              <line key={i} x1={1230} y1={640 + i * 30} x2={1510} y2={640 + i * 30} stroke="#5a3a24" strokeWidth={3} />
            ))}
            <path d="M 1196 628 L 1370 500 L 1544 628 Z" fill="#5a3a24" stroke={INK()} strokeWidth={lw(3)} />
            <path d="M 1196 628 L 1370 500 L 1544 628 L 1520 640 L 1370 528 L 1220 640 Z" fill="#f1f5f9" stroke={INK()} strokeWidth={lw(2)} />
            <rect x={1330} y={680} width={60} height={60} fill="#ffcf73" stroke={INK()} strokeWidth={lw(3)} />
            <line x1={1360} y1={680} x2={1360} y2={740} stroke="#7a5235" strokeWidth={4} />
            <LightPool x={1360} y={710} r={180} color="#ffcf73" strength={0.55} flicker={0.6} />
          </g>
        )}
      </g>

      {/* Ground */}
      {set === 'set_asgard_valhalla' ? (
        <>
          <SeaWaves y={650} rows={5} color="#4f6f96" deep="#3d5a7e" f={f} />
          {/* stone pier toward the hall */}
          <path d="M 760 1080 L 900 660 L 1020 660 L 1160 1080 Z" fill="#9a8f86" stroke={INK()} strokeWidth={lw(2.6)} />
          {Array.from({ length: 6 }).map((_, i) => (
            <line key={i} x1={760 + i * 10} y1={1080 - i * 70} x2={1160 - i * 10} y2={1080 - i * 70} stroke="#7d736b" strokeWidth={2} />
          ))}
        </>
      ) : (
        <GroundPlane y={GROUND_Y} top={P.ground[0]} bottom={P.ground[1]} stroke={set === 'set_midgard_cabin' ? '#ffffff' : P.mid[0]} />
      )}
      {set === 'set_sparta_field' &&
        [640, 980, 1340].map((sx, idx) => (
          <g key={idx} transform={`translate(${sx}, ${925 + (idx % 2) * 18})`}>
            <SoftShadow y={6} rx={54} ry={10} opacity={0.35} />
            <ellipse cx={0} cy={0} rx={48} ry={16} fill="#b07a3c" stroke={INK()} strokeWidth={lw(2.4)} />
            <ellipse cx={0} cy={-2} rx={34} ry={10} fill="#c89250" />
          </g>
        ))}

      {/* Light */}
      {(set === 'set_sparta' || set === 'set_asgard_valhalla') && <GodRays color={set === 'set_asgard_valhalla' ? '#fff1c9' : '#ffd8a8'} opacity={0.1} />}
      {isFire && (
        <g>
          <LightPool x={240} y={900} r={340} color="#ffb067" strength={0.45} flicker={1} />
          <LightPool x={1680} y={900} r={340} color="#ffb067" strength={0.45} flicker={1} />
          <FlameCluster x={240} y={960} s={1.0} f={f} />
          <FlameCluster x={1680} y={960} s={1.0} f={f + 8} />
        </g>
      )}
      {P.motes && <Motes f={f} color={P.motes} up={!!P.motesUp} pan={pan} />}
    </g>
  );
};
