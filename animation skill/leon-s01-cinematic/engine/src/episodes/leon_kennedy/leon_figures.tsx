// Canon rigs for "What If You Woke Up as Leon Kennedy?" (crazy-what-if).
// Every look below is a row of projects/crazy-what-if/leon_kennedy/CANON_LOOK.md (same id/stage); colours come from that lock.
// Mechanics follow visuals.md: ArticulatedArm/ArticulatedLeg (2-pass merge), sculpted hands, 6-layer eyes,
// 3-value cel + gradient shading, rim light, 2.5D head/body turns. LEFT/RIGHT in comments = the character's own side;
// in a front view the character's RIGHT is screen-left, and the rig keeps side marks there for every yaw it supports.
import React, { useId } from 'react';
import { INK, lw, SoftShadow, useLook } from '../../look';
import type { Joints } from '../../action';
import { ArticulatedArm, ArticulatedLeg } from '../../figures';
import { PropModel, PropId } from './leon_props';
import type { FaceRenderHook, FaceStyle } from '../../acting';

export type CwiId = 'leon' | 'claire' | 'ada' | 'sherry' | 'marvin' | 'mr_x' | 'krauser' | 'ashley' | 'mendez' | 'saddler' | 'benford' | 'grace';
export type BrowState = 'neutral' | 'furrowed' | 'worried' | 'arched';
export type MouthState = 'stoic' | 'gasp' | 'frown' | 'smile' | 'smirk' | 'snarl' | 'talk';

type Hair = 'curtain' | 'curtain_classic' | 'curtain_long' | 'curtain_kid' | 'ponytail' | 'bob' | 'bob_blonde' | 'pulled_back' | 'cropped' | 'bald' | 'slick' | 'wavy' | 'swept' | 'none';
type Facial = 'none' | 'stubble' | 'shadow' | 'beard_long' | 'beard_grey';
type Hat = 'none' | 'fedora' | 'beret' | 'hood' | 'headband';
type Neck = 'crew' | 'turtle' | 'collar' | 'open' | 'vneck';
type Layer =
  | 'rpd_vest' | 'rpd_classic' | 'badge_l' | 'duty_belt' | 'belt' | 'harness_re4' | 'suspenders' | 'jacket_shearling' | 'bomber_fur'
  | 'jacket_re6' | 'coat_fur' | 'trench' | 'long_coat' | 'suit' | 'tie' | 'blazer' | 'scarf' | 'plaid_vest' | 'bowtie'
  | 'bike_jacket' | 'grace_jacket' | 'tac_vest' | 'harness_black' | 'dress_ruched' | 'choker' | 'sweater_dress' | 'ada_harness'
  | 'robe' | 'pendant_gold' | 'wound_r' | 'pocket_badge_l';
type Legs = {
  fill: string;
  shade: string;
  boot: string;
  kneePads?: string;
  tallBoot?: string; // shaft colour up the shin (thigh-high / knee-high boots)
  tallTo?: 'knee' | 'thigh';
  holsterR?: string; // drop-leg holster on the RIGHT thigh (screen-left leg)
  kneeSkin?: boolean; // shorts + knee socks: bare band at the knee
  skirt?: { fill: string; to: number; flare?: number }; // skirt / dress hem drawn over the thighs
  coatTo?: number; // long coat / robe hem drawn over the legs
};
export type CwiLook = {
  id: CwiId;
  stage: string;
  label: string; // character-sheet caption line 1
  traits: string; // caption line 2: key canon traits from the lock
  h: number; // heightScale (adult) or growing scale (kids)
  kid?: boolean;
  female?: boolean;
  torsoW: number;
  skin: [string, string, string]; // light / base / shadow
  iris: string;
  lip?: string;
  jaw: number; // jaw half-width at the mouth line
  cheek: number; // cranium half-width
  chin: number; // chin y (more negative = shorter face)
  heavyBrow?: boolean;
  hair: Hair;
  hairC: string;
  greyC?: string; // grey strands
  facial: Facial;
  facialC?: string;
  hat: Hat;
  hatC?: string;
  top: string;
  topS: string;
  neck: Neck;
  sleeve: 'long' | 'short' | 'none';
  sleeveC?: string; // outermost sleeve colour (jacket etc.)
  foreC?: string; // forearm colour when it differs from the upper sleeve (1998 classic pale sleeves)
  gloves?: string;
  stripesL?: string; // two stripes on the LEFT upper sleeve (RE6 jacket)
  elbowPadL?: string;
  shoulderPatchL?: string;
  layers: Layer[];
  c: Record<string, string>;
  legs: Legs;
  prop?: PropId; // default held item
};

// ── palettes (CANON_LOOK.md) ───────────────────────────────────────────────────────────────────────────────
const LEON_SKIN: [string, string, string] = ['#EAC3A6', '#D7A380', '#B47C5B'];
const LEON_IRIS = '#4F7AA6';
const leonBase = { id: 'leon' as const, torsoW: 36, skin: LEON_SKIN, iris: LEON_IRIS, jaw: 23, cheek: 27, chin: -43.5, facial: 'none' as Facial, hat: 'none' as Hat };

export const LOOKS: Record<string, CwiLook> = {
  // ─────────────────────────────── LEON ───────────────────────────────
  'leon/kid': {
    ...leonBase, stage: 'kid', label: 'Leon · kid (0–12)', traits: 'INFERRED · blue eyes · dark ash-brown fringe → his RIGHT · nothing iconic yet',
    h: 0.62, kid: true, torsoW: 22, jaw: 22, cheek: 28, chin: -44, hair: 'curtain_kid', hairC: '#6A5844',
    top: '#2B3A5C', topS: '#1C2740', neck: 'crew', sleeve: 'short', layers: [], c: {},
    legs: { fill: '#3F5A82', shade: '#2A3D5A', boot: '#E8E6E0' },
  },
  'leon/cadet': {
    ...leonBase, stage: 'cadet', label: 'Leon · cadet (13–21)', traits: 'INFERRED · grey academy tee · navy sweats · no badge on body',
    h: 0.96, torsoW: 34, hair: 'curtain', hairC: '#6A5844',
    top: '#8A8F96', topS: '#62676E', neck: 'crew', sleeve: 'short', layers: [], c: {},
    legs: { fill: '#26304A', shade: '#161D2E', boot: '#2A2A2E' },
  },
  'leon/rookie_1998': {
    ...leonBase, stage: 'rookie_1998', label: 'Leon · rookie 1998 (RE2 2019)', traits: 'navy shirt + navy vest · brass badge LEFT chest · knee pads · R-thigh holster',
    h: 1.0, hair: 'curtain', hairC: '#6A5844',
    top: '#1F2A44', topS: '#141C30', neck: 'collar', sleeve: 'long', sleeveC: '#1F2A44', gloves: '#16171A', elbowPadL: '#16171A', shoulderPatchL: '#B08A3A',
    layers: ['rpd_vest', 'badge_l', 'duty_belt'], c: { vest: '#202C47', vestS: '#131A2C', badge: '#B08A3A', belt: '#151619' },
    legs: { fill: '#1F2A44', shade: '#131A2C', boot: '#141417', kneePads: '#16171A', holsterR: '#121214' },
    prop: 'pistol',
  },
  'leon/rookie_1998_classic': {
    ...leonBase, stage: 'rookie_1998_classic', label: 'Leon · 1998 original (SPLIT only)', traits: 'royal blue · white R.P.D. vest text · riveted shoulder pads · pale forearms',
    h: 1.0, hair: 'curtain_classic', hairC: '#6B4A30', jaw: 23,
    top: '#2547B8', topS: '#183287', neck: 'collar', sleeve: 'long', sleeveC: '#1E2C66', foreC: '#BFD3F2',
    layers: ['rpd_classic', 'belt'], c: { vest: '#1E2C66', vestS: '#121B42', belt: '#9AA0A8' },
    legs: { fill: '#2547B8', shade: '#183287', boot: '#7A7F86' },
    prop: 'pistol',
  },
  'leon/javier_2002': {
    ...leonBase, stage: 'javier_2002', label: 'Leon · Op. Javier 2002', traits: 'black tee · olive suspender harness · green camo trousers',
    h: 1.0, hair: 'curtain', hairC: '#6B5038', jaw: 22,
    top: '#1B1C1F', topS: '#0E0F11', neck: 'crew', sleeve: 'short', gloves: '#16171A',
    layers: ['suspenders', 'belt'], c: { strap: '#5E6A3A', strapS: '#3E4726', belt: '#3E4726' },
    legs: { fill: 'url(#cwi_camo)', shade: '#2F3A22', boot: '#141417' },
    prop: 'pistol',
  },
  'leon/agent_2004': {
    ...leonBase, stage: 'agent_2004', label: 'Leon · agent 2004 (RE4 2023)', traits: 'brown leather + cream shearling · navy tee · harness, knife LEFT chest · black trousers',
    h: 1.0, hair: 'curtain', hairC: '#B59B74', jaw: 22,
    top: '#1E2638', topS: '#121827', neck: 'crew', sleeve: 'long', sleeveC: '#5A3A24', gloves: '#16171A',
    layers: ['harness_re4', 'jacket_shearling', 'belt'], c: { jacket: '#5A3A24', jacketS: '#3B2416', fur: '#D9C6A5', furS: '#B8A27E', strap: '#5C3B22', sheath: '#5E6A3A', belt: '#2A1C12' },
    legs: { fill: '#1C1C1F', shade: '#0E0E10', boot: '#4A3022', holsterR: '#121214' },
    prop: 'pistol',
  },
  'leon/agent_2004_tee': {
    ...leonBase, stage: 'agent_2004', label: 'Leon · 2004, jacket off (island)', traits: 'navy fitted tee · brown harness · olive sheath LEFT chest',
    h: 1.0, hair: 'curtain', hairC: '#B59B74', jaw: 22,
    top: '#1E2638', topS: '#121827', neck: 'crew', sleeve: 'short', gloves: '#16171A',
    layers: ['harness_re4', 'belt'], c: { strap: '#5C3B22', sheath: '#5E6A3A', belt: '#2A1C12' },
    legs: { fill: '#1C1C1F', shade: '#0E0E10', boot: '#4A3022', holsterR: '#121214' },
    prop: 'pistol',
  },
  'leon/agent_2004_classic': {
    ...leonBase, stage: 'agent_2004_classic', label: 'Leon · 2005 original (SPLIT only)', traits: 'brown bomber · tan fur collar · grey-olive cargo',
    h: 1.0, hair: 'curtain', hairC: '#A98B60', jaw: 22,
    top: '#2A2A2E', topS: '#18181B', neck: 'crew', sleeve: 'long', sleeveC: '#6B4A2E', gloves: '#16171A',
    layers: ['bomber_fur', 'belt'], c: { jacket: '#6B4A2E', jacketS: '#4A3020', fur: '#C9B48A', furS: '#A8946A', belt: '#2A1C12' },
    legs: { fill: '#5E5E4C', shade: '#3E3E30', boot: '#2A2622' },
    prop: 'pistol',
  },
  'leon/dso_2013': {
    ...leonBase, stage: 'dso_2013', label: 'Leon · D.S.O. 2013 (RE6)', traits: 'black leather jacket, shirt collar · 2 stripes LEFT sleeve · dark grey shirt',
    h: 1.0, hair: 'curtain', hairC: '#BDA582', jaw: 21, cheek: 26,
    top: '#2E3034', topS: '#1C1D20', neck: 'collar', sleeve: 'long', sleeveC: '#1E1F22', stripesL: '#4A4C52',
    layers: ['jacket_re6'], c: { jacket: '#1E1F22', jacketS: '#111214', shirt: '#2E3034' },
    legs: { fill: '#18191C', shade: '#0C0C0E', boot: '#101012' },
    prop: 'pistol',
  },
  'leon/veteran_2026': {
    ...leonBase, stage: 'veteran_2026', label: 'Leon · veteran 2026 (Requiem)', traits: 'black leather coat, black fur collar · grey strands · light stubble',
    h: 1.0, torsoW: 37, hair: 'curtain_long', hairC: '#6B5946', greyC: '#A8A39A', facial: 'stubble', facialC: '#5E4E3E', jaw: 24,
    top: '#151517', topS: '#0B0B0C', neck: 'collar', sleeve: 'long', sleeveC: '#17181B', gloves: '#0F0F11',
    layers: ['coat_fur', 'belt'], c: { coat: '#17181B', coatS: '#0C0C0E', fur: '#121212', furS: '#000000', belt: '#0C0C0E' },
    legs: { fill: '#18191C', shade: '#0C0C0E', boot: '#101012', coatTo: 150 },
    prop: 'pistol',
  },

  // ─────────────────────────────── SUPPORTING CAST ───────────────────────────────
  'claire/re2_1998': {
    id: 'claire', stage: 're2_1998', label: 'Claire Redfield · 1998', traits: 'auburn high ponytail · red-maroon leather jacket · blue jeans · R-thigh holster',
    h: 0.94, female: true, torsoW: 25, skin: ['#F1D0B8', '#DDB093', '#B98868'], iris: '#6E8FB0', lip: '#B4605A', jaw: 17, cheek: 25, chin: -42,
    hair: 'ponytail', hairC: '#6B3A26', facial: 'none', hat: 'none',
    top: '#26262B', topS: '#16161A', neck: 'vneck', sleeve: 'long', sleeveC: '#8E2A2A', gloves: '#16171A',
    layers: ['bike_jacket', 'belt'], c: { jacket: '#8E2A2A', jacketS: '#5E1A1A', belt: '#2A1C12' },
    legs: { fill: '#3F5470', shade: '#2A3A50', boot: '#5A4636', holsterR: '#1A1A1C' },
    prop: 'pistol',
  },
  'ada/re2_1998': {
    id: 'ada', stage: 're2_1998', label: 'Ada Wong · 1998', traits: 'black bob · red ruched mini dress · black choker · black tights',
    h: 0.94, female: true, torsoW: 24, skin: ['#EED1BC', '#D9AE93', '#B4866A'], iris: '#3E2A20', lip: '#A3161E', jaw: 16, cheek: 24, chin: -42,
    hair: 'bob', hairC: '#1C1A1F', facial: 'none', hat: 'none',
    top: '#A3161E', topS: '#6E0E14', neck: 'open', sleeve: 'none',
    layers: ['dress_ruched', 'choker'], c: { dress: '#A3161E', dressS: '#6E0E14', choker: '#141417' },
    legs: { fill: '#1A1719', shade: '#0C0A0B', boot: '#121012', skirt: { fill: '#A3161E', to: 104, flare: 4 } },
    prop: 'pistol',
  },
  'ada/re4_2004': {
    id: 'ada', stage: 're4_2004', label: 'Ada Wong · 2004', traits: 'crimson turtleneck sweater-dress · black harness · thigh-high boots',
    h: 0.94, female: true, torsoW: 24, skin: ['#EED1BC', '#D9AE93', '#B4866A'], iris: '#3E2A20', lip: '#9E1B32', jaw: 16, cheek: 24, chin: -42,
    hair: 'bob', hairC: '#1C1A1F', facial: 'none', hat: 'none',
    top: '#9E1B32', topS: '#680F20', neck: 'turtle', sleeve: 'long', sleeveC: '#9E1B32', gloves: '#141417',
    layers: ['sweater_dress', 'ada_harness'], c: { dress: '#9E1B32', dressS: '#680F20', strap: '#141417' },
    legs: { fill: '#2A2226', shade: '#141012', boot: '#141417', tallBoot: '#141417', tallTo: 'thigh', skirt: { fill: '#9E1B32', to: 100, flare: 2 } },
    prop: 'grapple',
  },
  'sherry/child_1998': {
    id: 'sherry', stage: 'child_1998', label: 'Sherry Birkin · 12 (1998)', traits: 'blonde + red headband · plaid vest · blue bow tie · gold pendant',
    h: 0.6, kid: true, female: true, torsoW: 21, skin: ['#F6DCC8', '#E8C2A8', '#C99D80'], iris: '#6D9BC6', lip: '#D08A84', jaw: 20, cheek: 27, chin: -44,
    hair: 'pulled_back', hairC: '#D9BC7A', facial: 'none', hat: 'headband', hatC: '#B0303A',
    top: '#F2F1EE', topS: '#C9C8C2', neck: 'collar', sleeve: 'long', sleeveC: '#F2F1EE',
    layers: ['plaid_vest', 'bowtie'], c: { bow: '#2E4FA0' },
    legs: { fill: '#26304A', shade: '#161D2E', boot: '#E8E6E0', kneeSkin: true },
    prop: 'pendant',
  },
  'marvin/wounded_1998': {
    id: 'marvin', stage: 'wounded_1998', label: 'Lt. Marvin Branagh · 1998', traits: 'light-blue short-sleeve shirt · badge LEFT chest · wound RIGHT abdomen',
    h: 1.04, torsoW: 33, skin: ['#8E5E42', '#7A4E36', '#5E3A27'], iris: '#3A2416', jaw: 24, cheek: 27, chin: -40,
    hair: 'cropped', hairC: '#18120E', facial: 'shadow', facialC: '#2A1A12', hat: 'none',
    top: '#7E9AB4', topS: '#5C7690', neck: 'collar', sleeve: 'short', shoulderPatchL: '#B08A3A',
    layers: ['pocket_badge_l', 'wound_r', 'belt'], c: { badge: '#B08A3A', belt: '#151619', blood: '#7A1414' },
    legs: { fill: '#1B1C20', shade: '#0E0E11', boot: '#121214' },
    prop: 'knife',
  },
  'mr_x/tyrant_1998': {
    id: 'mr_x', stage: 'tyrant_1998', label: 'Mr. X · Tyrant 1998', traits: 'grey bald · black fedora · belted olive-grey trench to the ankles',
    h: 1.24, torsoW: 40, skin: ['#A4A7AB', '#8C8F93', '#6E7175'], iris: '#C9CDD0', jaw: 26, cheek: 27, chin: -38, heavyBrow: true,
    hair: 'bald', hairC: '#8C8F93', facial: 'none', hat: 'fedora', hatC: '#1E1F1D',
    top: '#3A3D36', topS: '#24261F', neck: 'collar', sleeve: 'long', sleeveC: '#3A3D36', gloves: '#5E6064',
    layers: ['trench'], c: { coat: '#3A3D36', coatS: '#24261F', belt: '#24261F' },
    legs: { fill: '#2A2B28', shade: '#181916', boot: '#202020', coatTo: 205 },
  },
  'krauser/javier_2002': {
    id: 'krauser', stage: 'javier_2002', label: 'Jack Krauser · 2002', traits: 'pale-blond slicked hair · maroon tee · black harness · camo',
    h: 1.08, torsoW: 36, skin: ['#E8C2A2', '#D19E7C', '#A9765A'], iris: '#7C8C99', jaw: 24, cheek: 27, chin: -40, heavyBrow: true,
    hair: 'slick', hairC: '#CDBB95', facial: 'none', hat: 'none',
    top: '#5E2E34', topS: '#3E1D22', neck: 'crew', sleeve: 'short', gloves: '#16171A',
    layers: ['harness_black', 'belt'], c: { strap: '#1D1E20', strapS: '#0E0F10', belt: '#1D1E20' },
    legs: { fill: 'url(#cwi_camo)', shade: '#2F3A22', boot: '#141417' },
    prop: 'pistol',
  },
  'krauser/merc_2004': {
    id: 'krauser', stage: 'merc_2004', label: 'Jack Krauser · 2004 (RE4 2023)', traits: 'red beret · black tee + tac vest · grey cargo · knee pads · knife',
    h: 1.08, torsoW: 36, skin: ['#E8C2A2', '#D19E7C', '#A9765A'], iris: '#7C8C99', jaw: 24, cheek: 27, chin: -40, heavyBrow: true,
    hair: 'slick', hairC: '#CDBB95', facial: 'none', hat: 'beret', hatC: '#8E2222',
    top: '#1D1E20', topS: '#0E0F10', neck: 'crew', sleeve: 'short', gloves: '#16171A',
    layers: ['tac_vest', 'belt'], c: { vest: '#1D1E20', vestS: '#0E0F10', belt: '#111214' },
    legs: { fill: '#6B6E70', shade: '#4A4C4E', boot: '#141417', kneePads: '#141417' },
    prop: 'knife',
  },
  'ashley/re4_2004': {
    id: 'ashley', stage: 're4_2004', label: 'Ashley Graham · 2004 (RE4 2023)', traits: 'blonde bob · amber blazer · red scarf · green plaid skirt · knee boots',
    h: 0.93, female: true, torsoW: 24, skin: ['#F3D6C3', '#E3B9A0', '#C1937A'], iris: '#6C93BC', lip: '#C7756E', jaw: 17, cheek: 25, chin: -42,
    hair: 'bob_blonde', hairC: '#D9BC86', facial: 'none', hat: 'none',
    top: '#EDE8DC', topS: '#C9C2B2', neck: 'turtle', sleeve: 'long', sleeveC: '#C27A26',
    layers: ['blazer', 'scarf'], c: { blazer: '#C27A26', blazerS: '#8E5416', scarf: '#A8343C', pin: '#D8D2C2' },
    legs: { fill: '#3A3540', shade: '#221F26', boot: '#4A3022', tallBoot: '#4A3022', tallTo: 'knee', skirt: { fill: 'url(#cwi_plaid_green)', to: 100, flare: 8 } },
  },
  'mendez/chief_2004': {
    id: 'mendez', stage: 'chief_2004', label: 'Bitores Mendez · 2004', traits: 'very tall · bald · long dark grey-brown beard · long dark coat',
    h: 1.3, torsoW: 34, skin: ['#D8B89C', '#C9A587', '#A8836A'], iris: '#1A1412', jaw: 19, cheek: 25, chin: -36, heavyBrow: true,
    hair: 'bald', hairC: '#C9A587', facial: 'beard_long', facialC: '#3B3430', hat: 'none',
    top: '#2A2622', topS: '#1A1714', neck: 'collar', sleeve: 'long', sleeveC: '#3A2C22',
    layers: ['long_coat'], c: { coat: '#3A2C22', coatS: '#241A13' },
    legs: { fill: '#22201D', shade: '#141210', boot: '#161412', coatTo: 196 },
  },
  'saddler/leader_2004': {
    id: 'saddler', stage: 'leader_2004', label: 'Osmund Saddler · 2004 (RE4 2023)', traits: 'hood up · gaunt aged face · grey beard · indigo robes, silver trim · root staff',
    h: 1.04, torsoW: 30, skin: ['#E4D2C4', '#D8C4B4', '#BFA190'], iris: '#4A3E3A', jaw: 18, cheek: 24, chin: -38, heavyBrow: true,
    hair: 'none', hairC: '#8E8A84', facial: 'beard_grey', facialC: '#8E8A84', hat: 'hood', hatC: '#2A2440',
    top: '#2A2440', topS: '#18142A', neck: 'collar', sleeve: 'long', sleeveC: '#2A2440',
    layers: ['robe', 'pendant_gold'], c: { robe: '#2A2440', robeS: '#18142A', trim: '#C9C6BE', gold: '#B08A3A' },
    legs: { fill: '#18142A', shade: '#0E0B18', boot: '#141218', coatTo: 218 },
    prop: 'staff',
  },
  'benford/recruiter_1998': {
    id: 'benford', stage: 'recruiter_1998', label: 'Adam Benford · 1998', traits: 'INFERRED · grey hair, some dark · charcoal suit · dark tie',
    h: 1.0, torsoW: 30, skin: ['#ECCDB6', '#E9C6AE', '#D1A78C'], iris: '#5E6A78', jaw: 21, cheek: 26, chin: -40,
    hair: 'swept', hairC: '#8A8680', greyC: '#4A4642', facial: 'none', hat: 'none',
    top: '#ECEAE6', topS: '#C8C5BE', neck: 'collar', sleeve: 'long', sleeveC: '#3A3B3E',
    layers: ['suit', 'tie'], c: { suit: '#3A3B3E', suitS: '#24252A', tie: '#2A2B33' },
    legs: { fill: '#34353A', shade: '#202126', boot: '#121214' },
  },
  'benford/president_2013': {
    id: 'benford', stage: 'president_2013', label: 'Benford · President 2013', traits: 'white-silver swept hair · charcoal suit · white shirt · green tie',
    h: 1.0, torsoW: 30, skin: ['#ECCDB6', '#E9C6AE', '#D1A78C'], iris: '#5E6A78', jaw: 21, cheek: 26, chin: -40,
    hair: 'swept', hairC: '#D6D3CE', facial: 'none', hat: 'none',
    top: '#ECEAE6', topS: '#C8C5BE', neck: 'collar', sleeve: 'long', sleeveC: '#3A3B3E',
    layers: ['suit', 'tie'], c: { suit: '#3A3B3E', suitS: '#24252A', tie: '#2F5A45' },
    legs: { fill: '#34353A', shade: '#202126', boot: '#121214' },
  },
  'grace/requiem_2026': {
    id: 'grace', stage: 'requiem_2026', label: 'Grace Ashcroft · 2026', traits: 'wavy dirty-blonde hair · brown leather jacket · grey hoodie · black jeans',
    h: 0.93, female: true, torsoW: 24, skin: ['#F2DACA', '#EED3C0', '#D7AE96'], iris: '#6B7B6A', lip: '#C07A70', jaw: 17, cheek: 25, chin: -42,
    hair: 'wavy', hairC: '#B99A6A', facial: 'none', hat: 'none',
    top: '#B8B6B0', topS: '#8E8C86', neck: 'crew', sleeve: 'long', sleeveC: '#6B3A22',
    layers: ['grace_jacket', 'belt'], c: { jacket: '#6B3A22', jacketS: '#462414', hoodie: '#4A4C50', belt: '#1A1A1C' },
    legs: { fill: '#2A2B2E', shade: '#18191B', boot: '#4A3022' },
    prop: 'handlight',
  },
};

/** Leon's look stage for an age (CANON_LOOK.md stage table; classic stages are only picked explicitly). */
export const leonStageForAge = (age: number): string =>
  age < 12.5 ? 'kid' : age < 21 ? 'cadet' : age < 24 ? 'rookie_1998' : age < 26 ? 'javier_2002' : age < 32 ? 'agent_2004' : age < 45 ? 'dso_2013' : 'veteran_2026';

export const lookOf = (id: CwiId, stage?: string, age?: number): CwiLook => {
  const st = stage ?? (id === 'leon' ? leonStageForAge(age ?? 21) : Object.values(LOOKS).find((l) => l.id === id)!.stage);
  const key = `${id}/${st}`;
  const lk = LOOKS[key];
  if (!lk) throw new Error(`No canon look for ${key} (add it to CANON_LOOK.md first)`);
  return lk;
};

// growing proportions for a kid / teen Leon (timelapse `age` prop)
const growth = (lk: CwiLook, age?: number) => {
  if (lk.id !== 'leon' || age === undefined) return { h: lk.h, kid: !!lk.kid, headK: lk.kid ? 1.42 : 0.84 };
  if (age < 12.5) return { h: 0.34 + Math.max(0, age) * 0.034, kid: true, headK: 1.5 - age * 0.012 };
  if (age < 21) return { h: 0.8 + (age - 12.5) * 0.0235, kid: false, headK: 0.92 - (age - 12.5) * 0.0094 };
  return { h: lk.h, kid: false, headK: 0.84 };
};

// ── shared defs: camo + plaid patterns (identical content, so repeated ids are harmless) ─────────────────
const CwiDefs: React.FC = () => (
  <defs>
    <pattern id="cwi_camo" patternUnits="userSpaceOnUse" width={60} height={60}>
      <rect width={60} height={60} fill="#4F5A3A" />
      <path d="M 0 10 Q 14 2 26 12 Q 18 22 4 20 Z M 30 34 Q 46 26 58 38 Q 48 50 32 46 Z M 8 42 Q 18 36 24 46 Q 14 54 6 50 Z" fill="#2F3A22" />
      <path d="M 34 4 Q 46 0 52 10 Q 42 16 34 12 Z M 14 26 Q 24 22 30 30 Q 22 34 14 32 Z" fill="#7A7A52" />
    </pattern>
    <pattern id="cwi_plaid_green" patternUnits="userSpaceOnUse" width={18} height={18}>
      <rect width={18} height={18} fill="#2F4A36" />
      <rect x={0} y={6} width={18} height={4} fill="#1E3324" />
      <rect x={6} y={0} width={4} height={18} fill="#1E3324" />
      <path d="M 0 15 L 18 15 M 15 0 L 15 18" stroke="#8A6A2A" strokeWidth={0.8} />
    </pattern>
    <pattern id="cwi_plaid_blue" patternUnits="userSpaceOnUse" width={14} height={14}>
      <rect width={14} height={14} fill="#5E7FA8" />
      <rect x={0} y={5} width={14} height={3} fill="#3E5A80" />
      <rect x={5} y={0} width={3} height={14} fill="#3E5A80" />
      <path d="M 0 12 L 14 12 M 12 0 L 12 14" stroke="#E8ECF4" strokeWidth={0.7} />
    </pattern>
  </defs>
);

// ── face: 6-layer eyes + mouth ────────────────────────────────────────────────────────────────────────────
const Eyes: React.FC<{
  lx: number; rx: number; y: number; lsx: number; rsx: number; gazeX: number; gazeY: number;
  iris: string; f: number; brow: BrowState; kid: boolean; female: boolean; heavyBrow?: boolean; pupil?: number; browC: string; uid: string;
}> = ({ lx, rx, y, lsx, rsx, gazeX, gazeY, iris, f, brow, kid, female, heavyBrow, pupil = 1, browC, uid }) => {
  const blink = f % 112 >= 108;
  const W = kid ? 10.5 : 9;
  const H = kid ? 7.5 : 4.4;
  const R = kid ? 5.6 : 3.1;
  const gid = `${uid}_iris`;
  const bOff = brow === 'furrowed' ? 3 : brow === 'worried' ? -2 : brow === 'arched' ? -5 : 0;
  const bTilt = brow === 'furrowed' ? 5 : brow === 'worried' ? -4 : brow === 'arched' ? -1.5 : 1;
  const eye = (cx: number, sx: number) =>
    blink ? (
      <g transform={`translate(${cx},${y}) scale(${sx},1)`}>
        <path d={`M ${-W} 1 Q 0 ${4} ${W} 1`} stroke={INK()} strokeWidth={lw(2.6)} fill="none" strokeLinecap="round" />
      </g>
    ) : (
      <g transform={`translate(${cx},${y}) scale(${sx},1)`}>
        {/* 3 sclera with upper-lid cast shadow */}
        <path d={`M ${-W} 0 Q 0 ${-H * 1.35} ${W} 0 Q 0 ${H * 1.05} ${-W} 0 Z`} fill="#F8FAFC" />
        <path d={`M ${-W} 0 Q 0 ${-H * 1.35} ${W} 0 Q 0 ${-H * 0.5} ${-W} 0 Z`} fill="#CBD5E1" opacity={0.55} />
        {/* 4 iris gradient, 5 pupil (contract/dilate), 6 dual catchlights */}
        <circle cx={gazeX} cy={gazeY + 0.4} r={R} fill={`url(#${gid})`} />
        <circle cx={gazeX} cy={gazeY + 0.4} r={R * 0.48 * pupil} fill="#0B090A" />
        <circle cx={gazeX - R * 0.36} cy={gazeY - R * 0.3} r={R * 0.3} fill="#FFFFFF" />
        {!kid && <circle cx={gazeX + R * 0.35} cy={gazeY + R * 0.38} r={R * 0.16} fill="#FFFFFF" opacity={0.85} />}
        {/* 2 upper lash, 1 double-lid crease */}
        <path d={`M ${-W - 1} 0.5 Q 0 ${-H * 1.45} ${W + 1} 0.5`} stroke={INK()} strokeWidth={lw(female ? 3.4 : 2.8)} fill="none" strokeLinecap="round" />
        {female && <path d={`M ${W} -0.5 L ${W + 3.5} -3`} stroke={INK()} strokeWidth={lw(2.2)} strokeLinecap="round" />}
        {!kid && <path d={`M ${-W * 0.7} ${-H * 1.55} Q 0 ${-H * 2.1} ${W * 0.8} ${-H * 1.45}`} stroke={INK()} strokeWidth={lw(1.1)} fill="none" opacity={0.65} />}
        <path d={`M ${-W * 0.6} ${H * 0.95} Q 0 ${H * 1.3} ${W * 0.6} ${H * 0.95}`} stroke={INK()} strokeWidth={lw(0.9)} fill="none" opacity={0.4} />
      </g>
    );
  const bw = lw(heavyBrow ? 4.6 : female ? 2.6 : 3.6);
  return (
    <g>
      <defs>
        <linearGradient id={gid} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#0F172A" />
          <stop offset="45%" stopColor={iris} />
          <stop offset="100%" stopColor="#E2E8F0" />
        </linearGradient>
      </defs>
      {eye(lx, lsx)}
      {eye(rx, rsx)}
      <path d={`M ${lx - 11 * lsx} ${y - 9 + bOff - bTilt} Q ${lx} ${y - 12.5 + bOff} ${lx + 10 * lsx} ${y - 9 + bOff + bTilt}`} stroke={browC} strokeWidth={bw} fill="none" strokeLinecap="round" />
      <path d={`M ${rx - 10 * rsx} ${y - 9 + bOff + bTilt} Q ${rx} ${y - 12.5 + bOff} ${rx + 11 * rsx} ${y - 9 + bOff - bTilt}`} stroke={browC} strokeWidth={bw} fill="none" strokeLinecap="round" />
    </g>
  );
};

const Mouth: React.FC<{ x: number; y: number; state: MouthState; f: number; sx: number; lip?: string; shade: string }> = ({ x, y, state, f, sx, lip, shade }) => {
  const talk = state === 'talk' ? 2.5 + Math.abs(Math.sin(f * 0.45)) * 4.5 : 0;
  return (
    <g transform={`translate(${x},${y}) scale(${sx},1)`}>
      {state === 'stoic' && (
        <>
          <path d="M -7.5 0 Q 0 1.4 7.5 0" stroke={INK()} strokeWidth={lw(2.3)} fill="none" strokeLinecap="round" />
          <path d="M -4 3.6 Q 0 4.8 4 3.6" stroke={lip ?? shade} strokeWidth={1.8} fill="none" strokeLinecap="round" opacity={0.7} />
        </>
      )}
      {state === 'frown' && <path d="M -7.5 2.5 Q 0 -2.5 7.5 2.5" stroke={INK()} strokeWidth={lw(2.4)} fill="none" strokeLinecap="round" />}
      {state === 'smile' && <path d="M -8.5 -1 Q 0 6 8.5 -1 Q 0 2.5 -8.5 -1 Z" fill="#F8FAFC" stroke={INK()} strokeWidth={lw(2)} />}
      {state === 'smirk' && <path d="M -7 0.5 Q 0 1.5 7.5 -2.5" stroke={INK()} strokeWidth={lw(2.3)} fill="none" strokeLinecap="round" />}
      {(state === 'gasp' || state === 'snarl') && (
        <path d={state === 'snarl' ? 'M -9 -2 Q 0 -5 9 -2 L 7 4.5 Q 0 2 -7 4.5 Z' : 'M -6 -3 Q 0 -5 6 -3 L 5 6 Q 0 8.5 -5 6 Z'} fill="#2B0909" stroke={INK()} strokeWidth={lw(2)} />
      )}
      {state === 'talk' && <ellipse cx={0} cy={1} rx={6.5} ry={talk} fill="#2B0909" stroke={INK()} strokeWidth={lw(1.9)} />}
    </g>
  );
};

export type FaceShape =
  | 'oval'
  | 'square'
  | 'diamond'
  | 'round'
  | 're2_rookie'
  | 're4_canon'
  | 'anime_sharp'
  | 're6_agent'
  | 'requiem_vet'
  | 'leon_v12'
  | 'ada_v3';

// ── the rig ───────────────────────────────────────────────────────────────────────────────────────────────
export type CwiRigProps = {
  id: CwiId;
  stage?: string;
  age?: number; // Leon only: picks the stage and grows the proportions (timelapse)
  x: number;
  y: number; // rig origin; feet sit 222·scale below it
  s?: number; // overrides heightScale
  f?: number;
  headTurnX?: number;
  headTurnY?: number;
  bodyTurnX?: number;
  gazeX?: number;
  gazeY?: number;
  pupil?: number;
  browState?: BrowState;
  mouthState?: MouthState;
  facing?: 1 | -1;
  joints?: Joints;
  tilt?: number;
  lift?: number;
  sway?: number;
  prop?: PropId | 'none';
  propLeft?: PropId; // item in the off hand
  jacket?: boolean; // Leon 2004: false = jacket off (island)
  veins?: boolean; // Leon 2004 Plaga beat: neck veins on his RIGHT
  bladeArms?: boolean; // Krauser 2004 final fight only
  dim?: number; // 0..1 darkening (silhouette inserts)
  faceRender?: FaceRenderHook; // universal acting kit: replaces the rig's own eyes, brows and mouth
  faceShape?: FaceShape; // optional head/jaw silhouette override for shape studies
  hairScale?: number; // optional 0..1 hair scale (e.g. baby Leon age 0 hair sprout beat)
};

const deg = Math.PI / 180;

export const CwiRig: React.FC<CwiRigProps> = (p) => {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '');
  const isAnime = useLook().name === 'anime';
  const base = lookOf(p.id, p.stage, p.age);
  const lk = p.id === 'leon' && base.stage === 'agent_2004' && p.jacket === false ? LOOKS['leon/agent_2004_tee'] : base;
  const gr = growth(lk, p.age);
  const f = p.f ?? 0;
  const scale = p.s ?? gr.h;
  const kid = gr.kid;
  const animHeadK = isAnime ? (kid ? gr.headK * 0.85 : gr.headK * 0.89) : gr.headK;
  const fac: 0 | 1 | -1 = p.facing ?? 0;
  const hx = Math.max(-1, Math.min(1, p.headTurnX ?? fac * 0.35));
  const hy = Math.max(-1, Math.min(1, p.headTurnY ?? 0));
  const bx = Math.max(-1, Math.min(1, p.bodyTurnX ?? fac * 0.45));
  const breathe = Math.sin(f / 22) * 2;
  const bob = Math.sin(f / 22 - 0.6) * 1.2;
  const bc = Math.cos(bx * 0.65);
  const sx = Math.sin(bx * 0.65) * 6; // chest centre shift with the body turn
  const W = lk.torsoW;
  const armLen: [number, number] = kid ? [50, 46] : [72, 68];
  const armW: [number, number, number] = kid ? [11, 9, 7] : lk.female ? [13, 11, 7.4] : W > 36 ? [18, 14.5, 9.6] : W >= 36 ? [16.4, 13.4, 8.9] : [15, 12.4, 8.3];
  const legLen: [number, number] = kid ? [60, 58] : [84, 82];
  const kidDrop = 84 + 82 - legLen[0] - legLen[1];
  const rShX = -W * bc + sx;
  const lShX = W * bc + sx;

  // joints (authored for facing screen-right; mirrored when facing left)
  let J: Joints = p.joints ?? { rU: -11, rF: 4, lU: 13, lF: -2, rT: -3, rS: 1, lT: 9, lS: -3, lean: -1.5, head: 0 };
  if (!p.joints && fac === -1) J = { ...J, rU: -J.lU, rF: -J.lF, lU: -J.rU, lF: -J.rF, rT: -J.lT, rS: -J.lS, lT: -J.rT, lS: -J.rS };
  const lean = J.lean;
  const lr = lean * deg;
  const rot = (px: number, py: number) => ({ x: px * Math.cos(lr) - (py - 52) * Math.sin(lr), y: 52 + px * Math.sin(lr) + (py - 52) * Math.cos(lr) });
  const RS = rot(rShX, (isAnime && !kid ? -30 : -36) + breathe);
  const LS = rot(lShX, (isAnime && !kid ? -30 : -36) + breathe);
  const legLow = (t: number, sh: number) => Math.cos(t * deg) * legLen[0] + Math.cos(sh * deg) * legLen[1];
  const lowest = 56 + Math.max(legLow(J.rT, J.rS), legLow(J.lT, J.lS));
  const groundShift = 56 + legLen[0] + legLen[1] - lowest;
  const toe: 1 | -1 = fac === -1 ? -1 : 1;
  const nearIsRight = bx >= -0.05;
  const skew = (Math.atan((p.sway ?? 0) / 190) * 180) / Math.PI;

  const [, sk, skS] = lk.skin; // the light skin tone is left to charLight (no double highlight)
  const holdR = fac === -1 ? 'l' : 'r';
  const propMain: PropId | 'none' = p.prop ?? lk.prop ?? 'none';
  const sleeveUp = lk.sleeve === 'none' ? sk : lk.sleeveC ?? lk.top;
  const fore = lk.sleeve === 'long' ? lk.foreC ?? lk.sleeveC ?? lk.top : undefined;

  // ── arms ──
  const armEl = (side: 'r' | 'l') => {
    const isR = side === 'r';
    const sh = isR ? RS : LS;
    const U = isR ? J.rU : J.lU;
    const F = isR ? J.rF : J.lF;
    const ex = sh.x + Math.sin(U * deg) * armLen[0];
    const ey = sh.y + Math.cos(U * deg) * armLen[0];
    const wx = ex + Math.sin(F * deg) * armLen[1];
    const wy = ey + Math.cos(F * deg) * armLen[1];
    const item: PropId | 'none' = side === holdR ? propMain : p.propLeft ?? 'none';
    const along = 90 - F; // svg rotation that points an item along the forearm
    const wrist = isR ? J.wr : J.lwr;
    const itemRot = wrist !== undefined ? 90 - wrist : along; // wr uses the arm-angle convention (90 = pointing forward)
    const blade = p.bladeArms && lk.id === 'krauser';
    const upMid = { x: sh.x + Math.sin(U * deg) * armLen[0] * 0.45, y: sh.y + Math.cos(U * deg) * armLen[0] * 0.45 };
    const nU = { x: Math.cos(U * deg), y: -Math.sin(U * deg) };
    return (
      <g key={side}>
        <ArticulatedArm
          sx={sh.x}
          sy={sh.y}
          upperLen={armLen[0]}
          forearmLen={armLen[1]}
          wShoulder={armW[0]}
          wElbow={armW[1]}
          wWrist={armW[2]}
          upperAngle={U}
          forearmAngle={F}
          sleeveFill={sleeveUp}
          skinFill={sk}
          shadowFill={skS}
          sleeveToElbow={lk.sleeve !== 'none'}
          forearmFill={fore}
          handFill={lk.gloves}
          handPose={item !== 'none' ? 'grip' : 'relaxed'}
          muscle={!kid && !lk.female}
        />
        {blade && (
          <path
            d={side === 'l'
              ? `M ${ex} ${ey} L ${wx + Math.sin(F * deg) * 150} ${wy + Math.cos(F * deg) * 150} L ${wx + Math.cos(F * deg) * 16} ${wy - Math.sin(F * deg) * 26} L ${wx - Math.cos(F * deg) * 12} ${wy + Math.sin(F * deg) * 12} Z`
              : `M ${ex - 10} ${ey} Q ${wx + Math.cos(F * deg) * 60} ${wy - Math.sin(F * deg) * 60} ${wx + Math.sin(F * deg) * 60} ${wy + Math.cos(F * deg) * 60} Q ${wx - Math.cos(F * deg) * 40} ${wy + Math.sin(F * deg) * 40} ${ex + 10} ${ey} Z`}
            fill="#7A4A44"
            stroke={INK()}
            strokeWidth={lw(3)}
            strokeLinejoin="round"
          />
        )}
        {side === 'l' && lk.stripesL && (
          <path
            d={`M ${upMid.x - nU.x * armW[0]} ${upMid.y - nU.y * armW[0]} L ${upMid.x + nU.x * armW[0]} ${upMid.y + nU.y * armW[0]} M ${upMid.x - nU.x * armW[0] + Math.sin(U * deg) * 7} ${upMid.y - nU.y * armW[0] + Math.cos(U * deg) * 7} L ${upMid.x + nU.x * armW[0] + Math.sin(U * deg) * 7} ${upMid.y + nU.y * armW[0] + Math.cos(U * deg) * 7}`}
            stroke={lk.stripesL}
            strokeWidth={3.2}
            strokeLinecap="round"
          />
        )}
        {side === 'l' && lk.shoulderPatchL && (
          <ellipse cx={sh.x + Math.sin(U * deg) * 14} cy={sh.y + Math.cos(U * deg) * 14} rx={6} ry={7.5} fill={lk.shoulderPatchL} stroke={INK()} strokeWidth={lw(1.4)} transform={`rotate(${-U} ${sh.x + Math.sin(U * deg) * 14} ${sh.y + Math.cos(U * deg) * 14})`} />
        )}
        {side === 'l' && lk.elbowPadL && <ellipse cx={ex} cy={ey} rx={armW[1] * 0.95} ry={armW[1] * 0.8} fill={lk.elbowPadL} stroke={INK()} strokeWidth={lw(1.8)} transform={`rotate(${-F} ${ex} ${ey})`} />}
        {item !== 'none' && (
          <g transform={`translate(${wx},${wy})`}>
            <PropModel id={item} rot={itemRot} s={kid ? 0.72 : 1} f={f} flip={fac === -1} />
          </g>
        )}
      </g>
    );
  };

  // ── legs + leg dressing ──
  const legPts = (hxp: number, t: number, s: number) => {
    const kx = hxp + Math.sin(t * deg) * legLen[0];
    const ky = 56 + Math.cos(t * deg) * legLen[0];
    return { kx, ky, ax: kx + Math.sin(s * deg) * legLen[1], ay: ky + Math.cos(s * deg) * legLen[1] };
  };
  const L = lk.legs;
  const legEl = (side: 'r' | 'l') => {
    const hxp = (side === 'r' ? -16 : 16) * bc + sx * 0.4;
    const t = side === 'r' ? J.rT : J.lT;
    const s = side === 'r' ? J.rS : J.lS;
    const pt = legPts(hxp, t, s);
    const shaft = (a: { x: number; y: number }, b: { x: number; y: number }, w0: number, w1: number, fill: string) => {
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const l = Math.hypot(dx, dy) || 1;
      const nx = -dy / l;
      const ny = dx / l;
      return <path d={`M ${a.x + nx * w0} ${a.y + ny * w0} L ${b.x + nx * w1} ${b.y + ny * w1} L ${b.x - nx * w1} ${b.y - ny * w1} L ${a.x - nx * w0} ${a.y - ny * w0} Z`} fill={fill} stroke={INK()} strokeWidth={lw(2.2)} strokeLinejoin="round" />;
    };
    const thighAt = (k: number) => ({ x: hxp + Math.sin(t * deg) * legLen[0] * k, y: 56 + Math.cos(t * deg) * legLen[0] * k });
    const shinAt = (k: number) => ({ x: pt.kx + Math.sin(s * deg) * legLen[1] * k, y: pt.ky + Math.cos(s * deg) * legLen[1] * k });
    return (
      <g key={side}>
        <ArticulatedLeg hx={hxp} hy={56} thighAngle={t} shinAngle={s} thighLen={legLen[0]} shinLen={legLen[1]} pantsFill={L.fill} pantsShadow={L.shade} bootFill={L.boot} muscle={!kid && !lk.female} toe={toe} />
        {L.tallBoot && (L.tallTo === 'thigh' ? shaft(thighAt(0.45), shinAt(0.92), 15, 11, L.tallBoot) : shaft(shinAt(0.08), shinAt(0.92), 14.5, 11, L.tallBoot))}
        {L.tallBoot && L.tallTo === 'thigh' && <ellipse cx={pt.kx} cy={pt.ky} rx={15} ry={9} fill={L.tallBoot} transform={`rotate(${-s} ${pt.kx} ${pt.ky})`} />}
        {L.kneeSkin && <ellipse cx={pt.kx} cy={pt.ky - 2} rx={14} ry={8} fill={sk} stroke={INK()} strokeWidth={lw(1.6)} transform={`rotate(${-t} ${pt.kx} ${pt.ky})`} />}
        {L.kneePads && <ellipse cx={pt.kx} cy={pt.ky + 4} rx={15} ry={12} fill={L.kneePads} stroke={INK()} strokeWidth={lw(2)} transform={`rotate(${-s} ${pt.kx} ${pt.ky})`} />}
        {L.holsterR && side === 'r' && (
          <g transform={`translate(${thighAt(0.45).x - 14} ${thighAt(0.45).y}) rotate(${-t})`}>
            <rect x={-9} y={-14} width={16} height={34} rx={4} fill={L.holsterR} stroke={INK()} strokeWidth={lw(2)} />
            <path d="M -9 -4 L 7 -4" stroke="#3A3B40" strokeWidth={2} />
          </g>
        )}
      </g>
    );
  };

  // ── torso shape (athletic V-taper for adult males, hourglass for females) ──
  const isFem = !!lk.female;
  const isMasc = !isFem && !kid;
  const hipW = isFem ? W * 1.0 : kid ? W * 0.92 : W * 0.84;
  const waistW = isFem ? W * 0.72 : kid ? W * 0.9 : W * 0.87;
  const torsoPath = isMasc
    ? `M ${rShX} -43 Q ${sx} -50 ${lShX} -43 L ${waistW * bc + sx} 20 L ${hipW * bc + sx} 56 L ${-hipW * bc + sx} 56 L ${-waistW * bc + sx} 20 Z`
    : `M ${rShX} -42 Q ${sx} -50 ${lShX} -42 Q ${lShX + 3} -18 ${waistW * bc + sx} 24 Q ${hipW * bc + sx + 2} 40 ${hipW * bc + sx} 56 L ${-hipW * bc + sx} 56 Q ${-hipW * bc + sx - 2} 40 ${-waistW * bc + sx} 24 Q ${rShX - 3} -18 ${rShX} -42 Z`;
  const tg = `${uid}_torso`;
  const C = lk.c;
  const S = (d: string, fill: string, sw = 2.4, extra: React.SVGProps<SVGPathElement> = {}) => <path d={d} fill={fill} stroke={INK()} strokeWidth={lw(sw)} strokeLinejoin="round" {...extra} />;
  const x0 = sx;
  const panel = (side: -1 | 1, inner: number, hem: number, fill: string) =>
    isMasc
      ? S(`M ${x0 + side * (W + 2) * bc} -45 L ${x0 + side * (hipW + 2) * bc} ${hem} L ${x0 + side * inner} ${hem} L ${x0 + side * (inner - 2)} -30 Q ${x0 + side * 12} -43 ${x0 + side * (W + 2) * bc} -45 Z`, fill, 2.4)
      : S(`M ${x0 + side * (W + 2) * bc} -44 Q ${x0 + side * (W + 5) * bc} 10 ${x0 + side * (hipW + 4) * bc} ${hem} L ${x0 + side * inner} ${hem} L ${x0 + side * (inner - 2)} -30 Q ${x0 + side * 10} -42 ${x0 + side * (W + 2) * bc} -44 Z`, fill, 2.4);

  const layer = (ly: Layer) => {
    switch (ly) {
      case 'rpd_vest':
        return (
          <g key={ly}>
            {S(`M ${x0 - W * 0.86 * bc} -40 Q ${x0} -30 ${x0 + W * 0.86 * bc} -40 L ${x0 + W * 0.84 * bc} 34 L ${x0 - W * 0.84 * bc} 34 Z`, C.vest, 2.4)}
            <path d={`M ${x0 - W * 0.8 * bc} -6 L ${x0 + W * 0.8 * bc} -6 M ${x0 - W * 0.8 * bc} 12 L ${x0 + W * 0.8 * bc} 12`} stroke={C.vestS} strokeWidth={4} />
            <rect x={x0 - W * 0.62 * bc} y={-30} width={10} height={16} rx={2} fill="#141519" stroke={INK()} strokeWidth={lw(1.4)} />
          </g>
        );
      case 'badge_l':
      case 'pocket_badge_l':
        return (
          <g key={ly} transform={`translate(${x0 + W * 0.45 * bc} -20)`}>
            <path d="M 0 -7 L 6 -3 L 5 5 L 0 8 L -5 5 L -6 -3 Z" fill={C.badge} stroke={INK()} strokeWidth={lw(1.4)} />
            <circle cx={0} cy={0.5} r={2.2} fill="#E8CC7A" />
          </g>
        );
      case 'rpd_classic':
        return (
          <g key={ly}>
            {S(`M ${x0 - W * 0.9 * bc} -40 Q ${x0} -32 ${x0 + W * 0.9 * bc} -40 L ${x0 + W * 0.86 * bc} 18 L ${x0 - W * 0.86 * bc} 18 Z`, C.vest, 2.4)}
            <text x={x0} y={-6} textAnchor="middle" fontSize={10} fontWeight={900} fill="#F8FAFC" fontFamily="Arial, sans-serif" letterSpacing={0.5}>R.P.D.</text>
            {[-1, 1].map((sd) => (
              <g key={sd}>
                {S(`M ${x0 + sd * (W - 16) * bc} -46 Q ${x0 + sd * (W + 10) * bc} -50 ${x0 + sd * (W + 12) * bc} -28 L ${x0 + sd * (W - 6) * bc} -26 Z`, C.vest, 2.2)}
                <circle cx={x0 + sd * (W + 2) * bc} cy={-40} r={1.6} fill="#CBD5E1" />
                <circle cx={x0 + sd * (W - 8) * bc} cy={-42} r={1.6} fill="#CBD5E1" />
              </g>
            ))}
          </g>
        );
      case 'duty_belt':
      case 'belt':
        return (
          <g key={ly}>
            <rect x={x0 - hipW * bc - 1} y={44} width={(hipW * 2 + 2) * bc} height={10} rx={2} fill={C.belt ?? '#151619'} stroke={INK()} strokeWidth={lw(2)} />
            <rect x={x0 - 5} y={45} width={10} height={8} rx={1.5} fill={ly === 'duty_belt' ? C.badge : '#8A8F96'} stroke={INK()} strokeWidth={lw(1.2)} />
          </g>
        );
      case 'harness_re4':
        return (
          <g key={ly}>
            <path d={`M ${x0 - (W - 6) * bc} -42 Q ${x0 - 6} -10 ${x0 + (W - 4) * bc} 14 M ${x0 + (W - 6) * bc} -42 Q ${x0 + 8} -10 ${x0 - (W - 4) * bc} 14`} stroke={C.strap} strokeWidth={6} fill="none" />
            <path d={`M ${x0 - (W - 6) * bc} -42 Q ${x0 - 6} -10 ${x0 + (W - 4) * bc} 14 M ${x0 + (W - 6) * bc} -42 Q ${x0 + 8} -10 ${x0 - (W - 4) * bc} 14`} stroke={INK()} strokeWidth={lw(0.9)} fill="none" opacity={0.5} />
            {/* olive knife sheath on his LEFT chest strap (screen-right) */}
            <g transform={`translate(${x0 + W * 0.34 * bc} -22) rotate(-28)`}>
              <rect x={-4} y={-14} width={9} height={30} rx={3} fill={C.sheath} stroke={INK()} strokeWidth={lw(1.6)} />
              <rect x={-3} y={-20} width={7} height={8} rx={2} fill="#2A2622" stroke={INK()} strokeWidth={lw(1.2)} />
            </g>
          </g>
        );
      case 'suspenders':
      case 'harness_black':
        return (
          <g key={ly}>
            {[-1, 1].map((sd) => (
              <path key={sd} d={`M ${x0 + sd * (W - 10) * bc} -44 L ${x0 + sd * (W - 12) * bc} 46`} stroke={C.strap} strokeWidth={7} />
            ))}
            {[-1, 1].map((sd) => S(`M ${x0 + sd * (W - 20) * bc} -10 h ${sd * 14} v 16 h ${-sd * 14} Z`, C.strapS ?? C.strap, 1.6, { key: `p${sd}` } as React.SVGProps<SVGPathElement>))}
            <path d={`M ${x0 - (W - 12) * bc} -16 L ${x0 + (W - 12) * bc} -16`} stroke={C.strap} strokeWidth={5} />
          </g>
        );
      case 'tac_vest':
        return (
          <g key={ly}>
            {S(`M ${x0 - W * 0.88 * bc} -40 Q ${x0} -32 ${x0 + W * 0.88 * bc} -40 L ${x0 + W * 0.86 * bc} 40 L ${x0 - W * 0.86 * bc} 40 Z`, C.vest, 2.4)}
            {[-2, -1, 0, 1].map((k) => (
              <rect key={k} x={x0 + k * 12 * bc + 1} y={6} width={10 * bc} height={22} rx={2} fill={C.vestS} stroke={INK()} strokeWidth={lw(1.4)} />
            ))}
          </g>
        );
      case 'jacket_shearling':
      case 'bomber_fur':
      case 'bike_jacket':
      case 'grace_jacket': {
        const hem = ly === 'bomber_fur' ? 44 : ly === 'bike_jacket' ? 36 : 52;
        const col = C.jacket;
        return (
          <g key={ly}>
            {ly === 'grace_jacket' && S(`M ${x0 - 16} -50 Q ${x0} -36 ${x0 + 16} -50 Q ${x0 + 22} -40 ${x0 + 12} -30 Q ${x0} -26 ${x0 - 12} -30 Q ${x0 - 22} -40 ${x0 - 16} -50 Z`, C.hoodie, 2)}
            {panel(-1, 9, hem, col)}
            {panel(1, 9, hem, col)}
            <path d={`M ${x0 - (W - 2) * bc} -20 Q ${x0 - W * 0.55 * bc} 0 ${x0 - W * 0.7 * bc} ${hem - 6} M ${x0 + (W - 2) * bc} -20 Q ${x0 + W * 0.55 * bc} 0 ${x0 + W * 0.7 * bc} ${hem - 6}`} stroke={C.jacketS} strokeWidth={2} fill="none" opacity={0.7} />
            {(ly === 'jacket_shearling' || ly === 'bomber_fur') && (
              <path
                d={`M ${x0 - (W - 2) * bc} -46 Q ${x0 - 20} -62 ${x0} -52 Q ${x0 + 20} -62 ${x0 + (W - 2) * bc} -46 Q ${x0 + W * 0.7 * bc} -34 ${x0 + 14} -20 Q ${x0 + 10} -34 ${x0} -38 Q ${x0 - 10} -34 ${x0 - 14} -20 Q ${x0 - W * 0.7 * bc} -34 ${x0 - (W - 2) * bc} -46 Z`}
                fill={C.fur}
                stroke={INK()}
                strokeWidth={lw(2.2)}
                strokeDasharray="0"
              />
            )}
            {(ly === 'jacket_shearling' || ly === 'bomber_fur') && <path d={`M ${x0 - W * 0.6 * bc} -44 q 4 4 8 0 q 4 4 8 0 M ${x0 + W * 0.2 * bc} -44 q 4 4 8 0 q 4 4 8 0`} stroke={C.furS} strokeWidth={1.4} fill="none" />}
            {ly === 'bike_jacket' && S(`M ${x0 - 12} -44 L ${x0 - 4} -24 L ${x0 - 16} -26 Z M ${x0 + 12} -44 L ${x0 + 4} -24 L ${x0 + 16} -26 Z`, C.jacketS, 1.6)}
            {ly === 'grace_jacket' && <path d={`M ${x0 + 10} -36 L ${x0 + 8} 40 M ${x0 - 10} -36 L ${x0 - 8} 40`} stroke="#3A3C40" strokeWidth={2} />}
          </g>
        );
      }
      case 'jacket_re6':
        return (
          <g key={ly}>
            {S(torsoPath, C.jacket, 2.6)}
            <path d={`M ${x0 + 2} -44 L ${x0 + 2} 54`} stroke="#3A3C42" strokeWidth={2} />
            {[-1, 1].map((sd) => S(`M ${x0 + sd * 6} -14 h ${sd * 18 * bc} v 14 h ${-sd * 18 * bc} Z`, C.jacketS, 1.6, { key: `pk${sd}` } as React.SVGProps<SVGPathElement>))}
            {[-1, 1].map((sd) => S(`M ${x0 + sd * (W - 14) * bc} -46 L ${x0 + sd * (W + 2) * bc} -44 L ${x0 + sd * (W + 1) * bc} -38 L ${x0 + sd * (W - 14) * bc} -40 Z`, C.jacketS, 1.4, { key: `ep${sd}` } as React.SVGProps<SVGPathElement>))}
            {S(`M ${x0 - 14} -52 L ${x0 - 2} -34 L ${x0 - 18} -38 Z M ${x0 + 14} -52 L ${x0 + 2} -34 L ${x0 + 18} -38 Z`, C.jacket, 1.8)}
            {S(`M ${x0 - 8} -50 L ${x0} -40 L ${x0 + 8} -50 Z`, C.shirt, 1.4)}
          </g>
        );
      case 'coat_fur':
      case 'trench':
      case 'long_coat':
      case 'suit':
      case 'blazer': {
        const col = C.coat ?? C.suit ?? C.blazer;
        const sh = C.coatS ?? C.suitS ?? C.blazerS;
        const open = ly === 'suit' || ly === 'blazer' || ly === 'long_coat';
        return (
          <g key={ly}>
            {open ? (
              <>
                {panel(-1, ly === 'long_coat' ? 12 : 6, 56, col)}
                {panel(1, ly === 'long_coat' ? 12 : 6, 56, col)}
                {S(`M ${x0 - 13} -48 L ${x0 - 2} -12 L ${x0 - 20} -22 Z M ${x0 + 13} -48 L ${x0 + 2} -12 L ${x0 + 20} -22 Z`, sh, 1.8)}
              </>
            ) : (
              <>
                {S(torsoPath, col, 2.6)}
                {[-1, 1].map((sd) => [0, 1, 2].map((k) => <circle key={`${sd}${k}`} cx={x0 + sd * 9} cy={-14 + k * 16} r={2.2} fill={sh} stroke={INK()} strokeWidth={lw(1)} />))}
                <path d={`M ${x0 - 4} -40 L ${x0 + 12} 54`} stroke={sh} strokeWidth={2} />
              </>
            )}
            {ly === 'trench' && <rect x={x0 - waistW * bc - 2} y={18} width={(waistW * 2 + 4) * bc} height={9} rx={2} fill={C.belt} stroke={INK()} strokeWidth={lw(1.8)} />}
            {ly === 'trench' && S(`M ${x0 - (W - 2) * bc} -44 L ${x0 - 16} -62 L ${x0 - 6} -40 Z M ${x0 + (W - 2) * bc} -44 L ${x0 + 16} -62 L ${x0 + 6} -40 Z`, col, 2)}
            {ly === 'coat_fur' && (
              <path
                d={`M ${x0 - (W + 2) * bc} -44 Q ${x0 - 24} -64 ${x0} -54 Q ${x0 + 24} -64 ${x0 + (W + 2) * bc} -44 Q ${x0 + W * 0.8 * bc} -28 ${x0 + 16} -26 Q ${x0} -36 ${x0 - 16} -26 Q ${x0 - W * 0.8 * bc} -28 ${x0 - (W + 2) * bc} -44 Z`}
                fill={C.fur}
                stroke={INK()}
                strokeWidth={lw(2.4)}
              />
            )}
            {ly === 'coat_fur' && <path d={`M ${x0 - W * 0.7 * bc} -46 l 3 -4 l 3 4 l 3 -4 l 3 4 M ${x0 + W * 0.3 * bc} -46 l 3 -4 l 3 4 l 3 -4 l 3 4`} stroke="#2E2E30" strokeWidth={1.3} fill="none" />}
            {ly === 'blazer' && <circle cx={x0 + 14} cy={-24} r={2.6} fill={C.pin} stroke={INK()} strokeWidth={lw(1)} />}
          </g>
        );
      }
      case 'tie':
        return <g key={ly}>{S(`M ${x0 - 3.5} -40 L ${x0 + 3.5} -40 L ${x0 + 5} 6 L ${x0} 14 L ${x0 - 5} 6 Z`, C.tie, 1.6)}</g>;
      case 'scarf':
        return (
          <g key={ly}>
            {S(`M ${x0 - 18} -50 Q ${x0} -38 ${x0 + 18} -50 Q ${x0 + 20} -36 ${x0 + 6} -30 L ${x0 + 10} -8 L ${x0 + 2} -6 L ${x0} -28 Q ${x0 - 16} -32 ${x0 - 18} -50 Z`, C.scarf, 2)}
            <path d={`M ${x0 - 12} -44 q 3 3 6 0 q 3 3 6 0 q 3 3 6 0`} stroke="#E8B0A0" strokeWidth={1.2} fill="none" />
          </g>
        );
      case 'plaid_vest':
        return (
          <g key={ly}>
            {S(`M ${x0 - (W - 3) * bc} -40 L ${x0 - 4} -20 L ${x0 + 4} -20 L ${x0 + (W - 3) * bc} -40 L ${x0 + hipW * bc} 50 L ${x0 - hipW * bc} 50 Z`, 'url(#cwi_plaid_blue)', 2.2)}
            {[0, 1, 2].map((k) => <circle key={k} cx={x0} cy={-10 + k * 16} r={1.8} fill="#E8ECF4" stroke={INK()} strokeWidth={lw(0.8)} />)}
          </g>
        );
      case 'bowtie':
        return <g key={ly}>{S(`M ${x0} -40 L ${x0 - 9} -45 L ${x0 - 9} -35 Z M ${x0} -40 L ${x0 + 9} -45 L ${x0 + 9} -35 Z`, C.bow, 1.6)}</g>;
      case 'dress_ruched':
        return (
          <g key={ly}>
            {/* bare shoulders above the neckline */}
            {S(`M ${rShX} -42 Q ${x0} -50 ${lShX} -42 L ${lShX - 2} -24 Q ${x0} -18 ${rShX + 2} -24 Z`, sk, 2.2)}
            <path d={`M ${x0 - 10} -36 Q ${x0} -28 ${x0 + 10} -36`} stroke={skS} strokeWidth={1.4} fill="none" />
            {S(`M ${rShX + 2} -24 Q ${x0} -16 ${lShX - 2} -24 Q ${lShX} 10 ${waistW * bc + x0} 24 Q ${hipW * bc + x0 + 2} 40 ${hipW * bc + x0} 56 L ${-hipW * bc + x0} 56 Q ${-hipW * bc + x0 - 2} 40 ${-waistW * bc + x0} 24 Q ${rShX} 10 ${rShX + 2} -24 Z`, C.dress, 2.4)}
            <path d={`M ${x0 - 16} -6 Q ${x0} 0 ${x0 + 16} -10 M ${x0 - 18} 12 Q ${x0} 18 ${x0 + 18} 8 M ${x0 - 18} 30 Q ${x0} 36 ${x0 + 18} 26`} stroke={C.dressS} strokeWidth={2.2} fill="none" />
          </g>
        );
      case 'choker':
        return <rect key={ly} x={x0 - 8} y={-56} width={16} height={4.5} rx={2} fill={C.choker} />;
      case 'sweater_dress':
        return (
          <g key={ly}>
            {[0, 1, 2, 3, 4, 5].map((k) => <path key={k} d={`M ${x0 - 14 + k * 6} -36 L ${x0 - 15 + k * 6} 50`} stroke={C.dressS} strokeWidth={1.2} opacity={0.6} />)}
          </g>
        );
      case 'ada_harness':
        return (
          <g key={ly}>
            <path d={`M ${x0 - (W - 6) * bc} -40 L ${x0 + 6} -12 L ${x0 + (W - 4) * bc} -22 M ${x0 + 6} -12 L ${x0 + 4} 30`} stroke={C.strap} strokeWidth={5} fill="none" />
            <rect x={x0 - hipW * bc} y={38} width={hipW * 2 * bc} height={7} rx={2} fill={C.strap} />
          </g>
        );
      case 'robe':
        return (
          <g key={ly}>
            {S(torsoPath, C.robe, 2.6)}
            <path d={`M ${x0 - 10} -46 L ${x0 - 6} 56 M ${x0 + 10} -46 L ${x0 + 6} 56`} stroke={C.trim} strokeWidth={4} />
            <path d={`M ${x0 - 10} -46 L ${x0 - 6} 56 M ${x0 + 10} -46 L ${x0 + 6} 56`} stroke="#6A6660" strokeWidth={1.2} strokeDasharray="3 4" />
            <rect x={x0 - 12} y={30} width={24} height={8} fill={C.robeS} stroke={C.trim} strokeWidth={1.4} />
          </g>
        );
      case 'pendant_gold':
        return (
          <g key={ly}>
            <path d={`M ${x0 - 8} -44 Q ${x0} -26 ${x0 + 8} -44`} stroke={C.gold} strokeWidth={1.4} fill="none" />
            {S(`M ${x0} -30 L ${x0 + 5} -22 L ${x0} -14 L ${x0 - 5} -22 Z`, C.gold, 1.4)}
          </g>
        );
      case 'wound_r':
        return (
          <g key={ly}>
            <path d={`M ${x0 - W * 0.62 * bc} 6 Q ${x0 - W * 0.2 * bc} 2 ${x0 - W * 0.18 * bc} 22 Q ${x0 - W * 0.4 * bc} 44 ${x0 - W * 0.7 * bc} 34 Z`} fill={C.blood} opacity={0.85} />
            <path d={`M ${x0 - W * 0.5 * bc} 14 q 4 4 2 10`} stroke="#4A0A0A" strokeWidth={1.4} fill="none" />
          </g>
        );
      default:
        return null;
    }
  };

  // ── hem layers drawn over the legs (skirts, long coats, robes) ──
  const hemTo = L.coatTo ?? L.skirt?.to;
  const hemFill = L.skirt?.fill ?? (C.coat ?? C.robe ?? C.jacket ?? lk.top);
  const hemShade = C.coatS ?? C.robeS ?? lk.topS;
  const flare = L.skirt ? L.skirt.flare ?? 4 : 14;
  const swayX = p.sway ?? 0;
  const hemEl = hemTo ? (
    <g transform={`skewX(${skew})`}>
      <path
        d={`M ${x0 - hipW * bc - 2} 46 L ${x0 + hipW * bc + 2} 46 L ${x0 + (hipW + flare) * bc + swayX * 0.5} ${hemTo} Q ${x0} ${hemTo + 6} ${x0 - (hipW + flare) * bc + swayX * 0.5} ${hemTo} Z`}
        fill={hemFill}
        stroke={INK()}
        strokeWidth={lw(2.6)}
        strokeLinejoin="round"
      />
      {L.coatTo && <path d={`M ${x0 + 3} 50 L ${x0 + 4 + swayX * 0.3} ${hemTo}`} stroke={hemShade} strokeWidth={2.2} />}
      {L.coatTo && lk.layers.includes('robe') && <path d={`M ${x0 - 6} 50 L ${x0 - 8} ${hemTo} M ${x0 + 6} 50 L ${x0 + 8} ${hemTo}`} stroke={C.trim} strokeWidth={4} />}
      {L.coatTo && <path d={`M ${x0 - hipW * bc} 70 Q ${x0 - hipW * bc - 4} ${hemTo * 0.7} ${x0 - (hipW + flare - 4) * bc} ${hemTo - 6}`} stroke={hemShade} strokeWidth={2.2} fill="none" opacity={0.8} />}
    </g>
  ) : null;

  // ── head ──
  const headK = animHeadK;
  const ys = hx * 13;
  const ps = hy * 6;
  const span = (kid ? 14 : 13.5) * Math.cos(hx * 0.72);
  const lEx = ys - span + hx * 1.5; // screen-left eye = his RIGHT eye
  const rEx = ys + span + hx * 1.5;
  const eyeY = -73 + ps;
  const activeShape: FaceShape | undefined = p.faceShape ?? (lk.id === 'leon' && !kid ? (isAnime ? 'anime_sharp' : 'leon_v12') : lk.id === 'ada' ? 'ada_v3' : undefined);
  const shapeCwMap: Record<FaceShape, number> = {
    oval: 27, square: 28, diamond: 27, round: 30,
    re2_rookie: 26, re4_canon: 27, anime_sharp: 26.5, re6_agent: 27.5, requiem_vet: 28,
    leon_v12: 25, ada_v3: 24.5,
  };
  const shapeJwMap: Record<FaceShape, number> = {
    oval: 21, square: 25.5, diamond: 19, round: 28,
    re2_rookie: 20.5, re4_canon: 22.5, anime_sharp: 19.5, re6_agent: 24, requiem_vet: 25,
    leon_v12: 20.8, ada_v3: 15.5,
  };
  const shapeChinMap: Record<FaceShape, number> = {
    oval: -43.5, square: -44, diamond: -42.5, round: -45,
    re2_rookie: -43.5, re4_canon: -43.5, anime_sharp: -42.5, re6_agent: -44, requiem_vet: -43.5,
    leon_v12: -43.5, ada_v3: -42.5,
  };
  const cw = activeShape ? shapeCwMap[activeShape] : (kid ? lk.cheek + 3 : lk.cheek);
  const jw = activeShape ? shapeJwMap[activeShape] : (kid ? lk.jaw + 2 : lk.jaw);
  const chin = activeShape ? shapeChinMap[activeShape] : (kid ? -46 : lk.chin);
  // skull dome → cheekbone swell → tapered jaw → rounded chin (plus canon/custom faceShape variants)
  const soft = lk.female || kid;
  const jx = jw * (soft ? 0.95 : 1.12); // jaw corner: men broad and defined, women/kids softer
  const cb = soft ? 11 : 16; // chin breadth: broad and rounded, never a point
  const facePath = (() => {
    switch (activeShape) {
      case 'leon_v12':
        // Masculine chiseled Leon: lean temples, angular gonial jaw corner, strong firm chin
        return `M ${-26.2 + ys * 0.35} -90 C ${-27.0 + ys * 0.3} -118 ${27.0 + ys * 0.3} -118 ${26.2 + ys * 0.35} -90 `
          + `L ${25.4 + ys * 0.44} -70 L ${24.0 + ys * 0.56} -56 Q ${22.5 + ys * 0.68} -50 ${14.2 + ys * 0.84} -45 L ${8.6 + ys * 0.92} ${chin + 0.3} L ${ys} ${chin} `
          + `L ${-8.6 + ys * 0.92} ${chin + 0.3} L ${-14.2 + ys * 0.84} -45 Q ${-22.5 + ys * 0.68} -50 ${-24.0 + ys * 0.56} -56 L ${-25.4 + ys * 0.44} -70 Z`;
      case 'ada_v3':
        // Ada canon default (sleek V3 high-cheekbone feminine V-jaw)
        return `M ${-cw + ys * 0.35} -90 C ${-cw - 0.8 + ys * 0.3} -118 ${cw + 0.8 + ys * 0.3} -118 ${cw + ys * 0.35} -90 `
          + `Q ${26.8 + ys * 0.44} -76 ${22.5 + ys * 0.52} -65.5 L ${15.2 + ys * 0.68} -55 L ${7.2 + ys * 0.86} -45 Q ${3.5 + ys * 0.94} ${chin + 0.6} ${ys} ${chin} `
          + `Q ${-3.5 + ys * 0.94} ${chin + 0.6} ${-7.2 + ys * 0.86} -45 L ${-15.2 + ys * 0.68} -55 L ${-22.5 + ys * 0.52} -65.5 Q ${-26.8 + ys * 0.44} -76 ${-cw + ys * 0.35} -90 Z`;
      case 'oval':
        return `M ${-cw + ys * 0.35} -90 C ${-cw - 1.5 + ys * 0.3} -120 ${cw + 1.5 + ys * 0.3} -120 ${cw + ys * 0.35} -90 `
          + `C ${cw + 1 + ys * 0.45} -73 ${22 + ys * 0.72} ${chin + 1} ${ys} ${chin} `
          + `C ${-22 + ys * 0.72} ${chin + 1} ${-cw - 1 + ys * 0.45} -73 ${-cw + ys * 0.35} -90 Z`;
      case 'square':
        return `M ${-cw + ys * 0.35} -90 C ${-cw - 1 + ys * 0.3} -119 ${cw + 1 + ys * 0.3} -119 ${cw + ys * 0.35} -90 `
          + `L ${28 + ys * 0.48} -70 L ${25.5 + ys * 0.62} -56 L ${12 + ys * 0.85} ${chin + 0.6} L ${ys} ${chin} `
          + `L ${-12 + ys * 0.85} ${chin + 0.6} L ${-25.5 + ys * 0.62} -56 L ${-28 + ys * 0.48} -70 Z`;
      case 'diamond':
        return `M ${-cw + ys * 0.35} -90 C ${-cw + ys * 0.3} -118 ${cw + ys * 0.3} -118 ${cw + ys * 0.35} -90 `
          + `Q ${30.5 + ys * 0.45} -76 ${29 + ys * 0.5} -70 L ${18.5 + ys * 0.68} -55.5 Q ${6.5 + ys * 0.86} ${chin + 1.2} ${ys} ${chin} `
          + `Q ${-6.5 + ys * 0.86} ${chin + 1.2} ${-18.5 + ys * 0.68} -55.5 L ${-29 + ys * 0.5} -70 Q ${-30.5 + ys * 0.45} -76 ${-cw + ys * 0.35} -90 Z`;
      case 'round':
        return `M ${-cw + ys * 0.35} -90 C ${-cw - 3 + ys * 0.3} -118 ${cw + 3 + ys * 0.3} -118 ${cw + ys * 0.35} -90 `
          + `C ${33.5 + ys * 0.44} -76 ${32.5 + ys * 0.52} -62 ${26.5 + ys * 0.65} -53 C ${20.5 + ys * 0.78} -47 ${13 + ys * 0.9} ${chin + 0.5} ${ys} ${chin} `
          + `C ${-13 + ys * 0.9} ${chin + 0.5} ${-20.5 + ys * 0.78} -47 ${-26.5 + ys * 0.65} -53 C ${-32.5 + ys * 0.52} -62 ${-33.5 + ys * 0.44} -76 ${-cw + ys * 0.35} -90 Z`;
      case 're2_rookie':
        // V1 · Youthful RE2R: lean smooth cheek curve, soft jaw transition, slim rounded chin
        return `M ${-cw + ys * 0.35} -90 C ${-cw - 1 + ys * 0.3} -119 ${cw + 1 + ys * 0.3} -119 ${cw + ys * 0.35} -90 `
          + `C ${26.5 + ys * 0.45} -74 ${22 + ys * 0.6} -58 ${14 + ys * 0.78} -48 Q ${7 + ys * 0.92} ${chin + 0.6} ${ys} ${chin} `
          + `Q ${-7 + ys * 0.92} ${chin + 0.6} ${-14 + ys * 0.78} -48 C ${-22 + ys * 0.6} -58 ${-26.5 + ys * 0.45} -74 ${-cw + ys * 0.35} -90 Z`;
      case 're4_canon':
        // V2 · Canon RE4R: high cheekbone plane + crisp gonial corner + balanced compact chin
        return `M ${-cw + ys * 0.35} -90 C ${-cw - 1 + ys * 0.3} -119 ${cw + 1 + ys * 0.3} -119 ${cw + ys * 0.35} -90 `
          + `L ${28 + ys * 0.44} -72 Q ${24.5 + ys * 0.58} -59 ${23.5 + ys * 0.64} -55 L ${12.5 + ys * 0.84} -46 Q ${7 + ys * 0.92} ${chin + 0.5} ${ys} ${chin} `
          + `Q ${-7 + ys * 0.92} ${chin + 0.5} ${-12.5 + ys * 0.84} -46 L ${-23.5 + ys * 0.64} -55 Q ${-24.5 + ys * 0.58} -59 ${-28 + ys * 0.44} -72 Z`;
      case 'anime_sharp':
        // V3 · Sharp V-Jaw: wide high cheek plane tapering diagonally into a sculpted V-chin
        return `M ${-cw + ys * 0.35} -90 C ${-cw - 1 + ys * 0.3} -118 ${cw + 1 + ys * 0.3} -118 ${cw + ys * 0.35} -90 `
          + `Q ${29.5 + ys * 0.44} -76 ${25 + ys * 0.52} -66 L ${17 + ys * 0.68} -55.5 L ${8 + ys * 0.86} -45 Q ${4 + ys * 0.94} ${chin + 0.6} ${ys} ${chin} `
          + `Q ${-4 + ys * 0.94} ${chin + 0.6} ${-8 + ys * 0.86} -45 L ${-17 + ys * 0.68} -55.5 L ${-25 + ys * 0.52} -66 Q ${-29.5 + ys * 0.44} -76 ${-cw + ys * 0.35} -90 Z`;
      case 're6_agent':
        // V4 · Mature RE6 Field Agent: straighter lean temples, firmer defined jaw angle, decisive squared chin
        return `M ${-cw + ys * 0.35} -90 C ${-cw - 1 + ys * 0.3} -119 ${cw + 1 + ys * 0.3} -119 ${cw + ys * 0.35} -90 `
          + `L ${28 + ys * 0.46} -71 L ${26.5 + ys * 0.58} -56.5 Q ${25.5 + ys * 0.66} -51.5 ${15 + ys * 0.82} -45 L ${9.5 + ys * 0.92} ${chin + 0.4} L ${ys} ${chin} `
          + `L ${-9.5 + ys * 0.92} ${chin + 0.4} L ${-15 + ys * 0.82} -45 Q ${-25.5 + ys * 0.66} -51.5 ${-26.5 + ys * 0.58} -56.5 L ${-28 + ys * 0.46} -71 Z`;
      case 'requiem_vet':
        // V5 · Weathered Veteran (Requiem): stronger broad mandible + squared heroic chin
        return `M ${-cw + ys * 0.35} -90 C ${-cw - 1 + ys * 0.3} -119 ${cw + 1 + ys * 0.3} -119 ${cw + ys * 0.35} -90 `
          + `L ${29 + ys * 0.46} -70 L ${28 + ys * 0.6} -54.5 Q ${26 + ys * 0.68} -48.5 ${16.5 + ys * 0.82} -44.5 L ${11.5 + ys * 0.92} ${chin + 0.3} L ${ys} ${chin} `
          + `L ${-11.5 + ys * 0.92} ${chin + 0.3} L ${-16.5 + ys * 0.82} -44.5 Q ${-26 + ys * 0.68} -48.5 ${-28 + ys * 0.6} -54.5 L ${-29 + ys * 0.46} -70 Z`;
      default:
        return `M ${-cw + ys * 0.35} -90 C ${-cw - 2 + ys * 0.3} -120 ${cw + 2 + ys * 0.3} -120 ${cw + ys * 0.35} -90 \nC ${cw + 1.5 + ys * 0.4} -79 ${cw + 0.5 + ys * 0.45} -68 ${jx + ys * 0.6} -57 C ${jx * (soft ? 0.82 : 0.95) + ys * 0.7} -47 ${cb + ys * 0.9} ${chin + 0.5} ${ys} ${chin} \nC ${-cb + ys * 0.9} ${chin + 0.5} ${-jx * (soft ? 0.82 : 0.95) + ys * 0.7} -47 ${-jx + ys * 0.6} -57 C ${-cw - 0.5 + ys * 0.45} -68 ${-cw - 1.5 + ys * 0.4} -79 ${-cw + ys * 0.35} -90 Z`;
    }
  })();
  const hg = `${uid}_face`;
  const hairC = lk.hairC;
  const browC = lk.hair === 'bald' || lk.hair === 'none' ? lk.facialC ?? '#3A2E28' : hairC === '#D6D3CE' ? '#9C9890' : hairC;
  const fringeTip = -64; // how far the long lock falls on his RIGHT (screen-left) side

  const hairBack = () => {
    switch (lk.hair) {
      case 'curtain':
      case 'curtain_classic':
      case 'curtain_kid':
        return <path d={`M ${-cw - 2 + ys * 0.25} -84 C ${-cw - 8 + ys * 0.2} -128 ${cw + 8 + ys * 0.2} -128 ${cw + 2 + ys * 0.25} -84 L ${cw + ys * 0.2} -64 L ${-cw + ys * 0.2} -64 Z`} fill={hairC} stroke={INK()} strokeWidth={lw(2.4)} />;
      case 'curtain_long':
        return <path d={`M ${-cw - 3 + ys * 0.25} -84 C ${-cw - 9 + ys * 0.2} -130 ${cw + 9 + ys * 0.2} -130 ${cw + 3 + ys * 0.25} -84 L ${cw + 4 + ys * 0.2} -52 Q ${cw - 2} -46 ${cw - 6} -56 L ${-cw + 6} -56 Q ${-cw + 2} -46 ${-cw - 4 + ys * 0.2} -52 Z`} fill={hairC} stroke={INK()} strokeWidth={lw(2.4)} />;
      case 'ponytail': {
        const sw = Math.sin(f / 10) * 3;
        return (
          <g>
            <path d={`M ${-cw - 1 + ys * 0.25} -84 C ${-cw - 6 + ys * 0.2} -126 ${cw + 6 + ys * 0.2} -126 ${cw + 1 + ys * 0.25} -84 Z`} fill={hairC} stroke={INK()} strokeWidth={lw(2.4)} />
            <path d={`M ${12 - ys * 0.4} -116 Q ${38 - ys * 0.5 + sw} -104 ${34 - ys * 0.5 + sw} -64 Q ${30 + sw} -40 ${24 + sw} -30 Q ${20 - ys * 0.4} -60 ${4 - ys * 0.4} -108 Z`} fill={hairC} stroke={INK()} strokeWidth={lw(2.4)} />
          </g>
        );
      }
      case 'bob':
      case 'bob_blonde':
        return <path d={`M ${-cw - 4 + ys * 0.25} -84 C ${-cw - 10 + ys * 0.2} -128 ${cw + 10 + ys * 0.2} -128 ${cw + 4 + ys * 0.25} -84 L ${cw + 6 + ys * 0.2} -50 Q ${cw} -44 ${cw - 6} -50 L ${-cw + 6} -50 Q ${-cw} -44 ${-cw - 6 + ys * 0.2} -50 Z`} fill={hairC} stroke={INK()} strokeWidth={lw(2.4)} />;
      case 'wavy':
        return (
          <path
            d={`M ${-cw - 4 + ys * 0.25} -84 C ${-cw - 12 + ys * 0.2} -130 ${cw + 12 + ys * 0.2} -130 ${cw + 4 + ys * 0.25} -84 Q ${cw + 12} -64 ${cw + 6} -50 Q ${cw + 14} -38 ${cw + 6} -26 Q ${cw - 4} -30 ${cw - 6} -40 L ${-cw + 6} -40 Q ${-cw + 4} -30 ${-cw - 6} -26 Q ${-cw - 14} -38 ${-cw - 6} -50 Q ${-cw - 12} -64 ${-cw - 4 + ys * 0.25} -84 Z`}
            fill={hairC}
            stroke={INK()}
            strokeWidth={lw(2.4)}
          />
        );
      case 'pulled_back':
        return <path d={`M ${-cw - 1 + ys * 0.25} -86 C ${-cw - 5 + ys * 0.2} -126 ${cw + 5 + ys * 0.2} -126 ${cw + 1 + ys * 0.25} -86 Q ${cw + 4} -70 ${cw - 2} -62 L ${-cw + 2} -62 Q ${-cw - 4} -70 ${-cw - 1 + ys * 0.25} -86 Z`} fill={hairC} stroke={INK()} strokeWidth={lw(2.4)} />;
      default:
        return null;
    }
  };

  const hairFront = () => {
    const part = 4 + ys * 0.5;
    const ring = (y: number) => <path d={`M ${-cw * 0.55 + ys * 0.4} ${y} Q ${ys * 0.4} ${y - 6} ${cw * 0.55 + ys * 0.4} ${y}`} stroke="rgba(255,255,255,0.12)" strokeWidth={2} fill="none" strokeLinecap="round" />; // faint sheen only: charLight supplies the highlight
    switch (lk.hair) {
      case 'curtain':
      case 'curtain_long':
      case 'curtain_kid': {
        const long = lk.hair === 'curtain_long';
        const kidH = lk.hair === 'curtain_kid';
        const tip = kidH ? -80 : long ? fringeTip + 4 : fringeTip;
        if (isAnime) {
          return (
            <g>
              {/* Crisp layered spiky anime crown + multi-strand feathered curtain bangs */}
              <path d={`M ${-cw - 1 + ys * 0.35} -86 C ${-cw - 3 + ys * 0.3} -124 ${cw + 3 + ys * 0.3} -124 ${cw + 1 + ys * 0.35} -86 L ${cw + 4 + ys * 0.3} -76 L ${cw - 2 + ys * 0.4} -96 L ${part + 6} -106 L ${part} -112 L ${part - 6} -105 L ${-cw + 3 + ys * 0.4} -96 L ${-cw - 4 + ys * 0.3} -76 Z`} fill={hairC} stroke={INK()} strokeWidth={lw(2.1)} strokeLinejoin="round" />
              {/* Primary right-eye sweep + sharp secondary feather strands */}
              <path d={`M ${part} -112 Q ${-9 + ys * 0.5} -105 ${-19 + ys * 0.45} -91 L ${-25 + ys * 0.4} ${tip + 1} L ${-16 + ys * 0.45} -80 L ${-13 + ys * 0.46} ${tip + 9} L ${-8 + ys * 0.5} -87 Q ${-1 + ys * 0.5} -97 ${part} -101 Z`} fill={hairC} stroke={INK()} strokeWidth={lw(2.0)} strokeLinejoin="round" />
              {/* Left-temple sharp double-spike sweep */}
              <path d={`M ${part} -112 Q ${14 + ys * 0.5} -104 ${22 + ys * 0.45} -92 L ${26 + ys * 0.4} ${long ? -70 : -77} L ${18 + ys * 0.45} -84 L ${15 + ys * 0.48} ${long ? -75 : -82} L ${11 + ys * 0.5} -92 Q ${7 + ys * 0.5} -99 ${part} -102 Z`} fill={hairC} stroke={INK()} strokeWidth={lw(2.0)} strokeLinejoin="round" />
              {/* Dark inner strand cel shadows */}
              <path d={`M ${part - 3} -104 L ${-18 + ys * 0.4} -76 M ${part + 3} -104 L ${20 + ys * 0.4} -82`} stroke="rgba(14,12,24,0.34)" strokeWidth={1.3} fill="none" />
              {lk.greyC && <path d={`M ${-cw + 2 + ys * 0.3} -96 L ${-cw + 2} -66 M ${cw - 2 + ys * 0.3} -96 L ${cw - 2} -66 M ${part + 7} -105 L ${22 + ys * 0.4} -83`} stroke={lk.greyC} strokeWidth={2.0} fill="none" strokeLinecap="round" />}
              {/* Segmented anime hair sheen halo */}
              <path d={`M ${-cw * 0.6 + ys * 0.4} -108 L ${-cw * 0.18 + ys * 0.4} -113 M ${-cw * 0.05 + ys * 0.4} -114 L ${cw * 0.25 + ys * 0.4} -113 M ${cw * 0.35 + ys * 0.4} -112 L ${cw * 0.62 + ys * 0.4} -107`} stroke="rgba(255,255,255,0.28)" strokeWidth={2.4} fill="none" strokeLinecap="round" />
            </g>
          );
        }
        return (
          <g>
            <path d={`M ${-cw + ys * 0.35} -88 C ${-cw - 1 + ys * 0.3} -120 ${cw + 1 + ys * 0.3} -120 ${cw + ys * 0.35} -88 Q ${cw - 6 + ys * 0.4} -104 ${part} -107 Q ${-cw + 6 + ys * 0.4} -104 ${-cw + ys * 0.35} -88 Z`} fill={hairC} stroke={INK()} strokeWidth={lw(2.2)} />
            {/* sharp swept lock over his RIGHT temple/eye (screen-left) */}
            <path d={`M ${part} -107 Q ${-8 + ys * 0.5} -104 ${-19 + ys * 0.45} -92 L ${-24 + ys * 0.4} ${tip + 2} Q ${-15 + ys * 0.45} -79 ${-8 + ys * 0.5} -86 Q ${-1 + ys * 0.5} -95 ${part} -99 Z`} fill={hairC} stroke={INK()} strokeWidth={lw(2.1)} />
            {/* shorter angular sweep to his left */}
            <path d={`M ${part} -107 Q ${14 + ys * 0.5} -103 ${23 + ys * 0.45} -92 L ${25 + ys * 0.4} ${long ? -71 : -78} Q ${19 + ys * 0.45} -88 ${13 + ys * 0.5} -92 Q ${8 + ys * 0.5} -98 ${part} -100 Z`} fill={hairC} stroke={INK()} strokeWidth={lw(2.1)} />
            <path d={`M ${part - 4} -102 Q ${-13 + ys * 0.45} -94 ${-19 + ys * 0.4} -78 M ${part + 4} -102 Q ${15 + ys * 0.45} -95 ${20 + ys * 0.4} -83`} stroke="rgba(0,0,0,0.28)" strokeWidth={1.3} fill="none" />
            {lk.greyC && <path d={`M ${-cw + 3 + ys * 0.3} -96 Q ${-cw + 1} -80 ${-cw + 4} -66 M ${cw - 3 + ys * 0.3} -96 Q ${cw - 1} -80 ${cw - 4} -66 M ${part + 8} -104 Q ${18 + ys * 0.45} -96 ${22 + ys * 0.4} -85`} stroke={lk.greyC} strokeWidth={2} fill="none" strokeLinecap="round" />}
            {ring(-110)}
          </g>
        );
      }
      case 'curtain_classic':
        return (
          <g>
            <path d={`M ${-cw + ys * 0.35} -86 C ${-cw - 2 + ys * 0.3} -124 ${cw + 2 + ys * 0.3} -124 ${cw + ys * 0.35} -86 L ${cw - 6 + ys * 0.4} -90 Q ${part + 6} -100 ${part} -96 Q ${part - 6} -100 ${-cw + 6 + ys * 0.4} -90 Z`} fill={hairC} stroke={INK()} strokeWidth={lw(2.2)} />
            {ring(-112)}
          </g>
        );
      case 'ponytail':
        return (
          <g>
            <path d={`M ${-cw + ys * 0.35} -86 C ${-cw - 2 + ys * 0.3} -124 ${cw + 2 + ys * 0.3} -124 ${cw + ys * 0.35} -86 Q ${cw - 8 + ys * 0.4} -102 ${ys * 0.5} -106 Q ${-cw + 8 + ys * 0.4} -102 ${-cw + ys * 0.35} -86 Z`} fill={hairC} stroke={INK()} strokeWidth={lw(2.2)} />
            <path d={`M ${-cw + 4 + ys * 0.4} -94 Q ${-cw + ys * 0.4} -80 ${-cw + 3 + ys * 0.4} -64 M ${cw - 4 + ys * 0.4} -94 Q ${cw + ys * 0.4} -80 ${cw - 3 + ys * 0.4} -66`} stroke={hairC} strokeWidth={4} fill="none" strokeLinecap="round" />
            {ring(-112)}
          </g>
        );
      case 'bob':
      case 'bob_blonde':
        return (
          <g>
            <path d={`M ${-cw - 2 + ys * 0.35} -82 C ${-cw - 4 + ys * 0.3} -126 ${cw + 4 + ys * 0.3} -126 ${cw + 2 + ys * 0.35} -82 Q ${cw - 4 + ys * 0.4} -100 ${8 + ys * 0.5} -104 Q ${-10 + ys * 0.45} -98 ${-cw + 2 + ys * 0.35} -76 Z`} fill={hairC} stroke={INK()} strokeWidth={lw(2.2)} />
            {ring(-112)}
          </g>
        );
      case 'wavy':
        return (
          <g>
            <path d={`M ${-cw + ys * 0.35} -84 C ${-cw - 4 + ys * 0.3} -126 ${cw + 4 + ys * 0.3} -126 ${cw + ys * 0.35} -84 Q ${cw - 6 + ys * 0.4} -100 ${2 + ys * 0.5} -106 Q ${-cw + 4 + ys * 0.4} -98 ${-cw + ys * 0.35} -84 Z`} fill={hairC} stroke={INK()} strokeWidth={lw(2.2)} />
            {ring(-112)}
          </g>
        );
      case 'pulled_back':
        return (
          <g>
            <path d={`M ${-cw + ys * 0.35} -90 C ${-cw - 2 + ys * 0.3} -124 ${cw + 2 + ys * 0.3} -124 ${cw + ys * 0.35} -90 Q ${ys * 0.5} -104 ${-cw + ys * 0.35} -90 Z`} fill={hairC} stroke={INK()} strokeWidth={lw(2.2)} />
            {ring(-114)}
          </g>
        );
      case 'cropped':
        return <path d={`M ${-cw + ys * 0.35} -92 C ${-cw - 1 + ys * 0.3} -122 ${cw + 1 + ys * 0.3} -122 ${cw + ys * 0.35} -92 Q ${ys * 0.5} -104 ${-cw + ys * 0.35} -92 Z`} fill={hairC} stroke={INK()} strokeWidth={lw(1.8)} />;
      case 'slick':
        return (
          <g>
            <path d={`M ${-cw + ys * 0.35} -92 C ${-cw - 2 + ys * 0.3} -126 ${cw + 2 + ys * 0.3} -126 ${cw + ys * 0.35} -92 Q ${ys * 0.5} -108 ${-cw + ys * 0.35} -92 Z`} fill={hairC} stroke={INK()} strokeWidth={lw(2)} />
            <path d={`M ${-10 + ys * 0.4} -110 Q ${4 + ys * 0.4} -120 ${18 + ys * 0.4} -112 M ${-14 + ys * 0.4} -104 Q ${2 + ys * 0.4} -114 ${20 + ys * 0.4} -104`} stroke="rgba(0,0,0,0.25)" strokeWidth={1.3} fill="none" />
          </g>
        );
      case 'swept':
        return (
          <g>
            <path d={`M ${-cw + ys * 0.35} -88 C ${-cw - 3 + ys * 0.3} -126 ${cw + 3 + ys * 0.3} -126 ${cw + ys * 0.35} -88 Q ${cw - 4 + ys * 0.4} -104 ${-6 + ys * 0.5} -108 Q ${-cw + 2 + ys * 0.4} -102 ${-cw + ys * 0.35} -88 Z`} fill={hairC} stroke={INK()} strokeWidth={lw(2.2)} />
            {lk.greyC && <path d={`M ${-6 + ys * 0.5} -112 Q ${10 + ys * 0.4} -118 ${22 + ys * 0.4} -106`} stroke={lk.greyC} strokeWidth={2} fill="none" />}
            {ring(-114)}
          </g>
        );
      default:
        return null;
    }
  };

  const facialEl = () => {
    if (lk.facial === 'none') return null;
    const fc = lk.facialC ?? '#3A2E28';
    if (lk.facial === 'stubble' || lk.facial === 'shadow') {
      return (
        <g opacity={lk.facial === 'shadow' ? 0.5 : 0.34}>
          <path d={`M ${-jw + ys * 0.6} -64 Q ${-jw + 2 + ys * 0.6} -48 ${ys} ${chin + 1} Q ${jw - 2 + ys * 0.6} -48 ${jw + ys * 0.6} -64 L ${jw - 4 + ys * 0.6} -60 Q ${ys * 0.9} -54 ${-jw + 4 + ys * 0.6} -60 Z`} fill={fc} />
          <path d={`M ${-8 + ys * 0.9} -57 Q ${ys * 0.9} -59 ${8 + ys * 0.9} -57`} stroke={fc} strokeWidth={3} fill="none" />
        </g>
      );
    }
    if (lk.facial === 'beard_long') {
      return (
        <g>
          <path d={`M ${-jw - 2 + ys * 0.6} -66 Q ${-jw - 4 + ys * 0.6} -40 ${-10 + ys * 0.8} -6 Q ${ys * 0.9} 12 ${10 + ys * 0.8} -6 Q ${jw + 4 + ys * 0.6} -40 ${jw + 2 + ys * 0.6} -66 L ${jw - 4 + ys * 0.6} -60 Q ${ys * 0.9} -50 ${-jw + 4 + ys * 0.6} -60 Z`} fill={fc} stroke={INK()} strokeWidth={lw(2.2)} />
          <path d={`M ${-6 + ys * 0.9} -40 L ${-4 + ys * 0.9} -12 M ${4 + ys * 0.9} -40 L ${3 + ys * 0.9} -14`} stroke="rgba(255,255,255,0.15)" strokeWidth={1.4} />
        </g>
      );
    }
    return (
      <path d={`M ${-jw + ys * 0.6} -64 Q ${-jw - 2 + ys * 0.6} -44 ${ys * 0.9} -30 Q ${jw + 2 + ys * 0.6} -44 ${jw + ys * 0.6} -64 L ${jw - 4 + ys * 0.6} -58 Q ${ys * 0.9} -50 ${-jw + 4 + ys * 0.6} -58 Z`} fill={fc} stroke={INK()} strokeWidth={lw(2)} />
    );
  };

  const hatBack = () =>
    lk.hat === 'hood' ? (
      <path d={`M ${-cw - 16 + ys * 0.2} -60 C ${-cw - 22} -150 ${cw + 22} -150 ${cw + 16 + ys * 0.2} -60 L ${cw + 22} -36 L ${-cw - 22} -36 Z`} fill={lk.hatC} stroke={INK()} strokeWidth={lw(2.6)} />
    ) : null;
  const hatFront = () => {
    switch (lk.hat) {
      case 'fedora':
        return (
          <g>
            <ellipse cx={ys * 0.4} cy={-104} rx={cw + 18} ry={8} fill={lk.hatC} stroke={INK()} strokeWidth={lw(2.4)} />
            <path d={`M ${-cw + 4 + ys * 0.4} -104 L ${-cw + 6 + ys * 0.4} -132 Q ${ys * 0.4} -124 ${cw - 6 + ys * 0.4} -132 L ${cw - 4 + ys * 0.4} -104 Z`} fill={lk.hatC} stroke={INK()} strokeWidth={lw(2.4)} />
            <rect x={-cw + 5 + ys * 0.4} y={-113} width={cw * 2 - 10} height={6} fill="#0E0F0E" />
          </g>
        );
      case 'beret':
        return (
          <path d={`M ${-cw - 8 + ys * 0.35} -96 Q ${-cw - 6 + ys * 0.3} -128 ${ys * 0.4} -126 Q ${cw + 6 + ys * 0.3} -124 ${cw + ys * 0.35} -106 Q ${ys * 0.4} -100 ${-cw - 8 + ys * 0.35} -96 Z`} fill={lk.hatC} stroke={INK()} strokeWidth={lw(2.4)} />
        );
      case 'hood':
        return (
          <g>
            <path d={`M ${-cw - 12 + ys * 0.3} -60 C ${-cw - 16 + ys * 0.3} -140 ${cw + 16 + ys * 0.3} -140 ${cw + 12 + ys * 0.3} -60 L ${cw + 4 + ys * 0.3} -64 C ${cw + 6 + ys * 0.3} -124 ${-cw - 6 + ys * 0.3} -124 ${-cw - 4 + ys * 0.3} -64 Z`} fill={lk.hatC} stroke={INK()} strokeWidth={lw(2.4)} />
            <path d={`M ${-cw - 8 + ys * 0.3} -64 C ${-cw - 10 + ys * 0.3} -132 ${cw + 10 + ys * 0.3} -132 ${cw + 8 + ys * 0.3} -64`} stroke={lk.c.trim ?? '#C9C6BE'} strokeWidth={2.4} fill="none" />
          </g>
        );
      case 'headband':
        return <path d={`M ${-cw + 1 + ys * 0.35} -98 Q ${ys * 0.45} -122 ${cw - 1 + ys * 0.35} -98`} stroke={lk.hatC} strokeWidth={5} fill="none" strokeLinecap="round" />;
      default:
        return null;
    }
  };

  const earY = -76 - ps * 0.45;
  const earSpan = activeShape === 'diamond' ? 30.5 : activeShape === 'round' ? 32.5 : activeShape === 'ada_v3' ? 26 : cw;
  const earL = { x: -earSpan - 1 + ys * 0.15, show: hx > -0.55 };
  const earR = { x: earSpan + 1 + ys * 0.15, show: hx < 0.55 };
  const mouthState = p.mouthState ?? 'stoic';

  const head = (
    <g transform={`translate(0,${bob * 0.6 - (kid ? 0 : 8)}) rotate(${lean} 0 52) rotate(${J.head} 0 -50) translate(0,-44) scale(${headK}) translate(0,44)`}>
      {hatBack()}
      {p.hairScale !== 0 && (
        <g transform={p.hairScale !== undefined && p.hairScale < 1 ? `translate(0, -108) scale(${p.hairScale}) translate(0, 108)` : undefined}>
          {hairBack()}
        </g>
      )}
      {/* neck + anime under-chin diagonal cel cast shadow */}
      <path d={`M ${-(isMasc ? 15 : 9) + ys * 0.2} -60 L ${(isMasc ? 15 : 9) + ys * 0.2} -60 L ${isMasc ? 16.5 : 10} -30 L ${-(isMasc ? 16.5 : 10)} -30 Z`} fill={isAnime ? sk : skS} stroke={INK()} strokeWidth={lw(2)} />
      {isAnime && (
        <path d={`M ${-(isMasc ? 15 : 9) + ys * 0.2} -60 L ${(isMasc ? 15 : 9) + ys * 0.2} -60 L ${(isMasc ? 15.5 : 9.5) + ys * 0.2} -44 Q ${ys * 0.3} -37 ${-(isMasc ? 14.5 : 9) + ys * 0.2} -45 Z`} fill={skS} opacity={0.85} />
      )}
      {p.veins && lk.id === 'leon' && <path d={`M ${-8 + ys * 0.2} -58 q -3 6 0 10 q 3 5 -1 9 M ${-4 + ys * 0.2} -56 q 2 5 -1 9`} stroke="#4A1E3A" strokeWidth={1.6} fill="none" opacity={0.8 + Math.sin(f / 5) * 0.2} />}
      {lk.layers.includes('choker') && <rect x={-9 + ys * 0.2} y={-54} width={19} height={4.5} rx={2} fill={lk.c.choker} />}
      {lk.neck === 'turtle' && <path d={`M ${-(isMasc ? 14 : 11) + ys * 0.2} -58 L ${(isMasc ? 14 : 11) + ys * 0.2} -58 L ${isMasc ? 15 : 12} -40 L ${-(isMasc ? 15 : 12)} -40 Z`} fill={lk.top} stroke={INK()} strokeWidth={lw(2)} />}
      {earL.show && <ellipse cx={earL.x + 1.5} cy={earY} rx={isAnime ? 3.4 : 4} ry={isAnime ? 7.2 : 7.5} fill={sk} stroke={INK()} strokeWidth={lw(2)} />}
      {earR.show && <ellipse cx={earR.x - 1.5} cy={earY} rx={isAnime ? 3.4 : 4} ry={isAnime ? 7.2 : 7.5} fill={sk} stroke={INK()} strokeWidth={lw(2)} />}
      <defs>
        <linearGradient id={hg} x1="0" y1="0" x2="1" y2="0.25">
          <stop offset="0%" stopColor={sk} />
          <stop offset="78%" stopColor={sk} />
          <stop offset="100%" stopColor={skS} />
        </linearGradient>
        {isAnime && <clipPath id={`${uid}_faceclip`}><path d={facePath} /></clipPath>}
      </defs>
      <path d={facePath} fill={isAnime ? sk : `url(#${hg})`} stroke={INK()} strokeWidth={lw(3)} strokeLinejoin="round" />
      {isAnime && (
        <g clipPath={`url(#${uid}_faceclip)`}>
          {/* crisp right-side anime facial cel shadow wedge */}
          <path d={`M ${cw * 0.6 + ys * 0.45} -122 L ${cw + 12 + ys * 0.4} -122 L ${cw + 12 + ys * 0.5} -40 L ${ys + 5} -40 Q ${cw * 0.72 + ys * 0.55} -60 ${cw * 0.66 + ys * 0.45} -92 Z`} fill={skS} opacity={0.3} />
        </g>
      )}
      {isAnime && <path d={facePath} fill="none" stroke={INK()} strokeWidth={lw(2.8)} strokeLinejoin="round" />}
      {/* cheek blush for women/kids only (adult male heroes stay chiseled with zygomatic cheek contour) */}
      {(lk.female || kid) && <ellipse cx={lEx - 4} cy={eyeY + 13} rx={6} ry={3.5} fill={isAnime ? 'rgba(235,90,105,0.2)' : 'rgba(235,100,100,0.16)'} />}
      {(lk.female || kid) && <ellipse cx={rEx + 4} cy={eyeY + 13} rx={6} ry={3.5} fill={isAnime ? 'rgba(235,90,105,0.2)' : 'rgba(235,100,100,0.16)'} />}
      {!lk.female && !kid && <path d={`M ${jw * 0.78 + ys * 0.6} -66 L ${jw * 0.85 + ys * 0.6} -57 Q ${jw * 0.55 + ys * 0.7} -51 ${jw * 0.35 + ys * 0.8} -49`} stroke={skS} strokeWidth={2.1} fill="none" opacity={0.34} />}
      {!lk.female && !kid && <path d={`M ${-jw * 0.78 + ys * 0.4} -66 L ${-jw * 0.82 + ys * 0.4} -57`} stroke={skS} strokeWidth={1.6} fill="none" opacity={0.22} />}
      {!kid && isAnime && (
        <>
          {/* crisp triangular cel cast shadow beside nose tip */}
          <path d={`M ${ys * 1.1 + 0.5} ${eyeY + 1} L ${ys * 1.18 + 3.6} ${eyeY + 11.2} L ${ys * 1.15 - 1.5} ${eyeY + 13.0} L ${ys * 1.12} ${eyeY + 10.5} Z`} fill={skS} opacity={0.85} />
          <path d={`M ${ys * 1.12} ${eyeY + 2} L ${ys * 1.18 + 3.2} ${eyeY + 11.2} L ${ys * 1.16} ${eyeY + 12.6}`} stroke={INK()} strokeWidth={lw(1.3)} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </>
      )}
      {!kid && !isAnime && (
        <>
          <path d={`M ${ys * 1.05 + 1.6} ${eyeY + 2} L ${ys * 1.18 + 3.2} ${eyeY + 11.5}`} stroke={skS} strokeWidth={2.4} fill="none" strokeLinecap="round" opacity={0.85} />
          <path d={`M ${ys * 1.18 + 3.2} ${eyeY + 12.2} L ${ys * 1.18} ${eyeY + 13.6} L ${ys * 1.18 - 3.2} ${eyeY + 12.2}`} stroke={INK()} strokeWidth={lw(1.5)} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </>
      )}
      {kid && <circle cx={ys * 1.1} cy={eyeY + 12} r={1.4} fill={skS} />}
      {lk.heavyBrow && <path d={`M ${lEx - 12} ${eyeY - 6} Q ${ys} ${eyeY - 10} ${rEx + 12} ${eyeY - 6}`} stroke={skS} strokeWidth={3} fill="none" opacity={0.6} />}
      {p.faceRender
        ? p.faceRender({ leftEyeX: lEx, rightEyeX: rEx, eyeY, mouthX: ys * 0.95, mouthY: -55.5 + ps * 0.8, scaleL: 1 - Math.max(0, hx) * 0.32, scaleR: 1 - Math.max(0, -hx) * 0.32, mouthScaleX: Math.cos(hx * 0.6), f })
        : (
          <>
      <Eyes
        lx={lEx}
        rx={rEx}
        y={eyeY}
        lsx={1 - Math.max(0, hx) * 0.32}
        rsx={1 - Math.max(0, -hx) * 0.32}
        gazeX={(p.gazeX ?? 0) + hx * 1.2}
        gazeY={p.gazeY ?? 0}
        iris={lk.iris}
        f={f + ((lk.id.length * 13) % 50)}
        brow={p.browState ?? 'neutral'}
        kid={kid}
        female={!!lk.female}
        heavyBrow={lk.heavyBrow}
        pupil={p.pupil}
        browC={browC}
        uid={uid}
      />
      <Mouth x={ys * 0.95} y={-52 + ps * 0.8} state={mouthState} f={f} sx={Math.cos(hx * 0.6)} lip={lk.lip} shade={skS} />
          </>
        )}
      {facialEl()}
      {p.hairScale !== 0 && (
        <g transform={p.hairScale !== undefined && p.hairScale < 1 ? `translate(0, -108) scale(${p.hairScale}) translate(0, 108)` : undefined}>
          {hairFront()}
        </g>
      )}
      {hatFront()}
    </g>
  );

  const dim = p.dim ?? 0;
  return (
    <g transform={`translate(${p.x},${p.y}) scale(${scale})`} style={dim > 0 ? { filter: `brightness(${1 - dim * 0.85})` } : undefined}>
      <CwiDefs />
      <SoftShadow y={222} rx={50 * (1 - Math.min(Math.abs(p.lift ?? 0), 70) / 160)} ry={12} opacity={0.5} />
      <g transform={`translate(0, ${-(p.lift ?? 0)}) rotate(${p.tilt ?? 0} 0 224)`}>
        <g transform={`translate(0, ${(kid ? kidDrop : 0) + groundShift})`}>
          {armEl(nearIsRight ? 'l' : 'r')}
          {legEl('r')}
          {legEl('l')}
          {hemEl}
          <g transform={`rotate(${lean} 0 52) translate(0,${breathe})`}>
            <defs>
              <linearGradient id={tg} x1="0" y1="0" x2="1" y2="0.4">
                <stop offset="0%" stopColor={lk.top} />
                <stop offset="62%" stopColor={lk.top} />
                <stop offset="100%" stopColor={lk.topS} />
              </linearGradient>
            </defs>
            <path d={torsoPath} fill={`url(#${tg})`} stroke={INK()} strokeWidth={lw(3)} strokeLinejoin="round" />
            {isAnime && (
              <>
                <path d={`M ${x0 + W * 0.42 * bc} -44 L ${lShX} -43 L ${waistW * bc + sx} 20 L ${hipW * bc + sx} 56 L ${x0 + W * 0.25 * bc} 56 Z`} fill={lk.topS} opacity={0.55} />
                <path d={`M ${x0 - 16} -24 Q ${x0 - 5} -16 ${x0 - 1} -24 M ${x0 + 16} -24 Q ${x0 + 5} -16 ${x0 + 1} -24`} stroke={INK()} strokeWidth={1.1} fill="none" opacity={0.45} />
              </>
            )}
            {/* chest planes + clavicles under thin tops */}
            {!kid && !lk.female && <path d={`M ${x0 - 18} -14 Q ${x0 - 6} -6 ${x0 - 1} -16 M ${x0 + 18} -14 Q ${x0 + 6} -6 ${x0 + 1} -16`} stroke={lk.topS} strokeWidth={1.8} fill="none" opacity={0.8} />}
            {lk.neck === 'crew' && <path d={`M ${x0 - (isMasc ? 14 : 11)} -46 Q ${x0} -36 ${x0 + (isMasc ? 14 : 11)} -46`} stroke={INK()} strokeWidth={lw(2)} fill={sk} />}
            {lk.neck === 'vneck' && <path d={`M ${x0 - (isMasc ? 14 : 11)} -46 L ${x0} -28 L ${x0 + (isMasc ? 14 : 11)} -46 Z`} fill={sk} stroke={INK()} strokeWidth={lw(2)} />}
            {lk.neck === 'collar' && <path d={`M ${x0 - (isMasc ? 15 : 12)} -48 L ${x0 - 2} -36 L ${x0 - (isMasc ? 17 : 14)} -38 Z M ${x0 + (isMasc ? 15 : 12)} -48 L ${x0 + 2} -36 L ${x0 + (isMasc ? 17 : 14)} -38 Z`} fill={lk.top} stroke={INK()} strokeWidth={lw(1.8)} />}
            {lk.layers.map(layer)}
            {/* rim light on the lit edge */}
          </g>
          {head}
          {armEl(nearIsRight ? 'r' : 'l')}
        </g>
      </g>
    </g>
  );
};

/** Feet line for a rig drawn at origin y with scale s (sheets & staging helpers). */
export const feetY = (y: number, s: number) => y + 222 * s;
export const originFor = (feet: number, s: number) => feet - 222 * s;

/** Canon face colours for the universal acting kit (cast_bible.md "Face styles"). Brow colour follows hair, deepened slightly on blonde males for clear bone structure. */
const LEON_BROW: Record<string, string> = { kid: '#6A5844', cadet: '#4E3D2D', rookie_1998: '#4A392A', rookie_1998_classic: '#4E3420', javier_2002: '#4A3624', agent_2004: '#5E4A32', agent_2004_classic: '#58442C', dso_2013: '#645036', veteran_2026: '#4A3A2C' };
export const faceStyleOf = (id: CwiId, stage?: string): FaceStyle => {
  switch (id) {
    case 'leon': return { iris: ['#4F7AA6', '#233D5E'], browColor: LEON_BROW[stage ?? 'rookie_1998'] ?? '#4A392A', lip: '#9E6E54', eyeW: stage === 'kid' ? 10 : 7.4, masculine: stage !== 'kid', browW: stage === 'kid' ? 3.2 : 4.6 };
    case 'claire': return { iris: ['#6E8FB0', '#3A5470'], browColor: '#6B3A26', lip: '#B4605A', eyeW: 7.5 };
    case 'ada': return { iris: ['#3E2A20', '#1A120E'], browColor: '#1C1A1F', lip: stage === 're4_2004' ? '#9E1B32' : '#A3161E', eyeW: 7.5 };
    case 'sherry': return { iris: ['#6D9BC6', '#3A6A9A'], browColor: '#C9A86A', lip: '#D08A84', eyeW: 10 };
    case 'marvin': return { iris: ['#3A2416', '#1E120A'], browColor: '#18120E', lip: '#C89A82', eyeW: 7.5, masculine: true };
    case 'mr_x': return { iris: ['#C9CDD0', '#8C9094'], browColor: '#5E6064', lip: '#6E7175', eyeW: 6.8, masculine: true };
    case 'krauser': return { iris: ['#7C8C99', '#4A5866'], browColor: '#8A7656', lip: '#B07A62', eyeW: 7.5, masculine: true };
    case 'ashley': return { iris: ['#6C93BC', '#3A6490'], browColor: '#C9A870', lip: '#C7756E', eyeW: 7.5 };
    case 'mendez': return { iris: ['#1A1412', '#000000'], browColor: '#3B3430', lip: '#C8A890', eyeW: 6.8, masculine: true };
    case 'saddler': return { iris: ['#4A3E3A', '#241C1A'], browColor: '#8E8A84', lip: '#C8B8AC', eyeW: 6.8, masculine: true };
    case 'benford': return { iris: ['#5E6A78', '#3A4450'], browColor: stage === 'recruiter_1998' ? '#58544E' : '#807C74', lip: '#C08A78', eyeW: 7.5, masculine: true };
    case 'grace': return { iris: ['#6B7B6A', '#3E4A3E'], browColor: '#9A7E54', lip: '#C07A70', eyeW: 7.5 };
  }
};
