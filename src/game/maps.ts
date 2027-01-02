import type { StageBlueprint } from './types';

export const STAGE_BLUEPRINTS: StageBlueprint[] = [
  // =====================================================
  // BIOME 1: THE COBBLESTONE TURNPIKE
  // =====================================================
  {
    biome: 'turnpike',
    biomeName: 'The Cobblestone Turnpike',
    stageIndex: 0,
    stageLabel: '1-1',
    title: 'Milepost Ambush',
    subtitle: 'Road-barricades & slick axle oil',
    isBoss: false,
    parTurns: 4,
    obstacles: [
      { id: 'tp1_b1', kind: 'bumper_rect', x: 155, y: 455, w: 92, h: 24, label: 'BARRICADE' },
      { id: 'tp1_b2', kind: 'bumper_rect', x: 385, y: 455, w: 92, h: 24, label: 'BARRICADE' },
      { id: 'tp1_oil1', kind: 'oil_slick', x: 270, y: 530, radius: 58 },
    ],
    spawns: [
      { archetype: 'highwayman', x: 165, y: 265 },
      { archetype: 'highwayman', x: 375, y: 265 },
      { archetype: 'steam_goblin', x: 270, y: 345 },
    ],
  },
  {
    biome: 'turnpike',
    biomeName: 'The Cobblestone Turnpike',
    stageIndex: 1,
    stageLabel: '1-2',
    title: 'Sapper’s Checkpoint',
    subtitle: 'Tight lanes & volatile goblins',
    isBoss: false,
    parTurns: 5,
    obstacles: [
      { id: 'tp2_b1', kind: 'bumper_rect', x: 270, y: 420, w: 132, h: 24 },
      { id: 'tp2_b2', kind: 'bumper_rect', x: 118, y: 545, w: 72, h: 24 },
      { id: 'tp2_b3', kind: 'bumper_rect', x: 422, y: 545, w: 72, h: 24 },
      { id: 'tp2_oil1', kind: 'oil_slick', x: 145, y: 350, radius: 52 },
      { id: 'tp2_oil2', kind: 'oil_slick', x: 395, y: 350, radius: 52 },
    ],
    spawns: [
      { archetype: 'highwayman', x: 270, y: 245, isElite: true },
      { archetype: 'steam_goblin', x: 130, y: 275 },
      { archetype: 'steam_goblin', x: 410, y: 275 },
      { archetype: 'highwayman', x: 270, y: 340 },
    ],
  },
  {
    biome: 'turnpike',
    biomeName: 'The Cobblestone Turnpike',
    stageIndex: 2,
    stageLabel: '1-BOSS',
    title: 'The Toll-Booth Juggernaut',
    subtitle: 'Exact change in blunt trauma',
    isBoss: true,
    parTurns: 7,
    obstacles: [
      { id: 'tpb_b1', kind: 'bumper_rect', x: 120, y: 485, w: 86, h: 26 },
      { id: 'tpb_b2', kind: 'bumper_rect', x: 420, y: 485, w: 86, h: 26 },
      { id: 'tpb_oil1', kind: 'oil_slick', x: 270, y: 500, radius: 66 },
    ],
    spawns: [
      { archetype: 'toll_juggernaut', x: 270, y: 275 },
      { archetype: 'steam_goblin', x: 125, y: 240 },
      { archetype: 'steam_goblin', x: 415, y: 240 },
    ],
  },

  // =====================================================
  // BIOME 2: THE RUNE-SLATE BAZAAR
  // =====================================================
  {
    biome: 'bazaar',
    biomeName: 'The Rune-Slate Bazaar',
    stageIndex: 3,
    stageLabel: '2-1',
    title: 'Prism Arcade',
    subtitle: 'Refracting crystal bumpers & warp stalls',
    isBoss: false,
    parTurns: 5,
    obstacles: [
      { id: 'bz1_p1', kind: 'prism_pillar', x: 175, y: 440, radius: 24 },
      { id: 'bz1_p2', kind: 'prism_pillar', x: 365, y: 440, radius: 24 },
      { id: 'bz1_tpA1', kind: 'teleporter', x: 96, y: 600, radius: 26, pairId: 'A', color: '#38bdf8' },
      { id: 'bz1_tpA2', kind: 'teleporter', x: 444, y: 235, radius: 26, pairId: 'A', color: '#38bdf8' },
    ],
    spawns: [
      { archetype: 'signal_mage', x: 165, y: 245 },
      { archetype: 'signal_mage', x: 345, y: 245 },
      { archetype: 'drone_hawk', x: 270, y: 345 },
      { archetype: 'drone_hawk', x: 120, y: 345 },
    ],
  },
  {
    biome: 'bazaar',
    biomeName: 'The Rune-Slate Bazaar',
    stageIndex: 4,
    stageLabel: '2-2',
    title: 'Encrypted Alleyway',
    subtitle: 'Twin warp-stalls & high-speed ricochets',
    isBoss: false,
    parTurns: 5,
    obstacles: [
      { id: 'bz2_p1', kind: 'prism_pillar', x: 270, y: 445, radius: 28 },
      { id: 'bz2_p2', kind: 'prism_pillar', x: 145, y: 350, radius: 20 },
      { id: 'bz2_p3', kind: 'prism_pillar', x: 395, y: 350, radius: 20 },
      { id: 'bz2_tpA1', kind: 'teleporter', x: 90, y: 560, radius: 25, pairId: 'A', color: '#38bdf8' },
      { id: 'bz2_tpA2', kind: 'teleporter', x: 450, y: 225, radius: 25, pairId: 'A', color: '#38bdf8' },
      { id: 'bz2_tpB1', kind: 'teleporter', x: 450, y: 560, radius: 25, pairId: 'B', color: '#f472b6' },
      { id: 'bz2_tpB2', kind: 'teleporter', x: 90, y: 225, radius: 25, pairId: 'B', color: '#f472b6' },
    ],
    spawns: [
      { archetype: 'signal_mage', x: 270, y: 230, isElite: true },
      { archetype: 'drone_hawk', x: 175, y: 270 },
      { archetype: 'drone_hawk', x: 365, y: 270 },
      { archetype: 'highwayman', x: 270, y: 345 },
    ],
  },
  {
    biome: 'bazaar',
    biomeName: 'The Rune-Slate Bazaar',
    stageIndex: 5,
    stageLabel: '2-BOSS',
    title: 'The Grand Algorithmancer',
    subtitle: 'Calculated violence & firewall drones',
    isBoss: true,
    parTurns: 8,
    obstacles: [
      { id: 'bzb_p1', kind: 'prism_pillar', x: 145, y: 465, radius: 24 },
      { id: 'bzb_p2', kind: 'prism_pillar', x: 395, y: 465, radius: 24 },
      { id: 'bzb_tpA1', kind: 'teleporter', x: 88, y: 610, radius: 25, pairId: 'A', color: '#38bdf8' },
      { id: 'bzb_tpA2', kind: 'teleporter', x: 452, y: 270, radius: 25, pairId: 'A', color: '#38bdf8' },
    ],
    spawns: [
      { archetype: 'algorithmancer', x: 270, y: 255 },
      { archetype: 'signal_mage', x: 135, y: 220 },
      { archetype: 'drone_hawk', x: 395, y: 340 },
    ],
  },

  // =====================================================
  // BIOME 3: THE CITADEL OF THE IRON CROWN
  // =====================================================
  {
    biome: 'citadel',
    biomeName: 'Citadel of the Iron Crown',
    stageIndex: 6,
    stageLabel: '3-1',
    title: 'The Laser-Moat Bridge',
    subtitle: 'Searing rune-moats & Royal Mecha-Guards',
    isBoss: false,
    parTurns: 5,
    obstacles: [
      { id: 'ct1_l1', kind: 'laser_moat', x: 112, y: 455, w: 148, h: 16, active: true, damage: 9 },
      { id: 'ct1_l2', kind: 'laser_moat', x: 428, y: 455, w: 148, h: 16, active: true, damage: 9 },
      {
        id: 'ct1_pend1',
        kind: 'pendulum',
        x: 270,
        y: 455,
        anchorX: 270,
        anchorY: 455,
        armLength: 74,
        angle: 0,
        angularSpeed: 1.7,
        radius: 17,
      },
    ],
    spawns: [
      { archetype: 'mecha_guard', x: 175, y: 265 },
      { archetype: 'mecha_guard', x: 365, y: 265 },
      { archetype: 'signal_mage', x: 270, y: 215, isElite: true },
    ],
  },
  {
    biome: 'citadel',
    biomeName: 'Citadel of the Iron Crown',
    stageIndex: 7,
    stageLabel: '3-2',
    title: 'Pendulum Foundry',
    subtitle: 'Swinging iron weights & armored vanguard',
    isBoss: false,
    parTurns: 6,
    obstacles: [
      { id: 'ct2_b1', kind: 'bumper_rect', x: 270, y: 505, w: 110, h: 22 },
      { id: 'ct2_l1', kind: 'laser_moat', x: 270, y: 370, w: 175, h: 14, active: true, damage: 10 },
      {
        id: 'ct2_pend1',
        kind: 'pendulum',
        x: 135,
        y: 430,
        anchorX: 135,
        anchorY: 430,
        armLength: 64,
        angle: 0.4,
        angularSpeed: 1.85,
        radius: 16,
      },
      {
        id: 'ct2_pend2',
        kind: 'pendulum',
        x: 405,
        y: 430,
        anchorX: 405,
        anchorY: 430,
        armLength: 64,
        angle: 3.5,
        angularSpeed: -1.85,
        radius: 16,
      },
    ],
    spawns: [
      { archetype: 'mecha_guard', x: 270, y: 245, isElite: true },
      { archetype: 'mecha_guard', x: 135, y: 260 },
      { archetype: 'drone_hawk', x: 405, y: 260 },
      { archetype: 'shield_node', x: 270, y: 185 },
    ],
  },
  {
    biome: 'citadel',
    biomeName: 'Citadel of the Iron Crown',
    stageIndex: 8,
    stageLabel: 'FINAL BOSS',
    title: 'The Sovereign Engine',
    subtitle: 'Multi-Phase Imperial Boiler Core',
    isBoss: true,
    parTurns: 10,
    obstacles: [
      { id: 'ctb_p1', kind: 'prism_pillar', x: 120, y: 520, radius: 22 },
      { id: 'ctb_p2', kind: 'prism_pillar', x: 420, y: 520, radius: 22 },
      { id: 'ctb_l1', kind: 'laser_moat', x: 270, y: 465, w: 145, h: 14, active: true, damage: 10 },
      {
        id: 'ctb_pend1',
        kind: 'pendulum',
        x: 270,
        y: 590,
        anchorX: 270,
        anchorY: 590,
        armLength: 78,
        angle: 1.1,
        angularSpeed: 1.55,
        radius: 16,
      },
    ],
    spawns: [
      { archetype: 'sovereign_engine', x: 270, y: 265 },
      { archetype: 'shield_node', x: 125, y: 240 },
      { archetype: 'shield_node', x: 415, y: 240 },
    ],
  },

  // =====================================================
  // BIOME 4 (NEW AREA): THE SUNKEN FOUNDRY (Indices 9..11)
  // =====================================================
  {
    biome: 'foundry',
    biomeName: 'The Sunken Foundry',
    stageIndex: 9,
    stageLabel: '2F-1',
    title: 'Slag-Channel Forge',
    subtitle: 'Molten laser trenches & Iron Boiler-Hounds',
    isBoss: false,
    parTurns: 5,
    obstacles: [
      { id: 'fn1_b1', kind: 'bumper_rect', x: 270, y: 460, w: 124, h: 24 },
      { id: 'fn1_l1', kind: 'laser_moat', x: 105, y: 390, w: 125, h: 15, active: true, damage: 9 },
      { id: 'fn1_l2', kind: 'laser_moat', x: 435, y: 390, w: 125, h: 15, active: true, damage: 9 },
      { id: 'fn1_oil1', kind: 'oil_slick', x: 270, y: 555, radius: 60 },
    ],
    spawns: [
      { archetype: 'magma_smith', x: 165, y: 255 },
      { archetype: 'magma_smith', x: 375, y: 255 },
      { archetype: 'boiler_hound', x: 270, y: 335 },
      { archetype: 'boiler_hound', x: 130, y: 330 },
    ],
  },
  {
    biome: 'foundry',
    biomeName: 'The Sunken Foundry',
    stageIndex: 10,
    stageLabel: '2F-2',
    title: 'Anvil Conveyor',
    subtitle: 'Swinging iron forge-hammers & slag smiths',
    isBoss: false,
    parTurns: 5,
    obstacles: [
      { id: 'fn2_b1', kind: 'bumper_rect', x: 130, y: 515, w: 86, h: 24 },
      { id: 'fn2_b2', kind: 'bumper_rect', x: 410, y: 515, w: 86, h: 24 },
      {
        id: 'fn2_p1',
        kind: 'pendulum',
        x: 270,
        y: 410,
        anchorX: 270,
        anchorY: 410,
        armLength: 74,
        angle: 0.2,
        angularSpeed: 1.8,
        radius: 17,
      },
      { id: 'fn2_oil1', kind: 'oil_slick', x: 270, y: 575, radius: 58 },
    ],
    spawns: [
      { archetype: 'magma_smith', x: 270, y: 235, isElite: true },
      { archetype: 'boiler_hound', x: 135, y: 265 },
      { archetype: 'boiler_hound', x: 405, y: 265 },
      { archetype: 'mecha_guard', x: 270, y: 330 },
    ],
  },
  {
    biome: 'foundry',
    biomeName: 'The Sunken Foundry',
    stageIndex: 11,
    stageLabel: '2F-BOSS',
    title: 'The Crucible Colossus',
    subtitle: 'Walking Blast-Furnace Tyrant',
    isBoss: true,
    parTurns: 8,
    obstacles: [
      { id: 'fnb_b1', kind: 'bumper_rect', x: 120, y: 480, w: 84, h: 24 },
      { id: 'fnb_b2', kind: 'bumper_rect', x: 420, y: 480, w: 84, h: 24 },
      { id: 'fnb_l1', kind: 'laser_moat', x: 270, y: 480, w: 120, h: 14, active: true, damage: 10 },
      { id: 'fnb_oil1', kind: 'oil_slick', x: 270, y: 570, radius: 64 },
    ],
    spawns: [
      { archetype: 'crucible_colossus', x: 270, y: 260 },
      { archetype: 'boiler_hound', x: 130, y: 230 },
      { archetype: 'magma_smith', x: 410, y: 235 },
    ],
  },

  // =====================================================
  // SECRET BIOME (ACT IV): THE ASTRAL SCRIPTORIUM (Indices 12..14)
  // =====================================================
  {
    biome: 'scriptorium',
    biomeName: 'The Astral Scriptorium',
    stageIndex: 12,
    stageLabel: 'IV-1',
    title: 'Margins of Eternity',
    subtitle: 'Star-parchment portals & Chrono-Sentinels',
    isBoss: false,
    parTurns: 6,
    obstacles: [
      { id: 'sc1_p1', kind: 'prism_pillar', x: 170, y: 455, radius: 24 },
      { id: 'sc1_p2', kind: 'prism_pillar', x: 370, y: 455, radius: 24 },
      { id: 'sc1_tpA1', kind: 'teleporter', x: 88, y: 590, radius: 25, pairId: 'A', color: '#c084fc' },
      { id: 'sc1_tpA2', kind: 'teleporter', x: 452, y: 235, radius: 25, pairId: 'A', color: '#c084fc' },
      { id: 'sc1_l1', kind: 'laser_moat', x: 270, y: 455, w: 112, h: 14, active: true, damage: 11 },
    ],
    spawns: [
      { archetype: 'arch_censor', x: 155, y: 250, isElite: true },
      { archetype: 'arch_censor', x: 385, y: 250 },
      { archetype: 'chrono_sentinel', x: 270, y: 330 },
    ],
  },
  {
    biome: 'scriptorium',
    biomeName: 'The Astral Scriptorium',
    stageIndex: 13,
    stageLabel: 'IV-2',
    title: 'Clockwork Redaction Hall',
    subtitle: 'Dual warp-stalls & astral censors',
    isBoss: false,
    parTurns: 6,
    obstacles: [
      { id: 'sc2_p1', kind: 'prism_pillar', x: 270, y: 440, radius: 28 },
      { id: 'sc2_tpA1', kind: 'teleporter', x: 92, y: 575, radius: 25, pairId: 'A', color: '#38bdf8' },
      { id: 'sc2_tpA2', kind: 'teleporter', x: 448, y: 225, radius: 25, pairId: 'A', color: '#38bdf8' },
      {
        id: 'sc2_pend1',
        kind: 'pendulum',
        x: 270,
        y: 550,
        anchorX: 270,
        anchorY: 550,
        armLength: 76,
        angle: 0,
        angularSpeed: 1.9,
        radius: 17,
      },
    ],
    spawns: [
      { archetype: 'chrono_sentinel', x: 155, y: 245, isElite: true },
      { archetype: 'chrono_sentinel', x: 385, y: 245 },
      { archetype: 'arch_censor', x: 270, y: 205 },
      { archetype: 'shield_node', x: 270, y: 325 },
    ],
  },
  {
    biome: 'scriptorium',
    biomeName: 'The Astral Scriptorium',
    stageIndex: 14,
    stageLabel: 'TRUE BOSS',
    title: 'The Eternal Archivist',
    subtitle: 'Architect of the Infinite Loop',
    isBoss: true,
    parTurns: 11,
    obstacles: [
      { id: 'scb_p1', kind: 'prism_pillar', x: 130, y: 495, radius: 24 },
      { id: 'scb_p2', kind: 'prism_pillar', x: 410, y: 495, radius: 24 },
      { id: 'scb_tpA1', kind: 'teleporter', x: 86, y: 615, radius: 24, pairId: 'A', color: '#e879f9' },
      { id: 'scb_tpA2', kind: 'teleporter', x: 454, y: 250, radius: 24, pairId: 'A', color: '#e879f9' },
      { id: 'scb_l1', kind: 'laser_moat', x: 270, y: 455, w: 148, h: 14, active: true, damage: 11 },
    ],
    spawns: [
      { archetype: 'eternal_archivist', x: 270, y: 255 },
      { archetype: 'arch_censor', x: 135, y: 220 },
      { archetype: 'chrono_sentinel', x: 405, y: 225 },
    ],
  },

  // =====================================================
  // SECRET RIFT MINI-BOSS LEVELS (Indices 15..17)
  // =====================================================
  {
    biome: 'turnpike',
    biomeName: 'Secret Rift: Haunted Byway',
    stageIndex: 15,
    stageLabel: '🌌 SECRET',
    title: 'Phantom Toll-Collector',
    subtitle: 'Hidden Boss • Guards a Chromatic Key & Legendary Spoils!',
    isBoss: true,
    parTurns: 7,
    obstacles: [
      { id: 'sr1_p1', kind: 'prism_pillar', x: 155, y: 470, radius: 22 },
      { id: 'sr1_p2', kind: 'prism_pillar', x: 385, y: 470, radius: 22 },
      { id: 'sr1_oil', kind: 'oil_slick', x: 270, y: 525, radius: 66 },
    ],
    spawns: [
      { archetype: 'phantom_collector', x: 270, y: 265 },
      { archetype: 'steam_goblin', x: 135, y: 240, isElite: true },
      { archetype: 'steam_goblin', x: 405, y: 240 },
    ],
  },
  {
    biome: 'bazaar',
    biomeName: 'Secret Rift: Corrupted Margin',
    stageIndex: 16,
    stageLabel: '🌌 SECRET',
    title: 'The Glitch-Scribe',
    subtitle: 'Hidden Boss • Guards a Chromatic Key & Legendary Spoils!',
    isBoss: true,
    parTurns: 7,
    obstacles: [
      { id: 'sr2_p1', kind: 'prism_pillar', x: 270, y: 460, radius: 26 },
      { id: 'sr2_tpA1', kind: 'teleporter', x: 92, y: 590, radius: 25, pairId: 'A', color: '#e879f9' },
      { id: 'sr2_tpA2', kind: 'teleporter', x: 448, y: 230, radius: 25, pairId: 'A', color: '#e879f9' },
    ],
    spawns: [
      { archetype: 'glitch_scribe', x: 270, y: 260 },
      { archetype: 'drone_hawk', x: 140, y: 245, isElite: true },
      { archetype: 'signal_mage', x: 400, y: 245 },
    ],
  },
  {
    biome: 'citadel',
    biomeName: 'Secret Rift: Golden Treasury',
    stageIndex: 17,
    stageLabel: '🌌 SECRET',
    title: 'The Gilded Automaton',
    subtitle: 'Hidden Boss • Guards a Chromatic Key & Legendary Spoils!',
    isBoss: true,
    parTurns: 8,
    obstacles: [
      { id: 'sr3_p1', kind: 'prism_pillar', x: 135, y: 495, radius: 22 },
      { id: 'sr3_p2', kind: 'prism_pillar', x: 405, y: 495, radius: 22 },
      {
        id: 'sr3_pend',
        kind: 'pendulum',
        x: 270,
        y: 465,
        anchorX: 270,
        anchorY: 465,
        armLength: 74,
        angle: 0.8,
        angularSpeed: 1.75,
        radius: 17,
      },
    ],
    spawns: [
      { archetype: 'gilded_automaton', x: 270, y: 260 },
      { archetype: 'shield_node', x: 130, y: 230 },
      { archetype: 'mecha_guard', x: 410, y: 235 },
    ],
  },
];

export function getStageIndexForBiomeVariant(
  biome: import('./types').BiomeId,
  variant: number
): number {
  const baseMap: Record<import('./types').BiomeId, number> = {
    turnpike: 0,
    bazaar: 3,
    citadel: 6,
    foundry: 9,
    scriptorium: 12,
  };
  return (baseMap[biome] ?? 0) + Math.max(0, Math.min(2, variant));
}

export function getSecretStageIndex(actIndex: number): number {
  return 15 + Math.max(0, Math.min(2, actIndex));
}

export function cloneStageBlueprint(stageIndex: number): StageBlueprint {
  const bp = STAGE_BLUEPRINTS[Math.min(stageIndex, STAGE_BLUEPRINTS.length - 1)];
  return {
    ...bp,
    obstacles: bp.obstacles.map((o) => ({ ...o })),
    spawns: bp.spawns.map((s) => ({ ...s })),
  };
}
