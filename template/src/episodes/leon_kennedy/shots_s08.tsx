// Section 08: VII - Overtime (436.60 - 492.31 s). Lock stage films_2005_2015: NO full-body Leon; inserts + maps + overlays only.
import React from 'react';
import { interpolate } from 'remotion';
import { FPS, clamp } from '../../theme';
import { INK, lw, LightPool } from '../../look';
import { Motes } from '../../series/crazy_what_if/ambient';
import { Callout, Newspaper, Polaroid, ReceiptStrip } from '../../series/crazy_what_if/overlays';
import { Bokeh, GlowLight, SceneGrade } from '../../series/crazy_what_if/polish';
import { CounterBadge, KeyPhrase, SourceTag } from '../../series/crazy_what_if/typography';
import { charLight } from '../../lighting';
import { MapCircle, MapView, PinDrop, Route, Territory, makeMap } from '../../series/crazy_what_if/maps';
import { CalendarFlip, FastForwardTag, timeline } from '../../series/crazy_what_if/timelapse';
import { CwiRig } from './leon_figures';
import { PropModel } from './leon_props';
import type { ShotDef } from './direct';
import { push, still, fr, staticFace } from './shotlib';

const HARVARDVILLE_MAP = makeMap({
  w: 3200,
  h: 2000,
  seed: 81,
  islands: [{ x: 1600, y: 1000, rx: 1300, ry: 850, rough: 0.14 }],
  roads: 6,
  places: {
    airport: { x: 1560, y: 960, label: 'Harvardville Airport', kind: 'city' },
    claire: { x: 1700, y: 990, label: 'Claire', kind: 'poi' },
  },
});

const SLAV_MAP = makeMap({
  w: 3200,
  h: 2000,
  seed: 88,
  islands: [
    { x: 960, y: 980, rx: 640, ry: 480, rough: 0.16 },
    { x: 2240, y: 920, rx: 720, ry: 540, rough: 0.2 },
  ],
  grid: { cols: 6, rows: 4 },
  roads: 5,
  places: {
    us: { x: 880, y: 940, label: 'D.S.O. HQ', kind: 'city' },
    slav: { x: 2280, y: 920, label: 'Eastern Slav Republic', kind: 'city' },
  },
});

export const S08: ShotDef[] = [
  // 1a · Corkboard timelapse (age 28 -> 34, 2005 -> 2011; no full-screen TimeRush strobe over flat corkboard)
  {
    s: 436.6,
    e: 441.5,
    set: 'set_dossier',
    light: ['dusk', 'r'],
    tr: { kind: 'dip', half: 8 },
    cam: push(960, 540, 1.0, 1.14, 4.9),
    actors: [],
    deco: (c) => (
      <g>
        <GlowLight f={c.f} x={1440} y={240} r={600} color="#FDE68A" strength={0.3} />
        <Motes f={c.f} n={28} color="rgba(255,235,190,0.55)" />
      </g>
    ),
    screen: (c) => {
      const tl = timeline(c.f, { at: 4, dur: 130, ages: [28, 34], years: [2005, 2011] });
      return (
        <g>
          <Bokeh f={c.f} n={10} color="#FDE68A" />
          <SceneGrade tone="dusk" strength={0.55} />
          <CalendarFlip x={1660} y={210} value={tl.year} w={210} />
          <FastForwardTag f={c.f} x={70} y={120} text="YEARS PASS" speed={Math.max(0.25, tl.speed)} />
          <KeyPhrase f={c.f} at={fr(0.1)} out={fr(4.8)} x={140} y={320} size={82} text="No week off" emph="WEEK" />
        </g>
      );
    },
  },

  // 1b · ReceiptStrip unspools disaster list ("vacation days used: 0")
  {
    s: 441.5,
    e: 445.46,
    set: 'set_dossier',
    light: ['dusk', 'r'],
    tr: { kind: 'cut' },
    cam: push(960, 540, 1.08, 1.18, 3.96),
    actors: [],
    deco: (c) => <GlowLight f={c.f} x={1440} y={240} r={600} color="#FDE68A" strength={0.3} />,
    screen: (c) => (
      <g>
        <Bokeh f={c.f} n={10} color="#FDE68A" />
        <SceneGrade tone="dusk" strength={0.55} />
        <ReceiptStrip
          f={c.f}
          at={4}
          y={520}
          items={['2005 airport outbreak', '2006 White House hack', '2011 civil war, Plagas included', 'vacation days used: 0']}
        />
        <KeyPhrase f={c.f} at={fr(1.7)} out={fr(3.9)} x={140} y={220} size={78} text="One disaster a year" emph="YEAR" />
      </g>
    ),
  },

  // 2 · Harvardville Airport map + Claire pin
  {
    s: 445.46,
    e: 450.94,
    hideGroundProps: true,
    noSafeFrame: true,
    light: ['day', 'l'],
    tr: { kind: 'cut' },
    cam: still(960, 540, 1.0),
    actors: [],
    screen: (c) => (
      <g>
        <MapView f={c.f} map={HARVARDVILLE_MAP} cam={[{ at: 0, x: 1600, y: 980, zoom: 0.72 }, { at: 140, x: 1600, y: 980, zoom: 1.22 }]}>
          <PinDrop f={c.f} at={6} place="airport" label="Harvardville" sub="outbreak, 2005" icon="skull" />
          <PinDrop f={c.f} at={Math.round((449.46 - 445.46) * FPS)} place="claire" label="Claire" color="#9E1B32" icon="pin" side={-1} />
        </MapView>
        <SourceTag f={c.f} at={fr(4.0)} out={fr(5.4)} text="Degeneration · 2008" />
        <CounterBadge f={c.f} at={fr(4.0)} out={fr(5.4)} x={380} y={910} label="Outbreaks survived" steps={[{ at: 0, n: 2 }, { at: fr(4.1), n: 3 }]} />
      </g>
    ),
  },

  // 3 · 2006 White House hack phone insert + Newspaper
  {
    s: 450.94,
    e: 455.68,
    set: 'set_dossier',
    light: ['dusk', 'r'],
    tr: { kind: 'cut' },
    cam: push(960, 540, 1.0, 1.14, 4.74),
    actors: [],
    deco: (c) => (
      <g>
        <GlowLight f={c.f} x={1440} y={240} r={600} color="#FDE68A" strength={0.3} />
        <g transform="translate(540, 580)">
          <rect x={-120} y={-70} width={240} height={140} rx={16} fill="#1E293B" stroke={INK()} strokeWidth={lw(4)} />
          <circle cx={70} cy={-40} r={12} fill="#EF4444" />
        </g>
      </g>
    ),
    screen: (c) => (
      <g>
        <SceneGrade tone="dusk" strength={0.55} />
        <SourceTag f={c.f} at={fr(3.5)} out={fr(4.7)} text="Infinite Darkness · 2021" />
        <Newspaper
          f={c.f}
          at={Math.round((453.2 - 450.94) * FPS)}
          x={1240}
          y={540}
          w={500}
          masthead="Capitol Ledger"
          headline={['WHITE HOUSE', 'HACKED']}
          photo={<rect width={440} height={180} fill="#334155" />}
        />
        <CounterBadge f={c.f} at={fr(3.5)} out={fr(4.7)} x={380} y={910} label="Outbreaks survived" steps={[{ at: 0, n: 3 }, { at: fr(3.6), n: 4 }]} />
      </g>
    ),
  },

  // 4 · 2011 D.S.O. ID card insert + Callout
  {
    s: 455.68,
    e: 461.02,
    set: 'set_dossier',
    light: ['dusk', 'r'],
    tr: { kind: 'cut' },
    cam: push(960, 540, 1.04, 1.18, 5.34),
    actors: [],
    deco: (c) => {
      const slide = interpolate(c.t, [0.4, 1.2], [-600, 0], clamp);
      return (
        <g>
          <GlowLight f={c.f} x={1440} y={240} r={600} color="#FDE68A" strength={0.3} />
          <g transform={`translate(${960 + slide}, 540) rotate(-3)`}>
            <rect x={-260} y={-150} width={520} height={300} rx={18} fill="#F8FAFC" stroke={INK()} strokeWidth={lw(5)} />
            <rect x={-260} y={-150} width={520} height={64} rx={14} fill="#1E293B" />
            <text x={0} y={-108} textAnchor="middle" fontFamily="Impact, sans-serif" fontSize={34} fill="#FBBF24">D.S.O. CREDENTIAL</text>
            <text x={30} y={-10} fontFamily="Arial, sans-serif" fontWeight={700} fontSize={26} fill="#0F172A">KENNEDY, LEON S.</text>
            <text x={30} y={32} fontFamily="Courier New, monospace" fontSize={20} fill="#475569">CLEARANCE: TOP</text>
          </g>
          <Motes f={c.f} n={20} color="rgba(255,235,190,0.45)" />
        </g>
      );
    },
    screen: (c) => (
      <g>
        <SceneGrade tone="dusk" strength={0.55} />
        <SourceTag f={c.f} at={fr(2.4)} out={fr(5.25)} text="Damnation · 2012" />
        <Callout f={c.f} at={24} x={480} y={240} tx={860} ty={430} size={60} title="D.S.O." aside="Division of Security Operations" />
      </g>
    ),
  },

  // 5a · Eastern Slav Republic map Route + Territory
  {
    s: 461.02,
    e: 467.81,
    hideGroundProps: true,
    noSafeFrame: true,
    light: ['dusk', 'r'],
    tr: { kind: 'cut' },
    cam: still(960, 540, 1.0),
    actors: [],
    screen: (c) => (
      <g>
        <MapView f={c.f} map={SLAV_MAP} cam={[{ at: 0, x: 980, y: 940, zoom: 0.7 }, { at: 150, x: 2200, y: 920, zoom: 0.85 }]}>
          <Route f={c.f} at={4} dur={120} way={['us', 'slav']} vehicle="plane" />
          <Territory f={c.f} claims={[{ region: 'r4_1', at: 70, color: '#DC2626' }, { region: 'r4_2', at: 95, color: '#F97316' }]} />
        </MapView>
        <KeyPhrase f={c.f} at={fr(2.7)} out={fr(6.7)} x={110} y={220} size={78} text="A civil war" aside="plus Plagas" emph="WAR" />
        <CounterBadge f={c.f} at={fr(2.7)} out={fr(6.7)} x={380} y={910} label="Outbreaks survived" steps={[{ at: 0, n: 4 }, { at: fr(2.8), n: 5 }]} />
      </g>
    ),
  },

  // 5b · Phone hung up mid-sentence + shrug badge over Leon dossier outline
  {
    s: 467.81,
    e: 473.53,
    set: 'set_dossier',
    light: ['dusk', 'r'],
    tr: { kind: 'cut' },
    cam: push(960, 540, 1.0, 1.14, 5.72),
    actors: [],
    fx: [{ t: 4.4, kind: 'badge', x: 1120, y: 340, badge: 'question', hold: 38 }],
    deco: (c) => {
      const drop = interpolate(c.t, [0.4, 0.9], [-120, 0], clamp);
      return (
        <g>
          <GlowLight f={c.f} x={1440} y={240} r={600} color="#FDE68A" strength={0.3} />
          <g transform={`translate(960, ${580 + drop})`}>
            <rect x={-180} y={-70} width={360} height={150} rx={18} fill="#1E293B" stroke={INK()} strokeWidth={lw(5)} />
            <path d="M -130 -70 Q 0 -130 130 -70 L 100 -30 L -100 -30 Z" fill="#0F172A" stroke={INK()} strokeWidth={lw(4)} />
          </g>
          <Motes f={c.f} n={22} color="rgba(255,235,190,0.45)" />
        </g>
      );
    },
    screen: (c) => (
      <g>
        <SceneGrade tone="dusk" strength={0.55} />
        <KeyPhrase f={c.f} at={fr(0.1)} out={fr(4.2)} x={140} y={220} size={80} text="You hang up" emph="HANG" />
        <KeyPhrase f={c.f} at={fr(4.4)} out={fr(5.65)} x={140} y={240} size={76} text="Insubordination" aside="lowkey" emph="INSUBORDINATION" />
      </g>
    ),
  },

  // 6 · Red grapple line across map ("her again")
  {
    s: 473.53,
    e: 478.14,
    hideGroundProps: true,
    noSafeFrame: true,
    light: ['day', 'l'],
    tr: { kind: 'whip', dir: 1 },
    cam: still(960, 540, 1.0),
    actors: [],
    sfx: [{ t: 0.1, id: 'whoosh_short', gain: -8 }],
    screen: (c) => (
      <g>
        <MapView f={c.f} map={SLAV_MAP} cam={[{ at: 0, x: 2200, y: 920, zoom: 0.8 }, { at: 120, x: 2280, y: 900, zoom: 1.05 }]}>
          <Route f={c.f} at={4} dur={50} way={[[1600, 1300], [2280, 920]]} style="solid" color="#DC2626" vehicle="none" />
          <MapCircle f={c.f} at={54} x={2280} y={920} r={90} label="her again" />
        </MapView>
        <KeyPhrase f={c.f} at={fr(1.9)} out={fr(4.55)} x={140} y={240} size={86} text="Ada. Again." emph="ADA" />
      </g>
    ),
  },

  // 7 · Pistol field-strip insert + sepia 1998 Polaroid
  {
    s: 478.14,
    e: 483.26,
    set: 'set_dossier',
    light: ['dusk', 'r'],
    tr: { kind: 'cut' },
    cam: push(960, 540, 1.06, 1.22, 5.12),
    actors: [],
    deco: (c) => (
      <g>
        <GlowLight f={c.f} x={1440} y={240} r={600} color="#FDE68A" strength={0.3} />
        <g transform="translate(960, 580) scale(3.2)">
          <PropModel id="pistol" rot={-4} f={c.f} />
        </g>
        <Motes f={c.f} n={22} color="rgba(255,235,190,0.5)" />
      </g>
    ),
    screen: (c) => (
      <g>
        <SceneGrade tone="dusk" strength={0.55} />
        <Polaroid f={c.f} at={12} x={420} y={360} w={270} caption="1998 rookie" sepia clip>
          <g style={{ filter: charLight('dusk', 'r', 'matte') }}>
            <CwiRig id="leon" stage="rookie_1998" x={117} y={220} s={0.85} prop="none" faceRender={staticFace('leon', 'rookie_1998', 'calm')} />
          </g>
        </Polaroid>
        <KeyPhrase f={c.f} at={fr(3.3)} out={fr(5.05)} x={180} y={760} size={82} text="Scary good" emph="SCARY" underline />
      </g>
    ),
  },

  // 8a · President Benford photo + headline
  {
    s: 483.26,
    e: 488.29,
    set: 'set_dossier',
    light: ['dusk', 'r'],
    tr: { kind: 'cut' },
    cam: push(960, 540, 1.0, 1.15, 5.03),
    actors: [],
    deco: (c) => (
      <g>
        <GlowLight f={c.f} x={1440} y={240} r={600} color="#FDE68A" strength={0.3} />
        <Motes f={c.f} n={24} color="rgba(255,235,190,0.5)" />
      </g>
    ),
    screen: (c) => (
      <g>
        <Bokeh f={c.f} n={10} color="#FDE68A" />
        <SceneGrade tone="dusk" strength={0.55} />
        <Polaroid f={c.f} at={10} x={620} y={500} w={340} caption="President Benford" clip>
          <g style={{ filter: charLight('dusk', 'r', 'matte') }}>
            <CwiRig id="benford" stage="president_2013" x={152} y={260} s={1.0} prop="none" faceRender={staticFace('benford', 'president_2013', 'calm')} />
          </g>
        </Polaroid>
        <Newspaper
          f={c.f}
          at={Math.round((485.4 - 483.26) * FPS)}
          x={1360}
          y={540}
          w={460}
          masthead="Capitol Ledger"
          headline={['PRESIDENT BENFORD', 'TALL OAKS SPEECH']}
          photo={
            <g style={{ filter: charLight('dusk', 'r', 'matte') }}>
              <CwiRig id="benford" stage="president_2013" x={200} y={220} s={0.95} prop="none" faceRender={staticFace('benford', 'president_2013', 'calm')} />
            </g>
          }
        />
        <KeyPhrase f={c.f} at={fr(1.6)} out={fr(4.95)} x={140} y={210} size={78} text="President Benford" emph="PRESIDENT" />
      </g>
    ),
  },

  // 8b · Tall Oaks preview pin ("Next stop, his big speech.")
  {
    s: 488.29,
    e: 492.31,
    hideGroundProps: true,
    noSafeFrame: true,
    light: ['dusk', 'r'],
    tr: { kind: 'cut' },
    cam: still(960, 540, 1.0),
    actors: [],
    screen: (c) => (
      <g>
        <MapView f={c.f} map={HARVARDVILLE_MAP} cam={[{ at: 0, x: 1400, y: 900, zoom: 0.72 }, { at: 100, x: 1560, y: 960, zoom: 1.25 }]}>
          <PinDrop f={c.f} at={6} place="airport" label="Tall Oaks" sub="June 2013" icon="pin" />
        </MapView>
        <KeyPhrase f={c.f} at={fr(0.1)} out={fr(3.95)} x={140} y={240} size={82} text="The big speech" emph="SPEECH" />
      </g>
    ),
  },
];
