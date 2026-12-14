// Section 05: IV - Operation Javier (247.07 - 300.52 s). Leon & Krauser javier_2002 (age 25); mid-video re-hook.
import React from 'react';
import { interpolate } from 'remotion';
import { FPS, clamp } from '../../theme';
import { POSES } from '../../moves';
import { INK, lw, LightPool } from '../../look';
import { Motes, Smoke } from '../../series/crazy_what_if/ambient';
import { AgeCounter, Callout, Newspaper, Polaroid, SplitCompare, Stamp } from '../../series/crazy_what_if/overlays';
import { Bokeh, Embers, GlowLight, SceneGrade } from '../../series/crazy_what_if/polish';
import { KeyPhrase, SourceTag } from '../../series/crazy_what_if/typography';
import { charLight } from '../../lighting';
import { MapView, Route, Ticker, makeMap } from '../../series/crazy_what_if/maps';
import { CwiRig } from './leon_figures';
import { PropModel } from './leon_props';
import type { ShotDef } from './direct';
import { L, C, push, still, fr, face, staticFace } from './shotlib';

const JAVIER_MAP = makeMap({
  w: 3200,
  h: 2000,
  seed: 52,
  islands: [
    { x: 1100, y: 650, rx: 720, ry: 420, rough: 0.16 },
    { x: 2050, y: 1380, rx: 760, ry: 520, rough: 0.18 },
  ],
  roads: 4,
  places: {
    dc: { x: 1220, y: 580, label: 'Washington D.C.', kind: 'city' },
    sa: { x: 2060, y: 1320, label: 'South America', kind: 'city' },
  },
});

export const S05: ShotDef[] = [
  // 1a · Special forces obstacle run (age 25, 2002)
  {
    s: 247.07,
    e: 254.28,
    set: 'set_jungle',
    light: ['day', 'r'],
    tr: { kind: 'whip', dir: 1 },
    follow: { id: 'leon', k: 0.8, offX: 160 },
    actors: [
      L('javier_2002', 360, {
        prop: 'pistol',
        faceRender: face('leon', 'javier_2002', [{ t: 0.3, emo: 'calm' }, { t: 3.3, emo: 'calm', gaze: [0.5, 0] }, { t: 7.0, emo: 'determined' }], 50),
      }),
    ],
    act: (c) => {
      c.run('leon', 0.2, 1320, 4.4);
      c.pose('leon', 4.6, POSES.aim, { dur: 0.4, expr: { brow: 'furrowed', mouth: 'stoic' } });
    },
    sfx: [{ t: 0.1, id: 'whoosh_short', gain: -8 }],
    deco: (c) => <GlowLight f={c.f} x={1500} y={240} r={600} color="#FDE68A" strength={0.3} />,
    screen: (c) => (
      <g>
        <Bokeh f={c.f} n={14} color="#D9F99D" />
        <SceneGrade tone="day" strength={0.5} />
        <SourceTag f={c.f} at={fr(0.2)} out={fr(7.0)} text="The Darkside Chronicles · 2009" />
        <AgeCounter f={c.f} at={4} from={25} to={25} x={70} y={70} />
        <AgeCounter f={c.f} at={8} label="YEAR" from={2002} to={2002} x={70} y={175} />
        <KeyPhrase f={c.f} at={fr(0.25)} out={fr(6.6)} x={110} y={320} size={74} text="Desk. Lanyard. Slow year." emph="DESK" />
      </g>
    ),
  },

  // 1b · Flight to South America map beat
  {
    s: 254.28,
    e: 256.13,
    hideGroundProps: true,
    noSafeFrame: true,
    light: ['day', 'r'],
    tr: { kind: 'cut' },
    cam: still(960, 540, 1.0),
    actors: [],
    screen: (c) => (
      <g>
        <MapView
          f={c.f}
          map={JAVIER_MAP}
          cam={[
            { at: 0, x: 1220, y: 580, zoom: 0.72 },
            { at: 50, x: 2060, y: 1320, zoom: 0.85 },
          ]}
          hud={<Ticker f={c.f} at={4} x={70} y={70} label="FLIGHT" from={0} to={3480} dur={45} unit="MI" />}
        >
          <Route f={c.f} at={2} dur={46} way={['dc', 'sa']} vehicle="plane" />
        </MapView>
        <KeyPhrase f={c.f} at={fr(0.05)} out={fr(1.8)} x={110} y={240} size={80} text="Special Forces" emph="SPECIAL" />
      </g>
    ),
  },

  // 2 · Partner Jack Krauser (1.08 vs 1.00) + Callout
  {
    s: 256.13,
    e: 260.19,
    set: 'set_jungle',
    light: ['day', 'r'],
    tr: { kind: 'cut' },
    cam: push(960, 540, 1.0, 1.12, 4.06),
    actors: [
      L('javier_2002', 760, {
        face: 1,
        prop: 'pistol',
        faceRender: face('leon', 'javier_2002', [{ t: 0.0, emo: 'calm' }, { t: 2.8, emo: 'skeptical' }], 51),
      }),
      C('krauser', 'krauser', 'javier_2002', 1480, {
        face: -1,
        prop: 'none',
        faceRender: face('krauser', 'javier_2002', [{ t: 0.0, emo: 'smug' }, { t: 2.8, emo: 'smug', gaze: [-0.4, 0] }], 52),
      }),
    ],
    act: (c) => {
      c.stand('leon', 0, { stance: 'rest', still: true });
      c.walk('krauser', 0.2, 1140, 1.8, { face: -1 });
      c.pose('krauser', 2.0, POSES.victory, { dur: 0.5, expr: { brow: 'furrowed', mouth: 'smile' } });
    },
    screen: (c) => (
      <g>
        <Bokeh f={c.f} n={12} color="#D9F99D" />
        <SceneGrade tone="day" strength={0.5} />
        <Callout f={c.f} at={24} x={1460} y={240} tx={1140} ty={380} size={62} title="Jack Krauser" aside="partner, ego included" />
      </g>
    ),
  },

  // 3 · Taking down Javier Hidalgo (Polaroid target + MISSION COMPLETE stamp)
  {
    s: 260.19,
    e: 266.28,
    set: 'set_jungle',
    light: ['day', 'r'],
    tr: { kind: 'cut' },
    cam: push(960, 540, 1.02, 1.16, 6.09),
    actors: [
      L('javier_2002', 520, {
        face: 1,
        prop: 'pistol',
        faceRender: face('leon', 'javier_2002', [{ t: 0.0, emo: 'calm' }, { t: 3.0, emo: 'calm', gaze: [0.5, 0] }, { t: 4.6, emo: 'determined' }], 53),
      }),
      C('krauser', 'krauser', 'javier_2002', 780, {
        face: 1,
        prop: 'pistol',
        faceRender: face('krauser', 'javier_2002', [{ t: 0.0, emo: 'determined' }, { t: 3.0, emo: 'determined', gaze: [0.5, 0] }], 54),
      }),
    ],
    act: (c) => {
      c.run('leon', 0.2, 920, 2.2);
      c.run('krauser', 0.3, 1160, 2.2);
      c.pose('leon', 2.4, POSES.aim, { dur: 0.35, expr: { brow: 'furrowed', mouth: 'stoic' } });
      c.pose('krauser', 2.5, POSES.aim, { dur: 0.35, expr: { brow: 'furrowed', mouth: 'snarl' } });
    },
    fx: [
      { t: 3.1, kind: 'flash', color: '#fef08a', power: 2 },
      { t: 3.1, kind: 'sfx', id: 'heavy_impact', gain: -8 },
    ],
    deco: (c) => <GlowLight f={c.f} x={1560} y={240} r={540} color="#FDE68A" strength={0.32} />,
    screen: (c) => (
      <g>
        <SceneGrade tone="day" strength={0.5} />
        <KeyPhrase f={c.f} at={fr(0.0)} out={fr(4.3)} x={110} y={240} size={74} text="Target: Javier Hidalgo" emph="JAVIER" />
        <Polaroid f={c.f} at={6} out={110} x={1560} y={320} w={290} caption="JAVIER HIDALGO" clip>
          <rect width={254} height={254} fill="#1e293b" />
          <circle cx={127} cy={90} r={34} fill="#090d16" />
          <path d="M 64 250 Q 74 140 127 140 Q 180 140 190 250 Z" fill="#090d16" />
        </Polaroid>
        <Stamp f={c.f} at={Math.round((264.78 - 260.19) * FPS)} x={1560} y={320} text="MISSION COMPLETE" size={44} color="#15803D" />
      </g>
    ),
  },

  // 4 · Krauser's arm injury (told by Stamp only, nothing drawn on body) + Remember that arm
  {
    s: 266.28,
    e: 272.44,
    set: 'set_jungle',
    light: ['day', 'l'],
    tr: { kind: 'cut' },
    cam: push(960, 560, 1.05, 1.18, 6.16),
    actors: [
      L('javier_2002', 760, {
        face: 1,
        prop: 'none',
        faceRender: face('leon', 'javier_2002', [{ t: 0.0, emo: 'calm' }, { t: 3.0, emo: 'calm', gaze: [0.4, 0.2] }, { t: 4.8, emo: 'sad' }], 55),
      }),
      C('krauser', 'krauser', 'javier_2002', 1120, {
        face: -1,
        prop: 'none',
        faceRender: face('krauser', 'javier_2002', [{ t: 0.0, emo: 'pain' }, { t: 2.7, emo: 'grief' }], 56),
      }),
    ],
    act: (c) => {
      c.stand('leon', 0, { stance: 'rest', still: true, expr: { brow: 'worried', mouth: 'stoic' } });
      c.pose('krauser', 0, POSES.sitSlump, { expr: { brow: 'furrowed', mouth: 'frown' } });
    },
    deco: (c) => <Smoke f={c.f} x={1480} y={760} color="rgba(50,50,50,0.65)" size={1.8} seed={4} />,
    screen: (c) => (
      <g>
        <Embers f={c.f} n={40} />
        <SceneGrade tone="day" strength={0.5} />
        <Polaroid f={c.f} at={12} x={1560} y={320} w={290} caption="KRAUSER · FILE" clip>
          <g style={{ filter: charLight('day', 'l', 'matte') }}>
            <CwiRig id="krauser" stage="javier_2002" x={127} y={240} s={0.9} prop="none" faceRender={staticFace('krauser', 'javier_2002', 'pain')} />
          </g>
        </Polaroid>
        <Stamp f={c.f} at={30} x={1560} y={320} text="INJURED: ARM" size={44} />
        <KeyPhrase f={c.f} at={fr(4.7)} out={fr(6.1)} x={140} y={240} size={78} text="Remember that arm" emph="ARM" underline />
      </g>
    ),
  },

  // 5 · Ladder gag: Leon climbs up chopper ladder, Krauser below glaring (anger badge)
  {
    s: 272.44,
    e: 277.18,
    set: 'set_jungle',
    light: ['day', 'r'],
    tr: { kind: 'cut' },
    cam: push(960, 520, 1.0, 1.12, 4.74),
    actors: [
      L('javier_2002', 780, {
        face: 1,
        prop: 'none',
        faceRender: face('leon', 'javier_2002', [{ t: 0.0, emo: 'calm' }, { t: 2.8, emo: 'calm', gaze: [0.4, 0.3] }], 57),
      }),
      C('krauser', 'krauser', 'javier_2002', 1160, {
        face: -1,
        prop: 'none',
        faceRender: face('krauser', 'javier_2002', [{ t: 0.0, emo: 'smug' }, { t: 3.3, emo: 'angry', beat: true }], 58),
      }),
    ],
    act: (c) => {
      c.pose('leon', 0.2, POSES.reachUp, { dur: 3.4, lift: 0, liftTo: 340, expr: { brow: 'neutral', mouth: 'stoic' } });
      c.stand('krauser', 0, { stance: 'guard', face: -1, expr: { brow: 'furrowed', mouth: 'snarl' } });
    },
    fx: [{ t: 2.2, kind: 'badge', x: 1160, y: 400, badge: 'anger', hold: 46 }],
    deco: (c) => {
      const lY = interpolate(c.t, [0, 4.74], [0, -20], clamp);
      return (
        <g>
          <GlowLight f={c.f} x={1500} y={200} r={540} color="#FDE68A" strength={0.32} />
          <g transform={`translate(780, ${lY})`}>
            <line x1={-32} y1={140} x2={-32} y2={920} stroke="#A8A29E" strokeWidth={5} />
            <line x1={32} y1={140} x2={32} y2={920} stroke="#A8A29E" strokeWidth={5} />
            {Array.from({ length: 12 }).map((_, k) => (
              <line key={k} x1={-32} y1={180 + k * 60} x2={32} y2={180 + k * 60} stroke="#D6D3D1" strokeWidth={4} />
            ))}
          </g>
        </g>
      );
    },
    screen: (c) => (
      <g>
        <SceneGrade tone="day" strength={0.5} />
        <KeyPhrase f={c.f} at={fr(3.4)} out={fr(4.68)} x={140} y={240} size={80} text="He does not forget" emph="FORGET" />
      </g>
    ),
  },

  // 6 · 2004 phone call + Newspaper "PRESIDENT'S DAUGHTER MISSING" (Ashley photo)
  {
    s: 277.18,
    e: 284.24,
    hideGroundProps: true,
    noSafeFrame: true,
    light: ['dusk', 'r'],
    tr: { kind: 'cut' },
    cam: push(960, 540, 1.0, 1.1, 7.06),
    actors: [],
    deco: (c) => (
      <g>
        <rect x={0} y={0} width={1920} height={1080} fill="#2A221C" />
        <GlowLight f={c.f} x={960} y={480} r={760} color="#FDE68A" strength={0.32} />
        <g transform="translate(520, 600)">
          <rect x={-110} y={-60} width={220} height={130} rx={16} fill="#1E293B" stroke={INK()} strokeWidth={lw(4)} />
          <path d="M -90 -80 Q 0 -130 90 -80 L 70 -40 L -70 -40 Z" fill="#0F172A" stroke={INK()} strokeWidth={lw(4)} />
        </g>
      </g>
    ),
    screen: (c) => (
      <g>
        <SceneGrade tone="dusk" strength={0.55} />
        <SourceTag f={c.f} at={fr(5.4)} out={fr(7.0)} text="Resident Evil 4 · 2023" />
        <Newspaper
          f={c.f}
          at={Math.round((280.44 - 277.18) * FPS)}
          x={1240}
          y={540}
          w={520}
          masthead="Capitol Ledger"
          headline={["PRESIDENT'S", 'DAUGHTER MISSING']}
          photo={
            <g style={{ filter: charLight('dusk', 'r', 'matte') }}>
              <CwiRig id="ashley" stage="re4_2004" x={230} y={240} s={1.1} prop="none" faceRender={staticFace('ashley', 're4_2004', 'scared')} />
            </g>
          }
        />
      </g>
    ),
  },

  // 7a · Mid-video re-hook: SplitCompare "AN ARMY / YOU"
  {
    s: 284.24,
    e: 289.2,
    hideGroundProps: true,
    noSafeFrame: true,
    light: ['day', 'l'],
    tr: { kind: 'cut' },
    cam: still(960, 540, 1.0),
    actors: [],
    screen: (c) => (
      <g>
        <SceneGrade tone="day" strength={0.45} />
        <SplitCompare
          f={c.f}
          at={4}
          leftLabel="AN ARMY"
          rightLabel="YOU"
          leftBg="#1E293B"
          rightBg="#2D1B1E"
          left={
            <g>
              {[220, 360, 500, 640, 780].map((sx, i) => (
                <g key={i} transform={`translate(${sx}, 560)`}>
                  <circle cx={0} cy={-90} r={24} fill="#0F172A" />
                  <rect x={-26} y={-60} width={52} height={180} rx={10} fill="#0F172A" />
                </g>
              ))}
            </g>
          }
          right={
            <g transform="translate(480, 540)">
              <rect x={-180} y={-80} width={360} height={160} rx={10} fill="#F4EFE2" stroke={INK()} strokeWidth={lw(5)} />
              <text x={0} y={-10} textAnchor="middle" fontFamily="Impact, sans-serif" fontSize={44} fill="#B91C1C">SPAIN · 1 TICKET</text>
              <text x={0} y={40} textAnchor="middle" fontFamily="Courier New, monospace" fontWeight={700} fontSize={24} fill="#1E293B">+ 2 LOCAL COPS</text>
            </g>
          }
        />
        <KeyPhrase f={c.f} at={fr(2.1)} out={fr(4.85)} x={960} y={200} anchor="middle" size={78} text="One ticket. Two cops." emph="ONE" />
      </g>
    ),
  },

  // 7b · Flash-forward tease: parasite jar + gift-bow rocket launcher
  {
    s: 289.2,
    e: 295.52,
    hideGroundProps: true,
    noSafeFrame: true,
    light: ['day', 'l'],
    tr: { kind: 'whip', dir: 1 },
    cam: push(960, 540, 1.0, 1.12, 6.32),
    actors: [],
    sfx: [{ t: 0.1, id: 'whoosh_short', gain: -8 }],
    deco: (c) => {
      const showRpg = c.t >= 3.8;
      return (
        <g>
          <rect x={0} y={0} width={1920} height={1080} fill="#141820" />
          <GlowLight f={c.f} x={960} y={540} r={540} color={showRpg ? '#F97316' : '#86EFAC'} strength={0.38} />
          {!showRpg ? (
            <g transform="translate(960, 540) scale(1.6)">
              <rect x={-70} y={-110} width={140} height={220} rx={24} fill="rgba(134,239,172,0.18)" stroke="#E2E8F0" strokeWidth={5} />
              <path d="M -16 40 Q -34 -20 0 -60 Q 34 -20 12 40" stroke="#7F1D1D" strokeWidth={12} fill="none" strokeLinecap="round" />
            </g>
          ) : (
            <g transform="translate(960, 540) scale(2.8)">
              <PropModel id="rocket" rot={-8} f={c.f} />
              <circle cx={10} cy={-26} r={12} fill="#EF4444" stroke={INK()} strokeWidth={2} />
            </g>
          )}
        </g>
      );
    },
    screen: (c) => (
      <g>
        <SceneGrade tone="day" strength={0.45} />
        <KeyPhrase f={c.f} at={fr(4.0)} out={fr(6.25)} x={140} y={240} size={86} text="Spoiler" aside="you'll love it" emph="SPOILER" />
      </g>
    ),
  },

  // 8 · Hanging brown shearling jacket on hanger ("Pack a jacket. Rural Spain gets cold at night.")
  {
    s: 295.52,
    e: 300.52,
    hideGroundProps: true,
    noSafeFrame: true,
    light: ['dusk', 'r'],
    tr: { kind: 'cut' },
    cam: push(960, 520, 1.02, 1.16, 5.0),
    actors: [],
    deco: (c) => {
      const sway = Math.sin(c.f / 16) * 4;
      return (
        <g>
          <rect x={0} y={0} width={1920} height={1080} fill="#1E1814" />
          <GlowLight f={c.f} x={960} y={480} r={480} color="#FDE68A" strength={0.32} />
          <Motes f={c.f} n={24} color="rgba(255,230,190,0.4)" />
          <g transform={`translate(960, 260) rotate(${sway}) scale(2.8)`}>
            <path d="M 0 -24 A 10 10 0 0 1 10 -14 L 0 0 L -42 28 L 42 28 L 0 0" fill="none" stroke="#A8A29E" strokeWidth={4} />
            <path d="M -42 26 L -54 118 L -32 122 L -26 60 L -26 140 L 26 140 L 26 60 L 32 122 L 54 118 L 42 26 Z" fill="#5A3A24" stroke={INK()} strokeWidth={3} strokeLinejoin="round" />
            <path d="M -22 22 L 0 46 L 22 22 L 16 14 L 0 28 L -16 14 Z" fill="#D9C6A5" stroke={INK()} strokeWidth={2.5} />
          </g>
        </g>
      );
    },
    screen: (c) => (
      <g>
        <Bokeh f={c.f} n={10} color="#FDE68A" />
        <SceneGrade tone="dusk" strength={0.55} />
        <KeyPhrase f={c.f} at={fr(1.2)} out={fr(4.9)} x={140} y={240} size={82} text="Pack a jacket" emph="JACKET" underline />
      </g>
    ),
  },
];
