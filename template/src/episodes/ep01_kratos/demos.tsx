import React from 'react';
import { AbsoluteFill, interpolate, useCurrentFrame } from 'remotion';
import { clamp } from '../../theme';
import { KratosRig } from './gow_figures';
import { CraggyMountain } from './gow_kit';
import { FlashPop } from '../../vfx';
import { DepthLayer, LightPool } from '../../look';
import {
  BackgroundCrowd,
  BurningHouse,
  CityBlock,
  DaylightGrade,
  RoadTraffic,
  Skirmish,
  SkyCycle,
  TimeSkipCard,
  ageAt,
  dayAt,
  hourAt,
  lerpColor,
  nightness,
  skyAt,
} from '../../live';

export const TIMESKIP_DEMO_FRAMES = 480;
const PART_B = 300;

const Tag: React.FC<{ text: string }> = ({ text }) => (
  <div
    style={{
      position: 'absolute',
      left: 40,
      bottom: 36,
      padding: '8px 18px',
      borderRadius: 10,
      background: 'rgba(5,8,16,0.7)',
      border: '1px solid rgba(251,191,36,0.5)',
      color: '#f8fafc',
      fontFamily: 'system-ui',
      fontSize: 22,
      fontWeight: 700,
    }}
  >
    {text}
  </div>
);

// Part A: a Spartan boy grows into the captain over 4 fast days; the village catches fire behind him,
// villagers flee and soldiers duel in the background.
const SpartaTimeSkip: React.FC<{ f: number }> = ({ f }) => {
  const HORIZON = 640;
  const START_H = 4;
  const HPS = 9.6; // 96 in-world hours over 10 s
  const hour = hourAt(f, START_H, HPS);
  const sky = skyAt(hour);
  const night = nightness(hour);
  const age = ageAt(f, 30, 270);
  const burnA = interpolate(f, [80, 190], [0, 1], clamp);
  const burnB = interpolate(f, [130, 240], [0, 1], clamp);
  const panic = burnA > 0.3;
  const hs = 0.68 + 0.4 * age;
  const FEET = 1000;
  const yearsOld = Math.round(8 + age * 17);

  return (
    <>
      <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0 }}>
        <SkyCycle hour={hour} horizonY={HORIZON} />
        <g>
          <DepthLayer depth={0.9} haze={sky.horizon}>
          <CraggyMountain x={260} y={HORIZON} w={720} h={300} baseColor={lerpColor('#64748b', sky.horizon, 0.35)} shadowColor="#475569" snowCap />
          <CraggyMountain x={900} y={HORIZON} w={820} h={250} baseColor={lerpColor('#57534e', sky.horizon, 0.3)} shadowColor="#44403c" />
          <CraggyMountain x={1640} y={HORIZON} w={760} h={330} baseColor={lerpColor('#64748b', sky.horizon, 0.35)} shadowColor="#475569" snowCap />
          </DepthLayer>
          <rect x={0} y={HORIZON} width={1920} height={1080 - HORIZON} fill="#8b6b45" />
          <rect x={0} y={HORIZON} width={1920} height={60} fill="#7a5c3a" />
          <DepthLayer depth={0.45} haze={sky.horizon}>
          <BurningHouse frame={f} x={1260} y={735} s={0.78} style="greek" burn={burnA} night={night} seed={1} />
          <BurningHouse frame={f} x={1640} y={745} s={0.85} style="greek" burn={burnB} night={night} seed={2} />
          <BurningHouse frame={f} x={980} y={720} s={0.6} style="greek" burn={0} night={night} seed={3} />
          {/* far villagers: strolling, then fleeing once the fire spreads */}
          {!panic ? (
            <BackgroundCrowd frame={f} y={770} count={8} depth={0.7} kind="walk" color="#292524" haze={sky.horizon} seed={3} />
          ) : (
            <BackgroundCrowd frame={f} y={770} count={11} depth={0.7} kind="run" color="#292524" haze={sky.horizon} seed={5} direction={-1} />
          )}
          {f > 150 && <Skirmish frame={f} x={1450} y={820} s={0.62} color={lerpColor('#1c1917', sky.horizon, 0.25)} seed={2} />}
          {f > 180 && <Skirmish frame={f} x={1120} y={840} s={0.7} color={lerpColor('#1c1917', sky.horizon, 0.2)} seed={5} />}
          </DepthLayer>
          <LightPool x={1260} y={640} r={330 * burnA} color="#ffb067" strength={0.5 * burnA} flicker={1} />
          <LightPool x={1640} y={650} r={360 * burnB} color="#ffb067" strength={0.5 * burnB} flicker={1} />
          <DaylightGrade hour={hour} />
        </g>
        {/* Foreground: continuous growth boy -> captain (proportions + height blend, kit swaps at age 0.5) */}
        <KratosRig x={520} y={FEET - 222 * hs} era="youth" age={age} f={f} headTurnX={0.25} bodyTurnX={0.15} heldWeapon={age > 0.5 ? 'spartan_spear' : 'none'} />
        <DaylightGrade hour={hour} strength={0.6} />
        <TimeSkipCard frame={f} startFrame={30} endFrame={270} label="YEARS PASS" sub={`DAY ${dayAt(f, START_H, HPS) + 1} · AGE ${yearsOld}`} />
      </svg>
      <Tag text={`SkyCycle ${hour.toFixed(1)}h · age ${age.toFixed(2)} · BurningHouse · BackgroundCrowd · Skirmish`} />
    </>
  );
};

// Part B: modern street, dusk -> night. Windows light up, headlights switch on, cars roll, people walk.
const StreetDuskToNight: React.FC<{ f: number }> = ({ f }) => {
  const HORIZON = 600;
  const hour = hourAt(f, 16.5, 1.2);
  const sky = skyAt(hour);
  const night = nightness(hour);
  return (
    <>
      <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0 }}>
        <SkyCycle hour={hour} horizonY={HORIZON} />
        <CityBlock y={HORIZON + 80} night={night} seed={3} tint={lerpColor('#475569', sky.horizon, 0.15)} />
        <rect x={0} y={HORIZON + 80} width={1920} height={1080} fill="#6b7280" />
        <BackgroundCrowd frame={f} y={HORIZON + 118} count={9} depth={0.55} kind="walk" color="#111827" haze={sky.horizon} seed={7} />
        <RoadTraffic frame={f} y={HORIZON + 140} night={night} carsPerLane={3} speed={10} />
        <rect x={0} y={HORIZON + 324} width={1920} height={200} fill="#9ca3af" />
        <BackgroundCrowd frame={f} y={HORIZON + 420} count={6} depth={0.05} kind="walk" color="#1f2937" haze={sky.horizon} seed={11} />
        <DaylightGrade hour={hour} />
      </svg>
      <Tag text={`SkyCycle ${hour.toFixed(1)}h · CityBlock windows · RoadTraffic · BackgroundCrowd`} />
    </>
  );
};

export const TimeSkipDemo: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: '#05070a' }}>
      {f < PART_B ? <SpartaTimeSkip f={f} /> : <StreetDuskToNight f={f - PART_B} />}
      <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}>
        <FlashPop frame={f} triggerFrame={PART_B} duration={10} />
      </svg>
    </AbsoluteFill>
  );
};
