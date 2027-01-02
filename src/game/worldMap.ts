import { ARENA_BOUNDS } from '../engine/physics';
import type {
  ArenaObstacle,
  BiomeId,
  BonusCogOrb,
  ExitGate,
  MapNodeType,
  WorldMapAct,
  WorldMapNode,
  WorldMode,
} from './types';

export const NODE_META: Record<
  MapNodeType,
  { icon: string; color: string; labelEn: string; labelNl: string }
> = {
  combat: { icon: '⚔️', color: '#f59e0b', labelEn: 'SKIRMISH', labelNl: 'GEVECHT' },
  elite: { icon: '💀', color: '#ef4444', labelEn: 'ELITE FOE', labelNl: 'ELITE' },
  event: { icon: '❓', color: '#c084fc', labelEn: 'EVENT', labelNl: 'GEBEURTENIS' },
  shop: { icon: '🏪', color: '#facc15', labelEn: 'TINKER SHOP', labelNl: 'WINKEL' },
  rest: { icon: '⛺', color: '#34d399', labelEn: 'REPAIR PIT', labelNl: 'RUSTPLEK' },
  treasure: { icon: '💎', color: '#38bdf8', labelEn: 'AETHER VAULT', labelNl: 'SCHATKLUIS' },
  boss: { icon: '👑', color: '#fbbf24', labelEn: 'ACT BOSS', labelNl: 'EINDBAAS' },
  secret: { icon: '🌌', color: '#e879f9', labelEn: '???', labelNl: '???' },
};

function pick<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

const ENDLESS_BIOME_ROTATION: BiomeId[] = [
  'turnpike',
  'bazaar',
  'foundry',
  'citadel',
  'scriptorium',
  'hell_freeway',
  'hell_maze',
  'hell_furnace',
  'hell_throne',
];

export function chooseBiomeForAct(
  actIndex: number,
  victories: number,
  worldMode: WorldMode = 'realm'
): BiomeId {
  if (worldMode === 'endless') {
    return ENDLESS_BIOME_ROTATION[actIndex % ENDLESS_BIOME_ROTATION.length];
  }
  if (worldMode === 'hell') {
    if (actIndex === 0) return 'hell_freeway';
    if (actIndex === 1) return 'hell_maze';
    if (actIndex === 2) return 'hell_furnace';
    return 'hell_throne';
  }
  if (actIndex === 0) return 'turnpike';
  if (actIndex === 1) {
    if (victories === 1) return 'foundry';
    return Math.random() < 0.5 ? 'foundry' : 'bazaar';
  }
  if (actIndex === 2) return 'citadel';
  return 'scriptorium';
}

/**
 * Generates longer, richer branching World Maps:
 * - Acts I–III (and ALL Endless Mode Acts!): 8 full rows (Row 0 Start -> Rows 1..6 branching paths -> Row 7 Act Boss)!
 * - Act IV (Astral Scriptorium / Throne of Brimstone in Realm/Hell): 5 full rows -> Final Boss!
 */
export function generateActMap(
  actIndex: number,
  victories = 0,
  worldMode: WorldMode = 'realm'
): WorldMapAct {
  const biome = chooseBiomeForAct(actIndex, victories, worldMode);
  const pfx = `${worldMode === 'hell' ? 'h' : worldMode === 'endless' ? 'e' : 'a'}${actIndex}`;

  if (actIndex >= 3 && worldMode !== 'endless') {
    // LONGER 5-ROW ACT IV (Astral Scriptorium OR Throne of Brimstone)
    const nodes: WorldMapNode[] = [
      {
        id: `${pfx}_r0_0`,
        act: actIndex,
        row: 0,
        xRatio: 0.5,
        type: 'combat',
        nextIds: [`${pfx}_r1_0`, `${pfx}_r1_1`],
        visited: true,
        cleared: false,
        stageVariant: 0,
      },
      {
        id: `${pfx}_r1_0`,
        act: actIndex,
        row: 1,
        xRatio: 0.28,
        type: 'shop',
        nextIds: [`${pfx}_r2_0`, `${pfx}_r2_1`],
        visited: false,
        cleared: false,
        stageVariant: 1,
      },
      {
        id: `${pfx}_r1_1`,
        act: actIndex,
        row: 1,
        xRatio: 0.72,
        type: 'elite',
        nextIds: [`${pfx}_r2_0`, `${pfx}_r2_1`],
        visited: false,
        cleared: false,
        stageVariant: 1,
      },
      {
        id: `${pfx}_r2_0`,
        act: actIndex,
        row: 2,
        xRatio: 0.3,
        type: 'event',
        nextIds: [`${pfx}_r3_0`, `${pfx}_r3_1`],
        visited: false,
        cleared: false,
        stageVariant: 1,
      },
      {
        id: `${pfx}_r2_1`,
        act: actIndex,
        row: 2,
        xRatio: 0.7,
        type: 'combat',
        nextIds: [`${pfx}_r3_0`, `${pfx}_r3_1`],
        visited: false,
        cleared: false,
        stageVariant: 1,
      },
      {
        id: `${pfx}_r3_0`,
        act: actIndex,
        row: 3,
        xRatio: 0.28,
        type: 'rest',
        nextIds: [`${pfx}_r4_0`],
        visited: false,
        cleared: false,
        stageVariant: 1,
      },
      {
        id: `${pfx}_r3_1`,
        act: actIndex,
        row: 3,
        xRatio: 0.72,
        type: 'treasure',
        nextIds: [`${pfx}_r4_0`],
        visited: false,
        cleared: false,
        stageVariant: 1,
      },
      {
        id: `${pfx}_r4_0`,
        act: actIndex,
        row: 4,
        xRatio: 0.5,
        type: 'boss',
        nextIds: [],
        visited: false,
        cleared: false,
        stageVariant: 2,
      },
    ];
    return { actIndex, biome, nodes, currentNodeId: `${pfx}_r0_0` };
  }

  // LONGER 8-ROW ACTS I–III (Row 0 Start -> Rows 1..6 -> Row 7 Boss)
  const r1: [MapNodeType, MapNodeType] = pick([
    ['combat', 'event'],
    ['event', 'combat'],
    ['combat', 'treasure'],
  ]);
  const r2: [MapNodeType, MapNodeType, MapNodeType] = [
    pick(['combat', 'event']),
    'shop', // Guaranteed mid-act Tinker Shop branch!
    pick(['elite', 'combat']),
  ];
  const r3: [MapNodeType, MapNodeType] = pick([
    ['rest', 'elite'],
    ['event', 'rest'],
    ['combat', 'rest'],
  ]);
  const r4: [MapNodeType, MapNodeType, MapNodeType] = [
    pick(['event', 'treasure']),
    pick(['combat', 'elite']),
    pick(['shop', 'event']),
  ];
  const r5: [MapNodeType, MapNodeType] = pick([
    ['elite', 'combat'],
    ['combat', 'treasure'],
    ['event', 'elite'],
  ]);
  const r6: [MapNodeType, MapNodeType] = pick([
    ['rest', 'shop'],
    ['shop', 'rest'],
    ['rest', 'elite'],
  ]);

  const nodes: WorldMapNode[] = [
    // Row 0 — Entry Skirmish
    {
      id: `${pfx}_r0_0`,
      act: actIndex,
      row: 0,
      xRatio: 0.5,
      type: 'combat',
      nextIds: [`${pfx}_r1_0`, `${pfx}_r1_1`],
      visited: true,
      cleared: false,
      stageVariant: 0,
    },
    // Row 1 — 2 nodes
    {
      id: `${pfx}_r1_0`,
      act: actIndex,
      row: 1,
      xRatio: 0.28,
      type: r1[0],
      nextIds: [`${pfx}_r2_0`, `${pfx}_r2_1`],
      visited: false,
      cleared: false,
      stageVariant: 1,
    },
    {
      id: `${pfx}_r1_1`,
      act: actIndex,
      row: 1,
      xRatio: 0.72,
      type: r1[1],
      nextIds: [`${pfx}_r2_1`, `${pfx}_r2_2`],
      visited: false,
      cleared: false,
      stageVariant: 1,
    },
    // Row 2 — 3 nodes (includes Shop!)
    {
      id: `${pfx}_r2_0`,
      act: actIndex,
      row: 2,
      xRatio: 0.2,
      type: r2[0],
      nextIds: [`${pfx}_r3_0`, `${pfx}_r3_1`],
      visited: false,
      cleared: false,
      stageVariant: 0,
    },
    {
      id: `${pfx}_r2_1`,
      act: actIndex,
      row: 2,
      xRatio: 0.5,
      type: r2[1],
      nextIds: [`${pfx}_r3_0`, `${pfx}_r3_1`],
      visited: false,
      cleared: false,
      stageVariant: 1,
    },
    {
      id: `${pfx}_r2_2`,
      act: actIndex,
      row: 2,
      xRatio: 0.8,
      type: r2[2],
      nextIds: [`${pfx}_r3_0`, `${pfx}_r3_1`],
      visited: false,
      cleared: false,
      stageVariant: 0,
    },
    // Row 3 — 2 nodes (Mid-Act Recovery / Elite)
    {
      id: `${pfx}_r3_0`,
      act: actIndex,
      row: 3,
      xRatio: 0.28,
      type: r3[0],
      nextIds: [`${pfx}_r4_0`, `${pfx}_r4_1`],
      visited: false,
      cleared: false,
      stageVariant: 1,
    },
    {
      id: `${pfx}_r3_1`,
      act: actIndex,
      row: 3,
      xRatio: 0.72,
      type: r3[1],
      nextIds: [`${pfx}_r4_1`, `${pfx}_r4_2`],
      visited: false,
      cleared: false,
      stageVariant: 0,
    },
    // Row 4 — 3 nodes
    {
      id: `${pfx}_r4_0`,
      act: actIndex,
      row: 4,
      xRatio: 0.2,
      type: r4[0],
      nextIds: [`${pfx}_r5_0`, `${pfx}_r5_1`],
      visited: false,
      cleared: false,
      stageVariant: 0,
    },
    {
      id: `${pfx}_r4_1`,
      act: actIndex,
      row: 4,
      xRatio: 0.5,
      type: r4[1],
      nextIds: [`${pfx}_r5_0`, `${pfx}_r5_1`],
      visited: false,
      cleared: false,
      stageVariant: 1,
    },
    {
      id: `${pfx}_r4_2`,
      act: actIndex,
      row: 4,
      xRatio: 0.8,
      type: r4[2],
      nextIds: [`${pfx}_r5_0`, `${pfx}_r5_1`],
      visited: false,
      cleared: false,
      stageVariant: 1,
    },
    // Row 5 — 2 nodes
    {
      id: `${pfx}_r5_0`,
      act: actIndex,
      row: 5,
      xRatio: 0.28,
      type: r5[0],
      nextIds: [`${pfx}_r6_0`, `${pfx}_r6_1`],
      visited: false,
      cleared: false,
      stageVariant: 1,
    },
    {
      id: `${pfx}_r5_1`,
      act: actIndex,
      row: 5,
      xRatio: 0.72,
      type: r5[1],
      nextIds: [`${pfx}_r6_0`, `${pfx}_r6_1`],
      visited: false,
      cleared: false,
      stageVariant: 0,
    },
    // Row 6 — Pre-Boss Fork (Repair Pit / Shop / Elite -> both lead to Boss!)
    {
      id: `${pfx}_r6_0`,
      act: actIndex,
      row: 6,
      xRatio: 0.3,
      type: r6[0],
      nextIds: [`${pfx}_r7_0`],
      visited: false,
      cleared: false,
      stageVariant: 1,
    },
    {
      id: `${pfx}_r6_1`,
      act: actIndex,
      row: 6,
      xRatio: 0.7,
      type: r6[1],
      nextIds: [`${pfx}_r7_0`],
      visited: false,
      cleared: false,
      stageVariant: 1,
    },
    // Row 7 — Act Boss
    {
      id: `${pfx}_r7_0`,
      act: actIndex,
      row: 7,
      xRatio: 0.5,
      type: 'boss',
      nextIds: [],
      visited: false,
      cleared: false,
      stageVariant: 2,
    },
  ];

  return {
    actIndex,
    biome,
    nodes,
    currentNodeId: `${pfx}_r0_0`,
  };
}

export function getMapNode(act: WorldMapAct, id: string): WorldMapNode | undefined {
  return act.nodes.find((n) => n.id === id);
}

/**
 * Builds top-wall World Map exit gates AND optionally cracks open a hidden
 * Violet Secret Side Door along the LEFT or RIGHT wall (only after 1+ victories!).
 */
export function buildExitGatesForNode(
  act: WorldMapAct,
  nodeId: string,
  spawnHiddenSecretSideDoor = false
): ExitGate[] {
  const current = getMapNode(act, nodeId);
  if (!current || current.nextIds.length === 0) return [];

  const targets = current.nextIds
    .map((id) => getMapNode(act, id))
    .filter((n): n is WorldMapNode => Boolean(n))
    .sort((a, b) => a.xRatio - b.xRatio);

  const arenaW = ARENA_BOUNDS.right - ARENA_BOUNDS.left;
  const gates: ExitGate[] = [];

  if (targets.length === 1) {
    const t = targets[0];
    const meta = NODE_META[t.type];
    gates.push({
      nodeId: t.id,
      nodeType: t.type,
      side: 'top',
      x: ARENA_BOUNDS.left + arenaW * 0.5,
      width: 196,
      color: meta.color,
      icon: meta.icon,
      labelEn: meta.labelEn,
      labelNl: meta.labelNl,
    });
  } else {
    targets.slice(0, 2).forEach((t, idx) => {
      const meta = NODE_META[t.type];
      const cx = ARENA_BOUNDS.left + arenaW * (idx === 0 ? 0.27 : 0.73);
      gates.push({
        nodeId: t.id,
        nodeType: t.type,
        side: 'top',
        x: cx,
        width: 154,
        color: meta.color,
        icon: meta.icon,
        labelEn: meta.labelEn,
        labelNl: meta.labelNl,
      });
    });
  }

  // Hidden Secret Rift Side Door! Not on the World Map — appears mysteriously on left or right wall!
  if (spawnHiddenSecretSideDoor) {
    const side: 'left' | 'right' = Math.random() < 0.5 ? 'left' : 'right';
    gates.push({
      nodeId: '__SECRET_SIDE_DOOR__',
      nodeType: 'secret',
      side,
      x: side === 'left' ? ARENA_BOUNDS.left : ARENA_BOUNDS.right,
      y: 355,
      width: 108,
      color: '#e879f9',
      icon: '🌌',
      labelEn: '???',
      labelNl: '???',
      isSecretDoor: true,
    });
  }

  return gates;
}

export function buildExitArenaPegsAndOrbs(gateCount: number): {
  pegs: ArenaObstacle[];
  orbs: BonusCogOrb[];
} {
  const pegs: ArenaObstacle[] = [];
  const orbs: BonusCogOrb[] = [];

  if (gateCount >= 2) {
    pegs.push({
      id: 'exit_divider',
      kind: 'exit_peg',
      x: 270,
      y: 235,
      radius: 22,
      color: '#fbbf24',
    });
  }

  const pinCoords = [
    { x: 175, y: 315 },
    { x: 365, y: 315 },
    { x: 270, y: 395 },
    { x: 145, y: 465 },
    { x: 395, y: 465 },
  ];
  pinCoords.forEach((p, idx) => {
    pegs.push({
      id: `exit_peg_${idx}`,
      kind: 'exit_peg',
      x: p.x,
      y: p.y,
      radius: 14,
      color: idx % 2 === 0 ? '#d4a359' : '#38bdf8',
    });
  });

  // Bonus collectible mid-run Gold Crown orbs!
  const orbCoords = [
    { x: 135, y: 245, value: 6 },
    { x: 405, y: 245, value: 6 },
    { x: 270, y: 315, value: 9 },
    { x: 205, y: 425, value: 6 },
    { x: 335, y: 425, value: 6 },
  ];
  orbCoords.forEach((o, idx) => {
    orbs.push({
      id: `exit_orb_${idx}`,
      x: o.x,
      y: o.y,
      radius: 12,
      value: o.value,
      collected: false,
    });
  });

  return { pegs, orbs };
}
