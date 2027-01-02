import type { EngineModId, MetaProgress, PigmentType, SavedRunSnapshot } from './types';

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
    unlockCost: 140,
  },
  violet: {
    name: 'Violet',
    color: '#c084fc',
    glow: '#e9d5ff',
    short: 'Gravity Vortex',
    description: 'Triggering pulls nearby enemies violently inward for huge multi-hit chain slams.',
    unlockCost: 185,
  },
  obsidian: {
    name: 'Obsidian',
    color: '#94a3b8',
    glow: '#e2e8f0',
    short: 'Armor Shatter',
    description: 'Shatters 100% of enemy Armor and deals heavy crushing shock damage (+35% vs Bosses).',
    unlockCost: 230,
  },
};

export const CHARACTER_UNLOCK_COSTS = {
  lil: 420,
  pea: 550,
  endless: 380,
} as const;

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
    startResonanceCharge?: number;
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
    unlockCost: 120,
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
    unlockCost: 155,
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
    unlockCost: 190,
    speedMult: 1.06,
    massMult: 1.0,
    bounceBonus: 1,
    exhaustMult: 1.65,
    knockbackMult: 1.0,
  },
  resonance_dynamo: {
    name: 'Resonance Dynamo',
    tagline: 'Pre-Charged Alternator',
    description: 'Start every battle with 2/3 Resonance Charge already loaded!',
    unlockCost: 235,
    speedMult: 1.04,
    massMult: 1.0,
    bounceBonus: 1,
    exhaustMult: 1.1,
    knockbackMult: 1.0,
    startResonanceCharge: 2,
  },
};

export const ASCENSION_MODIFIERS: Array<{ level: number; title: string; effect: string }> = [
  { level: 0, title: 'Ascension 0 — Apprentice Ride', effect: 'Standard enemy power, zero free post-combat healing. Plan your Repair Pits!' },
  { level: 1, title: 'Ascension 1 — Heavy Iron', effect: 'Enemies gain +15% Max HP.' },
  { level: 2, title: 'Ascension 2 — Sharpened Blades', effect: 'Enemy attacks deal +15% damage.' },
  { level: 3, title: 'Ascension 3 — Guild Tax', effect: 'Shop prices increased by +20%.' },
  { level: 4, title: 'Ascension 4 — Elite Patrols', effect: 'More encounters feature Elite enemies with special affixes.' },
  { level: 5, title: 'Ascension 5 — Tight Schedule', effect: 'Par turn bonus window tightened by 1 turn.' },
  { level: 6, title: 'Ascension 6 — Plated Bastions', effect: 'Bosses and Elites start with bonus Rune-Armor.' },
  { level: 7, title: 'Ascension 7 — Overclocked Foes', effect: 'Enemies gain +35% total Max HP & +25% total damage.' },
  { level: 8, title: 'Ascension 8 — Scarce Rations', effect: 'Repair Pit healing reduced from 50% to 35%.' },
  { level: 9, title: 'Ascension 9 — Sovereign Decree', effect: 'Bosses gain an extra elite add spawn.' },
  { level: 10, title: 'Ascension 10 — Iron Crown Grandmaster', effect: 'Enemies +55% HP, +40% DMG, Elites everywhere. Peak glory.' },
];

export function createDefaultMeta(): MetaProgress {
  return {
    cogs: 40,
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
    tutorialSkipped: false,
    seenCharTutorials: [],
    unlockedHeroes: ['harv', 'ais'],
    selectedDuo: ['harv', 'ais'],
    peaUnlocked: false,
    peaEquipped: false,
    trueVictories: 0,
    secretBossesDefeated: [],
    discoveredBiomes: ['turnpike'],
    hellUnlocked: false,
    hellAct4Unlocked: false,
    devilDefeated: false,
    endlessUnlocked: false,
    bestEndlessAct: 0,
    bestEndlessEncounters: 0,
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
      upgrades: {},
      unlockedPigments:
        Array.isArray(parsed.unlockedPigments) && parsed.unlockedPigments.length > 0
          ? parsed.unlockedPigments
          : def.unlockedPigments,
      unlockedEngineMods:
        Array.isArray(parsed.unlockedEngineMods) && parsed.unlockedEngineMods.length > 0
          ? parsed.unlockedEngineMods
          : def.unlockedEngineMods,
      unlockedRelics: Array.isArray(parsed.unlockedRelics) ? parsed.unlockedRelics : [],
      secretBossesDefeated: Array.isArray(parsed.secretBossesDefeated) ? parsed.secretBossesDefeated : [],
      discoveredBiomes:
        Array.isArray(parsed.discoveredBiomes) && parsed.discoveredBiomes.length > 0
          ? parsed.discoveredBiomes
          : ['turnpike'],
      achievements: Array.isArray(parsed.achievements) ? parsed.achievements : [],
      seenCharTutorials: Array.isArray(parsed.seenCharTutorials) ? parsed.seenCharTutorials : [],
      unlockedHeroes:
        Array.isArray(parsed.unlockedHeroes) && parsed.unlockedHeroes.length >= 2
          ? parsed.unlockedHeroes
          : ['harv', 'ais'],
      selectedDuo:
        Array.isArray(parsed.selectedDuo) && parsed.selectedDuo.length === 2
          ? (parsed.selectedDuo as ['harv' | 'ais' | 'lil', 'harv' | 'ais' | 'lil'])
          : ['harv', 'ais'],
      peaUnlocked: Boolean(parsed.peaUnlocked),
      peaEquipped: Boolean(parsed.peaUnlocked && parsed.peaEquipped),
      tutorialSkipped: Boolean(parsed.tutorialSkipped),
      endlessUnlocked: Boolean(parsed.endlessUnlocked),
      bestEndlessAct: Number(parsed.bestEndlessAct ?? 0),
      bestEndlessEncounters: Number(parsed.bestEndlessEncounters ?? 0),
      selectedWorldMode:
        parsed.selectedWorldMode === 'hell' && parsed.hellUnlocked
          ? 'hell'
          : parsed.selectedWorldMode === 'endless' && parsed.endlessUnlocked
          ? 'endless'
          : 'realm',
    };
  } catch {
    return createDefaultMeta();
  }
}

export function saveMetaProgress(meta: MetaProgress): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(meta));
  } catch {
    // Ignore storage quota errors
  }
}

export function saveActiveRunSnapshot(snapshot: SavedRunSnapshot): void {
  try {
    localStorage.setItem(ACTIVE_RUN_KEY, JSON.stringify(snapshot));
  } catch {
    // Ignore quota errors
  }
}

export function loadActiveRunSnapshot(): SavedRunSnapshot | null {
  try {
    const raw = localStorage.getItem(ACTIVE_RUN_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as SavedRunSnapshot;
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

export function getAscensionMultipliers(ascension: number) {
  let hpMult = 1.0;
  let dmgMult = 1.0;
  const healRatio = 0; // Initial post-combat healing is 0! Heal via Repair Pits, Shops, Events & Relics.
  let restHealRatio = 0.5;
  let shopPriceMult = 1.0;
  let bonusArmor = 0;
  let parPenalty = 0;
  let extraElites = 0;
  let bossOverdrive = false;

  if (ascension >= 1) hpMult = 1.15;
  if (ascension >= 2) dmgMult = 1.15;
  if (ascension >= 3) shopPriceMult = 1.2;
  if (ascension >= 4) extraElites = 1;
  if (ascension >= 5) parPenalty = 1;
  if (ascension >= 6) bonusArmor = 12;
  if (ascension >= 7) {
    hpMult = 1.35;
    dmgMult = 1.25;
  }
  if (ascension >= 8) restHealRatio = 0.35;
  if (ascension >= 9) bossOverdrive = true;
  if (ascension >= 10) {
    hpMult = 1.55;
    dmgMult = 1.4;
    extraElites = 2;
    bonusArmor = 22;
  }

  return { hpMult, dmgMult, healRatio, restHealRatio, shopPriceMult, bonusArmor, parPenalty, extraElites, bossOverdrive };
}
