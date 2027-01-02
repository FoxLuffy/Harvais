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
  rest: { icon: '⛺', color: '#34d399', labelEn: 'REPAIR PIT', labelNl: 'RUSTPLEK' },
  treasure: { icon: '💎', color: '#38bdf8', labelEn: 'AETHER VAULT', labelNl: 'SCHATKLUIZEN' },
  boss: { icon: '👑', color: '#fbbf24', labelEn: 'ACT BOSS', labelNl: 'EINDBAAS' },
  secret: { icon: '🌌', color: '#e879f9', labelEn: 'SECRET RIFT', labelNl: 'GEHEIME KLOOF' },
};

function pick<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

/**
 * Picks the Biome for each Act:
 * - Act 0: The Cobblestone Turnpike
 * - Act 1: Rune-Slate Bazaar OR (on Cycle 1+ / 45% chance!) the brand-new Sunken Foundry!
 * - Act 2: Citadel of the Iron Crown
 * - Act 3 (Secret Act IV): The Astral Scriptorium!
 */
export function chooseBiomeForAct(
  actIndex: number,
  victories: number,
  worldMode: WorldMode = 'realm'
): BiomeId {
  if (worldMode === 'hell') {
    if (actIndex === 0) return 'hell_freeway';
    if (actIndex === 1) return 'hell_maze';
    if (actIndex === 2) return 'hell_furnace';
    return 'hell_throne';
  }
  if (actIndex === 0) return 'turnpike';
  if (actIndex === 1) {
    if (victories === 1) return 'foundry'; // Guarantee players see the brand-new Sunken Foundry on Cycle 1!
    return Math.random() < 0.5 ? 'foundry' : 'bazaar';
  }
  if (actIndex === 2) return 'citadel';
  return 'scriptorium';
}

export function generateActMap(
  actIndex: number,
  victories = 0,
  worldMode: WorldMode = 'realm'
): WorldMapAct {
  const biome = chooseBiomeForAct(actIndex, victories, worldMode);
  const pfx = `${worldMode === 'hell' ? 'h' : 'a'}${actIndex}`;

  if (actIndex >= 3) {
    // SECRET ACT IV (Astral Scriptorium) OR HELL ACT IV (Throne of Brimstone — THE DEVIL!)
    const secretNodes: WorldMapNode[] = [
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
        type: 'rest',
        nextIds: [`${pfx}_r2_0`],
        visited: false,
        cleared: false,
        stageVariant: 1,
      },
      {
        id: `${pfx}_r1_1`,
        act: actIndex,
        row: 1,
        xRatio: 0.72,
        type: 'treasure',
        nextIds: [`${pfx}_r2_0`],
        visited: false,
        cleared: false,
        stageVariant: 1,
      },
      {
        id: `${pfx}_r2_0`,
        act: actIndex,
        row: 2,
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
      nodes: secretNodes,
      currentNodeId: `${pfx}_r0_0`,
    };
  }

  // Row 1 types
  const r1Pool: [MapNodeType, MapNodeType][] = [
    ['event', 'combat'],
    ['combat', 'event'],
    ['event', 'elite'],
    ['combat', 'treasure'],
  ];
  const [r1Left, r1Right] = pick(r1Pool);

  // Row 2 types: Center node has a strong chance to be a SECRET RIFT (guaranteed on Act 1/2 or Cycle 1+!)
  const spawnSecretRift = victories >= 1 || actIndex >= 1 || Math.random() < 0.65;
  const r2Left: MapNodeType = pick(['combat', 'event', 'rest']);
  const r2Mid: MapNodeType = spawnSecretRift ? 'secret' : pick(['treasure', 'event', 'elite']);
  const r2Right: MapNodeType =
    r2Left === 'rest' ? pick(['combat', 'event']) : pick(['rest', 'event', 'combat']);

  // Row 3 pre-boss fork
  const r3Pool: [MapNodeType, MapNodeType][] = [
    ['rest', 'elite'],
    ['elite', 'rest'],
    ['rest', 'treasure'],
    ['event', 'rest'],
  ];
  const [r3Left, r3Right] = pick(r3Pool);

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
      nextIds: [`${pfx}_r3_0`, `${pfx}_r3_1`],
      visited: false,
      cleared: false,
      stageVariant: 0,
    },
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

  return targets.slice(0, 2).map((t, idx) => {
    const meta = NODE_META[t.type];
    const cx = ARENA_BOUNDS.left + arenaW * (idx === 0 ? 0.27 : 0.73);
    return {
      nodeId: t.id,
      nodeType: t.type,
      x: cx,
      width: t.type === 'secret' ? 138 : 154,
      color: meta.color,
      icon: meta.icon,
      labelEn: meta.labelEn,
      labelNl: meta.labelNl,
    };
  });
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
