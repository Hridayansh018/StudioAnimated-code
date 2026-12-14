export const FPS = 30;

// God of War — Born in Lore Motion-Comic Moody Atmospheric Palette
export const C = {
  // Ink & Outlines
  ink: '#141110',
  inkSoft: '#2b211c',

  // Set 1: Sparta & Agoge (Crimson-Amber Dusk)
  spartaSkyTop: '#450a0a',
  spartaSkyMid: '#7f1d1d',
  spartaSkyHorizon: '#d97706',
  spartaStone: '#57534e',
  spartaStoneDark: '#292524',

  // Set 2: Burning Temple & Ash
  ashSkyTop: '#09090b',
  ashSkyHorizon: '#991b1b',
  ashEmber: '#f97316',

  // Set 3: Olympus Apocalypse
  olympusSkyTop: '#090d16',
  olympusSkyMid: '#1e1b4b',
  olympusSkyHorizon: '#4c1d95',
  olympusLightning: '#38bdf8',

  // Set 4: Midgard Forest & Cabin (Winter Dusk)
  skyTop: '#0f172a',
  skyMid: '#1e293b',
  skyHorizon: '#475569',
  skyWarmDusk: '#92400e',
  forestBg: '#162019',
  forestMid: '#1e2d22',
  forestFg: '#0f1711',
  barkDark: '#1c1410',
  barkMid: '#2e211b',
  mossGround: '#1a281d',
  mossShadow: '#0d150f',

  // Legacy River aliases for kit.tsx compatibility
  riverSkyTop: '#0c1424',
  riverSkyHorizon: '#334155',
  riverDeep: '#091522',
  riverMid: '#102a43',
  riverCrest: '#1e4e68',
  riverGlow: '#0d9488',
  riverRim: '#38bdf8',

  // Set 5: Helheim (Sickly Emerald-Teal Frost)
  helSkyTop: '#042f2e',
  helSkyHorizon: '#0d9488',
  helIce: '#134e4a',

  // Set 6: Asgard & Valhalla (Golden Dawn)
  valSkyTop: '#1e1b4b',
  valSkyHorizon: '#d97706',
  valGold: '#fbbf24',

  // Rim Lights & Atmosphere
  rimAmber: '#fbbf24',
  rimCrimson: '#ef4444',
  rimCyan: '#67e8f9',
  rimTeal: '#2dd4bf',
  sunBeam: 'rgba(251, 191, 36, 0.16)',
  mistHaze: 'rgba(148, 163, 184, 0.16)',

  // Kratos Palettes (Youth Olive vs Ghost of Sparta Ash-White)
  kratosOliveLight: '#dda578',
  kratosOliveBase: '#c68b59',
  kratosOliveShadow: '#8f5a34',
  kratosAshLight: '#f8fafc',
  kratosAshBase: '#e4e6e8',
  kratosAshShadow: '#94a3b8',
  kratosTattoo: '#9e1b1b',
  kratosCrimson: '#8b1e1e',
  kratosGold: '#d4af37',
  kratosFur: '#4a3525',
  kratosLeather: '#2b2118',

  // Legacy Woodcutter/Spirit aliases kept for compatibility
  wcSkinLight: '#f3cbb0',
  wcSkinBase: '#dba683',
  wcSkinShadow: '#b07654',
  wcSkinDeep: '#844e31',
  wcBlush: 'rgba(220, 90, 90, 0.24)',
  wcHairLight: '#5c4033',
  wcHairBase: '#33221a',
  wcHairShadow: '#1a100c',
  wcTunicBase: '#64748b',
  wcTunicShadow: '#334155',
  wcVestBase: '#452b1f',
  wcVestShadow: '#26160f',
  wcPantsBase: '#1e293b',
  wcPantsShadow: '#0f172a',
  wcBootBase: '#1c1512',
  spSkinLight: '#fff5f0',
  spSkinBase: '#f7dfd4',
  spSkinShadow: '#d8b0a4',
  spHairLight: '#67e8f9',
  spHairBase: '#0891b2',
  spHairShadow: '#164e63',
  spDressLight: '#ccfbf1',
  spDressBase: '#0f766e',
  spDressShadow: '#134e4a',
  spGold: '#fbbf24',

  // UI & Kinetic Captions
  cardBg: 'rgba(10, 15, 28, 0.86)',
  cardBorder: 'rgba(251, 191, 36, 0.35)',
  textLight: '#f8fafc',
  textAccent: '#fbbf24',
  textCyan: '#38bdf8',
};

export const T = (s: number) => Math.round(s * FPS);
export const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;
export const SPRING = { damping: 14, stiffness: 150, mass: 0.8 };
export const BOUNCE = { damping: 9, stiffness: 180, mass: 0.7 };
