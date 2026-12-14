// Move library for the articulated rigs. Every strike has: anticipation (weight shifts back, weapon draws back),
// a fast strike arc that stretches into the target, a contact frame with a short hold (hitstop), follow-through,
// and a recovery into the fighting stance. Reactions are timed to the contact frame by Choreo.strike().
// All poses are authored FACING RIGHT with the strike in the right hand; facing left mirrors automatically.
import { GUARD, Move, Pose } from './action';

const G = GUARD;

export const POSES: Record<string, Pose> = {
  kneel: { rT: 78, rS: 6, lT: -6, lS: -100, lean: 9, head: 10, rU: 16, rF: 28, lU: 12, lF: 20 },
  kneelBow: { rT: 78, rS: 6, lT: -6, lS: -100, lean: 24, head: 32, rU: 20, rF: 16, lU: 16, lF: 12 },
  kneelPlea: { rT: 78, rS: 6, lT: -6, lS: -100, lean: -4, head: -20, rU: 168, rF: 178, lU: 172, lF: 180 },
  kneelOnBoth: { rT: 18, rS: -96, lT: 8, lS: -98, lean: 6, head: 12, rU: 14, rF: 24, lU: 12, lF: 20 },
  sit: { rT: 88, rS: -4, lT: 84, lS: -2, lean: -2, rU: 12, rF: 70, lU: 6, lF: 60 },
  sitSlump: { rT: 88, rS: -4, lT: 84, lS: -2, lean: 14, head: 22, rU: 18, rF: 24, lU: 10, lF: 18 },
  grief: { lean: 24, head: 30, rU: 22, rF: 12, lU: 18, lF: 8, rT: -4, lT: 8 },
  handsOnFace: { lean: 20, head: 18, rU: 20, rF: 170, lU: 16, lF: 172 },
  lookUp: { head: -22, lean: -5, rU: -6, lU: 8 },
  reach: { rU: 98, rF: 102, lU: 14, lF: 6, lean: 6 },
  reachUp: { rU: 150, rF: 170, lU: 10, lF: 4, lean: 3, head: -14 },
  embrace: { rU: 78, rF: 138, lU: 70, lF: 128, lean: 8 },
  clutch: { rU: 5, rF: 165, lU: -5, lF: -165, lean: 20, head: 24, rT: 8, lT: 14, rS: -8, lS: -4 },
  roar: { lean: -12, head: -24, rU: 38, rF: 14, lU: -34, lF: -14, rT: -16, lT: 16, rS: -22, lS: 8 },
  victory: { rU: 168, rF: 176, lU: 172, lF: 180, lean: -4, head: -12, rT: -12, lT: 12 },
  wounded: { lean: 14, head: 12, rU: 22, rF: 150, lU: 8, lF: 6, rT: -2, lT: 16, rS: -12, lS: -6 },
  crawl: { lean: 52, head: -10, rU: 104, rF: 112, lU: 90, lF: 96, rT: 52, rS: 8, lT: -20, lS: -80 },
  lifted: { rU: 40, rF: 20, lU: -40, lF: -20, rT: 6, lT: -4, rS: 4, lS: 6, lean: -2, head: 10 }, // dangling
  gripHigh: { rU: 56, rF: 78, lU: 20, lF: 10, lean: 8, head: -4 }, // arm out and slightly down, gripping something at neck height
  guardUp: { rU: 30, rF: 160, lU: 24, lF: 152, lean: 6, head: 2 },
  carry: { rU: 40, rF: 100, lU: 36, lF: 96, lean: 4 }, // holding something at the chest
  walkTired: { lean: 16, head: 14 },
  pray: { rU: 52, rF: 148, lU: 46, lF: 142, lean: 6, head: 10 },
  bow: { lean: 26, head: 20, rU: 14, rF: 8, lU: 12, lF: 6 },
  throne: { rT: 70, rS: -4, lT: 66, lS: -2, lean: -6, rU: 12, rF: 60, lU: 8, lF: 56 },
  aim: { rU: 84, rF: 90, lU: 64, lF: 100, rT: -6, rS: -2, lT: 10, lS: 2, lean: 4, head: -2, wr: 90 },
};

const KNEEL = POSES.kneel;
const LYING: Pose = { rU: 62, rF: 70, lU: -58, lF: -70, rT: 6, rS: 4, lT: 14, lS: 6, lean: 0, head: 10 };
POSES.lying = LYING;

export const MOVES: Record<string, Move> = {
  // ───────────────────────────── attacks (strike hand = right) ─────────────────────────────
  slash: {
    id: 'slash', kind: 'attack', dur: 42, contact: 13, lunge: [8, 13, 85],
    keys: [
      { f: 0, p: G },
      { f: 9, p: { rU: 205, rF: 218, lU: -35, lF: -28, rT: -24, rS: -40, lT: 12, lS: -6, lean: -9, head: -5, wr: -32, lwr: -20 }, e: 'out' },
      { f: 13, p: { rU: 105, rF: 98, lU: -58, lF: -70, rT: -36, rS: -42, lT: 40, lS: 10, lean: 18, head: 5, wr: 108, lwr: -60 }, e: 'in' },
      { f: 17, p: {} },
      { f: 24, p: { rU: 72, rF: 64, lU: -48, lF: -58, lean: 22, wr: 150 }, e: 'out' },
      { f: 42, p: G, e: 'io' },
    ],
  },
  slashLow: {
    id: 'slashLow', kind: 'attack', dur: 38, contact: 11, lunge: [6, 11, 70],
    keys: [
      { f: 0, p: G },
      { f: 8, p: { rU: -35, rF: -8, lU: 30, lF: 60, rT: -26, rS: -44, lT: 10, lS: -4, lean: -6, head: -3, wr: 205, lwr: 20 }, e: 'out' },
      { f: 11, p: { rU: 112, rF: 128, lU: -30, lF: -40, rT: -34, rS: -40, lT: 38, lS: 8, lean: 14, head: 4, wr: 70, lwr: -30 }, e: 'in' },
      { f: 14, p: {} },
      { f: 20, p: { rU: 140, rF: 160, lean: 16, wr: 20 }, e: 'out' },
      { f: 38, p: G, e: 'io' },
    ],
  },
  // off-hand strike (second blade) — rising diagonal with the LEFT arm
  slashL: {
    id: 'slashL', kind: 'attack', dur: 36, contact: 10, lunge: [5, 10, 60],
    keys: [
      { f: 0, p: G },
      { f: 7, p: { lU: 200, lF: 214, rU: -30, rF: -10, rT: -22, rS: -34, lT: 16, lS: -2, lean: -6, lwr: -28, wr: -20 }, e: 'out' },
      { f: 10, p: { lU: 108, lF: 100, rU: -50, rF: -60, rT: -34, rS: -38, lT: 38, lS: 8, lean: 15, lwr: 106, wr: -50 }, e: 'in' },
      { f: 13, p: {} },
      { f: 20, p: { lU: 74, lF: 66, lean: 18, lwr: 148 }, e: 'out' },
      { f: 36, p: G, e: 'io' },
    ],
  },
  stab: {
    id: 'stab', kind: 'attack', dur: 38, contact: 12, lunge: [7, 12, 95],
    keys: [
      { f: 0, p: { ...G, wr: 52 } },
      { f: 8, p: { rU: -38, rF: -86, lU: 52, lF: 96, rT: -28, rS: -46, lT: 30, lS: 8, lean: -3, head: -3, wr: 88 }, e: 'out' },
      { f: 12, p: { rU: 90, rF: 92, lU: 62, lF: 84, rT: -38, rS: -42, lT: 46, lS: 12, lean: 14, head: 4, wr: 90 }, e: 'snap' },
      { f: 16, p: {} },
      { f: 24, p: { rU: 62, rF: 74, lean: 10, wr: 84 }, e: 'out' },
      { f: 38, p: { ...G, wr: 52 }, e: 'io' },
    ],
  },
  punch: {
    id: 'punch', kind: 'attack', dur: 34, contact: 10, lunge: [5, 10, 80],
    keys: [
      { f: 0, p: G },
      { f: 7, p: { rU: -30, rF: 172, lU: 40, lF: 150, rT: -26, rS: -40, lT: 24, lS: 4, lean: -4, head: -2 }, e: 'out' },
      { f: 10, p: { rU: 92, rF: 92, lU: 32, lF: 154, rT: -40, rS: -32, lT: 38, lS: 8, lean: 18, head: 4 }, e: 'snap' },
      { f: 13, p: {} },
      { f: 20, p: { rU: 70, rF: 100, lean: 12 }, e: 'out' },
      { f: 34, p: G, e: 'io' },
    ],
  },
  haymaker: {
    id: 'haymaker', kind: 'attack', dur: 44, contact: 15, lunge: [9, 15, 95],
    keys: [
      { f: 0, p: G },
      { f: 11, p: { rU: -80, rF: -64, lU: 60, lF: 120, rT: -30, rS: -46, lT: 18, lS: -2, lean: -14, head: -6 }, e: 'out' },
      { f: 15, p: { rU: 100, rF: 84, lU: 50, lF: 150, rT: -40, rS: -34, lT: 42, lS: 10, lean: 24, head: 6 }, e: 'in' },
      { f: 19, p: {} },
      { f: 28, p: { rU: 64, rF: 54, lean: 26 }, e: 'out' },
      { f: 44, p: G, e: 'io' },
    ],
  },
  smash: {
    id: 'smash', kind: 'attack', dur: 52, contact: 17, lunge: [10, 17, 70],
    keys: [
      { f: 0, p: { ...G, wr: 15 } },
      { f: 13, p: { rU: 198, rF: 205, lU: 192, lF: 200, rT: -20, rS: -36, lT: 14, lS: -4, lean: -12, head: -8, wr: -18, lwr: -18 }, e: 'out' },
      { f: 17, p: { rU: 82, rF: 70, lU: 76, lF: 64, rT: -34, rS: -40, lT: 40, lS: 12, lean: 26, head: 8, wr: 118, lwr: 118 }, e: 'in' },
      { f: 23, p: {} },
      { f: 32, p: { rU: 62, rF: 52, lU: 58, lF: 48, lean: 28, wr: 150, lwr: 150 }, e: 'out' },
      { f: 52, p: { ...G, wr: 15 }, e: 'io' },
    ],
  },
  grabLift: { id: 'grabLift', kind: 'attack', dur: 30, contact: 10, keys: [{ f: 0, p: G }, { f: 10, p: { rU: 56, rF: 78, lean: 8, head: 4, rT: -26, lT: 28 }, e: 'snap' }, { f: 30, p: { rU: 58, rF: 80, lean: 6 }, e: 'io' }] },
  throwDown: {
    id: 'throwDown', kind: 'attack', dur: 40, contact: 14,
    keys: [
      { f: 0, p: { rU: 128, rF: 158, lean: 4 } },
      { f: 8, p: { rU: 188, rF: 196, lean: -10, head: -8 }, e: 'out' },
      { f: 14, p: { rU: 60, rF: 50, lU: 40, lF: 30, lean: 22, head: 10, rT: -30, lT: 34 }, e: 'in' },
      { f: 18, p: {} },
      { f: 40, p: G, e: 'io' },
    ],
  },
  // ───────────────────────────── reactions (target) ─────────────────────────────
  flinch: {
    id: 'flinch', kind: 'react', dur: 18,
    keys: [
      { f: 0, p: { lean: -11, head: -9, rU: -42, rF: -12, lU: 42, lF: 14, rT: -8, lT: 18, rS: -4, lS: 4 }, e: 'snap' },
      { f: 5, p: { lean: -9 } },
      { f: 18, p: G, e: 'io' },
    ],
    root: [{ f: 0, x: 0 }, { f: 5, x: 22, e: 'out' }, { f: 18, x: 26 }],
  },
  stagger: {
    id: 'stagger', kind: 'react', dur: 30,
    keys: [
      { f: 0, p: { lean: -22, head: -12, rU: -36, rF: -22, lU: 48, lF: 34, rT: -30, rS: -42, lT: 16, lS: -10 }, e: 'snap' },
      { f: 8, p: { rT: 14, rS: -4, lT: -26, lS: -44, lean: -20 }, e: 'out' },
      { f: 16, p: { rT: -26, rS: -40, lT: 18, lS: -2, lean: -14 }, e: 'out' },
      { f: 30, p: G, e: 'io' },
    ],
    root: [{ f: 0, x: 0 }, { f: 8, x: 44, e: 'out' }, { f: 16, x: 78, e: 'out' }, { f: 30, x: 96, e: 'out' }],
  },
  knockback: {
    id: 'knockback', kind: 'react', dur: 30, dust: 14,
    keys: [
      { f: 0, p: { lean: -26, head: -14, rU: 132, rF: 152, lU: 118, lF: 140, rT: 34, rS: 10, lT: 28, lS: 6 }, e: 'snap' },
      { f: 14, p: { lean: -18, rU: 80, rF: 96, lU: 64, lF: 88, rT: 10, rS: -20, lT: 22, lS: -10 }, e: 'out' },
      { f: 30, p: G, e: 'io' },
    ],
    root: [
      { f: 0, x: 0, lift: 0, tilt: 0 },
      { f: 5, x: 60, lift: 26, tilt: -16, e: 'out' },
      { f: 14, x: 150, lift: 0, tilt: -8, e: 'in' },
      { f: 30, x: 196, lift: 0, tilt: 0, e: 'out' },
    ],
  },
  knockdown: {
    id: 'knockdown', kind: 'react', dur: 44, dust: 17,
    keys: [
      { f: 0, p: { lean: -20, head: -16, rU: 120, rF: 140, lU: 104, lF: 128, rT: 30, rS: 12, lT: 24, lS: 8 }, e: 'snap' },
      { f: 17, p: { ...LYING }, e: 'out' },
    ],
    root: [
      { f: 0, x: 0, lift: 0, tilt: 0 },
      { f: 5, x: 40, lift: 14, tilt: -20, e: 'out' },
      { f: 17, x: 128, lift: 34, tilt: -86, e: 'in' },
      { f: 21, x: 138, lift: 38, tilt: -80, e: 'out' },
      { f: 26, x: 144, lift: 34, tilt: -86, e: 'in' },
      { f: 44, x: 150 },
    ],
  },
  getUp: {
    id: 'getUp', kind: 'react', dur: 44,
    keys: [
      { f: 0, p: { ...LYING } },
      { f: 12, p: { rU: 40, rF: 60, lU: 30, lF: 40, rT: 62, rS: -6, lT: 40, lS: -30, lean: 10 }, e: 'out' },
      { f: 28, p: { ...KNEEL, lean: 16, head: 14 }, e: 'io' },
      { f: 44, p: G, e: 'io' },
    ],
    root: [
      { f: 0, x: 0, lift: 34, tilt: -86 },
      { f: 12, x: 4, lift: 20, tilt: -50, e: 'out' },
      { f: 28, x: 10, lift: 4, tilt: -10, e: 'io' },
      { f: 44, x: 14, lift: 0, tilt: 0, e: 'io' },
    ],
  },
  dropKnees: {
    id: 'dropKnees', kind: 'react', dur: 24,
    keys: [
      { f: 0, p: { lean: -8, head: -6, rU: -24, lU: 26 }, e: 'snap' },
      { f: 10, p: { rT: 20, rS: -70, lT: 14, lS: -76, lean: 8, head: 8 }, e: 'in' },
      { f: 24, p: { ...KNEEL }, e: 'out' },
    ],
    root: [{ f: 0, x: 0 }, { f: 24, x: 14, e: 'out' }],
  },
  impaled: {
    id: 'impaled', kind: 'react', dur: 34,
    keys: [
      { f: 0, p: { lean: -16, head: -18, rU: 110, rF: 120, lU: 100, lF: 112, rT: 4, lT: 10 }, e: 'snap' },
      { f: 8, p: { ...POSES.clutch }, e: 'out' },
      { f: 34, p: { ...POSES.clutch, lean: 26, head: 30, rT: 16, lT: 22, rS: -18, lS: -16 }, e: 'io' },
    ],
    root: [{ f: 0, x: 0 }, { f: 10, x: 30, e: 'out' }, { f: 34, x: 36, e: 'out' }],
  },
  collapseBack: {
    id: 'collapseBack', kind: 'react', dur: 40, dust: 22,
    keys: [
      { f: 0, p: { ...POSES.clutch }, e: 'snap' },
      { f: 12, p: { ...POSES.clutch, lean: -6, rT: 24, rS: -50, lT: 18, lS: -56 }, e: 'in' },
      { f: 22, p: { ...LYING }, e: 'out' },
    ],
    root: [
      { f: 0, x: 0, lift: 0, tilt: 0 },
      { f: 12, x: 14, lift: 0, tilt: -10, e: 'io' },
      { f: 22, x: 60, lift: 34, tilt: -86, e: 'in' },
      { f: 40, x: 66, lift: 34, tilt: -86 },
    ],
  },
  // ───────────────────────────── emotes ─────────────────────────────
  rage: {
    id: 'rage', kind: 'emote', dur: 32, expr: { brow: 'furrowed', mouth: 'snarl' },
    keys: [{ f: 0, p: G }, { f: 9, p: { ...POSES.roar }, e: 'back' }, { f: 32, p: { ...POSES.roar, lean: -9 }, e: 'io' }],
  },
  pleaToSky: {
    id: 'pleaToSky', kind: 'emote', dur: 36, expr: { brow: 'worried', mouth: 'gasp' },
    keys: [{ f: 0, p: { ...KNEEL } }, { f: 14, p: { ...POSES.kneelPlea }, e: 'back' }, { f: 36, p: { ...POSES.kneelPlea, head: -26 }, e: 'io' }],
  },
  stagger2Stand: { id: 'stagger2Stand', kind: 'emote', dur: 18, keys: [{ f: 0, p: { ...KNEEL } }, { f: 18, p: G, e: 'out' }] },
};

export const moveContact = (id: string) => MOVES[id]?.contact ?? 0;
