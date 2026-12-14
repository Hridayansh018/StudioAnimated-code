// 4-plane sets for the Leon episode (cast_bible.md "Environment Sets"). Each set is drawn in 1920×1080 world space:
// sky (0.25×) → far (DepthLayer) → mid (0.65×) → acting ground (1.0×, feet at GROUND) → foreground (1.25×) + ambient life.
// `par(k)` returns the parallax transform for a plane moving at factor k of the camera (the director passes it in S09).
import React from 'react';
import { DepthLayer, LightPool } from '../../look';
import { SoftSky, Mountain, GroundPlane, WallTexture, SeaWaves } from '../../scenery';
import { DayNightSky, Clouds, Rain, Smoke, Motes, CityBlock, StreetLamp, Birds, Lightning } from '../../series/crazy_what_if/ambient';
import { INK, lw } from '../../look';

export type LeonSetId =
  | 'set_gas_station' | 'set_rpd_hall' | 'set_lab_train' | 'set_gov_room' | 'set_jungle'
  | 'set_village' | 'set_castle_island' | 'set_dossier' | 'set_tall_oaks' | 'set_raccoon_ruins';
export const GROUND = 930;
const id0 = (k: number) => `translate(0,0)`;

const Flames: React.FC<{ x: number; y: number; s?: number; f: number }> = ({ x, y, s = 1, f }) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    <LightPool x={0} y={-40} r={220} color="#ff9a3c" strength={0.55} flicker={0.2} />
    {[0, 1, 2, 3, 4].map((k) => {
      const h = 70 + Math.sin(f / 4 + k * 1.7) * 18 + k * 6;
      const xo = (k - 2) * 22;
      return <path key={k} d={`M ${xo - 20} 0 Q ${xo - 18} ${-h * 0.6} ${xo + Math.sin(f / 5 + k) * 6} ${-h} Q ${xo + 18} ${-h * 0.6} ${xo + 20} 0 Z`} fill={k % 2 ? '#F97316' : '#FBBF24'} opacity={0.92} />;
    })}
  </g>
);

export const LeonSet: React.FC<{ id: LeonSetId; f: number; par?: (k: number) => string; night?: number }> = ({ id, f, par = id0, night }) => {
  switch (id) {
    case 'set_gas_station':
      return (
        <g>
          <DayNightSky tDay={0.93} horizonY={700} f={f} />
          <g transform={par(0.25)}>
            <DepthLayer depth={0.8} haze="#2a1a24">
              <CityBlock f={f} groundY={720} night={1} far seed={4} />
              <ellipse cx={960} cy={720} rx={900} ry={90} fill="rgba(255,120,40,0.22)" />
            </DepthLayer>
          </g>
          <g transform={par(0.65)}>
            <Smoke f={f} x={1500} y={700} color="rgba(60,50,60,0.6)" size={1.4} seed={3} />
            {/* canopy + shop */}
            <rect x={300} y={560} width={760} height={34} fill="#C9C2B2" stroke={INK()} strokeWidth={lw(3)} />
            <rect x={300} y={594} width={760} height={10} fill="#B91C1C" />
            {[360, 700, 1000].map((px) => <rect key={px} x={px - 8} y={604} width={16} height={290} fill="#8A8F96" stroke={INK()} strokeWidth={lw(2)} />)}
            <rect x={1120} y={600} width={420} height={300} fill="#4A4F58" stroke={INK()} strokeWidth={lw(3)} />
            <rect x={1160} y={650} width={240} height={150} fill={Math.floor(f / 9) % 7 === 0 ? '#3A3220' : '#F3D98A'} stroke={INK()} strokeWidth={lw(2.4)} />
            <LightPool x={680} y={620} r={360} color="#ffe3a0" strength={0.45} flicker={0.06} />
          </g>
          <GroundPlane y={GROUND - 40} top="#2A2A30" bottom="#141418" />
          <g transform={par(1.25)}>
            {[520, 860].map((px) => (
              <g key={px}>
                <rect x={px - 26} y={790} width={52} height={130} rx={6} fill="#D9D4C8" stroke={INK()} strokeWidth={lw(3)} />
                <rect x={px - 18} y={806} width={36} height={26} fill="#1E293B" />
              </g>
            ))}
          </g>
        </g>
      );
    case 'set_rpd_hall':
      return (
        <g>
          <SoftSky top="#0A1220" mid="#16243A" bottom="#22334E" />
          <g transform={par(0.25)}>
            {[260, 760, 1260, 1660].map((px) => (
              <g key={px}>
                <rect x={px - 70} y={90} width={140} height={300} rx={70} fill="#2E4566" stroke={INK()} strokeWidth={lw(3)} />
                <polygon points={`${px - 60},120 ${px + 60},120 ${px + 200},${GROUND} ${px - 80},${GROUND}`} fill="rgba(170,210,255,0.07)" />
              </g>
            ))}
          </g>
          <g transform={par(0.65)}>
            <WallTexture x={0} y={380} w={1920} h={540} color="#3A4A5E" blotch="#2C3A4C" seed={2} />
            <rect x={0} y={360} width={1920} height={24} fill="#5C6E84" stroke={INK()} strokeWidth={lw(2.4)} />
            {Array.from({ length: 16 }).map((_, k) => <rect key={k} x={40 + k * 120} y={384} width={16} height={60} fill="#4A5C72" stroke={INK()} strokeWidth={lw(1.6)} />)}
            {/* goddess statue on a plinth */}
            <rect x={900} y={700} width={120} height={200} fill="#7A8494" stroke={INK()} strokeWidth={lw(3)} />
            <path d="M 960 520 Q 930 560 936 640 L 920 700 L 1000 700 L 984 640 Q 990 560 960 520 Z" fill="#A9B2BE" stroke={INK()} strokeWidth={lw(3)} />
            <circle cx={960} cy={508} r={18} fill="#A9B2BE" stroke={INK()} strokeWidth={lw(3)} />
          </g>
          <GroundPlane y={GROUND - 20} top="#4A3A30" bottom="#2A201A" />
          <Motes f={f} n={40} color="rgba(200,220,255,0.5)" />
        </g>
      );
    case 'set_lab_train':
      return (
        <g>
          <SoftSky top="#140606" mid="#2A0B0B" bottom="#3A1212" />
          <g transform={par(0.25)}>
            <DepthLayer depth={0.7} haze="#2a0b0b">
              {Array.from({ length: 9 }).map((_, k) => <rect key={k} x={k * 230} y={120} width={40} height={800} fill="#1E1414" />)}
            </DepthLayer>
          </g>
          <g transform={par(0.65)}>
            {[0, 1].map((k) => <path key={k} d={`M 0 ${520 + k * 150} L 1920 ${500 + k * 150}`} stroke="#4A3A3A" strokeWidth={14} />)}
            <LightPool x={420} y={300} r={300} color={Math.floor(f / 12) % 2 ? '#ff3b3b' : '#7a1010'} strength={0.5} />
            <LightPool x={1500} y={300} r={300} color={Math.floor(f / 12) % 2 ? '#7a1010' : '#ff3b3b'} strength={0.5} />
          </g>
          {/* catwalk grating = acting floor */}
          <rect x={0} y={GROUND - 30} width={1920} height={40} fill="#3A3E46" stroke={INK()} strokeWidth={lw(3)} />
          {Array.from({ length: 48 }).map((_, k) => <line key={k} x1={k * 40} y1={GROUND - 30} x2={k * 40 + 20} y2={GROUND + 10} stroke="#22252C" strokeWidth={3} />)}
          <rect x={0} y={GROUND + 10} width={1920} height={140} fill="#0C0606" />
          <Motes f={f} n={30} color="rgba(255,160,120,0.6)" />
        </g>
      );
    case 'set_gov_room':
      return (
        <g>
          <rect x={0} y={0} width={1920} height={1080} fill="#2A2622" />
          <WallTexture x={0} y={0} w={1920} h={760} color="#4A443C" blotch="#3A352E" seed={5} />
          <rect x={1300} y={180} width={420} height={260} fill="#1A1E24" stroke={INK()} strokeWidth={lw(4)} />
          <rect x={1320} y={200} width={380} height={220} fill="rgba(140,170,200,0.25)" />
          <LightPool x={960} y={360} r={520} color="#ffd89a" strength={0.7} />
          <path d="M 940 0 L 940 250" stroke="#141110" strokeWidth={3} />
          <path d="M 900 250 L 980 250 L 1010 300 L 870 300 Z" fill="#2E2A24" stroke={INK()} strokeWidth={lw(2.6)} />
          <rect x={0} y={760} width={1920} height={320} fill="#3A322A" />
          {/* table */}
          <rect x={520} y={760} width={880} height={36} fill="#5A4636" stroke={INK()} strokeWidth={lw(3)} />
          <rect x={560} y={796} width={24} height={150} fill="#3A2C22" stroke={INK()} strokeWidth={lw(2)} />
          <rect x={1336} y={796} width={24} height={150} fill="#3A2C22" stroke={INK()} strokeWidth={lw(2)} />
          <Motes f={f} n={24} color="rgba(255,230,180,0.55)" area={[600, 120, 1300, 700]} />
        </g>
      );
    case 'set_jungle':
      return (
        <g>
          <SoftSky top="#6E8F6A" mid="#A8C08A" bottom="#D8DCA8" sun={{ x: 1500, y: 200, r: 110, color: '#FFF3C4', strength: 0.6 }} />
          <g transform={par(0.25)}>
            <DepthLayer depth={0.85} haze="#b8c89a">
              {Array.from({ length: 12 }).map((_, k) => <ellipse key={k} cx={k * 180} cy={520} rx={160} ry={260} fill="#4E6E44" />)}
            </DepthLayer>
          </g>
          <g transform={par(0.65)}>
            <DepthLayer depth={0.4} haze="#9ab07a">
              {Array.from({ length: 9 }).map((_, k) => (
                <g key={k}>
                  <rect x={k * 230 + 40} y={300} width={26} height={640} fill="#3A2E22" />
                  <ellipse cx={k * 230 + 53} cy={300} rx={150} ry={90} fill="#2F5A34" />
                </g>
              ))}
            </DepthLayer>
            <Smoke f={f} x={1500} y={820} color="rgba(70,70,70,0.6)" seed={7} />
            <path d="M 1380 900 L 1440 820 L 1640 830 L 1680 900 Z" fill="#4A5040" stroke={INK()} strokeWidth={lw(3)} />
          </g>
          <GroundPlane y={GROUND - 30} top="#4A5A34" bottom="#2A361E" />
          <g transform={par(1.25)}>
            {[80, 1840].map((px) => <path key={px} d={`M ${px} 1080 Q ${px - 60} 900 ${px - 140} 860 M ${px} 1080 Q ${px + 30} 880 ${px + 120} 850 M ${px} 1080 Q ${px - 10} 900 ${px - 10} 820`} stroke="#1E3A1E" strokeWidth={22} strokeLinecap="round" fill="none" />)}
          </g>
          <Motes f={f} n={36} color="rgba(255,255,200,0.6)" />
        </g>
      );
    case 'set_village':
      return (
        <g>
          <DayNightSky tDay={night === undefined ? 0.7 : night} horizonY={640} f={f} />
          <Clouds f={f} y={200} n={6} />
          <g transform={par(0.25)}>
            <Mountain x={420} y={640} w={900} h={260} lit="#8A8C7A" shade="#5E6052" />
            <Mountain x={1500} y={640} w={1000} h={320} lit="#7E826E" shade="#52564A" />
          </g>
          <g transform={par(0.65)}>
            {[200, 520, 1300, 1620].map((px, k) => (
              <g key={px}>
                <rect x={px - 120} y={560} width={240} height={330} fill={k % 2 ? '#9A8A70' : '#8A7A62'} stroke={INK()} strokeWidth={lw(3)} />
                <path d={`M ${px - 140} 560 L ${px} 470 L ${px + 140} 560 Z`} fill="#7A3A2A" stroke={INK()} strokeWidth={lw(3)} />
                <rect x={px - 30} y={760} width={60} height={130} fill="#3A2A20" stroke={INK()} strokeWidth={lw(2)} />
              </g>
            ))}
            {/* church tower */}
            <rect x={880} y={360} width={160} height={530} fill="#A89A80" stroke={INK()} strokeWidth={lw(3)} />
            <path d="M 860 360 L 960 250 L 1060 360 Z" fill="#6A4A3A" stroke={INK()} strokeWidth={lw(3)} />
            <circle cx={960} cy={420} r={28} fill="#3A2E24" stroke={INK()} strokeWidth={lw(2.4)} />
            <Smoke f={f} x={1100} y={880} color="rgba(90,80,70,0.55)" seed={2} />
          </g>
          <GroundPlane y={GROUND - 40} top="#8A7A5A" bottom="#5A4A34" />
          <g transform={par(1.25)}>
            <Flames x={1180} y={GROUND} s={0.8} f={f} />
          </g>
          <Birds f={f} n={5} y={180} />
        </g>
      );
    case 'set_castle_island':
      return (
        <g>
          <SoftSky top="#140A1E" mid="#3A1638" bottom="#7A2A3A" />
          <Lightning f={f} at={60} x={1400} />
          <Clouds f={f} y={160} n={7} opacity={0.6} />
          <g transform={par(0.25)}>
            <Mountain x={960} y={760} w={1400} h={420} lit="#3A2A3E" shade="#22182A" plateau={0.34} />
            <g>
              {[700, 860, 1060, 1220].map((px, k) => <rect key={px} x={px - 40} y={k % 3 ? 250 : 200} width={80} height={k % 3 ? 100 : 150} fill="#4A3A4A" stroke={INK()} strokeWidth={lw(2.4)} />)}
              <rect x={660} y={330} width={600} height={40} fill="#4A3A4A" stroke={INK()} strokeWidth={lw(2.4)} />
            </g>
          </g>
          <g transform={par(0.65)}>
            <SeaWaves y={800} color="#3A2A4A" deep="#1A1228" crest="#C9B8E0" f={f} />
          </g>
          <rect x={0} y={GROUND - 30} width={1920} height={180} fill="#3A3238" stroke={INK()} strokeWidth={lw(3)} />
          <g transform={par(1.25)}>
            <LightPool x={160} y={760} r={260} color="#ff8a3c" strength={0.5} flicker={0.2} />
            <rect x={150} y={760} width={20} height={180} fill="#2A2026" />
          </g>
          <Rain f={f} n={120} angle={12} groundY={GROUND} />
        </g>
      );
    case 'set_dossier':
      return (
        <g>
          <rect x={0} y={0} width={1920} height={1080} fill="#3A2E24" />
          <rect x={160} y={80} width={1600} height={700} fill="#B08A5A" stroke={INK()} strokeWidth={lw(5)} />
          {Array.from({ length: 40 }).map((_, k) => <circle key={k} cx={200 + ((k * 137) % 1520)} cy={110 + ((k * 89) % 640)} r={2} fill="#8A6A40" />)}
          <rect x={0} y={800} width={1920} height={280} fill="#5A3E2A" stroke={INK()} strokeWidth={lw(3)} />
          <LightPool x={1500} y={700} r={600} color="#ffd89a" strength={0.6} />
          <Motes f={f} n={20} color="rgba(255,230,180,0.5)" />
        </g>
      );
    case 'set_tall_oaks':
      return (
        <g>
          <DayNightSky tDay={0.9} horizonY={620} f={f} />
          <g transform={par(0.25)}>
            <CityBlock f={f} groundY={640} night={1} far seed={9} />
          </g>
          <g transform={par(0.65)}>
            {/* university hall colonnade */}
            <rect x={200} y={300} width={1520} height={60} fill="#B8B4AA" stroke={INK()} strokeWidth={lw(3)} />
            <path d="M 180 300 L 960 160 L 1740 300 Z" fill="#C9C4B8" stroke={INK()} strokeWidth={lw(3)} />
            {Array.from({ length: 8 }).map((_, k) => <rect key={k} x={260 + k * 200} y={360} width={50} height={540} fill="#CFCAC0" stroke={INK()} strokeWidth={lw(2.4)} />)}
            <rect x={840} y={560} width={240} height={340} fill="#F3D98A" opacity={0.85} stroke={INK()} strokeWidth={lw(2.4)} />
            <LightPool x={960} y={700} r={420} color="#ffe3a0" strength={0.45} />
          </g>
          <GroundPlane y={GROUND - 20} top="#3A4050" bottom="#1E222C" />
          <StreetLamp f={f} x={140} groundY={GROUND} night={1} part="post" />
          <StreetLamp f={f} x={140} groundY={GROUND} night={1} part="light" />
          <Rain f={f} n={180} angle={8} groundY={GROUND} splashes />
        </g>
      );
    case 'set_raccoon_ruins':
      return (
        <g>
          <SoftSky top="#5A6470" mid="#A8A08A" bottom="#E0C890" sun={{ x: 1460, y: 560, r: 120, color: '#FFE7B0', strength: 0.7 }} />
          <g transform={par(0.25)}>
            <DepthLayer depth={0.85} haze="#c8bea0">
              {Array.from({ length: 14 }).map((_, k) => {
                const h = 120 + ((k * 73) % 220);
                return <path key={k} d={`M ${k * 140} 700 L ${k * 140} ${700 - h} L ${k * 140 + 40} ${700 - h + 30} L ${k * 140 + 90} ${700 - h - 10} L ${k * 140 + 120} 700 Z`} fill="#6A6458" />;
              })}
            </DepthLayer>
          </g>
          <g transform={par(0.65)}>
            {/* overgrown police-station facade (our own design, no insignia) */}
            <rect x={620} y={420} width={680} height={470} fill="#8A8070" stroke={INK()} strokeWidth={lw(3)} />
            <path d="M 600 420 L 960 330 L 1320 420 Z" fill="#7A7060" stroke={INK()} strokeWidth={lw(3)} />
            {[700, 820, 1060, 1180].map((px) => <rect key={px} x={px} y={520} width={50} height={370} fill="#9A907E" stroke={INK()} strokeWidth={lw(2)} />)}
            <path d="M 620 600 Q 700 560 760 640 Q 820 700 900 680 M 1160 480 Q 1220 560 1300 520" stroke="#4E6A3A" strokeWidth={14} fill="none" strokeLinecap="round" />
            <Smoke f={f} x={400} y={800} color="rgba(120,110,100,0.5)" seed={11} />
          </g>
          <GroundPlane y={GROUND - 30} top="#7A7060" bottom="#4A4438" />
          <g transform={par(1.25)}>
            {[120, 1760].map((px) => <path key={px} d={`M ${px - 120} 1080 L ${px - 60} 980 L ${px + 20} 1010 L ${px + 110} 960 L ${px + 160} 1080 Z`} fill="#5A5248" stroke={INK()} strokeWidth={lw(3)} />)}
          </g>
          <Birds f={f} n={4} y={240} />
          <Motes f={f} n={30} color="rgba(255,240,200,0.5)" />
        </g>
      );
    default:
      return null;
  }
};

export const SET_LABELS: Record<LeonSetId, string> = {
  set_gas_station: 'Gas station · 29 Sep 1998 night',
  set_rpd_hall: 'Police station hall (old art museum)',
  set_lab_train: 'Underground lab · red emergency light',
  set_gov_room: 'Government interview room',
  set_jungle: 'South America · 2002',
  set_village: 'Rural Spain village · 2004',
  set_castle_island: 'Castle & island · storm',
  set_dossier: 'D.S.O. desk board · 2005–2011',
  set_tall_oaks: 'Tall Oaks · June 2013 rain',
  set_raccoon_ruins: 'Raccoon City ruins · Oct 2026',
};

