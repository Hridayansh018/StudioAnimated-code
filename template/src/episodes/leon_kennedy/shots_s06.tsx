// Section 06: V - Bingo (300.52 - 371.11 s). set_village; Leon agent_2004 (jacket ON), Ashley, Mendez, Plaga veins, [CTA].
import React from 'react';
import { interpolate } from 'remotion';
import { FPS, clamp } from '../../theme';
import { POSES } from '../../moves';
import { INK, lw, LightPool } from '../../look';
import { Walker } from '../../live';
import { Birds, Motes, Smoke } from '../../series/crazy_what_if/ambient';
import { AgeCounter, Callout, CaptionTag, InventoryHud, ListDrop, SpeechBubble } from '../../series/crazy_what_if/overlays';
import { Bokeh, Embers, Flame, GlowLight, SceneGrade } from '../../series/crazy_what_if/polish';
import { CounterBadge, HudBar, KeyPhrase, PortraitRow, SourceTag } from '../../series/crazy_what_if/typography';
import { MapView, PinDrop, makeMap } from '../../series/crazy_what_if/maps';
import { PoliceCruiser } from './leon_props';
import { GROUND } from './leon_sets';
import type { ShotDef } from './direct';
import { L, C, push, still, fr, face } from './shotlib';

const SPAIN_MAP = makeMap({
  w: 3200,
  h: 2000,
  seed: 64,
  islands: [{ x: 1600, y: 1000, rx: 1300, ry: 850, rough: 0.16 }],
  roads: 5,
  places: {
    village: { x: 1600, y: 980, label: 'Rural Spain', kind: 'city' },
  },
});

const JacketIcon: React.FC = () => (
  <g>
    <path d="M -18 -14 L -8 -20 L 0 -10 L 8 -20 L 18 -14 L 24 14 L 12 18 L 10 2 L 10 22 L -10 22 L -10 2 L -12 18 L -24 14 Z" fill="#5A3A24" stroke="#141110" strokeWidth={3} />
    <path d="M -9 -18 L 0 -8 L 9 -18" fill="none" stroke="#D9C6A5" strokeWidth={5} strokeLinecap="round" />
  </g>
);

const ParasiteIcon: React.FC = () => (
  <g>
    <circle cx={0} cy={0} r={22} fill="#14532D" stroke="#141110" strokeWidth={3} />
    <path d="M -8 10 Q -12 -6 0 -14 Q 12 -6 8 10" stroke="#86EFAC" strokeWidth={5} fill="none" strokeLinecap="round" />
  </g>
);

export const S06: ShotDef[] = [
  // 1a · Rural Spain map PinDrop
  {
    s: 300.52,
    e: 303.57,
    hideGroundProps: true,
    noSafeFrame: true,
    light: ['day', 'r'],
    tr: { kind: 'whip', dir: 1 },
    cam: still(960, 540, 1.0),
    actors: [],
    sfx: [{ t: 0.1, id: 'whoosh_short', gain: -8 }],
    screen: (c) => (
      <g>
        <MapView f={c.f} map={SPAIN_MAP} cam={[{ at: 0, x: 1600, y: 980, zoom: 0.72 }, { at: 70, x: 1600, y: 980, zoom: 1.25 }]}>
          <PinDrop f={c.f} at={4} place="village" label="Rural Spain" sub="the village" icon="pin" />
        </MapView>
        <SourceTag f={c.f} at={fr(0.2)} out={fr(3.0)} text="Resident Evil 4 · 2023" />
        <AgeCounter f={c.f} at={4} from={27} to={27} x={70} y={70} />
        <AgeCounter f={c.f} at={8} label="YEAR" from={2004} to={2004} x={70} y={175} />
      </g>
    ),
  },

  // 1b · Leon steps out in shearling jacket + INV+ jacket + CaptionTag "ICONIC. FRAGILE."
  {
    s: 303.57,
    e: 310.63,
    set: 'set_village',
    light: ['day', 'r'],
    tr: { kind: 'cut' },
    cam: push(960, 540, 1.0, 1.12, 7.06),
    actors: [
      L('agent_2004', 540, {
        prop: 'pistol',
        headTurn: [1.5, 4.0, 0.35, -0.15],
        faceRender: face('leon', 'agent_2004', [{ t: 0.0, emo: 'calm' }, { t: 1.5, emo: 'calm', gaze: [0.5, 0] }, { t: 5.5, emo: 'smug' }], 60),
      }),
    ],
    act: (c) => {
      c.walk('leon', 0.2, 920, 2.4);
      c.stand('leon', 2.6, { stance: 'rest', still: true, expr: { brow: 'neutral', mouth: 'smile' } });
    },
    deco: (c) => (
      <g>
        <GlowLight f={c.f} x={1540} y={240} r={540} color="#FFE9C4" strength={0.28} />
        <PoliceCruiser x={240} y={GROUND - 14} s={1.15} f={c.f} />
      </g>
    ),
    screen: (c) => (
      <g>
        <Bokeh f={c.f} n={10} color="#FFE9C4" />
        <SceneGrade tone="day" strength={0.45} />
        <CaptionTag f={c.f} at={Math.round((307.56 - 303.57) * FPS)} x={420} y={240} lines={['ICONIC.', 'FRAGILE.']} />
        <InventoryHud
          f={c.f}
          at={Math.round((309.34 - 303.57) * FPS) - 10}
          slots={3}
          x={1850}
          y={70}
          items={[{ key: 'jacket', label: 'Shearling Jacket', icon: <JacketIcon />, at: Math.round((309.34 - 303.57) * FPS) }]}
        />
        <KeyPhrase f={c.f} at={fr(1.45)} out={fr(5.3)} x={140} y={760} size={82} text="The jacket" emph="JACKET" />
        <KeyPhrase f={c.f} at={fr(5.5)} out={fr(7.0)} x={140} y={760} size={78} text="Iconic. Fragile." emph="FRAGILE" />
      </g>
    ),
  },

  // 2 · Dark line played straight: empty police car on bridge (no escort bodies)
  {
    s: 310.63,
    e: 315.58,
    set: 'set_village',
    light: ['day', 'r'],
    letterbox: true,
    tr: { kind: 'cut' },
    cam: push(960, 560, 1.0, 1.12, 4.95),
    tint: { color: '#0f172a', opacity: 0.24 },
    actors: [],
    deco: (c) => (
      <g>
        <PoliceCruiser x={960} y={GROUND - 16} s={1.4} f={c.f} lights={false} />
        <Birds f={c.f} n={5} y={260} />
      </g>
    ),
    screen: (c) => (
      <g>
        <Bokeh f={c.f} n={10} color="#CBD5E1" />
        <SceneGrade tone="day" strength={0.5} />
      </g>
    ),
  },

  // 3 · Ganados + chainsaw threat -> Leon backpedals and aims
  {
    s: 315.58,
    e: 324.55,
    set: 'set_village',
    light: ['dusk', 'r'],
    tr: { kind: 'cut' },
    cam: push(960, 540, 1.0, 1.14, 8.97),
    actors: [
      L('agent_2004', 620, {
        face: 1,
        prop: 'pistol',
        faceRender: face('leon', 'agent_2004', [{ t: 0.0, emo: 'calm' }, { t: 2.6, emo: 'determined' }, { t: 4.9, emo: 'scared' }, { t: 7.9, emo: 'scared', gaze: [0.5, 0] }], 61),
      }),
    ],
    act: (c) => {
      c.walk('leon', 0.2, 860, 2.2);
      c.walk('leon', 4.5, 640, 2.0, { face: 1 });
      c.pose('leon', 6.5, POSES.aim, { dur: 0.35, expr: { brow: 'furrowed', mouth: 'snarl' } });
    },
    deco: (c) => {
      const gx = interpolate(c.t, [4.0, 8.2], [1760, 1180], clamp);
      return (
        <g>
          <Flame f={c.f} x={1080} y={GROUND} h={170} seed={3} />
          <Smoke f={c.f} x={1080} y={840} color="rgba(60,50,40,0.5)" size={1.4} seed={3} />
          <Walker x={gx} y={GROUND - 10} s={1.6} phase={c.f * 0.14} kind="run" color="#292524" facing={-1} />
          <Walker x={1440 - c.t * 24} y={GROUND - 14} s={1.4} phase={c.f * 0.08} kind="walk" color="#3f3f46" facing={-1} />
          <Walker x={1580 - c.t * 20} y={GROUND - 14} s={1.4} phase={c.f * 0.07 + 2} kind="walk" color="#27272a" facing={-1} />
        </g>
      );
    },
    screen: (c) => (
      <g>
        <Embers f={c.f} n={45} />
        <SceneGrade tone="dusk" strength={0.65} />
        <Callout f={c.f} at={Math.round((318.15 - 315.58) * FPS)} out={fr(4.6)} x={1420} y={240} tx={1380} ty={560} size={60} title="Ganados" aside="infected villagers" />
        <PortraitRow
          f={c.f}
          at={fr(2.6)}
          out={fr(8.8)}
          x={480}
          y={200}
          r={64}
          gap={115}
          items={[
            {
              name: 'Villager',
              art: (
                <g>
                  <circle cx={0} cy={-10} r={24} fill="#3F3F46" />
                  <path d="M -36 58 Q -30 16 0 16 Q 30 16 36 58 Z" fill="#27272A" />
                </g>
              ),
            },
            {
              name: 'Villager',
              art: (
                <g>
                  <circle cx={0} cy={-10} r={24} fill="#52525B" />
                  <path d="M -36 58 Q -30 16 0 16 Q 30 16 36 58 Z" fill="#18181B" />
                </g>
              ),
            },
            {
              name: 'Chainsaw',
              art: (
                <g>
                  <rect x={-32} y={-36} width={64} height={82} rx={12} fill="#B45309" />
                  <circle cx={-12} cy={-8} r={6} fill="#090D16" />
                  <circle cx={12} cy={-8} r={6} fill="#090D16" />
                </g>
              ),
            },
          ]}
        />
        <HudBar f={c.f} at={fr(4.9)} out={fr(8.85)} x={80} y={960} label="Threat" value={0.85} color="#E0321F" />
        <KeyPhrase f={c.f} at={fr(4.8)} out={fr(8.85)} x={140} y={760} size={80} text="...and a chainsaw" emph="CHAINSAW" underline />
      </g>
    ),
  },

  // 4 · Church bell rings -> villagers leave -> "Bingo?" + bingo card aside
  {
    s: 324.55,
    e: 332.85,
    set: 'set_village',
    light: ['dusk', 'r'],
    tr: { kind: 'cut' },
    cam: [
      { t: 0, x: 960, y: 540, z: 1.0 },
      { t: 4.5, x: 960, y: 540, z: 1.04 },
      { t: 5.3, x: 840, y: 460, z: 1.32, e: 'out' },
      { t: 8.3, x: 840, y: 460, z: 1.36 },
    ],
    actors: [
      L('agent_2004', 840, {
        face: 1,
        prop: 'pistol',
        headTurn: [3.2, 6.2, -0.45, 0.45],
        faceRender: face('leon', 'agent_2004', [{ t: 0.0, emo: 'calm' }, { t: 2.1, emo: 'shocked', beat: true }, { t: 5.1, emo: 'shocked', gaze: [0.5, 0] }, { t: 7.0, emo: 'skeptical', talk: true }], 62),
      }),
    ],
    act: (c) => {
      c.stand('leon', 0, { stance: 'rest', still: true, expr: { brow: 'arched', mouth: 'stoic' } });
    },
    deco: (c) => {
      const walkOff = interpolate(c.t, [1.5, 4.8], [1280, 2100], clamp);
      return (
        <g>
          <Flame f={c.f} x={1080} y={GROUND} h={160} seed={4} />
          <Walker x={walkOff} y={GROUND - 10} s={1.45} phase={c.f * 0.08} kind="walk" color="#292524" facing={1} />
          <Walker x={walkOff + 140} y={GROUND - 12} s={1.4} phase={c.f * 0.08 + 1.5} kind="walk" color="#3f3f46" facing={1} />
        </g>
      );
    },
    screen: (c) => {
      const fBingo = Math.round((331.55 - 324.55) * FPS);
      return (
        <g>
          <Embers f={c.f} n={45} />
          <SceneGrade tone="dusk" strength={0.65} />
          <KeyPhrase f={c.f} at={fr(2.1)} out={fr(6.4)} x={140} y={240} size={82} text="The bell rings" emph="BELL" />
          <SpeechBubble f={c.f} at={fBingo - 10} x={1080} y={280} tx={920} ty={380} lines={['Bingo?']} />
          {c.f >= fBingo && (
            <g transform="translate(1520, 420) rotate(5)">
              <rect x={-90} y={-110} width={180} height={220} rx={8} fill="#F8FAFC" stroke={INK()} strokeWidth={lw(4)} />
              <rect x={-90} y={-110} width={180} height={46} fill="#B91C1C" stroke={INK()} strokeWidth={lw(4)} />
              <text x={0} y={-78} textAnchor="middle" fontFamily="Impact, sans-serif" fontSize={32} fill="#F8FAFC">BINGO</text>
              <circle cx={0} cy={20} r={28} fill="#DC2626" opacity={0.75} />
            </g>
          )}
        </g>
      );
    },
  },

  // 5 · Bitores Mendez (1.30 heightScale vs Leon 1.00)
  {
    s: 332.85,
    e: 338.62,
    set: 'set_village',
    light: ['dusk', 'r'],
    tr: { kind: 'cut' },
    cam: [
      { t: 0, x: 960, y: 540, z: 1.0 },
      { t: 3.4, x: 1080, y: 490, z: 1.15, e: 'io' },
      { t: 5.77, x: 1120, y: 420, z: 1.24, e: 'out' },
    ],
    actors: [
      L('agent_2004', 760, {
        face: 1,
        prop: 'pistol',
        headTurnY: [1.5, 4.5, 0, -0.55],
        faceRender: face('leon', 'agent_2004', [{ t: 0.0, emo: 'calm' }, { t: 1.4, emo: 'shocked', beat: true }, { t: 4.4, emo: 'shocked', gaze: [0.5, -0.4] }], 63),
      }),
      C('mendez', 'mendez', 'chief_2004', 1320, {
        face: -1,
        prop: 'none',
        faceRender: face('mendez', 'chief_2004', [{ t: 0.0, emo: 'angry' }, { t: 4.4, emo: 'angry', gaze: [-0.5, 0.2] }], 64),
      }),
    ],
    act: (c) => {
      c.stand('leon', 0, { stance: 'guard', expr: { brow: 'arched', mouth: 'gasp' } });
      c.walk('mendez', 0.2, 1140, 2.2, { face: -1 });
      c.stand('mendez', 2.4, { stance: 'rest', still: true, expr: { brow: 'furrowed', mouth: 'frown' } });
    },
    fx: [{ t: 4.5, kind: 'badge', x: 760, y: 400, badge: 'sweat', hold: 36 }],
    deco: (c) => <Flame f={c.f} x={1620} y={GROUND} h={175} seed={6} />,
    screen: (c) => (
      <g>
        <Embers f={c.f} n={45} />
        <SceneGrade tone="dusk" strength={0.65} />
        <Callout f={c.f} at={Math.round((337.85 - 332.85) * FPS) - 30} x={1480} y={200} tx={1160} ty={330} size={58} title="Bitores Mendez" aside="village chief, still growing" />
        <KeyPhrase f={c.f} at={fr(4.8)} out={fr(5.7)} x={120} y={240} size={78} text="Then he gets taller" emph="TALLER" />
      </g>
    ),
  },

  // 6 · Rescuing Ashley Graham + Callout + SpeechBubble "Leon, help!"
  {
    s: 338.62,
    e: 343.74,
    set: 'set_village',
    light: ['dusk', 'l'],
    tr: { kind: 'cut' },
    cam: push(960, 540, 1.04, 1.16, 5.12),
    actors: [
      L('agent_2004', 640, {
        face: 1,
        prop: 'pistol',
        faceRender: face('leon', 'agent_2004', [{ t: 0.1, emo: 'tender' }, { t: 3.1, emo: 'tender', gaze: [0.5, 0] }], 65),
      }),
      C('ashley', 'ashley', 're4_2004', 1240, {
        face: -1,
        prop: 'none',
        faceRender: face('ashley', 're4_2004', [{ t: 0.0, emo: 'scared' }, { t: 2.9, emo: 'scared', talk: true }], 66),
      }),
    ],
    act: (c) => {
      c.walk('leon', 0.2, 840, 1.8);
      c.pose('ashley', 0, POSES.sit, { expr: { brow: 'worried', mouth: 'gasp' } });
      c.move('ashley', 0.6, 'getUp');
      c.run('ashley', 2.0, 1020, 1.4, { face: -1 });
    },
    deco: (c) => <GlowLight f={c.f} x={420} y={420} r={480} color="#FDE68A" strength={0.28} flicker={0.15} />,
    screen: (c) => (
      <g>
        <SceneGrade tone="dusk" strength={0.6} />
        <Callout f={c.f} at={10} out={90} x={1440} y={220} tx={1180} ty={430} size={58} title="Ashley Graham" aside="the President's daughter" />
        <SpeechBubble f={c.f} at={Math.round((341.47 - 338.62) * FPS)} x={1260} y={320} tx={1060} ty={440} lines={['Leon, help!']} />
      </g>
    ),
  },

  // 7 · Luis Sera text tag + Plaga infection veins start on RIGHT side of Leon's neck
  {
    s: 343.74,
    e: 350.72,
    set: 'set_village',
    light: ['dusk', 'r'],
    tr: { kind: 'cut' },
    cam: push(940, 520, 1.05, 1.24, 6.98),
    actors: [
      L('agent_2004', 760, {
        face: 1,
        prop: 'none',
        veinsAt: 4.0,
        faceRender: face('leon', 'agent_2004', [{ t: 0.0, emo: 'calm' }, { t: 3.0, emo: 'calm', gaze: [0.4, 0] }, { t: 4.1, emo: 'pain', beat: true }], 67),
      }),
      C('ashley', 'ashley', 're4_2004', 560, {
        face: 1,
        prop: 'none',
        faceRender: face('ashley', 're4_2004', [{ t: 0.0, emo: 'scared' }, { t: 3.0, emo: 'scared', gaze: [0.5, 0] }, { t: 4.2, emo: 'sad' }], 68),
      }),
    ],
    act: (c) => {
      c.walk('leon', 0.2, 980, 2.4);
      c.walk('ashley', 0.2, 760, 2.4);
      c.pose('leon', 4.0, POSES.clutch, { dur: 0.6, expr: { brow: 'worried', mouth: 'gasp' } });
    },
    fx: [{ t: 4.1, kind: 'punch', power: 1.4 }],
    screen: (c) => (
      <g>
        <Embers f={c.f} n={35} />
        <SceneGrade tone="dusk" strength={0.65} />
        <Callout f={c.f} at={12} out={110} x={1400} y={240} tx={1180} ty={560} size={60} title="Luis Sera" aside="joins your side" />
        <KeyPhrase f={c.f} at={fr(0.0)} out={fr(3.8)} x={140} y={240} size={78} text="+ Luis Sera" aside="ex-cult" emph="LUIS" />
      </g>
    ),
  },

  // 8 · Inventory check: jacket ✓, parasite ✓, backup ✗
  {
    s: 350.72,
    e: 355.65,
    set: 'set_village',
    light: ['dusk', 'r'],
    tr: { kind: 'cut' },
    cam: still(940, 480, 1.32),
    actors: [
      L('agent_2004', 940, {
        face: 1,
        prop: 'none',
        veins: true,
        headTurn: [0.3, 1.2, 0.25, 0.0],
        faceRender: face('leon', 'agent_2004', [{ t: 0.1, emo: 'tired' }, { t: 3.1, emo: 'tired', gaze: [0.4, 0] }], 69),
      }),
    ],
    act: (c) => {
      c.stand('leon', 0, { stance: 'rest', still: true, expr: { brow: 'neutral', mouth: 'stoic' } });
    },
    screen: (c) => (
      <g>
        <Embers f={c.f} n={35} />
        <SceneGrade tone="dusk" strength={0.65} />
        <InventoryHud
          f={c.f}
          at={6}
          slots={3}
          showcase={false}
          x={1850}
          y={70}
          items={[
            { key: 'jacket', label: 'Jacket', at: -90, icon: <JacketIcon /> },
            { key: 'parasite', label: 'Plaga', at: 18, icon: <ParasiteIcon /> },
            {
              key: 'backup',
              label: 'No Backup',
              at: -90,
              icon: (
                <g>
                  <line x1={-24} y1={-24} x2={24} y2={24} stroke="#EF4444" strokeWidth={9} strokeLinecap="round" />
                  <line x1={24} y1={-24} x2={-24} y2={24} stroke="#EF4444" strokeWidth={9} strokeLinecap="round" />
                </g>
              ),
            },
          ]}
        />
        <KeyPhrase f={c.f} at={fr(0.0)} out={fr(4.8)} x={140} y={240} size={84} text="Zero backup" emph="ZERO" underline />
      </g>
    ),
  },

  // 9a · Mid-roll CTA part 1: village at dusk, Leon sitting on well edge + "Who's next?" list
  {
    s: 355.65,
    e: 359.6,
    set: 'set_village',
    light: ['dusk', 'r'],
    tr: { kind: 'cut' },
    cam: push(960, 540, 1.0, 1.12, 3.95),
    actors: [
      L('agent_2004', 760, {
        face: 1,
        prop: 'pistol',
        veins: true,
        faceRender: face('leon', 'agent_2004', [{ t: 0.0, emo: 'calm' }, { t: 1.0, emo: 'calm', gaze: [0.4, 0] }], 70),
      }),
    ],
    act: (c) => {
      c.pose('leon', 0, POSES.sit, { expr: { brow: 'neutral', mouth: 'stoic' } });
      c.pose('leon', 1.4, POSES.carry, { dur: 1.0, expr: { brow: 'neutral', mouth: 'stoic' } });
    },
    deco: (c) => (
      <g>
        <Flame f={c.f} x={1180} y={GROUND} h={175} seed={9} />
        <Smoke f={c.f} x={1180} y={840} color="rgba(60,50,40,0.45)" size={1.4} seed={9} />
        <Birds f={c.f} n={5} y={220} />
      </g>
    ),
    screen: (c) => (
      <g>
        <Embers f={c.f} n={45} />
        <Bokeh f={c.f} n={10} color="#FFD9A0" />
        <SceneGrade tone="dusk" strength={0.65} />
        <ListDrop
          f={c.f}
          at={10}
          x={1240}
          y={140}
          w={580}
          title="Who's next?"
          items={[
            { text: '? ? ?' },
            { text: 'Drop a name below' },
          ]}
        />
        <KeyPhrase f={c.f} at={fr(0.9)} out={fr(3.85)} x={140} y={240} size={86} text="Who's next?" emph="NEXT" underline />
      </g>
    ),
  },

  // 9b · Mid-roll CTA part 2: close-up + Leon checks aim and prepares to head back
  {
    s: 359.6,
    e: 363.4,
    set: 'set_village',
    light: ['dusk', 'r'],
    tr: { kind: 'cut' },
    cam: push(880, 500, 1.16, 1.28, 3.8),
    actors: [
      L('agent_2004', 760, {
        face: 1,
        prop: 'pistol',
        veins: true,
        headTurn: [0.3, 2.2, 0.2, -0.15],
        faceRender: face('leon', 'agent_2004', [{ t: 0.0, emo: 'calm' }, { t: 1.5, emo: 'calm', gaze: [-0.4, 0] }], 71),
      }),
    ],
    act: (c) => {
      c.pose('leon', 0, POSES.carry, { expr: { brow: 'neutral', mouth: 'stoic' } });
    },
    deco: (c) => (
      <g>
        <Flame f={c.f} x={1180} y={GROUND} h={175} seed={9} />
        <Smoke f={c.f} x={1180} y={840} color="rgba(60,50,40,0.45)" size={1.4} seed={9} />
        <Birds f={c.f} n={5} y={220} />
      </g>
    ),
    screen: (c) => (
      <g>
        <Embers f={c.f} n={45} />
        <Bokeh f={c.f} n={10} color="#FFD9A0" />
        <SceneGrade tone="dusk" strength={0.65} />
        <ListDrop
          f={c.f}
          at={-90}
          x={1240}
          y={140}
          w={580}
          title="Who's next?"
          items={[
            { text: '? ? ?' },
            { text: 'Drop a name below' },
          ]}
        />
      </g>
    ),
  },

  // 9c · Mid-roll CTA part 3: Leon stands up and walks back into the village
  {
    s: 363.4,
    e: 371.11,
    set: 'set_village',
    light: ['dusk', 'r'],
    tr: { kind: 'cut' },
    cam: push(940, 520, 1.12, 1.24, 7.71),
    actors: [
      L('agent_2004', 760, {
        face: 1,
        prop: 'pistol',
        veins: true,
        faceRender: face('leon', 'agent_2004', [{ t: 0.0, emo: 'calm' }, { t: 2.3, emo: 'calm', gaze: [0.5, 0] }, { t: 4.35, emo: 'smug' }], 72),
      }),
    ],
    act: (c) => {
      c.pose('leon', 0, POSES.sit, { expr: { brow: 'neutral', mouth: 'stoic' } });
      c.move('leon', 2.8, 'getUp');
      c.walk('leon', 4.6, 1080, 2.2);
    },
    deco: (c) => (
      <g>
        <Flame f={c.f} x={1180} y={GROUND} h={175} seed={9} />
        <Smoke f={c.f} x={1180} y={840} color="rgba(60,50,40,0.45)" size={1.4} seed={9} />
        <Birds f={c.f} n={4} y={240} />
      </g>
    ),
    screen: (c) => (
      <g>
        <Embers f={c.f} n={45} />
        <Bokeh f={c.f} n={10} color="#FFD9A0" />
        <SceneGrade tone="dusk" strength={0.65} />
        <ListDrop
          f={c.f}
          at={-90}
          x={1240}
          y={140}
          w={580}
          title="Who's next?"
          items={[
            { text: '? ? ?', tickAt: 24 },
            { text: 'Drop a name below' },
          ]}
        />
      </g>
    ),
  },
];
