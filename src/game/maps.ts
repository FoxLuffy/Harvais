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
];

export function cloneStageBlueprint(stageIndex: number): StageBlueprint {
  const bp = STAGE_BLUEPRINTS[Math.min(stageIndex, STAGE_BLUEPRINTS.length - 1)];
  return {
    ...bp,
    obstacles: bp.obstacles.map((o) => ({ ...o })),
    spawns: bp.spawns.map((s) => ({ ...s })),
  };
}
