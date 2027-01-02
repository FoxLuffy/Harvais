import type { EngineModId, MetaProgress, MetaUpgradeDef, PigmentType } from './types';

const STORAGE_KEY = 'harvais_meta_v1';
const ACTIVE_RUN_KEY = 'harvais_active_run_v1';

export const PIGMENT_CATALOG: Record<
  PigmentType,
  {
    name: string;
    color: string;
    glow: string;
    short: string;
    description: string;
    unlockCost: number;
  }
> = {
  crimson: {
    name: 'Crimson',
    color: '#ff3b5c',
    glow: '#ff7a92',
    short: 'Explosive Detonation',
    description: 'Coated foes erupt in a blast on next hit, damaging nearby enemies.',
    unlockCost: 0,
  },
  cobalt: {
    name: 'Cobalt',
    color: '#38bdf8',
    glow: '#93e2ff',
    short: 'Voltaic Arc',
    description: 'Triggers chain-lightning arcs to the 2 nearest enemies on impact.',
    unlockCost: 0,
  },
  amber: {
    name: 'Amber',
    color: '#fbbf24',
    glow: '#fde68a',
    short: 'Kinetic Surge',
    description: 'Hitting Amber-coated targets grants +28% speed, +1 bounce, and +4 Shield.',
    unlockCost: 0,
  },
  viridian: {
    name: 'Viridian',
    color: '#34d399',
    glow: '#86efac',
    short: 'Alchemical Shred',
    description: 'Strips enemy Armor, inflicts Corrosive Burn, and amplifies damage taken by +30%.',
    unlockCost: 110,
  },
  violet: {
    name: 'Violet',
    color: '#c084fc',
    glow: '#e9d5ff',
    short: 'Gravity Vortex',
    description: 'Triggering pulls nearby enemies violently inward for huge multi-hit chain slams.',
    unlockCost: 150,
  },
};

export const ENGINE_MOD_CATALOG: Record<
  EngineModId,
  {
    name: string;
    tagline: string;
    description: string;
    unlockCost: number;
    speedMult: number;
    massMult: number;
    bounceBonus: number;
    exhaustMult: number;
    knockbackMult: number;
  }
> = {
  siege_v2: {
    name: 'Siege-V2 Stock',
    tagline: 'Balanced Iron-Steed',
    description: 'Reliable rune-piston twin. Solid knockback and steady scorching exhaust.',
    unlockCost: 0,
    speedMult: 1.0,
    massMult: 1.0,
    bounceBonus: 0,
    exhaustMult: 1.0,
    knockbackMult: 1.0,
  },
  turbocharger: {
    name: 'Aether Turbocharger',
    tagline: 'High-RPM Ricochet',
    description: '+18% launch speed & +2 max bounces for Harv, slightly lighter chassis.',
    unlockCost: 90,
    speedMult: 1.18,
    massMult: 0.9,
    bounceBonus: 2,
    exhaustMult: 1.0,
    knockbackMult: 1.05,
  },
  ram_plow: {
    name: 'Battering Ram Plow',
    tagline: 'Colossus Knockback',
    description: '+35% mass & +45% knockback. Smashes enemies straight into walls.',
    unlockCost: 120,
    speedMult: 0.96,
    massMult: 1.35,
    bounceBonus: 0,
    exhaustMult: 0.9,
    knockbackMult: 1.45,
  },
  scorch_jet: {
    name: 'Dragon-Nostril Jet',
    tagline: 'Blazing Exhaust Wake',
    description: 'Exhaust trail is 40% wider, lasts longer, and deals +65% burn damage.',
    unlockCost: 150,
    speedMult: 1.06,
    massMult: 1.0,
    bounceBonus: 1,
    exhaustMult: 1.65,
    knockbackMult: 1.0,
  },
};

export const META_UPGRADES: MetaUpgradeDef[] = [
  {
    id: 'chassis_hp',
    name: 'Reinforced Chassis',
    category: 'forge',
    description: '+15 Max Party HP per rank.',
    maxLevel: 6,
    baseCost: 35,
    costStep: 25,
  },
  {
    id: 'piston_tuning',
    name: 'Rune-Piston Tuning',
    category: 'forge',
    description: '+10% Base Collision Damage for both heroes per rank.',
    maxLevel: 5,
    baseCost: 45,
    costStep: 35,
  },
  {
    id: 'pigment_potency',
    name: 'Pure Pigment Grinding',
    category: 'palette',
    description: '+15% Pigment Reaction & Shockwave damage per rank.',
    maxLevel: 5,
    baseCost: 45,
    costStep: 35,
  },
  {
    id: 'draught_flask',
    name: 'Squire’s Elixir Tank',
    category: 'forge',
    description: '+8% extra healing after clearing each encounter.',
    maxLevel: 4,
    baseCost: 40,
    costStep: 30,
  },
  {
    id: 'aether_magnet',
    name: 'Aether-Cog Magnet',
    category: 'palette',
    description: '+15% Aether-Cogs earned from enemies & bosses.',
    maxLevel: 4,
    baseCost: 50,
    costStep: 40,
  },
  {
    id: 'draft_reroll',
    name: 'Guild Master’s Seal',
    category: 'palette',
    description: '+1 Skill Draft Reroll per run (max 3).',
    maxLevel: 3,
    baseCost: 60,
    costStep: 50,
  },
];

export const ASCENSION_MODIFIERS: Array<{ level: number; title: string; effect: string }> = [
  { level: 0, title: 'Ascension 0 — Apprentice Ride', effect: 'Generous healing (45%), full power ceiling, unforgiving fun.' },
  { level: 1, title: 'Ascension 1 — Heavy Iron', effect: 'Enemies gain +15% Max HP.' },
  { level: 2, title: 'Ascension 2 — Sharpened Blades', effect: 'Enemy attacks deal +15% damage.' },
  { level: 3, title: 'Ascension 3 — Guild Tax', effect: 'Post-battle healing reduced to 32%.' },
  { level: 4, title: 'Ascension 4 — Elite Patrols', effect: 'More encounters feature Elite enemies with special affixes.' },
  { level: 5, title: 'Ascension 5 — Tight Schedule', effect: 'Par turn bonus window tightened by 1 turn.' },
  { level: 6, title: 'Ascension 6 — Plated Bastions', effect: 'Bosses and Elites start with bonus Rune-Armor.' },
  { level: 7, title: 'Ascension 7 — Overclocked Foes', effect: 'Enemies gain +35% total Max HP & +25% total damage.' },
  { level: 8, title: 'Ascension 8 — Scorched Rations', effect: 'Post-battle healing reduced to 22%.' },
  { level: 9, title: 'Ascension 9 — Sovereign Decree', effect: 'Bosses gain an extra add spawn / stronger phase shift.' },
  { level: 10, title: 'Ascension 10 — Iron Crown Grandmaster', effect: 'Enemies +55% HP, +40% DMG, Elites everywhere. Peak glory.' },
];

export function createDefaultMeta(): MetaProgress {
  return {
    cogs: 40, // small starter pouch so players can explore Forge & Palette right away
    totalRuns: 0,
    victories: 0,
    highestAscensionUnlocked: 0,
    selectedAscension: 0,
    upgrades: {},
    unlockedPigments: ['crimson', 'cobalt', 'amber'],
    selectedStartingPigment: 'crimson',
    unlockedEngineMods: ['siege_v2'],
    selectedEngineMod: 'siege_v2',
    unlockedRelics: [],
    muted: false,
    language: 'en',
    showStory: true,
    tutorialCompleted: false,
    trueVictories: 0,
    secretBossesDefeated: [],
    discoveredBiomes: ['turnpike'],
    hellUnlocked: false,
    hellAct4Unlocked: false,
    devilDefeated: false,
    selectedWorldMode: 'realm',
    achievements: [],
  };
}

export function loadMetaProgress(): MetaProgress {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createDefaultMeta();
    const parsed = JSON.parse(raw) as Partial<MetaProgress>;
    const def = createDefaultMeta();
    return {
      ...def,
      ...parsed,
      upgrades: { ...def.upgrades, ...(parsed.upgrades ?? {}) },
      unlockedPigments: Array.isArray(parsed.unlockedPigments) && parsed.unlockedPigments.length > 0
        ? parsed.unlockedPigments
        : def.unlockedPigments,
      unlockedEngineMods: Array.isArray(parsed.unlockedEngineMods) && parsed.unlockedEngineMods.length > 0
        ? parsed.unlockedEngineMods
        : def.unlockedEngineMods,
      unlockedRelics: Array.isArray(parsed.unlockedRelics) ? parsed.unlockedRelics : [],
      secretBossesDefeated: Array.isArray(parsed.secretBossesDefeated) ? parsed.secretBossesDefeated : [],
      discoveredBiomes:
        Array.isArray(parsed.discoveredBiomes) && parsed.discoveredBiomes.length > 0
          ? parsed.discoveredBiomes
          : ['turnpike'],
      achievements: Array.isArray(parsed.achievements) ? parsed.achievements : [],
      selectedWorldMode: parsed.selectedWorldMode === 'hell' && parsed.hellUnlocked ? 'hell' : 'realm',
    };
  } catch {
    return createDefaultMeta();
  }
}

export function saveMetaProgress(meta: MetaProgress): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(meta));
  } catch {
    // Ignore storage quota errors in restricted environments
  }
}

export function saveActiveRunSnapshot(snapshot: import('./types').SavedRunSnapshot): void {
  try {
    localStorage.setItem(ACTIVE_RUN_KEY, JSON.stringify(snapshot));
  } catch {
    // Ignore quota errors
  }
}

export function loadActiveRunSnapshot(): import('./types').SavedRunSnapshot | null {
  try {
    const raw = localStorage.getItem(ACTIVE_RUN_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as import('./types').SavedRunSnapshot;
    if (!parsed || parsed.version !== 1 || !parsed.run || !Array.isArray(parsed.heroes)) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function clearActiveRunSnapshot(): void {
  try {
    localStorage.removeItem(ACTIVE_RUN_KEY);
  } catch {
    // Ignore
  }
}

export function resetAllStoredProgress(): void {
  try {
    localStorage.removeItem(STORAGE_KEY);
    localStorage.removeItem(ACTIVE_RUN_KEY);
  } catch {
    // Ignore
  }
}

export function getUpgradeLevel(meta: MetaProgress, id: string): number {
  return meta.upgrades[id] ?? 0;
}

export function getUpgradeCost(def: MetaUpgradeDef, currentLevel: number): number {
  return def.baseCost + currentLevel * def.costStep;
}

export function getAscensionMultipliers(ascension: number) {
  let hpMult = 1.0;
  let dmgMult = 1.0;
  let healRatio = 0.45;
  let bonusArmor = 0;
  let parPenalty = 0;
  let extraElites = 0;
  let bossOverdrive = false;

  if (ascension >= 1) hpMult = 1.15;
  if (ascension >= 2) dmgMult = 1.15;
  if (ascension >= 3) healRatio = 0.32;
  if (ascension >= 4) extraElites = 1;
  if (ascension >= 5) parPenalty = 1;
  if (ascension >= 6) bonusArmor = 12;
  if (ascension >= 7) {
    hpMult = 1.35;
    dmgMult = 1.25;
  }
  if (ascension >= 8) healRatio = 0.22;
  if (ascension >= 9) bossOverdrive = true;
  if (ascension >= 10) {
    hpMult = 1.55;
    dmgMult = 1.4;
    extraElites = 2;
    bonusArmor = 22;
  }

  return { hpMult, dmgMult, healRatio, bonusArmor, parPenalty, extraElites, bossOverdrive };
}
