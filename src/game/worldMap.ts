import { ARENA_BOUNDS } from '../engine/physics';
import type {
  ArenaObstacle,
  BiomeId,
  BonusCogOrb,
  ExitGate,
  MapNodeType,
  WorldMapAct,
  WorldMapNode,
} from './types';

export const ACT_BIOMES: BiomeId[] = ['turnpike', 'bazaar', 'citadel'];

export const NODE_META: Record<
  MapNodeType,
  { icon: string; color: string; labelEn: string; labelNl: string }
> = {
  combat: { icon: '⚔️', color: '#f59e0b', labelEn: 'SKIRMISH', labelNl: 'GEVECHT' },
  elite: { icon: '💀', color: '#ef4444', labelEn: 'ELITE FOE', labelNl: 'ELITE' },
  event: { icon: '❓', color: '#c084fc', labelEn: 'EVENT', labelNl: 'GEBEURTENIS' },
  rest: { icon: '⛺', color: '#34d399', labelEn: 'REPAIR PIT', labelNl: 'RUSTPLEK' },
  treasure: { icon: '💎', color: '#38bdf8', labelEn: 'AETHER VAULT', labelNl: 'SCHATKLUIZEN' },
  boss: { icon: '👑', color: '#fbbf24', labelEn: 'ACT BOSS', labelNl: 'EINDBAAS' },
};

function pick<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

/**
 * Generates a crisp 5-row branching Peglin-style Act Map:
 * Row 0: Start Combat (1 node -> branches to 2 nodes on Row 1)
 * Row 1: 2 nodes (Combat / Event / Elite) -> branches to 3 nodes on Row 2
 * Row 2: 3 nodes (Event / Repair Pit / Combat / Vault) -> merges into 2 nodes on Row 3
 * Row 3: 2 nodes (Elite / Repair Pit / Event / Vault) -> converges to Act Boss on Row 4
 * Row 4: Act Boss (1 node)
 *
 * Every non-boss node has 1–2 outgoing edges so the arena opens 1 or 2 clear Exit Gates!
 */
export function generateActMap(actIndex: number): WorldMapAct {
  const biome = ACT_BIOMES[Math.min(actIndex, ACT_BIOMES.length - 1)];
  const pfx = `a${actIndex}`;

  // Row 1 types (always guarantees variety between left & right)
  const r1Pool: [MapNodeType, MapNodeType][] = [
    ['event', 'combat'],
    ['combat', 'event'],
    ['event', 'elite'],
    ['combat', 'treasure'],
  ];
  const [r1Left, r1Right] = pick(r1Pool);

  // Row 2 types (3 nodes: left, center, right)
  const r2Left: MapNodeType = pick(['combat', 'event', 'rest']);
  const r2Mid: MapNodeType = pick(['treasure', 'event', 'elite']);
  const r2Right: MapNodeType = r2Left === 'rest' ? pick(['combat', 'event']) : pick(['rest', 'event', 'combat']);

  // Row 3 types (2 pre-boss nodes: always gives a strategic heal/event vs elite/vault choice!)
  const r3Pool: [MapNodeType, MapNodeType][] = [
    ['rest', 'elite'],
    ['elite', 'rest'],
    ['rest', 'treasure'],
    ['event', 'rest'],
  ];
  const [r3Left, r3Right] = pick(r3Pool);

  const nodes: WorldMapNode[] = [
    // Row 0 — Entry Combat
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
    // Row 1 — 2 Branches
    {
      id: `${pfx}_r1_0`,
      act: actIndex,
      row: 1,
      xRatio: 0.28,
      type: r1Left,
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
      type: r1Right,
      nextIds: [`${pfx}_r2_1`, `${pfx}_r2_2`],
      visited: false,
      cleared: false,
      stageVariant: 1,
    },
    // Row 2 — 3 Mid-Act Nodes
    {
      id: `${pfx}_r2_0`,
      act: actIndex,
      row: 2,
      xRatio: 0.2,
      type: r2Left,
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
      type: r2Mid,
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
      type: r2Right,
      nextIds: [`${pfx}_r3_1`, `${pfx}_r3_0`],
      visited: false,
      cleared: false,
      stageVariant: 0,
    },
    // Row 3 — Pre-Boss Fork (both lead to Boss)
    {
      id: `${pfx}_r3_0`,
      act: actIndex,
      row: 3,
      xRatio: 0.3,
      type: r3Left,
      nextIds: [`${pfx}_r4_0`],
      visited: false,
      cleared: false,
      stageVariant: 1,
    },
    {
      id: `${pfx}_r3_1`,
      act: actIndex,
      row: 3,
      xRatio: 0.7,
      type: r3Right,
      nextIds: [`${pfx}_r4_0`],
      visited: false,
      cleared: false,
      stageVariant: 1,
    },
    // Row 4 — Act Boss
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

  // Keep r2_2 edges ordered left-to-right for visual consistency
  const r2RightNode = nodes.find((n) => n.id === `${pfx}_r2_2`);
  if (r2RightNode) {
    r2RightNode.nextIds = [`${pfx}_r3_0`, `${pfx}_r3_1`];
  }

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
 * Builds the physical open Exit Gates along the top wall of the arena
 * for the next reachable World Map nodes!
 */
export function buildExitGatesForNode(act: WorldMapAct, nodeId: string): ExitGate[] {
  const current = getMapNode(act, nodeId);
  if (!current || current.nextIds.length === 0) return [];

  const targets = current.nextIds
    .map((id) => getMapNode(act, id))
    .filter((n): n is WorldMapNode => Boolean(n))
    .sort((a, b) => a.xRatio - b.xRatio);

  const arenaW = ARENA_BOUNDS.right - ARENA_BOUNDS.left;

  if (targets.length === 1) {
    const t = targets[0];
    const meta = NODE_META[t.type];
    return [
      {
        nodeId: t.id,
        nodeType: t.type,
        x: ARENA_BOUNDS.left + arenaW * 0.5,
        width: 196,
        color: meta.color,
        icon: meta.icon,
        labelEn: meta.labelEn,
        labelNl: meta.labelNl,
      },
    ];
  }

  // 2 branching exits: Left Gate & Right Gate!
  return targets.slice(0, 2).map((t, idx) => {
    const meta = NODE_META[t.type];
    const cx = ARENA_BOUNDS.left + arenaW * (idx === 0 ? 0.27 : 0.73);
    return {
      nodeId: t.id,
      nodeType: t.type,
      x: cx,
      width: 154,
      color: meta.color,
      icon: meta.icon,
      labelEn: meta.labelEn,
      labelNl: meta.labelNl,
    };
  });
}

/**
 * Generates Peglin-style brass bumper pegs & collectible Aether-Cog orbs
 * in the arena during the Exit Gate Bounce phase!
 */
export function buildExitArenaPegsAndOrbs(gateCount: number): {
  pegs: ArenaObstacle[];
  orbs: BonusCogOrb[];
} {
  const pegs: ArenaObstacle[] = [];
  const orbs: BonusCogOrb[] = [];

  // Central divider bumper when there are 2 gates (makes left/right ricochets super fun!)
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

  // Staggered Peglin pin triangle in mid-upper arena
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

  // Bonus collectible Aether-Cog orbs along rewarding bank-shot lanes!
  const orbCoords = [
    { x: 135, y: 245, value: 4 },
    { x: 405, y: 245, value: 4 },
    { x: 270, y: 315, value: 6 },
    { x: 205, y: 425, value: 4 },
    { x: 335, y: 425, value: 4 },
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
