// Section 02: I - The Late Shift (69.27 - 133.06 s). Leon is rookie_1998; classic 1998 appears ONLY in SplitCompare.
import React from 'react';
import { interpolate } from 'remotion';
import { FPS, clamp } from '../../theme';
import { POSES } from '../../moves';
import { INK, lw, LightPool } from '../../look';
import { Walker } from '../../live';
import { DayNightSky, CityBlock, NeonSign, Smoke, Traffic, Motes } from '../../series/crazy_what_if/ambient';
import { AgeCounter, Callout, InventoryHud, SpeechBubble, SplitCompare } from '../../series/crazy_what_if/overlays';
import { Bokeh, Embers, Flame, GlowLight, SceneGrade } from '../../series/crazy_what_if/polish';
import { CounterBadge, KeyPhrase, SourceTag } from '../../series/crazy_what_if/typography';
import { charLight } from '../../lighting';
import { CwiRig, originFor } from './leon_figures';
import { AlarmClock, PoliceCruiser, TankerTruck } from './leon_props';
import { GROUND } from './leon_sets';
import type { ShotDef } from './direct';
import { L, C, push, still, glide, fr, face, staticFace } from './shotlib';

const CruiserIcon: React.FC<{ struck?: boolean }> = ({ struck }) => (
  <g>
    <rect x={-26} y={-8} width={52} height={16} rx={4} fill="#1E293B" stroke="#141110" strokeWidth={2.5} />
    <rect x={-12} y={-16} width={26} height={10} rx={3} fill="#F8FAFC" stroke="#141110" strokeWidth={2} />
    <rect x={-4} y={-20} width={10} height={5} fill="#EF4444" />
    {struck && (
      <g>
        <line x1={-26} y1={-24} x2={26} y2={24} stroke="#EF4444" strokeWidth={8} strokeLinecap="round" />
        <line x1={26} y1={-24} x2={-26} y2={24} stroke="#EF4444" strokeWidth={8} strokeLinecap="round" />
      </g>
    )}
  </g>
);

export const S02: ShotDef[] = [
  // 1 · Highway drive: cruiser speeds left -> right, Year 1998, sweat badge on "You?"
  {
    s: 69.27,
    e: 77.91,
    hideGroundProps: true,
    noSafeFrame: true,
    light: ['night', 'r'],
    tr: { kind: 'whip', dir: 1 },
    cam: push(960, 540, 1.0, 1.08, 8.64),
    actors: [],
    fx: [{ t: 75.4 - 69.27, kind: 'badge', x: 1020, y: 570, badge: 'sweat', hold: 42 }],
    sfx: [{ t: 0.2, id: 'whoosh_short', gain: -8 }],
    deco: (c) => {
      const carX = interpolate(c.t, [0, 8.64], [380, 1340], clamp);
      return (
        <g>
          <DayNightSky tDay={0.94} horizonY={660} f={c.f} />
          <CityBlock f={c.f} groundY={670} night={1} far seed={12} />
          <rect x={0} y={660} width={1920} height={420} fill="#1E2028" />
          <rect x={0} y={840} width={1920} height={14} fill="#FBBF24" opacity={0.5} />
          <Traffic f={c.f} y={760} n={6} speed={16} />
          <PoliceCruiser x={carX} y={850} s={1.45} f={c.f} wheelRot={c.f * 26} />
          <GlowLight f={c.f} x={carX + 160} y={850} r={320} color="#FDE68A" strength={0.35} />
          <Motes f={c.f} n={18} color="rgba(255,220,160,0.35)" />
        </g>
      );
    },
    screen: (c) => (
      <g>
        <Bokeh f={c.f} n={14} color="#FFB24A" />
        <SceneGrade tone="night" strength={0.65} />
        <SourceTag f={c.f} at={fr(0.1)} out={fr(8.4)} text="Resident Evil 2 · 2019" />
        <AgeCounter f={c.f} at={4} label="YEAR" from={1998} to={1998} x={70} y={70} />
        <KeyPhrase f={c.f} at={fr(1.1)} out={fr(6.4)} x={110} y={320} size={82} text="Sept 29, 1998" emph="1998" />
        <KeyPhrase f={c.f} at={fr(6.9)} out={fr(8.55)} x={110} y={320} size={84} text="Hours late" aside="day one" emph="LATE" />
      </g>
    ),
  },

  // 2a · Version conflict split (1998 guide vs 2019 remake)
  {
    s: 77.91,
    e: 81.33,
    hideGroundProps: true,
    noSafeFrame: true,
    light: ['dusk', 'l'],
    tr: { kind: 'cut' },
    cam: still(960, 540, 1.0),
    actors: [],
    screen: (c) => (
      <g>
        <SceneGrade tone="dusk" strength={0.45} />
        <SplitCompare
          f={c.f}
          at={4}
          leftLabel="1998 GUIDE"
          rightLabel="2019 REMAKE"
          leftBg="#162238"
          rightBg="#1E2430"
          left={
            <g>
              <g style={{ filter: charLight('dusk', 'l', 'matte') }}>
                <CwiRig id="leon" stage="rookie_1998_classic" x={480} y={670} s={2.4} f={c.f} headTurnX={0.2} prop="none" faceRender={staticFace('leon', 'rookie_1998_classic', 'sad')} />
              </g>
              <g transform="translate(220, 320) rotate(-10)">
                <rect x={-80} y={-60} width={160} height={120} rx={6} fill="#F4EFE2" stroke={INK()} strokeWidth={lw(4)} />
                <path d="M 0 18 L -22 -4 A 14 14 0 0 1 0 -22 A 14 14 0 0 1 22 -4 Z" fill="#EF4444" stroke={INK()} strokeWidth={lw(2.5)} />
                <path d="M -2 -20 L 4 -4 L -4 8 L 2 18" stroke="#141110" strokeWidth={3} fill="none" />
              </g>
            </g>
          }
          right={
            <g>
              <g style={{ filter: charLight('dusk', 'l', 'matte') }}>
                <CwiRig id="leon" stage="rookie_1998" x={480} y={670} s={2.4} f={c.f} headTurnX={-0.2} prop="none" faceRender={staticFace('leon', 'rookie_1998', 'skeptical')} />
              </g>
              <AlarmClock x={740} y={320} s={1.6} hours={9.5} ring f={c.f} />
            </g>
          }
        />
      </g>
    ),
  },

  // 2b · 1998 guide reason: broken heart & empty glass closeup
  {
    s: 81.33,
    e: 85.8,
    hideGroundProps: true,
    noSafeFrame: true,
    light: ['dusk', 'l'],
    tr: { kind: 'cut' },
    cam: still(960, 540, 1.0),
    actors: [],
    screen: (c) => (
      <g>
        <SceneGrade tone="dusk" strength={0.45} />
        <SplitCompare
          f={c.f}
          at={-90}
          leftLabel="1998 GUIDE"
          rightLabel="2019 REMAKE"
          leftBg="#162238"
          rightBg="#1E2430"
          left={
            <g>
              <g style={{ filter: charLight('dusk', 'l', 'matte') }}>
                <CwiRig id="leon" stage="rookie_1998_classic" x={480} y={640} s={2.5} f={c.f} headTurnX={0.3} prop="none" faceRender={staticFace('leon', 'rookie_1998_classic', 'sad')} />
              </g>
              <g transform="translate(220, 310) rotate(-6) scale(1.15)">
                <rect x={-80} y={-60} width={160} height={120} rx={6} fill="#F4EFE2" stroke={INK()} strokeWidth={lw(4)} />
                <path d="M 0 18 L -22 -4 A 14 14 0 0 1 0 -22 A 14 14 0 0 1 22 -4 Z" fill="#EF4444" stroke={INK()} strokeWidth={lw(2.5)} />
                <path d="M -2 -20 L 4 -4 L -4 8 L 2 18" stroke="#141110" strokeWidth={3} fill="none" />
              </g>
            </g>
          }
          right={
            <g>
              <g style={{ filter: charLight('dusk', 'l', 'matte') }}>
                <CwiRig id="leon" stage="rookie_1998" x={480} y={670} s={2.4} f={c.f} headTurnX={-0.1} prop="none" faceRender={staticFace('leon', 'rookie_1998', 'tired')} />
              </g>
              <AlarmClock x={740} y={320} s={1.6} hours={9.5} ring f={c.f} />
            </g>
          }
        />
        <KeyPhrase f={c.f} at={fr(0.1)} out={fr(4.3)} x={960} y={180} anchor="middle" size={76} text="Dumped. Drank. Overslept." emph="OVERSLEPT" />
      </g>
    ),
  },

  // 2c · Remake keeps it simple: face-down alarm clock aside
  {
    s: 85.8,
    e: 90.66,
    hideGroundProps: true,
    noSafeFrame: true,
    light: ['dusk', 'l'],
    tr: { kind: 'cut' },
    cam: still(960, 540, 1.0),
    actors: [],
    screen: (c) => {
      const drop = interpolate(c.t, [2.8, 3.3], [0, 1], clamp);
      return (
        <g>
          <SceneGrade tone="dusk" strength={0.45} />
          <SplitCompare
            f={c.f}
            at={-90}
            leftLabel="1998 GUIDE"
            rightLabel="2019 REMAKE"
            leftBg="#162238"
            rightBg="#1E2430"
            left={
              <g style={{ filter: charLight('dusk', 'l', 'matte') }}>
                <CwiRig id="leon" stage="rookie_1998_classic" x={480} y={670} s={2.4} f={c.f} headTurnX={0.25} prop="none" faceRender={staticFace('leon', 'rookie_1998_classic', 'sad')} />
              </g>
            }
            right={
              <g>
                <g style={{ filter: charLight('dusk', 'l', 'matte') }}>
                  <CwiRig id="leon" stage="rookie_1998" x={480} y={670} s={2.4} f={c.f} headTurnX={-0.25} prop="none" faceRender={staticFace('leon', 'rookie_1998', 'embarrassed')} />
                </g>
                <g transform={`translate(740, ${340 + drop * 320}) rotate(${drop * 115})`}>
                  <AlarmClock x={0} y={0} s={1.5} hours={9.5} ring={drop < 0.8} f={c.f} />
                </g>
              </g>
            }
          />
          <KeyPhrase f={c.f} at={fr(3.0)} out={fr(4.8)} x={960} y={180} anchor="middle" size={82} text="Just late" emph="LATE" underline />
        </g>
      );
    },
  },

  // 3 · Arriving at gas station: Leon walks in, zombies shamble in far lane, NeonSign flickers
  {
    s: 90.66,
    e: 98.3,
    set: 'set_gas_station',
    light: ['night', 'r'],
    tr: { kind: 'cut' },
    cam: push(960, 540, 1.0, 1.12, 7.64),
    actors: [
      L('rookie_1998', 520, {
        prop: 'flashlight',
        headTurn: [1.5, 4.5, 0.4, -0.35],
        faceRender: face('leon', 'rookie_1998', [{ t: 0.0, emo: 'calm' }, { t: 1.3, emo: 'scared' }, { t: 4.3, emo: 'scared', gaze: [-0.5, 0] }], 10),
      }),
    ],
    act: (c) => {
      c.walk('leon', 0.4, 840, 2.8);
      c.stand('leon', 3.4, { stance: 'guard', expr: { brow: 'furrowed', mouth: 'stoic' } });
    },
    deco: (c) => (
      <g>
        <PoliceCruiser x={240} y={GROUND - 16} s={1.1} f={c.f} />
        <NeonSign f={c.f} x={680} y={510} text="GAS · 24H" color="#fb923c" />
        <GlowLight f={c.f} x={680} y={460} r={420} color="#FB923C" strength={0.28} />
        <Walker x={1280 + c.t * 18} y={GROUND - 30} s={1.25} phase={c.f * 0.06} kind="walk" color="#1e1b24" facing={-1} />
        <Walker x={1480 - c.t * 14} y={GROUND - 25} s={1.2} phase={c.f * 0.05 + 2} kind="walk" color="#26222e" facing={-1} />
      </g>
    ),
    screen: (c) => (
      <g>
        <Bokeh f={c.f} n={12} color="#93C5FD" />
        <SceneGrade tone="night" strength={0.65} />
        <KeyPhrase f={c.f} at={fr(1.3)} out={fr(6.8)} x={110} y={240} size={78} text="The town is eating itself" emph="EATING" />
      </g>
    ),
  },

  // 4 · Backing out of shop, Claire Redfield runs in -> two-shot + Callout
  {
    s: 98.3,
    e: 107.45,
    set: 'set_gas_station',
    light: ['night', 'r'],
    tr: { kind: 'cut' },
    cam: push(960, 540, 1.02, 1.14, 9.15),
    actors: [
      L('rookie_1998', 1120, {
        face: -1,
        prop: 'pistol',
        bodyTurn: [4.2, 5.2, -0.5, 0.1],
        headTurn: [4.2, 5.2, -0.3, 0.2],
        faceRender: face('leon', 'rookie_1998', [{ t: 0.1, emo: 'shocked', beat: true }, { t: 2.9, emo: 'determined' }, { t: 5.9, emo: 'determined', gaze: [0.4, 0] }], 11),
      }),
      C('claire', 'claire', 're2_1998', 1760, {
        face: -1,
        prop: 'pistol',
        bodyTurn: [4.2, 5.2, -0.5, -0.1],
        headTurn: [4.2, 5.2, -0.3, -0.2],
        faceRender: face('claire', 're2_1998', [{ t: 0.0, emo: 'determined' }, { t: 5.9, emo: 'determined', gaze: [-0.4, 0] }], 12),
      }),
    ],
    act: (c) => {
      c.walk('leon', 0.2, 820, 2.2, { face: 1 });
      c.pose('leon', 2.4, POSES.aim, { dur: 0.35, expr: { brow: 'furrowed', mouth: 'stoic' } });
      c.run('claire', 1.8, 1240, 2.0, { face: -1 });
      c.stand('claire', 3.8, { stance: 'guard', face: -1, expr: { brow: 'arched', mouth: 'gasp' } });
      c.stand('leon', 4.4, { stance: 'rest', still: true, expr: { brow: 'neutral', mouth: 'stoic' } });
    },
    deco: (c) => <GlowLight f={c.f} x={1500} y={480} r={420} color="#FDE68A" strength={0.25} />,
    screen: (c) => (
      <g>
        <SceneGrade tone="night" strength={0.6} />
        <Callout
          f={c.f}
          at={Math.round((101.13 - 98.3) * FPS)}
          x={1450}
          y={220}
          tx={1240}
          ty={430}
          size={60}
          title="Claire Redfield"
          aside="looking for her brother"
        />
        <KeyPhrase f={c.f} at={fr(0.0)} out={fr(2.7)} x={110} y={240} size={82} text="A very bad night" emph="BAD" />
        <KeyPhrase f={c.f} at={fr(7.0)} out={fr(9.05)} x={110} y={240} size={66} text={"She wants her brother.\nYou want your job."} emph="JOB" />
      </g>
    ),
  },

  // 5 · Tanker truck crash + explosion FlashPop & ShockwaveRing + Leon reaching through flames
  {
    s: 107.45,
    e: 116.55,
    set: 'set_gas_station',
    light: ['ember', 'l'],
    tr: { kind: 'cut' },
    cam: [
      { t: 0, x: 960, y: 540, z: 1.0 },
      { t: 4.5, x: 960, y: 540, z: 1.06 },
      { t: 5.5, x: 640, y: 500, z: 1.3, e: 'out' },
      { t: 9.1, x: 640, y: 500, z: 1.35 },
    ],
    actors: [
      L('rookie_1998', 780, {
        face: 1,
        prop: 'pistol',
        vis: [0, 3.0],
        faceRender: face('leon', 'rookie_1998', [{ t: 0.0, emo: 'calm' }, { t: 2.3, emo: 'shocked', beat: true }], 13),
      }),
      C('claire', 'claire', 're2_1998', 1120, {
        face: -1,
        prop: 'pistol',
        vis: [0, 3.0],
        faceRender: face('claire', 're2_1998', [{ t: 0.0, emo: 'determined' }, { t: 2.4, emo: 'shocked', beat: true }], 14),
      }),
      C('leon2', 'leon', 'rookie_1998', 560, {
        face: 1,
        prop: 'none',
        vis: [4.6, 12],
        faceRender: face('leon', 'rookie_1998', [{ t: 4.6, emo: 'shocked' }, { t: 6.4, emo: 'furious', talk: true }], 15),
      }),
    ],
    act: (c) => {
      c.run('leon', 0.2, 920, 1.4);
      c.run('claire', 0.2, 980, 1.4);
      c.pose('leon2', 4.6, POSES.reach, { dur: 0.4, expr: { brow: 'furrowed', mouth: 'gasp' } });
    },
    fx: [
      { t: 4.3, kind: 'flash', color: '#fff7ed', power: 3 },
      { t: 4.3, kind: 'ring', x: 1060, y: 780, r: 640, squash: 0.35, color: '#fb923c' },
      { t: 4.3, kind: 'shake', power: 4 },
      { t: 4.3, kind: 'chroma', power: 2 },
      { t: 4.3, kind: 'sfx', id: 'fire_burst', gain: -4 },
    ],
    deco: (c) => {
      const truckX = interpolate(c.t, [2.0, 4.3], [-420, 1020], clamp);
      const fireOn = c.t >= 4.3;
      return (
        <g>
          <PoliceCruiser x={960} y={GROUND - 12} s={1.15} f={c.f} wrecked={fireOn ? 1 : 0} />
          {c.t >= 1.8 && <TankerTruck x={truckX} y={GROUND - 30} s={1.1} />}
          {fireOn && (
            <g>
              <GlowLight f={c.f} x={1020} y={760} r={540} color="#F97316" strength={0.65} flicker={0.3} />
              <Smoke f={c.f} x={1020} y={780} color="rgba(40,30,30,0.75)" size={2.0} seed={9} />
              <Flame f={c.f} x={880} y={GROUND} h={210} seed={2} />
              <Flame f={c.f} x={1040} y={GROUND} h={245} seed={5} />
              <Flame f={c.f} x={1190} y={GROUND} h={195} seed={8} />
            </g>
          )}
        </g>
      );
    },
    screen: (c) => (
      <g>
        {c.t >= 4.3 && <Embers f={c.f} n={80} />}
        <SceneGrade tone="ember" strength={c.t >= 4.3 ? 0.85 : 0.4} />
        <KeyPhrase f={c.f} at={fr(2.2)} out={fr(6.0)} x={140} y={240} size={86} text="Tanker truck" emph="TRUCK" />
      </g>
    ),
  },

  // 6 · Separation: SpeechBubble "Meet at the station!" + cruiser crossed off InventoryHud + Partners counter
  {
    s: 116.55,
    e: 123.0,
    set: 'set_gas_station',
    light: ['ember', 'l'],
    tr: { kind: 'cut' },
    cam: push(960, 540, 1.12, 1.0, 6.45),
    actors: [
      L('rookie_1998', 620, {
        face: 1,
        prop: 'pistol',
        faceRender: face('leon', 'rookie_1998', [{ t: 0.0, emo: 'calm' }, { t: 3.0, emo: 'calm', gaze: [0.5, 0] }, { t: 5.0, emo: 'sad' }], 16),
      }),
      C('claire', 'claire', 're2_1998', 1240, {
        face: 1,
        prop: 'pistol',
        faceRender: face('claire', 're2_1998', [{ t: 0.0, emo: 'determined' }], 17),
      }),
    ],
    act: (c) => {
      c.stand('leon', 0, { stance: 'rest', expr: { brow: 'worried', mouth: 'stoic' } });
      c.run('claire', 0.6, 2060, 2.4, { face: 1 });
    },
    deco: (c) => (
      <g>
        <PoliceCruiser x={980} y={GROUND - 12} s={1.05} f={c.f} wrecked={1} />
        <Flame f={c.f} x={980} y={GROUND - 20} h={175} seed={11} />
        <Smoke f={c.f} x={980} y={GROUND - 60} color="rgba(50,40,40,0.65)" size={1.6} seed={11} />
      </g>
    ),
    screen: (c) => {
      const fCross = Math.round((120.04 - 116.55) * FPS);
      return (
        <g>
          <Embers f={c.f} n={65} />
          <SceneGrade tone="ember" strength={0.8} />
          <SpeechBubble f={c.f} at={6} out={110} x={680} y={240} tx={640} ty={380} lines={['Meet at the station!']} />
          <InventoryHud
            f={c.f}
            at={Math.round((118.26 - 116.55) * FPS)}
            slots={2}
            showcase={false}
            x={1850}
            y={70}
            items={[{ key: 'cruiser', label: 'Cruiser', at: -90, icon: <CruiserIcon struck={c.f >= fCross} /> }]}
          />
          <CounterBadge f={c.f} at={fr(4.9)} out={fr(6.4)} x={320} y={910} label="Partners" steps={[{ at: 0, n: 1 }, { at: fr(5.15), n: 0 }]} of={1} />
        </g>
      );
    },
  },

  // 7 · "Rating this start? A solid two out of ten." — deadpan glance + zombie holding 2/10 scorecard
  {
    s: 123.0,
    e: 126.14,
    set: 'set_gas_station',
    light: ['ember', 'l'],
    tr: { kind: 'cut' },
    cam: still(920, 460, 1.38),
    actors: [
      L('rookie_1998', 860, {
        face: 1,
        prop: 'pistol',
        headTurn: [0.3, 1.0, 0.25, 0.05],
        faceRender: face('leon', 'rookie_1998', [{ t: 0.0, emo: 'calm' }, { t: 1.3, emo: 'skeptical' }], 18),
      }),
    ],
    act: (c) => {
      c.stand('leon', 0, { stance: 'rest', still: true, expr: { brow: 'neutral', mouth: 'stoic' } });
    },
    deco: (c) => {
      const pop = interpolate(c.t, [1.2, 1.5], [0, 1], clamp);
      return (
        <g>
          <Walker x={1220} y={GROUND - 20} s={1.35} phase={c.f * 0.04} kind="idle" color="#2b2630" facing={-1} />
          {pop > 0.02 && (
            <g transform={`translate(1190, ${660 - pop * 60}) rotate(-6) scale(${pop})`}>
              <rect x={-54} y={-40} width={108} height={80} rx={6} fill="#F8FAFC" stroke={INK()} strokeWidth={lw(4)} />
              <text x={0} y={14} textAnchor="middle" fontFamily="Impact, sans-serif" fontSize={44} fill="#B91C1C">2 / 10</text>
            </g>
          )}
        </g>
      );
    },
    screen: (c) => (
      <g>
        <Embers f={c.f} n={50} />
        <SceneGrade tone="ember" strength={0.75} />
        <KeyPhrase f={c.f} at={fr(1.3)} out={fr(3.1)} x={180} y={240} size={94} text="2 / 10" aside="generous" emph="2" />
      </g>
    ),
  },

  // 8 · Walking up hill road toward the R.P.D. museum silhouette
  {
    s: 126.14,
    e: 133.06,
    set: 'set_gas_station',
    light: ['night', 'l'],
    tr: { kind: 'cut' },
    follow: { id: 'leon', k: 0.75, offX: 180 },
    actors: [
      L('rookie_1998', 460, {
        prop: 'flashlight',
        headTurn: [2.0, 4.5, 0.3, 0.1],
        faceRender: face('leon', 'rookie_1998', [{ t: 0.0, emo: 'calm' }, { t: 1.2, emo: 'calm', gaze: [0.4, -0.1] }, { t: 3.8, emo: 'skeptical' }], 19),
      }),
    ],
    act: (c) => {
      c.walk('leon', 0.2, 1080, 6.2);
    },
    deco: () => (
      <g transform="translate(1540, 560)">
        {/* distant R.P.D. museum silhouette */}
        <rect x={-220} y={80} width={440} height={290} fill="#1E293B" stroke={INK()} strokeWidth={lw(4)} />
        <path d="M -250 80 L 0 -30 L 250 80 Z" fill="#26334A" stroke={INK()} strokeWidth={lw(4)} />
        <rect x={-160} y={140} width={50} height={100} rx={25} fill="#FDE68A" opacity={0.35} />
        <rect x={110} y={140} width={50} height={100} rx={25} fill="#FDE68A" opacity={0.35} />
      </g>
    ),
    screen: (c) => (
      <g>
        <Bokeh f={c.f} n={12} color="#93C5FD" />
        <Embers f={c.f} n={25} />
        <SceneGrade tone="night" strength={0.65} />
        <Callout f={c.f} at={60} x={1140} y={220} tx={1520} ty={490} size={62} title="R.P.D." aside="former art museum" />
        <KeyPhrase f={c.f} at={fr(3.7)} out={fr(6.7)} x={140} y={240} size={76} text="It used to be a museum" emph="MUSEUM" />
      </g>
    ),
  },
];
