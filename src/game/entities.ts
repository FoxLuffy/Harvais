import { ARENA_BOUNDS, clamp, dist, norm } from '../engine/physics';
import { ENGINE_MOD_CATALOG, getAscensionMultipliers, getUpgradeLevel } from './meta';
import type {
  EliteAffix,
  EnemyArchetype,
  EnemyEntity,
  EnemyIntent,
  HeroEntity,
  Language,
  MetaProgress,
  Vec2,
} from './types';

let entityCounter = 1;
export function nextEntityId(prefix: string): string {
  return `${prefix}_${entityCounter++}`;
}

export function createHeroes(meta: MetaProgress): { harv: HeroEntity; ais: HeroEntity } {
  const mod = ENGINE_MOD_CATALOG[meta.selectedEngineMod] ?? ENGINE_MOD_CATALOG.siege_v2;
  const dmgRank = getUpgradeLevel(meta, 'piston_tuning');
  const baseDmgMult = 1 + dmgRank * 0.1;

  const harv: HeroEntity = {
    id: 'hero_harv',
    kind: 'hero',
    heroId: 'harv',
    name: 'Harv',
    title: 'The Piston Paladin',
    x: 185,
    y: 715,
    vx: 0,
    vy: 0,
    radius: 24,
    mass: 2.35 * mod.massMult,
    restitution: 0.86,
    friction: 0.025,
    active: true,
    bounces: 0,
    maxBounces: 7 + mod.bounceBonus,
    teleportCooldown: 0,
    laserCooldown: 0,
    angle: -Math.PI / 2,
    baseSpeed: 1220 * mod.speedMult,
    baseDamage: Math.round(24 * baseDmgMult),
    activePigment: meta.selectedStartingPigment,
    coatedPigment: null,
    coatedTurns: 0,
    hitFlash: 0,
    resonanceGlow: 0,
    lastTrailX: 185,
    lastTrailY: 715,
    wasLaunchedThisTurn: false,
  };

  const ais: HeroEntity = {
    id: 'hero_ais',
    kind: 'hero',
    heroId: 'ais',
    name: 'Ais',
    title: 'The Chromamancer',
    x: 355,
    y: 715,
    vx: 0,
    vy: 0,
    radius: 19,
    mass: 1.25,
    restitution: 0.94,
    friction: 0.017,
    active: true,
    bounces: 0,
    maxBounces: 11,
    teleportCooldown: 0,
    laserCooldown: 0,
    angle: -Math.PI / 2,
    baseSpeed: 1460,
    baseDamage: Math.round(17 * baseDmgMult),
    activePigment: meta.selectedStartingPigment,
    coatedPigment: null,
    coatedTurns: 0,
    hitFlash: 0,
    resonanceGlow: 0,
    lastTrailX: 355,
    lastTrailY: 715,
    wasLaunchedThisTurn: false,
  };

  return { harv, ais };
}

interface EnemyTemplate {
  name: string;
  lore: string;
  radius: number;
  mass: number;
  hp: number;
  armor: number;
  isBoss: boolean;
  cogReward: number;
  restitution: number;
}

export const ENEMY_TEMPLATES: Record<EnemyArchetype, EnemyTemplate> = {
  highwayman: {
    name: 'Highwayman Knight',
    lore: 'Collects "road maintenance fees" with a steam-heated halberd.',
    radius: 22,
    mass: 1.8,
    hp: 64,
    armor: 8,
    isBoss: false,
    cogReward: 8,
    restitution: 0.82,
  },
  steam_goblin: {
    name: 'Steam-Goblin Sapper',
    lore: 'Strapped a kettle to its back and called it aerospace engineering.',
    radius: 17,
    mass: 0.95,
    hp: 42,
    armor: 0,
    isBoss: false,
    cogReward: 7,
    restitution: 0.92,
  },
  toll_juggernaut: {
    name: 'Toll-Booth Juggernaut',
    lore: 'Exact change only. Violators are flattened into legal tender.',
    radius: 42,
    mass: 5.2,
    hp: 310,
    armor: 28,
    isBoss: true,
    cogReward: 38,
    restitution: 0.78,
  },
  signal_mage: {
    name: 'Signal-Mage',
    lore: 'Broadcasts unsolicited hexes over unencrypted Rune-Slate frequencies.',
    radius: 20,
    mass: 1.35,
    hp: 76,
    armor: 6,
    isBoss: false,
    cogReward: 11,
    restitution: 0.85,
  },
  drone_hawk: {
    name: 'Clockwork Drone-Hawk',
    lore: 'Delivers parcels—and high-speed talons—within two turns.',
    radius: 18,
    mass: 0.9,
    hp: 58,
    armor: 0,
    isBoss: false,
    cogReward: 10,
    restitution: 0.95,
  },
  algorithmancer: {
    name: 'Grand Algorithmancer',
    lore: 'Predicts your next move using 12,000 illuminated parchment spreadsheets.',
    radius: 40,
    mass: 4.5,
    hp: 430,
    armor: 32,
    isBoss: true,
    cogReward: 52,
    restitution: 0.84,
  },
  mecha_guard: {
    name: 'Royal Mecha-Guard',
    lore: 'Sworn to defend the Iron Crown, oiled twice daily.',
    radius: 25,
    mass: 2.5,
    hp: 118,
    armor: 18,
    isBoss: false,
    cogReward: 14,
    restitution: 0.8,
  },
  shield_node: {
    name: 'Aegis Relay Pylon',
    lore: 'Feeds impenetrable rune-plating directly to the Sovereign Engine.',
    radius: 19,
    mass: 2.8,
    hp: 65,
    armor: 10,
    isBoss: false,
    cogReward: 9,
    restitution: 0.9,
  },
  sovereign_engine: {
    name: 'The Sovereign Engine',
    lore: 'An entire medieval monarchy compressed into one furious V-16 boiler.',
    radius: 48,
    mass: 6.5,
    hp: 640,
    armor: 45,
    isBoss: true,
    cogReward: 85,
    restitution: 0.8,
  },
};

const AFFIX_LIST: EliteAffix[] = ['armored', 'volatile', 'swift', 'thorns'];

export function createEnemy(
  archetype: EnemyArchetype,
  x: number,
  y: number,
  ascension: number,
  isElite = false,
  heroes: HeroEntity[] = []
): EnemyEntity {
  const tpl = ENEMY_TEMPLATES[archetype];
  const asc = getAscensionMultipliers(ascension);

  const eliteMult = isElite && !tpl.isBoss ? 1.38 : 1.0;
  const maxHp = Math.round(tpl.hp * asc.hpMult * eliteMult);
  let affix: EliteAffix | undefined;
  if (isElite && !tpl.isBoss) {
    affix = AFFIX_LIST[Math.floor(Math.random() * AFFIX_LIST.length)];
  }

  let armor = tpl.armor;
  if (tpl.isBoss || isElite) {
    armor += asc.bonusArmor;
  }
  if (affix === 'armored') {
    armor += 18;
  }

  const enemy: EnemyEntity = {
    id: nextEntityId(archetype),
    kind: 'enemy',
    archetype,
    name: isElite && !tpl.isBoss ? `Elite ${tpl.name}` : tpl.name,
    lore: tpl.lore,
    isBoss: tpl.isBoss,
    isElite: isElite && !tpl.isBoss,
    affix,
    x,
    y,
    vx: 0,
    vy: 0,
    radius: tpl.radius + (isElite && !tpl.isBoss ? 3 : 0),
    mass: tpl.mass * (isElite ? 1.15 : 1),
    restitution: tpl.restitution,
    friction: 0.045,
    active: true,
    bounces: 0,
    maxBounces: 12,
    teleportCooldown: 0,
    laserCooldown: 0,
    hp: maxHp,
    maxHp,
    armor,
    maxArmor: armor,
    pigment: null,
    pigmentStacks: 0,
    poisonTurns: 0,
    intent: {
      type: 'melee_cleave',
      damage: 10,
      targetX: x,
      targetY: y + 80,
      angle: Math.PI / 2,
      radius: 80,
      description: 'Preparing strike',
    },
    intentIndex: 0,
    phase: 1,
    hitFlash: 0,
    squash: 0,
    facing: Math.PI / 2,
    cogReward: Math.round(tpl.cogReward * (isElite ? 1.5 : 1)),
    wallSlamCooldown: 0,
    exhaustCooldown: 0,
  };

  enemy.intent = computeEnemyIntent(enemy, heroes, ascension);
  return enemy;
}

function nearestHero(enemy: EnemyEntity, heroes: HeroEntity[]): Vec2 {
  if (heroes.length === 0) return { x: 270, y: 680 };
  let best = heroes[0];
  let bestD = dist(enemy.x, enemy.y, best.x, best.y);
  for (let i = 1; i < heroes.length; i++) {
    const d = dist(enemy.x, enemy.y, heroes[i].x, heroes[i].y);
    if (d < bestD) {
      best = heroes[i];
      bestD = d;
    }
  }
  return { x: best.x, y: best.y };
}

export function computeEnemyIntent(
  enemy: EnemyEntity,
  heroes: HeroEntity[],
  ascension: number
): EnemyIntent {
  const asc = getAscensionMultipliers(ascension);
  const target = nearestHero(enemy, heroes);
  const dir = norm({ x: target.x - enemy.x, y: target.y - enemy.y });
  const angle = Math.atan2(dir.y, dir.x);
  const dmgScale = asc.dmgMult * (enemy.isElite ? 1.2 : 1) * (enemy.affix === 'swift' ? 1.1 : 1);
  const step = enemy.intentIndex;

  switch (enemy.archetype) {
    case 'highwayman': {
      const d = dist(enemy.x, enemy.y, target.x, target.y);
      if (d < 145) {
        return {
          type: 'melee_cleave',
          damage: Math.round(11 * dmgScale),
          targetX: target.x,
          targetY: target.y,
          angle,
          radius: 95,
          description: `Sweeps halberd in a 95px ring for ${Math.round(11 * dmgScale)} DMG.`,
        };
      }
      const dashLen = enemy.affix === 'swift' ? 175 : 130;
      const destX = clamp(enemy.x + dir.x * dashLen, ARENA_BOUNDS.left + 30, ARENA_BOUNDS.right - 30);
      const destY = clamp(enemy.y + dir.y * dashLen, ARENA_BOUNDS.top + 30, ARENA_BOUNDS.bottom - 30);
      return {
        type: 'charge_line',
        damage: Math.round(10 * dmgScale),
        targetX: destX,
        targetY: destY,
        angle,
        width: enemy.radius * 2 + 8,
        description: `Charges toward hero along path for ${Math.round(10 * dmgScale)} DMG.`,
      };
    }

    case 'steam_goblin': {
      const tx = clamp(target.x + (Math.random() - 0.5) * 32, ARENA_BOUNDS.left + 44, ARENA_BOUNDS.right - 44);
      const ty = clamp(target.y + (Math.random() - 0.5) * 32, ARENA_BOUNDS.top + 44, ARENA_BOUNDS.bottom - 44);
      const dmg = Math.round(12 * dmgScale);
      return {
        type: 'bomb_lob',
        damage: dmg,
        targetX: tx,
        targetY: ty,
        angle,
        radius: 68,
        description: `Lobs a kettle-bomb onto the red danger zone for ${dmg} DMG.`,
      };
    }

    case 'toll_juggernaut': {
      const cycle = step % 3;
      if (cycle === 0) {
        const destX = clamp(enemy.x + dir.x * 260, ARENA_BOUNDS.left + 50, ARENA_BOUNDS.right - 50);
        const destY = clamp(enemy.y + dir.y * 260, ARENA_BOUNDS.top + 50, ARENA_BOUNDS.bottom - 50);
        const dmg = Math.round(16 * dmgScale);
        return {
          type: 'charge_line',
          damage: dmg,
          targetX: destX,
          targetY: destY,
          angle,
          width: enemy.radius * 2 + 12,
          description: `Gate-Ram Charge! Smashes everything in its lane for ${dmg} DMG.`,
        };
      } else if (cycle === 1) {
        const dmg = Math.round(14 * dmgScale);
        return {
          type: 'melee_cleave',
          damage: dmg,
          targetX: enemy.x,
          targetY: enemy.y,
          angle,
          radius: 145,
          description: `Toll-Slam Shockwave! Crushes all heroes within 145px for ${dmg} DMG.`,
        };
      } else {
        return {
          type: 'summon',
          damage: 0,
          targetX: clamp(enemy.x + (enemy.x > 270 ? -95 : 95), ARENA_BOUNDS.left + 45, ARENA_BOUNDS.right - 45),
          targetY: clamp(enemy.y + 45, ARENA_BOUNDS.top + 55, ARENA_BOUNDS.bottom - 120),
          angle,
          radius: 36,
          summonKind: 'steam_goblin',
          description: 'Raises Toll Barrier (+18 Armor) & summons a Steam-Goblin.',
        };
      }
    }

    case 'signal_mage': {
      const dmg = Math.round(13 * dmgScale);
      return {
        type: 'laser_beam',
        damage: dmg,
        targetX: enemy.x + dir.x * 650,
        targetY: enemy.y + dir.y * 650,
        angle,
        width: 28,
        range: 650,
        description: `Fires a piercing Rune-Signal Beam along the red line for ${dmg} DMG.`,
      };
    }

    case 'drone_hawk': {
      const dashLen = 230;
      const destX = clamp(enemy.x + dir.x * dashLen, ARENA_BOUNDS.left + 28, ARENA_BOUNDS.right - 28);
      const destY = clamp(enemy.y + dir.y * dashLen, ARENA_BOUNDS.top + 28, ARENA_BOUNDS.bottom - 28);
      const dmg = Math.round(11 * dmgScale);
      return {
        type: 'charge_line',
        damage: dmg,
        targetX: destX,
        targetY: destY,
        angle,
        width: 38,
        description: `High-speed swoop strike across the arena for ${dmg} DMG.`,
      };
    }

    case 'algorithmancer': {
      const cycle = step % 3;
      if (cycle === 0) {
        const dmg = Math.round(15 * dmgScale);
        // Algorithmic danger grid around hero positions + midpoint
        const cells = [
          { x: clamp(target.x, 70, 470), y: clamp(target.y, 160, 770), r: 64 },
          { x: clamp(540 - target.x, 70, 470), y: clamp(target.y - 80, 160, 770), r: 60 },
          { x: 270, y: clamp(enemy.y + 180, 220, 750), r: 62 },
        ];
        return {
          type: 'grid_strike',
          damage: dmg,
          targetX: target.x,
          targetY: target.y,
          angle,
          gridCells: cells,
          description: `Algorithmic Purge! Detonates 3 marked rune-zones for ${dmg} DMG each.`,
        };
      } else if (cycle === 1) {
        const dmg = Math.round(16 * dmgScale);
        return {
          type: 'laser_beam',
          damage: dmg,
          targetX: enemy.x + dir.x * 700,
          targetY: enemy.y + dir.y * 700,
          angle,
          width: 40,
          range: 700,
          description: `Teleports & fires a wide Data-Lance Beam for ${dmg} DMG.`,
        };
      } else {
        return {
          type: 'summon',
          damage: 0,
          targetX: clamp(enemy.x + (enemy.x < 270 ? 90 : -90), 70, 470),
          targetY: clamp(enemy.y + 60, 170, 620),
          angle,
          radius: 36,
          summonKind: 'drone_hawk',
          description: 'Deploys a Clockwork Drone-Hawk & refreshes +16 Armor.',
        };
      }
    }

    case 'mecha_guard': {
      const cycle = step % 2;
      if (cycle === 0) {
        const dmg = Math.round(15 * dmgScale);
        const destX = clamp(enemy.x + dir.x * 165, ARENA_BOUNDS.left + 35, ARENA_BOUNDS.right - 35);
        const destY = clamp(enemy.y + dir.y * 165, ARENA_BOUNDS.top + 35, ARENA_BOUNDS.bottom - 35);
        return {
          type: 'charge_line',
          damage: dmg,
          targetX: destX,
          targetY: destY,
          angle,
          width: 56,
          description: `Shield-Bash advance for ${dmg} DMG.`,
        };
      } else {
        const dmg = Math.round(14 * dmgScale);
        return {
          type: 'melee_cleave',
          damage: dmg,
          targetX: enemy.x,
          targetY: enemy.y,
          angle,
          radius: 112,
          description: `360° Halberd Servo-Spin for ${dmg} DMG + gains 10 Armor.`,
        };
      }
    }

    case 'shield_node': {
      return {
        type: 'shield_wall',
        damage: 0,
        targetX: enemy.x,
        targetY: enemy.y,
        angle: 0,
        radius: 64,
        description: 'Channels +14 Rune-Armor into The Sovereign Engine.',
      };
    }

    case 'sovereign_engine': {
      if (enemy.phase === 1) {
        const cycle = step % 3;
        if (cycle === 0) {
          const dmg = Math.round(17 * dmgScale);
          return {
            type: 'laser_beam',
            damage: dmg,
            targetX: enemy.x + dir.x * 740,
            targetY: enemy.y + dir.y * 740,
            angle,
            width: 48,
            range: 740,
            description: `Phase 1 — Royal Cannon Beam for ${dmg} DMG.`,
          };
        } else if (cycle === 1) {
          const dmg = Math.round(16 * dmgScale);
          const cells = [
            { x: clamp(target.x, 75, 465), y: clamp(target.y, 170, 760), r: 70 },
            { x: clamp(target.x + 115, 75, 465), y: clamp(target.y - 95, 170, 760), r: 62 },
            { x: clamp(target.x - 115, 75, 465), y: clamp(target.y - 95, 170, 760), r: 62 },
          ];
          return {
            type: 'grid_strike',
            damage: dmg,
            targetX: target.x,
            targetY: target.y,
            angle,
            gridCells: cells,
            description: `Phase 1 — Mortar Volley across 3 zones for ${dmg} DMG.`,
          };
        } else {
          return {
            type: 'summon',
            damage: 0,
            targetX: clamp(enemy.x + (Math.random() > 0.5 ? 110 : -110), 80, 460),
            targetY: clamp(enemy.y + 85, 220, 560),
            angle,
            radius: 36,
            summonKind: 'shield_node',
            description: 'Phase 1 — Deploys an Aegis Relay Pylon & reinforces Armor.',
          };
        }
      } else {
        // Phase 2: Overclocked Sovereign Core!
        const cycle = step % 3;
        if (cycle === 0) {
          const dmg = Math.round(20 * dmgScale);
          return {
            type: 'overclock_nova',
            damage: dmg,
            targetX: enemy.x,
            targetY: enemy.y,
            angle,
            radius: 175,
            description: `PHASE 2 OVERCLOCK — V-16 Exhaust Nova! ${dmg} DMG within 175px!`,
          };
        } else if (cycle === 1) {
          const dmg = Math.round(19 * dmgScale);
          const destX = clamp(enemy.x + dir.x * 290, ARENA_BOUNDS.left + 58, ARENA_BOUNDS.right - 58);
          const destY = clamp(enemy.y + dir.y * 290, ARENA_BOUNDS.top + 58, ARENA_BOUNDS.bottom - 58);
          return {
            type: 'charge_line',
            damage: dmg,
            targetX: destX,
            targetY: destY,
            angle,
            width: enemy.radius * 2 + 16,
            description: `PHASE 2 OVERCLOCK — Imperial Juggernaut Charge for ${dmg} DMG!`,
          };
        } else {
          const dmg = Math.round(18 * dmgScale);
          const cells = [
            { x: clamp(target.x, 75, 465), y: clamp(target.y, 170, 760), r: 72 },
            { x: 140, y: 580, r: 66 },
            { x: 400, y: 580, r: 66 },
            { x: 270, y: 420, r: 66 },
          ];
          return {
            type: 'grid_strike',
            damage: dmg,
            targetX: target.x,
            targetY: target.y,
            angle,
            gridCells: cells,
            description: `PHASE 2 OVERCLOCK — Crown Bombardment across 4 zones for ${dmg} DMG!`,
          };
        }
      }
    }
  }
}

export function getLocalizedIntentDescription(enemy: EnemyEntity, lang: Language): string {
  const intent = enemy.intent;
  if (lang === 'en') return intent.description;
  const dmg = intent.damage;
  switch (intent.type) {
    case 'melee_cleave':
      return `Zwaait wapen in een cirkel van ${intent.radius ?? 95}px voor ${dmg} schade.`;
    case 'charge_line':
      return `Stormt langs het rode pad vooruit voor ${dmg} schade.`;
    case 'bomb_lob':
      return `Gooit een ketelbom op de rode gevarenzone voor ${dmg} schade.`;
    case 'laser_beam':
      return `Vuurt een doorborende Rune-Straal langs de rode lijn voor ${dmg} schade.`;
    case 'grid_strike':
      return `Laat ${intent.gridCells?.length ?? 3} gemarkeerde runenzones ontploffen voor ${dmg} schade.`;
    case 'summon':
      return `Roept versterking op en versterkt zijn eigen Pantser.`;
    case 'shield_wall':
      return `Voedt +14 Rune-Pantser rechtstreeks naar De Soevereine Motor.`;
    case 'overclock_nova':
      return `FASE 2 OVERKLOK — V-16 Uitlaat-Nova! ${dmg} schade binnen ${intent.radius ?? 175}px!`;
  }
}
