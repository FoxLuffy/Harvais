import type { MetaProgress, SkillDef } from './types';

export const SKILL_POOL: SkillDef[] = [
  // === SYNERGY & BREAK-THE-GAME CORE ===
  {
    id: 'prismatic_echo',
    name: 'Prismatic Echo',
    rarity: 'rare',
    tag: 'AIS',
    icon: '◈',
    maxStacks: 3,
    description: 'Wall bounces spawn 2 chromatic afterimages per stack that seek & paint enemies.',
    flavor: '“Why throw one apprentice when light refracts into three?”',
  },
  {
    id: 'perpetual_resonance',
    name: 'Perpetual Resonance',
    rarity: 'rare',
    tag: 'SYNERGY',
    icon: '⚡',
    maxStacks: 3,
    description: 'Resonance Combos grant +2 free bounces, +30% speed surge, and +45% shockwave damage.',
    flavor: 'Newton wept; the Guild Master took notes.',
  },
  {
    id: 'wall_slam_detonation',
    name: 'Siege Wall-Breaker',
    rarity: 'legendary',
    tag: 'HARV',
    icon: '💥',
    maxStacks: 2,
    description: 'Enemies knocked into walls explode for 38% (+20%/stack) of their Max HP in an AoE.',
    flavor: 'Cobblestones make surprisingly effective anvils.',
  },
  {
    id: 'catalytic_ignition',
    name: 'Catalytic Ignition',
    rarity: 'rare',
    tag: 'SYNERGY',
    icon: '🔥',
    maxStacks: 3,
    description: 'Harv’s exhaust trail ignites Ais’s pigments on enemies for 2.1x (+0.6x/stack) chain blasts.',
    flavor: 'Alchemical paint + rune-octane = Guild safety violation.',
  },
  {
    id: 'billiard_baron',
    name: 'Billiard Baron',
    rarity: 'rare',
    tag: 'SYNERGY',
    icon: '🎱',
    maxStacks: 3,
    description: 'Each consecutive hit in a turn multiplies damage by ×1.22 (compounding per stack!).',
    flavor: 'Corner pocket. Double bank. Royal flush.',
  },
  {
    id: 'pinball_monarch',
    name: 'Pinball Monarch',
    rarity: 'common',
    tag: 'SYNERGY',
    icon: '↺',
    maxStacks: 4,
    description: 'Wall bounces accelerate heroes by +10% per stack instead of slowing, +18% dmg per bounce.',
    flavor: 'Friction is merely a polite suggestion.',
  },
  {
    id: 'chromatic_cascade',
    name: 'Chromatic Cascade',
    rarity: 'rare',
    tag: 'AIS',
    icon: '🎨',
    maxStacks: 3,
    description: 'Triggering any Pigment spreads that Pigment to 2 (+1/stack) nearest foes & deals +30% reaction dmg.',
    flavor: 'One drop ruins the whole tapestry.',
  },
  {
    id: 'nitro_overdrive',
    name: 'Nitro Overdrive',
    rarity: 'common',
    tag: 'HARV',
    icon: '⚙',
    maxStacks: 4,
    description: 'Harv’s velocity damage scaling ×1.45 per stack. High-speed hits release a sonic shockwave.',
    flavor: 'Redline is where the runes sing loudest.',
  },
  {
    id: 'tag_team_frenzy',
    name: 'Relay Overclock',
    rarity: 'common',
    tag: 'SYNERGY',
    icon: '⇄',
    maxStacks: 3,
    description: 'Every mandatory hero handoff boosts Relay Bonus by +35% damage, +20% speed, and +8 Shield.',
    flavor: '“Your turn, Tin-Can!” “Watch the paint, Kid!”',
  },
  {
    id: 'wax_seal_aegis',
    name: 'Wax-Seal Aegis',
    rarity: 'common',
    tag: 'RELIC',
    icon: '🛡',
    maxStacks: 4,
    description: 'Start each turn with +10 Shield (+8/stack). Resonance Combos restore +8 Shield.',
    flavor: 'Authenticated by the Chancery of Blunt Force.',
  },
  {
    id: 'scrap_vampirism',
    name: 'Aether Siphon',
    rarity: 'rare',
    tag: 'RELIC',
    icon: '♥',
    maxStacks: 3,
    description: 'Defeating an enemy heals Party HP by 5 (+3/stack) and grants +3 Aether-Cogs.',
    flavor: 'Salvage first, mourn later.',
  },
  {
    id: 'voltaic_axle',
    name: 'Voltaic Axle',
    rarity: 'common',
    tag: 'HARV',
    icon: '⚡',
    maxStacks: 3,
    description: 'Harv’s heavy hits arc lightning to 1 (+1/stack) nearby enemy for 60% collision damage.',
    flavor: 'Static buildup from iron treads on silk carpets.',
  },
  {
    id: 'pigment_bombard',
    name: 'Masterwork Palette',
    rarity: 'common',
    tag: 'AIS',
    icon: '✦',
    maxStacks: 4,
    description: 'Ais gains +2 max bounces and coats enemies in 2 stacks of Pigment (×1.5 reaction power).',
    flavor: 'Double-coat primer for maximum structural failure.',
  },
  {
    id: 'double_shift',
    name: 'Twin-Piston Momentum',
    rarity: 'common',
    tag: 'HARV',
    icon: '➤',
    maxStacks: 3,
    description: 'Both heroes gain +22% launch speed and +30% knockback force.',
    flavor: 'Shifted straight from second gear into orbit.',
  },
  {
    id: 'exhaust_furnace',
    name: 'Dragon-Forge Exhaust',
    rarity: 'common',
    tag: 'HARV',
    icon: '♨',
    maxStacks: 3,
    description: 'Harv’s Scorched Exhaust deals +70% damage and leaves wider burning pools.',
    flavor: 'Smells like sulfur, ozone, and burnt tolls.',
  },
  {
    id: 'chromatic_nova',
    name: 'Chromatic Supernova',
    rarity: 'legendary',
    tag: 'AIS',
    icon: '✸',
    maxStacks: 2,
    description: 'Every 3rd hit by Ais (or any Resonance Combo) unleashes a full-spectrum Nova damaging & painting all foes within 165px.',
    flavor: 'All five forbidden pigments, shaken, never stirred.',
  },
  {
    id: 'domino_juggernaut',
    name: 'Domino Juggernaut',
    rarity: 'rare',
    tag: 'HARV',
    icon: '❖',
    maxStacks: 3,
    description: 'Enemies slammed into other enemies deal 140% (+60%/stack) bowling damage to BOTH foes.',
    flavor: 'Strike! Even the Toll-Booth counts as a pin.',
  },
  {
    id: 'painted_ricochet',
    name: 'Mural Ricochet',
    rarity: 'common',
    tag: 'AIS',
    icon: '◩',
    maxStacks: 3,
    description: 'Walls painted by Ais boost any hero bouncing off them by +30% speed and coat the hero in that Pigment.',
    flavor: 'Wet paint signs are strictly ignored.',
  },
  {
    id: 'crit_crankshaft',
    name: 'Clockwork Crit-Cam',
    rarity: 'common',
    tag: 'RELIC',
    icon: '★',
    maxStacks: 4,
    description: '+22% Critical Hit chance per stack. Crits deal ×1.85 damage and trigger micro-shocks.',
    flavor: 'Precision timing at 9,000 revolutions per fortnight.',
  },
  // === UNLOCKABLE LEGENDARY RELICS (FORGE & PALETTE) ===
  {
    id: 'relic_philosopher_sparkplug',
    name: 'Philosopher’s Sparkplug',
    rarity: 'legendary',
    tag: 'RELIC',
    icon: '♛',
    maxStacks: 1,
    unlockCost: 130,
    description: 'Resonance Combos launch BOTH heroes into Overdrive (+35% speed, +50% dmg) and trigger Crimson + Cobalt reactions simultaneously!',
    flavor: 'Transmutes leaden momentum into pure golden chaos.',
  },
  {
    id: 'relic_runeslate_exploit',
    name: 'Zero-Day Rune-Slate',
    rarity: 'legendary',
    tag: 'RELIC',
    icon: '⌘',
    maxStacks: 1,
    unlockCost: 160,
    description: 'First enemy hit each turn loses ALL Armor and takes ×2.0 damage for the rest of the turn.',
    flavor: '“Have you tried turning their firewall off with a motorcycle?”',
  },
  {
    id: 'relic_infinite_flywheel',
    name: 'Perpetual Flywheel',
    rarity: 'legendary',
    tag: 'RELIC',
    icon: '∞',
    maxStacks: 1,
    unlockCost: 180,
    description: 'Heroes ignore 40% of floor friction and gain +4 max bounces. Every 4th bounce fires a Homing Chromatic Bolt.',
    flavor: 'Banned by three guilds and two laws of thermodynamics.',
  },
  // === EXPANSION PACK: 12 NEW RELICS & SYNERGIES ===
  {
    id: 'alchemist_overpressure',
    name: 'Alchemist’s Overpressure',
    rarity: 'rare',
    tag: 'AIS',
    icon: '⚗',
    maxStacks: 3,
    description: 'Every 2nd Pigment Reaction triggers a bonus random Pigment Reaction on the same target (+25% reaction dmg/stack).',
    flavor: 'Mix first, evacuate the zip code second.',
  },
  {
    id: 'siege_grapple',
    name: 'Siege Grapple-Chain',
    rarity: 'rare',
    tag: 'HARV',
    icon: '⛓',
    maxStacks: 3,
    description: 'Harv’s first enemy impact each turn yanks 2 (+1/stack) nearby enemies violently inward for instant chain slams.',
    flavor: 'Come over here and inspect my fender.',
  },
  {
    id: 'quantum_inkwell',
    name: 'Quantum Inkwell',
    rarity: 'legendary',
    tag: 'AIS',
    icon: '✒',
    maxStacks: 2,
    description: 'Ais applies TWO Pigment reactions in rapid succession—coating targets with her active Pigment AND triggering a bonus Cobalt/Crimson splash!',
    flavor: 'Observed in two colors until it hits your face.',
  },
  {
    id: 'mirror_shield',
    name: 'Mirror-Shield Chassis',
    rarity: 'rare',
    tag: 'RELIC',
    icon: '🪞',
    maxStacks: 3,
    description: 'Whenever Party Shield blocks enemy damage, reflect 250% (+100%/stack) of the blocked amount onto a random foe.',
    flavor: 'Polished chrome doubles as medieval legal defense.',
  },
  {
    id: 'ricochet_capacitor',
    name: 'Ricochet Capacitor',
    rarity: 'common',
    tag: 'SYNERGY',
    icon: '🔋',
    maxStacks: 4,
    description: 'Each wall or obstacle bounce stores +16% (+8%/stack) damage for the hero’s next enemy impact!',
    flavor: 'Banking shots like compound interest.',
  },
  {
    id: 'phoenix_exhaust',
    name: 'Phoenix Muffler',
    rarity: 'legendary',
    tag: 'HARV',
    icon: '🔥',
    maxStacks: 1,
    description: 'Once per battle, fatal damage instead restores 35% Party HP and scorches ALL enemies for 95 damage!',
    flavor: 'Backfires loud enough to wake the previous dynasty.',
  },
  {
    id: 'bumper_barony',
    name: 'Bumper Barony',
    rarity: 'common',
    tag: 'SYNERGY',
    icon: '❖',
    maxStacks: 3,
    description: 'Bouncing off any barricade, prism, or pendulum fires 2 (+1/stack) homing Chromatic Shards at nearby foes.',
    flavor: 'Every obstacle is secretly an ally with bad posture.',
  },
  {
    id: 'golden_gearbox',
    name: 'Golden Gearbox',
    rarity: 'rare',
    tag: 'RELIC',
    icon: '⚙',
    maxStacks: 3,
    description: 'Gain +1% total damage per 5 Aether-Cogs you currently hold (scales per stack, up to +120% per stack!).',
    flavor: 'Turns out money CAN buy kinetic energy.',
  },
  {
    id: 'chromatic_siphon',
    name: 'Chromatic Siphon',
    rarity: 'common',
    tag: 'AIS',
    icon: '💧',
    maxStacks: 3,
    description: 'Triggering any Pigment Reaction restores +4 Shield and +2 Party HP per stack.',
    flavor: 'Fresh paint heals almost everything except toll tickets.',
  },
  {
    id: 'twin_comet',
    name: 'Twin-Comet Resonance',
    rarity: 'legendary',
    tag: 'SYNERGY',
    icon: '☄',
    maxStacks: 2,
    description: 'Resonance Combos blast a piercing Solar Beam through the nearest enemy for 85 (+55/stack) damage!',
    flavor: 'Two heroes enter, one orbital strike leaves.',
  },
  {
    id: 'relic_crown_breaker',
    name: 'Crown-Breaker Piston',
    rarity: 'legendary',
    tag: 'RELIC',
    icon: '👑',
    maxStacks: 1,
    unlockCost: 145,
    description: 'Deal +45% damage to Bosses, Secret Bosses & Elites. Resonance Combos shred 18 Armor off all enemies!',
    flavor: 'Forged specifically for overturning monarchies.',
  },
  {
    id: 'relic_prism_lens',
    name: 'Archivist’s Prism-Lens',
    rarity: 'legendary',
    tag: 'RELIC',
    icon: '🔮',
    maxStacks: 1,
    unlockCost: 175,
    description: 'Chromatic Afterimages deal ×2.0 damage, and defeating any enemy spawns 2 homing Afterimages!',
    flavor: 'Refracts one defeat into a chain reaction.',
  },
];

export function getSkillById(id: string): SkillDef | undefined {
  return SKILL_POOL.find((s) => s.id === id);
}

export function rollDraftChoices(
  currentSkills: Record<string, number>,
  meta: MetaProgress,
  isBossReward: boolean
): SkillDef[] {
  const eligible = SKILL_POOL.filter((skill) => {
    const owned = currentSkills[skill.id] ?? 0;
    if (owned >= skill.maxStacks) return false;
    if (skill.unlockCost && !meta.unlockedRelics.includes(skill.id)) return false;
    return true;
  });

  if (eligible.length <= 3) return [...eligible];

  const picked: SkillDef[] = [];
  const pool = [...eligible];

  for (let i = 0; i < 3 && pool.length > 0; i++) {
    // Weighted by rarity (boss rewards dramatically boost rare/legendary odds!)
    const weights = pool.map((s) => {
      if (isBossReward) {
        if (s.rarity === 'legendary') return 3.2;
        if (s.rarity === 'rare') return 2.8;
        return 1.0;
      }
      if (s.rarity === 'legendary') return 0.9;
      if (s.rarity === 'rare') return 2.0;
      return 3.2;
    });

    const total = weights.reduce((a, b) => a + b, 0);
    let r = Math.random() * total;
    let idx = 0;
    for (let j = 0; j < pool.length; j++) {
      r -= weights[j];
      if (r <= 0) {
        idx = j;
        break;
      }
    }
    picked.push(pool[idx]);
    pool.splice(idx, 1);
  }

  return picked;
}
