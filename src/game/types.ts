export interface Vec2 {
  x: number;
  y: number;
}

export type HeroId = 'harv' | 'ais' | 'lil';

export type CompanionId = 'pea';

export type LilStance = 'pounce' | 'foxfire' | 'howl';

export type PigmentType = 'crimson' | 'cobalt' | 'amber' | 'viridian' | 'violet' | 'obsidian';

export type EngineModId =
  | 'siege_v2'
  | 'turbocharger'
  | 'ram_plow'
  | 'scorch_jet'
  | 'resonance_dynamo';

export type WorldMode = 'realm' | 'hell' | 'endless';

export type BiomeId =
  | 'turnpike'
  | 'bazaar'
  | 'citadel'
  | 'foundry'
  | 'scriptorium'
  | 'hell_freeway'
  | 'hell_maze'
  | 'hell_furnace'
  | 'hell_throne';

export type Language = 'en' | 'nl';

export type GameScreen =
  | 'title'
  | 'forge'
  | 'achievements'
  | 'world_map'
  | 'playing'
  | 'draft'
  | 'shop'
  | 'event'
  | 'rest'
  | 'treasure'
  | 'victory'
  | 'defeat';

export type TurnPhase =
  | 'aim'
  | 'launch'
  | 'enemy_turn'
  | 'stage_clear'
  | 'exit_select';

export type MapNodeType =
  | 'combat'
  | 'elite'
  | 'event'
  | 'shop'
  | 'rest'
  | 'treasure'
  | 'boss'
  | 'secret';

export interface WorldMapNode {
  id: string;
  act: number;
  row: number;
  xRatio: number; // 0.18..0.82 for crisp tree layout
  type: MapNodeType;
  nextIds: string[];
  visited: boolean;
  cleared: boolean;
  stageVariant: number; // 0 or 1 combat blueprint index within the act
}

export interface WorldMapAct {
  actIndex: number;
  biome: BiomeId;
  nodes: WorldMapNode[];
  currentNodeId: string;
}

export interface ExitGate {
  nodeId: string;
  nodeType: MapNodeType;
  side?: 'top' | 'left' | 'right'; // 'top' default; 'left'/'right' for hidden Secret Rift side doors!
  x: number; // center X on top wall (or wall X for side doors)
  y?: number; // center Y for side doors
  width: number; // opening length along the wall
  color: string;
  icon: string;
  labelEn: string;
  labelNl: string;
  isSecretDoor?: boolean;
}

export interface ShopOffer {
  id: string;
  kind: 'relic' | 'heal' | 'upgrade' | 'reroll';
  skillId?: string;
  price: number;
  bought: boolean;
}

export interface ToastNotification {
  id: string;
  icon: string;
  title: string;
  subtitle?: string;
  accent: string;
  life: number;
  maxLife: number;
}

export interface BonusCogOrb {
  id: string;
  x: number;
  y: number;
  radius: number;
  value: number;
  collected: boolean;
}

export interface WorldEventChoice {
  id: string;
  label: Record<Language, string>;
  hint: Record<Language, string>;
  costCogs?: number;
}

export interface WorldEventDef {
  id: string;
  icon: string;
  title: Record<Language, string>;
  body: Record<Language, string>;
  choices: WorldEventChoice[];
}

export type WallSide = 'left' | 'right' | 'top' | 'bottom';

export type ObstacleKind =
  | 'bumper_rect'
  | 'prism_pillar'
  | 'oil_slick'
  | 'teleporter'
  | 'laser_moat'
  | 'pendulum'
  | 'exit_peg';

export interface ArenaBounds {
  left: number;
  right: number;
  top: number;
  bottom: number;
}

export interface ArenaObstacle {
  id: string;
  kind: ObstacleKind;
  x: number;
  y: number;
  // For rect / laser_moat
  w?: number;
  h?: number;
  // For circles (prism_pillar, oil_slick, teleporter, pendulum bob)
  radius?: number;
  // For teleporters
  pairId?: string;
  color?: string;
  // For pendulum
  anchorX?: number;
  anchorY?: number;
  armLength?: number;
  angle?: number;
  angularSpeed?: number;
  // For laser moat
  active?: boolean;
  damage?: number;
  // Visual pulse
  hitFlash?: number;
  label?: string;
}

export interface PhysicsBody {
  id: string;
  kind: 'hero' | 'enemy' | 'afterimage' | 'pea';
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  mass: number;
  restitution: number;
  friction: number;
  active: boolean;
  bounces: number;
  maxBounces: number;
  teleportCooldown: number;
  laserCooldown: number;
  pendulumCooldown?: number;
  immovable?: boolean;
}

export interface PeaEntity extends PhysicsBody {
  kind: 'pea';
  cloneIndex: number;
  hitCooldown: number;
  hitFlash: number;
  teleportAnim: number;
}

export interface HeroEntity extends PhysicsBody {
  kind: 'hero';
  heroId: HeroId;
  name: string;
  title: string;
  angle: number;
  baseSpeed: number;
  baseDamage: number;
  // Ais active pigment or Harv's coated pigment from Resonance
  activePigment: PigmentType;
  coatedPigment: PigmentType | null;
  coatedTurns: number;
  // Lil's active feral stance
  lilStance: LilStance;
  // Buff granted when bouncing off Pea!
  peaBoostCharges: number;
  // Visual state
  hitFlash: number;
  resonanceGlow: number;
  lastTrailX: number;
  lastTrailY: number;
  wasLaunchedThisTurn: boolean;
}

export type EnemyArchetype =
  | 'highwayman'
  | 'steam_goblin'
  | 'toll_juggernaut'
  | 'signal_mage'
  | 'drone_hawk'
  | 'algorithmancer'
  | 'mecha_guard'
  | 'shield_node'
  | 'sovereign_engine'
  | 'magma_smith'
  | 'boiler_hound'
  | 'crucible_colossus'
  | 'arch_censor'
  | 'chrono_sentinel'
  | 'eternal_archivist'
  | 'phantom_collector'
  | 'glitch_scribe'
  | 'gilded_automaton'
  | 'hell_imp'
  | 'sulfur_knight'
  | 'cerberus_hound'
  | 'contract_demon'
  | 'cinder_drone'
  | 'mammon_warden'
  | 'abyssal_juggernaut'
  | 'infernal_engine'
  | 'the_devil';

export type EnemyIntentType =
  | 'melee_cleave'
  | 'charge_line'
  | 'bomb_lob'
  | 'laser_beam'
  | 'summon'
  | 'grid_strike'
  | 'shield_wall'
  | 'overclock_nova';

export type EliteAffix = 'armored' | 'volatile' | 'swift' | 'thorns';

export interface EnemyIntent {
  type: EnemyIntentType;
  damage: number;
  targetX: number;
  targetY: number;
  angle: number;
  radius?: number;
  width?: number;
  range?: number;
  description: string;
  summonKind?: EnemyArchetype;
  armorGain?: number;
  gridCells?: Array<{ x: number; y: number; r: number }>;
}

export interface EnemyEntity extends PhysicsBody {
  kind: 'enemy';
  archetype: EnemyArchetype;
  name: string;
  lore: string;
  isBoss: boolean;
  isElite: boolean;
  affix?: EliteAffix;
  hp: number;
  maxHp: number;
  armor: number;
  maxArmor: number;
  pigment: PigmentType | null;
  pigmentStacks: number;
  poisonTurns: number;
  bleedStacks: number;
  intent: EnemyIntent;
  intentIndex: number;
  phase: number; // for multi-phase bosses
  hitFlash: number;
  squash: number;
  facing: number;
  cogReward: number;
  wallSlamCooldown: number;
  exhaustCooldown: number;
}

export interface AfterimageEntity extends PhysicsBody {
  kind: 'afterimage';
  pigment: PigmentType;
  damage: number;
  life: number;
  maxLife: number;
  hitIds: Set<string>;
}

export interface ExhaustNode {
  x: number;
  y: number;
  radius: number;
  damage: number;
  life: number;
  maxLife: number;
  pigment: PigmentType | null;
  ignited: boolean;
}

export interface PaintedWallSegment {
  side: WallSide;
  pos: number; // x for top/bottom, y for left/right
  length: number;
  pigment: PigmentType;
  life: number;
}

export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  color: string;
  alpha: number;
  life: number;
  maxLife: number;
  drag: number;
  glow?: boolean;
  shape?: 'circle' | 'spark' | 'ring' | 'shard';
  rotation?: number;
  vRot?: number;
}

export interface LightningArc {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  color: string;
  life: number;
  maxLife: number;
  points: Vec2[];
}

export interface FloatingText {
  x: number;
  y: number;
  vy: number;
  text: string;
  subtext?: string;
  color: string;
  scale: number;
  life: number;
  maxLife: number;
  isCrit?: boolean;
}

export interface ShockwaveRing {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  color: string;
  lineWidth: number;
  life: number;
  maxLife: number;
}

export interface FloorDecal {
  kind: 'splatter' | 'skid' | 'scorch';
  x: number;
  y: number;
  x2?: number;
  y2?: number;
  radius: number;
  color: string;
  alpha: number;
  seed: number;
}

export type SkillRarity = 'common' | 'rare' | 'legendary';

export interface SkillDef {
  id: string;
  name: string;
  rarity: SkillRarity;
  tag: 'HARV' | 'AIS' | 'LIL' | 'PEA' | 'SYNERGY' | 'RELIC';
  description: string;
  flavor: string;
  maxStacks: number;
  unlockCost?: number; // If defined, must be unlocked in Forge & Palette first
  requiredAchievement?: string; // If defined, only purchasable in Forge & Palette after unlocking this achievement!
  requiresHero?: HeroId | 'pea'; // Only rolls in drafts when this character is in the active squad!
  icon: string;
}

export interface AchievementDef {
  id: string;
  category: 'story' | 'trick';
  icon: string;
  title: Record<Language, string>;
  hint: Record<Language, string>;
  unlocksRelicId: string;
}

export interface RunSkillStack {
  id: string;
  stacks: number;
}

export interface MetaUpgradeDef {
  id: string;
  name: string;
  category: 'forge' | 'palette';
  description: string;
  maxLevel: number;
  baseCost: number;
  costStep: number;
}

export interface MetaProgress {
  cogs: number;
  totalRuns: number;
  victories: number;
  highestAscensionUnlocked: number;
  selectedAscension: number;
  upgrades: Record<string, number>;
  unlockedPigments: PigmentType[];
  selectedStartingPigment: PigmentType;
  unlockedEngineMods: EngineModId[];
  selectedEngineMod: EngineModId;
  unlockedRelics: string[];
  muted: boolean;
  language: Language;
  showStory: boolean;
  tutorialCompleted: boolean;
  tutorialSkipped: boolean;
  seenCharTutorials: string[];
  unlockedHeroes: HeroId[];
  selectedDuo: [HeroId, HeroId];
  peaUnlocked: boolean;
  peaEquipped: boolean;
  trueVictories: number;
  secretBossesDefeated: string[];
  discoveredBiomes: BiomeId[];
  hellUnlocked: boolean;
  hellAct4Unlocked: boolean;
  devilDefeated: boolean;
  endlessUnlocked: boolean;
  bestEndlessAct: number;
  bestEndlessEncounters: number;
  selectedWorldMode: WorldMode;
  achievements: string[];
}

export interface StageBlueprint {
  biome: BiomeId;
  biomeName: string;
  stageIndex: number; // 0..8 (3 per biome)
  stageLabel: string; // e.g., "1-1", "1-2", "1-BOSS"
  title: string;
  subtitle: string;
  isBoss: boolean;
  parTurns: number;
  obstacles: ArenaObstacle[];
  spawns: Array<{
    archetype: EnemyArchetype;
    x: number;
    y: number;
    isElite?: boolean;
  }>;
}

export interface TrajectoryResult {
  points: Vec2[];
  bouncePoint: Vec2 | null;
  firstHitBodyId: string | null;
  firstHitKind: 'enemy' | 'ally' | 'pea' | null;
  firstHitPoint: Vec2 | null;
  hitGateId?: string | null;
}

export interface StoryLine {
  speaker: 'harv' | 'ais' | 'lil' | 'pea' | 'narrator' | 'boss';
  speakerName: Record<Language, string>;
  portraitIcon: string;
  accentColor: string;
  text: Record<Language, string>;
}

export interface StorySequence {
  id: string;
  title: Record<Language, string>;
  lines: StoryLine[];
}

export interface TutorialState {
  active: boolean;
  step: number; // 0..4
  stepCompleted: boolean;
  coachHidden?: boolean;
  inspectedEnemy: boolean;
  resonanceDone: boolean;
  pigmentDone: boolean;
}

export interface RunState {
  screen: GameScreen;
  phase: TurnPhase;
  ascension: number;
  stageIndex: number;
  turnNumber: number;
  partyHp: number;
  partyMaxHp: number;
  partyShield: number;
  gold: number; // Mid-run currency spent in Shops, Events & Shrines
  goldEarnedThisRun: number;
  cogsEarnedThisRun: number; // Meta currency spent in Forge & Palette between runs
  selectedHero: HeroId;
  lastLaunchedHero: HeroId | null;
  lockedHero: HeroId | null; // Mandatory alternation: the hero who just acted rests this turn
  tagTeamReady: boolean;
  resonanceCharge: number; // Charges when either hero hits an enemy; resets per battle
  resonanceMaxCharge: number;
  comboCount: number;
  turnDamageDealt: number;
  resonanceTriggeredThisTurn: boolean;
  skills: Record<string, number>;
  draftChoices: SkillDef[];
  shopOffers: ShopOffer[];
  rerollsLeft: number;
  inspectedEnemyId: string | null;
  bannerText: string | null;
  bannerSubtext: string | null;
  bannerTimer: number;
  activeStory: StorySequence | null;
  storyLineIndex: number;
  tutorial: TutorialState;
  worldMap: WorldMapAct | null;
  actIndex: number; // 0..3
  awaitingActStart: boolean;
  unlockedNextAscension: boolean;
  currentNodeType: MapNodeType;
  pendingPostDraftExit: boolean;
  activeEvent: WorldEventDef | null;
  eventResultText: string | null;
  treasureCogsAwarded: number;
  treasureGoldAwarded: number;
  usedEventIds: string[];
  hasChromaticKey: boolean;
  secretRiftSeenThisRun: boolean;
  phoenixUsedThisBattle: boolean;
  ricochetChargeStacks: number;
  reactionCountThisTurn: number;
  secretActEntered: boolean;
  worldMode: WorldMode;
  endlessEncountersCleared: number;
  tookHpDamageThisBattle: boolean;
  resonanceCountThisBattle: number;
  reviveUsedThisRun: boolean;
  adDraftRerollUsedThisDraft: boolean;
  adDoubleCogsClaimed: boolean;
  stageClearSummary: {
    goldGained: number;
    cogsGained: number;
    underPar: boolean;
    turns: number;
    par: number;
    isSecretBoss: boolean;
  } | null;
  pendingPostStoryAction?: 'victory_archivist' | 'victory_devil' | null;
  endReason?: string;
}

export interface SavedRunSnapshot {
  version: number;
  savedAt: number;
  run: RunState;
  currentStage: StageBlueprint;
  heroes: HeroEntity[];
  peas?: PeaEntity[];
  enemies: EnemyEntity[];
  obstacles: ArenaObstacle[];
  exitGates: ExitGate[];
  bonusOrbs: BonusCogOrb[];
}
