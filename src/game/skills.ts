import type { HeroId, Language, MetaProgress, SkillDef } from './types';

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
    description: 'Defeating an enemy heals Party HP by 5 (+3/stack) and grants +6 Gold Crowns.',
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
    unlockCost: 220,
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
    unlockCost: 260,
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
    unlockCost: 300,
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
    icon: '🪙',
    maxStacks: 3,
    description: 'Gain +1% total damage per 4 Gold Crowns you currently hold (up to +120% per stack!).',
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
  // === 12 ACHIEVEMENT-GATED SHOP RELICS ===
  {
    id: 'relic_sovereign_supercharger',
    name: 'Sovereign Supercharger',
    rarity: 'legendary',
    tag: 'RELIC',
    icon: '👑',
    maxStacks: 1,
    unlockCost: 220,
    requiredAchievement: 'ach_first_crown',
    description: 'Both heroes gain +28% total collision damage and +2 max bounces permanently during the run.',
    flavor: 'Salvaged straight off the V-16 royal manifold.',
  },
  {
    id: 'relic_molten_treads',
    name: 'Molten Forge-Treads',
    rarity: 'legendary',
    tag: 'HARV',
    icon: '🌋',
    maxStacks: 1,
    unlockCost: 240,
    requiredAchievement: 'ach_foundry_breaker',
    description: 'Harv’s Scorched Exhaust deals ×2.0 damage and leaves blazing magma pools lasting twice as long!',
    flavor: 'Leaves glowing footprints in solid basalt.',
  },
  {
    id: 'relic_rift_stabilizer',
    name: 'Rift Stabilizer',
    rarity: 'legendary',
    tag: 'SYNERGY',
    icon: '🌌',
    maxStacks: 1,
    unlockCost: 250,
    requiredAchievement: 'ach_secret_hunter',
    description: 'Teleporting or bouncing off Prism Pillars unleashes a 65-DMG Astral Pulse around the hero and grants +10 Shield.',
    flavor: 'Keeps both wheels firmly inside at least two dimensions.',
  },
  {
    id: 'relic_chronicle_bookmark',
    name: 'Chronicle Bookmark',
    rarity: 'legendary',
    tag: 'RELIC',
    icon: '📖',
    maxStacks: 1,
    unlockCost: 310,
    requiredAchievement: 'ach_archivist_bane',
    description: 'Start every battle with +25 Shield and gain +10% Crit chance across all attacks.',
    flavor: 'Dog-eared right at the part where the heroes win.',
  },
  {
    id: 'relic_brimstone_carburetor',
    name: 'Brimstone Carburetor',
    rarity: 'legendary',
    tag: 'HARV',
    icon: '🔥',
    maxStacks: 1,
    unlockCost: 360,
    requiredAchievement: 'ach_hell_rider',
    description: 'Harv’s velocity damage scales ×1.55 higher and launching Harv ignites nearby foes for 45 Hellfire damage!',
    flavor: 'Runs exclusively on 666-octane sulfur vapor.',
  },
  {
    id: 'relic_devils_pinkslip',
    name: 'The Devil’s Pink Slip',
    rarity: 'legendary',
    tag: 'RELIC',
    icon: '😈',
    maxStacks: 1,
    unlockCost: 450,
    requiredAchievement: 'ach_devil_slayer',
    description: 'All damage ×1.35, +20% Crit chance, and every Resonance Combo unleashes a free Chromatic Supernova!',
    flavor: 'Signed in wax, blood, and fine-print notary ink.',
  },
  {
    id: 'relic_domino_crown',
    name: 'Pinball Emperor’s Crown',
    rarity: 'legendary',
    tag: 'SYNERGY',
    icon: '🎱',
    maxStacks: 1,
    unlockCost: 240,
    requiredAchievement: 'ach_combo_10',
    description: 'Every hit at 5× Combo or higher triggers a 45-DMG shockwave blast around the struck enemy!',
    flavor: 'Tilt warnings are for amateurs.',
  },
  {
    id: 'relic_harmonic_tuning_fork',
    name: 'Harmonic Tuning Fork',
    rarity: 'legendary',
    tag: 'SYNERGY',
    icon: '⚡',
    maxStacks: 1,
    unlockCost: 260,
    requiredAchievement: 'ach_resonance_master',
    description: 'Resonance Combos grant BOTH heroes +35% speed, +14 Shield, and reset their bounce counter to 0!',
    flavor: 'Rings in the exact key of vehicular mayhem.',
  },
  {
    id: 'relic_untouchable_halo',
    name: 'Untouchable Halo',
    rarity: 'legendary',
    tag: 'RELIC',
    icon: '🛡',
    maxStacks: 1,
    unlockCost: 280,
    requiredAchievement: 'ach_flawless_boss',
    description: 'Start every turn with +18 Shield and deal +30% bonus damage while Party HP is full!',
    flavor: 'Pristine chrome, zero dents.',
  },
  {
    id: 'relic_anvil_walls',
    name: 'Anvil-Plated Arena Walls',
    rarity: 'rare',
    tag: 'HARV',
    icon: '💥',
    maxStacks: 1,
    unlockCost: 190,
    requiredAchievement: 'ach_wall_slammer',
    description: 'Enemy Wall Slams deal ×2.5 damage and shred 14 Armor on every wall impact!',
    flavor: 'The walls have been upgraded to cast iron.',
  },
  {
    id: 'relic_prismatic_cauldron',
    name: 'Prismatic Cauldron',
    rarity: 'legendary',
    tag: 'AIS',
    icon: '🎨',
    maxStacks: 1,
    unlockCost: 260,
    requiredAchievement: 'ach_chromatic_chain',
    description: 'Every Pigment Reaction automatically coats the nearest unpainted enemy with a Volatile Pigment!',
    flavor: 'Never runs dry, never stays inside the lines.',
  },
  {
    id: 'relic_mint_press',
    name: 'Imperial Mint Press',
    rarity: 'rare',
    tag: 'RELIC',
    icon: '🪙',
    maxStacks: 1,
    unlockCost: 220,
    requiredAchievement: 'ach_cog_baron',
    description: 'Defeating any enemy grants +60% bonus Gold Crowns & Aether-Cogs and restores +3 Party HP.',
    flavor: 'Prints shiny legal tender straight from defeated foes.',
  },
  // === NEW RESONANCE-CHARGE & META-UNLOCK RELICS ===
  {
    id: 'dynamo_alternator',
    name: 'Dynamo Alternator',
    rarity: 'rare',
    tag: 'SYNERGY',
    icon: '⚡',
    maxStacks: 2,
    description: 'Reduces Resonance Charge needed by -1 per stack (3 → 2 → 1 enemy hit!) and grants +15% Resonance damage.',
    flavor: 'Short-circuits directly from bumper to bumper.',
  },
  {
    id: 'relic_precharged_cap',
    name: 'Pre-Charged Capacitor',
    rarity: 'legendary',
    tag: 'SYNERGY',
    icon: '🔋',
    maxStacks: 1,
    unlockCost: 165,
    description: 'Start EVERY battle at FULL Resonance Charge (ready on Turn 1!) and +10% Resonance shockwave radius.',
    flavor: 'Kept topped off by Harv’s idle exhaust.',
  },
  {
    id: 'relic_echo_capacitor',
    name: 'Overcharged Flywheel',
    rarity: 'rare',
    tag: 'SYNERGY',
    icon: '⟳',
    maxStacks: 2,
    unlockCost: 180,
    description: 'Triggering a Resonance Combo immediately refunds +1 Resonance Charge per stack and boosts shockwave damage +25%.',
    flavor: 'Half the charge, double the collateral.',
  },
  {
    id: 'relic_field_medic_kit',
    name: 'Squire’s Field-Kit',
    rarity: 'rare',
    tag: 'RELIC',
    icon: '🩹',
    maxStacks: 3,
    unlockCost: 120,
    description: 'Restores 12 (+8/stack) Party HP after clearing every combat arena!',
    flavor: 'Duct tape, salve, and optimistic welding.',
  },
  {
    id: 'relic_tinker_vip_card',
    name: 'Tinker’s Guild Pass',
    rarity: 'rare',
    tag: 'RELIC',
    icon: '🏷',
    maxStacks: 1,
    unlockCost: 145,
    description: 'All mid-run Wandering Tinker Shop prices are 30% cheaper and start each run with +1 Draft Reroll!',
    flavor: 'Stolen off a notary who wasn’t looking.',
  },
  {
    id: 'relic_bounty_ledger',
    name: 'Highwayman’s Ledger',
    rarity: 'rare',
    tag: 'RELIC',
    icon: '💰',
    maxStacks: 2,
    unlockCost: 175,
    description: 'Earn +35% (+25%/stack) more Gold Crowns from every battle and Vault!',
    flavor: 'Collect the tolls yourself for a change.',
  },
  // === LIL (FERAL FOXLET) & PEA (PEANUT COMPANION) SIGNATURE RELICS ===
  {
    id: 'relic_peanut_pod',
    name: 'Twin-Shell Peanut Pod',
    rarity: 'legendary',
    tag: 'PEA',
    icon: '🥜',
    maxStacks: 3,
    requiresHero: 'pea',
    description: 'MULTIPLIES PEA! Spawns +1 extra teleporting Pea on the arena board per stack (up to 4 Peas!) & +20% Pea boost damage!',
    flavor: 'One peanut is a snack. Four peanuts are an orbital accelerator.',
  },
  {
    id: 'roasted_peanuts',
    name: 'Honey-Roasted Ricochet',
    rarity: 'rare',
    tag: 'PEA',
    icon: '✨',
    maxStacks: 3,
    requiresHero: 'pea',
    description: 'Bouncing off Pea launches 3 (+1/stack) crunchy Nut-Shell Shards at foes and restores +4 (+2/stack) Party HP!',
    flavor: 'Sweet, salty, and mildly explosive.',
  },
  {
    id: 'wild_pounce_claws',
    name: 'Razor Foxlet Claws',
    rarity: 'common',
    tag: 'LIL',
    icon: '🦊',
    maxStacks: 3,
    requiresHero: 'lil',
    description: 'Lil’s high-speed hits slash TWICE (+40%/stack second-claw damage) and gain +18% Crit chance!',
    flavor: 'Too cute to block, too fast to dodge.',
  },
  {
    id: 'feral_pack_howl',
    name: 'Feral Pack Howl',
    rarity: 'rare',
    tag: 'LIL',
    icon: '🐾',
    maxStacks: 3,
    requiresHero: 'lil',
    description: 'Lil’s Feral Bleed stacks deal +65% damage per stack and spread 2 Bleed stacks to nearby foes on kill!',
    flavor: 'The whole forest echoes when a tiny foxlet roars.',
  },
  {
    id: 'foxfire_tails',
    name: 'Nine-Tail Foxfire',
    rarity: 'legendary',
    tag: 'LIL',
    icon: '🔥',
    maxStacks: 2,
    requiresHero: 'lil',
    description: 'Every 3rd bounce by Lil erupts in a blazing Foxfire Burst (50×stack DMG in 145px) and grants +1 Resonance Charge!',
    flavor: 'Leaves shimmering emerald-gold sparks on every cobblestone.',
  },
];

/**
 * Returns an exact, clear before -> after preview string when leveling up an owned skill/relic!
 */
export function getSkillUpgradePreview(
  skillId: string,
  curLvl: number,
  lang: Language
): string | null {
  if (curLvl <= 0) return null;
  const next = curLvl + 1;
  const nl = lang === 'nl';
  switch (skillId) {
    case 'prismatic_echo':
      return nl ? `Nabeelden/stuiter: ${curLvl * 2} → ${next * 2}` : `Afterimages/bounce: ${curLvl * 2} → ${next * 2}`;
    case 'perpetual_resonance':
      return nl
        ? `Gratis stuiters: +${curLvl * 2} → +${next * 2} • Schokgolf: +${curLvl * 45}% → +${next * 45}%`
        : `Free bounces: +${curLvl * 2} → +${next * 2} • Shockwave: +${curLvl * 45}% → +${next * 45}%`;
    case 'wall_slam_detonation':
      return nl
        ? `Muur-explosie: ${38 + (curLvl - 1) * 20}% → ${38 + (next - 1) * 20}% Max HP`
        : `Wall Blast: ${38 + (curLvl - 1) * 20}% → ${38 + (next - 1) * 20}% Max HP`;
    case 'catalytic_ignition':
      return nl
        ? `Ontsteking: ${(1.5 + curLvl * 0.6).toFixed(1)}× → ${(1.5 + next * 0.6).toFixed(1)}× schade`
        : `Ignition Mult: ${(1.5 + curLvl * 0.6).toFixed(1)}× → ${(1.5 + next * 0.6).toFixed(1)}× dmg`;
    case 'billiard_baron':
      return nl
        ? `Combo-groei/treffer: ×${(1 + 0.22 * curLvl).toFixed(2)} → ×${(1 + 0.22 * next).toFixed(2)}`
        : `Combo Mult/hit: ×${(1 + 0.22 * curLvl).toFixed(2)} → ×${(1 + 0.22 * next).toFixed(2)}`;
    case 'pinball_monarch':
      return nl
        ? `Stuiter-snelheid: +${curLvl * 10}% → +${next * 10}% • Schade: +${curLvl * 18}% → +${next * 18}%`
        : `Bounce Speed: +${curLvl * 10}% → +${next * 10}% • Dmg/bounce: +${curLvl * 18}% → +${next * 18}%`;
    case 'chromatic_cascade':
      return nl
        ? `Verspreiding: ${1 + curLvl} → ${1 + next} vijanden • Reactie: +${curLvl * 30}% → +${next * 30}%`
        : `Spread: ${1 + curLvl} → ${1 + next} foes • Reaction dmg: +${curLvl * 30}% → +${next * 30}%`;
    case 'nitro_overdrive':
      return nl
        ? `Snelheid-schaal: ×${Math.pow(1.45, curLvl).toFixed(2)} → ×${Math.pow(1.45, next).toFixed(2)}`
        : `Velocity Scaling: ×${Math.pow(1.45, curLvl).toFixed(2)} → ×${Math.pow(1.45, next).toFixed(2)}`;
    case 'tag_team_frenzy':
      return nl
        ? `Estafette: +${25 + curLvl * 35}% → +${25 + next * 35}% DMG • Schild: +${curLvl * 8} → +${next * 8}`
        : `Relay Dmg: +${25 + curLvl * 35}% → +${25 + next * 35}% • Shield: +${curLvl * 8} → +${next * 8}`;
    case 'wax_seal_aegis':
      return nl
        ? `Schild/beurt: +${10 + (curLvl - 1) * 8} → +${10 + (next - 1) * 8}`
        : `Shield/turn: +${10 + (curLvl - 1) * 8} → +${10 + (next - 1) * 8}`;
    case 'scrap_vampirism':
      return nl
        ? `Genezing/kill: +${5 + (curLvl - 1) * 3} → +${5 + (next - 1) * 3} HP • Goud: +${curLvl * 6} → +${next * 6}`
        : `Heal/kill: +${5 + (curLvl - 1) * 3} → +${5 + (next - 1) * 3} HP • Gold: +${curLvl * 6} → +${next * 6}`;
    case 'voltaic_axle':
      return nl
        ? `Bliksem-doelen: ${curLvl} → ${next} nabije vijanden`
        : `Lightning targets: ${curLvl} → ${next} nearby foes`;
    case 'pigment_bombard':
      return nl
        ? `Ais max stuiters: +${curLvl * 2} → +${next * 2}`
        : `Ais max bounces: +${curLvl * 2} → +${next * 2}`;
    case 'double_shift':
      return nl
        ? `Snelheid: +${curLvl * 22}% → +${next * 22}% • Terugslag: +${curLvl * 30}% → +${next * 30}%`
        : `Launch Speed: +${curLvl * 22}% → +${next * 22}% • Knockback: +${curLvl * 30}% → +${next * 30}%`;
    case 'exhaust_furnace':
      return nl
        ? `Uitlaatschade: +${curLvl * 70}% → +${next * 70}% • Breedte: +${curLvl * 16}% → +${next * 16}%`
        : `Exhaust Dmg: +${curLvl * 70}% → +${next * 70}% • Width: +${curLvl * 16}% → +${next * 16}%`;
    case 'chromatic_nova':
      return nl
        ? `Nova-schade: ${curLvl * 32} → ${next * 32} • Bereik: ${165 + curLvl * 22}px → ${165 + next * 22}px`
        : `Nova Dmg: ${curLvl * 32} → ${next * 32} • Radius: ${165 + curLvl * 22}px → ${165 + next * 22}px`;
    case 'domino_juggernaut':
      return nl
        ? `Bowlingschade: ${140 + (curLvl - 1) * 60}% → ${140 + (next - 1) * 60}%`
        : `Bowling Dmg: ${140 + (curLvl - 1) * 60}% → ${140 + (next - 1) * 60}%`;
    case 'painted_ricochet':
      return nl
        ? `Verfmuur-boost: +${curLvl * 30}% → +${next * 30}% snelheid`
        : `Painted Wall Boost: +${curLvl * 30}% → +${next * 30}% speed`;
    case 'crit_crankshaft':
      return nl
        ? `Krit-kans: +${curLvl * 22}% → +${next * 22}%`
        : `Crit Chance: +${curLvl * 22}% → +${next * 22}%`;
    case 'alchemist_overpressure':
      return nl
        ? `Reactieschade: +${curLvl * 25}% → +${next * 25}%`
        : `Reaction Dmg: +${curLvl * 25}% → +${next * 25}%`;
    case 'siege_grapple':
      return nl
        ? `Aangetrokken vijanden: ${1 + curLvl} → ${1 + next}`
        : `Enemies pulled: ${1 + curLvl} → ${1 + next}`;
    case 'quantum_inkwell':
      return nl
        ? `Tweede Pigment-kracht: ${curLvl * 75}% → ${next * 75}%`
        : `Secondary Splash Power: ${curLvl * 75}% → ${next * 75}%`;
    case 'mirror_shield':
      return nl
        ? `Weerkaatsing: ${250 + (curLvl - 1) * 100}% → ${250 + (next - 1) * 100}%`
        : `Reflect Dmg: ${250 + (curLvl - 1) * 100}% → ${250 + (next - 1) * 100}%`;
    case 'ricochet_capacitor':
      return nl
        ? `Schade per stuiter: +${16 + (curLvl - 1) * 8}% → +${16 + (next - 1) * 8}%`
        : `Stored Dmg/bounce: +${16 + (curLvl - 1) * 8}% → +${16 + (next - 1) * 8}%`;
    case 'bumper_barony':
      return nl
        ? `Scherven/obstakel: ${1 + curLvl} → ${1 + next}`
        : `Shards/obstacle: ${1 + curLvl} → ${1 + next}`;
    case 'golden_gearbox':
      return nl
        ? `Max schade-cap: +${curLvl * 120}% → +${next * 120}% (${curLvl}% → ${next}% / 4 Goud)`
        : `Scaling: +${curLvl}% → +${next}% per 4 Gold (Cap +${next * 120}%)`;
    case 'chromatic_siphon':
      return nl
        ? `Per reactie: +${curLvl * 4}→+${next * 4} Schild • +${curLvl * 2}→+${next * 2} HP`
        : `Per reaction: +${curLvl * 4}→+${next * 4} Shield • +${curLvl * 2}→+${next * 2} HP`;
    case 'twin_comet':
      return nl
        ? `Zonnestraal: ${85 + (curLvl - 1) * 55} → ${85 + (next - 1) * 55} DMG`
        : `Solar Beam: ${85 + (curLvl - 1) * 55} → ${85 + (next - 1) * 55} DMG`;
    case 'dynamo_alternator':
      return nl
        ? `Resonantie-lading nodig: ${Math.max(1, 3 - curLvl)} → ${Math.max(1, 3 - next)} treffers!`
        : `Resonance Charge needed: ${Math.max(1, 3 - curLvl)} → ${Math.max(1, 3 - next)} hit!`;
    case 'relic_echo_capacitor':
      return nl
        ? `Teruggave Resonantie-lading: +${curLvl} → +${next}`
        : `Resonance Charge Refund: +${curLvl} → +${next}`;
    case 'relic_field_medic_kit':
      return nl
        ? `Genezing na gevecht: +${12 + (curLvl - 1) * 8} → +${12 + (next - 1) * 8} HP`
        : `Post-battle heal: +${12 + (curLvl - 1) * 8} → +${12 + (next - 1) * 8} HP`;
    case 'relic_bounty_ledger':
      return nl
        ? `Extra Goud: +${35 + (curLvl - 1) * 25}% → +${35 + (next - 1) * 25}%`
        : `Bonus Gold: +${35 + (curLvl - 1) * 25}% → +${35 + (next - 1) * 25}%`;
    case 'relic_peanut_pod':
      return nl
        ? `Pea’s op het bord: ${1 + curLvl} → ${1 + next} • Boost-schade: +${curLvl * 20}% → +${next * 20}%`
        : `Peas on arena: ${1 + curLvl} → ${1 + next} • Boost Dmg: +${curLvl * 20}% → +${next * 20}%`;
    case 'roasted_peanuts':
      return nl
        ? `Noot-scherven: ${2 + curLvl} → ${2 + next} • Genezing: +${4 + (curLvl - 1) * 2} → +${4 + (next - 1) * 2} HP`
        : `Nut Shards: ${2 + curLvl} → ${2 + next} • Heal: +${4 + (curLvl - 1) * 2} → +${4 + (next - 1) * 2} HP`;
    case 'wild_pounce_claws':
      return nl
        ? `2e Klauw-schade: ${curLvl * 40}% → ${next * 40}% • Krit: +${curLvl * 18}% → +${next * 18}%`
        : `2nd Claw Dmg: ${curLvl * 40}% → ${next * 40}% • Crit: +${curLvl * 18}% → +${next * 18}%`;
    case 'feral_pack_howl':
      return nl
        ? `Bloedingsschade: +${curLvl * 65}% → +${next * 65}%`
        : `Bleed Damage: +${curLvl * 65}% → +${next * 65}%`;
    case 'foxfire_tails':
      return nl
        ? `Vossenvuur-explosie: ${curLvl * 50} → ${next * 50} DMG`
        : `Foxfire Burst: ${curLvl * 50} → ${next * 50} DMG`;
    default:
      return nl ? `Niveau ${curLvl} → ${next}` : `Rank ${curLvl} → ${next}`;
  }
}

export function getSkillById(id: string): SkillDef | undefined {
  return SKILL_POOL.find((s) => s.id === id);
}

export function rollDraftChoices(
  currentSkills: Record<string, number>,
  meta: MetaProgress,
  isBossReward: boolean,
  activeHeroes: HeroId[] = meta.selectedDuo,
  peaActive: boolean = meta.peaUnlocked && meta.peaEquipped
): SkillDef[] {
  const eligible = SKILL_POOL.filter((skill) => {
    const owned = currentSkills[skill.id] ?? 0;
    if (owned >= skill.maxStacks) return false;
    if (skill.unlockCost && !meta.unlockedRelics.includes(skill.id)) return false;
    if (skill.requiresHero) {
      if (skill.requiresHero === 'pea') {
        if (!peaActive) return false;
      } else if (!activeHeroes.includes(skill.requiresHero)) {
        return false;
      }
    }
    // Also filter out Harv-only or Ais-only tags if that hero isn't in your active duo!
    if (skill.tag === 'HARV' && !activeHeroes.includes('harv')) return false;
    if (skill.tag === 'AIS' && !activeHeroes.includes('ais')) return false;
    if (skill.tag === 'LIL' && !activeHeroes.includes('lil')) return false;
    if (skill.tag === 'PEA' && !peaActive) return false;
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
