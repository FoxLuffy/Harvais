import { ARENA_BOUNDS, clamp, dist, norm } from '../engine/physics';
import { ENGINE_MOD_CATALOG, getAscensionMultipliers } from './meta';
import type {
  EliteAffix,
  EnemyArchetype,
  EnemyEntity,
  EnemyIntent,
  HeroEntity,
  HeroId,
  Language,
  MetaProgress,
  PeaEntity,
  Vec2,
} from './types';

let entityCounter = 1;
export function nextEntityId(prefix: string): string {
  return `${prefix}_${entityCounter++}`;
}

export function createHeroById(heroId: HeroId, meta: MetaProgress, x: number, y: number): HeroEntity {
  const mod = ENGINE_MOD_CATALOG[meta.selectedEngineMod] ?? ENGINE_MOD_CATALOG.siege_v2;
  if (heroId === 'harv') {
    return {
      id: 'hero_harv',
      kind: 'hero',
      heroId: 'harv',
      name: 'Harv',
      title: 'The Piston Paladin',
      x,
      y,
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
      baseDamage: 24,
      activePigment: meta.selectedStartingPigment,
      coatedPigment: null,
      coatedTurns: 0,
      lilStance: 'pounce',
      peaBoostCharges: 0,
      hitFlash: 0,
      resonanceGlow: 0,
      lastTrailX: x,
      lastTrailY: y,
      wasLaunchedThisTurn: false,
    };
  }
  if (heroId === 'lil') {
    return {
      id: 'hero_lil',
      kind: 'hero',
      heroId: 'lil',
      name: 'Lil',
      title: 'The Feral Foxlet',
      x,
      y,
      vx: 0,
      vy: 0,
      radius: 17,
      mass: 1.05,
      restitution: 0.98,
      friction: 0.014,
      active: true,
      bounces: 0,
      maxBounces: 13,
      teleportCooldown: 0,
      laserCooldown: 0,
      angle: -Math.PI / 2,
      baseSpeed: 1580,
      baseDamage: 19,
      activePigment: meta.selectedStartingPigment,
      coatedPigment: null,
      coatedTurns: 0,
      lilStance: 'pounce',
      peaBoostCharges: 0,
      hitFlash: 0,
      resonanceGlow: 0,
      lastTrailX: x,
      lastTrailY: y,
      wasLaunchedThisTurn: false,
    };
  }
  // Ais — The Chromamancer
  return {
    id: 'hero_ais',
    kind: 'hero',
    heroId: 'ais',
    name: 'Ais',
    title: 'The Chromamancer',
    x,
    y,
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
    baseDamage: 17,
    activePigment: meta.selectedStartingPigment,
    coatedPigment: null,
    coatedTurns: 0,
    lilStance: 'pounce',
    peaBoostCharges: 0,
    hitFlash: 0,
    resonanceGlow: 0,
    lastTrailX: x,
    lastTrailY: y,
    wasLaunchedThisTurn: false,
  };
}

export function createHeroes(meta: MetaProgress): { harv: HeroEntity; ais: HeroEntity } {
  return {
    harv: createHeroById('harv', meta, 185, 715),
    ais: createHeroById('ais', meta, 355, 715),
  };
}

export function createSquadHeroes(meta: MetaProgress): HeroEntity[] {
  const [first, second] = meta.selectedDuo;
  return [
    createHeroById(first, meta, 188, 720),
    createHeroById(second, meta, 352, 720),
  ];
}

export function createPeaCompanion(cloneIndex: number, x: number, y: number): PeaEntity {
  return {
    id: `pea_${cloneIndex}_${entityCounter++}`,
    kind: 'pea',
    cloneIndex,
    x,
    y,
    vx: 0,
    vy: 0,
    radius: 20,
    mass: 100,
    restitution: 1.25,
    friction: 0.1,
    active: true,
    bounces: 0,
    maxBounces: 99,
    teleportCooldown: 0,
    laserCooldown: 0,
    immovable: true,
    hitCooldown: 0,
    hitFlash: 0,
    teleportAnim: 1,
  };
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
  // === NEW BIOME: THE SUNKEN FOUNDRY ===
  magma_smith: {
    name: 'Slag-Hammer Smith',
    lore: 'Forges siege-axles with bare gauntlets and zero workplace safety.',
    radius: 24,
    mass: 2.3,
    hp: 96,
    armor: 14,
    isBoss: false,
    cogReward: 13,
    restitution: 0.82,
  },
  boiler_hound: {
    name: 'Iron Boiler-Hound',
    lore: 'Barks superheated steam and sprints straight down oil lanes.',
    radius: 18,
    mass: 1.05,
    hp: 64,
    armor: 0,
    isBoss: false,
    cogReward: 11,
    restitution: 0.94,
  },
  crucible_colossus: {
    name: 'The Crucible Colossus',
    lore: 'A walking blast-furnace that melts trespassers into fresh toll coins.',
    radius: 45,
    mass: 5.8,
    hp: 470,
    armor: 36,
    isBoss: true,
    cogReward: 62,
    restitution: 0.78,
  },
  // === NEW SECRET BIOME: THE ASTRAL SCRIPTORIUM ===
  arch_censor: {
    name: 'Astral Arch-Censor',
    lore: 'Redacts unauthorized physics equations with high-energy ink beams.',
    radius: 22,
    mass: 1.6,
    hp: 128,
    armor: 16,
    isBoss: false,
    cogReward: 18,
    restitution: 0.88,
  },
  chrono_sentinel: {
    name: 'Chrono-Gear Sentinel',
    lore: 'Keeps the Iron Crown rebooting across timelines until smashed.',
    radius: 25,
    mass: 2.4,
    hp: 145,
    armor: 22,
    isBoss: false,
    cogReward: 19,
    restitution: 0.84,
  },
  eternal_archivist: {
    name: 'The Eternal Archivist',
    lore: 'True architect of the Tech-ieval loop—rewriting history on an infinite Rune-Slate.',
    radius: 50,
    mass: 6.8,
    hp: 820,
    armor: 55,
    isBoss: true,
    cogReward: 140,
    restitution: 0.84,
  },
  // === SECRET RIFT MINI-BOSSES ===
  phantom_collector: {
    name: 'Phantom Toll-Collector',
    lore: 'Haunts an unlicensed backroad, collecting overdue centuries in one swing.',
    radius: 34,
    mass: 3.4,
    hp: 245,
    armor: 20,
    isBoss: true,
    cogReward: 55,
    restitution: 0.88,
  },
  glitch_scribe: {
    name: 'The Glitch-Scribe',
    lore: 'Corrupted her own Rune-Slate and fell between the margins of reality.',
    radius: 34,
    mass: 3.0,
    hp: 340,
    armor: 24,
    isBoss: true,
    cogReward: 70,
    restitution: 0.92,
  },
  gilded_automaton: {
    name: 'The Gilded Automaton',
    lore: 'Solid gold plating funded by 900 years of turnpike surcharges.',
    radius: 38,
    mass: 4.5,
    hp: 460,
    armor: 38,
    isBoss: true,
    cogReward: 95,
    restitution: 0.82,
  },
  // === HIGHWAY TO HELL: ACTS I–III + ACT IV (THE DEVIL) ===
  hell_imp: {
    name: 'Brimstone Biker-Imp',
    lore: 'Rides a flaming unicycle with zero brakes and infinite road rage.',
    radius: 18,
    mass: 1.0,
    hp: 92,
    armor: 6,
    isBoss: false,
    cogReward: 15,
    restitution: 0.96,
  },
  sulfur_knight: {
    name: 'Sulfur Highway-Knight',
    lore: 'Sworn patrolman of the Brimstone Freeway; issues tickets in magma.',
    radius: 24,
    mass: 2.3,
    hp: 142,
    armor: 20,
    isBoss: false,
    cogReward: 18,
    restitution: 0.84,
  },
  cerberus_hound: {
    name: 'Cerberus, Triple-Piston Hound',
    lore: 'Three supercharged exhaust snouts, one catastrophic lane-charge.',
    radius: 44,
    mass: 5.5,
    hp: 560,
    armor: 42,
    isBoss: true,
    cogReward: 75,
    restitution: 0.82,
  },
  contract_demon: {
    name: 'Fine-Print Contract Demon',
    lore: 'Fires binding clauses in bold crimson laser beams.',
    radius: 22,
    mass: 1.65,
    hp: 155,
    armor: 18,
    isBoss: false,
    cogReward: 20,
    restitution: 0.88,
  },
  cinder_drone: {
    name: 'Cinder-Wing Interceptor',
    lore: 'Forged from demonic wax-seals and turbo-charged embers.',
    radius: 19,
    mass: 1.05,
    hp: 112,
    armor: 10,
    isBoss: false,
    cogReward: 18,
    restitution: 0.96,
  },
  mammon_warden: {
    name: 'Mammon, Warden of Debts',
    lore: 'Charges 666% compound interest per turn and teleports across toll-vaults.',
    radius: 44,
    mass: 5.2,
    hp: 680,
    armor: 48,
    isBoss: true,
    cogReward: 95,
    restitution: 0.84,
  },
  abyssal_juggernaut: {
    name: 'Abyssal Furnace-Guard',
    lore: 'Six tons of spiked obsidian fueled by pure underworld steam.',
    radius: 26,
    mass: 2.8,
    hp: 188,
    armor: 28,
    isBoss: false,
    cogReward: 24,
    restitution: 0.8,
  },
  infernal_engine: {
    name: 'The Infernal Siege-Engine',
    lore: 'The Sovereign Engine’s demonic big brother—a 32-cylinder hellfire locomotive.',
    radius: 49,
    mass: 6.8,
    hp: 860,
    armor: 60,
    isBoss: true,
    cogReward: 130,
    restitution: 0.8,
  },
  the_devil: {
    name: 'Lord Brimstone — The Devil',
    lore: 'CEO of the Highway to Hell. Rides a blazing Infernal Chopper and collects legendary souls.',
    radius: 52,
    mass: 7.2,
    hp: 1080,
    armor: 75,
    isBoss: true,
    cogReward: 250,
    restitution: 0.86,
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
    bleedStacks: 0,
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
          armorGain: 18,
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
          armorGain: 16,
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
            armorGain: 16,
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

    case 'magma_smith': {
      const dmg = Math.round(14 * dmgScale);
      if (step % 2 === 0) {
        return {
          type: 'melee_cleave',
          damage: dmg,
          targetX: enemy.x,
          targetY: enemy.y,
          angle,
          radius: 108,
          description: `Slams molten anvil-hammer in a 108px blast for ${dmg} DMG.`,
        };
      }
      return {
        type: 'bomb_lob',
        damage: dmg + 2,
        targetX: clamp(target.x, 70, 470),
        targetY: clamp(target.y, 170, 760),
        angle,
        radius: 74,
        description: `Hurls a glowing slag glob onto the target zone for ${dmg + 2} DMG.`,
      };
    }

    case 'boiler_hound': {
      const dmg = Math.round(12 * dmgScale);
      const destX = clamp(enemy.x + dir.x * 245, ARENA_BOUNDS.left + 28, ARENA_BOUNDS.right - 28);
      const destY = clamp(enemy.y + dir.y * 245, ARENA_BOUNDS.top + 28, ARENA_BOUNDS.bottom - 28);
      return {
        type: 'charge_line',
        damage: dmg,
        targetX: destX,
        targetY: destY,
        angle,
        width: 40,
        description: `Superheated steam pounce across the arena for ${dmg} DMG.`,
      };
    }

    case 'crucible_colossus': {
      const cycle = step % 3;
      if (cycle === 0) {
        const dmg = Math.round(17 * dmgScale);
        return {
          type: 'overclock_nova',
          damage: dmg,
          targetX: enemy.x,
          targetY: enemy.y,
          angle,
          radius: 162,
          description: `Crucible Spill! Floods a 162px ring in molten slag for ${dmg} DMG.`,
        };
      } else if (cycle === 1) {
        const dmg = Math.round(16 * dmgScale);
        const destX = clamp(enemy.x + dir.x * 255, ARENA_BOUNDS.left + 54, ARENA_BOUNDS.right - 54);
        const destY = clamp(enemy.y + dir.y * 255, ARENA_BOUNDS.top + 54, ARENA_BOUNDS.bottom - 54);
        return {
          type: 'charge_line',
          damage: dmg,
          targetX: destX,
          targetY: destY,
          angle,
          width: enemy.radius * 2 + 12,
          description: `Furnace Bull-Rush! Smashes the lane for ${dmg} DMG.`,
        };
      } else {
        return {
          type: 'summon',
          damage: 0,
          targetX: clamp(enemy.x + (enemy.x > 270 ? -95 : 95), 75, 465),
          targetY: clamp(enemy.y + 65, 190, 580),
          angle,
          radius: 36,
          summonKind: 'boiler_hound',
          armorGain: 18,
          description: 'Tempers +18 Armor & unleashes an Iron Boiler-Hound.',
        };
      }
    }

    case 'arch_censor': {
      const dmg = Math.round(16 * dmgScale);
      return {
        type: 'laser_beam',
        damage: dmg,
        targetX: enemy.x + dir.x * 740,
        targetY: enemy.y + dir.y * 740,
        angle,
        width: 34,
        range: 740,
        description: `Fires a Celestial Redaction Beam for ${dmg} DMG.`,
      };
    }

    case 'chrono_sentinel': {
      const dmg = Math.round(17 * dmgScale);
      return {
        type: 'melee_cleave',
        damage: dmg,
        targetX: enemy.x,
        targetY: enemy.y,
        angle,
        radius: 120,
        description: `Pendulum Sweep for ${dmg} DMG & rewinds +12 Armor.`,
      };
    }

    case 'phantom_collector':
    case 'glitch_scribe':
    case 'gilded_automaton': {
      const cycle = step % 3;
      const baseD = enemy.archetype === 'phantom_collector' ? 14 : enemy.archetype === 'glitch_scribe' ? 16 : 18;
      const dmg = Math.round(baseD * dmgScale);
      if (cycle === 0) {
        const destX = clamp(enemy.x + dir.x * 265, ARENA_BOUNDS.left + 44, ARENA_BOUNDS.right - 44);
        const destY = clamp(enemy.y + dir.y * 265, ARENA_BOUNDS.top + 44, ARENA_BOUNDS.bottom - 44);
        return {
          type: 'charge_line',
          damage: dmg,
          targetX: destX,
          targetY: destY,
          angle,
          width: enemy.radius * 2 + 8,
          description: `Secret Boss Dash! Slices along the path for ${dmg} DMG.`,
        };
      } else if (cycle === 1) {
        const cells = [
          { x: clamp(target.x, 75, 465), y: clamp(target.y, 170, 760), r: 68 },
          { x: clamp(540 - target.x, 75, 465), y: clamp(target.y - 70, 170, 760), r: 64 },
        ];
        return {
          type: 'grid_strike',
          damage: dmg,
          targetX: target.x,
          targetY: target.y,
          angle,
          gridCells: cells,
          description: `Rift Surge! Detonates 2 dimensional zones for ${dmg} DMG.`,
        };
      } else {
        return {
          type: 'laser_beam',
          damage: dmg + 2,
          targetX: enemy.x + dir.x * 720,
          targetY: enemy.y + dir.y * 720,
          angle,
          width: 38,
          range: 720,
          description: `Secret Rift Lance! Pierces across the arena for ${dmg + 2} DMG.`,
        };
      }
    }

    case 'eternal_archivist': {
      const cycle = step % 3;
      if (enemy.phase === 1) {
        if (cycle === 0) {
          const dmg = Math.round(19 * dmgScale);
          const cells = [
            { x: clamp(target.x, 75, 465), y: clamp(target.y, 175, 760), r: 72 },
            { x: 145, y: 455, r: 66 },
            { x: 395, y: 455, r: 66 },
          ];
          return {
            type: 'grid_strike',
            damage: dmg,
            targetX: target.x,
            targetY: target.y,
            angle,
            gridCells: cells,
            description: `Phase 1 — Astral Edict! Purges 3 star-zones for ${dmg} DMG.`,
          };
        } else if (cycle === 1) {
          const dmg = Math.round(20 * dmgScale);
          return {
            type: 'laser_beam',
            damage: dmg,
            targetX: enemy.x + dir.x * 760,
            targetY: enemy.y + dir.y * 760,
            angle,
            width: 50,
            range: 760,
            description: `Phase 1 — Timeline Erasure Beam for ${dmg} DMG & blinks!`,
          };
        } else {
          return {
            type: 'summon',
            damage: 0,
            targetX: clamp(enemy.x + (Math.random() > 0.5 ? 115 : -115), 80, 460),
            targetY: clamp(enemy.y + 85, 220, 560),
            angle,
            radius: 36,
            summonKind: 'arch_censor',
            armorGain: 22,
            description: 'Phase 1 — Rewrites +22 Armor & manifests an Astral Arch-Censor.',
          };
        }
      } else {
        // Phase 2: Unbound Chronomancy!
        if (cycle === 0) {
          const dmg = Math.round(22 * dmgScale);
          return {
            type: 'overclock_nova',
            damage: dmg,
            targetX: enemy.x,
            targetY: enemy.y,
            angle,
            radius: 190,
            description: `PHASE 2 UNBOUND — Chronos Collapse Nova! ${dmg} DMG within 190px!`,
          };
        } else if (cycle === 1) {
          const dmg = Math.round(21 * dmgScale);
          const cells = [
            { x: clamp(target.x, 75, 465), y: clamp(target.y, 175, 760), r: 74 },
            { x: 130, y: 620, r: 66 },
            { x: 410, y: 620, r: 66 },
            { x: 270, y: 360, r: 70 },
          ];
          return {
            type: 'grid_strike',
            damage: dmg,
            targetX: target.x,
            targetY: target.y,
            angle,
            gridCells: cells,
            description: `PHASE 2 UNBOUND — Final Chapter Erasure across 4 zones for ${dmg} DMG!`,
          };
        } else {
          const dmg = Math.round(22 * dmgScale);
          return {
            type: 'laser_beam',
            damage: dmg,
            targetX: enemy.x + dir.x * 780,
            targetY: enemy.y + dir.y * 780,
            angle,
            width: 56,
            range: 780,
            description: `PHASE 2 UNBOUND — Infinite Scriptorium Beam for ${dmg} DMG!`,
          };
        }
      }
    }

    // === HIGHWAY TO HELL INTENTS ===
    case 'hell_imp':
    case 'cinder_drone': {
      const dmg = Math.round((enemy.archetype === 'hell_imp' ? 15 : 17) * dmgScale);
      const destX = clamp(enemy.x + dir.x * 260, ARENA_BOUNDS.left + 28, ARENA_BOUNDS.right - 28);
      const destY = clamp(enemy.y + dir.y * 260, ARENA_BOUNDS.top + 28, ARENA_BOUNDS.bottom - 28);
      return {
        type: 'charge_line',
        damage: dmg,
        targetX: destX,
        targetY: destY,
        angle,
        width: 42,
        description: `Blazing Hellfire Swoop across the lane for ${dmg} DMG!`,
      };
    }

    case 'sulfur_knight':
    case 'abyssal_juggernaut': {
      const dmg = Math.round((enemy.archetype === 'sulfur_knight' ? 17 : 20) * dmgScale);
      if (step % 2 === 0) {
        return {
          type: 'melee_cleave',
          damage: dmg,
          targetX: enemy.x,
          targetY: enemy.y,
          angle,
          radius: 118,
          description: `Brimstone Flail Sweep within 118px for ${dmg} DMG!`,
        };
      }
      const destX = clamp(enemy.x + dir.x * 195, ARENA_BOUNDS.left + 35, ARENA_BOUNDS.right - 35);
      const destY = clamp(enemy.y + dir.y * 195, ARENA_BOUNDS.top + 35, ARENA_BOUNDS.bottom - 35);
      return {
        type: 'charge_line',
        damage: dmg + 2,
        targetX: destX,
        targetY: destY,
        angle,
        width: 58,
        description: `Infernal Ramming Charge for ${dmg + 2} DMG!`,
      };
    }

    case 'contract_demon': {
      const dmg = Math.round(18 * dmgScale);
      return {
        type: 'laser_beam',
        damage: dmg,
        targetX: enemy.x + dir.x * 760,
        targetY: enemy.y + dir.y * 760,
        angle,
        width: 36,
        range: 760,
        description: `Fires a Soul-Contract Laser Beam for ${dmg} DMG!`,
      };
    }

    case 'cerberus_hound': {
      const cycle = step % 3;
      if (cycle === 0) {
        const dmg = Math.round(20 * dmgScale);
        const destX = clamp(enemy.x + dir.x * 290, ARENA_BOUNDS.left + 52, ARENA_BOUNDS.right - 52);
        const destY = clamp(enemy.y + dir.y * 290, ARENA_BOUNDS.top + 52, ARENA_BOUNDS.bottom - 52);
        return {
          type: 'charge_line',
          damage: dmg,
          targetX: destX,
          targetY: destY,
          angle,
          width: enemy.radius * 2 + 14,
          description: `Triple-Piston Freeway Stampede for ${dmg} DMG!`,
        };
      } else if (cycle === 1) {
        const dmg = Math.round(19 * dmgScale);
        return {
          type: 'overclock_nova',
          damage: dmg,
          targetX: enemy.x,
          targetY: enemy.y,
          angle,
          radius: 170,
          description: `Three-Headed Hellfire Howl! ${dmg} DMG within 170px!`,
        };
      } else {
        return {
          type: 'summon',
          damage: 0,
          targetX: clamp(enemy.x + (enemy.x > 270 ? -95 : 95), 75, 465),
          targetY: clamp(enemy.y + 65, 190, 580),
          angle,
          radius: 36,
          summonKind: 'hell_imp',
          armorGain: 20,
          description: 'Reinforces +20 Armor & summons a Brimstone Biker-Imp!',
        };
      }
    }

    case 'mammon_warden': {
      const cycle = step % 3;
      if (cycle === 0) {
        const dmg = Math.round(20 * dmgScale);
        const cells = [
          { x: clamp(target.x, 75, 465), y: clamp(target.y, 175, 760), r: 70 },
          { x: 140, y: 500, r: 64 },
          { x: 400, y: 500, r: 64 },
        ];
        return {
          type: 'grid_strike',
          damage: dmg,
          targetX: target.x,
          targetY: target.y,
          angle,
          gridCells: cells,
          description: `Debt Collection Barrage across 3 hell-vault zones for ${dmg} DMG!`,
        };
      } else if (cycle === 1) {
        const dmg = Math.round(21 * dmgScale);
        return {
          type: 'laser_beam',
          damage: dmg,
          targetX: enemy.x + dir.x * 760,
          targetY: enemy.y + dir.y * 760,
          angle,
          width: 46,
          range: 760,
          description: `Obsidian Toll-Beam for ${dmg} DMG & warps across the maze!`,
        };
      } else {
        return {
          type: 'summon',
          damage: 0,
          targetX: clamp(enemy.x + (enemy.x < 270 ? 95 : -95), 75, 465),
          targetY: clamp(enemy.y + 60, 190, 580),
          angle,
          radius: 36,
          summonKind: 'cinder_drone',
          armorGain: 24,
          description: 'Stacks +24 Gold-Obsidian Armor & launches a Cinder-Wing Drone!',
        };
      }
    }

    case 'infernal_engine': {
      const cycle = step % 3;
      const dmg = Math.round((enemy.phase >= 2 ? 23 : 20) * dmgScale);
      if (cycle === 0) {
        return {
          type: 'overclock_nova',
          damage: dmg,
          targetX: enemy.x,
          targetY: enemy.y,
          angle,
          radius: enemy.phase >= 2 ? 195 : 168,
          description: `V-32 Hellfire Boiler Eruption for ${dmg} DMG!`,
        };
      } else if (cycle === 1) {
        const cells = [
          { x: clamp(target.x, 75, 465), y: clamp(target.y, 175, 760), r: 74 },
          { x: 135, y: 580, r: 66 },
          { x: 405, y: 580, r: 66 },
          { x: 270, y: 390, r: 66 },
        ];
        return {
          type: 'grid_strike',
          damage: dmg,
          targetX: target.x,
          targetY: target.y,
          angle,
          gridCells: cells,
          description: `Nine-Gear Mortar Rain across 4 zones for ${dmg} DMG!`,
        };
      } else {
        return {
          type: 'summon',
          damage: 0,
          targetX: clamp(enemy.x + (Math.random() > 0.5 ? 115 : -115), 80, 460),
          targetY: clamp(enemy.y + 85, 220, 560),
          angle,
          radius: 36,
          summonKind: 'shield_node',
          armorGain: 24,
          description: 'Deploys an Infernal Aegis Pylon & stacks +24 Armor!',
        };
      }
    }

    case 'the_devil': {
      const cycle = step % 3;
      if (enemy.phase === 1) {
        if (cycle === 0) {
          const dmg = Math.round(22 * dmgScale);
          const destX = clamp(enemy.x + dir.x * 305, ARENA_BOUNDS.left + 58, ARENA_BOUNDS.right - 58);
          const destY = clamp(enemy.y + dir.y * 305, ARENA_BOUNDS.top + 58, ARENA_BOUNDS.bottom - 58);
          return {
            type: 'charge_line',
            damage: dmg,
            targetX: destX,
            targetY: destY,
            angle,
            width: enemy.radius * 2 + 16,
            description: `Phase 1 — Infernal Chopper Drift! Blazes across the arena for ${dmg} DMG!`,
          };
        } else if (cycle === 1) {
          const dmg = Math.round(22 * dmgScale);
          const cells = [
            { x: clamp(target.x, 75, 465), y: clamp(target.y, 175, 760), r: 74 },
            { x: 135, y: 455, r: 68 },
            { x: 405, y: 455, r: 68 },
          ];
          return {
            type: 'grid_strike',
            damage: dmg,
            targetX: target.x,
            targetY: target.y,
            angle,
            gridCells: cells,
            description: `Phase 1 — Brimstone Contract Seals! Detonates 3 zones for ${dmg} DMG!`,
          };
        } else {
          return {
            type: 'summon',
            damage: 0,
            targetX: clamp(enemy.x + (Math.random() > 0.5 ? 115 : -115), 80, 460),
            targetY: clamp(enemy.y + 85, 220, 560),
            angle,
            radius: 36,
            summonKind: 'contract_demon',
            armorGain: 28,
            description: 'Phase 1 — Signs +28 Hell-Armor & summons a Contract Demon!',
          };
        }
      } else {
        // PHASE 2: APOCALYPSE OVERDRIVE!
        if (cycle === 0) {
          const dmg = Math.round(25 * dmgScale);
          return {
            type: 'overclock_nova',
            damage: dmg,
            targetX: enemy.x,
            targetY: enemy.y,
            angle,
            radius: 205,
            description: `PHASE 2 APOCALYPSE — Highway to Hell Supernova! ${dmg} DMG within 205px!`,
          };
        } else if (cycle === 1) {
          const dmg = Math.round(24 * dmgScale);
          return {
            type: 'laser_beam',
            damage: dmg,
            targetX: enemy.x + dir.x * 780,
            targetY: enemy.y + dir.y * 780,
            angle,
            width: 58,
            range: 780,
            description: `PHASE 2 APOCALYPSE — Brimstone Judgment Beam for ${dmg} DMG & hell-blinks!`,
          };
        } else {
          const dmg = Math.round(24 * dmgScale);
          const cells = [
            { x: clamp(target.x, 75, 465), y: clamp(target.y, 175, 760), r: 76 },
            { x: 130, y: 635, r: 68 },
            { x: 410, y: 635, r: 68 },
            { x: 270, y: 375, r: 72 },
          ];
          return {
            type: 'grid_strike',
            damage: dmg,
            targetX: target.x,
            targetY: target.y,
            angle,
            gridCells: cells,
            description: `PHASE 2 APOCALYPSE — Final Toll Cataclysm across 4 zones for ${dmg} DMG!`,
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
