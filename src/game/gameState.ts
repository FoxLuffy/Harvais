import { sfx } from '../audio/sfx';
import { monetization } from '../services/monetization';
import {
  ARENA_BOUNDS,
  CANVAS_HEIGHT,
  CANVAS_WIDTH,
  clamp,
  dist,
  norm,
  predictTrajectory,
  stepPhysics,
  updatePendulums,
} from '../engine/physics';
import type {
  BodyHitEvent,
  LaserHitEvent,
  ObstacleHitEvent,
  TeleportEvent,
  WallHitEvent,
} from '../engine/physics';
import { getAchievementById } from './achievements';
import {
  computeEnemyIntent,
  createEnemy,
  createHeroes,
  createPeaCompanion,
  createSquadHeroes,
  nextEntityId,
} from './entities';
import { rollWorldEvent } from './events';
import { SKILL_NL, STAGE_NL, t } from './i18n';
import {
  cloneStageBlueprint,
  getSecretStageIndex,
  getStageIndexForBiomeVariant,
} from './maps';
import {
  CHARACTER_UNLOCK_COSTS,
  clearActiveRunSnapshot,
  createDefaultMeta,
  ENGINE_MOD_CATALOG,
  getAscensionMultipliers,
  loadActiveRunSnapshot,
  loadMetaProgress,
  PIGMENT_CATALOG,
  resetAllStoredProgress,
  saveActiveRunSnapshot,
  saveMetaProgress,
} from './meta';
import { ArenaRenderer } from './renderer';
import { getSkillById, rollDraftChoices, SKILL_POOL } from './skills';
import {
  CHARACTER_TUTORIALS,
  DEVIL_INVITATION_CUTSCENE,
  DEVIL_TRUE_FINAL_ENDING_CUTSCENE,
  getPrologueForVictories,
  STAGE_STORIES,
} from './story';
import type {
  AfterimageEntity,
  ArenaObstacle,
  BiomeId,
  BonusCogOrb,
  EnemyEntity,
  ExhaustNode,
  ExitGate,
  FloatingText,
  HeroEntity,
  HeroId,
  Language,
  LightningArc,
  LilStance,
  MetaProgress,
  PaintedWallSegment,
  Particle,
  PeaEntity,
  PhysicsBody,
  PigmentType,
  RunState,
  SavedRunSnapshot,
  ShockwaveRing,
  ShopOffer,
  SkillDef,
  StageBlueprint,
  StorySequence,
  ToastNotification,
  TrajectoryResult,
  Vec2,
  WorldMode,
} from './types';
import {
  buildExitArenaPegsAndOrbs,
  buildExitGatesForNode,
  generateActMap,
  getMapNode,
} from './worldMap';

export type UIListener = () => void;

export class HarvaisGame {
  public meta: MetaProgress;
  public run: RunState;
  public savedRunPreview: SavedRunSnapshot | null = null;
  public currentStage: StageBlueprint;
  public heroes: HeroEntity[] = [];
  public peas: PeaEntity[] = [];
  public enemies: EnemyEntity[] = [];
  public obstacles: ArenaObstacle[] = [];
  public exitGates: ExitGate[] = [];
  public bonusOrbs: BonusCogOrb[] = [];
  public afterimages: AfterimageEntity[] = [];
  public exhaustNodes: ExhaustNode[] = [];
  public paintedWalls: PaintedWallSegment[] = [];
  public particles: Particle[] = [];
  public lightningArcs: LightningArc[] = [];
  public shockwaves: ShockwaveRing[] = [];
  public floatingTexts: FloatingText[] = [];
  public toasts: ToastNotification[] = [];

  private renderer: ArenaRenderer;
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private listeners = new Set<UIListener>();

  // Animation & feel state
  private time = 0;
  private lastFrameMs = 0;
  private hitStopTimer = 0;
  private shakeMag = 0;
  private shakeX = 0;
  private shakeY = 0;
  private launchElapsed = 0;
  private enemyTurnQueue: EnemyEntity[] = [];
  private enemyTurnDelay = 0;
  private stageClearDelay = 0;
  private firstHitEnemyIdThisTurn: string | null = null;
  private aisHitsThisTurn = 0;
  private totalBouncesThisTurn = 0;
  private tagTeamActiveThisTurn = false;
  private resonanceCooldown = 0;
  private exitLaunchInFlight = false;
  private exitGateTransitioning = false;
  private exitGateTimerId: number | null = null;
  private adRequestInFlight = false;
  private mapReturnScreen: RunState['screen'] = 'playing';
  private achReturnScreen: RunState['screen'] = 'title';
  private storyQueue: StorySequence[] = [];

  // Pointer / Slingshot Aim state
  private pointerDown = false;
  private pointerId: number | null = null;
  private dragStartX = 0;
  private dragStartY = 0;
  private dragCurrX = 0;
  private dragCurrY = 0;
  private aimActive = false;
  private aimDirX = 0;
  private aimDirY = -1;
  private aimPullRatio = 0;
  private aimTrajectory: TrajectoryResult | null = null;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Canvas 2D context unavailable');
    this.ctx = ctx;
    this.renderer = new ArenaRenderer();

    this.meta = loadMetaProgress();
    sfx.setMuted(this.meta.muted);
    this.savedRunPreview = loadActiveRunSnapshot();

    this.currentStage = cloneStageBlueprint(0);
    this.run = this.createInitialRunState();
    this.setupPreviewArena();
    this.bindInput();
  }

  public subscribe(listener: UIListener): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  private emitUI(): void {
    for (const fn of this.listeners) fn();
  }

  public startLoop(): void {
    this.lastFrameMs = performance.now();
    const tick = (now: number) => {
      const rawDt = Math.min(0.05, Math.max(0.001, (now - this.lastFrameMs) / 1000));
      this.lastFrameMs = now;
      this.update(rawDt);
      this.render();
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }

  private createInitialRunState(): RunState {
    const maxHp = 115;
    return {
      screen: 'title',
      phase: 'aim',
      ascension: this.meta.selectedAscension,
      stageIndex: 0,
      turnNumber: 1,
      partyHp: maxHp,
      partyMaxHp: maxHp,
      partyShield: 0,
      gold: 30, // Starting mid-run Gold Crowns pocket money
      goldEarnedThisRun: 0,
      cogsEarnedThisRun: 0,
      selectedHero: 'harv',
      lastLaunchedHero: null,
      lockedHero: null,
      tagTeamReady: false,
      resonanceCharge: 0,
      resonanceMaxCharge: 3,
      comboCount: 0,
      turnDamageDealt: 0,
      resonanceTriggeredThisTurn: false,
      skills: {},
      draftChoices: [],
      shopOffers: [],
      rerollsLeft: 1,
      inspectedEnemyId: null,
      bannerText: null,
      bannerSubtext: null,
      bannerTimer: 0,
      activeStory: null,
      storyLineIndex: 0,
      tutorial: {
        active: false,
        step: 0,
        stepCompleted: false,
        coachHidden: false,
        inspectedEnemy: false,
        resonanceDone: false,
        pigmentDone: false,
      },
      worldMap: null,
      actIndex: 0,
      awaitingActStart: false,
      unlockedNextAscension: false,
      currentNodeType: 'combat',
      pendingPostDraftExit: false,
      activeEvent: null,
      eventResultText: null,
      treasureCogsAwarded: 0,
      treasureGoldAwarded: 0,
      usedEventIds: [],
      hasChromaticKey: false,
      secretRiftSeenThisRun: false,
      phoenixUsedThisBattle: false,
      ricochetChargeStacks: 0,
      reactionCountThisTurn: 0,
      secretActEntered: false,
      worldMode: this.meta.selectedWorldMode ?? 'realm',
      endlessEncountersCleared: 0,
      tookHpDamageThisBattle: false,
      resonanceCountThisBattle: 0,
      reviveUsedThisRun: false,
      adDraftRerollUsedThisDraft: false,
      adDoubleCogsClaimed: false,
      stageClearSummary: null,
      pendingPostStoryAction: null,
    };
  }

  private setupPreviewArena(): void {
    this.heroes = createSquadHeroes(this.meta);
    this.peas = [];
    this.currentStage = cloneStageBlueprint(0);
    this.obstacles = this.currentStage.obstacles;
    this.enemies = this.currentStage.spawns.map((s) =>
      createEnemy(s.archetype, s.x, s.y, 0, s.isElite, this.heroes)
    );
    this.renderer.clearDecals();
  }

  // =========================================================
  // NAVIGATION & META ACTIONS
  // =========================================================

  private cancelPendingExitTransition(): void {
    if (this.exitGateTimerId !== null) {
      window.clearTimeout(this.exitGateTimerId);
      this.exitGateTimerId = null;
    }
    this.exitGateTransitioning = false;
  }

  public persistActiveRun(): void {
    if (this.run.tutorial.active) return;
    if (
      this.run.screen === 'title' ||
      this.run.screen === 'forge' ||
      this.run.screen === 'victory' ||
      this.run.screen === 'defeat'
    ) {
      return;
    }
    // Never overwrite a clean turn-start checkpoint mid-launch or mid-enemy-turn!
    if (this.run.screen === 'playing' && (this.run.phase === 'launch' || this.run.phase === 'enemy_turn')) {
      return;
    }
    const snapshot: SavedRunSnapshot = {
      version: 1,
      savedAt: Date.now(),
      run: {
        ...this.run,
        activeStory: null,
        bannerText: null,
        bannerSubtext: null,
        bannerTimer: 0,
      },
      currentStage: this.currentStage,
      heroes: this.heroes.map((h) => ({ ...h, vx: 0, vy: 0 })),
      peas: this.peas.map((p) => ({ ...p, vx: 0, vy: 0 })),
      enemies: this.enemies.map((e) => ({ ...e, vx: 0, vy: 0 })),
      obstacles: this.obstacles.map((o) => ({ ...o })),
      exitGates: this.exitGates.map((g) => ({ ...g })),
      bonusOrbs: this.bonusOrbs.map((o) => ({ ...o })),
    };
    saveActiveRunSnapshot(snapshot);
    this.savedRunPreview = snapshot;
  }

  public continueSavedRun(): void {
    const snap = loadActiveRunSnapshot();
    if (!snap) return;
    sfx.unlock();
    sfx.playUiClick();
    this.run = {
      ...this.createInitialRunState(),
      ...snap.run,
    };
    this.currentStage = snap.currentStage;
    this.heroes = snap.heroes;
    this.peas = snap.peas ?? [];
    this.enemies = snap.enemies;
    this.obstacles = snap.obstacles;
    this.exitGates = snap.exitGates ?? [];
    this.bonusOrbs = snap.bonusOrbs ?? [];
    this.afterimages = [];
    this.exhaustNodes = [];
    this.paintedWalls = [];
    this.particles = [];
    this.lightningArcs = [];
    this.shockwaves = [];
    this.floatingTexts = [];
    this.exitLaunchInFlight = false;
    this.exitGateTransitioning = false;
    this.renderer.clearDecals();
    this.savedRunPreview = snap;
    this.emitUI();
  }

  public abandonSavedRun(): void {
    sfx.unlock();
    sfx.playUiClick();
    this.cancelPendingExitTransition();
    clearActiveRunSnapshot();
    this.savedRunPreview = null;
    this.run = this.createInitialRunState();
    this.run.screen = 'title';
    this.setupPreviewArena();
    this.emitUI();
  }

  public resetAllProgress(): void {
    sfx.unlock();
    sfx.playDefeat();
    this.cancelPendingExitTransition();
    resetAllStoredProgress();
    monetization.resetLocalTestPurchase();
    this.meta = createDefaultMeta();
    sfx.setMuted(false);
    this.savedRunPreview = null;
    this.run = this.createInitialRunState();
    this.run.screen = 'title';
    this.setupPreviewArena();
    this.emitUI();
  }

  public openScreen(screen: RunState['screen']): void {
    sfx.unlock();
    sfx.playUiClick();
    if (screen !== 'playing') {
      this.cancelPendingExitTransition();
    }
    if (screen === 'title' && !this.run.tutorial.active && this.run.worldMap) {
      // Save active run when returning to title so user can resume anytime!
      this.persistActiveRun();
    }
    this.run.screen = screen;
    this.emitUI();
  }

  public toggleMute(): void {
    this.meta.muted = !this.meta.muted;
    sfx.setMuted(this.meta.muted);
    saveMetaProgress(this.meta);
    if (!this.meta.muted) {
      sfx.unlock();
      sfx.playUiClick();
    }
    this.emitUI();
  }

  public setLanguage(lang: Language): void {
    if (this.meta.language === lang) return;
    sfx.unlock();
    sfx.playUiClick();
    this.meta.language = lang;
    saveMetaProgress(this.meta);
    this.emitUI();
  }

  public toggleShowStory(): void {
    sfx.unlock();
    sfx.playUiClick();
    this.meta.showStory = !this.meta.showStory;
    saveMetaProgress(this.meta);
    this.emitUI();
  }

  public openStory(story: StorySequence): void {
    sfx.unlock();
    sfx.playUiClick();
    this.run.activeStory = story;
    this.run.storyLineIndex = 0;
    this.emitUI();
  }

  public setWorldMode(mode: WorldMode): void {
    if (mode === 'hell' && !this.meta.hellUnlocked) return;
    if (mode === 'endless' && !this.meta.endlessUnlocked) return;
    if (this.meta.selectedWorldMode === mode) return;
    sfx.unlock();
    sfx.playUiClick();
    this.meta.selectedWorldMode = mode;
    saveMetaProgress(this.meta);
    this.emitUI();
  }

  public unlockEndlessMode(): boolean {
    if (this.meta.victories < 1 || this.meta.endlessUnlocked) return false;
    const cost = CHARACTER_UNLOCK_COSTS.endless;
    if (this.meta.cogs < cost) return false;
    this.meta.cogs -= cost;
    this.meta.endlessUnlocked = true;
    this.meta.selectedWorldMode = 'endless';
    saveMetaProgress(this.meta);
    sfx.playVictory();
    this.emitUI();
    return true;
  }

  public openAchievements(): void {
    sfx.unlock();
    sfx.playUiClick();
    this.cancelPendingExitTransition();
    if (this.run.screen !== 'achievements') {
      this.achReturnScreen = this.run.screen;
    }
    this.run.screen = 'achievements';
    this.emitUI();
  }

  public closeAchievements(): void {
    sfx.unlock();
    sfx.playUiClick();
    this.run.screen = this.achReturnScreen;
    this.emitUI();
  }

  public pushToast(icon: string, title: string, subtitle?: string, accent = '#fde047', duration = 5.2): void {
    this.toasts.push({
      id: nextEntityId('toast'),
      icon,
      title,
      subtitle,
      accent,
      life: duration,
      maxLife: duration,
    });
    if (this.toasts.length > 3) {
      this.toasts.shift();
    }
    this.emitUI();
  }

  public dismissToast(id: string): void {
    this.toasts = this.toasts.filter((item) => item.id !== id);
    this.emitUI();
  }

  public unlockAchievement(achievementId: string): void {
    if (this.run.tutorial.active) return;
    if (this.meta.achievements.includes(achievementId)) return;
    const def = getAchievementById(achievementId);
    if (!def) return;
    this.meta.achievements.push(achievementId);
    saveMetaProgress(this.meta);
    sfx.playStageClear();
    const lang = this.meta.language;
    this.pushToast(
      '🏆',
      `${t(lang, 'achUnlockedBanner')}: ${def.title[lang]}`,
      t(lang, 'achUnlockedSub'),
      '#fde047',
      5.5
    );
  }

  private checkCogAchievement(): void {
    if (this.meta.cogs >= 400) {
      this.unlockAchievement('ach_cog_baron');
    }
  }

  public unlockCharacter(who: 'lil' | 'pea'): boolean {
    if (this.meta.victories < 1) return false;
    const cost = CHARACTER_UNLOCK_COSTS[who];
    if (this.meta.cogs < cost) return false;

    if (who === 'lil') {
      if (this.meta.unlockedHeroes.includes('lil')) return false;
      this.meta.cogs -= cost;
      this.meta.unlockedHeroes.push('lil');
      this.meta.selectedDuo = ['harv', 'lil'];
    } else {
      if (this.meta.peaUnlocked) return false;
      this.meta.cogs -= cost;
      this.meta.peaUnlocked = true;
      this.meta.peaEquipped = true;
    }
    saveMetaProgress(this.meta);
    sfx.playVictory();
    this.setupPreviewArena();
    this.emitUI();
    return true;
  }

  public toggleSquadHero(heroId: HeroId): void {
    if (!this.meta.unlockedHeroes.includes(heroId)) return;
    sfx.unlock();
    sfx.playUiClick();
    const [a, b] = this.meta.selectedDuo;
    if (a === heroId || b === heroId) {
      // Clicking an already-active hero swaps it to lead slot
      this.meta.selectedDuo = a === heroId ? [a, b] : [b, a];
    } else {
      // FIFO rotation so every 2-hero combo ([harv,ais], [ais,lil], [lil,harv]) is 1 tap away!
      this.meta.selectedDuo = [b, heroId];
    }
    saveMetaProgress(this.meta);
    this.setupPreviewArena();
    this.emitUI();
  }

  public togglePeaEquipped(): void {
    if (!this.meta.peaUnlocked) return;
    sfx.unlock();
    sfx.playPeaBounce();
    this.meta.peaEquipped = !this.meta.peaEquipped;
    saveMetaProgress(this.meta);
    this.emitUI();
  }

  public setLilStance(stance: LilStance): void {
    const lil = this.getHero('lil');
    if (!lil) return;
    sfx.unlock();
    sfx.playUiClick();
    lil.lilStance = stance;
    this.emitUI();
  }

  public resetTutorials(): void {
    sfx.unlock();
    sfx.playUiClick();
    this.meta.tutorialCompleted = false;
    this.meta.tutorialSkipped = false;
    this.meta.seenCharTutorials = [];
    saveMetaProgress(this.meta);
    this.pushToast('🎯', t(this.meta.language, 'tutReenabledToast'), undefined, '#38bdf8', 3.8);
    this.emitUI();
  }

  public openCharacterGuide(who: 'harv' | 'ais' | 'lil' | 'pea'): void {
    this.openStory(CHARACTER_TUTORIALS[who]);
  }

  public setTutorialCoachHidden(hidden: boolean): void {
    if (!this.run.tutorial.active) return;
    if (Boolean(this.run.tutorial.coachHidden) === hidden) return;
    sfx.unlock();
    sfx.playUiClick();
    this.run.tutorial.coachHidden = hidden;
    this.emitUI();
  }

  public skipInteractiveTutorial(): void {
    sfx.unlock();
    sfx.playUiClick();
    this.meta.tutorialSkipped = true;
    saveMetaProgress(this.meta);
    this.startNewRun(true);
  }

  private queueStory(seq: StorySequence): void {
    if (!this.run.activeStory) {
      this.run.activeStory = seq;
      this.run.storyLineIndex = 0;
    } else {
      this.storyQueue.push(seq);
    }
  }

  public advanceStory(): void {
    if (!this.run.activeStory) return;
    sfx.unlock();
    sfx.playUiClick();
    if (this.run.storyLineIndex + 1 < this.run.activeStory.lines.length) {
      this.run.storyLineIndex++;
      this.emitUI();
    } else {
      this.finishActiveStory();
    }
  }

  public skipStory(): void {
    if (!this.run.activeStory) return;
    sfx.unlock();
    sfx.playUiClick();
    this.finishActiveStory();
  }

  private finishActiveStory(): void {
    this.run.activeStory = null;
    this.run.storyLineIndex = 0;
    if (this.storyQueue.length > 0) {
      this.run.activeStory = this.storyQueue.shift()!;
      this.run.storyLineIndex = 0;
      this.emitUI();
      return;
    }
    const postAction = this.run.pendingPostStoryAction;
    this.run.pendingPostStoryAction = null;
    if (postAction === 'victory_archivist') {
      this.finalizeVictory(true, false);
      return;
    }
    if (postAction === 'victory_devil') {
      this.finalizeVictory(true, true);
      return;
    }
    this.emitUI();
  }

  public setAscension(level: number): void {
    sfx.unlock();
    sfx.playUiClick();
    const clamped = clamp(level, 0, this.meta.highestAscensionUnlocked);
    this.meta.selectedAscension = clamped;
    this.run.ascension = clamped;
    saveMetaProgress(this.meta);
    this.emitUI();
  }

  public startNewRun(bypassFirstTimeTutorial = false): void {
    sfx.unlock();
    sfx.playUiClick();

    // Auto-start Interactive Tutorial on very first run unless completed or skipped!
    if (!bypassFirstTimeTutorial && !this.meta.tutorialCompleted && !this.meta.tutorialSkipped) {
      this.startTutorial();
      return;
    }

    clearActiveRunSnapshot();
    this.cancelPendingExitTransition();
    this.savedRunPreview = null;
    this.storyQueue = [];
    const isFirstRun = this.meta.totalRuns === 0;
    this.meta.totalRuns++;
    saveMetaProgress(this.meta);

    this.run = this.createInitialRunState();
    this.run.screen = 'playing';
    this.run.ascension = this.meta.selectedAscension;
    this.run.worldMode =
      this.meta.selectedWorldMode === 'hell' && this.meta.hellUnlocked
        ? 'hell'
        : this.meta.selectedWorldMode === 'endless' && this.meta.endlessUnlocked
        ? 'endless'
        : 'realm';
    this.run.actIndex = 0;
    this.run.endlessEncountersCleared = 0;
    this.run.worldMap = generateActMap(0, this.meta.victories, this.run.worldMode);
    this.run.currentNodeType = 'combat';
    this.run.hasChromaticKey = false;
    this.run.secretRiftSeenThisRun = false;

    if (this.run.worldMode === 'endless' && this.meta.bestEndlessAct < 1) {
      this.meta.bestEndlessAct = 1;
      saveMetaProgress(this.meta);
    }

    this.heroes = createSquadHeroes(this.meta);
    this.run.selectedHero = this.heroes[0].heroId;
    const startStageIdx = getStageIndexForBiomeVariant(this.run.worldMap.biome, 0);
    this.loadStage(startStageIdx, false, false);

    // Trigger New Character Tutorials the FIRST time you play with Lil or Pea (or any new char)!
    const toIntroduce: Array<'harv' | 'ais' | 'lil' | 'pea'> = [];
    for (const h of this.heroes) {
      if (!this.meta.seenCharTutorials.includes(h.heroId)) {
        toIntroduce.push(h.heroId);
      }
    }
    if (this.meta.peaUnlocked && this.meta.peaEquipped && !this.meta.seenCharTutorials.includes('pea')) {
      toIntroduce.push('pea');
    }

    if (this.meta.showStory) {
      const seq =
        this.run.worldMode === 'hell'
          ? STAGE_STORIES[18]
          : isFirstRun || this.meta.victories >= 1
          ? getPrologueForVictories(this.meta.victories)
          : STAGE_STORIES[0];
      if (seq) this.queueStory(seq);
    }

    // Queue Character Tutorials for any unseen characters (especially Lil & Pea!)
    for (const who of toIntroduce) {
      this.meta.seenCharTutorials.push(who);
      // Only auto-popup Lil & Pea (plus Harv/Ais if player skipped the interactive Proving Grounds!)
      if (who === 'lil' || who === 'pea' || this.meta.tutorialSkipped) {
        this.queueStory(CHARACTER_TUTORIALS[who]);
      }
    }
    saveMetaProgress(this.meta);

    this.persistActiveRun();
    this.emitUI();
  }

  public openWorldMap(): void {
    if (!this.run.worldMap || this.run.tutorial.active) return;
    sfx.unlock();
    sfx.playUiClick();
    this.cancelPendingExitTransition();
    if (this.run.screen !== 'world_map') {
      this.mapReturnScreen = this.run.screen;
    }
    this.run.screen = 'world_map';
    this.emitUI();
  }

  public closeWorldMap(): void {
    sfx.unlock();
    sfx.playUiClick();
    this.run.screen = this.mapReturnScreen;
    this.emitUI();
  }

  public startNextActFromMap(): void {
    if (!this.run.worldMap) return;
    sfx.unlock();
    sfx.playUiClick();
    const startNode = getMapNode(this.run.worldMap, this.run.worldMap.currentNodeId);
    if (startNode) {
      this.enterMapNode(startNode.id);
    }
  }

  public startTutorial(): void {
    sfx.unlock();
    sfx.playUiClick();
    this.cancelPendingExitTransition();
    this.run = this.createInitialRunState();
    this.run.screen = 'playing';
    this.run.partyMaxHp = 160;
    this.run.partyHp = 160;
    this.run.tutorial = {
      active: true,
      step: 0,
      stepCompleted: false,
      coachHidden: false,
      inspectedEnemy: false,
      resonanceDone: false,
      pigmentDone: false,
    };

    const { harv, ais } = createHeroes(this.meta);
    harv.x = 200;
    harv.y = 700;
    ais.x = 345;
    ais.y = 700;
    this.heroes = [harv, ais];
    this.peas = [];
    this.exitGates = [];
    this.bonusOrbs = [];
    this.exitLaunchInFlight = false;

    this.currentStage = {
      biome: 'turnpike',
      biomeName: this.meta.language === 'nl' ? 'Oefenterrein' : 'Proving Grounds',
      stageIndex: 0,
      stageLabel: 'TUTORIAL',
      title: this.meta.language === 'nl' ? 'Oefenterrein' : 'Proving Grounds',
      subtitle: '',
      isBoss: false,
      parTurns: 6,
      obstacles: [
        { id: 'tut_b1', kind: 'bumper_rect', x: 118, y: 470, w: 76, h: 22 },
        { id: 'tut_b2', kind: 'bumper_rect', x: 422, y: 470, w: 76, h: 22 },
      ],
      spawns: [],
    };
    this.obstacles = this.currentStage.obstacles;
    this.afterimages = [];
    this.exhaustNodes = [];
    this.paintedWalls = [];
    this.particles = [];
    this.lightningArcs = [];
    this.shockwaves = [];
    this.floatingTexts = [];
    this.renderer.clearDecals();

    // Spawn gentle practice enemies
    const e1 = createEnemy('highwayman', 270, 340, 0, false, this.heroes);
    e1.hp = 90;
    e1.maxHp = 90;
    e1.armor = 0;
    e1.intent.damage = 4;

    const e2 = createEnemy('steam_goblin', 385, 255, 0, false, this.heroes);
    e2.hp = 75;
    e2.maxHp = 75;
    e2.intent.damage = 4;

    this.enemies = [e1, e2];

    // Step 0 starts with Harv active and Ais resting
    this.run.selectedHero = 'harv';
    this.run.lockedHero = 'ais';
    this.run.lastLaunchedHero = null;
    this.run.tagTeamReady = false;
    this.emitUI();
  }

  public selectHero(heroId: HeroId): void {
    const canSwitch = this.run.phase === 'aim' || (this.run.phase === 'exit_select' && !this.exitLaunchInFlight);
    if (!canSwitch || this.run.activeStory) return;
    if (this.run.selectedHero === heroId) return;

    // Mandatory alternation check!
    if (this.run.lockedHero === heroId) {
      sfx.unlock();
      sfx.playUiClick();
      const activeName = this.getHero(this.run.selectedHero)?.name ?? 'Harv';
      const lockedHeroEntity = this.getHero(heroId);
      if (lockedHeroEntity) {
        this.spawnFloat(
          lockedHeroEntity.x,
          lockedHeroEntity.y - 36,
          t(this.meta.language, 'tutLockedToast', { hero: activeName }),
          '#fca5a5',
          0.95
        );
      }
      return;
    }

    sfx.unlock();
    sfx.playUiClick();
    this.run.selectedHero = heroId;
    this.run.tagTeamReady =
      this.run.lastLaunchedHero !== null && this.run.lastLaunchedHero !== heroId;
    this.run.inspectedEnemyId = null;
    this.emitUI();
  }

  public selectAisPigment(pigment: PigmentType): void {
    if (!this.meta.unlockedPigments.includes(pigment)) return;
    const ais = this.getHero('ais');
    if (!ais) return;
    sfx.unlock();
    sfx.playPigmentSplash(pigment);
    ais.activePigment = pigment;
    this.emitUI();
  }

  public pickDraftSkill(skillId: string): void {
    sfx.unlock();
    sfx.playStageClear();
    this.run.skills[skillId] = (this.run.skills[skillId] ?? 0) + 1;
    if (skillId === 'relic_tinker_vip_card') {
      this.run.rerollsLeft += 1;
    }
    this.run.draftChoices = [];
    this.advanceAfterDraft();
  }

  public skipEmptyDraft(): void {
    sfx.unlock();
    sfx.playStageClear();
    this.run.gold += 45;
    this.run.goldEarnedThisRun += 45;
    this.healParty(15);
    this.run.draftChoices = [];
    this.advanceAfterDraft();
  }

  private advanceAfterDraft(): void {
    // Boss defeated? Advance to next Act World Map, Act IV, Endless Loop, or Victory!
    if (this.run.currentNodeType === 'boss') {
      if (this.run.worldMode === 'endless') {
        this.run.actIndex++;
        if (this.run.actIndex + 1 > this.meta.bestEndlessAct) {
          this.meta.bestEndlessAct = this.run.actIndex + 1;
          saveMetaProgress(this.meta);
        }
        this.run.worldMap = generateActMap(this.run.actIndex, this.meta.victories, 'endless');
        this.run.awaitingActStart = true;
        this.run.currentNodeType = 'combat';
        this.run.screen = 'world_map';
        this.mapReturnScreen = 'playing';
        this.persistActiveRun();
        this.emitUI();
        return;
      }
      if (this.run.actIndex >= 3) {
        this.triggerVictory(true, this.run.worldMode === 'hell');
        return;
      }
      if (this.run.actIndex === 2) {
        if (this.run.worldMode === 'hell') {
          if (this.meta.hellAct4Unlocked) {
            this.run.actIndex = 3;
            this.run.secretActEntered = true;
            this.run.worldMap = generateActMap(3, this.meta.victories, 'hell');
            this.run.awaitingActStart = true;
            this.run.currentNodeType = 'combat';
            this.run.screen = 'world_map';
            this.mapReturnScreen = 'playing';
            this.persistActiveRun();
            this.emitUI();
            return;
          }
          this.meta.hellAct4Unlocked = true;
          saveMetaProgress(this.meta);
          this.triggerVictory(false, false);
          return;
        }
        // Realm Campaign: Secret Act IV ONLY opens if you beat 1+ run before AND claimed the Chromatic Key from a hidden Side-Door Secret Rift!
        if (this.meta.victories >= 1 && this.run.hasChromaticKey) {
          this.run.actIndex = 3;
          this.run.secretActEntered = true;
          this.run.worldMap = generateActMap(3, this.meta.victories, 'realm');
          this.run.awaitingActStart = true;
          this.run.currentNodeType = 'combat';
          this.run.screen = 'world_map';
          this.mapReturnScreen = 'playing';
          this.persistActiveRun();
          this.emitUI();
          return;
        }
        this.triggerVictory(false, false);
        return;
      }
      this.run.actIndex++;
      this.run.worldMap = generateActMap(this.run.actIndex, this.meta.victories, this.run.worldMode);
      this.run.awaitingActStart = true;
      this.run.currentNodeType = 'combat';
      this.run.screen = 'world_map';
      this.mapReturnScreen = 'playing';
      this.persistActiveRun();
      this.emitUI();
      return;
    }

    // Open Peglin-style Exit Gates so player bounces into their next World Map node!
    this.run.pendingPostDraftExit = false;
    this.enterExitSelectPhase();
  }

  public enterExitSelectPhase(): void {
    if (!this.run.worldMap) return;
    const curNode = getMapNode(this.run.worldMap, this.run.worldMap.currentNodeId);
    if (!curNode || curNode.nextIds.length === 0) {
      this.triggerVictory(false, false);
      return;
    }
    curNode.cleared = true;

    const wasSecretRoom = this.run.currentNodeType === 'secret';
    this.run.screen = 'playing';
    this.run.phase = 'exit_select';
    this.run.inspectedEnemyId = null;
    this.run.lockedHero = null; // Either hero can take the Peglin exit shot!
    this.run.stageClearSummary = null;
    this.exitLaunchInFlight = false;
    this.exitGateTransitioning = false;

    this.enemies = [];
    this.peas = [];
    this.afterimages = [];
    this.exhaustNodes = [];
    this.paintedWalls = [];

    // Hidden Side-Door Secret Rift! ONLY unlocked after beating 1+ run!
    // Never shown on the World Map — cracks open on the left or right wall on mid-act exits!
    let spawnSecretDoor = false;
    if (
      !wasSecretRoom &&
      this.meta.victories >= 1 &&
      (this.run.worldMode === 'endless' || (!this.run.hasChromaticKey && this.run.actIndex < 3)) &&
      curNode.row >= 1 &&
      curNode.row <= 5
    ) {
      const chance =
        this.run.worldMode === 'endless'
          ? 0.28
          : !this.run.secretRiftSeenThisRun && curNode.row >= 4
          ? 0.85
          : 0.38;
      if (Math.random() < chance) {
        spawnSecretDoor = true;
        this.run.secretRiftSeenThisRun = true;
      }
    }

    this.exitGates = buildExitGatesForNode(this.run.worldMap, curNode.id, spawnSecretDoor);
    const { pegs, orbs } = buildExitArenaPegsAndOrbs(
      this.exitGates.filter((g) => (g.side ?? 'top') === 'top').length
    );
    this.obstacles = pegs;
    this.bonusOrbs = orbs;

    // Position launching hero cleanly at bottom center, partner cheering to the side
    const launcher = this.getHero(this.run.selectedHero) ?? this.heroes[0];
    const partner = this.heroes.find((h) => h.id !== launcher.id);
    if (launcher) {
      launcher.x = 270;
      launcher.y = 720;
      launcher.vx = 0;
      launcher.vy = 0;
      launcher.angle = -Math.PI / 2;
      launcher.bounces = 0;
      launcher.maxBounces = 16;
    }
    if (partner) {
      partner.x = 112;
      partner.y = 755;
      partner.vx = 0;
      partner.vy = 0;
      partner.angle = -Math.PI / 3;
      partner.bounces = 0;
      partner.maxBounces = 16;
    }

    this.showBanner(
      t(this.meta.language, 'exitBannerTitle'),
      spawnSecretDoor
        ? t(this.meta.language, 'exitSecretHintSub')
        : t(this.meta.language, 'exitPenaltySub', { dmg: this.getExitGateMissDamage() })
    );
    this.persistActiveRun();
    this.emitUI();
  }

  public getExitGateMissDamage(): number {
    if (this.run.tutorial.active) return 5;
    return 8 + Math.min(12, this.run.actIndex * 2);
  }

  public enterMapNode(nodeId: string): void {
    // Completing Tutorial Step 5/5 by bouncing cleanly through the Graduation Exit Gate!
    if (nodeId === '__TUTORIAL_GRADUATE__') {
      const firstClear = !this.meta.tutorialCompleted;
      this.meta.tutorialCompleted = true;
      if (firstClear) {
        this.meta.cogs += 30;
        this.run.cogsEarnedThisRun += 30;
      }
      saveMetaProgress(this.meta);
      this.exitGates = [];
      this.bonusOrbs = [];
      this.run.tutorial.stepCompleted = true;
      this.run.phase = 'stage_clear';
      sfx.playVictory();
      this.showBanner(
        t(this.meta.language, 'tutCompleteTitle'),
        firstClear ? t(this.meta.language, 'tutReward') : undefined
      );
      this.emitUI();
      return;
    }

    if (!this.run.worldMap) return;

    // Entering a hidden Side-Door Secret Rift! Keep worldMap.currentNodeId intact so we resume the Act after!
    if (nodeId === '__SECRET_SIDE_DOOR__') {
      this.run.currentNodeType = 'secret';
      this.exitGates = [];
      this.bonusOrbs = [];
      this.exitLaunchInFlight = false;
      this.exitGateTransitioning = false;
      this.run.screen = 'playing';
      this.loadStage(getSecretStageIndex(this.run.actIndex), true, false);
      this.persistActiveRun();
      this.emitUI();
      return;
    }

    const node = getMapNode(this.run.worldMap, nodeId);
    if (!node) return;

    this.run.worldMap.currentNodeId = node.id;
    this.run.awaitingActStart = false;
    node.visited = true;
    this.run.currentNodeType = node.type;
    this.exitGates = [];
    this.bonusOrbs = [];
    this.exitLaunchInFlight = false;
    this.exitGateTransitioning = false;

    const biome = this.run.worldMap.biome;
    if (!this.meta.discoveredBiomes.includes(biome)) {
      this.meta.discoveredBiomes.push(biome);
      saveMetaProgress(this.meta);
    }

    if (node.type === 'combat') {
      this.run.screen = 'playing';
      this.loadStage(getStageIndexForBiomeVariant(biome, node.stageVariant), true, false);
    } else if (node.type === 'elite') {
      this.run.screen = 'playing';
      this.loadStage(getStageIndexForBiomeVariant(biome, 1), false, true);
    } else if (node.type === 'boss') {
      this.run.screen = 'playing';
      this.loadStage(getStageIndexForBiomeVariant(biome, 2), true, false);
    } else if (node.type === 'event') {
      const ev = rollWorldEvent(this.run.usedEventIds);
      this.run.usedEventIds.push(ev.id);
      this.run.activeEvent = ev;
      this.run.eventResultText = null;
      this.run.screen = 'event';
    } else if (node.type === 'shop') {
      this.buildMidRunShopOffers();
      this.run.eventResultText = null;
      this.run.screen = 'shop';
    } else if (node.type === 'rest') {
      this.run.eventResultText = null;
      this.run.screen = 'rest';
    } else if (node.type === 'treasure') {
      const ledger = this.skillRank('relic_bounty_ledger');
      const goldMult = 1 + (ledger > 0 ? 0.35 + (ledger - 1) * 0.25 : 0);
      const goldBonus = Math.round((50 + this.run.actIndex * 18) * goldMult);
      const cogBonus = 22 + this.run.actIndex * 10;
      this.run.treasureGoldAwarded = goldBonus;
      this.run.treasureCogsAwarded = cogBonus;
      this.run.gold += goldBonus;
      this.run.goldEarnedThisRun += goldBonus;
      this.run.cogsEarnedThisRun += cogBonus;
      this.meta.cogs += cogBonus;
      saveMetaProgress(this.meta);
      this.checkCogAchievement();
      sfx.playStageClear();
      this.run.screen = 'treasure';
    }
    this.persistActiveRun();
    this.emitUI();
  }

  private buildMidRunShopOffers(): void {
    const asc = getAscensionMultipliers(this.run.ascension);
    const vipMult = this.skillRank('relic_tinker_vip_card') > 0 ? 0.7 : 1.0;
    const mult = asc.shopPriceMult * vipMult;

    const picks = rollDraftChoices(
      this.run.skills,
      this.meta,
      Math.random() < 0.45,
      this.getActiveHeroIds(),
      this.isPeaActive()
    );
    const offers: ShopOffer[] = [];
    picks.slice(0, 2).forEach((skill, i) => {
      const base = skill.rarity === 'legendary' ? 95 : skill.rarity === 'rare' ? 65 : 42;
      offers.push({
        id: `shop_relic_${i}`,
        kind: 'relic',
        skillId: skill.id,
        price: Math.round(base * mult),
        bought: false,
      });
    });

    offers.push({
      id: 'shop_heal',
      kind: 'heal',
      price: Math.round(35 * mult),
      bought: false,
    });
    offers.push({
      id: 'shop_upgrade',
      kind: 'upgrade',
      price: Math.round(55 * mult),
      bought: false,
    });
    this.run.shopOffers = offers;
  }

  public buyShopOffer(offerId: string): void {
    const offer = this.run.shopOffers.find((o) => o.id === offerId);
    if (!offer || offer.bought || this.run.gold < offer.price) return;
    sfx.unlock();
    sfx.playStageClear();
    this.run.gold -= offer.price;
    offer.bought = true;
    const lang = this.meta.language;

    if (offer.kind === 'relic' && offer.skillId) {
      this.run.skills[offer.skillId] = (this.run.skills[offer.skillId] ?? 0) + 1;
      if (offer.skillId === 'relic_tinker_vip_card') this.run.rerollsLeft += 1;
    } else if (offer.kind === 'heal') {
      const amt = Math.round(this.run.partyMaxHp * 0.4);
      this.run.partyHp = Math.min(this.run.partyMaxHp, this.run.partyHp + amt);
    } else if (offer.kind === 'upgrade') {
      const ownedIds = Object.keys(this.run.skills).filter((id) => {
        const def = getSkillById(id);
        return def && (this.run.skills[id] ?? 0) < def.maxStacks;
      });
      if (ownedIds.length > 0) {
        const id = ownedIds[Math.floor(Math.random() * ownedIds.length)];
        this.run.skills[id] = (this.run.skills[id] ?? 0) + 1;
        const def = getSkillById(id)!;
        const name = lang === 'nl' && SKILL_NL[id] ? SKILL_NL[id].name : def.name;
        this.pushToast('⚒️', t(lang, 'eventDupRes', { skill: name, lvl: this.run.skills[id] }), undefined, '#38bdf8', 3.5);
      } else {
        const fallback = rollDraftChoices(
          this.run.skills,
          this.meta,
          false,
          this.getActiveHeroIds(),
          this.isPeaActive()
        )[0];
        if (fallback) this.run.skills[fallback.id] = 1;
      }
    }
    this.persistActiveRun();
    this.emitUI();
  }

  public leaveShop(): void {
    sfx.unlock();
    sfx.playUiClick();
    this.enterExitSelectPhase();
  }

  public chooseEventOption(choiceId: string): void {
    const ev = this.run.activeEvent;
    if (!ev || this.run.eventResultText) return;
    const choice = ev.choices.find((c) => c.id === choiceId);
    if (!choice) return;
    if (choice.costCogs && this.run.gold < choice.costCogs) return;

    sfx.unlock();
    sfx.playStageClear();
    const lang = this.meta.language;

    if (choice.costCogs) {
      this.run.gold -= choice.costCogs;
    }

    const grantGold = (amt: number) => {
      this.run.gold += amt;
      this.run.goldEarnedThisRun += amt;
      return amt;
    };

    const grantRandomSkill = (
      rarityFilter?: 'rare' | 'legendary' | 'any',
      preferredTags?: Array<SkillDef['tag']>
    ): string => {
      const activeHeroes = this.getActiveHeroIds();
      const peaOn = this.isPeaActive();
      const isEligible = (s: SkillDef) => {
        if ((this.run.skills[s.id] ?? 0) >= s.maxStacks) return false;
        if (s.unlockCost && !this.meta.unlockedRelics.includes(s.id)) return false;
        if (s.requiresHero === 'pea' && !peaOn) return false;
        if (s.requiresHero && s.requiresHero !== 'pea' && !activeHeroes.includes(s.requiresHero)) return false;
        if (s.tag === 'HARV' && !activeHeroes.includes('harv')) return false;
        if (s.tag === 'AIS' && !activeHeroes.includes('ais')) return false;
        if (s.tag === 'LIL' && !activeHeroes.includes('lil')) return false;
        if (s.tag === 'PEA' && !peaOn) return false;
        return true;
      };
      let pool = SKILL_POOL.filter((s) => {
        if (!isEligible(s)) return false;
        if (rarityFilter === 'rare' && s.rarity !== 'rare' && s.rarity !== 'legendary') return false;
        if (preferredTags && preferredTags.length > 0 && !preferredTags.includes(s.tag)) return false;
        return true;
      });
      if (pool.length === 0) {
        pool = SKILL_POOL.filter(isEligible);
      }
      if (pool.length === 0) {
        const fallbackGold = grantGold(40);
        return `+${fallbackGold} 🪙`;
      }
      const picked = pool[Math.floor(Math.random() * pool.length)];
      this.run.skills[picked.id] = (this.run.skills[picked.id] ?? 0) + 1;
      return lang === 'nl' && SKILL_NL[picked.id] ? SKILL_NL[picked.id].name : picked.name;
    };

    const upgradeOwnedSkill = (): { name: string; lvl: number; wasNew: boolean } => {
      const ownedIds = Object.keys(this.run.skills).filter((id) => {
        const def = getSkillById(id);
        return def && (this.run.skills[id] ?? 0) < def.maxStacks;
      });
      if (ownedIds.length === 0) {
        const name = grantRandomSkill('any');
        return { name, lvl: 1, wasNew: true };
      }
      const id = ownedIds[Math.floor(Math.random() * ownedIds.length)];
      this.run.skills[id] = (this.run.skills[id] ?? 0) + 1;
      const def = getSkillById(id)!;
      const name = lang === 'nl' && SKILL_NL[id] ? SKILL_NL[id].name : def.name;
      return { name, lvl: this.run.skills[id], wasNew: false };
    };

    const takeEventHp = (amt: number) => {
      this.run.partyHp = Math.max(1, this.run.partyHp - amt);
    };

    switch (choiceId) {
      case 'drink_coolant': {
        this.run.partyMaxHp += 10;
        const heal = Math.round(this.run.partyMaxHp * 0.35);
        this.run.partyHp = Math.min(this.run.partyMaxHp, this.run.partyHp + heal);
        this.run.eventResultText = t(lang, 'eventCoolantRes', { heal });
        break;
      }
      case 'dip_tires': {
        takeEventHp(12);
        const skill = grantRandomSkill('rare');
        this.run.eventResultText = t(lang, 'eventDipRes', { skill });
        break;
      }
      case 'salvage_cart':
      case 'politely_leave':
      case 'harvest_cogs':
      case 'safe_tip':
      case 'bottle_ink': {
        const mapAmt: Record<string, number> = {
          salvage_cart: 50,
          politely_leave: 30,
          harvest_cogs: 55,
          safe_tip: 25,
          bottle_ink: 45,
        };
        const gained = grantGold(mapAmt[choiceId] ?? 35);
        this.run.eventResultText = t(lang, 'eventGoldRes', { gold: gained });
        break;
      }
      case 'duplicate_skill': {
        const res = upgradeOwnedSkill();
        this.run.eventResultText = res.wasNew
          ? t(lang, 'eventDupEmptyRes', { skill: res.name })
          : t(lang, 'eventDupRes', { skill: res.name, lvl: res.lvl });
        break;
      }
      case 'forge_pass': {
        this.run.partyShield += 22;
        this.run.rerollsLeft += 1;
        this.run.eventResultText = t(lang, 'eventPassRes');
        break;
      }
      case 'strip_pistons':
      case 'pray_momentum': {
        takeEventHp(14);
        this.run.activeEvent = null;
        this.run.draftChoices = rollDraftChoices(
          this.run.skills,
          this.meta,
          choiceId === 'pray_momentum',
          this.getActiveHeroIds(),
          this.isPeaActive()
        );
        this.run.adDraftRerollUsedThisDraft = false;
        this.run.pendingPostDraftExit = true;
        this.run.screen = 'draft';
        this.persistActiveRun();
        this.emitUI();
        return;
      }
      case 'patch_armor': {
        this.run.partyShield += 12;
        const before = this.run.partyHp;
        this.run.partyHp = Math.min(this.run.partyMaxHp, this.run.partyHp + 28);
        this.run.eventResultText = t(lang, 'eventHealRes', { heal: Math.max(0, this.run.partyHp - before) });
        break;
      }
      case 'high_stakes': {
        if (Math.random() < 0.65) {
          const gold = grantGold(95);
          const skill = grantRandomSkill('rare');
          this.run.eventResultText = t(lang, 'eventWonDice', { gold, skill });
        } else {
          this.run.eventResultText = t(lang, 'eventLostDice');
        }
        break;
      }
      case 'immerse_palette': {
        takeEventHp(10);
        const skill = grantRandomSkill('any', ['SYNERGY', 'AIS']);
        this.run.eventResultText = t(lang, 'eventPaletteRes', { skill });
        break;
      }
      case 'wash_wounds': {
        const before = this.run.partyHp;
        this.run.partyHp = Math.min(this.run.partyMaxHp, this.run.partyHp + 30);
        this.run.eventResultText = t(lang, 'eventHealRes', { heal: Math.max(0, this.run.partyHp - before) });
        break;
      }
      case 'offer_cogs': {
        this.run.partyHp = this.run.partyMaxHp;
        this.run.eventResultText = t(lang, 'eventFullHealRes');
        break;
      }
    }

    this.persistActiveRun();
    this.emitUI();
  }

  public finishEventToExit(): void {
    sfx.unlock();
    sfx.playUiClick();
    this.run.activeEvent = null;
    this.run.eventResultText = null;
    this.enterExitSelectPhase();
  }

  public chooseRestAction(action: 'heal' | 'upgrade' | 'scavenge'): void {
    if (this.run.eventResultText) return;
    sfx.unlock();
    sfx.playStageClear();
    const lang = this.meta.language;
    const asc = getAscensionMultipliers(this.run.ascension);

    if (action === 'heal') {
      const amt = Math.round(this.run.partyMaxHp * asc.restHealRatio);
      const before = this.run.partyHp;
      this.run.partyHp = Math.min(this.run.partyMaxHp, this.run.partyHp + amt);
      this.run.eventResultText = t(lang, 'eventHealRes', { heal: Math.max(0, this.run.partyHp - before) });
    } else if (action === 'upgrade') {
      const ownedIds = Object.keys(this.run.skills).filter((id) => {
        const def = getSkillById(id);
        return def && (this.run.skills[id] ?? 0) < def.maxStacks;
      });
      if (ownedIds.length > 0) {
        const id = ownedIds[Math.floor(Math.random() * ownedIds.length)];
        this.run.skills[id] = (this.run.skills[id] ?? 0) + 1;
        const def = getSkillById(id)!;
        const name = lang === 'nl' && SKILL_NL[id] ? SKILL_NL[id].name : def.name;
        this.run.eventResultText = t(lang, 'eventDupRes', { skill: name, lvl: this.run.skills[id] });
      } else {
        const choices = rollDraftChoices(
          this.run.skills,
          this.meta,
          false,
          this.getActiveHeroIds(),
          this.isPeaActive()
        );
        const picked = choices[0];
        if (picked) {
          this.run.skills[picked.id] = 1;
          const name = lang === 'nl' && SKILL_NL[picked.id] ? SKILL_NL[picked.id].name : picked.name;
          this.run.eventResultText = t(lang, 'eventDupEmptyRes', { skill: name });
        } else {
          this.run.gold += 50;
          this.run.goldEarnedThisRun += 50;
          this.run.eventResultText = t(lang, 'eventGoldRes', { gold: 50 });
        }
      }
    } else {
      this.run.gold += 60;
      this.run.goldEarnedThisRun += 60;
      this.run.eventResultText = t(lang, 'eventGoldRes', { gold: 60 });
    }
    this.persistActiveRun();
    this.emitUI();
  }

  public claimTreasureDraft(): void {
    sfx.unlock();
    sfx.playStageClear();
    this.run.draftChoices = rollDraftChoices(
      this.run.skills,
      this.meta,
      true,
      this.getActiveHeroIds(),
      this.isPeaActive()
    );
    this.run.adDraftRerollUsedThisDraft = false;
    this.run.pendingPostDraftExit = true;
    this.run.screen = 'draft';
    this.persistActiveRun();
    this.emitUI();
  }

  public async adRerollDraft(): Promise<void> {
    if (this.adRequestInFlight || this.run.adDraftRerollUsedThisDraft || this.run.screen !== 'draft') return;
    this.adRequestInFlight = true;
    try {
      sfx.unlock();
      const ok = await monetization.showRewardedAd(t(this.meta.language, 'adRerollLabel'));
      if (!ok) return;
      this.run.adDraftRerollUsedThisDraft = true;
      sfx.playStageClear();
      const highRarity =
        this.run.currentNodeType === 'boss' ||
        this.run.currentNodeType === 'elite' ||
        this.run.currentNodeType === 'secret' ||
        this.run.currentNodeType === 'treasure';
      this.run.draftChoices = rollDraftChoices(
        this.run.skills,
        this.meta,
        highRarity,
        this.getActiveHeroIds(),
        this.isPeaActive()
      );
      this.persistActiveRun();
      this.emitUI();
    } finally {
      this.adRequestInFlight = false;
    }
  }

  public async adReviveParty(): Promise<void> {
    if (
      this.adRequestInFlight ||
      this.run.reviveUsedThisRun ||
      this.run.adDoubleCogsClaimed ||
      this.run.screen !== 'defeat'
    ) {
      return;
    }
    this.adRequestInFlight = true;
    try {
      sfx.unlock();
      const ok = await monetization.showRewardedAd(t(this.meta.language, 'adReviveLabel'));
      if (!ok) return;
      this.run.reviveUsedThisRun = true;
      this.run.screen = 'playing';
      this.run.partyHp = Math.max(25, Math.round(this.run.partyMaxHp * 0.45));
      this.run.partyShield += 15;
      this.run.endReason = undefined;
      for (const h of this.heroes) {
        h.vx = 0;
        h.vy = 0;
      }
      for (const e of this.enemies) {
        e.vx = 0;
        e.vy = 0;
      }
      this.afterimages = [];
      this.enemyTurnQueue = [];
      this.exitLaunchInFlight = false;
      this.exitGateTransitioning = false;

      const isExitRevive =
        this.exitGates.length > 0 && this.enemies.filter((e) => e.active).length === 0;
      if (isExitRevive) {
        this.run.phase = 'exit_select';
      } else if (this.enemies.every((e) => !e.active)) {
        // Player died from the last enemy's Volatile blast -> clear stage cleanly!
        this.enterStageClear();
        this.spawnShockwave(270, 520, 260, '#4ade80', 6);
        this.pushToast('⚡', t(this.meta.language, 'adReviveSuccess'), undefined, '#4ade80', 3.5);
        this.persistActiveRun();
        this.emitUI();
        return;
      } else {
        this.run.phase = 'aim';
        for (const e of this.enemies) {
          if (e.active) this.refreshEnemyIntent(e);
        }
      }
      sfx.playStageClear();
      this.spawnShockwave(270, 520, 260, '#4ade80', 6);
      this.pushToast('⚡', t(this.meta.language, 'adReviveSuccess'), undefined, '#4ade80', 3.5);
      this.persistActiveRun();
      this.emitUI();
    } finally {
      this.adRequestInFlight = false;
    }
  }

  public async adDoubleEndCogs(): Promise<void> {
    if (this.adRequestInFlight || this.run.adDoubleCogsClaimed || this.run.cogsEarnedThisRun <= 0) return;
    this.adRequestInFlight = true;
    try {
      sfx.unlock();
      const ok = await monetization.showRewardedAd(t(this.meta.language, 'adDoubleCogsLabel'));
      if (!ok) return;
      this.run.adDoubleCogsClaimed = true;
      const bonus = this.run.cogsEarnedThisRun;
      this.run.cogsEarnedThisRun += bonus;
      this.meta.cogs += bonus;
      saveMetaProgress(this.meta);
      this.checkCogAchievement();
      sfx.playStageClear();
      this.pushToast('⚙', `+${bonus} ${t(this.meta.language, 'cogsLabel')}!`, undefined, '#fde047', 4.0);
      this.emitUI();
    } finally {
      this.adRequestInFlight = false;
    }
  }

  public async startNewRunAfterEnd(): Promise<void> {
    if (this.adRequestInFlight) return;
    this.adRequestInFlight = true;
    try {
      await monetization.showInterstitial(t(this.meta.language, 'adInterstitialLabel'));
    } finally {
      this.adRequestInFlight = false;
    }
    this.startNewRun();
  }

  public async returnToTitleAfterEnd(): Promise<void> {
    if (this.adRequestInFlight) return;
    this.adRequestInFlight = true;
    try {
      await monetization.showInterstitial(t(this.meta.language, 'adInterstitialLabel'));
    } finally {
      this.adRequestInFlight = false;
    }
    this.openScreen('title');
  }

  public getActiveHeroIds(): HeroId[] {
    return this.heroes.map((h) => h.heroId);
  }

  public isPeaActive(): boolean {
    return !this.run.tutorial.active && this.meta.peaUnlocked && this.meta.peaEquipped;
  }

  private spawnOrTeleportPeas(playFx = true): void {
    if (!this.isPeaActive()) {
      this.peas = [];
      return;
    }
    const desiredCount = 1 + this.skillRank('relic_peanut_pod');
    while (this.peas.length < desiredCount) {
      this.peas.push(createPeaCompanion(this.peas.length, 270, 500));
    }
    if (this.peas.length > desiredCount) {
      this.peas = this.peas.slice(0, desiredCount);
    }

    // Teleport every Pea to a fresh clear tactical spot in the arena!
    for (let i = 0; i < this.peas.length; i++) {
      const pea = this.peas[i];
      let chosenX = 270;
      let chosenY = 560;
      for (let attempt = 0; attempt < 36; attempt++) {
        const cx = ARENA_BOUNDS.left + 68 + Math.random() * (ARENA_BOUNDS.right - ARENA_BOUNDS.left - 136);
        const cy = ARENA_BOUNDS.top + 135 + Math.random() * (ARENA_BOUNDS.bottom - ARENA_BOUNDS.top - 290);
        const overlapsHero = this.heroes.some((h) => dist(cx, cy, h.x, h.y) < h.radius + 46);
        const overlapsEnemy = this.enemies.some((e) => e.active && dist(cx, cy, e.x, e.y) < e.radius + 46);
        const overlapsPea = this.peas.some((other, oi) => oi < i && dist(cx, cy, other.x, other.y) < 72);
        const overlapsObs = this.obstacles.some((o) => {
          if (o.w && o.h) {
            const halfW = o.w * 0.5 + pea.radius + 18;
            const halfH = o.h * 0.5 + pea.radius + 18;
            return Math.abs(cx - o.x) < halfW && Math.abs(cy - o.y) < halfH;
          }
          return dist(cx, cy, o.x, o.y) < (o.radius ?? 45) + 34;
        });
        if (!overlapsHero && !overlapsEnemy && !overlapsPea && !overlapsObs) {
          chosenX = cx;
          chosenY = cy;
          break;
        }
      }
      pea.x = chosenX;
      pea.y = chosenY;
      pea.vx = 0;
      pea.vy = 0;
      pea.hitCooldown = 0;
      pea.teleportAnim = 1;
      if (playFx) {
        this.spawnShockwave(pea.x, pea.y, 44, '#facc15', 3);
        this.spawnParticles(pea.x, pea.y, 8, '#86efac', 40, 140, 'spark');
      }
    }
    if (playFx && this.peas.length > 0) {
      sfx.playTeleport();
    }
  }
  public rerollDraft(): void {
    if (this.run.rerollsLeft <= 0) return;
    sfx.unlock();
    sfx.playUiClick();
    this.run.rerollsLeft--;
    this.run.draftChoices = rollDraftChoices(
      this.run.skills,
      this.meta,
      this.currentStage.isBoss,
      this.getActiveHeroIds(),
      this.isPeaActive()
    );
    this.emitUI();
  }

  public clearInspectedEnemy(): void {
    if (this.run.inspectedEnemyId !== null) {
      this.run.inspectedEnemyId = null;
      this.emitUI();
    }
  }

  // =========================================================
  // STAGE SETUP
  // =========================================================

  private loadStage(stageIndex: number, showStoryCutIn = true, isEliteNode = false): void {
    this.run.stageIndex = stageIndex;
    this.run.phase = 'aim';
    this.run.turnNumber = 1;
    this.run.comboCount = 0;
    this.run.turnDamageDealt = 0;
    this.run.inspectedEnemyId = null;
    this.run.lastLaunchedHero = null;
    this.run.lockedHero = null; // Turn 1 of each stage: pick either Harv or Ais to lead!
    this.run.tagTeamReady = false;
    this.run.phoenixUsedThisBattle = false;
    this.run.ricochetChargeStacks = 0;
    this.run.reactionCountThisTurn = 0;
    this.run.tookHpDamageThisBattle = false;
    this.run.resonanceCountThisBattle = 0;
    this.run.stageClearSummary = null;
    this.exitGates = [];
    this.bonusOrbs = [];

    // Resonance Charge resets every battle, unless pre-charged by Engine Mod / Relic!
    const maxCharge = Math.max(1, 3 - this.skillRank('dynamo_alternator'));
    this.run.resonanceMaxCharge = maxCharge;
    const modStart = ENGINE_MOD_CATALOG[this.meta.selectedEngineMod]?.startResonanceCharge ?? 0;
    this.run.resonanceCharge =
      this.skillRank('relic_precharged_cap') > 0 ? maxCharge : Math.min(maxCharge, modStart);

    // Chronicle Bookmark: start every battle with +25 Shield!
    if (this.skillRank('relic_chronicle_bookmark') > 0) {
      this.run.partyShield += 25;
    }

    this.currentStage = cloneStageBlueprint(stageIndex);
    this.obstacles = this.currentStage.obstacles;
    this.afterimages = [];
    this.exhaustNodes = [];
    this.paintedWalls = [];
    this.particles = [];
    this.lightningArcs = [];
    this.shockwaves = [];
    this.floatingTexts = [];
    this.renderer.clearDecals();

    // Position active duo cleanly at bottom deployment line
    const [h0, h1] = this.heroes;
    if (h0 && h1) {
      h0.x = 188;
      h0.y = 720;
      h0.vx = 0;
      h0.vy = 0;
      h0.angle = -Math.PI / 2;
      h0.coatedPigment = null;
      h0.coatedTurns = 0;
      h0.peaBoostCharges = 0;
      h0.active = true;

      h1.x = 352;
      h1.y = 720;
      h1.vx = 0;
      h1.vy = 0;
      h1.angle = -Math.PI / 2;
      h1.coatedPigment = null;
      h1.coatedTurns = 0;
      h1.peaBoostCharges = 0;
      h1.active = true;
      this.run.selectedHero = h0.heroId;
    }

    // Spawn enemies + Ascension / Elite / Highway to Hell / Endless Mode scaling!
    const asc = getAscensionMultipliers(this.run.ascension);
    const isHell = this.run.worldMode === 'hell';
    const isEndless = this.run.worldMode === 'endless';
    let elitePromotions =
      asc.extraElites +
      (isEliteNode ? 2 : 0) +
      (isHell ? 1 : 0) +
      (isEndless ? Math.min(3, Math.floor(this.run.actIndex / 2)) : 0);
    this.enemies = this.currentStage.spawns.map((s) => {
      let makeElite = Boolean(s.isElite);
      if (!makeElite && elitePromotions > 0 && !this.currentStage.isBoss) {
        makeElite = true;
        elitePromotions--;
      }
      const enemy = createEnemy(s.archetype, s.x, s.y, this.run.ascension, makeElite, this.heroes);
      this.applyModeScalingToEnemy(enemy);
      return enemy;
    });

    // Ascension 9+ adds a guard add on boss arenas
    if (this.currentStage.isBoss && asc.bossOverdrive) {
      const addType =
        this.currentStage.biome === 'turnpike'
          ? 'highwayman'
          : this.currentStage.biome === 'bazaar'
          ? 'signal_mage'
          : 'mecha_guard';
      const bossAdd = createEnemy(addType, 270, 380, this.run.ascension, true, this.heroes);
      this.applyModeScalingToEnemy(bossAdd);
      this.enemies.push(bossAdd);
    }

    // Apply start-of-turn shield & spawn Pea companion(s)!
    this.applyTurnStartEffects();
    this.spawnOrTeleportPeas(false);

    const nlStage = this.meta.language === 'nl' ? STAGE_NL[stageIndex] : undefined;
    const label = isEliteNode ? '💀 ELITE' : nlStage?.stageLabel ?? this.currentStage.stageLabel;
    const title = nlStage?.title ?? this.currentStage.title;
    const biome = isEliteNode
      ? t(this.meta.language, 'eliteBannerTag')
      : nlStage?.biomeName ?? this.currentStage.biomeName;
    this.showBanner(`${label} • ${title}`, biome);

    if (showStoryCutIn && this.meta.showStory && STAGE_STORIES[stageIndex]) {
      this.run.activeStory = STAGE_STORIES[stageIndex];
      this.run.storyLineIndex = 0;
    }
  }

  private applyModeScalingToEnemy(enemy: EnemyEntity): void {
    if (this.run.worldMode === 'hell') {
      enemy.maxHp = Math.round(enemy.maxHp * 1.24);
      enemy.hp = enemy.maxHp;
    } else if (this.run.worldMode === 'endless' && this.run.actIndex > 0) {
      const hpScale = 1 + this.run.actIndex * 0.24;
      enemy.maxHp = Math.round(enemy.maxHp * hpScale);
      enemy.hp = enemy.maxHp;
    }
    this.refreshEnemyIntent(enemy);
  }

  private refreshEnemyIntent(enemy: EnemyEntity): void {
    enemy.intent = computeEnemyIntent(enemy, this.heroes, this.run.ascension);
    if (this.run.tutorial.active) {
      if (enemy.intent.damage > 4) enemy.intent.damage = 4;
      return;
    }
    if (enemy.intent.damage > 0) {
      if (this.run.worldMode === 'hell') {
        enemy.intent.damage = Math.round(enemy.intent.damage * 1.18);
      } else if (this.run.worldMode === 'endless' && this.run.actIndex > 0) {
        const dmgScale = 1 + this.run.actIndex * 0.14;
        enemy.intent.damage = Math.round(enemy.intent.damage * dmgScale);
      }
    }
  }

  private applyTurnStartEffects(): void {
    const aegis = this.skillRank('wax_seal_aegis');
    if (aegis > 0) {
      const gain = 10 + (aegis - 1) * 8;
      this.run.partyShield = Math.max(this.run.partyShield, gain);
    }
    if (this.skillRank('relic_untouchable_halo') > 0) {
      this.run.partyShield += 18;
    }

    // Tick coated pigment turns on all heroes (Harv or Lil coated by Resonance / Mural Ricochet)
    for (const h of this.heroes) {
      if (h.coatedTurns > 0) {
        h.coatedTurns--;
        if (h.coatedTurns <= 0) h.coatedPigment = null;
      }
    }
  }

  private showBanner(text: string, subtext?: string): void {
    this.run.bannerText = text;
    this.run.bannerSubtext = subtext ?? null;
    this.run.bannerTimer = 2.1;
    this.emitUI();
  }

  // =========================================================
  // HELPERS
  // =========================================================

  public getHero(heroId: HeroId): HeroEntity | undefined {
    return this.heroes.find((h) => h.heroId === heroId);
  }

  public skillRank(id: string): number {
    return this.run.skills[id] ?? 0;
  }

  private getPigmentDamageMult(): number {
    return 1.0;
  }

  private addHitStop(sec: number): void {
    this.hitStopTimer = Math.max(this.hitStopTimer, sec);
  }

  private addShake(mag: number): void {
    this.shakeMag = Math.max(this.shakeMag, mag);
  }

  private spawnFloat(
    x: number,
    y: number,
    text: string,
    color: string,
    scale = 1,
    isCrit = false,
    subtext?: string
  ): void {
    this.floatingTexts.push({
      x: clamp(x, 48, CANVAS_WIDTH - 48),
      y: clamp(y, 125, CANVAS_HEIGHT - 140),
      vy: isCrit ? -68 : -48,
      text,
      subtext,
      color,
      scale,
      life: isCrit ? 1.05 : 0.82,
      maxLife: isCrit ? 1.05 : 0.82,
      isCrit,
    });
  }

  private spawnShockwave(
    x: number,
    y: number,
    maxRadius: number,
    color: string,
    lineWidth = 4
  ): void {
    this.shockwaves.push({
      x,
      y,
      radius: 8,
      maxRadius,
      color,
      lineWidth,
      life: 0.34,
      maxLife: 0.34,
    });
  }

  private spawnParticles(
    x: number,
    y: number,
    count: number,
    color: string,
    speedMin: number,
    speedMax: number,
    shape: Particle['shape'] = 'circle',
    glow = true
  ): void {
    for (let i = 0; i < count; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = speedMin + Math.random() * (speedMax - speedMin);
      const maxLife = 0.25 + Math.random() * 0.35;
      this.particles.push({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        radius: shape === 'spark' ? 2.4 + Math.random() * 2 : 2.5 + Math.random() * 3.5,
        color,
        alpha: 1,
        life: maxLife,
        maxLife,
        drag: 0.92,
        glow,
        shape,
        rotation: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 10,
      });
    }
  }

  private spawnLightning(x1: number, y1: number, x2: number, y2: number, color: string): void {
    const segs = 6;
    const points: Vec2[] = [{ x: x1, y: y1 }];
    for (let i = 1; i < segs; i++) {
      const t = i / segs;
      const jitter = 18;
      points.push({
        x: x1 + (x2 - x1) * t + (Math.random() - 0.5) * jitter,
        y: y1 + (y2 - y1) * t + (Math.random() - 0.5) * jitter,
      });
    }
    points.push({ x: x2, y: y2 });
    this.lightningArcs.push({
      x1,
      y1,
      x2,
      y2,
      color,
      life: 0.24,
      maxLife: 0.24,
      points,
    });
  }

  // =========================================================
  // INPUT HANDLING (TOUCH + MOUSE PORTRAIT SLINGSHOT)
  // =========================================================

  private clientToCanvas(clientX: number, clientY: number): Vec2 {
    const rect = this.canvas.getBoundingClientRect();
    return {
      x: ((clientX - rect.left) / rect.width) * CANVAS_WIDTH,
      y: ((clientY - rect.top) / rect.height) * CANVAS_HEIGHT,
    };
  }

  private canAimNow(): boolean {
    if (this.run.screen !== 'playing' || this.run.activeStory) return false;
    if (this.run.phase === 'aim') return true;
    if (this.run.phase === 'exit_select' && !this.exitLaunchInFlight && !this.exitGateTransitioning) return true;
    return false;
  }

  private bindInput(): void {
    this.canvas.addEventListener('pointerdown', (e) => {
      if (!this.canAimNow()) return;
      sfx.unlock();
      const pt = this.clientToCanvas(e.clientX, e.clientY);
      // Ignore presses outside the playable arena region
      if (pt.y < ARENA_BOUNDS.top - 12 || pt.y > ARENA_BOUNDS.bottom + 18) return;

      this.pointerDown = true;
      this.pointerId = e.pointerId;
      this.canvas.setPointerCapture(e.pointerId);
      this.dragStartX = pt.x;
      this.dragStartY = pt.y;
      this.dragCurrX = pt.x;
      this.dragCurrY = pt.y;
      this.aimActive = false;
      this.aimPullRatio = 0;
      this.aimTrajectory = null;
    });

    this.canvas.addEventListener('pointermove', (e) => {
      if (!this.pointerDown || e.pointerId !== this.pointerId) return;
      if (!this.canAimNow()) return;

      const pt = this.clientToCanvas(e.clientX, e.clientY);
      this.dragCurrX = pt.x;
      this.dragCurrY = pt.y;

      // Slingshot vector: pulling back fires in opposite direction
      const pullDx = this.dragStartX - this.dragCurrX;
      const pullDy = this.dragStartY - this.dragCurrY;
      const pullDist = Math.hypot(pullDx, pullDy);

      if (pullDist > 16) {
        const wasAiming = this.aimActive;
        this.aimActive = true;
        this.run.inspectedEnemyId = null;
        if (!wasAiming && this.run.tutorial.active && !this.run.tutorial.coachHidden) {
          this.run.tutorial.coachHidden = true;
          this.emitUI();
        }
        const maxPull = 145;
        this.aimPullRatio = clamp((pullDist - 12) / (maxPull - 12), 0.14, 1);
        const dir = norm({ x: pullDx, y: pullDy });
        this.aimDirX = dir.x;
        this.aimDirY = dir.y;

        const hero = this.getHero(this.run.selectedHero);
        if (hero) {
          hero.angle = Math.atan2(dir.y, dir.x);
          this.aimTrajectory = predictTrajectory(
            hero.x,
            hero.y,
            dir.x,
            dir.y,
            hero.radius,
            hero.id,
            [...this.heroes, ...this.peas, ...this.enemies],
            this.obstacles,
            ARENA_BOUNDS,
            780,
            this.run.phase === 'exit_select' ? this.exitGates : []
          );
          sfx.updateAimCharge(hero.heroId, this.aimPullRatio);
        }
      } else {
        this.aimActive = false;
        this.aimTrajectory = null;
        sfx.stopAimCharge();
      }
    });

    const releasePointer = (e: PointerEvent) => {
      if (!this.pointerDown || e.pointerId !== this.pointerId) return;
      this.pointerDown = false;
      this.pointerId = null;
      sfx.stopAimCharge();

      if (this.canAimNow() && this.aimActive && this.aimPullRatio >= 0.14) {
        if (this.run.phase === 'exit_select') {
          this.launchExitShot(this.aimDirX, this.aimDirY, this.aimPullRatio);
        } else {
          this.launchSelectedHero(this.aimDirX, this.aimDirY, this.aimPullRatio);
        }
      } else if (this.canAimNow()) {
        // It was a tap! Check if user tapped the other hero (quick switch) or an enemy (inspect tooltip)
        this.handleArenaTap(this.dragStartX, this.dragStartY);
      }

      this.aimActive = false;
      this.aimTrajectory = null;
    };

    this.canvas.addEventListener('pointerup', releasePointer);
    this.canvas.addEventListener('pointercancel', () => {
      this.pointerDown = false;
      this.pointerId = null;
      this.aimActive = false;
      this.aimTrajectory = null;
      sfx.stopAimCharge();
    });
  }

  private handleArenaTap(x: number, y: number): void {
    // 1. Check heroes first
    for (const h of this.heroes) {
      if (dist(x, y, h.x, h.y) <= h.radius + 16) {
        this.selectHero(h.heroId);
        return;
      }
    }
    // 2. Check enemies for Inspect Tooltip
    for (const e of this.enemies) {
      if (e.active && dist(x, y, e.x, e.y) <= e.radius + 14) {
        sfx.playUiClick();
        this.run.inspectedEnemyId = this.run.inspectedEnemyId === e.id ? null : e.id;
        if (this.run.tutorial.active && this.run.inspectedEnemyId) {
          this.run.tutorial.inspectedEnemy = true;
        }
        this.emitUI();
        return;
      }
    }
    // 3. Tapped empty floor -> close inspect tooltip
    this.clearInspectedEnemy();
  }

  // =========================================================
  // LAUNCH & CHAOS PHASE
  // =========================================================

  private launchExitShot(dirX: number, dirY: number, pullRatio: number): void {
    const hero = this.getHero(this.run.selectedHero);
    if (!hero) return;
    this.exitLaunchInFlight = true;
    this.launchElapsed = 0;
    this.totalBouncesThisTurn = 0;
    hero.bounces = 0;
    hero.maxBounces = 18;
    hero.friction = 0.015;
    const speed = 1350 * (0.52 + 0.48 * pullRatio);
    hero.vx = dirX * speed;
    hero.vy = dirY * speed;
    hero.angle = Math.atan2(dirY, dirX);
    sfx.playLaunch(hero.heroId, false);
    this.spawnParticles(hero.x, hero.y, 12, '#fde047', 80, 260, 'spark');
    this.emitUI();
  }

  private updateExitSelectPhase(dt: number): void {
    this.decayEntityVisuals(dt);
    updatePendulums(this.obstacles, dt);
    if (!this.exitLaunchInFlight || this.exitGateTransitioning) return;

    this.launchElapsed += dt;
    let enteredGate: ExitGate | null = null;

    stepPhysics(this.heroes, this.obstacles, ARENA_BOUNDS, dt, {
      exitGates: this.exitGates,
      onWallHit: (ev) => {
        this.totalBouncesThisTurn++;
        sfx.playBounce(this.totalBouncesThisTurn, false);
        this.spawnParticles(ev.x, ev.y, 6, '#fbbf24', 60, 180, 'spark');
      },
      onObstacleHit: (ev) => {
        this.totalBouncesThisTurn++;
        sfx.playBounce(this.totalBouncesThisTurn + 2, true);
        this.spawnShockwave(ev.obstacle.x, ev.obstacle.y, 34, ev.obstacle.color ?? '#fde047', 3);
        this.spawnParticles(ev.x, ev.y, 8, ev.obstacle.color ?? '#fde047', 70, 220, 'spark');
      },
      onExitGateEnter: (body, gate) => {
        enteredGate = gate;
        body.vx = 0;
        body.vy = 0;
      },
    });

    // Update hero facing & collect floating bonus Aether-Cog Orbs!
    for (const h of this.heroes) {
      const spd = Math.hypot(h.vx, h.vy);
      if (spd > 30) h.angle = Math.atan2(h.vy, h.vx);

      for (const orb of this.bonusOrbs) {
        if (!orb.collected && dist(h.x, h.y, orb.x, orb.y) <= h.radius + orb.radius + 4) {
          orb.collected = true;
          this.run.gold += orb.value;
          this.run.goldEarnedThisRun += orb.value;
          sfx.playBounce(this.totalBouncesThisTurn + 5, true);
          this.spawnParticles(orb.x, orb.y, 10, '#fcd34d', 70, 220, 'shard');
          this.spawnFloat(orb.x, orb.y - 10, `+${orb.value} 🪙`, '#fde047', 1.05, true);
          this.emitUI();
        }
      }
    }

    if (enteredGate) {
      const chosen = enteredGate as ExitGate;
      this.exitGateTransitioning = true;
      this.exitLaunchInFlight = false;
      sfx.playTeleport();
      const fxX = chosen.side === 'left' ? ARENA_BOUNDS.left + 8 : chosen.side === 'right' ? ARENA_BOUNDS.right - 8 : chosen.x;
      const fxY = chosen.y ?? ARENA_BOUNDS.top + 8;
      this.spawnShockwave(fxX, fxY, 95, chosen.color, 5);
      this.spawnParticles(fxX, fxY, 24, chosen.color, 100, 320, 'shard');
      this.exitGateTimerId = window.setTimeout(() => {
        this.exitGateTimerId = null;
        if (
          this.run.screen === 'playing' &&
          this.run.phase === 'exit_select' &&
          this.exitGateTransitioning
        ) {
          this.exitGateTransitioning = false;
          this.enterMapNode(chosen.nodeId);
        }
      }, 280);
      return;
    }

    // If hero stops WITHOUT entering an Exit Gate -> PUNISH with direct Health Damage!
    const stillMoving = this.heroes.some((h) => Math.hypot(h.vx, h.vy) > 26);
    if (!stillMoving || this.launchElapsed > 4.5) {
      for (const h of this.heroes) {
        h.vx = 0;
        h.vy = 0;
      }
      this.exitLaunchInFlight = false;

      const penalty = this.getExitGateMissDamage();
      sfx.playEnemyAttack();
      this.addShake(11);
      for (const h of this.heroes) h.hitFlash = 1;

      if (this.run.tutorial.active) {
        // Tutorial teaches the penalty safely without letting the player die
        this.run.partyHp = Math.max(10, this.run.partyHp - penalty);
        this.spawnFloat(
          270,
          440,
          t(this.meta.language, 'exitMissedPenalty', { dmg: penalty }),
          '#ef4444',
          1.2,
          true
        );
      } else {
        this.run.partyHp = Math.max(0, this.run.partyHp - penalty);
        this.spawnFloat(
          270,
          440,
          t(this.meta.language, 'exitMissedPenalty', { dmg: penalty }),
          '#ef4444',
          1.25,
          true
        );
        if (this.run.partyHp <= 0) {
          this.triggerDefeat(t(this.meta.language, 'exitGateDeathReason'));
          return;
        }
      }

      this.persistActiveRun();
      this.emitUI();
    }
  }

  private launchSelectedHero(dirX: number, dirY: number, pullRatio: number): void {
    const hero = this.getHero(this.run.selectedHero);
    if (!hero) return;

    const isTagTeam =
      this.run.lastLaunchedHero !== null && this.run.lastLaunchedHero !== hero.heroId;
    const tagRank = this.skillRank('tag_team_frenzy');
    const doubleShift = this.skillRank('double_shift');
    const flywheel = this.skillRank('relic_infinite_flywheel');
    const pigmentBombard = this.skillRank('pigment_bombard');

    // Reset per-turn counters
    this.run.phase = 'launch';
    this.run.comboCount = 0;
    this.run.turnDamageDealt = 0;
    this.run.resonanceTriggeredThisTurn = false;
    this.firstHitEnemyIdThisTurn = null;
    this.aisHitsThisTurn = 0;
    this.totalBouncesThisTurn = 0;
    this.run.ricochetChargeStacks = 0;
    this.run.reactionCountThisTurn = 0;
    this.tagTeamActiveThisTurn = isTagTeam;
    this.resonanceCooldown = 0;
    this.launchElapsed = 0;
    this.run.inspectedEnemyId = null;

    const supercharger = this.skillRank('relic_sovereign_supercharger');
    for (const h of this.heroes) {
      h.bounces = 0;
      h.wasLaunchedThisTurn = h.heroId === hero.heroId;
      h.lastTrailX = h.x;
      h.lastTrailY = h.y;
      h.friction =
        (h.heroId === 'harv' ? 0.025 : h.heroId === 'lil' ? 0.014 : 0.017) * (flywheel > 0 ? 0.6 : 1);
      h.maxBounces =
        (h.heroId === 'harv'
          ? 7 + (ENGINE_MOD_CATALOG[this.meta.selectedEngineMod]?.bounceBonus ?? 0)
          : h.heroId === 'lil'
          ? 13
          : 11 + pigmentBombard * 2) +
        flywheel * 4 +
        supercharger * 2;
    }

    // Brimstone Carburetor: launching Harv ignites nearby enemies for 45 Hellfire DMG!
    if (hero.heroId === 'harv' && this.skillRank('relic_brimstone_carburetor') > 0) {
      this.spawnShockwave(hero.x, hero.y, 185, '#f97316', 5);
      for (const e of this.enemies) {
        if (e.active && dist(hero.x, hero.y, e.x, e.y) <= 185 + e.radius) {
          this.dealDamageToEnemy(e, 45, '#fb923c', true, 'HELLFIRE LAUNCH!');
        }
      }
    }

    let speedMult = 1 + doubleShift * 0.22;
    if (isTagTeam) {
      speedMult *= 1.15 + tagRank * 0.2;
      if (tagRank > 0) {
        this.run.partyShield += 8 * tagRank;
      }
      this.spawnFloat(hero.x, hero.y - 36, t(this.meta.language, 'relayFloat'), '#fde047', 1.1, true);
    }

    const launchSpeed = hero.baseSpeed * (0.45 + 0.55 * pullRatio) * speedMult;
    hero.vx = dirX * launchSpeed;
    hero.vy = dirY * launchSpeed;
    hero.angle = Math.atan2(dirY, dirX);

    this.run.lastLaunchedHero = hero.heroId;
    this.run.tagTeamReady = false;

    sfx.playLaunch(hero.heroId, isTagTeam);
    this.spawnParticles(
      hero.x - dirX * hero.radius,
      hero.y - dirY * hero.radius,
      14,
      hero.heroId === 'harv'
        ? '#f97316'
        : hero.heroId === 'lil'
        ? '#fb923c'
        : PIGMENT_CATALOG[hero.activePigment].color,
      90,
      280,
      'spark'
    );
    this.emitUI();
  }

  // =========================================================
  // MAIN SIMULATION TICK
  // =========================================================

  private update(dt: number): void {
    this.time += dt;

    if (this.run.bannerTimer > 0) {
      this.run.bannerTimer = Math.max(0, this.run.bannerTimer - dt);
      if (this.run.bannerTimer === 0) {
        this.run.bannerText = null;
        this.run.bannerSubtext = null;
        this.emitUI();
      }
    }

    // Screen shake decay
    if (this.shakeMag > 0.1) {
      this.shakeX = (Math.random() - 0.5) * 2 * this.shakeMag;
      this.shakeY = (Math.random() - 0.5) * 2 * this.shakeMag;
      this.shakeMag *= Math.pow(0.06, dt);
    } else {
      this.shakeMag = 0;
      this.shakeX = 0;
      this.shakeY = 0;
    }

    // Visual effects always tick smoothly even during micro hit-stop
    this.updateVisualFX(dt);

    if (this.run.screen !== 'playing') {
      // Gentle idle animation on title screen
      updatePendulums(this.obstacles, dt);
      return;
    }

    // Micro hit-stop (30-50ms freeze-frame on heavy crits / Resonance combos!)
    if (this.hitStopTimer > 0) {
      this.hitStopTimer = Math.max(0, this.hitStopTimer - dt);
      return;
    }

    if (this.run.phase === 'aim') {
      updatePendulums(this.obstacles, dt);
      this.decayEntityVisuals(dt);
    } else if (this.run.phase === 'launch') {
      this.updateLaunchPhase(dt);
    } else if (this.run.phase === 'enemy_turn') {
      updatePendulums(this.obstacles, dt);
      this.decayEntityVisuals(dt);
      this.updateEnemyTurn(dt);
    } else if (this.run.phase === 'stage_clear') {
      // Wait for user to tap Continue (or tutorial completion), never auto-skip over cutscenes/notifications!
      if (this.run.activeStory) return;
      if (this.stageClearDelay > 0) {
        this.stageClearDelay = Math.max(0, this.stageClearDelay - dt);
      }
    } else if (this.run.phase === 'exit_select') {
      this.updateExitSelectPhase(dt);
    }
  }

  private decayEntityVisuals(dt: number): void {
    for (const h of this.heroes) {
      if (h.hitFlash > 0) h.hitFlash = Math.max(0, h.hitFlash - dt * 5);
      if (h.resonanceGlow > 0) h.resonanceGlow = Math.max(0, h.resonanceGlow - dt * 1.4);
    }
    for (const p of this.peas) {
      if (p.hitFlash > 0) p.hitFlash = Math.max(0, p.hitFlash - dt * 4);
      if (p.hitCooldown > 0) p.hitCooldown = Math.max(0, p.hitCooldown - dt);
      if (p.teleportAnim > 0) p.teleportAnim = Math.max(0, p.teleportAnim - dt * 3);
    }
    for (const e of this.enemies) {
      if (e.hitFlash > 0) e.hitFlash = Math.max(0, e.hitFlash - dt * 5);
      if (e.squash > 0) e.squash = Math.max(0, e.squash - dt * 6);
      if (e.wallSlamCooldown > 0) e.wallSlamCooldown = Math.max(0, e.wallSlamCooldown - dt);
      if (e.exhaustCooldown > 0) e.exhaustCooldown = Math.max(0, e.exhaustCooldown - dt);
    }
  }

  private updateLaunchPhase(dt: number): void {
    this.launchElapsed += dt;
    if (this.resonanceCooldown > 0) {
      this.resonanceCooldown = Math.max(0, this.resonanceCooldown - dt);
    }
    this.decayEntityVisuals(dt);

    // Update afterimage lifetime & gentle homing toward nearest enemy
    for (const img of this.afterimages) {
      if (!img.active) continue;
      img.life -= dt;
      if (img.life <= 0) {
        img.active = false;
        continue;
      }
      const nearest = this.findNearestEnemy(img.x, img.y);
      if (nearest) {
        const toE = norm({ x: nearest.x - img.x, y: nearest.y - img.y });
        img.vx += toE.x * 1650 * dt;
        img.vy += toE.y * 1650 * dt;
      }
    }
    this.afterimages = this.afterimages.filter((a) => a.active);

    // Run rock-solid sub-stepped physics
    const allBodies: PhysicsBody[] = [
      ...this.heroes,
      ...this.peas,
      ...this.enemies,
      ...this.afterimages,
    ];

    const pinballRank = this.skillRank('pinball_monarch');

    stepPhysics(allBodies, this.obstacles, ARENA_BOUNDS, dt, {
      onWallHit: (ev) => this.handleWallHit(ev),
      onObstacleHit: (ev) => this.handleObstacleHit(ev),
      onBodyHit: (ev) => this.handleBodyHit(ev),
      onTeleport: (ev) => this.handleTeleport(ev),
      onLaserHit: (ev) => this.handleLaserHit(ev),
      wallBounceSpeedMult: (body) => {
        if (body.kind === 'hero' && pinballRank > 0) {
          return 1 + pinballRank * 0.1;
        }
        return 1;
      },
    });

    // Update hero facing, skid marks, Harv's Scorched Exhaust, and Ais paint trails
    for (const h of this.heroes) {
      const spd = Math.hypot(h.vx, h.vy);
      if (spd > 35) {
        h.angle = Math.atan2(h.vy, h.vx);
      }

      // Enforce max-bounce failsafe smoothly (rapidly brake once over max bounces)
      if (h.bounces > h.maxBounces) {
        h.vx *= Math.pow(0.08, dt);
        h.vy *= Math.pow(0.08, dt);
      }

      const moved = dist(h.x, h.y, h.lastTrailX, h.lastTrailY);
      if (moved > 14 && spd > 90) {
        if (h.heroId === 'harv') {
          // Stamp tire skid marks onto decal layer!
          const coatCol = h.coatedPigment
            ? PIGMENT_CATALOG[h.coatedPigment].color
            : 'rgba(18, 14, 22, 0.55)';
          this.renderer.stampDecal({
            kind: 'skid',
            x: h.lastTrailX,
            y: h.lastTrailY,
            x2: h.x,
            y2: h.y,
            radius: h.coatedPigment ? 3.2 : 2.6,
            color: coatCol,
            alpha: h.coatedPigment ? 0.5 : 0.45,
            seed: Math.random() * 9999,
          });

          // Spawn Harv's Scorched Exhaust Trail!
          const mod = ENGINE_MOD_CATALOG[this.meta.selectedEngineMod] ?? ENGINE_MOD_CATALOG.siege_v2;
          const furnace = this.skillRank('exhaust_furnace');
          const molten = this.skillRank('relic_molten_treads') > 0 ? 2.0 : 1.0;
          const exhaustDmg = Math.round(9 * mod.exhaustMult * molten * (1 + furnace * 0.7));
          const exhaustRadius = 21 * (mod.exhaustMult > 1.2 ? 1.35 : 1) * (1 + furnace * 0.16);
          const exhaustLife = (2.3 + furnace * 0.45) * molten;
          this.exhaustNodes.push({
            x: h.x - Math.cos(h.angle) * 18,
            y: h.y - Math.sin(h.angle) * 18,
            radius: exhaustRadius,
            damage: exhaustDmg,
            life: exhaustLife,
            maxLife: exhaustLife,
            pigment: h.coatedPigment,
            ignited: false,
          });
        } else if (h.heroId === 'lil' && moved > 20) {
          this.spawnParticles(h.x, h.y, 2, h.lilStance === 'foxfire' ? '#fb923c' : '#fde047', 25, 90, 'spark');
        } else if (h.heroId === 'ais' && moved > 24) {
          // Subtle luminous paint droplets along Ais's fast dashes
          this.renderer.stampDecal({
            kind: 'splatter',
            x: h.x,
            y: h.y,
            radius: 7,
            color: PIGMENT_CATALOG[h.activePigment].color,
            alpha: 0.25,
            seed: Math.floor(Math.random() * 100000),
          });
        }

        h.lastTrailX = h.x;
        h.lastTrailY = h.y;
      }
    }

    // Check enemies crossing Harv's Scorched Exhaust Trail
    for (const enemy of this.enemies) {
      if (!enemy.active || enemy.exhaustCooldown > 0) continue;
      for (const node of this.exhaustNodes) {
        if (dist(enemy.x, enemy.y, node.x, node.y) < enemy.radius + node.radius * 0.85) {
          enemy.exhaustCooldown = 0.26;
          this.dealDamageToEnemy(enemy, node.damage, '#fb923c', false, 'SCORCH');

          // Catalytic Ignition synergy (or baseline ignite if Harv's exhaust hits a pigmented foe!)
          if (enemy.pigment) {
            const catRank = this.skillRank('catalytic_ignition');
            if (catRank > 0 || node.pigment) {
              node.ignited = true;
              const mult = 1.5 + catRank * 0.6;
              this.triggerPigmentReaction(enemy, null, mult, 'IGNITED!');
            }
          }
          break;
        }
      }
    }

    // Check if all enemies were cleared mid-chaos!
    if (this.enemies.every((e) => !e.active)) {
      this.enterStageClear();
      return;
    }

    // Check if all bodies have settled (or 5.8s max-time failsafe)
    const anyMoving =
      this.afterimages.length > 0 ||
      this.heroes.some((h) => Math.hypot(h.vx, h.vy) > 25) ||
      this.enemies.some((e) => e.active && Math.hypot(e.vx, e.vy) > 28);

    if (!anyMoving || this.launchElapsed > 5.8) {
      for (const h of this.heroes) {
        h.vx = 0;
        h.vy = 0;
      }
      for (const e of this.enemies) {
        e.vx = 0;
        e.vy = 0;
      }
      this.afterimages = [];
      this.startEnemyTurn();
    }
  }

  // =========================================================
  // COLLISION & SYNERGY HANDLERS
  // =========================================================

  private handleWallHit(ev: WallHitEvent): void {
    const { body, side, x, y, impactSpeed } = ev;

    if (body.kind === 'hero') {
      const hero = body as HeroEntity;
      this.totalBouncesThisTurn++;
      if (this.skillRank('ricochet_capacitor') > 0) {
        this.run.ricochetChargeStacks++;
      }
      sfx.playBounce(this.totalBouncesThisTurn, false);
      this.spawnParticles(
        x,
        y,
        7,
        hero.heroId === 'harv'
          ? '#fbbf24'
          : hero.heroId === 'lil'
          ? '#fb923c'
          : PIGMENT_CATALOG[hero.activePigment].color,
        70,
        220,
        'spark'
      );

      // Check Painted Wall Ricochet bonus
      const hitWallPaint = this.paintedWalls.find(
        (w) =>
          w.side === side &&
          Math.abs(w.pos - (side === 'left' || side === 'right' ? y : x)) < w.length * 0.55
      );
      if (hitWallPaint && this.skillRank('painted_ricochet') > 0) {
        const boost = 1 + 0.3 * this.skillRank('painted_ricochet');
        hero.vx *= boost;
        hero.vy *= boost;
        if (hero.heroId !== 'ais') {
          hero.coatedPigment = hitWallPaint.pigment;
          hero.coatedTurns = 2;
        }
        this.spawnFloat(x, y, 'MURAL BOOST!', PIGMENT_CATALOG[hitWallPaint.pigment].glow, 0.95);
      }

      // Ais (or pigment-coated Harv) paints the wall!
      const paintType = hero.heroId === 'ais' ? hero.activePigment : hero.coatedPigment;
      if (paintType) {
        this.paintedWalls.push({
          side,
          pos: side === 'left' || side === 'right' ? y : x,
          length: 95,
          pigment: paintType,
          life: 6.5,
        });
        this.renderer.stampDecal({
          kind: 'splatter',
          x: clamp(x, ARENA_BOUNDS.left + 8, ARENA_BOUNDS.right - 8),
          y: clamp(y, ARENA_BOUNDS.top + 8, ARENA_BOUNDS.bottom - 8),
          radius: 16,
          color: PIGMENT_CATALOG[paintType].color,
          alpha: 0.42,
          seed: Math.floor(Math.random() * 99999),
        });
      }

      // Lil's Foxfire Stance & Nine-Tail Foxfire on wall bounce!
      if (hero.heroId === 'lil') {
        if (hero.lilStance === 'foxfire') {
          const target = this.findNearestEnemy(x, y);
          if (target) {
            this.spawnLightning(x, y, target.x, target.y, '#fb923c');
            this.dealDamageToEnemy(target, 16, '#fdba74', false, 'FOXFIRE!');
          }
        }
        const foxTails = this.skillRank('foxfire_tails');
        if (foxTails > 0 && hero.bounces % 3 === 0) {
          const burstDmg = 50 * foxTails;
          this.spawnShockwave(hero.x, hero.y, 145, '#fb923c', 5);
          this.run.resonanceCharge = Math.min(this.run.resonanceMaxCharge, this.run.resonanceCharge + 1);
          for (const e of this.enemies) {
            if (e.active && dist(hero.x, hero.y, e.x, e.y) <= 145 + e.radius) {
              this.dealDamageToEnemy(e, burstDmg, '#fde047', true, 'NINE-TAIL BURST!');
            }
          }
        }
      }

      // Prismatic Echo skill: spawn 2 chromatic afterimages per stack on wall bounce!
      const echoRank = this.skillRank('prismatic_echo');
      if (echoRank > 0 && this.afterimages.length < 14) {
        const count = echoRank * 2;
        const pig = hero.heroId === 'ais' ? hero.activePigment : hero.coatedPigment ?? this.getHero('ais')?.activePigment ?? 'crimson';
        for (let i = 0; i < count; i++) {
          const ang = Math.atan2(hero.vy, hero.vx) + (i - (count - 1) * 0.5) * 0.45;
          this.afterimages.push({
            id: nextEntityId('echo'),
            kind: 'afterimage',
            x: hero.x,
            y: hero.y,
            vx: Math.cos(ang) * 760,
            vy: Math.sin(ang) * 760,
            radius: 10,
            mass: 0.4,
            restitution: 0.95,
            friction: 0.006,
            active: true,
            bounces: 0,
            maxBounces: 4,
            teleportCooldown: 0,
            laserCooldown: 0,
            pigment: pig,
            damage: Math.round(14 * this.getPigmentDamageMult()),
            life: 1.15,
            maxLife: 1.15,
            hitIds: new Set<string>(),
          });
        }
      }

      // Perpetual Flywheel Relic: every 4th bounce fires a Homing Chromatic Bolt!
      if (this.skillRank('relic_infinite_flywheel') > 0 && this.totalBouncesThisTurn % 4 === 0) {
        const target = this.findNearestEnemy(hero.x, hero.y);
        if (target) {
          const d = norm({ x: target.x - hero.x, y: target.y - hero.y });
          this.afterimages.push({
            id: nextEntityId('bolt'),
            kind: 'afterimage',
            x: hero.x,
            y: hero.y,
            vx: d.x * 1100,
            vy: d.y * 1100,
            radius: 12,
            mass: 0.5,
            restitution: 0.9,
            friction: 0.002,
            active: true,
            bounces: 0,
            maxBounces: 2,
            teleportCooldown: 0,
            laserCooldown: 0,
            pigment: this.getHero('ais')?.activePigment ?? 'cobalt',
            damage: Math.round(28 * this.getPigmentDamageMult()),
            life: 1.2,
            maxLife: 1.2,
            hitIds: new Set<string>(),
          });
        }
      }
    } else if (body.kind === 'enemy') {
      const enemy = body as EnemyEntity;
      if (impactSpeed > 150 && enemy.wallSlamCooldown <= 0) {
        enemy.wallSlamCooldown = 0.25;
        const anvilMult = this.skillRank('relic_anvil_walls') > 0 ? 2.5 : 1.0;
        if (anvilMult > 1) {
          enemy.armor = Math.max(0, enemy.armor - 14);
        }
        const slamDmg = Math.round(Math.min(45, impactSpeed * 0.032) * anvilMult);
        this.dealDamageToEnemy(enemy, slamDmg, '#e2e8f0', anvilMult > 1, 'WALL SLAM');
        if (!enemy.active) {
          this.unlockAchievement('ach_wall_slammer');
        }
        this.addShake(4);

        // Check if enemy slammed into a Painted Wall!
        const hitWallPaint = this.paintedWalls.find(
          (w) =>
            w.side === side &&
            Math.abs(w.pos - (side === 'left' || side === 'right' ? y : x)) < w.length * 0.6
        );
        if (hitWallPaint) {
          this.applyPigmentToEnemy(enemy, hitWallPaint.pigment, 1);
          this.triggerPigmentReaction(enemy, null, 1.2, 'WALL PAINT!');
        }

        // Siege Wall-Breaker Legendary Skill: Enemies knocked into walls explode for % max HP!
        const wallBreaker = this.skillRank('wall_slam_detonation');
        if (wallBreaker > 0 && enemy.active) {
          const pct = 0.38 + (wallBreaker - 1) * 0.2;
          const cap = enemy.isBoss ? Math.round(enemy.maxHp * 0.22 * wallBreaker) : Math.round(enemy.maxHp * pct);
          sfx.playExplosion();
          this.addHitStop(0.042);
          this.addShake(11);
          this.spawnShockwave(enemy.x, enemy.y, 130, '#f97316', 5);
          this.spawnParticles(enemy.x, enemy.y, 22, '#fb923c', 120, 380, 'shard');
          this.dealDamageToEnemy(enemy, cap, '#fb923c', true, 'WALL DETONATION!');
          if (!enemy.active) {
            this.unlockAchievement('ach_wall_slammer');
          }
          for (const other of this.enemies) {
            if (other.active && other.id !== enemy.id && dist(enemy.x, enemy.y, other.x, other.y) <= 130) {
              this.dealDamageToEnemy(other, Math.round(cap * 0.65), '#fdba74', false, 'BLAST');
            }
          }
        }
      }
    }
  }

  private handleObstacleHit(ev: ObstacleHitEvent): void {
    const { body, obstacle, x, y } = ev;
    if (body.kind === 'hero') {
      if (this.skillRank('ricochet_capacitor') > 0) {
        this.run.ricochetChargeStacks++;
      }
      // Bumper Barony: hitting obstacles fires homing Chromatic Shards!
      const barony = this.skillRank('bumper_barony');
      if (barony > 0 && this.afterimages.length < 16) {
        const count = 1 + barony;
        const pig = this.getHero('ais')?.activePigment ?? 'crimson';
        for (let i = 0; i < count; i++) {
          const ang = (i * Math.PI * 2) / count + Math.random();
          this.afterimages.push({
            id: nextEntityId('shard'),
            kind: 'afterimage',
            x,
            y,
            vx: Math.cos(ang) * 860,
            vy: Math.sin(ang) * 860,
            radius: 9,
            mass: 0.4,
            restitution: 0.92,
            friction: 0.005,
            active: true,
            bounces: 0,
            maxBounces: 3,
            teleportCooldown: 0,
            laserCooldown: 0,
            pigment: pig,
            damage: Math.round(15 * this.getPigmentDamageMult()),
            life: 1.0,
            maxLife: 1.0,
            hitIds: new Set<string>(),
          });
        }
      }
    }
    if (obstacle.kind === 'prism_pillar') {
      sfx.playBounce(this.totalBouncesThisTurn + 3, true);
      this.spawnShockwave(obstacle.x, obstacle.y, (obstacle.radius ?? 24) * 2.5, '#7dd3fc', 3);
      this.spawnParticles(x, y, 12, '#e879f9', 100, 300, 'shard');
      if (body.kind === 'hero') {
        this.totalBouncesThisTurn++;
        this.spawnFloat(obstacle.x, obstacle.y - 24, 'PRISM SURGE!', '#7dd3fc', 0.9);
        if (this.skillRank('relic_rift_stabilizer') > 0) {
          this.triggerRiftPulse(body.x, body.y);
        }
      }
    } else if (obstacle.kind === 'bumper_rect') {
      sfx.playBounce(this.totalBouncesThisTurn, false);
      this.spawnParticles(x, y, 6, '#fbbf24', 60, 180, 'spark');
    } else if (obstacle.kind === 'pendulum') {
      sfx.playHit(true, false, 2);
      this.addShake(6);
      this.spawnParticles(x, y, 10, '#f97316', 90, 260, 'spark');
      if (body.kind === 'enemy') {
        this.dealDamageToEnemy(body as EnemyEntity, 22, '#f97316', false, 'PENDULUM');
      } else if (body.kind === 'hero') {
        this.damageParty(6, 'Spiked Pendulum');
      }
    }
  }

  private triggerRiftPulse(x: number, y: number): void {
    this.run.partyShield += 10;
    this.spawnShockwave(x, y, 165, '#e879f9', 5);
    for (const e of this.enemies) {
      if (e.active && dist(x, y, e.x, e.y) <= 165 + e.radius) {
        this.dealDamageToEnemy(e, 65, '#f0abfc', true, 'ASTRAL PULSE!');
      }
    }
  }

  private handleTeleport(ev: TeleportEvent): void {
    sfx.playTeleport();
    this.spawnShockwave(ev.from.x, ev.from.y, 52, ev.from.color ?? '#38bdf8', 3);
    this.spawnShockwave(ev.to.x, ev.to.y, 56, ev.to.color ?? '#38bdf8', 3.5);
    this.spawnParticles(ev.to.x, ev.to.y, 14, ev.to.color ?? '#38bdf8', 80, 240, 'spark');
    if (ev.body.kind === 'hero' && this.skillRank('relic_rift_stabilizer') > 0) {
      this.triggerRiftPulse(ev.to.x, ev.to.y);
    }
  }

  private handleLaserHit(ev: LaserHitEvent): void {
    sfx.playLightning();
    this.spawnParticles(ev.body.x, ev.body.y, 10, '#ef4444', 90, 240, 'spark');
    if (ev.body.kind === 'enemy') {
      this.dealDamageToEnemy(ev.body as EnemyEntity, (ev.obstacle.damage ?? 9) * 2, '#f87171', false, 'LASER MOAT');
    } else if (ev.body.kind === 'hero') {
      this.damageParty(ev.obstacle.damage ?? 9, 'Laser-Moat');
    }
  }

  private handleBodyHit(ev: BodyHitEvent): void {
    const { a, b, x, y, nx, ny, impactSpeed } = ev;

    // 0. HERO <-> PEA: PEANUT SUPER-BOUNCE!!
    if ((a.kind === 'hero' && b.kind === 'pea') || (b.kind === 'hero' && a.kind === 'pea')) {
      const hero = (a.kind === 'hero' ? a : b) as HeroEntity;
      const pea = (a.kind === 'pea' ? a : b) as PeaEntity;
      this.handleHeroHitPea(hero, pea);
      return;
    }

    // 1. HERO <-> HERO: RESONANCE COMBO (Only triggers when Resonance Charge is FULL!)
    if (a.kind === 'hero' && b.kind === 'hero') {
      const ha = a as HeroEntity;
      const hb = b as HeroEntity;
      const speedA = Math.hypot(ha.vx, ha.vy);
      const speedB = Math.hypot(hb.vx, hb.vy);
      const striker = speedA >= speedB ? ha : hb;
      const partner = striker === ha ? hb : ha;
      if (this.run.resonanceCharge >= this.run.resonanceMaxCharge) {
        this.triggerResonanceCombo(striker, partner, x, y, nx, ny);
      } else if (this.resonanceCooldown <= 0) {
        this.resonanceCooldown = 0.25;
        sfx.playBounce(2, false);
        this.spawnParticles(x, y, 6, '#94a3b8', 60, 160, 'spark');
        this.spawnFloat(
          x,
          y - 22,
          `⚡ ${this.run.resonanceCharge}/${this.run.resonanceMaxCharge}`,
          '#cbd5e1',
          0.85
        );
      }
      return;
    }

    // 2. AFTERIMAGE <-> ENEMY
    if (a.kind === 'afterimage' || b.kind === 'afterimage') {
      const img = (a.kind === 'afterimage' ? a : b) as AfterimageEntity;
      const enemy = (a.kind === 'enemy' ? a : b) as EnemyEntity;
      if (img.hitIds.has(enemy.id)) return;
      img.hitIds.add(enemy.id);
      this.applyPigmentToEnemy(enemy, img.pigment, 1);
      const lensMult = this.skillRank('relic_prism_lens') > 0 ? 2 : 1;
      this.dealDamageToEnemy(enemy, Math.round(img.damage * lensMult), PIGMENT_CATALOG[img.pigment].glow, lensMult > 1, 'ECHO');
      sfx.playPigmentSplash(img.pigment);
      img.active = false;
      return;
    }

    // 3. HERO <-> ENEMY
    if (
      (a.kind === 'hero' && b.kind === 'enemy') ||
      (b.kind === 'hero' && a.kind === 'enemy')
    ) {
      const hero = (a.kind === 'hero' ? a : b) as HeroEntity;
      const enemy = (a.kind === 'enemy' ? a : b) as EnemyEntity;
      this.handleHeroHitEnemy(hero, enemy, x, y, nx, ny, impactSpeed);
      return;
    }

    // 4. ENEMY <-> ENEMY (Bowling Domino Slam!)
    if (a.kind === 'enemy' && b.kind === 'enemy' && impactSpeed > 130) {
      const ea = a as EnemyEntity;
      const eb = b as EnemyEntity;
      const dominoRank = this.skillRank('domino_juggernaut');
      const baseBowling = Math.round(impactSpeed * 0.025 * (dominoRank > 0 ? 1.4 + (dominoRank - 1) * 0.6 : 0.75));
      if (baseBowling >= 4) {
        sfx.playHit(false, false, this.run.comboCount);
        this.dealDamageToEnemy(ea, baseBowling, '#e2e8f0', false, dominoRank > 0 ? 'DOMINO!' : 'CRASH');
        this.dealDamageToEnemy(eb, baseBowling, '#e2e8f0', false, dominoRank > 0 ? 'DOMINO!' : 'CRASH');
        this.spawnParticles(x, y, 8, '#cbd5e1', 70, 200, 'spark');
      }
    }
  }

  private handleHeroHitPea(hero: HeroEntity, pea: PeaEntity): void {
    if (pea.hitCooldown > 0) return;
    pea.hitCooldown = 0.22;
    pea.hitFlash = 1;

    sfx.playPeaBounce();
    this.addHitStop(0.032);
    this.addShake(7);

    // HUGE PEANUT BOOST: +45% Speed, +2 Free Bounces, +1 Resonance Charge, +1 Damage Buff, +6 Shield!
    hero.vx *= 1.45;
    hero.vy *= 1.45;
    hero.maxBounces += 2;
    hero.peaBoostCharges++;
    this.run.partyShield += 6;
    this.run.resonanceCharge = Math.min(this.run.resonanceMaxCharge, this.run.resonanceCharge + 1);

    this.spawnShockwave(pea.x, pea.y, 125, '#facc15', 5);
    this.spawnParticles(pea.x, pea.y, 18, '#fde047', 90, 290, 'shard');
    this.spawnFloat(pea.x, pea.y - 28, '🥜 PEANUT BOOST!', '#fde047', 1.2, true, '+45% SPD • +1⚡ • +DMG');

    // Launch crunchy homing Nut-Shell Shards at nearby enemies!
    const roasted = this.skillRank('roasted_peanuts');
    const shardCount = 2 + (roasted > 0 ? roasted + 1 : 0);
    if (roasted > 0) {
      this.healParty(4 + (roasted - 1) * 2);
    }
    const targets = this.findNearestEnemies(pea.x, pea.y, shardCount);
    for (const target of targets) {
      this.spawnLightning(pea.x, pea.y, target.x, target.y, '#facc15');
      this.dealDamageToEnemy(target, 20 + roasted * 10, '#fde047', false, 'NUT SHARD!');
    }
    this.emitUI();
  }

  private triggerResonanceCombo(
    striker: HeroEntity,
    partner: HeroEntity,
    x: number,
    y: number,
    nx: number,
    ny: number
  ): void {
    if (this.resonanceCooldown > 0) return;
    this.resonanceCooldown = 0.28;

    // Consume Resonance Charge (refunded by Overcharged Flywheel relic!)
    const refund = this.skillRank('relic_echo_capacitor');
    this.run.resonanceCharge = Math.min(this.run.resonanceMaxCharge, refund);

    const perpRank = this.skillRank('perpetual_resonance');
    const sparkplug = this.skillRank('relic_philosopher_sparkplug');
    const aegis = this.skillRank('wax_seal_aegis');
    const nova = this.skillRank('chromatic_nova');

    this.run.resonanceTriggeredThisTurn = true;
    this.run.resonanceCountThisBattle++;
    if (this.run.resonanceCountThisBattle >= 3) {
      this.unlockAchievement('ach_resonance_master');
    }
    if (this.run.tutorial.active) {
      this.run.tutorial.resonanceDone = true;
    }
    this.run.comboCount += 2;
    if (this.run.comboCount >= 10) {
      this.unlockAchievement('ach_combo_10');
    }
    striker.resonanceGlow = 1;
    partner.resonanceGlow = 1;

    const harvHitAis = striker.heroId === 'harv';
    sfx.playResonance(harvHitAis);
    this.addHitStop(0.048);
    this.addShake(11);

    // Perpetual Resonance grants free extra bounces & speed surge
    if (perpRank > 0) {
      striker.maxBounces += 2 * perpRank;
      partner.maxBounces += 2 * perpRank;
    }
    if (aegis > 0) {
      this.run.partyShield += 8;
    }

    const ais = this.getHero('ais');
    const pigment = ais?.activePigment ?? 'crimson';
    const pigInfo = PIGMENT_CATALOG[pigment];

    const resRadiusScale = this.skillRank('relic_precharged_cap') > 0 ? 1.1 : 1;
    const resDmgMult =
      (1 +
        perpRank * 0.45 +
        this.skillRank('dynamo_alternator') * 0.15 +
        this.skillRank('relic_echo_capacitor') * 0.25) *
      (sparkplug > 0 ? 1.5 : 1);

    if (partner.heroId === 'lil') {
      // ANY HERO hits Lil -> FOXFIRE RICOCHET! Launches Lil at 1.55x speed with a Foxfire Shockwave!
      const pDir = norm({
        x: partner.vx !== 0 || partner.vy !== 0 ? partner.vx : nx,
        y: partner.vx !== 0 || partner.vy !== 0 ? partner.vy : ny,
      });
      const foxSpeed = Math.max(1520, Math.hypot(partner.vx, partner.vy) * (1.55 + perpRank * 0.3));
      partner.vx = pDir.x * foxSpeed;
      partner.vy = pDir.y * foxSpeed;
      const waveRadius = (185 + perpRank * 25) * resRadiusScale;
      const waveDmg = Math.round(30 * resDmgMult);
      this.spawnShockwave(partner.x, partner.y, waveRadius, '#fb923c', 6);
      this.spawnParticles(partner.x, partner.y, 26, '#fb923c', 120, 380, 'shard');
      this.spawnFloat(x, y - 24, '🦊 FOXFIRE RICOCHET!', '#fb923c', 1.25, true, 'LIL 1.55× DASH');
      for (const e of this.enemies) {
        if (e.active && dist(partner.x, partner.y, e.x, e.y) <= waveRadius + e.radius) {
          e.bleedStacks = Math.min(10, e.bleedStacks + 2);
          this.dealDamageToEnemy(e, waveDmg, '#fdba74', true, 'FOXFIRE!');
          if (sparkplug > 0 && e.active) {
            this.applyPigmentToEnemy(e, 'crimson', 1);
            this.triggerPigmentReaction(e, striker, 1.2, 'SPARKPLUG!');
          }
        }
      }
    } else if (striker.heroId === 'lil') {
      // Lil hits Partner -> FERAL FRENZY! +35% partner speed, +1 free bounce, & Wild Bleed AoE!
      const pDir = norm({
        x: partner.vx !== 0 || partner.vy !== 0 ? partner.vx : -nx,
        y: partner.vx !== 0 || partner.vy !== 0 ? partner.vy : -ny,
      });
      const boostSpeed = Math.max(1260, Math.hypot(partner.vx, partner.vy) * (1.35 + perpRank * 0.25));
      partner.vx = pDir.x * boostSpeed;
      partner.vy = pDir.y * boostSpeed;
      partner.maxBounces += 1;
      const waveRadius = (180 + perpRank * 22) * resRadiusScale;
      const waveDmg = Math.round(24 * resDmgMult);
      this.spawnShockwave(partner.x, partner.y, waveRadius, '#fb923c', 5);
      this.spawnFloat(x, y - 24, '🐾 FERAL FRENZY!', '#fde047', 1.2, true, '+35% SPD & BLEED AOE');
      for (const e of this.enemies) {
        if (e.active && dist(partner.x, partner.y, e.x, e.y) <= waveRadius + e.radius) {
          e.bleedStacks = Math.min(10, e.bleedStacks + 2);
          this.dealDamageToEnemy(e, waveDmg, '#fca5a5', true, 'BLEED +2');
          if (sparkplug > 0 && e.active) {
            this.applyPigmentToEnemy(e, 'cobalt', 1);
            this.triggerPigmentReaction(e, striker, 1.2, 'SPARKPLUG!');
          }
        }
      }
    } else if (harvHitAis) {
      // Harv hits Ais -> Launches Ais like a billiard ball at 1.4x speed + Chromatic Shockwave!
      const pDir = norm({
        x: partner.vx !== 0 || partner.vy !== 0 ? partner.vx : nx,
        y: partner.vx !== 0 || partner.vy !== 0 ? partner.vy : ny,
      });
      const billiardSpeed = Math.max(
        1380,
        Math.hypot(partner.vx, partner.vy) * (1.4 + perpRank * 0.3)
      );
      partner.vx = pDir.x * billiardSpeed;
      partner.vy = pDir.y * billiardSpeed;

      const waveRadius = (175 + perpRank * 25) * resRadiusScale;
      const waveDmg = Math.round(26 * this.getPigmentDamageMult() * resDmgMult);
      this.spawnShockwave(partner.x, partner.y, waveRadius, pigInfo.color, 6);
      this.spawnShockwave(partner.x, partner.y, waveRadius * 0.72, '#fde047', 3);
      this.spawnParticles(partner.x, partner.y, 26, pigInfo.color, 110, 360, 'shard');
      this.spawnFloat(x, y - 24, 'RESONANCE SHOCKWAVE!', '#fde047', 1.25, true, 'AIS 1.4× BILLIARD');

      for (const e of this.enemies) {
        if (e.active && dist(partner.x, partner.y, e.x, e.y) <= waveRadius + e.radius) {
          this.applyPigmentToEnemy(e, pigment, 1);
          this.dealDamageToEnemy(e, waveDmg, pigInfo.glow, true, 'SHOCKWAVE');
          if (sparkplug > 0) {
            this.triggerPigmentReaction(e, striker, 1.3, 'SPARKPLUG!');
          }
        }
      }
    } else {
      // Ais hits Harv -> Coats Harv's tires in Ais's active pigment + boosts Harv's momentum!
      partner.coatedPigment = pigment;
      partner.coatedTurns = 2;
      const pDir = norm({
        x: partner.vx !== 0 || partner.vy !== 0 ? partner.vx : -nx,
        y: partner.vx !== 0 || partner.vy !== 0 ? partner.vy : -ny,
      });
      const boostSpeed = Math.max(
        1180,
        Math.hypot(partner.vx, partner.vy) * (1.35 + perpRank * 0.28)
      );
      partner.vx = pDir.x * boostSpeed;
      partner.vy = pDir.y * boostSpeed;

      this.spawnShockwave(partner.x, partner.y, 125, pigInfo.color, 5);
      this.spawnParticles(partner.x, partner.y, 22, pigInfo.color, 90, 300, 'spark');
      this.spawnFloat(x, y - 24, 'CHROMATIC TIRES!', pigInfo.glow, 1.2, true, 'HARV COATED + BOOST');
    }

    if (sparkplug > 0) {
      striker.vx *= 1.35;
      striker.vy *= 1.35;
      partner.vx *= 1.2;
      partner.vy *= 1.2;
    }

    if (nova > 0 || this.skillRank('relic_devils_pinkslip') > 0) {
      this.triggerChromaticNova(x, y, Math.max(1, nova));
    }

    // Harmonic Tuning Fork: +35% speed to both heroes, +14 Shield, reset bounce counter to 0!
    if (this.skillRank('relic_harmonic_tuning_fork') > 0) {
      striker.vx *= 1.35;
      striker.vy *= 1.35;
      partner.vx *= 1.35;
      partner.vy *= 1.35;
      striker.bounces = 0;
      partner.bounces = 0;
      this.run.partyShield += 14;
    }

    // Crown-Breaker Piston: Resonance shreds 18 Armor off all enemies!
    if (this.skillRank('relic_crown_breaker') > 0) {
      for (const e of this.enemies) {
        if (e.active && e.armor > 0) {
          e.armor = Math.max(0, e.armor - 18);
        }
      }
    }

    // Twin-Comet Resonance: blasts a piercing Solar Beam through nearest enemy!
    const comet = this.skillRank('twin_comet');
    if (comet > 0) {
      const target = this.findNearestEnemy(x, y);
      if (target) {
        const beamDmg = Math.round((85 + (comet - 1) * 55) * this.getPigmentDamageMult());
        sfx.playLightning();
        this.spawnLightning(x, y, target.x, target.y, '#fde047');
        this.dealDamageToEnemy(target, beamDmg, '#fde047', true, 'SOLAR COMET!');
      }
    }

    this.emitUI();
  }

  private handleHeroHitEnemy(
    hero: HeroEntity,
    enemy: EnemyEntity,
    x: number,
    y: number,
    nx: number,
    ny: number,
    impactSpeed: number
  ): void {
    this.run.comboCount++;
    if (this.run.comboCount >= 10) {
      this.unlockAchievement('ach_combo_10');
    }
    // Charge Resonance Meter whenever EITHER hero hits an enemy!
    if (this.run.resonanceCharge < this.run.resonanceMaxCharge) {
      this.run.resonanceCharge = Math.min(
        this.run.resonanceMaxCharge,
        this.run.resonanceCharge + 1
      );
      if (this.run.resonanceCharge >= this.run.resonanceMaxCharge) {
        this.spawnFloat(hero.x, hero.y - 36, '⚡ RESONANCE READY!', '#fde047', 1.0, true);
      }
    }
    const speed = Math.max(impactSpeed, Math.hypot(hero.vx, hero.vy));

    // Apply extra knockback for Harv (heavy Iron-Steed feel!)
    const mod = ENGINE_MOD_CATALOG[this.meta.selectedEngineMod] ?? ENGINE_MOD_CATALOG.siege_v2;
    const doubleShift = this.skillRank('double_shift');
    if (hero.heroId === 'harv') {
      const kbBoost = 1.28 * mod.knockbackMult * (1 + doubleShift * 0.3);
      const dir = norm({ x: enemy.x - hero.x, y: enemy.y - hero.y });
      enemy.vx += dir.x * Math.min(480, speed * 0.32 * kbBoost);
      enemy.vy += dir.y * Math.min(480, speed * 0.32 * kbBoost);
    }

    // Zero-Day Rune-Slate & Siege Grapple-Chain on first hit this turn
    if (this.firstHitEnemyIdThisTurn === null) {
      this.firstHitEnemyIdThisTurn = enemy.id;
      if (this.skillRank('relic_runeslate_exploit') > 0) {
        enemy.armor = 0;
        this.spawnFloat(enemy.x, enemy.y - 42, 'FIREWALL BREACHED!', '#38bdf8', 1.15, true);
      }
      const grapple = this.skillRank('siege_grapple');
      if (hero.heroId === 'harv' && grapple > 0) {
        const pulled = this.findNearestEnemies(enemy.x, enemy.y, 1 + grapple, enemy.id);
        for (const p of pulled) {
          const d = norm({ x: enemy.x - p.x, y: enemy.y - p.y });
          p.vx += d.x * 620;
          p.vy += d.y * 620;
          this.spawnLightning(hero.x, hero.y, p.x, p.y, '#fbbf24');
        }
      }
    }

    // Calculate multiplicative damage!
    let dmg = hero.baseDamage;

    // Velocity scaling (Harv scales hardest with velocity!)
    const nitroRank = this.skillRank('nitro_overdrive');
    const carbMult = this.skillRank('relic_brimstone_carburetor') > 0 ? 1.55 : 1.0;
    const velRatio = clamp(speed / 780, 0.55, 2.8);
    if (hero.heroId === 'harv') {
      dmg *= 0.8 + velRatio * (0.65 * carbMult * Math.pow(1.45, nitroRank));
    } else {
      dmg *= 0.85 + velRatio * 0.35;
    }

    // Tag-Team Bonus when alternating heroes
    if (hero.wasLaunchedThisTurn && this.tagTeamActiveThisTurn) {
      const tagRank = this.skillRank('tag_team_frenzy');
      dmg *= 1.25 + tagRank * 0.35;
    }

    // Billiard Baron compounding combo multiplier
    const billiardRank = this.skillRank('billiard_baron');
    if (billiardRank > 0 && this.run.comboCount > 1) {
      dmg *= Math.pow(1 + 0.22 * billiardRank, Math.min(10, this.run.comboCount - 1));
    }

    // Pinball Monarch per-bounce bonus
    const pinballRank = this.skillRank('pinball_monarch');
    if (pinballRank > 0 && hero.bounces > 0) {
      dmg *= 1 + 0.18 * pinballRank * hero.bounces;
    }

    // Zero-Day vulnerability
    if (
      this.skillRank('relic_runeslate_exploit') > 0 &&
      this.firstHitEnemyIdThisTurn === enemy.id
    ) {
      dmg *= 2.0;
    }

    // Viridian vulnerability
    if (enemy.pigment === 'viridian') {
      dmg *= 1.3;
    }

    // Ricochet Capacitor stored bounce charge
    const capRank = this.skillRank('ricochet_capacitor');
    if (capRank > 0 && this.run.ricochetChargeStacks > 0) {
      const bonus = (0.16 + (capRank - 1) * 0.08) * this.run.ricochetChargeStacks;
      dmg *= 1 + bonus;
      this.run.ricochetChargeStacks = 0;
    }

    // Golden Gearbox economy scaling (now scales with Mid-Run Gold Crowns!)
    const gearRank = this.skillRank('golden_gearbox');
    if (gearRank > 0 && this.run.gold > 0) {
      const pct = Math.min(1.2, Math.floor(this.run.gold / 4) * 0.01) * gearRank;
      dmg *= 1 + pct;
    }

    // Crown-Breaker Piston vs Bosses & Elites
    if (this.skillRank('relic_crown_breaker') > 0 && (enemy.isBoss || enemy.isElite)) {
      dmg *= 1.45;
    }

    // Pea Boost Buff (+40% + 20% per Twin-Shell Pod stack!)
    if (hero.peaBoostCharges > 0) {
      const podRank = this.skillRank('relic_peanut_pod');
      dmg *= 1.4 + podRank * 0.2;
      hero.peaBoostCharges--;
    }

    // Achievement Shop Relics Damage Multipliers
    if (this.skillRank('relic_sovereign_supercharger') > 0) {
      dmg *= 1.28;
    }
    if (this.skillRank('relic_untouchable_halo') > 0 && this.run.partyHp >= this.run.partyMaxHp) {
      dmg *= 1.3;
    }
    if (this.skillRank('relic_devils_pinkslip') > 0) {
      dmg *= 1.35;
    }

    // Crit check
    const critChance =
      0.08 +
      this.skillRank('crit_crankshaft') * 0.22 +
      (hero.heroId === 'lil' && hero.lilStance === 'pounce' ? 0.25 : 0) +
      (hero.heroId === 'lil' ? this.skillRank('wild_pounce_claws') * 0.18 : 0) +
      (this.skillRank('relic_chronicle_bookmark') > 0 ? 0.1 : 0) +
      (this.skillRank('relic_devils_pinkslip') > 0 ? 0.2 : 0) +
      (speed > 1350 ? 0.12 : 0);
    const isCrit = Math.random() < critChance;
    if (isCrit) {
      dmg *= 1.85;
    }

    const finalDmg = Math.max(4, Math.round(dmg));
    const heavy = hero.heroId === 'harv' && speed > 620;

    sfx.playHit(heavy, isCrit, this.run.comboCount);
    if (heavy || isCrit) {
      this.addHitStop(isCrit ? 0.042 : 0.032);
      this.addShake(isCrit ? 9 : 6);
    } else {
      this.addShake(3);
    }

    const hitColor = isCrit
      ? '#fde047'
      : hero.heroId === 'harv'
      ? '#fbbf24'
      : hero.heroId === 'lil'
      ? '#fb923c'
      : PIGMENT_CATALOG[hero.activePigment].glow;

    this.dealDamageToEnemy(enemy, finalDmg, hitColor, isCrit);
    this.spawnParticles(x, y, heavy ? 16 : 10, hitColor, 90, 290, 'spark');

    // Lil — Feral Foxlet Claws: applies Feral Bleed + Double-Claw Slash in Pounce stance / Razor Claws!
    if (hero.heroId === 'lil' && enemy.active) {
      const bleedAdd = hero.lilStance === 'howl' ? 2 : 1;
      enemy.bleedStacks = Math.min(10, enemy.bleedStacks + bleedAdd);
      if (hero.lilStance === 'howl') {
        for (const other of this.enemies) {
          if (other.active && other.id !== enemy.id && dist(enemy.x, enemy.y, other.x, other.y) <= 135) {
            other.bleedStacks = Math.min(10, other.bleedStacks + 1);
          }
        }
      }
      const clawRank = this.skillRank('wild_pounce_claws');
      if (speed > 450 && (hero.lilStance === 'pounce' || clawRank > 0)) {
        const secondDmg = Math.max(5, Math.round(finalDmg * (0.4 + clawRank * 0.4)));
        this.dealDamageToEnemy(enemy, secondDmg, '#fb923c', false, 'CLAW ×2!');
      }
    }

    // Pinball Emperor's Crown: every hit at 5x Combo or higher blasts a 45-DMG shockwave!
    if (this.skillRank('relic_domino_crown') > 0 && this.run.comboCount >= 5) {
      this.spawnShockwave(x, y, 120, '#fde047', 4);
      for (const other of this.enemies) {
        if (other.active && dist(x, y, other.x, other.y) <= 120 + other.radius) {
          this.dealDamageToEnemy(other, 45, '#fde047', true, 'PINBALL BLAST!');
        }
      }
    }

    // Elite Thorns affix reflects minor damage
    if (enemy.affix === 'thorns') {
      this.damageParty(4, 'Elite Thorns');
    }

    // Nitro Overdrive Sonic Boom on high-speed Harv hit
    if (hero.heroId === 'harv' && nitroRank > 0 && speed > 960) {
      this.spawnShockwave(x, y, 125, '#fb923c', 4);
      for (const other of this.enemies) {
        if (other.active && other.id !== enemy.id && dist(x, y, other.x, other.y) < 125) {
          this.dealDamageToEnemy(other, Math.round(finalDmg * 0.5), '#fdba74', false, 'SONIC BOOM');
        }
      }
    }

    // Voltaic Axle skill: Harv's heavy hits arc lightning
    const voltaicRank = this.skillRank('voltaic_axle');
    if (hero.heroId === 'harv' && voltaicRank > 0) {
      const targets = this.findNearestEnemies(enemy.x, enemy.y, voltaicRank, enemy.id);
      if (targets.length > 0) sfx.playLightning();
      for (const t of targets) {
        this.spawnLightning(enemy.x, enemy.y, t.x, t.y, '#38bdf8');
        this.dealDamageToEnemy(t, Math.round(finalDmg * 0.6), '#7dd3fc', false, 'VOLTAIC');
      }
    }

    // Pigment Application & Reaction System!
    // 1. If enemy ALREADY had a pigment, trigger its Volatile Reaction!
    if (enemy.pigment) {
      this.triggerPigmentReaction(enemy, hero, 1.0);
    }

    // 2. Apply pigment if hit by Ais OR Pigment-Coated Harv
    const appliedPigment =
      hero.heroId === 'ais' ? hero.activePigment : hero.coatedPigment;
    if (appliedPigment && enemy.active) {
      const stacks = hero.heroId === 'ais' && this.skillRank('pigment_bombard') > 0 ? 2 : 1;
      this.applyPigmentToEnemy(enemy, appliedPigment, stacks);
      sfx.playPigmentSplash(appliedPigment);
      this.renderer.stampDecal({
        kind: 'splatter',
        x: enemy.x,
        y: enemy.y,
        radius: enemy.radius * 0.95,
        color: PIGMENT_CATALOG[appliedPigment].color,
        alpha: 0.45,
        seed: Math.floor(Math.random() * 99999),
      });

      // Quantum Inkwell: Ais immediately triggers a bonus secondary pigment splash!
      const qRank = this.skillRank('quantum_inkwell');
      if (hero.heroId === 'ais' && qRank > 0 && enemy.active) {
        const secondary: PigmentType = appliedPigment === 'crimson' ? 'cobalt' : 'crimson';
        this.applyPigmentToEnemy(enemy, secondary, 1);
        this.triggerPigmentReaction(enemy, hero, 0.75 * qRank, 'QUANTUM INK!');
        this.applyPigmentToEnemy(enemy, appliedPigment, 1);
      }
    }

    // Ais Chromatic Supernova every 3rd hit
    if (hero.heroId === 'ais') {
      this.aisHitsThisTurn++;
      const novaRank = this.skillRank('chromatic_nova');
      if (novaRank > 0 && this.aisHitsThisTurn % 3 === 0) {
        this.triggerChromaticNova(enemy.x, enemy.y, novaRank);
      }
    }

    // Slight bounce nudge to avoid zero-normal sticking
    if (Math.hypot(nx, ny) < 0.01) {
      hero.vx += (Math.random() - 0.5) * 40;
    }
  }

  private applyPigmentToEnemy(enemy: EnemyEntity, pigment: PigmentType, stacks: number): void {
    enemy.pigment = pigment;
    enemy.pigmentStacks = Math.min(4, enemy.pigmentStacks + stacks);
    if (this.run.tutorial.active) {
      this.run.tutorial.pigmentDone = true;
    }
  }

  private triggerPigmentReaction(
    enemy: EnemyEntity,
    hero: HeroEntity | null,
    extraMult = 1.0,
    overrideLabel?: string
  ): void {
    const pigment = enemy.pigment;
    if (!pigment) return;

    const stacks = Math.max(1, enemy.pigmentStacks);
    enemy.pigment = null;
    enemy.pigmentStacks = 0;

    if (overrideLabel !== 'OVERPRESSURE!') {
      this.run.reactionCountThisTurn++;
      if (this.run.reactionCountThisTurn >= 4) {
        this.unlockAchievement('ach_chromatic_chain');
      }
    }
    const siphonRank = this.skillRank('chromatic_siphon');
    if (siphonRank > 0) {
      this.run.partyShield += 4 * siphonRank;
      this.healParty(2 * siphonRank);
    }

    const overpressure = this.skillRank('alchemist_overpressure');
    const cascadeRank = this.skillRank('chromatic_cascade');
    const stackBonus = 1 + (stacks - 1) * 0.5;
    const potMult =
      this.getPigmentDamageMult() *
      extraMult *
      stackBonus *
      (1 + cascadeRank * 0.3 + overpressure * 0.25);
    const info = PIGMENT_CATALOG[pigment];

    if (pigment === 'crimson') {
      // CRIMSON: Explosive AoE Detonation!
      const blastDmg = Math.round(28 * potMult);
      const radius = 115;
      sfx.playExplosion();
      this.addHitStop(0.036);
      this.addShake(8);
      this.spawnShockwave(enemy.x, enemy.y, radius, info.color, 5);
      this.spawnParticles(enemy.x, enemy.y, 20, info.color, 110, 340, 'shard');
      this.renderer.stampDecal({
        kind: 'scorch',
        x: enemy.x,
        y: enemy.y,
        radius: 38,
        color: '#991b1b',
        alpha: 0.45,
        seed: 1,
      });
      this.dealDamageToEnemy(enemy, blastDmg, info.glow, true, overrideLabel ?? 'CRIMSON BLAST!');
      for (const other of this.enemies) {
        if (other.active && other.id !== enemy.id && dist(enemy.x, enemy.y, other.x, other.y) <= radius + other.radius) {
          this.dealDamageToEnemy(other, Math.round(blastDmg * 0.72), info.color, false, 'BLAST');
        }
      }
    } else if (pigment === 'cobalt') {
      // COBALT: Chain Lightning Arc to nearby foes!
      const arcDmg = Math.round(24 * potMult);
      sfx.playLightning();
      this.spawnShockwave(enemy.x, enemy.y, 75, info.color, 3);
      this.dealDamageToEnemy(enemy, Math.round(arcDmg * 0.8), info.glow, false, overrideLabel ?? 'COBALT ARC!');
      const targets = this.findNearestEnemies(enemy.x, enemy.y, 2 + cascadeRank, enemy.id);
      for (const t of targets) {
        this.spawnLightning(enemy.x, enemy.y, t.x, t.y, info.color);
        this.dealDamageToEnemy(t, arcDmg, info.glow, true, 'ZAP!');
      }
    } else if (pigment === 'amber') {
      // AMBER: Speed & Bounce Surge + Shield!
      const bonusDmg = Math.round(16 * potMult);
      this.dealDamageToEnemy(enemy, bonusDmg, info.glow, false, overrideLabel ?? 'AMBER SURGE!');
      this.run.partyShield += 4 * stacks;
      if (hero) {
        hero.vx *= 1.28;
        hero.vy *= 1.28;
        hero.maxBounces += 1;
      }
      this.spawnShockwave(enemy.x, enemy.y, 82, info.color, 3.5);
      this.spawnParticles(enemy.x, enemy.y, 16, info.glow, 100, 300, 'spark');
    } else if (pigment === 'viridian') {
      // VIRIDIAN: Shreds Armor + Corrosive Burst!
      enemy.armor = 0;
      enemy.poisonTurns = 3;
      const acidDmg = Math.round(26 * potMult);
      this.dealDamageToEnemy(enemy, acidDmg, info.glow, true, overrideLabel ?? 'ARMOR SHRED!');
      this.spawnShockwave(enemy.x, enemy.y, 92, info.color, 4);
    } else if (pigment === 'violet') {
      // VIOLET: Gravity Vortex pulling nearby enemies inward!
      const pullDmg = Math.round(22 * potMult);
      this.dealDamageToEnemy(enemy, pullDmg, info.glow, true, overrideLabel ?? 'GRAVITY WELL!');
      this.spawnShockwave(enemy.x, enemy.y, 160, info.color, 5);
      for (const other of this.enemies) {
        if (other.active && other.id !== enemy.id && dist(enemy.x, enemy.y, other.x, other.y) <= 210) {
          const pull = norm({ x: enemy.x - other.x, y: enemy.y - other.y });
          other.vx += pull.x * 520;
          other.vy += pull.y * 520;
        }
      }
    } else if (pigment === 'obsidian') {
      // OBSIDIAN: Shatters 100% Armor & deals crushing heavy impact (+35% vs Bosses!)
      enemy.armor = 0;
      const crushDmg = Math.round(34 * potMult * (enemy.isBoss ? 1.35 : 1));
      sfx.playExplosion();
      this.addShake(9);
      this.spawnShockwave(enemy.x, enemy.y, 115, '#e2e8f0', 5);
      this.dealDamageToEnemy(enemy, crushDmg, '#f8fafc', true, overrideLabel ?? 'ARMOR SHATTER!');
    }

    // Chromatic Cascade skill: spreads triggered pigment to nearby foes!
    if (cascadeRank > 0) {
      const spreadTargets = this.findNearestEnemies(enemy.x, enemy.y, 1 + cascadeRank, enemy.id);
      for (const t of spreadTargets) {
        this.applyPigmentToEnemy(t, pigment, 1);
        this.spawnParticles(t.x, t.y, 8, info.color, 60, 160, 'circle');
      }
    }

    // Prismatic Cauldron: every Pigment Reaction coats nearest unpainted enemy with a Volatile Pigment!
    if (this.skillRank('relic_prismatic_cauldron') > 0) {
      const unpainted = this.enemies
        .filter((e) => e.active && e.id !== enemy.id && !e.pigment)
        .sort((a, b) => dist(enemy.x, enemy.y, a.x, a.y) - dist(enemy.x, enemy.y, b.x, b.y))[0];
      if (unpainted) {
        this.applyPigmentToEnemy(unpainted, pigment, 1);
      }
    }

    // Alchemist's Overpressure: every 2nd Pigment Reaction fires a bonus random Pigment Reaction!
    if (
      overpressure > 0 &&
      enemy.active &&
      overrideLabel !== 'OVERPRESSURE!' &&
      this.run.reactionCountThisTurn % 2 === 0
    ) {
      const bonusTypes: PigmentType[] = ['crimson', 'cobalt', 'amber'];
      const bonusPig = bonusTypes[Math.floor(Math.random() * bonusTypes.length)];
      this.applyPigmentToEnemy(enemy, bonusPig, 1);
      this.triggerPigmentReaction(enemy, hero, 0.85, 'OVERPRESSURE!');
    }
  }

  private triggerChromaticNova(x: number, y: number, rank: number): void {
    const radius = 165 + rank * 22;
    const dmg = Math.round(32 * rank * this.getPigmentDamageMult());
    const aisPigment = this.getHero('ais')?.activePigment ?? 'crimson';
    sfx.playExplosion();
    this.addHitStop(0.04);
    this.addShake(10);
    this.spawnShockwave(x, y, radius, '#ff3b5c', 5);
    this.spawnShockwave(x, y, radius * 0.8, '#38bdf8', 4);
    this.spawnShockwave(x, y, radius * 0.6, '#fbbf24', 3);
    this.spawnFloat(x, y - 34, 'CHROMATIC SUPERNOVA!', '#fde047', 1.25, true);

    for (const e of this.enemies) {
      if (e.active && dist(x, y, e.x, e.y) <= radius + e.radius) {
        this.applyPigmentToEnemy(e, aisPigment, 1);
        this.dealDamageToEnemy(e, dmg, '#fde047', true, 'NOVA');
      }
    }
  }

  private dealDamageToEnemy(
    enemy: EnemyEntity,
    rawDamage: number,
    color: string,
    isCrit: boolean,
    subtext?: string
  ): void {
    if (!enemy.active) return;

    let dmg = Math.max(1, Math.round(rawDamage));
    // Armor absorbs first
    if (enemy.armor > 0) {
      const absorbed = Math.min(enemy.armor, dmg);
      enemy.armor -= absorbed;
      dmg -= absorbed;
      if (dmg <= 0) {
        enemy.hitFlash = 0.7;
        enemy.squash = 0.6;
        this.spawnFloat(enemy.x, enemy.y - enemy.radius, `🛡-${absorbed}`, '#7dd3fc', 0.85);
        return;
      }
    }

    enemy.hp = Math.max(0, enemy.hp - dmg);
    enemy.hitFlash = 1;
    enemy.squash = 1;
    this.run.turnDamageDealt += dmg;

    this.spawnFloat(
      enemy.x + (Math.random() - 0.5) * 18,
      enemy.y - enemy.radius - 6,
      `${dmg}${isCrit ? '!' : ''}`,
      color,
      isCrit ? 1.2 : 1.0,
      isCrit,
      subtext
    );

    // Check Multi-Phase Boss transitions at 50% HP (Sovereign Engine, Eternal Archivist, Infernal Engine, THE DEVIL!)
    if (
      (enemy.archetype === 'sovereign_engine' ||
        enemy.archetype === 'eternal_archivist' ||
        enemy.archetype === 'infernal_engine' ||
        enemy.archetype === 'the_devil') &&
      enemy.phase === 1 &&
      enemy.hp > 0 &&
      enemy.hp <= enemy.maxHp * 0.5
    ) {
      enemy.phase = 2;
      enemy.armor += enemy.archetype === 'the_devil' ? 45 : enemy.archetype === 'eternal_archivist' ? 35 : 25;
      sfx.playExplosion();
      this.addShake(16);
      this.spawnShockwave(
        enemy.x,
        enemy.y,
        260,
        enemy.archetype === 'eternal_archivist' ? '#e879f9' : '#ef4444',
        8
      );
      const p2Title =
        enemy.archetype === 'the_devil'
          ? t(this.meta.language, 'devilPhase2Title')
          : enemy.archetype === 'eternal_archivist'
          ? t(this.meta.language, 'archivistPhase2Title')
          : t(this.meta.language, 'phase2Title');
      const p2Sub =
        enemy.archetype === 'the_devil'
          ? t(this.meta.language, 'devilPhase2Sub')
          : enemy.archetype === 'eternal_archivist'
          ? t(this.meta.language, 'archivistPhase2Sub')
          : t(this.meta.language, 'phase2Sub');
      this.showBanner(p2Title, p2Sub);
      this.refreshEnemyIntent(enemy);
    }

    if (enemy.hp <= 0) {
      this.defeatEnemy(enemy);
    }
  }

  private defeatEnemy(enemy: EnemyEntity): void {
    enemy.active = false;
    sfx.playEnemyDefeat();
    this.addShake(enemy.isBoss ? 14 : 6);
    this.spawnShockwave(enemy.x, enemy.y, enemy.radius * 2.8, enemy.isBoss ? '#fbbf24' : '#f87171', 4);
    this.spawnParticles(enemy.x, enemy.y, enemy.isBoss ? 38 : 18, '#fbbf24', 90, 320, 'shard');

    // Dual Currency Rewards: Gold Crowns (mid-run) + Aether-Cogs (meta)!
    const mintBonus = this.skillRank('relic_mint_press') > 0 ? 0.6 : 0;
    const ledger = this.skillRank('relic_bounty_ledger');
    const goldMult = 1 + mintBonus + (ledger > 0 ? 0.35 + (ledger - 1) * 0.25 : 0);
    const vampRank = this.skillRank('scrap_vampirism');

    const goldDrop = Math.round(enemy.cogReward * 1.45 * goldMult) + vampRank * 6;
    const cogDrop = Math.round(enemy.cogReward * (1 + mintBonus));

    this.run.gold += goldDrop;
    this.run.goldEarnedThisRun += goldDrop;
    this.run.cogsEarnedThisRun += cogDrop;
    this.meta.cogs += cogDrop;
    saveMetaProgress(this.meta);
    this.checkCogAchievement();

    this.spawnFloat(enemy.x, enemy.y + 10, `+${goldDrop}🪙 +${cogDrop}⚙`, '#fcd34d', 0.85);

    // Aether Siphon & Imperial Mint Press heal
    if (vampRank > 0) {
      const heal = 5 + (vampRank - 1) * 3;
      this.healParty(heal);
    }
    if (this.skillRank('relic_mint_press') > 0) {
      this.healParty(3);
    }

    // Elite Volatile affix explodes on death (hurts nearby enemies too!)
    if (enemy.affix === 'volatile') {
      sfx.playExplosion();
      this.spawnShockwave(enemy.x, enemy.y, 115, '#ef4444', 4);
      for (const other of this.enemies) {
        if (other.active && dist(enemy.x, enemy.y, other.x, other.y) <= 115) {
          this.dealDamageToEnemy(other, 28, '#fb923c', false, 'VOLATILE!');
        }
      }
      for (const h of this.heroes) {
        if (dist(enemy.x, enemy.y, h.x, h.y) <= 105) {
          this.damageParty(10, 'Volatile Blast');
        }
      }
    }

    // Archivist's Prism-Lens Relic: enemy deaths spawn 2 homing Afterimages!
    if (this.skillRank('relic_prism_lens') > 0 && this.afterimages.length < 14) {
      const pig = this.getHero('ais')?.activePigment ?? 'cobalt';
      for (let i = 0; i < 2; i++) {
        const ang = Math.random() * Math.PI * 2;
        this.afterimages.push({
          id: nextEntityId('lens'),
          kind: 'afterimage',
          x: enemy.x,
          y: enemy.y,
          vx: Math.cos(ang) * 840,
          vy: Math.sin(ang) * 840,
          radius: 10,
          mass: 0.4,
          restitution: 0.92,
          friction: 0.004,
          active: true,
          bounces: 0,
          maxBounces: 3,
          teleportCooldown: 0,
          laserCooldown: 0,
          pigment: pig,
          damage: Math.round(18 * this.getPigmentDamageMult()),
          life: 1.1,
          maxLife: 1.1,
          hitIds: new Set<string>([enemy.id]),
        });
      }
    }

    // Feral Pack Howl: defeating a bleeding enemy spreads 2 Bleed stacks to nearby foes!
    if (enemy.bleedStacks > 0 && this.skillRank('feral_pack_howl') > 0) {
      for (const other of this.enemies) {
        if (other.active && dist(enemy.x, enemy.y, other.x, other.y) <= 190) {
          other.bleedStacks = Math.min(10, other.bleedStacks + 2);
        }
      }
    }

    // Track Story & Secret Boss Achievements!
    if (enemy.archetype === 'sovereign_engine') this.unlockAchievement('ach_first_crown');
    if (enemy.archetype === 'crucible_colossus') this.unlockAchievement('ach_foundry_breaker');
    if (enemy.archetype === 'eternal_archivist') this.unlockAchievement('ach_archivist_bane');
    if (enemy.archetype === 'infernal_engine') this.unlockAchievement('ach_hell_rider');
    if (enemy.archetype === 'the_devil') this.unlockAchievement('ach_devil_slayer');

    if (
      enemy.archetype === 'phantom_collector' ||
      enemy.archetype === 'glitch_scribe' ||
      enemy.archetype === 'gilded_automaton' ||
      enemy.archetype === 'eternal_archivist'
    ) {
      if (enemy.archetype !== 'eternal_archivist') {
        this.unlockAchievement('ach_secret_hunter');
      }
      if (!this.meta.secretBossesDefeated.includes(enemy.archetype)) {
        this.meta.secretBossesDefeated.push(enemy.archetype);
        saveMetaProgress(this.meta);
      }
    }

    if (this.run.inspectedEnemyId === enemy.id) {
      this.run.inspectedEnemyId = null;
    }
    this.emitUI();
  }

  private damageParty(amount: number, sourceLabel?: string): void {
    if (amount <= 0) return;
    let remaining = Math.round(amount);

    if (this.run.partyShield > 0) {
      const blocked = Math.min(this.run.partyShield, remaining);
      this.run.partyShield -= blocked;
      remaining -= blocked;

      // Mirror-Shield Chassis reflects blocked damage onto a random enemy!
      const mirror = this.skillRank('mirror_shield');
      if (mirror > 0 && blocked > 0) {
        const alive = this.enemies.filter((e) => e.active);
        if (alive.length > 0) {
          const target = alive[Math.floor(Math.random() * alive.length)];
          const reflectDmg = Math.round(blocked * (2.5 + (mirror - 1) * 1.0));
          this.spawnLightning(270, 690, target.x, target.y, '#38bdf8');
          this.dealDamageToEnemy(target, reflectDmg, '#7dd3fc', true, 'MIRROR SHIELD!');
        }
      }
    }

    if (remaining > 0) {
      this.run.tookHpDamageThisBattle = true;
      this.run.partyHp = Math.max(0, this.run.partyHp - remaining);
      this.addShake(9);
      for (const h of this.heroes) h.hitFlash = 1;
      this.spawnFloat(270, 680, `-${remaining} HP`, '#ef4444', 1.2, true, sourceLabel);
    } else {
      this.spawnFloat(270, 680, 'SHIELD BLOCKED!', '#38bdf8', 1.0, false, sourceLabel);
    }

    // Phoenix Muffler Legendary: cheat death once per battle & scorch ALL enemies!
    if (
      this.run.partyHp <= 0 &&
      !this.run.phoenixUsedThisBattle &&
      this.skillRank('phoenix_exhaust') > 0
    ) {
      this.run.phoenixUsedThisBattle = true;
      this.run.partyHp = Math.max(20, Math.round(this.run.partyMaxHp * 0.35));
      sfx.playExplosion();
      this.addShake(15);
      this.spawnShockwave(270, 500, 340, '#f97316', 8);
      this.spawnFloat(270, 610, '🔥 PHOENIX MUFFLER!', '#fde047', 1.35, true);
      for (const e of this.enemies) {
        if (e.active) {
          this.dealDamageToEnemy(e, 95, '#fb923c', true, 'FIRESTORM');
        }
      }
      this.emitUI();
      return;
    }

    if (this.run.partyHp <= 0) {
      this.triggerDefeat(sourceLabel ?? 'Overwhelmed in the arena');
    }
    this.emitUI();
  }

  private healParty(amount: number): void {
    if (amount <= 0 || this.run.partyHp <= 0) return;
    const before = this.run.partyHp;
    this.run.partyHp = Math.min(this.run.partyMaxHp, this.run.partyHp + Math.round(amount));
    const gained = this.run.partyHp - before;
    if (gained > 0) {
      this.spawnFloat(270, 725, `+${gained} HP`, '#4ade80', 1.0);
    }
  }

  // =========================================================
  // ENEMY TURN EXECUTION
  // =========================================================

  private startEnemyTurn(): void {
    // Tick Viridian Corrosive Burn & Lil's Feral Bleed before enemies act!
    const packHowl = this.skillRank('feral_pack_howl');
    for (const e of this.enemies) {
      if (e.active && e.poisonTurns > 0) {
        e.poisonTurns--;
        this.dealDamageToEnemy(e, Math.round(14 * this.getPigmentDamageMult()), '#34d399', false, 'CORRODE');
      }
      if (e.active && e.bleedStacks > 0) {
        const bleedDmg = Math.round(e.bleedStacks * 8 * (1 + packHowl * 0.65));
        this.dealDamageToEnemy(e, bleedDmg, '#fb7185', false, `BLEED ×${e.bleedStacks}`);
        e.bleedStacks = Math.max(0, e.bleedStacks - 1);
      }
    }

    if (this.enemies.every((e) => !e.active)) {
      this.enterStageClear();
      return;
    }

    this.run.phase = 'enemy_turn';
    this.enemyTurnQueue = this.enemies.filter((e) => e.active);
    this.enemyTurnDelay = 0.28;
    this.emitUI();
  }

  private updateEnemyTurn(dt: number): void {
    if (this.enemies.every((e) => !e.active)) {
      this.enterStageClear();
      return;
    }
    this.enemyTurnDelay -= dt;
    if (this.enemyTurnDelay > 0) return;

    const enemy = this.enemyTurnQueue.shift();
    if (!enemy) {
      // All enemies finished acting -> Player's next Aim Phase!
      this.run.phase = 'aim';
      this.run.turnNumber++;

      // MANDATORY HERO ALTERNATION across whichever 2 heroes are in your active squad!
      if (this.run.lastLaunchedHero && this.heroes.length >= 2) {
        const other = this.heroes.find((h) => h.heroId !== this.run.lastLaunchedHero);
        if (other) {
          this.run.selectedHero = other.heroId;
          this.run.lockedHero = this.run.lastLaunchedHero;
          this.run.tagTeamReady = true;
        }
      }

      this.applyTurnStartEffects();
      // Pea teleports to a fresh tactical spot EVERY turn!
      this.spawnOrTeleportPeas(true);
      // Refresh intents for every surviving enemy (preserving Hell & Endless scaling!)
      for (const e of this.enemies) {
        if (e.active) {
          e.intentIndex++;
          this.refreshEnemyIntent(e);
        }
      }

      // Advance interactive Tutorial steps smoothly
      if (this.run.tutorial.active) {
        this.advanceTutorialAfterTurn();
      } else {
        // Save mid-run checkpoint at start of every player turn!
        this.persistActiveRun();
      }

      this.emitUI();
      return;
    }

    if (!enemy.active) {
      this.enemyTurnDelay = 0.02;
      return;
    }

    this.executeEnemyIntent(enemy);
    if (this.run.screen === 'playing' && this.enemies.every((e) => !e.active)) {
      this.enterStageClear();
      return;
    }
    this.enemyTurnDelay = 0.36;
  }

  private executeEnemyIntent(enemy: EnemyEntity): void {
    const intent = enemy.intent;
    sfx.playEnemyAttack();
    enemy.squash = 0.8;

    if (intent.type === 'melee_cleave' || intent.type === 'overclock_nova') {
      const r = intent.radius ?? 95;
      this.spawnShockwave(
        enemy.x,
        enemy.y,
        r,
        intent.type === 'overclock_nova' ? '#f97316' : '#ef4444',
        5
      );
      let hit = false;
      for (const h of this.heroes) {
        if (dist(enemy.x, enemy.y, h.x, h.y) <= r + h.radius) {
          hit = true;
        }
      }
      if (hit) this.damageParty(intent.damage, enemy.name);
      if (enemy.archetype === 'mecha_guard') enemy.armor += 10;
      if (enemy.archetype === 'chrono_sentinel') enemy.armor += 12;
    } else if (intent.type === 'charge_line') {
      const startX = enemy.x;
      const startY = enemy.y;
      const endX = intent.targetX;
      const endY = intent.targetY;
      const halfW = (intent.width ?? enemy.radius * 2) * 0.5;

      // Check segment distance to heroes
      let hit = false;
      for (const h of this.heroes) {
        if (pointToSegmentDist(h.x, h.y, startX, startY, endX, endY) <= halfW + h.radius * 0.75) {
          hit = true;
        }
      }
      enemy.x = endX;
      enemy.y = endY;
      this.spawnParticles(endX, endY, 12, '#f87171', 70, 220, 'spark');
      if (hit) this.damageParty(intent.damage, enemy.name);
    } else if (intent.type === 'bomb_lob') {
      const r = intent.radius ?? 68;
      sfx.playExplosion();
      this.spawnShockwave(intent.targetX, intent.targetY, r, '#f97316', 5);
      this.spawnParticles(intent.targetX, intent.targetY, 18, '#fb923c', 80, 260, 'shard');
      let hit = false;
      for (const h of this.heroes) {
        if (dist(intent.targetX, intent.targetY, h.x, h.y) <= r + h.radius * 0.7) {
          hit = true;
        }
      }
      if (hit) this.damageParty(intent.damage, enemy.name);
    } else if (intent.type === 'laser_beam') {
      const halfW = (intent.width ?? 28) * 0.5;
      sfx.playLightning();
      this.spawnLightning(enemy.x, enemy.y, intent.targetX, intent.targetY, '#ef4444');
      let hit = false;
      for (const h of this.heroes) {
        if (
          pointToSegmentDist(h.x, h.y, enemy.x, enemy.y, intent.targetX, intent.targetY) <=
          halfW + h.radius * 0.75
        ) {
          hit = true;
        }
      }
      if (hit) this.damageParty(intent.damage, enemy.name);
      // Algorithmancer, Eternal Archivist, Mammon & The Devil blink after firing!
      if (
        enemy.archetype === 'algorithmancer' ||
        enemy.archetype === 'eternal_archivist' ||
        enemy.archetype === 'mammon_warden' ||
        enemy.archetype === 'the_devil'
      ) {
        enemy.x = clamp(120 + Math.random() * 300, 90, 450);
        enemy.y = clamp(190 + Math.random() * 140, 175, 340);
        this.spawnShockwave(enemy.x, enemy.y, 55, enemy.archetype === 'the_devil' ? '#ef4444' : '#c084fc', 3);
      }
    } else if (intent.type === 'grid_strike' && intent.gridCells) {
      sfx.playExplosion();
      let hits = 0;
      for (const cell of intent.gridCells) {
        this.spawnShockwave(cell.x, cell.y, cell.r, '#f43f5e', 4.5);
        this.spawnParticles(cell.x, cell.y, 12, '#fb7185', 80, 220, 'shard');
        if (this.heroes.some((h) => dist(cell.x, cell.y, h.x, h.y) <= cell.r + h.radius * 0.7)) {
          hits++;
        }
      }
      if (hits > 0) this.damageParty(intent.damage, enemy.name);
    } else if (intent.type === 'summon' && intent.summonKind) {
      enemy.armor += intent.armorGain ?? 16;
      if (this.enemies.filter((e) => e.active).length < 6) {
        const summoned = createEnemy(
          intent.summonKind,
          intent.targetX,
          intent.targetY,
          this.run.ascension,
          false,
          this.heroes
        );
        this.applyModeScalingToEnemy(summoned);
        this.enemies.push(summoned);
        this.spawnShockwave(summoned.x, summoned.y, 54, '#c084fc', 3.5);
        this.spawnFloat(summoned.x, summoned.y - 24, 'REINFORCEMENT!', '#e9d5ff', 0.95);
      }
    } else if (intent.type === 'shield_wall') {
      const targetAlly =
        this.enemies.find((e) => e.active && e.isBoss) ??
        this.enemies
          .filter((e) => e.active && e.id !== enemy.id)
          .sort((a, b) => b.maxHp - a.maxHp)[0];
      if (targetAlly) {
        targetAlly.armor += 14;
        this.spawnLightning(enemy.x, enemy.y, targetAlly.x, targetAlly.y, '#38bdf8');
        this.spawnFloat(targetAlly.x, targetAlly.y - 40, '+14 ARMOR', '#7dd3fc', 0.95);
      }
    }
  }

  private advanceTutorialAfterTurn(): void {
    const tut = this.run.tutorial;
    if (tut.step === 0) {
      // Harv just fired -> Move to Step 1 (Mandatory Switch to Ais + Pigments)
      tut.step = 1;
      tut.coachHidden = false;
      this.run.selectedHero = 'ais';
      this.run.lockedHero = 'harv';
    } else if (tut.step === 1) {
      // Ais just fired -> Move to Step 2 (Resonance Combo!)
      tut.step = 2;
      tut.coachHidden = false;
      this.run.selectedHero = 'harv';
      this.run.lockedHero = 'ais';
      // Ensure Resonance Charge is full for Tutorial Step 3!
      this.run.resonanceCharge = this.run.resonanceMaxCharge;
      // Gently align Harv & Ais for an unmistakable, gratifying billiard Resonance shot!
      const harv = this.getHero('harv');
      const ais = this.getHero('ais');
      if (harv && ais) {
        harv.x = 270;
        harv.y = 735;
        ais.x = 270;
        ais.y = 580;
      }
      // Make sure there's a target ahead of Ais if only 0-1 remain low HP
      const alive = this.enemies.filter((e) => e.active);
      if (alive.length < 2) {
        const dummy = createEnemy('highwayman', 270, 340, 0, false, this.heroes);
        dummy.hp = 85;
        dummy.maxHp = 85;
        dummy.armor = 0;
        dummy.intent.damage = 4;
        this.enemies.push(dummy);
      }
    } else if (tut.step === 2) {
      // Move to Step 3 once Resonance triggered (or after 1 retry attempt)
      if (tut.resonanceDone || this.run.turnNumber >= 5) {
        tut.step = 3;
        tut.coachHidden = false;
      } else {
        // Keep Harv aligned to try Resonance again cleanly
        tut.coachHidden = false;
        this.run.selectedHero = 'harv';
        this.run.lockedHero = 'ais';
      }
    }
  }

  // =========================================================
  // STAGE CLEAR, REWARDS, VICTORY & DEFEAT
  // =========================================================

  private enterStageClear(): void {
    if (this.run.phase === 'stage_clear') return;
    this.run.phase = 'stage_clear';
    this.stageClearDelay = 0.6;
    sfx.playStageClear();

    if (this.run.tutorial.active) {
      // Transition to Tutorial Step 5/5: Practice bouncing through an open Exit Gate (with miss penalty)!
      this.run.tutorial.step = 4;
      this.run.tutorial.coachHidden = false;
      this.run.phase = 'exit_select';
      this.run.lockedHero = null;
      this.exitLaunchInFlight = false;
      this.exitGateTransitioning = false;
      this.enemies = [];
      this.afterimages = [];
      this.exhaustNodes = [];
      this.paintedWalls = [];

      this.exitGates = [
        {
          nodeId: '__TUTORIAL_GRADUATE__',
          nodeType: 'boss',
          side: 'top',
          x: 270,
          width: 170,
          color: '#4ade80',
          icon: '🎓',
          labelEn: 'GRADUATE',
          labelNl: 'GESLAAGD',
        },
      ];
      const { pegs, orbs } = buildExitArenaPegsAndOrbs(1);
      this.obstacles = pegs;
      this.bonusOrbs = orbs;

      const launcher = this.getHero(this.run.selectedHero) ?? this.heroes[0];
      const partner = this.heroes.find((h) => h.id !== launcher.id);
      if (launcher) {
        launcher.x = 270;
        launcher.y = 720;
        launcher.vx = 0;
        launcher.vy = 0;
        launcher.angle = -Math.PI / 2;
      }
      if (partner) {
        partner.x = 108;
        partner.y = 755;
        partner.vx = 0;
        partner.vy = 0;
      }
      this.emitUI();
      return;
    }

    if (this.run.worldMode === 'endless') {
      this.run.endlessEncountersCleared++;
      if (this.run.endlessEncountersCleared > this.meta.bestEndlessEncounters) {
        this.meta.bestEndlessEncounters = this.run.endlessEncountersCleared;
        saveMetaProgress(this.meta);
      }
    }

    // Par-Turn speed bonus (Gold Crowns + Aether-Cogs)!
    const asc = getAscensionMultipliers(this.run.ascension);
    const par = Math.max(2, this.currentStage.parTurns - asc.parPenalty);
    const underPar = this.run.turnNumber <= par;
    let bonusCogs = 10 + this.run.actIndex * 6;
    let bonusGold = 18 + this.run.actIndex * 8;
    const isSecretBoss = this.run.currentNodeType === 'secret';

    if (this.run.currentNodeType === 'elite') {
      bonusCogs *= 2;
      bonusGold *= 2;
    } else if (isSecretBoss) {
      bonusCogs = Math.round(bonusCogs * 2.5) + 25;
      bonusGold = Math.round(bonusGold * 2.2) + 35;
      this.run.hasChromaticKey = true;
      this.pushToast('🔑', t(this.meta.language, 'secretClearedTitle'), t(this.meta.language, 'chromaticKeyToast'), '#e879f9', 5.2);
    }
    if (underPar) {
      bonusCogs += 10;
      bonusGold += 16;
    }

    const ledger = this.skillRank('relic_bounty_ledger');
    if (ledger > 0) {
      bonusGold = Math.round(bonusGold * (1 + 0.35 + (ledger - 1) * 0.25));
    }

    if (
      (this.run.currentNodeType === 'boss' || isSecretBoss) &&
      !this.run.tookHpDamageThisBattle
    ) {
      this.unlockAchievement('ach_flawless_boss');
    }

    this.run.gold += bonusGold;
    this.run.goldEarnedThisRun += bonusGold;
    this.run.cogsEarnedThisRun += bonusCogs;
    this.meta.cogs += bonusCogs;
    saveMetaProgress(this.meta);
    this.checkCogAchievement();

    // Initial post-combat healing is 0! Only Squire's Field-Kit relic heals after battle.
    const medicRank = this.skillRank('relic_field_medic_kit');
    if (medicRank > 0) {
      this.healParty(12 + (medicRank - 1) * 8);
    }

    // Show clean Stage Clear Summary card so notifications & achievements are never cut short!
    this.run.stageClearSummary = {
      goldGained: bonusGold,
      cogsGained: bonusCogs,
      underPar,
      turns: this.run.turnNumber,
      par,
      isSecretBoss,
    };
    this.emitUI();
  }

  public proceedFromStageClear(): void {
    if (this.run.phase !== 'stage_clear') return;
    sfx.unlock();
    sfx.playUiClick();
    this.run.stageClearSummary = null;
    this.openPostBattleRewards();
  }

  private openPostBattleRewards(): void {
    // CRITICAL FIX: Immediately leave 'stage_clear' phase so update() NEVER re-triggers cutscenes/rewards!
    this.run.phase = 'aim';
    this.run.stageClearSummary = null;

    if (this.run.tutorial.active) {
      this.emitUI();
      return;
    }
    // If Endless Mode -> ALWAYS draft spoils & keep climbing forever (never auto-ends!)
    if (this.run.worldMode === 'endless') {
      const highRarity =
        this.run.currentNodeType === 'boss' ||
        this.run.currentNodeType === 'elite' ||
        this.run.currentNodeType === 'secret';
      this.run.draftChoices = rollDraftChoices(
        this.run.skills,
        this.meta,
        highRarity,
        this.getActiveHeroIds(),
        this.isPeaActive()
      );
      this.run.adDraftRerollUsedThisDraft = false;
      this.run.pendingPostDraftExit = true;
      this.run.screen = 'draft';
      this.persistActiveRun();
      this.emitUI();
      return;
    }
    // If Hell Act IV Final Boss (THE DEVIL) defeated -> TRUE & FINAL ENDING CUTSCENE!
    if (this.run.currentNodeType === 'boss' && this.run.actIndex >= 3 && this.run.worldMode === 'hell') {
      this.triggerVictory(true, true);
      return;
    }
    // If Secret Act IV Boss (The Eternal Archivist) defeated -> DEVIL INVITATION CUTSCENE!
    if (this.run.currentNodeType === 'boss' && this.run.actIndex >= 3 && this.run.worldMode === 'realm') {
      this.triggerVictory(true, false);
      return;
    }
    // If Hell Act III defeated & Act IV not yet unlocked -> Victory unlocking Hell Act IV!
    if (
      this.run.currentNodeType === 'boss' &&
      this.run.actIndex === 2 &&
      this.run.worldMode === 'hell' &&
      !this.meta.hellAct4Unlocked
    ) {
      this.meta.hellAct4Unlocked = true;
      saveMetaProgress(this.meta);
      this.triggerVictory(false, false);
      return;
    }
    // If Act III Boss defeated WITHOUT Chromatic Key (or before 1st victory) -> Standard Victory!
    if (
      this.run.currentNodeType === 'boss' &&
      this.run.actIndex === 2 &&
      this.run.worldMode === 'realm' &&
      (!this.run.hasChromaticKey || this.meta.victories < 1)
    ) {
      this.triggerVictory(false, false);
      return;
    }

    const highRarity =
      this.run.currentNodeType === 'boss' ||
      this.run.currentNodeType === 'elite' ||
      this.run.currentNodeType === 'secret';
    this.run.draftChoices = rollDraftChoices(
      this.run.skills,
      this.meta,
      highRarity,
      this.getActiveHeroIds(),
      this.isPeaActive()
    );
    this.run.adDraftRerollUsedThisDraft = false;
    this.run.pendingPostDraftExit = true;
    this.run.screen = 'draft';
    this.persistActiveRun();
    this.emitUI();
  }

  private triggerVictory(defeatedSecretArchivist = false, defeatedDevil = false): void {
    // Trigger dramatic cutscenes before showing the Victory summary screen!
    if (defeatedDevil) {
      this.meta.devilDefeated = true;
      saveMetaProgress(this.meta);
      this.run.pendingPostStoryAction = 'victory_devil';
      this.run.activeStory = DEVIL_TRUE_FINAL_ENDING_CUTSCENE;
      this.run.storyLineIndex = 0;
      this.emitUI();
      return;
    }
    if (defeatedSecretArchivist && this.run.worldMode === 'realm') {
      this.meta.hellUnlocked = true;
      saveMetaProgress(this.meta);
      this.run.pendingPostStoryAction = 'victory_archivist';
      this.run.activeStory = DEVIL_INVITATION_CUTSCENE;
      this.run.storyLineIndex = 0;
      this.emitUI();
      return;
    }
    this.finalizeVictory(defeatedSecretArchivist, defeatedDevil);
  }

  private finalizeVictory(defeatedSecretArchivist = false, defeatedDevil = false): void {
    sfx.playVictory();
    clearActiveRunSnapshot();
    this.savedRunPreview = null;
    this.run.screen = 'victory';
    this.meta.victories++;
    if (defeatedSecretArchivist) {
      this.meta.trueVictories++;
      this.run.secretActEntered = true;
    }
    if (defeatedDevil) {
      this.meta.devilDefeated = true;
    }
    const bonus = (defeatedDevil ? 220 : defeatedSecretArchivist ? 120 : 50) + this.run.ascension * 15;
    this.run.cogsEarnedThisRun += bonus;
    this.meta.cogs += bonus;

    this.run.unlockedNextAscension = false;
    if (
      this.run.ascension === this.meta.highestAscensionUnlocked &&
      this.meta.highestAscensionUnlocked < 10
    ) {
      this.meta.highestAscensionUnlocked++;
      this.meta.selectedAscension = this.meta.highestAscensionUnlocked;
      this.run.unlockedNextAscension = true;
    }

    saveMetaProgress(this.meta);
    this.checkCogAchievement();
    this.emitUI();
  }

  private triggerDefeat(reason: string): void {
    if (this.run.screen === 'defeat') return;
    sfx.playDefeat();
    if (!this.run.tutorial.active) {
      clearActiveRunSnapshot();
      this.savedRunPreview = null;
    }
    this.run.screen = 'defeat';
    this.run.endReason = reason;
    this.run.adDoubleCogsClaimed = false;
    saveMetaProgress(this.meta);
    this.emitUI();
  }

  // =========================================================
  // VISUAL FX & RENDER
  // =========================================================

  private updateVisualFX(dt: number): void {
    for (const n of this.exhaustNodes) n.life -= dt;
    this.exhaustNodes = this.exhaustNodes.filter((n) => n.life > 0);

    for (const w of this.paintedWalls) w.life -= dt;
    this.paintedWalls = this.paintedWalls.filter((w) => w.life > 0);

    for (const p of this.particles) {
      p.life -= dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      const d = Math.pow(p.drag, dt * 60);
      p.vx *= d;
      p.vy *= d;
      if (p.rotation !== undefined && p.vRot !== undefined) {
        p.rotation += p.vRot * dt;
      }
    }
    this.particles = this.particles.filter((p) => p.life > 0);

    for (const r of this.shockwaves) r.life -= dt;
    this.shockwaves = this.shockwaves.filter((r) => r.life > 0);

    for (const a of this.lightningArcs) a.life -= dt;
    this.lightningArcs = this.lightningArcs.filter((a) => a.life > 0);

    for (const t of this.floatingTexts) {
      t.life -= dt;
      t.y += t.vy * dt;
      t.vy *= Math.pow(0.92, dt * 60);
    }
    this.floatingTexts = this.floatingTexts.filter((t) => t.life > 0);

    if (this.toasts.length > 0) {
      const prevLen = this.toasts.length;
      for (const toast of this.toasts) toast.life -= dt;
      this.toasts = this.toasts.filter((toast) => toast.life > 0);
      if (this.toasts.length !== prevLen) {
        this.emitUI();
      }
    }
  }

  private findNearestEnemy(x: number, y: number, excludeId?: string): EnemyEntity | null {
    let best: EnemyEntity | null = null;
    let bestD = Infinity;
    for (const e of this.enemies) {
      if (!e.active || e.id === excludeId) continue;
      const d = dist(x, y, e.x, e.y);
      if (d < bestD) {
        best = e;
        bestD = d;
      }
    }
    return best;
  }

  private findNearestEnemies(x: number, y: number, count: number, excludeId?: string): EnemyEntity[] {
    return this.enemies
      .filter((e) => e.active && e.id !== excludeId)
      .sort((a, b) => dist(x, y, a.x, a.y) - dist(x, y, b.x, b.y))
      .slice(0, count);
  }

  public getBiome(): BiomeId {
    return this.currentStage.biome;
  }

  public getOwnedSkillsList(): Array<{ def: SkillDef; stacks: number }> {
    const out: Array<{ def: SkillDef; stacks: number }> = [];
    for (const [id, stacks] of Object.entries(this.run.skills)) {
      if (stacks > 0) {
        const def = getSkillById(id);
        if (def) out.push({ def, stacks });
      }
    }
    return out;
  }

  private render(): void {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const targetW = Math.round(CANVAS_WIDTH * dpr);
    const targetH = Math.round(CANVAS_HEIGHT * dpr);
    if (this.canvas.width !== targetW || this.canvas.height !== targetH) {
      this.canvas.width = targetW;
      this.canvas.height = targetH;
    }

    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    this.renderer.render(this.ctx, {
      time: this.time,
      biome: this.currentStage.biome,
      heroes: this.heroes,
      peas: this.peas,
      selectedHeroId: this.run.selectedHero,
      lockedHeroId: this.run.lockedHero,
      tagTeamReady: this.run.tagTeamReady,
      resonanceCharge: this.run.resonanceCharge,
      resonanceMaxCharge: this.run.resonanceMaxCharge,
      resonanceLabel:
        this.run.resonanceCharge >= this.run.resonanceMaxCharge
          ? t(this.meta.language, 'resonanceCanvas')
          : t(this.meta.language, 'chargeCanvas', {
              cur: this.run.resonanceCharge,
              max: this.run.resonanceMaxCharge,
            }),
      restingLabel: t(this.meta.language, 'restingBadge'),
      enemies: this.enemies,
      afterimages: this.afterimages,
      obstacles: this.obstacles,
      exitGates: this.run.phase === 'exit_select' ? this.exitGates : [],
      bonusOrbs: this.run.phase === 'exit_select' ? this.bonusOrbs : [],
      language: this.meta.language,
      exhaustNodes: this.exhaustNodes,
      paintedWalls: this.paintedWalls,
      particles: this.particles,
      lightningArcs: this.lightningArcs,
      shockwaves: this.shockwaves,
      floatingTexts: this.floatingTexts,
      inspectedEnemyId: this.run.inspectedEnemyId,
      shakeX: this.shakeX,
      shakeY: this.shakeY,
      aiming: {
        active: this.aimActive,
        hero: this.getHero(this.run.selectedHero) ?? null,
        pullRatio: this.aimPullRatio,
        dirX: this.aimDirX,
        dirY: this.aimDirY,
        anchorX: this.dragStartX,
        anchorY: this.dragStartY,
        currentX: this.dragCurrX,
        currentY: this.dragCurrY,
        trajectory: this.aimTrajectory,
      },
      phase: this.run.phase,
      comboCount: this.run.comboCount,
      turnDamageDealt: this.run.turnDamageDealt,
    });
  }
}

function pointToSegmentDist(
  px: number,
  py: number,
  x1: number,
  y1: number,
  x2: number,
  y2: number
): number {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const l2 = dx * dx + dy * dy;
  if (l2 < 1e-6) return Math.hypot(px - x1, py - y1);
  const t = clamp(((px - x1) * dx + (py - y1) * dy) / l2, 0, 1);
  return Math.hypot(px - (x1 + t * dx), py - (y1 + t * dy));
}
