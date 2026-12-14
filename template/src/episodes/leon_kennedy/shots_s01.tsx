// Section 01: Day Zero (0.0 - 67.77 s). Times are global seconds (audio/timing_s01.json);
// inside each shot, `act` and `screen` times are local to the shot start.
import React from 'react';
import { interpolate } from 'remotion';
import { FPS, clamp } from '../../theme';
import { POSES } from '../../moves';
import { INK, lw, LightPool } from '../../look';
import { DayNightSky, Clouds, Smoke, Motes, SeasonTree, SeasonGround } from '../../series/crazy_what_if/ambient';
import { AgeCounter, Callout, InventoryHud, ListDrop, Stamp } from '../../series/crazy_what_if/overlays';
import { Bokeh, Embers, Flame, GlowLight, SceneGrade } from '../../series/crazy_what_if/polish';
import { CounterBadge, HudBar, KeyPhrase, PortraitRow, SourceTag } from '../../series/crazy_what_if/typography';
import { MapView, PinDrop, makeMap } from '../../series/crazy_what_if/maps';
import { CalendarFlip, ClockSpin, FastForwardTag, OnionSkin, TimeRush, timeline } from '../../series/crazy_what_if/timelapse';
import { CwiRig, originFor } from './leon_figures';
import { AlarmClock, CalendarPage } from './leon_props';
import { GROUND } from './leon_sets';
import type { ShotDef } from './direct';
import { L, push, still, heartbeat, fr, face, staticFace } from './shotlib';

const RACCOON_MAP = makeMap({
  w: 3200,
  h: 2000,
  seed: 29,
  islands: [{ x: 1600, y: 1000, rx: 1380, ry: 860, rough: 0.16 }],
  rivers: [[[460, 1280], [1160, 1120], [1740, 990], [2680, 1080]]],
  roads: 6,
  places: {
    raccoon: { x: 1640, y: 920, label: 'Raccoon City', kind: 'city' },
    arklay: { x: 2080, y: 620, label: 'Arklay Hills', kind: 'town' },
    stoneville: { x: 1080, y: 1220, label: 'Stoneville', kind: 'town' },
  },
  seaLabels: [{ text: 'MIDWEST', x: 2560, y: 1680 }],
});

const BadgeIcon: React.FC<{ muted?: boolean }> = ({ muted }) => (
  <g opacity={muted ? 0.45 : 1}>
    <polygon points="0,-24 18,-14 14,14 0,24 -14,14 -18,-14" fill={muted ? '#64748B' : '#B08A3A'} stroke="#141110" strokeWidth={3} />
    <circle cx={0} cy={-2} r={7} fill={muted ? '#94A3B8' : '#FDE68A'} stroke="#141110" strokeWidth={2} />
  </g>
);

const JacketIcon: React.FC<{ muted?: boolean }> = ({ muted }) => (
  <g opacity={muted ? 0.45 : 1}>
    <path d="M -18 -14 L -8 -20 L 0 -10 L 8 -20 L 18 -14 L 24 14 L 12 18 L 10 2 L 10 22 L -10 22 L -10 2 L -12 18 L -24 14 Z" fill={muted ? '#64748B' : '#5A3A24'} stroke="#141110" strokeWidth={3} />
    <path d="M -9 -18 L 0 -8 L 9 -18" fill="none" stroke={muted ? '#94A3B8' : '#D9C6A5'} strokeWidth={5} strokeLinecap="round" />
  </g>
);

const HairIcon: React.FC<{ muted?: boolean }> = ({ muted }) => (
  <g opacity={muted ? 0.45 : 1}>
    <path d="M -20 -6 C -22 -24 22 -24 20 -6 Q 10 -14 2 -16 Q -12 -6 -16 14 Q -4 4 2 -6 Q 10 0 18 8 Z" fill={muted ? '#64748B' : '#8A7052'} stroke="#141110" strokeWidth={3} />
  </g>
);

const DeskWood: React.FC = () => (
  <g>
    <rect x={0} y={0} width={1920} height={1080} fill="#4E3524" />
    {Array.from({ length: 14 }).map((_, k) => (
      <path key={k} d={`M 0 ${k * 82} Q 960 ${k * 82 + ((k % 3) - 1) * 18} 1920 ${k * 82}`} stroke="#3A2517" strokeWidth={3} fill="none" opacity={0.45} />
    ))}
    <LightPool x={960} y={480} r={820} color="#ffd99c" strength={0.28} />
  </g>
);

export const S01: ShotDef[] = [
  // 1 · Cold open part 1: burning Raccoon street run + Career Path list item 1
  {
    s: 0.0,
    e: 6.95,
    set: 'set_gas_station',
    light: ['ember', 'l'],
    tr: { kind: 'cut' },
    follow: { id: 'leon', k: 0.85, offX: 160 },
    actors: [
      L('rookie_1998', 360, {
        prop: 'pistol',
        bodyTurn: [4.1, 5.2, 0.5, 0],
        headTurn: [4.1, 5.2, 0.35, 0],
        faceRender: face('leon', 'rookie_1998', [{ t: 0.1, emo: 'determined' }, { t: 3.1, emo: 'determined', gaze: [0.5, 0] }], 1),
      }),
    ],
    act: (c) => {
      c.run('leon', 0.2, 1020, 3.8);
      c.stand('leon', 4.1, { stance: 'rest', still: true, expr: { brow: 'furrowed', mouth: 'stoic' } });
    },
    deco: (c) => (
      <g>
        <Flame f={c.f} x={1340} y={890} h={185} seed={4} />
        <Smoke f={c.f} x={1180} y={880} color="rgba(50,42,48,0.55)" size={1.6} seed={7} />
        <LightPool x={1080} y={840} r={320} color="#fb923c" strength={0.45} flicker={0.25} />
      </g>
    ),
    screen: (c) => (
      <g>
        <Embers f={c.f} n={55} />
        <SceneGrade tone="ember" strength={0.8} />
        <SourceTag f={c.f} at={0} out={fr(6.6)} corner="tl" text="Resident Evil 2 · 1998" />
        <ListDrop
          f={c.f}
          at={8}
          x={1240}
          y={65}
          w={620}
          title="Your career path"
          items={[
            { text: 'Survive an erased city', tickAt: Math.round(5.62 * FPS) },
            { text: 'Save First Daughter' },
            { text: 'Shoot a President' },
          ]}
        />
        <KeyPhrase f={c.f} at={fr(2.9)} out={fr(5.2)} x={120} y={240} size={82} text="Survive a city" emph="CITY" />
        <KeyPhrase f={c.f} at={fr(5.4)} out={fr(6.85)} x={120} y={260} size={86} text="Day one" aside="literally" emph="ONE" underline />
      </g>
    ),
  },

  // 2 · Cold open part 2: rural Spain run -> aim + items 2 & 3 tick + question badge
  {
    s: 6.95,
    e: 13.81,
    set: 'set_village',
    light: ['day', 'r'],
    tr: { kind: 'cut' },
    cam: push(940, 540, 1.0, 1.08, 6.86),
    actors: [
      L('agent_2004', 420, {
        prop: 'pistol',
        headTurn: [3.2, 3.6, 0.35, -0.05],
        faceRender: face('leon', 'agent_2004', [{ t: 0.0, emo: 'calm' }, { t: 3.3, emo: 'grief' }], 2),
      }),
    ],
    act: (c) => {
      c.run('leon', 0.0, 930, 2.7);
      c.pose('leon', 2.7, POSES.aim, { dur: 0.35, expr: { brow: 'furrowed', mouth: 'stoic' } });
    },
    fx: [{ t: 4.5, kind: 'badge', x: 930, y: 310, badge: 'question', hold: 48 }],
    deco: (c) => <GlowLight f={c.f} x={1480} y={220} r={480} color="#FFE9C4" strength={0.32} />,
    screen: (c) => (
      <g>
        <Bokeh f={c.f} n={12} color="#FFE9C4" />
        <SceneGrade tone="day" strength={0.55} />
        <ListDrop
          f={c.f}
          at={-90}
          x={1240}
          y={65}
          w={620}
          title="Your career path"
          items={[
            { text: 'Survive an erased city', tickAt: -90 },
            { text: 'Save First Daughter', tickAt: 4 },
            { text: 'Shoot a President', tickAt: Math.round((10.24 - 6.95) * FPS) },
          ]}
        />
        <KeyPhrase f={c.f} at={fr(0.0)} out={fr(3.0)} x={110} y={210} size={74} text={"Rescue the\nPresident's daughter"} />
        <KeyPhrase f={c.f} at={fr(3.2)} out={fr(5.5)} x={110} y={240} size={82} text="Shoot a President" emph="PRESIDENT" />
        <KeyPhrase f={c.f} at={fr(5.7)} out={fr(6.75)} x={110} y={240} size={78} text="Different President" aside="long story" />
      </g>
    ),
  },

  // 3 · Cold open twist: 2026 veteran Leon in Raccoon ruins + torn DAY 1 calendar page
  {
    s: 13.81,
    e: 18.88,
    set: 'set_raccoon_ruins',
    light: ['dusk', 'r'],
    letterbox: true,
    tr: { kind: 'whip', dir: 1 },
    cam: push(960, 540, 1.0, 1.12, 5.07),
    actors: [
      L('veteran_2026', 920, {
        prop: 'none',
        bodyTurn: [0.2, 3.2, -0.85, -0.1],
        headTurn: [0.5, 3.4, -0.65, -0.1],
        faceRender: face('leon', 'veteran_2026', [{ t: 0.0, emo: 'tired' }, { t: 3.6, emo: 'shocked', beat: true }], 3),
      }),
    ],
    act: (c) => {
      c.stand('leon', 0, { stance: 'rest', still: true, expr: { brow: 'worried', mouth: 'stoic' } });
    },
    fx: [...heartbeat(3.3, 4.9, 0.75, 1.1), { t: 3.58, kind: 'punch', power: 1.6 }],
    front: (c) => {
      const pop = interpolate(c.t, [3.3, 3.7], [0, 1], clamp);
      return (
        <g>
          <GlowLight f={c.f} x={1460} y={560} r={540} color="#FFD9A0" strength={0.28} />
          {pop > 0.02 && (
            <g opacity={pop}>
              <CalendarPage x={1320} y={810} s={1.05} rot={-12} />
            </g>
          )}
        </g>
      );
    },
    screen: (c) => (
      <g>
        <Embers f={c.f} n={30} color="#D6D3D1" speed={0.8} />
        <SceneGrade tone="dusk" strength={0.85} />
        <KeyPhrase f={c.f} at={fr(3.6)} out={fr(5.0)} x={140} y={250} size={88} text="Your first day" emph="FIRST" underline />
      </g>
    ),
  },

  // 4a · Cradle cut (wide): baby Leon in crib, AgeCounter 0, InventoryHud slides in
  {
    s: 18.88,
    e: 21.75,
    hideGroundProps: true,
    noSafeFrame: true,
    light: ['day', 'l'],
    tr: { kind: 'dip', half: 8 },
    cam: push(960, 560, 1.0, 1.08, 2.87),
    actors: [
      L('kid', 960, {
        age: 0,
        y: 800,
        s: 1.32,
        prop: 'none',
        headTurn: [0.3, 2.5, -0.3, 0.2],
        gazeX: [0.2, 2.5, -0.8, 0.8],
        gazeY: [0, 2.5, -0.8, -0.5],
        faceRender: face('leon', 'kid', [{ t: 0.0, emo: 'calm' }, { t: 1.0, emo: 'happy', gaze: [0.6, -0.4] }], 4),
      }),
    ],
    act: (c) => {
      c.pose('leon', 0, POSES.sit, { expr: { brow: 'neutral', mouth: 'stoic' } });
      c.pose('leon', 0.8, { ...POSES.sit, rU: 66, rF: 118, lU: 50, lF: 105, head: -8 }, { dur: 1.4, expr: { brow: 'arched', mouth: 'gasp' } });
    },
    deco: (c) => {
      const swing = Math.sin(c.f / 14) * 28;
      return (
        <g>
          <rect x={0} y={0} width={1920} height={1080} fill="#1E293B" />
          <rect x={0} y={760} width={1920} height={320} fill="#172030" />
          <rect x={140} y={140} width={300} height={360} rx={6} fill="#334155" stroke={INK()} strokeWidth={lw(4)} />
          <rect x={165} y={165} width={250} height={310} fill="#64748B" opacity={0.45} />
          <line x1={290} y1={165} x2={290} y2={475} stroke={INK()} strokeWidth={lw(3)} />
          <line x1={165} y1={320} x2={415} y2={320} stroke={INK()} strokeWidth={lw(3)} />
          <GlowLight f={c.f} x={290} y={320} r={420} color="#E2E8F0" strength={0.28} />
          <Motes f={c.f} n={24} color="rgba(226,232,240,0.45)" />
          <rect x={680} y={540} width={560} height={260} rx={12} fill="#7C583B" stroke={INK()} strokeWidth={lw(4)} />
          <rect x={700} y={560} width={520} height={220} fill="#3B2B1D" />
          <rect x={700} y={710} width={520} height={70} fill="#E2E8F0" stroke={INK()} strokeWidth={lw(3)} />
          <line x1={960} y1={240} x2={960} y2={350} stroke="#CBD5E1" strokeWidth={3} />
          <g transform={`translate(${960 + swing * 0.5}, 350)`}>
            <line x1={-90} y1={0} x2={90} y2={0} stroke="#CBD5E1" strokeWidth={4} strokeLinecap="round" />
            <circle cx={-85} cy={38} r={14} fill="#FBBF24" stroke={INK()} strokeWidth={lw(2)} />
            <circle cx={0} cy={46} r={14} fill="#60A5FA" stroke={INK()} strokeWidth={lw(2)} />
            <circle cx={85} cy={38} r={14} fill="#F87171" stroke={INK()} strokeWidth={lw(2)} />
          </g>
        </g>
      );
    },
    front: () => (
      <g>
        <rect x={675} y={660} width={570} height={26} rx={6} fill="#9A6F4D" stroke={INK()} strokeWidth={lw(4)} />
        <rect x={675} y={785} width={570} height={36} rx={6} fill="#8A6142" stroke={INK()} strokeWidth={lw(4)} />
        {[720, 790, 860, 930, 1000, 1070, 1140, 1200].map((bx) => (
          <rect key={bx} x={bx} y={684} width={16} height={102} fill="#9A6F4D" stroke={INK()} strokeWidth={lw(3)} />
        ))}
      </g>
    ),
    screen: (c) => (
      <g>
        <Bokeh f={c.f} n={10} color="#E2E8F0" />
        <SceneGrade tone="day" strength={0.45} />
        <AgeCounter f={c.f} at={4} from={0} to={0} x={70} y={70} />
        <InventoryHud
          f={c.f}
          at={10}
          slots={3}
          showcase={false}
          x={1850}
          y={70}
          items={[
            { key: 'badge', label: 'No Badge', at: -90, icon: <BadgeIcon muted /> },
            { key: 'jacket', label: 'No Jacket', at: -90, icon: <JacketIcon muted /> },
            { key: 'hair', label: 'No Hair', at: -90, icon: <HairIcon muted /> },
          ]}
        />
        <KeyPhrase f={c.f} at={fr(0.9)} out={fr(2.8)} x={110} y={330} size={82} text="You're a baby" emph="BABY" />
      </g>
    ),
  },

  // 4b · Cradle close-up: three missing items crossed out + tiny fringe sweat beat
  {
    s: 21.75,
    e: 25.49,
    hideGroundProps: true,
    noSafeFrame: true,
    light: ['day', 'l'],
    tr: { kind: 'cut' },
    cam: push(960, 610, 1.32, 1.48, 3.74),
    actors: [
      L('kid', 960, {
        age: 0,
        y: 800,
        s: 1.32,
        prop: 'none',
        headTurn: [0.2, 3.2, 0.25, -0.3],
        gazeX: [0.2, 3.0, 0.6, -0.4],
        gazeY: [0, 3.0, -0.6, -0.3],
        faceRender: face('leon', 'kid', [{ t: 0.0, emo: 'happy' }, { t: 1.4, emo: 'happy', gaze: [-0.4, -0.3] }, { t: 2.5, emo: 'embarrassed' }], 5),
      }),
    ],
    act: (c) => {
      c.pose('leon', 0, { ...POSES.sit, rU: 66, rF: 118, lU: 50, lF: 105, head: -6 }, { expr: { brow: 'arched', mouth: 'gasp' } });
      c.pose('leon', 1.4, { ...POSES.sit, rU: 18, rF: 52, lU: 10, lF: 44, head: 4 }, { dur: 1.4, expr: { brow: 'neutral', mouth: 'stoic' } });
    },
    fx: [{ t: 2.59, kind: 'badge', x: 1070, y: 470, badge: 'sweat', hold: 36 }],
    deco: (c) => {
      const swing = Math.sin(c.f / 14) * 28;
      return (
        <g>
          <rect x={0} y={0} width={1920} height={1080} fill="#1E293B" />
          <rect x={0} y={760} width={1920} height={320} fill="#172030" />
          <Motes f={c.f} n={24} color="rgba(226,232,240,0.45)" />
          <rect x={680} y={540} width={560} height={260} rx={12} fill="#7C583B" stroke={INK()} strokeWidth={lw(4)} />
          <rect x={700} y={560} width={520} height={220} fill="#3B2B1D" />
          <rect x={700} y={710} width={520} height={70} fill="#E2E8F0" stroke={INK()} strokeWidth={lw(3)} />
          <g transform={`translate(${960 + swing * 0.5}, 350)`}>
            <line x1={-90} y1={0} x2={90} y2={0} stroke="#CBD5E1" strokeWidth={4} strokeLinecap="round" />
            <circle cx={-85} cy={38} r={14} fill="#FBBF24" stroke={INK()} strokeWidth={lw(2)} />
            <circle cx={0} cy={46} r={14} fill="#60A5FA" stroke={INK()} strokeWidth={lw(2)} />
            <circle cx={85} cy={38} r={14} fill="#F87171" stroke={INK()} strokeWidth={lw(2)} />
          </g>
        </g>
      );
    },
    front: () => (
      <g>
        <rect x={675} y={660} width={570} height={26} rx={6} fill="#9A6F4D" stroke={INK()} strokeWidth={lw(4)} />
        <rect x={675} y={785} width={570} height={36} rx={6} fill="#8A6142" stroke={INK()} strokeWidth={lw(4)} />
        {[720, 790, 860, 930, 1000, 1070, 1140, 1200].map((bx) => (
          <rect key={bx} x={bx} y={684} width={16} height={102} fill="#9A6F4D" stroke={INK()} strokeWidth={lw(3)} />
        ))}
      </g>
    ),
    screen: (c) => {
      const fBadge = Math.round((21.83 - 21.75) * FPS);
      const fJacket = Math.round((23.05 - 21.75) * FPS);
      const fHair = Math.round((24.34 - 21.75) * FPS);
      const redX = (show: boolean) =>
        show ? (
          <g>
            <line x1={-28} y1={-28} x2={28} y2={28} stroke="#EF4444" strokeWidth={9} strokeLinecap="round" />
            <line x1={28} y1={-28} x2={-28} y2={28} stroke="#EF4444" strokeWidth={9} strokeLinecap="round" />
          </g>
        ) : null;
      return (
        <g>
          <Bokeh f={c.f} n={10} color="#E2E8F0" />
          <SceneGrade tone="day" strength={0.45} />
          <AgeCounter f={c.f} at={-90} from={0} to={0} x={70} y={70} />
          <InventoryHud
            f={c.f}
            at={-90}
            slots={3}
            showcase={false}
            x={1850}
            y={70}
            items={[
              { key: 'badge', label: 'No Badge', at: -90, icon: <g><BadgeIcon muted />{redX(c.f >= fBadge)}</g> },
              { key: 'jacket', label: 'No Jacket', at: -90, icon: <g><JacketIcon muted />{redX(c.f >= fJacket)}</g> },
              { key: 'hair', label: 'No Hair', at: -90, icon: <g><HairIcon muted />{redX(c.f >= fHair)}</g> },
            ]}
          />
          <KeyPhrase f={c.f} at={fr(2.55)} out={fr(3.68)} x={110} y={330} size={78} text="Not even the hair" aside="yet" emph="HAIR" />
        </g>
      );
    },
  },

  // 5 · Canon-gap honesty: blank personnel folder + FILE NOT FOUND stamp + coffee stain
  {
    s: 25.49,
    e: 31.26,
    hideGroundProps: true,
    noSafeFrame: true,
    light: ['dusk', 'r'],
    tr: { kind: 'cut' },
    cam: push(960, 540, 1.06, 0.98, 5.77),
    actors: [],
    deco: (c) => {
      const coffeeX = interpolate(c.t, [4.0, 4.7], [1900, 1280], clamp);
      return (
        <g>
          <DeskWood />
          <GlowLight f={c.f} x={1220} y={260} r={540} color="#FDE68A" strength={0.28} />
          {/* open manila folder */}
          <g transform="translate(960, 560) rotate(-3)">
            <rect x={-460} y={-320} width={920} height={640} rx={12} fill="#C8A568" stroke={INK()} strokeWidth={lw(5)} />
            <path d="M -460 -320 L -240 -320 L -200 -365 L -20 -365 L 20 -320" fill="#D5B47A" stroke={INK()} strokeWidth={lw(4)} />
            <rect x={-390} y={-270} width={780} height={540} fill="#F4EFE2" stroke={INK()} strokeWidth={lw(3)} />
            <line x1={-340} y1={-170} x2={340} y2={-170} stroke="#1E293B" strokeWidth={4} />
            <text x={-340} y={-190} fontFamily="Courier New, monospace" fontWeight={700} fontSize={22} fill="#1E293B">
              SUBJECT: KENNEDY, LEON S. (BIRTH / EARLY YEARS)
            </text>
            {Array.from({ length: 7 }).map((_, k) => (
              <line key={k} x1={-320} y1={-90 + k * 54} x2={320} y2={-90 + k * 54} stroke="#CBD5E1" strokeWidth={2.5} />
            ))}
          </g>
          {/* coffee mug / ring sliding in on "government gave up" */}
          <g transform={`translate(${coffeeX}, 740)`} opacity={0.75}>
            <circle cx={-120} cy={-40} r={62} fill="none" stroke="#5C3A21" strokeWidth={10} opacity={0.45} />
            <circle cx={0} cy={0} r={74} fill="#F8FAFC" stroke={INK()} strokeWidth={lw(4)} />
            <circle cx={0} cy={0} r={54} fill="#4A2C18" stroke={INK()} strokeWidth={lw(2)} />
            <rect x={68} y={-14} width={34} height={28} rx={10} fill="#F8FAFC" stroke={INK()} strokeWidth={lw(3.5)} />
          </g>
        </g>
      );
    },
    screen: (c) => (
      <g>
        <Bokeh f={c.f} n={10} color="#FDE68A" />
        <SceneGrade tone="dusk" strength={0.55} />
        <Stamp f={c.f} at={16} x={980} y={550} text="FILE NOT FOUND" rot={-9} size={74} />
      </g>
    ),
  },

  // 6 · Timelapse (age 1 -> 20, 1978 -> 1997): OnionSkin, CalendarFlip, SeasonTree, vending machine
  {
    s: 31.26,
    e: 43.07,
    hideGroundProps: true,
    light: ['day', 'l'],
    tr: { kind: 'cut' },
    cam: still(960, 540, 1.0),
    actors: [
      L('kid', 860, {
        ageTo: [0.3, 7.3, 1, 20],
        prop: 'none',
        faceRender: face('leon', 'cadet', [
          { t: 0.0, emo: 'calm' },
          { t: 3.0, emo: 'calm', gaze: [0.5, 0] },
          { t: 6.0, emo: 'calm', gaze: [-0.4, 0] },
          { t: 7.4, emo: 'tired' },
          { t: 10.4, emo: 'tired', gaze: [0.4, 0.2] },
        ], 6),
      }),
    ],
    act: (c) => {
      c.stand('leon', 0, { stance: 'rest' });
      c.pose('leon', 7.4, POSES.kneel, { dur: 0.45, expr: { brow: 'furrowed', mouth: 'stoic' } });
      c.pose('leon', 8.8, POSES.kneelBow, { dur: 0.7, expr: { brow: 'furrowed', mouth: 'frown' } });
      c.pose('leon', 10.4, POSES.kneel, { dur: 0.7, expr: { brow: 'furrowed', mouth: 'stoic' } });
    },
    deco: (c) => {
      const tl = timeline(c.f, { at: 8, dur: 215, ages: [1, 20], years: [1978, 1997], days: 8, seasons: 5 });
      const vmOp = interpolate(c.t, [7.2, 7.8], [0, 1], clamp);
      return (
        <g>
          <DayNightSky tDay={tl.tDay} horizonY={700} f={tl.vf} />
          <Clouds f={tl.vf} y={180} band={160} n={9} speed={0.4} streak={tl.speed} />
          <SeasonGround y={GROUND - 30} season={tl.season} base="#4A6B40" />
          <SeasonTree f={tl.vf} x={320} y={GROUND - 15} h={340} season={tl.season} />
          <SeasonTree f={tl.vf} x={1560} y={GROUND - 15} h={300} season={tl.season + 0.3} />
          {/* OnionSkin trailing slightly left of growing Leon during the speed ramp */}
          <OnionSkin
            age={tl.age}
            speed={tl.speed}
            render={(a) => {
              const sc = (a < 12.5 ? 0.34 + a * 0.034 : 0.8 + (a - 12.5) * 0.0235) * 1.55;
              const xo = (tl.age - a) * 16;
              return <CwiRig id="leon" age={a} x={860 - xo} y={originFor(GROUND, sc)} s={sc} f={c.f} prop="none" faceRender={staticFace('leon', 'kid', 'calm')} />;
            }}
          />
          {/* vending machine beside cadet Leon in final beat */}
          {vmOp > 0.02 && (
            <g transform="translate(1280, 560)" opacity={vmOp}>
              <rect x={-90} y={0} width={180} height={370} rx={8} fill="#991B1B" stroke={INK()} strokeWidth={lw(4)} />
              <rect x={-70} y={24} width={140} height={190} fill="#1E293B" stroke={INK()} strokeWidth={lw(3)} />
              <rect x={-60} y={40} width={120} height={34} fill="#FDE68A" opacity={0.85} />
              <rect x={-60} y={90} width={120} height={34} fill="#93C5FD" opacity={0.85} />
              <rect x={-60} y={140} width={120} height={34} fill="#86EFAC" opacity={0.85} />
              <rect x={-55} y={255} width={110} height={58} rx={4} fill="#0F172A" stroke={INK()} strokeWidth={lw(2.5)} />
            </g>
          )}
        </g>
      );
    },
    screen: (c) => {
      const tl = timeline(c.f, { at: 8, dur: 215, ages: [1, 20], years: [1978, 1997], days: 8, seasons: 5 });
      return (
        <g>
          <Bokeh f={c.f} n={12} color="#FFE9C4" />
          <SceneGrade tone="day" strength={0.45} />
          <TimeRush f={c.f} speed={tl.speed} />
          <AgeCounter f={c.f} at={4} from={1} to={20} rollAt={8} rollFrames={215} snap ease={false} x={70} y={70} />
          <CalendarFlip x={1690} y={200} value={tl.year} w={200} />
          <FastForwardTag f={c.f} x={70} y={210} text="YEARS PASS" rate={`×${Math.round(1 + tl.speed * 10000)}`} speed={tl.speed} />
          <KeyPhrase f={c.f} at={fr(0.0)} out={fr(3.8)} x={110} y={410} size={76} text="Blank page" aside="even the government gave up" />
          <KeyPhrase f={c.f} at={fr(4.0)} out={fr(6.9)} x={110} y={410} size={82} text="Years pass" emph="PASS" />
          <KeyPhrase f={c.f} at={fr(7.1)} out={fr(9.6)} x={110} y={410} size={74} text="The fringe grows" aside="forever" />
          <KeyPhrase f={c.f} at={fr(9.7)} out={fr(11.7)} x={110} y={410} size={74} text="Laps. Exams. Coffee." emph="COFFEE" />
        </g>
      );
    },
  },

  // 7 · Academy graduation + Callout + tiny potted plant nod (Léon: The Professional)
  {
    s: 43.07,
    e: 50.04,
    set: 'set_gov_room',
    light: ['day', 'l'],
    tr: { kind: 'cut' },
    cam: [
      { t: 0, x: 960, y: 540, z: 1.0 },
      { t: 2.35, x: 960, y: 540, z: 1.04 },
      { t: 2.95, x: 940, y: 420, z: 1.42, e: 'out' },
      { t: 6.97, x: 940, y: 420, z: 1.46, e: 'lin' },
    ],
    actors: [
      L('cadet', 580, {
        age: 21,
        prop: 'envelope',
        headTurn: [1.9, 2.7, 0.35, -0.15],
        faceRender: face('leon', 'cadet', [{ t: 0.0, emo: 'calm' }, { t: 2.5, emo: 'smug' }, { t: 5.5, emo: 'smug', gaze: [0.5, 0] }], 7),
      }),
    ],
    act: (c) => {
      c.walk('leon', 0.0, 940, 2.0);
      c.stand('leon', 2.0, { stance: 'rest', still: true, expr: { brow: 'neutral', mouth: 'smile' } });
    },
    deco: (c) => {
      const plantPop = interpolate(c.t, [3.2, 3.6], [0.6, 1], clamp);
      return (
        <g>
          {/* sunlit academy window + tiny potted plant on the sill */}
          <rect x={1220} y={230} width={340} height={310} fill="#93C5FD" opacity={0.45} stroke={INK()} strokeWidth={lw(4)} />
          <rect x={1195} y={530} width={390} height={26} rx={4} fill="#8A6142" stroke={INK()} strokeWidth={lw(3)} />
          <g transform={`translate(1380, 530) scale(${plantPop})`}>
            <polygon points="-26,0 26,0 20,-42 -20,-42" fill="#B45309" stroke={INK()} strokeWidth={lw(2.5)} />
            <ellipse cx={0} cy={-42} rx={22} ry={6} fill="#78350F" stroke={INK()} strokeWidth={lw(2)} />
            <path d="M 0 -42 Q -18 -72 -6 -98 Q 6 -74 0 -42 Z M 0 -42 Q 20 -68 14 -94 Q 4 -72 0 -42 Z M 0 -42 Q -4 -78 2 -106 Q 10 -78 0 -42 Z" fill="#22C55E" stroke={INK()} strokeWidth={lw(2)} />
          </g>
        </g>
      );
    },
    screen: (c) => (
      <g>
        <Bokeh f={c.f} n={12} color="#FFE9C4" />
        <SceneGrade tone="day" strength={0.5} />
        <Callout
          f={c.f}
          at={64}
          x={460}
          y={300}
          tx={870}
          ty={560}
          size={60}
          title="Leon S. Kennedy"
          aside="rookie cop, age twenty-one"
        />
        <KeyPhrase f={c.f} at={fr(3.3)} out={fr(6.8)} x={180} y={760} size={74} text="Named after a movie" emph="MOVIE" />
      </g>
    ),
  },

  // 8a · Lore-nerd aside: RE1.5 early draft page on desk
  {
    s: 50.04,
    e: 54.2,
    hideGroundProps: true,
    noSafeFrame: true,
    light: ['dusk', 'r'],
    tr: { kind: 'cut' },
    cam: [
      { t: 0, x: 920, y: 520, z: 1.0 },
      { t: 4.16, x: 1000, y: 550, z: 1.12, e: 'lin' },
    ],
    actors: [],
    deco: (c) => (
      <g>
        <DeskWood />
        <GlowLight f={c.f} x={960} y={420} r={540} color="#FDE68A" strength={0.28} flicker={0.1} />
        <g transform="translate(1540, 740)">
          <circle cx={0} cy={0} r={68} fill="#F8FAFC" stroke={INK()} strokeWidth={lw(4)} />
          <circle cx={0} cy={0} r={48} fill="#4A2C18" stroke={INK()} strokeWidth={lw(2)} />
          <rect x={62} y={-14} width={32} height={28} rx={10} fill="#F8FAFC" stroke={INK()} strokeWidth={lw(3.5)} />
        </g>
        <Smoke f={c.f} x={1540} y={710} color="rgba(248,250,252,0.35)" size={0.9} seed={5} />
        <Motes f={c.f} n={26} color="rgba(255,235,190,0.55)" />
      </g>
    ),
    screen: (c) => (
      <g>
        <SceneGrade tone="dusk" strength={0.55} />
        <ListDrop
          f={c.f}
          at={8}
          x={510}
          y={230}
          w={900}
          style="clipboard"
          numbered={false}
          tilt={-1.5}
          title="DRAFT · RACCOON SCRIPT"
          items={[
            { text: 'VETERAN', sub: 'early build draft' },
            { text: 'REWRITE: ROOKIE', sub: 'final game' },
          ]}
        />
      </g>
    ),
  },

  // 8b · Rewrite beat: veteran crossed out, rookie ticked + question badge
  {
    s: 54.2,
    e: 57.89,
    hideGroundProps: true,
    noSafeFrame: true,
    light: ['dusk', 'r'],
    tr: { kind: 'cut' },
    cam: push(980, 540, 1.12, 1.24, 3.69),
    actors: [],
    fx: [{ t: 2.5, kind: 'badge', x: 1460, y: 400, badge: 'question', hold: 42 }],
    deco: (c) => (
      <g>
        <DeskWood />
        <GlowLight f={c.f} x={960} y={420} r={540} color="#FDE68A" strength={0.28} flicker={0.1} />
        <Smoke f={c.f} x={1540} y={710} color="rgba(248,250,252,0.35)" size={0.9} seed={5} />
        <Motes f={c.f} n={26} color="rgba(255,235,190,0.55)" />
      </g>
    ),
    screen: (c) => (
      <g>
        <SceneGrade tone="dusk" strength={0.55} />
        <ListDrop
          f={c.f}
          at={-90}
          x={510}
          y={230}
          w={900}
          style="clipboard"
          numbered={false}
          tilt={-1.5}
          title="DRAFT · RACCOON SCRIPT"
          items={[
            { text: 'VETERAN', sub: 'early build draft', strikeAt: 8 },
            { text: 'REWRITE: ROOKIE', sub: 'final game', tickAt: 34 },
          ]}
        />
        <KeyPhrase f={c.f} at={fr(0.74)} out={fr(3.6)} x={180} y={880} size={74} text="Veteran -> Rookie" aside="demoted before birth" emph="ROOKIE" />
      </g>
    ),
  },

  // 9a · Posting arrives: cadet Leon opens envelope beside folded uniform + brass badge
  {
    s: 57.89,
    e: 59.87,
    set: 'set_gov_room',
    light: ['dusk', 'l'],
    tr: { kind: 'cut' },
    cam: push(960, 540, 1.0, 1.08, 1.98),
    actors: [
      L('cadet', 740, {
        age: 21,
        prop: 'envelope',
        headTurnY: [0.5, 1.4, 0.25, -0.25],
        faceRender: face('leon', 'cadet', [{ t: 0.0, emo: 'happy' }], 8),
      }),
    ],
    act: (c) => {
      c.pose('leon', 0, POSES.carry, { expr: { brow: 'neutral', mouth: 'stoic' } });
    },
    deco: (c) => (
      <g>
        <GlowLight f={c.f} x={560} y={320} r={420} color="#FDE68A" strength={0.22} />
        <g transform="translate(1220, 740)">
          <rect x={-90} y={40} width={180} height={24} rx={4} fill="#6B4A2E" stroke={INK()} strokeWidth={lw(3)} />
          <rect x={-80} y={64} width={20} height={130} fill="#523720" stroke={INK()} strokeWidth={lw(3)} />
          <rect x={60} y={64} width={20} height={130} fill="#523720" stroke={INK()} strokeWidth={lw(3)} />
          <rect x={-70} y={-2} width={140} height={42} rx={6} fill="#1F2A44" stroke={INK()} strokeWidth={lw(3)} />
          <g transform="translate(30, 14) scale(0.75)">
            <BadgeIcon />
          </g>
        </g>
      </g>
    ),
    screen: () => <SceneGrade tone="dusk" strength={0.5} />,
  },

  // 9b · Raccoon City map PinDrop + INV+ badge
  {
    s: 59.87,
    e: 62.74,
    hideGroundProps: true,
    noSafeFrame: true,
    light: ['dusk', 'l'],
    tr: { kind: 'cut' },
    cam: still(960, 540, 1.0),
    actors: [],
    screen: (c) => {
      const invAt = Math.round(1.15 * FPS);
      return (
        <g>
          <MapView
            f={c.f}
            map={RACCOON_MAP}
            cam={[
              { at: 0, x: 1740, y: 960, zoom: 0.72 },
              { at: 65, x: 1740, y: 960, zoom: 1.25 },
            ]}
          >
            <PinDrop f={c.f} at={4} place="raccoon" label="Raccoon City" sub="first posting" icon="star" />
          </MapView>
          <InventoryHud
            f={c.f}
            at={Math.max(0, invAt - 8)}
            slots={3}
            x={1850}
            y={70}
            items={[{ key: 'badge', label: 'R.P.D. Badge', icon: <BadgeIcon />, at: invAt }]}
          />
          <KeyPhrase f={c.f} at={fr(0.12)} out={fr(2.7)} x={110} y={240} size={78} text="A quiet little town" aside="sure" emph="QUIET" />
        </g>
      );
    },
  },

  // 10 · Night before day one: cadet Leon in bed, uniform on chair, spinning alarm clock ("You are going to be late.")
  {
    s: 62.74,
    e: 69.27,
    hideGroundProps: true,
    light: ['night', 'r'],
    tr: { kind: 'cut' },
    cam: [
      { t: 0, x: 960, y: 540, z: 1.0 },
      { t: 3.0, x: 1120, y: 550, z: 1.18, e: 'io' },
      { t: 6.53, x: 1000, y: 520, z: 1.32, e: 'out' },
    ],
    actors: [
      L('cadet', 920, {
        age: 21,
        y: 810,
        prop: 'none',
        headTurn: [0.5, 2.5, 0.3, -0.2],
        faceRender: face('leon', 'cadet', [{ t: 0.0, emo: 'calm' }, { t: 1.3, emo: 'calm', gaze: [0.4, -0.2] }, { t: 3.4, emo: 'tired' }], 9),
      }),
    ],
    act: (c) => {
      c.pose('leon', 0, POSES.sit, { expr: { brow: 'worried', mouth: 'stoic' } });
      c.pose('leon', 1.2, POSES.sitSlump, { dur: 1.1, expr: { brow: 'worried', mouth: 'frown' } });
    },
    fx: heartbeat(3.3, 6.2, 0.72, 1.15),
    deco: (c) => (
      <g>
        {/* bedroom with moonlight & bedside lamp contrast */}
        <rect x={0} y={0} width={1920} height={1080} fill="#242F44" />
        <rect x={0} y={840} width={1920} height={240} fill="#36281E" stroke={INK()} strokeWidth={lw(3)} />
        <rect x={120} y={140} width={280} height={360} fill="#334155" stroke={INK()} strokeWidth={lw(4)} />
        <rect x={140} y={160} width={240} height={320} fill="#475569" opacity={0.55} />
        <circle cx={290} cy={240} r={34} fill="#F8FAFC" opacity={0.9} />
        <GlowLight f={c.f} x={1345} y={640} r={440} color="#FDE68A" strength={0.34} flicker={0.25} />
        <Motes f={c.f} n={20} color="rgba(255,240,200,0.45)" />
        {/* chair with uniform + badge */}
        <g transform="translate(520, 740)">
          <rect x={-60} y={0} width={120} height={120} fill="#1F2A44" stroke={INK()} strokeWidth={lw(3)} />
          <g transform="translate(26, 36) scale(0.65)"><BadgeIcon /></g>
          <rect x={-70} y={96} width={140} height={22} fill="#6B4A32" stroke={INK()} strokeWidth={lw(3)} />
        </g>
        {/* bed behind & nightstand */}
        <rect x={740} y={640} width={480} height={210} rx={10} fill="#475569" stroke={INK()} strokeWidth={lw(4)} />
        <rect x={750} y={760} width={460} height={90} fill="#CBD5E1" stroke={INK()} strokeWidth={lw(3)} />
        <rect x={1270} y={700} width={150} height={150} fill="#5C3E2A" stroke={INK()} strokeWidth={lw(3)} />
        <AlarmClock x={1345} y={660} s={1.4} hours={23 + c.t * 1.4} ring={c.t >= 3.2} f={c.f} />
      </g>
    ),
    screen: (c) => (
      <g>
        <SceneGrade tone="night" strength={0.55} />
        <ClockSpin x={1740} y={190} r={84} hours={23 + c.t * 1.4} speed={Math.max(0, Math.min(1, c.t / 3.2))} />
        <KeyPhrase f={c.f} at={fr(1.3)} out={fr(3.2)} x={120} y={220} size={74} text="First shift: tomorrow" />
        <KeyPhrase f={c.f} at={fr(3.4)} out={fr(6.4)} x={120} y={240} size={86} text="You will be late" emph="LATE" underline />
      </g>
    ),
  },
];
