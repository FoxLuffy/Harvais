import type { AchievementDef } from './types';

export const ACHIEVEMENTS: AchievementDef[] = [
  // === STORY PROGRESSION ACHIEVEMENTS ===
  {
    id: 'ach_first_crown',
    category: 'story',
    icon: '👑',
    title: {
      en: 'Regicide on Two Wheels',
      nl: 'Koningsmoord op Twee Wielen',
    },
    hint: {
      en: 'Defeat The Sovereign Engine at the end of Act III.',
      nl: 'Versla De Soevereine Motor aan het einde van Akte III.',
    },
    unlocksRelicId: 'relic_sovereign_supercharger',
  },
  {
    id: 'ach_foundry_breaker',
    category: 'story',
    icon: '🌋',
    title: {
      en: 'Smelter Shutdown',
      nl: 'Hoogoven Stilgelegd',
    },
    hint: {
      en: 'Venture into The Sunken Foundry (Act II on Cycle II+) and defeat The Crucible Colossus.',
      nl: 'Betreed De Verzonken Gieterij (Akte II vanaf Cyclus II) en versla De Smeltkroes-Kolos.',
    },
    unlocksRelicId: 'relic_molten_treads',
  },
  {
    id: 'ach_secret_hunter',
    category: 'story',
    icon: '🌌',
    title: {
      en: 'Off the Parchment',
      nl: 'Buiten het Perkament',
    },
    hint: {
      en: 'After winning 1 run, spot and bounce through a hidden flickering Violet Side Door during exit selection and defeat its Secret Boss.',
      nl: 'Na 1 overwinning: ontdek en stuiter door een verborgen paarse Zijdeur tijdens de uitgangskeuze en versla de Geheime Baas.',
    },
    unlocksRelicId: 'relic_rift_stabilizer',
  },
  {
    id: 'ach_archivist_bane',
    category: 'story',
    icon: '📖',
    title: {
      en: 'Unwritten Destiny',
      nl: 'Onbeschreven Lot',
    },
    hint: {
      en: 'Beat 1 run to unlock hidden Secret Side Doors, claim a Chromatic Key inside one, then breach Secret Act IV after Act III and defeat The Eternal Archivist.',
      nl: 'Win 1 run om Geheime Zijdeuren vrij te spelen, pak daar een Chromatische Sleutel en versla De Eeuwige Archivaris in Geheime Akte IV.',
    },
    unlocksRelicId: 'relic_chronicle_bookmark',
  },
  {
    id: 'ach_hell_rider',
    category: 'story',
    icon: '🔥',
    title: {
      en: 'Highway to Hell Veteran',
      nl: 'Snelweg naar de Hel Veteraan',
    },
    hint: {
      en: 'Survive all 3 Acts of the Highway to Hell campaign and defeat The Infernal Siege-Engine to unlock Hell Act IV.',
      nl: 'Overleef alle 3 Aktes van de Snelweg naar de Hel en versla De Hellevaart-Belegeringsmotor om Hel Akte IV vrij te spelen.',
    },
    unlocksRelicId: 'relic_brimstone_carburetor',
  },
  {
    id: 'ach_devil_slayer',
    category: 'story',
    icon: '😈',
    title: {
      en: 'Outran the Devil',
      nl: 'De Duivel Te Snel Af',
    },
    hint: {
      en: 'Enter Hell Act IV (Throne of Brimstone) and defeat Lord Brimstone — The Devil — to unlock the True & Final Ending.',
      nl: 'Betreed Hel Akte IV (Troon van Zwavel) en versla Heer Zwavel — De Duivel — voor het Ware & Definitieve Einde.',
    },
    unlocksRelicId: 'relic_devils_pinkslip',
  },

  // === TRICK & SKILL TARGET ACHIEVEMENTS ===
  {
    id: 'ach_combo_10',
    category: 'trick',
    icon: '🎱',
    title: {
      en: 'Pinball Sovereign',
      nl: 'Flipper-Soeverein',
    },
    hint: {
      en: 'Reach a 10× Combo (or higher!) during a single launch turn.',
      nl: 'Behaal een 10× Combo (of hoger!) tijdens één enkele lanceerbeurt.',
    },
    unlocksRelicId: 'relic_domino_crown',
  },
  {
    id: 'ach_resonance_master',
    category: 'trick',
    icon: '⚡',
    title: {
      en: 'Twin-Engine Harmony',
      nl: 'Tweelingmotor-Harmonie',
    },
    hint: {
      en: 'Trigger at least 3 Resonance Combos (Harv ↔ Ais collisions) in a single battle.',
      nl: 'Activeer minstens 3 Resonantie-Combo’s (Harv ↔ Ais botsingen) in één enkel gevecht.',
    },
    unlocksRelicId: 'relic_harmonic_tuning_fork',
  },
  {
    id: 'ach_flawless_boss',
    category: 'trick',
    icon: '🛡',
    title: {
      en: 'Not a Scratch on the Paint',
      nl: 'Geen Krasje op de Lak',
    },
    hint: {
      en: 'Defeat any Boss or Secret Boss without losing any Party HP (Shield blocks still count as flawless!).',
      nl: 'Versla een Eindbaas of Geheime Baas zonder Team-HP te verliezen (Schild-blokkades tellen als foutloos!).',
    },
    unlocksRelicId: 'relic_untouchable_halo',
  },
  {
    id: 'ach_wall_slammer',
    category: 'trick',
    icon: '💥',
    title: {
      en: 'Cobblestone Anvil',
      nl: 'Kasseien-Aambeeld',
    },
    hint: {
      en: 'Finish off an enemy by slamming them into an arena wall (Wall Slam or Siege Wall-Breaker).',
      nl: 'Schakel een vijand uit door ze tegen een arenamuur te rammen (Muurklap of Muurbreker).',
    },
    unlocksRelicId: 'relic_anvil_walls',
  },
  {
    id: 'ach_chromatic_chain',
    category: 'trick',
    icon: '🎨',
    title: {
      en: 'Gallery of Chaos',
      nl: 'Galerij van Chaos',
    },
    hint: {
      en: 'Trigger 4 or more Volatile Pigment Reactions in a single turn.',
      nl: 'Activeer 4 of meer Vluchtige Pigmentreacties binnen één enkele beurt.',
    },
    unlocksRelicId: 'relic_prismatic_cauldron',
  },
  {
    id: 'ach_cog_baron',
    category: 'trick',
    icon: '⚙',
    title: {
      en: 'Guild Tycoon',
      nl: 'Gilde-Magnaat',
    },
    hint: {
      en: 'Accumulate 250 or more Aether-Cogs in your Forge pouch at once.',
      nl: 'Verzamel 250 of meer Ether-Tandwielen tegelijk in je Smidse-buidel.',
    },
    unlocksRelicId: 'relic_mint_press',
  },
];

export function getAchievementById(id: string): AchievementDef | undefined {
  return ACHIEVEMENTS.find((a) => a.id === id);
}
